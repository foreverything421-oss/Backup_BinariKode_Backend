const classroomService = require('../services/classroom.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * GET /api/v1/teacher/students
 */
const getStudents = asyncHandler(async (req, res) => {
  const result = await classroomService.listStudents(req.query, req.user);
  return res.status(200).json(
    new ApiResponse(200, result, 'Students list retrieved.')
  );
});

/**
 * GET /api/v1/teacher/students/rankings
 */
const getStudentRankings = asyncHandler(async (req, res) => {
  const { getCollegeStudentRankings } = require('../../../../shared/services/rankingService');
  const user = req.user || {};
  let departmentIds;

  if (user.role === 'hod' && user.departmentId) {
    departmentIds = [user.departmentId];
  } else if (user.role === 'teacher') {
    const allowed = [
      ...(user.departmentId ? [user.departmentId] : []),
      ...(user.teachingDepartmentIds || []),
    ];
    if (allowed.length > 0) departmentIds = allowed;
  }

  const result = await getCollegeStudentRankings(user.collegeId, {
    ...req.query,
    departmentIds,
  });
  return res.status(200).json(
    new ApiResponse(200, result, 'Student rankings retrieved.')
  );
});

module.exports = {
  getStudents,
  getStudentRankings,
};

