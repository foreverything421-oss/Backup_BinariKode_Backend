const router = require('express').Router();
const multer = require('multer');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiError = require('../../shared/utils/ApiError');
const ApiResponse = require('../../shared/utils/ApiResponse');
const { bulkImportLimiter, inviteEmailLimiter } = require('../../shared/middleware/rateLimiter');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.mimetype === 'application/vnd.ms-excel' || file.originalname.toLowerCase().endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed.'));
    }
  },
});

router.use(require('../../shared/middleware/authenticate'), require('../../shared/middleware/authorize')('college_admin', 'teacher'));
router.get('/', asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.json(new ApiResponse(200, { _id: req.tenant._id, name: req.tenant.name, code: req.tenant.code, kind: 'micro_hub', ownerManaged: Boolean(req.tenant.ownerId) }));
}));
const service = require('../services/microHub.service');
const { body } = require('express-validator');
const validate = require('../../shared/middleware/validate');
router.get('/dashboard', asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.json(new ApiResponse(200, await service.getDashboard(req.user, req.tenant._id)));
}));
router.get('/invitations', asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.json(new ApiResponse(200, await service.listInvitations(req.user, req.tenant._id, req.query.page, { role: req.query.role, status: req.query.status })));
}));
router.get('/teachers', asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.json(new ApiResponse(200, await service.listTeachers(req.user, req.tenant._id)));
}));
router.post('/invitations', inviteEmailLimiter, body('email').isEmail().normalizeEmail(), validate, asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.status(201).json(new ApiResponse(201, await service.invite(req.user, req.tenant._id, req.body)));
}));
router.post('/invitations/batch', require('../../shared/middleware/rateLimiter').bulkImportLimiter,
  body('emails').isArray({ min: 1, max: 100 }), body('emails.*').isEmail().normalizeEmail(),
  body('role').isIn(['student', 'teacher', 'college_admin']),
  body('requireOtp').optional().custom((value) => typeof value === 'boolean'), validate,
  asyncHandler(async (req, res) => {
    if (req.tenant?.kind !== 'micro_hub' || !req.tenant.ownerId) throw new ApiError(403, 'Owner-managed organisation required.');
    service.authorizeRoster(req.user, req.tenant, req.body.role, req.body.requireOtp === false ? { requireOtp: false } : undefined);
    const inserted = [], errors = [];
    for (const email of [...new Set(req.body.emails)]) {
      try { inserted.push(await service.invite(req.user, req.tenant._id, { email, role: req.body.role, requireOtp: req.body.requireOtp })); }
      catch (error) {
        if (![400, 403, 409].includes(error.statusCode)) throw error;
        errors.push({ email, message: error.message });
      }
    }
    res.json(new ApiResponse(200, { inserted, errors }));
  }));
router.patch('/invitations/:id', asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.json(new ApiResponse(200, await service.updateInvitation(req.user, req.tenant._id, req.params.id, req.body)));
}));
router.delete('/invitations/:id', asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.json(new ApiResponse(200, await service.revokeInvitation(req.user, req.tenant._id, req.params.id)));
}));
router.post('/invitations/:id/resend', inviteEmailLimiter, asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.json(new ApiResponse(200, await service.resendInvitation(req.user, req.tenant._id, req.params.id)));
}));
router.post('/teachers/import', bulkImportLimiter, upload.single('file'), asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  const result = await service.importCsv(req.user, req.tenant._id, 'teacher', req.file?.buffer);
  res.json(new ApiResponse(200, result, `Teacher bulk import completed: ${result.inserted} invitation(s) dispatched.`));
}));
router.post('/students/import', bulkImportLimiter, upload.single('file'), asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  const result = await service.importCsv(req.user, req.tenant._id, 'student', req.file?.buffer);
  res.json(new ApiResponse(200, result, `Student bulk import completed: ${result.inserted} invitation(s) dispatched.`));
}));
router.patch('/students/:id', asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.json(new ApiResponse(200, await service.updateStudent(req.user, req.tenant._id, req.params.id, req.body)));
}));
module.exports = router;
