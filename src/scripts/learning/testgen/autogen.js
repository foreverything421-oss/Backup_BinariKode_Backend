#!/usr/bin/env node
// Generates additional hidden cases for coding questions from an inferred input model (shapegen.js).
// Expected output = the question's reference solutions; a candidate is kept ONLY if all four languages (python, java, cpp, c)
// accept it and print identical output (differential agreement), the output fits the engine cap, and it runs inside the time limit.
// Resumable: one file per question in .local/curriculum-audit/generated-tests/. Deterministic (seeded by question id).
const fs = require('node:fs');
const path = require('node:path');
process.env.NODE_ENV = process.env.NODE_ENV || 'test'; process.env.DISABLE_BULLMQ = 'true';
const { getBaseItems } = require('../preparedItems');
const { infer, generate, conforms } = require('./shapegen');
const { G, generateStructured } = require('./structgen');
const { runCodeDirect } = require('../../../shared/services/judgeService');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const outDir = path.join(__dirname, '../../../../.local/curriculum-audit/generated-tests');
const norm = s => String(s ?? '').replace(/\r/g, '').trim();
const GOAL_HIDDEN = { Easy: 18, Medium: 30, Hard: 45 };
const LANGS = ['python', 'java', 'cpp', 'c'];

async function runAll(code, lang, inputs, limit) {
  // the engine stops a batch after a failing case (rest = not_run): re-run the remainder until every case has a verdict
  const out = Array(inputs.length).fill(null); let pending = inputs.map((_, i) => i);
  for (let round = 0; pending.length && round < 60; round++) {
    const res = await runCodeDirect(code, lang, pending.map(i => inputs[i]), limit, 262144);
    const next = [];
    pending.forEach((idx, k) => { const r = res && res[k]; if (r && r.status !== 'not_run') out[idx] = r; else next.push(idx); });
    if (next.length === pending.length) { next.forEach(i => { out[i] = { status: 'not_run' }; }); break; }
    pending = next;
  }
  return out.map(r => r || { status: 'not_run' });
}
async function one(item) {
  const existing = item.testCases.map(t => String(t.input));
  const hidden = item.testCases.filter(t => t.isHidden).length;
  const need = Math.max(0, (GOAL_HIDDEN[item.difficulty] || 18) - hidden);
  if (!need) return { skipped: 'already_meets_goal' };
  let cands, source;
  if (G[item.masterQuestionId]) {
    const endNl = existing.filter(t => t.endsWith('\n')).length * 2 >= existing.length;
    cands = generateStructured(item.masterQuestionId, item.masterQuestionId, need * 3 + 6, existing, endNl); source = 'structured';
  } else {
    const model = infer(item);
    if (!model) return { skipped: 'unsupported_shape' };
    if (existing.some(x => !conforms(model, x))) return { skipped: 'model_does_not_fit_existing_tests' };
    cands = generate(model, item.masterQuestionId, need * 3 + 6, existing); source = 'shape';
  }
  if (cands.length < need) return { skipped: `generator_only_${cands.length}` };
  const limit = item.timeLimitMs || 5000, inputs = cands.map(c => c.input), langRes = {};
  for (const lang of LANGS) langRes[lang] = await runAll(item.referenceSolutions[lang], lang, inputs, limit);
  const kept = [], reasons = {};
  cands.forEach((c, i) => {
    const rs = LANGS.map(l => langRes[l][i]);
    const bad = rs.find(r => r.status !== 'accepted');
    if (bad) { reasons[bad.status] = (reasons[bad.status] || 0) + 1; return; }
    const outs = rs.map(r => norm(r.stdout));
    if (new Set(outs).size !== 1) { reasons.disagree = (reasons.disagree || 0) + 1; return; }
    if (!outs[0]) { reasons.empty = (reasons.empty || 0) + 1; return; }
    if (Buffer.byteLength(rs[0].stdout || '') > 250000) { reasons.big_output = (reasons.big_output || 0) + 1; return; }
    kept.push({ input: c.input, expectedOutput: outs[0] + '\n', tag: c.tag, maxMs: Math.max(...rs.map(r => r.executionTimeMs || 0)) });
  });
  // balanced selection: repeatedly take the candidate whose output is least represented (existing tests included)
  const cnt = new Map(); for (const t of item.testCases) { const o = norm(t.expectedOutput); cnt.set(o, (cnt.get(o) || 0) + 1); }
  const pool = kept.slice(), ordered = [];
  while (pool.length && ordered.length < need + 4) { let bi = 0, bc = Infinity; pool.forEach((k, i) => { const c = cnt.get(norm(k.expectedOutput)) || 0; if (c < bc) { bc = c; bi = i; } }); const k = pool.splice(bi, 1)[0]; ordered.push(k); cnt.set(norm(k.expectedOutput), (cnt.get(norm(k.expectedOutput)) || 0) + 1); }
  const distinctOut = new Set(ordered.map(k => k.expectedOutput)).size;
  return { source, generated: cands.length, kept: ordered, need, reasons, distinctOutputs: distinctOut, cases: ordered };
}
(async () => {
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  const ids = arg('--ids-file') ? new Set(JSON.parse(fs.readFileSync(arg('--ids-file'), 'utf8'))) : null;
  const only = arg('--only') ? new RegExp(arg('--only')) : null;
  const items = getBaseItems().filter(i => i.kind !== 'mcq' && i.referenceSolutions && (!ids || ids.has(i.masterQuestionId)) && (!only || only.test(i.masterQuestionId)));
  const queue = items.filter(i => arg('--force') !== undefined || process.argv.includes('--force') || !fs.existsSync(path.join(outDir, i.masterQuestionId + '.json')));
  const conc = Number(arg('--concurrency', 2)); let next = 0, done = 0;
  const worker = async () => {
    while (next < queue.length) {
      const it = queue[next++], t0 = Date.now();
      let r; try { r = await one(it); } catch (e) { r = { skipped: 'error:' + e.message.slice(0, 120) }; }
      fs.writeFileSync(path.join(outDir, it.masterQuestionId + '.json'), JSON.stringify({ id: it.masterQuestionId, difficulty: it.difficulty, ...r }), { mode: 0o600 });
      console.log(`${++done}/${queue.length} ${it.masterQuestionId} ${r.skipped ? 'SKIP ' + r.skipped : `kept ${r.kept.length}/${r.generated} need ${r.need} distinctOut ${r.distinctOutputs} ${JSON.stringify(r.reasons)}`} ${Date.now() - t0}ms`);
    }
  };
  await Promise.all(Array.from({ length: conc }, worker));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
