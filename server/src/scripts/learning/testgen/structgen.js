// Problem-specific input generators for questions whose input is structured (trees, graphs, operation sequences, text).
// Each entry returns a valid input string for (rng, tier) and (where the stored constraints are only derived from test data)
// the REAL intended constraints. Validity is the generator's job; expected output still comes from the reference solutions
// and a candidate is kept only if all four languages agree (autogen.js).
const { rng, R } = require('./framework');

const TIERS = ['min', 'tiny', 'tiny', 'small', 'small', 'small', 'mid', 'mid', 'big', 'edge', 'tiny', 'small', 'mid', 'small', 'big', 'tiny'];
// size inside [lo, hi] for a tier; "big" stays well below hi so inputs remain modest.
const sz = (r, tier, lo, hi, bigCap = 400) => {
  const cap = Math.min(hi, bigCap);
  switch (tier) {
    case 'min': return lo;
    case 'edge': return r.int(0, 1) ? lo : Math.min(hi, cap);
    case 'tiny': return r.int(lo, Math.min(cap, lo + 2));
    case 'small': return r.int(Math.min(cap, lo + 1), Math.min(cap, Math.max(lo + 1, 12)));
    case 'mid': return r.int(Math.min(cap, 15), Math.min(cap, 60));
    default: return r.int(Math.min(cap, 80), cap);
  }
};
const L = '\n';
const ints = (r, n, lo, hi) => Array.from({ length: n }, () => r.int(lo, hi));
const word = (r, n, abc = 'abcdefghijklmnopqrstuvwxyz') => Array.from({ length: n }, () => abc[r.int(0, abc.length - 1)]).join('');
const dec = (r, lo, hi, d) => { const k = 10 ** d; return (r.int(Math.round(lo * k), Math.round(hi * k)) / k).toFixed(r.int(0, d)); };
const distinct = (r, n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(r.int(lo, hi)); return [...s]; };

// ---- trees (level-order tokens, trailing nulls trimmed)
function buildTree(r, n, shape, vals) {
  const nodes = vals.slice(0, n).map(v => ({ v, l: null, r: null }));
  if (!n) return null;
  const free = [[nodes[0], 'l'], [nodes[0], 'r']];
  for (let i = 1; i < n; i++) {
    let idx;
    if (shape === 'left') idx = free.findIndex(f => f[1] === 'l'); else if (shape === 'right') idx = free.findIndex(f => f[1] === 'r');
    else if (shape === 'complete') idx = 0; else idx = r.int(0, free.length - 1);
    const [p, side] = free.splice(idx, 1)[0]; p[side] = nodes[i]; free.push([nodes[i], 'l'], [nodes[i], 'r']);
  }
  return nodes[0];
}
function bstTree(r, n, lo, hi, order) {
  const vs = distinct(r, n, lo, hi); if (order === 'asc') vs.sort((a, b) => a - b); else if (order === 'desc') vs.sort((a, b) => b - a);
  let root = null;
  const ins = (t, v) => { if (!t) return { v, l: null, r: null }; if (v < t.v) t.l = ins(t.l, v); else t.r = ins(t.r, v); return t; };
  for (const v of vs) root = ins(root, v);
  return root;
}
function serialize(root, nul = 'N') {
  const out = [], q = [root];
  while (q.length) { const t = q.shift(); if (!t) { out.push(nul); continue; } out.push(String(t.v)); q.push(t.l, t.r); }
  while (out.length && out[out.length - 1] === nul) out.pop();
  return out;
}
const SHAPES = ['random', 'random', 'left', 'right', 'complete', 'random'];
const tree = (r, tier, { lo = -100, hi = 100, maxN = 60, minN = 0, nul = 'N', dist = false } = {}) => {
  const n = sz(r, tier, minN, maxN, maxN);
  const vals = dist ? distinct(r, Math.max(n, 1), lo, hi) : ints(r, n, tier === 'edge' ? Math.max(lo, -3) : lo, tier === 'edge' ? Math.min(hi, 3) : hi);
  return { n, tokens: serialize(buildTree(r, n, r.pick(SHAPES), vals), nul) };
};
const bst = (r, tier, { lo = -100, hi = 100, maxN = 60, minN = 0, nul = 'N' } = {}) => {
  const n = sz(r, tier, minN, Math.min(maxN, hi - lo + 1), maxN);
  const t = bstTree(r, n, lo, hi, r.pick(['rand', 'rand', 'asc', 'desc']));
  return { n, tokens: serialize(t, nul), root: t };
};
const treeLines = tk => (tk.length ? `${tk.length}${L}${tk.join(' ')}` : '0');

// ---- graphs
function edges(r, n, m, { directed = false, weighted = false, w = [1, 20], connected = false, simple = true, self = false } = {}) {
  const set = new Set(), out = [];
  const add = (u, v) => {
    if (u === v && !self) return false;
    const key = directed ? `${u},${v}` : `${Math.min(u, v)},${Math.max(u, v)}`;
    if (simple && set.has(key)) return false;
    set.add(key); out.push(weighted ? [u, v, r.int(w[0], w[1])] : [u, v]); return true;
  };
  if (connected) for (let i = 1; i < n; i++) add(r.int(0, i - 1), i);
  let guard = 0; const maxM = directed ? n * (n - 1) : n * (n - 1) / 2;
  while (out.length < Math.min(m, simple ? maxM : m) && guard++ < m * 20 + 50) add(r.int(0, n - 1), r.int(0, n - 1));
  return r.shuffle(out);
}
const edgeLines = es => es.map(e => e.join(' ')).join(L);

// ---- operation sequences
const opsSeq = (r, q, table) => Array.from({ length: q }, () => { const [name, arg] = r.pick(table); return arg ? `${name} ${arg(r)}` : name; });

const G = {}; // id -> { cons?, gen(r, tier, item) }
const def = (id, gen, cons) => { G['mq_' + id] = { gen, cons }; };
const E = (s, nl) => s + (nl ? L : '');

