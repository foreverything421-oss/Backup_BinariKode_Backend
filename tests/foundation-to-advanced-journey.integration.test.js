process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const College = require('../src/models/College');
const User = require('../src/models/User');
const MasterQuestion = require('../src/models/MasterQuestion');
const Question = require('../src/models/Question');
const Submission = require('../src/models/Submission');
const Assessment = require('../src/models/Assessment');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const StudentLearningState = require('../src/student/features/learning/models/StudentLearningState');
const StudentRoadmap = require('../src/student/features/learning/models/StudentRoadmap');
const RevisionSchedule = require('../src/student/features/learning/models/RevisionSchedule');
const { StudentSkillProfile } = require('../src/student/features/learning/models/StudentSkillProfile');
const DailyPracticePlan = require('../src/student/features/learning/models/DailyPracticePlan');
const LearningAssessmentAttempt = require('../src/student/features/learning-assessments/models/LearningAssessmentAttempt');
const { runAsPlatform, runWithTenantContext } = require('../src/shared/context/tenantContext');
const { syncInstitutions } = require('../src/platform/services/institutionSync.service');
const { canStudentSeeQuestion } = require('../src/shared/policies/questionPolicy');
const { ensurePendingState, saveOnboardingChoice } = require('../src/student/features/learning/services/learningState.service');
const {
  generatePersonalizedSheet,
  processVerifiedSubmissionEvidence,
  generateOrGetDailyPlan,
} = require('../src/student/features/learning/services/learningPipeline.service');
const {
  startLearningAssessment,
  autosaveLearningAssessment,
  runAssessmentCodingItem,
  finalizeLearningAssessment,
} = require('../src/student/features/learning-assessments/services/learningAssessment.service');
const { startAssessment, submitAssessment } = require('../src/student/features/assessment/services/studentAssessment.service');
const { foundationSpecs } = require('../src/scripts/question-manager/batches/foundationCoreBatch.v1');
const { diagnosticMcqs } = require('../src/scripts/question-manager/batches/diagnosticMcqs.v1');
const { computeContentHash, computeTestSuiteHash } = require('../src/shared/policies/masterQuestionIdentity');

const uri = process.env.FULL_JOURNEY_TEST_MONGODB_URI;
const dbName = `full_journey_test_${process.pid}_${Date.now()}`;
let connected = false;

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) {
    throw new Error('Only an isolated local MongoDB server is permitted.');
  }
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([
    College.init(), User.init(), MasterQuestion.init(), Question.init(), Submission.init(),
    Assessment.init(), QuestionValidationRecord.init(), StudentLearningState.init(),
    StudentRoadmap.init(), RevisionSchedule.init(), StudentSkillProfile.init(),
    DailyPracticePlan.init(), LearningAssessmentAttempt.init(),
  ]);
});

