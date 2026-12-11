const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const College = require('../../models/College');
const { runWithTenantContext } = require('../context/tenantContext');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const cacheService = require('../services/cacheService');

const verifyTokenSafe = (rawToken) => {
  if (!rawToken || !process.env.JWT_SECRET) return null;
  try {
    return jwt.verify(rawToken, process.env.JWT_SECRET);
  } catch {
    return null;
  }
};

// Reserved subdomains that do not represent a college tenant
const RESERVED_SUBDOMAINS = new Set([
  'www',
  'api',
  'admin',
  'platform',
  'app',
  'mail',
  'support',
  'status',
  'localhost',
  '127',
]);

// Cloud hosting provider domains that host backend APIs and should never be treated as tenant subdomains
const CLOUD_HOST_PATTERNS = [
  'railway.app',
  'up.railway.app',
  'onrender.com',
  'herokuapp.com',
  'vercel.app',
  'fly.dev',
  'netlify.app',
  'azurewebsites.net',
  'elasticbeanstalk.com',
  'ngrok.io',
  'ngrok-free.app',
  'trycloudflare.com',
];

/**
 * Extracts the tenant slug or identifier from the request:
 * 1. Host subdomain (e.g. abc-engg.platform.com -> abc-engg)
 * 2. Custom header: X-College-Code or X-Tenant-Slug or X-Tenant-Id
 * 3. Query param: ?tenant=slug or ?college=slug
 * 4. Dev fallback: 'default'
 */
function extractTenantIdentifier(req) {
  // 1. Token-based tenant resolution (extract collegeId from authenticated JWT)
  // The verified session token is the definitive ground truth for authenticated requests.
  const rawToken =
    req.cookies?.token ||
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null);

  if (rawToken) {
    const decoded = verifyTokenSafe(rawToken);
    if (decoded && (decoded.role === 'super_admin' || decoded.isPlatform)) {
      // Platform Super Admin: only bind to a specific tenant if explicitly requested
      const explicitTenant =
        req.headers['x-college-code'] ||
        req.headers['x-tenant-slug'] ||
        req.headers['x-tenant-id'] ||
        (req.query && (req.query.tenant || req.query.college || req.query.collegeId));
      if (explicitTenant) {
        return explicitTenant.toString().trim();
      }
      return 'PLATFORM';
    }
    if (decoded && decoded.collegeId) {
      // Resolve explicit tenant selections too; authenticate rejects a token for
      // another college instead of silently serving the token's original tenant.
      const explicitTenant = req.headers['x-college-code'] || req.headers['x-tenant-slug'] ||
        req.headers['x-tenant-id'] || req.query?.tenant || req.query?.college;
      return typeof explicitTenant === 'string' && explicitTenant.trim()
        ? explicitTenant.trim() : decoded.collegeId.toString();
    }
  }

  // 2. Explicit headers (useful for mobile apps, frontend clients, API callers)
  const headerTenant =
    req.headers['x-college-code'] ||
    req.headers['x-tenant-slug'] ||
    req.headers['x-tenant-id'];
  if (headerTenant && typeof headerTenant === 'string' && headerTenant.trim()) {
    return headerTenant.trim();
  }

  // 3. Query param (dev/testing convenience)
  if (req.query && (req.query.tenant || req.query.college)) {
    const q = (req.query.tenant || req.query.college).toString().trim();
    if (q) return q;
  }

  // 4. Subdomain extraction from Host header
  const host = req.hostname || req.headers.host || '';
  const cleanHost = host.split(':')[0].toLowerCase();

  const isCloudHost = CLOUD_HOST_PATTERNS.some((pattern) => cleanHost.endsWith(pattern));

  // If host is an IP, localhost, or known cloud hosting domain, do not treat as college subdomain
  if (!cleanHost.includes('localhost') && !/^\d+\.\d+\.\d+\.\d+$/.test(cleanHost) && !isCloudHost) {
    const parts = cleanHost.split('.');
    if (parts.length >= 3) {
      const subdomain = parts[0];
      if (!RESERVED_SUBDOMAINS.has(subdomain)) {
        return subdomain;
      }
    }
  }

  // 5. Fallback to default college when no tenant is explicitly identified
  return 'default';
}

// Auth endpoints that work before a session exists (the services look the user up across tenants themselves)
const PUBLIC_AUTH_PATHS = new Set([
  '/login',
  '/register',
  '/register-teacher',
  '/verify-email',
  '/verify-otp',
  '/resend-otp',
  '/resend-verification',
  '/forgot-password',
  '/forgot-password/verify',
  '/reset-password',
  '/logout',
  '/me',
]);

/**
 * Tenant Resolver Middleware
 * Loads the College document, verifies it is active, and binds the request
 * to an isolated AsyncLocalStorage tenant context.
 */
