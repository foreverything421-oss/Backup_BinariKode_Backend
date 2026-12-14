const { test } = require('node:test');
const assert = require('node:assert/strict');
const judgePath = require.resolve('../src/shared/services/judgeService');
require.cache[judgePath] = { id: judgePath, filename: judgePath, loaded: true, exports: {
  runCode: async () => ({ status: 'wrong_answer', stdout: 'SECRET-actual' }),
} };
const { verifyQuestionInSandbox } = require('../src/scripts/question-manager/core/sandboxVerifier');

test('failed protected verification never returns input or expected/actual output', async () => {
  const result = await verifyQuestionInSandbox({ title: 'Fixture', referenceSolution: 'trusted',
    testCases: [{ input: 'SECRET-input', expectedOutput: 'SECRET-expected', isHidden: true }] });
  assert.equal(result.passed, false);
  assert.ok(!JSON.stringify(result).includes('SECRET'));
});
