const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Assessment = require('../src/models/Assessment');
const AssessmentSession = require('../src/models/AssessmentSession');
const AssessmentRegistration = require('../src/models/AssessmentRegistration');
const { normalizeRounds } = require('../src/shared/policies/assessmentSections');
const studentAssessmentService = require('../src/student/features/assessment/services/studentAssessment.service');
const teacherAssessmentService = require('../src/teacher/features/assessment-management/services/teacherAssessment.service');
const cacheService = require('../src/shared/services/cacheService');

const oid = () => new mongoose.Types.ObjectId();

const makeSection = (title = 'Section 1', qId = oid().toString()) => ({
  title,
  type: 'programming',
  questions: [{ questionId: qId, points: 100 }],
});

test('normalizeRounds validates 1..10 rounds, durations, qualification counts, and startMode', () => {
  const rounds = normalizeRounds([
    { title: 'Round 1', durationMinutes: 60, sections: [makeSection('S1')], startMode: 'manual' },
    { title: 'Round 2', durationMinutes: 45, qualifyFromPrevious: 10, sections: [makeSection('S2')], startMode: 'auto', startTime: '2026-12-22T10:00:00.000Z' },
  ]);
  assert.equal(rounds.length, 2);
  assert.equal(rounds[0].roundNumber, 1);
  assert.equal(rounds[0].startMode, 'manual');
  assert.equal(rounds[0].qualifyFromPrevious, null);
  assert.equal(rounds[1].roundNumber, 2);
  assert.equal(rounds[1].qualifyFromPrevious, 10);
  assert.ok(rounds[1].startTime instanceof Date);

  assert.throws(() => normalizeRounds([]), /1 to 10 rounds/);
  assert.throws(() => normalizeRounds([{ title: 'R1', durationMinutes: 2, sections: [makeSection()] }]), /between 5 and 360/);
  assert.throws(() => normalizeRounds([
    { title: 'R1', durationMinutes: 30, sections: [makeSection()] },
    { title: 'R2', durationMinutes: 30, qualifyFromPrevious: 0, sections: [makeSection()] },
  ]), /between 1 and 10000/);
});

test('Assessment schema accepts rounds, startMode, allowLateRegistration, and total duration > 360', () => {
  const doc = new Assessment({
    collegeId: oid(),
    teacherId: oid(),
    title: 'Multi-Round Placement Test',
    startTime: new Date('2026-12-21T10:00:00Z'),
    endTime: new Date('2026-12-22T18:00:00Z'),
    startMode: 'manual',
    durationMinutes: 450,
    revealFailedTestCase: true,
    registration: { required: false, allowLateRegistration: true },
    rounds: normalizeRounds([
      { title: 'R1', durationMinutes: 150, sections: [makeSection()] },
      { title: 'R2', durationMinutes: 150, qualifyFromPrevious: 20, sections: [makeSection()] },
      { title: 'R3', durationMinutes: 150, qualifyFromPrevious: 5, sections: [makeSection()], startMode: 'manual' },
    ]),
  });
  assert.equal(doc.validateSync(), undefined);
  assert.equal(doc.startMode, 'manual');
  assert.equal(doc.revealFailedTestCase, true);
  assert.equal(doc.registration.allowLateRegistration, true);
  assert.equal(doc.rounds[2].startMode, 'manual');
});

test('AssessmentSession schema supports roundNumber and 4-field per-round uniqueness', () => {
  const s1 = new AssessmentSession({
    collegeId: oid(),
    assessmentId: oid(),
    studentId: oid(),
    roundNumber: 1,
    expiresAt: new Date(Date.now() + 60000),
  });
  const s2 = new AssessmentSession({
    collegeId: s1.collegeId,
    assessmentId: s1.assessmentId,
    studentId: s1.studentId,
    roundNumber: 2,
    expiresAt: new Date(Date.now() + 60000),
  });
  assert.equal(s1.validateSync(), undefined);
  assert.equal(s2.validateSync(), undefined);
  assert.equal(s2.roundNumber, 2);
});

