# Shared Question Bank — Production Runbook

Status as of 2026-12-15: additive migration, online index reconciliation, staged college activation and approved exact-duplicate cleanup are complete. The global `ENABLE_SHARED_QUESTION_BANK` flag remains off; OIST `0105`, `ocdsnk` and `default` use per-college shared mode. `ENABLE_PERSONALIZED_LEARNING` remains off. Sections 0–7 retain the original plan and baseline figures for audit; the activation log at the end records the completed operations and current counts. Do not repeat completed migration or cleanup work.

## 0. Additive migration baseline (before activation and cleanup; database `college-coding-platform`)

| Collection | Before | After |
|---|---|---|
| `masterquestions` | 0 | **2,021** |
| `legacyquestionaliases` | 0 | **8,082** (8,048 exact, 30 divergent, 4 assessment_pinned) |
| `questions` | 8,104 | 8,104 (content digest identical) |
| colleges / departments / users | 7 / 5 / 217 | 7 / 5 / 217 |
| submissions / savedquestions | 960 / 1 | 960 / 1 |
| assessments / sessions / registrations | 20 / 190 / 137 | 20 / 190 / 137 |

Run directory (0700/0600, gitignored): `server/.local/production-runs/20261214-apply/` containing `apply-report.json`, `independent-verification.json`, `pre-migration-backup/` (NDJSON + sha256 manifest), `alias-backups/`, checkpoints.
Manifest: `server/.local/question-audits/canonical-reconciliation-20261214.json`, digest `0e8acd31…c889ea`.

At that checkpoint, deployed git HEAD `8bba149` contained no MasterQuestion code; later deployment and activation superseded that observation.

## 1. Re-verify the dormant dataset at any time (read-only)

```
cd server
node src/scripts/question-manager/pipeline/verifyProductionSharedBank.js \
  --db college-coding-platform \
  --manifest .local/question-audits/canonical-reconciliation-20261214.json \
  --backup-dir .local/production-runs/20261214-apply/pre-migration-backup \
  --out .local/production-runs/<new-run>/independent-verification.json
```
Takes ~10 minutes. Expect `VERIFIED`. Note that new submissions / questions created after migration legitimately change counts of growing collections; the legacy-content digest check covers only platform copies.

Never re-run the apply runner against production: it is idempotent (second run writes 0) but is unnecessary.

## 2. Rollback of the data migration (additive only)

```
node src/scripts/question-manager/pipeline/sharedBankRollback.js plan  --db college-coding-platform --manifest <manifest>
node src/scripts/question-manager/pipeline/sharedBankRollback.js apply --db college-coding-platform --manifest <manifest> \
     --backup-dir <new restricted dir> --confirm-database college-coding-platform
```
It removes only migration-imported masters and their aliases, and keeps any master that has live references, version > 1, snapshots or a non-migration origin. Writes a 0600 backup first. Rehearsed locally (including restore from backup). Because legacy copies are untouched, rollback never touches student data. Do not run it while the shared bank is active.

## 3. Pre-deployment gates (all must be true)

1. Code review and commit of the working tree.
2. Full local regression green (see acceptance report) and client build passes.
3. Re-run read-only verification (section 1) immediately before deploy.
4. Take a fresh Atlas snapshot (or `rehearsalSnapshot.js export`) before touching indexes.
5. Real Judge0 smoke test on staging: BLOCKED so far; all execution tests used a fake judge.

## 4. Index work (separate authorization; run BEFORE deploying the new build)

