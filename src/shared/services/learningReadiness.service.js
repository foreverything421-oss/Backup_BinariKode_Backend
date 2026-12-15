// Live release-readiness for personalized learning: published curricula + assessment/practice pool coverage per topic.
const MasterQuestion = require('../../models/MasterQuestion');
const PublishedCurriculum = require('../../models/PublishedCurriculum');
const { runAsPlatform } = require('../context/tenantContext');
const { blueprints } = require('../config/learning/curriculumBlueprints.v1');
const { taxonomy } = require('../policies/learningTaxonomy');

// Minimums verified against assessment blueprints x 3 unseen attempts (see docs/complte.md).
const MIN = { reservedMcq: 15, reservedCoding: 3, practiceCoding: 2 };
const live = { status: 'published', publicationState: { $in: ['approved', 'legacy_grandfathered'] }, 'learning.reviewStatus': 'reviewed' };

async function getLearningReadiness() {
  return runAsPlatform(async () => {
    const [published, groups] = await Promise.all([
      PublishedCurriculum.find({ status: 'published' }).sort({ version: -1 }).lean(),
      MasterQuestion.aggregate([{ $match: { ...live, 'learning.primaryTopicId': { $exists: true } } },
        { $group: { _id: { t: '$learning.primaryTopicId', k: '$kind', p: '$learning.pool' }, n: { $sum: 1 } } }]),
    ]);
    const n = (t, k, p) => groups.find(g => g._id.t === t && g._id.k === k && g._id.p === p)?.n || 0;
    const curricula = blueprints.map(b => { const p = published.find(x => x.blueprintId === b.id); return { blueprintId: b.id, name: b.name, level: b.level, stage: b.stage, publishedVersion: p?.version || null, publishedAt: p?.createdAt || null }; });
    const topics = taxonomy.topics.map(t => ({ topicId: t.id, level: t.level, stage: t.stage,
      reservedMcq: n(t.id, 'mcq', 'reserved_assessment'), reservedCoding: n(t.id, 'programming', 'reserved_assessment'), practiceCoding: n(t.id, 'programming', 'public_practice') }));
    const pend = await MasterQuestion.aggregate([{ $match: { 'provenance.reviewStatus': 'pending', 'provenance.license': 'internal_original', 'learning.primaryTopicId': { $exists: true } } },
      { $group: { _id: { t: '$learning.primaryTopicId', k: '$kind', p: '$learning.pool' }, n: { $sum: 1 } } }]);
    const pn = (t, k, p) => pend.find(g => g._id.t === t && g._id.k === k && g._id.p === p)?.n || 0;
    for (const t of topics) {
      t.shortage = { reservedMcq: Math.max(0, MIN.reservedMcq - t.reservedMcq), reservedCoding: Math.max(0, MIN.reservedCoding - t.reservedCoding), practiceCoding: Math.max(0, MIN.practiceCoding - t.practiceCoding) };
      t.pendingReview = { reservedMcq: pn(t.topicId, 'mcq', 'reserved_assessment'), reservedCoding: pn(t.topicId, 'programming', 'reserved_assessment'), practiceCoding: pn(t.topicId, 'programming', 'public_practice') };
    }
    const short = topics.filter(t => t.reservedMcq < MIN.reservedMcq || t.reservedCoding < MIN.reservedCoding || t.practiceCoding < MIN.practiceCoding);
    const unpublished = curricula.filter(c => !c.publishedVersion);
    const checks = [
      { id: 'curricula_published', label: 'All curriculum blueprints published', passed: unpublished.length === 0, mandatory: true, detail: unpublished.length ? `Unpublished: ${unpublished.map(c => c.blueprintId).join(', ')}` : `${curricula.length} published` },
      { id: 'assessment_pools', label: `Every topic has reviewed assessment pools (>= ${MIN.reservedMcq} MCQ, >= ${MIN.reservedCoding} coding) and >= ${MIN.practiceCoding} practice coding`, passed: short.length === 0, mandatory: true, detail: short.length ? `${short.length} topics short, e.g. ${short.slice(0, 5).map(t => t.topicId).join(', ')}` : `${topics.length} topics covered` },
    ];
    return { ready: checks.every(c => !c.mandatory || c.passed), checks, curricula, topics, minimums: MIN, evaluatedAt: new Date() };
  });
}
module.exports = { getLearningReadiness, MIN };
