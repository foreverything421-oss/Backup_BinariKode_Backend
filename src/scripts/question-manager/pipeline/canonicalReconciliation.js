#!/usr/bin/env node
/**
 * READ-ONLY canonical reconciliation of legacy platform question copies.
 *
 *   node src/scripts/question-manager/pipeline/canonicalReconciliation.js \
 *     --db college-coding-platform --out .local/question-audits/canonical-reconciliation.json
 *
 * Reads only (find/count). Never creates collections or indexes, never writes to the database,
 * never persists audit records. Identity is never inferred from title or slug alone: a copy is
 * `exact` only when its content AND test-suite hashes equal the chosen canonical content and that
 * content is corroborated by an independent copy or by the recorded original snapshot / migration.
 */
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { computeContentHash, computeTestSuiteHash } = require('../../../shared/policies/masterQuestionIdentity');

const AUDITS = path.join(__dirname, '../../../../.local/question-audits');
const normalizeTitle = text => String(text || '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const arg = name => { const i = process.argv.indexOf(name); return i === -1 ? null : process.argv[i + 1]; };

function writeRestricted(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.chmodSync(file, 0o600);
}
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

/** Pure grouping/disposition logic (unit-testable without a database). */
function reconcile({ docs, originalByKey, migratedIds, dependencies = new Map() }) {
  const groups = new Map();
  for (const doc of docs) {
    if (!groups.has(doc.canonicalKey)) groups.set(doc.canonicalKey, []);
    groups.get(doc.canonicalKey).push(doc);
  }
  const rows = [];
  const canonicals = [];
  for (const [key, members] of groups) {
    const original = originalByKey.get(key) || null;
    const corrected = members.filter(m => migratedIds.has(m.legacyQuestionId));
    const tally = list => {
      const map = new Map();
      for (const m of list) {
        const id = `${m.contentHash}:${m.testSuiteHash}`;
        if (!map.has(id)) map.set(id, []);
        map.get(id).push(m);
      }
      return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
    };
    let basis;
    let chosenSet;
    let ambiguity = null;
    const correctedTally = tally(corrected);
    if (corrected.length) {
      basis = 'repaired_original';
      chosenSet = correctedTally[0];
      if (correctedTally.length > 1) ambiguity = 'corrected_copies_disagree';
    } else {
      basis = 'unrepaired_original';
      const all = tally(members);
      const originalMatch = original ? all.find(([id]) => id === `${original.contentHash}:${original.testSuiteHash}`) : null;
      chosenSet = originalMatch || all[0];
      if (!originalMatch && all.length > 1) ambiguity = 'copies_disagree_no_original_evidence';
      else if (all.length > 1 && originalMatch && all[0] !== originalMatch && all[0][1].length === originalMatch[1].length) ambiguity = 'tie_between_versions';
    }
    const [chosenId, chosenMembers] = chosenSet;
    const [contentHash, testSuiteHash] = chosenId.split(':');
    const corroboratedBy = [];
    if (chosenMembers.length > 1) corroboratedBy.push('independent_copies_agree');
    if (original && `${original.contentHash}:${original.testSuiteHash}` === chosenId) corroboratedBy.push('matches_original_snapshot');
    if (basis === 'repaired_original' && corrected.length) corroboratedBy.push('production_migration_manifest');
    const identityConfidence = ambiguity ? 'low' : corroboratedBy.length ? 'high' : 'medium';
    // A canonical with a single uncorroborated copy is a candidate, not a verified identity.
    const eligibleForAliases = !ambiguity && identityConfidence === 'high';
    const source = [...chosenMembers].sort((a, b) => a.legacyQuestionId.localeCompare(b.legacyQuestionId))[0];
    const masterQuestionId = `mq_${key.replace(/ /g, '-').slice(0, 80)}`;
    canonicals.push({ canonicalKey: key, masterQuestionId, basis, contentHash, testSuiteHash,
      sourceLegacyQuestionId: source.legacyQuestionId, sourceCollegeCode: source.collegeCode,
      copyCount: members.length, chosenCopyCount: chosenMembers.length, distinctVersions: tally(members).length,
      identityConfidence, ambiguity, eligibleForAliases, corroboratedBy,
      originalSnapshotMatches: Boolean(original && `${original.contentHash}:${original.testSuiteHash}` === chosenId) });
    for (const member of members) {
      const same = `${member.contentHash}:${member.testSuiteHash}` === chosenId;
      const dep = dependencies.get(member.legacyQuestionId) || { referenceKinds: [], protectedAssessmentReference: false };
      let disposition;
      const blockers = ['deletion_not_authorized', 'no_verified_alias_yet'];
      if (ambiguity) { disposition = 'retain_ambiguous'; blockers.push(ambiguity); }
      else if (!eligibleForAliases) { disposition = 'retain_unverified_identity'; blockers.push('identity_not_corroborated'); }
      else if (same) disposition = 'alias_exact_candidate';
      else if (original && `${member.contentHash}:${member.testSuiteHash}` === `${original.contentHash}:${original.testSuiteHash}`) {
        disposition = 'retain_older_original_version'; blockers.push('differs_from_repaired_canonical');
      } else { disposition = 'retain_divergent'; blockers.push('divergent_content'); }
      if (dep.protectedAssessmentReference) blockers.push('assessment_dependency');
      if (dep.referenceKinds.length) blockers.push('has_student_history_references');
      rows.push({ legacyQuestionId: member.legacyQuestionId, collegeId: member.collegeId, collegeCode: member.collegeCode,
        canonicalKey: key, legacySlug: member.slug, masterQuestionId, contentHash: member.contentHash, testSuiteHash: member.testSuiteHash,
        version: member.version, identityConfidence, evidence: corroboratedBy, matchesCanonical: same,
        correctedByMigration: migratedIds.has(member.legacyQuestionId), referenceKinds: dep.referenceKinds,
        activeAssessmentDependency: Boolean(dep.protectedAssessmentReference), disposition, blockers,
        eligibleForDeletion: false });
    }
  }
  return { rows, canonicals };
}

function summarize({ rows, canonicals }) {
  const count = (list, fn) => list.reduce((acc, item) => { const k = fn(item); acc[k] = (acc[k] || 0) + 1; return acc; }, {});
  return { canonicals: canonicals.length, copies: rows.length,
    canonicalBasis: count(canonicals, c => c.basis), canonicalConfidence: count(canonicals, c => c.identityConfidence),
    ambiguity: count(canonicals.filter(c => c.ambiguity), c => c.ambiguity), dispositions: count(rows, r => r.disposition),
    dispositionsByCollege: count(rows, r => `${r.collegeCode}:${r.disposition}`),
    aliasEligibleCanonicals: canonicals.filter(c => c.eligibleForAliases).length,
    eligibleForDeletion: rows.filter(r => r.eligibleForDeletion).length };
}

/** Read-only live collection + reconciliation. The caller owns (and closes) the mongoose connection. */
async function buildReconciliation({ dbName, uri }) {
  if (!dbName) throw new Error('An explicit database name is required.');
  // Read-only: no automatic index/collection creation, no writes.
  mongoose.set('autoIndex', false);
  mongoose.set('autoCreate', false);
  await mongoose.connect(uri, { dbName, autoIndex: false, autoCreate: false, maxPoolSize: 4, serverSelectionTimeoutMS: 30000,
    ...(/^mongodb:\/\/(127\.0\.0\.1|localhost)/.test(uri) ? { directConnection: true } : {}) });
  const Question = require('../../../models/Question');
  const College = require('../../../models/College');
  const { runAsPlatform } = require('../../../shared/context/tenantContext');
  const colleges = await runAsPlatform(async () => await College.find({}).select('_id code name').lean());
  const codeById = new Map(colleges.map(c => [String(c._id), c.code || null]));

  const docs = [];
  let after = null;
  for (;;) {
    const page = await runAsPlatform(async () => await Question.find({ createdBy: null, ...(after ? { _id: { $gt: after } } : {}) })
      .sort({ _id: 1 }).limit(250).lean());
    if (!page.length) break;
    for (const q of page) {
      if (q.origin && q.origin !== 'legacy_platform_copy') continue;
      docs.push({ legacyQuestionId: String(q._id), collegeId: String(q.collegeId), collegeCode: codeById.get(String(q.collegeId)) ?? null,
        slug: q.slug || null, title: q.title, canonicalKey: normalizeTitle(q.title), version: q.version || 1,
        contentHash: computeContentHash(q), testSuiteHash: computeTestSuiteHash(q) });
    }
    after = page.at(-1)._id;
  }
  const originalByKey = new Map();
  for (const item of readJson(path.join(AUDITS, 'legacy-canonical-2021.json')).items) {
    originalByKey.set(normalizeTitle(item.title), { contentHash: computeContentHash(item), testSuiteHash: computeTestSuiteHash(item) });
  }
  const migratedIds = new Set();
  for (const file of ['prod-migration-manifest-20261214.json', 'prod-migration-2-manifest-20261214.json']) {
    const m = readJson(path.join(AUDITS, file));
    for (const id of [...(m.pilotDocIds || []), ...(m.migratedDocIds || [])]) migratedIds.add(String(id));
  }
  const dependencies = new Map();
  const scopePath = path.join(AUDITS, 'shared-cleanup-scope-20261214.json');
  if (fs.existsSync(scopePath)) {
    for (const inst of readJson(scopePath).institutions) for (const r of inst.rows || []) {
      dependencies.set(r.legacyQuestionId, { referenceKinds: r.referenceKinds || [], protectedAssessmentReference: Boolean(r.protectedAssessmentReference) });
    }
  }
  const result = reconcile({ docs, originalByKey, migratedIds, dependencies });
  return { ...result, summary: summarize(result) };
}

/** Stable digest of what the migration depends on: canonical identity, chosen source and every copy's hashes. */
function reconciliationDigest({ canonicals, rows }) {
  const h = require('node:crypto').createHash('sha256');
  for (const c of [...canonicals].sort((a, b) => a.masterQuestionId.localeCompare(b.masterQuestionId))) {
    h.update(JSON.stringify([c.masterQuestionId, c.sourceLegacyQuestionId, c.contentHash, c.testSuiteHash, c.eligibleForAliases]));
  }
  for (const r of [...rows].sort((a, b) => a.legacyQuestionId.localeCompare(b.legacyQuestionId))) {
    h.update(JSON.stringify([r.legacyQuestionId, r.collegeId, r.contentHash, r.testSuiteHash, r.disposition]));
  }
  return h.digest('hex');
}

async function main() {
  const dbName = arg('--db');
  const out = arg('--out') || path.join(AUDITS, 'canonical-reconciliation.json');
  if (!dbName) throw new Error('--db <explicit database name> is required.');
  const uri = process.env.MONGODB_URI || require('dotenv').config({ path: path.join(__dirname, '../../../../.env'), quiet: true }) && process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set.');
  const result = await buildReconciliation({ dbName, uri });
  writeRestricted(out, { generatedAt: new Date().toISOString(), database: dbName, readOnly: true, databaseWrites: 0,
    deletionAuthorized: false, digest: reconciliationDigest(result), summary: result.summary, canonicals: result.canonicals, rows: result.rows });
  console.log(JSON.stringify({ out, digest: reconciliationDigest(result), summary: result.summary }, null, 2));
}

if (require.main === module) {
  main().then(() => 0, err => { console.error(err.message); return 1; })
    .then(async code => { await mongoose.disconnect().catch(() => {}); process.exitCode = code; });
}
module.exports = { reconcile, summarize, normalizeTitle, buildReconciliation, reconciliationDigest };
