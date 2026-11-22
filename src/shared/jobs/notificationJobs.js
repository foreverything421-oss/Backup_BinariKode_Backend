const Assessment = require('../../models/Assessment');
const College = require('../../models/College');
const cacheService = require('../services/cacheService');
const { runAsPlatform } = require('../context/tenantContext');
const { notify, notifyRoles, notifyPlatform } = require('../services/notificationService');
const { eligibleStudentIds, fmt } = require('../services/notificationEvents');

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const INTERVAL_MS = 5 * 60 * 1000;

/**
 * Reminds eligible students before a published test starts.
 *  - "24h" notice: only when the test was scheduled more than 25h ahead (otherwise the
 *    "new test" notice already covers it).
 *  - "1h" notice: always.
 * Idempotent through dedupe keys, so overlapping or repeated runs never double-notify.
 */
const runAssessmentReminders = async (now = new Date(), { collegeId = null } = {}) => {
  const q = { status: 'published', startTime: { $gt: now, $lte: new Date(now.getTime() + DAY) } };
  if (collegeId) q.collegeId = collegeId;
  const upcoming = await runAsPlatform(async () => await Assessment.find(q).lean());

  let sent = 0;
  for (const a of upcoming) {
    if (!a.collegeId) continue;
    const msUntil = new Date(a.startTime).getTime() - now.getTime();
    const window = msUntil <= HOUR ? '1h' : '24h';
    if (window === '24h' && new Date(a.startTime) - new Date(a.createdAt) <= 25 * HOUR) continue;

    const ids = await eligibleStudentIds(a);
    sent += await notify(ids, {
      type: 'assessment.starting_soon',
      title: window === '1h' ? `Starting within an hour: ${a.title}` : `Tomorrow: ${a.title}`,
      body: `Starts ${fmt(a.startTime)} IST · ${a.durationMinutes} min. Make sure your camera and browser are ready.`,
      link: '/student/tests',
      meta: { assessmentId: String(a._id), window },
      dedupeKey: `assessment-${window}:${a._id}`,
    }, { collegeId: a.collegeId });
  }
  return sent;
};

/** Warns college admins (and super admins) as a plan approaches or passes its expiry. */
const runPlanExpiryReminders = async (now = new Date(), { collegeId = null } = {}) => {
  const q = { status: { $ne: 'cancelled' }, 'plan.expiresAt': { $ne: null, $lte: new Date(now.getTime() + 7 * DAY) } };
  if (collegeId) q._id = collegeId;
  const colleges = await runAsPlatform(async () => await College.find(q).select('name plan').lean());

  let sent = 0;
  for (const c of colleges) {
    const exp = new Date(c.plan.expiresAt);
    const left = exp.getTime() - now.getTime();
    const stamp = exp.toISOString().slice(0, 10); // new expiry date re-arms the reminders
    let tier;
    if (left <= 0) tier = 'expired';
    else if (left <= DAY) tier = '1d';
    else tier = '7d';

    const title =
      tier === 'expired' ? 'Your plan has expired'
        : tier === '1d' ? 'Your plan expires within 24 hours'
          : 'Your plan expires in less than 7 days';
    const body =
      tier === 'expired'
        ? 'Code execution is paused until the plan is renewed. Contact the platform team.'
        : `Plan "${c.plan.code}" ends on ${exp.toLocaleDateString('en-IN')}. Contact the platform team to renew.`;

    sent += await notifyRoles(c._id, ['college_admin'], {
      type: 'plan.expiring',
      title,
      body,
      link: '/admin',
      meta: { tier, expiresAt: exp.toISOString() },
      dedupeKey: `plan-${tier}:${c._id}:${stamp}`,
    });

    sent += await notifyPlatform({
      type: 'college.expiring',
      title: tier === 'expired' ? `${c.name}: plan expired` : `${c.name}: plan expiring (${tier})`,
      body: `Plan "${c.plan.code}" ends ${exp.toLocaleDateString('en-IN')}.`,
      link: `/admin/organizations/${c._id}`,
      meta: { collegeId: String(c._id), tier },
      dedupeKey: `college-plan-${tier}:${c._id}:${stamp}`,
    });
  }
  return sent;
};

const runAll = async () => {
  // Lock so only one server instance runs the jobs per cycle. Dedupe keys make a missed lock harmless.
  const token = await cacheService.acquireLock('lock:notification-jobs', 240);
  if (!token) return;
  try {
    const a = await runAssessmentReminders();
    const p = await runPlanExpiryReminders();
    if (a || p) console.log(`[notification-jobs] sent ${a} test reminder(s), ${p} plan alert(s)`);
  } catch (err) {
    console.error('[notification-jobs] run failed:', err.message);
  } finally {
    await cacheService.releaseLock('lock:notification-jobs', token);
  }
};

let timer = null;
let kickoff = null;

const startNotificationScheduler = () => {
  if (process.env.NODE_ENV === 'test' || process.env.DISABLE_NOTIFICATION_JOBS === 'true' || timer) return;
  kickoff = setTimeout(runAll, 30 * 1000);
  timer = setInterval(runAll, INTERVAL_MS);
  kickoff.unref?.();
  timer.unref?.();
  console.log('🔔 Notification scheduler started (every 5 min)');
};

const stopNotificationScheduler = () => {
  if (kickoff) clearTimeout(kickoff);
  if (timer) clearInterval(timer);
  kickoff = null;
  timer = null;
};

module.exports = { runAssessmentReminders, runPlanExpiryReminders, startNotificationScheduler, stopNotificationScheduler };
