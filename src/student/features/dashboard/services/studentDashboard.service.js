const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const cacheService = require('../../../../shared/services/cacheService');
const { SUBMISSION_STATUS } = require('../../../../shared/utils/constants');

const getStudentDashboardMetrics = async (userId) => {
  const cacheKey = `cache:student:dash:${userId}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const [totalSubmissions, acceptedSubmissions, recentSubmissions] = await Promise.all([
      Submission.countDocuments({ studentId: userId }),
      Submission.countDocuments({ studentId: userId, status: SUBMISSION_STATUS.ACCEPTED }),
      Submission.find({ studentId: userId })
        .populate('questionId', 'title slug difficulty')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return {
      totalSubmissions,
      acceptedSubmissions,
      accuracyRate: totalSubmissions > 0 ? Math.round((acceptedSubmissions / totalSubmissions) * 100) : 0,
      recentSubmissions,
    };
  });
};

module.exports = {
  getStudentDashboardMetrics,
};
