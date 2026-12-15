const MasterQuestion = require('../../models/MasterQuestion');
const QuestionValidationRecord = require('../../models/QuestionValidationRecord');
const PublishedCurriculum = require('../../models/PublishedCurriculum');
const AuditLog = require('../../models/AuditLog');
const ApiError = require('../../shared/utils/ApiError');
const { blueprints } = require('../../shared/config/learning/curriculumBlueprints.v1');
const { assessCurriculumReadiness } = require('../../shared/policies/curriculumReadiness');

/**
 * Publishes an immutable curriculum version ONLY when every subtopic satisfies
 * the centralized publication gate and execution validation requirements.
 */
async function publishCurriculumVersion(blueprintId, actor, { requireJudge0 = false } = {}) {
  const draft = blueprints.find(b => b.id === blueprintId);
  if (!draft) throw new ApiError(404, `Curriculum blueprint "${blueprintId}" not found.`);

  const masters = await MasterQuestion.find({
    status: 'published',
    'learning.level': draft.level,
    'learning.stage': draft.stage,
    'learning.reviewStatus': 'reviewed',
  }).lean();

  const valRecords = masters.length
    ? await QuestionValidationRecord.find({
        masterQuestionId: { $in: masters.map(m => m.masterQuestionId) },
      }).lean()
    : [];

  const valLookup = new Map();
  for (const r of valRecords) {
    if (!valLookup.has(r.masterQuestionId)) valLookup.set(r.masterQuestionId, []);
    valLookup.get(r.masterQuestionId).push(r);
  }

  // Evaluate readiness using a candidate 'published' view of the draft
  const readiness = assessCurriculumReadiness(
    { ...draft, status: 'published' },
    masters,
    valLookup,
    { requireJudge0 }
  );

  if (!readiness.ready) {
    throw new ApiError(409, `Curriculum "${blueprintId}" cannot be published: coverage or execution validation gaps remain.`, [
      { status: readiness.status, gaps: readiness.gaps.length, validationGaps: readiness.validationGaps.length },
    ]);
  }

  const latest = await PublishedCurriculum.findOne({ blueprintId }).sort({ version: -1 }).lean();
  const nextVersion = latest ? latest.version + 1 : 1;

  const created = await PublishedCurriculum.create({
    blueprintId: draft.id,
    version: nextVersion,
    taxonomyVersion: draft.taxonomyVersion,
    level: draft.level,
    stage: draft.stage,
    name: draft.name,
    masteryThreshold: draft.masteryThreshold,
    status: 'published',
    modules: draft.modules,
    validationSnapshot: {
      masterCount: masters.length,
      requireJudge0,
      validatedAt: new Date(),
    },
    publishedBy: actor?._id || null,
  });

  if (actor?._id) {
    await AuditLog.create({
      collegeId: null,
      actorId: actor._id,
      actorRole: actor.role || 'super_admin',
      action: 'CURRICULUM_PUBLISHED',
      targetType: 'PublishedCurriculum',
      targetId: created._id,
      meta: { blueprintId, version: nextVersion, requireJudge0 },
    });
  }

  return created;
}

module.exports = { publishCurriculumVersion };
