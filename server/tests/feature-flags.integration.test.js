process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const flags = require('../src/shared/services/featureFlags.service');
const cacheService = require('../src/shared/services/cacheService');
const AuditLog = require('../src/models/AuditLog');
const featureRoutes = require('../src/platform/routes/featureFlag.routes');

const uri = process.env.LEARNING_ASSESS_TEST_MONGODB_URI;
const dbName = `feature_flags_test_${process.pid}_${Date.now()}`;
const K = 'personalized_learning';
const admin = { _id: new mongoose.Types.ObjectId(), role: 'super_admin' };
const collegeA = new mongoose.Types.ObjectId(), collegeB = new mongoose.Types.ObjectId();
const stuA = new mongoose.Types.ObjectId(), stuA2 = new mongoose.Types.ObjectId(), stuB = new mongoose.Types.ObjectId();
let ready = { ready: true, checks: [] };
const origReadiness = flags.FEATURES[K].readiness;

before(async () => {
  if (!uri) return;
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection;
  await db.collection('colleges').insertMany([{ _id: collegeA, name: 'A', slug: 'a' }, { _id: collegeB, name: 'B', slug: 'b' }]);
  await db.collection('users').insertMany([{ _id: stuA, role: 'student', collegeId: collegeA }, { _id: stuA2, role: 'student', collegeId: collegeA }, { _id: stuB, role: 'student', collegeId: collegeB }]);
  flags.FEATURES[K].readiness = async () => ready;
});
after(async () => {
  await cacheService.del('feature-flag:' + K);
  flags.FEATURES[K].readiness = origReadiness;
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});
const sA = { _id: stuA, collegeId: collegeA }, sA2 = { _id: stuA2, collegeId: collegeA }, sB = { _id: stuB, collegeId: collegeB };

