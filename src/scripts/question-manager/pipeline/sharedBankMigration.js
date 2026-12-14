const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const Question = require('../../../models/Question');
const MasterQuestion = require('../../../models/MasterQuestion');
const LegacyQuestionAlias = require('../../../models/LegacyQuestionAlias');
const { runAsPlatform } = require('../../../shared/context/tenantContext');
const { computeContentHash, computeTestSuiteHash } = require('../../../shared/policies/masterQuestionIdentity');
// Lazy: importing this module must not open a Redis connection (CLIs would never exit).
const cache = { delPattern: (...args) => require('../../../shared/services/cacheService').delPattern(...args) };

function writeRestricted(file, value, { replace = false } = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const content = JSON.stringify(value, null, 2);
  if (fs.existsSync(file) && !replace) {
    if (fs.readFileSync(file, 'utf8') !== content) throw new Error(`Existing backup differs: ${file}`);
    return;
  }
  fs.writeFileSync(file, content, { mode: 0o600, flag: replace ? 'w' : 'wx' });
  fs.chmodSync(file, 0o600);
}

/** Database reads only. Slugs and titles identify candidates, never verified aliases. */
async function inventory({ collegeId = null, afterId = null, limit = 250 } = {}) {
  const size = Math.min(500, Math.max(1, Number(limit) || 250));
  const filter = { createdBy: null };
  if (collegeId) filter.collegeId = new mongoose.Types.ObjectId(String(collegeId));
  if (afterId) filter._id = { $gt: new mongoose.Types.ObjectId(String(afterId)) };
  const legacy = await runAsPlatform(async () => Question.find(filter).sort({ _id: 1 }).limit(size).lean());
  const masterIds = [...new Set(legacy.map(q => q.master?.masterQuestionId).filter(Boolean))];
  const slugs = [...new Set(legacy.map(q => q.slug).filter(Boolean))];
  const masters = await runAsPlatform(() => MasterQuestion.find({ $or: [
    { masterQuestionId: { $in: masterIds } }, { slug: { $in: slugs } },
  ] }).lean());
  const byId = new Map(masters.map(m => [m.masterQuestionId, m]));
  const bySlug = new Map();
  for (const master of masters) {
    if (!bySlug.has(master.slug)) bySlug.set(master.slug, []);
    bySlug.get(master.slug).push(master);
  }
  const rows = legacy.map(question => {
    const candidates = question.master?.masterQuestionId
      ? [byId.get(question.master.masterQuestionId)].filter(Boolean) : bySlug.get(question.slug) || [];
    const contentHash = computeContentHash(question);
    const testSuiteHash = computeTestSuiteHash(question);
    const matches = candidates.filter(master => contentHash === (master.contentHash || computeContentHash(master)) &&
      testSuiteHash === (master.testSuiteHash || computeTestSuiteHash(master)));
    const classification = matches.length === 1 ? 'exact' : candidates.length > 1 || matches.length > 1
      ? 'ambiguous' : candidates.length ? 'divergent' : 'unresolved';
    return { legacyQuestionId: String(question._id), collegeId: String(question.collegeId),
      legacySlug: question.slug || null, masterQuestionId: matches[0]?.masterQuestionId || null,
      masterVersion: matches[0]?.version || null, contentHash, testSuiteHash, classification,
      candidateCount: candidates.length };
  });
  return { rows, nextCursor: rows.length === size ? rows.at(-1).legacyQuestionId : null,
    counts: Object.fromEntries(['exact', 'ambiguous', 'divergent', 'unresolved'].map(k => [k, rows.filter(r => r.classification === k).length])),
    writes: 0 };
}

