#!/usr/bin/env node
// Builds expected outputs for the reserved-gap questions: all four reference solutions must agree on every case, the Python
// mutant must be rejected by at least one case, and each question must reach the coverage target (hidden Easy 15 / Medium 25 / Hard 40).
// Output: .local/curriculum-audit/reserved-gap/<slug>.json (resumable; --force to rebuild).
const fs = require('node:fs');
const path = require('node:path');
process.env.NODE_ENV = process.env.NODE_ENV || 'test'; process.env.DISABLE_BULLMQ = 'true';
const { defs } = require('./defs');
const { rng, R } = require('../testgen/framework');
const { runCodeDirect } = require('../../../shared/services/judgeService');
const outDir = path.join(__dirname, '../../../../.local/curriculum-audit/reserved-gap');
const norm = s => String(s ?? '').replace(/\r/g, '').trim();
const GOAL = { Easy: 18, Medium: 30, Hard: 45 };
const TIERS = ['min', 'tiny', 'tiny', 'small', 'small', 'small', 'mid', 'mid', 'big', 'edge', 'tiny', 'small', 'mid', 'small', 'big', 'tiny'];
async function runAll(code, lang, inputs) {
  const out = Array(inputs.length).fill(null); let pending = inputs.map((_, i) => i);
  for (let round = 0; pending.length && round < 80; round++) {
    const res = await runCodeDirect(code, lang, pending.map(i => inputs[i]), 5000, 262144), next = [];
    pending.forEach((idx, k) => { const r = res && res[k]; if (r && r.status !== 'not_run') out[idx] = r; else next.push(idx); });
    if (next.length === pending.length) { next.forEach(i => { out[i] = { status: 'not_run' }; }); break; }
    pending = next;
  }
  return out.map(r => r || { status: 'not_run' });
}
(async () => {
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  const only = process.argv.includes('--only') ? new RegExp(process.argv[process.argv.indexOf('--only') + 1]) : null;
  for (const d of defs.filter(x => !only || only.test(x.slug))) {
    const file = path.join(outDir, d.slug + '.json');
    if (fs.existsSync(file) && !process.argv.includes('--force')) { console.log('skip', d.slug); continue; }
    const want = 3 + GOAL[d.diff] + 4, seen = new Set(), cands = [];
    for (let k = 0; cands.length < want * 3 && k < want * 12; k++) {
      const r = R(rng(`${d.slug}:${k}`.split('').reduce((h, c) => (h * 131 + c.charCodeAt(0)) >>> 0, 7)));
      let input; try { input = d.gen(r, TIERS[k % TIERS.length]) + '\n'; } catch { continue; }
      const key = input.replace(/\s+/g, ' ').trim(); if (seen.has(key)) continue; seen.add(key); cands.push({ input, tier: TIERS[k % TIERS.length] });
    }
    const inputs = cands.map(c => c.input), res = {};
    for (const lang of ['python', 'java', 'cpp', 'c']) res[lang] = await runAll(d[lang === 'python' ? 'py' : lang], lang, inputs);
    const kept = [], why = {};
    cands.forEach((c, i) => {
      const rs = ['python', 'java', 'cpp', 'c'].map(l => res[l][i]), bad = rs.find(r => r.status !== 'accepted');
      if (bad) { why[bad.status] = (why[bad.status] || 0) + 1; return; }
      const outs = rs.map(r => norm(r.stdout));
      if (new Set(outs).size !== 1 || !outs[0]) { why.disagree = (why.disagree || 0) + 1; return; }
      kept.push({ input: c.input, expectedOutput: outs[0] + '\n', tier: c.tier, maxMs: Math.max(...rs.map(r => r.executionTimeMs || 0)) });
    });
    // samples first: smallest inputs; then balanced by output
    kept.sort((a, b) => a.input.length - b.input.length);
    const samples = kept.slice(0, 3), rest = kept.slice(3), cnt = new Map(); samples.forEach(s => cnt.set(s.expectedOutput, 1));
    const ordered = [];
    while (rest.length && ordered.length < GOAL[d.diff] + 4) { let bi = 0, bc = 1e9; rest.forEach((k, i) => { const c = cnt.get(k.expectedOutput) || 0; if (c < bc) { bc = c; bi = i; } }); const k = rest.splice(bi, 1)[0]; ordered.push(k); cnt.set(k.expectedOutput, (cnt.get(k.expectedOutput) || 0) + 1); }
    const cases = [...samples, ...ordered];
    const wr = await runAll(d.wrong, 'python', cases.map(c => c.input));
    const rejected = wr.filter((r, i) => r.status !== 'accepted' || norm(r.stdout) !== norm(cases[i].expectedOutput)).length;
    const distinct = new Set(cases.map(c => c.expectedOutput)).size;
    const okk = cases.length >= 3 + GOAL[d.diff] && rejected >= 1 && distinct >= 2;
    fs.writeFileSync(file, JSON.stringify({ slug: d.slug, ok: okk, cases, why, mutantRejectedOn: rejected, distinctOutputs: distinct, maxMs: Math.max(...cases.map(c => c.maxMs)) }), { mode: 0o600 });
    console.log(`${okk ? 'ok  ' : 'FAIL'} ${d.slug} cases ${cases.length} distinct ${distinct} mutantRejected ${rejected} ${JSON.stringify(why)} maxMs ${Math.max(...cases.map(c => c.maxMs))}`);
  }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
