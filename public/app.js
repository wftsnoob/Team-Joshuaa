const form = document.querySelector("#casinoForm");
const DEFAULT_CLIENT_CONFIG = {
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
      { iconData: "", title: "Upcoming Site", subtitle: "New listing coming soon" }
    ]
  },
  adminPage: {
    title: "Directory Admin",
    addButtonLabel: "Add Listing",
    addFormTitle: "Add Listing",
    editFormTitle: "Edit Listing",
    saveRecordLabel: "Save Listing",
    deleteButtonLabel: "Delete Listing"
  },
  integrations: {
    enableTawkTo: false,
    tawkToSrc: ""
  }
};
const DEFAULT_NOTICES = [
  ...DEFAULT_CLIENT_CONFIG.publicPage.defaultNotices
];
const casinoId = document.querySelector("#casinoId");
const formTitle = document.querySelector("#formTitle");
const nameInput = document.querySelector("#nameInput");
const salaryTypeInput = document.querySelector("#salaryTypeInput");
const categoryInput = document.querySelector("#categoryInput");
const statusInput = document.querySelector("#statusInput");
const logoInput = document.querySelector("#logoInput");
const logoPreview = document.querySelector("#logoPreview");
const playerLinkInput = document.querySelector("#playerLinkInput");
const agentLinkInput = document.querySelector("#agentLinkInput");
const rateInput = document.querySelector("#rateInput");
const descriptionInput = document.querySelector("#descriptionInput");
const customerServiceInput = document.querySelector("#customerServiceInput");
const customerServiceButton1LabelInput = document.querySelector("#customerServiceButton1LabelInput");
const customerServiceButton1LinkInput = document.querySelector("#customerServiceButton1LinkInput");
const customerServiceButton2LabelInput = document.querySelector("#customerServiceButton2LabelInput");
const customerServiceButton2LinkInput = document.querySelector("#customerServiceButton2LinkInput");
const notesInput = document.querySelector("#notesInput");
const formStatus = document.querySelector("#formStatus");
const cancelEditButton = document.querySelector("#cancelEditButton");
const newCasinoButton = document.querySelector("#newCasinoButton");
const searchInput = document.querySelector("#searchInput");
const searchSuggestions = document.querySelector("#searchSuggestions");
const clearSearchButton = document.querySelector("#clearSearchButton");
const managementFilter = document.querySelector("#managementFilter");
const filterButtons = [...document.querySelectorAll(".filter-tab")];
const pageTabs = [...document.querySelectorAll(".page-tab")];
const heroViewButtons = [...document.querySelectorAll("[data-hero-view]")];
const navMenuToggle = document.querySelector("#navMenuToggle");
const adminMenuToggle = document.querySelector("#adminMenuToggle");
const adminTabs = [...document.querySelectorAll(".admin-tab")];
const adminSections = [...document.querySelectorAll("[data-admin-section]")];
const adminViewOpeners = [...document.querySelectorAll("[data-open-admin-view]")];
const themeToggle = document.querySelector("#themeToggle");
const backToTopButton = document.querySelector("#backToTopButton");
const logoutButton = document.querySelector("#logoutButton");
const casinoList = document.querySelector("#casinoList");
const allCasinoList = document.querySelector("#allCasinoList");
const latestCasinoList = document.querySelector("#latestCasinoList");
const casinoCount = document.querySelector("#casinoCount");
const emptyState = document.querySelector("#emptyState");
const allEmptyState = document.querySelector("#allEmptyState");
const latestEmptyState = document.querySelector("#latestEmptyState");
const template = document.querySelector("#casinoCardTemplate");
const isAdminPanel = document.body.dataset.panel === "admin";
const totalCasinoStat = document.querySelector("#totalCasinoStat");
const dailyCasinoStat = document.querySelector("#dailyCasinoStat");
const inactiveCasinoStat = document.querySelector("#inactiveCasinoStat");
const deleteCasinoModal = document.querySelector("#deleteCasinoModal");
const deleteCasinoName = document.querySelector("#deleteCasinoName");
const confirmDeleteCasinoButton = document.querySelector("#confirmDeleteCasinoButton");
const accountSettingsForm = document.querySelector("#accountSettingsForm");
const accountUsernameInput = document.querySelector("#accountUsernameInput");
const recoveryEmailInput = document.querySelector("#recoveryEmailInput");
const smtpAppPasswordInput = document.querySelector("#smtpAppPasswordInput");
const accountNewPasswordInput = document.querySelector("#accountNewPasswordInput");
const accountCurrentPasswordInput = document.querySelector("#accountCurrentPasswordInput");
const recoveryStatusText = document.querySelector("#recoveryStatusText");
const accountStatus = document.querySelector("#accountStatus");
const frontendSettingsForm = document.querySelector("#frontendSettingsForm");
const agentLogoInput = document.querySelector("#agentLogoInput");
const agentLogoPreview = document.querySelector("#agentLogoPreview");
const agentNameInput = document.querySelector("#agentNameInput");
const agentDescriptionInput = document.querySelector("#agentDescriptionInput");
const messengerLinkInput = document.querySelector("#messengerLinkInput");
const telegramLinkInput = document.querySelector("#telegramLinkInput");
const noticeEditorList = document.querySelector("#noticeEditorList");
const upcomingEditorList = document.querySelector("#upcomingEditorList");
const addNoticeButton = document.querySelector("#addNoticeButton");
const addUpcomingButton = document.querySelector("#addUpcomingButton");
const settingsStatus = document.querySelector("#settingsStatus");
const noticeTrack = document.querySelector("#noticeTrack");
const upcomingTrack = document.querySelector("#upcomingTrack");
const agentAvatar = document.querySelector("#agentAvatar");
const agentName = document.querySelector("#agentName");
const agentDescription = document.querySelector("#agentDescription");
const messengerLink = document.querySelector("#messengerLink");
const telegramLink = document.querySelector("#telegramLink");
const trendingList = document.querySelector("#trendingList");
const frontDashboard = document.querySelector(".front-dashboard");
const upcomingSection = document.querySelector(".owner-logo-strip");
const salaryPanel = document.querySelector(".salary-panel");
const allSection = document.querySelector('[aria-label="All casinos"]');
const latestSection = document.querySelector('[aria-label="Latest casinos"]');

let casinos = [];
let selectedLogoData = "";
let frontendSettings = null;
let clientConfig = cloneDefaultConfig();
let selectedAgentLogoData = "";
let searchAnalyticsTimer = null;
let activeFilter = "all";
let activeManagement = "all";
let managementSnapshot = "";
let activeView = "home";
let activeAdminView = "dashboard";
let trendingCasinoIds = new Set();
let isLoadingCasinos = false;
let pendingDeleteRecord = null;
let deleteModalInstance = null;
let casinoSnapshot = "";
let trendingSnapshot = "";

function cloneDefaultConfig() {
  return JSON.parse(JSON.stringify(DEFAULT_CLIENT_CONFIG));
}

function mergeObjects(fallback, input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return fallback;
  const output = { ...fallback };
  Object.entries(input).forEach(([key, value]) => {
    if (value && typeof value === "object" && !Array.isArray(value) && fallback[key] && typeof fallback[key] === "object" && !Array.isArray(fallback[key])) {
      output[key] = mergeObjects(fallback[key], value);
    } else if (value !== undefined && value !== null && value !== "") {
      output[key] = value;
    }
  });
  return output;
}