// ======== foundation / text / numeric ========
def('foundation-rectangle-perimeter-area', (r, t) => `${dec(r, 0.01, 10000, 2)} ${dec(r, 0.01, 10000, 2)}`);
def('foundation-celsius-to-fahrenheit', (r, t) => (t === 'edge' ? r.pick(['-273.15', '1000', '-273', '0.5', '999.9']) : dec(r, -273.15, 1000, 1)));
def('fd-var-simple-interest', (r, t) => `${r.int(0, 10 ** 7)} ${dec(r, 0, 100, 2)} ${dec(r, 0, 50, 2)}`);
const PRINT = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?+-=%*/()_';
const line = (r, n, abc = PRINT) => { const s = word(r, n, abc); return s; };
def('fd-io-read-full-line', (r, t) => { const n = sz(r, t, 1, 100); let s = line(r, n); s = s.replace(/^ +| +$/g, 'x'); return s || 'x'; });
def('fd-io-decimal-three-places', (r) => dec(r, 0.1, 1000, 2));
def('fd-io-csv-triple', (r) => `${word(r, 2, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')}${String(r.int(0, 99)).padStart(2, '0')} ${r.pick([0, 100, r.int(1, 99), r.int(1, 99)])} ${r.pick(['A', 'B', 'C', 'D', 'E', 'F', 'S'])}`);
const wordsLower = (r, n, lo, hi) => Array.from({ length: n }, () => word(r, r.int(lo, hi), 'abcde'));
def('bg-str-longest-common-prefix', (r, t) => {
  const k = sz(r, t, 1, 50, 50), pre = word(r, r.int(0, 6), 'abc');
  const ws = Array.from({ length: k }, () => (r.int(0, 3) ? pre : '') + word(r, r.int(1, 8), 'abc'));
  return `${k}${L}${ws.join(L)}`;
});
def('bg-str-count-vowels-consonants', (r, t) => line(r, sz(r, t, 1, 10000, 300), 'abcdefghijklmnopqrstuvwxyzAEIOUXYZ0123456789 !+.'));
def('bg-str-toggle-case', (r, t) => line(r, sz(r, t, 1, 10000, 300), 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -_+!?'));
def('bg-str-remove-spaces', (r, t) => { const s = line(r, sz(r, t, 1, 10000, 300), 'abcdefgXYZ019   _'); return /\S/.test(s) ? s : s + 'q'; });
def('bg-fund-char-classification', (r) => String.fromCharCode(r.pick([33, 126, 48, 57, 65, 90, 97, 122, r.int(33, 126), r.int(33, 126), r.int(33, 126)])));
def('bg-str-remove-duplicates', (r, t) => line(r, sz(r, t, 1, 100000, 400), 'abcdefghijABCDEFGHIJ0123456789!#$'));
def('bg-str-count-words', (r, t) => (t === 'min' && r.int(0, 1) ? '' : line(r, sz(r, t, 1, 10000, 300), 'abcdeFG12   \t')));
def('bg-str-reverse-word-order', (r, t) => { const s = line(r, sz(r, t, 1, 2000, 300), 'abcdeFG12   '); return /\S/.test(s) ? s : s + 'z'; });
def('bg-str-char-frequency', (r, t) => line(r, sz(r, t, 1, 100000, 400), 'abcdzZAB0189'));

// ======== lists / numeric ========
def('linked-list-cycle', (r, t) => { const n = sz(r, t, 0, 10000, 300); if (!n) return '0 -1'; return `${n} ${r.int(0, 1) ? -1 : r.int(0, n - 1)}${L}${ints(r, n, -100000, 100000).join(' ')}`; });
def('add-two-numbers', (r, t) => { const n = sz(r, t, 1, 100, 100), m = sz(r, t === 'min' ? 'tiny' : t, 1, 100, 100); const d = (k) => (r.int(0, 3) === 0 ? Array(k).fill(9) : ints(r, k, 0, 9)); return `${n} ${m}${L}${d(n).join(' ')}${L}${d(m).join(' ')}`; });
def('intersection-of-two-linked-lists', (r, t) => {
  const s = r.int(0, 3) === 0 ? 0 : sz(r, t, 1, 30, 30), a = ints(r, sz(r, t, 1, 30, 30), -100, 100), b = ints(r, sz(r, t, 1, 30, 30), -100, 100), suf = ints(r, s, -100, 100);
  const A = a.concat(suf), B = b.concat(suf);
  return `${A.length} ${B.length}${L}${A.join(' ')}${L}${B.join(' ')}`;
}, ['1 <= length of each list <= 10^4 (inputs here use at most 60)', '-100 <= value <= 100', 'The two lists share (by value) a common suffix, possibly empty; the answer is the first value of that suffix or NONE.']);
def('evaluate-reverse-polish-notation', (r, t) => {
  const nOps = sz(r, t, 0, 40, 40); const mk = (k) => { if (k === 0) return { v: r.int(-200, 200), s: [] }; return null; };
  const rec = (leaves) => {
    if (leaves === 1) { const v = r.int(-200, 200); return { v, s: [String(v)] }; }
    for (let g = 0; g < 30; g++) {
      const a = r.int(1, leaves - 1), A = rec(a), B = rec(leaves - a), op = r.pick(['+', '-', '*', '/']);
      let v; if (op === '+') v = A.v + B.v; else if (op === '-') v = A.v - B.v; else if (op === '*') v = A.v * B.v; else { if (B.v === 0) continue; v = Math.trunc(A.v / B.v); }
      if (Math.abs(v) > 2 ** 30) continue; return { v, s: [...A.s, ...B.s, op] };
    }
    const v = r.int(-200, 200); return { v, s: [String(v)] };
  };
  const e = rec(nOps + 1); return `${e.s.length}${L}${e.s.join(' ')}`;
}, ['1 <= number of tokens <= 10^4 (inputs here use at most 81)', 'Tokens are integers in [-200, 200] or one of + - * /; division truncates toward zero; the expression is valid, never divides by zero, and every intermediate value fits in 32 bits.']);
def('task-scheduler', (r, t) => { const m = sz(r, t, 1, 10000, 300), k = ['AB', 'ABC', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'A'][r.int(0, 3)]; return `${m} ${r.int(0, t === 'edge' ? 100 : 6)}${L}${word(r, m, k)}`; });
def('find-k-closest-elements', (r, t) => { const n = sz(r, t, 1, 10000, 300), a = ints(r, n, -100, 100).sort((x, y) => x - y); return `${n} ${r.int(1, n)} ${r.int(-150, 150)}${L}${a.join(' ')}`; });
def('replace-words', (r, t) => {
  const k = sz(r, t, 1, 100, 20), roots = [...new Set(wordsLower(r, k, 1, 4))], words = wordsLower(r, sz(r, t, 1, 100, 60), 1, 8);
  return `${roots.length}${L}${roots.join(' ')}${L}${words.join(' ')}`;
});
def('number-of-1-bits', (r, t) => String(t === 'edge' ? r.pick([0, 1, 2 ** 62 - 1, 2 ** 31, 2 ** 31 - 1, 2 ** 32 - 1]) : (BigInt(r.int(0, 2 ** 30 - 1)) * BigInt(r.int(1, 2 ** 30)) * BigInt(r.int(1, 2 ** 30)) >> BigInt(r.int(0, 30)) & ((1n << 62n) - 1n)).toString()));
def('decode-ways', (r, t) => { const n = sz(r, t, 1, 80, 80); let s = ''; for (let i = 0; i < n; i++) s += r.pick(['1', '2', '1', '2', '0', '6', '7', '3', String(r.int(0, 9))]); return s; }, ['1 <= |s| <= 80', 's consists of decimal digits and may contain leading zeros']);
def('matrix-chain-multiplication', (r, t) => { const m = sz(r, t, 2, 100, 40); return `${m}${L}${ints(r, m, 1, 100).join(' ')}`; }, ['2 <= m <= 100 (inputs here use at most 40)', '1 <= p[i] <= 100']);
def('n-queens', (r) => String(r.int(1, 10)), ['1 <= n <= 10']);

// ======== operation-sequence designs ========
const N = r => r.int(-1000, 1000);
const opsFor = (table, qmax, extra = []) => (r, t) => { const q = sz(r, t, 1, qmax, 120); return [String(q), ...opsSeq(r, q, table), ...extra].join(L); };
def('int-stack-min-stack', opsFor([['PUSH', N], ['PUSH', N], ['POP'], ['TOP'], ['MIN']], 1000), ['1 <= q <= 1000', '-1000 <= x <= 1000', 'TOP, POP and MIN are only issued on a non-empty stack']);
// ensure min-stack validity: regenerate ops tracking size
G.mq_int_stack_min_stack_fix = null;
G['mq_int-stack-min-stack'].gen = (r, t) => { const q = sz(r, t, 1, 1000, 120); let size = 0; const out = []; for (let i = 0; i < q; i++) { const c = size ? r.pick(['PUSH', 'PUSH', 'POP', 'TOP', 'MIN']) : 'PUSH'; if (c === 'PUSH') { out.push(`PUSH ${N(r)}`); size++; } else { out.push(c); if (c === 'POP') size--; } } return [String(q), ...out].join(L); };
def('int-sq-implement-stack', opsFor([['PUSH', N], ['PUSH', N], ['POP'], ['TOP'], ['SIZE']], 1000), ['1 <= q <= 1000', '-1000 <= x <= 1000']);
def('int-sq-implement-queue', opsFor([['ENQUEUE', N], ['ENQUEUE', N], ['DEQUEUE'], ['FRONT'], ['SIZE']], 1000), ['1 <= q <= 1000', '-1000 <= x <= 1000']);
def('implement-queue-using-stacks', opsFor([['PUSH', N], ['PUSH', N], ['POP'], ['PEEK'], ['EMPTY']], 1000), ['1 <= q <= 1000', '-1000 <= x <= 1000']);
def('implement-stack-using-queues', opsFor([['PUSH', N], ['PUSH', N], ['POP'], ['TOP'], ['EMPTY']], 1000), ['1 <= q <= 1000', '-1000 <= x <= 1000']);
def('int-ll-implement-singly', opsFor([['PUSH_BACK', N], ['PUSH_FRONT', N], ['DEL_VAL', r => r.int(-5, 5)], ['PUSH_BACK', r => r.int(-5, 5)], ['PRINT']], 500), ['1 <= q <= 500', '-1000 <= x <= 1000']);
def('int-ll-implement-doubly', opsFor([['PUSH_BACK', N], ['PUSH_FRONT', N], ['POP_FRONT'], ['POP_BACK'], ['PRINT_FWD'], ['PRINT_REV']], 500), ['1 <= q <= 500', '-1000 <= x <= 1000']);
def('int-heap-implement-min', opsFor([['PUSH', N], ['PUSH', N], ['POP'], ['PEEK']], 1000), ['1 <= q <= 1000', '-10^9 <= x <= 10^9']);
def('int-heap-implement-max', opsFor([['PUSH', N], ['PUSH', N], ['POP'], ['PEEK']], 1000), ['1 <= q <= 1000', '-10^9 <= x <= 10^9']);
def('design-circular-queue', (r, t) => { const k = r.int(1, 8), q = sz(r, t, 1, 300, 120); return [`${k} ${q}`, ...opsSeq(r, q, [['ENQ', r => r.int(0, 1000)], ['ENQ', r => r.int(0, 1000)], ['DEQ'], ['FRONT'], ['REAR'], ['EMPTY'], ['FULL']])].join(L); }, ['1 <= k <= 1000', '1 <= q <= 3000', '0 <= x <= 1000']);
def('adv-trie-prefix-count', (r, t) => { const q = sz(r, t, 1, 500, 120), w = () => word(r, r.int(1, 5), 'abc'); return [String(q), ...opsSeq(r, q, [['ADD', w], ['ADD', w], ['FIND', w], ['PREF', () => word(r, r.int(1, 3), 'abc')]])].join(L); }, ['1 <= q <= 500', 'words are 1-5 lowercase letters']);
def('design-add-and-search-words-data-structure', (r, t) => { const q = sz(r, t, 1, 500, 120), w = () => word(r, r.int(1, 4), 'abc'), p = () => word(r, r.int(1, 4), 'abc.'); return [String(q), ...opsSeq(r, q, [['ADD', w], ['ADD', w], ['SEARCH', p], ['SEARCH', w]])].join(L); }, ['1 <= q <= 500', 'words are 1-4 lowercase letters; search patterns may contain "."']);
def('adv-dsu-implement', (r, t) => { const n = sz(r, t, 1, 200, 40), q = sz(r, t, 1, 500, 120), v = () => r.int(0, n - 1); return [`${n} ${q}`, ...opsSeq(r, q, [['U', () => `${v()} ${v()}`], ['C', () => `${v()} ${v()}`], ['S', v]])].join(L); }, ['1 <= n <= 200', '1 <= q <= 500']);
def('adv-dsu-accounts-components', (r, t) => { const n = sz(r, t, 1, 200, 40), q = sz(r, t, 1, 500, 120), v = () => r.int(0, n - 1); return [`${n} ${q}`, ...opsSeq(r, q, [['UNION', () => `${v()} ${v()}`], ['UNION', () => `${v()} ${v()}`], ['QUERY']])].join(L); }, ['1 <= n <= 200', '1 <= q <= 500']);
const rangeGen = (ops, qmax = 500) => (r, t) => { const n = sz(r, t, 1, 200, 60), q = sz(r, t, 1, qmax, 120), a = ints(r, n, -1000, 1000); const lr = () => { const l = r.int(0, n - 1); return `${l} ${r.int(l, n - 1)}`; }; return [`${n} ${q}`, a.join(' '), ...opsSeq(r, q, ops(n, lr))].join(L); };
const RNG_CONS = ['1 <= n <= 200', '1 <= q <= 500', '-1000 <= values <= 1000'];
def('adv-range-implement-segtree', rangeGen((n, lr) => [['Q', lr], ['U', () => `${r0(n)} ${r1()}`], ['Q', lr]]), RNG_CONS);
let rr = null; const r0 = n => rr.int(0, n - 1), r1 = () => rr.int(-1000, 1000);
// the closures above need the rng: wrap generators so rr is set per call
for (const id of ['adv-range-implement-segtree']) { const g = G['mq_' + id].gen; G['mq_' + id].gen = (r, t) => { rr = r; return g(r, t); }; }
const withR = (id, ops, qmax, cons) => { G['mq_' + id] = { cons, gen: (r, t) => { const n = sz(r, t, 1, 200, 60), q = sz(r, t, 1, qmax, 120), a = ints(r, n, -1000, 1000); const lr = () => { const l = r.int(0, n - 1); return `${l} ${r.int(l, n - 1)}`; }; const idx = () => r.int(0, n - 1), val = () => r.int(-1000, 1000); return [`${n} ${q}`, a.join(' '), ...opsSeq(r, q, ops({ lr, idx, val }))].join(L); } }; };
withR('adv-range-implement-segtree', ({ lr, idx, val }) => [['Q', lr], ['U', () => `${idx()} ${val()}`], ['Q', lr]], 500, RNG_CONS);
withR('range-sum-query-mutable', ({ lr, idx, val }) => [['Q', lr], ['U', () => `${idx()} ${val()}`], ['Q', lr]], 500, RNG_CONS);
withR('adv-range-rmq-min', ({ lr, idx, val }) => [['Q', lr], ['U', () => `${idx()} ${val()}`], ['Q', lr]], 500, RNG_CONS);
withR('adv-range-rmq-max', ({ lr, idx, val }) => [['Q', lr], ['U', () => `${idx()} ${val()}`], ['Q', lr]], 500, RNG_CONS);
withR('adv-range-implement-fenwick', ({ idx, val }) => [['SUM', idx], ['ADD', () => `${idx()} ${val()}`], ['SUM', idx]], 500, RNG_CONS);
withR('adv-range-lazy-prop', ({ lr, val }) => [['SUM', lr], ['ADD', () => `${lr()} ${val()}`], ['SUM', lr]], 500, RNG_CONS);
def('adv-seg-range-sum-mutable', (r, t) => { const n = sz(r, t, 1, 200, 60), q = sz(r, t, 1, 500, 120), a = ints(r, n, -1000, 1000); const lr = () => { const l = r.int(0, n - 1); return `${l} ${r.int(l, n - 1)}`; }; return [`${n} ${q}`, a.join(' '), ...Array.from({ length: q }, () => (r.int(0, 1) ? `2 ${lr()}` : `1 ${r.int(0, n - 1)} ${r.int(-1000, 1000)}`))].join(L) + L; }, RNG_CONS);
def('adv-range-sum-after-updates', (r, t) => { const n = sz(r, t, 1, 200, 60), u = sz(r, t, 0, 300, 60), q = sz(r, t, 0, 300, 60), a = ints(r, n, -1000, 1000); const lr = () => { const l = r.int(0, n - 1); return `${l} ${r.int(l, n - 1)}`; }; return [`${n} ${u} ${q}`, a.join(' '), ...Array.from({ length: u }, () => `${lr()} ${r.int(-1000, 1000)}`), ...Array.from({ length: q }, lr)].join(L); }, ['1 <= n <= 200', '0 <= u, q <= 300', '-1000 <= values <= 1000']);
def('int-prefix-range-queries', (r, t) => { const n = sz(r, t, 1, 500, 120), q = sz(r, t, 1, 500, 120); const lr = () => { const l = r.int(0, n - 1); return `${l} ${r.int(l, n - 1)}`; }; return [`${n} ${q}`, ints(r, n, -10000, 10000).join(' '), ...Array.from({ length: q }, lr)].join(L); }, ['1 <= n, q <= 500', '-10000 <= A[i] <= 10000']);

// ======== trees ========
const TREE_CONS = ['0 <= number of nodes <= 100', '-100 <= node value <= 100', 'The tree is given in level-order with N for a missing child and trailing N omitted'];
const single = (id, opts, nul = 'N', cons = TREE_CONS, minN = 0) => def(id, (r, t) => { const x = tree(r, t, { ...opts, nul, minN }); return treeLines(x.tokens); }, cons);
for (const id of ['balanced-binary-tree', 'diameter-of-binary-tree', 'binary-tree-right-side-view', 'flatten-binary-tree-to-linked-list', 'serialize-and-deserialize-binary-tree']) single(id, {}, 'N');
for (const id of ['binary-tree-inorder-traversal', 'binary-tree-preorder-traversal', 'binary-tree-postorder-traversal']) single(id, {}, 'null');
single('minimum-depth-of-binary-tree', {}, 'null');
single('symmetric-tree', {}, 'null');
def('same-tree', (r, t) => { const a = tree(r, t, { nul: 'null', maxN: 30 }); const b = r.int(0, 1) ? a : tree(r, t, { nul: 'null', maxN: 30 }); return `${a.tokens.length} ${b.tokens.length}${L}${a.tokens.join(' ')}${L}${b.tokens.join(' ')}`; }, ['0 <= nodes of each tree <= 100', '-100 <= value <= 100']);
def('binary-tree-maximum-path-sum', (r, t) => { const x = tree(r, t, { minN: 1, lo: -100, hi: 100 }); return `${x.tokens.length}${L}${x.tokens.join(' ')}`; }, ['1 <= number of nodes <= 100', '-100 <= node value <= 100']);
def('path-sum', (r, t) => {
  const x = tree(r, t, {}); const tk = x.tokens;
  const sums = []; // parse level-order tokens, collect root-to-leaf sums
  if (tk.length) { const nodes = tk.map(v => (v === 'N' ? null : { v: Number(v), l: null, r: null })); const q = [nodes[0]]; let i = 1; while (q.length && i < nodes.length) { const n = q.shift(); if (!n) continue; n.l = nodes[i++] || null; n.r = i < nodes.length ? nodes[i++] || null : null; q.push(n.l, n.r); } const go = (n, s0) => { if (!n) return; const s1 = s0 + n.v; if (!n.l && !n.r) sums.push(s1); go(n.l, s1); go(n.r, s1); }; go(nodes[0], 0); }
  const tgt = sums.length && r.int(0, 1) ? r.pick(sums) : r.int(-150, 300);
  return `${tk.length} ${tgt}${L}${tk.join(' ')}`;
}, TREE_CONS.concat(['-300 <= targetSum <= 300']));
def('search-in-a-binary-search-tree', (r, t) => { const x = bst(r, t, { minN: 1, maxN: 40 }); const v = x.tokens.length && r.int(0, 1) ? Number(r.pick(x.tokens.filter(s => s !== 'N'))) : r.int(-100, 100); return `${x.tokens.length} ${v}${L}${x.tokens.join(' ')}`; }, ['1 <= number of nodes <= 100', 'Distinct values in [-100, 100]; the tree is a valid BST']);
def('insert-into-a-binary-search-tree', (r, t) => { const x = bst(r, t, { minN: 0, maxN: 40 }); const present = new Set(x.tokens); let v = r.int(-100, 100); while (present.has(String(v))) v = r.int(-100, 100); return x.tokens.length ? `${x.tokens.length} ${v}${L}${x.tokens.join(' ')}` : `0 ${v}`; }, ['0 <= number of nodes <= 100', 'Distinct values in [-100, 100]; val is not already in the tree']);
def('delete-node-in-a-bst', (r, t) => { const x = bst(r, t, { minN: 1, maxN: 40 }); const vals = x.tokens.filter(s => s !== 'N'); const key = r.int(0, 3) ? Number(r.pick(vals)) : r.int(-100, 100); return `${x.tokens.length} ${key}${L}${x.tokens.join(' ')}`; }, ['1 <= number of nodes <= 100', 'Distinct values in [-100, 100]; the tree is a valid BST']);
def('kth-smallest-element-in-a-bst', (r, t) => { const x = bst(r, t, { minN: 1, maxN: 40 }); const cnt = x.tokens.filter(s => s !== 'N').length; return `${x.tokens.length} ${r.int(1, cnt)}${L}${x.tokens.join(' ')}`; }, ['1 <= k <= number of nodes <= 100', 'Distinct values in [-100, 100]; the tree is a valid BST']);
def('lowest-common-ancestor-of-a-binary-tree', (r, t) => { const x = tree(r, t, { minN: 1, maxN: 40, dist: true, lo: -100, hi: 100 }); const vals = x.tokens.filter(s => s !== 'N').map(Number); return `${x.tokens.length} ${r.pick(vals)} ${r.pick(vals)}${L}${x.tokens.join(' ')}`; }, ['2 <= number of nodes <= 100 (1 allowed)', 'Distinct values in [-100, 100]; p and q exist in the tree']);
def('all-nodes-distance-k-in-binary-tree', (r, t) => { const x = tree(r, t, { minN: 1, maxN: 40, dist: true, lo: 0, hi: 100 }); const vals = x.tokens.filter(s => s !== 'N').map(Number); return `${x.tokens.length} ${r.pick(vals)} ${r.int(0, 8)}${L}${x.tokens.join(' ')}`; }, ['1 <= number of nodes <= 100', 'Distinct values in [0, 100]; target exists; 0 <= k <= 100']);
def('recover-binary-search-tree', (r, t) => { const x = bst(r, t, { minN: 2, maxN: 30 }); const toks = x.tokens.slice(), idx = toks.map((s, i) => (s !== 'N' ? i : -1)).filter(i => i >= 0); const a = r.pick(idx); let b = r.pick(idx); while (b === a && idx.length > 1) b = r.pick(idx); [toks[a], toks[b]] = [toks[b], toks[a]]; return `${toks.length}${L}${toks.join(' ')}`; }, ['2 <= number of nodes <= 100', 'A valid BST with distinct values in which exactly two values were swapped']);
def('construct-binary-tree-from-preorder-and-inorder-traversal', (r, t) => { const n = sz(r, t, 1, 60, 60); const root = buildTree(r, n, r.pick(SHAPES), distinct(r, n, -100, 100)); const pre = [], ino = []; const go = (x) => { if (!x) return; pre.push(x.v); go(x.l); ino.push(x.v); go(x.r); }; go(root); return `${n}${L}${pre.join(' ')}${L}${ino.join(' ')}`; }, ['1 <= n <= 100', 'Distinct values in [-100, 100]; the traversals come from one binary tree']);

// ======== graphs ========
const GRAPH_C = ['1 <= n <= 1000', '0 <= m <= 5000', 'Vertices are numbered 0..n-1', 'No self-loops or parallel edges'];
const gSizes = (r, t, nmax = 60) => { const n = sz(r, t, 1, nmax, nmax), maxM = n * (n - 1) / 2; return { n, m: Math.min(r.int(0, Math.min(maxM, n * 2)), 300) }; };
def('int-graph-adj-list', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m}${L}${edgeLines(edges(r, n, m))}`; }, GRAPH_C);
def('int-graph-bfs-traversal', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m} ${r.int(0, n - 1)}${L}${edgeLines(edges(r, n, m))}`; }, GRAPH_C.concat(['0 <= s < n']));
def('int-graph-dfs-traversal', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m} ${r.int(0, n - 1)}${L}${edgeLines(edges(r, n, m))}`; }, GRAPH_C.concat(['0 <= s < n']));
def('int-graph-bfs-distances', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m} ${r.int(0, n - 1)}${L}${edgeLines(edges(r, n, m))}`; }, GRAPH_C.concat(['0 <= s < n']));
def('int-graph-cycle-undirected', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m}${L}${edgeLines(edges(r, n, m))}`; }, GRAPH_C);
def('int-graph-cycle-directed', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m}${L}${edgeLines(edges(r, n, m, { directed: true }))}`; }, GRAPH_C);
def('int-graph-connected-components', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m}${L}${edgeLines(edges(r, n, m))}`; }, GRAPH_C);
def('adv-graph-kosaraju-scc', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m}${L}${edgeLines(edges(r, n, m, { directed: true }))}`; }, GRAPH_C);
def('adv-graph-mst-kruskal', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m}${L}${edgeLines(edges(r, n, m, { weighted: true, w: [1, 1000] }))}`; }, GRAPH_C.concat(['1 <= w <= 1000', 'The graph may be disconnected (the reference defines the output)']));
def('adv-graph-dijkstra', (r, t) => { const { n, m } = gSizes(r, t); return `${n} ${m} ${r.int(0, n - 1)}${L}${edgeLines(edges(r, n, m, { directed: r.int(0, 1) === 1, weighted: true, w: [1, 1000] }))}`; }, GRAPH_C.concat(['0 <= s < n', '1 <= w <= 1000']));
def('adv-graph-bellman-ford', (r, t) => { const { n, m } = gSizes(r, t, 30); return `${n} ${m} ${r.int(0, n - 1)}${L}${edgeLines(edges(r, n, m, { directed: true, weighted: true, w: [-5, 20] }))}`; }, GRAPH_C.concat(['0 <= s < n', '-5 <= w <= 20 (negative cycles allowed)']));
def('adv-graph-floyd-warshall', (r, t) => { const { n, m } = gSizes(r, t, 30); return `${n} ${m}${L}${edgeLines(edges(r, n, m, { directed: r.int(0, 1) === 1, weighted: true, w: [1, 100] }))}`; }, ['1 <= n <= 100', '0 <= m <= 1000', '1 <= w <= 100', 'No self-loops']);
def('number-of-provinces-dsu', (r, t) => { const n = sz(r, t, 1, 40, 40); const m = Array.from({ length: n }, () => Array(n).fill(0)); for (let i = 0; i < n; i++) m[i][i] = 1; const k = r.int(0, n); for (let e = 0; e < k; e++) { const a = r.int(0, n - 1), b = r.int(0, n - 1); m[a][b] = m[b][a] = 1; } return `${n}${L}${m.map(x => x.join(' ')).join(L)}`; }, ['1 <= n <= 200', 'isConnected is symmetric with 1 on the diagonal']);
def('int-bt-rat-in-a-maze', (r, t) => { const n = sz(r, t, 1, 7, 7); const m = Array.from({ length: n }, () => Array.from({ length: n }, () => (r.int(0, 3) ? 1 : 0))); if (r.int(0, 4)) { m[0][0] = 1; m[n - 1][n - 1] = 1; } return `${n}${L}${m.map(x => x.join(' ')).join(L)}`; }, ['1 <= n <= 8', 'Each cell is 0 (blocked) or 1 (open)']);
def('alien-dictionary', (r, t) => { const k = sz(r, t, 1, 20, 20); const order = r.shuffle('abcdefg'.split('')); const rank = Object.fromEntries(order.map((c, i) => [c, i])); const ws = Array.from({ length: k }, () => word(r, r.int(1, 4), 'abcdefg')).sort((a, b) => { for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return rank[a[i]] - rank[b[i]]; return a.length - b.length; }); return `${k}${L}${ws.join(L)}`; }, ['1 <= number of words <= 100', 'Words are 1-4 lowercase letters a-g and are sorted according to some alien alphabet']);
def('satisfiability-of-equality-equations', (r, t) => { const k = sz(r, t, 1, 40, 40); return `${k}${L}${Array.from({ length: k }, () => `${r.pick('abcdef')}${r.pick(['==', '!='])}${r.pick('abcdef')}`).join(L)}`; }, ['1 <= number of equations <= 500', 'Each equation is x==y or x!=y with lowercase letters']);
def('word-ladder-ii', (r, t) => { const n = sz(r, t, 1, 15, 15), len = 3, ws = [...new Set(Array.from({ length: n }, () => word(r, len, 'abc')))]; const b = word(r, len, 'abc'); let e = word(r, len, 'abc'); while (e === b) e = word(r, len, 'abc'); return `${b} ${e} ${ws.length}${L}${ws.join(L)}`; }, ['1 <= word length <= 5 (inputs here use 3)', '1 <= number of words <= 500', 'beginWord != endWord; all words are lowercase and distinct']);

// ======== greedy / dp / misc ========
def('int-greedy-activity-selection', (r, t) => { const n = sz(r, t, 1, 100, 60); return `${n}${L}${Array.from({ length: n }, () => { const s = r.int(0, 100); return `${s} ${s + r.int(1, 30)}`; }).join(L)}`; }, ['1 <= n <= 1000', '0 <= start < end <= 10^9']);
def('int-greedy-fractional-knapsack', (r, t) => { const n = sz(r, t, 1, 50, 40); return `${n} ${r.int(1, 500)}${L}${Array.from({ length: n }, () => `${r.int(1, 500)} ${r.int(1, 100)}`).join(L)}`; }, ['1 <= n <= 1000', '1 <= W <= 10^4', '1 <= v_i, w_i <= 10^4']);
def('int-greedy-minimum-platforms', (r, t) => { const n = sz(r, t, 1, 100, 60); const arr = ints(r, n, 0, 2000), dep = arr.map(a => a + r.int(1, 300)); return `${n}${L}${arr.join(' ')}${L}${dep.join(' ')}`; }, ['1 <= n <= 10^5', '0 <= arrival < departure <= 10^4']);
def('adv-greedy-job-sequencing', (r, t) => { const n = sz(r, t, 1, 100, 60); return `${n}${L}${Array.from({ length: n }, () => `${r.int(1, Math.max(1, n))} ${r.int(1, 1000)}`).join(L)}`; }, ['1 <= n <= 10^5', '1 <= d_i <= n', '1 <= p_i <= 1000']);
def('adv-dp-0-1-knapsack', (r, t) => { const n = sz(r, t, 1, 60, 40), W = r.int(1, 300); return `${n} ${W}${L}${ints(r, n, 1, 100).join(' ')}${L}${ints(r, n, 1, 1000).join(' ')}`; }, ['1 <= n <= 100', '1 <= W <= 1000', '1 <= weight <= 100, 1 <= value <= 1000']);
def('adv-dp-unbounded-knapsack', (r, t) => { const n = sz(r, t, 1, 60, 40), W = r.int(1, 300); return `${n} ${W}${L}${ints(r, n, 1, 100).join(' ')}${L}${ints(r, n, 1, 1000).join(' ')}`; }, ['1 <= n <= 100', '1 <= W <= 1000', '1 <= weight <= 100, 1 <= value <= 1000']);
def('triangle-minimum-path-sum', (r, t) => { const n = sz(r, t, 1, 60, 40); return `${n}${L}${Array.from({ length: n }, (_, i) => ints(r, i + 1, -10000, 10000).join(' ')).join(L)}`; }, ['1 <= n <= 200', '-10^4 <= value <= 10^4']);
def('word-break', (r, t) => { const n = sz(r, t, 1, 10, 10), dict = [...new Set(Array.from({ length: n }, () => word(r, r.int(1, 4), 'ab')))]; let s = ''; const parts = r.int(1, 8); for (let i = 0; i < parts; i++) s += r.int(0, 5) ? r.pick(dict) : word(r, r.int(1, 3), 'ab'); return `${s}${L}${dict.length}${L}${dict.join(L)}`; }, ['1 <= |s| <= 300 (inputs here use at most 32)', '1 <= number of words <= 100', 'Lowercase letters a-b; dictionary words are distinct']);
def('letter-combinations-of-a-phone-number', (r, t) => (r.int(0, 9) === 0 ? 'NONE' : word(r, sz(r, t, 1, 4, 4), '23456789')), ['0 <= digits <= 4 (NONE for the empty input)', 'digits are in 2-9']);
def('word-search', (r, t) => { const m = r.int(1, 5), n = r.int(1, 5), g = Array.from({ length: m }, () => word(r, n, 'ABC')); const w = r.int(0, 1) ? (() => { let x = r.int(0, m - 1), y = r.int(0, n - 1), s = g[x][y]; for (let i = 0; i < r.int(0, 5); i++) { const dx = r.pick([[0, 1], [1, 0], [0, -1], [-1, 0]]); const nx = x + dx[0], ny = y + dx[1]; if (nx < 0 || ny < 0 || nx >= m || ny >= n) break; x = nx; y = ny; s += g[x][y]; } return s; })() : word(r, r.int(1, 6), 'ABC'); return `${m} ${n}${L}${g.join(L)}${L}${w}`; }, ['1 <= m, n <= 6', 'Board letters A-C; 1 <= |word| <= 15']);
def('word-search-ii', (r, t) => { const m = r.int(1, 4), n = r.int(1, 4), g = Array.from({ length: m }, () => word(r, n, 'abc')), k = r.int(1, 5); const ws = [...new Set(Array.from({ length: k }, () => word(r, r.int(1, 4), 'abc')))]; return `${m} ${n} ${ws.length}${L}${g.join(L)}${L}${ws.join(L)}`; }, ['1 <= m, n <= 6', '1 <= number of words <= 30', 'Lowercase letters a-c; words are distinct']);
def('int-heap-kth-smallest', (r, t) => { const n = sz(r, t, 1, 200, 80); return `${n} ${r.int(1, n)}${L}${ints(r, n, -1000, 1000).join(' ')}`; }, ['1 <= k <= n <= 10^5', '-10^9 <= A[i] <= 10^9']);
def('int-heap-merge-k-sorted-arrays', (r, t) => { const k = sz(r, t, 1, 20, 12); return `${k}${L}${Array.from({ length: k }, () => { const m = r.int(0, 8); return [m, ...ints(r, m, -100, 100).sort((a, b) => a - b)].join(' '); }).join(L)}`; }, ['1 <= k <= 100', '0 <= m <= 100', '-100 <= value <= 100; each list is sorted']);
def('merge-k-sorted-lists', (r, t) => { const k = sz(r, t, 1, 20, 12); return `${k}${L}${Array.from({ length: k }, () => { const m = r.int(0, 8); return [m, ...ints(r, m, -100, 100).sort((a, b) => a - b)].join(' '); }).join(L)}`; }, ['1 <= k <= 100', '0 <= length <= 100', '-100 <= value <= 100; each list is sorted']);
def('find-median-from-data-stream', (r, t) => { const n = sz(r, t, 1, 200, 80); return `${n}${L}${ints(r, n, -100, 100).join(' ')}`; }, ['1 <= n <= 10^4', '-10^5 <= value <= 10^5']);
def('minimum-cost-to-connect-ropes', (r, t) => { const n = sz(r, t, 1, 200, 80); return `${n}${L}${ints(r, n, 1, 10000).join(' ')}`; }, ['1 <= n <= 10^4', '1 <= length <= 10^4']);
def('single-number', (r, t) => { const k = sz(r, t, 0, 60, 40), v = distinct(r, k + 1, -1000, 1000), arr = []; v.slice(1).forEach(x => arr.push(x, x)); arr.push(v[0]); const a = r.shuffle(arr); return `${a.length}${L}${a.join(' ')}`; }, ['1 <= n <= 3*10^4 and n is odd', 'Every value appears twice except one']);
def('missing-number-xor', (r, t) => { const n = sz(r, t, 1, 200, 80), a = r.shuffle(Array.from({ length: n + 1 }, (_, i) => i)); a.splice(r.int(0, n), 1); return `${n}${L}${a.join(' ')}`; }, ['1 <= n <= 10^4', 'The array holds n distinct values from 0..n']);
def('adv-bit-subsets-bitmask', (r, t) => { const n = sz(r, t, 1, 12, 12); return `${n}${L}${ints(r, n, -100, 100).join(' ')}`; }, ['1 <= n <= 12', '-100 <= A[i] <= 100']);
def('adv-range-count-inversions', (r, t) => { const n = sz(r, t, 1, 300, 120); return `${n}${L}${ints(r, n, -1000, 1000).join(' ')}`; }, ['1 <= n <= 10^5', '-10^9 <= A[i] <= 10^9']);
def('letter-case-placeholder', null); delete G['mq_letter-case-placeholder'];

// ======== targeted class-balanced generators (boolean / classification outputs) ========
const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const randPrime = (r, lo, hi) => { for (let g = 0; g < 4000; g++) { const x = r.int(lo, hi); if (isPrime(x)) return x; } return 7919; };
const BIGP = [999999937, 1000000007, 999999999989, 1000000000039, 2147483647, 998244353];
def('bg-math-prime-check', (r, t) => { const k = r.int(0, 7); if (k === 0) return String(r.pick([-1000000000, -7, 0, 1, 2, 3])); if (k === 1) return String(r.pick(BIGP)); if (k === 2) return String(randPrime(r, 2, 1000)); if (k === 3) return String(randPrime(r, 1000, 10 ** 7)); if (k === 4) { const p = randPrime(r, 2, 3000); return String(p * p); } if (k === 5) return String(randPrime(r, 2, 3000) * randPrime(r, 2, 3000)); return String(r.int(-100, 10 ** 6)); });
def('foundation-prime-check', (r, t) => { const k = r.int(0, 6); if (k === 0) return String(r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])); if (k === 1) return String(r.pick([999999937, 1000000000, 999999999, 2147483647 > 1e9 ? 998244353 : 7])); if (k === 2) return String(randPrime(r, 2, 1000)); if (k === 3) return String(randPrime(r, 1000, 10 ** 7)); if (k === 4) { const p = randPrime(r, 2, 3000); return String(p * p); } return String(r.int(1, 10 ** 6)); });
def('bg-math-count-digits', (r, t) => { const k = r.int(0, 18); let v = BigInt(10) ** BigInt(k) + BigInt(r.int(0, 10 ** 9)) * BigInt(10) ** BigInt(Math.max(0, k - 9)); if (r.int(0, 3) === 0) v = BigInt(10) ** BigInt(k) - 1n; if (v > 10n ** 18n) v = 10n ** 18n; if (k === 0 && r.int(0, 1)) v = 0n; return String(r.int(0, 1) ? -v : v); });
def('bg-rev-subsequence-check', (r, t) => { const s = word(r, sz(r, t, 1, 60, 60), 'abc'), yes = r.int(0, 1); if (yes) { let T = ''; for (const c of s) { T += word(r, r.int(0, 2), 'abc') + c; } T += word(r, r.int(0, 2), 'abc'); return `${s}${L}${T}`; } return `${s}${L}${word(r, sz(r, t, 1, 60, 60), 'abc')}`; });
def('bg-str-check-rotation', (r, t) => { const a = word(r, sz(r, t, 1, 60, 60), r.pick(['ab', 'abc', 'abcdefg'])), k = r.int(0, a.length - 1), m = r.int(0, 2); if (m === 0) return `${a}${L}${a.slice(k) + a.slice(0, k)}`; if (m === 1) { const rot = (a.slice(k) + a.slice(0, k)).split(''); const i = r.int(0, rot.length - 1); rot[i] = rot[i] === 'a' ? 'b' : 'a'; return `${a}${L}${rot.join('')}`; } return `${a}${L}${word(r, a.length + r.int(0, 1), 'abc')}`; });
def('fd-loop-armstrong-three', (r) => String(r.int(0, 2) === 0 ? r.pick([1, 2, 5, 9, 153, 370, 371, 407, 1634, 8208, 9474, 54748, 92727, 93084, 548834]) : r.int(1, 10 ** 6)));
def('fd-loop-power-iterative', (r) => { const b = r.int(0, 10); const lim = b <= 1 ? 10000 : Math.min(10000, Math.floor(Math.pow(9e18, 1 / b))); return `${r.pick([0, 1, -1, r.int(-lim, lim), r.int(-lim, lim)])} ${b}`; });

// Sudoku: symmetry transforms (digit relabel, row/column swaps inside a band/stack, band/stack swaps, transpose) keep a puzzle valid and its solution unique.
def('sudoku-solver', (r, t, existing) => {
  const base = existing.filter(e => /^[0-9]{9}(\n[0-9]{9}){8}/.test(e.trim())); if (!base.length) throw Error('no base');
  let g = r.pick(base).trim().split('\n').slice(0, 9).map(x => x.split('').map(Number));
  const perm = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); g = g.map(row => row.map(v => (v ? perm[v - 1] : 0)));
  const order = () => r.shuffle([0, 1, 2]).flatMap(b => []).length ? [] : null; // placeholder (unused)
  const idx = () => r.shuffle([0, 1, 2]).flatMap(b => r.shuffle([0, 1, 2]).map(o => b * 3 + o)); // note: shuffles bands independently below
  const rowsOrder = r.shuffle([0, 1, 2]).flatMap(b => r.shuffle([0, 1, 2]).map(o => b * 3 + o));
  const colsOrder = r.shuffle([0, 1, 2]).flatMap(b => r.shuffle([0, 1, 2]).map(o => b * 3 + o));
  g = rowsOrder.map(i => colsOrder.map(j => g[i][j]));
  if (r.int(0, 1)) g = g[0].map((_, j) => g.map(row => row[j]));
  return g.map(row => row.join('')).join(L);
}, ['The input is a 9x9 grid (9 lines of 9 digits, 0 = empty) of a valid puzzle with exactly one solution']);

module.exports = { G, TIERS, generateStructured: (id, seedKey, count, existing, endNl) => {
  const g = G[id]; if (!g) return null;
  const out = [], seen = new Set(existing.map(s => s.replace(/\s+/g, ' ').trim()));
  for (let tries = 0; out.length < count && tries < count * 10; tries++) {
    const tier = TIERS[tries % TIERS.length];
    const seed = `${seedKey}:${tries}`.split('').reduce((h, c) => (h * 131 + c.charCodeAt(0)) >>> 0, 7);
    const r = R(rng(seed));
    let input; try { input = g.gen(r, tier, existing); } catch (e) { continue; }
    if (typeof input !== 'string') continue;
    if (endNl && !input.endsWith('\n')) input += '\n';
    const key = input.replace(/\s+/g, ' ').trim();
    if (seen.has(key)) continue;
    seen.add(key); out.push({ input, tag: `${tier}` });
  }
  return out;
} };
