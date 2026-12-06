const REPORTS_STORAGE_KEY = "campusReports";
const WORKERS_STORAGE_KEY = "campusWorkers";

const DEFAULT_WORKERS = [
  { id: "W-1", name: "Ramesh", trade: "Electrical" },
  { id: "W-2", name: "Sita", trade: "Plumbing" },
  { id: "W-3", name: "Amit", trade: "Wi-Fi" },
  { id: "W-4", name: "Priya", trade: "Cleanliness" },
  { id: "W-5", name: "Vikram", trade: "Carpentry" }
];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function getWorkers() {
  try {
    const raw = localStorage.getItem(WORKERS_STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(WORKERS_STORAGE_KEY, JSON.stringify(DEFAULT_WORKERS));
      return [...DEFAULT_WORKERS];
    }
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Unable to read workers:", error);
    return [];
  }
}

function saveWorkers(workers) {
  try {
    localStorage.setItem(WORKERS_STORAGE_KEY, JSON.stringify(workers));
  } catch (error) {
    console.error("Unable to save workers:", error);
  }
}

function getReports() {
  try {
    const saved = JSON.parse(localStorage.getItem(REPORTS_STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Unable to read reports:", error);
    return [];
  }
}

function formatWorkerLabel(worker) {
  return `${worker.name} (${worker.trade})`;
}

function getAssignedComplaintsForWorker(worker, reports) {
  const fullLabel = formatWorkerLabel(worker).toLowerCase();
  const plainName = String(worker.name || "").trim().toLowerCase();

  return reports.filter(report => {
    const assigned = String(report.assignedTo || "").trim().toLowerCase();
    if (!assigned) return false;
    return assigned === fullLabel || assigned.startsWith(`${plainName} (`) || assigned === plainName;
  });
}

function addWorker(event) {
  event.preventDefault();
  const nameInput = document.getElementById("workerName");
  const tradeSelect = document.getElementById("workerTrade");
  if (!nameInput || !tradeSelect) return;

  const name = nameInput.value.trim();
  const trade = tradeSelect.value.trim();
  if (!name || !trade) return;

  const workers = getWorkers();
  const duplicate = workers.some(
    w => w.name.toLowerCase() === name.toLowerCase() && w.trade.toLowerCase() === trade.toLowerCase()
  );

  if (duplicate) {
    showToast(`${name} (${trade}) is already listed.`);
    return;
  }

  workers.push({
    id: `W-${Date.now()}`,
    name,
    trade
  });

  saveWorkers(workers);
  nameInput.value = "";
  renderWorkersPage();
  showToast(`Added ${name} (${trade}) to workers.`);
}

function deleteWorker(workerId) {
  const workers = getWorkers();
  const reports = getReports();
  const target = workers.find(w => String(w.id) === String(workerId));
  if (!target) return;

  const assignedComplaints = getAssignedComplaintsForWorker(target, reports);
  if (assignedComplaints.length > 0) {
    const label = formatWorkerLabel(target);
    showToast(
      `Cannot delete ${label}: ${assignedComplaints.length} complaint(s) assigned. Reassign them first.`
    );
    return;
  }

  const updated = workers.filter(w => String(w.id) !== String(workerId));
  saveWorkers(updated);
  renderWorkersPage();
  showToast(`Removed ${formatWorkerLabel(target)}.`);
}

function renderWorkersPage() {
  const grid = document.getElementById("workersGrid");
  if (!grid) return;

  const selectedTrade = document.getElementById("tradeFilterSelect")?.value || "All";
  const searchQuery = (document.getElementById("workerSearchInput")?.value || "").trim().toLowerCase();

  const workers = getWorkers();
  const reports = getReports();

  const filteredWorkers = workers.filter(worker => {
    const matchesTrade = selectedTrade === "All" || worker.trade === selectedTrade;
    if (!matchesTrade) return false;

    if (!searchQuery) return true;
    const assigned = getAssignedComplaintsForWorker(worker, reports);
    const complaintMatches = assigned.some(
      r =>
        String(r.id || "").toLowerCase().includes(searchQuery) ||
        String(r.title || "").toLowerCase().includes(searchQuery) ||
        String(r.location || "").toLowerCase().includes(searchQuery)
    );

    return (
      String(worker.name || "").toLowerCase().includes(searchQuery) ||
      String(worker.trade || "").toLowerCase().includes(searchQuery) ||
      complaintMatches
    );
  });

  if (filteredWorkers.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No workers found</h3>
        <p>Add a new worker above or adjust the trade/search filter.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredWorkers.map(worker => {
    const assignedComplaints = getAssignedComplaintsForWorker(worker, reports);
    const hasAssigned = assignedComplaints.length > 0;

    return `
      <article class="worker-card">
        <div class="worker-card-top">
          <div>
            <h3 class="worker-name">${escapeHTML(worker.name)}</h3>
            <span class="worker-trade-badge">${escapeHTML(worker.trade)}</span>
          </div>

          <button
            type="button"
            class="btn-delete-worker ${hasAssigned ? "is-locked" : ""}"
            onclick="deleteWorker('${escapeHTML(worker.id)}')"
            aria-disabled="${hasAssigned ? "true" : "false"}"
            title="${
              hasAssigned
                ? "Cannot delete worker while complaints are assigned"
                : "Delete worker"
            }"
            aria-label="Delete ${escapeHTML(worker.name)}"
          >
            ${hasAssigned ? "Assigned" : "Delete"}
          </button>
        </div>

        <div class="assigned-complaints-box">
          <span class="assigned-complaints-title">
            Assigned Complaints (${assignedComplaints.length})
          </span>

          ${
            assignedComplaints.length > 0
              ? assignedComplaints
                  .map(
                    complaint => `
                      <div class="assigned-complaint-item">
                        <div>
                          <strong>#${escapeHTML(complaint.id)}</strong>
                          <span>${escapeHTML(complaint.title || "Untitled Issue")}</span>
                        </div>
                        <span class="status-badge status-${escapeHTML(String(complaint.status || "Pending").replace(/\s+/g, ""))}">
                          ${escapeHTML(complaint.status || "Pending")}
                        </span>
                      </div>
                    `
                  )
                  .join("")
              : `<p class="assigned-empty-note">No complaints currently assigned to this worker.</p>`
          }
        </div>
      </article>
    `;
  }).join("");
}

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
  }, 3200);
}

function toggleProfileMenu() {
  const dropdown = document.getElementById("profileDropdown");
  const btn = document.getElementById("profileBtn");
  if (!dropdown) return;
  const open = dropdown.classList.toggle("show");
  if (btn) btn.setAttribute("aria-expanded", String(open));
}

window.addEventListener("storage", event => {
  if (event.key === WORKERS_STORAGE_KEY || event.key === REPORTS_STORAGE_KEY) {
    renderWorkersPage();
  }
});

window.addEventListener("focus", () => {
  renderWorkersPage();
});

document.addEventListener("DOMContentLoaded", () => {
  renderWorkersPage();
});