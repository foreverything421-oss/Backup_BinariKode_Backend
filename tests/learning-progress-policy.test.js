const { test } = require('node:test');
const assert = require('node:assert/strict');
const policy = require('../src/student/features/learning/services/learningProgressPolicy');

const a = (topicId, status, n = 1) => Array.from({ length: n }, (_, i) => ({ topicId, subtopicId: `${topicId}.x`, status, source: 'core', questionId: `${topicId}${i}` }));
const sheet = (assignments, level = 'beginner', stage = 'core_learning', earnedBadges = []) => ({ level, stage, assignments, earnedBadges });

test('topic progress: locks follow taxonomy prerequisites, percentages are real, waived counts as done', () => {
  const rm = sheet([...a('programming-basics', 'completed', 2), ...a('variables', 'pending', 2), ...a('input-output', 'pending', 1)], 'beginner', 'foundation');
  const byId = Object.fromEntries(policy.computeTopicProgress(rm).map(t => [t.topicId, t]));
  assert.equal(byId['programming-basics'].status, 'completed');
  assert.equal(byId['programming-basics'].percent, 100);
  assert.equal(byId.variables.status, 'available');
  assert.equal(byId['input-output'].status, 'locked', 'input-output requires variables');
  assert.deepEqual([...policy.lockedTopicIds(rm)], ['input-output']);
  assert.equal(policy.activeTopic(policy.computeTopicProgress(rm)).topicId, 'variables');
  const partial = sheet([...a('programming-basics', 'completed'), ...a('programming-basics', 'in_progress'), ...a('variables', 'waived')]);
  assert.equal(policy.computeTopicProgress(partial).find(t => t.topicId === 'programming-basics').status, 'in_progress');
  assert.equal(policy.levelProgress(partial).percent, 67);
  assert.deepEqual(policy.levelProgress(sheet([])), { total: 0, completed: 0, percent: 0 });
});

test('badges: only Newbie/Intermediate/Pro, from server records; Foundation is never a badge', () => {
  const badges = policy.deriveBadges([sheet([], 'beginner', 'core_learning', [{ level: 'foundation', earnedAt: new Date() }, { level: 'beginner', earnedAt: new Date('2026-01-01') }])]);
  assert.deepEqual(badges.map(b => [b.name, b.tier, b.earned]), [['Newbie', 'bronze', true], ['Intermediate', 'silver', false], ['Pro', 'gold', false]]);
  assert.equal(policy.deriveBadges([]).every(b => !b.earned), true);
});

