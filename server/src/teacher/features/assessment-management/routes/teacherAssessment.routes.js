const express = require('express');
const router = express.Router();
const assessmentController = require('../controllers/teacherAssessment.controller');
const authorize = require('../../../../shared/middleware/authorize');

router.post('/assessments', assessmentController.createAssessment);
router.get('/assessments/audience-options', assessmentController.getAudienceOptions);
router.get('/assessments', assessmentController.getMyAssessments);
router.get('/assessments/:id', assessmentController.getAssessmentById);
router.put('/assessments/:id', assessmentController.updateAssessment);
router.delete('/assessments/:id', assessmentController.deleteAssessment);
router.get('/assessments/:id/results', assessmentController.getAssessmentResults);
router.post('/assessments/:id/sessions/:sessionId/unterminate', authorize('teacher'), assessmentController.unterminateStudentSession);

module.exports = router;
