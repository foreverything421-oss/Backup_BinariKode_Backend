const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const MasterQuestion = require('../../../models/MasterQuestion');
const QuestionVersionSnapshot = require('../../../models/QuestionVersionSnapshot');
const QuestionImportRun = require('../../../models/QuestionImportRun');
const QuestionValidationRecord = require('../../../models/QuestionValidationRecord');
const AuditLog = require('../../../models/AuditLog');
const {
  sha256Hex,
  computeContentHash,
  computeTestSuiteHash,
  computeSpecificationHash,
  deriveMasterQuestionId,
} = require('../../../shared/policies/masterQuestionIdentity');
const { evaluatePublicationEligibility } = require('../../../shared/policies/questionPublicationPolicy');
const { auditQuestion } = require('../core/questionAudit');
const { validateQuestionSuite } = require('../core/validationPipeline');
const { expireStaleValidationRecords } = require('../../../platform/services/questionValidation.service');

const normalizeTitle = text => String(text || '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function classificationDigest(learning) {
  if (!learning) return null;
  return sha256Hex({
    taxonomyVersion: learning.taxonomyVersion ?? null,
    level: learning.level ?? null,
    stage: learning.stage ?? null,
    primaryTopicId: learning.primaryTopicId ?? null,
    secondaryTopicIds: [...(learning.secondaryTopicIds || [])],
    subtopicIds: [...(learning.subtopicIds || [])],
    patternIds: [...(learning.patternIds || [])],
    prerequisiteIds: [...(learning.prerequisiteIds || [])],
    objectiveIds: [...(learning.objectiveIds || [])],
    difficultyScore: learning.difficultyScore ?? null,
    estimatedTimeMinutes: learning.estimatedTimeMinutes ?? null,
    usage: [...(learning.usage || [])],
    pool: learning.pool ?? null,
    reviewStatus: learning.reviewStatus ?? null,
  });
}

function writeRestrictedJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true, mode: 0o700 });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
}

function buildMasterPayload(candidate, existing = null) {
  const masterQuestionId = existing?.masterQuestionId || deriveMasterQuestionId(candidate);
  const slug = candidate.slug || masterQuestionId.replace(/^mq_/, '');
  const payload = {
    masterQuestionId,
    kind: candidate.kind || 'programming',
    title: candidate.title,
    slug,
    description: candidate.description,
    difficulty: candidate.difficulty || 'Easy',
    tags: Array.isArray(candidate.tags) ? candidate.tags : [],
    learning: candidate.learning || existing?.learning || undefined,
    provenance: candidate.provenance || existing?.provenance || undefined,
    inputFormat: candidate.inputFormat || '',
    outputFormat: candidate.outputFormat || '',
    constraints: Array.isArray(candidate.constraints) ? candidate.constraints : [],
    examples: Array.isArray(candidate.examples) ? candidate.examples : [],
    hints: Array.isArray(candidate.hints) ? candidate.hints : [],
    explanations: Array.isArray(candidate.explanations) ? candidate.explanations : [],
    starterCode: candidate.starterCode || {},
    referenceSolutions: candidate.referenceSolutions || (candidate.referenceSolution ? {
      [candidate.referenceLanguage || 'python']: candidate.referenceSolution,
      version: 1,
    } : {}),
    testCases: candidate.testCases || [],
    mcq: candidate.mcq || undefined,
    supportedLanguages: candidate.supportedLanguages || ['java', 'cpp', 'c', 'python'],
    timeLimitMs: candidate.timeLimitMs || 5000,
    memoryLimitKb: candidate.memoryLimitKb || 262144,
    comparatorConfig: candidate.comparatorConfig || { mode: 'trimmed_exact', caseSensitive: true },
    sourceType: candidate.sourceType || 'master_curated',
    originReference: candidate.originReference || existing?.originReference || '',
    status: existing?.status || candidate.status || 'draft',
    publicationState: existing?.publicationState || 'draft',
    aliasIds: Array.isArray(candidate.aliasIds) ? candidate.aliasIds : existing?.aliasIds || [],
  };
  payload.contentHash = computeContentHash(payload);
  payload.testSuiteHash = computeTestSuiteHash(payload);
  return payload;
}

/**
 * Repeatable, resumable, idempotent MasterQuestion import/repair pipeline.
 * Supports dryRun preview, semantic duplicate/slug collision detection, checkpoints,
 * versioned snapshots, backup/manifest files, and rollback.
 */
