import http from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createHmac,
  pbkdf2Sync,
  randomBytes,
  randomUUID,
  timingSafeEqual
} from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadLocalEnv(path.join(__dirname, ".env"));
const publicDir = path.join(__dirname, "public");
const dataDir = path.join(__dirname, "data");
const dbFile = path.join(dataDir, "casinos.json");
const authFile = path.join(dataDir, "auth.json");
const settingsFile = path.join(dataDir, "frontend-settings.json");
const analyticsFile = path.join(dataDir, "analytics.json");
const clientConfigFile = path.join(dataDir, "client-config.json");
const port = Number(process.env.PORT || 3000);
const defaultAdminUsername = process.env.ADMIN_USERNAME || "admin";
const explicitAdminPassword = cleanText(process.env.ADMIN_PASSWORD || "", 200);
const defaultAdminPassword = explicitAdminPassword || "admin123";
const brevoApiKey = cleanText(process.env.BREVO_API_KEY || "", 500);
const brevoSenderEmail = cleanEmail(process.env.BREVO_SENDER_EMAIL || "");
const brevoSenderName = cleanText(process.env.BREVO_SENDER_NAME || "Client Access Hub", 120);
const mongoUri = cleanText(process.env.MONGODB_URI || "", 2000);
const mongoDbName = cleanText(process.env.MONGODB_DB || "client_access_hub", 120);
const rateLimits = new Map();
let mongoClientPromise = null;

class BadRequestError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 400;
  }
}

function loadLocalEnv(filePath) {
  if (!existsSync(filePath)) return;
  const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator <= 0) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || process.env[key] !== undefined) continue;
    if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

async function ensureDatabase() {
  await ensureClientConfigFile();

  if (useMongoStorage()) {
    const collection = await mongoStateCollection();
    const now = new Date().toISOString();
    await Promise.all([
      collection.updateOne(
        { _id: "casinos" },
        { $setOnInsert: { value: [], createdAt: now }, $set: { touchedAt: now } },
        { upsert: true }
      ),
      collection.updateOne(
        { _id: "frontend-settings" },
        { $setOnInsert: { value: defaultFrontendSettings(), createdAt: now }, $set: { touchedAt: now } },
        { upsert: true }
      ),
      collection.updateOne(
        { _id: "analytics" },
        { $setOnInsert: { value: {}, createdAt: now }, $set: { touchedAt: now } },
        { upsert: true }
      )
    ]);
    const auth = await collection.findOne({ _id: "auth" });
    if (auth) {
      await collection.updateOne({ _id: "auth" }, { $set: { touchedAt: now } });
    } else {
      await collection.insertOne({ _id: "auth", value: defaultAuthSettings(), createdAt: now, touchedAt: now });
    }
    return;
  }

  await mkdir(dataDir, { recursive: true });
  if (!existsSync(dbFile)) {
    await writeFile(dbFile, "[]\n", "utf8");
  }
  if (!existsSync(authFile)) {
    await writeFile(authFile, `${JSON.stringify(defaultAuthSettings(), null, 2)}\n`, "utf8");
  }
  if (!existsSync(settingsFile)) {
    await writeSettings(defaultFrontendSettings());
  }
  if (!existsSync(analyticsFile)) {
    await writeAnalytics({});
  }
}

async function ensureClientConfigFile() {
  await mkdir(dataDir, { recursive: true });
  if (!existsSync(clientConfigFile)) {
    await writeFile(clientConfigFile, `${JSON.stringify(defaultClientConfig(), null, 2)}\n`, "utf8");
  }
}

function useMongoStorage() {
  return Boolean(mongoUri);
}

async function mongoStateCollection() {
  if (!mongoClientPromise) {
    const { MongoClient } = await import("mongodb");
    mongoClientPromise = new MongoClient(mongoUri, {
      serverSelectionTimeoutMS: 10000
    }).connect();
  }
  const client = await mongoClientPromise;
  return client.db(mongoDbName).collection("app_state");
}

async function readStateValue(key, fallback) {
  const collection = await mongoStateCollection();
  const doc = await collection.findOne({ _id: key });
  return doc?.value ?? fallback;
}

async function writeStateValue(key, value) {
  const collection = await mongoStateCollection();
  await collection.updateOne(
    { _id: key },
    {
      $set: {
        value,
        updatedAt: new Date().toISOString()
      },
      $setOnInsert: {
        createdAt: new Date().toISOString()
      }
    },
    { upsert: true }
  );
  return value;
}

function defaultAuthSettings() {
  if (!explicitAdminPassword) {
    throw new Error("ADMIN_PASSWORD must be set before creating a new admin account.");
  }
  const salt = randomBytes(16).toString("base64");
  return {
    username: defaultAdminUsername,
    passwordSalt: salt,
    passwordHash: hashPassword(defaultAdminPassword, salt),
    iterations: 120000,
    sessionSecret: randomBytes(32).toString("base64"),
    createdAt: new Date().toISOString()
  };
}

async function readDatabase() {
  await ensureDatabase();
  let records = [];
  if (useMongoStorage()) {
    records = await readStateValue("casinos", []);
    return visibleCasinoRecords((Array.isArray(records) ? records : []).map((record) => ({
      ...record,
      category: cleanText(record?.category ?? "", 120)
    })));
  }

  const raw = await readCleanJsonFile(dbFile);
  let database;
  try {
    database = JSON.parse(raw || "[]");
  } catch {
    return [];
  }

  records = Array.isArray(database) ? database : await decodeDatabase(database, { allowHashRepair: true });
  return visibleCasinoRecords(records.map((record) => ({
    ...record,
    category: cleanText(record?.category ?? "", 120)
  })));
}

