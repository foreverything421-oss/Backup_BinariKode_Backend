const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const generateRandomToken = (bytes = 32) => {
  const rawToken = crypto.randomBytes(bytes).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, tokenHash };
};

const signAuthToken = (
  payload,
  secret = process.env.JWT_SECRET,
  expiresIn = process.env.JWT_EXPIRES_IN || '7d'
) => {
  const jwtPayload =
    typeof payload === 'object' && payload !== null && (payload.userId || payload._id)
      ? {
          userId: (payload.userId || payload._id).toString(),
          collegeId: payload.collegeId ? payload.collegeId.toString() : null,
          role: payload.role || null,
          departmentId: payload.departmentId ? payload.departmentId.toString() : null,
          tokenVersion: payload.tokenVersion !== undefined ? payload.tokenVersion : 0,
        }
      : { userId: payload ? payload.toString() : null };

  return jwt.sign(jwtPayload, secret, { expiresIn, jwtid: crypto.randomUUID() });
};

// Redis key marking one specific token as logged out (stored until the token's own expiry)
const revokedTokenKey = (token) => `auth:revoked:${crypto.createHash('sha256').update(token).digest('hex')}`;

const verifyAuthToken = (token, secret = process.env.JWT_SECRET) => {
  return jwt.verify(token, secret, { algorithms: ['HS256'] });
};

module.exports = {
  generateRandomToken,
  signAuthToken,
  revokedTokenKey,
  verifyAuthToken,
};
