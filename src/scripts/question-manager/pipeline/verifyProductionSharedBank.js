#!/usr/bin/env node
'use strict';
/**
 * Independent READ-ONLY verification of the shared-bank migration. Recomputes hashes from stored content
 * (does not trust stored hash fields) and cross-checks aliases against the reconciliation manifest and the
 * pre-migration backup. Usage: --db <name> --manifest <file> --backup-dir <dir> --out <file>
 * Every read failure throws; nothing is treated as zero.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const readline = require('node:readline');
const mongoose = require('mongoose');
const { computeContentHash, computeTestSuiteHash } = require('../../../shared/policies/masterQuestionIdentity');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
async function backupIds(file) {
  const ids = new Map();
  const rl = readline.createInterface({ input: fs.createReadStream(file) });
  for await (const line of rl) { if (!line.trim()) continue; const d = JSON.parse(line); const id = (d._id?.$oid) || d._id; ids.set(String(id), sha(line)); }
  return ids;
}

async function main() {
  require('dotenv').config({ path: path.join(__dirname, '../../../../.env'), quiet: true });
  const dbName = arg('--db'); const manifest = JSON.parse(fs.readFileSync(arg('--manifest'), 'utf8'));
  // Strictly read-only: never let mongoose create indexes/collections on the target.
  mongoose.set('autoIndex', false); mongoose.set('autoCreate', false);
  await mongoose.connect(process.env.MONGODB_URI, { dbName, autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 20000 });
  const db = mongoose.connection.db; const checks = []; const ck = (name, ok, detail) => { checks.push({ name, ok: !!ok, detail }); };
  const count = n => db.collection(n).countDocuments();

  const counts = {}; for (const n of ['questions', 'masterquestions', 'legacyquestionaliases', 'colleges', 'departments', 'users', 'submissions',
    'savedquestions', 'assessments', 'assessmentsessions', 'assessmentregistrations', 'questionversionsnapshots', 'questionavailabilityoverrides']) {
    counts[n] = await db.listCollections({ name: n }).hasNext() ? await count(n) : null; }

  // Masters: recompute hashes from stored content.
  const byId = new Map(); let hashBad = 0; let dup = 0; let notDormant = 0; let shape = 0;
  for await (const m of db.collection('masterquestions').find({})) {
    if (byId.has(m.masterQuestionId)) dup++;
    byId.set(m.masterQuestionId, m);
    if (computeContentHash(m) !== m.contentHash || computeTestSuiteHash(m) !== m.testSuiteHash) hashBad++;
    if (m.publicationState !== 'legacy_grandfathered' || m.provenance?.reviewStatus !== 'pending' || m.provenance?.source !== 'unknown') notDormant++;
    if (m.status !== 'published' || m.accessClass !== 'public_practice') shape++;
  }
  ck('masters_count_2021', byId.size === 2021 && counts.masterquestions === 2021, { distinct: byId.size, total: counts.masterquestions });
  ck('masters_unique_ids', dup === 0, { dup });
  ck('masters_recomputed_hashes_match_stored', hashBad === 0, { hashBad });
  const man = new Map(manifest.canonicals.map(c => [c.masterQuestionId, c]));
  let manBad = 0; for (const [id, c] of man) { const m = byId.get(id); if (!m || computeContentHash(m) !== c.contentHash || computeTestSuiteHash(m) !== c.testSuiteHash) manBad++; }
  ck('masters_match_manifest_recomputed', manBad === 0 && man.size === byId.size, { manBad });
  ck('masters_not_marked_approved_or_validated', notDormant === 0, { notDormant });
  ck('masters_equal_existing_access_shape', shape === 0, { shape });

  // Aliases: each manifest row <-> exactly one alias with correct college/master/compat.
  const rowById = new Map(manifest.rows.map(r => [r.legacyQuestionId, r]));
  const kinds = {}; let aliasBad = 0; let aliasSeen = 0; const seen = new Set();
  const legacyQ = new Map();
  for await (const q of db.collection('questions').find({ _id: { $in: manifest.rows.map(r => new mongoose.Types.ObjectId(r.legacyQuestionId)) } }, { projection: { collegeId: 1 } })) legacyQ.set(String(q._id), String(q.collegeId));
  for await (const a of db.collection('legacyquestionaliases').find({})) {
    aliasSeen++; kinds[a.compatibility] = (kinds[a.compatibility] || 0) + 1;
    const lid = String(a.legacyQuestionId); const r = rowById.get(lid); const m = byId.get(a.masterQuestionId);
    const want = r?.disposition === 'retain_older_original_version' ? (r.activeAssessmentDependency ? 'assessment_pinned' : 'divergent') : 'exact';
    if (seen.has(lid) || !r || !m || String(a.collegeId) !== r.collegeId || legacyQ.get(lid) !== r.collegeId ||
        a.masterQuestionId !== r.masterQuestionId || a.compatibility !== want) aliasBad++;
    if (want === 'exact' && (a.contentHash !== m?.contentHash || a.testSuiteHash !== m?.testSuiteHash)) aliasBad++;
    seen.add(lid);
  }
  ck('aliases_total_8082_one_per_legacy_copy', aliasSeen === 8082 && seen.size === 8082 && manifest.rows.length === 8082, { aliasSeen, distinct: seen.size });
  ck('alias_kinds', kinds.exact === 8048 && kinds.divergent === 30 && kinds.assessment_pinned === 4, kinds);
  ck('aliases_match_manifest_college_master_compat', aliasBad === 0, { aliasBad });

  // Legacy docs vs pre-migration backup: no deletion, no modification.
  const bdir = arg('--backup-dir'); const bq = await backupIds(path.join(bdir, 'questions.ndjson'));
  let missing = 0; let changed = 0; let checked = 0;
  for await (const q of db.collection('questions').find({ _id: { $in: [...bq.keys()].map(k => new mongoose.Types.ObjectId(k)) } })) {
    checked++;
  }
  missing = bq.size - checked;
  ck('all_pre_migration_questions_still_present', missing === 0 && counts.questions >= bq.size, { backup: bq.size, present: checked, now: counts.questions });
  // Content-level: reconciliation digest recomputed from live data must still equal the manifest digest.
  const { buildReconciliation, reconciliationDigest } = require('./canonicalReconciliation');
  const live = await buildReconciliation({ dbName, uri: process.env.MONGODB_URI });
  ck('legacy_content_unmodified_live_digest_equals_manifest', reconciliationDigest(live) === manifest.digest, { live: reconciliationDigest(live), manifest: manifest.digest });

  // OIST
  const oist = await db.collection('colleges').findOne({ code: '0105' });
  let oistInfo = null;
  if (oist) {
    const subs = await db.collection('submissions').countDocuments({ collegeId: oist._id });
    const aliasesO = await db.collection('legacyquestionaliases').countDocuments({ collegeId: oist._id });
    oistInfo = { id: String(oist._id), submissions: subs, aliases: aliasesO,
      bookmarks: await db.collection('savedquestions').countDocuments({ collegeId: oist._id }) };
    // every question referenced by OIST submissions still exists
    const qids = await db.collection('submissions').distinct('questionId', { collegeId: oist._id });
    const present = await db.collection('questions').countDocuments({ _id: { $in: qids } });
    oistInfo.distinctQuestionsReferenced = qids.length; oistInfo.stillPresent = present;
    ck('oist_references_intact', present === qids.length, oistInfo);
  } else ck('oist_found', false, null);

  const stats = {}; for (const n of ['questions', 'masterquestions', 'legacyquestionaliases']) {
    const s = await db.command({ collStats: n }); stats[n] = { count: s.count, size: s.size, storageSize: s.storageSize, totalIndexSize: s.totalIndexSize }; }
  const dbs = await db.command({ dbStats: 1 });
  const idx = {}; for (const n of ['masterquestions', 'legacyquestionaliases']) idx[n] = (await db.collection(n).indexes()).map(i => ({ name: i.name, unique: !!i.unique }));

  const report = { verifiedAt: new Date().toISOString(), database: dbName, readOnly: true, counts, checks, oist: oistInfo, stats,
    dbStats: { dataSize: dbs.dataSize, storageSize: dbs.storageSize, indexSize: dbs.indexSize }, indexes: idx,
    result: checks.every(c => c.ok) ? 'VERIFIED' : 'FAILED' };
  const out = arg('--out'); fs.mkdirSync(path.dirname(out), { recursive: true, mode: 0o700 }); fs.writeFileSync(out, JSON.stringify(report, null, 2), { mode: 0o600 });
  console.log(JSON.stringify({ result: report.result, counts, checks: checks.map(c => `${c.ok ? 'PASS' : 'FAIL'} ${c.name} ${JSON.stringify(c.detail)}`), stats, dbStats: report.dbStats, indexes: idx }, null, 2));
  await mongoose.disconnect();
  return report.result === 'VERIFIED' ? 0 : 1;
}
main().then(c => { process.exitCode = c; }, e => { console.error(e.message); process.exitCode = 2; });
