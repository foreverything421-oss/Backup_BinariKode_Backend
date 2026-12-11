# Small organisation onboarding

## Phases

1. Add a College / Individual educator or small organisation choice to organisation onboarding. Preserve the existing college path. Small organisations use an isolated Micro Hub tenant with an immutable owner ID and no department or HOD records.
2. Provision the purchaser as a tenant admin with a temporary password and required first-login password change. Add organisation-wide roster APIs: owners invite co-admins, teachers and students; co-admins invite teachers/students; teachers invite students. Only owners or super admins can disable OTP. Protect owner access from roster revocation.
3. Reuse the current HOD/faculty overview, question authoring, assessment creation/results, and code review screens. Replace department-specific roster calls only for owned Micro Hubs. Retain platform super admin navigation and existing platform-managed hubs.
4. Verify owner provisioning, invitation permissions, registration modes, revocation, tenant boundaries, absence of departments, assessments, and existing college/HOD behavior with isolated MongoDB and HTTP tests. Exercise onboarding and team management in Chromium and run the production build.

## Access rules

- `college_admin` remains a tenant role. Owning a Micro Hub never grants platform access.
- The owner ID comes from platform provisioning, never registration input. An existing tenant cannot be converted or claimed through a profile update.
- Staff roster actions use the authenticated tenant ID. Submitted department IDs and foreign organisation IDs do not change scope.
- Existing platform-managed hubs have no owner ID and keep their data and access checks. Standalone hub creation is retired (HTTP 410); the old dashboard URL redirects to Organisations Hub. New small organisations are onboarded with an owner through the organisation form. Super admins manage their teams from the organisation detail page.
- Student registration remains email-based inside Micro Hubs, with the invitation determining role and verification policy. College academic-profile requirements remain unchanged.
- Staff share the organisation's students and assessments; code execution and hidden-test protection use the existing assessment session rules.

## Verification

Use a disposable local MongoDB instance for the owned-hub integration tests, never Atlas. No real invitation messages are sent by tests. Browser checks use API fixtures and an isolated Chromium context. Existing assessment and Micro Hub regression suites remain release checks.

Completed checks:

- 37 passing integration tests across small organisations, existing Micro Hub data and section assessments, including rollback, duplicate-owner races, quota errors, tenant isolation, OTP, revocation, grading, stale workspace login and global super-admin directories.
- 37 passing focused assessment, MCQ, custom-input and failed-testcase tests.
- Chromium checks in `client/tests/small-organisations-browser.cjs`, `micro-hub-browser.cjs` and `assessment-browser.cjs`: onboarding payload, owner and teacher controls, mobile layout, original college HOD overview, restored platform navigation, registration and assessment workflows.
- Production frontend build and focused lint (no errors; existing component warnings remain).

Run database checks with `SMALL_ORG_TEST_MONGODB_URI`, `MICRO_HUB_TEST_MONGODB_URI` and `ASSESSMENT_TEST_MONGODB_URI` pointing to disposable local MongoDB, using `node --test server/tests/small-organisations.integration.test.js server/tests/micro-hub.integration.test.js server/tests/assessment-sections.integration.test.js`. Each suite creates and drops its own test database.

Run browser checks against local Vite using `ASSESSMENT_BROWSER_URL` and `ASSESSMENT_PLAYWRIGHT_MODULE` (path to installed Playwright Core). Production deployment, real email delivery and live payment processing are outside these local checks. This onboarding provisions a purchaser's workspace; it does not add a payment checkout.

## Platform access correction

Login authenticates the email/password globally before checking the authenticated account's organisation state. A saved header for a deleted or missing workspace cannot prevent platform login. Deleted, cancelled and suspended tenant accounts remain blocked. Verified super-admin sessions read admin directories in platform context, while explicit `collegeId` directory filters still work. Tenant accounts retain their existing isolation checks. The browser clears the saved tenant on successful super-admin login and omits workspace headers from login and platform API requests.
