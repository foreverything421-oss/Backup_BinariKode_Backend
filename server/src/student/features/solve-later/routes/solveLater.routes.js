const router = require('express').Router();
const authorize = require('../../../../shared/middleware/authorize');
const ApiError = require('../../../../shared/utils/ApiError');
const { solveLaterLimiter } = require('../../../../shared/middleware/rateLimiter');
const validate = require('../validators/solveLater.validator');
const { handle } = require('../controllers/solveLater.controller');
router.use('/solve-later', authorize('student'), (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
// Cookie mutations must come from a configured frontend or the same origin.
function mutationOrigin(req, res, next) {
  const origin = req.get('origin');
  const allowed = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(s => s.trim().replace(/\/$/, ''));
  const sameOrigin = `${req.protocol}://${req.get('host')}`;
  if (req.get('sec-fetch-site') === 'cross-site' && !allowed.includes(origin)) return next(new ApiError(403, 'Origin not allowed.'));
  if (origin && origin !== sameOrigin && !allowed.includes(origin)) return next(new ApiError(403, 'Origin not allowed.'));
  if (req.cookies?.token && !origin && req.get('sec-fetch-site') !== 'same-origin') return next(new ApiError(403, 'Origin required.'));
  next();
}
router.get('/solve-later', validate('list'), handle('list'));
router.get('/solve-later/status', validate('status'), handle('status'));
router.put('/solve-later/:questionId', mutationOrigin, solveLaterLimiter, validate('mutation'), handle('save'));
router.delete('/solve-later/:questionId', mutationOrigin, solveLaterLimiter, validate('mutation'), handle('remove'));
module.exports = router;
