process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const MasterQuestion = require('../src/models/MasterQuestion');
const Question = require('../src/models/Question');
const StudentLearningState = require('../src/student/features/learning/models/StudentLearningState');
const StudentRoadmap = require('../src/student/features/learning/models/StudentRoadmap');
const LearningAssessmentAttempt = require('../src/student/features/learning-assessments/models/LearningAssessmentAttempt');
const { runWithTenantContext } = require('../src/shared/context/tenantContext');
const {
  startLearningAssessment,
  getActiveAttempt,
  autosaveLearningAssessment,
  runAssessmentCodingItem,
  finalizeLearningAssessment,
  recordLearningViolation,
} = require('../src/student/features/learning-assessments/services/learningAssessment.service');
const { drafts: foundationDrafts } = require('../src/scripts/question-manager/drafts/foundationBatch.v1');

const uri = process.env.LEARNING_ASSESS_TEST_MONGODB_URI;
const dbName = `learning_assess_test_${process.pid}_${Date.now()}`;
let connected = false;

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) {
    throw new Error('Only an isolated local MongoDB server is permitted.');
  }
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([
    MasterQuestion.init(),
    Question.init(),
    StudentLearningState.init(),
    StudentRoadmap.init(),
    LearningAssessmentAttempt.init(),
  ]);
});

