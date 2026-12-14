process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const mongoose = require('mongoose');
const MasterQuestion = require('../src/models/MasterQuestion');
const Question = require('../src/models/Question');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const QuestionVersionSnapshot = require('../src/models/QuestionVersionSnapshot');
const QuestionImportRun = require('../src/models/QuestionImportRun');
const { runWithTenantContext } = require('../src/shared/context/tenantContext');
const { updateTeacherQuestion } = require('../src/teacher/features/question-management/services/teacherQuestion.service');
const { runMasterImport, rollbackImportRun } = require('../src/scripts/question-manager/pipeline/masterImportPipeline');
const { buildPilotCandidates } = require('../src/scripts/question-manager/pipeline/processPilotBatch');

const uri = process.env.MASTER_PIPELINE_TEST_MONGODB_URI;
const dbName = `master_pipeline_test_${process.pid}_${Date.now()}`;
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
    Question.init(),
    QuestionValidationRecord.init(),
    QuestionVersionSnapshot.init(),
    QuestionImportRun.init(),
  ]);
});

after(async () => {
  if (connected) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('pilot batch dry-run, idempotent apply, local execution validation, version update and rollback', { skip: !uri }, async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'binarikode-pilot-'));
  try {
    const candidates = buildPilotCandidates();

    // 1. Dry-run makes zero MasterQuestion inserts
    const dryRes = await runMasterImport(candidates, {
      mode: 'dry_run',
      sourceName: 'pilot:test-dry',
      manifestPath: path.join(tmpDir, 'dry-manifest.json'),
    });
    assert.equal(dryRes.created, 18);
    assert.equal(await MasterQuestion.countDocuments(), 0);
    assert.equal(await QuestionImportRun.countDocuments(), 0, 'read-only dry run must not write audit records');
    assert.equal(fs.statSync(dryRes.manifestPath).mode & 0o777, 0o600);

    // 2. Apply with validation on Foundation drafts + all 16 repair specs (validate Python & Java as specified on each candidate)
    const applyRes = await runMasterImport(candidates, {
      mode: 'apply',
      sourceName: 'pilot:test-apply',
      runValidation: true,
      batchSize: 6,
      concurrency: 2,
      backupDir: tmpDir,
      manifestPath: path.join(tmpDir, 'apply-manifest.json'),
    });
    assert.equal(applyRes.status, 'completed');
    assert.equal(applyRes.created, 18);
    assert.equal(applyRes.failures.length, 0);
    assert.equal(applyRes.conflicts.length, 0);
    assert.equal(await MasterQuestion.countDocuments(), 18);

    // Verify all 18 pilots remain unpublished drafts / pending_review (never auto-approved without provenance/Judge0 review)
    const draftsInDb = await MasterQuestion.find({}).lean();
    assert.ok(draftsInDb.every(m => m.publicationState !== 'approved'));
    assert.ok(draftsInDb.every(m => m.status === 'draft' || m.publicationState !== 'approved'));

    // Verify Foundation drafts each have 4 passing local_sandbox validation records (java, cpp, c, python)
    const swapValidations = await QuestionValidationRecord.find({
      masterQuestionId: 'mq_foundation-swap-two-signed-integers',
      validationStatus: 'locally_execution_validated',
    }).lean();
    assert.equal(swapValidations.length, 4);

    // All 16 repair candidates also passed their specified Python/Java execution validations
    const allPassRecords = await QuestionValidationRecord.countDocuments({
      validationStatus: 'locally_execution_validated',
    });
    assert.equal(allPassRecords, 2 * 4 + 16); // 8 Foundation language records + 16 repair candidate records

    // 3. Re-running identical import is strictly idempotent
    const secondRes = await runMasterImport(candidates, {
      mode: 'apply',
      sourceName: 'pilot:test-idempotent',
      runValidation: false,
    });
    assert.equal(secondRes.created, 0);
    assert.equal(secondRes.updated, 0);
    assert.equal(secondRes.skipped, 18);

    // 4. Editing a master question creates snapshot, bumps version, expires old validations, and supports rollback
    const editedSwap = {
      ...candidates[0],
      description: `${candidates[0].description} Ensure single space between outputs.`,
    };
    const updateRes = await runMasterImport([editedSwap], {
      mode: 'apply',
      sourceName: 'pilot:test-update',
      runValidation: false,
      backupDir: tmpDir,
    });
    assert.equal(updateRes.updated, 1);
    const updatedMaster = await MasterQuestion.findOne({ masterQuestionId: 'mq_foundation-swap-two-signed-integers' }).lean();
    assert.equal(updatedMaster.version, 2);
    assert.equal(await QuestionVersionSnapshot.countDocuments({ masterQuestionId: 'mq_foundation-swap-two-signed-integers', version: 1 }), 1);
    const expiredCount = await QuestionValidationRecord.countDocuments({
      masterQuestionId: 'mq_foundation-swap-two-signed-integers',
      validationStatus: 'expired',
    });
    assert.equal(expiredCount, 4);

    // Rollback restores version 1 cleanly
    const rbRes = await rollbackImportRun(updateRes.runId);
    assert.equal(rbRes.restored, 1);
    const restoredMaster = await MasterQuestion.findOne({ masterQuestionId: 'mq_foundation-swap-two-signed-integers' }).lean();
    assert.equal(restoredMaster.version, 1);

    // 5. Institution staff cannot edit a synchronized platform copy as tenant content.
    const collegeId = new mongoose.Types.ObjectId();
    const admin = { _id: new mongoose.Types.ObjectId(), role: 'college_admin', collegeId };
    await runWithTenantContext({ collegeId }, async () => {
      const instDoc = await Question.create({
        collegeId,
        title: restoredMaster.title,
        description: restoredMaster.description,
        difficulty: restoredMaster.difficulty,
        master: {
          masterQuestionId: restoredMaster.masterQuestionId,
          masterQuestionVersion: 1,
          contentHash: restoredMaster.contentHash,
          testSuiteHash: restoredMaster.testSuiteHash,
          sourceType: 'master_generated',
          lastSyncedVersion: 1,
          institutionOverrideStatus: 'synced',
        },
      });
      await assert.rejects(updateTeacherQuestion(instDoc._id, admin, {
        description: 'Custom institution wording override.',
      }), /permission/);
      const unchanged = await Question.findById(instDoc._id);
      assert.equal(unchanged.description, restoredMaster.description);
      assert.equal(unchanged.version, 1);
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
