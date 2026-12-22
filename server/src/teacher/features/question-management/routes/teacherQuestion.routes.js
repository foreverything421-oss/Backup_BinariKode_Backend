const express = require('express');
const { practiceStateFilter } = require('../../../../shared/policies/practiceAccess');
const router = express.Router();

const {
  createQuestion,
  getMyQuestions,
  getQuestionTags,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/teacherQuestion.controller');

const validate = require('../../../../shared/middleware/validate');
const {
  createQuestionValidators,
  updateQuestionValidators,
} = require('../validators/question.validator');

router.post('/questions', createQuestionValidators, validate, createQuestion);
router.get('/questions', getMyQuestions);
router.get('/questions/tags', getQuestionTags);
router.get('/questions/global-bank', require('../../../../shared/utils/asyncHandler')(async (req, res) => {
  const MasterQuestion = require('../../../../models/MasterQuestion');
  const { runAsPlatform } = require('../../../../shared/context/tenantContext');
  const { sharedBankEnabled } = require('../../../../shared/services/questionResolver');
  const { escapeRegExp } = require('../../../../shared/utils/regex');
  const ApiResponse = require('../../../../shared/utils/ApiResponse');
  if (!sharedBankEnabled()) return res.json(new ApiResponse(200, { questions: [], pagination: { total: 0, page: 1, totalPages: 1 } }));
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const match = { status: 'published', publicationState: practiceStateFilter() };
  if (req.query.kind === 'mcq') {
    match.kind = 'mcq';
  } else if (req.query.kind === 'programming') {
    match.kind = 'programming';
    match.accessClass = 'public_practice';
  } else {
    match.$or = [
      { kind: 'programming', accessClass: 'public_practice' },
      { kind: 'mcq' },
    ];
  }
  if (req.query.difficulty && ['Easy', 'Medium', 'Hard'].includes(req.query.difficulty)) {
    match.difficulty = req.query.difficulty;
  }
  if (req.query.search && String(req.query.search).trim()) {
    const safe = escapeRegExp(String(req.query.search).trim());
    if (safe) {
      const regex = new RegExp(safe, 'i');
      match.$and = [...(match.$and || []), { $or: [{ title: regex }, { tags: regex }] }];
    }
  }
  const [questions, total] = await runAsPlatform(() => Promise.all([
    MasterQuestion.find(match).select('masterQuestionId title slug kind difficulty tags version status learning publicationState')
      .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    MasterQuestion.countDocuments(match),
  ]));
  res.json(new ApiResponse(200, { questions, pagination: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } }));
}));
router.get('/questions/global-bank/:masterQuestionId', require('../../../../shared/utils/asyncHandler')(async (req, res) => {
  const MasterQuestion = require('../../../../models/MasterQuestion');
  const { runAsPlatform } = require('../../../../shared/context/tenantContext');
  const { sharedBankEnabled } = require('../../../../shared/services/questionResolver');
  const ApiResponse = require('../../../../shared/utils/ApiResponse');
  const ApiError = require('../../../../shared/utils/ApiError');
  if (!sharedBankEnabled()) throw new ApiError(404, 'Global Question Bank is not enabled.');
  const question = await runAsPlatform(() =>
    MasterQuestion.findOne({
      masterQuestionId: req.params.masterQuestionId,
      status: 'published',
      publicationState: practiceStateFilter(),
    })
      .select('masterQuestionId title slug kind difficulty tags version description inputFormat outputFormat constraints examples starterCode mcq timeLimitMs memoryLimitKb')
      .lean()
  );
  if (!question) throw new ApiError(404, 'Global question not found.');
  res.json(new ApiResponse(200, question));
}));
router.get('/questions/:id', getQuestionById);
router.patch('/questions/:id', updateQuestionValidators, validate, updateQuestion);
router.delete('/questions/:id', deleteQuestion);

module.exports = router;

