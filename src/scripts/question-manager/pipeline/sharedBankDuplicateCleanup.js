#!/usr/bin/env node
'use strict';
/**
 * Retire redundant legacy platform copies that are exact duplicates of a global MasterQuestion.
 *
 *   plan     (default) read-only dry run; writes only an optional report file.
 *   apply    destructive. Requires ALL of: --confirm-database <name>, --approval-file <json>, and for a non-local
 *            URI also --allow-production. Backs up every batch (EJSON, 0600, sha256-manifested) BEFORE deleting.
 *   restore  re-inserts deleted documents from a run directory's backups (same _id), idempotent.
 *
 * Eligibility (ALL must hold, re-verified immediately before each batch is deleted):
 *   - the copy is in the reconciliation manifest as `alias_exact_candidate` and its college is NOT OIST `0105`;
 *   - it is a platform copy (no creator, origin legacy_platform_copy/absent);
 *   - its CURRENT content/test hashes (recomputed) equal the manifest, its verified `exact` alias and its master;
 *   - zero references from submissions, bookmarks, assessments, sessions, learning records, snapshots or validations.
 * Never touched: aliases, masters, divergent / assessment_pinned copies, faculty questions, OIST, any referenced copy.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const { BSON } = require('mongodb');
const { computeContentHash, computeTestSuiteHash } = require('../../../shared/policies/masterQuestionIdentity');
const { referencedLegacyIds, REAL_INSTITUTION_CODE } = require('./sharedBankCleanupScope');

const MAX_BATCH = 100;
const LOCAL_URI = /^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/;
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
const oid = v => new mongoose.Types.ObjectId(String(v));

function writeRestricted(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, content, { mode: 0o600 });
  fs.chmodSync(file, 0o600);
}

/** Pure approval validation. Throws with the first violated requirement. */
function validateApproval(approval, { dbName, manifest }) {
  const fail = m => { throw new Error(`Approval rejected: ${m}`); };
  if (!approval || typeof approval !== 'object') fail('approval file missing');
  if (approval.destructive !== true) fail('"destructive": true required');
  if (!approval.approvedBy || typeof approval.approvedBy !== 'string') fail('approvedBy required');
  if (Number.isNaN(Date.parse(approval.approvedAt))) fail('approvedAt (ISO date) required');
  if (approval.database !== dbName) fail('approval database does not match target');
  if (approval.manifestDigest !== manifest.digest) fail('approval manifestDigest does not match manifest');
  if (!Array.isArray(approval.collegeCodes) || !approval.collegeCodes.length) fail('collegeCodes required');
  if (approval.collegeCodes.includes(REAL_INSTITUTION_CODE)) fail('the real institution (0105) can never be in scope');
  if (!Number.isInteger(approval.maxDeletions) || approval.maxDeletions < 1) fail('maxDeletions (positive integer) required');
  // The 30-day soak is required unless the owner records an explicit, attributable override (never a false soakDaysConfirmed).
  const o = approval.soakOverride;
  const overridden = o && o.approved === true && o.approvedBy === approval.approvedBy && !Number.isNaN(Date.parse(o.approvedAt)) &&
    typeof o.reason === 'string' && o.reason.length >= 10 && o.acknowledgesNoSoak === true;
  if (!overridden && (!Number.isInteger(approval.soakDaysConfirmed) || approval.soakDaysConfirmed < 30)) fail('soakDaysConfirmed >= 30 required (or an explicit soakOverride)');
  if (overridden && approval.soakDaysConfirmed >= 30) fail('soakOverride must not be combined with a soak confirmation');
  return approval;
}

/**
 * Verify a set of legacy question ids; returns { eligible:[rows], retained:{reason:count}, retainedIds }.
 * Reads only. `rows` are manifest rows (disposition alias_exact_candidate) for the given ids.
 */
