#!/usr/bin/env node
// Read-only coverage audit of curriculum coding questions in production vs the per-difficulty targets.
// Usage: --confirm-db <DB_NAME> [--source original_binarikode]   Writes .local/curriculum-audit/test-coverage.json
process.env.DISABLE_BULLMQ = 'true';
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
const TARGET = { Easy: { pub: [3, 5], hid: [15, 25] }, Medium: { pub: [3, 5], hid: [25, 40] }, Hard: { pub: [3, 5], hid: [40, 60] } };
const median = a => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
(async () => {
  if (arg('--confirm-db') !== process.env.DB_NAME) throw Error('--confirm-db must equal DB_NAME');
  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME, autoIndex: false });
  const docs = await mongoose.connection.collection('masterquestions').find({ kind: 'programming', 'provenance.source': arg('--source') || 'original_binarikode' },
    { projection: { masterQuestionId: 1, difficulty: 1, 'learning.level': 1, 'learning.pool': 1, 'learning.primaryTopicId': 1, constraints: 1, testCases: 1, publicationState: 1 } }).toArray();
  const rows = docs.map(d => {
    const tc = d.testCases || [], pub = tc.filter(t => t.disclosure === 'public_sample').length, hid = tc.length - pub;
    const lens = tc.map(t => String(t.input || '').length), tg = TARGET[d.difficulty] || TARGET.Medium;
    return { id: d.masterQuestionId, difficulty: d.difficulty, level: d.learning?.level, pool: d.learning?.pool, topic: d.learning?.primaryTopicId,
      total: tc.length, public: pub, hidden: hid, maxInputChars: Math.max(0, ...lens), hiddenGap: Math.max(0, tg.hid[0] - hid), meetsHidden: hid >= tg.hid[0], meetsPublic: pub >= tg.pub[0] };
  });
  const by = (f) => rows.reduce((o, r) => { const k = f(r); (o[k] = o[k] || { q: 0, total: 0, hidden: 0, meets: 0 }); o[k].q++; o[k].total += r.total; o[k].hidden += r.hidden; o[k].meets += r.meetsHidden ? 1 : 0; return o; }, {});
  const totals = rows.map(r => r.total);
  const summary = { questions: rows.length, totalCases: totals.reduce((a, b) => a + b, 0), public: rows.reduce((a, r) => a + r.public, 0), hidden: rows.reduce((a, r) => a + r.hidden, 0),
    min: Math.min(...totals), max: Math.max(...totals), avg: +(totals.reduce((a, b) => a + b, 0) / rows.length).toFixed(1), median: median(totals),
    meetHiddenTarget: rows.filter(r => r.meetsHidden).length, neededHiddenCases: rows.reduce((a, r) => a + r.hiddenGap, 0),
    withLargeInput: rows.filter(r => r.maxInputChars >= 10000).length, byDifficulty: by(r => r.difficulty), byLevel: by(r => r.level), byPool: by(r => r.pool) };
  fs.writeFileSync(path.join(__dirname, '../../../.local/curriculum-audit/test-coverage.json'), JSON.stringify({ summary, rows }, null, 1), { mode: 0o600 });
  console.log(JSON.stringify(summary, null, 1));
  await mongoose.disconnect(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
