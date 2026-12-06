const REPORTS_STORAGE_KEY = "campusReports";
const WORKERS_STORAGE_KEY = "campusWorkers";
const SELECTED_WORKER_KEY = "campusSelectedWorker";

const DEFAULT_WORKERS = [
  { id: "W-1", name: "Ramesh", trade: "Electrical" },
  { id: "W-2", name: "Sita", trade: "Plumbing" },
  { id: "W-3", name: "Amit", trade: "Wi-Fi" },
  { id: "W-4", name: "Priya", trade: "Cleanliness" },
  { id: "W-5", name: "Vikram", trade: "Carpentry" }
];

let currentTaskFilter = "All";
let activeModalTaskId = null;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function normalizeStatus(status) {
  return String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function getStatusBadgeClass(status) {
  const norm = normalizeStatus(status);
  if (norm === "in progress") return "status-InProgress";
  if (norm === "resolved") return "status-Resolved";
  return "status-Pending";
}

function getReports() {
  try {
    const raw = JSON.parse(localStorage.getItem(REPORTS_STORAGE_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch (error) {
    console.error("Failed to read campusReports:", error);
    return [];
  }
}

function saveReports(reports) {
  try {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
  } catch (error) {
    console.error("Failed to save campusReports:", error);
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
    console.error("Failed to read campusWorkers:", error);
    return [...DEFAULT_WORKERS];
  }
}

function formatWorkerLabel(worker) {
  return `${worker.name} (${worker.trade})`;
}

function getCurrentWorker() {
  const workers = getWorkers();
  const savedWorker = (localStorage.getItem(SELECTED_WORKER_KEY) || "").trim();
  const savedName = (localStorage.getItem("workerName") || localStorage.getItem("studentName") || "").trim();

  if (savedWorker && savedWorker !== "ALL") {
    const matchedByLabel = workers.find(
      w => formatWorkerLabel(w).toLowerCase() === savedWorker.toLowerCase()
    );
    if (matchedByLabel) return matchedByLabel;

    const plainSaved = savedWorker.split("(")[0].trim().toLowerCase();
    const matchedByName = workers.find(w => w.name.toLowerCase() === plainSaved);
    if (matchedByName) return matchedByName;

    const parts = savedWorker.match(/^(.+?)\s*\((.+?)\)$/);
    return {
      id: "CUSTOM",
      name: parts ? parts[1].trim() : savedWorker,
      trade: parts ? parts[2].trim() : "Assigned Staff"
    };
  }

  if (savedName) {
    const matchedByUser = workers.find(
      w => w.name.toLowerCase() === savedName.toLowerCase()
    );
    if (matchedByUser) return matchedByUser;
  }

  return workers[0] || null;
}

function matchesWorkerAssignment(assignedTo, worker) {
  if (!worker) return false;

  const assigned = String(assignedTo || "").trim().toLowerCase();
  if (!assigned) return false;

  const fullLabel = formatWorkerLabel(worker).toLowerCase();
  const plainName = String(worker.name || "").trim().toLowerCase();

  return (
    assigned === fullLabel ||
    (plainName && (assigned === plainName || assigned.startsWith(`${plainName} (`)))
  );
}

function syncWorkerProfileHeader() {
  const worker = getCurrentWorker();
  const initialEl = document.getElementById("userInitial");
  const nameEl = document.getElementById("workerProfileName");
  const tradeEl = document.getElementById("workerProfileTrade");
  const subtitleEl = document.getElementById("workerPageSubtitle");

  if (!worker) {
    if (initialEl) initialEl.textContent = "W";
    if (nameEl) nameEl.textContent = "Worker";
    if (tradeEl) tradeEl.textContent = "No worker profile";
    return;
  }

  if (initialEl) initialEl.textContent = worker.name.charAt(0).toUpperCase() || "W";
  if (nameEl) nameEl.textContent = worker.name;
  if (tradeEl) tradeEl.textContent = worker.trade;
  if (subtitleEl) {
    subtitleEl.textContent = `Signed in as ${formatWorkerLabel(worker)} — viewing only complaints assigned to you.`;
  }
}

function getSelectedWorkerTasks() {
  const worker = getCurrentWorker();
  if (!worker) return [];
  const reports = getReports();
  return reports.filter(report => matchesWorkerAssignment(report.assignedTo, worker));
}

function updateWorkerSummary() {
  const tasks = getSelectedWorkerTasks();
  const total = tasks.length;
  const pending = tasks.filter(t => normalizeStatus(t.status) === "pending").length;
  const inProgress = tasks.filter(t => normalizeStatus(t.status) === "in progress").length;
  const resolved = tasks.filter(t => normalizeStatus(t.status) === "resolved").length;

  const setNum = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  };

  setNum("workerTotalTasks", total);
  setNum("workerPendingTasks", pending);
  setNum("workerProgressTasks", inProgress);
  setNum("workerResolvedTasks", resolved);
}

function filterWorkerTasks(status, btn) {
  currentTaskFilter = status;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderWorkerTasks();
}

function renderWorkerTasks() {
  const grid = document.getElementById("workerTasksGrid");
  if (!grid) return;

  const search = (document.getElementById("workerTaskSearch")?.value || "").trim().toLowerCase();
  let tasks = getSelectedWorkerTasks();

  if (currentTaskFilter !== "All") {
    tasks = tasks.filter(t => normalizeStatus(t.status) === normalizeStatus(currentTaskFilter));
  }

  if (search) {
    tasks = tasks.filter(t => {
      const text = [t.id, t.title, t.category, t.location, t.description, t.assignedTo]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return text.includes(search);
    });
  }

  if (tasks.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No assigned complaints found</h3>
        <p>You do not have any complaints matching this status or search filter.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = tasks.map(task => {
    const id = String(task.id ?? "");
    const safeId = encodeURIComponent(id);
    const status = task.status || "Pending";
    const priority = task.priority || "Medium";

    return `
      <article class="task-card">
        <div class="task-card-top">
          <span class="task-id">#${escapeHTML(id)} • ${escapeHTML(task.category || "General")}</span>
          <div>
            <span class="status-badge ${getStatusBadgeClass(status)}">${escapeHTML(status)}</span>
            <span class="priority-badge priority-${escapeHTML(priority)}">${escapeHTML(priority)}</span>
          </div>
        </div>

        <h3 class="task-title">${escapeHTML(task.title || "Untitled Complaint")}</h3>
        <p class="task-desc">${escapeHTML(task.description || "No description provided.")}</p>

        <div class="task-meta">
          <span>Location: ${escapeHTML(task.location || "Not specified")}</span>
          <span>Date: ${escapeHTML(task.date || "N/A")}</span>
          <span>Assigned To: ${escapeHTML(task.assignedTo || "Unassigned")}</span>
        </div>

        <div class="task-actions">
          <select
            class="status-select"
            aria-label="Update status for report ${escapeHTML(id)}"
            onchange="updateWorkerTaskStatus(decodeURIComponent('${safeId}'), this.value)"
          >
            <option value="Pending" ${normalizeStatus(status) === "pending" ? "selected" : ""}>Pending</option>
            <option value="In Progress" ${normalizeStatus(status) === "in progress" ? "selected" : ""}>In Progress</option>
            <option value="Resolved" ${normalizeStatus(status) === "resolved" ? "selected" : ""}>Resolved</option>
          </select>

          <button type="button" class="btn-details" onclick="openWorkerTaskModal('${safeId}')">
            View Details
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function updateWorkerTaskStatus(taskId, newStatus) {
  const reports = getReports();
  const target = reports.find(r => String(r.id) === String(taskId));
  if (!target) return;

  target.status = newStatus;
  saveReports(reports);
  updateWorkerSummary();
  renderWorkerTasks();

  if (activeModalTaskId && String(activeModalTaskId) === String(taskId)) {
    populateWorkerTaskModal(taskId);
  }

  showWorkerToast(`Report #${taskId} marked as ${newStatus}.`);
}

function populateWorkerTaskModal(taskId) {
  const task = getReports().find(r => String(r.id) === String(taskId));
  if (!task) return;

  document.getElementById("workerModalTicketId").textContent = `#${task.id}`;
  document.getElementById("workerModalTitle").textContent = task.title || "Untitled Complaint";
  document.getElementById("workerModalCategory").textContent = task.category || "General";
  document.getElementById("workerModalLocation").textContent = task.location || "Not specified";
  document.getElementById("workerModalDate").textContent = task.date || "N/A";
  document.getElementById("workerModalPriority").textContent = task.priority || "Medium";
  document.getElementById("workerModalAssignee").textContent = task.assignedTo || "Unassigned";
  document.getElementById("workerModalStatus").textContent = task.status || "Pending";
  document.getElementById("workerModalDescription").textContent =
    task.description || "No description provided.";

  const statusSelect = document.getElementById("workerModalStatusSelect");
  if (statusSelect) {
    statusSelect.value = task.status || "Pending";
  }
}

function openWorkerTaskModal(encodedId) {
  const decodedId = decodeURIComponent(encodedId);
  activeModalTaskId = decodedId;
  populateWorkerTaskModal(decodedId);

  const modal = document.getElementById("workerTaskModal");
  if (modal) modal.classList.add("active");
}

function closeWorkerTaskModal() {
  activeModalTaskId = null;
  const modal = document.getElementById("workerTaskModal");
  if (modal) modal.classList.remove("active");
}

function handleWorkerModalBackdrop(event) {
  if (event.target && event.target.id === "workerTaskModal") {
    closeWorkerTaskModal();
  }
}

let workerToastTimer = null;
function showWorkerToast(message) {
  const toast = document.getElementById("workerToast");
  const text = document.getElementById("workerToastMessage");
  if (!toast || !text) return;

  text.textContent = message;
  toast.classList.add("show");
  clearTimeout(workerToastTimer);
  workerToastTimer = setTimeout(() => {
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
  const dropdown = document.getElementById("profileDropdown");
  const btn = document.getElementById("profileBtn");
  if (!wrapper || !dropdown) return;

  if (!wrapper.contains(event.target)) {
    dropdown.classList.remove("show");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeWorkerTaskModal();
    document.getElementById("profileDropdown")?.classList.remove("show");
  }
});

window.addEventListener("storage", event => {
  if (
    event.key === REPORTS_STORAGE_KEY ||
    event.key === WORKERS_STORAGE_KEY ||
    event.key === SELECTED_WORKER_KEY
  ) {
    syncWorkerProfileHeader();
    updateWorkerSummary();
    renderWorkerTasks();
  }
});

document.addEventListener("DOMContentLoaded", () => {
  syncWorkerProfileHeader();
  updateWorkerSummary();
  renderWorkerTasks();
});