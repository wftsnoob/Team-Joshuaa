import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { pbkdf2Sync, randomBytes } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "data");
const authFile = path.join(dataDir, "auth.json");
const mongoUri = cleanText(process.env.MONGODB_URI || "", 2000);
const mongoDbName = cleanText(process.env.MONGODB_DB || "client_access_hub", 120);
const [username, password] = process.argv.slice(2);

if (!username || !password) {
  console.error("Usage: node reset-admin-password.mjs <username> <password>");
  process.exit(1);
}

function hashPassword(value, salt, iterations = 120000) {
  return pbkdf2Sync(String(value), salt, iterations, 32, "sha256").toString("base64");
}

function cleanText(value, max = 4000) {
  return String(value || "").trim().slice(0, max);
}

async function readMongoAuth() {
  const { MongoClient } = await import("mongodb");
  const client = new MongoClient(mongoUri);
  try {
    await client.connect();
    const collection = client.db(mongoDbName).collection("app_state");
    const doc = await collection.findOne({ _id: "auth" });
    return {
      collection,
      client,
      existing: doc?.value || {}
    };
  } catch (error) {
    await client.close().catch(() => {});
    throw error;
  }
}

if (mongoUri) {
  const { collection, client, existing } = await readMongoAuth();
  try {
    const salt = randomBytes(16).toString("base64");
    const auth = {
      ...existing,
      username,
      passwordSalt: salt,
      passwordHash: hashPassword(password, salt),
      iterations: 120000,
      sessionSecret: randomBytes(32).toString("base64"),
      updatedAt: new Date().toISOString()
    };
    await collection.updateOne(
      { _id: "auth" },
      {
        $set: {
          value: auth,
          updatedAt: new Date().toISOString()
        },
        $setOnInsert: {
          createdAt: new Date().toISOString()
        }
      },
      { upsert: true }
    );
  } finally {
    await client.close();
  }
} else {
  await mkdir(dataDir, { recursive: true });
  const existing = existsSync(authFile)
    ? JSON.parse(await readFile(authFile, "utf8"))
    : {};
  const salt = randomBytes(16).toString("base64");
  const auth = {
    ...existing,
    username,
    passwordSalt: salt,
    passwordHash: hashPassword(password, salt),
    iterations: 120000,
    sessionSecret: randomBytes(32).toString("base64"),
    updatedAt: new Date().toISOString()
  };
  await writeFile(authFile, `${JSON.stringify(auth, null, 2)}\n`, "utf8");
}

console.log(`Admin login updated for "${username}".`);
