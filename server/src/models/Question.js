const mongoose = require('mongoose');
const { QUESTION_STATUS, DIFFICULTY, VISIBILITY_SCOPE } = require('../shared/utils/constants');
const tenantScopePlugin = require('../shared/plugins/tenantScope');

const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    isHidden: { type: Boolean, default: true },
  },
  { _id: true }
);

const questionSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [10, 'Description must be at least 10 characters'],
    },
    difficulty: {
      type: String,
      enum: Object.values(DIFFICULTY),
      required: [true, 'Difficulty is required'],
    },
    visibility: {
      scope: {
        type: String,
        enum: Object.values(VISIBILITY_SCOPE),
        default: VISIBILITY_SCOPE.COLLEGE,
      },
      departmentIds: {
        type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
        default: [],
      },
    },
    isAssessmentOnly: {
      type: Boolean,
      default: false,
    },
    version: {
      type: Number,
      default: 1,
    },
    tags: {
      type: [String],
      default: [],
    },
    inputFormat: {
      type: String,
      default: '',
    },
    outputFormat: {
      type: String,
      default: '',
    },
    constraints: {
      type: [String],
      default: [],
    },
    examples: {
      type: [exampleSchema],
      default: [],
    },
    starterCode: {
      java: { type: String, default: '' },
      cpp: { type: String, default: '' },
      c: { type: String, default: '' },
      python: { type: String, default: '' },
    },
    testCases: {
      type: [testCaseSchema],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Platform practice questions have no faculty author.
    },
    status: {
      type: String,
      enum: Object.values(QUESTION_STATUS),
      default: QUESTION_STATUS.DRAFT,
    },
    timeLimitMs: {
      type: Number,
      default: 5000, // 5 seconds
    },
    memoryLimitKb: {
      type: Number,
      default: 262144, // 256 MB
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for tenant isolation
questionSchema.index({ collegeId: 1, slug: 1 }, { unique: true });
questionSchema.index({ collegeId: 1, status: 1, createdAt: -1 });
questionSchema.index({ collegeId: 1, status: 1, isAssessmentOnly: 1, 'visibility.scope': 1 });
questionSchema.index({ collegeId: 1, createdBy: 1, status: 1 });
questionSchema.index({ collegeId: 1, departmentId: 1, status: 1 });
questionSchema.index({ collegeId: 1, difficulty: 1, createdAt: -1 });
questionSchema.index({ collegeId: 1, tags: 1 });

// Auto-generate slug from title before saving (unique per college)
questionSchema.pre('save', async function () {
  if (!this.isModified('title') && this.slug) return;

  const baseSlug = this.title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

  // Ensure uniqueness per college by appending a suffix if needed
  let slug = baseSlug;
  let count = 1;
  while (true) {
    const query = { slug, _id: { $ne: this._id } };
    if (this.collegeId) {
      query.collegeId = this.collegeId;
    }
    const existing = await mongoose.model('Question').findOne(query);
    if (!existing) break;
    slug = `${baseSlug}-${count++}`;
  }

  this.slug = slug;
});

/**
 * Returns a sanitized question object safe for student consumption.
 * Strips hidden test case inputs/outputs.
 */
questionSchema.methods.toPublicDTO = function () {
  const obj = this.toObject();
  // Remove hidden test case details
  obj.testCases = obj.testCases
    .filter((tc) => !tc.isHidden)
    .map(({ input, expectedOutput }) => ({ input, expectedOutput }));
  return obj;
};

// Apply multi-tenant isolation plugin
questionSchema.plugin(tenantScopePlugin);

const Question = mongoose.model('Question', questionSchema);

module.exports = Question;
