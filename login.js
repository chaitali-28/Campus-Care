let activeAuthTab = "login"; // "login" | "signup"
let activeLoginMode = "student"; // "student" | "faculty"

const ACCOUNTS_KEY = "campusPulseAccounts";

function getSavedAccounts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ACCOUNTS_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function syncSignupAvailability() {
  const signupTabBtn = document.querySelector('.auth-tab[data-auth-tab="signup"]');
  if (!signupTabBtn) return;

  if (activeLoginMode === "faculty") {
    signupTabBtn.disabled = true;
    signupTabBtn.setAttribute("aria-disabled", "true");
    signupTabBtn.style.opacity = "0.45";
    signupTabBtn.style.cursor = "not-allowed";
    signupTabBtn.title = "Coordinator accounts are provisioned separately by campus administration.";
    if (activeAuthTab === "signup") {
      setAuthTab("login");
    }
  } else {
    signupTabBtn.disabled = false;
    signupTabBtn.setAttribute("aria-disabled", "false");
    signupTabBtn.style.opacity = "1";
    signupTabBtn.style.cursor = "pointer";
    signupTabBtn.title = "";
  }
}

function setAuthTab(tab, preserveBanner = false) {
  if (tab === "signup" && activeLoginMode === "faculty") {
    tab = "login";
  }

  activeAuthTab = tab;

  const tabsContainer = document.querySelector(".auth-tabs");
  const tabButtons = document.querySelectorAll(".auth-tab");
  const titleEl = document.getElementById("authTitle");
  const subtitleEl = document.getElementById("authSubtitle");
  const submitTextEl = document.getElementById("submitBtnText");
  const branchGroup = document.getElementById("branchGroup");
  const confirmPassGroup = document.getElementById("confirmPasswordGroup");
  const passInput = document.getElementById("passwordInput");

  if (tabsContainer) {
    tabsContainer.classList.toggle("signup-active", tab === "signup");
  }

  tabButtons.forEach(btn => {
    const isMatch = btn.dataset.authTab === tab;
    btn.classList.toggle("active", isMatch);
    btn.setAttribute("aria-selected", String(isMatch));
  });

  if (preserveBanner) {
    clearFieldErrorsOnly();
  } else {
    clearValidationErrors();
  }

  if (tab === "signup") {
    if (titleEl) titleEl.textContent = "Create your Campus Pass";
    if (subtitleEl) {
      subtitleEl.textContent =
        "Register once to personalize your student pass, then sign in to access your reports.";
    }
    if (submitTextEl) submitTextEl.textContent = "Create Campus Pass";
    if (branchGroup) branchGroup.style.display = "flex";
    if (confirmPassGroup) confirmPassGroup.style.display = "flex";
    if (passInput) passInput.autocomplete = "new-password";
  } else {
    if (titleEl) {
      titleEl.textContent =
        activeLoginMode === "faculty"
          ? "Coordinator Desk Sign In"
          : "Welcome back to campus";
    }
    if (subtitleEl) {
      subtitleEl.textContent =
        activeLoginMode === "faculty"
          ? "Sign in with your assigned coordinator credentials to review and update campus issues."
          : "Sign in to track live issue progress, upvote shared campus fixes, and stay in the loop.";
    }
    if (submitTextEl) submitTextEl.textContent = "Enter CampusPulse";
    if (branchGroup) branchGroup.style.display = "none";
    if (confirmPassGroup) confirmPassGroup.style.display = "none";
    if (passInput) passInput.autocomplete = "current-password";
  }

  syncLivePassPreview();
}

function setLoginMode(mode) {
  activeLoginMode = mode;

  const switcher = document.querySelector(".mode-switch");
  const buttons = document.querySelectorAll(".mode-btn");
  const badge = document.getElementById("passRoleBadge");
  const emailInput = document.getElementById("campusEmail");

  if (switcher) {
    switcher.classList.toggle("faculty-active", mode === "faculty");
  }

  buttons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });

  if (mode === "student") {
    if (badge) badge.textContent = "STUDENT PASS";
    if (emailInput) emailInput.placeholder = "name@rcpit.ac.in or 251101003";
  } else {
    if (badge) badge.textContent = "COORDINATOR PASS";
    if (emailInput) emailInput.placeholder = "coordinator@rcpit.ac.in";
  }

  syncSignupAvailability();
  setAuthTab(activeAuthTab);
  syncLivePassPreview();
}

