process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const MasterQuestion = require('../src/models/MasterQuestion');
const controller = require('../src/student/features/learning/controllers/learning.controller');

const uri = process.env.LEARNING_ASSESS_TEST_MONGODB_URI;
const dbName = `practice_mcq_test_${process.pid}_${Date.now()}`;
let connected = false;
before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Only an isolated local MongoDB server is permitted.');
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await MasterQuestion.init();
});
after(async () => {
  if (connected) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

const mk = (id, over) => ({
  masterQuestionId: id, kind: 'mcq', title: id, slug: id.replace(/_/g, '-'), description: 'What is printed?', difficulty: 'Easy',
  learning: { taxonomyVersion: 1, level: 'beginner', stage: 'foundation', primaryTopicId: 'variables', secondaryTopicIds: [], subtopicIds: ['variables.integers'], objectiveIds: ['variables.integers.apply'], patternIds: ['input-output'], prerequisiteIds: [], difficultyScore: 3, estimatedTimeMinutes: 2, usage: ['additional-practice'], pool: 'public_practice', reviewStatus: 'reviewed' },
  mcq: { prompt: 'What is printed?', options: [{ id: 'A', text: '1' }, { id: 'B', text: '2' }], correctOptionIds: ['B'], explanation: 'Because 2.' },
  status: 'published', publicationState: 'approved', accessClass: 'public_practice', ...over,
});
const call = (handler, req) => new Promise((resolve, reject) => {
  const res = { json: (b) => resolve({ status: 200, body: b }) };
  handler(req, res, (e) => (e ? resolve({ status: e.statusCode || 500, error: e }) : reject(new Error('next without error'))));
});

test('practice MCQ endpoints serve only approved public-practice items and never leak answers or reserved items', { skip: !uri }, async () => {
  const reservedLearning = { ...mk('x').learning, pool: 'reserved_assessment', usage: ['topic-assessment'] };
  await MasterQuestion.insertMany([
    mk('mq_pub_ok'),
    mk('mq_reserved_item', { accessClass: 'reserved_assessment', learning: reservedLearning }),
    mk('mq_pending_item', { publicationState: 'pending_review', status: 'draft' }),
    mk('mq_unreviewed_item', { learning: { ...mk('x').learning, reviewStatus: 'draft' } }),
  ]);
  const list = await call(controller.listPracticeMcqs, { query: { topicId: 'variables' } });
  const ids = list.body.data.questions.map((q) => q.id);
  assert.deepEqual(ids, ['mq_pub_ok']);
  assert.doesNotMatch(JSON.stringify(list.body), /correctOptionIds|Because 2/);

  const wrong = await call(controller.answerPracticeMcq, { params: { masterQuestionId: 'mq_pub_ok' }, body: { selectedOptionIds: ['A'] } });
  assert.equal(wrong.body.data.correct, false);
  assert.deepEqual(wrong.body.data.correctOptionIds, ['B']);
  const right = await call(controller.answerPracticeMcq, { params: { masterQuestionId: 'mq_pub_ok' }, body: { selectedOptionIds: ['B'] } });
  assert.equal(right.body.data.correct, true);

  for (const id of ['mq_reserved_item', 'mq_pending_item', 'mq_unreviewed_item']) {
    const r = await call(controller.answerPracticeMcq, { params: { masterQuestionId: id }, body: { selectedOptionIds: ['B'] } });
    assert.equal(r.status, 404, `${id} must not be answerable through the practice endpoint`);
  }
});
