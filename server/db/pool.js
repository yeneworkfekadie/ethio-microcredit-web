import { Pool } from 'pg';
import { attachDatabasePool } from '@vercel/functions';
import { hashPassword } from '../auth.js';

let pool = null;
let initPromise = null;

export function getDatabaseUrl() {
  return (
    process.env.DATABASE_URL_POOLED ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    ''
  ).trim();
}

export function hasDatabaseConfig() {
  return Boolean(getDatabaseUrl());
}

function shouldUseSsl(connectionString) {
  if (!connectionString) return false;
  if (
    connectionString.includes('localhost') ||
    connectionString.includes('127.0.0.1') ||
    connectionString.includes('sslmode=disable')
  ) {
    return false;
  }
  return true;
}

export function getPool() {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error(
      'Database URL is not configured. Set DATABASE_URL (or connect Postgres on Vercel).'
    );
  }

  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      ssl: shouldUseSsl(connectionString) ? { rejectUnauthorized: false } : false,
    });
    attachDatabasePool(pool);
  }

  return pool;
}

const DEFAULT_PRODUCTS = [
  {
    id: 'sme-business',
    titleEn: 'SME & Business Expansion Credit',
    titleAm: 'የአነስተኛ እና መካከለኛ ንግድ ማስፋፊያ ብድር',
    minAmount: 50000,
    maxAmount: 2000000,
    minTerm: 6,
    maxTerm: 36,
    baseAnnualRate: 14.5,
    processingFeeRate: 1.5,
  },
  {
    id: 'agricultural-credit',
    titleEn: 'Agricultural & Rural Microcredit',
    titleAm: 'የግብርና እና የገጠር አነስተኛ ብድር',
    minAmount: 20000,
    maxAmount: 750000,
    minTerm: 3,
    maxTerm: 24,
    baseAnnualRate: 13.0,
    processingFeeRate: 1.0,
  },
  {
    id: 'women-entrepreneurship',
    titleEn: 'Women Entrepreneurship Fund (WEF)',
    titleAm: 'የሴቶች የስራ ፈጠራ እና የንግድ ብድር',
    minAmount: 10000,
    maxAmount: 500000,
    minTerm: 3,
    maxTerm: 24,
    baseAnnualRate: 12.0,
    processingFeeRate: 0.75,
  },
  {
    id: 'micro-consumer',
    titleEn: 'Micro-Consumer & Salary Advance',
    titleAm: 'የአስቸኳይ እና የደመወዝ ቅድመ ብድር',
    minAmount: 5000,
    maxAmount: 150000,
    minTerm: 1,
    maxTerm: 12,
    baseAnnualRate: 15.0,
    processingFeeRate: 2.0,
  },
  {
    id: 'green-energy',
    titleEn: 'Green Energy & Clean Tech Credit',
    titleAm: 'የንጹህ ኢነርጂ እና ቴክኖሎጂ ብድር',
    minAmount: 15000,
    maxAmount: 600000,
    minTerm: 6,
    maxTerm: 30,
    baseAnnualRate: 11.5,
    processingFeeRate: 0.5,
  },
];

