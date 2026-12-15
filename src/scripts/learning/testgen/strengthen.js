#!/usr/bin/env node
// Test strengthening runner (offline; NODE_ENV=test; never touches a database).
//  1. builds seeded cases from the spec (edge + random + stress), dedupes against existing inputs
//  2. independent brute-force oracle must agree with EVERY existing case (cross-checks old tests and the oracle)
//  3. all reference solutions (python/java/cpp/c) must match the oracle on every case within the time limit
//  4. every mutant (known-wrong solution) must be rejected by >=1 case; the rejecting cases are recorded
// Output: .local/curriculum-audit/strengthened/<id>.json (new hidden cases + evidence). Usage: --specs reserved [--only id,id]
process.env.DISABLE_BULLMQ = 'true';
process.env.NODE_ENV = 'test';
const fs = require('node:fs');
const path = require('node:path');
const { getBaseItems } = require('../preparedItems');
const { runCodeDirect } = require('../../../shared/services/judgeService');
const { buildCases } = require('./framework');

const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
const norm = s => String(s ?? '').replace(/\r/g, '').trim();
const outDir = path.join(__dirname, '../../../../.local/curriculum-audit/strengthened');

async function runAll(code, language, inputs, limit) {
  const res = await runCodeDirect(code, language, inputs, limit, 262144);
  return inputs.map((_, i) => (res && res[i]) || { status: 'not_run' });
}
(async () => {
  const specs = require(`./specs/${arg('--specs') || 'reserved'}`);
  const only = arg('--only') ? new Set(arg('--only').split(',')) : null;
  const items = new Map(getBaseItems().map(i => [i.masterQuestionId, i]));
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  const summary = [];
  for (const spec of specs.filter(s => !only || only.has(s.id))) {
    const item = items.get(spec.id), t0 = Date.now(), problems = [];
    const existing = item.testCases.map(t => String(t.input));
    const fresh = buildCases(spec, existing);
    const all = [...item.testCases.map(t => ({ cat: 'existing', input: String(t.input), expected: norm(t.expectedOutput) })), ...fresh.map(c => ({ ...c, expected: null }))];
    for (const c of all) { const o = norm(spec.oracle(c.input)); if (c.cat === 'existing' && o !== c.expected) problems.push(`oracle disagrees with existing case: want ${JSON.stringify(c.expected).slice(0, 40)} got ${JSON.stringify(o).slice(0, 40)}`); c.oracle = o; if (c.expected === null) c.expected = o; }
    const limit = item.timeLimitMs || 5000, inputs = all.map(c => c.input), langs = {};
    for (const lang of ['python', 'java', 'cpp', 'c']) {
      const res = await runAll(item.referenceSolutions[lang], lang, inputs, limit);
      const bad = res.map((r, i) => (r.status !== 'accepted' || norm(r.stdout) !== all[i].expected) ? i : -1).filter(i => i >= 0);
      langs[lang] = { failed: bad.length, maxMs: Math.max(0, ...res.map(r => r.executionTimeMs || 0)) };
      if (bad.length) problems.push(`${lang} reference failed ${bad.length} case(s), first #${bad[0]} [${all[bad[0]].cat}] ${res[bad[0]].status}`);
    }
    const mutants = [];
    for (const m of spec.mutants) {
      const idx = all.map((c, i) => i).filter(i => !m.perf || all[i].input.length > 20000 || /^max|large/.test(all[i].cat || ''));
      const res = await runAll(m.py, 'python', idx.map(i => all[i].input), m.perf ? 3000 : limit);
      const rej = res.map((r, k) => (r.status !== 'accepted' || norm(r.stdout) !== all[idx[k]].expected) ? idx[k] : -1).filter(i => i >= 0);
      mutants.push({ name: m.name, performance: Boolean(m.perf), rejectedBy: rej.length, firstRejectingCategories: [...new Set(rej.slice(0, 6).map(i => all[i].cat))], rejectedByNewCases: rej.filter(i => all[i].cat !== 'existing').length });
      if (!rej.length) problems.push(`mutant "${m.name}" NOT rejected`);
    }
    const out = { id: spec.id, constraints: spec.constraints, newCases: fresh.map(c => ({ category: c.cat, seed: c.seed, input: c.input, expectedOutput: all.find(a => a.input === c.input).expected + '\n' })),
      evidence: { existingCases: existing.length, newCases: fresh.length, oracle: 'independent brute force from problem definition (efficient closed form only where the input is too large to brute force)', languages: langs, mutants, problems, generatedAt: new Date().toISOString() } };
    fs.writeFileSync(path.join(outDir, `${spec.id}.json`), JSON.stringify(out), { mode: 0o600 });
    const line = `${problems.length ? 'FAIL' : 'ok  '} ${spec.id} +${fresh.length} cases (${existing.length}→${existing.length + fresh.length}) mutants ${mutants.filter(m => m.rejectedBy).length}/${mutants.length} ${((Date.now() - t0) / 1000).toFixed(1)}s`;
    console.log(line); problems.forEach(p => console.log('   -', p)); summary.push({ id: spec.id, problems: problems.length });
  }
  console.log(JSON.stringify({ specs: summary.length, failing: summary.filter(s => s.problems).length }));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
