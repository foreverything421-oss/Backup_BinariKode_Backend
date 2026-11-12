const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const AuthorizedEmail = require('../../models/AuthorizedEmail');
const { sendVerificationEmail } = require('../../shared/services/emailService');
const ApiError = require('../../shared/utils/ApiError');

const SKIP_EMAIL = process.env.DEV_SKIP_EMAIL_VERIFY === 'true';

const generateToken = () => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, tokenHash };
};

const signJWT = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const registerUser = async ({ email, password, fullName }) => {
  const normalizedEmail = email.toLowerCase().trim();

  // 1. Check allowlist
  const allowEntry = await AuthorizedEmail.findOne({
    email: normalizedEmail,
    isActive: true,
  });

  if (!allowEntry) {
    throw new ApiError(
      403,
      'Your email is not authorized to register. Contact your administrator.'
    );
  }

  // 2. Check not already registered
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists. Please log in.');
  }

  // 3. Hash password
  const passwordHash = await User.hashPassword(password);

  // 4. Build user object
  const userData = {
    email: normalizedEmail,
    passwordHash,
    role: allowEntry.role,
    fullName: fullName || allowEntry.fullName,
    rollNumber: allowEntry.rollNumber || null,
    isEmailVerified: SKIP_EMAIL,
    isActive: true,
  };

  // 5. Verification token if needed
  if (!SKIP_EMAIL) {
    const { rawToken, tokenHash } = generateToken();
    userData.emailVerificationTokenHash = tokenHash;
    userData.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const user = await User.create(userData);
    await sendVerificationEmail(user, rawToken);
    return { user, rawToken, requiresVerification: true, token: null };
  }

  // Dev mode — immediate active user
  const user = await User.create(userData);
  const token = signJWT(user._id);
  return { user, requiresVerification: false, token };
};

const authenticateUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact the administrator.');
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, 'Please verify your email before logging in.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signJWT(user._id);
  return { user, token };
};

const verifyEmailToken = async (token) => {
  if (!token) throw new ApiError(400, 'Verification token is required.');

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpires: { $gt: Date.now() },
  }).select('+emailVerificationTokenHash +emailVerificationExpires');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired verification token. Request a new one.');
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  const jwtToken = signJWT(user._id);
  return { user, token: jwtToken };
};

const resendVerificationToken = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+emailVerificationTokenHash +emailVerificationExpires'
  );

  if (!user) throw new ApiError(404, 'No account found with this email.');
  if (user.isEmailVerified) throw new ApiError(400, 'This account is already verified.');

  const { rawToken, tokenHash } = generateToken();
  user.emailVerificationTokenHash = tokenHash;
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  await sendVerificationEmail(user, rawToken);
  return true;
};

module.exports = {
  signJWT,
  registerUser,
  authenticateUser,
  verifyEmailToken,
  resendVerificationToken,
};
