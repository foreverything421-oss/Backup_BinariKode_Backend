# Practice Phase 5 progress — onboarding state

Date: 2026-12-13. **Phase 5 is in progress and inactive for students.** The Foundation and diagnostic question pools are not yet validated. No student route or screen was enabled.

Added tenant-scoped `StudentLearningState` under the student learning feature. Its unique `(collegeId, studentId)` index prevents duplicate first-login records. `ensurePendingState` creates a pending record once and preserves an existing placement. It does not derive levels, badges or bank unlocks from historical counts. `saveOnboardingChoice` validates a student's selected level (including unsure), supported language, experience, daily minutes and IANA timezone, then uses `stateVersion` to reject stale requests. The service accepts no client-provided mastery, badge, completed level or current level.

The local MongoDB integration test covered concurrent initialization, two-device choice conflict, existing-state preservation, tenant isolation and forged fields. **3 tests passed, 0 failed.** The test used an isolated database on localhost and dropped only that database. No existing account, question, submission or assessment record was changed. No production migration or backfill ran.

Files created: `server/src/student/features/learning/models/StudentLearningState.js`, `server/src/student/features/learning/services/learningState.service.js`, `server/tests/learning-state.integration.test.js`, and this report. `server/package.json` adds the focused integration command. Existing Mongoose tenant isolation and Express error conventions were reused. There are no API or frontend changes in this slice. No extra dependency was added.

Remaining work before Phase 5 completion: validated diagnostic and Foundation assessment pools, persisted assessment attempts with server timers and recovery, one-time onboarding UI, safe placement transitions, historical evidence import, personalized sheets, teacher assessment exception tests, atomic promotion and badge workflow, and full public-bank unlock. Student access enforcement is not enabled because it would lock all students out with the current unclassified bank.

Migration plan: add the unique index on a representative nonproduction copy, inspect duplicate keys before rollout, then idempotently create pending states when students first enter the new flow. Preserve accounts and all historical records; do not award badges from question counts. Rollback: keep the new collection unused and remove the inactive service from the rollout; do not delete student history. No Git commit or push was made.
