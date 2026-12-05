const mongoose = require('mongoose');
const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const AssessmentSession = require('../../../../models/AssessmentSession');
const User = require('../../../../models/User');
const Department = require('../../../../models/Department');
const College = require('../../../../models/College');
const cacheService = require('../../../../shared/services/cacheService');
const { SUBMISSION_STATUS, QUESTION_STATUS } = require('../../../../shared/utils/constants');

// Skill tier definitions matching LeetCode classification
const ADVANCED_TAGS = new Set([
  'dynamic programming',
  'bit manipulation',
  'trie',
  'graph',
  'divide and conquer',
  'segment tree',
  'kadane',
  'knapsack',
  'backtracking',
  'monotonic stack',
  'topological sort',
  'union find',
]);

const INTERMEDIATE_TAGS = new Set([
  'math',
  'hash table',
  'binary search',
  'greedy',
  'stack',
  'queue',
  'tree',
  'binary tree',
  'recursion',
  'prefix sum',
  'sliding window',
  'heap',
  'priority queue',
  'boyer-moore',
]);

const FUNDAMENTAL_TAGS = new Set([
  'array',
  'aarray',
  'string',
  'two pointers',
  'sorting',
  'searching',
  'counting',
  'matrix',
  'basics',
  'fundamentals',
  'simulation',
]);

