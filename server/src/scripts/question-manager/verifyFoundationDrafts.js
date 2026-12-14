#!/usr/bin/env node
const mongoose = require('mongoose');
const Question = require('../../models/Question');
const { drafts } = require('./drafts/foundationBatch.v1');
const { validateClassification } = require('../../shared/policies/learningTaxonomy');
const { auditQuestion } = require('./core/questionAudit');
const { runCodeDirect } = require('../../shared/services/judgeService');

async function verify() {
  const results = [];
  const slugs = new Set();
  for (const draft of drafts) {
    const errors = [];
    if (slugs.has(draft.slug)) errors.push('duplicate_slug');
    slugs.add(draft.slug);
    errors.push(...validateClassification(draft.learning, draft));
    errors.push(...auditQuestion(draft).issues);
    if (draft.testCases.length < 10 || draft.testCases.filter(testCase => testCase.disclosure === 'public_sample').length !== 2 ||
        new Set(draft.testCases.map(testCase => testCase.input)).size !== draft.testCases.length) errors.push('invalid_case_distribution');
    const document = new Question({ ...draft, collegeId: new mongoose.Types.ObjectId() });
    try { await document.validate(); } catch { errors.push('question_schema_invalid'); }
    const languageResults = {};
    for (const language of ['python', 'java', 'cpp', 'c']) {
      const reference = draft.referenceSolutions[language];
      const starter = draft.starterCode[language];
      if (!reference || !starter) { errors.push(`missing_${language}_source`); continue; }
      try {
        const [starterRun, runs] = await Promise.all([
          runCodeDirect(starter, language, draft.testCases[0].input),
          runCodeDirect(reference, language, draft.testCases.map(testCase => testCase.input)),
        ]);
        const failed = runs.flatMap((run, index) => run?.status === 'accepted' &&
          String(run.stdout || '').trim() === draft.testCases[index].expectedOutput.trim() ? [] : [index + 1]);
        languageResults[language] = { starterCompiles: starterRun.status === 'accepted', referencePassed: failed.length === 0,
          caseCount: runs.length, failedCaseNumbers: failed };
        if (starterRun.status !== 'accepted' || failed.length) errors.push(`failed_${language}_execution`);
      } catch { errors.push(`failed_${language}_runner`); }
    }
    try {
      const constant = `print(${JSON.stringify(draft.testCases[0].expectedOutput.trim())})\n`;
      const wrongRuns = await runCodeDirect(constant, 'python', draft.testCases.map(testCase => testCase.input));
      if (wrongRuns.every((run, index) => run?.status === 'accepted' &&
          String(run.stdout || '').trim() === draft.testCases[index].expectedOutput.trim())) {
        errors.push('hardcoded_first_sample_not_rejected');
      }
    } catch { errors.push('incorrect_solution_check_failed'); }
    results.push({ title: draft.title, slug: draft.slug, status: errors.length ? 'blocked' : 'draft_verified_locally',
      errors, languageResults, storedDatabaseDuplicateReview: 'required', sourceOwnershipReview: 'required', publication: 'blocked' });
  }
  return results;
}

if (require.main === module) verify().then(result => {
  console.log(JSON.stringify(result));
  if (result.some(item => item.status === 'blocked')) process.exitCode = 1;
}).catch(error => {
  console.error(JSON.stringify({ error: 'Draft verification failed', type: error.name }));
  process.exitCode = 1;
}).finally(() => require('../../shared/config/redis').redis.disconnect());

module.exports = { verify };
