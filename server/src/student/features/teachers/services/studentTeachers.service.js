const User = require('../../../../models/User');
const Question = require('../../../../models/Question');
const Assessment = require('../../../../models/Assessment');
const Submission = require('../../../../models/Submission');
require('../../../../models/Department');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const { buildStudentQuestionFilter } = require('../../../../shared/policies/questionPolicy');

const listTeachersForStudent = async (student, collegeSettings = {}) => {
  const allowCrossDept = collegeSettings.allowCrossDeptPractice !== false;
  const studentDeptId = student.departmentId;
  const cacheKey = `cache:student:teachers:${student?.collegeId || 'plat'}:${studentDeptId || 'all'}:${student?._id}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const teacherFilter = {
      role: { $in: ['teacher', 'hod'] },
      isActive: true,
    };

    // If cross-department practice is disabled, restrict to teachers from student's department
    if (!allowCrossDept && studentDeptId) {
      teacherFilter.$or = [
        { departmentId: studentDeptId },
        { teachingDepartmentIds: studentDeptId },
      ];
    }

    const teachers = await User.find(teacherFilter)
      .select('fullName email rollNumber departmentId')
      .populate('departmentId', 'name code')
      .sort({ fullName: 1 })
      .lean();

    // For each teacher, calculate total questions visible to student and how many student solved
    const baseQuestionFilter = buildStudentQuestionFilter(student, collegeSettings);

    const teacherCards = await Promise.all(
      teachers.map(async (teacher) => {
        const teacherQuestions = await Question.find({
          ...baseQuestionFilter,
          createdBy: teacher._id,
        }).select('_id');

        const questionIds = teacherQuestions.map((q) => q._id);
        const totalQuestions = questionIds.length;

        let solvedQuestions = 0;
        if (totalQuestions > 0) {
          const solvedDocs = await Submission.distinct('questionId', {
            studentId: student._id,
            questionId: { $in: questionIds },
            status: SUBMISSION_STATUS.ACCEPTED,
          });
          solvedQuestions = solvedDocs.length;
        }

        return {
          _id: teacher._id,
          fullName: teacher.fullName,
          email: teacher.email,
          department: teacher.departmentId
            ? {
                _id: teacher.departmentId._id,
                name: teacher.departmentId.name,
                code: teacher.departmentId.code,
              }
            : null,
          stats: {
            totalQuestions,
            solvedQuestions,
            completionPercentage:
              totalQuestions > 0 ? Math.round((solvedQuestions / totalQuestions) * 100) : 0,
          },
        };
      })
    );

    return teacherCards;
  });
};

const getTeacherDetailForStudent = async (teacherId, student, collegeSettings = {}) => {
  const cacheKey = `cache:student:teacher:${teacherId}:${student?._id}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const teacher = await User.findOne({
      _id: teacherId,
      role: { $in: ['teacher', 'hod'] },
      isActive: true,
    })
      .select('fullName email departmentId')
      .populate('departmentId', 'name code')
      .lean();

    if (!teacher) {
      throw new ApiError(404, 'Teacher not found.');
    }

    const baseQuestionFilter = buildStudentQuestionFilter(student, collegeSettings);

    // 1. Fetch questions by this teacher visible to student
    const questions = await Question.find({
      ...baseQuestionFilter,
      createdBy: teacher._id,
    })
      .select('title slug difficulty tags createdAt inputFormat outputFormat starterCode')
      .sort({ createdAt: -1 })
      .lean();

    const questionIds = questions.map((q) => q._id);

    // 2. Fetch student's completion status on these questions
    const userSubmissions = await Submission.aggregate([
      {
        $match: {
          studentId: student._id,
          questionId: { $in: questionIds },
        },
      },
      {
        $group: {
          _id: '$questionId',
          hasAccepted: {
            $max: {
              $cond: [{ $eq: ['$status', SUBMISSION_STATUS.ACCEPTED] }, 1, 0],
            },
          },
          totalAttempts: { $sum: 1 },
        },
      },
    ]);

    const statusMap = {};
    userSubmissions.forEach((sub) => {
      statusMap[sub._id.toString()] = {
        status: sub.hasAccepted === 1 ? 'accepted' : 'attempted',
        attempts: sub.totalAttempts,
      };
    });

    const enrichedQuestions = questions.map((q) => {
      const meta = statusMap[q._id.toString()];
      return {
        ...q,
        userStatus: meta ? meta.status : 'unattempted',
        userAttempts: meta ? meta.attempts : 0,
      };
    });

    // 3. Upcoming assessments created by this teacher that student is eligible for
    const now = new Date();
    const assessments = await Assessment.find({
      teacherId: teacher._id,
      endTime: { $gte: now },
      status: 'published',
    })
      .select('title description startTime endTime durationMinutes proctoringConfig audience registration')
      .sort({ startTime: 1 })
      .lean();

    // Filter eligible assessments
    const eligibleAssessments = assessments.filter((a) => {
      if (!a.audience || a.audience.scope === 'college') return true;
      if (a.audience.scope === 'departments' && student.departmentId) {
        const allowedDepts = (a.audience.departmentIds || []).map((d) => d.toString());
        if (!allowedDepts.includes(student.departmentId.toString())) return false;
      }
      if (a.audience.passingYears && a.audience.passingYears.length > 0) {
        if (!student.passingYear || !a.audience.passingYears.includes(student.passingYear)) {
          return false;
        }
      }
      if (a.audience.sections && a.audience.sections.length > 0) {
        if (!student.section || !a.audience.sections.includes(student.section)) {
          return false;
        }
      }
      return true;
    });

    return {
      teacher: {
        _id: teacher._id,
        fullName: teacher.fullName,
        email: teacher.email,
        department: teacher.departmentId,
      },
      questions: enrichedQuestions,
      assessments: eligibleAssessments,
    };
  });
};

module.exports = {
  listTeachersForStudent,
  getTeacherDetailForStudent,
};
