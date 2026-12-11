process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'micro-hub-isolated-test-secret-not-for-production';
process.env.DEV_SKIP_EMAIL_VERIFY = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const email = require('../src/shared/services/emailService');
const codes = new Map();
email.sendVerificationOtpEmail = async ({ email: address, otpCode }) => codes.set(address, otpCode);
email.sendVerificationEmail = async () => {};
email.sendNotificationEmail = async () => {};
const notification = require('../src/shared/services/notificationService');
notification.notify = async () => 0;
notification.notifyRoles = async () => 0;
const events = require('../src/shared/services/notificationEvents');
events.assessmentAssigned = async () => {};
const College = require('../src/models/College');
const User = require('../src/models/User');
const PlatformUser = require('../src/models/PlatformUser');
const AuthorizedEmail = require('../src/models/AuthorizedEmail');
const Assessment = require('../src/models/Assessment');
const { runAsPlatform } = require('../src/shared/context/tenantContext');
const cache = require('../src/shared/services/cacheService');
const uri = process.env.MICRO_HUB_TEST_MONGODB_URI;
let server, base, platformToken, hubA, hubB, studentToken, adminToken, studentInvite;
const password = 'TestPassword123!';
const headers = (token, college) => ({ 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(college ? { 'X-College-Code': college } : {}) });
async function request(path, { method = 'GET', token, college, body } = {}) {
  const response = await fetch(`${base}/api/v1${path}`, { method, headers: headers(token, college), ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return { status: response.status, json: await response.json(), cookie: response.headers.get('set-cookie') };
}
const register = (address, hub, extra = {}) => request('/auth/register-teacher', { method: 'POST', college: hub.code, body: { email: address, fullName: 'Hub Member', password, confirmPassword: password, ...extra } });
const invite = (hub, address, role = 'student', requireOtp = true) => request(`/platform/micro-hubs/${hub._id}/invitations`, { method: 'POST', token: platformToken, body: { email: address, role, requireOtp } });

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Use isolated local MongoDB, not a production database.');
  await mongoose.connect(uri, { dbName: `micro_hub_test_${process.pid}_${Date.now()}`, serverSelectionTimeoutMS: 5000 });
  await AuthorizedEmail.createIndexes(); await User.createIndexes();
  const actor = await PlatformUser.create({ email: 'platform@example.net', fullName: 'Platform Admin', passwordHash: await User.hashPassword(password) });
  platformToken = jwt.sign({ platformUserId: actor._id, role: 'super_admin', isPlatform: true, tokenVersion: 0 }, process.env.JWT_SECRET);
  const app = require('../src/app');
  server = await new Promise((resolve) => { const instance = app.listen(0, '127.0.0.1', () => resolve(instance)); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (server) { server.closeAllConnections(); await new Promise((resolve) => server.close(resolve)); }
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  require('../src/shared/config/redis').redis.disconnect();
});

test('Micro Hub HTTP security and onboarding', { skip: !uri }, async (t) => {
  await t.test('only platform admins create hubs, with isolated immutable tenant kind', async () => {
    assert.equal((await request('/platform/micro-hubs', { method: 'POST', body: { name: 'Unauthorized' } })).status, 401);
    assert.equal((await request('/platform/micro-hubs', { method: 'POST', token: platformToken, body: { name: 'x' } })).status, 400);
    for (const name of ['Hub Alpha', 'Hub Beta']) {
      const result = await request('/platform/micro-hubs', { method: 'POST', token: platformToken, body: { name, kind: 'college', role: 'super_admin' } });
      assert.equal(result.status, 201); assert.equal(result.json.data.kind, 'micro_hub');
      if (!hubA) hubA = result.json.data; else hubB = result.json.data;
    }
    assert.notEqual(hubA._id, hubB._id);
  });

  await t.test('explicit no-OTP invitation registers a student without granting supplied privileges', async () => {
    const invited = await invite(hubA, 'direct@example.net', 'student', false);
    assert.equal(invited.status, 201); studentInvite = invited.json.data;
    const result = await register('direct@example.net', hubA, { role: 'super_admin', collegeId: hubB._id, isEmailVerified: false });
    assert.equal(result.status, 201); assert.equal(result.json.data.requiresVerification, false);
    assert.match(result.cookie, /HttpOnly/); studentToken = result.json.data.token;
    const claims = jwt.verify(studentToken, process.env.JWT_SECRET);
    assert.equal(claims.role, 'student'); assert.equal(claims.collegeId, hubA._id);
    assert.equal(result.json.data.user.passwordHash, undefined); assert.equal(codes.has('direct@example.net'), false);
    assert.equal((await request('/student/assessments', { token: studentToken })).status, 200);
  });

  await t.test('OTP is required by default even through legacy registration and development bypass', async () => {
    assert.equal((await invite(hubA, 'otp@example.net')).status, 201);
    const result = await request('/auth/register', { method: 'POST', college: hubA.code, body: { email: 'otp@example.net', password, fullName: 'OTP Student', requireOtp: false } });
    assert.equal(result.status, 201); assert.equal(result.json.data.requiresVerification, true); assert.ok(!result.json.data.token);
    assert.equal((await request('/auth/login', { method: 'POST', body: { email: 'otp@example.net', password } })).status, 403);
    assert.equal((await request('/auth/verify-otp', { method: 'POST', body: { email: 'otp@example.net', otp: '000000' } })).status, 400);
    const verified = await request('/auth/verify-otp', { method: 'POST', body: { email: 'otp@example.net', otp: codes.get('otp@example.net') } });
    assert.equal(verified.status, 200); assert.equal(verified.json.data.user.tenantKind, 'micro_hub');
    assert.equal((await request('/student/assessments', { token: verified.json.data.token })).status, 200);
  });

  await t.test('co-admin can author but cannot manage invitations or obtain platform permissions', async () => {
    assert.equal((await invite(hubA, 'coadmin@example.net', 'college_admin', false)).status, 201);
    const result = await register('coadmin@example.net', hubA);
    assert.equal(result.status, 201); adminToken = result.json.data.token;
    assert.equal(result.json.data.user.role, 'college_admin');
    assert.equal((await request('/micro-hub', { token: adminToken })).json.data._id, hubA._id);
    assert.equal((await request('/platform/micro-hubs', { token: adminToken })).status, 403);
    assert.equal((await request('/admin/authorized-emails', { token: adminToken })).status, 403);
    assert.equal((await request('/teacher/questions', { method: 'POST', token: studentToken, body: {} })).status, 403);
  });

  await t.test('questions are assessment-only and cannot be read outside the hub or before an assessment', async () => {
    const created = await request('/teacher/questions', { method: 'POST', token: adminToken, body: { title: 'Hub coding question', description: 'Print the given integer.', difficulty: 'Easy', status: 'published', isAssessmentOnly: false, testCases: [{ input: '1', expectedOutput: '1', isHidden: true }] } });
    assert.equal(created.status, 201); const question = created.json.data;
    assert.equal(question.isAssessmentOnly, true);
    assert.equal((await request(`/questions/${question._id}`, { token: studentToken })).status, 404);
    assert.equal((await request('/teacher/questions', { token: adminToken, college: hubB.code })).status, 401);
    const foreignPicker = await request('/teacher/questions?scope=all&forAssessment=true', { token: platformToken, college: hubB.code });
    assert.equal(foreignPicker.status, 200); assert.equal(foreignPicker.json.data.questions.length, 0);
    const updated = await request(`/teacher/questions/${question._id}`, { method: 'PATCH', token: platformToken, college: hubA.code, body: { isAssessmentOnly: false, title: 'Updated hub question' } });
    assert.equal(updated.status, 200); assert.equal(updated.json.data.isAssessmentOnly, true);
  });

  await t.test('hub assessments appear only to their students and grade without academic profile data', async (context) => {
    const result = await request('/teacher/assessments', { method: 'POST', token: adminToken, body: {
      title: 'Micro Hub MCQ exam', startTime: new Date(Date.now() - 1000), endTime: new Date(Date.now() + 3600000), durationMinutes: 30,
      resultsVisibility: 'immediate', sections: [{ id: 's1', title: 'MCQ', type: 'mcq', questions: [{ id: 'q1', text: 'Pick A', answerMode: 'single', points: 20, options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], correctOptionIds: ['a'] }] }],
    } });
    assert.equal(result.status, 201); const exam = result.json.data;
    const list = await request('/student/assessments', { token: studentToken });
    assert.ok(list.json.data.live.some((item) => item._id === exam._id));
    const started = await request(`/student/assessments/${exam._id}/start`, { method: 'POST', token: studentToken });
    assert.equal(started.status, 200); assert.equal(started.json.data.sections[0].questions[0].correctOptionIds, undefined);
    await invite(hubB, 'foreign@example.net', 'student', false);
    const foreign = await register('foreign@example.net', hubB); assert.equal(foreign.status, 201);
    // Simulate an assessment already present in a shared cache, then verify eligibility still checks its tenant.
    const rawExam = await runAsPlatform(async () => Assessment.findById(exam._id).lean());
    const remember = cache.remember.bind(cache);
    context.mock.method(cache, 'remember', async (key, ttl, callback) => key === `cache:assessment:exam:${exam._id}` ? rawExam : remember(key, ttl, callback));
    const denied = await request(`/student/assessments/${exam._id}/start`, { method: 'POST', token: foreign.json.data.token });
    assert.equal(denied.status, 403); context.mock.restoreAll();
    const graded = await request(`/student/assessments/${exam._id}/submit`, { method: 'POST', token: studentToken, body: { finalMcqAnswers: [{ questionId: 'q1', selectedOptionIds: ['a'] }] } });
    assert.equal(graded.status, 200); assert.equal(graded.json.data.totalScore, 20);
  });

  await t.test('revoking registered and pending invitations blocks tokens, login and OTP activation', async () => {
    const revoke = await request(`/platform/micro-hubs/${hubA._id}/invitations/${studentInvite._id}`, { method: 'PATCH', token: platformToken, body: { isActive: false } });
    assert.equal(revoke.status, 200);
    assert.equal((await request('/student/assessments', { token: studentToken })).status, 401);
    assert.equal((await request('/auth/login', { method: 'POST', body: { email: 'direct@example.net', password } })).status, 403);
    const pending = await invite(hubA, 'revoked@example.net'); await register('revoked@example.net', hubA);
    await request(`/platform/micro-hubs/${hubA._id}/invitations/${pending.json.data._id}`, { method: 'PATCH', token: platformToken, body: { isActive: false } });
    assert.equal((await request('/auth/verify-otp', { method: 'POST', body: { email: 'revoked@example.net', otp: codes.get('revoked@example.net') } })).status, 403);
    assert.equal((await request('/auth/resend-otp', { method: 'POST', body: { email: 'revoked@example.net' } })).status, 403);
  });

  await t.test('duplicate, invalid, cross-hub and privileged invitation changes are rejected', async () => {
    assert.equal((await invite(hubB, 'direct@example.net')).status, 409);
    assert.equal((await invite(hubB, 'bad-email')).status, 400);
    assert.equal((await invite(hubB, 'escalate@example.net', 'super_admin', false)).status, 400);
    assert.equal((await request(`/platform/micro-hubs/${hubB._id}/invitations/${studentInvite._id}`, { method: 'PATCH', token: platformToken, body: { requireOtp: false } })).status, 404);
    assert.equal((await request(`/platform/micro-hubs/${hubA._id}/invitations/${studentInvite._id}`, { method: 'PATCH', token: platformToken, body: { role: 'super_admin' } })).status, 400);
  });

  await t.test('regular college OTP and academic profile policies remain in force', async () => {
    const college = await College.create({ name: 'Regular college', slug: 'regular-college', code: 'regular-college', status: 'active' });
    await runAsPlatform(() => AuthorizedEmail.create({ collegeId: college._id, email: 'regular@example.net', role: 'student', requireOtp: false }));
    const result = await register('regular@example.net', college.toObject());
    assert.equal(result.status, 201); assert.equal(result.json.data.requiresVerification, true);
    const verified = await request('/auth/verify-otp', { method: 'POST', body: { email: 'regular@example.net', otp: codes.get('regular@example.net') } });
    assert.equal(verified.status, 200);
    const blocked = await request('/student/assessments', { token: verified.json.data.token });
    assert.equal(blocked.status, 403); assert.equal(blocked.json.profileIncomplete, true);
  });

  await t.test('OTP co-admins activate with hub access and cannot bypass OTP through request fields', async () => {
    await invite(hubA, 'otp-admin@example.net', 'college_admin');
    const result = await register('otp-admin@example.net', hubA, { requireOtp: false, isEmailVerified: true, role: 'super_admin' });
    assert.equal(result.status, 201); assert.equal(result.json.data.requiresVerification, true);
    const verified = await request('/auth/verify-otp', { method: 'POST', body: { email: 'otp-admin@example.net', otp: codes.get('otp-admin@example.net') } });
    assert.equal(verified.status, 200); assert.equal(verified.json.data.user.role, 'college_admin');
    assert.equal((await request('/micro-hub', { token: verified.json.data.token })).status, 200);
  });

  await t.test('concurrent duplicate hub invites cannot reserve one email in two hubs', async () => {
    const results = await Promise.all([invite(hubA, 'concurrent@example.net'), invite(hubB, 'concurrent@example.net')]);
    assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
  });

  await t.test('expired invitations and suspended hubs cannot register', async () => {
    await invite(hubA, 'expired@example.net', 'student', false);
    await runAsPlatform(async () => AuthorizedEmail.updateOne({ email: 'expired@example.net' }, { $set: { invitationExpiresAt: new Date(0) } }));
    assert.equal((await register('expired@example.net', hubA)).status, 403);
    await invite(hubB, 'suspended@example.net', 'student', false);
    await College.updateOne({ _id: hubB._id }, { $set: { status: 'suspended' } });
    assert.equal((await register('suspended@example.net', hubB)).status, 403);
  });

  await t.test('invitation emails use the same normalization as registration', async () => {
    const result = await invite(hubA, 'micro.hub+invite@gmail.com', 'student', false);
    assert.equal(result.status, 201); assert.equal(result.json.data.email, 'microhub@gmail.com');
    const registered = await register('micro.hub+invite@gmail.com', hubA);
    assert.equal(registered.status, 201); assert.equal(registered.json.data.requiresVerification, false);
  });

  await t.test('super admin retains platform questions, registered users and all-institution assessment oversight', async () => {
    const college = await College.findOne({ code: 'regular-college' });
    const bankQuestion = await request('/platform/questions', { method: 'POST', token: platformToken, college: hubA.code,
      body: { collegeId: college._id, title: 'College bank question', description: 'Print the supplied number.', difficulty: 'Easy', status: 'published' } });
    assert.equal(bankQuestion.status, 201);
    const allQuestions = await request('/platform/questions', { token: platformToken, college: hubA.code });
    assert.equal(allQuestions.status, 200);
    assert.ok(allQuestions.json.data.questions.some((question) => question._id === bankQuestion.json.data._id));
    assert.equal((await request('/admin/users', { token: platformToken, college: hubA.code })).status, 200);
    assert.equal((await request('/admin/authorized-emails', { token: platformToken, college: hubA.code })).status, 200);
    const examPayload = { title: 'College audience assessment', startTime: new Date(Date.now() - 1000), endTime: new Date(Date.now() + 3600000), durationMinutes: 30,
      sections: [{ id: 'cs1', title: 'MCQ', type: 'mcq', questions: [{ id: 'cq1', text: 'Choose A', points: 20, answerMode: 'single', options: [{ id: 'ca', text: 'A' }, { id: 'cb', text: 'B' }], correctOptionIds: ['ca'] }] }], targetCollegeId: String(college._id) };
    const created = await request('/teacher/assessments', { method: 'POST', token: platformToken, college: college.code, body: examPayload });
    assert.equal(created.status, 201); assert.equal(created.json.data.collegeId, String(college._id));
    const hubCreated = await request('/teacher/assessments', { method: 'POST', token: platformToken, college: hubA.code,
      body: { ...examPayload, title: 'Super admin hub assessment', targetCollegeId: hubA._id } });
    assert.equal(hubCreated.status, 201); assert.equal(hubCreated.json.data.collegeId, hubA._id);
    const overview = await request('/admin/assessments', { token: platformToken, college: hubA.code });
    assert.equal(overview.status, 200);
    assert.ok(overview.json.data.assessments.some((assessment) => assessment._id === created.json.data._id));
    assert.ok(overview.json.data.assessments.some((assessment) => assessment.collegeId?._id === hubA._id || assessment.collegeId === hubA._id));
    assert.equal((await request('/teacher/assessments', { method: 'POST', token: platformToken, college: hubA.code, body: examPayload })).status, 400);
    assert.equal((await request('/teacher/assessments', { method: 'POST', token: adminToken, body: examPayload })).status, 403);
    await runAsPlatform(async () => User.updateOne({ email: 'regular@example.net' }, { $set: { rollNumber: 'R1', passingYear: 2026, section: 'A', isProfileComplete: true } }));
    const regularStudent = await runAsPlatform(async () => User.findOne({ email: 'regular@example.net' }).lean());
    const regularToken = jwt.sign({ userId: regularStudent._id, collegeId: college._id, role: 'student', tokenVersion: 0 }, process.env.JWT_SECRET);
    const list = await request('/student/assessments', { token: regularToken });
    assert.equal(list.status, 200);
    assert.ok(list.json.data.live.some((assessment) => assessment._id === created.json.data._id));
    assert.ok(list.json.data.live.every((assessment) => assessment.title !== 'Micro Hub MCQ exam'));
    assert.ok(!list.json.data.live.some((assessment) => assessment._id === hubCreated.json.data._id));
    const hubStudent = await runAsPlatform(async () => User.findOne({ email: 'otp@example.net' }).lean());
    const hubToken = jwt.sign({ userId: hubStudent._id, collegeId: hubA._id, role: 'student', tokenVersion: 0 }, process.env.JWT_SECRET);
    const hubList = await request('/student/assessments', { token: hubToken });
    assert.equal(hubList.status, 200);
    assert.ok(hubList.json.data.live.some((assessment) => assessment._id === hubCreated.json.data._id));
    assert.ok(!hubList.json.data.live.some((assessment) => assessment._id === created.json.data._id));
  });
});
