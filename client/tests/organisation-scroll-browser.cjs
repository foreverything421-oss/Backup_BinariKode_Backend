const assert = require('node:assert/strict');
const { chromium } = require(process.env.ASSESSMENT_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.ASSESSMENT_BROWSER_URL || 'http://127.0.0.1:5179';
async function main() {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [], requests = [];
    let failUsers = true, failRankings = true;
    const users = Array.from({ length: 199 }, (_, i) => ({ _id: `user${i}`, fullName: `Student ${String(i).padStart(3, '0')}`, email: `student${i}@example.net`, role: i < 2 ? 'teacher' : 'student', isActive: true, createdAt: new Date().toISOString() }));
    const college = { _id: 'college1', name: 'Scroll College', code: 'scroll', slug: 'scroll', status: 'active', plan: {} };
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/*', async (route) => {
      const request = route.request();
      if (!['fetch', 'xhr'].includes(request.resourceType())) return route.continue();
      const url = new URL(request.url()), path = url.pathname;
      let data = {};
      if (path.endsWith('/auth/me')) data = { _id: 'admin', fullName: 'Super Admin', role: 'super_admin' };
      else if (path.endsWith('/platform/colleges/college1')) data = { college, departments: [], recentUsage: [], recentAuditLogs: [] };
      else if (/\/colleges\/college1\/(users|rankings)$/.test(path)) {
        const rankings = path.endsWith('/rankings');
        const number = Number(url.searchParams.get('page') || 1), limit = Number(url.searchParams.get('limit') || 25);
        requests.push({ rankings, page: number, search: url.searchParams.get('search'), role: url.searchParams.get('role') });
        if ((!rankings && number === 2 && failUsers) || (rankings && number === 3 && failRankings)) {
          if (rankings) failRankings = false; else failUsers = false;
          return route.fulfill({ status: 503, json: { message: 'Temporary list failure' } });
        }
        let list = rankings ? users.slice(0, 196).map((u, i) => ({ ...u, collegeRank: i + 1, departmentRank: i + 1, solvedCount: 3 })) : users;
        if (url.searchParams.get('role')) list = list.filter((user) => user.role === url.searchParams.get('role'));
        if (url.searchParams.get('search')) list = list.filter((user) => user.fullName.includes(url.searchParams.get('search')));
        const items = list.slice((number - 1) * limit, number * limit);
        if (number === 2 && !url.searchParams.get('search') && !url.searchParams.get('role')) items.unshift(list[limit - 1]);
        const pagination = { page: number, total: list.length, totalPages: Math.ceil(list.length / limit) || 1 };
        data = rankings ? { students: items, departments: [], rankedCount: 196, totalCollegeStudents: 196, pagination } : { users: items, pagination };
      } else if (path.includes('notifications')) data = { items: [], unreadCount: 0 };
      return route.fulfill({ json: { success: true, data } });
    });
    await page.goto(`${base}/admin/organizations/college1`);
    await page.getByText('Student 000', { exact: true }).waitFor();
    for (let i = 0; i < 15; i++) {
      const footer = page.getByText(/Loaded \d+ of 199 users/);
      if (await page.getByText('Loaded 199 of 199 users · All users loaded', { exact: true }).count()) break;
      if (await page.getByRole('button', { name: 'Retry users', exact: true }).count()) await page.getByRole('button', { name: 'Retry users', exact: true }).click();
      else if (await footer.count()) await footer.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
    }
    await page.getByText('Loaded 199 of 199 users · All users loaded', { exact: true }).waitFor();
    assert.equal(await page.locator('tbody tr').count(), 199);
    assert.equal(await page.getByText('Student 198', { exact: true }).count(), 1);
    await page.locator('select').filter({ has: page.locator('option[value="teacher"]') }).selectOption('teacher');
    await page.getByText('Loaded 2 of 2 users · All users loaded', { exact: true }).waitFor();
    assert.equal(await page.locator('tbody tr').count(), 2);
    await page.getByText('Student & Dept Rankings', { exact: true }).click();
    await page.getByRole('heading', { name: /Scroll College.*Student.*Rankings/ }).waitFor();
    for (let i = 0; i < 18; i++) {
      if (await page.getByText('Loaded 196 of 196 students · All students loaded', { exact: true }).count()) break;
      const retry = page.getByRole('button', { name: 'Retry rankings', exact: true });
      if (await retry.count()) await retry.click();
      else {
        const footer = page.getByText(/Loaded \d+ of 196 students/);
        if (await footer.count()) await footer.scrollIntoViewIfNeeded();
      }
      await page.waitForTimeout(200);
    }
    await page.getByText('Loaded 196 of 196 students · All students loaded', { exact: true }).waitFor();
    assert.equal(await page.locator('tbody tr').count(), 196);
    assert.equal(await page.getByRole('heading', { name: /Scroll College.*Student.*Rankings/ }).count(), 1);
    const search = page.getByPlaceholder('Search by name, roll number, or email...');
    await search.fill('Student 001');
    await page.getByText('Loaded 1 of 1 students · All students loaded', { exact: true }).waitFor();
    assert.equal(await page.locator('tbody tr').count(), 1);
    assert.ok(requests.filter((r) => r.rankings).some((r) => r.page === 8));
    assert.ok(requests.filter((r) => !r.rankings).some((r) => r.page === 8));
    assert.deepEqual(errors, []);
    console.log('PASS all 199 users and 196 rankings load by scrolling, failed pages retry without skipping, duplicates merge, filters reset and rankings render once');
  } finally { await browser.close(); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
