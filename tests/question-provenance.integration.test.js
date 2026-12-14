process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Question = require('../src/models/Question');
const AuditLog = require('../src/models/AuditLog');
const { runAsPlatform, runWithTenantContext } = require('../src/shared/context/tenantContext');
const { updateProvenance } = require('../src/platform/services/questionProvenance.service');
const { updateTeacherQuestion } = require('../src/teacher/features/question-management/services/teacherQuestion.service');
const { redis } = require('../src/shared/config/redis');
const uri = process.env.PROVENANCE_TEST_MONGODB_URI;
const dbName = `provenance_test_${process.pid}_${Date.now()}`;
const collegeId = new mongoose.Types.ObjectId();
const actor = { _id: new mongoose.Types.ObjectId(), role: 'super_admin' };
const evidence = { source: 'original_binarikode', license: 'internal_original', evidenceReference: 'internal:review-record-1', reviewStatus: 'reviewed' };
let connected = false;
before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Only an isolated local MongoDB server is permitted.');
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([Question.init(), AuditLog.init()]);
});
after(async () => { if (connected) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); } redis.disconnect(); });

test('provenance rejects unknown licenses, arbitrary fields and non-admin calls', async () => {
  await assert.rejects(updateProvenance('ignored', actor, {}), { statusCode: 403 });
  await assert.rejects(runAsPlatform(() => updateProvenance('ignored', { role: 'student' }, {})), { statusCode: 403 });
  await assert.rejects(runAsPlatform(() => updateProvenance('ignored', actor, { expectedVersion: 1, provenance: { ...evidence, source: 'unknown' } })), { statusCode: 400 });
  await assert.rejects(runAsPlatform(() => updateProvenance('ignored', actor, { expectedVersion: 1, provenance: { ...evidence, answer: 'secret' } })), { statusCode: 400 });
});

test('source reviews are audited, versioned and removed after content edits', { skip: !uri }, async () => runAsPlatform(async () => {
  const question = await Question.create({ collegeId, origin: 'faculty', createdBy: new mongoose.Types.ObjectId(), title: 'Source fixture', description: 'Print a result.', difficulty: 'Easy' });
  const id = String(question._id);
  const result = await updateProvenance(id, actor, { expectedVersion: 1, provenance: evidence });
  assert.equal(result.version, 2);
  assert.equal(result.provenance.reviewStatus, 'reviewed');
  assert.equal(String(result.provenance.reviewedBy), String(actor._id));
  assert.equal(await AuditLog.countDocuments({ targetId: id, action: 'question.provenance.updated' }), 1);
  assert.equal((await Question.findById(id)).toPublicDTO().provenance, undefined);
  await assert.rejects(updateProvenance(id, actor, { expectedVersion: 1, provenance: evidence }), { statusCode: 409 });
  const changed = await runWithTenantContext({ collegeId }, () => updateTeacherQuestion(id, { ...actor, role: 'college_admin', collegeId }, { description: 'Print the final result.' }));
  assert.equal(changed.provenance.reviewStatus, 'pending');
  assert.equal(changed.provenance.reviewedBy, null);
  assert.equal(changed.version, 3);
}));
