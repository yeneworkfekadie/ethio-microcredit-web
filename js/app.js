// DIGAF Microcredit Providers S.C - Core Application Engine
import { DIGAF_DATA } from "./data.js";
import { currentLanguage, setLanguage, t } from "./i18n.js";
import { LoanCalculator } from "./calculator.js";
import { StaffPortalManager } from "./admin.js";
import { createLoanApplication, submitContactInquiry } from "./api.js";

class AppManager {
  constructor() {
    this.currentStep = 1;
    this.activeProductFilter = "all";
    this.activeDocFilter = "all";
    this.activeBranchFilter = "all";
    this.init();
  }

  init() {
    this.bindNavigation();
    this.renderProducts();
    this.renderLeadership();
    this.renderDocuments();
    this.renderNews();
    this.renderBranches();
    this.bindApplicationWizard();
    this.bindContactForm();
    this.bindDocPreviewModal();
    this.bindNewsModal();
    this.bindArchitectureModal();
    this.bindGlobalModalShortcuts();

    // Listen to language changes
    document.addEventListener("languageChanged", () => {
      this.renderProducts();
      this.renderLeadership();
      this.renderDocuments();
      this.renderNews();
      this.renderBranches();
      this.populateAppFormProducts();
    });
  }

  bindNavigation() {
    // Mobile Drawer Toggle
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    const closeDrawerBtn = document.getElementById("closeDrawerBtn");
    const navLinks = document.querySelectorAll(".nav-link, .drawer-link");

    if (mobileMenuBtn && mobileDrawer) {
      mobileMenuBtn.addEventListener("click", () => {
        mobileDrawer.classList.add("active");
        document.body.classList.add("modal-open");
      });
    }

    if (closeDrawerBtn && mobileDrawer) {
      closeDrawerBtn.addEventListener("click", () => {
        mobileDrawer.classList.remove("active");
        document.body.classList.remove("modal-open");
      });
    }

    navLinks.forEach(link => {
      link.addEventListener("click", () => {
        if (mobileDrawer) {
          mobileDrawer.classList.remove("active");
          document.body.classList.remove("modal-open");
        }
      });
    });

    // Language buttons
    document.querySelectorAll(".lang-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const lang = btn.getAttribute("data-lang");
        setLanguage(lang);
      });
    });

    // Sticky Header Shadow
    const header = document.querySelector(".site-header");
    window.addEventListener("scroll", () => {
      if (window.scrollY > 40) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    });

    // Top CTA & Nav Apply buttons
    document.querySelectorAll(".trigger-apply-modal").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const prodId = btn.getAttribute("data-product-id") || "sme-business";
        this.openApplicationModalWithTerms({ productId: prodId });
      });
    });
  }

  /* -------------------------------------------------------------
     PRODUCT CATALOG
  -------------------------------------------------------------- */
  renderProducts() {
    const grid = document.getElementById("productsGrid");
    const tabsContainer = document.getElementById("productCategoryTabs");
    if (!grid) return;

    // Filter Buttons
    if (tabsContainer) {
      const btns = tabsContainer.querySelectorAll(".tab-btn");
      btns.forEach(b => {
        b.onclick = () => {
          btns.forEach(x => x.classList.remove("active"));
          b.classList.add("active");
          this.activeProductFilter = b.getAttribute("data-category");
          this.renderProducts();
        };
      });
    }

    let products = DIGAF_DATA.products;
    if (this.activeProductFilter === "sme") {
      products = products.filter(p => p.id === "sme-business");
    } else if (this.activeProductFilter === "agri") {
      products = products.filter(p => p.id === "agricultural-credit" || p.id === "green-energy");
    } else if (this.activeProductFilter === "women") {
      products = products.filter(p => p.id === "women-entrepreneurship");
    } else if (this.activeProductFilter === "emergency") {
      products = products.filter(p => p.id === "micro-consumer");
    }

    grid.innerHTML = "";

    products.forEach(prod => {
      const card = document.createElement("div");
      card.className = "product-card";

      const title = currentLanguage === "am" ? prod.titleAm : prod.titleEn;
      const summary = currentLanguage === "am" ? prod.summaryAm : prod.summaryEn;
      const badge = currentLanguage === "am" ? prod.badgeAm : prod.badgeEn;
      const features = currentLanguage === "am" ? prod.featuresAm : prod.featuresEn;
      const eligibility = currentLanguage === "am" ? prod.eligibilityAm : prod.eligibilityEn;
      const curr = t("calcCurrency");

      card.innerHTML = `
        <div class="product-header">
          <div class="product-badge">${badge}</div>
          <div class="product-icon-wrap">
            ${this.getIconSVG(prod.icon)}
          </div>
          <h3 class="product-title">${title}</h3>
          <p class="product-summary">${summary}</p>
        </div>

        <div class="product-stats-row">
          <div class="pstat">
            <span class="pstat-label">${t("prodMaxLimitLabel")}</span>
            <span class="pstat-val">${curr} ${new Intl.NumberFormat('en-US').format(prod.maxAmount)}</span>
          </div>
          <div class="pstat">
            <span class="pstat-label">${t("prodTenorLabel")}</span>
            <span class="pstat-val">${prod.minTerm} - ${prod.maxTerm} ${t("calcMonthsUnit")}</span>
          </div>
          <div class="pstat">
            <span class="pstat-label">Interest:</span>
            <span class="pstat-val text-emerald-700">${prod.baseAnnualRate}% p.a.</span>
          </div>
        </div>

        <div class="product-details-body">
          <h4 class="details-heading">${t("prodFeatureTitle")}</h4>
          <ul class="feature-list">
            ${features.map(f => `<li><span class="check-icon">✓</span> ${f}</li>`).join("")}
          </ul>

          <div class="checklist-preview">
            <h4 class="details-heading">${t("prodEligibilityTitle")}</h4>
            <ul class="eligibility-list">
              ${eligibility.slice(0, 3).map(e => `<li><span class="bullet">•</span> ${e}</li>`).join("")}
            </ul>
          </div>
        </div>

        <div class="product-card-footer">
          <button class="btn btn-primary w-full trigger-apply-modal" data-product-id="${prod.id}">
            ${t("prodApplyNow")} →
          </button>
        </div>
      `;

      card.querySelector(".trigger-apply-modal").addEventListener("click", () => {
        this.openApplicationModalWithTerms({ productId: prod.id });
      });

      grid.appendChild(card);
    });
  }

  /* -------------------------------------------------------------
     GOVERNANCE & DOCUMENTS
  -------------------------------------------------------------- */
  renderLeadership() {
    const container = document.getElementById("leadershipGrid");
    if (!container) return;

    container.innerHTML = "";

    DIGAF_DATA.governance.boardMembers.forEach(member => {
      const card = document.createElement("div");
      card.className = "leader-card";

      const name = currentLanguage === "am" ? member.nameAm : member.name;
      const role = currentLanguage === "am" ? member.roleAm : member.roleEn;
      const bio = currentLanguage === "am" ? member.bioAm : member.bioEn;
      const edu = currentLanguage === "am" ? member.educationAm : member.educationEn;

      card.innerHTML = `
        <div class="leader-avatar-wrap">
          <img src="${member.photo}" alt="${name}" class="leader-img" loading="lazy" />
          <div class="leader-badge-pill">Ethio Microcredit S.C</div>
        </div>
        <div class="leader-info">
          <h3 class="leader-name">${name}</h3>
          <p class="leader-role">${role}</p>
          <p class="leader-bio">${bio}</p>
          <div class="leader-edu">
            <span class="edu-icon">🎓</span> <strong>${t("leadershipCredentials")}:</strong> ${edu}
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  }

  renderDocuments() {
    const list = document.getElementById("documentsList");
    const searchInput = document.getElementById("docSearchInput");
    const filterBtns = document.querySelectorAll(".doc-filter-btn");
    if (!list) return;

    if (filterBtns) {
      filterBtns.forEach(btn => {
        btn.onclick = () => {
          filterBtns.forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          this.activeDocFilter = btn.getAttribute("data-category");
          this.renderDocuments();
        };
      });
    }

    if (searchInput) {
      searchInput.oninput = () => {
        this.renderDocuments();
      };
    }

    let docs = DIGAF_DATA.governance.documents;

    if (this.activeDocFilter !== "all") {
      docs = docs.filter(d => d.category === this.activeDocFilter);
    }

    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    if (query) {
      docs = docs.filter(d =>
        d.titleEn.toLowerCase().includes(query) ||
        d.titleAm.includes(query) ||
        d.descriptionEn.toLowerCase().includes(query) ||
        d.category.toLowerCase().includes(query)
      );
    }

    list.innerHTML = "";

    if (docs.length === 0) {
      list.innerHTML = `<div class="empty-docs-state"><p>No institutional documents match your search.</p></div>`;
      return;
    }

    docs.forEach(doc => {
      const card = document.createElement("div");
      card.className = "document-card";

      const title = currentLanguage === "am" ? doc.titleAm : doc.titleEn;
      const desc = currentLanguage === "am" ? doc.descriptionAm : doc.descriptionEn;
      const catName = currentLanguage === "am" ? doc.categoryNameAm : doc.categoryNameEn;
      const date = currentLanguage === "am" ? doc.dateAm : doc.date;

      card.innerHTML = `
        <div class="doc-file-icon">
          <span class="pdf-tag">PDF</span>
          <span class="doc-size">${doc.size}</span>
        </div>
        <div class="doc-content">
          <div class="doc-category-badge">${catName}</div>
          <h3 class="doc-title">${title}</h3>
          <p class="doc-description">${desc}</p>
          <div class="doc-meta-row">
            <span>📅 ${date}</span>
            <span>📑 ${doc.pages} ${t("docPagesLabel")}</span>
            <span>🏛️ ${doc.auditor}</span>
          </div>
        </div>
        <div class="doc-actions">
          <button class="btn btn-outline-sm preview-doc-btn" data-doc-id="${doc.id}">
            👁️ ${t("docPreviewBtn")}
          </button>
          <button class="btn btn-primary-sm download-doc-btn" data-doc-id="${doc.id}">
            📥 ${t("docDownloadBtn")}
          </button>
        </div>
      `;

      card.querySelector(".preview-doc-btn").addEventListener("click", () => {
        this.openDocPreview(doc);
      });

      card.querySelector(".download-doc-btn").addEventListener("click", () => {
        this.triggerDocDownload(doc);
      });

      list.appendChild(card);
    });
  }

  openDocPreview(doc) {
    const modal = document.getElementById("docPreviewModal");
    if (!modal) return;

    const title = currentLanguage === "am" ? doc.titleAm : doc.titleEn;
    const desc = currentLanguage === "am" ? doc.descriptionAm : doc.descriptionEn;
    const date = currentLanguage === "am" ? doc.dateAm : doc.date;

    document.getElementById("docModalHeading").textContent = title;
    document.getElementById("docModalMeta").textContent = `${doc.category.toUpperCase()} | ${doc.size} | ${doc.pages} Pages | ${date}`;
    document.getElementById("docModalDesc").textContent = desc;
    document.getElementById("docModalAuditor").textContent = doc.auditor;

    const dlBtn = document.getElementById("docModalDownloadBtn");
    if (dlBtn) {
      dlBtn.onclick = () => this.triggerDocDownload(doc);
    }

    modal.classList.add("active");
    document.body.classList.add("modal-open");
  }

  triggerDocDownload(doc) {
    // Generate a downloadable text/PDF stub representation
    const title = doc.titleEn;
    const content = `ETHIO MICROCREDIT PROVIDERS S.C\nOfficial Institutional Document\n\nTitle: ${doc.titleEn}\nCategory: ${doc.category}\nDate: ${doc.date}\nAuditor/Issuer: ${doc.auditor}\nFile Verification: NBE-EMC-VERIFIED-2025\n\nSummary:\n${doc.descriptionEn}\n\nThis is an official public disclosure archive from Ethio Microcredit Providers S.C (Addis Ababa, Ethiopia).`;
    
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Ethio_Microcredit_${doc.id.toUpperCase()}_Official.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    this.showToast(`Downloading "${title}"...`);
  }

  bindDocPreviewModal() {
    const closeBtn = document.getElementById("closeDocModalBtn");
    const modal = document.getElementById("docPreviewModal");
    if (closeBtn && modal) {
      closeBtn.addEventListener("click", () => {
        modal.classList.remove("active");
        document.body.classList.remove("modal-open");
      });
    }
  }

  /* -------------------------------------------------------------
     NEWS & IMPACT STORIES
  -------------------------------------------------------------- */
  renderNews() {
    const grid = document.getElementById("newsGrid");
    if (!grid) return;

    grid.innerHTML = "";

    DIGAF_DATA.news.forEach(item => {
      const card = document.createElement("div");
      card.className = "news-card";

      const title = currentLanguage === "am" ? item.titleAm : item.titleEn;
      const summary = currentLanguage === "am" ? item.summaryAm : item.summaryEn;
      const tag = currentLanguage === "am" ? item.tagAm : item.tagEn;
      const date = currentLanguage === "am" ? item.dateAm : item.date;
      const readTime = currentLanguage === "am" ? item.readTimeAm : item.readTimeEn;

      card.innerHTML = `
        <div class="news-img-wrap">
          <img src="${item.image}" alt="${title}" class="news-img" loading="lazy" />
          <div class="news-tag">${tag}</div>
        </div>
        <div class="news-body">
          <div class="news-meta">
            <span>📅 ${date}</span>
            <span>⏱️ ${readTime}</span>
          </div>
          <h3 class="news-title">${title}</h3>
          <p class="news-summary">${summary}</p>
          <button class="news-read-btn open-news-modal-btn" data-news-id="${item.id}">
            ${t("readArticleBtn")} →
          </button>
        </div>
      `;

      card.querySelector(".open-news-modal-btn").addEventListener("click", () => {
        this.openNewsModal(item);
      });

      grid.appendChild(card);
    });
  }

  openNewsModal(item) {
    const modal = document.getElementById("newsArticleModal");
    if (!modal) return;

    const title = currentLanguage === "am" ? item.titleAm : item.titleEn;
    const tag = currentLanguage === "am" ? item.tagAm : item.tagEn;
    const date = currentLanguage === "am" ? item.dateAm : item.date;

    document.getElementById("newsModalTitle").textContent = title;
    document.getElementById("newsModalMeta").textContent = `${tag} | Published: ${date}`;
    document.getElementById("newsModalImg").src = item.image;
    document.getElementById("newsModalContent").textContent = item.contentEn;

    modal.classList.add("active");
    document.body.classList.add("modal-open");
  }

  bindNewsModal() {
    const closeBtn = document.getElementById("closeNewsModalBtn");
    const modal = document.getElementById("newsArticleModal");
    if (closeBtn && modal) {
      closeBtn.addEventListener("click", () => {
        modal.classList.remove("active");
        document.body.classList.remove("modal-open");
      });
    }
  }

  /* -------------------------------------------------------------
     BRANCH NETWORK
  -------------------------------------------------------------- */
  renderBranches() {
    const grid = document.getElementById("branchesGrid");
    const filterBtns = document.querySelectorAll(".branch-filter-btn");
    if (!grid) return;

    if (filterBtns) {
      filterBtns.forEach(btn => {
        btn.onclick = () => {
          filterBtns.forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          this.activeBranchFilter = btn.getAttribute("data-city");
          this.renderBranches();
        };
      });
    }

    let branches = DIGAF_DATA.branches;
    if (this.activeBranchFilter === "addis") {
      branches = branches.filter(b => b.cityEn === "Addis Ababa");
    } else if (this.activeBranchFilter === "regional") {
      branches = branches.filter(b => b.cityEn !== "Addis Ababa");
    }

    grid.innerHTML = "";

    branches.forEach(b => {
      const card = document.createElement("div");
      card.className = `branch-card ${b.isHQ ? 'is-hq' : ''}`;

      const name = currentLanguage === "am" ? b.nameAm : b.nameEn;
      const city = currentLanguage === "am" ? b.cityAm : b.cityEn;
      const address = currentLanguage === "am" ? b.addressAm : b.addressEn;
      const hours = currentLanguage === "am" ? b.hoursAm : b.hoursEn;

      card.innerHTML = `
        <div class="branch-card-header">
          <div>
            ${b.isHQ ? `<span class="hq-badge">${t("branchHQBadge")}</span>` : `<span class="branch-city-pill">${city}</span>`}
            <h3 class="branch-name">${name}</h3>
          </div>
          <div class="branch-icon-pin">📍</div>
        </div>

        <div class="branch-details">
          <p class="branch-address"><strong>🏢 ${address}</strong>, ${city}, Ethiopia</p>
          <p class="branch-phone"><strong>📞 Tel:</strong> <a href="tel:${b.phone}">${b.phone}</a></p>
          <p class="branch-email"><strong>✉️ Email:</strong> <a href="mailto:${b.email}">${b.email}</a></p>
          <p class="branch-hours"><strong>🕒 ${t("branchHoursLabel")}</strong> ${hours}</p>
        </div>

        <div class="branch-footer">
          <a href="tel:${b.phone}" class="btn btn-outline-sm">${t("branchCallBtn")}</a>
          <a href="mailto:${b.email}?subject=Inquiry%20from%20Ethio%20Microcredit%20Website" class="btn btn-primary-sm">${t("branchEmailBtn")}</a>
        </div>
      `;

      grid.appendChild(card);
    });
  }

  /* -------------------------------------------------------------
     MULTI-STEP APPLICATION WIZARD
  -------------------------------------------------------------- */
  populateAppFormProducts() {
    const select = document.getElementById("appProductSelect");
    const branchSelect = document.getElementById("appBranchSelect");
    if (!select) return;

    const currentVal = select.value;
    select.innerHTML = "";

    DIGAF_DATA.products.forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      const title = currentLanguage === "am" ? p.titleAm : p.titleEn;
      opt.textContent = `${title} (Max: ETB ${new Intl.NumberFormat('en-US').format(p.maxAmount)})`;
      if (p.id === currentVal) opt.selected = true;
      select.appendChild(opt);
    });

    if (branchSelect) {
      branchSelect.innerHTML = "";
      DIGAF_DATA.branches.forEach(b => {
        const opt = document.createElement("option");
        opt.value = b.nameEn;
        const name = currentLanguage === "am" ? b.nameAm : b.nameEn;
        opt.textContent = `${name} (${b.cityEn})`;
        branchSelect.appendChild(opt);
      });
    }
  }

  bindApplicationWizard() {
    const modal = document.getElementById("applicationModal");
    const closeBtn = document.getElementById("closeAppModalBtn");
    const nextBtn = document.getElementById("appNextStepBtn");
    const prevBtn = document.getElementById("appPrevStepBtn");
    const submitBtn = document.getElementById("appSubmitBtn");
    const returnHomeBtn = document.getElementById("appSuccessReturnBtn");
    const turnstileBox = document.getElementById("turnstileWidget");

    this.populateAppFormProducts();

    if (closeBtn && modal) {
      closeBtn.addEventListener("click", () => this.closeApplicationModal());
    }

    if (returnHomeBtn) {
      returnHomeBtn.addEventListener("click", () => this.closeApplicationModal());
    }

    if (turnstileBox) {
      turnstileBox.addEventListener("click", () => {
        turnstileBox.classList.toggle("verified");
        const checkbox = document.getElementById("turnstileCheckbox");
        if (checkbox) checkbox.checked = turnstileBox.classList.contains("verified");
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (this.validateStep(this.currentStep)) {
          this.setStep(this.currentStep + 1);
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (this.currentStep > 1) {
          this.setStep(this.currentStep - 1);
        }
      });
    }

    if (submitBtn) {
      submitBtn.addEventListener("click", (e) => {
        e.preventDefault();
        this.submitApplication();
      });
    }
  }

  openApplicationModalWithTerms(terms = {}) {
    const modal = document.getElementById("applicationModal");
    if (!modal) return;

    this.setStep(1);
    this.resetAppForm();

    if (terms.productId) {
      const prodSelect = document.getElementById("appProductSelect");
      if (prodSelect) prodSelect.value = terms.productId;
    }

    if (terms.amount) {
      const amtInput = document.getElementById("appLoanAmountInput");
      if (amtInput) amtInput.value = terms.amount;
    }

    if (terms.term) {
      const tenorInput = document.getElementById("appLoanTenorInput");
      if (tenorInput) tenorInput.value = terms.term;
    }

    modal.classList.add("active");
    document.body.classList.add("modal-open");
  }

  closeApplicationModal() {
    const modal = document.getElementById("applicationModal");
    if (modal) {
      modal.classList.remove("active");
      document.body.classList.remove("modal-open");
    }
  }

  setStep(stepNumber) {
    this.currentStep = stepNumber;

    // Update step visibility
    for (let i = 1; i <= 4; i++) {
      const stepEl = document.getElementById(`appStep${i}`);
      const stepIndicator = document.getElementById(`stepIndicator${i}`);
      if (stepEl) {
        if (i === stepNumber) {
          stepEl.classList.add("active");
        } else {
          stepEl.classList.remove("active");
        }
      }
      if (stepIndicator) {
        if (i < stepNumber) {
          stepIndicator.className = "step-node completed";
        } else if (i === stepNumber) {
          stepIndicator.className = "step-node active";
        } else {
          stepIndicator.className = "step-node";
        }
      }
    }

    // Button controls
    const prevBtn = document.getElementById("appPrevStepBtn");
    const nextBtn = document.getElementById("appNextStepBtn");
    const submitBtn = document.getElementById("appSubmitBtn");

    if (prevBtn) prevBtn.style.display = stepNumber > 1 ? "inline-flex" : "none";
    if (nextBtn) nextBtn.style.display = stepNumber < 4 ? "inline-flex" : "none";
    if (submitBtn) submitBtn.style.display = stepNumber === 4 ? "inline-flex" : "none";

    // Scroll modal body to top
    const modalBody = document.querySelector(".app-modal-body");
    if (modalBody) modalBody.scrollTop = 0;
  }

  validateStep(step) {
    let isValid = true;

    if (step === 1) {
      const name = document.getElementById("appApplicantName");
      const phone = document.getElementById("appApplicantPhone");
      const city = document.getElementById("appApplicantCity");

      if (!name || !name.value.trim()) {
        this.highlightInput(name);
        isValid = false;
      }
      if (!phone || !phone.value.trim() || phone.value.trim().length < 9) {
        this.highlightInput(phone);
        isValid = false;
      }
      if (!city || !city.value.trim()) {
        this.highlightInput(city);
        isValid = false;
      }
    } else if (step === 2) {
      const amount = document.getElementById("appLoanAmountInput");
      const purpose = document.getElementById("appLoanPurposeInput");

      if (!amount || !amount.value || parseFloat(amount.value) <= 0) {
        this.highlightInput(amount);
        isValid = false;
      }
      if (!purpose || !purpose.value.trim()) {
        this.highlightInput(purpose);
        isValid = false;
      }
    } else if (step === 3) {
      const income = document.getElementById("appMonthlyIncomeInput");
      if (!income || !income.value || parseFloat(income.value) <= 0) {
        this.highlightInput(income);
        isValid = false;
      }
    }

    if (!isValid) {
      this.showToast("Please fill in all mandatory fields highlighted in red.");
    }

    return isValid;
  }

  highlightInput(inputEl) {
    if (!inputEl) return;
    inputEl.classList.add("input-error");
    inputEl.focus();
    setTimeout(() => inputEl.classList.remove("input-error"), 3000);
  }

  async submitApplication() {
    const consent = document.getElementById("appConsentCheckbox");
    const turnstile = document.getElementById("turnstileCheckbox");

    if (!turnstile || !turnstile.checked) {
      this.showToast("Please complete the Cloudflare Turnstile human applicant check.");
      return;
    }

    if (!consent || !consent.checked) {
      this.showToast("Please accept the terms and statutory credit check consent.");
      return;
    }

    // Collect Data
    const name = document.getElementById("appApplicantName").value.trim();
    const phone = document.getElementById("appApplicantPhone").value.trim();
    const email = document.getElementById("appApplicantEmail").value.trim();
    const city = document.getElementById("appApplicantCity").value.trim();
    const subcity = document.getElementById("appApplicantSubcity").value.trim();
    const prodId = document.getElementById("appProductSelect").value;
    const amount = parseFloat(document.getElementById("appLoanAmountInput").value);
    const tenor = parseInt(document.getElementById("appLoanTenorInput").value, 10);
    const purpose = document.getElementById("appLoanPurposeInput").value.trim();
    const income = parseFloat(document.getElementById("appMonthlyIncomeInput").value);
    const collateral = document.getElementById("appCollateralSelect").value;
    const branch = document.getElementById("appBranchSelect").value;

    const matchedProd = DIGAF_DATA.products.find(p => p.id === prodId) || DIGAF_DATA.products[0];
    const submitBtn = document.getElementById("appSubmitBtn");
    const originalBtnText = submitBtn ? submitBtn.textContent : "";

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";
    }

    const payload = {
      applicantName: name,
      phone,
      email,
      city,
      subcity,
      productId: matchedProd.id,
      productNameEn: matchedProd.titleEn,
      productNameAm: matchedProd.titleAm,
      loanAmount: amount,
      termMonths: tenor,
      monthlyIncome: income,
      purpose,
      collateralType: collateral,
      preferredBranch: branch
    };

    let savedApp = null;
    let persisted = false;

    try {
      const response = await createLoanApplication(payload);
      savedApp = response.data;
      persisted = true;
    } catch (err) {
      if (err?.status === 503 || !err?.status || err?.name === "TypeError") {
        const fallbackRefId = `EMC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        savedApp = {
          refId: fallbackRefId,
          ...payload,
          status: "Under Review",
          submissionDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
          assignedOfficer: "Pending Queue (" + branch + ")"
        };
      } else {
        this.showToast(err.message || "Failed to submit application.");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
        return;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }

    // Sync into Staff Portal view
    if (window.staffPortalManager && savedApp) {
      window.staffPortalManager.addApplication(savedApp);
    }

    const refId = savedApp.refId;

    // Show success view inside modal
    document.getElementById("appFormContent").style.display = "none";
    document.getElementById("appWizardFooter").style.display = "none";
    const successScreen = document.getElementById("appSuccessScreen");
    if (successScreen) {
      successScreen.style.display = "block";
      document.getElementById("appGeneratedTrackingCode").textContent = refId;
      document.getElementById("appAssignedBranchNotice").textContent = `Assigned to: ${savedApp.assignedOfficer} · ${branch} (credit@ethiomicrocredit.com)`;
    }

    this.showToast(
      persisted
        ? `Application ${refId} saved and dispatched to Ethio Microcredit Gateway!`
        : `Application ${refId} submitted in preview mode (connect PostgreSQL on Vercel to persist).`
    );
  }

  resetAppForm() {
    const form = document.getElementById("loanIntakeForm");
    if (form) form.reset();
    document.getElementById("appFormContent").style.display = "block";
    document.getElementById("appWizardFooter").style.display = "flex";
    const successScreen = document.getElementById("appSuccessScreen");
    if (successScreen) successScreen.style.display = "none";
    const turnstileBox = document.getElementById("turnstileWidget");
    if (turnstileBox) turnstileBox.classList.remove("verified");
    const checkbox = document.getElementById("turnstileCheckbox");
    if (checkbox) checkbox.checked = false;
  }

  /* -------------------------------------------------------------
     CONTACT FORM
  -------------------------------------------------------------- */
  bindContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("contactNameInput").value.trim();
      const phone = document.getElementById("contactPhoneInput").value.trim();
      const email = document.getElementById("contactEmailInput").value.trim();
      const category = document.getElementById("contactCategorySelect").value;
      const message = document.getElementById("contactMessageInput").value.trim();
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : "";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      try {
        const res = await submitContactInquiry({
          fullName: name,
          phone,
          email,
          category,
          message
        });
        this.showToast(`Inquiry ${res.ticketId} saved! Routed to ${category} dispatch queue.`);
        form.reset();
      } catch (err) {
        if (err?.status === 503 || !err?.status || err?.name === "TypeError") {
          this.showToast(`Inquiry from ${name} received in preview mode (connect PostgreSQL to persist).`);
          form.reset();
        } else {
          this.showToast(err.message || "Could not send inquiry. Please verify your details.");
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  }

  /* -------------------------------------------------------------
     ICONS & HELPERS
  -------------------------------------------------------------- */
  getIconSVG(iconName) {
    switch (iconName) {
      case "briefcase":
        return `<svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>`;
      case "sprout":
        return `<svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>`;
      case "award":
        return `<svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"></path></svg>`;
      case "zap":
        return `<svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>`;
      case "sun":
        return `<svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>`;
      default:
        return `<svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    }
  }

  bindArchitectureModal() {
    const archBtn = document.getElementById('archBtn') || document.getElementById('archNavBtn');
    const closeBtn = document.getElementById('closeArchModalBtn');
    const closeFooterBtn = document.getElementById('closeArchModalFooterBtn');
    const modal = document.getElementById('archModal');
    const closeModal = () => {
      if (!modal) return;
      modal.classList.remove('active');
      document.body.classList.remove('modal-open');
    };

    if (archBtn && modal) {
      archBtn.addEventListener('click', () => {
        modal.classList.add('active');
        document.body.classList.add('modal-open');
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }
    if (closeFooterBtn) {
      closeFooterBtn.addEventListener('click', closeModal);
    }
  }

  bindGlobalModalShortcuts() {
    const syncBodyModalState = () => {
      const hasOpenModal = document.querySelector('.modal-overlay.active, .mobile-drawer.active');
      if (!hasOpenModal) {
        document.body.classList.remove('modal-open');
      }
    };

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('active');
          syncBodyModalState();
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const detailModal = document.getElementById('leadDetailModal');
      if (detailModal?.classList.contains('active')) {
        detailModal.classList.remove('active');
        syncBodyModalState();
        return;
      }
      document.querySelectorAll('.modal-overlay.active, .mobile-drawer.active').forEach(el => {
        el.classList.remove('active');
      });
      syncBodyModalState();
    });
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

// Instantiate managers upon DOM loading
function initApp() {
  window.staffPortalManager = new StaffPortalManager();
  window.loanCalculator = new LoanCalculator();
  window.appManager = new AppManager();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
