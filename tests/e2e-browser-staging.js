#!/usr/bin/env node
/**
 * Isolated non-production staging server for Browser E2E Verification of
 * Onboarding -> Diagnostic -> Foundation Sheet -> Practice Workspace -> Completion Promotion.
 * Uses local MongoDB replica set (27019) ONLY; never touches Atlas production.
 */
process.env.NODE_ENV = 'test';
process.env.DISABLE_BULLMQ = 'true';
process.env.PORT = process.env.PORT || '5055';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'browser_e2e_local_jwt_secret_123456';
process.env.JWT_EXPIRES_IN = '2h';
process.env.CLIENT_URL = 'http://localhost:5174';
process.env.ENABLE_PERSONALIZED_LEARNING = 'true';

const http = require('node:http');
const mongoose = require('mongoose');
const app = require('../src/app');
const College = require('../src/models/College');
const User = require('../src/models/User');
const MasterQuestion = require('../src/models/MasterQuestion');
const Question = require('../src/models/Question');
const QuestionValidationRecord = require('../src/models/QuestionValidationRecord');
const { runAsPlatform, runWithTenantContext } = require('../src/shared/context/tenantContext');
const { syncInstitutions } = require('../src/platform/services/institutionSync.service');
const { computeContentHash, computeTestSuiteHash } = require('../src/shared/policies/masterQuestionIdentity');
const { foundationSpecs } = require('../src/scripts/question-manager/batches/foundationCoreBatch.v1');
const { diagnosticMcqs } = require('../src/scripts/question-manager/batches/diagnosticMcqs.v1');

const MONGO_URI = process.env.BROWSER_E2E_MONGODB_URI || 'mongodb://127.0.0.1:27019';
const DB_NAME = `browser_e2e_${process.pid}`;

async function seedAndServe() {
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(MONGO_URI)) {
    throw new Error('Only isolated local MongoDB is permitted.');
  }
  await mongoose.connect(MONGO_URI, { dbName: DB_NAME, directConnection: true, serverSelectionTimeoutMS: 5000 });
  await Promise.all([College.init(), User.init(), MasterQuestion.init(), Question.init(), QuestionValidationRecord.init()]);

  const reviewerId = new mongoose.Types.ObjectId();
  const college = await College.create({
    name: 'Browser E2E Academy',
    slug: 'default',
    code: 'BRWSE2E',
    status: 'active',
  });

  const passwordHash = await User.hashPassword('StudentPass123!');
  await runWithTenantContext({ collegeId: college._id }, async () => {
    await User.create({
      collegeId: college._id,
      email: 'e2e.student@academy.edu',
      passwordHash,
      fullName: 'E2E Test Student',
      role: 'student',
      isEmailVerified: true,
      isActive: true,
      rollNumber: '2026CS101',
      passingYear: 2028,
      section: 'A',
      isProfileComplete: true,
    });
  });

  await runAsPlatform(async () => {
    await MasterQuestion.insertMany(diagnosticMcqs);
    const foundationMasters = foundationSpecs.slice(0, 6).map((spec, idx) => ({
      ...spec,
      status: 'published',
      publicationState: 'approved',
      isAssessmentOnly: idx >= 3,
      learning: {
        ...spec.learning,
        pool: idx >= 3 ? 'reserved_assessment' : 'public_practice',
        usage: idx >= 3 ? ['diagnostic-assessment', 'foundation-assessment', 'topic-assessment', 'promotion-assessment'] : ['foundation-learning'],
        reviewStatus: 'reviewed',
      },
      provenance: { ...spec.provenance, reviewStatus: 'reviewed', reviewedBy: reviewerId, reviewedAt: new Date() },
    }));
    await MasterQuestion.insertMany(foundationMasters);
    for (const mq of foundationMasters) {
      await QuestionValidationRecord.insertMany(['java', 'cpp', 'c', 'python'].map(language => ({
        masterQuestionId: mq.masterQuestionId,
        questionVersion: 1,
        contentHash: computeContentHash(mq),
        testSuiteHash: computeTestSuiteHash(mq),
        language,
        timeLimitMs: 5000,
        memoryLimitKb: 262144,
        environment: 'local_sandbox',
        validationStatus: 'locally_execution_validated',
        starterCodeValidation: { compiles: true, status: 'accepted' },
        publicTestSummary: { total: 2, passed: 2, failedCount: 0 },
        protectedTestSummary: { total: 10, passed: 10, failedCount: 0 },
        incorrectSolutionRejection: { testedCount: 2, rejectedCount: 2 },
        independentVerification: { method: 'mathematical', passed: true, casesChecked: 12 },
      })));
    }
  });

  await syncInstitutions({ mode: 'apply', collegeIds: [college._id], actorId: reviewerId });

  const server = http.createServer(app);
  await new Promise(resolve => server.listen(Number(process.env.PORT), resolve));
  console.log(JSON.stringify({
    ready: true,
    apiBase: `http://localhost:${process.env.PORT}/api/v1`,
    collegeSlug: college.slug,
    studentEmail: 'e2e.student@academy.edu',
    dbName: DB_NAME,
  }));

  const shutdown = async () => {
    server.close();
    await mongoose.connection.dropDatabase().catch(() => {});
    await mongoose.disconnect().catch(() => {});
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

seedAndServe().catch(err => {
  console.error(err);
  process.exit(1);
});
