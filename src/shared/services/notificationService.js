const mongoose = require('mongoose');
const Notification = require('../../models/Notification');
const User = require('../../models/User');
const PlatformUser = require('../../models/PlatformUser');
const NotificationPreference = require('../../models/NotificationPreference');
const { runAsPlatform } = require('../context/tenantContext');
const cacheService = require('./cacheService');

const unreadCacheKey = (recipientId, kind) => `cache:notif:unread:${kind}:${recipientId}`;

const toId = (v) => (v && v._id ? v._id : v);

const CATEGORY_BY_PREFIX = {
  assessment: 'assessments',
  submission: 'submissions',
  proctoring: 'proctoring',
  plan: 'plan',
  seats: 'seats',
  invite: 'invites',
  college: 'colleges',
};
const categoryOf = (type = '') => CATEGORY_BY_PREFIX[type.split('.')[0]] || null;

// Only important events are ever emailed (and only to users who opted in)
const EMAIL_TYPES = new Set(['plan.expiring', 'assessment.assigned', 'assessment.starting_soon', 'seats.full']);

// Daily email budget so notifications can't exhaust the Brevo free tier needed for invites/OTPs
const EMAIL_DAILY_CAP = parseInt(process.env.NOTIFICATION_EMAIL_DAILY_CAP, 10) || 100;
const memoryBudget = { day: '', used: 0 };
const takeEmailBudget = async () => {
  const day = new Date().toISOString().slice(0, 10);
  try {
    const { redis, isRedisConnected } = require('../config/redis');
    if (isRedisConnected()) {
      const key = `notif:email:${day}`;
      const used = await redis.incr(key);
      if (used === 1) await redis.expire(key, 90000);
      return used <= EMAIL_DAILY_CAP;
    }
  } catch { /* fall through to in-memory counter */ }
  if (memoryBudget.day !== day) { memoryBudget.day = day; memoryBudget.used = 0; }
  memoryBudget.used += 1;
  return memoryBudget.used <= EMAIL_DAILY_CAP;
};

const emailRecipients = async (userIds, payload) => {
  try {
    const prefs = await NotificationPreference.find({ userId: { $in: userIds }, kind: 'user', emailEnabled: true }).select('userId').lean();
    if (prefs.length === 0) return;
    const users = await runAsPlatform(async () =>
      await User.find({ _id: { $in: prefs.map((p) => p.userId) }, isActive: { $ne: false } }).select('email fullName').lean()
    );
    const { sendNotificationEmail } = require('./emailService');
    for (const u of users) {
      if (!(await takeEmailBudget())) {
        console.warn('[notify] daily notification email cap reached; skipping remaining emails');
        return;
      }
      await sendNotificationEmail({ toEmail: u.email, toName: u.fullName, title: payload.title, body: payload.body, link: payload.link })
        .catch((e) => console.warn('[notify] email failed:', e.message));
    }
  } catch (err) {
    console.error('[notify] email dispatch failed:', err.message);
  }
};

/**
 * Creates notifications. NEVER throws: a failed notification must not break the action
 * that triggered it. Returns the number of notifications created.
 *
 * @param {Array<ObjectId|string>} recipientIds
 * @param {{type,title,body?,link?,meta?,dedupeKey?}} payload
 * @param {{collegeId?, kind?: 'user'|'platform'}} opts
 */
const notify = async (recipientIds, payload, { collegeId = null, kind = 'user' } = {}) => {
  try {
    let ids = [...new Set((recipientIds || []).map((r) => String(toId(r))).filter(Boolean))].filter((id) =>
      mongoose.isValidObjectId(id)
    );
    if (ids.length === 0 || !payload?.type || !payload?.title) return 0;

    // Respect per-user muted categories
    const category = categoryOf(payload.type);
    if (category) {
      const muted = await NotificationPreference.find({ userId: { $in: ids }, kind, mutedCategories: category })
        .select('userId')
        .lean();
      if (muted.length > 0) {
        const mutedSet = new Set(muted.map((m) => String(m.userId)));
        ids = ids.filter((id) => !mutedSet.has(id));
        if (ids.length === 0) return 0;
      }
    }

    const base = {
      collegeId: collegeId || null,
      recipientKind: kind,
      type: payload.type,
      title: payload.title,
      body: payload.body || '',
      link: payload.link || null,
      meta: payload.meta || {},
    };

    let createdIds = [];
    if (payload.dedupeKey) {
      // Idempotent: the same event never notifies the same person twice
      const ops = ids.map((id) => ({
        updateOne: {
          filter: { recipientId: id, dedupeKey: payload.dedupeKey },
          update: { $setOnInsert: { ...base, recipientId: id, dedupeKey: payload.dedupeKey, createdAt: new Date() } },
          upsert: true,
        },
      }));
      const res = await Notification.bulkWrite(ops, { ordered: false });
      createdIds = Object.keys(res.upsertedIds || {}).map((i) => ids[Number(i)]);
    } else {
      const inserted = await Notification.insertMany(ids.map((id) => ({ ...base, recipientId: id })), { ordered: false });
      createdIds = inserted.map((d) => String(d.recipientId));
    }

    if (createdIds.length > 0) {
      await cacheService.del(createdIds.map((id) => unreadCacheKey(id, kind)));
    }
    if (kind === 'user' && createdIds.length > 0 && EMAIL_TYPES.has(payload.type)) {
      setImmediate(() => emailRecipients(createdIds, payload));
    }
    return createdIds.length;
  } catch (err) {
    console.error('[notify] failed:', err.message);
    return 0;
  }
};

