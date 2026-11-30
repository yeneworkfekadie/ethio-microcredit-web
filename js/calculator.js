// DIGAF Microcredit Interactive Loan Calculation & Amortization Engine
import { DIGAF_DATA } from "./data.js";
import { currentLanguage, t } from "./i18n.js";

export class LoanCalculator {
  constructor() {
    this.currentProduct = DIGAF_DATA.products[0];
    this.amount = 150000;
    this.term = 12;
    this.init();
  }

  init() {
    this.populateProductSelect();
    this.bindEvents();
    this.updateProductParameters();
    this.calculate();

    // Listen to language changes to refresh formatted currencies/labels
    document.addEventListener("languageChanged", () => {
      this.populateProductSelect();
      this.calculate();
    });
  }

  populateProductSelect() {
    const select = document.getElementById("calcProductSelect");
    if (!select) return;

    const currentVal = select.value || this.currentProduct.id;
    select.innerHTML = "";

    DIGAF_DATA.products.forEach(prod => {
      const option = document.createElement("option");
      option.value = prod.id;
      const title = currentLanguage === "am" ? prod.titleAm : prod.titleEn;
      option.textContent = `${title} (${prod.baseAnnualRate}% p.a.)`;
      if (prod.id === currentVal) option.selected = true;
      select.appendChild(option);
    });
  }

