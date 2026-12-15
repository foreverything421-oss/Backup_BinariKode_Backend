process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const {
  computeContentHash,
  computeTestSuiteHash,
  deriveMasterQuestionId,
  compareOutputs,
  evaluateInstitutionCopyState,
} = require('../src/shared/policies/masterQuestionIdentity');
const { evaluatePublicationEligibility } = require('../src/shared/policies/questionPublicationPolicy');
const { drafts: foundationDrafts } = require('../src/scripts/question-manager/drafts/foundationBatch.v1');
const { validateLanguageExecution } = require('../src/scripts/question-manager/core/validationPipeline');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const { buildInventory } = require('../src/scripts/question-manager/core/learningInventory');
const { buildPilotCandidates } = require('../src/scripts/question-manager/pipeline/processPilotBatch');

test('canonical master hashing and comparator modes detect drift accurately', () => {
  const base = foundationDrafts[0];
  const hashA = computeContentHash(base);
  const suiteA = computeTestSuiteHash(base);
  assert.equal(deriveMasterQuestionId(base), 'mq_foundation-swap-two-signed-integers');

  // Changing title/slug alone does not change canonical master identity once mapped
  const renamed = { ...base, title: 'Different Title', slug: 'different-slug', master: { masterQuestionId: 'mq_foundation-swap-two-signed-integers' } };
  assert.equal(deriveMasterQuestionId(renamed), 'mq_foundation-swap-two-signed-integers');

  // Changing time limit or test case invalidates hashes
  assert.notEqual(computeContentHash({ ...base, timeLimitMs: 1000 }), hashA);
  const tweakedCases = [...base.testCases];
  tweakedCases[2] = { ...tweakedCases[2], expectedOutput: '99 99\n' };
  assert.notEqual(computeTestSuiteHash({ ...base, testCases: tweakedCases }), suiteA);

  // Comparators
  assert.equal(compareOutputs('1   2\n3  4', '1 2\n3 4', { mode: 'line_tokens' }), true);
  assert.equal(compareOutputs('b\na\n', 'a\nb\n', { mode: 'unordered_lines' }), true);
  assert.equal(compareOutputs('3.1415927', '3.1415926', { mode: 'float_tolerance', floatTolerance: 1e-5 }), true);

  // Drift detection across institution copies
  const master = { ...base, version: 2, contentHash: hashA, testSuiteHash: suiteA, masterQuestionId: 'mq_swap' };
  assert.equal(evaluateInstitutionCopyState({ ...base, master: { masterQuestionId: 'mq_swap', lastSyncedVersion: 2, contentHash: hashA, testSuiteHash: suiteA } }, master).status, 'synced');
  assert.equal(evaluateInstitutionCopyState({ ...base, master: { masterQuestionId: 'mq_swap', lastSyncedVersion: 1, contentHash: hashA, testSuiteHash: suiteA } }, master).status, 'sync_eligible');
  assert.equal(evaluateInstitutionCopyState({ ...base, description: 'Modified locally by teacher', master: { masterQuestionId: 'mq_swap', lastSyncedVersion: 2, contentHash: hashA, testSuiteHash: suiteA, institutionOverrideStatus: 'locally_modified' } }, master).status, 'locally_modified');
  assert.equal(evaluateInstitutionCopyState({ ...base, createdBy: new mongoose.Types.ObjectId() }, master).status, 'teacher_private');
});

