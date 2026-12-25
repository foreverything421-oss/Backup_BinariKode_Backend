const os = require('os');
const mongoose = require('mongoose');
const College = require('../../models/College');
const User = require('../../models/User');
const PlatformUser = require('../../models/PlatformUser');
const AuthorizedEmail = require('../../models/AuthorizedEmail');
const Assessment = require('../../models/Assessment');
const AssessmentSession = require('../../models/AssessmentSession');
const Question = require('../../models/Question');
const Submission = require('../../models/Submission');
const UsageCounter = require('../../models/UsageCounter');
const AuditLog = require('../../models/AuditLog');
const UserDailyActivity = require('../../models/UserDailyActivity');
const { runAsPlatform } = require('../../shared/context/tenantContext');
const { getCurrentMonthKey, getCollegeUsage } = require('../../shared/services/usageMeter');
const { getPresenceAndEngagementMetrics, getOnlineUsers } = require('../../shared/services/activityTracker');
const { getJudgeQueueStats } = require('../../shared/services/judgeQueue');
const { redis, isRedisConnected } = require('../../shared/config/redis');
const {
  ROLES,
  COLLEGE_STATUS,
  ASSESSMENT_STATUS,
  SESSION_STATUS,
  SUBMISSION_STATUS,
} = require('../../shared/utils/constants');
const cacheService = require('../../shared/services/cacheService');

const getPlatformOverview = async () => {
  return cacheService.remember('cache:platform:overview', 5, async () => {
    return runAsPlatform(async () => {
      const currentMonth = getCurrentMonthKey();
      const now = new Date();
      const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const [
        collegesCount,
        activeCollegesCount,
        trialCollegesCount,
        suspendedCollegesCount,
        deletedCollegesCount,
        totalStudents,
        teachersOnly,
        hods,
        collegeAdmins,
        platformUsersCount,
        legacySuperAdminsCount,
        pendingInvites,
        lockedAccounts,
        unverifiedUsers,
        newSignupsToday,
        newSignups7d,
        totalAssessments,
        totalQuestions,
        uniqueQuestionsAgg,
        totalSubmissions,
        submissionsToday,
        activeExamSessions,
        monthUsageList,
        presenceMetrics,
      ] = await Promise.all([
        College.countDocuments({ status: { $ne: COLLEGE_STATUS.DELETED } }),
        College.countDocuments({ status: COLLEGE_STATUS.ACTIVE }),
        College.countDocuments({ status: COLLEGE_STATUS.TRIAL }),
        College.countDocuments({ status: COLLEGE_STATUS.SUSPENDED }),
        College.countDocuments({ status: COLLEGE_STATUS.DELETED }),
        User.countDocuments({ role: ROLES.STUDENT, isActive: { $ne: false }, isDeleted: { $ne: true } }),
        User.countDocuments({ role: ROLES.TEACHER, isActive: { $ne: false }, isDeleted: { $ne: true } }),
        User.countDocuments({ role: ROLES.HOD, isActive: { $ne: false }, isDeleted: { $ne: true } }),
        User.countDocuments({
          role: { $in: [ROLES.COLLEGE_ADMIN, ROLES.ADMIN] },
          isActive: { $ne: false },
          isDeleted: { $ne: true },
        }),
        PlatformUser.countDocuments({ isActive: { $ne: false } }),
        User.countDocuments({ role: ROLES.SUPER_ADMIN, isActive: { $ne: false }, isDeleted: { $ne: true } }),
        AuthorizedEmail.countDocuments({ status: 'invited', isActive: { $ne: false } }),
        User.countDocuments({ lockUntil: { $gt: now }, isDeleted: { $ne: true } }),
        User.countDocuments({ isEmailVerified: false, isDeleted: { $ne: true } }),
        User.countDocuments({ createdAt: { $gte: startOfToday }, isDeleted: { $ne: true } }),
        User.countDocuments({ createdAt: { $gte: sevenDaysAgo }, isDeleted: { $ne: true } }),
        Assessment.countDocuments(),
        Question.countDocuments(),
        Question.aggregate([
          { $group: { _id: { $toLower: { $trim: { input: '$title' } } } } },
          { $count: 'count' },
        ]),
        Submission.countDocuments(),
        Submission.countDocuments({ createdAt: { $gte: startOfToday } }),
        AssessmentSession.countDocuments({ status: SESSION_STATUS.IN_PROGRESS }),
        UsageCounter.find({ month: currentMonth }).select('judgeRuns').lean(),
        getPresenceAndEngagementMetrics(),
      ]);

      const totalTeachers = teachersOnly + hods;
      const superAdmins = platformUsersCount + legacySuperAdminsCount;
      const totalUsers = totalStudents + totalTeachers + collegeAdmins + superAdmins;

      const totalJudgeRunsThisMonth = monthUsageList.reduce(
        (sum, item) => sum + (item.judgeRuns || 0),
        0
      );

      return {
        overview: {
          colleges: {
            total: collegesCount,
            active: activeCollegesCount,
            trial: trialCollegesCount,
            suspended: suspendedCollegesCount,
            deleted: deletedCollegesCount,
          },
          users: {
            students: totalStudents,
            teachers: totalTeachers, // preserved (teachers + hods)
            teachersOnly,
            hods,
            collegeAdmins,
            superAdmins,
            totalUsers,
            pendingInvites,
            lockedAccounts,
            unverifiedUsers,
            newSignupsToday,
            newSignups7d,
          },
          activity: {
            totalAssessments,
            totalQuestions,
            uniqueQuestions: uniqueQuestionsAgg[0]?.count ?? totalQuestions,
            totalSubmissions,
            submissionsToday,
            totalJudgeRunsThisMonth,
            month: currentMonth,
          },
          presence: {
            ...presenceMetrics.onlineNow,
            source: presenceMetrics.source,
            activeExamSessions,
          },
          engagement: presenceMetrics.engagement,
        },
      };
    });
  });
};

