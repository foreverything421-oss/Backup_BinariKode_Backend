process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const judgePath = require.resolve('../src/shared/services/judgeService');
// Real persistence/tenant policies, deterministic fake judge; no untrusted programs are executed.
let correct = false;
require.cache[judgePath] = { id: judgePath, filename: judgePath, loaded: true, exports: {
  runBatch: async (_code, _language, inputs) => inputs.map(input => ({
    status: 'accepted', stdout: correct ? `answer:${input}` : input, executionTimeMs: 1,
  })),
} };
const quotaPath = require.resolve('../src/shared/services/usageMeter');
require.cache[quotaPath] = { id: quotaPath, filename: quotaPath, loaded: true, exports: { checkAndIncrementJudgeRuns: async () => {} } };
const { runWithTenantContext } = require('../src/shared/context/tenantContext');
const Question = require('../src/models/Question');
const Submission = require('../src/models/Submission');
const service = require('../src/student/features/submissions/services/submission.service');
const catalog = require('../src/student/features/problem-catalog/services/catalog.service');
const uri = process.env.PRACTICE_TEST_MONGODB_URI;
const dbName = `practice_disclosure_test_${process.pid}_${Date.now()}`;
const collegeId = new mongoose.Types.ObjectId();
const user = { _id: new mongoose.Types.ObjectId(), collegeId, role: 'student' };
const tenant = callback => runWithTenantContext({ collegeId }, callback);
let connected = false;
before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Use an isolated local MongoDB URI without a database name.');
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
});
after(async () => {
  if (connected) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  require('../src/shared/config/redis').redis.disconnect();
});

test('disclosure, assistance and access survive real MongoDB persistence', { skip: !uri }, async t => {
  let question;
  await t.test('create compatible sample, debugging and protected cases', () => tenant(async () => {
    question = await Question.create({ title: 'Disclosure fixture', description: 'Return the specified answer.', difficulty: 'Easy', status: 'published',
      testCases: [
        { input: 'sample', expectedOutput: 'answer:sample', disclosure: 'public_sample' },
        { input: 'debug', expectedOutput: 'answer:debug', disclosure: 'debugging' },
        { input: 'SECRET-PROTECTED', expectedOutput: 'answer:SECRET-PROTECTED', disclosure: 'protected' },
      ] });
    const detail = await catalog.getPublishedQuestionDetail(String(question._id), user);
    assert.equal(detail.question.testCases.length, 1);
    assert.ok(!JSON.stringify(detail).includes('SECRET-PROTECTED'));
  }));
  await t.test('debugging exposure is persisted before returning feedback', () => tenant(async () => {
    // Remove the sample for this submission so debugging is the first revealable failure.
    question.testCases = question.testCases.filter(tc => tc.disclosure !== 'public_sample');
    await question.save();
    const result = await service.submitAndEvaluateCode(question._id, user, { sourceCode: 'fixture', language: 'python' });
    assert.equal(result.firstFailedTest.input, 'debug');
    assert.ok(!JSON.stringify(result).includes('SECRET-PROTECTED'));
    const saved = await Submission.findById(result.submissionId);
    assert.equal(saved.debuggingFeedbackExposed, true);
    assert.equal(saved.assistedDebugging, true);
  }));
  await t.test('later accepted submission retains assistance without exposing hidden output', () => tenant(async () => {
    correct = true;
    const result = await service.submitAndEvaluateCode(question._id, user, { sourceCode: 'correct fixture', language: 'python' });
    assert.equal(result.status, 'accepted');
    assert.equal(result.assistedDebugging, true);
    const saved = await Submission.findById(result.submissionId);
    assert.equal(saved.debuggingFeedbackExposed, false);
    assert.equal(saved.assistedDebugging, true);
    assert.ok(!JSON.stringify(result).includes('SECRET-PROTECTED'));
  }));
  await t.test('private question denies practice while owned historical submissions remain accessible', () => tenant(async () => {
    question.visibility.scope = 'private';
    await question.save();
    await assert.rejects(catalog.getPublishedQuestionDetail(String(question._id), user), { statusCode: 404 });
    await assert.rejects(service.submitAndEvaluateCode(question._id, user, { sourceCode: 'fixture' }), { statusCode: 403 });
    const history = await service.listQuestionSubmissionsForUser(question._id, user._id);
    assert.equal(history.submissions.length, 2);
    await assert.rejects(service.getSubmissionDetail(history.submissions[0]._id, { ...user, _id: new mongoose.Types.ObjectId() }), { statusCode: 403 });
  }));
  await t.test('tenant context prevents foreign question and submission reads', () => runWithTenantContext({ collegeId: new mongoose.Types.ObjectId() }, async () => {
    await assert.rejects(catalog.getPublishedQuestionDetail(String(question._id), user), { statusCode: 404 });
    const history = await service.listQuestionSubmissionsForUser(question._id, user._id);
    assert.equal(history.submissions.length, 0);
  }));
});
