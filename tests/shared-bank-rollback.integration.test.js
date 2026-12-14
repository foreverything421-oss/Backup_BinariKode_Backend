process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
// Deterministic fake judge (simulated execution, not Judge0).
const judgePath = require.resolve('../src/shared/services/judgeService');
require.cache[judgePath] = { id: judgePath, filename: judgePath, loaded: true, exports: {
  runBatch: async (_c, _l, inputs) => inputs.map(i => ({ status: 'accepted', stdout: `answer:${i}`, executionTimeMs: 1 })) } };
const quotaPath = require.resolve('../src/shared/services/usageMeter');
require.cache[quotaPath] = { id: quotaPath, filename: quotaPath, loaded: true, exports: { checkAndIncrementJudgeRuns: async () => {} } };
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('flag rollback keeps legacy colleges, zero-copy colleges and all shared-mode activity working', { skip: !uri }, async t => {
  await mongoose.connect(uri, { dbName: `rollback_${process.pid}_${Date.now()}`, directConnection: true });
  const { runWithTenantContext, runAsPlatform } = require('../src/shared/context/tenantContext');
  const College = require('../src/models/College'), Question = require('../src/models/Question');
  const MasterQuestion = require('../src/models/MasterQuestion'), Alias = require('../src/models/LegacyQuestionAlias');
  const Submission = require('../src/models/Submission'), SavedQuestion = require('../src/models/SavedQuestion');
  const catalog = require('../src/student/features/problem-catalog/services/catalog.service');
  const submissions = require('../src/student/features/submissions/services/submission.service');
  const solveLater = require('../src/student/features/solve-later/services/solveLater.service');
  const { computeContentHash, computeTestSuiteHash } = require('../src/shared/policies/masterQuestionIdentity');
  await Promise.all([Submission.init(), SavedQuestion.init(), Alias.init(), MasterQuestion.init()]);

  const content = { title: 'Rollback Echo', description: 'Echo the answer back with the required prefix.', difficulty: 'Easy',
    testCases: [{ input: 'a', expectedOutput: 'answer:a', disclosure: 'public_sample' }, { input: 'b', expectedOutput: 'answer:b', disclosure: 'protected' }] };
  const f = await runAsPlatform(async () => {
    const A = await College.create({ name: 'Legacy College', slug: 'rb-legacy', code: 'rb-a' });            // default questionBankMode: legacy
    const Z = await College.create({ name: 'Zero Copy College', slug: 'rb-zero', code: 'rb-z', questionBankMode: 'shared' });
    const master = await MasterQuestion.create({ ...content, masterQuestionId: 'mq_rollback-echo', slug: 'rollback-echo',
      status: 'published', publicationState: 'legacy_grandfathered', accessClass: 'public_practice' });
    const legacy = await Question.create({ ...content, collegeId: A._id, slug: 'rollback-echo', status: 'published' });
    await Alias.create({ legacyQuestionId: legacy._id, collegeId: A._id, masterQuestionId: master.masterQuestionId, masterVersion: 1,
      contentHash: computeContentHash(legacy.toObject()), testSuiteHash: computeTestSuiteHash(legacy.toObject()),
      compatibility: 'exact', verifiedAt: new Date() });
    return { A, Z, master, legacy };
  });
  assert.equal(f.A.questionBankMode, 'legacy'); assert.equal(f.Z.questionBankMode, 'shared');
  assert.equal(await runAsPlatform(async () => await Question.countDocuments({ collegeId: f.Z._id })), 0, 'zero-copy college has no tenant questions');
  const a1 = { _id: new mongoose.Types.ObjectId(), collegeId: f.A._id, role: 'student', isActive: true };
  const z1 = { _id: new mongoose.Types.ObjectId(), collegeId: f.Z._id, role: 'student', isActive: true };
  const as = (college, user, fn) => runWithTenantContext({ collegeId: college._id, slug: college.slug, college, isPlatform: false }, () => fn(user));
  const list = (college, user) => as(college, user, u => catalog.listPublishedQuestions(u, { limit: 50, collegeSettings: {} }));
  const submit = (college, user, id) => as(college, user, u => submissions.submitAndEvaluateCode(id, u, { sourceCode: 'print(1)', language: 'python' }));
  const ids = result => result.questions.map(q => String(q._id));

  process.env.ENABLE_SHARED_QUESTION_BANK = 'true';
  await t.test('shared mode: both colleges see the global question once; activity is recorded', async () => {
    assert.deepEqual(ids(await list(f.A, a1)), ['mq_rollback-echo']);
    assert.deepEqual(ids(await list(f.Z, z1)), ['mq_rollback-echo']);
    assert.equal((await submit(f.A, a1, 'mq_rollback-echo')).status, 'accepted');
    assert.equal((await submit(f.Z, z1, 'mq_rollback-echo')).status, 'accepted');
    await as(f.A, a1, u => solveLater.save(u, {}, 'mq_rollback-echo'));
    await as(f.Z, z1, u => solveLater.save(u, {}, 'mq_rollback-echo'));
  });

  delete process.env.ENABLE_SHARED_QUESTION_BANK;   // ---- ROLLBACK: flag off ----
  await t.test('rollback: legacy college is back on its own copy; zero-copy college keeps working', async () => {
    assert.deepEqual(ids(await list(f.A, a1)), [String(f.legacy._id)], 'legacy college serves its own copy');
    assert.deepEqual(ids(await list(f.Z, z1)), ['mq_rollback-echo'], 'zero-copy college must not lose its catalog');
  });
  await t.test('rollback: shared-mode submissions and bookmarks remain readable', async () => {
    const aHistory = await as(f.A, a1, u => submissions.listUserSubmissions(u._id, {}));
    assert.equal(aHistory.submissions.length, 1);
    assert.equal(aHistory.submissions[0].questionRef.masterQuestionId, 'mq_rollback-echo');
    assert.equal(aHistory.submissions[0].questionId.title, 'Rollback Echo');
    const zHistory = await as(f.Z, z1, u => submissions.listUserSubmissions(u._id, {}));
    assert.equal(zHistory.submissions.length, 1);
    assert.equal((await as(f.A, a1, u => solveLater.list(u, {}, { page: 1, limit: 10 }))).questions.length, 1);
    assert.equal((await as(f.Z, z1, u => solveLater.list(u, {}, { page: 1, limit: 10 }))).questions.length, 1);
  });
  await t.test('rollback: practice continues on both paths and nothing was deleted', async () => {
    const onLegacy = await submit(f.A, a1, String(f.legacy._id));
    assert.equal(onLegacy.status, 'accepted');
    assert.equal((await submit(f.Z, z1, 'mq_rollback-echo')).status, 'accepted');
    const rows = await runAsPlatform(async () => await Submission.find({ studentId: a1._id }).lean());
    assert.equal(rows.length, 2);
    assert.ok(rows.some(r => r.questionRef?.masterQuestionId === 'mq_rollback-echo'));
    assert.ok(rows.some(r => String(r.questionId) === String(f.legacy._id)));
    assert.equal(await runAsPlatform(async () => await MasterQuestion.countDocuments({})), 1, 'masters with live references are never deleted');
    assert.equal(await runAsPlatform(async () => await Alias.countDocuments({})), 1);
    assert.equal(await runAsPlatform(async () => await Question.countDocuments({})), 1, 'no copies were recreated for any college');
  });

  process.env.ENABLE_SHARED_QUESTION_BANK = 'true';   // ---- roll forward again ----
  await t.test('roll-forward: solved state is canonical and not double counted', async () => {
    const result = await list(f.A, a1);
    assert.equal(result.questions.length, 1);
    assert.equal(result.questions[0].userStatus, 'accepted');
    assert.equal(result.questions[0].userAttempts, 2, 'attempts on the global and the legacy copy are merged exactly once');
  });
  delete process.env.ENABLE_SHARED_QUESTION_BANK;
});
