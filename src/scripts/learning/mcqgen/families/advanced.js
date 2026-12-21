// Advanced core-learning families. Python programs; every option is the real output of an executed program.
const F = (id, topic, sub, kind, diff, n, gen, extra = {}) => ({ id, topic, sub, kind, diff, n, gen, ...extra });
const W = (mk, p, muts) => ({ prog: mk(p), wrong: muts.map(m => mk({ ...p, ...m })) });
const RP = (base, reps) => ({ prog: base, wrong: reps.map(([a, b]) => base.replace(a, b)) });
const L = (r, n = 6, lo = 1, hi = 9) => Array.from({ length: n }, () => r.int(lo, hi));
const arr = a => '[' + a.join(', ') + ']';
module.exports = [
// ---- bit-manipulation
F('bit-ops', 'bit-manipulation', 'Bitwise operators', 'output', 'Medium', 9, r => {
  const a = r.int(20, 250), b = r.int(20, 250), k = r.int(1, 4);
  const mk = p => `a, b = ${a}, ${b}\nprint(${p.e})`;
  return { ...W(mk, { e: `a & b, a | b, a ^ b, a >> ${k}, (a << ${k}) & 255` }, [{ e: `a & b, a | b, a ^ b, a >> ${k}, a << ${k}` }, { e: `a | b, a & b, a ^ b, a >> ${k}, (a << ${k}) & 255` }, { e: `a & b, a | b, a ^ b, a << ${k}, (a >> ${k}) & 255` }, { e: `a & b, a | b, ~a & b, a >> ${k}, (a << ${k}) & 255` }, { e: `a & b, a + b, a ^ b, a >> ${k}, (a << ${k}) & 255` }]), why: o => `& keeps shared bits, | merges, ^ keeps differing bits, >> divides by 2^k (floor) and << multiplies; masking with 255 keeps the low 8 bits: ${o}.` };
}),
F('bit-count', 'bit-manipulation', 'Bit counting', 'output', 'Medium', 8, r => {
  const n = r.int(40, 4000);
  const mk = p => `n = ${n}\nc = 0\nx = n\nwhile x:\n    x ${p.u}\n    c += 1\nprint(c, bin(n).count("1"), n.bit_length())`;
  return { ...W(mk, { u: '&= x - 1' }, [{ u: '>>= 1' }, { u: '&= x + 1' }, { u: '^= x - 1' }, { u: '-= 1' }].slice(0, 3)).prog ? { prog: mk({ u: '&= x - 1' }), wrong: [mk({ u: '>>= 1' }), mk({ u: '&= x - 1' }).replace('bin(n).count("1")', 'bin(n).count("0")'), mk({ u: '&= x - 1' }).replace('n.bit_length()', 'len(bin(n))'), mk({ u: '&= x - 1' }).replace('print(c, ', 'print(c + 1, '), mk({ u: '&= x - 1' }).replace('n.bit_length()', 'n.bit_length() - 1')], why: o => `x &= x - 1 clears the lowest set bit, so the loop runs once per 1-bit (the popcount); bit_length is the position of the highest set bit plus one: ${o}.` } : null };
}),
F('bit-mask', 'bit-manipulation', 'Set unset bits', 'output', 'Hard', 9, r => {
  const m = r.int(0, 255), i = r.int(0, 6), j = r.int(0, 6);
  const mk = p => `m = ${m}\ni, j = ${i}, ${j}\nm ${p.a}\nm ${p.b}\nprint(m, bin(m).count("1"), m >> i & 1, m & -m)`;
  return { ...W(mk, { a: '|= 1 << i', b: '&= ~(1 << j)' }, [{ a: '^= 1 << i' }, { b: '^= 1 << j' }, { a: '|= i' }, { b: '&= 1 << j' }, { a: '&= 1 << i' }, { a: '|= 1 << j', b: '&= ~(1 << i)' }]), why: o => `|= (1 << i) sets bit i, &= ~(1 << j) clears bit j, ^= toggles; m & -m isolates the lowest set bit. Printed: ${o}.` };
}),
F('bit-xor', 'bit-manipulation', 'Xor', 'output', 'Medium', 8, r => {
  const a = L(r, 9, 1, 30), d = r.int(1, 30);
  const arr2 = a.concat(a).concat([d]);
  const mk = p => `a = ${arr(r.shuffle(arr2))}\nx = 0\nfor v in a:\n    x ${p.o} v\nprint(x, sum(a) - sum(set(a)) * ${p.k})`;
  return { ...W(mk, { o: '^=', k: 1 }, [{ o: '|=' }, { o: '&=' }, { o: '+=' }, { o: '^=', k: 2 }, { o: '^=', k: 3 }]), why: o => `Equal values cancel under XOR, so only the value appearing an odd number of times survives: ${o}.` };
}),
// ---- dynamic-programming
F('dp-fib-memo', 'dynamic-programming', 'Memoization', 'output', 'Medium', 8, r => {
  const n = r.int(8, 25), m = r.int(3, 9);
  const mk = p => `calls = 0\nmemo = {}\ndef f(n):\n    global calls\n    calls += 1\n    if n < 2:\n        return n\n    ${p.c}\n    return memo[n]\nprint(f(${n}) % ${m}, calls)`;
  const good = 'if n not in memo:\n        memo[n] = f(n - 1) + f(n - 2)';
  return { ...W(mk, { c: good }, [{ c: 'memo[n] = f(n - 1) + f(n - 2)' }, { c: 'if n not in memo:\n        memo[n] = f(n - 1) + f(n - 3)' }, { c: 'if n not in memo:\n        memo[n] = f(n - 1) + f(n - 2) + 1' }, { c: 'if n not in memo:\n        memo[n] = f(n - 1) * 2' }]), why: o => `Memoization makes each state computed once, so the number of calls grows linearly (not exponentially); the result mod ${m} and the call count are ${o}.` };
}),
F('dp-1d', 'dynamic-programming', 'One dimensional', 'output', 'Medium', 9, r => {
  const a = L(r, 8, 1, 9);
  const mk = p => `a = ${arr(a)}\ndp = [0] * len(a)\ndp[0] = a[0]\ndp[1] = ${p.i}\nfor i in range(2, len(a)):\n    dp[i] = max(dp[i - 1], dp[i - 2] + a[i])\nprint(dp[-1], dp)`;
  return { ...RP(mk({ i: 'max(a[0], a[1])' }), [['dp[i - 2] + a[i]', 'dp[i - 1] + a[i]'], ['max(dp[i - 1], dp[i - 2] + a[i])', 'min(dp[i - 1], dp[i - 2] + a[i])'], ['dp[i - 2] + a[i]', 'dp[i - 3] + a[i]'], ['dp[1] = max(a[0], a[1])', 'dp[1] = a[0] + a[1]'], ['print(dp[-1], dp)', 'print(dp[-2], dp)'], ['dp[0] = a[0]', 'dp[0] = 0']]), why: o => `House-robber style DP: dp[i] is the best total using the first i+1 values without taking neighbours: ${o}.` };
}),
F('dp-knapsack', 'dynamic-programming', 'Knapsack', 'output', 'Hard', 9, r => {
  const w = L(r, 4, 1, 6), v = L(r, 4, 2, 12), cap = r.int(6, 12);
  const mk = p => `w, v, cap = ${arr(w)}, ${arr(v)}, ${cap}\ndp = [0] * (cap + 1)\nfor i in range(len(w)):\n    for c in ${p.rng}:\n        dp[c] = max(dp[c], dp[c - w[i]] + v[i])\nprint(dp[cap], dp)`;
  return { ...W(mk, { rng: 'range(cap, w[i] - 1, -1)' }, [{ rng: 'range(w[i], cap + 1)' }, { rng: 'range(cap, w[i], -1)' }, { rng: 'range(w[i], cap)' }, { rng: 'range(cap, w[i] - 1, -1)' }].slice(0, 3)).prog ? { prog: mk({ rng: 'range(cap, w[i] - 1, -1)' }), wrong: [mk({ rng: 'range(w[i], cap + 1)' }), mk({ rng: 'range(cap, w[i], -1)' }), mk({ rng: 'range(w[i], cap)' }), mk({ rng: 'range(cap, w[i] - 1, -1)' }).replace('dp[c - w[i]] + v[i]', 'dp[c - w[i]] + w[i]'), mk({ rng: 'range(cap, w[i] - 1, -1)' }).replace('max(dp[c], ', 'min(dp[c], ')], why: o => `0/1 knapsack iterates capacity downward so each item is used at most once (upward would allow repeats). Best value and table: ${o}.` } : null };
}),
F('dp-lcs', 'dynamic-programming', 'Subsequence dp', 'output', 'Hard', 8, r => {
  const A = Array.from({ length: 6 }, () => r.pick('abcd')).join(''), B = Array.from({ length: 6 }, () => r.pick('abcd')).join('');
  const mk = p => `a, b = "${A}", "${B}"\ndp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]\nfor i in range(1, len(a) + 1):\n    for j in range(1, len(b) + 1):\n        if a[i - 1] == b[j - 1]:\n            dp[i][j] = dp[i - 1][j - 1] + ${p.m}\n        else:\n            dp[i][j] = ${p.e}(dp[i - 1][j], dp[i][j - 1])\nprint(dp[-1][-1], dp[2][-1])`;
  return { ...W(mk, { m: 1, e: 'max' }, [{ m: 2 }, { e: 'min' }, { m: 0 }, { e: 'sum' }].slice(0, 3)).prog ? { prog: mk({ m: 1, e: 'max' }), wrong: [mk({ m: 2, e: 'max' }), mk({ m: 1, e: 'min' }), mk({ m: 1, e: 'max' }).replace('dp[i - 1][j - 1] + 1', 'dp[i - 1][j] + 1'), mk({ m: 1, e: 'max' }).replace('dp[-1][-1], dp[2][-1]', 'dp[-1][-1] + 1, dp[2][-1]'), mk({ m: 1, e: 'max' }).replace('dp[2][-1]', 'dp[-1][2]')], why: o => `LCS DP: matching characters extend the diagonal value, otherwise take the better of dropping one character. Length and a partial row value: ${o}.` } : null };
}),
F('dp-grid', 'dynamic-programming', 'Grid dp', 'output', 'Medium', 8, r => {
  const n = 4, m = 5, g = Array.from({ length: n }, () => L(r, m, 1, 9));
  const mk = p => `g = ${JSON.stringify(g)}\nn, m = len(g), len(g[0])\ndp = [[0] * m for _ in range(n)]\nfor i in range(n):\n    for j in range(m):\n        if i == 0 and j == 0:\n            dp[i][j] = g[i][j]\n        else:\n            up = dp[i - 1][j] if i else ${p.inf}\n            left = dp[i][j - 1] if j else ${p.inf}\n            dp[i][j] = g[i][j] + ${p.f}(up, left)\nprint(dp[-1][-1], dp[0][-1])`;
  return { ...W(mk, { inf: '10**9', f: 'min' }, [{ inf: '0' }, { inf: '10**9', f: 'max' }, { inf: '-10**9', f: 'max' }, { f: 'sum' }].slice(0, 3)).prog ? { prog: mk({ inf: '10**9', f: 'min' }), wrong: [mk({ inf: '0', f: 'min' }), mk({ inf: '10**9', f: 'max' }), mk({ inf: '-10**9', f: 'max' }).replace('max(up', 'max(up'), mk({ inf: '10**9', f: 'min' }).replace('dp[i][j] = g[i][j] + min', 'dp[i][j] = min'), mk({ inf: '10**9', f: 'min' }).replace('dp[0][-1]', 'dp[-1][0]')], why: o => `Minimum-cost path moving right or down: each cell adds its value to the cheaper of the cells above and left; out-of-grid neighbours must count as very expensive (not zero). Result: ${o}.` } : null };
}),
// ---- advanced-trees-tries
F('trie-prefix', 'advanced-trees-tries', 'Prefix search', 'output', 'Medium', 8, r => {
  const ws = r.shuffle(['car', 'card', 'care', 'cat', 'dog', 'do', 'done', 'dot']).slice(0, 5), q = r.pick(['ca', 'do', 'car', 'd', 'cat', 'x']);
  const mk = p => `ws = ${JSON.stringify(ws)}\nroot = {}\nfor w in ws:\n    t = root\n    for ch in w:\n        t = t.setdefault(ch, {})\n    t["$"] = True\nt = root\nfor ch in "${q}":\n    if ch not in t:\n        t = None\n        break\n    t = t[ch]\ndef count(t):\n    return ${p.c}\nprint(count(t) if t is not None else 0, sum(1 for ch in root if ch != "$"))`;
  return { ...W(mk, { c: '(1 if "$" in t else 0) + sum(count(v) for k, v in t.items() if k != "$")' }, [{ c: 'sum(count(v) for k, v in t.items() if k != "$")' }, { c: '(1 if "$" in t else 0)' }, { c: '1 + sum(count(v) for k, v in t.items() if k != "$")' }, { c: 'len(t)' }, { c: '(1 if "$" in t else 0) + sum(1 for k in t if k != "$")' }]), why: o => `Walk the trie along the prefix "${q}"; the number of word-end markers below that node is how many inserted words share the prefix: ${o}.` };
}),
F('tree-serialize', 'advanced-trees-tries', 'Serialization', 'output', 'Hard', 8, r => {
  const vs = [...new Set(L(r, 6, 1, 20))];
  const mk = p => `class T:\n    def __init__(s, v):\n        s.v, s.l, s.r = v, None, None\n\ndef ins(t, v):\n    if not t:\n        return T(v)\n    if v < t.v:\n        t.l = ins(t.l, v)\n    else:\n        t.r = ins(t.r, v)\n    return t\n\nroot = None\nfor v in ${arr(vs)}:\n    root = ins(root, v)\nout = []\ndef ser(t):\n    if not t:\n        out.append("#")\n        return\n    ${p.s}\nser(root)\nprint(",".join(out))`;
  const pre = 'out.append(str(t.v))\n    ser(t.l)\n    ser(t.r)';
  return { ...W(mk, { s: pre }, [{ s: 'ser(t.l)\n    out.append(str(t.v))\n    ser(t.r)' }, { s: 'ser(t.l)\n    ser(t.r)\n    out.append(str(t.v))' }, { s: 'out.append(str(t.v))\n    ser(t.r)\n    ser(t.l)' }, { s: 'out.append(str(t.v))\n    ser(t.l)' }]), why: o => `Pre-order serialization writes the node, then the left subtree, then the right, with "#" marking every missing child: ${o}.` };
}),
F('tree-diameter', 'advanced-trees-tries', 'Path optimization', 'output', 'Hard', 8, r => {
  const par = [-1]; for (let i = 1; i < 9; i++) par.push(r.int(0, i - 1));
  const mk = p => `par = ${arr(par)}\nn = len(par)\nkids = [[] for _ in range(n)]\nfor i in range(1, n):\n    kids[par[i]].append(i)\nbest = 0\ndef h(u):\n    global best\n    hs = sorted((h(v) + 1 for v in kids[u]), reverse=True)\n    best = max(best, ${p.b})\n    return hs[0] if hs else 0\nh(0)\nprint(best)`;
  return { ...W(mk, { b: 'sum(hs[:2])' }, [{ b: 'hs[0] if hs else 0' }, { b: 'sum(hs)' }, { b: 'sum(hs[:3])' }, { b: 'sum(hs[:2]) + 1' }, { b: 'len(hs)' }]), why: o => `The longest path through a node joins its two deepest child branches; the maximum over all nodes (counted in edges) is the diameter: ${o}.` };
}),
// ---- dsu
F('dsu-union', 'dsu', 'Union find', 'output', 'Medium', 9, r => {
  const n = 8, ops = Array.from({ length: 5 }, () => [r.int(0, n - 1), r.int(0, n - 1)]);
  const mk = p => `n = ${n}\npar = list(range(n))\ndef find(x):\n    while par[x] != x:\n        ${p.c}\n        x = par[x]\n    return x\nfor a, b in ${JSON.stringify(ops)}:\n    ra, rb = find(a), find(b)\n    if ra != rb:\n        par[${p.u}] = ${p.v}\nprint(par, len({find(i) for i in range(n)}))`;
  return { ...W(mk, { c: 'par[x] = par[par[x]]', u: 'ra', v: 'rb' }, [{ c: 'pass' }, { u: 'rb', v: 'ra' }, { u: 'a', v: 'b' }, { c: 'par[x] = par[x]' }, { u: 'ra', v: 'b' }]), why: o => `find follows parents (with path halving) to the root; union attaches one root under the other. The parent array and number of components are ${o}.` };
}),
F('dsu-size', 'dsu', 'Union size', 'output', 'Hard', 8, r => {
  const n = 7, ops = Array.from({ length: 5 }, () => [r.int(0, n - 1), r.int(0, n - 1)]);
  const mk = p => `n = ${n}\npar = list(range(n))\nsz = [1] * n\ndef find(x):\n    while par[x] != x:\n        par[x] = par[par[x]]\n        x = par[x]\n    return x\nfor a, b in ${JSON.stringify(ops)}:\n    ra, rb = find(a), find(b)\n    if ra == rb:\n        continue\n    if sz[ra] ${p.c} sz[rb]:\n        ra, rb = rb, ra\n    par[ra] = rb\n    sz[rb] += ${p.s}\nprint(max(sz), [find(i) for i in range(n)])`;
  return { ...W(mk, { c: '<', s: 'sz[ra]' }, [{ c: '>' }, { c: '<=' }, { s: '1' }, { s: 'sz[rb]' }, { c: '>=', s: 'sz[ra] + 1' }]), why: o => `Union by size attaches the smaller root under the larger and adds its size; the largest component and each node's root are ${o}.` };
}),
F('dsu-count', 'dsu', 'Connectivity', 'output', 'Medium', 8, r => {
  const n = 9, ed = Array.from({ length: 7 }, () => [r.int(0, n - 1), r.int(0, n - 1)]);
  const mk = p => `n = ${n}\npar = list(range(n))\ndef find(x):\n    return x if par[x] == x else find(par[x])\ncomp, cyc = n, 0\nfor a, b in ${JSON.stringify(ed)}:\n    ra, rb = find(a), find(b)\n    if ra == rb:\n        cyc += 1\n    else:\n        par[ra] = rb\n        comp ${p.c}\nprint(comp, cyc)`;
  return { ...W(mk, { c: '-= 1' }, [{ c: '+= 1' }, { c: '-= 2' }, { c: '-= 0' }]).prog ? { prog: mk({ c: '-= 1' }), wrong: [mk({ c: '+= 1' }), mk({ c: '-= 2' }), mk({ c: '-= 1' }).replace('cyc += 1', 'cyc += 2'), mk({ c: '-= 1' }).replace('ra == rb', 'ra != rb').replace('cyc += 1\n    else:\n        par[ra] = rb\n        comp -= 1', 'cyc += 1\n        par[ra] = rb\n        comp -= 1\n    else:\n        pass'), mk({ c: '-= 1' }).replace('par[ra] = rb', 'par[rb] = ra').replace('find(a), find(b)', 'find(a), find(a)')], why: o => `Each successful union merges two components (comp - 1); an edge whose endpoints already share a root closes a cycle. Final components and redundant edges: ${o}.` } : null };
}),
// ---- range-structures
F('fenwick', 'range-structures', 'Fenwick tree', 'output', 'Hard', 9, r => {
  const n = 8, vals = L(r, n, 1, 9), i = r.int(1, n), q = r.int(1, n);
  const mk = p => `n = ${n}\nbit = [0] * (n + 1)\ndef add(i, v):\n    while i <= n:\n        bit[i] += v\n        i ${p.u}\ndef qry(i):\n    s = 0\n    while i > 0:\n        s += bit[i]\n        i ${p.d}\n    return s\nfor k, v in enumerate(${arr(vals)}, 1):\n    add(k, v)\nadd(${i}, 5)\nprint(qry(${q}), qry(n), bit[4])`;
  return { ...W(mk, { u: '+= i & -i', d: '-= i & -i' }, [{ u: '+= 1' }, { d: '-= 1' }, { u: '+= i & -i', d: '&= i - 1' }, { u: '+= i', d: '-= i & -i' }, { d: '-= 2' }].slice(0, 5)), why: o => `A Fenwick tree jumps by the lowest set bit: updates go up with i += i & -i and prefix queries go down with i -= i & -i. After adding 5 at ${i}: ${o}.` };
}),
F('segtree', 'range-structures', 'Segment tree', 'output', 'Hard', 8, r => {
  const n = 8, vals = L(r, n, 1, 20), l = r.int(0, 3), h = r.int(4, 7);
  const mk = p => `n = ${n}\nt = [0] * (2 * n)\nfor i, v in enumerate(${arr(vals)}):\n    t[n + i] = v\nfor i in range(n - 1, 0, -1):\n    t[i] = ${p.c}(t[2 * i], t[2 * i + 1])\ndef qry(l, r):\n    res = ${p.z}\n    l += n\n    r += n\n    while l < r:\n        if l & 1:\n            res = ${p.c}(res, t[l])\n            l += 1\n        if r & 1:\n            r -= 1\n            res = ${p.c}(res, t[r])\n        l >>= 1\n        r >>= 1\n    return res\nprint(qry(${l}, ${h + 1}), qry(${l}, ${h}), t[1])`;
  return { ...W(mk, { c: 'max', z: '0' }, [{ c: 'min', z: '10**9' }, { c: 'sum', z: '0' }].slice(0, 1)).prog ? { prog: mk({ c: 'max', z: '0' }), wrong: [mk({ c: 'max', z: '0' }).replace(`qry(${l}, ${h + 1}), qry(${l}, ${h})`, `qry(${l}, ${h}), qry(${l}, ${h + 1})`), mk({ c: 'max', z: '0' }).replace('l & 1', 'l & 2'), mk({ c: 'max', z: '0' }).replace('t[1]', 't[2]'), mk({ c: 'max', z: '0' }).replace('r -= 1\n            res', 'res').replace('t[r])', 't[r - 1])'), mk({ c: 'max', z: '0' }).replace('max(t[2 * i]', 'min(t[2 * i]')], why: o => `An iterative segment tree stores maxima in an array of size 2n; query(l, r) covers the half-open range [l, r). Printed: ${o}.` } : null };
}),
F('coord-compress', 'range-structures', 'Coordinate compression', 'output', 'Medium', 8, r => {
  const a = Array.from({ length: 8 }, () => r.pick([12, 25, 31, 47, 58, 63, 77]));
  const mk = p => `a = ${arr(a)}\nvals = ${p.v}\nrank = {v: ${p.i} for i, v in enumerate(vals)}\nprint([rank[x] for x in a], len(vals))`;
  return { ...W(mk, { v: 'sorted(set(a))', i: 'i' }, [{ i: 'i + 1' }, { i: 'len(vals) - 1 - i' }, { i: 'i * 2' }, { i: 'v % 7' }, { v: 'sorted(a)' }, { v: 'sorted(set(a), reverse=True)' }, { v: 'list(dict.fromkeys(a))' }, { v: 'sorted(set(a))[::2]'.replace('[::2]', '') + '[::-1]' }, { v: 'sorted(a, reverse=True)' }]), why: o => `Compression maps each distinct value to its rank among the sorted distinct values: ${o}.` };
}),
// ---- advanced-graphs
F('dijkstra', 'advanced-graphs', 'Dijkstra', 'output', 'Hard', 9, r => {
  const n = 6, ed = Array.from({ length: 9 }, () => [r.int(0, n - 1), r.int(0, n - 1), r.int(1, 9)]).filter(e => e[0] !== e[1]);
  const mk = p => `import heapq\nn = ${n}\ng = [[] for _ in range(n)]\nfor u, v, w in ${JSON.stringify(ed)}:\n    g[u].append((v, w))\n    ${p.b}\nINF = 10**9\ndist = [INF] * n\ndist[0] = 0\nh = [(0, 0)]\nwhile h:\n    d, u = heapq.heappop(h)\n    if d > dist[u]:\n        continue\n    for v, w in g[u]:\n        if d + w ${p.c} dist[v]:\n            dist[v] = d + ${p.x}\n            heapq.heappush(h, (dist[v], v))\nprint([x if x < INF else -1 for x in dist])`;
  return { ...W(mk, { b: 'g[v].append((u, w))', c: '<', x: 'w' }, [{ b: 'pass' }, { c: '<=' }, { x: '1' }, { c: '>' }, { b: 'g[v].append((u, 1))' }]), why: o => `Dijkstra relaxes edges from the closest unsettled vertex; unreachable vertices show -1. Distances from 0: ${o}.` };
}),
F('toposort', 'advanced-graphs', 'Topological sort', 'output', 'Hard', 8, r => {
  const n = 7, ed = []; for (let i = 0; i < 8; i++) { const u = r.int(0, n - 2), v = r.int(u + 1, n - 1); ed.push([u, v]); }
  const mk = p => `import heapq\nn = ${n}\ng = [[] for _ in range(n)]\nindeg = [0] * n\nfor u, v in ${JSON.stringify(ed)}:\n    g[u].append(v)\n    indeg[v] += 1\nh = [i for i in range(n) if indeg[i] == 0]\nheapq.heapify(h)\norder = []\nwhile h:\n    u = heapq.heappop(h)\n    order.append(u)\n    for v in g[u]:\n        indeg[v] -= 1\n        if indeg[v] ${p.c} 0:\n            heapq.heappush(h, ${p.k})\nprint(order, len(order) == n)`;
  return { ...W(mk, { c: '==', k: 'v' }, [{ c: '<=' }, { k: '-v' }, { c: '==', k: 'n - v' }, { c: '>=' }, { c: '!=' }]).prog ? { prog: mk({ c: '==', k: 'v' }), wrong: [mk({ c: '<=', k: 'v' }), mk({ c: '==', k: 'n - v' }), mk({ c: '==', k: 'v' }).replace('heapq.heappop(h)', 'max(h); h.remove(max(h))').replace('u = max(h); h.remove(max(h))', 'u = max(h)\n    h.remove(u)'), mk({ c: '==', k: 'v' }).replace('indeg[v] -= 1', 'indeg[v] -= 2'), mk({ c: '==', k: 'v' }).replace('indeg[v] += 1', 'indeg[v] += 2')], why: o => `Kahn's algorithm repeatedly removes vertices with no remaining prerequisites (smallest first via the heap); the order and a completeness flag print as ${o}.` } : null };
}),
F('floyd-bellman', 'advanced-graphs', 'Bellman ford', 'output', 'Hard', 8, r => {
  const n = 6, ed = Array.from({ length: 9 }, () => [r.int(0, n - 1), r.int(0, n - 1), r.int(-1, 7)]).filter(e => e[0] !== e[1]);
  const mk = p => `n = ${n}\nINF = 10**9\ndist = [INF] * n\ndist[0] = 0\nfor _ in range(${p.k}):\n    for u, v, w in ${JSON.stringify(ed)}:\n        if dist[u] < INF and dist[u] + w < dist[v]:\n            dist[v] = dist[u] + w\nneg = any(dist[u] < INF and dist[u] + w < dist[v] for u, v, w in ${JSON.stringify(ed)})\nprint([d if d < INF else -1 for d in dist], neg)`;
  return { ...RP(mk({ k: 'n - 1' }), [['range(n - 1)', 'range(1)'], ['range(n - 1)', 'range(2)'], ['dist[u] + w < dist[v]:\n            dist[v] = dist[u] + w', 'dist[u] + w < dist[v]:\n            dist[v] = dist[u] + abs(w)'], ['dist[u] + w < dist[v]:\n            dist[v] = dist[u] + w', 'dist[u] + w <= dist[v]:\n            dist[v] = dist[u] + w + 1'], ['print([d if d < INF else -1 for d in dist], neg)', 'print([d if d < INF else -1 for d in dist][::-1], neg)'], ['dist[0] = 0', 'dist[1] = 0']]), why: o => `Bellman-Ford relaxes every edge n-1 times; if some edge can still be relaxed afterwards there is a reachable negative cycle. Result: ${o}.` };
}),
// ---- advanced-greedy
F('ag-meeting', 'advanced-greedy', 'Heap greedy', 'output', 'Hard', 8, r => {
  const iv = Array.from({ length: 6 }, () => { const s = r.int(0, 10); return [s, s + r.int(1, 6)]; });
  const mk = p => `import heapq\niv = sorted(${JSON.stringify(iv)})\nh = []\nrooms = 0\nfor s, e in iv:\n    if h and h[0] ${p.c} s:\n        heapq.heappop(h)\n    heapq.heappush(h, e)\n    rooms = max(rooms, len(h))\nprint(rooms, sorted(h))`;
  return { ...W(mk, { c: '<=' }, [{ c: '<' }, { c: '>' }, { c: '>=' }, { c: '<=' }].slice(0, 3)).prog ? { prog: mk({ c: '<=' }), wrong: [mk({ c: '<' }), mk({ c: '>' }), mk({ c: '>=' }), mk({ c: '<=' }).replace('heappop(h)', 'heappop(h)\n        rooms -= 0').replace('rooms = max(rooms, len(h))', 'rooms += 1'), mk({ c: '<=' }).replace('sorted(', 'sorted(', 1).replace('iv = sorted(', 'iv = sorted(').replace('print(rooms', 'print(len(h)')], why: o => `Sort meetings by start; a heap of end times shows which room frees first. The peak heap size is the minimum rooms needed: ${o}.` } : null };
}),
F('ag-schedule', 'advanced-greedy', 'Scheduling', 'output', 'Medium', 8, r => {
  const jobs = Array.from({ length: 5 }, () => [r.int(1, 4), r.int(10, 60)]);
  const mk = p => `jobs = ${JSON.stringify(jobs)}\njobs.sort(key=lambda j: ${p.k})\nslots = [None] * 5\ntotal = 0\nfor d, pr in jobs:\n    for t in range(min(d, 5) ${p.o}, 0, -1):\n        if slots[t - 1] is None:\n            slots[t - 1] = pr\n            total += pr\n            break\nprint(total, slots)`;
  return { ...W(mk, { k: '-j[1]', o: '' }, [{ k: 'j[1]' }, { k: 'j[0]' }, { k: '(j[0], -j[1])' }, { o: '- 1' }, { k: '-j[0]' }]), why: o => `Highest-profit-first scheduling places each job in the latest free slot at or before its deadline: ${o}.` };
}),
F('ag-gas', 'advanced-greedy', 'Proof of choice', 'output', 'Hard', 8, r => {
  const gas = L(r, 6, 1, 6), cost = L(r, 6, 1, 6);
  const mk = p => `gas, cost = ${arr(gas)}, ${arr(cost)}\ntank = total = start = 0\nfor i in range(len(gas)):\n    tank += gas[i] - cost[i]\n    total += gas[i] - cost[i]\n    if tank < ${p.t}:\n        start = ${p.s}\n        tank = 0\nprint(start if total >= 0 else -1, total, tank)`;
  return { ...W(mk, { t: 0, s: 'i + 1' }, [{ t: 1 }, { s: 'i' }, { t: 0, s: 'i + 2' }, { t: -1 }, { s: '0' }]), why: o => `If the tank goes negative, no start at or before i works, so restart at i + 1; a start exists only if total gas covers total cost. Output: ${o}.` };
}),
// ---- mixed-patterns
F('mix-window-hash', 'mixed-patterns', 'Hashing window', 'output', 'Hard', 9, r => {
  const a = L(r, 9, 1, 4), k = r.int(2, 3);
  const mk = p => `a = ${arr(a)}\nk = ${k}\ncnt = {}\nbest = 0\nlo = 0\nfor hi, x in enumerate(a):\n    cnt[x] = cnt.get(x, 0) + 1\n    while cnt[x] ${p.c} k:\n        cnt[a[lo]] -= 1\n        lo += 1\n    best = max(best, hi - lo + 1)\nprint(best, lo)`;
  return { ...W(mk, { c: '>' }, [{ c: '>=' }, { c: '>' }].slice(0, 1)).prog ? { prog: mk({ c: '>' }), wrong: [mk({ c: '>=' }), mk({ c: '>' }).replace('hi - lo + 1', 'hi - lo'), mk({ c: '>' }).replace('lo += 1', 'lo += 2'), mk({ c: '>' }).replace('while', 'if'), mk({ c: '>' }).replace('best = max(best, hi - lo + 1)', 'best += 1')], why: o => `The window may contain each value at most ${k} times; shrink from the left whenever the newest value exceeds that. Longest window and left edge: ${o}.` } : null };
}),
F('mix-binary-greedy', 'mixed-patterns', 'Binary search greedy', 'output', 'Hard', 8, r => {
  const a = L(r, 7, 2, 12), k = r.int(2, 4);
  const mk = p => `a = ${arr(a)}\nk = ${k}\ndef ok(cap):\n    parts, cur = 1, 0\n    for x in a:\n        if cur + x > cap:\n            parts += 1\n            cur = 0\n        cur += x\n    return parts ${p.c} k\nlo, hi = ${p.lo}, sum(a)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if ok(mid):\n        hi = mid\n    else:\n        lo = mid + 1\nprint(lo)`;
  return { ...RP(mk({ c: '<=', lo: 'max(a)' }), [['parts <= k', 'parts < k'], ['cur + x > cap', 'cur + x >= cap'], ['cur = 0\n        cur += x', 'cur = x'], ['lo = mid + 1', 'lo = mid + 2'], ['hi = mid\n', 'hi = mid - 1\n'], ['hi = sum(a)', 'hi = sum(a) // 2'], ['(lo + hi) // 2', '(lo + hi + 1) // 2'], ['parts = 1', 'parts = 0']]), why: o => `Binary search the smallest maximum part sum: greedy packing tests whether ${k} parts suffice, and feasibility is monotonic in the cap. Answer: ${o}.` };
}),
F('mix-prefix-hash', 'mixed-patterns', 'Prefix hashing', 'output', 'Hard', 8, r => {
  const a = L(r, 9, 0, 1).map(x => (x ? 1 : -1));
  const mk = p => `a = ${arr(a)}\nfirst = {${p.i}}\ns = 0\nbest = 0\nfor i, x in enumerate(a):\n    s += x\n    if s in first:\n        best = max(best, i - first[s])\n    else:\n        first[s] = i\nprint(best, len(first))`;
  return { ...W(mk, { i: '0: -1' }, [{ i: '' }, { i: '0: 0' }, { i: '0: -2' }, { i: '1: -1' }, { i: '0: -1' }]).prog ? { prog: mk({ i: '0: -1' }), wrong: [mk({ i: '' }), mk({ i: '0: 0' }), mk({ i: '0: -1' }).replace('i - first[s]', 'i - first[s] + 1'), mk({ i: '0: -1' }).replace('first[s] = i', 'first[s] = i\n        pass').replace('else:\n        first[s] = i', 'first[s] = i'), mk({ i: '0: -1' }).replace('best = max(best, i - first[s])', 'best = i - first[s]')], why: o => `Prefix sums of +1/-1 values: equal prefix sums at two positions mean the stretch between them is balanced. Longest balanced run and distinct prefixes: ${o}.` } : null };
}),
];
