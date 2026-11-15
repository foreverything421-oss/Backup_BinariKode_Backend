const express = require('express');
const router = express.Router();

const authenticate = require('../../shared/middleware/authenticate');

const dashboardRoutes = require('../features/dashboard/routes/studentDashboard.routes');
const catalogRoutes = require('../features/problem-catalog/routes/catalog.routes');
const workspaceRoutes = require('../features/code-workspace/routes/execution.routes');
const submissionRoutes = require('../features/submissions/routes/submission.routes');

// All student endpoints require authentication
router.use(authenticate);

// Compose feature routers
router.use('/', dashboardRoutes);
router.use('/', catalogRoutes);
router.use('/', workspaceRoutes);
router.use('/', submissionRoutes);

module.exports = router;

