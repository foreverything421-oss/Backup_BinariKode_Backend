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
  if (!internal(d)) return { blockers: ['provenance_not_internal_original (cannot be approved here)'], eligible: false, alreadyReviewed: d.provenance?.reviewStatus === 'reviewed' };
  if (d.provenance?.reviewStatus === 'reviewed') return { blockers, eligible: blockers.length === 0, alreadyReviewed: true };
  const el = evaluatePublicationEligibility(asReviewed(d, actorId, new Date()), recs || [], { allowDraftCandidate: true, coverageTargets: true });
  blockers.push(...el.blockers);
  return { blockers, eligible: blockers.length === 0 };
}
const counts = d => { const t = d.testCases || []; return { publicSample: t.filter(x => x.disclosure === 'public_sample').length, hidden: t.filter(x => x.disclosure !== 'public_sample').length }; };
const validation = recs => ({ languages: recs.length, passed: recs.filter(r => r.validationStatus === 'locally_execution_validated').length, methods: [...new Set(recs.map(r => r.independentVerification?.method).filter(Boolean))] });

const enc = v => Buffer.from(JSON.stringify(v)).toString('base64url');
const dec = c => { try { const v = JSON.parse(Buffer.from(String(c), 'base64url').toString()); return Array.isArray(v) && v.length === 2 ? v : null; } catch { return null; } };
const lessonRow = l => ({ id: l.lessonId, kind: 'lesson', title: l.title, topic: l.topicId, level: l.level, status: l.status, version: l.version, reviewStatus: l.provenance?.reviewStatus,
  provenance: { source: l.provenance?.source, license: l.provenance?.license }, blockers: l.provenance?.license === 'internal_original' ? [] : ['provenance_not_internal_original (cannot be approved here)'],
  approvable: l.provenance?.license === 'internal_original' && l.provenance?.reviewStatus === 'pending' });
const mqRow = (d, recs) => { const a = assess(d, recs); return { id: d.masterQuestionId, kind: d.kind, title: d.title, difficulty: d.difficulty, topic: d.learning.primaryTopicId, level: d.learning.level,
  pool: d.learning.pool, status: d.status, publicationState: d.publicationState, reviewStatus: d.provenance?.reviewStatus, version: d.version,
  provenance: { source: d.provenance?.source, license: d.provenance?.license }, tests: d.kind === 'programming' ? counts(d) : undefined, validation: d.kind === 'programming' ? validation(recs || []) : undefined,
  blockers: a.blockers, approvable: a.eligible && !a.alreadyReviewed }; };

/** Keyset (cursor) query over one content type. Sort key: topic, then id. */
function pageQuery({ kind = 'programming', level, topic, reviewStatus = 'pending', cursor, internalOnly = false }) {
  const c = cursor ? dec(cursor) : null;
  if (kind === 'lesson') {
    const q = { ...(level && { level }), ...(topic && { topicId: topic }), 'provenance.reviewStatus': reviewStatus, ...(internalOnly && { 'provenance.license': 'internal_original' }) };
    const page = c ? { $or: [{ topicId: { $gt: c[0] } }, { topicId: c[0], lessonId: { $gt: c[1] } }] } : null;
    return { coll: LES(), base: q, q: page ? { $and: [q, page] } : q, sort: { topicId: 1, lessonId: 1 }, proj: { lessonId: 1, title: 1, topicId: 1, level: 1, status: 1, version: 1, provenance: 1 }, key: l => [l.topicId, l.lessonId], map: l => lessonRow(l), lesson: true };
  }
  const q = { 'learning.primaryTopicId': { $exists: true }, kind: kind === 'mcq' ? 'mcq' : 'programming', 'provenance.reviewStatus': reviewStatus, ...(internalOnly && { 'provenance.source': 'original_binarikode', 'provenance.license': 'internal_original' }),
    ...(level && { 'learning.level': level }), ...(topic && { 'learning.primaryTopicId': topic }) };
  const page = c ? { $or: [{ 'learning.primaryTopicId': { $gt: c[0] } }, { 'learning.primaryTopicId': c[0], masterQuestionId: { $gt: c[1] } }] } : null;
  return { coll: MQ(), base: q, q: page ? { $and: [q, page] } : q, sort: { 'learning.primaryTopicId': 1, masterQuestionId: 1 }, proj: { referenceSolutions: 0 }, key: d => [d.learning.primaryTopicId, d.masterQuestionId] };
}
async function fetchRows(pq, limit) {
  const docs = await pq.coll.find(pq.q, { projection: pq.proj }).sort(pq.sort).limit(limit).toArray();
  const recs = pq.lesson ? null : await recordsFor(docs.map(d => d.masterQuestionId));
  const rows = docs.map(d => pq.lesson ? pq.map(d) : mqRow(d, recs.get(d.masterQuestionId)));
  return { rows, last: docs.length ? pq.key(docs[docs.length - 1]) : null, full: docs.length === limit };
}
async function list(f = {}) {
  const limit = Math.min(Math.max(Number(f.limit) || 40, 1), 100), pq = pageQuery(f);
  const [{ rows, last, full }, total] = await Promise.all([fetchRows(pq, limit), f.cursor ? null : pq.coll.countDocuments(pq.base)]);
  return { total, rows, nextCursor: full && last ? enc(last) : null };
}
/** Visits every item of the filtered dataset in bounded chunks (default 100). */
async function iterate(f, fn, chunk = 100) {
  let cursor = null;
  for (;;) {
    const pq = pageQuery({ ...f, cursor }); const { rows, last, full } = await fetchRows(pq, chunk);
    if (rows.length) await fn(rows);
    if (!full || !last) return; cursor = enc(last);
  }
}
/** Counts by provenance for a filter without loading documents. */
async function provenanceCounts(f) {
  const pq = pageQuery(f); const field = pq.lesson ? 'provenance' : 'provenance';
  const g = await pq.coll.aggregate([{ $match: pq.base }, { $group: { _id: { s: `$${field}.source`, l: `$${field}.license` }, n: { $sum: 1 } } }]).toArray();
  return g.map(x => ({ key: `${x._id.s}/${x._id.l}`, n: x.n, internal: x._id.l === 'internal_original' && (pq.lesson || x._id.s === 'original_binarikode') }));
}
const countFilter = f => { const pq = pageQuery(f); return pq.coll.countDocuments(pq.base); };

