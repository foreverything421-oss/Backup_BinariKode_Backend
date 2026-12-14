process.env.NODE_ENV = 'test';
process.env.ENABLE_SHARED_QUESTION_BANK = 'true';
process.env.JWT_SECRET ||= 'test-secret-independent-closed';
process.env.DEV_SKIP_EMAIL_VERIFY = 'true';
process.env.BREVO_API_KEY = '';
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
if (uri) { process.env.MONGODB_URI = uri; process.env.DB_NAME = `indep_closed_${process.pid}_${Date.now()}`; }
const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

// Independent learner HTTP auth/registration/subscription is deliberately NOT implemented yet.
// A college-less account must not be able to reach any student, teacher, admin or platform endpoint.
test('a college-less independent account cannot use any HTTP endpoint', { skip: !uri }, async t => {
  const connectDB = require('../src/shared/config/db');
  await connectDB();
  const app = require('../src/app');
  const { runAsPlatform } = require('../src/shared/context/tenantContext');
  const User = require('../src/models/User');
  const College = require('../src/models/College');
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
    const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: res.status, text: await res.text() };
  };
  const { learner, college } = await runAsPlatform(async () => ({
    learner: await User.create({ email: 'free@closed.test', passwordHash: 'x', role: 'student', fullName: 'Free', accountType: 'independent',
      subscriptionTier: 'premium', isEmailVerified: true, isActive: true, isProfileComplete: true, tokenVersion: 0 }),
    college: await College.create({ name: 'Closed College', slug: 'closed-college', code: 'closed', status: 'active' }),
  }));
  await runAsPlatform(async () => await MasterQuestion.create({ masterQuestionId: 'mq_closed', title: 'Closed Question', slug: 'closed-question',
    description: 'A global question independent users must not reach yet.', difficulty: 'Easy', status: 'published',
    publicationState: 'legacy_grandfathered', accessClass: 'public_practice',
    testCases: [{ input: 'a', expectedOutput: 'b', disclosure: 'protected' }] }));
  const token = signAuthToken({ _id: learner._id, collegeId: null, role: 'student', tokenVersion: 0 });
  const endpoints = [['GET', '/api/v1/student/questions'], ['GET', '/api/v1/student/questions/mq_closed'], ['GET', '/api/v1/questions'],
    ['GET', '/api/v1/student/dashboard'], ['GET', '/api/v1/student/solve-later'], ['GET', '/api/v1/student/submissions'],
    ['POST', '/api/v1/student/questions/mq_closed/submit', { sourceCode: 'x', language: 'python' }],
    ['GET', '/api/v1/teacher/questions'], ['GET', '/api/v1/platform/global-questions'], ['GET', '/api/v1/auth/me']];
  for (const tenantHeaders of [{}, { 'x-college-code': college.slug }]) {
    for (const [method, path, body] of endpoints) {
      const r = await call(method, path, { token, body, headers: tenantHeaders });
      assert.ok(r.status >= 400 && r.status < 500, `${method} ${path} ${JSON.stringify(tenantHeaders)} -> ${r.status}`);
      assert.doesNotMatch(r.text, /Closed Question|mq_closed.*title/i, `${path} leaked global content`);
    }
  }
});
