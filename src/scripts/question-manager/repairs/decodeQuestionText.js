#!/usr/bin/env node
// Decode HTML entities in existing question text. Does not alter examples' I/O or judge cases.
require('dotenv').config({ path: 'server/.env', quiet: true });
const fs = require('fs');
const mongoose = require('mongoose');
const { decodeHtmlEntities } = require('../core/decodeHtmlEntities');

const makePatch = (doc) => {
  const patch = {};
  for (const field of ['description', 'inputFormat', 'outputFormat']) {
    if (typeof doc[field] === 'string') {
      const decoded = decodeHtmlEntities(doc[field]);
      if (decoded !== doc[field]) patch[field] = decoded;
    }
  }
  if (Array.isArray(doc.constraints)) {
    const decoded = doc.constraints.map((v) => typeof v === 'string' ? decodeHtmlEntities(v) : v);
    if (decoded.some((v, i) => v !== doc.constraints[i])) patch.constraints = decoded;
  }
  if (Array.isArray(doc.examples)) {
    const decoded = doc.examples.map((ex) => ({
      ...ex,
      explanation: typeof ex.explanation === 'string' ? decodeHtmlEntities(ex.explanation) : ex.explanation,
    }));
    if (decoded.some((v, i) => v.explanation !== doc.examples[i].explanation)) patch.examples = decoded;
  }
  return patch;
};

const main = async () => {
  if (process.argv[2] !== '--apply') throw new Error('Pass --apply to update existing question text');
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'college-coding-platform', serverSelectionTimeoutMS: 20000,
  });
  const collection = mongoose.connection.db.collection('questions');
  const docs = await collection.find({}, {
    projection: { description: 1, inputFormat: 1, outputFormat: 1, constraints: 1, examples: 1, version: 1 },
  }).toArray();
  const changes = docs.map((doc) => ({ doc, patch: makePatch(doc) })).filter(({ patch }) => Object.keys(patch).length);
  const backup = `/tmp/question-text-before-${Date.now()}.jsonl`;
  const fd = fs.openSync(backup, 'wx', 0o600);
  try {
    for (const { doc } of changes) fs.writeSync(fd, `${JSON.stringify(doc)}\n`);
  } finally {
    fs.closeSync(fd);
  }
  console.log(`Backup: ${backup}; records to update: ${changes.length}`);
  let updated = 0;
  for (const { doc, patch } of changes) {
    const result = await collection.updateOne(
      { _id: doc._id, version: doc.version, description: doc.description },
      { $set: { ...patch, updatedAt: new Date() }, $inc: { version: 1 } }
    );
    if (result.modifiedCount !== 1) throw new Error(`Stopped after ${updated} updates: record ${doc._id} changed concurrently`);
    updated++;
    if (updated % 250 === 0) console.log(`Updated ${updated}/${changes.length}`);
  }
  console.log(`Updated ${updated} question records`);
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  }).finally(() => mongoose.disconnect());
}

module.exports = { makePatch };
