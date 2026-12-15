const express = require('express');
const router = express.Router();
const {
  getPublishedQuestions,
  getPublicQuestionById,
  getCompanies,
} = require('../controllers/catalog.controller');

router.get('/questions', getPublishedQuestions);
router.get('/questions/companies', getCompanies);
router.get('/questions/:id', getPublicQuestionById);

module.exports = router;

