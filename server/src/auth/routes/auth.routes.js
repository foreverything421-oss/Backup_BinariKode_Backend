const express = require('express');
const router = express.Router();

const {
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
} = require('../controllers/auth.controller');

const authenticate = require('../../shared/middleware/authenticate');
const validate = require('../../shared/middleware/validate');
const {
  loginLimiter,
  registerLimiter,
  otpResendLimiter,
  otpVerifyLimiter,
  forgotPasswordLimiter,
  forgotPasswordIpLimiter,
  resetPasswordLimiter,
} = require('../../shared/middleware/rateLimiter');

const {
  registerValidators,
  loginValidators,
  verifyEmailValidators,
  resendVerificationValidators,
  firstTimePasswordValidators,
  forgotPasswordValidators,
  verifyResetOtpValidators,
  resetPasswordValidators,
  otpVerifyValidators,
  updateProfileValidators,
} = require('../validators/auth.validator');

// POST /api/v1/auth/register
router.post('/register', registerLimiter, registerValidators, validate, register);

// POST /api/v1/auth/register-teacher
router.post('/register-teacher', registerLimiter, registerValidators, validate, registerTeacher);

// POST /api/v1/auth/verify-otp (Protected against brute forcing 6-digit OTPs)
router.post('/verify-otp', otpVerifyLimiter, otpVerifyValidators, validate, verifyOtp);

// POST /api/v1/auth/resend-otp (Protected against Brevo 300/day email exhaustion)
router.post('/resend-otp', otpResendLimiter, resendVerificationValidators, validate, resendOtp);

// POST /api/v1/auth/login
router.post('/login', loginLimiter, loginValidators, validate, login);

// POST /api/v1/auth/logout
router.post('/logout', logout);

// GET /api/v1/auth/me (protected)
router.get('/me', authenticate, me);

// PATCH /api/v1/auth/profile (protected)
router.patch('/profile', authenticate, updateProfileValidators, validate, updateProfile);

// POST /api/v1/auth/complete-student-profile (protected)
router.post('/complete-student-profile', authenticate, completeStudentProfile);

// POST /api/v1/auth/verify-email
router.post('/verify-email', otpVerifyLimiter, verifyEmailValidators, validate, verifyEmail);

// POST /api/v1/auth/resend-verification
router.post('/resend-verification', otpResendLimiter, resendVerificationValidators, validate, resendVerification);

// POST /api/v1/auth/first-time-password (and /change-password)
router.post('/first-time-password', authenticate, firstTimePasswordValidators, validate, setFirstTimePassword);
router.post('/change-password', authenticate, firstTimePasswordValidators, validate, setFirstTimePassword);

// Forgot password (public): request OTP → verify OTP → reset
router.post('/forgot-password', forgotPasswordIpLimiter, forgotPasswordLimiter, forgotPasswordValidators, validate, forgotPassword);
router.post('/forgot-password/verify', otpVerifyLimiter, verifyResetOtpValidators, validate, verifyForgotPasswordOtp);
router.post('/reset-password', resetPasswordLimiter, resetPasswordValidators, validate, resetPassword);

module.exports = router;

