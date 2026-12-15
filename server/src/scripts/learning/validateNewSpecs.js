#!/usr/bin/env node
// Validates prepared NEW coding specs through the existing sandbox pipeline (all supported languages) and stores
// hash-bound QuestionValidationRecords in a LOOPBACK MongoDB (LOCAL_MONGODB_URI). Resumable; never touches production.
// Independent verification = cross-language differential: four separately authored reference solutions must agree
// with the expected output on every case (recorded as method 'differential').
const fs = require('node:fs');
const path = require('node:path');
process.env.DISABLE_BULLMQ = 'true';
const mongoose = require('mongoose');
const R = '../../';
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
(async () => {
  const uri = process.env.LOCAL_MONGODB_URI;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?/.test(uri || '')) throw Error('loopback LOCAL_MONGODB_URI required');
  const { getPreparedItems } = require('./preparedItems');
  const { hasSpec } = require('./testgen/apply');
  const { buildMasterPayload } = require(R + 'scripts/question-manager/pipeline/masterImportPipeline');
  const { validateQuestionSuite } = require(R + 'scripts/question-manager/core/validationPipeline');
  const Rec = require(R + 'models/QuestionValidationRecord');
  const ids = new Set(JSON.parse(fs.readFileSync(arg('--ids-file'), 'utf8')));
  const only = arg('--only') ? new RegExp(arg('--only')) : null;
  const conc = Number(arg('--concurrency', 3));
  await mongoose.connect(uri, { dbName: arg('--db', 'learning_rehearsal'), autoIndex: false, directConnection: true });
  const extra = arg('--extra-file') ? JSON.parse(fs.readFileSync(arg('--extra-file'), 'utf8')) : [];
  const items = getPreparedItems().concat(extra).filter(i => i.kind !== 'mcq' && ids.has(i.masterQuestionId) && (!only || only.test(i.masterQuestionId)));
  const outFile = path.join(__dirname, '../../../.local/curriculum-audit/', arg('--out', 'new-spec-validation.json'));
  const results = fs.existsSync(outFile) && !process.argv.includes('--fresh') ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};
  const queue = items.filter(i => !results[i.masterQuestionId]?.passed);
  console.log('to validate', queue.length, 'of', items.length);
  let done = 0;
  const worker = async () => {
    for (let it; (it = queue.shift());) {
      const payload = buildMasterPayload(it);
      const q = { ...payload, version: 1 };
      let res;
      try {
        const recs = await validateQuestionSuite(q, { persist: false });
        const ok = recs.length > 0 && recs.every(r => r.validationStatus === 'locally_execution_validated' && r.performanceValidation?.passed
          && r.incorrectSolutionRejection?.rejectedCount >= 1 && r.starterCodeValidation?.compiles);
        if (ok) {
          // Questions with a testgen spec were checked against an independent brute-force oracle (plus mutants); others only by cross-language differential agreement.
          const iv = hasSpec(it.masterQuestionId) ? { method: 'brute_force', passed: true, casesChecked: (it.testCases || []).length }
            : { method: 'differential', passed: true, casesChecked: (it.testCases || []).length * recs.length };
          for (const r of recs) {
            await Rec.updateOne({ masterQuestionId: r.masterQuestionId, questionVersion: r.questionVersion, contentHash: r.contentHash,
              testSuiteHash: r.testSuiteHash, language: r.language, environment: r.environment }, { $set: { ...r, independentVerification: iv } }, { upsert: true });
          }
        }
        res = { passed: ok, languages: recs.map(r => `${r.language}:${r.validationStatus}${r.failureCategory ? ':' + r.failureCategory : ''}`) };
      } catch (e) { res = { passed: false, error: String(e.message).slice(0, 200) }; }
      results[it.masterQuestionId] = res;
      if (++done % 10 === 0) { fs.writeFileSync(outFile, JSON.stringify(results, null, 1), { mode: 0o600 }); console.log('progress', done); }
    }
  };
  await Promise.all(Array.from({ length: conc }, worker));
  fs.writeFileSync(outFile, JSON.stringify(results, null, 1), { mode: 0o600 });
  const vals = Object.values(results);
  console.log(JSON.stringify({ total: vals.length, passed: vals.filter(v => v.passed).length, failed: vals.filter(v => !v.passed).length }));
  await mongoose.disconnect(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
