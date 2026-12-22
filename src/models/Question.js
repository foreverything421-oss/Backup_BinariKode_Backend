const mongoose = require('mongoose');
const { QUESTION_STATUS, DIFFICULTY, VISIBILITY_SCOPE } = require('../shared/utils/constants');
const tenantScopePlugin = require('../shared/plugins/tenantScope');
const { DISCLOSURE, publicQuestion } = require('../shared/policies/testCasePolicy');
const { validateClassification } = require('../shared/policies/learningTaxonomy');
const { COMPARATOR_MODES, SUPPORTED_LANGUAGES } = require('../shared/policies/masterQuestionIdentity');

const masterMetadataSchema = new mongoose.Schema({
  masterQuestionId: { type: String, trim: true },
  masterQuestionVersion: { type: Number, min: 1 },
  contentHash: { type: String, trim: true },
  testSuiteHash: { type: String, trim: true },
  sourceType: {
    type: String,
    enum: ['master_curated', 'master_generated', 'master_imported', 'teacher_authored', 'institution_custom'],
  },
  originReference: { type: String, maxlength: 300, default: '' },
  lastSyncedVersion: { type: Number, min: 1 },
  institutionOverrideStatus: {
    type: String,
    enum: ['synced', 'locally_modified', 'teacher_private', 'unmapped'],
    default: 'synced',
  },
}, { _id: false, strict: 'throw' });

const comparatorConfigSchema = new mongoose.Schema({
  mode: { type: String, enum: COMPARATOR_MODES, default: 'trimmed_exact' },
  caseSensitive: { type: Boolean, default: true },
  floatTolerance: { type: Number, default: null },
}, { _id: false });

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
}, { _id: false, strict: 'throw' });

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
    disclosure: { type: String, enum: Object.values(DISCLOSURE), default: undefined },
  },
  { _id: true }
);

testCaseSchema.pre('validate', function () {
  if (this.disclosure) this.isHidden = this.disclosure !== DISCLOSURE.SAMPLE;
});

const questionSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    origin: {
      type: String,
      enum: ['faculty', 'legacy_platform_copy', 'tenant_custom'],
      default: 'legacy_platform_copy',
      index: true,
    },
    kind: {
      type: String,
      enum: ['programming', 'mcq'],
      default: 'programming',
      index: true,
    },
    mcq: {
      type: {
        prompt: { type: String, default: '' },
        options: {
          type: [{ id: { type: String, required: true, trim: true }, text: { type: String, required: true } }],
          default: [],
        },
        correctOptionIds: { type: [String], default: [] },
        multipleCorrect: { type: Boolean, default: false },
        explanation: { type: String, default: '' },
      },
      default: undefined,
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
    // Absent for legacy questions. Classification review is not execution validation.
    learning: { type: learningSchema, default: undefined },
    provenance: { type: provenanceSchema, default: undefined },
    master: { type: masterMetadataSchema, default: undefined },
    supportedLanguages: {
      type: [{ type: String, enum: SUPPORTED_LANGUAGES }],
      default: undefined,
    },
    comparatorConfig: { type: comparatorConfigSchema, default: undefined },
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

// Validate optional learning metadata without backfilling legacy records.
questionSchema.pre('validate', function () {
  if (this.learning) {
    const errors = validateClassification(this.learning.toObject(), this);
    if (errors.length) this.invalidate('learning', errors.join('; '));
  }
});

// Compound indexes for tenant isolation
questionSchema.index({ collegeId: 1, slug: 1 }, { unique: true });
questionSchema.index({ collegeId: 1, status: 1, createdAt: -1 });
questionSchema.index({ collegeId: 1, status: 1, isAssessmentOnly: 1, 'visibility.scope': 1 });
questionSchema.index({ collegeId: 1, createdBy: 1, status: 1 });
questionSchema.index({ collegeId: 1, departmentId: 1, status: 1 });
questionSchema.index({ collegeId: 1, difficulty: 1, createdAt: -1 });
questionSchema.index({ collegeId: 1, tags: 1 });
questionSchema.index({ collegeId: 1, 'master.masterQuestionId': 1 }, { sparse: true });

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
  return publicQuestion(this.toObject());
};

// Apply multi-tenant isolation plugin
questionSchema.plugin(tenantScopePlugin);

const Question = mongoose.model('Question', questionSchema);

module.exports = Question;
