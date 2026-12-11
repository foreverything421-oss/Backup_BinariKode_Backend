# Assessment sections

Teachers can create ordered MCQ and programming sections, save complete drafts, and publish them. MCQ marks default to 20 and are editable per question. Each MCQ supports 2–10 options and either one or multiple correct answers. Multiple-answer questions require the exact correct set for full marks; wrong and unanswered questions earn zero. There is no negative marking.

Programming sections use the existing question picker and frozen judge snapshots. Existing assessments retain their original format. New section assessments also keep their programming references in the original `questions` field for the judge. No rewrite of existing assessment documents is needed.

## Security and finalization

- Students receive an explicit projection of MCQ content without answer keys.
- Tenant and session ownership apply to saves, execution, submission, and results.
- Server validation rejects foreign questions/options, duplicate selections, invalid marks, and oversized assessments (20 sections, 200 questions).
- Questions and answer keys cannot be edited after an attempt starts. Existing restrictions on editing live assessments also apply.
- MongoDB serializes mutations across server instances, including when Redis is offline. Locks renew during grading, expire after five minutes without renewal, and guard document writes using their owner token.
- Late MCQ selections are rejected. Final submission uses saved answers after expiry or proctoring termination.
- A server job finalizes expired or proctoring-terminated section attempts every 30 seconds in batches of 20, including when the browser closes. Busy sessions are retried on the next pass.
- MCQ scores and final section results follow immediate, after-end, or manual results visibility. Teachers can release manual results using the existing visibility controls/API.

## Verification

Run the focused unit, service, and coding regression suites:

```sh
node --test server/tests/assessment-sections.test.js server/tests/assessment-mcq-service.test.js server/tests/assessment-custom-input.test.js server/tests/failed-testcase-reveal.test.js client/tests/examSections.test.mjs
npm run build --prefix client
```

Run database scenarios against an isolated local MongoDB instance (never Atlas). The suite creates a unique database and removes only that database:

```sh
ASSESSMENT_TEST_MONGODB_URI=mongodb://127.0.0.1:27029 node --test server/tests/assessment-sections.integration.test.js
```

For the standalone backend repository, omit the `server/` prefix in commands and omit the client test. For the standalone frontend repository, use `node --test tests/examSections.test.mjs`.

Run the browser suite with a local frontend and Playwright Core installed in a test environment:

```sh
ASSESSMENT_PLAYWRIGHT_MODULE=/path/to/playwright-core ASSESSMENT_BROWSER_URL=http://127.0.0.1:5178 node client/tests/assessment-browser.cjs
```

The browser suite uses API fixtures. The database suite exercises real MongoDB and tenant policies with notifications disabled and no external judge calls. Its mixed and legacy scenarios submit unanswered code to verify that those attempts persist and retain their original scoring limits. The existing execution suites check judge feedback using a fake judge.

## Deployment

Deploy the assessment backend and frontend together. Confirm the assessment scheduler starts with the server, and allow the new session index (`evaluatedAt`, `status`, `expiresAt`) to finish building. Verify a trial teacher/student assessment before sharing real exams. Once section assessments have been published, rolling back to an older backend would remove the ability to grade those MCQs; retain this backend until those attempts are finished.
