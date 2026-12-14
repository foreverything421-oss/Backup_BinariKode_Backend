#!/usr/bin/env node
/**
 * Additive shared-bank migration runner (plan by default; writes only with --apply).
 *
 *   node sharedBankProductionMigration.js --db <name> --manifest <reconciliation.json> --run-dir <dir>
 *        [--apply --confirm-database <name>] [--uri mongodb://...] [--stop-after-batches N]
 *
 * WRITES (apply only), all insert-only and idempotent:
 *   1. index creation on masterquestions and legacyquestionaliases
 *   2. MasterQuestion documents (legacy_grandfathered) for the reconciled original canonicals
 *   3. LegacyQuestionAlias documents (exact + identity aliases)
 * It never updates or deletes an existing document, never touches `questions`, submissions, bookmarks, assessments,
 * users or institutions, never flips a feature flag and never flushes Redis.
 *
 * Every gate below aborts the run (non-zero exit) before any further write.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const { BSON } = require('mongodb');

const arg = name => { const i = process.argv.indexOf(name); return i === -1 ? null : process.argv[i + 1]; };
const has = name => process.argv.includes(name);
const STATIC_COLLECTIONS = ['questions', 'colleges', 'departments'];          // nothing in this migration may change them
const GROWING_COLLECTIONS = ['submissions', 'savedquestions', 'assessments', 'assessmentsessions', 'assessmentregistrations'];

function writeRestricted(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.chmodSync(file, 0o600);
}
async function digest(db, name) {
  const h = crypto.createHash('sha256'); let n = 0;
  for await (const d of db.collection(name).find({}).sort({ _id: 1 })) { h.update(BSON.EJSON.stringify(d, { relaxed: false })); n++; }
  return { count: n, sha256: h.digest('hex') };
}
async function collectionCounts(db) {
  const out = {};
  for (const name of [...STATIC_COLLECTIONS, ...GROWING_COLLECTIONS, 'users', 'masterquestions', 'legacyquestionaliases']) {
    out[name] = await db.collection(name).countDocuments();
  }
  return out;
}
const gate = (report, name, ok, detail) => {
  report.gates.push({ name, ok: Boolean(ok), detail });
  if (!ok) { const err = new Error(`GATE FAILED: ${name} — ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); err.report = report; throw err; }
};

async function run({ dbName, uri, manifestPath, runDir, apply = false, confirmDatabase = null, stopAfterBatches = Infinity, allowProduction = false }) {
  if (!dbName || !manifestPath || !runDir) throw new Error('--db, --manifest and --run-dir are required.');
  if (apply && confirmDatabase !== dbName) throw new Error('--apply requires --confirm-database to repeat the exact database name.');
  const report = { startedAt: new Date().toISOString(), database: dbName, mode: apply ? 'apply' : 'plan', gates: [], phases: {} };
  const reportPath = path.join(runDir, apply ? 'apply-report.json' : 'plan-report.json');
  const save = () => writeRestricted(reportPath, report);
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    report.manifestDigest = manifest.digest;
    gate(report, 'manifest_has_expected_shape', manifest.canonicals?.length === 2021 && manifest.rows?.length === 8082 &&
      manifest.deletionAuthorized === false, { canonicals: manifest.canonicals?.length, rows: manifest.rows?.length });
    gate(report, 'manifest_names_target_database', manifest.database === dbName || !allowProduction && !/college-coding-platform/.test(dbName),
      { manifestDatabase: manifest.database, target: dbName });

    // ---- 1. Drift gate: re-derive the reconciliation from the live database and compare byte-for-byte.
    const { buildReconciliation, reconciliationDigest } = require('./canonicalReconciliation');
    const live = await buildReconciliation({ dbName, uri });
    const liveDigest = reconciliationDigest(live);
    report.liveDigest = liveDigest;
    gate(report, 'live_database_matches_reconciliation', liveDigest === manifest.digest, { liveDigest, manifestDigest: manifest.digest });
    gate(report, 'no_ambiguous_canonicals', live.canonicals.every(c => !c.ambiguity && c.eligibleForAliases), live.summary.ambiguity);

    // mongoose was connected (read-only options) by buildReconciliation; native handle for everything else.
    const db = mongoose.connection.db;
    report.countsBefore = await collectionCounts(db);
    report.digestsBefore = {};
    for (const name of STATIC_COLLECTIONS) report.digestsBefore[name] = await digest(db, name);
    gate(report, 'oist_code_0105_is_unique', (await db.collection('colleges').countDocuments({ code: '0105' })) === 1, 'exactly one college with code 0105');
    save();

    // ---- 2. Dry run of the import against live source copies (zero writes).
    const { importCanonicalMasters } = require('./canonicalMasterImport');
    const dry = await importCanonicalMasters({ manifest, apply: false });
    report.phases.mastersDryRun = dry;
    gate(report, 'masters_dry_run_clean', dry.writes === 0 && dry.eligible === 2021 && dry.created + dry.alreadyPresent === 2021, dry);
    save();
    if (!apply) { report.finishedAt = new Date().toISOString(); report.result = 'PLAN_OK_NO_WRITES'; save(); return report; }

    // ---- 3. Fresh restricted, checksummed backup of every dependency collection, verified before any write.
    const { exportSnapshot, verifySnapshot } = require('./rehearsalSnapshot');
    const backupDir = path.join(runDir, 'pre-migration-backup');
    const backup = await exportSnapshot({ uri, db: dbName, dir: backupDir });
    await verifySnapshot(backupDir);
    report.backup = { dir: backupDir, files: backup.files };
    gate(report, 'backup_verified', Object.keys(backup.files).length > 0, backup.files);
    save();

    // ---- 4. Additive writes. Indexes first so uniqueness is enforced under concurrency.
    const MasterQuestion = require('../../../models/MasterQuestion');
    const LegacyQuestionAlias = require('../../../models/LegacyQuestionAlias');
    await MasterQuestion.createIndexes();
    await LegacyQuestionAlias.createIndexes();
    report.phases.masters = await importCanonicalMasters({ manifest, apply: true, stopAfterBatches,
      checkpointPath: path.join(runDir, 'masters-checkpoint.json') });
    gate(report, 'masters_import_completed', !report.phases.masters.interrupted, report.phases.masters);
    save();

    const { applyExactAliases, applyIdentityAliases } = require('./sharedBankMigration');
    const actorId = new mongoose.Types.ObjectId();     // system actor; recorded as verifiedBy
    const exact = manifest.rows.filter(r => r.disposition === 'alias_exact_candidate').map(r => ({
      legacyQuestionId: r.legacyQuestionId, collegeId: r.collegeId, legacySlug: r.legacySlug, masterQuestionId: r.masterQuestionId,
      masterVersion: 1, contentHash: r.contentHash, testSuiteHash: r.testSuiteHash, classification: 'exact' }));
    let created = 0; let existing = 0; let batches = 0;
    for (let i = 0; i < exact.length; i += 250) {
      if (batches >= stopAfterBatches) { report.phases.aliases = { interrupted: true, created, existing, batches }; throw new Error('Interrupted by --stop-after-batches.'); }
      const r = await applyExactAliases({ preview: { rows: exact.slice(i, i + 250), nextCursor: null }, actorId, allowProduction,
        backupPath: path.join(runDir, 'alias-backups', `exact-${String(i).padStart(5, '0')}.json`),
        checkpointPath: path.join(runDir, 'alias-checkpoint.json') });
      created += r.created; existing += r.existing; batches++;
    }
    report.phases.aliases = { candidates: exact.length, created, existing, batches };
    const identity = manifest.rows.filter(r => r.disposition === 'retain_older_original_version').map(r => ({
      legacyQuestionId: r.legacyQuestionId, collegeId: r.collegeId, legacySlug: r.legacySlug, masterQuestionId: r.masterQuestionId,
      contentHash: r.contentHash, testSuiteHash: r.testSuiteHash, compatibility: r.activeAssessmentDependency ? 'assessment_pinned' : 'divergent' }));
    report.phases.identityAliases = await applyIdentityAliases({ rows: identity, actorId, allowProduction,
      backupPath: path.join(runDir, 'alias-backups', 'identity.json'), checkpointPath: path.join(runDir, 'identity-checkpoint.json') });
    save();

    // ---- 5. Post-migration verification.
    const masters = await db.collection('masterquestions').find({}).project({ masterQuestionId: 1, contentHash: 1, testSuiteHash: 1,
      status: 1, publicationState: 1, accessClass: 1, 'provenance.reviewStatus': 1 }).toArray();
    const byId = new Map(masters.map(m => [m.masterQuestionId, m]));
    const mismatched = manifest.canonicals.filter(c => { const m = byId.get(c.masterQuestionId);
      return !m || m.contentHash !== c.contentHash || m.testSuiteHash !== c.testSuiteHash; }).length;
    gate(report, 'master_count_and_hashes', masters.length === 2021 && mismatched === 0, { masters: masters.length, mismatched });
    gate(report, 'masters_not_marked_validated', masters.every(m => m.publicationState === 'legacy_grandfathered' &&
      m.provenance?.reviewStatus === 'pending' && m.accessClass === 'public_practice'), 'all legacy_grandfathered / provenance pending');
    const aliasCount = await db.collection('legacyquestionaliases').countDocuments();
    const aliasByKind = await db.collection('legacyquestionaliases').aggregate([{ $group: { _id: '$compatibility', n: { $sum: 1 } } }]).toArray();
    gate(report, 'alias_counts', aliasCount === exact.length + identity.length, { aliasCount, byKind: aliasByKind });
    let badAlias = 0;
    for await (const a of db.collection('legacyquestionaliases').find({ compatibility: 'exact' })) {
      const m = byId.get(a.masterQuestionId);
      if (!m || m.contentHash !== a.contentHash || m.testSuiteHash !== a.testSuiteHash || !a.verifiedAt) badAlias++;
    }
    gate(report, 'exact_aliases_match_master_hashes', badAlias === 0, { badAlias });
    report.digestsAfter = {};
    for (const name of STATIC_COLLECTIONS) report.digestsAfter[name] = await digest(db, name);
    for (const name of STATIC_COLLECTIONS) {
      gate(report, `unchanged:${name}`, report.digestsBefore[name].sha256 === report.digestsAfter[name].sha256 &&
        report.digestsBefore[name].count === report.digestsAfter[name].count, { before: report.digestsBefore[name], after: report.digestsAfter[name] });
    }
    report.countsAfter = await collectionCounts(db);
    for (const name of [...GROWING_COLLECTIONS, 'users']) {
      gate(report, `not_shrunk:${name}`, report.countsAfter[name] >= report.countsBefore[name], { before: report.countsBefore[name], after: report.countsAfter[name] });
    }
    report.finishedAt = new Date().toISOString();
    report.result = 'APPLY_OK';
    save();
    return report;
  } catch (error) {
    report.finishedAt = new Date().toISOString();
    report.result = 'ABORTED';
    report.error = error.message;
    save();
    throw error;
  }
}

async function main() {
  const uri = arg('--uri') || (require('dotenv').config({ path: path.join(__dirname, '../../../../.env'), quiet: true }), process.env.MONGODB_URI);
  const dbName = arg('--db');
  const report = await run({ dbName, uri, manifestPath: arg('--manifest'), runDir: arg('--run-dir'), apply: has('--apply'),
    confirmDatabase: arg('--confirm-database'), stopAfterBatches: arg('--stop-after-batches') ? Number(arg('--stop-after-batches')) : Infinity,
    allowProduction: !/^mongodb:\/\/(127\.0\.0\.1|localhost)/.test(uri) });
  console.log(JSON.stringify({ result: report.result, mode: report.mode, gates: report.gates.map(g => `${g.ok ? 'PASS' : 'FAIL'} ${g.name}`),
    masters: report.phases.masters, aliases: report.phases.aliases, identityAliases: report.phases.identityAliases }, null, 2));
}
if (require.main === module) {
  main().then(() => 0, err => { console.error(err.message); return 1; })
    .then(async code => {
      await mongoose.disconnect().catch(() => {});
      // cacheService/redis are lazily loaded for cache invalidation; release the client so the process can exit.
      const redisPath = require.resolve('../../../shared/config/redis');
      if (require.cache[redisPath]) {
        const { redis } = require.cache[redisPath].exports;
        await Promise.race([redis.quit().catch(() => {}), new Promise(r => setTimeout(r, 2000))]);
        redis.disconnect();
      }
      process.exitCode = code;
    });
}
module.exports = { run };
