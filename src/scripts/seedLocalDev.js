/* Seeds an isolated LOCAL dev tenant (college, student, teacher, one practice question). Refuses any non-local database. */
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const uri = process.env.MONGODB_URI || '';
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?/.test(uri)) { console.error('Refusing: MONGODB_URI is not a local database.'); process.exit(1); }
(async () => {
  await mongoose.connect(uri, { dbName: process.env.DB_NAME, autoIndex: true });
  const { runAsPlatform } = require('../shared/context/tenantContext');
  const College = require('../models/College'); const User = require('../models/User'); const Question = require('../models/Question');
  const password = process.env.DEV_SEED_PASSWORD || 'DevLocal#12345';
  const hash = await User.hashPassword(password);
  await runAsPlatform(async () => {
    const college = (await College.findOne({ code: 'DEVLOCAL' })) || await College.create({ name: 'Local Dev College', code: 'DEVLOCAL', slug: 'devlocal', status: 'active' });
    const mk = async (email, role, extra = {}) => (await User.findOne({ email })) || User.create({ collegeId: college._id, email, fullName: email.split('@')[0], role, passwordHash: hash,
      isEmailVerified: true, mustChangePassword: false, isProfileComplete: true, passingYear: 2027, section: 'A', ...extra });
    const teacher = await mk('teacher@devlocal.test', 'teacher');
    await mk('student@devlocal.test', 'student', { rollNumber: 'D1' });
    if (!(await Question.findOne({ collegeId: college._id, title: 'Add Two Numbers' }))) {
      await Question.create({ collegeId: college._id, title: 'Add Two Numbers', description: 'Read two integers a and b and print a + b.', difficulty: 'Easy', status: 'published',
        isAssessmentOnly: false, visibility: { scope: 'college' }, createdBy: teacher._id, examples: [{ input: '2 3', output: '5' }],
        testCases: [{ input: '2 3', expectedOutput: '5', isHidden: false }, { input: '10 25', expectedOutput: '35', isHidden: true }] });
    }
    console.log(`Seeded college code DEVLOCAL; student@devlocal.test / teacher@devlocal.test (password from DEV_SEED_PASSWORD or the script default)`);
  });
  await mongoose.disconnect(); process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
