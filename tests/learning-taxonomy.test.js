const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const { taxonomy, requirements, validateTaxonomy, validateClassification } = require('../src/shared/policies/learningTaxonomy');
const Question = require('../src/models/Question');
const { updateQuestionValidators } = require('../src/teacher/features/question-management/validators/question.validator');
const { canStudentSeeQuestion, buildStudentQuestionFilter } = require('../src/shared/policies/questionPolicy');

const classification = () => ({ taxonomyVersion: 1, level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays',
  secondaryTopicIds: [], subtopicIds: ['arrays.rotation'], objectiveIds: ['arrays.rotation.apply'], patternIds: ['rotation'],
  prerequisiteIds: ['arrays.traversal'], difficultyScore: 3, estimatedTimeMinutes: 15, usage: ['core-learning', 'revision'], pool: 'public_practice', reviewStatus: 'reviewed' });

test('versioned taxonomy is immutable, complete and prerequisite ordered', () => {
  assert.deepEqual(validateTaxonomy(taxonomy), []);
  assert.equal(taxonomy.topics.length, 37);
  assert.equal(taxonomy.topics.flatMap(topic => topic.subtopics).length, 233);
  assert.ok(Object.isFrozen(taxonomy.topics[0]));
  assert.deepEqual(taxonomy.officialLevels, ['beginner', 'intermediate', 'advanced']);
  assert.ok(taxonomy.topics.filter(topic => topic.stage === 'foundation').every(topic => topic.level === 'beginner'));
  const ids = new Set(requirements.requirements.map(item => item.id));
  assert.equal(ids.size, requirements.requirements.length);
  assert.equal(requirements.requirements.length, 386);
  assert.ok(requirements.requirements.every(item => taxonomy.topics.some(topic => topic.id === item.topicId)));
});

test('invalid taxonomy rejects unknown, cyclic and duplicate prerequisites or identifiers', () => {
  const copy = structuredClone(taxonomy);
  copy.topics[0].prerequisites.push(copy.topics[0].id, 'missing');
  copy.topics.push(copy.topics[0]);
  assert.ok(validateTaxonomy(copy).some(error => error.includes('Cyclic')));
  assert.ok(validateTaxonomy(copy).some(error => error.includes('Unknown')));
  assert.ok(validateTaxonomy(copy).some(error => error.includes('Duplicate')));
});

test('level is independent of public difficulty, including easy Intermediate graphs', () => {
  assert.deepEqual(validateClassification(classification(), { difficulty: 'Easy' }), []);
  const graph = { ...classification(), level: 'intermediate', primaryTopicId: 'graphs', subtopicIds: ['graphs.bfs'], objectiveIds: ['graphs.bfs.apply'], prerequisiteIds: ['stack-queue.queue'], patternIds: ['graph-bfs'] };
  assert.deepEqual(validateClassification(graph, { difficulty: 'Easy' }), []);
  assert.ok(validateClassification({ ...graph, level: 'beginner' }).length);
});

test('classification rejects injection, unknown versions, identifiers and incomplete data', () => {
  for (const change of [{ taxonomyVersion: 2 }, { $set: { level: 'advanced' } }, { primaryTopicId: 'absent' }, { patternIds: ['unknown'] },
    { subtopicIds: ['graphs.bfs'] }, { objectiveIds: [] }, { secondaryTopicIds: ['arrays'] }, { secondaryTopicIds: ['dynamic-programming'] },
    { usage: ['arbitrary'] }, { reviewStatus: 'verified' }, { subtopicIds: ['arrays.rotation', 'arrays.rotation'] }, { patternIds: {} }]) {
    assert.ok(validateClassification({ ...classification(), ...change }).length, JSON.stringify(change));
  }
  for (const input of [null, [], 'text', {}]) assert.ok(validateClassification(input).length);
});

test('prerequisites reject self and forward references; numeric bounds and non-finite values fail', () => {
  for (const prerequisiteIds of [['arrays.rotation'], ['graphs.bfs'], ['missing'], ['arrays.basic-subarrays']]) {
    assert.ok(validateClassification({ ...classification(), prerequisiteIds }).length);
  }
  for (const difficultyScore of [0, 11, 2.5, NaN, Infinity]) assert.ok(validateClassification({ ...classification(), difficultyScore }).length);
  for (const estimatedTimeMinutes of [0, 241, NaN, 2.5]) assert.ok(validateClassification({ ...classification(), estimatedTimeMinutes }).length);
  assert.ok(validateClassification(classification(), { difficulty: 'Hard' }).length);
  // An edited question keeps stale classification as draft without blocking ordinary content edits.
  assert.deepEqual(validateClassification({ ...classification(), reviewStatus: 'draft' }, { difficulty: 'Hard' }), []);
});

test('reserved pools cannot mix practice usage or leak through a legacy visibility flag', () => {
  assert.ok(validateClassification({ ...classification(), pool: 'reserved_assessment' }).length);
  assert.ok(validateClassification({ ...classification(), usage: ['topic-assessment'] }).length);
  assert.deepEqual(validateClassification({ ...classification(), pool: 'reserved_assessment', usage: ['topic-assessment'] }), []);
  const question = { status: 'published', isAssessmentOnly: false, visibility: { scope: 'college' }, learning: { pool: 'reserved_assessment' } };
  assert.equal(canStudentSeeQuestion(question, { role: 'student' }), false);
  assert.deepEqual(buildStudentQuestionFilter({})['learning.pool'].$nin, ['reserved_assessment', 'private_teacher']);
});

test('legacy model documents remain valid; malformed learning metadata is rejected', async () => {
  const base = { title: 'Rotation', description: 'Rotate this input array.', difficulty: 'Easy', collegeId: new mongoose.Types.ObjectId() };
  const legacy = new Question(base);
  await legacy.validate();
  assert.equal(legacy.learning, undefined);
  const current = new Question({ ...base, learning: classification() });
  await current.validate();
  assert.equal(current.toPublicDTO().learning, undefined);
  current.learning.level = 'advanced';
  await assert.rejects(current.validate(), /Placement/);
});

test('ordinary question write validators reject learning metadata', async () => {
  const request = { body: { learning: classification() }, params: { id: String(new mongoose.Types.ObjectId()) } };
  await Promise.all(updateQuestionValidators.map(validator => validator.run(request)));
  assert.ok(validationResult(request).array().some(error => error.path === 'learning'));
});

test('classification mutation guard rejects forged or missing cookie origins and non-JSON bodies', () => {
  const guard = require('../src/platform/middleware/classificationWriteGuard');
  const check = (headers = {}, cookies = {}, json = true) => {
    let result;
    guard({ protocol: 'https', cookies, get: name => headers[name], is: () => json }, {}, error => { result = error; });
    return result;
  };
  assert.equal(check({ origin: 'https://evil.invalid', host: 'app.test' }, { platformToken: 'fixture' }).statusCode, 403);
  assert.equal(check({ host: 'app.test' }, { platformToken: 'fixture' }).statusCode, 403);
  assert.equal(check({ host: 'app.test', 'sec-fetch-site': 'cross-site' }).statusCode, 403);
  assert.equal(check({ origin: 'https://app.test', host: 'app.test' }, { token: 'fixture' }), undefined);
  assert.equal(check({ host: 'app.test', 'sec-fetch-site': 'same-origin' }, { platformToken: 'fixture' }), undefined);
  assert.equal(check({ host: 'app.test' }), undefined); // Authenticated non-browser bearer callers.
  assert.equal(check({}, {}, false).statusCode, 415);
});
