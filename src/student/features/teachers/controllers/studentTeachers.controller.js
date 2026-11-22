const asyncHandler = require('../../../../shared/utils/asyncHandler');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const studentTeachersService = require('../services/studentTeachers.service');

const getTeachers = asyncHandler(async (req, res) => {
  const teachers = await studentTeachersService.listTeachersForStudent(
    req.user,
    req.tenant?.settings || {}
  );
  return res.status(200).json(
    new ApiResponse(200, teachers, 'Visible teachers retrieved successfully.')
  );
});

const getTeacherDetail = asyncHandler(async (req, res) => {
  const data = await studentTeachersService.getTeacherDetailForStudent(
    req.params.id,
    req.user,
    req.tenant?.settings || {}
  );
  return res.status(200).json(
    new ApiResponse(200, data, 'Teacher profile and questions retrieved.')
  );
});

module.exports = {
  getTeachers,
  getTeacherDetail,
};