async function runMasterImport(items, options = {}) {
  const {
    mode = 'dry_run',
    sourceName = 'unspecified',
    batchSize = 25,
    concurrency = 2,
    runValidation = false,
    validationLanguages = null,
    requireJudge0 = false,
    backupDir = null,
    manifestPath = null,
    resumeRunId = null,
    actorId = null,
  } = options;

  if (!['dry_run', 'apply'].includes(mode)) throw new Error('mode must be dry_run or apply');
  if (!Array.isArray(items)) throw new TypeError('items must be an array');

  if (mode === 'dry_run' && resumeRunId) throw new Error('Read-only dry runs cannot resume a persisted import run');
  let importRun;
  if (mode === 'dry_run') {
    importRun = {
      runId: `preview_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      mode, status: 'running', sourceName, batchSize: Math.min(100, Math.max(1, batchSize)),
      totalItems: items.length, nextCursor: 0, processedKeys: [], createdMasterIds: [],
      updatedMasterIds: [], skippedKeys: [], conflicts: [], failures: [], manifestPath: null,
      backupPath: null, save: async () => {},
    };
  } else if (resumeRunId) {
    importRun = await QuestionImportRun.findOne({ runId: resumeRunId });
    if (!importRun) throw new Error(`Import run ${resumeRunId} not found`);
    if (importRun.status === 'rolled_back') throw new Error(`Import run ${resumeRunId} was rolled back`);
    importRun.status = 'running';
    await importRun.save();
  } else {
    const runId = `imp_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    importRun = await QuestionImportRun.create({
      runId,
      mode,
      status: 'running',
      sourceName,
      batchSize: Math.min(100, Math.max(1, batchSize)),
      totalItems: items.length,
    });
  }

  const existingMasters = await MasterQuestion.find({}).lean();
  const byMasterId = new Map(existingMasters.map(m => [m.masterQuestionId, m]));
  const bySlug = new Map(existingMasters.filter(m => m.slug).map(m => [m.slug, m]));
  const byNormTitle = new Map();
  const bySpecHash = new Map();
  for (const m of existingMasters) {
    const t = normalizeTitle(m.title);
    if (t) {
      if (!byNormTitle.has(t)) byNormTitle.set(t, []);
      byNormTitle.get(t).push(m);
    }
    const sh = computeSpecificationHash(m);
    if (!bySpecHash.has(sh)) bySpecHash.set(sh, []);
    bySpecHash.get(sh).push(m);
  }

  const alreadyProcessed = new Set(importRun.processedKeys);
  const preview = [];
  const backupRecords = [];
  const batchSeenSlugs = new Set();
  const batchSeenMasterIds = new Set();

  for (let start = 0; start < items.length; start += importRun.batchSize) {
    const batch = items.slice(start, start + importRun.batchSize);

    // Bounded concurrency worker queue inside each batch
    const workers = Array.from({ length: Math.min(concurrency, batch.length || 1) }, async (_, workerIndex) => {
      for (let i = workerIndex; i < batch.length; i += concurrency) {
        const raw = batch[i];
        const key = raw.masterQuestionId || deriveMasterQuestionId(raw);

        if (alreadyProcessed.has(key)) {
          continue;
        }

        try {
          if (batchSeenMasterIds.has(key)) {
            importRun.conflicts.push({ key, reason: 'duplicate_master_id_in_batch' });
            importRun.processedKeys.push(key);
            continue;
          }
          batchSeenMasterIds.add(key);

          const existing = byMasterId.get(key) || null;
          const payload = buildMasterPayload(raw, existing);

          // Slug collision check with a DIFFERENT masterQuestionId
          const slugOwner = bySlug.get(payload.slug);
          if (slugOwner && slugOwner.masterQuestionId !== payload.masterQuestionId) {
            importRun.conflicts.push({
              key,
              reason: 'slug_collision',
              details: { slug: payload.slug, existingMasterId: slugOwner.masterQuestionId },
            });
            importRun.processedKeys.push(key);
            continue;
          }
          if (batchSeenSlugs.has(payload.slug)) {
            importRun.conflicts.push({ key, reason: 'duplicate_slug_in_batch', details: { slug: payload.slug } });
            importRun.processedKeys.push(key);
            continue;
          }
          batchSeenSlugs.add(payload.slug);

          // Semantic duplicate check by specification hash against OTHER existing master questions
          const specHash = computeSpecificationHash(payload);
          const sameSpecOthers = (bySpecHash.get(specHash) || []).filter(m => m.masterQuestionId !== payload.masterQuestionId);
          if (sameSpecOthers.length > 0 && !existing) {
            importRun.conflicts.push({
              key,
              reason: 'semantic_duplicate_specification',
              details: { matchingMasterId: sameSpecOthers[0].masterQuestionId },
            });
            importRun.processedKeys.push(key);
            continue;
          }

          // Schema dry-validation (without persisting)
          const docCandidate = new MasterQuestion({ ...payload, version: existing ? existing.version + 1 : 1 });
          await docCandidate.validate();

          const qualityIssues = auditQuestion(payload).issues;
          const unchanged = existing &&
            existing.contentHash === payload.contentHash &&
            existing.testSuiteHash === payload.testSuiteHash &&
            existing.title === payload.title &&
            existing.difficulty === payload.difficulty &&
            classificationDigest(existing.learning) === classificationDigest(payload.learning);

          if (unchanged) {
            importRun.skippedKeys.push(key);
            importRun.processedKeys.push(key);
            preview.push({ key, action: 'skip_unchanged', version: existing.version, qualityIssues });
            continue;
          }

          if (mode === 'dry_run') {
            const action = existing ? 'would_update' : 'would_create';
            const titleCandidates = (byNormTitle.get(normalizeTitle(payload.title)) || [])
              .filter(m => m.masterQuestionId !== payload.masterQuestionId)
              .map(m => m.masterQuestionId);
            const eligibility = evaluatePublicationEligibility(payload, [], { allowDraftCandidate: true, requireJudge0 });
            preview.push({ key, action, version: docCandidate.version, qualityIssues, titleCandidates, eligibility });
            if (existing) importRun.updatedMasterIds.push(key);
            else importRun.createdMasterIds.push(key);
            importRun.processedKeys.push(key);
            continue;
          }

          // APPLY MODE
          let saved;
          if (existing) {
            backupRecords.push(existing);
            await QuestionVersionSnapshot.updateOne(
              { targetType: 'master_question', targetId: existing._id, version: existing.version },
              {
                $setOnInsert: {
                  targetType: 'master_question',
                  targetId: existing._id,
                  masterQuestionId: existing.masterQuestionId,
                  version: existing.version,
                  contentHash: existing.contentHash,
                  testSuiteHash: existing.testSuiteHash,
                  reason: `pre_import:${importRun.runId}`,
                  importRunId: importRun.runId,
                  actorId,
                  snapshot: existing,
                  capturedAt: new Date(),
                },
              },
              { upsert: true }
            );

            saved = await MasterQuestion.findOneAndUpdate(
              { _id: existing._id, version: existing.version },
              {
                $set: {
                  ...payload,
                  version: existing.version + 1,
                },
              },
              { returnDocument: 'after', runValidators: true }
            );
            if (!saved) {
              importRun.conflicts.push({ key, reason: 'concurrent_version_conflict' });
              importRun.processedKeys.push(key);
              continue;
            }
            importRun.updatedMasterIds.push(key);
          } else {
            saved = await MasterQuestion.create({ ...payload, version: 1 });
            importRun.createdMasterIds.push(key);
          }

          let validationRecords = [];
          if (existing) {
            await expireStaleValidationRecords({
              masterQuestionId: saved.masterQuestionId,
              currentContentHash: saved.contentHash,
              currentTestSuiteHash: saved.testSuiteHash,
              reason: `master_updated_v${saved.version}`,
            });
          }
          if (runValidation && saved.kind === 'programming') {
            validationRecords = await validateQuestionSuite(saved.toObject(), {
              languages: validationLanguages || saved.supportedLanguages,
              persist: true,
              independentVerification: options.independentVerification,
            });
          } else {
            validationRecords = await QuestionValidationRecord.find({ masterQuestionId: saved.masterQuestionId }).lean();
          }

          const eligibility = evaluatePublicationEligibility(saved.toObject(), validationRecords, {
            allowDraftCandidate: true,
            requireJudge0,
          });
          // Never auto-publish if provenance/classification review or Judge0 is pending
          // Existing grandfathered public-practice masters keep their state: a content repair must never hide them.
          const targetPubState = existing?.publicationState === 'legacy_grandfathered'
            ? 'legacy_grandfathered'
            : eligibility.eligible
            ? 'approved'
            : eligibility.status === 'pending_review' || eligibility.status === 'pending_judge0_validation'
              ? 'pending_review'
              : 'draft';
          if (saved.publicationState !== targetPubState) {
            saved.publicationState = targetPubState;
            await saved.save();
          }

          if (actorId) {
            await AuditLog.create({
              collegeId: null,
              actorId,
              actorRole: 'super_admin',
              action: existing ? 'master_question.updated' : 'master_question.created',
              targetType: 'MasterQuestion',
              targetId: saved._id,
              meta: { masterQuestionId: saved.masterQuestionId, version: saved.version, importRunId: importRun.runId },
            });
          }

          byMasterId.set(saved.masterQuestionId, saved.toObject());
          bySlug.set(saved.slug, saved.toObject());
          importRun.processedKeys.push(key);
          preview.push({
            key,
            action: existing ? 'updated' : 'created',
            version: saved.version,
            publicationState: saved.publicationState,
            eligibilityStatus: eligibility.status,
            blockers: eligibility.blockers,
          });
        } catch (err) {
          importRun.failures.push({
            key,
            category: err.name || 'ImportError',
            message: err.message,
          });
          importRun.processedKeys.push(key);
        }
      }
    });

    await Promise.all(workers);
    importRun.nextCursor = Math.min(items.length, start + importRun.batchSize);
    await importRun.save();
  }

  if (mode === 'apply' && backupDir && backupRecords.length > 0) {
    const bPath = path.join(backupDir, `master-backup-${importRun.runId}.json`);
    writeRestrictedJson(bPath, backupRecords);
    importRun.backupPath = bPath;
  }

  importRun.status = importRun.failures.length > 0 ? 'partial' : 'completed';
  importRun.finishedAt = new Date();
  if (manifestPath) {
    writeRestrictedJson(manifestPath, {
      runId: importRun.runId,
      mode,
      sourceName,
      status: importRun.status,
      createdMasterIds: importRun.createdMasterIds,
      updatedMasterIds: importRun.updatedMasterIds,
      skippedKeys: importRun.skippedKeys,
      conflicts: importRun.conflicts,
      failures: importRun.failures,
      preview,
      finishedAt: importRun.finishedAt,
    });
    importRun.manifestPath = manifestPath;
  }
  await importRun.save();

  return {
    runId: importRun.runId,
    mode,
    status: importRun.status,
    totalItems: items.length,
    created: importRun.createdMasterIds.length,
    updated: importRun.updatedMasterIds.length,
    skipped: importRun.skippedKeys.length,
    conflicts: importRun.conflicts,
    failures: importRun.failures,
    preview,
    manifestPath: importRun.manifestPath,
    backupPath: importRun.backupPath,
  };
}

/**
 * Reverses an applied import run by restoring prior version snapshots and removing unreferenced newly inserted drafts.
 */
async function rollbackImportRun(runId) {
  const importRun = await QuestionImportRun.findOne({ runId });
  if (!importRun) throw new Error(`Import run ${runId} not found`);
  if (importRun.mode !== 'apply') throw new Error('Only apply runs can be rolled back');
  if (importRun.status === 'rolled_back') return { runId, alreadyRolledBack: true, restored: 0, deleted: 0 };

  let restored = 0;
  let deleted = 0;

  const snapshots = await QuestionVersionSnapshot.find({ targetType: 'master_question', importRunId: runId }).lean();
  for (const snap of snapshots) {
    const { _id, ...restoreData } = snap.snapshot;
    await MasterQuestion.replaceOne({ _id: snap.targetId }, { _id: snap.targetId, ...restoreData });
    await QuestionValidationRecord.updateMany(
      { masterQuestionId: snap.masterQuestionId, contentHash: { $ne: snap.contentHash } },
      { $set: { validationStatus: 'expired', invalidatedReason: `rollback:${runId}`, invalidatedAt: new Date() } }
    );
    restored++;
  }

  for (const createdId of importRun.createdMasterIds) {
    const res = await MasterQuestion.deleteOne({ masterQuestionId: createdId });
    if (res.deletedCount) deleted++;
    await QuestionValidationRecord.deleteMany({ masterQuestionId: createdId });
  }

  importRun.status = 'rolled_back';
  importRun.rolledBackAt = new Date();
  await importRun.save();

  return { runId, restored, deleted, rolledBackAt: importRun.rolledBackAt };
}

module.exports = {
  buildMasterPayload,
  runMasterImport,
  rollbackImportRun,
};
