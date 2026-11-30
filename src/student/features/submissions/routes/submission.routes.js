const express = require('express');
const router = express.Router();
const {
  submitCode,
  getMySubmissions,
  getMySubmissionsForQuestion,
  getSubmissionStatus,
  getSubmissionById,
} = require('../controllers/submission.controller');
const { submitLimiter } = require('../../../../shared/middleware/rateLimiter');

router.post('/questions/:id/submissions', submitLimiter, submitCode);
router.get('/submissions/mine', getMySubmissions);
router.get('/questions/:id/submissions/mine', getMySubmissionsForQuestion);
router.get('/submissions/:id/status', getSubmissionStatus);
router.get('/submissions/:id', getSubmissionById);

module.exports = router;

