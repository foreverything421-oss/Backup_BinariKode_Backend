// Bounded background jobs for bulk review: scan (compute approvable set + evidence summary) and approve (chunked, idempotent).
// State lives in MongoDB so any replica can report progress. Approval re-validates every item on the server (version + eligibility).
const ApiError = require('../../shared/utils/ApiError');
const AuditLog = require('../../models/AuditLog');
const Job = require('../../models/ContentReviewJob');
const cacheService = require('../../shared/services/cacheService');
const review = require('./contentReview.service');

const MAX_BATCH = 5000, CHUNK = 25, STALE_MS = 5 * 60 * 1000;
const inc = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const filterOf = b => ({ kind: ['mcq', 'programming', 'lesson'].includes(b.kind) ? b.kind : 'programming', level: b.level || undefined, topic: b.topic || undefined, reviewStatus: b.reviewStatus === 'reviewed' ? 'reviewed' : 'pending' });

async function startScan(body, actor) {
  const filter = filterOf(body || {});
  const total = await review.countFilter(filter);
  const job = await Job.create({ type: 'scan', createdBy: actor._id, filter, progress: { done: 0, total } });
  setImmediate(async () => {
    const approvable = [], blockedReasons = {}, provenance = {}, tests = { items: 0, publicSample: 0, hidden: 0, minHidden: null }, validation = { items: 0, allLanguagesPassed: 0 };
    let blocked = 0, done = 0;
    try {
      const prov = await review.provenanceCounts(filter); let excludedByProvenance = 0;
      for (const p of prov) { provenance[p.key] = p.n; if (!p.internal) excludedByProvenance += p.n; }
      if (excludedByProvenance) { blocked += excludedByProvenance; done += excludedByProvenance; blockedReasons['provenance_not_internal_original (cannot be approved here)'] = excludedByProvenance; }
      await review.iterate({ ...filter, internalOnly: true }, async rows => {
        for (const r of rows) {
          if (r.tests) { tests.items++; tests.publicSample += r.tests.publicSample; tests.hidden += r.tests.hidden; tests.minHidden = tests.minHidden === null ? r.tests.hidden : Math.min(tests.minHidden, r.tests.hidden); }
          if (r.validation) { validation.items++; if (r.validation.languages > 0 && r.validation.passed === r.validation.languages) validation.allLanguagesPassed++; }
          if (r.approvable && approvable.length < MAX_BATCH) approvable.push({ id: r.id, version: r.version, topic: r.topic });
          else if (!r.approvable) { blocked++; inc(blockedReasons, (r.blockers[0] || 'blocked').split(':')[0]); }
        }
        done += rows.length; await Job.updateOne({ _id: job._id }, { $set: { 'progress.done': done, heartbeatAt: new Date() } });
      });
      await Job.updateOne({ _id: job._id }, { $set: { status: 'completed', 'progress.done': done, result: { total: done, approvable: approvable.length, blocked, truncated: approvable.length >= MAX_BATCH, blockedReasons, provenance, tests, validation, items: approvable } } });
    } catch (e) { await Job.updateOne({ _id: job._id }, { $set: { status: 'failed', error: e.message.slice(0, 300) } }); }
  });
  return { jobId: String(job._id) };
}

async function startApprove({ kind, items, note, confirmedCount }, actor) {
  if (!actor?._id || actor.role !== 'super_admin') throw new ApiError(403, 'Only super admins can record approvals.');
  if (!['mcq', 'programming', 'lesson'].includes(kind)) throw new ApiError(400, 'kind is required.');
  if (!Array.isArray(items) || !items.length || items.length > MAX_BATCH) throw new ApiError(400, `Provide 1-${MAX_BATCH} explicitly selected items.`);
  if (typeof note !== 'string' || note.trim().length < 10) throw new ApiError(400, 'A review note (min 10 characters) describing what you reviewed is required.');
  if (Number(confirmedCount) !== items.length) throw new ApiError(400, 'confirmedCount must equal the number of selected items.');
  const lockKey = 'lock:content-review-approve';
  const token = await cacheService.acquireLock(lockKey, 900);
  if (!token) throw new ApiError(409, 'Another bulk approval is already running.');
  const job = await Job.create({ type: 'approve', createdBy: actor._id, filter: { kind }, progress: { done: 0, total: items.length } });
  setImmediate(async () => {
    const approvedIds = []; const refused = []; let done = 0, already = 0;
    try {
      for (let i = 0; i < items.length; i += CHUNK) {
        const part = items.slice(i, i + CHUNK).map(x => ({ id: String(x.id), version: x.version }));
        const res = await review.approve({ kind, items: part, note }, actor, { audit: false, maxItems: CHUNK });
        for (const r of res.results) { if (r.approved) { approvedIds.push(r.id); if (r.already) already++; } else refused.push({ id: r.id, blockers: r.blockers }); }
        done += part.length; await Job.updateOne({ _id: job._id }, { $set: { 'progress.done': done, heartbeatAt: new Date() } });
      }
      await AuditLog.create({ collegeId: null, actorId: actor._id, actorRole: 'super_admin', action: 'CONTENT_REVIEW_BULK_RECORDED', targetType: 'Content', targetId: job._id,
        meta: { kind, requested: items.length, approved: approvedIds.length, alreadyReviewed: already, refused: refused.length, note: note.trim().slice(0, 500) } });
      await Job.updateOne({ _id: job._id }, { $set: { status: 'completed', result: { requested: items.length, approved: approvedIds.length, alreadyReviewed: already, refused: refused.slice(0, 200), refusedCount: refused.length } } });
    } catch (e) { await Job.updateOne({ _id: job._id }, { $set: { status: 'failed', error: e.message.slice(0, 300), result: { approvedSoFar: approvedIds.length } } }); }
    finally { await cacheService.releaseLock(lockKey, token); }
  });
  return { jobId: String(job._id) };
}

async function getJob(id, actor) {
  const j = await Job.findById(id).lean();
  if (!j) throw new ApiError(404, 'Job not found.');
  if (String(j.createdBy) !== String(actor._id)) throw new ApiError(403, 'Not your job.');
  if (j.status === 'running' && Date.now() - new Date(j.heartbeatAt).getTime() > STALE_MS) { // replica restarted mid-job; approvals are idempotent, so simply re-submit
    await Job.updateOne({ _id: j._id, status: 'running' }, { $set: { status: 'failed', error: 'Job interrupted; re-run it (approvals are idempotent).' } }); j.status = 'failed'; j.error = 'Job interrupted; re-run it (approvals are idempotent).';
  }
  return { id: String(j._id), type: j.type, status: j.status, progress: j.progress, result: j.result, error: j.error };
}

const csvCell = v => { const s = v === undefined || v === null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
/** Streams a consolidated review + validation report for the filtered dataset. */
async function streamReport(filter, res) {
  const f = filterOf(filter);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Content-Disposition', `attachment; filename="content-review-${f.kind}-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.write('id,kind,title,topic,level,difficulty,pool,provenance_source,provenance_license,review_status,version,sample_tests,hidden_tests,validated_languages,total_languages,approvable,blockers\n');
  await review.iterate(f, async rows => { for (const r of rows) res.write([r.id, r.kind, r.title, r.topic, r.level, r.difficulty, r.pool, r.provenance.source, r.provenance.license, r.reviewStatus, r.version,
    r.tests?.publicSample, r.tests?.hidden, r.validation?.passed, r.validation?.languages, r.approvable, (r.blockers || []).join(' | ')].map(csvCell).join(',') + '\n'); });
  res.end();
}
module.exports = { startScan, startApprove, getJob, streamReport };
