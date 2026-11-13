const User = require('../../../../models/User');

const listUsers = async ({ page = 1, limit = 20, search, role, isActive }) => {
  const parsedPage = parseInt(page, 10) || 1;
  const parsedLimit = Math.min(parseInt(limit, 10) || 20, 100);
  const skip = (parsedPage - 1) * parsedLimit;

  const query = {};

  if (role) query.role = role;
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
};

module.exports = {
  listUsers,
};

