#!/usr/bin/env node
// Copies hash-matched validation records (current content+test-suite hash only) from the loopback rehearsal DB to production.
// Usage: --ids-file f.json --confirm-db <DB_NAME> [--apply]
process.env.DISABLE_BULLMQ = 'true';
const fs = require('node:fs');
const mongoose = require('mongoose');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
(async () => {
  if (arg('--confirm-db') !== process.env.DB_NAME) throw Error('--confirm-db must equal DB_NAME');
  const { getPreparedItems } = require('./preparedItems');
  const { buildMasterPayload } = require('../question-manager/pipeline/masterImportPipeline');
  const ids = new Set(JSON.parse(fs.readFileSync(arg('--ids-file'), 'utf8')));
  const want = new Map(getPreparedItems().concat(arg('--extra-file') ? JSON.parse(fs.readFileSync(arg('--extra-file'), 'utf8')) : []).filter(i => ids.has(i.masterQuestionId)).map(i => { const p = buildMasterPayload(i); return [i.masterQuestionId, p]; }));
  const local = await mongoose.createConnection(process.env.LOCAL_MONGODB_URI, { dbName: 'learning_rehearsal', directConnection: true, autoIndex: false }).asPromise();
  const prod = await mongoose.createConnection(process.env.MONGODB_URI, { dbName: process.env.DB_NAME, autoIndex: false }).asPromise();
  const recs = (await local.collection('questionvalidationrecords').find({ masterQuestionId: { $in: [...ids] } }).toArray())
    .filter(r => { const p = want.get(r.masterQuestionId); return p && r.contentHash === p.contentHash && r.testSuiteHash === p.testSuiteHash; });
  let written = 0;
  if (process.argv.includes('--apply')) {
    for (const r of recs) {
      const { _id, ...rest } = r;
      const res = await prod.collection('questionvalidationrecords').updateOne({ masterQuestionId: r.masterQuestionId, questionVersion: r.questionVersion,
        contentHash: r.contentHash, testSuiteHash: r.testSuiteHash, language: r.language, environment: r.environment }, { $set: rest }, { upsert: true });
      written += res.upsertedCount + res.modifiedCount;
    }
  }
  const covered = new Set(recs.map(r => r.masterQuestionId));
  console.log(JSON.stringify({ requested: ids.size, withCurrentRecords: covered.size, records: recs.length, written, apply: process.argv.includes('--apply') }));
  await local.close(); await prod.close(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