async function writeDatabase(records) {
  await ensureDatabase();
  if (useMongoStorage()) {
    return await writeStateValue("casinos", Array.isArray(records) ? records : []);
  }

  await writeFile(dbFile, `${JSON.stringify(await encodeDatabase(records), null, 2)}\n`, "utf8");
}

function defaultFrontendSettings() {
  return {
    agentLogoData: "",
    agentName: "Your Client Brand",
    agentDescription: "Browse the verified directory, open the right links, and contact support when you need help.",
    messengerLink: "https://m.me/your_messenger_username",
    telegramLink: "https://t.me/your_username",
    notices: [
      "Welcome to your client access hub",
      "Verified links are updated from the backend",
      "Use search for fast access",
      "Primary links, partner links, and support details are available here"
    ],
    upcomingCasinos: [
      { iconData: "", title: "Upcoming Site", subtitle: "New listing coming soon" },
      { iconData: "", title: "Upcoming Site", subtitle: "Waiting for official links" },
      { iconData: "", title: "Upcoming Site", subtitle: "Opening soon" },
      { iconData: "", title: "Upcoming Site", subtitle: "Details will be posted here" }
    ],
    updatedAt: new Date().toISOString()
  };
}

function defaultClientConfig() {
  return {
    brand: {
      name: "Your Client Brand",
      shortName: "Client Hub",
      description: "A reusable verified directory for links, contacts, and service details.",
      themeColor: "#0f766e",
      backgroundColor: "#f6f8fb",
      iconPath: "/icons/6082487373150228230.jpg",
      canonicalUrl: "/"
    },
    business: {
      itemSingular: "Site",
      itemPlural: "Sites",
      recordSingular: "Listing",
      recordPlural: "Listings",
      ownerSingular: "Manager",
      primaryLinkLabel: "Primary Link",
      secondaryLinkLabel: "Partner Link",
      supportLabel: "Support",
      rateLabel: "Rate",
      notesLabel: "Notes",
      latestLabel: "Latest Sites",
      allLabel: "All Sites",
      trendingLabel: "Most Used Sites",
      upcomingLabel: "Upcoming Sites",
      contactPrimaryLabel: "Community",
      contactSecondaryLabel: "Telegram"
    },
    publicPage: {
      navHomeLabel: "Home",
      heroEyebrow: "Verified access directory",
      heroCopy: "Browse the verified directory, open the right links, and contact support when you need help.",
      upcomingTitle: "Upcoming Sites",
      upcomingSubtitle: "New listings and pending official links appear here.",
      trendingTitle: "Most Used Sites",
      trendingSubtitle: "Ranked by opens and searches.",
      directoryTitle: "Site Directory",
      directorySubtitle: "Latest additions and the full directory for faster access.",
      searchPlaceholder: "Search site, link, or support",
      clearSearchLabel: "Clear Search",
      emptyAllTitle: "No sites found",
      emptyAllText: "No records match your current search.",
      emptyLatestTitle: "No latest sites yet",
      emptyLatestText: "No records are available right now.",
      noTrendingTitle: "No usage data yet",
      noTrendingText: "Open or search listings to build the ranking.",
      defaultNotices: [
        "Welcome to your client access hub",
        "Verified links are updated from the backend",
        "Use search for fast access",
        "Primary links, partner links, and support details are available here"
      ],
      defaultUpcoming: [
        { iconData: "", title: "Upcoming Site", subtitle: "New listing coming soon" },
        { iconData: "", title: "Upcoming Site", subtitle: "Waiting for official links" },
        { iconData: "", title: "Upcoming Site", subtitle: "Opening soon" },
        { iconData: "", title: "Upcoming Site", subtitle: "Details will be posted here" }
      ]
    },
    adminPage: {
      title: "Directory Admin",
      eyebrow: "Backend panel",
      description: "Add, edit, delete, and manage logos, links, rates, support details, and visibility status.",
      frontendLinkLabel: "Frontend Panel",
      addButtonLabel: "Add Listing",
      dashboardTitle: "Backend Dashboard",
      dashboardSubtitle: "Quick health check for your client directory.",
      recordsTabLabel: "Listings",
      frontendTabLabel: "Frontend",
      securityTabLabel: "Security",
      manageButtonLabel: "Manage Listings",
      totalStatLabel: "Total Listings",
      activeGroupStatLabel: "Daily",
      inactiveStatLabel: "Maintenance / Hidden",
      recordsEyebrow: "Directory Records",
      recordsTitle: "Add, Edit, and Manage",
      recordsSubtitle: "Maintain logos, links, rates, support details, and visibility status.",
      savedSummaryLabel: "saved listings",
      addFormTitle: "Add Listing",
      editFormTitle: "Edit Listing",
      nameLabel: "Listing Name",
      namePlaceholder: "Example Site",
      groupLabel: "Listing Type",
      groupOptionLabel: "Daily Listing",
      statusLabel: "Listing Status",
      primaryLinkPlaceholder: "https://primary.example.com",
      secondaryLinkPlaceholder: "https://partner.example.com",
      descriptionPlaceholder: "Short listing description",
      supportPlaceholder: "Telegram, WhatsApp, Viber, phone, email, or notes",
      saveRecordLabel: "Save Listing",
      manageTitle: "Manage Listings",
      emptyTitle: "No listings yet",
      emptyText: "Add your first listing to start building the quick-access directory.",
      frontendSettingsTitle: "Frontend Settings",
      profileLogoLabel: "Profile Logo Picture",
      profileNameLabel: "Profile Name",
      profileDescriptionLabel: "Profile Description",
      upcomingEditorTitle: "Upcoming Slider",
      addUpcomingLabel: "Add Upcoming",
      deleteEyebrow: "Delete listing",
      deletePrompt: "Are you sure you want to delete",
      deleteButtonLabel: "Delete Listing"
    },
    loginPage: {
      title: "Admin Login",
      eyebrow: "Protected backend",
      description: "Sign in to manage records, links, logos, and support details.",
      submitLabel: "Unlock Backend",
      forgotLabel: "Forgot Username / Password?"
    },
    integrations: {
      enableTawkTo: false,
      tawkToSrc: ""
    }
  };
}