function configValue(section, key) {
  return clientConfig?.[section]?.[key] || DEFAULT_CLIENT_CONFIG?.[section]?.[key] || "";
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element && value) element.textContent = value;
}

function setAllText(selector, value) {
  if (!value) return;
  document.querySelectorAll(selector).forEach((element) => {
    element.textContent = value;
  });
}

function setPlaceholder(selector, value) {
  const element = document.querySelector(selector);
  if (element && value) element.placeholder = value;
}

function setMeta(name, value, property = false) {
  if (!value) return;
  const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  const element = document.querySelector(selector);
  if (element) element.content = value;
}

function setLabelFor(inputId, text) {
  if (!text) return;
  const input = document.querySelector(`#${inputId}`);
  const label = input?.closest("label");
  if (!label) return;
  const textNode = [...label.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
  if (textNode) {
    textNode.textContent = `\n            ${text}\n            `;
  }
}

function applyClientConfig() {
  const brand = clientConfig.brand;
  const business = clientConfig.business;
  const publicPage = clientConfig.publicPage;
  const adminPage = clientConfig.adminPage;

  document.title = isAdminPanel ? `${adminPage.title} | ${brand.name}` : brand.name;
  setMeta("theme-color", brand.themeColor);
  setMeta("description", brand.description);
  setMeta("og:title", brand.name, true);
  setMeta("og:description", brand.description, true);
  const icon = document.querySelector('link[rel="icon"]');
  if (icon) icon.href = brand.iconPath;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = brand.canonicalUrl || "/";

  if (isAdminPanel) {
    setText(".admin-hero .eyebrow", adminPage.eyebrow);
    setText(".admin-hero h1", adminPage.title);
    setText(".admin-hero .hero-copy", adminPage.description);
    setText(".admin-hero .hero-actions a", adminPage.frontendLinkLabel);
    setText("#newCasinoButton", adminPage.addButtonLabel);
    setText('[data-admin-view="casinos"]', adminPage.recordsTabLabel);
    setText('[data-admin-view="frontend"]', adminPage.frontendTabLabel);
    setText('[data-admin-view="security"]', adminPage.securityTabLabel);
    setText('[data-admin-section="dashboard"] .admin-view-heading h2', adminPage.dashboardTitle);
    setText('[data-admin-section="dashboard"] .section-subtitle', adminPage.dashboardSubtitle);
    setText('[data-open-admin-view="casinos"]', adminPage.manageButtonLabel);
    setText(".admin-stat-card:nth-child(1) span", adminPage.totalStatLabel);
    setText(".admin-stat-card:nth-child(2) span", adminPage.activeGroupStatLabel);
    setText(".admin-stat-card:nth-child(3) span", adminPage.inactiveStatLabel);
    setText('[data-admin-section="casinos"] .admin-view-heading .eyebrow', adminPage.recordsEyebrow);
    setText('[data-admin-section="casinos"] .admin-view-heading h2', adminPage.recordsTitle);
    setText('[data-admin-section="casinos"] .admin-view-heading .section-subtitle', adminPage.recordsSubtitle);
    setPlaceholder("#searchInput", publicPage.searchPlaceholder);
    setText(".summary span", adminPage.savedSummaryLabel);
    setText("#formTitle", casinoId?.value ? adminPage.editFormTitle : adminPage.addFormTitle);
    setLabelFor("nameInput", adminPage.nameLabel);
    setPlaceholder("#nameInput", adminPage.namePlaceholder);
    setLabelFor("salaryTypeInput", adminPage.groupLabel);
    const groupOption = salaryTypeInput?.querySelector('option[value="daily"]');
    if (groupOption) groupOption.textContent = adminPage.groupOptionLabel;
    setLabelFor("statusInput", adminPage.statusLabel);
    setLabelFor("playerLinkInput", business.primaryLinkLabel);
    setPlaceholder("#playerLinkInput", adminPage.primaryLinkPlaceholder);
    setLabelFor("agentLinkInput", business.secondaryLinkLabel);
    setPlaceholder("#agentLinkInput", adminPage.secondaryLinkPlaceholder);
    setLabelFor("rateInput", business.rateLabel);
    setLabelFor("descriptionInput", "Description");
    setPlaceholder("#descriptionInput", adminPage.descriptionPlaceholder);
    setLabelFor("customerServiceInput", business.supportLabel);
    setPlaceholder("#customerServiceInput", adminPage.supportPlaceholder);
    setLabelFor("customerServiceButton1LabelInput", "CSR 1 NAME");
    setLabelFor("customerServiceButton1LinkInput", "Customer Service 1 Link");
    setLabelFor("customerServiceButton2LabelInput", "CSR 2 NAME");
    setLabelFor("customerServiceButton2LinkInput", "Customer Service 2 Link");
    setLabelFor("notesInput", business.notesLabel);
    setText('#casinoForm button[type="submit"]', adminPage.saveRecordLabel);
    setText("#casinoDirectory .section-heading h2", adminPage.manageTitle);
    setText("#clearSearchButton", publicPage.clearSearchLabel);
    setText("#emptyState h3", adminPage.emptyTitle);
    setText("#emptyState p", adminPage.emptyText);
    setText("#frontendManager .section-heading h2", adminPage.frontendSettingsTitle);
    setLabelFor("agentLogoInput", adminPage.profileLogoLabel);
    setLabelFor("agentNameInput", adminPage.profileNameLabel);
    setLabelFor("agentDescriptionInput", adminPage.profileDescriptionLabel);
    setText(".settings-list-header:nth-of-type(2) h3", adminPage.upcomingEditorTitle);
    setText("#addUpcomingButton", adminPage.addUpcomingLabel);
    setText("#deleteCasinoModal .modal-header .eyebrow", adminPage.deleteEyebrow);
    setText("#confirmDeleteCasinoButton", adminPage.deleteButtonLabel);
    return;
  }

  setText('[data-view="home"]', publicPage.navHomeLabel);
  setText('[data-view="latest"]', business.latestLabel);
  setText('[data-view="all"]', business.allLabel);
  setText(".nav-admin-link", adminPage.title);
  setText(".hero .eyebrow", publicPage.heroEyebrow);
  setText(".upcoming-heading h2", publicPage.upcomingTitle || business.upcomingLabel);
  setText(".upcoming-heading .section-subtitle", publicPage.upcomingSubtitle);
  setText(".trending-section .section-heading h2", publicPage.trendingTitle || business.trendingLabel);
  setText(".trending-section .section-subtitle", publicPage.trendingSubtitle);
  setText(".salary-panel > .section-heading h2", publicPage.directoryTitle);
  setText(".salary-panel > .section-heading .section-subtitle", publicPage.directorySubtitle);
  setPlaceholder("#searchInput", publicPage.searchPlaceholder);
  setText("#clearSearchButton", publicPage.clearSearchLabel);
  setText('[aria-label="All casinos"] .salary-title', business.allLabel);
  setText('[aria-label="Latest casinos"] .salary-title', business.latestLabel);
  setText("#allEmptyState h3", publicPage.emptyAllTitle);
  setText("#allEmptyState p", publicPage.emptyAllText);
  setText("#latestEmptyState h3", publicPage.emptyLatestTitle);
  setText("#latestEmptyState p", publicPage.emptyLatestText);
  setAllText("#messengerLink", business.contactPrimaryLabel);
  setAllText("#telegramLink", business.contactSecondaryLabel);
}

async function loadClientConfig() {
  const response = await fetch("/api/client-config");
  if (!response.ok) throw new Error("Could not load client configuration.");
  clientConfig = mergeObjects(cloneDefaultConfig(), await response.json());
  applyClientConfig();
  loadTawkWidget();
}

function loadTawkWidget() {
  const integrations = clientConfig.integrations || {};
  if (!integrations.enableTawkTo || !integrations.tawkToSrc || document.querySelector("[data-client-chat-widget]")) return;
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();
  const script = document.createElement("script");
  script.async = true;
  script.src = integrations.tawkToSrc;
  script.charset = "UTF-8";
  script.dataset.clientChatWidget = "true";
  script.setAttribute("crossorigin", "anonymous");
  document.head.append(script);
}

function applyTheme(theme) {
  const nextTheme = theme === "night" ? "night" : "day";
  document.body.dataset.theme = nextTheme;
  if (themeToggle) {
    themeToggle.textContent = nextTheme === "night" ? "Day Mode" : "Night Mode";
    themeToggle.setAttribute("aria-pressed", String(nextTheme === "night"));
  }
}

function loadTheme() {
  const savedTheme = localStorage.getItem("casino-theme");
  applyTheme(savedTheme || "night");
}

function toggleTheme() {
  const nextTheme = document.body.dataset.theme === "night" ? "day" : "night";
  localStorage.setItem("casino-theme", nextTheme);
  applyTheme(nextTheme);
}

loadTheme();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js").catch(() => {});
  });
}

