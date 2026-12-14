# Practice Phase 3 progress — question repair validation

Date: 2026-12-13. Phase 3 is **in progress**. The approved roadmap has eight phases. Five later phases remain after Phase 3; six phases remain including this unfinished phase.

The prior inventory found four copies each of five prepared repair questions: Fibonacci Number, Power of Two, Sqrt(x), Search Insert Position and Valid Perfect Square. Reusing these existing IDs avoids unnecessary new questions. The repository already contained their original repair specifications and independently computed expected outputs. This work adds a repeatable, read-only verifier for that candidate batch and removes protected case data from sandbox-verification error messages.

## Work and results

- Added `server/src/scripts/question-manager/verifyCuratedRepairBatch.js`, using the existing trusted development execution runner. It checks case count, distinct inputs, nonempty expected outputs, structural audit flags and every Python reference result. It never writes questions.
- All five Python references passed: 31 + 29 + 35 + 44 + 37 = **176 test cases**. No case failed; the structural audit returned no flags for these prepared specifications.
- Updated `server/src/scripts/question-manager/core/sandboxVerifier.js` so a failed protected case reports only its index and error category. Input, expected output, actual output and runtime stderr are excluded from the returned message.
- Added `server/tests/question-sandbox-verifier.test.js`; the focused 14-test taxonomy/inventory/verifier run passed. `git diff --check` passed. Existing client and database test results are recorded in the Phase 2 report; they were not rerun for this small server-only slice.
- Added `npm run verify:curated-repairs` and included the verifier security test in `npm run test:taxonomy`.

The current development runner is permitted only for trusted repository reference solutions. It is not an isolation test for untrusted student code. Judge0 execution, memory/time limits, other programming languages, starter-code compilation, incorrect-solution rejection, source licensing, and the actual stored versions of these twenty tenant records remain unverified. No real database record was updated, no new question or MCQ was inserted, and no candidate was published. Passing a reference against prepared outputs does not establish that a question is ready for assessment.

## Remaining Phase 3 work and migration

Complete content and ownership review for existing candidates, validate stored contracts and all supported languages, perform differential and mutation checks, and prepare any missing original questions in bounded draft batches. Validate every candidate in the actual evaluation environment before an approved idempotent import or versioned repair. Rehearse migrations and rollback on representative nonproduction data; preserve question IDs, submissions and teacher assessment history. The existing full question bank still has substantial structural flags documented in [Phase 2](practice-phase-2-report.md).

Rollback for this local slice is limited to removing the read-only verifier and its npm command if necessary. Retain the protected-case error redaction. No database rollback is needed. No Git commit or push was made.

Reproduce from `server/` with existing dependencies and the intended Node runtime:

```sh
npm run verify:curated-repairs
npm run test:taxonomy
```

## Subsequent batch validation

The read-only verifier was extended to the 11 prepared Java reference specifications already in `verifiedBatch25.js`. The combined run checked **16 candidate questions and 438 prepared cases**: five Python references across 176 cases and eleven Java references across 262 cases. All reference runs matched their prepared expected outputs. The Phase 2 stored inventory contains four title matches for each candidate (64 records across four institutions); this is title evidence only and does not establish that stored statements, limits, cases, starter code or ownership match the prepared specifications. No database repair was applied.

The 11 Java specifications need statement/contract review before reuse. The same outstanding language, licensing, mutation, time/memory, and sandbox verification gates apply. The automated run did not change the count of published, classified or validated database questions.

## Foundation draft batch

Two original, **unpublished** Foundation draft questions were added as source artifacts in `server/src/scripts/question-manager/drafts/foundationBatch.v1.js`: Swap Two Signed Integers and Classify an Integer by Sign. Their Phase 2 inventory requirements had no title/similarity candidate, but semantic duplicate review is still required. Each has a precise standard-input/output contract, signed 32-bit boundaries, two public examples, ten protected cases, two hints, explanations, four language starter programs and four language reference programs. The source artifact declares BinariKode-original provenance as a draft claim; ownership/license review must occur before import. The Question schema now supports provenance, but not stored reference solutions; this source artifact is not directly published or inserted. Its provenance remains pending human review.

`verifyFoundationDrafts.js` validated both against the existing Mongoose schema and local execution path. All four starters compiled, and **96 reference case executions** passed (2 questions × 12 cases × 4 languages). A hardcoded first-sample Python solution was rejected by each suite. The separate public DTO test confirmed only the two sample cases are visible. These checks do not establish Judge0 timing/memory behavior or full mutation coverage. `server/tests/foundation-drafts.test.js` passed. No question, student, teacher assessment or historical record was changed.
