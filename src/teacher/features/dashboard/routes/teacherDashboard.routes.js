const express = require('express');
const router = express.Router();
const { getQuestionDashboard } = require('../controllers/teacherDashboard.controller');

router.get('/questions/:id/dashboard', getQuestionDashboard);

module.exports = router;