const resolveTenant = asyncHandler(async (req, res, next) => {
  // Login proves the account globally; a leftover workspace must not prevent it.
  const routePath = req.path.replace(/\/$/, '');
  if (routePath === '/auth/login' || (req.baseUrl === '/api/v1/auth' && routePath === '/login')) {
    return runWithTenantContext({ isPlatform: true }, () => next());
  }
  const sessionToken = req.cookies?.token || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);
  const session = verifyTokenSafe(sessionToken);
  // Authenticate downstream before exposing data. Workspace headers never scope
  // platform oversight or the platform administrator's own session endpoints.
  if (session && (session.isPlatform || session.role === 'super_admin') &&
      (/^\/auth(?:\/|$)/.test(req.path) || (req.method === 'GET' && /^\/(admin|college)(?:\/|$)/.test(req.path)))) {
    return runWithTenantContext({ isPlatform: true }, () => next());
  }
  const isAuthRoute =
    req.baseUrl === '/api/v1/auth' ||
    req.originalUrl?.includes('/api/v1/auth') ||
    req.path.startsWith('/auth');

  const isPublicAuthEndpoint = isAuthRoute && PUBLIC_AUTH_PATHS.has(req.path.replace(/^\/auth/, ''));

  const identifier = extractTenantIdentifier(req);

  if (identifier === 'PLATFORM') {
    return runWithTenantContext({ isPlatform: true }, () => next());
  }

  // If public auth endpoint and no specific tenant was explicitly provided in header/query,
  // allow through in platform context so auth controller/service can authenticate user
  const hasExplicitTenant = Boolean(
    req.headers['x-college-code'] ||
    req.headers['x-tenant-slug'] ||
    req.headers['x-tenant-id'] ||
    req.query?.tenant ||
    req.query?.college
  );

  if (isPublicAuthEndpoint && !hasExplicitTenant) {
    const raw =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);
    if (!verifyTokenSafe(raw)) {
      // Unauthenticated request (no token, or an expired/invalid leftover cookie) to /auth/login, /auth/me, etc. -> allow through in platform context
      return runWithTenantContext({ isPlatform: true }, () => next());
    }
  }

  // Platform super-admin sessions; let them through in platform context
  if (!identifier || identifier === 'default') {
    const raw =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);
    const d = raw ? verifyTokenSafe(raw) : null;
    if (d && (d.isPlatform || d.role === 'super_admin')) {
      return runWithTenantContext({ isPlatform: true }, () => next());
    }
  }

  if (!identifier) {
    throw new ApiError(
      400,
      'Tenant identifier missing. Please specify a college subdomain or X-College-Code header.'
    );
  }

  let query = {};
  if (identifier === 'default') {
    query = { $or: [{ slug: 'default-college' }, { slug: 'default' }, { code: 'default' }] };
  } else if (mongoose.Types.ObjectId.isValid(identifier)) {
    query = {
      $or: [
        { _id: identifier },
        { slug: identifier.toLowerCase() },
        { code: identifier.toLowerCase() },
      ],
    };
  } else {
    query = {
      $or: [{ slug: identifier.toLowerCase() }, { code: identifier.toLowerCase() }],
    };
  }

  const cacheKey = `tenant:college:${identifier.toString().toLowerCase()}`;
  const collegeDoc = await cacheService.remember(cacheKey, 3600, async () => {
    return College.findOne(query).lean();
  });

  if (!collegeDoc) {
    throw new ApiError(404, `College tenant "${identifier}" not found.`);
  }

  const college = collegeDoc instanceof College ? collegeDoc : new College(collegeDoc);

  if (college.status === 'suspended') {
    // Check if this is the auth login route: allow through so auth.service can check user role
    // (non-superadmins are rejected with 403 inside auth.service, super_admin is allowed)
    const isLoginEndpoint = req.originalUrl?.includes('/auth/login') || req.path === '/login';

    // Also allow if the request already carries a valid Super Admin token
    let isSuperAdmin = false;
    try {
      const authHeader = req.headers.authorization;
      const cookieToken = req.cookies?.token || req.cookies?.platformToken;
      const rawToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : cookieToken;
      if (rawToken) {
        const decoded = verifyTokenSafe(rawToken);
        if (decoded && (decoded.role === 'super_admin' || decoded.isPlatform)) {
          isSuperAdmin = true;
        }
      }
    } catch (_) {}

    if (!isLoginEndpoint && !isSuperAdmin) {
      throw new ApiError(
        403,
        'This college account is currently suspended. Please contact platform support.'
      );
    }
  }

  if (college.status === 'cancelled') {
    throw new ApiError(403, 'This college subscription has been cancelled.');
  }

  if (college.status === 'deleted') {
    throw new ApiError(403, 'This college organization has been deleted.');
  }

  // Attach resolved tenant to request
  req.tenant = college;

  // Execute downstream middleware & routes inside the tenant context
  runWithTenantContext(
    {
      collegeId: college._id,
      slug: college.slug,
      college,
      isPlatform: false,
    },
    () => {
      next();
    }
  );
});

module.exports = resolveTenant;
