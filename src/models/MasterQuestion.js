const mongoose = require('mongoose');
const { QUESTION_STATUS, DIFFICULTY } = require('../shared/utils/constants');
const { DISCLOSURE } = require('../shared/policies/testCasePolicy');
const { validateClassification } = require('../shared/policies/learningTaxonomy');
const {
  SUPPORTED_LANGUAGES,
  COMPARATOR_MODES,
  computeContentHash,
  computeTestSuiteHash,
  deriveMasterQuestionId,
} = require('../shared/policies/masterQuestionIdentity');

const learningSchema = new mongoose.Schema({
  taxonomyVersion: Number,
  level: String,
  stage: String,
  primaryTopicId: String,
  secondaryTopicIds: { type: [String], default: undefined },
  subtopicIds: { type: [String], default: undefined },
  patternIds: { type: [String], default: undefined },
  prerequisiteIds: { type: [String], default: undefined },
  objectiveIds: { type: [String], default: undefined },
  difficultyScore: Number,
  estimatedTimeMinutes: Number,
  usage: { type: [String], default: undefined },
  pool: String,
  reviewStatus: String,
}, { _id: false, strict: 'throw' });

const provenanceSchema = new mongoose.Schema({
  source: { type: String, enum: ['original_binarikode', 'imported', 'licensed', 'unknown'], required: true },
  license: { type: String, maxlength: 120, required: true },
  evidenceReference: { type: String, maxlength: 500, required: true },
  reviewStatus: { type: String, enum: ['pending', 'reviewed', 'rejected'], default: 'pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt: { type: Date, default: null },
  reviewedVersion: { type: Number, default: null },
  reviewNote: { type: String, maxlength: 500, default: '' },
}, { _id: false, strict: 'throw' });

const exampleSchema = new mongoose.Schema({
  input: { type: String, required: true },
  output: { type: String, required: true },
  explanation: { type: String, default: '' },
}, { _id: false });

const testCaseSchema = new mongoose.Schema({
  input: { type: String, required: true },
  expectedOutput: { type: String, required: true },
  isHidden: { type: Boolean, default: true },
  disclosure: { type: String, enum: Object.values(DISCLOSURE), default: DISCLOSURE.PROTECTED },
}, { _id: true });

testCaseSchema.pre('validate', function () {
  if (this.disclosure) this.isHidden = this.disclosure !== DISCLOSURE.SAMPLE;
});

const comparatorConfigSchema = new mongoose.Schema({
  mode: { type: String, enum: COMPARATOR_MODES, default: 'trimmed_exact' },
  caseSensitive: { type: Boolean, default: true },
  floatTolerance: { type: Number, default: null },
}, { _id: false });

const mcqOptionSchema = new mongoose.Schema({
  id: { type: String, required: true, trim: true },
  text: { type: String, required: true },
}, { _id: false });

// Language variants of one MCQ live under the same question identity: same option ids and the same correct ids, only the
// code shown (and option wording that is language-specific, e.g. error names) differs. A variant is served only once reviewed.
const mcqVariantSchema = new mongoose.Schema({
  language: { type: String, enum: ['pseudocode', 'python', 'java', 'cpp', 'c'], required: true },
  prompt: { type: String, required: true },
  options: { type: [mcqOptionSchema], default: [] },
  explanation: { type: String, default: '' },
  reviewStatus: { type: String, enum: ['pending', 'reviewed'], default: 'pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
  reviewedAt: { type: Date, default: null },
  verification: { type: mongoose.Schema.Types.Mixed, default: null },
}, { _id: false, strict: 'throw' });

const mcqSchema = new mongoose.Schema({
  prompt: { type: String, required: true },
  baseLanguage: { type: String, enum: ['python', 'java', 'cpp', 'c', null], default: undefined }, // language of the base prompt's code; unset = language-neutral
  variants: { type: [mcqVariantSchema], default: undefined },
  options: { type: [mcqOptionSchema], default: [] },
  correctOptionIds: { type: [String], default: [] },
  multipleCorrect: { type: Boolean, default: false },
  explanation: { type: String, default: '' },
}, { _id: false });

const companyAssociationSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  source: { type: String, enum: ['reported_historical'], required: true },
  sourceReference: { type: String, required: true, maxlength: 500 },
  sourceReferences: { type: [String], default: [] },
  observedAt: { type: Date, required: true },
}, { _id: false, strict: 'throw' });

