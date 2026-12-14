process.env.NODE_ENV = 'test';
require('dotenv').config({ quiet: true });   // JWT secret only; connection strings come from the explicit local env vars
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
let server; let port; const seeded = {};

const call = (method, path, { token, college, body } = {}) => new Promise((resolve, reject) => {
  const payload = body ? JSON.stringify(body) : null;
  const headers = { ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(college ? { 'x-college-code': college } : {}) };
  const req = http.request({ hostname: '127.0.0.1', port, path, method, headers }, res => {
    let raw = ''; res.on('data', c => { raw += c; });
    res.on('end', () => { let json = null; try { json = JSON.parse(raw); } catch { /* not json */ } resolve({ status: res.statusCode, body: json, raw }); });
  });
  req.on('error', reject); if (payload) req.write(payload); req.end();
});

before(async () => {
  if (!uri) return;
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/);
  delete process.env.ENABLE_PERSONALIZED_LEARNING; delete process.env.ENABLE_SHARED_QUESTION_BANK;
  await mongoose.connect(uri, { dbName: `student_http_${process.pid}_${Date.now()}`, directConnection: true });
  const { runAsPlatform } = require('../src/shared/context/tenantContext');
  const College = require('../src/models/College'); const User = require('../src/models/User');
  const { signAuthToken } = require('../src/auth/utils/token.util');
  const cache = require('../src/shared/services/cacheService');
  const suffix = `${process.pid}${Date.now()}`.slice(-8);
  const hash = await User.hashPassword('StrongPass123!');
  await runAsPlatform(async () => {
    const a = await College.create({ name: 'HTTP College A', code: `HA${suffix}`, slug: `ha${suffix}`, status: 'active' });
    const b = await College.create({ name: 'HTTP College B', code: `HB${suffix}`, slug: `hb${suffix}`, status: 'active' });
    const mk = (college, email, role, extra = {}) => User.create({ collegeId: college._id, email, fullName: email.split('@')[0], role, passwordHash: hash,
      isEmailVerified: true, mustChangePassword: false, rollNumber: extra.roll, passingYear: 2027, section: 'A', isProfileComplete: true });
    const sa = await mk(a, `sa${suffix}@a.edu`, 'student', { roll: 'A1' });
    const sb = await mk(b, `sb${suffix}@b.edu`, 'student', { roll: 'B1' });
    const ta = await mk(a, `ta${suffix}@a.edu`, 'teacher');
    Object.assign(seeded, { a, b, codeA: a.code, codeB: b.code, emailA: sa.email, tokenA: signAuthToken(sa), tokenB: signAuthToken(sb), teacherA: signAuthToken(ta) });
  });
  for (const k of [seeded.codeA, seeded.codeB, seeded.a.slug, seeded.b.slug]) await cache.del(`tenant:college:${String(k).toLowerCase()}`).catch(() => {});
  server = require('../src/app').listen(0); port = server.address().port;
});
after(async () => {
  if (server) await new Promise(r => server.close(r));
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('college student login, insights authorization, dormant learning flag and server-side assessment authority over real HTTP', { skip: !uri }, async () => {
  // --- login & auth
  const bad = await call('POST', '/api/v1/auth/login', { college: seeded.codeA, body: { email: seeded.emailA, password: 'wrong-password-1' } });
  assert.equal(bad.status, 401);
  const good = await call('POST', '/api/v1/auth/login', { college: seeded.codeA, body: { email: seeded.emailA, password: 'StrongPass123!' } });
  assert.equal(good.status, 200, good.raw.slice(0, 200));
  assert.ok(good.body.data?.token || good.body.data?.accessToken || good.raw.includes('token'));

  const A = { token: seeded.tokenA, college: seeded.codeA };
  // --- insights: authenticated, role-checked, tenant-bound, own data, no protected fields
  assert.equal((await call('GET', '/api/v1/student/dashboard/insights', { college: seeded.codeA })).status, 401, 'anonymous');
  assert.equal((await call('GET', '/api/v1/student/dashboard/insights', { token: seeded.tokenA, college: seeded.codeB })).status, 401, 'token of college A on college B');
  assert.ok([401, 403].includes((await call('GET', '/api/v1/student/dashboard/insights', { token: seeded.teacherA, college: seeded.codeA })).status), 'teacher is not a student');
  const ins = await call('GET', '/api/v1/student/dashboard/insights', A);
  assert.equal(ins.status, 200);
  assert.deepEqual(Object.keys(ins.body.data).sort(), ['assessments', 'generatedAt', 'heatmap', 'languages', 'learning']);
  assert.deepEqual(ins.body.data.learning, { enabled: false });
  assert.equal(/passwordHash|expectedOutput|referenceSolution|correctOptionIds/.test(ins.raw), false, 'no protected fields in the payload');

  // --- learning flag OFF: dormant. State reports it, creates nothing; every other learning endpoint is closed.
  const off = await call('GET', '/api/v1/student/learning/state', A);
  assert.equal(off.status, 200); assert.deepEqual(off.body.data, { rolloutEnabled: false });
  for (const [m, p, body] of [['POST', '/api/v1/student/learning/onboarding', { selectedLevel: 'advanced' }], ['POST', '/api/v1/student/learning/assessments/start', { assessmentType: 'level_promotion', targetLevel: 'advanced' }],
    ['GET', '/api/v1/student/learning/daily-plan'], ['POST', '/api/v1/student/learning/roadmap/generate']]) {
    assert.equal((await call(m, p, { ...A, body })).status, 403, `${m} ${p} while disabled`);
  }
  assert.equal(await mongoose.connection.db.collection('studentlearningstates').countDocuments(), 0, 'no learning state written while disabled');

  // --- flag ON: the API itself (not the UI) refuses ineligible assessments.
  process.env.ENABLE_PERSONALIZED_LEARNING = 'true';
  try {
    const on = await call('GET', '/api/v1/student/learning/state', A);
    assert.equal(on.status, 200);
    assert.equal(on.body.data.rolloutEnabled, true);
    assert.deepEqual(on.body.data.badges.map(b => b.earned), [false, false, false]);
    assert.deepEqual([...new Set(on.body.data.eligibleAssessments.map(e => e.assessmentType))], ['diagnostic']);
    assert.equal(/expectedOutput|referenceSolution|correctOptionIds|hiddenTest/.test(on.raw), false);
    for (const body of [{ assessmentType: 'level_promotion', targetLevel: 'advanced' }, { assessmentType: 'foundation_completion', targetLevel: 'foundation' }]) {
      const r = await call('POST', '/api/v1/student/learning/assessments/start', { ...A, body });
      assert.equal(r.status, 403, `direct API bypass ${body.assessmentType}`);
    }
    // another college's student sees only their own (empty) state; ids are never taken from the request
    const other = await call('GET', '/api/v1/student/learning/state', { token: seeded.tokenB, college: seeded.codeB });
    assert.equal(other.status, 200);
    assert.notEqual(other.body.data.state.studentId, on.body.data.state.studentId);
    assert.notEqual(other.body.data.state.collegeId, on.body.data.state.collegeId);
  } finally { delete process.env.ENABLE_PERSONALIZED_LEARNING; }
});
