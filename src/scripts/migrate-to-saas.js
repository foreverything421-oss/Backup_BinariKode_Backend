/**
 * SaaS Foundation Migration Script (Phase 0)
 *
 * 1. Creates a Default College & Default Department (CSE) if not present.
 * 2. Backfills collegeId onto all existing Users, AuthorizedEmails, Questions,
 *    Assessments, Submissions, and AssessmentSessions.
 * 3. Migrates legacy registeredStudents in assessments into the new AssessmentRegistration collection.
 * 4. Safely drops legacy single-field unique indexes and syncs compound multi-tenant indexes.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../shared/config/db');

const College = require('../models/College');
const Department = require('../models/Department');
const Batch = require('../models/Batch');
const User = require('../models/User');
const AuthorizedEmail = require('../models/AuthorizedEmail');
const Question = require('../models/Question');
const Assessment = require('../models/Assessment');
const Submission = require('../models/Submission');
const AssessmentSession = require('../models/AssessmentSession');
const AssessmentRegistration = require('../models/AssessmentRegistration');
const AuditLog = require('../models/AuditLog');
const UsageCounter = require('../models/UsageCounter');
const PlatformUser = require('../models/PlatformUser');

async function dropIndexIfExists(collectionName, indexName) {
  try {
    const rawCollection = mongoose.connection.collection(collectionName);
    const indexes = await rawCollection.indexes();
    if (indexes.some((i) => i.name === indexName)) {
      console.log(`Dropping legacy index "${indexName}" on "${collectionName}"...`);
      await rawCollection.dropIndex(indexName);
      console.log(`✓ Dropped "${indexName}" on "${collectionName}"`);
    }
  } catch (err) {
    console.warn(`Could not drop index "${indexName}" on "${collectionName}": ${err.message}`);
  }
}

async function runMigration() {
  console.log('🚀 Starting SaaS Foundation Migration (Phase 0)...');
  await connectDB();

  // 1. Ensure Default College
  let defaultCollege = await College.findOne({ slug: 'default' });
  if (!defaultCollege) {
    defaultCollege = await College.create({
      name: 'Default Engineering College',
      slug: 'default',
      status: 'active',
      timezone: 'Asia/Kolkata',
      plan: {
        code: 'standard',
        maxStudents: 1000,
        maxTeachers: 50,
        judgeRunsPerMonth: 50000,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
      settings: {
        allowStudentSelfRegister: false,
        allowCrossDeptPractice: true,
        requireHodApprovalForCrossDeptAssessment: true,
        defaultLanguages: ['java', 'python', 'cpp', 'c'],
      },
    });
    console.log(`✓ Created Default College: ${defaultCollege.name} (ID: ${defaultCollege._id})`);
  } else {
    console.log(`✓ Default College exists: ${defaultCollege.name} (ID: ${defaultCollege._id})`);
  }

  // 2. Ensure Default Department
  let defaultDept = await Department.findOne({
    collegeId: defaultCollege._id,
    code: 'CSE',
  });
  if (!defaultDept) {
    defaultDept = await Department.create({
      collegeId: defaultCollege._id,
      name: 'Computer Science and Engineering',
      code: 'CSE',
      isActive: true,
    });
    console.log(`✓ Created Default Department: ${defaultDept.name} (ID: ${defaultDept._id})`);
  } else {
    console.log(`✓ Default Department exists: ${defaultDept.name} (ID: ${defaultDept._id})`);
  }

  // 3. Drop legacy unique indexes BEFORE syncing new compound unique indexes
  await dropIndexIfExists('users', 'email_1');
  await dropIndexIfExists('users', 'collegeId_1_rollNumber_1');
  await dropIndexIfExists('authorizedemails', 'email_1');
  await dropIndexIfExists('questions', 'slug_1');
  await dropIndexIfExists('assessmentsessions', 'assessmentId_1_studentId_1');

  // 4. Backfill Users
  const userResult = await User.updateMany(
    { collegeId: { $exists: false } },
    {
      $set: {
        collegeId: defaultCollege._id,
        departmentId: defaultDept._id,
        tokenVersion: 0,
      },
    }
  );
  console.log(`✓ Backfilled ${userResult.modifiedCount} users with default collegeId`);

  // Map legacy 'admin' to 'college_admin'
  const adminMigrate = await User.updateMany(
    { role: 'admin' },
    { $set: { role: 'college_admin' } }
  );
  console.log(`✓ Migrated ${adminMigrate.modifiedCount} users from role 'admin' to 'college_admin'`);

  // Also check if any HOD should be linked to default department
  const firstAdmin = await User.findOne({
    collegeId: defaultCollege._id,
    role: { $in: ['college_admin', 'teacher'] },
  });
  if (firstAdmin && !defaultDept.hodId) {
    defaultDept.hodId = firstAdmin._id;
    await defaultDept.save();
    console.log(`✓ Assigned ${firstAdmin.fullName} as HOD for ${defaultDept.code}`);
  }

  // 4b. Deduplicate rollNumber within the same college if needed before creating unique index
  const usersWithRoll = await User.find({ rollNumber: { $type: 'string' } }).sort({ createdAt: 1 });
  const seenRolls = new Set();
  for (const u of usersWithRoll) {
    const key = `${u.collegeId}_${u.rollNumber}`;
    if (seenRolls.has(key)) {
      let suffix = 1;
      let newRoll = `${u.rollNumber}-${suffix}`;
      while (seenRolls.has(`${u.collegeId}_${newRoll}`)) {
        suffix++;
        newRoll = `${u.rollNumber}-${suffix}`;
      }
      u.rollNumber = newRoll;
      await u.save({ validateBeforeSave: false });
      seenRolls.add(`${u.collegeId}_${newRoll}`);
      console.log(`✓ Deduplicated rollNumber for user ${u.email}: updated to ${newRoll}`);
    } else {
      seenRolls.add(key);
    }
  }
  const authEmailResult = await AuthorizedEmail.updateMany(
    { collegeId: { $exists: false } },
    {
      $set: {
        collegeId: defaultCollege._id,
        departmentId: defaultDept._id,
      },
    }
  );
  console.log(`✓ Backfilled ${authEmailResult.modifiedCount} authorized emails`);

  // 6. Backfill Questions
  const questionResult = await Question.updateMany(
    { collegeId: { $exists: false } },
    {
      $set: {
        collegeId: defaultCollege._id,
        departmentId: defaultDept._id,
        version: 1,
        isAssessmentOnly: false,
        visibility: {
          scope: 'college',
          departmentIds: [],
        },
      },
    }
  );
  console.log(`✓ Backfilled ${questionResult.modifiedCount} questions`);

  // 7. Backfill Assessments
  const assessmentResult = await Assessment.updateMany(
    { collegeId: { $exists: false } },
    {
      $set: {
        collegeId: defaultCollege._id,
        departmentId: defaultDept._id,
        audience: {
          scope: 'college',
          departmentIds: [],
          passingYears: [],
          sections: [],
        },
        registration: {
          required: false,
          opensAt: null,
          closesAt: null,
          capacity: null,
        },
        resultsVisibility: 'after_end',
      },
    }
  );
  console.log(`✓ Backfilled ${assessmentResult.modifiedCount} assessments`);

  // 8. Backfill Submissions
  const submissionResult = await Submission.updateMany(
    { collegeId: { $exists: false } },
    {
      $set: {
        collegeId: defaultCollege._id,
        questionVersion: 1,
      },
    }
  );
  console.log(`✓ Backfilled ${submissionResult.modifiedCount} submissions`);

  // 9. Backfill AssessmentSessions
  const sessionResult = await AssessmentSession.updateMany(
    { collegeId: { $exists: false } },
    {
      $set: {
        collegeId: defaultCollege._id,
      },
    }
  );
  console.log(`✓ Backfilled ${sessionResult.modifiedCount} assessment sessions`);

  // 10. Migrate legacy registeredStudents into AssessmentRegistration collection
  const assessmentsWithRegistrations = await Assessment.find({
    'registeredStudents.0': { $exists: true },
  });
  let regCount = 0;
  for (const a of assessmentsWithRegistrations) {
    if (Array.isArray(a.registeredStudents)) {
      for (const reg of a.registeredStudents) {
        if (reg.studentId) {
          await AssessmentRegistration.updateOne(
            {
              collegeId: a.collegeId || defaultCollege._id,
              assessmentId: a._id,
              studentId: reg.studentId,
            },
            {
              $setOnInsert: {
                collegeId: a.collegeId || defaultCollege._id,
                assessmentId: a._id,
                studentId: reg.studentId,
                registeredAt: reg.registeredAt || new Date(),
                status: 'registered',
              },
            },
            { upsert: true }
          );
          regCount++;
        }
      }
    }
  }
  console.log(`✓ Synced ${regCount} assessment registrations into AssessmentRegistration collection`);

  // 11. Sync indexes on all models to ensure compound uniqueness
  console.log('Syncing indexes across all tenant models...');
  await Promise.all([
    College.syncIndexes(),
    Department.syncIndexes(),
    Batch.syncIndexes ? Batch.syncIndexes() : Promise.resolve(),
    User.syncIndexes(),
    AuthorizedEmail.syncIndexes(),
    Question.syncIndexes(),
    Assessment.syncIndexes(),
    Submission.syncIndexes(),
    AssessmentSession.syncIndexes(),
    AssessmentRegistration.syncIndexes(),
    AuditLog.syncIndexes(),
    UsageCounter.syncIndexes(),
    PlatformUser.syncIndexes(),
  ]);
  console.log('✓ All database indexes synchronized.');

  console.log('\n🎉 SaaS Foundation Migration (Phase 0) completed successfully!\n');
  process.exit(0);
}

runMigration().catch((err) => {
  console.error('💥 Migration failed:', err);
  process.exit(1);
});
