const executionService = require('../services/execution.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * POST /api/v1/questions/:id/run
 */
const runCustomCode = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const sourceCode = req.body.sourceCode || req.body.code;
  const { language = 'java', customInput = '' } = req.body;

  const result = await executionService.executeCustomCode(id, {
    sourceCode,
    language,
    customInput,
  });

  return res.status(200).json(
    new ApiResponse(200, result, 'Code executed successfully.')
  );
});

module.exports = {
  runCustomCode,
};

