const { isPublicSample } = require('../../../../shared/policies/testCasePolicy');
const Question = require('../../../../models/Question');
const ApiError = require('../../../../shared/utils/ApiError');
const { runCode, runBatch } = require('../../../../shared/services/judgeService');
const { SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const { normalizeOutputText } = require('../../../../shared/policies/masterQuestionIdentity');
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

const MAX_STUDENT_TEST_CASES = 10;
const MAX_TEST_CASE_BYTES = 65536;
const normalizeOutput = normalizeOutputText;

const validateStudentTestCases = (testCases) => {
  if (!Array.isArray(testCases) || testCases.length === 0 || testCases.length > MAX_STUDENT_TEST_CASES) {
    throw new ApiError(400, `Provide between 1 and ${MAX_STUDENT_TEST_CASES} test cases.`);
  }
  return testCases.map((tc) => {
    const input = tc?.input;
    const expected = tc?.expectedOutput;
    const hasExpected = expected !== undefined && expected !== null && expected !== '';
    if (typeof input !== 'string' || Buffer.byteLength(input, 'utf8') > MAX_TEST_CASE_BYTES) {
      throw new ApiError(400, 'Each test case input must be text of at most 64 KB.');
    }
    if (hasExpected && (typeof expected !== 'string' || Buffer.byteLength(expected, 'utf8') > MAX_TEST_CASE_BYTES)) {
      throw new ApiError(400, 'Each expected output must be text of at most 64 KB.');
    }
    return { input, expectedOutput: hasExpected ? expected : null };
  });
};

/**
 * Runs the student's own test cases (input + optional expected output). Nothing here touches stored
 * test cases, so no hidden data can leak; a verdict is only given where the student supplied an expectation.
 */
const runStudentTestCases = async (sourceCode, language, rawCases, timeLimitMs, memoryLimitKb) => {
  const cases = validateStudentTestCases(rawCases);
  const batch = await runBatch(sourceCode, language, cases.map((c) => c.input), timeLimitMs, memoryLimitKb, { priority: 1 });

  const first = batch[0];
  if (first?.status === SUBMISSION_STATUS.COMPILE_ERROR) {
    return {
      mode: 'testcases',
      status: SUBMISSION_STATUS.COMPILE_ERROR,
      compile_output: first.compile_output,
      stderr: first.stderr,
      stdout: '',
      totalTests: cases.length,
      testResults: [],
    };
  }

  let overallStatus = SUBMISSION_STATUS.ACCEPTED;
  let passedTests = 0;
  let checkedTests = 0;
  let maxTimeMs = 0;
  const testResults = [];

  for (let i = 0; i < cases.length; i++) {
    const tc = cases[i];
    const execRes = batch[i];
    if (!execRes) {
      testResults.push({ testCaseIndex: i + 1, input: tc.input, expectedOutput: tc.expectedOutput, passed: null, status: 'skipped', error: 'Not run (an earlier case failed)' });
      continue;
    }
    maxTimeMs = Math.max(maxTimeMs, execRes.executionTimeMs || 0);

    let status = execRes.status;
    let passed = null;
    if (status === SUBMISSION_STATUS.ACCEPTED && tc.expectedOutput !== null) {
      checkedTests++;
      passed = normalizeOutput(execRes.stdout) === normalizeOutput(tc.expectedOutput);
      if (passed) passedTests++;
      else status = SUBMISSION_STATUS.WRONG_ANSWER;
    } else if (status !== SUBMISSION_STATUS.ACCEPTED) {
      if (tc.expectedOutput !== null) checkedTests++;
      passed = false;
    }
    if (status !== SUBMISSION_STATUS.ACCEPTED && overallStatus === SUBMISSION_STATUS.ACCEPTED) overallStatus = status;

    testResults.push({
      testCaseIndex: i + 1,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      actualOutput: execRes.stdout || '',
      stderr: execRes.stderr || '',
      passed,
      status,
      error: status === SUBMISSION_STATUS.ACCEPTED ? undefined : status === SUBMISSION_STATUS.WRONG_ANSWER ? 'Wrong Answer' : execRes.stderr || status.replace(/_/g, ' '),
      executionTimeMs: execRes.executionTimeMs,
    });
  }

  return {
    mode: 'testcases',
    status: overallStatus,
    passedTests,
    checkedTests,
    totalTests: cases.length,
    testResults,
    compile_output: '',
    executionTimeMs: maxTimeMs,
  };
};

const executeCustomCode = async (
  questionId,
  {
    sourceCode,
    language = 'java',
    customInput = '',
    customMode = false,
    testCases,
    expectedOutput,
    user = null,
    collegeSettings = {},
    questionOverride = null,
  }
) => {
  if (typeof customMode !== 'boolean' || typeof customInput !== 'string' || Buffer.byteLength(customInput, 'utf8') > 65536) {
    throw new ApiError(400, 'Custom input must be text of at most 64 KB and custom mode must be a boolean.');
  }
  if (typeof sourceCode !== 'string' || !sourceCode.trim()) {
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
    : (require('../../../../shared/services/questionResolver').sharedBankEnabled() || String(questionId).startsWith('mq_'))
      ? (await require('../../../../shared/services/questionResolver').resolveQuestion(questionId, {
        user, collegeSettings, purpose: 'practice', allowHistoricalGlobal: true,
      })).question
      : user?.role === 'super_admin'
        ? await require('../../../../shared/context/tenantContext').runAsPlatform(() => Question.findById(questionId).lean())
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

  // Student-managed test case list (LeetCode-style "Testcase" panel)
  if (testCases !== undefined) {
    return runStudentTestCases(sourceCode, language, testCases, timeLimitMs, memoryLimitKb);
  }

  // If user provided custom stdin, execute single run with their input (high priority = 1)
  if (customMode || (customInput && customInput.trim())) {
    const result = await runCode(sourceCode, language, customInput, timeLimitMs, memoryLimitKb, { priority: 1 });

    if (customMode) return { stdout: result.stdout, stderr: result.stderr, compile_output: result.compile_output, status: result.status, executionTimeMs: result.executionTimeMs };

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
          (tc) => isPublicSample(tc) && (tc.input || '').replace(/\r\n/g, '\n').trim() === inputNorm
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
  const publicTestCases = (question.testCases || []).filter(isPublicSample).map(tc => ({ ...tc, isHidden: false }));
  const exampleTestCases = (question.examples || []).map((ex) => ({
    input: ex.input || '',
    expectedOutput: ex.output || '',
    isHidden: false,
  }));

  const targetCases = publicTestCases.length > 0 ? publicTestCases : exampleTestCases;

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
