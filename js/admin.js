// DIGAF Microcredit - Staff Credit Portal & Inbound Lead Management System
import { DIGAF_DATA } from "./data.js";
import { currentLanguage } from "./i18n.js";

export class StaffPortalManager {
  constructor() {
    this.applications = [...DIGAF_DATA.sampleApplications];
    this.activeFilter = "all";
    this.searchQuery = "";
    this.selectedApp = null;
    this.init();
  }

  init() {
    this.bindEvents();
    this.renderStats();
    this.renderTable();

    document.addEventListener("languageChanged", () => {
      this.renderTable();
      this.renderStats();
    });
  }

  bindEvents() {
    const portalBtn = document.getElementById("staffPortalNavBtn");
    const closeBtn = document.getElementById("closeStaffModalBtn");
    const filterBtns = document.querySelectorAll(".staff-filter-btn");
    const searchInput = document.getElementById("staffSearchInput");
    const exportBtn = document.getElementById("staffExportBtn");
    const closeDetailBtn = document.getElementById("closeLeadDetailModalBtn");
    const approveBtn = document.getElementById("staffActionApproveBtn");
    const rejectBtn = document.getElementById("staffActionRejectBtn");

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
      btn.addEventListener("click", (e) => {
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

    if (exportBtn) {
      exportBtn.addEventListener("click", () => this.exportCSV());
    }

    if (approveBtn) {
      approveBtn.addEventListener("click", () => {
        if (this.selectedApp) {
          this.updateAppStatus(this.selectedApp.refId, "Approved");
          this.closeDetailModal();
          this.showToast("Application approved for on-site credit assessment & document verification.");
        }
      });
    }

    if (rejectBtn) {
      rejectBtn.addEventListener("click", () => {
        if (this.selectedApp) {
          this.updateAppStatus(this.selectedApp.refId, "Docs Required");
          this.closeDetailModal();
          this.showToast("Requested supplemental collateral/income documents from applicant.");
        }
      });
    }
  }

  openPortal() {
    const modal = document.getElementById("staffModal");
    if (modal) {
      this.renderStats();
      this.renderTable();
      modal.classList.add("active");
      document.body.classList.add("modal-open");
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
    this.applications.unshift(appData);
    this.renderStats();
    this.renderTable();
  }

  updateAppStatus(refId, newStatus) {
    const app = this.applications.find(a => a.refId === refId);
    if (app) {
      app.status = newStatus;
      this.renderStats();
      this.renderTable();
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
      const statusBadge = this.getStatusBadgeHTML(app.status);
      const prodName = currentLanguage === "am" ? (app.productNameAm || app.productNameEn) : app.productNameEn;

      tr.innerHTML = `
        <td class="font-mono font-bold text-emerald-800">${app.refId}</td>
        <td>
          <div class="font-medium text-slate-900">${app.applicantName}</div>
          <div class="text-xs text-slate-500">${app.phone}</div>
        </td>
        <td><span class="facility-badge">${prodName}</span></td>
        <td class="font-semibold text-slate-900">ETB ${new Intl.NumberFormat('en-US').format(app.loanAmount)}</td>
        <td>${app.termMonths} mos</td>
        <td class="text-xs text-slate-600">${app.city || 'Addis Ababa'}</td>
        <td>${statusBadge}</td>
        <td>
          <button class="action-btn-sm staff-view-btn" data-ref="${app.refId}">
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

  getStatusBadgeHTML(status) {
    let cls = "status-pending";
    if (status === "Approved") cls = "status-approved";
    if (status === "Disbursed") cls = "status-disbursed";
    if (status === "Docs Required") cls = "status-docs";
    return `<span class="status-pill ${cls}">${status}</span>`;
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
    if (statusEl) statusEl.innerHTML = this.getStatusBadgeHTML(app.status);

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
