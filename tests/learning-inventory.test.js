const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildInventory } = require('../src/scripts/question-manager/core/learningInventory');
const fixture = (changes = {}) => ({ _id: 'one', collegeId: 'tenant-a', title: 'Left Rotate Array', description: 'SECRET statement',
  difficulty: 'Easy', status: 'published', tags: ['array'], constraints: ['1 <= n <= 100'], examples: [],
  testCases: [{ input: 'SECRET-input', expectedOutput: 'SECRET-output', disclosure: 'protected' }], referenceSolution: 'SECRET-solution', ...changes });

test('inventory reports every requirement and objective per tenant without protected content', () => {
  const report = buildInventory([fixture()], [{ collegeId: 'tenant-b', id: 'mcq', text: 'SECRET-MCQ', correctAnswer: 'SECRET-answer' }]);
  assert.equal(report.coverage.length, 466);
  assert.equal(report.requiredQuestions.length, 772);
  assert.equal(report.summary.missingClassification, 1);
  assert.equal(report.summary.mcqItems, 1);
  assert.ok(report.coverage.every(row => row.status === 'no_reviewed_coverage'));
  assert.ok(report.requiredQuestions.every(row => row.decision === 'not_validated'));
  assert.ok(!JSON.stringify(report).includes('SECRET'));
  assert.equal(report.questions[0].caseCounts.protected, 1);
  assert.ok(report.questions[0].classificationSuggestion.topicIds.includes('arrays'));
});

test('duplicates are tenant-scoped candidates and title matches never claim validation', () => {
  const report = buildInventory([fixture(), fixture({ _id: 'two' }), fixture({ _id: 'three', collegeId: 'tenant-b' })]);
  assert.equal(report.duplicateCandidates.title.length, 1);
  assert.equal(report.duplicateCandidates.title[0].length, 2);
  assert.equal(report.duplicateCandidates.crossTenantContract.length, 1);
  assert.ok(report.requiredQuestions.some(row => row.status === 'title_match_needs_validation'));
  assert.ok(report.requiredQuestions.some(row => row.status === 'no_candidate_found'));
});

test('only valid reviewed published metadata counts toward provisional coverage', () => {
  const learning = { taxonomyVersion: 1, level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays', secondaryTopicIds: [],
    subtopicIds: ['arrays.rotation'], objectiveIds: ['arrays.rotation.apply'], patternIds: ['rotation'], prerequisiteIds: [], difficultyScore: 3,
    estimatedTimeMinutes: 15, usage: ['revision'], pool: 'public_practice', reviewStatus: 'reviewed' };
  const report = buildInventory([fixture({ learning }), fixture({ _id: 'draft', learning: { ...learning, reviewStatus: 'draft' } }),
    fixture({ _id: 'invalid', learning: { ...learning, level: 'advanced' } }), fixture({ _id: 'archived', status: 'archived', learning })]);
  assert.equal(report.summary.invalidClassification, 1);
  assert.equal(report.summary.draftClassification, 1);
  const rotation = report.coverage.find(row => row.subtopicId === 'arrays.rotation');
  assert.equal(rotation.reviewedMetadataCounts.Easy, 1);
  assert.equal(rotation.reviewedMetadataCounts.revision, 1);
  assert.equal(rotation.status, 'execution_validation_required');
});

test('offline CLI creates restricted reports and refuses to overwrite existing files', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'binarikode-inventory-'));
  try {
    const input = path.join(directory, 'input.json'), output = path.join(directory, 'report.json');
    fs.writeFileSync(input, JSON.stringify({ questions: [fixture()] }));
    const args = [path.resolve(__dirname, '../src/scripts/question-manager/inventory.js'), '--input', input, '--output', output];
    const first = spawnSync(process.execPath, args, { encoding: 'utf8' });
    assert.equal(first.status, 0, first.stderr);
    assert.equal(fs.statSync(output).mode & 0o777, 0o600);
    assert.ok(!fs.readFileSync(output, 'utf8').includes('SECRET'));
    assert.equal(spawnSync(process.execPath, args).status, 1);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});
