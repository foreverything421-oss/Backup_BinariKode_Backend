const { runCode } = require('../../../shared/services/judgeService');
const { SUBMISSION_STATUS } = require('../../../shared/utils/constants');

/**
 * Pre-Flight Sandbox Verification
 * Executes reference solution through the actual sandbox against all test cases.
 * Returns { passed: true } if and only if all test cases output ACCEPTED.
 */
const verifyQuestionInSandbox = async (questionDef) => {
  const { title, testCases = [], referenceSolution, referenceLanguage = 'java' } = questionDef;

  if (!referenceSolution || !referenceSolution.trim()) {
    return {
      passed: false,
      error: `Question "${title}" is missing a referenceSolution for sandbox verification.`,
    };
  }

  if (testCases.length === 0) {
    return {
      passed: false,
      error: `Question "${title}" has 0 test cases defined.`,
    };
  }

  const results = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const execRes = await runCode(referenceSolution, referenceLanguage, tc.input, 5000);

    if (execRes.status === SUBMISSION_STATUS.COMPILE_ERROR) {
      return {
        passed: false,
        error: `[Compile Error] on Test Case #${i + 1}:\n${execRes.compile_output || execRes.stderr}`,
      };
    }

    if (execRes.status === SUBMISSION_STATUS.RUNTIME_ERROR) {
      return {
        passed: false,
        error: `[Runtime Error] on Test Case #${i + 1} (${tc.isHidden ? 'Hidden' : 'Public'}):\nInput:\n${tc.input}\nError:\n${execRes.stderr}`,
      };
    }

    if (execRes.status === SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED) {
      return {
        passed: false,
        error: `[Time Limit Exceeded] on Test Case #${i + 1} (5000ms).`,
      };
    }

    const actual = (execRes.stdout || '').replace(/\r\n/g, '\n').trim();
    const expected = (tc.expectedOutput || '').replace(/\r\n/g, '\n').trim();

    if (actual !== expected) {
      return {
        passed: false,
        error: `[Wrong Answer] on Test Case #${i + 1} (${tc.isHidden ? 'Hidden' : 'Public'}):\nInput:\n${tc.input}\nExpected:\n"${expected}"\nActual:\n"${actual}"`,
      };
    }

    results.push({
      testCaseIndex: i + 1,
      passed: true,
      timeMs: execRes.executionTimeMs,
    });
  }

  return {
    passed: true,
    totalTests: testCases.length,
    results,
  };
};

module.exports = {
  verifyQuestionInSandbox,
};
