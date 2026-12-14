#!/usr/bin/env node
const path = require('node:path');
const mongoose = require('mongoose');
const { drafts: foundationDrafts } = require('../drafts/foundationBatch.v1');
const { CURATED_QUESTIONS } = require('../seed/curatedQuestions');
const { getStarterTemplates } = require('../templates/starterTemplates');
const { specifications: fiveSimpleSpecs } = require('../repairs/fiveSimpleProblems');
const { specifications: verifiedBatchSpecs } = require('../repairs/verifiedBatch25');
const { runMasterImport, rollbackImportRun } = require('./masterImportPipeline');

/**
 * Normalizes existing pilot artifacts (2 Foundation drafts + 16 prepared repair candidates)
 * into MasterQuestion import candidates without inventing fake reviews or Judge0 claims.
 */
function buildPilotCandidates() {
  const templates = getStarterTemplates();
  const candidates = [];

  for (const draft of foundationDrafts) {
    candidates.push({
      ...draft,
      masterQuestionId: `mq_${draft.slug}`,
      kind: 'programming',
      sourceType: 'master_generated',
      originReference: 'drafts/foundationBatch.v1.js',
      supportedLanguages: ['java', 'cpp', 'c', 'python'],
    });
  }

  for (const [title, spec] of Object.entries(fiveSimpleSpecs)) {
    const base = CURATED_QUESTIONS.find(q => q.title === title);
    const slug = base?.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    candidates.push({
      masterQuestionId: `mq_${slug}`,
      kind: 'programming',
      title,
      slug,
      description: spec.description || base?.description || title,
      difficulty: base?.difficulty || 'Easy',
      tags: base?.tags || [],
      inputFormat: spec.inputFormat || base?.inputFormat || '',
      outputFormat: spec.outputFormat || base?.outputFormat || '',
      constraints: base?.constraints || ['Standard 32-bit constraints apply.'],
      examples: base?.examples || [],
      starterCode: base?.starterCode || templates,
      referenceSolutions: { python: spec.referenceSolution, version: 1 },
      testCases: [
        ...((base?.examples || []).map(ex => ({
          input: ex.input,
          expectedOutput: ex.output,
          disclosure: 'public_sample',
          isHidden: false,
        }))),
        ...spec.testCases.map(tc => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          disclosure: 'protected',
          isHidden: true,
        })),
      ],
      supportedLanguages: ['python'],
      provenance: {
        source: 'unknown',
        license: 'unknown',
        evidenceReference: 'repairs/fiveSimpleProblems.js (pending source review)',
        reviewStatus: 'pending',
      },
      sourceType: 'master_curated',
      originReference: `repairs/fiveSimpleProblems.js:${slug}`,
      status: 'draft',
    });
  }

  for (const [slug, spec] of Object.entries(verifiedBatchSpecs)) {
    const base = CURATED_QUESTIONS.find(q => q.slug === slug);
    const baseExamples = base?.examples || [];
    const sampleInputs = new Set(baseExamples.map(ex => String(ex.input).trim()));
    candidates.push({
      masterQuestionId: `mq_${slug}`,
      kind: 'programming',
      title: spec.title,
      slug,
      description: base?.description || spec.title,
      difficulty: base?.difficulty || 'Easy',
      tags: base?.tags || [],
      inputFormat: base?.inputFormat || '',
      outputFormat: base?.outputFormat || '',
      constraints: base?.constraints || ['Standard constraints apply.'],
      examples: baseExamples,
      starterCode: base?.starterCode || templates,
      referenceSolutions: { java: spec.referenceSolution, version: 1 },
      testCases: [
        ...baseExamples.map(ex => ({
          input: ex.input,
          expectedOutput: ex.output,
          disclosure: 'public_sample',
          isHidden: false,
        })),
        ...spec.testCases
          .filter(tc => !sampleInputs.has(String(tc.input).trim()))
          .map(tc => ({
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            disclosure: 'protected',
            isHidden: true,
          })),
      ],
      supportedLanguages: ['java'],
      provenance: {
        source: 'unknown',
        license: 'unknown',
        evidenceReference: 'repairs/verifiedBatch25.js (pending source review)',
        reviewStatus: 'pending',
      },
      sourceType: 'master_curated',
      originReference: `repairs/verifiedBatch25.js:${slug}`,
      status: 'draft',
    });
  }

  return candidates;
}

async function runCli() {
  const args = process.argv.slice(2);
  const isApply = args.includes('--apply');
  const validate = args.includes('--validate');
  const rollbackIdx = args.indexOf('--rollback');
  const resumeIdx = args.indexOf('--resume');

  require('dotenv').config({ path: path.resolve(__dirname, '../../../..', '.env'), quiet: true });
  const uri = process.env.PILOT_MONGODB_URI || process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME || 'college-coding-platform';
  if (!uri) throw new Error('MONGODB_URI is required');

  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10000 });
  try {
    if (rollbackIdx !== -1 && args[rollbackIdx + 1]) {
      const res = await rollbackImportRun(args[rollbackIdx + 1]);
      console.log(JSON.stringify(res, null, 2));
      return;
    }

    const candidates = buildPilotCandidates();
    const res = await runMasterImport(candidates, {
      mode: isApply ? 'apply' : 'dry_run',
      sourceName: 'pilot:foundation2_and_repairs16',
      batchSize: 25,
      runValidation: validate,
      resumeRunId: resumeIdx !== -1 ? args[resumeIdx + 1] : null,
      requireJudge0: false,
    });
    console.log(JSON.stringify({
      runId: res.runId,
      mode: res.mode,
      status: res.status,
      totalItems: res.totalItems,
      created: res.created,
      updated: res.updated,
      skipped: res.skipped,
      conflicts: res.conflicts.length,
      failures: res.failures.length,
    }, null, 2));
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  runCli().catch(err => {
    console.error(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  });
}

module.exports = { buildPilotCandidates };
