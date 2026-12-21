#!/usr/bin/env node
// Applies the prepared master specs (repairs + learning metadata) through the existing runMasterImport pipeline.
//   --target local|production   (local: COMPANY_LOCAL_MONGODB_URI-style loopback via LOCAL_MONGODB_URI; production: MONGODB_URI/DB_NAME + --confirm-db)
//   --scope updates|creates     updates = specs matching existing production masters; creates = new masters
//   --apply                     otherwise dry_run (read-only)
//   --clone-from-production     (local only) copy production masterquestions into the local scratch DB first
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
process.env.DISABLE_BULLMQ = 'true';
const mongoose = require('mongoose');
const R = '../../';
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
const has = n => process.argv.includes(n);
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const loopback = u => /^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(u || '');

(async () => {
  const target = arg('--target'), scope = arg('--scope') || 'updates', apply = has('--apply');
  if (!['local', 'production'].includes(target) || !['updates', 'creates'].includes(scope)) throw Error('bad arguments');
  const { getPreparedItems } = require('./preparedItems');
  const { runMasterImport } = require(R + 'scripts/question-manager/pipeline/masterImportPipeline');
  const outDir = path.join(__dirname, '../../../.local/curriculum-audit/runs');
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  let uri, dbName;
  if (target === 'production') {
    uri = process.env.MONGODB_URI; dbName = process.env.DB_NAME;
    if (!uri || arg('--confirm-db') !== dbName) throw Error('--confirm-db must equal DB_NAME');
  } else { uri = process.env.LOCAL_MONGODB_URI; dbName = arg('--local-db') || 'learning_rehearsal'; if (!loopback(uri)) throw Error('loopback LOCAL_MONGODB_URI required'); }
  await mongoose.connect(uri, { dbName, autoIndex: false, serverSelectionTimeoutMS: 15000, ...(target === 'local' ? { directConnection: true } : {}) });
  const MQ = mongoose.connection.collection('masterquestions');
  if (target === 'local' && has('--clone-from-production')) {
    const prod = await mongoose.createConnection(process.env.PROD_MONGODB_URI, { dbName: process.env.PROD_DB_NAME, autoIndex: false }).asPromise();
    const docs = await prod.collection('masterquestions').find({}).toArray(); await prod.close();
    await MQ.deleteMany({}); await MQ.insertMany(docs);
    await MQ.createIndex({ masterQuestionId: 1 }, { unique: true }); await MQ.createIndex({ slug: 1 }, { unique: true, sparse: true });
    console.log('cloned', docs.length);
  }
  const existingIds = new Set((await MQ.find({}, { projection: { masterQuestionId: 1 } }).toArray()).map(d => d.masterQuestionId));
  // The engine caps stdout at 256 KB; stdin is streamed, so only large OUTPUT is a hazard (engine cap 262,144 bytes; guard leaves a margin).
  const big = it => (it.testCases || []).some(t => String(t.expectedOutput || '').length > 250000);
  const all = getPreparedItems().concat(arg('--extra-file') ? JSON.parse(fs.readFileSync(arg('--extra-file'), 'utf8')) : []);
  const internalOnly = it => !has('--internal-only') || (it.provenance?.source === 'original_binarikode' && it.provenance?.license === 'internal_original');
  const only = arg('--ids-file') ? new Set(JSON.parse(fs.readFileSync(arg('--ids-file'), 'utf8'))) : null;
  const items = all.filter(it => (scope === 'updates') === existingIds.has(it.masterQuestionId) && !big(it) && internalOnly(it) && (!only || only.has(it.masterQuestionId)));
  const skippedBig = all.filter(big).length;
  let backup = null;
  if (apply && scope === 'updates') {
    const docs = await MQ.find({ masterQuestionId: { $in: items.map(i => i.masterQuestionId) } }).toArray();
    const body = JSON.stringify(docs); backup = path.join(outDir, `pre-apply-${target}-${Date.now()}.json`);
    fs.writeFileSync(backup, body, { mode: 0o600 }); console.log('backup', backup, docs.length, sha(body));
  }
  const res = await runMasterImport(items, { mode: apply ? 'apply' : 'dry_run', sourceName: `prepared-specs-${scope}`, batchSize: 25, concurrency: 2,
    backupDir: apply ? outDir : null, manifestPath: apply ? path.join(outDir, `manifest-${target}-${scope}-${Date.now()}.json`) : null });
  console.log(JSON.stringify({ target, db: dbName, scope, apply, selected: items.length, skippedLargeOutput: skippedBig, ...Object.fromEntries(Object.entries(res).filter(([, v]) => typeof v !== 'object')) }));
  await mongoose.disconnect(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
