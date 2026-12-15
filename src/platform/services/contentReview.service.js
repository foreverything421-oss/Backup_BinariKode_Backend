// Super Admin content review: list/inspect pending curriculum content and record explicit approvals.
// Reuses the central publication policy; never approves unknown-provenance, wrongly-versioned or policy-ineligible content.
const mongoose = require('mongoose');
const ApiError = require('../../shared/utils/ApiError');
const AuditLog = require('../../models/AuditLog');
const { evaluatePublicationEligibility } = require('../../shared/policies/questionPublicationPolicy');

const MQ = () => mongoose.connection.collection('masterquestions');
const REC = () => mongoose.connection.collection('questionvalidationrecords');
const LES = () => mongoose.connection.collection('learninglessons');
const internal = d => d.provenance?.source === 'original_binarikode' && d.provenance?.license === 'internal_original';
const asReviewed = (d, actorId, now) => ({ ...d, learning: { ...d.learning, reviewStatus: 'reviewed' },
  provenance: { ...d.provenance, reviewStatus: 'reviewed', reviewedBy: actorId, reviewedAt: now } });

async function recordsFor(ids) {
  const by = new Map();
  for (const r of await REC().find({ masterQuestionId: { $in: ids } }).toArray()) { (by.get(r.masterQuestionId) || by.set(r.masterQuestionId, []).get(r.masterQuestionId)).push(r); }
  return by;
}
function assess(d, recs, actorId = new mongoose.Types.ObjectId()) { // placeholder reviewer: evaluates "would this be eligible once reviewed"
  const blockers = [];
  if (!internal(d)) blockers.push('provenance_not_internal_original (cannot be approved here)');
  if (d.provenance?.reviewStatus === 'reviewed') return { blockers, eligible: blockers.length === 0, alreadyReviewed: true };
  const el = evaluatePublicationEligibility(asReviewed(d, actorId, new Date()), recs || [], { allowDraftCandidate: true, coverageTargets: true });
  blockers.push(...el.blockers);
  return { blockers, eligible: blockers.length === 0 };
}
const counts = d => { const t = d.testCases || []; return { publicSample: t.filter(x => x.disclosure === 'public_sample').length, hidden: t.filter(x => x.disclosure !== 'public_sample').length }; };
const validation = recs => ({ languages: recs.length, passed: recs.filter(r => r.validationStatus === 'locally_execution_validated').length, methods: [...new Set(recs.map(r => r.independentVerification?.method).filter(Boolean))] });

async function list({ kind = 'programming', level, topic, reviewStatus = 'pending', page = 1, limit = 25 } = {}) {
  limit = Math.min(Math.max(Number(limit) || 25, 1), 50); page = Math.max(Number(page) || 1, 1);
  if (kind === 'lesson') {
    const q = { ...(level && { level }), ...(topic && { topicId: topic }), 'provenance.reviewStatus': reviewStatus };
    const [rows, total] = await Promise.all([LES().find(q, { projection: { lessonId: 1, title: 1, topicId: 1, level: 1, status: 1, version: 1, provenance: 1 } }).sort({ topicId: 1, lessonId: 1 }).skip((page - 1) * limit).limit(limit).toArray(), LES().countDocuments(q)]);
    return { total, page, limit, rows: rows.map(l => ({ id: l.lessonId, kind: 'lesson', title: l.title, topic: l.topicId, level: l.level, status: l.status, version: l.version, reviewStatus: l.provenance?.reviewStatus,
      provenance: { source: l.provenance?.source, license: l.provenance?.license }, blockers: l.provenance?.license === 'internal_original' ? [] : ['provenance_not_internal_original (cannot be approved here)'], approvable: l.provenance?.license === 'internal_original' && l.provenance?.reviewStatus === 'pending' })) };
  }
  const q = { 'learning.primaryTopicId': { $exists: true }, kind: kind === 'mcq' ? 'mcq' : 'programming', 'provenance.reviewStatus': reviewStatus,
    ...(level && { 'learning.level': level }), ...(topic && { 'learning.primaryTopicId': topic }) };
  const [docs, total] = await Promise.all([MQ().find(q, { projection: { 'referenceSolutions': 0 } }).sort({ 'learning.primaryTopicId': 1, masterQuestionId: 1 }).skip((page - 1) * limit).limit(limit).toArray(), MQ().countDocuments(q)]);
  const recs = await recordsFor(docs.map(d => d.masterQuestionId));
  return { total, page, limit, rows: docs.map(d => { const a = assess(d, recs.get(d.masterQuestionId)); return { id: d.masterQuestionId, kind: d.kind, title: d.title, difficulty: d.difficulty, topic: d.learning.primaryTopicId, level: d.learning.level,
    pool: d.learning.pool, status: d.status, publicationState: d.publicationState, reviewStatus: d.provenance?.reviewStatus, version: d.version,
    provenance: { source: d.provenance?.source, license: d.provenance?.license }, tests: d.kind === 'programming' ? counts(d) : undefined, validation: d.kind === 'programming' ? validation(recs.get(d.masterQuestionId) || []) : undefined,
    blockers: a.blockers, approvable: a.eligible && !a.alreadyReviewed } }) };
}

