process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const MasterQuestion = require('../src/models/MasterQuestion');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const QuestionImportRun = require('../src/models/QuestionImportRun');
const { advancedLegacyRepairBatch2 } = require('../src/scripts/question-manager/batches/advancedLegacyRepairBatch2.v1');
const { beginnerLegacyRepairBatch7 } = require('../src/scripts/question-manager/batches/beginnerLegacyRepairBatch7.v1');
const { runMasterImport } = require('../src/scripts/question-manager/pipeline/masterImportPipeline');
const { validateQuestionSuite } = require('../src/scripts/question-manager/core/validationPipeline');

const uri = process.env.NEW_BATCHES_TEST_MONGODB_URI;
const dbName = `adv2_beg7_${process.pid}_${Date.now()}`;
let connected = false;

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) {
    throw new Error('Only isolated local MongoDB allowed.');
  }
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([MasterQuestion.init(), QuestionValidationRecord.init(), QuestionImportRun.init()]);
});

after(async () => {
  await Promise.race([
    require('../src/shared/services/judgeQueue').closeJudgeQueue(true).catch(() => {}),
    new Promise(r => setTimeout(r, 200)),
  ]);
  if (connected) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('all 56 new legacy-repaired specs (Advanced Batch 2 + Beginner Batch 7) pass 4-language validation (224 runs) + mutant rejection', { skip: !uri }, async () => {
  const specs = [...advancedLegacyRepairBatch2, ...beginnerLegacyRepairBatch7];
  assert.equal(specs.length, 56);

  const importRes = await runMasterImport(specs, {
    mode: 'apply',
    sourceName: 'batches:adv2_26_beg7_30',
    batchSize: 25,
    runValidation: false,
  });
  assert.equal(importRes.created, 56);
  assert.equal(importRes.failures.length, 0, JSON.stringify(importRes.failures));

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
        { languages: ['python', 'java', 'cpp', 'c'], persist: true }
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
          issues.push({
            id: spec.masterQuestionId,
            lang: r.language,
            status: r.validationStatus,
            fail: r.failureCategory,
            rej: `${r.incorrectSolutionRejection?.rejectedCount}/${expectedMutants}`,
          });
        }
      }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  assert.deepEqual(issues, [], `Validation failures: ${JSON.stringify(issues)}`);
  const savedValidations = await QuestionValidationRecord.countDocuments({
    masterQuestionId: { $in: specs.map(s => s.masterQuestionId) },
    validationStatus: 'locally_execution_validated',
  });
  assert.equal(savedValidations, 224);
});
