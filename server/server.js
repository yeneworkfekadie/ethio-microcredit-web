import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { metric } from '@vercel/functions';
import { ensureDatabaseReady, hasDatabaseConfig } from './db/pool.js';
import {
  REVIEWER_ROLES,
  STAFF_ROLES,
  clearSessionCookie,
  extractToken,
  hasAuthSecret,
  hashPassword,
  mapStaffUserRow,
  sanitizeApplicationForPublic,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './auth.js';
import { createRateLimiter, requireHumanSubmission } from './security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

const ALLOWED_STATUSES = [
  'Under Review',
  'Pending Inspection',
  'Docs Required',
  'Approved',
  'Disbursed',
  'Rejected',
];

const ALLOWED_INQUIRY_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

const DUMMY_PASSWORD_HASH =
  'scrypt$00000000000000000000000000000000$' + '0'.repeat(128);

// Security & Utility Middlewares
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
if (!process.env.VERCEL) {
  app.use(morgan('dev'));
}

const limitLoanIntake = createRateLimiter({
  scope: 'loan_intake',
  limit: 5,
  windowSeconds: 900,
  message:
    'Too many loan application submissions from your network. Please wait a few minutes or call +251 11 667 8920.',
});

const limitInquiries = createRateLimiter({
  scope: 'inquiries',
  limit: 5,
  windowSeconds: 900,
  message:
    'Too many inquiry submissions from your network. Please wait a few minutes before sending another message.',
});

const limitApplicationLookup = createRateLimiter({
  scope: 'application_lookup',
  limit: 20,
  windowSeconds: 300,
  message: 'Too many status lookup attempts. Please wait a few minutes before checking again.',
});

const limitAuthAttempts = createRateLimiter({
  scope: 'staff_auth',
  limit: 10,
  windowSeconds: 900,
  message: 'Too many authentication attempts. Please wait 15 minutes before trying again.',
});

const guardLoanIntake = requireHumanSubmission({ scope: 'loan_intake' });
const guardInquiries = requireHumanSubmission({ scope: 'inquiries' });

function assignOfficerForBranch(branch = '') {
  const normalized = branch.toLowerCase();
  if (normalized.includes('merkato')) return 'Abigya Mesfin';
  if (normalized.includes('adama') || normalized.includes('hawassa') || normalized.includes('bahir dar')) {
    return 'Dawit Hailu';
  }
  return 'Selamawit Bekele';
}

function formatSubmissionDate(value) {
  if (!value) return '';
  return new Date(value).toISOString().replace('T', ' ').slice(0, 16);
}

function mapApplicationRow(row) {
  return {
    refId: row.ref_id,
    applicantName: row.applicant_name,
    phone: row.phone,
    email: row.email || '',
    city: row.city,
    subcity: row.subcity_kebele || '',
    productId: row.product_id || null,
    productNameEn: row.product_title_en || row.product_name_en || 'Microcredit Facility',
    productNameAm: row.product_title_am || row.product_name_am || row.product_name_en || 'አነስተኛ ብድር',
    loanAmount: Number(row.loan_amount),
    termMonths: Number(row.term_months),
    monthlyIncome: Number(row.monthly_income || 0),
    purpose: row.purpose || '',
    collateralType: row.collateral_type || 'Guarantor',
    preferredBranch: row.preferred_branch,
    status: row.status,
    assignedOfficer: row.assigned_officer || `Pending Queue (${row.preferred_branch})`,
    underwriterNotes: row.underwriter_notes || '',
    submissionDate: formatSubmissionDate(row.submission_date),
    submittedAt: row.submission_date,
    updatedAt: row.updated_at,
  };
}

function mapInquiryRow(row) {
  return {
    ticketId: row.ticket_id,
    fullName: row.full_name,
    phone: row.phone || '',
    email: row.email || '',
    category: row.category || 'General Customer Inquiry',
    message: row.message || '',
    status: row.status || 'Open',
    staffNotes: row.staff_notes || '',
    handledBy: row.handled_by || '',
    submissionDate: formatSubmissionDate(row.created_at),
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
}

async function getDbOrRespond(res) {
  if (!hasDatabaseConfig()) {
    res.status(503).json({
      success: false,
      code: 'SERVICE_UNAVAILABLE',
      error: 'Service is currently in preview mode and persistent storage is unavailable.',
    });
    return null;
  }
  return ensureDatabaseReady();
}

async function resolveStaffSession(req, db) {
  if (!hasAuthSecret()) return null;
  const token = extractToken(req);
  if (!token) return null;

  const claims = verifySessionToken(token);
  if (!claims?.sub) return null;

  const userId = Number(claims.sub);
  if (!Number.isInteger(userId) || userId <= 0) return null;

  const result = await db.query(
    `SELECT id, full_name, email, role, branch, is_active, created_at
     FROM staff_users
     WHERE id = $1`,
    [userId]
  );

  const row = result.rows[0];
  if (!row || !row.is_active) return null;
  return mapStaffUserRow(row);
}

async function requireStaffAuth(req, res, next) {
  try {
    const db = await getDbOrRespond(res);
    if (!db) return;

    if (!hasAuthSecret()) {
      return res.status(503).json({
        success: false,
        code: 'AUTH_NOT_CONFIGURED',
        error: 'Staff authentication is temporarily unavailable. Please contact the system administrator.',
      });
    }

    const user = await resolveStaffSession(req, db);
    if (!user) {
      return res.status(401).json({
        success: false,
        code: 'AUTH_REQUIRED',
        error: 'Staff Portal authentication required. Please sign in.',
      });
    }

    req.db = db;
    req.staffUser = user;
    return next();
  } catch (err) {
    console.error('Auth verification failed:', err);
    return res.status(500).json({ success: false, error: 'Failed to verify staff session.' });
  }
}

function requireStaffRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.staffUser || !allowedRoles.includes(req.staffUser.role)) {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }
    return next();
  };
}

