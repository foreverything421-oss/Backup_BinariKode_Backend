process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { runAsPlatform, runWithTenantContext } = require('../src/shared/context/tenantContext');
const Question = require('../src/models/Question');
const AuditLog = require('../src/models/AuditLog');
const { updateClassification } = require('../src/platform/services/questionClassification.service');
const { updateTeacherQuestion } = require('../src/teacher/features/question-management/services/teacherQuestion.service');
const { canStudentSeeQuestion } = require('../src/shared/policies/questionPolicy');
const cache = require('../src/shared/services/cacheService');
const { redis, waitForRedis } = require('../src/shared/config/redis');
const uri = process.env.CLASSIFICATION_TEST_MONGODB_URI;
const dbName = `classification_test_${process.pid}_${Date.now()}`;
const collegeId = new mongoose.Types.ObjectId();
const actor = { _id: new mongoose.Types.ObjectId(), role: 'super_admin' };
const metadata = () => ({ taxonomyVersion: 1, level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays', secondaryTopicIds: [],
  subtopicIds: ['arrays.rotation'], objectiveIds: ['arrays.rotation.apply'], patternIds: ['rotation'], prerequisiteIds: [], difficultyScore: 3,
  estimatedTimeMinutes: 15, usage: ['revision'], pool: 'public_practice', reviewStatus: 'reviewed' });
let connected = false;
before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Only an isolated local MongoDB server is permitted.');
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([Question.init(), AuditLog.init(), waitForRedis()]);
});
after(async () => { if (connected) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); } redis.disconnect(); });

test('classification requires both platform context and authenticated administrator role', async () => {
  await assert.rejects(updateClassification('ignored', actor, {}), { statusCode: 403 });
  await assert.rejects(runAsPlatform(() => updateClassification('ignored', { role: 'student' }, {})), { statusCode: 403 });
  await assert.rejects(runAsPlatform(() => updateClassification('ignored', actor, { expectedVersion: 1, role: 'super_admin' })), { statusCode: 400 });
});

test('transactional classification and existing edits preserve access and consistency', { skip: !uri }, async t => runAsPlatform(async () => {
  const question = await Question.create({ collegeId, origin: 'faculty', createdBy: new mongoose.Types.ObjectId(), title: 'Classification fixture', description: 'Rotate an array.', difficulty: 'Easy', status: 'published' });
  const id = String(question._id);
  await t.test('classification commits with audit, version and cache invalidation', async () => {
    assert.equal(await cache.set(`cache:question:public:${collegeId}:${id}`, { stale: true }), true);
    const result = await updateClassification(id, actor, { expectedVersion: 1, learning: metadata() });
    assert.equal(result.version, 2);
    assert.equal(await AuditLog.countDocuments({ targetId: id }), 1);
    assert.equal(await cache.get(`cache:question:public:${collegeId}:${id}`), null);
    assert.equal((await Question.findById(id)).description, question.description);
    assert.equal(result.testCases, undefined);
  });
  await t.test('concurrent classification edits commit exactly once', async () => {
    const results = await Promise.allSettled([1, 2].map(() => updateClassification(id, actor, { expectedVersion: 2, learning: metadata() })));
    assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
    assert.equal(results.find(result => result.status === 'rejected').reason.statusCode, 409);
    assert.equal((await Question.findById(id)).version, 3);
    assert.equal(await AuditLog.countDocuments({ targetId: id }), 2);
  });
  await t.test('audit failure rolls back metadata and version atomically', async () => {
    const original = AuditLog.create;
    AuditLog.create = async () => { throw new Error('Injected audit failure'); };
    try { await assert.rejects(updateClassification(id, actor, { expectedVersion: 3, learning: metadata() }), /Injected/); }
    finally { AuditLog.create = original; }
    assert.equal((await Question.findById(id)).version, 3);
    assert.equal(await AuditLog.countDocuments({ targetId: id }), 2);
  });
  await t.test('ordinary content edits invalidate classification review and increment version', async () => {
    const changed = await runWithTenantContext({ collegeId }, () => updateTeacherQuestion(id, { ...actor, role: 'college_admin', collegeId }, { difficulty: 'Hard' }));
    assert.equal(changed.version, 4);
    assert.equal(changed.learning.reviewStatus, 'draft');
    await assert.rejects(updateClassification(id, actor, { expectedVersion: 3, learning: { ...metadata(), difficultyScore: 9 } }), { statusCode: 409 });
  });
  await t.test('reserved pool denies practice despite legacy flag edits and cannot silently become public', async () => {
    await updateClassification(id, actor, { expectedVersion: 4, learning: { ...metadata(), difficultyScore: 9, pool: 'reserved_assessment', usage: ['topic-assessment'] } });
    let current = await Question.findById(id);
    assert.equal(current.isAssessmentOnly, true);
    await runWithTenantContext({ collegeId }, () => updateTeacherQuestion(id, { ...actor, role: 'college_admin', collegeId }, { isAssessmentOnly: false }));
    current = await Question.findById(id);
    assert.equal(canStudentSeeQuestion(current, { role: 'student' }), false);
    await updateClassification(id, actor, { expectedVersion: 6, learning: { ...metadata(), difficultyScore: 9, pool: 'private_teacher', usage: ['teacher-assessment'] } });
    await assert.rejects(updateClassification(id, actor, { expectedVersion: 7, learning: { ...metadata(), difficultyScore: 9 } }), { statusCode: 409 });
    assert.equal((await Question.findById(id)).visibility.scope, 'private');
  });
  await t.test('legacy records without version remain editable without resetting identity', async () => {
    const legacyId = new mongoose.Types.ObjectId();
    await Question.collection.insertOne({ _id: legacyId, collegeId, origin: 'faculty', createdBy: new mongoose.Types.ObjectId(), title: 'Legacy', description: 'Legacy statement', difficulty: 'Easy' });
    const edited = await runWithTenantContext({ collegeId }, () => updateTeacherQuestion(legacyId, { ...actor, role: 'college_admin', collegeId }, { title: 'Legacy updated' }));
    assert.equal(String(edited._id), String(legacyId));
    assert.equal(edited.version, 2);
    const unversionedId = new mongoose.Types.ObjectId();
    await Question.collection.insertOne({ _id: unversionedId, collegeId, title: 'Unversioned classification', description: 'Rotate an array', difficulty: 'Easy' });
    const classified = await updateClassification(unversionedId, actor, { expectedVersion: 1, learning: metadata() });
    assert.equal(classified.version, 2);
    assert.equal(String(classified._id), String(unversionedId));
  });
}));
