const mongoose = require('mongoose');
const tenantScope = require('../../../../shared/plugins/tenantScope');

const snapshotSchema = new mongoose.Schema({
  score: { type: Number, min: 0, max: 100, default: null },
  status: { type: String, required: true },
  capturedAt: { type: Date, default: Date.now },
}, { _id: false });

const skillProfileSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topicId: { type: String, required: true },
  subtopicId: { type: String, required: true },
  objectiveId: { type: String, required: true },
  practiceScore: { type: Number, min: 0, max: 100, default: null },
  assessmentScore: { type: Number, min: 0, max: 100, default: null },
  revisionScore: { type: Number, min: 0, max: 100, default: null },
  masteryScore: { type: Number, min: 0, max: 100, default: null },
  masteryStatus: {
    type: String,
    enum: ['not_assessed', 'weak', 'learning', 'developing', 'proficient', 'mastered'],
    default: 'not_assessed',
  },
  provisional: { type: Boolean, default: true },
  assessmentPassed: { type: Boolean, default: false },
  independentQuestionKeys: { type: [String], default: [] },
  assistedQuestionKeys: { type: [String], default: [] },
  totalSubmissions: { type: Number, default: 0, min: 0 },
  technicalFailuresIgnored: { type: Number, default: 0, min: 0 },
  lastActivityAt: { type: Date, default: null },
  snapshots: { type: [snapshotSchema], default: [] },
}, { timestamps: true, strict: 'throw' });

skillProfileSchema.index({ collegeId: 1, studentId: 1, topicId: 1, subtopicId: 1 }, { unique: true });
skillProfileSchema.plugin(tenantScope);

const processedEventSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  eventKey: { type: String, required: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  masterQuestionId: { type: String, default: null },
  status: { type: String, required: true },
  processedAt: { type: Date, default: Date.now },
}, { timestamps: true, strict: 'throw' });

processedEventSchema.index({ collegeId: 1, studentId: 1, eventKey: 1 }, { unique: true });
processedEventSchema.plugin(tenantScope);

module.exports = {
  StudentSkillProfile: mongoose.model('StudentSkillProfile', skillProfileSchema),
  LearningProcessedEvent: mongoose.model('LearningProcessedEvent', processedEventSchema),
};
