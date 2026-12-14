# Practice: Phase 1 security implementation report

Date: 2026-12-13. Changes are local and uncommitted; no Git push or deployment was performed.

## Status and scope

Implemented the initial Practice naming, question-access consistency and test-disclosure security slice. **The complete personalized learning system is not implemented.** Onboarding, level locks, taxonomy/classification, new questions, curricula, diagnostics, mastery, adaptation, revision, daily plans, promotion and badges remain subsequent work in `practice-learning-system-plan.md`. Existing students have not been enrolled or assigned levels. General Practice is not yet gated by learning level.

This is not a production-readiness sign-off. The remaining security/infrastructure verification below blocks claiming the whole phase or release complete.

## Functionality reused

- Existing question documents and IDs, tenant context, visibility policy, and role permissions.
- Existing submission service, evaluation statuses, quota checks, history APIs, Redis cache service and notifications.
- Existing teacher assessment audience/session authorization, frozen snapshots, coding/MCQ grading and timers.
- Existing student catalog, routes, Solve Later, shared feedback panel and question editor.
- Node's existing test framework; no new package dependencies.

## Implemented behavior

1. Student navigation and catalog heading use **Practice**. `/student/practice` and `/student/practice/:id` are aliases; old question URLs remain. Existing Micro Hub navigation exclusions are retained.
2. Questions support explicit `public_sample`, `debugging` and `protected` test-case disclosure. Legacy hidden cases stay protected. Explicit classifications override legacy flags; unknown values fail closed at the policy and fail validation for new model writes.
3. Practice reveals the first failing eligible sample/debugging case with bounded input/expected/actual feedback. Protected failures only expose a generic verdict without case identifiers, ordering, stdout/stderr or per-case timing. Public samples remain usable.
4. Assessment execution never honors hidden-case reveal flags, including legacy teacher settings. The obsolete teacher checkbox is replaced with an explanation. Teacher assessment access and frozen content remain in use.
5. Submission records retain mode, evidence-policy version, debugging exposure and assisted-debugging status. Exposure is saved before feedback returns. A later accepted submission checks prior exposure. Later mastery processing must also consult durable exposure history for concurrent activity and treat legacy unknown exposure as provisional.
6. Run executes samples or student-supplied cases; `sampleOnly=false` cannot turn it into protected-suite evaluation. Request flags cannot inject an assessment question override, authoritative score or disclosure mode.
7. Student question responses use explicit field allowlists. Detail and catalog visibility read current MongoDB data instead of authorizing from cached question documents. Student responses use `Cache-Control: no-store`.
8. Submission/history cache keys include tenant context. Teacher-review invalidation matches those keys. Owned history remains accessible after current question visibility is revoked, without granting execution access.
9. Strict-department catalog and direct-detail policies now agree. This closes the former direct-access exception for null-department/selected-department cases under that setting.
10. Production code execution fails with 503 if Judge0 is unavailable rather than falling back to host execution. Trusted local execution is allowed in tests, or development with `ALLOW_LOCAL_CODE_EXECUTION=true`; `REQUIRE_JUDGE0=true` overrides both.
11. Unknown/pending Judge0 statuses, empty evaluation suites, incomplete results and invalid result stdout cannot become accepted submissions.
12. The server's default test command runs real focused tests instead of printing “No tests yet.”

## Database, API and frontend changes

Additive schema changes only:

- `Question.testCases[].disclosure`: optional enum; missing values retain conservative legacy behavior. Validation keeps `isHidden` compatible.
- `Submission.mode`, `debuggingFeedbackExposed`, `assistedDebugging`, `evidencePolicyVersion`: additive evidence fields. Historical documents remain intact; a missing evidence version is not proof of independence.

No new collections, destructive migration, index changes, production backfill, question publishing or production data writes were performed. Local integration tests create uniquely named disposable databases and remove only those databases.

Existing API routes remain. Submission responses add `assistedDebugging`; protected per-case detail is intentionally removed. Question payloads no longer copy arbitrary private fields. No student-controlled progression endpoint was added. Teacher assessment disclosure flags are ignored for security; normal grading remains.

The shared question editor now offers the three disclosure choices. Assessment creation/editing explains strict hidden-case protection. The feedback panel handles a protected failure without inventing a test-case number. Catalog, filters, Solve Later, editor and existing assessment routes remain.

## Files

Created:

- `docs/practice-learning-system-plan.md`
- `docs/practice-phase-1-report.md`
- `server/src/shared/policies/testCasePolicy.js`
- `server/tests/practice-question-policy.test.js`
- `server/tests/practice-controller-security.test.js`
- `server/tests/judge-fail-closed.test.js`
- `server/tests/practice-disclosure.integration.test.js`

Modified frontend:

- `client/src/shared/components/TestCasePanel.jsx`
- `client/src/shared/layout/Sidebar.jsx`
- `client/src/student/features/problem-catalog/pages/StudentQuestionListPage.jsx`
- `client/src/student/routes/studentRoutes.jsx`
- `client/src/teacher/features/assessments/pages/TeacherAssessmentFormPage.jsx`
- `client/src/teacher/features/question-management/pages/QuestionFormPage.jsx`

Modified backend and tests:

