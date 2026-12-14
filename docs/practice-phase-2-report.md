# Practice Phase 2 — taxonomy and inventory report

Date: 2026-12-13. Scope follows phase 2 of [the approved plan](practice-learning-system-plan.md), not the differently numbered phases in the two original master prompts.

**Status: taxonomy, classification management and inventory tooling implemented and tested. The complete content-review phase is not finished.** The configured question bank was audited read-only. Semantic equivalence, licensing, reference correctness and language compatibility remain unverified. No bank questions were changed, generated, deleted or published. Do not activate student level locks or diagnostics using these unvalidated pools.

## Implemented behavior and architecture

The existing Express/Mongoose platform-admin routes, question-management service, tenant context, question model, student question policy, audit log and cache service are reused. The existing React question editor remains in place; classification is a separate platform-admin panel. No dependencies, services or student account migrations were added.

Taxonomy version 1 contains 37 topics, 233 subtopics with objective identifiers, and 79 patterns. Foundation is a stage within Beginner. Topic prerequisites are ordered and checked for unknown references and cycles. The requirements manifest contains 386 named problem/concept entries; repeated problems in different curriculum contexts are separate requirements, not a mandate to create 386 distinct questions.

A question optionally stores `learning` metadata: taxonomy version, official level, stage, primary/secondary topics, subtopics, patterns, prerequisites, objectives, difficulty score, estimated duration, permitted uses, pool and classification review status. Absence remains valid for existing questions. `draft` and `reviewed` describe metadata review only; neither means the question passed execution or licensing validation.

The existing public difficulty enum is retained. Internal scores 1–4 map to Easy, 5–8 to Medium, and 9–10 to Hard. Scores 7–8 retain the existing Medium display while allowing finer internal distinctions. Level remains independent of difficulty. A reviewed classification must match the current public difficulty; content edits reset review to draft so a changed question can be reviewed again.

Classification writes require authenticated platform `super_admin` access and platform database context. Strict field/identifier allowlists reject unknown metadata, inappropriate prerequisites and contradictory usage/pool settings. A transaction commits metadata, question version and audit record together. Expected-version checks reject stale writes with 409. Ordinary question edits also increment the version and use a conditional save. Legacy records without a stored version remain editable.

Reserved/private classifications set the existing assessment-only flag; private classifications also set private visibility. Student catalog filtering and direct question authorization inspect the new pool independently of that legacy flag. Changing a reserved/private record to public requires an explicit existing visibility-policy edit before classification. Classification alone cannot silently publish a private question. Teacher assessments retain their existing authorized access path.

Cookie-based classification mutations require an allowed/same origin; ambiguous cookie requests without origin are rejected. JSON requests are required. Existing platform authentication, global API rate limiting and request-size limits remain in use. Responses use `Cache-Control: no-store`. Classification commits invalidate existing question/catalog/admin-list caches; database policy remains authoritative for student access.

## Actual read-only inventory

The restricted, ignored artifact is `server/.local/question-audits/phase-2-inventory-20261213.json`. It contains per-question structural results, classification candidates, all requested-problem match statuses, duplicate candidates and per-institution coverage. It excludes raw statements, hidden cases, reference solutions and MCQ text/answer keys. It still contains administrative IDs and titles and must not be published. File creation is exclusive with mode 0600; newly created parent directories use 0700.

| Metric | Measured result |
|---|---:|
| Question records | 8,103 |
| Institutions | 4 |
| Records per institution | 2,022 / 2,039 / 2,021 / 2,021 |
| Published / archived | 8,085 / 18 |
| Easy / Medium / Hard | 1,951 / 4,204 / 1,948 |
| Embedded MCQ items in assessment sections | 2 |
| Missing structured learning classification | 8,103 |
| Reviewed / draft / invalid structured classifications | 0 / 0 / 0 |
| Missing stored reference solution | 8,103 |
| Missing source-and-license record | 8,103 |
| Missing at least one of the four language starter codes | 8,085 |
| Fewer than five distinct hidden inputs | 7,951 |
| Example-only test suites | 7,932 |
| Vague output format | 7,932 |
| Encoded example inputs | 1,596 |
| Repeated test inputs | 100 |
| Missing constraints / missing examples | 19 / 18 |
| One-sided boolean suites | 16 |
| Same-tenant normalized-title duplicate groups | 0 |
| Same-tenant identical-contract candidate groups | 1 (18 records) |
| Cross-tenant identical-contract groups | 2,021 (8,084 records) |