// Health Endpoint
app.get('/api/health', async (_req, res) => {
  if (!hasDatabaseConfig()) {
    return res.status(200).json({
      status: 'UP',
      service: 'Ethio Microcredit Portal',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    });
  }

  try {
    const db = await ensureDatabaseReady();
    await db.query('SELECT 1');
    return res.status(200).json({
      status: 'UP',
      service: 'Ethio Microcredit Portal',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    });
  } catch (err) {
    console.error('Database healthcheck failed:', err);
    return res.status(503).json({
      status: 'DEGRADED',
      service: 'Ethio Microcredit Portal',
      error: 'Service health check failed',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    });
  }
});

// =========================================================================
// STAFF AUTHENTICATION & USER MANAGEMENT
// =========================================================================

app.get('/api/v1/auth/me', async (req, res) => {
  try {
    const db = await getDbOrRespond(res);
    if (!db) return;

    const countResult = await db.query(`SELECT COUNT(*)::int AS count FROM staff_users`);
    const needsSetup = (countResult.rows[0]?.count || 0) === 0;
    const authConfigured = hasAuthSecret();
    const user = authConfigured ? await resolveStaffSession(req, db) : null;

    return res.json({
      success: true,
      authenticated: Boolean(user),
      needsSetup,
      authConfigured,
      user,
    });
  } catch (err) {
    console.error('Failed to read auth session:', err);
    return res.status(500).json({ success: false, error: 'Failed to check staff session.' });
  }
});

