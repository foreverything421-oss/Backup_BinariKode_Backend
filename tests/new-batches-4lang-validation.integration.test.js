process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const MasterQuestion = require('../src/models/MasterQuestion');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const QuestionImportRun = require('../src/models/QuestionImportRun');
const { beginnerCoreBatch2 } = require('../src/scripts/question-manager/batches/beginnerCoreBatch2.v1');
const { beginnerCoreBatch3 } = require('../src/scripts/question-manager/batches/beginnerCoreBatch3.v1');
const { beginnerCoreBatch4 } = require('../src/scripts/question-manager/batches/beginnerCoreBatch4.v1');
const { beginnerCoreBatch5 } = require('../src/scripts/question-manager/batches/beginnerCoreBatch5.v1');
const { intermediateCoreBatch1 } = require('../src/scripts/question-manager/batches/intermediateCoreBatch1.v1');
const { intermediateCoreBatch2 } = require('../src/scripts/question-manager/batches/intermediateCoreBatch2.v1');
const { advancedCoreBatch1 } = require('../src/scripts/question-manager/batches/advancedCoreBatch1.v1');
const { mcqBankExpansion } = require('../src/scripts/question-manager/batches/mcqBankExpansion.v1');
const { runMasterImport } = require('../src/scripts/question-manager/pipeline/masterImportPipeline');
const { validateQuestionSuite } = require('../src/scripts/question-manager/core/validationPipeline');

const uri = process.env.NEW_BATCHES_TEST_MONGODB_URI;
const dbName = `new_batches_4lang_${process.pid}_${Date.now()}`;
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

test('all 175 new/repaired Beginner, Intermediate, and Advanced problems pass 4-language local execution validation (700 runs) + 40 MCQs import', { skip: !uri }, async () => {
  const progSpecs = [
    ...beginnerCoreBatch2,
    ...beginnerCoreBatch3,
    ...beginnerCoreBatch4,
    ...beginnerCoreBatch5,
    ...intermediateCoreBatch1,
    ...intermediateCoreBatch2,
    ...advancedCoreBatch1,
  ];
  assert.equal(progSpecs.length, 175);
  assert.equal(mcqBankExpansion.length, 40);

  const importRes = await runMasterImport([...progSpecs, ...mcqBankExpansion], {
    mode: 'apply',
    sourceName: 'batches:new_175_prog_40_mcq',
    batchSize: 25,
    runValidation: false,
  });
  assert.equal(importRes.created, 215);
  assert.equal(importRes.failures.length, 0, JSON.stringify(importRes.failures));
  assert.equal(importRes.conflicts.length, 0, JSON.stringify(importRes.conflicts));

  const issues = [];
  let cursor = 0;
  const concurrency = 4;
  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= progSpecs.length) break;
      const spec = progSpecs[idx];
      const doc = await MasterQuestion.findOne({ masterQuestionId: spec.masterQuestionId }).lean();
      const records = await validateQuestionSuite(doc, {
        languages: ['python', 'java', 'cpp', 'c'],
        persist: true,
      });
      for (const r of records) {
        if (
          r.validationStatus !== 'locally_execution_validated' ||
          !r.starterCodeValidation?.compiles ||
          r.publicTestSummary?.failedCount > 0 ||
          r.protectedTestSummary?.failedCount > 0 ||
          (r.incorrectSolutionRejection?.rejectedCount || 0) < 1
        ) {
          issues.push({ id: spec.masterQuestionId, lang: r.language, status: r.validationStatus, fail: r.failureCategory });
        }
      }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  assert.deepEqual(issues, [], `4-language validation failures: ${JSON.stringify(issues)}`);
  const savedValidations = await QuestionValidationRecord.countDocuments({
    masterQuestionId: { $in: progSpecs.map(s => s.masterQuestionId) },
    validationStatus: 'locally_execution_validated',
  });
  assert.equal(savedValidations, 700);
});
