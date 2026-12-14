#!/usr/bin/env node
// Read-only release gate. This never enables student learning or changes data.
const fs = require('node:fs');
const { blueprints } = require('../shared/config/learning/curriculumBlueprints.v1');

function assessReadiness(inventory) {
  if (!inventory || inventory.reportVersion !== 1 || !Array.isArray(inventory.coverage) ||
      !inventory.summary || !Number.isInteger(inventory.summary.questionRecords)) throw new TypeError('Valid inventory report required');
  const checks = [
    { id: 'classification', passed: inventory.summary.missingClassification === 0 && inventory.summary.invalidClassification === 0 &&
      inventory.summary.reviewedClassification === inventory.summary.questionRecords,
    detail: { reviewed: inventory.summary.reviewedClassification, missing: inventory.summary.missingClassification, invalid: inventory.summary.invalidClassification } },
    { id: 'provenance', passed: inventory.summary.missingSourceOrLicenseRecord === 0,
      detail: { missingSourceOrLicenseRecord: inventory.summary.missingSourceOrLicenseRecord } },
    { id: 'objective_metadata_coverage', passed: inventory.coverage.length > 0 &&
      inventory.coverage.every(row => row.status === 'execution_validation_required'),
    detail: { total: inventory.coverage.length, gaps: inventory.coverage.filter(row => row.status === 'no_reviewed_coverage').length } },
    { id: 'curriculum_publication', passed: blueprints.every(blueprint => blueprint.status === 'published'),
      detail: { draft: blueprints.filter(blueprint => blueprint.status === 'draft').length } },
    { id: 'execution_validation', passed: false, detail: { status: inventory.summary.executionValidation || 'not_verified' } },
    { id: 'diagnostic_and_progression_journeys', passed: false, detail: { status: 'not_implemented' } },
    { id: 'dashboard_and_recovery', passed: false, detail: { status: 'not_implemented' } },
    { id: 'production_security_and_load', passed: false, detail: { status: 'not_verified' } },
  ];
  return { status: checks.every(check => check.passed) ? 'ready' : 'blocked', inventoryRecords: inventory.summary.questionRecords,
    checks, note: 'A passing metadata check is not proof of question correctness or deployment readiness.' };
}

if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 2 || args[0] !== '--inventory') throw new TypeError('Usage: learning-readiness.js --inventory PATH');
    const result = assessReadiness(JSON.parse(fs.readFileSync(args[1], 'utf8')));
    console.log(JSON.stringify(result, null, 2));
    if (result.status !== 'ready') process.exitCode = 2;
  } catch (error) {
    console.error(JSON.stringify({ error: 'Readiness check failed', type: error.name }));
    process.exitCode = 1;
  }
}

module.exports = { assessReadiness };
