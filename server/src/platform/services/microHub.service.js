const mongoose = require('mongoose');
const College = require('../../models/College');
const AuthorizedEmail = require('../../models/AuthorizedEmail');
const User = require('../../models/User');
const PlatformUser = require('../../models/PlatformUser');
const AuditLog = require('../../models/AuditLog');
const ApiError = require('../../shared/utils/ApiError');
const { runAsPlatform } = require('../../shared/context/tenantContext');
const cache = require('../../shared/services/cacheService');

const requireSuper = (actor) => {
  if (actor?.role !== 'super_admin') throw new ApiError(403, 'Only super admins manage Micro Hub onboarding.');
};
const authorizeRoster = (actor, hub, role, changes) => {
  if (!hub.ownerId) { requireSuper(actor); if (role === 'teacher') throw new ApiError(403, 'Teachers require an owner-managed organisation.'); return; }
  if (actor?.role === 'super_admin') return;
  if (String(actor?.collegeId) !== String(hub._id) || !['college_admin', 'teacher'].includes(actor?.role)) throw new ApiError(403, 'Organisation staff access required.');
  const owner = String(hub.ownerId) === String(actor._id);
  if (role && ((actor.role === 'teacher' && role !== 'student') || (role === 'college_admin' && !owner))) throw new ApiError(403, 'You cannot manage this staff role.');
  if (changes?.requireOtp !== undefined && !owner) throw new ApiError(403, 'Only the owner can change verification policy.');
};
const hubById = async (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) throw new ApiError(400, 'Invalid hub ID.');
  const hub = await College.findOne({ _id: id, kind: 'micro_hub', status: { $nin: ['deleted', 'cancelled'] } });
  if (!hub) throw new ApiError(404, 'Micro Hub not found.');
  return hub;
};
const audit = (actor, hub, action, targetId, meta = {}) => AuditLog.create({
  actorId: actor._id, actorRole: actor.role, collegeId: hub._id, action,
  targetType: 'MicroHub', targetId, meta,
});

const listHubs = (actor) => {
  requireSuper(actor);
  return runAsPlatform(() => College.find({ kind: 'micro_hub', status: { $nin: ['deleted', 'cancelled'] } })
    .select('name code slug kind status ownerId createdAt').sort({ createdAt: -1 }).limit(100).lean());
};

const listInvitations = (actor, hubId, page = 1, { role, status } = {}) => {
  const currentPage = Number(page);
  if (!Number.isSafeInteger(currentPage) || currentPage < 1 || currentPage > 10000) throw new ApiError(400, 'Invalid page.');
  return runAsPlatform(async () => {
    const hub = await hubById(hubId);
    authorizeRoster(actor, hub);
    const filter = {
      collegeId: hub._id,
      ...(actor.role === 'teacher' ? { role: 'student' } : role && ['student', 'teacher', 'college_admin'].includes(role) ? { role } : {}),
      ...(status === 'invited' ? { status: 'invited', provisioned: false, isActive: true } : {}),
    };
    const [items, total] = await Promise.all([
      AuthorizedEmail.find(filter).select('email role requireOtp isActive status provisioned invitationExpiresAt createdAt')
        .sort({ createdAt: -1, _id: -1 }).skip((currentPage - 1) * 50).limit(50).lean(),
      AuthorizedEmail.countDocuments(filter),
    ]);
    const owner = hub.ownerId ? await User.findById(hub.ownerId).select('email').lean() : null;
    return { hub: { _id: hub._id, name: hub.name, code: hub.code }, items: items.map((entry) => ({ ...entry, isOwner: entry.email === owner?.email })), total, page: currentPage, totalPages: Math.max(1, Math.ceil(total / 50)) };
  });
};

const invite = (actor, hubId, { email, role, requireOtp = true } = {}) => {
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new ApiError(400, 'Enter a valid email.');
  if (!['student', 'college_admin', 'teacher'].includes(role) || typeof requireOtp !== 'boolean') throw new ApiError(400, 'Choose a valid member role and OTP policy.');
  const normalized = email.trim().toLowerCase();
  return runAsPlatform(async () => {
    const hub = await hubById(hubId);
    authorizeRoster(actor, hub, role, requireOtp === false ? { requireOtp } : undefined);
    if (hub.status !== 'active' && hub.status !== 'trial') throw new ApiError(403, 'This hub is not active.');
    const existing = await User.exists({ email: normalized }) || await PlatformUser.exists({ email: normalized }) || await AuthorizedEmail.exists({ email: normalized });
    if (existing) throw new ApiError(409, 'This email already has an account or invitation. Manage its existing invitation instead.');
    if (hub.ownerId && role === 'student') await require('../../shared/services/usageMeter').checkStudentBatchQuota(hub._id, 1);
    const entry = await AuthorizedEmail.create({ collegeId: hub._id, email: normalized, microHubEmail: normalized, role, requireOtp, invitedBy: actor._id });
    await audit(actor, hub, 'MICRO_HUB_EMAIL_INVITED', entry._id, { email: normalized, role, requireOtp });
    return { _id: entry._id, email: entry.email, role: entry.role, requireOtp: entry.requireOtp };
  });
};