Pre-apply production check (read-only, 2026-12-15, saved in `server/.local/prod-indexes-20261215.json`): `masterquestions` (8) and `legacyquestionaliases` (4) were complete; `savedquestions` already had both new partial unique `masterQuestionId` indexes; two changes remained and were subsequently applied:
1. `submissions`: create `studentId_1_questionRef.masterQuestionId_1_status_1_createdAt_-1`.
2. `savedquestions`: replace the non-partial unique `collegeId_1_studentId_1_questionId_1` with the declared partial unique (same name, `questionId` is an ObjectId). **Without this, a student's second global bookmark fails with E11000** (verified locally).
**Online create-before-drop (no downtime, no pause of writers):** `apply` now (1) creates and verifies a temporary unique index `tmp_swap_collegeId_1_studentId_1_questionId_1` with reordered key fields, (2) drops the old non-partial index, (3) creates and verifies the partial unique index, (4) drops the temporary index only after step 3 verifies, then (5) creates the `submissions` index. Uniqueness is enforced at every instant; a failure keeps the temporary index and restores the old one; re-running resumes safely. Rehearsed in `tests/shared-bank-indexes-online.integration.test.js` (8 concurrent writers, duplicate rejection, two interruption points, injected build failure).
Tool (validated on a production-index clone and in `shared-bank-indexes.integration`):
```
node src/scripts/question-manager/pipeline/sharedBankIndexes.js plan  --db college-coding-platform
node src/scripts/question-manager/pipeline/sharedBankIndexes.js apply --db college-coding-platform --confirm-database college-coding-platform --allow-production
```
`plan` is read-only. `apply` adds indexes plus that one swap. A temporary unique index with reordered key fields guards writes while the old index is replaced; the tool verifies the declared replacement before removing the guard. Re-run `plan` afterwards: expect zero actions.

Note: a read-only script (the first version of the verifier) connected with mongoose auto-indexing enabled; the two partial `savedquestions` indexes appeared in production at some point after the earlier inspection and the creator cannot be proven (candidates: that verifier, or an owner-run dev process using `.env`). They are additive on a 1-document collection. All migration/verification scripts now connect with `autoIndex:false, autoCreate:false`.

## 5. Deployment checklist (historical; deployment preceded activation)

1. Deploy the new server build with **both flags off**. Existing behaviour must be unchanged (legacy path; per-college `questionBankMode` defaults to `legacy`).
2. Smoke: login, catalog, run/submit a legacy question, view an assessment, OIST student history page.
3. Deploy client build.
4. Verify the 8 canonicals' content has not moved and error rate / latency are flat for 24 h.

## 6. Activation plan (historical; staged activation completed)

Resolution rule: shared mode = `ENABLE_SHARED_QUESTION_BANK === 'true'` OR the college's `questionBankMode === 'shared'`.
Staged order:
1. Set `questionBankMode:'shared'` on one **test** institution (e.g. `1234` or `ocdsnk`). Verify catalog (no duplicates, 2,021+faculty items), solve, submit, bookmark, assessment, ranking, dashboard.
2. Wait 24–48 h. Compare error rates.
3. Enable the remaining test institutions.
4. Enable OIST `0105` last, outside exam windows. Verify: 134 students' solved sets unchanged, 835 submissions resolve, bookmark resolves, active-assessment questions remain version-pinned.
5. Only then set `ENABLE_SHARED_QUESTION_BANK=true` globally (new institutions already provision zero-copy).
After cleanup, restore deleted copies first (see activation log) before setting a college back to `legacy`. Redis tenant cache may take up to one hour to reflect a mode change.

## 7. Duplicate-copy retirement (historical plan; executed with owner approval)

