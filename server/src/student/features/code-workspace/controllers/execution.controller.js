const executionService = require('../services/execution.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const ApiError = require('../../../../shared/utils/ApiError');
const asyncHandler = require('../../../../shared/utils/asyncHandler');
const cacheService = require('../../../../shared/services/cacheService');

// Fallback in-memory tracking if Redis is offline
const fallbackExecutions = new Set();

/**
 * POST /api/v1/questions/:id/run
 */
const runCustomCode = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const sourceCode = req.body.sourceCode || req.body.code;
  const { language = 'java', customInput = '', expectedOutput } = req.body;

  const userKey = req.user?._id ? req.user._id.toString() : req.ip;
  const lockKey = `lock:exec:${userKey}`;

  // Acquire distributed lock (15s TTL safeguard)
  const lockToken = await cacheService.acquireLock(lockKey, 15);

  if (!lockToken) {
    throw new ApiError(
      409,
      'A code execution is already in progress. Please wait for it to complete.'
    );
  }

  // Fail-open fallback if Redis is offline
  if (lockToken === 'fallback_local_token') {
    if (fallbackExecutions.has(userKey)) {
      throw new ApiError(
        409,
        'A code execution is already in progress. Please wait for it to complete.'
      );
    }
    fallbackExecutions.add(userKey);
  }

  try {
    const result = await executionService.executeCustomCode(id, {
      sourceCode,
      language,
      customInput,
      expectedOutput,
      user: req.user,
      collegeSettings: req.tenant?.settings,
    });

    return res.status(200).json(
      new ApiResponse(200, result, 'Code executed successfully.')
    );
  } finally {
    if (lockToken === 'fallback_local_token') {
      fallbackExecutions.delete(userKey);
    } else {
      await cacheService.releaseLock(lockKey, lockToken);
    }
  }
});

module.exports = {
  runCustomCode,
};
