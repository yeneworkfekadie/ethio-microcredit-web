import crypto from 'node:crypto';
import { checkBotId } from 'botid/server';
import { metric } from '@vercel/functions';
import { ensureDatabaseReady, hasDatabaseConfig } from './db/pool.js';

function safeMetric(name, value, tags) {
  try {
    metric(name, value, tags);
  } catch {
    // Ignore telemetry failures when running outside managed runtime
  }
}

/**
 * Extract the best-effort client IP address from proxy headers or socket info.
 */
export function getClientIp(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  let candidate = '';

  if (Array.isArray(forwarded) && forwarded.length > 0) {
    candidate = String(forwarded[0] || '');
  } else if (typeof forwarded === 'string' && forwarded.trim()) {
    candidate = forwarded.split(',')[0] || '';
  } else if (req?.headers?.['x-real-ip']) {
    candidate = String(req.headers['x-real-ip']);
  } else if (req?.ip) {
    candidate = String(req.ip);
  } else if (req?.socket?.remoteAddress) {
    candidate = String(req.socket.remoteAddress);
  }

  const normalized = candidate.trim().replace(/^::ffff:/i, '').slice(0, 64);
  return normalized || 'unknown';
}

export function buildRateLimitBucketKey(scope, identifier) {
  const cleanScope = String(scope || 'default').replace(/[^a-zA-Z0-9:_-]/g, '_').slice(0, 48);
  const digest = crypto
    .createHash('sha256')
    .update(`${cleanScope}:${String(identifier || 'unknown')}`)
    .digest('hex')
    .slice(0, 48);
  return `${cleanScope}:${digest}`;
}

/**
 * Atomically increment a persistent rate-limit counter and compute quota status.
 */
export async function evaluateRateLimit(db, { scope, identifier, limit, windowSeconds }) {
  const bucketKey = buildRateLimitBucketKey(scope, identifier);
  const query = `
    INSERT INTO rate_limit_buckets (bucket_key, hit_count, reset_at)
    VALUES ($1, 1, NOW() + make_interval(secs => $2))
    ON CONFLICT (bucket_key) DO UPDATE
      SET hit_count = CASE
            WHEN rate_limit_buckets.reset_at <= NOW() THEN 1
            ELSE rate_limit_buckets.hit_count + 1
          END,
          reset_at = CASE
            WHEN rate_limit_buckets.reset_at <= NOW() THEN NOW() + make_interval(secs => $2)
            ELSE rate_limit_buckets.reset_at
          END
    RETURNING
      hit_count,
      GREATEST(1, CEIL(EXTRACT(EPOCH FROM (reset_at - NOW())))::int) AS retry_after_seconds,
      FLOOR(EXTRACT(EPOCH FROM reset_at))::bigint AS reset_epoch
  `;

  const result = await db.query(query, [bucketKey, windowSeconds]);
  const row = result.rows?.[0] || {};
  const count = Number(row.hit_count || 1);
  const retryAfterSeconds = Math.max(1, Number(row.retry_after_seconds || windowSeconds));
  const resetEpoch = Number(row.reset_epoch || Math.floor(Date.now() / 1000) + windowSeconds);
  const remaining = Math.max(0, limit - count);
  const allowed = count <= limit;

  // Opportunistically clean up stale rate-limit windows in the background.
  if (Math.random() < 0.02) {
    db.query("DELETE FROM rate_limit_buckets WHERE reset_at < NOW() - INTERVAL '1 hour'").catch(() => {});
  }

  return {
    allowed,
    count,
    remaining,
    limit,
    retryAfterSeconds,
    resetEpoch,
  };
}

/**
 * Express middleware enforcing persistent per-IP sliding/fixed-window limits.
 */