Flags overlap. Missing starters means at least one supported language is absent, not that all languages are absent. Missing references in the question collection does not establish that no repair script contains a reference. Contract hashes compare normalized statements, input/output specifications and constraints; they do not prove equivalent behavior. Cross-tenant replication must not be merged across institution boundaries.

The audit produced 932 subtopic/objective coverage rows (233 × 4). All lack reviewed classification coverage. This means **no verified classification coverage**, not proof that all concepts are absent from the bank. No correct/incorrect difficulty counts, valid-question counts or confirmed semantic duplicate counts can be asserted yet.

Each institution has an entry for all 386 requirements:

| Match result | Per institution | Total entries |
|---|---:|---:|
| Exact title candidate; validation required | 117 | 468 |
| Authored alternative-title candidate; review required | 7 | 28 |
| Possible title/description equivalent; review required | 84 | 336 |
| No candidate found by these searches | 178 | 712 |
| Total | 386 | 1,544 |

No-candidate results are preliminary search gaps, not authorization to generate duplicates. Manual comparison of full behavior, constraints, examples and test cases is required. MCQs are counted separately; this is an embedded assessment inventory, not a newly created reusable MCQ bank.

## Files and interfaces

Created:

- `server/src/shared/config/learning/taxonomy.v1.json`
- `server/src/shared/config/learning/requirements.v1.json`
- `server/src/shared/policies/learningTaxonomy.js`
- `server/src/platform/services/questionClassification.service.js`
- `server/src/platform/middleware/classificationWriteGuard.js`
- `server/src/scripts/question-manager/core/learningInventory.js`
- `server/src/scripts/question-manager/inventory.js`
- `client/src/admin/features/questions/components/QuestionClassificationEditor.jsx`
- `server/tests/learning-taxonomy.test.js`
- `server/tests/learning-inventory.test.js`
- `server/tests/question-classification.integration.test.js`
- This report.

Modified for this phase: `server/src/models/Question.js`, `server/src/shared/policies/questionPolicy.js`, `server/src/platform/routes/platformQuestion.routes.js`, teacher question service and validators, existing `questionAudit.js`, `server/package.json`, `PlatformQuestionsPage.jsx`, the existing teacher `QuestionFormPage.jsx`, and `.gitignore`. Earlier phase changes remain in the working tree; this list does not claim ownership of all existing uncommitted changes.

New authenticated platform APIs:

- `GET /api/v1/platform/questions/taxonomy`: frozen versioned taxonomy.
- `PATCH /api/v1/platform/questions/:id/classification`: `{ expectedVersion, learning }`; returns only question ID, resulting version and learning metadata.
- Existing question list accepts validated `level`, `topic`, `subtopic`, `pool`, `reviewStatus` and `missingMetadata` filters. Normal create/edit routes reject a `learning` payload.

The admin editor provides classification fields, review acknowledgement, error/retry feedback and duplicate-submit disabling. Existing question content saves retain their behavior. Save content first, reopen/reload classification, then review metadata. Filters provide empty/loading/error states using the existing page style. Browser keyboard, screen-reader and responsive visual journeys have not been independently exercised.

## Tests executed and results

Tests used installed Node **24.16.0**. An initial run through the system `node` failed in an existing HTTP test because its fetch implementation lacked `Promise.withResolvers`, and its test runner reported a deserialization error. Re-running with the explicit Node 24 executable passed; no failing test was removed or weakened.

| Executed check | Result |
|---|---|
| Combined taxonomy, inventory, Practice, assessment and bookmark regression run | 79 passed, 0 failed |
| Final taxonomy/inventory/CSRF guard plus client assessment-section tests | 14 passed, 0 failed |
| Local MongoDB/Redis classification, Practice disclosure and assessment integration run | 22 passed, 0 failed, 0 skipped (includes nested tests) |
| Client production build | Passed |
| Client lint | Exit 0; repository warnings remain |
| `git diff --check` | Passed |
| Configured database inventory CLI | Passed, read-only; artifact created |

