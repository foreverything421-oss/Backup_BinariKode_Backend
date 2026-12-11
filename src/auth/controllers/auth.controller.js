const authService = require('../services/auth.service');
const ApiResponse = require('../../shared/utils/ApiResponse');
const asyncHandler = require('../../shared/utils/asyncHandler');
const jwt = require('jsonwebtoken');
const cacheService = require('../../shared/services/cacheService');
const { revokedTokenKey } = require('../utils/token.util');

const setAuthCookie = (res, token) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('token', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

/**
 * POST /auth/register
 */
const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  if (!result.user || typeof result.user.toJSON !== 'function') {
    if (result.token) setAuthCookie(res, result.token);
    return res.status(201).json(new ApiResponse(201, result, result.message));
  }

  if (result.requiresVerification) {
    return res.status(201).json(
      new ApiResponse(201, { email: result.user.email }, 'Account created. Check your email to verify.')
    );
  }

  setAuthCookie(res, result.token);
  return res.status(201).json(
    new ApiResponse(201, result.user.toJSON(), 'Account created successfully.')
  );
});

/**
 * POST /auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.authenticateUser(req.body);
  setAuthCookie(res, token);
  const userData = typeof user.toJSON === 'function' ? user.toJSON() : user;
  return res.status(200).json(new ApiResponse(200, { ...userData, token }, 'Logged in successfully.'));
});

/**
 * POST /auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  // Make the token itself unusable (not just the cookie) for the rest of its lifetime
  const bearer = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null;
  for (const token of new Set([req.cookies?.token, req.cookies?.platformToken, bearer].filter(Boolean))) {
    const ttl = (jwt.decode(token)?.exp || 0) - Math.floor(Date.now() / 1000);
    if (ttl > 0) await cacheService.set(revokedTokenKey(token), 1, ttl);
  }

  const isProd = process.env.NODE_ENV === 'production';
  const cookieOpts = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
  res.clearCookie('token', cookieOpts);
  res.clearCookie('platformToken', cookieOpts);
  return res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

/**
 * GET /auth/me
 */
const me = asyncHandler(async (req, res) => {
  let userObj = typeof req.user.toJSON === 'function' ? req.user.toJSON() : { ...req.user };
  if (req.user.collegeId) {
    const User = require('../../models/User');
    userObj.avatar = (await User.findById(req.user._id).select('avatar').lean())?.avatar || null;
  }
  if (req.user.collegeId && !userObj.collegeCode) {
    // Own key: sharing `tenant:college:<id>` let this partial document replace the full tenant record
    const college = req.tenant || await cacheService.remember(
      `tenant:college:brief:${req.user.collegeId}`,
      3600,
      async () => {
        const College = require('../../models/College');
        return College.findById(req.user.collegeId).select('code slug name status kind ownerId').lean();
      }
    );
    if (college) {
      Object.assign(userObj, require('../../shared/policies/microHubPolicy').hubMetadata(req.user, college));
      userObj.tenantKind = college.kind || 'college';
      userObj.collegeCode = college.code;
      userObj.collegeSlug = college.slug;
      userObj.collegeName = college.name;
    }
  }
  if (req.tenant?.kind === 'micro_hub') { Object.assign(userObj, require('../../shared/policies/microHubPolicy').hubMetadata(req.user, req.tenant)); userObj.tenantKind = 'micro_hub'; userObj.collegeCode = req.tenant.code; }
  return res.status(200).json(new ApiResponse(200, userObj, 'Profile fetched.'));
});

/**
 * POST /auth/verify-email
 */
const verifyEmail = asyncHandler(async (req, res) => {
  const { user, token } = await authService.verifyEmailToken(req.body.token);
  setAuthCookie(res, token);
  return res.status(200).json(new ApiResponse(200, user.toJSON(), 'Email verified successfully.'));
});

/**
 * POST /auth/resend-verification
 */
const resendVerification = asyncHandler(async (req, res) => {
  await authService.resendVerificationToken(req.body.email);
  return res.status(200).json(
    new ApiResponse(200, null, 'Verification email sent. Check your inbox.')
  );
});

/**
 * POST /auth/first-time-password
 */
const setFirstTimePassword = asyncHandler(async (req, res) => {
  const { newPassword, currentPassword } = req.body;
  const { user, token } = await authService.setFirstTimePassword({
    userId: req.user._id,
    newPassword,
    currentPassword,
  });
  setAuthCookie(res, token);
  const userData = typeof user.toJSON === 'function' ? user.toJSON() : user;
  return res.status(200).json(
    new ApiResponse(200, { ...userData, token }, 'Password updated successfully. You now have full access.')
  );
});

/**
 * POST /auth/register-teacher
 */
const registerTeacher = asyncHandler(async (req, res) => {
  const result = await authService.registerTeacher(req.body, req.tenant?._id);
  if (result.token) setAuthCookie(res, result.token);
  return res.status(201).json(new ApiResponse(201, result, result.message));
});

/**
 * POST /auth/verify-otp
 */
const verifyOtp = asyncHandler(async (req, res) => {
  const result = await authService.verifyOtp(req.body);
  setAuthCookie(res, result.token);
  return res.status(200).json(new ApiResponse(200, { user: result.user, token: result.token }, result.message));
});

/**
 * POST /auth/resend-otp
 */
const resendOtp = asyncHandler(async (req, res) => {
  const result = await authService.resendOtp(req.body);
  return res.status(200).json(new ApiResponse(200, null, result.message));
});

/**
 * POST /auth/complete-student-profile
 */
const completeStudentProfile = asyncHandler(async (req, res) => {
  const { rollNumber, passingYear, section } = req.body;
  const user = await authService.completeStudentProfile({
    userId: req.user._id,
    rollNumber,
    passingYear,
    section,
  });
  let userObj = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  return res.status(200).json(new ApiResponse(200, userObj, 'Academic profile configured successfully.'));
});

/**
 * POST /auth/forgot-password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body);
  return res.status(200).json(new ApiResponse(200, result, result?.message || 'A 6-digit verification code has been sent to your email.'));
});

/**
 * POST /auth/forgot-password/verify
 */
const verifyForgotPasswordOtp = asyncHandler(async (req, res) => {
  const result = await authService.verifyPasswordResetOtp(req.body);
  return res.status(200).json(new ApiResponse(200, result, 'Code verified.'));
});

/**
 * POST /auth/reset-password — revokes all sessions; user must log in again
 */
const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('token', { httpOnly: true, secure: isProd, sameSite: isProd ? 'none' : 'lax', path: '/' });
  return res.status(200).json(new ApiResponse(200, null, 'Password reset successfully. Please sign in with your new password.'));
});

/**
 * PATCH /auth/profile
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, avatar } = req.body;
  const user = await authService.updateUserProfile({
    userId: req.user._id,
    fullName,
    avatar,
  });
  return res.status(200).json(new ApiResponse(200, user, 'Profile updated successfully.'));
});

module.exports = {
  updateProfile,
  forgotPassword,
  verifyForgotPasswordOtp,
  resetPassword,
  register,
  registerTeacher,
  verifyOtp,
  resendOtp,
  completeStudentProfile,
  login,
  logout,
  me,
  verifyEmail,
  resendVerification,
  setFirstTimePassword,
};
