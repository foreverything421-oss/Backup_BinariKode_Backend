const mongoose = require('mongoose');

const CATEGORIES = ['assessments', 'submissions', 'proctoring', 'plan', 'seats', 'invites', 'colleges'];

const notificationPreferenceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    kind: { type: String, enum: ['user', 'platform'], default: 'user' },
    // Important events can also be emailed. Off by default.
    emailEnabled: { type: Boolean, default: false },
    // Categories the user does not want in their inbox
    mutedCategories: { type: [{ type: String, enum: CATEGORIES }], default: [] },
  },
  { timestamps: true }
);

notificationPreferenceSchema.index({ userId: 1, kind: 1 }, { unique: true });

module.exports = mongoose.model('NotificationPreference', notificationPreferenceSchema);
module.exports.CATEGORIES = CATEGORIES;
