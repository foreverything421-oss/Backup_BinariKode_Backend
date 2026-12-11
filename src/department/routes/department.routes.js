const express = require('express');
const multer = require('multer');
const router = express.Router();

const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');
const scopeGuard = require('../../shared/middleware/scopeGuard');
const {
  bulkImportLimiter,
  inviteEmailLimiter,
} = require('../../shared/middleware/rateLimiter');

const {
  getOverview,
  getTeachers,
  getStudents,
  inviteMember,
  importStudents,
  importTeachers,
  inviteTeacher,
  getInvitations,
  revokeInvitation,
  resendInvitation,
  inviteStudent,
  getStudentInvitations,
  revokeStudentInvitation,
  resendStudentInvitation,
  updateStudent,
  getTemplate,
} = require('../controllers/hodDepartment.controller');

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

// All department portal routes require authentication, HOD/CollegeAdmin role, and department scope guard
router.use(authenticate, authorize('hod', 'college_admin'), scopeGuard());
router.use(require('../../shared/middleware/microHubAccess').hubManagementGuard);

router.get('/overview', getOverview);
router.get('/seats', async (req, res, next) => {
  try {
    const { getSeatUsage } = require('../../shared/services/usageMeter');
    const data = await getSeatUsage(req.user.collegeId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// Teacher Faculty Management Routes
router.get('/teachers', getTeachers);
router.post('/teachers/invite', inviteEmailLimiter, inviteTeacher);
router.get('/teachers/invitations', getInvitations);
router.delete('/teachers/invitations/:id', revokeInvitation);
router.post('/teachers/invitations/:id/resend', inviteEmailLimiter, resendInvitation);
router.post('/teachers/import', bulkImportLimiter, upload.single('file'), importTeachers);

// Student Cohort Management Routes
router.get('/students', getStudents);
router.patch('/students/:id', updateStudent);
router.post('/students/invite', inviteEmailLimiter, inviteStudent);
router.get('/students/invitations', getStudentInvitations);
router.delete('/students/invitations/:id', revokeStudentInvitation);
router.post('/students/invitations/:id/resend', inviteEmailLimiter, resendStudentInvitation);
router.post('/students/import', bulkImportLimiter, upload.single('file'), importStudents);

// Downloadable CSV Templates
router.get('/templates/:type', getTemplate);

// Legacy member invite
router.post('/members', inviteMember);

module.exports = router;
