/**
 * Form validation utilities and error response parser.
 */

export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p) => p && p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p) => /[0-9]/.test(p) },
];

export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const parseErrorMessage = (err, fallback = 'An unexpected error occurred.') => {
  return (
    err?.response?.data?.message ||
    err?.message ||
    fallback
  );
};
