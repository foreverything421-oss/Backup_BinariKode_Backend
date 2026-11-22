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

module.exports = {
  getStudents,
};

