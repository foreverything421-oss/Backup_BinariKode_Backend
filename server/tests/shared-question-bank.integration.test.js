process.env.NODE_ENV = 'test';
process.env.ENABLE_SHARED_QUESTION_BANK = 'true';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;

test('shared bank resolves one global record across tenants and preserves aliases and private content', { skip: !uri }, async t => {
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/);
  await mongoose.connect(uri, { dbName: `shared_bank_test_${process.pid}_${Date.now()}`, directConnection: true });
  const { runAsPlatform, runWithTenantContext } = require('../src/shared/context/tenantContext');
  const College = require('../src/models/College');
  const User = require('../src/models/User');
  const Question = require('../src/models/Question');
  const MasterQuestion = require('../src/models/MasterQuestion');
  const Submission = require('../src/models/Submission');
  const SavedQuestion = require('../src/models/SavedQuestion');
  const QuestionVersionSnapshot = require('../src/models/QuestionVersionSnapshot');
  const Assessment = require('../src/models/Assessment');
  const { createAssessment } = require('../src/teacher/features/assessment-management/services/teacherAssessment.service');
  const LegacyQuestionAlias = require('../src/models/LegacyQuestionAlias');
  const { computeContentHash, computeTestSuiteHash } = require('../src/shared/policies/masterQuestionIdentity');
  const { resolveQuestion, toSafeDTO } = require('../src/shared/services/questionResolver');
  const catalog = require('../src/student/features/problem-catalog/services/sharedCatalog.service');
  const saved = require('../src/student/features/solve-later/services/sharedSolveLater.service');
  const { provisionCollegeQuestions, syncInstitutions } = require('../src/platform/services/institutionSync.service');
  const migration = require('../src/scripts/question-manager/pipeline/sharedBankMigration');
  const { previewCleanupScope } = require('../src/scripts/question-manager/pipeline/sharedBankCleanupScope');
  const globalService = require('../src/platform/services/globalQuestion.service');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'shared-bank-test-'));
  t.after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
    fs.rmSync(temp, { recursive: true, force: true });
  });
  await Promise.all([Question.init(), MasterQuestion.init(), Submission.init(), SavedQuestion.init(), LegacyQuestionAlias.init()]);
  const { a, b, alice, bob, master, reserved, legacy, faculty } = await runAsPlatform(async () => {
    const a = await College.create({ name: 'Oriental Institute of Science and Technology, Bhopal', slug: 'shared-a', code: '0105' });
    const b = await College.create({ name: 'Shared B', slug: 'shared-b', code: 'shared-b' });
    const alice = await User.create({ collegeId: a._id, email: 'alice@shared.test', passwordHash: 'fixture',
      role: 'student', fullName: 'Alice', isProfileComplete: true });
    const bob = await User.create({ collegeId: b._id, email: 'bob@shared.test', passwordHash: 'fixture',
      role: 'student', fullName: 'Bob', isProfileComplete: true });
    const master = await MasterQuestion.create({ masterQuestionId: 'mq_shared-two-sum', title: 'Shared Two Sum',
      slug: 'shared-two-sum', description: 'Find two indices matching the desired target.', difficulty: 'Easy',
      status: 'published', publicationState: 'approved', accessClass: 'public_practice',
      testCases: [{ input: 'secret input', expectedOutput: 'secret answer', disclosure: 'protected' }] });
    const reserved = await MasterQuestion.create({ masterQuestionId: 'mq_reserved', title: 'Reserved Problem',
      description: 'A protected assessment-only programming problem.', difficulty: 'Easy',
      status: 'published', publicationState: 'approved', accessClass: 'reserved_assessment' });
    const legacy = await Question.create({ collegeId: a._id, title: master.title, slug: master.slug,
      description: master.description, difficulty: master.difficulty, status: 'published',
      testCases: [{ input: 'secret input', expectedOutput: 'secret answer', disclosure: 'protected' }] });
    const faculty = await Question.create({ collegeId: a._id, title: 'Private Faculty Problem',
      description: 'A private institution programming challenge.', difficulty: 'Easy', status: 'published',
      origin: 'faculty', createdBy: new mongoose.Types.ObjectId() });
    await LegacyQuestionAlias.create({ legacyQuestionId: legacy._id, collegeId: a._id,
      masterQuestionId: master.masterQuestionId, masterVersion: master.version,
      contentHash: computeContentHash(legacy), testSuiteHash: computeTestSuiteHash(legacy),
      legacySlug: legacy.slug, compatibility: 'exact', verifiedAt: new Date() });
    await Submission.create({ collegeId: a._id, questionId: legacy._id, studentId: alice._id,
      sourceCode: 'code', language: 'python', status: 'accepted' });
    await SavedQuestion.create({ collegeId: a._id, questionId: legacy._id, studentId: alice._id });
    return { a, b, alice, bob, master, reserved, legacy, faculty };
  });
  const before = await runAsPlatform(async () => Question.countDocuments());
  await provisionCollegeQuestions(b._id);
  await syncInstitutions({ mode: 'apply' });
  assert.equal(await runAsPlatform(async () => Question.countDocuments()), before);
  for (const [college, student] of [[a, alice], [b, bob]]) {
    await runWithTenantContext({ collegeId: college._id }, async () => {
      const result = await catalog.list(student, { page: 1, limit: 20 });
      assert.equal(result.questions.filter(q => q._id === master.masterQuestionId).length, 1);
      const resolved = await resolveQuestion(master.masterQuestionId, { user: student });
      assert.equal(resolved.questionRef.masterQuestionId, master.masterQuestionId);
      await assert.rejects(resolveQuestion(reserved.masterQuestionId, { user: student }), /not found/i);
      assert.doesNotMatch(JSON.stringify(toSafeDTO(resolved)), /secret input|secret answer|referenceSolutions/);
    });
  }
  await runWithTenantContext({ collegeId: a._id }, async () => {
    const list = await catalog.list(alice, { page: 1, limit: 20 });
    const global = list.questions.find(q => q._id === master.masterQuestionId);
    assert.equal(global.userStatus, 'accepted');
    assert.equal(list.questions.some(q => String(q._id) === String(legacy._id)), false);
    assert.equal((await saved.status(alice, {}, [master.masterQuestionId])).savedQuestionIds[0], master.masterQuestionId);
    await saved.save(alice, {}, master.masterQuestionId);
    assert.equal(await SavedQuestion.countDocuments({ studentId: alice._id }), 1);
    assert.equal((await resolveQuestion(String(legacy._id), { user: alice })).source, 'global');
    assert.equal((await resolveQuestion(String(faculty._id), { user: alice })).source, 'faculty');
  });
  await runWithTenantContext({ collegeId: b._id }, async () => {
    await assert.rejects(resolveQuestion(String(faculty._id), { user: bob }), /not found/i);
    await assert.rejects(resolveQuestion(String(legacy._id), { user: bob }), /not found/i);
    await saved.save(bob, {}, master.masterQuestionId);
    await Submission.create({ collegeId: b._id, studentId: bob._id, questionId: null,
      questionRef: { kind: 'global', masterQuestionId: master.masterQuestionId, version: 1,
        contentHash: master.contentHash, testSuiteHash: master.testSuiteHash },
      sourceCode: 'code', language: 'python', status: 'accepted' });
    process.env.ENABLE_SHARED_QUESTION_BANK = 'false';
    try {
      const detail = await require('../src/student/features/problem-catalog/services/catalog.service')
        .getPublishedQuestionDetail(master.masterQuestionId, bob, {});
      assert.equal(detail.question._id, master.masterQuestionId);
      const bookmarks = await require('../src/student/features/solve-later/services/solveLater.service')
        .list(bob, {}, { page: 1, limit: 25 });
      assert.equal(bookmarks.questions[0].questionId, master.masterQuestionId);
      const history = await require('../src/student/features/submissions/services/submission.service')
        .listUserSubmissions(bob._id, { page: 1, limit: 20 });
      assert.equal(history.submissions[0].questionId._id, master.masterQuestionId);
    } finally { process.env.ENABLE_SHARED_QUESTION_BANK = 'true'; }
  });
  const aliasCount = await LegacyQuestionAlias.countDocuments();
  const preview = await migration.inventory({ collegeId: a._id });
  assert.equal(preview.writes, 0);
  assert.equal(await LegacyQuestionAlias.countDocuments(), aliasCount);
  assert.equal(preview.rows.find(row => row.legacyQuestionId === String(legacy._id)).classification, 'exact');
  const first = await migration.applyExactAliases({ preview, actorId: new mongoose.Types.ObjectId(),
    backupPath: path.join(temp, 'alias-backup.json'), checkpointPath: path.join(temp, 'checkpoint.json') });
  const second = await migration.applyExactAliases({ preview, actorId: new mongoose.Types.ObjectId(),
    backupPath: path.join(temp, 'alias-backup.json'), checkpointPath: path.join(temp, 'checkpoint.json') });
  assert.equal(first.created, 0);
  assert.equal(second.created, 0);
  assert.equal(await LegacyQuestionAlias.countDocuments(), aliasCount);
  assert.equal(fs.statSync(path.join(temp, 'alias-backup.json')).mode & 0o777, 0o600);
  const actor = { _id: new mongoose.Types.ObjectId(), role: 'super_admin' };
  const draft = await globalService.create(actor, { masterQuestionId: 'mq_admin-owned', title: 'Admin owned question',
    description: 'A draft global question for version conflict testing.', difficulty: 'Easy' });
  assert.equal(draft.version, 1);
  const updated = await globalService.update(actor, draft.masterQuestionId, { title: 'Admin owned updated', expectedVersion: 1 });
  assert.equal(updated.version, 2);
  assert.equal(await QuestionVersionSnapshot.countDocuments({ targetType: 'master_question', targetId: draft._id, version: 1 }), 1);
  await assert.rejects(globalService.update(actor, draft.masterQuestionId, { title: 'Stale edit', expectedVersion: 1 }), /version conflict/);
  const teacher = await runAsPlatform(() => User.create({ collegeId: a._id, email: 'faculty@shared.test',
    passwordHash: 'fixture', role: 'teacher', fullName: 'Faculty Member' }));
  const assessment = await runWithTenantContext({ collegeId: a._id }, () => createAssessment(teacher, {
    title: 'Pinned shared question test', startTime: new Date(Date.now() - 60_000),
    endTime: new Date(Date.now() + 3_600_000), durationMinutes: 30,
    questions: [{ questionId: String(master._id), points: 100 }],
  }));
  assert.equal(assessment.questionSnapshots[0].questionRef.masterQuestionId, master.masterQuestionId);
  const pinnedDescription = assessment.questionSnapshots[0].frozenContent.description;
  await MasterQuestion.updateOne({ _id: master._id }, { $set: { description: 'New version of the shared question.', version: 2 } });
  const preserved = await runWithTenantContext({ collegeId: a._id }, async () => Assessment.findById(assessment._id));
  assert.equal(preserved.questionSnapshots[0].frozenContent.description, pinnedDescription);
  assert.equal(preserved.questionSnapshots[0].version, 1);
  const oldLink = await runWithTenantContext({ collegeId: a._id }, () => resolveQuestion(String(legacy._id), { user: alice }));
  assert.equal(oldLink.source, 'legacy');
  assert.equal(oldLink.question.description, pinnedDescription);
  await runWithTenantContext({ collegeId: a._id }, async () => Assessment.updateOne({ _id: assessment._id },
    { $push: { questionSnapshots: { questionId: legacy._id, version: 1, points: 100 } } }));
  const oistScope = await previewCleanupScope({ collegeCode: '0105' });
  const legacyScope = oistScope.rows.find(row => row.legacyQuestionId === String(legacy._id));
  assert.equal(oistScope.writes, 0);
  assert.equal(oistScope.deletionAuthorized, false);
  assert.equal(legacyScope.preservationPolicy, 'preserve_all_student_history');
  assert.equal(legacyScope.eligibleForDeletion, false);
  assert.ok(legacyScope.referenceKinds.includes('unclassifiedSubmission'));
  assert.ok(legacyScope.referenceKinds.includes('bookmark'));
  assert.ok(legacyScope.referenceKinds.includes('assessmentSnapshot'));
  assert.equal(legacyScope.protectedAssessmentReference, true);
  const testLegacy = await runWithTenantContext({ collegeId: b._id }, async () => Question.create({
    collegeId: b._id, title: 'Test institution legacy copy', description: 'Retained for dependency classification.',
    difficulty: 'Easy', status: 'published',
  }));
  await runWithTenantContext({ collegeId: b._id }, async () => Submission.create({ collegeId: b._id,
    questionId: testLegacy._id, studentId: bob._id, mode: 'assessment', sourceCode: 'code',
    language: 'python', status: 'accepted' }));
  const testScope = await previewCleanupScope({ collegeCode: 'shared-b' });
  assert.equal(testScope.institution.preservationPolicy, 'test_practice_history_optional');
  const testLegacyScope = testScope.rows.find(row => row.legacyQuestionId === String(testLegacy._id));
  assert.ok(testLegacyScope.referenceKinds.includes('assessmentCodeSubmission'));
  assert.equal(testLegacyScope.protectedAssessmentReference, true);
  assert.equal(testLegacyScope.eligibleForDeletion, false);
});