export function createRateLimiter({
  scope,
  limit = 10,
  windowSeconds = 900,
  message,
  isConfigured = hasDatabaseConfig,
  getDb = ensureDatabaseReady,
  keyGenerator = getClientIp,
} = {}) {
  return async (req, res, next) => {
    if (!isConfigured()) {
      return next();
    }

    try {
      const db = await getDb();
      const identifier = keyGenerator(req);
      const status = await evaluateRateLimit(db, {
        scope,
        identifier,
        limit,
        windowSeconds,
      });

      res.setHeader('X-RateLimit-Limit', String(status.limit));
      res.setHeader('X-RateLimit-Remaining', String(status.remaining));
      res.setHeader('X-RateLimit-Reset', String(status.resetEpoch));

      if (!status.allowed) {
        res.setHeader('Retry-After', String(status.retryAfterSeconds));
        safeMetric('security.rate_limited', 1, { scope });
        return res.status(429).json({
          success: false,
          code: 'RATE_LIMITED',
          retryAfterSeconds: status.retryAfterSeconds,
          error:
            message ||
            `Too many requests from your network. Please wait ${status.retryAfterSeconds} seconds and try again.`,
        });
      }

      return next();
    } catch (err) {
      // Fail open on transient rate-limit store errors so genuine users are not blocked.
      console.warn(`[security] Rate limit check skipped for ${scope}:`, err?.message || err);
      return next();
    }
  };
}

/**
 * Evaluate honeypot, interaction dwell time, and automated client signals.
 */
export async function detectAutomatedSubmission(
  req,
  {
    minElapsedMs = 1200,
    checkBotIdFn = checkBotId,
    enableBotId = Boolean(process.env.VERCEL || process.env.ENABLE_BOTID_LOCAL === '1'),
    now = () => Date.now(),
  } = {}
) {
  const body = req?.body && typeof req.body === 'object' ? req.body : {};

  // 1. Honeypot trap field (left empty by genuine browsers and assistive tech)
  const trapValue = [body.companyWebsite, body.website].find(
    (val) => typeof val === 'string' && val.trim().length > 0
  );
  if (trapValue) {
    return {
      blocked: true,
      status: 403,
      code: 'BOT_DETECTED',
      reason: 'honeypot',
      error: 'Submission could not be verified. Please refresh the page and submit manually.',
    };
  }

  // 2. Minimum form interaction dwell check (tolerant of client clock skew)
  if (body.formStartedAt !== undefined && body.formStartedAt !== null && body.formStartedAt !== '') {
    const startedAt = Number(body.formStartedAt);
    if (!Number.isFinite(startedAt)) {
      return {
        blocked: true,
        status: 403,
        code: 'BOT_DETECTED',
        reason: 'invalid_timing',
        error: 'Submission could not be verified. Please refresh the page and submit manually.',
      };
    }

    const elapsedMs = now() - startedAt;
    if (elapsedMs >= 0 && elapsedMs < minElapsedMs) {
      return {
        blocked: true,
        status: 403,
        code: 'BOT_DETECTED',
        reason: 'too_fast',
        error: 'Submission occurred too quickly. Please review your entries and try again.',
      };
    }
  }

  // 3. Managed request verification when hosted runtime context is present
  if (enableBotId) {
    try {
      const verification = await checkBotIdFn({
        advancedOptions: {
          headers: req.headers,
        },
      });
      if (verification?.isBot && !verification?.bypassed) {
        return {
          blocked: true,
          status: 403,
          code: 'BOT_DETECTED',
          reason: 'bot_verification',
          error: 'Automated submission blocked. Please use a standard browser to submit your request.',
        };
      }
    } catch (err) {
      console.warn('[security] Managed bot verification skipped:', err?.message || err);
    }
  }

  return { blocked: false };
}

/**
 * Express middleware blocking automated spam on public intake endpoints.
 */
export function requireHumanSubmission(options = {}) {
  const scope = options.scope || 'public';
  return async (req, res, next) => {
    const verdict = await detectAutomatedSubmission(req, options);
    if (verdict.blocked) {
      safeMetric('security.bot_blocked', 1, { scope, reason: verdict.reason });
      return res.status(verdict.status).json({
        success: false,
        code: verdict.code,
        error: verdict.error,
      });
    }
    return next();
  };
}
