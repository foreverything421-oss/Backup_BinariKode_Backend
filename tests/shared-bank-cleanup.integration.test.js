process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'cleanup-test-'));
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
  fs.rmSync(temp, { recursive: true, force: true });
});

test('duplicate cleanup: dry run, strict eligibility, approval gates, backup-first batches, idempotence and restore', { skip: !uri }, async () => {
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/);
  const dbName = `cleanup_${process.pid}_${Date.now()}`;
  await mongoose.connect(uri, { dbName, directConnection: true });
  const { runAsPlatform, runWithTenantContext } = require('../src/shared/context/tenantContext');
  const College = require('../src/models/College'), Question = require('../src/models/Question');
  const MasterQuestion = require('../src/models/MasterQuestion'), Alias = require('../src/models/LegacyQuestionAlias');
  const Submission = require('../src/models/Submission');
  const { computeContentHash, computeTestSuiteHash } = require('../src/shared/policies/masterQuestionIdentity');
  const cleanup = require('../src/scripts/question-manager/pipeline/sharedBankDuplicateCleanup');
  await Promise.all([Alias.init(), MasterQuestion.init()]);

  const content = { title: 'Cleanup Echo', description: 'Echo the answer back with the required prefix.', difficulty: 'Easy',
    testCases: [{ input: 'a', expectedOutput: 'answer:a', disclosure: 'public_sample' }, { input: 'b', expectedOutput: 'answer:b', disclosure: 'protected' }] };
  const f = await runAsPlatform(async () => {
    const oist = await College.create({ name: 'Real Institution', slug: 'real', code: '0105' });
    const t1 = await College.create({ name: 'Test One', slug: 't1', code: 't1' });
    const master = await MasterQuestion.create({ ...content, masterQuestionId: 'mq_cleanup-echo', slug: 'cleanup-echo',
      status: 'published', publicationState: 'legacy_grandfathered', accessClass: 'public_practice' });
    const mk = async (college, slug, extra = {}, alias = true) => {
      const q = await Question.create({ ...content, collegeId: college._id, slug, status: 'published', ...extra });
      if (alias) await Alias.create({ legacyQuestionId: q._id, collegeId: college._id, masterQuestionId: master.masterQuestionId,
        masterVersion: 1, contentHash: computeContentHash(q.toObject()), testSuiteHash: computeTestSuiteHash(q.toObject()),
        compatibility: 'exact', verifiedAt: new Date() });
      return q;
    };
    return { oist, t1, master,
      eligible: await mk(t1, 'c-eligible'), eligible2: await mk(t1, 'c-eligible-2'),
      referenced: await mk(t1, 'c-referenced'), inAssessment: await mk(t1, 'c-assessment'),
      diverged: await mk(t1, 'c-diverged'), noAlias: await mk(t1, 'c-noalias', {}, false),
      realInstitution: await mk(oist, 'c-real') };
  });
  const user = new mongoose.Types.ObjectId();
  await runWithTenantContext({ collegeId: f.t1._id }, async () => Submission.create({ collegeId: f.t1._id, questionId: f.referenced._id,
    studentId: user, mode: 'practice', sourceCode: 'x', language: 'python', status: 'accepted' }));
  await mongoose.connection.db.collection('assessments').insertOne({ collegeId: f.t1._id, title: 'A', questions: [{ questionId: f.inAssessment._id }] });
  await mongoose.connection.db.collection('questions').updateOne({ _id: f.diverged._id }, { $set: { description: 'Changed after alias creation.' } });

  const row = (q, college) => ({ legacyQuestionId: String(q._id), collegeId: String(college._id), masterQuestionId: 'mq_cleanup-echo',
    disposition: 'alias_exact_candidate', contentHash: computeContentHash(q.toObject()), testSuiteHash: computeTestSuiteHash(q.toObject()) });
  const manifest = { digest: 'digest-abc', rows: [row(f.eligible, f.t1), row(f.eligible2, f.t1), row(f.referenced, f.t1), row(f.inAssessment, f.t1),
    { ...row(f.diverged, f.t1), contentHash: computeContentHash(f.diverged.toObject()) }, row(f.noAlias, f.t1), row(f.realInstitution, f.oist)] };
  const count = () => mongoose.connection.db.collection('questions').countDocuments();
  const total = await count();

  // --- dry run: exactly the two clean copies; zero writes
  const plan = await cleanup.planCleanup({ manifest });
  assert.equal(plan.writes, 0);
  assert.deepEqual(plan.candidates.map(c => c.legacyQuestionId).sort(), [String(f.eligible._id), String(f.eligible2._id)].sort());
  assert.equal(plan.retained.has_references, 2, 'submission-referenced and assessment-referenced copies retained');
  assert.equal(plan.retained.content_diverged_from_master, 1);
  assert.equal(plan.retained.no_verified_exact_alias, 1);
  assert.equal(plan.retained.real_or_unknown_institution, 1, 'OIST 0105 copies are never eligible');
  assert.equal(await count(), total);

  // --- approval / confirmation gates (each refuses BEFORE any write)
  const approval = { destructive: true, approvedBy: 'owner', approvedAt: new Date().toISOString(), database: dbName,
    manifestDigest: 'digest-abc', collegeCodes: ['t1'], maxDeletions: 10, soakDaysConfirmed: 30 };
  const run = name => path.join(temp, name);
  const base = { manifest, approval, confirmDatabase: dbName, runDir: run('r0'), uri, dbName };
  await assert.rejects(cleanup.applyCleanup({ ...base, confirmDatabase: 'other' }), /confirm-database/);
  await assert.rejects(cleanup.applyCleanup({ ...base, uri: 'mongodb+srv://x@y/' }), /allow-production/);
  for (const [bad, msg] of [[{ destructive: false }, /destructive/], [{ database: 'zzz' }, /database/], [{ manifestDigest: 'no' }, /manifestDigest/],
    [{ collegeCodes: ['t1', '0105'] }, /0105/], [{ maxDeletions: 0 }, /maxDeletions/], [{ soakDaysConfirmed: 29 }, /soakDaysConfirmed/],
    [{ approvedBy: '' }, /approvedBy/], [{ collegeCodes: [] }, /collegeCodes/]]) {
    await assert.rejects(cleanup.applyCleanup({ ...base, approval: { ...approval, ...bad } }), msg);
  }
  // Soak override: explicit, attributable, complete; never combined with a (false) confirmation.
  const ov = { approved: true, approvedBy: 'owner', approvedAt: new Date().toISOString(), reason: 'owner accepted no-soak cleanup', acknowledgesNoSoak: true };
  const noSoak = { ...approval, soakDaysConfirmed: 0 };
  assert.doesNotThrow(() => cleanup.validateApproval({ ...noSoak, soakOverride: ov }, { dbName, manifest: { digest: 'digest-abc' } }));
  for (const bad of [{ approved: false }, { approvedBy: 'someone-else' }, { reason: 'short' }, { acknowledgesNoSoak: false }, { approvedAt: 'x' }]) {
    assert.throws(() => cleanup.validateApproval({ ...noSoak, soakOverride: { ...ov, ...bad } }, { dbName, manifest: { digest: 'digest-abc' } }), /soak/i);
  }
  assert.throws(() => cleanup.validateApproval({ ...approval, soakOverride: ov }, { dbName, manifest: { digest: 'digest-abc' } }), /must not be combined/);
  await assert.rejects(cleanup.applyCleanup({ ...base, approval: { ...approval, maxDeletions: 1 } }), /above approved maxDeletions/);
  await assert.rejects(cleanup.applyCleanup({ ...base, batchSize: 101 }), /batchSize/);
  assert.equal(await count(), total, 'refused runs delete nothing');
  assert.equal(fs.existsSync(run('r0')), false, 'refused runs create no run directory');

  // --- interrupted after one batch, then resumed
  const first = await cleanup.applyCleanup({ ...base, runDir: run('r1'), batchSize: 1, stopAfterBatches: 1 });
  assert.equal(first.summary.deleted, 1);
  assert.equal(await count(), total - 1);
  const aliasesBefore = await Alias.countDocuments();
  const second = await cleanup.applyCleanup({ ...base, runDir: run('r1'), batchSize: 1 });
  assert.equal(second.result, 'APPLY_OK');
  assert.equal(await count(), total - 2);
  assert.equal(second.batches.length, 2);
  for (const b of second.batches) assert.equal(fs.statSync(path.join(run('r1'), b.file)).mode & 0o777, 0o600);
  assert.equal(fs.statSync(path.join(run('r1'), 'cleanup-manifest.json')).mode & 0o777, 0o600);
  assert.equal(await Alias.countDocuments(), aliasesBefore, 'aliases are never deleted');
  assert.equal(await MasterQuestion.countDocuments(), 1);
  const present = id => mongoose.connection.db.collection('questions').countDocuments({ _id: id });
  assert.equal(await present(f.eligible._id), 0);
  assert.equal(await present(f.eligible2._id), 0);
  for (const keep of [f.referenced, f.inAssessment, f.diverged, f.noAlias, f.realInstitution]) assert.equal(await present(keep._id), 1);

  // --- idempotent rerun deletes nothing and never overwrites earlier backups
  const rerun = await cleanup.applyCleanup({ ...base, runDir: run('r1'), batchSize: 1 });
  assert.equal(rerun.summary.deleted, 0);
  assert.equal(rerun.batches.length, 2);

  // --- tampered backup is refused; intact backup restores byte-identical content
  const tamper = path.join(run('r1'), second.batches[0].file);
  const original = fs.readFileSync(tamper);
  fs.writeFileSync(tamper, Buffer.concat([original, Buffer.from(' ')]));
  await assert.rejects(cleanup.restoreCleanup({ runDir: run('r1') }), /Checksum mismatch/);
  assert.equal(await present(f.eligible._id) + await present(f.eligible2._id), 0, 'failed restore wrote nothing');
  fs.writeFileSync(tamper, original);
  const restored = await cleanup.restoreCleanup({ runDir: run('r1') });
  assert.equal(restored.restored, 2);
  assert.equal(await count(), total);
  const back = await mongoose.connection.db.collection('questions').findOne({ _id: f.eligible._id });
  assert.equal(computeContentHash(back), computeContentHash(f.eligible.toObject()));
  assert.equal(computeTestSuiteHash(back), computeTestSuiteHash(f.eligible.toObject()));
  const again = await cleanup.restoreCleanup({ runDir: run('r1') });
  assert.equal(again.restored, 0);
  assert.equal(again.alreadyPresent, 2);
});
