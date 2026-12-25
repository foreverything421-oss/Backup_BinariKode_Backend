process.env.NODE_ENV = 'test';
const { test, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

// Fake judge: stdout echoes stdin unless the input is listed in `outputs` / `statuses`
const judgePath = require.resolve('../src/shared/services/judgeService');
const outputs = {};
const statuses = {};
let truncateResults = false;
const judge = (input) => ({
  status: statuses[input] || 'accepted',
  stdout: outputs[input] ?? input,
  stderr: statuses[input] === 'runtime_error' ? `boom on ${input}` : '',
  compile_output: statuses[input] === 'compile_error' ? 'syntax error' : '',
  executionTimeMs: 1,
});
require.cache[judgePath] = { id: judgePath, filename: judgePath, loaded: true, exports: {
  runCode: async (code, lang, stdin) => judge(stdin),
  runBatch: async (code, lang, inputs) => {
    const out = [];
    for (const input of inputs) {
      const r = judge(input);
      out.push(r);
      if (r.status !== 'accepted') break; // mirrors runCodeDirect stopping early on hard failures
    }
    return truncateResults ? out.slice(0, 1) : out;
  },
} };

const Submission = require('../src/models/Submission');
const cacheService = require('../src/shared/services/cacheService');
const Session = require('../src/models/AssessmentSession');
const Assessment = require('../src/models/Assessment');
const { submitAndEvaluateCode } = require('../src/student/features/submissions/services/submission.service');
const { executeCustomCode } = require('../src/student/features/code-workspace/services/execution.service');
const assessmentService = require('../src/student/features/assessment/services/studentAssessment.service');

after(() => require('../src/shared/config/redis').redis.disconnect());

const question = {
  _id: 'q1',
  testCases: [
    { input: 'a', expectedOutput: 'a', isHidden: false },
    { input: 'b', expectedOutput: 'b', isHidden: true },
    { input: 'c', expectedOutput: 'c', isHidden: true },
    { input: 'd', expectedOutput: 'DEBUG-D', isHidden: true, disclosure: 'debugging' }, // fails (stdout "d")
    { input: 'e', expectedOutput: 'SECRET-E', isHidden: true }, // fails too, must stay sanitized
  ],
};
const user = { _id: 'student1', role: 'student' };

beforeEach((t) => {
  truncateResults = false;
  for (const k of Object.keys(outputs)) delete outputs[k];
  for (const k of Object.keys(statuses)) delete statuses[k];
  t.mock.method(Submission, 'exists', async () => null);
  t.mock.method(Submission, 'create', async (doc) => ({ ...doc, _id: 'sub1', createdAt: new Date(), save: async () => {} }));
  t.mock.method(cacheService, 'delPattern', async () => {});
  t.mock.method(cacheService, 'del', async () => {});
});

const Question = require('../src/models/Question');
const practice = (t, q = question, options = {}) => {
  t.mock.method(Question, 'findById', async () => ({ ...q, status: 'published', visibility: { scope: 'college' } }));
  return submitAndEvaluateCode(q._id, user, { sourceCode: 'x', language: 'python', ...options });
};

test('practice reveals only the first eligible debugging failure and persists assistance', async (t) => {
  let saved;
  t.mock.method(Submission, 'create', async doc => (saved = { ...doc, _id: 'sub', save: async () => {} }));
  const res = await practice(t);
  assert.equal(res.status, 'wrong_answer');
  assert.equal(res.passedTests, 3);
  assert.equal(res.firstFailedTest.input, 'd');
  assert.equal(res.firstFailedTest.expectedOutput, 'DEBUG-D');
  assert.equal(res.firstFailedTest.actualOutput, 'd');
  assert.equal(saved.debuggingFeedbackExposed, true);
  assert.equal(saved.assistedDebugging, true);
  assert.equal(saved.mode, 'practice');
  assert.ok(!JSON.stringify(res).includes('SECRET-E'));
  assert.equal(res.testResults.filter(x => x.input !== undefined).length, 1);
});

test('subsequent acceptance remains assisted after a prior debugging exposure', async (t) => {
  t.mock.method(Submission, 'exists', async filter => {
    assert.equal(filter.studentId, user._id);
    assert.equal(filter.questionId, 'q1');
    assert.equal(filter.debuggingFeedbackExposed, true);
    return { _id: 'previous' };
  });
  outputs.d = 'DEBUG-D'; outputs.e = 'SECRET-E';
  const res = await practice(t);
  assert.equal(res.status, 'accepted');
  assert.equal(res.assistedDebugging, true);
  assert.equal(res.firstFailedTest, null);
});

test('assessment ignores forged disclosure flags and hides debugging and protected cases', async () => {
  for (const revealHidden of [false, true]) {
    const res = await submitAndEvaluateCode('q1', user, { sourceCode: 'x', language: 'python', revealHidden, mode: 'practice', questionOverride: question });
    assert.equal(res.status, 'wrong_answer');
    assert.equal(res.firstFailedTest.testCaseIndex, undefined);
    assert.equal(res.firstFailedTest.input, undefined);
    assert.equal(res.firstFailedTest.executionTimeMs, undefined);
    assert.ok(!JSON.stringify(res).includes('DEBUG-D'));
    assert.ok(!JSON.stringify(res).includes('SECRET-E'));
  }
});

test('public sample failure remains useful in assessments', async () => {
  outputs.a = 'wrong';
  const res = await submitAndEvaluateCode('q1', user, { sourceCode: 'x', language: 'python', questionOverride: question });
  assert.equal(res.firstFailedTest.input, 'a');
  assert.equal(res.firstFailedTest.actualOutput, 'wrong');
  assert.ok(!JSON.stringify(res).includes('SECRET-E'));
});

test('protected stdout, runtime errors and case identifiers never escape either mode', async (t) => {
  const logs = [];
  for (const method of ['log', 'warn', 'error']) t.mock.method(console, method, (...args) => logs.push(args));
  const q = { _id: 'q1', testCases: [{ input: 'PRIVATE-INPUT', expectedOutput: 'PRIVATE-EXPECTED', isHidden: false, disclosure: 'protected' }] };
  for (const status of ['accepted', 'runtime_error', 'time_limit_exceeded', 'compile_error']) {
    statuses['PRIVATE-INPUT'] = status;
    for (const assessment of [false, true]) {
      const res = assessment
        ? await submitAndEvaluateCode('q1', user, { sourceCode: 'x', language: 'python', questionOverride: q, revealHidden: true })
        : await practice(t, q, { revealHidden: true });
      assert.ok(!JSON.stringify(res).includes('PRIVATE-'));
      assert.equal(res.firstFailedTest.testCaseIndex, undefined);
      assert.equal(res.firstFailedTest.executionTimeMs, undefined);
      assert.deepEqual(res.testResults, []);
    }
  }
  assert.ok(!JSON.stringify(logs).includes('PRIVATE-'));
});

test('repeated submissions cannot enumerate protected inputs or outputs', async (t) => {
  for (let i = 0; i < 8; i++) {
    outputs.d = i % 2 ? 'DEBUG-D' : 'wrong';
    outputs.e = i % 3 ? 'SECRET-E' : 'wrong';
    const res = await practice(t);
    assert.ok(!JSON.stringify(res).includes('SECRET-E'));
    assert.ok(res.testResults.every(tc => !tc.isHidden));
  }
});

test('legacy hidden cases remain protected even with revealHidden=true', async (t) => {
  const res = await practice(t, { _id: 'q1', testCases: [{ input: 'PRIVATE-IN', expectedOutput: 'PRIVATE-OUT', isHidden: true }] }, { revealHidden: true });
  assert.ok(!JSON.stringify(res).includes('PRIVATE-'));
});

test('huge debugging values are truncated and flagged', async (t) => {
  const big = 'x'.repeat(70000);
  const res = await practice(t, { _id: 'q1', testCases: [{ input: big, expectedOutput: 'nope', disclosure: 'debugging' }] });
  assert.equal(res.firstFailedTest.truncated, true);
  assert.equal(Buffer.byteLength(res.firstFailedTest.input), 65536);
});

test('exposure persistence failure prevents feedback disclosure', async (t) => {
  let saves = 0;
  t.mock.method(Submission, 'create', async doc => ({ ...doc, save: async () => { if (++saves === 2) throw new Error('database unavailable'); } }));
  await assert.rejects(practice(t), /database unavailable/);
});

test('empty cases and unknown or incomplete judge results cannot be accepted', async (t) => {
  await assert.rejects(practice(t, { _id: 'q1', testCases: [] }), { statusCode: 503 });
  truncateResults = true;
  await assert.rejects(practice(t), { statusCode: 503 });
  truncateResults = false;
  statuses.a = 'pending';
  await assert.rejects(practice(t), { statusCode: 503 });
});

test('assessment submission ignores the legacy teacher disclosure setting', async (t) => {
  const session = { status: 'in_progress', expiresAt: new Date(Date.now() + 60000), drafts: [], submissions: [], save: async () => {} };
  t.mock.method(Session, 'updateOne', async () => ({ matchedCount: 1 }));
  t.mock.method(Session, 'findOne', () => {
    const q = { sort: () => q, select: () => q, lean: async () => session, then: (r, j) => Promise.resolve(session).then(r, j) };
    return q;
  });
  t.mock.method(Assessment, 'findById', () => ({ populate: () => ({ lean: async () => ({
    revealFailedTestCase: true,
    questionSnapshots: [{ questionId: 'q1', points: 100, frozenContent: question }],
  }) }) }));
  const res = await assessmentService.submitAssessmentQuestionCode('student1', 'a1', 'q1', user, { sourceCode: 'x', language: 'python' });
  assert.equal(res.score, 60);
  assert.equal(res.firstFailedTest.input, undefined);
  assert.ok(!JSON.stringify(res).includes('DEBUG-D'));
  assert.ok(!JSON.stringify(res).includes('SECRET-E'));
});

const runOpts = { sourceCode: 'x', language: 'python', questionOverride: question };

test('run with student test cases: verdict where expected output given, plain output otherwise', async () => {
  outputs.two = 'not two';
  const res = await executeCustomCode('q1', { ...runOpts, testCases: [
    { input: 'one', expectedOutput: 'one' },
    { input: 'two', expectedOutput: '2' },
    { input: 'three' },
  ] });
  assert.equal(res.mode, 'testcases');
  assert.equal(res.status, 'wrong_answer');
  assert.equal(res.passedTests, 1);
  assert.equal(res.checkedTests, 2);
  assert.deepEqual(res.testResults.map((r) => r.passed), [true, false, null]);
  assert.equal(res.testResults[1].actualOutput, 'not two');
  assert.equal(res.testResults[2].actualOutput, 'three');
  assert.ok(!JSON.stringify(res).includes('SECRET'));
});

test('run with student test cases: compile error and runtime error', async () => {
  statuses.bad = 'compile_error';
  const ce = await executeCustomCode('q1', { ...runOpts, testCases: [{ input: 'bad' }] });
  assert.equal(ce.status, 'compile_error');
  assert.equal(ce.compile_output, 'syntax error');

  statuses.crash = 'runtime_error';
  const re = await executeCustomCode('q1', { ...runOpts, testCases: [{ input: 'ok', expectedOutput: 'ok' }, { input: 'crash' }, { input: 'after' }] });
  assert.equal(re.status, 'runtime_error');
  assert.equal(re.testResults[1].error, 'boom on crash');
  assert.equal(re.testResults[2].status, 'skipped');
});

test('run with student test cases: validation', async () => {
  const bad = [
    [],
    'nope',
    Array.from({ length: 11 }, () => ({ input: '' })),
    [{ input: 5 }],
    [{ input: 'x'.repeat(65537) }],
    [{ input: 'ok', expectedOutput: 7 }],
  ];
  for (const testCases of bad) {
    await assert.rejects(executeCustomCode('q1', { ...runOpts, testCases }), { statusCode: 400 });
  }
});

test('assessment run forwards student test cases', async (t) => {
  t.mock.method(Session, 'findOne', async () => ({ status: 'in_progress', expiresAt: new Date(Date.now() + 60000) }));
  t.mock.method(Assessment, 'findById', () => ({ populate: () => ({ lean: async () => ({ questionSnapshots: [{ questionId: 'q1', frozenContent: question }] }) }) }));
  const res = await assessmentService.runAssessmentQuestionSample('student1', 'a1', 'q1', { sourceCode: 'x', language: 'python', testCases: [{ input: 'hi', expectedOutput: 'hi' }] });
  assert.equal(res.mode, 'testcases');
  assert.equal(res.status, 'accepted');
});

// Even internal callers cannot turn the Run action into a protected-case oracle.
test('Run ignores sampleOnly=false and never executes explicitly protected or debugging cases', async () => {
  const q = { _id: 'q1', testCases: [
    { input: 'sample', expectedOutput: 'sample', disclosure: 'public_sample', isHidden: true },
    { input: 'PRIVATE-INPUT', expectedOutput: 'PRIVATE-EXPECTED', disclosure: 'protected', isHidden: false },
    { input: 'DEBUG-INPUT', expectedOutput: 'DEBUG-EXPECTED', disclosure: 'debugging', isHidden: false },
  ] };
  const result = await executeCustomCode('q1', { ...runOpts, questionOverride: q, sampleOnly: false });
  assert.equal(result.totalTests, 1);
  assert.equal(result.status, 'accepted');
  assert.ok(!JSON.stringify(result).includes('PRIVATE-'));
  assert.ok(!JSON.stringify(result).includes('DEBUG-'));
});
