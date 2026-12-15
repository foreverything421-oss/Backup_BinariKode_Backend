# BinariKode — remaining work

> **Current shared-bank status, 2026-12-15:** Additive migration, online indexes, per-college activation (`ocdsnk`, `default`, OIST `0105`) and owner-approved cleanup of 6,027 exact duplicates are complete. `questions` is 2,077; the 2,021 masters and 8,082 aliases remain. Do not rerun the import or cleanup, delete the retained questions, or remove restricted backups/run records. The global shared-bank flag and personalized learning remain off. Remaining work: monitor shared-mode behavior and preserve restore readiness; reconcile any new references before a future cleanup proposal; separately validate real Judge0, browser and load behavior; complete 572 deferred canonical repairs, provenance review and curriculum publication gates before personalized learning. The older rollout checklist below is historical; see the [runbook](shared-question-bank-production-runbook.md).

> **Current question-bank checkpoint, 2026-12-14:** **1,449/2,021** original canonical questions have validated local four-language repairs (`1,810` total prepared specs: `1,750` programming + `60` MCQs). The **572** remaining originals are **intentionally deferred until after structured learning launch**; preserve their existing access policy and do not label them validated. The two completed production migrations corrected **1,732 + 3,996 = 5,728** of the supplied **8,104** existing documents. Keep their backups and results. Do not automatically publish the 1,810 prepared specifications. Earlier 810/1,572 figures below are historical snapshots.

> **Historical preservation policy clarification (2026-12-14):** OIST Bhopal (`college code 0105`) is the real institution: preserve all its practice submissions, solved history, bookmarks, assessment data and learning progress. Other institutions are test institutions; only historical practice submissions and derived solved history may be discarded if necessary after separate authorization. Preserve those records where aliases make compatibility straightforward. Do not delete any institution, account, department, faculty question, assessment, assessment submission/result or institutional configuration. The later approved exact-duplicate cleanup is recorded above.

Updated 2026-12-14. The current architectural direction is the [shared global question bank audit](shared-question-bank-architecture.md). Personalized DSA learning remains gated (`ENABLE_PERSONALIZED_LEARNING` disabled). Sections 1–3 below record the earlier learning roadmap and contain historical counts; use this checkpoint and the migration-status sections at the end for current question-bank totals.

## Historical shared question architecture checklist (superseded by the current status above)

> **Implementation checkpoint:** Core additive models and a flag-gated resolver/catalog, admin global CRUD, faculty global picker, initial typed submission/bookmark paths and no-copy institution provisioning are in the local workspace. An isolated two-institution shared-bank integration test, the master-pipeline integration test, 33 selected regression tests, 20 learning/rules tests, four Redis/judge-safety tests, frontend build and lint passed locally. The HTTP student-activity test remains unverified because this local Node runtime lacks built-in fetch dependencies. Full 22-point acceptance, independent-learner persistence, global Judge0 execution, assessment/session grading, learning and Redis isolation regression, load checks and production preflight remain open. `ENABLE_SHARED_QUESTION_BANK` and `ENABLE_PERSONALIZED_LEARNING` must stay disabled in production.

1. Perform a **read-only production reference census** for all legacy question IDs, active assessments, saved questions, submissions, progress, version snapshots, validation records, slugs and installed indexes. Reconcile the supplied 8,104 documents with the earlier 8,103 inventory. Document exact master identity and semantic/version conflicts, including production compatibility exclusions, without changing records.
2. Finish and verify the local shared `MasterQuestion` read path, sparse availability-only overrides, scoped legacy-ID aliases, version-pinned assessment content and independent free/premium account persistence. New institution provisioning now creates zero global question copies in the local implementation; verify all entry points, flag rollback and production compatibility before rollout. No per-question mappings are created for new colleges.
3. Preserve the corrected versions of the 1,449 locally repaired originals and both completed production migrations and their backups. Keep the 572 unrepaired originals accessible under existing policy; resume their repair **after structured learning launch**, as a separate content task. Do not classify them as validated and do not bulk-publish the 1,810 prepared specifications.
4. Complete the 22 requested local checks, especially actual global/faculty judging, active assessment grading/autosave, all global mutation routes, independent free/premium access without a college, Redis tenant isolation, concurrent version conflicts, indexes, cache invalidation, load and flag rollback. Some resolver, bookmark, snapshot and tenant-isolation fixtures passed locally, but the entire acceptance set has not. Keep personalized learning disabled pending its separate gates.
5. Reconcile the completed **read-only** `sharedBankCleanupScope.js` production preview with Mixed references, assessment-pinned records, historical URLs and caches. For `0105`, prove every student-history reference remains readable before proposing any redundant-copy retirement. For test institutions, identify practice-history records separately; never include assessment submissions/results. Review the exact ID manifest, prepare restricted backups and restore proof, and rehearse rollback for a separate cleanup authorization. The preview marks every row ineligible for deletion and has no deletion runner.

