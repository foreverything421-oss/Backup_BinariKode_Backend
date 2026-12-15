#!/usr/bin/env node
// Stores generated language variants under the SAME question (no new records, ids/versions/hashes/approvals untouched).
// Dry-run by default. Production: --apply --confirm-db <DB_NAME> with MONGODB_URI. Variants start as reviewStatus 'pending'.
// Usage: node apply.js --uri <mongo uri> --db <name> [--apply --confirm-db <name>]
const fs = require('node:fs'), path = require('node:path');
const { MongoClient } = require('mongodb');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
(async () => {
  const uri = arg('--uri'), db = arg('--db'), apply = process.argv.includes('--apply');
  if (!uri || !db) throw Error('--uri and --db required');
  if (apply && arg('--confirm-db') !== db) throw Error('--confirm-db must equal --db');
  const dir = path.join(__dirname, '../../../../.local/variants');
  const variants = JSON.parse(fs.readFileSync(path.join(dir, 'variants.json')));
  const client = await MongoClient.connect(uri); const col = client.db(db).collection('masterquestions');
  const ops = []; const st = { questions: 0, variants: 0, skippedExisting: 0, missing: 0, byLang: {} };
  for (const [id, vs] of Object.entries(variants)) {
    const q = await col.findOne({ masterQuestionId: id, kind: 'mcq' }, { projection: { 'mcq.variants': 1, 'mcq.baseLanguage': 1, 'mcq.correctOptionIds': 1, 'mcq.options': 1 } });
    if (!q) { st.missing++; continue; }
    const baseIds = q.mcq.options.map(o => o.id).sort().join('|');
    const have = new Map((q.mcq.variants || []).map(v => [v.language, v]));
    const fresh = vs.filter(v => v.options.map(o => o.id).sort().join('|') === baseIds && !have.has(v.language))
      .map(v => ({ ...v, reviewStatus: 'pending', reviewedBy: null, reviewedAt: null }));
    st.skippedExisting += vs.length - fresh.length;
    if (!fresh.length && q.mcq.baseLanguage) continue;
    st.questions++; for (const v of fresh) { st.variants++; st.byLang[v.language] = (st.byLang[v.language] || 0) + 1; }
    ops.push({ updateOne: { filter: { masterQuestionId: id }, update: { $set: { 'mcq.baseLanguage': 'python' }, ...(fresh.length ? { $push: { 'mcq.variants': { $each: fresh } } } : {}) } } });
  }
  // generated C++ questions keep C++ as their base language
  const cpp = { updateMany: { filter: { kind: 'mcq', description: /```cpp\n/, 'mcq.baseLanguage': { $exists: false } }, update: { $set: { 'mcq.baseLanguage': 'cpp' } } } };
  console.log(db, apply ? 'APPLY' : 'DRY-RUN', JSON.stringify(st));
  if (apply) { for (let i = 0; i < ops.length; i += 100) await col.bulkWrite(ops.slice(i, i + 100), { ordered: false }); const r = await col.bulkWrite([cpp]); console.log('cpp base set', r.modifiedCount); }
  await client.close();
})().catch(e => { console.error(e.message); process.exit(1); });
