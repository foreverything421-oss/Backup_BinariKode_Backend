const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../../shared/middleware/validate');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiError = require('../../shared/utils/ApiError');
const ApiResponse = require('../../shared/utils/ApiResponse');
const Question = require('../../models/Question');
const College = require('../../models/College');
const service = require('../../teacher/features/question-management/services/teacherQuestion.service');
const { createQuestionValidators, updateQuestionValidators } = require('../../teacher/features/question-management/validators/question.validator');
const { runWithTenantContext } = require('../../shared/context/tenantContext');
const id = [param('id').isMongoId(), validate];
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
router.get('/', [query('collegeId').optional().isMongoId(), query('page').optional().isInt({ min: 1, max: 10000 }), query('limit').optional().isInt({ min: 1, max: 100 }), query('search').optional().isString().isLength({ max: 200 }), validate], asyncHandler(async (req, res) => {
  const result = await service.listTeacherQuestions({ _id: req.platformUser._id, collegeId: req.query.collegeId }, { page: req.query.page, limit: req.query.limit || 25, search: req.query.search, scope: 'all' });
  res.json(new ApiResponse(200, result));
}));
router.post('/', [body('collegeId').isMongoId(), ...createQuestionValidators, validate], asyncHandler(async (req, res) => {
  const college = await College.findById(req.body.collegeId);
  if (!college || college.status === 'deleted') throw new ApiError(404, 'College not found.');
  const question = await runWithTenantContext({ collegeId: college._id }, async () => {
    const created = await service.createTeacherQuestion({ _id: req.platformUser._id }, { ...req.body, departmentId: null, ...(college.kind === 'micro_hub' ? { isAssessmentOnly: true } : {}) });
    created.createdBy = null;
    return created.save();
  });
  res.status(201).json(new ApiResponse(201, question));
}));
router.get('/:id', id, asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (!question) throw new ApiError(404, 'Question not found.');
  res.json(new ApiResponse(200, question));
}));
for (const method of ['patch', 'delete']) {
  router[method]('/:id', ...(method === 'patch' ? [...updateQuestionValidators, validate] : id), asyncHandler(async (req, res) => {
    const question = await Question.findById(req.params.id).select('collegeId');
    if (!question) throw new ApiError(404, 'Question not found.');
    const result = await runWithTenantContext({ collegeId: question.collegeId }, async () => {
      const actor = { _id: req.platformUser._id, role: 'college_admin' };
      const college = await College.findById(question.collegeId).select('kind').lean();
      const changes = college?.kind === 'micro_hub' ? { ...req.body, isAssessmentOnly: true } : req.body;
      return method === 'patch' ? service.updateTeacherQuestion(req.params.id, actor, changes) : service.deleteTeacherQuestion(req.params.id, actor);
    });
    res.json(new ApiResponse(200, result));
  }));
}
module.exports = router;