**Read-only scope checkpoint (2026-12-14):** The paged preview ran against `college-coding-platform` and saved a restricted `0600` local manifest at `server/.local/question-audits/shared-cleanup-scope-20261214.json`. It found **8,082** legacy platform copies: OIST `0105` 2,020; test institutions `1234` 2,021, `default` 2,021 and `ocdsnk` 2,020. There are **0 verified aliases**, so all 8,082 are `retain_unresolved` and **0 are deletion candidates**. OIST's direct dependencies include submissions without explicit mode, a bookmark and assessment snapshots. The direct-reference preview does not cover every Mixed/historical/external reference; full reconciliation and separate cleanup authorization remain pending. This was **0 production database writes**. Item 5's initial preview step is complete; its compatibility, backup and approval steps remain open.

---

## Status Classification Legend

- **Completed (Implemented & Locally Verified)**: Implemented in codebase and verified in isolated local tests/staging.
- **Content Pending**: Infrastructure works; remaining curriculum question/MCQ volume from the canonical bank or new generation is not finished.
- **Production Verification Pending**: Requires Judge0 credentials/cluster, human provenance sign-off, live Chrome interactive run, load testing, or authorized production DB operations.

---

## 1. Historical learning release plan (question-bank counts superseded)

1. **Content Pending — Complete remaining master bank processing & Beginner/Intermediate/Advanced curriculum pools (`server/.local/question-audits/master-batches-manifest.json`).**
   - **Reconciled inventory (`phase-3-inventory-20261213.json`)**: `8,103` total institution DB records = `8,082` non-teacher copies (`2,021` inferred unique canonical master problems across 4 tenants -> **81 persistent batches of 25**) + `21` `teacher_private` records (excluded from master backlog).
   - **Completed locally so far**: `810` authored/repaired master specs (`750` 4-language programming [`734` `public_practice`, `16` `reserved_assessment`] + `60` `reserved_assessment` MCQs, `11,292` test cases; `464` `master_curated`, `346` `master_generated`): `80` Foundation (`72` `public_practice` [`63` `foundation-learning`] + `8` `reserved_assessment`, `960` test cases), `205` Beginner coding (`197` `public_practice` [`194` `core-learning`] + `8` `reserved_assessment`, `3,444` test cases), `305` Intermediate public core coding (`4,323` test cases), `160` Advanced public core coding (`2,565` test cases), `39/39` curated/repair specs upgraded to 4 languages, `2/2` quarantined image-dependent problems resolved (`Alphabet Board Path`, `Knight Dialer`), and `60` verified MCQs. All `2,021` canonical legacy problems are classified (`0` taxonomy errors; `449` matched & 4-language validated; `0` quarantined; `1,572` pending repair); **all `386/386` named requirements are 4-language locally validated (`0` missing)**.
   - **Current disposition**: The earlier `1,572` repair backlog is superseded by **572** unrepaired originals, deferred until after structured learning launch. Pool counts in this historical snapshot require remeasurement against the current 1,810 prepared specifications before any publication decision.
