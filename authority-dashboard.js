
const STORAGE_KEY = "campusReports";

const WORKERS = [
  "Ramesh (Electrical)",
  "Sita (Plumbing)",
  "Amit (Wi-Fi)",
  "Priya (Cleanliness)",
  "Vikram (Carpentry)"
];

let currentFilter = "All";
let currentSearch = "";
let currentCategory = "All";
let currentPriority = "All";
let currentSort = "newest";

// ==========================================
// LOCAL STORAGE
// ==========================================

function getReports() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Unable to read campus reports:", error);
    return [];
  }
}

function saveReports(reports) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch (error) {
    console.error("Unable to save campus reports:", error);
    alert("Unable to save changes. Please check your browser storage.");
  }
}

function normalizeStatus(status) {
  return String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function getStatusClass(status) {
  const normalized = normalizeStatus(status);

  if (normalized === "pending") return "status-Pending";
  if (normalized === "in progress") return "status-InProgress";
  if (normalized === "resolved") return "status-Resolved";

  return "status-Pending";
}

// Priority helpers — existing reports without priority default to "Medium" in UI only
function getPriority(report) {
  return report.priority || "Medium";
}

function getPriorityClass(priority) {
  return "priority-" + String(priority).trim();
}

// ==========================================
// SUMMARY CARDS
// ==========================================

function animateNumber(element, target) {
  if (!element) return;

  const duration = 800;
  const startTime = performance.now();

  function updateNumber(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);

    element.textContent = Math.round(target * easedProgress);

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
}

// ==========================================
// RENDER REPORTS
// ==========================================

function renderReports(filter = currentFilter) {
  const grid = document.getElementById("authorityReportsGrid");
  if (!grid) return;

  const reports = getReports();
  currentFilter = filter;

  // STEP 1: Status filter
  let filtered = filter === "All"
    ? [...reports]
    : reports.filter(
        report => normalizeStatus(report.status) === normalizeStatus(filter)
      );

  // STEP 2: Category filter
  if (currentCategory !== "All") {
    filtered = filtered.filter(
      report => String(report.category || "").trim() === currentCategory
    );
  }

  // STEP 3: Priority filter
  if (currentPriority !== "All") {
    filtered = filtered.filter(
      report => getPriority(report) === currentPriority
    );
  }

  // STEP 4: Search
  if (currentSearch) {
    const search = currentSearch.toLowerCase();

    filtered = filtered.filter(report => {
      const searchableText = [
        report.id,
        report.title,
        report.category,
        report.location,
        report.description,
        report.status,
        report.date,
        report.priority
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });
  }

  // STEP 5: Sorting
  filtered = sortFilteredReports(filtered);

  // STEP 6: Empty state
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No matching reports</h3>
        <p>Try changing your search, status, category, or priority filter.</p>
        <button class="cta-btn" onclick="clearFilters()">
          Clear Filters
        </button>
      </div>
    `;
    return;
  }

  // STEP 7: Render cards
  grid.innerHTML = filtered.map(report => {
    const id = String(report.id ?? "");
    const safeId = encodeURIComponent(id);
    const status = report.status || "Pending";
    const statusClass = getStatusClass(status);
    const priority = getPriority(report);
    const priorityClass = getPriorityClass(priority);
    const assigned = report.assignedTo || "Unassigned";

    return `
      <div class="report-card">

        <div>
          <div class="card-top">
            <span class="report-id">
              #${escapeHTML(id)} • ${escapeHTML(report.category || "Other")}
            </span>

            <span class="status-badge ${statusClass}">
              ${escapeHTML(status)}
            </span>

            <span class="priority-badge ${priorityClass}">
              ${escapeHTML(priority)}
            </span>
          </div>

          <h3 class="card-title">
            ${escapeHTML(report.title || "Untitled Report")}
          </h3>

          <p class="card-desc">
            ${escapeHTML(report.description || "No description provided.")}
          </p>
        </div>

        <div class="card-footer">

          <div class="card-meta">
            <span>📍 ${escapeHTML(report.location || "Not specified")}</span>
            <span>📅 ${escapeHTML(report.date || "Date unavailable")}</span>
            <span>👷 ${escapeHTML(assigned)}</span>
          </div>

          <div class="card-actions">

            <select
              class="status-select"
              aria-label="Update report status"
              onchange="updateReportStatus(decodeURIComponent('${safeId}'), this.value)"
            >
              <option value="Pending"
                ${normalizeStatus(status) === "pending" ? "selected" : ""}>
                Pending
              </option>

              <option value="In Progress"
                ${normalizeStatus(status) === "in progress" ? "selected" : ""}>
                In Progress
              </option>

              <option value="Resolved"
                ${normalizeStatus(status) === "resolved" ? "selected" : ""}>
                Resolved
              </option>
            </select>

            <select
              class="assign-select"
              aria-label="Assign a worker"
              onchange="assignWorker(decodeURIComponent('${safeId}'), this.value)"
            >
              <option value="">Assign Worker</option>

              ${WORKERS.map(worker => `
                <option value="${escapeHTML(worker)}"
                  ${report.assignedTo === worker ? "selected" : ""}>
                  ${escapeHTML(worker)}
                </option>
              `).join("")}
            </select>

            <button
              class="view-details-btn"
              onclick="openAuthorityDetailsModal('${safeId}')"
              aria-label="View details for report #${escapeHTML(id)}"
            >
              View Details
            </button>

            <div class="update-msg" id="msg-${escapeHTML(id)}"></div>

          </div>
        </div>
      </div>
    `;
  }).join("");
}

// Sort filtered reports based on currentSort
function sortFilteredReports(reports) {
  const sorted = [...reports];

  switch (currentSort) {
    case "oldest":
      sorted.sort((a, b) => {
        const da = Date.parse(a.date);
        const db = Date.parse(b.date);
        return isNaN(da) ? 0 : (isNaN(db) ? 0 : da - db);
      });
      break;

    case "priority-high": {
      const rank = { High: 3, Medium: 2, Low: 1 };
      sorted.sort((a, b) => {
        const pa = rank[getPriority(a)] || 2;
        const pb = rank[getPriority(b)] || 2;
        return pb - pa;
      });
      break;
    }

    case "priority-low": {
      const rank = { Low: 1, Medium: 2, High: 3 };
      sorted.sort((a, b) => {
        const pa = rank[getPriority(a)] || 2;
        const pb = rank[getPriority(b)] || 2;
        return pa - pb;
      });
      break;
    }

    case "status":
      sorted.sort((a, b) => {
        const order = { Pending: 0, "In Progress": 1, Resolved: 2 };
        const sa = order[a.status] || 0;
        const sb = order[b.status] || 0;
        return sa - sb;
      });
      break;

    case "newest":
    default:
      sorted.sort((a, b) => {
        const da = Date.parse(a.date);
        const db = Date.parse(b.date);
        return isNaN(da) ? 0 : (isNaN(db) ? 0 : db - da);
      });
      break;
  }

  return sorted;
}

// ==========================================
// CLEAR FILTERS
// ==========================================

function clearFilters() {
  const searchInput = document.getElementById("authoritySearch");
  const categorySelect = document.getElementById("categoryFilter");
  const prioritySelect = document.getElementById("priorityFilter");
  const sortSelect = document.getElementById("sortReports");

  if (searchInput) searchInput.value = "";
  if (categorySelect) categorySelect.value = "All";
  if (prioritySelect) prioritySelect.value = "All";
  if (sortSelect) sortSelect.value = "newest";

  currentSearch = "";
  currentCategory = "All";
  currentPriority = "All";
  currentSort = "newest";
  currentFilter = "All";

  document.querySelectorAll(".filter-btn").forEach(button => {
    button.classList.remove("active");
  });

  document.querySelector(".filter-btn")?.classList.add("active");

  renderReports("All");
}

// ==========================================
// UPDATE REPORT STATUS
// ==========================================

function updateReportStatus(reportId, newStatus) {
  const reports = getReports();

  const target = reports.find(
    report => String(report.id) === String(reportId)
  );

  if (!target) return;

  target.status = newStatus;
  saveReports(reports);

  updateSummaryCards();
  renderReports(currentFilter);

  showMessage(reportId, `Status updated to ${newStatus}`);
  showToast(`Report #${reportId} status updated to ${newStatus}`);
}

// ==========================================
// ASSIGN WORKER
// ==========================================

function assignWorker(reportId, workerName) {
  const reports = getReports();

  const target = reports.find(
    report => String(report.id) === String(reportId)
  );

  if (!target) return;

  if (workerName) {
    target.assignedTo = workerName;
  } else {
    delete target.assignedTo;
  }

  saveReports(reports);

  renderReports(currentFilter);

  showMessage(
    reportId,
    workerName ? `Assigned to ${workerName}` : "Worker unassigned"
  );
  showToast(`Report #${reportId} ${workerName ? "assigned to " + workerName : "unassigned"}`);
}

// ==========================================
// UPDATE PRIORITY
// ==========================================

function updatePriority(reportId, newPriority) {
  const reports = getReports();

  const target = reports.find(
    report => String(report.id) === String(reportId)
  );

  if (!target) return;

  target.priority = newPriority;
  saveReports(reports);

  renderReports(currentFilter);
  updateSummaryCards();

  showMessage(reportId, `Priority updated to ${newPriority}`);
  showToast(`Report #${reportId} priority updated to ${newPriority}`);
}

// ==========================================
// UPDATE MESSAGE
// ==========================================

function showMessage(reportId, message) {
  const element = document.getElementById("msg-" + reportId);

  if (!element) return;

  element.textContent = message;
  element.style.display = "block";

  setTimeout(() => {
    element.style.display = "none";
  }, 2000);
}

// ==========================================
// TOAST NOTIFICATION
// ==========================================

function showToast(message) {
  const toast = document.getElementById("authorityToast");
  const toastMessage = document.getElementById("authorityToastMessage");

  if (!toast || !toastMessage) return;

  toastMessage.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ==========================================
// SEARCH
// ==========================================

function searchReports() {
  const input = document.getElementById("authoritySearch");
  if (!input) return;

  currentSearch = input.value.trim().toLowerCase();

  renderReports(currentFilter);
}

// ==========================================
// CATEGORY FILTER
// ==========================================

function filterCategory() {
  const select = document.getElementById("categoryFilter");
  if (!select) return;

  currentCategory = select.value;

  renderReports(currentFilter);
}

// ==========================================
// PRIORITY FILTER
// ==========================================

function filterPriority() {
  const select = document.getElementById("priorityFilter");
  if (!select) return;

  currentPriority = select.value;

  renderReports(currentFilter);
}

// ==========================================
// SORT
// ==========================================

function sortReports() {
  const select = document.getElementById("sortReports");
  if (!select) return;

  currentSort = select.value;

  renderReports(currentFilter);
}

// ==========================================
// STATUS FILTER
// ==========================================

function filterReports(status, button) {
  document.querySelectorAll(".filter-btn").forEach(item => {
    item.classList.remove("active");
  });

  if (button) {
    button.classList.add("active");
  }

  currentFilter = status;

  renderReports(currentFilter);
}

// ==========================================
// REPORT DETAILS MODAL
// ==========================================

function openAuthorityDetailsModal(reportId) {
  const modal = document.getElementById("authorityDetailsModal");
  const modalCard = modal?.querySelector(".modal-card");
  if (!modal || !modalCard) return;

  const reports = getReports();
  const safeId = decodeURIComponent(reportId);
  const report = reports.find(r => String(r.id) === String(safeId));
  if (!report) return;

  const status = report.status || "Pending";
  const priority = getPriority(report);
  const assigned = report.assignedTo || "Unassigned";
  const normalized = normalizeStatus(status);

  // Populate modal fields
  document.getElementById("authorityModalTicketId").textContent = `#${escapeHTML(report.id)}`;
  document.getElementById("authorityModalTitle").textContent = escapeHTML(report.title || "Untitled Report");
  document.getElementById("authorityModalCategory").textContent = escapeHTML(report.category || "General");
  document.getElementById("authorityModalLocation").textContent = escapeHTML(report.location || "Not specified");
  document.getElementById("authorityModalDate").textContent = escapeHTML(report.date || "N/A");
  document.getElementById("authorityModalPriority").textContent = escapeHTML(priority);
  document.getElementById("authorityModalAssignee").textContent = escapeHTML(assigned);
  document.getElementById("authorityModalStatus").textContent = escapeHTML(status);
  document.getElementById("authorityModalDescription").textContent = escapeHTML(report.description || "No description provided.");

  // Set form selects to current values
  const statusSelect = document.getElementById("authorityModalStatusSelect");
  const prioritySelect = document.getElementById("authorityModalPrioritySelect");
  const assignSelect = document.getElementById("authorityModalAssignSelect");

  if (statusSelect) statusSelect.value = status;
  if (prioritySelect) prioritySelect.value = priority;
  if (assignSelect) assignSelect.value = report.assignedTo || "";

  // Update status tracker
  const stepSubmitted = document.getElementById("authorityStepSubmitted");
  const stepProgress = document.getElementById("authorityStepProgress");
  const stepResolved = document.getElementById("authorityStepResolved");
  const line1 = document.getElementById("authorityLine1");
  const line2 = document.getElementById("authorityLine2");

  [stepSubmitted, stepProgress, stepResolved, line1, line2].forEach(el => {
    if (el) el.classList.remove("done", "current");
  });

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

  // Open modal with animation
  modal.classList.remove("active");
  void modalCard.offsetWidth; // force reflow
  requestAnimationFrame(() => {
    modal.classList.add("active");
  });
}

function closeAuthorityDetailsModal() {
  const modal = document.getElementById("authorityDetailsModal");
  if (modal) {
    modal.classList.remove("active");
  }
}

function handleAuthorityBackdropClick(event) {
  if (event.target && event.target.id === "authorityDetailsModal") {
    closeAuthorityDetailsModal();
  }
}

// ==========================================
// MODAL ACTIONS: UPDATE FROM MODAL
// ==========================================

function updateAuthorityReportStatus(newStatus) {
  const modal = document.getElementById("authorityDetailsModal");
  const ticketBadge = document.getElementById("authorityModalTicketId");
  if (!ticketBadge) return;

  const reportId = ticketBadge.textContent.replace("#", "").trim();
  updateReportStatus(reportId, newStatus);
}

function updateAuthorityReportPriority(newPriority) {
  const modal = document.getElementById("authorityDetailsModal");
  const ticketBadge = document.getElementById("authorityModalTicketId");
  if (!ticketBadge) return;

  const reportId = ticketBadge.textContent.replace("#", "").trim();
  updatePriority(reportId, newPriority);
}

function updateAuthorityReportAssignee(newAssignee) {
  const modal = document.getElementById("authorityDetailsModal");
  const ticketBadge = document.getElementById("authorityModalTicketId");
  if (!ticketBadge) return;

  const reportId = ticketBadge.textContent.replace("#", "").trim();
  assignWorker(reportId, newAssignee);
}

// ==========================================
// PROFILE DROPDOWN
// ==========================================

function toggleProfileMenu() {
  const dropdown = document.getElementById("profileDropdown");

  if (dropdown) {
    dropdown.classList.toggle("show");
  }
}

document.addEventListener("click", event => {
  const profileWrapper = document.querySelector(".profile-wrapper");
  const dropdown = document.getElementById("profileDropdown");

  if (!profileWrapper || !dropdown) return;

  if (!profileWrapper.contains(event.target)) {
    dropdown.classList.remove("show");
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.getElementById("profileDropdown")?.classList.remove("show");
    closeAuthorityDetailsModal();
  }
});

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  const userInitial = document.getElementById("userInitial");

  if (userInitial) {
    userInitial.textContent = "A";
  }

  updateSummaryCards();
  renderReports();

  console.log("Authority Dashboard initialized.");
  console.log("Reports loaded:", getReports().length);
});
