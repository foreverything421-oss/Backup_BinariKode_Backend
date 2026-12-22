const { isPublicSample } = require('../../../../shared/policies/testCasePolicy');
const { computeContentHash, computeTestSuiteHash } = require('../../../../shared/policies/masterQuestionIdentity');
const Question = require('../../../../models/Question');
const QuestionValidationRecord = require('../../../../models/QuestionValidationRecord');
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
  if (question.origin === 'legacy_platform_copy' && !question.createdBy) return false;
  if (user.role !== 'super_admin' && (!user.collegeId || String(user.collegeId) !== String(question.collegeId))) return false;
  if (user.role === 'super_admin' && user.collegeId && String(user.collegeId) === String(question.collegeId)) return true;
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

const normalizeMcqPayload = (mcq) => {
  if (!mcq || typeof mcq !== 'object') {
    throw new ApiError(400, 'MCQ details are required.');
  }
  const prompt = typeof mcq.prompt === 'string' ? mcq.prompt.trim() : '';
  if (prompt.length < 10) {
    throw new ApiError(400, 'MCQ prompt must be at least 10 characters.');
  }
  const rawOptions = Array.isArray(mcq.options) ? mcq.options : [];
  const options = rawOptions
    .map((opt) => ({
      id: String(opt?.id || '').trim(),
      text: typeof opt?.text === 'string' ? opt.text.trim() : '',
    }))
    .filter((opt) => opt.id && opt.text);
  if (options.length < 2 || options.length > 10) {
    throw new ApiError(400, 'MCQ must have between 2 and 10 non-empty options.');
  }
  const optionIds = new Set(options.map((o) => o.id));
  const multipleCorrect = Boolean(mcq.multipleCorrect);
  const correctOptionIds = [...new Set((Array.isArray(mcq.correctOptionIds) ? mcq.correctOptionIds : []).map(String))]
    .filter((id) => optionIds.has(id));
  if (multipleCorrect ? correctOptionIds.length < 2 : correctOptionIds.length !== 1) {
    throw new ApiError(
      400,
      multipleCorrect
        ? 'Select at least 2 correct options for a multiple-answer MCQ.'
        : 'Select exactly 1 correct option for a single-answer MCQ.'
    );
  }
  return {
    prompt,
    options,
    correctOptionIds,
    multipleCorrect,
    explanation: typeof mcq.explanation === 'string' ? mcq.explanation.trim() : '',
  };
};

