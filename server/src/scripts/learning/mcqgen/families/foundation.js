// Foundation (beginner/foundation) families. gen(r) -> { prog, wrong[], why(out), lang?, stdin?, cross? }.
const F = (id, topic, sub, kind, diff, n, gen, extra = {}) => ({ id, topic, sub, kind, diff, n, gen, ...extra });
const W2 = (mk, p, muts) => ({ prog: mk(p), wrong: muts.map(m => mk({ ...p, ...m })) });
const WORDS = ['red', 'blue', 'tree', 'moon', 'code', 'loop', 'data', 'byte', 'star', 'wave'];
module.exports = [
F('print-sep-end', 'programming-basics', 'Printing', 'output', 'Easy', 9, r => {
  const [a, b, c, d] = r.shuffle(WORDS).slice(0, 4), s1 = r.pick(['-', '+', '/', '#']), e1 = r.pick(['!', '?', '.', ';']);
  const mk = p => `print("${a}", "${b}", sep="${p.s}", end="${p.e}")\nprint("${c}", end=" ")\nprint("${d}")`;
  const p = { s: s1, e: e1 };
  return { prog: mk(p), wrong: [mk({ ...p, s: ' ' }), mk({ ...p, e: '\\n' }), mk({ s: p.e, e: p.s }), `print("${a}${s1}${b}${e1}")\nprint("${c} ${d}")`], why: o => `sep joins the first two values with "${s1}", end="${e1}" replaces the newline, so the first print outputs ${a}${s1}${b}${e1} with no line break.` };
}),
F('exec-order', 'programming-basics', 'Program execution', 'output', 'Easy', 9, r => {
  const x = r.int(2, 9), a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 5);
  const mk = p => `x = ${x}\nx = x + ${a}\nprint(x, end=" ")\nx = x * ${p.c}\nprint(x, end=" ")\nx = ${p.last}\nprint(x)`;
  const p = { c, last: 'x - ' + b };
  return { prog: mk(p), wrong: [mk({ ...p, last: b + ' - x' }), mk({ c: c + 1, last: p.last }), mk({ c, last: 'x + ' + b }), `x = ${x}\nprint(x + ${a}, end=" ")\nprint((x + ${a}) * ${c}, end=" ")\nprint(x - ${b})`], why: o => `Statements run top to bottom and each assignment replaces x: ${x}+${a}=${x + a}, then times ${c}, then minus ${b}. Output: ${o}.` };
}),
F('error-kind', 'programming-basics', 'Syntax', 'error', 'Easy', 9, r => {
  const v = r.pick(['total', 'count', 'value', 'score']), n = r.int(3, 9);
  const progs = [
    `${v} = ${n}\nprint(${v} + "1")`, `items = [1, 2, 3]\nprint(items[${n}])`, `${v} = ${n}\nprint(${v} / 0)`, `print(${v}x)`, `${v} = int("${n}a")`, `d = {"a": 1}\nprint(d["${v}"])`, `${v} = "${v}"\nprint(${v}.push(${n}))`,
  ];
  return { prog: r.pick(progs), why: o => `Running the program raises ${o}; Python reports the real exception class on the first faulty statement.` };
}, { lang: 'python' }),
F('int-div-mod', 'variables', 'Integers', 'output', 'Medium', 10, r => {
  const a = -r.int(5, 40), b = r.int(2, 7);
  const mk = p => `a = ${a}\nb = ${b}\nprint(${p})`;
  return { prog: mk('a // b, a % b'), wrong: [mk('int(a / b), a % b'), mk('a // b, -(abs(a) % b)'), mk('int(a / b), abs(a) % b'), mk('a // b + 1, a % b'), mk('-(abs(a) // b), a % b')], why: o => `Python floors division toward negative infinity, so ${a} // ${b} = ${Math.floor(a / b)} and the remainder takes the divisor's sign: ${o}.` };
}),
F('c-int-division', 'variables', 'Integers', 'output', 'Medium', 10, r => {
  const a = r.int(7, 60) * (r.int(0, 1) ? -1 : 1), b = r.int(2, 9);
  const cpp = p => `#include <iostream>\nint main() {\n    int a = ${a}, b = ${b};\n    std::cout << ${p} << std::endl;\n}`;
  const java = `public class Main {\n    public static void main(String[] args) {\n        int a = ${a}, b = ${b};\n        System.out.println(a / b + " " + a % b);\n    }\n}`;
  return { lang: 'cpp', prog: cpp('a / b << " " << a % b'), cross: [{ lang: 'java', prog: java }], wrong: [cpp('(a - (a % b)) / b - 1 << " " << a % b'), cpp('a / (double)b << " " << a % b'), cpp('a / b << " " << ((a % b) + b) % b'), cpp('(a / b) + 1 << " " << a % b')].map(x => x),
    why: o => `In C++ and Java, integer division truncates toward zero and the remainder keeps the dividend's sign, so ${a} / ${b} and ${a} % ${b} print ${o}. (Both languages were executed and agree.)` };
}),
F('type-conv', 'variables', 'Type conversion', 'output', 'Easy', 8, r => {
  const a = r.int(2, 9), b = r.int(2, 9), k = r.int(2, 4);
  const mk = p => `a = "${a}"\nb = "${b}"\nprint(${p})`;
  return { prog: mk(`int(a) + int(b), a + b, a * ${k}`), wrong: [mk(`a + b, int(a) + int(b), a * ${k}`), mk(`int(a) + int(b), int(a + b), int(a) * ${k}`), mk(`int(a) * int(b), a + b, a * ${k}`), mk(`float(a) + float(b), a + b, a * ${k}`)], why: o => `int() converts text to numbers before +, while + on two strings joins them and * repeats a string: ${o}.` };
}),
F('swap-chain', 'variables', 'Swapping', 'output', 'Medium', 8, r => {
  const a = r.int(1, 9), b = r.int(1, 9), steps = r.int(2, 4);
  const body = p => Array.from({ length: steps }, () => p).join('\n');
  const mk = step => `a, b = ${a}, ${b}\n${body(step)}\nprint(a, b)`;
  return { prog: mk('a, b = b, a + b'), wrong: [mk('a = b\nb = a + b'), mk('b, a = a + b, b'), mk('a, b = a + b, a'), mk('a = a + b\nb = a - b'), mk('a, b = b, b'), mk('a, b = a + b, b')], why: o => `A tuple assignment evaluates the whole right side first, then assigns. Repeating a, b = b, a+b ${steps} times from (${a}, ${b}) gives ${o}.` };
}),
F('read-two', 'input-output', 'Reading values', 'output', 'Easy', 8, r => {
  const a = r.int(2, 20), b = r.int(2, 20), c = r.int(2, 9);
  const mk = p => `a, b = map(int, input().split())\nprint(${p})`;
  return { stdin: `${a} ${b}\n`, prog: mk(`a * b - ${c}, a + b`), wrong: [mk(`a * b + ${c}, a + b`), mk(`a + b - ${c}, a * b`), mk(`a * ${c} - b, a + b`), mk(`a * b - ${c}, a - b`)], why: o => `The line "${a} ${b}" is split into two integers; then a*b-${c} and a+b are printed: ${o}.` };
}),
F('format-decimal', 'input-output', 'Decimal formatting', 'output', 'Medium', 9, r => {
  const x = [2.675, 1.005, 0.125, 3.14159, 2.5, 7.45, 9.995, 0.5, 1.5][r.int(0, 8)], d = r.int(0, 2);
  const mk = p => `x = ${x}\nprint(${p})`;
  return { prog: mk(`f"{x:.${d}f}"`), wrong: [mk(`round(x, ${d})`), mk(`int(x * 10 ** ${d}) / 10 ** ${d}`), mk(`f"{x:.${d + 1}f}"`), mk(`int(x + 0.5)`), mk(`f"{x:.${Math.max(0, d - 1)}f}"`)], why: o => `The format spec .${d}f rounds the stored binary value of ${x} to ${d} decimals, giving ${o}. Binary floating point can make "obvious" halves round the other way.` };
}),
F('read-lines', 'input-output', 'Reading lines', 'output', 'Easy', 8, r => {
  const w1 = r.pick(WORDS), w2 = r.pick(WORDS), n = r.int(2, 9);
  const mk = p => `s = input()\nt = input()\nprint(${p})`;
  return { stdin: `${w1} ${w2}\n${n}\n`, prog: mk(`len(s), t * 2`), wrong: [mk(`len(s.split()), t * 2`), mk(`len(s), int(t) * 2`), mk(`len(w := s.split()[0]), t * 2`), mk(`len(s) - 1, t + t`)].slice(0, 3).concat([mk('len(s), t + "2"')]), why: o => `input() returns the whole line as text, spaces included, so len counts every character; t is the text "${n}" repeated twice, not a number: ${o}.` };
}),
F('precedence', 'operators', 'Precedence', 'output', 'Medium', 10, r => {
  const [a, b, c, d, e] = [r.int(2, 9), r.int(2, 9), r.int(2, 5), r.int(2, 6), r.int(2, 9)];
  const mk = x => `print(${x})`;
  return { prog: mk(`${a} + ${b} * ${c} ** 2 // ${d} - ${e} % ${d}`), wrong: [mk(`(${a} + ${b}) * ${c} ** 2 // ${d} - ${e} % ${d}`), mk(`${a} + (${b} * ${c}) ** 2 // ${d} - ${e} % ${d}`), mk(`${a} + ${b} * ${c} ** (2 // ${d}) - ${e} % ${d}`), mk(`(${a} + ${b} * ${c} ** 2 // ${d} - ${e}) % ${d}`)], why: o => `Exponent binds tightest, then * // % left to right, then + and -: the expression evaluates to ${o}.` };
}),
F('modulo-lang', 'operators', 'Modulo', 'output', 'Medium', 8, r => {
  const a = r.int(5, 30), b = r.int(2, 7);
  const cpp = p => `#include <iostream>\nint main() {\n    int a = ${-a}, b = ${b};\n    std::cout << ${p} << std::endl;\n}`;
  return { lang: 'cpp', prog: cpp('a % b'), cross: [{ lang: 'java', prog: `public class Main {\n    public static void main(String[] args) {\n        int a = ${-a}, b = ${b};\n        System.out.println(a % b);\n    }\n}` }], wrong: [cpp('((a % b) + b) % b'), cpp('-(a % b)'), cpp('a / b'), cpp('(a % b) + b'), cpp('abs(a) % b')].map(x => x.replace('#include <iostream>', '#include <iostream>\n#include <cstdlib>')),
    why: o => `In C++ and Java the sign of % follows the dividend: ${-a} % ${b} = ${o}. (Python would print ${((-a % b) + b) % b}.)` };
}),
F('logic-shortcircuit', 'operators', 'Logical operators', 'output', 'Hard', 9, r => {
  const a = r.pick([0, 3, 5]), b = r.pick(['', 'x', 'yes']), c = r.pick([0, 7, 9]);
  const mk = p => `a, b, c = ${a}, ${JSON.stringify(b)}, ${c}\nprint(${p})`;
  return { prog: mk('a and b or c, not b'), wrong: [mk('a or b and c, not b'), mk('(a or b) and c, not a'), mk('bool(a and b or c), not b'), mk('a and (b or c), not c'), mk('b or c and a, not a')], why: o => `and/or return one of their operands (not just True/False): "a and b or c" evaluates left to right with and before or, giving ${o}.` };
}),
F('if-chain', 'conditions', 'Multiway selection', 'output', 'Easy', 9, r => {
  const x = r.int(0, 100), t1 = r.int(30, 50), t2 = r.int(60, 80), t3 = r.int(85, 95);
  const mk = p => `x = ${x}\nif x >= ${p.t3}:\n    print("A")\nelif x >= ${p.t2}:\n    print("B")\nelif x >= ${p.t1}:\n    print("C")\nelse:\n    print("D")`;
  const p = { t1, t2, t3 };
  return { prog: mk(p), wrong: [mk({ ...p, t1: x + 1, t2: p.t2, t3: p.t3 }), mk({ t1: p.t1, t2: x + 1, t3: x + 2 }), mk({ t1: x, t2: x + 1, t3: x + 2 }), mk({ t1: x + 1, t2: x + 2, t3: x }), 'print("A")', 'print("B")', 'print("C")', 'print("D")'], why: o => `The branches are tested in order and only the first true one runs; ${x} compared with ${t3}, ${t2}, ${t1} selects ${o}.` };
}),
F('nested-cond', 'conditions', 'Nested conditions', 'output', 'Medium', 9, r => {
  const x = r.int(-5, 15), y = r.int(-5, 15), k = r.int(2, 8);
  const mk = p => `x, y = ${x}, ${y}\nif x > ${p.a}:\n    if y > ${p.b}:\n        print("P")\n    else:\n        print("Q")\nelif y > ${p.b}:\n    print("R")\nelse:\n    print("S")`;
  return { prog: mk({ a: 0, b: k }), wrong: [mk({ a: 0, b: k + 3 }), mk({ a: 5, b: k }), mk({ a: -3, b: k - 4 }), mk({ a: 8, b: 0 }), 'print("P")', 'print("Q")', 'print("R")', 'print("S")'], why: o => `Evaluate the outer condition on x=${x}, then the inner one on y=${y}: the path taken prints ${o}.` };
}),
F('range-sum', 'loops', 'Accumulation', 'output', 'Medium', 10, r => {
  const a = r.int(0, 4), b = r.int(12, 30), c = r.pick([1, 2, 3]), m = r.int(2, 4), rr = r.int(0, m - 1), k = r.int(2, 4);
  const mk = p => `s = 0\nfor i in range(${p.a}, ${p.b}, ${p.c}):\n    if i % ${m} == ${p.rr}:\n        s += i * ${p.k}\nprint(s)`;
  const p = { a, b, c, rr, k };
  return { prog: mk(p), wrong: [mk({ ...p, rr: (rr + 1) % m }), mk({ ...p, k: k + 1 }), mk({ ...p, k: 1 }), mk({ ...p, c: c === 1 ? 2 : 1 }), mk({ ...p, b: b + m * 2 }), mk({ ...p, a: a + 1, rr: (rr + 2) % m })], why: o => `range(${a}, ${b}, ${c}) stops before ${b}; only values with i % ${m} == ${rr} are added, each multiplied by ${k}: total ${o}.` };
}),
F('digit-loop', 'loops', 'Digit processing', 'output', 'Medium', 9, r => {
  const n = r.int(1000, 99999), mode = r.pick(['sum', 'count-even', 'product-nonzero']);
  const body = { sum: 's += n % 10', 'count-even': 's += 1 if (n % 10) % 2 == 0 else 0', 'product-nonzero': 'd = n % 10\n    if d != 0:\n        s *= d' }[mode];
  const init = mode === 'product-nonzero' ? 1 : 0;
  const mk = (b, i, cond = 'n > 0') => `n = ${n}\ns = ${i}\nwhile ${cond}:\n    ${b}\n    n //= 10\nprint(s)`;
  return { prog: mk(body, init), wrong: [mk(body, init, 'n > 9'), mk(body, init + 1), mk(body.replace('n % 10', 'n % 100').replace('(n % 10) % 2', '(n % 100) % 2')), mk(body.replace('//', '/'))].slice(0, 3).concat([mk(body, init, 'n > 99')]), why: o => `The loop peels off the last digit with % 10 and removes it with // 10 until n is 0: result ${o}.` };
}),
F('sequence-loop', 'loops', 'Sequence generation', 'output', 'Hard', 8, r => {
  const n = r.int(6, 40), kind = r.pick(['collatz', 'fib-mod']);
  const mk = p => kind === 'collatz' ? `n = ${p.n}\nsteps = 0\nwhile n != 1:\n    n = n // 2 if n % 2 == 0 else 3 * n + 1\n    steps += 1\nprint(steps)` : `a, b = 0, 1\nfor _ in range(${p.n}):\n    a, b = b, (a + b) % 10\nprint(a)`;
  return { prog: mk({ n }), wrong: [mk({ n: n + 1 }), mk({ n: n - 1 }), mk({ n: n + 2 })], extraWrong: true, why: o => (kind === 'collatz' ? `Each step halves even numbers or maps odd n to 3n+1 until reaching 1: ${o} steps.` : `Each pass moves the pair forward and keeps only the last digit: after ${n} passes a = ${o}.`) };
}),
F('loop-control', 'loops', 'For loops', 'output', 'Medium', 9, r => {
  const n = r.int(8, 20), s = r.int(2, 4), t = r.int(4, 7);
  const mk = p => `c = 0\nfor i in range(${n}):\n    if i % ${s} == 0:\n        continue\n    if i > ${p.t}:\n        break\n    c += i\nprint(c)`;
  return { prog: mk({ t }), wrong: [mk({ t: t + 1 }), mk({ t: t - 1 }), mk({ t: t + 2 }), mk({ t: n })], why: o => `continue skips multiples of ${s}; break ends the loop at the first i above ${t}; the sum of the visited values is ${o}.` };
}),
F('star-join', 'patterns', 'Star patterns', 'output', 'Easy', 8, r => {
  const n = r.int(3, 6), ch = r.pick(['*', '#', '+']);
  const mk = p => `n = ${p.n}\nprint("/".join("${ch}" * (${p.e}) for i in range(${p.lo}, ${p.hi})))`;
  return { prog: mk({ n, e: 'i', lo: 1, hi: 'n + 1' }), wrong: [mk({ n, e: 'i', lo: 0, hi: 'n' }), mk({ n, e: 'i', lo: 1, hi: 'n' }), mk({ n, e: 'n - i', lo: 0, hi: 'n' }), mk({ n, e: 'i + 1', lo: 1, hi: 'n + 1' })], why: o => `Row i holds i symbols for i = 1..${n}; "/" separates the rows: ${o}.` };
}),
F('nested-count', 'patterns', 'Nested loops', 'output', 'Medium', 9, r => {
  const n = r.int(4, 12), a = r.int(0, 2);
  const mk = p => `c = 0\nfor i in range(${p.lo}, ${n}):\n    for j in range(${p.hi}):\n        c += 1\nprint(c)`;
  return { prog: mk({ lo: 0, hi: 'i + ' + a }), wrong: [mk({ lo: 1, hi: 'i + ' + a }), mk({ lo: 0, hi: 'i + ' + (a + 1) }), mk({ lo: 0, hi: 'i' }), mk({ lo: 0, hi: n })], why: o => `The inner loop runs i+${a} times for each outer i from 0 to ${n - 1}: ${o} body executions.` };
}),
F('char-pattern', 'patterns', 'Character patterns', 'output', 'Medium', 8, r => {
  const n = r.int(3, 5), k = r.int(3, 5);
  const mk = p => `n = ${n}\nprint("".join(chr(65 + (${p}) % ${k}) for i in range(n) for j in range(n) if i == j or i + j == n - 1))`;
  return { prog: mk('i + j'), wrong: [mk('i * j'), mk('i - j'), mk('i + j + 1'), mk('2 * i')], why: o => `Only cells on a diagonal are visited; each prints the letter at (formula) mod ${k}: ${o}.` };
}),
F('hollow-count', 'patterns', 'Hollow patterns', 'output', 'Medium', 8, r => {
  const h = r.int(3, 9), w = r.int(3, 9);
  const mk = p => `h, w = ${h}, ${w}\nc = 0\nfor i in range(h):\n    for j in range(w):\n        if ${p}:\n            c += 1\nprint(c)`;
  return { prog: mk('i == 0 or i == h - 1 or j == 0 or j == w - 1'), wrong: [mk('i == 0 or i == h - 1'), mk('(i == 0 or i == h - 1) and (j == 0 or j == w - 1)'), mk('i == 0 or j == 0'), mk('i == 0 or i == h or j == 0 or j == w')], why: o => `Only border cells are printed: ${2 * h + 2 * w - 4} = 2h + 2w - 4 for a ${h}x${w} grid (check: ${o}).` };
}),
F('mutable-default', 'functions', 'Parameters', 'output', 'Hard', 8, r => {
  const a = r.int(1, 5), b = r.int(1, 5), c = r.int(1, 5);
  const call = `print(add(${a}), add(${b}), add(${c}, []), add(${b}))`;
  return { prog: `def add(x, acc=[]):\n    acc.append(x)\n    return len(acc)\n\n${call}`,
    wrong: [`def add(x, acc=None):\n    acc = [] if acc is None else acc\n    acc.append(x)\n    return len(acc)\n\n${call}`,
      `L = []\n\ndef add(x, acc=None):\n    L.append(x)\n    return len(L)\n\n${call}`,
      `L = []\n\ndef add(x, acc=None):\n    global L\n    if acc is not None:\n        L = acc\n    L.append(x)\n    return len(L)\n\n${call}`,
      `def add(x, acc=[]):\n    acc = acc + [x]\n    return len(acc)\n\n${call}`],
    why: o => `The default list is created once and shared by every call that omits acc, so it keeps growing; passing a fresh [] starts a separate list: ${o}.` };
}),
F('scope', 'functions', 'Scope', 'output', 'Medium', 8, r => {
  const x = r.int(1, 9), y = r.int(1, 9);
  return { prog: `x = ${x}\n\ndef f():\n    global x\n    x = x + ${y}\n    return x\n\nprint(f(), x)`,
    wrong: [`x = ${x}\n\ndef f(x=${x}):\n    x = x + ${y}\n    return x\n\nprint(f(), x)`, `x = ${x}\n\ndef f():\n    global x\n    x += ${y}\n    return x * 2\n\nprint(f(), x)`,
      `x = ${x}\n\ndef f():\n    global x\n    x += ${y}\n    return x\n\nprint(x, f())`, `x = ${x}\n\ndef f():\n    global x\n    x += ${y}\n    x += ${y}\n    return x\n\nprint(f(), x)`],
    why: o => `With global x the function updates the module-level variable, so both the returned value and the printed x show the new value: ${o}. (Arguments are evaluated left to right, so print(x, f()) would show the old x first.)` };
}),
F('multiway-elif', 'conditions', 'Multiway selection', 'output', 'Medium', 9, r => {
  const a = r.int(10, 30), b = r.int(31, 60), xs = r.shuffle([a - 3, a - 1, a, a + 1, b - 1, b, b + 1, b + 7]).slice(0, 7);
  const mk = p => `def band(x):\n    if x < ${p.a}:\n        return "low"\n    elif x ${p.c} ${p.b}:\n        return "mid"\n    return "high"\n\nprint(*[band(x) for x in ${'[' + xs.join(', ') + ']'}])`;
  return { ...W2(mk, { a, b, c: '<=' }, [{ c: '<' }, { a: a + 1 }, { a: a - 1 }, { b: b + 1 }, { b: b - 1, c: '<' }, { a: a + 2, c: '<' }, { a: a - 2 }]), why: o => `Conditions are tested top to bottom and the first true branch wins; the boundary operators (< versus <=) decide the values equal to ${a} and ${b}: ${o}.` };
}),
F('return-values', 'functions', 'Return values', 'output', 'Medium', 9, r => {
  const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
  const mk = p => `def f(x, y):\n    ${p.body}\n\nr = f(${a}, ${b})\nprint(r, f(${c}, ${a}) ${p.op} 1)`;
  return { ...W2(mk, { body: 'if x > y:\n        return x - y\n    return y - x', op: '+' }, [{ body: 'if x > y:\n        return x - y\n    y - x' }, { body: 'if x > y:\n        print(x - y)\n    return y - x' }, { op: '*' }, { body: 'if x > y:\n        return x - y\n    return x - y' }, { body: 'return x - y if x > y else x' }]), why: o => `A function returns None when it ends without a return statement, and a print inside it is not a return value; both calls here return abs differences: ${o}.` };
}),
F('decomposition', 'functions', 'Decomposition', 'output', 'Medium', 8, r => {
  const n = r.int(10, 60), k = r.int(2, 5);
  const mk = p => `def digits(n):\n    return [int(c) for c in str(n)]\n\ndef score(n):\n    return sum(d ${p.o} ${k} for d in digits(n)) ${p.t}\n\nprint(score(${n}), score(${n + 7}), len(digits(${n * 13})))`;
  return { ...W2(mk, { o: '*', t: '' }, [{ o: '+' }, { o: '**' }, { t: '+ 1' }, { o: '%' }, { o: '//' }]), why: o => `digits() splits a number into its digits and score() combines them; composing the two functions gives ${o}.` };
}),
];
