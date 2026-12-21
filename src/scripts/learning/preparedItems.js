// Prepared specs + deterministic, auditable fixes applied ONLY to internally authored originals not yet imported:
//  1. missing constraints  -> derived from the real test data (size and value bounds rounded up to a power of ten)
//  2. difficulty score outside its label band -> moved to the nearest value inside the band (public label unchanged)
//  3. duplicate test inputs -> exact duplicates (same expected output) removed; conflicting duplicates throw
const { getAllAuthoredMasterItems } = require('../question-manager/batches/masterBankBatchRunner');
const taxonomy = require('../../shared/config/learning/taxonomy.v1.json');

const pow10 = x => { let p = 10; while (p < x) p *= 10; return p; };
function deriveConstraints(item) {
  let maxCount = 0, maxAbs = 0;
  for (const t of item.testCases || []) {
    const lines = String(t.input || '').split('\n');
    for (const tok of (lines[0] || '').split(/\s+/)) if (/^-?\d+$/.test(tok)) maxCount = Math.max(maxCount, Math.abs(Number(tok)));
    for (const line of lines) for (const tok of line.split(/\s+/)) if (/^-?\d+$/.test(tok)) maxAbs = Math.max(maxAbs, Math.abs(Number(tok)));
  }
  const out = [];
  if (maxCount > 0) out.push(`Every size or count given on the first input line (such as n, m or q) satisfies 1 <= value <= ${pow10(maxCount).toLocaleString('en-US')}.`);
  out.push(`Every integer in the input has absolute value at most ${Math.min(1e9, pow10(Math.max(maxAbs, 10))).toLocaleString('en-US')}.`);
  out.push('The input is well formed exactly as described in the input format.');
  return out;
}
function fix(item) {
  const internal = item.provenance?.source === 'original_binarikode' && item.provenance?.license === 'internal_original';
  if (!internal) return item;
  const out = { ...item };
  if (out.kind !== 'mcq' && (!Array.isArray(out.constraints) || !out.constraints.length)) out.constraints = deriveConstraints(out);
  if (out.learning && out.difficulty) {
    const band = taxonomy.difficultyBands.find(b => b.label === out.difficulty);
    const s = out.learning.difficultyScore;
    if (band && (s < band.min || s > band.max)) out.learning = { ...out.learning, difficultyScore: s < band.min ? band.min : band.max };
  }
  if (out.kind !== 'mcq' && Array.isArray(out.testCases)) {
    const seen = new Map(); const kept = [];
    for (const t of out.testCases) {
      const k = String(t.input ?? '');
      if (!seen.has(k)) { seen.set(k, t.expectedOutput); kept.push(t); }
      else if (seen.get(k) !== t.expectedOutput) throw Error(`${out.masterQuestionId}: conflicting duplicate input`);
    }
    if (kept.length !== out.testCases.length) out.testCases = kept;
  }
  return out;
}
const { strengthen } = require('./testgen/apply');
const getBaseItems = () => getAllAuthoredMasterItems().map(fix);          // before test strengthening
// Reserved-pool re-assignment (reservedCodingPlan.v1.json): pending internal originals, never publicly visible, move to the assessment pool.
let RESERVE = new Set();
try { RESERVE = new Set(require('../../shared/config/learning/reservedCodingPlan.v1.json').moveToReserved); } catch { /* plan not generated yet */ }
const reserveMove = item => {
  if (!RESERVE.has(item.masterQuestionId)) return item;
  const foundation = item.learning.stage === 'foundation';
  return { ...item, isAssessmentOnly: true, learning: { ...item.learning, pool: 'reserved_assessment',
    usage: foundation ? ['diagnostic-assessment', 'foundation-assessment', 'topic-assessment'] : ['diagnostic-assessment', 'topic-assessment', 'promotion-assessment'] } };
};
const getPreparedItems = () => getBaseItems().map(strengthen).map(reserveMove);

module.exports = { getPreparedItems, getBaseItems, deriveConstraints };
