process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Question = require('../src/models/Question');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const StudentLearningState = require('../src/student/features/learning/models/StudentLearningState');
const StudentRoadmap = require('../src/student/features/learning/models/StudentRoadmap');
const DailyPracticePlan = require('../src/student/features/learning/models/DailyPracticePlan');
const { StudentSkillProfile, LearningProcessedEvent } = require('../src/student/features/learning/models/StudentSkillProfile');
const RevisionSchedule = require('../src/student/features/learning/models/RevisionSchedule');
const { runWithTenantContext } = require('../src/shared/context/tenantContext');
const { computeContentHash, computeTestSuiteHash } = require('../src/shared/policies/masterQuestionIdentity');
const { ensurePendingState } = require('../src/student/features/learning/services/learningState.service');
const pipeline = require('../src/student/features/learning/services/learningPipeline.service');
const { startLearningAssessment } = require('../src/student/features/learning-assessments/services/learningAssessment.service');
const { drafts } = require('../src/scripts/question-manager/drafts/foundationBatch.v1');

const uri = process.env.JOURNEY_TEST_MONGODB_URI;
const dbName = `learning_enforce_${process.pid}_${Date.now()}`;
let connected = false;
before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Only an isolated local MongoDB server is permitted.');
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([Question.init(), StudentLearningState.init(), StudentRoadmap.init(), DailyPracticePlan.init(), LearningProcessedEvent.init(), StudentSkillProfile.init(), RevisionSchedule.init()]);
});
after(async () => {
  if (connected) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

const rejectsWith = async (promise, code) => assert.rejects(promise, e => e.statusCode === code, `expected HTTP ${code}`);

test('server-side learning rules: no assessment/promotion bypass, locked topics do not progress, plan allocation, no Foundation badge', { skip: !uri }, async () => {
  const collegeId = new mongoose.Types.ObjectId();
  const student = { _id: new mongoose.Types.ObjectId(), collegeId, role: 'student' };
  const draft = { ...drafts[0], status: 'published', isAssessmentOnly: false, visibility: { scope: 'college', departmentIds: [] },
    learning: { ...drafts[0].learning, reviewStatus: 'reviewed' },
    provenance: { source: 'original_binarikode', license: 'internal_original', evidenceReference: 'review:enf', reviewStatus: 'reviewed',
      reviewedBy: new mongoose.Types.ObjectId(), reviewedAt: new Date() } };
  const ch = computeContentHash(draft); const th = computeTestSuiteHash(draft);
  const qVariables = await runWithTenantContext({ collegeId }, () => Question.create({ ...draft, collegeId, master: { masterQuestionId: 'mq_enf-variables',
    masterQuestionVersion: 1, contentHash: ch, testSuiteHash: th, sourceType: 'master_generated', lastSyncedVersion: 1, institutionOverrideStatus: 'synced' } }));
  await QuestionValidationRecord.insertMany(['java', 'cpp', 'c', 'python'].map(language => ({ masterQuestionId: 'mq_enf-variables', questionVersion: 1,
    contentHash: ch, testSuiteHash: th, language, timeLimitMs: draft.timeLimitMs, memoryLimitKb: draft.memoryLimitKb, environment: 'local_sandbox',
    validationStatus: 'locally_execution_validated', publicTestSummary: { total: 2, passed: 2, failedCount: 0 }, protectedTestSummary: { total: 10, passed: 10, failedCount: 0 },
    starterCodeValidation: { compiles: true, status: 'accepted' }, incorrectSolutionRejection: { testedCount: 2, rejectedCount: 2 } })));

  await runWithTenantContext({ collegeId }, async () => {
    const state = await ensurePendingState(student);
    // 1. Before onboarding completes only diagnostics exist; promotion/foundation/remedial/mastery are refused (direct API call).
    for (const body of [{ assessmentType: 'level_promotion', targetLevel: 'advanced' }, { assessmentType: 'foundation_completion', targetLevel: 'foundation' },
      { assessmentType: 'remedial', targetLevel: 'beginner' }, { assessmentType: 'topic_mastery', targetLevel: 'beginner', topicId: 'variables', subtopicIds: ['variables.integers'] }]) {
      await rejectsWith(startLearningAssessment(student, body), 403);
    }
    // 2. After onboarding a diagnostic cannot be re-taken to reset/raise the level, and promotion needs a finished sheet.
    await StudentLearningState.updateOne({ studentId: student._id }, { $set: { onboardingStatus: 'completed', currentLevel: 'beginner', learningStage: 'core_learning' } });
    await rejectsWith(startLearningAssessment(student, { assessmentType: 'diagnostic', targetLevel: 'advanced' }), 403);
    await rejectsWith(startLearningAssessment(student, { assessmentType: 'level_promotion', targetLevel: 'beginner' }), 403);
    await rejectsWith(startLearningAssessment(student, { assessmentType: 'level_promotion', targetLevel: 'advanced' }), 403);

    // 3. Unauthorized promotion: a Beginner cannot be promoted to Advanced, and Foundation completion is refused outside Foundation.
    const cur = await StudentLearningState.findOne({ studentId: student._id });
    await rejectsWith(pipeline.promoteStudentOnAssessmentPass(student, { level: 'advanced', expectedStateVersion: cur.stateVersion }), 403);
    await rejectsWith(pipeline.promoteStudentOnAssessmentPass(student, { level: 'foundation', expectedStateVersion: cur.stateVersion }), 403);
    assert.equal((await StudentLearningState.findOne({ studentId: student._id })).currentLevel, 'beginner');

    // 4. Locked topic: `variables` requires `programming-basics`. Evidence is recorded but roadmap progress is not counted.
    const roadmap = await StudentRoadmap.create({ collegeId, studentId: student._id, curriculumId: 'foundation-v1', level: 'beginner', stage: 'core_learning',
      assignments: [
        { questionId: new mongoose.Types.ObjectId(), title: 'Print hello', topicId: 'programming-basics', subtopicId: 'programming-basics.printing', objectiveId: 'programming-basics.printing.apply', assignmentReason: 'core', status: 'pending' },
        { questionId: qVariables._id, title: qVariables.title, topicId: 'variables', subtopicId: 'variables.swapping', objectiveId: 'variables.swapping.apply', assignmentReason: 'core', status: 'pending' },
      ] });
    const ev = id => pipeline.processVerifiedSubmissionEvidence({ collegeId, studentId: student._id, questionId: qVariables._id, submissionId: id, status: 'accepted', activeTimeSeconds: 300 });
    assert.equal((await ev(new mongoose.Types.ObjectId())).processed, true);
    let rm = await StudentRoadmap.findById(roadmap._id).lean();
    assert.equal(rm.assignments.find(a => a.topicId === 'variables').status, 'pending', 'locked topic does not progress');
    assert.equal(await LearningProcessedEvent.countDocuments({ studentId: student._id }), 1, 'evidence still recorded');
    // Unlock by completing the prerequisite; the same question now counts.
    await StudentRoadmap.updateOne({ _id: roadmap._id }, { $set: { 'assignments.0.status': 'completed' } });
    await ev(new mongoose.Types.ObjectId());
    rm = await StudentRoadmap.findById(roadmap._id).lean();
    assert.equal(rm.assignments.find(a => a.topicId === 'variables').status, 'completed');

    // 5. Dashboard payload is server-derived; Foundation is never a badge; a completed sheet makes the promotion exam (only it) eligible.
    const dash = await pipeline.getStudentLearningDashboard(student);
    assert.deepEqual(dash.badges.map(b => b.name), ['Newbie', 'Intermediate', 'Pro']);
    assert.ok(dash.badges.every(b => b.earned === false));
    assert.equal(dash.levelProgress.percent, 100);
    assert.deepEqual(dash.eligibleAssessments.filter(e => e.assessmentType !== 'topic_mastery').map(e => `${e.assessmentType}:${e.targetLevel}`), ['level_promotion:beginner']);

    // 6. Daily plan: no duplicates under concurrency, time split follows 50/20/20/10 with redistribution, only supported budgets.
    await StudentRoadmap.updateOne({ _id: roadmap._id }, { $push: { assignments: [1, 2, 3, 4].map(n => ({ questionId: new mongoose.Types.ObjectId(),
      title: `Practice ${n}`, topicId: 'variables', subtopicId: 'variables.integers', objectiveId: 'variables.integers.apply', assignmentReason: 'core', status: 'pending' })) } });
    await StudentLearningState.updateOne({ studentId: student._id }, { $set: { dailyStudyMinutes: 60 } });
    const plans = await Promise.all([1, 2, 3, 4, 5].map(() => pipeline.generateOrGetDailyPlan(student)));
    assert.equal(await DailyPracticePlan.countDocuments({ studentId: student._id }), 1, 'one plan per day under concurrency');
    assert.equal(new Set(plans.map(p => String(p._id))).size, 1);
    const plan = await DailyPracticePlan.findOne({ studentId: student._id }).lean();
    const a = plan.allocation;
    assert.equal(a.current + a.revision + a.weak + a.assessment, 60);
    assert.equal(a.revision, 0, 'no revision due: its 20% is redistributed');
    assert.equal(a.weak, 0, 'no weak-topic work: its 20% is redistributed');
    assert.ok(plan.tasks.length >= 1 && plan.tasks.every(t => ['current', 'assessment'].includes(t.category)));
    const minutes = plan.tasks.reduce((n, t) => n + t.estimatedMinutes, 0);
    assert.ok(minutes <= 60 + 8, `plan stays within the 60 minute budget (+ half a question): ${minutes}`);
  });
});
