process.env.NODE_ENV = 'test';
process.env.ENABLE_SHARED_QUESTION_BANK = 'true';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const judgePath = require.resolve('../src/shared/services/judgeService');
require.cache[judgePath] = { id: judgePath, filename: judgePath, loaded: true, exports: {
  runBatch: async (_c, _l, inputs) => inputs.map(i => ({ status: 'accepted', stdout: `answer:${i}`, executionTimeMs: 1 })) } };
const quotaPath = require.resolve('../src/shared/services/usageMeter');
require.cache[quotaPath] = { id: quotaPath, filename: quotaPath, loaded: true, exports: { checkAndIncrementJudgeRuns: async () => {} } };
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
const redisUrl = process.env.REDIS_URL;
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('shared-bank caches stay tenant/user scoped, are re-authorised, invalidate on update and survive Redis loss', { skip: !uri || !/127\.0\.0\.1|localhost/.test(redisUrl || '') }, async t => {
  await mongoose.connect(uri, { dbName: `redis_iso_${process.pid}_${Date.now()}`, directConnection: true });
  const { runWithTenantContext, runAsPlatform } = require('../src/shared/context/tenantContext');
  const College = require('../src/models/College'), MasterQuestion = require('../src/models/MasterQuestion');
  const Submission = require('../src/models/Submission');
  const cache = require('../src/shared/services/cacheService');
  const { redis, waitForRedis } = require('../src/shared/config/redis');
  const submissions = require('../src/student/features/submissions/services/submission.service');
  const globalService = require('../src/platform/services/globalQuestion.service');
  assert.ok(await waitForRedis(5000), 'local Redis required');
  await Submission.init();
  const f = await runAsPlatform(async () => ({
    A: await College.create({ name: 'Cache A', slug: 'cache-a', code: 'cache-a' }),
    Z: await College.create({ name: 'Cache Z', slug: 'cache-z', code: 'cache-z', questionBankMode: 'shared' }),
    master: await MasterQuestion.create({ masterQuestionId: 'mq_cache-demo', title: 'Cache Demo', slug: 'cache-demo',
      description: 'Echo the answer back with the required prefix.', difficulty: 'Easy', status: 'published',
      publicationState: 'legacy_grandfathered', accessClass: 'public_practice',
      testCases: [{ input: 'a', expectedOutput: 'answer:a', disclosure: 'public_sample' }] }) }));
  await runAsPlatform(async () => await MasterQuestion.create({ masterQuestionId: 'mq_cache-two', title: 'Cache Two', slug: 'cache-two',
    description: 'Echo the answer back with the required prefix.', difficulty: 'Easy', status: 'published',
    publicationState: 'legacy_grandfathered', accessClass: 'public_practice',
    testCases: [{ input: 'a', expectedOutput: 'answer:a', disclosure: 'public_sample' }] }));
  const mk = college => ({ _id: new mongoose.Types.ObjectId(), collegeId: college._id, role: 'student', isActive: true });
  const u1 = mk(f.A), u2 = mk(f.A), u3 = mk(f.Z);
  const as = (college, user, fn) => runWithTenantContext({ collegeId: college._id, slug: college.slug, college, isPlatform: false }, () => fn(user));
  const submit = (college, user) => as(college, user, u => submissions.submitAndEvaluateCode('mq_cache-demo', u, { sourceCode: 'x', language: 'python' }));
  const history = (college, user) => as(college, user, u => submissions.listUserSubmissions(u._id, { page: 1, limit: 20 }));
  const s1 = await submit(f.A, u1); await submit(f.A, u1); const s2 = await submit(f.A, u2); const s3 = await submit(f.Z, u3);

  await t.test('cached histories never cross users or tenants', async () => {
    for (let pass = 0; pass < 2; pass++) {   // second pass is served from Redis
      assert.equal((await history(f.A, u1)).submissions.length, 2);
      assert.equal((await history(f.A, u2)).submissions.length, 1);
      assert.equal((await history(f.Z, u3)).submissions.length, 1);
    }
    assert.ok(await redis.keys('cache:submissions:user:*').then(k => k.length >= 3), 'results really were cached');
  });
  await t.test('a cached submission is still authorised per request', async () => {
    const detail = (college, user, id) => as(college, user, u => submissions.getSubmissionDetail(id, u));
    assert.equal(String((await detail(f.A, u1, s1.submissionId))._id), String(s1.submissionId));   // populates cache
    await assert.rejects(detail(f.A, u2, s1.submissionId), /permission/i);                          // same tenant, other student
    await assert.rejects(detail(f.Z, u3, s1.submissionId), /not found|permission/i);                // other tenant
    await assert.rejects(detail(f.A, { ...u1, role: 'teacher', _id: new mongoose.Types.ObjectId() }, s1.submissionId), /permission/i);
  });
  await t.test('a global update invalidates stale public/dashboard/status caches', async () => {
    await cache.set('cache:student:dash:v3:probe:shared', { stale: true }, 300);
    await cache.set('cache:student:status:probe:ids:legacy', { stale: true }, 300);
    await cache.set('cache:shared:questions:probe', { stale: true }, 300);
    await globalService.update({ _id: new mongoose.Types.ObjectId(), role: 'super_admin' }, 'mq_cache-demo', { expectedVersion: 1, status: 'draft', title: 'Cache Demo v2' });
    for (const key of ['cache:student:dash:v3:probe:shared', 'cache:student:status:probe:ids:legacy', 'cache:shared:questions:probe']) {
      assert.equal(await cache.get(key), null, key);
    }
  });
  await t.test('flushing Redis loses nothing permanent', async () => {
    await cache.delPattern('cache:*');
    assert.equal((await history(f.A, u1)).submissions.length, 2);
    assert.equal(await runAsPlatform(async () => await Submission.countDocuments({})), 4);
  });
  await t.test('Redis outage does not block or corrupt new submissions', async () => {
    redis.disconnect();
    const result = await as(f.A, u2, u => submissions.submitAndEvaluateCode('mq_cache-two', u, { sourceCode: 'x', language: 'python' }));
    assert.equal(result.status, 'accepted');
    const rows = await runAsPlatform(async () => await Submission.find({ studentId: u2._id, 'questionRef.masterQuestionId': 'mq_cache-two' }).lean());
    assert.equal(rows.length, 1);
    assert.equal(rows[0].status, 'accepted');
    assert.equal(await runAsPlatform(async () => await Submission.countDocuments({})), 5);
  });
});