Tool: `sharedBankDuplicateCleanup.js` (`plan` | `apply` | `restore`), tested by `shared-bank-cleanup.integration` (negative-controlled) and rehearsed on a production clone.
- `plan` (read-only): verifies each exact-aliased copy and lists eligibility/retention reasons. Clone result: **6,028 eligible** (1234: 2,011; default: 2,021; ocdsnk: 1,996), 2,008 OIST copies retained by policy, 12 referenced copies retained. Never eligible: OIST `0105`, divergent/assessment_pinned, faculty or non-platform copies, anything with ANY reference (submission, bookmark, assessment, session, learning record, snapshot, validation), any copy whose recomputed hashes differ from its alias/master/manifest.
- `apply` needs all of: `--confirm-database`, `--approval-file` (JSON: `destructive:true`, `approvedBy`, `approvedAt`, `database`, `manifestDigest` equal to the manifest, `collegeCodes` excluding `0105`, `maxDeletions`, and either `soakDaysConfirmed >= 30` or an explicit attributable `soakOverride` acknowledging no soak), and `--allow-production` for a non-local URI. Batches ≤ 100: re-verify the batch → write checksummed 0600 EJSON backup and record it in `cleanup-manifest.json` → delete by `_id`+college → re-check for references created meanwhile (auto-reinsert those) → post-check (questions down by net deleted; aliases, masters unchanged; other collections not shrunk). Resumable; never overwrites a backup; aliases are never deleted.
- `restore --run-dir <dir> --confirm-database <db>`: verifies every backup checksum first, then re-inserts (idempotent). Clone rehearsal: 6,028 deleted in 8 s → restored → `questions` digest identical to the original production digest.
- Preconditions to authorize: shared mode live ≥ 30 days without regression, a fresh Atlas snapshot, and a re-run reconciliation/verification. Expected saving ≈ 189 MB × (6,028 / 8,082).

## 8. Operational notes
- Never print `MONGODB_URI`. The scripts refuse a mismatched `--confirm-database`.
- The runner now closes its Redis client on exit (fix for a hang observed after the production apply: a lazily-loaded Redis client, used only for cache-key invalidation, kept the process alive; all writes had already completed).
- Test suites must use local containers only (`.env` targets Atlas).


## Activation log (2026-12-15)
- Indexes applied online (see section 4). Per-college `questionBankMode:'shared'` set, global flag still off: `ocdsnk`, `default`, then OIST `0105` last (no active/upcoming assessments; 20 stale in_progress sessions of the ended 12 Dec 'Coding Round' left untouched). `1234` is retired/deleted and was not activated; Alpha/Beta test tenants untouched.
- Verified read-only with `verifyCollegeSharedActivation.js` before and after each activation (catalog, all aliases, solved history, bookmarks, faculty, tenant isolation, assessment digests unchanged).
- Tenant documents are cached in Redis for 3600 s: a mode change (or rollback to `legacy`) takes effect on both replicas within one hour.
- Cleanup plan after activation: 6,027 eligible (a new live submission now references one ocdsnk copy, so it is retained); approval draft in `.local/production-runs/20261215-cleanup-plan/approval.DRAFT.json` (destructive=false).
- **Cleanup executed 2026-12-15** (owner-approved `soakOverride`, no false soak confirmation): 6,027 exact duplicate copies deleted in 61 recoverable batches (`server/.local/production-runs/20261215-cleanup-run`, checksummed EJSON, 0600). Questions 8,104 -> 2,077; aliases 8,082, masters 2,021 and every other collection unchanged. Retained: OIST `0105` (2,021), faculty, 13 referenced copies, 30 divergent + 4 assessment-pinned. Pre-cleanup backup: `.../20261215-precleanup-backup`.
- **Rollback order:** FIRST `sharedBankDuplicateCleanup.js restore --db college-coding-platform --run-dir <cleanup-run> --confirm-database ... --allow-production` (re-inserts the deleted copies, idempotent), THEN set colleges back to `legacy` (allow up to 1 h for the tenant cache). Restore rehearsed locally: 300/300 documents, second run idempotent.

## Company metadata rollout (2026-12-15)
Deploy order used: backend (`/tmp/bk` worktree, branch deploy/shared-bank-learning → `backend-backup main`) → health check → frontend (`/tmp/fw` → `frontend main`) → data. Data step: `applyVerifiedAssociations.js --apply-production --confirm-db <DB_NAME> [--dry-run]` — backs up affected masters (sha256), creates registry + indexes, one atomic updateOne per master, writes a rollback manifest under `server/.local/company-audit/runs/`. Idempotent; abort on any missing/ineligible master. No catalog list cache exists (status cache TTL 30 s).
