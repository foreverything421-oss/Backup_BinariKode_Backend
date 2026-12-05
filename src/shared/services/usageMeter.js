const College = require('../../models/College');
const User = require('../../models/User');
const AuthorizedEmail = require('../../models/AuthorizedEmail');
const UsageCounter = require('../../models/UsageCounter');
const ApiError = require('../utils/ApiError');
const cacheService = require('./cacheService');
const { runAsPlatform } = require('../context/tenantContext');

const getCurrentMonthKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

/**
 * Returns usage counters and plan limits for a given college and month.
 */
const getCollegeUsage = async (collegeId, month = getCurrentMonthKey()) => {
  const cacheKey = `cache:college:${collegeId}:usage:${month}`;
  return cacheService.remember(cacheKey, 60, async () => {
    return runAsPlatform(async () => {
      const [college, usage] = await Promise.all([
        College.findById(collegeId).select('plan status name slug').lean(),
        UsageCounter.findOne({ collegeId, month }).lean(),
      ]);

      if (!college) {
        throw new ApiError(404, 'College not found.');
      }

      const currentStudents = await User.countDocuments({
        collegeId,
        role: 'student',
        isActive: { $ne: false },
      });

      return {
        collegeId,
        collegeName: college.name,
        collegeStatus: college.status,
        month,
        plan: college.plan || {},
        usage: {
          judgeRuns: usage?.judgeRuns || 0,
          activeStudents: currentStudents,
          storageMb: usage?.storageMb || 0,
        },
        limits: {
          maxJudgeRuns: college.plan?.judgeRunsPerMonth || 5000,
          maxStudents: college.plan?.maxStudents ?? DEFAULT_MAX_STUDENTS,
          maxTeachers: college.plan?.maxTeachers || 20,
          isExpired: college.plan?.expiresAt ? new Date() > new Date(college.plan.expiresAt) : false,
        },
      };
    });
  });
};

/**
 * Validates college plan status and increments judge execution quota.
 * Fails closed if college is suspended, expired, or over quota.
 */
const checkAndIncrementJudgeRuns = async (collegeId, runsCount = 1) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId).select('plan status').lean();
    if (!college) {
      throw new ApiError(404, 'College not found.');
    }

    if (college.status === 'suspended' || college.status === 'cancelled') {
      throw new ApiError(
        403,
        `College access is ${college.status}. Code execution is disabled. Contact your administrator.`
      );
    }

    if (college.plan?.expiresAt && new Date() > new Date(college.plan.expiresAt)) {
      throw new ApiError(
        403,
        'College subscription plan has expired. Code execution is paused until plan renewal.'
      );
    }

    const month = getCurrentMonthKey();
    const maxRuns = college.plan?.judgeRunsPerMonth ?? 5000;

    // Atomic increment first, roll back if it went over: a read-then-write check lets parallel requests overshoot
    const usage = await UsageCounter.findOneAndUpdate(
      { collegeId, month },
      { $inc: { judgeRuns: runsCount } },
      { upsert: true, returnDocument: 'after' }
    );
    const currentRuns = usage.judgeRuns - runsCount;

    if (usage.judgeRuns > maxRuns) {
      await UsageCounter.updateOne({ collegeId, month }, { $inc: { judgeRuns: -runsCount } });
      throw new ApiError(
        429,
        `Monthly code execution quota of ${maxRuns.toLocaleString()} runs has been reached for this college plan. Please upgrade.`
      );
    }

    return {
      allowed: true,
      currentRuns: currentRuns + runsCount,
      maxRuns,
    };
  });
};

const DEFAULT_MAX_STUDENTS = 100;

/**
 * Seat accounting for a college. Only students consume seats.
 * College admins, HODs and teachers are never counted.
 *  - active:  registered, active student accounts
 *  - pending: invited students who have not registered yet and whose invitation has not expired
 *  - used:    active + pending (reserved seats)
 * Must be called inside runAsPlatform().
 */
const countSeats = async (collegeId) => {
  const [active, pending] = await Promise.all([
    User.countDocuments({ collegeId, role: 'student', isActive: { $ne: false } }),
    AuthorizedEmail.countDocuments({
      collegeId,
      role: 'student',
      status: 'invited',
      isActive: { $ne: false },
      invitationExpiresAt: { $gt: new Date() },
    }),
  ]);
  return { active, pending, used: active + pending };
};

