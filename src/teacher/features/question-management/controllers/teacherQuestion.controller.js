const questionService = require('../services/teacherQuestion.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * POST /api/v1/teacher/questions
 */
const createQuestion = asyncHandler(async (req, res) => {
  const question = await questionService.createTeacherQuestion(req.user, req.body);
  return res
    .status(201)
    .json(new ApiResponse(201, question, 'Question created successfully.'));
});

/**
 * GET /api/v1/teacher/questions
 */
const getMyQuestions = asyncHandler(async (req, res) => {
  const result = await questionService.listTeacherQuestions(req.user, req.query);
  return res.status(200).json(
    new ApiResponse(200, result, 'Questions retrieved successfully.')
  );
});

/**
 * GET /api/v1/teacher/questions/tags
 */
const getQuestionTags = asyncHandler(async (req, res) => {
  const result = await questionService.getTeacherQuestionTags(req.user);
  return res.status(200).json(new ApiResponse(200, result, 'Question tags retrieved successfully.'));
});

/**
 * GET /api/v1/teacher/questions/:id
 */
const getQuestionById = asyncHandler(async (req, res) => {
  const question = await questionService.getTeacherQuestionById(req.params.id, req.user);
  return res.status(200).json(new ApiResponse(200, question, 'Question details retrieved.'));
});

/**
 * PATCH /api/v1/teacher/questions/:id
 */
const updateQuestion = asyncHandler(async (req, res) => {
  const question = await questionService.updateTeacherQuestion(req.params.id, req.user, req.body);
  return res
    .status(200)
    .json(new ApiResponse(200, question, 'Question updated successfully.'));
});

/**
 * DELETE /api/v1/teacher/questions/:id
 */
const deleteQuestion = asyncHandler(async (req, res) => {
  const result = await questionService.deleteTeacherQuestion(req.params.id, req.user);
  return res
    .status(200)
    .json(new ApiResponse(200, result, result.message));
});

module.exports = {
  createQuestion,
  getMyQuestions,
  getQuestionTags,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
};

