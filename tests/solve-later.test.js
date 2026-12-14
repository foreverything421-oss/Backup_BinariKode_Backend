process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const express = require('express');
const cookieParser = require('cookie-parser');
const SavedQuestion = require('../src/models/SavedQuestion');
const Question = require('../src/models/Question');
const service = require('../src/student/features/solve-later/services/solveLater.service');
const validate = require('../src/student/features/solve-later/validators/solveLater.validator');
const { runWithTenantContext } = require('../src/shared/context/tenantContext');
const oid = () => new mongoose.Types.ObjectId();
const collegeId = oid();
const user = { _id: oid(), collegeId, departmentId: oid(), role: 'student' };
const questionId = String(oid());
const within = fn => runWithTenantContext({ collegeId }, fn);
function validation(kind, query = {}, body, id = questionId) {
  const req = { query, body, params: { questionId: id } };
  let error;
  validate(kind)(req, {}, err => { error = err; });
  return { req, error };
}

test('rejects malformed IDs, injection objects, extra ownership fields, and unbounded queries', () => {
  for (const [kind, query, body, id] of [
    ['mutation', {}, undefined, 'not-an-id'], ['mutation', {}, { studentId: String(oid()) }],
    ['list', { collegeId: String(oid()) }], ['list', { page: { $gt: 0 } }],
    ['list', { limit: '101' }], ['list', { page: '0' }], ['list', { page: '10001' }],
    ['status', { questionIds: Array(101).fill(questionId).join(',') }],
    ['status', { questionIds: { $ne: null } }], ['status', { questionIds: '' }],
  ]) assert.equal(validation(kind, query, body, id).error?.statusCode, 400);
  assert.deepEqual(validation('list').req.savedQuestionInput, { page: 1, limit: 25 });
  assert.deepEqual(validation('status', { questionIds: `${questionId},${questionId}` }).req.savedQuestionInput, [questionId]);
});

test('saved model has a database-enforced owner/question unique index', () => {
  assert.ok(SavedQuestion.schema.indexes().some(([keys, options]) => options.unique && keys.collegeId && keys.studentId && keys.questionId));
});

test('service rejects missing tenant, wrong tenant and non-student identity before accessing storage', async () => {
  await assert.rejects(service.remove(user, questionId), { statusCode: 403 });
  await assert.rejects(within(() => service.remove({ ...user, collegeId: oid() }, questionId)), { statusCode: 403 });
  await assert.rejects(within(() => service.remove({ ...user, role: 'teacher' }, questionId)), { statusCode: 403 });
});

test('tenant plugin fails closed for bookmark reads without tenant context', async () => {
  await assert.rejects(SavedQuestion.find({}).exec(), /TenantIsolationError/);
});

test('save validates current visibility and uses atomic owned upsert', async t => {
  let filter;
  t.mock.method(Question, 'exists', async f => { filter = f; return { _id: questionId }; });
  const writes = [];
  t.mock.method(SavedQuestion, 'updateOne', async (...args) => { writes.push(args); });
  await within(() => Promise.all(Array.from({ length: 5 }, () => service.save(user, { allowCrossDeptPractice: false }, questionId))));
  assert.equal(filter.status, 'published');
  assert.deepEqual(filter.isAssessmentOnly, { $ne: true });
  assert.equal(String(filter.departmentId), String(user.departmentId));
  assert.equal(String(filter.collegeId), String(collegeId));
  for (const [where, update, options] of writes) {
    assert.equal(String(where.studentId), String(user._id));
    assert.equal(String(where.collegeId), String(collegeId));
    assert.equal(where.questionId, questionId);
    assert.equal(options.upsert, true);
    assert.equal(options.timestamps, false);
    assert.ok(update.$setOnInsert.createdAt);
  }
});

test('missing/private question cannot be saved', async t => {
  t.mock.method(Question, 'exists', async () => null);
  const write = t.mock.method(SavedQuestion, 'updateOne', async () => assert.fail('must not write'));
  await assert.rejects(within(() => service.save(user, {}, questionId)), { statusCode: 404 });
  assert.equal(write.mock.callCount(), 0);
});

test('duplicate races succeed only for an existing owned bookmark', async t => {
  t.mock.method(Question, 'exists', async () => ({}));
  t.mock.method(SavedQuestion, 'updateOne', async () => { throw Object.assign(new Error('duplicate'), { code: 11000 }); });
  const exists = t.mock.method(SavedQuestion, 'exists', async filter => {
    assert.equal(String(filter.studentId), String(user._id));
    return {};
  });
  assert.equal((await within(() => service.save(user, {}, questionId))).saved, true);
  exists.mock.mockImplementation(async () => null);
  await assert.rejects(within(() => service.save(user, {}, questionId)), /duplicate/);
});

