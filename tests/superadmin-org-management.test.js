// Verify delivery orchestration without sending email to an external recipient.
require('../src/shared/services/emailService').sendOrganizationWelcomeEmail = async () => ({ sent: true, mode: 'test' });
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const http = require('http');
const mongoose = require('mongoose');
const connectDB = require('../src/shared/config/db');
const app = require('../src/app');

const PlatformUser = require('../src/models/PlatformUser');
const College = require('../src/models/College');
const User = require('../src/models/User');
const { signPlatformToken } = require('../src/platform/services/platformAuth.service');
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
  console.log('🏛️  Starting Super Admin Organization & Suspension Verification Tests...\n');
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
    // 1. Get or create Super Admin
    const superAdmin = await runAsPlatform(async () => {
      let sa = await PlatformUser.findOne({ email: 'ujjwaltiwari242@gmail.com' });
      if (!sa) {
        sa = await PlatformUser.create({
          email: 'ujjwaltiwari242@gmail.com',
          passwordHash: await PlatformUser.hashPassword('ujjwal2005'),
          fullName: 'Ujjwal Tiwari',
          role: 'super_admin',
        });
      }
      return sa;
    });

    const superAdminToken = signPlatformToken(superAdmin);

    // TEST 1: Super Admin creates new organization with mock password & Brevo mode
    const orgCode = `org_${timestamp}`.slice(0, 15);
    const orgAdminEmail = `admin_${timestamp}@dtu.ac.in`;
    const mockPassword = 'Dtu@MockPass2026!';

    const createRes = await request({
      method: 'POST',
      path: '/api/v1/platform/colleges',
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: {
        name: 'Delhi Technological University Test',
        code: orgCode,
        slug: `dtu-${timestamp}`,
        adminName: 'Dr. Ramesh Sharma',
        adminEmail: orgAdminEmail,
        adminPassword: mockPassword,
        sendBrevoEmail: true,
        departments: [{ name: 'Computer Science', code: 'CSE' }],
      },
    });

    assert(
      createRes.status === 201 &&
      createRes.data.data.college._id &&
      createRes.data.data.tempPassword === mockPassword &&
      createRes.data.data.brevoDelivery?.sent === true,
      'Super Admin creates organization with temporary password and mocked email delivery'
    );

    const createdCollegeId = createRes.data.data.college._id;
    const effectiveOrgCode = createRes.data.data.college.code;

    // TEST 2: Organization Admin logs in with newly created mock password
    const adminLoginRes = await request({
      method: 'POST',
      path: '/api/v1/auth/login',
      headers: { 'X-College-Code': effectiveOrgCode },
      body: {
        email: orgAdminEmail,
        password: mockPassword,
      },
    });

    assert(
      adminLoginRes.status === 200 && adminLoginRes.data.data.role === 'college_admin',
      'Organization Admin successfully logs in using the mock password'
    );

    // TEST 3: Super Admin views all users inside that organization
    const orgUsersRes = await request({
      method: 'GET',
      path: `/api/v1/platform/colleges/${createdCollegeId}/users`,
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });

    assert(
      orgUsersRes.status === 200 &&
      Array.isArray(orgUsersRes.data.data.users) &&
      orgUsersRes.data.data.users.some((u) => u.email === orgAdminEmail),
      'Super Admin retrieves and inspects all users inside the organization'
    );

    // TEST 4: Super Admin suspends the Organization (and its Admin)
    const suspendRes = await request({
      method: 'PATCH',
      path: `/api/v1/platform/colleges/${createdCollegeId}/suspend`,
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: {
        suspend: true,
        reason: 'Term fee overdue audit',
      },
    });

    assert(
      suspendRes.status === 200 &&
      suspendRes.data.data.isSuspended === true,
      'Super Admin suspends organization and its admin'
    );

    // Verify in database that org admin isActive is false
    const adminDoc = await runAsPlatform(async () => {
      return User.findOne({ email: orgAdminEmail });
    });
    assert(adminDoc.isActive === false, 'Organization admin user is marked inactive (suspended)');

    // TEST 5: Suspended Organization Admin is blocked from logging in
    const blockedLoginRes = await request({
      method: 'POST',
      path: '/api/v1/auth/login',
      headers: { 'X-College-Code': effectiveOrgCode },
      body: {
        email: orgAdminEmail,
        password: mockPassword,
      },
    });

    assert(
      blockedLoginRes.status === 403,
      'Suspended organization admin login is blocked with 403 Forbidden'
    );

    // TEST 6: Super Admin reactivates the Organization & Admin
    const reactivateRes = await request({
      method: 'PATCH',
      path: `/api/v1/platform/colleges/${createdCollegeId}/suspend`,
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: {
        suspend: false,
        reason: 'Payment received',
      },
    });

    assert(
      reactivateRes.status === 200 &&
      reactivateRes.data.data.isSuspended === false,
      'Super Admin reactivates organization and unblocks admin'
    );

    const reactivatedAdminDoc = await runAsPlatform(async () => {
      return User.findOne({ email: orgAdminEmail });
    });
    assert(reactivatedAdminDoc.isActive === true, 'Organization admin user is restored to active');

    // TEST 7: Reactivated Admin logs in successfully again
    const restoredLoginRes = await request({
      method: 'POST',
      path: '/api/v1/auth/login',
      headers: { 'X-College-Code': effectiveOrgCode },
      body: {
        email: orgAdminEmail,
        password: mockPassword,
      },
    });

    assert(
      restoredLoginRes.status === 200,
      'Reactivated Organization Admin logs in successfully again'
    );

    console.log(`\n========================================`);
    console.log(`Results: ${passed} passed, ${failed} failed`);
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
    require('../src/shared/config/redis').redis.disconnect();
  }
}

runTests();
