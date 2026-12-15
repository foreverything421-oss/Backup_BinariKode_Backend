// Beginner core-learning families (fundamentals .. two-pointers). gen(r) -> { prog, wrong[], why(out) } or complexity { progN, expectClass }.
const F = (id, topic, sub, kind, diff, n, gen, extra = {}) => ({ id, topic, sub, kind, diff, n, gen, ...extra });
const W = (mk, p, muts) => ({ prog: mk(p), wrong: muts.map(m => mk({ ...p, ...m })) });
const L = (r, n = 6, lo = 1, hi = 9) => Array.from({ length: n }, () => r.int(lo, hi));
const arr = a => '[' + a.join(', ') + ']';
const WORDS = ['level', 'stone', 'radar', 'rotor', 'apple', 'banana', 'planet', 'garden', 'silver', 'market', 'bridge', 'candle'];
module.exports = [
// ---- fundamentals
F('expr-types', 'fundamentals', 'Types and expressions', 'output', 'Medium', 9, r => {
  const a = r.int(7, 40), b = r.int(2, 6), c = r.int(2, 5);
  const mk = p => `a, b, c = ${a}, ${b}, ${c}\nprint(${p.e})`;
  return { ...W(mk, { e: 'a // b + a % b * c, a / b > c, a ** 2 % b' }, [{ e: 'a / b + a % b * c, a / b > c, a ** 2 % b' }, { e: 'a // b + a % (b * c), a / b > c, a ** 2 % b' }, { e: 'a // b + a % b * c, a // b > c, a ** 2 % b' }, { e: 'a // b + a % b * c, a / b > c, (a ** 2) // b' }]), why: o => `Evaluate operators by precedence: ** first, then * // %, then + and comparisons; // floors and / gives a float. Result: ${o}.` };
}),
F('function-design', 'fundamentals', 'Function design', 'output', 'Medium', 8, r => {
  const k = r.int(2, 5), x = r.int(2, 9), y = r.int(2, 9), z = r.int(2, 9);
  const mk = p => `def f(v, k=${k}, bias=${p.b}):\n    return v * k + bias\n\nprint(f(${x}), f(${y}, ${z}), f(${z}, bias=${y}), f(k=${x}, v=${y}))`;
  return { ...W(mk, { b: 1 }, [{ b: 0 }, { b: 2 }, { b: 5 }, { b: -1 }]), why: o => `Missing arguments use their defaults (k=${k}); keyword arguments can be given in any order. The four calls print ${o}.` };
}),
F('grade-branch', 'fundamentals', 'Conditional problem solving', 'output', 'Medium', 8, r => {
  const a = r.int(40, 60), b = r.int(61, 75), c = r.int(76, 90), xs = r.shuffle([a - 5, a, b, c, c + 5, b + 3, 100]).slice(0, 4);
  const mk = p => `def g(s):\n    if s >= ${p.c}:\n        return "A"\n    elif s >= ${p.b}:\n        return "B"\n    elif s > ${p.a}:\n        return "C"\n    return "D"\n\nprint("".join(g(s) for s in ${arr(xs)}))`;
  return { ...W(mk, { a, b, c }, [{ c: c + 1 }, { a: a - 1 }, { b: b + 1 }, { a: a + 1 }, { a: a - 6, b: b - 20 }]), why: o => `Each score takes the first matching branch top to bottom, and >= versus > matters exactly at the boundaries: ${o}.` };
}),
// ---- loops-patterns
F('nested-sum', 'loops-patterns', 'Nested iteration', 'output', 'Medium', 9, r => {
  const n = r.int(4, 8), m = r.int(2, 4);
  const mk = p => `s = 0\nfor i in range(${p.lo}, ${n}):\n    for j in range(i, ${n}, ${p.st}):\n        if (i + j) % ${m} == ${p.r}:\n            s += j - i + 1\nprint(s)`;
  return { ...W(mk, { lo: 0, st: 1, r: 0 }, [{ lo: 1 }, { st: 2 }, { r: 1 }, { st: 2, r: 1 }, { lo: 2, r: 2 % m }]), why: o => `Walk the pairs (i, j) with j from i upward; only pairs whose sum is divisible by ${m} add j - i + 1. Total ${o}.` };
}),
F('row-pattern', 'loops-patterns', 'Number patterns', 'output', 'Medium', 8, r => {
  const n = r.int(3, 5), k = r.int(2, 3);
  const mk = p => `for i in range(${p.s}, ${n + p.e}):\n    print("".join(str((i * j) % ${p.m}) for j in range(1, ${p.w} + i)), end="|")`;
  return { ...W(mk, { s: 1, e: 1, m: 10, w: k }, [{ s: 0 }, { e: 0 }, { m: 7 }, { w: k + 1 }, { m: 3 }]), why: o => `Row i prints (i*j) % 10 for j = 1..${k}+i-1, followed by "|" with no newline: ${o}.` };
}),
F('collatz', 'loops-patterns', 'Iteration', 'output', 'Hard', 8, r => {
  const n = r.int(5, 40);
  const mk = p => `n = ${n}\nsteps = 0\ntotal = 0\nwhile n != 1 and steps < ${p.cap}:\n    n = n // 2 if n % 2 == 0 else ${p.a} * n + ${p.b}\n    steps += 1\n    total += n % ${p.m}\nprint(steps, total)`;
  return { ...W(mk, { cap: 50, a: 3, b: 1, m: 5 }, [{ cap: 4 }, { b: 2 }, { m: 3 }, { m: 7 }, { cap: 7, m: 4 }]), why: o => `Each step halves even n or applies 3n+1; the loop stops at 1 (or after the cap). Steps and the running sum of n % 5 print as ${o}.` };
}),
// ---- mathematics
F('gcd-trace', 'mathematics', 'Gcd lcm', 'output', 'Medium', 9, r => {
  const g = r.int(2, 9), a = g * r.int(2, 9), b = g * r.int(2, 9) + (r.int(0, 1) ? g : 0);
  const mk = p => `def gcd(a, b):\n    steps = 0\n    while b:\n        a, b = b, a % b\n        steps += 1\n    return a, steps\n\nx, y = ${a}, ${b}\ng, s = gcd(x, y)\nprint(${p.o})`;
  return { ...W(mk, { o: 'g, s, x // g * y' }, [{ o: 'g, s, x * y' }, { o: 'g, s + 1, x // g * y' }, { o: 's, g, x // g * y' }, { o: 'g, s, x // g + y' }, { o: 'x % y, s, x // g * y' }]), why: o => `Euclid's algorithm replaces (a, b) by (b, a % b) until b is 0; it prints the gcd, the number of steps and lcm = x/g*y: ${o}.` };
}),
F('prime-count', 'mathematics', 'Primes', 'output', 'Medium', 8, r => {
  const lo = r.int(1, 6), hi = lo + r.int(30, 55);
  const mk = p => `def is_prime(n):\n    if n < ${p.t}:\n        return False\n    i = 2\n    while i * i ${p.c} n:\n        if n % i == 0:\n            return False\n        i += 1\n    return True\n\nps = [n for n in range(${lo}, ${hi + p.e}) if is_prime(n)]\nprint(len(ps), sum(ps))`;
  return { ...W(mk, { t: 2, c: '<=', e: 0 }, [{ c: '<' }, { t: 0 }, { t: 3 }, { e: 1 }, { e: -1 }, { t: 5 }]), why: o => `Trial division up to sqrt(n) with i*i <= n; counting primes in [${lo}, ${hi}) gives count and sum ${o}.` };
}),
F('digit-ops', 'mathematics', 'Digits', 'output', 'Medium', 8, r => {
  const n = r.int(1234, 98765), m = r.int(3, 9);
  const mk = p => `n = ${n}\nrev = 0\nsq = 0\nwhile n > 0:\n    d = n % 10\n    rev = rev * 10 + d\n    sq += d ${p.op} ${p.k}\n    n //= 10\nprint(rev, sq)`;
  return { ...W(mk, { op: '*', k: 'd' }, [{ op: '+' }, { k: 2 }, { op: '%', k: m }, { k: 'rev % 10' }]), why: o => `The loop peels digits from the right: rev rebuilds the reversed number and sq accumulates the digit-based term. Final values: ${o}.` };
}),
F('pow-fib', 'mathematics', 'Powers', 'output', 'Medium', 8, r => {
  const b = r.int(2, 9), e = r.int(5, 20), m = r.int(7, 97), k = r.int(6, 14);
  const mk = p => `def fib(n):\n    a, b = ${p.f}\n    for _ in range(n):\n        a, b = b, a + b\n    return a\n\nprint(pow(${b}, ${e}, ${m}), fib(${k}) % ${m}, ${b} ** ${e} % ${m} == pow(${b}, ${e}, ${m}))`;
  return { ...W(mk, { f: '0, 1' }, [{ f: '1, 1' }, { f: '1, 2' }, { f: '0, 2' }, { f: '2, 1' }]), why: o => `pow(b, e, m) is modular exponentiation and fib starts at 0, 1 (so fib(${k}) differs from a 1,1 start): ${o}.` };
}),
// ---- complexity (measured)
F('single-loop', 'complexity', 'Constant linear', 'complexity', 'Easy', 8, r => {
  const st = r.pick([1, 2, 3]), v = r.pick(['i', 'k', 'idx']), c = r.int(1, 3);
  return { expectClass: 'O(n)', progN: n => `count = 0\nfor ${v} in range(0, ${n}, ${st}):\n${'    count += 1\n'.repeat(c)}print(count)` };
}),
F('constant-time', 'complexity', 'Constant linear', 'complexity', 'Easy', 7, r => {
  const c = r.int(2, 9), v = r.pick(['x', 'y', 'total']);
  return { expectClass: 'O(1)', progN: n => `count = 0\nfor _ in range(${c * 3}):\n    count += 1\n${v} = ${n} * ${c} + 1\nif ${v} % 2 == 0:\n    count += 1\nprint(count)` };
}),
F('nested-quad', 'complexity', 'Quadratic', 'complexity', 'Medium', 8, r => {
  const f = r.pick(['range(N)', 'range(i)', 'range(i, N)']), c = r.int(1, 2);
  return { expectClass: 'O(n^2)', progN: n => `count = 0\nfor i in range(${n}):\n    for j in ${f.replace('N', n)}:\n${'        count += 1\n'.repeat(c)}print(count)` };
}),
F('halving', 'complexity', 'Logarithmic', 'complexity', 'Medium', 8, r => {
  const d = r.pick([2, 2, 3, 4]), v = r.pick(['m', 'k', 'x']);
  return { expectClass: 'O(log n)', progN: n => `${v} = ${n}\ncount = 0\nwhile ${v} > 1:\n    ${v} //= ${d}\n    count += 1\nprint(count)` };
}),
F('nested-log', 'complexity', 'Nested loop analysis', 'complexity', 'Hard', 8, r => {
  const d = r.pick([2, 3]);
  return { expectClass: 'O(n log n)', progN: n => `count = 0\nfor i in range(${n}):\n    j = ${n}\n    while j > 1:\n        j //= ${d}\n        count += 1\nprint(count)` };
}),
F('sequential-loops', 'complexity', 'Nested loop analysis', 'complexity', 'Medium', 8, r => {
  const c = r.int(1, 3);
  return { expectClass: 'O(n)', progN: n => `count = 0\nfor i in range(${n}):\n    count += 1\nfor j in range(${n * c}):\n    count += 1\nfor k in range(${c * 4}):\n    count += 1\nprint(count)` };
}),
F('harmonic', 'complexity', 'Algorithm comparison', 'complexity', 'Hard', 8, r => {
  const s = r.pick(['i', 'i + 0']);
  return { expectClass: 'O(n log n)', progN: n => `count = 0\nfor i in range(1, ${n} + 1):\n    for j in range(${s}, ${n} + 1, i):\n        count += 1\nprint(count)` };
}),
// ---- arrays
F('arr-minmax', 'arrays', 'Min max', 'output', 'Easy', 8, r => {
  const a = L(r, 8, 1, 7);
  const mk = p => `a = ${arr(a)}\nlo = hi = 0\nfor i in range(${p.s}, len(a)):\n    if a[i] ${p.c1} a[hi]:\n        hi = i\n    if a[i] ${p.c2} a[lo]:\n        lo = i\nprint(a[lo], a[hi], lo, hi)`;
  return { ...W(mk, { s: 1, c1: '>', c2: '<' }, [{ c1: '>=' }, { c2: '<=' }, { c1: '>=', c2: '<=' }, { s: 2 }, { c1: '<', c2: '>' }, { s: 0, c1: '>=' }]), why: o => `lo and hi track the index of the smallest and largest value; strict comparisons keep the FIRST occurrence on ties while >= or <= would move to the last one: ${o}.` };
}),
F('arr-rotate', 'arrays', 'Rotation', 'output', 'Medium', 9, r => {
  const a = L(r, r.int(5, 8), 1, 30), k = r.int(1, a.length - 1);
  const mk = p => `a = ${arr(a)}\nk = ${k}\nprint(${p.e})`;
  return { ...W(mk, { e: 'a[-k:] + a[:-k]' }, [{ e: 'a[k:] + a[:k]' }, { e: 'a[:k][::-1] + a[k:][::-1]' }, { e: 'a[-k:][::-1] + a[:-k]' }, { e: 'a[k - 1:] + a[:k - 1]' }, { e: 'a[:-k] + a[-k:]' }]), why: o => `Rotating right by ${k} moves the last ${k} elements to the front: a[-k:] + a[:-k] = ${o}.` };
}),
F('arr-inplace', 'arrays', 'In place', 'output', 'Hard', 8, r => {
  const a = L(r, 8, 0, 4), v = r.int(0, 2);
  const mk = p => `a = ${arr(a)}\nw = 0\nfor x in a:\n    if x ${p.c} ${p.v}:\n        a[w] = x\n        w += 1\nprint(w, a)`;
  return { ...W(mk, { c: '!=', v }, [{ c: '==' }, { c: '>' }, { c: '<', v: v + 2 }, { v: v + 1 }, { c: '>=' }]), why: o => `Write-pointer compaction copies kept values to the front without clearing the rest, so the tail still holds old values: ${o}.` };
}),
F('arr-frequency', 'arrays', 'Frequency', 'output', 'Medium', 8, r => {
  const a = L(r, 9, 1, 5);
  const mk = p => `a = ${arr(a)}\ncnt = [0] * 6\nfor x in a:\n    cnt[x] += 1\nbest = ${p.b}\nprint(best, cnt[best], cnt.index(max(cnt)))`;
  return { ...W(mk, { b: 'max(range(6), key=lambda v: cnt[v])' }, [{ b: 'cnt.index(min(cnt[1:]))' }, { b: 'min(range(1, 6), key=lambda v: cnt[v])' }, { b: 'len(set(a))' }, { b: 'sum(1 for c in cnt if c > 1)' }, { b: 'max(range(6), key=lambda v: (cnt[v], v))' }]), why: o => `cnt is a frequency table; max(..., key=count) returns the first most frequent value on ties: ${o}.` };
}),
F('arr-index-error', 'arrays', 'Traversal', 'error', 'Easy', 7, r => {
  const n = r.int(3, 6), v = r.pick(['a', 'nums', 'data']);
  const progs = [`${v} = list(range(${n}))\nfor i in range(len(${v}) + 1):\n    print(${v}[i], end=" ")`, `${v} = [0] * ${n}\n${v}[${n}] = 1`, `${v} = list(range(${n}))\nprint(${v}[-${n + 1}])`, `${v} = [1, 2, 3]\nprint(${v}.index(${n + 5}))`, `${v} = list(range(${n}))\n${v}.remove(${n + 9})`];
  return { prog: r.pick(progs), why: o => `The program raises ${o}: the offending access or lookup is outside the list or absent from it.` };
}, { lang: 'python' }),
// ---- strings
F('str-slice', 'strings', 'Traversal', 'output', 'Easy', 9, r => {
  const w = r.pick(WORDS), i = r.int(1, 2), j = r.int(3, 5);
  const mk = p => `s = "${w}"\nprint(${p.e})`;
  return { ...W(mk, { e: `s[${i}:${j}], s[-${i}], s[::${i + 1}], s[${j}:]` }, [{ e: `s[${i}:${j + 1}], s[-${i}], s[::${i + 1}], s[${j}:]` }, { e: `s[${i}:${j}], s[${i}], s[::${i + 1}], s[${j}:]` }, { e: `s[${i}:${j}], s[-${i}], s[::${i}], s[${j}:]` }, { e: `s[${i}:${j}], s[-${i}], s[::${i + 1}], s[${j + 1}:]` }, { e: `s[${i - 1}:${j}], s[-${i}], s[::${i + 1}], s[${j}:]` }]), why: o => `Slices include the start and exclude the end; negative indices count from the end and the third slice value is the step: ${o}.` };
}),
F('str-freq', 'strings', 'Character frequency', 'output', 'Medium', 8, r => {
  const w = r.pick(WORDS) + r.pick(WORDS).slice(0, 3);
  const mk = p => `s = "${w}"\nf = {}\nfor ch in s:\n    f[ch] = f.get(ch, 0) + 1\nbest = ${p.b}\nprint(best, f[best], len(f))`;
  return { ...W(mk, { b: 'max(f, key=f.get)' }, [{ b: 'min(f, key=f.get)' }, { b: 'max(f)' }, { b: 'min(f)' }, { b: 'sorted(f, key=lambda c: (-f[c], c))[-1]' }, { b: 's[-1]' }]), why: o => `A dictionary counts characters; max(f, key=f.get) returns the first character that reaches the highest count: ${o}.` };
}),
F('str-palin', 'strings', 'Palindromes', 'output', 'Medium', 8, r => {
  const ws = r.shuffle(['level', 'stone', 'radar', 'Noon', 'Rotor', 'nur un', 'abba', 'abcba', 'plain', 'Aba', 'a b a', 'xyz']).slice(0, 6);
  const mk = p => `def ok(s):\n    t = ${p.t}\n    return t == t[::-1]\n\nprint(*[int(ok(w)) for w in ${JSON.stringify(ws)}])`;
  return { ...W(mk, { t: 's.lower().replace(" ", "")' }, [{ t: 's' }, { t: 's.lower()' }, { t: 's.replace(" ", "")' }, { t: 's[:3]' }, { t: 's[1:]' }, { t: 's.lower().replace(" ", "")[1:]' }, { t: 's.upper()[::2]' }]), why: o => `The check normalises case and removes spaces before comparing with the reverse: ${o}.` };
}),
F('str-words', 'strings', 'Word processing', 'output', 'Medium', 8, r => {
  const ws = r.shuffle(WORDS).slice(0, 4), sep = r.pick(['  ', ' ', ',']);
  const mk = p => `s = "${ws.join(sep)}"\nparts = s.${p.f}\nprint(len(parts), "-".join(p[0] for p in parts), parts[-1][::-1])`;
  return { ...W(mk, { f: sep === ',' ? 'split(",")' : 'split()' }, [{ f: 'split(" ")' }, { f: 'split("a")' }, { f: 'split(",")' }, { f: 'partition(" ")[::2]' }, { f: 'split()[:-1]' }]), why: o => `split() with no argument splits on runs of whitespace, while split(" ") keeps empty pieces: ${o}.` };
}),
F('str-compress', 'strings', 'Compression', 'output', 'Hard', 8, r => {
  const s = Array.from({ length: r.int(3, 5) }, () => r.pick('abc').repeat(r.int(1, 4))).join('');
  const mk = p => `s = "${s}"\nout = []\ni = 0\nwhile i < len(s):\n    j = i\n    while j < len(s) and s[j] == s[i]:\n        j += 1\n    out.append(s[i] + ${p.cnt})\n    i = j\nr = "".join(out)\nprint(r, len(r))`;
  return { ...W(mk, { cnt: 'str(j - i)' }, [{ cnt: 'str(j - i - 1)' }, { cnt: '""' }, { cnt: 'str(j)' }, { cnt: 'str(i)' }, { cnt: 'str(j - i) * 2' }]), why: o => `Run-length encoding replaces each maximal run with its character and run length j - i: ${o}.` };
}),
// ---- recursion
F('rec-trace', 'recursion', 'Call stack', 'output', 'Medium', 9, r => {
  const n = r.int(3, 6), k = r.int(2, 4);
  const mk = body => `def f(n):\n    if n <= 0:\n        return\n    print(n, end=" ")\n    ${body}\n\nf(${n})`;
  return { prog: mk(`f(n - 1)\n    print(n * ${k}, end=" ")`), wrong: [mk(`print(n * ${k}, end=" ")\n    f(n - 1)`), mk(`f(n - 2)\n    print(n * ${k}, end=" ")`), mk(`f(n - 1)\n    print(n, end=" ")`), mk(`f(n - 1)\n    print(n * ${k + 1}, end=" ")`)], why: o => `Prints before the recursive call run on the way down (descending), prints after it run while the calls return (ascending): ${o}.` };
}),
F('rec-math', 'recursion', 'Recursive math', 'output', 'Medium', 9, r => {
  const n = r.int(4, 9), m = r.int(2, 4);
  const mk = p => `def f(n):\n    if n < ${p.b}:\n        return ${p.r}\n    return ${p.c}\n\nprint(f(${n}))`;
  return { ...W(mk, { b: 2, r: 'n', c: `f(n - 1) + f(n - 2) + ${m}` }, [{ c: 'f(n - 1) + f(n - 2)' }, { r: 1 }, { b: 3 }, { c: `f(n - 1) + ${m}` }, { c: `f(n - 1) + f(n - 2) * ${m}` }]), why: o => `Unroll the recurrence from the base case (n < 2 returns n) upward; f(${n}) = ${o}.` };
}),
F('rec-string', 'recursion', 'String recursion', 'output', 'Medium', 8, r => {
  const w = r.pick(WORDS);
  const mk = p => `def f(s):\n    if len(s) <= ${p.b}:\n        return s\n    return ${p.c}\n\nprint(f("${w}"))`;
  return { ...W(mk, { b: 1, c: 'f(s[1:]) + s[0]' }, [{ c: 's[0] + f(s[1:])' }, { b: 2 }, { c: 'f(s[:-1]) + s[-1]' }, { c: 'f(s[2:]) + s[0]' }, { c: 'f(s[1:]) + s[-1]' }]), why: o => `Each call moves the first character behind the recursive result, which reverses the string: ${o}.` };
}),
F('rec-error', 'recursion', 'Base cases', 'error', 'Easy', 6, r => {
  const n = r.int(2, 9);
  const progs = [`def f(n):\n    return n + f(n - 1)\n\nprint(f(${n}))`, `def f(n):\n    if n == 0:\n        return 1\n    return n * f(n - ${r.int(2, 3)})\n\nprint(f(${n * 2 + 1}))`];
  return { prog: r.pick(progs), why: o => `The recursion never reaches its base case, so the call stack overflows and Python raises ${o}.` };
}, { lang: 'python' }),
// ---- hashing
F('hash-count', 'hashing', 'Frequency map', 'output', 'Medium', 9, r => {
  const a = L(r, 9, 1, 6), k = r.int(2, 3);
  const mk = p => `a = ${arr(a)}\nd = {}\nfor x in a:\n    d[x] = d.get(x, 0) + ${p.inc}\nprint(sorted(k for k in d if d[k] ${p.c} ${k}), len(d), sum(d.values()))`;
  return { ...W(mk, { inc: 1, c: '>=' }, [{ c: '>' }, { inc: 2 }, { c: '==' }, { c: '<' }, { c: '<=' }]), why: o => `d counts occurrences; the keys whose count satisfies the test, the number of distinct keys and the total count print as ${o}.` };
}),
F('hash-twosum', 'hashing', 'Complement lookup', 'output', 'Hard', 8, r => {
  const a = L(r, 7, 1, 12), t = r.int(8, 18);
  const mk = p => `a = ${arr(a)}\nseen = {}\nres = []\nfor i, x in enumerate(a):\n    if ${t} - x in seen:\n        res.append((seen[${t} - x], i))\n    ${p.u}\nprint(res)`;
  return { ...W(mk, { u: 'seen[x] = i' }, [{ u: 'seen.setdefault(x, i)' }, { u: 'pass' }, { u: 'seen[x] = i + 1' }, { u: 'seen[x] = 0' }]), why: o => `Each element looks up its complement ${t} - x among earlier elements, and later duplicates overwrite earlier indices unless setdefault is used: ${o}.` };
}),
F('hash-group', 'hashing', 'Grouping', 'output', 'Medium', 8, r => {
  const ws = r.shuffle(['tea', 'eat', 'ate', 'tan', 'nat', 'bat', 'tab', 'abt', 'cat', 'act']).slice(0, 6);
  const mk = p => `ws = ${JSON.stringify(ws)}\ng = {}\nfor w in ws:\n    g.setdefault(${p.k}, []).append(w)\nprint(len(g), max(len(v) for v in g.values()), sorted(g.values())[0])`;
  return { ...W(mk, { k: '"".join(sorted(w))' }, [{ k: 'w[0]' }, { k: 'len(w)' }, { k: 'w[-1]' }, { k: 'w' }, { k: 'sum(map(ord, w)) % 5' }]), why: o => `Words that are anagrams share the same sorted-letter key, so each group holds one anagram class: ${o}.` };
}),
F('hash-dupes', 'hashing', 'Duplicate detection', 'output', 'Easy', 8, r => {
  const a = L(r, 8, 1, 9);
  const mk = p => `a = ${arr(a)}\ns = set()\nout = []\nfor x in a:\n    if x in s:\n        out.append(x)\n    ${p.u}\nprint(out, len(s))`;
  return { ...W(mk, { u: 's.add(x)' }, [{ u: 'pass' }, { u: 's = {x}' }, { u: 's.add(x + 1)' }, { u: 'if x % 2: s.add(x)' }]), why: o => `A set remembers values already seen; each repeat is appended to out. Result ${o}.` };
}),
// ---- sorting
F('sort-bubble', 'sorting', 'Bubble', 'output', 'Medium', 9, r => {
  const a = L(r, 6, 1, 9), p0 = r.int(1, 2);
  const mk = p => `a = ${arr(a)}\nfor p in range(${p0}):\n    for i in range(len(a) - 1${p.e}):\n        if a[i] ${p.c} a[i + 1]:\n            a[i], a[i + 1] = a[i + 1], a[i]\nprint(a)`;
  return { ...W(mk, { e: ' - p', c: '>' }, [{ e: '' }, { c: '<' }, { c: '>=' }, { e: ' - 1' }, { c: '!=' }]), why: o => `After ${p0} bubble pass(es), the largest ${p0} values are in their final places at the end: ${o}.` };
}),
F('sort-insertion', 'sorting', 'Insertion', 'output', 'Medium', 8, r => {
  const a = L(r, 6, 1, 9), k = r.int(2, 4);
  const mk = p => `a = ${arr(a)}\nfor i in range(1, ${p.k}):\n    v = a[i]\n    j = i - 1\n    while j >= 0 and a[j] ${p.c} v:\n        a[j + 1] = a[j]\n        j -= 1\n    a[j + 1] = v\nprint(a)`;
  return { ...W(mk, { k, c: '>' }, [{ k: k + 1 }, { c: '<' }, { k: k - 1 }, { k: 6 }, { c: '>=' }]), why: o => `Insertion sort keeps the prefix sorted: after ${k - 1} insertions the first ${k} elements are in order and the rest are untouched: ${o}.` };
}),
F('sort-key', 'sorting', 'Applications', 'output', 'Medium', 8, r => {
  const ws = r.shuffle(['pear', 'fig', 'apple', 'kiwi', 'plum', 'lime', 'date', 'banana']).slice(0, 6);
  const mk = p => `w = ${JSON.stringify(ws)}\nprint(sorted(w${p.k}))`;
  return { ...W(mk, { k: ', key=lambda s: (len(s), s)' }, [{ k: ', key=len' }, { k: ', key=lambda s: (-len(s), s)' }, { k: ', key=lambda s: s[-1]' }, { k: ', key=lambda s: (len(s), s), reverse=True' }, { k: '' }]), why: o => `sorted is stable and orders by the key tuple (length, then text): ${o}. Equal keys keep their original relative order.` };
}),
F('sort-stable', 'sorting', 'Stability', 'output', 'Hard', 8, r => {
  const pairs = Array.from({ length: 6 }, (_, i) => `("${'abcdef'[i]}", ${r.int(1, 3)})`);
  const mk = p => `p = [${pairs.join(', ')}]\np.sort(key=lambda t: ${p.k}${p.r})\nprint("".join(t[0] for t in p))`;
  return { ...W(mk, { k: 't[1]', r: '' }, [{ r: ', reverse=True' }, { k: '-t[1]' }, { k: 't[0]', r: ', reverse=True' }, { k: '(t[1], t[0])', r: ', reverse=True' }, { k: '(-t[1], t[0])' }]), why: o => `Python's sort is stable: elements with equal keys keep their input order, and reverse=True also preserves the original order of equal elements: ${o}.` };
}),
// ---- searching
F('bsearch-trace', 'searching', 'Binary search', 'output', 'Medium', 9, r => {
  const a = Array.from({ length: r.int(7, 12) }, (_, i) => i * r.int(2, 3) + 1), x = r.pick(a);
  const base = `a = ${arr(a)}\nx = ${x}\nlo, hi = 0, len(a) - 1\nsteps = 0\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    steps += 1\n    if a[mid] == x:\n        break\n    elif a[mid] < x:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint(mid, steps)`;
  return { prog: base, wrong: [base.replace('(lo + hi) // 2', '(lo + hi + 1) // 2'), base.replace('lo = mid + 1', 'lo = mid + 2'), base.replace('hi = mid - 1', 'hi = mid - 2'), base.replace('a[mid] < x', 'a[mid] > x'), base.replace('(lo + hi) // 2', 'lo + (hi - lo) // 3')], why: o => `Binary search halves [lo, hi] each step; mid index and number of probes for ${x} print as ${o}.` };
}),
F('bound-search', 'searching', 'Lower upper bound', 'output', 'Hard', 9, r => {
  const a = [], n = r.int(6, 10); let v = r.int(1, 3); for (let i = 0; i < n; i++) { a.push(v); v += r.int(0, 2); }
  const x = r.pick(a);
  const mk = p => `import bisect\na = ${arr(a)}\nx = ${x}\nprint(${p.e})`;
  return { ...W(mk, { e: 'bisect.bisect_left(a, x), bisect.bisect_right(a, x), bisect.bisect_right(a, x) - bisect.bisect_left(a, x)' }, [{ e: 'bisect.bisect_right(a, x), bisect.bisect_left(a, x), bisect.bisect_left(a, x) - bisect.bisect_right(a, x)' }, { e: 'bisect.bisect_left(a, x), bisect.bisect_right(a, x), a.index(x)' }, { e: 'bisect.bisect_left(a, x) - 1, bisect.bisect_right(a, x) - 1, a.count(x) - 1' }, { e: 'bisect.bisect_left(a, x), bisect.bisect_right(a, x) + 1, a.count(x) + 1' }]), why: o => `bisect_left is the first index of x and bisect_right the index after its last copy, so their difference is the count: ${o}.` };
}),
F('first-last', 'searching', 'First last occurrence', 'output', 'Medium', 8, r => {
  const a = [r.int(1, 2), r.int(2, 4), r.int(2, 4), r.int(3, 6), r.int(3, 6), r.int(4, 8), r.int(7, 9)].sort((p, q) => p - q), x = r.pick(a);
  const base = `a = ${arr(a)}\nx = ${x}\nlo, hi, first = 0, len(a) - 1, -1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if a[mid] >= x:\n        first = mid\n        hi = mid - 1\n    else:\n        lo = mid + 1\nprint(first)`;
  return { prog: base, wrong: [base.replace('>= x', '> x'), base.replace('hi = mid - 1', 'lo = mid + 1').replace('else:\n        lo = mid + 1', 'else:\n        hi = mid - 1'), base.replace('lo = mid + 1\nprint', 'lo = mid + 2\nprint'), base.replace('>= x', '<= x'), base.replace('first = mid', 'first = mid + 1')], why: o => `Keep searching left after a hit (hi = mid - 1) and record mid: this finds the first index whose value is at least ${x}: ${o}.` };
}),
// ---- two-pointers
F('tp-opposite', 'two-pointers', 'Opposite direction', 'output', 'Medium', 9, r => {
  const a = L(r, 8, 1, 20).sort((p, q) => p - q), t = a[r.int(0, 3)] + a[r.int(4, 7)];
  const mk = p => `a = ${arr(a)}\nlo, hi = 0, len(a) - 1\nres = []\nwhile lo < hi:\n    s = a[lo] + a[hi]\n    if s == ${t}:\n        res.append((a[lo], a[hi]))\n        ${p.m}\n    elif s ${p.c} ${t}:\n        lo += 1\n    else:\n        hi -= 1\nprint(res)`;
  return { ...W(mk, { m: 'lo += 1\n        hi -= 1', c: '<' }, [{ c: '>' }, { m: 'lo += 1' }, { m: 'break' }, { m: 'hi -= 1' }, { m: 'lo += 2\n        hi -= 1' }]), why: o => `Opposite pointers move toward each other: increase lo when the sum is too small, decrease hi when too large, and both move after a hit: ${o}.` };
}),
F('tp-same-dir', 'two-pointers', 'Same direction', 'output', 'Medium', 8, r => {
  const a = L(r, 9, 0, 3);
  const mk = p => `a = ${arr(a)}\nw = 0\nfor i in range(len(a)):\n    if a[i] != ${p.v} and (w == 0 or a[w - 1] ${p.c} a[i]):\n        a[w] = a[i]\n        w += 1\nprint(w, a[:w])`;
  return { ...W(mk, { v: 0, c: '!=' }, [{ v: 1 }, { c: '<' }, { c: '>' }, { c: '==' }, { v: 2, c: '<' }]), why: o => `The fast pointer i reads; the slow pointer w writes only values that pass the test: the kept prefix and its length print as ${o}.` };
}),
F('tp-merge', 'two-pointers', 'Sorted merging', 'output', 'Medium', 8, r => {
  const a = L(r, 4, 1, 12).sort((p, q) => p - q), b = L(r, 4, 1, 12).sort((p, q) => p - q);
  const mk = p => `a, b = ${arr(a)}, ${arr(b)}\ni = j = 0\nout = []\nwhile i < len(a) and j < len(b):\n    if a[i] ${p.c} b[j]:\n        out.append(a[i])\n        i += 1\n    else:\n        out.append(b[j])\n        j += 1\nprint(out, ${p.t})`;
  return { ...W(mk, { c: '<=', t: 'i, j' }, [{ c: '>' }, { c: '>=' }, { t: 'j, i' }, { t: 'len(out)' }, { t: 'len(a) - i, len(b) - j' }]), why: o => `Merging takes the smaller front element each time and stops when one list is exhausted; the leftover tails are not appended here. Output and final pointers: ${o}.` };
}),
].map(f => f.kind !== 'complexity' ? f : { ...f, gen: r => {
  const g = f.gen(r), cn = r.pick(['count', 'ops', 'steps', 'work', 'total', 'cost']), [a, b] = r.pick([['i', 'j'], ['p', 'q'], ['x', 'y'], ['r', 'c'], ['a', 'b'], ['u', 'v']]), o = g.progN;
  return { ...g, progN: n => o(n).replace(/\bcount\b/g, cn).replace(/\bi\b/g, '\u0001').replace(/\bj\b/g, '\u0002').replace(/\u0001/g, a).replace(/\u0002/g, b) };
} });
