const adminDashboardService = require('../services/adminDashboard.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * GET /api/v1/admin/stats
 */
const getStats = asyncHandler(async (req, res) => {
  const collegeId = req.user?.role === 'super_admin' ? null : req.user?.collegeId || req.tenant?._id || null;
  const stats = await adminDashboardService.getDashboardStats(collegeId);
  return res
    .status(200)
    .json(new ApiResponse(200, stats, 'Admin statistics retrieved successfully'));
});

module.exports = {
  getStats,
};

