const mongoose = require('mongoose');
const { IDENTITY_ALIAS_COMPATIBILITY } = require('../policies/practiceAccess');
const User = require('../../models/User');
const Department = require('../../models/Department');
const Submission = require('../../models/Submission');
const cacheService = require('./cacheService');
const { runAsPlatform } = require('../context/tenantContext');
const { SUBMISSION_STATUS } = require('../utils/constants');
const { sharedBankEnabled } = require('./questionResolver');
const LegacyQuestionAlias = require('../../models/LegacyQuestionAlias');

/**
 * Computes deterministic college-wide and department-wide student rankings
 * matching studentDashboard.service.js (solvedCount DESC, lastSolvedAt ASC, _id ASC).
 * Cached 30s per collegeId so filtering by department/search/page is instant.
 */
const buildCollegeRankingsSnapshot = async (collegeId) => {
  const collegeObjectId = new mongoose.Types.ObjectId(collegeId);
  const cacheKey = `cache:college:${collegeObjectId}:rankings:${sharedBankEnabled() ? 'shared-v2' : 'v1'}`;

  return cacheService.remember(cacheKey, 30, async () => {
    return runAsPlatform(async () => {
      const [leaderboard, students, departments] = await Promise.all([
        Submission.aggregate([
          {
            $match: {
              collegeId: collegeObjectId,
              status: SUBMISSION_STATUS.ACCEPTED,
            },
          },
          {
            ...(sharedBankEnabled() ? { $lookup: {
              from: LegacyQuestionAlias.collection.name, localField: 'questionId', foreignField: 'legacyQuestionId',
              pipeline: [{ $match: { collegeId: collegeObjectId, verifiedAt: { $ne: null },
                compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } } }], as: 'alias',
            } } : { $set: { alias: [] } }),
          },
          { $set: { canonicalQuestionKey: { $ifNull: [
            '$questionRef.masterQuestionId', { $ifNull: [{ $first: '$alias.masterQuestionId' }, { $toString: '$questionId' }] },
          ] } } },
          {
            $group: {
              _id: { studentId: '$studentId', questionId: '$canonicalQuestionKey' },
              firstAcceptedAt: { $min: '$createdAt' },
            },
          },
          {
            $group: {
              _id: '$_id.studentId',
              solvedCount: { $sum: 1 },
              lastSolvedAt: { $max: '$firstAcceptedAt' },
            },
          },
          {
            $sort: {
              solvedCount: -1,
              lastSolvedAt: 1,
              _id: 1,
            },
          },
        ]),
        User.find({ collegeId: collegeObjectId, role: 'student', isActive: { $ne: false } })
          .select('fullName email rollNumber departmentId passingYear section')
          .lean(),
        Department.find({ collegeId: collegeObjectId }).select('name code').lean(),
      ]);

      const deptMap = new Map(departments.map((d) => [String(d._id), d]));
      const studentMap = new Map(students.map((s) => [String(s._id), s]));

      const rankedList = [];
      const deptRankedCount = new Map();
      const rankedStudentIds = new Set();

      // 1. Assign collegeRank and departmentRank to all active students with >= 1 solved
      let collegeRankCounter = 0;
      for (const entry of leaderboard) {
        const uid = String(entry._id);
        const s = studentMap.get(uid);
        if (!s) continue;

        collegeRankCounter += 1;
        rankedStudentIds.add(uid);

        const deptKey = s.departmentId ? String(s.departmentId) : 'unassigned';
        const dRank = (deptRankedCount.get(deptKey) || 0) + 1;
        deptRankedCount.set(deptKey, dRank);

        const dept = s.departmentId ? deptMap.get(deptKey) : null;
        rankedList.push({
          _id: s._id,
          fullName: s.fullName,
          email: s.email,
          rollNumber: s.rollNumber || null,
          departmentId: s.departmentId ? String(s.departmentId) : null,
          departmentName: dept ? dept.name : 'Unassigned',
          departmentCode: dept ? dept.code : null,
          passingYear: s.passingYear || null,
          section: s.section || null,
          collegeRank: collegeRankCounter,
          departmentRank: dRank,
          solvedCount: entry.solvedCount,
          lastSolvedAt: entry.lastSolvedAt,
        });
      }

      // 2. Append 0-solved active students tied at rankedCount + 1
      const zeroCollegeRank = collegeRankCounter + 1;
      const unrankedStudents = students
        .filter((s) => !rankedStudentIds.has(String(s._id)))
        .sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));

      for (const s of unrankedStudents) {
        const deptKey = s.departmentId ? String(s.departmentId) : 'unassigned';
        const dept = s.departmentId ? deptMap.get(deptKey) : null;
        const zeroDeptRank = (deptRankedCount.get(deptKey) || 0) + 1;

        rankedList.push({
          _id: s._id,
          fullName: s.fullName,
          email: s.email,
          rollNumber: s.rollNumber || null,
          departmentId: s.departmentId ? String(s.departmentId) : null,
          departmentName: dept ? dept.name : 'Unassigned',
          departmentCode: dept ? dept.code : null,
          passingYear: s.passingYear || null,
          section: s.section || null,
          collegeRank: zeroCollegeRank,
          departmentRank: zeroDeptRank,
          solvedCount: 0,
          lastSolvedAt: null,
        });
      }

      // 3. Build Department Summary Leaderboard
      const deptStatsMap = new Map();
      for (const d of departments) {
        deptStatsMap.set(String(d._id), {
          _id: String(d._id),
          name: d.name,
          code: d.code,
          studentCount: 0,
          activeSolvers: 0,
          totalSolved: 0,
          topStudent: null,
        });
      }

      for (const row of rankedList) {
        if (!row.departmentId) continue;
        const stat = deptStatsMap.get(row.departmentId);
        if (!stat) continue;
        stat.studentCount += 1;
        if (row.solvedCount > 0) {
          stat.activeSolvers += 1;
          stat.totalSolved += row.solvedCount;
        }
        if (!stat.topStudent && row.solvedCount > 0) {
          stat.topStudent = {
            fullName: row.fullName,
            rollNumber: row.rollNumber,
            solvedCount: row.solvedCount,
            collegeRank: row.collegeRank,
          };
        }
      }

      const departmentLeaderboard = Array.from(deptStatsMap.values())
        .sort(
          (a, b) =>
            b.totalSolved - a.totalSolved ||
            b.activeSolvers - a.activeSolvers ||
            b.studentCount - a.studentCount ||
            a.name.localeCompare(b.name)
        )
        .map((d, idx) => ({
          ...d,
          deptLeaderboardRank: idx + 1,
        }));

      return {
        totalCollegeStudents: students.length,
        rankedCount: collegeRankCounter,
        departments: departmentLeaderboard,
        students: rankedList,
      };
    });
  });
};

