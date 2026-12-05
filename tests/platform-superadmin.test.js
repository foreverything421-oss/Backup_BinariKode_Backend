const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const http = require('http');
const mongoose = require('mongoose');
const connectDB = require('../src/shared/config/db');
const app = require('../src/app');

const PlatformUser = require('../src/models/PlatformUser');
const College = require('../src/models/College');
const User = require('../src/models/User');
const AuditLog = require('../src/models/AuditLog');
const { signPlatformToken } = require('../src/platform/services/platformAuth.service');
const { signAuthToken } = require('../src/auth/utils/token.util');
const usageMeter = require('../src/shared/services/usageMeter');
const { runAsPlatform } = require('../src/shared/context/tenantContext');

let server;
let port;

function request({ method, path, headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const postData = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const reqHeaders = { ...headers };
    if (postData) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: reqHeaders,
      },
      (res) => {
        let rawData = '';
        res.on('data', (chunk) => (rawData += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(rawData);
          } catch (e) {
            parsed = rawData;
          }
          resolve({ status: res.statusCode, data: parsed });
        });
      }
    );

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('🏛️  Starting Phase 5 Tests: Platform Super Admin, Plans & Usage Metering\n');
  await connectDB();

  server = http.createServer(app);
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      port = server.address().port;
      console.log(`✓ Test HTTP server listening on port ${port}`);
      resolve();
    });
  });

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
    // 1. Setup Platform Super Admin
    const superAdminPassword = 'PlatformPassword123!';
    const passwordHash = await PlatformUser.hashPassword(superAdminPassword);
    const superAdmin = await runAsPlatform(async () => {
      return PlatformUser.create({
        email: `superadmin_${timestamp}@codeplatform.in`,
        passwordHash,
        fullName: 'Lead Platform Admin',
        role: 'super_admin',
      });
    });

    const superAdminToken = signPlatformToken(superAdmin);

    // Setup an ordinary College User for role boundary testing
    let ordinaryCollege, collegeAdminUser;
    await runAsPlatform(async () => {
      ordinaryCollege = await College.create({
        name: `Ordinary College ${timestamp}`,
        slug: `ord-${timestamp}`,
        code: `ord_${timestamp}`.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20),
      });

      const userHash = await User.hashPassword('Pass123!');
      collegeAdminUser = await User.create({
        collegeId: ordinaryCollege._id,
        email: `coladmin_${timestamp}@ord.edu`,
        passwordHash: userHash,
        fullName: 'College Admin',
        role: 'college_admin',
      });
    });

    const collegeAdminToken = signAuthToken(collegeAdminUser);

    console.log('1. Platform Authentication & Security Boundary Tests:');
    // Test 1: Super Admin Login
    const loginRes = await request({
      method: 'POST',
      path: '/api/v1/platform/auth/login',
      body: {
        email: superAdmin.email,
        password: superAdminPassword,
      },
    });
    assert(loginRes.status === 200 && loginRes.data.data.token, 'Super admin logs in successfully and receives platform token');

    // Test 2: Invalid password rejected
    const badLoginRes = await request({
      method: 'POST',
      path: '/api/v1/platform/auth/login',
      body: {
        email: superAdmin.email,
        password: 'WrongPassword!',
      },
    });
    assert(badLoginRes.status === 401, 'Invalid platform login rejected with 401 Unauthorized');

    // Test 3: College Admin token blocked from platform routes (Zero Privilege Escalation)
    const escalatedReq = await request({
      method: 'GET',
      path: '/api/v1/platform/colleges',
      headers: { Authorization: `Bearer ${collegeAdminToken}` },
    });
    assert(escalatedReq.status === 403, 'College Admin JWT blocked from /api/v1/platform with 403 Forbidden');

    // Test 4: Unauthenticated request rejected
    const noAuthReq = await request({
      method: 'GET',
      path: '/api/v1/platform/colleges',
    });
    assert(noAuthReq.status === 401, 'Unauthenticated request to platform routes rejected with 401');

    // Test 5: Super admin retrieves self profile
    const meRes = await request({
      method: 'GET',
      path: '/api/v1/platform/auth/me',
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert(meRes.status === 200 && meRes.data.data.email === superAdmin.email, 'Super Admin retrieves self profile');

    console.log('\n2. College Lifecycle Management & Provisioning:');
    // Test 6: Super admin creates a new college tenant
    const newCollegeSlug = `newcol-${timestamp}`;
    const createColRes = await request({
      method: 'POST',
      path: '/api/v1/platform/colleges',
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: {
        name: 'IIT Kharagpur Test Campus',
        slug: newCollegeSlug,
        code: `iit_${timestamp}`.slice(0, 15),
        adminEmail: `admin@${newCollegeSlug}.edu`,
        adminName: 'Prof. Registrar',
        adminPassword: 'CollegeAdmin123!',
        departments: [
          { name: 'Computer Science and Engineering', code: 'CSE' },
          { name: 'Electrical Engineering', code: 'EE' },
        ],
        plan: {
          code: 'standard',
          maxStudents: 500,
          judgeRunsPerMonth: 50000,
        },
      },
    });
    assert(createColRes.status === 201 && createColRes.data.data.college._id, 'Super Admin onboards new college with initial admin & depts');
    const createdCollegeId = createColRes.data.data.college._id;

    // Test 7: Super admin lists colleges with metrics
    const listColRes = await request({
      method: 'GET',
      path: '/api/v1/platform/colleges',
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert(
      listColRes.status === 200 &&
      Array.isArray(listColRes.data.data.colleges) &&
      listColRes.data.data.colleges.some((c) => c._id === createdCollegeId),
      'Super Admin lists all colleges enriched with metrics'
    );

    // Test 8: Super admin updates college plan and limits
    const updateColRes = await request({
      method: 'PATCH',
      path: `/api/v1/platform/colleges/${createdCollegeId}`,
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: {
        plan: {
          code: 'pro',
          maxStudents: 1000,
          judgeRunsPerMonth: 100000,
        },
      },
    });
    assert(
      updateColRes.status === 200 &&
      updateColRes.data.data.plan.code === 'pro' &&
      updateColRes.data.data.plan.maxStudents === 1000,
      'Super Admin updates college plan to Pro with 1,000 student capacity'
    );

    console.log('\n3. Usage Metering & Quota Enforcement:');
    // Test 9: Usage meter check and increment
    const initialUsage = await usageMeter.getCollegeUsage(createdCollegeId);
    assert(initialUsage.usage.judgeRuns === 0, 'Initial month judge runs start at 0');

    const incrementRes = await usageMeter.checkAndIncrementJudgeRuns(createdCollegeId, 5);
    assert(incrementRes.currentRuns === 5, 'Usage meter successfully recorded 5 code executions');

    // Test 10: Quota exceeded limit
    await runAsPlatform(async () => {
      await College.findByIdAndUpdate(createdCollegeId, {
        'plan.judgeRunsPerMonth': 10,
      });
    });

    try {
      // Trying to execute 10 more when current is 5 and max is 10
      await usageMeter.checkAndIncrementJudgeRuns(createdCollegeId, 10);
      assert(false, 'Should fail when judge executions exceed plan quota');
    } catch (err) {
      assert(err.statusCode === 429, 'Excess code executions rejected with 429 Quota Exceeded');
    }

    // Test 11: Suspended college blocks executions & revokes sessions
    const suspendColRes = await request({
      method: 'PATCH',
      path: `/api/v1/platform/colleges/${createdCollegeId}`,
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: { status: 'suspended' },
    });
    assert(suspendColRes.status === 200 && suspendColRes.data.data.status === 'suspended', 'College status updated to suspended');

    try {
      await usageMeter.checkAndIncrementJudgeRuns(createdCollegeId, 1);
      assert(false, 'Suspended college should not be allowed to run code');
    } catch (err) {
      assert(err.statusCode === 403, 'Execution on suspended college rejected with 403 Forbidden');
    }

    console.log('\n4. Support Impersonation Access & Transparent Audit Logging:');
    // Test 12: Super admin requests support impersonation with valid reason
    // Reactivate college first so impersonation is permitted
    await runAsPlatform(async () => {
      await College.findByIdAndUpdate(createdCollegeId, { status: 'active' });
    });

    const impersonateRes = await request({
      method: 'POST',
      path: `/api/v1/platform/colleges/${createdCollegeId}/impersonate`,
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: {
        reason: 'Investigating student test submission sync issue reported in Ticket #49281',
      },
    });
    assert(
      impersonateRes.status === 200 && impersonateRes.data.data.token,
      'Super Admin receives time-boxed support impersonation token'
    );

    // Test 13: Impersonation without reason is blocked
    const badImpersonateRes = await request({
      method: 'POST',
      path: `/api/v1/platform/colleges/${createdCollegeId}/impersonate`,
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: { reason: '' },
    });
    assert(badImpersonateRes.status === 400, 'Support impersonation without reason rejected with 400');

    // Test 14: Impersonation entry logged in AuditLog
    const auditEntry = await runAsPlatform(async () => {
      return AuditLog.findOne({
        collegeId: createdCollegeId,
        action: 'SUPPORT_IMPERSONATION',
      });
    });
    assert(
      auditEntry && auditEntry.meta.reason.includes('Ticket #49281'),
      'Support impersonation event is visibly recorded in the College Audit Log with reason'
    );

    console.log('\n5. Platform Analytics & Data Export:');
    // Test 15: Platform overview analytics
    const overviewRes = await request({
      method: 'GET',
      path: '/api/v1/platform/analytics/overview',
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert(
      overviewRes.status === 200 &&
      overviewRes.data.data.overview.colleges.total >= 2,
      'Super Admin retrieves platform overview analytics with accurate totals'
    );

    // Test 16: College Data Export for Compliance / Backup
    const exportRes = await request({
      method: 'GET',
      path: `/api/v1/platform/colleges/${createdCollegeId}/export`,
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert(
      exportRes.status === 200 &&
      exportRes.data.data.college._id === createdCollegeId &&
      Array.isArray(exportRes.data.data.departments),
      'Super Admin exports full college tenant data package (backup/compliance)'
    );

    console.log(`\n========================================`);
    console.log(`Platform Results: ${passed} passed, ${failed} failed`);
    console.log(`========================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  } finally {
    if (server) server.close();
    await mongoose.disconnect();
    const { redis } = require('../src/shared/config/redis');
    await redis.quit().catch(() => {});
  }
  process.exit(0);
}

runTests();
