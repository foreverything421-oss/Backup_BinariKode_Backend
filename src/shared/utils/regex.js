/**
 * Escapes all RegExp metacharacters in a user-provided search string
 * and caps length to prevent ReDoS or invalid RegExp crashes.
 */
const escapeRegExp = (str, maxLength = 100) => {
  if (!str || typeof str !== 'string') return '';
  return str.trim().slice(0, maxLength).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

module.exports = {
  escapeRegExp,
};
