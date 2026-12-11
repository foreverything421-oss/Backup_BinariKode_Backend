#!/usr/bin/env node
// Apply only fixtures that have an independent oracle and a platform-judge test.
require('dotenv').config({ path: 'server/.env', quiet: true });
const fs = require('fs');
const mongoose = require('mongoose');
const { CURATED_QUESTIONS } = require('../seed/curatedQuestions');
const { auditQuestion } = require('../core/questionAudit');
const verified = {
  'valid-parentheses': require('./validParentheses'),
  'reverse-a-string': require('./nextCuratedBatch').specifications['reverse-a-string'],
  'find-missing-number': require('./nextCuratedBatch').specifications['find-missing-number'],
  'contains-duplicate': require('./nextCuratedBatch').specifications['contains-duplicate'],
  'binary-search': require('./secondCuratedBatch').specifications['binary-search'],
  'climbing-stairs': require('./secondCuratedBatch').specifications['climbing-stairs'],
  'best-time-to-buy-and-sell-stock': require('./secondCuratedBatch').specifications['best-time-to-buy-and-sell-stock'],
  ...require('./verifiedBatch25').specifications,
};

const main = async () => {
  const slug = process.argv[2];
  if (!verified[slug] || process.argv[3] !== '--apply') throw new Error('Usage: node applyCuratedRepair.js <verified-slug> --apply');
  const base = CURATED_QUESTIONS.find((q) => q.slug === slug);
  const prepared = verified[slug].testCases;
  const seen = new Set(base.testCases.map((tc) => tc.input.trim()));
  const testCases = [...base.testCases, ...prepared.filter((tc) => !seen.has(tc.input.trim()))];
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'college-coding-platform', serverSelectionTimeoutMS: 20000,
  });
  const collection = mongoose.connection.db.collection('questions');
  const docs = await collection.find({ title: base.title }).toArray();
  if (docs.length !== 4) throw new Error(`Expected 4 copies; found ${docs.length}`);
  const existingCount = docs[0].testCases?.length;
  if (!existingCount || existingCount > base.testCases.length) throw new Error('Unexpected existing case count; no updates made');
  for (const doc of docs) {
    if (doc.testCases?.length !== existingCount ||
        doc.testCases.some((tc, i) => tc.input.trim() !== base.testCases[i].input.trim() || tc.expectedOutput.trim() !== base.testCases[i].expectedOutput.trim())) {
      throw new Error(`Unexpected existing cases for ${doc._id}; no updates made`);
    }
  }
  const backup = `/tmp/${slug}-before-${Date.now()}.json`;
  fs.writeFileSync(backup, JSON.stringify(docs, null, 2), { mode: 0o600 });
  console.log(`Backup: ${backup}`);
  for (const doc of docs) {
    const result = await collection.updateOne(
      { _id: doc._id, version: doc.version, [`testCases.${existingCount}`]: { $exists: false } },
      { $set: { description: base.description, inputFormat: base.inputFormat, outputFormat: base.outputFormat, constraints: base.constraints, testCases, updatedAt: new Date() }, $inc: { version: 1 } }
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
