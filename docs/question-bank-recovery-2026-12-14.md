# Question bank recovery checkpoint — 2026-12-14

## Reconciled source and evidence

- Original canonical bank: 2,021 items. Assignment baseline: 449 validated original repairs. Target: 1,449.
- Batch12A–G: 140 authored questions, all 140 with four matching content and test-suite hashes in successful local validation records.
- Batch13A–E: 125 authored questions, all 125 with four matching successful records. Batch13E had been omitted from the batch registry; it is now registered.
- Batch14A–E: 125 authored questions, all 125 with four matching successful records.
- Batch14F: 25 authored canonical questions, now registered and locally validated in all four languages. The first run passed 98/100 language checks. Its two surviving mutants were corrected, and an incremental rerun passed 8/8 checks. Combined matching hash evidence covers all 25 questions in `intermediateLegacyRepairBatch14F-validation.json` and `intermediateLegacyRepairBatch14FRetry-validation.json`.
- The recovered validated total is **864** (449 + 140 + 125 + 125 + 25). The remaining workload to 1,449 is **585**. No duplicate authored slugs were found. The registry includes 1,225 prepared specifications, including 60 MCQs and 346 previously generated specifications.
- The analyzer and reporter were refreshed after evidence reconciliation: 864 completed, 1,157 pending canonical repairs, 1,165 prepared programming specs, 386/386 named requirements covered, and 0 taxonomy errors.

## Exact continuation

1. Next pending intermediate original is `minimum-difference-between-largest-and-smallest-value-in-three-moves`. Select the next 15–25 originals with `batchTaskRunner.js select`, author a repair batch preserving canonical identity and semantics, validate locally, and checkpoint. Continue until 1,449 validated originals.
2. The analyzer presently infers validation from authored four-language specs, so every future count must be reconciled against actual matching hash evidence before running it.

The next 15 selected intermediate slugs, in order, are:

1. `minimum-difference-between-largest-and-smallest-value-in-three-moves`
2. `minimum-domino-rotations-for-equal-row`
3. `minimum-elements-to-add-to-form-a-given-sum`
4. `minimum-equal-sum-of-two-arrays-after-replacing-zeros`
5. `minimum-factorization`
6. `minimum-health-to-beat-game`
7. `minimum-hours-of-training-to-win-a-competition`
8. `minimum-increment-to-make-array-unique`
9. `minimum-initial-energy-to-finish-tasks`
10. `minimum-insertions-to-balance-a-parentheses-string`
11. `minimum-interval-to-include-each-query`
12. `minimum-money-required-before-transactions`
13. `minimum-moves-to-convert-string`
14. `minimum-moves-to-make-array-complementary`
15. `minimum-moves-to-reach-target-score`

No production database writes, deployment, Git push, or new question generation occurred during this recovery.

## Continuation checkpoint — Batch15A

- Repaired the first five originals from the saved selection in `intermediateLegacyRepairBatch15A.v1.js`: minimum difference in three moves, domino rotations, elements to form a sum, equal sums after zero replacement, and minimum factorization.
- All five have 4-language local validation with matching content/test hashes, compiled starters, and rejected problem-specific mutants: **20/20** successful records in `server/.local/question-audits/intermediateLegacyRepairBatch15A-validation.json`.
- The factorization test oracle was changed to enumerate digit factorizations independently; generated test inputs and expected outputs retained the same hashes as the passing evidence.
- Registered Batch15A and refreshed the analyzer: **869/2,021** validated originals, **1,152** pending canonical repairs, **580** remaining to assignment target 1,449; **0** taxonomy errors. No new questions generated.
- Resume with `minimum-health-to-beat-game` from the saved selection, followed by the remaining saved slugs in order. Continue incremental local validation and evidence reconciliation before each manifest refresh.

## Continuation checkpoint — Batch15B

