const mongoose = require('mongoose');
const { SESSION_STATUS, VIOLATION_TYPES } = require('../shared/utils/constants');
const tenantScopePlugin = require('../shared/plugins/tenantScope');

const draftSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    code: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'java',
    },
    lastSavedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const sessionSubmissionSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
      default: null,
    },
    sourceCode: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'java',
    },
    passedTests: {
      type: Number,
      default: 0,
    },
    totalTests: {
      type: Number,
      default: 0,
    },
    score: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const violationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(VIOLATION_TYPES),
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    strikeNumber: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const assessmentSessionSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assessment',
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roundNumber: {
      type: Number,
      default: 1,
      min: 1,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    evaluatedAt: { type: Date, default: null },
    mutationToken: { type: String, default: null, select: false },
    mutationLockUntil: { type: Date, default: null, select: false },
    status: {
      type: String,
      enum: Object.values(SESSION_STATUS),
      default: SESSION_STATUS.IN_PROGRESS,
    },
    terminationReason: {
      type: String,
      default: null,
    },
    drafts: {
      type: [draftSchema],
      default: [],
    },
    mcqAnswers: {
      type: [new mongoose.Schema({
        questionId: { type: String, required: true },
        selectedOptionIds: { type: [String], default: [] },
        lastSavedAt: { type: Date, default: Date.now },
      }, { _id: false })],
      default: [],
    },
    mcqResults: {
      type: [new mongoose.Schema({
        sectionId: String,
        questionId: String,
        score: Number,
        maxScore: Number,
      }, { _id: false })],
      default: [],
    },
    submissions: {
      type: [sessionSubmissionSchema],
      default: [],
    },
    violations: {
      type: [violationSchema],
      default: [],
    },
    warningCount: {
      type: Number,
      default: 0,
    },
    totalScore: {
      type: Number,
      default: 0,
    },
    maxScore: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes: one session per student per assessment round per college
assessmentSessionSchema.index({ collegeId: 1, assessmentId: 1, studentId: 1, roundNumber: 1 }, { unique: true });
assessmentSessionSchema.index({ collegeId: 1, assessmentId: 1, status: 1 });
assessmentSessionSchema.index({ collegeId: 1, assessmentId: 1, totalScore: -1, submittedAt: 1 });
assessmentSessionSchema.index({ collegeId: 1, studentId: 1, createdAt: -1 });
assessmentSessionSchema.index({ evaluatedAt: 1, status: 1, expiresAt: 1 });

// Apply multi-tenant isolation plugin
assessmentSessionSchema.plugin(tenantScopePlugin);

const AssessmentSession = mongoose.model('AssessmentSession', assessmentSessionSchema);

// Ensure legacy 3-field unique index (without roundNumber) is replaced by the 4-field per-round index
const ensurePerRoundIndex = () => {
  AssessmentSession.collection
    .dropIndex('collegeId_1_assessmentId_1_studentId_1')
    .catch(() => {})
    .finally(() => {
      AssessmentSession.syncIndexes().catch(() => {});
    });
};

if (mongoose.connection.readyState === 1) {
  ensurePerRoundIndex();
} else {
  mongoose.connection.once('connected', ensurePerRoundIndex);
}

module.exports = AssessmentSession;
