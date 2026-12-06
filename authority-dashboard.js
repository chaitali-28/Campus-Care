// const STORAGE_KEY = "campusReports";

// const WORKERS = [
//   "Ramesh (Electrical)",
//   "Sita (Plumbing)",
//   "Amit (Wi-Fi)",
//   "Priya (Cleanliness)",
//   "Vikram (Carpentry)"
// ];

// const SAMPLE_AUTHORITY_REPORTS = [
//   {
//     id: "CMP-1045",
//     title: "Weak Wi-Fi signal in Computer Lab 3",
//     category: "Wi-Fi",
//     location: "IT Wing, 3rd Floor",
//     date: "13 Nov 2026",
//     priority: "Medium",
//     status: "In Progress",
//     assignedTo: "Amit (Wi-Fi)",
//     description: "Connection drops every few minutes on the right-side rows."
//   },
//   {
//     id: "CMP-1046",
//     title: "Water cooler tap leaking near seminar hall",
//     category: "Water",
//     location: "Block A, Ground Floor",
//     date: "14 Nov 2026",
//     priority: "High",
//     status: "Pending",
//     assignedTo: "Sita (Plumbing)",
//     description: "Continuous water drip pooling near the corridor entrance."
//   },
//   {
//     id: "CMP-1047",
//     title: "Corridor tube light flickering outside Lab 2",
//     category: "Electrical",
//     location: "Computer Wing, 1st Floor",
//     date: "15 Nov 2026",
//     priority: "Low",
//     status: "Resolved",
//     assignedTo: "Ramesh (Electrical)",
//     description: "Starter and tube replaced; fixture tested for steady lighting."
//   }
// ];

// let currentFilter = "All";
// let currentSearch = "";
// let currentCategory = "All";
// let currentPriority = "All";
// let currentSort = "newest";
// let activeModalReportId = null;

// // ==========================================
// // LOCAL STORAGE
// // ==========================================

// function getReports() {
//   try {
//     const raw = localStorage.getItem(STORAGE_KEY);
//     if (raw === null) {
//       localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_AUTHORITY_REPORTS));
//       return [...SAMPLE_AUTHORITY_REPORTS];
//     }
//     const saved = JSON.parse(raw || "[]");
//     return Array.isArray(saved) ? saved : [];
//   } catch (error) {
//     console.error("Unable to read campus reports:", error);
//     return [];
//   }
// }

// function saveReports(reports) {
//   try {
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
//   } catch (error) {
//     console.error("Unable to save campus reports:", error);
//     alert("Unable to save changes. Please check your browser storage.");
//   }
// }

// function normalizeStatus(status) {
//   return String(status || "")
//     .trim()
//     .toLowerCase()
//     .replace(/[_-]+/g, " ")
//     .replace(/\s+/g, " ");
// }

// function escapeHTML(value) {
//   return String(value ?? "").replace(/[&<>"']/g, character => ({
//     "&": "&amp;",
//     "<": "&lt;",
//     ">": "&gt;",
//     '"': "&quot;",
//     "'": "&#39;"
//   })[character]);
// }

// function getStatusClass(status) {
//   const normalized = normalizeStatus(status);

//   if (normalized === "pending") return "status-Pending";
//   if (normalized === "in progress") return "status-InProgress";
//   if (normalized === "resolved") return "status-Resolved";

//   return "status-Pending";
// }

// function getPriority(report) {
//   return report.priority || "Medium";
// }

// function getPriorityClass(priority) {
//   return "priority-" + String(priority).trim();
// }

// // ==========================================
// // SUMMARY CARDS
// // ==========================================

// function animateNumber(element, target) {
//   if (!element) return;

//   const duration = 650;
//   const startTime = performance.now();

//   function updateNumber(currentTime) {
//     const progress = Math.min((currentTime - startTime) / duration, 1);
//     const easedProgress = 1 - Math.pow(1 - progress, 3);

//     element.textContent = String(Math.round(target * easedProgress));

//     if (progress < 1) {
//       requestAnimationFrame(updateNumber);
//     } else {
//       element.textContent = String(target);
//     }
//   }

//   requestAnimationFrame(updateNumber);
// }

// function updateSummaryCards() {
//   const reports = getReports();

//   const total = reports.length;
//   const pending = reports.filter(
//     report => normalizeStatus(report.status) === "pending"
//   ).length;
//   const inProgress = reports.filter(
//     report => normalizeStatus(report.status) === "in progress"
//   ).length;
//   const resolved = reports.filter(
//     report => normalizeStatus(report.status) === "resolved"
//   ).length;

