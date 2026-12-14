process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('concurrent super-admin edits and concurrent migration runners converge without duplicates or lost updates', { skip: !uri }, async t => {
  await mongoose.connect(uri, { dbName: `concurrency_${process.pid}_${Date.now()}`, directConnection: true });
  const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
  const { runAsPlatform } = require('../src/shared/context/tenantContext');
  const MasterQuestion = require('../src/models/MasterQuestion'), Question = require('../src/models/Question');
  const Alias = require('../src/models/LegacyQuestionAlias'), College = require('../src/models/College');
  const Snapshot = require('../src/models/QuestionVersionSnapshot');
  const globalService = require('../src/platform/services/globalQuestion.service');
  const { importCanonicalMasters } = require('../src/scripts/question-manager/pipeline/canonicalMasterImport');
  const { applyExactAliases } = require('../src/scripts/question-manager/pipeline/sharedBankMigration');
  const { computeContentHash, computeTestSuiteHash } = require('../src/shared/policies/masterQuestionIdentity');
  await Promise.all([MasterQuestion.init(), Alias.init(), Snapshot.init(), Question.init()]);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'concurrency-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  await t.test('five simultaneous edits of one version: exactly one wins, no lost update, one snapshot', async () => {
    const root = id => ({ _id: new mongoose.Types.ObjectId(), role: 'super_admin' });
    const draft = await globalService.create(root(), { masterQuestionId: 'mq_race', title: 'Race Question',
      description: 'A draft used to test concurrent version edits.', difficulty: 'Easy' });
    const results = await Promise.allSettled([1, 2, 3, 4, 5].map(n => globalService.update(root(), 'mq_race', { expectedVersion: 1, title: `Edit ${n} wins?` })));
    const ok = results.filter(r => r.status === 'fulfilled'), bad = results.filter(r => r.status === 'rejected');
    assert.equal(ok.length, 1);
    assert.equal(bad.length, 4);
    for (const r of bad) assert.match(r.reason.message, /version conflict/i);
    const row = await MasterQuestion.findOne({ masterQuestionId: 'mq_race' }).lean();
    assert.equal(row.version, 2);
    assert.equal(row.title, ok[0].value.title);
    assert.equal(await Snapshot.countDocuments({ masterQuestionId: 'mq_race', version: 1 }), 1);
    assert.equal(await Snapshot.countDocuments({ masterQuestionId: 'mq_race', version: 2 }), 0);
  });

  const college = await runAsPlatform(async () => await College.create({ name: 'Race College', slug: 'race-college', code: 'race' }));
  const source = await runAsPlatform(async () => await Question.create({ collegeId: college._id, title: 'Concurrent Master', slug: 'concurrent-master',
    description: 'Legacy copy that two migration runners import at once.', difficulty: 'Easy', status: 'published',
    testCases: [{ input: 'a', expectedOutput: 'b', isHidden: false }, { input: 'c', expectedOutput: 'd', isHidden: true }] }));
  const hashes = { contentHash: computeContentHash(source.toObject()), testSuiteHash: computeTestSuiteHash(source.toObject()) };
  const canonical = { canonicalKey: 'concurrent master', masterQuestionId: 'mq_concurrent-master', basis: 'unrepaired_original',
    sourceLegacyQuestionId: String(source._id), eligibleForAliases: true, ambiguity: null, ...hashes };
  const manifest = { canonicals: [canonical] };

  await t.test('two migration runners importing the same master: one document, both runs succeed', async () => {
    const [a, b] = await Promise.all([importCanonicalMasters({ manifest, apply: true }), importCanonicalMasters({ manifest, apply: true })]);
    assert.equal(a.created + b.created + a.alreadyPresent + b.alreadyPresent, 2);
    assert.equal(await MasterQuestion.countDocuments({ masterQuestionId: 'mq_concurrent-master' }), 1);
  });

  await t.test('two alias runners applying the same candidate: one alias, both runs succeed', async () => {
    const row = { legacyQuestionId: String(source._id), collegeId: String(college._id), legacySlug: 'concurrent-master',
      masterQuestionId: 'mq_concurrent-master', masterVersion: 1, classification: 'exact', ...hashes };
    const run = n => applyExactAliases({ preview: { rows: [row], nextCursor: null }, actorId: new mongoose.Types.ObjectId(),
      backupPath: path.join(tmp, `b${n}.json`), checkpointPath: path.join(tmp, `c${n}.json`) });
    const results = await Promise.all([run(1), run(2), run(3)]);
    assert.equal(results.reduce((n, r) => n + r.created, 0), 1);
    assert.equal(await Alias.countDocuments({ legacyQuestionId: source._id }), 1);
  });
});
