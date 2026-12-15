const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');
const service = require('../services/learningAssessment.service');

const startAssessment = asyncHandler(async (req, res) => {
  const attempt = await service.startLearningAssessment(req.user, req.body);
  res.status(201).json(new ApiResponse(201, attempt, 'Learning assessment started.'));
});

const getActiveAssessment = asyncHandler(async (req, res) => {
  const attempt = await service.getActiveAttempt(req.user);
  res.json(new ApiResponse(200, { activeAttempt: attempt }));
});

const getAssessmentHistory = asyncHandler(async (req, res) => {
  const history = await service.getAssessmentHistory(req.user);
  res.json(new ApiResponse(200, { attempts: history }));
});

const autosaveAssessment = asyncHandler(async (req, res) => {
  const saved = await service.autosaveLearningAssessment(req.user, req.params.attemptId, req.body);
  res.json(new ApiResponse(200, saved));
});

const runCodingItem = asyncHandler(async (req, res) => {
  const result = await service.runAssessmentCodingItem(req.user, req.params.attemptId, req.params.itemId, req.body);
  res.json(new ApiResponse(200, result));
});

const submitAssessment = asyncHandler(async (req, res) => {
  const result = await service.finalizeLearningAssessment(req.user, req.params.attemptId, req.body || {});
  res.json(new ApiResponse(200, result, 'Learning assessment evaluated.'));
});

const recordViolation = asyncHandler(async (req, res) => {
  res.json(new ApiResponse(200, await service.recordLearningViolation(req.user, req.params.attemptId, req.body || {})));
});

module.exports = {
  recordViolation,
  startAssessment,
  getActiveAssessment,
  getAssessmentHistory,
  autosaveAssessment,
  runCodingItem,
  submitAssessment,
};