The test runs overlap and their counts must not be summed as unique test coverage. Database tests create disposable databases on local MongoDB port 27018 and drop only those test databases. Redis uses the existing isolated test instance on port 6380. Submitted programs are not executed in these integration fixtures.

Measured file coverage from Node test coverage:

| New business logic | Lines | Branches |
|---|---:|---:|
| Learning taxonomy validation | 100% | 96.85% |
| Learning inventory | 100% | 78.89% |
| Transactional classification service | 100% | 90.63% |

These are file-level figures from the corresponding runs, not application-wide coverage or a claim that all new branches exceed 85%. Inventory fallback branches, full HTTP/browser journeys and operational failures need additional coverage before release. No load benchmark or production scalability measurement was performed.

Automated cases cover unknown/cyclic prerequisites, wrong levels, difficulty boundaries, NaN/non-finite inputs, invalid metadata, mass assignment, public/reserved pool conflicts, missing classifications, tenant-separated reports, metadata-only coverage, protected content exclusion, exclusive artifact creation, unauthorized roles/context, forged cookie origins, stale/concurrent writes, audit-failure transaction rollback, cache invalidation, reserved visibility after legacy edits, review invalidation and legacy version handling. Existing Practice/Assessment disclosure and historical-access tests remain passing.

## Migration, rollback and remaining work

No deployed database migration, index change or production write was performed. The additive optional `Question.learning` field requires no immediate backfill. No accounts, submissions, results, badges, solved records or historical progress were changed. Classification transactions require MongoDB transaction support; this was verified on the local replica set, not through a live production write test. No new indexes were added without query measurements.

Before applying classifications to the real bank: retain a verified backup, review per-record candidates, establish source/licensing evidence, rehearse a bounded batch on a representative isolated copy, then use the existing protected publishing workflow after execution validation. Bulk imports, bulk classification writes and automatic publication are intentionally absent from this implementation. The existing 90-day audit retention is not a permanent revision archive or a substitute for backups.

For rollback, hide the optional admin panel and filters first. Preserve additive metadata and question versions. Retain backend reserved/private pool enforcement and prior-phase test-disclosure protections while any classified records exist. Correct metadata through an audited expected-version update or restore from an approved backup after reconciling subsequent edits; do not reset versions, drop questions, clear student history or roll back to a backend that ignores reserved pools. No destructive rollback was executed.

Bugs addressed in this work: concurrent content/classification saves lacked a common version guard; legacy missing-version documents needed compatibility handling; edited questions could retain a stale reviewed classification; legacy assessment-only edits could bypass a reserved pool; the question example editor had an irrelevant disclosure-change branch. These corrections are limited to the affected workflows.

**Remaining phase gates:** content-by-content semantic validation; licensing/provenance verification; actual reference/test-case and supported-language execution; reviewed classifications for the bank; confirmed missing-question inventory. Exact title, tag or similarity evidence does not satisfy these gates. Human/source evidence is required where ownership cannot be established from stored data. The Phase 1 operational/security limitations still apply, including production sandbox verification, durable assessment recovery and broader session security.

Recommended next work is to complete those Phase 2 review gates in manageable topic batches, then proceed to Phase 3 draft repairs/generation and independent execution validation. Student onboarding, level restrictions, curricula, diagnostics, progression, mastery, adaptation, revision and badges remain later phases. No Git commit, push, production deployment or destructive migration was performed.

## Reproduction

From `server/`, use Node 24 and the existing dependencies:

```sh
npm run test:taxonomy
npm run test:practice
npm run test:solve-later
npm run audit:learning -- --output .local/question-audits/new-report.json
```

The audit defaults to the configured database with index creation disabled. For offline inspection use `--input /path/to/restricted-input.json`; for one institution use `--college OBJECT_ID`. Use a new output path for each run. Do not commit raw inputs or reports.

```sh
CLASSIFICATION_TEST_MONGODB_URI=mongodb://127.0.0.1:27018 REDIS_URL=redis://127.0.0.1:6380 npm run test:taxonomy:integration
```

The integration suite intentionally skips its database group when the explicit local test URI is absent. A skipped run is not evidence that persistence works.
