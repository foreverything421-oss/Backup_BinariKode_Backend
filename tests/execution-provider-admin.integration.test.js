process.env.NODE_ENV = 'test';
process.env.ALLOW_DYNAMIC_PROVIDER_IN_TEST = 'true';
process.env.DISABLE_BULLMQ = 'true';
process.env.JWT_SECRET = 'exec_provider_admin_test_secret_1234567890';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_URL = 'http://127.0.0.1:5178';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27019/binarikode_exec_provider_test';
process.env.REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6389';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const PlatformUser = require('../src/models/PlatformUser');
const FeatureFlag = require('../src/models/FeatureFlag');
const AuditLog = require('../src/models/AuditLog');
const { runAsPlatform } = require('../src/shared/context/tenantContext');
const { redis } = require('../src/shared/config/redis');
const {
  runCodeDirect,
  runCode,
  invalidateExecutionProviderCache,
  resetJudge0HealthCache,
  closeJudge0Agent,
} = require('../src/shared/services/judgeService');

let apiServer;
let apiBase;
let mockJ0;
let mockJ0Base;
let j0Healthy = true;
let j0Calls = 0;
let superAdminToken;
let studentToken;

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await runAsPlatform(async () => {
    await FeatureFlag.deleteMany({ key: 'execution_provider_judge0' });
    await AuditLog.deleteMany({ action: 'EXECUTION_PROVIDER_UPDATED' });
    await PlatformUser.deleteMany({ email: 'sa-exec-test@example.com' });
    const sa = await PlatformUser.create({
      fullName: 'SA Exec Tester',
      email: 'sa-exec-test@example.com',
      passwordHash: 'hashed',
      role: 'super_admin',
      isActive: true,
      tokenVersion: 0,
    });
    superAdminToken = jwt.sign({ platformUserId: sa._id, role: 'super_admin', isPlatform: true, tokenVersion: 0 }, process.env.JWT_SECRET);
    studentToken = jwt.sign({ userId: new mongoose.Types.ObjectId(), role: 'student', tokenVersion: 0 }, process.env.JWT_SECRET);
  });

  await redis.del('binarikode:execution_provider');
  invalidateExecutionProviderCache();

  mockJ0 = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      if (req.url === '/workers') {
        res.writeHead(j0Healthy ? 200 : 503, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(j0Healthy ? [{ queue: '1.13.1', available: 2 }] : []));
      }
      if (req.method === 'POST' && req.url.startsWith('/submissions')) {
        j0Calls++;
        res.writeHead(201, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ token: `tok-${j0Calls}` }));
      }
      if (req.method === 'GET' && req.url.startsWith('/submissions/')) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ status: { id: 3 }, stdout: Buffer.from('from-judge0\n').toString('base64') }));
      }
      res.writeHead(404);
      res.end();
    });
  });
  await new Promise((r) => mockJ0.listen(0, '127.0.0.1', r));
  mockJ0Base = `http://127.0.0.1:${mockJ0.address().port}`;

  apiServer = http.createServer(app);
  await new Promise((r) => apiServer.listen(0, '127.0.0.1', r));
  apiBase = `http://127.0.0.1:${apiServer.address().port}`;
});

after(async () => {
  await redis.del('binarikode:execution_provider');
  closeJudge0Agent();
  if (apiServer) await new Promise((r) => apiServer.close(r));
  if (mockJ0) await new Promise((r) => mockJ0.close(r));
  await mongoose.disconnect();
  redis.disconnect();
});

