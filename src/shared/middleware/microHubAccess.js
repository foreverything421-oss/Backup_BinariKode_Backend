const ApiError = require('../utils/ApiError');

const hubAuthor = (req, res, next) => {
  if (req.tenant?.kind !== 'micro_hub') return next();
  if (!['super_admin', 'college_admin', 'admin'].includes(req.user?.role)) return next(new ApiError(403, 'Only hub administrators can author questions and assessments.'));
  req.user = { ...(req.user.toObject ? req.user.toObject() : req.user), collegeId: req.tenant._id };
  if (req.path.startsWith('/questions') && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
    req.body = { ...req.body, isAssessmentOnly: true, departmentId: null, visibility: { scope: 'college', departmentIds: [] } };
  }
  next();
};

const hubManagementGuard = (req, res, next) => {
  if (req.tenant?.kind === 'micro_hub' && !/^\/assessments(?:\/|$)/.test(req.path)) {
    return next(new ApiError(403, 'Manage Micro Hub onboarding through the super admin Micro Hub panel.'));
  }
  next();
};
module.exports = { hubAuthor, hubManagementGuard };