const updateInvitation = (actor, hubId, invitationId, changes = {}) => {
  if (!mongoose.isObjectIdOrHexString(invitationId)) throw new ApiError(400, 'Invalid invitation ID.');
  const keys = Object.keys(changes);
  if (!keys.length || keys.some((key) => !['isActive', 'requireOtp'].includes(key) || typeof changes[key] !== 'boolean')) throw new ApiError(400, 'Only activation and OTP policy can be changed.');
  return runAsPlatform(async () => {
    const hub = await hubById(hubId);
    const entry = await AuthorizedEmail.findOne({ _id: invitationId, collegeId: hub._id });
    if (!entry) throw new ApiError(404, 'Invitation not found in this hub.');
    authorizeRoster(actor, hub, entry.role, changes);
    if (hub.ownerId && actor.role !== 'super_admin' && await User.exists({ _id: hub.ownerId, email: entry.email, collegeId: hub._id })) throw new ApiError(403, 'Owner access cannot be changed from the roster.');
    if (changes.requireOtp !== undefined) entry.requireOtp = changes.requireOtp;
    if (changes.isActive !== undefined) {
      entry.isActive = changes.isActive;
      entry.status = changes.isActive ? (entry.provisioned ? 'registered' : 'invited') : 'revoked';
      if (changes.isActive) entry.invitationExpiresAt = new Date(Date.now() + 7 * 86400000);
    }
    await entry.save();
    if (changes.isActive !== undefined) {
      await User.updateOne({ email: entry.email, collegeId: hub._id, isDeleted: { $ne: true } }, { $set: { isActive: changes.isActive }, $inc: { tokenVersion: 1 } });
    }
    await cache.delPattern('cache:student:assessments:*');
    await audit(actor, hub, 'MICRO_HUB_INVITATION_UPDATED', entry._id, changes);
    return { _id: entry._id, isActive: entry.isActive, requireOtp: entry.requireOtp, status: entry.status };
  });
};

const listTeachers = (actor, hubId) => runAsPlatform(async () => {
  const hub = await hubById(hubId);
  authorizeRoster(actor, hub, 'teacher');
  return User.find({
    collegeId: hub._id,
    role: { $in: ['teacher', 'college_admin', 'admin'] },
    isActive: true,
    isDeleted: { $ne: true },
  })
    .select('fullName email role rollNumber createdAt lastLoginAt')
    .sort({ fullName: 1 })
    .lean();
});

const revokeInvitation = (actor, hubId, invitationId) => {
  if (!mongoose.isObjectIdOrHexString(invitationId)) throw new ApiError(400, 'Invalid invitation ID.');
  return runAsPlatform(async () => {
    const hub = await hubById(hubId);
    const entry = await AuthorizedEmail.findOne({ _id: invitationId, collegeId: hub._id });
    if (!entry) throw new ApiError(404, 'Invitation not found.');
    authorizeRoster(actor, hub, entry.role);
    if (entry.provisioned) throw new ApiError(400, 'Cannot revoke an invitation that has already been registered.');
    entry.status = 'revoked';
    entry.isActive = false;
    await entry.save();
    await audit(actor, hub, 'MICRO_HUB_INVITATION_REVOKED', entry._id, { email: entry.email, role: entry.role });
    return { success: true, message: 'Invitation revoked.' };
  });
};

const resendInvitation = (actor, hubId, invitationId) => {
  if (!mongoose.isObjectIdOrHexString(invitationId)) throw new ApiError(400, 'Invalid invitation ID.');
  return runAsPlatform(async () => {
    const hub = await hubById(hubId);
    const entry = await AuthorizedEmail.findOne({ _id: invitationId, collegeId: hub._id, provisioned: false });
    if (!entry) throw new ApiError(404, 'Pending invitation not found.');
    authorizeRoster(actor, hub, entry.role);
    if (entry.invitationSentAt) {
      const elapsed = Date.now() - new Date(entry.invitationSentAt).getTime();
      if (elapsed < 60000) {
        throw new ApiError(429, `Please wait ${Math.ceil((60000 - elapsed) / 1000)}s before resending the invitation.`);
      }
    }
    entry.status = 'invited';
    entry.isActive = true;
    entry.invitationSentAt = new Date();
    entry.invitationExpiresAt = new Date(Date.now() + 7 * 86400000);
    await entry.save();
    await audit(actor, hub, 'MICRO_HUB_INVITATION_RESENT', entry._id, { email: entry.email, role: entry.role });
    return { success: true, message: `Invitation refreshed for ${entry.email}.` };
  });
};