test('registerForAssessment: allowLateRegistration & manual-start bypass startTime block, auto-start enforces it', async (t) => {
  const origFindOne = Assessment.findOne;
  const origCount = AssessmentRegistration.countDocuments;
  const origRegFind = AssessmentRegistration.findOneAndUpdate;
  const origUpdateOne = Assessment.updateOne;
  const origDel = cacheService.del;
  const origDelPat = cacheService.delPattern;
  t.after(() => {
    Assessment.findOne = origFindOne;
    AssessmentRegistration.countDocuments = origCount;
    AssessmentRegistration.findOneAndUpdate = origRegFind;
    Assessment.updateOne = origUpdateOne;
    cacheService.del = origDel;
    cacheService.delPattern = origDelPat;
  });

  const collegeId = oid();
  const student = { _id: oid(), role: 'student', collegeId };
  const pastStart = new Date(Date.now() - 600000);
  const futureEnd = new Date(Date.now() + 3600000);

  AssessmentRegistration.countDocuments = async () => 0;
  AssessmentRegistration.findOneAndUpdate = async () => ({ _id: oid() });
  Assessment.updateOne = async () => ({ modifiedCount: 1 });
  cacheService.del = async () => {};
  cacheService.delPattern = async () => {};

  // Case 1: auto-start + allowLateRegistration=false after startTime -> rejected
  Assessment.findOne = async () => ({
    _id: oid(),
    collegeId,
    status: 'published',
    startTime: pastStart,
    endTime: futureEnd,
    startMode: 'auto',
    audience: { scope: 'college' },
    registration: { required: true, allowLateRegistration: false },
    registeredStudents: [],
  });
  await assert.rejects(
    () => studentAssessmentService.registerForAssessment(student, oid()),
    /Registration is closed because the test has already started/
  );

  // Case 2: auto-start + allowLateRegistration=true after startTime -> allowed
  Assessment.findOne = async () => ({
    _id: oid(),
    collegeId,
    status: 'published',
    startTime: pastStart,
    endTime: futureEnd,
    startMode: 'auto',
    audience: { scope: 'college' },
    registration: { required: true, allowLateRegistration: true },
    registeredStudents: [],
    save: async () => {},
  });
  const okLate = await studentAssessmentService.registerForAssessment(student, oid());
  assert.match(okLate.message, /Registered successfully/);

  // Case 3: manual-start not yet started -> allowed even if now > startTime
  Assessment.findOne = async () => ({
    _id: oid(),
    collegeId,
    status: 'published',
    startTime: pastStart,
    endTime: futureEnd,
    startMode: 'manual',
    manualStartedAt: null,
    audience: { scope: 'college' },
    registration: { required: true, allowLateRegistration: false },
    registeredStudents: [],
    save: async () => {},
  });
  const okManual = await studentAssessmentService.registerForAssessment(student, oid());
  assert.match(okManual.message, /Registered successfully/);
});

