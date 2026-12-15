// Deterministic helpers for per-question test generation. Every case records its category and seed.
const crypto = require('node:crypto');
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const seedOf = (id, i) => crypto.createHash('sha256').update(`${id}#${i}`).digest().readUInt32BE(0);
const R = r => ({
  int: (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)),
  pick: a => a[Math.floor(r() * a.length)],
  shuffle: a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; },
  ints(n, lo, hi) { return Array.from({ length: n }, () => lo + Math.floor(r() * (hi - lo + 1))); },
  // strictly increasing, within [lo, hi]
  increasing(n, lo, hi) { const s = new Set(); while (s.size < n) s.add(lo + Math.floor(r() * (hi - lo + 1))); return [...s].sort((a, b) => a - b); },
  word(len, alpha = 'abcdefghijklmnopqrstuvwxyz') { let w = ''; for (let i = 0; i < len; i++) w += alpha[Math.floor(r() * alpha.length)]; return w; },
});
module.exports = { rng, seedOf, R };

// Shared by the runner and the prepared-item overlay so both build byte-identical cases.
function buildCases(spec, existingInputs) {
  const key = x => String(x).replace(/\r/g, '').trim();   // inputs differing only by surrounding whitespace are the same test
  const cases = [], seen = new Set(existingInputs.map(key));
  const add = (cat, input, seed = null) => { if (!seen.has(key(input))) { seen.add(key(input)); cases.push({ cat, input, seed }); } };
  for (const e of spec.edge) add(e.cat, e.input);
  spec.gens.forEach((g, gi) => { for (let i = 0; i < g.n; i++) { const seed = seedOf(spec.id, gi * 1000 + i); add(g.cat, g.fn(R(rng(seed)), i), seed); } });
  return cases;
}
module.exports.buildCases = buildCases;
