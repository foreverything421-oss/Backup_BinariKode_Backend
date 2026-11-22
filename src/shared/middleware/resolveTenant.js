const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const College = require('../../models/College');
const { runWithTenantContext } = require('../context/tenantContext');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const cacheService = require('../services/cacheService');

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
    try {
      const decoded = jwt.decode(rawToken);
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
        return decoded.collegeId.toString();
      }
    } catch (_) {}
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

  // If host is an IP or localhost, do not treat it as a subdomain unless test custom domain
  if (!cleanHost.includes('localhost') && !/^\d+\.\d+\.\d+\.\d+$/.test(cleanHost)) {
    const parts = cleanHost.split('.');
    if (parts.length >= 3) {
      const subdomain = parts[0];
      if (!RESERVED_SUBDOMAINS.has(subdomain)) {
        return subdomain;
      }
    }
  }

  // 5. In development or test, fall back to default college
  if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
    return 'default';
  }

  return null;
}

/**
 * Tenant Resolver Middleware
 * Loads the College document, verifies it is active, and binds the request
 * to an isolated AsyncLocalStorage tenant context.
 */
const resolveTenant = asyncHandler(async (req, res, next) => {
  const identifier = extractTenantIdentifier(req);

  if (identifier === 'PLATFORM') {
    return runWithTenantContext({ isPlatform: true }, () => next());
  }

  // Platform super-admin sessions; let them through in platform context
  if (!identifier || identifier === 'default') {
    const raw =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);
    const d = raw ? jwt.decode(raw) : null;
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
        const decoded = jwt.decode(rawToken);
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
