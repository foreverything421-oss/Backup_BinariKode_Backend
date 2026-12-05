const { body, param } = require('express-validator');
const { ROLES } = require('../../../../shared/utils/constants');

const TENANT_ALLOWLIST_ROLES = [
  ROLES.STUDENT,
  ROLES.TEACHER,
  ROLES.HOD,
  ROLES.COLLEGE_ADMIN,
];

const addEmailValidators = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('role')
    .isIn(TENANT_ALLOWLIST_ROLES)
    .withMessage(`Role must be one of: ${TENANT_ALLOWLIST_ROLES.join(', ')}`),
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('rollNumber')
    .optional({ nullable: true })
    .trim(),
  body('departmentId')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Invalid department ID.'),
];

const updateEmailValidators = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format.'),
  body('role')
    .optional()
    .isIn(TENANT_ALLOWLIST_ROLES)
    .withMessage(`Role must be one of: ${TENANT_ALLOWLIST_ROLES.join(', ')}`),
  body('fullName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Full name cannot be empty.'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean.'),
  body('rollNumber')
    .optional({ nullable: true })
    .trim(),
];

module.exports = {
  addEmailValidators,
  updateEmailValidators,
};
