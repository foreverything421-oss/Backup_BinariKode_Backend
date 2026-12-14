const mongoose = require('mongoose');

const conflictSchema = new mongoose.Schema({
  key: { type: String, required: true },
  reason: { type: String, required: true },
  details: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
}, { _id: false });

const failureSchema = new mongoose.Schema({
  key: { type: String, required: true },
  category: { type: String, required: true },
  message: { type: String, required: true },
}, { _id: false });

const questionImportRunSchema = new mongoose.Schema({
  runId: { type: String, required: true, unique: true, index: true },
  mode: { type: String, enum: ['dry_run', 'apply'], required: true },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'partial', 'failed', 'rolled_back'],
    default: 'pending',
    index: true,
  },
  sourceName: { type: String, required: true },
  batchSize: { type: Number, default: 25, min: 1, max: 100 },
  totalItems: { type: Number, default: 0, min: 0 },
  nextCursor: { type: Number, default: 0, min: 0 },
  processedKeys: { type: [String], default: [] },
  createdMasterIds: { type: [String], default: [] },
  updatedMasterIds: { type: [String], default: [] },
  skippedKeys: { type: [String], default: [] },
  conflicts: { type: [conflictSchema], default: [] },
  failures: { type: [failureSchema], default: [] },
  manifestPath: { type: String, default: null },
  backupPath: { type: String, default: null },
  startedAt: { type: Date, default: Date.now },
  finishedAt: { type: Date, default: null },
  rolledBackAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('QuestionImportRun', questionImportRunSchema);
