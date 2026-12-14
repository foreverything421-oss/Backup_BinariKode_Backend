const ApiError = require('../../../../shared/utils/ApiError');
const idPattern = /^(?:[a-fA-F0-9]{24}|mq_[a-z0-9-]{1,120})$/;
module.exports = (kind) => (req, res, next) => {
  const allowed = kind === 'list' ? ['page', 'limit'] : kind === 'status' ? ['questionIds'] : [];
  if (Object.keys(req.query).some(key => !allowed.includes(key)) ||
      (req.body && Object.keys(req.body).length)) return next(new ApiError(400, 'Unexpected parameters.'));
  if (kind === 'mutation') {
    if (!idPattern.test(req.params.questionId)) return next(new ApiError(400, 'Invalid question ID.'));
  } else if (kind === 'status') {
    const raw = req.query.questionIds;
    if (typeof raw !== 'string' || raw.length > 2499) return next(new ApiError(400, 'Invalid question IDs.'));
    const ids = raw.split(',');
    if (!ids.length || ids.length > 100 || ids.some(id => !idPattern.test(id))) return next(new ApiError(400, 'Invalid question IDs.'));
    req.savedQuestionInput = [...new Set(ids.map(id => id.toLowerCase()))];
  } else {
    const page = req.query.page ?? '1';
    const limit = req.query.limit ?? '25';
    if (typeof page !== 'string' || typeof limit !== 'string' || !/^[1-9]\d*$/.test(page) || !/^[1-9]\d*$/.test(limit) || Number(page) > 10000 || Number(limit) > 100) {
      return next(new ApiError(400, 'Invalid pagination.'));
    }
    req.savedQuestionInput = { page: Number(page), limit: Number(limit) };
  }
  next();
};
