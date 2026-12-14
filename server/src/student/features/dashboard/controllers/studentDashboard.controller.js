const dashboardService = require('../services/studentDashboard.service');
const insightsService = require('../services/studentInsights.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * GET /api/v1/student/dashboard/metrics
 */
const getDashboardMetrics = asyncHandler(async (req, res) => {
  const metrics = await dashboardService.getStudentDashboardMetrics(req.user);
  return res.status(200).json(
    new ApiResponse(200, metrics, 'Student dashboard metrics retrieved.')
  );
});

/** GET /api/v1/student/dashboard/insights — the caller's own data only (scoped by req.user). */
const getDashboardInsights = asyncHandler(async (req, res) => {
  const insights = await insightsService.getStudentInsights(req.user);
  return res.status(200).json(new ApiResponse(200, insights, 'Student dashboard insights retrieved.'));
});

module.exports = {
  getDashboardMetrics,
  getDashboardInsights,
};