async function verifyCandidates(db, manifestRows, collegeById) {
  const retained = {}; const eligible = [];
  const keep = (reason, id) => { retained[reason] = (retained[reason] || 0) + 1; return id; };
  const ids = manifestRows.map(r => oid(r.legacyQuestionId));
  const [questions, aliases] = await Promise.all([
    db.collection('questions').find({ _id: { $in: ids } }).toArray(),
    db.collection('legacyquestionaliases').find({ legacyQuestionId: { $in: ids } }).toArray(),
  ]);
  const qById = new Map(questions.map(q => [String(q._id), q]));
  const aById = new Map(aliases.map(a => [String(a.legacyQuestionId), a]));
  const masters = await db.collection('masterquestions').find({
    masterQuestionId: { $in: [...new Set(manifestRows.map(r => r.masterQuestionId))] } }).toArray();
  const mById = new Map(masters.map(m => [m.masterQuestionId, m]));

  const stage = [];
  for (const row of manifestRows) {
    const id = row.legacyQuestionId; const college = collegeById.get(row.collegeId);
    if (row.disposition !== 'alias_exact_candidate') { keep('not_exact_candidate', id); continue; }
    if (!college || college.code === REAL_INSTITUTION_CODE) { keep('real_or_unknown_institution', id); continue; }
    const q = qById.get(id); const a = aById.get(id); const m = mById.get(row.masterQuestionId);
    if (!q) { keep('already_absent', id); continue; }
    if (String(q.collegeId) !== row.collegeId) { keep('college_mismatch', id); continue; }
    if (q.createdBy || (q.origin && q.origin !== 'legacy_platform_copy')) { keep('not_platform_copy', id); continue; }
    if (!a || a.compatibility !== 'exact' || !a.verifiedAt || String(a.collegeId) !== row.collegeId ||
        a.masterQuestionId !== row.masterQuestionId) { keep('no_verified_exact_alias', id); continue; }
    if (!m || m.status !== 'published') { keep('master_missing_or_unpublished', id); continue; }
    const ch = computeContentHash(q); const th = computeTestSuiteHash(q);
    // Corrected-by-migration rows legitimately differ from the original manifest hash only if the copy was repaired:
    // the authoritative comparison is the live copy vs its alias vs the live master, all recomputed.
    if (ch !== a.contentHash || th !== a.testSuiteHash || computeContentHash(m) !== ch || computeTestSuiteHash(m) !== th ||
        row.contentHash !== ch || row.testSuiteHash !== th) { keep('content_diverged_from_master', id); continue; }
    stage.push({ row, q });
  }
  // References are checked per college (bounded id lists).
  const byCollege = new Map();
  for (const s of stage) { const k = s.row.collegeId; (byCollege.get(k) || byCollege.set(k, []).get(k)).push(s); }
  for (const [collegeId, list] of byCollege) {
    const referenced = await referencedLegacyIds(oid(collegeId), list.map(s => s.q._id));
    for (const s of list) {
      if (referenced.has(String(s.q._id))) keep('has_references', s.row.legacyQuestionId);
      else eligible.push({ legacyQuestionId: s.row.legacyQuestionId, collegeId, collegeCode: collegeById.get(collegeId).code,
        masterQuestionId: s.row.masterQuestionId });
    }
  }
  return { eligible, retained };
}

async function loadColleges(db) {
  const colleges = await db.collection('colleges').find({}, { projection: { code: 1, name: 1 } }).toArray();
  return new Map(colleges.map(c => [String(c._id), { code: c.code, name: c.name }]));
}

/** Read-only dry run. Returns totals; never writes. */
async function planCleanup({ manifest, collegeCodes = null, batchSize = 250 } = {}) {
  const db = mongoose.connection.db;
  const colleges = await loadColleges(db);
  const wanted = collegeCodes ? new Set(collegeCodes) : null;
  const rows = manifest.rows.filter(r => r.disposition === 'alias_exact_candidate' &&
    (!wanted || wanted.has(colleges.get(r.collegeId)?.code)));
  const retained = {}; const eligible = [];
  for (let i = 0; i < rows.length; i += batchSize) {
    const r = await verifyCandidates(db, rows.slice(i, i + batchSize), colleges);
    eligible.push(...r.eligible);
    for (const [k, v] of Object.entries(r.retained)) retained[k] = (retained[k] || 0) + v;
  }
  const perCollege = {};
  for (const e of eligible) perCollege[e.collegeCode] = (perCollege[e.collegeCode] || 0) + 1;
  return { mode: 'plan', writes: 0, considered: rows.length, eligible: eligible.length, perCollege, retained, candidates: eligible };
}

async function exportBatch(db, ids, file) {
  const docs = await db.collection('questions').find({ _id: { $in: ids } }).sort({ _id: 1 }).toArray();
  const body = docs.map(d => BSON.EJSON.stringify(d, { relaxed: false })).join('\n') + '\n';
  writeRestricted(file, body);
  return { count: docs.length, sha256: sha(Buffer.from(body)) };
}

/**
 * Destructive. See header. `readOnlyGuard` throws before ANY write if a precondition fails.
 */
