#!/usr/bin/env node
/**
 * Token-efficient batch selector, incremental 4-language validator, and deterministic reporter
 * for the BinariKode Master Question Bank workflow (docs/QUESTION_BANK_WORKFLOW.md).
 */
const path = require('node:path');
const fs = require('node:fs');
if (process.argv[2] === 'validate-batch') {
  process.env.NODE_ENV = 'test';
  process.env.DISABLE_BULLMQ = 'true';
  process.env.ENABLE_PERSONALIZED_LEARNING = 'false';
  process.env.REDIS_URL = 'redis://127.0.0.1:6380';
}
const { getAllAuthoredMasterItems } = require('../batches/masterBankBatchRunner');

const ROOT = path.resolve(__dirname, '../../../..');
const AUDITS_DIR = path.join(ROOT, '.local/question-audits');

function loadJson(name) {
  return JSON.parse(fs.readFileSync(path.join(AUDITS_DIR, name), 'utf8'));
}

function cmdSelect(args) {
  const getArg = flag => {
    const idx = args.indexOf(flag);
    return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : null;
  };
  const level = getArg('--level');
  const topic = getArg('--topic');
  const difficulty = getArg('--difficulty');
  const limit = Number(getArg('--limit') || 25);
  const reqOnly = args.includes('--requirements-only');

  const classified = loadJson('legacy-classified-2021.json').items;
  const canonical = loadJson('legacy-canonical-2021.json').items;
  const coverage = loadJson('requirements-coverage-v1.json').items;

  const authoredSlugs = new Set(getAllAuthoredMasterItems().map(i => i.slug));
  const canonBySlug = new Map(canonical.map(c => [c.slug, c]));
  const missingReqByNorm = new Set(
    coverage
      .filter(r => r.status !== 'authored_4lang_locally_validated')
      .map(r => r.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim())
  );

  let candidates = classified.filter(item => {
    if (item.authoredMatchId || authoredSlugs.has(item.slug)) return false;
    if (level && item.learning?.level !== level) return false;
    if (topic && item.learning?.primaryTopicId !== topic) return false;
    if (difficulty && item.difficulty !== difficulty) return false;
    if (reqOnly && !missingReqByNorm.has(item.canonicalKey)) return false;
    return true;
  });

  // Prioritize items that match an unresolved requirement or have cleaner/more diverse topic coverage
  candidates.sort((a, b) => {
    const aReq = missingReqByNorm.has(a.canonicalKey) ? 0 : 1;
    const bReq = missingReqByNorm.has(b.canonicalKey) ? 0 : 1;
    if (aReq !== bReq) return aReq - bReq;
    const aQuar = a.quarantineReason ? 1 : 0;
    const bQuar = b.quarantineReason ? 1 : 0;
    if (aQuar !== bQuar) return aQuar - bQuar;
    return a.slug.localeCompare(b.slug);
  });

  const selected = candidates.slice(0, limit).map(item => {
    const raw = canonBySlug.get(item.slug);
    return {
      slug: item.slug,
      title: item.title,
      level: item.learning?.level,
      topic: item.learning?.primaryTopicId,
      subtopic: item.learning?.subtopicIds?.[0],
      difficulty: item.difficulty,
      defects: item.defects,
      caseCount: item.caseCount,
      matchesUnresolvedReq: missingReqByNorm.has(item.canonicalKey),
      descPreview: String(raw?.description || '').replace(/\s+/g, ' ').slice(0, 160),
    };
  });

  console.log(JSON.stringify({
    filter: { level, topic, difficulty, limit, reqOnly },
    totalEligible: candidates.length,
    selectedCount: selected.length,
    selected,
  }, null, 2));
}

function cmdReport() {
  const items = getAllAuthoredMasterItems();
  const coverage = loadJson('requirements-coverage-v1.json');
  const manifest = loadJson('master-batches-manifest.json');

  const prog = items.filter(i => i.kind === 'programming');
  const mcqs = items.filter(i => i.kind === 'mcq');
  const tcByLvl = {
    foundation: { questions: 0, public: 0, debugging: 0, protected: 0 },
    beginner: { questions: 0, public: 0, debugging: 0, protected: 0 },
    intermediate: { questions: 0, public: 0, debugging: 0, protected: 0 },
    advanced: { questions: 0, public: 0, debugging: 0, protected: 0 },
  };
  const pools = { public_practice: { prog: 0, mcq: 0 }, reserved_assessment: { prog: 0, mcq: 0 } };
  const usages = {};
  const bySrc = {};

  for (const q of items) {
    bySrc[q.sourceType] = (bySrc[q.sourceType] || 0) + 1;
    const p = q.learning?.pool || 'public_practice';
    if (pools[p]) pools[p][q.kind === 'mcq' ? 'mcq' : 'prog']++;
    for (const u of (q.learning?.usage || [])) usages[u] = (usages[u] || 0) + 1;
    if (q.kind === 'programming') {
      const lvl = q.learning?.stage === 'foundation' ? 'foundation' : (q.learning?.level || 'beginner');
      tcByLvl[lvl].questions++;
      for (const tc of (q.testCases || [])) {
        if (tc.disclosure === 'public_sample') tcByLvl[lvl].public++;
        else if (tc.disclosure === 'debugging') tcByLvl[lvl].debugging++;
        else tcByLvl[lvl].protected++;
      }
    }
  }

  console.log(JSON.stringify({
    originalCanonicalLegacy: manifest.summary?.totalCanonicalLegacy,
    batchProgress: manifest.summary?.batchProgress,
    totalPreparedSpecs: items.length,
    programmingCount: prog.length,
    mcqCount: mcqs.length,
    bySourceType: bySrc,
    pools,
    usages,
    testCasesByLevel: tcByLvl,
    requirementsCoverage: coverage.statusCounts,
  }, null, 2));
}

