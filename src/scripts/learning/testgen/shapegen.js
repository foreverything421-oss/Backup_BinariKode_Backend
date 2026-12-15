// Shape-inferring test generator for coding questions whose input is plain lines of integers / words.
// The model is inferred ONLY from the question's existing tests + stated constraints, and generation is conservative: every
// invariant observed across all existing tests (sorted, distinct, permutation, value bounds, scalar<=n relations) is preserved,
// so generated inputs stay inside the intended input domain. Unsupported shapes return null (they need a hand-written spec).
const { rng, R } = require('./framework');

const POW = s => { const m = String(s).replace(/[,\s]/g, '').match(/^(-?)(\d+)(?:\^(\d+))?$/); if (!m) return NaN; const v = m[3] !== undefined ? Number(m[2]) ** Number(m[3]) : Number(m[2]); return m[1] ? -v : v; };
const COUNTISH = /^(n|m|k|q|t|r|c|size|len|length|count|rows|cols|e|v|number|numbers)\b/i;

// "-10^9 <= A[i] <= 10^9", "1 <= N <= 10^5", "-2147483648 <= a, b <= 2147483647", "absolute value at most 10^4"
function parseIntervals(constraints) {
  const out = [];
  for (const c of constraints || []) {
    const s = String(c).replace(/,(?=\d{3}\b)/g, '').replace(/≤/g, '<=');
    let m = s.match(/(-?[\d^]+)\s*<=\s*([^<=]+?)\s*<=\s*(-?[\d^]+)/);
    if (m) { const lo = POW(m[1]), hi = POW(m[3]); if (!isNaN(lo) && !isNaN(hi)) out.push({ lo, hi, name: m[2].trim() }); continue; }
    m = s.match(/absolute value at most\s+([\d^]+)/i);
    if (m) { const v = POW(m[1]); if (!isNaN(v)) out.push({ lo: -v, hi: v, name: 'value', abs: true }); }
  }
  return out;
}

const tok = l => l.trim().split(/\s+/).filter(Boolean);
const isInt = x => /^-?\d+$/.test(x);
const isWord = x => /^[A-Za-z]+$/.test(x);

