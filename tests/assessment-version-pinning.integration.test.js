process.env.NODE_ENV = 'test';
process.env.ENABLE_SHARED_QUESTION_BANK = 'true';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
// Deterministic fake judge: echoes "answer:<input>". Simulated execution only; not Judge0.
const judgePath = require.resolve('../src/shared/services/judgeService');
const judged = [];
require.cache[judgePath] = { id: judgePath, filename: judgePath, loaded: true, exports: {
  runBatch: async (code, _lang, inputs) => { judged.push(inputs); return inputs.map(i => ({ status: 'accepted', stdout: `answer:${i}`, executionTimeMs: 1 })); },
  runSingle: async (code, _lang, input) => ({ status: 'accepted', stdout: `answer:${input}`, executionTimeMs: 1 }),
} };
const quotaPath = require.resolve('../src/shared/services/usageMeter');
require.cache[quotaPath] = { id: quotaPath, filename: quotaPath, loaded: true, exports: { checkAndIncrementJudgeRuns: async () => {} } };
const events = require('../src/shared/services/notificationEvents');
events.assessmentAssigned = async () => {}; events.proctoringViolation = async () => {};
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('active assessments stay pinned to the global version they were created with', { skip: !uri }, async t => {
  await mongoose.connect(uri, { dbName: `assessment_pin_${process.pid}_${Date.now()}`, directConnection: true });
  const { runWithTenantContext, runAsPlatform } = require('../src/shared/context/tenantContext');
  const MasterQuestion = require('../src/models/MasterQuestion');
  const Assessment = require('../src/models/Assessment');
  const User = require('../src/models/User');
  const teacherService = require('../src/teacher/features/assessment-management/services/teacherAssessment.service');
  const studentService = require('../src/student/features/assessment/services/studentAssessment.service');
  const globalService = require('../src/platform/services/globalQuestion.service');
  const collegeId = new mongoose.Types.ObjectId();
  const teacher = { _id: new mongoose.Types.ObjectId(), collegeId, role: 'teacher' };
  const mkStudent = () => ({ _id: new mongoose.Types.ObjectId(), collegeId, role: 'student' });
  const s1 = mkStudent(), s2 = mkStudent();
  await User.collection.insertMany([{ ...teacher, fullName: 'T' }, { ...s1, fullName: 'S1' }, { ...s2, fullName: 'S2' }]);
  const tenant = fn => runWithTenantContext({ collegeId }, fn);
  const root = { _id: new mongoose.Types.ObjectId(), role: 'super_admin' };
  const master = await MasterQuestion.create({ masterQuestionId: 'mq_pin-demo', title: 'Pinned Demo', slug: 'pinned-demo',
    description: 'Echo the answer with the required prefix for each input.', difficulty: 'Easy',
    status: 'published', publicationState: 'approved', accessClass: 'public_practice',
    testCases: [{ input: 'x', expectedOutput: 'answer:x', disclosure: 'protected' }] });
  const mk = title => tenant(() => teacherService.createAssessment(teacher, { title, startTime: new Date(Date.now() - 60_000),
    endTime: new Date(Date.now() + 3_600_000), durationMinutes: 30, resultsVisibility: 'immediate',
    proctoringConfig: { forceFullscreen: false, maxWarnings: 0 }, questions: [{ questionId: String(master._id), points: 40 }] }));
  const active = await mk('Active before update');
  const pin = active.questionSnapshots[0];
  assert.equal(pin.version, 1); assert.equal(pin.questionRef.masterQuestionId, 'mq_pin-demo'); assert.equal(pin.points, 40);
  assert.equal(pin.frozenContent.referenceSolutions, undefined);

  await t.test('before update: student starts and autosaves', () => tenant(async () => {
    const ws = await studentService.startAssessment(s1._id, active._id, s1);
    assert.equal(ws.questions.length, 1);
    assert.ok(!JSON.stringify(ws).includes('answer:x'), 'protected expected output must not reach the workspace');
    await studentService.autosaveDraft(s1._id, active._id, { questionId: String(ws.questions[0]._id), code: 'draft v1', language: 'python' });
  }));

  await t.test('during: super admin unpublishes and rewrites tests (v2)', async () => {
    const v2 = await globalService.update(root, 'mq_pin-demo', { expectedVersion: 1, status: 'draft',
      testCases: [{ input: 'x', expectedOutput: 'CHANGED:x', disclosure: 'protected' }] });
    assert.equal(v2.version, 2);
    assert.equal(v2.testCases[0].expectedOutput, 'CHANGED:x');
  });

  await t.test('after update: resume, grade and results still use the pinned v1', () => tenant(async () => {
    const resumed = await studentService.startAssessment(s1._id, active._id, s1);
    assert.equal(resumed.questions.length, 1);
    const saved = JSON.stringify(resumed);
    assert.ok(saved.includes('draft v1'), 'autosaved draft must survive resume');
    assert.ok(!saved.includes('CHANGED:x'));
    const result = await studentService.submitAssessment(s1._id, active._id, s1, { finalCodes: { [String(resumed.questions[0]._id)]: { code: 'final v1', language: 'python' } } });
    assert.ok(judged.length > 0 && judged.flat().includes('x'), 'the pinned tests must actually be judged');
    assert.equal(result.totalScore, 40, JSON.stringify(result).slice(0, 400));
    assert.equal(result.maxScore, 40);
    assert.ok(!JSON.stringify(result).match(/CHANGED:x|answer:x/));
    const again = await studentService.submitAssessment(s1._id, active._id, s1, {});
    assert.equal(again.totalScore, 40);
    const stored = await Assessment.findById(active._id).lean();
    assert.equal(stored.questionSnapshots[0].version, 1);
    assert.equal(stored.questionSnapshots[0].frozenContent.testCases[0].expectedOutput, 'answer:x');
  }));

  await t.test('assessments created after the update pin the new version and respect publication state', async () => {
    // v2 is a draft, so it can no longer be selected for a new assessment.
    await assert.rejects(mk('After unpublish'), /not public practice content/);
  });
});
