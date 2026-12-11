// Browser checks use API fixtures; database behavior is covered by assessment-sections.integration.test.js.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.ASSESSMENT_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.ASSESSMENT_BROWSER_URL || 'http://127.0.0.1:5178';
const codingId = 'abcdefabcdefabcdefabcdef';
const coding = { _id: codingId, title: 'Print input', difficulty: 'Easy', description: 'Print the given input.', points: 50, examples: [], starterCode: { python: '# Write code' } };
const mcq = { id: 'q1', text: 'Select the even numbers.', points: 20, answerMode: 'multiple', options: [{ id: 'a', text: '2' }, { id: 'b', text: '4' }, { id: 'c', text: '3' }] };

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    let role = 'teacher'; let created; let submitted; let answers = []; let failSave = false;
    const user = () => ({ _id: 'teacher1', role, fullName: 'Assessment Tester', email: 'test@example.com', collegeId: 'college1', rollNumber: '001', passingYear: 2027, section: 'A' });
    const workspace = () => ({ sessionId: 'session1', assessmentId: 'exam1', title: 'Mixed assessment',
      timeRemainingSeconds: 1200, durationMinutes: 20, warningCount: 0, maxWarnings: 10,
      proctoringConfig: { forceFullscreen: false, autoSubmitOnViolations: false, disableCopyPaste: false },
      questions: [coding], sections: [
        { id: 'aptitude', title: 'Aptitude', type: 'mcq', questions: [mcq] },
        { id: 'coding', title: 'Programming', type: 'programming', questions: [{ questionId: codingId, points: 50 }] },
      ], mcqAnswers: answers,
    });
    await page.route('**/*', async (route) => {
      const request = route.request();
      if (!['fetch', 'xhr'].includes(request.resourceType())) return route.continue();
      const path = new URL(request.url()).pathname;
      let data = {};
      if (path.endsWith('/auth/me')) data = user();
      else if (path.endsWith('/assessments/audience-options')) data = { departments: [], passingYears: [], sections: [] };
      else if (path.endsWith('/questions/tags')) data = { tags: [] };
      else if (path.endsWith('/teacher/questions')) data = { questions: [coding], pagination: { page: 1, total: 1, totalPages: 1 } };
      else if (path.endsWith('/teacher/assessments') && request.method() === 'POST') { created = request.postDataJSON(); data = { _id: 'created' }; }
      else if (path.endsWith('/teacher/assessments')) data = { assessments: [], pagination: { totalPages: 1 } };
      else if (path.endsWith('/start')) data = workspace();
      else if (path.endsWith('/autosave')) {
        if (failSave) return route.fulfill({ status: 503, json: { message: 'Test save failure' } });
        const answer = request.postDataJSON();
        if (answer.selectedOptionIds) answers = [{ questionId: answer.questionId, selectedOptionIds: answer.selectedOptionIds }];
        data = { success: true };
      } else if (path.endsWith('/submit')) { submitted = request.postDataJSON(); data = { status: 'submitted', resultsPending: true, maxScore: 70 }; }
      else if (path.endsWith('/violation')) data = { status: 'in_progress', warningCount: 0, isTerminated: false };
      else if (path.includes('notifications')) data = { unreadCount: 0, items: [] };
      return route.fulfill({ json: { success: true, data } });
    });

    await page.goto(`${base}/teacher/tests/new`);
    await page.getByPlaceholder('e.g. Midterm Coding Assessment - Data Structures').fill('Browser assessment');
    await page.getByRole('button', { name: 'Start with MCQ', exact: true }).click();
    await page.getByRole('button', { name: '+ Add MCQ question', exact: true }).click();
    await page.getByLabel('Marks', { exact: true }).fill('10');
    await page.getByLabel('Question', { exact: true }).fill('Pick the even numbers.');
    await page.getByLabel('Correct answers', { exact: true }).selectOption('multiple');
    await page.getByLabel('Option 1 text for question 1', { exact: true }).fill('2');
    await page.getByLabel('Option 2 text for question 1', { exact: true }).fill('4');
    await page.getByRole('button', { name: '+ Add option', exact: true }).click();
    await page.getByLabel('Option 3 text for question 1', { exact: true }).fill('3');
    await page.getByLabel('Option 1 is correct for question 1', { exact: true }).check();
    await page.getByLabel('Option 2 is correct for question 1', { exact: true }).check();
    await page.getByRole('button', { name: '+ Programming section', exact: true }).click();
    await page.getByText('Print input', { exact: true }).click();
    await page.reload();
    await page.getByRole('button', { name: /1\. Section 1/ }).click();
    assert.equal(await page.getByLabel('Marks', { exact: true }).inputValue(), '10');
    assert.equal(await page.getByLabel('Option 2 is correct for question 1', { exact: true }).isChecked(), true);
    await page.screenshot({ path: '/tmp/assessment-teacher-desktop.png', fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, 'Teacher page must fit a mobile viewport');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.getByRole('button', { name: 'Publish & Schedule', exact: true }).click();
    await page.waitForURL('**/teacher/tests');
    assert.equal(created.status, 'published'); assert.equal(created.sections.length, 2);
    assert.equal(created.sections[0].questions[0].points, 10);
    assert.equal(created.sections[0].questions[0].correctOptionIds.length, 2);
    assert.equal(created.sections[1].questions[0].questionId, codingId);
    console.log('PASS teacher MCQ editor, mixed sections, draft restoration, and publishing payload');

    role = 'student';
    await page.goto(`${base}/student/tests/exam1/take`);
    await page.getByRole('checkbox', { name: '2', exact: true }).check();
    await page.getByRole('checkbox', { name: '4', exact: true }).check();
    await page.getByText('Answer saved', { exact: true }).waitFor();
    await page.reload();
    await page.getByRole('checkbox', { name: '4', exact: true }).waitFor();
    assert.equal(await page.getByRole('checkbox', { name: '2', exact: true }).isChecked(), true);
    assert.equal(await page.getByRole('checkbox', { name: '4', exact: true }).isChecked(), true);
    await page.screenshot({ path: '/tmp/assessment-student-desktop.png', fullPage: true });
    await page.getByRole('navigation', { name: 'Exam sections' }).getByRole('button', { name: 'Programming', exact: true }).click();
    await page.getByRole('heading', { name: /Print input/ }).waitFor();
    await page.getByRole('navigation', { name: 'Exam sections' }).getByRole('button', { name: 'Aptitude', exact: true }).click();
    failSave = true;
    await page.getByRole('button', { name: 'Clear answer', exact: true }).click();
    await page.getByText('Answer could not be saved.', { exact: false }).waitFor();
    failSave = false;
    await page.getByRole('button', { name: 'Retry save', exact: true }).click();
    await page.getByText('Answer saved', { exact: true }).waitFor();
    await page.getByRole('checkbox', { name: '2', exact: true }).check();
    await page.getByRole('button', { name: 'Submit Assessment', exact: true }).click();
    await page.getByRole('button', { name: 'Yes, Submit Assessment', exact: true }).click();
    await page.getByRole('heading', { name: 'Assessment Submitted', exact: true }).waitFor();
    await page.getByText('Results pending release', { exact: true }).waitFor();
    assert.deepEqual(submitted.finalMcqAnswers[0].selectedOptionIds, ['a']);
    assert.equal(submitted.finalCodes.length, 1);
    assert.equal(submitted.finalCodes[0].questionId, codingId);
    assert.deepEqual(errors, []);
    console.log('PASS student selection, restore, section switching, save failure/retry, final submission, and result privacy');
    await context.close();
  } finally { await browser.close(); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
