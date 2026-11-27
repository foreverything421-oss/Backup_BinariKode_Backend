const asyncHandler = require('../../shared/utils/asyncHandler');
const hodDepartmentService = require('../services/hodDepartment.service');

const getOverview = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const data = await hodDepartmentService.getDepartmentOverview(departmentId);
  res.status(200).json({
    success: true,
    data,
  });
});

const getTeachers = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const teachers = await hodDepartmentService.listDepartmentTeachers(departmentId);
  res.status(200).json({
    success: true,
    data: teachers,
  });
});

const getStudents = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const data = await hodDepartmentService.listDepartmentStudents(departmentId, req.query);
  res.status(200).json({
    success: true,
    data: data.students,
    pagination: data.pagination,
  });
});

const inviteMember = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const { email, role, fullName, rollNumber, passingYear, section } = req.body;

  const authorized = await hodDepartmentService.inviteDepartmentMember({
    departmentId,
    email,
    role,
    fullName,
    rollNumber,
    passingYear,
    section,
    invitedBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Department member invited successfully.',
    data: authorized,
  });
});

const importStudents = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const collegeId = req.user.collegeId;
  const fileBuffer = req.file?.buffer;

  const result = await hodDepartmentService.importDepartmentStudentsCsv({
    departmentId,
    collegeId,
    fileBuffer,
    invitedBy: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: `Student bulk import completed: ${result.inserted} invitation(s) dispatched.`,
    data: result,
  });
});

const importTeachers = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const collegeId = req.user.collegeId;
  const fileBuffer = req.file?.buffer;

  const result = await hodDepartmentService.importDepartmentTeachersCsv({
    departmentId,
    collegeId,
    fileBuffer,
    invitedBy: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: `Teacher bulk import completed: ${result.inserted} invitation(s) dispatched.`,
    data: result,
  });
});

const inviteStudent = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const collegeId = req.user.collegeId;
  const { email, fullName, rollNumber, passingYear, section } = req.body;

  const invitation = await hodDepartmentService.inviteDepartmentStudent({
    departmentId,
    collegeId,
    email,
    fullName,
    rollNumber,
    passingYear,
    section,
    invitedBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: `Invitation successfully dispatched to student ${email}.`,
    data: invitation,
  });
});

const getStudentInvitations = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const invitations = await hodDepartmentService.listDepartmentStudentInvitations(departmentId);

  res.status(200).json({
    success: true,
    data: invitations,
  });
});

const revokeStudentInvitation = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const { id } = req.params;

  const result = await hodDepartmentService.revokeDepartmentStudentInvitation({
    departmentId,
    invitationId: id,
  });

  res.status(200).json(result);
});

const resendStudentInvitation = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const { id } = req.params;

  const result = await hodDepartmentService.resendDepartmentStudentInvitation({
    departmentId,
    invitationId: id,
    invitedBy: req.user._id,
  });

  res.status(200).json(result);
});

const getTemplate = asyncHandler(async (req, res) => {
  const { type } = req.params;
  if (type === 'teachers') {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="teacher_import_template.csv"');
    return res.status(200).send('email,fullName\nprof.sharma@college.edu,Prof. Sharma\ndr.verma@college.edu,Dr. Verma\n');
  } else if (type === 'students') {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="student_import_template.csv"');
    return res.status(200).send('email\nstudent1@college.edu\nstudent2@college.edu\nstudent3@college.edu\n');
  } else {
    return res.status(400).json({ success: false, message: 'Invalid template type. Use "teachers" or "students".' });
  }
});

const inviteTeacher = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const collegeId = req.user.collegeId;
  const { email } = req.body;

  const invitation = await hodDepartmentService.inviteDepartmentTeacher({
    departmentId,
    collegeId,
    email,
    invitedBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: `Invitation successfully dispatched to ${email}.`,
    data: invitation,
  });
});

const getInvitations = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const invitations = await hodDepartmentService.listDepartmentInvitations(departmentId);

  res.status(200).json({
    success: true,
    data: invitations,
  });
});

const revokeInvitation = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const { id } = req.params;

  const result = await hodDepartmentService.revokeDepartmentInvitation({
    departmentId,
    invitationId: id,
  });

  res.status(200).json(result);
});

const resendInvitation = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const { id } = req.params;

  const result = await hodDepartmentService.resendDepartmentInvitation({
    departmentId,
    invitationId: id,
    invitedBy: req.user._id,
  });

  res.status(200).json(result);
});

const updateStudent = asyncHandler(async (req, res) => {
  const departmentId = req.departmentId || req.user.departmentId;
  const collegeId = req.user.collegeId;
  const { id } = req.params;
  const { fullName, rollNumber, passingYear, section, isActive } = req.body;

  const updated = await hodDepartmentService.updateDepartmentStudent({
    departmentId,
    collegeId,
    studentId: id,
    fullName,
    rollNumber,
    passingYear,
    section,
    isActive,
  });

  res.status(200).json({
    success: true,
    message: 'Student details updated successfully.',
    data: updated,
  });
});

module.exports = {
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
};
