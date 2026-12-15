# BinariKode — implemented work ledger

> **Shared-bank production checkpoint, 2026-12-15:** Additive import of 2,021 masters and 8,082 aliases, online index reconciliation, staged shared-mode activation (`ocdsnk`, `default`, OIST `0105`), and owner-approved cleanup of 6,027 exact duplicate copies are complete. `questions` now totals 2,077; masters and aliases remain 2,021 and 8,082. The 30-day soak was explicitly overridden by the owner, not recorded as completed. Cleanup backups and run records remain restricted under `server/.local/`. The global shared-bank flag and personalized learning remain off. The [runbook](shared-question-bank-production-runbook.md) records restore order; [remaining work](remaing.md) tracks follow-up. Earlier local-only and pre-rollout checkpoints below are historical.

> **Shared-bank local implementation checkpoint, 2026-12-14:** Added `LegacyQuestionAlias` and availability-only override models; explicit global access and tenant origin fields; a flag-gated question resolver and merged catalog; typed references for new submissions/bookmarks; initial global execution, faculty assessment snapshots and global admin/faculty interfaces; retired new-college copy provisioning; and made master-import dry runs avoid target-database audit writes. A two-institution isolated MongoDB test passed for shared access, scoped aliases, bookmarks, version conflicts, frozen assessment snapshots, migration idempotency and zero-copy provisioning. The existing master-pipeline integration test and 33 selected unit/regression tests passed; frontend build and lint passed (lint warnings remain). `ENABLE_SHARED_QUESTION_BANK` remains off. This is partial local implementation, with full acceptance and production migration outstanding. The [architecture report](shared-question-bank-architecture.md) and [remaining-work ledger](remaing.md) track the next steps.

> **OIST preservation clarification:** Added a read-only, paged cleanup-scope preview keyed by exact college code. The local fixture verified that `0105` is classified as mandatory preservation and that its historical submission, bookmark and assessment-snapshot references are reported; test institutions receive the limited optional-practice-history classification. An assessment-mode submission in a test institution is reported as protected; submissions lacking an explicit mode remain unclassified and protected pending verification. Every preview row has `eligibleForDeletion: false`. No production cleanup, deletion or database write was performed. All assessment records and results remain protected for every institution.

> **Read-only production scope checkpoint:** Ran `previewSharedCleanup.js` against the explicitly named `college-coding-platform` database with auto-index/auto-create disabled. Restricted local manifest: `server/.local/question-audits/shared-cleanup-scope-20261214.json` (`0600`). It found **8,082** legacy platform copies across four populated institutions: OIST `0105` **2,020**, test institutions `1234` **2,021**, `default` **2,021**, `ocdsnk` **2,020**. **0 verified aliases**, **0 deletion candidates**, **0 database writes**. OIST has direct references to 33 distinct legacy question IDs from submissions without explicit mode, 1 bookmark ID, and 15 assessment question/snapshot IDs (overlapping); `ocdsnk` has 13 unclassified submission IDs and 11 assessment question/snapshot IDs. Counts are question IDs, not record counts. See the architecture report for the full reference-kind summary and limits. No cleanup was executed.

> **Question-bank checkpoint, 2026-12-14 (1,000-Question Repair Assignment Complete):** Batches `12A–G`, `13A–Q`, `14A–F`, `15A–E`, `16A–G`, and `17A–C` (4-language local execution & mutant rejection verified) brought the original canonical repair total from **449/2,021** to **1,449/2,021** (`+1,000` repaired, `1,810` total prepared specs [`1,750` programming + `60` MCQs], `386/386` named requirements, `0` partial, `0` quarantined, **572** original canonicals remaining). Next pending batch selection starts from the remaining 572 canonicals via `batchTaskRunner.js select`. Earlier question-bank counts below are historical snapshots.

Updated 2026-12-13. This file records **what was actually added, changed or verified in this workspace** for the personalized Practice roadmap. It does not claim that a phase or the full learning system is complete. All changes are local and uncommitted; there has been no Git push, production deployment, destructive migration or existing student-data reset. The [remaining-work ledger](remaing.md) lists the unresolved requirements.

## Existing platform preserved and reused

The repository already provides student accounts, teacher and student roles, a programming question bank, code execution and submissions, programming and MCQ assessments, teacher question management, Express/Mongoose APIs, MongoDB tenancy, Redis cache/rate limiting and a React/Vite frontend. The implementation extends those structures. No existing question IDs, accounts, submissions, solved records, assessment results or badges were deleted. The current live student Practice system remains accessible under its existing policy; no level migration or student learning feature flag was enabled.

## Phase 0 — architecture and question-bank audit

- Inspected frontend/backend structure, question schema, assessment flows, code execution, tenant isolation, authentication, caching, existing routes and tests. Findings and integration plan are in [the master plan](practice-learning-system-plan.md).
- Ran a read-only question inventory against the configured database. It measured **8,103 question records across four institutions** (2,039 / 2,022 / 2,021 / 2,021), 8,085 published and 18 archived. Counts are a snapshot; they must be refreshed after bank changes.
- Recorded structural flags, not semantic verdicts: 7,932 example-only suites and vague output formats, 7,951 records with fewer than five distinct hidden inputs, 1,596 encoded example inputs and 100 repeated-input suites. Flags can overlap. No reference execution or licensing conclusion was inferred from those flags.

## Phase 1 — Practice naming and disclosure security slice

- Added the **Practice** label and `/practice` student route aliases while retaining old question links and existing flows.
- Added explicit `public_sample`, `debugging` and `protected` test-case disclosure. Practice may return the first failing revealable debugging case with input, expected and actual output. Assessment mode hides all hidden inputs, expected outputs, reference solutions and sensitive evaluation details. A prior debugging reveal is recorded on submissions as assisted evidence.
- Added safe public question serialization and backend student question visibility checks for catalog, detail, run and submit paths. Reserved assessment and private teacher pools are denied to Practice even if a legacy assessment-only flag is edited. Historical owned submissions remain accessible under their ownership checks.
- Removed the teacher-side hidden-case reveal option from assessment behavior, kept verdicts and sanitized compiler/runtime feedback, and made production code execution require the configured judge instead of silently using a host-local runner.
- Added focused security/regression tests and local MongoDB/Redis integration tests. The phase report records 56 focused backend tests plus one client mapping test and 14 local integration scenarios passing at that time. This is a security slice, not level-based access rollout. See [Phase 1](practice-phase-1-report.md).