// One-time initial Administrator setup (only permitted when staff_users table is empty)
app.post('/api/v1/auth/setup', limitAuthAttempts, async (req, res) => {
  let outcome = 'success';
  let client;

  try {
    const db = await getDbOrRespond(res);
    if (!db) return;

    if (!hasAuthSecret()) {
      outcome = 'config_error';
      return res.status(503).json({
        success: false,
        code: 'AUTH_NOT_CONFIGURED',
        error: 'Staff authentication is temporarily unavailable. Please contact the system administrator.',
      });
    }

    const body = req.body || {};
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const branch = String(body.branch || 'Bole Bulbula Head Office (Main Service Center)').trim();
    const password = String(body.password || '');

    if (!fullName || !email.includes('@') || password.length < 8) {
      outcome = 'validation_error';
      return res.status(400).json({
        success: false,
        error: 'Provide full name, valid work email, and a password of at least 8 characters.',
      });
    }

    const passwordHash = await hashPassword(password);
    client = await db.connect();
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(8421001)');

    const existing = await client.query(`SELECT COUNT(*)::int AS count FROM staff_users`);
    if ((existing.rows[0]?.count || 0) > 0) {
      await client.query('ROLLBACK');
      outcome = 'already_configured';
      return res.status(403).json({
        success: false,
        code: 'SETUP_COMPLETED',
        error: 'Initial staff administrator already exists. Please sign in.',
      });
    }

    const inserted = await client.query(
      `INSERT INTO staff_users (full_name, email, password_hash, role, branch)
       VALUES ($1, $2, $3, 'Administrator', $4)
       RETURNING id, full_name, email, role, branch, is_active, created_at`,
      [fullName, email, passwordHash, branch]
    );

    await client.query('COMMIT');

    const user = mapStaffUserRow(inserted.rows[0]);
    const token = signSessionToken(user);
    setSessionCookie(res, req, token);

    return res.status(201).json({
      success: true,
      message: 'Initial Administrator account created and signed in.',
      user,
    });
  } catch (err) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // ignore rollback error
      }
    }
    outcome = 'error';
    console.error('Staff setup failed:', err);
    return res.status(500).json({ success: false, error: 'Failed to create initial staff account.' });
  } finally {
    if (client) client.release();
    metric('staff_auth.setup', 1, { outcome });
  }
});

app.post('/api/v1/auth/login', limitAuthAttempts, async (req, res) => {
  const startedAt = performance.now();
  let outcome = 'success';

  try {
    const db = await getDbOrRespond(res);
    if (!db) return;

    if (!hasAuthSecret()) {
      outcome = 'config_error';
      return res.status(503).json({
        success: false,
        code: 'AUTH_NOT_CONFIGURED',
        error: 'Staff authentication is temporarily unavailable. Please contact the system administrator.',
      });
    }

    const body = req.body || {};
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      outcome = 'validation_error';
      return res.status(400).json({
        success: false,
        error: 'Email and password are required.',
      });
    }

    const result = await db.query(
      `SELECT id, full_name, email, password_hash, role, branch, is_active, created_at
       FROM staff_users
       WHERE LOWER(email) = LOWER($1)`,
      [email]
    );

    const row = result.rows[0];
    const passwordOk = row
      ? await verifyPassword(password, row.password_hash)
      : await verifyPassword(password, DUMMY_PASSWORD_HASH);

    if (!row || !passwordOk) {
      outcome = 'invalid_credentials';
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.',
      });
    }

    if (!row.is_active) {
      outcome = 'inactive_account';
      return res.status(403).json({
        success: false,
        error: 'This staff account has been deactivated. Contact an Administrator.',
      });
    }

    const user = mapStaffUserRow(row);
    const token = signSessionToken(user);
    setSessionCookie(res, req, token);

    return res.json({
      success: true,
      message: `Signed in as ${user.fullName} (${user.role}).`,
      user,
    });
  } catch (err) {
    outcome = 'error';
    console.error('Staff login failed:', err);
    return res.status(500).json({ success: false, error: 'Authentication failed.' });
  } finally {
    metric('staff_auth.login', 1, { outcome });
    metric('db.query.duration_ms', performance.now() - startedAt, {
      operation: 'staff_login',
      outcome,
    });
  }
});

app.post('/api/v1/auth/logout', (req, res) => {
  clearSessionCookie(res, req);
  return res.json({ success: true, message: 'Signed out.' });
});

app.get(
  '/api/v1/auth/users',
  requireStaffAuth,
  requireStaffRole('Administrator', 'Auditor'),
  async (req, res) => {
    try {
      const result = await req.db.query(
        `SELECT id, full_name, email, role, branch, is_active, created_at
         FROM staff_users
         ORDER BY created_at DESC`
      );
      return res.json({
        success: true,
        data: result.rows.map(mapStaffUserRow),
      });
    } catch (err) {
      console.error('Failed to list staff users:', err);
      return res.status(500).json({ success: false, error: 'Failed to load staff accounts.' });
    }
  }
);

