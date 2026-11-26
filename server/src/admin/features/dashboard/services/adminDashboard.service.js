const AuthorizedEmail = require('../../../../models/AuthorizedEmail');
const User = require('../../../../models/User');
const cacheService = require('../../../../shared/services/cacheService');

const getDashboardStats = async (collegeId = null) => {
  const cacheKey = `cache:admin:stats:${collegeId || 'global'}`;
  return cacheService.remember(cacheKey, 60, async () => {
    const authQuery = collegeId ? { collegeId } : {};
    const userQuery = collegeId ? { collegeId } : {};

    const [
      totalAuthorized,
      activeAuthorized,
      totalUsers,
      totalStudents,
      totalTeachers,
    ] = await Promise.all([
      AuthorizedEmail.countDocuments(authQuery),
      AuthorizedEmail.countDocuments({ ...authQuery, isActive: true }),
      User.countDocuments(userQuery),
      User.countDocuments({ ...userQuery, role: 'student' }),
      User.countDocuments({ ...userQuery, role: 'teacher' }),
    ]);

    return {
      totalAuthorized,
      activeAuthorized,
      totalUsers,
      totalStudents,
      totalTeachers,
    };
  });
};

module.exports = {
  getDashboardStats,
};

