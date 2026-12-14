/**
 * Additive import of reconciled ORIGINAL canonical questions into MasterQuestion.
 *
 * - Source of content is the chosen existing platform copy (never regenerated, never re-authored).
 * - Every master is `legacy_grandfathered` (practice continuity only). Nothing is marked `approved`,
 *   reviewed, or Judge0-validated; provenance review stays `pending`.
 * - Writes only to MasterQuestion (insert-only). Existing Question documents are never modified.
 * - Idempotent: an existing master must carry the identical content/test-suite hash or the run stops.
 * - Resumable: progress is checkpointed after each bounded batch (restricted 0600 file).
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const MasterQuestion = require('../../../models/MasterQuestion');
const Question = require('../../../models/Question');
const { runAsPlatform } = require('../../../shared/context/tenantContext');
const { computeContentHash, computeTestSuiteHash } = require('../../../shared/policies/masterQuestionIdentity');
const { disclosureOf } = require('../../../shared/policies/testCasePolicy');

const CONTENT_FIELDS = ['title', 'description', 'difficulty', 'tags', 'inputFormat', 'outputFormat', 'constraints',
  'examples', 'hints', 'explanations', 'starterCode', 'supportedLanguages', 'timeLimitMs', 'memoryLimitKb', 'comparatorConfig'];

function writeRestricted(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.chmodSync(file, 0o600);
}

/** Pure: build the MasterQuestion payload from the chosen platform copy. */
function buildLegacyMasterPayload(source, canonical) {
  const payload = {};
  for (const key of CONTENT_FIELDS) if (source[key] !== undefined && source[key] !== null) payload[key] = source[key];
  payload.testCases = (source.testCases || []).map(tc => ({ _id: tc._id, input: tc.input, expectedOutput: tc.expectedOutput,
    // Legacy cases may only carry isHidden; derive the explicit tier with the platform policy so exposure is unchanged.
    disclosure: disclosureOf(tc) }));
  if (payload.examples) payload.examples = payload.examples.map(e => ({ input: e.input, output: e.output, explanation: e.explanation || '' }));
  const slug = canonical.canonicalKey.replace(/ /g, '-').slice(0, 120);
  return { ...payload, kind: 'programming', masterQuestionId: canonical.masterQuestionId, slug, version: 1,
    status: 'published', publicationState: 'legacy_grandfathered', accessClass: 'public_practice',
    sourceType: 'master_imported',
    provenance: { source: 'unknown', license: 'unknown', reviewStatus: 'pending',
      evidenceReference: `legacy-platform-copy:${canonical.sourceLegacyQuestionId}` },
    originReference: `legacy-platform-copy:${canonical.sourceLegacyQuestionId};basis=${canonical.basis}` };
}

const datasetDigest = canonicals => crypto.createHash('sha256').update(JSON.stringify(
  canonicals.map(c => [c.masterQuestionId, c.sourceLegacyQuestionId, c.contentHash, c.testSuiteHash]))).digest('hex');

/**
 * @param {object} opts manifest from canonicalReconciliation; apply=false is a pure dry run (zero writes).
 */
async function importCanonicalMasters({ manifest, apply = false, batchSize = 50, checkpointPath = null, stopAfterBatches = Infinity,
  readSource = id => runAsPlatform(async () => await Question.findById(id).lean()) } = {}) {
  if (!manifest?.canonicals?.length) throw new TypeError('Reconciliation manifest required.');
  const eligible = manifest.canonicals.filter(c => c.eligibleForAliases && !c.ambiguity)
    .sort((a, b) => a.masterQuestionId.localeCompare(b.masterQuestionId));
  const skippedIneligible = manifest.canonicals.length - eligible.length;
  const done = new Set();
  if (checkpointPath && fs.existsSync(checkpointPath)) for (const id of JSON.parse(fs.readFileSync(checkpointPath, 'utf8')).done || []) done.add(id);
  const result = { eligible: eligible.length, skippedIneligible, created: 0, alreadyPresent: 0, resumedSkipped: 0,
    batches: 0, writes: 0, datasetSha256: datasetDigest(eligible), interrupted: false };
  const seenSlugs = new Set();
  for (let i = 0; i < eligible.length; i += batchSize) {
    if (result.batches >= stopAfterBatches) { result.interrupted = true; break; }
    for (const canonical of eligible.slice(i, i + batchSize)) {
      if (done.has(canonical.masterQuestionId)) { result.resumedSkipped++; continue; }
      const source = await readSource(canonical.sourceLegacyQuestionId);
      if (!source) throw new Error(`Source copy missing: ${canonical.sourceLegacyQuestionId}`);
      if (computeContentHash(source) !== canonical.contentHash || computeTestSuiteHash(source) !== canonical.testSuiteHash) {
        throw new Error(`Source copy changed since reconciliation: ${canonical.sourceLegacyQuestionId}`);
      }
      const payload = buildLegacyMasterPayload(source, canonical);
      if (seenSlugs.has(payload.slug)) throw new Error(`Duplicate canonical slug: ${payload.slug}`);
      seenSlugs.add(payload.slug);
      const existing = await runAsPlatform(async () => await MasterQuestion.findOne({
        $or: [{ masterQuestionId: payload.masterQuestionId }, { slug: payload.slug }] }).lean());
      if (existing) {
        if (existing.masterQuestionId !== payload.masterQuestionId || existing.contentHash !== canonical.contentHash ||
            existing.testSuiteHash !== canonical.testSuiteHash) {
          throw new Error(`Existing master conflicts with canonical: ${payload.masterQuestionId}`);
        }
        result.alreadyPresent++; done.add(canonical.masterQuestionId); continue;
      }
      const doc = new MasterQuestion(payload);
      await doc.validate();
      if (doc.contentHash !== canonical.contentHash || doc.testSuiteHash !== canonical.testSuiteHash) {
        throw new Error(`Master hash would differ from source copy: ${payload.masterQuestionId}`);
      }
      if (apply) {
        try { await runAsPlatform(async () => await doc.save()); result.writes++; result.created++; }
        catch (error) {
          // A concurrent runner inserted it first: acceptable only if the stored master is identical.
          if (error.code !== 11000) throw error;
          const winner = await runAsPlatform(async () => await MasterQuestion.findOne({ masterQuestionId: payload.masterQuestionId }).lean());
          if (!winner || winner.contentHash !== canonical.contentHash || winner.testSuiteHash !== canonical.testSuiteHash) {
            throw new Error(`Concurrent master conflicts with canonical: ${payload.masterQuestionId}`);
          }
          result.alreadyPresent++;
        }
      } else result.created++;
      done.add(canonical.masterQuestionId);
    }
    result.batches++;
    if (apply && checkpointPath) writeRestricted(checkpointPath, { updatedAt: new Date().toISOString(), done: [...done] });
  }
  return result;
}
module.exports = { importCanonicalMasters, buildLegacyMasterPayload, datasetDigest };
