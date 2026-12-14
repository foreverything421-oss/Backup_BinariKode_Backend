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
  const ApiResponse = require('../../../../shared/utils/ApiResponse');
  if (!sharedBankEnabled()) return res.json(new ApiResponse(200, { questions: [], pagination: { total: 0, page: 1, totalPages: 1 } }));
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const match = { kind: 'programming', status: 'published', publicationState: practiceStateFilter(), accessClass: 'public_practice' };
  const [questions, total] = await runAsPlatform(() => Promise.all([
    MasterQuestion.find(match).select('masterQuestionId title slug difficulty tags version status learning publicationState')
      .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    MasterQuestion.countDocuments(match),
  ]));
  res.json(new ApiResponse(200, { questions, pagination: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } }));
}));
router.get('/questions/:id', getQuestionById);
router.patch('/questions/:id', updateQuestionValidators, validate, updateQuestion);
router.delete('/questions/:id', deleteQuestion);

module.exports = router;

