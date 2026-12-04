const express = require('express');
const router = express.Router();
const assessmentController = require('../controllers/studentAssessment.controller');
const {
  examAutosaveLimiter,
  examViolationLimiter,
  runLimiter,
  submitLimiter,
} = require('../../../../shared/middleware/rateLimiter');

router.get('/assessments', assessmentController.getAssessments);
router.post('/assessments/:id/register', assessmentController.registerAssessment);
router.post('/assessments/:id/start', assessmentController.startAssessment);
router.put('/assessments/:id/autosave', examAutosaveLimiter, assessmentController.autosaveDraft);
router.post('/assessments/:id/violation', examViolationLimiter, assessmentController.recordViolation);
router.post('/assessments/:id/questions/:questionId/run', runLimiter, assessmentController.runQuestionSample);
router.post('/assessments/:id/questions/:questionId/submit', submitLimiter, assessmentController.submitQuestionCode);
router.post('/assessments/:id/submit', assessmentController.submitAssessment);
router.get('/assessments/:id/session', assessmentController.getSession);
router.get('/assessments/:id/leaderboard', assessmentController.getAssessmentLeaderboard);

module.exports = router;
