const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const ApiError = require('../../../../shared/utils/ApiError');
const { QUESTION_STATUS } = require('../../../../shared/utils/constants');

const defaultStarterCode = {
  java: `import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Write your solution here\n    }\n}`,
  python: `# Write your solution here\nimport sys\n\ndef main():\n    pass\n\nif __name__ == "__main__":\n    main()`,
  cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}`,
  c: `#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}`,
};

const createTeacherQuestion = async (userId, data) => {
  const {
    title,
    description,
    difficulty,
    tags,
    inputFormat,
    outputFormat,
    constraints,
    examples,
    starterCode,
    testCases,
    status,
    timeLimitMs,
    memoryLimitKb,
  } = data;

  return Question.create({
    title,
    description,
    difficulty,
    tags: Array.isArray(tags) ? tags.map((t) => t.trim().toLowerCase()) : [],
    inputFormat: inputFormat || '',
    outputFormat: outputFormat || '',
    constraints: Array.isArray(constraints) ? constraints : [],
    examples: Array.isArray(examples) ? examples : [],
    starterCode: starterCode || defaultStarterCode,
    testCases: Array.isArray(testCases) ? testCases : [],
    createdBy: userId,
    status: status || QUESTION_STATUS.DRAFT,
    timeLimitMs: timeLimitMs || 5000,
    memoryLimitKb: memoryLimitKb || 262144,
  });
};

const listTeacherQuestions = async (userId, queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const { status, difficulty, search } = queryParams;

  const query = {
    createdBy: userId,
  };

  if (status) query.status = status;
  if (difficulty) query.difficulty = difficulty;

  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { tags: regex }];
  }

  const [questions, total] = await Promise.all([
    Question.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Question.countDocuments(query),
  ]);

  const questionIds = questions.map((q) => q._id);
  const submissionCounts = await Submission.aggregate([
    { $match: { questionId: { $in: questionIds } } },
    { $group: { _id: '$questionId', count: { $sum: 1 } } },
  ]);

  const countMap = {};
  submissionCounts.forEach((c) => {
    countMap[c._id.toString()] = c.count;
  });

  const enrichedQuestions = questions.map((q) => {
    const obj = q.toObject();
    obj.submissionCount = countMap[q._id.toString()] || 0;
    return obj;
  });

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

const getTeacherQuestionById = async (id, user) => {
  const question = await Question.findById(id);

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (
    question.createdBy.toString() !== user._id.toString() &&
    user.role !== 'admin'
  ) {
    throw new ApiError(403, 'You do not have permission to view or edit this question.');
  }

  return question;
};

const updateTeacherQuestion = async (id, user, data) => {
  const question = await Question.findById(id);

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (
    question.createdBy.toString() !== user._id.toString() &&
    user.role !== 'admin'
  ) {
    throw new ApiError(403, 'You do not have permission to modify this question.');
  }

  const allowedUpdates = [
    'title',
    'description',
    'difficulty',
    'tags',
    'inputFormat',
    'outputFormat',
    'constraints',
    'examples',
    'starterCode',
    'testCases',
    'status',
    'timeLimitMs',
    'memoryLimitKb',
  ];

  allowedUpdates.forEach((field) => {
    if (data[field] !== undefined) {
      if (field === 'tags' && Array.isArray(data.tags)) {
        question.tags = data.tags.map((t) => t.trim().toLowerCase());
      } else {
        question[field] = data[field];
      }
    }
  });

  await question.save();
  return question;
};

const deleteTeacherQuestion = async (id, user) => {
  const question = await Question.findById(id);

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (
    question.createdBy.toString() !== user._id.toString() &&
    user.role !== 'admin'
  ) {
    throw new ApiError(403, 'You do not have permission to delete this question.');
  }

  const submissionCount = await Submission.countDocuments({ questionId: id });

  if (submissionCount > 0) {
    question.status = QUESTION_STATUS.ARCHIVED;
    await question.save();
    return {
      archived: true,
      submissionCount,
      message: 'Question has existing student submissions and has been archived.',
    };
  }

  await Question.findByIdAndDelete(id);
  return {
    deleted: true,
    message: 'Question deleted successfully.',
  };
};

module.exports = {
  createTeacherQuestion,
  listTeacherQuestions,
  getTeacherQuestionById,
  updateTeacherQuestion,
  deleteTeacherQuestion,
};

