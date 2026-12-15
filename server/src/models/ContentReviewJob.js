const mongoose = require('mongoose');
// Progress record for bulk content-review scans/approvals. Shared across replicas through MongoDB; expires after 24h.
const schema = new mongoose.Schema({
  type: { type: String, enum: ['scan', 'approve'], required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, required: true },
  filter: { type: mongoose.Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ['running', 'completed', 'failed'], default: 'running' },
  progress: { done: { type: Number, default: 0 }, total: { type: Number, default: 0 } },
  result: { type: mongoose.Schema.Types.Mixed, default: null },
  error: { type: String, default: null },
  heartbeatAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now, expires: 24 * 60 * 60 },
}, { versionKey: false });
module.exports = mongoose.model('ContentReviewJob', schema);
