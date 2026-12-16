const MasterQuestion = require('../../models/MasterQuestion');
const QuestionAvailabilityOverride = require('../../models/QuestionAvailabilityOverride');
const College = require('../../models/College');
const mongoose = require('mongoose');
const QuestionVersionSnapshot = require('../../models/QuestionVersionSnapshot');
const QuestionValidationRecord = require('../../models/QuestionValidationRecord');
const { computeContentHash, computeTestSuiteHash } = require('../../shared/policies/masterQuestionIdentity');
const { evaluatePublicationEligibility } = require('../../shared/policies/questionPublicationPolicy');
const cache = require('../../shared/services/cacheService');
const ApiError = require('../../shared/utils/ApiError');

const EDITABLE = new Set(['kind', 'title', 'slug', 'description', 'difficulty', 'tags', 'learning', 'provenance',
  'inputFormat', 'outputFormat', 'constraints', 'examples', 'hints', 'explanations', 'starterCode',
  'referenceSolutions', 'testCases', 'mcq', 'supportedLanguages', 'timeLimitMs', 'memoryLimitKb',
  'comparatorConfig', 'sourceType', 'originReference', 'accessClass', 'status']);
const invalidatePublicQuestionViews = async () => Promise.all([
  cache.delPattern('cache:shared:questions:*'),
  cache.delPattern('cache:student:dash:*'),
  cache.delPattern('cache:student:status:*'),
]);

function assertSuperAdmin(actor) {
  if (!actor?._id || actor.role !== 'super_admin') throw new ApiError(403, 'Platform super admin required.');
}
function sanitizePatch(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new ApiError(400, 'Invalid question payload.');
  const forbidden = Object.keys(input).filter(key => !EDITABLE.has(key) && !['masterQuestionId', 'expectedVersion'].includes(key));
  if (forbidden.length) throw new ApiError(400, `Unsupported question fields: ${forbidden.join(', ')}`);
  return Object.fromEntries(Object.entries(input).filter(([key]) => EDITABLE.has(key)));
}
async function publicationAllowed(candidate) {
  if (candidate.status !== 'published') return;
  const records = await QuestionValidationRecord.find({ masterQuestionId: candidate.masterQuestionId }).lean();
  const readiness = evaluatePublicationEligibility(candidate, records, { allowDraftCandidate: true, requireJudge0: false });
  if (!readiness.eligible) throw new ApiError(409, `Publication blocked: ${readiness.blockers.join(', ')}`);
}
async function list(actor, { page = 1, limit = 25, search = '' } = {}) {
  assertSuperAdmin(actor);
  const n = Math.min(100, Math.max(1, Number(limit) || 25));
  const p = Math.max(1, Number(page) || 1);
  const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = escaped ? { $or: [{ title: new RegExp(escaped, 'i') }, { slug: new RegExp(escaped, 'i') }, { masterQuestionId: new RegExp(escaped, 'i') }] } : {};
  const [questions, total] = await Promise.all([
    MasterQuestion.find(filter).select('-testCases -referenceSolutions -mcq.correctOptionIds').sort({ createdAt: -1, _id: -1 }).skip((p - 1) * n).limit(n).lean(),
    MasterQuestion.countDocuments(filter),
  ]);
  return { questions, pagination: { page: p, limit: n, total, totalPages: Math.max(1, Math.ceil(total / n)) } };
}
async function get(actor, id) {
  assertSuperAdmin(actor);
  const found = await MasterQuestion.findOne({ masterQuestionId: id });
  if (!found) throw new ApiError(404, 'Global question not found.');
  return found;
}
async function create(actor, input) {
  assertSuperAdmin(actor);
  const fields = sanitizePatch(input);
  if (!input.masterQuestionId || !/^mq_[a-z0-9-]+$/.test(input.masterQuestionId)) throw new ApiError(400, 'Canonical master question ID required.');
  const candidate = new MasterQuestion({ ...fields, masterQuestionId: input.masterQuestionId, version: 1,
    status: fields.status || 'draft', publicationState: 'draft' });
  await candidate.validate();
  await publicationAllowed(candidate.toObject());
  if (candidate.status === 'published') candidate.publicationState = 'approved';
  const saved = await candidate.save();
  await invalidatePublicQuestionViews();
  return saved;
}
async function update(actor, id, input) {
  assertSuperAdmin(actor);
  const fields = sanitizePatch(input);
  const current = await get(actor, id);
  const expectedVersion = Number(input.expectedVersion);
  if (!Number.isInteger(expectedVersion) || expectedVersion !== current.version) throw new ApiError(409, 'Global question version conflict.');
  const candidate = new MasterQuestion({ ...current.toObject(), ...fields, version: current.version + 1 });
  await candidate.validate();
  const payload = Object.fromEntries(Object.keys(fields).map(key => [key, candidate.get(key)]));
  payload.version = current.version + 1;
  payload.contentHash = computeContentHash(candidate.toObject());
  payload.testSuiteHash = computeTestSuiteHash(candidate.toObject());
  await publicationAllowed({ ...candidate.toObject(), ...payload });
  payload.publicationState = candidate.status === 'published' ? 'approved' : 'draft';
  await QuestionVersionSnapshot.updateOne({ targetType: 'master_question', targetId: current._id, version: current.version },
    { $setOnInsert: { targetType: 'master_question', targetId: current._id, masterQuestionId: id,
      version: current.version, contentHash: current.contentHash, testSuiteHash: current.testSuiteHash,
      reason: 'global_admin_update', actorId: actor._id, snapshot: current.toObject() } }, { upsert: true });
  const updated = await MasterQuestion.findOneAndUpdate({ _id: current._id, version: current.version }, { $set: payload }, { returnDocument: 'after', runValidators: true });
  if (!updated) throw new ApiError(409, 'Global question version conflict.');
  await invalidatePublicQuestionViews();
  return updated;
}
async function setAvailability(actor, masterQuestionId, collegeId, input) {
  assertSuperAdmin(actor);
  if (!mongoose.Types.ObjectId.isValid(collegeId)) throw new ApiError(400, 'Invalid college ID.');
  if (!input || typeof input.available !== 'boolean' || typeof input.reason !== 'string' ||
      input.reason.trim().length < 5 || Object.keys(input).some(key => !['available', 'reason'].includes(key))) {
    throw new ApiError(400, 'Only approved availability and reason settings are accepted.');
  }
  const [master, college] = await Promise.all([
    MasterQuestion.findOne({ masterQuestionId }), College.findById(collegeId),
  ]);
  if (!master || !college || college.status === 'deleted') throw new ApiError(404, 'Question or college not found.');
  const override = await QuestionAvailabilityOverride.findOneAndUpdate({ collegeId, masterQuestionId },
    { $set: { available: input.available, reason: input.reason.trim(), approvedBy: actor._id,
      approvedAt: new Date() } }, { upsert: true, returnDocument: 'after', runValidators: true });
  await invalidatePublicQuestionViews();
  return override;
}
module.exports = { assertSuperAdmin, list, get, create, update, setAvailability };