const importCsv = async (actor, hubId, role, fileBuffer) => {
  if (!fileBuffer) throw new ApiError(400, 'CSV file is required.');
  if (!['teacher', 'student'].includes(role)) throw new ApiError(400, 'Invalid import role.');
  const hub = await runAsPlatform(() => hubById(hubId));
  authorizeRoster(actor, hub, role);
  const { parseHodCsv } = require('../../shared/services/csvParser');
  const { validRows, errors: parseErrors } = parseHodCsv(fileBuffer, role);
  let inserted = 0;
  let skipped = 0;
  const errors = [...parseErrors];
  for (const row of validRows) {
    try {
      await invite(actor, hub._id, { email: row.email, role, requireOtp: true });
      inserted += 1;
    } catch (err) {
      if (err.statusCode === 409) {
        skipped += 1;
      } else {
        errors.push({ email: row.email, reason: err.message });
      }
    }
  }
  return { inserted, skipped, errors, totalRows: validRows.length + parseErrors.length };
};

const updateStudent = (actor, hubId, studentId, changes = {}) => {
  if (!mongoose.isObjectIdOrHexString(studentId)) throw new ApiError(400, 'Invalid student ID.');
  return runAsPlatform(async () => {
    const hub = await hubById(hubId);
    authorizeRoster(actor, hub, 'student');
    if (!['college_admin', 'admin', 'super_admin'].includes(actor?.role)) {
      throw new ApiError(403, 'Only organisation administrators can edit student records.');
    }
    const student = await User.findOne({ _id: studentId, collegeId: hub._id, role: 'student', isDeleted: { $ne: true } });
    if (!student) throw new ApiError(404, 'Student not found in this organisation.');
    const { fullName, rollNumber, passingYear, section, isActive } = changes;
    if (fullName !== undefined) {
      const cleanName = String(fullName).trim();
      if (cleanName.length < 2) throw new ApiError(400, 'Full name must be at least 2 characters.');
      student.fullName = cleanName;
    }
    if (rollNumber !== undefined) student.rollNumber = rollNumber === null ? null : (String(rollNumber).trim() || null);
    if (passingYear !== undefined) {
      if (passingYear === null || passingYear === '') {
        student.passingYear = null;
      } else {
        const yr = Number(passingYear);
        if (isNaN(yr) || yr < 2000 || yr > 2100) throw new ApiError(400, 'Invalid batch / passing year.');
        student.passingYear = yr;
      }
    }
    if (section !== undefined) student.section = section === null ? null : (String(section).trim().toUpperCase() || null);
    if (isActive !== undefined) student.isActive = Boolean(isActive);
    await student.save();
    await AuthorizedEmail.updateOne(
      { collegeId: student.collegeId, email: student.email },
      { $set: { fullName: student.fullName, rollNumber: student.rollNumber, passingYear: student.passingYear, section: student.section, ...(isActive !== undefined ? { isActive: student.isActive } : {}) } }
    );
    await cache.del(`cache:user:${student._id}`);
    await cache.delPattern('cache:classroom:roster:*');
    await cache.delPattern(`cache:student:dash:*:${student._id}*`);
    return student.toSafeObject ? student.toSafeObject() : student;
  });
};

const getDashboard = (actor, hubId) => runAsPlatform(async () => {
  const hub = await hubById(hubId);
  authorizeRoster(actor, hub, 'teacher');
  const { getSeatUsage } = require('../../shared/services/usageMeter');
  const [
    seats,
    totalAuthorized,
    activeAuthorized,
    totalUsers,
    totalTeachers,
    totalStudents,
    recentEntries,
  ] = await Promise.all([
    getSeatUsage(hub._id).catch(() => null),
    AuthorizedEmail.countDocuments({ collegeId: hub._id }),
    AuthorizedEmail.countDocuments({ collegeId: hub._id, isActive: true }),
    User.countDocuments({ collegeId: hub._id, isDeleted: { $ne: true } }),
    User.countDocuments({ collegeId: hub._id, role: { $in: ['teacher', 'college_admin', 'admin'] }, isDeleted: { $ne: true } }),
    User.countDocuments({ collegeId: hub._id, role: 'student', isDeleted: { $ne: true } }),
    AuthorizedEmail.find({ collegeId: hub._id })
      .select('email fullName role isActive status provisioned createdAt')
      .sort({ createdAt: -1, _id: -1 })
      .limit(5)
      .lean(),
  ]);
  const emails = recentEntries.map((e) => e.email);
  const matchedUsers = emails.length
    ? await User.find({ collegeId: hub._id, email: { $in: emails }, isDeleted: { $ne: true } }).select('email fullName').lean()
    : [];
  const nameByEmail = new Map(matchedUsers.map((u) => [u.email, u.fullName]));
  const recentEmails = recentEntries.map((e) => ({
    ...e,
    fullName: e.fullName || nameByEmail.get(e.email) || e.email.split('@')[0],
  }));
  return {
    hub: { _id: hub._id, name: hub.name, code: hub.code },
    seats,
    stats: { totalAuthorized, activeAuthorized, totalUsers, totalTeachers, totalStudents },
    recentEmails,
  };
});

module.exports = { listHubs, listInvitations, invite, updateInvitation, authorizeRoster, listTeachers, revokeInvitation, resendInvitation, importCsv, updateStudent, getDashboard };
