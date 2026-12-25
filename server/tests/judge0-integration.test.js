process.env.NODE_ENV = 'test';
const { test, after, before, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const https = require('node:https');
const { execFileSync } = require('node:child_process');

const {
  resolveJudge0Config,
  validateJudge0ProviderConfig,
  closeJudge0Agent,
} = require('../src/shared/services/judgeClient');
const {
  runCodeDirect,
  checkJudge0Health,
  resetJudge0HealthCache,
} = require('../src/shared/services/judgeService');

const ENV_KEYS = [
  'EXECUTION_PROVIDER',
  'REQUIRE_JUDGE0',
  'JUDGE0_URL',
  'JUDGE0_AUTH_TOKEN',
  'JUDGE0_API_URL',
  'JUDGE0_API_KEY',
  'JUDGE0_CA_CERT',
  'JUDGE0_CLIENT_CERT',
  'JUDGE0_CLIENT_KEY',
];

const savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));

const resetEnv = () => {
  for (const k of ENV_KEYS) delete process.env[k];
  closeJudge0Agent();
  resetJudge0HealthCache();
};

after(() => {
  for (const [k, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  closeJudge0Agent();
  require('../src/shared/config/redis').redis.disconnect();
});

// ── A. Configuration Validation Tests ────────────────────────────────────────
test('config: rejects missing URL/token, conflicting aliases, partial mTLS, and malformed PEMs', () => {
  resetEnv();
  assert.throws(() => validateJudge0ProviderConfig(), { statusCode: 500 });

  process.env.JUDGE0_URL = 'https://70.153.191.73';
  assert.throws(() => validateJudge0ProviderConfig(), { statusCode: 500 });

  // Legacy compatibility
  process.env.JUDGE0_API_URL = 'https://70.153.191.73';
  process.env.JUDGE0_API_KEY = 'tok-1';
  delete process.env.JUDGE0_URL;
  assert.equal(validateJudge0ProviderConfig().baseUrl, 'https://70.153.191.73');

  // Conflicting URL & Token
  process.env.JUDGE0_URL = 'https://other.example.com';
  assert.throws(() => resolveJudge0Config(), /Conflicting Judge0 URL/);
  process.env.JUDGE0_URL = 'https://70.153.191.73';
  process.env.JUDGE0_AUTH_TOKEN = 'tok-2';
  assert.throws(() => resolveJudge0Config(), /Conflicting Judge0 auth token/);
  delete process.env.JUDGE0_API_KEY;

  // Partial mTLS & malformed PEM
  process.env.JUDGE0_CLIENT_CERT = '-----BEGIN CERTIFICATE-----\nABC\n-----END CERTIFICATE-----';
  assert.throws(() => resolveJudge0Config(), /Incomplete mTLS/);
  process.env.JUDGE0_CLIENT_KEY = 'not-a-pem';
  assert.throws(() => resolveJudge0Config(), /Malformed PEM/);
});

// ── B. Real mTLS Handshake & Security Tests ──────────────────────────────────
let pkiDir;
let pki = {};

before(() => {
  pkiDir = fs.mkdtempSync(path.join(os.tmpdir(), 'j0-mtls-'));
  const gen = (args) => execFileSync('openssl', args, { cwd: pkiDir, stdio: 'ignore' });

  // Root CA
  gen(['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'ca.key', '-out', 'ca.crt', '-days', '1', '-subj', '/CN=Test-Judge0-CA']);
  // Other untrusted CA
  gen(['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'badca.key', '-out', 'badca.crt', '-days', '1', '-subj', '/CN=Bad-CA']);

  // Server cert with IP:127.0.0.1 SAN
  fs.writeFileSync(path.join(pkiDir, 'srv.ext'), 'subjectAltName=IP:127.0.0.1\n');
  gen(['req', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'srv.key', '-out', 'srv.csr', '-subj', '/CN=127.0.0.1']);
  gen(['x509', '-req', '-in', 'srv.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial', '-out', 'srv.crt', '-days', '1', '-extfile', 'srv.ext']);

  // Server cert with wrong IP SAN (127.0.0.2)
  fs.writeFileSync(path.join(pkiDir, 'wrong.ext'), 'subjectAltName=IP:127.0.0.2\n');
  gen(['req', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'wrong.key', '-out', 'wrong.csr', '-subj', '/CN=127.0.0.2']);
  gen(['x509', '-req', '-in', 'wrong.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial', '-out', 'wrong.crt', '-days', '1', '-extfile', 'wrong.ext']);

  // Valid client cert
  gen(['req', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'cli.key', '-out', 'cli.csr', '-subj', '/CN=railway-client']);
  gen(['x509', '-req', '-in', 'cli.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial', '-out', 'cli.crt', '-days', '1']);

  // Untrusted client cert signed by Bad-CA
  gen(['req', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'badcli.key', '-out', 'badcli.csr', '-subj', '/CN=rogue-client']);
  gen(['x509', '-req', '-in', 'badcli.csr', '-CA', 'badca.crt', '-CAkey', 'badca.key', '-CAcreateserial', '-out', 'badcli.crt', '-days', '1']);

  for (const f of ['ca.crt', 'badca.crt', 'srv.crt', 'srv.key', 'wrong.crt', 'wrong.key', 'cli.crt', 'cli.key', 'badcli.crt', 'badcli.key']) {
    pki[f] = fs.readFileSync(path.join(pkiDir, f), 'utf8');
  }
});

after(() => {
  if (pkiDir) fs.rmSync(pkiDir, { recursive: true, force: true });
});

const withHttpsServer = async ({ cert, key }, fn) => {
  const srv = https.createServer(
    { cert, key, ca: pki['ca.crt'], requestCert: true, rejectUnauthorized: true },
    (req, res) => {
      if (req.headers['x-auth-token'] !== 'secret-token') {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Unauthorized' }));
      }
      if (req.url === '/workers') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify([{ queue: 'default', available: 2 }]));
      }
      res.writeHead(404);
      res.end();
    }
  );
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  try {
    await fn(`https://127.0.0.1:${port}`);
  } finally {
    closeJudge0Agent();
    await new Promise((r) => srv.close(r));
  }
};

test('mTLS: valid mTLS + escaped-newline PEM succeeds; bad client cert, missing cert, wrong CA, SAN mismatch, and bad token fail closed', async () => {
  await withHttpsServer({ cert: pki['srv.crt'], key: pki['srv.key'] }, async (url) => {
    resetEnv();
    process.env.EXECUTION_PROVIDER = 'judge0';
    process.env.JUDGE0_URL = url;
    process.env.JUDGE0_AUTH_TOKEN = 'secret-token';
    // Simulate Railway single-line \n-escaped PEM
    process.env.JUDGE0_CA_CERT = pki['ca.crt'].replace(/\n/g, '\\n');
    process.env.JUDGE0_CLIENT_CERT = pki['cli.crt'].replace(/\n/g, '\\n');
    process.env.JUDGE0_CLIENT_KEY = pki['cli.key'].replace(/\n/g, '\\n');

    assert.equal(await checkJudge0Health(), true);

    // Invalid token -> 401 -> health false
    resetJudge0HealthCache();
    process.env.JUDGE0_AUTH_TOKEN = 'wrong-token';
    assert.equal(await checkJudge0Health(), false);

    // Untrusted client cert -> TLS alert -> health false & runCodeDirect 503
    resetJudge0HealthCache();
    closeJudge0Agent();
    process.env.JUDGE0_AUTH_TOKEN = 'secret-token';
    process.env.JUDGE0_CLIENT_CERT = pki['badcli.crt'];
    process.env.JUDGE0_CLIENT_KEY = pki['badcli.key'];
    assert.equal(await checkJudge0Health(), false);
    await assert.rejects(runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });

    // Missing client cert -> TLS alert -> 503
    resetJudge0HealthCache();
    closeJudge0Agent();
    delete process.env.JUDGE0_CLIENT_CERT;
    delete process.env.JUDGE0_CLIENT_KEY;
    await assert.rejects(runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });

    // Untrusted CA -> TLS verify fail -> 503
    resetJudge0HealthCache();
    closeJudge0Agent();
    process.env.JUDGE0_CA_CERT = pki['badca.crt'];
    process.env.JUDGE0_CLIENT_CERT = pki['cli.crt'];
    process.env.JUDGE0_CLIENT_KEY = pki['cli.key'];
    await assert.rejects(runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });
  });

  // Wrong IP SAN -> TLS hostname/IP mismatch -> 503
  await withHttpsServer({ cert: pki['wrong.crt'], key: pki['wrong.key'] }, async (url) => {
    resetEnv();
    process.env.EXECUTION_PROVIDER = 'judge0';
    process.env.JUDGE0_URL = url;
    process.env.JUDGE0_AUTH_TOKEN = 'secret-token';
    process.env.JUDGE0_CA_CERT = pki['ca.crt'];
    process.env.JUDGE0_CLIENT_CERT = pki['cli.crt'];
    process.env.JUDGE0_CLIENT_KEY = pki['cli.key'];
    await assert.rejects(runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });
  });
});

