#!/usr/bin/env node
// Read-only: writes an owner-facing review packet (.local/curriculum-audit/review-packet/) for content awaiting review.
// Usage: --confirm-db <DB_NAME>. Never records any review; the owner runs recordContentReview.js after actually reviewing.
process.env.DISABLE_BULLMQ = 'true';
const fs = require('node:fs'); const path = require('node:path'); const mongoose = require('mongoose');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
(async () => {
  if (arg('--confirm-db') !== process.env.DB_NAME) throw Error('--confirm-db must equal DB_NAME');
  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME, autoIndex: false });
  const MQ = mongoose.connection.collection('masterquestions'), Rec = mongoose.connection.collection('questionvalidationrecords');
  const pending = await MQ.find({ 'provenance.source': 'original_binarikode', 'provenance.reviewStatus': 'pending', 'learning.primaryTopicId': { $exists: true } },
    { projection: { masterQuestionId: 1, kind: 1, title: 1, difficulty: 1, description: 1, mcq: 1, 'learning.primaryTopicId': 1, 'learning.pool': 1, testCases: { $slice: 2 } } }).toArray();
  const dir = path.join(__dirname, '../../../.local/curriculum-audit/review-packet'); fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const by = {}; for (const q of pending) { const k = `${q.kind}/${q.learning.pool}`; by[k] = (by[k] || 0) + 1; }
  const mcq = pending.filter(q => q.kind === 'mcq').sort((a, b) => a.learning.primaryTopicId.localeCompare(b.learning.primaryTopicId) || a.masterQuestionId.localeCompare(b.masterQuestionId));
  let md = '# MCQ review sheet\n\nEach item: prompt, options, marked answer. Generated (mq_mcq-g-*) answers are program-execution results; authored (mq_mcq-c-*) answers need your judgment.\n\n';
  for (const q of mcq) md += `## ${q.masterQuestionId} [${q.learning.primaryTopicId}, ${q.difficulty}, ${q.learning.pool}]\n${q.mcq.prompt}\n${q.mcq.options.map(o => `- ${o.id}. ${o.text}${q.mcq.correctOptionIds.includes(o.id) ? '  **(answer)**' : ''}`).join('\n')}\nWhy: ${q.mcq.explanation}\n\n`;
  fs.writeFileSync(path.join(dir, 'mcq-review.md'), md, { mode: 0o600 });
  const coding = pending.filter(q => q.kind === 'programming').map(q => ({ id: q.masterQuestionId, topic: q.learning.primaryTopicId, pool: q.learning.pool, difficulty: q.difficulty, title: q.title }));
  fs.writeFileSync(path.join(dir, 'coding-review.json'), JSON.stringify(coding, null, 1), { mode: 0o600 });
  const valid = await Rec.countDocuments({ validationStatus: 'locally_execution_validated' });
  const summary = { generatedAt: new Date().toISOString(), pendingByKindPool: by, mcqSheetItems: mcq.length, codingItems: coding.length, executionValidatedRecords: valid,
    ownerCommand: 'node src/scripts/learning/recordContentReview.js --target production --confirm-db <DB_NAME> --reviewer "<your name>" --evidence "<what you actually reviewed>" --scope mcq|coding|lessons --include-classification [--ids-file f.json] --apply  (dry-run first by omitting --apply)' };
  fs.writeFileSync(path.join(dir, 'summary.json'), JSON.stringify(summary, null, 1), { mode: 0o600 });
  console.log(JSON.stringify(summary, null, 1)); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
