const express = require('express');
const router = express.Router();
const {
  getPublishedQuestions,
  getPublicQuestionById,
} = require('../controllers/catalog.controller');

router.get('/questions', getPublishedQuestions);
router.get('/questions/:id', getPublicQuestionById);

module.exports = router;