//   animateNumber(document.getElementById("totalReports"), total);
//   animateNumber(document.getElementById("pendingReports"), pending);
//   animateNumber(document.getElementById("progressReports"), inProgress);
//   animateNumber(document.getElementById("resolvedReports"), resolved);
// }

// // ==========================================
// // RENDER REPORTS
// // ==========================================

// function renderReports(filter = currentFilter) {
//   const grid = document.getElementById("authorityReportsGrid");
//   if (!grid) return;

//   const reports = getReports();
//   currentFilter = filter;

//   let filtered = filter === "All"
//     ? [...reports]
//     : reports.filter(
//         report => normalizeStatus(report.status) === normalizeStatus(filter)
//       );

//   if (currentCategory !== "All") {
//     filtered = filtered.filter(
//       report => String(report.category || "").trim() === currentCategory
//     );
//   }

//   if (currentPriority !== "All") {
//     filtered = filtered.filter(
//       report => getPriority(report) === currentPriority
//     );
//   }

//   if (currentSearch) {
//     const search = currentSearch.toLowerCase();
//     filtered = filtered.filter(report => {
//       const searchableText = [
//         report.id,
//         report.title,
//         report.category,
//         report.location,
//         report.description,
//         report.status,
//         report.date,
//         report.priority,
//         report.assignedTo
//       ]
//         .filter(Boolean)
//         .join(" ")
//         .toLowerCase();

//       return searchableText.includes(search);
//     });
//   }

//   filtered = sortFilteredReports(filtered);

//   if (filtered.length === 0) {
//     grid.innerHTML = `
//       <div class="empty-state">
//         <h3>No matching reports</h3>
//         <p>Try changing your search, status, category, or priority filter.</p>
//         <button type="button" class="cta-btn" onclick="clearFilters()">
//           Clear Filters
//         </button>
//       </div>
//     `;
//     return;
//   }

//   grid.innerHTML = filtered.map(report => {
//     const id = String(report.id ?? "");
//     const safeId = encodeURIComponent(id);
//     const status = report.status || "Pending";
//     const statusClass = getStatusClass(status);
//     const priority = getPriority(report);
//     const priorityClass = getPriorityClass(priority);
//     const assigned = report.assignedTo || "Unassigned";

//     return `
//       <article class="report-card">
//         <div class="report-card-header">
//           <span class="report-id">
//             #${escapeHTML(id)} • ${escapeHTML(report.category || "Other")}
//           </span>

//           <div class="report-card-top-badges">
//             <span class="status-badge ${statusClass}">
//               ${escapeHTML(status)}
//             </span>

//             <span class="priority-badge ${priorityClass}">
//               ${escapeHTML(priority)}
//             </span>
//           </div>
//         </div>

//         <h3 class="card-title">
//           ${escapeHTML(report.title || "Untitled Report")}
//         </h3>

//         <p class="card-desc">
//           ${escapeHTML(report.description || "No description provided.")}
//         </p>

//         <div class="card-footer">
//           <div class="card-meta">
//             <span>📍 ${escapeHTML(report.location || "Not specified")}</span>
//             <span>📅 ${escapeHTML(report.date || "Date unavailable")}</span>
//             <span>👷 ${escapeHTML(assigned)}</span>
//           </div>

//           <div class="card-actions">
//             <select
//               class="status-select"
//               aria-label="Update report status"
//               onchange="updateReportStatus(decodeURIComponent('${safeId}'), this.value)"
//             >
//               <option value="Pending" ${normalizeStatus(status) === "pending" ? "selected" : ""}>
//                 Pending
//               </option>
//               <option value="In Progress" ${normalizeStatus(status) === "in progress" ? "selected" : ""}>
//                 In Progress
//               </option>
//               <option value="Resolved" ${normalizeStatus(status) === "resolved" ? "selected" : ""}>
//                 Resolved
//               </option>
//             </select>

//             <select
//               class="assign-select"
//               aria-label="Assign a worker"
//               onchange="assignWorker(decodeURIComponent('${safeId}'), this.value)"
//             >
//               <option value="">Assign Worker</option>
//               ${WORKERS.map(worker => `
//                 <option value="${escapeHTML(worker)}" ${report.assignedTo === worker ? "selected" : ""}>
//                   ${escapeHTML(worker)}
//                 </option>
//               `).join("")}
//             </select>

//             <button
//               type="button"
//               class="view-details-btn"
//               onclick="openAuthorityDetailsModal('${safeId}')"
//               aria-label="View details for report #${escapeHTML(id)}"
//             >
//               View Details
//             </button>

//             <div class="update-msg" id="msg-${escapeHTML(id)}"></div>
//           </div>
//         </div>
//       </article>
//     `;
//   }).join("");
// }

// // ==========================================
// // SORT REPORTS
// // ==========================================