async function readClientConfig() {
  await ensureClientConfigFile();
  try {
    return normalizeClientConfig(JSON.parse(await readCleanJsonFile(clientConfigFile) || "{}"));
  } catch {
    return defaultClientConfig();
  }
}

function normalizeClientConfig(input = {}) {
  const fallback = defaultClientConfig();
  const brand = input.brand && typeof input.brand === "object" ? input.brand : {};
  const business = input.business && typeof input.business === "object" ? input.business : {};
  const publicPage = input.publicPage && typeof input.publicPage === "object" ? input.publicPage : {};
  const adminPage = input.adminPage && typeof input.adminPage === "object" ? input.adminPage : {};
  const loginPage = input.loginPage && typeof input.loginPage === "object" ? input.loginPage : {};
  const integrations = input.integrations && typeof input.integrations === "object" ? input.integrations : {};
  return {
    brand: {
      name: configText(brand.name, fallback.brand.name, 120),
      shortName: configText(brand.shortName, fallback.brand.shortName, 40),
      description: configText(brand.description, fallback.brand.description, 240),
      themeColor: cleanColor(brand.themeColor, fallback.brand.themeColor),
      backgroundColor: cleanColor(brand.backgroundColor, fallback.brand.backgroundColor),
      iconPath: cleanAssetPath(brand.iconPath, fallback.brand.iconPath),
      canonicalUrl: cleanAssetPath(brand.canonicalUrl, fallback.brand.canonicalUrl)
    },
    business: {
      itemSingular: configText(business.itemSingular, fallback.business.itemSingular, 60),
      itemPlural: configText(business.itemPlural, fallback.business.itemPlural, 60),
      recordSingular: configText(business.recordSingular, fallback.business.recordSingular, 60),
      recordPlural: configText(business.recordPlural, fallback.business.recordPlural, 60),
      ownerSingular: configText(business.ownerSingular, fallback.business.ownerSingular, 60),
      primaryLinkLabel: configText(business.primaryLinkLabel, fallback.business.primaryLinkLabel, 80),
      secondaryLinkLabel: configText(business.secondaryLinkLabel, fallback.business.secondaryLinkLabel, 80),
      supportLabel: configText(business.supportLabel, fallback.business.supportLabel, 80),
      rateLabel: configText(business.rateLabel, fallback.business.rateLabel, 60),
      notesLabel: configText(business.notesLabel, fallback.business.notesLabel, 60),
      latestLabel: configText(business.latestLabel, fallback.business.latestLabel, 80),
      allLabel: configText(business.allLabel, fallback.business.allLabel, 80),
      trendingLabel: configText(business.trendingLabel, fallback.business.trendingLabel, 80),
      upcomingLabel: configText(business.upcomingLabel, fallback.business.upcomingLabel, 80),
      contactPrimaryLabel: configText(business.contactPrimaryLabel, fallback.business.contactPrimaryLabel, 80),
      contactSecondaryLabel: configText(business.contactSecondaryLabel, fallback.business.contactSecondaryLabel, 80)
    },
    publicPage: normalizePublicPageConfig(publicPage, fallback),
    adminPage: normalizeTextObject(adminPage, fallback.adminPage),
    loginPage: normalizeTextObject(loginPage, fallback.loginPage),
    integrations: {
      enableTawkTo: integrations.enableTawkTo === true,
      tawkToSrc: cleanUrl(integrations.tawkToSrc || "")
    }
  };
}

function normalizePublicPageConfig(input, fallback) {
  const normalized = normalizeTextObject(input, fallback.publicPage);
  const notices = Array.isArray(input.defaultNotices)
    ? input.defaultNotices.map((notice) => cleanText(notice, 220)).filter(Boolean)
    : [];
  const upcoming = Array.isArray(input.defaultUpcoming) ? input.defaultUpcoming : [];
  normalized.defaultNotices = notices.length ? notices.slice(0, 10) : fallback.publicPage.defaultNotices;
  normalized.defaultUpcoming = upcoming
    .map((item) => ({
      iconData: cleanLogo(item?.iconData || ""),
      title: configText(item?.title, "Upcoming Site", 120),
      subtitle: configText(item?.subtitle, "Coming soon", 160)
    }))
    .filter((item) => item.title)
    .slice(0, 10);
  if (!normalized.defaultUpcoming.length) normalized.defaultUpcoming = fallback.publicPage.defaultUpcoming;
  return normalized;
}

function normalizeTextObject(input, fallback) {
  return Object.fromEntries(
    Object.entries(fallback).map(([key, value]) => [
      key,
      Array.isArray(value) ? value : configText(input[key], value, 500)
    ])
  );
}

