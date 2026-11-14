const User = require('../../../../models/User');

const listStudents = async (queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 30, 100);
  const skip = (page - 1) * limit;
  const { search } = queryParams;

  const query = { role: 'student', isActive: true };

  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ fullName: regex }, { email: regex }, { rollNumber: regex }];
  }

  const [students, total] = await Promise.all([
    User.find(query)
      .select('fullName email rollNumber createdAt lastLoginAt')
      .sort({ fullName: 1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(query),
  ]);

  return {
    students,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

module.exports = {
  listStudents,
};

