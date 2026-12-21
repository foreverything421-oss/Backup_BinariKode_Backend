// Deterministically applies generated hidden cases + corrected constraints to a prepared item (no execution here).
const { buildCases } = require('./framework');
const specs = new Map([...require('./specs/reserved')].map(s => [s.id, s]));
const norm = s => String(s ?? '').replace(/\r/g, '').trim();
// Generated hidden cases (autogen.js: shape-inferred or structured inputs, expected output from the reference solutions and
// accepted only when all four languages agree). Files live in .local/curriculum-audit/generated-tests (regenerable, seeded).
const fs = require('node:fs');
const path = require('node:path');
const GEN_DIR = path.join(__dirname, '../../../../.local/curriculum-audit/generated-tests');
const { G } = require('./structgen');
const generatedFor = id => { try { const d = JSON.parse(fs.readFileSync(path.join(GEN_DIR, id + '.json'), 'utf8')); return d.cases && d.cases.length ? d : null; } catch { return null; } };
const weak = c => /^Every size or count given on the first input line/.test(c) || /^Every integer in the input has absolute value at most/.test(c) || /^The input is well formed exactly as described/.test(c);
function strengthen(item) {
  const spec = specs.get(item.masterQuestionId);
  if (!spec) {
    const gen = generatedFor(item.masterQuestionId);
    if (!gen) return item;
    const have = new Set(item.testCases.map(t => String(t.input).replace(/\s+/g, ' ').trim()));
    const added = gen.cases.filter(c => !have.has(c.input.replace(/\s+/g, ' ').trim())).map(c => ({ input: c.input, expectedOutput: c.expectedOutput, disclosure: 'protected', isHidden: true }));
    const cons = G[item.masterQuestionId]?.cons;
    const constraints = cons && (item.constraints || []).some(weak) ? cons : item.constraints;
    return { ...item, constraints, testCases: [...item.testCases, ...added] };
  }
  const fresh = buildCases(spec, item.testCases.map(t => String(t.input)));
  const added = fresh.map(c => ({ input: c.input, expectedOutput: norm(spec.oracle(c.input)) + '\n', disclosure: 'protected', isHidden: true }));
  return { ...item, constraints: spec.constraints, testCases: [...item.testCases, ...added] };
}
module.exports = { strengthen, hasSpec: id => specs.has(id), hasGenerated: id => Boolean(generatedFor(id)) };