  bindEvents() {
    const productSelect = document.getElementById("calcProductSelect");
    const amountSlider = document.getElementById("calcAmountSlider");
    const amountInput = document.getElementById("calcAmountInput");
    const termSlider = document.getElementById("calcTermSlider");
    const termInput = document.getElementById("calcTermInput");
    const viewScheduleBtn = document.getElementById("calcViewScheduleBtn");
    const applyWithTermsBtn = document.getElementById("calcApplyWithTermsBtn");
    const closeScheduleModalBtn = document.getElementById("closeScheduleModalBtn");

    if (productSelect) {
      productSelect.addEventListener("change", (e) => {
        const prod = DIGAF_DATA.products.find(p => p.id === e.target.value);
        if (prod) {
          this.currentProduct = prod;
          this.updateProductParameters();
          this.calculate();
        }
      });
    }

    if (amountSlider && amountInput) {
      amountSlider.addEventListener("input", (e) => {
        this.amount = parseFloat(e.target.value);
        amountInput.value = this.formatNumber(this.amount);
        this.syncSliderVisuals();
        this.calculate();
      });

      amountInput.addEventListener("change", (e) => {
        let val = parseFloat(e.target.value.replace(/,/g, ''));
        if (isNaN(val)) val = this.currentProduct.minAmount;
        val = Math.max(this.currentProduct.minAmount, Math.min(this.currentProduct.maxAmount, val));
        this.amount = val;
        amountSlider.value = val;
        amountInput.value = this.formatNumber(val);
        this.syncSliderVisuals();
        this.calculate();
      });
    }

    document.querySelectorAll(".calc-preset-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const presetVal = parseFloat(btn.getAttribute("data-amount"));
        if (isNaN(presetVal)) return;
        const clamped = Math.max(this.currentProduct.minAmount, Math.min(this.currentProduct.maxAmount, presetVal));
        this.amount = clamped;
        if (amountSlider) amountSlider.value = clamped;
        if (amountInput) amountInput.value = this.formatNumber(clamped);
        this.syncSliderVisuals();
        this.calculate();
      });
    });

    if (termSlider && termInput) {
      termSlider.addEventListener("input", (e) => {
        this.term = parseInt(e.target.value, 10);
        termInput.value = this.term;
        this.syncSliderVisuals();
        this.calculate();
      });

      termInput.addEventListener("change", (e) => {
        let val = parseInt(e.target.value, 10);
        if (isNaN(val)) val = this.currentProduct.minTerm;
        val = Math.max(this.currentProduct.minTerm, Math.min(this.currentProduct.maxTerm, val));
        this.term = val;
        termSlider.value = val;
        termInput.value = val;
        this.syncSliderVisuals();
        this.calculate();
      });
    }

    if (viewScheduleBtn) {
      viewScheduleBtn.addEventListener("click", () => this.openScheduleModal());
    }

    if (applyWithTermsBtn) {
      applyWithTermsBtn.addEventListener("click", () => {
        if (window.appManager) {
          window.appManager.openApplicationModalWithTerms({
            productId: this.currentProduct.id,
            amount: this.amount,
            term: this.term
          });
        }
      });
    }

    if (closeScheduleModalBtn) {
      closeScheduleModalBtn.addEventListener("click", () => this.closeScheduleModal());
    }
  }

  updateProductParameters() {
    const amountSlider = document.getElementById("calcAmountSlider");
    const amountInput = document.getElementById("calcAmountInput");
    const termSlider = document.getElementById("calcTermSlider");
    const termInput = document.getElementById("calcTermInput");
    const rateDisplay = document.getElementById("calcRateDisplay");
    const minAmountLabel = document.getElementById("calcMinAmountLabel");
    const maxAmountLabel = document.getElementById("calcMaxAmountLabel");
    const minTermLabel = document.getElementById("calcMinTermLabel");
    const maxTermLabel = document.getElementById("calcMaxTermLabel");

    if (amountSlider) {
      amountSlider.min = this.currentProduct.minAmount;
      amountSlider.max = this.currentProduct.maxAmount;
      amountSlider.step = 5000;
      if (this.amount < this.currentProduct.minAmount) this.amount = this.currentProduct.minAmount;
      if (this.amount > this.currentProduct.maxAmount) this.amount = this.currentProduct.maxAmount;
      amountSlider.value = this.amount;
    }

    if (amountInput) {
      amountInput.value = this.formatNumber(this.amount);
    }

    if (termSlider) {
      termSlider.min = this.currentProduct.minTerm;
      termSlider.max = this.currentProduct.maxTerm;
      termSlider.step = 1;
      if (this.term < this.currentProduct.minTerm) this.term = this.currentProduct.minTerm;
      if (this.term > this.currentProduct.maxTerm) this.term = this.currentProduct.maxTerm;
      termSlider.value = this.term;
    }

    if (termInput) {
      termInput.value = this.term;
    }

    if (rateDisplay) {
      rateDisplay.textContent = `${this.currentProduct.baseAnnualRate.toFixed(1)}% p.a.`;
    }

    if (minAmountLabel) minAmountLabel.textContent = `ETB ${this.formatNumber(this.currentProduct.minAmount)}`;
    if (maxAmountLabel) maxAmountLabel.textContent = `ETB ${this.formatNumber(this.currentProduct.maxAmount)}`;
    if (minTermLabel) minTermLabel.textContent = `${this.currentProduct.minTerm} ${t("calcMonthsUnit")}`;
    if (maxTermLabel) maxTermLabel.textContent = `${this.currentProduct.maxTerm} ${t("calcMonthsUnit")}`;
    this.syncSliderVisuals();
  }

  syncSliderVisuals() {
    const amountSlider = document.getElementById("calcAmountSlider");
    const termSlider = document.getElementById("calcTermSlider");

    if (amountSlider) {
      const min = parseFloat(amountSlider.min) || 0;
      const max = parseFloat(amountSlider.max) || 100;
      const pct = max > min ? ((this.amount - min) / (max - min)) * 100 : 0;
      amountSlider.style.setProperty("--slider-pct", `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`);
    }

    if (termSlider) {
      const min = parseFloat(termSlider.min) || 1;
      const max = parseFloat(termSlider.max) || 36;
      const pct = max > min ? ((this.term - min) / (max - min)) * 100 : 0;
      termSlider.style.setProperty("--slider-pct", `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`);
    }

    document.querySelectorAll(".calc-preset-btn").forEach(btn => {
      const val = parseFloat(btn.getAttribute("data-amount"));
      const inRange = val >= this.currentProduct.minAmount && val <= this.currentProduct.maxAmount;
      btn.disabled = !inRange;
      btn.classList.toggle("active", inRange && Math.round(this.amount) === Math.round(val));
    });
  }

  calculate() {
    const P = this.amount;
    const annualRate = this.currentProduct.baseAnnualRate / 100;
    const r = annualRate / 12; // monthly rate
    const n = this.term;

    let monthlyPayment = 0;
    if (r === 0) {
      monthlyPayment = P / n;
    } else {
      // Amortization formula: P * (r * (1 + r)^n) / ((1 + r)^n - 1)
      monthlyPayment = P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    }

    const totalRepayment = monthlyPayment * n;
    const totalInterest = totalRepayment - P;
    const processingFee = P * (this.currentProduct.processingFeeRate / 100);

    // Update UI elements
    const monthlyDisplay = document.getElementById("calcMonthlyResult");
    const totalRepayableDisplay = document.getElementById("calcTotalRepayableResult");
    const totalInterestDisplay = document.getElementById("calcTotalInterestResult");
    const processingFeeDisplay = document.getElementById("calcProcessingFeeResult");

    const curr = t("calcCurrency");

    if (monthlyDisplay) monthlyDisplay.textContent = `${curr} ${this.formatNumber(Math.round(monthlyPayment))}`;
    if (totalRepayableDisplay) totalRepayableDisplay.textContent = `${curr} ${this.formatNumber(Math.round(totalRepayment))}`;
    if (totalInterestDisplay) totalInterestDisplay.textContent = `${curr} ${this.formatNumber(Math.round(totalInterest))}`;
    if (processingFeeDisplay) processingFeeDisplay.textContent = `${curr} ${this.formatNumber(Math.round(processingFee))} (${this.currentProduct.processingFeeRate}%)`;
  }

  generateAmortizationSchedule() {
    const P = this.amount;
    const annualRate = this.currentProduct.baseAnnualRate / 100;
    const r = annualRate / 12;
    const n = this.term;
    const monthlyPayment = P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

    const schedule = [];
    let balance = P;

    for (let month = 1; month <= n; month++) {
      const interestForMonth = balance * r;
      let principalForMonth = monthlyPayment - interestForMonth;
      
      // Last month adjustment to clear precision discrepancy
      if (month === n || balance - principalForMonth < 0) {
        principalForMonth = balance;
        balance = 0;
      } else {
        balance -= principalForMonth;
      }

      schedule.push({
        month,
        payment: Math.round(monthlyPayment),
        principal: Math.round(principalForMonth),
        interest: Math.round(interestForMonth),
        balance: Math.max(0, Math.round(balance))
      });
    }

    return schedule;
  }

  openScheduleModal() {
    const modal = document.getElementById("scheduleModal");
    const tbody = document.getElementById("scheduleTableBody");
    const scheduleSummary = document.getElementById("scheduleSummaryText");
    if (!modal || !tbody) return;

    const curr = t("calcCurrency");
    const prodName = currentLanguage === "am" ? this.currentProduct.titleAm : this.currentProduct.titleEn;
    
    if (scheduleSummary) {
      scheduleSummary.innerHTML = `<strong>${prodName}</strong> | ${curr} ${this.formatNumber(this.amount)} | ${this.term} ${t("calcMonthsUnit")} @ ${this.currentProduct.baseAnnualRate}% p.a.`;
    }

    const schedule = this.generateAmortizationSchedule();
    tbody.innerHTML = "";

    schedule.forEach(row => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="font-medium text-slate-900">${row.month}</td>
        <td>${curr} ${this.formatNumber(row.payment)}</td>
        <td class="text-emerald-700 font-medium">${curr} ${this.formatNumber(row.principal)}</td>
        <td class="text-amber-700">${curr} ${this.formatNumber(row.interest)}</td>
        <td class="font-semibold text-slate-800">${curr} ${this.formatNumber(row.balance)}</td>
      `;
      tbody.appendChild(tr);
    });

    modal.classList.add("active");
    document.body.classList.add("modal-open");
  }

  closeScheduleModal() {
    const modal = document.getElementById("scheduleModal");
    if (modal) {
      modal.classList.remove("active");
      document.body.classList.remove("modal-open");
    }
  }

  formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
  }
}
