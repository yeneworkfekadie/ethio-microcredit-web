// DIGAF Microcredit - Staff Credit Portal & Inbound Lead Management System
import { DIGAF_DATA } from "./data.js";
import { currentLanguage } from "./i18n.js";
import { fetchLoanApplications, patchLoanApplicationStatus } from "./api.js";

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getStatusBadgeHTML(status) {
  let cls = "status-pending";
  if (status === "Approved") cls = "status-approved";
  if (status === "Disbursed") cls = "status-disbursed";
  if (status === "Docs Required") cls = "status-docs";
  if (status === "Rejected") cls = "status-rejected";
  return `<span class="status-pill ${cls}">${escapeHtml(status)}</span>`;
}

export class StaffPortalManager {
  constructor() {
    this.applications = [...DIGAF_DATA.sampleApplications];
    this.activeFilter = "all";
    this.searchQuery = "";
    this.selectedApp = null;
    this.isLiveDb = false;
    this.init();
  }

  init() {
    this.bindEvents();
    this.renderStats();
    this.renderTable();
    this.loadApplications({ silent: true });

    document.addEventListener("languageChanged", () => {
      this.renderTable();
      this.renderStats();
    });
  }

  setDbBadge(state, label) {
    const badge = document.getElementById("staffDbStatusBadge");
    if (!badge) return;

    badge.textContent = label;
    if (state === "live") {
      badge.style.background = "#dcfce7";
      badge.style.color = "#166534";
    } else if (state === "loading") {
      badge.style.background = "#e0f2fe";
      badge.style.color = "#0369a1";
    } else {
      badge.style.background = "#fef3c7";
      badge.style.color = "#92400e";
    }
  }

  async loadApplications({ silent = false } = {}) {
    this.setDbBadge("loading", "Syncing...");
    try {
      const records = await fetchLoanApplications();
      this.applications = records;
      this.isLiveDb = true;
      this.setDbBadge("live", "Live PostgreSQL");
      this.renderStats();
      this.renderTable();
      if (!silent) {
        this.showToast(`Loaded ${records.length} application(s) from PostgreSQL.`);
      }
    } catch (err) {
      this.isLiveDb = false;
      const isUnconfigured = err?.status === 503;
      this.setDbBadge(
        "fallback",
        isUnconfigured ? "Preview Mode (DB Not Configured)" : "Preview Mode (API Offline)"
      );
      if (!silent) {
        this.showToast(
          isUnconfigured
            ? "Database not configured yet — showing local preview leads."
            : "Could not reach backend API — showing local preview leads."
        );
      }
    }
  }

  bindEvents() {
    const portalBtn = document.getElementById("staffPortalNavBtn");
    const closeBtn = document.getElementById("closeStaffModalBtn");
    const filterBtns = document.querySelectorAll(".staff-filter-btn");
    const searchInput = document.getElementById("staffSearchInput");
    const refreshBtn = document.getElementById("staffRefreshBtn");
    const exportBtn = document.getElementById("staffExportBtn");
    const closeDetailBtn = document.getElementById("closeLeadDetailModalBtn");
    const approveBtn = document.getElementById("staffActionApproveBtn");
    const rejectBtn = document.getElementById("staffActionRejectBtn");
    const saveReviewBtn = document.getElementById("staffSaveReviewBtn");

    if (portalBtn) {
      portalBtn.addEventListener("click", () => this.openPortal());
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => this.closePortal());
    }

