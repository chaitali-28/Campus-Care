

// Sample starter data so the page looks populated immediately
const STORAGE_KEY = "campusReports";

const defaultReports = [
  {
    id: "CP-1042",
    title: "Broken classroom projector cable",
    category: "Electrical",
    location: "Block B, Room 204",
    description: "HDMI port near the podium is loose and flickers during lectures.",
    status: "In Progress",
    date: "11 Nov 2026"
  },
  {
    id: "CP-1039",
    title: "Water cooler leakage near library",
    category: "Water",
    location: "Central Library Ground Floor",
    description: "Continuous dripping from the cold water tap creating a wet floor hazard.",
    status: "Resolved",
    date: "08 Nov 2026"
  },
  {
    id: "CP-1045",
    title: "Weak Wi-Fi signal in Computer Lab 3",
    category: "Wi-Fi",
    location: "IT Wing, 3rd Floor",
    description: "Connection drops every few minutes on the right-side rows.",
    status: "Pending",
    date: "13 Nov 2026"
  }
];

// ==========================================
// SEARCH, FILTER & SORT STATE
// ==========================================

let currentFilter = "All";
let currentSearch = "";
let currentSort = "newest";

function getReports() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (!saved || saved.length === 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultReports));
    return [...defaultReports];
  }
  return saved;
}

