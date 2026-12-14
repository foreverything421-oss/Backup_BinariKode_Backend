process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const College = require('../src/models/College');
const MasterQuestion = require('../src/models/MasterQuestion');
const Question = require('../src/models/Question');
const QuestionVersionSnapshot = require('../src/models/QuestionVersionSnapshot');
const InstitutionSyncRun = require('../src/models/InstitutionSyncRun');
const AuditLog = require('../src/models/AuditLog');
const AuthorizedEmail = require('../src/models/AuthorizedEmail');
const User = require('../src/models/User');
const { runWithTenantContext } = require('../src/shared/context/tenantContext');
const { updateTeacherQuestion } = require('../src/teacher/features/question-management/services/teacherQuestion.service');
const { canStudentSeeQuestion } = require('../src/shared/policies/questionPolicy');
const { syncInstitutions, provisionCollegeQuestions } = require('../src/platform/services/institutionSync.service');
const platformCollegeService = require('../src/platform/services/platformCollege.service');
const { drafts: foundationDrafts } = require('../src/scripts/question-manager/drafts/foundationBatch.v1');
const { buildMasterPayload } = require('../src/scripts/question-manager/pipeline/masterImportPipeline');

const uri = process.env.SYNC_TEST_MONGODB_URI;
const dbName = `inst_sync_test_${process.pid}_${Date.now()}`;
let connected = false;

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) {
    throw new Error('Only an isolated local MongoDB server is permitted.');
  }
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Promise.all([
    College.init(),
    MasterQuestion.init(),
    Question.init(),
    QuestionVersionSnapshot.init(),
    InstitutionSyncRun.init(),
    AuditLog.init(),
    AuthorizedEmail.init(),
    User.init(),
  ]);
});

after(async () => {
  if (connected) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('retired copy-sync never writes: tenant data, teacher questions and snapshots stay untouched; reserved masters stay out of Practice; new colleges are zero-copy', { skip: !uri }, async () => {
  const actorId = new mongoose.Types.ObjectId();
  const [collegeA, collegeB] = await Promise.all([
    College.create({ name: 'Alpha Tech', slug: 'alpha-tech', code: 'ALPHA1' }),
    College.create({ name: 'Beta Engineering', slug: 'beta-eng', code: 'BETA1' }),
  ]);
  const provenance = { source: 'original_binarikode', license: 'internal_original', evidenceReference: 'review:test-1',
    reviewStatus: 'reviewed', reviewedBy: actorId, reviewedAt: new Date() };
  const masterPublic = await MasterQuestion.create({ ...buildMasterPayload({ ...foundationDrafts[0], status: 'published', provenance,
    learning: { ...foundationDrafts[0].learning, reviewStatus: 'reviewed' } }), publicationState: 'approved', status: 'published', accessClass: 'public_practice' });
  const reservedMaster = await MasterQuestion.create({ ...buildMasterPayload({ ...foundationDrafts[1], status: 'published',
    learning: { ...foundationDrafts[1].learning, pool: 'reserved_assessment', usage: ['foundation-assessment'], reviewStatus: 'reviewed' } }),
    publicationState: 'approved', status: 'published' });

  // Beta owns a legacy copy and a private faculty question; both must survive any sync call byte-for-byte.
  const legacyBetaId = new mongoose.Types.ObjectId();
  await runWithTenantContext({ collegeId: collegeB._id }, async () => {
    await Question.create({ _id: legacyBetaId, collegeId: collegeB._id, title: masterPublic.title, slug: masterPublic.slug,
      description: masterPublic.description, difficulty: masterPublic.difficulty, inputFormat: masterPublic.inputFormat,
      outputFormat: masterPublic.outputFormat, constraints: masterPublic.constraints, examples: masterPublic.examples,
      starterCode: masterPublic.starterCode, testCases: masterPublic.testCases, status: 'published',
      timeLimitMs: masterPublic.timeLimitMs, memoryLimitKb: masterPublic.memoryLimitKb });
    await Question.create({ collegeId: collegeB._id, title: 'Private Faculty Quiz', description: 'Internal faculty test question.',
      difficulty: 'Easy', createdBy: new mongoose.Types.ObjectId(), visibility: { scope: 'private', departmentIds: [] }, isAssessmentOnly: true });
  });
  const snapshotOf = async () => JSON.stringify(await runWithTenantContext({ collegeId: collegeB._id }, async () =>
    Question.find({}).sort({ _id: 1 }).lean().exec()));
  const before = await snapshotOf();
  const runsBefore = await InstitutionSyncRun.countDocuments({});

  // Dry run and apply are both read-only no-ops (no copies, no audit run, no snapshots).
  for (const mode of ['dry_run', 'apply']) {
    const r = await syncInstitutions({ mode, collegeIds: [collegeA._id, collegeB._id], actorId });
    assert.equal(r.status, 'retired_shared_bank');
    assert.equal(r.writes, 0);
    assert.equal(r.collegeResults.length, 0);
  }
  await assert.rejects(() => syncInstitutions({ mode: 'bogus' }), /Invalid mode/);
  assert.equal(await runWithTenantContext({ collegeId: collegeA._id }, async () => Question.countDocuments({}).exec()), 0,
    'college with no copies stays at zero copies');
  assert.equal(await snapshotOf(), before, 'tenant questions are untouched');
  assert.equal(await InstitutionSyncRun.countDocuments({}), runsBefore);

  // A published v2 of the master changes nothing in tenant copies (global content is resolved on read).
  masterPublic.description = `${masterPublic.description} Synchronized v2 note.`;
  masterPublic.version = 2;
  await masterPublic.save();
  await syncInstitutions({ mode: 'apply', collegeIds: [collegeA._id, collegeB._id], actorId });
  assert.equal(await snapshotOf(), before);
  assert.equal(await QuestionVersionSnapshot.countDocuments({ targetType: 'tenant_question' }), 0);

  // Reserved-assessment masters are never in the Practice pool; the public master is.
  const practice = await MasterQuestion.find({ accessClass: 'public_practice', status: 'published', publicationState: 'approved' }).lean();
  assert.ok(practice.some(m => m.masterQuestionId === masterPublic.masterQuestionId));
  assert.ok(!practice.some(m => m.masterQuestionId === reservedMaster.masterQuestionId));
  assert.equal(reservedMaster.accessClass, 'reserved_assessment');

  // New colleges are zero-copy and shared-mode.
  const onboarded = await platformCollegeService.createCollege({ _id: actorId, role: 'super_admin' },
    { name: 'Gamma Institute', slug: 'gamma-inst', code: 'GAMMA1' });
  assert.equal(onboarded.college.questionBankMode, 'shared');
  assert.equal(onboarded.college.learningProvisioning.provisionedCount, 0);
  await provisionCollegeQuestions(onboarded.college._id, actorId, { mode: 'apply', trigger: 'retry' });
  assert.equal(await runWithTenantContext({ collegeId: onboarded.college._id }, async () => Question.countDocuments({}).exec()), 0);
});