2. **Production Verification Pending — Human provenance/licensing review & real Judge0 execution (`environment: 'judge0'`).**
   - Genuine provenance review (`provenance.reviewStatus = 'reviewed'`, non-unknown license & evidence) must be recorded by authorized reviewers without fabrication.
   - Real Judge0 cluster execution (`environment: 'judge0'`, `REQUIRE_JUDGE0=true`) is required for all public & `reserved_assessment` items before `evaluatePublicationEligibility` permits production approval and before `publishCurriculumVersion` can activate immutable `foundation-v1`..`advanced-v1` curricula.
3. **Interactive Browser UI & Load Verification Pending.**
   - **Completed locally**: Live HTTP staging run against `tests/e2e-browser-staging.js` (`http://localhost:5055`) + Vite (`http://localhost:5174`) verified full login -> onboarding -> diagnostic autosave/submit -> Foundation placement -> roadmap/daily plan -> Practice coding submit (`12/12` passed) -> progress persistence, plus `client` Vite production build & `oxlint` (`0` errors) and isolated integration tests (`tests/foundation-to-advanced-journey.integration.test.js`, `tests/learning-security-recovery.integration.test.js`).
   - **Still pending**: Interactive Chrome click-through via Chrome DevTools (`DevToolsActivePort` was unavailable in this environment during execution), Staging Judge0 execution load test (sustained concurrent coding submissions + Redis outage failover simulation under load), and full legacy assessment regression in staging browser.
4. **Authorized Production Cohort Migration & Rollout (Not Run).**
   - The earlier bulk `syncInstitutions` apply proposal is **superseded** by the shared-bank architecture audit. That service creates duplicate tenant questions and even its dry-run writes a run record. Complete a read-only legacy-reference census, additive compatibility design, isolated tests and separate rollout approval before production work. Keep `ENABLE_PERSONALIZED_LEARNING` disabled.

---

## 2. Historical phase-by-phase status summary (pre-1,449 checkpoint)

| Phase | Area | Status & Remaining Gap |
|---|---|---|
| Phase 0 | Existing System Audit | Reconciled `8,103` records (`2,021` canonical master + `21` teacher-private). Production Judge0 cluster sizing & Atlas index/transaction check remain **Production Verification Pending**. |
| Phase 1 | Practice & Assessment Security | Disclosure tiers (`public_sample`/`debugging`/`protected`), hidden-case stripping, teacher above-level exceptions, and Practice vs Reserved isolation are **Implemented & Locally Verified**. Production CSP / external penetration / Judge0 load test remain **Production Verification Pending**. |
| Phase 2 | Taxonomy & Inventory Tooling | Immutable taxonomy (`37` topics, `233` objectives, `79` patterns, `386` requirements), admin classification + provenance endpoints, and inventory CLI are **Implemented & Locally Verified**. Bulk human review of the 2,021 bank items is **Content / Review Pending**. |
| Phase 3 | Question Identity, Repair & Validation | `MasterQuestion`, `QuestionValidationRecord`, `QuestionVersionSnapshot`, centralized `evaluatePublicationEligibility`, resumable `masterImportPipeline` + `rollbackImportRun` are implemented and locally verified. This older row used 810 specs and a 1,572 repair backlog; the current checkpoint is 1,810 prepared specs, 1,449 repaired originals and 572 deferred originals. Judge0 and human approval remain pending. |
| Phase 4 | Curricula & Personalized Sheets | `PublishedCurriculum` gate, `StudentRoadmap`, `generatePersonalizedSheet` (including pending-slot preservation fix), prerequisite ordering, and tenant-only question resolution are **Implemented & Locally Verified**. Activating `foundation-v1`..`advanced-v1` in production awaits pool completion (**Content Pending**). |
| Phase 5 | Onboarding & Assessments | `StudentLearningState`, optimistic locking, `LearningAssessmentAttempt` (`diagnostic`, `foundation_completion`, `topic_mastery`, `level_promotion`, `remedial`), timers, autosave, unseen retakes, non-demotion, badges, and Advanced Practice unlock are **Implemented & Locally Verified**. Full interactive Chrome QA & production cohort onboarding toggle are **Production Verification Pending**. |
| Phase 6–7 | Evidence, Revision & Daily Plans | `StudentSkillProfile`, `LearningProcessedEvent` idempotency, `RevisionSchedule`, timezone-aware `DailyPracticePlan`, and verified submission hook on `submission.service.js` are **Implemented & Locally Verified**. Expanded adaptive/remedial question pools remain **Content Pending**. |
| Phase 8 | Student Dashboard, Isolation & Rollback | React `LearningDashboardPage` + `LearningAssessmentPage`, Redis cache keys/miss fallback, tenant/cache isolation tests, concurrency race tests, and `rollbackImportRun` snapshot tests are **Implemented & Locally Verified**. Live Chrome DevTools walkthrough, production monitoring/alerts, and cohort rollout remain **Production Verification Pending**. |

