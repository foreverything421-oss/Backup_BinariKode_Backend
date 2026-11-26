const { notify } = require('../../../../shared/services/notificationService');
const Submission = require('../../../../models/Submission');
const Question = require('../../../../models/Question');
const User = require('../../../../models/User');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');

const listQuestionSubmissions = async (questionId, user, queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const { status, reviewStatus, search } = queryParams;

  const question = await Question.findById(questionId);
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  const isOwner = question.createdBy && question.createdBy.toString() === user._id.toString();
  const isElevatedStaff = ['hod', 'college_admin', 'admin'].includes(user.role);
  const isSharedQuestion = !question.createdBy;

  if (!isOwner && !isElevatedStaff && !isSharedQuestion) {
    throw new ApiError(403, 'You do not have permission to view submissions for this question.');
  }

  const cacheKey = `cache:teacher:review:submissions:${questionId}:${page}:${limit}:${status || 'all'}:${reviewStatus || 'all'}:${search || ''}`;

  return cacheService.remember(cacheKey, 30, async () => {
    const query = { questionId };
    if (status) query.status = status;
    if (reviewStatus) query['teacherReview.status'] = reviewStatus;

    let studentIds = null;
    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      const matchedStudents = await User.find({
        role: 'student',
        $or: [
          { fullName: searchRegex },
          { email: searchRegex },
          { rollNumber: searchRegex },
        ],
      }).select('_id');
      studentIds = matchedStudents.map((s) => s._id);
      query.studentId = { $in: studentIds };
    }

    const [submissions, total] = await Promise.all([
      Submission.find(query)
        .populate('studentId', 'fullName email rollNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Submission.countDocuments(query),
    ]);

    return {
      submissions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  });
};

const getSubmissionDetailsForReview = async (id, user) => {
  const cacheKey = `cache:submission:review:${id}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const submission = await Submission.findById(id)
      .populate('questionId', 'title slug difficulty createdBy starterCode testCases')
      .populate('studentId', 'fullName email rollNumber');

    if (!submission) {
      throw new ApiError(404, 'Submission not found.');
    }

    const qOwner = submission.questionId?.createdBy && submission.questionId.createdBy.toString() === user._id.toString();
    const isElevatedStaff = ['hod', 'college_admin', 'admin'].includes(user.role);
    const isSharedQuestion = !submission.questionId?.createdBy;

    if (!qOwner && !isElevatedStaff && !isSharedQuestion) {
      throw new ApiError(403, 'You do not have permission to review this submission.');
    }

    return submission;
  });
};

const submitReview = async (id, user, { feedback, status = 'reviewed' }) => {
  const submission = await Submission.findById(id).populate('questionId', 'createdBy');
  if (!submission) {
    throw new ApiError(404, 'Submission not found.');
  }

  const qOwner = submission.questionId?.createdBy && submission.questionId.createdBy.toString() === user._id.toString();
  const isElevatedStaff = ['hod', 'college_admin', 'admin'].includes(user.role);
  const isSharedQuestion = !submission.questionId?.createdBy;

  if (!qOwner && !isElevatedStaff && !isSharedQuestion) {
    throw new ApiError(403, 'You do not have permission to review this submission.');
  }

  submission.teacherReview = {
    status,
    feedback: feedback ? feedback.trim() : '',
    reviewedBy: user._id,
    reviewedAt: new Date(),
  };

  await submission.save();

  // Invalidate caches
  const qId = submission.questionId?._id || submission.questionId;
  await cacheService.delPattern(`cache:teacher:review:submissions:${qId}:*`);
  await cacheService.del(`cache:submission:review:${id}`);
  await cacheService.delPattern(`cache:question:${qId}:*`);
  await cacheService.delPattern(`cache:submissions:user:${submission.studentId}:*`);
  await cacheService.delPattern(`cache:student:dash:*${submission.studentId}*`);

  notify([submission.studentId], {
    type: 'submission.reviewed',
    title: 'Your submission was reviewed',
    body: feedback ? String(feedback).trim().slice(0, 200) : 'Your teacher reviewed your submission.',
    link: '/student/submissions',
    meta: { submissionId: String(submission._id), questionId: String(submission.questionId?._id || '') },
    dedupeKey: `review:${submission._id}:${submission.teacherReview.reviewedAt.getTime()}`,
  }, { collegeId: submission.collegeId });

  return submission;
};

module.exports = {
  listQuestionSubmissions,
  getSubmissionDetailsForReview,
  submitReview,
};

