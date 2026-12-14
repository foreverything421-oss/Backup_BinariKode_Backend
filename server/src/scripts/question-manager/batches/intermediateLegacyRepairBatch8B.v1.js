// Intermediate Legacy Repair Batch 8B (17 canonical legacy questions repaired & 4-language validated)
// Preserves original canonical slugs and masterQuestionIds; upgrades problem statements, I/O contracts, constraints,
// 4-language starter/reference code, 3-tier test cases, and problem-specific mutant rejection.

const makeCases = (pairs, fn) => pairs.map((row, idx) => {
  const { input, output } = fn(row);
  const disclosure = idx < 2 ? 'public_sample' : idx < 5 ? 'debugging' : 'protected';
  return { input, expectedOutput: output, disclosure, isHidden: disclosure !== 'public_sample' };
});

const fourLangStarters = (comment) => ({
  python: `import sys\n\ndef main():\n    # ${comment}\n    pass\n\nif __name__ == "__main__":\n    main()\n`,
  java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // ${comment}\n        sc.close();\n    }\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    // ${comment}\n    return 0;\n}\n`,
  c: `#include <stdio.h>\nint main(void) {\n    /* ${comment} */\n    return 0;\n}\n`,
});

const buildSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  level = 'intermediate',
  primaryTopicId, subtopicId, patternIds, prerequisiteIds = [],
  difficultyScore = 6, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Use a sliding window, prefix sum, stack, or heap invariant.', 'Check edge cases, ties, and 64-bit integer overflow.'],
}) => {
  const testCases = makeCases(pairs, makeCase);
  const normalizedExtraWrong = {};
  for (const [lang, val] of Object.entries(extraWrongSolutions || {})) {
    if (Array.isArray(val)) normalizedExtraWrong[lang] = val;
    else if (typeof val === 'string' && val.trim()) normalizedExtraWrong[lang] = [{ name: `${slug}_wrong_${lang}`, code: val }];
  }
  return {
    masterQuestionId: `mq_${slug}`,
    kind: 'programming',
    title, slug, description, inputFormat, outputFormat, constraints,
    difficulty: difficultyScore >= 8 ? 'Hard' : difficultyScore <= 3 ? 'Easy' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: `batches/intermediateLegacyRepairBatch8B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch8B.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level,
      stage: 'core_learning',
      primaryTopicId,
      secondaryTopicIds: [],
      subtopicIds: [subtopicId],
      objectiveIds: [`${subtopicId}.apply`],
      patternIds,
      prerequisiteIds,
      difficultyScore,
      estimatedTimeMinutes,
      usage,
      pool,
      reviewStatus: 'draft',
    },
    starterCode: fourLangStarters(`Solve: ${title}`),
    referenceSolutions,
    extraWrongSolutions: normalizedExtraWrong,
    testCases,
    examples: testCases.filter((tc) => tc.disclosure === 'public_sample').map((tc, i) => ({
      input: tc.input, output: tc.expectedOutput, explanation: explanations[i] || 'Follows the problem specification.',
    })),
    hints,
    timeLimit: 2000,
    memoryLimit: 256,
    tags: [primaryTopicId, level, ...patternIds.slice(0, 2)],
  };
};

// ─── Independent JS Solvers ──────────────────────────────────────────────────
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const solveGoodArrayGcd = (nums) => (nums.reduce((g, x) => gcd(g, x), 0) === 1 ? '1' : '0');

const solveTransformable = (s, t) => {
  const pos = Array.from({ length: 10 }, () => []);
  for (let i = 0; i < s.length; i++) pos[s.charCodeAt(i) - 48].push(i);
  const idx = Array(10).fill(0);
  for (let i = 0; i < t.length; i++) {
    const d = t.charCodeAt(i) - 48;
    if (idx[d] >= pos[d].length) return '0';
    const curPos = pos[d][idx[d]];
    for (let sm = 0; sm < d; sm++) {
      if (idx[sm] < pos[sm].length && pos[sm][idx[sm]] < curPos) return '0';
    }
    idx[d]++;
  }
  return '1';
};

const solveValidAfterSubst = (s) => {
  const st = [];
  for (const ch of s) {
    st.push(ch);
    const n = st.length;
    if (n >= 3 && st[n - 3] === 'a' && st[n - 2] === 'b' && st[n - 1] === 'c') {
      st.pop(); st.pop(); st.pop();
    }
  }
  return st.length === 0 ? '1' : '0';
};

const solveCinemaSeats = (n, reserved) => {
  const mp = new Map();
  for (const [r, c] of reserved) {
    if (c >= 2 && c <= 9) mp.set(r, (mp.get(r) || 0) | (1 << (c - 2)));
  }
  let ans = (n - mp.size) * 2;
  for (const mask of mp.values()) {
    const left = (mask & 0b00001111) === 0;
    const right = (mask & 0b11110000) === 0;
    const mid = (mask & 0b00111100) === 0;
    if (left && right) ans += 2;
    else if (left || right || mid) ans += 1;
  }
  return String(ans);
};

const solveCircularPerm = (n, start) => {
  const out = [];
  for (let i = 0; i < (1 << n); i++) out.push(start ^ i ^ (i >> 1));
  return out.join(' ');
};

const solveClumsy = (n) => {
  const st = [n];
  let op = 0;
  for (let x = n - 1; x >= 1; x--) {
    if (op === 0) st[st.length - 1] *= x;
    else if (op === 1) st[st.length - 1] = Math.trunc(st[st.length - 1] / x);
    else if (op === 2) st.push(x);
    else st.push(-x);
    op = (op + 1) % 4;
  }
  return String(st.reduce((a, b) => a + b, 0));
};

const solveKPalindrome = (s, k) => {
  if (s.length < k) return '0';
  let mask = 0;
  for (const ch of s) mask ^= (1 << (ch.charCodeAt(0) - 97));
  let odd = 0;
  while (mask) { mask &= mask - 1; odd++; }
  return odd <= k ? '1' : '0';
};

const solveSmallestDI = (pat) => {
  const st = [], out = [];
  for (let i = 0; i <= pat.length; i++) {
    st.push(i + 1);
    if (i === pat.length || pat[i] === 'I') {
      while (st.length) out.push(st.pop());
    }
  }
  return out.join('');
};

const solveRepeatLimited = (s, limit) => {
  const cnt = Array(26).fill(0);
  for (const ch of s) cnt[ch.charCodeAt(0) - 97]++;
  let i = 25, out = '';
  while (i >= 0) {
    if (cnt[i] === 0) { i--; continue; }
    const take = Math.min(cnt[i], limit);
    out += String.fromCharCode(97 + i).repeat(take);
    cnt[i] -= take;
    if (cnt[i] > 0) {
      let j = i - 1;
      while (j >= 0 && cnt[j] === 0) j--;
      if (j < 0) break;
      out += String.fromCharCode(97 + j);
      cnt[j]--;
    }
  }
  return out;
};

const solveConstructTarget = (target) => {
  if (target.length === 1) return target[0] === 1 ? '1' : '0';
  const a = [...target];
  let sum = a.reduce((x, y) => x + y, 0);
  while (true) {
    a.sort((x, y) => y - x);
    const maxV = a[0];
    const rest = sum - maxV;
    if (maxV === 1 || rest === 1) return '1';
    if (rest === 0 || maxV <= rest || maxV % rest === 0) return '0';
    const prev = maxV % rest;
    a[0] = prev;
    sum = rest + prev;
  }
};

const solveContainsDupII = (nums, k) => {
  const mp = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (mp.has(nums[i]) && i - mp.get(nums[i]) <= k) return '1';
    mp.set(nums[i], i);
  }
  return '0';
};

const solveContainsDupIII = (nums, idxDiff, valDiff) => {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length && j - i <= idxDiff; j++) {
      if (Math.abs(nums[i] - nums[j]) <= valDiff) return '1';
    }
  }
  return '0';
};

const solveContiguousArray = (nums) => {
  const mp = new Map([[0, -1]]);
  let pref = 0, best = 0;
  for (let i = 0; i < nums.length; i++) {
    pref += nums[i] === 1 ? 1 : -1;
    if (mp.has(pref)) best = Math.max(best, i - mp.get(pref));
    else mp.set(pref, i);
  }
  return String(best);
};

const solveContinuousSubarrays = (nums) => {
  let ans = 0;
  for (let i = 0; i < nums.length; i++) {
    let mn = nums[i], mx = nums[i];
    for (let j = i; j < nums.length; j++) {
      mn = Math.min(mn, nums[j]); mx = Math.max(mx, nums[j]);
      if (mx - mn <= 2) ans++; else break;
    }
  }
  return String(ans);
};

const solveCorpFlights = (bookings, n) => {
  const diff = Array(n + 2).fill(0);
  for (const [l, r, s] of bookings) { diff[l] += s; diff[r + 1] -= s; }
  const out = [];
  let cur = 0;
  for (let i = 1; i <= n; i++) { cur += diff[i]; out.push(cur); }
  return out.join(' ');
};

const solveCountAnagrams = (words) => {
  const MOD = 1000000007n;
  const maxLen = Math.max(...words.map((w) => w.length), 1);
  const fact = [1n];
  for (let i = 1; i <= maxLen; i++) fact.push((fact[i - 1] * BigInt(i)) % MOD);
  const modPow = (b, e) => {
    let r = 1n; b %= MOD;
    while (e > 0n) { if (e & 1n) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1n; }
    return r;
  };
  let ans = 1n;
  for (const w of words) {
    const cnt = Array(26).fill(0);
    for (const ch of w) cnt[ch.charCodeAt(0) - 97]++;
    let denom = 1n;
    for (const c of cnt) if (c > 1) denom = (denom * fact[c]) % MOD;
    const ways = (fact[w.length] * modPow(denom, MOD - 2n)) % MOD;
    ans = (ans * ways) % MOD;
  }
  return ans.toString();
};

const solveBeautifulSubstrI = (s, k) => {
  const vowels = new Set(['a', 'e', 'i', 'o', 'u']);
  let ans = 0;
  for (let i = 0; i < s.length; i++) {
    let v = 0, c = 0;
    for (let j = i; j < s.length; j++) {
      if (vowels.has(s[j])) v++; else c++;
      if (v === c && (v * c) % k === 0) ans++;
    }
  }
  return String(ans);
};

// ─── 17 Repaired Canonical Legacy Specs ──────────────────────────────────────
const intermediateLegacyRepairBatch8B = [
  // 18. check-if-it-is-a-good-array
  buildSpec({
    slug: 'check-if-it-is-a-good-array',
    title: 'Check If It Is a Good Array',
    description: 'Given an array nums of n positive integers, return 1 if there exists a subset of nums whose elements can be multiplied by integers and summed to obtain 1 (i.e. GCD of the entire array is 1), else 0.',
    inputFormat: 'Line 1: n. Line 2: n positive integers.',
    outputFormat: '1 if good array, else 0.',
    constraints: '1 <= n <= 10^5\n1 <= nums[i] <= 10^9',
    level: 'beginner',
    primaryTopicId: 'mathematics',
    subtopicId: 'mathematics.gcd-lcm',
    patternIds: ['number-theory'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys, math\nd=list(map(int,sys.stdin.read().split()))\ng=0\nfor x in d[1:1+d[0]]: g=math.gcd(g,x)\nprint(1 if g==1 else 0)\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int gcd(int a, int b) { while (b != 0) { int t = a % b; a = b; b = t; } return a; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), g = 0;\n        for (int i = 0; i < n; i++) g = gcd(g, sc.nextInt());\n        System.out.println(g == 1 ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <numeric>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; int g = 0, x; for (int i = 0; i < n; i++) { cin >> x; g = gcd(g, x); } cout << (g == 1 ? 1 : 0) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint gcd(int a, int b) { while (b) { int t = a % b; a = b; b = t; } return a; }\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; int g = 0, x; for (int i = 0; i < n; i++) { scanf("%d", &x); g = gcd(g, x); } printf("%d\\n", g == 1 ? 1 : 0); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(1 if 1 in d[1:1+d[0]] else 0)\n`,
    },
    pairs: [
      [12, 5, 7, 23],
      [29, 6, 10],
      [3, 6],
      [1],
      [2],
      [6, 10, 15],
      [4, 8, 12],
      [15, 25, 35],
      [14, 21, 10],
      [999999937, 999999929],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveGoodArrayGcd(a) }),
    explanations: ['gcd(12,5,7,23) = 1 -> 1.', 'gcd(29,6,10) = 1 -> 1.'],
  }),

  // 19. check-if-string-is-transformable-with-substring-sort-operations
  buildSpec({
    slug: 'check-if-string-is-transformable-with-substring-sort-operations',
    title: 'Check If String Is Transformable With Substring Sort Operations',
    description: 'Given two digit strings s and t of length n, you may repeatedly choose any non-empty substring of s and sort it in ascending order. Return 1 if s can be transformed into t, else 0.',
    inputFormat: 'Line 1: string s. Line 2: string t.',
    outputFormat: '1 if transformable, else 0.',
    constraints: '1 <= n <= 10^5\ns, t consist of digits 0-9',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['sorting-decisions'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    s, t = sys.stdin.read().split()\n    pos = [deque() for _ in range(10)]\n    for i, ch in enumerate(s): pos[int(ch)].append(i)\n    for ch in t:\n        d = int(ch)\n        if not pos[d]: print(0); return\n        p = pos[d][0]\n        for sm in range(d):\n            if pos[sm] and pos[sm][0] < p: print(0); return\n        pos[d].popleft()\n    print(1)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(), t = sc.next();\n        ArrayDeque<Integer>[] pos = new ArrayDeque[10];\n        for (int i = 0; i < 10; i++) pos[i] = new ArrayDeque<>();\n        for (int i = 0; i < s.length(); i++) pos[s.charAt(i) - '0'].add(i);\n        for (char ch : t.toCharArray()) {\n            int d = ch - '0'; if (pos[d].isEmpty()) { System.out.println(0); return; }\n            int p = pos[d].peek();\n            for (int sm = 0; sm < d; sm++) if (!pos[sm].isEmpty() && pos[sm].peek() < p) { System.out.println(0); return; }\n            pos[d].poll();\n        }\n        System.out.println(1);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    string s, t; if (!(cin >> s >> t)) return 0;\n    vector<int> pos[10]; int head[10] = {0};\n    for (int i = 0; i < (int)s.size(); i++) pos[s[i] - '0'].push_back(i);\n    for (char ch : t) {\n        int d = ch - '0'; if (head[d] >= (int)pos[d].size()) { cout << 0 << "\\n"; return 0; }\n        int p = pos[d][head[d]];\n        for (int sm = 0; sm < d; sm++) if (head[sm] < (int)pos[sm].size() && pos[sm][head[sm]] < p) { cout << 0 << "\\n"; return 0; }\n        head[d]++;\n    }\n    cout << 1 << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005], t[100005]; static int pos[10][100005], sz[10], head[10];\nint main(void) {\n    if (scanf("%100004s %100004s", s, t) != 2) return 0;\n    for (int i = 0; s[i]; i++) { int d = s[i] - '0'; pos[d][sz[d]++] = i; }\n    for (int i = 0; t[i]; i++) {\n        int d = t[i] - '0'; if (head[d] >= sz[d]) { printf("0\\n"); return 0; }\n        int p = pos[d][head[d]];\n        for (int sm = 0; sm < d; sm++) if (head[sm] < sz[sm] && pos[sm][head[sm]] < p) { printf("0\\n"); return 0; }\n        head[d]++;\n    }\n    printf("1\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Only checks sorted character multiset equality
      python: `import sys\ns,t=sys.stdin.read().split()\nprint(1 if sorted(s)==sorted(t) else 0)\n`,
    },
    pairs: [
      { s: '84532', t: '34852' },
      { s: '34521', t: '23415' },
      { s: '12345', t: '12435' },
      { s: '1', t: '2' },
      { s: '9876543210', t: '0123456789' },
      { s: '0123456789', t: '9876543210' },
      { s: '21', t: '12' },
      { s: '12', t: '21' },
      { s: '1122', t: '2211' },
      { s: '321', t: '132' },
    ],
    makeCase: ({ s, t }) => ({ input: `${s}\n${t}`, output: solveTransformable(s, t) }),
    explanations: ['Sort "8453" -> "3458", then "58" -> "58" etc. yields "34852" -> 1.', 'Cannot move smaller digit past larger digit rightward -> 1? No, 23415 is valid; 12435 is 0.'],
  }),

  // 20. check-if-word-is-valid-after-substitutions
  buildSpec({
    slug: 'check-if-word-is-valid-after-substitutions',
    title: 'Check If Word Is Valid After Substitutions',
    description: 'Given a string s of characters "a", "b", "c", determine if s is valid — i.e., it can be formed by repeatedly inserting "abc" into an initially empty string. Return 1 if valid, else 0.',
    inputFormat: 'Single string s.',
    outputFormat: '1 if valid, else 0.',
    constraints: '1 <= |s| <= 2 * 10^4',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.stack',
    patternIds: ['expression-parsing'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns=sys.stdin.read().strip();st=[]\nfor c in s:\n    st.append(c)\n    if len(st)>=3 and st[-3:]==['a','b','c']: del st[-3:]\nprint(1 if not st else 0)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next();\n        char[] st = new char[s.length()]; int top = 0;\n        for (char c : s.toCharArray()) { st[top++] = c; if (top >= 3 && st[top-3]=='a' && st[top-2]=='b' && st[top-1]=='c') top -= 3; }\n        System.out.println(top == 0 ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() { string s, st; if (!(cin >> s)) return 0; for (char c : s) { st.push_back(c); int n = st.size(); if (n >= 3 && st[n-3]=='a' && st[n-2]=='b' && st[n-1]=='c') st.resize(n - 3); } cout << (st.empty() ? 1 : 0) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char s[20005], st[20005];\nint main(void) { if (scanf("%20004s", s) != 1) return 0; int top = 0; for (int i = 0; s[i]; i++) { st[top++] = s[i]; if (top >= 3 && st[top-3]=='a' && st[top-2]=='b' && st[top-1]=='c') top -= 3; } printf("%d\\n", top == 0 ? 1 : 0); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Only checks equal counts of a, b, c
      python: `import sys\ns=sys.stdin.read().strip()\nprint(1 if s.count('a')==s.count('b')==s.count('c') else 0)\n`,
    },
    pairs: ['aabcbc', 'abcabcababcc', 'abccba', 'cababc', 'abc', 'aabbcc', 'ababcc', 'cba', 'ababcabcc', 'ab'],
    makeCase: (s) => ({ input: s, output: solveValidAfterSubst(s) }),
    explanations: ['"" -> "abc" -> "aabcbc" -> 1.', '"abccba" cannot be reduced to empty -> 0.'],
  }),

  // 21. cinema-seat-allocation
  buildSpec({
    slug: 'cinema-seat-allocation',
    title: 'Cinema Seat Allocation',
    description: 'A cinema has n rows of seats labeled 1..n, each with 10 seats labeled 1..10. Given m reserved seat pairs (row, col), find the maximum number of 4-person groups that can be seated in contiguous seats [2..5], [4..7], or [6..9] in the same row (no two groups share a seat).',
    inputFormat: 'Line 1: n m. Next m lines: row col.',
    outputFormat: 'Single integer: maximum 4-person groups.',
    constraints: '1 <= n <= 10^9\n0 <= m <= 10^4\n1 <= row <= n, 1 <= col <= 10',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['bitmask', 'frequency-map'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    mp = defaultdict(int)\n    for i in range(m):\n        r, c = d[2+2*i], d[3+2*i]\n        if 2 <= c <= 9: mp[r] |= 1 << (c - 2)\n    ans = (n - len(mp)) * 2\n    for mask in mp.values():\n        l = (mask & 0b00001111) == 0\n        r = (mask & 0b11110000) == 0\n        mid = (mask & 0b00111100) == 0\n        if l and r: ans += 2\n        elif l or r or mid: ans += 1\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); long n = sc.nextLong(); int m = sc.nextInt();\n        Map<Long, Integer> mp = new HashMap<>();\n        for (int i = 0; i < m; i++) { long r = sc.nextLong(); int c = sc.nextInt(); if (c >= 2 && c <= 9) mp.put(r, mp.getOrDefault(r, 0) | (1 << (c - 2))); }\n        long ans = (n - mp.size()) * 2;\n        for (int mask : mp.values()) {\n            boolean l = (mask & 0b00001111) == 0, r = (mask & 0b11110000) == 0, mid = (mask & 0b00111100) == 0;\n            if (l && r) ans += 2; else if (l || r || mid) ans += 1;\n        }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    long long n; int m; if (!(cin >> n >> m)) return 0;\n    unordered_map<long long, int> mp;\n    for (int i = 0; i < m; i++) { long long r; int c; cin >> r >> c; if (c >= 2 && c <= 9) mp[r] |= (1 << (c - 2)); }\n    long long ans = (n - (long long)mp.size()) * 2;\n    for (auto& [_, mask] : mp) { bool l = (mask & 0b00001111)==0, r = (mask & 0b11110000)==0, mid = (mask & 0b00111100)==0; if (l && r) ans += 2; else if (l || r || mid) ans += 1; }\n    cout << ans << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { long long r; int c; } Res;\nint cmp(const void* a, const void* b) { long long x = ((const Res*)a)->r, y = ((const Res*)b)->r; return (x > y) - (x < y); }\nstatic Res res[10005];\nint main(void) {\n    long long n; int m; if (scanf("%lld %d", &n, &m) != 2) return 0;\n    int rc = 0;\n    for (int i = 0; i < m; i++) { long long r; int c; scanf("%lld %d", &r, &c); if (c >= 2 && c <= 9) { res[rc].r = r; res[rc].c = c; rc++; } }\n    qsort(res, rc, sizeof(Res), cmp);\n    long long rows = 0, add = 0;\n    for (int i = 0; i < rc; ) {\n        long long r = res[i].r; int mask = 0; rows++;\n        while (i < rc && res[i].r == r) { mask |= (1 << (res[i].c - 2)); i++; }\n        int l = (mask & 0x0F)==0, rt = (mask & 0xF0)==0, mid = (mask & 0x3C)==0;\n        if (l && rt) add += 2; else if (l || rt || mid) add += 1;\n    }\n    printf("%lld\\n", (n - rows) * 2 + add); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[0]*2)\n`,
    },
    pairs: [
      { n: 3, res: [[1, 2], [1, 3], [1, 8], [2, 6], [3, 1], [3, 10]] },
      { n: 2, res: [[2, 1], [1, 8], [2, 6]] },
      { n: 4, res: [[4, 3], [1, 4], [4, 6], [1, 7], [4, 3], [1, 2]] },
      { n: 1000000000, res: [[1, 4], [1, 7]] },
      { n: 1, res: [[1, 1], [1, 10]] },
      { n: 1, res: [[1, 5], [1, 6]] },
      { n: 1, res: [[1, 3], [1, 8]] },
      { n: 2, res: [] },
      { n: 3, res: [[1, 2], [2, 4], [3, 6]] },
      { n: 1, res: [[1, 2], [1, 4], [1, 6], [1, 8]] },
    ],
    makeCase: ({ n, res }) => ({
      input: `${n} ${res.length}${res.length ? '\n' + res.map((x) => x.join(' ')).join('\n') : ''}`,
      output: solveCinemaSeats(n, res),
    }),
    explanations: ['Row 1: 0, Row 2: 1 (2..5), Row 3: 2 -> total 4.', 'Row 1: 1, Row 2: 1 -> total 2.'],
  }),

  // 22. circular-permutation-in-binary-representation
  buildSpec({
    slug: 'circular-permutation-in-binary-representation',
    title: 'Circular Permutation in Binary Representation',
    description: 'Given integers n and start, generate a permutation p of [0..2^n - 1] starting at start such that adjacent elements (including p[2^n - 1] and p[0]) differ in exactly 1 bit, using standard Gray code: p[i] = start ^ i ^ (i >> 1).',
    inputFormat: 'Single line: n start.',
    outputFormat: '2^n space-separated integers.',
    constraints: '1 <= n <= 12\n0 <= start < 2^n',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['bitmask'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nn,s=map(int,sys.stdin.read().split())\nprint(' '.join(str(s^i^(i>>1)) for i in range(1<<n)))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), s = sc.nextInt();\n        StringBuilder sb = new StringBuilder(); for (int i = 0; i < (1 << n); i++) { if (i > 0) sb.append(' '); sb.append(s ^ i ^ (i >> 1)); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\nusing namespace std;\nint main() { int n, s; if (!(cin >> n >> s)) return 0; for (int i = 0; i < (1 << n); i++) cout << (i ? " " : "") << (s ^ i ^ (i >> 1)); cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n, s; if (scanf("%d %d", &n, &s) != 2) return 0; for (int i = 0; i < (1 << n); i++) printf("%s%d", i ? " " : "", s ^ i ^ (i >> 1)); printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nn,s=map(int,sys.stdin.read().split())\nprint(' '.join(str((s+i)%(1<<n)) for i in range(1<<n)))\n`,
    },
    pairs: [
      { n: 2, start: 3 },
      { n: 3, start: 2 },
      { n: 1, start: 0 },
      { n: 1, start: 1 },
      { n: 2, start: 0 },
      { n: 3, start: 0 },
      { n: 3, start: 7 },
      { n: 4, start: 5 },
      { n: 4, start: 10 },
      { n: 2, start: 2 },
    ],
    makeCase: ({ n, start }) => ({ input: `${n} ${start}`, output: solveCircularPerm(n, start) }),
    explanations: ['n=2, start=3 -> 3 2 0 1.', 'n=3, start=2 -> 2 3 1 0 4 5 7 6.'],
  }),

  // 23. clumsy-factorial
  buildSpec({
    slug: 'clumsy-factorial',
    title: 'Clumsy Factorial',
    description: 'The clumsy factorial of n applies *, /, +, - cyclically in decreasing order from n down to 1 (with floor/truncating integer division toward zero and standard operator precedence). Return clumsy(n).',
    inputFormat: 'Single integer n.',
    outputFormat: 'Single integer: clumsy(n).',
    constraints: '1 <= n <= 10^4',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.expression-evaluation',
    patternIds: ['expression-parsing'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nn=int(sys.stdin.read().strip());st=[n];op=0\nfor x in range(n-1,0,-1):\n    if op==0: st[-1]*=x\n    elif op==1: st[-1]=int(st[-1]/x)\n    elif op==2: st.append(x)\n    else: st.append(-x)\n    op=(op+1)%4\nprint(sum(st))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt();\n        Deque<Integer> st = new ArrayDeque<>(); st.push(n); int op = 0;\n        for (int x = n - 1; x >= 1; x--) {\n            if (op == 0) st.push(st.pop() * x);\n            else if (op == 1) st.push(st.pop() / x);\n            else if (op == 2) st.push(x);\n            else st.push(-x);\n            op = (op + 1) % 4;\n        }\n        int s = 0; while (!st.isEmpty()) s += st.pop(); System.out.println(s);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; vector<int> st = {n}; int op = 0; for (int x = n - 1; x >= 1; x--) { if (op == 0) st.back() *= x; else if (op == 1) st.back() /= x; else if (op == 2) st.push_back(x); else st.push_back(-x); op = (op + 1) % 4; } cout << accumulate(st.begin(), st.end(), 0) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int st[10005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; int top = 0, op = 0; st[top++] = n; for (int x = n - 1; x >= 1; x--) { if (op == 0) st[top-1] *= x; else if (op == 1) st[top-1] /= x; else if (op == 2) st[top++] = x; else st[top++] = -x; op = (op + 1) % 4; } int s = 0; for (int i = 0; i < top; i++) s += st[i]; printf("%d\\n", s); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Evaluates left-to-right ignoring * and / precedence
      python: `import sys\nn=int(sys.stdin.read().strip());res=n;op=0\nfor x in range(n-1,0,-1):\n    if op==0: res*=x\n    elif op==1: res=int(res/x)\n    elif op==2: res+=x\n    else: res-=x\n    op=(op+1)%4\nprint(res)\n`,
    },
    pairs: [4, 10, 1, 2, 3, 5, 6, 7, 8, 100],
    makeCase: (n) => ({ input: String(n), output: solveClumsy(n) }),
    explanations: ['4*3/2+1 = 7.', '10*9/8+7-6*5/4+3-2*1 = 12.'],
  }),

  // 24. construct-k-palindrome-strings
  buildSpec({
    slug: 'construct-k-palindrome-strings',
    title: 'Construct K Palindrome Strings',
    description: 'Given a lowercase string s and an integer k, return 1 if you can use all characters in s to construct k non-empty palindrome strings, else 0.',
    inputFormat: 'Line 1: string s. Line 2: integer k.',
    outputFormat: '1 if possible, else 0.',
    constraints: '1 <= |s| <= 10^5\n1 <= k <= 10^5',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['character-counting', 'palindrome'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns,k=sys.stdin.read().split();k=int(k)\nm=0\nfor c in s: m^=1<<(ord(c)-97)\nprint(1 if len(s)>=k and m.bit_count()<=k else 0)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int k = sc.nextInt(), m = 0;\n        for (char c : s.toCharArray()) m ^= (1 << (c - 'a'));\n        System.out.println((s.length() >= k && Integer.bitCount(m) <= k) ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() { string s; int k; if (!(cin >> s >> k)) return 0; int m = 0; for (char c : s) m ^= (1 << (c - 'a')); cout << (((int)s.size() >= k && __builtin_popcount(m) <= k) ? 1 : 0) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005];\nint main(void) { int k; if (scanf("%100004s %d", s, &k) != 2) return 0; int m = 0, n = (int)strlen(s); for (int i = 0; i < n; i++) m ^= (1 << (s[i] - 'a')); int odd = 0; while (m) { m &= m - 1; odd++; } printf("%d\\n", (n >= k && odd <= k) ? 1 : 0); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { s: 'annabelle', k: 2 },
      { s: 'leetcode', k: 3 },
      { s: 'true', k: 4 },
      { s: 'yzyzyzyzyzyzyzy', k: 2 },
      { s: 'cr', k: 7 },
      { s: 'aaa', k: 3 },
      { s: 'aaa', k: 4 },
      { s: 'aabb', k: 1 },
      { s: 'abc', k: 2 },
      { s: 'abc', k: 3 },
    ],
    makeCase: ({ s, k }) => ({ input: `${s}\n${k}`, output: solveKPalindrome(s, k) }),
    explanations: ['"annabelle" has 1 odd-count char <= 2 -> 1.', '"leetcode" has 5 odd-count chars > 3 -> 0.'],
  }),

  // 25. construct-smallest-number-from-di-string
  buildSpec({
    slug: 'construct-smallest-number-from-di-string',
    title: 'Construct Smallest Number From DI String',
    description: 'Given a 0-indexed string pattern of length n consisting of "I" (increasing) and "D" (decreasing), return the lexicographically smallest string of length n + 1 using digits 1..n+1 at most once that satisfies the pattern.',
    inputFormat: 'Single string pattern.',
    outputFormat: 'String of digits.',
    constraints: '1 <= |pattern| <= 8',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.stack',
    patternIds: ['monotonic-increasing-stack'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\np=sys.stdin.read().strip();st=[];out=[]\nfor i in range(len(p)+1):\n    st.append(str(i+1))\n    if i==len(p) or p[i]=='I':\n        while st: out.append(st.pop())\nprint(''.join(out))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String p = sc.next();\n        Deque<Integer> st = new ArrayDeque<>(); StringBuilder sb = new StringBuilder();\n        for (int i = 0; i <= p.length(); i++) { st.push(i + 1); if (i == p.length() || p.charAt(i) == 'I') while (!st.isEmpty()) sb.append(st.pop()); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main() { string p; if (!(cin >> p)) return 0; vector<int> st; for (int i = 0; i <= (int)p.size(); i++) { st.push_back(i + 1); if (i == (int)p.size() || p[i] == 'I') while (!st.empty()) { cout << st.back(); st.pop_back(); } } cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(void) { char p[16]; if (scanf("%15s", p) != 1) return 0; int n = (int)strlen(p), st[16], top = 0; for (int i = 0; i <= n; i++) { st[top++] = i + 1; if (i == n || p[i] == 'I') while (top > 0) printf("%d", st[--top]); } printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\np=sys.stdin.read().strip()\nprint(''.join(str(i+1) for i in range(len(p)+1)))\n`,
    },
    pairs: ['IIIDIDDD', 'DDD', 'I', 'D', 'DIDI', 'IDID', 'DDDDDDDD', 'IIIIIIII', 'IIDDDII', 'DDII'],
    makeCase: (p) => ({ input: p, output: solveSmallestDI(p) }),
    explanations: ['"IIIDIDDD" -> "123549876".', '"DDD" -> "4321".'],
  }),

  // 26. construct-string-with-repeat-limit
  buildSpec({
    slug: 'construct-string-with-repeat-limit',
    title: 'Construct String With Repeat Limit',
    description: 'Given a lowercase string s and an integer repeatLimit, construct the lexicographically largest string using characters from s (not necessarily all) such that no character appears more than repeatLimit times in a row.',
    inputFormat: 'Line 1: string s. Line 2: integer repeatLimit.',
    outputFormat: 'Lexicographically largest valid string.',
    constraints: '1 <= |s|, repeatLimit <= 10^5',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.priority-queue',
    patternIds: ['character-counting', 'sorting-decisions'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    s, lim = sys.stdin.read().split(); lim = int(lim)\n    cnt = [0] * 26\n    for c in s: cnt[ord(c) - 97] += 1\n    out = []; i = 25\n    while i >= 0:\n        if cnt[i] == 0: i -= 1; continue\n        t = min(cnt[i], lim)\n        out.append(chr(97 + i) * t); cnt[i] -= t\n        if cnt[i] > 0:\n            j = i - 1\n            while j >= 0 and cnt[j] == 0: j -= 1\n            if j < 0: break\n            out.append(chr(97 + j)); cnt[j] -= 1\n    print(''.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int lim = sc.nextInt();\n        int[] cnt = new int[26]; for (char c : s.toCharArray()) cnt[c - 'a']++;\n        StringBuilder sb = new StringBuilder(); int i = 25;\n        while (i >= 0) {\n            if (cnt[i] == 0) { i--; continue; }\n            int t = Math.min(cnt[i], lim); for (int k = 0; k < t; k++) sb.append((char)('a' + i)); cnt[i] -= t;\n            if (cnt[i] > 0) { int j = i - 1; while (j >= 0 && cnt[j] == 0) j--; if (j < 0) break; sb.append((char)('a' + j)); cnt[j]--; }\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    string s; int lim; if (!(cin >> s >> lim)) return 0;\n    int cnt[26] = {0}; for (char c : s) cnt[c - 'a']++;\n    string out; int i = 25;\n    while (i >= 0) {\n        if (cnt[i] == 0) { i--; continue; }\n        int t = min(cnt[i], lim); out.append(t, 'a' + i); cnt[i] -= t;\n        if (cnt[i] > 0) { int j = i - 1; while (j >= 0 && cnt[j] == 0) j--; if (j < 0) break; out.push_back('a' + j); cnt[j]--; }\n    }\n    cout << out << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic char s[100005], out[100005];\nint main(void) {\n    int lim; if (scanf("%100004s %d", s, &lim) != 2) return 0;\n    int cnt[26] = {0}; for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;\n    int i = 25, oc = 0;\n    while (i >= 0) {\n        if (cnt[i] == 0) { i--; continue; }\n        int t = cnt[i] < lim ? cnt[i] : lim; for (int k = 0; k < t; k++) out[oc++] = (char)('a' + i); cnt[i] -= t;\n        if (cnt[i] > 0) { int j = i - 1; while (j >= 0 && cnt[j] == 0) j--; if (j < 0) break; out[oc++] = (char)('a' + j); cnt[j]--; }\n    }\n    out[oc] = '\\0'; printf("%s\\n", out); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\ns,_=sys.stdin.read().split()\nprint(''.join(sorted(s,reverse=True)))\n`,
    },
    pairs: [
      { s: 'cczazcc', limit: 3 },
      { s: 'aababab', limit: 2 },
      { s: 'aaaa', limit: 2 },
      { s: 'z', limit: 1 },
      { s: 'abc', limit: 1 },
      { s: 'bbbaaa', limit: 1 },
      { s: 'zzzza', limit: 2 },
      { s: 'xyyzzz', limit: 2 },
      { s: 'ababab', limit: 3 },
      { s: 'ccccba', limit: 1 },
    ],
    makeCase: ({ s, limit }) => ({ input: `${s}\n${limit}`, output: solveRepeatLimited(s, limit) }),
    explanations: ['"zzcccac" is lexicographically largest with at most 3 consecutive identical letters.', '"bbabaa" with repeatLimit 2.'],
  }),

  // 27. construct-target-array-with-multiple-sums
  buildSpec({
    slug: 'construct-target-array-with-multiple-sums',
    title: 'Construct Target Array With Multiple Sums',
    description: 'Start with an array of n ones. In each step you may replace any element with the sum of all elements. Given target[0..n-1], return 1 if target can be constructed, else 0.',
    inputFormat: 'Line 1: n. Line 2: n positive integers.',
    outputFormat: '1 if possible, else 0.',
    constraints: '1 <= n <= 5 * 10^4\n1 <= target[i] <= 10^9',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.max-heap',
    patternIds: ['top-k'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]; a = d[1:1+n]\n    if n == 1: print(1 if a[0] == 1 else 0); return\n    s = sum(a); pq = [-x for x in a]; heapq.heapify(pq)\n    while True:\n        mx = -heapq.heappop(pq)\n        rest = s - mx\n        if mx == 1 or rest == 1: print(1); return\n        if rest == 0 or mx <= rest or mx % rest == 0: print(0); return\n        prev = mx % rest\n        s = rest + prev\n        heapq.heappush(pq, -prev)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt();\n        PriorityQueue<Long> pq = new PriorityQueue<>(Collections.reverseOrder()); long s = 0;\n        for (int i = 0; i < n; i++) { long x = sc.nextLong(); s += x; pq.add(x); }\n        if (n == 1) { System.out.println(pq.peek() == 1 ? 1 : 0); return; }\n        while (true) {\n            long mx = pq.poll(), rest = s - mx;\n            if (mx == 1 || rest == 1) { System.out.println(1); return; }\n            if (rest == 0 || mx <= rest || mx % rest == 0) { System.out.println(0); return; }\n            long prev = mx % rest; s = rest + prev; pq.add(prev);\n        }\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <queue>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    priority_queue<long long> pq; long long s = 0;\n    for (int i = 0; i < n; i++) { long long x; cin >> x; s += x; pq.push(x); }\n    if (n == 1) { cout << (pq.top() == 1 ? 1 : 0) << "\\n"; return 0; }\n    while (true) {\n        long long mx = pq.top(); pq.pop(); long long rest = s - mx;\n        if (mx == 1 || rest == 1) { cout << 1 << "\\n"; return 0; }\n        if (rest == 0 || mx <= rest || mx % rest == 0) { cout << 0 << "\\n"; return 0; }\n        long long prev = mx % rest; s = rest + prev; pq.push(prev);\n    }\n}\n`,
      c: `#include <stdio.h>\nstatic long long h[50005]; static int hs = 0;\nvoid push(long long x) { int i = hs++; h[i] = x; while (i > 0) { int p = (i - 1) >> 1; if (h[p] >= h[i]) break; long long t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }\nlong long pop(void) { long long r = h[0]; h[0] = h[--hs]; int i = 0; while (1) { int l = 2*i+1, rch = 2*i+2, m = i; if (l < hs && h[l] > h[m]) m = l; if (rch < hs && h[rch] > h[m]) m = rch; if (m == i) break; long long t = h[i]; h[i] = h[m]; h[m] = t; i = m; } return r; }\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0; long long s = 0;\n    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); s += x; push(x); }\n    if (n == 1) { printf("%d\\n", h[0] == 1 ? 1 : 0); return 0; }\n    while (1) {\n        long long mx = pop(), rest = s - mx;\n        if (mx == 1 || rest == 1) { printf("1\\n"); return 0; }\n        if (rest == 0 || mx <= rest || mx % rest == 0) { printf("0\\n"); return 0; }\n        long long prev = mx % rest; s = rest + prev; push(prev);\n    }\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      [9, 3, 5],
      [1, 1, 1, 2],
      [8, 5],
      [1],
      [2],
      [1, 1000000000],
      [2, 900000001],
      [1, 1, 2],
      [2, 2],
      [3, 5, 9],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveConstructTarget(a) }),
    explanations: ['[1,1,1]->[1,3,1]->[1,3,5]->[9,3,5] -> 1.', 'Cannot reduce [1,1,1,2] -> 0.'],
  }),

  // 28. contains-duplicate-ii
  buildSpec({
    slug: 'contains-duplicate-ii',
    title: 'Contains Duplicate II',
    description: 'Given an integer array nums of length n and an integer k, return 1 if there are two distinct indices i and j such that nums[i] == nums[j] and |i - j| <= k, else 0.',
    inputFormat: 'Line 1: n k. Line 2: n integers.',
    outputFormat: '1 if such pair exists, else 0.',
    constraints: '1 <= n <= 10^5\n0 <= k <= 10^5',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.fixed-window',
    patternIds: ['fixed-window', 'duplicate-detection'],
    difficultyScore: 4,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];mp={}\nfor i,x in enumerate(d[2:2+n]):\n    if x in mp and i-mp[x]<=k: print(1);sys.exit(0)\n    mp[x]=i\nprint(0)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt();\n        Map<Integer, Integer> mp = new HashMap<>();\n        for (int i = 0; i < n; i++) { int x = sc.nextInt(); Integer prev = mp.put(x, i); if (prev != null && i - prev <= k) { System.out.println(1); return; } }\n        System.out.println(0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; if (!(cin >> n >> k)) return 0; unordered_map<int, int> mp; for (int i = 0; i < n; i++) { int x; cin >> x; auto it = mp.find(x); if (it != mp.end() && i - it->second <= k) { cout << 1 << "\\n"; return 0; } mp[x] = i; } cout << 0 << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int v, idx; } E;\nint cmp(const void* a, const void* b) { const E *x = (const E*)a, *y = (const E*)b; if (x->v != y->v) return (x->v > y->v) - (x->v < y->v); return x->idx - y->idx; }\nstatic E e[100005];\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; for (int i = 0; i < n; i++) { scanf("%d", &e[i].v); e[i].idx = i; } qsort(e, n, sizeof(E), cmp); for (int i = 1; i < n; i++) if (e[i].v == e[i-1].v && e[i].idx - e[i-1].idx <= k) { printf("1\\n"); return 0; } printf("0\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Ignores k and checks any duplicate
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))[2:]\nprint(1 if len(set(d))<len(d) else 0)\n`,
    },
    pairs: [
      { nums: [1, 2, 3, 1], k: 3 },
      { nums: [1, 0, 1, 1], k: 1 },
      { nums: [1, 2, 3, 1, 2, 3], k: 2 },
      { nums: [1, 2, 3, 1], k: 0 },
      { nums: [99, 99], k: 2 },
      { nums: [1], k: 1 },
      { nums: [-1, -1], k: 1 },
      { nums: [1, 2, 1], k: 1 },
      { nums: [1, 2, 1], k: 2 },
      { nums: [5, 6, 7, 8, 5], k: 3 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveContainsDupII(nums, k) }),
    explanations: ['Indices 0 and 3 have distance 3 <= 3 -> 1.', 'Indices 0 and 3 have distance 3 > 2 -> 0.'],
  }),

  // 29. contains-duplicate-iii
  buildSpec({
    slug: 'contains-duplicate-iii',
    title: 'Contains Duplicate III',
    description: 'Given an integer array nums of length n and two integers indexDiff and valueDiff, return 1 if there exist distinct indices i and j such that |i - j| <= indexDiff and |nums[i] - nums[j]| <= valueDiff, else 0.',
    inputFormat: 'Line 1: n indexDiff valueDiff. Line 2: n integers.',
    outputFormat: '1 if such pair exists, else 0.',
    constraints: '2 <= n <= 10^5\n1 <= indexDiff <= n\n0 <= valueDiff <= 10^9\n-10^9 <= nums[i] <= 10^9',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.fixed-window',
    patternIds: ['fixed-window', 'duplicate-detection'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, kd, vd = d[0], d[1], d[2]; a = d[3:3+n]\n    w = vd + 1; buckets = {}\n    for i, x in enumerate(a):\n        b = x // w\n        if b in buckets or (b-1 in buckets and x - buckets[b-1] <= vd) or (b+1 in buckets and buckets[b+1] - x <= vd):\n            print(1); return\n        buckets[b] = x\n        if i >= kd: del buckets[a[i - kd] // w]\n    print(0)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static long getId(long x, long w) { return x < 0 ? (x + 1) / w - 1 : x / w; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), kd = sc.nextInt(); long vd = sc.nextLong();\n        long[] a = new long[n]; for (int i = 0; i < n; i++) a[i] = sc.nextLong();\n        long w = vd + 1; Map<Long, Long> mp = new HashMap<>();\n        for (int i = 0; i < n; i++) {\n            long b = getId(a[i], w);\n            if (mp.containsKey(b) || (mp.containsKey(b-1) && a[i] - mp.get(b-1) <= vd) || (mp.containsKey(b+1) && mp.get(b+1) - a[i] <= vd)) { System.out.println(1); return; }\n            mp.put(b, a[i]); if (i >= kd) mp.remove(getId(a[i - kd], w));\n        }\n        System.out.println(0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nlong long getId(long long x, long long w) { return x < 0 ? (x + 1) / w - 1 : x / w; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, kd; long long vd; if (!(cin >> n >> kd >> vd)) return 0;\n    vector<long long> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n    long long w = vd + 1; unordered_map<long long, long long> mp;\n    for (int i = 0; i < n; i++) {\n        long long b = getId(a[i], w);\n        if (mp.count(b) || (mp.count(b-1) && a[i] - mp[b-1] <= vd) || (mp.count(b+1) && mp[b+1] - a[i] <= vd)) { cout << 1 << "\\n"; return 0; }\n        mp[b] = a[i]; if (i >= kd) mp.erase(getId(a[i - kd], w));\n    }\n    cout << 0 << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long a[100005];\nint main(void) {\n    int n, kd; long long vd; if (scanf("%d %d %lld", &n, &kd, &vd) != 3) return 0;\n    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);\n    for (int i = 0; i < n; i++) for (int j = i + 1; j < n && j - i <= kd; j++) {\n        long long d = a[i] - a[j]; if (d < 0) d = -d; if (d <= vd) { printf("1\\n"); return 0; }\n    }\n    printf("0\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { nums: [1, 2, 3, 1], kd: 3, vd: 0 },
      { nums: [1, 5, 9, 1, 5, 9], kd: 2, vd: 3 },
      { nums: [1, 0, 1, 1], kd: 1, vd: 2 },
      { nums: [-3, 3], kd: 2, vd: 4 },
      { nums: [-3, 3], kd: 2, vd: 6 },
      { nums: [10, 100, 11], kd: 2, vd: 1 },
      { nums: [1, 5, 9], kd: 1, vd: 3 },
      { nums: [2147483647, -2147483648], kd: 1, vd: 2147483647 },
      { nums: [-5, -7], kd: 1, vd: 2 },
      { nums: [0, 10, 20, 30], kd: 3, vd: 9 },
    ],
    makeCase: ({ nums, kd, vd }) => ({ input: `${nums.length} ${kd} ${vd}\n${nums.join(' ')}`, output: solveContainsDupIII(nums, kd, vd) }),
    explanations: ['Indices 0 and 3 match with diff 0 -> 1.', 'Minimum value diff within distance 2 is 4 > 3 -> 0.'],
  }),

  // 30. contiguous-array
  buildSpec({
    slug: 'contiguous-array',
    title: 'Contiguous Array (Equal 0s and 1s)',
    description: 'Given a binary array nums of length n, return the maximum length of a contiguous subarray with an equal number of 0 and 1.',
    inputFormat: 'Line 1: n. Line 2: n integers (0 or 1).',
    outputFormat: 'Single integer: maximum length.',
    constraints: '1 <= n <= 10^5',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.subarray-sum-hashing',
    patternIds: ['range-sum', 'complement-lookup'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));mp={0:-1};p=best=0\nfor i,x in enumerate(d[1:1+d[0]]):\n    p+=1 if x==1 else -1\n    if p in mp: best=max(best,i-mp[p])\n    else: mp[p]=i\nprint(best)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt();\n        Map<Integer, Integer> mp = new HashMap<>(); mp.put(0, -1); int p = 0, best = 0;\n        for (int i = 0; i < n; i++) { p += sc.nextInt() == 1 ? 1 : -1; if (mp.containsKey(p)) best = Math.max(best, i - mp.get(p)); else mp.put(p, i); }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; if (!(cin >> n)) return 0; unordered_map<int, int> mp; mp[0] = -1; int p = 0, best = 0; for (int i = 0; i < n; i++) { int x; cin >> x; p += (x == 1 ? 1 : -1); auto it = mp.find(p); if (it != mp.end()) best = max(best, i - it->second); else mp[p] = i; } cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int firstIdx[200005];\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0; int off = n; for (int i = 0; i <= 2*n; i++) firstIdx[i] = -2;\n    firstIdx[off] = -1; int p = 0, best = 0;\n    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); p += (x == 1 ? 1 : -1); if (firstIdx[p + off] != -2) { int len = i - firstIdx[p + off]; if (len > best) best = len; } else firstIdx[p + off] = i; }\n    printf("%d\\n", best); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      [0, 1],
      [0, 1, 0],
      [0, 0, 1, 0, 0, 0, 1, 1],
      [0, 0, 0],
      [1, 1, 1],
      [0],
      [1, 0, 1, 0, 1, 0],
      [1, 1, 0, 0, 1, 1],
      [0, 1, 1, 1, 0, 0],
      [0, 0, 1, 1],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveContiguousArray(a) }),
    explanations: ['[0,1] has length 2.', '[0,1] or [1,0] has length 2.'],
  }),

  // 31. continuous-subarrays
  buildSpec({
    slug: 'continuous-subarrays',
    title: 'Continuous Subarrays (Max - Min <= 2)',
    description: 'Given a 0-indexed integer array nums of length n, a subarray nums[i..j] is continuous if |nums[a] - nums[b]| <= 2 for all pairs in the subarray. Return the total number of continuous subarrays.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'Single integer: total continuous subarrays.',
    constraints: '1 <= n <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['variable-window', 'deque'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]; a = d[1:1+n]\n    mnq, mxq = deque(), deque(); l = ans = 0\n    for r, x in enumerate(a):\n        while mnq and a[mnq[-1]] >= x: mnq.pop()\n        while mxq and a[mxq[-1]] <= x: mxq.pop()\n        mnq.append(r); mxq.append(r)\n        while a[mxq[0]] - a[mnq[0]] > 2:\n            l += 1\n            if mnq[0] < l: mnq.popleft()\n            if mxq[0] < l: mxq.popleft()\n        ans += r - l + 1\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        Deque<Integer> mn = new ArrayDeque<>(), mx = new ArrayDeque<>(); int l = 0; long ans = 0;\n        for (int r = 0; r < n; r++) {\n            while (!mn.isEmpty() && a[mn.peekLast()] >= a[r]) mn.pollLast();\n            while (!mx.isEmpty() && a[mx.peekLast()] <= a[r]) mx.pollLast();\n            mn.addLast(r); mx.addLast(r);\n            while (a[mx.peekFirst()] - a[mn.peekFirst()] > 2) { l++; if (mn.peekFirst() < l) mn.pollFirst(); if (mx.peekFirst() < l) mx.pollFirst(); }\n            ans += r - l + 1;\n        }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <deque>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n    deque<int> mn, mx; int l = 0; long long ans = 0;\n    for (int r = 0; r < n; r++) {\n        while (!mn.empty() && a[mn.back()] >= a[r]) mn.pop_back();\n        while (!mx.empty() && a[mx.back()] <= a[r]) mx.pop_back();\n        mn.push_back(r); mx.push_back(r);\n        while (a[mx.front()] - a[mn.front()] > 2) { l++; if (mn.front() < l) mn.pop_front(); if (mx.front() < l) mx.pop_front(); }\n        ans += r - l + 1;\n    }\n    cout << ans << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int a[100005], mn[100005], mx[100005];\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    int mnh = 0, mnt = 0, mxh = 0, mxt = 0, l = 0; long long ans = 0;\n    for (int r = 0; r < n; r++) {\n        while (mnt > mnh && a[mn[mnt-1]] >= a[r]) mnt--;\n        while (mxt > mxh && a[mx[mxt-1]] <= a[r]) mxt--;\n        mn[mnt++] = r; mx[mxt++] = r;\n        while (a[mx[mxh]] - a[mn[mnh]] > 2) { l++; if (mn[mnh] < l) mnh++; if (mx[mxh] < l) mxh++; }\n        ans += r - l + 1;\n    }\n    printf("%lld\\n", ans); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Only checks adjacent elements |a[i] - a[i-1]| <= 2
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[0])\n`,
    },
    pairs: [
      [5, 4, 2, 4],
      [1, 2, 3],
      [1, 10, 100],
      [42],
      [1, 3, 1, 3],
      [1, 2, 3, 4, 5],
      [5, 5, 5, 5],
      [10, 12, 11, 13, 12],
      [1, 4, 7],
      [2, 3, 2, 4, 3],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveContinuousSubarrays(a) }),
    explanations: ['8 continuous subarrays in [5,4,2,4].', 'All 6 subarrays of [1,2,3] have range <= 2.'],
  }),

  // 32. corporate-flight-bookings
  buildSpec({
    slug: 'corporate-flight-bookings',
    title: 'Corporate Flight Bookings',
    description: 'There are n flights labeled 1..n. Given m bookings [first, last, seats], each reserving seats on every flight from first to last inclusive, return an array answer of length n where answer[i] is the total seats reserved for flight i + 1.',
    inputFormat: 'Line 1: n m. Next m lines: first last seats.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 2 * 10^4\n1 <= m <= 2 * 10^4\n1 <= seats <= 10^4',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.range-sums',
    patternIds: ['range-sum'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[0],d[1];diff=[0]*(n+2)\nfor i in range(m): l,r,s=d[2+3*i],d[3+3*i],d[4+3*i];diff[l]+=s;diff[r+1]-=s\ncur=0;out=[]\nfor i in range(1,n+1): cur+=diff[i];out.append(str(cur))\nprint(' '.join(out))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), m = sc.nextInt(); long[] diff = new long[n + 2];\n        for (int i = 0; i < m; i++) { int l = sc.nextInt(), r = sc.nextInt(); long s = sc.nextLong(); diff[l] += s; diff[r + 1] -= s; }\n        StringBuilder sb = new StringBuilder(); long cur = 0;\n        for (int i = 1; i <= n; i++) { cur += diff[i]; if (i > 1) sb.append(' '); sb.append(cur); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, m; if (!(cin >> n >> m)) return 0; vector<long long> diff(n + 2, 0); for (int i = 0; i < m; i++) { int l, r; long long s; cin >> l >> r >> s; diff[l] += s; diff[r + 1] -= s; } long long cur = 0; for (int i = 1; i <= n; i++) { cur += diff[i]; cout << (i > 1 ? " " : "") << cur; } cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic long long diff[20005];\nint main(void) { int n, m; if (scanf("%d %d", &n, &m) != 2) return 0; for (int i = 0; i < m; i++) { int l, r; long long s; scanf("%d %d %lld", &l, &r, &s); diff[l] += s; diff[r + 1] -= s; } long long cur = 0; for (int i = 1; i <= n; i++) { cur += diff[i]; printf("%s%lld", i > 1 ? " " : "", cur); } printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(['0']*d[0]))\n`,
    },
    pairs: [
      { n: 5, bookings: [[1, 2, 10], [2, 3, 20], [2, 5, 25]] },
      { n: 2, bookings: [[1, 2, 10], [2, 2, 15]] },
      { n: 1, bookings: [[1, 1, 50]] },
      { n: 4, bookings: [[1, 4, 5], [2, 3, 5]] },
      { n: 3, bookings: [[1, 1, 1], [2, 2, 2], [3, 3, 3]] },
      { n: 5, bookings: [[1, 5, 10000], [1, 5, 10000]] },
      { n: 4, bookings: [[2, 4, 7]] },
      { n: 3, bookings: [[1, 2, 3], [2, 3, 4], [1, 3, 5]] },
      { n: 6, bookings: [[1, 3, 10], [4, 6, 20]] },
      { n: 2, bookings: [[1, 1, 100]] },
    ],
    makeCase: ({ n, bookings }) => ({
      input: `${n} ${bookings.length}\n${bookings.map((b) => b.join(' ')).join('\n')}`,
      output: solveCorpFlights(bookings, n),
    }),
    explanations: ['Totals: 10 55 45 25 25.', 'Totals: 10 25.'],
  }),

  // 33. count-anagrams
  buildSpec({
    slug: 'count-anagrams',
    title: 'Count Anagrams of a String',
    description: 'Given a string s consisting of k space-separated lowercase words, an anagram of s permutes the letters within each word independently while keeping spaces fixed. Return the number of distinct anagrams of s modulo 10^9 + 7.',
    inputFormat: 'Line 1: k. Line 2: k space-separated lowercase words.',
    outputFormat: 'Single integer: distinct anagrams modulo 1000000007.',
    constraints: '1 <= total characters <= 10^5',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.frequency-window',
    patternIds: ['modular-arithmetic', 'anagram'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    MOD = 10**9 + 7\n    toks = sys.stdin.read().split()\n    k = int(toks[0]); words = toks[1:1+k]\n    mx = max(len(w) for w in words)\n    fact = [1] * (mx + 1)\n    for i in range(1, mx + 1): fact[i] = (fact[i-1] * i) % MOD\n    ans = 1\n    for w in words:\n        cnt = [0] * 26\n        for c in w: cnt[ord(c) - 97] += 1\n        den = 1\n        for c in cnt:\n            if c > 1: den = (den * fact[c]) % MOD\n        ans = (ans * fact[len(w)] * pow(den, MOD - 2, MOD)) % MOD\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static final long MOD = 1000000007L;\n    static long modPow(long b, long e) { long r = 1; b %= MOD; while (e > 0) { if ((e & 1) == 1) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1; } return r; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int k = sc.nextInt(); String[] w = new String[k]; int mx = 1;\n        for (int i = 0; i < k; i++) { w[i] = sc.next(); mx = Math.max(mx, w[i].length()); }\n        long[] fact = new long[mx + 1]; fact[0] = 1; for (int i = 1; i <= mx; i++) fact[i] = (fact[i-1] * i) % MOD;\n        long ans = 1;\n        for (String s : w) {\n            int[] cnt = new int[26]; for (char c : s.toCharArray()) cnt[c - 'a']++;\n            long den = 1; for (int c : cnt) if (c > 1) den = (den * fact[c]) % MOD;\n            ans = (ans * fact[s.length()] % MOD) * modPow(den, MOD - 2) % MOD;\n        }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nconst long long MOD = 1000000007LL;\nlong long modPow(long long b, long long e) { long long r = 1; b %= MOD; while (e > 0) { if (e & 1) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1; } return r; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0; vector<string> w(k); int mx = 1;\n    for (int i = 0; i < k; i++) { cin >> w[i]; mx = max(mx, (int)w[i].size()); }\n    vector<long long> fact(mx + 1, 1); for (int i = 1; i <= mx; i++) fact[i] = (fact[i-1] * i) % MOD;\n    long long ans = 1;\n    for (auto& s : w) {\n        int cnt[26] = {0}; for (char c : s) cnt[c - 'a']++;\n        long long den = 1; for (int c : cnt) if (c > 1) den = (den * fact[c]) % MOD;\n        ans = (ans * fact[s.size()] % MOD) * modPow(den, MOD - 2) % MOD;\n    }\n    cout << ans << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\n#define MOD 1000000007LL\nstatic long long fact[100005]; static char w[100005];\nlong long modPow(long long b, long long e) { long long r = 1; b %= MOD; while (e > 0) { if (e & 1) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1; } return r; }\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0;\n    fact[0] = 1; for (int i = 1; i <= 100000; i++) fact[i] = (fact[i-1] * i) % MOD;\n    long long ans = 1;\n    for (int i = 0; i < k; i++) {\n        scanf("%100004s", w); int n = (int)strlen(w), cnt[26] = {0};\n        for (int j = 0; j < n; j++) cnt[w[j] - 'a']++;\n        long long den = 1; for (int c = 0; c < 26; c++) if (cnt[c] > 1) den = (den * fact[cnt[c]]) % MOD;\n        ans = (ans * fact[n] % MOD) * modPow(den, MOD - 2) % MOD;\n    }\n    printf("%lld\\n", ans); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      ['too', 'hot'],
      ['aa'],
      ['a', 'b', 'c'],
      ['abc', 'def'],
      ['aab', 'bbc'],
      ['abcd'],
      ['zzzzzz'],
      ['hello', 'world'],
      ['mississippi'],
      ['aabbcc', 'ddeeff'],
    ],
    makeCase: (words) => ({ input: `${words.length}\n${words.join(' ')}`, output: solveCountAnagrams(words) }),
    explanations: ['"too" has 3 anagrams, "hot" has 6 -> 18.', '"aa" has 1 anagram.'],
  }),

  // 34. count-beautiful-substrings-i
  buildSpec({
    slug: 'count-beautiful-substrings-i',
    title: 'Count Beautiful Substrings I',
    description: 'Given a lowercase string s and a positive integer k, a substring is beautiful if vowels == consonants and (vowels * consonants) % k == 0. Return the number of non-empty beautiful substrings of s.',
    inputFormat: 'Line 1: string s. Line 2: integer k.',
    outputFormat: 'Single integer: count of beautiful substrings.',
    constraints: '1 <= |s| <= 1000\n1 <= k <= 1000',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.subarray-sum-hashing',
    patternIds: ['cumulative-frequency'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns,k=sys.stdin.read().split();k=int(k);vow=set('aeiou');n=len(s);ans=0\nfor i in range(n):\n    v=c=0\n    for j in range(i,n):\n        if s[j] in vow: v+=1\n        else: c+=1\n        if v==c and (v*c)%k==0: ans+=1\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    static boolean isV(char ch) { return ch=='a'||ch=='e'||ch=='i'||ch=='o'||ch=='u'; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int k = sc.nextInt(), n = s.length(), ans = 0;\n        for (int i = 0; i < n; i++) { int v = 0, c = 0; for (int j = i; j < n; j++) { if (isV(s.charAt(j))) v++; else c++; if (v == c && (v * c) % k == 0) ans++; } }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nbool isV(char c) { return c=='a'||c=='e'||c=='i'||c=='o'||c=='u'; }\nint main() { string s; int k; if (!(cin >> s >> k)) return 0; int n = s.size(), ans = 0; for (int i = 0; i < n; i++) { int v = 0, c = 0; for (int j = i; j < n; j++) { if (isV(s[j])) v++; else c++; if (v == c && (v * c) % k == 0) ans++; } } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint isV(char c) { return c=='a'||c=='e'||c=='i'||c=='o'||c=='u'; }\nint main(void) { char s[1005]; int k; if (scanf("%1004s %d", s, &k) != 2) return 0; int ans = 0; for (int i = 0; s[i]; i++) { int v = 0, c = 0; for (int j = i; s[j]; j++) { if (isV(s[j])) v++; else c++; if (v == c && (v * c) % k == 0) ans++; } } printf("%d\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Ignores (v * c) % k == 0 condition
      python: `import sys\ns,_=sys.stdin.read().split();vow=set('aeiou');n=len(s);ans=0\nfor i in range(n):\n    v=c=0\n    for j in range(i,n):\n        if s[j] in vow: v+=1\n        else: c+=1\n        if v==c: ans+=1\nprint(ans)\n`,
    },
    pairs: [
      { s: 'baeyh', k: 2 },
      { s: 'abba', k: 1 },
      { s: 'bcdf', k: 1 },
      { s: 'aeiou', k: 1 },
      { s: 'aabbcc', k: 4 },
      { s: 'ab', k: 1 },
      { s: 'ab', k: 2 },
      { s: 'ababab', k: 3 },
      { s: 'aeiobcdf', k: 4 },
      { s: 'z', k: 1 },
    ],
    makeCase: ({ s, k }) => ({ input: `${s}\n${k}`, output: solveBeautifulSubstrI(s, k) }),
    explanations: ['"baey" and "aeyh" have v=2, c=2, 4%2==0 -> 2.', '"ab", "ba", "abba" -> 3.'],
  }),
];

module.exports = { intermediateLegacyRepairBatch8B };
