#!/usr/bin/env node
// Read-only audit. Output contains no test case input or expected output.
require('dotenv').config({ path: 'server/.env', quiet: true });
const mongoose = require('mongoose');
const { auditQuestion } = require('./core/questionAudit');

const main = async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || 'college-coding-platform',
    serverSelectionTimeoutMS: 20000,
  });
  const cursor = mongoose.connection.db.collection('questions').find({}, {
    projection: { title: 1, description: 1, inputFormat: 1, outputFormat: 1, constraints: 1, examples: 1, testCases: 1 },
  });
  const totals = {};
  let count = 0;
  for await (const question of cursor) {
    const result = auditQuestion(question);
    count++;
    for (const issue of result.issues) totals[issue] = (totals[issue] || 0) + 1;
    console.log(JSON.stringify(result));
  }
  console.error(JSON.stringify({ count, issues: totals }));
};

main().catch((error) => {
  console.error(`Audit failed: ${error.message}`);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
