const form = document.querySelector("#loginForm");
const usernameInput = document.querySelector("#usernameInput");
const passwordInput = document.querySelector("#passwordInput");
const status = document.querySelector("#loginStatus");
const showResetButton = document.querySelector("#showResetButton");
const resetForm = document.querySelector("#resetForm");
const resetEmailInput = document.querySelector("#resetEmailInput");
const resetCodeInput = document.querySelector("#resetCodeInput");
const resetUsernameInput = document.querySelector("#resetUsernameInput");
const resetPasswordInput = document.querySelector("#resetPasswordInput");
const sendCodeButton = document.querySelector("#sendCodeButton");
const resetStatus = document.querySelector("#resetStatus");

const DEFAULT_LOGIN_CONFIG = {
  brand: {
    name: "Your Client Brand",
    themeColor: "#0f766e",
    iconPath: "/icons/6082487373150228230.jpg"
  },
  loginPage: {
    title: "Admin Login",
    eyebrow: "Protected backend",
    description: "Sign in to manage records, links, logos, and support details.",
    submitLabel: "Unlock Backend",
    forgotLabel: "Forgot Username / Password?"
  }
};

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

function applyLoginConfig(config) {
  const brand = config.brand || DEFAULT_LOGIN_CONFIG.brand;
  const login = config.loginPage || DEFAULT_LOGIN_CONFIG.loginPage;
  document.title = `${login.title} | ${brand.name}`;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = brand.themeColor;
  const icon = document.querySelector('link[rel="icon"]');
  if (icon) icon.href = brand.iconPath;
  const eyebrow = document.querySelector(".login-panel .eyebrow");
  const title = document.querySelector(".login-panel h1");
  const copy = document.querySelector(".login-panel .hero-copy");
  const submit = document.querySelector('#loginForm button[type="submit"]');
  if (eyebrow) eyebrow.textContent = login.eyebrow;
  if (title) title.textContent = login.title;
  if (copy) copy.textContent = login.description;
  if (submit) submit.textContent = login.submitLabel;
  if (showResetButton) showResetButton.textContent = login.forgotLabel;
}

async function loadLoginConfig() {
  try {
    const response = await fetch("/api/client-config");
    if (!response.ok) throw new Error("Could not load client configuration.");
    applyLoginConfig(mergeObjects(DEFAULT_LOGIN_CONFIG, await response.json()));
  } catch {
    applyLoginConfig(DEFAULT_LOGIN_CONFIG);
  }
}

function applyTheme() {
  const savedTheme = localStorage.getItem("casino-theme");
  document.body.dataset.theme = savedTheme || "night";
}

function setStatus(message, isError = false) {
  status.textContent = message;
  status.style.color = isError ? "#b42318" : "";
}

function setResetStatus(message, isError = false) {
  resetStatus.textContent = message;
  resetStatus.style.color = isError ? "#b42318" : "";
}

applyTheme();
loadLoginConfig();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js").catch(() => {});
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("Checking...");

  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: usernameInput.value,
      password: passwordInput.value
    })
  });

  const result = await response.json();
  if (!response.ok) {
    setStatus(result.error || "Could not log in.", true);
    return;
  }

  window.location.href = "/admin.html";
});

showResetButton.addEventListener("click", () => {
  resetForm.classList.toggle("hidden");
});

sendCodeButton.addEventListener("click", async () => {
  setResetStatus("Sending verification code...");
  const response = await fetch("/api/auth/send-reset-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: resetEmailInput.value })
  });
  const result = await response.json();
  if (!response.ok) {
    setResetStatus(result.error || "Could not send verification code.", true);
    return;
  }
  setResetStatus(result.message || "Verification code sent.");
});

resetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setResetStatus("Resetting login...");
  const response = await fetch("/api/auth/reset-with-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: resetEmailInput.value,
      code: resetCodeInput.value,
      username: resetUsernameInput.value,
      password: resetPasswordInput.value
    })
  });
  const result = await response.json();
  if (!response.ok) {
    setResetStatus(result.error || "Could not reset login.", true);
    return;
  }
  usernameInput.value = resetUsernameInput.value;
  passwordInput.value = "";
  resetForm.reset();
  resetForm.classList.add("hidden");
  setStatus("Login reset. Use your new username and password.");
});