---

## 3. Required Acceptance Before Enabling `ENABLE_PERSONALIZED_LEARNING` in Production

- Validated diagnostic, curriculum, adaptive, remedial, and revision pools for the target enabled cohort (`Foundation`, `Beginner`, etc.), backed by reviewed provenance and real Judge0 validation (`environment: 'judge0'`).
- Interactive Chrome browser QA passes across onboarding, diagnostic fail/pass, Foundation -> Beginner promotion, Practice coding submissions, historical submission viewing, and teacher above-level assessments.
- Staging load testing, shared-bank dual-read compatibility, reference census and a separately authorized production rollout complete without data loss or cross-tenant/cache leakage.

See the [completed work ledger](complte.md) for verified implementation and test details. Phase reports: [1](practice-phase-1-report.md), [2](practice-phase-2-report.md), [3](practice-phase-3-progress.md), [4](practice-phase-4-progress.md), [5](practice-phase-5-progress.md), [6](practice-phase-6-progress.md), [7](practice-phase-7-progress.md), [8](practice-phase-8-progress.md).

## Continuation checkpoint — 2026-12-13 (partial assignment — SUPERSEDED by 449-question checkpoint)

> **Superseded**: Replaced by the **449/2,021** repaired canonical checkpoint (`1,572` pending repair, `810` total specs, `386/386` requirements) and **Stage 1 Production Data Pilot (2026-12-14)**: `5` canonicals (`20` documents across 4 main institutions) updated in `college-coding-platform`, backed up at `server/.local/question-audits/backups/stage1-pilot-backup-20261214.json`; `1,706` eligible records remain for Stage 2 (`20` canonicals) and Stage 3 upon user authorization.

This historical checkpoint was recorded before Batches 10B–11B completed. Completed **1 of the assigned 100** original repairs; **99 remain in this assignment**. No new questions generated.

- Registered `intermediateLegacyRepairBatch10A.v1.js`: `mq_count-the-hidden-sequences`, preserving the canonical slug and original constraints. 36 cases (2 public, 3 debugging, 31 protected), with exhaustive initial-value enumeration for 32 small cases and four mathematically derived maximum-size cases.
- Local validation: **4/4 languages passed**, starters compiled, and inclusive-endpoint mutants rejected in all four languages. Durable matching-hash records: `server/.local/question-audits/intermediateLegacyRepairBatch10A-validation.json`. Final run used MongoDB `127.0.0.1:27019`, Redis `127.0.0.1:6380`, and an explicit local executor. No Judge0 validation or production operation performed.
- Refreshed manifest: **350 repaired / 1,671 pending** of 2,021 originals; **711 specs = 651 programming + 60 MCQs**; **9,107 cases** (+36); pre-existing generated specifications remain 346, with **zero generated this assignment**.
- Public core: Foundation **63/80**, Beginner **193/200**, Intermediate **265/300**, Advanced **102/300**. Named requirements **386/386**. Adaptive **227**, remedial **27**, revision **221**.
- Batch runner now forces local execution and exports validation records before temporary database cleanup. The first successful run loaded Redis before its override; the corrected run confirmed isolated port 6380.
- No selected question remains failed or blocked; the other 99 repairs are unprocessed, not validated. Provenance remains pending and personalized learning disabled.
- Exact continuation: keep the validated one-item Batch10A intact; create Batch10B from `batchTaskRunner.js select --level intermediate --limit 25` (next slug `count-the-number-of-houses-at-a-certain-distance-i`). Review classifications, fill **35 actual Intermediate core slots**, then process eligible Advanced originals until **99 additional repairs** have passed. Do not count reclassified items as Intermediate.

