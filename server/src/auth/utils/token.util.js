const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const generateRandomToken = (bytes = 32) => {
  const rawToken = crypto.randomBytes(bytes).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, tokenHash };
};

const signAuthToken = (userId, secret = process.env.JWT_SECRET, expiresIn = process.env.JWT_EXPIRES_IN || '7d') => {
  return jwt.sign({ userId }, secret, { expiresIn });
};

const verifyAuthToken = (token, secret = process.env.JWT_SECRET) => {
  return jwt.verify(token, secret);
};

module.exports = {
  generateRandomToken,
  signAuthToken,
  verifyAuthToken,
};
