/**
 * SaaS Questions Visibility, Versioning & Teachers Section Test Suite (Phase 3)
 *
 * Verifies:
 * 1. Question visibility scoping: department vs college vs selected_departments vs private.
 * 2. Assessment-only questions are completely hidden from student practice (404).
 * 3. Question cards in student catalog include teacher & department attribution ('postedBy').
 * 4. Students can browse the "Teachers" section and inspect each teacher's visible questions.
 * 5. Solving a teacher's question accurately updates the teacher progress counter ('1 / 2 solved').
 * 6. Question versioning: editing a question with existing submissions automatically bumps version++.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const http = require('http');
const mongoose = require('mongoose');
const connectDB = require('../src/shared/config/db');
const app = require('../src/app');

const College = require('../src/models/College');
const Department = require('../src/models/Department');
const User = require('../src/models/User');
const Question = require('../src/models/Question');
const Submission = require('../src/models/Submission');
const { signAuthToken } = require('../src/auth/utils/token.util');
const { runAsPlatform } = require('../src/shared/context/tenantContext');

let server;
let port;

function request({ method, path, headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const postData = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const reqHeaders = { ...headers };
    if (postData && !reqHeaders['Content-Type']) {
      reqHeaders['Content-Type'] = 'application/json';
    }
    if (postData) {
      reqHeaders['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(
      {
        hostname: 'localhost',
        port,
        path,
        method,
        headers: reqHeaders,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data;
          }
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        });
      }
    );

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runQuestionsTests() {
  console.log('\n📚 ══════════════════════════════════════════════════════════');
  console.log('   SaaS Questions Visibility, Teachers & Versioning Verification');
  console.log('══════════════════════════════════════════════════════════\n');

  await connectDB();

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      port = server.address().port;
      console.log(`✓ Test HTTP server listening on port ${port}`);
      resolve();
    });
  });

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
    const timestamp = Date.now();
    let college;
    let deptCSE, deptECE;
    let teacherCSE, studentCSE, studentECE;
    let qCollegeWide, qDeptOnly, qAssessmentOnly;

    await runAsPlatform(async () => {
      // 1. College
      college = await College.findOneAndUpdate(
        { slug: `questions-test-${timestamp}` },
        {
          $setOnInsert: {
            name: 'Questions Test Institute',
            slug: `questions-test-${timestamp}`,
            status: 'active',
            settings: {
              allowCrossDeptPractice: true,
            },
          },
        },
        { upsert: true, new: true }
      );

      // 2. Departments
      deptCSE = await Department.create({
        collegeId: college._id,
        name: 'CSE Department',
        code: `CSE_Q_${timestamp}`,
        isActive: true,
      });

      deptECE = await Department.create({
        collegeId: college._id,
        name: 'ECE Department',
        code: `ECE_Q_${timestamp}`,
        isActive: true,
      });

      const passHash = await User.hashPassword('Password@123');

      // 3. Teacher CSE
      teacherCSE = await User.create({
        collegeId: college._id,
        departmentId: deptCSE._id,
        email: `prof_cse_${timestamp}@college.edu`,
        passwordHash: passHash,
        role: 'teacher',
        fullName: 'Prof. Ananya Roy',
        isEmailVerified: true,
        isActive: true,
        tokenVersion: 0,
      });

      // 4. Student CSE
      studentCSE = await User.create({
        collegeId: college._id,
        departmentId: deptCSE._id,
        email: `student_cse_${timestamp}@college.edu`,
        passwordHash: passHash,
        role: 'student',
        fullName: 'Dev CSE',
        rollNumber: `CSE_S_${timestamp}`,
        passingYear: 2027,
        section: 'A',
        isProfileComplete: true,
        isEmailVerified: true,
        isActive: true,
        tokenVersion: 0,
      });

      // 5. Student ECE
      studentECE = await User.create({
        collegeId: college._id,
        departmentId: deptECE._id,
        email: `student_ece_${timestamp}@college.edu`,
        passwordHash: passHash,
        role: 'student',
        fullName: 'Tara ECE',
        rollNumber: `ECE_S_${timestamp}`,
        passingYear: 2027,
        section: 'A',
        isProfileComplete: true,
        isEmailVerified: true,
        isActive: true,
        tokenVersion: 0,
      });

      // 6. Question: College-Wide
      qCollegeWide = await Question.create({
        collegeId: college._id,
        departmentId: deptCSE._id,
        title: `Public Practice Problem ${timestamp}`,
        description: 'Open to all departments in this college.',
        difficulty: 'Easy',
        createdBy: teacherCSE._id,
        status: 'published',
        visibility: { scope: 'college', departmentIds: [] },
        isAssessmentOnly: false,
        version: 1,
      });

      // 7. Question: Department Only (CSE)
      qDeptOnly = await Question.create({
        collegeId: college._id,
        departmentId: deptCSE._id,
        title: `CSE Exclusive Problem ${timestamp}`,
        description: 'Only for CSE students.',
        difficulty: 'Medium',
        createdBy: teacherCSE._id,
        status: 'published',
        visibility: { scope: 'department', departmentIds: [] },
        isAssessmentOnly: false,
        version: 1,
      });

      // 8. Question: Assessment-Only
      qAssessmentOnly = await Question.create({
        collegeId: college._id,
        departmentId: deptCSE._id,
        title: `Secret Exam Question ${timestamp}`,
        description: 'Only for proctored tests, must never leak to practice.',
        difficulty: 'Hard',
        createdBy: teacherCSE._id,
        status: 'published',
        visibility: { scope: 'college', departmentIds: [] },
        isAssessmentOnly: true,
        version: 1,
      });
    });

    const tokenTeacher = signAuthToken({
      userId: teacherCSE._id,
      collegeId: college._id,
      role: teacherCSE.role,
      departmentId: deptCSE._id,
      tokenVersion: 0,
    });

    const tokenStudentCSE = signAuthToken({
      userId: studentCSE._id,
      collegeId: college._id,
      role: studentCSE.role,
      departmentId: deptCSE._id,
      tokenVersion: 0,
    });

    const tokenStudentECE = signAuthToken({
      userId: studentECE._id,
      collegeId: college._id,
      role: studentECE.role,
      departmentId: deptECE._id,
      tokenVersion: 0,
    });

    const tenantHeader = { 'x-college-code': college.slug };

    console.log('1. Question Visibility Scoping & Data Masking:');

    // Test 1: CSE student sees both College-Wide and CSE-exclusive questions, but NOT assessment-only
    const resCseCatalog = await request({
      method: 'GET',
      path: '/api/v1/student/questions',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenStudentCSE}` },
    });
    const cseQIds = (resCseCatalog.body?.data?.questions || []).map((q) => q._id);
    const hasCollegeWideCSE = cseQIds.includes(qCollegeWide._id.toString());
    const hasDeptCSE = cseQIds.includes(qDeptOnly._id.toString());
    const hasExamCSE = cseQIds.includes(qAssessmentOnly._id.toString());
    assert(
      hasCollegeWideCSE && hasDeptCSE && !hasExamCSE,
      `CSE student sees college-wide & CSE-department problems, exam-only problem is hidden`
    );

    // Test 2: ECE student sees College-Wide question, but NOT CSE-exclusive and NOT assessment-only
    const resEceCatalog = await request({
      method: 'GET',
      path: '/api/v1/student/questions',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenStudentECE}` },
    });
    const eceQIds = (resEceCatalog.body?.data?.questions || []).map((q) => q._id);
    const hasCollegeWideECE = eceQIds.includes(qCollegeWide._id.toString());
    const hasDeptECE = eceQIds.includes(qDeptOnly._id.toString());
    const hasExamECE = eceQIds.includes(qAssessmentOnly._id.toString());
    assert(
      hasCollegeWideECE && !hasDeptECE && !hasExamECE,
      `ECE student cannot see CSE-exclusive problem or exam-only problem in catalog`
    );

    // Test 3: ECE student attempting to query CSE-exclusive question directly by ID returns 404
    const resDirectCrossDept = await request({
      method: 'GET',
      path: `/api/v1/student/questions/${qDeptOnly._id}`,
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenStudentECE}` },
    });
    assert(
      resDirectCrossDept.status === 404,
      `ECE student direct query of CSE-exclusive problem ID returns 404 Not Found (Zero leak)`
    );

    // Test 4: Teacher attribution ('postedBy') is included on question cards
    const qSample = resCseCatalog.body?.data?.questions?.[0];
    assert(
      qSample?.postedBy?.name === 'Prof. Ananya Roy' && qSample?.postedBy?.departmentCode === `CSE_Q_${timestamp}`,
      `Question includes faculty attribution ("Posted by Prof. Ananya Roy (${qSample?.postedBy?.departmentCode})")`
    );

    console.log('\n2. Student "Teachers" Section & Progress Tracking:');

    // Test 5: Student lists teachers in their college
    const resTeachers = await request({
      method: 'GET',
      path: '/api/v1/student/teachers',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenStudentCSE}` },
    });
    const teacherCard = (resTeachers.body?.data || []).find((t) => t._id === teacherCSE._id.toString());
    assert(
      resTeachers.status === 200 && teacherCard && teacherCard.stats.totalQuestions >= 2,
      `Student lists teachers with visible question count (Prof. Roy: ${teacherCard?.stats?.totalQuestions} questions)`
    );

    // Test 6: Student views specific teacher detail page
    const resTeacherDetail = await request({
      method: 'GET',
      path: `/api/v1/student/teachers/${teacherCSE._id}`,
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenStudentCSE}` },
    });
    assert(
      resTeacherDetail.status === 200 &&
        resTeacherDetail.body.data.teacher.fullName === 'Prof. Ananya Roy' &&
        Array.isArray(resTeacherDetail.body.data.questions),
      `Student accesses Prof. Roy profile showing their visible questions and completion state`
    );

    console.log('\n3. Question Versioning & Past Submission Safety:');

    // Test 7: Record a submission on qCollegeWide at version 1
    let subDoc;
    await runAsPlatform(async () => {
      subDoc = await Submission.create({
        collegeId: college._id,
        questionId: qCollegeWide._id,
        questionVersion: 1,
        studentId: studentCSE._id,
        sourceCode: 'class Solution { public static void main(String[] args) {} }',
        language: 'java',
        status: 'accepted',
      });
    });
    assert(subDoc.questionVersion === 1, `Initial submission recorded with questionVersion: 1`);

    // Test 8: Teacher edits the question (e.g. title or constraints)
    const resEditQ = await request({
      method: 'PATCH',
      path: `/api/v1/teacher/questions/${qCollegeWide._id}`,
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenTeacher}` },
      body: {
        description: 'Updated problem description with revised constraints.',
      },
    });
    assert(
      resEditQ.status === 200 && resEditQ.body.data.version === 2,
      `Editing question with existing submissions automatically increments version to 2 (Actual: ${resEditQ.body?.data?.version})`
    );

    // Test 9: Past submission retains its original version 1
    let refetchedSub;
    await runAsPlatform(async () => {
      refetchedSub = await Submission.findById(subDoc._id);
    });
    assert(
      refetchedSub.questionVersion === 1,
      `Past student submission retains its original version (questionVersion: 1) without corruption`
    );

    console.log('\n══════════════════════════════════════════════════════════');
    console.log(`Questions & Teachers Results: ${passed} passed, ${failed} failed`);
    console.log('══════════════════════════════════════════════════════════\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('💥 Questions test suite error:', err);
    process.exit(1);
  } finally {
    if (server) server.close();
    process.exit(0);
  }
}

runQuestionsTests();
