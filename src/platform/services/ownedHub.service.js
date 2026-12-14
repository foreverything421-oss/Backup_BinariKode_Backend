const mongoose = require('mongoose');
const College = require('../../models/College');
const User = require('../../models/User');
const PlatformUser = require('../../models/PlatformUser');
const AuthorizedEmail = require('../../models/AuthorizedEmail');
const AuditLog = require('../../models/AuditLog');
const ApiError = require('../../shared/utils/ApiError');
const { runAsPlatform } = require('../../shared/context/tenantContext');
const { generateSecureTempPassword } = require('../../shared/utils/passwordGenerator');
const { sendOrganizationWelcomeEmail } = require('../../shared/services/emailService');
const cache = require('../../shared/services/cacheService');

async function createOwnedHub(actor, data) {
  if (actor?.role !== 'super_admin') throw new ApiError(403, 'Platform administrator access required.');
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const address = typeof data.adminEmail === 'string' ? data.adminEmail.trim().toLowerCase() : '';
  const slug = typeof data.slug === 'string' ? data.slug.trim().toLowerCase() : '';
  const code = typeof data.code === 'string' ? data.code.trim().toLowerCase() : slug;
  if (name.length < 3 || name.length > 150 || !/^[a-z0-9-]{3,100}$/.test(slug) || !/^[a-z0-9_-]{3,20}$/.test(code) ||
      address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw new ApiError(400, 'Valid organisation name, code, slug and owner email are required.');
  if (data.adminName !== undefined && (typeof data.adminName !== 'string' || data.adminName.trim().length < 2 || data.adminName.length > 150)) throw new ApiError(400, 'Owner name must contain 2 to 150 characters.');
  const password = data.adminPassword || generateSecureTempPassword(14);
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) throw new ApiError(400, 'Owner password must have at least 8 characters, an uppercase letter and a number, and fit within 72 bytes.');
  return runAsPlatform(async () => {
    if (await College.exists({ $or: [{ slug }, { code }] })) throw new ApiError(409, 'Organisation code or slug already exists.');
    if (await User.exists({ email: address }) || await PlatformUser.exists({ email: address }) || await AuthorizedEmail.exists({ email: address })) throw new ApiError(409, 'This owner email already has an account or invitation.');
    const ownerId = new mongoose.Types.ObjectId();
    const collegeId = new mongoose.Types.ObjectId();
    let college, owner;
    try {
      college = await College.create({ _id: collegeId, ownerId, kind: 'micro_hub', questionBankMode: 'shared', name, code, slug,
        timezone: data.timezone || 'Asia/Kolkata', status: data.plan?.code && data.plan.code !== 'trial' ? 'active' : 'trial',
        plan: { ...data.plan, expiresAt: data.plan?.expiresAt || new Date(Date.now() + 30 * 86400000) },
      });
      owner = await User.create({ _id: ownerId, collegeId, email: address, fullName: data.adminName?.trim() || 'Organisation Owner',
        passwordHash: await User.hashPassword(password), role: 'college_admin', isEmailVerified: true,
        isProfileComplete: true, mustChangePassword: true, tempPasswordExpiresAt: new Date(Date.now() + 3 * 86400000),
      });
      await AuthorizedEmail.create({ collegeId, email: address, microHubEmail: address, role: 'college_admin',
        fullName: owner.fullName, requireOtp: false, provisioned: true, status: 'registered', invitedBy: actor._id,
      });
      await AuditLog.create({ collegeId, actorId: actor._id, actorRole: actor.role, action: 'OWNED_MICRO_HUB_ONBOARDED', targetType: 'College', targetId: collegeId, meta: { ownerId } });
    } catch (error) {
      // Compensate only records allocated by this operation; never remove an existing account.
      await AuthorizedEmail.deleteMany({ collegeId });
      await User.deleteOne({ _id: ownerId, collegeId });
      await College.deleteOne({ _id: collegeId, ownerId });
      throw error;
    }
    let brevoDelivery = { mode: 'manual' };
    if (data.sendBrevoEmail !== false) {
      try { brevoDelivery = await sendOrganizationWelcomeEmail({ adminEmail: address, adminName: owner.fullName, collegeName: name, collegeCode: code, password }); }
      catch { brevoDelivery = { mode: 'failed' }; }
    }
    await cache.delPattern('cache:platform:*');
    return { college, admin: owner.toJSON(), departments: [], tempPassword: password, brevoDelivery };
  });
}
module.exports = { createOwnedHub };
