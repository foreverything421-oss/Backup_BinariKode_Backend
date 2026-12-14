# BinariKode Practice: development and migration plan

Status: approved direction; implementation is phased. This document is a specification, not a completion claim. See `practice-phase-1-report.md` for executed work and verification.

## Scope and existing architecture

Extend the student Questions section as **Practice** without removing existing functionality. Preserve old URLs, accounts, question IDs, coding workspaces, submissions, results, Solve Later, teacher assessments, institutional permissions, dashboards and rankings.

Reuse React/Vite/Tailwind/Monaco, Express controllers/services/routes, Mongoose models, tenant middleware, Redis/BullMQ and the isolated judge. Programming questions remain complete stdin/stdout programs in Java, C++, C and Python. Do not add microservices, AI services or dependencies without a demonstrated need.

The Phase 0 read-only inventory measured 8,103 question records across four tenants (2,039 / 2,022 / 2,021 / 2,021), 2,040 distinct normalized titles, 8,085 published records and 18 archived records. There were no assessment-only records. All lacked the proposed structured learning metadata and stored reference solutions; some references exist in repair scripts. Structural checks flagged 7,932 example-only suites/vague output formats, 7,951 records with fewer than five distinct hidden inputs, 1,596 encoded example inputs and 100 repeated-input suites. Flags overlap and do not prove semantic incorrectness.

Semantic duplicates, reference correctness, licensing, language compatibility and every requested curriculum match still require validation. Cross-tenant copies are not separate learning objectives. The configured MongoDB reports a replica set; transaction and recovery behavior must be tested before rollout.

## Confirmed student policy

### One-time onboarding for every student

- Apply identical level, assessment, adaptive, revision and badge rules to existing and new students.
- On the first login after rollout, display Beginner, Intermediate, Advanced and “I am not sure about my level.” Collect language, programming experience, study availability and timezone.
- Persist onboarding and diagnostic progress on the server. Reloads and multiple devices resume the same active attempt. Onboarding completes only when placement is finalized; it does not reappear after successful completion.
- Until placement, allow diagnostics, account functions, historical records and authorized teacher assessments; general Practice requires placement.
- Preserve all existing progress. Historical activity supports provisional skill estimates and sheet personalization, but solved counts alone never grant mastery, promotion or badges.

### Access and history

Question access combines tenant permissions, publication, visibility, permitted usage, learning level and curriculum prerequisites. Enforce this on catalog, search, direct detail, run, submit, bookmarks and assignment endpoints.

After placement, restrict Practice to eligible current-level content and completed levels retained for revision. Explicit prerequisite/remedial assignments may use lower-level content. Direct higher-level placement records prerequisite equivalency without marking lower levels complete.

Historical submissions and permitted results remain viewable by their owner even when a question is currently locked. History access does not grant execution permission or disclose the current question's protected content.

Authorized teacher assessments may contain above-level questions. This exception requires assessment audience, session, ownership and timing authorization; uses frozen assessment content; and never unlocks Practice or automatically promotes a student.

Advanced curriculum completion plus its final assessment unlocks all published public-practice questions allowed by existing tenant policy. Private teacher questions, reserved pools, administrative content and protected evaluation data remain restricted.

### Learning progression

- Foundation is a stage inside Beginner, never a fourth official level.
- Beginner diagnostic failure activates Foundation. Higher diagnostic failure recommends the appropriate lower path. Unsure placement progresses through prerequisite evidence.
- Diagnostic placement does not award completion badges. Lower-level badges require their published completion requirements.
- Foundation, topic and level assessment failures generate targeted remediation, not permanent failure or automatic demotion.
- Final assessments measure the current curriculum only. Preserve completed work, historical attempts, badges and revisions after promotion.
- Use explicit server-controlled transitions and version checks. Award a badge exactly once and commit promotion atomically or through a durable idempotent workflow.

## Test-case disclosure and evidence

The authoritative test-case `disclosure` values are `public_sample`, `debugging` and `protected`. Keep `isHidden` for legacy compatibility; explicit disclosure takes precedence. Unknown classifications fail closed.

| Case class | Practice | Every assessment type |
|---|---|---|
| Public sample | Public sample and safe feedback | Public sample and safe feedback |
| Debugging | First failing eligible case may reveal input, expected output and actual output | Hidden |
| Protected | Never disclose input, expected output or raw execution output | Hidden |

