-- Ethio Microcredit Providers S.C
-- Relational PostgreSQL Schema (Layer 4: Database & Media Storage)

-- 1. Enum Types
CREATE TYPE loan_status AS ENUM ('Under Review', 'Pending Inspection', 'Docs Required', 'Approved', 'Disbursed', 'Rejected');
CREATE TYPE user_role AS ENUM ('Administrator', 'Credit Officer', 'Branch Manager', 'Auditor');

-- 2. Staff & Credit Officers
CREATE TABLE staff_users (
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
CREATE TABLE loan_products (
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
CREATE TABLE loan_applications (
    ref_id VARCHAR(50) PRIMARY KEY,
    applicant_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150),
    city VARCHAR(100) NOT NULL,
    subcity_kebele VARCHAR(150) NOT NULL,
    product_id VARCHAR(50) REFERENCES loan_products(id),
    loan_amount NUMERIC(12, 2) NOT NULL,
    term_months INT NOT NULL,
    monthly_income NUMERIC(12, 2) NOT NULL,
    purpose TEXT NOT NULL,
    collateral_type VARCHAR(150) NOT NULL,
    preferred_branch VARCHAR(100) NOT NULL,
    status loan_status DEFAULT 'Under Review',
    assigned_officer_id INT REFERENCES staff_users(id),
    submission_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Audit & Compliance Logs (NBE Regulatory Mandate)
CREATE TABLE compliance_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    ref_id VARCHAR(50) REFERENCES loan_applications(ref_id),
    actor_id INT REFERENCES staff_users(id),
    action VARCHAR(100) NOT NULL,
    previous_state JSONB,
    new_state JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Investor & Corporate Governance Documents
CREATE TABLE governance_documents (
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
