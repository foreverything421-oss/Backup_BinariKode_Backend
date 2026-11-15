const express = require('express');
const router = express.Router();
const { getDashboardMetrics } = require('../controllers/studentDashboard.controller');

router.get('/dashboard/metrics', getDashboardMetrics);

module.exports = router;

