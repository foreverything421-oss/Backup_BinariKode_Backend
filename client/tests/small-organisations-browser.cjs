// UI fixtures complement the real HTTP/MongoDB security suite.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.ASSESSMENT_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.ASSESSMENT_BROWSER_URL || 'http://127.0.0.1:5178';
const hub = { _id: 'hub1', name: 'Small Organisation', code: 'small-org', kind: 'micro_hub', ownerId: 'owner1' };

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    async function session(role, owned = true) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      const page = await context.newPage();
      const requests = [], errors = [], members = [];
      const user = { _id: 'owner1', role, fullName: 'Organisation Owner', email: 'owner@example.net', collegeId: hub._id,
        collegeCode: hub.code, tenantKind: owned ? 'micro_hub' : 'college', hubManagement: owned && role !== 'super_admin', hubOwner: owned && role === 'college_admin' };
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route('**/*', async (route) => {
        const request = route.request();
        if (!['fetch', 'xhr'].includes(request.resourceType())) return route.continue();
        const path = new URL(request.url()).pathname;
        let data = {};
        if (path.endsWith('/auth/me')) data = user;
        else if (path.endsWith('/platform/colleges')) {
          if (request.method() === 'POST') {
            requests.push(request.postDataJSON());
            data = { college: hub, admin: user, departments: [], tempPassword: 'TemporaryPass123!', brevoDelivery: { mode: 'manual' } };
          } else data = { colleges: [], pagination: { totalPages: 1 } };
        } else if (path.endsWith('/micro-hub/invitations/batch')) {
          const body = request.postDataJSON(); requests.push(body);
          for (const email of body.emails) members.push({ _id: email, email, role: body.role, requireOtp: body.requireOtp, isActive: true, status: 'invited' });
          data = { inserted: members, errors: [] };
        } else if (path.endsWith('/micro-hub/invitations')) data = { items: members, total: members.length, page: 1, totalPages: 1 };
        else if (path.endsWith('/micro-hub')) data = hub;
        else if (path.endsWith('/teacher/questions')) data = { questions: [], pagination: { total: 0 } };
        else if (path.endsWith('/teacher/students')) data = { students: [], pagination: { total: 0 } };
        else if (path.endsWith('/teacher/assessments')) data = { assessments: [], pagination: { total: 0 } };
        else if (path.includes('notifications')) data = { items: [], unreadCount: 0 };
        return route.fulfill({ json: { success: true, data } });
      });
      return { context, page, requests, errors };
    }
    const platform = await session('super_admin', false);
    await platform.page.goto(`${base}/admin`);
    await platform.page.getByRole('button', { name: 'Onboard Organization', exact: true }).click();
    const type = platform.page.getByLabel('Organisation type', { exact: true });
    assert.equal(await type.inputValue(), 'college');
    await type.selectOption('individual');
    for (const [placeholder, value] of [
      ['e.g. Delhi Technological University', hub.name], ['e.g. dtu', hub.code], ['e.g. dtu-delhi', hub.code],
      ['e.g. Dr. Rajesh Sharma', 'Organisation Owner'], ['e.g. admin@dtu.ac.in', 'owner@example.net'],
      ['Enter temporary password or click auto-generate', 'TemporaryPass123!'],
    ]) await platform.page.getByPlaceholder(placeholder, { exact: true }).fill(value);
    await platform.page.getByRole('button', { name: 'Provision Organization', exact: true }).click();
    await platform.page.waitForFunction(() => document.body.textContent.includes('TemporaryPass123!'));
    assert.equal(platform.requests[0].organizationType, 'individual');
    assert.deepEqual(platform.errors, []);
    await platform.context.close();
    console.log('PASS onboarding defaults to college and submits the individual organisation choice');

    const owner = await session('college_admin');
    await owner.page.goto(`${base}/admin`);
    await owner.page.getByRole('heading', { name: 'Organisation Overview', exact: true }).waitFor();
    assert.equal(await owner.page.getByRole('link', { name: 'Departments', exact: true }).count(), 0);
    await owner.page.getByRole('link', { name: 'Teachers & Co-admins', exact: true }).click();
    await owner.page.getByRole('heading', { name: 'Team & Students', exact: true }).waitFor();
    await owner.page.getByLabel('Emails (one per line, up to 100)', { exact: true }).fill('one@example.net\ntwo@example.net');
    await owner.page.getByLabel('Access', { exact: true }).selectOption('teacher');
    await owner.page.getByLabel('Email verification', { exact: true }).selectOption('false');
    await owner.page.getByRole('button', { name: 'Add email', exact: true }).click();
    await owner.page.getByText('two@example.net', { exact: true }).waitFor();
    assert.deepEqual(owner.requests[0], { emails: ['one@example.net', 'two@example.net'], role: 'teacher', requireOtp: false });
    await owner.page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await owner.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    assert.deepEqual(owner.errors, []);
    await owner.context.close();
    console.log('PASS owner overview, department-free team management, bulk onboarding and mobile layout');

    const teacher = await session('teacher');
    await teacher.page.goto(`${base}/teacher/students`);
    await teacher.page.getByRole('heading', { name: 'Team & Students', exact: true }).waitFor();
    assert.deepEqual(await teacher.page.getByLabel('Access', { exact: true }).locator('option').evaluateAll((options) => options.map((option) => option.value)), ['student']);
    assert.equal(await teacher.page.getByLabel('Email verification', { exact: true }).isDisabled(), true);
    assert.deepEqual(teacher.errors, []);
    await teacher.context.close();
    console.log('PASS teacher roster excludes staff grants and OTP overrides');

    const hod = await session('hod', false);
    await hod.page.goto(`${base}/teacher`);
    await hod.page.getByRole('heading', { name: 'HOD & Faculty Overview', exact: true }).waitFor();
    await hod.page.getByText('HOD Command Center', { exact: true }).waitFor();
    assert.deepEqual(hod.errors, []);
    await hod.context.close();
    console.log('PASS existing college HOD overview');
  } finally { await browser.close(); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
