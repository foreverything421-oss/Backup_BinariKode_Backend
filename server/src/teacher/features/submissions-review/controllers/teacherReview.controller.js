const reviewService = require('../services/teacherReview.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * GET /api/v1/teacher/questions/:id/submissions
 */
const getQuestionSubmissions = asyncHandler(async (req, res) => {
  const result = await reviewService.listQuestionSubmissions(req.params.id, req.user, req.query);
  return res.status(200).json(
    new ApiResponse(200, result, 'Question submissions retrieved.')
  );
});

/**
 * GET /api/v1/teacher/submissions/:id
 */
const getSubmissionDetails = asyncHandler(async (req, res) => {
  const submission = await reviewService.getSubmissionDetailsForReview(req.params.id, req.user);
  return res.status(200).json(
    new ApiResponse(200, submission, 'Submission details retrieved.')
  );
});

/**
 * PATCH /api/v1/teacher/submissions/:id/review
 */
const reviewSubmission = asyncHandler(async (req, res) => {
  const submission = await reviewService.submitReview(req.params.id, req.user, req.body);
  return res.status(200).json(
    new ApiResponse(200, submission, 'Submission review saved successfully.')
  );
});

module.exports = {
  getQuestionSubmissions,
  getSubmissionDetails,
  reviewSubmission,
};