test('feature management: defaults, auth, readiness gate, pilot isolation, global, audit, concurrency, cache, kill switch, failure', { skip: !uri }, async () => {
  delete process.env.DISABLE_PERSONALIZED_LEARNING; delete process.env.ENABLE_PERSONALIZED_LEARNING;
  await cacheService.del('feature-flag:' + K); // local test Redis may hold a copy from an earlier run
  // existing behaviour unchanged: disabled by default for everyone
  assert.equal(await flags.isEnabledFor(K, sA), false);
  assert.equal((await flags.getConfig(K)).version, 0);

  // authorization
  await assert.rejects(flags.updateFeature(K, { mode: 'global', expectedVersion: 0 }, { _id: stuA, role: 'student' }), /super admins/);
  await assert.rejects(flags.updateFeature(K, { mode: 'global', expectedVersion: 0 }, { _id: stuA, role: 'college_admin' }), /super admins/);
  await assert.rejects(flags.updateFeature('nope', { mode: 'global', expectedVersion: 0 }, admin), /Unknown feature/);

  // mandatory readiness blocks activation (pilot and global); disabling is always allowed
  ready = { ready: false, checks: [{ id: 'curricula_published', passed: false, mandatory: true }] };
  await assert.rejects(flags.updateFeature(K, { mode: 'global', expectedVersion: 0 }, admin), /readiness/);
  await assert.rejects(flags.updateFeature(K, { mode: 'pilot', pilotStudentIds: [String(stuA)], expectedVersion: 0 }, admin), /readiness/);
  assert.equal(await flags.isEnabledFor(K, sA), false);
  ready = { ready: true, checks: [] };

  // validation: pilot needs targets; unknown college/student rejected
  await assert.rejects(flags.updateFeature(K, { mode: 'pilot', expectedVersion: 0 }, admin), /at least one/);
  await assert.rejects(flags.updateFeature(K, { mode: 'pilot', pilotCollegeIds: [String(new mongoose.Types.ObjectId())], expectedVersion: 0 }, admin), /Unknown college/);
  await assert.rejects(flags.updateFeature(K, { mode: 'pilot', pilotStudentIds: [String(admin._id)], expectedVersion: 0 }, admin), /existing students/);

  // pilot: selected student + selected college only; other tenants unaffected
  const p = await flags.updateFeature(K, { mode: 'pilot', pilotStudentIds: [String(stuB)], pilotCollegeIds: [String(collegeA)], expectedVersion: 0 }, admin);
  assert.equal(p.version, 1);
  assert.equal(await flags.isEnabledFor(K, sA), true);   // college A
  assert.equal(await flags.isEnabledFor(K, sA2), true);
  assert.equal(await flags.isEnabledFor(K, sB), true);   // selected student in college B
  assert.equal(await flags.isEnabledFor(K, { _id: new mongoose.Types.ObjectId(), collegeId: collegeB }), false); // other student, same college B
  assert.equal(await flags.isEnabledFor(K, null), false);

  // cache consistency: cached copy equals stored copy immediately after write (shared by every replica)
  const cached = await cacheService.get('feature-flag:' + K);
  if (cached) assert.deepEqual(cached, JSON.parse(JSON.stringify(await flags.getConfig(K, { bypassCache: true }))));

  // concurrent updates with the same expectedVersion: exactly one wins
  const results = await Promise.allSettled([
    flags.updateFeature(K, { mode: 'pilot', pilotStudentIds: [String(stuA)], expectedVersion: 1 }, admin),
    flags.updateFeature(K, { mode: 'disabled', expectedVersion: 1 }, admin),
  ]);
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
  await assert.rejects(flags.updateFeature(K, { mode: 'global', expectedVersion: 1 }, admin), /another administrator|reload|progress/);
  const cur = await flags.getConfig(K, { bypassCache: true });

  // global, then disable keeps stored data; pilot lists survive disabling
  const g = await flags.updateFeature(K, { mode: 'global', expectedVersion: cur.version }, admin);
  assert.equal(await flags.isEnabledFor(K, sB), true);
  const d = await flags.updateFeature(K, { mode: 'disabled', expectedVersion: g.version }, admin);
  assert.equal(await flags.isEnabledFor(K, sB), false);
  assert.equal(d.mode, 'disabled');

  // stale cache cannot survive a write: poison the cache then write
  await cacheService.set('feature-flag:' + K, { ...d, mode: 'global' }, 30);
  const w = await flags.updateFeature(K, { mode: 'pilot', pilotStudentIds: [String(stuA)], expectedVersion: d.version }, admin);
  assert.equal((await flags.getConfig(K)).version, w.version);
  assert.equal(await flags.isEnabledFor(K, sB), false);

  // audit trail: actor, previous value, new value, timestamp
  const logs = await AuditLog.find({ action: 'FEATURE_FLAG_UPDATED' }).sort({ createdAt: 1 }).lean();
  assert.ok(logs.length >= 4);
  const last = logs[logs.length - 1];
  assert.equal(String(last.actorId), String(admin._id));
  assert.equal(last.meta.previous.mode, 'disabled');
  assert.equal(last.meta.next.mode, 'pilot');
  assert.ok(last.createdAt instanceof Date);

  // env emergency kill switch overrides everything and blocks activation
  process.env.DISABLE_PERSONALIZED_LEARNING = 'true';
  try {
    assert.equal(await flags.isEnabledFor(K, sA), false);
    await assert.rejects(flags.updateFeature(K, { mode: 'global', expectedVersion: w.version }, admin), /kill switch/);
    assert.equal((await flags.getStatus(K)).killSwitchEngaged, true);
  } finally { delete process.env.DISABLE_PERSONALIZED_LEARNING; }
  assert.equal(await flags.isEnabledFor(K, sA), true);

  // failure recovery: cache outage falls back to MongoDB; database outage fails closed
  const origGet = cacheService.get; cacheService.get = async () => null;
  try { assert.equal(await flags.isEnabledFor(K, sA), true); } finally { cacheService.get = origGet; }
  const FeatureFlag = require('../src/models/FeatureFlag'); const origFind = FeatureFlag.findOne;
  cacheService.get = async () => null; FeatureFlag.findOne = () => { throw new Error('db down'); };
  try { assert.equal(await flags.isEnabledFor(K, sA), false); } finally { FeatureFlag.findOne = origFind; cacheService.get = origGet; }
});

test('route guard rejects non super admins', async () => {
  const layer = featureRoutes.stack[0].handle;
  let err; layer({ platformUser: { role: 'college_admin' }, user: { role: 'student' } }, {}, e => { err = e; });
  assert.equal(err.statusCode, 403);
  let ok = false; layer({ platformUser: { role: 'super_admin' } }, {}, e => { ok = !e; });
  assert.ok(ok);
});