## Phase 2 — taxonomy, classification and inventory tooling

- Added taxonomy v1 with **37 topics, 233 subtopics/objectives and 79 patterns**, official Beginner/Intermediate/Advanced levels and Foundation as a Beginner stage. Added 386 named requirement entries across the supplied curriculum examples. Repeated titles in different contexts remain distinct requirements.
- Extended Question with optional, versioned learning metadata. Legacy records without it remain valid. Added classification validation for placement, prerequisite order, difficulty score, usage/pool consistency and unknown fields.
- Added authenticated platform-admin taxonomy and classification APIs, expected-version updates, transactional audit logging, cache invalidation and editor/list filters. Regular question create/edit validators reject client-supplied learning metadata. Content edits increase version and reset reviewed classification to draft.
- Added a restricted, read-only inventory CLI. The local artifact is `server/.local/question-audits/phase-2-inventory-20261213.json` and is ignored by Git. It contains per-question structural flags, candidate matches, duplicate candidate groups and all 932 institution/subtopic coverage rows without raw protected cases or answer keys.
- The snapshot had **0 reviewed classifications**. Requirement matching per institution found 117 exact-title candidates, 7 alias candidates, 84 possible equivalents and 178 without a candidate. These are review leads, not validated curriculum coverage.
- Taxonomy/inventory unit tests, admin transaction/concurrency tests, Practice/assessment regressions and frontend build passed in the recorded runs. See [Phase 2](practice-phase-2-report.md).

## Phase 3 — prepared repair checks and original drafts

- Added a repeatable read-only verifier for 16 existing prepared repair candidates. **438 prepared cases passed** across five Python and eleven Java references. Their titles each appear four times in the measured bank, but stored copies were not edited or proven equivalent to the prepared specifications.
- Added two original, unpublished Foundation draft artifacts: “Swap Two Signed Integers” and “Classify an Integer by Sign.” Each has a precise stdin/stdout contract, two public examples, ten protected cases, hints, explanations and starter/reference programs for Python, Java, C++ and C.
- Both Foundation drafts validated against the existing question schema. All four starters compiled, **96 reference case executions passed**, and a hardcoded first-sample answer was rejected by each suite. Public serialization exposed only the two sample cases. The drafts remain source artifacts, not inserted or published bank records.
- Redacted protected-case inputs and expected/actual outputs from sandbox-verification errors. See [Phase 3 progress](practice-phase-3-progress.md).

## Phase 4 — curriculum draft templates

- Added four versioned **draft** master templates: Foundation, Beginner, Intermediate and Advanced. Together they contain all 37 ordered topics and 233 objective IDs.
- Added a pure readiness check for blueprint version, topic placement, objective IDs, order, prerequisites and candidate practice/assessment coverage. It reports missing pools and never activates a template based solely on matching metadata. Focused tests passed. No student roadmap or assignment is created. See [Phase 4 progress](practice-phase-4-progress.md).

## Phase 5 — dormant onboarding state

- Added tenant-scoped `StudentLearningState` with a unique institution/student key. Pending first-login initialization is idempotent, preserves later placement and does not infer badges or levels from historical counts.
- Added strict server-side validation of selected Beginner/Intermediate/Advanced/unsure level, supported language, experience, study minutes and IANA timezone. Expected state versions reject concurrent device overwrites. No client field can directly set mastery, badge, current level or bank unlock through this service.
- Local MongoDB integration tests covered concurrent initialization, invalid inputs, tenant isolation and placement preservation: **3 passed**. No student API route or onboarding screen was enabled. See [Phase 5 progress](practice-phase-5-progress.md).

## Phase 6 — dormant evidence rules

- Added deterministic evidence configuration v1 and pure scoring. Technical/incomplete results yield no score; incorrect results cannot establish mastery. Missing components are normalized. Debugging exposure, hints and solution viewing mark work assisted; unseen independent assessment is required for mastery evidence.
- Added a provisional mastery estimate requiring three independent distinct questions and a passed assessment for `mastered`. These rules are not yet connected to a durable submission-processing pipeline. Focused tests passed. See [Phase 6 progress](practice-phase-6-progress.md).

## Phase 7 — dormant revision rules

- Added configurable 1, 3, 7, 15 and 30 day interval rules and a tenant-scoped `RevisionSchedule` schema with a unique student/objective/pattern key. Strong verified performance advances a stage; weak performance returns to the first stage. Focused tests passed.
- No real revision was scheduled and no daily planner was enabled. See [Phase 7 progress](practice-phase-7-progress.md).

## Phase 8 — read-only release status

- Added `learning-readiness.js`, a read-only gate report that prints aggregate blockers without question content. Its two focused tests passed. Against the measured bank snapshot it reports **blocked**: 8,103 missing reviewed classifications, 8,103 missing reviewed source/license records, 932 metadata coverage gaps, four draft curricula and unfinished execution, learning journeys, dashboard/recovery and production checks.
- No deployment authorization, dashboard UI or student rollout was implemented. See [Phase 8 progress](practice-phase-8-progress.md).

## Additional source and licensing review controls

- Extended Question with optional `provenance` fields: source category, license/permission basis, evidence reference, review status, reviewer and review time. Legacy questions remain valid without these fields.
- Added an authenticated platform-admin `PATCH /api/v1/platform/questions/:id/provenance` route and admin editor controls. The service rejects unknown or malformed fields, forbids “reviewed” with unknown source/license, checks the expected question version, and commits the update with an audit entry in one transaction. Content edits reset a review to pending. Ordinary question routes reject provenance mass assignment. Public question DTOs exclude provenance.
- Updated the inventory so reviewed source coverage requires source, non-unknown license, evidence reference, reviewer and review timestamp. This code does **not** mean the historical bank is reviewed; no provenance backfill or real review was performed.
- Local MongoDB tests passed for authorization, validation, version conflict, audit entry, review reset and public DTO exclusion. The frontend production build passed after adding the editor. An initial draft-schema regression exposed missing draft provenance fields; those source artifacts were corrected and the draft/inventory tests passed **5/5**. No source review was written to the configured bank.

