const mongoose = require('mongoose');
const College = require('../../models/College');
const Department = require('../../models/Department');
const User = require('../../models/User');
const Question = require('../../models/Question');
const Assessment = require('../../models/Assessment');
const AssessmentSession = require('../../models/AssessmentSession');
const AssessmentRegistration = require('../../models/AssessmentRegistration');
const Submission = require('../../models/Submission');
const Batch = require('../../models/Batch');
const Notification = require('../../models/Notification');
const UsageCounter = require('../../models/UsageCounter');
const AuditLog = require('../../models/AuditLog');
const AuthorizedEmail = require('../../models/AuthorizedEmail');
const ApiError = require('../../shared/utils/ApiError');
const cacheService = require('../../shared/services/cacheService');
const { escapeRegExp } = require('../../shared/utils/regex');
const { runAsPlatform } = require('../../shared/context/tenantContext');
const { signAuthToken } = require('../../auth/utils/token.util');
const { getCurrentMonthKey, getSeatUsage, DEFAULT_MAX_STUDENTS } = require('../../shared/services/usageMeter');
const { sendOrganizationWelcomeEmail } = require('../../shared/services/emailService');
const { notify, notifyRoles, notifyPlatform } = require('../../shared/services/notificationService');
const { generateSecureTempPassword } = require('../../shared/utils/passwordGenerator');
const { COLLEGE_STATUS, ROLES } = require('../../shared/utils/constants');

const listColleges = async (queryParams = {}) => {
  const cacheKey = `cache:platform:colleges:list:${JSON.stringify(queryParams)}`;
  return cacheService.remember(cacheKey, 30, async () => {
    return runAsPlatform(async () => {
      const page = Math.max(1, parseInt(queryParams.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(queryParams.limit, 10) || 20));
      const skip = (page - 1) * limit;

      const query = {};
      if (queryParams.status) {
        query.status = queryParams.status;
      } else {
        query.status = { $ne: COLLEGE_STATUS.DELETED };
      }
      if (queryParams.planCode) {
        query['plan.code'] = queryParams.planCode;
      }
      if (queryParams.search) {
        const regex = { $regex: escapeRegExp(String(queryParams.search)), $options: 'i' };
        query.$or = [{ name: regex }, { slug: regex }, { domain: regex }, { code: regex }];
      }

      const [colleges, total] = await Promise.all([
        College.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        College.countDocuments(query),
      ]);

      const currentMonth = getCurrentMonthKey();

      // Enrich all colleges in 4 batched aggregations instead of 5N per-college queries
      const collegeIds = colleges.map((c) => c._id);
      const [userCounts, deptCounts, assessmentCounts, usages] = collegeIds.length
        ? await Promise.all([
            User.aggregate([
              { $match: { collegeId: { $in: collegeIds } } },
              { $group: { _id: { collegeId: '$collegeId', role: '$role' }, count: { $sum: 1 } } },
            ]),
            Department.aggregate([
              { $match: { collegeId: { $in: collegeIds } } },
              { $group: { _id: '$collegeId', count: { $sum: 1 } } },
            ]),
            Assessment.aggregate([
              { $match: { collegeId: { $in: collegeIds } } },
              { $group: { _id: '$collegeId', count: { $sum: 1 } } },
            ]),
            UsageCounter.find({ collegeId: { $in: collegeIds }, month: currentMonth })
              .select('collegeId judgeRuns')
              .lean(),
          ])
        : [[], [], [], []];

      const userStatsMap = new Map();
      for (const row of userCounts) {
        const cid = String(row._id.collegeId);
        if (!userStatsMap.has(cid)) userStatsMap.set(cid, { students: 0, teachers: 0 });
        const entry = userStatsMap.get(cid);
        if (row._id.role === ROLES.STUDENT) entry.students += row.count;
        else if ([ROLES.TEACHER, ROLES.HOD, ROLES.COLLEGE_ADMIN].includes(row._id.role)) entry.teachers += row.count;
      }
      const deptMap = new Map(deptCounts.map((d) => [String(d._id), d.count]));
      const assessMap = new Map(assessmentCounts.map((a) => [String(a._id), a.count]));
      const usageMap = new Map(usages.map((u) => [String(u.collegeId), u.judgeRuns || 0]));

      const enriched = colleges.map((college) => {
        const cid = String(college._id);
        const uStats = userStatsMap.get(cid) || { students: 0, teachers: 0 };
        return {
          ...college,
          metrics: {
            studentsCount: uStats.students,
            teachersCount: uStats.teachers,
            departmentsCount: deptMap.get(cid) || 0,
            assessmentsCount: assessMap.get(cid) || 0,
            currentMonthJudgeRuns: usageMap.get(cid) || 0,
          },
        };
      });

      return {
        colleges: enriched,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      };
    });
  });
};