app.post(
  '/api/v1/auth/users',
  requireStaffAuth,
  requireStaffRole('Administrator'),
  async (req, res) => {
    try {
      const body = req.body || {};
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const branch = String(body.branch || 'Bole Bulbula Head Office (Main Service Center)').trim();
      const role = STAFF_ROLES.includes(body.role) ? body.role : 'Credit Officer';
      const password = String(body.password || '');

      if (!fullName || !email.includes('@') || password.length < 8) {
        return res.status(400).json({
          success: false,
          error: 'Provide full name, valid work email, and a password of at least 8 characters.',
        });
      }

      const duplicate = await req.db.query(
        `SELECT id FROM staff_users WHERE LOWER(email) = LOWER($1)`,
        [email]
      );
      if (duplicate.rowCount > 0) {
        return res.status(409).json({
          success: false,
          error: 'A staff account with this email already exists.',
        });
      }

      const passwordHash = await hashPassword(password);
      const inserted = await req.db.query(
        `INSERT INTO staff_users (full_name, email, password_hash, role, branch)
         VALUES ($1, $2, $3, $4::user_role, $5)
         RETURNING id, full_name, email, role, branch, is_active, created_at`,
        [fullName, email, passwordHash, role, branch]
      );

      return res.status(201).json({
        success: true,
        message: `Created ${role} account for ${fullName}.`,
        user: mapStaffUserRow(inserted.rows[0]),
      });
    } catch (err) {
      console.error('Failed to create staff user:', err);
      return res.status(500).json({ success: false, error: 'Failed to create staff user.' });
    }
  }
);

// =========================================================================
// LOAN APPLICATIONS (Protected Staff List/Review + Public Intake & Masked Track)
// =========================================================================

// GET Loan Applications (Protected: authenticated staff only)
app.get('/api/v1/loan-applications', requireStaffAuth, async (req, res) => {
  const startedAt = performance.now();
  let outcome = 'success';

  try {
    const db = req.db;
    const { status, branch, search } = req.query;
    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      if (status === 'pending') {
        conditions.push(`la.status IN ('Under Review', 'Pending Inspection', 'Docs Required')`);
      } else if (status === 'approved') {
        conditions.push(`la.status IN ('Approved', 'Disbursed')`);
      } else {
        params.push(status);
        conditions.push(`LOWER(la.status::text) = LOWER($${params.length})`);
      }
    }

    if (branch) {
      params.push(`%${branch}%`);
      conditions.push(`la.preferred_branch ILIKE $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(la.ref_id ILIKE $${idx} OR la.applicant_name ILIKE $${idx} OR la.phone ILIKE $${idx} OR la.city ILIKE $${idx})`
      );
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await db.query(
      `SELECT
        la.*,
        lp.title_en AS product_title_en,
        lp.title_am AS product_title_am
       FROM loan_applications la
       LEFT JOIN loan_products lp ON la.product_id = lp.id
       ${whereClause}
       ORDER BY la.submission_date DESC`,
      params
    );

    const data = result.rows.map(mapApplicationRow);
    return res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err) {
    outcome = 'error';
    console.error('Failed to list loan applications:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve loan applications.' });
  } finally {
    metric('db.query.duration_ms', performance.now() - startedAt, {
      operation: 'list_applications',
      outcome,
    });
  }
});

// GET Single Loan Application by Reference ID (Public returns masked status; Staff returns full record)
app.get('/api/v1/loan-applications/:refId', limitApplicationLookup, async (req, res) => {
  const startedAt = performance.now();
  let outcome = 'success';

  try {
    const db = await getDbOrRespond(res);
    if (!db) return;

    const result = await db.query(
      `SELECT
        la.*,
        lp.title_en AS product_title_en,
        lp.title_am AS product_title_am
       FROM loan_applications la
       LEFT JOIN loan_products lp ON la.product_id = lp.id
       WHERE UPPER(la.ref_id) = UPPER($1)`,
      [req.params.refId]
    );

    if (result.rowCount === 0) {
      outcome = 'not_found';
      return res.status(404).json({ success: false, error: 'Application not found.' });
    }

    const mapped = mapApplicationRow(result.rows[0]);
    const staffUser = await resolveStaffSession(req, db);

    return res.json({
      success: true,
      data: staffUser ? mapped : sanitizeApplicationForPublic(mapped),
    });
  } catch (err) {
    outcome = 'error';
    console.error('Failed to fetch loan application:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch loan application.' });
  } finally {
    metric('db.query.duration_ms', performance.now() - startedAt, {
      operation: 'get_application',
      outcome,
    });
  }
});

