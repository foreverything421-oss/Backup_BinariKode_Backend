const test = require('node:test');
const assert = require('node:assert/strict');
const { specifications } = require('../src/scripts/question-manager/repairs/nextCuratedBatch');
process.env.NODE_ENV = 'test';
const { runCodeDirect } = require('../src/shared/services/judgeService');
const { redis } = require('../src/shared/config/redis');
test.after(() => redis.disconnect());

for (const [slug, spec] of Object.entries(specifications)) {
  test(`${slug}: independent outputs match the Java reference in the platform judge`, async () => {
    assert.equal(new Set(spec.inputs).size, spec.inputs.length);
    const results = await runCodeDirect(spec.referenceSolution, 'java', spec.inputs);
    assert.equal(results.length, spec.testCases.length);
    for (let i = 0; i < results.length; i++) {
      assert.equal(results[i].status, 'accepted', `case ${i + 1}: ${results[i].stderr || results[i].compile_output || ''}`);
      assert.equal(results[i].stdout.trim(), spec.testCases[i].expectedOutput.trim(), `case ${i + 1}`);
    }
  });
}
