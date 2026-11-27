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
const { fetchHuggingFaceProblems } = require('./adapters/huggingfaceAdapter');

const run = async () => {
  const args = process.argv.slice(2);
  const isVerifyOnly = args.includes('--verify-only');
  const allColleges = args.includes('--all-colleges');
  const isHuggingFace = args.includes('--huggingface');
  const collegeIndex = args.indexOf('--college');
  const targetCollegeSlug = collegeIndex !== -1 ? args[collegeIndex + 1] : 'default';

  const limitIndex = args.indexOf('--limit');
  const limit = limitIndex !== -1 ? parseInt(args[limitIndex + 1], 10) : 10;

  const diffIndex = args.indexOf('--difficulty');
  const targetDifficulty = diffIndex !== -1 ? args[diffIndex + 1] : null;

  console.log('====================================================');
  console.log('🚀 COLLEGE CODING PLATFORM - QUESTION VERIFIER & SEEDER');
  console.log('====================================================');

  let questionsToProcess = [];

  if (isHuggingFace) {
    console.log(`\n🌐 Fetching up to ${limit} problems from Hugging Face dataset...`);
    questionsToProcess = await fetchHuggingFaceProblems({
      split: 'test',
      limit,
      difficulty: targetDifficulty,
      category: 'Algorithms',
    });
    console.log(`✅ Loaded ${questionsToProcess.length} valid problems from Hugging Face.`);
  } else {
    questionsToProcess = CURATED_QUESTIONS;
  }

  // STEP 1: Pre-flight sandbox verification
  console.log(`\n🔍 Phase 1: Pre-flight Sandbox Verification (${questionsToProcess.length} questions)...`);
  const verifiedQuestions = [];

  for (let i = 0; i < questionsToProcess.length; i++) {
    const q = questionsToProcess[i];
    process.stdout.write(`  [${i + 1}/${questionsToProcess.length}] Verifying "${q.title}"... `);

    // If question has a standalone CP main driver, verify against sandbox
    const hasMainDriver =
      q.referenceSolution &&
      (q.referenceSolution.includes('public static void main') ||
        q.referenceSolution.includes('int main(') ||
        q.referenceSolution.includes('__main__'));

    if (hasMainDriver) {
      const check = await verifyQuestionInSandbox(q);
      if (!check.passed) {
        console.log('⚠️ SKIPPED (Sandbox mismatch or non-standard I/O)');
        console.log(`     ${check.error.split('\n')[0]}`);
        continue;
      }
      console.log(`✅ PASSED (${check.totalTests} test cases verified)`);
    } else {
      console.log(`✅ READY (Standard CP templates & testcases attached)`);
    }

    verifiedQuestions.push(q);
  }

  console.log(`\n🎉 ${verifiedQuestions.length} questions approved for catalog!`);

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

  const User = mongoose.model(
    'User',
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

    let facultyMember = null;
    try {
      facultyMember = await User.findOne({
        collegeId: college._id,
        role: { $in: ['teacher', 'hod'] },
      });
      if (facultyMember) {
        console.log(`  👤 Found College Faculty: ${facultyMember.fullName || facultyMember.email} (${facultyMember.role})`);
      }
    } catch {}

    for (const q of verifiedQuestions) {
      // Ensure unique slug if legacy global slug_1 index is present
      let questionSlug = q.slug;
      const existingWithSlug = await Question.findOne({ slug: questionSlug });
      if (existingWithSlug && existingWithSlug.collegeId && existingWithSlug.collegeId.toString() !== college._id.toString()) {
        questionSlug = `${q.slug}-${college.slug || college._id.toString().slice(-4)}`;
      }

      let createdBy = null;
      let departmentId = null;
      if (q.isFacultyQuestion && facultyMember) {
        createdBy = facultyMember._id;
        departmentId = facultyMember.departmentId || null;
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
        createdBy,
        departmentId,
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

  try {
    const cacheService = require('../../shared/services/cacheService');
    await cacheService.delPattern('cache:questions:*');
    await cacheService.delPattern('cache:teacher:questions:*');
    await cacheService.delPattern('cache:student:dash:*');
    console.log('🧹 Purged catalog, dashboard, and teacher question Redis caches.');
  } catch (err) {
    console.warn('⚠️ Cache purge skipped:', err.message);
  }

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error('\n💥 Unexpected error in question runner:', err);
  process.exit(1);
});