// POST Loan Application (Public intake)
app.post('/api/v1/loan-applications', guardLoanIntake, limitLoanIntake, async (req, res) => {
  const startedAt = performance.now();
  let outcome = 'success';
  let metricProduct = 'unknown';

  try {
    const db = await getDbOrRespond(res);
    if (!db) return;

    const body = req.body || {};
    const applicantName = String(body.applicantName || '').trim();
    const phone = String(body.phone || '').trim();
    const email = body.email ? String(body.email).trim() : null;
    const city = String(body.city || 'Addis Ababa').trim();
    const subcity = String(body.subcity || '').trim();
    const productId = body.productId ? String(body.productId).trim() : null;
    const productName = body.productName ? String(body.productName).trim() : null;
    const loanAmount = Number(body.loanAmount ?? body.requestedAmount);
    const termMonths = parseInt(body.termMonths ?? body.tenureMonths ?? 12, 10);
    const monthlyIncome = Number(body.monthlyIncome ?? 0);
    const purpose = String(body.purpose || '').trim();
    const collateralType = String(body.collateralType || 'Guarantor').trim();
    const preferredBranch = String(
      body.preferredBranch || body.branchName || 'Bole Bulbula Head Office (Main Service Center)'
    ).trim();

    if (!applicantName || !phone || (!productId && !productName) || !Number.isFinite(loanAmount) || loanAmount <= 0) {
      outcome = 'validation_error';
      return res.status(400).json({
        success: false,
        error: 'Missing or invalid required fields: applicantName, phone, product, loanAmount',
      });
    }

    let matchedProduct = null;
    if (productId) {
      const prodResult = await db.query(
        `SELECT id, title_en, title_am FROM loan_products WHERE id = $1`,
        [productId]
      );
      matchedProduct = prodResult.rows[0] || null;
    }

    const effectiveProductId = matchedProduct ? matchedProduct.id : null;
    const productNameEn = matchedProduct?.title_en || body.productNameEn || productName || 'Microcredit Facility';
    const productNameAm = matchedProduct?.title_am || body.productNameAm || productNameEn;
    metricProduct = effectiveProductId || 'custom';

    const refId = `EMC-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
    const assignedOfficer = assignOfficerForBranch(preferredBranch);
    const clientIp = (req.headers['x-forwarded-for'] || req.ip || '').toString().split(',')[0].trim();

    const insertResult = await db.query(
      `INSERT INTO loan_applications (
        ref_id, applicant_name, phone, email, city, subcity_kebele,
        product_id, product_name_en, product_name_am, loan_amount,
        term_months, monthly_income, purpose, collateral_type,
        preferred_branch, status, assigned_officer
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'Under Review',$16)
      RETURNING *`,
      [
        refId,
        applicantName,
        phone,
        email,
        city,
        subcity,
        effectiveProductId,
        productNameEn,
        productNameAm,
        loanAmount,
        Number.isFinite(termMonths) && termMonths > 0 ? termMonths : 12,
        Number.isFinite(monthlyIncome) && monthlyIncome >= 0 ? monthlyIncome : 0,
        purpose,
        collateralType,
        preferredBranch,
        assignedOfficer,
      ]
    );

    const createdRow = insertResult.rows[0];
    await db.query(
      `INSERT INTO compliance_audit_logs (ref_id, action, previous_state, new_state, ip_address)
       VALUES ($1, 'APPLICATION_SUBMITTED', NULL, $2, $3)`,
      [
        refId,
        JSON.stringify({ status: 'Under Review', loanAmount, preferredBranch }),
        clientIp || null,
      ]
    );

    const data = mapApplicationRow({
      ...createdRow,
      product_title_en: productNameEn,
      product_title_am: productNameAm,
    });

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully to Ethio Microcredit Underwriting Gateway.',
      referenceId: refId,
      data,
    });
  } catch (err) {
    outcome = 'error';
    console.error('Failed to submit loan application:', err);
    return res.status(500).json({ success: false, error: 'Failed to submit loan application.' });
  } finally {
    metric('loan_applications.submitted', 1, { outcome, product: metricProduct });
    metric('db.query.duration_ms', performance.now() - startedAt, {
      operation: 'create_application',
      outcome,
    });
  }
});

// PATCH Status (Protected: Administrator, Credit Officer, Branch Manager)
app.patch(
  '/api/v1/loan-applications/:refId/status',
  requireStaffAuth,
  requireStaffRole(...REVIEWER_ROLES),
  async (req, res) => {
    const startedAt = performance.now();
    let outcome = 'success';
    const requestedStatus = String(req.body?.status || '').trim();

    if (!ALLOWED_STATUSES.includes(requestedStatus)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    let client;
    try {
      const db = req.db;
      const { refId } = req.params;
      const notes = req.body?.notes !== undefined ? String(req.body.notes).trim() : null;
      const clientIp = (req.headers['x-forwarded-for'] || req.ip || '').toString().split(',')[0].trim();

      client = await db.connect();
      await client.query('BEGIN');

      const existing = await client.query(
        `SELECT * FROM loan_applications WHERE ref_id = $1 FOR UPDATE`,
        [refId]
      );

      if (existing.rowCount === 0) {
        await client.query('ROLLBACK');
        outcome = 'not_found';
        return res.status(404).json({ success: false, error: 'Application not found.' });
      }

      const prevRow = existing.rows[0];
      const updated = await client.query(
        `UPDATE loan_applications
         SET status = $1::loan_status,
             underwriter_notes = COALESCE($2, underwriter_notes),
             assigned_officer_id = $3,
             assigned_officer = $4,
             updated_at = CURRENT_TIMESTAMP
         WHERE ref_id = $5
         RETURNING *`,
        [requestedStatus, notes, req.staffUser.id, req.staffUser.fullName, refId]
      );

      await client.query(
        `INSERT INTO compliance_audit_logs (ref_id, actor_id, action, previous_state, new_state, ip_address)
         VALUES ($1, $2, 'STATUS_UPDATED', $3, $4, $5)`,
        [
          refId,
          req.staffUser.id,
          JSON.stringify({ status: prevRow.status, notes: prevRow.underwriter_notes || null }),
          JSON.stringify({ status: requestedStatus, notes, reviewedBy: req.staffUser.email }),
          clientIp || null,
        ]
      );

      await client.query('COMMIT');

      const enriched = await db.query(
        `SELECT
          la.*,
          lp.title_en AS product_title_en,
          lp.title_am AS product_title_am
         FROM loan_applications la
         LEFT JOIN loan_products lp ON la.product_id = lp.id
         WHERE la.ref_id = $1`,
        [refId]
      );

      return res.json({
        success: true,
        message: `Application ${refId} status updated to ${requestedStatus}`,
        data: mapApplicationRow(enriched.rows[0] || updated.rows[0]),
      });
    } catch (err) {
      if (client) {
        try {
          await client.query('ROLLBACK');
        } catch {
          // ignore rollback error
        }
      }
      outcome = 'error';
      console.error('Failed to update application status:', err);
      return res.status(500).json({ success: false, error: 'Failed to update application status.' });
    } finally {
      if (client) client.release();
      metric('loan_applications.status_updated', 1, { outcome, status: requestedStatus });
      metric('db.query.duration_ms', performance.now() - startedAt, {
        operation: 'update_application_status',
        outcome,
      });
    }
  }
);

// =========================================================================
// CUSTOMER & INVESTOR INQUIRIES (Public Intake + Staff Inbox Management)
// =========================================================================

// GET Inquiries (Protected: authenticated staff only)
app.get('/api/v1/inquiries', requireStaffAuth, async (req, res) => {
  const startedAt = performance.now();
  let outcome = 'success';

  try {
    const db = req.db;
    const { status, search } = req.query;
    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      if (status === 'open') {
        conditions.push(`status IN ('Open', 'In Progress')`);
      } else if (status === 'resolved') {
        conditions.push(`status IN ('Resolved', 'Closed')`);
      } else {
        params.push(status);
        conditions.push(`LOWER(status) = LOWER($${params.length})`);
      }
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(ticket_id ILIKE $${idx} OR full_name ILIKE $${idx} OR email ILIKE $${idx} OR phone ILIKE $${idx} OR category ILIKE $${idx} OR message ILIKE $${idx})`
      );
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await db.query(
      `SELECT *
       FROM contact_inquiries
       ${whereClause}
       ORDER BY created_at DESC`,
      params
    );

    const data = result.rows.map(mapInquiryRow);
    return res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err) {
    outcome = 'error';
    console.error('Failed to list inquiries:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve customer inquiries.' });
  } finally {
    metric('db.query.duration_ms', performance.now() - startedAt, {
      operation: 'list_inquiries',
      outcome,
    });
  }
});