async function detail(kind, id) {
  if (kind === 'lesson') { const l = await LES().findOne({ lessonId: id }); if (!l) throw new ApiError(404, 'Lesson not found.'); const row = lessonRow(l); return { kind, id, version: l.version, lesson: l, blockers: row.blockers, approvable: row.approvable }; }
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
async function approve({ kind, items, note }, actor, { audit = true, maxItems = 200 } = {}) {
  if (!actor?._id || actor.role !== 'super_admin') throw new ApiError(403, 'Only super admins can record approvals.');
  if (!Array.isArray(items) || !items.length || items.length > maxItems) throw new ApiError(400, `Provide 1-${maxItems} explicitly selected items.`);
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
      if (d.provenance?.reviewStatus === 'reviewed' && d.provenance?.reviewedVersion === d.version) { results.push({ id: it.id, approved: true, already: true }); continue; }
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
  if (audit) await AuditLog.create({ collegeId: null, actorId: actor._id, actorRole: 'super_admin', action: 'CONTENT_REVIEW_RECORDED', targetType: 'Content', targetId: null,
    meta: { kind, requested: items.length, approved: approved.length, approvedIds: approved.slice(0, 200), note: note.trim().slice(0, 500) } });
  return { requested: items.length, approved: approved.length, results };
}
// ---- language variants of MCQs (same question identity; approved separately from the base content, so base approvals are untouched)
const PENDING = { kind: 'mcq', 'mcq.variants': { $elemMatch: { reviewStatus: 'pending' } } };
async function variantSummary() {
  const rows = await MQ().aggregate([{ $match: { kind: 'mcq', 'mcq.variants.0': { $exists: true } } }, { $unwind: '$mcq.variants' },
    { $group: { _id: { l: '$mcq.variants.language', s: '$mcq.variants.reviewStatus', v: { $ifNull: ['$mcq.variants.verification.method', 'none'] } }, n: { $sum: 1 } } }]).toArray();
  const out = { pending: {}, reviewed: {}, unverifiedPending: 0 };
  for (const r of rows) { (out[r._id.s] ||= {})[r._id.l] = (out[r._id.s][r._id.l] || 0) + r.n; if (r._id.s === 'pending' && r._id.v === 'none') out.unverifiedPending += r.n; }
  out.pendingTotal = Object.values(out.pending).reduce((a, b) => a + b, 0);
  return out;
}
async function variantSamples(limit = 6) {
  const docs = await MQ().find(PENDING, { projection: { masterQuestionId: 1, 'mcq.variants': 1, 'mcq.correctOptionIds': 1 } }).limit(Math.min(limit, 20)).toArray();
  return docs.map(d => ({ id: d.masterQuestionId, correctOptionIds: d.mcq.correctOptionIds, variants: d.mcq.variants.filter(v => v.reviewStatus === 'pending').map(v => ({ language: v.language, prompt: v.prompt, verification: v.verification })) }));
}
async function approveVariants({ confirmedCount, note }, actor) {
  const sum = await variantSummary();
  if (!Number.isInteger(confirmedCount) || confirmedCount !== sum.pendingTotal) throw new ApiError(409, `Pending variant count changed (now ${sum.pendingTotal}); refresh and confirm again.`);
  if (sum.unverifiedPending) throw new ApiError(409, 'Some pending variants have no verification record; they are never auto-approved.');
  const now = new Date();
  const r = await MQ().updateMany(PENDING, { $set: { 'mcq.variants.$[v].reviewStatus': 'reviewed', 'mcq.variants.$[v].reviewedBy': actor._id, 'mcq.variants.$[v].reviewedAt': now } }, { arrayFilters: [{ 'v.reviewStatus': 'pending', 'v.verification': { $ne: null } }] });
  await AuditLog.create({ collegeId: null, actorId: actor._id, actorRole: 'super_admin', action: 'CONTENT_REVIEW_RECORDED', targetType: 'McqLanguageVariants', targetId: null, meta: { variants: sum.pendingTotal, questions: r.modifiedCount, byLanguage: sum.pending, note: String(note || '').slice(0, 500) } });
  return { questionsUpdated: r.modifiedCount, variantsApproved: sum.pendingTotal };
}

module.exports = { variantSummary, variantSamples, approveVariants, list, iterate, countFilter, provenanceCounts, detail, approve, assess, recordsFor };
