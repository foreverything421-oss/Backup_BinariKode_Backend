const mongoose = require('mongoose');
const { SUBMISSION_STATUS, REVIEW_STATUS } = require('../shared/utils/constants');
const tenantScopePlugin = require('../shared/plugins/tenantScope');

const evaluationSchema = new mongoose.Schema(
  {
    passedTests: { type: Number, default: 0 },
    totalTests: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: null },
    memoryKb: { type: Number, default: null },
    publicOutput: { type: String, default: null }, // stdout for visible test cases
    errorMessage: { type: String, default: null },
  },
  { _id: false }
);

const teacherReviewSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: Object.values(REVIEW_STATUS),
      default: REVIEW_STATUS.PENDING,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    feedback: {
      type: String,
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [function () { return this.ownerType !== 'independent'; }, 'College ID is required'],
      default: undefined,
      index: true,
    },
    // Independent learners own records directly; no fabricated college is ever used.
    ownerType: { type: String, enum: ['college', 'independent'], default: 'college' },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required() { return !this.questionRef?.masterQuestionId; },
    },
    questionRef: {
      kind: { type: String, enum: ['global', 'faculty', 'legacy'] },
      masterQuestionId: { type: String, default: null },
      facultyQuestionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', default: null },
      legacyQuestionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', default: null },
      version: { type: Number, min: 1 },
      contentHash: { type: String, default: null },
      testSuiteHash: { type: String, default: null },
    },
    questionVersion: {
      type: Number,
      default: 1,
    },
    mode: { type: String, enum: ['practice', 'assessment'], default: undefined },
    // Set before disclosing debugging data; later mastery must query exposure history.
    debuggingFeedbackExposed: { type: Boolean, default: false },
    assistedDebugging: { type: Boolean, default: false },
    evidencePolicyVersion: { type: Number, default: undefined },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sourceCode: {
      type: String,
      required: [true, 'Source code is required'],
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      enum: ['java', 'cpp', 'c', 'python'],
    },
    status: {
      type: String,
      enum: Object.values(SUBMISSION_STATUS),
      default: SUBMISSION_STATUS.QUEUED,
    },
    evaluation: {
      type: evaluationSchema,
      default: () => ({}),
    },
    teacherReview: {
      type: teacherReviewSchema,
      default: () => ({}),
    },
    evaluatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common query patterns (tenant-isolated & student analytics)
submissionSchema.index({ collegeId: 1, questionId: 1, studentId: 1, createdAt: -1 });
submissionSchema.index({ collegeId: 1, studentId: 1, createdAt: -1 });
submissionSchema.index({ collegeId: 1, questionId: 1, createdAt: -1 });
submissionSchema.index({ collegeId: 1, 'teacherReview.status': 1 });
submissionSchema.index({ collegeId: 1, status: 1, studentId: 1, questionId: 1, createdAt: 1 });
submissionSchema.index({ studentId: 1, questionId: 1, status: 1 });
submissionSchema.index({ studentId: 1, createdAt: -1 });
submissionSchema.index({ questionId: 1, studentId: 1, createdAt: -1 });
submissionSchema.index({ studentId: 1, 'questionRef.masterQuestionId': 1, status: 1, createdAt: -1 });
submissionSchema.pre('validate', function () {
  if (this.ownerType === 'independent' && (this.collegeId || this.questionRef?.kind !== 'global')) {
    throw new Error('Independent learners may only own global-question records without a college.');
  }
});

// Apply multi-tenant isolation plugin
submissionSchema.plugin(tenantScopePlugin);

const Submission = mongoose.model('Submission', submissionSchema);

module.exports = Submission;
