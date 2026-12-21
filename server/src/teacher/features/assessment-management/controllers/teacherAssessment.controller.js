const assessmentService = require('../services/teacherAssessment.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

// questionSnapshots embed hidden test cases (possibly a colleague's question): never send them to the browser
const withoutSnapshots = (assessment) => {
  const { questionSnapshots, ...rest } = assessment.toObject();
  return rest;
};

const createAssessment = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.createAssessment(req.user, req.body);
  return res
    .status(201)
    .json(new ApiResponse(201, withoutSnapshots(assessment), 'Assessment created successfully.'));
});

const getMyAssessments = asyncHandler(async (req, res) => {
  const result = await assessmentService.listTeacherAssessments(req.user, req.query);
  return res
    .status(200)
    .json(new ApiResponse(200, result, 'Assessments retrieved successfully.'));
});

const getAssessmentById = asyncHandler(async (req, res) => {
  const result = await assessmentService.getTeacherAssessmentById(req.user, req.params.id);
  return res
    .status(200)
    .json(new ApiResponse(200, result, 'Assessment details retrieved.'));
});

const updateAssessment = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.updateTeacherAssessment(
    req.user,
    req.params.id,
    req.body
  );
  return res
    .status(200)
    .json(new ApiResponse(200, withoutSnapshots(assessment), 'Assessment updated successfully.'));
});

const deleteAssessment = asyncHandler(async (req, res) => {
  const result = await assessmentService.deleteTeacherAssessment(req.user, req.params.id);
  return res.status(200).json(new ApiResponse(200, result, result.message));
});

const getAssessmentResults = asyncHandler(async (req, res) => {
  const result = await assessmentService.getAssessmentResults(req.user, req.params.id);
  return res
    .status(200)
    .json(new ApiResponse(200, result, 'Assessment results retrieved.'));
});

const getAudienceOptions = asyncHandler(async (req, res) => {
  const options = await assessmentService.getAudienceOptions(req.user);
  return res
    .status(200)
    .json(new ApiResponse(200, options, 'Audience options retrieved successfully.'));
});

const unterminateStudentSession = asyncHandler(async (req, res) => {
  const result = await assessmentService.unterminateStudentSession(
    req.user,
    req.params.id,
    req.params.sessionId
  );
  return res.status(200).json(new ApiResponse(200, result, result.message));
});

const startAssessmentNow = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.startAssessmentNow(req.user, req.params.id);
  return res.status(200).json(new ApiResponse(200, withoutSnapshots(assessment), 'Assessment started now.'));
});

const advanceRound = asyncHandler(async (req, res) => {
  const result = await assessmentService.advanceRound(req.user, req.params.id, req.params.roundNumber, req.body);
  return res.status(200).json(new ApiResponse(200, result, 'Round updated successfully.'));
});

module.exports = {
  getAudienceOptions,
  createAssessment,
  getMyAssessments,
  getAssessmentById,
  updateAssessment,
  deleteAssessment,
  getAssessmentResults,
  unterminateStudentSession,
  startAssessmentNow,
  advanceRound,
};