test('Super Admin execution provider toggle: auth, health gate, audit log, queue pinning, restart persistence, REQUIRE_JUDGE0 lock, and rollback', async () => {
  delete process.env.EXECUTION_PROVIDER;
  delete process.env.REQUIRE_JUDGE0;
  process.env.JUDGE0_URL = mockJ0Base;
  process.env.JUDGE0_AUTH_TOKEN = 'test-tok';
  invalidateExecutionProviderCache();

  const origin = { Origin: 'http://127.0.0.1:5178', 'Content-Type': 'application/json' };

  // 1. Unauthorized / non-super-admin rejected (401/403) + missing Origin CSRF rejected (403)
  const noAuth = await fetch(`${apiBase}/api/v1/platform/execution-provider`);
  assert.equal(noAuth.status, 401);
  const stuSwitch = await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    method: 'PUT',
    headers: { ...origin, Cookie: `token=${studentToken}` },
    body: JSON.stringify({ provider: 'judge0' }),
  });
  assert.equal(stuSwitch.status, 403);
  const noCsrf = await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    method: 'PUT',
    headers: { Origin: 'https://evil.example.com', 'Content-Type': 'application/json', Cookie: `platformToken=${superAdminToken}` },
    body: JSON.stringify({ provider: 'judge0' }),
  });
  assert.ok([403, 500].includes(noCsrf.status));

  // 2. Default is local_sandbox; credentials never exposed
  const getRes = await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    headers: { Cookie: `platformToken=${superAdminToken}` },
  });
  const getJson = await getRes.json();
  assert.equal(getRes.status, 200);
  assert.equal(getJson.data.activeProvider, 'local_sandbox');
  assert.ok(!JSON.stringify(getJson).includes('test-tok'));
  assert.equal(getJson.data.judge0.languages.length, 4);

  // 3. Cannot switch to Judge0 when unhealthy (503)
  j0Healthy = false;
  resetJudge0HealthCache();
  const failSwitch = await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    method: 'PUT',
    headers: { ...origin, Cookie: `platformToken=${superAdminToken}` },
    body: JSON.stringify({ provider: 'judge0', reason: 'Should fail' }),
  });
  assert.equal(failSwitch.status, 503);

  // 4. Switch to Judge0 when healthy -> persisted in FeatureFlag + Redis + AuditLog
  j0Healthy = true;
  resetJudge0HealthCache();
  const okSwitch = await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    method: 'PUT',
    headers: { ...origin, Cookie: `platformToken=${superAdminToken}` },
    body: JSON.stringify({ provider: 'judge0', reason: 'Cutover test' }),
  });
  assert.equal(okSwitch.status, 200);
  assert.equal((await okSwitch.json()).data.activeProvider, 'judge0');

  const log = await runAsPlatform(() => AuditLog.findOne({ action: 'EXECUTION_PROVIDER_UPDATED' }).sort({ createdAt: -1 }).lean());
  assert.equal(log.meta.previousProvider, 'local_sandbox');
  assert.equal(log.meta.newProvider, 'judge0');
  assert.equal(log.meta.reason, 'Cutover test');
  assert.ok(log.meta.timestamp);

  // 5. Simulate restart (clear in-memory & Redis cache -> MongoDB FeatureFlag persists judge0)
  await redis.del('binarikode:execution_provider');
  invalidateExecutionProviderCache();
  const j0Exec = await runCode('print(1)', 'python', '');
  assert.equal(j0Exec.stdout.trim(), 'from-judge0');

  // 6. Queue safety: a job pinned with provider='local_sandbox' executes on local_sandbox even while active is judge0
  const pinnedLocal = await runCodeDirect('print(7*6)', 'python', '', 5000, 262144, { provider: 'local_sandbox' });
  assert.equal(pinnedLocal.stdout.trim(), '42');

  // 7. REQUIRE_JUDGE0=true blocks switching back to local_sandbox (403)
  process.env.REQUIRE_JUDGE0 = 'true';
  const lockedSwitch = await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    method: 'PUT',
    headers: { ...origin, Cookie: `platformToken=${superAdminToken}` },
    body: JSON.stringify({ provider: 'local_sandbox', reason: 'Blocked' }),
  });
  assert.equal(lockedSwitch.status, 403);
  delete process.env.REQUIRE_JUDGE0;

  // 8. Rollback / manual failover to local_sandbox logs isFallback=true & executes on local_sandbox
  await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    method: 'PUT',
    headers: { ...origin, Cookie: `platformToken=${superAdminToken}` },
    body: JSON.stringify({ provider: 'judge0', reason: 'Re-enable for failover test' }),
  });
  j0Healthy = false;
  resetJudge0HealthCache();
  const unhealthyStatus = await (await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    headers: { Cookie: `platformToken=${superAdminToken}` },
  })).json();
  assert.equal(unhealthyStatus.data.activeHealthy, false);
  assert.ok(unhealthyStatus.data.activeAlert.includes('unhealthy'));
  assert.ok(unhealthyStatus.data.judge0.lastError);

  const rb = await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    method: 'PUT',
    headers: { ...origin, Cookie: `platformToken=${superAdminToken}` },
    body: JSON.stringify({ provider: 'local_sandbox', reason: 'Manual failover' }),
  });
  assert.equal(rb.status, 200);
  const rbJson = await rb.json();
  assert.equal(rbJson.data.activeProvider, 'local_sandbox');
  assert.equal(rbJson.data.fallbackActive, true);
  const fbLog = await runAsPlatform(() => AuditLog.findOne({ action: 'EXECUTION_PROVIDER_UPDATED' }).sort({ createdAt: -1 }).lean());
  assert.equal(fbLog.meta.isFallback, true);
  const localExec = await runCode('print(9+1)', 'python', '');
  assert.equal(localExec.stdout.trim(), '10');

  // 9. Restore Judge0 once healthy -> clears alert & resumes Judge0 execution
  j0Healthy = true;
  resetJudge0HealthCache();
  const restore = await fetch(`${apiBase}/api/v1/platform/execution-provider`, {
    method: 'PUT',
    headers: { ...origin, Cookie: `platformToken=${superAdminToken}` },
    body: JSON.stringify({ provider: 'judge0', reason: 'Restore Judge0' }),
  });
  assert.equal(restore.status, 200);
  const restoreJson = await restore.json();
  assert.equal(restoreJson.data.activeProvider, 'judge0');
  assert.equal(restoreJson.data.activeAlert, null);
  assert.equal(restoreJson.data.judge0.lastError, null);
});
