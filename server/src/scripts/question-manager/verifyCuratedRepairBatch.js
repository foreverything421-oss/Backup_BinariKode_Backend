#!/usr/bin/env node
// Verification only. These reviewed repository references are trusted input; no student code is run here.
const { specifications } = require('./repairs/fiveSimpleProblems');
const { specifications: verifiedBatchSpecifications } = require('./repairs/verifiedBatch25');
const { runCodeDirect } = require('../../shared/services/judgeService');
const { auditQuestion } = require('./core/questionAudit');

async function verify() {
  const results = [];
  const batches = [
    ...Object.entries(specifications).map(([title, spec]) => ({ title, spec, language: 'python' })),
    ...Object.values(verifiedBatchSpecifications).map(spec => ({ title: spec.title, spec, language: 'java' })),
  ];
  for (const { title, spec, language } of batches) {
    const tests = spec.testCases || [];
    const inputs = new Set(tests.map(test => test.input));
    if (!spec.referenceSolution || tests.length < 8 || inputs.size !== tests.length ||
        tests.some(test => typeof test.expectedOutput !== 'string' || !test.expectedOutput.trim())) {
      results.push({ title, status: 'blocked', reason: 'Incomplete reference or test coverage' });
      continue;
    }
    const quality = spec.inputFormat ? auditQuestion({ title, ...spec }).issues : ['statement_review_required'];
    // This legacy repair spec stores all cases as hidden; examples are reviewed separately.
    const actual = await runCodeDirect(spec.referenceSolution, language, tests.map(test => test.input));
    const failures = tests.flatMap((test, index) => {
      const run = actual[index];
      return run?.status === 'accepted' && String(run.stdout || '').trim() === test.expectedOutput.trim() ? [] : [index + 1];
    });
    results.push({ title, language, status: failures.length ? 'failed' : 'reference_passed', testCount: tests.length,
      failedCaseNumbers: failures, qualityFlags: quality, execution: 'trusted local development runner',
      otherLanguages: 'not_verified', licensing: 'not_verified', publication: 'not_approved' });
  }
  return results;
}

if (require.main === module) verify().then(results => {
  console.log(JSON.stringify(results));
  if (results.some(result => result.status !== 'reference_passed')) process.exitCode = 1;
}).catch(error => {
  console.error(JSON.stringify({ error: 'Verification failed', type: error.name }));
  process.exitCode = 1;
}).finally(() => require('../../shared/config/redis').redis.disconnect());

module.exports = { verify };
