const mongoose = require('mongoose');
const tenantScope = require('../../../../shared/plugins/tenantScope');

const dailyTaskSchema = new mongoose.Schema({
  taskId: { type: String, required: true },
  kind: { type: String, enum: ['revision', 'core', 'adaptive', 'remedial', 'assessment'], required: true },
  title: { type: String, required: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', default: null },
  masterQuestionId: { type: String, default: null },
  topicId: { type: String, required: true },
  subtopicId: { type: String, required: true },
  objectiveId: { type: String, required: true },
  estimatedMinutes: { type: Number, min: 1, max: 240, default: 15 },
  reason: { type: String, required: true },
  category: { type: String, enum: ['current', 'revision', 'weak', 'assessment'], default: 'current' },
  assessmentRef: {
    type: new mongoose.Schema({
      assessmentType: { type: String, required: true },
      targetLevel: { type: String, required: true },
      topicId: { type: String, default: null },
      subtopicIds: { type: [String], default: [] },
    }, { _id: false }),
    default: null,
  },
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  completedAt: { type: Date, default: null },
}, { _id: false });

const dailyPlanSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  localDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  timezone: { type: String, required: true },
  targetMinutes: { type: Number, min: 15, max: 480, default: 30 },
  allocation: {
    type: new mongoose.Schema({
      current: { type: Number, default: 0 }, revision: { type: Number, default: 0 },
      weak: { type: Number, default: 0 }, assessment: { type: Number, default: 0 },
    }, { _id: false }),
    default: () => ({}),
  },
  tasks: { type: [dailyTaskSchema], default: [] },
  generationVersion: { type: Number, default: 1, min: 1 },
}, { timestamps: true, strict: 'throw' });

dailyPlanSchema.index({ collegeId: 1, studentId: 1, localDate: 1 }, { unique: true });
dailyPlanSchema.plugin(tenantScope);

module.exports = mongoose.model('DailyPracticePlan', dailyPlanSchema);
