const platformAnalyticsService = require('../services/platformAnalytics.service');
const ApiResponse = require('../../shared/utils/ApiResponse');
const asyncHandler = require('../../shared/utils/asyncHandler');

const getOverview = asyncHandler(async (req, res) => {
  const result = await platformAnalyticsService.getPlatformOverview();
  return res.status(200).json(new ApiResponse(200, result, 'Platform overview statistics retrieved.'));
});

const getTelemetry = asyncHandler(async (req, res) => {
  const result = await platformAnalyticsService.getPlatformTelemetry();
  return res.status(200).json(new ApiResponse(200, result, 'Platform live telemetry retrieved.'));
});

const getSubmissionsBreakdown = asyncHandler(async (req, res) => {
  const result = await platformAnalyticsService.getSubmissionsBreakdown();
  return res.status(200).json(new ApiResponse(200, result, 'Platform submissions breakdown retrieved.'));
});

const getTenantHealth = asyncHandler(async (req, res) => {
  const result = await platformAnalyticsService.getTenantHealth();
  return res.status(200).json(new ApiResponse(200, result, 'Platform tenant health metrics retrieved.'));
});

const getOnlineUsers = asyncHandler(async (req, res) => {
  const result = await platformAnalyticsService.getOnlineUsersDetails();
  return res.status(200).json(new ApiResponse(200, result, 'Online users retrieved.'));
});

const getUserActivity = asyncHandler(async (req, res) => {
  const result = await platformAnalyticsService.getUserActivityHistory(req.query.date);
  return res.status(200).json(new ApiResponse(200, result, 'User activity history retrieved.'));
});

const getAuditLogs = asyncHandler(async (req, res) => {
  const result = await platformAnalyticsService.getPlatformAuditLogs(req.query);
  return res.status(200).json(new ApiResponse(200, result, 'Audit logs retrieved.'));
});

const getCollegeUsage = asyncHandler(async (req, res) => {
  const result = await platformAnalyticsService.getCollegeUsage(req.params.id, req.query.month);
  return res.status(200).json(new ApiResponse(200, result, 'College usage data retrieved.'));
});

module.exports = {
  getOverview,
  getTelemetry,
  getSubmissionsBreakdown,
  getTenantHealth,
  getOnlineUsers,
  getUserActivity,
  getAuditLogs,
  getCollegeUsage,
};