function setStatus(message, isError = false) {
  if (!formStatus) return;
  formStatus.textContent = message;
  formStatus.style.color = isError ? "#b42318" : "";
}

function setSettingsStatus(message, isError = false) {
  if (!settingsStatus) return;
  settingsStatus.textContent = message;
  settingsStatus.style.color = isError ? "#b42318" : "";
}

function setAccountStatus(message, isError = false) {
  if (!accountStatus) return;
  accountStatus.textContent = message;
  accountStatus.style.color = isError ? "#b42318" : "";
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function imageFileToLogoDataUrl(file, maxSize = 420) {
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return fileToDataUrl(file);
  }

  const dataUrl = await fileToDataUrl(file);
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read image file."));
    img.src = dataUrl;
  });

  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL("image/webp", 0.86);
}

function renderLogoPreview(dataUrl) {
  if (!logoPreview) return;
  logoPreview.innerHTML = "";
  if (!dataUrl) {
    const empty = document.createElement("span");
    empty.textContent = "No logo selected";
    logoPreview.append(empty);
    return;
  }
  const image = document.createElement("img");
  image.src = dataUrl;
  image.alt = `Selected ${configValue("business", "recordSingular") || "listing"} logo`;
  logoPreview.append(image);
}

function renderAgentLogoPreview(dataUrl) {
  if (!agentLogoPreview) return;
  agentLogoPreview.innerHTML = "";
  if (!dataUrl) {
    const empty = document.createElement("span");
    empty.textContent = "No profile logo selected";
    agentLogoPreview.append(empty);
    return;
  }
  const image = document.createElement("img");
  image.src = dataUrl;
  image.alt = "Selected profile logo";
  agentLogoPreview.append(image);
}

function resetForm() {
  if (!form) return;
  form.reset();
  casinoId.value = "";
  if (salaryTypeInput) salaryTypeInput.value = "daily";
  if (categoryInput) categoryInput.value = "";
  if (statusInput) statusInput.value = "active";
  selectedLogoData = "";
  formTitle.textContent = clientConfig.adminPage.addFormTitle || "Add Listing";
  cancelEditButton.classList.add("hidden");
  renderLogoPreview("");
  setStatus("");
}

function normalizeSearchText(record) {
  return [
    record.name,
    record.salaryType,
    record.status,
    record.rate,
    record.description,
    record.playerLink,
    record.agentLink,
    record.customerService,
    record.category,
    record.customerServiceLink,
    ...(record.customerServiceButtons || []).flatMap((button) => [button.label, button.link]),
    record.notes
  ].join(" ").toLowerCase();
}

function formatDate(value) {
  if (!value) return "New record";
  return `Updated ${new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value))}`;
}

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "C";
}

function setLink(anchor, url) {
  if (url) {
    anchor.href = url;
    anchor.classList.remove("disabled");
  } else {
    anchor.removeAttribute("href");
    anchor.classList.add("disabled");
  }
}

function setContactLink(anchor, url) {
  if (!anchor) return;
  if (url) {
    anchor.href = url;
    anchor.classList.remove("disabled");
  } else {
    anchor.removeAttribute("href");
    anchor.classList.add("disabled");
  }
}

function getCustomerServiceButtons(record) {
  const buttons = Array.isArray(record.customerServiceButtons) ? record.customerServiceButtons : [];
  const supportLabel = configValue("business", "supportLabel") || "Support";
  const normalized = buttons
    .slice(0, 2)
    .map((button, index) => ({
      label: String(button?.label || (index === 0 ? supportLabel : `${supportLabel} 2`)).trim(),
      link: String(button?.link || "").trim()
    }))
    .filter((button) => button.label || button.link);

  if (!normalized.length && record.customerServiceLink) {
    normalized.push({
      label: supportLabel,
      link: record.customerServiceLink
    });
  }

  while (normalized.length < 2) {
    normalized.push({
      label: normalized.length === 0 ? supportLabel : `${supportLabel} 2`,
      link: ""
    });
  }

  return normalized.slice(0, 2);
}

function renderRateLine(container, value) {
  if (!container) return;
  container.innerHTML = "";
  const rateLabel = configValue("business", "rateLabel") || "Rate";
  const rates = String(value || "")
    .split(/\r?\n/)
    .map((item) => item.trim().replace(/^[•*-]\s*/, ""))
    .filter(Boolean);

  if (!rates.length) {
    container.textContent = `${rateLabel}: Not set`;
    return;
  }

  const label = document.createElement("span");
  label.className = "rate-label";
  label.textContent = `${rateLabel}:`;
  container.append(label);

  const list = document.createElement("ul");
  list.className = "rate-list";
  rates.forEach((item) => {
    const entry = document.createElement("li");
    entry.textContent = item;
    list.append(entry);
  });
  container.append(list);
}

function cleanRateValue(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map((item) => item.trim().replace(/^[•*-]\s*/, ""))
    .filter(Boolean)
    .join("\n");
}

function insertTextAtCursor(input, text) {
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  input.value = `${input.value.slice(0, start)}${text}${input.value.slice(end)}`;
  const nextPosition = start + text.length;
  input.setSelectionRange(nextPosition, nextPosition);
}

function setupRateInputBullets() {
  if (!rateInput) return;

  rateInput.addEventListener("focus", () => {
    if (!rateInput.value.trim()) {
      rateInput.value = "• ";
      rateInput.setSelectionRange(rateInput.value.length, rateInput.value.length);
    }
  });

  rateInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    insertTextAtCursor(rateInput, "\n• ");
  });
}

