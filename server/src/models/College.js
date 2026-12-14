const mongoose = require('mongoose');
const { COLLEGE_STATUS } = require('../shared/utils/constants');

const planSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      default: 'trial',
      trim: true,
    },
    maxStudents: {
      type: Number,
      default: 100,
      min: 1,
    },
    maxTeachers: {
      type: Number,
      default: 20,
      min: 1,
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
      trim: true,
      uppercase: true,
      maxlength: 6,
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly', 'one_time', 'custom'],
      default: 'yearly',
    },
    judgeRunsPerMonth: {
      type: Number,
      default: 5000,
      min: 0,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days trial
    },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    allowStudentSelfRegister: {
      type: Boolean,
      default: false,
    },
    allowCrossDeptPractice: {
      type: Boolean,
      default: true,
    },
    requireHodApprovalForCrossDeptAssessment: {
      type: Boolean,
      default: true,
    },
    defaultLanguages: {
      type: [String],
      default: ['java', 'python', 'cpp', 'c'],
    },
  },
  { _id: false }
);

const collegeSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['college', 'micro_hub'], default: 'college', immutable: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, immutable: true },
    name: {
      type: String,
      required: [true, 'College name is required'],
      trim: true,
      minlength: [2, 'College name must be at least 2 characters'],
      maxlength: [200, 'College name cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      required: [true, 'College slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug may only contain lowercase alphanumeric characters and hyphens'],
    },
    code: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_-]+$/, 'Code may only contain lowercase alphanumeric characters, underscores, and hyphens'],
    },
    logoUrl: {
      type: String,
      default: null,
      trim: true,
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata',
      trim: true,
    },
    emailDomains: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: Object.values(COLLEGE_STATUS),
      default: COLLEGE_STATUS.TRIAL,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    deletedExpiresAt: {
      type: Date,
      default: null,
    },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    plan: {
      type: planSchema,
      default: () => ({}),
    },
    settings: {
      type: settingsSchema,
      default: () => ({}),
    },
    // 'legacy': existing institutions that still hold tenant copies of the original bank (flag decides).
    // 'shared': created after the shared-bank architecture; has NO tenant copies, so it must use the shared
    // read path even if ENABLE_SHARED_QUESTION_BANK is switched off (rollback must not empty its catalog).
    questionBankMode: { type: String, enum: ['legacy', 'shared'], default: 'legacy' },
    learningProvisioning: {
      status: {
        type: String,
        enum: ['pending', 'provisioning', 'partially_provisioned', 'completed', 'failed', 'awaiting_review'],
        default: 'pending',
      },
      targetMasterVersion: { type: Number, default: null },
      provisionedCount: { type: Number, default: 0 },
      skippedCount: { type: Number, default: 0 },
      conflictCount: { type: Number, default: 0 },
      lastError: { type: String, default: null },
      startedAt: { type: Date, default: null },
      completedAt: { type: Date, default: null },
      lastSyncRunId: { type: String, default: null },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
collegeSchema.index({ status: 1 });
collegeSchema.index({ status: 1, deletedExpiresAt: 1 });
collegeSchema.index({ emailDomains: 1 });

const College = mongoose.model('College', collegeSchema);

module.exports = College;
