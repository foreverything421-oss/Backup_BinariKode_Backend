#!/usr/bin/env node
// Generates execution-verified MCQ candidates per family (resumable: families with an output file are skipped unless --force).
// Usage: --set foundation|core|intermediate|advanced [--only id,id] [--force]
const fs = require('node:fs');
const path = require('node:path');
const { build, seedOf, hash } = require('./engine');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
const outDir = path.join(__dirname, '../../../../.local/curriculum-audit/mcq');
(async () => {
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  const set = arg('--set') || 'foundation', only = arg('--only') ? new Set(arg('--only').split(',')) : null;
  const families = require(`./families/${set}`).filter(f => !only || only.has(f.id));
  const report = [];
  for (const f of families) {
    const file = path.join(outDir, `${f.topic}__${f.id}.json`);
    if (fs.existsSync(file) && !process.argv.includes('--force')) { report.push(`skip ${f.id}`); continue; }
    const items = [], seen = new Set(); let attempts = 0, rejected = 0;
    while (items.length < f.n && attempts < f.n * 6) {
      const seed = seedOf(`${f.topic}/${f.id}`, attempts++);
      let m = null; try { m = await build(f, seed); } catch (e) { rejected++; continue; }
      if (!m || seen.has(hash(m.prompt))) { rejected++; continue; }
      seen.add(hash(m.prompt));
      items.push({ seed: m.seed, prompt: m.prompt, options: m.options, key: m.key, explanation: m.explanation, proof: m.proof, lang: m.lang });
    }
    fs.writeFileSync(file, JSON.stringify({ family: { id: f.id, topic: f.topic, sub: f.sub, kind: f.kind, diff: f.diff, patterns: f.patterns || null }, items }), { mode: 0o600 });
    const line = `${items.length >= f.n ? 'ok  ' : 'LOW '} ${f.topic}/${f.id} ${items.length}/${f.n} (attempts ${attempts}, rejected ${rejected})`;
    console.log(line); report.push(line);
  }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
