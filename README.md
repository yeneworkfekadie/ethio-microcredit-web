# Ethio Microcredit Providers S.C (ኢትዮ የማይክሮክሬዲት አቅራቢዎች አ.ማ)
### Official Web Platform, Bilingual Client Portal & Credit Operations System

[![Live Preview](https://img.shields.io/badge/Live%20Preview-ethio--microcredit--web.vercel.app-0D4A36?style=for-the-badge&logo=vercel)](https://ethio-microcredit-web.vercel.app/)
[![License: NBE Regulated](https://img.shields.io/badge/Regulated-National%20Bank%20of%20Ethiopia-0D4A36.svg)](https://nbe.gov.et/)
[![Version](https://img.shields.io/badge/Version-1.0.0-D97706.svg)](https://github.com/yeneworkfekadie/ethio-microcredit-web)

<p align="center">
  <a href="https://ethio-microcredit-web.vercel.app/" target="_blank" rel="noopener noreferrer">
    <img src="docs/preview-mockup.svg" alt="Ethio Microcredit Web Platform Live Preview" width="100%" />
  </a>
  <br />
  <sub>📱 <b>Click the preview above to explore the live web platform</b> &bull; Bilingual English / አማርኛ &bull; Interactive Loan Estimator</sub>
</p>

**Live Deployment:** [https://ethio-microcredit-web.vercel.app/](https://ethio-microcredit-web.vercel.app/)

---

## 📌 Overview

**Ethio Microcredit Providers S.C** is an Ethiopian microfinance institution headquartered at Refenti Building 2nd Floor, Bole Bulbula, Addis Ababa. This repository hosts the bilingual (**English** & **አማርኛ**) public financial portal, interactive loan calculator, application tracker, and role-based Staff Operations Portal.

---

## ✨ Key Modules & Features

### 1. 🧮 Interactive Loan Calculator & Amortization Engine
* **Dynamic Range Sliders & Quick Presets:** Model financing from **ETB 5,000 to ETB 2,000,000** across **1 to 36 months**.
* **Reducing Balance Calculations:** Computes monthly installments, total repayable amount, interest, and processing fees.
* **Amortization Schedule Modal:** Full month-by-month breakdown (Principal, Interest, Remaining Balance) with print support and one-click handoff to the online application form.

### 2. 🌍 Full Bilingual Engine (`English` ↔ `አማርኛ`)
* Zero-reload language toggle translating navigation, hero metrics, loan products, governance disclosures, news, branch directory, intake forms, and modals.

### 3. 📦 Credit Products & Application Tracker
* **5 Tailored Credit Products:** SME & Business Expansion Credit, Agricultural & Rural Microcredit, Women Entrepreneurship Fund (WEF), Micro-Consumer & Salary Advance, and Green Energy & Clean Tech Credit.
* **4-Step Digital Loan Intake:** Captures applicant profile, loan terms, income/collateral, and verification checks, issuing a live reference code (`EMC-YYYY-XXXX`).
* **Track Application Status Modal:** Public borrowers can inspect masked real-time status and underwriter notes using their reference ID.

### 4. 📑 Governance Center & Executive Summary PDFs
* Searchable, category-filtered disclosures (Financial Audits, Governance Charters, ESG & Impact, NBE Regulatory), board/leadership directory with SVG avatar fallbacks, and instant client-side PDF summary downloads (`js/pdf.js`).

### 5. 🔐 Staff Operations Portal & Customer Inquiries Inbox
* **Role-Based Access Control (`scrypt` + HTTP-only JWT cookies):** Supports `Administrator`, `Branch Manager`, `Credit Officer`, and read-only `Auditor` accounts, plus one-time initial Administrator onboarding.
* **Loan Underwriting & Inquiries Inbox:** Dedicated workspace tabs to review/update loan applications, triage and resolve direct customer inquiries (`Open`, `In Progress`, `Resolved`, `Closed`), audit state transitions, and export records to CSV.
* **Abuse & Rate-Limit Controls:** Public submission endpoints combine honeypot traps, dwell-time checks, invisible bot verification, and persistent database-backed per-IP rate limiting.

---

## 📁 Repository Structure

```text
ethio-microcredit-web/
├── api/
│   └── index.js            # Serverless Express handler entry point
├── css/
│   └── styles.css          # Theme variables, responsive layout, modals & print rules
├── js/
│   ├── admin.js            # Staff Portal UI (Underwriting leads + Inquiries Inbox)
│   ├── api.js              # Shared fetch wrapper & typed ApiError handling
│   ├── app.js              # UI controller, wizards, trackers, PDF & fallback helpers
│   ├── calculator.js       # Reducing-balance loan & schedule calculator
│   ├── data.js             # Bilingual institutional catalog, branches & preview fixtures
│   ├── i18n.js             # English & Amharic localization dictionary (243 keys)
│   └── pdf.js              # Zero-dependency PDF 1.4 summary generator
├── server/
│   ├── auth.js             # Password hashing, JWT sessions & public masking helpers
│   ├── security.js         # Honeypot, dwell timing, bot check & persistent rate limiter
│   ├── server.js           # Express REST API (/api/health, /api/v1/*)
│   └── db/
│       ├── pool.js         # Pooled DB client + idempotent auto-bootstrap & seeding
│       └── schema.sql      # PostgreSQL schema reference
├── index.html              # Single-page entry point & modals
├── package.json            # Root scripts (Vite + API server)
├── vercel.json             # Production API rewrites
└── vite.config.js          # Vite config with local /api proxy to port 5000
```

---

## 🚀 Running Locally

Install dependencies from the project root:

```bash
npm install
```

Start both the Vite frontend (`http://localhost:8080`) and the Express API server (`http://localhost:5000`) together:

```bash
npm run dev:all
```

Other useful scripts:

```bash
npm run dev       # Frontend dev server only (runs in Preview Mode without API/DB)
npm run build     # Build production static bundle into dist/
npm run preview   # Preview production dist/ bundle on port 8080
npm run server    # Run Express API server standalone on port 5000
```

### Environment Variables (Full Persistence Mode)
Copy `server/.env.example` to `.env` (or configure in your hosting dashboard):
* `DATABASE_URL` — PostgreSQL connection string (tables auto-initialize on startup; without it, the app gracefully runs in Preview Mode)
* `JWT_SECRET` — Cryptographic secret used to sign staff session cookies
* `STAFF_ADMIN_PASSWORD` *(optional)* — Automatically seeds `admin@ethiomicrocredit.com` on first database bootstrap

---

## 🏢 Institutional Contact

* **Headquarters:** Refenti Building 2nd Floor, Bole Bulbula, Addis Ababa, Ethiopia
* **Phone / Hotline:** +251 11 667 8920 / Hotline `8920`
* **Email:** credit@ethiomicrocredit.com | abigya.mesfin@ethiomicrocredit.com
* **Regulatory Oversight:** Licensed and Supervised by the National Bank of Ethiopia (NBE) under Proclamation No. 626/2009.

---

© 2026 Ethio Microcredit Providers S.C. All rights reserved.