const getSeatUsage = async (collegeId) => {
  const cacheKey = `cache:college:${collegeId}:seats`;
  return cacheService.remember(cacheKey, 60, async () => {
    return runAsPlatform(async () => {
      const college = await College.findById(collegeId).select('plan').lean();
      if (!college) throw new ApiError(404, 'College not found.');
      const maxStudents = college.plan?.maxStudents ?? DEFAULT_MAX_STUDENTS;
      const seats = await countSeats(collegeId);
      return {
        maxStudents,
        activeStudents: seats.active,
        pendingInvites: seats.pending,
        usedSeats: seats.used,
        remainingSeats: Math.max(0, maxStudents - seats.used),
        planCode: college.plan?.code || 'trial',
        expiresAt: college.plan?.expiresAt || null,
      };
    });
  });
};

/**
 * Registration check: hard cap on ACTIVE students only.
 * The registering student's own invite is already a reserved seat,
 * so pending invites are deliberately not counted here.
 */
const checkStudentQuota = async (collegeId) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId).select('plan status').lean();
    if (!college) throw new ApiError(404, 'College not found.');

    const maxStudents = college.plan?.maxStudents ?? DEFAULT_MAX_STUDENTS;
    const { active } = await countSeats(collegeId);

    if (active >= maxStudents) {
      throw new ApiError(
        403,
        `College plan student limit of ${maxStudents} has been reached. Please upgrade to enroll more students.`
      );
    }
    return { allowed: true, currentStudents: active, maxStudents };
  });
};

/**
 * Invite check: active students + pending invites + the new invites must fit the plan.
 */
const checkStudentBatchQuota = async (collegeId, batchSize = 1) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId).select('plan status').lean();
    if (!college) throw new ApiError(404, 'College not found.');

    const maxStudents = college.plan?.maxStudents ?? DEFAULT_MAX_STUDENTS;
    const { active, pending, used } = await countSeats(collegeId);

    if (used + batchSize > maxStudents) {
      const remaining = Math.max(0, maxStudents - used);
      throw new ApiError(
        403,
        `Cannot enroll ${batchSize} student(s). College plan has only ${remaining} seat(s) available out of ${maxStudents} (${active} active + ${pending} pending invitations).`
      );
    }
    return { allowed: true, currentStudents: active, pendingInvites: pending, maxStudents, remaining: maxStudents - used };
  });
};

/**
 * Warns college admins at 85% and 100% of student seats. Idempotent per threshold + plan size.
 * Call after invites are created. Never throws.
 */
const notifySeatThresholds = async (collegeId) => {
  try {
    const { notifyRoles } = require('./notificationService');
    const seats = await getSeatUsage(collegeId);
    const pct = (seats.usedSeats / Math.max(1, seats.maxStudents)) * 100;
    const level = pct >= 100 ? 100 : pct >= 85 ? 85 : 0;
    if (!level) return;
    // Admin has no stable per-seat-size key otherwise; include maxStudents so a plan upgrade re-arms it
    const key = `seats-${level}-${seats.maxStudents}`;
    await notifyRoles(collegeId, ['college_admin'], {
      type: level === 100 ? 'seats.full' : 'seats.low',
      title: level === 100 ? 'Student seat limit reached' : 'Student seats are running low',
      body: `${seats.usedSeats} of ${seats.maxStudents} seats used (${seats.remainingSeats} left). Contact the platform team to upgrade.`,
      link: '/admin',
      meta: { used: seats.usedSeats, max: seats.maxStudents },
      dedupeKey: key,
    });
  } catch (err) {
    console.error('[seat-threshold] failed:', err.message);
  }
};

module.exports = {
  notifySeatThresholds,
  getCurrentMonthKey,
  getCollegeUsage,
  checkAndIncrementJudgeRuns,
  checkStudentQuota,
  checkStudentBatchQuota,
  getSeatUsage,
  countSeats,
  DEFAULT_MAX_STUDENTS,
};
