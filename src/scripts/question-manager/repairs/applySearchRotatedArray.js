#!/usr/bin/env node
require('dotenv').config({ path: 'server/.env', quiet: true });
const fs = require('fs');
const mongoose = require('mongoose');
const { cases, referenceSolution } = require('./searchRotatedArray');
const { auditQuestion } = require('../core/questionAudit');
const { runCodeDirect } = require('../../../shared/services/judgeService');
const { redis } = require('../../../shared/config/redis');

const description = `You are given a strictly increasing array of distinct integers that may have been rotated. For example, [0,1,2,4,5,6,7] can become [4,5,6,7,0,1,2].

Find the 0-based index of target in the rotated array, or print -1 if target is absent. Your search must run in O(log n) time.`;
const inputFormat = 'Line 1: integer n, the array length.\nLine 2: n space-separated integers nums[i].\nLine 3: integer target.';
const outputFormat = 'Print the 0-based index of target, or -1 if it is absent.';
const normalize = (s) => String(s || '').replace(/\r\n/g, '\n').trim();
const sameCases = (a, b) => a.length === b.length && a.every((tc, i) =>
  normalize(tc.input) === normalize(b[i].input) && normalize(tc.expectedOutput) === normalize(b[i].expectedOutput));

const main = async () => {
  if (process.argv[2] !== '--apply') throw new Error('Pass --apply');
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'college-coding-platform', serverSelectionTimeoutMS: 20000,
  });
  const collection = mongoose.connection.db.collection('questions');
  const docs = await collection.find({ title: 'Search in Rotated Sorted Array' }).toArray();
  if (docs.length !== 4 || docs.some((doc) => doc.testCases?.length !== 3 || !sameCases(doc.testCases, docs[0].testCases))) {
    throw new Error('Expected four matching copies with three original cases; no updates made');
  }
  const original = docs[0].testCases;
  const results = await runCodeDirect(referenceSolution, 'java', original.map((tc) => tc.input));
  if (results.length !== original.length || results.some((result, i) => result.status !== 'accepted' ||
      normalize(result.stdout) !== normalize(original[i].expectedOutput))) {
    throw new Error('Original example outputs disagree with the reference solution; no updates made');
  }
  const seen = new Set(original.map((tc) => normalize(tc.input)));
  const testCases = [...original, ...cases.filter((tc) => !seen.has(normalize(tc.input)))];
  const backup = `/tmp/search-rotated-before-${Date.now()}.json`;
  fs.writeFileSync(backup, JSON.stringify(docs, null, 2), { mode: 0o600 });
  console.log(`Backup: ${backup}`);
  const operations = docs.map((doc) => ({ updateOne: {
    filter: { _id: doc._id, version: doc.version, 'testCases.3': { $exists: false } },
    update: { $set: { description, inputFormat, outputFormat, testCases, updatedAt: new Date() }, $inc: { version: 1 } },
  } }));
  const result = await collection.bulkWrite(operations, { ordered: true });
  if (result.modifiedCount !== 4) throw new Error('Concurrent change during update; inspect backup');
  const updated = await collection.find({ _id: { $in: docs.map((doc) => doc._id) } }).toArray();
  for (const doc of updated) {
    const issues = auditQuestion(doc).issues;
    if (issues.length) throw new Error(`Post-update audit failed: ${doc._id} ${issues.join(', ')}`);
    if (!sameCases(doc.testCases, testCases)) throw new Error(`Post-update case mismatch: ${doc._id}`);
  }
  console.log(`Verified ${updated.length} copies with ${testCases.length} cases each`);
};

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(async () => {
  await mongoose.disconnect();
  redis.disconnect();
});
