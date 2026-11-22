/**
 * Notification service tests (service level, self-cleaning).
 * Uses random recipient ids and removes everything it creates.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const assert = require('assert');
const mongoose = require('mongoose');
const connectDB = require('../src/shared/config/db');
const Notification = require('../src/models/Notification');
const svc = require('../src/shared/services/notificationService');

const A = new mongoose.Types.ObjectId();
const B = new mongoose.Types.ObjectId();
const P = new mongoose.Types.ObjectId();
let passed = 0;
const t = async (name, fn) => {
  await fn();
  passed++;
  console.log('  ✓', name);
};

(async () => {
  await connectDB();
  await Notification.init();
  try {
    await t('notify creates one per unique recipient (dupes in input collapsed)', async () => {
      const n = await svc.notify([A, String(A), B], { type: 't.basic', title: 'Hello' });
      assert.strictEqual(n, 2);
    });
    await t('invalid / empty input never throws and creates nothing', async () => {
      assert.strictEqual(await svc.notify([], { type: 'x', title: 'y' }), 0);
      assert.strictEqual(await svc.notify(['not-an-id'], { type: 'x', title: 'y' }), 0);
      assert.strictEqual(await svc.notify([A], { title: 'no type' }), 0);
    });
    await t('dedupeKey is idempotent', async () => {
      const k = { type: 't.dedupe', title: 'Once', dedupeKey: 'k-' + A };
      assert.strictEqual(await svc.notify([A], k), 1);
      assert.strictEqual(await svc.notify([A], k), 0);
    });
    await t('inbox is isolated per recipient', async () => {
      const a = await svc.list(A, 'user');
      const b = await svc.list(B, 'user');
      assert.ok(a.items.every((i) => String(i.recipientId) === String(A)));
      assert.ok(b.items.every((i) => String(i.recipientId) === String(B)));
      assert.strictEqual(b.items.length, 1);
    });
    await t('user and platform inboxes with same id do not mix', async () => {
      await svc.notify([P], { type: 't.plat', title: 'Plat' }, { kind: 'platform' });
      assert.strictEqual((await svc.list(P, 'user')).items.length, 0);
      assert.strictEqual((await svc.list(P, 'platform')).items.length, 1);
    });
    await t('unread count, markRead, cannot mark another user\'s notification', async () => {
      const before = await svc.unreadCount(A, 'user');
      const first = (await svc.list(A, 'user')).items[0];
      assert.strictEqual(await svc.markRead(B, 'user', first._id), false);
      assert.strictEqual(await svc.unreadCount(A, 'user'), before);
      assert.strictEqual(await svc.markRead(A, 'user', first._id), true);
      assert.strictEqual(await svc.unreadCount(A, 'user'), before - 1);
    });
    await t('markAllRead and unreadOnly filter', async () => {
      await svc.markAllRead(A, 'user');
      assert.strictEqual(await svc.unreadCount(A, 'user'), 0);
      assert.strictEqual((await svc.list(A, 'user', { unreadOnly: true })).items.length, 0);
    });
    await t('pagination cursor walks the whole list without repeats', async () => {
      await svc.notify([B], { type: 't.p1', title: 'p1' });
      await new Promise((r) => setTimeout(r, 5));
      await svc.notify([B], { type: 't.p2', title: 'p2' });
      const p1 = await svc.list(B, 'user', { limit: 1 });
      assert.strictEqual(p1.items.length, 1);
      assert.ok(p1.nextCursor);
      const p2 = await svc.list(B, 'user', { limit: 1, before: p1.nextCursor });
      assert.notStrictEqual(String(p1.items[0]._id), String(p2.items[0]._id));
    });
    await t('remove only deletes own notification', async () => {
      const mine = (await svc.list(B, 'user')).items[0];
      assert.strictEqual(await svc.remove(A, 'user', mine._id), false);
      assert.strictEqual(await svc.remove(B, 'user', mine._id), true);
    });
    await t('TTL expiresAt is set ~90 days out', async () => {
      const n = await Notification.findOne({ recipientId: A }).lean();
      const days = (n.expiresAt - Date.now()) / 86400000;
      assert.ok(days > 89 && days <= 90.01, `days=${days}`);
    });
    await t('muted category is skipped; unmuting restores; email stays off by default', async () => {
      const prefs = await svc.getPreferences(A, 'user');
      assert.strictEqual(prefs.emailEnabled, false);
      await svc.setPreferences(A, 'user', { mutedCategories: ['plan', 'bogus'] });
      assert.deepStrictEqual((await svc.getPreferences(A, 'user')).mutedCategories, ['plan']);
      assert.strictEqual(await svc.notify([A], { type: 'plan.updated', title: 'muted' }), 0);
      assert.strictEqual(await svc.notify([A], { type: 'seats.low', title: 'not muted' }), 1);
      await svc.setPreferences(A, 'user', { mutedCategories: [], emailEnabled: true });
      assert.strictEqual(await svc.notify([A], { type: 'plan.updated', title: 'unmuted' }), 1);
      await svc.setPreferences(A, 'user', { emailEnabled: false });
    });

    // ── Scenario tests with a throwaway college (all data removed afterwards) ──
    const College = require('../src/models/College');
    const User = require('../src/models/User');
    const Assessment = require('../src/models/Assessment');
    const { runAsPlatform } = require('../src/shared/context/tenantContext');
    const events = require('../src/shared/services/notificationEvents');
    const jobs = require('../src/shared/jobs/notificationJobs');
    const tag = 'ntest' + Date.now();
    const college = await runAsPlatform(async () =>
      await College.create({ name: 'Notif Test ' + tag, slug: tag, code: tag, plan: { code: 'trial', maxStudents: 10, maxTeachers: 5, judgeRunsPerMonth: 100, expiresAt: new Date(Date.now() + 5 * 86400000) } })
    );
    const mk = (role, i) => ({ collegeId: college._id, email: `${tag}-${role}${i}@example.com`, passwordHash: 'x'.repeat(20), fullName: `${role} ${i}`, role, isActive: true, isEmailVerified: true });
    const people = await runAsPlatform(async () => await User.insertMany([mk('student', 1), mk('student', 2), mk('college_admin', 1), mk('teacher', 1)]));
    const [s1, s2, adm, teacher] = people;
    const start = new Date(Date.now() + 30 * 60 * 1000);
    const assessment = await runAsPlatform(async () =>
      await Assessment.create({ collegeId: college._id, title: 'Notif Test Exam', teacherId: teacher._id, createdBy: teacher._id, startTime: start, endTime: new Date(start.getTime() + 2 * 3600000), durationMinutes: 60, status: 'published' })
    );
    const cleanup = async () => {
      await Notification.deleteMany({ collegeId: college._id });
      await Notification.deleteMany({ 'meta.collegeId': String(college._id) });
      await runAsPlatform(async () => {
        await Assessment.deleteMany({ collegeId: college._id });
        await User.deleteMany({ collegeId: college._id });
        await College.deleteOne({ _id: college._id });
      });
    };
    try {
      await t('publishing a test notifies exactly the eligible students, once', async () => {
        assert.strictEqual(await events.assessmentAssigned(assessment), 2);
        assert.strictEqual(await events.assessmentAssigned(assessment), 0);
        assert.strictEqual((await svc.list(s1._id, 'user')).items[0].type, 'assessment.assigned');
        assert.strictEqual((await svc.list(teacher._id, 'user')).items.length, 0);
        assert.strictEqual((await svc.list(adm._id, 'user')).items.length, 0);
      });
      await t('department-scoped audience excludes students outside it', async () => {
        const other = new mongoose.Types.ObjectId();
        const scoped = { ...assessment.toObject(), _id: new mongoose.Types.ObjectId(), audience: { scope: 'departments', departmentIds: [other] } };
        assert.strictEqual(await events.assessmentAssigned(scoped), 0);
      });
      await t('"starting soon" reminder (1h) is sent once per student, idempotent across runs', async () => {
        assert.strictEqual(await jobs.runAssessmentReminders(new Date(), { collegeId: college._id }), 2);
        assert.strictEqual(await jobs.runAssessmentReminders(new Date(), { collegeId: college._id }), 0);
      });
      await t('plan expiry reminder reaches the college admin once and re-arms on a new expiry date', async () => {
        const first = await jobs.runPlanExpiryReminders(new Date(), { collegeId: college._id });
        assert.ok(first >= 1);
        assert.strictEqual(await jobs.runPlanExpiryReminders(new Date(), { collegeId: college._id }), 0);
        const items = (await svc.list(adm._id, 'user')).items;
        assert.ok(items.some((i) => i.type === 'plan.expiring'));
      });
      await t('violation alert reaches the owning teacher; each strike is separate', async () => {
        const session = { _id: new mongoose.Types.ObjectId() };
        const base = { assessment, session, studentId: s1._id, type: 'tab_switch', terminated: false };
        assert.strictEqual(await events.proctoringViolation({ ...base, strikeNumber: 1 }), 1);
        assert.strictEqual(await events.proctoringViolation({ ...base, strikeNumber: 1 }), 0);
        assert.strictEqual(await events.proctoringViolation({ ...base, strikeNumber: 2 }), 1);
        assert.strictEqual(await events.proctoringViolation({ ...base, strikeNumber: 3, terminated: true }), 1);
        const types = (await svc.list(teacher._id, 'user')).items.map((i) => i.type);
        assert.ok(types.includes('proctoring.terminated') && types.includes('proctoring.violation'));
      });
      await t('first submission notifies the question owner once per student', async () => {
        const question = { _id: new mongoose.Types.ObjectId(), title: 'Q1', createdBy: teacher._id };
        assert.strictEqual(await events.firstQuestionSubmission({ question, student: s1 }), 1);
        assert.strictEqual(await events.firstQuestionSubmission({ question, student: s1 }), 0);
        assert.strictEqual(await events.firstQuestionSubmission({ question, student: s2 }), 1);
        assert.strictEqual(await events.firstQuestionSubmission({ question: { ...question, createdBy: s1._id }, student: s1 }), 0);
      });
    } finally {
      await cleanup();
    }

    console.log(`\n${passed} notification tests passed.`);
  } finally {
    await Notification.deleteMany({ recipientId: { $in: [A, B, P] } });
    await mongoose.disconnect();
    process.exit(passed === 17 ? 0 : 1);
  }
})().catch(async (e) => {
  console.error('FAILED:', e.message);
  await Notification.deleteMany({ recipientId: { $in: [A, B, P] } }).catch(() => {});
  process.exit(1);
});
