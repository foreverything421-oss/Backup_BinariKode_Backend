process.env.NODE_ENV = 'test';
const { test, after, before } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { runWithTenantContext } = require('../src/shared/context/tenantContext');
const events = require('../src/shared/services/notificationEvents');
events.assessmentAssigned = async () => {};
events.proctoringViolation = async () => {};
const teacherService = require('../src/teacher/features/assessment-management/services/teacherAssessment.service');
const studentService = require('../src/student/features/assessment/services/studentAssessment.service');
const Assessment = require('../src/models/Assessment');
const Session = require('../src/models/AssessmentSession');
const User = require('../src/models/User');
const { finalizeExpiredSectionAssessments } = require('../src/shared/jobs/assessmentJobs');
const uri = process.env.ASSESSMENT_TEST_MONGODB_URI;
const dbName = `assessment_test_${process.pid}_${Date.now()}`;
const collegeId = new mongoose.Types.ObjectId();
const teacher = { _id: new mongoose.Types.ObjectId(), collegeId, role: 'teacher' };
const student = { _id: new mongoose.Types.ObjectId(), collegeId, role: 'student' };
const tenant = (callback) => runWithTenantContext({ collegeId }, callback);
const sections = () => [{ id: 's1', title: 'MCQ section', type: 'mcq', questions: [{
  id: 'q1', text: 'Pick A', points: 20, answerMode: 'single',
  options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], correctOptionIds: ['a'],
}] }];
const payload = () => ({ title: 'Section assessment', startTime: new Date(Date.now() - 1000),
  endTime: new Date(Date.now() + 3600000), durationMinutes: 30, sections: sections(),
  resultsVisibility: 'immediate', proctoringConfig: { forceFullscreen: false, maxWarnings: 0 },
});

before(async () => {
  if (!uri) return;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(uri)) throw new Error('Use an isolated local MongoDB URI without a database name.');
  await mongoose.connect(uri, { dbName, directConnection: true, serverSelectionTimeoutMS: 5000 });
  await User.collection.insertMany([{ ...teacher, fullName: 'Teacher' }, { ...student, fullName: 'Student' }]);
});
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  require('../src/shared/config/redis').redis.disconnect();
});

