const AuthorizedEmail = require('../../models/AuthorizedEmail');
const ApiError = require('../utils/ApiError');

async function assertHubMembership(user, college) {
  if (college?.kind !== 'micro_hub' || user.role === 'super_admin') return;
  if (user.isActive === false || user.isDeleted) throw new ApiError(403, 'Your Micro Hub account is inactive.');
  const invite = await AuthorizedEmail.findOne({ collegeId: college._id, email: user.email, isActive: true, status: { $ne: 'revoked' } });
  if (!invite || invite.role !== user.role || !['student', 'college_admin'].includes(user.role) ||
      (!invite.provisioned && invite.invitationExpiresAt && new Date(invite.invitationExpiresAt) <= new Date())) {
    throw new ApiError(403, 'Your Micro Hub access is no longer authorized.');
  }
  return invite;
}
module.exports = { assertHubMembership };
