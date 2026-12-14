const express = require('express');
const router = express.Router();

const authenticate = require('../../shared/middleware/authenticate');

const dashboardRoutes = require('../features/dashboard/routes/studentDashboard.routes');
const catalogRoutes = require('../features/problem-catalog/routes/catalog.routes');
const workspaceRoutes = require('../features/code-workspace/routes/execution.routes');
const submissionRoutes = require('../features/submissions/routes/submission.routes');
const assessmentRoutes = require('../features/assessment/routes/studentAssessment.routes');
const teacherRoutes = require('../features/teachers/routes/studentTeachers.routes');

// All student endpoints require authentication
router.use(authenticate);
// Authenticated question, execution and history responses must not enter browser/proxy caches.
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

// Enforce mandatory academic profile completion for students
router.use((req, res, next) => {
  if (req.user && req.user.role === 'student' && req.tenant?.kind !== 'micro_hub') {
    const isComplete =
      req.user.isProfileComplete ||
      Boolean(req.user.rollNumber && req.user.passingYear && req.user.section);
    if (!isComplete) {
      return res.status(403).json({
        success: false,
        profileIncomplete: true,
        message:
          'Please complete your academic profile (Roll Number, Batch Year, and Section) before accessing student resources.',
      });
    }
  }
  next();
});

// Compose feature routers
router.use('/', require('../features/solve-later/routes/solveLater.routes'));
router.use('/', dashboardRoutes);
router.use('/', catalogRoutes);
router.use('/', workspaceRoutes);
router.use('/', submissionRoutes);
router.use('/', assessmentRoutes);
router.use('/', teacherRoutes);
router.use('/learning', require('../features/learning/routes/learning.routes'));

module.exports = router;