function renderNoticeTrack(notices = []) {
  if (!noticeTrack) return;
  noticeTrack.innerHTML = "";
  noticeTrack.classList.remove("is-animated");
  const noticeContainer = noticeTrack.closest(".top-notice");
  const visibleNotices = Array.isArray(notices) ? notices.filter(Boolean) : [];
  noticeContainer?.classList.toggle("hidden", visibleNotices.length === 0);
  if (!visibleNotices.length) return;
  noticeTrack.classList.add("is-animated");

  for (let copy = 0; copy < 2; copy += 1) {
    const group = document.createElement("div");
    group.className = "notice-group";
    if (copy === 1) group.setAttribute("aria-hidden", "true");
    for (const notice of visibleNotices) {
      const item = document.createElement("span");
      item.textContent = notice;
      group.append(item);
    }
    noticeTrack.append(group);
  }
}

function renderUpcomingTrack(items = []) {
  if (!upcomingTrack) return;
  upcomingTrack.innerHTML = "";
  const visibleItems = items.length ? items : clientConfig.publicPage.defaultUpcoming;
  for (const item of visibleItems) {
    const card = document.createElement("div");
    card.className = "owner-logo";

    const mark = document.createElement("div");
    mark.className = "owner-logo-mark";
    if (item.iconData) {
      const markImage = document.createElement("img");
      markImage.src = item.iconData;
      markImage.alt = `${item.title || configValue("business", "itemSingular")} icon`;
      mark.append(markImage);
    } else {
      mark.classList.add("empty-logo-mark");
      mark.setAttribute("aria-label", "No logo uploaded yet");
    }

    const copy = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = item.title || configValue("business", "upcomingLabel") || "Upcoming";
    const subtitle = document.createElement("span");
    subtitle.textContent = item.subtitle || "Coming soon";
    copy.append(title, subtitle);
    card.append(mark, copy);
    upcomingTrack.append(card);
  }
}

function renderTrendingList(items = []) {
  if (!trendingList) return;
  trendingCasinoIds = new Set(items.map((item) => item.id).filter(Boolean));
  trendingList.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("article");
    empty.className = "trending-card trending-empty-card";
    empty.innerHTML = "<span class=\"trending-rank\">--</span><div><strong></strong><p></p></div>";
    empty.querySelector("strong").textContent = clientConfig.publicPage.noTrendingTitle;
    empty.querySelector("p").textContent = clientConfig.publicPage.noTrendingText;
    trendingList.append(empty);
    return;
  }

  items.forEach((item, index) => {
    const link = item.agentLink || item.playerLink || item.customerServiceLink || "";
    const card = document.createElement(link ? "a" : "article");
    card.className = "trending-card";
    card.style.setProperty("--delay", `${Math.min(index * 45, 240)}ms`);
    if (link) {
      card.href = link;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      card.addEventListener("click", () => trackCasinoOpen(item.id));
    }

    const rank = document.createElement("span");
    rank.className = "trending-rank";
    rank.textContent = String(index + 1).padStart(2, "0");

    const logo = document.createElement("span");
    logo.className = "trending-logo";
    if (item.logoData) {
      const image = document.createElement("img");
      image.src = item.logoData;
      image.alt = `${item.name || configValue("business", "itemSingular")} logo`;
      logo.append(image);
    } else {
      logo.textContent = initials(item.name || configValue("business", "itemSingular"));
    }

    const copy = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = item.name || configValue("business", "trendingLabel") || "Trending";
    const note = document.createElement("p");
    note.textContent = item.note || "Trending from opens and searches";
    copy.append(title, note);
    card.append(rank, logo, copy);
    trendingList.append(card);
  });
}

async function loadTrendingCasinos() {
  if (!trendingList) return;
  const response = await fetch("/api/trending");
  const items = await response.json();
  const nextSnapshot = JSON.stringify(items);
  if (nextSnapshot === trendingSnapshot) return;
  trendingSnapshot = nextSnapshot;
  renderTrendingList(items);
  renderCasinos();
}

function refreshTrendingSoon() {
  if (isAdminPanel) return;
  window.setTimeout(() => {
    loadTrendingCasinos().catch(() => {});
  }, 300);
}

function trackCasinoOpen(id) {
  if (!id || isAdminPanel) return;
  fetch("/api/analytics/open", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
    keepalive: true
  }).catch(() => {});
  refreshTrendingSoon();
}

function trackSearchAnalytics(query, records) {
  if (isAdminPanel || query.length < 2) return;
  window.clearTimeout(searchAnalyticsTimer);
  const ids = records.slice(0, 8).map((record) => record.id).filter(Boolean);
  if (!ids.length) return;

  searchAnalyticsTimer = window.setTimeout(() => {
    fetch("/api/analytics/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
      keepalive: true
    }).catch(() => {});
    refreshTrendingSoon();
  }, 900);
}

function usableNotices(notices = []) {
  const legacyNotices = new Set([
    "Welcome to Team Alpha Squad",
    "All trusted casino links are updated from the backend",
    "Use the search box for fast access",
    "Player links, agent links, and customer service are available here"
  ]);
  const cleaned = Array.isArray(notices) ? notices.filter(Boolean) : [];
  if (!cleaned.length || cleaned.some((notice) => String(notice).includes("Team Alpha Squad"))) return [];
  if (cleaned.every((notice) => legacyNotices.has(String(notice)))) return [];
  return cleaned;
}

function applyFrontendSettings(settings) {
  if (agentAvatar) {
    agentAvatar.innerHTML = "";
    agentAvatar.classList.remove("empty-agent-avatar");
    if (settings.agentLogoData) {
      const image = document.createElement("img");
      image.src = settings.agentLogoData;
      image.alt = `${settings.agentName || clientConfig.brand.name} logo`;
      agentAvatar.append(image);
    } else {
      agentAvatar.classList.add("empty-agent-avatar");
    }
  }
  const staleNames = new Set(["Your Agent Name", "TEAM ALPHA SQUAD", "Team Alpha Squad"]);
  const displayName = settings.agentName && !staleNames.has(settings.agentName)
    ? settings.agentName
    : clientConfig.brand.name;
  const staleDescriptions = new Set([
    "I handle trusted casino links. Browse the list below to find the right casino, open agent links, and contact me for assistance."
  ]);
  const displayDescription = settings.agentDescription && !staleDescriptions.has(settings.agentDescription)
    ? settings.agentDescription
    : clientConfig.publicPage.heroCopy;
  if (agentName) agentName.textContent = displayName;
  if (agentDescription) agentDescription.textContent = displayDescription || "";
  setContactLink(messengerLink, settings.messengerLink);
  setContactLink(telegramLink, settings.telegramLink);
  renderNoticeTrack(usableNotices(settings.notices));
  renderUpcomingTrack(settings.upcomingCasinos || []);
  setAllText("#messengerLink", configValue("business", "contactPrimaryLabel"));
  setAllText("#telegramLink", configValue("business", "contactSecondaryLabel"));
}