async function cmdValidateBatch(args) {
  const [moduleRel, exportName] = args;
  if (!moduleRel || !exportName) {
    console.error('Usage: validate-batch <modulePathRelativeToBatches> <exportName>');
    process.exit(1);
  }
  const uri = process.env.NEW_BATCHES_TEST_MONGODB_URI || 'mongodb://127.0.0.1:27019';
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) {
    throw new Error('Only isolated local MongoDB allowed.');
  }
  process.env.NODE_ENV = 'test';
  process.env.DISABLE_BULLMQ = 'true';
  process.env.ENABLE_PERSONALIZED_LEARNING = 'false';
  process.env.REDIS_URL = 'redis://127.0.0.1:6380';

  const mongoose = require('mongoose');
  const MasterQuestion = require('../../../models/MasterQuestion');
  const QuestionValidationRecord = require('../../../models/QuestionValidationRecord');
  const QuestionImportRun = require('../../../models/QuestionImportRun');
  const { validateClassification } = require('../../../shared/policies/learningTaxonomy');
  const { runMasterImport } = require('../pipeline/masterImportPipeline');
  const { validateQuestionSuite } = require('./validationPipeline');

  const mod = require(path.resolve(__dirname, '../batches', moduleRel));
  const specs = mod[exportName];
  if (!Array.isArray(specs) || !specs.length) {
    throw new Error(`Export ${exportName} in ${moduleRel} is empty or not an array.`);
  }

  for (const s of specs) {
    const errs = validateClassification(s.learning, s);
    if (errs.length) throw new Error(`Taxonomy error on ${s.masterQuestionId}: ${errs.join(', ')}`);
  }

  const dbName = `batch_val_${process.pid}_${Date.now()}`;
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  await Promise.all([MasterQuestion.init(), QuestionValidationRecord.init(), QuestionImportRun.init()]);

  try {
    const importRes = await runMasterImport(specs, {
      mode: 'apply',
      sourceName: `batch:${exportName}`,
      batchSize: 25,
      runValidation: false,
    });
    if (importRes.failures.length || importRes.conflicts.length) {
      throw new Error(`Import failed: ${JSON.stringify({ failures: importRes.failures, conflicts: importRes.conflicts })}`);
    }

    const specMap = new Map(specs.map(s => [s.masterQuestionId, s]));
    const issues = [];
    let cursor = 0;
    const concurrency = 4;
    async function worker() {
      while (true) {
        const idx = cursor++;
        if (idx >= specs.length) break;
        const spec = specs[idx];
        const doc = await MasterQuestion.findOne({ masterQuestionId: spec.masterQuestionId }).lean();
        const records = await validateQuestionSuite(
          { ...doc, extraWrongSolutions: specMap.get(spec.masterQuestionId)?.extraWrongSolutions },
          { languages: ['python', 'java', 'cpp', 'c'], persist: true, environment: 'local_sandbox', executor: require('../../../shared/services/judgeService').runCodeLocallyForValidation }
        );
        for (const r of records) {
          const expectedMutants = 2 + (spec.extraWrongSolutions?.[r.language]?.length || 0);
          if (
            r.validationStatus !== 'locally_execution_validated' ||
            !r.starterCodeValidation?.compiles ||
            r.publicTestSummary?.failedCount > 0 ||
            r.protectedTestSummary?.failedCount > 0 ||
            (r.incorrectSolutionRejection?.rejectedCount || 0) < expectedMutants
          ) {
            issues.push({ id: spec.masterQuestionId, lang: r.language, status: r.validationStatus, fail: r.failureCategory });
          }
        }
      }
    }
    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    const validatedCount = await QuestionValidationRecord.countDocuments({
      masterQuestionId: { $in: specs.map(s => s.masterQuestionId) },
      validationStatus: 'locally_execution_validated',
    });

    const evidence = await QuestionValidationRecord.find({ masterQuestionId: { $in: specs.map(s => s.masterQuestionId) } }).lean();
    fs.writeFileSync(path.join(AUDITS_DIR, `${exportName}-validation.json`), JSON.stringify({ batch: exportName, validatedAt: new Date().toISOString(), issues, records: evidence }, null, 2), { mode: 0o600 });

    console.log(JSON.stringify({
      batch: exportName,
      specsCount: specs.length,
      imported: importRes.created,
      expectedRuns: specs.length * 4,
      validatedRuns: validatedCount,
      issues,
    }, null, 2));

    if (issues.length || validatedCount !== specs.length * 4) {
      process.exitCode = 1;
    }
  } finally {
    await mongoose.connection.dropDatabase().catch(() => {});
    await mongoose.disconnect().catch(() => {});
    try { require('../../../shared/config/redis').redis.disconnect(); } catch {}
    await Promise.race([
      require('../../../shared/services/judgeQueue').closeJudgeQueue(true).catch(() => {}),
      new Promise(r => setTimeout(r, 150)),
    ]);
  }
}

(async () => {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === 'select') cmdSelect(rest);
  else if (cmd === 'report') cmdReport();
  else if (cmd === 'validate-batch') await cmdValidateBatch(rest);
  else {
    console.error('Commands: select | report | validate-batch');
    process.exit(1);
  }
  process.exit(process.exitCode || 0);
})();
