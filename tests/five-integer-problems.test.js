const test = require('node:test');
const assert = require('node:assert/strict');
const { specifications } = require('../src/scripts/question-manager/repairs/fiveIntegerProblems');
process.env.NODE_ENV = 'test';
const { runCodeDirect } = require('../src/shared/services/judgeService');
const { redis } = require('../src/shared/config/redis');
test.after(() => redis.disconnect());

for (const [title, spec] of Object.entries(specifications)) {
  test(`${title}: independent answers match the Python reference in the platform judge`, async () => {
    assert.equal(new Set(spec.testCases.map((tc) => tc.input)).size, spec.testCases.length);
    const results = await runCodeDirect(spec.referenceSolution, 'python', spec.testCases.map((tc) => tc.input));
    assert.equal(results.length, spec.testCases.length);
    for (let i = 0; i < results.length; i++) {
      assert.equal(results[i].status, 'accepted', `${title} case ${i + 1}: ${results[i].stderr || results[i].compile_output || ''}`);
      assert.equal(results[i].stdout.trim(), spec.testCases[i].expectedOutput, `${title} case ${i + 1}`);
    }
  });
}