## Production Question Data Migration Status — 2026-12-14

- **Completed**: **1,732/1,732** eligible production documents (`432` fully migrated + `9` partially migrated canonicals) updated in `college-coding-platform` (`0` remaining eligible; backups in `server/.local/question-audits/backups/`, manifest in `server/.local/question-audits/prod-migration-manifest-20261214.json`).
- **Remaining / deferred from this migration**:
  - **8 stdout-limited canonicals (`32` copies)**: Excluded until `MAX_OUTPUT_BYTES` or Judge0 handling is deployed (`diagonal-traverse-ii`, `find-original-array-from-doubled-array`, `find-the-most-competitive-subsequence`, `find-the-score-of-all-prefixes-of-an-array`, `increment-submatrices-by-one`, `intervals-between-identical-elements`, `count-the-number-of-houses-at-a-certain-distance-ii`, `find-servers-that-handled-most-number-of-requests`).
  - **51 unresolved ambiguous duplicate copies** and **2 teacher-created copies** (preserved untouched).
  - **1,572** remaining canonical legacy questions pending repair (paused during migration).
  - Real Judge0 cluster validation (`JUDGE0_API_URL` currently unreachable; deployed `HEAD` executes via local sandbox fallback) and `ENABLE_PERSONALIZED_LEARNING` rollout remain deferred.

## Second Production Question Data Migration Status — 2026-12-14

- **Completed**: **3,996/3,996** eligible production documents (`996` fully migrated + `4` partially migrated canonicals) updated in `college-coding-platform` (`0` remaining eligible; backups in `server/.local/question-audits/backups/migration2-*-backup-20261214.json`, manifest in `server/.local/question-audits/prod-migration-2-manifest-20261214.json`).
- **Cumulative Production Migration Totals**: **5,728** production documents updated (`1,732` + `3,996`), **1,428** fully migrated canonicals, **13** partially migrated canonicals, **8** stdout-limited canonicals excluded.
- **Remaining / deferred**:
  - **4 active-assessment exclusions** from Migration 2 (`richest-customer-wealth-o`, `sort-array-by-moving-items-to-empty-space-oist`, `trapping-rain-water-ii-o`, `validate-stack-sequences-oist`) once those active assessments conclude.
  - **572** remaining unrepaired original canonical legacy questions (`batchTaskRunner.js select`).
  - Real Judge0 cluster validation (`environment: 'judge0'`), human provenance sign-off (`provenance.reviewStatus = 'reviewed'`), and `ENABLE_PERSONALIZED_LEARNING` rollout remain deferred.

## Historical pre-rollout checklist after the production data migration (2026-12-15; superseded)
Order matters: deploy → indexes → staged activation → cleanup → personalized learning → independent learners.

**Blockers before deployment**
1. Owner review and commit of the ~150 uncommitted/untracked paths (nothing is pushed; HEAD lacks all shared-bank code).
2. Rewrite stale fixtures for retired copy provisioning: `institution-sync.integration`, `learning-security-recovery.integration` (and shared-mode variants of learning-journey / learning-assessments).
3. Fix or reseed environmental suites: `assessment-security-and-picker`, `e2e-audit-fixes`.
4. Real Judge0 validation (BLOCKED: no cluster) — all execution tests use a fake judge.
5. Interactive browser verification and a load test of the catalog/solve paths (NOT RUN).
6. Production index work: `submissions` questionRef index; replace the non-partial unique index on `savedquestions` with partial indexes *before* any global bookmark (runbook §4).

**Activation** (separate authorization): staged per-college via `questionBankMode`, OIST last, then the global flag; fast rollback = set mode back to `legacy` (runbook §6).

**Duplicate-copy cleanup** (separate authorization; not implemented): soft-retire exact-aliased copies after ≥30 days stable, then bounded backed-up deletion; never the 34 divergent/pinned copies, faculty questions, or assessment-referenced copies (runbook §7). Expected saving ≈189 MB data.

