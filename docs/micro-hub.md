# Micro Hub implementation and verification

Micro Hub is a platform-managed assessment workspace, stored as a separate tenant. It does not deploy a separate server. Each hub has its own students, co-admins, questions, assessments, attempts, and results. Existing college workflows retain their current defaults.

## Phases

1. Tenant and access model: add a `micro_hub` tenant kind. Super admins create hubs and manage email invitations; co-admins use the existing assessment and question editors inside their hub.
2. Registration: store OTP policy on each invitation, defaulting to required. Honor a no-OTP setting only for a Micro Hub invitation. Reject revoked, expired, ambiguous, and cross-tenant invitations. Users choose their own passwords; no passwords or OTP codes appear in administrator responses.
3. UI: add Micro Hub to the super admin dashboard, hub creation and selection, email onboarding with role and OTP policy, invitation revocation, registration links, and links to the existing editors. Hub students use the existing assessment dashboard without a college academic-profile requirement.
4. Verification: test real MongoDB, HTTP authentication and tenant boundaries, both registration policies, revocation, role escalation attempts, hub assessments, and existing assessment behavior. Exercise onboarding and registration screens in Chromium.
5. Audit and release: review changed permissions and responses, run focused regressions and the production build, commit, push the main/frontend/backend repositories, and verify their remote heads.

## Rules

- Co-admin is the existing tenant `college_admin` role, never a platform administrator. Only a platform super admin manages hub invitations and their OTP policies.
- OTP bypass is a deliberate invitation policy, not a request flag or an environment default. It authorizes password registration using the invited email without proving inbox ownership. OTP remains the default.
- Hub questions are assessment-only and remain unavailable through practice endpoints. Students access them through an eligible assessment session with existing timing and hidden-test protections.
- Inviting an email already assigned elsewhere is rejected. Registration remains bound to the invitation's tenant and role. Revocation disables existing accounts and invalidates their sessions.
- Email-only hub onboarding does not require college-specific roll number, year, or section. College students still complete the existing academic profile.

## Tests

The isolated integration suite requires a dedicated local MongoDB instance and creates its own disposable database:

```sh
MICRO_HUB_TEST_MONGODB_URI=mongodb://127.0.0.1:27029 node --test server/tests/micro-hub.integration.test.js
```

Browser checks use local API fixtures and an installed Playwright Core module. Existing assessment tests and `npm run build --prefix client` remain release checks. Never point the test suite at Atlas or a production database.

```sh
ASSESSMENT_PLAYWRIGHT_MODULE=/path/to/playwright-core ASSESSMENT_BROWSER_URL=http://127.0.0.1:5178 node client/tests/micro-hub-browser.cjs
```

The backend builds the sparse unique hub-email index before accepting traffic. This prevents concurrent invitations from assigning one email to two hubs. Existing college records receive the default `college` kind; no tenant data is copied or merged.

Security review covers tenant selection and cached assessment eligibility, server-assigned roles, no-OTP request injection, revocation of active sessions and pending OTPs, duplicate invitations, expired/suspended access, assessment-only question visibility, and unchanged college OTP/profile requirements. Browser checks cover the super admin panel, co-admin controls, both registration flows, the hub student dashboard, and existing assessment authoring/submission.

## Super admin navigation and assessment audiences

Micro Hub is additive: super admins retain Questions (the complete platform bank), Organizations Hub, Assessments (including other institutions' live exams), Departments, Authorized Emails, and Registered Users. Selecting a hub does not replace that navigation or limit platform assessment oversight to the hub.

Assessment creation asks super admins to choose a Micro Hub or college, then the specific destination. The selected workspace is shown above the existing form, and drafts are isolated per destination. The backend checks that the submitted destination matches the resolved tenant; co-admins cannot use this control to target another institution. Existing assessments cannot be moved between tenants by editing their destination.