- Repaired the next three original canonical questions in `intermediateLegacyRepairBatch15B.v1.js`: minimum health to beat game, minimum hours of training, and minimum increment to make array unique.
- The first validation passed 11/12 language checks. A C mutant changed only a comparison without changing results; it was corrected and the affected question rerun passed 4/4. The combined `intermediateLegacyRepairBatch15B-validation.json` and `intermediateLegacyRepairBatch15BRetry-validation.json` evidence has matching content/test hashes and successful four-language records for all three questions.
- Registered Batch15B and refreshed the analyzer: **872/2,021** validated originals, **1,149** pending canonical repairs, **577** remaining to assignment target 1,449; **0** taxonomy errors.
- Exact next question: `minimum-initial-energy-to-finish-tasks`, then `minimum-insertions-to-balance-a-parentheses-string` and the remaining saved selection. The next batch has not been authored. The validator closed its MongoDB and Redis connections; no validation process remains running.

## Continuation checkpoint — Batch15C

- Repaired the next two complex originals in `intermediateLegacyRepairBatch15C.v1.js`: minimum initial energy to finish tasks and minimum insertions to balance a parentheses string. Small task cases use exhaustive task-order enumeration for expected outputs; parentheses cases use a separate memoized state oracle.
- Isolated local validation passed **8/8** language checks, including problem-specific mutants. `server/.local/question-audits/intermediateLegacyRepairBatch15C-validation.json` contains matching content/test hashes and successful records for both questions.
- Registered Batch15C and refreshed the analyzer: **874/2,021** validated originals, **1,147** pending canonical repairs, **575** remaining to assignment target 1,449; **0** taxonomy errors.
- Exact next question: `minimum-interval-to-include-each-query`. Then continue with `minimum-money-required-before-transactions`, `minimum-moves-to-convert-string`, `minimum-moves-to-make-array-complementary`, and `minimum-moves-to-reach-target-score` from the saved selection. No validator process remains running.

## Continuation checkpoint — Batch15D

- Selected the next 25 pending Intermediate originals in one operation. Repaired the first five in `intermediateLegacyRepairBatch15D.v1.js`: minimum interval to include each query, minimum money required before transactions, minimum moves to convert string, minimum moves to make array complementary, and minimum moves to reach target score.
- Used independent small-case oracles: exhaustive interval scans, transaction-order enumeration, move-state BFS, mirrored-pair target enumeration, and target-state BFS. All five have four-language references, starters, three-tier cases, and targeted mutants.
- Bounded isolated validation passed **20/20** language checks with no issues. `server/.local/question-audits/intermediateLegacyRepairBatch15D-validation.json` has matching content/test hashes for every current specification. MongoDB and Redis connections closed after validation.
- Registered Batch15D and refreshed the analyzer: **879/2,021** validated originals, **1,142** pending canonical repairs, **570** remaining to assignment target 1,449; **0** taxonomy errors.
- Exact next question from the selected 25: `minimum-non-zero-product-of-the-array-elements`, followed by `minimum-number-game`, `minimum-number-of-coins-to-be-added`, and the remaining selected questions. None of those has been authored yet.

## Continuation checkpoint — Batch15E

- Continued the selected 25 in order. Repaired `minimum-non-zero-product-of-the-array-elements`, `minimum-number-game`, and `minimum-number-of-coins-to-be-added` in `intermediateLegacyRepairBatch15E.v1.js`.
- Expected outputs use exhaustive bit-column assignments for small non-zero-product cases, direct game simulation, and subset-sum enumeration for small coin targets. The non-zero-product suite also covers p=60 with an independent BigInt generator.
- Isolated bounded validation passed **12/12** language checks, including targeted mutant rejection. `server/.local/question-audits/intermediateLegacyRepairBatch15E-validation.json` has matching content/test hashes for all three current specifications. Validator connections closed.
- Registered Batch15E and refreshed the analyzer: **882/2,021** validated originals, **1,139** pending canonical repairs, **567** remaining to assignment target 1,449; **0** taxonomy errors.
- Exact next question from the selected 25: `minimum-number-of-k-consecutive-bit-flips`. Seventeen of that selection remain unauthored. Continue in selected order; do not revalidate unchanged Batches15D–E.