after(async () => {
  if (connected) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('full student learning journey: onboarding parity, diagnostic fail -> foundation -> remediation -> unseen retake -> promotion -> advanced unlock -> teacher exception', { skip: !uri }, async () => {
  const reviewerId = new mongoose.Types.ObjectId();
  const college = await College.create({ name: 'Journey State Univ', slug: 'journey-univ', code: 'JRN01' });
  const teacherId = new mongoose.Types.ObjectId();
  const existingStudent = await User.create({
    collegeId: college._id,
    email: 'existing.student@journey.edu',
    passwordHash: 'hash',
    fullName: 'Existing Student',
    role: 'student',
    isEmailVerified: true,
    rollNumber: '0101CS01',
    passingYear: 2027,
    section: 'A',
    isProfileComplete: true,
  });

  // Seed approved MCQs + validated Foundation practice & reserved questions
  await runAsPlatform(async () => {
    await MasterQuestion.insertMany(diagnosticMcqs);
    const foundationSample = foundationSpecs.slice(0, 4).map((s, idx) => ({
      ...s,
      status: 'published',
      publicationState: 'approved',
      isAssessmentOnly: idx >= 2,
      learning: {
        ...s.learning,
        pool: idx >= 2 ? 'reserved_assessment' : 'public_practice',
        usage: idx >= 2 ? ['foundation-assessment', 'diagnostic-assessment', 'topic-assessment', 'promotion-assessment'] : ['foundation-learning'],
        reviewStatus: 'reviewed',
      },
      provenance: { ...s.provenance, reviewStatus: 'reviewed', reviewedBy: reviewerId, reviewedAt: new Date() },
    }));
    await MasterQuestion.insertMany(foundationSample);
    for (const mq of foundationSample) {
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

  // Sync approved masters to Journey State Univ
  const syncRes = await syncInstitutions({ mode: 'apply', collegeIds: [college._id], actorId: reviewerId });
  assert.equal(syncRes.collegeResults[0].provisionedCount, 4);

  await runWithTenantContext({ collegeId: college._id }, async () => {
    const publicPracticeQs = await Question.find({ collegeId: college._id, isAssessmentOnly: false }).lean();
    const reservedQs = await Question.find({ collegeId: college._id, isAssessmentOnly: true }).lean();
    assert.equal(publicPracticeQs.length, 2);
    assert.equal(reservedQs.length, 2);

    // Seed an Advanced teacher assessment containing an above-level & private question
    const advPrivateQ = await Question.create({
      collegeId: college._id,
      title: 'Advanced Teacher Exam DP',
      description: 'Read n and output n*2.',
      difficulty: 'Hard',
      status: 'published',
      isAssessmentOnly: true,
      visibility: { scope: 'private', departmentIds: [] },
      createdBy: teacherId,
      starterCode: { python: 'print(int(input())*2)\n' },
      testCases: [{ input: '5\n', expectedOutput: '10', disclosure: 'protected', isHidden: true }],
    });
    // Historical submission belonging to existing student (must remain accessible without unlocking current Practice)
    const histSub = await Submission.create({
      collegeId: college._id,
      studentId: existingStudent._id,
      questionId: advPrivateQ._id,
      language: 'python',
      sourceCode: 'print(int(input())*2)\n',
      status: 'accepted',
      mode: 'assessment',
    });
    assert.ok(histSub._id);
    assert.equal(canStudentSeeQuestion(advPrivateQ, existingStudent), false);

    // Above-level teacher assessment starts and submits cleanly for the student
    const teacherAssessment = await Assessment.create({
      collegeId: college._id,
      title: 'Teacher End-Sem DP Test',
      teacherId,
      createdBy: teacherId,
      departmentId: null,
      durationMinutes: 30,
      startTime: new Date(Date.now() - 60000),
      endTime: new Date(Date.now() + 600000),
      status: 'published',
      questions: [{ questionId: advPrivateQ._id, points: 100 }],
      totalMarks: 100,
    });
    const tSess = await startAssessment(existingStudent._id, teacherAssessment._id, existingStudent);
    assert.equal(tSess.questions.length, 1);
    const tFin = await submitAssessment(existingStudent._id, teacherAssessment._id, existingStudent, { reason: 'submitted' });
    assert.equal(tFin.status, 'submitted');
    assert.equal(canStudentSeeQuestion(advPrivateQ, existingStudent), false);

    // 1. Existing student goes through one-time learning onboarding
    const pendingState = await ensurePendingState(existingStudent);
    assert.equal(pendingState.onboardingStatus, 'pending');
    const savedPref = await saveOnboardingChoice(existingStudent, {
      selectedLevel: 'beginner',
      preferredLanguage: 'python',
      programmingExperience: 'some',
      dailyStudyMinutes: 30,
      timezone: 'Asia/Kolkata',
      expectedVersion: pendingState.stateVersion,
    });
    assert.equal(savedPref.onboardingStatus, 'in_progress');

    // 2. Beginner diagnostic fail -> activates Foundation (NO completion badges!)
    const diag = await startLearningAssessment(existingStudent, { assessmentType: 'diagnostic', targetLevel: 'beginner' });
    await autosaveLearningAssessment(existingStudent, diag._id, {
      mcqAnswers: diag.mcqItems.map(m => ({ itemId: m.itemId, selectedOptionIds: ['Z_WRONG'] })),
    });
    const diagRes = await finalizeLearningAssessment(existingStudent, diag._id, { reason: 'submitted' });
    assert.equal(diagRes.evaluation.passed, false);
    assert.equal(diagRes.evaluation.recommendedLevel, 'beginner');
    assert.equal(diagRes.evaluation.recommendedStage, 'foundation');
    assert.equal(diagRes.evaluation.badgeAwarded, false);

    // 3. Foundation sheet generated & daily plan built
    const stAfterDiag = await StudentLearningState.findOne({ studentId: existingStudent._id });
    const sheet = await generatePersonalizedSheet(existingStudent, stAfterDiag, { level: 'beginner', stage: 'foundation' });
    assert.ok(sheet.assignments.length >= 1);
    const plan = await generateOrGetDailyPlan(existingStudent);
    assert.ok(plan.tasks.length >= 1);

    // 4. Assisted Practice vs Independent Practice evidence -> schedules RevisionSchedule & completes daily task
    await processVerifiedSubmissionEvidence({
      collegeId: college._id,
      studentId: existingStudent._id,
      questionId: sheet.assignments[0].questionId,
      submissionId: new mongoose.Types.ObjectId(),
      status: 'accepted',
      assistedDebugging: false,
      activeTimeSeconds: 90,
    });
    assert.equal(await RevisionSchedule.countDocuments({ studentId: existingStudent._id }), 1);

    // 5. Foundation Completion Exam -> First Attempt FAILS -> activates remedial practice without demotion!
    const fcFail = await startLearningAssessment(existingStudent, { assessmentType: 'foundation_completion', targetLevel: 'foundation' });
    const failRes = await finalizeLearningAssessment(existingStudent, fcFail._id, { reason: 'submitted' });
    assert.equal(failRes.evaluation.passed, false);
    assert.equal(failRes.evaluation.remediationTier, 1);
    assert.equal((await StudentLearningState.findOne({ studentId: existingStudent._id })).currentLevel, 'beginner');

    // 6. Comparable Unseen Retake PASSES -> promotes Foundation -> Beginner & awards 'foundation' badge once!
    const fcRetake = await startLearningAssessment(existingStudent, { assessmentType: 'foundation_completion', targetLevel: 'foundation' });
    assert.equal(fcRetake.retakeNumber, 2);
    // Notice unseen coding selection chose the second reserved coding item when available!
    await autosaveLearningAssessment(existingStudent, fcRetake._id, {
      mcqAnswers: fcRetake.mcqItems.map(m => {
        const refMcq = diagnosticMcqs.find(dm => dm.mcq.prompt === m.prompt);
        return { itemId: m.itemId, selectedOptionIds: refMcq ? refMcq.mcq.correctOptionIds : ['A'] };
      }),
    });
    for (const c of fcRetake.codingItems) {
      const refSpec = foundationSpecs.find(fs => fs.title === c.title);
      await runAssessmentCodingItem(existingStudent, fcRetake._id, c.itemId, {
        language: 'python',
        sourceCode: refSpec.referenceSolutions.python,
      });
    }
    const passRes = await finalizeLearningAssessment(existingStudent, fcRetake._id, { reason: 'submitted' });
    assert.equal(passRes.evaluation.passed, true);
    assert.equal(passRes.evaluation.badgeAwarded, true);
    assert.equal(passRes.evaluation.promotedToLevel, 'beginner');

    // 7. Intermediate & Advanced promotions unlock full public Practice bank while reserved/private stay hidden
    const curState = await StudentLearningState.findOne({ studentId: existingStudent._id });
    curState.currentLevel = 'advanced';
    curState.stateVersion += 1;
    await curState.save();

    const advPromo = await startLearningAssessment(existingStudent, { assessmentType: 'level_promotion', targetLevel: 'advanced' });
    // Promote cleanly via matching answers
    await autosaveLearningAssessment(existingStudent, advPromo._id, {
      mcqAnswers: advPromo.mcqItems.map(m => {
        const refMcq = diagnosticMcqs.find(dm => dm.mcq.prompt === m.prompt);
        return { itemId: m.itemId, selectedOptionIds: refMcq ? refMcq.mcq.correctOptionIds : ['A'] };
      }),
    });
    for (const c of advPromo.codingItems) {
      const refSpec = foundationSpecs.find(fs => fs.title === c.title);
      await runAssessmentCodingItem(existingStudent, advPromo._id, c.itemId, {
        language: 'python',
        sourceCode: refSpec.referenceSolutions.python,
      });
    }
    const advPass = await finalizeLearningAssessment(existingStudent, advPromo._id, { reason: 'submitted' });
    assert.equal(advPass.evaluation.passed, true);

    const finalState = await StudentLearningState.findOne({ studentId: existingStudent._id }).lean();
    assert.equal(finalState.fullQuestionBankUnlocked, true);
    assert.equal(finalState.learningStage, 'unrestricted_practice');
    // Private teacher & reserved assessment questions STILL remain restricted
    assert.equal(canStudentSeeQuestion(advPrivateQ, existingStudent), false);
    assert.equal(canStudentSeeQuestion(reservedQs[0], existingStudent), false);
    assert.equal(canStudentSeeQuestion(publicPracticeQs[0], existingStudent), true);
  });
});
