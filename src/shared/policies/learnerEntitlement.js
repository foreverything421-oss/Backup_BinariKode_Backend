/** Question access and structured progression are independent decisions. */
function canAccessPublicBank(principal) {
  return Boolean(principal?._id && principal.isActive !== false &&
    (principal.role === 'student' || principal.accountType === 'independent' || principal.role === 'super_admin'));
}

// featureEnabled: result of featureFlags.isEnabledFor('personalized_learning', principal); defaults to the legacy env flag.
function canAccessStructuredLearning(principal, institutionEntitlement = false, featureEnabled = process.env.ENABLE_PERSONALIZED_LEARNING === 'true') {
  if (!canAccessPublicBank(principal) || !featureEnabled) return false;
  if (principal.accountType === 'independent') return principal.subscriptionTier === 'premium' &&
    (!principal.subscriptionExpiresAt || new Date(principal.subscriptionExpiresAt) > new Date());
  return principal.role === 'student' && Boolean(principal.collegeId && institutionEntitlement);
}
module.exports = { canAccessPublicBank, canAccessStructuredLearning };
