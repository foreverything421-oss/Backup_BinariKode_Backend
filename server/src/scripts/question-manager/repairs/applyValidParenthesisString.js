#!/usr/bin/env node
// Apply the reviewed repair to all college copies. Keeps IDs, history, and assessment snapshots.
require('dotenv').config({ path: 'server/.env', quiet: true });
const fs = require('fs');
const mongoose = require('mongoose');
const { testCases: hiddenCases } = require('./validParenthesisString');
const { auditQuestion } = require('../core/questionAudit');

const description = `Given a string s containing only '(', ')' and '*', determine whether it can form a valid parenthesis string.

Every '(' must be matched with a later ')'. Each '*' may act as '(', ')' or an empty string. Print true if at least one choice for the '*' characters makes the string valid; otherwise print false.`;
const inputFormat = 'One line containing the string s.';
const outputFormat = 'Print true if s can be valid, otherwise print false (lowercase).';
const constraints = ['1 <= s.length <= 100', "Each character of s is '(', ')' or '*'."];
const publicCases = [
  { input: '()\n', expectedOutput: 'true', isHidden: false },
  { input: '(*)\n', expectedOutput: 'true', isHidden: false },
  { input: '(*))\n', expectedOutput: 'true', isHidden: false },
];
const testCases = [...publicCases, ...hiddenCases];

const main = async () => {
  if (process.argv[2] !== '--apply') throw new Error('Pass --apply to update the reviewed question copies');
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'college-coding-platform', serverSelectionTimeoutMS: 20000,
  });
  const collection = mongoose.connection.db.collection('questions');
  const docs = await collection.find({ title: 'Valid Parenthesis String' }).toArray();
  if (docs.length !== 4) throw new Error(`Expected 4 college copies; found ${docs.length}`);
  for (const doc of docs) {
    if (doc.testCases?.length !== 3 || doc.examples?.length !== 3) throw new Error(`Unexpected existing content for ${doc._id}; no updates made`);
  }
  const backup = `/tmp/valid-parenthesis-before-${Date.now()}.json`;
  fs.writeFileSync(backup, JSON.stringify(docs, null, 2), { mode: 0o600 });
  console.log(`Backup: ${backup}`);
  for (const doc of docs) {
    const result = await collection.updateOne(
      { _id: doc._id, version: doc.version, 'testCases.3': { $exists: false } },
      { $set: { description, inputFormat, outputFormat, constraints, testCases, updatedAt: new Date() }, $inc: { version: 1 } }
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
