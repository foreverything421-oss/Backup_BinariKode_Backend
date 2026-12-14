const mongoose = require('mongoose');

const questionVersionSnapshotSchema = new mongoose.Schema({
  targetType: {
    type: String,
    enum: ['master_question', 'tenant_question'],
    required: true,
    index: true,
  },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  masterQuestionId: { type: String, default: null, index: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', default: null, index: true },
  version: { type: Number, required: true, min: 1 },
  contentHash: { type: String, default: '' },
  testSuiteHash: { type: String, default: '' },
  reason: { type: String, default: 'versioned_update' },
  importRunId: { type: String, default: null, index: true },
  actorId: { type: mongoose.Schema.Types.ObjectId, default: null },
  snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  capturedAt: { type: Date, default: Date.now },
}, { timestamps: true });

questionVersionSnapshotSchema.index({ targetType: 1, targetId: 1, version: 1 }, { unique: true });

module.exports = mongoose.model('QuestionVersionSnapshot', questionVersionSnapshotSchema);
