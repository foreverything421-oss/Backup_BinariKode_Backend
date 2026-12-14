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
const { taxonomy } = require('../../shared/policies/learningTaxonomy');
const { runWithTenantContext } = require('../../shared/context/tenantContext');
const id = [param('id').isMongoId(), validate];
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
router.get('/taxonomy', asyncHandler(async (_req, res) => {
  res.json(new ApiResponse(200, require('../../shared/policies/learningTaxonomy').taxonomy));
}));
router.post('/sync-institutions', require('../middleware/classificationWriteGuard'), [
  body('mode').optional().isIn(['dry_run', 'apply']),
  body('collegeIds').optional().isArray({ max: 100 }),
  body('collegeIds.*').optional().isMongoId(),
  body('masterQuestionIds').optional().isArray({ max: 500 }),
  body('masterQuestionIds.*').optional().isString().isLength({ min: 1, max: 150 }),
  validate,
], asyncHandler(async (req, res) => {
  const { syncInstitutions } = require('../services/institutionSync.service');
  const result = await syncInstitutions({
    mode: req.body.mode || 'dry_run',
    collegeIds: req.body.collegeIds || null,
    masterQuestionIds: req.body.masterQuestionIds || null,
    actorId: req.platformUser._id,
    trigger: 'manual_sync',
  });
  res.json(new ApiResponse(200, result, 'Institution question synchronization processed.'));
}));
router.patch('/:id/classification', require('../middleware/classificationWriteGuard'), id, asyncHandler(async (req, res) => {
  const result = await require('../services/questionClassification.service').updateClassification(
    req.params.id, req.platformUser, req.body);
  res.json(new ApiResponse(200, result, 'Learning classification saved. Execution validation is still required.'));
}));
router.patch('/:id/provenance', require('../middleware/classificationWriteGuard'), id, asyncHandler(async (req, res) => {
  const result = await require('../services/questionProvenance.service').updateProvenance(req.params.id, req.platformUser, req.body);
  res.json(new ApiResponse(200, result, 'Question source review saved.'));
}));
router.get('/:id/validation', id, asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id).lean();
  if (!question) throw new ApiError(404, 'Question not found.');
  const validationService = require('../services/questionValidation.service');
  const queryKey = question.master?.masterQuestionId
    ? { masterQuestionId: question.master.masterQuestionId }
    : { questionId: question._id };
  const [records, eligibility] = await Promise.all([
    validationService.getValidationSummaries(queryKey),
    validationService.checkQuestionPublicationReadiness(question, { allowDraftCandidate: true, requireJudge0: false }),
  ]);
  res.json(new ApiResponse(200, { questionId: question._id, masterQuestionId: question.master?.masterQuestionId || null, records, eligibility }));
}));
router.get('/', [query('collegeId').optional().isMongoId(), query('page').optional().isInt({ min: 1, max: 10000 }), query('limit').optional().isInt({ min: 1, max: 100 }), query('search').optional().isString().isLength({ max: 200 }), query('level').optional().isIn(taxonomy.officialLevels), query('topic').optional().isIn(taxonomy.topics.map(t => t.id)), query('subtopic').optional().isIn(taxonomy.topics.flatMap(t => t.subtopics.map(s => s.id))), query('pool').optional().isIn(taxonomy.pools), query('reviewStatus').optional().isIn(['draft', 'reviewed']), query('missingMetadata').optional().isIn(['true', 'false']), validate], asyncHandler(async (req, res) => {
  const result = await service.listTeacherQuestions({ _id: req.platformUser._id, role: req.platformUser.role, collegeId: req.query.collegeId }, { page: req.query.page, limit: req.query.limit || 25, search: req.query.search, scope: 'all', ...Object.fromEntries(['level', 'topic', 'subtopic', 'pool', 'reviewStatus', 'missingMetadata'].map(key => [key, req.query[key]])) });
  res.json(new ApiResponse(200, result));
}));
router.post('/', [body('collegeId').isMongoId(), ...createQuestionValidators, validate], asyncHandler(async (req, res) => {
  const college = await College.findById(req.body.collegeId);
  if (!college || college.status === 'deleted') throw new ApiError(404, 'College not found.');
  const question = await runWithTenantContext({ collegeId: college._id }, async () => {
    const created = await service.createTeacherQuestion({ _id: req.platformUser._id }, { ...req.body, departmentId: null, ...(college.kind === 'micro_hub' ? { isAssessmentOnly: true } : {}) });
    created.createdBy = null;
    created.origin = 'tenant_custom';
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
      const actor = { _id: req.platformUser._id, role: 'super_admin', collegeId: question.collegeId };
      const college = await College.findById(question.collegeId).select('kind').lean();
      const changes = college?.kind === 'micro_hub' ? { ...req.body, isAssessmentOnly: true } : req.body;
      return method === 'patch' ? service.updateTeacherQuestion(req.params.id, actor, changes) : service.deleteTeacherQuestion(req.params.id, actor);
    });
    res.json(new ApiResponse(200, result));
  }));
}
module.exports = router;
