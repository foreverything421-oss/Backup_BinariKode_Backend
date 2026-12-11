#!/usr/bin/env node
require('dotenv').config({ path: 'server/.env', quiet: true });
const fs = require('fs');
const mongoose = require('mongoose');
const group = ['integer', 'mixed'].includes(process.argv[3]) ? process.argv[3] : 'simple';
const { specifications } = group === 'integer' ? require('./fiveIntegerProblems')
  : group === 'mixed' ? require('./fiveMixedProblems') : require('./fiveSimpleProblems');
const { auditQuestion } = require('../core/questionAudit');
const { runCodeDirect } = require('../../../shared/services/judgeService');
const { redis } = require('../../../shared/config/redis');

const normalize = (s) => String(s || '').replace(/\r\n/g, '\n').trim();
const sameCases = (a, b) => a.length === b.length && a.every((tc, i) =>
  normalize(tc.input) === normalize(b[i].input) && normalize(tc.expectedOutput) === normalize(b[i].expectedOutput));

const main = async () => {
  const mode = process.argv[2];
  if (!['--check', '--apply'].includes(mode)) throw new Error('Use --check or --apply');
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'college-coding-platform', serverSelectionTimeoutMS: 20000,
  });
  const collection = mongoose.connection.db.collection('questions');
  const ready = [];
  for (const [title, spec] of Object.entries(specifications)) {
    const docs = await collection.find({ title }).toArray();
    if (docs.length !== 4 || docs.some((doc) => !sameCases(doc.testCases || [], docs[0].testCases || []) ||
      JSON.stringify(doc.examples) !== JSON.stringify(docs[0].examples))) {
      throw new Error(`${title}: expected four copies with identical examples and cases`);
    }
    const original = docs[0].testCases;
    if (original.length < 2 || original.length > 4) throw new Error(`${title}: unexpected existing case count ${original.length}`);
    const output = await runCodeDirect(spec.referenceSolution, 'python', original.map((tc) => tc.input));
    if (output.length !== original.length || output.some((result, i) => result.status !== 'accepted' ||
      normalize(result.stdout) !== normalize(original[i].expectedOutput))) {
      throw new Error(`${title}: existing sample output disagrees with reference program`);
    }
    const seen = new Set(original.map((tc) => normalize(tc.input)));
    const testCases = [...original, ...spec.testCases.filter((tc) => !seen.has(normalize(tc.input)))];
    ready.push({ title, spec, docs, testCases });
  }
  console.log(JSON.stringify(ready.map((item) => ({ title: item.title, copies: 4, cases: item.testCases.length }))));
  if (mode === '--check') return;

  const backup = `/tmp/${group}-before-${Date.now()}.jsonl`;
  const fd = fs.openSync(backup, 'wx', 0o600);
  try {
    for (const item of ready) for (const doc of item.docs) fs.writeSync(fd, `${JSON.stringify(doc)}\n`);
  } finally { fs.closeSync(fd); }
  console.log(`Backup: ${backup}`);

  for (const item of ready) {
    const ops = item.docs.map((doc) => ({ updateOne: {
      filter: { _id: doc._id, version: doc.version, [`testCases.${doc.testCases.length}`]: { $exists: false } },
      update: { $set: { description: item.spec.description, inputFormat: item.spec.inputFormat,
        outputFormat: item.spec.outputFormat, testCases: item.testCases, updatedAt: new Date() }, $inc: { version: 1 } },
    } }));
    const result = await collection.bulkWrite(ops, { ordered: true });
    if (result.modifiedCount !== 4) throw new Error(`${item.title}: concurrent change; stopped`);
    const updated = await collection.find({ _id: { $in: item.docs.map((doc) => doc._id) } }).toArray();
    for (const doc of updated) {
      const issues = auditQuestion(doc).issues;
      if (issues.length) throw new Error(`${item.title}: post-update audit failed for ${doc._id}: ${issues.join(', ')}`);
      if (!sameCases(doc.testCases, item.testCases)) throw new Error(`${item.title}: post-update test mismatch for ${doc._id}`);
    }
    console.log(`Verified ${item.title}: 4 copies, ${item.testCases.length} cases each`);
  }
};

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(async () => {
  await mongoose.disconnect();
  redis.disconnect();
});