function addNoticeEditor(value = "") {
  const row = document.createElement("div");
  row.className = "settings-row";
  const input = document.createElement("input");
  input.className = "form-control";
  input.placeholder = "Sliding notice text";
  input.value = value;
  const remove = document.createElement("button");
  remove.className = "danger-action btn btn-outline-danger";
  remove.type = "button";
  remove.textContent = "Remove";
  remove.addEventListener("click", () => row.remove());
  row.append(input, remove);
  noticeEditorList.append(row);
}

function addUpcomingEditor(item = {}) {
  const row = document.createElement("div");
  row.className = "settings-row upcoming-row";
  row.dataset.iconData = item.iconData || "";

  const iconField = document.createElement("label");
  iconField.className = "upcoming-icon-field";

  const iconPreview = document.createElement("span");
  iconPreview.className = "upcoming-icon-preview";

  const iconCaption = document.createElement("span");
  iconCaption.className = "upcoming-icon-caption";
  iconCaption.textContent = "Logo picture";

  const iconInput = document.createElement("input");
  iconInput.className = "upcoming-icon-input";
  iconInput.type = "file";
  iconInput.accept = "image/png,image/jpeg,image/webp,image/gif,image/svg+xml";

  const title = document.createElement("input");
  title.className = "form-control upcoming-title-input";
  title.placeholder = `${configValue("business", "itemSingular")} title`;
  title.value = item.title || "";

  const subtitle = document.createElement("input");
  subtitle.className = "form-control upcoming-subtitle-input";
  subtitle.placeholder = "Subtitle";
  subtitle.value = item.subtitle || "";

  const remove = document.createElement("button");
  remove.className = "danger-action btn btn-outline-danger";
  remove.type = "button";
  remove.textContent = "Remove";
  remove.addEventListener("click", () => row.remove());

  function renderIconPreview() {
    iconPreview.innerHTML = "";
    if (row.dataset.iconData) {
      iconPreview.classList.remove("empty-upcoming-icon");
      iconPreview.removeAttribute("aria-label");
      const image = document.createElement("img");
      image.src = row.dataset.iconData;
      image.alt = `${title.value || configValue("business", "upcomingLabel")} icon preview`;
      iconPreview.append(image);
      return;
    }
    iconPreview.classList.add("empty-upcoming-icon");
    iconPreview.setAttribute("aria-label", "Upload logo picture");
  }

  iconInput.addEventListener("change", async () => {
    const [file] = iconInput.files;
    if (!file) return;
    if (file.size > 2_500_000) {
      iconInput.value = "";
      setSettingsStatus("Upcoming icon must be 2.5 MB or smaller.", true);
      return;
    }
    row.dataset.iconData = await imageFileToLogoDataUrl(file);
    renderIconPreview();
    setSettingsStatus("Upcoming logo added. Save Frontend to keep it.");
  });

  renderIconPreview();
  iconField.append(iconPreview, iconCaption, iconInput);
  row.append(iconField, title, subtitle, remove);
  upcomingEditorList.append(row);
}

function populateFrontendSettingsForm(settings) {
  if (!frontendSettingsForm) return;
  selectedAgentLogoData = settings.agentLogoData || "";
  renderAgentLogoPreview(selectedAgentLogoData);
  agentNameInput.value = settings.agentName || "";
  agentDescriptionInput.value = settings.agentDescription || "";
  messengerLinkInput.value = settings.messengerLink || "";
  telegramLinkInput.value = settings.telegramLink || "";
  noticeEditorList.innerHTML = "";
  upcomingEditorList.innerHTML = "";
  (settings.notices || []).forEach((notice) => addNoticeEditor(notice));
  (settings.upcomingCasinos || []).forEach((item) => addUpcomingEditor(item));
}

function collectFrontendSettingsForm() {
  return {
    agentLogoData: selectedAgentLogoData,
    agentName: agentNameInput.value,
    agentDescription: agentDescriptionInput.value,
    messengerLink: messengerLinkInput.value,
    telegramLink: telegramLinkInput.value,
    notices: [...noticeEditorList.querySelectorAll(".settings-row input")]
      .map((input) => input.value.trim())
      .filter(Boolean),
    upcomingCasinos: [...upcomingEditorList.querySelectorAll(".upcoming-row")].map((row) => {
      const title = row.querySelector(".upcoming-title-input");
      const subtitle = row.querySelector(".upcoming-subtitle-input");
      return {
        iconData: row.dataset.iconData || "",
        title: title.value,
        subtitle: subtitle.value
      };
    }).filter((item) => item.title.trim())
  };
}

async function loadFrontendSettings() {
  const response = await fetch("/api/frontend-settings");
  frontendSettings = await response.json();
  applyFrontendSettings(frontendSettings);
  if (isAdminPanel) populateFrontendSettingsForm(frontendSettings);
}

async function loadAccountSettings() {
  if (!accountSettingsForm) return;
  const response = await fetch("/api/auth/account");
  if (response.status === 401) {
    window.location.href = "/login.html";
    return;
  }
  const settings = await response.json();
  accountUsernameInput.value = settings.username || "";
  recoveryEmailInput.value = settings.recoveryEmail || "";
  smtpAppPasswordInput.value = "";
  accountNewPasswordInput.value = "";
  accountCurrentPasswordInput.value = "";
  recoveryStatusText.textContent = settings.smtpConfigured
    ? `Brevo enabled for ${settings.recoveryEmailMasked}`
    : "Not configured";
}

async function saveAccountSettings(event) {
  event.preventDefault();
  setAccountStatus("Saving account settings...");
  const response = await fetch("/api/auth/account", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: accountUsernameInput.value,
      recoveryEmail: recoveryEmailInput.value,
      smtpAppPassword: smtpAppPasswordInput.value,
      newPassword: accountNewPasswordInput.value,
      currentPassword: accountCurrentPasswordInput.value
    })
  });
  const result = await response.json();
  if (response.status === 401) {
    setAccountStatus(result.error || "Current password is incorrect.", true);
    return;
  }
  if (!response.ok) {
    setAccountStatus(result.error || "Could not save account settings.", true);
    return;
  }
  setAccountStatus("Account settings saved.");
  accountCurrentPasswordInput.value = "";
  await loadAccountSettings();
}

async function saveFrontendSettings(event) {
  event.preventDefault();
  setSettingsStatus("Saving...");
  const response = await fetch("/api/frontend-settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(collectFrontendSettingsForm())
  });

  const result = await response.json();
  if (response.status === 401) {
    window.location.href = "/login.html";
    return;
  }
  if (!response.ok) {
    setSettingsStatus(result.error || "Could not save frontend settings.", true);
    return;
  }

  frontendSettings = result;
  applyFrontendSettings(result);
  populateFrontendSettingsForm(result);
  setSettingsStatus("Frontend settings saved.");
}

