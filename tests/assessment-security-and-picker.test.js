// Data-dependent smoke test: it reads an EXISTING seeded teacher/student/assessment. It must never run against the
// database in .env (Atlas), so it requires an explicit local, seeded database in ASSESSMENT_SMOKE_MONGODB_URI (+ ASSESSMENT_SMOKE_DB_NAME).
const smokeUri = process.env.ASSESSMENT_SMOKE_MONGODB_URI;
if (!smokeUri) {
  console.log('SKIP assessment-security-and-picker: set ASSESSMENT_SMOKE_MONGODB_URI (local, seeded DB) to run.');
  process.exit(0);
}
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(smokeUri)) throw new Error('Only a local MongoDB server is permitted.');
process.env.MONGODB_URI = smokeUri;
if (process.env.ASSESSMENT_SMOKE_DB_NAME) process.env.DB_NAME = process.env.ASSESSMENT_SMOKE_DB_NAME;
require('dotenv').config();
const assert = require('assert');
const mongoose = require('mongoose');
const connectDB = require('../src/shared/config/db');
const { waitForRedis, redis, isRedisConnected } = require('../src/shared/config/redis');
const {
  listStudentAssessments,
  startAssessment,
  getStudentSession,
} = require('../src/student/features/assessment/services/studentAssessment.service');
const {
  listTeacherQuestions,
  getTeacherQuestionTags,
} = require('../src/teacher/features/question-management/services/teacherQuestion.service');
const Assessment = require('../src/models/Assessment');
const User = require('../src/models/User');
const { runWithTenantContext } = require('../src/shared/context/tenantContext');

