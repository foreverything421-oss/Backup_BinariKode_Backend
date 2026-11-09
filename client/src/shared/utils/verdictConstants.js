/**
 * Code evaluation verdict constants and formatting helpers.
 */

export const VERDICTS = {
  ACCEPTED: 'accepted',
  WRONG_ANSWER: 'wrong_answer',
  COMPILE_ERROR: 'compile_error',
  TIME_LIMIT_EXCEEDED: 'time_limit_exceeded',
  MEMORY_LIMIT_EXCEEDED: 'memory_limit_exceeded',
  RUNTIME_ERROR: 'runtime_error',
  INTERNAL_ERROR: 'internal_error',
};

export const VERDICT_LABELS = {
  [VERDICTS.ACCEPTED]: 'Accepted',
  [VERDICTS.WRONG_ANSWER]: 'Wrong Answer',
  [VERDICTS.COMPILE_ERROR]: 'Compile Error',
  [VERDICTS.TIME_LIMIT_EXCEEDED]: 'Time Limit Exceeded',
  [VERDICTS.MEMORY_LIMIT_EXCEEDED]: 'Memory Limit Exceeded',
  [VERDICTS.RUNTIME_ERROR]: 'Runtime Error',
  [VERDICTS.INTERNAL_ERROR]: 'Internal Error',
};

export const formatExecutionTime = (ms) => {
  if (ms == null) return '—';
  return `${ms}ms`;
};

export const formatMemory = (kb) => {
  if (kb == null) return '—';
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
};