function renderCasinos() {
  const query = searchInput.value.trim().toLowerCase();
  if (isLoadingCasinos) {
    renderLoadingSkeletons();
    return;
  }

  const searchableCasinos = casinos
    .filter((record) => isAdminPanel || (record.status || "active") !== "hidden")
    .filter((record) => normalizeSearchText(record).includes(query));
  const visibleCasinos = searchableCasinos.filter((record) => matchesActiveFilter(record));

  renderAdminStats();

  if (isAdminPanel) {
    if (casinoCount) casinoCount.textContent = String(casinos.length);
    casinoList.innerHTML = "";
    emptyState.classList.toggle("hidden", visibleCasinos.length > 0);
    visibleCasinos.forEach((record, index) => {
      casinoList.append(createCasinoCard(record, index));
    });
    return;
  }

  const dailyCasinos = searchableCasinos.filter((record) => record.salaryType === "daily");
  renderManagementOptions();
  const allCasinos = dailyCasinos.filter((record) => matchesManagement(record));
  const latestCasinos = [...dailyCasinos]
    .sort((a, b) => getRecordTime(b) - getRecordTime(a) || (a.name || "").localeCompare(b.name || ""))
    .slice(0, 8);
  const activeViewCasinos = activeView === "latest" ? latestCasinos : allCasinos;

  if (casinoCount) casinoCount.textContent = String(activeViewCasinos.length);
  renderSearchSuggestions(query, activeViewCasinos);
  trackSearchAnalytics(query, activeViewCasinos);

  allCasinoList.innerHTML = "";
  latestCasinoList.innerHTML = "";
  allEmptyState.classList.toggle("hidden", allCasinos.length > 0);
  latestEmptyState.classList.toggle("hidden", latestCasinos.length > 0);

  allCasinos.forEach((record, index) => {
    allCasinoList.append(createCasinoCard(record, index));
  });

  latestCasinos.forEach((record, index) => {
    latestCasinoList.append(createCasinoCard(record, index));
  });
}

function renderLoadingSkeletons() {
  const targetLists = isAdminPanel ? [casinoList] : [allCasinoList, latestCasinoList];
  targetLists.forEach((list) => {
    if (!list) return;
    list.innerHTML = "";
    for (let index = 0; index < 4; index += 1) {
      const skeleton = document.createElement("article");
      skeleton.className = "casino-card skeleton-card";
      skeleton.innerHTML = "<div></div><div></div><div></div><div></div>";
      list.append(skeleton);
    }
  });
}

function renderAdminStats() {
  if (!isAdminPanel || !totalCasinoStat) return;
  const dailyCount = casinos.filter((record) => record.salaryType === "daily").length;
  const inactiveCount = casinos.filter((record) => ["maintenance", "hidden"].includes(record.status || "active")).length;
  totalCasinoStat.textContent = String(casinos.length);
  dailyCasinoStat.textContent = String(dailyCount);
  inactiveCasinoStat.textContent = String(inactiveCount);
}

function setActiveFilter(filter) {
  activeFilter = filter;
  filterButtons.forEach((button) => button.classList.toggle("active", button.dataset.filter === activeFilter));
  renderCasinos();
}

function updatePageView(view) {
  if (isAdminPanel) return;
  activeView = ["home", "latest", "all"].includes(view) ? view : "home";
  document.body.dataset.view = activeView;
  pageTabs.forEach((button) => button.classList.toggle("active", button.dataset.view === activeView));
  heroViewButtons.forEach((button) => button.classList.toggle("active", button.dataset.heroView === activeView));
  document.body.classList.remove("nav-menu-open");
  navMenuToggle?.setAttribute("aria-expanded", "false");

  frontDashboard?.classList.toggle("view-hidden", activeView !== "home");
  upcomingSection?.classList.toggle("view-hidden", activeView !== "home");
  salaryPanel?.classList.toggle("view-hidden", !["latest", "all"].includes(activeView));
  allSection?.classList.toggle("view-hidden", activeView !== "all");
  latestSection?.classList.toggle("view-hidden", activeView === "all");

  if (activeView === "latest") setActiveFilter("latest");
  if (activeView === "all") setActiveFilter("all");

  if (searchSuggestions && !["latest", "all"].includes(activeView)) {
    searchSuggestions.innerHTML = "";
    searchSuggestions.classList.remove("active");
  }

  [frontDashboard, upcomingSection, salaryPanel].forEach((section) => {
    if (!section || section.classList.contains("view-hidden")) return;
    section.classList.remove("view-enter");
    requestAnimationFrame(() => section.classList.add("view-enter"));
  });
}

function updateAdminView(view) {
  if (!isAdminPanel) return;
  activeAdminView = view || "dashboard";
  document.body.dataset.adminView = activeAdminView;
  adminTabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.adminView === activeAdminView);
  });
  adminSections.forEach((section) => {
    const isActive = section.dataset.adminSection === activeAdminView;
    section.classList.toggle("view-hidden", !isActive);
    if (isActive) {
      section.classList.remove("view-enter");
      requestAnimationFrame(() => section.classList.add("view-enter"));
    }
  });
}

function createCasinoCard(record, index) {
  const card = template.content.firstElementChild.cloneNode(true);
  const business = clientConfig.business;
  card.id = `casino-${record.id}`;
  card.style.setProperty("--delay", `${Math.min(index * 35, 280)}ms`);
  card.classList.toggle("frontend-salary-card", !isAdminPanel);
  const logo = card.querySelector(".casino-logo");
  const title = card.querySelector("h3");
  const categoryLabel = card.querySelector(".casino-category");
  const badges = card.querySelector(".casino-badges");
  const updated = card.querySelector(".updated");
  const player = card.querySelector(".player-link");
  const agent = card.querySelector(".agent-link");
  const rate = card.querySelector(".rate-line");
  const description = card.querySelector(".description-line");
  const service = card.querySelector(".service-block p");
  const serviceActions = card.querySelector(".service-actions");
  const notesBlock = card.querySelector(".notes-block");
  const notes = card.querySelector(".notes-block p");
  const editButton = card.querySelector(".edit-button");
  const deleteButton = card.querySelector(".delete-button");
  const adminActions = card.querySelector(".admin-only");

  if (record.logoData) {
    const image = document.createElement("img");
    image.src = record.logoData;
    image.alt = `${record.name} logo`;
    logo.append(image);
  } else {
    logo.textContent = initials(record.name);
  }

  title.textContent = record.name;
  categoryLabel.textContent = managementLabel(record);
  renderCasinoBadges(badges, record);
  updated.textContent = isAdminPanel
    ? `DAILY - ${formatDate(record.updatedAt)}`
    : formatDate(record.updatedAt);
  setLink(player, record.playerLink);
  setLink(agent, record.agentLink);
  player.textContent = business.primaryLinkLabel;
  agent.textContent = business.secondaryLinkLabel;
  renderRateLine(rate, record.rate);
  description.textContent = record.description || "Description: Not set";
  const serviceLabel = card.querySelector(".service-block span");
  if (serviceLabel) serviceLabel.textContent = business.supportLabel;
  service.textContent = record.customerService || `No ${business.supportLabel.toLowerCase()} details saved.`;
  serviceActions.innerHTML = "";
  const serviceLinks = getCustomerServiceButtons(record).map((button) => {
    const link = document.createElement("a");
    link.className = "service-link";
    link.target = "_blank";
    link.rel = isAdminPanel ? "noreferrer" : "noopener noreferrer";
    link.textContent = button.label || business.supportLabel;
    setLink(link, button.link);
    serviceActions.append(link);
    return link;
  });

  if (!isAdminPanel) {
    [player, agent, ...serviceLinks].forEach((link) => {
      if (!link.classList.contains("disabled")) {
        link.addEventListener("click", () => trackCasinoOpen(record.id));
      }
    });
  }

  if (record.notes) {
    const notesLabel = card.querySelector(".notes-block span");
    if (notesLabel) notesLabel.textContent = business.notesLabel;
    notes.textContent = record.notes;
    notesBlock.classList.remove("hidden");
  }

  const duplicateButton = card.querySelector(".duplicate-button");

  if (isAdminPanel) {
    duplicateButton?.addEventListener("click", () => duplicateCasino(record));
    editButton.addEventListener("click", () => startEdit(record));
    deleteButton.addEventListener("click", () => deleteCasino(record));
  } else {
    adminActions?.remove();
  }

  return card;
}

