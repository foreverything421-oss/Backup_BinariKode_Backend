const test = require('node:test');
const assert = require('node:assert/strict');
const { cases, referenceSolution } = require('../src/scripts/question-manager/repairs/searchRotatedArray');
process.env.NODE_ENV = 'test';
const { runCodeDirect } = require('../src/shared/services/judgeService');
const { redis } = require('../src/shared/config/redis');
test.after(() => redis.disconnect());

test('independent linear-search answers match the binary-search Java solution in the judge', async () => {
  assert.equal(new Set(cases.map((tc) => tc.input)).size, cases.length);
  const results = await runCodeDirect(referenceSolution, 'java', cases.map((tc) => tc.input));
  assert.equal(results.length, cases.length);
  for (let i = 0; i < results.length; i++) {
    assert.equal(results[i].status, 'accepted', `case ${i + 1}: ${results[i].stderr || results[i].compile_output || ''}`);
    assert.equal(results[i].stdout.trim(), cases[i].expectedOutput, `case ${i + 1}`);
  }
});