const formatTagTitle = (tag) => {
  if (!tag) return '';
  const clean = tag.toLowerCase().trim();
  if (clean === 'aarray') return 'Array';
  return clean
    .split(/[\s-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getStudentDashboardMetrics = async (userOrId) => {
  const userId = userOrId._id || userOrId;
  const user = userOrId._id
    ? userOrId
    : await User.findById(userId).select('fullName email rollNumber section passingYear collegeId departmentId role avatar').lean();

  if (!user) return null;

  const cacheKey = `cache:student:dash:v3:${userId}`;

  return cacheService.remember(cacheKey, 30, async () => {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const collegeId = user.collegeId;
    const departmentId = user.departmentId;

    // 1. Fetch catalog stats (total published practice questions visible to college)
    const catalogQuestionQuery = { status: QUESTION_STATUS.PUBLISHED, isAssessmentOnly: { $ne: true } };
    if (collegeId) {
      catalogQuestionQuery.$or = [
        { collegeId },
        { collegeId: null },
        { 'visibility.scope': 'platform' },
      ];
    }

    const [publishedQuestions, practiceSubmissions, assessmentSessions, collegeStudentsCount, deptStudentsCount] =
      await Promise.all([
        Question.find(catalogQuestionQuery).select('_id difficulty tags isAssessmentOnly').lean(),
        Submission.find({ studentId: userObjectId })
          .populate('questionId', 'title slug difficulty tags')
          .sort({ createdAt: -1 })
          .lean(),
        AssessmentSession.find({
          studentId: userObjectId,
          status: { $in: ['submitted', 'timed_out', 'terminated_proctor'] },
        })
          .populate('assessmentId', 'title')
          .sort({ submittedAt: -1, createdAt: -1 })
          .lean(),
        collegeId
          ? User.countDocuments({ collegeId, role: 'student', isActive: { $ne: false } })
          : Promise.resolve(1),
        collegeId && departmentId
          ? User.countDocuments({ collegeId, departmentId, role: 'student', isActive: { $ne: false } })
          : Promise.resolve(1),
      ]);

    // Catalog difficulty counters
    let totalEasy = 0;
    let totalMedium = 0;
    let totalHard = 0;
    publishedQuestions.forEach((q) => {
      if (q.difficulty === 'Easy') totalEasy += 1;
      else if (q.difficulty === 'Medium') totalMedium += 1;
      else if (q.difficulty === 'Hard') totalHard += 1;
    });
    const totalCatalogQuestions = publishedQuestions.length;

    // 2. Identify all solved questions (deduplicated across Practice & Assessments)
    const solvedMap = new Map(); // questionId -> { questionId, title, slug, difficulty, tags, language, source, assessmentTitle, solvedAt }
    const attemptedSet = new Set();
    const activeDatesSet = new Set();
    const languagesCount = { java: 0, cpp: 0, python: 0, c: 0 };
    const allRecentList = [];

    // A) Process Practice Submissions
    for (const sub of practiceSubmissions) {
      if (!sub.questionId) continue;
      const qId = sub.questionId._id.toString();
      attemptedSet.add(qId);

      if (sub.status === SUBMISSION_STATUS.ACCEPTED) {
        // Record active date for streak
        if (sub.createdAt) {
          activeDatesSet.add(new Date(sub.createdAt).toISOString().split('T')[0]);
        }

        const lang = (sub.language || 'java').toLowerCase();
        const normLang = lang.includes('c++') || lang.includes('cpp') ? 'cpp' : lang === 'c' ? 'c' : lang.includes('python') ? 'python' : 'java';

        if (!solvedMap.has(qId)) {
          solvedMap.set(qId, {
            id: qId,
            title: sub.questionId.title,
            slug: sub.questionId.slug,
            difficulty: sub.questionId.difficulty,
            tags: sub.questionId.tags || [],
            language: normLang,
            source: 'practice',
            assessmentTitle: null,
            solvedAt: sub.createdAt,
          });
          languagesCount[normLang] = (languagesCount[normLang] || 0) + 1;
        }

        allRecentList.push({
          id: qId,
          title: sub.questionId.title,
          slug: sub.questionId.slug,
          difficulty: sub.questionId.difficulty,
          tags: sub.questionId.tags || [],
          language: normLang,
          source: 'practice',
          assessmentTitle: null,
          solvedAt: sub.createdAt,
        });
      }
    }

    // B) Process Assessment Submissions
    const assessmentQuestionIdsToFetch = [];
    for (const session of assessmentSessions) {
      const assessmentTitle = session.assessmentId?.title || 'Assessment';
      const sessionDate = session.submittedAt || session.createdAt;
      const sessionSubmissions = session.submissions || [];

      for (const item of sessionSubmissions) {
        if (!item.questionId) continue;
        const qId = item.questionId.toString();
        attemptedSet.add(qId);

        if (item.passedTests > 0 && item.passedTests === item.totalTests) {
          if (sessionDate) {
            activeDatesSet.add(new Date(sessionDate).toISOString().split('T')[0]);
          }
          if (!solvedMap.has(qId)) {
            assessmentQuestionIdsToFetch.push(item.questionId);
          }
        }
      }
    }

    // If any questions were solved in assessment but haven't been populated yet
    if (assessmentQuestionIdsToFetch.length > 0) {
      const fetchedQuestions = await Question.find({
        _id: { $in: assessmentQuestionIdsToFetch },
      })
        .select('title slug difficulty tags')
        .lean();

      const qDetailMap = new Map();
      fetchedQuestions.forEach((q) => qDetailMap.set(q._id.toString(), q));

      for (const session of assessmentSessions) {
        const assessmentTitle = session.assessmentId?.title || 'Assessment';
        const sessionDate = session.submittedAt || session.createdAt;
        const sessionSubmissions = session.submissions || [];

        for (const item of sessionSubmissions) {
          if (!item.questionId) continue;
          const qId = item.questionId.toString();

          if (item.passedTests > 0 && item.passedTests === item.totalTests) {
            const qDetail = qDetailMap.get(qId);
            if (qDetail && !solvedMap.has(qId)) {
              const lang = (item.language || 'java').toLowerCase();
              const normLang = lang.includes('c++') || lang.includes('cpp') ? 'cpp' : lang === 'c' ? 'c' : lang.includes('python') ? 'python' : 'java';

              solvedMap.set(qId, {
                id: qId,
                title: qDetail.title,
                slug: qDetail.slug,
                difficulty: qDetail.difficulty,
                tags: qDetail.tags || [],
                language: normLang,
                source: 'assessment',
                assessmentTitle,
                solvedAt: sessionDate,
              });
              languagesCount[normLang] = (languagesCount[normLang] || 0) + 1;

              allRecentList.push({
                id: qId,
                title: qDetail.title,
                slug: qDetail.slug,
                difficulty: qDetail.difficulty,
                tags: qDetail.tags || [],
                language: normLang,
                source: 'assessment',
                assessmentTitle,
                solvedAt: sessionDate,
              });
            }
          }
        }
      }
    }

    // Deduplicated recent accepted list (sort descending by solvedAt, top 10 unique)
    const seenRecentIds = new Set();
    const recentAccepted = [];
    allRecentList
      .sort((a, b) => new Date(b.solvedAt) - new Date(a.solvedAt))
      .forEach((item) => {
        if (!seenRecentIds.has(item.id)) {
          seenRecentIds.add(item.id);
          recentAccepted.push(item);
        }
      });
    const topRecentAccepted = recentAccepted.slice(0, 10);

    // 3. Difficulty Breakdown of Solved Problems
    let solvedEasy = 0;
    let solvedMedium = 0;
    let solvedHard = 0;
    const tagCountMap = {};

    for (const solvedItem of solvedMap.values()) {
      if (solvedItem.difficulty === 'Easy') solvedEasy += 1;
      else if (solvedItem.difficulty === 'Medium') solvedMedium += 1;
      else if (solvedItem.difficulty === 'Hard') solvedHard += 1;

      // Count skill tags
      if (Array.isArray(solvedItem.tags)) {
        solvedItem.tags.forEach((rawTag) => {
          if (!rawTag) return;
          const clean = rawTag.toLowerCase().trim();
          tagCountMap[clean] = (tagCountMap[clean] || 0) + 1;
        });
      }
    }
    const totalSolved = solvedMap.size;
    const attemptedCount = attemptedSet.size;

    // 4. Categorize Skills (Advanced, Intermediate, Fundamental)
    const skills = {
      advanced: [],
      intermediate: [],
      fundamental: [],
    };

    Object.entries(tagCountMap).forEach(([tag, count]) => {
      const formattedTitle = formatTagTitle(tag);
      if (ADVANCED_TAGS.has(tag)) {
        skills.advanced.push({ tag, title: formattedTitle, count });
      } else if (INTERMEDIATE_TAGS.has(tag)) {
        skills.intermediate.push({ tag, title: formattedTitle, count });
      } else {
        skills.fundamental.push({ tag, title: formattedTitle, count });
      }
    });

    skills.advanced.sort((a, b) => b.count - a.count);
    skills.intermediate.sort((a, b) => b.count - a.count);
    skills.fundamental.sort((a, b) => b.count - a.count);

    // 5. Daily Streak & Active Days Calculation
    const sortedDates = Array.from(activeDatesSet).sort();
    const totalActiveDays = sortedDates.length;

    let currentStreak = 0;
    let maxStreak = 0;

    if (sortedDates.length > 0) {
      // Calculate current streak
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      let checkDate = null;
      if (activeDatesSet.has(todayStr)) {
        checkDate = new Date(todayStr);
      } else if (activeDatesSet.has(yesterdayStr)) {
        checkDate = new Date(yesterdayStr);
      }

      if (checkDate) {
        let cursor = new Date(checkDate);
        while (true) {
          const str = cursor.toISOString().split('T')[0];
          if (activeDatesSet.has(str)) {
            currentStreak += 1;
            cursor = new Date(cursor.getTime() - 86400000);
          } else {
            break;
          }
        }
      }

      // Calculate max streak
      let tempStreak = 0;
      let prevTimestamp = null;
      for (const dStr of sortedDates) {
        const ts = new Date(dStr).getTime();
        if (prevTimestamp === null) {
          tempStreak = 1;
        } else {
          const diffDays = Math.round((ts - prevTimestamp) / 86400000);
          if (diffDays === 1) {
            tempStreak += 1;
          } else {
            tempStreak = 1;
          }
        }
        prevTimestamp = ts;
        if (tempStreak > maxStreak) {
          maxStreak = tempStreak;
        }
      }
    }

    // 6. College & Department Ranking Engine
    let collegeRank = 1;
    let departmentRank = 1;
    let totalCollegeStudents = Math.max(collegeStudentsCount, 1);
    let totalDepartmentStudents = Math.max(deptStudentsCount, 1);

    if (collegeId) {
      // Aggregate unique accepted questions solved by each student in this college
      // Deterministic LeetCode/Codeforces standard ranking:
      // 1. More questions solved = higher rank (solvedCount DESC)
      // 2. Tiebreaker: Earliest completion time (lastSolvedAt ASC)
      // 3. Fallback: _id ASC (eliminates non-deterministic MongoDB sort fluctuations)
      const leaderboard = await Submission.aggregate([
        {
          $match: {
            collegeId: new mongoose.Types.ObjectId(collegeId),
            status: SUBMISSION_STATUS.ACCEPTED,
          },
        },
        {
          $group: {
            _id: { studentId: '$studentId', questionId: '$questionId' },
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
      ]);

      const studentIndex = leaderboard.findIndex(
        (entry) => entry._id.toString() === userId.toString()
      );

      if (studentIndex >= 0) {
        collegeRank = studentIndex + 1;
      } else {
        // Not in leaderboard yet (0 solved)
        collegeRank = leaderboard.length + 1;
      }

      // Department rank
      if (departmentId) {
        const deptStudents = await User.find({
          collegeId,
          departmentId,
          role: 'student',
          isActive: { $ne: false },
        })
          .select('_id')
          .lean();

        const deptStudentIdSet = new Set(deptStudents.map((s) => s._id.toString()));
        const deptLeaderboard = leaderboard.filter((entry) =>
          deptStudentIdSet.has(entry._id.toString())
        );

        const deptIndex = deptLeaderboard.findIndex(
          (entry) => entry._id.toString() === userId.toString()
        );

        if (deptIndex >= 0) {
          departmentRank = deptIndex + 1;
        } else {
          departmentRank = deptLeaderboard.length + 1;
        }
      } else {
        departmentRank = collegeRank;
      }
    }

    const rankPercentile = Math.max(
      1,
      Math.min(100, Math.round((collegeRank / totalCollegeStudents) * 100))
    );

    // 7. Academic Context (Department & College details)
    let departmentName = null;
    let collegeName = null;
    if (departmentId) {
      const dept = await Department.findById(departmentId).select('name code').lean();
      if (dept) departmentName = dept.name;
    }
    if (collegeId) {
      const col = await College.findById(collegeId).select('name').lean();
      if (col) collegeName = col.name;
    }

    return {
      student: {
        id: userId,
        fullName: user.fullName,
        avatar: user.avatar ?? (await User.findById(userId).select('avatar').lean())?.avatar ?? null,
        email: user.email,
        rollNumber: user.rollNumber,
        section: user.section,
        passingYear: user.passingYear,
        departmentName,
        collegeName,
      },
      ranking: {
        collegeRank,
        totalCollegeStudents,
        departmentRank,
        totalDepartmentStudents,
        rankPercentile: `Top ${rankPercentile}%`,
      },
      solved: {
        total: totalSolved,
        easy: solvedEasy,
        medium: solvedMedium,
        hard: solvedHard,
        attempted: attemptedCount,
        catalog: {
          total: totalCatalogQuestions,
          easy: totalEasy,
          medium: totalMedium,
          hard: totalHard,
        },
      },
      streak: {
        currentStreak,
        maxStreak,
        totalActiveDays,
      },
      languages: languagesCount,
      skills,
      recentAccepted: topRecentAccepted,
    };
  });
};

module.exports = {
  getStudentDashboardMetrics,
};
