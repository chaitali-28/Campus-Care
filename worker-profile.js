const WORKER_PROFILE_KEY = "campusWorkerProfile";

const DEFAULT_WORKER_PROFILE = {
  fullName: "Field Worker",
  email: "worker@college.edu",
  specialty: "Electrical",
  availability: "Available",
  shiftWindow: "Morning (07:00 – 15:00)",
  zone: "All Campus Zones",
  phone: ""
};

let draftWorkerProfile = { ...DEFAULT_WORKER_PROFILE };

function getWorkerProfile() {
  const savedName = (localStorage.getItem("workerName") || "").trim();
  const savedEmail = (localStorage.getItem("campusEmail") || "").trim();

  let details = {};
  try {
    details = JSON.parse(localStorage.getItem(WORKER_PROFILE_KEY) || "{}");
  } catch {
    details = {};
  }

  return {
    ...DEFAULT_WORKER_PROFILE,
    ...(details && typeof details === "object" ? details : {}),
    fullName: savedName || details.fullName || DEFAULT_WORKER_PROFILE.fullName,
    email: savedEmail || details.email || DEFAULT_WORKER_PROFILE.email
  };
}

function syncChipsAndDuty(profile) {
  document.querySelectorAll(".duty-pill").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.duty === profile.availability);
  });

  document.querySelectorAll("#tradeChips .select-chip").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.trade === profile.specialty);
  });

  document.querySelectorAll("#shiftChips .select-chip").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.shift === profile.shiftWindow);
  });
}

function renderWorkerProfileUI(profile) {
  const initial = (profile.fullName || "W").charAt(0).toUpperCase() || "W";

  document.getElementById("headerAvatar").textContent = initial;
  document.getElementById("dutyAvatar").textContent = initial;
  document.getElementById("menuWorkerName").textContent = profile.fullName;
  document.getElementById("menuWorkerSub").textContent = profile.email;
  document.getElementById("displayWorkerName").textContent = profile.fullName;
  document.getElementById("displayWorkerMeta").textContent = `${profile.specialty} • ${profile.zone} • ${profile.availability}`;
  document.getElementById("displayShiftWindow").textContent = profile.shiftWindow;

  document.getElementById("workerFullNameInput").value = profile.fullName;
  document.getElementById("workerEmailInput").value = profile.email;
  document.getElementById("workerZoneInput").value = profile.zone;
  document.getElementById("workerPhoneInput").value = profile.phone || "";

  syncChipsAndDuty(profile);
}

window.setDutyStatus = function setDutyStatus(status) {
  draftWorkerProfile.availability = status;
  renderWorkerProfileUI(draftWorkerProfile);
};

window.selectTradeChip = function selectTradeChip(trade) {
  draftWorkerProfile.specialty = trade;
  renderWorkerProfileUI(draftWorkerProfile);
};

window.selectShiftChip = function selectShiftChip(shiftWindow) {
  draftWorkerProfile.shiftWindow = shiftWindow;
  renderWorkerProfileUI(draftWorkerProfile);
};

function revertWorkerProfile() {
  draftWorkerProfile = getWorkerProfile();
  renderWorkerProfileUI(draftWorkerProfile);
  showWorkerToast("Changes reset to last saved profile.");
}

let workerToastTimer = null;
function showWorkerToast(message) {
  const toast = document.getElementById("workerProfileToast");
  const text = document.getElementById("workerProfileToastMessage");
  if (!toast || !text) return;

  text.textContent = message;
  toast.classList.add("show");
  clearTimeout(workerToastTimer);
  workerToastTimer = setTimeout(() => {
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
  draftWorkerProfile = getWorkerProfile();
  renderWorkerProfileUI(draftWorkerProfile);

  const form = document.getElementById("workerProfileForm");
  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();

      const fullName = document.getElementById("workerFullNameInput").value.trim();
      const email = document.getElementById("workerEmailInput").value.trim();

      if (!fullName || !email) {
        showWorkerToast("Please enter both Full Name and Staff Email or ID.");
        return;
      }

      const updated = {
        ...draftWorkerProfile,
        fullName,
        email,
        zone: document.getElementById("workerZoneInput").value,
        phone: document.getElementById("workerPhoneInput").value.trim()
      };

      localStorage.setItem("workerName", updated.fullName);
      localStorage.setItem("campusEmail", updated.email);
      localStorage.setItem(WORKER_PROFILE_KEY, JSON.stringify(updated));

      draftWorkerProfile = updated;
      renderWorkerProfileUI(updated);
      showWorkerToast("Worker duty profile saved.");
    });
  }
});