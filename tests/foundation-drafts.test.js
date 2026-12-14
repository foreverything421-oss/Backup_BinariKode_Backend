const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Question = require('../src/models/Question');
const { drafts } = require('../src/scripts/question-manager/drafts/foundationBatch.v1');
const { auditQuestion } = require('../src/scripts/question-manager/core/questionAudit');

test('original Foundation drafts validate, remain unpublished and protect non-sample cases', async () => {
  assert.equal(drafts.length, 2);
  assert.equal(new Set(drafts.map(draft => draft.slug)).size, 2);
  for (const draft of drafts) {
    assert.equal(draft.status, 'draft');
    assert.deepEqual(auditQuestion(draft).issues, []);
    assert.equal(draft.testCases.length, 12);
    assert.equal(draft.testCases.filter(testCase => testCase.disclosure === 'protected').length, 10);
    const question = new Question({ ...draft, collegeId: new mongoose.Types.ObjectId() });
    await question.validate();
    const publicView = question.toPublicDTO();
    assert.equal(publicView.testCases.length, 2);
    assert.equal(publicView.learning, undefined);
    assert.ok(!JSON.stringify(publicView).includes(draft.testCases[2].input));
    assert.ok(!JSON.stringify(publicView).includes(draft.testCases[2].expectedOutput));
  }
});
