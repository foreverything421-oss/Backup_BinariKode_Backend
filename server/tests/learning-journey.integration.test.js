process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Question = require('../src/models/Question');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const StudentLearningState = require('../src/student/features/learning/models/StudentLearningState');
const StudentRoadmap = require('../src/student/features/learning/models/StudentRoadmap');
const RevisionSchedule = require('../src/student/features/learning/models/RevisionSchedule');
const { StudentSkillProfile, LearningProcessedEvent } = require('../src/student/features/learning/models/StudentSkillProfile');
const DailyPracticePlan = require('../src/student/features/learning/models/DailyPracticePlan');
const { runWithTenantContext } = require('../src/shared/context/tenantContext');
const {
  computeContentHash,
  computeTestSuiteHash,
} = require('../src/shared/policies/masterQuestionIdentity');
const { ensurePendingState, saveOnboardingChoice } = require('../src/student/features/learning/services/learningState.service');
const {
  generatePersonalizedSheet,
  processVerifiedSubmissionEvidence,
  generateOrGetDailyPlan,
  promoteStudentOnAssessmentPass,
} = require('../src/student/features/learning/services/learningPipeline.service');
const { drafts: foundationDrafts } = require('../src/scripts/question-manager/drafts/foundationBatch.v1');

const uri = process.env.JOURNEY_TEST_MONGODB_URI;
const dbName = `learning_journey_test_${process.pid}_${Date.now()}`;
let connected = false;

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) {
    throw new Error('Only an isolated local MongoDB server is permitted.');
  }
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([
    Question.init(),
    QuestionValidationRecord.init(),
    StudentLearningState.init(),
    StudentRoadmap.init(),
    RevisionSchedule.init(),
    StudentSkillProfile.init(),
    LearningProcessedEvent.init(),
    DailyPracticePlan.init(),
  ]);
});

