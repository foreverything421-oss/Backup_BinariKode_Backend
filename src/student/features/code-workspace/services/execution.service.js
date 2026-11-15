const Question = require('../../../../models/Question');
const ApiError = require('../../../../shared/utils/ApiError');
const { runCode } = require('../../../../shared/services/judgeService');

const executeCustomCode = async (questionId, { sourceCode, language = 'java', customInput = '' }) => {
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

  return {
    stdout: result.stdout,
    stderr: result.stderr,
    compile_output: result.compile_output,
    status: result.status,
    executionTimeMs: result.executionTimeMs,
  };
};

module.exports = {
  executeCustomCode,
};