// function sortFilteredReports(reports) {
//   const sorted = [...reports];

//   switch (currentSort) {
//     case "oldest":
//       sorted.sort((a, b) => {
//         const da = Date.parse(a.date);
//         const db = Date.parse(b.date);
//         return isNaN(da) || isNaN(db) ? 0 : da - db;
//       });
//       break;

//     case "priority-high": {
//       const rank = { High: 3, Medium: 2, Low: 1 };
//       sorted.sort((a, b) => (rank[getPriority(b)] || 2) - (rank[getPriority(a)] || 2));
//       break;
//     }

//     case "priority-low": {
//       const rank = { Low: 1, Medium: 2, High: 3 };
//       sorted.sort((a, b) => (rank[getPriority(a)] || 2) - (rank[getPriority(b)] || 2));
//       break;
//     }

//     case "status": {
//       const rank = { pending: 0, "in progress": 1, resolved: 2 };
//       sorted.sort((a, b) => (rank[normalizeStatus(a.status)] ?? 0) - (rank[normalizeStatus(b.status)] ?? 0));
//       break;
//     }

//     case "newest":
//     default:
//       sorted.sort((a, b) => {
//         const da = Date.parse(a.date);
//         const db = Date.parse(b.date);
//         return isNaN(da) || isNaN(db) ? 0 : db - da;
//       });
//       break;
//   }

//   return sorted;
// }

// // ==========================================
// // CLEAR FILTERS
// // ==========================================

// function clearFilters() {
//   const searchInput = document.getElementById("authoritySearch");
//   const categorySelect = document.getElementById("categoryFilter");
//   const prioritySelect = document.getElementById("priorityFilter");
//   const sortSelect = document.getElementById("sortReports");

//   if (searchInput) searchInput.value = "";
//   if (categorySelect) categorySelect.value = "All";
//   if (prioritySelect) prioritySelect.value = "All";
//   if (sortSelect) sortSelect.value = "newest";

//   currentSearch = "";
//   currentCategory = "All";
//   currentPriority = "All";
//   currentSort = "newest";
//   currentFilter = "All";

//   document.querySelectorAll(".filter-btn").forEach(button => {
//     button.classList.remove("active");
//   });

//   document.querySelector(".filter-btn")?.classList.add("active");

//   renderReports("All");
// }

// // ==========================================
// // UPDATE REPORT STATUS, WORKER & PRIORITY
// // ==========================================

// function syncModalIfOpen(reportId) {
//   if (activeModalReportId && String(activeModalReportId) === String(reportId)) {
//     populateAuthorityModal(reportId);
//   }
// }

// function updateReportStatus(reportId, newStatus) {
//   const reports = getReports();
//   const target = reports.find(report => String(report.id) === String(reportId));
//   if (!target) return;

//   target.status = newStatus;
//   saveReports(reports);

//   updateSummaryCards();
//   renderReports(currentFilter);
//   syncModalIfOpen(reportId);

//   showToast(`Report #${reportId} status updated to ${newStatus}`);
// }

// function assignWorker(reportId, workerName) {
//   const reports = getReports();
//   const target = reports.find(report => String(report.id) === String(reportId));
//   if (!target) return;

//   if (workerName) {
//     target.assignedTo = workerName;
//   } else {
//     delete target.assignedTo;
//   }

//   saveReports(reports);
//   renderReports(currentFilter);
//   syncModalIfOpen(reportId);

//   showToast(
//     workerName
//       ? `Report #${reportId} assigned to ${workerName}`
//       : `Report #${reportId} unassigned`
//   );
// }

// function updatePriority(reportId, newPriority) {
//   const reports = getReports();
//   const target = reports.find(report => String(report.id) === String(reportId));
//   if (!target) return;

//   target.priority = newPriority;
//   saveReports(reports);

//   renderReports(currentFilter);
//   updateSummaryCards();
//   syncModalIfOpen(reportId);

//   showToast(`Report #${reportId} priority updated to ${newPriority}`);
// }

// // ==========================================
// // TOAST NOTIFICATION
// // ==========================================

// let toastTimer = null;

// function showToast(message) {
//   const toast = document.getElementById("authorityToast");
//   const toastMessage = document.getElementById("authorityToastMessage");
//   if (!toast || !toastMessage) return;

//   toastMessage.textContent = message;
//   toast.classList.add("show");

//   clearTimeout(toastTimer);
//   toastTimer = setTimeout(() => {
//     toast.classList.remove("show");
//   }, 3000);
// }

// // ==========================================
// // FILTERS & SORTING HANDLERS
// // ==========================================

