const ApiError = require('../utils/ApiError');

const hubAuthor = (req, res, next) => {
  if (req.body?.targetCollegeId !== undefined && req.user?.role !== 'super_admin') return next(new ApiError(403, 'Only super admins choose another assessment destination.'));
  if (req.user?.role === 'super_admin' && req.tenant) {
    if (req.body?.targetCollegeId && String(req.body.targetCollegeId) !== String(req.tenant._id)) return next(new ApiError(400, 'Assessment destination does not match the selected workspace.'));
    req.user = { ...(req.user.toObject ? req.user.toObject() : req.user), collegeId: req.tenant._id };
  }
  if (req.tenant?.kind !== 'micro_hub') return next();
  const authors = req.tenant.ownerId ? ['super_admin', 'college_admin', 'admin', 'teacher'] : ['super_admin', 'college_admin', 'admin'];
  if (!authors.includes(req.user?.role)) return next(new ApiError(403, 'Only hub administrators can author questions and assessments.'));
  req.user = { ...(req.user.toObject ? req.user.toObject() : req.user), collegeId: req.tenant._id };
  if (req.path.startsWith('/questions') && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
    req.body = { ...req.body, isAssessmentOnly: true, departmentId: null, visibility: { scope: 'college', departmentIds: [] } };
  }
  next();
};

const hubManagementGuard = (req, res, next) => {
  if (req.tenant?.kind === 'micro_hub' && req.user?.role !== 'super_admin' && !/^\/assessments(?:\/|$)/.test(req.path)) {
    return next(new ApiError(403, 'Manage Micro Hub onboarding through the super admin Micro Hub panel.'));
  }
  next();
};
module.exports = { hubAuthor, hubManagementGuard };
