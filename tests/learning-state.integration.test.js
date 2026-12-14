process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { runWithTenantContext } = require('../src/shared/context/tenantContext');
const StudentLearningState = require('../src/student/features/learning/models/StudentLearningState');
const { ensurePendingState, saveOnboardingChoice } = require('../src/student/features/learning/services/learningState.service');
const uri = process.env.LEARNING_STATE_TEST_MONGODB_URI;
const dbName = `learning_state_test_${process.pid}_${Date.now()}`;
const collegeId = new mongoose.Types.ObjectId();
const student = { _id: new mongoose.Types.ObjectId(), collegeId, role: 'student' };
let connected = false;
before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Only an isolated local MongoDB server is permitted.');
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await StudentLearningState.init();
});
after(async () => { if (connected) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); } });

test('only students can create pending state', async () => {
  await assert.rejects(ensurePendingState({ ...student, role: 'teacher' }), { statusCode: 403 });
  await assert.rejects(ensurePendingState({ ...student, collegeId: null }), { statusCode: 403 });
});

test('onboarding rejects forged level, malformed timezone and authoritative fields', async () => {
  const valid = { selectedLevel: 'unsure', preferredLanguage: 'python', programmingExperience: 'none',
    dailyStudyMinutes: 30, timezone: 'Asia/Kolkata', expectedVersion: 1 };
  for (const patch of [{ currentLevel: 'advanced' }, { badge: 'advanced' }, { selectedLevel: 'pro' },
    { timezone: 'invalid/timezone' }, { dailyStudyMinutes: 1.5 }]) {
    await assert.rejects(saveOnboardingChoice(student, { ...valid, ...patch }), { statusCode: 400 });
  }
});

test('concurrent first-login initialization is unique and preserves later placement', { skip: !uri }, async () => {
  await runWithTenantContext({ collegeId }, async () => {
    const states = await Promise.all(Array.from({ length: 8 }, () => ensurePendingState(student)));
    assert.equal(new Set(states.map(state => String(state._id))).size, 1);
    assert.equal(await StudentLearningState.countDocuments({ studentId: student._id }), 1);
    assert.equal(states[0].onboardingStatus, 'pending');
    assert.equal(states[0].currentLevel, null);
    assert.equal(states[0].fullQuestionBankUnlocked, false);
    const choice = { selectedLevel: 'unsure', preferredLanguage: 'python', programmingExperience: 'none',
      dailyStudyMinutes: 30, timezone: 'Asia/Kolkata', expectedVersion: 1 };
    const choices = await Promise.allSettled([saveOnboardingChoice(student, choice), saveOnboardingChoice(student, choice)]);
    assert.equal(choices.filter(result => result.status === 'fulfilled').length, 1);
    assert.equal(choices.find(result => result.status === 'rejected').reason.statusCode, 409);
    assert.equal((await StudentLearningState.findOne({ studentId: student._id })).stateVersion, 2);
    await StudentLearningState.updateOne({ studentId: student._id }, { $set: { onboardingStatus: 'completed', currentLevel: 'beginner', learningStage: 'foundation' } });
    const existing = await ensurePendingState(student);
    assert.equal(existing.onboardingStatus, 'completed');
    assert.equal(existing.learningStage, 'foundation');
  });
  await runWithTenantContext({ collegeId: new mongoose.Types.ObjectId() }, async () => {
    await assert.rejects(ensurePendingState(student), /TenantCrossAccessViolation/);
  });
});
