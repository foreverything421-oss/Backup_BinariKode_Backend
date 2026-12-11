#!/usr/bin/env node
require('dotenv').config({ path: 'server/.env', quiet: true });
const fs = require('fs');
const mongoose = require('mongoose');
const { CURATED_QUESTIONS } = require('../seed/curatedQuestions');
const { specifications } = require('./verifiedBatch25');
const { auditQuestion } = require('../core/questionAudit');

const sameCase = (a, b) => a.input.trim() === b.input.trim() && a.expectedOutput.trim() === b.expectedOutput.trim();
const isKnownEncodedPalindrome = (doc) => doc.version === 2 && doc.testCases?.length === 2 &&
  doc.testCases[0].input.trim() === '&quot;race a car&quot;' && doc.testCases[0].expectedOutput.trim() === 'false' &&
  doc.testCases[1].input.trim() === '&quot; &quot;' && doc.testCases[1].expectedOutput.trim() === 'true';

const main = async () => {
  const mode = process.argv[2];
  if (!['--check', '--apply'].includes(mode)) throw new Error('Use --check or --apply');
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'college-coding-platform', serverSelectionTimeoutMS: 20000,
  });
  const collection = mongoose.connection.db.collection('questions');
  const ready = [];
  const completed = [];
  const skipped = [];
  for (const [slug, spec] of Object.entries(specifications)) {
    const base = CURATED_QUESTIONS.find((q) => q.slug === slug);
    const docs = await collection.find({ title: spec.title }).toArray();
    const seenTarget = new Set(base.testCases.map((tc) => tc.input.trim()));
    const targetCases = [...base.testCases, ...spec.testCases.filter((tc) => !seenTarget.has(tc.input.trim()))];
    if (docs.length === 4 && docs.every((doc) => doc.testCases?.length === targetCases.length &&
        doc.testCases.every((tc, i) => sameCase(tc, targetCases[i])) &&
        doc.description === base.description && doc.inputFormat === base.inputFormat && doc.outputFormat === base.outputFormat)) {
      for (const doc of docs) {
        const issues = auditQuestion(doc).issues;
        if (issues.length) throw new Error(`Already-updated ${slug} failed audit: ${issues.join(', ')}`);
      }
      completed.push({ slug, copies: docs.length, cases: targetCases.length });
      continue;
    }
    const existingCount = docs[0]?.testCases?.length;
    const knownPalindrome = slug === 'valid-palindrome' && docs.length === 4 && docs.every(isKnownEncodedPalindrome);
    if (docs.length !== 4 || !existingCount || existingCount > base.testCases.length ||
        (!knownPalindrome && docs.some((doc) => doc.testCases?.length !== existingCount ||
          doc.testCases.some((tc, i) => !sameCase(tc, base.testCases[i]))))) {
      skipped.push({ slug, reason: 'stored copies differ from reviewed starting cases', copies: docs.length });
      continue;
    }
    const testCases = targetCases;
    ready.push({ slug, base, docs, existingCount, testCases, knownPalindrome });
  }
  console.log(JSON.stringify({ ready: ready.map((item) => ({ slug: item.slug, copies: item.docs.length, cases: item.testCases.length })), completed, skipped }));
  if (mode === '--check' || ready.length === 0) return;

  const backup = `/tmp/verified-batch-25-before-${Date.now()}.jsonl`;
  const fd = fs.openSync(backup, 'wx', 0o600);
  try {
    for (const item of ready) for (const doc of item.docs) fs.writeSync(fd, `${JSON.stringify(doc)}\n`);
  } finally {
    fs.closeSync(fd);
  }
  console.log(`Backup: ${backup}`);

  for (const item of ready) {
    const operations = item.docs.map((doc) => ({ updateOne: {
      filter: { _id: doc._id, version: doc.version, [`testCases.${item.existingCount}`]: { $exists: false } },
      update: {
        $set: {
          description: item.base.description, inputFormat: item.base.inputFormat,
          outputFormat: item.base.outputFormat, constraints: item.base.constraints,
          testCases: item.testCases,
          ...(item.knownPalindrome ? { examples: item.base.examples } : {}),
          updatedAt: new Date(),
        },
        $inc: { version: 1 },
      },
    } }));
    const result = await collection.bulkWrite(operations, { ordered: true });
    if (result.modifiedCount !== item.docs.length) throw new Error(`Stopped: concurrent change while updating ${item.slug}`);
    const updated = await collection.find({ _id: { $in: item.docs.map((doc) => doc._id) } }).toArray();
    for (const doc of updated) {
      const issues = auditQuestion(doc).issues;
      if (issues.length) throw new Error(`Stopped: post-update audit failed for ${doc._id}: ${issues.join(', ')}`);
      if (doc.testCases.length !== item.testCases.length || doc.version !== item.docs.find((old) => old._id.equals(doc._id)).version + 1) {
        throw new Error(`Stopped: post-update mismatch for ${doc._id}`);
      }
    }
    console.log(`Verified ${item.slug}: ${updated.length} copies, ${item.testCases.length} cases each`);
  }
};

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
