const express = require('express');
const router = express.Router();

const authenticatePlatform = require('../middleware/authenticatePlatform');
const platformAuthController = require('../controllers/platformAuth.controller');
const platformCollegeController = require('../controllers/platformCollege.controller');
const platformAnalyticsController = require('../controllers/platformAnalytics.controller');
const { loginLimiter } = require('../../shared/middleware/rateLimiter');

// ─── Public Platform Routes ────────────────────────────────────────────────
router.post('/auth/login', loginLimiter, platformAuthController.login);

// ─── Protected Super Admin Platform Routes ─────────────────────────────────
router.use(authenticatePlatform);
router.use('/micro-hubs', require('./microHub.routes'));
router.use('/questions', require('./platformQuestion.routes'));
router.use('/global-questions', require('./globalQuestion.routes'));
router.use('/features', require('./featureFlag.routes'));

// Super admin notifications (platform-level inbox, no college)
router.use(
  '/notifications',
  require('../../notifications/routes/notification.routes')((req) => ({ id: req.platformUser?._id || req.user?._id, kind: 'platform' }))
);

// Auth management
router.get('/auth/me', platformAuthController.getMe);
router.post('/auth/create-admin', platformAuthController.createAdmin);
router.post('/auth/logout', platformAuthController.logout);

// Analytics & Audit
router.get('/analytics/overview', platformAnalyticsController.getOverview);
router.get('/analytics/telemetry', platformAnalyticsController.getTelemetry);
router.get('/execution-provider', require('../../shared/utils/asyncHandler')(async (req, res) => {
  const { getExecutionProviderStatus } = require('../../shared/services/judgeService');
  const ApiResponse = require('../../shared/utils/ApiResponse');
  res.json(new ApiResponse(200, await getExecutionProviderStatus()));
}));
router.put('/execution-provider', require('../../shared/utils/asyncHandler')(async (req, res) => {
  const { setExecutionProvider } = require('../../shared/services/judgeService');
  const ApiResponse = require('../../shared/utils/ApiResponse');
  const status = await setExecutionProvider(req.body?.provider, req.platformUser || req.user, req.body?.reason);
  res.json(new ApiResponse(200, status, `Execution provider switched to ${status.activeProvider}.`));
}));
router.get('/analytics/submissions-breakdown', platformAnalyticsController.getSubmissionsBreakdown);
router.get('/analytics/tenant-health', platformAnalyticsController.getTenantHealth);
router.get('/analytics/online-users', platformAnalyticsController.getOnlineUsers);
router.get('/analytics/user-activity', platformAnalyticsController.getUserActivity);
router.get('/analytics/audit-logs', platformAnalyticsController.getAuditLogs);

// Colleges lifecycle & management
router.get('/colleges', platformCollegeController.getColleges);
router.post('/colleges', require('express-validator').body('adminEmail')
  .if(require('express-validator').body('organizationType').equals('individual')).isEmail().normalizeEmail(),
require('../../shared/middleware/validate'), platformCollegeController.createCollege);
router.get('/colleges/recycle-bin', platformCollegeController.getRecycleBin);
router.get('/colleges/:id', platformCollegeController.getCollege);
router.patch('/colleges/:id', platformCollegeController.updateCollege);
router.delete('/colleges/:id', platformCollegeController.deleteCollege);
router.post('/colleges/:id/restore', platformCollegeController.restoreCollege);
router.delete('/colleges/:id/purge', platformCollegeController.purgeCollege);
router.patch('/colleges/:id/plan', platformCollegeController.updatePlan);
router.get('/colleges/:id/seats', platformCollegeController.getSeats);
router.patch('/colleges/:id/suspend', platformCollegeController.suspendCollege);
router.get('/colleges/:id/users', platformCollegeController.getCollegeUsers);
router.get('/colleges/:id/rankings', platformCollegeController.getCollegeRankings);
router.get('/colleges/:id/usage', platformAnalyticsController.getCollegeUsage);
router.post('/colleges/:id/impersonate', platformCollegeController.impersonate);
router.get('/colleges/:id/export', platformCollegeController.exportData);
router.post(
  '/colleges/:id/provision-questions',
  require('../middleware/classificationWriteGuard'),
  require('express-validator').param('id').isMongoId(),
  require('express-validator').body('mode').optional().isIn(['dry_run', 'apply']),
  require('../../shared/middleware/validate'),
  async (req, res, next) => {
    try {
      const { provisionCollegeQuestions } = require('../services/institutionSync.service');
      const result = await provisionCollegeQuestions(req.params.id, req.platformUser._id, {
        mode: req.body?.mode || 'apply',
        trigger: 'retry',
      });
      res.json(new (require('../../shared/utils/ApiResponse'))(200, result, 'Institution provisioning executed.'));
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