**Content decisions**: 8 stdout-limited canonicals imported with current production content — a later master version bump can apply the preserved local repairs; 572 originals remain unrepaired (not resumed); master provenance is `unknown`/`pending` (no human review, no Judge0 validation, not "approved" curriculum); the 1,810 prepared curriculum specs are not imported.

**Deferred product scope**: independent learner HTTP auth/registration/subscriptions (closed and tested closed), free/premium entitlements, personalized learning activation (`ENABLE_PERSONALIZED_LEARNING`), learning-publication gates.

## Update 2026-12-15 (second pass)
- DONE: the 4 failing tests (2 rewritten/fixed stale fixtures, 1 stale-cache + disclosure-shape fix, 1 converted to explicit-opt-in smoke). Sweep has 0 failures.
- DONE (local only): `sharedBankIndexes.js` (plan/apply) and `sharedBankDuplicateCleanup.js` (plan/apply/restore) with tests and clone rehearsals. Production index apply and duplicate cleanup are NOT run.
- Corrected: `.gitignore` now ignores all of `server/.local/` (production backups/snapshots were previously untracked-but-not-ignored).
- OPEN blockers: (1) owner review + commit of ~155 uncommitted paths (includes unrelated Codex/Antigravity client work); (2) apply index tool in production before deploy; (3) **Judge0**: no cluster reachable (localhost:2358 down), `REQUIRE_JUDGE0` defaults false so production silently falls back to the unsandboxed local runner unless Judge0 is deployed — confirm `JUDGE0_API_URL`/`REQUIRE_JUDGE0=true` in production and run a staging smoke; (4) browser verification + load test; (5) `assessment-security-and-picker` needs a seeded local DB to run.

## After the Student UI pass (2026-12-15)
- NOT RUN: interactive browser verification (responsive layout, console errors) — no browser available here; only build (OK) and lint (warnings only) were run.
- Dashboard top section is the existing profile/ranks/solved/streak layout; middle/bottom sections were added as `DashboardInsights` below it rather than a full page re-layout. Existing generic "Recommended Challenges" shows only when there is no evidence-based recommendation.
- Weekly activity is the heatmap (17 weeks); no separate 7-day chart. Language performance = acceptance rate per language.
- Learning Path needs curriculum pools of validated, approved questions per level to populate sheets (unchanged: never auto-approved); its UI shows an explicit empty state until they exist.
- Remedial assessment eligibility = latest non-diagnostic attempt in scope failed; topic-mastery needs ≥1 completed assignment in an unlocked topic. Revisit thresholds with faculty if desired.
## Company practice and learning remaining work — 2026-12-15

- Obtain the original untruncated 260-row export or source links. Resolve **144 uncertain matches** and review **92 no-close-spec rows** against full requirements, outputs and constraints. The screenshot hides **924** company names behind `+ more`; do not infer them. Prepare original, independently validated content for genuinely missing questions only after source/permission review.
- Verify official websites and obtain locally hosted logo assets with permission. Draft registry contains **31** visible companies; **0** logo assets and **0** verified website URLs. Text fallbacks are implemented.
- Run the idempotent association importer against an isolated local MongoDB, then test combined filters/pagination, tenant isolation, reserved assessment exclusion, existing student progress, recommendation behavior, and responsive UI. Only 13 production associations are prepared; none have been imported.
- Before any production rollout, review unresolved matches and source provenance, validate new indexes and cache behavior, stage the app without enabling personalized learning globally, and obtain explicit approval for any production database change or deployment.

## Company practice — remaining after rollout (2026-12-15)
- NOT DONE: authoring/promotion of new questions. The LRU Cache draft is validated offline in 4 languages but not yet checked against the production execution engine; no new MasterQuestion was inserted. Remaining unresolved: 130 further production title candidates not semantically reviewed (only 63 masters / 61 titles associated), ~63 rows without a title candidate, 6 ambiguous, 3 excluded.
- NOT DONE: authenticated live verification (login, run/submit, bookmarks, faculty isolation, filters UI) — no test credentials; only /health and DB checks were performed. Learning Path preference ranking is covered by unit/integration tests only.
- Logos: verify official sites and add permitted local files under client/public/company-logos, then set `logoPath`.
- Rollback: `node src/scripts/company/applyVerifiedAssociations.js --apply-production --confirm-db <DB_NAME> --rollback server/.local/company-audit/runs/rollback-2026-12-15T16-00-00-288Z.json` (backup sha256 f4b43ad7…d78 in the same folder).

