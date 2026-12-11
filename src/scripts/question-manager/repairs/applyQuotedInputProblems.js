#!/usr/bin/env node
require('dotenv').config({ path: 'server/.env', quiet: true });
const fs = require('fs');
const mongoose = require('mongoose');
const { decodeHtmlEntities } = require('../core/decodeHtmlEntities');
const { auditQuestion } = require('../core/questionAudit');
const { specifications } = require('./quotedInputProblems');
const { runCodeDirect } = require('../../../shared/services/judgeService');
const { redis } = require('../../../shared/config/redis');

const inputBody = (value) => String(value).replace(/\r\n/g, '\n').replace(/\n$/, '');
const decodeInput = (value) => {
  const decoded = decodeHtmlEntities(inputBody(value));
  if (!decoded.startsWith('"') || !decoded.endsWith('"')) throw new Error(`Unexpected encoded input: ${value}`);
  return decoded.slice(1, -1);
};

const main = async () => {
  if (process.argv[2] !== '--apply') throw new Error('Pass --apply');
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'college-coding-platform', serverSelectionTimeoutMS: 20000,
  });
  const collection = mongoose.connection.db.collection('questions');
  const ready = [];
  for (const [title, spec] of Object.entries(specifications)) {
    const docs = await collection.find({ title }).toArray();
    if (docs.length !== 4 || docs.some((doc) => doc.testCases?.length !== 3 || doc.examples?.length !== 3)) {
      throw new Error(`${title}: expected four copies with three examples; no updates made`);
    }
    for (const doc of docs) {
      for (let i = 0; i < 3; i++) {
        if (inputBody(doc.testCases[i].input) !== doc.examples[i].input ||
          doc.testCases[i].expectedOutput.trim() !== doc.examples[i].output.trim()) {
          throw new Error(`${title}: example and judge case differ in ${doc._id}; no updates made`);
        }
      }
    }
    const publicCases = docs[0].testCases.map((tc) => ({
      input: `${decodeInput(tc.input)}\n`, expectedOutput: tc.expectedOutput,
      isHidden: Boolean(tc.isHidden),
    }));
    const results = await runCodeDirect(spec.referenceSolution, 'python', publicCases.map((tc) => tc.input));
    if (results.length !== 3 || results.some((result, i) => result.status !== 'accepted' ||
      result.stdout.trim() !== publicCases[i].expectedOutput.trim())) {
      throw new Error(`${title}: corrected example outputs disagree with reference program; no updates made`);
    }
    const seen = new Set(publicCases.map((tc) => inputBody(tc.input)));
    const testCases = [...publicCases, ...spec.testCases.filter((tc) => !seen.has(inputBody(tc.input)))];
    ready.push({ title, spec, docs, testCases });
  }
  const backup = `/tmp/quoted-input-before-${Date.now()}.jsonl`;
  const fd = fs.openSync(backup, 'wx', 0o600);
  try { for (const item of ready) for (const doc of item.docs) fs.writeSync(fd, `${JSON.stringify(doc)}\n`); }
  finally { fs.closeSync(fd); }
  console.log(`Backup: ${backup}`);
  for (const item of ready) {
    const operations = item.docs.map((doc) => ({ updateOne: {
      filter: { _id: doc._id, version: doc.version, 'testCases.3': { $exists: false } },
      update: { $set: {
        description: item.spec.description, inputFormat: item.spec.inputFormat,
        outputFormat: item.spec.outputFormat,
        examples: doc.examples.map((ex) => ({ ...ex, input: decodeInput(ex.input) })),
        testCases: item.testCases, updatedAt: new Date(),
      }, $inc: { version: 1 } },
    } }));
    const result = await collection.bulkWrite(operations, { ordered: true });
    if (result.modifiedCount !== 4) throw new Error(`${item.title}: concurrent update; inspect backup`);
    const updated = await collection.find({ _id: { $in: item.docs.map((doc) => doc._id) } }).toArray();
    for (const doc of updated) {
      const issues = auditQuestion(doc).issues;
      if (issues.length) throw new Error(`${item.title}: post-update audit failed for ${doc._id}: ${issues.join(', ')}`);
    }
    console.log(`Verified ${item.title}: 4 copies, ${item.testCases.length} cases each`);
  }
};

main().catch((error) => { console.error(error.message); process.exitCode = 1; }).finally(async () => {
  await mongoose.disconnect(); redis.disconnect();
});
