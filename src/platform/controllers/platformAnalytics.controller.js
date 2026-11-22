const platformAnalyticsService = require('../services/platformAnalytics.service');
const ApiResponse = require('../../shared/utils/ApiResponse');
const asyncHandler = require('../../shared/utils/asyncHandler');

const getOverview = asyncHandler(async (req, res) => {
  const result = await platformAnalyticsService.getPlatformOverview();
  return res.status(200).json(new ApiResponse(200, result, 'Platform overview statistics retrieved.'));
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
  getAuditLogs,
  getCollegeUsage,
};
