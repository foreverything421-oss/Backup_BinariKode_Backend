process.env.NODE_ENV = 'test';
process.env.ENABLE_SHARED_QUESTION_BANK = 'true';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
// Deterministic fake judge (simulated execution, not Judge0).
const judgePath = require.resolve('../src/shared/services/judgeService');
require.cache[judgePath] = { id: judgePath, filename: judgePath, loaded: true, exports: {
  runBatch: async (_c, _l, inputs, ..._r) => inputs.map(i => ({ status: 'accepted', stdout: globalThis.__expected?.get(i) ?? '', executionTimeMs: 1 })) } };
const quotaPath = require.resolve('../src/shared/services/usageMeter');
require.cache[quotaPath] = { id: quotaPath, filename: quotaPath, loaded: true, exports: { checkAndIncrementJudgeRuns: async () => {} } };
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

// Structured learning must work from ONE global master in a college that owns zero question copies.
test('learning roadmap, evidence and daily plan work from global master references', { skip: !uri }, async () => {
  await mongoose.connect(uri, { dbName: `learning_shared_${process.pid}_${Date.now()}`, directConnection: true });
  const { runWithTenantContext, runAsPlatform } = require('../src/shared/context/tenantContext');
  const MasterQuestion = require('../src/models/MasterQuestion'), Question = require('../src/models/Question');
  const College = require('../src/models/College'), QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
  const RevisionSchedule = require('../src/student/features/learning/models/RevisionSchedule');
  const StudentRoadmap = require('../src/student/features/learning/models/StudentRoadmap');
  const { StudentSkillProfile, LearningProcessedEvent } = require('../src/student/features/learning/models/StudentSkillProfile');
  const { ensurePendingState, saveOnboardingChoice } = require('../src/student/features/learning/services/learningState.service');
  const { generatePersonalizedSheet, generateOrGetDailyPlan, processVerifiedSubmissionEvidence } =
    require('../src/student/features/learning/services/learningPipeline.service');
  const submissions = require('../src/student/features/submissions/services/submission.service');
  const { drafts } = require('../src/scripts/question-manager/drafts/foundationBatch.v1');
  const reviewerId = new mongoose.Types.ObjectId();
  const draft = { ...drafts[0], status: 'published', learning: { ...drafts[0].learning, reviewStatus: 'reviewed' },
    provenance: { source: 'original_binarikode', license: 'internal_original', evidenceReference: 'review:shared-learning',
      reviewStatus: 'reviewed', reviewedBy: reviewerId, reviewedAt: new Date() } };
  const college = await runAsPlatform(async () => await College.create({ name: 'Zero Copy Learning', slug: 'zero-learning', code: 'zl', questionBankMode: 'shared' }));
  const master = await runAsPlatform(async () => await MasterQuestion.create({ ...draft, masterQuestionId: 'mq_learning-shared', slug: 'learning-shared',
    publicationState: 'approved', accessClass: 'public_practice', sourceType: 'master_curated' }));
  await runAsPlatform(async () => await QuestionValidationRecord.insertMany(['java', 'cpp', 'c', 'python'].map(language => ({
    masterQuestionId: master.masterQuestionId, questionVersion: 1, contentHash: master.contentHash, testSuiteHash: master.testSuiteHash, language,
    timeLimitMs: master.timeLimitMs, memoryLimitKb: master.memoryLimitKb, environment: 'local_sandbox', validationStatus: 'locally_execution_validated',
    publicTestSummary: { total: 2, passed: 2, failedCount: 0 }, protectedTestSummary: { total: 10, passed: 10, failedCount: 0 },
    starterCodeValidation: { compiles: true, status: 'accepted' }, incorrectSolutionRejection: { testedCount: 2, rejectedCount: 2 } }))));
  globalThis.__expected = new Map(master.testCases.map(tc => [tc.input, tc.expectedOutput]));
  assert.equal(await runAsPlatform(async () => await Question.countDocuments({ collegeId: college._id })), 0);

  const student = { _id: new mongoose.Types.ObjectId(), collegeId: college._id, role: 'student', isActive: true };
  await runWithTenantContext({ collegeId: college._id, slug: college.slug, college, isPlatform: false }, async () => {
    await ensurePendingState(student);
    const state = await saveOnboardingChoice(student, { selectedLevel: 'beginner', preferredLanguage: 'python', programmingExperience: 'none',
      dailyStudyMinutes: 30, timezone: 'Asia/Kolkata', expectedVersion: 1 });
    state.currentLevel = 'beginner'; state.learningStage = 'foundation'; await state.save();

    const roadmap = await generatePersonalizedSheet(student, state, { level: 'beginner', stage: 'foundation' });
    assert.equal(roadmap.assignments.length, 1, 'global master is selected for a college with zero copies');
    assert.equal(roadmap.assignments[0].masterQuestionId, master.masterQuestionId);
    assert.equal((await generateOrGetDailyPlan(student)).tasks.length, 1);

    // A real practice submission on the GLOBAL question feeds learning evidence.
    const result = await submissions.submitAndEvaluateCode('mq_learning-shared', student, { sourceCode: 'x', language: 'python' });
    assert.equal(result.status, 'accepted');
    let processed = 0;
    for (let i = 0; i < 40 && !processed; i++) {   // evidence is processed asynchronously after the response
      processed = await runAsPlatform(async () => await LearningProcessedEvent.countDocuments({ studentId: student._id }));
      if (!processed) await new Promise(r => setTimeout(r, 50));
    }
    assert.equal(processed, 1, 'accepted global submission produced exactly one evidence record');
    // The event row is written before the downstream effects; wait for them all (asynchronous pipeline), then assert strictly below.
    for (let i = 0; i < 100; i++) {
      const [rev, road] = await Promise.all([
        runAsPlatform(async () => await RevisionSchedule.countDocuments({ studentId: student._id })),
        runAsPlatform(async () => await StudentRoadmap.findOne({ studentId: student._id }).lean())]);
      if (rev && road?.assignments?.[0]?.status === 'completed') break;
      await new Promise(r => setTimeout(r, 50));
    }
    // Replaying the same verified submission is deduplicated; nothing is double counted.
    const replay = await processVerifiedSubmissionEvidence({ collegeId: college._id, studentId: student._id,
      questionId: master._id, submissionId: result.submissionId, status: 'accepted' });
    assert.equal(replay.deduplicated, true);
    assert.equal(await runAsPlatform(async () => await LearningProcessedEvent.countDocuments({ studentId: student._id })), 1);
    assert.equal(await runAsPlatform(async () => await RevisionSchedule.countDocuments({ studentId: student._id })), 1);
    const after = await runAsPlatform(async () => await StudentRoadmap.findOne({ studentId: student._id }).lean());
    assert.equal(after.assignments[0].status, 'completed');
    assert.equal((await generateOrGetDailyPlan(student, { forceRegenerate: true })).tasks[0].status, 'completed');
    assert.ok(await runAsPlatform(async () => await StudentSkillProfile.countDocuments({ studentId: student._id })) >= 1);
  });
});
