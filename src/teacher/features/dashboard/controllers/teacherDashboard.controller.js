const dashboardService = require('../services/teacherDashboard.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * GET /api/v1/teacher/questions/:id/dashboard
 */
const getQuestionDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getQuestionDashboardData(req.params.id, req.user);
  return res.status(200).json(
    new ApiResponse(200, data, 'Question dashboard analytics retrieved.')
  );
});

module.exports = {
  getQuestionDashboard,
};

