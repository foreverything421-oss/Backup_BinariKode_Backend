#!/usr/bin/env node
/**
 * Unified Question Manager CLI
 * Verified College & Competitive Programming Question Seeder
 *
 * Usage:
 *   node server/src/scripts/question-manager/cli.js --verify-only
 *   node server/src/scripts/question-manager/cli.js --college default
 *   node server/src/scripts/question-manager/cli.js --all-colleges
 */

require('dotenv').config({ path: 'server/.env' });
const mongoose = require('mongoose');
const { CURATED_QUESTIONS } = require('./seed/curatedQuestions');
const { getStarterTemplates } = require('./templates/starterTemplates');
const { verifyQuestionInSandbox } = require('./core/sandboxVerifier');

const run = async () => {
  const args = process.argv.slice(2);
  const isVerifyOnly = args.includes('--verify-only');
  const allColleges = args.includes('--all-colleges');
  const collegeIndex = args.indexOf('--college');
  const targetCollegeSlug = collegeIndex !== -1 ? args[collegeIndex + 1] : 'default';

  console.log('====================================================');
  console.log('🚀 COLLEGE CODING PLATFORM - QUESTION VERIFIER & SEEDER');
  console.log('====================================================');

  // STEP 1: Pre-flight sandbox verification
  console.log(`\n🔍 Phase 1: Pre-flight Sandbox Verification (${CURATED_QUESTIONS.length} questions)...`);
  const verifiedQuestions = [];

  for (let i = 0; i < CURATED_QUESTIONS.length; i++) {
    const q = CURATED_QUESTIONS[i];
    process.stdout.write(`  [${i + 1}/${CURATED_QUESTIONS.length}] Verifying "${q.title}"... `);

    const check = await verifyQuestionInSandbox(q);
    if (!check.passed) {
      console.log('❌ FAILED');
      console.error(`\n🚨 ZERO-DEFECT REJECTION for "${q.title}":`);
      console.error(check.error);
      process.exit(1);
    }

    console.log(`✅ PASSED (${check.totalTests} test cases verified against sandbox)`);
    verifiedQuestions.push(q);
  }

  console.log(`\n🎉 All ${verifiedQuestions.length} questions passed 100% sandbox verification!`);

  if (isVerifyOnly) {
    console.log('\n--verify-only flag specified. Skipping database insertion.');
    process.exit(0);
  }

  // STEP 2: Database Connection
  console.log('\n💾 Phase 2: Connecting to MongoDB...');
  const mongoUri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME || 'college-coding-platform';

  if (!mongoUri) {
    console.error('❌ MONGODB_URI not found in environment.');
    process.exit(1);
  }

  await mongoose.connect(mongoUri, { dbName });
  console.log(`✅ Connected to MongoDB (${dbName})`);

  const College = mongoose.model(
    'College',
    new mongoose.Schema({ name: String, slug: String })
  );

  const Question = mongoose.model(
    'Question',
    new mongoose.Schema({}, { strict: false })
  );

  let targetColleges = [];
  if (allColleges) {
    targetColleges = await College.find();
  } else {
    let col = await College.findOne({ slug: targetCollegeSlug });
    if (!col) {
      col = await College.findOne();
    }
    if (col) targetColleges = [col];
  }

  if (targetColleges.length === 0) {
    console.error('❌ No colleges found in database to associate questions with.');
    await mongoose.disconnect();
    process.exit(1);
  }

  console.log(`Target College(s): ${targetColleges.map((c) => c.name || c.slug).join(', ')}`);

  // STEP 3: Insertion / Upsertion
  console.log('\n📥 Phase 3: Inserting / Upserting Questions...');
  const templates = getStarterTemplates();

  for (const college of targetColleges) {
    console.log(`\nProcessing for College: "${college.name}" (${college._id})...`);

    for (const q of verifiedQuestions) {
      // Ensure unique slug if legacy global slug_1 index is present
      let questionSlug = q.slug;
      const existingWithSlug = await Question.findOne({ slug: questionSlug });
      if (existingWithSlug && existingWithSlug.collegeId && existingWithSlug.collegeId.toString() !== college._id.toString()) {
        questionSlug = `${q.slug}-${college.slug || college._id.toString().slice(-4)}`;
      }

      const questionPayload = {
        collegeId: college._id,
        title: q.title,
        slug: questionSlug,
        description: q.description,
        difficulty: q.difficulty,
        tags: q.tags,
        inputFormat: q.inputFormat,
        outputFormat: q.outputFormat,
        constraints: q.constraints,
        examples: q.examples,
        starterCode: templates,
        testCases: q.testCases.map((tc) => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isHidden: Boolean(tc.isHidden),
        })),
        status: 'published',
        visibility: {
          scope: 'college',
          departmentIds: [],
        },
        timeLimitMs: 5000,
        memoryLimitKb: 262144,
        isAssessmentOnly: false,
        version: 1,
      };

      const existing = await Question.findOne({
        collegeId: college._id,
        $or: [{ slug: questionSlug }, { title: q.title }],
      });

      if (existing) {
        await Question.updateOne({ _id: existing._id }, { $set: questionPayload });
        console.log(`  🔄 Updated: "${q.title}" (ID: ${existing._id})`);
      } else {
        const created = await Question.create(questionPayload);
        console.log(`  ✨ Created: "${q.title}" (ID: ${created._id})`);
      }
    }
  }

  console.log('\n====================================================');
  console.log('🎉 QUESTION PIPELINE COMPLETE WITH ZERO DEFECTS!');
  console.log('====================================================');

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error('\n💥 Unexpected error in question runner:', err);
  process.exit(1);
});