const getPlatformTelemetry = async () => {
  return cacheService.remember('cache:platform:telemetry', 10, async () => {
    return runAsPlatform(async () => {
      const now = new Date();
      const next24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      let mongoPingMs = null;
      const mongoReady = mongoose.connection.readyState === 1;
      if (mongoReady && mongoose.connection.db) {
        const t0 = Date.now();
        await mongoose.connection.db.admin().ping().catch(() => {});
        mongoPingMs = Date.now() - t0;
      }

      let redisPingMs = null;
      const redisReady = isRedisConnected();
      if (redisReady) {
        const t0 = Date.now();
        await redis.ping().catch(() => {});
        redisPingMs = Date.now() - t0;
      }

      const { getExecutionProviderStatus } = require('../../shared/services/judgeService');
      const [judgeQueue, executionProviders, activeExamSessions, liveAssessments, upcomingAssessments] = await Promise.all([
        getJudgeQueueStats(),
        getExecutionProviderStatus(),
        AssessmentSession.countDocuments({ status: SESSION_STATUS.IN_PROGRESS }),
        Assessment.find({
          status: ASSESSMENT_STATUS.PUBLISHED,
          startTime: { $lte: now },
          endTime: { $gte: now },
        })
          .select('title collegeId startTime endTime durationMinutes')
          .populate('collegeId', 'name slug code')
          .sort({ endTime: 1 })
          .limit(10)
          .lean(),
        Assessment.find({
          status: ASSESSMENT_STATUS.PUBLISHED,
          startTime: { $gt: now, $lte: next24h },
        })
          .select('title collegeId startTime endTime durationMinutes')
          .populate('collegeId', 'name slug code')
          .sort({ startTime: 1 })
          .limit(10)
          .lean(),
      ]);

      const mem = process.memoryUsage();

      return {
        telemetry: {
          judgeQueue,
          executionProviders,
          infrastructure: {
            mongodb: {
              status: mongoReady ? 'connected' : 'disconnected',
              pingMs: mongoPingMs,
            },
            redis: {
              status: redisReady ? 'connected' : 'fallback',
              pingMs: redisPingMs,
            },
            server: {
              uptimeSec: Math.floor(process.uptime()),
              rssMb: Math.round(mem.rss / (1024 * 1024)),
              heapUsedMb: Math.round(mem.heapUsed / (1024 * 1024)),
              heapTotalMb: Math.round(mem.heapTotal / (1024 * 1024)),
              cpuCount: os.cpus().length,
              nodeVersion: process.version,
            },
          },
          assessments: {
            activeExamSessions,
            liveAssessments,
            upcomingAssessments,
          },
          generatedAt: now.toISOString(),
        },
      };
    });
  });
};

