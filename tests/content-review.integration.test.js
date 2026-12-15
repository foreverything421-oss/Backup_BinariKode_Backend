process.env.NODE_ENV = 'test'; process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const svc = require('../src/platform/services/contentReview.service');
const AuditLog = require('../src/models/AuditLog');
const uri = process.env.LEARNING_ASSESS_TEST_MONGODB_URI;
const dbName = `content_review_test_${process.pid}_${Date.now()}`;
const admin = { _id: new mongoose.Types.ObjectId(), role: 'super_admin' };
before(async () => { if (uri) await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 }); });
after(async () => { if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); } try { require('../src/shared/config/redis').redis.disconnect(); } catch {} });
const mcq = (id, over = {}) => ({ masterQuestionId: id, kind: 'mcq', title: id, slug: id, description: 'What is printed by the program?', difficulty: 'Easy', version: 1, status: 'draft', publicationState: 'pending_review', accessClass: 'public_practice', isAssessmentOnly: false,
  provenance: { source: 'original_binarikode', license: 'internal_original', evidenceReference: 'repository:test', reviewStatus: 'pending' },
  learning: { taxonomyVersion: 1, level: 'beginner', stage: 'foundation', primaryTopicId: 'variables', secondaryTopicIds: [], subtopicIds: ['variables.integers'], objectiveIds: ['variables.integers.apply'], patternIds: ['input-output'], prerequisiteIds: [], difficultyScore: 3, estimatedTimeMinutes: 2, usage: ['additional-practice'], pool: 'public_practice', reviewStatus: 'draft' },
  mcq: { prompt: 'What is printed by the program?', options: [{ id: 'A', text: '1' }, { id: 'B', text: '2' }], correctOptionIds: ['B'], multipleCorrect: false, explanation: 'Because 2.' }, ...over });

test('content review: list, blockers, explicit approval with identity/version, no auto-approval of unsafe content', { skip: !uri }, async () => {
  const c = mongoose.connection.collection('masterquestions');
  await c.insertMany([mcq('mq_ok'), mcq('mq_unknown', { provenance: { source: 'unknown', license: 'unknown', evidenceReference: 'x', reviewStatus: 'pending' } }),
    { ...mcq('mq_code'), kind: 'programming', mcq: undefined, description: 'Read two numbers and print their sum.', testCases: [], referenceSolutions: { python: 'print(1)' } }]);
  const l = await svc.list({ kind: 'mcq' });
  assert.equal(l.total, 2);
  const ok = l.rows.find(r => r.id === 'mq_ok'), unk = l.rows.find(r => r.id === 'mq_unknown');
  assert.equal(ok.approvable, true, JSON.stringify(ok.blockers)); assert.equal(unk.approvable, false);
  assert.match(unk.blockers.join(), /provenance/);
  const code = (await svc.list({ kind: 'programming' })).rows[0];
  assert.equal(code.approvable, false); assert.ok(code.blockers.length > 0);

  await assert.rejects(svc.approve({ kind: 'mcq', items: [{ id: 'mq_ok', version: 1 }], note: 'short' }, admin), /review note/);
  await assert.rejects(svc.approve({ kind: 'mcq', items: [{ id: 'mq_ok', version: 1 }], note: 'reviewed fully' }, { _id: admin._id, role: 'college_admin' }), /super admins/);
  const res = await svc.approve({ kind: 'mcq', items: [{ id: 'mq_ok', version: 2 }, { id: 'mq_unknown', version: 1 }, { id: 'mq_code', version: 1 }], note: 'Checked prompt and answer by hand' }, admin);
  assert.equal(res.approved, 0);                                   // stale version, unknown provenance, failed validation: all refused
  assert.equal((await c.findOne({ masterQuestionId: 'mq_ok' })).provenance.reviewStatus, 'pending');
  const done = await svc.approve({ kind: 'mcq', items: [{ id: 'mq_ok', version: 1 }], note: 'Checked prompt and answer by hand' }, admin);
  assert.equal(done.approved, 1);
  const d = await c.findOne({ masterQuestionId: 'mq_ok' });
  assert.equal(String(d.provenance.reviewedBy), String(admin._id)); assert.equal(d.provenance.reviewedVersion, 1); assert.ok(d.provenance.reviewedAt);
  assert.equal(d.publicationState, 'approved'); assert.equal(d.status, 'published'); assert.equal(d.learning.reviewStatus, 'reviewed');
  assert.equal((await svc.list({ kind: 'mcq', reviewStatus: 'reviewed' })).total, 1);
  assert.equal((await c.findOne({ masterQuestionId: 'mq_unknown' })).provenance.reviewStatus, 'pending');
  assert.ok(await AuditLog.findOne({ action: 'CONTENT_REVIEW_RECORDED', actorId: admin._id }));
  const det = await svc.detail('mcq', 'mq_unknown'); assert.equal(det.approvable, false); assert.equal(det.mcq.correctOptionIds[0], 'B');
});

