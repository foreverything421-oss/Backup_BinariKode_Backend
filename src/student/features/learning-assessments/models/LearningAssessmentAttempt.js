const mongoose = require('mongoose');
const tenantScope = require('../../../../shared/plugins/tenantScope');
const { DISCLOSURE } = require('../../../../shared/policies/testCasePolicy');
const { COMPARATOR_MODES, SUPPORTED_LANGUAGES } = require('../../../../shared/policies/masterQuestionIdentity');

const frozenMcqItemSchema = new mongoose.Schema({
  itemId: { type: String, required: true },
  masterQuestionId: { type: String, default: null },
  prompt: { type: String, required: true },
  options: { type: [{ id: { type: String, required: true }, text: { type: String, required: true }, _id: false }], default: [] },
  correctOptionIds: { type: [String], default: [] },
  multipleCorrect: { type: Boolean, default: false },
  explanation: { type: String, default: '' },
  variantLanguage: { type: String, default: null },
  marks: { type: Number, default: 2, min: 1 },
  topicId: { type: String, required: true },
  subtopicId: { type: String, required: true },
  objectiveId: { type: String, required: true },
  stageTag: { type: String, default: null }, // e.g. foundation / beginner / intermediate / advanced for unsure diagnostic
}, { _id: false });

const frozenCodingItemSchema = new mongoose.Schema({
  itemId: { type: String, required: true },
  masterQuestionId: { type: String, default: null },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', default: null },
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { type: String, default: 'Easy' },
  inputFormat: { type: String, default: '' },
  outputFormat: { type: String, default: '' },
  constraints: { type: [String], default: [] },
  examples: { type: [{ input: String, output: String, explanation: String, _id: false }], default: [] },
  starterCode: { java: String, cpp: String, c: String, python: String },
  testCases: {
    type: [{
      input: String,
      expectedOutput: String,
      isHidden: Boolean,
      disclosure: { type: String, enum: Object.values(DISCLOSURE), default: DISCLOSURE.PROTECTED },
      _id: false,
    }],
    default: [],
  },
  supportedLanguages: { type: [{ type: String, enum: SUPPORTED_LANGUAGES }], default: () => [...SUPPORTED_LANGUAGES] },
  comparatorConfig: {
    mode: { type: String, enum: COMPARATOR_MODES, default: 'trimmed_exact' },
    caseSensitive: { type: Boolean, default: true },
    floatTolerance: { type: Number, default: null },
  },
  timeLimitMs: { type: Number, default: 5000 },
  memoryLimitKb: { type: Number, default: 262144 },
  marks: { type: Number, default: 10, min: 1 },
  topicId: { type: String, required: true },
  subtopicId: { type: String, required: true },
  objectiveId: { type: String, required: true },
  stageTag: { type: String, default: null },
}, { _id: false });

const mcqAnswerSchema = new mongoose.Schema({
  itemId: { type: String, required: true },
  selectedOptionIds: { type: [String], default: [] },
  savedAt: { type: Date, default: Date.now },
}, { _id: false });

const codingAnswerSchema = new mongoose.Schema({
  itemId: { type: String, required: true },
  language: { type: String, enum: SUPPORTED_LANGUAGES, default: 'python' },
  sourceCode: { type: String, default: '' },
  lastRunStatus: { type: String, default: null },
  passedTests: { type: Number, default: 0 },
  totalTests: { type: Number, default: 0 },
  savedAt: { type: Date, default: Date.now },
}, { _id: false });

const attemptSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assessmentType: {
    type: String,
    enum: ['diagnostic', 'foundation_completion', 'topic_mastery', 'level_promotion', 'remedial'],
    required: true,
  },
  targetLevel: {
    type: String,
    enum: ['foundation', 'beginner', 'intermediate', 'advanced', 'unsure'],
    required: true,
  },
  topicId: { type: String, default: null },
  subtopicIds: { type: [String], default: [] },
  status: {
    type: String,
    enum: ['active', 'submitted', 'completed', 'expired', 'abandoned', 'invalidated', 'awaiting_evaluation'],
    default: 'active',
    index: true,
  },
  retakeNumber: { type: Number, default: 1, min: 1 },
  timeLimitMinutes: { type: Number, required: true, min: 5, max: 240 },
  startedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  submittedAt: { type: Date, default: null },
  lastSavedAt: { type: Date, default: null },
  warningCount: { type: Number, default: 0, min: 0 },
  violations: { type: [{ type: { type: String, maxlength: 40 }, at: { type: Date, default: Date.now }, _id: false }], default: [] },
  mcqItems: { type: [frozenMcqItemSchema], default: [] },
  codingItems: { type: [frozenCodingItemSchema], default: [] },
  mcqAnswers: { type: [mcqAnswerSchema], default: [] },
  codingAnswers: { type: [codingAnswerSchema], default: [] },
  evaluation: {
    totalScore: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    mcqScore: { type: Number, default: 0 },
    mcqMaxScore: { type: Number, default: 0 },
    codingScore: { type: Number, default: 0 },
    codingMaxScore: { type: Number, default: 0 },
    passed: { type: Boolean, default: false },
    recommendedLevel: { type: String, default: null },
    recommendedStage: { type: String, default: null },
    weakTopics: { type: [String], default: [] },
    failedObjectives: { type: [String], default: [] },
    remediationTier: { type: Number, default: 0 },
    remediationAssigned: { type: Number, default: 0 },
    badgeAwarded: { type: Boolean, default: false },
    promotedToLevel: { type: String, default: null },
    mentorAssistanceRecommended: { type: Boolean, default: false },
  },
}, { timestamps: true, strict: 'throw' });

// Enforces strictly one active learning assessment per student per tenant
attemptSchema.index(
  { collegeId: 1, studentId: 1 },
  { unique: true, partialFilterExpression: { status: 'active' } }
);
attemptSchema.index({ collegeId: 1, studentId: 1, assessmentType: 1, createdAt: -1 });
attemptSchema.plugin(tenantScope);

module.exports = mongoose.model('LearningAssessmentAttempt', attemptSchema);
