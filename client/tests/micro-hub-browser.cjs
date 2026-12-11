// API fixtures cover UI behavior; micro-hub.integration.test.js exercises real HTTP and MongoDB.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.ASSESSMENT_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.ASSESSMENT_BROWSER_URL || 'http://127.0.0.1:5178';
const hub = { ownerId: 'owner1', _id: 'hub1', name: 'Interview Hub', code: 'hub-interview', kind: 'micro_hub', status: 'active' };

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    async function session(initialRole, otpRequired = false, registrationRole = 'college_admin') {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      const page = await context.newPage();
      let role = initialRole; const members = []; const requests = []; const errors = [];
      const user = () => ({ _id: 'member1', fullName: 'Hub Member', email: 'member@example.net', role,
        tenantKind: 'micro_hub', collegeCode: hub.code, collegeId: hub._id });
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route('**/*', async (route) => {
        const request = route.request();
        if (!['fetch', 'xhr'].includes(request.resourceType())) return route.continue();
        const path = new URL(request.url()).pathname;
        let data = {};
        if (path.endsWith('/auth/me')) {
          if (!role) return route.fulfill({ status: 401, json: { message: 'Not signed in.' } });
          data = user();
        } else if (path.endsWith('/platform/colleges/hub1')) data = { college: hub };
        else if (path.endsWith('/platform/colleges')) data = { colleges: [hub, { _id: 'college1', name: 'Example College', code: 'example-college', kind: 'college', status: 'active' }], pagination: { totalPages: 1 } };
        else if (path.endsWith('/platform/questions')) data = { questions: [{ _id: 'bank1', title: 'Platform bank question', difficulty: 'Easy', status: 'published', collegeId: 'college1' }], pagination: { total: 2040, totalPages: 82 } };
        else if (path.endsWith('/teacher/assessments/audience-options')) data = { departments: [], passingYears: [], sections: [] };
        else if (path.endsWith('/teacher/questions/tags')) data = { tags: [] };
        else if (path.endsWith('/teacher/questions')) data = { questions: [{ _id: 'abcdefabcdefabcdefabcdef', title: request.headers()['x-college-code'] === 'example-college' ? 'College-only question' : 'Hub-only question', difficulty: 'Easy' }], pagination: { page: 1, total: 1, totalPages: 1 } };
        else if (path.endsWith('/auth/login')) {
          assert.equal(request.headers()['x-college-code'], undefined);
          role = 'super_admin'; data = { ...user(), token: 'fixture-token' };
        }
        else if (path.endsWith('/admin/users')) data = { users: [{ _id: 'user1', fullName: 'Other college student', email: 'other@example.net', role: 'student', isActive: true, collegeId: { _id: 'college1', name: 'Example College' } }], pagination: { page: 1, total: 1, totalPages: 1 } };
        else if (path.endsWith('/admin/authorized-emails')) data = { authorizedEmails: [{ _id: 'email1', email: 'other@example.net', role: 'student', isActive: true, collegeId: { _id: 'college1', name: 'Example College' } }], pagination: { page: 1, total: 1, totalPages: 1 } };
        else if (path.endsWith('/admin/departments')) data = [];
        else if (path.endsWith('/admin/assessments')) data = { assessments: [{ _id: 'other-exam', title: 'Other institution live exam', liveStatus: 'live', durationMinutes: 30, collegeId: { _id: 'other-college', name: 'Other institution' }, startTime: new Date(), endTime: new Date(Date.now() + 3600000) }], pagination: { page: 1, total: 1, totalPages: 1 } };
        else if (path.endsWith('/invitations')) {
          if (request.method() === 'POST') {
            const body = request.postDataJSON(); requests.push(body);
            data = { _id: 'invite1', ...body, isActive: true, status: 'invited', provisioned: false }; members.push(data);
          } else data = { items: members, total: members.length, page: 1, totalPages: 1 };
        } else if (path.endsWith('/invitations/invite1')) {
          const changes = request.postDataJSON(); Object.assign(members[0], changes); requests.push(changes); data = members[0];
        } else if (path.endsWith('/micro-hub')) data = hub;
        else if (path.endsWith('/auth/register-teacher')) {
          requests.push(request.postDataJSON());
          if (otpRequired) data = { requiresVerification: true, email: 'member@example.net' };
          else { role = registrationRole; data = { requiresVerification: false, user: user(), token: 'fixture-token' }; }
        } else if (path.endsWith('/auth/verify-otp')) { role = registrationRole; data = { user: user(), token: 'fixture-token' }; }
        else if (path.endsWith('/student/assessments')) data = { live: [], upcoming: [{ _id: 'exam1', title: 'Hub interview assessment', startTime: new Date(Date.now() + 60000), endTime: new Date(Date.now() + 3600000), durationMinutes: 30, questionCount: 2, totalPoints: 40 }], past: [] };
        else if (path.endsWith('/teacher/assessments')) {
          if (request.method() === 'POST') { requests.push(request.postDataJSON()); data = { _id: 'created-assessment' }; }
          else data = { assessments: [], pagination: { totalPages: 1 } };
        }
        else if (path.includes('notifications')) data = { items: [], unreadCount: 0 };
        return route.fulfill({ json: { success: true, data } });
      });
      return { context, page, requests, errors };
    }

    const admin = await session('super_admin');
    await admin.page.goto(`${base}/admin/organizations/hub1/team`);
    assert.equal(await admin.page.getByRole('link', { name: 'Micro Hub', exact: true }).count(), 0);
    await admin.page.getByRole('heading', { name: 'Onboard by email', exact: true }).waitFor();
    await admin.page.getByLabel('Email', { exact: true }).fill('coadmin@example.net');
    await admin.page.getByLabel('Access', { exact: true }).selectOption('college_admin');
    await admin.page.getByLabel('Email verification', { exact: true }).selectOption('false');
    await admin.page.getByRole('button', { name: 'Add email', exact: true }).click();
    await admin.page.getByText('coadmin@example.net', { exact: true }).waitFor();
    assert.deepEqual(admin.requests[0], { email: 'coadmin@example.net', role: 'college_admin', requireOtp: false });
    const otp = admin.page.getByRole('checkbox', { name: 'Require OTP at registration', exact: true });
    assert.equal(await otp.isChecked(), false);
    await otp.click();
    await admin.page.waitForFunction(() => document.querySelector('input[type=checkbox]')?.checked === true);
    await admin.page.waitForFunction(() => !document.querySelector('input[type=checkbox]')?.disabled);
    await admin.page.getByRole('button', { name: 'Revoke access', exact: true }).click();
    await admin.page.getByRole('button', { name: 'Reactivate access', exact: true }).waitFor();
    await admin.page.screenshot({ path: '/tmp/micro-hub-desktop.png', fullPage: true });
    await admin.page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await admin.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    await admin.page.getByRole('button', { name: 'Manage assessments', exact: true }).click();
    await admin.page.waitForURL('**/teacher/tests?college=hub-interview');
    assert.equal(await admin.page.evaluate(() => localStorage.getItem('collegeCode')), hub.code);
    await admin.page.setViewportSize({ width: 1440, height: 1000 });
    await admin.page.getByRole('link', { name: 'Registered Users', exact: true }).waitFor();
    for (const name of ['Registered Users', 'Authorized Emails', 'Departments']) {
      assert.equal(await admin.page.getByRole('link', { name, exact: true }).count(), 1);
    }
    assert.equal(await admin.page.getByRole('link', { name: 'Questions', exact: true }).getAttribute('href'), '/admin/questions');
    assert.equal(await admin.page.getByRole('link', { name: 'Assessments', exact: true }).getAttribute('href'), '/admin/assessments');
    await admin.page.goto(`${base}/teacher/questions`);
    await admin.page.waitForURL('**/admin/questions');
    await admin.page.getByText('Platform bank question', { exact: true }).waitFor();
    await admin.page.getByLabel('College', { exact: true }).selectOption('hub1');
    await admin.page.getByRole('link', { name: 'Questions', exact: true }).click();
    await admin.page.waitForURL('**/admin/questions');
    await admin.page.waitForFunction(() => document.querySelector('select[aria-label=College]')?.value === '');
    assert.equal(await admin.page.getByLabel('College', { exact: true }).inputValue(), '');
    await admin.page.goto(`${base}/teacher/tests/new?college=${hub.code}`);
    await admin.page.getByLabel('Assessment destination', { exact: true }).selectOption('hub1');
    await admin.page.getByLabel('Assessment audience', { exact: true }).selectOption('college');
    await admin.page.getByLabel('Assessment destination', { exact: true }).selectOption('college1');
    await admin.page.getByPlaceholder('e.g. Midterm Coding Assessment - Data Structures').fill('Targeted college assessment');
    await admin.page.getByText('College-only question', { exact: true }).click();
    await admin.page.getByRole('button', { name: 'Publish & Schedule', exact: true }).click();
    await admin.page.waitForURL('**/admin/assessments');
    await admin.page.getByText('Other institution live exam', { exact: true }).waitFor();
    assert.equal(admin.requests.at(-1).targetCollegeId, 'college1');
    assert.deepEqual(admin.errors, []);
    await admin.context.close();
    console.log('PASS organisation team management, global navigation/questions/assessments, and audience selection');

    const login = await session(null);
    await login.page.goto(`${base}/login`);
    await login.page.evaluate(() => localStorage.setItem('collegeCode', 'deleted-organisation'));
    await login.page.getByLabel('Email address', { exact: true }).fill('platform@example.net');
    await login.page.getByLabel('Password', { exact: true }).fill('TestPassword123!');
    await login.page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await login.page.waitForURL('**/admin');
    assert.equal(await login.page.evaluate(() => localStorage.getItem('collegeCode')), null);
    await login.page.goto(`${base}/admin/micro-hub`);
    await login.page.waitForURL('**/admin');
    assert.equal(await login.page.getByRole('link', { name: 'Micro Hub', exact: true }).count(), 0);
    for (const path of ['/admin/users', '/admin/emails']) {
      await login.page.goto(`${base}${path}`);
      await login.page.getByText('other@example.net', { exact: true }).waitFor();
    }
    assert.deepEqual(login.errors, []);
    await login.context.close();
    console.log('PASS login clears deleted workspace selection, old hub link redirects and global directories render');

    const coadmin = await session('college_admin');
    await coadmin.page.goto(`${base}/admin`);
    await coadmin.page.getByRole('button', { name: 'Manage assessments', exact: true }).waitFor();
    assert.equal(await coadmin.page.getByRole('heading', { name: 'Onboard by email' }).count(), 0);
    assert.equal(await coadmin.page.getByRole('button', { name: 'Create Micro Hub' }).count(), 0);
    await coadmin.page.goto(`${base}/teacher/tests/new`);
    await coadmin.page.getByPlaceholder('e.g. Midterm Coding Assessment - Data Structures').waitFor();
    assert.equal(await coadmin.page.getByLabel('Assessment destination', { exact: true }).count(), 0);
    assert.deepEqual(coadmin.errors, []);
    await coadmin.context.close();
    console.log('PASS co-admin workspace excludes platform onboarding controls');

    for (const otpRequired of [false, true]) {
      const registration = await session(null, otpRequired);
      const page = registration.page;
      await page.goto(`${base}/register?college=${hub.code}&email=member@example.net`);
      await page.locator('#reg-name').fill('Hub Member');
      await page.locator('#reg-password').fill('TestPassword123!');
      await page.locator('#reg-confirm-password').fill('TestPassword123!');
      await page.locator('#register-submit').click();
      if (otpRequired) {
        await page.locator('input[inputmode="numeric"]').first().waitFor();
        await page.locator('input[inputmode="numeric"]').first().pressSequentially('123456');
      }
      await page.waitForURL('**/admin');
      await page.getByRole('button', { name: 'Manage assessments', exact: true }).waitFor();
      assert.deepEqual(registration.errors, []);
      await registration.context.close();
      console.log(`PASS ${otpRequired ? 'OTP' : 'direct'} registration reaches the co-admin hub`);
    }
    const student = await session('student');
    await student.page.goto(`${base}/student`);
    await student.page.getByText('Hub interview assessment', { exact: true }).waitFor();
    assert.equal(await student.page.getByText('Complete Your Academic Profile', { exact: true }).count(), 0);
    assert.deepEqual(student.errors, []);
    await student.context.close();
    console.log('PASS hub student dashboard shows hub assessments without a college profile form');
  } finally { await browser.close(); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
