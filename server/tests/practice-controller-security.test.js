process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const cache = require('../src/shared/services/cacheService');
const submissions = require('../src/student/features/submissions/services/submission.service');
const execution = require('../src/student/features/code-workspace/services/execution.service');
const { submitCode } = require('../src/student/features/submissions/controllers/submission.controller');
const { runCustomCode } = require('../src/student/features/code-workspace/controllers/execution.controller');
after(() => require('../src/shared/config/redis').redis.disconnect());
const call = (handler, request) => new Promise((resolve, reject) => {
  handler(request, { status: () => ({ json: resolve }) }, reject);
});

test('practice controllers discard forged mode, question override, score and disclosure fields', async t => {
  t.mock.method(cache, 'acquireLock', async () => 'lock');
  t.mock.method(cache, 'releaseLock', async () => {});
  const req = { params: { id: 'question' }, user: { _id: 'student', role: 'student' }, tenant: { settings: {} }, body: {
    sourceCode: 'print(1)', language: 'python', mode: 'assessment', questionOverride: { testCases: [] },
    revealHidden: true, sampleOnly: false, score: 100, user: { role: 'admin' },
  } };
  t.mock.method(submissions, 'submitAndEvaluateCode', async (id, user, options) => {
    assert.equal(id, 'question'); assert.equal(user, req.user);
    assert.deepEqual(Object.keys(options).sort(), ['collegeSettings', 'language', 'sourceCode']);
    return { passedTests: 1, totalTests: 1 };
  });
  assert.equal((await call(submitCode, req)).success, true);
  t.mock.method(execution, 'executeCustomCode', async (_id, options) => {
    assert.equal(options.user, req.user);
    for (const field of ['mode', 'questionOverride', 'revealHidden', 'sampleOnly', 'score']) assert.equal(options[field], undefined);
    return { status: 'accepted' };
  });
  assert.equal((await call(runCustomCode, req)).success, true);
});
