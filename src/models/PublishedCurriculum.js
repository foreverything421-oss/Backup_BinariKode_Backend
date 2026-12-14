const mongoose = require('mongoose');

const publishedCurriculumSchema = new mongoose.Schema({
  blueprintId: { type: String, required: true },
  version: { type: Number, required: true, min: 1 },
  taxonomyVersion: { type: Number, required: true },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },
  stage: { type: String, enum: ['foundation', 'core_learning'], required: true },
  name: { type: String, required: true },
  masteryThreshold: { type: Number, default: 75, min: 1, max: 100 },
  status: { type: String, enum: ['published', 'retired'], default: 'published', index: true },
  modules: { type: mongoose.Schema.Types.Mixed, required: true },
  validationSnapshot: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  publishedAt: { type: Date, default: Date.now },
}, { timestamps: true });

publishedCurriculumSchema.index({ blueprintId: 1, version: 1 }, { unique: true });

module.exports = mongoose.model('PublishedCurriculum', publishedCurriculumSchema);
