const express = require('express');
const multer = require('multer');
const router = express.Router();

const {
  importAuthorizedEmails,
  addAuthorizedEmail,
  getAuthorizedEmails,
  updateAuthorizedEmail,
  deleteAuthorizedEmail,
} = require('../controllers/allowlist.controller');

const validate = require('../../../../shared/middleware/validate');
const { bulkImportLimiter } = require('../../../../shared/middleware/rateLimiter');
const {
  addEmailValidators,
  updateEmailValidators,
} = require('../validators/allowlist.validator');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel' ||
      file.originalname.toLowerCase().endsWith('.csv')
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed.'));
    }
  },
});

router.post('/authorized-emails/import', bulkImportLimiter, upload.single('file'), importAuthorizedEmails);
router.post('/authorized-emails', addEmailValidators, validate, addAuthorizedEmail);
router.get('/authorized-emails', getAuthorizedEmails);
router.patch('/authorized-emails/:id', updateEmailValidators, validate, updateAuthorizedEmail);
router.delete('/authorized-emails/:id', deleteAuthorizedEmail);

module.exports = router;

