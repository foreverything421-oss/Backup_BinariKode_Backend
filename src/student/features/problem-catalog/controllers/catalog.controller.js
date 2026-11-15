const catalogService = require('../services/catalog.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * GET /api/v1/questions or /api/v1/student/questions
 */
const getPublishedQuestions = asyncHandler(async (req, res) => {
  const result = await catalogService.listPublishedQuestions(req.user, req.query);
  return res.status(200).json(
    new ApiResponse(200, result, 'Published questions retrieved successfully.')
  );
});

/**
 * GET /api/v1/questions/:id or /api/v1/student/questions/:id
 */
const getPublicQuestionById = asyncHandler(async (req, res) => {
  const result = await catalogService.getPublishedQuestionDetail(req.params.id, req.user);
  return res.status(200).json(
    new ApiResponse(200, result, 'Question details retrieved.')
  );
});

module.exports = {
  getPublishedQuestions,
  getPublicQuestionById,
};

