const mongoose = require('mongoose');
const SavedQuestion = require('../../../../models/SavedQuestion');
const Question = require('../../../../models/Question');
const { buildStudentQuestionFilter } = require('../../../../shared/policies/questionPolicy');
const { getTenantId } = require('../../../../shared/context/tenantContext');
const ApiError = require('../../../../shared/utils/ApiError');
const { sharedBankEnabled } = require('../../../../shared/services/questionResolver');

function owner(user) {
  const tenantId = getTenantId();
  if (!tenantId || user.role !== 'student' || String(tenantId) !== String(user.collegeId)) {
    throw new ApiError(403, 'Access denied.');
  }
  return { collegeId: new mongoose.Types.ObjectId(String(tenantId)), studentId: new mongoose.Types.ObjectId(String(user._id)) };
}
function visible(user, settings) {
  return { ...buildStudentQuestionFilter(user, settings), collegeId: owner(user).collegeId };
}
async function save(user, settings, questionId) {
  if (sharedBankEnabled() || String(questionId).startsWith('mq_')) return require('./sharedSolveLater.service').save(user, settings, questionId);
  const scope = owner(user);
  if (!await Question.exists({ ...visible(user, settings), _id: questionId })) {
    throw new ApiError(404, 'Question not found.');
  }
  const filter = { ...scope, questionId };
  try {
    await SavedQuestion.updateOne(filter, { $setOnInsert: { ...filter, createdAt: new Date(), updatedAt: new Date() } },
      { upsert: true, runValidators: true, timestamps: false });
  } catch (err) {
    // Only treat a duplicate as success when this exact owned bookmark exists.
    if (err.code !== 11000 || !await SavedQuestion.exists(filter)) throw err;
  }
  return { questionId, saved: true };
}
async function remove(user, questionId) {
  if (sharedBankEnabled() || String(questionId).startsWith('mq_')) return require('./sharedSolveLater.service').remove(user, questionId);
  await SavedQuestion.deleteOne({ ...owner(user), questionId });
  return { questionId, saved: false };
}
async function status(user, settings, ids) {
  if (sharedBankEnabled() || ids.some(id => String(id).startsWith('mq_'))) return require('./sharedSolveLater.service').status(user, settings, ids);
  const scope = owner(user);
  const questions = await Question.find({ ...visible(user, settings), _id: { $in: ids } }).select('_id').lean();
  const visibleIds = questions.map(q => q._id);
  const saved = await SavedQuestion.find({ ...scope, questionId: { $in: visibleIds } }).select('questionId').lean();
  return { visibleQuestionIds: visibleIds.map(String), savedQuestionIds: saved.map(q => String(q.questionId)) };
}
async function list(user, settings, { page, limit }) {
  if (sharedBankEnabled() || await SavedQuestion.exists({ ...owner(user), masterQuestionId: { $type: 'string' } })) {
    return require('./sharedSolveLater.service').list(user, settings, { page, limit });
  }
  const scope = owner(user);
  // Lookup pipelines do not inherit Mongoose tenant middleware: explicitly scope the joined collection.
  const [result] = await SavedQuestion.aggregate([
    { $match: scope },
    { $lookup: { from: Question.collection.name, localField: 'questionId', foreignField: '_id',
      pipeline: [{ $match: visible(user, settings) }, { $project: { _id: 1, title: 1, difficulty: 1 } }], as: 'question' } },
    { $unwind: '$question' },
    { $sort: { createdAt: -1, _id: -1 } },
    { $facet: {
      questions: [{ $skip: (page - 1) * limit }, { $limit: limit },
        { $project: { _id: 0, questionId: '$question._id', title: '$question.title', difficulty: '$question.difficulty', savedAt: '$createdAt' } }],
      count: [{ $count: 'total' }],
    } },
  ]);
  const total = result?.count[0]?.total || 0;
  return { questions: result?.questions || [], pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}
module.exports = { save, remove, status, list };
