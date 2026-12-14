# BinariKode — Permanent Master Question Bank Workflow

Operational reference for all future question-bank sessions. Do not rebuild existing pipelines or re-audit the architecture.

## 1. Source-of-Truth Artifacts & Reused Infrastructure
- **Ledgers**: `docs/complte.md` (verified state) and `docs/remaing.md` (remaining blockers).
- **Manifests (git-ignored, `0o600`)**:
  - `server/.local/question-audits/legacy-canonical-2021.json` (`2,021` canonical legacy items)
  - `server/.local/question-audits/master-batches-manifest.json` (`81` persistent 25-question batches)
  - `server/.local/question-audits/legacy-classified-2021.json` (`2,021` taxonomy-classified items)
  - `server/.local/question-audits/requirements-coverage-v1.json` (`386` named requirements)
- **Existing Pipelines**:
  - `server/src/scripts/question-manager/batches/masterBankBatchRunner.js` (batch registry)
  - `server/src/scripts/question-manager/core/legacyBankAnalyzer.js` (classification + manifest/coverage updater)
  - `server/src/scripts/question-manager/core/validationPipeline.js` (4-lang execution + `extraWrongSolutions` mutant rejection)
  - `server/src/scripts/question-manager/pipeline/masterImportPipeline.js` (idempotent `MasterQuestion` import + snapshots)
  - `server/src/scripts/question-manager/core/batchTaskRunner.js` (next-batch selector, incremental validator, deterministic reporter)

## 2. Standard Commands (Token-Efficient Execution)
Run from `server/`:
1. **Select next pending legacy batch** (loads only selected items, never the full 2,021 bank):
   ```bash
   node src/scripts/question-manager/core/batchTaskRunner.js select --level intermediate --limit 25
   ```
   Optional filters: `--topic <topicId>`, `--difficulty Easy|Medium|Hard`, `--requirements-only`
2. **Validate ONLY the newly authored/modified batch** (4 languages + `extraWrongSolutions` on isolated local MongoDB):
   ```bash
   NEW_BATCHES_TEST_MONGODB_URI=mongodb://127.0.0.1:27019 \
     node src/scripts/question-manager/core/batchTaskRunner.js validate-batch <moduleFile> <exportName>
   ```
3. **Refresh manifests & requirement coverage**:
   ```bash
   node src/scripts/question-manager/core/legacyBankAnalyzer.js
   ```
4. **Generate deterministic progress report** (exact counts from repo + manifests):
   ```bash
   node src/scripts/question-manager/core/batchTaskRunner.js report
   ```
5. **Run lightweight bank-wide taxonomy & identity check**:
   ```bash
   node --test tests/master-batches.integration.test.js
   ```

## 3. Revised Priority Order (Legacy-First) & Batch Sizes
Process remaining work in this order — **stop generating new programming questions during the legacy repair stage** unless separately authorized after the original bank is reviewed:
1. Repair and locally validate all remaining original canonical master questions (`81`-batch manifest via `batchTaskRunner.js select`), prioritizing Intermediate/Advanced items that fill public core-learning (`300` Intermediate / `300` Advanced targets), adaptive (`~600`), remedial, and revision (`~220`) pools.
2. Preserve all previously generated specifications (`346` already authored) and map verified semantic equivalents without duplicating or inflating counts.
3. Only after reviewing and correcting the entire `2,021`-question original canonical bank, identify genuine remaining curriculum/assessment gaps and generate new original questions if separately authorized.
4. Never count `reserved_assessment` items as public core practice.

Suggested batch sizes: `10–25` legacy repairs per internal batch (smaller `10–15` batches for complex Intermediate/Advanced problems).

## 4. Repair Categories & Mandatory Quality Gate
Classify each legacy item's repair need:
- **A**: Content valid; add missing metadata, starter code, or test cases.
- **B**: Partial spec/format/constraint cleanup + full 4-lang solutions & test suite.
- **C**: Full specification/solution rewrite (preserve canonical `slug` & `masterQuestionId`).
- **D**: Complex/ambiguous item requiring extra review or brute-force oracle verification.

Every prepared programming spec **must** satisfy:
- Complete statement, unambiguous stdin/stdout contract, accurate constraints, 2+ examples.
- Valid Taxonomy v1 classification (`0` errors via `learningTaxonomy.validateClassification`).
- Four-language starter code and verified reference solutions (`java`, `cpp`, `c`, `python`).
- Three-tier test cases (`public_sample`, `debugging`, `protected` — boundary, edge, overflow, randomized/worst-case where applicable).
- Problem-specific `extraWrongSolutions` mutants in addition to hardcoded-sample and empty-output mutants.
- Successful local 4-language execution validation (`locally_execution_validated`).
- `provenance.reviewStatus` stays `'pending'` (never fabricated); `ENABLE_PERSONALIZED_LEARNING` stays disabled.

## 5. Incremental Testing & Deferred Work
- **Incremental testing**: Validate only new/modified batches in 4 languages on `mongodb://127.0.0.1:27019` plus lightweight bank-wide taxonomy/unit checks; run full bank-wide re-validation only at major milestones.
- **Deferred (do not spend quota here)**: Judge0 execution, Atlas production sync/migration, Chrome browser QA, production load testing, deployment.

## 6. Session Continuation Prompts
Future sessions can use short commands such as:
- `Follow docs/QUESTION_BANK_WORKFLOW.md: process the next 25 Intermediate legacy questions.`
- `Follow docs/QUESTION_BANK_WORKFLOW.md: resolve the next 15 missing named requirements.`
- `Follow docs/QUESTION_BANK_WORKFLOW.md: process the next 25 Advanced legacy questions.`
- `Follow docs/QUESTION_BANK_WORKFLOW.md: expand adaptive, remedial, and revision pools.`