const getCollegeById = async (collegeId) => {
  const cacheKey = `cache:platform:college:${collegeId}`;
  return cacheService.remember(cacheKey, 60, async () => {
    return runAsPlatform(async () => {
      const college = await College.findById(collegeId).lean();
      if (!college) {
        throw new ApiError(404, 'College not found.');
      }

      const [departments, recentUsage, recentAuditLogs, adminUser] = await Promise.all([
        Department.find({ collegeId }).populate('hodId', 'fullName email').lean(),
        UsageCounter.find({ collegeId }).sort({ month: -1 }).limit(6).lean(),
        AuditLog.find({ collegeId }).sort({ createdAt: -1 }).limit(10).lean(),
        User.findOne({ collegeId, role: { $in: [ROLES.COLLEGE_ADMIN, ROLES.ADMIN] } })
          .select('fullName email createdAt lastLoginAt')
          .lean(),
      ]);

      return {
        college,
        adminUser,
        departments,
        recentUsage,
        recentAuditLogs,
      };
    });
  });
};

const createCollege = async (platformUser, data) => {
  if (data.organizationType === 'individual') return require('./ownedHub.service').createOwnedHub(platformUser, data);
  if (data.organizationType !== undefined && data.organizationType !== 'college') throw new ApiError(400, 'Choose college or individual organisation onboarding.');
  return runAsPlatform(async () => {
    const {
      name,
      slug,
      code,
      domain,
      logoUrl,
      timezone,
      plan,
      settings,
      adminEmail,
      adminName,
      adminPassword,
      departments,
    } = data;

    if (!name || !slug) {
      throw new ApiError(400, 'College name and slug are required.');
    }

    const sanitizedSlug = slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '');
    const sanitizedCode = (code || slug).toLowerCase().trim().replace(/[^a-z0-9_-]/g, '').slice(0, 20);

    const existingCollege = await College.findOne({
      $or: [{ slug: sanitizedSlug }, { code: sanitizedCode }],
    });

    if (existingCollege) {
      throw new ApiError(409, 'A college with this slug or code already exists.');
    }

    // 1. Create College Document
    const college = await College.create({
      name: name.trim(),
      slug: sanitizedSlug,
      code: sanitizedCode,
      questionBankMode: 'shared',
      domain: domain ? domain.toLowerCase().trim() : null,
      logoUrl: logoUrl || null,
      timezone: timezone || 'Asia/Kolkata',
      status: data.status || (plan?.code && plan.code !== 'trial' ? COLLEGE_STATUS.ACTIVE : COLLEGE_STATUS.TRIAL),
      plan: {
        code: plan?.code || 'trial',
        maxStudents: plan?.maxStudents || DEFAULT_MAX_STUDENTS,
        maxTeachers: plan?.maxTeachers || 20,
        judgeRunsPerMonth: plan?.judgeRunsPerMonth || 5000,
        expiresAt: plan?.expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      settings: settings || {},
    });

    // 2. Provision Initial College Admin Account if details provided
    let createdAdmin = null;
    let effectivePassword = adminPassword || null;
    let brevoDelivery = null;

    if (adminEmail) {
      if (!effectivePassword) {
        effectivePassword = generateSecureTempPassword(14);
      }

      const passwordHash = await User.hashPassword(effectivePassword);
      createdAdmin = await User.create({
        collegeId: college._id,
        email: adminEmail.toLowerCase().trim(),
        passwordHash,
        fullName: (adminName || 'College Admin').trim(),
        role: ROLES.COLLEGE_ADMIN,
        isEmailVerified: true,
        isActive: true,
        mustChangePassword: true,
      });

      // Add to AuthorizedEmail allowlist
      await AuthorizedEmail.findOneAndUpdate(
        { email: adminEmail.toLowerCase().trim(), collegeId: college._id },
        {
          $set: {
            role: ROLES.COLLEGE_ADMIN,
            fullName: (adminName || 'College Admin').trim(),
            isActive: true,
          },
        },
        { upsert: true }
      );

      // Brevo welcome email transmission
      brevoDelivery = await sendOrganizationWelcomeEmail({
        adminEmail: adminEmail.toLowerCase().trim(),
        adminName: (adminName || 'College Admin').trim(),
        collegeName: college.name,
        collegeCode: college.code,
        password: effectivePassword,
      });
    }

    // 3. Provision Initial Departments if provided
    const createdDepts = [];
    if (Array.isArray(departments) && departments.length > 0) {
      for (const dept of departments) {
        if (dept.name) {
          const d = await Department.create({
            collegeId: college._id,
            name: dept.name.trim(),
            code: (dept.code || dept.name.slice(0, 4)).toUpperCase().trim(),
          });
          createdDepts.push(d);
        }
      }
    }

    await notifyPlatform({
      type: 'college.onboarded',
      title: `New college onboarded: ${college.name}`,
      body: `Plan: ${college.plan.code}.`,
      link: `/admin/organizations/${college._id}`,
      meta: { collegeId: String(college._id) },
    });

    // 4. Record Audit Log
    await AuditLog.create({
      collegeId: college._id,
      actorId: platformUser._id,
      actorRole: 'super_admin',
      action: 'COLLEGE_ONBOARDED',
      targetType: 'College',
      targetId: college._id,
      meta: {
        collegeName: college.name,
        plan: college.plan.code,
        adminCreated: Boolean(createdAdmin),
        brevoDeliveryMode: brevoDelivery?.mode || 'none',
      },
    });

    // 5. Auto-provision eligible validated master questions & record provisioning status
    let learningProvisioning = null;
    if (data.provisionQuestions !== false) {
      try {
        const { provisionCollegeQuestions } = require('./institutionSync.service');
        const syncRes = await provisionCollegeQuestions(college._id, platformUser._id, {
          mode: 'apply',
          trigger: 'new_college_onboarding',
        });
        learningProvisioning = syncRes.collegeResults?.[0] || null;
      } catch (provErr) {
        learningProvisioning = { status: 'failed', error: provErr.message };
      }
    }

    // Invalidate platform cache
    await cacheService.delPattern('cache:platform:*');

    return {
      college: await College.findById(college._id),
      admin: createdAdmin,
      departments: createdDepts,
      tempPassword: effectivePassword,
      brevoDelivery,
      learningProvisioning,
    };
  });
};

