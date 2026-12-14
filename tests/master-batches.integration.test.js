process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const MasterQuestion = require('../src/models/MasterQuestion');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const QuestionImportRun = require('../src/models/QuestionImportRun');
const QuestionVersionSnapshot = require('../src/models/QuestionVersionSnapshot');
const { validateClassification } = require('../src/shared/policies/learningTaxonomy');
const { getAllAuthoredMasterItems, getAllFoundationMasterItems, getAllBeginnerMasterItems } = require('../src/scripts/question-manager/batches/masterBankBatchRunner');
const { runMasterImport } = require('../src/scripts/question-manager/pipeline/masterImportPipeline');
const { validateQuestionSuite } = require('../src/scripts/question-manager/core/validationPipeline');

const uri = process.env.MASTER_BATCHES_TEST_MONGODB_URI;
const dbName = `master_batches_test_${process.pid}_${Date.now()}`;
let connected = false;

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) {
    throw new Error('Only an isolated local MongoDB server is permitted.');
  }
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([
    MasterQuestion.init(),
    QuestionValidationRecord.init(),
    QuestionImportRun.init(),
    QuestionVersionSnapshot.init(),
  ]);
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

test('all 1810 authored master specs pass taxonomy v1 classification checks', () => {
  const items = getAllAuthoredMasterItems();
  const foundationItems = getAllFoundationMasterItems();
  const beginnerItems = getAllBeginnerMasterItems();
  assert.equal(foundationItems.length, 80);
  assert.ok(beginnerItems.length >= 167);
  assert.equal(items.length, 1810);
  assert.equal(items.filter(i => i.kind === 'programming').length, 1750);
  assert.equal(items.filter(i => i.kind === 'mcq').length, 60);
  for (const item of items) {
    const errors = validateClassification(item.learning, item);
    assert.deepEqual(errors, [], `Taxonomy error on ${item.masterQuestionId}: ${errors.join(', ')}`);
  }
});

test('batch import of 1810 master items + 4-language local execution validation across all 80 Foundation specs (320 validations)', { skip: !uri }, async () => {
  const items = getAllAuthoredMasterItems();
  const foundationItems = getAllFoundationMasterItems();

  // Import all 810 items in 25-item batches without auto-approving unreviewed sources
  const importRes = await runMasterImport(items, {
    mode: 'apply',
    sourceName: 'batches:foundation80_beg172_cur39_int301_adv160_mcq60',
    batchSize: 25,
    runValidation: false,
  });
  assert.equal(importRes.created, 1810);
  assert.equal(importRes.failures.length, 0, JSON.stringify(importRes.failures));
  assert.equal(importRes.conflicts.length, 0, JSON.stringify(importRes.conflicts));
  assert.equal(await MasterQuestion.countDocuments(), 1810);

  // Re-running import is 100% idempotent
  const repeatRes = await runMasterImport(items, {
    mode: 'apply',
    sourceName: 'batches:idempotent-check',
    batchSize: 25,
  });
  assert.equal(repeatRes.created, 0);
  assert.equal(repeatRes.updated, 0);
  assert.equal(repeatRes.skipped, 1810);

  // Execute all 80 Foundation problems across all 4 supported languages (python, java, cpp, c -> 320 validation records!)
  for (const spec of foundationItems) {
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
        `Foundation validation failed for ${spec.masterQuestionId} (${r.language}): ${r.failureCategory}`
      );
      assert.equal(r.starterCodeValidation.compiles, true);
      assert.equal(r.publicTestSummary.failedCount, 0);
      assert.equal(r.protectedTestSummary.failedCount, 0);
      assert.ok(r.incorrectSolutionRejection.rejectedCount >= 1);
    }
  }

  const totalFoundationVal = await QuestionValidationRecord.countDocuments({
    masterQuestionId: { $in: foundationItems.map(s => s.masterQuestionId) },
    validationStatus: 'locally_execution_validated',
  });
  assert.equal(totalFoundationVal, 80 * 4);
});
