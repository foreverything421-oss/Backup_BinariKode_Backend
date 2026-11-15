const mongoose = require('mongoose');
const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const ApiError = require('../../../../shared/utils/ApiError');
const { QUESTION_STATUS, SUBMISSION_STATUS } = require('../../../../shared/utils/constants');

const listPublishedQuestions = async (user, queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const { difficulty, tag, search } = queryParams;

  const query = {
    status: QUESTION_STATUS.PUBLISHED,
  };

  if (difficulty) query.difficulty = difficulty;
  if (tag) query.tags = tag.toLowerCase().trim();

  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { tags: regex }];
  }

  const [questions, total] = await Promise.all([
    Question.find(query)
      .select('-testCases') // Never leak test cases to catalog
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Question.countDocuments(query),
  ]);

  let enrichedQuestions = questions.map((q) => q.toObject());

  if (user) {
    const questionIds = questions.map((q) => q._id);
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

    const statusMap = {};
    userSubmissions.forEach((sub) => {
      statusMap[sub._id.toString()] = {
        status: sub.hasAccepted === 1 ? 'accepted' : 'attempted',
        attempts: sub.totalAttempts,
      };
    });

    enrichedQuestions = enrichedQuestions.map((q) => {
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

const getPublishedQuestionDetail = async (id, user) => {
  let question;
  if (mongoose.Types.ObjectId.isValid(id)) {
    question = await Question.findById(id);
  } else {
    question = await Question.findOne({ slug: id });
  }

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (question.status !== QUESTION_STATUS.PUBLISHED) {
    if (
      !user ||
      (user.role !== 'admin' &&
        question.createdBy.toString() !== user._id.toString())
    ) {
      throw new ApiError(404, 'This question is not currently published.');
    }
  }

  const publicQuestion = question.toPublicDTO();

  let studentHistory = null;
  if (user) {
    const submissions = await Submission.find({
      questionId: question._id,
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