const INITIAL_SAMPLE_APPLICATIONS = [
  {
    refId: 'EMC-2025-0841',
    applicantName: 'Alemayehu Bekele Mengistu',
    phone: '+251 91 142 8831',
    email: 'alemayehu.b@gmail.com',
    city: 'Addis Ababa',
    subcity: 'Bole Sub-City (Kebele 03)',
    productId: 'sme-business',
    productNameEn: 'SME & Business Expansion Credit',
    productNameAm: 'የአነስተኛ እና መካከለኛ ንግድ ማስፋፊያ ብድር',
    loanAmount: 350000,
    termMonths: 18,
    monthlyIncome: 85000,
    purpose: 'Inventory expansion for wholesale grain store in Bole Bulbula',
    collateralType: 'Commercial inventory & co-guarantor',
    preferredBranch: 'Bole Bulbula Head Office (Main Service Center)',
    status: 'Under Review',
    assignedOfficer: 'Selamawit Bekele',
    submissionDate: '2025-02-28T14:22:00Z',
  },
  {
    refId: 'EMC-2025-0842',
    applicantName: 'Hiwot Gebremedhin Teklu',
    phone: '+251 92 384 1092',
    email: 'hiwot.g@outlook.com',
    city: 'Addis Ababa',
    subcity: 'Kirkos Sub-City',
    productId: 'women-entrepreneurship',
    productNameEn: 'Women Entrepreneurship Fund (WEF)',
    productNameAm: 'የሴቶች የስራ ፈጠራ እና የንግድ ብድር',
    loanAmount: 180000,
    termMonths: 12,
    monthlyIncome: 45000,
    purpose: 'Procurement of specialized sewing machines for garment workshop',
    collateralType: 'Peer Solidarity Group Guarantee (Group #14)',
    preferredBranch: 'Merkato Commercial Branch',
    status: 'Approved',
    assignedOfficer: 'Abigya Mesfin',
    submissionDate: '2025-03-01T09:45:00Z',
  },
  {
    refId: 'EMC-2025-0843',
    applicantName: 'Chala Tolosa Gudeta',
    phone: '+251 93 511 9024',
    email: 'chala.tolosa@ethionet.et',
    city: 'Adama',
    subcity: 'Adama Outskirts',
    productId: 'agricultural-credit',
    productNameEn: 'Agricultural & Rural Microcredit',
    productNameAm: 'የግብርና እና የገጠር አነስተኛ ብድር',
    loanAmount: 220000,
    termMonths: 12,
    monthlyIncome: 60000,
    purpose: 'Purchasing fertilizer, hybrid seeds & fuel for tractor services',
    collateralType: 'Landholding Certificate & Woreda Coop Guarantee',
    preferredBranch: 'Adama Regional Hub',
    status: 'Pending Inspection',
    assignedOfficer: 'Dawit Hailu',
    submissionDate: '2025-03-02T11:15:00Z',
  },
  {
    refId: 'EMC-2025-0844',
    applicantName: 'Dr. Melaku Zewde Kassaye',
    phone: '+251 91 190 7714',
    email: 'melaku.zewde@gmail.com',
    city: 'Addis Ababa',
    subcity: 'Yeka Sub-City',
    productId: 'micro-consumer',
    productNameEn: 'Micro-Consumer & Salary Advance',
    productNameAm: 'የአስቸኳይ እና የደመወዝ ቅድመ ብድር',
    loanAmount: 80000,
    termMonths: 6,
    monthlyIncome: 55000,
    purpose: 'Medical equipment purchase for private clinic laboratory',
    collateralType: 'Monthly Salary Payroll Deduction Undertaking',
    preferredBranch: 'Bole Bulbula Head Office (Main Service Center)',
    status: 'Disbursed',
    assignedOfficer: 'Selamawit Bekele',
    submissionDate: '2025-03-03T16:05:00Z',
  },
];

const INITIAL_SAMPLE_INQUIRIES = [
  {
    ticketId: 'TKT-482910',
    fullName: 'Dawit Tilahun Bekele',
    phone: '+251 91 204 5518',
    email: 'dawit.tilahun@ethionet.et',
    category: 'New Loan Consultation',
    message: 'Inquiring about collateral requirements and disbursement timeline for an ETB 650,000 SME working capital facility in Bole Bulbula.',
    status: 'Open',
    staffNotes: '',
    handledBy: '',
    createdAt: '2026-02-20T10:15:00Z',
  },
  {
    ticketId: 'TKT-482874',
    fullName: 'Marta Solomon Desta',
    phone: '+251 92 618 3340',
    email: 'marta.solomon@gmail.com',
    category: 'Investor Relations',
    message: 'Requesting institutional share prospectus and FY 2024/25 audited financial statement briefing schedule.',
    status: 'Resolved',
    staffNotes: 'Sent investor relations briefing pack and FY 2024/25 summary via email.',
    handledBy: 'Abigya Mesfin',
    createdAt: '2026-02-17T14:40:00Z',
  },
];

