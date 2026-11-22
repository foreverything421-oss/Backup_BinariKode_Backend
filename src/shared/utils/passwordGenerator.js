const crypto = require('crypto');

/**
 * Character sets omitting visually ambiguous characters:
 * - O, 0, o (capital O, zero, small o)
 * - I, l, 1, i (capital I, lowercase L, number 1, small i)
 */
const UPPERCASE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghjkmnpqrstuvwxyz';
const NUMBERS = '23456789';
const SYMBOLS = '!@#$%^&*';

const ALL_CHARS = UPPERCASE + LOWERCASE + NUMBERS + SYMBOLS;

/**
 * Generates a cryptographically random, unambiguous 14-character password.
 * Guarantees at least 1 uppercase, 1 lowercase, 1 number, and 1 symbol.
 *
 * @param {number} length - default 14
 * @returns {string} secure password
 */
function generateSecureTempPassword(length = 14) {
  if (length < 8) length = 8;

  // 1. Ensure at least one character from each character class
  const requiredChars = [
    UPPERCASE[crypto.randomInt(0, UPPERCASE.length)],
    LOWERCASE[crypto.randomInt(0, LOWERCASE.length)],
    NUMBERS[crypto.randomInt(0, NUMBERS.length)],
    SYMBOLS[crypto.randomInt(0, SYMBOLS.length)],
  ];

  // 2. Fill the remaining length with random selections from ALL_CHARS
  const remainingCount = length - requiredChars.length;
  const remainingChars = [];
  for (let i = 0; i < remainingCount; i++) {
    remainingChars.push(ALL_CHARS[crypto.randomInt(0, ALL_CHARS.length)]);
  }

  // 3. Combine and shuffle using Fisher-Yates with crypto.randomInt
  const combined = [...requiredChars, ...remainingChars];
  for (let i = combined.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }

  return combined.join('');
}

/**
 * Escapes unsafe HTML characters to prevent XSS in email bodies.
 */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

module.exports = {
  generateSecureTempPassword,
  escapeHtml,
};
