const { body, param } = require('express-validator');

const createDepartmentWithHodValidators = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Department name is required.')
    .isLength({ max: 100 })
    .withMessage('Department name cannot exceed 100 characters.'),
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Department code is required.')
    .isLength({ max: 20 })
    .withMessage('Department code cannot exceed 20 characters.')
    .matches(/^[A-Za-z0-9_-]+$/)
    .withMessage('Department code may only contain letters, numbers, hyphens, and underscores.'),
  body('hodFullName')
    .trim()
    .notEmpty()
    .withMessage('HOD full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('HOD full name must be between 2 and 100 characters.'),
  body('hodEmail')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid HOD email address.')
    .normalizeEmail(),
];

const createDepartmentsBatchValidators = [
  body('departments')
    .isArray({ min: 1, max: 50 })
    .withMessage('Departments must be a non-empty array with at most 50 items.'),
  body('departments.*.name')
    .trim()
    .notEmpty()
    .withMessage('Department name is required for each item.'),
  body('departments.*.code')
    .trim()
    .notEmpty()
    .withMessage('Department code is required for each item.'),
  body('departments.*.hodFullName')
    .trim()
    .notEmpty()
    .withMessage('HOD full name is required for each item.'),
  body('departments.*.hodEmail')
    .trim()
    .isEmail()
    .withMessage('Valid HOD email is required for each item.')
    .normalizeEmail(),
];

const resendHodCredentialsValidators = [
  param('id')
    .isMongoId()
    .withMessage('Invalid department ID.'),
];

module.exports = {
  createDepartmentWithHodValidators,
  createDepartmentsBatchValidators,
  resendHodCredentialsValidators,
};