function saveReports(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function normalizeStatus(status) {
  return String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

// ==========================================
// CAMPUSPULSE SUMMARY CARD FUNCTIONALITY
// ==========================================

function animateNumber(element, target) {
  if (!element) return;

  const duration = 1000;
  const startTime = performance.now();

  function updateNumber(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    const currentNumber = Math.round(target * easedProgress);

    element.textContent = currentNumber;

    if (progress < 1) {
      requestAnimationFrame(updateNumber);
    } else {
      element.textContent = target;
    }
  }

  requestAnimationFrame(updateNumber);
}

function updateSummaryCards() {
  const reports = getReports();
  const total = reports.length;

  const pending = reports.filter(
    report => normalizeStatus(report.status) === "pending"
  ).length;

  const inProgress = reports.filter(
    report => normalizeStatus(report.status) === "in progress"
  ).length;

  const resolved = reports.filter(
    report => normalizeStatus(report.status) === "resolved"
  ).length;

  animateNumber(document.getElementById("totalReports"), total);
  animateNumber(document.getElementById("pendingReports"), pending);
  animateNumber(document.getElementById("progressReports"), inProgress);
  animateNumber(document.getElementById("resolvedReports"), resolved);

  function getPercentage(value) {
    if (total === 0) return 0;
    return (value / total) * 100;
  }

  const pendingBar = document.getElementById("pendingProgress");
  const progressBar = document.getElementById("progressBar");
  const resolvedBar = document.getElementById("resolvedProgress");

  if (pendingBar) pendingBar.style.width = getPercentage(pending) + "%";
  if (progressBar) progressBar.style.width = getPercentage(inProgress) + "%";
  if (resolvedBar) resolvedBar.style.width = getPercentage(resolved) + "%";
}

// ==========================================
// LIVE SEARCH, SORT & CLEAR
// ==========================================

function searchReports() {
  const searchInput = document.getElementById("reportSearch");
  if (!searchInput) return;

  currentSearch = searchInput.value.trim().toLowerCase();
  renderReports(currentFilter);
}

function sortReports() {
  const sortSelect = document.getElementById("reportSort");
  if (!sortSelect) return;

  currentSort = sortSelect.value;
  renderReports(currentFilter);
}

function clearReportSearch() {
  const searchInput = document.getElementById("reportSearch");
  if (searchInput) {
    searchInput.value = "";
  }

  currentSearch = "";
  renderReports(currentFilter);
}

// ==========================================
// RENDER REPORTS WITH SEARCH, FILTER & SORT
// ==========================================

function renderReports(filter = currentFilter) {
  const grid = document.getElementById("reportsGrid");
  if (!grid) return;

  const reports = getReports();
  currentFilter = filter;

  // STEP 1: Apply status filter
  let filtered =
    filter === "All"
      ? [...reports]
      : reports.filter(
          report => normalizeStatus(report.status) === normalizeStatus(filter)
        );

  // STEP 2: Apply live search
  if (currentSearch) {
    filtered = filtered.filter(report => {
      const searchableText = [
        report.id,
        report.title,
        report.category,
        report.location,
        report.description,
        report.status,
        report.date
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(currentSearch);
    });
  }

  // STEP 3: Apply sorting
  function getDateValue(date) {
    const parsedDate = Date.parse(date);
    return isNaN(parsedDate) ? 0 : parsedDate;
  }

  switch (currentSort) {
    case "newest":
      filtered.sort((a, b) => getDateValue(b.date) - getDateValue(a.date));
      break;

    case "oldest":
      filtered.sort((a, b) => getDateValue(a.date) - getDateValue(b.date));
      break;

    case "az":
      filtered.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
      break;

    case "za":
      filtered.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
      break;
  }

  // STEP 4: Handle empty results
  if (filtered.length === 0) {
    grid.style.setProperty("--line-h", "0px");
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No matching reports found</h3>
        <p>Try another keyword or change your search and filter options.</p>
        <button class="cta-btn" onclick="clearReportSearch()">Clear Search</button>
      </div>
    `;
    return;
  }

  // STEP 5: Generate report cards (with View Details & Withdraw actions)
  grid.innerHTML = filtered
    .map(report => {
      const statusClean = String(report.status || "Pending").replace(/\s+/g, "");
      const statusClass = "status-" + statusClean;
      const isPending = normalizeStatus(report.status) === "pending";

      return `
        <div class="report-card tl-${statusClass}">
          <div>
            <div class="card-top">
              <span class="report-id">#${report.id} • ${report.category}</span>
              <span class="status-badge ${statusClass}">${report.status}</span>
            </div>

            <h3 class="card-title">${report.title}</h3>
            <p class="card-desc">${report.description}</p>
          </div>

          <div class="card-footer">
            <div class="card-meta">
              <span>📍 ${report.location}</span>
              <span>📅 ${report.date}</span>
            </div>

            <div class="card-actions">
              <button class="btn-secondary" onclick="openDetailsModal('${report.id}', event)">
                View Details
              </button>
              ${
                isPending
                  ? `<button class="btn-withdraw" onclick="withdrawReport('${report.id}')">Withdraw</button>`
                  : ""
              }
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  // STEP 6: Restart timeline animations
  setupTimelineReveal();
}

// ==========================================
// VIEW DETAILS MODAL & WITHDRAW ACTION
// ==========================================

function openDetailsModal(reportId, event) {
  const modal = document.getElementById("detailsModal");
  const modalCard = modal?.querySelector(".modal-card");
  if (!modal || !modalCard) return;

  const reports = getReports();
  const report = reports.find(r => String(r.id) === String(reportId));
  if (!report) return;

  // Set transform-origin to the clicked button's screen position
  if (event && event.currentTarget) {
    const rect = event.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    modalCard.style.setProperty("--origin-x", `${originX}px`);
    modalCard.style.setProperty("--origin-y", `${originY}px`);
  } else {
    modalCard.style.setProperty("--origin-x", "50%");
    modalCard.style.setProperty("--origin-y", "50%");
  }

  document.getElementById("modalTicketId").textContent = `#${report.id}`;
  document.getElementById("modalTitle").textContent = report.title || "Untitled Report";
  document.getElementById("modalCategory").textContent = report.category || "General";
  document.getElementById("modalLocation").textContent = report.location || "Not specified";
  document.getElementById("modalDate").textContent = report.date || "N/A";
  document.getElementById("modalStatus").textContent = report.status || "Pending";
  document.getElementById("modalDescription").textContent =
    report.description || "No description provided.";

  // Update 3-step progress tracker & pulse state
  const stepSubmitted = document.getElementById("step-submitted");
  const stepProgress = document.getElementById("step-progress");
  const stepResolved = document.getElementById("step-resolved");
  const line1 = document.getElementById("line-1");
  const line2 = document.getElementById("line-2");

  [stepSubmitted, stepProgress, stepResolved, line1, line2].forEach(el => {
    if (el) el.classList.remove("done", "current");
  });

  const normalized = normalizeStatus(report.status);

  if (stepSubmitted) stepSubmitted.classList.add("done");

  if (normalized === "pending") {
    if (stepSubmitted) stepSubmitted.classList.add("current");
  } else if (normalized === "in progress") {
    if (line1) line1.classList.add("done");
    if (stepProgress) stepProgress.classList.add("done", "current");
  } else if (normalized === "resolved") {
    if (line1) line1.classList.add("done");
    if (stepProgress) stepProgress.classList.add("done");
    if (line2) line2.classList.add("done");
    if (stepResolved) stepResolved.classList.add("done", "current");
  }

  // Show Withdraw button inside modal only for Pending reports
  const footer = document.getElementById("modalFooter");
  if (footer) {
    if (normalized === "pending") {
      footer.innerHTML = `
        <button class="btn-withdraw" onclick="withdrawReport('${report.id}', true)">Withdraw Report</button>
        <button class="btn-secondary" onclick="closeDetailsModal()">Close</button>
      `;
    } else {
      footer.innerHTML = `
        <button class="btn-secondary" onclick="closeDetailsModal()">Close</button>
      `;
    }
  }

  // Restart CSS transitions cleanly on each open
  modal.classList.remove("active");
  void modalCard.offsetWidth;
  requestAnimationFrame(() => {
    modal.classList.add("active");
  });
}

function closeDetailsModal() {
  const modal = document.getElementById("detailsModal");
  if (modal) {
    modal.classList.remove("active");
  }
}

function handleBackdropClick(event) {
  if (event.target && event.target.id === "detailsModal") {
    closeDetailsModal();
  }
}

function withdrawReport(reportId, fromModal = false) {
  const reports = getReports();
  const target = reports.find(r => String(r.id) === String(reportId));
  if (!target) return;

  if (normalizeStatus(target.status) !== "pending") {
    alert("Only Pending reports can be withdrawn.");
    return;
  }

  const confirmed = confirm(
    `Withdraw report #${target.id} ("${target.title}")? This action cannot be undone.`
  );
  if (!confirmed) return;

  const updatedReports = reports.filter(r => String(r.id) !== String(reportId));
  saveReports(updatedReports);

  if (fromModal) {
    closeDetailsModal();
  }

  updateSummaryCards();
  renderReports(currentFilter);
}

// ==========================================
// SCROLL REVEAL FOR THE TIMELINE
// ==========================================

let revealObserver = null;

function updateTimelineLine() {
  const grid = document.getElementById("reportsGrid");
  if (!grid) return;

  const visibleCards = grid.querySelectorAll(".report-card.is-visible");

  if (visibleCards.length === 0) {
    grid.style.setProperty("--line-h", "0px");
    return;
  }

  let lowest = 0;
  visibleCards.forEach(card => {
    if (card.offsetTop > lowest) lowest = card.offsetTop;
  });

  const lineHeight = lowest + 37 - 14 + 40;
  grid.style.setProperty("--line-h", lineHeight + "px");
}

function setupTimelineReveal() {
  const grid = document.getElementById("reportsGrid");
  if (!grid) return;

  const cards = grid.querySelectorAll(".report-card");

  if (revealObserver) revealObserver.disconnect();
  grid.style.setProperty("--line-h", "0px");

  if (!("IntersectionObserver" in window)) {
    cards.forEach(card => card.classList.add("is-visible"));
    updateTimelineLine();
    return;
  }

  revealObserver = new IntersectionObserver(
    entries => {
      let order = 0;
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.setProperty("--d", order * 130 + "ms");
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
          order++;
        }
      });
      updateTimelineLine();
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -60px 0px"
    }
  );

  cards.forEach(card => revealObserver.observe(card));
}

window.addEventListener("resize", updateTimelineLine);

// ==========================================
// STATUS FILTER FUNCTION
// ==========================================

function filterReports(status, btn) {
  document.querySelectorAll(".filter-btn").forEach(button => {
    button.classList.remove("active");
  });

  if (btn) {
    btn.classList.add("active");
  }

  currentFilter = status;
  renderReports(currentFilter);
}

// ==========================================
// INITIALIZATION & GLOBAL EVENTS
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  const studentName = localStorage.getItem("studentName") || "Chaitali";
  const initialEl = document.getElementById("userInitial");
  if (initialEl) {
    initialEl.textContent = studentName.charAt(0).toUpperCase();
  }

  updateSummaryCards();
  renderReports();

  const searchInput = document.getElementById("reportSearch");
  if (searchInput) {
    searchInput.addEventListener("input", searchReports);
  }

  const sortSelect = document.getElementById("reportSort");
  if (sortSelect) {
    sortSelect.addEventListener("change", sortReports);
  }
});

function toggleProfileMenu() {
  const dropdown = document.getElementById("profileDropdown");
  if (dropdown) {
    dropdown.classList.toggle("show");
  }
}

document.addEventListener("click", function (event) {
  const profileWrapper = document.querySelector(".profile-wrapper");
  const dropdown = document.getElementById("profileDropdown");

  if (!profileWrapper || !dropdown) return;

  if (!profileWrapper.contains(event.target)) {
    dropdown.classList.remove("show");
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    document.getElementById("profileDropdown")?.classList.remove("show");
    closeDetailsModal();
  }
});