async function duplicateCasino(record) {
  if (!isAdminPanel || !record) return;

  const duplicate = {
    ...record,
    id: undefined,
    name: `${record.name || "Casino"} copy`,
    logoData: record.logoData,
    customerServiceButtons: Array.isArray(record.customerServiceButtons) ? record.customerServiceButtons : [],
    customerServiceLink: record.customerServiceLink || "",
    createdAt: undefined,
    updatedAt: undefined
  };

  setStatus("Duplicating casino...");

  try {
    const response = await fetch("/api/casinos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(duplicate)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      setStatus(error.error || "Could not duplicate casino.", true);
      return;
    }

    const newRecord = await response.json();
    setStatus(`Duplicated casino as "${newRecord.name || "Copy"}".`);
    await loadCasinos();
  } catch (error) {
    setStatus("Could not duplicate casino.", true);
  }
}

function managementLabel(record) {
  const value = (record?.category || "").trim();
  return value || "Unassigned";
}

function matchesManagement(record) {
  if (activeManagement === "all") return true;
  return managementLabel(record) === activeManagement;
}

function renderManagementOptions() {
  if (!managementFilter) return;
  const labels = [...new Set(
    casinos
      .filter((record) => record.salaryType === "daily" && (isAdminPanel || (record.status || "active") !== "hidden"))
      .map((record) => managementLabel(record))
  )].sort((a, b) => a.localeCompare(b));

  const snapshot = labels.join("||");
  if (snapshot !== managementSnapshot) {
    managementSnapshot = snapshot;
    managementFilter.innerHTML = "";
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All Management";
    managementFilter.append(allOption);
    labels.forEach((label) => {
      const option = document.createElement("option");
      option.value = label;
      option.textContent = label;
      managementFilter.append(option);
    });
  }

  if (activeManagement !== "all" && !labels.includes(activeManagement)) {
    activeManagement = "all";
  }
  managementFilter.value = activeManagement;
}

function matchesActiveFilter(record) {
  if (isAdminPanel || activeFilter === "all") return true;
  if (activeFilter === "latest") return record.salaryType === "daily";
  if (activeFilter === "trending") return trendingCasinoIds.has(record.id);
  return true;
}

function getRecordTime(record) {
  const timestamp = new Date(record?.createdAt || record?.updatedAt || 0).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function renderCasinoBadges(container, record) {
  if (!container) return;
  container.innerHTML = "";
  const badges = isAdminPanel ? ["Daily"] : [];
  const status = record.status || "active";
  if (status === "maintenance") badges.push("Maintenance");
  if (status === "hidden") badges.push("Hidden");
  if (isRecentRecord(record)) badges.push("New");
  if (trendingCasinoIds.has(record.id)) badges.push("Popular");
  if (status === "active" && (record.playerLink || record.agentLink)) badges.push("Active");

  badges.forEach((label) => {
    const badge = document.createElement("span");
    badge.className = `casino-badge ${label.toLowerCase()}`;
    badge.textContent = label;
    container.append(badge);
  });
}

function isRecentRecord(record) {
  const value = record.createdAt || record.updatedAt;
  if (!value) return false;
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return false;
  return Date.now() - timestamp < 1000 * 60 * 60 * 24 * 14;
}

function renderSearchSuggestions(query, records) {
  if (!searchSuggestions || isAdminPanel) return;
  searchSuggestions.innerHTML = "";
  searchSuggestions.classList.toggle("active", query.length >= 2 && records.length > 0);
  if (query.length < 2 || !records.length) return;

  records.slice(0, 8).forEach((record) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "search-suggestion";
    button.innerHTML = `<strong></strong><span></span>`;
    button.querySelector("strong").textContent = record.name || configValue("business", "itemSingular");
    button.querySelector("span").textContent = activeView === "latest"
      ? configValue("business", "latestLabel")
      : configValue("business", "recordSingular");
    button.addEventListener("click", () => {
      searchInput.value = record.name || "";
      renderCasinos();
      searchSuggestions.innerHTML = "";
      searchSuggestions.classList.remove("active");
      requestAnimationFrame(() => scrollToCasino(record.id));
    });
    searchSuggestions.append(button);
  });
}

function scrollToCasino(id) {
  const card = document.querySelector(`#casino-${CSS.escape(id)}`);
  if (!card) return;
  card.scrollIntoView({ behavior: "smooth", block: "center" });
  card.classList.add("focused-casino");
  window.setTimeout(() => card.classList.remove("focused-casino"), 1800);
}

async function loadCasinos() {
  isLoadingCasinos = casinos.length === 0;
  if (isLoadingCasinos) renderCasinos();
  const response = await fetch("/api/casinos");
  const nextCasinos = await response.json();
  const nextSnapshot = JSON.stringify(nextCasinos);
  isLoadingCasinos = false;
  if (nextSnapshot === casinoSnapshot) return;
  casinoSnapshot = nextSnapshot;
  casinos = nextCasinos;
  renderCasinos();
}

