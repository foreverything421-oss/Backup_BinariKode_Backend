const express = require('express');
const router = express.Router();
const { runCustomCode } = require('../controllers/execution.controller');
const { runLimiter } = require('../../../../shared/middleware/rateLimiter');

router.post('/questions/:id/run', runLimiter, runCustomCode);

module.exports = router;

