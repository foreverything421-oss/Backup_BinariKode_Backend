const College = require('../../models/College');
const User = require('../../models/User');
const Assessment = require('../../models/Assessment');
const Submission = require('../../models/Submission');
const UsageCounter = require('../../models/UsageCounter');
const AuditLog = require('../../models/AuditLog');
const { runAsPlatform } = require('../../shared/context/tenantContext');
const { getCurrentMonthKey, getCollegeUsage } = require('../../shared/services/usageMeter');
const { ROLES, COLLEGE_STATUS } = require('../../shared/utils/constants');
const cacheService = require('../../shared/services/cacheService');

const getPlatformOverview = async () => {
  return cacheService.remember('cache:platform:overview', 30, async () => {
    return runAsPlatform(async () => {
      const currentMonth = getCurrentMonthKey();

      const [
        collegesCount,
        activeCollegesCount,
        trialCollegesCount,
        suspendedCollegesCount,
        deletedCollegesCount,
        totalStudents,
        totalTeachers,
        totalAssessments,
        totalSubmissions,
        monthUsageList,
      ] = await Promise.all([
        College.countDocuments({ status: { $ne: COLLEGE_STATUS.DELETED } }),
        College.countDocuments({ status: COLLEGE_STATUS.ACTIVE }),
        College.countDocuments({ status: COLLEGE_STATUS.TRIAL }),
        College.countDocuments({ status: COLLEGE_STATUS.SUSPENDED }),
        College.countDocuments({ status: COLLEGE_STATUS.DELETED }),
        User.countDocuments({ role: ROLES.STUDENT, isActive: { $ne: false } }),
        User.countDocuments({ role: { $in: [ROLES.TEACHER, ROLES.HOD] }, isActive: { $ne: false } }),
        Assessment.countDocuments(),
        Submission.countDocuments(),
        UsageCounter.find({ month: currentMonth }).select('judgeRuns').lean(),
      ]);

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
            teachers: totalTeachers,
            totalUsers: totalStudents + totalTeachers,
          },
          activity: {
            totalAssessments,
            totalSubmissions,
            totalJudgeRunsThisMonth,
            month: currentMonth,
          },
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

module.exports = {
  getPlatformOverview,
  getPlatformAuditLogs,
  getCollegeUsage,
};
