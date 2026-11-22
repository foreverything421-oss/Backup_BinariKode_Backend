const asyncHandler = require('../../../../shared/utils/asyncHandler');
const departmentService = require('../services/department.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');

const createDepartment = asyncHandler(async (req, res) => {
  const { name, code, hodId } = req.body;
  const department = await departmentService.createDepartment({ name, code, hodId });
  res.status(201).json(new ApiResponse(201, department, 'Department created successfully.'));
});

const createDepartmentWithHod = asyncHandler(async (req, res) => {
  const { name, code, hodFullName, hodEmail } = req.body;
  const department = await departmentService.createDepartmentWithHod({
    name,
    code,
    hodFullName,
    hodEmail,
    actorUser: req.user,
    ip: req.ip || req.connection?.remoteAddress,
  });
  res
    .status(201)
    .json(new ApiResponse(201, department, 'Department and HOD provisioned successfully with temporary credentials.'));
});

const createDepartmentsBatch = asyncHandler(async (req, res) => {
  const { departments } = req.body;
  const list = await departmentService.createDepartmentsBatch({
    departments,
    actorUser: req.user,
    ip: req.ip || req.connection?.remoteAddress,
  });
  res.status(201).json(new ApiResponse(201, list, 'All departments and HODs provisioned successfully.'));
});

const resendHodCredentials = asyncHandler(async (req, res) => {
  const result = await departmentService.resendHodCredentials({
    departmentId: req.params.id,
    actorUser: req.user,
    ip: req.ip || req.connection?.remoteAddress,
  });
  res.status(200).json(new ApiResponse(200, result, result.message));
});

const listDepartments = asyncHandler(async (req, res) => {
  const departments = await departmentService.listDepartments(req.query);
  res.status(200).json(new ApiResponse(200, departments, 'Departments fetched successfully.'));
});

const getDepartmentById = asyncHandler(async (req, res) => {
  const department = await departmentService.getDepartmentById(req.params.id);
  res.status(200).json(new ApiResponse(200, department, 'Department details fetched.'));
});

const updateDepartment = asyncHandler(async (req, res) => {
  const department = await departmentService.updateDepartment(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, department, 'Department updated successfully.'));
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const result = await departmentService.deleteDepartment(req.params.id);
  res.status(200).json(new ApiResponse(200, result, result.message));
});

module.exports = {
  createDepartment,
  createDepartmentWithHod,
  createDepartmentsBatch,
  resendHodCredentials,
  listDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
};
