// DIGAF Microcredit - Staff Credit Portal & Inbound Lead Management System
import { DIGAF_DATA } from "./data.js";
import { currentLanguage } from "./i18n.js";
import {
  createStaffUser,
  fetchLoanApplications,
  fetchStaffSession,
  fetchStaffUsers,
  loginStaff,
  logoutStaff,
  patchLoanApplicationStatus,
  setupInitialAdmin,
} from "./api.js";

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
    this.applications = [];
    this.activeFilter = "all";
    this.searchQuery = "";
    this.selectedApp = null;
    this.isLiveDb = false;
    this.previewMode = false;
    this.currentUser = null;
    this.needsSetup = false;
    this.authConfigured = true;
    this.init();
  }

  init() {
    this.bindEvents();
    this.checkSession({ silent: true });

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
    } else if (state === "locked") {
      badge.style.background = "#e2e8f0";
      badge.style.color = "#334155";
    } else {
      badge.style.background = "#fef3c7";
      badge.style.color = "#92400e";
    }
  }

  renderPortalView() {
    const authPanel = document.getElementById("staffAuthPanel");
    const dashboardPanel = document.getElementById("staffDashboardPanel");
    const loginForm = document.getElementById("staffLoginForm");
    const setupForm = document.getElementById("staffSetupForm");
    const authHeading = document.getElementById("staffAuthHeading");
    const authSubheading = document.getElementById("staffAuthSubheading");
    const authAlert = document.getElementById("staffAuthAlert");
    const sessionBar = document.getElementById("staffSessionBar");
    const userIdentity = document.getElementById("staffUserIdentity");
    const userBranch = document.getElementById("staffUserBranch");
    const addUserToggleBtn = document.getElementById("staffAddUserToggleBtn");
    const logoutBtn = document.getElementById("staffLogoutBtn");
    const createUserCard = document.getElementById("staffCreateUserCard");

    if (this.previewMode) {
      if (authPanel) authPanel.style.display = "none";
      if (dashboardPanel) dashboardPanel.style.display = "block";
      if (sessionBar) sessionBar.style.display = "flex";
      if (userIdentity) userIdentity.textContent = "Preview Mode (Sample Records)";
      if (userBranch) userBranch.textContent = "Offline demonstration mode — changes apply to this session only";
      if (addUserToggleBtn) addUserToggleBtn.style.display = "none";
      if (logoutBtn) logoutBtn.style.display = "none";
      if (createUserCard) createUserCard.style.display = "none";
      this.renderStats();
      this.renderTable();
      return;
    }

    if (!this.currentUser) {
      if (authPanel) authPanel.style.display = "block";
      if (dashboardPanel) dashboardPanel.style.display = "none";
      if (createUserCard) createUserCard.style.display = "none";

      if (authAlert) {
        if (this.connectionError) {
          authAlert.style.display = "block";
          authAlert.textContent = this.connectionError;
        } else if (!this.authConfigured) {
          authAlert.style.display = "block";
          authAlert.textContent = "Staff authentication is temporarily unavailable. Please contact your system administrator.";
        } else {
          authAlert.style.display = "none";
        }
      }

      if (this.needsSetup) {
        if (authHeading) authHeading.textContent = "Initial Administrator Setup";
        if (authSubheading) authSubheading.textContent = "No staff accounts exist yet. Create the first Administrator account to secure the Credit Operations Portal.";
        if (loginForm) loginForm.style.display = "none";
        if (setupForm) setupForm.style.display = "flex";
      } else {
        if (authHeading) authHeading.textContent = "Staff Portal Sign In";
        if (authSubheading) authSubheading.textContent = "Authorized Ethio Microcredit personnel only. Protected by encrypted sessions & NBE audit logging.";
        if (loginForm) loginForm.style.display = "flex";
        if (setupForm) setupForm.style.display = "none";
      }
      return;
    }

    if (authPanel) authPanel.style.display = "none";
    if (dashboardPanel) dashboardPanel.style.display = "block";
    if (sessionBar) sessionBar.style.display = "flex";
    if (logoutBtn) logoutBtn.style.display = "inline-flex";
    if (userIdentity) {
      userIdentity.textContent = `${this.currentUser.fullName} · ${this.currentUser.role}`;
    }
    if (userBranch) {
      userBranch.textContent = `(${this.currentUser.branch})`;
    }
    if (addUserToggleBtn) {
      addUserToggleBtn.style.display =
        this.currentUser.role === "Administrator" ? "inline-flex" : "none";
    }
    if (this.currentUser.role !== "Administrator" && createUserCard) {
      createUserCard.style.display = "none";
    }
  }

  async checkSession({ silent = false } = {}) {
    this.connectionError = "";
    this.setDbBadge("loading", "Checking Session...");
    try {
      const session = await fetchStaffSession();
      this.isLiveDb = true;
      this.previewMode = false;
      this.needsSetup = Boolean(session.needsSetup);
      this.authConfigured = session.authConfigured !== false;
      this.currentUser = session.authenticated ? session.user : null;

      if (this.currentUser) {
        this.setDbBadge("live", "Live · Authenticated");
        this.renderPortalView();
        await this.loadApplications({ silent: true });
      } else {
        this.applications = [];
        this.setDbBadge(
          "locked",
          this.needsSetup ? "Setup Required" : "Locked · Sign In Required"
        );
        this.renderPortalView();
      }
    } catch (err) {
      const isStaticOrUnconfigured =
        err?.status === 503 ||
        err?.status === 404 ||
        window.location.protocol === "file:";

      if (isStaticOrUnconfigured) {
        this.isLiveDb = false;
        this.previewMode = true;
        this.currentUser = null;
        this.applications = [...DIGAF_DATA.sampleApplications];
        this.setDbBadge("fallback", "Preview Mode");
        this.renderPortalView();
        if (!silent) {
          this.showToast("Running in offline preview mode — sample leads loaded.");
        }
      } else if (!err?.status || err?.name === "TypeError") {
        this.isLiveDb = false;
        this.previewMode = false;
        this.currentUser = null;
        this.applications = [];
        this.connectionError = "Unable to reach the server. Please check your internet connection and reopen or refresh the portal.";
        this.setDbBadge("locked", "Connection Unavailable");
        this.renderPortalView();
        if (!silent) {
          this.showToast("Unable to connect to the server — please check your connection.");
        }
      } else {
        this.setDbBadge("locked", "Session Check Failed");
        if (!silent) {
          this.showToast(err.message || "Unable to verify Staff Portal session.");
        }
      }
    }
  }

  async loadApplications({ silent = false } = {}) {
    if (this.previewMode) {
      this.renderStats();
      this.renderTable();
      return;
    }

    if (!this.currentUser) {
      this.renderPortalView();
      return;
    }

    this.setDbBadge("loading", "Syncing...");
    try {
      const records = await fetchLoanApplications();
      this.applications = records;
      this.isLiveDb = true;
      this.setDbBadge("live", "Live · Authenticated");
      this.renderStats();
      this.renderTable();
      if (!silent) {
        this.showToast(`Synced ${records.length} application record(s).`);
      }
    } catch (err) {
      if (err?.status === 401) {
        this.currentUser = null;
        this.applications = [];
        this.setDbBadge("locked", "Session Expired · Sign In");
        this.renderPortalView();
        if (!silent) {
          this.showToast("Your staff session expired. Please sign in again.");
        }
        return;
      }

      if (err?.status === 503 || err?.status === 404) {
        this.isLiveDb = false;
        this.previewMode = true;
        this.applications = [...DIGAF_DATA.sampleApplications];
        this.setDbBadge("fallback", "Preview Mode");
        this.renderPortalView();
      } else if (!silent) {
        this.setDbBadge("locked", "Sync Error");
        this.showToast(err?.message || "Unable to sync applications. Please try again.");
      }
    }
  }

  async refreshStaffCount() {
    const label = document.getElementById("staffUsersCountLabel");
    if (!label || !this.currentUser || !["Administrator", "Auditor"].includes(this.currentUser.role)) {
      return;
    }
    try {
      const users = await fetchStaffUsers();
      label.textContent = `${users.length} active staff account(s)`;
    } catch {
      label.textContent = "";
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
    const loginForm = document.getElementById("staffLoginForm");
    const setupForm = document.getElementById("staffSetupForm");
    const logoutBtn = document.getElementById("staffLogoutBtn");
    const addUserToggleBtn = document.getElementById("staffAddUserToggleBtn");
    const createUserForm = document.getElementById("staffCreateUserForm");

    if (portalBtn) {
      portalBtn.addEventListener("click", () => this.openPortal());
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => this.closePortal());
    }

    if (closeDetailBtn) {
      closeDetailBtn.addEventListener("click", () => this.closeDetailModal());
    }

    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("staffLoginEmail")?.value.trim() || "";
        const password = document.getElementById("staffLoginPassword")?.value || "";
        const btn = document.getElementById("staffLoginBtn");
        const origText = btn ? btn.textContent : "";

        if (btn) {
          btn.disabled = true;
          btn.textContent = "Signing in...";
        }

        try {
          const res = await loginStaff({ email, password });
          this.currentUser = res.user;
          this.needsSetup = false;
          const pwdInput = document.getElementById("staffLoginPassword");
          if (pwdInput) pwdInput.value = "";
          this.renderPortalView();
          await this.loadApplications({ silent: true });
          this.showToast(`Welcome back, ${res.user.fullName}.`);
        } catch (err) {
          this.showToast(err.message || "Invalid email or password.");
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = origText;
          }
        }
      });
    }

    if (setupForm) {
      setupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fullName = document.getElementById("staffSetupName")?.value.trim() || "";
        const email = document.getElementById("staffSetupEmail")?.value.trim() || "";
        const branch = document.getElementById("staffSetupBranch")?.value.trim() || "";
        const password = document.getElementById("staffSetupPassword")?.value || "";
        const btn = document.getElementById("staffSetupBtn");
        const origText = btn ? btn.textContent : "";

        if (btn) {
          btn.disabled = true;
          btn.textContent = "Creating Account...";
        }

        try {
          const res = await setupInitialAdmin({ fullName, email, branch, password });
          this.currentUser = res.user;
          this.needsSetup = false;
          const pwdInput = document.getElementById("staffSetupPassword");
          if (pwdInput) pwdInput.value = "";
          this.renderPortalView();
          await this.loadApplications({ silent: true });
          this.showToast(`Administrator account created for ${res.user.fullName}.`);
        } catch (err) {
          this.showToast(err.message || "Could not complete administrator setup.");
          await this.checkSession({ silent: true });
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = origText;
          }
        }
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        try {
          await logoutStaff();
        } catch {
          // ignore network errors on logout
        }
        this.currentUser = null;
        this.applications = [];
        this.closeDetailModal();
        await this.checkSession({ silent: true });
        this.showToast("Signed out of Staff Portal.");
      });
    }

    if (addUserToggleBtn) {
      addUserToggleBtn.addEventListener("click", () => {
        const card = document.getElementById("staffCreateUserCard");
        if (!card) return;
        const willShow = card.style.display === "none" || !card.style.display;
        card.style.display = willShow ? "block" : "none";
        if (willShow) this.refreshStaffCount();
      });
    }

    if (createUserForm) {
      createUserForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fullName = document.getElementById("newStaffName")?.value.trim() || "";
        const email = document.getElementById("newStaffEmail")?.value.trim() || "";
        const role = document.getElementById("newStaffRole")?.value || "Credit Officer";
        const branch = document.getElementById("newStaffBranch")?.value.trim() || "";
        const password = document.getElementById("newStaffPassword")?.value || "";
        const btn = document.getElementById("staffCreateUserBtn");
        const origText = btn ? btn.textContent : "";

        if (btn) {
          btn.disabled = true;
          btn.textContent = "Creating...";
        }

        try {
          const res = await createStaffUser({ fullName, email, role, branch, password });
          createUserForm.reset();
          this.refreshStaffCount();
          this.showToast(res.message || `Created ${role} account.`);
        } catch (err) {
          this.showToast(err.message || "Failed to create staff account.");
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = origText;
          }
        }
      });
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
          : `${successMessage} (Saved for this session only)`
      );
    } catch (err) {
      if (err?.status === 401) {
        this.closeDetailModal();
        this.currentUser = null;
        this.applications = [];
        this.renderPortalView();
      }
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
      this.renderPortalView();
      modal.classList.add("active");
      document.body.classList.add("modal-open");
      this.checkSession({ silent: true });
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
    if (!this.currentUser && !this.previewMode) return;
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
    if (this.previewMode) {
      const app = this.applications.find(a => a.refId === refId);
      if (app) {
        app.status = newStatus;
        app.underwriterNotes = notes;
        this.renderStats();
        this.renderTable();
      }
      return { persisted: false };
    }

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
    this.setDbBadge("live", "Live · Authenticated");
    this.renderStats();
    this.renderTable();
    return { persisted: true };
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

    const isReadOnly = this.currentUser?.role === "Auditor";
    if (statusSelect) statusSelect.disabled = isReadOnly;
    if (notesInput) notesInput.disabled = isReadOnly;

    ["staffActionRejectBtn", "staffActionApproveBtn", "staffSaveReviewBtn"].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.style.display = isReadOnly ? "none" : "inline-flex";
    });

    modal.classList.add("active");
  }

  closeDetailModal() {
    const modal = document.getElementById("leadDetailModal");
    if (modal) modal.classList.remove("active");
  }

  exportCSV() {
    if (!this.currentUser && !this.previewMode) {
      this.showToast("Please sign in to export applications.");
      return;
    }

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
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 100);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }
}