// function searchReports() {
//   const input = document.getElementById("authoritySearch");
//   if (!input) return;
//   currentSearch = input.value.trim().toLowerCase();
//   renderReports(currentFilter);
// }

// function filterCategory() {
//   const select = document.getElementById("categoryFilter");
//   if (!select) return;
//   currentCategory = select.value;
//   renderReports(currentFilter);
// }

// function filterPriority() {
//   const select = document.getElementById("priorityFilter");
//   if (!select) return;
//   currentPriority = select.value;
//   renderReports(currentFilter);
// }

// function sortReports() {
//   const select = document.getElementById("sortReports");
//   if (!select) return;
//   currentSort = select.value;
//   renderReports(currentFilter);
// }

// function filterReports(status, button) {
//   document.querySelectorAll(".filter-btn").forEach(item => {
//     item.classList.remove("active");
//   });

//   if (button) {
//     button.classList.add("active");
//   }

//   currentFilter = status;
//   renderReports(currentFilter);
// }

// // ==========================================
// // REPORT DETAILS MODAL (CENTERED, NO SCROLLBAR)
// // ==========================================

// function populateAuthorityModal(reportId) {
//   const reports = getReports();
//   const report = reports.find(item => String(item.id) === String(reportId));
//   if (!report) return;

//   const status = report.status || "Pending";
//   const priority = getPriority(report);
//   const assigned = report.assignedTo || "Unassigned";
//   const normalized = normalizeStatus(status);

//   document.getElementById("authorityModalTicketId").textContent = `#${report.id}`;
//   document.getElementById("authorityModalTitle").textContent = report.title || "Untitled Report";
//   document.getElementById("authorityModalCategory").textContent = report.category || "General";
//   document.getElementById("authorityModalLocation").textContent = report.location || "Not specified";
//   document.getElementById("authorityModalDate").textContent = report.date || "N/A";
//   document.getElementById("authorityModalPriority").textContent = priority;
//   document.getElementById("authorityModalAssignee").textContent = assigned;
//   document.getElementById("authorityModalStatus").textContent = status;
//   document.getElementById("authorityModalDescription").textContent =
//     report.description || "No description provided.";

//   const statusSelect = document.getElementById("authorityModalStatusSelect");
//   const prioritySelect = document.getElementById("authorityModalPrioritySelect");
//   const assignSelect = document.getElementById("authorityModalAssignSelect");

//   if (statusSelect) statusSelect.value = status;
//   if (prioritySelect) prioritySelect.value = priority;
//   if (assignSelect) assignSelect.value = report.assignedTo || "";

//   const stepSubmitted = document.getElementById("authorityStepSubmitted");
//   const stepProgress = document.getElementById("authorityStepProgress");
//   const stepResolved = document.getElementById("authorityStepResolved");
//   const line1 = document.getElementById("authorityLine1");
//   const line2 = document.getElementById("authorityLine2");

//   [stepSubmitted, stepProgress, stepResolved, line1, line2].forEach(element => {
//     if (element) element.classList.remove("done", "current");
//   });

//   if (stepSubmitted) stepSubmitted.classList.add("done");

//   if (normalized === "pending") {
//     if (stepSubmitted) stepSubmitted.classList.add("current");
//   } else if (normalized === "in progress") {
//     if (line1) line1.classList.add("done");
//     if (stepProgress) stepProgress.classList.add("done", "current");
//   } else if (normalized === "resolved") {
//     if (line1) line1.classList.add("done");
//     if (stepProgress) stepProgress.classList.add("done");
//     if (line2) line2.classList.add("done");
//     if (stepResolved) stepResolved.classList.add("done", "current");
//   }
// }

// function openAuthorityDetailsModal(reportId) {
//   const modal = document.getElementById("authorityDetailsModal");
//   const modalCard = modal?.querySelector(".modal-card");
//   if (!modal || !modalCard) return;

//   const decodedId = decodeURIComponent(reportId);
//   activeModalReportId = decodedId;
//   populateAuthorityModal(decodedId);

//   document.documentElement.style.overflow = "hidden";
//   document.body.style.overflow = "hidden";

//   modal.classList.remove("active");
//   void modalCard.offsetWidth;

//   requestAnimationFrame(() => {
//     modal.classList.add("active");
//   });
// }

// function closeAuthorityDetailsModal() {
//   const modal = document.getElementById("authorityDetailsModal");
//   activeModalReportId = null;

//   if (modal) {
//     modal.classList.remove("active");
//   }

//   document.documentElement.style.overflow = "";
//   document.body.style.overflow = "";
// }

// function handleAuthorityBackdropClick(event) {
//   if (event.target && event.target.id === "authorityDetailsModal") {
//     closeAuthorityDetailsModal();
//   }
// }