const suspendCollege = async (collegeId, platformUser, { suspend = true, reason = '' } = {}) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId);
    if (!college) {
      throw new ApiError(404, 'College not found.');
    }

    const newStatus = suspend ? COLLEGE_STATUS.SUSPENDED : COLLEGE_STATUS.ACTIVE;
    college.status = newStatus;
    await college.save();

    // Invalidate cached tenant in Redis & platform overview
    await cacheService.del(`tenant:college:${college._id}`);
    if (college.slug) await cacheService.del(`tenant:college:${college.slug.toLowerCase()}`);
    if (college.code) await cacheService.del(`tenant:college:${college.code.toLowerCase()}`);
    await cacheService.delPattern('cache:platform:*');

    // Suspend / activate all organization admins for this college
    await User.updateMany(
      { collegeId, role: { $in: [ROLES.COLLEGE_ADMIN, ROLES.ADMIN] } },
      { $set: { isActive: !suspend } }
    );

    // If suspending, immediately invalidate all active JWT sessions & cached users for that entire organization
    if (suspend) {
      const affectedUsers = await User.find({ collegeId }).select('_id').lean();
      await User.updateMany({ collegeId }, { $inc: { tokenVersion: 1 } });
      await Promise.all(affectedUsers.map((u) => cacheService.del(`cache:user:${u._id}`)));
    } else {
      const affectedAdmins = await User.find({ collegeId, role: { $in: [ROLES.COLLEGE_ADMIN, ROLES.ADMIN] } }).select('_id').lean();
      await Promise.all(affectedAdmins.map((u) => cacheService.del(`cache:user:${u._id}`)));
    }

    // Record in Audit Log
    await AuditLog.create({
      collegeId: college._id,
      actorId: platformUser._id,
      actorRole: 'super_admin',
      action: suspend ? 'ORGANIZATION_SUSPENDED' : 'ORGANIZATION_ACTIVATED',
      targetType: 'College',
      targetId: college._id,
      meta: {
        reason: reason || (suspend ? 'Suspended by Super Admin' : 'Reactivated by Super Admin'),
        adminSuspended: suspend,
        collegeName: college.name,
      },
    });

    return {
      college,
      isSuspended: suspend,
      message: suspend
        ? `Organization "${college.name}" and its administrators have been suspended. All active sessions terminated.`
        : `Organization "${college.name}" and its administrators have been reactivated.`,
    };
  });
};