async function applyCleanup({ manifest, approval, confirmDatabase, runDir, uri, dbName, allowProduction = false,
  batchSize = MAX_BATCH, stopAfterBatches = Infinity } = {}) {
  if (confirmDatabase !== dbName) throw new Error('--confirm-database must equal the target database name.');
  if (!LOCAL_URI.test(uri || '') && !allowProduction) throw new Error('Non-local target requires --allow-production.');
  validateApproval(approval, { dbName, manifest });
  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > MAX_BATCH) throw new Error(`batchSize must be 1..${MAX_BATCH}.`);
  if (!runDir) throw new Error('A restricted run directory is required.');
  const db = mongoose.connection.db;
  const manifestPath = path.join(runDir, 'cleanup-manifest.json');
  const colleges = await loadColleges(db);
  const before = {};
  for (const n of ['questions', 'legacyquestionaliases', 'masterquestions', 'submissions', 'savedquestions', 'assessments',
    'assessmentsessions', 'assessmentregistrations', 'users', 'colleges']) before[n] = await db.collection(n).countDocuments();

  const plan = await planCleanup({ manifest, collegeCodes: approval.collegeCodes });
  if (plan.eligible > approval.maxDeletions) throw new Error(`Plan has ${plan.eligible} candidates, above approved maxDeletions ${approval.maxDeletions}.`);
  const state = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : { database: dbName,
    startedAt: new Date().toISOString(), approvedBy: approval.approvedBy, manifestDigest: manifest.digest, batches: [] };
  const done = new Set(state.batches.flatMap(b => b.ids));
  const todo = plan.candidates.filter(c => !done.has(c.legacyQuestionId));
  const rowById = new Map(manifest.rows.map(r => [r.legacyQuestionId, r]));
  let deleted = 0; let restoredAfterRace = 0; let batches = 0;
  for (let i = 0; i < todo.length; i += batchSize) {
    if (batches >= stopAfterBatches) { state.interrupted = true; break; }
    // Re-verify this exact batch NOW (state may have changed since planning).
    const fresh = await verifyCandidates(db, todo.slice(i, i + batchSize).map(c => rowById.get(c.legacyQuestionId)), colleges);
    if (!fresh.eligible.length) continue;
    const ids = fresh.eligible.map(c => oid(c.legacyQuestionId));
    const n = String(state.batches.length + 1).padStart(5, '0');
    const file = path.join(runDir, 'backups', `questions-batch-${n}.ejson`);
    if (fs.existsSync(file)) throw new Error(`Refusing to overwrite existing backup ${file}.`);
    const backup = await exportBatch(db, ids, file);
    if (backup.count !== ids.length) throw new Error('Backup count differs from batch size; aborting before delete.');
    const entry = { n, file: path.relative(runDir, file), sha256: backup.sha256, count: backup.count,
      ids: ids.map(String), at: new Date().toISOString() };
    state.batches.push(entry); writeRestricted(manifestPath, JSON.stringify(state, null, 2));   // backup recorded BEFORE delete
    const collegeIds = [...new Set(fresh.eligible.map(c => c.collegeId))].map(oid);
    const res = await db.collection('questions').deleteMany({ _id: { $in: ids }, collegeId: { $in: collegeIds } });
    entry.deleted = res.deletedCount; deleted += res.deletedCount;
    // Race guard: a reference created between verification and deletion => put those documents straight back.
    const lateRefs = new Set();
    for (const cid of collegeIds) {
      const mine = fresh.eligible.filter(c => c.collegeId === String(cid)).map(c => oid(c.legacyQuestionId));
      for (const r of await referencedLegacyIds(cid, mine)) lateRefs.add(r);
    }
    if (lateRefs.size) {
      const docs = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => BSON.EJSON.parse(l, { relaxed: false }))
        .filter(d => lateRefs.has(String(d._id)));
      if (docs.length) { await db.collection('questions').insertMany(docs, { ordered: false }).catch(e => { if (e.code !== 11000) throw e; }); }
      restoredAfterRace += docs.length; entry.restoredAfterRace = docs.map(d => String(d._id));
    }
    writeRestricted(manifestPath, JSON.stringify(state, null, 2));
    batches++;
  }
  const after = {};
  for (const n of Object.keys(before)) after[n] = await db.collection(n).countDocuments();
  const net = deleted - restoredAfterRace;
  const checks = {
    questionsDecreasedByNetDeleted: after.questions === before.questions - net,
    aliasesUnchanged: after.legacyquestionaliases === before.legacyquestionaliases,
    mastersUnchanged: after.masterquestions === before.masterquestions,
    otherCollectionsNotShrunk: ['submissions', 'savedquestions', 'assessments', 'assessmentsessions', 'assessmentregistrations',
      'users', 'colleges'].every(n => after[n] >= before[n]),
  };
  state.finishedAt = new Date().toISOString(); state.result = Object.values(checks).every(Boolean) ? 'APPLY_OK' : 'VERIFY_FAILED';
  state.summary = { deleted, restoredAfterRace, batches, before, after, checks, retained: plan.retained };
  writeRestricted(manifestPath, JSON.stringify(state, null, 2));
  return state;
}

