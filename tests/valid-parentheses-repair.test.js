const test = require('node:test');
const assert = require('node:assert/strict');
const { inputs, stackValid, reductionValid, testCases, referenceSolution } = require('../src/scripts/question-manager/repairs/validParentheses');
process.env.NODE_ENV = 'test';
const { runCodeDirect } = require('../src/shared/services/judgeService');
const { redis } = require('../src/shared/config/redis');
test.after(() => redis.disconnect());

test('independent bracket oracles and Java reference agree on all prepared cases', async () => {
  assert.equal(new Set(inputs).size, inputs.length);
  assert.ok(inputs.every((s) => s.length >= 1 && s.length <= 10000));
  for (const input of inputs) assert.equal(stackValid(input), reductionValid(input), input.slice(0, 60));
  const results = await runCodeDirect(referenceSolution, 'java', testCases.map((tc) => tc.input));
  assert.equal(results.length, testCases.length);
  for (let i = 0; i < results.length; i++) {
    assert.equal(results[i].status, 'accepted', `case ${i + 1}: ${results[i].stderr || results[i].compile_output || ''}`);
    assert.equal(results[i].stdout.trim(), testCases[i].expectedOutput, `case ${i + 1}`);
  }
});