const getCollegeUsers = async (collegeId, queryParams = {}) => {
  return runAsPlatform(async () => {
    const page = Math.max(1, parseInt(queryParams.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(queryParams.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const query = { collegeId };

    if (queryParams.role) {
      query.role = queryParams.role;
    }
    if (queryParams.status) {
      query.isActive = queryParams.status === 'active';
    }
    if (queryParams.departmentId) {
      query.departmentId = queryParams.departmentId;
    }
    if (queryParams.search) {
      const regex = { $regex: escapeRegExp(String(queryParams.search)), $options: 'i' };
      query.$or = [{ fullName: regex }, { email: regex }, { rollNumber: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .populate('departmentId', 'name code')
        .select('-passwordHash')
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  });
};

const updateCollege = async (collegeId, platformUser, updateData) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId);
    if (!college) {
      throw new ApiError(404, 'College not found.');
    }

    const previousStatus = college.status;
    const allowed = ['name', 'slug', 'domain', 'logoUrl', 'timezone', 'status', 'plan', 'settings'];

    for (const key of allowed) {
      if (updateData[key] !== undefined) {
        if (key === 'plan' && typeof updateData.plan === 'object') {
          college.plan = { ...college.plan.toObject(), ...updateData.plan };
        } else if (key === 'settings' && typeof updateData.settings === 'object') {
          college.settings = { ...college.settings.toObject(), ...updateData.settings };
        } else {
          college[key] = updateData[key];
        }
      }
    }

    await college.save();

    // Invalidate cached tenant in Redis & platform overview
    await cacheService.del(`tenant:college:${college._id}`);
    if (college.slug) await cacheService.del(`tenant:college:${college.slug.toLowerCase()}`);
    if (college.code) await cacheService.del(`tenant:college:${college.code.toLowerCase()}`);
    await cacheService.delPattern('cache:platform:*');

    // If status changed to suspended or cancelled, revoke all current active tokens
    if (
      updateData.status &&
      updateData.status !== previousStatus &&
      (updateData.status === COLLEGE_STATUS.SUSPENDED || updateData.status === COLLEGE_STATUS.CANCELLED)
    ) {
      await User.updateMany({ collegeId }, { $inc: { tokenVersion: 1 } });
      await cacheService.delPattern('cache:user:*'); // cached users still carry the old tokenVersion
    }

    // Log update
    await AuditLog.create({
      collegeId: college._id,
      actorId: platformUser._id,
      actorRole: 'super_admin',
      action: 'COLLEGE_UPDATED',
      targetType: 'College',
      targetId: college._id,
      meta: {
        updates: updateData,
        previousStatus,
      },
    });

    return college;
  });
};

const updateCollegePlan = async (collegeId, platformUser, input = {}) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId);
    if (!college) throw new ApiError(404, 'College not found.');

    const intField = (key, min, max) => {
      if (input[key] === undefined || input[key] === null || input[key] === '') return undefined;
      const n = Number(input[key]);
      if (!Number.isInteger(n) || n < min || n > max) {
        throw new ApiError(400, `${key} must be a whole number between ${min} and ${max}.`);
      }
      return n;
    };

    const changes = {};
    const maxStudents = intField('maxStudents', 1, 1000000000);
    const maxTeachers = intField('maxTeachers', 1, 1000000000);
    const judgeRunsPerMonth = intField('judgeRunsPerMonth', 0, 1000000000000);
    if (maxStudents !== undefined) changes.maxStudents = maxStudents;
    if (maxTeachers !== undefined) changes.maxTeachers = maxTeachers;
    if (judgeRunsPerMonth !== undefined) changes.judgeRunsPerMonth = judgeRunsPerMonth;

    if (input.code !== undefined) {
      const code = String(input.code).trim();
      if (code.length < 1 || code.length > 40) throw new ApiError(400, 'Plan name must be 1-40 characters.');
      changes.code = code;
    }
    if (input.price !== undefined && input.price !== null && input.price !== '') {
      const price = Number(input.price);
      if (!Number.isFinite(price) || price < 0) throw new ApiError(400, 'Price must be 0 or more.');
      changes.price = price;
    }
    if (input.currency !== undefined && input.currency !== '') {
      const currency = String(input.currency).trim().toUpperCase();
      if (!/^[A-Z]{3}$/.test(currency)) throw new ApiError(400, 'Currency must be a 3-letter code (e.g. INR).');
      changes.currency = currency;
    }
    if (input.billingCycle !== undefined) {
      if (!['monthly', 'yearly', 'one_time', 'custom'].includes(input.billingCycle)) {
        throw new ApiError(400, 'Invalid billing cycle.');
      }
      changes.billingCycle = input.billingCycle;
    }
    if (input.expiresAt !== undefined && input.expiresAt !== null && input.expiresAt !== '') {
      const d = new Date(input.expiresAt);
      if (Number.isNaN(d.getTime())) throw new ApiError(400, 'Invalid expiry date.');
      changes.expiresAt = d;
    }
    if (Object.keys(changes).length === 0) throw new ApiError(400, 'No valid plan fields supplied.');

    const previous = college.plan.toObject();
    college.plan = { ...previous, ...changes };
    await college.save();

    await cacheService.del(`tenant:college:${college._id}`);
    if (college.slug) await cacheService.del(`tenant:college:${college.slug.toLowerCase()}`);
    if (college.code) await cacheService.del(`tenant:college:${college.code.toLowerCase()}`);

    await AuditLog.create({
      collegeId: college._id,
      actorId: platformUser._id,
      actorRole: 'super_admin',
      action: 'PLAN_UPDATED',
      targetType: 'College',
      targetId: college._id,
      meta: { previous, next: college.plan.toObject() },
    });

    const seats = await getSeatUsage(college._id);
    await notifyRoles(college._id, [ROLES.COLLEGE_ADMIN], {
      type: 'plan.updated',
      title: 'Your subscription plan was updated',
      body: `Plan: ${college.plan.code} · ${college.plan.maxStudents.toLocaleString()} student seats.`,
      link: '/admin',
      meta: { planCode: college.plan.code, maxStudents: college.plan.maxStudents },
    });
    return {
      plan: college.plan,
      seats,
      warning:
        seats.usedSeats > seats.maxStudents
          ? `Seat limit (${seats.maxStudents}) is below current usage (${seats.usedSeats}). Existing students keep access; new enrolments are blocked until usage drops.`
          : null,
    };
  });
};