## Personalized learning launch — production gap audit (2026-12-15, read-only)
Production `college-coding-platform`: 2,021 MasterQuestions, all `kind: programming`, `legacy_grandfathered`, provenance `pending`, **0 with `learning` metadata**. Collections: PublishedCurriculum absent, StudentRoadmap 0, LearningAssessmentAttempt 0, DailyPracticePlan 0, StudentLearningState 1; no lesson or learning-MCQ model/collection exists. All 4 curriculum blueprints are `draft`; `learning-readiness.js` reports journeys/security/execution validation unverified. Launching `ENABLE_PERSONALIZED_LEARNING` now would expose an empty Learning Path, so it was NOT enabled (production env value could not be read; no Railway access). Required before launch: lesson + MCQ models and content, learning metadata/validation for curriculum questions, reserved assessment pools sized from blueprints, publication, protected-assessment wiring review, and an authorized test student account.

## Learning launch — remaining after content phase (2026-12-15)
- **Owner**: run `recordContentReview.js` (dry-run first) for the 285 coding + 40 MCQ + 37 lessons you have reviewed. Imported/unknown-license content (1,442 repaired masters, 22 coding specs) cannot be approved as originals.
- **Pool gap** (blueprints × 3 unseen attempts): level scope needs ≥90 reserved MCQs (have 40) and ≥39 coding; topic scope (37 topics) needs ≈333 MCQs and ≈148 coding per single attempt; 6 topics have zero reserved MCQ. Plan: execution-verified output-prediction/debugging MCQ generator + hand-written conceptual MCQs.
- Not done: curriculum publication, `ENABLE_PERSONALIZED_LEARNING`, protected-assessment screen audit for every formal type (note: the coding selector reads tenant `Question` copies and may fall back to public-pool items), lesson UI, 18 remaining logos, the 579 untouched legacy masters, authenticated live smoke test (no test account).

## Coding coverage — remaining (2026-12-15)
- 270 public-practice coding questions still need testgen specs (generator + independent oracle + mutants) to reach the targets, starting with the 79 whose constraints were derived from test data. Expect fixed-size C reference buffers to surface (140 occurrences in the bank). Specs go in `testgen/specs/`; run `strengthen.js`, then validate (`validateNewSpecs.js`), copy records, apply updates.
- `mq_fd-var-boolean-gate`: input domain is only 4 combinations; redesign (e.g. three flags) or keep as draft.
- Not started: MCQ generator, reserved pool expansion, provenance/replacement review of the 1,442 legacy questions, lesson UI + practice MCQ UI, protected-assessment audit, 18 logos, authenticated live checks.

## Remaining after 2026-12-16 (blockers only)
- **Owner review (required gate)**: review `server/.local/curriculum-audit/review-packet/`, then run `recordContentReview.js` (dry-run first, `--apply` only by owner) per scope. Until then nothing new is approved/published; curriculum publication and activation wait on it.
- **Authenticated live smoke test**: needs a dedicated test student account (not provided). **Railway env access** needed to read/enable `ENABLE_PERSONALIZED_LEARNING`; keep off until review, publication and smoke tests pass.
- **Logos**: 18 companies without permitted official assets keep text fallbacks.
- Known gaps: `mq_fd-var-boolean-gate` (4-input domain) kept as exception; generated MCQ snippets are Python-only.

## Release blockers (2026-12-16, final)
1. Owner review (`recordContentReview.js`, owner-run) — until recorded, no new question is `reviewed`/published, so curricula cannot publish and the readiness gate stays red.
2. Then in Super Admin → Feature Management: publish the 4 curricula, run a pilot on a test college/student, finish the authenticated Foundation→Newbie→Intermediate→Pro smoke test, then switch to Global.
3. Authenticated live testing needs a dedicated test student account (and super admin access) — not available to the assistant.