function syncLivePassPreview() {
  const nameInput = document.getElementById("studentName");
  const branchInput = document.getElementById("branchInput");
  const avatar = document.getElementById("passAvatar");
  const passName = document.getElementById("passUserName");
  const passSub = document.getElementById("passUserSub");

  const rawName = (nameInput?.value || "").trim();
  const displayName = rawName || "Chaitali Pardeshi";
  const initial = displayName.charAt(0).toUpperCase() || "C";

  if (passName) passName.textContent = displayName;
  if (avatar) {
    avatar.textContent = initial;
    avatar.style.transform = "scale(1.12)";
    requestAnimationFrame(() => {
      avatar.style.transform = "scale(1)";
    });
  }

  if (passSub) {
    const customBranch = (branchInput?.value || "").trim();
    if (activeAuthTab === "signup" && activeLoginMode === "student" && customBranch) {
      passSub.textContent = customBranch;
    } else if (activeLoginMode === "student") {
      passSub.textContent = "Computer Engineering • CO-A";
    } else {
      passSub.textContent = "Campus Operations & Resolution Desk";
    }
  }
}

function togglePasswordVisibility() {
  const passInput = document.getElementById("passwordInput");
  const confirmInput = document.getElementById("confirmPasswordInput");
  const toggleBtn = document.getElementById("togglePassBtn");
  if (!passInput || !toggleBtn) return;

  const isHidden = passInput.type === "password";
  const nextType = isHidden ? "text" : "password";
  passInput.type = nextType;
  if (confirmInput) confirmInput.type = nextType;
  toggleBtn.textContent = isHidden ? "Hide" : "Show";
}

function fillSampleStudent() {
  const nameInput = document.getElementById("studentName");
  const emailInput = document.getElementById("campusEmail");
  const branchInput = document.getElementById("branchInput");
  const passInput = document.getElementById("passwordInput");
  const confirmInput = document.getElementById("confirmPasswordInput");

  setLoginMode("student");
  if (nameInput) nameInput.value = "Chaitali Pardeshi";
  if (emailInput) emailInput.value = "251101003";
  if (branchInput) branchInput.value = "Computer Engineering • CO-A";
  if (passInput) passInput.value = "CampusPulse#2026";
  if (confirmInput) confirmInput.value = "CampusPulse#2026";

  clearValidationErrors();
  syncLivePassPreview();
}

