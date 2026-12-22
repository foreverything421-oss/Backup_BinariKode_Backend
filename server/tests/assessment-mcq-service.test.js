process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const service = require('../src/student/features/assessment/services/studentAssessment.service');
const Session = require('../src/models/AssessmentSession');
const Assessment = require('../src/models/Assessment');
const cache = require('../src/shared/services/cacheService');
after(() => require('../src/shared/config/redis').redis.disconnect());
const sections = [{ id: 's1', title: 'MCQ', type: 'mcq', questions: [{
  id: 'q1', points: 20, answerMode: 'single', options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], correctOptionIds: ['a'],
}] }];

function setup(t, overrides = {}) {
  const session = { _id: 'session', status: 'in_progress', expiresAt: new Date(Date.now() + 60000),
    drafts: [], submissions: [], warningCount: 0, mcqAnswers: [],
    save: async () => {}, ...overrides };
  t.mock.method(cache, 'acquireLock', async () => 'test');
  t.mock.method(cache, 'releaseLock', async () => {});
  t.mock.method(cache, 'del', async () => {});
  t.mock.method(cache, 'delPattern', async () => {});
  t.mock.method(Session, 'updateOne', async () => ({ matchedCount: 1 }));
  t.mock.method(Session, 'findOneAndUpdate', async (_filter, update) => {
    Object.assign(session, update?.$set || {});
    return session;
  });
  t.mock.method(Session, 'findOne', (filter) => {
    assert.equal(filter.assessmentId, 'assessment'); assert.equal(filter.studentId, 'student');
    const q = {
      sort: () => q,
      select: () => q,
      lean: async () => session,
      then: (res, rej) => Promise.resolve(session).then(res, rej),
    };
    return q;
  });
  const assessment = { sections, resultsVisibility: 'immediate', questions: [], proctoringConfig: {} };
  t.mock.method(Assessment, 'findById', () => ({
    select: () => ({ lean: async () => assessment }), populate: async () => assessment,
  }));
  return session;
}

test('MCQ autosave scopes the student and uses a conditional active-session update', async (t) => {
  setup(t);
  t.mock.method(Session, 'updateOne', async (filter, update) => {
    if (update.$set.mutationToken !== undefined) return { matchedCount: 1 };
    assert.equal(filter._id, 'session'); assert.equal(filter.status, 'in_progress'); assert.ok(filter.expiresAt.$gt instanceof Date);
    assert.deepEqual(update.$set.mcqAnswers[0].selectedOptionIds, ['a']); return { matchedCount: 1 };
  });
  assert.equal((await service.autosaveDraft('student', 'assessment', { questionId: 'q1', selectedOptionIds: ['a'] })).success, true);
});

test('expired, terminated and unknown MCQ answers cannot save', async (t) => {
  const session = setup(t);
  t.mock.method(Session, 'updateOne', async (filter, update) => {
    assert.equal(update.$set.mcqAnswers, undefined); return { matchedCount: 1 };
  });
  for (const status of ['submitted', 'terminated_proctor']) {
    session.status = status;
    await assert.rejects(service.autosaveDraft('student', 'assessment', { questionId: 'q1', selectedOptionIds: [] }), { statusCode: 403 });
  }
  session.status = 'in_progress'; session.expiresAt = new Date(0);
  await assert.rejects(service.autosaveDraft('student', 'assessment', { questionId: 'q1', selectedOptionIds: [] }), { statusCode: 403 });
  session.expiresAt = new Date(Date.now() + 60000);
  await assert.rejects(service.autosaveDraft('student', 'assessment', { questionId: 'foreign', selectedOptionIds: [] }), { statusCode: 400 });
});

test('final submission grades saved answers once, including MCQ-only exams', async (t) => {
  const session = setup(t, { mcqAnswers: [{ questionId: 'q1', selectedOptionIds: ['a'] }] });
  let finalizations = 0;
  t.mock.method(Session, 'findOneAndUpdate', async (_filter, update) => {
    finalizations++;
    Object.assign(session, update?.$set || {});
    return session;
  });
  const result = await service.submitAssessment('student', 'assessment', {}, {});
  assert.equal(result.totalScore, 20); assert.equal(result.maxScore, 20); assert.ok(session.evaluatedAt);
  await service.submitAssessment('student', 'assessment', {}, {});
  assert.equal(finalizations, 1);
});

test('timeout grades saved answers and ignores late replacement answers', async (t) => {
  setup(t, { expiresAt: new Date(0), mcqAnswers: [{ questionId: 'q1', selectedOptionIds: ['a'] }] });
  const result = await service.submitAssessment('student', 'assessment', {}, {
    finalMcqAnswers: [{ questionId: 'q1', selectedOptionIds: ['b'] }], reason: 'timed_out',
  });
  assert.equal(result.status, 'timed_out'); assert.equal(result.totalScore, 20);
});

test('autosave and final submission reject a busy submission lock', async (t) => {
  setup(t); t.mock.method(cache, 'acquireLock', async () => null);
  await assert.rejects(service.submitAssessment('student', 'assessment', {}, {}), { statusCode: 409 });
  await assert.rejects(service.autosaveDraft('student', 'assessment', { questionId: 'q1', selectedOptionIds: [] }), { statusCode: 409 });
});