async function detail(kind, id) {
  if (kind === 'lesson') { const l = await LES().findOne({ lessonId: id }); if (!l) throw new ApiError(404, 'Lesson not found.'); return { kind, lesson: l }; }
  const d = await MQ().findOne({ masterQuestionId: id }); if (!d) throw new ApiError(404, 'Question not found.');
  const recs = (await recordsFor([id])).get(id) || [];
  const a = assess(d, recs);
  return { kind: d.kind, id, version: d.version, title: d.title, description: d.description, inputFormat: d.inputFormat, outputFormat: d.outputFormat, constraints: d.constraints, difficulty: d.difficulty,
    learning: d.learning, provenance: d.provenance, status: d.status, publicationState: d.publicationState, examples: d.examples, hints: d.hints, mcq: d.mcq,
    sampleTests: (d.testCases || []).filter(t => t.disclosure === 'public_sample').map(t => ({ input: t.input, expectedOutput: t.expectedOutput })), tests: d.kind === 'programming' ? counts(d) : undefined,
    referencePython: d.referenceSolutions?.python, validationRecords: recs.map(r => ({ language: r.language, status: r.validationStatus, performancePassed: r.performanceValidation?.passed, wrongSolutionsRejected: r.incorrectSolutionRejection?.rejectedCount, independent: r.independentVerification?.method })),
    blockers: a.blockers, approvable: a.eligible && !a.alreadyReviewed };
}

/** items: [{ id, version }] — explicit, reviewed by the admin. Blocked items are left untouched and reported. */
async function approve({ kind, items, note }, actor) {
  if (!actor?._id || actor.role !== 'super_admin') throw new ApiError(403, 'Only super admins can record approvals.');
  if (!Array.isArray(items) || !items.length || items.length > 200) throw new ApiError(400, 'Provide 1-200 explicitly selected items.');
  if (typeof note !== 'string' || note.trim().length < 10) throw new ApiError(400, 'A review note (min 10 characters) describing what you reviewed is required.');
  const now = new Date(), results = [];
  const actorId = new mongoose.Types.ObjectId(String(actor._id));
  for (const it of items) {
    try {
      if (kind === 'lesson') {
        const l = await LES().findOne({ lessonId: it.id });
        if (!l) throw new Error('not_found'); if (l.version !== it.version) throw new Error('content_changed_since_viewed');
        if (l.provenance?.license !== 'internal_original' || l.provenance?.reviewStatus !== 'pending') throw new Error('not_approvable');
        const r = await LES().updateOne({ _id: l._id, version: l.version, 'provenance.reviewStatus': 'pending' }, { $set: { 'provenance.reviewStatus': 'reviewed', 'provenance.reviewedBy': String(actor._id), 'provenance.reviewedAt': now, 'provenance.reviewedVersion': l.version, status: 'published' } });
        if (!r.modifiedCount) throw new Error('concurrent_change');
        results.push({ id: it.id, approved: true }); continue;
      }
      const d = await MQ().findOne({ masterQuestionId: it.id });
      if (!d) throw new Error('not_found'); if (d.version !== it.version) throw new Error('content_changed_since_viewed');
      if (d.provenance?.reviewStatus !== 'pending') throw new Error('not_pending');
      const a = assess(d, (await recordsFor([it.id])).get(it.id), actorId);
      if (!a.eligible) { results.push({ id: it.id, approved: false, blockers: a.blockers }); continue; }
      const r = await MQ().updateOne({ _id: d._id, version: d.version, 'provenance.reviewStatus': 'pending' }, { $set: {
        'provenance.reviewStatus': 'reviewed', 'provenance.reviewedBy': actorId, 'provenance.reviewedAt': now, 'provenance.reviewedVersion': d.version, 'provenance.reviewNote': note.trim().slice(0, 500),
        'learning.reviewStatus': 'reviewed', publicationState: 'approved', status: 'published',
        ...(d.learning?.pool === 'public_practice' ? { accessClass: 'public_practice' } : {}) } });
      if (!r.modifiedCount) throw new Error('concurrent_change');
      results.push({ id: it.id, approved: true });
    } catch (e) { results.push({ id: it.id, approved: false, blockers: [e.message] }); }
  }
  const approved = results.filter(r => r.approved).map(r => r.id);
  await AuditLog.create({ collegeId: null, actorId: actor._id, actorRole: 'super_admin', action: 'CONTENT_REVIEW_RECORDED', targetType: 'Content', targetId: null,
    meta: { kind, requested: items.length, approved: approved.length, approvedIds: approved.slice(0, 200), note: note.trim().slice(0, 500) } });
  return { requested: items.length, approved: approved.length, results };
}
module.exports = { list, detail, approve, assess, recordsFor };
