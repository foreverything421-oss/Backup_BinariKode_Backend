const mongoose = require('mongoose');

const RETENTION_DAYS = 90;

/**
 * In-app notification inbox item.
 *
 * Deliberately NOT using the tenantScope plugin: platform (super admin) notifications have
 * no college. Isolation is enforced instead by notificationService, which always filters
 * on recipientId + recipientKind. Never query this model directly from request handlers.
 */
const notificationSchema = new mongoose.Schema(
  {
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', default: null, index: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, required: true },
    recipientKind: { type: String, enum: ['user', 'platform'], default: 'user' },
    type: { type: String, required: true, trim: true, maxlength: 60 },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    body: { type: String, default: '', trim: true, maxlength: 500 },
    link: { type: String, default: null, trim: true, maxlength: 300 },
    meta: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    dedupeKey: { type: String, default: null, maxlength: 200 },
    readAt: { type: Date, default: null },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + RETENTION_DAYS * 24 * 60 * 60 * 1000),
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

notificationSchema.index({ recipientId: 1, recipientKind: 1, createdAt: -1 });
notificationSchema.index({ recipientId: 1, recipientKind: 1, readAt: 1 });
// One notification per (recipient, dedupeKey) when a key is supplied
notificationSchema.index(
  { recipientId: 1, dedupeKey: 1 },
  { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } }
);
// Auto-delete after expiresAt (TTL)
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Notification', notificationSchema);