test('publication gate rejects metadata-only review and invalidates stale validation records', () => {
  const reviewedMeta = {
    taxonomyVersion: 1,
    level: 'beginner',
    stage: 'foundation',
    primaryTopicId: 'variables',
    secondaryTopicIds: [],
    subtopicIds: ['variables.swapping'],
    objectiveIds: ['variables.swapping.apply'],
    patternIds: ['input-output'],
    prerequisiteIds: ['variables.integers'],
    difficultyScore: 2,
    estimatedTimeMinutes: 8,
    usage: ['foundation-learning'],
    pool: 'public_practice',
    reviewStatus: 'reviewed',
  };
  const validProvenance = {
    source: 'original_binarikode',
    license: 'internal_original',
    evidenceReference: 'internal:review-ticket-101',
    reviewStatus: 'reviewed',
    reviewedBy: new mongoose.Types.ObjectId(),
    reviewedAt: new Date(),
  };
  const candidate = {
    ...foundationDrafts[0],
    status: 'published',
    isAssessmentOnly: false,
    visibility: { scope: 'college' },
    learning: reviewedMeta,
    provenance: validProvenance,
  };

  // No validation records => blocked even though classification & provenance are reviewed!
  const noVal = evaluatePublicationEligibility(candidate, []);
  assert.equal(noVal.eligible, false);
  assert.ok(noVal.blockers.some(b => b.startsWith('missing_execution_validation:')));

  const contentHash = computeContentHash(candidate);
  const testSuiteHash = computeTestSuiteHash(candidate);
  const makeRecs = (overrides = {}) => ['java', 'cpp', 'c', 'python'].map(language => ({
    language,
    contentHash,
    testSuiteHash,
    timeLimitMs: candidate.timeLimitMs,
    memoryLimitKb: candidate.memoryLimitKb,
    comparatorConfig: { mode: 'trimmed_exact', caseSensitive: true },
    environment: 'local_sandbox',
    validationStatus: 'locally_execution_validated',
    starterCodeValidation: { compiles: true, status: 'accepted' },
    publicTestSummary: { total: 2, passed: 2, failedCount: 0 },
    protectedTestSummary: { total: 10, passed: 10, failedCount: 0 },
    incorrectSolutionRejection: { testedCount: 2, rejectedCount: 2 },
    independentVerification: { method: 'mathematical', passed: true, casesChecked: 12 },
    validatedAt: new Date(),
    ...overrides,
  }));

  // Local validation passes when requireJudge0 is false, but blocks with pending_judge0_validation when requireJudge0 is true
  const localOk = evaluatePublicationEligibility(candidate, makeRecs(), { requireJudge0: false });
  assert.equal(localOk.eligible, true);
  assert.equal(localOk.status, 'approved');

  const judge0Required = evaluatePublicationEligibility(candidate, makeRecs(), { requireJudge0: true });
  assert.equal(judge0Required.eligible, false);
  assert.equal(judge0Required.status, 'pending_judge0_validation');

  // If question specification changes without re-validating, old records stop matching!
  const modified = { ...candidate, description: `${candidate.description} Extra constraint.` };
  const staleCheck = evaluatePublicationEligibility(modified, makeRecs(), { requireJudge0: false });
  assert.equal(staleCheck.eligible, false);
  assert.ok(staleCheck.blockers.some(b => b.startsWith('missing_execution_validation:')));

  // Reserved assessment: provider-independent evidence (no Judge0 requirement) but never without independent verification,
  // performance/resource validation and a recorded executor.
  const reserved = {
    ...candidate,
    isAssessmentOnly: true,
    learning: { ...reviewedMeta, pool: 'reserved_assessment', usage: ['foundation-assessment'] },
  };
  const perf = { performanceValidation: { passed: true, maxTimeMs: 40, maxMemoryKb: 9000 }, runtimeConfig: { executor: 'local_sandbox' } };
  const reservedNoPerf = evaluatePublicationEligibility(reserved, makeRecs());
  assert.equal(reservedNoPerf.eligible, false);
  assert.ok(reservedNoPerf.blockers.some(b => b.startsWith('performance_validation_required:')));
  assert.equal(evaluatePublicationEligibility(reserved, makeRecs(perf)).eligible, true);
  const noIndep = evaluatePublicationEligibility(reserved, makeRecs({ ...perf, independentVerification: { method: 'none', passed: false, casesChecked: 0 } }));
  assert.ok(noIndep.blockers.some(b => b.startsWith('independent_verification_required:')));
  assert.equal(evaluatePublicationEligibility(reserved, makeRecs(perf), { requireJudge0: true }).eligible, false);
});

test('validationPipeline validates Foundation drafts across languages and protects hidden cases in summaries', async () => {
  const draft = { ...foundationDrafts[0], masterQuestionId: 'mq_foundation-swap-two-signed-integers' };
  const recordObj = await validateLanguageExecution(draft, 'python', { environment: 'local_sandbox' });
  assert.equal(recordObj.validationStatus, 'locally_execution_validated');
  assert.equal(recordObj.starterCodeValidation.compiles, true);
  assert.equal(recordObj.publicTestSummary.passed, 2);
  assert.equal(recordObj.protectedTestSummary.passed, 10);
  assert.equal(recordObj.incorrectSolutionRejection.rejectedCount, 2);

  // Inject sentinel protected test data and verify QuestionValidationRecord.toSafeSummary hides details
  const doc = new QuestionValidationRecord({
    ...recordObj,
    restrictedEvidenceRef: 'SECRET_PROTECTED_INPUT_2147483647',
  });
  const safe = doc.toSafeSummary();
  assert.ok(!JSON.stringify(safe).includes('SECRET_PROTECTED_INPUT'));
  assert.equal(safe.protectedTestSummary.total, 10);
});

test('pilot batch builder includes 2 Foundation drafts and 16 prepared repair candidates, and inventory separates master vs tenant records', () => {
  const pilot = buildPilotCandidates();
  assert.equal(pilot.length, 18);
  assert.equal(new Set(pilot.map(p => p.masterQuestionId)).size, 18);

  const report = buildInventory(
    [
      {
        _id: 'q1',
        collegeId: 't1',
        title: 'Two Sum',
        status: 'published',
        difficulty: 'Easy',
        master: { masterQuestionId: 'mq_two-sum', lastSyncedVersion: 1, institutionOverrideStatus: 'synced' },
        constraints: ['n >= 2'],
        examples: [{ input: '1', output: '1' }],
        testCases: [{ input: '1', expectedOutput: '1', disclosure: 'public_sample' }],
      },
      {
        _id: 'q2',
        collegeId: 't2',
        title: 'Two Sum',
        status: 'published',
        difficulty: 'Easy',
        master: { masterQuestionId: 'mq_two-sum', lastSyncedVersion: 1, institutionOverrideStatus: 'locally_modified' },
        constraints: ['n >= 2'],
        examples: [{ input: '1', output: '1' }],
        testCases: [{ input: '1', expectedOutput: '1', disclosure: 'public_sample' }],
      },
      {
        _id: 'q3',
        collegeId: 't1',
        title: 'Teacher Quiz',
        status: 'draft',
        difficulty: 'Easy',
        createdBy: 'teacher-1',
        testCases: [{ input: '1', expectedOutput: '1', disclosure: 'protected' }],
      },
    ],
    [],
    {
      masterQuestions: [
        { masterQuestionId: 'mq_two-sum', kind: 'programming', title: 'Two Sum', version: 1, contentHash: 'c1', testSuiteHash: 't1' },
      ],
    }
  );
  assert.equal(report.summary.masterQuestionCount, 1);
  assert.equal(report.summary.institutionRecords, 3);
  assert.equal(report.summary.teacherCreatedQuestions, 1);
  assert.equal(report.summary.institutionCustomizedQuestions, 1);
  assert.equal(report.summary.institutionCopiesMissingMasterMapping, 0);
});

after(() => {
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});
