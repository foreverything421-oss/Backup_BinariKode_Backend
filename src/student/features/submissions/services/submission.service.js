const { getTenantId } = require('../../../../shared/context/tenantContext');
const { IDENTITY_ALIAS_COMPATIBILITY } = require('../../../../shared/policies/practiceAccess');
const { firstQuestionSubmission } = require('../../../../shared/services/notificationEvents');
const Question = require('../../../../models/Question');
const Submission = require('../../../../models/Submission');
const MasterQuestion = require('../../../../models/MasterQuestion');
const LegacyQuestionAlias = require('../../../../models/LegacyQuestionAlias');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { QUESTION_STATUS, SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const { runBatch } = require('../../../../shared/services/judgeService');
const { normalizeOutputText } = require('../../../../shared/policies/masterQuestionIdentity');
const { checkAndIncrementJudgeRuns } = require('../../../../shared/services/usageMeter');
const { canStudentSeeQuestion } = require('../../../../shared/policies/questionPolicy');
const { sharedBankEnabled, resolveQuestion } = require('../../../../shared/services/questionResolver');

const { DISCLOSURE, disclosureOf, canRevealCase, isPublicSample } = require('../../../../shared/policies/testCasePolicy');

const REVEAL_MAX_BYTES = 65536;
const clip = (value) => {
  if (typeof value !== 'string') return { value, clipped: false };
  if (Buffer.byteLength(value, 'utf8') <= REVEAL_MAX_BYTES) return { value, clipped: false };
  let clipped = Buffer.from(value, 'utf8').subarray(0, REVEAL_MAX_BYTES).toString('utf8');
  while (Buffer.byteLength(clipped, 'utf8') > REVEAL_MAX_BYTES) clipped = clipped.slice(0, -1);
  return { value: clipped, clipped: true };
};

/**
 * Only called for public/revealable cases. `truncated` prevents copying an incomplete input.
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
    error: clip(entry.error).value,
    truncated: input.clipped || expected.clipped || actual.clipped,
  };
};

const isIndependentLearner = user => user?.accountType === 'independent' && !user.collegeId;

const submitAndEvaluateCodeInScope = async (
  questionId,
  user,
  {
    sourceCode,
    language = 'java',
    questionOverride = null,
    collegeSettings = {},
    revealFailedTestCase = false,
  }
) => {
  if (typeof sourceCode !== 'string' || !sourceCode.trim()) {
    throw new ApiError(400, 'Source code is required.');
  }

  const normalizedLang = typeof language === 'string' ? language.toLowerCase().trim() : 'java';
  if (!['java', 'cpp', 'c', 'python'].includes(normalizedLang)) {
    throw new ApiError(400, `Unsupported language: ${language}. Supported: java, cpp, c, python.`);
  }
  language = normalizedLang;

  const independent = isIndependentLearner(user);
  const noCollegeOwner = independent || (user?.role === 'super_admin' && !user?.collegeId);
  if (independent && (questionOverride || !sharedBankEnabled())) {
    throw new ApiError(403, 'Independent learners may only submit to the shared global question bank.');
  }
  const resolved = !questionOverride && (sharedBankEnabled() || String(questionId).startsWith('mq_'))
    ? await resolveQuestion(questionId, { user, collegeSettings, purpose: 'practice', allowHistoricalGlobal: true }) : null;
  const question = questionOverride
    ? questionOverride.frozenContent
      ? { ...questionOverride.frozenContent, ...questionOverride }
      : questionOverride
    : resolved?.question || (user?.role === 'super_admin' ? await runAsPlatform(() => Question.findById(questionId)) : await Question.findById(questionId));
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }
  if (independent && resolved?.source !== 'global') throw new ApiError(404, 'Question not found.');

  // Practice route must block draft, assessment-only, or cross-dept private questions for students
  if (!questionOverride && user.role === 'student') {
    if (
      question.status !== QUESTION_STATUS.PUBLISHED ||
      !canStudentSeeQuestion(question, user, collegeSettings)
    ) {
      throw new ApiError(403, 'This question is not currently open for submissions.');
    }
  }

  const mode = questionOverride ? 'assessment' : 'practice';
  const isGlobal = resolved?.source === 'global' || Boolean(questionOverride?.masterQuestionId);
  const globalRef = resolved?.questionRef || (isGlobal ? {
    kind: 'global', masterQuestionId: questionOverride.masterQuestionId,
    version: questionOverride.version || 1, contentHash: questionOverride.contentHash,
    testSuiteHash: questionOverride.testSuiteHash,
  } : null);
  const assistedDebugging = Boolean(await Submission.exists({
    studentId: user._id,
    ...(isGlobal ? { 'questionRef.masterQuestionId': globalRef.masterQuestionId } : { questionId: question._id || questionId }),
    debuggingFeedbackExposed: true,
  }));

  // 1. Immediately create submission record in DB as QUEUED
  const submission = await Submission.create({
    ...(noCollegeOwner ? { ownerType: 'independent' } : {}),
    questionId: isGlobal ? null : question._id || questionId,
    questionRef: globalRef || {
      kind: questionOverride ? 'legacy' : question.createdBy ? 'faculty' : 'legacy',
      legacyQuestionId: question._id || questionId, version: question.version || 1,
    },
    questionVersion: question.version || 1,
    mode,
    assistedDebugging,
    evidencePolicyVersion: 1,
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

  if (!testCases.length) await failSubmission(new ApiError(503, 'This question has no evaluation cases.'));

  let passedTests = 0;
  let overallStatus = SUBMISSION_STATUS.ACCEPTED;
  let maxTimeMs = null;
  let compileErrorOutput = null;
  let runtimeErrorOutput = null;
  const testResults = [];
  let firstFailedTest = null;
  let protectedFailure = null;
  let revealedDebugging = false;
  const validStatuses = new Set([
    SUBMISSION_STATUS.ACCEPTED, SUBMISSION_STATUS.WRONG_ANSWER,
    SUBMISSION_STATUS.COMPILE_ERROR, SUBMISSION_STATUS.RUNTIME_ERROR, SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED,
  ]);

  // Run disclosable cases separately and first. Protected case ordering/results never enter feedback.
  // The judge must isolate every execution; local fallback is only for explicitly trusted development.
  const groups = [testCases.filter(tc => canRevealCase(tc, mode)), testCases.filter(tc => !canRevealCase(tc, mode))];
  let visibleIndex = 0;
  for (const cases of groups) {
    if (!cases.length) continue;
    const results = await runBatch(sourceCode, language, cases.map(tc => tc.input), timeLimitMs, memoryLimitKb).catch(failSubmission);
    let stoppedOnFailure = false;
    for (let i = 0; i < cases.length; i++) {
      const tc = cases[i];
      const result = results?.[i];
      if (!result || !validStatuses.has(result.status) || typeof result.stdout !== 'string') {
        await failSubmission(new ApiError(503, 'The judge returned an incomplete evaluation. Please retry.'));
      }
      const revealable = canRevealCase(tc, mode);
      const matched = result.status === SUBMISSION_STATUS.ACCEPTED &&
        normalizeOutputText(result.stdout) === normalizeOutputText(tc.expectedOutput);
      const status = result.status === SUBMISSION_STATUS.ACCEPTED && !matched ? SUBMISSION_STATUS.WRONG_ANSWER : result.status;
      if (matched) passedTests++;
      else if (overallStatus === SUBMISSION_STATUS.ACCEPTED || status !== SUBMISSION_STATUS.WRONG_ANSWER) overallStatus = status;
      const error = clip(status === SUBMISSION_STATUS.COMPILE_ERROR ? (revealable ? result.compile_output || 'Compilation Error' : 'Compilation Error')
        : status === SUBMISSION_STATUS.RUNTIME_ERROR ? (revealable ? result.stderr || 'Runtime Error' : 'Runtime Error on a hidden test case')
        : status === SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED ? 'Time Limit Exceeded' : 'Wrong Answer').value;
      if (status === SUBMISSION_STATUS.COMPILE_ERROR) compileErrorOutput = error;
      if (status === SUBMISSION_STATUS.RUNTIME_ERROR) runtimeErrorOutput = error;

      if (revealable) {
        visibleIndex++;
        maxTimeMs = Math.max(maxTimeMs || 0, result.executionTimeMs || 0);
        const entry = { testCaseIndex: visibleIndex, passed: matched, isHidden: false, status, executionTimeMs: result.executionTimeMs };
        if (!matched && !firstFailedTest) {
          firstFailedTest = revealTestCaseResult({ ...entry, input: tc.input, expectedOutput: tc.expectedOutput, actualOutput: result.stdout || '', error });
          revealedDebugging = disclosureOf(tc) === DISCLOSURE.DEBUG;
          testResults.push(firstFailedTest);
        } else if (isPublicSample(tc)) testResults.push(entry);
      } else if (!matched && !protectedFailure) {
        protectedFailure = revealFailedTestCase
          ? revealTestCaseResult({
              testCaseIndex: i + 1,
              passed: false,
              isHidden: true,
              status,
              executionTimeMs: result.executionTimeMs,
              input: tc.input,
              expectedOutput: tc.expectedOutput,
              actualOutput: result.stdout || '',
              error,
            })
          : { passed: false, isHidden: true, status, error };
      }
      if ([SUBMISSION_STATUS.COMPILE_ERROR, SUBMISSION_STATUS.RUNTIME_ERROR, SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED].includes(status)) {
        stoppedOnFailure = true;
        break;
      }
    }
    if (!stoppedOnFailure && results.length !== cases.length) {
      await failSubmission(new ApiError(503, 'The judge returned an incomplete evaluation. Please retry.'));
    }
    if (overallStatus === SUBMISSION_STATUS.COMPILE_ERROR) break;
  }
  firstFailedTest ||= protectedFailure;
  // Persist exposure before returning debugging data. A failed persistence never discloses the case.
  submission.debuggingFeedbackExposed = revealedDebugging;
  submission.assistedDebugging = assistedDebugging || revealedDebugging;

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
  const targetQId = isGlobal ? globalRef.masterQuestionId : question._id || questionId;
  // Run in parallel: each delPattern is a full keyspace SCAN, and awaiting them one by one added
  // seven sequential sweeps to every submission. The catalog list cache is not flushed here: it holds
  // no per-student or submission data (solved status lives in cache:student:status:*).
  await Promise.all([
    cacheService.delPattern(`cache:student:dash:*${user._id}*`),
    cacheService.delPattern(`cache:student:status:${user._id}:*`),
    cacheService.delPattern(`cache:submissions:user:*:${user._id}:*`),
    cacheService.del([`cache:submission:detail:${getTenantId() || 'platform'}:${submission._id}`, `cache:submissions:${getTenantId() || 'platform'}:${targetQId}:${user._id}`]),
    cacheService.delPattern(`cache:question:${targetQId}:*`),
    cacheService.delPattern(`cache:teacher:questions:${user.collegeId || 'plat'}:*`), // this college only
    cacheService.delPattern(`cache:teacher:review:submissions:${targetQId}:*`),
    cacheService.delPattern(`cache:student:teachers:*:${user._id}`), // this student's cards only
    cacheService.delPattern(`cache:student:teacher:*:${user._id}`),
  ]);

  if (!questionOverride && !isGlobal) firstQuestionSubmission({ question, student: user });
  // Global questions feed structured learning too: evidence is keyed by the master's _id (the pipeline resolves it
  // from MasterQuestion when the shared bank is active), so progress is identical for tenant-copy and global content.
  if (!questionOverride && question?.learning?.primaryTopicId && user?.collegeId) {
    require('../../learning/services/learningPipeline.service')
      .processVerifiedSubmissionEvidence({
        collegeId: user.collegeId,
        studentId: user._id,
        questionId: isGlobal ? question._id : targetQId,
        submissionId: submission._id,
        status: submission.status,
        assistedDebugging: Boolean(submission.assistedDebugging),
        unseenAssessment: mode === 'assessment',
      })
      .catch(() => {});
  }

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
    assistedDebugging: submission.assistedDebugging,
    createdAt: submission.createdAt,
  };
};

/** Independent learners have no tenant; their records are reached only through user-scoped platform queries. */
const submitAndEvaluateCode = (questionId, user, options) => (isIndependentLearner(user) || (user?.role === 'super_admin' && !user?.collegeId))
  ? runAsPlatform(() => submitAndEvaluateCodeInScope(questionId, user, options))
  : submitAndEvaluateCodeInScope(questionId, user, options);

const listUserSubmissions = async (userId, queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const cacheKey = `cache:submissions:user:${getTenantId() || 'platform'}:${userId}:${page}:${limit}`;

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

    const masterIds = [...new Set(submissions.map(s => s.questionRef?.masterQuestionId).filter(Boolean))];
    if (masterIds.length) {
      const masters = await runAsPlatform(() => MasterQuestion.find({ masterQuestionId: { $in: masterIds } })
        .select('masterQuestionId title slug difficulty').lean());
      const byId = new Map(masters.map(m => [m.masterQuestionId, m]));
      for (const submission of submissions) {
        const master = byId.get(submission.questionRef?.masterQuestionId);
        if (master) submission.questionId = { _id: master.masterQuestionId, title: master.title, slug: master.slug, difficulty: master.difficulty };
      }
    }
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
  const cacheKey = `cache:submissions:${getTenantId() || 'platform'}:${questionId}:${userId}`;
  return cacheService.remember(cacheKey, 60, async () => {
    let match = { questionId, studentId: userId };
    if (String(questionId).startsWith('mq_')) {
      const aliases = await runAsPlatform(() => LegacyQuestionAlias.find({ collegeId: getTenantId(),
        masterQuestionId: questionId, verifiedAt: { $ne: null },
        compatibility: { $in: [...IDENTITY_ALIAS_COMPATIBILITY] } }).select('legacyQuestionId').lean());
      match = { studentId: userId, $or: [
        { 'questionRef.masterQuestionId': questionId },
        { questionId: { $in: aliases.map(a => a.legacyQuestionId) } },
      ] };
    }
    const submissions = await Submission.find(match)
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
  const cacheKey = `cache:submission:detail:${getTenantId() || 'platform'}:${submissionId}`;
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

  if (submission.questionRef?.masterQuestionId && !submission.questionId) {
    const master = await runAsPlatform(() => MasterQuestion.findOne({ masterQuestionId: submission.questionRef.masterQuestionId })
      .select('masterQuestionId title slug difficulty').lean());
    if (master) submission.questionId = { _id: master.masterQuestionId, title: master.title,
      slug: master.slug, difficulty: master.difficulty };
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
