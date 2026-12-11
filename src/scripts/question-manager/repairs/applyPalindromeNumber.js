#!/usr/bin/env node
require('dotenv').config({ path: 'server/.env', quiet: true });
const fs = require('fs');
const mongoose = require('mongoose');
const { testCases: prepared } = require('./palindromeNumber');
const { auditQuestion } = require('../core/questionAudit');

const description = `Given a 32-bit signed integer x, determine whether it reads the same forward and backward.

Negative integers are not palindromes because the minus sign appears only at the beginning.`;
const inputFormat = 'One line containing the integer x.';
const outputFormat = 'Print true if x is a palindrome, otherwise print false (lowercase).';
const publicCases = [
  { input: '121\n', expectedOutput: 'true', isHidden: false },
  { input: '-121\n', expectedOutput: 'false', isHidden: false },
  { input: '10\n', expectedOutput: 'false', isHidden: false },
];
const testCases = [...publicCases, ...prepared.filter((tc) => !new Set(publicCases.map((p) => p.input)).has(tc.input))];

const main = async () => {
  if (process.argv[2] !== '--apply') throw new Error('Pass --apply to update the reviewed question copies');
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'college-coding-platform', serverSelectionTimeoutMS: 20000,
  });
  const collection = mongoose.connection.db.collection('questions');
  const docs = await collection.find({ title: 'Palindrome Number' }).toArray();
  if (docs.length !== 4) throw new Error(`Expected 4 copies; found ${docs.length}`);
  for (const doc of docs) {
    if (doc.testCases?.length !== 3 || doc.examples?.length !== 3) throw new Error(`Unexpected existing content for ${doc._id}; no updates made`);
  }
  const backup = `/tmp/palindrome-number-before-${Date.now()}.json`;
  fs.writeFileSync(backup, JSON.stringify(docs, null, 2), { mode: 0o600 });
  console.log(`Backup: ${backup}`);
  for (const doc of docs) {
    const result = await collection.updateOne(
      { _id: doc._id, version: doc.version, 'testCases.3': { $exists: false } },
      { $set: { description, inputFormat, outputFormat, testCases, updatedAt: new Date() }, $inc: { version: 1 } }
    );
    if (result.modifiedCount !== 1) throw new Error(`Concurrent change for ${doc._id}; stopped`);
    const updated = await collection.findOne({ _id: doc._id });
    const issues = auditQuestion(updated).issues;
    if (issues.length) throw new Error(`Post-update audit failed for ${doc._id}: ${issues.join(', ')}`);
    console.log(`Verified ${doc._id}: ${updated.testCases.length} cases, version ${updated.version}`);
  }
};

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
