const ApiError = require('../../shared/utils/ApiError');

// Match the existing cookie-mutation policy, including dedicated platform cookies.
module.exports = function classificationWriteGuard(req, _res, next) {
  const origin = req.get('origin');
  const allowed = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(value => value.trim().replace(/\/$/, ''));
  const sameOrigin = `${req.protocol}://${req.get('host')}`;
  if ((origin && origin !== sameOrigin && !allowed.includes(origin)) ||
      (req.get('sec-fetch-site') === 'cross-site' && !allowed.includes(origin))) {
    return next(new ApiError(403, 'Origin not allowed.'));
  }
  if ((req.cookies?.token || req.cookies?.platformToken) && !origin && req.get('sec-fetch-site') !== 'same-origin') {
    return next(new ApiError(403, 'Origin required.'));
  }
  if (!req.is('application/json')) return next(new ApiError(415, 'JSON request required.'));
  next();
};
