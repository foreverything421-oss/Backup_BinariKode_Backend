const Question = require('../../../../models/Question');
const ApiError = require('../../../../shared/utils/ApiError');
const { runCode, runBatch } = require('../../../../shared/services/judgeService');
const { SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const { canStudentSeeQuestion } = require('../../../../shared/policies/questionPolicy');

/**
 * Strips confidential test case I/O when a test case is hidden.
 */
const sanitizeTestResult = (entry) => {
  if (!entry || !entry.isHidden) return entry;
  return {
    testCaseIndex: entry.testCaseIndex,
    passed: Boolean(entry.passed),
    isHidden: true,
    error: entry.error || (entry.passed ? undefined : 'Failed'),
  };
};

const executeCustomCode = async (
  questionId,
  {
    sourceCode,
    language = 'java',
    customInput = '',
    expectedOutput,
    user = null,
    collegeSettings = {},
    questionOverride = null,
    sampleOnly = true,
  }
) => {
  if (!sourceCode || !sourceCode.trim()) {
    throw new ApiError(400, 'Source code cannot be empty.');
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
    : await Question.findById(questionId).lean();

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  // Prevent students from running unpublished, cross-dept private, or assessment-only questions directly
  if (!questionOverride && user?.role === 'student' && !canStudentSeeQuestion(question, user, collegeSettings)) {
    throw new ApiError(403, 'You do not have permission to execute code for this question.');
  }

  const timeLimitMs = question.timeLimitMs || 5000;
  const memoryLimitKb = question.memoryLimitKb || 262144;

  // If user provided custom stdin, execute single run with their input (high priority = 1)
  if (customInput && customInput.trim()) {
    const result = await runCode(sourceCode, language, customInput, timeLimitMs, memoryLimitKb, { priority: 1 });

    // Only match against PUBLIC examples or PUBLIC (non-hidden) test cases — never leak hidden test cases
    let targetExpected = expectedOutput;
    if (targetExpected === undefined || targetExpected === null) {
      const inputNorm = (customInput || '').replace(/\r\n/g, '\n').trim();
      const matchedEx = question.examples?.find(
        (ex) => (ex.input || '').replace(/\r\n/g, '\n').trim() === inputNorm
      );
      if (matchedEx) {
        targetExpected = matchedEx.output;
      } else {
        const matchedTc = question.testCases?.find(
          (tc) => !tc.isHidden && (tc.input || '').replace(/\r\n/g, '\n').trim() === inputNorm
        );
        if (matchedTc) {
          targetExpected = matchedTc.expectedOutput;
        }
      }
    }

    let verdict = result.status;
    const actualNormalized = (result.stdout || '').replace(/\r\n/g, '\n').trim();

    if (result.status === SUBMISSION_STATUS.ACCEPTED && targetExpected !== undefined && targetExpected !== null) {
      const expectedNormalized = (targetExpected || '').replace(/\r\n/g, '\n').trim();
      verdict = actualNormalized === expectedNormalized ? SUBMISSION_STATUS.ACCEPTED : SUBMISSION_STATUS.WRONG_ANSWER;
    }

    return {
      stdout: result.stdout,
      stderr: result.stderr,
      compile_output: result.compile_output,
      status: verdict,
      rawProcessStatus: result.status,
      input: customInput,
      expectedOutput: targetExpected,
      actualOutput: result.stdout,
      isMatch: verdict === SUBMISSION_STATUS.ACCEPTED,
      executionTimeMs: result.executionTimeMs,
    };
  }

  // Without custom stdin, run normal/sample (visible) test cases only
  const publicTestCases = (question.testCases || []).filter((tc) => !tc.isHidden);
  const exampleTestCases = (question.examples || []).map((ex) => ({
    input: ex.input || '',
    expectedOutput: ex.output || '',
    isHidden: false,
  }));

  const targetCases = sampleOnly
    ? (publicTestCases.length > 0 ? publicTestCases : exampleTestCases)
    : (question.testCases || []);

  if (targetCases.length === 0) {
    const result = await runCode(sourceCode, language, '', timeLimitMs, memoryLimitKb, { priority: 1 });
    return {
      stdout: result.stdout,
      stderr: result.stderr,
      compile_output: result.compile_output,
      status: result.status,
      executionTimeMs: result.executionTimeMs,
    };
  }

  let passedTests = 0;
  let overallStatus = SUBMISSION_STATUS.ACCEPTED;
  let firstFailed = null;
  const testResults = [];
  let maxTimeMs = 0;

  const batchResults = await runBatch(
    sourceCode,
    language,
    targetCases.map((tc) => tc.input),
    timeLimitMs,
    memoryLimitKb,
    { priority: 1 }
  );

  for (let i = 0; i < targetCases.length; i++) {
    const tc = targetCases[i];
    const execRes = batchResults[i];
    if (!execRes) break;
    if (execRes.executionTimeMs && execRes.executionTimeMs > maxTimeMs) {
      maxTimeMs = execRes.executionTimeMs;
    }

    if (execRes.status === SUBMISSION_STATUS.COMPILE_ERROR) {
      return {
        status: SUBMISSION_STATUS.COMPILE_ERROR,
        compile_output: execRes.compile_output,
        stderr: execRes.stderr,
        stdout: '',
        passedTests: 0,
        totalTests: targetCases.length,
        executionTimeMs: execRes.executionTimeMs,
        testResults: [
          sanitizeTestResult({
            testCaseIndex: i + 1,
            passed: false,
            isHidden: Boolean(tc.isHidden),
            error: execRes.compile_output || 'Compilation Error',
          }),
        ],
      };
    }

    if (execRes.status === SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED) {
      overallStatus = SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED;
      const entry = sanitizeTestResult({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: Boolean(tc.isHidden),
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout || '',
        error: 'Time Limit Exceeded',
      });
      if (!firstFailed) firstFailed = entry;
      testResults.push(entry);
      break;
    }

    if (execRes.status === SUBMISSION_STATUS.RUNTIME_ERROR) {
      overallStatus = SUBMISSION_STATUS.RUNTIME_ERROR;
      const entry = sanitizeTestResult({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: Boolean(tc.isHidden),
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout || '',
        error: tc.isHidden ? 'Runtime Error on a hidden test case' : execRes.stderr || 'Runtime Error',
      });
      if (!firstFailed) firstFailed = entry;
      testResults.push(entry);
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
        ...(tc.isHidden ? {} : { input: tc.input, expectedOutput: tc.expectedOutput, actualOutput: execRes.stdout }),
      });
    } else {
      if (overallStatus === SUBMISSION_STATUS.ACCEPTED) {
        overallStatus = SUBMISSION_STATUS.WRONG_ANSWER;
      }
      const failedTc = sanitizeTestResult({
        testCaseIndex: i + 1,
        passed: false,
        isHidden: Boolean(tc.isHidden),
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout,
        error: 'Wrong Answer',
      });
      if (!firstFailed) firstFailed = failedTc;
      testResults.push(failedTc);
    }
  }

  return {
    status: overallStatus,
    passedTests,
    totalTests: targetCases.length,
    firstFailedTest: firstFailed,
    testResults,
    stdout: !testResults[0]?.isHidden ? (testResults[0]?.actualOutput || '') : '',
    stderr: firstFailed?.error && firstFailed.error !== 'Wrong Answer' ? firstFailed.error : '',
    compile_output: '',
    executionTimeMs: maxTimeMs,
  };
};

module.exports = {
  executeCustomCode,
};
