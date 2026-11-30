import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(crypto.scrypt);

export const SESSION_COOKIE_NAME = 'emc_staff_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
let devEphemeralSecret = '';

export const STAFF_ROLES = [
  'Administrator',
  'Credit Officer',
  'Branch Manager',
  'Auditor',
];

export const REVIEWER_ROLES = [
  'Administrator',
  'Credit Officer',
  'Branch Manager',
];

export function getAuthSecret() {
  const configured = (process.env.JWT_SECRET || process.env.AUTH_SECRET || '').trim();
  if (configured) return configured;

  const isProd = Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');
  if (isProd) return '';

  if (!devEphemeralSecret) {
    devEphemeralSecret = crypto.randomBytes(32).toString('hex');
    console.warn('[Auth] JWT_SECRET not set — using ephemeral development secret for this session.');
  }
  return devEphemeralSecret;
}

export function hasAuthSecret() {
  return Boolean(getAuthSecret());
}

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scryptAsync(String(password), salt, 64);
  return `scrypt$${salt}$${Buffer.from(derived).toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;

  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const derivedBuf = Buffer.from(await scryptAsync(String(password), salt, 64));

  if (expectedBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, derivedBuf);
}

function toBase64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function fromBase64Url(input) {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 ? '='.repeat(4 - (normalized.length % 4)) : '';
  return Buffer.from(normalized + pad, 'base64');
}

export function signSessionToken(user) {
  const secret = getAuthSecret();
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }

  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = toBase64Url(
    JSON.stringify({
      sub: String(user.id),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      branch: user.branch,
      iat: now,
      exp: now + SESSION_TTL_SECONDS,
    })
  );

  const signingInput = `${header}.${payload}`;
  const signature = toBase64Url(
    crypto.createHmac('sha256', secret).update(signingInput).digest()
  );

  return `${signingInput}.${signature}`;
}

export function verifySessionToken(token) {
  const secret = getAuthSecret();
  if (!secret || !token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, signatureB64] = parts;
  const signingInput = `${headerB64}.${payloadB64}`;

  try {
    const header = JSON.parse(fromBase64Url(headerB64).toString('utf8'));
    if (header?.alg !== 'HS256') return null;

    const expectedSig = crypto.createHmac('sha256', secret).update(signingInput).digest();
    const providedSig = fromBase64Url(signatureB64);

    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const payload = JSON.parse(fromBase64Url(payloadB64).toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (!payload?.sub || typeof payload.exp !== 'number' || payload.exp <= now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader = '') {
  const cookies = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function extractToken(req) {
  const authHeader = req.headers?.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers?.cookie || '');
  return cookies[SESSION_COOKIE_NAME] || '';
}

export function setSessionCookie(res, req, token) {
  const isHttps =
    req.secure ||
    req.headers?.['x-forwarded-proto'] === 'https' ||
    Boolean(process.env.VERCEL);

  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res, req) {
  const isHttps =
    req.secure ||
    req.headers?.['x-forwarded-proto'] === 'https' ||
    Boolean(process.env.VERCEL);

  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function mapStaffUserRow(row) {
  return {
    id: Number(row.id),
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    branch: row.branch,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
  };
}

export function maskApplicantName(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Applicant';
  return parts.map(p => `${p[0]}***`).join(' ');
}

export function sanitizeApplicationForPublic(app) {
  return {
    refId: app.refId,
    applicantName: maskApplicantName(app.applicantName),
    productId: app.productId,
    productNameEn: app.productNameEn,
    productNameAm: app.productNameAm,
    termMonths: app.termMonths,
    preferredBranch: app.preferredBranch,
    status: app.status,
    assignedOfficer: app.assignedOfficer,
    underwriterNotes: app.underwriterNotes,
    submissionDate: app.submissionDate,
    updatedAt: app.updatedAt,
    isPublicMasked: true,
  };
}
