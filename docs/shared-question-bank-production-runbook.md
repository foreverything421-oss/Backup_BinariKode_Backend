# Shared Question Bank — Production Runbook

Status as of 2026-12-15: **data migration EXECUTED (additive, dormant). Application deployment, index work, activation and duplicate cleanup have NOT happened.** Both `ENABLE_SHARED_QUESTION_BANK` and `ENABLE_PERSONALIZED_LEARNING` are unset/false in production.

## 0. What is already in production (database `college-coding-platform`)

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

The deployed application (git HEAD `8bba149`) contains no MasterQuestion code, so the imported data is invisible to it. Nothing user-facing changed.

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

1. Code review and commit of the working tree by the owner. The tree has ~150 changed/untracked paths on top of `8bba149`; none are pushed. (Agent was prohibited from pushing.)
2. Full local regression green (see acceptance report) and client build passes.
3. Re-run read-only verification (section 1) immediately before deploy.
4. Take a fresh Atlas snapshot (or `rehearsalSnapshot.js export`) before touching indexes.
5. Real Judge0 smoke test on staging: BLOCKED so far; all execution tests used a fake judge.

## 4. Index work (separate authorization; run BEFORE deploying the new build)

Live production check (read-only, 2026-12-15, saved in `server/.local/prod-indexes-20261215.json`): `masterquestions` (8) and `legacyquestionaliases` (4) are complete; `savedquestions` already has both new partial unique `masterQuestionId` indexes; two changes remain:
1. `submissions`: create `studentId_1_questionRef.masterQuestionId_1_status_1_createdAt_-1`.
2. `savedquestions`: replace the non-partial unique `collegeId_1_studentId_1_questionId_1` with the declared partial unique (same name, `questionId` is an ObjectId). **Without this, a student's second global bookmark fails with E11000** (verified locally).
Tool (validated on a production-index clone and in `shared-bank-indexes.integration`):
```
node src/scripts/question-manager/pipeline/sharedBankIndexes.js plan  --db college-coding-platform
node src/scripts/question-manager/pipeline/sharedBankIndexes.js apply --db college-coding-platform --confirm-database college-coding-platform --allow-production
```
`plan` is read-only. `apply` only adds indexes plus that one swap. MongoDB forbids two identical-spec indexes under different names, so the swap has a millisecond window (savedquestions has 1 document) with no unique enforcement: the tool refuses if duplicates exist, restores the old index if the new build fails, and re-scans afterwards. Run it when bookmark traffic is idle. Re-run `plan` afterwards: expect zero actions. Production app autoIndex would otherwise log an index-name conflict on boot.

Note: a read-only script (the first version of the verifier) connected with mongoose auto-indexing enabled; the two partial `savedquestions` indexes appeared in production at some point after the earlier inspection and the creator cannot be proven (candidates: that verifier, or an owner-run dev process using `.env`). They are additive on a 1-document collection. All migration/verification scripts now connect with `autoIndex:false, autoCreate:false`.

## 5. Deployment (owner performs; agent may not deploy)

1. Deploy the new server build with **both flags off**. Existing behaviour must be unchanged (legacy path; per-college `questionBankMode` defaults to `legacy`).
2. Smoke: login, catalog, run/submit a legacy question, view an assessment, OIST student history page.
3. Deploy client build.
4. Verify the 8 canonicals' content has not moved and error rate / latency are flat for 24 h.

## 6. Activation (separate explicit authorization)

Resolution rule: shared mode = `ENABLE_SHARED_QUESTION_BANK === 'true'` OR the college's `questionBankMode === 'shared'`.
Staged order:
1. Set `questionBankMode:'shared'` on one **test** institution (e.g. `1234` or `ocdsnk`). Verify catalog (no duplicates, 2,021+faculty items), solve, submit, bookmark, assessment, ranking, dashboard.
2. Wait 24–48 h. Compare error rates.
3. Enable the remaining test institutions.
4. Enable OIST `0105` last, outside exam windows. Verify: 134 students' solved sets unchanged, 835 submissions resolve, bookmark resolves, active-assessment questions remain version-pinned.
5. Only then set `ENABLE_SHARED_QUESTION_BANK=true` globally (new institutions already provision zero-copy).
Fast rollback at any step: set the college mode back to `legacy` (or the env flag to false). Verified locally: legacy copies are untouched, so the legacy path resumes immediately. Redis keys are mode-suffixed (`:legacy` / `:shared`) so no flush is needed; never flush production Redis.

## 7. Duplicate-copy retirement (implemented; NOT run; needs separate authorization)

Tool: `sharedBankDuplicateCleanup.js` (`plan` | `apply` | `restore`), tested by `shared-bank-cleanup.integration` (negative-controlled) and rehearsed on a production clone.
- `plan` (read-only): verifies each exact-aliased copy and lists eligibility/retention reasons. Clone result: **6,028 eligible** (1234: 2,011; default: 2,021; ocdsnk: 1,996), 2,008 OIST copies retained by policy, 12 referenced copies retained. Never eligible: OIST `0105`, divergent/assessment_pinned, faculty or non-platform copies, anything with ANY reference (submission, bookmark, assessment, session, learning record, snapshot, validation), any copy whose recomputed hashes differ from its alias/master/manifest.
- `apply` needs all of: `--confirm-database`, `--approval-file` (JSON: `destructive:true`, `approvedBy`, `approvedAt`, `database`, `manifestDigest` equal to the manifest, `collegeCodes` excluding `0105`, `maxDeletions`, `soakDaysConfirmed >= 30`), and `--allow-production` for a non-local URI. Batches ≤ 100: re-verify the batch → write checksummed 0600 EJSON backup and record it in `cleanup-manifest.json` → delete by `_id`+college → re-check for references created meanwhile (auto-reinsert those) → post-check (questions down by net deleted; aliases, masters unchanged; other collections not shrunk). Resumable; never overwrites a backup; aliases are never deleted.
- `restore --run-dir <dir> --confirm-database <db>`: verifies every backup checksum first, then re-inserts (idempotent). Clone rehearsal: 6,028 deleted in 8 s → restored → `questions` digest identical to the original production digest.
- Preconditions to authorize: shared mode live ≥ 30 days without regression, a fresh Atlas snapshot, and a re-run reconciliation/verification. Expected saving ≈ 189 MB × (6,028 / 8,082).

## 8. Operational notes
- Never print `MONGODB_URI`. The scripts refuse a mismatched `--confirm-database`.
- The runner now closes its Redis client on exit (fix for a hang observed after the production apply: a lazily-loaded Redis client, used only for cache-key invalidation, kept the process alive; all writes had already completed).
- Test suites must use local containers only (`.env` targets Atlas).
