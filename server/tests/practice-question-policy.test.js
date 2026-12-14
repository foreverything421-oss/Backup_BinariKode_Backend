process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Question = require('../src/models/Question');
const Submission = require('../src/models/Submission');
const cache = require('../src/shared/services/cacheService');
const catalog = require('../src/student/features/problem-catalog/services/catalog.service');
const { disclosureOf, publicQuestion, canRevealCase } = require('../src/shared/policies/testCasePolicy');
const { canStudentSeeQuestion, buildStudentQuestionFilter } = require('../src/shared/policies/questionPolicy');
after(() => require('../src/shared/config/redis').redis.disconnect());

test('disclosure defaults fail closed and explicit classification overrides legacy flags', () => {
  assert.equal(disclosureOf({}), 'protected');
  assert.equal(disclosureOf({ isHidden: false }), 'public_sample');
  assert.equal(disclosureOf({ isHidden: false, disclosure: 'protected' }), 'protected');
  assert.equal(disclosureOf({ isHidden: false, disclosure: 'unknown' }), 'protected');
  assert.equal(canRevealCase({ disclosure: 'debugging' }, 'practice'), true);
  assert.equal(canRevealCase({ disclosure: 'debugging' }, 'assessment'), false);
});

test('student question projection never copies new private fields or nested answers', () => {
  const q = {
    title: 'Example', referenceSolution: 'SECRET-reference', internalNotes: 'SECRET-notes',
    examples: [{ input: 'sample', output: 'output', referenceSolution: 'SECRET-nested' }],
    starterCode: { python: '# starter', reference: 'SECRET-starter' },
    createdBy: { _id: 'author', fullName: 'Teacher', role: 'teacher', email: 'SECRET-email' },
    testCases: [
      { input: 'sample', expectedOutput: 'output', isHidden: false },
      { input: 'SECRET-protected', expectedOutput: 'SECRET-output', isHidden: false, disclosure: 'protected' },
      { input: 'SECRET-debug', expectedOutput: 'SECRET-output', disclosure: 'debugging' },
    ],
  };
  assert.ok(!JSON.stringify(publicQuestion(q)).includes('SECRET'));
  assert.equal(publicQuestion(q).testCases.length, 1);
  assert.equal(publicQuestion(q, { includeSamples: false }).testCases, undefined);
});

test('question schema rejects unknown disclosure and synchronizes compatibility flags', async () => {
  const q = new Question({ collegeId: new mongoose.Types.ObjectId(), title: 'Example', description: 'Example description', difficulty: 'Easy',
    testCases: [{ input: 'in', expectedOutput: 'out', isHidden: false, disclosure: 'protected' }] });
  await q.validate();
  assert.equal(q.testCases[0].isHidden, true);
  assert.deepEqual(q.toPublicDTO().testCases, []);
  q.testCases[0].disclosure = 'invalid';
  await assert.rejects(q.validate(), /disclosure/);
});

test('direct access matches the strict department catalog rule', () => {
  const student = { departmentId: 'a' };
  const settings = { allowCrossDeptPractice: false };
  assert.equal(buildStudentQuestionFilter(student, settings).departmentId, 'a');
  for (const departmentId of [null, 'a', 'b']) {
    for (const scope of ['college', 'department', 'selected_departments', 'private']) {
      const q = { status: 'published', departmentId, visibility: { scope, departmentIds: ['a'] } };
      assert.equal(canStudentSeeQuestion(q, student, settings), departmentId === 'a' && ['college', 'department'].includes(scope));
    }
  }
});

test('stale shared cache cannot reveal a revoked question or cross-student permissions', async t => {
  const id = new mongoose.Types.ObjectId();
  const q = new Question({ _id: id, collegeId: new mongoose.Types.ObjectId(), title: 'Example', description: 'Example description', difficulty: 'Easy',
    status: 'published', departmentId: new mongoose.Types.ObjectId(), visibility: { scope: 'department' } });
  let reads = 0;
  t.mock.method(cache, 'remember', async () => { throw new Error('Question authorization must not use cached data'); });
  t.mock.method(Question, 'findOne', filter => {
    assert.equal(String(filter._id), String(id)); reads++;
    const query = { populate: () => query, then: resolve => Promise.resolve(q).then(resolve) };
    return query;
  });
  t.mock.method(Submission, 'find', () => ({ select: () => ({ sort: () => ({ limit: async () => [] }) }) }));
  const student = { _id: 'one', role: 'student', departmentId: q.departmentId };
  assert.equal((await catalog.getPublishedQuestionDetail(String(id), student)).question.title, 'Example');
  await assert.rejects(catalog.getPublishedQuestionDetail(String(id), { ...student, _id: 'two', departmentId: new mongoose.Types.ObjectId() }), { statusCode: 404 });
  q.isAssessmentOnly = true;
  await assert.rejects(catalog.getPublishedQuestionDetail(String(id), student), { statusCode: 404 });
  q.isAssessmentOnly = false; q.status = 'archived';
  await assert.rejects(catalog.getPublishedQuestionDetail(String(id), student), { statusCode: 404 });
  assert.equal(reads, 4);
});
