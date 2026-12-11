const express = require('express');
const router = express.Router();

const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');

const questionRoutes = require('../features/question-management/routes/teacherQuestion.routes');
const dashboardRoutes = require('../features/dashboard/routes/teacherDashboard.routes');
const reviewRoutes = require('../features/submissions-review/routes/teacherReview.routes');
const classroomRoutes = require('../features/classroom/routes/classroom.routes');
const assessmentRoutes = require('../features/assessment-management/routes/teacherAssessment.routes');

// Teacher routes require authentication and teacher or admin role
router.use(authenticate, authorize('teacher', 'admin'));
router.use(require('../../shared/middleware/microHubAccess').hubAuthor);

// Compose feature routers
router.use('/', questionRoutes);
router.use('/', dashboardRoutes);
router.use('/', reviewRoutes);
router.use('/', classroomRoutes);
router.use('/', assessmentRoutes);

module.exports = router;

