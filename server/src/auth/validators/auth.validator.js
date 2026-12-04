const { body } = require('express-validator');

const registerValidators = [
  body('email')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter.')
    .matches(/[0-9]/).withMessage('Password must contain at least one number.'),
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2 }).withMessage('Full name must be at least 2 characters.'),
];

const loginValidators = [
  body('email')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required.'),
];

const verifyEmailValidators = [
  body('token').isString().withMessage('Invalid verification token.').notEmpty().withMessage('Verification token is required.'),
];

const otpVerifyValidators = [
  body('email').isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
  body('otp').isString().matches(/^\d{6}$/).withMessage('Please enter a valid 6-digit code.'),
];

const updateProfileValidators = [
  body('fullName').optional().isString().trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters.'),
  body('avatar').optional({ nullable: true }).isString().withMessage('Invalid avatar format.'),
];

const resendVerificationValidators = [
  body('email').isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
];

const firstTimePasswordValidators = [
  body('newPassword')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter.')
    .matches(/[0-9]/).withMessage('Password must contain at least one number.'),
  body('confirmPassword')
    .notEmpty().withMessage('Please confirm your new password.')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Confirm password does not match new password.');
      }
      return true;
    }),
];

const forgotPasswordValidators = [
  body('email').isEmail().withMessage('Please enter a valid email address.'),
];

const verifyResetOtpValidators = [
  body('email').isEmail().withMessage('Please enter a valid email address.'),
  body('otp').isString().matches(/^\d{6}$/).withMessage('Please enter a valid 6-digit code.'),
];

const resetPasswordValidators = [
  body('resetToken').isString().notEmpty().withMessage('Reset session is missing. Please start again.'),
  ...firstTimePasswordValidators,
];

module.exports = {
  forgotPasswordValidators,
  verifyResetOtpValidators,
  resetPasswordValidators,
  otpVerifyValidators,
  updateProfileValidators,
  registerValidators,
  loginValidators,
  verifyEmailValidators,
  resendVerificationValidators,
  firstTimePasswordValidators,
};
