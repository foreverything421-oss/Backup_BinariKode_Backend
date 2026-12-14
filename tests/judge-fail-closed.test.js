process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const judgePath = require.resolve('../src/shared/services/judgeService');
const freshJudge = () => { delete require.cache[judgePath]; return require(judgePath); };
after(() => require('../src/shared/config/redis').redis.disconnect());

test('production never falls back to host execution when the isolated judge is unavailable', async t => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  t.mock.method(global, 'fetch', async () => ({ ok: false }));
  try {
    await assert.rejects(freshJudge().runCodeDirect('print(1)', 'python', ''), { statusCode: 503 });
  } finally { process.env.NODE_ENV = previous; }
});

test('pending, absent and unknown judge statuses never become accepted', async t => {
  for (const id of [undefined, 0, 1, 2, 99]) {
    t.mock.method(global, 'fetch', async url => url.endsWith('/about') ? { ok: true } : {
      ok: true, json: async () => ({ status: { id }, stdout: 'apparently correct' }),
    });
    const result = await freshJudge().runCodeDirect('print(1)', 'python', '');
    assert.equal(result.status, 'internal_error');
  }
});

test('terminal judge acceptance remains compatible', async t => {
  t.mock.method(global, 'fetch', async url => url.endsWith('/about') ? { ok: true } : {
    ok: true, json: async () => ({ status: { id: 3 }, stdout: '1', time: '0.01', memory: 1024 }),
  });
  const result = await freshJudge().runCodeDirect('print(1)', 'python', '');
  assert.equal(result.status, 'accepted');
  assert.equal(result.stdout, '1');
});