function infer(item) {
  const tests = (item.testCases || []).map(t => String(t.input));
  if (tests.length < 3) return null;
  const endNl = tests.filter(t => t.endsWith('\n')).length * 2 >= tests.length;
  const split = t => t.replace(/\n+$/, '').split('\n');
  const rows = tests.map(split);
  const nl = rows[0].length;
  if (rows.some(r => r.length !== nl) || nl > 6) return null;
  const iv = parseIntervals(item.constraints);
  const lines = [];
  for (let j = 0; j < nl; j++) {
    const cells = rows.map(r => tok(r[j] ?? ''));
    const counts = new Set(cells.map(c => c.length));
    const flat = cells.flat();
    if (!flat.length) return null;
    const ints = flat.every(isInt), words = flat.every(isWord);
    if (!ints && !words) return null;
    const L = { j, ints, words };
    if (counts.size === 1 && cells[0].length === 1) L.kind = 'scalar';
    else if (counts.size === 1) { L.kind = 'tuple'; L.k = cells[0].length; }
    else L.kind = 'array';
    if (words && L.kind === 'array') L.kind = 'wordarr';
    if (words && L.kind === 'tuple') L.kind = 'wordtuple';
    if (words && L.kind === 'scalar') L.kind = 'word';
    if (ints) {
      const vals = flat.map(Number);
      L.omin = Math.min(...vals); L.omax = Math.max(...vals);
    } else { L.alpha = flat.some(x => /[A-Z]/.test(x)) && flat.some(x => /[a-z]/.test(x)) ? 'mixed' : flat.some(x => /[A-Z]/.test(x)) ? 'upper' : 'lower'; L.lmin = Math.min(...flat.map(x => x.length)); L.lmax = Math.max(...flat.map(x => x.length)); }
    L.cells = cells; lines.push(L);
  }
  // array length relations
  for (const L of lines) if (L.kind === 'array' || L.kind === 'wordarr') {
    L.lenMin = Math.min(...L.cells.map(c => c.length)); L.lenMax = Math.max(...L.cells.map(c => c.length));
    for (const P of lines) if (P.j < L.j && P.kind === 'scalar' && P.ints && L.cells.every((c, i) => c.length === Number(P.cells[i][0]))) { L.ref = P.j; P.count = true; break; }
    if (L.ref === undefined) { for (const P of lines) if (P.j < L.j && P.kind === 'tuple' && P.ints) for (let t = 0; t < P.k; t++) if (L.cells.every((c, i) => c.length === Number(P.cells[i][t]))) { L.ref = P.j; L.refTok = t; P.countTok = (P.countTok || []).concat(t); break; } }
  }
  const unit = L => L.cells.flat().map(Number);
  for (const L of lines) {
    if (!L.ints) continue;
    const cnt = L.count;
    const fit = iv.filter(x => x.lo <= L.omin && x.hi >= L.omax);
    const pref = fit.filter(x => (cnt ? COUNTISH.test(x.name) : (!COUNTISH.test(x.name) || /\[/.test(x.name))));
    const cands = (pref.length ? pref : cnt ? [] : fit).sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo));
    if (cands.length) { L.lo = cands[0].lo; L.hi = cands[0].hi; L.bounded = true; }
    else if (cnt) { L.lo = Math.max(L.omin, 1) > 0 ? 1 : L.omin; L.hi = Math.min(Math.max(L.omax * 10, 20), 2000); }
    else { const span = Math.max(Math.abs(L.omin), Math.abs(L.omax), 10); const p = 10 ** Math.ceil(Math.log10(span)); L.lo = L.omin < 0 ? -p : L.omin >= 1 ? 1 : 0; L.hi = p; }
    if (L.kind === 'array') {
      const arrs = L.cells.map(c => c.map(Number));
      const big = arrs.filter(a => a.length >= 3);
      if (big.length >= 2) {
        if (big.every(a => a.every((v, i) => !i || v >= a[i - 1]))) L.sorted = 'asc';
        else if (big.every(a => a.every((v, i) => !i || v <= a[i - 1]))) L.sorted = 'desc';
        if (big.every(a => new Set(a).size === a.length)) L.distinct = true;
        if (arrs.every(a => [...a].sort((x, y) => x - y).every((v, i) => v === i + 1))) L.perm = true;
        if (big.every(a => a.every(v => v === 0 || v === 1))) L.binary = true;
        if (L.sorted && L.sorted === 'asc' && big.every(a => a.every((v, i) => !i || v > a[i - 1]))) L.distinct = true;
      }
      if (L.omin >= 0 && L.lo < 0) L.lo = 0;
      if (L.omin >= 1 && L.lo < 1 && !L.bounded) L.lo = 1;
    }
    // scalar relations to array length (e.g. k <= n)
    if (L.kind === 'scalar' && !cnt) {
      const prev = lines.filter(P => P.count && P.j < L.j);
      for (const P of prev) {
        const pairs = L.cells.map((c, i) => [Number(c[0]), Number(P.cells[i][0])]);
        if (pairs.every(([s, n]) => s >= 0 && s <= n)) { L.rel = { line: P.j, lo: pairs.every(([s]) => s >= 1) ? 1 : 0, hiOff: pairs.every(([s, n]) => s < n) ? -1 : 0 }; break; }
      }
      if (!L.rel) { const arrL = lines.find(P => P.kind === 'array' && P.ints && P.j !== L.j); if (arrL && L.omin <= arrL.omin + 0 && L.omax >= arrL.omax || (arrL && L.lo <= arrL.lo && L.hi >= arrL.hi)) L.member = arrL.j; }
    }
  }
  return { endNl, lines, nl };
}