function clearFieldErrorsOnly() {
  [
    "nameError",
    "emailError",
    "branchError",
    "passwordError",
    "confirmPasswordError"
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
}

function clearValidationErrors() {
  clearFieldErrorsOnly();

  const banner = document.getElementById("authStatus");
  if (banner) {
    banner.textContent = "";
    banner.className = "status-banner";
  }
}

function showBanner(type, message) {
  const banner = document.getElementById("authStatus");
  if (!banner) return;
  banner.textContent = message;
  banner.className = `status-banner show ${type}`;
}

function spawnButtonRipple(button, event) {
  if (!button) return;
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event?.clientX ? event.clientX - rect.left : rect.width / 2;
  const y = event?.clientY ? event.clientY - rect.top : rect.height / 2;

  const ripple = document.createElement("span");
  ripple.className = "btn-ripple";
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;

  button.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
}

document.addEventListener("DOMContentLoaded", () => {
  const savedName = localStorage.getItem("studentName");
  const savedEmail = localStorage.getItem("campusEmail");
  const savedBranch = localStorage.getItem("campusBranch");

  const nameInput = document.getElementById("studentName");
  const emailInput = document.getElementById("campusEmail");
  const branchInput = document.getElementById("branchInput");
  const passInput = document.getElementById("passwordInput");
  const confirmPassInput = document.getElementById("confirmPasswordInput");
  const form = document.getElementById("authForm");
  const submitBtn = document.getElementById("submitBtn");
  const authCard = document.querySelector(".auth-card");

  if (savedName && nameInput) nameInput.value = savedName;
  if (savedEmail && emailInput) emailInput.value = savedEmail;
  if (savedBranch && branchInput) branchInput.value = savedBranch;

  syncSignupAvailability();
  syncLivePassPreview();

  if (nameInput) nameInput.addEventListener("input", syncLivePassPreview);
  if (branchInput) branchInput.addEventListener("input", syncLivePassPreview);

  if (submitBtn) {
    submitBtn.addEventListener("pointerdown", e => spawnButtonRipple(submitBtn, e));
  }

  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      clearValidationErrors();

      const isSignup = activeAuthTab === "signup" && activeLoginMode === "student";
      const fullName = (nameInput?.value || "").trim();
      const campusId = (emailInput?.value || "").trim();
      const branch = (branchInput?.value || "").trim();
      const password = (passInput?.value || "").trim();
      const confirmPassword = (confirmPassInput?.value || "").trim();
      const remember = Boolean(document.getElementById("rememberSession")?.checked);

      let hasError = false;

      if (fullName.length < 2) {
        document.getElementById("nameError").textContent = "Please enter your full name.";
        hasError = true;
      }

      if (campusId.length < 3) {
        document.getElementById("emailError").textContent =
          activeLoginMode === "faculty"
            ? "Enter your assigned coordinator email or ID."
            : "Enter a valid campus email or student ID.";
        hasError = true;
      }

      if (password.length < 4) {
        document.getElementById("passwordError").textContent =
          "Password must be at least 4 characters.";
        hasError = true;
      }

      if (isSignup && password !== confirmPassword) {
        document.getElementById("confirmPasswordError").textContent =
          "Passwords do not match.";
        hasError = true;
      }

      if (hasError) {
        if (authCard) {
          authCard.classList.remove("shake");
          void authCard.offsetWidth;
          authCard.classList.add("shake");
        }
        showBanner("error", "Please check the highlighted fields and try again.");
        return;
      }

      const firstName = fullName.split(/\s+/)[0] || fullName;

      if (isSignup) {
        const accounts = getSavedAccounts();
        const normalizedId = campusId.toLowerCase();
        const existingIndex = accounts.findIndex(
          acc => String(acc.campusId).toLowerCase() === normalizedId
        );

        const newAccount = {
          fullName,
          campusId,
          role: "student",
          branch: branch || "Computer Engineering • CO-A",
          password
        };

        if (existingIndex >= 0) {
          accounts[existingIndex] = newAccount;
        } else {
          accounts.push(newAccount);
        }
        saveAccounts(accounts);

        localStorage.setItem("studentName", firstName);
        if (branch) {
          localStorage.setItem("campusBranch", branch);
        }
        if (emailInput) emailInput.value = campusId;
        if (passInput) passInput.value = "";
        if (confirmPassInput) confirmPassInput.value = "";

        // Switch directly to the Sign In section so the user signs in with their new pass
        setAuthTab("login", true);
        showBanner(
          "success",
          `Campus Pass created for ${firstName}! Please sign in below to continue.`
        );
        passInput?.focus();
        return;
      }

      // Sign In flow -> persist session and go to my-reports.html
      localStorage.setItem("studentName", firstName);
      localStorage.setItem("campusPassMode", activeLoginMode);
      if (remember) {
        localStorage.setItem("campusEmail", campusId);
      } else {
        localStorage.removeItem("campusEmail");
      }

      const loginMsg =
        activeLoginMode === "faculty"
          ? `Coordinator pass verified for ${firstName}! Opening reports...`
          : `Pass verified! Welcome back, ${firstName}...`;

      showBanner("success", loginMsg);

      setTimeout(() => {
        window.location.href = "my-reports.html";
      }, 650);
    });
  }
});