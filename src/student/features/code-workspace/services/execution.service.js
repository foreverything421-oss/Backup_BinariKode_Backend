const Question = require('../../../../models/Question');
const ApiError = require('../../../../shared/utils/ApiError');
const { runCode } = require('../../../../shared/services/judgeService');
const { SUBMISSION_STATUS } = require('../../../../shared/utils/constants');

const executeCustomCode = async (questionId, { sourceCode, language = 'java', customInput = '', expectedOutput }) => {
  if (!sourceCode || !sourceCode.trim()) {
    throw new ApiError(400, 'Source code cannot be empty.');
  }

  const question = await Question.findById(questionId);
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  const timeLimitMs = question.timeLimitMs || 5000;
  const memoryLimitKb = question.memoryLimitKb || 262144;

  // If user provided custom stdin, execute single run with their input (high priority = 1)
  if (customInput && customInput.trim()) {
    const result = await runCode(sourceCode, language, customInput, timeLimitMs, memoryLimitKb, { priority: 1 });

    // Determine expected output to compare against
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
          (tc) => (tc.input || '').replace(/\r\n/g, '\n').trim() === inputNorm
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

  // Without custom stdin, evaluate against question test cases (public and hidden)
  const testCases = question.testCases || [];
  if (testCases.length === 0) {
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

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const execRes = await runCode(sourceCode, language, tc.input, timeLimitMs, memoryLimitKb);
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
        totalTests: testCases.length,
        executionTimeMs: execRes.executionTimeMs,
        testResults: [{
          testCaseIndex: i + 1,
          passed: false,
          isHidden: tc.isHidden,
          error: execRes.compile_output || 'Compilation Error',
        }],
      };
    }

    if (execRes.status === SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED) {
      overallStatus = SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED;
      firstFailed = {
        testCaseIndex: i + 1,
        isHidden: tc.isHidden,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout || '',
        error: 'Time Limit Exceeded',
      };
      testResults.push({ ...firstFailed, passed: false });
      break;
    }

    if (execRes.status === SUBMISSION_STATUS.RUNTIME_ERROR) {
      overallStatus = SUBMISSION_STATUS.RUNTIME_ERROR;
      firstFailed = {
        testCaseIndex: i + 1,
        isHidden: tc.isHidden,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout || '',
        error: execRes.stderr || 'Runtime Error',
      };
      testResults.push({ ...firstFailed, passed: false });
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
      if (overallStatus === SUBMISSION_STATUS.ACCEPTED) {
        overallStatus = SUBMISSION_STATUS.WRONG_ANSWER;
      }
      const failedTc = {
        testCaseIndex: i + 1,
        passed: false,
        isHidden: tc.isHidden,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execRes.stdout,
        error: 'Wrong Answer',
      };
      if (!firstFailed) firstFailed = failedTc;
      testResults.push(failedTc);
    }
  }

  return {
    status: overallStatus,
    passedTests,
    totalTests: testCases.length,
    firstFailedTest: firstFailed,
    testResults,
    stdout: testResults[0]?.actualOutput || '',
    stderr: firstFailed?.error && firstFailed.error !== 'Wrong Answer' ? firstFailed.error : '',
    compile_output: '',
    executionTimeMs: maxTimeMs,
  };
};

module.exports = {
  executeCustomCode,
};

