const express = require('express');
const router = express.Router();

const {
  createQuestion,
  getMyQuestions,
  getQuestionTags,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/teacherQuestion.controller');

const validate = require('../../../../shared/middleware/validate');
const {
  createQuestionValidators,
  updateQuestionValidators,
} = require('../validators/question.validator');

router.post('/questions', createQuestionValidators, validate, createQuestion);
router.get('/questions', getMyQuestions);
router.get('/questions/tags', getQuestionTags);
router.get('/questions/:id', getQuestionById);
router.patch('/questions/:id', updateQuestionValidators, validate, updateQuestion);
router.delete('/questions/:id', deleteQuestion);

module.exports = router;

