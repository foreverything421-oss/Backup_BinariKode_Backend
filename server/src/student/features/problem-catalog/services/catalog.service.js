const mongoose = require('mongoose');
const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const Department = require('../../../../models/Department');
const User = require('../../../../models/User');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { QUESTION_STATUS, SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const { getTenantId } = require('../../../../shared/context/tenantContext');
const { escapeRegExp } = require('../../../../shared/utils/regex');
const {
  buildStudentQuestionFilter,
  canStudentSeeQuestion,
} = require('../../../../shared/policies/questionPolicy');

const listPublishedQuestions = async (user, queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 100, 200);
  const skip = (page - 1) * limit;

  const { difficulty, tag, search, teacherId, source } = queryParams;

  // Build multi-tenant visibility filter based on student department & college settings
  const query = buildStudentQuestionFilter(user, queryParams.collegeSettings);

  if (difficulty) query.difficulty = difficulty;
  if (tag) query.tags = tag.toLowerCase().trim();
  if (teacherId && mongoose.Types.ObjectId.isValid(teacherId)) {
    query.createdBy = teacherId;
  }
  if (source === 'faculty') {
    query.createdBy = { $exists: true, $ne: null };
  } else if (source === 'practice') {
    query.createdBy = { $in: [null, undefined] };
  }

  if (search) {
    const safeSearch = escapeRegExp(search);
    if (safeSearch) {
      const regex = new RegExp(safeSearch, 'i');
      query.$and = query.$and || [];
      query.$and.push({ $or: [{ title: regex }, { tags: regex }] });
    }
  }

  const collegeId = user?.collegeId || 'public';
  const deptId = user?.departmentId || 'all';
  const listCacheKey = `cache:questions:catalog:${collegeId}:${deptId}:${page}:${limit}:${difficulty || 'all'}:${tag || 'all'}:${search || ''}:${teacherId || ''}:${source || 'all'}`;

  const catalogData = await cacheService.remember(listCacheKey, 300, async () => {
    const [questions, total] = await Promise.all([
      Question.find(query)
        .select('-testCases') // Never leak test cases to catalog
        .populate('createdBy', 'fullName email role')
        .populate('departmentId', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Question.countDocuments(query),
    ]);

    const enriched = questions.map((q) => ({
      ...q,
      isFaculty: Boolean(q.createdBy && (q.createdBy.role === 'teacher' || q.createdBy.role === 'hod')),
      postedBy: {
        teacherId: q.createdBy?._id,
        name: q.createdBy?.fullName || (['teacher', 'hod'].includes(q.createdBy?.role) ? 'Faculty Member' : 'Campus Platform'),
        departmentCode: q.departmentId?.code || null,
        departmentName: q.departmentId?.name || null,
      },
    }));

    return { questions: enriched, total };
  });

  const { questions, total } = catalogData;
  let enrichedQuestions = questions;

  if (user) {
    const questionIds = questions.map((q) => q._id);
    const statusCacheKey = `cache:student:status:${user._id}:${questionIds.map((id) => id.toString()).sort().join('_')}`;

    const statusMap = await cacheService.remember(statusCacheKey, 30, async () => {
      const userSubmissions = await Submission.aggregate([
        {
          $match: {
            studentId: user._id,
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

      const map = {};
      userSubmissions.forEach((sub) => {
        map[sub._id.toString()] = {
          status: sub.hasAccepted === 1 ? 'accepted' : 'attempted',
          attempts: sub.totalAttempts,
        };
      });
      return map;
    });

    enrichedQuestions = questions.map((q) => {
      const userMeta = statusMap[q._id.toString()];
      return {
        ...q,
        userStatus: userMeta ? userMeta.status : 'unattempted',
        userAttempts: userMeta ? userMeta.attempts : 0,
      };
    });
  }

  return {
    questions: enrichedQuestions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getPublishedQuestionDetail = async (id, user, collegeSettings = {}) => {
  const tenantId = user?.collegeId || getTenantId() || 'public';
  const cacheKey = `cache:question:public:${tenantId}:${id}`;
  const cachedData = await cacheService.remember(cacheKey, 1800, async () => {
    let q;
    if (mongoose.Types.ObjectId.isValid(id)) {
      q = await Question.findById(id)
        .populate('createdBy', 'fullName email role')
        .populate('departmentId', 'name code');
    } else {
      q = await Question.findOne({ slug: id })
        .populate('createdBy', 'fullName email role')
        .populate('departmentId', 'name code');
    }

    if (!q) return null;

    const dto = q.toPublicDTO();
    const isFaculty = Boolean(q.createdBy && (q.createdBy.role === 'teacher' || q.createdBy.role === 'hod'));
    dto.isFaculty = isFaculty;
    dto.postedBy = {
      teacherId: q.createdBy?._id || null,
      name: q.createdBy?.fullName || (isFaculty ? 'Faculty Member' : 'Campus Platform'),
      departmentCode: q.departmentId?.code || null,
      departmentName: q.departmentId?.name || null,
    };
    return {
      question: dto,
      rawQuestion: q.toObject(),
    };
  });

  if (!cachedData || !cachedData.question) {
    throw new ApiError(404, 'Question not found.');
  }

  const { question: publicQuestion, rawQuestion } = cachedData;

  // If user is a student, verify question is visible to their department
  if (user && user.role === 'student') {
    if (!canStudentSeeQuestion(rawQuestion, user, collegeSettings)) {
      throw new ApiError(404, 'Question not found.');
    }
  } else if (rawQuestion.status !== QUESTION_STATUS.PUBLISHED) {
    if (
      !user ||
      (user.role !== 'admin' &&
        user.role !== 'college_admin' &&
        rawQuestion.createdBy?._id?.toString() !== user._id.toString())
    ) {
      throw new ApiError(404, 'This question is not currently published.');
    }
  }

  let studentHistory = null;
  if (user) {
    const submissions = await Submission.find({
      questionId: publicQuestion._id,
      studentId: user._id,
    })
      .select('status language createdAt evaluation')
      .sort({ createdAt: -1 })
      .limit(5);

    studentHistory = submissions;
  }

  return {
    question: publicQuestion,
    submissions: studentHistory || [],
  };
};

module.exports = {
  listPublishedQuestions,
  getPublishedQuestionDetail,
};

