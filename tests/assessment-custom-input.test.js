process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const judgePath = require.resolve('../src/shared/services/judgeService');
const calls = [];
let verdict = 'accepted';
require.cache[judgePath] = { id: judgePath, filename: judgePath, loaded: true, exports: {
  runCode: async (...args) => { calls.push(args); return { status: verdict, stdout: args[2], stderr: '', compile_output: '', executionTimeMs: 1 }; },
  runBatch: async (code, language, inputs) => inputs.map(input => ({ status: 'accepted', stdout: input })),
} };
const { executeCustomCode } = require('../src/student/features/code-workspace/services/execution.service');
const service = require('../src/student/features/assessment/services/studentAssessment.service');
const Session = require('../src/models/AssessmentSession');
const Assessment = require('../src/models/Assessment');
const question = { _id: 'question', timeLimitMs: 1500, memoryLimitKb: 32768,
  testCases: [{ input: 'public', expectedOutput: 'public', isHidden: false }, { input: 'secret', expectedOutput: 'CONFIDENTIAL', isHidden: true }] };
const options = { sourceCode: 'print(input())', language: 'python', customMode: true, questionOverride: question };
after(() => require('../src/shared/config/redis').redis.disconnect());

test('custom mode preserves empty, whitespace, quotes and multiline stdin exactly', async () => {
  for (const input of ['', '   ', '"aba"', 'a\nb\n', '&quot;aba&quot;']) {
    const result = await executeCustomCode('question', { ...options, customInput: input });
    assert.equal(result.stdout, input);
    assert.deepEqual(calls.at(-1).slice(1, 5), ['python', input, 1500, 32768]);
  }
});
test('custom input matching a hidden test never returns its expected output or a correctness verdict', async () => {
  const result = await executeCustomCode('question', { ...options, customInput: 'secret' });
  assert.equal(result.expectedOutput, undefined);
  assert.equal(result.isMatch, undefined);
  assert.equal(result.testResults, undefined);
  assert.ok(!JSON.stringify(result).includes('CONFIDENTIAL'));
});
test('sample mode still runs only public tests', async () => {
  const result = await executeCustomCode('question', { ...options, customMode: false });
  assert.equal(result.totalTests, 1);
  assert.equal(result.passedTests, 1);
  assert.ok(!JSON.stringify(result).includes('CONFIDENTIAL'));
});
test('invalid types, oversized input and unsupported languages are rejected before judging', async () => {
  const before = calls.length;
  for (const extra of [{ customInput: {} }, { customInput: null }, { customInput: 'é'.repeat(32769) }, { customMode: 'true' }, { sourceCode: {} }, { language: 'bash' }]) {
    await assert.rejects(executeCustomCode('question', { ...options, ...extra }), { statusCode: 400 });
  }
  assert.equal(calls.length, before);
});
test('compiler/runtime/time-limit statuses are preserved', async () => {
  for (const status of ['compile_error', 'runtime_error', 'time_limit_exceeded']) {
    verdict = status;
    assert.equal((await executeCustomCode('question', options)).status, status);
  }
  verdict = 'accepted';
});
test('missing, completed and expired assessment sessions cannot execute', async t => {
  const before = calls.length;
  for (const session of [null, { status: 'submitted' }, { status: 'in_progress', expiresAt: new Date(0) }]) {
    t.mock.method(Session, 'findOne', async filter => { assert.deepEqual(filter, { assessmentId: 'assessment', studentId: 'student' }); return session; });
    await assert.rejects(service.runAssessmentQuestionSample('student', 'assessment', 'question', options), err => [403,404].includes(err.statusCode));
    t.mock.restoreAll();
  }
  assert.equal(calls.length, before);
});
test('assessment membership is enforced and authorized custom runs use frozen limits without saving scores', async t => {
  t.mock.method(Session, 'findOne', async () => ({ status: 'in_progress', expiresAt: new Date(Date.now()+60000) }));
  t.mock.method(Session, 'updateOne', async () => assert.fail('Custom run must not update scores'));
  t.mock.method(Assessment, 'findById', () => ({ populate: () => ({ lean: async () => ({ questionSnapshots: [{ questionId: 'question', frozenContent: question }] }) }) }));
  await assert.rejects(service.runAssessmentQuestionSample('student', 'assessment', 'foreign-question', options), { statusCode: 404 });
  const result = await service.runAssessmentQuestionSample('student', 'assessment', 'question', { ...options, customInput: 'hello' });
  assert.equal(result.stdout, 'hello');
  assert.equal(calls.at(-1)[3], 1500);
});
