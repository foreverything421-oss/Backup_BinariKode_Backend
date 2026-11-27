const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const Department = require('../../../../models/Department');
const User = require('../../../../models/User');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { QUESTION_STATUS } = require('../../../../shared/utils/constants');

const defaultStarterCode = {
  java: `import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Write your solution here\n    }\n}`,
  python: `# Write your solution here\nimport sys\n\ndef main():\n    pass\n\nif __name__ == "__main__":\n    main()`,
  cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}`,
  c: `#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}`,
};

const canUserModifyQuestion = (question, user) => {
  if (!question || !user) return false;
  if (question.createdBy && question.createdBy.toString() === user._id.toString()) return true;
  if (user.role === 'college_admin' || user.role === 'admin') return true;
  if (
    user.role === 'hod' &&
    user.departmentId &&
    question.departmentId &&
    user.departmentId.toString() === question.departmentId.toString()
  ) {
    return true;
  }
  return false;
};

const createTeacherQuestion = async (userOrId, data) => {
  const userId = userOrId._id || userOrId;
  const departmentId = userOrId.departmentId || data.departmentId || null;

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
    visibility,
    isAssessmentOnly,
  } = data;

  const created = await Question.create({
    departmentId,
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
    visibility: visibility || { scope: 'college', departmentIds: [] },
    isAssessmentOnly: Boolean(isAssessmentOnly),
    version: 1,
  });

  await cacheService.delPattern('cache:teacher:questions:*');
  await cacheService.delPattern('cache:questions:catalog:*');

  return created;
};

const listTeacherQuestions = async (userOrId, queryParams = {}) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 200);
  const skip = (page - 1) * limit;

  const { status, difficulty, search, scope, createdBy, forAssessment, source } = queryParams;

  const user = typeof userOrId === 'object' && userOrId !== null ? userOrId : { _id: userOrId };
  const userId = user._id || userOrId;

  const cacheKey = `cache:teacher:questions:${user.collegeId || 'plat'}:${userId}:${JSON.stringify(queryParams)}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const query = {};

    // Strict multi-tenant isolation: always scope to teacher's college
    if (user.collegeId) {
      query.collegeId = user.collegeId;
    }

    // Scoping: If forAssessment or scope is 'all'/'college', allow teacher to view all college questions
    const isAllScope = scope === 'all' || scope === 'college' || forAssessment === 'true';

    if (source === 'practice') {
      query.createdBy = { $in: [null, undefined] };
    } else if (source === 'faculty') {
      query.createdBy = { $exists: true, $ne: null };
    } else if (source === 'me' || !isAllScope || createdBy === 'me') {
      query.createdBy = userId;
    }

    if (status) {
      query.status = status;
    }

    if (difficulty) query.difficulty = difficulty;

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { tags: regex }];
    }

    const [questions, total] = await Promise.all([
      Question.find(query)
        .populate('createdBy', 'fullName email role')
        .populate('departmentId', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Question.countDocuments(query),
    ]);

    const questionIds = questions.map((q) => q._id);
    const [submissionCounts, solvedCounts] = await Promise.all([
      Submission.aggregate([
        { $match: { questionId: { $in: questionIds } } },
        { $group: { _id: '$questionId', count: { $sum: 1 } } },
      ]),
      Submission.aggregate([
        { $match: { questionId: { $in: questionIds }, status: 'accepted' } },
        { $group: { _id: '$questionId', uniqueStudents: { $addToSet: '$studentId' } } },
      ]),
    ]);

    const countMap = {};
    submissionCounts.forEach((c) => {
      countMap[c._id.toString()] = c.count;
    });

    const solvedMap = {};
    solvedCounts.forEach((c) => {
      solvedMap[c._id.toString()] = c.uniqueStudents ? c.uniqueStudents.length : 0;
    });

    const enrichedQuestions = questions.map((q) => {
      const obj = q.toObject();
      obj.submissionCount = countMap[q._id.toString()] || 0;
      obj.solvedCount = solvedMap[q._id.toString()] || 0;
      const isFaculty = Boolean(q.createdBy && (q.createdBy.role === 'teacher' || q.createdBy.role === 'hod'));
      obj.isFaculty = isFaculty;
      obj.postedBy = {
        teacherId: q.createdBy?._id || null,
        name: q.createdBy?.fullName || (isFaculty ? 'Faculty Member' : 'Campus Platform'),
        departmentCode: q.departmentId?.code || null,
      };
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
  });
};

const getTeacherQuestionById = async (id, user) => {
  const question = await Question.findById(id);

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (!canUserModifyQuestion(question, user)) {
    throw new ApiError(403, 'You do not have permission to view or edit this question.');
  }

  return question;
};

const updateTeacherQuestion = async (id, user, data) => {
  const question = await Question.findById(id);

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (!canUserModifyQuestion(question, user)) {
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
    'visibility',
    'isAssessmentOnly',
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

  // If question already has submissions and code/testcases/statement changed, bump version
  const hasSubmissions = await Submission.exists({ questionId: id });
  if (hasSubmissions) {
    question.version = (question.version || 1) + 1;
  }

  await question.save();
  await cacheService.del(`cache:question:public:${id}`);
  await cacheService.delPattern('cache:questions:catalog:*');
  await cacheService.delPattern('cache:teacher:questions:*');
  await cacheService.delPattern(`cache:question:${id}:*`);
  return question;
};

const deleteTeacherQuestion = async (id, user) => {
  const question = await Question.findById(id);

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (!canUserModifyQuestion(question, user)) {
    throw new ApiError(403, 'You do not have permission to delete this question.');
  }

  const submissionCount = await Submission.countDocuments({ questionId: id });

  await cacheService.del(`cache:question:public:${id}`);
  await cacheService.delPattern('cache:questions:catalog:*');
  await cacheService.delPattern('cache:teacher:questions:*');
  await cacheService.delPattern(`cache:question:${id}:*`);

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