test('startAssessment enforces manual start, round qualification, round startMode, and existing session reuse', async (t) => {
  const origRemember = cacheService.remember;
  const origAcquire = cacheService.acquireLock;
  const origRelease = cacheService.releaseLock;
  const origRegExists = AssessmentRegistration.exists;
  const origRegUpsert = AssessmentRegistration.findOneAndUpdate;
  const origSessFind = AssessmentSession.findOne;
  const origSessCreate = AssessmentSession.create;
  t.after(() => {
    cacheService.remember = origRemember;
    cacheService.acquireLock = origAcquire;
    cacheService.releaseLock = origRelease;
    AssessmentRegistration.exists = origRegExists;
    AssessmentRegistration.findOneAndUpdate = origRegUpsert;
    AssessmentSession.findOne = origSessFind;
    AssessmentSession.create = origSessCreate;
  });

  const collegeId = oid();
  const studentId = oid();
  const student = { _id: studentId, role: 'student', collegeId };
  const qId = oid();
  const baseAssessment = {
    _id: oid(),
    collegeId,
    status: 'published',
    startTime: new Date(Date.now() - 60000),
    endTime: new Date(Date.now() + 7200000),
    durationMinutes: 120,
    startMode: 'manual',
    manualStartedAt: null,
    audience: { scope: 'college' },
    registration: { required: false },
    questionSnapshots: [{ questionId: qId, points: 100, frozenContent: { title: 'Two Sum', difficulty: 'Easy' } }],
    rounds: [
      { roundNumber: 1, title: 'R1', durationMinutes: 60, status: 'active', startMode: 'manual', manualStartedAt: null, sections: [{ id: 's1', title: 'S1', type: 'programming', questions: [{ questionId: qId, points: 100 }] }], qualifiedStudentIds: [] },
      { roundNumber: 2, title: 'R2', durationMinutes: 60, status: 'pending', startMode: 'manual', manualStartedAt: null, qualifyFromPrevious: 5, sections: [{ id: 's2', title: 'S2', type: 'programming', questions: [{ questionId: qId, points: 100 }] }], qualifiedStudentIds: [] },
    ],
  };

  let currentAssessment = {
    ...baseAssessment,
    rounds: baseAssessment.rounds.map((r) => ({ ...r, qualifiedStudentIds: [...r.qualifiedStudentIds] })),
  };
  cacheService.remember = async (_k, _ttl, fn) => currentAssessment;
  cacheService.acquireLock = async () => 'tok';
  cacheService.releaseLock = async () => {};
  AssessmentRegistration.exists = async () => true;
  AssessmentRegistration.findOneAndUpdate = async () => ({ _id: oid() });

  // 1. Manual assessment not yet started -> 403
  await assert.rejects(
    () => studentAssessmentService.startAssessment(studentId, baseAssessment._id, student, 1),
    /instructor clicks Start/
  );

  // 2. Assessment started manually, Round 1 also needs manualStartedAt
  currentAssessment.manualStartedAt = new Date();
  await assert.rejects(
    () => studentAssessmentService.startAssessment(studentId, baseAssessment._id, student, 1),
    /Round 1 will begin when the instructor clicks Start/
  );

  // 3. Round 1 started manually -> creates Round 1 session with 60m duration
  currentAssessment.rounds[0].manualStartedAt = new Date();
  let createdPayload = null;
  AssessmentSession.findOne = async () => null;
  AssessmentSession.create = async (doc) => {
    createdPayload = doc;
    return { _id: oid(), ...doc };
  };
  const startedR1 = await studentAssessmentService.startAssessment(studentId, baseAssessment._id, student, 1);
  assert.equal(startedR1.roundNumber, 1);
  assert.equal(createdPayload.roundNumber, 1);

  // 4. Round 2 pending -> 403
  await assert.rejects(
    () => studentAssessmentService.startAssessment(studentId, baseAssessment._id, student, 2),
    /Round 2 has not been opened/
  );

  // 5. Round 2 active but student not qualified -> 403
  currentAssessment.rounds[1].status = 'active';
  await assert.rejects(
    () => studentAssessmentService.startAssessment(studentId, baseAssessment._id, student, 2),
    /did not qualify for Round 2/
  );

  // 6. Round 2 active & qualified, but manual round not started -> 403
  currentAssessment.rounds[1].qualifiedStudentIds = [studentId];
  await assert.rejects(
    () => studentAssessmentService.startAssessment(studentId, baseAssessment._id, student, 2),
    /Round 2 will begin when the instructor clicks Start/
  );

  // 7. Round 2 started & existing session reused without 409 lock collision
  currentAssessment.rounds[1].manualStartedAt = new Date();
  AssessmentSession.findOne = async () => ({
    _id: oid(),
    roundNumber: 2,
    status: 'in_progress',
    startedAt: new Date(),
    expiresAt: new Date(Date.now() + 3600000),
    warningCount: 0,
    drafts: [],
    mcqAnswers: [],
    submissions: [],
  });
  const resumedR2 = await studentAssessmentService.startAssessment(studentId, baseAssessment._id, student, 2);
  assert.equal(resumedR2.roundNumber, 2);
});

test('unterminateStudentSession supports strike-locked in_progress sessions as well as terminated_proctor', async (t) => {
  const origAssFind = Assessment.findOne;
  const origSessFind = AssessmentSession.findOne;
  const origAudit = require('../src/models/AuditLog').create;
  const origDel = cacheService.del;
  const origDelPat = cacheService.delPattern;
  t.after(() => {
    Assessment.findOne = origAssFind;
    AssessmentSession.findOne = origSessFind;
    require('../src/models/AuditLog').create = origAudit;
    cacheService.del = origDel;
    cacheService.delPattern = origDelPat;
  });

  const teacherId = oid();
  const collegeId = oid();
  Assessment.findOne = () => ({
    lean: async () => ({
      _id: oid(),
      collegeId,
      teacherId,
      startTime: new Date(Date.now() - 60000),
      endTime: new Date(Date.now() + 3600000),
      proctoringConfig: { maxWarnings: 2 },
    }),
  });
  require('../src/models/AuditLog').create = async () => ({});
  cacheService.del = async () => {};
  cacheService.delPattern = async () => {};

  let saved = false;
  AssessmentSession.findOne = async () => ({
    _id: oid(),
    studentId: oid(),
    status: 'in_progress',
    warningCount: 3,
    expiresAt: new Date(Date.now() + 1800000),
    save: async () => { saved = true; },
  });

  const res = await teacherAssessmentService.unterminateStudentSession(
    { _id: teacherId, role: 'teacher', collegeId },
    oid(),
    oid()
  );
  assert.equal(saved, true);
  assert.equal(res.status, 'in_progress');
});