// // ==========================================
// // MODAL ACTIONS
// // ==========================================

// function updateAuthorityReportStatus(newStatus) {
//   const ticketBadge = document.getElementById("authorityModalTicketId");
//   if (!ticketBadge) return;
//   const reportId = ticketBadge.textContent.replace("#", "").trim();
//   updateReportStatus(reportId, newStatus);
// }

// function updateAuthorityReportPriority(newPriority) {
//   const ticketBadge = document.getElementById("authorityModalTicketId");
//   if (!ticketBadge) return;
//   const reportId = ticketBadge.textContent.replace("#", "").trim();
//   updatePriority(reportId, newPriority);
// }

// function updateAuthorityReportAssignee(newAssignee) {
//   const ticketBadge = document.getElementById("authorityModalTicketId");
//   if (!ticketBadge) return;
//   const reportId = ticketBadge.textContent.replace("#", "").trim();
//   assignWorker(reportId, newAssignee);
// }

// // ==========================================
// // PROFILE DROPDOWN
// // ==========================================

// function toggleProfileMenu() {
//   const dropdown = document.getElementById("profileDropdown");
//   const profileBtn = document.getElementById("profileBtn");
//   if (!dropdown) return;

//   const isOpen = dropdown.classList.toggle("show");
//   if (profileBtn) {
//     profileBtn.setAttribute("aria-expanded", String(isOpen));
//   }
// }

// document.addEventListener("click", event => {
//   const profileWrapper = document.querySelector(".profile-wrapper");
//   const dropdown = document.getElementById("profileDropdown");
//   const profileBtn = document.getElementById("profileBtn");
//   if (!profileWrapper || !dropdown) return;

//   if (!profileWrapper.contains(event.target)) {
//     dropdown.classList.remove("show");
//     if (profileBtn) profileBtn.setAttribute("aria-expanded", "false");
//   }
// });

// // ==========================================
// // KEYBOARD EVENTS
// // ==========================================

// document.addEventListener("keydown", event => {
//   if (event.key === "Escape") {
//     const dropdown = document.getElementById("profileDropdown");
//     const profileBtn = document.getElementById("profileBtn");
//     if (dropdown) dropdown.classList.remove("show");
//     if (profileBtn) profileBtn.setAttribute("aria-expanded", "false");
//     closeAuthorityDetailsModal();
//   }
// });

// // ==========================================
// // INITIALIZE DASHBOARD
// // ==========================================

// document.addEventListener("DOMContentLoaded", () => {
//   const userInitial = document.getElementById("userInitial");
//   if (userInitial) {
//     userInitial.textContent = "A";
//   }

//   updateSummaryCards();
//   renderReports();
// });




const STORAGE_KEY = "campusReports";
const WORKERS_STORAGE_KEY = "campusWorkers";

const DEFAULT_WORKERS = [
  { id: "W-1", name: "Ramesh", trade: "Electrical" },
  { id: "W-2", name: "Sita", trade: "Plumbing" },
  { id: "W-3", name: "Amit", trade: "Wi-Fi" },
  { id: "W-4", name: "Priya", trade: "Cleanliness" },
  { id: "W-5", name: "Vikram", trade: "Carpentry" }
];

const SAMPLE_AUTHORITY_REPORTS = [
  {
    id: "CMP-1045",
    title: "Weak Wi-Fi signal in Computer Lab 3",
    category: "Wi-Fi",
    location: "IT Wing, 3rd Floor",
    date: "13 Nov 2026",
    priority: "Medium",
    status: "In Progress",
    assignedTo: "Amit (Wi-Fi)",
    description: "Connection drops every few minutes on the right-side rows."
  },
  {
    id: "CMP-1046",
    title: "Water cooler tap leaking near seminar hall",
    category: "Water",
    location: "Block A, Ground Floor",
    date: "14 Nov 2026",
    priority: "High",
    status: "Pending",
    assignedTo: "Sita (Plumbing)",
    description: "Continuous water drip pooling near the corridor entrance."
  },
  {
    id: "CMP-1047",
    title: "Corridor tube light flickering outside Lab 2",
    category: "Electrical",
    location: "Computer Wing, 1st Floor",
    date: "15 Nov 2026",
    priority: "Low",
    status: "Resolved",
    assignedTo: "Ramesh (Electrical)",
    description: "Starter and tube replaced; fixture tested for steady lighting."
  }
];

let currentFilter = "All";
let currentSearch = "";
let currentCategory = "All";
let currentPriority = "All";
let currentSort = "newest";
let activeModalReportId = null;

// ==========================================
// LOCAL STORAGE (REPORTS & WORKERS)
// ==========================================

