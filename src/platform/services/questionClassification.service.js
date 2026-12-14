const Question = require('../../models/Question');
const AuditLog = require('../../models/AuditLog');
const ApiError = require('../../shared/utils/ApiError');
const { isPlatformContext } = require('../../shared/context/tenantContext');
const cache = require('../../shared/services/cacheService');
const { taxonomy, validateClassification } = require('../../shared/policies/learningTaxonomy');

// Only the authenticated platform route calls this service; never trust a payload role.
async function updateClassification(id, actor, payload) {
  if (!actor || actor.role !== 'super_admin' || !isPlatformContext()) throw new ApiError(403, 'Platform administrator access required.');
  if (!payload || Object.keys(payload).some(key => !['learning', 'expectedVersion'].includes(key))) throw new ApiError(400, 'Unexpected classification request fields.');
  if (!Number.isInteger(payload.expectedVersion) || payload.expectedVersion < 1) throw new ApiError(400, 'A current question version is required.');
  const session = await Question.startSession();
  let updated;
  try {
    await session.withTransaction(async () => {
      const question = await Question.findById(id).select('difficulty version collegeId visibility isAssessmentOnly learning').session(session).lean();
      if (!question) throw new ApiError(404, 'Question not found.');
      const errors = validateClassification(payload.learning, question);
      if (errors.length) throw new ApiError(400, 'Invalid learning classification.', errors.map(message => ({ message })));
      if (payload.learning.pool === 'public_practice' && (question.isAssessmentOnly || question.visibility?.scope === 'private')) {
        throw new ApiError(409, 'Change the existing visibility and assessment-only policy explicitly before classifying as public practice.');
      }
      const changes = { learning: payload.learning };
      if (payload.learning.pool !== 'public_practice') changes.isAssessmentOnly = true;
      if (payload.learning.pool === 'private_teacher') changes['visibility.scope'] = 'private';
      // Optimistic concurrency prevents metadata edits from overwriting newer question content.
      const versionFilter = payload.expectedVersion === 1
        ? { $or: [{ version: 1 }, { version: { $exists: false } }] }
        : { version: payload.expectedVersion };
      updated = await Question.findOneAndUpdate({ _id: id, ...versionFilter },
        { $set: { ...changes, version: payload.expectedVersion + 1 } }, { returnDocument: 'after', runValidators: true, session });
      if (!updated) throw new ApiError(409, 'Question changed. Reload before saving classification.');
      await AuditLog.create([{ collegeId: question.collegeId, actorId: actor._id, actorRole: actor.role,
        action: 'question.classification.updated', targetType: 'Question', targetId: id,
        meta: { taxonomyVersion: taxonomy.version, previousVersion: payload.expectedVersion, version: updated.version, reviewStatus: payload.learning.reviewStatus, previousLearning: question.learning || null } }], { session });
    });
  } finally { await session.endSession(); }
  await Promise.all(['cache:teacher:questions:*', 'cache:questions:catalog:*', `cache:question:public:*:${id}`].map(pattern => cache.delPattern(pattern)));
  return { _id: updated._id, version: updated.version, learning: updated.learning };
}

module.exports = { updateClassification };
