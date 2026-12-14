const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const globalService = require('../src/platform/services/globalQuestion.service');
const QuestionAvailabilityOverride = require('../src/models/QuestionAvailabilityOverride');
const { canAccessPublicBank, canAccessStructuredLearning } = require('../src/shared/policies/learnerEntitlement');
const { toSafeDTO, isGlobalPublic } = require('../src/shared/services/questionResolver');
after(() => { try { require('../src/shared/config/redis').redis.disconnect(); } catch {} });

test('global mutation service rejects every non-platform role before database access', async () => {
  for (const role of ['student', 'teacher', 'hod', 'college_admin', 'admin']) {
    const actor = { _id: new mongoose.Types.ObjectId(), role };
    await assert.rejects(globalService.create(actor, {}), /super admin/);
    await assert.rejects(globalService.update(actor, 'mq_any', {}), /super admin/);
    await assert.rejects(globalService.get(actor, 'mq_any'), /super admin/);
    await assert.rejects(globalService.list(actor), /super admin/);
  }
});

test('availability overrides cannot carry mutable question content', async () => {
  const override = new QuestionAvailabilityOverride({ collegeId: new mongoose.Types.ObjectId(),
    masterQuestionId: 'mq_any', available: false, reason: 'approved exclusion',
    approvedBy: new mongoose.Types.ObjectId(), approvedAt: new Date() });
  assert.throws(() => override.set('description', 'replacement'), /not in schema/);
  assert.throws(() => override.set('testCases', []), /not in schema/);
  await override.validate();
});

test('free and premium share public bank access while progression remains independent', () => {
  const free = { _id: 'free', accountType: 'independent', subscriptionTier: 'free' };
  const premium = { _id: 'premium', accountType: 'independent', subscriptionTier: 'premium' };
  assert.equal(canAccessPublicBank(free), true);
  assert.equal(canAccessPublicBank(premium), true);
  const prior = process.env.ENABLE_PERSONALIZED_LEARNING;
  process.env.ENABLE_PERSONALIZED_LEARNING = 'true';
  try {
    assert.equal(canAccessStructuredLearning(free), false);
    assert.equal(canAccessStructuredLearning(premium), true);
  } finally {
    if (prior === undefined) delete process.env.ENABLE_PERSONALIZED_LEARNING;
    else process.env.ENABLE_PERSONALIZED_LEARNING = prior;
  }
});

test('public DTO excludes protected tests, solutions and reserved content', () => {
  const master = { masterQuestionId: 'mq_any', kind: 'programming', status: 'published',
    publicationState: 'approved', accessClass: 'public_practice', title: 'Example',
    testCases: [{ input: 'hidden secret', expectedOutput: 'hidden answer', disclosure: 'protected' }],
    referenceSolutions: { python: 'secret code' } };
  assert.equal(isGlobalPublic(master), true);
  const dto = toSafeDTO({ source: 'global', question: master, routeId: master.masterQuestionId,
    questionRef: { kind: 'global', masterQuestionId: master.masterQuestionId, version: 1 } });
  assert.doesNotMatch(JSON.stringify(dto), /hidden secret|hidden answer|secret code/);
  assert.equal(isGlobalPublic({ ...master, accessClass: 'reserved_assessment' }), false);
});

test('legacy_grandfathered grants practice access only; other states and reserved content stay closed', () => {
  const { PRACTICE_PUBLICATION_STATES, isPracticeState } = require('../src/shared/policies/practiceAccess');
  const base = { masterQuestionId: 'mq_x', kind: 'programming', status: 'published', accessClass: 'public_practice' };
  assert.equal(isGlobalPublic({ ...base, publicationState: 'legacy_grandfathered' }), true);
  assert.equal(isGlobalPublic({ ...base, publicationState: 'approved' }), true);
  for (const state of ['draft', 'pending_review', 'rejected', 'quarantined']) {
    assert.equal(isGlobalPublic({ ...base, publicationState: state }), false, state);
  }
  assert.equal(isGlobalPublic({ ...base, publicationState: 'legacy_grandfathered', accessClass: 'reserved_assessment' }), false);
  assert.equal(isGlobalPublic({ ...base, publicationState: 'legacy_grandfathered', status: 'draft' }), false);
  assert.deepEqual([...PRACTICE_PUBLICATION_STATES], ['approved', 'legacy_grandfathered']);
  assert.equal(isPracticeState('quarantined'), false);
});
