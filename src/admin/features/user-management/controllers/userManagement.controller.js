const userManagementService = require('../services/userManagement.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * GET /api/v1/admin/users
 */
const getUsers = asyncHandler(async (req, res) => {
  const result = await userManagementService.listUsers(req.query);
  return res.status(200).json(
    new ApiResponse(200, result, 'Users retrieved successfully.')
  );
});

/**
 * GET /api/v1/admin/users/:id/analytics
 */
const getUserAnalytics = asyncHandler(async (req, res) => {
  const result = await userManagementService.getUserAnalytics(req.params.id, req.user);
  return res.status(200).json(
    new ApiResponse(200, result, 'User analytics retrieved successfully.')
  );
});

module.exports = {
  getUsers,
  getUserAnalytics,
};

