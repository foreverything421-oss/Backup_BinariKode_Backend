const dashboardService = require('../services/studentDashboard.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * GET /api/v1/student/dashboard/metrics
 */
const getDashboardMetrics = asyncHandler(async (req, res) => {
  const metrics = await dashboardService.getStudentDashboardMetrics(req.user._id);
  return res.status(200).json(
    new ApiResponse(200, metrics, 'Student dashboard metrics retrieved.')
  );
});

module.exports = {
  getDashboardMetrics,
};

