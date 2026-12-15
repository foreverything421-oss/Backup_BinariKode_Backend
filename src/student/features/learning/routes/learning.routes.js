const router = require('express').Router();
const { param } = require('express-validator');
const authorize = require('../../../../shared/middleware/authorize');
const validate = require('../../../../shared/middleware/validate');
const { ROLES } = require('../../../../shared/utils/constants');
const controller = require('../controllers/learning.controller');
const assessController = require('../../learning-assessments/controllers/learningAssessment.controller');

router.use(authorize(ROLES.STUDENT));

router.get('/state', controller.getLearningState);

// Every other learning endpoint is unreachable until the rollout flag is enabled.
const { LEARNING_ROLLOUT_ENABLED } = require('../services/learningPipeline.service');
router.use((req, res, next) => (LEARNING_ROLLOUT_ENABLED() ? next()
  : res.status(403).json({ success: false, message: 'Personalized learning is not enabled.' })));

router.post('/onboarding', controller.submitOnboarding);
router.patch('/preferences/companies', controller.updateTargetCompanies);
router.post('/roadmap/generate', controller.generateRoadmap);
router.get('/daily-plan', controller.getDailyPlan);
router.get('/revisions/due', controller.getDueRevisions);
router.get('/lessons', controller.listLessons);
router.get('/lessons/:lessonId', [param('lessonId').matches(/^lesson_[a-z0-9_-]{1,80}$/), validate], controller.getLesson);
router.get('/practice-mcqs', controller.listPracticeMcqs);
router.post('/practice-mcqs/:masterQuestionId/answer', [param('masterQuestionId').matches(/^mq_[a-z0-9_-]{1,120}$/), validate], controller.answerPracticeMcq);

// Learning assessments (diagnostics, foundation completion, topic mastery, level promotion, remedial)
router.get('/assessments/active', assessController.getActiveAssessment);
router.get('/assessments/history', assessController.getAssessmentHistory);
router.post('/assessments/start', assessController.startAssessment);
router.patch('/assessments/:attemptId/autosave', [param('attemptId').isMongoId(), validate], assessController.autosaveAssessment);
router.post('/assessments/:attemptId/items/:itemId/run', [param('attemptId').isMongoId(), validate], assessController.runCodingItem);
router.post('/assessments/:attemptId/submit', [param('attemptId').isMongoId(), validate], assessController.submitAssessment);
router.post('/assessments/:attemptId/violation', [param('attemptId').isMongoId(), validate], assessController.recordViolation);

module.exports = router;
