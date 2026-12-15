const mongoose = require('mongoose');

// Platform-level feature configuration (one document per feature key). Intentionally NOT tenant-scoped: it is read through
// featureFlags.service and written only by super admins. Adding a feature = adding an entry to the registry in that service.
const featureFlagSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, trim: true },
  mode: { type: String, enum: ['disabled', 'pilot', 'global'], default: 'disabled' },
  pilotCollegeIds: { type: [mongoose.Schema.Types.ObjectId], default: [] },
  pilotStudentIds: { type: [mongoose.Schema.Types.ObjectId], default: [] },
  version: { type: Number, default: 1, min: 1 },   // optimistic concurrency token
  updatedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
  updatedAt: { type: Date, default: Date.now },
}, { versionKey: false });

module.exports = mongoose.model('FeatureFlag', featureFlagSchema);