test('bulk review: cursor pagination, scan job, bounded idempotent approval job, report', { skip: !uri }, async () => {
  const jobs = require('../src/platform/services/contentReviewJobs.service');
  const c = mongoose.connection.collection('masterquestions');
  await c.deleteMany({});
  await c.insertMany([...Array.from({ length: 7 }, (_, i) => mcq(`mq_b${i}`)), mcq('mq_bunk', { provenance: { source: 'imported', license: 'unknown', evidenceReference: 'x', reviewStatus: 'pending' } })]);
  const seen = new Set(); let cursor = null, pages = 0, total = null;
  do { const r = await svc.list({ kind: 'mcq', limit: 3, cursor }); if (r.total !== null) total = r.total; r.rows.forEach(x => { assert.ok(!seen.has(x.id)); seen.add(x.id); }); cursor = r.nextCursor; pages++; } while (cursor);
  assert.equal(seen.size, 8); assert.equal(total, 8); assert.equal(pages, 3);
  const wait = async id => { for (let i = 0; i < 100; i++) { const j = await jobs.getJob(id, admin); if (j.status !== 'running') return j; await new Promise(r => setTimeout(r, 100)); } throw new Error('job timeout'); };
  const scan = await wait((await jobs.startScan({ kind: 'mcq' }, admin)).jobId);
  assert.equal(scan.status, 'completed'); assert.equal(scan.result.approvable, 7); assert.equal(scan.result.blocked, 1);
  assert.ok(!scan.result.items.some(i => i.id === 'mq_bunk'));
  await assert.rejects(jobs.startApprove({ kind: 'mcq', items: scan.result.items, note: 'Reviewed the whole batch by hand', confirmedCount: 3 }, admin), /confirmedCount/);
  await assert.rejects(jobs.getJob(scan.id, { _id: new mongoose.Types.ObjectId() }), /Not your job/);
  const items = [...scan.result.items, { id: 'mq_bunk', version: 1 }];
  const done = await wait((await jobs.startApprove({ kind: 'mcq', items, note: 'Reviewed the whole batch by hand', confirmedCount: items.length }, admin)).jobId);
  assert.equal(done.result.approved, 7); assert.equal(done.result.refusedCount, 1);                    // unknown provenance refused server-side
  assert.equal((await c.findOne({ masterQuestionId: 'mq_bunk' })).provenance.reviewStatus, 'pending');
  const again = await wait((await jobs.startApprove({ kind: 'mcq', items: scan.result.items, note: 'Reviewed the whole batch by hand', confirmedCount: 7 }, admin)).jobId);
  assert.equal(again.result.approved, 7); assert.equal(again.result.alreadyReviewed, 7);               // idempotent re-run
  assert.equal(await c.countDocuments({ 'provenance.reviewStatus': 'reviewed' }), 7);
  let csv = ''; await jobs.streamReport({ kind: 'mcq', reviewStatus: 'reviewed' }, { setHeader() {}, write: s => { csv += s; }, end() {} });
  assert.equal(csv.trim().split('\n').length, 8);
});
