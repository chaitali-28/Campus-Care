const SETTINGS_STORAGE_KEY = "campusPulseSettings";
const ACCOUNTS_STORAGE_KEY = "campusPulseAccounts";
const REPORTS_STORAGE_KEY = "campusReports";

const DEFAULT_SETTINGS = {
  statusToasts: true,
  urgentPriority: true,
  autoSyncTabs: true,
  defaultFilter: "All",
  cardDensity: "comfortable",
  reducedMotion: false,
  keepSignedIn: true
};

function getSavedSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || "{}");
    return { ...DEFAULT_SETTINGS, ...(raw && typeof raw === "object" ? raw : {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function getRoleConfig() {
  const role = (
    localStorage.getItem("campusPulseRole") ||
    localStorage.getItem("campusPassMode") ||
    "student"
  ).toLowerCase();

  if (role === "faculty") {
    return {
      role: "faculty",
      label: "Coordinator Pass",
      dashboardUrl: "authority-dashboard.html",
      dashboardTitle: "Authority Dashboard"
    };
  }

  if (role === "worker") {
    return {
      role: "worker",
      label: "Worker Pass",
      dashboardUrl: "worker-dashboard.html",
      dashboardTitle: "Worker Dashboard"
    };
  }

  return {
    role: "student",
    label: "Student Pass",
    dashboardUrl: "my-reports.html",
    dashboardTitle: "My Reports"
  };
}

function syncRoleNavigation() {
  const config = getRoleConfig();
  const userName = (
    (config.role === "worker"
      ? localStorage.getItem("workerName")
      : localStorage.getItem("studentName")) || "Campus Member"
  ).trim();

  const initialEl = document.getElementById("userInitial");
  const menuNameEl = document.getElementById("menuUserName");
  const menuRoleEl = document.getElementById("menuUserRole");
  const navDashLink = document.getElementById("navDashboardLink");
  const menuDashLink = document.getElementById("menuDashboardLink");
  const backDashBtn = document.getElementById("backDashboardBtn");
  const subtitleEl = document.getElementById("roleContextSubtitle");

  if (initialEl) initialEl.textContent = userName.charAt(0).toUpperCase() || "C";
  if (menuNameEl) menuNameEl.textContent = userName;
  if (menuRoleEl) menuRoleEl.textContent = config.label;

  if (navDashLink) {
    navDashLink.href = config.dashboardUrl;
    navDashLink.textContent = config.dashboardTitle;
  }

  if (menuDashLink) {
    menuDashLink.href = config.dashboardUrl;
    menuDashLink.textContent = config.dashboardTitle;
  }

  if (backDashBtn) {
    backDashBtn.href = config.dashboardUrl;
    backDashBtn.textContent = `← Back to ${config.dashboardTitle}`;
  }

  if (subtitleEl) {
    subtitleEl.textContent = `Signed in with ${config.label} (${userName}) — customize alerts, dashboard behavior, and security.`;
  }
}

function populateSettingsForm() {
  const settings = getSavedSettings();

  document.getElementById("prefStatusToasts").checked = Boolean(settings.statusToasts);
  document.getElementById("prefUrgentPriority").checked = Boolean(settings.urgentPriority);
  document.getElementById("prefDailyDigest").checked = Boolean(settings.dailyDigest);
  document.getElementById("prefDefaultFilter").value = settings.defaultFilter || "All";
  document.getElementById("prefCardDensity").value = settings.cardDensity || "comfortable";
  document.getElementById("prefReducedMotion").checked = Boolean(settings.reducedMotion);
  document.getElementById("prefKeepSignedIn").checked = Boolean(settings.keepSignedIn);

  document.body.classList.toggle("reduced-motion", Boolean(settings.reducedMotion));

  try {
    const reports = JSON.parse(localStorage.getItem(REPORTS_STORAGE_KEY) || "[]");
    const count = Array.isArray(reports) ? reports.length : 0;
    const countEl = document.getElementById("storedReportsCount");
    if (countEl) {
      countEl.textContent = `${count} ${count === 1 ? "Report" : "Reports"} Cached`;
    }
  } catch {
    // Ignore storage read error
  }
}

function saveAllSettings() {
  const updated = {
    statusToasts: document.getElementById("prefStatusToasts").checked,
    urgentPriority: document.getElementById("prefUrgentPriority").checked,
    dailyDigest: document.getElementById("prefDailyDigest").checked,
    defaultFilter: document.getElementById("prefDefaultFilter").value,
    cardDensity: document.getElementById("prefCardDensity").value,
    reducedMotion: document.getElementById("prefReducedMotion").checked,
    keepSignedIn: document.getElementById("prefKeepSignedIn").checked
  };

  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
  document.body.classList.toggle("reduced-motion", updated.reducedMotion);

  if (!updated.keepSignedIn) {
    localStorage.removeItem("campusEmail");
  }

  showSettingsToast("Preferences saved across all CampusPulse dashboards.");
}

function resetSettingsToDefault() {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
  populateSettingsForm();
  showSettingsToast("Settings restored to default values.");
}

function exportWorkspaceData() {
  const payload = {
    exportedAt: new Date().toISOString(),
    role: getRoleConfig().role,
    settings: getSavedSettings(),
    reports: JSON.parse(localStorage.getItem(REPORTS_STORAGE_KEY) || "[]")
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "campuspulse-workspace-backup.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  showSettingsToast("Workspace JSON backup downloaded.");
}

function signOutAllDevices() {
  localStorage.removeItem("campusEmail");
  localStorage.removeItem("campusPassMode");
  localStorage.removeItem("campusPulseRole");
  showSettingsToast("Session ended. Redirecting to sign in...");
  setTimeout(() => {
    window.location.href = "login.html";
  }, 650);
}

let toastTimer = null;
function showSettingsToast(message) {
  const toast = document.getElementById("settingsToast");
  const text = document.getElementById("settingsToastMessage");
  if (!toast || !text) return;

  text.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function toggleProfileMenu() {
  const dropdown = document.getElementById("profileDropdown");
  const btn = document.getElementById("profileBtn");
  if (!dropdown) return;
  const isOpen = dropdown.classList.toggle("show");
  if (btn) btn.setAttribute("aria-expanded", String(isOpen));
}

document.addEventListener("click", event => {
  const wrapper = document.querySelector(".profile-wrapper");
  if (!wrapper || !wrapper.contains(event.target)) {
    const dropdown = document.getElementById("profileDropdown");
    const btn = document.getElementById("profileBtn");
    if (dropdown) dropdown.classList.remove("show");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("DOMContentLoaded", () => {
  syncRoleNavigation();
  populateSettingsForm();

  const passwordForm = document.getElementById("passwordUpdateForm");
  if (passwordForm) {
    passwordForm.addEventListener("submit", event => {
      event.preventDefault();
      const newKey = (document.getElementById("newAccessKey")?.value || "").trim();
      const confirmKey = (document.getElementById("confirmAccessKey")?.value || "").trim();

      if (newKey.length < 4) {
        showSettingsToast("Access key must be at least 4 characters.");
        return;
      }

      if (newKey !== confirmKey) {
        showSettingsToast("Access keys do not match.");
        return;
      }

      const campusId = (localStorage.getItem("campusEmail") || "").trim().toLowerCase();
      if (campusId) {
        try {
          const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_STORAGE_KEY) || "[]");
          if (Array.isArray(accounts)) {
            const match = accounts.find(
              acc => String(acc.campusId || "").toLowerCase() === campusId
            );
            if (match) {
              match.password = newKey;
              localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
            }
          }
        } catch {
          // Ignore malformed storage
        }
      }

      document.getElementById("newAccessKey").value = "";
      document.getElementById("confirmAccessKey").value = "";
      showSettingsToast("Access key updated successfully.");
    });
  }
});