process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const College = require('../src/models/College');
const User = require('../src/models/User');
const MasterQuestion = require('../src/models/MasterQuestion');
const Question = require('../src/models/Question');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const QuestionVersionSnapshot = require('../src/models/QuestionVersionSnapshot');
const StudentLearningState = require('../src/student/features/learning/models/StudentLearningState');
const DailyPracticePlan = require('../src/student/features/learning/models/DailyPracticePlan');
const RevisionSchedule = require('../src/student/features/learning/models/RevisionSchedule');
const { LearningProcessedEvent } = require('../src/student/features/learning/models/StudentSkillProfile');
const { runAsPlatform, runWithTenantContext } = require('../src/shared/context/tenantContext');
const { syncInstitutions } = require('../src/platform/services/institutionSync.service');
const { runMasterImport, rollbackImportRun } = require('../src/scripts/question-manager/pipeline/masterImportPipeline');
const { ensurePendingState, saveOnboardingChoice } = require('../src/student/features/learning/services/learningState.service');
const {
  getStudentLearningDashboard,
  generatePersonalizedSheet,
  generateOrGetDailyPlan,
  processVerifiedSubmissionEvidence,
} = require('../src/student/features/learning/services/learningPipeline.service');
const {
  startLearningAssessment,
  getActiveAttempt,
  autosaveLearningAssessment,
  finalizeLearningAssessment,
} = require('../src/student/features/learning-assessments/services/learningAssessment.service');
const { foundationSpecs } = require('../src/scripts/question-manager/batches/foundationCoreBatch.v1');
const { diagnosticMcqs } = require('../src/scripts/question-manager/batches/diagnosticMcqs.v1');
const { computeContentHash, computeTestSuiteHash } = require('../src/shared/policies/masterQuestionIdentity');
const cacheService = require('../src/shared/services/cacheService');

const uri = process.env.SEC_RECOVERY_TEST_MONGODB_URI;
const dbName = `learning_sec_rec_${process.pid}_${Date.now()}`;
let connected = false;

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) {
    throw new Error('Only isolated local MongoDB allowed.');
  }
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([
    College.init(), User.init(), MasterQuestion.init(), Question.init(),
    QuestionValidationRecord.init(), QuestionVersionSnapshot.init(),
    StudentLearningState.init(), DailyPracticePlan.init(), RevisionSchedule.init(),
    LearningProcessedEvent.init(),
  ]);
});

