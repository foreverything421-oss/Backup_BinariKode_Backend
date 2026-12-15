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
