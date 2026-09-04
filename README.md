# Ethio Microcredit Providers S.C (ኢትዮ የማይክሮክሬዲት አቅራቢዎች አ.ማ)
### Official Enterprise Web Platform & Digital Financial Services

[![License: NBE Regulated](https://img.shields.io/badge/Regulated-National%20Bank%20of%20Ethiopia-0D4A36.svg)](https://nbe.gov.et/)
[![Version](https://img.shields.io/badge/Version-1.0.0-D97706.svg)](https://github.com/yeneworkfekadie/ethio-microcredit-web)
[![Security: TLS 1.3](https://img.shields.io/badge/Security-TLS%201.3%20%7C%20Cloudflare-0F172A.svg)](#security--governance)

---

## 📌 Overview

**Ethio Microcredit Providers S.C** is a premier Ethiopian microfinance institution based in Addis Ababa (Refenti Building 2nd Floor, Bole Bulbula). The institution provides inclusive financial credit, SME expansion capital, agricultural seasonal financing, and women entrepreneurship funding across Ethiopia.

This repository hosts the official, responsive, bilingual (English & Amharic) digital portal and credit operations system.

---

## ✨ Key Features & Modules

### 1. 🧮 Interactive Loan Calculator & Amortization Engine
* **Dynamic Sliders:** Model loan amounts from **ETB 10,000 to ETB 2,000,000** and tenors from **1 to 36 months**.
* **Reducing Balance Formula:** Calculates exact monthly installments, total interest payable, and one-time administrative fees.
* **Full Amortization Schedule:** Month-by-month table of Principal, Interest, and Remaining Balance with a built-in **Print Schedule** trigger.
* **Instant Application Pre-fill:** Direct transition from calculator terms into the intake wizard.

### 2. 🌍 Bilingual Engine (🇬🇧 English ⮀ 🇪🇹 አማርኛ)
* Real-time zero-reload language switcher supporting complete localization across navigation, financial products, loan calculators, governance repositories, and application forms.

### 3. 📦 Credit Product Catalog
* **SME & Business Expansion Credit:** Working capital for retail, service, and commercial enterprises.
* **Agricultural & Rural Microcredit:** Seasonal post-harvest balloon repayments for smallholders and cooperatives.
* **Women Entrepreneurship Fund (WEF):** Concessional interest rates with peer group solidarity guarantees.
* **Micro-Consumer & Salary Advance:** 24-hour express credit for salaried employees.
* **Green Energy & Clean Tech Credit:** Subsidized financing for off-grid solar irrigation pumps and home systems.

### 4. 📑 Investor & Corporate Governance Center
* **Filterable & Searchable Repository:** Audited Financial Statements, Corporate Governance Charters, ESG & Social Impact Reports, and National Bank of Ethiopia (NBE) Directives Disclosures.
* **In-Browser Document Preview:** Executive summaries and official document downloads.
* **Executive Leadership & Board Profiles:** Backgrounds, credentials, and governance roles.

### 5. 📝 4-Step Digital Loan Application & Lead Routing
* **Step 1:** Personal & Identification details (Kebele/Sub-city in Addis Ababa or Regional Hubs).
* **Step 2:** Loan requirements & stated business purpose.
* **Step 3:** Business revenue & collateral/guarantor classification.
* **Step 4:** Cloudflare Turnstile human verification simulation and statutory NBE consent.
* **Lead Dispatch:** Generates tracking reference (EMC-2025-XXXX) and routes directly to the underwriting queue.

### 6. 🔐 Staff Credit Operations Portal (Turnkey CMS Demo)
* **Real-Time Underwriting Dashboard:** Tracks inbound loan leads, review statuses, and disbursed capital.
* **Underwriting Review Modal:** Inspect applicant profiles, approve for on-site assessment, or request supplemental documentation.
* **CSV Lead Export:** Instant export of all applicant records to .csv.

---

## 🛠️ Technology Architecture

* **Frontend:** Modern Semantic HTML5, Vanilla JavaScript (ES6+ Modules)
* **Design System & Styling:** Vanilla CSS3 (Custom Ethiopian Emerald & Warm Ochre Theme, Glassmorphism, CSS Grid, Flexbox)
* **Typography:** Google Fonts (Outfit, Plus Jakarta Sans, Noto Sans Ethiopic)
* **Security Layer:** TLS 1.3 / Cloudflare Turnstile human verification model

---

## 📁 Repository Structure

`
ethio-microcredit-web/
├── index.html              # Main application entry point & SEO metadata
├── css/
│   └── styles.css          # Design system, animations, responsive breakpoints, print styles
├── js/
│   ├── data.js             # Structured records (Products, Documents, Board, Branches, Leads)
│   ├── i18n.js             # Bilingual dictionary engine (English <-> Amharic)
│   ├── calculator.js       # Loan calculation & amortization schedule generator
│   ├── admin.js            # Staff underwriting dashboard & lead manager
│   └── app.js              # UI controller, modals, intake wizard, branch filter
├── .gitignore              # Git ignore configuration
└── README.md               # Documentation & system overview
`

---

## 🚀 Running Locally

You can serve the web application locally using Python or any static HTTP server:

`ash
# Using Python 3
python -m http.server 8080

# Or using Node.js / npx
npx serve .
`

Open your browser and navigate to:
`
http://localhost:8080
`

---

## 🏢 Institutional Contact

* **Headquarters:** Refenti Building 2nd Floor, Bole Bulbula, Addis Ababa, Ethiopia
* **Phone / Hotline:** +251 11 667 8920 / 8920
* **Email:** credit@ethiomicrocredit.com | abigya.mesfin@ethiomicrocredit.com
* **Regulatory Oversight:** Licensed and Supervised by the National Bank of Ethiopia (NBE) under Proclamation No. 626/2009.

---

© 2025 Ethio Microcredit Providers S.C. All rights reserved.
