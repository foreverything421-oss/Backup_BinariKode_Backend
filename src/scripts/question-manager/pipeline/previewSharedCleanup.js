#!/usr/bin/env node
// Read-only database census. Writes a restricted local manifest; never mutates MongoDB.
require('dotenv').config({ quiet: true });
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const College = require('../../../models/College');
const { previewCleanupScope, REAL_INSTITUTION_CODE } = require('./sharedBankCleanupScope');
const { runAsPlatform } = require('../../../shared/context/tenantContext');

async function main() {
  const output = process.argv[2];
  const databaseName = process.argv[3];
  if (!output || !path.isAbsolute(output)) throw new Error('An absolute local output path is required.');
  if (!databaseName) throw new Error('An explicit MongoDB database name is required.');
  if (fs.existsSync(output)) throw new Error('Output exists; refusing to overwrite.');
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
  mongoose.set('autoIndex', false);
  mongoose.set('autoCreate', false);
  await mongoose.connect(process.env.MONGODB_URI, { dbName: databaseName, autoIndex: false, autoCreate: false,
    serverSelectionTimeoutMS: 10000 });
  try {
    const colleges = await runAsPlatform(async () => College.find().select('_id code name').sort({ code: 1 }).lean());
    if (colleges.filter(college => college.code === REAL_INSTITUTION_CODE).length !== 1) {
      throw new Error('Expected exactly one OIST institution with code 0105; no manifest written.');
    }
    const institutions = [];
    for (const college of colleges) {
      const rows = [];
      let cursor = null;
      do {
        const page = await previewCleanupScope({ collegeId: college._id, collegeCode: college.code,
          afterId: cursor, limit: 250 });
        rows.push(...page.rows);
        cursor = page.nextCursor;
      } while (cursor);
      institutions.push({ collegeId: String(college._id), code: college.code, name: college.name,
        preservationPolicy: college.code === REAL_INSTITUTION_CODE
          ? 'preserve_all_student_history' : 'test_practice_history_optional',
        legacyPlatformCopies: rows.length,
        verifiedAliases: rows.filter(row => row.verifiedAlias).length,
        protectedAssessmentDependencies: rows.filter(row => row.protectedAssessmentReference).length,
        rows });
    }
    const manifest = { generatedAt: new Date().toISOString(), readOnly: true, databaseWrites: 0,
      deletionAuthorized: false, productionDeletionPerformed: false, institutions };
    fs.mkdirSync(path.dirname(output), { recursive: true, mode: 0o700 });
    fs.writeFileSync(output, JSON.stringify(manifest, null, 2), { flag: 'wx', mode: 0o600 });
    fs.chmodSync(output, 0o600);
    process.stdout.write(JSON.stringify({ output, institutions: institutions.map(({ code, legacyPlatformCopies,
      verifiedAliases, protectedAssessmentDependencies }) => ({ code, legacyPlatformCopies,
      verifiedAliases, protectedAssessmentDependencies })), databaseWrites: 0,
    deletionAuthorized: false }) + '\n');
  } finally {
    await mongoose.disconnect();
  }
}
main().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
