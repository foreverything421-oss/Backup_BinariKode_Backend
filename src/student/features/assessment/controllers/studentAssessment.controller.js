const assessmentService = require('../services/studentAssessment.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

const getAssessments = asyncHandler(async (req, res) => {
  const result = await assessmentService.listStudentAssessments(req.user, req.query);
  return res
    .status(200)
    .json(new ApiResponse(200, result, 'Assessments retrieved successfully.'));
});

const registerAssessment = asyncHandler(async (req, res) => {
  const result = await assessmentService.registerForAssessment(req.user, req.params.id);
  return res.status(200).json(new ApiResponse(200, result, result.message));
});

const startAssessment = asyncHandler(async (req, res) => {
  const roundNumber = req.query.roundNumber || req.body?.roundNumber || null;
  const result = await assessmentService.startAssessment(req.user._id, req.params.id, req.user, roundNumber);
  return res
    .status(200)
    .json(new ApiResponse(200, result, 'Assessment workspace initialized.'));
});

const autosaveDraft = asyncHandler(async (req, res) => {
  const result = await assessmentService.autosaveDraft(
    req.user._id,
    req.params.id,
    req.body
  );
  return res.status(200).json(new ApiResponse(200, result, 'Draft autosaved.'));
});

const recordViolation = asyncHandler(async (req, res) => {
  const result = await assessmentService.recordViolation(
    req.user._id,
    req.params.id,
    req.body,
    req.user
  );
  return res.status(200).json(new ApiResponse(200, result, 'Violation logged.'));
});

const submitAssessment = asyncHandler(async (req, res) => {
  const result = await assessmentService.submitAssessment(
    req.user._id,
    req.params.id,
    req.user,
    req.body
  );
  return res.status(200).json(new ApiResponse(200, result, result.message));
});

const getSession = asyncHandler(async (req, res) => {
  const session = await assessmentService.getStudentSession(req.user._id, req.params.id);
  return res.status(200).json(new ApiResponse(200, session, 'Session retrieved.'));
});

const getAssessmentLeaderboard = asyncHandler(async (req, res) => {
  const result = await assessmentService.getAssessmentLeaderboard(req.params.id, req.user);
  return res.status(200).json(new ApiResponse(200, result, 'Leaderboard retrieved successfully.'));
});

const runQuestionSample = asyncHandler(async (req, res) => {
  const result = await assessmentService.runAssessmentQuestionSample(
    req.user._id,
    req.params.id,
    req.params.questionId,
    req.body
  );
  return res.status(200).json(new ApiResponse(200, result, 'Sample tests executed.'));
});

const submitQuestionCode = asyncHandler(async (req, res) => {
  const result = await assessmentService.submitAssessmentQuestionCode(
    req.user._id,
    req.params.id,
    req.params.questionId,
    req.user,
    req.body
  );
  return res.status(200).json(new ApiResponse(200, result, 'Question code evaluated.'));
});

module.exports = {
  getAssessments,
  registerAssessment,
  startAssessment,
  autosaveDraft,
  recordViolation,
  submitAssessment,
  getSession,
  getAssessmentLeaderboard,
  runQuestionSample,
  submitQuestionCode,
};
