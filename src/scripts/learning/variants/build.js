#!/usr/bin/env node
// Builds language variants for code MCQs from the deterministic Python->pseudocode/Java/C++/C translators.
// Java/C++/C variants are EXECUTED and kept only when their output equals the Python program's output (same as the verified key).
// Pseudocode is a deterministic AST rendering (not executable). Output: .local/variants/variants.json  (no DB writes here).
process.env.DISABLE_BULLMQ = 'true'; process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const fs = require('node:fs'), path = require('node:path');
const { runCodeDirect } = require('../../../shared/services/judgeService');
const dir = path.join(__dirname, '../../../../.local/variants');
const src = new Map(JSON.parse(fs.readFileSync(path.join(dir, 'src.json'))).map(d => [d.masterQuestionId, d]));
const tr = JSON.parse(fs.readFileSync(path.join(dir, 'translated.json')));
const norm = s => String(s ?? '').replace(/\r/g, '').trim();
const FENCE = { java: 'java', cpp: 'cpp', c: 'c', pseudocode: 'text' }, NAME = { java: 'Java 21', cpp: 'C++17', c: 'C11', pseudocode: 'pseudocode' };
const ERR = { IndexError: 'Index out of range error', KeyError: 'Missing key error', TypeError: 'Type error', ValueError: 'Invalid value error', ZeroDivisionError: 'Division by zero error', NameError: 'Undefined variable error', RecursionError: 'Too-deep recursion error', AttributeError: 'Missing attribute error' };
const neutral = t => String(t).replace(/\b(IndexError|KeyError|TypeError|ValueError|ZeroDivisionError|NameError|RecursionError|AttributeError)\b/g, m => ERR[m]);
const run = async (code, lang) => { const r = (await runCodeDirect(code, lang, [''], 8000, 262144))[0] || {}; return r; };
const retag = (desc, lang, code) => desc.replace(/\(Python 3\)/, `(${NAME[lang]})`).replace(/```python\n[\s\S]*?\n```/, '```' + FENCE[lang] + '\n' + code.trim() + '\n```');
(async () => {
  const only = process.argv.includes('--limit') ? Number(process.argv[process.argv.indexOf('--limit') + 1]) : Infinity;
  const result = {}, fail = { java: [], cpp: [], c: [] }, stats = { questions: 0, pseudocode: 0, java: 0, cpp: 0, c: 0 };
  let n = 0;
  for (const [id, t] of Object.entries(tr)) {
    if (n++ >= only) break;
    const q = src.get(id), variants = [];
    const opts = (q.mcq.options || []).map(o => ({ id: o.id, text: neutral(o.text) }));
    const baseOpts = q.mcq.options || [];
    const py = await run(t.code, 'python');
    const pyOk = py.status === 'accepted';
    if (t.pseudo) variants.push({ language: 'pseudocode', prompt: retag(q.description, 'pseudocode', t.pseudo), options: opts, explanation: neutral(q.mcq.explanation || ''), verification: { method: 'deterministic_ast_rendering', source: 'python', pythonStatus: py.status } });
    if (pyOk) for (const lang of ['java', 'cpp', 'c']) {
      if (!t[lang]) continue;
      const r = await run(t[lang].full, lang);
      if (r.status === 'accepted' && norm(r.stdout) === norm(py.stdout)) {
        // correct option text must still be the program's real output, and wording stays identical (options are outputs)
        variants.push({ language: lang, prompt: retag(q.description, lang, t[lang].display) + (t[lang].notes.length ? `\n\nNote: ${t[lang].notes.join(' ')}` : ''), options: baseOpts.map(o => ({ id: o.id, text: o.text })), explanation: q.mcq.explanation || '', verification: { method: 'executed', output: norm(r.stdout).slice(0, 200), matchesPython: true } });
      } else fail[lang].push({ id, status: r.status, err: (r.compile_output || r.stderr || '').slice(0, 160) });
    }
    result[id] = variants; stats.questions++;
    for (const v of variants) stats[v.language === 'pseudocode' ? 'pseudocode' : v.language]++;
  }
  fs.writeFileSync(path.join(dir, 'variants.json'), JSON.stringify(result));
  fs.writeFileSync(path.join(dir, 'variant-failures.json'), JSON.stringify(fail));
  console.log(JSON.stringify(stats), 'failures', Object.fromEntries(Object.entries(fail).map(([k, v]) => [k, v.length])));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
