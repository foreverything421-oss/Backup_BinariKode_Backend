// Deterministically applies generated hidden cases + corrected constraints to a prepared item (no execution here).
const { buildCases } = require('./framework');
const specs = new Map([...require('./specs/reserved')].map(s => [s.id, s]));
const norm = s => String(s ?? '').replace(/\r/g, '').trim();
function strengthen(item) {
  const spec = specs.get(item.masterQuestionId);
  if (!spec) return item;
  const fresh = buildCases(spec, item.testCases.map(t => String(t.input)));
  const added = fresh.map(c => ({ input: c.input, expectedOutput: norm(spec.oracle(c.input)) + '\n', disclosure: 'protected', isHidden: true }));
  return { ...item, constraints: spec.constraints, testCases: [...item.testCases, ...added] };
}
module.exports = { strengthen, hasSpec: id => specs.has(id) };