test('assessment eligibility: diagnostics only before onboarding completes; promotion only for own finished level; no skipping levels', () => {
  const fresh = { onboardingStatus: 'pending', currentLevel: null, learningStage: 'diagnostic' };
  assert.deepEqual([...new Set(policy.listEligibleAssessments({ state: fresh }).map(e => e.assessmentType))], ['diagnostic']);
  const beginner = { onboardingStatus: 'completed', currentLevel: 'beginner', learningStage: 'core_learning' };
  const done = [sheet(a('arrays', 'completed', 3))];
  const todo = [sheet([...a('arrays', 'completed'), ...a('arrays', 'pending')])];
  const types = (state, roadmaps, attempts = []) => policy.listEligibleAssessments({ state, roadmaps, attempts }).map(e => `${e.assessmentType}:${e.targetLevel}`);
  assert.ok(!types(beginner, done).some(t => t.startsWith('diagnostic')), 're-diagnostic after onboarding is not allowed');
  assert.ok(types(beginner, done).includes('level_promotion:beginner'));
  assert.ok(!types(beginner, todo).some(t => t.startsWith('level_promotion')), 'unfinished sheet cannot be promoted');
  assert.ok(!types(beginner, done).includes('level_promotion:advanced'), 'cannot skip to another level');
  assert.ok(!types(beginner, done).some(t => t.startsWith('foundation_completion')));
  const foundation = { ...beginner, learningStage: 'foundation' };
  assert.ok(types(foundation, [sheet(a('variables', 'completed'), 'beginner', 'foundation')]).includes('foundation_completion:foundation'));
  assert.deepEqual(types({ ...beginner, learningStage: 'unrestricted_practice', currentLevel: 'advanced' }, done), []);
  // remedial only after an unresolved failure
  const failed = [{ assessmentType: 'level_promotion', targetLevel: 'beginner', status: 'completed', submittedAt: new Date('2026-01-02'), evaluation: { passed: false } }];
  assert.ok(!types(beginner, todo).includes('remedial:beginner'));
  assert.ok(types(beginner, todo, failed).includes('remedial:beginner'));
  const passedAfter = [...failed, { assessmentType: 'level_promotion', targetLevel: 'beginner', status: 'completed', submittedAt: new Date('2026-01-03'), evaluation: { passed: true } }];
  assert.ok(!types(beginner, todo, passedAfter).includes('remedial:beginner'));
  // topic mastery only for unlocked topics with completed work; subtopics must come from the sheet
  const eligible = policy.listEligibleAssessments({ state: beginner, roadmaps: todo, attempts: [] });
  assert.ok(policy.isStartAllowed(eligible, { assessmentType: 'topic_mastery', targetLevel: 'beginner', topicId: 'arrays', subtopicIds: ['arrays.x'] }));
  assert.equal(policy.isStartAllowed(eligible, { assessmentType: 'topic_mastery', targetLevel: 'beginner', topicId: 'arrays', subtopicIds: ['trees.x'] }), false);
  assert.equal(policy.isStartAllowed(eligible, { assessmentType: 'topic_mastery', targetLevel: 'beginner', topicId: 'graphs', subtopicIds: ['graphs.x'] }), false);
  assert.equal(policy.isStartAllowed(eligible, { assessmentType: 'topic_mastery', targetLevel: 'beginner', topicId: 'arrays', subtopicIds: [] }), false);
  assert.equal(policy.isStartAllowed([], { assessmentType: 'level_promotion', targetLevel: 'advanced' }), false);
});

test('promotion is allowed only for the student\'s own current level/stage', () => {
  const s = (currentLevel, learningStage) => ({ currentLevel, learningStage });
  assert.equal(policy.isPromotionAllowed(s('beginner', 'core_learning'), 'beginner'), true);
  assert.equal(policy.isPromotionAllowed(s('beginner', 'core_learning'), 'advanced'), false);
  assert.equal(policy.isPromotionAllowed(s('beginner', 'foundation'), 'foundation'), true);
  assert.equal(policy.isPromotionAllowed(s('beginner', 'core_learning'), 'foundation'), false);
  assert.equal(policy.isPromotionAllowed(s('advanced', 'unrestricted_practice'), 'advanced'), false);
  assert.equal(policy.isPromotionAllowed(null, 'beginner'), false);
});

test('daily allocation: 50/20/20/10, exact totals for 30/45/60/90/120, unavailable categories are redistributed', () => {
  const all = { current: true, revision: true, weak: true, assessment: true };
  assert.deepEqual(policy.allocateMinutes(60, all), { current: 30, revision: 12, weak: 12, assessment: 6 });
  assert.deepEqual(policy.allocateMinutes(120, all), { current: 60, revision: 24, weak: 24, assessment: 12 });
  for (const m of policy.SUPPORTED_TARGET_MINUTES) {
    for (const mask of [all, { ...all, revision: false }, { ...all, weak: false, assessment: false }, { current: true }, { revision: true, assessment: true }]) {
      const out = policy.allocateMinutes(m, mask);
      assert.equal(out.current + out.revision + out.weak + out.assessment, m, `sum for ${m} ${JSON.stringify(mask)}`);
      for (const k of ['current', 'revision', 'weak', 'assessment']) if (!mask[k]) assert.equal(out[k], 0);
    }
  }
  assert.deepEqual(policy.allocateMinutes(60, { current: true, weak: true }), { current: 43, revision: 0, weak: 17, assessment: 0 });
  assert.deepEqual(policy.allocateMinutes(60, {}), { current: 0, revision: 0, weak: 0, assessment: 0 });
});
