const { test } = require('node:test');
const assert = require('node:assert/strict');
const { listEligibleAssessments, isStartAllowed } = require('../src/student/features/learning/services/learningProgressPolicy');

const state = { onboardingStatus: 'completed', currentLevel: 'beginner', learningStage: 'foundation' };
const diag = { assessmentType: 'diagnostic', targetLevel: 'beginner', status: 'completed' };
test('one-time placement retake: only after exactly one diagnostic and before any learning progress', () => {
  const fresh = listEligibleAssessments({ state, roadmaps: [], attempts: [diag] });
  assert.ok(isStartAllowed(fresh, { assessmentType: 'diagnostic', targetLevel: 'intermediate' }));
  assert.ok(!isStartAllowed(listEligibleAssessments({ state, roadmaps: [], attempts: [diag, { ...diag }] }), { assessmentType: 'diagnostic', targetLevel: 'beginner' })); // already used
  const progressed = [{ level: 'beginner', stage: 'foundation', assignments: [{ status: 'completed', topicId: 'variables', subtopicId: 'variables.x' }] }];
  assert.ok(!isStartAllowed(listEligibleAssessments({ state, roadmaps: progressed, attempts: [diag] }), { assessmentType: 'diagnostic', targetLevel: 'beginner' })); // progress made
  assert.ok(isStartAllowed(listEligibleAssessments({ state: { onboardingStatus: 'pending' }, roadmaps: [], attempts: [] }), { assessmentType: 'diagnostic', targetLevel: 'advanced' })); // first time unchanged
});