function genLine(L, r, ctx, mode, sizeCap, model) {
  if (L.kind === 'scalar' && L.ints) {
    if (L.count) return [String(ctx.counts[L.j])];
    if (L.rel) { const n = ctx.vals[L.rel.line]; const hi = Math.max(L.rel.lo, n + L.rel.hiOff); const m = r.int(0, 3); return [String(m === 0 ? L.rel.lo : m === 1 ? hi : r.int(L.rel.lo, hi))]; }
    if (L.member !== undefined && ctx.arrays[L.member] && ctx.arrays[L.member].length && r.int(0, 2)) return [String(r.pick(ctx.arrays[L.member]))];
    return [String(pickNum(L, r, mode))];
  }
  if (L.kind === 'tuple' && L.ints) return Array.from({ length: L.k }, (_, t) => String(L.countTok && L.countTok.includes(t) ? ctx.counts[`${L.j}:${t}`] : pickNum(L, r, mode)));
  if (L.kind === 'word') return [word(L, r, mode)];
  if (L.kind === 'wordtuple') return Array.from({ length: L.k }, () => word(L, r, mode));
  if (L.kind === 'wordarr') { const n = L.ref !== undefined ? ctx.refCount(L) : r.int(L.lenMin, Math.min(sizeCap, L.lenMax * 4)); return Array.from({ length: n }, () => word(L, r, mode)); }
  if (L.kind === 'array') {
    const n = L.ref !== undefined ? ctx.refCount(L) : ctx.freeLen(L);
    return arrayValues(L, n, r, mode);
  }
  return [];
}
function pickNum(L, r, mode) {
  const lo = L.lo, hi = L.hi;
  const span = hi - lo;
  switch (mode) {
    case 'min': return lo; case 'max': return hi; case 'zero': return lo <= 0 && hi >= 0 ? 0 : lo;
    case 'edge': return r.pick([lo, hi, Math.min(hi, lo + 1), Math.max(lo, hi - 1), lo <= 0 && hi >= 0 ? 0 : lo, lo <= -1 && hi >= 1 ? r.pick([-1, 1]) : lo]);
    case 'small': return r.int(lo, Math.min(hi, lo + Math.min(span, 9)));
    default: return r.int(lo, hi);
  }
}
function word(L, r, mode) {
  const lo = L.lmin, hi = Math.max(L.lmin, Math.min(L.lmax * 2, 40));
  const len = mode === 'min' ? lo : mode === 'max' ? L.lmax : r.int(lo, hi);
  const abc = L.alpha === 'upper' ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : L.alpha === 'mixed' ? 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'abcdefghijklmnopqrstuvwxyz';
  if (mode === 'same') return abc[r.int(0, abc.length - 1)].repeat(len);
  const small = mode === 'small' ? abc.slice(0, 3) : abc;
  return Array.from({ length: len }, () => small[r.int(0, small.length - 1)]).join('');
}
function arrayValues(L, n, r, mode) {
  const { lo, hi } = L;
  let v;
  if (L.perm) { v = Array.from({ length: n }, (_, i) => i + 1); if (mode !== 'asc') v = r.shuffle(v); if (mode === 'desc') v.reverse(); return v.map(String); }
  if (L.binary) v = Array.from({ length: n }, () => (mode === 'same' ? 1 : r.int(0, 1)));
  else if (L.distinct) {
    const span = hi - lo + 1;
    if (span < n) throw Error('domain too small for distinct');
    const s = new Set(); while (s.size < n) s.add(mode === 'edge' && s.size < 2 ? (s.size ? hi : lo) : r.int(lo, hi)); v = [...s];
  } else if (mode === 'same') { const x = r.int(lo, hi); v = Array(n).fill(x); }
  else if (mode === 'alt') v = Array.from({ length: n }, (_, i) => (i % 2 ? hi : lo));
  else if (mode === 'edge') v = Array.from({ length: n }, () => r.pick([lo, hi, lo <= 0 && hi >= 0 ? 0 : lo, Math.min(hi, lo + 1), Math.max(lo, hi - 1)]));
  else if (mode === 'small') v = Array.from({ length: n }, () => r.int(Math.max(lo, -3), Math.min(hi, 5)));
  else if (mode === 'dups') { const pool = Array.from({ length: Math.max(2, Math.min(4, n)) }, () => r.int(lo, hi)); v = Array.from({ length: n }, () => r.pick(pool)); }
  else v = Array.from({ length: n }, () => r.int(lo, hi));
  if (L.sorted === 'asc') v.sort((a, b) => a - b); else if (L.sorted === 'desc') v.sort((a, b) => b - a);
  else if (mode === 'asc') v.sort((a, b) => a - b); else if (mode === 'desc') v.sort((a, b) => b - a);
  return v.map(String);
}

// plan: list of [sizeClass, valueMode]; sizeClass: 'min'|'tiny'|'small'|'mid'|'big'|'stress'
const PLAN = [
  ['min', 'rand'], ['min', 'edge'], ['tiny', 'zero'], ['small', 'min'], ['small', 'max'], ['tiny', 'max'], ['tiny', 'min'], ['tiny', 'rand'], ['tiny', 'edge'], ['tiny', 'same'], ['tiny', 'small'], ['small', 'rand'], ['small', 'edge'], ['small', 'small'], ['small', 'dups'], ['small', 'asc'], ['small', 'desc'],
  ['small', 'same'], ['small', 'alt'], ['mid', 'rand'], ['mid', 'edge'], ['mid', 'small'], ['mid', 'dups'], ['mid', 'asc'], ['mid', 'desc'], ['mid', 'alt'], ['big', 'rand'], ['big', 'edge'], ['big', 'small'],
  ['small', 'rand'], ['tiny', 'rand'], ['mid', 'rand'], ['small', 'edge'], ['tiny', 'small'], ['mid', 'dups'], ['big', 'dups'], ['small', 'zero'], ['tiny', 'zero'], ['mid', 'zero'], ['small', 'min'], ['small', 'max'], ['tiny', 'max'], ['tiny', 'min'], ['mid', 'max'], ['stress', 'rand'],
  ['small', 'rand'], ['mid', 'edge'], ['tiny', 'edge'], ['small', 'dups'], ['mid', 'rand'], ['big', 'rand'], ['small', 'asc'], ['small', 'desc'],
];
const SIZES = { min: null, tiny: [2, 5], small: [6, 20], mid: [30, 200], big: [300, 2000], stress: [5000, 20000] };

