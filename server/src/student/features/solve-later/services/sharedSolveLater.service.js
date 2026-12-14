const SavedQuestion = require('../../../../models/SavedQuestion');
const { IDENTITY_ALIAS_COMPATIBILITY } = require('../../../../shared/policies/practiceAccess');
const LegacyQuestionAlias = require('../../../../models/LegacyQuestionAlias');
const MasterQuestion = require('../../../../models/MasterQuestion');
const Question = require('../../../../models/Question');
const QuestionAvailabilityOverride = require('../../../../models/QuestionAvailabilityOverride');
const { resolveQuestion, isGlobalPublic } = require('../../../../shared/services/questionResolver');
const { canStudentSeeQuestion } = require('../../../../shared/policies/questionPolicy');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const ApiError = require('../../../../shared/utils/ApiError');

const independent = user => user?.accountType === 'independent' && !user.collegeId;
function scope(user) {
  // collegeId:null matches no alias/override, so independent learners never inherit institution rules.
  if (independent(user) && user.role === 'student' && user._id) return { collegeId: null, ownerType: 'independent', studentId: user._id };
  if (!user?._id || !user.collegeId || user.role !== 'student') throw new ApiError(403, 'Student access required.');
  return { collegeId: user.collegeId, studentId: user._id };
}
async function save(user, settings, id) {
  const owned = scope(user);
  const resolved = await resolveQuestion(id, { user, collegeSettings: settings, allowHistoricalGlobal: true });
  const filter = resolved.source === 'global'
    ? { ...owned, masterQuestionId: resolved.questionRef.masterQuestionId }
    : { ...owned, questionId: resolved.question._id };
  if (resolved.source === 'global') {
    const aliases = await runAsPlatform(() => LegacyQuestionAlias.find({ collegeId: owned.collegeId,
      masterQuestionId: resolved.questionRef.masterQuestionId, verifiedAt: { $ne: null },
      compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } }).select('legacyQuestionId').lean());
    if (aliases.length && await SavedQuestion.exists({ ...owned,
      questionId: { $in: aliases.map(a => a.legacyQuestionId) } })) return { questionId: id, saved: true };
  }
  if (resolved.source === 'global') {
    try { await SavedQuestion.create(filter); }
    catch (error) { if (error.code !== 11000 || !await SavedQuestion.exists(filter)) throw error; }
  } else {
    await SavedQuestion.updateOne(filter, { $setOnInsert: filter }, { upsert: true, runValidators: true });
  }
  return { questionId: id, saved: true };
}
async function remove(user, id) {
  const owned = scope(user);
  const resolved = await resolveQuestion(id, { user, allowHistoricalGlobal: true });
  const filter = resolved.source === 'global'
    ? { ...owned, masterQuestionId: resolved.questionRef.masterQuestionId }
    : { ...owned, questionId: resolved.question._id };
  if (resolved.source === 'global') {
    const aliases = await runAsPlatform(() => LegacyQuestionAlias.find({ collegeId: owned.collegeId,
      masterQuestionId: resolved.questionRef.masterQuestionId, verifiedAt: { $ne: null },
      compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } }).select('legacyQuestionId').lean());
    await SavedQuestion.deleteMany({ ...owned, $or: [
      { masterQuestionId: resolved.questionRef.masterQuestionId },
      { questionId: { $in: aliases.map(a => a.legacyQuestionId) } },
    ] });
  } else await SavedQuestion.deleteOne(filter);
  return { questionId: id, saved: false };
}
async function status(user, settings, ids) {
  const owned = scope(user);
  const resolved = await Promise.all(ids.map(id => resolveQuestion(id, { user, collegeSettings: settings,
    allowHistoricalGlobal: true }).catch(() => null)));
  const visible = resolved.filter(Boolean);
  const masters = visible.filter(q => q.source === 'global').map(q => q.questionRef.masterQuestionId);
  const locals = visible.filter(q => q.source !== 'global').map(q => q.question._id);
  const aliases = masters.length ? await runAsPlatform(() => LegacyQuestionAlias.find({ collegeId: owned.collegeId,
    masterQuestionId: { $in: masters }, verifiedAt: { $ne: null },
    compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } }).select('masterQuestionId legacyQuestionId').lean()) : [];
  const saved = await SavedQuestion.find({ ...owned, $or: [
    { masterQuestionId: { $in: masters } }, { questionId: { $in: [...locals, ...aliases.map(a => a.legacyQuestionId)] } },
  ] }).select('masterQuestionId questionId').lean();
  const savedMaster = new Set(saved.map(s => s.masterQuestionId).filter(Boolean));
  const savedLocal = new Set(saved.map(s => String(s.questionId)).filter(Boolean));
  for (const alias of aliases) if (savedLocal.has(String(alias.legacyQuestionId))) savedMaster.add(alias.masterQuestionId);
  return { visibleQuestionIds: visible.map(q => String(q.routeId)),
    savedQuestionIds: visible.filter(q => q.source === 'global'
      ? savedMaster.has(q.questionRef.masterQuestionId) : savedLocal.has(String(q.question._id))).map(q => String(q.routeId)) };
}
async function list(user, settings, { page, limit }) {
  const owned = scope(user);
  const [items, total] = await Promise.all([
    SavedQuestion.find(owned).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    SavedQuestion.countDocuments(owned),
  ]);
  const masterIds = [...new Set(items.map(i => i.masterQuestionId).filter(Boolean))];
  const legacyIds = items.map(i => i.questionId).filter(Boolean);
  const [aliases, locals] = await Promise.all([
    legacyIds.length ? runAsPlatform(() => LegacyQuestionAlias.find({ collegeId: owned.collegeId,
      legacyQuestionId: { $in: legacyIds }, verifiedAt: { $ne: null },
      compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } }).lean()) : [],
    legacyIds.length ? Question.find({ _id: { $in: legacyIds } }).lean() : [],
  ]);
  const aliasById = new Map(aliases.map(a => [String(a.legacyQuestionId), a.masterQuestionId]));
  for (const alias of aliases) masterIds.push(alias.masterQuestionId);
  const masters = masterIds.length ? await runAsPlatform(() => MasterQuestion.find({ masterQuestionId: { $in: masterIds } })
    .select('masterQuestionId title difficulty status publicationState accessClass kind learning.pool').lean()) : [];
  const byMaster = new Map(masters.map(m => [m.masterQuestionId, m]));
  const unavailable = masterIds.length ? await runAsPlatform(() => QuestionAvailabilityOverride.find({
    collegeId: owned.collegeId, masterQuestionId: { $in: masterIds }, available: false,
  }).select('masterQuestionId').lean()) : [];
  const unavailableIds = new Set(unavailable.map(row => row.masterQuestionId));
  const byLocal = new Map(locals.map(q => [String(q._id), q]));
  const questions = [];
  for (const item of items) {
    const masterId = item.masterQuestionId || aliasById.get(String(item.questionId));
    if (masterId) {
      const q = byMaster.get(masterId);
      if (isGlobalPublic(q) && !unavailableIds.has(masterId)) {
        questions.push({ questionId: masterId, title: q.title, difficulty: q.difficulty, savedAt: item.createdAt });
      }
    } else {
      const q = byLocal.get(String(item.questionId));
      if (q && canStudentSeeQuestion(q, user, settings)) {
        questions.push({ questionId: q._id, title: q.title, difficulty: q.difficulty, savedAt: item.createdAt });
      }
    }
  }
  return { questions, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}
const scoped = fn => (user, ...args) => independent(user) ? runAsPlatform(() => fn(user, ...args)) : fn(user, ...args);
module.exports = { save: scoped(save), remove: scoped(remove), status: scoped(status), list: scoped(list) };