async function readSettings() {
  await ensureDatabase();
  if (useMongoStorage()) {
    return normalizeSettings(await readStateValue("frontend-settings", defaultFrontendSettings()));
  }

  try {
    return normalizeSettings(JSON.parse(await readCleanJsonFile(settingsFile) || "{}"));
  } catch {
    return defaultFrontendSettings();
  }
}

async function writeSettings(settings) {
  const normalized = normalizeSettings(settings);
  if (useMongoStorage()) {
    return await writeStateValue("frontend-settings", normalized);
  }

  await mkdir(dataDir, { recursive: true });
  await writeFile(settingsFile, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
  return normalized;
}

async function readAnalytics() {
  await ensureDatabase();
  if (useMongoStorage()) {
    const analytics = await readStateValue("analytics", {});
    return analytics && typeof analytics === "object" && !Array.isArray(analytics) ? analytics : {};
  }

  try {
    const analytics = JSON.parse(await readCleanJsonFile(analyticsFile) || "{}");
    return analytics && typeof analytics === "object" && !Array.isArray(analytics) ? analytics : {};
  } catch {
    return {};
  }
}

async function writeAnalytics(analytics) {
  if (useMongoStorage()) {
    await writeStateValue("analytics", analytics && typeof analytics === "object" && !Array.isArray(analytics) ? analytics : {});
    return;
  }

  await mkdir(dataDir, { recursive: true });
  await writeFile(analyticsFile, `${JSON.stringify(analytics, null, 2)}\n`, "utf8");
}

async function incrementCasinoMetric(id, metric) {
  const analytics = await readAnalytics();
  analytics[id] = analytics[id] || {
    opens: 0,
    searches: 0,
    lastOpenedAt: "",
    lastSearchedAt: ""
  };

  if (metric === "searches") {
    analytics[id].searches = Number(analytics[id].searches || 0) + 1;
    analytics[id].lastSearchedAt = new Date().toISOString();
  } else {
    analytics[id].opens = Number(analytics[id].opens || 0) + 1;
    analytics[id].lastOpenedAt = new Date().toISOString();
  }

  await writeAnalytics(analytics);
}

async function getTrendingCasinos() {
  const [records, analytics] = await Promise.all([readDatabase(), readAnalytics()]);
  return records
    .map((record) => {
      const stats = analytics[record.id] || {};
      const opens = Number(stats.opens || 0);
      const searches = Number(stats.searches || 0);
      return {
        id: record.id,
        name: record.name,
        salaryType: "daily",
        logoData: record.logoData || "",
        playerLink: record.playerLink || "",
        agentLink: record.agentLink || "",
        customerServiceLink: record.customerServiceLink || "",
        opens,
        searches,
        score: opens * 3 + searches,
        note: `${opens} opens - ${searches} searches`
      };
    })
    .filter((record) => record.score > 0)
    .sort((a, b) => b.score - a.score || b.opens - a.opens || a.name.localeCompare(b.name))
    .slice(0, 5);
}

async function readAuth() {
  await ensureDatabase();
  if (useMongoStorage()) {
    const auth = await readStateValue("auth", null);
    return auth || defaultAuthSettings();
  }

  return JSON.parse(await readCleanJsonFile(authFile));
}

async function writeAuth(auth) {
  if (useMongoStorage()) {
    return await writeStateValue("auth", auth);
  }

  await mkdir(dataDir, { recursive: true });
  await writeFile(authFile, `${JSON.stringify(auth, null, 2)}\n`, "utf8");
  return auth;
}

async function readCleanJsonFile(filePath) {
  const raw = await readFile(filePath, "utf8");
  return trimToFirstJsonValue(raw.replace(/\u0000/g, "").trim());
}

function trimToFirstJsonValue(raw) {
  if (!raw) return raw;

  const opener = raw[0];
  const closer = opener === "{" ? "}" : opener === "[" ? "]" : "";
  if (!closer) return raw;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = 0; index < raw.length; index += 1) {
    const char = raw[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === "\"") {
        inString = false;
      }
      continue;
    }

    if (char === "\"") {
      inString = true;
    } else if (char === opener) {
      depth += 1;
    } else if (char === closer) {
      depth -= 1;
      if (depth === 0) return raw.slice(0, index + 1);
    }
  }

  return raw;
}

async function databaseHash(encodedData) {
  const auth = await readAuth();
  return createHmac("sha256", auth.sessionSecret).update(encodedData).digest("base64url");
}

async function encodeDatabase(records) {
  const encodedData = Buffer.from(JSON.stringify(records), "utf8").toString("base64");
  return {
    format: "casino-link-vault-db",
    version: 2,
    encoding: "base64-json",
    hashAlgorithm: "hmac-sha256",
    hash: await databaseHash(encodedData),
    data: encodedData,
    updatedAt: new Date().toISOString()
  };
}

async function decodeDatabase(database, options = {}) {
  if (
    !database ||
    database.format !== "casino-link-vault-db" ||
    database.encoding !== "base64-json" ||
    typeof database.data !== "string" ||
    typeof database.hash !== "string"
  ) {
    return [];
  }

  const expectedHash = await databaseHash(database.data);
  if (!safeCompare(database.hash, expectedHash) && !options.allowHashRepair) {
    throw new Error("Casino database hash check failed.");
  }

  const records = JSON.parse(Buffer.from(database.data, "base64").toString("utf8"));
  return Array.isArray(records) ? records : [];
}

