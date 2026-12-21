// Intermediate core-learning families. Python programs; every option is the real output of an executed program.
const F = (id, topic, sub, kind, diff, n, gen, extra = {}) => ({ id, topic, sub, kind, diff, n, gen, ...extra });
const W = (mk, p, muts) => ({ prog: mk(p), wrong: muts.map(m => mk({ ...p, ...m })) });
const L = (r, n = 6, lo = 1, hi = 9) => Array.from({ length: n }, () => r.int(lo, hi));
const arr = a => '[' + a.join(', ') + ']';
module.exports = [
// ---- prefix-sums
F('prefix-range', 'prefix-sums', 'Range sums', 'output', 'Medium', 9, r => {
  const a = L(r, 8, 1, 9), l = r.int(1, 3), h = r.int(4, 7);
  const mk = p => `a = ${arr(a)}\npre = [0]\nfor x in a:\n    pre.append(pre[-1] + ${p.x})\nprint(pre[${p.h}] - pre[${p.l}], pre[-1], pre[${p.h}])`;
  return { ...W(mk, { x: 'x', h: h + 1, l }, [{ h }, { l: l - 1 }, { l: l + 1 }, { x: 'x * 2' }, { x: 'x % 3' }]), why: o => `pre[k] holds the sum of the first k elements, so sum of a[${l}..${h}] = pre[${h + 1}] - pre[${l}]. Printed values: ${o}.` };
}),
F('prefix-products', 'prefix-sums', 'Prefix suffix products', 'output', 'Hard', 8, r => {
  const a = L(r, 5, 1, 5);
  const mk = p => `a = ${arr(a)}\nn = len(a)\nL = [1] * n\nR = [1] * n\nfor i in range(1, n):\n    L[i] = L[i - 1] * a[i - ${p.a}]\nfor i in range(n - 2, -1, -1):\n    R[i] = R[i + 1] * a[i + ${p.b}]\nprint([L[i] * R[i] for i in range(n)])`;
  return { ...W(mk, { a: 1, b: 1 }, [{ a: 0 }, { b: 0 }, { a: 0, b: 0 }, { a: 2 }, { b: 2 }]), why: o => `L[i] is the product of everything left of i and R[i] everything right of i; their product skips a[i]: ${o}.` };
}),
F('prefix-subarray', 'prefix-sums', 'Subarray sum hashing', 'output', 'Hard', 8, r => {
  const a = L(r, 8, -2, 4), k = r.int(2, 6);
  const mk = p => `a = ${arr(a)}\nk = ${k}\nseen = {${p.init}}\ns = 0\ncnt = 0\nfor x in a:\n    s += x\n    cnt += seen.get(s - k, 0)\n    ${p.upd}\nprint(cnt, len(seen))`;
  return { ...W(mk, { init: '0: 1', upd: 'seen[s] = seen.get(s, 0) + 1' }, [{ init: '' }, { upd: 'seen[s] = 1' }, { init: '0: 1', upd: 'pass' }, { init: '0: 2' }, { upd: 'seen[s] = seen.get(s, 0) + 2' }]), why: o => `A map from prefix sum to occurrences counts subarrays ending here with sum ${k} (s - k seen earlier); seeding {0: 1} counts subarrays starting at index 0: ${o}.` };
}),
F('prefix-diff', 'prefix-sums', 'Cumulative frequency', 'output', 'Medium', 8, r => {
  const n = 8, ops = Array.from({ length: 3 }, () => { const l = r.int(0, 5), h = r.int(l, 7); return [l, h, r.int(1, 4)]; });
  const mk = p => `n = ${n}\nd = [0] * (n + 1)\nfor l, r, v in ${JSON.stringify(ops)}:\n    d[l] += v\n    d[r + ${p.e}] -= v\nout = []\ns = 0\nfor i in range(n):\n    s += d[i]\n    out.append(s)\nprint(out)`;
  return { ...W(mk, { e: 1 }, [{ e: 0 }, { e: 2 }]).prog ? { prog: mk({ e: 1 }), wrong: [mk({ e: 0 }), mk({ e: 2 }), mk({ e: 1 }).replace('d[l] += v', 'd[l + 1] += v'), mk({ e: 1 }).replace('s += d[i]\n    out.append(s)', 'out.append(d[i])'), mk({ e: 1 }).replace('s += d[i]', 's = d[i]')], why: o => `A difference array adds v at l and removes it just after r; a running sum rebuilds the final values: ${o}.` } : null };
}),
// ---- backtracking
F('bt-subsets', 'backtracking', 'Subsets', 'output', 'Medium', 8, r => {
  const a = r.shuffle([1, 2, 3, 4, 5]).slice(0, 4), t = r.int(5, 9);
  const mk = p => `a = ${arr(a)}\nres = []\ndef go(i, cur, s):\n    if s ${p.c} ${t}:\n        return\n    if i == len(a):\n        res.append(tuple(cur))\n        return\n    go(i + 1, cur, s)\n    cur.append(a[i])\n    go(i + 1, cur, s + a[i])\n    cur.pop()\ngo(0, [], 0)\nprint(len(res), res[-1])`;
  return { ...W(mk, { c: '>' }, [{ c: '>=' }, { c: '>' }].slice(0, 1)).prog ? { prog: mk({ c: '>' }), wrong: [mk({ c: '>=' }), mk({ c: '>' }).replace('cur.pop()', 'pass'), mk({ c: '>' }).replace('go(i + 1, cur, s)\n    cur.append', 'cur.append').replace('cur.pop()\n', 'cur.pop()\n    go(i + 1, cur, s)\n'), mk({ c: '>' }).replace('i == len(a)', 'i == len(a) - 1'), mk({ c: '>' }).replace('s + a[i]', 's')], why: o => `Each element is skipped or taken; branches whose running sum exceeds ${t} are cut. The number of complete selections and the last one found print as ${o}.` } : null };
}),
F('bt-permutations', 'backtracking', 'Permutations', 'output', 'Medium', 8, r => {
  const a = r.shuffle(['a', 'b', 'c', 'd']).slice(0, 3 + r.int(0, 1)), k = r.int(1, 4);
  const mk = p => `a = ${JSON.stringify(a.join(''))}\nres = []\ndef go(cur, used):\n    if len(cur) == len(a):\n        res.append(cur)\n        return\n    for i in range(len(a)):\n        if ${p.skip}:\n            continue\n        go(cur + a[i], used | (1 << i))\ngo("", 0)\nprint(len(res), res[${k}], res[-1])`;
  return { ...W(mk, { skip: 'used >> i & 1' }, [{ skip: 'False' }, { skip: 'used >> i & 1 or i == 0' }, { skip: 'cur and a[i] < cur[-1]' }, { skip: 'a[i] in cur and i > 0' }]), why: o => `Permutations place each unused letter in each position, so letters are tried in input order: count, the entry at index ${k} and the last entry are ${o}.` };
}),
F('bt-combinations', 'backtracking', 'Combinations', 'output', 'Medium', 8, r => {
  const n = r.int(4, 6), k = r.int(2, 3);
  const mk = p => `res = []\ndef go(start, cur):\n    if len(cur) == ${k}:\n        res.append(tuple(cur))\n        return\n    for v in range(start, ${n} + ${p.e}):\n        cur.append(v)\n        go(v + ${p.s}, cur)\n        cur.pop()\ngo(1, [])\nprint(len(res), res[0], res[-1])`;
  return { ...W(mk, { e: 1, s: 1 }, [{ e: 0 }, { s: 0 }, { e: 2 }, { s: 2 }, { e: 0, s: 0 }]), why: o => `Combinations pick increasing values from 1..${n} (next start = v + 1), so each set appears once in sorted order: ${o}.` };
}),
// ---- greedy
F('greedy-intervals', 'greedy', 'Activity selection', 'output', 'Medium', 9, r => {
  const iv = Array.from({ length: 6 }, () => { const s = r.int(0, 12); return [s, s + r.int(1, 5)]; });
  const mk = p => `iv = ${JSON.stringify(iv)}\niv.sort(key=lambda t: ${p.k})\nend = -1\nchosen = []\nfor s, e in iv:\n    if s ${p.c} end:\n        chosen.append((s, e))\n        end = e\nprint(len(chosen), chosen[-1])`;
  return { ...W(mk, { k: 't[1]', c: '>=' }, [{ k: 't[0]' }, { c: '>' }, { k: 't[1] - t[0]' }, { k: '-t[0]' }, { k: '(t[1], -t[0])', c: '>' }]), why: o => `Sorting by earliest finish time and taking every interval that starts at or after the last chosen end is the optimal greedy: ${o}.` };
}),
F('greedy-coins', 'greedy', 'Local choices', 'output', 'Medium', 8, r => {
  const coins = r.pick([[1, 5, 10, 25], [1, 3, 4], [1, 5, 12], [1, 7, 10], [1, 2, 5, 10]]), amt = r.int(15, 45);
  const mk = p => `coins = ${arr(coins)}\nrest = ${amt}\nused = []\nfor c in sorted(coins${p.rv}):\n    while rest >= c:\n        rest -= c\n        used.append(c)\nprint(len(used), rest, used[:3])`;
  return { ...W(mk, { rv: ', reverse=True' }, [{ rv: '' }, { rv: ', reverse=True' }].slice(1, 2)).prog ? { prog: mk({ rv: ', reverse=True' }), wrong: [mk({ rv: '' }), mk({ rv: ', reverse=True' }).replace('rest >= c', 'rest > c'), mk({ rv: ', reverse=True' }).replace('while', 'if'), mk({ rv: ', reverse=True' }).replace('used[:3]', 'used[-3:]'), mk({ rv: ', reverse=True' }).replace('rest -= c', 'rest -= 1')], why: o => `Taking the largest coin that still fits is greedy; the count, leftover and first coins printed are ${o}. (Greedy is only guaranteed optimal for some coin systems.)` } : null };
}),
F('greedy-jump', 'greedy', 'Resource allocation', 'output', 'Hard', 8, r => {
  const a = L(r, 8, 0, 4);
  const mk = p => `a = ${arr(a)}\nfar = cur = jumps = 0\nfor i in range(len(a) - 1):\n    far = max(far, i + a[i])\n    if i == cur:\n        jumps += 1\n        cur = far\n    if cur >= len(a) - ${p.t}:\n        break\nprint(jumps, far, cur)`;
  return { ...W(mk, { t: 1 }, [{ t: 0 }, { t: 2 }, { t: 3 }]).prog ? { prog: mk({ t: 1 }), wrong: [mk({ t: 0 }), mk({ t: 2 }), mk({ t: 1 }).replace('far = max(far, i + a[i])', 'far = i + a[i]'), mk({ t: 1 }).replace('i == cur', 'i >= far'), mk({ t: 1 }).replace('cur = far', 'cur = i + a[i]')], why: o => `Track the farthest reachable index; when you reach the end of the current jump range, take another jump: ${o}.` } : null };
}),
// ---- sliding-window
F('sw-fixed', 'sliding-window', 'Fixed window', 'output', 'Easy', 9, r => {
  const a = L(r, 9, 1, 9), k = r.int(2, 4);
  const mk = p => `a = ${arr(a)}\nk = ${k}\ns = sum(a[:${p.i}])\nbest = s\nfor i in range(k, len(a)):\n    s += a[i] - a[i - ${p.o}]\n    best = ${p.b}(best, s)\nprint(best, s)`;
  return { ...W(mk, { i: 'k', o: 'k', b: 'max' }, [{ b: 'min' }, { o: 'k - 1' }, { o: 'k + 1' }, { i: 'k - 1' }, { i: 'k + 1' }]), why: o => `A window of ${k} elements slides: add the new element, subtract the one that left. Best sum and final window sum: ${o}.` };
}),
F('sw-variable', 'sliding-window', 'Variable window', 'output', 'Medium', 9, r => {
  const a = L(r, 9, 1, 5), t = r.int(7, 12);
  const mk = p => `a = ${arr(a)}\nlo = 0\ns = 0\nbest = 0\nfor hi in range(len(a)):\n    s += a[hi]\n    while s ${p.c} ${t}:\n        s -= a[lo]\n        lo += 1\n    best = max(best, hi - lo + ${p.e})\nprint(best, lo)`;
  return { ...W(mk, { c: '>', e: 1 }, [{ c: '>=' }, { e: 0 }, { e: 2 }]).prog ? { prog: mk({ c: '>', e: 1 }), wrong: [mk({ c: '>=', e: 1 }), mk({ c: '>', e: 0 }), mk({ c: '>', e: 2 }), mk({ c: '>', e: 1 }).replace('while', 'if'), mk({ c: '>', e: 1 }).replace('lo += 1', 'lo += 2')], why: o => `The window grows on the right and shrinks from the left while its sum exceeds ${t}; best length and final left edge print as ${o}.` } : null };
}),
F('sw-distinct', 'sliding-window', 'Frequency window', 'output', 'Hard', 8, r => {
  const s = Array.from({ length: 11 }, () => r.pick('abcd')).join(''), k = r.int(2, 3);
  const mk = p => `s = "${s}"\nk = ${k}\ncnt = {}\nlo = best = 0\nfor hi, ch in enumerate(s):\n    cnt[ch] = cnt.get(ch, 0) + 1\n    while len(cnt) ${p.c} k:\n        cnt[s[lo]] -= 1\n        if cnt[s[lo]] == 0:\n            ${p.d}\n        lo += 1\n    best = max(best, hi - lo + 1)\nprint(best, sorted(cnt))`;
  return { ...W(mk, { c: '>', d: 'del cnt[s[lo]]' }, [{ c: '>=' }, { d: 'pass' }, { c: '>', d: 'del cnt[ch]' }]).prog ? { prog: mk({ c: '>', d: 'del cnt[s[lo]]' }), wrong: [mk({ c: '>=', d: 'del cnt[s[lo]]' }), mk({ c: '>', d: 'pass' }), mk({ c: '>', d: 'del cnt[s[lo]]' }).replace('hi - lo + 1', 'hi - lo'), mk({ c: '>', d: 'del cnt[s[lo]]' }).replace('best = max(best, hi - lo + 1)', 'best += 1'), mk({ c: '>', d: 'del cnt[s[lo]]' }).replace('while', 'if')], why: o => `The window keeps at most ${k} distinct letters; a letter leaves the map only when its count reaches zero: ${o}.` } : null };
}),
// ---- advanced-binary-search
F('bs-rotated', 'advanced-binary-search', 'Rotated arrays', 'output', 'Hard', 8, r => {
  const n = r.int(7, 10), base = Array.from({ length: n }, (_, i) => 2 * i + 1), k = r.int(2, n - 2), a = base.slice(k).concat(base.slice(0, k)), x = r.pick(a);
  const mk = p => `a = ${arr(a)}\nx = ${x}\nlo, hi = 0, len(a) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if a[mid] == x:\n        print(mid)\n        break\n    if a[lo] <= a[mid]:\n        if a[lo] <= x ${p.c1} a[mid]:\n            hi = mid - 1\n        else:\n            lo = mid + 1\n    else:\n        if a[mid] < x <= a[hi]:\n            lo = mid + 1\n        else:\n            hi = mid - 1\nelse:\n    print(-1)`;
  return { ...W(mk, { c1: '<' }, [{ c1: '<=' }]).prog ? { prog: mk({ c1: '<' }), wrong: [mk({ c1: '<=' }), mk({ c1: '<' }).replace('a[lo] <= a[mid]', 'a[lo] < a[mid]'), mk({ c1: '<' }).replace('a[mid] < x <= a[hi]', 'a[mid] > x >= a[hi]'), mk({ c1: '<' }).replace('hi = mid - 1', 'hi = mid').replace('print(mid)', 'print(mid + 1)'), mk({ c1: '<' }).replace('print(mid)', 'print(a[mid])')], why: o => `One half of a rotated sorted array is always sorted; check whether x lies in that half to decide which side to keep. Result: ${o}.` } : null };
}),
F('bs-answer', 'advanced-binary-search', 'Search on answer', 'output', 'Hard', 9, r => {
  const a = L(r, 6, 2, 12), d = r.int(4, 9);
  const mk = p => `a = ${arr(a)}\nd = ${d}\nlo, hi = 1, max(a)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if sum((x + mid - 1) // mid ${p.e} for x in a) <= d:\n        hi = mid\n    else:\n        lo = mid + 1\nprint(lo)`;
  return { ...W(mk, { e: '' }, [{ e: '' }]).prog ? { prog: mk({ e: '' }), wrong: [mk({ e: '' }).replace('(x + mid - 1) // mid', 'x // mid'), mk({ e: '' }).replace('<= d', '< d'), mk({ e: '' }).replace('hi = mid', 'hi = mid - 1'), mk({ e: '' }).replace('lo = mid + 1', 'lo = mid').replace('lo < hi', 'lo + 1 < hi'), mk({ e: '' }).replace('(x + mid - 1) // mid', '(x + mid) // mid')], why: o => `Search for the smallest speed whose total ceil-division hours stays within ${d}: feasibility is monotonic in the speed, so binary search converges on ${o}.` } : null };
}),
F('bs-matrix', 'advanced-binary-search', 'Matrix search', 'output', 'Medium', 8, r => {
  const rows = 3, cols = 4, m = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => i * 10 + j * 2 + r.int(0, 1))), x = r.pick(m.flat());
  const mk = p => `m = ${JSON.stringify(m)}\nx = ${x}\nr, c = 0, len(m[0]) - 1\nsteps = 0\nwhile r < len(m) and c >= 0:\n    steps += 1\n    if m[r][c] == x:\n        break\n    elif m[r][c] ${p.c} x:\n        c -= 1\n    else:\n        r += 1\nprint(r, c, steps)`;
  return { ...W(mk, { c: '>' }, [{ c: '<' }]).prog ? { prog: mk({ c: '>' }), wrong: [mk({ c: '<' }), mk({ c: '>' }).replace('c = 0, len(m[0]) - 1', 'c = 0, 0').replace('c -= 1', 'c += 1'), mk({ c: '>' }).replace('r += 1', 'r += 2'), mk({ c: '>' }).replace('steps += 1', 'steps += 2'), mk({ c: '>=' })], why: o => `Starting at the top-right, move left when the value is too big and down when too small: row, column and steps for ${x} are ${o}.` } : null };
}),
// ---- linked-lists
F('ll-reverse', 'linked-lists', 'Reversal', 'output', 'Medium', 9, r => {
  const a = L(r, 5, 1, 9), k = r.int(2, 4);
  const mk = p => `class N:\n    def __init__(s, v, nx=None):\n        s.v, s.nx = v, nx\n\nh = None\nfor v in reversed(${arr(a)}):\n    h = N(v, h)\nprev, cur, i = None, h, 0\nwhile cur and i < ${k}:\n    ${p.b}\n    i += 1\nif ${p.t}:\n    h.nx = cur\nout, n = [], ${p.s}\nwhile n:\n    out.append(n.v)\n    n = n.nx\nprint(out)`;
  const good = 'nxt = cur.nx\n    cur.nx = prev\n    prev, cur = cur, nxt';
  return { ...W(mk, { b: good, t: 'True', s: 'prev' }, [{ s: 'h' }, { t: 'False' }, { b: 'nxt = cur.nx\n    cur.nx = prev\n    prev = cur\n    cur = nxt\n    i += 1' }, { b: 'nxt = cur.nx\n    prev, cur = cur, nxt' }, { s: 'cur' }]), why: o => `The first ${k} nodes are reversed in place and the old head h is linked to the rest; the list read from prev is ${o}.` };
}),
F('ll-fastslow', 'linked-lists', 'Fast slow', 'output', 'Medium', 9, r => {
  const n = r.int(4, 40);
  const mk = p => `nodes = list(range(1, ${n} + 1))\nslow = fast = 0\nwhile fast ${p.c} len(nodes) ${p.f}:\n    slow += 1\n    fast += 2\nprint(nodes[slow], slow)`;
  return { ...W(mk, { c: '<', f: '- 1' }, [{ c: '<', f: '' }, { c: '<=', f: '- 1' }, { c: '<', f: '- 2' }]).prog ? { prog: mk({ c: '<', f: '- 1' }), wrong: [mk({ c: '<', f: '' }), mk({ c: '<=', f: '- 1' }), mk({ c: '<', f: '- 2' }), mk({ c: '<', f: '- 1' }).replace('fast += 2', 'fast += 3'), mk({ c: '<', f: '- 1' }).replace('slow += 1', 'slow += 2')], why: o => `Fast moves two steps for every one of slow, so when fast reaches the end slow is at the middle (second middle for even lengths): ${o}.` } : null };
}),
F('ll-cycle', 'linked-lists', 'Cycles', 'output', 'Hard', 8, r => {
  const n = r.int(5, 9), c = r.int(0, n - 3);
  const mk = p => `nxt = [i + 1 for i in range(${n})]\nnxt[-1] = ${c}\nslow = fast = 0\nwhile True:\n    slow = nxt[slow]\n    fast = nxt[nxt[fast]]\n    if slow == fast:\n        break\nslow = ${p.s}\nsteps = 0\nwhile slow != fast:\n    slow = nxt[slow]\n    fast = nxt[fast]\n    steps += 1\nprint(slow, steps)`;
  return { ...W(mk, { s: 0 }, [{ s: 1 }, { s: 2 }, { s: 'nxt[0]' }]).prog ? { prog: mk({ s: 0 }), wrong: [mk({ s: 0 }).replace('fast = nxt[fast]', 'fast = nxt[nxt[fast]]'), mk({ s: 0 }).replace('steps += 1', 'steps += 2'), mk({ s: 0 }).replace('print(slow, steps)', 'print(fast + 1, steps)'), mk({ s: 0 }).replace('print(slow, steps)', 'print(slow, steps + 1)')], why: o => `After the pointers meet inside the cycle, restarting one at the head and moving both one step at a time makes them meet at the cycle entrance: ${o}.` } : null };
}),
// ---- stack-queue
F('stack-brackets', 'stack-queue', 'Stack', 'output', 'Medium', 9, r => {
  const s = Array.from({ length: 9 }, () => r.pick('()[]{}')).join('');
  const mk = p => `s = "${s}"\nst = []\npair = {")": "(", "]": "[", "}": "{"}\nbad = -1\nfor i, ch in enumerate(s):\n    if ch in pair.values():\n        st.append(ch)\n    elif not st or st.pop() != pair[ch]:\n        bad = i\n        ${p.b}\nprint(bad, len(st))`;
  return { ...W(mk, { b: 'break' }, [{ b: 'pass' }, { b: 'st.clear()' }, { b: 'bad += 1\n        break' }]), why: o => `Each opener is pushed; a closer must match the top of the stack. First failing index and leftover stack size: ${o}.` };
}),
F('stack-postfix', 'stack-queue', 'Expression evaluation', 'output', 'Medium', 8, r => {
  const toks = [r.int(2, 9), r.int(2, 9), r.pick(['+', '-', '*']), r.int(2, 9), r.pick(['+', '-', '*']), r.int(2, 5), r.pick(['-', '+'])];
  const mk = p => `t = ${JSON.stringify(toks.map(String))}\nst = []\nfor x in t:\n    if x in "+-*":\n        b = st.pop()\n        a = st.pop()\n        st.append(${p.e})\n    else:\n        st.append(int(x))\nprint(st)`;
  return { ...W(mk, { e: 'a + b if x == "+" else a - b if x == "-" else a * b' }, [{ e: 'a + b if x == "+" else b - a if x == "-" else a * b' }, { e: 'a + b if x == "+" else a - b if x == "-" else b * b' }, { e: 'a + b if x == "+" else a - b if x == "-" else a * b - 1' }, { e: 'a - b if x == "+" else a + b if x == "-" else a * b' }, { e: 'b if x == "+" else a if x == "-" else a * b' }]), why: o => `Postfix evaluation pops two operands (b first, then a) and pushes the result of a op b; the final stack is ${o}.` };
}),
F('queue-sim', 'stack-queue', 'Queue', 'output', 'Medium', 8, r => {
  const a = L(r, 5, 2, 9), q = r.int(3, 5);
  const mk = p => `from collections import deque\nd = deque(enumerate(${arr(a)}))\nt = 0\ndone = []\nwhile d:\n    i, left = d.popleft()\n    run = min(${q}, left)\n    t += run\n    if left - run ${p.c} 0:\n        d.${p.a}((i, left - run))\n    else:\n        done.append((i, t))\nprint(done)`;
  return { ...W(mk, { c: '>', a: 'append' }, [{ c: '>=' }, { a: 'appendleft' }, { c: '>', a: 'append' }].slice(0, 2)).prog ? { prog: mk({ c: '>', a: 'append' }), wrong: [mk({ c: '>=', a: 'append' }), mk({ c: '>', a: 'appendleft' }), mk({ c: '>', a: 'append' }).replace('t += run', 't += 1'), mk({ c: '>', a: 'append' }).replace('min(', 'max('), mk({ c: '>', a: 'append' }).replace('popleft', 'pop')], why: o => `Round-robin scheduling serves each job for at most ${q} units, then re-queues unfinished jobs at the back. Finish times: ${o}.` } : null };
}),
F('monotonic-stack', 'stack-queue', 'Next greater smaller', 'output', 'Hard', 9, r => {
  const a = L(r, 8, 1, 9);
  const mk = p => `a = ${arr(a)}\nres = [-1] * len(a)\nst = []\nfor i, x in enumerate(a):\n    while st and a[st[-1]] ${p.c} x:\n        res[st.pop()] = ${p.v}\n    st.append(i)\nprint(res)`;
  return { ...W(mk, { c: '<', v: 'x' }, [{ c: '<=' }, { c: '>' }, { v: 'i' }, { c: '>=', v: 'i' }, { c: '<', v: 'x - 1' }]), why: o => `A decreasing stack of indices is popped when a larger value arrives; that value is the popped element's next greater element: ${o}.` };
}),
// ---- trees-bst
F('tree-traversal', 'trees-bst', 'Dfs traversals', 'output', 'Medium', 9, r => {
  const vals = L(r, 6, 1, 20), seen = new Set(), vs = vals.filter(v => !seen.has(v) && seen.add(v));
  const mk = p => `class T:\n    def __init__(s, v):\n        s.v, s.l, s.r = v, None, None\n\ndef ins(t, v):\n    if not t:\n        return T(v)\n    if v ${p.c} t.v:\n        t.l = ins(t.l, v)\n    else:\n        t.r = ins(t.r, v)\n    return t\n\nroot = None\nfor v in ${arr(vs)}:\n    root = ins(root, v)\nout = []\ndef go(t):\n    if t:\n        ${p.o}\ngo(root)\nprint(out)`;
  const pre = 'out.append(t.v); go(t.l); go(t.r)', inn = 'go(t.l); out.append(t.v); go(t.r)', post = 'go(t.l); go(t.r); out.append(t.v)';
  return { ...W(mk, { c: '<', o: inn }, [{ o: pre }, { o: post }, { c: '>' }, { c: '>', o: pre }, { o: 'go(t.r); out.append(t.v); go(t.l)' }]), why: o => `Smaller values go left in this BST; in-order visits left, node, right (sorted order) while pre/post-order differ in when the node is recorded. Output: ${o}.` };
}),
F('tree-height', 'trees-bst', 'Height depth', 'output', 'Medium', 8, r => {
  const parent = [-1]; for (let i = 1; i < 9; i++) parent.push(r.int(0, i - 1));
  const mk = p => `par = ${arr(parent)}\nkids = {i: [] for i in range(len(par))}\nfor i, p in enumerate(par):\n    if p >= 0:\n        kids[p].append(i)\ndef h(u):\n    return ${p.h}\ndef d(u):\n    return 0 if par[u] < 0 else 1 + d(par[u])\nprint(h(0), max(d(u) for u in kids), sum(1 for u in kids if not kids[u]))`;
  return { ...W(mk, { h: '1 + max([h(v) for v in kids[u]], default=-1)' }, [{ h: '1 + max([h(v) for v in kids[u]], default=0)' }, { h: 'len(kids[u])' }, { h: 'sum(h(v) for v in kids[u]) + 1' }, { h: 'max([h(v) for v in kids[u]], default=-1)' }, { h: '1 + min([h(v) for v in kids[u]], default=-1)' }]), why: o => `Height counts edges on the longest downward path (a leaf has height 0); depth counts edges up to the root. Printed: ${o}.` };
}),
F('bst-search', 'trees-bst', 'Bst operations', 'output', 'Medium', 8, r => {
  const vs = [...new Set(L(r, 9, 1, 30))], t = r.pick(vs);
  const mk = p => `class T:\n    def __init__(s, v):\n        s.v, s.l, s.r = v, None, None\n\ndef ins(t, v):\n    if not t:\n        return T(v)\n    if v < t.v:\n        t.l = ins(t.l, v)\n    else:\n        t.r = ins(t.r, v)\n    return t\n\nroot = None\nfor v in ${arr(vs)}:\n    root = ins(root, v)\nt, path = root, []\nwhile t and t.v != ${t}:\n    path.append(t.v)\n    t = t.${p.m}\nprint(path, t.v if t else None)`;
  const m = 'l if ' + t + ' < t.v else t.r';
  return { prog: mk({ m }), wrong: [mk({ m: 'r if ' + t + ' < t.v else t.l' }), mk({ m: 'r' }), mk({ m: m }).replace('path.append(t.v)', 'path.insert(0, t.v)'), mk({ m: m }).replace('print(path, t.v if t else None)', 'print(len(path), t.v if t else None)'), mk({ m: m }).replace('print(path, t.v if t else None)', 'print(path[::-1] + [t.v], len(path))'), mk({ m: m }).replace('t.v != ' + t, 't.v < ' + t).replace('path.append(t.v)', 'path.append(t.v)')], why: o => `The search goes left when ${t} is smaller than the current value and right otherwise, so path and final node are ${o}.` };
}),
// ---- graphs
F('graph-bfs', 'graphs', 'Bfs', 'output', 'Medium', 9, r => {
  const n = 7, edges = Array.from({ length: 8 }, () => [r.int(0, n - 1), r.int(0, n - 1)]).filter(e => e[0] !== e[1]);
  const mk = p => `from collections import deque\nn = ${n}\ng = [[] for _ in range(n)]\nfor u, v in ${JSON.stringify(edges)}:\n    g[u].append(v)\n    g[v].append(u)\ndist = [-1] * n\ndist[0] = 0\nq = deque([0])\norder = []\nwhile q:\n    u = q.${p.pop}()\n    order.append(u)\n    for v in ${p.it}:\n        if dist[v] < 0:\n            dist[v] = dist[u] + 1\n            q.append(v)\nprint(order, dist)`;
  return { ...W(mk, { pop: 'popleft', it: 'g[u]' }, [{ pop: 'pop' }, { it: 'sorted(g[u], reverse=True)' }, { it: 'sorted(g[u])' }, { it: 'g[u][::-1]' }]), why: o => `BFS visits vertices in order of distance from 0 using a FIFO queue, scanning neighbours in the order edges were added: ${o}.` };
}),
F('graph-components', 'graphs', 'Components', 'output', 'Medium', 8, r => {
  const n = 8, edges = Array.from({ length: 5 }, () => [r.int(0, n - 1), r.int(0, n - 1)]);
  const mk = p => `n = ${n}\ng = [[] for _ in range(n)]\nfor u, v in ${JSON.stringify(edges)}:\n    g[u].append(v)\n    ${p.b}\nseen = [False] * n\nsizes = []\nfor s in range(n):\n    if seen[s]:\n        continue\n    st, size = [s], 0\n    seen[s] = True\n    while st:\n        u = st.pop()\n        size += 1\n        for v in g[u]:\n            if not seen[v]:\n                seen[v] = True\n                st.append(v)\n    sizes.append(size)\nprint(len(sizes), sorted(sizes))`;
  return { ...W(mk, { b: 'g[v].append(u)' }, [{ b: 'pass' }, { b: 'g[v].append(v)' }, { b: 'g[u].append(u)' }, { b: 'g[v].append(u)\n    seen = [False] * n' }]).prog ? { prog: mk({ b: 'g[v].append(u)' }), wrong: [mk({ b: 'pass' }), mk({ b: 'g[v].append(u)' }).replace('size += 1', 'size += 2'), mk({ b: 'g[v].append(u)' }).replace('sizes.append(size)', 'sizes.append(size - 1)'), mk({ b: 'g[v].append(u)' }).replace('if seen[s]:\n        continue', ''), mk({ b: 'g[v].append(u)' }).replace('seen[v] = True\n                st.append(v)', 'st.append(v)').replace('seen[s] = True', 'seen[s] = True')], why: o => `Edges are undirected (added both ways); each DFS from an unvisited vertex marks one component. Components and sorted sizes: ${o}.` } : null };
}),
F('graph-grid', 'graphs', 'Grid traversal', 'output', 'Medium', 8, r => {
  const rows = Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => (r.int(0, 2) ? '1' : '0')).join(''));
  const mk = p => `g = ${JSON.stringify(rows)}\nR, C = len(g), len(g[0])\nseen = set()\nareas = []\nfor i in range(R):\n    for j in range(C):\n        if g[i][j] == "1" and (i, j) not in seen:\n            st, a = [(i, j)], 0\n            seen.add((i, j))\n            while st:\n                x, y = st.pop()\n                a += 1\n                for dx, dy in ${p.d}:\n                    nx, ny = x + dx, y + dy\n                    if 0 <= nx < R and 0 <= ny < C and g[nx][ny] == "1" and (nx, ny) not in seen:\n                        seen.add((nx, ny))\n                        st.append((nx, ny))\n            areas.append(a)\nprint(len(areas), max(areas, default=0))`;
  const d4 = '((1, 0), (-1, 0), (0, 1), (0, -1))';
  return { ...W(mk, { d: d4 }, [{ d: '((1, 0), (0, 1))' }, { d: '((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1))' }, { d: '((1, 1), (-1, -1), (1, -1), (-1, 1))' }, { d: '((1, 0), (-1, 0))' }]), why: o => `Flood fill with 4-direction moves counts connected groups of "1" cells and finds the largest. Number of islands and biggest area: ${o}.` };
}),
// ---- heaps
F('heap-order', 'heaps', 'Min heap', 'output', 'Medium', 9, r => {
  const a = L(r, 7, 1, 30), k = r.int(2, 3);
  const mk = p => `import heapq\na = ${arr(a)}\nh = []\nfor x in a:\n    heapq.heappush(h, ${p.p})\nout = [heapq.heappop(h) for _ in range(${k})]\nprint(out, h[0], len(h))`;
  return { ...W(mk, { p: 'x' }, [{ p: '-x' }, { p: 'x % 5' }, { p: '-x % 7' }, { p: 'abs(x - 15)' }, { p: 'x // 3' }]), why: o => `heapq is a min-heap on the pushed value: it pops the smallest ${k}; what remains starts with the next smallest: ${o}.` };
}),
F('heap-topk', 'heaps', 'Top k', 'output', 'Medium', 8, r => {
  const a = L(r, 9, 1, 40), k = r.int(2, 4);
  const mk = p => `import heapq\na = ${arr(a)}\nh = []\nfor x in a:\n    heapq.heappush(h, x)\n    if len(h) > ${k}:\n        ${p.o}\nprint(sorted(h), h[0])`;
  return { ...W(mk, { o: 'heapq.heappop(h)' }, [{ o: 'h.pop()' }, { o: 'h.pop(0)' }, { o: 'heapq.heappop(h)' }].slice(0, 2)).prog ? { prog: mk({ o: 'heapq.heappop(h)' }), wrong: [mk({ o: 'h.pop()' }), mk({ o: 'h.pop(0)' }), mk({ o: 'heapq.heappop(h)' }).replace('heappush(h, x)', 'heappush(h, -x)'), mk({ o: 'heapq.heappop(h)' }).replace('len(h) > ', 'len(h) >= '), mk({ o: 'heapq.heappop(h)' }).replace('sorted(h), h[0]', 'sorted(h)[::-1], h[-1]')], why: o => `A size-${k} min-heap keeps the ${k} largest values seen, because the smallest is evicted whenever it grows: ${o}.` } : null };
}),
F('heap-merge', 'heaps', 'K way merge', 'output', 'Hard', 8, r => {
  const lists = Array.from({ length: 3 }, () => L(r, 3, 1, 15).sort((x, y) => x - y));
  const mk = p => `import heapq\nlists = ${JSON.stringify(lists)}\nh = [(l[0], i, 0) for i, l in enumerate(lists)]\nheapq.heapify(h)\nout = []\nwhile h:\n    v, i, j = heapq.heappop(h)\n    out.append(v)\n    if j + 1 < len(lists[i]):\n        heapq.heappush(h, (lists[i][j + ${p.j}], i, j + 1))\nprint(out, h)`;
  return { ...W(mk, { j: 1 }, [{ j: 0 }, { j: 1 }]).prog ? { prog: mk({ j: 1 }), wrong: [mk({ j: 0 }), mk({ j: 1 }).replace('out.append(v)', 'out.append(i)'), mk({ j: 1 }).replace('j + 1 < len', 'j < len').replace('lists[i][j + 1]', 'lists[i][j - 1 if j else 0]'), mk({ j: 1 }).replace('(l[0], i, 0)', '(l[-1], i, 0)'), mk({ j: 1 }).replace('heapq.heappop(h)', 'heapq.heappop(h[::-1])').replace('h[::-1]', 'h')], why: o => `The heap always holds the front element of each list; popping the smallest and pushing its successor yields the merged sorted order: ${o}.` } : null };
}),
];
