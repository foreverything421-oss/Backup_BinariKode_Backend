const jwt = require('jsonwebtoken');
const PlatformUser = require('../../models/PlatformUser');
const User = require('../../models/User');
const ApiError = require('../../shared/utils/ApiError');
const asyncHandler = require('../../shared/utils/asyncHandler');
const { runAsPlatform } = require('../../shared/context/tenantContext');
const { recordUserActivity } = require('../../shared/services/activityTracker');
const cacheService = require('../../shared/services/cacheService');
const { revokedTokenKey } = require('../../auth/utils/token.util');

/**
 * Middleware that verifies Super Admin Platform JWT and runs request in Platform Context.
 * Accepts both dedicated platformToken and app token for users with role='super_admin'.
 */
const authenticatePlatform = asyncHandler(async (req, res, next) => {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.platformToken) {
    token = req.cookies.platformToken;
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    throw new ApiError(401, 'Platform authentication required. Access token missing.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Platform session expired. Please log in again.');
    }
    throw new ApiError(401, 'Invalid platform token.');
  }

  if (await cacheService.get(revokedTokenKey(token))) {
    throw new ApiError(401, 'Session has been logged out. Please log in again.');
  }

  if (decoded.role !== 'super_admin') {
    throw new ApiError(403, 'Forbidden: Super Admin platform privileges required.');
  }

  // Look up platform user inside elevated platform context (check PlatformUser then User)
  const targetId = decoded.platformUserId || decoded.userId;
  const platformUser = await runAsPlatform(async () => {
    const pu = await PlatformUser.findById(targetId);
    if (pu) return pu;
    const u = await User.findById(targetId);
    if (u && u.role === 'super_admin') return u;
    return null;
  });

  if (!platformUser) {
    throw new ApiError(401, 'Platform user account not found.');
  }

  if (platformUser.isActive === false) {
    throw new ApiError(403, 'Platform user account has been deactivated.');
  }

  // Password change revokes older platform tokens (tokens issued before this field existed stay valid)
  if (decoded.tokenVersion !== undefined && decoded.tokenVersion !== (platformUser.tokenVersion || 0)) {
    throw new ApiError(401, 'Platform session was revoked. Please log in again.');
  }

  req.platformUser = platformUser;
  recordUserActivity({ _id: platformUser._id, role: 'super_admin' });

  // Run downstream chain inside platform context so tenantScope plugin allows multi-tenant reads/writes
  return runAsPlatform(async () => {
    return next();
  });
});

module.exports = authenticatePlatform;
