-- Ethio Microcredit Providers S.C
-- Relational PostgreSQL Schema (Idempotent DDL for Vercel Postgres / Neon / PostgreSQL)

-- 1. Enum Types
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

-- 2. Staff & Credit Officers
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

-- 3. Loan Products Catalog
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

-- 4. Inbound Loan Applications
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

-- 5. Audit & Compliance Logs (NBE Regulatory Mandate)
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

-- 6. Investor & Corporate Governance Documents
CREATE TABLE IF NOT EXISTS governance_documents (
    id VARCHAR(50) PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    title_am VARCHAR(255) NOT NULL,
    fiscal_year VARCHAR(20) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_size VARCHAR(20) NOT NULL,
    auditor_issuer VARCHAR(200) NOT NULL,
    published_date DATE NOT NULL
);

-- 7. Customer & Investor Direct Inquiries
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

CREATE INDEX IF NOT EXISTS idx_contact_inquiries_status
    ON contact_inquiries(status, created_at DESC);

-- 8. Bootstrap Metadata (tracks one-time initial sample seeding)
CREATE TABLE IF NOT EXISTS app_metadata (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Persistent API Rate Limit Buckets
CREATE TABLE IF NOT EXISTS rate_limit_buckets (
    bucket_key VARCHAR(200) PRIMARY KEY,
    hit_count INT NOT NULL DEFAULT 1,
    reset_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_buckets_reset_at
    ON rate_limit_buckets(reset_at);
