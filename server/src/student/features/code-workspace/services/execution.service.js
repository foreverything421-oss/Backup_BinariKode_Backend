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

  const result = await runCode(sourceCode, language, customInput, timeLimitMs, memoryLimitKb);

  // Determine expected output to compare against
  let targetExpected = expectedOutput;
  if (targetExpected === undefined || targetExpected === null) {
    const inputNorm = (customInput || '').replace(/\r\n/g, '\n').trim();
    // 1. Try matching with examples
    const matchedEx = question.examples?.find(
      (ex) => (ex.input || '').replace(/\r\n/g, '\n').trim() === inputNorm
    );
    if (matchedEx) {
      targetExpected = matchedEx.output;
    } else {
      // 2. Try matching with visible test cases
      const matchedTc = question.testCases?.find(
        (tc) => !tc.isHidden && (tc.input || '').replace(/\r\n/g, '\n').trim() === inputNorm
      );
      if (matchedTc) {
        targetExpected = matchedTc.expectedOutput;
      }
    }
  }

  // Verdict validation against expected output
  let verdict = result.status;
  const actualNormalized = (result.stdout || '').replace(/\r\n/g, '\n').trim();

  if (result.status === SUBMISSION_STATUS.ACCEPTED && targetExpected !== undefined && targetExpected !== null) {
    const expectedNormalized = (targetExpected || '').replace(/\r\n/g, '\n').trim();
    if (actualNormalized === expectedNormalized) {
      verdict = SUBMISSION_STATUS.ACCEPTED;
    } else {
      verdict = SUBMISSION_STATUS.WRONG_ANSWER;
    }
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
};

module.exports = {
  executeCustomCode,
};

