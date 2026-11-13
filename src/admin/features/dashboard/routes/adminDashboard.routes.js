const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/adminDashboard.controller');

router.get('/stats', getStats);

module.exports = router;