/** Local/staging only here. Production apply requires a separately reviewed runner. */
async function applyExactAliases({ preview, actorId, backupPath, checkpointPath, allowProduction = false }) {
  if (process.env.NODE_ENV === 'production' && !allowProduction) throw new Error('Production alias apply requires a separately authorized migration runner.');
  if (!actorId || !backupPath || !checkpointPath || !preview?.rows) throw new TypeError('Actor, backup, checkpoint and preview required.');
  const exact = preview.rows.filter(row => row.classification === 'exact' && row.masterQuestionId);
  // Restricted backup precedes every mutation; the existing Question documents are never changed.
  writeRestricted(backupPath, { aliases: exact });
  let created = 0;
  for (const row of exact) {
    const [question, master] = await runAsPlatform(() => Promise.all([
      Question.findOne({ _id: row.legacyQuestionId, collegeId: row.collegeId }).lean(),
      MasterQuestion.findOne({ masterQuestionId: row.masterQuestionId }).lean(),
    ]));
    if (!question || !master || Number(master.version) !== Number(row.masterVersion) ||
        computeContentHash(question) !== row.contentHash || computeTestSuiteHash(question) !== row.testSuiteHash ||
        (master.contentHash || computeContentHash(master)) !== row.contentHash ||
        (master.testSuiteHash || computeTestSuiteHash(master)) !== row.testSuiteHash) {
      throw new Error(`Stale or unverified alias candidate: ${row.legacyQuestionId}`);
    }
    const filter = { legacyQuestionId: row.legacyQuestionId };
    const existing = await runAsPlatform(() => LegacyQuestionAlias.findOne(filter).lean());
    if (existing) {
      if (String(existing.collegeId) !== row.collegeId || existing.masterQuestionId !== row.masterQuestionId ||
          existing.contentHash !== row.contentHash || existing.testSuiteHash !== row.testSuiteHash) {
        throw new Error(`Alias conflict for ${row.legacyQuestionId}`);
      }
      continue;
    }
    try {
      await runAsPlatform(() => LegacyQuestionAlias.create({
        legacyQuestionId: row.legacyQuestionId, collegeId: row.collegeId,
        masterQuestionId: row.masterQuestionId, masterVersion: row.masterVersion,
        contentHash: row.contentHash, testSuiteHash: row.testSuiteHash, legacySlug: row.legacySlug,
        compatibility: 'exact', verifiedAt: new Date(), verifiedBy: actorId,
      }));
      created++;
    } catch (error) {
      // A concurrent runner created the identical alias first; anything different is a real conflict.
      if (error.code !== 11000) throw error;
      const winner = await runAsPlatform(() => LegacyQuestionAlias.findOne(filter).lean());
      if (!winner || String(winner.collegeId) !== row.collegeId || winner.masterQuestionId !== row.masterQuestionId ||
          winner.contentHash !== row.contentHash || winner.testSuiteHash !== row.testSuiteHash) {
        throw new Error(`Alias conflict for ${row.legacyQuestionId}`);
      }
    }
  }
  writeRestricted(checkpointPath, { createdAt: new Date(), created, exactCount: exact.length,
    nextCursor: preview.nextCursor, backupPath }, { replace: true });
  if (created) await Promise.all([
    cache.delPattern('cache:student:status:*'),
    cache.delPattern('cache:student:dash:*'),
    cache.delPattern('cache:college:*:rankings:*'),
  ]);
  return { created, existing: exact.length - created, nextCursor: preview.nextCursor };
}
/**
 * Records that an older/pinned copy is the same canonical problem without ever serving global content for it.
 * Local/staging only; the existing Question is never modified and its own hashes are stored for audit.
 */
async function applyIdentityAliases({ rows, actorId, backupPath, checkpointPath, allowProduction = false }) {
  if (process.env.NODE_ENV === 'production' && !allowProduction) throw new Error('Production alias apply requires a separately authorized migration runner.');
  if (!actorId || !backupPath || !checkpointPath || !Array.isArray(rows)) throw new TypeError('Actor, backup, checkpoint and rows required.');
  writeRestricted(backupPath, { identityAliases: rows });
  let created = 0;
  for (const row of rows) {
    if (!['divergent', 'assessment_pinned'].includes(row.compatibility)) throw new Error(`Unsupported identity compatibility: ${row.compatibility}`);
    const [question, master] = await runAsPlatform(() => Promise.all([
      Question.findOne({ _id: row.legacyQuestionId, collegeId: row.collegeId }).lean(),
      MasterQuestion.findOne({ masterQuestionId: row.masterQuestionId }).lean(),
    ]));
    if (!question || !master || computeContentHash(question) !== row.contentHash || computeTestSuiteHash(question) !== row.testSuiteHash) {
      throw new Error(`Stale or unverified identity alias: ${row.legacyQuestionId}`);
    }
    const existing = await runAsPlatform(() => LegacyQuestionAlias.findOne({ legacyQuestionId: row.legacyQuestionId }).lean());
    if (existing) {
      if (String(existing.collegeId) !== row.collegeId || existing.masterQuestionId !== row.masterQuestionId ||
          existing.compatibility !== row.compatibility) throw new Error(`Alias conflict for ${row.legacyQuestionId}`);
      continue;
    }
    try {
      await runAsPlatform(() => LegacyQuestionAlias.create({ legacyQuestionId: row.legacyQuestionId, collegeId: row.collegeId,
        masterQuestionId: row.masterQuestionId, masterVersion: master.version, contentHash: row.contentHash,
        testSuiteHash: row.testSuiteHash, legacySlug: row.legacySlug || null, compatibility: row.compatibility,
        verifiedAt: new Date(), verifiedBy: actorId,
        notes: 'Same canonical problem; legacy content differs from the global version and remains served as-is.' }));
      created++;
    } catch (error) {
      if (error.code !== 11000) throw error;
      const winner = await runAsPlatform(() => LegacyQuestionAlias.findOne({ legacyQuestionId: row.legacyQuestionId }).lean());
      if (!winner || winner.masterQuestionId !== row.masterQuestionId || winner.compatibility !== row.compatibility) {
        throw new Error(`Alias conflict for ${row.legacyQuestionId}`);
      }
    }
  }
  writeRestricted(checkpointPath, { createdAt: new Date(), created, rows: rows.length, backupPath }, { replace: true });
  if (created) await Promise.all([cache.delPattern('cache:student:status:*'), cache.delPattern('cache:student:dash:*'),
    cache.delPattern('cache:college:*:rankings:*')]);
  return { created, existing: rows.length - created };
}
module.exports = { inventory, applyExactAliases, applyIdentityAliases };
