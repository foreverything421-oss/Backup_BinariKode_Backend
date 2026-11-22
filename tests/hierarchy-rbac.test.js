/**
 * SaaS Hierarchy & Department Scope Guard Test Suite (Phase 2)
 *
 * Verifies:
 * 1. College Admin can create departments and assign HODs.
 * 2. Scope Guard prevents HOD from accessing or managing another department (403).
 * 3. Scope Guard automatically scopes HOD actions to their own department.
 * 4. Students are blocked from all departmental management routes (403).
 * 5. HOD is blocked from college-wide admin actions like creating new departments (403).
 * 6. Reassigning an HOD demotes the previous HOD to teacher and invalidates old sessions (401).
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const http = require('http');
const mongoose = require('mongoose');
const connectDB = require('../src/shared/config/db');
const app = require('../src/app');

const College = require('../src/models/College');
const Department = require('../src/models/Department');
const User = require('../src/models/User');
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

async function runHierarchyTests() {
  console.log('\n🏛️  ══════════════════════════════════════════════════════════');
  console.log('   SaaS Hierarchy & Department Scope Guard Verification');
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
    let adminUser, hodCseUser, hodEceUser, studentUser;

    await runAsPlatform(async () => {
      // 1. College
      college = await College.findOneAndUpdate(
        { slug: `hierarchy-test-${timestamp}` },
        {
          $setOnInsert: {
            name: 'Hierarchy Test Tech Institute',
            slug: `hierarchy-test-${timestamp}`,
            status: 'active',
          },
        },
        { upsert: true, new: true }
      );

      // 2. Departments
      deptCSE = await Department.create({
        collegeId: college._id,
        name: 'Computer Science and Engineering',
        code: `CSE_${timestamp}`,
        isActive: true,
      });

      deptECE = await Department.create({
        collegeId: college._id,
        name: 'Electronics and Communication',
        code: `ECE_${timestamp}`,
        isActive: true,
      });

      const passHash = await User.hashPassword('Password@123');

      // 3. Admin User
      adminUser = await User.create({
        collegeId: college._id,
        email: `principal_${timestamp}@hierarchy.edu`,
        passwordHash: passHash,
        role: 'college_admin',
        fullName: 'Dr. Principal',
        isEmailVerified: true,
        isActive: true,
        tokenVersion: 0,
      });

      // 4. HOD CSE
      hodCseUser = await User.create({
        collegeId: college._id,
        departmentId: deptCSE._id,
        email: `hod_cse_${timestamp}@hierarchy.edu`,
        passwordHash: passHash,
        role: 'hod',
        fullName: 'Prof. Gupta (CSE HOD)',
        isEmailVerified: true,
        isActive: true,
        tokenVersion: 0,
      });
      deptCSE.hodId = hodCseUser._id;
      await deptCSE.save();

      // 5. HOD ECE
      hodEceUser = await User.create({
        collegeId: college._id,
        departmentId: deptECE._id,
        email: `hod_ece_${timestamp}@hierarchy.edu`,
        passwordHash: passHash,
        role: 'hod',
        fullName: 'Prof. Sharma (ECE HOD)',
        isEmailVerified: true,
        isActive: true,
        tokenVersion: 0,
      });
      deptECE.hodId = hodEceUser._id;
      await deptECE.save();

      // 6. Student
      studentUser = await User.create({
        collegeId: college._id,
        departmentId: deptCSE._id,
        email: `student_${timestamp}@hierarchy.edu`,
        passwordHash: passHash,
        role: 'student',
        fullName: 'Student Raman',
        rollNumber: `RAMAN_${timestamp}`,
        isEmailVerified: true,
        isActive: true,
        tokenVersion: 0,
      });
    });

    const tokenAdmin = signAuthToken({
      userId: adminUser._id,
      collegeId: college._id,
      role: adminUser.role,
      tokenVersion: 0,
    });

    const tokenHodCSE = signAuthToken({
      userId: hodCseUser._id,
      collegeId: college._id,
      role: hodCseUser.role,
      departmentId: deptCSE._id,
      tokenVersion: 0,
    });

    const tokenHodECE = signAuthToken({
      userId: hodEceUser._id,
      collegeId: college._id,
      role: hodEceUser.role,
      departmentId: deptECE._id,
      tokenVersion: 0,
    });

    const tokenStudent = signAuthToken({
      userId: studentUser._id,
      collegeId: college._id,
      role: studentUser.role,
      departmentId: deptCSE._id,
      tokenVersion: 0,
    });

    const tenantHeader = { 'x-college-code': college.slug };

    console.log('1. Department Management & College Admin Privileges:');

    // Test 1: College Admin lists departments
    const resListDepts = await request({
      method: 'GET',
      path: '/api/v1/college/departments',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenAdmin}` },
    });
    assert(
      resListDepts.status === 200 && Array.isArray(resListDepts.body.data) && resListDepts.body.data.length >= 2,
      `College Admin lists all departments with metrics (Found: ${resListDepts.body?.data?.length} depts)`
    );

    // Test 2: College Admin creates a new department
    const resCreateDept = await request({
      method: 'POST',
      path: '/api/v1/college/departments',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenAdmin}` },
      body: {
        name: 'Mechanical Engineering',
        code: `MECH_${timestamp}`,
      },
    });
    assert(
      resCreateDept.status === 201 && resCreateDept.body.data.code === `MECH_${timestamp}`,
      `College Admin successfully created department MECH_${timestamp}`
    );

    // Test 3: HOD is blocked from creating a department (role boundary)
    const resHodCreate = await request({
      method: 'POST',
      path: '/api/v1/college/departments',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenHodCSE}` },
      body: { name: 'Civil Engineering', code: `CIVIL_${timestamp}` },
    });
    assert(
      resHodCreate.status === 403,
      `HOD cannot create new departments (403 Forbidden enforced)`
    );

    console.log('\n2. HOD Department Portal & Scope Guard Strict Isolation:');

    // Test 4: Prof. Gupta (CSE HOD) accesses /overview (auto-scoped)
    const resCseOverview = await request({
      method: 'GET',
      path: '/api/v1/department/overview',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenHodCSE}` },
    });
    assert(
      resCseOverview.status === 200 && resCseOverview.body.data.department._id === deptCSE._id.toString(),
      `CSE HOD accesses /department/overview, automatically scoped to CSE`
    );

    // Test 5: Prof. Gupta attempts to access ECE department overview (tampering) -> 403 Forbidden
    const resCrossDept = await request({
      method: 'GET',
      path: `/api/v1/department/overview?departmentId=${deptECE._id}`,
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenHodCSE}` },
    });
    assert(
      resCrossDept.status === 403,
      `Cross-Department attack: CSE HOD trying to query ECE department is blocked with 403 Forbidden`
    );

    // Test 6: Prof. Gupta invites student into CSE -> 201 Created
    const resInviteCse = await request({
      method: 'POST',
      path: '/api/v1/department/members',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenHodCSE}` },
      body: {
        email: `newstudent_${timestamp}@hierarchy.edu`,
        role: 'student',
        fullName: 'New CSE Student',
        rollNumber: `CSE_NEW_${timestamp}`,
        passingYear: 2028,
        section: 'A',
      },
    });
    assert(
      resInviteCse.status === 201 && resInviteCse.body.data.departmentId === deptCSE._id.toString(),
      `CSE HOD successfully pre-authorizes new student scoped to CSE`
    );

    // Test 7: Prof. Gupta tries to invite student into ECE by passing departmentId -> 403 Forbidden
    const resCrossInvite = await request({
      method: 'POST',
      path: '/api/v1/department/members',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenHodCSE}` },
      body: {
        departmentId: deptECE._id.toString(),
        email: `intruder_${timestamp}@hierarchy.edu`,
        role: 'student',
        fullName: 'Intruder Student',
      },
    });
    assert(
      resCrossInvite.status === 403,
      `Cross-Department invite: CSE HOD attempting to invite into ECE is blocked with 403 Forbidden`
    );

    console.log('\n3. Student Protection & Role Boundary Tests:');

    // Test 8: Student cannot access College Admin routes
    const resStudentAdmin = await request({
      method: 'GET',
      path: '/api/v1/college/departments',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenStudent}` },
    });
    assert(
      resStudentAdmin.status === 403,
      `Student accessing /college/departments is blocked with 403 Forbidden`
    );

    // Test 9: Student cannot access HOD portal routes
    const resStudentDept = await request({
      method: 'GET',
      path: '/api/v1/department/overview',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenStudent}` },
    });
    assert(
      resStudentDept.status === 403,
      `Student accessing /department/overview is blocked with 403 Forbidden`
    );

    console.log('\n4. HOD Reassignment & Instant Session Revocation:');

    // Test 10: Reassign CSE HOD: College Admin unassigns Prof. Gupta from HOD
    const resReassign = await request({
      method: 'PATCH',
      path: `/api/v1/college/departments/${deptCSE._id}`,
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenAdmin}` },
      body: {
        hodId: null,
      },
    });
    assert(
      resReassign.status === 200 && resReassign.body.data.hodId === null,
      `College Admin successfully unassigned HOD from CSE`
    );

    // Verify in DB that Prof. Gupta's role is now 'teacher'
    let updatedGupta;
    await runAsPlatform(async () => {
      updatedGupta = await User.findById(hodCseUser._id);
    });
    assert(
      updatedGupta.role === 'teacher',
      `Old HOD user automatically reverted to role "teacher" in database`
    );

    // Test 11: Prof. Gupta's old HOD token is immediately invalidated (tokenVersion mismatch)
    const resRevokedHod = await request({
      method: 'GET',
      path: '/api/v1/department/overview',
      headers: { ...tenantHeader, Authorization: `Bearer ${tokenHodCSE}` },
    });
    assert(
      resRevokedHod.status === 401,
      `Old HOD token is immediately rejected with 401 Unauthorized (Instant token revocation)`
    );

    console.log('\n══════════════════════════════════════════════════════════');
    console.log(`Hierarchy Results: ${passed} passed, ${failed} failed`);
    console.log('══════════════════════════════════════════════════════════\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('💥 Hierarchy test suite error:', err);
    process.exit(1);
  } finally {
    if (server) server.close();
    process.exit(0);
  }
}

runHierarchyTests();
