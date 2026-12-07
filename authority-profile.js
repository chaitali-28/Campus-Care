// const AUTHORITY_PROFILE_KEY = "campusAuthorityProfile";
// const REPORTS_STORAGE_KEY = "campusReports";
// const WORKERS_STORAGE_KEY = "campusWorkers";

// const DEFAULT_AUTHORITY_PROFILE = {
//   fullName: "Campus Authority",
//   email: "authority@college.edu",
//   designation: "Operations Coordinator",
//   office: "Campus Maintenance & Operations",
//   jurisdiction: "All Campus Zones",
//   deskPhone: ""
// };

// function getAuthorityProfile() {
//   const savedName = (localStorage.getItem("studentName") || "").trim();
//   const savedEmail = (localStorage.getItem("campusEmail") || "").trim();

//   let details = {};
//   try {
//     details = JSON.parse(localStorage.getItem(AUTHORITY_PROFILE_KEY) || "{}");
//   } catch {
//     details = {};
//   }

//   return {
//     ...DEFAULT_AUTHORITY_PROFILE,
//     ...(details && typeof details === "object" ? details : {}),
//     fullName: details.fullName || savedName || DEFAULT_AUTHORITY_PROFILE.fullName,
//     email: details.email || savedEmail || DEFAULT_AUTHORITY_PROFILE.email
//   };
// }

// function renderAuthorityProfileUI(profile) {
//   const initial = (profile.fullName || "A").charAt(0).toUpperCase() || "A";
//   const designationLine =
//     [profile.designation, profile.office].filter(Boolean).join(" • ") || "Coordinator Pass";

//   document.getElementById("headerAvatar").textContent = initial;
//   document.getElementById("cardAvatar").textContent = initial;
//   document.getElementById("menuAuthorityName").textContent = profile.fullName;
//   document.getElementById("menuAuthoritySub").textContent = profile.email;
//   document.getElementById("displayAuthorityName").textContent = profile.fullName;
//   document.getElementById("displayDesignationLine").textContent = designationLine;
//   document.getElementById("displayAuthorityId").textContent = profile.email;
//   document.getElementById("displayOfficeName").textContent =
//     profile.office || "Campus Maintenance & Operations";
//   document.getElementById("displayJurisdiction").textContent =
//     profile.jurisdiction || "All Campus Zones";

//   document.getElementById("authFullNameInput").value = profile.fullName;
//   document.getElementById("authEmailInput").value = profile.email;
//   document.getElementById("authDesignationInput").value = profile.designation;
//   document.getElementById("authOfficeInput").value = profile.office;
//   document.getElementById("authJurisdictionInput").value = profile.jurisdiction;
//   document.getElementById("authDeskPhoneInput").value = profile.deskPhone || "";
//   const deskEl = document.getElementById("displayDeskPhone");
// if (deskEl) deskEl.textContent = profile.deskPhone || "Not assigned";
// }

// function loadOperationsMetrics() {
//   let reports = [];
//   let workers = [];

//   try {
//     const rawReports = JSON.parse(localStorage.getItem(REPORTS_STORAGE_KEY) || "[]");
//     reports = Array.isArray(rawReports) ? rawReports : [];
//   } catch {
//     reports = [];
//   }

//   try {
//     const rawWorkers = JSON.parse(localStorage.getItem(WORKERS_STORAGE_KEY) || "[]");
//     workers = Array.isArray(rawWorkers) ? rawWorkers : [];
//   } catch {
//     workers = [];
//   }

//   const unassigned = reports.filter(r => !String(r.assignedTo || "").trim()).length;
//   const inProgress = reports.filter(
//     r => String(r.status || "").trim().toLowerCase() === "in progress"
//   ).length;

//   document.getElementById("statUnassigned").textContent = String(unassigned);
//   document.getElementById("statInProgress").textContent = String(inProgress);
//   document.getElementById("statWorkers").textContent = String(workers.length);
// }

// window.toggleAuthorityForm = function toggleAuthorityForm(forceOpen = null) {
//   const card = document.getElementById("authorityFormCard");
//   const btn = document.getElementById("toggleAuthorityFormBtn");
//   const badge = document.getElementById("formStateBadge");
//   if (!card) return;

//   const shouldOpen =
//     typeof forceOpen === "boolean" ? forceOpen : !card.classList.contains("is-open");

//   card.classList.toggle("is-open", shouldOpen);
//   card.classList.toggle("is-collapsed", !shouldOpen);

//   if (btn) btn.setAttribute("aria-expanded", String(shouldOpen));
//   if (badge) badge.textContent = shouldOpen ? "Editing" : "Click to Edit";
// };

// function revertAuthorityProfile() {
//   renderAuthorityProfileUI(getAuthorityProfile());
//   showAuthProfileToast("Unsaved edits discarded.");
// }

