const service = require('../services/solveLater.service');
const asyncHandler = require('../../../../shared/utils/asyncHandler');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
exports.handle = action => asyncHandler(async (req, res) => {
  const settings = req.tenant?.settings || {};
  let result;
  if (action === 'remove') result = await service.remove(req.user, req.params.questionId);
  else result = await service[action](req.user, settings, req.params.questionId || req.savedQuestionInput);
  res.json(new ApiResponse(200, result));
});