const impersonateCollege = async (collegeId, platformUser, { reason, ip }) => {
  if (!reason || reason.trim().length < 5) {
    throw new ApiError(400, 'A specific reason (minimum 5 characters) is required for support impersonation.');
  }

  return runAsPlatform(async () => {
    const college = await College.findById(collegeId);
    if (!college) {
      throw new ApiError(404, 'College not found.');
    }

    if (college.status === COLLEGE_STATUS.CANCELLED) {
      throw new ApiError(400, 'Cannot impersonate a cancelled college.');
    }

    // Find college admin user
    let adminUser = await User.findOne({
      collegeId: college._id,
      role: { $in: [ROLES.COLLEGE_ADMIN, ROLES.ADMIN] },
      isActive: { $ne: false },
    });

    // If no admin user exists, find any teacher or create a temporary support actor
    if (!adminUser) {
      adminUser = await User.findOne({
        collegeId: college._id,
        isActive: { $ne: false },
      });
    }

    if (!adminUser) {
      throw new ApiError(400, 'No active user found in this college to impersonate.');
    }

    // Time-boxed 30-minute impersonation token
    const token = signAuthToken(adminUser, process.env.JWT_SECRET, '30m');

    // Record audit log entry in the college's audit trail
    await AuditLog.create({
      collegeId: college._id,
      actorId: platformUser._id,
      actorRole: 'super_admin',
      action: 'SUPPORT_IMPERSONATION',
      targetType: 'College',
      targetId: college._id,
      ip: ip || null,
      meta: {
        impersonatedUserId: adminUser._id,
        impersonatedRole: adminUser.role,
        reason: reason.trim(),
        expiresIn: '30m',
      },
    });

    return {
      message: 'Support impersonation session established.',
      token,
      college: {
        _id: college._id,
        name: college.name,
        slug: college.slug,
        code: college.code,
      },
      impersonatedUser: {
        _id: adminUser._id,
        fullName: adminUser.fullName,
        email: adminUser.email,
        role: adminUser.role,
      },
      supportAuditReason: reason.trim(),
    };
  });
};

