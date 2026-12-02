const mongoose = require('mongoose');
const { redis, isRedisConnected } = require('../config/redis');
const UserDailyActivity = require('../../models/UserDailyActivity');

const ONLINE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const WRITE_THROTTLE_MS = 30 * 1000; // Max 1 write per user per 30s
const SESSION_GAP_MS = 10 * 60 * 1000; // New session after 10 min inactivity
const DAU_RETENTION_SECONDS = 35 * 24 * 60 * 60; // 35 days
const MAX_MEMORY_ENTRIES = 10000;

const ONLINE_KEY = 'presence:online';
const ROLE_KEYS = {
  student: 'presence:online:role:student',
  teacher: 'presence:online:role:teacher',
  hod: 'presence:online:role:hod',
  admin: 'presence:online:role:admin',
  super_admin: 'presence:online:role:super_admin',
};

// Per-user throttle & in-memory fallback store
const recentWrites = new Map();
const memoryPresence = new Map();
const memoryDailyUsers = new Map();

const normalizeRole = (role) => {
  if (!role) return 'student';
  if (role === 'college_admin' || role === 'admin') return 'admin';
  if (ROLE_KEYS[role]) return role;
  return 'student';
};

const formatDateKey = (date = new Date()) => {
  return date.toISOString().slice(0, 10);
};

const getRecentDateKeys = (days) => {
  const keys = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    keys.push(formatDateKey(d));
  }
  return keys;
};

const pruneMemoryMaps = (now) => {
  if (recentWrites.size > MAX_MEMORY_ENTRIES) {
    for (const [k, entry] of recentWrites) {
      if (now - (entry?.ts || 0) > SESSION_GAP_MS) recentWrites.delete(k);
    }
    if (recentWrites.size > MAX_MEMORY_ENTRIES) recentWrites.clear();
  }

  const cutoff = now - ONLINE_WINDOW_MS;
  for (const [k, entry] of memoryPresence) {
    if (entry.ts < cutoff) memoryPresence.delete(k);
  }

  // Keep at most 31 days in memory fallback
  if (memoryDailyUsers.size > 31) {
    const valid = new Set(getRecentDateKeys(31));
    for (const key of memoryDailyUsers.keys()) {
      if (!valid.has(key)) memoryDailyUsers.delete(key);
    }
  }
};

const persistDailyActivity = async ({ userId, collegeId, now, todayKey, prevEntry }) => {
  if (!mongoose.Types.ObjectId.isValid(userId) || mongoose.connection.readyState !== 1) {
    return;
  }

  let prevTs = prevEntry && prevEntry.dateKey === todayKey ? prevEntry.ts : 0;
  if (!prevEntry) {
    const existing = await UserDailyActivity.findOne({ userId, date: todayKey })
      .select('lastSeenAt')
      .lean();
    if (existing?.lastSeenAt) {
      prevTs = new Date(existing.lastSeenAt).getTime();
    }
  }

  const deltaMs = prevTs > 0 ? now - prevTs : 0;
  const isContinuation = deltaMs > 0 && deltaMs <= SESSION_GAP_MS;
  const deltaSec = isContinuation ? Math.round(deltaMs / 1000) : 0;
  const nowDate = new Date(now);

  const updateDoc = isContinuation
    ? {
        $inc: { timeStayedSeconds: deltaSec },
        $set: { lastSeenAt: nowDate },
        $setOnInsert: {
          firstSeenAt: nowDate,
          collegeId: mongoose.Types.ObjectId.isValid(collegeId) ? collegeId : null,
          sessions: 1,
        },
      }
    : {
        $inc: { sessions: 1 },
        $set: { lastSeenAt: nowDate },
        $setOnInsert: {
          firstSeenAt: nowDate,
          collegeId: mongoose.Types.ObjectId.isValid(collegeId) ? collegeId : null,
          timeStayedSeconds: 0,
        },
      };

  await UserDailyActivity.updateOne({ userId, date: todayKey }, updateDoc, { upsert: true });
};

/**
 * Non-blocking fire-and-forget user activity recorder.
 * Throttled to at most 1 Redis/MongoDB write per user every 30s.
 */
const recordUserActivity = (user) => {
  try {
    const userId = (user?._id || user?.id)?.toString();
    if (!userId) return;

    const now = Date.now();
    const prevEntry = recentWrites.get(userId) || null;
    if (prevEntry && now - prevEntry.ts < WRITE_THROTTLE_MS) {
      return;
    }

    const role = normalizeRole(user.role);
    const todayKey = formatDateKey(new Date(now));
    recentWrites.set(userId, { ts: now, dateKey: todayKey });
    memoryPresence.set(userId, { ts: now, role });

    if (!memoryDailyUsers.has(todayKey)) {
      memoryDailyUsers.set(todayKey, new Set());
    }
    memoryDailyUsers.get(todayKey).add(userId);

    if (recentWrites.size > MAX_MEMORY_ENTRIES || memoryPresence.size > MAX_MEMORY_ENTRIES) {
      pruneMemoryMaps(now);
    }

    if (isRedisConnected()) {
      const roleKey = ROLE_KEYS[role] || ROLE_KEYS.student;
      const dauKey = `metrics:dau:${todayKey}`;
      const pipeline = redis.pipeline();
      pipeline.zadd(ONLINE_KEY, now, userId);
      pipeline.zadd(roleKey, now, userId);
      pipeline.pfadd(dauKey, userId);
      pipeline.expire(dauKey, DAU_RETENTION_SECONDS);
      pipeline.exec().catch(() => {});
    }

    persistDailyActivity({
      userId,
      collegeId: user.collegeId ? String(user.collegeId._id || user.collegeId) : null,
      now,
      todayKey,
      prevEntry,
    }).catch(() => {});
  } catch {
    // Telemetry must never interrupt user requests
  }
};

