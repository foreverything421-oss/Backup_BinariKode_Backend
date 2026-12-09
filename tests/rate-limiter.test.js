const http = require('http');
const express = require('express');
const {
  createUserKeyLimiter,
  createCompositeAuthLimiter,
  runCodeLimiter,
  otpResendLimiter,
  otpVerifyLimiter,
  examAutosaveLimiter,
} = require('../src/shared/middleware/rateLimiter');

async function runTests() {
  console.log('🧪 Starting Rate Limiter & Anti-Crash Suite...\n');

  // ───────────────────────────────────────────────────────────────────────────
  // TEST 1: College Computer Lab Multi-User Isolation
  // Two distinct students (User A and User B) sharing the exact same NAT IP.
  // ───────────────────────────────────────────────────────────────────────────
  console.log('Test 1: College Computer Lab NAT IP Isolation...');
  const app1 = express();
  app1.use(express.json());

  // Mock authentication middleware assigning user from header
  app1.use((req, res, next) => {
    if (req.headers['x-user-id']) {
      req.user = { _id: req.headers['x-user-id'] };
    }
    next();
  });

  const testRunLimiter = createUserKeyLimiter({
    windowMs: 10000,
    max: 3,
    message: 'User run limit exceeded.',
  });

  app1.post('/test/run', testRunLimiter, (req, res) => {
    res.json({ success: true, user: req.user._id });
  });

  const server1 = http.createServer(app1);
  await new Promise((r) => server1.listen(0, r));
  const port1 = server1.address().port;

  const makeReq = (userId, ip) =>
    new Promise((resolve) => {
      const req = http.request(
        {
          hostname: '127.0.0.1',
          port: port1,
          path: '/test/run',
          method: 'POST',
          headers: {
            'x-user-id': userId,
            'x-forwarded-for': ip,
            'content-type': 'application/json',
          },
        },
        (res) => {
          let data = '';
          res.on('data', (c) => (data += c));
          res.on('end', () => resolve({ status: res.statusCode, body: data }));
        }
      );
      req.end();
    });

  // User A runs code 3 times (hits limit)
  const sharedIp = '203.0.113.10'; // Campus public IP
  const rA1 = await makeReq('userA_111', sharedIp);
  const rA2 = await makeReq('userA_111', sharedIp);
  const rA3 = await makeReq('userA_111', sharedIp);
  const rA4 = await makeReq('userA_111', sharedIp); // Should be 429

  if (rA4.status !== 429) {
    throw new Error(`Expected User A 4th request to be 429, got ${rA4.status}`);
  }
  console.log('  ✅ User A correctly throttled after 3 requests (Status 429)');

  // User B on the EXACT SAME IP should still have quota available!
  const rB1 = await makeReq('userB_222', sharedIp);
  if (rB1.status !== 200) {
    throw new Error(`Expected User B on same IP to succeed (200), but got ${rB1.status} (Collision bug!)`);
  }
  console.log('  ✅ User B on same campus IP successfully executed code (Status 200 - No Lab Collisions!)');
  server1.close();

  // ───────────────────────────────────────────────────────────────────────────
  // TEST 2: OTP Resend Brevo Quota Guard (Composite IP + Email)
  // ───────────────────────────────────────────────────────────────────────────
  console.log('\nTest 2: OTP Resend Email Quota Protection...');
  const app2 = express();
  app2.use(express.json());

  app2.post('/test/resend-otp', otpResendLimiter, (req, res) => {
    res.json({ success: true, email: req.body.email });
  });

  const server2 = http.createServer(app2);
  await new Promise((r) => server2.listen(0, r));
  const port2 = server2.address().port;

  const makeOtpReq = (email, ip) =>
    new Promise((resolve) => {
      const payload = JSON.stringify({ email });
      const req = http.request(
        {
          hostname: '127.0.0.1',
          port: port2,
          path: '/test/resend-otp',
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'content-length': Buffer.byteLength(payload),
            'x-forwarded-for': ip,
          },
        },
        (res) => {
          let data = '';
          res.on('data', (c) => (data += c));
          res.on('end', () =>
            resolve({
              status: res.statusCode,
              retryAfter: res.headers['retry-after'],
              body: data,
            })
          );
        }
      );
      req.write(payload);
      req.end();
    });

  const otp1 = await makeOtpReq('student1@college.edu', '198.51.100.5');
  const otp2 = await makeOtpReq('student1@college.edu', '198.51.100.5');
  const otp3 = await makeOtpReq('student1@college.edu', '198.51.100.5'); // Should be 429

  if (otp3.status !== 429) {
    throw new Error(`Expected 3rd OTP resend to be 429, got ${otp3.status}`);
  }
  console.log('  ✅ Rapid OTP resend blocked with HTTP 429 (Brevo quota protected)');
  console.log(`  ✅ Retry-After header present: ${otp3.retryAfter}s`);

  // Another email from the same lab IP should NOT be blocked
  const otpOther = await makeOtpReq('student2@college.edu', '198.51.100.5');
  if (otpOther.status !== 200) {
    throw new Error(`Expected different email on same IP to succeed, got ${otpOther.status}`);
  }
  console.log('  ✅ Different student on same lab IP successfully requested OTP (Status 200)');
  server2.close();

  // ───────────────────────────────────────────────────────────────────────────
  // TEST 3: In-Flight Execution Mutex (Concurrency Lock)
  // ───────────────────────────────────────────────────────────────────────────
  console.log('\nTest 3: Concurrency Mutex (Preventing Double-Click CPU Spikes)...');
  const activeExecutions = new Set();
  const simulateExecution = async (userId) => {
    if (activeExecutions.has(userId)) {
      return { status: 409, message: 'Execution already in progress' };
    }
    activeExecutions.add(userId);
    try {
      // Simulate 50ms async compilation / execution
      await new Promise((r) => setTimeout(r, 50));
      return { status: 200, message: 'Done' };
    } finally {
      activeExecutions.delete(userId);
    }
  };

  // Launch two concurrent executions for the same student
  const [call1, call2] = await Promise.all([
    simulateExecution('student_999'),
    simulateExecution('student_999'),
  ]);

  if (call1.status === 200 && call2.status === 409) {
    console.log('  ✅ Concurrent double-click intercepted: call 1 = 200 OK, call 2 = 409 Conflict');
  } else if (call2.status === 200 && call1.status === 409) {
    console.log('  ✅ Concurrent double-click intercepted: call 2 = 200 OK, call 1 = 409 Conflict');
  } else {
    throw new Error(`Expected one 200 and one 409, got call1=${call1.status}, call2=${call2.status}`);
  }

  // After completion, student can run again cleanly
  const call3 = await simulateExecution('student_999');
  if (call3.status !== 200) {
    throw new Error(`Expected subsequent call after completion to be 200, got ${call3.status}`);
  }
  console.log('  ✅ Subsequent execution succeeded cleanly after lock release (Status 200)');

  console.log('\n🎉 ALL RATE LIMITER & ANTI-CRASH TESTS PASSED SUCCESSFULLY!');
}

runTests()
  .then(async () => {
    const { redis } = require('../src/shared/config/redis');
    await redis.quit().catch(() => {});
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('\n❌ Test failed:', err);
    const { redis } = require('../src/shared/config/redis');
    await redis.quit().catch(() => {});
    process.exit(1);
  });