// let authToastTimer = null;
// function showAuthProfileToast(message) {
//   const toast = document.getElementById("authProfileToast");
//   const text = document.getElementById("authProfileToastMessage");
//   if (!toast || !text) return;

//   text.textContent = message;
//   toast.classList.add("show");
//   clearTimeout(authToastTimer);
//   authToastTimer = setTimeout(() => {
//     toast.classList.remove("show");
//   }, 3000);
// }

// window.toggleProfileMenu = function toggleProfileMenu() {
//   const dropdown = document.getElementById("profileDropdown");
//   const btn = document.getElementById("profileBtn");
//   if (!dropdown) return;
//   const isOpen = dropdown.classList.toggle("show");
//   if (btn) btn.setAttribute("aria-expanded", String(isOpen));
// };

// document.addEventListener("click", event => {
//   const wrapper = document.querySelector(".profile-wrapper");
//   if (!wrapper || !wrapper.contains(event.target)) {
//     const dropdown = document.getElementById("profileDropdown");
//     const btn = document.getElementById("profileBtn");
//     if (dropdown) dropdown.classList.remove("show");
//     if (btn) btn.setAttribute("aria-expanded", "false");
//   }
// });

// document.addEventListener("DOMContentLoaded", () => {
//   renderAuthorityProfileUI(getAuthorityProfile());
//   loadOperationsMetrics();
//   window.toggleAuthorityForm(false);

//   const form = document.getElementById("authorityProfileForm");
//   if (form) {
//     form.addEventListener("submit", event => {
//       event.preventDefault();

//       const fullName = document.getElementById("authFullNameInput").value.trim();
//       const email = document.getElementById("authEmailInput").value.trim();

//       if (!fullName || !email) {
//         showAuthProfileToast("Please enter both Full Name and Official Email or ID.");
//         return;
//       }

//       const updated = {
//         fullName,
//         email,
//         designation: document.getElementById("authDesignationInput").value.trim(),
//         office: document.getElementById("authOfficeInput").value.trim(),
//         jurisdiction: document.getElementById("authJurisdictionInput").value,
//         deskPhone: document.getElementById("authDeskPhoneInput").value.trim()
//       };

//       localStorage.setItem("studentName", updated.fullName);
//       localStorage.setItem("campusEmail", updated.email);
//       localStorage.setItem(AUTHORITY_PROFILE_KEY, JSON.stringify(updated));

//       renderAuthorityProfileUI(updated);
//       showAuthProfileToast("Authority profile saved.");

//       // Automatically close the Coordinator & Office Details frame after saving
//       setTimeout(() => {
//         window.toggleAuthorityForm(false);
//       }, 220);
//     });
//   }
// });




const AUTHORITY_PROFILE_KEY = "campusAuthorityProfile";
const REPORTS_STORAGE_KEY = "campusReports";
const WORKERS_STORAGE_KEY = "campusWorkers";

const DEFAULT_AUTHORITY_PROFILE = {
  fullName: "Campus Authority",
  email: "authority@college.edu",
  designation: "Operations Coordinator",
  office: "Campus Maintenance & Operations",
  jurisdiction: "All Campus Zones",
  deskPhone: ""
};

function getAuthorityProfile() {
  const savedName = (localStorage.getItem("studentName") || "").trim();
  const savedEmail = (localStorage.getItem("campusEmail") || "").trim();

  let details = {};
  try {
    details = JSON.parse(localStorage.getItem(AUTHORITY_PROFILE_KEY) || "{}");
  } catch {
    details = {};
  }

  return {
    ...DEFAULT_AUTHORITY_PROFILE,
    ...(details && typeof details === "object" ? details : {}),
    fullName: details.fullName || savedName || DEFAULT_AUTHORITY_PROFILE.fullName,
    email: details.email || savedEmail || DEFAULT_AUTHORITY_PROFILE.email
  };
}

function renderAuthorityProfileUI(profile) {
  const initial = (profile.fullName || "A").charAt(0).toUpperCase() || "A";
  const designationLine =
    [profile.designation, profile.office].filter(Boolean).join(" • ") || "Coordinator Pass";

  document.getElementById("headerAvatar").textContent = initial;
  document.getElementById("cardAvatar").textContent = initial;
  document.getElementById("menuAuthorityName").textContent = profile.fullName;
  document.getElementById("menuAuthoritySub").textContent = profile.email;
  document.getElementById("displayAuthorityName").textContent = profile.fullName;
  document.getElementById("displayDesignationLine").textContent = designationLine;
  document.getElementById("displayAuthorityId").textContent = profile.email;
  document.getElementById("displayOfficeName").textContent =
    profile.office || "Campus Maintenance & Operations";
  document.getElementById("displayJurisdiction").textContent =
    profile.jurisdiction || "All Campus Zones";

  document.getElementById("authFullNameInput").value = profile.fullName;
  document.getElementById("authEmailInput").value = profile.email;
  document.getElementById("authDesignationInput").value = profile.designation;
  document.getElementById("authOfficeInput").value = profile.office;
  document.getElementById("authJurisdictionInput").value = profile.jurisdiction;
  document.getElementById("authDeskPhoneInput").value = profile.deskPhone || "";
}

