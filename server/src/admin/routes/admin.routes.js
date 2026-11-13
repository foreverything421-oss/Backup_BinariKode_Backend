const express = require('express');
const router = express.Router();

const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');

const dashboardRoutes = require('../features/dashboard/routes/adminDashboard.routes');
const allowlistRoutes = require('../features/email-allowlist/routes/allowlist.routes');
const userManagementRoutes = require('../features/user-management/routes/userManagement.routes');

// All admin routes require authentication and 'admin' role
router.use(authenticate, authorize('admin'));

// Compose feature routers
router.use('/', dashboardRoutes);
router.use('/', allowlistRoutes);
router.use('/', userManagementRoutes);

module.exports = router;