const createTeacherQuestion = async (userOrId, data) => {
  const userId = userOrId._id || userOrId;
  const departmentId = userOrId.departmentId || data.departmentId || null;

  const {
    kind,
    mcq,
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

  const normalizedKind = kind === 'mcq' ? 'mcq' : 'programming';
  const normalizedMcq = normalizedKind === 'mcq' ? normalizeMcqPayload(mcq) : undefined;

  const created = await Question.create({
    origin: 'faculty',
    kind: normalizedKind,
    ...(normalizedMcq ? { mcq: normalizedMcq } : {}),
    departmentId,
    title,
    description: (description && description.trim()) || normalizedMcq?.prompt || '',
    difficulty,
    tags: Array.isArray(tags) ? tags.map((t) => t.trim().toLowerCase()) : [],
    inputFormat: normalizedKind === 'mcq' ? '' : (inputFormat || ''),
    outputFormat: normalizedKind === 'mcq' ? '' : (outputFormat || ''),
    constraints: normalizedKind === 'mcq' ? [] : (Array.isArray(constraints) ? constraints : []),
    examples: normalizedKind === 'mcq' ? [] : (Array.isArray(examples) ? examples : []),
    starterCode: normalizedKind === 'mcq' ? {} : (starterCode || defaultStarterCode),
    testCases: normalizedKind === 'mcq' ? [] : (Array.isArray(testCases) ? testCases : []),
    createdBy: userId,
    status: status || QUESTION_STATUS.DRAFT,
    timeLimitMs: timeLimitMs || 5000,
    memoryLimitKb: memoryLimitKb || 262144,
    visibility: visibility || { scope: 'college', departmentIds: [] },
    isAssessmentOnly: Boolean(isAssessmentOnly),
    version: 1,
  });

  await cacheService.delPattern('cache:teacher:questions:*');
  await cacheService.delPattern('cache:teacher:question-tags:*');
  await cacheService.delPattern('cache:questions:catalog:*');

  return created;
};

const listTeacherQuestions = async (userOrId, queryParams = {}) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 200);
  const skip = (page - 1) * limit;

  const { status, difficulty, search, scope, createdBy, forAssessment, source, tag } = queryParams;

  const user = typeof userOrId === 'object' && userOrId !== null ? userOrId : { _id: userOrId };
  const userId = user._id || userOrId;
  if (forAssessment === 'true' && require('../../../../shared/services/questionResolver').sharedBankEnabled()) {
    return require('./assessmentQuestionPool.service').list(user, queryParams);
  }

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

    if (queryParams.kind === 'mcq') {
      query.kind = 'mcq';
    } else if (queryParams.kind === 'programming') {
      query.kind = { $ne: 'mcq' };
    }

    if (difficulty) query.difficulty = difficulty;
    for (const [parameter, field] of Object.entries({ level: 'level', topic: 'primaryTopicId', subtopic: 'subtopicIds', pool: 'pool', reviewStatus: 'reviewStatus' })) {
      if (typeof queryParams[parameter] === 'string') query[`learning.${field}`] = queryParams[parameter];
    }
    if (queryParams.missingMetadata === 'true') query.learning = { $exists: false };

    if (tag && tag.trim()) {
      query.tags = tag.trim().toLowerCase();
    }

    if (search) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ title: regex }, { tags: regex }];
    }

    const isPickerMode = forAssessment === 'true';
    const findQuery = Question.find(query)
      .populate('createdBy', 'fullName email role')
      .populate('departmentId', 'name code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    if (isPickerMode) {
      findQuery.select('title description kind mcq difficulty tags createdBy departmentId status createdAt').lean();
    }

    const [questions, total] = await Promise.all([
      findQuery,
      Question.countDocuments(query),
    ]);

    const countMap = {};
    const solvedMap = {};

    if (!isPickerMode && questions.length > 0) {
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

      submissionCounts.forEach((c) => {
        countMap[c._id.toString()] = c.count;
      });
      solvedCounts.forEach((c) => {
        solvedMap[c._id.toString()] = c.uniqueStudents ? c.uniqueStudents.length : 0;
      });
    }

    const enrichedQuestions = questions.map((q) => {
      const obj = typeof q.toObject === 'function' ? q.toObject() : { ...q };
      const ownerId = q.createdBy?._id ? q.createdBy._id.toString() : q.createdBy?.toString();
      const canSeeHiddenCases =
        ['college_admin', 'admin', 'super_admin'].includes(user.role) ||
        (ownerId && ownerId === userId.toString()) ||
        (user.role === 'hod' &&
          (!user.departmentId || !q.departmentId || (q.departmentId._id || q.departmentId).toString() === user.departmentId.toString()));
      if (!canSeeHiddenCases && Array.isArray(obj.testCases)) {
        obj.testCases = obj.testCases.filter(isPublicSample);
      }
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
    'kind',
    'mcq',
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

  const previousVersion = question.version || 1;
  allowedUpdates.forEach((field) => {
    if (data[field] !== undefined) {
      if (field === 'tags' && Array.isArray(data.tags)) {
        question.tags = data.tags.map((t) => t.trim().toLowerCase());
      } else if (field === 'mcq') {
        question.mcq = normalizeMcqPayload(data.mcq);
      } else {
        question[field] = data[field];
      }
    }
  });

  // Every content edit participates in classification concurrency control.
  const hasContentModification = allowedUpdates.some(field => question.isModified(field));
  question.version = previousVersion + 1;
  if (question.learning && hasContentModification) {
    question.learning.reviewStatus = 'draft';
  }
  if (question.provenance && hasContentModification) {
    question.provenance.reviewStatus = 'pending';
    question.provenance.reviewedBy = null;
    question.provenance.reviewedAt = null;
  }
  if (question.master && hasContentModification) {
    if (question.master.institutionOverrideStatus !== 'teacher_private') {
      question.master.institutionOverrideStatus = 'locally_modified';
    }
    const obj = question.toObject();
    question.master.contentHash = computeContentHash(obj);
    question.master.testSuiteHash = computeTestSuiteHash(obj);
  }
  question.$where = previousVersion === 1
    ? { $or: [{ version: 1 }, { version: { $exists: false } }] }
    : { version: previousVersion };
  try { await question.save(); } catch (error) {
    if (error.name === 'DocumentNotFoundError' || error.name === 'VersionError') throw new ApiError(409, 'Question changed. Reload before saving.');
    throw error;
  }
  if (hasContentModification) {
    await QuestionValidationRecord.updateMany(
      {
        questionId: question._id,
        validationStatus: { $nin: ['expired', 'rejected', 'quarantined'] },
        $or: [
          { contentHash: { $ne: computeContentHash(question.toObject()) } },
          { testSuiteHash: { $ne: computeTestSuiteHash(question.toObject()) } },
        ],
      },
      { $set: { validationStatus: 'expired', invalidatedReason: 'question_content_modified', invalidatedAt: new Date() } }
    );
  }
  await cacheService.delPattern(`cache:question:public:*:${id}`);
  await cacheService.delPattern('cache:questions:catalog:*');
  await cacheService.delPattern('cache:teacher:questions:*');
  await cacheService.delPattern('cache:teacher:question-tags:*');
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

  await cacheService.delPattern(`cache:question:public:*:${id}`);
  await cacheService.delPattern('cache:questions:catalog:*');
  await cacheService.delPattern('cache:teacher:questions:*');
  await cacheService.delPattern('cache:teacher:question-tags:*');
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
  await require('../../../../models/SavedQuestion').deleteMany({ questionId: id });
  return {
    deleted: true,
    message: 'Question deleted successfully.',
  };
};

const getTeacherQuestionTags = async (userOrId) => {
  const user = typeof userOrId === 'object' && userOrId !== null ? userOrId : { _id: userOrId };
  const cacheKey = `cache:teacher:question-tags:${user.collegeId || 'plat'}`;

  return cacheService.remember(cacheKey, 300, async () => {
    const match = {};
    if (user.collegeId) {
      match.collegeId = user.collegeId;
    }
    const tags = await Question.aggregate([
      { $match: match },
      { $unwind: '$tags' },
      { $group: { _id: { $toLower: '$tags' }, count: { $sum: 1 } } },
      { $match: { _id: { $ne: '' } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 40 },
      { $project: { _id: 0, tag: '$_id', count: 1 } },
    ]);
    return { tags };
  });
};

module.exports = {
  createTeacherQuestion,
  listTeacherQuestions,
  getTeacherQuestionTags,
  getTeacherQuestionById,
  updateTeacherQuestion,
  deleteTeacherQuestion,
};

