const platformCollegeService = require('../services/platformCollege.service');
const ApiResponse = require('../../shared/utils/ApiResponse');
const asyncHandler = require('../../shared/utils/asyncHandler');

const getColleges = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.listColleges(req.query);
  return res.status(200).json(new ApiResponse(200, result, 'Colleges retrieved successfully.'));
});

const getCollege = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.getCollegeById(req.params.id);
  return res.status(200).json(new ApiResponse(200, result, 'College details retrieved.'));
});

const createCollege = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.createCollege(req.platformUser, req.body);
  return res.status(201).json(new ApiResponse(201, result, 'College onboarded successfully.'));
});

const updateCollege = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.updateCollege(
    req.params.id,
    req.platformUser,
    req.body
  );
  return res.status(200).json(new ApiResponse(200, result, 'College updated successfully.'));
});

const updatePlan = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.updateCollegePlan(
    req.params.id,
    req.platformUser,
    req.body
  );
  return res.status(200).json(new ApiResponse(200, result, 'College plan updated successfully.'));
});

const getSeats = asyncHandler(async (req, res) => {
  const { getSeatUsage } = require('../../shared/services/usageMeter');
  const result = await getSeatUsage(req.params.id);
  return res.status(200).json(new ApiResponse(200, result, 'Seat usage retrieved.'));
});

const impersonate = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const ip = req.ip || req.connection?.remoteAddress;
  const result = await platformCollegeService.impersonateCollege(
    req.params.id,
    req.platformUser,
    { reason, ip }
  );
  return res.status(200).json(new ApiResponse(200, result, result.message));
});

const suspendCollege = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.suspendCollege(
    req.params.id,
    req.platformUser,
    req.body
  );
  return res.status(200).json(new ApiResponse(200, result, result.message));
});

const getCollegeUsers = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.getCollegeUsers(req.params.id, req.query);
  return res.status(200).json(new ApiResponse(200, result, 'College users retrieved successfully.'));
});

const exportData = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.exportCollegeData(
    req.params.id,
    req.platformUser
  );
  return res.status(200).json(new ApiResponse(200, result, 'College data exported.'));
});

const deleteCollege = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.deleteCollege(
    req.params.id,
    req.platformUser
  );
  return res.status(200).json(new ApiResponse(200, result, result.message));
});

const restoreCollege = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.restoreCollege(
    req.params.id,
    req.platformUser
  );
  return res.status(200).json(new ApiResponse(200, result, result.message));
});

const purgeCollege = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.purgeCollegePermanently(
    req.params.id,
    req.platformUser
  );
  return res.status(200).json(new ApiResponse(200, result, result.message));
});

const getRecycleBin = asyncHandler(async (req, res) => {
  const result = await platformCollegeService.listRecycleBin(req.query);
  return res.status(200).json(new ApiResponse(200, result, 'Recycle bin retrieved successfully.'));
});

const getCollegeRankings = asyncHandler(async (req, res) => {
  const { getCollegeStudentRankings } = require('../../shared/services/rankingService');
  const result = await getCollegeStudentRankings(req.params.id, req.query);
  return res.status(200).json(new ApiResponse(200, result, 'College student rankings retrieved successfully.'));
});

module.exports = {
  getSeats,
  updatePlan,
  getColleges,
  getCollege,
  createCollege,
  updateCollege,
  suspendCollege,
  deleteCollege,
  restoreCollege,
  purgeCollege,
  getRecycleBin,
  getCollegeUsers,
  getCollegeRankings,
  impersonate,
  exportData,
};
