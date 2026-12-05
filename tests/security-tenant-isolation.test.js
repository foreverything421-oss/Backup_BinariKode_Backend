/**
 * SaaS Multi-Tenant Security & Isolation Test Suite
 *
 * Verifies:
 * 1. Fail-closed Mongoose plugin: Queries without tenant context throw TenantIsolationError.
 * 2. Logical query isolation: Queries within Tenant A never return Tenant B data.
 * 3. Tenant cross-access violation: Attempting to save or query with mismatched collegeId throws error.
 * 4. Cross-tenant API authentication: A valid token from College A is rejected on College B (401).
 * 5. Resource enumeration prevention: Requesting College B resource ID from College A returns 404 (not 403).
 * 6. Session revocation: Incrementing tokenVersion immediately invalidates old tokens (401).
 * 7. Deactivated account protection: Inactive accounts are blocked (403).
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
const { signAuthToken } = require('../src/auth/utils/token.util');
const {
  runWithTenantContext,
  runAsPlatform,
} = require('../src/shared/context/tenantContext');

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

async function runSecurityTests() {
  console.log('\n🔒 ══════════════════════════════════════════════════════════');
  console.log('   SaaS Multi-Tenant Security & Isolation Verification');
  console.log('══════════════════════════════════════════════════════════\n');

  await connectDB();

  // Start temporary HTTP test server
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
    // ─── Setup Test Tenants & Data (via runAsPlatform) ───────────────
    let collegeAlpha, collegeBeta;
    let deptAlpha, deptBeta;
    let userAlpha, userBeta;
    let questionAlpha, questionBeta;

    await runAsPlatform(async () => {
      // 1. Colleges
      collegeAlpha = await College.findOneAndUpdate(
        { slug: 'alpha-test-college' },
        {
          $setOnInsert: {
            name: 'Alpha Test College',
            slug: 'alpha-test-college',
            status: 'active',
          },
        },
        { upsert: true, new: true }
      );

      collegeBeta = await College.findOneAndUpdate(
        { slug: 'beta-test-college' },
        {
          $setOnInsert: {
            name: 'Beta Test College',
            slug: 'beta-test-college',
            status: 'active',
          },
        },
        { upsert: true, new: true }
      );

      // 2. Departments
      deptAlpha = await Department.findOneAndUpdate(
        { collegeId: collegeAlpha._id, code: 'CSE-A' },
        {
          $setOnInsert: {
            collegeId: collegeAlpha._id,
            name: 'CSE Alpha',
            code: 'CSE-A',
          },
        },
        { upsert: true, new: true }
      );

      deptBeta = await Department.findOneAndUpdate(
        { collegeId: collegeBeta._id, code: 'CSE-B' },
        {
          $setOnInsert: {
            collegeId: collegeBeta._id,
            name: 'CSE Beta',
            code: 'CSE-B',
          },
        },
        { upsert: true, new: true }
      );

      // 3. Users
      const passHash = await User.hashPassword('Password@123');
      userAlpha = await User.findOneAndUpdate(
        { collegeId: collegeAlpha._id, email: 'alice@alpha.edu' },
        {
          $set: {
            collegeId: collegeAlpha._id,
            email: 'alice@alpha.edu',
            passwordHash: passHash,
            role: 'student',
            departmentId: deptAlpha._id,
            fullName: 'Alice Alpha',
            rollNumber: 'AL-001',
            passingYear: 2027,
            section: 'A',
            isProfileComplete: true,
            isEmailVerified: true,
            isActive: true,
            tokenVersion: 0,
          },
        },
        { upsert: true, new: true }
      );

      userBeta = await User.findOneAndUpdate(
        { collegeId: collegeBeta._id, email: 'bob@beta.edu' },
        {
          $set: {
            collegeId: collegeBeta._id,
            email: 'bob@beta.edu',
            passwordHash: passHash,
            role: 'student',
            departmentId: deptBeta._id,
            fullName: 'Bob Beta',
            rollNumber: 'BE-001',
            passingYear: 2027,
            section: 'A',
            isProfileComplete: true,
            isEmailVerified: true,
            isActive: true,
            tokenVersion: 0,
          },
        },
        { upsert: true, new: true }
      );

      // 4. Questions
      questionAlpha = await Question.findOneAndUpdate(
        { collegeId: collegeAlpha._id, title: 'Alpha Secret Question' },
        {
          $set: {
            collegeId: collegeAlpha._id,
            departmentId: deptAlpha._id,
            title: 'Alpha Secret Question',
            description: 'This problem is exclusive to Alpha students.',
            difficulty: 'Easy',
            createdBy: userAlpha._id,
            status: 'published',
            version: 1,
          },
        },
        { upsert: true, new: true }
      );

      questionBeta = await Question.findOneAndUpdate(
        { collegeId: collegeBeta._id, title: 'Beta Secret Question' },
        {
          $set: {
            collegeId: collegeBeta._id,
            departmentId: deptBeta._id,
            title: 'Beta Secret Question',
            description: 'This problem is exclusive to Beta students.',
            difficulty: 'Easy',
            createdBy: userBeta._id,
            status: 'published',
            version: 1,
          },
        },
        { upsert: true, new: true }
      );
    });

    console.log('1. Database Query Isolation & Fail-Closed Tests:');

    // Test 1: Query without tenant context throws TenantIsolationError
    let threwWithoutContext = false;
    try {
      await Question.find({});
    } catch (err) {
      threwWithoutContext = err.message.includes('TenantIsolationError');
    }
    assert(threwWithoutContext, 'Query without tenant context fails closed (throws TenantIsolationError)');

    // Test 2: In Alpha context, cannot see Beta's question
    await runWithTenantContext({ collegeId: collegeAlpha._id, slug: 'alpha-test-college' }, async () => {
      const questions = await Question.find({});
      const hasAlpha = questions.some((q) => q._id.equals(questionAlpha._id));
      const hasBeta = questions.some((q) => q._id.equals(questionBeta._id));
      assert(hasAlpha && !hasBeta, 'Alpha tenant query returns ONLY Alpha questions (0% Beta data)');
    });

    // Test 3: In Beta context, cannot see Alpha's question
    await runWithTenantContext({ collegeId: collegeBeta._id, slug: 'beta-test-college' }, async () => {
      const questions = await Question.find({});
      const hasAlpha = questions.some((q) => q._id.equals(questionAlpha._id));
      const hasBeta = questions.some((q) => q._id.equals(questionBeta._id));
      assert(hasBeta && !hasAlpha, 'Beta tenant query returns ONLY Beta questions (0% Alpha data)');
    });

    // Test 4: Querying by specific ID across tenants returns null (simulating 404)
    await runWithTenantContext({ collegeId: collegeAlpha._id, slug: 'alpha-test-college' }, async () => {
      const leakedBetaDoc = await Question.findById(questionBeta._id);
      assert(leakedBetaDoc === null, 'Querying College Beta ID inside College Alpha context yields null (no data leak)');
    });

    console.log('\n2. HTTP API Cross-Tenant Authentication Tests:');

    // Generate JWT tokens for Alice (Alpha) and Bob (Beta)
    const tokenAliceAlpha = signAuthToken({
      userId: userAlpha._id,
      collegeId: collegeAlpha._id,
      role: userAlpha.role,
      departmentId: userAlpha.departmentId,
      tokenVersion: 0,
    });

    const tokenBobBeta = signAuthToken({
      userId: userBeta._id,
      collegeId: collegeBeta._id,
      role: userBeta.role,
      departmentId: userBeta.departmentId,
      tokenVersion: 0,
    });

    // Test 5: Alice uses Alpha token to access Alpha tenant -> HTTP 200
    const resAliceAlpha = await request({
      method: 'GET',
      path: '/api/v1/student/questions',
      headers: {
        'x-college-code': 'alpha-test-college',
        Authorization: `Bearer ${tokenAliceAlpha}`,
      },
    });
    assert(resAliceAlpha.status === 200, 'Alice accessing Alpha college tenant returns 200 OK');

    // Test 6: Cross-Tenant Attack - Alice uses Alpha token to access Beta tenant -> HTTP 401
    const resAliceBeta = await request({
      method: 'GET',
      path: '/api/v1/student/questions',
      headers: {
        'x-college-code': 'beta-test-college',
        Authorization: `Bearer ${tokenAliceAlpha}`,
      },
    });
    assert(
      resAliceBeta.status === 401,
      `Alice accessing Beta tenant with Alpha token is blocked with 401 Unauthorized (Actual: ${resAliceBeta.status})`
    );

    // Test 7: Bob uses Beta token to access Beta tenant -> HTTP 200
    const resBobBeta = await request({
      method: 'GET',
      path: '/api/v1/student/questions',
      headers: {
        'x-college-code': 'beta-test-college',
        Authorization: `Bearer ${tokenBobBeta}`,
      },
    });
    assert(resBobBeta.status === 200, 'Bob accessing Beta college tenant returns 200 OK');

    // Test 8: ID Enumeration Attack - Alice asks Alpha tenant for Beta Question ID -> HTTP 404
    const resCrossId = await request({
      method: 'GET',
      path: `/api/v1/student/questions/${questionBeta._id}`,
      headers: {
        'x-college-code': 'alpha-test-college',
        Authorization: `Bearer ${tokenAliceAlpha}`,
      },
    });
    assert(
      resCrossId.status === 404,
      `Alice querying Beta's question ID on Alpha tenant receives 404 Not Found (Actual: ${resCrossId.status})`
    );

    console.log('\n3. Token Version Revocation & Security Loophole Tests:');

    // Test 9: Bump tokenVersion for Alice -> Alice's previous token immediately rejected (401)
    await runAsPlatform(async () => {
      await User.updateOne({ _id: userAlpha._id }, { $inc: { tokenVersion: 1 } });
    });

    const resRevoked = await request({
      method: 'GET',
      path: '/api/v1/student/questions',
      headers: {
        'x-college-code': 'alpha-test-college',
        Authorization: `Bearer ${tokenAliceAlpha}`,
      },
    });
    assert(
      resRevoked.status === 401,
      `Revoked token (tokenVersion mismatch) is immediately rejected with 401 (Actual: ${resRevoked.status})`
    );

    // Test 10: Deactivated account protection
    const tokenAliceNew = signAuthToken({
      userId: userAlpha._id,
      collegeId: collegeAlpha._id,
      role: userAlpha.role,
      departmentId: userAlpha.departmentId,
      tokenVersion: 1,
    });

    await runAsPlatform(async () => {
      await User.updateOne({ _id: userAlpha._id }, { $set: { isActive: false } });
    });

    const resDeactivated = await request({
      method: 'GET',
      path: '/api/v1/student/questions',
      headers: {
        'x-college-code': 'alpha-test-college',
        Authorization: `Bearer ${tokenAliceNew}`,
      },
    });
    assert(
      resDeactivated.status === 403,
      `Deactivated user account is blocked with 403 Forbidden (Actual: ${resDeactivated.status})`
    );

    console.log('\n══════════════════════════════════════════════════════════');
    console.log(`Results: ${passed} passed, ${failed} failed`);
    console.log('══════════════════════════════════════════════════════════\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('💥 Test suite encountered fatal error:', err);
    process.exit(1);
  } finally {
    if (server) server.close();
    process.exit(0);
  }
}

runSecurityTests();