Legacy public cases map to samples. Legacy hidden cases remain protected without requiring a destructive rewrite. Only reviewed or newly authored debugging cases may become revealable. Cases previously disclosed must not be counted as unseen assessment evidence.

Practice chooses debugging feedback independently of protected-case order. Repeated submissions may expose designated debugging cases, never protected evaluation cases. Do not return protected identifiers, ordering, per-case timing, stdout, stderr or exception payloads. Keep bounded public feedback, appropriate verdicts and sanitized compiler/runtime errors.

All diagnostics, Foundation, topic, promotion and teacher assessments strictly hide non-sample content. Retire the legacy teacher hidden-case reveal setting. The backend derives assessment mode from authorized session context; payload flags cannot choose mode or disclosure.

Persist debugging exposure before returning it. Associate it with the student, question/version and submission/learning attempt. Subsequent acceptance is assisted practice evidence. It does not independently establish mastery; require sufficient independent evidence and unseen-question assessment. Recheck durable exposure when deriving mastery to handle concurrent results. Historical evidence with unknown exposure remains provisional.

Use explicit response projections. Keep private evaluation data out of public APIs, browser state, reports, general caches, notifications, execution logs and errors. Review any event/WebSocket transport before enabling it. Isolate every code execution and bound resource consumption. Do not claim protection against all timing/verdict inference merely because raw fields are removed.

## Question bank and curricula

Extend the existing question schema with level/stage, difficulty score, normalized topics/subtopics/patterns, prerequisites, objectives, estimated time, usage, publication/validation status and provenance. Preserve current Easy/Medium/Hard values and institutional visibility conventions.

For every requested problem, record exact match, equivalent candidate, repair needed, missing or unsupported. Validate equivalents before reuse. Preserve historically referenced duplicates; use canonical mappings to avoid redundant assignments. Never silently omit a requested objective.

Generate missing questions in manageable batches using original descriptions, examples, hints and tests. Require runnable reference solutions, public/hidden test validation, starter-code validation in supported languages, independent verification where feasible and rejection of representative incorrect solutions. Stage as draft and publish only after verification. Do not rely on the current importer's automatic publishing/version reset behavior.

Create immutable Foundation, Beginner, Intermediate and Advanced curriculum versions with prerequisite-cycle checks. Counts of 80/200/300/300 are allocation targets, not mandatory student solve counts. Reserve adequate unseen assessment, revision and remediation coverage. Insufficient coverage must produce an explicit gap rather than an unrelated or locked assignment.

## Feature structure and interfaces

Keep models in `server/src/models/`. Keep existing features in place; renaming the UI does not require moving working catalog/editor files.

```text
server/src/student/features/
  learning/{routes,controllers,services,validators}/
  learning-assessments/{routes,controllers,services,validators}/
  revision/{routes,controllers,services,validators}/
  daily-plan/{routes,controllers,services,validators}/

client/src/student/features/
  practice/{pages,components}/
  learning/{pages,components,hooks}/
  learning-assessments/{pages,components,hooks}/
```

Create these only as needed. Extend existing `problem-catalog`, `code-workspace`, `submissions`, dashboard, question-management and assessment features. Put reusable authorization/disclosure policies in `server/src/shared/policies/`; extend `server/src/scripts/question-manager/` for auditing and imports.

Add `/api/v1/student/learning/...` endpoints for onboarding, diagnostics, roadmaps, assignments, skills, learning assessments, revision, daily plans and achievements. Preserve existing response envelopes and API aliases. Add `/student/practice` while retaining old question links. No endpoint accepts authoritative score, mastery, badge or level values from students.

Add persistent entities incrementally: taxonomy, curricula, blueprints/configuration; learning state, roadmaps, assignments and attempts; exposures, skill evidence/profiles; revision tasks, daily plans, achievements and processing records; restricted validation/provenance and reusable MCQ inventory. Extend users with preferences and submissions with optional learning context.

Use tenant-aware unique constraints for state, active attempts, assignments, revisions, local-date plans, badges and processed events. Preserve teacher session uniqueness; learning retakes have a separate lifecycle. Avoid unbounded student arrays.

## Dependency-aware phases

