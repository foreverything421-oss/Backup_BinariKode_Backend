const { firstQuestionSubmission } = require('../../../../shared/services/notificationEvents');
const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { QUESTION_STATUS, SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const { runCode } = require('../../../../shared/services/judgeService');
const { checkAndIncrementJudgeRuns } = require('../../../../shared/services/usageMeter');

const submitAndEvaluateCode = async (questionId, user, { sourceCode, language = 'java', questionOverride = null }) => {
  if (!sourceCode || !sourceCode.trim()) {
    throw new ApiError(400, 'Source code is required.');
  }

  const question = questionOverride
    ? (questionOverride.frozenContent ? { ...questionOverride.frozenContent, ...questionOverride } : questionOverride)
    : (await Question.findById(questionId));
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (!questionOverride && question.status !== QUESTION_STATUS.PUBLISHED && user.role === 'student') {
    throw new ApiError(403, 'This question is not currently open for submissions.');
  }

  // 1. Immediately create submission record in DB as QUEUED
  const submission = await Submission.create({
    questionId: question._id || questionId,
    questionVersion: question.version || 1,
    studentId: user._id,
    sourceCode,
    language: language.toLowerCase(),
    status: SUBMISSION_STATUS.QUEUED,
    evaluation: {
      passedTests: 0,
      totalTests: question.testCases ? question.testCases.length : 0,
    },
  });

  // 2. Begin evaluation
  submission.status = SUBMISSION_STATUS.RUNNING;
  await submission.save();

  const testCases = question.testCases || [];
  const timeLimitMs = question.timeLimitMs || 5000;
  const memoryLimitKb = question.memoryLimitKb || 262144;

  if (user.collegeId && testCases.length > 0) {
    await checkAndIncrementJudgeRuns(user.collegeId, testCases.length);
  }

  let passedTests = 0;
  let overallStatus = SUBMISSION_STATUS.ACCEPTED;
  let maxTimeMs = 0;
  let compileErrorOutput = null;
  let runtimeErrorOutput = null;
  const testResults = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const execRes = await runCode(sourceCode, language, tc.input, timeLimitMs, memoryLimitKb);

    if (execRes.executionTimeMs && execRes.executionTimeMs > maxTimeMs) {
      maxTimeMs = execRes.executionTimeMs;
    }

    if (execRes.status === SUBMISSION_STATUS.COMPILE_ERROR) {
      overallStatus = SUBMISSION_STATUS.COMPILE_ERROR;
      compileErrorOutput = execRes.compile_output;
      testResults.push({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: tc.isHidden,
        error: execRes.compile_output || 'Compilation Error',
      });
      break;
    }

    if (execRes.status === SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED) {
      overallStatus = SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED;
      testResults.push({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: tc.isHidden,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout || '',
        error: 'Time Limit Exceeded',
      });
      break;
    }

    if (execRes.status === SUBMISSION_STATUS.RUNTIME_ERROR) {
      overallStatus = SUBMISSION_STATUS.RUNTIME_ERROR;
      runtimeErrorOutput = execRes.stderr || 'Runtime Error';
      testResults.push({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: tc.isHidden,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout || '',
        error: execRes.stderr || 'Runtime Error',
      });
      break;
    }

    const actualNormalized = (execRes.stdout || '').replace(/\r\n/g, '\n').trim();
    const expectedNormalized = (tc.expectedOutput || '').replace(/\r\n/g, '\n').trim();
    const isMatch = actualNormalized === expectedNormalized;

    if (isMatch) {
      passedTests++;
      testResults.push({
        testCaseIndex: i + 1,
        passed: true,
        isHidden: tc.isHidden,
      });
    } else {
      overallStatus = SUBMISSION_STATUS.WRONG_ANSWER;
      testResults.push({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: tc.isHidden,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout,
      });
    }
  }

  submission.status = overallStatus;
  submission.evaluation = {
    passedTests,
    totalTests: testCases.length,
    executionTimeMs: maxTimeMs,
    errorMessage: compileErrorOutput || runtimeErrorOutput || null,
    publicOutput: testResults.length > 0 && !testResults[0].isHidden ? testResults[0].actualOutput : null,
  };
  submission.evaluatedAt = new Date();
  await submission.save();

  // Invalidate student dashboard metrics, question submissions, and catalog user stats
  const targetQId = question._id || questionId;
  await cacheService.delPattern(`cache:student:dash:*${user._id}*`);
  await cacheService.delPattern(`cache:student:status:${user._id}:*`);
  await cacheService.delPattern(`cache:submissions:user:${user._id}:*`);
  await cacheService.del(`cache:submission:detail:${submission._id}`);
  await cacheService.del(`cache:submissions:${targetQId}:${user._id}`);
  await cacheService.delPattern(`cache:question:${targetQId}:*`);
  await cacheService.delPattern('cache:questions:catalog:*');
  await cacheService.delPattern('cache:teacher:questions:*');
  await cacheService.delPattern(`cache:teacher:review:submissions:${targetQId}:*`);
  await cacheService.delPattern('cache:student:teachers:*');

  if (!questionOverride) firstQuestionSubmission({ question, student: user });

  return {
    submissionId: submission._id,
    _id: submission._id,
    status: submission.status,
    passedTests,
    totalTests: testCases.length,
    executionTimeMs: maxTimeMs,
    testResults,
    evaluation: submission.evaluation,
    errorMessage: compileErrorOutput || runtimeErrorOutput || null,
    createdAt: submission.createdAt,
  };
};

const listUserSubmissions = async (userId, queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;
  const cacheKey = `cache:submissions:user:${userId}:${page}:${limit}`;

  return cacheService.remember(cacheKey, 30, async () => {
    const [submissions, total] = await Promise.all([
      Submission.find({ studentId: userId })
        .populate('questionId', 'title slug difficulty')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Submission.countDocuments({ studentId: userId }),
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

const listQuestionSubmissionsForUser = async (questionId, userId) => {
  const cacheKey = `cache:submissions:${questionId}:${userId}`;
  return cacheService.remember(cacheKey, 60, async () => {
    const submissions = await Submission.find({
      questionId,
      studentId: userId,
    })
      .sort({ createdAt: -1 })
      .limit(20);

    return { submissions };
  });
};

const getSubmissionDetail = async (submissionId, user) => {
  const cacheKey = `cache:submission:detail:${submissionId}`;
  const submission = await cacheService.remember(cacheKey, 60, async () => {
    return Submission.findById(submissionId)
      .populate('questionId', 'title slug difficulty')
      .lean();
  });

  if (!submission) {
    throw new ApiError(404, 'Submission not found.');
  }

  if (
    user.role === 'student' &&
    submission.studentId.toString() !== user._id.toString()
  ) {
    throw new ApiError(403, 'You do not have permission to view this submission.');
  }

  return submission;
};

const getSubmissionStatus = async (submissionId, user) => {
  const submission = await Submission.findById(submissionId)
    .select('studentId status evaluation evaluatedAt')
    .lean();

  if (!submission) {
    throw new ApiError(404, 'Submission not found.');
  }

  if (
    user.role === 'student' &&
    submission.studentId.toString() !== user._id.toString()
  ) {
    throw new ApiError(403, 'You do not have permission to view this submission.');
  }

  return {
    submissionId: submission._id,
    status: submission.status,
    evaluation: submission.evaluation,
    evaluatedAt: submission.evaluatedAt || null,
  };
};

module.exports = {
  submitAndEvaluateCode,
  listUserSubmissions,
  listQuestionSubmissionsForUser,
  getSubmissionDetail,
  getSubmissionStatus,
};

