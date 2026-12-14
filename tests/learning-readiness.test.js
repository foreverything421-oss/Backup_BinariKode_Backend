const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { assessReadiness } = require('../src/scripts/learning-readiness');

test('release check stays blocked even when metadata alone appears complete', () => {
  const inventory = { reportVersion: 1, summary: { questionRecords: 1, missingClassification: 0, invalidClassification: 0,
    reviewedClassification: 1, missingSourceOrLicenseRecord: 0, executionValidation: 'not_performed' },
  coverage: [{ status: 'execution_validation_required' }] };
  const result = assessReadiness(inventory);
  assert.equal(result.status, 'blocked');
  assert.equal(result.checks.find(check => check.id === 'classification').passed, true);
  assert.equal(result.checks.find(check => check.id === 'execution_validation').passed, false);
  assert.equal(result.checks.find(check => check.id === 'curriculum_publication').passed, false);
  assert.throws(() => assessReadiness({}));
});

test('CLI exits blocked without exposing question content from measured inventory', () => {
  const file = path.resolve(__dirname, '../.local/question-audits/phase-2-inventory-20261213.json');
  const result = spawnSync(process.execPath, [path.resolve(__dirname, '../src/scripts/learning-readiness.js'), '--inventory', file], { encoding: 'utf8' });
  assert.equal(result.status, 2, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.inventoryRecords, 8103);
  assert.equal(report.status, 'blocked');
  assert.ok(!result.stdout.includes('testCases'));
  assert.ok(!result.stdout.includes('expectedOutput'));
});