// ── C, D, E. Async, Batch, Languages, Verdicts, and Error Handling ───────────
test('async polling, batching (<=20), 4 languages, verdicts, error codes, redirects, and no duplicate POST retries', async () => {
  let routeHandler;
  const mockSrv = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      const out = routeHandler(req, raw ? JSON.parse(raw) : null);
      res.writeHead(out.status || 200, out.headers || { 'Content-Type': 'application/json' });
      res.end(out.raw !== undefined ? out.raw : JSON.stringify(out.body ?? {}));
    });
  });
  await new Promise((r) => mockSrv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${mockSrv.address().port}`;

  try {
    resetEnv();
    process.env.EXECUTION_PROVIDER = 'judge0';
    process.env.JUDGE0_URL = url;
    process.env.JUDGE0_AUTH_TOKEN = 'tok';

    // 1. All 4 languages map to exact IDs (62, 54, 50, 71); unsupported rejected with 400
    const seenLangIds = [];
    let pollStep = 0;
    routeHandler = (req, body) => {
      if (req.method === 'POST' && req.url === '/submissions?base64_encoded=true&wait=false') {
        assert.equal(body.enable_network, undefined);
        assert.equal(body.callback_url, undefined);
        assert.equal(body.compiler_options, undefined);
        assert.equal(body.command_line_arguments, undefined);
        assert.equal(body.additional_files, undefined);
        seenLangIds.push(body.language_id);
        pollStep = 0;
        return { status: 201, body: { token: `t-${seenLangIds.length}` } };
      }
      if (req.method === 'GET' && req.url.startsWith('/submissions/t-')) {
        pollStep++;
        if (pollStep === 1) return { status: 200, body: { status: { id: 1 } } }; // In Queue
        if (pollStep === 2) return { status: 200, body: { status: { id: 2 } } }; // Processing
        return { status: 200, body: { status: { id: 3 }, stdout: Buffer.from('ok').toString('base64'), time: '0.02', memory: 2048 } };
      }
      return { status: 404 };
    };

    for (const lang of ['java', 'cpp', 'c', 'python']) {
      const r = await runCodeDirect('code', lang, 'in');
      assert.equal(r.status, 'accepted');
      assert.equal(r.stdout, 'ok');
    }
    assert.deepEqual(seenLangIds, [62, 54, 50, 71]);
    await assert.rejects(runCodeDirect('console.log(1)', 'javascript', ''), { statusCode: 400 });

    // 1b. Java Solution -> Main shim preserves Solution & line numbers while leaving Main untouched
    let capturedJava = [];
    routeHandler = (req, body) => {
      if (req.method === 'POST' && req.url.startsWith('/submissions')) {
        capturedJava.push(Buffer.from(body.source_code, 'base64').toString('utf8'));
        return { status: 201, body: { token: 'tj' } };
      }
      return { status: 200, body: { status: { id: 3 }, stdout: Buffer.from('ok').toString('base64') } };
    };
    await runCodeDirect('public class Solution {\n  public static void main(String[] a) {}\n}', 'java', '');
    await runCodeDirect('public class Main {\n  public static void main(String[] a) {}\n}', 'java', '');
    assert.ok(capturedJava[0].startsWith('class Solution {'));
    assert.ok(capturedJava[0].includes('public class Main { public static void main(String[] args) throws Exception { Solution.main(args); } }'));
    assert.equal(capturedJava[1], 'public class Main {\n  public static void main(String[] a) {}\n}');

    // 2. Verdicts: WA (4), TLE (5), CE (6), RE/OOM (7..12); Internal (13) fails closed with 503
    for (const [id, expected] of [[4, 'wrong_answer'], [5, 'time_limit_exceeded'], [6, 'compile_error'], [7, 'runtime_error'], [11, 'runtime_error']]) {
      routeHandler = (req) => req.method === 'POST'
        ? { status: 201, body: { token: 'tv' } }
        : { status: 200, body: { status: { id, description: 'Signal' } } };
      const r = await runCodeDirect('code', 'python', '');
      assert.equal(r.status, expected);
    }
    routeHandler = (req) => req.method === 'POST'
      ? { status: 201, body: { token: 'tv13' } }
      : { status: 200, body: { status: { id: 13, description: 'Internal Error' } } };
    await assert.rejects(runCodeDirect('code', 'python', ''), { statusCode: 503 });

    // 2b. /workers returning [] reports unhealthy (false); non-empty queue array reports healthy
    resetJudge0HealthCache();
    routeHandler = () => ({ status: 200, body: [] });
    assert.equal(await checkJudge0Health(), false);
    resetJudge0HealthCache();
    routeHandler = () => ({ status: 200, body: [{ queue: '1.13.1', available: 0, idle: 0, working: 0 }] });
    assert.equal(await checkJudge0Health(), true);

    // 3. Batching: 25 inputs splits into 2 batches (20 + 5)
    const batchSizes = [];
    routeHandler = (req, body) => {
      if (req.method === 'POST' && req.url.startsWith('/submissions/batch')) {
        batchSizes.push(body.submissions.length);
        return { status: 201, body: body.submissions.map((_, i) => ({ token: `b-${batchSizes.length}-${i}` })) };
      }
      if (req.method === 'GET' && req.url.startsWith('/submissions/batch')) {
        const tokens = new URL(req.url, url).searchParams.get('tokens').split(',');
        return { status: 200, body: { submissions: tokens.map(() => ({ status: { id: 3 }, stdout: Buffer.from('42').toString('base64') })) } };
      }
      return { status: 404 };
    };
    const batchRes = await runCodeDirect('print(42)', 'python', Array.from({ length: 25 }, (_, i) => String(i)));
    assert.equal(batchRes.length, 25);
    assert.deepEqual(batchSizes, [20, 5]);

    // 4. Error statuses (401, 403, 404, 429, 500, 503), redirect (302), missing token -> 503 and NO duplicate POST retry
    for (const httpStatus of [401, 403, 404, 429, 500, 503]) {
      let postCount = 0;
      routeHandler = () => { postCount++; return { status: httpStatus, body: { error: 'err' } }; };
      await assert.rejects(runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });
      assert.equal(postCount, 1);
    }
    routeHandler = () => ({ status: 302, headers: { Location: 'https://evil.example.com' }, raw: '' });
    await assert.rejects(runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });

    routeHandler = () => ({ status: 201, body: {} });
    await assert.rejects(runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });

    // 5. Partial/conflicting Judge0 env vars do not disrupt local_sandbox
    resetEnv();
    process.env.JUDGE0_CLIENT_CERT = 'malformed-partial';
    process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
    process.env.JWT_SECRET = 'test_secret_at_least_32_characters_long';
    process.env.JWT_EXPIRES_IN = '1d';
    process.env.CLIENT_URL = 'http://localhost:5173';
    process.env.DEV_SKIP_EMAIL_VERIFY = 'true';
    require('../src/shared/config/env')();
    const localRes = await runCodeDirect('print(21*2)', 'python', '');
    assert.equal(localRes.status, 'accepted');
    assert.equal(localRes.stdout.trim(), '42');
  } finally {
    closeJudge0Agent();
    await new Promise((r) => mockSrv.close(r));
  }
});