async function migrateDatabaseEncoding() {
  if (useMongoStorage()) return;

  const raw = await readCleanJsonFile(dbFile);
  const database = JSON.parse(raw || "[]");
  if (Array.isArray(database)) {
    await writeDatabase(database);
    return;
  }
  if (database?.format === "casino-link-vault-db") {
    await writeDatabase(await decodeDatabase(database, { allowHashRepair: true }));
  }
}

function hashPassword(password, salt, iterations = 120000) {
  return pbkdf2Sync(String(password), salt, iterations, 32, "sha256").toString("base64");
}

function safeCompare(a, b) {
  const first = Buffer.from(String(a));
  const second = Buffer.from(String(b));
  return first.length === second.length && timingSafeEqual(first, second);
}

function parseCookies(req) {
  const cookies = {};
  for (const cookie of String(req.headers.cookie || "").split(";")) {
    const trimmed = cookie.trim();
    if (!trimmed) continue;
    const index = trimmed.indexOf("=");
    if (index <= 0) continue;
    try {
      cookies[trimmed.slice(0, index)] = decodeURIComponent(trimmed.slice(index + 1));
    } catch {
      continue;
    }
  }
  return cookies;
}

function signSession(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

async function createSessionCookie() {
  const auth = await readAuth();
  const expires = Date.now() + 1000 * 60 * 60 * 8;
  const payload = `${auth.username}.${expires}.${randomUUID()}`;
  const signature = signSession(payload, auth.sessionSecret);
  return `casino_admin=${encodeURIComponent(`${payload}.${signature}`)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`;
}

async function isAuthenticated(req) {
  const auth = await readAuth();
  const session = parseCookies(req).casino_admin;
  if (!session) return false;

  const parts = session.split(".");
  if (parts.length !== 4) return false;

  const [username, expires, nonce, signature] = parts;
  if (username !== auth.username || Number(expires) < Date.now() || !nonce) return false;

  return safeCompare(signature, signSession(`${username}.${expires}.${nonce}`, auth.sessionSecret));
}

function redirect(res, location) {
  res.writeHead(302, {
    Location: location,
    "Cache-Control": "no-store"
  });
  res.end();
}

async function requireAdmin(req, res) {
  if (await isAuthenticated(req)) return true;
  sendJson(res, 401, { error: "Admin login required." });
  return false;
}

function clientKey(req, scope) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const address = forwarded || req.socket.remoteAddress || "unknown";
  return `${scope}:${address}`;
}

function checkRateLimit(req, res, scope, limit, windowMs) {
  const key = clientKey(req, scope);
  const now = Date.now();
  const entry = rateLimits.get(key) || { count: 0, resetAt: now + windowMs };
  if (entry.resetAt <= now) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  rateLimits.set(key, entry);

  if (entry.count > limit) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    res.writeHead(429, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Retry-After": String(retryAfter)
    });
    res.end(JSON.stringify({ error: `Too many attempts. Try again in ${retryAfter} seconds.` }));
    return false;
  }
  return true;
}

function validateSameOrigin(req, res) {
  if (!["POST", "PUT", "DELETE"].includes(req.method || "")) return true;
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers.host;
  try {
    if (new URL(origin).host === host) return true;
  } catch {
    // fall through
  }
  sendJson(res, 403, { error: "Blocked cross-origin request." });
  return false;
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
  });
  res.end(JSON.stringify(payload));
}

async function sendManifest(res) {
  const config = await readClientConfig();
  res.writeHead(200, {
    "Content-Type": "application/manifest+json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify({
    name: config.brand.name,
    short_name: config.brand.shortName,
    description: config.brand.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: config.brand.backgroundColor,
    theme_color: config.brand.themeColor,
    orientation: "portrait-primary",
    icons: [
      {
        src: config.brand.iconPath,
        sizes: "512x512",
        type: iconMimeType(config.brand.iconPath),
        purpose: "any maskable"
      }
    ]
  }));
}

function iconMimeType(src) {
  const extension = path.extname(String(src || "")).toLowerCase();
  if (extension === ".png") return "image/png";
  if (extension === ".webp") return "image/webp";
  if (extension === ".svg") return "image/svg+xml";
  return "image/jpeg";
}

