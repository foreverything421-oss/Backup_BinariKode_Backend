const mongoose = require('mongoose');
const { IDENTITY_ALIAS_COMPATIBILITY } = require('../policies/practiceAccess');
const User = require('../../models/User');
const Submission = require('../../models/Submission');
const ApiError = require('../utils/ApiError');
const LegacyQuestionAlias = require('../../models/LegacyQuestionAlias');
const MasterQuestion = require('../../models/MasterQuestion');
const { sharedBankEnabled } = require('./questionResolver');

const questionTitle = collegeId => [
  { $lookup: { from: 'questions', localField: 'questionId', foreignField: '_id', pipeline: [
    { $match: { collegeId } }, { $project: { title: 1, difficulty: 1 } }], as: 'question' } },
  { $lookup: { from: MasterQuestion.collection.name, localField: 'masterQuestionId', foreignField: 'masterQuestionId',
    pipeline: [{ $project: { title: 1, difficulty: 1 } }], as: 'master' } },
  { $set: { title: { $ifNull: [{ $first: '$master.title' }, { $ifNull: [{ $first: '$question.title' }, 'Unavailable question'] }] },
    difficulty: { $ifNull: [{ $first: '$master.difficulty' }, { $first: '$question.difficulty' }] } } },
  { $unset: ['question', 'master'] },
];

async function getStudentQuestionActivity(id, actor, { page = 1, limit = 20 } = {}) {
  if (!['super_admin', 'college_admin', 'admin', 'hod'].includes(actor?.role)) throw new ApiError(403, 'Staff review access required.');
  if (!mongoose.isObjectIdOrHexString(id)) throw new ApiError(400, 'Invalid user ID.');
  page = Number(page); limit = Number(limit);
  if (!Number.isSafeInteger(page) || page < 1 || page > 10000 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) throw new ApiError(400, 'Invalid activity page or limit.');
  const filter = { _id: id };
  if (actor.role !== 'super_admin') {
    if (!actor.collegeId) throw new ApiError(403, 'Organisation context required.');
    filter.collegeId = actor.collegeId;
  }
  if (actor.role === 'hod') {
    if (!actor.departmentId) throw new ApiError(403, 'Assigned department required.');
    filter.role = 'student'; filter.departmentId = actor.departmentId;
  }
  const student = await User.findOne(filter).select('fullName role collegeId').lean();
  if (!student) throw new ApiError(404, 'User not found in your review scope.');
  const match = { studentId: student._id, collegeId: student.collegeId };
  const canonicalize = sharedBankEnabled() ? [
    { $lookup: { from: LegacyQuestionAlias.collection.name, localField: 'questionId', foreignField: 'legacyQuestionId',
      pipeline: [{ $match: { collegeId: student.collegeId, verifiedAt: { $ne: null },
        compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } } }], as: 'alias' } },
    { $set: { masterQuestionId: { $ifNull: ['$questionRef.masterQuestionId', { $first: '$alias.masterQuestionId' }] } } },
    { $unset: 'alias' },
  ] : [];
  const [grouped, recentSubmissions] = await Promise.all([
    Submission.aggregate([
      { $match: match }, { $sort: { createdAt: -1, _id: -1 } }, ...canonicalize,
      { $group: { _id: { $ifNull: ['$masterQuestionId', { $toString: '$questionId' }] },
        questionId: { $first: '$questionId' }, masterQuestionId: { $first: '$masterQuestionId' },
        attempts: { $sum: 1 }, solved: { $max: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] } },
        firstAttemptAt: { $min: '$createdAt' }, lastAttemptAt: { $first: '$createdAt' }, latestStatus: { $first: '$status' }, latestLanguage: { $first: '$language' } } },
      { $facet: {
        summary: [{ $group: { _id: null, attemptedCount: { $sum: 1 }, solvedCount: { $sum: '$solved' }, submissionCount: { $sum: '$attempts' } } }, { $unset: '_id' }],
        questions: [{ $sort: { lastAttemptAt: -1, _id: 1 } }, { $skip: (page - 1) * limit }, { $limit: limit },
          ...questionTitle(student.collegeId), { $unset: '_id' }],
      } },
    ]),
    Submission.aggregate([
      { $match: match }, { $sort: { createdAt: -1, _id: -1 } }, { $limit: 20 }, ...canonicalize,
      { $project: { questionId: 1, masterQuestionId: 1, status: 1, language: 1, createdAt: 1, evaluatedAt: 1,
        passedTests: '$evaluation.passedTests', totalTests: '$evaluation.totalTests' } },
      ...questionTitle(student.collegeId),
    ]),
  ]);
  const summary = grouped[0]?.summary[0] || { attemptedCount: 0, solvedCount: 0, submissionCount: 0 };
  return { student, summary, questions: grouped[0]?.questions || [], recentSubmissions,
    pagination: { page, limit, total: summary.attemptedCount, totalPages: Math.max(1, Math.ceil(summary.attemptedCount / limit)) } };
}

module.exports = { getStudentQuestionActivity };
