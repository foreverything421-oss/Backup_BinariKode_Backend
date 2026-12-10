const { firstQuestionSubmission } = require('../../../../shared/services/notificationEvents');
const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { QUESTION_STATUS, SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const { runBatch } = require('../../../../shared/services/judgeService');
const { checkAndIncrementJudgeRuns } = require('../../../../shared/services/usageMeter');
const { canStudentSeeQuestion } = require('../../../../shared/policies/questionPolicy');

const sanitizeTestCaseResult = (tcResult) => {
  if (!tcResult || !tcResult.isHidden) return tcResult;
  return {
    testCaseIndex: tcResult.testCaseIndex,
    passed: Boolean(tcResult.passed),
    isHidden: true,
    status: tcResult.status,
    error: tcResult.error || (tcResult.passed ? undefined : 'Failed'),
    executionTimeMs: tcResult.executionTimeMs,
  };
};

const REVEAL_MAX_BYTES = 65536;
const clip = (value) => {
  if (typeof value !== 'string') return { value, clipped: false };
  if (Buffer.byteLength(value, 'utf8') <= REVEAL_MAX_BYTES) return { value, clipped: false };
  return { value: Buffer.from(value, 'utf8').subarray(0, REVEAL_MAX_BYTES).toString('utf8'), clipped: true };
};

/**
 * Full details of the first failing test case (LeetCode-style), size-capped so huge hidden inputs
 * don't bloat the response. `truncated` tells the client the case can't be copied faithfully.
 */
const revealTestCaseResult = (entry) => {
  const input = clip(entry.input);
  const expected = clip(entry.expectedOutput);
  const actual = clip(entry.actualOutput);
  return {
    ...entry,
    input: input.value,
    expectedOutput: expected.value,
    actualOutput: actual.value,
    truncated: input.clipped || expected.clipped || actual.clipped,
  };
};

const submitAndEvaluateCode = async (
  questionId,
  user,
  {
    sourceCode,
    language = 'java',
    questionOverride = null,
    collegeSettings = {},
    // Practice reveals the first failing case even when hidden; assessments opt in per assessment
    revealHidden = !questionOverride,
  }
) => {
  if (!sourceCode || !sourceCode.trim()) {
    throw new ApiError(400, 'Source code is required.');
  }

  const normalizedLang = typeof language === 'string' ? language.toLowerCase().trim() : 'java';
  if (!['java', 'cpp', 'c', 'python'].includes(normalizedLang)) {
    throw new ApiError(400, `Unsupported language: ${language}. Supported: java, cpp, c, python.`);
  }
  language = normalizedLang;

  const question = questionOverride
    ? questionOverride.frozenContent
      ? { ...questionOverride.frozenContent, ...questionOverride }
      : questionOverride
    : await Question.findById(questionId);
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  // Practice route must block draft, assessment-only, or cross-dept private questions for students
  if (!questionOverride && user.role === 'student') {
    if (
      question.status !== QUESTION_STATUS.PUBLISHED ||
      !canStudentSeeQuestion(question, user, collegeSettings)
    ) {
      throw new ApiError(403, 'This question is not currently open for submissions.');
    }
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

  // If the quota check or the judge itself fails, close the record instead of leaving it "running" forever
  const failSubmission = async (err) => {
    submission.status = SUBMISSION_STATUS.INTERNAL_ERROR;
    submission.evaluatedAt = new Date();
    await submission.save().catch(() => {});
    throw err;
  };

  const testCases = question.testCases || [];
  const timeLimitMs = question.timeLimitMs || 5000;
  const memoryLimitKb = question.memoryLimitKb || 262144;

  if (user.collegeId && testCases.length > 0) {
    await checkAndIncrementJudgeRuns(user.collegeId, testCases.length).catch(failSubmission);
  }

  let passedTests = 0;
  let overallStatus = SUBMISSION_STATUS.ACCEPTED;
  let maxTimeMs = 0;
  let compileErrorOutput = null;
  let runtimeErrorOutput = null;
  const testResults = [];
  let firstFailed = null; // { raw, position }

  // Records a failed case: the list gets the sanitized entry, while the raw one (with the real
  // stderr) is kept so the first failure can be revealed when allowed.
  const pushFailure = (entry, rawError) => {
    if (!firstFailed) {
      firstFailed = { raw: { ...entry, error: rawError ?? entry.error }, position: testResults.length };
    }
    testResults.push(sanitizeTestCaseResult(entry));
  };

  const batchResults = await runBatch(
    sourceCode,
    language,
    testCases.map((tc) => tc.input),
    timeLimitMs,
    memoryLimitKb
  ).catch(failSubmission);

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const execRes = batchResults[i];
    if (!execRes) break;
    if (execRes.status === SUBMISSION_STATUS.INTERNAL_ERROR) {
      // A judge failure is not the student's "wrong answer"
      await failSubmission(new ApiError(503, 'The judge could not run your code. Please try again.'));
    }

    if (execRes.executionTimeMs && execRes.executionTimeMs > maxTimeMs) {
      maxTimeMs = execRes.executionTimeMs;
    }

    if (execRes.status === SUBMISSION_STATUS.COMPILE_ERROR) {
      overallStatus = SUBMISSION_STATUS.COMPILE_ERROR;
      compileErrorOutput = execRes.compile_output;
      pushFailure({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: Boolean(tc.isHidden),
        status: SUBMISSION_STATUS.COMPILE_ERROR,
        error: execRes.compile_output || 'Compilation Error',
        executionTimeMs: execRes.executionTimeMs,
      });
      break;
    }

    if (execRes.status === SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED) {
      overallStatus = SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED;
      pushFailure({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: Boolean(tc.isHidden),
        status: SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout || '',
        error: 'Time Limit Exceeded',
        executionTimeMs: execRes.executionTimeMs,
      });
      break;
    }

    if (execRes.status === SUBMISSION_STATUS.RUNTIME_ERROR) {
      overallStatus = SUBMISSION_STATUS.RUNTIME_ERROR;
      // Never return raw stderr for hidden tests: code can print its stdin to stderr and leak the hidden input
      runtimeErrorOutput = tc.isHidden ? 'Runtime Error on a hidden test case' : execRes.stderr || 'Runtime Error';
      pushFailure(
        {
          testCaseIndex: i + 1,
          passed: false,
          isHidden: Boolean(tc.isHidden),
          status: SUBMISSION_STATUS.RUNTIME_ERROR,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: execRes.stdout || '',
          error: runtimeErrorOutput,
          executionTimeMs: execRes.executionTimeMs,
        },
        execRes.stderr || 'Runtime Error'
      );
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
        isHidden: Boolean(tc.isHidden),
        status: SUBMISSION_STATUS.ACCEPTED,
        executionTimeMs: execRes.executionTimeMs,
      });
    } else {
      if (overallStatus === SUBMISSION_STATUS.ACCEPTED) {
        overallStatus = SUBMISSION_STATUS.WRONG_ANSWER;
      }
      pushFailure({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: Boolean(tc.isHidden),
        status: SUBMISSION_STATUS.WRONG_ANSWER,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout || '',
        error: 'Wrong Answer',
        executionTimeMs: execRes.executionTimeMs,
      });
    }
  }

  // Only the FIRST failing case is ever revealed; later hidden failures stay sanitized
  let firstFailedTest = null;
  if (firstFailed) {
    if (!firstFailed.raw.isHidden || revealHidden) {
      firstFailedTest = revealTestCaseResult(firstFailed.raw);
      testResults[firstFailed.position] = firstFailedTest;
    } else {
      firstFailedTest = testResults[firstFailed.position];
    }
  }

  submission.status = overallStatus;
  submission.evaluation = {
    passedTests,
    totalTests: testCases.length,
    executionTimeMs: maxTimeMs,
    errorMessage: compileErrorOutput || runtimeErrorOutput || null,
    publicOutput: testResults.length > 0 && !testResults[0].isHidden ? testResults[0].actualOutput || null : null,
  };
  submission.evaluatedAt = new Date();
  await submission.save();

  // Invalidate student dashboard metrics, question submissions, and catalog user stats
  const targetQId = question._id || questionId;
  // Run in parallel: each delPattern is a full keyspace SCAN, and awaiting them one by one added
  // seven sequential sweeps to every submission. The catalog list cache is not flushed here: it holds
  // no per-student or submission data (solved status lives in cache:student:status:*).
  await Promise.all([
    cacheService.delPattern(`cache:student:dash:*${user._id}*`),
    cacheService.delPattern(`cache:student:status:${user._id}:*`),
    cacheService.delPattern(`cache:submissions:user:${user._id}:*`),
    cacheService.del([`cache:submission:detail:${submission._id}`, `cache:submissions:${targetQId}:${user._id}`]),
    cacheService.delPattern(`cache:question:${targetQId}:*`),
    cacheService.delPattern(`cache:teacher:questions:${user.collegeId || 'plat'}:*`), // this college only
    cacheService.delPattern(`cache:teacher:review:submissions:${targetQId}:*`),
    cacheService.delPattern(`cache:student:teachers:*:${user._id}`), // this student's cards only
    cacheService.delPattern(`cache:student:teacher:*:${user._id}`),
  ]);

  if (!questionOverride) firstQuestionSubmission({ question, student: user });

  return {
    submissionId: submission._id,
    _id: submission._id,
    status: submission.status,
    passedTests,
    totalTests: testCases.length,
    executionTimeMs: maxTimeMs,
    testResults,
    firstFailedTest,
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

const canAccessSubmission = async (submission, user) => {
  if (!submission || !user) return false;
  if (user.role === 'student') {
    return submission.studentId.toString() === user._id.toString();
  }
  if (['super_admin', 'college_admin', 'admin'].includes(user.role)) {
    return true;
  }
  const qId = submission.questionId?._id || submission.questionId;
  const question = await Question.findById(qId).select('createdBy departmentId collegeId').lean();
  if (!question) return false;
  if (user.role === 'hod') {
    return (
      !user.departmentId ||
      (question.departmentId && question.departmentId.toString() === user.departmentId.toString()) ||
      (question.createdBy && question.createdBy.toString() === user._id.toString())
    );
  }
  return Boolean(question.createdBy && question.createdBy.toString() === user._id.toString());
};

const getSubmissionDetail = async (submissionId, user) => {
  const cacheKey = `cache:submission:detail:${submissionId}`;
  const submission = await cacheService.remember(cacheKey, 60, async () => {
    return Submission.findById(submissionId)
      .populate('questionId', 'title slug difficulty createdBy departmentId')
      .lean();
  });

  if (!submission) {
    throw new ApiError(404, 'Submission not found.');
  }

  const allowed = await canAccessSubmission(submission, user);
  if (!allowed) {
    throw new ApiError(403, 'You do not have permission to view this submission.');
  }

  return submission;
};

const getSubmissionStatus = async (submissionId, user) => {
  const submission = await Submission.findById(submissionId)
    .select('studentId questionId status evaluation evaluatedAt')
    .lean();

  if (!submission) {
    throw new ApiError(404, 'Submission not found.');
  }

  const allowed = await canAccessSubmission(submission, user);
  if (!allowed) {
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