const exportCollegeData = async (collegeId, platformUser) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId).lean();
    if (!college) {
      throw new ApiError(404, 'College not found.');
    }

    const [departments, users, questions, assessments, usage] = await Promise.all([
      Department.find({ collegeId }).lean(),
      User.find({ collegeId }).select('-passwordHash').lean(),
      Question.find({ collegeId }).lean(),
      Assessment.find({ collegeId }).lean(),
      UsageCounter.find({ collegeId }).lean(),
    ]);

    await AuditLog.create({
      collegeId: college._id,
      actorId: platformUser._id,
      actorRole: 'super_admin',
      action: 'COLLEGE_DATA_EXPORTED',
      targetType: 'College',
      targetId: college._id,
    });

    return {
      metadata: {
        exportedAt: new Date().toISOString(),
        exportedBy: platformUser.email,
        collegeId: college._id,
        collegeName: college.name,
      },
      college,
      departments,
      users,
      questions,
      assessments,
      usageCounters: usage,
    };
  });
};

const deleteCollege = async (collegeId, platformUser) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId);
    if (!college) {
      throw new ApiError(404, 'College not found.');
    }
    if (college.status === COLLEGE_STATUS.DELETED) {
      throw new ApiError(400, 'College is already in the recycle bin.');
    }

    const now = new Date();
    const retentionDays = 30;
    const expiresAt = new Date(now.getTime() + retentionDays * 24 * 60 * 60 * 1000);

    college.status = COLLEGE_STATUS.DELETED;
    college.deletedAt = now;
    college.deletedExpiresAt = expiresAt;
    college.deletedBy = platformUser._id;
    await college.save();

    // Deactivate and flag all users of this college so no one can log in or access resources
    await User.updateMany(
      { collegeId: college._id },
      {
        $set: { isActive: false, isDeleted: true, deletedAt: now },
        $inc: { tokenVersion: 1 },
      }
    );

    // Deactivate all authorized emails for this college
    await AuthorizedEmail.updateMany(
      { collegeId: college._id },
      { $set: { isActive: false } }
    );

    // Invalidate Redis tenant, user and platform overview caches
    await cacheService.delPattern('cache:user:*');
    await cacheService.del(`tenant:college:${college._id}`);
    if (college.slug) await cacheService.del(`tenant:college:${college.slug.toLowerCase()}`);
    if (college.code) await cacheService.del(`tenant:college:${college.code.toLowerCase()}`);
    await cacheService.delPattern('cache:platform:*');

    // Platform-level audit log
    await AuditLog.create({
      collegeId: college._id,
      actorId: platformUser._id,
      actorRole: 'super_admin',
      action: 'COLLEGE_MOVED_TO_RECYCLE_BIN',
      targetType: 'College',
      targetId: college._id,
      meta: {
        collegeName: college.name,
        retentionDays,
        deletedExpiresAt: expiresAt,
      },
    });

    return {
      college,
      message: `Organization "${college.name}" moved to Recycle Bin. All associated faculty, teachers, HODs, and student accounts have been deactivated. Data will be retained for 30 days before permanent deletion.`,
    };
  });
};

