process.env.NODE_ENV = 'test';
const { test, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

// Fake judge: stdout echoes stdin unless the input is listed in `outputs` / `statuses`
const judgePath = require.resolve('../src/shared/services/judgeService');
const outputs = {};
const statuses = {};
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
    return out;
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
    { input: 'd', expectedOutput: 'SECRET-D', isHidden: true }, // fails (stdout "d")
    { input: 'e', expectedOutput: 'SECRET-E', isHidden: true }, // fails too, must stay sanitized
  ],
};
const user = { _id: 'student1', role: 'student' };

beforeEach((t) => {
  for (const k of Object.keys(outputs)) delete outputs[k];
  for (const k of Object.keys(statuses)) delete statuses[k];
  t.mock.method(Submission, 'create', async (doc) => ({ ...doc, _id: 'sub1', createdAt: new Date(), save: async () => {} }));
  t.mock.method(cacheService, 'delPattern', async () => {});
  t.mock.method(cacheService, 'del', async () => {});
});

test('reveal on: the first failing hidden case is shown, later hidden failures stay sanitized', async () => {
  const res = await submitAndEvaluateCode('q1', user, { sourceCode: 'x', language: 'python', revealHidden: true, questionOverride: question });
  assert.equal(res.status, 'wrong_answer');
  assert.equal(res.passedTests, 3);
  assert.equal(res.totalTests, 5);
  assert.equal(res.firstFailedTest.testCaseIndex, 4);
  assert.equal(res.firstFailedTest.isHidden, true);
  assert.equal(res.firstFailedTest.input, 'd');
  assert.equal(res.firstFailedTest.expectedOutput, 'SECRET-D');
  assert.equal(res.firstFailedTest.actualOutput, 'd');
  assert.equal(res.firstFailedTest.truncated, false);
  assert.deepEqual(res.testResults[3], res.firstFailedTest);
  const fifth = res.testResults.find((t) => t.testCaseIndex === 5);
  assert.equal(fifth.input, undefined);
  assert.ok(!JSON.stringify(res).includes('SECRET-E'));
});

test('revealHidden defaults to true without questionOverride and false with it', async () => {
  const Question = require('../src/models/Question');
  const restore = Question.findById;
  Question.findById = async () => ({ ...question, status: 'published', collegeId: null, visibilityScope: 'global' });
  try {
    const practice = await submitAndEvaluateCode('q1', { ...user, role: 'teacher' }, { sourceCode: 'x', language: 'python' });
    assert.equal(practice.firstFailedTest.expectedOutput, 'SECRET-D');
  } finally {
    Question.findById = restore;
  }
  const exam = await submitAndEvaluateCode('q1', user, { sourceCode: 'x', language: 'python', questionOverride: question });
  assert.equal(exam.firstFailedTest.testCaseIndex, 4);
  assert.equal(exam.firstFailedTest.input, undefined);
  assert.ok(!JSON.stringify(exam).includes('SECRET'));
});

test('a failing visible case is always revealed, even when hidden reveal is off', async () => {
  outputs.a = 'wrong';
  const res = await submitAndEvaluateCode('q1', user, { sourceCode: 'x', language: 'python', questionOverride: question, revealHidden: false });
  assert.equal(res.firstFailedTest.testCaseIndex, 1);
  assert.equal(res.firstFailedTest.input, 'a');
  assert.equal(res.firstFailedTest.actualOutput, 'wrong');
  assert.ok(!JSON.stringify(res).includes('SECRET'));
});

test('hidden runtime error: real stderr only when revealed', async () => {
  statuses.b = 'runtime_error';
  const hiddenOff = await submitAndEvaluateCode('q1', user, { sourceCode: 'x', language: 'python', questionOverride: question });
  assert.equal(hiddenOff.firstFailedTest.error, 'Runtime Error on a hidden test case');
  assert.ok(!JSON.stringify(hiddenOff).includes('boom on b'));
  const hiddenOn = await submitAndEvaluateCode('q1', user, { sourceCode: 'x', language: 'python', questionOverride: question, revealHidden: true });
  assert.equal(hiddenOn.firstFailedTest.error, 'boom on b');
  assert.equal(hiddenOn.firstFailedTest.input, 'b');
});

test('huge revealed values are truncated and flagged', async () => {
  const big = 'x'.repeat(70000);
  const q = { _id: 'q2', testCases: [{ input: big, expectedOutput: 'nope', isHidden: true }] };
  const res = await submitAndEvaluateCode('q2', user, { sourceCode: 'x', language: 'python', questionOverride: q, revealHidden: true });
  assert.equal(res.firstFailedTest.truncated, true);
  assert.equal(Buffer.byteLength(res.firstFailedTest.input), 65536);
});

test('all passing: no firstFailedTest', async () => {
  const q = { _id: 'q3', testCases: [{ input: 'z', expectedOutput: 'z', isHidden: true }] };
  const res = await submitAndEvaluateCode('q3', user, { sourceCode: 'x', language: 'python', questionOverride: q, revealHidden: true });
  assert.equal(res.status, 'accepted');
  assert.equal(res.firstFailedTest, null);
});

test('assessment submit passes the teacher setting through', async (t) => {
  for (const reveal of [false, true]) {
    const session = { status: 'in_progress', expiresAt: new Date(Date.now() + 60000), drafts: [], submissions: [], save: async () => {} };
    t.mock.method(Session, 'updateOne', async () => ({ matchedCount: 1 }));
    t.mock.method(Session, 'findOne', async () => session);
    t.mock.method(Assessment, 'findById', () => ({ populate: () => ({ lean: async () => ({
      revealFailedTestCase: reveal,
      questionSnapshots: [{ questionId: 'q1', points: 100, frozenContent: question }],
    }) }) }));
    const res = await assessmentService.submitAssessmentQuestionCode('student1', 'a1', 'q1', user, { sourceCode: 'x', language: 'python' });
    assert.equal(res.score, 60);
    assert.equal(res.firstFailedTest.testCaseIndex, 4);
    assert.equal(res.firstFailedTest.expectedOutput, reveal ? 'SECRET-D' : undefined);
    t.mock.restoreAll();
    t.mock.method(Submission, 'create', async (doc) => ({ ...doc, _id: 'sub1', createdAt: new Date(), save: async () => {} }));
    t.mock.method(cacheService, 'delPattern', async () => {});
    t.mock.method(cacheService, 'del', async () => {});
  }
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
