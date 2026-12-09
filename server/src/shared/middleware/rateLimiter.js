const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = rateLimit;
const jwt = require('jsonwebtoken');
const { redis, isRedisConnected } = require('../config/redis');
const ApiError = require('../utils/ApiError');

let limiterSeq = 0;

/**
 * Hybrid Redis + In-Memory Store for express-rate-limit v8.
 * Uses Redis across multi-instance deployments and falls back cleanly when Redis is offline.
 */
class HybridRateLimitStore {
  constructor(prefix) {
    this.prefix = prefix || `lim_${++limiterSeq}`;
    this.windowMs = 60000;
    this.mem = new Map();
    this.localKeys = false;
  }

  init(options) {
    this.windowMs = options.windowMs;
    const sweepMs = Math.min(Math.max(this.windowMs, 30000), 300000);
    const timer = setInterval(() => {
      const now = Date.now();
      for (const [k, v] of this.mem.entries()) {
        if (v.resetAt <= now) this.mem.delete(k);
      }
    }, sweepMs);
    if (typeof timer.unref === 'function') timer.unref();
  }

  _memIncrement(key) {
    const now = Date.now();
    let entry = this.mem.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { totalHits: 0, resetAt: now + this.windowMs };
      this.mem.set(key, entry);
    }
    entry.totalHits += 1;
    return { totalHits: entry.totalHits, resetTime: new Date(entry.resetAt) };
  }

  async increment(key) {
    // Keep a local floor across Redis connect/disconnect transitions.
    const local = this._memIncrement(key);
    if (isRedisConnected()) {
      try {
        const redisKey = `rl:${this.prefix}:${key}`;
        const results = await redis.multi().incr(redisKey).pttl(redisKey).exec();
        const totalHits = Number(results?.[0]?.[1] || 1);
        let pttl = Number(results?.[1]?.[1] ?? -1);
        if (pttl < 0) {
          await redis.pexpire(redisKey, this.windowMs);
          pttl = this.windowMs;
        }
        return { totalHits: Math.max(totalHits, local.totalHits), resetTime: new Date(Math.max(Date.now() + pttl, local.resetTime.getTime())) };
      } catch {
        // Fall through to local store
      }
    }
    return local;
  }

  async decrement(key) {
    const entry = this.mem.get(key);
    if (entry && entry.totalHits > 0) entry.totalHits -= 1;
    if (isRedisConnected()) {
      try {
        const redisKey = `rl:${this.prefix}:${key}`;
        const remaining = await redis.decr(redisKey);
        if (remaining <= 0) await redis.del(redisKey);
        return;
      } catch {
        // Fall through
      }
    }
  }

  async resetKey(key) {
    this.mem.delete(key);
    if (isRedisConnected()) {
      try {
        await redis.del(`rl:${this.prefix}:${key}`);
      } catch {
        // ignore
      }
    }
  }
}

const extractVerifiedUserId = (req) => {
  try {
    const authHeader = req.headers?.authorization;
    const raw =
      (authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null) ||
      req.cookies?.token ||
      req.cookies?.platformToken;
    if (!raw || !process.env.JWT_SECRET) return null;
    const decoded = jwt.verify(raw, process.env.JWT_SECRET);
    return decoded?.userId || decoded?.platformUserId || null;
  } catch {
    return null;
  }
};

/**
 * Standard 429 response handler conforming to ApiError format.
 */
const rateLimitHandler = (customMessage) => (req, res, next, options) => {
  const windowSeconds = Math.ceil(options.windowMs / 1000);
  res.set('Retry-After', String(windowSeconds));
  const message =
    customMessage ||
    options.message?.message ||
    options.message ||
    'Too many requests. Please wait before trying again.';
  return next(new ApiError(429, message));
};

/**
 * User-Scoped Limiter (for authenticated endpoints)
 * Prevents "College Computer Lab" IP collisions:
 * Every student in a computer lab sharing the same NAT public IP has an independent quota keyed by req.user._id.
 */