1. **Question/security foundation:** disclosure rules, safe serializers, current authorization, execution/result safety, compatible schemas and regression tests. Resolve known critical/high blockers before dependent rollout.
2. **Taxonomy/inventory:** normalized classification, semantic equivalence review, licensing and complete coverage/missing-question reports.
3. **Question repair/generation:** independently validate draft batches, safe idempotent imports and publication gates.
4. **Curricula/sheets:** versioned templates, prerequisites, state machine, objective waivers, preserved assignments and history.
5. **Onboarding/assessments/progression:** all-student migration, diagnostics, Foundation, topic/level assessments, remediation, badges and unlocks.
6. **Evidence/adaptation:** deterministic configurable scoring, subtopic mastery, bounded adaptive/remedial selection and exposure-aware evidence.
7. **Revision/planner:** concept-based intervals, bounded overdue work, timezone-aware unique plans and completion from verified activity.
8. **Dashboard/release:** responsive accessible UI, cache consistency, full regression/security/concurrency tests, authorized load tests and staged rollout.

Reuse proposed scoring weights as configurable heuristics; exclude efficiency until reliably measurable. Missing mastery components are normalized rather than treated as zero. Technical failures never reduce mastery. Adaptive assignments must be bounded, deduplicated and prerequisite-safe. Daily plans preserve completed tasks during regeneration and promotions.

Each phase reports reused functionality, created/modified files, schema/migration/API/UI changes, security controls, edge cases, tests written/executed/results, coverage/performance where measured, bugs, limitations, unverified assumptions, rollback and next phase. A partial phase must be labeled partial.

Implementation status: [Phase 1 report](practice-phase-1-report.md); [Phase 2 taxonomy/inventory report](practice-phase-2-report.md); [Phase 3 progress](practice-phase-3-progress.md); [Phase 4 progress](practice-phase-4-progress.md); [Phase 5 progress](practice-phase-5-progress.md); [Phase 6 progress](practice-phase-6-progress.md); [Phase 7 progress](practice-phase-7-progress.md); [Phase 8 progress](practice-phase-8-progress.md). Content-level semantic, licensing and execution review remains open. Do not interpret candidate matches, reviewed metadata or draft blueprints as validated assessment coverage.

## Migration and rollback

1. Back up and rehearse on an isolated representative database; preserve all IDs and histories.
2. Deploy additive schemas and safe serializers before introducing private metadata.
3. Apply conservative disclosure compatibility and record legacy exposure uncertainty.
4. Backfill onboarding-required state idempotently for all students; retain historical evidence separately from official completion.
5. Validate transaction/recovery behavior and deployed indexes. A global unique slug index still exists alongside tenant/slug uniqueness; do not drop it without collision analysis.
6. Enable by tenant/cohort only after diagnostics and required coverage are ready. All enabled students follow the same rules; there is no permanent grandfathered bypass.

Rollback uses compatible releases, feature flags, manifests and versioned corrections, never deleting student progress or restoring an old database wholesale over new activity. Never re-enable unsafe hidden-case disclosure or host execution as a rollback shortcut. Production migrations and deployments require explicit authorization.

## Verification gates

- Onboarding resume, placement uniqueness, existing/new student parity and no history resets.
- Locked question list/detail/search/run/submit/bookmark access and history access without unlocking.
- Above-level teacher assessments without Practice access or automatic promotion.
- Practice debugging reveal, strict assessment protection, forged mode flags, direct identifiers and repeated/concurrent submissions.
- Synthetic secret markers echoed through stdout/stderr/errors; absence from responses, caches, logs, reports and enabled events.
- Assistance persistence, unseen assessment evidence and no mastery farming.
- Duplicate callbacks, stale updates, badges/promotions, revision tasks and daily-plan generation.
- Redis/judge/database interruption, expired sessions, durable saves, recovery and no ability penalty for technical failures.
- Tenant/role isolation, cache isolation, visibility changes and public-bank unlock boundaries.
- Existing student, teacher, admin, MCQ/programming assessment and editor regressions.
- Actual supported-language execution, incorrect-solution rejection, migration rehearsal, accessibility/browser journeys and authorized load testing.

Aim for 85% meaningful new-business-logic coverage, with comprehensive critical-path tests. Disclose unmeasured coverage/performance and unavailable environments. No feature is complete merely because an API returns success or a build passes.

Current tracking: [implemented work](complte.md) and [remaining work](remaing.md).
