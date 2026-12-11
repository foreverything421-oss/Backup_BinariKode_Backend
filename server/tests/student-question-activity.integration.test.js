process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'question-activity-local-test-secret';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const College = require('../src/models/College');
const Department = require('../src/models/Department');
const User = require('../src/models/User');
const Question = require('../src/models/Question');
const Submission = require('../src/models/Submission');
const PlatformUser = require('../src/models/PlatformUser');
const { runAsPlatform } = require('../src/shared/context/tenantContext');
const uri = process.env.STUDENT_ACTIVITY_TEST_MONGODB_URI;
let server, base, college, foreignCollege, student, otherStudent, foreignStudent, platformToken;
const tokens = {};
async function get(path, token, code) {
  const response = await fetch(`${base}/api/v1${path}`, { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(code ? { 'X-College-Code': code } : {}) } });
  return { status: response.status, body: await response.json() };
}
before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Use disposable local MongoDB only.');
  await mongoose.connect(uri, { dbName: `question_activity_${process.pid}_${Date.now()}` });
  await runAsPlatform(async () => {
    college = await College.create({ name: 'Activity College', code: 'activity', slug: 'activity', status: 'active' });
    foreignCollege = await College.create({ name: 'Other College', code: 'foreign', slug: 'foreign', status: 'active' });
    const dept = await Department.create({ collegeId: college._id, name: 'Computing', code: 'CSE' });
    const otherDept = await Department.create({ collegeId: college._id, name: 'Mechanical', code: 'ME' });
    const hash = await User.hashPassword('TestPassword123!');
    async function user(name, role, collegeId = college._id, departmentId = dept._id) {
      const doc = await User.create({ fullName: name, email: `${name}@example.net`, role, collegeId, departmentId, passwordHash: hash, isEmailVerified: true, isActive: true });
      tokens[name] = jwt.sign({ userId: doc._id, collegeId, role, tokenVersion: 0 }, process.env.JWT_SECRET);
      return doc;
    }
    student = await user('student', 'student'); otherStudent = await user('other', 'student', college._id, otherDept._id);
    foreignStudent = await user('foreign', 'student', foreignCollege._id, null);
    await user('hod', 'hod'); await user('unassigned', 'hod', college._id, null);
    await user('teacher', 'teacher'); await user('admin', 'college_admin');
    const platform = await PlatformUser.create({ fullName: 'Platform Admin', email: 'platform@example.net', passwordHash: hash });
    platformToken = jwt.sign({ platformUserId: platform._id, role: 'super_admin', isPlatform: true, tokenVersion: 0 }, process.env.JWT_SECRET);
    const questions = await Question.create(Array.from({ length: 23 }, (_, i) => ({ collegeId: college._id, title: `Activity question ${i}`, description: 'Print one integer.', difficulty: 'Easy', testCases: [{ input: '1', expectedOutput: 'secret answer', isHidden: true }] })));
    const start = Date.now() - 3600000;
    const submission = (questionId, status, offset, overrides = {}) => ({ collegeId: college._id, studentId: student._id, questionId, sourceCode: 'private source code', language: 'python', status, createdAt: new Date(start + offset), evaluation: { passedTests: status === 'accepted' ? 2 : 1, totalTests: 2, publicOutput: 'private output' }, ...overrides });
    await Submission.create([
      ...questions.map((q, i) => submission(q._id, 'wrong_answer', i * 1000)),
      submission(questions[0]._id, 'accepted', 100000), submission(questions[0]._id, 'accepted', 200000), submission(questions[0]._id, 'wrong_answer', 300000),
      submission(questions[0]._id, 'accepted', 400000, { studentId: otherStudent._id }),
      submission(questions[0]._id, 'accepted', 500000, { collegeId: foreignCollege._id }),
    ]);
    await Question.deleteOne({ _id: questions[22]._id });
  });
  server = await new Promise((resolve) => { const instance = require('../src/app').listen(0, '127.0.0.1', () => resolve(instance)); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (server) { server.closeAllConnections(); await new Promise((resolve) => server.close(resolve)); }
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  require('../src/shared/config/redis').redis.disconnect();
});
test('question activity HTTP review and privacy', { skip: !uri }, async (t) => {
  const adminPath = () => `/admin/users/${student._id}/question-activity`;
  const hodPath = (id = student._id) => `/teacher/students/${id}/question-activity`;
  await t.test('super admin sees exact unique solves and attempts across all pages', async () => {
    const result = await get(adminPath(), platformToken, 'deleted-or-missing');
    assert.equal(result.status, 200, JSON.stringify(result.body));
    const data = result.body.data;
    assert.deepEqual(data.summary, { attemptedCount: 23, solvedCount: 1, submissionCount: 26 });
    assert.equal(data.questions.length, 20); assert.equal(data.pagination.totalPages, 2);
    assert.equal(data.questions[0].attempts, 4); assert.equal(data.questions[0].solved, 1);
    assert.equal(data.questions[0].latestStatus, 'wrong_answer');
    assert.equal(data.recentSubmissions.length, 20);
    const next = await get(`${adminPath()}?page=2`, platformToken);
    assert.equal(next.body.data.questions.length, 3);
    const ids = [...data.questions, ...next.body.data.questions].map((q) => q.questionId);
    assert.equal(new Set(ids).size, 23);
    assert.ok(data.questions.some((q) => q.title === 'Unavailable question'));
    assert.ok(!JSON.stringify(data).includes('private source'));
    assert.ok(!JSON.stringify(data).includes('private output'));
    assert.ok(!JSON.stringify(data).includes('secret answer'));
    assert.ok(!JSON.stringify(data).includes('passwordHash'));
  });
  await t.test('HOD can review only students in the assigned department and college', async () => {
    const own = await get(hodPath(), tokens.hod);
    assert.equal(own.status, 200); assert.equal(own.body.data.summary.solvedCount, 1);
    assert.equal((await get(hodPath(otherStudent._id), tokens.hod)).status, 404);
    assert.equal((await get(hodPath(foreignStudent._id), tokens.hod)).status, 404);
    assert.equal((await get(`${hodPath(otherStudent._id)}?departmentId=${otherStudent.departmentId}`, tokens.hod)).status, 404);
    assert.equal((await get(hodPath(), tokens.hod, foreignCollege.code)).status, 401);
    assert.equal((await get(hodPath(), tokens.unassigned)).status, 403);
  });
  await t.test('students and ordinary teachers cannot access the review API', async () => {
    for (const token of [undefined, tokens.student, tokens.teacher]) {
      assert.notEqual((await get(hodPath(), token, college.code)).status, 200);
      assert.notEqual((await get(adminPath(), token, college.code)).status, 200);
    }
  });
  await t.test('organisation admins stay isolated and empty activity is explicit', async () => {
    const own = await get(adminPath(), tokens.admin); assert.equal(own.status, 200);
    const foreign = await get(`/admin/users/${foreignStudent._id}/question-activity`, tokens.admin); assert.equal(foreign.status, 404);
    const empty = await get(`/admin/users/${foreignStudent._id}/question-activity`, platformToken);
    assert.equal(empty.status, 200); assert.equal(empty.body.data.summary.attemptedCount, 0); assert.deepEqual(empty.body.data.questions, []);
  });
  await t.test('invalid identifiers and unbounded paging are rejected', async () => {
    for (const query of ['page=0', 'page=-1', 'page=1.5', 'limit=0', 'limit=100000', 'page=abc']) assert.equal((await get(`${adminPath()}?${query}`, platformToken)).status, 400);
    assert.equal((await get('/admin/users/invalid/question-activity', platformToken)).status, 400);
  });
});