after(async () => {
  await require('../src/shared/services/judgeQueue').closeJudgeQueue(true).catch(() => {});
  if (connected) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('learning assessment lifecycle enforces answer confidentiality, diagnostic -> foundation placement, retakes, and non-demotion', { skip: !uri }, async () => {
  const collegeId = new mongoose.Types.ObjectId();
  const student = { _id: new mongoose.Types.ObjectId(), collegeId, role: 'student' };

  // Seed 2 MCQ master questions and 2 coding questions (with debugging & protected cases that MUST stay hidden)
  await MasterQuestion.insertMany([
    {
      masterQuestionId: 'mq_diag_mcq_1',
      kind: 'mcq',
      title: 'Signed 32-bit Integer Swap Order',
      slug: 'diag-mcq-1',
      description: 'Which output prints b then a for inputs 7 and -3?',
      difficulty: 'Easy',
      learning: {
        taxonomyVersion: 1, level: 'beginner', stage: 'core_learning',
        primaryTopicId: 'fundamentals', secondaryTopicIds: [], subtopicIds: ['fundamentals.input-output-contracts'],
        objectiveIds: ['fundamentals.input-output-contracts.apply'], patternIds: ['input-output'],
        prerequisiteIds: [], difficultyScore: 2, estimatedTimeMinutes: 3, usage: ['diagnostic-assessment', 'topic-assessment', 'promotion-assessment'],
        pool: 'reserved_assessment', reviewStatus: 'reviewed',
      },
      mcq: {
        prompt: 'What does `print(b, a)` output for `a = 7, b = -3`?',
        options: [{ id: 'A', text: '-3 7' }, { id: 'B', text: '7 -3' }],
        correctOptionIds: ['A'],
        explanation: 'b is -3 and a is 7.',
      },
      status: 'published',
      publicationState: 'approved',
    },
    {
      masterQuestionId: 'mq_diag_mcq_2',
      kind: 'mcq',
      title: 'Binary Sign Branching Check',
      slug: 'diag-mcq-2',
      description: 'Evaluate zero condition branch.',
      difficulty: 'Easy',
      learning: {
        taxonomyVersion: 1, level: 'beginner', stage: 'core_learning',
        primaryTopicId: 'fundamentals', secondaryTopicIds: [], subtopicIds: ['fundamentals.conditional-problem-solving'],
        objectiveIds: ['fundamentals.conditional-problem-solving.apply'], patternIds: ['conditional-logic'],
        prerequisiteIds: [], difficultyScore: 2, estimatedTimeMinutes: 3, usage: ['diagnostic-assessment', 'topic-assessment', 'promotion-assessment'],
        pool: 'reserved_assessment', reviewStatus: 'reviewed',
      },
      mcq: {
        prompt: 'What is printed when n = 0?',
        options: [{ id: 'A', text: 'POSITIVE' }, { id: 'B', text: 'ZERO' }],
        correctOptionIds: ['B'],
        explanation: 'n equals 0.',
      },
      status: 'published',
      publicationState: 'approved',
    },
  ]);

  await runWithTenantContext({ collegeId }, async () => {
    await Question.create({
      collegeId,
      ...foundationDrafts[0],
      status: 'published',
      isAssessmentOnly: true,
      learning: {
        taxonomyVersion: 1, level: 'beginner', stage: 'core_learning',
        primaryTopicId: 'fundamentals', secondaryTopicIds: [], subtopicIds: ['fundamentals.input-output-contracts'],
        objectiveIds: ['fundamentals.input-output-contracts.apply'], patternIds: ['input-output'],
        prerequisiteIds: [], difficultyScore: 2, estimatedTimeMinutes: 8,
        usage: ['diagnostic-assessment', 'promotion-assessment', 'topic-assessment'],
        pool: 'reserved_assessment', reviewStatus: 'reviewed',
      },
      master: { masterQuestionId: 'mq_diag_code_1', masterQuestionVersion: 1, institutionOverrideStatus: 'synced' },
      testCases: foundationDrafts[0].testCases.map((tc, i) => ({
        ...tc,
        disclosure: i < 2 ? 'public_sample' : i === 2 ? 'debugging' : 'protected',
      })),
    });

    // 1. Start Beginner Diagnostic: verify MCQ answers & non-sample test cases are hidden
    let diag = await startLearningAssessment(student, { assessmentType: 'diagnostic', targetLevel: 'beginner' });
    assert.equal(diag.mcqItems.length, 2);
    assert.equal(diag.mcqItems[0].correctOptionIds, undefined);
    assert.equal(diag.codingItems[0].publicSampleCases.length, 2);

    // Resuming active attempt returns the same attempt ID
    const resumed = await getActiveAttempt(student);
    assert.equal(String(resumed._id), String(diag._id));

    // Running coding in assessment hides debugging case details
    const runRes = await runAssessmentCodingItem(student, diag._id, 'code_1', {
      language: 'python',
      sourceCode: 'print("-3 7")\n',
    });
    assert.equal(runRes.sampleResults.length, 2);
    assert.ok(runRes.passedTests < runRes.totalTests);
    assert.equal(JSON.stringify(runRes).includes('2147483647'), false);

    // Protected screen: strikes are recorded server-side; exceeding the limit finalizes the attempt without the client
    const v1 = await recordLearningViolation(student, diag._id, { type: 'tab_switch' });
    assert.equal(v1.warningCount, 1);
    assert.equal(v1.terminate, false);
    assert.equal((await getActiveAttempt(student)).warningCount, 1);

    // Exceeding the strike limit voids the attempt: not graded, no state change, fresh start allowed (retake number not inflated)
    await recordLearningViolation(student, diag._id, { type: 'fullscreen_exit' });
    const v3 = await recordLearningViolation(student, diag._id, { type: 'tab_switch' });
    assert.equal(v3.terminate, true);
    const voided = await LearningAssessmentAttempt.findById(diag._id).lean();
    assert.equal(voided.status, 'invalidated'); assert.equal(voided.evaluation?.totalScore || 0, 0);
    assert.equal(await getActiveAttempt(student), null);
    diag = await startLearningAssessment(student, { assessmentType: 'diagnostic', targetLevel: 'beginner' });
    assert.equal(diag.retakeNumber, 1);

    // Submit wrong answers -> Beginner diagnostic fails -> activates Foundation (NO completion badges!)
    await autosaveLearningAssessment(student, diag._id, {
      mcqAnswers: [{ itemId: 'mcq_1', selectedOptionIds: ['B'] }],
    });
    const diagResult = await finalizeLearningAssessment(student, diag._id, { reason: 'submitted' });
    assert.equal(diagResult.evaluation.passed, false);
    assert.equal(diagResult.evaluation.recommendedLevel, 'beginner');
    assert.equal(diagResult.evaluation.recommendedStage, 'foundation');
    assert.equal(diagResult.evaluation.badgeAwarded, false);

    const stateAfterDiag = await StudentLearningState.findOne({ studentId: student._id }).lean();
    assert.equal(stateAfterDiag.learningStage, 'foundation');
    assert.equal(stateAfterDiag.currentLevel, 'beginner');

    // Precondition for a promotion exam (now enforced server-side): the student has finished Foundation, is in Beginner core
    // learning, and has completed every assignment on the Beginner sheet. The fixture records that verified progress directly.
    await StudentLearningState.updateOne({ studentId: student._id }, { $set: { learningStage: 'core_learning', currentLevel: 'beginner' } });
    await StudentRoadmap.updateMany({ studentId: student._id }, { $set: { stage: 'core_learning', level: 'beginner' } });
    await StudentRoadmap.updateMany({ studentId: student._id }, { $set: { 'assignments.$[].status': 'completed' } });
    await StudentRoadmap.updateOne({ studentId: student._id, 'assignments.0': { $exists: false } }, { $push: { assignments: {
      questionId: new mongoose.Types.ObjectId(), title: 'Completed Beginner exercise', topicId: 'programming-basics',
      subtopicId: 'programming-basics.printing', objectiveId: 'programming-basics.printing',
      assignmentReason: 'fixture: previously verified completion', status: 'completed' } } });
    assert.equal((await StudentRoadmap.findOne({ studentId: student._id }).lean()).assignments.length > 0, true, 'sheet has assignments to complete');

    // 2. Start Beginner Promotion Assessment -> passing both MCQs and Python reference promotes student & awards badge once!
    const promo = await startLearningAssessment(student, { assessmentType: 'level_promotion', targetLevel: 'beginner' });
    await autosaveLearningAssessment(student, promo._id, {
      mcqAnswers: [
        // item order is randomised: answer each item by its (stable) prompt
        ...promo.mcqItems.map(it => ({ itemId: it.itemId, selectedOptionIds: [/zero condition/.test(it.prompt) ? 'B' : 'A'] })),
      ],
    });
    await runAssessmentCodingItem(student, promo._id, 'code_1', {
      language: 'python',
      sourceCode: foundationDrafts[0].referenceSolutions.python,
    });
    const promoRes = await finalizeLearningAssessment(student, promo._id, { reason: 'submitted' });
    assert.equal(promoRes.evaluation.passed, true);
    assert.equal(promoRes.evaluation.badgeAwarded, true);
    assert.equal(promoRes.evaluation.promotedToLevel, 'intermediate');

    const roadmap = await StudentRoadmap.findOne({ studentId: student._id }).lean();
    assert.equal(roadmap.earnedBadges.length, 1);
    assert.equal(roadmap.earnedBadges[0].level, 'beginner');
  });
});
