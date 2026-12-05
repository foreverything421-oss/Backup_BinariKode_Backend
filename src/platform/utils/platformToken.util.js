const jwt = require('jsonwebtoken');

const signPlatformToken = ({ userId, platformUserId, email, role = 'super_admin', tokenVersion = 0 }) =>
  jwt.sign(
    {
      userId: String(userId || platformUserId),
      platformUserId: String(platformUserId || userId),
      email,
      role,
      tokenVersion,
      isPlatform: true,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d', jwtid: require('crypto').randomUUID() }
  );

module.exports = { signPlatformToken };
