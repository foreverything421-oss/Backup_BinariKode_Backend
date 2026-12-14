const { test } = require('node:test');
const assert = require('node:assert/strict');
const { blueprints } = require('../src/shared/config/learning/curriculumBlueprints.v1');
const { taxonomy } = require('../src/shared/policies/learningTaxonomy');
const { assessCurriculumReadiness } = require('../src/shared/policies/curriculumReadiness');

test('four draft curricula preserve every topic and objective in prerequisite order', () => {
  assert.deepEqual(blueprints.map(item => item.id), ['foundation-v1', 'beginner-v1', 'intermediate-v1', 'advanced-v1']);
  assert.equal(blueprints.reduce((sum, item) => sum + item.modules.length, 0), 37);
  assert.equal(blueprints.flatMap(item => item.modules).flatMap(module => module.subtopics).length, 233);
  for (const blueprint of blueprints) {
    assert.equal(blueprint.status, 'draft');
    assert.deepEqual(blueprint.modules.map(module => module.topicId), taxonomy.topics
      .filter(topic => topic.level === blueprint.level && topic.stage === blueprint.stage).map(topic => topic.id));
    assert.ok(Object.isFrozen(blueprint.modules));
  }
});

test('readiness reports all missing pools and never activates a curriculum from unreviewed candidates', () => {
  for (const blueprint of blueprints) {
    const result = assessCurriculumReadiness(blueprint, []);
    assert.equal(result.ready, false);
    assert.equal(result.gaps.length, blueprint.modules.flatMap(module => module.subtopics).length);
  }
  const candidate = { status: 'published', difficulty: 'Easy', isAssessmentOnly: false, visibility: { scope: 'college' },
    learning: { taxonomyVersion: 1, level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays', secondaryTopicIds: [],
      subtopicIds: ['arrays.rotation'], objectiveIds: ['arrays.rotation.apply'], patternIds: ['rotation'], prerequisiteIds: [],
      difficultyScore: 3, estimatedTimeMinutes: 15, usage: ['core-learning'], pool: 'public_practice', reviewStatus: 'draft' } };
  const beginner = blueprints.find(item => item.id === 'beginner-v1');
  assert.equal(assessCurriculumReadiness(beginner, [candidate]).modules.find(module => module.topicId === 'arrays')
    .subtopics.find(subtopic => subtopic.subtopicId === 'arrays.rotation').practiceCount, 0);
});

test('invalid curriculum versions, placement and missing modules are reported', () => {
  const base = blueprints[0];
  const altered = { ...base, taxonomyVersion: 2, modules: [{ ...base.modules[0], topicId: 'graphs' }] };
  const result = assessCurriculumReadiness(altered, []);
  assert.equal(result.status, 'invalid_blueprint');
  assert.ok(result.errors.some(error => error.includes('Invalid module')));
  assert.ok(result.errors.some(error => error.includes('Missing curriculum modules')));
  const wrongObjective = { ...base, modules: [{ ...base.modules[0], subtopics: [{ ...base.modules[0].subtopics[0], objectiveId: 'wrong' },
    ...base.modules[0].subtopics.slice(1)], }, ...base.modules.slice(1)] };
  assert.ok(assessCurriculumReadiness(wrongObjective, []).errors.some(error => error.includes('objective')));
});