/** Re-insert every backed-up document (idempotent). Verifies each backup file checksum first. */
async function restoreCleanup({ runDir } = {}) {
  const db = mongoose.connection.db;
  const state = JSON.parse(fs.readFileSync(path.join(runDir, 'cleanup-manifest.json'), 'utf8'));
  if (state.database !== db.databaseName) throw new Error('Backup belongs to a different database.');
  let restored = 0; let alreadyPresent = 0;
  for (const b of state.batches) {
    const file = path.join(runDir, b.file); const buf = fs.readFileSync(file);
    if (sha(buf) !== b.sha256) throw new Error(`Checksum mismatch for ${b.file}; refusing to restore.`);
    const docs = buf.toString('utf8').split('\n').filter(Boolean).map(l => BSON.EJSON.parse(l, { relaxed: false }));
    if (docs.length !== b.count) throw new Error(`Backup ${b.file} count mismatch.`);
    try {
      const r = await db.collection('questions').insertMany(docs, { ordered: false });
      restored += r.insertedCount;
    } catch (e) {
      if (e.code !== 11000 && !e.writeErrors) throw e;
      restored += e.result?.insertedCount ?? e.insertedCount ?? 0;
      alreadyPresent += (e.writeErrors || []).length;
    }
  }
  return { restored, alreadyPresent, batches: state.batches.length };
}

async function main() {
  const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
  const has = n => process.argv.includes(n);
  const mode = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'plan';
  const dbName = arg('--db'); if (!dbName) throw new Error('--db required');
  const uri = arg('--uri') || (require('dotenv').config({ path: path.join(__dirname, '../../../../.env'), quiet: true }), process.env.MONGODB_URI);
  mongoose.set('autoIndex', false); mongoose.set('autoCreate', false);
  await mongoose.connect(uri, { dbName, autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 30000,
    ...(LOCAL_URI.test(uri) ? { directConnection: true } : {}) });
  try {
    const manifest = arg('--manifest') ? JSON.parse(fs.readFileSync(arg('--manifest'), 'utf8')) : null;
    if (mode === 'plan') {
      const codes = arg('--colleges') ? arg('--colleges').split(',') : null;
      const r = await planCleanup({ manifest, collegeCodes: codes });
      const { candidates, ...summary } = r;
      if (arg('--out')) writeRestricted(arg('--out'), JSON.stringify(r, null, 2));
      console.log(JSON.stringify(summary, null, 2));
    } else if (mode === 'apply') {
      const approval = JSON.parse(fs.readFileSync(arg('--approval-file'), 'utf8'));
      const r = await applyCleanup({ manifest, approval, confirmDatabase: arg('--confirm-database'), runDir: arg('--run-dir'), uri, dbName,
        allowProduction: has('--allow-production'), batchSize: arg('--batch-size') ? Number(arg('--batch-size')) : MAX_BATCH,
        stopAfterBatches: arg('--stop-after-batches') ? Number(arg('--stop-after-batches')) : Infinity });
      console.log(JSON.stringify({ result: r.result, summary: r.summary }, null, 2));
      if (r.result !== 'APPLY_OK') process.exitCode = 1;
    } else if (mode === 'restore') {
      if (arg('--confirm-database') !== dbName) throw new Error('--confirm-database must equal the target database name.');
      if (!LOCAL_URI.test(uri) && !has('--allow-production')) throw new Error('Non-local target requires --allow-production.');
      console.log(JSON.stringify(await restoreCleanup({ runDir: arg('--run-dir') }), null, 2));
    } else throw new Error('mode must be plan | apply | restore');
  } finally {
    await mongoose.disconnect().catch(() => {});
    const redisPath = require.resolve('../../../shared/config/redis');
    if (require.cache[redisPath]) {
      const { redis } = require.cache[redisPath].exports;
      await Promise.race([redis.quit().catch(() => {}), new Promise(r => setTimeout(r, 2000))]);
      redis.disconnect();
    }
  }
}

if (require.main === module) main().catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { validateApproval, verifyCandidates, planCleanup, applyCleanup, restoreCleanup };
