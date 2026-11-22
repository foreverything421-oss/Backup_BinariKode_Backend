const User = require('../../../../models/User');
require('../../../../models/College');
require('../../../../models/Department');
const cacheService = require('../../../../shared/services/cacheService');

const listUsers = async ({ page = 1, limit = 20, search, role, departmentId, isActive, collegeId }) => {
  const parsedPage = parseInt(page, 10) || 1;
  const parsedLimit = Math.min(parseInt(limit, 10) || 20, 100);
  const skip = (parsedPage - 1) * parsedLimit;

  const cacheKey = `cache:admin:users:${collegeId || 'all'}:${parsedPage}:${parsedLimit}:${role || 'all'}:${departmentId || 'all'}:${isActive !== undefined ? isActive : 'all'}:${search || ''}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const query = {};

    if (collegeId) query.collegeId = collegeId;
    if (role) query.role = role;
    if (departmentId) query.departmentId = departmentId;
    if (isActive !== undefined && isActive !== '') query.isActive = isActive === 'true';

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { email: searchRegex },
        { fullName: searchRegex },
        { rollNumber: searchRegex },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .populate('departmentId', 'name code')
        .populate('collegeId', 'name code slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsedLimit),
      User.countDocuments(query),
    ]);

    return {
      users,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        totalPages: Math.ceil(total / parsedLimit) || 1,
      },
    };
  });
};

module.exports = {
  listUsers,
};

