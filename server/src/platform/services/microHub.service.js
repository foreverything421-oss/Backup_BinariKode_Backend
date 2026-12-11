const { randomUUID } = require('node:crypto');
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

const createHub = (actor, { name } = {}) => {
  requireSuper(actor);
  if (typeof name !== 'string' || name.trim().length < 3 || name.length > 150) throw new ApiError(400, 'Hub name must contain 3 to 150 characters.');
  return runAsPlatform(async () => {
    const code = `hub-${randomUUID().slice(0, 12)}`;
    const hub = await College.create({ name: name.trim(), code, slug: code, kind: 'micro_hub', status: 'active',
      plan: { code: 'micro-hub', expiresAt: null }, settings: { allowStudentSelfRegister: false },
    });
    await audit(actor, hub, 'MICRO_HUB_CREATED', hub._id);
    return hub;
  });
};

const listInvitations = (actor, hubId, page = 1) => {
  const currentPage = Number(page);
  if (!Number.isSafeInteger(currentPage) || currentPage < 1 || currentPage > 10000) throw new ApiError(400, 'Invalid page.');
  return runAsPlatform(async () => {
    const hub = await hubById(hubId);
    authorizeRoster(actor, hub);
    const filter = { collegeId: hub._id, ...(actor.role === 'teacher' ? { role: 'student' } : {}) };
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
module.exports = { listHubs, createHub, listInvitations, invite, updateInvitation, authorizeRoster };
