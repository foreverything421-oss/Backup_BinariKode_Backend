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