const createUserKeyLimiter = ({ windowMs, max, message, skipFailedRequests = false }) =>
  rateLimit({
    windowMs,
    max,
    message: { success: false, message },
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipFailedRequests,
    validate: false,
    store: new HybridRateLimitStore(`u_${++limiterSeq}`),
    keyGenerator: (req) => {
      if (req.user && req.user._id) {
        return `user:${req.user._id}`;
      }
      return `ip:${ipKeyGenerator(req.ip)}`;
    },
    handler: rateLimitHandler(message),
  });

/**
 * Composite Auth Limiter (for unauthenticated auth/login/otp endpoints)
 * Keyed by: req.ip + email (from body or query)
 * Prevents one student with failed attempts from locking out an entire college lab.
 */
const createCompositeAuthLimiter = ({ windowMs, max, message, keyField = 'email' }) =>
  rateLimit({
    windowMs,
    max,
    message: { success: false, message },
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    validate: false,
    store: new HybridRateLimitStore(`a_${++limiterSeq}`),
    keyGenerator: (req) => {
      const email = (
        req.body?.[keyField] ||
        req.query?.[keyField] ||
        ''
      )
        .toString()
        .toLowerCase()
        .trim();
      return `${ipKeyGenerator(req.ip)}:${email || 'anonymous'}`;
    },
    handler: rateLimitHandler(message),
  });

/**
 * IP-Based Limiter (for global shield and public account creation)
 */
const createIpLimiter = ({ windowMs, max, message, skip, keyGenerator }) =>
  rateLimit({
    windowMs,
    max,
    message: { success: false, message },
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip,
    validate: false,
    store: new HybridRateLimitStore(`i_${++limiterSeq}`),
    keyGenerator: keyGenerator || ((req) => ipKeyGenerator(req.ip)),
    handler: rateLimitHandler(message),
  });

// ─────────────────────────────────────────────────────────────────────────────
// TIER 1: AUTHENTICATION & EMAIL QUOTA LIMITERS (Preserves 300 Brevo emails/day)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Login attempts: max 10 failed/repeated attempts per 15 min per IP + email pair
 */
const loginLimiter = createCompositeAuthLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts for this account. Please try again in 15 minutes.',
});

/**
 * Registration attempts: max 15 account creations per hour per IP
 */
const registerLimiter = createIpLimiter({
  windowMs: 60 * 60 * 1000,
  max: 15,
  message: 'Too many registration attempts from this network. Please try again later.',
});

/**
 * OTP Resend cooldown: max 2 requests per 60 seconds per IP + email
 * Protects Brevo free-tier quota (300 emails/day) from automated depletion.
 */
const otpResendLimiter = createCompositeAuthLimiter({
  windowMs: 60 * 1000,
  max: 2,
  message: 'Please wait at least 60 seconds before requesting another verification code.',
});

/**
 * OTP Verification attempts: max 10 attempts per 15 min per IP + email
 * Prevents brute-forcing 6-digit OTP codes.
 */
const otpVerifyLimiter = createCompositeAuthLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many verification attempts. Please wait 15 minutes or request a new OTP.',
});

/**
 * Forgot password: 3 requests / 15 min per IP + email, and 20 / hour per IP (anti email-bombing)
 */
const forgotPasswordLimiter = createCompositeAuthLimiter({
  windowMs: 15 * 60 * 1000,
  max: 3,
  message: 'Too many password reset requests. Please try again in 15 minutes.',
});
const forgotPasswordIpLimiter = createIpLimiter({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: 'Too many password reset requests from this network. Please try again later.',
});

/**
 * Reset password submit: 5 attempts / 15 min per IP
 */
const resetPasswordLimiter = createIpLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many password reset attempts. Please try again in 15 minutes.',
});

// ─────────────────────────────────────────────────────────────────────────────
// TIER 2: CODE EXECUTION & JUDGE0 COMPUTE LIMITERS (User-Scoped)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Run Code: max 12 runs per minute per student
 * Protects local child processes and Judge0 compiler from CPU starvation.
 */
const runCodeLimiter = createUserKeyLimiter({
  windowMs: 60 * 1000,
  max: 12,
  message: 'Too many code run requests. Please wait a moment before running again.',
});

/**
 * Code Submissions: max 4 submissions per minute per student
 * Each submission executes 10-20 hidden test cases.
 */
