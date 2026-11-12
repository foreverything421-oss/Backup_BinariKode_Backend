const authService = require('../services/auth.service');
const ApiResponse = require('../../shared/utils/ApiResponse');
const asyncHandler = require('../../shared/utils/asyncHandler');

const setAuthCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

/**
 * POST /auth/register
 */
const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);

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
  return res.status(200).json(new ApiResponse(200, user.toJSON(), 'Logged in successfully.'));
});

/**
 * POST /auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  });
  return res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

/**
 * GET /auth/me
 */
const me = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, req.user, 'Profile fetched.'));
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

module.exports = { register, login, logout, me, verifyEmail, resendVerification };
