const express = require('express');
const router = express.Router();
const { getDashboardMetrics, getDashboardInsights } = require('../controllers/studentDashboard.controller');
const authorize = require('../../../../shared/middleware/authorize');
const { ROLES } = require('../../../../shared/utils/constants');

// Student dashboard data is for student accounts only.
router.use('/dashboard', authorize(ROLES.STUDENT));

router.get('/dashboard/metrics', getDashboardMetrics);
router.get('/dashboard/insights', getDashboardInsights);

module.exports = router;