const getCollegeStudentRankings = async (
  collegeId,
  { departmentId, departmentIds, search, page = 1, limit = 30 } = {}
) => {
  if (!collegeId || !mongoose.Types.ObjectId.isValid(collegeId)) {
    return {
      totalCollegeStudents: 0,
      rankedCount: 0,
      departments: [],
      students: [],
      pagination: { page: 1, limit: 30, total: 0, totalPages: 1 },
    };
  }

  const snapshot = await buildCollegeRankingsSnapshot(collegeId);

  let filtered = snapshot.students;
  let visibleDepartments = snapshot.departments;

  if (Array.isArray(departmentIds) && departmentIds.length > 0) {
    const allowed = new Set(departmentIds.map(String));
    filtered = filtered.filter((s) => s.departmentId && allowed.has(s.departmentId));
    visibleDepartments = visibleDepartments.filter((d) => allowed.has(d._id));
  }

  if (departmentId && departmentId !== 'all') {
    const targetDept = String(departmentId);
    filtered = filtered.filter((s) => s.departmentId === targetDept);
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (s) =>
        (s.fullName && s.fullName.toLowerCase().includes(q)) ||
        (s.email && s.email.toLowerCase().includes(q)) ||
        (s.rollNumber && s.rollNumber.toLowerCase().includes(q))
    );
  }

  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 30));
  const total = filtered.length;
  const skip = (parsedPage - 1) * parsedLimit;
  const paginatedStudents = filtered.slice(skip, skip + parsedLimit);

  return {
    totalCollegeStudents: snapshot.totalCollegeStudents,
    rankedCount: snapshot.rankedCount,
    departments: visibleDepartments,
    students: paginatedStudents,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.ceil(total / parsedLimit) || 1,
    },
  };
};

module.exports = {
  buildCollegeRankingsSnapshot,
  getCollegeStudentRankings,
};
