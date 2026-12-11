const express = require('express');
const router = express.Router();

const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');

const dashboardRoutes = require('../features/dashboard/routes/adminDashboard.routes');
const allowlistRoutes = require('../features/email-allowlist/routes/allowlist.routes');
const userManagementRoutes = require('../features/user-management/routes/userManagement.routes');
const departmentRoutes = require('../features/departments/routes/department.routes');
const assessmentController = require('../../teacher/features/assessment-management/controllers/teacherAssessment.controller');

// All admin routes require authentication and 'college_admin' / 'admin' role
router.use(authenticate, authorize('college_admin'));
router.use(require('../../shared/middleware/microHubAccess').hubManagementGuard);
// Platform assessment oversight must remain global even after selecting a Micro Hub.
router.use((req, res, next) => {
  if (req.user.role === 'super_admin' && req.method === 'GET' && /^\/assessments(?:\/|$)/.test(req.path)) {
    return require('../../shared/context/tenantContext').runAsPlatform(() => next());
  }
  next();
});

// Assessment oversight for College Admin
router.get('/assessments', assessmentController.getMyAssessments);
router.get('/assessments/:id', assessmentController.getAssessmentById);
router.get('/assessments/:id/results', assessmentController.getAssessmentResults);

// Compose feature routers
router.use('/', dashboardRoutes);
router.use('/', allowlistRoutes);
router.use('/', userManagementRoutes);
router.use('/', departmentRoutes);

module.exports = router;