## Master question identity, validation gate, import pipeline, sync & learning engine (Milestone 1 + Phase 5–7 persistence)

- **Canonical master identity & hashing (`server/src/shared/policies/masterQuestionIdentity.js`, `Question.js`, `MasterQuestion.js`)**:
  - Added canonical `MasterQuestion` model (`masterQuestionId` immutable key, `kind: 'programming' | 'mcq'`, `version`, normalized `contentHash`, `testSuiteHash`, `comparatorConfig`, `supportedLanguages`, `referenceSolutions`, `publicationState`) and optional `master` / `supportedLanguages` / `comparatorConfig` sub-fields + sparse index on `Question`.
  - Refreshed the read-only inventory against the configured database into git-ignored `server/.local/question-audits/phase-3-inventory-20261213.json`: **8,103 institution records** (`2,039 / 2,022 / 2,021 / 2,021`), **2,021 inferred unique master programming problems** (plus **2** embedded MCQs), **21** teacher-created questions, **8,082** institution copies missing `masterQuestionId`, **8,085** published / **18** archived.
  - Updated `teacherQuestion.service.js` and `question.validator.js` so regular teacher/admin edits reject client-supplied `master` injection, mark modified master copies as `locally_modified`, recompute hashes, and expire incompatible `QuestionValidationRecord` entries.
- **Persistent execution validation & centralized publication gate (`QuestionValidationRecord.js`, `questionValidation.service.js`, `questionPublicationPolicy.js`, `validationPipeline.js`, `curriculumReadiness.js`)**:
  - Added `QuestionValidationRecord` with safe public summaries (`toSafeSummary()` redacting protected test inputs/outputs/stderr) separating `local_sandbox` vs `judge0` validation, starter compilation checks, wrong-solution mutant rejection, and hash-based invalidation.
  - Added `evaluatePublicationEligibility` enforcing complete classification, reviewed provenance, spec quality, test distribution, starter code, and matching-hash execution validation (and `judge0` + independent verification for `reserved_assessment`). Wired into `curriculumReadiness.js` and `GET /api/v1/platform/questions/:id/validation`.
- **Safe, idempotent, resumable import/repair pipeline (`QuestionVersionSnapshot.js`, `QuestionImportRun.js`, `masterImportPipeline.js`, `processPilotBatch.js`)**:
  - Supports `--dry-run` preview, bounded-concurrency batching, slug/semantic-duplicate conflict checks, historical `QuestionVersionSnapshot` archival, checkpointed resume, `0o600` backup/manifest export, and rollback (`rollbackImportRun`).
  - Verified all **18** pilot artifacts (`2` Foundation drafts across 4 languages + `16` prepared repair specs across Python/Java) through local sandbox execution (`24` passing `QuestionValidationRecord` entries), idempotent re-runs, version updates, validation expiration, and rollback against an isolated MongoDB replica set (`tests/master-pipeline.test.js` & `tests/master-pipeline.integration.test.js`).
- **Multi-institution synchronization & automatic onboarding provisioning (`InstitutionSyncRun.js`, `institutionSync.service.js`, `College.js`, `platformCollege.service.js`)**:
  - Added `syncInstitutions` (dry-run & apply) preserving `locally_modified` institution overrides, private teacher questions (`createdBy`), archived status, and `QuestionVersionSnapshot` backups while keeping `reserved_assessment` isolated (`isAssessmentOnly: true`).
  - Added `provisionCollegeQuestions` hooked into `platformCollege.service.createCollege()` and exposed platform endpoints (`POST /api/v1/platform/questions/sync-institutions`, `POST /api/v1/platform/colleges/:id/provision-questions`) behind `classificationWriteGuard`. Verified end-to-end in `tests/institution-sync.integration.test.js`.
- **Learning roadmap, evidence, revision & daily plan APIs (`StudentRoadmap.js`, `StudentSkillProfile.js`, `DailyPracticePlan.js`, `learningPipeline.service.js`, `learning.routes.js`)**:
  - Connected `generatePersonalizedSheet`, idempotent `processVerifiedSubmissionEvidence`, timezone-aware `generateOrGetDailyPlan`, and atomic `promoteStudentOnAssessmentPass` under `/api/v1/student/learning/*` (flag-guarded with `ENABLE_PERSONALIZED_LEARNING` default disabled; non-blocking capture wired on `submission.service.js`). Verified end-to-end in `tests/learning-journey.integration.test.js`.

