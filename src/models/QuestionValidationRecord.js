const mongoose = require('mongoose');
const { SUPPORTED_LANGUAGES, COMPARATOR_MODES } = require('../shared/policies/masterQuestionIdentity');

const caseSummarySchema = new mongoose.Schema({
  total: { type: Number, default: 0, min: 0 },
  passed: { type: Number, default: 0, min: 0 },
  failedCount: { type: Number, default: 0, min: 0 },
}, { _id: false });

const incorrectSampleResultSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rejected: { type: Boolean, required: true },
  actualVerdict: { type: String, required: true },
}, { _id: false });

const validationRecordSchema = new mongoose.Schema({
  masterQuestionId: { type: String, default: null, index: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', default: null, index: true },
  questionVersion: { type: Number, required: true, min: 1 },
  contentHash: { type: String, required: true },
  testSuiteHash: { type: String, required: true },
  referenceSolutionVersion: { type: Number, default: 1 },
  language: { type: String, enum: SUPPORTED_LANGUAGES, required: true },
  runtimeVersion: { type: String, default: 'unknown' },
  runtimeConfig: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  comparatorConfig: {
    mode: { type: String, enum: COMPARATOR_MODES, default: 'trimmed_exact' },
    caseSensitive: { type: Boolean, default: true },
    floatTolerance: { type: Number, default: null },
  },
  timeLimitMs: { type: Number, required: true, min: 100 },
  memoryLimitKb: { type: Number, required: true, min: 1024 },
  environment: {
    type: String,
    enum: ['local_sandbox', 'judge0'],
    required: true,
  },
  validationStatus: {
    type: String,
    enum: [
      'draft',
      'structurally_valid',
      'locally_execution_validated',
      'judge0_execution_validated',
      'pending_human_review',
      'approved_for_publication',
      'rejected',
      'quarantined',
      'expired',
    ],
    required: true,
    index: true,
  },
  publicTestSummary: { type: caseSummarySchema, default: () => ({ total: 0, passed: 0, failedCount: 0 }) },
  protectedTestSummary: { type: caseSummarySchema, default: () => ({ total: 0, passed: 0, failedCount: 0 }) },
  starterCodeValidation: {
    compiles: { type: Boolean, default: false },
    status: { type: String, default: 'not_checked' },
    failureCategory: { type: String, default: null },
  },
  incorrectSolutionRejection: {
    testedCount: { type: Number, default: 0, min: 0 },
    rejectedCount: { type: Number, default: 0, min: 0 },
    details: { type: [incorrectSampleResultSchema], default: [] },
  },
  independentVerification: {
    method: { type: String, enum: ['none', 'differential', 'brute_force', 'property', 'mathematical', 'manual'], default: 'none' },
    passed: { type: Boolean, default: false },
    casesChecked: { type: Number, default: 0 },
  },
  performanceValidation: {
    passed: { type: Boolean, default: false },
    maxTimeMs: { type: Number, default: null },
    maxMemoryKb: { type: Number, default: null },
  },
  validatorVersion: { type: String, default: '1.0.0' },
  validatedAt: { type: Date, default: Date.now },
  failureCategory: { type: String, default: null },
  // Restricted internal reference only; never expose protected inputs/outputs in summaries.
  restrictedEvidenceRef: { type: String, default: null },
  invalidatedReason: { type: String, default: null },
  invalidatedAt: { type: Date, default: null },
}, { timestamps: true });

validationRecordSchema.index(
  { masterQuestionId: 1, questionVersion: 1, contentHash: 1, testSuiteHash: 1, language: 1, environment: 1 },
  { sparse: true }
);
validationRecordSchema.index(
  { questionId: 1, questionVersion: 1, contentHash: 1, testSuiteHash: 1, language: 1, environment: 1 },
  { sparse: true }
);

/**
 * Safe public/admin summary omitting protected case inputs/outputs/stderr/references.
 */
validationRecordSchema.methods.toSafeSummary = function () {
  const obj = this.toObject();
  return {
    _id: obj._id,
    masterQuestionId: obj.masterQuestionId,
    questionId: obj.questionId,
    questionVersion: obj.questionVersion,
    contentHash: obj.contentHash,
    testSuiteHash: obj.testSuiteHash,
    referenceSolutionVersion: obj.referenceSolutionVersion,
    language: obj.language,
    runtimeVersion: obj.runtimeVersion,
    comparatorConfig: obj.comparatorConfig,
    timeLimitMs: obj.timeLimitMs,
    memoryLimitKb: obj.memoryLimitKb,
    environment: obj.environment,
    validationStatus: obj.validationStatus,
    publicTestSummary: obj.publicTestSummary,
    protectedTestSummary: obj.protectedTestSummary,
    starterCodeValidation: obj.starterCodeValidation,
    incorrectSolutionRejection: {
      testedCount: obj.incorrectSolutionRejection?.testedCount || 0,
      rejectedCount: obj.incorrectSolutionRejection?.rejectedCount || 0,
    },
    independentVerification: obj.independentVerification,
    performanceValidation: obj.performanceValidation,
    validatorVersion: obj.validatorVersion,
    validatedAt: obj.validatedAt,
    failureCategory: obj.failureCategory,
    invalidatedReason: obj.invalidatedReason,
    invalidatedAt: obj.invalidatedAt,
  };
};

module.exports = mongoose.model('QuestionValidationRecord', validationRecordSchema);