function sendError(res, error) {
  const status = error?.statusCode || 500;
  const message = status >= 500 ? "Server error." : error.message;
  sendJson(res, status, { error: message });
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 20_000_000) {
        req.destroy();
        reject(new Error("Request is too large."));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

async function readJsonBody(req) {
  const body = await readRequestBody(req);
  if (!body) return {};
  try {
    return JSON.parse(body);
  } catch {
    throw new BadRequestError("Request body must be valid JSON.");
  }
}

function cleanText(value, max = 4000) {
  return String(value || "").trim().slice(0, max);
}

function configText(value, fallback, max = 4000) {
  const text = cleanText(value, max);
  return text || fallback;
}

function cleanColor(value, fallback) {
  const text = cleanText(value, 24);
  return /^#[0-9a-f]{6}$/i.test(text) ? text : fallback;
}

function cleanAssetPath(value, fallback) {
  const text = cleanText(value, 1000);
  if (!text) return fallback;
  if (text.startsWith("/")) return text;
  return cleanUrl(text) || fallback;
}

function cleanEmail(value) {
  const text = cleanText(value, 254).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? text : "";
}

function cleanUrl(value) {
  const text = cleanText(value, 1000);
  if (!text) return "";
  try {
    const url = new URL(text);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

function cleanOptionalLink(value) {
  const text = cleanText(value, 1000);
  if (!text) return "";
  if (text.startsWith("tel:")) return text;
  if (text.startsWith("mailto:")) return text;
  return cleanUrl(text);
}

function cleanLogo(value) {
  const text = cleanText(value, 3_500_000);
  if (!text) return "";
  return /^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(text) ? text : "";
}

function cleanSalaryType(value) {
  return "daily";
}

function visibleCasinoRecords(records) {
  return records.filter((record) => record?.salaryType === "daily");
}

function publicCasinoRecord(record) {
  const {
    notes,
    category,
    ...publicRecord
  } = record;
  return {
    ...publicRecord,
    category: category ?? ""
  };
}

function publicCasinoRecords(records) {
  return visibleCasinoRecords(records)
    .filter((record) => (record.status || "active") !== "hidden")
    .map(publicCasinoRecord);
}

function cleanCasinoStatus(value) {
  return ["active", "maintenance", "hidden"].includes(value) ? value : "active";
}

function normalizeRecord(input, existing = {}) {
  const now = new Date().toISOString();
  const customerServiceButtons = normalizeCustomerServiceButtons(input, existing);
  return {
    id: existing.id || randomUUID(),
    name: cleanText(input.name, 160),
    salaryType: cleanSalaryType(input.salaryType || existing.salaryType),
    category: cleanText(input.category ?? existing.category ?? "", 120),
    status: cleanCasinoStatus(input.status || existing.status),
    rate: cleanText(input.rate, 160),
    description: cleanText(input.description, 1200),
    playerLink: cleanUrl(input.playerLink),
    agentLink: cleanUrl(input.agentLink),
    customerService: cleanText(input.customerService, 1200),
    customerServiceButtons,
    customerServiceLink: customerServiceButtons[0]?.link || cleanOptionalLink(input.customerServiceLink),
    notes: cleanText(input.notes, 1200),
    logoData: input.logoData === undefined ? existing.logoData || "" : cleanLogo(input.logoData),
    createdAt: existing.createdAt || now,
    updatedAt: now
  };
}

function normalizeCustomerServiceButtons(input = {}, existing = {}) {
  const rawButtons = Array.isArray(input.customerServiceButtons)
    ? input.customerServiceButtons
    : Array.isArray(existing.customerServiceButtons)
      ? existing.customerServiceButtons
      : [];
  const fallbackLink = cleanOptionalLink(input.customerServiceLink || existing.customerServiceLink || "");
  const fallbackButtons = rawButtons.length
    ? rawButtons
    : fallbackLink
      ? [{ label: "Support", link: fallbackLink }]
      : [];

  return fallbackButtons
    .slice(0, 2)
    .map((button, index) => ({
      label: cleanText(button?.label || (index === 0 ? "Support" : "Support 2"), 80),
      link: cleanOptionalLink(button?.link || "")
    }))
    .filter((button) => button.label || button.link);
}

function normalizeSettings(input = {}) {
  const fallback = defaultFrontendSettings();
  const notices = Array.isArray(input.notices)
    ? input.notices.map((notice) => cleanText(notice, 220)).filter(Boolean)
    : fallback.notices;
  const upcomingCasinos = Array.isArray(input.upcomingCasinos) ? input.upcomingCasinos : fallback.upcomingCasinos;

  return {
    agentLogoData: input.agentLogoData === undefined ? cleanLogo(fallback.agentLogoData) : cleanLogo(input.agentLogoData),
    agentName: cleanText(input.agentName || fallback.agentName, 160),
    agentDescription: cleanText(input.agentDescription || fallback.agentDescription, 700),
    messengerLink: cleanOptionalLink(input.messengerLink || fallback.messengerLink),
    telegramLink: cleanOptionalLink(input.telegramLink || fallback.telegramLink),
    notices: notices.slice(0, 10),
    upcomingCasinos: upcomingCasinos
      .map((item) => ({
        iconData: cleanLogo(item?.iconData || ""),
        title: cleanText(item?.title || "Upcoming Site", 120),
        subtitle: cleanText(item?.subtitle || "Coming soon", 160)
      }))
      .filter((item) => item.title)
      .slice(0, 10),
    updatedAt: new Date().toISOString()
  };
}

function verifyPassword(auth, password) {
  const incomingHash = hashPassword(password || "", auth.passwordSalt, auth.iterations);
  return safeCompare(incomingHash, auth.passwordHash);
}

function maskEmail(email) {
  const clean = cleanEmail(email);
  if (!clean) return "";
  const [name, domain] = clean.split("@");
  const visibleName = name.length <= 2 ? `${name[0] || ""}*` : `${name.slice(0, 2)}***${name.slice(-1)}`;
  return `${visibleName}@${domain}`;
}

function publicAuthSettings(auth) {
  return {
    username: auth.username || defaultAdminUsername,
    recoveryEmail: auth.recoveryEmail || "",
    recoveryEmailMasked: maskEmail(auth.recoveryEmail || ""),
    smtpConfigured: Boolean(auth.recoveryEmail && getBrevoApiKey(auth)),
    updatedAt: auth.updatedAt || auth.createdAt || ""
  };
}

function getBrevoApiKey(auth) {
  return brevoApiKey || cleanText(auth.brevoApiKey || "", 500);
}

async function sendBrevoVerificationCode(auth, code) {
  const email = cleanEmail(auth.recoveryEmail);
  const apiKey = getBrevoApiKey(auth);
  const senderEmail = brevoSenderEmail || cleanEmail(auth.recoveryEmail);
  if (!email || !apiKey || !senderEmail) {
    throw new Error("Bound email and Brevo API key are required before sending reset codes.");
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
      "api-key": apiKey
    },
    body: JSON.stringify({
      sender: { name: brevoSenderName, email: senderEmail },
      to: [{ email }],
      subject: "Client Access Hub verification code",
      htmlContent: `<p>Your Client Access Hub verification code is: <strong>${code}</strong></p><p>This code expires in 10 minutes. If you did not request this, ignore this email.</p>`,
      textContent: `Your Client Access Hub verification code is: ${code}\n\nThis code expires in 10 minutes. If you did not request this, ignore this email.`
    })
  });

  if (!response.ok) {
    let message = await response.text();
    try {
      const json = JSON.parse(message);
      message = json.message || json.error || message;
    } catch {
      // Keep Brevo's raw response text.
    }
    throw new Error(`Brevo email error ${response.status}: ${message || response.statusText}`);
  }
}

async function handleAuth(req, res, url) {
  if (!validateSameOrigin(req, res)) return;

  if (req.method === "GET" && url.pathname === "/api/auth/session") {
    sendJson(res, 200, { authenticated: await isAuthenticated(req) });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/auth/recovery") {
    const auth = await readAuth();
    sendJson(res, 200, {
      recoveryEnabled: Boolean(auth.recoveryEmail && getBrevoApiKey(auth)),
      recoveryEmailMasked: maskEmail(auth.recoveryEmail || "")
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/auth/account") {
    if (!(await requireAdmin(req, res))) return;
    sendJson(res, 200, publicAuthSettings(await readAuth()));
    return;
  }

  if (req.method === "PUT" && url.pathname === "/api/auth/account") {
    if (!checkRateLimit(req, res, "account-update", 8, 1000 * 60 * 15)) return;
    if (!(await requireAdmin(req, res))) return;
    const input = await readJsonBody(req);
    const auth = await readAuth();
    if (!verifyPassword(auth, input.currentPassword)) {
      sendJson(res, 401, { error: "Current password is required to change account settings." });
      return;
    }

    const username = cleanText(input.username || auth.username, 80);
    if (!username) {
      sendJson(res, 400, { error: "Username is required." });
      return;
    }

    const nextAuth = {
      ...auth,
      username,
      recoveryEmail: cleanEmail(input.recoveryEmail || ""),
      updatedAt: new Date().toISOString()
    };

    const newPassword = cleanText(input.newPassword || "", 200);
    if (newPassword) {
      const salt = randomBytes(16).toString("base64");
      nextAuth.passwordSalt = salt;
      nextAuth.passwordHash = hashPassword(newPassword, salt);
      nextAuth.iterations = 120000;
      nextAuth.sessionSecret = randomBytes(32).toString("base64");
    }

    const brevoKeyInput = cleanText(input.smtpAppPassword || "", 500);
    if (brevoKeyInput) {
      nextAuth.brevoApiKey = brevoKeyInput;
      delete nextAuth.smtpAppPassword;
    }

    delete nextAuth.recoveryCodeHash;
    delete nextAuth.recoveryCodeSalt;
    delete nextAuth.recoveryCodeExpiresAt;
    await writeAuth(nextAuth);
    sendJson(res, 200, publicAuthSettings(nextAuth));
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    if (!checkRateLimit(req, res, "login", 10, 1000 * 60 * 15)) return;
    const input = await readJsonBody(req);
    const auth = await readAuth();

    if (input.username === auth.username && verifyPassword(auth, input.password)) {
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Set-Cookie": await createSessionCookie()
      });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    sendJson(res, 401, { error: "Wrong username or password." });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/send-reset-code") {
    if (!checkRateLimit(req, res, "send-reset-code", 3, 1000 * 60 * 15)) return;
    const input = await readJsonBody(req);
    const email = cleanEmail(input.email || "");
    const auth = await readAuth();
    if (!auth.recoveryEmail || !getBrevoApiKey(auth)) {
      sendJson(res, 400, { error: "Password reset email is not configured yet. Add BREVO_API_KEY in Render and bind an email." });
      return;
    }
    if (email !== cleanEmail(auth.recoveryEmail)) {
      sendJson(res, 404, { error: "This email is not bound to the admin account." });
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const salt = randomBytes(16).toString("base64");
    const nextAuth = {
      ...auth,
      recoveryCodeSalt: salt,
      recoveryCodeHash: hashPassword(code, salt, 120000),
      recoveryCodeExpiresAt: new Date(Date.now() + 1000 * 60 * 10).toISOString(),
      updatedAt: new Date().toISOString()
    };
    await writeAuth(nextAuth);
    await sendBrevoVerificationCode(nextAuth, code);
    sendJson(res, 200, { ok: true, message: `Verification code sent to ${maskEmail(email)}.` });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/reset-with-code") {
    if (!checkRateLimit(req, res, "reset-with-code", 5, 1000 * 60 * 15)) return;
    const input = await readJsonBody(req);
    const auth = await readAuth();
    const email = cleanEmail(input.email || "");
    const code = cleanText(input.code || "", 20);
    const username = cleanText(input.username || "", 80);
    const password = cleanText(input.password || "", 200);

    if (!email || email !== cleanEmail(auth.recoveryEmail)) {
      sendJson(res, 400, { error: "Bound Gmail does not match." });
      return;
    }
    if (!auth.recoveryCodeHash || !auth.recoveryCodeSalt || new Date(auth.recoveryCodeExpiresAt || 0).getTime() < Date.now()) {
      sendJson(res, 400, { error: "Verification code is missing or expired." });
      return;
    }
    if (!safeCompare(hashPassword(code, auth.recoveryCodeSalt, 120000), auth.recoveryCodeHash)) {
      sendJson(res, 400, { error: "Wrong verification code." });
      return;
    }
    if (!username || !password) {
      sendJson(res, 400, { error: "New username and password are required." });
      return;
    }

    const salt = randomBytes(16).toString("base64");
    const nextAuth = {
      ...auth,
      username,
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
      iterations: 120000,
      sessionSecret: randomBytes(32).toString("base64"),
      updatedAt: new Date().toISOString()
    };
    delete nextAuth.recoveryCodeHash;
    delete nextAuth.recoveryCodeSalt;
    delete nextAuth.recoveryCodeExpiresAt;
    await writeAuth(nextAuth);
    sendJson(res, 200, { ok: true, message: "Admin username and password were reset. You can log in now." });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/logout") {
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": "casino_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"
    });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  sendJson(res, 404, { error: "Auth route not found." });
}

async function handleApi(req, res, url) {
  if (!validateSameOrigin(req, res)) return;

  if (url.pathname.startsWith("/api/auth/")) {
    await handleAuth(req, res, url);
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/casinos") {
    const records = await readDatabase();
    records.sort((a, b) => a.name.localeCompare(b.name));
    const payload = (await isAuthenticated(req)) ? records : publicCasinoRecords(records);
    sendJson(res, 200, payload);
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/frontend-settings") {
    sendJson(res, 200, await readSettings());
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/client-config") {
    sendJson(res, 200, await readClientConfig());
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/trending") {
    sendJson(res, 200, await getTrendingCasinos());
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/analytics/open") {
    const input = await readJsonBody(req);
    const id = cleanText(input.id, 80);
    if (id) await incrementCasinoMetric(id, "opens");
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/analytics/search") {
    const input = await readJsonBody(req);
    const ids = Array.isArray(input.ids) ? input.ids.slice(0, 10).map((id) => cleanText(id, 80)).filter(Boolean) : [];
    await Promise.all(ids.map((id) => incrementCasinoMetric(id, "searches")));
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "PUT" && url.pathname === "/api/frontend-settings") {
    if (!checkRateLimit(req, res, "frontend-settings", 60, 1000 * 60 * 15)) return;
    if (!(await requireAdmin(req, res))) return;
    const input = await readJsonBody(req);
    sendJson(res, 200, await writeSettings(input));
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/casinos") {
    if (!checkRateLimit(req, res, "casino-create", 120, 1000 * 60 * 15)) return;
    if (!(await requireAdmin(req, res))) return;
    const input = await readJsonBody(req);
    const record = normalizeRecord(input);
    if (!record.name) {
      sendJson(res, 400, { error: "Casino name is required." });
      return;
    }
    const records = await readDatabase();
    records.push(record);
    await writeDatabase(records);
    sendJson(res, 201, record);
    return;
  }

  const match = url.pathname.match(/^\/api\/casinos\/([^/]+)$/);
  if (!match) {
    sendJson(res, 404, { error: "API route not found." });
    return;
  }

  const id = decodeURIComponent(match[1]);
  const records = await readDatabase();
  const index = records.findIndex((record) => record.id === id);

  if (index === -1) {
    sendJson(res, 404, { error: "Casino record not found." });
    return;
  }

  if (req.method === "PUT") {
    if (!checkRateLimit(req, res, "casino-update", 180, 1000 * 60 * 15)) return;
    if (!(await requireAdmin(req, res))) return;
    const input = await readJsonBody(req);
    const updated = normalizeRecord(input, records[index]);
    if (!updated.name) {
      sendJson(res, 400, { error: "Casino name is required." });
      return;
    }
    records[index] = updated;
    await writeDatabase(records);
    sendJson(res, 200, updated);
    return;
  }

  if (req.method === "DELETE") {
    if (!checkRateLimit(req, res, "casino-delete", 60, 1000 * 60 * 15)) return;
    if (!(await requireAdmin(req, res))) return;
    const [deleted] = records.splice(index, 1);
    await writeDatabase(records);
    sendJson(res, 200, deleted);
    return;
  }

  sendJson(res, 405, { error: "Method not allowed." });
}

async function serveStatic(req, res, url) {
  let requested;
  try {
    requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  } catch {
    throw new BadRequestError("Request path is invalid.");
  }
  if (requested === "/data" || requested.startsWith("/data/")) {
    res.writeHead(404, {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    });
    res.end("Not found");
    return;
  }

  if (requested === "/manifest.json") {
    await sendManifest(res);
    return;
  }

  if (requested === "/admin.html" && !(await isAuthenticated(req))) {
    redirect(res, "/login.html");
    return;
  }
  if (requested === "/login.html" && (await isAuthenticated(req))) {
    redirect(res, "/admin.html");
    return;
  }

  const filePath = path.resolve(publicDir, `.${requested}`);
  const relativePath = path.relative(publicDir, filePath);
  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const content = await readFile(filePath);
    const type = mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
    });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url);
    } else {
      await serveStatic(req, res, url);
    }
  } catch (error) {
    sendError(res, error);
  }
});

try {
  await ensureDatabase();
  await migrateDatabaseEncoding();
  server.listen(port, () => {
    console.log(`Client Access Hub is running at http://localhost:${port}`);
  });
} catch (error) {
  console.error("Client Access Hub failed to start.");
  console.error(error?.stack || error?.message || error);
  if (useMongoStorage()) {
    console.error("MongoDB is enabled because MONGODB_URI is set. Check the Render MONGODB_URI value, Atlas database user password, and Atlas Network Access allowlist.");
  }
  process.exit(1);
}