- **Master bank batch processing, legacy classification, Foundation completion & Beginner/Intermediate/Advanced expansion (`server/src/scripts/question-manager/batches/*`, `legacyBankAnalyzer.js`)**:
  - Reconciled the `8,103`-record snapshot (`phase-3-inventory-20261213.json`): **8,082 non-teacher bank copies** mapped to **2,021 inferred unique canonical master problems** plus **21 `teacher_private` records**, exported read-only to `server/.local/question-audits/legacy-canonical-2021.json` and partitioned into **81 persistent 25-question batches** (`server/.local/question-audits/master-batches-manifest.json`, git-ignored).
  - Classified all **2,021** canonical legacy problems against `taxonomy.v1.json` via `legacyBankAnalyzer.js` (`0` taxonomy errors: `781` Beginner, `603` Intermediate, `637` Advanced), resolved both previously quarantined image-dependent problems (`Alphabet Board Path`, `Knight Dialer`) via explicit text-based board/keypad specifications (`quarantinedCount: 0`), and mapped **386 named requirements** (`requirements-coverage-v1.json`: **274** covered by 4-language locally validated specs, **0** legacy-matched remaining [all legacy matches repaired], **112** still missing).
  - Expanded the authored/repaired master bank (`getAllAuthoredMasterItems()`) to **474 unique master specs** (**414** 4-language programming problems with **6,472** test cases [`791` `public_sample`, `1,067` `debugging`, `4,614` `protected`] + **60** MCQs; `229` `master_curated` legacy repairs + `245` `master_generated`; `400` `public_practice` coding + `14` `reserved_assessment` coding + `60` `reserved_assessment` MCQs = `74` reserved):
    - **Foundation (`80` coding + `12` MCQs)**: `foundationCoreBatch.v1.js` (22), `foundationExpansionA.v1.js` (29), `foundationExpansionB.v1.js` (29) — `37/37` Foundation subtopics (`160` public, `116` debugging, `684` protected cases).
    - **Beginner (`200` coding = `167` standalone + `32` curated + `1` unquarantined [`194` `public_practice` + `6` `reserved_assessment`] + `26` MCQs)**: `beginnerCoreBatch.v1.js` (12), `beginnerCoreBatch2.v1.js` (25), `beginnerCoreBatch3.v1.js` (25), `beginnerCoreBatch4.v1.js` (25), `beginnerCoreBatch5.v1.js` (25), `beginnerLegacyRepairBatch6.v1.js` (25), `beginnerLegacyRepairBatch7.v1.js` (30 legacy repairs) (`384` public, `556` debugging, `2,443` protected cases).
    - **Intermediate (`79` coding = `75` standalone + `4` curated + `14` MCQs)**: `intermediateCoreBatch1.v1.js` (25), `intermediateCoreBatch2.v1.js` (25), `intermediateLegacyRepairBatch3.v1.js` (25) (`158` public, `233` debugging, `835` protected cases).
    - **Advanced (`55` coding = `51` standalone + `3` curated + `1` unquarantined + `8` MCQs)**: `advancedCoreBatch1.v1.js` (25), `advancedLegacyRepairBatch2.v1.js` (26 — resolving all 26 remaining Advanced legacy-matched requirements) + `Knight Dialer` (`109` public, `162` debugging, `619` protected cases).
    - **Quarantine Resolution (`2`)**: `quarantineResolutionBatch.v1.js` (`Alphabet Board Path`, `Knight Dialer`).
    - **Curated/Repaired (`39`)**: `curatedMasterBatch.v1.js` (32 Beginner, 4 Intermediate, 3 Advanced) + `curated4LangUpgrade.v1.js` upgraded to full 4-language (`java`, `cpp`, `c`, `python`) starter/reference solutions and expanded suites.
    - **MCQs (`60`)**: `diagnosticMcqs.v1.js` (20) + `mcqBankExpansion.v1.js` (40 across Foundation 6, Beginner 14, Intermediate 12, Advanced 8).
  - **Verified locally (isolated `mongodb://127.0.0.1:27019` + local Redis)**:
    - `tests/adv2-and-beg7-validation.integration.test.js`: **1/1 passed** (**56** new legacy-repaired specs = **224/224** 4-language validations + problem-specific `extraWrongSolutions` mutant rejection, `0` failures).
    - `tests/batch6-and-int3-quarantine.integration.test.js`: **1/1 passed** (**52** new legacy-repaired & unquarantined specs = **208/208** 4-language validations + problem-specific `extraWrongSolutions` mutant rejection, `0` failures).
    - `tests/new-batches-4lang-validation.integration.test.js`: **1/1 passed** (**175** new/repaired specs = **700/700** 4-language local execution validations + **40** MCQs imported, `0` failures).
    - `tests/master-batches.integration.test.js`: **2/2 passed** on isolated DB run (**366/366** taxonomy + **320/320** Foundation runs), and updated to **474/474** taxonomy check (`passed`, `0` failures).
    - `tests/beginner-and-curated-validation.integration.test.js`: passed (**12** Beginner + **39** Curated = **204/204** 4-language validations, `0` failures).
    - 8 learning/question unit suites + `master-batches` taxonomy check: **30/30 passed**, `0` failures (`1` DB-backed subtest skipped when `MASTER_BATCHES_TEST_MONGODB_URI` omitted).
- **Full student journey E2E, roadmap bugfix, security/concurrency/rollback tests & live HTTP staging run**:
  - Fixed a real roadmap-regeneration bug in `learningPipeline.service.js` (`generatePersonalizedSheet`) where calling sheet regeneration after diagnostic onboarding dropped existing `'pending'` core assignments via stale `existingByQuestion` / `existingByMaster` guards.
  - Verified complete E2E journey (`tests/foundation-to-advanced-journey.integration.test.js`) covering existing-student onboarding parity, historical submission preservation, above-level teacher assessment exception, Beginner diagnostic fail -> Foundation placement (no completion badges), Foundation sheet & daily plan generation, verified submission evidence -> `RevisionSchedule`, Foundation completion fail -> remediation without demotion, unseen comparable retake pass -> `'foundation'` badge & Beginner promotion, and `'advanced'` unlock while `reserved_assessment` & `private_teacher` stay hidden.
  - Verified cross-tenant/cache isolation, active-attempt hidden-case & MCQ answer stripping, optimistic-lock onboarding races, duplicate-event idempotency, concurrent daily-plan creation, distributed assessment finalize lock, Redis cache-miss fallback, and version snapshot rollback (`tests/learning-security-recovery.integration.test.js`).
  - Executed a live HTTP E2E flow against an isolated staging server (`tests/e2e-browser-staging.js` on port `5055` + Vite frontend on `http://localhost:5174`, isolated local MongoDB replica set + Redis): `POST /auth/login` -> `GET /student/learning/state` -> `POST /student/learning/onboarding` -> `POST /student/learning/assessments/start` (secret fields stripped) -> `PATCH .../autosave` -> `POST .../submit` (Foundation placement) -> `GET /student/learning/state` & `/daily-plan` -> `POST /student/questions/:id/submissions` (`accepted`, `12/12` passed, automatically completing roadmap/daily-plan tasks and updating skill profiles). Interactive Chrome DevTools driving did not run because Chrome remote debugging was not active (`DevToolsActivePort` missing).
- **Learning assessments & curriculum activation (`LearningAssessmentAttempt.js`, `learningAssessment.service.js`, `PublishedCurriculum.js`, `curriculumPublication.service.js`)**:
  - Implemented `diagnostic` (`beginner`, `intermediate`, `advanced`, `unsure`), `foundation_completion`, `topic_mastery`, `level_promotion`, and `remedial` assessments under `/api/v1/student/learning/assessments/*`: single active attempt enforcement, server-authoritative timers (`expiresAt`), autosave & disconnect resume, strict protected-case/answer confidentiality, unseen retake selection, `beginner` fail -> Foundation placement (never awarding completion badges), atomic promotion + badge award, and non-demotion remedial escalation (`tests/learning-assessments.integration.test.js`).
  - Added immutable `PublishedCurriculum` model and `publishCurriculumVersion` gated on `assessCurriculumReadiness` + `evaluatePublicationEligibility`.
