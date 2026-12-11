process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'owned-hub-isolated-test-secret';
process.env.DEV_SKIP_EMAIL_VERIFY = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const mail = require('../src/shared/services/emailService');
const codes = new Map(); let welcomeCount = 0;
mail.sendVerificationOtpEmail = async ({ email, otpCode }) => codes.set(email, otpCode);
mail.sendOrganizationWelcomeEmail = async () => { welcomeCount++; return { mode: 'test' }; };
const notifications = require('../src/shared/services/notificationService');
notifications.notify = async () => 0; notifications.notifyRoles = async () => 0;
require('../src/shared/services/notificationEvents').assessmentAssigned = async () => {};
const College = require('../src/models/College');
const Department = require('../src/models/Department');
const User = require('../src/models/User');
const PlatformUser = require('../src/models/PlatformUser');
const AuthorizedEmail = require('../src/models/AuthorizedEmail');
const { runAsPlatform } = require('../src/shared/context/tenantContext');
const uri = process.env.SMALL_ORG_TEST_MONGODB_URI;
const password = 'TemporaryPass123!'; const permanent = 'PermanentPass123!';
let server, base, platformToken, ownerToken, teacherToken, coadminToken, studentToken, hub, teacherInvite, ownerInvite;
async function request(path, { token, body, method = 'GET', college } = {}) {
  const response = await fetch(`${base}/api/v1${path}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(college ? { 'X-College-Code': college } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return { status: response.status, data: await response.json() };
}
const payload = (code, email) => ({ organizationType: 'individual', name: `Educator ${code}`, code, slug: code, adminName: 'Organisation Owner', adminEmail: email, adminPassword: password, sendBrevoEmail: false });
const add = (token, email, role = 'student', requireOtp = true) => request('/micro-hub/invitations', { method: 'POST', token, body: { email, role, requireOtp } });
async function signup(email, extra = {}) {
  const result = await request('/auth/register-teacher', { method: 'POST', college: hub.code, body: { email, password: permanent, confirmPassword: permanent, fullName: 'Team Member', ...extra } });
  assert.equal(result.status, 201, JSON.stringify(result.data));
  if (!result.data.data.requiresVerification) return result.data.data;
  const verified = await request('/auth/verify-otp', { method: 'POST', body: { email, otp: codes.get(email) } });
  assert.equal(verified.status, 200, JSON.stringify(verified.data)); return verified.data.data;
}

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Use isolated local MongoDB.');
  await mongoose.connect(uri, { dbName: `small_org_test_${process.pid}_${Date.now()}`, serverSelectionTimeoutMS: 5000 });
  await AuthorizedEmail.createIndexes(); await User.createIndexes();
  const actor = await PlatformUser.create({ fullName: 'Platform Admin', email: 'platform@example.net', passwordHash: await User.hashPassword(password) });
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

test('small organisation onboarding and staff security', { skip: !uri }, async (t) => {
  await t.test('college onboarding preserves departments; individual onboarding creates no departments', async () => {
    const college = await request('/platform/colleges', { method: 'POST', token: platformToken, body: { name: 'Existing college flow', slug: 'test-college', code: 'test-college', departments: [{ name: 'Computer Science', code: 'CSE' }] } });
    assert.equal(college.status, 201); assert.equal(college.data.data.college.kind, 'college');
    assert.equal(college.data.data.departments.length, 1);
    const created = await request('/platform/colleges', { method: 'POST', token: platformToken, body: payload('small-team', 'owner@example.net') });
    assert.equal(created.status, 201, JSON.stringify(created.data)); hub = created.data.data.college;
    assert.equal(hub.kind, 'micro_hub'); assert.equal(hub.ownerId, created.data.data.admin._id);
    assert.equal(created.data.data.admin.role, 'college_admin'); assert.equal(created.data.data.admin.passwordHash, undefined);
    assert.equal(created.data.data.admin.mustChangePassword, true); assert.equal(welcomeCount, 0);
    assert.equal(await runAsPlatform(async () => Department.countDocuments({ collegeId: hub._id })), 0);
  });

  await t.test('owner gets tenant authority only and must change the temporary password', async () => {
    const login = await request('/auth/login', { method: 'POST', body: { email: 'owner@example.net', password } });
    assert.equal(login.status, 200); ownerToken = login.data.data.token;
    assert.equal(login.data.data.hubManagement, true); assert.equal(login.data.data.hubOwner, true);
    const blocked = await request('/teacher/questions', { token: ownerToken });
    assert.equal(blocked.status, 403); assert.equal(blocked.data.code, 'PASSWORD_CHANGE_REQUIRED');
    const changed = await request('/auth/first-time-password', { method: 'POST', token: ownerToken, body: { currentPassword: password, newPassword: permanent, confirmPassword: permanent } });
    assert.equal(changed.status, 200); ownerToken = changed.data.data.token;
    assert.equal(changed.data.data.hubOwner, true);
    assert.equal((await request('/platform/micro-hubs', { token: ownerToken })).status, 403);
    assert.equal((await request('/micro-hub/invitations', { token: ownerToken })).status, 200);
    const list = await request('/micro-hub/invitations', { token: ownerToken }); ownerInvite = list.data.data.items.find((entry) => entry.isOwner);
    assert.ok(ownerInvite);
    assert.equal((await request(`/micro-hub/invitations/${ownerInvite._id}`, { method: 'PATCH', token: ownerToken, body: { isActive: false } })).status, 403);
  });

  await t.test('owner invites teachers and co-admins; registration cannot claim ownership or another role', async () => {
    const teacher = await add(ownerToken, 'teacher@example.net', 'teacher'); assert.equal(teacher.status, 201); teacherInvite = teacher.data.data;
    const registered = await signup('teacher@example.net', { role: 'college_admin', hubOwner: true, collegeId: new mongoose.Types.ObjectId() });
    teacherToken = registered.token; assert.equal(registered.user.role, 'teacher'); assert.equal(registered.user.hubManagement, true); assert.equal(registered.user.hubOwner, false);
    const coadmin = await add(ownerToken, 'coadmin@example.net', 'college_admin', false); assert.equal(coadmin.status, 201);
    const admin = await signup('coadmin@example.net'); coadminToken = admin.token;
    assert.equal(admin.user.hubOwner, false); assert.equal(admin.user.hubManagement, true);
    assert.equal((await add(coadminToken, 'escalate@example.net', 'college_admin')).status, 403);
    assert.equal((await add(coadminToken, 'nootp@example.net', 'student', false)).status, 403);
    assert.equal((await add(coadminToken, 'secondteacher@example.net', 'teacher')).status, 201);
  });

  await t.test('teachers bulk invite students, with validation and duplicate reporting', async () => {
    const result = await request('/micro-hub/invitations/batch', { method: 'POST', token: teacherToken, body: { emails: ['student@example.net', 'student2@example.net', 'student@example.net'], role: 'student' } });
    assert.equal(result.status, 200); assert.equal(result.data.data.inserted.length, 2);
    const duplicate = await request('/micro-hub/invitations/batch', { method: 'POST', token: teacherToken, body: { emails: ['student@example.net', 'student3@example.net'], role: 'student' } });
    assert.equal(duplicate.status, 200); assert.equal(duplicate.data.data.inserted.length, 1); assert.equal(duplicate.data.data.errors.length, 1);
    assert.equal((await add(teacherToken, 'staffescalation@example.net', 'teacher')).status, 403);
    assert.equal((await add(teacherToken, 'studentnootp@example.net', 'student', false)).status, 403);
    assert.equal((await request('/micro-hub/invitations/batch', { method: 'POST', token: teacherToken, body: { emails: ['valid@example.net'], role: 'college_admin' } })).status, 403);
    const student = await signup('student@example.net'); studentToken = student.token;
    assert.equal((await request('/student/assessments', { token: studentToken })).status, 200);
    assert.equal((await request('/micro-hub/invitations', { token: studentToken })).status, 403);
    const visible = await request('/micro-hub/invitations', { token: teacherToken });
    assert.ok(visible.data.data.items.every((entry) => entry.role === 'student'));
  });

  await t.test('staff create questions and assessments without a department; student attempts grade normally', async () => {
    const question = await request('/teacher/questions', { method: 'POST', token: teacherToken, body: { title: 'Owned team coding', description: 'Print the given input.', difficulty: 'Easy', status: 'published', isAssessmentOnly: false } });
    assert.equal(question.status, 201); assert.equal(question.data.data.isAssessmentOnly, true); assert.equal(question.data.data.departmentId, null);
    const assessment = await request('/teacher/assessments', { method: 'POST', token: teacherToken, body: { title: 'Small team exam', startTime: new Date(Date.now() - 1000), endTime: new Date(Date.now() + 3600000), durationMinutes: 30, resultsVisibility: 'immediate', sections: [{ id: 's1', title: 'MCQ', type: 'mcq', questions: [{ id: 'q1', text: 'Pick A', answerMode: 'single', points: 20, options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], correctOptionIds: ['a'] }] }] } });
    assert.equal(assessment.status, 201); const id = assessment.data.data._id;
    assert.equal((await request(`/student/assessments/${id}/start`, { method: 'POST', token: studentToken })).status, 200);
    const graded = await request(`/student/assessments/${id}/submit`, { method: 'POST', token: studentToken, body: { finalMcqAnswers: [{ questionId: 'q1', selectedOptionIds: ['a'] }] } });
    assert.equal(graded.status, 200); assert.equal(graded.data.data.totalScore, 20);
    assert.equal((await request(`/teacher/assessments/${id}/results`, { token: ownerToken })).status, 200);
  });

  await t.test('another organisation and ordinary department endpoints remain inaccessible', async () => {
    const other = await request('/platform/colleges', { method: 'POST', token: platformToken, body: payload('other-team', 'otherowner@example.net') });
    assert.equal(other.status, 201);
    assert.equal((await request('/micro-hub/invitations', { token: ownerToken, college: other.data.data.college.code })).status, 401);
    assert.equal((await request('/department/teachers', { token: ownerToken })).status, 403);
    assert.equal((await request('/admin/authorized-emails', { method: 'POST', token: ownerToken, body: { email: 'rolebypass@example.net', role: 'super_admin' } })).status, 403);
    const added = await request('/micro-hub/invitations', { method: 'POST', token: ownerToken, body: { email: 'scoped@example.net', role: 'student', collegeId: other.data.data.college._id, departmentId: new mongoose.Types.ObjectId() } });
    assert.equal(added.status, 201);
    const entry = await runAsPlatform(async () => AuthorizedEmail.findOne({ email: 'scoped@example.net' }).lean());
    assert.equal(String(entry.collegeId), hub._id); assert.equal(entry.departmentId, null);
  });

  await t.test('revocation invalidates staff access and cannot be used by teachers to revoke an owner', async () => {
    assert.equal((await request(`/micro-hub/invitations/${ownerInvite._id}`, { method: 'PATCH', token: teacherToken, body: { isActive: false } })).status, 403);
    const revoked = await request(`/micro-hub/invitations/${teacherInvite._id}`, { method: 'PATCH', token: ownerToken, body: { isActive: false } });
    assert.equal(revoked.status, 200);
    assert.equal((await request('/teacher/questions', { token: teacherToken })).status, 401);
  });

  await t.test('invalid or duplicate owner provisioning leaves no partial organisation', async () => {
    assert.equal((await request('/platform/colleges', { method: 'POST', token: platformToken, body: payload('duplicate-team', 'owner@example.net') })).status, 409);
    assert.equal(await College.countDocuments({ code: 'duplicate-team' }), 0);
    assert.equal((await request('/platform/colleges', { method: 'POST', token: platformToken, body: { ...payload('bad-pass', 'badpass@example.net'), adminPassword: 'short' } })).status, 400);
    assert.equal(await College.countDocuments({ code: 'bad-pass' }), 0);
  });

  await t.test('failed invitation persistence rolls back only the newly allocated owner and organisation', async (context) => {
    context.mock.method(AuthorizedEmail, 'create', async () => { throw new Error('Simulated invitation write failure'); });
    const result = await request('/platform/colleges', { method: 'POST', token: platformToken, body: payload('rollback-team', 'rollback@example.net') });
    assert.equal(result.status, 500);
    assert.equal(await College.countDocuments({ code: 'rollback-team' }), 0);
    assert.equal(await runAsPlatform(async () => User.countDocuments({ email: 'rollback@example.net' })), 0);
    assert.equal(await runAsPlatform(async () => User.countDocuments({ email: 'owner@example.net' })), 1);
  });

  await t.test('concurrent owner onboarding cannot allocate one email twice', async () => {
    const results = await Promise.all(['race-one', 'race-two'].map((code) => request('/platform/colleges', { method: 'POST', token: platformToken, body: payload(code, 'race@example.net') })));
    assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
    assert.equal(await College.countDocuments({ code: { $in: ['race-one', 'race-two'] } }), 1);
  });

  await t.test('bulk invitation reports partial seat-limit failures without losing successful entries', async () => {
    const created = await request('/platform/colleges', { method: 'POST', token: platformToken, body: { ...payload('tiny-team', 'tinyowner@example.net'), plan: { maxStudents: 1 } } });
    assert.equal(created.status, 201);
    const login = await request('/auth/login', { method: 'POST', body: { email: 'tinyowner@example.net', password } });
    const changed = await request('/auth/first-time-password', { method: 'POST', token: login.data.data.token, body: { currentPassword: password, newPassword: permanent, confirmPassword: permanent } });
    assert.equal(changed.status, 200);
    const result = await request('/micro-hub/invitations/batch', { method: 'POST', token: changed.data.data.token, body: { emails: ['tiny1@example.net', 'tiny2@example.net'], role: 'student' } });
    assert.equal(result.status, 200); assert.equal(result.data.data.inserted.length, 1); assert.equal(result.data.data.errors.length, 1);
  });

  await t.test('platform login and oversight ignore stale or deleted workspace headers', async () => {
    const deleted = await College.create({ name: 'Deleted workspace', code: 'deleted-team', slug: 'deleted-team', status: 'deleted' });
    for (const college of [hub.code, deleted.code, 'missing-organisation']) {
      const login = await request('/auth/login', { method: 'POST', college, body: { email: 'platform@example.net', password } });
      assert.equal(login.status, 200, JSON.stringify(login.data));
      assert.equal(login.data.data.role, 'super_admin');
      assert.equal((await request('/auth/me', { token: platformToken, college })).status, 200);
      const users = await request('/admin/users?limit=100', { token: platformToken, college });
      assert.equal(users.status, 200, JSON.stringify(users.data));
      assert.ok(users.data.data.users.some((user) => user.email === 'owner@example.net'));
      assert.ok(users.data.data.users.some((user) => user.email === 'tinyowner@example.net'));
      const emails = await request('/admin/authorized-emails?limit=100', { token: platformToken, college });
      assert.equal(emails.status, 200, JSON.stringify(emails.data));
      assert.ok(emails.data.data.authorizedEmails.some((entry) => entry.email === 'tinyowner@example.net'));
      assert.equal((await request('/admin/departments', { token: platformToken, college })).status, 200);
      assert.equal((await request('/admin/assessments', { token: platformToken, college })).status, 200);
      const stats = await request('/admin/stats', { token: platformToken, college });
      assert.equal(stats.status, 200);
      assert.equal(stats.data.data.totalUsers, await runAsPlatform(async () => User.countDocuments({})));
    }
    const filtered = await request(`/admin/users?collegeId=${hub._id}`, { token: platformToken, college: deleted.code });
    assert.equal(filtered.status, 200); assert.ok(filtered.data.data.users.length);
    assert.ok(filtered.data.data.users.every((user) => user.collegeId._id === hub._id));
    assert.equal((await request('/admin/users', { token: ownerToken, college: deleted.code })).status, 403);
    assert.equal((await request('/admin/users', { college: deleted.code })).status, 403);
    const forged = jwt.sign({ role: 'super_admin', isPlatform: true, platformUserId: new mongoose.Types.ObjectId() }, 'wrong-secret');
    assert.notEqual((await request('/admin/users', { token: forged, college: deleted.code })).status, 200);
    const revoked = jwt.sign({ role: 'super_admin', isPlatform: true, platformUserId: jwt.verify(platformToken, process.env.JWT_SECRET).platformUserId, tokenVersion: 99 }, process.env.JWT_SECRET);
    assert.equal((await request('/admin/users', { token: revoked, college: deleted.code })).status, 401);

    // Older super-admin accounts live in User and may still reference a deleted college.
    await runAsPlatform(async () => User.create({ collegeId: deleted._id, email: 'legacy-admin@example.net', fullName: 'Legacy platform admin', role: 'super_admin', passwordHash: await User.hashPassword(password), isActive: true, isEmailVerified: true }));
    const legacy = await request('/auth/login', { method: 'POST', college: deleted.code, body: { email: 'legacy-admin@example.net', password } });
    assert.equal(legacy.status, 200);
    const legacyUsers = await request('/admin/users', { token: legacy.data.data.token, college: deleted.code });
    assert.equal(legacyUsers.status, 200);
    assert.ok(legacyUsers.data.data.users.some((user) => user.email === 'owner@example.net'));
    assert.equal((await request('/platform/colleges', { token: legacy.data.data.token, college: deleted.code })).status, 200);
  });

  await t.test('global login still rejects deleted, cancelled and suspended tenant accounts', async () => {
    for (const status of ['deleted', 'cancelled', 'suspended']) {
      const college = await College.create({ name: `Blocked ${status}`, code: `blocked-${status}`, slug: `blocked-${status}`, status });
      await runAsPlatform(async () => User.create({ collegeId: college._id, fullName: 'Blocked account', email: `${status}@example.net`, passwordHash: await User.hashPassword(password), role: 'college_admin', isActive: true, isEmailVerified: true }));
      const login = await request('/auth/login', { method: 'POST', college: 'missing-organisation', body: { email: `${status}@example.net`, password } });
      assert.equal(login.status, 403, JSON.stringify(login.data));
    }
    assert.equal((await request('/auth/login', { method: 'POST', college: 'missing-organisation', body: { email: 'platform@example.net', password: 'WrongPassword123!' } })).status, 401);
  });
});