function generate(model, seedKey, count, existingInputs, opts = {}) {
  const maxStress = opts.maxStress ?? 20000;
  const out = [], seen = new Set(existingInputs.map(s => s.replace(/\s+/g, ' ').trim()));
  for (let k = 0, tries = 0; out.length < count && tries < count * 8; tries++) {
    const [sz, mode] = PLAN[tries % PLAN.length];
    const r = R(rng(`${seedKey}:${tries}`.split('').reduce((h, c) => (h * 131 + c.charCodeAt(0)) >>> 0, 7)));
    const ctx = { counts: {}, vals: {}, arrays: {} };
    const rows = [];
    try {
      // sizes
      const sizeFor = L => {
        const lo = L.lo, hi = Math.min(L.hi, sz === 'stress' ? maxStress : 2000);
        if (sz === 'min') return Math.max(L.lo, L.omin >= 1 ? 1 : L.lo);
        const [a, b] = SIZES[sz];
        const c = Math.max(lo, Math.min(a, hi)), d = Math.min(hi, Math.max(b, c));
        return r.int(c, d);
      };
      for (const L of model.lines) {
        if (L.kind === 'scalar' && L.count) { ctx.counts[L.j] = sizeFor(L); ctx.vals[L.j] = ctx.counts[L.j]; }
        if (L.kind === 'tuple' && L.countTok) for (const t of L.countTok) ctx.counts[`${L.j}:${t}`] = sizeFor(L);
      }
      const used = {};
      ctx.refCount = L => (L.refTok !== undefined ? ctx.counts[`${L.ref}:${L.refTok}`] : ctx.counts[L.ref]);
      ctx.freeLen = L => { const [a, b] = sz === 'min' ? [L.lenMin, L.lenMin] : SIZES[sz]; return r.int(Math.max(a, L.lenMin), Math.max(Math.min(b, Math.max(L.lenMax * 20, 20)), Math.max(a, L.lenMin))); };
      for (const L of model.lines) {
        const cells = genLine(L, r, ctx, mode, 2000, model);
        if (L.kind === 'array') ctx.arrays[L.j] = cells.map(Number);
        rows.push(cells.join(' '));
      }
      let input = rows.join('\n') + (model.endNl ? '\n' : '');
      const key = input.replace(/\s+/g, ' ').trim();
      if (seen.has(key)) continue;
      seen.add(key); out.push({ input, tag: `${sz}/${mode}` });
    } catch (e) { continue; }
  }
  return out;
}

// every observed test must satisfy the inferred model's invariants (self-consistency check)
function conforms(model, input) {
  const rows = input.replace(/\n+$/, '').split('\n');
  if (rows.length !== model.nl) return false;
  const cnt = {};
  for (const L of model.lines) {
    const c = tok(rows[L.j] || '');
    if (L.ints) {
      const v = c.map(Number);
      if (v.some(x => x < L.lo || x > L.hi) && !(L.count)) return false;
      if (L.kind === 'array') {
        if (L.ref !== undefined) { const want = L.refTok !== undefined ? cnt[`${L.ref}:${L.refTok}`] : cnt[L.ref]; if (v.length !== want) return false; }
        if (L.sorted === 'asc' && v.some((x, i) => i && x < v[i - 1])) return false;
        if (L.sorted === 'desc' && v.some((x, i) => i && x > v[i - 1])) return false;
        if (L.distinct && new Set(v).size !== v.length) return false;
      }
      if (L.kind === 'scalar') cnt[L.j] = v[0];
      if (L.kind === 'tuple') v.forEach((x, t) => { cnt[`${L.j}:${t}`] = x; });
    }
  }
  return true;
}
module.exports = { infer, generate, conforms, parseIntervals };
