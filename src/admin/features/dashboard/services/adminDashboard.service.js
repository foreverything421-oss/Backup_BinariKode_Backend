const AuthorizedEmail = require('../../../../models/AuthorizedEmail');
const User = require('../../../../models/User');

const getDashboardStats = async () => {
  const [
    totalAuthorized,
    activeAuthorized,
    totalUsers,
    totalStudents,
    totalTeachers,
  ] = await Promise.all([
    AuthorizedEmail.countDocuments(),
    AuthorizedEmail.countDocuments({ isActive: true }),
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'teacher' }),
  ]);

  return {
    totalAuthorized,
    activeAuthorized,
    totalUsers,
    totalStudents,
    totalTeachers,
  };
};

module.exports = {
  getDashboardStats,
};

