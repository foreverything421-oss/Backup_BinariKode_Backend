const jwt = require('jsonwebtoken');

const signPlatformToken = ({ userId, platformUserId, email, role = 'super_admin' }) =>
  jwt.sign(
    {
      userId: String(userId || platformUserId),
      platformUserId: String(platformUserId || userId),
      email,
      role,
      isPlatform: true,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

module.exports = { signPlatformToken };
