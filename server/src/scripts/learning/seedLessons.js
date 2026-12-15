#!/usr/bin/env node
// Seeds original lessons (validated by validateLessons.js) into LearningLesson. Idempotent; never changes status/review
// of an existing lesson. Content changes bump `version`.
//   --target local|production [--confirm-db <name>] [--apply]
const crypto = require('node:crypto');
process.env.DISABLE_BULLMQ = 'true';
const mongoose = require('mongoose');
const lessons = require('../../shared/config/learning/lessons');
const taxonomy = require('../../shared/config/learning/taxonomy.v1.json');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
const topics = new Map(taxonomy.topics.map(t => [t.id, t]));

function build(l) {
  const t = topics.get(l.topicId);
  const label = { py: 'python', java: 'java', cpp: 'cpp' };
  return {
    lessonId: `lesson_${l.topicId}`, topicId: l.topicId, level: t.level, stage: t.stage, title: t.title, summary: l.summary,
    sections: l.sections, commonMistakes: l.mistakes, objectiveIds: t.subtopics.map(s => s.objectiveId),
    examples: Object.entries(label).map(([k, language]) => ({ title: l.example.title, language, code: l.example[k],
      explanation: `Expected output:\n${l.example.expect}` })),
  };
}
(async () => {
  const target = arg('--target'), apply = process.argv.includes('--apply');
  let uri, dbName;
  if (target === 'production') { uri = process.env.MONGODB_URI; dbName = process.env.DB_NAME; if (arg('--confirm-db') !== dbName) throw Error('--confirm-db must equal DB_NAME'); }
  else if (target === 'local') { uri = process.env.LOCAL_MONGODB_URI; dbName = arg('--local-db') || 'learning_rehearsal'; if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)/.test(uri || '')) throw Error('loopback LOCAL_MONGODB_URI required'); }
  else throw Error('--target local|production');
  await mongoose.connect(uri, { dbName, autoIndex: false, serverSelectionTimeoutMS: 15000, ...(target === 'local' ? { directConnection: true } : {}) });
  const C = mongoose.connection.collection('learninglessons');
  const LearningLesson = require('../../models/LearningLesson');
  const stats = { created: 0, updated: 0, unchanged: 0 };
  for (const l of lessons) {
    const doc = build(l);
    await new LearningLesson({ ...doc, status: 'draft' }).validate();
    const hash = crypto.createHash('sha256').update(JSON.stringify(doc)).digest('hex');
    const existing = await C.findOne({ lessonId: doc.lessonId });
    if (existing && existing.contentHash === hash) { stats.unchanged++; continue; }
    if (!apply) { stats[existing ? 'updated' : 'created']++; continue; }
    const now = new Date();
    if (existing) {
      await C.updateOne({ _id: existing._id, version: existing.version }, { $set: { ...doc, contentHash: hash, updatedAt: now }, $inc: { version: 1 } });
      stats.updated++;
    } else {
      await C.insertOne({ ...doc, contentHash: hash, version: 1, status: 'draft', createdAt: now, updatedAt: now,
        provenance: { source: 'original_binarikode', license: 'internal_original', reviewStatus: 'pending', reviewedBy: null, reviewedAt: null, evidenceReference: '' } });
      stats.created++;
    }
  }
  if (apply) { await C.createIndex({ lessonId: 1 }, { unique: true }); await C.createIndex({ topicId: 1, status: 1, level: 1 }); }
  console.log(JSON.stringify({ target, db: dbName, apply, ...stats }));
  await mongoose.disconnect(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