const submitCodeLimiter = createUserKeyLimiter({
  windowMs: 60 * 1000,
  max: 4,
  message: 'Too many submissions. Please wait a moment before submitting again.',
});

// ─────────────────────────────────────────────────────────────────────────────
// TIER 3: LIVE EXAMS & ASSESSMENT SAFE-ZONE LIMITERS (User-Scoped)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Exam Autosave: high capacity 60 requests/min per student
 * Allows continuous background draft syncing without losing student work.
 */
const examAutosaveLimiter = createUserKeyLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'Autosave frequency too high. Syncing in progress.',
});

/**
 * Exam Violation events: max 30 events/min per student
 */
const examViolationLimiter = createUserKeyLimiter({
  windowMs: 60 * 1000,
  max: 30,
  message: 'Too many violation events recorded in a short window.',
});

// ─────────────────────────────────────────────────────────────────────────────
// TIER 4: HEAVY OPERATIONS & BULK IMPORTS (User-Scoped)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Bulk CSV imports: max 6 file uploads per 10 min per admin/HOD
 */
const bulkImportLimiter = createUserKeyLimiter({
  windowMs: 10 * 60 * 1000,
  max: 6,
  message: 'Too many bulk import attempts. Please wait before uploading another file.',
});

/**
 * Faculty & Student Invitations: max 15 invite emails per minute per HOD/Admin
 */
const inviteEmailLimiter = createUserKeyLimiter({
  windowMs: 60 * 1000,
  max: 15,
  message: 'Invitation rate limit reached. Please wait a moment before sending more invitations.',
});

// ─────────────────────────────────────────────────────────────────────────────
// TIER 5: GLOBAL API SHIELD
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Global API Limiter: 1,500 requests per 15 minutes per IP (~100 req/min)
 * Accommodates campus labs while dropping DDoS flood attacks.
 * Automatically skips live exam autosaves and violation heartbeats.
 */
// Polling-friendly: ~1 request / 5s per user is plenty for a 30-60s poll interval
const notificationLimiter = createUserKeyLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'Too many notification requests. Please slow down.',
});

const globalApiLimiter = createIpLimiter({
  windowMs: 15 * 60 * 1000,
  // Per-user quota once authenticated so 500+ students behind 1 college NAT IP never trigger 429s
  max: (req) => (extractVerifiedUserId(req) ? 1500 : 5000),
  keyGenerator: (req) => {
    const uid = extractVerifiedUserId(req);
    return uid ? `user:${uid}` : `ip:${ipKeyGenerator(req.ip)}`;
  },
  message: 'Too many requests from this network. Please try again later.',
  skip: (req) => {
    const cleanPath = (req.originalUrl || req.url || '').split('?')[0];
    // Skip health checks
    if (cleanPath === '/health' || cleanPath === '/api/health') return true;
    // Skip live exam autosaves and violation heartbeats to ensure zero exam disruption
    if (/^\/api\/v1\/(student\/)?assessments\/[a-fA-F0-9]{24}\/(autosave|violation)$/.test(cleanPath)) {
      return true;
    }
    return false;
  },
});

const solveLaterLimiter = createUserKeyLimiter({ windowMs: 60 * 1000, max: 60, message: 'Too many save requests. Please try again shortly.' });

module.exports = {
  solveLaterLimiter,
  notificationLimiter,
  // Helpers / Factory
  createUserKeyLimiter,
  createCompositeAuthLimiter,
  createIpLimiter,

  // Tier 1 Auth
  loginLimiter,
  registerLimiter,
  otpResendLimiter,
  otpVerifyLimiter,
  forgotPasswordLimiter,
  forgotPasswordIpLimiter,
  resetPasswordLimiter,

  // Tier 2 Compute
  runCodeLimiter,
  submitCodeLimiter,
  // Aliases for backward compatibility
  runLimiter: runCodeLimiter,
  submitLimiter: submitCodeLimiter,

  // Tier 3 Live Exams
  examAutosaveLimiter,
  examViolationLimiter,

  // Tier 4 Heavy Ops
  bulkImportLimiter,
  inviteEmailLimiter,

  // Tier 5 Global
  globalApiLimiter,
  apiLimiter: globalApiLimiter,
};