const getSubmissionsBreakdown = async () => {
  return cacheService.remember('cache:platform:submissions-breakdown', 60, async () => {
    return runAsPlatform(async () => {
      const now = new Date();
      const thirtyDaysAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29));
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const [dailyAgg, verdictAgg, languageAgg, perfAgg, last24hAgg] = await Promise.all([
        Submission.aggregate([
          { $match: { createdAt: { $gte: thirtyDaysAgo } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              total: { $sum: 1 },
              accepted: {
                $sum: { $cond: [{ $eq: ['$status', SUBMISSION_STATUS.ACCEPTED] }, 1, 0] },
              },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        Submission.aggregate([
          { $group: { _id: '$status', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        Submission.aggregate([
          { $group: { _id: '$language', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        Submission.aggregate([
          { $match: { 'evaluation.executionTimeMs': { $ne: null, $gte: 0 } } },
          {
            $group: {
              _id: null,
              avgExecutionTimeMs: { $avg: '$evaluation.executionTimeMs' },
            },
          },
        ]),
        Submission.aggregate([
          { $match: { createdAt: { $gte: oneDayAgo } } },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              accepted: {
                $sum: { $cond: [{ $eq: ['$status', SUBMISSION_STATUS.ACCEPTED] }, 1, 0] },
              },
            },
          },
        ]),
      ]);

      // Build dense 30-day series
      const dailyMap = new Map(dailyAgg.map((d) => [d._id, d]));
      const dailyTrend = [];
      for (let i = 29; i >= 0; i -= 1) {
        const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
        const key = d.toISOString().slice(0, 10);
        const row = dailyMap.get(key);
        dailyTrend.push({
          date: key,
          total: row?.total || 0,
          accepted: row?.accepted || 0,
        });
      }

      const last24hTotal = last24hAgg[0]?.total || 0;
      const last24hAccepted = last24hAgg[0]?.accepted || 0;
      const acceptanceRate24h =
        last24hTotal > 0 ? Math.round((last24hAccepted / last24hTotal) * 1000) / 10 : 0;

      return {
        breakdown: {
          dailyTrend,
          verdicts: verdictAgg.map((v) => ({ status: v._id || 'unknown', count: v.count })),
          languages: languageAgg.map((l) => ({ language: l._id || 'unknown', count: l.count })),
          avgExecutionTimeMs: perfAgg[0]?.avgExecutionTimeMs
            ? Math.round(perfAgg[0].avgExecutionTimeMs)
            : 0,
          last24hTotal,
          acceptanceRate24h,
        },
      };
    });
  });
};

const getTenantHealth = async () => {
  return cacheService.remember('cache:platform:tenant-health', 60, async () => {
    return runAsPlatform(async () => {
      const currentMonth = getCurrentMonthKey();
      const now = new Date();
      const sevenDaysAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      const [colleges, studentCounts, usageCounters] = await Promise.all([
        College.find({ status: { $ne: COLLEGE_STATUS.DELETED } })
          .select('name slug code status plan createdAt')
          .lean(),
        User.aggregate([
          { $match: { role: ROLES.STUDENT, isActive: { $ne: false }, isDeleted: { $ne: true } } },
          { $group: { _id: '$collegeId', count: { $sum: 1 } } },
        ]),
        UsageCounter.find({ month: currentMonth }).select('collegeId judgeRuns').lean(),
      ]);

      const studentMap = new Map(studentCounts.map((s) => [String(s._id), s.count]));
      const usageMap = new Map(usageCounters.map((u) => [String(u.collegeId), u.judgeRuns || 0]));

      const enriched = colleges.map((c) => {
        const id = String(c._id);
        const enrolledStudents = studentMap.get(id) || 0;
        const maxStudents = c.plan?.maxStudents || 100;
        const seatUtilizationPct = Math.round((enrolledStudents / maxStudents) * 100);
        const judgeRunsThisMonth = usageMap.get(id) || 0;
        const judgeQuota = c.plan?.judgeRunsPerMonth || 5000;
        const judgeUtilizationPct = judgeQuota > 0 ? Math.round((judgeRunsThisMonth / judgeQuota) * 100) : 0;

        return {
          _id: c._id,
          name: c.name,
          slug: c.slug,
          code: c.code,
          status: c.status,
          planCode: c.plan?.code || 'trial',
          expiresAt: c.plan?.expiresAt || null,
          enrolledStudents,
          maxStudents,
          seatUtilizationPct,
          judgeRunsThisMonth,
          judgeQuota,
          judgeUtilizationPct,
        };
      });

      const nearSeatLimit = enriched
        .filter((c) => c.seatUtilizationPct >= 80 || c.judgeUtilizationPct >= 80)
        .sort((a, b) => Math.max(b.seatUtilizationPct, b.judgeUtilizationPct) - Math.max(a.seatUtilizationPct, a.judgeUtilizationPct))
        .slice(0, 10);

      const expiringTrials = enriched
        .filter(
          (c) =>
            c.status === COLLEGE_STATUS.TRIAL &&
            c.expiresAt &&
            new Date(c.expiresAt) <= sevenDaysAhead
        )
        .sort((a, b) => new Date(a.expiresAt) - new Date(b.expiresAt))
        .slice(0, 10);

      const topActiveColleges = [...enriched]
        .sort((a, b) => b.judgeRunsThisMonth - a.judgeRunsThisMonth || b.enrolledStudents - a.enrolledStudents)
        .slice(0, 8);

      return {
        tenantHealth: {
          nearSeatLimit,
          expiringTrials,
          topActiveColleges,
        },
      };
    });
  });
};

const getPlatformAuditLogs = async (queryParams = {}) => {
  return runAsPlatform(async () => {
    const page = Math.max(1, parseInt(queryParams.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(queryParams.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const query = {};
    if (queryParams.action) {
      query.action = queryParams.action;
    }
    if (queryParams.actorRole) {
      query.actorRole = queryParams.actorRole;
    }
    if (queryParams.collegeId) {
      query.collegeId = queryParams.collegeId;
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate('collegeId', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  });
};

const getOnlineUsersDetails = async () => {
  return cacheService.remember('cache:platform:online-users', 5, async () => {
    return runAsPlatform(async () => {
      const { users: activeEntries, windowMinutes } = await getOnlineUsers({ limit: 100 });
      const validIds = activeEntries
        .map((e) => e.userId)
        .filter((id) => mongoose.Types.ObjectId.isValid(id));

      if (validIds.length === 0) {
        return { onlineUsers: [], totalOnline: 0, windowMinutes };
      }

      const [tenantUsers, platformUsers] = await Promise.all([
        User.find({ _id: { $in: validIds } })
          .select('fullName email role collegeId rollNumber')
          .populate('collegeId', 'name code')
          .lean(),
        PlatformUser.find({ _id: { $in: validIds } })
          .select('fullName email role')
          .lean(),
      ]);

      const userMap = new Map();
      tenantUsers.forEach((u) => {
        userMap.set(String(u._id), {
          _id: u._id,
          fullName: u.fullName,
          email: u.email,
          role: u.role,
          collegeName: u.collegeId?.name || 'Platform',
          collegeCode: u.collegeId?.code || null,
          rollNumber: u.rollNumber || null,
        });
      });
      platformUsers.forEach((p) => {
        if (!userMap.has(String(p._id))) {
          userMap.set(String(p._id), {
            _id: p._id,
            fullName: p.fullName,
            email: p.email,
            role: p.role || 'super_admin',
            collegeName: 'Platform Control',
            collegeCode: null,
            rollNumber: null,
          });
        }
      });

      const onlineUsers = activeEntries
        .map((entry) => {
          const info = userMap.get(String(entry.userId));
          if (!info) return null;
          return {
            ...info,
            lastSeenAt: new Date(entry.lastSeenMs).toISOString(),
          };
        })
        .filter(Boolean);

      return {
        onlineUsers,
        totalOnline: onlineUsers.length,
        windowMinutes,
      };
    });
  });
};

const getUserActivityHistory = async (dateParam) => {
  const validDate = typeof dateParam === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateParam.trim())
    ? dateParam.trim()
    : null;
  const cacheKey = validDate
    ? `cache:platform:user-activity:${validDate}`
    : 'cache:platform:user-activity:summary';

  return cacheService.remember(cacheKey, 15, async () => {
    return runAsPlatform(async () => {
      const now = new Date();
      const formatUtcDate = (d) => d.toISOString().slice(0, 10);
      const todayKey = formatUtcDate(now);

      const sevenDaysAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6));
      const thirtyDaysAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29));
      const thisMonthStart = formatUtcDate(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)));
      const lastMonthStart = formatUtcDate(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)));

      const [dauUsers, wauUsers, mauUsers, thisMonthUsers, lastMonthUsers, dailyCountsAgg] = await Promise.all([
        UserDailyActivity.distinct('userId', { date: todayKey }),
        UserDailyActivity.distinct('userId', { date: { $gte: formatUtcDate(sevenDaysAgo) } }),
        UserDailyActivity.distinct('userId', { date: { $gte: formatUtcDate(thirtyDaysAgo) } }),
        UserDailyActivity.distinct('userId', { date: { $gte: thisMonthStart } }),
        UserDailyActivity.distinct('userId', { date: { $gte: lastMonthStart, $lt: thisMonthStart } }),
        UserDailyActivity.aggregate([
          { $group: { _id: '$date', count: { $sum: 1 } } },
          { $sort: { _id: -1 } },
          { $limit: 90 },
        ]),
      ]);

      let activeUsers = [];
      if (validDate) {
        const records = await UserDailyActivity.find({ date: validDate })
          .sort({ timeStayedSeconds: -1, lastSeenAt: -1 })
          .limit(500)
          .lean();

        const userIds = records
          .map((r) => r.userId)
          .filter((id) => mongoose.Types.ObjectId.isValid(id));

        if (userIds.length > 0) {
          const [tenantUsers, platformUsers] = await Promise.all([
            User.find({ _id: { $in: userIds } })
              .select('fullName email role collegeId rollNumber')
              .populate('collegeId', 'name code')
              .lean(),
            PlatformUser.find({ _id: { $in: userIds } })
              .select('fullName email role')
              .lean(),
          ]);

          const userMap = new Map();
          tenantUsers.forEach((u) => {
            userMap.set(String(u._id), {
              fullName: u.fullName,
              email: u.email,
              role: u.role,
              rollNumber: u.rollNumber || null,
              collegeName: u.collegeId?.name || 'Platform',
            });
          });
          platformUsers.forEach((p) => {
            const key = String(p._id);
            if (!userMap.has(key)) {
              userMap.set(key, {
                fullName: p.fullName,
                email: p.email,
                role: p.role || 'super_admin',
                rollNumber: null,
                collegeName: 'Platform Control',
              });
            }
          });

          activeUsers = records.map((r) => {
            const info = userMap.get(String(r.userId)) || {
              fullName: 'Unknown User',
              email: '',
              role: 'student',
              rollNumber: null,
              collegeName: 'Platform',
            };
            return {
              _id: String(r.userId),
              ...info,
              sessions: r.sessions || 1,
              timeStayedSeconds: r.timeStayedSeconds || 0,
              firstSeenAt: r.firstSeenAt,
              lastSeenAt: r.lastSeenAt,
            };
          });
        }
      }

      return {
        summary: {
          dau: dauUsers.length,
          wau: wauUsers.length,
          mau: mauUsers.length,
          thisMonth: thisMonthUsers.length,
          lastMonth: lastMonthUsers.length,
        },
        dailyCounts: dailyCountsAgg.map((row) => ({
          date: row._id,
          count: row.count,
        })),
        selectedDate: validDate,
        activeUsers,
      };
    });
  });
};

module.exports = {
  getPlatformOverview,
  getPlatformTelemetry,
  getSubmissionsBreakdown,
  getTenantHealth,
  getOnlineUsersDetails,
  getUserActivityHistory,
  getPlatformAuditLogs,
  getCollegeUsage,
};
