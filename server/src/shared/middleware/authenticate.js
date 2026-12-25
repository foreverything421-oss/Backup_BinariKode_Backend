const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const PlatformUser = require('../../models/PlatformUser');
const { runAsPlatform } = require('../context/tenantContext');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const cacheService = require('../services/cacheService');
const { recordUserActivity } = require('../services/activityTracker');
const { revokedTokenKey } = require('../../auth/utils/token.util');

const authenticate = asyncHandler(async (req, res, next) => {
  // Extract token from httpOnly cookie or Authorization header (for dev/testing)
  let token = req.cookies?.token || req.cookies?.platformToken;

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(401, 'Access denied. No token provided.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Token expired. Please log in again.');
    }
    throw new ApiError(401, 'Invalid token. Please log in again.');
  }

  // Tokens explicitly logged out stay rejected until they expire
  if (await cacheService.get(revokedTokenKey(token))) {
    throw new ApiError(401, 'Session has been logged out. Please log in again.');
  }

  // Multi-Tenant Isolation Defense:
  // If request is bound to a tenant, ensure the token strictly matches this tenant's collegeId
  if (req.tenant && decoded.collegeId && !decoded.isPlatform) {
    if (decoded.collegeId.toString() !== req.tenant._id.toString()) {
      throw new ApiError(401, 'Tenant mismatch: Session token belongs to a different college.');
    }
  }

  // Platform (super admin) accounts live in a separate collection, outside any tenant
  if (decoded.isPlatform || decoded.role === 'super_admin') {
    const pid = decoded.platformUserId || decoded.userId;
    const platformUser = await runAsPlatform(async () => {
      const pu = await PlatformUser.findById(pid).select('-passwordHash');
      if (pu) return pu;
      const u = await User.findById(pid).select('-passwordHash');
      return u && u.role === 'super_admin' ? u : null;
    });
    if (platformUser) {
      if (platformUser.isActive === false) {
        throw new ApiError(403, 'Your account has been deactivated. Contact the administrator.');
      }
      if (decoded.tokenVersion !== undefined && decoded.tokenVersion !== (platformUser.tokenVersion || 0)) {
        throw new ApiError(401, 'Session has expired or was revoked. Please log in again.');
      }
      req.user = platformUser;
      recordUserActivity({ _id: platformUser._id, role: 'super_admin' });
      return next();
    }
  }

  // Authorization state must be current: cached users can retain revoked sessions,
  // roles or department access after an administrative change.
  const userDoc = await User.findById(decoded.userId).select('-passwordHash -avatar').lean();

  if (!userDoc) {
    throw new ApiError(401, 'User no longer exists.');
  }

  const user = userDoc instanceof User ? userDoc : new User(userDoc);

  // Additional double-check that the fetched user belongs to the active tenant
  if (req.tenant && user.collegeId && user.collegeId.toString() !== req.tenant._id.toString()) {
    throw new ApiError(401, 'Tenant mismatch: User does not belong to this college.');
  }

  // Immediate token revocation check (e.g. role change, password reset, or admin force-logout)
  // A token without a version counts as version 0, so it cannot skip revocation
  if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
    throw new ApiError(401, 'Session has expired or was revoked. Please log in again.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact the administrator.');
  }

  // Multi-Tenant Suspension & Deletion Check
  if (req.tenant && (req.tenant.status === 'suspended' || req.tenant.status === 'deleted') && user.role !== 'super_admin') {
    throw new ApiError(
      403,
      req.tenant.status === 'deleted'
        ? 'This organization has been deactivated and is scheduled for deletion. Please contact platform administration.'
        : 'This organization has been suspended. Please contact platform administration.'
    );
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, 'Please verify your email address before accessing this resource.');
  }
  await require('../policies/microHubPolicy').assertHubMembership(user, req.tenant);

  req.user = user;
  recordUserActivity(user);

  // Server-side forced password change enforcement
  if (user.mustChangePassword) {
    const originalUrl = req.originalUrl || req.url || '';
    const cleanPath = originalUrl.split('?')[0];
    const isWhitelisted =
      cleanPath.endsWith('/auth/me') ||
      cleanPath.endsWith('/auth/first-time-password') ||
      cleanPath.endsWith('/auth/change-password') ||
      cleanPath.endsWith('/auth/logout');

    if (!isWhitelisted) {
      return res.status(403).json({
        success: false,
        statusCode: 403,
        code: 'PASSWORD_CHANGE_REQUIRED',
        message: 'Temporary password in use. You must set a permanent password before accessing this resource.',
      });
    }
  }

  next();
});

module.exports = authenticate;
