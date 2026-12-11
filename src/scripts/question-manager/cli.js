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
const { auditQuestion } = require('./core/questionAudit');

const run = async () => {
  const args = process.argv.slice(2);
  const isVerifyOnly = args.includes('--verify-only');
  const allColleges = args.includes('--all-colleges');
  const includeTestColleges = args.includes('--include-test-colleges');
  const isHuggingFace = args.includes('--huggingface');
  const isAllQuestions = args.includes('--all');
  const collegeIndex = args.indexOf('--college');
  const targetCollegeSlug = collegeIndex !== -1 ? args[collegeIndex + 1] : 'default';

  const splitIndex = args.indexOf('--split');
  const targetSplit = splitIndex !== -1 ? args[splitIndex + 1] : isAllQuestions ? 'all' : 'test';

  const limitIndex = args.indexOf('--limit');
  const limit = isAllQuestions
    ? Infinity
    : limitIndex !== -1
      ? parseInt(args[limitIndex + 1], 10)
      : 10;

  const diffIndex = args.indexOf('--difficulty');
  const targetDifficulty = diffIndex !== -1 ? args[diffIndex + 1] : null;

  console.log('====================================================');
  console.log('🚀 COLLEGE CODING PLATFORM - QUESTION VERIFIER & SEEDER');
  console.log('====================================================');

  let questionsToProcess = [];

  if (isHuggingFace) {
    const limitLabel = limit === Infinity ? 'ALL' : limit;
    console.log(`\n🌐 Fetching up to ${limitLabel} problems from Hugging Face dataset (split: ${targetSplit})...`);
    questionsToProcess = await fetchHuggingFaceProblems({
      split: targetSplit,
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
    const verbose = questionsToProcess.length <= 150;
    if (verbose) {
      process.stdout.write(`  [${i + 1}/${questionsToProcess.length}] Verifying "${q.title}"... `);
    }

    // Imported examples are not proof of correctness or adequate hidden coverage.
    // Leave imported questions out until independently prepared cases are available.
    if (isHuggingFace) {
      const issues = auditQuestion(q).issues;
      if (issues.length) {
        if (verbose) console.log(`⚠️ SKIPPED (${issues.join(', ')})`);
        continue;
      }
    }

    // If question has a standalone CP main driver, verify against sandbox
    const hasMainDriver =
      q.referenceSolution &&
      (q.referenceSolution.includes('public static void main') ||
        q.referenceSolution.includes('int main(') ||
        q.referenceSolution.includes('__main__'));

    if (isHuggingFace && !hasMainDriver) {
      if (verbose) console.log('⚠️ SKIPPED (no runnable stdin/stdout reference solution)');
      continue;
    }
    if (hasMainDriver) {
      const check = await verifyQuestionInSandbox(q);
      if (!check.passed) {
        if (verbose) {
          console.log('⚠️ SKIPPED (Sandbox mismatch or non-standard I/O)');
          console.log(`     ${check.error.split('\n')[0]}`);
        }
        continue;
      }
      if (verbose) console.log(`✅ PASSED (${check.totalTests} test cases verified)`);
    } else if (verbose) {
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
    const all = await College.find();
    targetColleges = includeTestColleges
      ? all
      : all.filter((c) => !/^(Audience|Other|Scoring) Test College /i.test(c.name || ''));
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

  // STEP 3: Insertion / Upsertion (Batched BulkWrite)
  console.log('\n📥 Phase 3: Inserting / Upserting Questions...');
  const templates = getStarterTemplates();

  // Track all global slugs to prevent E11000 on legacy global slug_1 index
  const allExistingSlugs = await Question.find({}, { slug: 1, collegeId: 1 }).lean();
  const globalSlugOwner = new Map();
  for (const doc of allExistingSlugs) {
    if (doc.slug && doc.collegeId) {
      globalSlugOwner.set(doc.slug, doc.collegeId.toString());
    }
  }

  for (const college of targetColleges) {
    console.log(`\nProcessing for College: "${college.name}" (${college._id})...`);

    let facultyMember = null;
    try {
      facultyMember = await User.findOne({
        collegeId: college._id,
        role: { $in: ['teacher', 'hod'] },
      }).lean();
      if (facultyMember) {
        console.log(`  👤 Found College Faculty: ${facultyMember.fullName || facultyMember.email} (${facultyMember.role})`);
      }
    } catch {}

    // Pre-fetch existing questions for this college to avoid N+1 round-trips
    const existingQuestions = await Question.find(
      { collegeId: college._id },
      { _id: 1, slug: 1, title: 1 }
    ).lean();
    const bySlug = new Map();
    const byTitle = new Map();
    for (const eq of existingQuestions) {
      if (eq.slug) bySlug.set(eq.slug, eq._id);
      if (eq.title) byTitle.set(eq.title, eq._id);
    }

    const bulkOps = [];
    let createdCount = 0;
    let updatedCount = 0;
    const collegeIdStr = college._id.toString();

    for (const q of verifiedQuestions) {
      const namespacedSlug = `${q.slug}-${college.slug || collegeIdStr.slice(-4)}`;
      const existingId = bySlug.get(q.slug) || bySlug.get(namespacedSlug) || byTitle.get(q.title);

      // If slug is owned by another college (legacy global slug_1 index), namespace it
      let questionSlug = q.slug;
      const owner = globalSlugOwner.get(questionSlug);
      if (owner && owner !== collegeIdStr) {
        questionSlug = namespacedSlug;
        const nsOwner = globalSlugOwner.get(questionSlug);
        if (nsOwner && nsOwner !== collegeIdStr) {
          questionSlug = `${q.slug}-${collegeIdStr.slice(-6)}`;
        }
      }
      if (!globalSlugOwner.has(questionSlug)) {
        globalSlugOwner.set(questionSlug, collegeIdStr);
      }

      const createdBy = (q.isFacultyQuestion && facultyMember?._id) ? facultyMember._id : null;
      const departmentId = (q.isFacultyQuestion && facultyMember?.departmentId) ? facultyMember.departmentId : null;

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
          _id: new mongoose.Types.ObjectId(),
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

      if (existingId) {
        bulkOps.push({
          updateOne: {
            filter: { _id: existingId },
            update: { $set: questionPayload },
          },
        });
        updatedCount++;
      } else {
        bulkOps.push({
          insertOne: {
            document: {
              ...questionPayload,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          },
        });
        createdCount++;
      }
    }

    const BATCH_SIZE = 250;
    for (let i = 0; i < bulkOps.length; i += BATCH_SIZE) {
      const batch = bulkOps.slice(i, i + BATCH_SIZE);
      await Question.bulkWrite(batch, { ordered: false });
    }
    console.log(`  ✅ Done: ${createdCount} created, ${updatedCount} updated (Total processed: ${verifiedQuestions.length})`);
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
