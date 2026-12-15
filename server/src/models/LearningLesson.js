const mongoose = require('mongoose');

// Original theory lesson attached to a taxonomy topic. Lessons are plain learning content (no tests or answers),
// shown in the normal learning workspace — never inside protected assessments.
const sectionSchema = new mongoose.Schema({
  heading: { type: String, required: true, maxlength: 120 },
  body: { type: String, required: true, maxlength: 4000 },
}, { _id: false });
const exampleSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 120 },
  language: { type: String, enum: ['python', 'java', 'cpp', 'c', 'pseudocode'], required: true },
  code: { type: String, required: true, maxlength: 4000 },
  explanation: { type: String, default: '', maxlength: 1500 },
}, { _id: false });

const learningLessonSchema = new mongoose.Schema({
  lessonId: { type: String, required: true, match: /^lesson_[a-z0-9-]+(?:_[a-z0-9-]+)*$/ },
  topicId: { type: String, required: true, index: true },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },
  stage: { type: String, enum: ['foundation', 'core_learning'], required: true },
  title: { type: String, required: true, maxlength: 160 },
  summary: { type: String, required: true, maxlength: 600 },
  sections: { type: [sectionSchema], default: [] },
  examples: { type: [exampleSchema], default: [] },
  commonMistakes: { type: [String], default: [] },
  objectiveIds: { type: [String], default: [] },
  contentHash: { type: String, default: '' },
  version: { type: Number, default: 1, min: 1 },
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  provenance: {
    source: { type: String, default: 'original_binarikode' },
    license: { type: String, default: 'internal_original' },
    reviewStatus: { type: String, enum: ['pending', 'reviewed'], default: 'pending' },
    reviewedBy: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
    reviewedVersion: { type: Number, default: null },
    evidenceReference: { type: String, default: '' },
  },
}, { timestamps: true, strict: 'throw' });

learningLessonSchema.index({ lessonId: 1 }, { unique: true });
learningLessonSchema.index({ topicId: 1, status: 1, level: 1 });

module.exports = mongoose.model('LearningLesson', learningLessonSchema);
