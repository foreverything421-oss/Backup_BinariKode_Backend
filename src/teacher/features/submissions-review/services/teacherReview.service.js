const { notify } = require('../../../../shared/services/notificationService');
const { IDENTITY_ALIAS_COMPATIBILITY } = require('../../../../shared/policies/practiceAccess');
const Submission = require('../../../../models/Submission');
const Question = require('../../../../models/Question');
const MasterQuestion = require('../../../../models/MasterQuestion');
const LegacyQuestionAlias = require('../../../../models/LegacyQuestionAlias');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const { sharedBankEnabled, isGlobalPublic } = require('../../../../shared/services/questionResolver');
const User = require('../../../../models/User');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { escapeRegExp } = require('../../../../shared/utils/regex');

const canAccessQuestionReview = (question, user) => {
  if (!user) return false;
  if (!question || !question.createdBy) return true; // Shared question
  const ownerId = question.createdBy?._id ? question.createdBy._id.toString() : question.createdBy.toString();
  const isOwner = ownerId === user._id.toString();
  if (isOwner) return true;
  if (['college_admin', 'admin', 'super_admin'].includes(user.role)) return true;
  if (user.role === 'hod') {
    if (!user.departmentId || !question.departmentId) return true;
    return question.departmentId.toString() === user.departmentId.toString();
  }
  return false;
};

const listQuestionSubmissions = async (questionId, user, queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const { status, reviewStatus, search } = queryParams;

  let question = null;
  let questionMatch = { questionId };
  if (sharedBankEnabled() && (String(questionId).startsWith('mq_') || /^[a-f0-9]{24}$/i.test(String(questionId)))) {
    const master = await runAsPlatform(() => MasterQuestion.findOne(String(questionId).startsWith('mq_')
      ? { masterQuestionId: questionId } : { _id: questionId }).lean());
    if (isGlobalPublic(master)) {
      question = master;
      const aliases = await runAsPlatform(() => LegacyQuestionAlias.find({ collegeId: user.collegeId,
        masterQuestionId: master.masterQuestionId, verifiedAt: { $ne: null },
        compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } }).select('legacyQuestionId').lean());
      questionMatch = { $or: [{ 'questionRef.masterQuestionId': master.masterQuestionId },
        { questionId: { $in: aliases.map(a => a.legacyQuestionId) } }] };
    }
  }
  if (!question && /^[a-f0-9]{24}$/i.test(String(questionId))) question = await Question.findById(questionId);
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (!canAccessQuestionReview(question, user)) {
    throw new ApiError(403, 'You do not have permission to view submissions for this question.');
  }

  const cacheKey = `cache:teacher:review:submissions:${user.collegeId || 'platform'}:${questionId}:${page}:${limit}:${status || 'all'}:${reviewStatus || 'all'}:${search || ''}`;

  return cacheService.remember(cacheKey, 30, async () => {
    const query = { ...questionMatch };
    if (status) query.status = status;
    if (reviewStatus) query['teacherReview.status'] = reviewStatus;

    let studentIds = null;
    if (search) {
      const safeSearch = escapeRegExp(search);
      if (safeSearch) {
        const searchRegex = new RegExp(safeSearch, 'i');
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
  const cacheKey = `cache:submission:review:${user.collegeId || 'platform'}:${id}`;

  const submission = await cacheService.remember(cacheKey, 60, async () => {
    const doc = await Submission.findById(id)
      .populate('questionId', 'title slug difficulty createdBy departmentId starterCode')
      .populate('studentId', 'fullName email rollNumber');

    if (!doc) {
      throw new ApiError(404, 'Submission not found.');
    }
    return doc.toObject ? doc.toObject() : doc;
  });

  // Enforce authorization strictly outside cache so unauthorized teachers cannot hit another teacher's cache
  if ((user.role !== 'super_admin' && String(submission.collegeId) !== String(user.collegeId)) ||
      !canAccessQuestionReview(submission.questionId, user)) {
    throw new ApiError(403, 'You do not have permission to review this submission.');
  }

  return submission;
};

const submitReview = async (id, user, { feedback, status = 'reviewed' }) => {
  const submission = await Submission.findById(id).populate('questionId', 'createdBy departmentId');
  if (!submission) {
    throw new ApiError(404, 'Submission not found.');
  }

  if ((user.role !== 'super_admin' && String(submission.collegeId) !== String(user.collegeId)) ||
      !canAccessQuestionReview(submission.questionId, user)) {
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
  await cacheService.delPattern(`cache:teacher:review:submissions:${submission.collegeId}:*`);
  await cacheService.delPattern(`cache:submission:review:*:${id}`);
  await cacheService.delPattern(`cache:question:${qId}:*`);
  await cacheService.delPattern(`cache:submissions:user:*:${submission.studentId}:*`);
  await cacheService.delPattern(`cache:submissions:*:${qId}:${submission.studentId}`);
  await cacheService.delPattern(`cache:submission:detail:*:${id}`);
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

