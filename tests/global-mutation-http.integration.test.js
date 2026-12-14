process.env.NODE_ENV = 'test';
process.env.ENABLE_SHARED_QUESTION_BANK = 'true';
process.env.JWT_SECRET ||= 'test-secret-global-mutation';
process.env.DEV_SKIP_EMAIL_VERIFY = 'true';
process.env.BREVO_API_KEY = '';
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
if (uri) { process.env.MONGODB_URI = uri; process.env.DB_NAME = `global_mutation_http_${process.pid}_${Date.now()}`; }
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

test('direct HTTP requests cannot mutate global questions without super-admin ownership', { skip: !uri }, async t => {
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/);
  const connectDB = require('../src/shared/config/db');
  await connectDB();
  const app = require('../src/app');
  const { runAsPlatform } = require('../src/shared/context/tenantContext');
  const College = require('../src/models/College');
  const User = require('../src/models/User');
  const Question = require('../src/models/Question');
  const MasterQuestion = require('../src/models/MasterQuestion');
  const { signAuthToken } = require('../src/auth/utils/token.util');
  const server = await new Promise(resolve => { const s = app.listen(0, () => resolve(s)); });
  t.after(async () => {
    server.closeAllConnections(); await new Promise(r => server.close(r));
    await mongoose.connection.dropDatabase(); await mongoose.disconnect();
    try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, path, { token, body, headers = {} } = {}) => {
    const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const stamp = Date.now();
  const f = await runAsPlatform(async () => {
    const college = await College.create({ name: 'Mutation College', slug: `mut-${stamp}`, code: `mut${stamp}`, status: 'active' });
    const mk = (role, extra = {}) => User.create({ collegeId: college._id, email: `${role}${stamp}@mut.test`,
      passwordHash: 'x', role, fullName: role, isEmailVerified: true, isActive: true, isProfileComplete: true, tokenVersion: 0, ...extra });
    const users = { student: await mk('student'), teacher: await mk('teacher'), hod: await mk('hod'),
      college_admin: await mk('college_admin') };
    const root = await User.create({ email: `root${stamp}@mut.test`, passwordHash: 'x', role: 'super_admin', fullName: 'Root',
      isEmailVerified: true, isActive: true, tokenVersion: 0 });
    const master = await MasterQuestion.create({ masterQuestionId: 'mq_http-target', title: 'HTTP Target', slug: 'http-target',
      description: 'A global question that nobody except platform may change.', difficulty: 'Easy', status: 'draft' });
    const legacyCopy = await Question.create({ collegeId: college._id, title: 'Legacy Platform Copy',
      description: 'Platform copy that the faculty must not edit.', difficulty: 'Easy', status: 'published' });
    const own = await Question.create({ collegeId: college._id, title: 'Teacher Own Question', origin: 'faculty',
      description: 'Question created by this teacher.', difficulty: 'Easy', status: 'draft', createdBy: users.teacher._id });
    return { college, users, root, master, legacyCopy, own };
  });
  const tok = u => signAuthToken({ _id: u._id, collegeId: u.collegeId, role: u.role, tokenVersion: 0 });
  const tenant = { 'x-college-code': f.college.slug };
  const G = '/api/v1/platform/global-questions';
  const mutations = [['POST', G, { masterQuestionId: 'mq_evil', title: 'Evil' }],
    ['PATCH', `${G}/mq_http-target`, { title: 'Hacked', expectedVersion: 1 }],
    ['PUT', `${G}/mq_http-target/availability/${f.college._id}`, { available: false, reason: 'hide it please' }],
    ['PATCH', `/api/v1/platform/questions/${f.legacyCopy._id}/classification`, {}],
    ['PATCH', `/api/v1/platform/questions/${f.legacyCopy._id}/provenance`, {}],
    ['POST', '/api/v1/platform/questions/sync-institutions', {}]];

  await t.test('anonymous and every tenant role are rejected on every platform mutation', async () => {
    for (const [method, path, body] of mutations) {
      const anon = await call(method, path, { body });
      assert.equal(anon.status, 401, `anon ${method} ${path}`);
      for (const role of Object.keys(f.users)) {
        const r = await call(method, path, { token: tok(f.users[role]), body, headers: tenant });
        assert.equal(r.status, 403, `${role} ${method} ${path} -> ${r.status}`);
      }
    }
    for (const role of Object.keys(f.users)) {
      for (const p of [G, `${G}/mq_http-target`]) {
        assert.equal((await call('GET', p, { token: tok(f.users[role]), headers: tenant })).status, 403);
      }
    }
    const row = await runAsPlatform(async () => await MasterQuestion.findOne({ masterQuestionId: 'mq_http-target' }).lean());
    assert.equal(row.title, 'HTTP Target');
    assert.equal(await runAsPlatform(async () => await MasterQuestion.countDocuments({ masterQuestionId: 'mq_evil' })), 0);
  });

  await t.test('forged and role-spoofed tokens are rejected', async () => {
    const forged = require('jsonwebtoken').sign({ userId: String(f.users.teacher._id), role: 'super_admin', tokenVersion: 0 }, 'wrong-secret');
    assert.equal((await call('PATCH', `${G}/mq_http-target`, { token: forged, body: { title: 'x', expectedVersion: 1 } })).status, 401);
    // Valid signature but the account is a teacher: the claimed role must not grant platform access.
    const spoof = signAuthToken({ _id: f.users.teacher._id, collegeId: f.college._id, role: 'super_admin', tokenVersion: 0 });
    const r = await call('PATCH', `${G}/mq_http-target`, { token: spoof, body: { title: 'spoof', expectedVersion: 1 }, headers: tenant });
    assert.ok([401, 403].includes(r.status), `spoofed role -> ${r.status}`);
    const row = await runAsPlatform(async () => await MasterQuestion.findOne({ masterQuestionId: 'mq_http-target' }).lean());
    assert.equal(row.title, 'HTTP Target');
  });

  await t.test('legacy teacher endpoints cannot edit or delete platform copies; own questions still work', async () => {
    for (const role of ['teacher', 'hod', 'college_admin']) {
      const patch = await call('PATCH', `/api/v1/teacher/questions/${f.legacyCopy._id}`, { token: tok(f.users[role]), headers: tenant, body: { title: 'Changed copy title' } });
      assert.ok([403, 404].includes(patch.status), `${role} patch -> ${patch.status}`);
      const del = await call('DELETE', `/api/v1/teacher/questions/${f.legacyCopy._id}`, { token: tok(f.users[role]), headers: tenant });
      assert.ok([403, 404].includes(del.status), `${role} delete -> ${del.status}`);
    }
    const intact = await runAsPlatform(async () => await Question.findById(f.legacyCopy._id).lean());
    assert.equal(intact.title, 'Legacy Platform Copy');
    const own = await call('PATCH', `/api/v1/teacher/questions/${f.own._id}`, { token: tok(f.users.teacher), headers: tenant, body: { title: 'Renamed own question' } });
    assert.equal(own.status, 200, JSON.stringify(own.body));
  });

  await t.test('super admin: origin guard, mass-assignment rejection, version conflict, success', async () => {
    const root = tok(f.root);
    const cross = await call('POST', G, { token: root, headers: { origin: 'https://evil.example' }, body: { masterQuestionId: 'mq_csrf', title: 'CSRF' } });
    // CORS rejects unlisted origins first (generic error handler); the route guard is the second layer.
    assert.ok([403, 500].includes(cross.status) && cross.body.success === false, JSON.stringify(cross.body));
    assert.equal(await runAsPlatform(async () => await MasterQuestion.countDocuments({ masterQuestionId: 'mq_csrf' })), 0);
    const mass = await call('PATCH', `${G}/mq_http-target`, { token: root, body: { expectedVersion: 1, publicationState: 'approved', contentHash: 'x', version: 99 } });
    assert.equal(mass.status, 400);
    const ok = await call('PATCH', `${G}/mq_http-target`, { token: root, body: { expectedVersion: 1, title: 'HTTP Target Renamed' } });
    assert.equal(ok.status, 200, JSON.stringify(ok.body));
    assert.equal(ok.body.data.version, 2);
    const stale = await call('PATCH', `${G}/mq_http-target`, { token: root, body: { expectedVersion: 1, title: 'Stale write' } });
    assert.equal(stale.status, 409);
    const row = await runAsPlatform(async () => await MasterQuestion.findOne({ masterQuestionId: 'mq_http-target' }).lean());
    assert.equal(row.title, 'HTTP Target Renamed');
    const QuestionVersionSnapshot = require('../src/models/QuestionVersionSnapshot');
    assert.equal(await runAsPlatform(async () => await QuestionVersionSnapshot.countDocuments({ masterQuestionId: 'mq_http-target', version: 1 })), 1);
  });
});
