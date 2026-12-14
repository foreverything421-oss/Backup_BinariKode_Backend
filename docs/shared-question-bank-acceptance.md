# Shared Question Bank — Acceptance Report

Updated 2026-12-15. Supersedes the earlier checkpoint. Status legend: PASS (evidence cited), PARTIAL, BLOCKED (infrastructure/authorization unavailable), NOT RUN, DEFERRED (user-deferred scope).

## 1. Production migration result — SUCCESS (additive, dormant)

Database `college-coding-platform`, executed 2026-12-14 (runner report: 2026-12-14T17:59:06Z to 19:06:38Z), guarded runner with `--confirm-database`. Runner gates 21/21 PASS. Run dir `server/.local/production-runs/20261214-apply/`.

| Item | Before | After |
|---|---|---|
| masterquestions | 0 | 2,021 (created 2,021; 41 batches) |
| legacyquestionaliases | 0 | 8,082 = 8,048 exact + 30 divergent + 4 assessment_pinned |
| questions | 8,104 | 8,104 |
| colleges / departments / users | 7 / 5 / 217 | 7 / 5 / 217 |
| submissions / savedquestions | 960 / 1 | 960 / 1 |
| assessments / sessions / registrations | 20 / 190 / 137 | 20 / 190 / 137 |
| existing documents modified or deleted | — | **0** (questions, colleges, departments SHA-256 digests identical before/after) |

Storage (measured on production after migration): dataSize 258.8 MB, storageSize 71.9 MB, indexSize 12.3 MB. Added: masterquestions 52.3 MB data / 17.2 MB storage / 1.2 MB index; legacyquestionaliases 4.0 MB / 1.4 MB / 2.1 MB. Net storage added ≈ 22 MB (clone estimate was ~16 MB; actual master storage was larger). Savings only after duplicate retirement (not done).

Process note: after printing `APPLY_OK` the Node process stayed alive because a lazily loaded Redis client (cache-key invalidation only; local `127.0.0.1:6379`, not a production Redis) held the event loop. All writes and the report (`apply-report.json`) were complete. The process was terminated by PID; no production Redis was touched. Fixed permanently: the runner now quits the Redis client in its exit path (verified the finalizer exits cleanly), and a `countDocuments().catch(() => 0)` that could have read a failed count as zero was removed (counts now abort on error).

## 2. Independent read-only verification — 11/11 VERIFIED

Script `verifyProductionSharedBank.js` (read-only; recomputes hashes from stored content), report `independent-verification.json`:

1. masters_count_2021 — PASS (2,021 distinct = 2,021 total)
2. masters_unique_ids — PASS (0 duplicates)
3. masters_recomputed_hashes_match_stored — PASS (0 mismatches over content and test-suite hash)
4. masters_match_manifest_recomputed — PASS (0 differences against manifest)
5. masters_not_marked_approved_or_validated — PASS (all `legacy_grandfathered`, provenance source/license `unknown`, review `pending`)
6. masters_equal_existing_access_shape — PASS (all `published`/`public_practice`; source copies were all published, college scope, no department restriction; the 18 archived questions are faculty-owned and not in the canonical set, so no restricted question was widened)
7. aliases_total_8082_one_per_legacy_copy — PASS (8,082 distinct legacy ids)
8. alias_kinds — PASS (exact 8,048; divergent 30; assessment_pinned 4)
9. aliases_match_manifest_college_master_compat — PASS (0 bad: college, master id, compatibility, and exact-alias hashes)
10. all_pre_migration_questions_still_present — PASS (8,104/8,104 from the backup ids)
11. legacy_content_unmodified_live_digest_equals_manifest — PASS (live reconciliation digest `0e8acd31…c889ea` equals manifest)
Additional: oist_references_intact — PASS (OIST `0105`: 835 submissions, 2,020 aliases, 1 bookmark, 34 distinct legacy questions referenced, 34 still present).

Backup integrity: fresh 0600 checksummed backup (colleges 7, departments 5, questions 8,104, submissions 960, savedquestions 1, assessments 20, sessions 190, registrations 137; NDJSON + sha256 manifest) created and verified by the runner before the first write. Isolated restore capability was proven on a clone (restore → 2,021 masters / 8,082 aliases, 0 hash mismatches). Counts after migration equal counts before (no concurrent-activity drift observed).

Alias resolution: OIST rehearsal on the identical clone resolved 523/523 referenced (student, question) pairs (387 global, 134 legacy-pinned/divergent, 2 faculty) with 0 failures and 0 duplicates in all 134 students' catalogs. Not re-run on production because activation is off and the deployed code cannot resolve aliases.

## 3. Disposition of the eight repaired-but-excluded canonicals
Locally repaired but intentionally excluded from production Migration 1 (stdout-limited, 32 documents). They were imported as masters with their **current production content** (counted among the 580 "unrepaired"; 1,441 repaired + 580 = 2,021). Local repaired specs and evidence are preserved untouched in `server/.local/`. Replacing the content is a later, separately authorized master-version bump (version 2 + snapshot), which will not change content for pinned assessments.