const masterQuestionSchema = new mongoose.Schema({
  masterQuestionId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    immutable: true,
    index: true,
  },
  kind: {
    type: String,
    enum: ['programming', 'mcq'],
    default: 'programming',
  },
  version: {
    type: Number,
    default: 1,
    min: 1,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 200,
  },
  slug: {
    type: String,
    lowercase: true,
    trim: true,
    unique: true,
    sparse: true,
  },
  description: {
    type: String,
    required: true,
    minlength: 10,
  },
  difficulty: {
    type: String,
    enum: Object.values(DIFFICULTY),
    required: true,
  },
  tags: {
    type: [String],
    default: [],
  },
  companyAssociations: { type: [companyAssociationSchema], default: [], validate: {
    validator: rows => new Set((rows || []).map(row => String(row.companyId))).size === (rows || []).length,
    message: 'Duplicate company association',
  } },
  learning: { type: learningSchema, default: undefined },
  provenance: { type: provenanceSchema, default: undefined },
  inputFormat: { type: String, default: '' },
  outputFormat: { type: String, default: '' },
  constraints: { type: [String], default: [] },
  examples: { type: [exampleSchema], default: [] },
  hints: { type: [String], default: [] },
  explanations: { type: [String], default: [] },
  starterCode: {
    java: { type: String, default: '' },
    cpp: { type: String, default: '' },
    c: { type: String, default: '' },
    python: { type: String, default: '' },
  },
  // Strictly platform-internal; never exposed in student DTOs.
  referenceSolutions: {
    java: { type: String, default: '' },
    cpp: { type: String, default: '' },
    c: { type: String, default: '' },
    python: { type: String, default: '' },
    version: { type: Number, default: 1 },
  },
  testCases: { type: [testCaseSchema], default: [] },
  mcq: { type: mcqSchema, default: undefined },
  supportedLanguages: {
    type: [{ type: String, enum: SUPPORTED_LANGUAGES }],
    default: () => [...SUPPORTED_LANGUAGES],
  },
  timeLimitMs: { type: Number, default: 5000, min: 500, max: 30000 },
  memoryLimitKb: { type: Number, default: 262144, min: 16384, max: 1048576 },
  comparatorConfig: { type: comparatorConfigSchema, default: () => ({ mode: 'trimmed_exact', caseSensitive: true }) },
  contentHash: { type: String, default: '' },
  testSuiteHash: { type: String, default: '' },
  sourceType: {
    type: String,
    enum: ['master_curated', 'master_generated', 'master_imported'],
    default: 'master_curated',
  },
  originReference: { type: String, default: '' },
  status: {
    type: String,
    enum: [...Object.values(QUESTION_STATUS), 'quarantined'],
    default: QUESTION_STATUS.DRAFT,
    index: true,
  },
  publicationState: {
    type: String,
    enum: ['draft', 'pending_review', 'approved', 'legacy_grandfathered', 'rejected', 'quarantined'],
    default: 'draft',
    index: true,
  },
  accessClass: {
    type: String,
    enum: ['public_practice', 'reserved_assessment', 'internal'],
    default: 'internal',
    index: true,
  },
  aliasIds: { type: [String], default: [] },
}, { timestamps: true });

masterQuestionSchema.index({ 'companyAssociations.companyId': 1, status: 1, accessClass: 1 });

masterQuestionSchema.pre('validate', function () {
  if (this.learning?.pool === 'reserved_assessment') this.accessClass = 'reserved_assessment';
  if (!this.masterQuestionId && (this.slug || this.title)) {
    this.masterQuestionId = deriveMasterQuestionId(this);
  }
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
  if (this.learning) {
    const errors = validateClassification(this.learning.toObject(), this);
    if (errors.length) this.invalidate('learning', errors.join('; '));
  }
  this.contentHash = computeContentHash(this.toObject());
  this.testSuiteHash = computeTestSuiteHash(this.toObject());
});

masterQuestionSchema.methods.toSafeSummary = function () {
  const obj = this.toObject();
  return {
    _id: obj._id,
    masterQuestionId: obj.masterQuestionId,
    kind: obj.kind,
    version: obj.version,
    title: obj.title,
    slug: obj.slug,
    difficulty: obj.difficulty,
    learning: obj.learning || null,
    status: obj.status,
    publicationState: obj.publicationState,
    accessClass: obj.accessClass,
    contentHash: obj.contentHash,
    testSuiteHash: obj.testSuiteHash,
    sourceType: obj.sourceType,
    supportedLanguages: obj.supportedLanguages,
    timeLimitMs: obj.timeLimitMs,
    memoryLimitKb: obj.memoryLimitKb,
    comparatorConfig: obj.comparatorConfig,
    updatedAt: obj.updatedAt,
  };
};

masterQuestionSchema.index({ accessClass: 1, status: 1, publicationState: 1, createdAt: -1, _id: -1 });
masterQuestionSchema.index({ accessClass: 1, difficulty: 1, createdAt: -1, _id: -1 });

module.exports = mongoose.model('MasterQuestion', masterQuestionSchema);
