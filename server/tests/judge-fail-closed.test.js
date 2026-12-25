process.env.NODE_ENV = 'test';
const { test, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { runCodeDirect, checkJudge0Health, resetJudge0HealthCache, closeJudge0Agent } = require('../src/shared/services/judgeService');

let server;
let baseUrl;
let handler = async () => ({ status: 200, body: {} });

const startMockServer = () => new Promise((resolve) => {
  server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', async () => {
      try {
        const out = await handler(req, raw ? JSON.parse(raw) : null);
        res.writeHead(out.status || 200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(out.body ?? {}));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  });
  server.listen(0, '127.0.0.1', () => {
    baseUrl = `http://127.0.0.1:${server.address().port}`;
    resolve();
  });
});

beforeEach(async () => {
  if (!server) await startMockServer();
  process.env.EXECUTION_PROVIDER = 'judge0';
  process.env.JUDGE0_URL = baseUrl;
  process.env.JUDGE0_AUTH_TOKEN = 'test-token';
  delete process.env.JUDGE0_API_URL;
  delete process.env.JUDGE0_API_KEY;
  resetJudge0HealthCache();
});

after(async () => {
  closeJudge0Agent();
  if (server) await new Promise((r) => server.close(r));
  require('../src/shared/config/redis').redis.disconnect();
});

test('production never falls back to host execution when the isolated judge is unavailable', async () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  process.env.JUDGE0_URL = 'http://127.0.0.1:1';
  try {
    assert.equal(await checkJudge0Health(), false);
    await assert.rejects(runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });
  } finally {
    process.env.NODE_ENV = previous;
  }
});

test('internal error (13+) or unknown judge statuses fail closed with 503 and never produce student verdicts', async () => {
  for (const id of [13, 14, 99]) {
    handler = async (req) => {
      if (req.method === 'POST' && req.url.startsWith('/submissions')) {
        return { status: 201, body: { token: 'tok-1' } };
      }
      if (req.method === 'GET' && req.url.startsWith('/submissions/tok-1')) {
        return { status: 200, body: { status: { id }, stdout: 'apparently correct' } };
      }
      return { status: 404 };
    };
    await assert.rejects(runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });
  }
});

test('terminal async judge acceptance remains compatible', async () => {
  handler = async (req) => {
    if (req.method === 'POST' && req.url.startsWith('/submissions')) {
      return { status: 201, body: { token: 'tok-ok' } };
    }
    if (req.method === 'GET' && req.url.startsWith('/submissions/tok-ok')) {
      return { status: 200, body: { status: { id: 3 }, stdout: Buffer.from('1').toString('base64'), time: '0.01', memory: 1024 } };
    }
    return { status: 404 };
  };
  const result = await runCodeDirect('print(1)', 'python', '');
  assert.equal(result.status, 'accepted');
  assert.equal(result.stdout, '1');
});
