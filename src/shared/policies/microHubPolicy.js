const AuthorizedEmail = require('../../models/AuthorizedEmail');
const ApiError = require('../utils/ApiError');

async function assertHubMembership(user, college) {
  if (college?.kind !== 'micro_hub' || user.role === 'super_admin') return;
  if (user.isActive === false || user.isDeleted) throw new ApiError(403, 'Your Micro Hub account is inactive.');
  const invite = await AuthorizedEmail.findOne({ collegeId: college._id, email: user.email, isActive: true, status: { $ne: 'revoked' } });
  const roles = college.ownerId ? ['student', 'teacher', 'college_admin'] : ['student', 'college_admin'];
  if (!invite || invite.role !== user.role || !roles.includes(user.role) ||
      (!invite.provisioned && invite.invitationExpiresAt && new Date(invite.invitationExpiresAt) <= new Date())) {
    throw new ApiError(403, 'Your Micro Hub access is no longer authorized.');
  }
  return invite;
}
const hubMetadata = (user, college) => ({
  hubManagement: college?.kind === 'micro_hub' && Boolean(college.ownerId),
  hubOwner: college?.kind === 'micro_hub' && Boolean(college.ownerId) && String(college.ownerId) === String(user._id),
});
module.exports = { assertHubMembership, hubMetadata };
