const assert = require('node:assert/strict');
const { chromium } = require(process.env.ASSESSMENT_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.ASSESSMENT_BROWSER_URL || 'http://127.0.0.1:5179';
const student = { _id: 'student1', fullName: 'Example Student', email: 'student@example.net', role: 'student', collegeId: { _id: 'college1', name: 'Example College' }, isActive: true };
const now = new Date().toISOString();
async function main() {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    async function session(role) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      const page = await context.newPage(); const errors = []; let failNext = false;
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route('**/*', async (route) => {
        const request = route.request();
        if (!['fetch', 'xhr'].includes(request.resourceType())) return route.continue();
        const url = new URL(request.url()), path = url.pathname;
        let data = {};
        if (path.endsWith('/auth/me')) data = { _id: 'viewer', fullName: 'Reviewer', role, tenantKind: 'college', departmentId: 'dept1', collegeId: 'college1' };
        else if (path.endsWith('/question-activity')) {
          if (failNext) { return route.fulfill({ status: 403, json: { message: 'Activity request denied.' } }); }
          const empty = path.includes('empty-student'); const pageNumber = Number(url.searchParams.get('page') || 1);
          data = { summary: { attemptedCount: empty ? 0 : 21, solvedCount: empty ? 0 : 1, submissionCount: empty ? 0 : 23 },
            questions: empty ? [] : [{ questionId: pageNumber === 1 ? 'q1' : 'q2', title: pageNumber === 1 ? 'Balanced Parentheses' : 'Binary Search', solved: pageNumber === 1 ? 1 : 0, attempts: 3, latestStatus: 'wrong_answer', latestLanguage: 'python', lastAttemptAt: now }],
            recentSubmissions: empty ? [] : [{ _id: 's1', title: 'Balanced Parentheses', status: 'accepted', language: 'python', createdAt: now, totalTests: 10, passedTests: 10 }],
            pagination: { page: pageNumber, total: empty ? 0 : 21, totalPages: empty ? 1 : 2 } };
        } else if (path.endsWith('/analytics')) data = { user: student, summary: { activeDaysCount: 1, totalTimeStayedSeconds: 100 }, dailyBreakdown: [] };
        else if (path.endsWith('/admin/users')) data = { users: [student], pagination: { page: 1, total: 1, totalPages: 1 } };
        else if (path.endsWith('/platform/colleges')) data = { colleges: [], pagination: { totalPages: 1 } };
        else if (path.endsWith('/students/rankings')) data = { students: [student, { ...student, _id: 'empty-student', fullName: 'New Student' }], departments: [], pagination: { page: 1, total: 2, totalPages: 1 } };
        else if (path.endsWith('/students')) data = { students: [], pagination: { page: 1, total: 0, totalPages: 1 } };
        else if (path.endsWith('/students/invitations')) data = [];
        else if (path.includes('notifications')) data = { items: [], unreadCount: 0 };
        return route.fulfill({ json: { success: true, data } });
      });
      return { page, context, errors, fail: () => { failNext = true; }, recover: () => { failNext = false; } };
    }
    const admin = await session('super_admin');
    await admin.page.goto(`${base}/admin/users`);
    await admin.page.getByText('Example Student', { exact: true }).click();
    await admin.page.getByRole('heading', { name: 'Complete User Demographics & Profile Details', exact: true }).waitFor();
    const activity = admin.page.getByRole('region', { name: 'Question activity', exact: true });
    await activity.getByText('Questions solved', { exact: true }).waitFor();
    await activity.getByRole('row').filter({ hasText: 'Balanced Parentheses' }).filter({ hasText: 'Solved' }).waitFor();
    await activity.getByText('10/10 tests passed', { exact: false }).waitFor();
    await activity.getByRole('button', { name: 'Next questions', exact: true }).click();
    await activity.getByRole('row').filter({ hasText: 'Binary Search' }).waitFor();
    await activity.getByRole('button', { name: 'Previous questions', exact: true }).click();
    await activity.getByRole('row').filter({ hasText: 'Balanced Parentheses' }).waitFor();
    await admin.page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await admin.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    await admin.page.getByRole('button', { name: 'Close user analytics', exact: true }).click();
    assert.deepEqual(admin.errors, []); await admin.context.close();
    console.log('PASS super-admin profile shows solve counts, question history, recent submissions, pagination and mobile layout');

    const hod = await session('hod');
    await hod.page.goto(`${base}/teacher/students`);
    await hod.page.getByRole('button', { name: 'Rankings', exact: true }).click();
    hod.fail();
    await hod.page.getByRole('button', { name: 'View question activity for Example Student', exact: true }).click();
    const dialog = hod.page.getByRole('dialog', { name: 'Example Student question activity', exact: true });
    await dialog.getByRole('alert').waitFor();
    hod.recover();
    await dialog.getByRole('button', { name: 'Retry activity', exact: true }).click();
    await dialog.getByRole('row').filter({ hasText: 'Balanced Parentheses' }).waitFor();
    await dialog.getByRole('button', { name: 'Close activity', exact: true }).click();
    await hod.page.getByRole('button', { name: 'View question activity for New Student', exact: true }).click();
    await hod.page.getByText('No recorded question attempts.', { exact: true }).waitFor();
    await hod.page.getByRole('button', { name: 'Close activity', exact: true }).press('Escape');
    assert.equal(await hod.page.getByRole('dialog').count(), 0);
    assert.deepEqual(hod.errors, []); await hod.context.close();
    console.log('PASS HOD leaderboard opens question details, recovers from errors, handles empty history and closes with Escape');
  } finally { await browser.close(); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
