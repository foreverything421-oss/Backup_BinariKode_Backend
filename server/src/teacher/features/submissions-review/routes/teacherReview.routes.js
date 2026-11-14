const express = require('express');
const router = express.Router();

const {
  getQuestionSubmissions,
  getSubmissionDetails,
  reviewSubmission,
} = require('../controllers/teacherReview.controller');

router.get('/questions/:id/submissions', getQuestionSubmissions);
router.get('/submissions/:id', getSubmissionDetails);
router.patch('/submissions/:id/review', reviewSubmission);

module.exports = router;

