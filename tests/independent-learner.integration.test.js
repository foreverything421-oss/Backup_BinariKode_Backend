process.env.NODE_ENV = 'test';
process.env.ENABLE_SHARED_QUESTION_BANK = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
// Deterministic fake judge: the verdict is selected by the submitted source marker. No untrusted code runs.
const judgePath = require.resolve('../src/shared/services/judgeService');
require.cache[judgePath] = { id: judgePath, filename: judgePath, loaded: true, exports: {
  runBatch: async (code, _lang, inputs) => {
    if (code.includes('INFRA')) throw new Error('judge unavailable');
    return inputs.map(input => code.includes('CE') ? { status: 'compile_error', stdout: '', compile_output: 'bad syntax' }
      : code.includes('RE') ? { status: 'runtime_error', stdout: '', stderr: 'boom' }
      : code.includes('TLE') ? { status: 'time_limit_exceeded', stdout: '' }
      : { status: 'accepted', stdout: code.includes('WA') ? 'wrong' : `answer:${input}`, executionTimeMs: 1 });
  } } };
const quotaPath = require.resolve('../src/shared/services/usageMeter');
require.cache[quotaPath] = { id: quotaPath, filename: quotaPath, loaded: true, exports: { checkAndIncrementJudgeRuns: async () => {} } };
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
const dbName = `independent_learner_${process.pid}_${Date.now()}`;
let connected = false;
before(async () => {
  if (!uri) return;
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/);
  await mongoose.connect(uri, { dbName, directConnection: true });
  connected = true;
});
after(async () => {
  if (connected) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('independent learners use the global bank without a college and cannot reach tenant content', { skip: !uri }, async () => {
  const { runAsPlatform } = require('../src/shared/context/tenantContext');
  const User = require('../src/models/User');
  const College = require('../src/models/College');
  const Question = require('../src/models/Question');
  const Submission = require('../src/models/Submission');
  const SavedQuestion = require('../src/models/SavedQuestion');
  const MasterQuestion = require('../src/models/MasterQuestion');
  const submissions = require('../src/student/features/submissions/services/submission.service');
  const saved = require('../src/student/features/solve-later/services/sharedSolveLater.service');
  await Promise.all([Submission.init(), SavedQuestion.init()]);
  const { learner, other, facultyQuestion } = await runAsPlatform(async () => {
    const learner = await User.create({ email: 'free@indep.test', passwordHash: 'x', role: 'student', fullName: 'Free',
      accountType: 'independent', subscriptionTier: 'free', isProfileComplete: true });
    const other = await User.create({ email: 'other@indep.test', passwordHash: 'x', role: 'student', fullName: 'Other',
      accountType: 'independent', subscriptionTier: 'premium', isProfileComplete: true });
    const college = await College.create({ name: 'Indep College', slug: 'indep-college', code: 'indep' });
    await MasterQuestion.create({ masterQuestionId: 'mq_indep', title: 'Independent Echo', slug: 'independent-echo',
      description: 'Echo the answer back with the provided prefix.', difficulty: 'Easy', status: 'published',
      publicationState: 'approved', accessClass: 'public_practice',
      referenceSolutions: { python: 'TOP-SECRET-SOLUTION' },
      testCases: [{ input: 'a', expectedOutput: 'answer:a', disclosure: 'public_sample' },
        { input: 'SECRET-IN', expectedOutput: 'answer:SECRET-IN', disclosure: 'protected' }] });
    const facultyQuestion = await Question.create({ collegeId: college._id, title: 'Private Faculty', status: 'published',
      description: 'Private institution content that must not leak.', difficulty: 'Easy', origin: 'faculty', createdBy: new mongoose.Types.ObjectId() });
    return { learner, other, facultyQuestion };
  });
  assert.equal(learner.collegeId ?? null, null);

  const send = (code, id = 'mq_indep', user = learner) => submissions.submitAndEvaluateCode(id, user, { sourceCode: code, language: 'python' });
  const accepted = await send('print(1)');
  assert.equal(accepted.status, 'accepted');
  assert.ok(!JSON.stringify(accepted).match(/SECRET-IN|TOP-SECRET/));
  for (const [marker, status] of [['WA', 'wrong_answer'], ['CE', 'compile_error'], ['RE', 'runtime_error'], ['TLE', 'time_limit_exceeded']]) {
    const result = await send(marker);
    assert.equal(result.status, status, marker);
    assert.ok(!JSON.stringify(result).match(/SECRET-IN|TOP-SECRET/));
  }
  await assert.rejects(send('INFRA'), /judge unavailable/);

  const rows = await runAsPlatform(async () => await Submission.find({ studentId: learner._id }).lean());
  assert.equal(rows.length, 6);
  assert.ok(rows.every(r => r.ownerType === 'independent' && !r.collegeId && r.questionRef.masterQuestionId === 'mq_indep'));
  assert.equal(rows.filter(r => r.status === 'internal_error').length, 1);
  assert.equal(rows[0].questionRef.version, 1);
  assert.ok(rows[0].questionRef.testSuiteHash !== undefined);

  // Tenant content is invisible and unreachable.
  await assert.rejects(send('print(1)', String(facultyQuestion._id)), /not found|only submit/i);
  await assert.rejects(submissions.submitAndEvaluateCode('mq_indep', learner, { sourceCode: 'x', language: 'python',
    questionOverride: { _id: facultyQuestion._id, testCases: [] } }), /Independent learners/);

  // Bookmarks persist without a college, are idempotent and user-scoped.
  await saved.save(learner, {}, 'mq_indep');
  await saved.save(learner, {}, 'mq_indep');
  await Promise.all([saved.save(other, {}, 'mq_indep'), saved.save(other, {}, 'mq_indep').catch(() => {})]);
  assert.equal(await runAsPlatform(async () => await SavedQuestion.countDocuments({ studentId: learner._id })), 1);
  assert.equal(await runAsPlatform(async () => await SavedQuestion.countDocuments({ studentId: other._id })), 1);
  assert.deepEqual((await saved.status(learner, {}, ['mq_indep'])).savedQuestionIds, ['mq_indep']);
  assert.equal((await saved.list(learner, {}, { page: 1, limit: 10 })).questions.length, 1);
  await saved.remove(learner, 'mq_indep');
  assert.equal((await saved.list(other, {}, { page: 1, limit: 10 })).questions.length, 1);

  // A college-less record can never be fabricated for non-global content.
  await assert.rejects(runAsPlatform(async () => await Submission.create({ ownerType: 'independent', studentId: learner._id,
    questionId: facultyQuestion._id, sourceCode: 'x', language: 'python' })), /Independent learners/);
});
