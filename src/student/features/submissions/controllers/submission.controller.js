const submissionService = require('../services/submission.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const ApiError = require('../../../../shared/utils/ApiError');
const asyncHandler = require('../../../../shared/utils/asyncHandler');
const { redis, isRedisConnected } = require('../../../../shared/config/redis');

// In-memory fallback lock when Redis is offline
const activeSubmissions = new Set();

const acquireSubmitLock = async (userKey) => {
  if (isRedisConnected()) {
    try {
      const ok = await redis.set(`lock:submit:${userKey}`, '1', 'EX', 60, 'NX');
      return ok === 'OK';
    } catch {
      // fall through to local lock
    }
  }
  if (activeSubmissions.has(userKey)) return false;
  activeSubmissions.add(userKey);
  return true;
};

const releaseSubmitLock = async (userKey) => {
  activeSubmissions.delete(userKey);
  if (isRedisConnected()) {
    try {
      await redis.del(`lock:submit:${userKey}`);
    } catch {
      // ignore
    }
  }
};

/**
 * POST /api/v1/questions/:id/submissions
 */
const submitCode = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const sourceCode = req.body.sourceCode || req.body.code;
  const { language = 'java' } = req.body;

  const userKey = req.user?._id ? req.user._id.toString() : req.ip;

  const locked = await acquireSubmitLock(userKey);
  if (!locked) {
    throw new ApiError(
      409,
      'A code submission is already being evaluated. Please wait for test cases to complete.'
    );
  }

  try {
    const result = await submissionService.submitAndEvaluateCode(id, req.user, {
      sourceCode,
      language,
      collegeSettings: req.tenant?.settings,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        `Evaluation complete: ${result.passedTests}/${result.totalTests} tests passed.`
      )
    );
  } finally {
    await releaseSubmitLock(userKey);
  }
});

/**
 * GET /api/v1/submissions/mine
 */
const getMySubmissions = asyncHandler(async (req, res) => {
  const result = await submissionService.listUserSubmissions(req.user._id, req.query);
  return res.status(200).json(
    new ApiResponse(200, result, 'Submissions history retrieved.')
  );
});

/**
 * GET /api/v1/questions/:id/submissions/mine
 */
const getMySubmissionsForQuestion = asyncHandler(async (req, res) => {
  const result = await submissionService.listQuestionSubmissionsForUser(req.params.id, req.user._id);
  return res
    .status(200)
    .json(new ApiResponse(200, result, 'Question submissions retrieved.'));
});

/**
 * GET /api/v1/submissions/:id/status
 */
const getSubmissionStatus = asyncHandler(async (req, res) => {
  const status = await submissionService.getSubmissionStatus(req.params.id, req.user);
  return res.status(200).json(new ApiResponse(200, status, 'Submission status retrieved.'));
});

/**
 * GET /api/v1/submissions/:id
 */
const getSubmissionById = asyncHandler(async (req, res) => {
  const submission = await submissionService.getSubmissionDetail(req.params.id, req.user);
  return res.status(200).json(new ApiResponse(200, submission, 'Submission details retrieved.'));
});

module.exports = {
  submitCode,
  getMySubmissions,
  getMySubmissionsForQuestion,
  getSubmissionStatus,
  getSubmissionById,
};