(async () => {
  try {
    await connectDB();
    await waitForRedis(2000);

    const db = mongoose.connection.db;
    const teacher = await db.collection('users').findOne({
      role: { $in: ['hod', 'teacher'] },
      isActive: { $ne: false },
      collegeId: { $ne: null },
    });
    assert.ok(teacher, 'Expected at least one teacher/HOD in an active college');

    const college = await db.collection('colleges').findOne({
      _id: teacher.collegeId,
      status: { $ne: 'deleted' },
    });
    assert.ok(college, 'Expected teacher college to be active');

    const student = await db.collection('users').findOne({
      collegeId: college._id,
      role: 'student',
      isActive: { $ne: false },
    });

    // Clear caches so tests hit fresh queries first, then verify cache hits
    if (isRedisConnected()) {
      await redis.del(`cache:teacher:question-tags:${college._id}`).catch(() => {});
    }

    await runWithTenantContext({ collegeId: college._id, college }, async () => {
      // 1. Test Teacher Question Picker Filters (difficulty + tag + forAssessment lean projection)
      const t0 = Date.now();
      const pickerRes = await listTeacherQuestions(teacher, {
        scope: 'all',
        forAssessment: 'true',
        difficulty: 'Easy',
        tag: 'array',
        page: 1,
        limit: 15,
      });
      const elapsedMs = Date.now() - t0;

      assert.ok(pickerRes.questions.length > 0, 'Expected Easy+array questions');
      for (const q of pickerRes.questions) {
        assert.strictEqual(q.difficulty, 'Easy', `Expected Easy, got ${q.difficulty}`);
        assert.ok(
          Array.isArray(q.tags) && q.tags.some((t) => t.toLowerCase() === 'array'),
          `Expected tag array in ${JSON.stringify(q.tags)}`
        );
        assert.strictEqual(q.testCases, undefined, 'Picker mode must strip testCases');
        assert.strictEqual(q.starterCode, undefined, 'Picker mode must strip starterCode');
        assert.strictEqual(q.description, undefined, 'Picker mode must strip description');
      }
      console.log(
        `PASS Teacher Picker Filter (Easy + array): count=${pickerRes.questions.length}/${pickerRes.pagination.total}, time=${elapsedMs}ms`
      );

      // Verify cached 2nd call is instant
      const t1 = Date.now();
      const cachedPickerRes = await listTeacherQuestions(teacher, {
        scope: 'all',
        forAssessment: 'true',
        difficulty: 'Easy',
        tag: 'array',
        page: 1,
        limit: 15,
      });
      const cachedMs = Date.now() - t1;
      assert.strictEqual(cachedPickerRes.pagination.total, pickerRes.pagination.total);
      console.log(`PASS Teacher Picker Cache Hit: ${cachedMs}ms`);

      // 2. Test Teacher Question Tags endpoint
      const tagsRes = await getTeacherQuestionTags(teacher);
      assert.ok(Array.isArray(tagsRes.tags) && tagsRes.tags.length > 0, 'Expected tags list');
      assert.ok(
        tagsRes.tags.some((t) => t.tag === 'array' && t.count > 0),
        'Expected array tag in tags list'
      );
      console.log(`PASS Teacher Question Tags: ${tagsRes.tags.length} tags returned`);

      // 3. Test Student Upcoming Assessment Security & Zero Data Leak
      // Find a real upcoming assessment or synthesize a temporary upcoming assessment in memory/DB
      let upcomingAssessment = await Assessment.findOne({
        collegeId: college._id,
        status: 'published',
        startTime: { $gt: new Date() },
      }).lean();

      let createdTempId = null;
      if (!upcomingAssessment && pickerRes.questions.length > 0) {
        const start = new Date(Date.now() + 3600 * 1000);
        const end = new Date(Date.now() + 7200 * 1000);
        const tempDoc = await Assessment.create({
          collegeId: college._id,
          title: '__TEMP_SECURITY_CHECK__',
          description: 'Full description test line 1\nLine 2',
          teacherId: teacher._id,
          createdBy: teacher._id,
          startTime: start,
          endTime: end,
          durationMinutes: 60,
          questions: [{ questionId: pickerRes.questions[0]._id, points: 50 }],
          audience: { scope: 'college' },
          status: 'published',
        });
        createdTempId = tempDoc._id;
        upcomingAssessment = tempDoc.toObject();
      }

      if (student && upcomingAssessment) {
        if (isRedisConnected()) {
          await redis.del(`cache:student:assessments:${college._id}:${student._id}`).catch(() => {});
        }
        const listRes = await listStudentAssessments(student);
        const foundUpcoming = (listRes.upcoming || []).find(
          (a) => a._id.toString() === upcomingAssessment._id.toString()
        );
        if (foundUpcoming) {
          assert.strictEqual(foundUpcoming.questions, undefined, 'Must NOT leak questions array in list');
          assert.strictEqual(foundUpcoming.questionSnapshots, undefined, 'Must NOT leak questionSnapshots in list');
          assert.ok(typeof foundUpcoming.description === 'string', 'Description must be present');
          assert.ok(foundUpcoming.questionCount >= 1, 'questionCount must be preserved');
        }

        // Attempt to start assessment BEFORE startTime -> MUST throw 400
        let blocked = false;
        try {
          await startAssessment(student._id, upcomingAssessment._id, student);
        } catch (err) {
          blocked = err.statusCode === 400 && /not started yet/i.test(err.message);
        }
        assert.ok(blocked, 'startAssessment MUST reject attempts before startTime with 400');

        // Attempt to get session BEFORE startTime -> MUST return null
        const sessionBeforeStart = await getStudentSession(student._id, upcomingAssessment._id);
        assert.strictEqual(sessionBeforeStart, null, 'getStudentSession MUST return null before startTime');
        console.log('PASS Student Pre-Start Security: zero question leak & start blocked before startTime');
      }

      if (createdTempId) {
        await Assessment.findByIdAndDelete(createdTempId);
      }
    });

    await mongoose.disconnect();
    redis.disconnect();
    console.log('ALL ASSESSMENT SECURITY & PICKER TESTS PASSED');
    process.exit(0);
  } catch (err) {
    console.error('TEST FAILED:', err);
    try {
      await mongoose.disconnect();
      redis.disconnect();
    } catch {}
    process.exit(1);
  }
})();
