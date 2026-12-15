const catalogService = require('../services/catalog.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');
const companyCatalog = require('../services/companyCatalog.service');

const getCompanies = asyncHandler(async (req, res) => {
  const companies = await companyCatalog.listCompanies();
  res.json(new ApiResponse(200, { companies }, 'Companies retrieved.'));
});

/**
 * GET /api/v1/questions or /api/v1/student/questions
 */
const getPublishedQuestions = asyncHandler(async (req, res) => {
  const queryParams = {
    ...req.query,
    collegeSettings: req.tenant?.settings || {},
  };
  const result = await catalogService.listPublishedQuestions(req.user, queryParams);
  return res.status(200).json(
    new ApiResponse(200, result, 'Published questions retrieved successfully.')
  );
});

/**
 * GET /api/v1/questions/:id or /api/v1/student/questions/:id
 */
const getPublicQuestionById = asyncHandler(async (req, res) => {
  const result = await catalogService.getPublishedQuestionDetail(
    req.params.id,
    req.user,
    req.tenant?.settings || {}
  );
  return res.status(200).json(
    new ApiResponse(200, result, 'Question details retrieved.')
  );
});

module.exports = {
  getCompanies,
  getPublishedQuestions,
  getPublicQuestionById,
};

