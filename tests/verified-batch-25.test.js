const test = require('node:test');
const assert = require('node:assert/strict');
const { specifications } = require('../src/scripts/question-manager/repairs/verifiedBatch25');
const { CURATED_QUESTIONS } = require('../src/scripts/question-manager/seed/curatedQuestions');
process.env.NODE_ENV = 'test';
const { runCodeDirect } = require('../src/shared/services/judgeService');
const { redis } = require('../src/shared/config/redis');
test.after(() => redis.disconnect());

for (const [slug, spec] of Object.entries(specifications)) {
  test(`${slug}: every original and prepared output matches the platform judge`, async () => {
    const base = CURATED_QUESTIONS.find((q) => q.slug === slug);
    assert.equal(new Set(spec.testCases.map((tc) => tc.input)).size, spec.testCases.length);
    const cases = [...base.testCases, ...spec.testCases];
    const results = await runCodeDirect(spec.referenceSolution, 'java', cases.map((tc) => tc.input));
    assert.equal(results.length, cases.length);
    for (let i = 0; i < results.length; i++) {
      assert.equal(results[i].status, 'accepted', `${slug} case ${i + 1}: ${results[i].stderr || results[i].compile_output || ''}`);
      assert.equal(results[i].stdout.trim(), cases[i].expectedOutput.trim(), `${slug} case ${i + 1}`);
    }
  });
}
