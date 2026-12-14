/**
 * Comprehensive End-to-End & Security Verification Suite
 * Uses an isolated ephemeral database (`DB_NAME=binarikode_e2e_verify`) and drops it on exit.
 */
process.env.DB_NAME = 'binarikode_e2e_verify';
process.env.NODE_ENV = 'test';
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const connectDB = require('../src/shared/config/db');
const { redis } = require('../src/shared/config/redis');
const app = require('../src/app');

const College = require('../src/models/College');
const Department = require('../src/models/Department');
const User = require('../src/models/User');
const Question = require('../src/models/Question');
const Assessment = require('../src/models/Assessment');
const AssessmentSession = require('../src/models/AssessmentSession');
const { signAuthToken } = require('../src/auth/utils/token.util');
const { runCodeDirect } = require('../src/shared/services/judgeService');
const { parseAuthorizedEmailsCsv } = require('../src/shared/services/csvParser');
const { escapeRegExp } = require('../src/shared/utils/regex');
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
      { hostname: 'localhost', port, path, method, headers: reqHeaders },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch {
            // non-JSON
          }
          resolve({ status: res.statusCode, headers: res.headers, body: json, raw: data });
        });
      }
    );
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

(async () => {
  try {
    await connectDB();
    server = app.listen(0);
    port = server.address().port;
    console.log(`E2E test HTTP server running on port ${port} (DB: ${mongoose.connection.name})`);

    // The college is re-created with a new _id every run; drop any cached tenant resolution for its code/slug.
    await Promise.all(['ati01'].map((k) => require('../src/shared/services/cacheService').del(`tenant:college:${k}`).catch(() => {})));
    await runAsPlatform(async () => {
      // Seed clean isolated test data
      const college = await College.create({
        name: 'Audit Test Institute',
        code: 'ATI01',
        slug: 'ati01',
        status: 'active',
      });
      const deptCS = await Department.create({
        collegeId: college._id,
        name: 'Computer Science',
        code: 'CS',
      });

      const passHash = await User.hashPassword('StrongPass123!');
      const admin = await User.create({
        collegeId: college._id,
        email: 'admin@ati.edu',
        fullName: 'Audit Admin',
        role: 'college_admin',
        passwordHash: passHash,
        isEmailVerified: true,
        mustChangePassword: false,
      });
      const hod = await User.create({
        collegeId: college._id,
        departmentId: deptCS._id,
        email: 'hod@ati.edu',
        fullName: 'CS HOD',
        role: 'hod',
        passwordHash: passHash,
        isEmailVerified: true,
        mustChangePassword: false,
      });
      const teacherCreator = await User.create({
        collegeId: college._id,
        departmentId: deptCS._id,
        email: 'creator@ati.edu',
        fullName: 'Creator Teacher',
        role: 'teacher',
        passwordHash: passHash,
        isEmailVerified: true,
        mustChangePassword: false,
      });
      const otherTeacher = await User.create({
        collegeId: college._id,
        departmentId: deptCS._id,
        email: 'other@ati.edu',
        fullName: 'Other Teacher',
        role: 'teacher',
        passwordHash: passHash,
        isEmailVerified: true,
        mustChangePassword: false,
      });
      const student = await User.create({
        collegeId: college._id,
        departmentId: deptCS._id,
        email: 'stud1@ati.edu',
        fullName: 'Student One',
        rollNumber: 'ATI001',
        passingYear: 2026,
        section: 'A',
        isProfileComplete: true,
        role: 'student',
        passwordHash: passHash,
        isEmailVerified: true,
        mustChangePassword: false,
      });

      const studentToken = signAuthToken(student);
      const hodToken = signAuthToken(hod);
      const creatorToken = signAuthToken(teacherCreator);
      const otherTeacherToken = signAuthToken(otherTeacher);
      const adminToken = signAuthToken(admin);

      const tenantHeaders = { 'x-college-code': 'ATI01' };

      // 1. Judge Sandbox Secret Leak Check [CRIT-02]
      const envLeakRes = await runCodeDirect(
        `import os\nprint(os.environ.get("JWT_SECRET", "SAFE_EMPTY"))`,
        'python',
        '',
        3000
      );
      assert.strictEqual(envLeakRes.status, 'accepted', 'Python execution should work');
      assert.strictEqual(envLeakRes.stdout.trim(), 'SAFE_EMPTY', 'Student code must NOT see JWT_SECRET');
      console.log('PASS [CRIT-02]: Judge sandbox strips process.env secrets');

      // Also test C language support in local judge
      const cRes = await runCodeDirect(
        `#include <stdio.h>\nint main(){int a,b; if(scanf("%d %d",&a,&b)==2) printf("%d",a+b); return 0;}`,
        'c',
        '3 4',
        3000
      );
      assert.strictEqual(cRes.status, 'accepted');
      assert.strictEqual(cRes.stdout.trim(), '7');
      console.log('PASS [Judge]: C, Python execution verified');

      // Create Practice Question (1 sample + 1 hidden) & Assessment-Only Question
      const practiceQ = await Question.create({
        collegeId: college._id,
        departmentId: deptCS._id,
        title: 'Add Two Numbers',
        description: 'Given two integers a and b, print a + b.',
        difficulty: 'Easy',
        status: 'published',
        isAssessmentOnly: false,
        visibility: { scope: 'college' },
        createdBy: teacherCreator._id,
        examples: [{ input: '2 3', output: '5' }],
        testCases: [
          { input: '2 3', expectedOutput: '5', isHidden: false },
          { input: '10 25', expectedOutput: '35', isHidden: true },
        ],
      });

      const examOnlyQ = await Question.create({
        collegeId: college._id,
        departmentId: deptCS._id,
        title: 'Secret Exam Sum',
        description: 'Print a + b + 1 for secret exam.',
        difficulty: 'Medium',
        status: 'published',
        isAssessmentOnly: true,
        visibility: { scope: 'private' },
        createdBy: teacherCreator._id,
        examples: [{ input: '2 3', output: '6' }],
        testCases: [
          { input: '2 3', expectedOutput: '6', isHidden: false },
          { input: '100 200', expectedOutput: '301', isHidden: true },
        ],
      });

      // 2. Hidden Test Case & Assessment-Only Protection [CRIT-03]
      const bypassRun = await request({
        method: 'POST',
        path: `/api/v1/questions/${examOnlyQ._id}/run`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
        body: { sourceCode: 'a,b=map(int,input().split());print(a+b+1)', language: 'python' },
      });
      assert.strictEqual(bypassRun.status, 403, 'Students must not run assessment-only questions directly');
      assert.ok(String(bypassRun.body?.message || '').includes('permission'), 'Expected policy permission denial');

      const hiddenMatchProbe = await request({
        method: 'POST',
        path: `/api/v1/questions/${practiceQ._id}/run`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
        body: { sourceCode: 'a,b=map(int,input().split());print(a+b)', language: 'python', customInput: '10 25' },
      });
      assert.strictEqual(hiddenMatchProbe.status, 200);
      assert.strictEqual(hiddenMatchProbe.body.data.expectedOutput, undefined, 'Must not leak hidden expectedOutput via customInput matching');

      const practiceFailHidden = await request({
        method: 'POST',
        path: `/api/v1/questions/${practiceQ._id}/submissions`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
        body: { sourceCode: 'a,b=map(int,input().split());print(5)', language: 'python' },
      });
      assert.strictEqual(practiceFailHidden.status, 200);
      // Current disclosure policy: a failing hidden case is reported only via firstFailedTest, never in testResults.
      assert.ok(!practiceFailHidden.body.data.testResults.some((t) => t.isHidden), 'hidden cases must not be listed in testResults');
      const hiddenCase = practiceFailHidden.body.data.firstFailedTest;
      assert.ok(hiddenCase && hiddenCase.passed === false);
      assert.strictEqual(hiddenCase.input, undefined, 'Hidden test case input must be stripped');
      assert.strictEqual(hiddenCase.expectedOutput, undefined, 'Hidden test case expectedOutput must be stripped');
      assert.strictEqual(hiddenCase.actualOutput, undefined, 'Hidden test case actualOutput must be stripped');
      console.log('PASS [CRIT-03]: Hidden test cases and assessment-only questions protected');

      // 3. Exam Lifecycle: 3-Button Run / Submit Code / Submit Assessment [Issues 4 & 5]
      const now = Date.now();
      const assessment = await Assessment.create({
        collegeId: college._id,
        departmentId: deptCS._id,
        teacherId: teacherCreator._id,
        createdBy: teacherCreator._id,
        title: 'Midterm Coding Exam',
        startTime: new Date(now - 5 * 60 * 1000),
        endTime: new Date(now + 55 * 60 * 1000),
        durationMinutes: 30,
        status: 'published',
        resultsVisibility: 'immediate',
        questions: [{ questionId: examOnlyQ._id, points: 75 }],
        questionSnapshots: [{
          questionId: examOnlyQ._id,
          version: 1,
          points: 75,
          frozenContent: examOnlyQ.toObject(),
        }],
      });

      const startRes = await request({
        method: 'POST',
        path: `/api/v1/student/assessments/${assessment._id}/start`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
      });
      assert.strictEqual(startRes.status, 200);
      assert.ok(startRes.body.data.serverTime, 'startAssessment returns serverTime');
      const sessionId = startRes.body.data.sessionId;

      // Run Sample button (runs only non-hidden sample tests)
      const examRunRes = await request({
        method: 'POST',
        path: `/api/v1/student/assessments/${assessment._id}/questions/${examOnlyQ._id}/run`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
        body: { sourceCode: 'a,b=map(int,input().split());print(a+b+1)', language: 'python' },
      });
      assert.strictEqual(examRunRes.status, 200);
      assert.strictEqual(examRunRes.body.data.totalTests, 1, 'Exam Run executes only visible sample tests');
      assert.strictEqual(examRunRes.body.data.status, 'accepted');

      // Submit Code button with partial solution (passes sample, fails hidden)
      const examPartialSub = await request({
        method: 'POST',
        path: `/api/v1/student/assessments/${assessment._id}/questions/${examOnlyQ._id}/submit`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
        body: { sourceCode: 'input();print(6)', language: 'python' },
      });
      assert.strictEqual(examPartialSub.status, 200);
      assert.strictEqual(examPartialSub.body.data.passedTests, 1);
      assert.strictEqual(examPartialSub.body.data.totalTests, 2);
      assert.strictEqual(examPartialSub.body.data.allPassed, false);
      assert.ok(!examPartialSub.body.data.testResults.some((t) => t.isHidden), 'hidden cases must not be listed in testResults');
      const hiddenExamCase = examPartialSub.body.data.firstFailedTest;
      assert.ok(hiddenExamCase && hiddenExamCase.isHidden === true && hiddenExamCase.passed === false);
      assert.strictEqual(hiddenExamCase.expectedOutput, undefined, 'Exam Submit Code must not leak hidden expectedOutput');
      assert.strictEqual(hiddenExamCase.input, undefined, 'Exam Submit Code must not leak hidden input');

      // Re-submit corrected code -> all pass
      const examFullSub = await request({
        method: 'POST',
        path: `/api/v1/student/assessments/${assessment._id}/questions/${examOnlyQ._id}/submit`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
        body: { sourceCode: 'a,b=map(int,input().split());print(a+b+1)', language: 'python' },
      });
      assert.strictEqual(examFullSub.status, 200);
      assert.strictEqual(examFullSub.body.data.allPassed, true);
      assert.strictEqual(examFullSub.body.data.score, 75);
      console.log('PASS [Issue 3/4]: Run & Submit Code flow works with re-submission and hidden protection');

      // 4. Un-terminate Flow & Strict RBAC + Window Enforcement [Issue 6]
      await AssessmentSession.findByIdAndUpdate(sessionId, {
        status: 'terminated_proctor',
        terminationReason: 'proctoring_limit_reached',
        submittedAt: new Date(),
        warningCount: 3,
      });

      // Other teacher (non-creator) must get 403
      const nonCreatorUnterm = await request({
        method: 'POST',
        path: `/api/v1/teacher/assessments/${assessment._id}/sessions/${sessionId}/unterminate`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${otherTeacherToken}` },
      });
      assert.strictEqual(nonCreatorUnterm.status, 403, 'Non-creator teacher cannot un-terminate');

      // College admin must get 403 (HOD and creating teacher only)
      const adminUnterm = await request({
        method: 'POST',
        path: `/api/v1/teacher/assessments/${assessment._id}/sessions/${sessionId}/unterminate`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(adminUnterm.status, 403, 'College admin cannot call teacher/HOD unterminate');

      // HOD un-terminates successfully during exam window
      const hodUnterm = await request({
        method: 'POST',
        path: `/api/v1/teacher/assessments/${assessment._id}/sessions/${sessionId}/unterminate`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${hodToken}` },
      });
      assert.strictEqual(hodUnterm.status, 200, 'HOD can un-terminate during live exam window');
      assert.strictEqual(hodUnterm.body.data.status, 'in_progress');

      // Outside exam window must reject (simulate ended assessment)
      await AssessmentSession.findByIdAndUpdate(sessionId, { status: 'terminated_proctor', warningCount: 3 });
      await Assessment.findByIdAndUpdate(assessment._id, {
        startTime: new Date(now - 90 * 60 * 1000),
        endTime: new Date(now - 10 * 60 * 1000),
      });
      const afterEndUnterm = await request({
        method: 'POST',
        path: `/api/v1/teacher/assessments/${assessment._id}/sessions/${sessionId}/unterminate`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${creatorToken}` },
      });
      assert.strictEqual(afterEndUnterm.status, 400, 'Un-terminate outside exam window must fail with 400');

      // Restore live window and let student submit complete assessment
      await Assessment.findByIdAndUpdate(assessment._id, {
        startTime: new Date(now - 5 * 60 * 1000),
        endTime: new Date(now + 55 * 60 * 1000),
      });
      const creatorUnterm = await request({
        method: 'POST',
        path: `/api/v1/teacher/assessments/${assessment._id}/sessions/${sessionId}/unterminate`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${creatorToken}` },
      });
      assert.strictEqual(creatorUnterm.status, 200, 'Creating teacher can un-terminate during live exam');

      const finalSubmit = await request({
        method: 'POST',
        path: `/api/v1/student/assessments/${assessment._id}/submit`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
        body: { reason: 'voluntary_submit' },
      });
      assert.strictEqual(finalSubmit.status, 200);
      assert.strictEqual(finalSubmit.body.data.totalScore, 75);

      const lbRes = await request({
        method: 'GET',
        path: `/api/v1/student/assessments/${assessment._id}/leaderboard`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
      });
      assert.strictEqual(lbRes.status, 200);
      assert.ok(lbRes.body.data.leaderboard[0].timeTakenSeconds <= 1800, 'Clamped timeTakenSeconds within duration');
      console.log('PASS [Issue 5 & 6]: Un-terminate RBAC/window + timing clamping + Submit Assessment verified');

      // 5. Security Controls Verification
      // [CRIT-01] Allowlist & CSV reject super_admin
      const addSuperRes = await request({
        method: 'POST',
        path: `/api/v1/admin/authorized-emails`,
        headers: { ...tenantHeaders, Authorization: `Bearer ${adminToken}` },
        body: { email: 'evil@ati.edu', role: 'super_admin', fullName: 'Evil Escalation' },
      });
      assert.strictEqual(addSuperRes.status, 400, 'Allowlist must reject super_admin role');

      const csvRes = parseAuthorizedEmailsCsv('email,role,fullName\nhack@ati.edu,super_admin,Hacker');
      assert.strictEqual(csvRes.validRows.length, 0);
      assert.strictEqual(csvRes.errors.length, 1);

      // [CRIT-05] CORS rejects untrusted origin in production
      const origEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      const corsRes = await request({
        method: 'GET',
        path: '/health',
        headers: { Origin: 'https://evil-attacker.example.com' },
      });
      process.env.NODE_ENV = origEnv;
      assert.strictEqual(corsRes.headers['access-control-allow-origin'], undefined, 'Untrusted origin must not receive ACAO header');

      // [MED-03] ReDoS escaping & [MED-04] Avatar XSS rejection
      assert.strictEqual(escapeRegExp('(a+)+$'), '\\(a\\+\\)\\+\\$');
      const badAvatarRes = await request({
        method: 'PATCH',
        path: '/api/v1/auth/profile',
        headers: { ...tenantHeaders, Authorization: `Bearer ${studentToken}` },
        body: { avatar: 'javascript:alert(1)' },
      });
      assert.strictEqual(badAvatarRes.status, 400, 'Invalid avatar scheme must be rejected');

      console.log('PASS [Security]: CRIT-01, CRIT-05, MED-03, MED-04 checks passed');
    });
  } finally {
    await require('../src/shared/services/cacheService').del('tenant:college:ati01').catch(() => {});
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase().catch(() => {});
      await mongoose.disconnect();
    }
    if (server) server.close();
    if (redis) await redis.quit().catch(() => {});
  }
  process.exit(0);
})();