const restoreCollege = async (collegeId, platformUser) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId);
    if (!college) {
      throw new ApiError(404, 'College not found.');
    }
    if (college.status !== COLLEGE_STATUS.DELETED) {
      throw new ApiError(400, 'College is not in the recycle bin.');
    }

    college.status = COLLEGE_STATUS.ACTIVE;
    college.deletedAt = null;
    college.deletedExpiresAt = null;
    college.deletedBy = null;
    await college.save();

    // Reactivate all users
    await User.updateMany(
      { collegeId: college._id },
      { $set: { isActive: true, isDeleted: false, deletedAt: null } }
    );

    // Reactivate authorized emails
    await AuthorizedEmail.updateMany(
      { collegeId: college._id },
      { $set: { isActive: true } }
    );

    // Invalidate Redis caches
    await cacheService.del(`tenant:college:${college._id}`);
    if (college.slug) await cacheService.del(`tenant:college:${college.slug.toLowerCase()}`);
    if (college.code) await cacheService.del(`tenant:college:${college.code.toLowerCase()}`);
    await cacheService.delPattern('cache:platform:*');

    // Audit Log
    await AuditLog.create({
      collegeId: college._id,
      actorId: platformUser._id,
      actorRole: 'super_admin',
      action: 'COLLEGE_RESTORED',
      targetType: 'College',
      targetId: college._id,
      meta: {
        collegeName: college.name,
      },
    });

    return {
      college,
      message: `Organization "${college.name}" and all associated user accounts have been successfully restored.`,
    };
  });
};