const getMemoryPresenceAndEngagement = (now) => {
  pruneMemoryMaps(now);
  const byRole = { student: 0, teacher: 0, hod: 0, admin: 0, super_admin: 0 };
  for (const entry of memoryPresence.values()) {
    const r = normalizeRole(entry.role);
    byRole[r] = (byRole[r] || 0) + 1;
  }

  const last30Keys = getRecentDateKeys(30);
  const last7Keys = last30Keys.slice(-7);
  const todayKey = last30Keys[last30Keys.length - 1];

  const dau = memoryDailyUsers.get(todayKey)?.size || 0;
  const wauSet = new Set();
  for (const k of last7Keys) {
    const s = memoryDailyUsers.get(k);
    if (s) s.forEach((id) => wauSet.add(id));
  }
  const mauSet = new Set();
  for (const k of last30Keys) {
    const s = memoryDailyUsers.get(k);
    if (s) s.forEach((id) => mauSet.add(id));
  }

  const wau = wauSet.size;
  const mau = mauSet.size;
  const dailyActiveTrend = last30Keys.map((date) => ({
    date,
    activeUsers: memoryDailyUsers.get(date)?.size || 0,
  }));

  return {
    source: 'memory-fallback',
    onlineNow: {
      total: memoryPresence.size,
      windowMinutes: 5,
      byRole,
    },
    engagement: {
      dau,
      wau,
      mau,
      stickinessPct: mau > 0 ? Math.round((dau / mau) * 1000) / 10 : 0,
      dailyActiveTrend,
    },
  };
};

const getPresenceAndEngagementMetrics = async () => {
  const now = Date.now();
  const cutoff = now - ONLINE_WINDOW_MS;

  if (!isRedisConnected()) {
    return getMemoryPresenceAndEngagement(now);
  }

  try {
    const last30Dates = getRecentDateKeys(30);
    const last30Keys = last30Dates.map((d) => `metrics:dau:${d}`);
    const last7Keys = last30Keys.slice(-7);
    const todayKey = last30Keys[last30Keys.length - 1];

    const roleEntries = Object.entries(ROLE_KEYS);
    const pipeline = redis.pipeline();

    // 1. Prune stale online entries & count total + per-role
    pipeline.zremrangebyscore(ONLINE_KEY, '-inf', cutoff);
    pipeline.zcard(ONLINE_KEY);
    for (const [, rKey] of roleEntries) {
      pipeline.zremrangebyscore(rKey, '-inf', cutoff);
      pipeline.zcard(rKey);
    }

    // 2. DAU, WAU, MAU via HyperLogLog PFCOUNT
    pipeline.pfcount(todayKey);
    pipeline.pfcount(...last7Keys);
    pipeline.pfcount(...last30Keys);

    // 3. 30-day daily active trend
    for (const dKey of last30Keys) {
      pipeline.pfcount(dKey);
    }

    const results = await pipeline.exec();
    let idx = 0;

    // zremrangebyscore + zcard for ONLINE_KEY
    idx += 1; // skip zremrangebyscore
    const totalOnline = Number(results[idx++]?.[1] || 0);

    const byRole = { student: 0, teacher: 0, hod: 0, admin: 0, super_admin: 0 };
    for (const [roleName] of roleEntries) {
      idx += 1; // skip zremrangebyscore
      byRole[roleName] = Number(results[idx++]?.[1] || 0);
    }

    const dau = Number(results[idx++]?.[1] || 0);
    const wau = Number(results[idx++]?.[1] || 0);
    const mau = Number(results[idx++]?.[1] || 0);

    const dailyActiveTrend = last30Dates.map((date) => ({
      date,
      activeUsers: Number(results[idx++]?.[1] || 0),
    }));

    return {
      source: 'redis',
      onlineNow: {
        total: totalOnline,
        windowMinutes: 5,
        byRole,
      },
      engagement: {
        dau,
        wau,
        mau,
        stickinessPct: mau > 0 ? Math.round((dau / mau) * 1000) / 10 : 0,
        dailyActiveTrend,
      },
    };
  } catch {
    return getMemoryPresenceAndEngagement(now);
  }
};

const getOnlineUsers = async ({ limit = 100 } = {}) => {
  const now = Date.now();
  const cutoff = now - ONLINE_WINDOW_MS;
  const maxItems = Math.min(200, Math.max(1, Number(limit) || 100));

  if (isRedisConnected()) {
    try {
      await redis.zremrangebyscore(ONLINE_KEY, '-inf', cutoff);
      const raw = await redis.zrevrange(ONLINE_KEY, 0, maxItems - 1, 'WITHSCORES');
      const users = [];
      for (let i = 0; i < raw.length; i += 2) {
        users.push({ userId: raw[i], lastSeenMs: Number(raw[i + 1] || now) });
      }
      return { users, windowMinutes: 5 };
    } catch {
      // fall back to memory
    }
  }

  pruneMemoryMaps(now);
  const users = Array.from(memoryPresence.entries())
    .sort((a, b) => b[1].ts - a[1].ts)
    .slice(0, maxItems)
    .map(([userId, entry]) => ({ userId, lastSeenMs: entry.ts }));
  return { users, windowMinutes: 5 };
};

module.exports = {
  recordUserActivity,
  getPresenceAndEngagementMetrics,
  getOnlineUsers,
};
