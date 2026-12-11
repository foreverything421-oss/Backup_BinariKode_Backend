const test = require('node:test');
const assert = require('node:assert/strict');
const { specifications } = require('../src/scripts/question-manager/repairs/secondCuratedBatch');
const { CURATED_QUESTIONS } = require('../src/scripts/question-manager/seed/curatedQuestions');
process.env.NODE_ENV = 'test';
const { runCodeDirect } = require('../src/shared/services/judgeService');
const { redis } = require('../src/shared/config/redis');
test.after(() => redis.disconnect());

for (const [slug, spec] of Object.entries(specifications)) {
  test(`${slug}: original and new outputs match the Java reference`, async () => {
    assert.equal(new Set(spec.inputs).size, spec.inputs.length);
    const base = CURATED_QUESTIONS.find((q) => q.slug === slug);
    const cases = [...base.testCases, ...spec.testCases];
    const results = await runCodeDirect(spec.referenceSolution, 'java', cases.map((tc) => tc.input));
    assert.equal(results.length, cases.length);
    for (let i = 0; i < results.length; i++) {
      assert.equal(results[i].status, 'accepted', `case ${i + 1}: ${results[i].stderr || results[i].compile_output || ''}`);
      assert.equal(results[i].stdout.trim(), cases[i].expectedOutput.trim(), `case ${i + 1}`);
    }
  });
}