## 4. Regression results (local containers only, flags off)
Final sweep before fixes: 222 pass / 4 fail / 9 skipped. Follow-up 2026-12-15 (affected suites only), all PASS: `institution-sync.integration` (rewritten for zero-copy semantics: sync is a no-op, tenant data/teacher questions untouched, reserved masters out of Practice, new colleges zero-copy), `learning-security-recovery.integration` (colleges in shared mode, masters flagged `public_practice`; assertions unchanged), `e2e-audit-fixes` (disclosure assertions updated to the current `firstFailedTest` shape and strengthened; test now clears its stale tenant cache — the earlier 401 was a stale Redis entry), `learning-shared-bank`, `shared-question-bank`, rollback (6), redis-isolation (6), concurrency (4), cli-clean-exit (9), plus new `shared-bank-cleanup` (1) and `shared-bank-indexes` (1). `assessment-security-and-picker` is a live-data smoke script that read whatever DB `.env` points to (Atlas); it now requires `ASSESSMENT_SMOKE_MONGODB_URI` (local, seeded) and otherwise **SKIPS** (it exits 0, which `node --test` shows as pass — it is not a pass). Net: 0 failing tests, 10 skipped (9 Judge0/URI-gated + this one).
Client: `npm run build` OK; lint warnings only.

## 5. 40-item matrix (grouped by the specification's areas)

| # | Area | Status | Evidence |
|---|---|---|---|
| 1 | One canonical master per question | PASS | verify #1–#4 |
| 2 | Zero-copy new institution | PASS | shared-question-bank.integration, rollback tests |
| 3 | Version-pinned assessments | PASS | assessment-version-pinning (5) |
| 4 | Backend-only super-admin mutation | PASS | global-mutation-http (5), shared-global-ownership (5) |
| 5 | Forged/spoofed token rejected | PASS | global-mutation-http |
| 6 | Mass-assignment rejected | PASS | same |
| 7 | Optimistic concurrency (409) | PASS | shared-bank-concurrency (4) |
| 8 | Typed submission/bookmark refs | PASS | solve-later(.integration), independent-learner tests |
| 9 | Central resolver | PASS | resolver + OIST rehearsal 523/523 |
| 10 | Alias compat classes (exact/divergent/pinned) | PASS | verify #8–#9 |
| 11 | OIST 0105 history preserved | PASS | verify oist_references_intact; rehearsal |
| 12 | Test institutions preserved | PASS | counts/digests unchanged |
| 13 | Faculty questions preserved | PASS | questions digest identical |
| 14 | Assessment data preserved | PASS | digests / counts unchanged |
| 15 | Additive-only production migration | PASS | 0 existing docs modified |
| 16 | Backup before write, checksummed | PASS | backup_verified gate |
| 17 | Restore rehearsal | PASS | clone restore, 0 mismatches |
| 18 | Rollback rehearsal | PASS | shared-bank-rollback (6) |
| 19 | Interrupted-batch recovery | PASS | rehearsal + rerun writes 0 |
| 20 | Idempotent rerun | PASS | rehearsal rerun wrote 0 |
| 21 | Concurrent runner protection | PASS | concurrency tests |
| 22 | Redis key isolation by mode | PASS | redis-isolation (6) |
| 23 | Redis outage fallback | PASS | redis-isolation |
| 24 | CLI Redis leak fixed | PASS | cli-clean-exit (9); runner exit fix |
| 25 | Solve-later integration test | PASS | solve-later.integration (5) |
| 26 | Learning on global questions | PASS | learning-shared-bank (evidence hook fix + negative control) |
| 27 | Legacy learning suites (flag off) | PASS | state, assessments, journey, master-pipeline |
| 28 | Learning suites in shared mode | PARTIAL | fixtures assume tenant copies; only learning-shared-bank is valid |
| 29 | Disclosure: no hidden test/solution leak | PASS | practice-disclosure (6), failed-testcase-reveal (16) |
| 30 | Independent learner HTTP closed | PASS | independent-learner-http-closed |
| 31 | Independent free/premium product | DEFERRED | by user |
| 32 | Provenance not marked reviewed | PASS | verify #5 |
| 33 | Restricted questions not widened | PASS | verify #6 note |
| 34 | Storage measurement | PASS | section 1 |
| 35 | Query plans / indexes | PARTIAL | master/alias IXSCAN; index tool validated on a production-index clone (swap + new submissions index, query uses it); NOT applied to production (runbook §4) |
| 36 | Catalog performance | PARTIAL | clone ~0.4 s/200-item page; no load test |
| 37 | Real Judge0 validation | BLOCKED | no Judge0 cluster; all execution tests use a fake judge |
| 38 | Browser verification | NOT RUN | no interactive session |
| 39 | Security review | PARTIAL | route audit and HTTP tests done; no external pen-test |
| 40 | Production activation | NOT DONE | flags off; code not deployed (by design) |

## 6. Flags
`ENABLE_SHARED_QUESTION_BANK` and `ENABLE_PERSONALIZED_LEARNING` unchanged and disabled. No code deployed, no push, no deletion, no Redis flush.
