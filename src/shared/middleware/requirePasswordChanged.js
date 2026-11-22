const ApiError = require('../utils/ApiError');

const WHITELISTED_PATHS = new Set([
  '/auth/me',
  '/auth/first-time-password',
  '/auth/change-password',
  '/auth/logout',
]);

/**
 * Server-Side Forced Password Change Middleware
 *
 * Blocks any authenticated user whose `mustChangePassword` flag is true from
 * accessing normal platform APIs, strictly confining them to profile read,
 * logout, and password setup endpoints.
 */
function requirePasswordChanged(req, res, next) {
  if (!req.user || !req.user.mustChangePassword) {
    return next();
  }

  // Normalize path (strip /api/v1 prefix if present)
  let path = req.path || req.originalUrl || '';
  if (path.startsWith('/api/v1')) {
    path = path.slice('/api/v1'.length);
  }
  // Remove query params
  path = path.split('?')[0];

  if (WHITELISTED_PATHS.has(path)) {
    return next();
  }

  return res.status(403).json({
    success: false,
    statusCode: 403,
    code: 'PASSWORD_CHANGE_REQUIRED',
    message: 'Temporary password in use. You must set a permanent password before accessing the platform.',
  });
}

module.exports = requirePasswordChanged;
