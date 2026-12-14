const Question = require('../../models/Question');
const AuditLog = require('../../models/AuditLog');
const ApiError = require('../../shared/utils/ApiError');
const { isPlatformContext } = require('../../shared/context/tenantContext');
const cache = require('../../shared/services/cacheService');

function validate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(key => !['source', 'license', 'evidenceReference', 'reviewStatus'].includes(key))) return false;
  return ['original_binarikode', 'imported', 'licensed', 'unknown'].includes(input.source) &&
    typeof input.license === 'string' && input.license.trim().length > 0 && input.license.length <= 120 &&
    typeof input.evidenceReference === 'string' && input.evidenceReference.trim().length >= 5 && input.evidenceReference.length <= 500 &&
    ['pending', 'reviewed', 'rejected'].includes(input.reviewStatus) &&
    (input.reviewStatus !== 'reviewed' || (input.source !== 'unknown' && input.license.toLowerCase() !== 'unknown'));
}

async function updateProvenance(id, actor, payload) {
  if (!actor || actor.role !== 'super_admin' || !isPlatformContext()) throw new ApiError(403, 'Platform administrator access required.');
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
      Object.keys(payload).some(key => !['expectedVersion', 'provenance'].includes(key)) ||
      !Number.isInteger(payload.expectedVersion) || payload.expectedVersion < 1 || !validate(payload.provenance)) {
    throw new ApiError(400, 'Invalid provenance review.');
  }
  const session = await Question.startSession();
  let updated;
  try {
    await session.withTransaction(async () => {
      const question = await Question.findById(id).select('collegeId version provenance').session(session).lean();
      if (!question) throw new ApiError(404, 'Question not found.');
      const versionFilter = payload.expectedVersion === 1
        ? { $or: [{ version: 1 }, { version: { $exists: false } }] }
        : { version: payload.expectedVersion };
      const evidence = { ...payload.provenance, reviewedBy: payload.provenance.reviewStatus === 'reviewed' ? actor._id : null,
        reviewedAt: payload.provenance.reviewStatus === 'reviewed' ? new Date() : null };
      updated = await Question.findOneAndUpdate({ _id: id, ...versionFilter },
        { $set: { provenance: evidence, version: payload.expectedVersion + 1 } },
        { returnDocument: 'after', runValidators: true, session });
      if (!updated) throw new ApiError(409, 'Question changed. Reload before saving provenance.');
      await AuditLog.create([{ collegeId: question.collegeId, actorId: actor._id, actorRole: actor.role,
        action: 'question.provenance.updated', targetType: 'Question', targetId: id,
        meta: { previousVersion: payload.expectedVersion, version: updated.version,
          previousProvenance: question.provenance || null, reviewStatus: evidence.reviewStatus } }], { session });
    });
  } finally { await session.endSession(); }
  await Promise.all(['cache:teacher:questions:*', 'cache:questions:catalog:*', `cache:question:public:*:${id}`].map(key => cache.delPattern(key)));
  return { _id: updated._id, version: updated.version, provenance: updated.provenance };
}

module.exports = { updateProvenance, validate };