- `server/package.json`
- `server/src/models/Question.js`
- `server/src/models/Submission.js`
- `server/src/shared/policies/questionPolicy.js`
- `server/src/shared/services/judgeService.js`
- `server/src/student/routes/student.routes.js`
- `server/src/student/features/assessment/services/studentAssessment.service.js`
- `server/src/student/features/code-workspace/services/execution.service.js`
- `server/src/student/features/problem-catalog/services/catalog.service.js`
- `server/src/student/features/submissions/services/submission.service.js`
- `server/src/teacher/features/assessment-management/services/teacherAssessment.service.js`
- `server/src/teacher/features/question-management/services/teacherQuestion.service.js`
- `server/src/teacher/features/question-management/validators/question.validator.js`
- `server/src/teacher/features/submissions-review/services/teacherReview.service.js`
- `server/tests/failed-testcase-reveal.test.js`
- `server/tests/assessment-sections.integration.test.js` (direct connection to an isolated local test MongoDB)

## Tests executed and results

| Suite/check | Result |
|---|---|
| Question policy, safe projection, schema and cache-independent access | 5 passed |
| Forged controller mode/disclosure/override/score fields | 1 passed |
| Practice/assessment disclosure and custom-run regression | 16 passed |
| Judge fail-closed behavior | 3 passed |
| Existing question quality | 6 passed |
| Existing assessment sections | 13 passed |
| Existing assessment custom input | 7 passed |
| Existing MCQ service | 5 passed |
| Existing frontend section mapping | 1 passed |
| Existing Solve Later, including local HTTP authorization/origin checks | 11 passed |
| Real MongoDB/Redis disclosure and existing assessment integration suites | 14 passed, including 2 parent tests and 12 child scenarios |
| `npm --prefix server test` | Passed across 8 focused backend test files |
| `npm --prefix client run build` | Passed |
| `npm --prefix client run lint` | Exit 0 with existing warnings |
| `git diff --check` | Passed |

The integration suites use the local MongoDB test container on 27018 and Redis on 6380. Execution and quota are stubbed in the disclosure integration suite; it verifies real persistence and tenant policies, not sandbox isolation. The existing assessment suite verifies real persistence, audience isolation, session locking, timeouts, result visibility, MCQ grading and legacy/mixed assessment compatibility.

Initial integration attempts failed because sandbox networking was denied, then because replica discovery advertised the container's internal port. Reruns outside the sandbox with `directConnection: true` passed. No container configuration or production connection was changed.

Tests cover repeated submissions, forged reveal flags, explicit protected cases with contradictory legacy flags, echoing protected stdin, sanitized errors/logs, first revealable feedback, exposure persistence failure, later assisted acceptance, sample execution, zero/incomplete evaluations, current visibility, cache tenant boundaries and history ownership.

Scoped coverage for the new `testCasePolicy.js`: **100% lines, 87.5% branches, 100% functions**. This is not whole-change or application-wide coverage. No performance or scalability benchmark was measured.

Reproduce focused checks:

```sh
npm --prefix server test
node --test server/tests/solve-later.test.js client/tests/examSections.test.mjs
npm --prefix client run build
git diff --check
```

Integration tests require isolated local services, never the configured production database:

```sh
PRACTICE_TEST_MONGODB_URI=mongodb://127.0.0.1:27018 \
ASSESSMENT_TEST_MONGODB_URI=mongodb://127.0.0.1:27018 \
REDIS_URL=redis://127.0.0.1:6380 \
node --test server/tests/practice-disclosure.integration.test.js server/tests/assessment-sections.integration.test.js
```

## Remaining limitations and unverified areas

- The subsequent learning roadmap is not implemented; no level-access migration has run. Do not represent the new evidence flags as a completed mastery system.
- Production Judge0 isolation, network/filesystem/process limits, patching, queue capacity, resource fairness and failure recovery have not been independently verified. No actual submitted-code sandbox penetration testing was performed.
- Protected evaluation still necessarily returns an overall verdict and aggregate scoring information. Complete prevention of statistical/timing/verdict inference is not established. Already disclosed historical cases cannot be made secret by changing a flag; reserve new unseen variants for assessment.
- Current acknowledged assessment drafts buffered only in Redis, Redis-only individual logout revocation, broader CSRF/token storage/CSP review, durable evaluation recovery and queue backlog limits remain audit findings to resolve before production readiness.
- Removing question-content caching improves authorization consistency but increases database reads. Load-test before rollout; any future cache must not authorize access using stale permissions.
- Browser visual/accessibility journeys, full institution/admin regression, dependency/secret scans, backup/rollback rehearsal and production traffic tests were not performed. No WebSocket implementation was found in the inspected server source; future event transports require the same safe projection rules.
- Full question validity, source licensing and per-language execution remain unaudited. No questions were generated or classified in this slice.

## Rollout, migration and rollback

Deploy backend changes before exposing new debugging classifications. Old application versions interpret hidden flags differently and are not safe readers of the new disclosure policy. Keep mixed-version deployment intervals short; do not deploy a frontend selector against an old backend.

No backfill is required for conservative test-case interpretation. Do not automatically turn legacy hidden cases into debugging cases. Preserve question IDs, snapshots and all submissions. Configure and verify Judge0 before deploying the stricter production execution behavior, otherwise execution intentionally returns 503.

Rollback must retain the safe backend disclosure policy and fail-closed execution. Revert the optional UI aliases/editor controls independently if necessary. Preserve the additive evidence fields and student history. Do not roll back to the old hidden-case-reveal backend or delete new evidence. No Git commit or push was made.

Recommended next work: finish outstanding security prerequisites, then execute the taxonomy/inventory and validation phase from the approved plan. Do not enable all-student onboarding or level locks until suitable diagnostic pools and the placement/recovery paths exist.