- **Student learning frontend (`client/src/student/features/learning/`, `learningService.js`, `studentRoutes.jsx`, `Sidebar.jsx`)**:
  - Added `LearningDashboardPage` (`/student/learning`) and `LearningAssessmentPage` (`/student/learning/assessment`) connected to `/api/v1/student/learning/*` (onboarding wizard, level/stage/badges cards, Today's Practice Plan, Personalized DSA Sheet, Skill Mastery Diagnostics, Due Revisions, and timed MCQ+coding exam UI). Feature flag `ENABLE_PERSONALIZED_LEARNING` remains disabled for production Practice. Client `vite build` (`1.64s`) and `oxlint` (`0` errors) pass.

## Validation boundaries and current status

The recorded test totals are from separate focused unit/integration suites and must not be summed as distinct master-bank completion percentages. Tests ran locally against isolated Docker MongoDB (`127.0.0.1:27019`) and local Redis without touching production Atlas data. Latest incremental batches validated via `batchTaskRunner.js validate-batch` against `mongodb://127.0.0.1:27019`:
- `intermediateLegacyRepairBatch4` (`25` specs, `100/100` 4-lang runs, `0` issues)
- `intermediateMissingReqBatch5` (`25` specs, `100/100` 4-lang runs, `0` issues)
- `advancedMissingReqBatch3` (`25` specs, `100/100` 4-lang runs, `0` issues)
- `intermediateMissingReqBatch6A` (`9` specs, `36/36` 4-lang runs, `0` issues)
- `intermediateMissingReqBatch6B` (`8` specs, `32/32` 4-lang runs, `0` issues)
- `intermediateMissingReqBatch6C` (`8` specs, `32/32` 4-lang runs, `0` issues)
- `intermediateMissingReqBatch7A` (`9` specs, `36/36` 4-lang runs, `0` issues)
- `intermediateMissingReqBatch7B` (`9` specs, `36/36` 4-lang runs, `0` issues)
- `advancedMissingReqBatch4A` (`9` specs, `36/36` 4-lang runs, `0` issues)
- `advancedMissingReqBatch4B` (`9` specs, `36/36` 4-lang runs, `0` issues)
- `intermediateLegacyRepairBatch8A` (`17` canonical legacy repairs, `68/68` 4-lang runs, `0` issues)
- `intermediateLegacyRepairBatch8B` (`17` canonical legacy repairs, `68/68` 4-lang runs, `0` issues)
- `intermediateLegacyRepairBatch8C` (`16` canonical legacy repairs, `64/64` 4-lang runs, `0` issues)
- `intermediateLegacyRepairBatch9A` (`17` canonical legacy repairs, `68/68` 4-lang runs, `0` issues)
- `intermediateLegacyRepairBatch9B` (`17` canonical legacy repairs, `68/68` 4-lang runs, `0` issues)
- `intermediateLegacyRepairBatch9C` (`16` canonical legacy repairs, `64/64` 4-lang runs, `0` issues)
- `intermediateLegacyRepairBatch10A` (`1` canonical legacy repair, `4/4` 4-lang runs, `0` issues)
- `intermediateLegacyRepairBatch10B` (`18` canonical legacy repairs, `72/72` 4-lang runs, `0` issues)
- `intermediateLegacyRepairBatch10C` (`20` canonical legacy repairs, `80/80` 4-lang runs, `0` issues)
- `legacyRepairBatch10D` (`9` canonical legacy repairs, `36/36` 4-lang runs, `0` issues)
- `advancedLegacyRepairBatch10E` (`12` canonical legacy repairs, `48/48` 4-lang runs, `0` issues)
- `advancedLegacyRepairBatch11A` (`20` canonical legacy repairs, `80/80` 4-lang runs, `0` issues)
- `advancedLegacyRepairBatch11B` (`20` canonical legacy repairs, `80/80` 4-lang runs, `0` issues)
- `tests/master-batches.integration.test.js`: **2/2 passed** on isolated DB (`810/810` taxonomy v1 check + `810` import + `320/320` Foundation 4-language validations, `0` failures, `0` skipped).

Remaining content work (`1,572` pending canonical master problems from the `2,021` legacy bank backlog [`449` 4-lang completed, `0` quarantined]; **386/386 named requirements completed**; Intermediate public core target **305/300** completed; remaining Advanced public core target: `160/300` [`140` left]; adaptive/remedial/revision/reserved-assessment MCQs & coding pools; formal curriculum publication once pools are complete), Judge0 execution across all master records (`environment: 'judge0'`), genuine human provenance sign-off (`provenance.reviewStatus = 'reviewed'`), interactive Chrome DevTools walkthrough (`DevToolsActivePort`), load testing, and production cohort backfill/sync remain outstanding.

Current rollout status: **blocked**. Core infrastructure, learning assessment engine, student React dashboard/assessment UIs, **810 authored/repaired 4-language & MCQ master specs** (`750` 4-language programming [`734` `public_practice`, `16` `reserved_assessment`] + `60` `reserved_assessment` MCQs, `11,292` test cases, **386/386 named requirements covered**), and isolated HTTP/integration security & recovery suites pass locally while existing production Practice remains un-gated. See [remaining work](remaing.md) for the exact remaining items.

## Continuation checkpoint — 2026-12-13 (partial assignment — SUPERSEDED by 449-question checkpoint)

> **Superseded**: Replaced by the **449/2,021** repaired canonical checkpoint (`810` total specs, `11,292` test cases, `386/386` requirements) and **Stage 1 Production Data Pilot (2026-12-14)**: `5` canonicals (`20` documents across 4 main institutions) updated via allowlisted `$set` + `$inc: { version: 1 }` in `college-coding-platform`, backed up at `server/.local/question-audits/backups/stage1-pilot-backup-20261214.json`; `1,706` eligible records remain (`1,726` total eligible minus `20` pilot).

This historical checkpoint was recorded before Batches 10B–11B completed. Completed **1 of the assigned 100** original repairs; **99 remain in this assignment**. No new questions generated.

- Registered `intermediateLegacyRepairBatch10A.v1.js`: `mq_count-the-hidden-sequences`, preserving the canonical slug and original constraints. 36 cases (2 public, 3 debugging, 31 protected), with exhaustive initial-value enumeration for 32 small cases and four mathematically derived maximum-size cases.
- Local validation: **4/4 languages passed**, starters compiled, and inclusive-endpoint mutants rejected in all four languages. Durable matching-hash records: `server/.local/question-audits/intermediateLegacyRepairBatch10A-validation.json`. Final run used MongoDB `127.0.0.1:27019`, Redis `127.0.0.1:6380`, and an explicit local executor. No Judge0 validation or production operation performed.
- Refreshed manifest: **350 repaired / 1,671 pending** of 2,021 originals; **711 specs = 651 programming + 60 MCQs**; **9,107 cases** (+36); pre-existing generated specifications remain 346, with **zero generated this assignment**.
- Public core: Foundation **63/80**, Beginner **193/200**, Intermediate **265/300**, Advanced **102/300**. Named requirements **386/386**. Adaptive **227**, remedial **27**, revision **221**.
- Batch runner now forces local execution and exports validation records before temporary database cleanup. The first successful run loaded Redis before its override; the corrected run confirmed isolated port 6380.
- No selected question remains failed or blocked; the other 99 repairs are unprocessed, not validated. Provenance remains pending and personalized learning disabled.
- Exact continuation: keep the validated one-item Batch10A intact; create Batch10B from `batchTaskRunner.js select --level intermediate --limit 25` (next slug `count-the-number-of-houses-at-a-certain-distance-i`). Review classifications, fill **35 actual Intermediate core slots**, then process eligible Advanced originals until **99 additional repairs** have passed. Do not count reclassified items as Intermediate.

## Production Question Data Migration — 2026-12-14 (Completed for 441 Eligible Canonicals)

Executed a strictly data-only production migration of the repaired canonical original questions into `college-coding-platform` (`HEAD` `8bba149`, zero application code deployed or pushed, personalized learning still disabled):

- **Reconciled scope (`server/.local/question-audits/prod-migration-reconciled-20261214.json`)**:
  - Repaired canonical originals: **449** (`432` fully migrated, `9` partially migrated, `8` stdout-limited excluded).
  - Total unique production documents matched across 4 main institutions: **1,817** (`6` unseeded slots out of `1,796` theoretical).
  - **Total eligible documents migrated**: **1,732** (`20` Stage 1 Pilot + `1,712` across Batches 2–7: `78 + 197 + 391 + 394 + 388 + 264`), **0** remaining eligible.
  - **Excluded documents (`85`)**: `32` stdout-limited (`8` canonicals capped at `256 KB` local limit), `2` teacher-created (`createdBy != null`), `51` unresolved ambiguous duplicates (`0` archived, `0` institution overrides, `0` active assessment conflicts).
- **Safeguards, backups & verification**:
  - Optimistic-locked allowlisted `$set` (`description`, `inputFormat`, `outputFormat`, `constraints` normalized to `[String]`, `examples`, `starterCode`, `testCases` with `isHidden: disclosure !== 'public_sample'`, `timeLimitMs`, `memoryLimitKb`) + `$inc: { version: 1 }`. Zero undeployed or confidential fields (`referenceSolutions`, `learning`, `provenance`, `master`, `disclosure`) written.
  - Restricted (`0600`) pre-update backups saved under `server/.local/question-audits/backups/` (`stage1-pilot-backup-20261214.json` and `stage-batch-2..7-backup-20261214.json`) + persistent manifest `server/.local/question-audits/prod-migration-manifest-20261214.json`.
  - Live production API (`https://binarikodebackend.up.railway.app/api/v1`) verified for Stage 1 Pilot (`two-sum`, `palindrome-number`, `valid-parentheses`, `binary-search`, `contains-duplicate`, plus `/run` accepted & wrong_answer) and newly migrated samples (`3sum`, `coin-change`, `merge-intervals`, `longest-increasing-subsequence`), confirming `HTTP 200`, updated `version`, `4` language starters, `2` public samples, `0` hidden cases, and `0` reference solutions.
  - Historical production counts preserved unchanged: `totalQuestions: 8,104`, `teacherQuestions: 22`, `archivedQuestions: 18`, `totalAssessments: 20` (`20` with `questionSnapshots`), `totalSubmissions: 959`.

## Second Production Question Data Migration — 2026-12-14 (Completed for 3,996 Eligible Documents)

Executed a strictly data-only second production migration into `college-coding-platform` for the **1,000** newly repaired original canonical questions (`1,449/2,021` cumulative locally validated; `0` application code deployed or pushed, personalized learning still disabled):

- **Aggregate Pre-Migration Verification**:
  - `MASTER_BATCHES_TEST_MONGODB_URI=mongodb://127.0.0.1:27019 REDIS_URL=redis://127.0.0.1:6380 node --test tests/master-batches.integration.test.js`: **2/2 passed, 0 skipped** (`1,810` taxonomy v1 checks + idempotent import + `320/320` Foundation 4-language validations).
  - Verified `1,000/1,000` newly repaired canonicals have 4-language `locally_execution_validated` evidence in `server/.local/question-audits/*-validation.json`, `0` non-`trimmed_exact` comparators, `0` non-`public_practice` items, and `0` stdout-limited (`>200 KB`) items.
- **Reconciled Scope (`server/.local/question-audits/prod-migration-2-reconciled-20261214.json`)**:
  - New canonicals selected: **1,000** (`996` fully migrated across all 4 main institutions + `4` partially migrated [`3/4` copies each]).
  - Total theoretical & matched unique production documents: **4,000** (`0` missing slots, `0` already migrated, `0` teacher-created, `0` archived, `0` institution overrides, `0` ambiguous, `0` incompatible).
  - **Eligible documents migrated**: **3,996/3,996** across 12 controlled batches (`pilot-5`: `20`, `batch-2-25`: `100`, `batch-3-100`..`batch-11-100`: `400` each, `batch-12-70`: `276`), **0** remaining eligible.
  - **Excluded documents (`4`)**: `4` active-assessment conflicts (`richest-customer-wealth-o`, `sort-array-by-moving-items-to-empty-space-oist`, `trapping-rain-water-ii-o`, `validate-stack-sequences-oist`).
- **Cumulative Production Totals (Migration 1 + Migration 2)**:
  - **5,728** production question documents updated (`1,732` + `3,996`), **1,428** fully migrated canonicals (`432` + `996`), **13** partially migrated canonicals (`9` + `4`), **8** stdout-limited canonicals excluded (`32` docs from Migration 1), **0** remaining eligible documents.
- **Safeguards, Backups & Live Verification**:
  - Optimistic-locked allowlisted `$set` (`description`, `inputFormat`, `outputFormat`, `constraints` normalized to `[String]`, `examples`, `starterCode`, `testCases` with `isHidden: disclosure !== 'public_sample'`, `timeLimitMs`, `memoryLimitKb`) + `$inc: { version: 1, __v: 1 }`.
  - Pre-update backups saved under `server/.local/question-audits/backups/migration2-*-backup-20261214.json` + persistent manifest `server/.local/question-audits/prod-migration-2-manifest-20261214.json`.
  - Live production API (`https://binarikodebackend.up.railway.app/api/v1`, college `o`, test account `binarikode1@gmail.com`) verified for Beginner (`confusing-number-ii-o`, plus `/run` `accepted` `2/2` and `wrong_answer` `0/2`), Intermediate (`find-a-good-subset-of-the-matrix-o`), and Advanced (`airplane-seat-assignment-probability-o`): `HTTP 200`, `version: 2`, array `constraints`, `4` language starters, `2` public samples, `0` hidden cases leaked, `0` reference solutions leaked.
  - Production DB counts preserved: `questions: 8,104`, `submissions: 960`, `users: 217`.

## Shared global question bank — production migration (2026-12-14/15)
- Reconciled 8,082 platform copies into **2,021** canonical questions (all high confidence, 0 ambiguous; 34 older-version copies retained as divergent/assessment_pinned identity aliases; 0 copies eligible for deletion).
- **Executed the additive production migration** into `college-coding-platform`: 2,021 masters + 8,082 aliases + their indexes; runner gates 21/21; pre-migration backup (checksummed, 0600) taken first. 0 existing documents modified or deleted; 8,104 questions, 960 submissions, 217 users, 7 colleges, 20 assessments retained.
- **Independent verification 11/11** (recomputed content/test hashes, alias↔manifest cross-check, backup id presence, live legacy digest, OIST 0105: 835 submissions / 1 bookmark / 34 legacy questions intact).
- Built/ran: canonical reconciliation, master import, rehearsal snapshot/restore, rollback, production runner, read-only verifier; rehearsed interrupt/resume, idempotent rerun, backup restore and rollback on a production clone; OIST dependency verification (134 students, 523 references resolved).
- Hardening/fixes: Redis/BullMQ leaks on import (lazy `judgeQueue`, lazy cache), runner exit hang (Redis quit), count-as-zero bug, `legacy_grandfathered` publication state, alias compatibility split, per-college `questionBankMode`, learning-evidence hook for global submissions, mode-suffixed cache keys, E11000-tolerant writers, global-mutation route guard, independent-learner scaffolding (HTTP closed).
- Tests added: independent-learner (2), global-mutation-http (5), assessment-version-pinning (5), shared-bank-rollback (6), redis-isolation (6), concurrency (4), cli-clean-exit (9), learning-shared-bank (1). Final local sweep: 222 pass / 4 fail / 9 skip (failures are stale or environmental, see acceptance report). Client build OK.
- Docs: architecture, acceptance (40-item matrix), production runbook updated/created.
- Flags `ENABLE_SHARED_QUESTION_BANK` / `ENABLE_PERSONALIZED_LEARNING` remain off; nothing deployed or pushed.

## Second pass 2026-12-15
- All previously failing tests fixed; sweep: 0 failures. New: `sharedBankIndexes.js`, `sharedBankDuplicateCleanup.js` (+ integration tests, clone rehearsals: 6,028 eligible copies deleted/restored in seconds, `questions` digest identical to original production), `.gitignore` covers `server/.local/`, read-only verifier now disables mongoose autoIndex/autoCreate, `referencedLegacyIds` exported from `sharedBankCleanupScope.js`. Nothing applied to production.

## Student UI & Learning Path pass (2026-12-15)
- **Navigation**: sidebar is now Dashboard / Practice / Assessments / My Submissions / Solve Later. Practice has tabs Learning Path (default; falls back to All Problems when the feature is disabled) / Faculty Questions / All Problems (`?tab=`). `/student/learning` redirects to `/student/practice?tab=learning` (query preserved).
- **Dashboard**: new `GET /student/dashboard/insights` (student-only, own data, cached per college+student+bank-mode under `cache:student:dash:` so existing invalidation applies): 17-week activity heatmap, language performance, real assessment performance/upcoming (reuses `listStudentAssessments`, respects result visibility), compact learning summary (level, progress, badges, plan bar, topic mastery with "Not assessed"), personalized recommendations only from real evidence. UI: `DashboardInsights.jsx`, inline-SVG `LevelBadge.jsx` (bronze/silver/gold). No new dependencies.
- **Learning Path** (`LearningPathPanel.jsx`): dedicated one-time onboarding, topic accordion (completed/in-progress/available/locked, % and counts), plan with 50/20/20/10 segmented bar, eligible-only assessment list, next-action hint, latest result.
- **Server rules** (`learningProgressPolicy.js`, pure + tested): topic locks from taxonomy prerequisites (locked-topic solves are recorded but don't advance the roadmap); assessment eligibility enforced in `startLearningAssessment` (closed a bypass: any student could start `level_promotion` for Advanced and be promoted + unlock the full bank; diagnostics could be re-run to reset level); promotion only for the student's own level/stage; Foundation never awards a badge; daily plan = 50% current topic / 20% revision / 20% weak / 10% mini assessment with redistribution of unavailable shares (30/45/60/90/120 supported, existing minutes preserved); mini-assessment completes only from a finalized graded attempt.
- **Dormant flag**: with `ENABLE_PERSONALIZED_LEARNING` off, `/student/learning/state` returns `{rolloutEnabled:false}` (no state written) and every other learning route returns 403. Student dashboard routes now require the student role.
- Tests added: `learning-progress-policy` (5), `learning-enforcement.integration` (1, negative-controlled), `student-insights.integration` (1), `student-http.integration` (1). Two existing fixtures updated to reach their states legitimately (`learning-assessments`, `learning-journey`); no assertion changed.
## Company practice and learning preparation — 2026-12-15 (local only)

- Parsed the supplied 260-row screenshot into `server/.local/company-audit/`. Reconciled it against the frozen 2,021-production-master snapshot and 1,810 local specifications (1,750 programming). Current source metadata resolved 155 rows. Conservative semantic review confirmed **13 production masters** and **24 local specifications** (11 exact-title and 13 equivalent-title matches overall); **144 uncertain** and **92 without a close local spec** remain. These are audit classifications, not newly published questions.
- Added a central Company model, association references on MasterQuestion, a 31-company draft registry, and a 13-master/23-visible-tag verified association manifest. Existing generic tags remain intact. The local importer defaults to an offline check and rejects non-loopback MongoDB URLs. No import or database write was run.
- Added company filtering/marks to shared public Practice questions and details, plus optional target companies in Learning Path onboarding and preferences. Ranking only reorders eligible practice candidates. Faculty questions and assessments are excluded from company display. The personalized learning feature flag is unchanged.
- Client build and targeted offline company tests pass. No production operation, Railway deployment, Striver audit rerun, or shared-bank migration rerun was performed.

## Company practice rollout — 2026-12-15 (completed)
- Commit `94be066` (review branch, pushed). Deployed backend `53420d3` (backend-backup `main`) and frontend `19fd287` (frontend `main`); backward compatible, personalized-learning flag untouched.
- Production DB `college-coding-platform`: 35 `companies` created (unique `slug`, `aliases` indexes), 166 company/master associations on 63 legacy_grandfathered public masters (0 pre-existing). MasterQuestion count 2,021 before and after; no content, ID or progress change. Re-run is a no-op (idempotent).
- Counts: TCS 38, HCLTech 36, Google 24, Atlassian 24, Accenture 21, Flipkart 5, Amazon 4, Accolite 3, Paytm 2, Infosys 2, Zoho 2, Adobe/Microsoft/Morgan Stanley/VMware/Oracle 1 each. Logos: 0 of 35 (no permitted local assets; text fallbacks shown).
- Local checks: company-practice 4/4, company-catalog integration pass (MongoDB 7 replica), importer rehearsal apply/re-apply/rollback, client build.

## Company logos — 2026-12-15
- 17 of 35 companies have local Simple Icons (v16.41.0, CC0 icon data; trademarks remain with owners) under `client/public/company-logos/`; `logoPath` set in production for those 17 (frontend `3df34c6`, commit `0b094bf`). The other 18 (e.g. Amazon, Adobe, Microsoft, Oracle, Flipkart, Walmart) are no longer in Simple Icons and use text fallbacks; official brand kits not fetched. Company IDs/associations unchanged (35 companies, 166 associations, 2,021 masters).
- First-open company announcement shipped (frontend `2a7533e`); stored per user per browser in localStorage.

## Prepared-spec recovery and production repair import — 2026-12-15
- Why learning metadata was absent: the 1,810 prepared specs (1,750 programming + 60 MCQ, `getAllAuthoredMasterItems()`) were deliberately never imported ("do not auto-publish"). Dry run vs production: 1,442 match existing masters, 368 are new (292 public coding, 16 reserved coding, 60 reserved MCQ); 0 conflicts. All 1,810 are `blocked` for approval: classification review `draft`/provenance `pending`, and reserved pool needs Judge0.
- Pipeline fix: `runMasterImport` would have downgraded existing `legacy_grandfathered` masters to `draft`; it now preserves that state. New tool `server/src/scripts/learning/applyPreparedSpecs.js` (local rehearsal, production, `--scope updates|creates`).
- Applied to production (run `imp_1797352013454_89e67d92`): 1,430 existing masters repaired to v2 with learning metadata, via versioned snapshots; all stay `legacy_grandfathered`/`public_practice`; IDs, 166 company associations unchanged; total 2,021. 12 masters with >200 KB outputs deliberately skipped; 591 remain v1. Rehearsal on a production clone: apply, idempotent re-run, rollback all verified. Backups/manifests in `server/.local/curriculum-audit/runs/`.
- Existing engine facts: learning assessments already select MCQs as `MasterQuestion kind:'mcq'` from the `reserved_assessment` pool (approved only) — no new MCQ model needed; no lesson model exists.

## Learning content phase — 2026-12-15 (production state)
- **Policy**: Judge0 is no longer required. Reserved-pool eligibility needs, per language, a hash-bound sandbox record with independent verification (`differential` = four independently authored reference solutions agree with expected output), performance/resource validation, incorrect-solution rejection and a recorded executor. Latent defect fixed: reserved masters are identified by `accessClass` (MasterQuestion has no `isAssessmentOnly`). Backend `409de07`; repo `8c49839`.
- **Validation** (production-compatible sandbox via `validateQuestionSuite`, Python/Java/C++/C): 298/298 coding questions pass (286 new internal originals + 12 large-input repairs), 1,192 records copied to production. Fixes applied via `preparedItems.js`: constraints derived from test data for 79 questions, difficulty score moved into its label band for 31, 1 duplicate test removed. 22 coding specs with unknown provenance and 20 MCQs with no provenance were NOT imported.
- **Production import**: 12 large-input masters repaired (stdin is streamed; only stdout is capped at 256 KB) → 1,442 masters at v2, 579 at v1. 326 new masters inserted (285 coding: 269 public-pool + 16 reserved, 1 draft; 40 reserved MCQ): all `pending_review`/`draft`, not publicly visible. Total 2,347. 166 company associations intact.
- **Lessons**: `LearningLesson` model + `/learning/lessons` endpoints (flag-gated); 37 original lessons (one per taxonomy topic) with Python/Java/C++ examples, all 111 executions verified (`validateLessons.js`); seeded to production as `draft`, review `pending`.
- **Owner approval**: provenance manifest in `server/.local/curriculum-audit/provenance-review-manifest.json`. NO review recorded. Dry-run shows 285/286 coding + 40/40 MCQ would pass after review. Run `recordContentReview.js` yourself with `--apply`.
