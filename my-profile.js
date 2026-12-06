const STUDENT_PROFILE_KEY = "campusStudentProfile";
const REPORTS_STORAGE_KEY = "campusReports";

const DEFAULT_STUDENT_PROFILE = {
  fullName: "Campus Student",
  campusId: "student@college.edu",
  department: "Computer Engineering",
  divisionRoll: "CO-A • Roll 03",
  campusZone: "Main Academic Block",
  phone: ""
};

function getStudentProfile() {
  const savedName = (localStorage.getItem("studentName") || "").trim();
  const savedEmail = (localStorage.getItem("campusEmail") || "").trim();

  let details = {};
  try {
    details = JSON.parse(localStorage.getItem(STUDENT_PROFILE_KEY) || "{}");
  } catch {
    details = {};
  }

  return {
    ...DEFAULT_STUDENT_PROFILE,
    ...(details && typeof details === "object" ? details : {}),
    fullName: savedName || details.fullName || DEFAULT_STUDENT_PROFILE.fullName,
    campusId: savedEmail || details.campusId || DEFAULT_STUDENT_PROFILE.campusId
  };
}

function renderStudentProfileUI(profile) {
  const initial = (profile.fullName || "S").charAt(0).toUpperCase() || "S";
  const deptLine = [profile.department, profile.divisionRoll].filter(Boolean).join(" • ") || "Student Pass";

  document.getElementById("headerAvatar").textContent = initial;
  document.getElementById("cardAvatar").textContent = initial;
  document.getElementById("menuStudentName").textContent = profile.fullName;
  document.getElementById("menuStudentSub").textContent = profile.campusId;
  document.getElementById("displayStudentName").textContent = profile.fullName;
  document.getElementById("displayDepartmentLine").textContent = deptLine;
  document.getElementById("displayCampusId").textContent = profile.campusId;
  document.getElementById("displayRollPrn").textContent = profile.divisionRoll || "Not set";
  document.getElementById("displayCampusZone").textContent = profile.campusZone || "Main Academic Block";

  document.getElementById("fullNameInput").value = profile.fullName;
  document.getElementById("campusIdInput").value = profile.campusId;
  document.getElementById("departmentInput").value = profile.department;
  document.getElementById("divisionRollInput").value = profile.divisionRoll;
  document.getElementById("campusZoneInput").value = profile.campusZone;
  document.getElementById("contactPhoneInput").value = profile.phone || "";
}

function loadReportStats() {
  let reports = [];
  try {
    const raw = JSON.parse(localStorage.getItem(REPORTS_STORAGE_KEY) || "[]");
    reports = Array.isArray(raw) ? raw : [];
  } catch {
    reports = [];
  }

  const total = reports.length;
  const resolved = reports.filter(r => String(r.status || "").toLowerCase() === "resolved").length;
  const active = Math.max(0, total - resolved);

  document.getElementById("statTotalFiled").textContent = String(total);
  document.getElementById("statActive").textContent = String(active);
  document.getElementById("statResolved").textContent = String(resolved);
}

function revertProfileChanges() {
  renderStudentProfileUI(getStudentProfile());
  showProfileToast("Unsaved edits discarded.");
}

let profileToastTimer = null;
function showProfileToast(message) {
  const toast = document.getElementById("profileToast");
  const text = document.getElementById("profileToastMessage");
  if (!toast || !text) return;

  text.textContent = message;
  toast.classList.add("show");
  clearTimeout(profileToastTimer);
  profileToastTimer = setTimeout(() => {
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
  const current = getStudentProfile();
  renderStudentProfileUI(current);
  loadReportStats();

  const form = document.getElementById("studentProfileForm");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();

      const fullName = document.getElementById("fullNameInput").value.trim();
      const campusId = document.getElementById("campusIdInput").value.trim();

      if (!fullName || !campusId) {
        showProfileToast("Please enter both your Full Name and Campus Email or ID.");
        return;
      }

      const updated = {
        fullName,
        campusId,
        department: document.getElementById("departmentInput").value.trim(),
        divisionRoll: document.getElementById("divisionRollInput").value.trim(),
        campusZone: document.getElementById("campusZoneInput").value,
        phone: document.getElementById("contactPhoneInput").value.trim()
      };

      localStorage.setItem("studentName", updated.fullName);
      localStorage.setItem("campusEmail", updated.campusId);
      localStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify(updated));

      renderStudentProfileUI(updated);
      showProfileToast("Student profile saved.");
    });
  }
});