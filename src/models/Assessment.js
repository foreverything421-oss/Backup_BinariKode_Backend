const mongoose = require('mongoose');
const {
  ASSESSMENT_STATUS,
  AUDIENCE_SCOPE,
  RESULTS_VISIBILITY,
} = require('../shared/utils/constants');
const tenantScopePlugin = require('../shared/plugins/tenantScope');
const { normalizeSections } = require('../shared/policies/assessmentSections');

const sectionQuestionSchema = new mongoose.Schema({
  id: { type: String, required() { return !this.questionId; } },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
  text: String,
  points: { type: Number, min: 1, max: 10000 },
  answerMode: { type: String, enum: ['single', 'multiple'] },
  options: { type: [new mongoose.Schema({ id: String, text: String }, { _id: false })], default: undefined },
  correctOptionIds: { type: [String], default: undefined },
}, { _id: false });

const sectionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true, maxlength: 150 },
  type: { type: String, enum: ['mcq', 'programming'], required: true },
  questions: { type: [sectionQuestionSchema], default: [] },
}, { _id: false });

const roundSchema = new mongoose.Schema({
  roundNumber: { type: Number, required: true, min: 1, max: 20 },
  title: { type: String, required: true, maxlength: 150 },
  durationMinutes: { type: Number, min: 5, max: 360, default: null },
  sections: { type: [sectionSchema], default: [] },
  qualifyFromPrevious: { type: Number, min: 1, default: null },
  qualifiedStudentIds: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    default: [],
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'completed'],
    default: 'pending',
  },
  startMode: {
    type: String,
    enum: ['auto', 'manual'],
    default: 'auto',
  },
  startTime: {
    type: Date,
    default: null,
  },
  manualStartedAt: {
    type: Date,
    default: null,
  },
  resultsReleased: {
    type: Boolean,
    default: false,
  },
}, { _id: false });

const assessmentQuestionSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    points: {
      type: Number,
      default: 100,
      min: 1,
    },
  },
  { _id: false }
);

const registeredStudentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const proctoringConfigSchema = new mongoose.Schema(
  {
    maxWarnings: {
      type: Number,
      default: 2, // 2 warnings allowed; 3rd violation triggers hard auto-submit
      min: 0,
      max: 10,
    },
    forceFullscreen: {
      type: Boolean,
      default: true,
    },
    disableCopyPaste: {
      type: Boolean,
      default: true,
    },
    autoSubmitOnViolations: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const questionSnapshotSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    questionRef: {
      kind: { type: String, enum: ['global', 'faculty', 'legacy'] },
      masterQuestionId: { type: String, default: null },
      facultyQuestionId: { type: mongoose.Schema.Types.ObjectId, default: null },
      version: { type: Number, min: 1 },
      contentHash: { type: String, default: null },
      testSuiteHash: { type: String, default: null },
    },
    version: {
      type: Number,
      default: 1,
    },
    points: {
      type: Number,
      default: 100,
      min: 1,
    },
    frozenContent: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { _id: false }
);

const audienceSchema = new mongoose.Schema(
  {
    scope: {
      type: String,
      enum: Object.values(AUDIENCE_SCOPE),
      default: AUDIENCE_SCOPE.COLLEGE,
    },
    departmentIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
      default: [],
    },
    passingYears: {
      type: [Number],
      default: [],
    },
    sections: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const registrationConfigSchema = new mongoose.Schema(
  {
    required: {
      type: Boolean,
      default: false,
    },
    opensAt: {
      type: Date,
      default: null,
    },
    closesAt: {
      type: Date,
      default: null,
    },
    capacity: {
      type: Number,
      default: null,
      min: 1,
    },
    allowLateRegistration: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const assessmentSchema = new mongoose.Schema(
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
      required: [true, 'Test title is required'],
      trim: true,
      minlength: [3, 'Test title must be at least 3 characters'],
      maxlength: [150, 'Test title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: function () {
        return this.teacherId;
      },
    },
    startTime: {
      type: Date,
      required: [true, 'Start date and time is required'],
    },
    endTime: {
      type: Date,
      required: [true, 'End date and time is required'],
    },
    startMode: {
      type: String,
      enum: ['auto', 'manual'],
      default: 'auto',
    },
    manualStartedAt: {
      type: Date,
      default: null,
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Test duration in minutes is required'],
      min: [5, 'Duration must be at least 5 minutes'],
      max: [3600, 'Duration cannot exceed 3600 minutes'],
    },
    questions: {
      type: [assessmentQuestionSchema],
      default: [],
    },
    sections: {
      type: [sectionSchema],
      default: undefined,
      validate: {
        validator(value) {
          if (value === undefined) return true;
          try {
            normalizeSections(value.map((section) => ({
              ...section.toObject(),
              questions: section.questions.map((question) => ({
                ...question.toObject(),
                questionId: question.questionId?.toString(),
              })),
            })));
            return true;
          } catch { return false; }
        },
        message: 'Invalid assessment sections.',
      },
    },
    rounds: {
      type: [roundSchema],
      default: undefined,
    },
    questionSnapshots: {
      type: [questionSnapshotSchema],
      default: [],
    },
    audience: {
      type: audienceSchema,
      default: () => ({}),
    },
    registration: {
      type: registrationConfigSchema,
      default: () => ({}),
    },
    resultsVisibility: {
      type: String,
      enum: Object.values(RESULTS_VISIBILITY),
      default: RESULTS_VISIBILITY.AFTER_END,
    },
    registeredStudents: {
      type: [registeredStudentSchema],
      default: [],
    },
    proctoringConfig: {
      type: proctoringConfigSchema,
      default: () => ({}),
    },
    // When true, a failed submit shows the first failing test case's input/expected/output even if hidden
    revealFailedTestCase: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: Object.values(ASSESSMENT_STATUS),
      default: ASSESSMENT_STATUS.PUBLISHED,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for tenant isolation
assessmentSchema.index({ collegeId: 1, status: 1, startTime: 1, endTime: 1 });
assessmentSchema.index({ collegeId: 1, teacherId: 1, createdAt: -1 });
assessmentSchema.index({ collegeId: 1, departmentId: 1 });

// Apply multi-tenant isolation plugin
assessmentSchema.plugin(tenantScopePlugin);

module.exports = mongoose.model('Assessment', assessmentSchema);
