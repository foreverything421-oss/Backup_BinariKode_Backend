const mongoose = require('mongoose');

// Only existing tenant Question IDs belong here. Never provision aliases for a new college.
const schema = new mongoose.Schema({
  legacyQuestionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true, unique: true, immutable: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true, immutable: true },
  masterQuestionId: { type: String, required: true, immutable: true },
  masterVersion: { type: Number, required: true, min: 1 },
  contentHash: { type: String, required: true },
  testSuiteHash: { type: String, required: true },
  legacySlug: { type: String, default: null },
  compatibility: { type: String, enum: ['exact', 'semantically_equivalent', 'divergent', 'ambiguous', 'assessment_pinned'], required: true },
  verifiedAt: { type: Date, default: null },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
  notes: { type: String, default: '' },
}, { timestamps: true });
schema.index({ collegeId: 1, legacySlug: 1 });
schema.index({ collegeId: 1, masterQuestionId: 1, compatibility: 1 });
module.exports = mongoose.model('LegacyQuestionAlias', schema);
