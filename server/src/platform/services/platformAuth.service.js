const jwt = require('jsonwebtoken');
const PlatformUser = require('../../models/PlatformUser');
const ApiError = require('../../shared/utils/ApiError');
const { runAsPlatform } = require('../../shared/context/tenantContext');

const signPlatformToken = (platformUser) => {
  return jwt.sign(
    {
      platformUserId: platformUser._id,
      email: platformUser.email,
      role: 'super_admin',
      tokenVersion: platformUser.tokenVersion || 0,
      isPlatform: true,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h', jwtid: require('crypto').randomUUID() }
  );
};

const loginSuperAdmin = async (email, password) => {
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  return runAsPlatform(async () => {
    const user = await PlatformUser.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      throw new ApiError(401, 'Invalid credentials.');
    }

    if (!user.isActive) {
      throw new ApiError(403, 'Account is deactivated. Contact platform owner.');
    }

    if (user.lockUntil && user.lockUntil > Date.now()) {
      throw new ApiError(429, 'Account is temporarily locked due to failed login attempts. Try again in 15 minutes.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      // Same rule as college users: 5 consecutive failures lock the account for 15 minutes
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= 5) user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();
      throw new ApiError(401, 'Invalid credentials.');
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLoginAt = new Date();
    await user.save();

    const token = signPlatformToken(user);

    return {
      token,
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        lastLoginAt: user.lastLoginAt,
      },
    };
  });
};

const getProfile = async (platformUserId) => {
  return runAsPlatform(async () => {
    const user = await PlatformUser.findById(platformUserId);
    if (!user) {
      throw new ApiError(404, 'Platform user not found.');
    }
    return user;
  });
};

const createSuperAdmin = async (creator, { email, password, fullName }) => {
  if (!email || !password || !fullName) {
    throw new ApiError(400, 'Email, password, and full name are required.');
  }

  return runAsPlatform(async () => {
    const existing = await PlatformUser.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new ApiError(409, 'A platform administrator with this email already exists.');
    }

    const passwordHash = await PlatformUser.hashPassword(password);
    const newAdmin = await PlatformUser.create({
      email: email.toLowerCase(),
      passwordHash,
      fullName,
      role: 'super_admin',
    });

    return newAdmin;
  });
};

module.exports = {
  loginSuperAdmin,
  getProfile,
  createSuperAdmin,
  signPlatformToken,
};