function loadOperationsMetrics() {
  let reports = [];
  let workers = [];

  try {
    const rawReports = JSON.parse(localStorage.getItem(REPORTS_STORAGE_KEY) || "[]");
    reports = Array.isArray(rawReports) ? rawReports : [];
  } catch {
    reports = [];
  }

  try {
    const rawWorkers = JSON.parse(localStorage.getItem(WORKERS_STORAGE_KEY) || "[]");
    workers = Array.isArray(rawWorkers) ? rawWorkers : [];
  } catch {
    workers = [];
  }

  const unassigned = reports.filter(r => !String(r.assignedTo || "").trim()).length;
  const inProgress = reports.filter(
    r => String(r.status || "").trim().toLowerCase() === "in progress"
  ).length;

  document.getElementById("statUnassigned").textContent = String(unassigned);
  document.getElementById("statInProgress").textContent = String(inProgress);
  document.getElementById("statWorkers").textContent = String(workers.length);
}

window.toggleAuthorityForm = function toggleAuthorityForm(forceOpen = null) {
  const card = document.getElementById("authorityFormCard");
  const btn = document.getElementById("toggleAuthorityFormBtn");
  const badge = document.getElementById("formStateBadge");
  if (!card) return;

  const shouldOpen =
    typeof forceOpen === "boolean" ? forceOpen : !card.classList.contains("is-open");

  card.classList.toggle("is-open", shouldOpen);
  card.classList.toggle("is-collapsed", !shouldOpen);

  if (btn) btn.setAttribute("aria-expanded", String(shouldOpen));
  if (badge) badge.textContent = shouldOpen ? "Editing" : "Click to Edit";
};

window.toggleOperationsSnapshot = function toggleOperationsSnapshot(forceOpen = null) {
  const card = document.getElementById("operationsSnapshotCard");
  const btn = document.getElementById("toggleOperationsBtn");
  const badge = document.getElementById("operationsStateBadge");
  if (!card) return;

  const shouldOpen =
    typeof forceOpen === "boolean" ? forceOpen : !card.classList.contains("is-open");

  card.classList.toggle("is-open", shouldOpen);
  card.classList.toggle("is-collapsed", !shouldOpen);

  if (btn) btn.setAttribute("aria-expanded", String(shouldOpen));
  if (badge) badge.textContent = shouldOpen ? "Expanded" : "Click to View";
};

function revertAuthorityProfile() {
  renderAuthorityProfileUI(getAuthorityProfile());
  showAuthProfileToast("Unsaved edits discarded.");
}

let authToastTimer = null;
function showAuthProfileToast(message) {
  const toast = document.getElementById("authProfileToast");
  const text = document.getElementById("authProfileToastMessage");
  if (!toast || !text) return;

  text.textContent = message;
  toast.classList.add("show");
  clearTimeout(authToastTimer);
  authToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

window.toggleProfileMenu = function toggleProfileMenu() {
  const dropdown = document.getElementById("profileDropdown");
  const btn = document.getElementById("profileBtn");
  if (!dropdown) return;
  const isOpen = dropdown.classList.toggle("show");
  if (btn) btn.setAttribute("aria-expanded", String(isOpen));
};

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
  renderAuthorityProfileUI(getAuthorityProfile());
  loadOperationsMetrics();
  window.toggleAuthorityForm(false);
  window.toggleOperationsSnapshot(false);

  const form = document.getElementById("authorityProfileForm");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();

      const fullName = document.getElementById("authFullNameInput").value.trim();
      const email = document.getElementById("authEmailInput").value.trim();

      if (!fullName || !email) {
        showAuthProfileToast("Please enter both Full Name and Official Email or ID.");
        return;
      }

      const updated = {
        fullName,
        email,
        designation: document.getElementById("authDesignationInput").value.trim(),
        office: document.getElementById("authOfficeInput").value.trim(),
        jurisdiction: document.getElementById("authJurisdictionInput").value,
        deskPhone: document.getElementById("authDeskPhoneInput").value.trim()
      };

      localStorage.setItem("studentName", updated.fullName);
      localStorage.setItem("campusEmail", updated.email);
      localStorage.setItem(AUTHORITY_PROFILE_KEY, JSON.stringify(updated));

      renderAuthorityProfileUI(updated);
      showAuthProfileToast("Authority profile saved.");

      setTimeout(() => {
        window.toggleAuthorityForm(false);
      }, 220);
    });
  }
});