    if (closeDetailBtn) {
      closeDetailBtn.addEventListener("click", () => this.closeDetailModal());
    }

    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.activeFilter = btn.getAttribute("data-filter");
        this.renderTable();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderTable();
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => this.loadApplications({ silent: false }));
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", () => this.exportCSV());
    }

    if (approveBtn) {
      approveBtn.addEventListener("click", async () => {
        if (!this.selectedApp) return;
        const notes = document.getElementById("detailNotesInput")?.value.trim() || "";
        await this.handleStatusAction(
          "Approved",
          "Application approved for on-site credit assessment & document verification.",
          notes
        );
      });
    }

    if (rejectBtn) {
      rejectBtn.addEventListener("click", async () => {
        if (!this.selectedApp) return;
        const notes = document.getElementById("detailNotesInput")?.value.trim() || "";
        await this.handleStatusAction(
          "Docs Required",
          "Requested supplemental collateral/income documents from applicant.",
          notes
        );
      });
    }

    if (saveReviewBtn) {
      saveReviewBtn.addEventListener("click", async () => {
        if (!this.selectedApp) return;
        const selectedStatus = document.getElementById("detailStatusSelect")?.value || this.selectedApp.status;
        const notes = document.getElementById("detailNotesInput")?.value.trim() || "";
        await this.handleStatusAction(
          selectedStatus,
          `Application ${this.selectedApp.refId} updated to "${selectedStatus}".`,
          notes
        );
      });
    }
  }

  async handleStatusAction(newStatus, successMessage, notes = "") {
    const approveBtn = document.getElementById("staffActionApproveBtn");
    const rejectBtn = document.getElementById("staffActionRejectBtn");
    const saveReviewBtn = document.getElementById("staffSaveReviewBtn");
    if (approveBtn) approveBtn.disabled = true;
    if (rejectBtn) rejectBtn.disabled = true;
    if (saveReviewBtn) saveReviewBtn.disabled = true;

    try {
      const result = await this.updateAppStatus(this.selectedApp.refId, newStatus, notes);
      this.closeDetailModal();
      this.showToast(
        result.persisted
          ? successMessage
          : `${successMessage} (Saved locally — connect PostgreSQL for persistence)`
      );
    } catch (err) {
      this.showToast(err.message || "Failed to update application status.");
    } finally {
      if (approveBtn) approveBtn.disabled = false;
      if (rejectBtn) rejectBtn.disabled = false;
      if (saveReviewBtn) saveReviewBtn.disabled = false;
    }
  }

  openPortal() {
    const modal = document.getElementById("staffModal");
    if (modal) {
      this.renderStats();
      this.renderTable();
      modal.classList.add("active");
      document.body.classList.add("modal-open");
      this.loadApplications({ silent: true });
    }
  }

  closePortal() {
    const modal = document.getElementById("staffModal");
    if (modal) {
      modal.classList.remove("active");
      document.body.classList.remove("modal-open");
    }
  }

  addApplication(appData) {
    const existingIndex = this.applications.findIndex(a => a.refId === appData.refId);
    if (existingIndex >= 0) {
      this.applications[existingIndex] = appData;
    } else {
      this.applications.unshift(appData);
    }
    this.renderStats();
    this.renderTable();
  }

  async updateAppStatus(refId, newStatus, notes = "") {
    try {
      const response = await patchLoanApplicationStatus(refId, newStatus, notes);
      const updatedApp = response?.data;
      const idx = this.applications.findIndex(a => a.refId === refId);
      if (updatedApp) {
        if (idx >= 0) this.applications[idx] = updatedApp;
        else this.applications.unshift(updatedApp);
      } else if (idx >= 0) {
        this.applications[idx].status = newStatus;
        this.applications[idx].underwriterNotes = notes;
      }
      this.isLiveDb = true;
      this.setDbBadge("live", "Live PostgreSQL");
      this.renderStats();
      this.renderTable();
      return { persisted: true };
    } catch (err) {
      if (err?.status === 503 || !err?.status || err?.name === "TypeError") {
        const app = this.applications.find(a => a.refId === refId);
        if (app) {
          app.status = newStatus;
          app.underwriterNotes = notes;
          this.renderStats();
          this.renderTable();
        }
        return { persisted: false };
      }
      throw err;
    }
  }

  renderStats() {
    const totalCount = this.applications.length;
    const underReview = this.applications.filter(a => a.status === "Under Review" || a.status === "Pending Inspection" || a.status === "Docs Required").length;
    const approved = this.applications.filter(a => a.status === "Approved" || a.status === "Disbursed").length;
    const totalDisbursed = this.applications
      .filter(a => a.status === "Disbursed" || a.status === "Approved")
      .reduce((sum, a) => sum + (parseFloat(a.loanAmount) || 0), 0);

    const totalEl = document.getElementById("staffStatTotal");
    const reviewEl = document.getElementById("staffStatReview");
    const approvedEl = document.getElementById("staffStatApproved");
    const disbursedEl = document.getElementById("staffStatDisbursed");

    if (totalEl) totalEl.textContent = totalCount;
    if (reviewEl) reviewEl.textContent = underReview;
    if (approvedEl) approvedEl.textContent = approved;
    if (disbursedEl) disbursedEl.textContent = `ETB ${new Intl.NumberFormat('en-US').format(totalDisbursed)}`;
  }

  renderTable() {
    const tbody = document.getElementById("staffTableBody");
    if (!tbody) return;

    let filtered = this.applications;

    if (this.activeFilter === "pending") {
      filtered = filtered.filter(a => a.status === "Under Review" || a.status === "Pending Inspection" || a.status === "Docs Required");
    } else if (this.activeFilter === "approved") {
      filtered = filtered.filter(a => a.status === "Approved" || a.status === "Disbursed");
    }

    if (this.searchQuery) {
      filtered = filtered.filter(a =>
        a.refId.toLowerCase().includes(this.searchQuery) ||
        a.applicantName.toLowerCase().includes(this.searchQuery) ||
        a.phone.includes(this.searchQuery) ||
        (a.city && a.city.toLowerCase().includes(this.searchQuery))
      );
    }

    tbody.innerHTML = "";

    if (filtered.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="8" class="text-center py-6 text-slate-500">No applications match the current filter or search criteria.</td>`;
      tbody.appendChild(tr);
      return;
    }

    filtered.forEach(app => {
      const tr = document.createElement("tr");
      const statusBadge = getStatusBadgeHTML(app.status);
      const prodName = currentLanguage === "am" ? (app.productNameAm || app.productNameEn) : app.productNameEn;

      tr.innerHTML = `
        <td class="font-mono font-bold text-emerald-800">${escapeHtml(app.refId)}</td>
        <td>
          <div class="font-medium text-slate-900">${escapeHtml(app.applicantName)}</div>
          <div class="text-xs text-slate-500">${escapeHtml(app.phone)}</div>
        </td>
        <td><span class="facility-badge">${escapeHtml(prodName)}</span></td>
        <td class="font-semibold text-slate-900">ETB ${new Intl.NumberFormat('en-US').format(app.loanAmount)}</td>
        <td>${escapeHtml(app.termMonths)} mos</td>
        <td class="text-xs text-slate-600">${escapeHtml(app.city || 'Addis Ababa')}</td>
        <td>${statusBadge}</td>
        <td>
          <button class="action-btn-sm staff-view-btn" data-ref="${escapeHtml(app.refId)}">
            Review
          </button>
        </td>
      `;

      tr.querySelector(".staff-view-btn").addEventListener("click", () => {
        this.openDetailModal(app);
      });

      tbody.appendChild(tr);
    });
  }

  openDetailModal(app) {
    this.selectedApp = app;
    const modal = document.getElementById("leadDetailModal");
    if (!modal) return;

    const prodName = currentLanguage === "am" ? (app.productNameAm || app.productNameEn) : app.productNameEn;

    document.getElementById("detailRefId").textContent = app.refId;
    document.getElementById("detailName").textContent = app.applicantName;
    document.getElementById("detailPhone").textContent = app.phone;
    document.getElementById("detailEmail").textContent = app.email || "N/A";
    document.getElementById("detailLocation").textContent = `${app.subcity || ''}, ${app.city || 'Addis Ababa'}`;
    document.getElementById("detailProduct").textContent = prodName;
    document.getElementById("detailAmount").textContent = `ETB ${new Intl.NumberFormat('en-US').format(app.loanAmount)}`;
    document.getElementById("detailTenor").textContent = `${app.termMonths} Months`;
    document.getElementById("detailIncome").textContent = `ETB ${new Intl.NumberFormat('en-US').format(app.monthlyIncome || 0)} / mo`;
    document.getElementById("detailPurpose").textContent = app.purpose || "Business working capital";
    document.getElementById("detailCollateral").textContent = app.collateralType || "Guarantor";
    document.getElementById("detailOfficer").textContent = app.assignedOfficer || "Unassigned";
    document.getElementById("detailDate").textContent = app.submissionDate || "Just now";

    const statusEl = document.getElementById("detailStatus");
    if (statusEl) statusEl.innerHTML = getStatusBadgeHTML(app.status);

    const statusSelect = document.getElementById("detailStatusSelect");
    if (statusSelect) statusSelect.value = app.status || "Under Review";

    const notesInput = document.getElementById("detailNotesInput");
    if (notesInput) notesInput.value = app.underwriterNotes || "";

    modal.classList.add("active");
  }

  closeDetailModal() {
    const modal = document.getElementById("leadDetailModal");
    if (modal) modal.classList.remove("active");
  }

  exportCSV() {
    const headers = ["Ref ID", "Applicant Name", "Phone", "Email", "Location", "Product", "Amount (ETB)", "Tenor (Months)", "Monthly Income (ETB)", "Purpose", "Collateral", "Status", "Date"];
    const rows = this.applications.map(a => [
      a.refId,
      `"${a.applicantName}"`,
      `"${a.phone}"`,
      `"${a.email || ''}"`,
      `"${(a.subcity || '') + ' ' + (a.city || '')}"`,
      `"${a.productNameEn}"`,
      a.loanAmount,
      a.termMonths,
      a.monthlyIncome || 0,
      `"${(a.purpose || '').replace(/"/g, '""')}"`,
      `"${(a.collateralType || '').replace(/"/g, '""')}"`,
      a.status,
      a.submissionDate || ''
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Ethio_Microcredit_Loan_Applications_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.showToast("Exported Ethio Microcredit loan leads to CSV file successfully.");
  }

  showToast(message) {
    const toast = document.createElement("div");
    toast.className = "digaf-toast";
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 100);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }
}
