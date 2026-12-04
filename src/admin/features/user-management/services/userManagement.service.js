const mongoose = require('mongoose');
const User = require('../../../../models/User');
const UserDailyActivity = require('../../../../models/UserDailyActivity');
require('../../../../models/College');
require('../../../../models/Department');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { getOnlineUsers } = require('../../../../shared/services/activityTracker');
const { getTenantId } = require('../../../../shared/context/tenantContext');
const { escapeRegExp } = require('../../../../shared/utils/regex');

const listUsers = async ({ page = 1, limit = 20, search, role, departmentId, isActive, collegeId, onlineOnly }) => {
  const parsedPage = parseInt(page, 10) || 1;
  const parsedLimit = Math.min(parseInt(limit, 10) || 20, 100);
  const skip = (parsedPage - 1) * parsedLimit;
  const isOnlineOnly = onlineOnly === 'true' || onlineOnly === true;
  const effectiveTenant = collegeId || getTenantId() || 'platform';

  const cacheKey = `cache:admin:users:${effectiveTenant}:${parsedPage}:${parsedLimit}:${role || 'all'}:${departmentId || 'all'}:${isActive !== undefined ? isActive : 'all'}:${isOnlineOnly ? 'online' : 'all'}:${search || ''}`;

  return cacheService.remember(cacheKey, 10, async () => {
    const query = {};

    if (collegeId) query.collegeId = collegeId;
    if (role) query.role = role;
    if (departmentId) query.departmentId = departmentId;
    if (isActive !== undefined && isActive !== '') query.isActive = isActive === 'true';

    const onlineRes = await getOnlineUsers({ limit: 500 });
    const onlineMap = new Map((onlineRes?.users || []).map((o) => [String(o.userId), o.lastSeenMs]));

    if (isOnlineOnly) {
      const onlineIds = Array.from(onlineMap.keys()).filter((id) =>
        mongoose.Types.ObjectId.isValid(id)
      );
      query._id = { $in: onlineIds };
    }

    if (search) {
      const safeSearch = escapeRegExp(search);
      if (safeSearch) {
        const searchRegex = new RegExp(safeSearch, 'i');
        query.$or = [
          { email: searchRegex },
          { fullName: searchRegex },
          { rollNumber: searchRegex },
        ];
      }
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .populate('departmentId', 'name code')
        .populate('collegeId', 'name code slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsedLimit)
        .lean(),
      User.countDocuments(query),
    ]);

    const userIds = users.map((u) => u._id);
    const activityAgg =
      userIds.length > 0
        ? await UserDailyActivity.aggregate([
            { $match: { userId: { $in: userIds } } },
            {
              $group: {
                _id: '$userId',
                totalTimeStayedSeconds: { $sum: '$timeStayedSeconds' },
                lastSeenAt: { $max: '$lastSeenAt' },
                activeDaysCount: { $sum: 1 },
              },
            },
          ])
        : [];

    const activityMap = new Map(activityAgg.map((a) => [String(a._id), a]));
    const now = Date.now();

    const enrichedUsers = users.map((u) => {
      const uid = String(u._id);
      const act = activityMap.get(uid);
      const onlineMs = onlineMap.get(uid) || 0;
      const actMs = act?.lastSeenAt ? new Date(act.lastSeenAt).getTime() : 0;
      const loginMs = u.lastLoginAt ? new Date(u.lastLoginAt).getTime() : 0;
      const latestMs = Math.max(onlineMs, actMs, loginMs);

      return {
        ...u,
        isOnline: onlineMs > 0 || (latestMs > 0 && now - latestMs <= 5 * 60 * 1000),
        lastSeenAt: latestMs > 0 ? new Date(latestMs).toISOString() : null,
        totalTimeStayedSeconds: act?.totalTimeStayedSeconds || 0,
        activeDaysCount: act?.activeDaysCount || 0,
      };
    });

    return {
      users: enrichedUsers,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        totalPages: Math.ceil(total / parsedLimit) || 1,
      },
    };
  });
};

const getUserAnalytics = async (targetUserId, requester) => {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new ApiError(400, 'Invalid user ID.');
  }

  const user = await User.findById(targetUserId)
    .select('-passwordHash')
    .populate('departmentId', 'name code')
    .populate('collegeId', 'name code slug')
    .lean();

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (
    requester &&
    requester.role !== 'super_admin' &&
    String(user.collegeId?._id || user.collegeId || '') !== String(requester.collegeId || '')
  ) {
    throw new ApiError(403, 'You do not have permission to view analytics for this user.');
  }

  const [dailyRecords, onlineRes] = await Promise.all([
    UserDailyActivity.find({ userId: targetUserId }).sort({ date: -1 }).limit(90).lean(),
    getOnlineUsers({ limit: 200 }),
  ]);

  const todayKey = new Date().toISOString().slice(0, 10);
  const onlineEntry = (onlineRes?.users || []).find((o) => String(o.userId) === String(user._id));
  const onlineMs = onlineEntry?.lastSeenMs || 0;
  const recordLastSeenMs = dailyRecords[0]?.lastSeenAt ? new Date(dailyRecords[0].lastSeenAt).getTime() : 0;
  const loginMs = user.lastLoginAt ? new Date(user.lastLoginAt).getTime() : 0;
  const latestMs = Math.max(onlineMs, recordLastSeenMs, loginMs);
  const isOnline = Boolean(onlineEntry) || (latestMs > 0 && Date.now() - latestMs <= 5 * 60 * 1000);

  const totalTimeStayedSeconds = dailyRecords.reduce((s, d) => s + (d.timeStayedSeconds || 0), 0);
  const todayTimeStayedSeconds = dailyRecords.find((d) => d.date === todayKey)?.timeStayedSeconds || 0;
  const activeDaysCount = dailyRecords.length;
  const avgTimePerActiveDaySeconds =
    activeDaysCount > 0 ? Math.round(totalTimeStayedSeconds / activeDaysCount) : 0;
  const maxDailyTimeSeconds = Math.max(
    1,
    ...dailyRecords.map((d) => d.timeStayedSeconds || 0)
  );

  const dailyBreakdown = dailyRecords.map((d) => ({
    date: d.date,
    isToday: d.date === todayKey,
    timeStayedSeconds: d.timeStayedSeconds || 0,
    staySharePct:
      (d.timeStayedSeconds || 0) > 0
        ? Math.max(4, Math.round(((d.timeStayedSeconds || 0) / maxDailyTimeSeconds) * 100))
        : 0,
    sessions: d.sessions || 1,
    firstSeenAt: d.firstSeenAt,
    lastSeenAt: d.lastSeenAt,
  }));

  return {
    user,
    summary: {
      registrationDate: user.createdAt,
      lastSeenAt: latestMs > 0 ? new Date(latestMs).toISOString() : null,
      isOnline,
      totalTimeStayedSeconds,
      todayTimeStayedSeconds,
      activeDaysCount,
      avgTimePerActiveDaySeconds,
    },
    dailyBreakdown,
  };
};

module.exports = {
  listUsers,
  getUserAnalytics,
};