after(async () => {
  await Promise.race([
    require('../src/shared/services/judgeQueue').closeJudgeQueue(true).catch(() => {}),
    new Promise(r => setTimeout(r, 200)),
  ]);
  if (connected) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('security, cache tenant isolation, secret test/MCQ stripping, concurrency races, and backup/rollback recovery', { skip: !uri }, async () => {
  const reviewerId = new mongoose.Types.ObjectId();
  const collegeA = await College.create({ name: 'Alpha Tech', slug: 'alpha-tech', code: 'ALP01', questionBankMode: 'shared' });
  const collegeB = await College.create({ name: 'Beta Univ', slug: 'beta-univ', code: 'BET01', questionBankMode: 'shared' });

  const [studentA, studentB] = await Promise.all([
    User.create({
      collegeId: collegeA._id, email: 'stu.a@alpha.edu', passwordHash: 'h', fullName: 'Student A',
      role: 'student', isEmailVerified: true, rollNumber: 'A01', passingYear: 2027, section: 'A', isProfileComplete: true,
    }),
    User.create({
      collegeId: collegeB._id, email: 'stu.b@beta.edu', passwordHash: 'h', fullName: 'Student B',
      role: 'student', isEmailVerified: true, rollNumber: 'B01', passingYear: 2027, section: 'A', isProfileComplete: true,
    }),
  ]);

  await runAsPlatform(async () => {
    await MasterQuestion.insertMany(diagnosticMcqs.slice(0, 6));
    const sampleMasters = foundationSpecs.slice(0, 4).map((s, idx) => ({
      ...s,
      status: 'published',
      publicationState: 'approved',
      isAssessmentOnly: idx >= 2,
      accessClass: idx >= 2 ? 'reserved_assessment' : 'public_practice',
      learning: {
        ...s.learning,
        pool: idx >= 2 ? 'reserved_assessment' : 'public_practice',
        usage: idx >= 2 ? ['diagnostic-assessment', 'foundation-assessment'] : ['foundation-learning'],
        reviewStatus: 'reviewed',
      },
      provenance: { ...s.provenance, reviewStatus: 'reviewed', reviewedBy: reviewerId, reviewedAt: new Date() },
    }));
    await MasterQuestion.insertMany(sampleMasters);
    for (const mq of sampleMasters) {
      await QuestionValidationRecord.insertMany(['java', 'cpp', 'c', 'python'].map(language => ({
        masterQuestionId: mq.masterQuestionId,
        questionVersion: 1,
        contentHash: computeContentHash(mq),
        testSuiteHash: computeTestSuiteHash(mq),
        language,
        timeLimitMs: 5000,
        memoryLimitKb: 262144,
        environment: 'local_sandbox',
        validationStatus: 'locally_execution_validated',
        starterCodeValidation: { compiles: true, status: 'accepted' },
        publicTestSummary: { total: 2, passed: 2, failedCount: 0 },
        protectedTestSummary: { total: 10, passed: 10, failedCount: 0 },
        incorrectSolutionRejection: { testedCount: 2, rejectedCount: 2 },
        independentVerification: { method: 'mathematical', passed: true, casesChecked: 12 },
      })));
    }
  });

  // Copy-sync is retired: both colleges are in shared mode and receive zero tenant copies.
  await syncInstitutions({ mode: 'apply', collegeIds: [collegeA._id, collegeB._id], actorId: reviewerId });

  // 1. Tenant isolation & cache isolation + active assessment confidentiality
  await runWithTenantContext({ collegeId: collegeA._id, college: collegeA }, async () => {
    const stA = await ensurePendingState(studentA);
    await saveOnboardingChoice(studentA, {
      selectedLevel: 'beginner',
      preferredLanguage: 'python',
      programmingExperience: 'none',
      dailyStudyMinutes: 30,
      timezone: 'Asia/Kolkata',
      expectedVersion: stA.stateVersion,
    });
    const attempt = await startLearningAssessment(studentA, { assessmentType: 'diagnostic', targetLevel: 'beginner' });
    // Protected test cases & MCQ answers must NEVER leak on active attempt
    for (const m of attempt.mcqItems) {
      assert.equal('correctOptionIds' in m, false);
      assert.equal('explanation' in m, false);
    }
    for (const c of attempt.codingItems) {
      assert.ok(Array.isArray(c.publicSampleCases) && c.publicSampleCases.length >= 1);
      assert.equal('testCases' in c, false);
    }

    // Disconnection recovery: autosave -> re-fetch active -> preserves answers and server deadline
    const firstMcq = attempt.mcqItems[0];
    await autosaveLearningAssessment(studentA, attempt._id, {
      mcqAnswers: [{ itemId: firstMcq.itemId, selectedOptionIds: ['A'] }],
      codeDrafts: attempt.codingItems.length ? [{ itemId: attempt.codingItems[0].itemId, language: 'python', sourceCode: 'print(1)' }] : [],
    });
    const resumed = await getActiveAttempt(studentA);
    assert.equal(String(resumed._id), String(attempt._id));
    assert.equal(resumed.mcqAnswers[0].selectedOptionIds[0], 'A');
    assert.equal(new Date(resumed.expiresAt).getTime(), new Date(attempt.expiresAt).getTime());

    // Concurrent finalize calls acquire distributed lock safely (1 completes, peer either returns 409 lock or idempotent completed)
    const finResults = await Promise.allSettled([
      finalizeLearningAssessment(studentA, attempt._id, { reason: 'submitted' }),
      finalizeLearningAssessment(studentA, attempt._id, { reason: 'submitted' }),
    ]);
    const okFin = finResults.filter(r => r.status === 'fulfilled');
    const lockRejects = finResults.filter(r => r.status === 'rejected');
    assert.ok(okFin.length >= 1);
    for (const r of okFin) assert.equal(r.value.status, 'completed');
    for (const r of lockRejects) assert.equal(r.reason.statusCode, 409);

    // Warm tenant A dashboard and verify rollout flag default false
    const dashA = await getStudentLearningDashboard(studentA);
    assert.equal(dashA.rolloutEnabled, false);
    assert.ok(dashA.roadmaps.length >= 1 && dashA.roadmaps[0].assignments.length >= 1);
  });

  // Tenant B student cannot see Tenant A's cached or DB dashboard/roadmap
  await runWithTenantContext({ collegeId: collegeB._id, college: collegeB }, async () => {
    await ensurePendingState(studentB);
    const dashB = await getStudentLearningDashboard(studentB);
    assert.equal(dashB.state.onboardingStatus, 'pending');
    assert.equal(dashB.roadmaps.length, 0);

    // Concurrent optimistic lock test on onboarding choice
    const stB = await StudentLearningState.findOne({ studentId: studentB._id });
    const [ok, conflicted] = await Promise.allSettled([
      saveOnboardingChoice(studentB, {
        selectedLevel: 'beginner', preferredLanguage: 'python', programmingExperience: 'none',
        dailyStudyMinutes: 30, timezone: 'Asia/Kolkata', expectedVersion: stB.stateVersion,
      }),
      saveOnboardingChoice(studentB, {
        selectedLevel: 'intermediate', preferredLanguage: 'python', programmingExperience: 'some',
        dailyStudyMinutes: 30, timezone: 'Asia/Kolkata', expectedVersion: stB.stateVersion,
      }),
    ]);
    const fulfilled = [ok, conflicted].filter(r => r.status === 'fulfilled');
    const rejected = [ok, conflicted].filter(r => r.status === 'rejected');
    assert.equal(fulfilled.length, 1);
    assert.equal(rejected.length, 1);
    assert.equal(rejected[0].reason.statusCode, 409);

    // Concurrent daily plan creation creates exactly 1 document
    const sheetB = await generatePersonalizedSheet(studentB, fulfilled[0].value, { level: 'beginner', stage: 'foundation' });
    await Promise.all([
      generateOrGetDailyPlan(studentB),
      generateOrGetDailyPlan(studentB),
      generateOrGetDailyPlan(studentB),
    ]);
    assert.equal(await DailyPracticePlan.countDocuments({ collegeId: collegeB._id, studentId: studentB._id }), 1);

    // Idempotent duplicate submission evidence race creates exactly 1 event & 1 revision
    const dupSubId = new mongoose.Types.ObjectId();
    await Promise.all([
      processVerifiedSubmissionEvidence({ collegeId: collegeB._id, studentId: studentB._id, questionId: sheetB.assignments[0].questionId, submissionId: dupSubId, status: 'accepted', activeTimeSeconds: 60 }),
      processVerifiedSubmissionEvidence({ collegeId: collegeB._id, studentId: studentB._id, questionId: sheetB.assignments[0].questionId, submissionId: dupSubId, status: 'accepted', activeTimeSeconds: 60 }),
    ]);
    assert.equal(await LearningProcessedEvent.countDocuments({ collegeId: collegeB._id, studentId: studentB._id, eventKey: String(dupSubId) }), 1);
    assert.equal(await RevisionSchedule.countDocuments({ collegeId: collegeB._id, studentId: studentB._id }), 1);

    // Infrastructure fallback: dashboard & sheet work even when Redis cache misses / is bypassed
    await cacheService.del(`cache:learning:summary:${collegeB._id}:${studentB._id}`);
    const uncachedDash = await getStudentLearningDashboard(studentB);
    assert.ok(uncachedDash.roadmaps.length >= 1 && uncachedDash.roadmaps[0].assignments.length >= 1);
  });

  // 2. Rollback & backup snapshot verification on MasterQuestion
  await runAsPlatform(async () => {
    const baseSpec = {
      ...foundationSpecs[8],
      masterQuestionId: 'mq_rollback_probe',
      slug: 'foundation-rollback-probe',
      title: 'Rollback Probe V1',
    };
    const v1Run = await runMasterImport([baseSpec], { mode: 'apply', sourceName: 'probe-v1', runValidation: false });
    assert.equal(v1Run.created, 1);

    const v2Run = await runMasterImport([{ ...baseSpec, title: 'Rollback Probe V2 Updated', description: 'Updated v2 description for rollback test probe.' }], {
      mode: 'apply', sourceName: 'probe-v2', runValidation: false,
    });
    assert.equal(v2Run.updated, 1);
    const updatedDoc = await MasterQuestion.findOne({ masterQuestionId: 'mq_rollback_probe' }).lean();
    assert.equal(updatedDoc.version, 2);
    assert.equal(updatedDoc.title, 'Rollback Probe V2 Updated');

    const rb = await rollbackImportRun(v2Run.runId);
    assert.equal(rb.restored, 1);
    const rolledBack = await MasterQuestion.findOne({ masterQuestionId: 'mq_rollback_probe' }).lean();
    assert.equal(rolledBack.version, 1);
    assert.equal(rolledBack.title, 'Rollback Probe V1');
  });
});
