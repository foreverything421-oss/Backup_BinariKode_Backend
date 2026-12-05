const mongoose = require('mongoose');
const User = require('../../../../models/User');
require('../../../../models/Department');
const cacheService = require('../../../../shared/services/cacheService');
const { getOnlineUsers } = require('../../../../shared/services/activityTracker');
const { escapeRegExp } = require('../../../../shared/utils/regex');

const listStudents = async (queryParams, actorUser) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 30, 100);
  const skip = (page - 1) * limit;
  const { search, batch, section, onlineStatus } = queryParams;

  const cacheKey = `cache:classroom:roster:${actorUser?.collegeId || 'plat'}:${actorUser?._id || 'anon'}:${JSON.stringify(queryParams)}`;

  return cacheService.remember(cacheKey, 10, async () => {
    const query = { role: 'student', isActive: true };

    // Department-level scoping based on actor role
    if (actorUser?.role === 'hod' && actorUser.departmentId) {
      query.departmentId = actorUser.departmentId;
    } else if (actorUser?.role === 'teacher') {
      const teacherDepts = [
        ...(actorUser.departmentId ? [actorUser.departmentId] : []),
        ...(actorUser.teachingDepartmentIds || []),
      ];
      if (teacherDepts.length > 0) {
        query.departmentId = { $in: teacherDepts };
      }
    } else if (queryParams.departmentId) {
      query.departmentId = queryParams.departmentId;
    }

    if (batch) {
      const yr = parseInt(batch, 10);
      if (!isNaN(yr)) query.passingYear = yr;
    }

    if (section) {
      query.section = section.toUpperCase().trim();
    }

    if (search) {
      const regex = new RegExp(escapeRegExp(String(search)), 'i');
      query.$or = [{ fullName: regex }, { email: regex }, { rollNumber: regex }];
    }

    const onlineRes = await getOnlineUsers({ limit: 500 });
    const onlineMap = new Map((onlineRes?.users || []).map((o) => [String(o.userId), o.lastSeenMs]));
    const onlineIds = Array.from(onlineMap.keys()).filter((id) =>
      mongoose.Types.ObjectId.isValid(id)
    );

    if (onlineStatus === 'online') {
      query._id = { $in: onlineIds };
    } else if (onlineStatus === 'offline' && onlineIds.length > 0) {
      query._id = { $nin: onlineIds };
    }

    const [students, total] = await Promise.all([
      User.find(query)
        .select('fullName email rollNumber passingYear section departmentId createdAt lastLoginAt')
        .populate('departmentId', 'name code')
        .sort({ fullName: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    const enrichedStudents = students.map((s) => {
      const onlineMs = onlineMap.get(String(s._id)) || 0;
      return {
        ...s,
        isOnline: onlineMs > 0,
        onlineLastSeenAt: onlineMs > 0 ? new Date(onlineMs).toISOString() : null,
      };
    });

    return {
      students: enrichedStudents,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  });
};

module.exports = {
  listStudents,
};