test('remove is idempotent and scopes each student separately, even for deleted questions', async t => {
  const filters = [];
  t.mock.method(SavedQuestion, 'deleteOne', async filter => { filters.push(filter); return { deletedCount: 0 }; });
  const other = { ...user, _id: oid() };
  for (const student of [user, other, user]) assert.equal((await within(() => service.remove(student, questionId))).saved, false);
  assert.notEqual(String(filters[0].studentId), String(filters[1].studentId));
  assert.deepEqual(filters[0], filters[2]);
  assert.equal(String(filters[0].collegeId), String(collegeId));
});

test('status returns only visible IDs, never bookmark or question content', async t => {
  t.mock.method(Question, 'find', () => ({ select: fields => {
    assert.equal(fields, '_id');
    return { lean: async () => [{ _id: questionId }] };
  } }));
  t.mock.method(SavedQuestion, 'find', filter => {
    assert.deepEqual(filter.questionId.$in, [questionId]);
    assert.equal(String(filter.studentId), String(user._id));
    return { select: () => ({ lean: async () => [{ questionId }] }) };
  });
  assert.deepEqual(await within(() => service.status(user, {}, [questionId, String(oid())])), {
    visibleQuestionIds: [questionId], savedQuestionIds: [questionId],
  });
});

test('list scopes both collections and filters visibility before pagination and totals', async t => {
  // Routing probe: no global-bank bookmarks exist, so the legacy pipeline under test is used.
  t.mock.method(SavedQuestion, 'exists', async () => null);
  t.mock.method(SavedQuestion, 'aggregate', async pipeline => {
    assert.equal(String(pipeline[0].$match.studentId), String(user._id));
    const lookup = pipeline[1].$lookup;
    assert.equal(String(lookup.pipeline[0].$match.collegeId), String(collegeId));
    assert.equal(lookup.pipeline[0].$match.status, 'published');
    assert.deepEqual(lookup.pipeline[1].$project, { _id: 1, title: 1, difficulty: 1 });
    assert.equal(pipeline[2].$unwind, '$question');
    assert.equal(pipeline[4].$facet.questions[0].$skip, 25);
    return [{ questions: [], count: [] }];
  });
  const result = await within(() => service.list(user, {}, { page: 2, limit: 25 }));
  assert.equal(result.pagination.total, 0);
  assert.deepEqual(result.questions, []);
});

let server;
after(async () => {
  require('../src/shared/config/redis').redis.disconnect();
  if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});
test('HTTP route gates roles, rejects forged origins, validates input, and disables caching', async t => {
  const app = express();
  app.use(express.json(), cookieParser());
  app.use((req, res, next) => {
    const role = req.get('x-test-role');
    if (role) req.user = { ...user, role };
    next();
  });
  app.use(require('../src/student/features/solve-later/routes/solveLater.routes'));
  app.use((err, req, res, next) => res.status(err.statusCode || 500).json({ message: err.message }));
  t.mock.method(service, 'list', async () => ({ questions: [], pagination: { total: 0 } }));
  t.mock.method(service, 'save', async () => ({ saved: true }));
  t.mock.method(service, 'remove', async () => ({ saved: false }));
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const url = `http://127.0.0.1:${server.address().port}/solve-later`;
  assert.equal((await fetch(url)).status, 401);
  for (const role of ['teacher', 'college_admin', 'super_admin']) assert.equal((await fetch(url, { headers: { 'x-test-role': role } })).status, 403);
  const headers = { 'x-test-role': 'student' };
  const response = await fetch(url, { headers });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  for (const method of ['PUT', 'DELETE']) {
    assert.equal((await fetch(`${url}/${questionId}`, { method, headers: { ...headers, origin: 'https://evil.example' } })).status, 403);
    assert.equal((await fetch(`${url}/${questionId}`, { method, headers: { ...headers, cookie: 'token=test' } })).status, 403);
    assert.equal((await fetch(`${url}/${questionId}`, { method, headers: { ...headers, origin: new URL(url).origin } })).status, 200);
  }
  assert.equal((await fetch(`${url}/bad-id`, { method: 'PUT', headers })).status, 400);
  assert.equal((await fetch(`${url}?limit=9999`, { headers })).status, 400);
  assert.equal((await fetch(`${url}/status?questionIds=bad`, { headers })).status, 400);
});