const purgeCollegePermanently = async (collegeId, platformUser) => {
  return runAsPlatform(async () => {
    const college = await College.findById(collegeId);
    if (!college) {
      throw new ApiError(404, 'College not found.');
    }

    const cid = college._id;
    const collegeName = college.name;
    await require('../../models/SavedQuestion').deleteMany({ collegeId: cid });

    const [
      delSubmissions,
      delSessions,
      delRegistrations,
      delAssessments,
      delQuestions,
      delBatches,
      delDepartments,
      delAuthEmails,
      delUsage,
      delNotifications,
      delUsers,
      delCollege,
    ] = await Promise.all([
      Submission.deleteMany({ collegeId: cid }),
      AssessmentSession.deleteMany({ collegeId: cid }),
      AssessmentRegistration.deleteMany({ collegeId: cid }),
      Assessment.deleteMany({ collegeId: cid }),
      Question.deleteMany({ collegeId: cid }),
      Batch.deleteMany({ collegeId: cid }),
      Department.deleteMany({ collegeId: cid }),
      AuthorizedEmail.deleteMany({ collegeId: cid }),
      UsageCounter.deleteMany({ collegeId: cid }),
      Notification.deleteMany({ collegeId: cid }),
      User.deleteMany({ collegeId: cid }),
      College.deleteOne({ _id: cid }),
    ]);

    // Invalidate Redis caches
    await cacheService.del(`tenant:college:${cid}`);
    if (college.slug) await cacheService.del(`tenant:college:${college.slug.toLowerCase()}`);
    if (college.code) await cacheService.del(`tenant:college:${college.code.toLowerCase()}`);
    await cacheService.delPattern('cache:platform:*');

    // Platform-level audit log entry
    await AuditLog.create({
      collegeId: null,
      actorId: platformUser._id || null,
      actorRole: 'super_admin',
      action: 'COLLEGE_PERMANENTLY_PURGED',
      targetType: 'College',
      targetId: cid,
      meta: {
        collegeName,
        deletedStats: {
          users: delUsers.deletedCount,
          departments: delDepartments.deletedCount,
          assessments: delAssessments.deletedCount,
          submissions: delSubmissions.deletedCount,
          questions: delQuestions.deletedCount,
          batches: delBatches.deletedCount,
          authEmails: delAuthEmails.deletedCount,
        },
      },
    });

    return {
      success: true,
      collegeId: cid,
      collegeName,
      message: `Organization "${collegeName}" and all related records have been permanently erased.`,
    };
  });
};

const cleanupExpiredRecycleBin = async () => {
  return runAsPlatform(async () => {
    const expiredColleges = await College.find({
      status: COLLEGE_STATUS.DELETED,
      deletedExpiresAt: { $lte: new Date() },
    }).lean();

    for (const college of expiredColleges) {
      try {
        await purgeCollegePermanently(college._id, { _id: college.deletedBy || null, email: 'system-auto-purge' });
      } catch (err) {
        console.error(`Failed to auto-purge expired college ${college._id}:`, err);
      }
    }
  });
};

const listRecycleBin = async (queryParams = {}) => {
  return runAsPlatform(async () => {
    // Check and auto-purge any colleges that expired past 30 days
    await cleanupExpiredRecycleBin();

    const page = Math.max(1, parseInt(queryParams.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(queryParams.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const query = { status: COLLEGE_STATUS.DELETED };
    if (queryParams.search) {
      const regex = { $regex: escapeRegExp(String(queryParams.search)), $options: 'i' };
      query.$or = [{ name: regex }, { slug: regex }, { domain: regex }, { code: regex }];
    }

    const [colleges, total] = await Promise.all([
      College.find(query).sort({ deletedAt: -1 }).skip(skip).limit(limit).lean(),
      College.countDocuments(query),
    ]);

    const enriched = await Promise.all(
      colleges.map(async (college) => {
        const [studentCount, teacherCount, deptCount, assessmentCount] = await Promise.all([
          User.countDocuments({ collegeId: college._id, role: ROLES.STUDENT }),
          User.countDocuments({
            collegeId: college._id,
            role: { $in: [ROLES.TEACHER, ROLES.HOD, ROLES.COLLEGE_ADMIN] },
          }),
          Department.countDocuments({ collegeId: college._id }),
          Assessment.countDocuments({ collegeId: college._id }),
        ]);

        const now = Date.now();
        const expiresAt = college.deletedExpiresAt ? new Date(college.deletedExpiresAt).getTime() : now;
        const daysRemaining = Math.max(0, Math.ceil((expiresAt - now) / (1000 * 60 * 60 * 24)));

        return {
          ...college,
          daysRemaining,
          metrics: {
            studentsCount: studentCount,
            teachersCount: teacherCount,
            departmentsCount: deptCount,
            assessmentsCount: assessmentCount,
          },
        };
      })
    );

    return {
      colleges: enriched,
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
  updateCollegePlan,
  listColleges,
  getCollegeById,
  createCollege,
  updateCollege,
  suspendCollege,
  deleteCollege,
  restoreCollege,
  purgeCollegePermanently,
  listRecycleBin,
  cleanupExpiredRecycleBin,
  getCollegeUsers,
  impersonateCollege,
  exportCollegeData,
};