// PATCH Update Inquiry Status & Staff Notes (Protected: Credit Officers, Managers, Admins)
app.patch(
  '/api/v1/inquiries/:ticketId/status',
  requireStaffAuth,
  requireStaffRole(...REVIEWER_ROLES),
  async (req, res) => {
    const startedAt = performance.now();
    let outcome = 'success';
    const requestedStatus = String(req.body?.status || '').trim();

    if (!ALLOWED_INQUIRY_STATUSES.includes(requestedStatus)) {
      return res.status(400).json({
        success: false,
        error: `Invalid inquiry status. Allowed values: ${ALLOWED_INQUIRY_STATUSES.join(', ')}`,
      });
    }

    try {
      const db = req.db;
      const { ticketId } = req.params;
      const notes = req.body?.notes !== undefined ? String(req.body.notes).trim() : null;

      const updated = await db.query(
        `UPDATE contact_inquiries
         SET status = $1,
             staff_notes = COALESCE($2, staff_notes),
             handled_by_id = $3,
             handled_by = $4,
             updated_at = CURRENT_TIMESTAMP
         WHERE UPPER(ticket_id) = UPPER($5)
         RETURNING *`,
        [requestedStatus, notes, req.staffUser.id, req.staffUser.fullName, ticketId]
      );

      if (updated.rowCount === 0) {
        outcome = 'not_found';
        return res.status(404).json({ success: false, error: 'Inquiry ticket not found.' });
      }

      return res.json({
        success: true,
        message: `Inquiry ${updated.rows[0].ticket_id} updated to ${requestedStatus}.`,
        data: mapInquiryRow(updated.rows[0]),
      });
    } catch (err) {
      outcome = 'error';
      console.error('Failed to update inquiry status:', err);
      return res.status(500).json({ success: false, error: 'Failed to update inquiry status.' });
    } finally {
      metric('inquiries.status_updated', 1, { outcome, status: requestedStatus });
      metric('db.query.duration_ms', performance.now() - startedAt, {
        operation: 'update_inquiry_status',
        outcome,
      });
    }
  }
);