/** Notify every active user in a college holding one of the given roles. */
const notifyRoles = async (collegeId, roles, payload, { departmentId = null } = {}) => {
  try {
    const users = await runAsPlatform(async () => {
      const q = { collegeId, role: { $in: roles }, isActive: { $ne: false } };
      if (departmentId) q.departmentId = departmentId;
      return await User.find(q).select('_id').lean();
    });
    return notify(users.map((u) => u._id), payload, { collegeId });
  } catch (err) {
    console.error('[notifyRoles] failed:', err.message);
    return 0;
  }
};

/** Notify all active super admins (platform accounts). */
const notifyPlatform = async (payload) => {
  try {
    const admins = await runAsPlatform(async () => await PlatformUser.find({ isActive: { $ne: false } }).select('_id').lean());
    return notify(admins.map((a) => a._id), payload, { kind: 'platform' });
  } catch (err) {
    console.error('[notifyPlatform] failed:', err.message);
    return 0;
  }
};

// ─── Inbox (always scoped to the caller) ───────────────────────────────────

const scope = (recipientId, kind) => ({ recipientId, recipientKind: kind });

const list = async (recipientId, kind, { limit = 15, before = null, unreadOnly = false } = {}) => {
  const lim = Math.min(Math.max(parseInt(limit, 10) || 15, 1), 50);
  const q = scope(recipientId, kind);
  if (unreadOnly) q.readAt = null;
  if (before) {
    const d = new Date(before);
    if (!Number.isNaN(d.getTime())) q.createdAt = { $lt: d };
  }
  const rows = await Notification.find(q).sort({ createdAt: -1 }).limit(lim + 1).lean();
  const hasMore = rows.length > lim;
  const items = hasMore ? rows.slice(0, lim) : rows;
  return {
    items,
    nextCursor: hasMore ? items[items.length - 1].createdAt.toISOString() : null,
  };
};

const unreadCount = (recipientId, kind) =>
  cacheService.remember(unreadCacheKey(recipientId, kind), 45, () =>
    Notification.countDocuments({ ...scope(recipientId, kind), readAt: null })
  );

const markRead = async (recipientId, kind, id) => {
  if (!mongoose.isValidObjectId(id)) return false;
  const res = await Notification.updateOne({ _id: id, ...scope(recipientId, kind), readAt: null }, { $set: { readAt: new Date() } });
  if (res.modifiedCount > 0) await cacheService.del(unreadCacheKey(recipientId, kind));
  return res.matchedCount > 0 || (await Notification.exists({ _id: id, ...scope(recipientId, kind) })) !== null;
};

const markAllRead = async (recipientId, kind) => {
  const res = await Notification.updateMany({ ...scope(recipientId, kind), readAt: null }, { $set: { readAt: new Date() } });
  if (res.modifiedCount > 0) await cacheService.del(unreadCacheKey(recipientId, kind));
  return res.modifiedCount;
};

const remove = async (recipientId, kind, id) => {
  if (!mongoose.isValidObjectId(id)) return false;
  const res = await Notification.deleteOne({ _id: id, ...scope(recipientId, kind) });
  if (res.deletedCount > 0) await cacheService.del(unreadCacheKey(recipientId, kind));
  return res.deletedCount > 0;
};

// ─── Preferences ───────────────────────────────────────────────────────────

const getPreferences = async (userId, kind) => {
  const p = await NotificationPreference.findOne({ userId, kind }).lean();
  return {
    emailEnabled: Boolean(p?.emailEnabled),
    mutedCategories: p?.mutedCategories || [],
    categories: NotificationPreference.CATEGORIES,
  };
};

const setPreferences = async (userId, kind, { emailEnabled, mutedCategories }) => {
  const update = {};
  if (typeof emailEnabled === 'boolean') update.emailEnabled = emailEnabled;
  if (Array.isArray(mutedCategories)) {
    update.mutedCategories = [...new Set(mutedCategories.filter((c) => NotificationPreference.CATEGORIES.includes(c)))];
  }
  await NotificationPreference.updateOne({ userId, kind }, { $set: update, $setOnInsert: { userId, kind } }, { upsert: true });
  return getPreferences(userId, kind);
};

module.exports = {
  getPreferences,
  setPreferences,
  categoryOf, notify, notifyRoles, notifyPlatform, list, unreadCount, markRead, markAllRead, remove };
