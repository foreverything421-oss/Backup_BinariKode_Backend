const mongoose = require('mongoose');
const { IDENTITY_ALIAS_COMPATIBILITY } = require('../../../../shared/policies/practiceAccess');
const { practiceStateFilter } = require('../../../../shared/policies/practiceAccess');
const MasterQuestion = require('../../../../models/MasterQuestion');
const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const LegacyQuestionAlias = require('../../../../models/LegacyQuestionAlias');
const QuestionAvailabilityOverride = require('../../../../models/QuestionAvailabilityOverride');
const { buildStudentQuestionFilter } = require('../../../../shared/policies/questionPolicy');
const { publicQuestion } = require('../../../../shared/policies/testCasePolicy');
const { resolveQuestion, toSafeDTO } = require('../../../../shared/services/questionResolver');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const { escapeRegExp } = require('../../../../shared/utils/regex');
const { parseCompanySlugs, resolveCompanyIds, attachCompanies } = require('./companyCatalog.service');

function searchFilter(params, global) {
  const match = {};
  if (params.difficulty) match.difficulty = params.difficulty;
  if (params.tag) match.tags = String(params.tag).toLowerCase().trim();
  if (params.topic) match['learning.primaryTopicId'] = params.topic;
  if (params.search) {
    const safe = escapeRegExp(params.search);
    if (safe) match.$or = [{ title: new RegExp(safe, 'i') }, { tags: new RegExp(safe, 'i') }];
  }
  if (!global && params.teacherId && mongoose.Types.ObjectId.isValid(params.teacherId)) {
    match.createdBy = new mongoose.Types.ObjectId(params.teacherId);
  }
  return match;
}

