const express = require('express');
const router = express.Router();
const validate = require('../../../../shared/middleware/validate');

const {
  createDepartment,
  createDepartmentWithHod,
  createDepartmentsBatch,
  resendHodCredentials,
  listDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/department.controller');

const {
  createDepartmentWithHodValidators,
  createDepartmentsBatchValidators,
  resendHodCredentialsValidators,
} = require('../validators/department.validator');

// Specific provisioning routes MUST be declared before parameter routes like /:id
router.post(
  '/departments/with-hod',
  createDepartmentWithHodValidators,
  validate,
  createDepartmentWithHod
);

router.post(
  '/departments/with-hod/batch',
  createDepartmentsBatchValidators,
  validate,
  createDepartmentsBatch
);

router.post(
  '/departments/:id/resend-hod-credentials',
  resendHodCredentialsValidators,
  validate,
  resendHodCredentials
);

// Standard CRUD
router.post('/departments', createDepartment);
router.get('/departments', listDepartments);
router.get('/departments/:id', getDepartmentById);
router.patch('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);

module.exports = router;
