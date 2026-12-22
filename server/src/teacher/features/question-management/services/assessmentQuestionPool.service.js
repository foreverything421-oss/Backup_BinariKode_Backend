const mongoose = require('mongoose');
const { practiceStateFilter } = require('../../../../shared/policies/practiceAccess');
const MasterQuestion = require('../../../../models/MasterQuestion');
const Question = require('../../../../models/Question');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const { escapeRegExp } = require('../../../../shared/utils/regex');
const ApiError = require('../../../../shared/utils/ApiError');

async function list(user, params = {}) {
  if (!user?.collegeId) throw new ApiError(403, 'Institution context required.');
  const collegeId = new mongoose.Types.ObjectId(String(user.collegeId));
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 30));
  const optional = {};
  if (params.difficulty) optional.difficulty = params.difficulty;
  if (params.search) {
    const safe = escapeRegExp(params.search);
    if (safe) optional.$or = [{ title: new RegExp(safe, 'i') }, { tags: new RegExp(safe, 'i') }];
  }
  if (params.kind === 'mcq') {
    const mcqMatch = {
      kind: 'mcq',
      status: 'published',
      publicationState: practiceStateFilter(),
      ...optional,
    };
    const tenantMcqMatch = {
      collegeId,
      kind: 'mcq',
      status: 'published',
      ...optional,
    };
    const [mcqResult] = await runAsPlatform(() => MasterQuestion.aggregate([
      { $match: mcqMatch },
      { $project: { title: 1, description: 1, difficulty: 1, tags: 1, mcq: 1, status: 1, createdAt: 1,
        masterQuestionId: 1, source: { $literal: 'global' } } },
      { $unionWith: { coll: Question.collection.name, pipeline: [
        { $match: tenantMcqMatch },
        { $project: { title: 1, description: 1, difficulty: 1, tags: 1, mcq: 1, status: 1, createdAt: 1,
          createdBy: 1, source: { $literal: 'institution' } } },
      ] } },
      { $sort: { createdAt: -1, _id: -1 } },
      { $facet: { rows: [{ $skip: (page - 1) * limit }, { $limit: limit }],
        total: [{ $count: 'count' }] } },
    ]));
    const total = mcqResult?.total?.[0]?.count || 0;
    return { questions: mcqResult?.rows || [], pagination: { page, limit, total,
      totalPages: Math.max(1, Math.ceil(total / limit)) } };
  }

  const globalMatch = { kind: 'programming', status: 'published', publicationState: practiceStateFilter(),
    accessClass: 'public_practice', ...optional };
  const tenantMatch = { collegeId, status: 'published', kind: { $ne: 'mcq' }, ...optional };
  const [result] = await runAsPlatform(() => MasterQuestion.aggregate([
    { $match: globalMatch },
    { $project: { title: 1, difficulty: 1, tags: 1, status: 1, createdAt: 1,
      masterQuestionId: 1, source: { $literal: 'global' } } },
    { $unionWith: { coll: Question.collection.name, pipeline: [
      { $match: tenantMatch },
      { $project: { title: 1, difficulty: 1, tags: 1, status: 1, createdAt: 1,
        createdBy: 1, source: { $literal: 'institution' } } },
    ] } },
    { $sort: { createdAt: -1, _id: -1 } },
    { $facet: { rows: [{ $skip: (page - 1) * limit }, { $limit: limit }],
      total: [{ $count: 'count' }] } },
  ]));
  const total = result?.total?.[0]?.count || 0;
  return { questions: result?.rows || [], pagination: { page, limit, total,
    totalPages: Math.max(1, Math.ceil(total / limit)) } };
}
module.exports = { list };
