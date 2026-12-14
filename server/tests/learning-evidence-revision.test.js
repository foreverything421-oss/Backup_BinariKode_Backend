const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { scoreVerifiedAttempt, masteryEstimate } = require('../src/student/features/learning/services/evidenceRules');
const { nextRevision } = require('../src/student/features/learning/services/revisionRules');
const RevisionSchedule = require('../src/student/features/learning/models/RevisionSchedule');

test('verified scoring cannot turn technical failures or assisted debugging into independent mastery', () => {
  assert.equal(scoreVerifiedAttempt({ status: 'internal_error' }).score, null);
  assert.equal(scoreVerifiedAttempt({ status: 'wrong_answer' }).score, 0);
  const assisted = scoreVerifiedAttempt({ status: 'accepted', assistedDebugging: true, unseenAssessment: true, submissionCount: 2 });
  assert.equal(assisted.usableForMastery, false);
  assert.equal(assisted.reason, 'assisted_practice');
  const independent = scoreVerifiedAttempt({ status: 'accepted', unseenAssessment: true, submissionCount: 1 });
  assert.equal(independent.usableForMastery, true);
  assert.equal(independent.provisional, true);
  assert.equal(independent.score, 100);
  assert.throws(() => scoreVerifiedAttempt({ status: 'forged' }));
});

test('mastery normalizes missing components and requires distinct independent evidence', () => {
  assert.equal(masteryEstimate({}).status, 'not_assessed');
  assert.deepEqual(masteryEstimate({ practiceScore: 90 }).score, 90);
  assert.equal(masteryEstimate({ practiceScore: 100, assessmentScore: 100, revisionScore: 100,
    independentQuestions: 1, assessmentPassed: true }).status, 'proficient');
  assert.equal(masteryEstimate({ practiceScore: 90, assessmentScore: 90, revisionScore: 90,
    independentQuestions: 3, assessmentPassed: true }).status, 'mastered');
  assert.equal(masteryEstimate({ practiceScore: NaN }).status, 'not_assessed');
});

test('revision advances and resets within bounds using UTC instants', async () => {
  const at = new Date('2026-12-13T18:30:00.000Z');
  const first = nextRevision(null, 90, at);
  assert.equal(first.stage, 0);
  assert.equal(first.dueAt.toISOString(), '2026-12-14T18:30:00.000Z');
  assert.equal(nextRevision(first, 90, at).intervalDays, 3);
  assert.equal(nextRevision({ stage: 4 }, 90, at).intervalDays, 30);
  assert.equal(nextRevision({ stage: 4 }, 40, at).intervalDays, 1);
  assert.throws(() => nextRevision(null, NaN));
  const record = new RevisionSchedule({ collegeId: new mongoose.Types.ObjectId(), studentId: new mongoose.Types.ObjectId(),
    sourceQuestionId: new mongoose.Types.ObjectId(), objectiveId: 'arrays.rotation.apply', patternId: 'rotation', ...first });
  await record.validate();
});
