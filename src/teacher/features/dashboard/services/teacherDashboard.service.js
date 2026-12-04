const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const User = require('../../../../models/User');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');

const getQuestionDashboardData = async (questionId, user) => {
  const question = await Question.findById(questionId);

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  // Multi-tenant check: question must belong to user's college (or platform)
  if (
    question.collegeId &&
    user.collegeId &&
    question.collegeId.toString() !== user.collegeId.toString() &&
    user.role !== 'admin'
  ) {
    throw new ApiError(403, 'You do not have permission to view questions from another college.');
  }

  // Permission logic: Question author, college admins, HOD (own dept / shared), or shared practice questions
  const isOwner = question.createdBy && question.createdBy.toString() === user._id.toString();
  const isAdmin = ['college_admin', 'admin', 'super_admin'].includes(user.role);
  const isHodForDept =
    user.role === 'hod' &&
    (!user.departmentId || !question.departmentId || question.departmentId.toString() === user.departmentId.toString());
  const isSharedQuestion = !question.createdBy;

  if (!isOwner && !isAdmin && !isHodForDept && !isSharedQuestion) {
    throw new ApiError(403, 'You do not have permission to view this question dashboard.');
  }

  const cacheKey = `cache:question:${questionId}:${user.collegeId || 'plat'}:dashboard`;
  return cacheService.remember(cacheKey, 30, async () => {
    const allStudents = await User.find({ role: 'student', isActive: true })
      .select('fullName email rollNumber createdAt')
      .sort({ fullName: 1 });

    const allSubmissions = await Submission.find({ questionId })
      .populate('studentId', 'fullName email rollNumber')
      .sort({ createdAt: -1 });

    const studentMap = {};
    allSubmissions.forEach((sub) => {
      if (!sub.studentId) return;
      const sId = sub.studentId._id.toString();
      if (!studentMap[sId]) {
        studentMap[sId] = {
          student: sub.studentId,
          submissionsCount: 1,
          latestSubmissionId: sub._id,
          latestStatus: sub.status,
          evaluation: sub.evaluation,
          reviewStatus: sub.teacherReview?.status || 'pending',
          teacherFeedback: sub.teacherReview?.feedback || null,
          lastSubmittedAt: sub.createdAt,
        };
      } else {
        studentMap[sId].submissionsCount += 1;
        if (sub.status === 'accepted' && studentMap[sId].latestStatus !== 'accepted') {
          studentMap[sId].hasEverAccepted = true;
        }
      }
    });

    const submittedStudents = [];
    const pendingStudents = [];

    allStudents.forEach((student) => {
      const sId = student._id.toString();
      if (studentMap[sId]) {
        submittedStudents.push(studentMap[sId]);
      } else {
        pendingStudents.push({
          _id: student._id,
          fullName: student.fullName,
          email: student.email,
          rollNumber: student.rollNumber,
          registeredAt: student.createdAt,
        });
      }
    });

    const totalStudents = allStudents.length;
    const submittedCount = submittedStudents.length;
    const pendingCount = pendingStudents.length;
    const acceptedCount = submittedStudents.filter(
      (s) => s.latestStatus === 'accepted' || s.hasEverAccepted
    ).length;

    const reviewedCount = submittedStudents.filter(
      (s) => s.reviewStatus === 'reviewed'
    ).length;

    return {
      question: {
        _id: question._id,
        title: question.title,
        slug: question.slug,
        difficulty: question.difficulty,
        status: question.status,
        totalTestCases: Array.isArray(question.testCases) ? question.testCases.length : 0,
        createdAt: question.createdAt,
      },
      metrics: {
        totalStudents,
        submittedCount,
        pendingCount,
        acceptedCount,
        reviewedCount,
        pendingReviewCount: submittedCount - reviewedCount,
        submissionRate: totalStudents > 0 ? Math.round((submittedCount / totalStudents) * 100) : 0,
        acceptanceRate: submittedCount > 0 ? Math.round((acceptedCount / submittedCount) * 100) : 0,
      },
      submittedStudents,
      pendingStudents,
    };
  });
};

module.exports = {
  getQuestionDashboardData,
};

