process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const MasterQuestion = require('../src/models/MasterQuestion');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const QuestionImportRun = require('../src/models/QuestionImportRun');
const { getAllBeginnerMasterItems } = require('../src/scripts/question-manager/batches/masterBankBatchRunner');
const { buildCuratedMasterSpecs } = require('../src/scripts/question-manager/batches/curatedMasterBatch.v1');
const { runMasterImport } = require('../src/scripts/question-manager/pipeline/masterImportPipeline');
const { validateQuestionSuite } = require('../src/scripts/question-manager/core/validationPipeline');

const uri = process.env.BEGINNER_TEST_MONGODB_URI;
const dbName = `beginner_curated_test_${process.pid}_${Date.now()}`;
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

test('all 12 Beginner DSA specs pass 4-language local execution validation (48 validations) and curated batch validates supported languages', { skip: !uri }, async () => {
  const beginnerItems = getAllBeginnerMasterItems();
  const curatedItems = buildCuratedMasterSpecs();
  assert.equal(beginnerItems.length, 12);
  assert.equal(curatedItems.length, 39);

  const combined = [...beginnerItems, ...curatedItems];
  const importRes = await runMasterImport(combined, {
    mode: 'apply',
    sourceName: 'batches:beginner12_curated39',
    batchSize: 25,
    runValidation: false,
  });
  assert.equal(importRes.created, 51);
  assert.equal(importRes.failures.length, 0, JSON.stringify(importRes.failures));

  // 1. All 12 Beginner specs must validate cleanly in python, java, cpp, c
  for (const spec of beginnerItems) {
    const doc = await MasterQuestion.findOne({ masterQuestionId: spec.masterQuestionId }).lean();
    const records = await validateQuestionSuite(doc, {
      languages: ['python', 'java', 'cpp', 'c'],
      persist: true,
    });
    assert.equal(records.length, 4);
    for (const r of records) {
      assert.equal(
        r.validationStatus,
        'locally_execution_validated',
        `Beginner validation failed on ${spec.masterQuestionId} (${r.language}): ${r.failureCategory}`
      );
      assert.equal(r.starterCodeValidation.compiles, true);
      assert.equal(r.publicTestSummary.failedCount, 0);
      assert.equal(r.protectedTestSummary.failedCount, 0);
      assert.ok(r.incorrectSolutionRejection.rejectedCount >= 1);
    }
  }

  const totalBeginnerVal = await QuestionValidationRecord.countDocuments({
    masterQuestionId: { $in: beginnerItems.map(s => s.masterQuestionId) },
    validationStatus: 'locally_execution_validated',
  });
  assert.equal(totalBeginnerVal, 48);

  // 2. Curated/repairs: enforce full 4-language local execution validation (39 * 4 = 156 validations)
  let curatedValidatedCount = 0;
  const curatedIssues = [];
  for (const spec of curatedItems) {
    const doc = await MasterQuestion.findOne({ masterQuestionId: spec.masterQuestionId }).lean();
    const records = await validateQuestionSuite(doc, { languages: ['python', 'java', 'cpp', 'c'], persist: true });
    assert.equal(records.length, 4);
    const failed = records.filter(r => r.validationStatus !== 'locally_execution_validated');
    if (failed.length === 0) {
      curatedValidatedCount++;
    } else {
      for (const f of failed) {
        curatedIssues.push({ id: spec.masterQuestionId, lang: f.language, status: f.validationStatus, failureCategory: f.failureCategory });
      }
    }
  }
  console.log(`Beginner verified: 12/12 (48/48 runs). Curated 4-lang verified: ${curatedValidatedCount}/39.`, curatedIssues);
  assert.deepEqual(curatedIssues, [], 'Expected all 39 curated specs to validate in all 4 languages');
  assert.equal(curatedValidatedCount, 39);
});