test('section assessments with real MongoDB', { skip: !uri }, async (t) => {
  await t.test('publish, start, save, restore and submit MCQ-only assessment', () => tenant(async () => {
    const assessment = await teacherService.createAssessment(teacher, payload());
    const workspace = await studentService.startAssessment(student._id, assessment._id, student);
    assert.equal(workspace.sections[0].questions[0].correctOptionIds, undefined);
    assert.equal(workspace.questions.length, 0);
    await studentService.autosaveDraft(student._id, assessment._id, { questionId: 'q1', selectedOptionIds: ['a'] });
    const restored = await studentService.startAssessment(student._id, assessment._id, student);
    assert.deepEqual(restored.mcqAnswers[0].selectedOptionIds, ['a']);
    const result = await studentService.submitAssessment(student._id, assessment._id, student, {});
    assert.equal(result.totalScore, 20); assert.equal(result.maxScore, 20);
    const repeated = await studentService.submitAssessment(student._id, assessment._id, student, {});
    assert.equal(repeated.totalScore, 20); assert.equal(repeated.status, 'submitted');
    await assert.rejects(studentService.autosaveDraft(student._id, assessment._id, { questionId: 'q1', selectedOptionIds: [] }), { statusCode: 403 });
    const changedSections = sections(); changedSections[0].questions[0].correctOptionIds = ['b'];
    await assert.rejects(teacherService.updateTeacherAssessment(teacher, assessment._id, { sections: changedSections }), { statusCode: 400 });
    const results = await teacherService.getAssessmentResults(teacher, assessment._id);
    assert.equal(results.results[0].mcqResults[0].score, 20);
  }));

  await t.test('database lock rejects competing writers even without Redis', () => tenant(async () => {
    const assessment = await teacherService.createAssessment(teacher, payload());
    await studentService.startAssessment(student._id, assessment._id, student);
    await Session.updateOne({ assessmentId: assessment._id }, { $set: { mutationToken: 'other-server', mutationLockUntil: new Date(Date.now() + 60000) } });
    await assert.rejects(studentService.submitAssessment(student._id, assessment._id, student, {}), { statusCode: 409 });
    await Session.updateOne({ assessmentId: assessment._id }, { $set: { mutationLockUntil: new Date(0) } });
    const result = await studentService.submitAssessment(student._id, assessment._id, student, {});
    assert.equal(result.totalScore, 0);
  }));

  await t.test('mixed sections and legacy coding exams retain snapshots and grade unanswered code', () => tenant(async () => {
    const Question = require('../src/models/Question');
    const questionId = new mongoose.Types.ObjectId();
    await Question.collection.insertOne({ _id: questionId, collegeId, createdBy: teacher._id,
      title: 'Example coding question', description: 'Print input.', difficulty: 'Easy',
      testCases: [{ input: '1', expectedOutput: '1', isHidden: true }], starterCode: {},
    });
    for (const mixed of [true, false]) {
      const data = payload();
      if (mixed) data.sections.push({ id: 'code', title: 'Programming', type: 'programming', questions: [{ questionId: String(questionId), points: 50 }] });
      else { delete data.sections; data.questions = [{ questionId: String(questionId), points: 50 }]; }
      const assessment = await teacherService.createAssessment(teacher, data);
      const workspace = await studentService.startAssessment(student._id, assessment._id, student);
      assert.equal(workspace.questions.length, 1);
      assert.equal(workspace.questions[0].testCases, undefined);
      const result = await studentService.submitAssessment(student._id, assessment._id, student, mixed ? { finalMcqAnswers: [{ questionId: 'q1', selectedOptionIds: ['a'] }] } : {});
      assert.equal(result.totalScore, mixed ? 20 : 0);
      assert.equal(result.maxScore, mixed ? 70 : 50);
      assert.equal(result.submissions[0].sourceCode, '');
    }
  }));

  await t.test('cross-tenant and other-student access fails', () => tenant(async () => {
    const assessment = await teacherService.createAssessment(teacher, payload());
    await studentService.startAssessment(student._id, assessment._id, student);
    await assert.rejects(studentService.autosaveDraft(new mongoose.Types.ObjectId(), assessment._id, { questionId: 'q1', selectedOptionIds: ['a'] }), { statusCode: 404 });
    await runWithTenantContext({ collegeId: new mongoose.Types.ObjectId() }, async () => {
      await assert.rejects(studentService.submitAssessment(student._id, assessment._id, student, {}), { statusCode: 404 });
    });
  }));

  await t.test('results remain private until release', () => tenant(async () => {
    const assessment = await teacherService.createAssessment(teacher, { ...payload(), resultsVisibility: 'manual' });
    await studentService.startAssessment(student._id, assessment._id, student);
    const result = await studentService.submitAssessment(student._id, assessment._id, student, { finalMcqAnswers: [{ questionId: 'q1', selectedOptionIds: ['a'] }] });
    assert.equal(result.resultsPending, true); assert.equal(result.totalScore, undefined); assert.equal(result.mcqResults, undefined);
    const session = await studentService.getStudentSession(student._id, assessment._id);
    assert.equal(session.mcqResults, undefined); assert.equal(session.totalScore, undefined);
    await teacherService.updateTeacherAssessment(teacher, assessment._id, { sections: sections(), startTime: assessment.startTime, durationMinutes: assessment.durationMinutes, resultsVisibility: 'immediate' });
    const released = await studentService.getStudentSession(student._id, assessment._id);
    assert.equal(released.totalScore, 20);
  }));

  await t.test('background timeout finalizes saved answers without a browser', () => tenant(async () => {
    const assessment = await teacherService.createAssessment(teacher, payload());
    await studentService.startAssessment(student._id, assessment._id, student);
    await studentService.autosaveDraft(student._id, assessment._id, { questionId: 'q1', selectedOptionIds: ['a'] });
    await Session.updateOne({ assessmentId: assessment._id }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
    await finalizeExpiredSectionAssessments();
    const session = await Session.findOne({ assessmentId: assessment._id }).lean();
    assert.equal(session.status, 'timed_out'); assert.equal(session.totalScore, 20); assert.ok(session.evaluatedAt);
  }));

  await t.test('proctoring finalizes and repeated finalization retains MCQ scores', () => tenant(async () => {
    const assessment = await teacherService.createAssessment(teacher, payload());
    await studentService.startAssessment(student._id, assessment._id, student);
    await studentService.autosaveDraft(student._id, assessment._id, { questionId: 'q1', selectedOptionIds: ['a'] });
    const violation = await studentService.recordViolation(student._id, assessment._id, { type: 'tab_switch' }, student);
    assert.equal(violation.isTerminated, true);
    const result = await studentService.submitAssessment(student._id, assessment._id, student, {});
    assert.equal(result.totalScore, 20); assert.equal(result.status, 'terminated_proctor');
  }));
});
