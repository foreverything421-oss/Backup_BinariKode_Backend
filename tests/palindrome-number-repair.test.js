const test = require('node:test');
const assert = require('node:assert/strict');
const { values, testCases, referenceSolution } = require('../src/scripts/question-manager/repairs/palindromeNumber');
process.env.NODE_ENV = 'test';
const { runCodeDirect } = require('../src/shared/services/judgeService');
const { redis } = require('../src/shared/config/redis');
test.after(() => redis.disconnect());

test('all prepared outputs match the independent Java reference in the platform judge', async () => {
  assert.equal(new Set(values).size, values.length);
  assert.ok(values.every((n) => n >= -2147483648 && n <= 2147483647));
  const results = await runCodeDirect(referenceSolution, 'java', testCases.map((tc) => tc.input));
  assert.equal(results.length, testCases.length);
  for (let i = 0; i < results.length; i++) {
    assert.equal(results[i].status, 'accepted', `case ${i + 1}: ${results[i].stderr || results[i].compile_output || ''}`);
    assert.equal(results[i].stdout.trim(), testCases[i].expectedOutput, `case ${i + 1}`);
  }
});