function startEdit(record) {
  if (!isAdminPanel || !form) return;
  casinoId.value = record.id;
  nameInput.value = record.name;
  salaryTypeInput.value = record.salaryType || "daily";
  if (categoryInput) categoryInput.value = record.category || "";
  if (statusInput) statusInput.value = record.status || "active";
  playerLinkInput.value = record.playerLink || "";
  agentLinkInput.value = record.agentLink || "";
  rateInput.value = record.rate || "";
  descriptionInput.value = record.description || "";
  customerServiceInput.value = record.customerService || "";
  const serviceButtons = getCustomerServiceButtons(record);
  customerServiceButton1LabelInput.value = serviceButtons[0]?.label || "";
  customerServiceButton1LinkInput.value = serviceButtons[0]?.link || "";
  customerServiceButton2LabelInput.value = serviceButtons[1]?.label || "";
  customerServiceButton2LinkInput.value = serviceButtons[1]?.link || "";
  notesInput.value = record.notes || "";
  selectedLogoData = record.logoData || "";
  formTitle.textContent = clientConfig.adminPage.editFormTitle || "Edit Listing";
  cancelEditButton.classList.remove("hidden");
  renderLogoPreview(selectedLogoData);
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function saveCasino(event) {
  if (!isAdminPanel) return;
  event.preventDefault();
  const payload = {
    name: nameInput.value,
    salaryType: salaryTypeInput?.value || "daily",
    status: statusInput?.value || "active",
    rate: cleanRateValue(rateInput.value),
    description: descriptionInput.value,
    playerLink: playerLinkInput.value,
    agentLink: agentLinkInput.value,
    customerService: customerServiceInput.value,
    category: categoryInput?.value || "",
    customerServiceButtons: [
      {
        label: customerServiceButton1LabelInput.value,
        link: customerServiceButton1LinkInput.value
      },
      {
        label: customerServiceButton2LabelInput.value,
        link: customerServiceButton2LinkInput.value
      }
    ],
    customerServiceLink: customerServiceButton1LinkInput.value,
    notes: notesInput.value,
    logoData: selectedLogoData
  };

  const id = casinoId.value;
  const response = await fetch(id ? `/api/casinos/${encodeURIComponent(id)}` : "/api/casinos", {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (response.status === 401) {
    window.location.href = "/login.html";
    return;
  }
  if (!response.ok) {
    setStatus(result.error || `Could not save ${configValue("business", "recordSingular").toLowerCase()}.`, true);
    return;
  }

  setStatus("Saved.");
  resetForm();
  await loadCasinos();
}

async function deleteCasino(record) {
  if (!isAdminPanel) return;
  pendingDeleteRecord = record;
  if (deleteCasinoName) deleteCasinoName.textContent = record.name || `this ${configValue("business", "recordSingular").toLowerCase()}`;
  deleteModalInstance ||= window.bootstrap?.Modal.getOrCreateInstance(deleteCasinoModal);
  deleteModalInstance?.show();
}

async function confirmDeleteCasino() {
  if (!isAdminPanel || !pendingDeleteRecord) return;
  const record = pendingDeleteRecord;
  confirmDeleteCasinoButton.disabled = true;
  confirmDeleteCasinoButton.textContent = "Deleting...";

  const response = await fetch(`/api/casinos/${encodeURIComponent(record.id)}`, {
    method: "DELETE"
  });

  if (response.status === 401) {
    window.location.href = "/login.html";
    return;
  }

  if (response.ok) {
    if (casinoId.value === record.id) resetForm();
    deleteModalInstance?.hide();
    pendingDeleteRecord = null;
    await loadCasinos();
  }

  confirmDeleteCasinoButton.disabled = false;
  confirmDeleteCasinoButton.textContent = clientConfig.adminPage.deleteButtonLabel || "Delete Listing";
}

if (isAdminPanel) {
  setupRateInputBullets();

  logoInput.addEventListener("change", async () => {
    const [file] = logoInput.files;
    if (!file) return;
    if (file.size > 2_500_000) {
      logoInput.value = "";
      setStatus("Logo must be 2.5 MB or smaller.", true);
      return;
    }
    selectedLogoData = await fileToDataUrl(file);
    renderLogoPreview(selectedLogoData);
  });

  agentLogoInput.addEventListener("change", async () => {
    const [file] = agentLogoInput.files;
    if (!file) return;
    if (file.size > 2_500_000) {
      agentLogoInput.value = "";
      setSettingsStatus("Agent logo must be 2.5 MB or smaller.", true);
      return;
    }
    selectedAgentLogoData = await fileToDataUrl(file);
    renderAgentLogoPreview(selectedAgentLogoData);
  });

  form.addEventListener("submit", saveCasino);
  cancelEditButton.addEventListener("click", resetForm);
  newCasinoButton.addEventListener("click", () => {
    resetForm();
    updateAdminView("casinos");
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  logoutButton.addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login.html";
  });

  frontendSettingsForm.addEventListener("submit", saveFrontendSettings);
  accountSettingsForm?.addEventListener("submit", saveAccountSettings);
  addNoticeButton.addEventListener("click", () => addNoticeEditor(""));
  addUpcomingButton.addEventListener("click", () => addUpcomingEditor(clientConfig.publicPage.defaultUpcoming[0] || { iconData: "", title: "Upcoming Site", subtitle: "Coming soon" }));
  adminTabs.forEach((button) => {
    button.addEventListener("click", () => updateAdminView(button.dataset.adminView || "dashboard"));
  });
  adminViewOpeners.forEach((button) => {
    button.addEventListener("click", () => updateAdminView(button.dataset.openAdminView || "dashboard"));
  });
  confirmDeleteCasinoButton?.addEventListener("click", confirmDeleteCasino);
  deleteCasinoModal?.addEventListener("hidden.bs.modal", () => {
    pendingDeleteRecord = null;
    if (confirmDeleteCasinoButton) {
      confirmDeleteCasinoButton.disabled = false;
      confirmDeleteCasinoButton.textContent = clientConfig.adminPage.deleteButtonLabel || "Delete Listing";
    }
  });
}

searchInput.addEventListener("input", renderCasinos);
managementFilter?.addEventListener("change", () => {
  activeManagement = managementFilter.value || "all";
  renderCasinos();
});
clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  activeManagement = "all";
  if (managementFilter) managementFilter.value = "all";
  setActiveFilter(activeView === "latest" ? activeView : "all");
  if (searchSuggestions) {
    searchSuggestions.innerHTML = "";
    searchSuggestions.classList.remove("active");
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (activeView !== "all") updatePageView("all");
    setActiveFilter(button.dataset.filter || "all");
  });
});

pageTabs.forEach((button) => {
  button.addEventListener("click", () => {
    updatePageView(button.dataset.view || "home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

heroViewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    updatePageView(button.dataset.heroView || "all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

navMenuToggle?.addEventListener("click", () => {
  const isOpen = !document.body.classList.contains("nav-menu-open");
  document.body.classList.toggle("nav-menu-open", isOpen);
  navMenuToggle.setAttribute("aria-expanded", String(isOpen));
});

adminMenuToggle?.addEventListener("click", () => {
  const isOpen = !document.body.classList.contains("admin-menu-open");
  document.body.classList.toggle("admin-menu-open", isOpen);
  adminMenuToggle.setAttribute("aria-expanded", String(isOpen));
  adminMenuToggle.textContent = isOpen ? "✕ Close" : "☰ Menu";
});

themeToggle?.addEventListener("click", toggleTheme);

if (backToTopButton) {
  backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("scroll", () => {
    backToTopButton.classList.toggle("visible", window.scrollY > 520);
  });
}

document.addEventListener("click", (event) => {
  if (!searchSuggestions || !searchInput) return;
  if (event.target === searchInput || searchSuggestions.contains(event.target)) return;
  searchSuggestions.innerHTML = "";
  searchSuggestions.classList.remove("active");
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !searchSuggestions) return;
  searchSuggestions.innerHTML = "";
  searchSuggestions.classList.remove("active");
});

async function bootstrapApp() {
  try {
    await loadClientConfig();
  } catch (error) {
    applyClientConfig();
  }

  updatePageView(activeView);
  if (isAdminPanel) updateAdminView(activeAdminView);

  loadCasinos().catch((error) => {
    setStatus(error.message || `Could not load ${configValue("business", "recordPlural").toLowerCase()}.`, true);
  });

  loadFrontendSettings().catch((error) => {
    setSettingsStatus(error.message || "Could not load frontend settings.", true);
  });

  loadAccountSettings().catch((error) => {
    setAccountStatus(error.message || "Could not load account settings.", true);
  });

  if (!isAdminPanel) {
    loadTrendingCasinos().catch(() => {});

    window.addEventListener("focus", () => {
      loadCasinos().catch(() => {});
      loadTrendingCasinos().catch(() => {});
    });

    setInterval(() => {
      loadCasinos().catch(() => {});
      loadTrendingCasinos().catch(() => {});
    }, 30000);
  }
}

bootstrapApp();