async function list(user, params = {}) {
  const page = Math.max(1, Number.parseInt(params.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, Number.parseInt(params.limit, 10) || 100));
  const companySlugs = parseCompanySlugs(params.companies);
  const companyIds = await resolveCompanyIds(companySlugs);
  const collegeId = user.collegeId ? new mongoose.Types.ObjectId(String(user.collegeId)) : null;
  const excluded = collegeId ? await runAsPlatform(() => QuestionAvailabilityOverride.find({ collegeId, available: false }).select('masterQuestionId').lean()) : [];
  const globalMatch = { kind: 'programming', status: 'published', publicationState: practiceStateFilter(),
    accessClass: 'public_practice', masterQuestionId: { $nin: excluded.map(row => row.masterQuestionId) },
    ...searchFilter(params, true) };
  if (companySlugs.length) globalMatch['companyAssociations.companyId'] = { $in: companyIds };
  if (params.source === 'faculty' || params.teacherId) globalMatch._id = { $exists: false };

  const pipeline = [
    { $match: globalMatch },
    { $project: { title: 1, slug: 1, description: 1, difficulty: 1, tags: 1, companyAssociations: 1, inputFormat: 1,
      outputFormat: 1, constraints: 1, examples: 1, starterCode: 1, status: 1, version: 1,
      timeLimitMs: 1, memoryLimitKb: 1, createdAt: 1, updatedAt: 1, masterQuestionId: 1,
      source: { $literal: 'global' } } },
  ];
  if (collegeId) {
    const tenantMatch = { collegeId, kind: { $ne: 'mcq' }, $and: [
      buildStudentQuestionFilter(user, params.collegeSettings), searchFilter(params, false),
    ] };
    // Hide a legacy copy only after its alias is explicitly verified. Unresolved records remain visible.
    if (params.source === 'faculty') tenantMatch.$and.push({ createdBy: { $ne: null } });
    if (params.source === 'practice') tenantMatch.$and.push({ createdBy: null });
    if (companySlugs.length) tenantMatch.$and.push({ _id: { $exists: false } });
    pipeline.push({ $unionWith: { coll: Question.collection.name, pipeline: [
      { $match: tenantMatch },
      { $lookup: { from: LegacyQuestionAlias.collection.name, localField: '_id', foreignField: 'legacyQuestionId',
        pipeline: [{ $match: { collegeId, verifiedAt: { $ne: null },
          compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } } }], as: 'verifiedAlias' } },
      { $lookup: { from: MasterQuestion.collection.name, localField: 'verifiedAlias.masterQuestionId',
        foreignField: 'masterQuestionId', pipeline: [{ $match: { kind: 'programming', status: 'published',
          publicationState: practiceStateFilter(), accessClass: 'public_practice',
          masterQuestionId: { $nin: excluded.map(row => row.masterQuestionId) } } }], as: 'sharedMaster' } },
      { $match: { sharedMaster: { $size: 0 } } },
      { $project: { title: 1, slug: 1, description: 1, difficulty: 1, tags: 1, companyAssociations: 1, inputFormat: 1,
        outputFormat: 1, constraints: 1, examples: 1, starterCode: 1, status: 1, version: 1,
        timeLimitMs: 1, memoryLimitKb: 1, createdAt: 1, updatedAt: 1, collegeId: 1,
        createdBy: 1, source: { $literal: 'tenant' } } },
    ] } });
  }
  pipeline.push({ $sort: { createdAt: -1, _id: -1 } },
    { $facet: { rows: [{ $skip: (page - 1) * limit }, { $limit: limit }], total: [{ $count: 'count' }] } });
  const [result] = await runAsPlatform(() => MasterQuestion.aggregate(pipeline));
  const rows = result?.rows || [];
  const total = result?.total?.[0]?.count || 0;
  const questions = await attachCompanies(rows.map(row => ({ ...publicQuestion(row, { includeSamples: false }),
    _id: row.source === 'global' ? row.masterQuestionId : row._id,
    questionRef: row.source === 'global'
      ? { kind: 'global', masterQuestionId: row.masterQuestionId, version: row.version }
      : { kind: row.createdBy ? 'faculty' : 'legacy', facultyQuestionId: row.createdBy ? row._id : undefined,
        legacyQuestionId: row._id, version: row.version },
    isFaculty: Boolean(row.createdBy), postedBy: { name: row.createdBy ? 'Faculty Member' : 'BinariKode' } })), rows);
  if (collegeId && questions.length) {
    const masterIds = questions.filter(q => q.questionRef.kind === 'global').map(q => q.questionRef.masterQuestionId);
    const legacyIds = questions.filter(q => q.questionRef.kind !== 'global').map(q => q._id);
    const aliases = masterIds.length ? await runAsPlatform(() => LegacyQuestionAlias.find({ collegeId,
      masterQuestionId: { $in: masterIds }, verifiedAt: { $ne: null },
      compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } }).select('legacyQuestionId masterQuestionId').lean()) : [];
    const allLegacyIds = [...legacyIds, ...aliases.map(a => a.legacyQuestionId)];
    const activity = await Submission.find({ studentId: user._id, $or: [
      { 'questionRef.masterQuestionId': { $in: masterIds } }, { questionId: { $in: allLegacyIds } },
    ] }).select('questionId questionRef.masterQuestionId status').lean();
    const aliasById = new Map(aliases.map(a => [String(a.legacyQuestionId), a.masterQuestionId]));
    const statuses = new Map();
    for (const submission of activity) {
      const key = submission.questionRef?.masterQuestionId || aliasById.get(String(submission.questionId)) || String(submission.questionId);
      const prev = statuses.get(key) || { attempts: 0, accepted: false };
      prev.attempts++;
      prev.accepted ||= submission.status === 'accepted';
      statuses.set(key, prev);
    }
    for (const question of questions) {
      const key = question.questionRef.masterQuestionId || String(question._id);
      const status = statuses.get(key);
      question.userStatus = status ? status.accepted ? 'accepted' : 'attempted' : 'unattempted';
      question.userAttempts = status?.attempts || 0;
    }
  }
  return { questions, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

async function detail(id, user, settings) {
  const resolved = await resolveQuestion(id, { user, collegeSettings: settings, allowHistoricalGlobal: true });
  const question = (await attachCompanies([toSafeDTO(resolved)], [resolved.question]))[0];
  const filter = { studentId: user._id };
  if (resolved.questionRef.masterQuestionId && user.collegeId) {
    const aliases = await runAsPlatform(() => LegacyQuestionAlias.find({ collegeId: user.collegeId,
      masterQuestionId: resolved.questionRef.masterQuestionId, verifiedAt: { $ne: null },
      compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } }).select('legacyQuestionId').lean());
    filter.$or = [{ 'questionRef.masterQuestionId': resolved.questionRef.masterQuestionId },
      { questionId: { $in: aliases.map(a => a.legacyQuestionId) } }];
  } else filter.questionId = resolved.question._id;
  const submissions = user.collegeId ? await Submission.find(filter).select('status language createdAt evaluation').sort({ createdAt: -1 }).limit(5).lean() : [];
  return { question, submissions };
}
module.exports = { list, detail };