// POST Contact Inquiries (Public)
app.post('/api/v1/inquiries', guardInquiries, limitInquiries, async (req, res) => {
  const startedAt = performance.now();
  let outcome = 'success';

  try {
    const db = await getDbOrRespond(res);
    if (!db) return;

    const body = req.body || {};
    const fullName = String(body.fullName || body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const category = String(body.category || body.subject || 'General Customer Inquiry').trim();
    const message = String(body.message || '').trim();

    if (!fullName || !email || !message) {
      outcome = 'validation_error';
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: fullName, email, message',
      });
    }

    const ticketId = `TKT-${crypto.randomInt(100000, 999999)}`;
    const result = await db.query(
      `INSERT INTO contact_inquiries (ticket_id, full_name, phone, email, category, message)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [ticketId, fullName, phone, email, category, message]
    );

    return res.status(201).json({
      success: true,
      message: 'Inquiry received and logged. A representative will contact you within 24 business hours.',
      ticketId,
      data: mapInquiryRow(result.rows[0]),
    });
  } catch (err) {
    outcome = 'error';
    console.error('Failed to submit inquiry:', err);
    return res.status(500).json({ success: false, error: 'Failed to submit inquiry.' });
  } finally {
    metric('inquiries.submitted', 1, { outcome });
    metric('db.query.duration_ms', performance.now() - startedAt, {
      operation: 'create_inquiry',
      outcome,
    });
  }
});

// Ensure API errors always return JSON
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, error: 'Invalid JSON request payload.' });
  }
  console.error('Unhandled API error:', err);
  return res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error.',
  });
});

export default app;

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (!process.env.VERCEL && isDirectExecution) {
  app.listen(PORT, () => {
    console.log(`[Ethio Microcredit API] Server running on http://localhost:${PORT}`);
    console.log(`[Health Endpoint] http://localhost:${PORT}/api/health`);
  });
}
