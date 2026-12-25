const { publicQuestion } = require('../../../../shared/policies/testCasePolicy');
const mongoose = require('mongoose');
const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const Department = require('../../../../models/Department');
const User = require('../../../../models/User');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { QUESTION_STATUS, SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const { escapeRegExp } = require('../../../../shared/utils/regex');
const { parseCompanySlugs } = require('./companyCatalog.service');
const {
  buildStudentQuestionFilter,
  canStudentSeeQuestion,
} = require('../../../../shared/policies/questionPolicy');

const listPublishedQuestions = async (user, queryParams) => {
  if (require('../../../../shared/services/questionResolver').sharedBankEnabled()) {
    return require('./sharedCatalog.service').list(user, queryParams);
  }
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 100, 200);
  const skip = (page - 1) * limit;

  const { difficulty, tag, search, teacherId, source } = queryParams;
  const companySlugs = parseCompanySlugs(queryParams.companies);

  // Build multi-tenant visibility filter based on student department & college settings
  const query = buildStudentQuestionFilter(user, queryParams.collegeSettings);
  query.kind = { $ne: 'mcq' };
  if (companySlugs.length) query._id = { $exists: false }; // Legacy/faculty questions carry no verified company associations.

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

  // Visibility is read from MongoDB on every request; cached permissions cannot grant access.
  const catalogData = await (async () => {
    const [questions, total] = await Promise.all([
      Question.find(query)
        .select('title slug description difficulty tags inputFormat outputFormat constraints examples starterCode createdBy departmentId status version timeLimitMs memoryLimitKb createdAt updatedAt')
        .populate('createdBy', 'fullName email role')
        .populate('departmentId', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Question.countDocuments(query),
    ]);

    const enriched = questions.map((q) => ({
      ...publicQuestion(q, { includeSamples: false }),
      isFaculty: Boolean(q.createdBy && (q.createdBy.role === 'teacher' || q.createdBy.role === 'hod')),
      postedBy: {
        teacherId: q.createdBy?._id,
        name: q.createdBy?.fullName || (['teacher', 'hod'].includes(q.createdBy?.role) ? 'Faculty Member' : 'Campus Platform'),
        departmentCode: q.departmentId?.code || null,
        departmentName: q.departmentId?.name || null,
      },
    }));

    return { questions: enriched, total };
  })();

  const { questions, total } = catalogData;
  let enrichedQuestions = questions;

  if (user) {
    const questionIds = questions.map((q) => q._id);
    const statusCacheKey = `cache:student:status:${user._id}:${questionIds.map((id) => id.toString()).sort().join('_')}:legacy`;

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
  if (require('../../../../shared/services/questionResolver').sharedBankEnabled() || String(id).startsWith('mq_')) {
    return require('./sharedCatalog.service').detail(id, user, collegeSettings);
  }
  const { runAsPlatform } = require('../../../../shared/context/tenantContext');
  const filter = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
  const findQ = () => Question.findOne(filter)
    .populate('createdBy', 'fullName role')
    .populate('departmentId', 'name code');
  const q = user?.role === 'super_admin' ? await runAsPlatform(findQ) : await findQ();
  if (!q) throw new ApiError(404, 'Question not found.');
  if (user?.role === 'student' && !canStudentSeeQuestion(q, user, collegeSettings)) {
    throw new ApiError(404, 'Question not found.');
  }
  if (user?.role !== 'student' && q.status !== QUESTION_STATUS.PUBLISHED &&
    !['admin', 'college_admin', 'super_admin', 'hod'].includes(user?.role) && String(q.createdBy?._id) !== String(user?._id)) {
    throw new ApiError(404, 'Question not found.');
  }
  const publicQuestion = q.toPublicDTO();
  publicQuestion.isFaculty = Boolean(q.createdBy && ['teacher', 'hod'].includes(q.createdBy.role));
  publicQuestion.postedBy = {
    teacherId: q.createdBy?._id || null,
    name: q.createdBy?.fullName || 'Campus Platform',
    departmentCode: q.departmentId?.code || null,
    departmentName: q.departmentId?.name || null,
  };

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

