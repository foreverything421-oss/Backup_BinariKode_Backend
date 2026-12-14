process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('dashboard insights: own data only, real aggregates, dormant learning summary, "not assessed" never invented', { skip: !uri }, async () => {
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/);
  delete process.env.ENABLE_PERSONALIZED_LEARNING;
  await mongoose.connect(uri, { dbName: `insights_${process.pid}_${Date.now()}`, directConnection: true });
  const { runWithTenantContext } = require('../src/shared/context/tenantContext');
  const Submission = require('../src/models/Submission');
  const StudentLearningState = require('../src/student/features/learning/models/StudentLearningState');
  const { StudentSkillProfile } = require('../src/student/features/learning/models/StudentSkillProfile');
  const StudentRoadmap = require('../src/student/features/learning/models/StudentRoadmap');
  const { getStudentInsights } = require('../src/student/features/dashboard/services/studentInsights.service');
  const cacheService = require('../src/shared/services/cacheService');
  const [collegeA, collegeB] = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()];
  const alice = { _id: new mongoose.Types.ObjectId(), collegeId: collegeA, role: 'student' };
  const bob = { _id: new mongoose.Types.ObjectId(), collegeId: collegeB, role: 'student' };
  const sub = (collegeId, studentId, language, status, daysAgo = 0) => runWithTenantContext({ collegeId }, () => Submission.create({
    collegeId, studentId, questionId: new mongoose.Types.ObjectId(), mode: 'practice', sourceCode: 'x', language, status,
    createdAt: new Date(Date.now() - daysAgo * 86400000) }));
  await Promise.all([sub(collegeA, alice._id, 'python', 'accepted'), sub(collegeA, alice._id, 'python', 'wrong_answer'), sub(collegeA, alice._id, 'java', 'accepted', 3),
    sub(collegeB, bob._id, 'cpp', 'accepted'), sub(collegeB, bob._id, 'cpp', 'accepted'), sub(collegeB, bob._id, 'cpp', 'accepted')]);

  const a = await runWithTenantContext({ collegeId: collegeA }, () => getStudentInsights(alice));
  assert.equal(a.heatmap.reduce((n, d) => n + d.attempted, 0), 3, 'only Alice\'s three submissions');
  assert.equal(a.heatmap.reduce((n, d) => n + d.accepted, 0), 2);
  assert.deepEqual(a.languages.map(l => [l.language, l.submissions, l.accepted, l.acceptanceRate]), [['python', 2, 1, 50], ['java', 1, 1, 100]]);
  assert.ok(!a.languages.some(l => l.language === 'cpp'), 'no cross-student/cross-college leakage');
  assert.deepEqual(a.assessments, { completed: 0, averagePercentage: null, recent: [], upcoming: [] }, 'no fabricated assessment numbers');
  const b = await runWithTenantContext({ collegeId: collegeB }, () => getStudentInsights(bob));
  assert.deepEqual(b.languages.map(l => l.language), ['cpp']);

  // Learning flag off: dormant, and no learning state is created as a side effect.
  assert.deepEqual(a.learning, { enabled: false });
  assert.equal(await runWithTenantContext({ collegeId: collegeA }, async () => await StudentLearningState.countDocuments({})), 0);

  // Flag on: compact summary built from stored state only; unassessed topics are "not_assessed" with a null score.
  process.env.ENABLE_PERSONALIZED_LEARNING = 'true';
  try {
    await cacheService.delPattern(`cache:student:dash:*${alice._id}*`);
    await runWithTenantContext({ collegeId: collegeA }, async () => {
      await StudentLearningState.create({ collegeId: collegeA, studentId: alice._id, onboardingStatus: 'completed', currentLevel: 'beginner', learningStage: 'core_learning' });
      await StudentRoadmap.create({ collegeId: collegeA, studentId: alice._id, curriculumId: 'beginner-v1', level: 'beginner', stage: 'core_learning', assignments: [
        { questionId: new mongoose.Types.ObjectId(), title: 'q1', topicId: 'arrays', subtopicId: 'arrays.x', objectiveId: 'arrays.x.apply', assignmentReason: 'core', status: 'completed' },
        { questionId: new mongoose.Types.ObjectId(), title: 'q2', topicId: 'strings', subtopicId: 'strings.x', objectiveId: 'strings.x.apply', assignmentReason: 'core', status: 'pending' }] });
    });
    const on = await runWithTenantContext({ collegeId: collegeA }, () => getStudentInsights(alice));
    assert.equal(on.learning.enabled, true);
    assert.equal(on.learning.level, 'beginner');
    assert.equal(on.learning.levelProgress.percent, 50);
    assert.deepEqual(on.learning.badges.map(x => [x.name, x.tier, x.earned]), [['Newbie', 'bronze', false], ['Intermediate', 'silver', false], ['Pro', 'gold', false]]);
    assert.ok(on.learning.mastery.length >= 1 && on.learning.mastery.every(m => m.score === null && m.status === 'not_assessed'), 'no invented scores');
    assert.deepEqual(on.learning.recommendations, [], 'no personalized recommendation without evidence');
    // Evidence-backed weak topic produces a personalized recommendation.
    await runWithTenantContext({ collegeId: collegeA }, () => StudentSkillProfile.create({ collegeId: collegeA, studentId: alice._id, topicId: 'strings',
      subtopicId: 'strings.x', objectiveId: 'strings.x.apply', masteryScore: 40, masteryStatus: 'weak' }));
    await cacheService.delPattern(`cache:student:dash:*${alice._id}*`);
    const withEvidence = await runWithTenantContext({ collegeId: collegeA }, () => getStudentInsights(alice));
    assert.equal(withEvidence.learning.recommendations[0].topicId, 'strings');
    assert.equal(withEvidence.learning.mastery.find(m => m.topicId === 'strings').score, 40);
  } finally { delete process.env.ENABLE_PERSONALIZED_LEARNING; }
});
