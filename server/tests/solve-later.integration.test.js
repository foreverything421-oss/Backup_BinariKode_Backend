const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const uri = process.env.SOLVE_LATER_TEST_MONGODB_URI;

test('Solve later with real MongoDB, authentication, and tenant middleware', { skip: !uri }, async t => {
  // This suite drops only its newly-created test database on the explicitly supplied local server.
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/);
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'solve-later-integration-only-secret-123456789';
  process.env.CLIENT_URL = 'http://localhost:5173';
  const dbName = `solve_later_test_${Date.now()}`;
  await mongoose.connect(uri, { dbName });
  const { runAsPlatform } = require('../src/shared/context/tenantContext');
  const College = require('../src/models/College');
  const User = require('../src/models/User');
  const Question = require('../src/models/Question');
  const SavedQuestion = require('../src/models/SavedQuestion');
  const { signAuthToken } = require('../src/auth/utils/token.util');
  const app = require('../src/app');
  const { redis } = require('../src/shared/config/redis');
  let server;
  t.after(async () => {
    if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    redis.disconnect();
  });
  await SavedQuestion.createIndexes();
  const data = await runAsPlatform(async () => {
    const college = await College.create({ name: 'Saved Test College', slug: 'saved-test', code: 'saved-test' });
    const otherCollege = await College.create({ name: 'Other Test College', slug: 'other-test', code: 'other-test' });
    const departmentId = new mongoose.Types.ObjectId();
    const base = { collegeId: college._id, departmentId, passwordHash: 'fixture-hash', isActive: true, isEmailVerified: true, isProfileComplete: true, role: 'student', passingYear: 2027, section: 'A' };
    const alice = await User.create({ ...base, fullName: 'Alice Student', email: 'alice@saved.test', rollNumber: 'A1' });
    const bob = await User.create({ ...base, fullName: 'Bob Student', email: 'bob@saved.test', rollNumber: 'B1' });
    const outsider = await User.create({ ...base, collegeId: otherCollege._id, fullName: 'Other Student', email: 'other@saved.test', rollNumber: 'C1' });
    const teacher = await User.create({ ...base, role: 'teacher', fullName: 'Test Teacher', email: 'teacher@saved.test', rollNumber: undefined });
    const questionBase = { collegeId: college._id, departmentId, createdBy: teacher._id, description: 'A harmless test problem description.', difficulty: 'Easy', status: 'published', testCases: [{ input: 'secret', expectedOutput: 'hidden', isHidden: true }] };
    const questions = await Question.create(Array.from({ length: 27 }, (_, i) => ({ ...questionBase, title: `Saved problem ${i}` })));
    const privateQuestion = await Question.create({ ...questionBase, title: 'Private problem', visibility: { scope: 'private' } });
    const exam = await Question.create({ ...questionBase, title: 'Exam only problem', isAssessmentOnly: true });
    const restricted = await Question.create({ ...questionBase, title: 'Other department', departmentId: new mongoose.Types.ObjectId(), visibility: { scope: 'department' } });
    return { college, otherCollege, alice, bob, outsider, teacher, questions, privateQuestion, exam, restricted };
  });
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1/student/solve-later`;
  const token = user => signAuthToken({ userId: user._id, collegeId: user.collegeId, role: user.role, tokenVersion: 0 });
  const request = async (user, suffix = '', method = 'GET', extraHeaders = {}) => {
    const res = await fetch(baseUrl + suffix, { method, headers: { 'X-College-Code': user ? String(user.collegeId) : 'saved-test', ...(user ? { Authorization: `Bearer ${token(user)}` } : {}), ...extraHeaders } });
    return { status: res.status, body: await res.json(), headers: res.headers };
  };
  const id = String(data.questions[0]._id);
  await t.test('authentication, roles, visibility, and cross-tenant ownership', async () => {
    assert.equal((await request(null)).status, 401);
    assert.equal((await request(data.teacher)).status, 403);
    for (const q of [data.privateQuestion, data.exam, data.restricted]) assert.equal((await request(data.alice, `/${q._id}`, 'PUT')).status, 404);
    assert.equal((await request(data.outsider, `/${id}`, 'PUT')).status, 404);
    assert.equal((await request(data.alice, '', 'GET', { 'X-College-Code': 'other-test' })).status, 401);
  });
  await t.test('concurrent saves produce exactly one owned bookmark', async () => {
    const results = await Promise.all(Array.from({ length: 10 }, () => request(data.alice, `/${id}`, 'PUT')));
    assert.ok(results.every(r => r.status === 200));
    assert.equal(await runAsPlatform(async () => SavedQuestion.countDocuments({ studentId: data.alice._id, questionId: id })), 1);
    assert.equal((await request(data.bob)).body.data.pagination.total, 0);
    await request(data.bob, `/${id}`, 'DELETE');
    assert.equal((await request(data.alice)).body.data.pagination.total, 1);
    const result = await request(data.alice, `/status?questionIds=${id},${data.privateQuestion._id}`);
    assert.deepEqual(result.body.data, { visibleQuestionIds: [id], savedQuestionIds: [id] });
  });
  await t.test('pagination, response minimization, and access revocation', async () => {
    for (const q of data.questions.slice(1)) assert.equal((await request(data.alice, `/${q._id}`, 'PUT')).status, 200);
    const first = await request(data.alice, '?limit=25');
    const second = await request(data.alice, '?limit=25&page=2');
    assert.equal(first.body.data.questions.length, 25);
    assert.equal(second.body.data.questions.length, 2);
    assert.equal(first.body.data.pagination.total, 27);
    assert.equal(first.headers.get('cache-control'), 'no-store');
    for (const q of first.body.data.questions) assert.deepEqual(Object.keys(q).sort(), ['difficulty','questionId','savedAt','title']);
    await runAsPlatform(async () => Question.updateOne({ _id: id }, { $set: { 'visibility.scope': 'private' } }));
    const after = await request(data.alice);
    assert.equal(after.body.data.pagination.total, 26);
    assert.ok(!after.body.data.questions.some(q => q.questionId === id));
    assert.deepEqual((await request(data.alice, `/status?questionIds=${id}`)).body.data.savedQuestionIds, []);
    assert.equal((await request(data.alice, `/${id}`, 'DELETE')).status, 200);
    assert.equal((await request(data.alice, `/${id}`, 'DELETE')).status, 200);
  });
  await t.test('revoked sessions and suspended users cannot read saved data', async () => {
    await runAsPlatform(async () => User.updateOne({ _id: data.alice._id }, { $inc: { tokenVersion: 1 } }));
    assert.equal((await request(data.alice)).status, 401);
    await runAsPlatform(async () => User.updateOne({ _id: data.bob._id }, { $set: { isActive: false } }));
    assert.equal((await request(data.bob)).status, 403);
  });
});
