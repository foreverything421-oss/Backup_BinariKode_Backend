const mongoose = require('mongoose');
const tenantScope = require('../../../../shared/plugins/tenantScope');

const assignmentSchema = new mongoose.Schema({
  masterQuestionId: { type: String, default: null },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  questionSlug: { type: String, default: '' },
  title: { type: String, required: true },
  difficulty: { type: String, default: 'Easy' },
  topicId: { type: String, required: true },
  subtopicId: { type: String, required: true },
  objectiveId: { type: String, required: true },
  assignmentReason: { type: String, required: true },
  source: { type: String, enum: ['core', 'adaptive', 'remedial', 'revision'], default: 'core' },
  status: { type: String, enum: ['pending', 'in_progress', 'completed', 'waived'], default: 'pending' },
  assisted: { type: Boolean, default: false },
  bestScore: { type: Number, min: 0, max: 100, default: null },
  assignedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
}, { _id: true });

const badgeSchema = new mongoose.Schema({
  level: { type: String, enum: ['foundation', 'beginner', 'intermediate', 'advanced'], required: true },
  earnedAt: { type: Date, default: Date.now },
  assessmentId: { type: String, default: null },
}, { _id: false });

const roadmapSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  curriculumId: { type: String, required: true },
  curriculumVersion: { type: Number, default: 1, min: 1 },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },
  stage: { type: String, enum: ['foundation', 'core_learning', 'unrestricted_practice'], required: true },
  assignments: { type: [assignmentSchema], default: [] },
  waivedObjectives: { type: [String], default: [] },
  completedObjectives: { type: [String], default: [] },
  earnedBadges: { type: [badgeSchema], default: [] },
  coverageGaps: { type: [String], default: [] },
  stateVersion: { type: Number, default: 1, min: 1 },
}, { timestamps: true, strict: 'throw' });

roadmapSchema.index({ collegeId: 1, studentId: 1, curriculumId: 1 }, { unique: true });
roadmapSchema.plugin(tenantScope);

module.exports = mongoose.model('StudentRoadmap', roadmapSchema);