async function bootstrapDatabase(db) {
  await db.query(`
    DO $$ BEGIN
      CREATE TYPE loan_status AS ENUM (
        'Under Review',
        'Pending Inspection',
        'Docs Required',
        'Approved',
        'Disbursed',
        'Rejected'
      );
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END $$;

    DO $$ BEGIN
      CREATE TYPE user_role AS ENUM (
        'Administrator',
        'Credit Officer',
        'Branch Manager',
        'Auditor'
      );
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END $$;

    CREATE TABLE IF NOT EXISTS staff_users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role user_role DEFAULT 'Credit Officer',
      branch VARCHAR(100) NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS loan_products (
      id VARCHAR(50) PRIMARY KEY,
      title_en VARCHAR(200) NOT NULL,
      title_am VARCHAR(200) NOT NULL,
      min_amount NUMERIC(12, 2) NOT NULL,
      max_amount NUMERIC(12, 2) NOT NULL,
      min_term_months INT NOT NULL,
      max_term_months INT NOT NULL,
      base_annual_rate NUMERIC(5, 2) NOT NULL,
      processing_fee_rate NUMERIC(4, 2) NOT NULL,
      is_active BOOLEAN DEFAULT TRUE
    );

    CREATE TABLE IF NOT EXISTS loan_applications (
      ref_id VARCHAR(50) PRIMARY KEY,
      applicant_name VARCHAR(150) NOT NULL,
      phone VARCHAR(30) NOT NULL,
      email VARCHAR(150),
      city VARCHAR(100) NOT NULL DEFAULT 'Addis Ababa',
      subcity_kebele VARCHAR(150) NOT NULL DEFAULT '',
      product_id VARCHAR(50) REFERENCES loan_products(id),
      product_name_en VARCHAR(200),
      product_name_am VARCHAR(200),
      loan_amount NUMERIC(12, 2) NOT NULL,
      term_months INT NOT NULL,
      monthly_income NUMERIC(12, 2) NOT NULL DEFAULT 0,
      purpose TEXT NOT NULL DEFAULT '',
      collateral_type VARCHAR(150) NOT NULL DEFAULT 'Guarantor',
      preferred_branch VARCHAR(150) NOT NULL,
      status loan_status DEFAULT 'Under Review',
      assigned_officer_id INT REFERENCES staff_users(id),
      assigned_officer VARCHAR(150),
      underwriter_notes TEXT,
      submission_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    ALTER TABLE loan_applications ADD COLUMN IF NOT EXISTS product_name_en VARCHAR(200);
    ALTER TABLE loan_applications ADD COLUMN IF NOT EXISTS product_name_am VARCHAR(200);
    ALTER TABLE loan_applications ADD COLUMN IF NOT EXISTS assigned_officer VARCHAR(150);
    ALTER TABLE loan_applications ADD COLUMN IF NOT EXISTS underwriter_notes TEXT;

    CREATE TABLE IF NOT EXISTS compliance_audit_logs (
      id BIGSERIAL PRIMARY KEY,
      ref_id VARCHAR(50) REFERENCES loan_applications(ref_id) ON DELETE CASCADE,
      actor_id INT REFERENCES staff_users(id),
      action VARCHAR(100) NOT NULL,
      previous_state JSONB,
      new_state JSONB,
      ip_address VARCHAR(45),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      ticket_id VARCHAR(50) PRIMARY KEY,
      full_name VARCHAR(150) NOT NULL,
      phone VARCHAR(30),
      email VARCHAR(150),
      category VARCHAR(120) NOT NULL,
      message TEXT NOT NULL,
      status VARCHAR(50) DEFAULT 'Open',
      staff_notes TEXT,
      handled_by_id INT REFERENCES staff_users(id),
      handled_by VARCHAR(150),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS staff_notes TEXT;
    ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS handled_by_id INT REFERENCES staff_users(id);
    ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS handled_by VARCHAR(150);
    ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

    CREATE INDEX IF NOT EXISTS idx_contact_inquiries_status
      ON contact_inquiries(status, created_at DESC);

    CREATE TABLE IF NOT EXISTS app_metadata (
      key VARCHAR(100) PRIMARY KEY,
      value TEXT,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS rate_limit_buckets (
      bucket_key VARCHAR(200) PRIMARY KEY,
      hit_count INT NOT NULL DEFAULT 1,
      reset_at TIMESTAMP WITH TIME ZONE NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_rate_limit_buckets_reset_at
      ON rate_limit_buckets(reset_at);
  `);

  for (const prod of DEFAULT_PRODUCTS) {
    await db.query(
      `INSERT INTO loan_products (
        id, title_en, title_am, min_amount, max_amount,
        min_term_months, max_term_months, base_annual_rate, processing_fee_rate
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      ON CONFLICT (id) DO NOTHING`,
      [
        prod.id,
        prod.titleEn,
        prod.titleAm,
        prod.minAmount,
        prod.maxAmount,
        prod.minTerm,
        prod.maxTerm,
        prod.baseAnnualRate,
        prod.processingFeeRate,
      ]
    );
  }

  const seedCheck = await db.query(
    `SELECT value FROM app_metadata WHERE key = 'initial_seed_done'`
  );

  if (seedCheck.rowCount === 0) {
    for (const app of INITIAL_SAMPLE_APPLICATIONS) {
      await db.query(
        `INSERT INTO loan_applications (
          ref_id, applicant_name, phone, email, city, subcity_kebele,
          product_id, product_name_en, product_name_am, loan_amount,
          term_months, monthly_income, purpose, collateral_type,
          preferred_branch, status, assigned_officer, submission_date
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::loan_status,$17,$18)
        ON CONFLICT (ref_id) DO NOTHING`,
        [
          app.refId,
          app.applicantName,
          app.phone,
          app.email,
          app.city,
          app.subcity,
          app.productId,
          app.productNameEn,
          app.productNameAm,
          app.loanAmount,
          app.termMonths,
          app.monthlyIncome,
          app.purpose,
          app.collateralType,
          app.preferredBranch,
          app.status,
          app.assignedOfficer,
          app.submissionDate,
        ]
      );
    }

    for (const inq of INITIAL_SAMPLE_INQUIRIES) {
      await db.query(
        `INSERT INTO contact_inquiries (
          ticket_id, full_name, phone, email, category, message,
          status, staff_notes, handled_by, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$10)
        ON CONFLICT (ticket_id) DO NOTHING`,
        [
          inq.ticketId,
          inq.fullName,
          inq.phone,
          inq.email,
          inq.category,
          inq.message,
          inq.status,
          inq.staffNotes || null,
          inq.handledBy || null,
          inq.createdAt,
        ]
      );
    }

    await db.query(
      `INSERT INTO app_metadata (key, value) VALUES ('initial_seed_done', 'true')
       ON CONFLICT (key) DO NOTHING`
    );
  }

  const adminPass = (process.env.STAFF_ADMIN_PASSWORD || '').trim();
  if (adminPass) {
    const staffCount = await db.query(`SELECT COUNT(*)::int AS count FROM staff_users`);
    if (staffCount.rows[0]?.count === 0) {
      const adminEmail = (process.env.STAFF_ADMIN_EMAIL || 'admin@ethiomicrocredit.com').trim().toLowerCase();
      const passwordHash = await hashPassword(adminPass);
      await db.query(
        `INSERT INTO staff_users (full_name, email, password_hash, role, branch)
         VALUES ($1, $2, $3, 'Administrator', $4)
         ON CONFLICT (email) DO NOTHING`,
        [
          'System Administrator',
          adminEmail,
          passwordHash,
          'Bole Bulbula Head Office (Main Service Center)',
        ]
      );
    }
  }
}

export async function ensureDatabaseReady() {
  if (!initPromise) {
    const db = getPool();
    initPromise = bootstrapDatabase(db).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return getPool();
}