function getReports() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_AUTHORITY_REPORTS));
      return [...SAMPLE_AUTHORITY_REPORTS];
    }
    const saved = JSON.parse(raw || "[]");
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

function getWorkers() {
  try {
    const raw = localStorage.getItem(WORKERS_STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(WORKERS_STORAGE_KEY, JSON.stringify(DEFAULT_WORKERS));
      return [...DEFAULT_WORKERS];
    }
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [...DEFAULT_WORKERS];
  } catch (error) {
    console.error("Unable to read campus workers:", error);
    return [...DEFAULT_WORKERS];
  }
}

function getWorkerOptionsList(currentAssignee = "") {
  const labels = getWorkers().map(worker => `${worker.name} (${worker.trade})`);
  if (currentAssignee && !labels.includes(currentAssignee)) {
    labels.unshift(currentAssignee);
  }
  return labels;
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

  const duration = 650;
  const startTime = performance.now();

  function updateNumber(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);

    element.textContent = String(Math.round(target * easedProgress));

    if (progress < 1) {
      requestAnimationFrame(updateNumber);
    } else {
      element.textContent = String(target);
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

  let filtered = filter === "All"
    ? [...reports]
    : reports.filter(
        report => normalizeStatus(report.status) === normalizeStatus(filter)
      );

  if (currentCategory !== "All") {
    filtered = filtered.filter(
      report => String(report.category || "").trim() === currentCategory
    );
  }

  if (currentPriority !== "All") {
    filtered = filtered.filter(
      report => getPriority(report) === currentPriority
    );
  }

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
        report.priority,
        report.assignedTo
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });
  }

  filtered = sortFilteredReports(filtered);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No matching reports</h3>
        <p>Try changing your search, status, category, or priority filter.</p>
        <button type="button" class="cta-btn" onclick="clearFilters()">
          Clear Filters
        </button>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(report => {
    const id = String(report.id ?? "");
    const safeId = encodeURIComponent(id);
    const status = report.status || "Pending";
    const statusClass = getStatusClass(status);
    const priority = getPriority(report);
    const priorityClass = getPriorityClass(priority);
    const assigned = report.assignedTo || "Unassigned";
    const workerOptions = getWorkerOptionsList(report.assignedTo || "");

    return `
      <article class="report-card">
        <div class="report-card-header">
          <span class="report-id">
            #${escapeHTML(id)} • ${escapeHTML(report.category || "Other")}
          </span>

          <div class="report-card-top-badges">
            <span class="status-badge ${statusClass}">
              ${escapeHTML(status)}
            </span>

            <span class="priority-badge ${priorityClass}">
              ${escapeHTML(priority)}
            </span>
          </div>
        </div>

        <h3 class="card-title">
          ${escapeHTML(report.title || "Untitled Report")}
        </h3>

        <p class="card-desc">
          ${escapeHTML(report.description || "No description provided.")}
        </p>

        <div class="card-footer">
          <div class="card-meta">
            <span>Location: ${escapeHTML(report.location || "Not specified")}</span>
            <span>Date: ${escapeHTML(report.date || "Date unavailable")}</span>
            <span>Worker: ${escapeHTML(assigned)}</span>
          </div>

          <div class="card-actions">
            <select
              class="status-select"
              aria-label="Update report status"
              onchange="updateReportStatus(decodeURIComponent('${safeId}'), this.value)"
            >
              <option value="Pending" ${normalizeStatus(status) === "pending" ? "selected" : ""}>
                Pending
              </option>
              <option value="In Progress" ${normalizeStatus(status) === "in progress" ? "selected" : ""}>
                In Progress
              </option>
              <option value="Resolved" ${normalizeStatus(status) === "resolved" ? "selected" : ""}>
                Resolved
              </option>
            </select>

            <select
              class="assign-select"
              aria-label="Assign a worker"
              onchange="assignWorker(decodeURIComponent('${safeId}'), this.value)"
            >
              <option value="">Assign Worker</option>
              ${workerOptions.map(worker => `
                <option value="${escapeHTML(worker)}" ${report.assignedTo === worker ? "selected" : ""}>
                  ${escapeHTML(worker)}
                </option>
              `).join("")}
            </select>

            <button
              type="button"
              class="view-details-btn"
              onclick="openAuthorityDetailsModal('${safeId}')"
              aria-label="View details for report #${escapeHTML(id)}"
            >
              View Details
            </button>

            <div class="update-msg" id="msg-${escapeHTML(id)}"></div>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

// ==========================================
// SORT REPORTS
// ==========================================

function sortFilteredReports(reports) {
  const sorted = [...reports];

  switch (currentSort) {
    case "oldest":
      sorted.sort((a, b) => {
        const da = Date.parse(a.date);
        const db = Date.parse(b.date);
        return isNaN(da) || isNaN(db) ? 0 : da - db;
      });
      break;

    case "priority-high": {
      const rank = { High: 3, Medium: 2, Low: 1 };
      sorted.sort((a, b) => (rank[getPriority(b)] || 2) - (rank[getPriority(a)] || 2));
      break;
    }

    case "priority-low": {
      const rank = { Low: 1, Medium: 2, High: 3 };
      sorted.sort((a, b) => (rank[getPriority(a)] || 2) - (rank[getPriority(b)] || 2));
      break;
    }

    case "status": {
      const rank = { pending: 0, "in progress": 1, resolved: 2 };
      sorted.sort((a, b) => (rank[normalizeStatus(a.status)] ?? 0) - (rank[normalizeStatus(b.status)] ?? 0));
      break;
    }

    case "newest":
    default:
      sorted.sort((a, b) => {
        const da = Date.parse(a.date);
        const db = Date.parse(b.date);
        return isNaN(da) || isNaN(db) ? 0 : db - da;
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
// UPDATE REPORT STATUS, WORKER & PRIORITY
// ==========================================

function syncModalIfOpen(reportId) {
  if (activeModalReportId && String(activeModalReportId) === String(reportId)) {
    populateAuthorityModal(reportId);
  }
}

function updateReportStatus(reportId, newStatus) {
  const reports = getReports();
  const target = reports.find(report => String(report.id) === String(reportId));
  if (!target) return;

  target.status = newStatus;
  saveReports(reports);

  updateSummaryCards();
  renderReports(currentFilter);
  syncModalIfOpen(reportId);

  showToast(`Report #${reportId} status updated to ${newStatus}`);
}

function assignWorker(reportId, workerName) {
  const reports = getReports();
  const target = reports.find(report => String(report.id) === String(reportId));
  if (!target) return;

  if (workerName) {
    target.assignedTo = workerName;
  } else {
    delete target.assignedTo;
  }

  saveReports(reports);
  renderReports(currentFilter);
  syncModalIfOpen(reportId);

  showToast(
    workerName
      ? `Report #${reportId} assigned to ${workerName}`
      : `Report #${reportId} unassigned`
  );
}

function updatePriority(reportId, newPriority) {
  const reports = getReports();
  const target = reports.find(report => String(report.id) === String(reportId));
  if (!target) return;

  target.priority = newPriority;
  saveReports(reports);

  renderReports(currentFilter);
  updateSummaryCards();
  syncModalIfOpen(reportId);

  showToast(`Report #${reportId} priority updated to ${newPriority}`);
}

// ==========================================
// TOAST NOTIFICATION
// ==========================================

let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById("authorityToast");
  const toastMessage = document.getElementById("authorityToastMessage");
  if (!toast || !toastMessage) return;

  toastMessage.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ==========================================
// FILTERS & SORTING HANDLERS
// ==========================================

function searchReports() {
  const input = document.getElementById("authoritySearch");
  if (!input) return;
  currentSearch = input.value.trim().toLowerCase();
  renderReports(currentFilter);
}

function filterCategory() {
  const select = document.getElementById("categoryFilter");
  if (!select) return;
  currentCategory = select.value;
  renderReports(currentFilter);
}

function filterPriority() {
  const select = document.getElementById("priorityFilter");
  if (!select) return;
  currentPriority = select.value;
  renderReports(currentFilter);
}

function sortReports() {
  const select = document.getElementById("sortReports");
  if (!select) return;
  currentSort = select.value;
  renderReports(currentFilter);
}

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
// REPORT DETAILS MODAL (CENTERED, NO SCROLLBAR)
// ==========================================

function populateModalWorkerSelect(currentAssignee = "") {
  const assignSelect = document.getElementById("authorityModalAssignSelect");
  if (!assignSelect) return;

  const options = getWorkerOptionsList(currentAssignee);
  assignSelect.innerHTML =
    `<option value="">Unassigned</option>` +
    options
      .map(
        worker =>
          `<option value="${escapeHTML(worker)}" ${currentAssignee === worker ? "selected" : ""}>${escapeHTML(worker)}</option>`
      )
      .join("");
}

function populateAuthorityModal(reportId) {
  const reports = getReports();
  const report = reports.find(item => String(item.id) === String(reportId));
  if (!report) return;

  const status = report.status || "Pending";
  const priority = getPriority(report);
  const assigned = report.assignedTo || "Unassigned";
  const normalized = normalizeStatus(status);

  document.getElementById("authorityModalTicketId").textContent = `#${report.id}`;
  document.getElementById("authorityModalTitle").textContent = report.title || "Untitled Report";
  document.getElementById("authorityModalCategory").textContent = report.category || "General";
  document.getElementById("authorityModalLocation").textContent = report.location || "Not specified";
  document.getElementById("authorityModalDate").textContent = report.date || "N/A";
  document.getElementById("authorityModalPriority").textContent = priority;
  document.getElementById("authorityModalAssignee").textContent = assigned;
  document.getElementById("authorityModalStatus").textContent = status;
  document.getElementById("authorityModalDescription").textContent =
    report.description || "No description provided.";

  const statusSelect = document.getElementById("authorityModalStatusSelect");
  const prioritySelect = document.getElementById("authorityModalPrioritySelect");

  if (statusSelect) statusSelect.value = status;
  if (prioritySelect) prioritySelect.value = priority;
  populateModalWorkerSelect(report.assignedTo || "");

  const stepSubmitted = document.getElementById("authorityStepSubmitted");
  const stepProgress = document.getElementById("authorityStepProgress");
  const stepResolved = document.getElementById("authorityStepResolved");
  const line1 = document.getElementById("authorityLine1");
  const line2 = document.getElementById("authorityLine2");

  [stepSubmitted, stepProgress, stepResolved, line1, line2].forEach(element => {
    if (element) element.classList.remove("done", "current");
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
}

function openAuthorityDetailsModal(reportId) {
  const modal = document.getElementById("authorityDetailsModal");
  const modalCard = modal?.querySelector(".modal-card");
  if (!modal || !modalCard) return;

  const decodedId = decodeURIComponent(reportId);
  activeModalReportId = decodedId;
  populateAuthorityModal(decodedId);

  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  modal.classList.remove("active");
  void modalCard.offsetWidth;

  requestAnimationFrame(() => {
    modal.classList.add("active");
  });
}

function closeAuthorityDetailsModal() {
  const modal = document.getElementById("authorityDetailsModal");
  activeModalReportId = null;

  if (modal) {
    modal.classList.remove("active");
  }

  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
}

function handleAuthorityBackdropClick(event) {
  if (event.target && event.target.id === "authorityDetailsModal") {
    closeAuthorityDetailsModal();
  }
}

// ==========================================
// MODAL ACTIONS
// ==========================================

function updateAuthorityReportStatus(newStatus) {
  const ticketBadge = document.getElementById("authorityModalTicketId");
  if (!ticketBadge) return;
  const reportId = ticketBadge.textContent.replace("#", "").trim();
  updateReportStatus(reportId, newStatus);
}

function updateAuthorityReportPriority(newPriority) {
  const ticketBadge = document.getElementById("authorityModalTicketId");
  if (!ticketBadge) return;
  const reportId = ticketBadge.textContent.replace("#", "").trim();
  updatePriority(reportId, newPriority);
}

function updateAuthorityReportAssignee(newAssignee) {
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
  const profileBtn = document.getElementById("profileBtn");
  if (!dropdown) return;

  const isOpen = dropdown.classList.toggle("show");
  if (profileBtn) {
    profileBtn.setAttribute("aria-expanded", String(isOpen));
  }
}

document.addEventListener("click", event => {
  const profileWrapper = document.querySelector(".profile-wrapper");
  const dropdown = document.getElementById("profileDropdown");
  const profileBtn = document.getElementById("profileBtn");
  if (!profileWrapper || !dropdown) return;

  if (!profileWrapper.contains(event.target)) {
    dropdown.classList.remove("show");
    if (profileBtn) profileBtn.setAttribute("aria-expanded", "false");
  }
});

// ==========================================
// KEYBOARD EVENTS
// ==========================================

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    const dropdown = document.getElementById("profileDropdown");
    const profileBtn = document.getElementById("profileBtn");
    if (dropdown) dropdown.classList.remove("show");
    if (profileBtn) profileBtn.setAttribute("aria-expanded", "false");
    closeAuthorityDetailsModal();
  }
});

// ==========================================
// SYNC WITH WORKERS PAGE & INIT
// ==========================================

window.addEventListener("storage", event => {
  if (event.key === WORKERS_STORAGE_KEY || event.key === STORAGE_KEY) {
    updateSummaryCards();
    renderReports(currentFilter);
    if (activeModalReportId) {
      populateAuthorityModal(activeModalReportId);
    }
  }
});

window.addEventListener("focus", () => {
  updateSummaryCards();
  renderReports(currentFilter);
  if (activeModalReportId) {
    populateAuthorityModal(activeModalReportId);
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const userInitial = document.getElementById("userInitial");
  if (userInitial) {
    userInitial.textContent = "A";
  }

  getWorkers();
  updateSummaryCards();
  renderReports();
});