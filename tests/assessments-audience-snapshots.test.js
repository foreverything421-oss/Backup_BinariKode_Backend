const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const connectDB = require('../src/shared/config/db');
const { runWithTenantContext, runAsPlatform } = require('../src/shared/context/tenantContext');
const runInTenantContext = (collegeId, cb) => runWithTenantContext({ collegeId: collegeId.toString() }, cb);
const College = require('../src/models/College');
const Department = require('../src/models/Department');
const User = require('../src/models/User');
const Question = require('../src/models/Question');
const Assessment = require('../src/models/Assessment');
const AssessmentRegistration = require('../src/models/AssessmentRegistration');
const AssessmentSession = require('../src/models/AssessmentSession');

const teacherAssessmentService = require('../src/teacher/features/assessment-management/services/teacherAssessment.service');
const studentAssessmentService = require('../src/student/features/assessment/services/studentAssessment.service');

async function runTests() {
  console.log('🧪 Starting Phase 4 Tests: Assessments Audience, Registrations & Snapshots\n');
  await connectDB();

  const timestamp = Date.now();
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Setup Tenant Colleges & Departments
    const collegeA = await College.create({
      name: `Audience Test College ${timestamp}`,
      code: `aud_${timestamp}`.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20),
      slug: `aud-${timestamp}`,
      domain: `aud-${timestamp}.example.com`,
    });

    const collegeB = await College.create({
      name: `Other Test College ${timestamp}`,
      code: `audb_${timestamp}`.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20),
      slug: `audb-${timestamp}`,
      domain: `audb-${timestamp}.example.com`,
    });

    let deptCSE, deptECE;
    await runInTenantContext(collegeA._id.toString(), async () => {
      deptCSE = await Department.create({
        collegeId: collegeA._id,
        name: 'Computer Science',
        code: 'CSE',
      });
      deptECE = await Department.create({
        collegeId: collegeA._id,
        name: 'Electronics',
        code: 'ECE',
      });
    });

    // 2. Setup Users in College A
    let teacherCSE, studentCSE, studentECE, studentCollegeB;
    await runInTenantContext(collegeA._id.toString(), async () => {
      teacherCSE = await User.create({
        collegeId: collegeA._id,
        departmentId: deptCSE._id,
        teachingDepartmentIds: [deptCSE._id],
        fullName: 'CSE Teacher',
        email: `teacher_cse_${timestamp}@example.com`,
        passwordHash: 'hashed_pass_test',
        role: 'teacher',
        isEmailVerified: true,
      });

      studentCSE = await User.create({
        collegeId: collegeA._id,
        departmentId: deptCSE._id,
        fullName: 'CSE Student',
        email: `student_cse_${timestamp}@example.com`,
        passwordHash: 'hashed_pass_test',
        role: 'student',
        passingYear: 2026,
        section: 'A',
        isEmailVerified: true,
      });

      studentECE = await User.create({
        collegeId: collegeA._id,
        departmentId: deptECE._id,
        fullName: 'ECE Student',
        email: `student_ece_${timestamp}@example.com`,
        passwordHash: 'hashed_pass_test',
        role: 'student',
        passingYear: 2026,
        section: 'B',
        isEmailVerified: true,
      });
    });

    await runInTenantContext(collegeB._id.toString(), async () => {
      studentCollegeB = await User.create({
        collegeId: collegeB._id,
        fullName: 'College B Student',
        email: `student_b_${timestamp}@example.com`,
        passwordHash: 'hashed_pass_test',
        role: 'student',
        isEmailVerified: true,
      });
    });

    // 3. Setup Question in College A
    let question1;
    await runInTenantContext(collegeA._id.toString(), async () => {
      question1 = await Question.create({
        collegeId: collegeA._id,
        createdBy: teacherCSE._id,
        departmentId: deptCSE._id,
        title: `Original Two Sum Snapshot Test ${timestamp}`,
        description: 'Original problem statement before teacher updates it',
        difficulty: 'Easy',
        status: 'published',
        visibility: 'college',
        starterCode: { java: 'class Solution {}' },
        testCases: [
          { input: '1 2', expectedOutput: '3', isHidden: false },
          { input: '2 3', expectedOutput: '5', isHidden: true },
        ],
      });
    });

    // TEST 1: Teacher audience restriction
    await runInTenantContext(collegeA._id.toString(), async () => {
      try {
        await teacherAssessmentService.createAssessment(teacherCSE, {
          title: 'Unauthorized Dept Test',
          startTime: new Date(Date.now() + 100000),
          endTime: new Date(Date.now() + 3600000),
          durationMinutes: 30,
          audience: {
            scope: 'departments',
            departmentIds: [deptECE._id], // Teacher only belongs to CSE
          },
          questions: [{ questionId: question1._id, points: 50 }],
        });
        assert(false, 'Teacher should NOT be allowed to target unassigned department');
      } catch (err) {
        if (err.statusCode !== 403) {
          console.error('TEST 1 unexpected error:', err);
        }
        assert(
          err.statusCode === 403,
          'Teacher blocked with 403 when creating assessment for unassigned department'
        );
      }
    });

    // TEST 2: Teacher creates assessment targeted to CSE (upcoming with registration window)
    let cseAssessment;
    const now = Date.now();
    await runInTenantContext(collegeA._id.toString(), async () => {
      cseAssessment = await teacherAssessmentService.createAssessment(teacherCSE, {
        title: 'CSE Exclusive Coding Test',
        startTime: new Date(now + 300000), // starts in 5 minutes (allows registration)
        endTime: new Date(now + 3600000),
        durationMinutes: 45,
        audience: {
          scope: 'departments',
          departmentIds: [deptCSE._id],
        },
        registration: {
          required: true,
          capacity: 1, // Only 1 seat
          opensAt: new Date(now - 60000),
          closesAt: new Date(now + 120000),
        },
        questions: [{ questionId: question1._id, points: 100 }],
        status: 'published',
      });
      assert(cseAssessment._id != null, 'Teacher successfully created CSE-targeted assessment');
      assert(
        cseAssessment.questionSnapshots.length === 1,
        'Assessment captured frozen question snapshot'
      );
    });

    // TEST 3: Student Visibility Filtering
    await runInTenantContext(collegeA._id.toString(), async () => {
      const cseList = await studentAssessmentService.listStudentAssessments(studentCSE);
      const eceList = await studentAssessmentService.listStudentAssessments(studentECE);

      const cseCanSee = [...cseList.live, ...cseList.upcoming].some(
        (t) => t._id.toString() === cseAssessment._id.toString()
      );
      const eceCanSee = [...eceList.live, ...eceList.upcoming].some(
        (t) => t._id.toString() === cseAssessment._id.toString()
      );

      assert(cseCanSee, 'CSE student can see the CSE-targeted assessment');
      assert(!eceCanSee, 'ECE student cannot see the CSE-targeted assessment');
    });

    // TEST 4: Direct Registration & Start Security for Ineligible Student
    await runInTenantContext(collegeA._id.toString(), async () => {
      try {
        await studentAssessmentService.registerForAssessment(studentECE, cseAssessment._id);
        assert(false, 'ECE student should not be able to register for CSE assessment');
      } catch (err) {
        assert(
          err.statusCode === 403,
          'ECE student receives 403 when attempting direct registration for CSE assessment'
        );
      }

      try {
        await studentAssessmentService.startAssessment(studentECE._id, cseAssessment._id, studentECE);
        assert(false, 'ECE student should not be able to start CSE assessment');
      } catch (err) {
        assert(
          err.statusCode === 403,
          'ECE student receives 403 when attempting to start CSE assessment'
        );
      }
    });

    // TEST 5: Registration Capacity Limit
    await runInTenantContext(collegeA._id.toString(), async () => {
      // 1st student registers successfully
      const regRes = await studentAssessmentService.registerForAssessment(
        studentCSE,
        cseAssessment._id
      );
      assert(regRes.message.includes('successfully'), 'Eligible CSE student registers successfully');

      const isRegisteredInDb = await AssessmentRegistration.exists({
        collegeId: collegeA._id,
        assessmentId: cseAssessment._id,
        studentId: studentCSE._id,
        status: 'registered',
      });
      assert(Boolean(isRegisteredInDb), 'Registration recorded in AssessmentRegistration collection');

      // Another CSE student tries to register when capacity = 1
      const studentCSE2 = await User.create({
        collegeId: collegeA._id,
        departmentId: deptCSE._id,
        fullName: 'CSE Student 2',
        email: `student_cse2_${timestamp}@example.com`,
        passwordHash: 'hashed_pass_test',
        role: 'student',
        isEmailVerified: true,
      });

      try {
        await studentAssessmentService.registerForAssessment(studentCSE2, cseAssessment._id);
        assert(false, 'Should fail when assessment capacity reached');
      } catch (err) {
        assert(
          err.statusCode === 400 && err.message.includes('Capacity reached'),
          'Second student receives 400 capacity reached error'
        );
      }
    });

    // TEST 6: Question Snapshot Freezing
    await runInTenantContext(collegeA._id.toString(), async () => {
      // Teacher modifies question in Question collection
      question1.title = `MODIFIED TITLE AFTER TEST STARTED ${timestamp}`;
      question1.description = 'MODIFIED DESCRIPTION THAT SHOULD NOT AFFECT LIVE TEST';
      await question1.save();

      // Make assessment live so startAssessment is permitted
      await Assessment.findByIdAndUpdate(cseAssessment._id, {
        startTime: new Date(Date.now() - 10000),
      });

      // Direct fixture updates bypass the application service's cache invalidation.
      await require('../src/shared/services/cacheService').del(`cache:assessment:exam:${cseAssessment._id}`);

      // Student starts assessment
      const workspace = await studentAssessmentService.startAssessment(
        studentCSE._id,
        cseAssessment._id,
        studentCSE
      );

      assert(workspace.questions.length === 1, 'Student workspace initialized with 1 question');
      assert(
        workspace.questions[0].title === `Original Two Sum Snapshot Test ${timestamp}`,
        'Student workspace question title matches original frozen snapshot, NOT teacher edit'
      );
      assert(
        workspace.questions[0].description ===
          'Original problem statement before teacher updates it',
        'Student workspace question description matches frozen snapshot, proving mutation isolation'
      );
    });

    // TEST 7: Live Assessment Mutation Protection
    await runInTenantContext(collegeA._id.toString(), async () => {
      try {
        await teacherAssessmentService.updateTeacherAssessment(teacherCSE._id, cseAssessment._id, {
          durationMinutes: 90,
        });
        assert(false, 'Should not allow updating duration on a live assessment');
      } catch (err) {
        assert(
          err.statusCode === 400 && err.message.includes('live'),
          'Teacher blocked with 400 when modifying duration/questions of a live test'
        );
      }
    });

    // TEST 8: Cross-Tenant Isolation
    await runInTenantContext(collegeB._id.toString(), async () => {
      try {
        await studentAssessmentService.registerForAssessment(
          studentCollegeB,
          cseAssessment._id
        );
        assert(false, 'College B student should not access College A assessment');
      } catch (err) {
        assert(
          err.statusCode === 404,
          'Cross-tenant assessment registration fails safely with 404'
        );
      }
    });

    console.log(`\n========================================`);
    console.log(`Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
    console.log(`========================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    try {
      const { redis } = require('../src/shared/config/redis');
      if (redis) redis.disconnect();
    } catch (_) {}
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
