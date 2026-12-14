# Practice Phase 8 progress — release gate

Date: 2026-12-13. **Phase 8 is in progress; release is blocked.** Added a read-only learning release check at `server/src/scripts/learning-readiness.js`. It consumes a restricted inventory report and prints aggregate gate results only. It does not enable a feature, read live student records, modify the database, or expose question statements, protected test cases or answers. `server/tests/learning-readiness.test.js` verifies blocked outcomes and safe output. Two focused tests passed; `git diff --check` passed.

Against the measured Phase 2 artifact (8,103 records), all eight gates are blocked: 8,103 missing reviewed classifications, 8,103 missing source/license records, 932 subtopic coverage gaps across four institutions, four draft curricula, unperformed full execution validation, unfinished diagnostic/progression journeys, unfinished dashboard/recovery work, and unverified production security/load behavior. These counts come from the prior read-only audit and can become stale; rerun that audit to get a current gate report. The CLI exits with code 2 when blocked and code 1 for invalid input.

Files created: `server/src/scripts/learning-readiness.js`, `server/tests/learning-readiness.test.js`, and this report. `server/package.json` adds `readiness:learning` and `test:learning-readiness`. Existing taxonomy, draft curricula and inventory tooling are reused. No database schema, migration, API, frontend, student data or cache change was made. No load, security penetration, browser accessibility, disaster recovery or production deployment test was run. This check is an operational report, not a deployment authorization mechanism.

Run from `server/`:

```sh
npm run readiness:learning -- --inventory .local/question-audits/phase-2-inventory-20261213.json
```

Exit code 2 is the expected blocked result. Rollback is to remove the inactive CLI and npm command. Retain the underlying question visibility and assessment protections. No Git commit or push was made.

Next work remains completion of question review, validated assessment pools, student journeys, evidence processing, revision/planner integration, dashboard and full authorized release testing. No student dashboard was exposed because authoritative learning data is not available yet.