after(async () => {
  if (connected) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('end-to-end foundation sheet, idempotent evidence, daily plan, and atomic promotion', { skip: !uri }, async () => {
  const collegeA = new mongoose.Types.ObjectId();
  const collegeB = new mongoose.Types.ObjectId();
  const reviewerId = new mongoose.Types.ObjectId();
  const student = { _id: new mongoose.Types.ObjectId(), collegeId: collegeA, role: 'student' };

  const draft = {
    ...foundationDrafts[0],
    status: 'published',
    isAssessmentOnly: false,
    visibility: { scope: 'college', departmentIds: [] },
    learning: { ...foundationDrafts[0].learning, reviewStatus: 'reviewed' },
    provenance: {
      source: 'original_binarikode',
      license: 'internal_original',
      evidenceReference: 'review:journey-1',
      reviewStatus: 'reviewed',
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    },
  };
  const contentHash = computeContentHash(draft);
  const testSuiteHash = computeTestSuiteHash(draft);

  // Create validated Question in College A and a second unrelated Question in College B
  const qA = await runWithTenantContext({ collegeId: collegeA }, () =>
    Question.create({
      ...draft,
      collegeId: collegeA,
      master: {
        masterQuestionId: 'mq_foundation-swap-two-signed-integers',
        masterQuestionVersion: 1,
        contentHash,
        testSuiteHash,
        sourceType: 'master_generated',
        lastSyncedVersion: 1,
        institutionOverrideStatus: 'synced',
      },
    })
  );
  await runWithTenantContext({ collegeId: collegeB }, () =>
    Question.create({
      ...draft,
      collegeId: collegeB,
      slug: 'other-college-swap',
      master: {
        masterQuestionId: 'mq_other-swap',
        masterQuestionVersion: 1,
        contentHash,
        testSuiteHash,
        sourceType: 'master_generated',
        lastSyncedVersion: 1,
        institutionOverrideStatus: 'synced',
      },
    })
  );

  await QuestionValidationRecord.insertMany(
    ['java', 'cpp', 'c', 'python'].map(language => ({
      masterQuestionId: 'mq_foundation-swap-two-signed-integers',
      questionVersion: 1,
      contentHash,
      testSuiteHash,
      language,
      timeLimitMs: draft.timeLimitMs,
      memoryLimitKb: draft.memoryLimitKb,
      environment: 'local_sandbox',
      validationStatus: 'locally_execution_validated',
      publicTestSummary: { total: 2, passed: 2, failedCount: 0 },
      protectedTestSummary: { total: 10, passed: 10, failedCount: 0 },
      starterCodeValidation: { compiles: true, status: 'accepted' },
      incorrectSolutionRejection: { testedCount: 2, rejectedCount: 2 },
    }))
  );

  await runWithTenantContext({ collegeId: collegeA }, async () => {
    await ensurePendingState(student);
    const savedState = await saveOnboardingChoice(student, {
      selectedLevel: 'beginner',
      preferredLanguage: 'python',
      programmingExperience: 'none',
      dailyStudyMinutes: 30,
      timezone: 'Asia/Kolkata',
      expectedVersion: 1,
    });
    savedState.currentLevel = 'beginner';
    savedState.learningStage = 'foundation';
    await savedState.save();

    // 1. Personalized Foundation sheet only includes College A questions matching publication gate
    const roadmap = await generatePersonalizedSheet(student, savedState, { level: 'beginner', stage: 'foundation' });
    assert.equal(roadmap.curriculumId, 'foundation-v1');
    assert.equal(roadmap.assignments.length, 1);
    assert.equal(String(roadmap.assignments[0].questionId), String(qA._id));

    // 2. Daily plan bounded by 30 mins and unique per local date
    const plan = await generateOrGetDailyPlan(student);
    assert.equal(plan.tasks.length, 1);
    assert.equal(plan.tasks[0].status, 'pending');

    // 3. Technical failure never creates mastery penalty or falsely completes task
    const techRes = await processVerifiedSubmissionEvidence({
      collegeId: collegeA,
      studentId: student._id,
      questionId: qA._id,
      submissionId: new mongoose.Types.ObjectId(),
      status: 'compile_error',
    });
    assert.equal(techRes.score, null);

    // 4. Verified accepted submission updates skill profile, revision schedule, roadmap & daily plan idempotently
    const subId = new mongoose.Types.ObjectId();
    const evRes = await processVerifiedSubmissionEvidence({
      collegeId: collegeA,
      studentId: student._id,
      questionId: qA._id,
      submissionId: subId,
      status: 'accepted',
      activeTimeSeconds: 120,
      submissionCount: 1,
    });
    assert.equal(evRes.processed, true);
    assert.equal(evRes.score, 100);

    // Replay same submissionId -> strictly deduplicated
    const replay = await processVerifiedSubmissionEvidence({
      collegeId: collegeA,
      studentId: student._id,
      questionId: qA._id,
      submissionId: subId,
      status: 'accepted',
    });
    assert.equal(replay.deduplicated, true);

    // Daily plan regeneration preserves completed task!
    const regenPlan = await generateOrGetDailyPlan(student, { forceRegenerate: true });
    assert.equal(regenPlan.tasks[0].status, 'completed');
    assert.equal(await RevisionSchedule.countDocuments({ studentId: student._id }), 1);

    // 5. Concurrent promotion succeeds once & awards badge strictly once (precondition: the student is an Advanced-level learner)
    await StudentLearningState.updateOne({ studentId: student._id }, { $set: { currentLevel: 'advanced', learningStage: 'core_learning' } });
    const currentState = await StudentLearningState.findOne({ studentId: student._id });
    const [p1, p2] = await Promise.allSettled([
      promoteStudentOnAssessmentPass(student, { level: 'advanced', expectedStateVersion: currentState.stateVersion }),
      promoteStudentOnAssessmentPass(student, { level: 'advanced', expectedStateVersion: currentState.stateVersion }),
    ]);
    const ok = [p1, p2].find(r => r.status === 'fulfilled');
    const err = [p1, p2].find(r => r.status === 'rejected');
    assert.ok(ok && err);
    assert.equal(err.reason.statusCode, 409);
    assert.equal(ok.value.fullQuestionBankUnlocked, true);
    assert.equal(ok.value.badgeAwarded, true);
  });
});
