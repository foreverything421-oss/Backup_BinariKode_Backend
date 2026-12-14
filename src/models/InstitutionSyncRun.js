const mongoose = require('mongoose');

const syncConflictSchema = new mongoose.Schema({
  masterQuestionId: { type: String, required: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, default: null },
  reason: { type: String, required: true },
  details: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
}, { _id: false });

const collegeSyncResultSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  collegeSlug: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'completed', 'partial', 'awaiting_review', 'failed'],
    required: true,
  },
  provisionedCount: { type: Number, default: 0 },
  updatedCount: { type: Number, default: 0 },
  mappedExistingCount: { type: Number, default: 0 },
  skippedCount: { type: Number, default: 0 },
  conflictCount: { type: Number, default: 0 },
  conflicts: { type: [syncConflictSchema], default: [] },
  error: { type: String, default: null },
}, { _id: false });

const institutionSyncRunSchema = new mongoose.Schema({
  runId: { type: String, required: true, unique: true, index: true },
  mode: { type: String, enum: ['dry_run', 'apply'], required: true },
  trigger: {
    type: String,
    enum: ['manual_sync', 'new_college_onboarding', 'retry'],
    default: 'manual_sync',
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'partial', 'failed'],
    default: 'pending',
    index: true,
  },
  actorId: { type: mongoose.Schema.Types.ObjectId, default: null },
  collegeResults: { type: [collegeSyncResultSchema], default: [] },
  startedAt: { type: Date, default: Date.now },
  finishedAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('InstitutionSyncRun', institutionSyncRunSchema);
