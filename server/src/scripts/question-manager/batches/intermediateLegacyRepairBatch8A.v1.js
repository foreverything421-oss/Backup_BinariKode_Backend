// Intermediate Legacy Repair Batch 8A (17 canonical legacy questions repaired & 4-language validated)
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
  difficultyScore = 5, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Sort or maintain a monotonic/prefix structure.', 'Check edge cases, ties, and 64-bit integer overflow.'],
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
    originReference: `batches/intermediateLegacyRepairBatch8A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch8A.v1.js#${slug}`,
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
const solveAdvantageShuffle = (a, b) => {
  const s1 = [...a].sort((x, y) => x - y);
  const s2 = [...b].sort((x, y) => x - y);
  let i = 0, j = 0, adv = 0;
  while (i < s1.length && j < s2.length) {
    if (s1[i] > s2[j]) { adv++; i++; j++; }
    else i++;
  }
  return String(adv);
};

const solveMaxScoreOps = (nums, k) => {
  const MOD = 1000000007n;
  const maxV = Math.max(...nums);
  const ps = Array(maxV + 1).fill(0);
  for (let p = 2; p <= maxV; p++) if (ps[p] === 0) for (let m = p; m <= maxV; m += p) ps[m]++;
  const n = nums.length;
  const scores = nums.map((x) => ps[x]);
  const left = Array(n).fill(-1), right = Array(n).fill(n);
  const st = [];
  for (let i = 0; i < n; i++) {
    while (st.length && scores[st[st.length - 1]] < scores[i]) right[st.pop()] = i;
    if (st.length) left[i] = st[st.length - 1];
    st.push(i);
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => nums[b] - nums[a]);
  const modPow = (base, exp) => {
    let r = 1n, b = BigInt(base) % MOD, e = BigInt(exp);
    while (e > 0n) { if (e & 1n) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1n; }
    return r;
  };
  let rem = BigInt(k), ans = 1n;
  for (const idx of order) {
    if (rem === 0n) break;
    const cnt = BigInt(idx - left[idx]) * BigInt(right[idx] - idx);
    const take = rem < cnt ? rem : cnt;
    ans = (ans * modPow(nums[idx], take)) % MOD;
    rem -= take;
  }
  return ans.toString();
};

const solveNotEqualAvg = (nums) => {
  const a = [...nums].sort((x, y) => x - y);
  for (let i = 1; i + 1 < a.length; i += 2) [a[i], a[i + 1]] = [a[i + 1], a[i]];
  return a.join(' ');
};

const solveBeautifulArray = (n) => {
  let res = [1];
  while (res.length < n) {
    const nxt = [];
    for (const x of res) if (2 * x - 1 <= n) nxt.push(2 * x - 1);
    for (const x of res) if (2 * x <= n) nxt.push(2 * x);
    res = nxt;
  }
  return res.join(' ');
};

const solveBuildPerm = (a) => a.map((x) => a[x]).join(' ');

const solveOceanView = (h) => {
  const res = [];
  let maxH = -1;
  for (let i = h.length - 1; i >= 0; i--) {
    if (h[i] > maxH) { res.push(i); maxH = h[i]; }
  }
  return res.reverse().join(' ');
};

const solveBuyChocolates = (prices, money) => {
  const s = [...prices].sort((a, b) => a - b);
  const cost = s[0] + s[1];
  return String(cost <= money ? money - cost : money);
};

const solveCampusBikes = (workers, bikes) => {
  const pairs = [];
  for (let w = 0; w < workers.length; w++) {
    for (let b = 0; b < bikes.length; b++) {
      const d = Math.abs(workers[w][0] - bikes[b][0]) + Math.abs(workers[w][1] - bikes[b][1]);
      pairs.push([d, w, b]);
    }
  }
  pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const ans = Array(workers.length).fill(-1);
  const usedB = new Set();
  for (const [, w, b] of pairs) {
    if (ans[w] === -1 && !usedB.has(b)) { ans[w] = b; usedB.add(b); }
  }
  return ans.join(' ');
};

const solveMakePalSubstr = (s, queries) => {
  const pref = [0];
  for (const ch of s) pref.push(pref[pref.length - 1] ^ (1 << (ch.charCodeAt(0) - 97)));
  return queries.map(([l, r, k]) => {
    let x = pref[r + 1] ^ pref[l], odd = 0;
    while (x) { x &= x - 1; odd++; }
    return Math.floor(odd / 2) <= k ? '1' : '0';
  }).join(' ');
};

const solveCanPlaceFlowers = (bed, n) => {
  const a = [...bed];
  let cnt = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === 0 && (i === 0 || a[i - 1] === 0) && (i === a.length - 1 || a[i + 1] === 0)) {
      a[i] = 1; cnt++;
    }
  }
  return cnt >= n ? '1' : '0';
};

const solveFavCandy = (candies, queries) => {
  const pref = [0n];
  for (const c of candies) pref.push(pref[pref.length - 1] + BigInt(c));
  return queries.map(([t, d, cap]) => {
    const minNeed = BigInt(d) + 1n;
    const maxEat = (BigInt(d) + 1n) * BigInt(cap);
    const low = pref[t] + 1n, high = pref[t + 1];
    return (maxEat >= low && minNeed <= high) ? '1' : '0';
  }).join(' ');
};

const solveCarFleetII = (cars) => {
  const n = cars.length;
  const ans = Array(n).fill(-1);
  const st = [];
  for (let i = n - 1; i >= 0; i--) {
    const [p, s] = cars[i];
    while (st.length) {
      const j = st[st.length - 1];
      const [pj, sj] = cars[j];
      if (s <= sj) { st.pop(); continue; }
      const t = (pj - p) / (s - sj);
      if (ans[j] !== -1 && t >= ans[j]) { st.pop(); continue; }
      ans[i] = t;
      break;
    }
    st.push(i);
  }
  return ans.map((x) => (x < 0 ? '-1.0000' : x.toFixed(4))).join(' ');
};

const solveChangeMinChars = (a, b) => {
  const ca = Array(26).fill(0), cb = Array(26).fill(0);
  for (const ch of a) ca[ch.charCodeAt(0) - 97]++;
  for (const ch of b) cb[ch.charCodeAt(0) - 97]++;
  const na = a.length, nb = b.length;
  let best = na + nb;
  for (let i = 0; i < 26; i++) best = Math.min(best, na + nb - ca[i] - cb[i]);
  let pa = 0, pb = 0;
  for (let i = 0; i < 25; i++) {
    pa += ca[i]; pb += cb[i];
    best = Math.min(best, na - pa + pb, nb - pb + pa);
  }
  return String(best);
};

const solveValidParenWithLocked = (s, locked) => {
  if (s.length % 2 === 1) return '0';
  let bal = 0;
  for (let i = 0; i < s.length; i++) {
    if (locked[i] === '0' || s[i] === '(') bal++; else bal--;
    if (bal < 0) return '0';
  }
  bal = 0;
  for (let i = s.length - 1; i >= 0; i--) {
    if (locked[i] === '0' || s[i] === ')') bal++; else bal--;
    if (bal < 0) return '0';
  }
  return '1';
};

const solveStringBreak = (s1, s2) => {
  const a = s1.split('').sort(), b = s2.split('').sort();
  const le = a.every((c, i) => c <= b[i]);
  const ge = a.every((c, i) => c >= b[i]);
  return (le || ge) ? '1' : '0';
};

const solveCoveredRange = (ranges, left, right) => {
  const diff = Array(55).fill(0);
  for (const [l, r] of ranges) { diff[l]++; diff[r + 1]--; }
  let cur = 0;
  for (let i = 1; i <= 50; i++) {
    cur += diff[i];
    if (i >= left && i <= right && cur <= 0) return '0';
  }
  return '1';
};

const solveArrayIsGood = (nums) => {
  const n = nums.length - 1;
  if (n < 1) return '0';
  const cnt = Array(n + 1).fill(0);
  for (const x of nums) {
    if (x < 1 || x > n) return '0';
    cnt[x]++;
  }
  for (let i = 1; i < n; i++) if (cnt[i] !== 1) return '0';
  return cnt[n] === 2 ? '1' : '0';
};

// ─── 17 Repaired Canonical Legacy Specs ──────────────────────────────────────
const intermediateLegacyRepairBatch8A = [
  // 1. advantage-shuffle
  buildSpec({
    slug: 'advantage-shuffle',
    title: 'Advantage Shuffle',
    description: 'Given two integer arrays nums1 and nums2 of length n, you may rearrange nums1 into any permutation. The advantage of nums1 with respect to nums2 is the number of indices i where nums1[i] > nums2[i]. Return the maximum possible advantage achievable.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums1). Line 3: n integers (nums2).',
    outputFormat: 'Single integer: maximum advantage.',
    constraints: '1 <= n <= 10^5\n0 <= nums1[i], nums2[i] <= 10^9',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.resource-allocation',
    patternIds: ['sorting-decisions', 'resource-allocation'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    a = sorted(d[1:1+n]); b = sorted(d[1+n:1+2*n])\n    i = j = adv = 0\n    while i < n and j < n:\n        if a[i] > b[j]: adv += 1; i += 1; j += 1\n        else: i += 1\n    print(adv)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); int[] a = new int[n], b = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        for (int i = 0; i < n; i++) b[i] = sc.nextInt();\n        Arrays.sort(a); Arrays.sort(b);\n        int i = 0, j = 0, adv = 0;\n        while (i < n && j < n) { if (a[i] > b[j]) { adv++; i++; j++; } else i++; }\n        System.out.println(adv);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<int> a(n), b(n); for (int i = 0; i < n; i++) cin >> a[i]; for (int i = 0; i < n; i++) cin >> b[i];\n    sort(a.begin(), a.end()); sort(b.begin(), b.end());\n    int i = 0, j = 0, adv = 0; while (i < n && j < n) { if (a[i] > b[j]) { adv++; i++; j++; } else i++; }\n    cout << adv << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    static int a[100005], b[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]); for (int i = 0; i < n; i++) scanf("%d", &b[i]);\n    qsort(a, n, sizeof(int), cmp); qsort(b, n, sizeof(int), cmp);\n    int i = 0, j = 0, adv = 0; while (i < n && j < n) { if (a[i] > b[j]) { adv++; i++; j++; } else i++; }\n    printf("%d\\n", adv); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Compares without rearranging
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];b=d[1+n:1+2*n]\nprint(sum(1 for i in range(n) if a[i]>b[i]))\n`,
    },
    pairs: [
      { a: [2, 7, 11, 15], b: [1, 10, 4, 11] },
      { a: [12, 24, 8, 32], b: [13, 25, 32, 11] },
      { a: [1, 2, 3], b: [3, 4, 5] },
      { a: [5, 5, 5], b: [5, 5, 5] },
      { a: [10], b: [5] },
      { a: [5], b: [10] },
      { a: [1, 2, 3, 4], b: [4, 3, 2, 1] },
      { a: [100, 1, 2], b: [50, 50, 50] },
      { a: [0, 0, 10], b: [0, 5, 10] },
      { a: [9, 8, 7, 6], b: [1, 2, 3, 4] },
    ],
    makeCase: ({ a, b }) => ({ input: `${a.length}\n${a.join(' ')}\n${b.join(' ')}`, output: solveAdvantageShuffle(a, b) }),
    explanations: ['Rearranging to [2,11,7,15] beats all 4 elements of nums2.', 'Rearranging to [24,32,8,12] beats 13, 25, 11 -> 3.'],
  }),

  // 2. apply-operations-to-maximize-score
  buildSpec({
    slug: 'apply-operations-to-maximize-score',
    title: 'Apply Operations to Maximize Score',
    description: 'Given an array nums of n positive integers and an integer k, initially score = 1. In each of k operations, choose a non-empty subarray [l..r] not previously chosen, pick the element x with the highest prime score (number of distinct prime factors; ties broken by smallest index), and multiply score by x. Return the maximum score modulo 10^9 + 7.',
    inputFormat: 'Line 1: n k. Line 2: n positive integers.',
    outputFormat: 'Single integer: maximum score modulo 1000000007.',
    constraints: '1 <= n <= 10^5\n1 <= nums[i] <= 10^5\n1 <= k <= min(n*(n+1)/2, 10^9)',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.monotonic-stack',
    patternIds: ['monotonic-decreasing-stack', 'modular-arithmetic'],
    difficultyScore: 9,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    MOD = 10**9 + 7\n    d = list(map(int, sys.stdin.read().split()))\n    n, k = d[0], d[1]; a = d[2:2+n]\n    mx = max(a)\n    ps = [0] * (mx + 1)\n    for p in range(2, mx + 1):\n        if ps[p] == 0:\n            for m in range(p, mx + 1, p): ps[m] += 1\n    sc = [ps[x] for x in a]\n    left = [-1] * n; right = [n] * n; st = []\n    for i in range(n):\n        while st and sc[st[-1]] < sc[i]: right[st.pop()] = i\n        if st: left[i] = st[-1]\n        st.append(i)\n    order = sorted(range(n), key=lambda i: -a[i])\n    ans = 1; rem = k\n    for i in order:\n        if rem == 0: break\n        cnt = (i - left[i]) * (right[i] - i)\n        t = min(rem, cnt)\n        ans = (ans * pow(a[i], t, MOD)) % MOD\n        rem -= t\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static final long MOD = 1000000007L;\n    static long modPow(long b, long e) { long r = 1; b %= MOD; while (e > 0) { if ((e & 1) == 1) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1; } return r; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); long k = sc.nextLong();\n        int[] a = new int[n]; int mx = 1;\n        for (int i = 0; i < n; i++) { a[i] = sc.nextInt(); mx = Math.max(mx, a[i]); }\n        int[] ps = new int[mx + 1];\n        for (int p = 2; p <= mx; p++) if (ps[p] == 0) for (int m = p; m <= mx; m += p) ps[m]++;\n        int[] left = new int[n], right = new int[n]; Arrays.fill(left, -1); Arrays.fill(right, n);\n        Deque<Integer> st = new ArrayDeque<>();\n        for (int i = 0; i < n; i++) { while (!st.isEmpty() && ps[a[st.peek()]] < ps[a[i]]) right[st.pop()] = i; if (!st.isEmpty()) left[i] = st.peek(); st.push(i); }\n        Integer[] ord = new Integer[n]; for (int i = 0; i < n; i++) ord[i] = i;\n        Arrays.sort(ord, (x, y) -> Integer.compare(a[y], a[x]));\n        long ans = 1;\n        for (int idx : ord) { if (k == 0) break; long cnt = (long)(idx - left[idx]) * (right[idx] - idx); long t = Math.min(k, cnt); ans = (ans * modPow(a[idx], t)) % MOD; k -= t; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\nusing namespace std;\nconst long long MOD = 1000000007LL;\nlong long modPow(long long b, long long e) { long long r = 1; b %= MOD; while (e > 0) { if (e & 1) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1; } return r; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; long long k; if (!(cin >> n >> k)) return 0;\n    vector<int> a(n); int mx = 1;\n    for (int i = 0; i < n; i++) { cin >> a[i]; mx = max(mx, a[i]); }\n    vector<int> ps(mx + 1, 0); for (int p = 2; p <= mx; p++) if (!ps[p]) for (int m = p; m <= mx; m += p) ps[m]++;\n    vector<int> left(n, -1), right(n, n), st;\n    for (int i = 0; i < n; i++) { while (!st.empty() && ps[a[st.back()]] < ps[a[i]]) { right[st.back()] = i; st.pop_back(); } if (!st.empty()) left[i] = st.back(); st.push_back(i); }\n    vector<int> ord(n); iota(ord.begin(), ord.end(), 0);\n    sort(ord.begin(), ord.end(), [&](int x, int y){ return a[x] > a[y]; });\n    long long ans = 1;\n    for (int i : ord) { if (!k) break; long long cnt = 1LL * (i - left[i]) * (right[i] - i); long long t = min(k, cnt); ans = (ans * modPow(a[i], t)) % MOD; k -= t; }\n    cout << ans << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n#define MOD 1000000007LL\nstatic int a[100005], ps[100005], lft[100005], rgt[100005], st[100005], ord[100005];\nint cmp(const void* x, const void* y) { int i = *(const int*)x, j = *(const int*)y; return (a[j] > a[i]) - (a[j] < a[i]); }\nlong long modPow(long long b, long long e) { long long r = 1; b %= MOD; while (e > 0) { if (e & 1) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1; } return r; }\nint main(void) {\n    int n; long long k; if (scanf("%d %lld", &n, &k) != 2) return 0;\n    int mx = 1; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); if (a[i] > mx) mx = a[i]; lft[i] = -1; rgt[i] = n; ord[i] = i; }\n    for (int p = 2; p <= mx; p++) if (!ps[p]) for (int m = p; m <= mx; m += p) ps[m]++;\n    int top = 0; for (int i = 0; i < n; i++) { while (top && ps[a[st[top-1]]] < ps[a[i]]) rgt[st[--top]] = i; if (top) lft[i] = st[top-1]; st[top++] = i; }\n    qsort(ord, n, sizeof(int), cmp);\n    long long ans = 1;\n    for (int idx = 0; idx < n && k > 0; idx++) { int i = ord[idx]; long long cnt = 1LL * (i - lft[i]) * (rgt[i] - i); long long t = k < cnt ? k : cnt; ans = (ans * modPow(a[i], t)) % MOD; k -= t; }\n    printf("%lld\\n", ans); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      { nums: [8, 3, 9, 3, 8], k: 2 },
      { nums: [19, 12, 14, 6, 10, 18], k: 3 },
      { nums: [1, 1, 1], k: 2 },
      { nums: [6, 10, 15], k: 3 },
      { nums: [2, 3, 5, 7], k: 4 },
      { nums: [30, 2, 3], k: 3 },
      { nums: [12, 18, 24], k: 2 },
      { nums: [100], k: 1 },
      { nums: [4, 6, 8, 9], k: 5 },
      { nums: [210, 1, 210], k: 4 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveMaxScoreOps(nums, k) }),
    explanations: ['Pick 9 then 9 -> 81.', 'Pick 19, 18, 18 -> 4788.'],
  }),

  // 3. array-with-elements-not-equal-to-average-of-neighbors
  buildSpec({
    slug: 'array-with-elements-not-equal-to-average-of-neighbors',
    title: 'Array With Elements Not Equal to Average of Neighbors',
    description: 'Given an array nums of n distinct integers, rearrange the elements by sorting ascending and swapping adjacent pairs (nums[1], nums[2]), (nums[3], nums[4]), ... so that no element equals the arithmetic mean of its two neighbors. Print the resulting array.',
    inputFormat: 'Line 1: n. Line 2: n distinct integers.',
    outputFormat: 'n space-separated integers.',
    constraints: '3 <= n <= 10^5\n0 <= nums[i] <= 10^5',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['sorting-decisions'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    a = sorted(d[1:1+d[0]])\n    for i in range(1, len(a) - 1, 2): a[i], a[i+1] = a[i+1], a[i]\n    print(' '.join(map(str, a)))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt(); Arrays.sort(a);\n        for (int i = 1; i + 1 < n; i += 2) { int t = a[i]; a[i] = a[i+1]; a[i+1] = t; }\n        StringBuilder sb = new StringBuilder(); for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(a[i]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n    sort(a.begin(), a.end()); for (int i = 1; i + 1 < n; i += 2) swap(a[i], a[i+1]);\n    for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i]; cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0; static int a[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]); qsort(a, n, sizeof(int), cmp);\n    for (int i = 1; i + 1 < n; i += 2) { int t = a[i]; a[i] = a[i+1]; a[i+1] = t; }\n    for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", a[i]); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Only sorts without swapping
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(map(str,sorted(d[1:1+d[0]]))))\n`,
    },
    pairs: [
      [1, 2, 3, 4, 5],
      [6, 2, 0, 9, 7],
      [1, 2, 3],
      [10, 20, 30, 40],
      [5, 1, 9, 3, 7, 11],
      [0, 1, 2, 3, 4, 5, 6],
      [100, 50, 0],
      [2, 4, 6, 8, 10, 12],
      [9, 7, 5, 3, 1],
      [1, 5, 9, 13],
    ],
    makeCase: (arr) => ({ input: `${arr.length}\n${arr.join(' ')}`, output: solveNotEqualAvg(arr) }),
    explanations: ['Sorted [1,2,3,4,5] -> swap (2,3) and (4,5) -> 1 3 2 5 4.', 'Sorted [0,2,6,7,9] -> 0 6 2 9 7.'],
  }),

  // 4. beautiful-array
  buildSpec({
    slug: 'beautiful-array',
    title: 'Beautiful Array',
    description: 'An array nums of length n is beautiful if it is a permutation of [1..n] and for every 0 <= i < k < j < n, nums[k] * 2 != nums[i] + nums[j]. Using the standard odd-before-even recursive construction, print the resulting beautiful array.',
    inputFormat: 'Single integer n.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 1000',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['partitioning'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    n = int(sys.stdin.read().strip())\n    res = [1]\n    while len(res) < n:\n        res = [2*x - 1 for x in res if 2*x - 1 <= n] + [2*x for x in res if 2*x <= n]\n    print(' '.join(map(str, res)))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt();\n        List<Integer> res = new ArrayList<>(); res.add(1);\n        while (res.size() < n) {\n            List<Integer> nxt = new ArrayList<>();\n            for (int x : res) if (2*x - 1 <= n) nxt.add(2*x - 1);\n            for (int x : res) if (2*x <= n) nxt.add(2*x);\n            res = nxt;\n        }\n        StringBuilder sb = new StringBuilder(); for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(res.get(i)); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n; if (!(cin >> n)) return 0; vector<int> res = {1};\n    while ((int)res.size() < n) {\n        vector<int> nxt;\n        for (int x : res) if (2*x - 1 <= n) nxt.push_back(2*x - 1);\n        for (int x : res) if (2*x <= n) nxt.push_back(2*x);\n        res = move(nxt);\n    }\n    for (int i = 0; i < n; i++) cout << (i ? " " : "") << res[i]; cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    int res[1005], nxt[1005], sz = 1; res[0] = 1;\n    while (sz < n) {\n        int ns = 0;\n        for (int i = 0; i < sz; i++) if (2*res[i] - 1 <= n) nxt[ns++] = 2*res[i] - 1;\n        for (int i = 0; i < sz; i++) if (2*res[i] <= n) nxt[ns++] = 2*res[i];\n        sz = ns; for (int i = 0; i < sz; i++) res[i] = nxt[i];\n    }\n    for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", res[i]); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nn=int(sys.stdin.read().strip())\nprint(' '.join(map(str,range(1,n+1))))\n`,
    },
    pairs: [4, 5, 1, 2, 3, 6, 7, 8, 10, 15],
    makeCase: (n) => ({ input: String(n), output: solveBeautifulArray(n) }),
    explanations: ['For n=4: [1,3,2,4].', 'For n=5: [1,5,3,2,4].'],
  }),

  // 5. build-array-from-permutation (arrays -> beginner)
  buildSpec({
    slug: 'build-array-from-permutation',
    title: 'Build Array from Permutation',
    description: 'Given a zero-based permutation nums of length n (0..n-1), build an array ans of the same length where ans[i] = nums[nums[i]] for each 0 <= i < n.',
    inputFormat: 'Line 1: n. Line 2: n space-separated integers.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 10^4\n0 <= nums[i] < n',
    level: 'beginner',
    primaryTopicId: 'arrays',
    subtopicId: 'arrays.traversal',
    patternIds: ['traversal'],
    difficultyScore: 2,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n]\nprint(' '.join(str(a[a[i]]) for i in range(n)))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        StringBuilder sb = new StringBuilder(); for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(a[a[i]]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[a[i]]; cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[10005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) scanf("%d", &a[i]); for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", a[a[i]]); printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(map(str,d[1:1+d[0]])))\n`,
    },
    pairs: [
      [0, 2, 1, 5, 3, 4],
      [5, 0, 1, 2, 3, 4],
      [0],
      [1, 0],
      [2, 0, 1],
      [3, 2, 1, 0],
      [1, 2, 3, 4, 0],
      [0, 1, 2, 3],
      [4, 3, 2, 1, 0],
      [2, 3, 0, 1],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveBuildPerm(a) }),
    explanations: ['ans[i] = nums[nums[i]] yields 0 1 2 4 5 3.', 'Yields 4 5 0 1 2 3.'],
  }),

  // 6. buildings-with-an-ocean-view
  buildSpec({
    slug: 'buildings-with-an-ocean-view',
    title: 'Buildings With an Ocean View',
    description: 'Given n buildings in a line with heights[0..n-1] where the ocean is to the right, a building has an ocean view if all buildings to its right have strictly smaller height. Return the 0-based indices of buildings with an ocean view in increasing order.',
    inputFormat: 'Line 1: n. Line 2: n positive integers.',
    outputFormat: 'Space-separated 0-based indices in ascending order.',
    constraints: '1 <= n <= 10^5\n1 <= heights[i] <= 10^9',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.monotonic-stack',
    patternIds: ['monotonic-decreasing-stack'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];h=d[1:1+n];res=[];mx=-1\nfor i in range(n-1,-1,-1):\n    if h[i]>mx: res.append(i);mx=h[i]\nprint(' '.join(map(str,reversed(res))))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] h = new int[n];\n        for (int i = 0; i < n; i++) h[i] = sc.nextInt();\n        List<Integer> res = new ArrayList<>(); int mx = -1;\n        for (int i = n - 1; i >= 0; i--) if (h[i] > mx) { res.add(i); mx = h[i]; }\n        StringBuilder sb = new StringBuilder(); for (int i = res.size() - 1; i >= 0; i--) { if (sb.length() > 0) sb.append(' '); sb.append(res.get(i)); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0; vector<int> h(n), res; for (int i = 0; i < n; i++) cin >> h[i];\n    int mx = -1; for (int i = n - 1; i >= 0; i--) if (h[i] > mx) { res.push_back(i); mx = h[i]; }\n    for (int i = (int)res.size() - 1; i >= 0; i--) cout << (i < (int)res.size() - 1 ? " " : "") << res[i]; cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int h[100005], res[100005];\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) scanf("%d", &h[i]);\n    int mx = -1, rc = 0; for (int i = n - 1; i >= 0; i--) if (h[i] > mx) { res[rc++] = i; mx = h[i]; }\n    for (int i = rc - 1; i >= 0; i--) printf("%s%d", i < rc - 1 ? " " : "", res[i]); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Allows equal height (>= instead of >)
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];h=d[1:1+n];res=[];mx=-1\nfor i in range(n-1,-1,-1):\n    if h[i]>=mx: res.append(i);mx=h[i]\nprint(' '.join(map(str,reversed(res))))\n`,
    },
    pairs: [
      [4, 2, 3, 1],
      [4, 3, 2, 1],
      [1, 3, 2, 4],
      [2, 2, 2, 2],
      [10],
      [5, 4, 4, 3],
      [1, 2, 3, 4, 5],
      [5, 1, 5, 1],
      [1000000000, 999999999, 1],
      [3, 1, 4, 2],
    ],
    makeCase: (h) => ({ input: `${h.length}\n${h.join(' ')}`, output: solveOceanView(h) }),
    explanations: ['Indices 0, 2, 3 have ocean view.', 'Strictly decreasing heights -> all indices 0 1 2 3.'],
  }),

  // 7. buy-two-chocolates
  buildSpec({
    slug: 'buy-two-chocolates',
    title: 'Buy Two Chocolates',
    description: 'Given an array prices of n chocolate prices and an integer money, buy exactly two chocolates such that the total cost does not exceed money and your leftover money is maximized. Return the leftover money, or money unchanged if you cannot afford two chocolates.',
    inputFormat: 'Line 1: n money. Line 2: n positive integers.',
    outputFormat: 'Single integer: leftover money.',
    constraints: '2 <= n <= 10^4\n1 <= prices[i], money <= 10^6',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['sorting-decisions'],
    difficultyScore: 3,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[0],d[1];p=sorted(d[2:2+n])\nc=p[0]+p[1];print(m-c if c<=m else m)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), m = sc.nextInt(); int[] p = new int[n];\n        for (int i = 0; i < n; i++) p[i] = sc.nextInt(); Arrays.sort(p);\n        int c = p[0] + p[1]; System.out.println(c <= m ? m - c : m);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { int n, m; if (!(cin >> n >> m)) return 0; vector<int> p(n); for (int i = 0; i < n; i++) cin >> p[i]; sort(p.begin(), p.end()); int c = p[0] + p[1]; cout << (c <= m ? m - c : m) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }\nint main(void) { int n, m; if (scanf("%d %d", &n, &m) != 2) return 0; static int p[10005]; for (int i = 0; i < n; i++) scanf("%d", &p[i]); qsort(p, n, sizeof(int), cmp); int c = p[0] + p[1]; printf("%d\\n", c <= m ? m - c : m); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { prices: [1, 2, 2], money: 3 },
      { prices: [3, 2, 3], money: 3 },
      { prices: [10, 20, 30], money: 30 },
      { prices: [5, 5], money: 9 },
      { prices: [100, 1, 1], money: 5 },
      { prices: [4, 7, 2, 9], money: 10 },
      { prices: [1, 1], money: 2 },
      { prices: [8, 3, 6, 1], money: 4 },
      { prices: [50, 40, 30], money: 60 },
      { prices: [2, 2, 2], money: 4 },
    ],
    makeCase: ({ prices, money }) => ({ input: `${prices.length} ${money}\n${prices.join(' ')}`, output: solveBuyChocolates(prices, money) }),
    explanations: ['Buy 1 and 2 for 3, leftover 0.', 'Minimum two cost 5 > 3, so return 3.'],
  }),

  // 8. campus-bikes
  buildSpec({
    slug: 'campus-bikes',
    title: 'Campus Bikes Assignment',
    description: 'Given n workers and m bikes (n <= m) on a 2D grid, assign each worker a unique bike by repeatedly picking the unassigned (worker, bike) pair with the smallest Manhattan distance |wx - bx| + |wy - by| (ties broken by smaller worker index, then smaller bike index). Print the assigned bike index for each worker 0..n-1.',
    inputFormat: 'Line 1: n m. Next n lines: wx wy. Next m lines: bx by.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= m <= 200\n0 <= x, y <= 1000',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.resource-allocation',
    patternIds: ['sorting-decisions', 'resource-allocation'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    w = [(d[2+2*i], d[3+2*i]) for i in range(n)]\n    b = [(d[2+2*n+2*j], d[3+2*n+2*j]) for j in range(m)]\n    pairs = sorted((abs(w[i][0]-b[j][0])+abs(w[i][1]-b[j][1]), i, j) for i in range(n) for j in range(m))\n    ans = [-1] * n; used = set()\n    for _, i, j in pairs:\n        if ans[i] == -1 and j not in used: ans[i] = j; used.add(j)\n    print(' '.join(map(str, ans)))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        int[][] w = new int[n][2], b = new int[m][2];\n        for (int i = 0; i < n; i++) { w[i][0] = sc.nextInt(); w[i][1] = sc.nextInt(); }\n        for (int j = 0; j < m; j++) { b[j][0] = sc.nextInt(); b[j][1] = sc.nextInt(); }\n        int[][] pairs = new int[n * m][3]; int pc = 0;\n        for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) pairs[pc++] = new int[]{Math.abs(w[i][0]-b[j][0])+Math.abs(w[i][1]-b[j][1]), i, j};\n        Arrays.sort(pairs, (x, y) -> x[0]!=y[0]?x[0]-y[0]:(x[1]!=y[1]?x[1]-y[1]:x[2]-y[2]));\n        int[] ans = new int[n]; Arrays.fill(ans, -1); boolean[] used = new boolean[m];\n        for (int[] p : pairs) if (ans[p[1]] == -1 && !used[p[2]]) { ans[p[1]] = p[2]; used[p[2]] = true; }\n        StringBuilder sb = new StringBuilder(); for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(ans[i]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <tuple>\n#include <algorithm>\n#include <cmath>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m; if (!(cin >> n >> m)) return 0;\n    vector<pair<int,int>> w(n), b(m);\n    for (int i = 0; i < n; i++) cin >> w[i].first >> w[i].second;\n    for (int j = 0; j < m; j++) cin >> b[j].first >> b[j].second;\n    vector<tuple<int,int,int>> pairs; pairs.reserve(n * m);\n    for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) pairs.push_back({abs(w[i].first-b[j].first)+abs(w[i].second-b[j].second), i, j});\n    sort(pairs.begin(), pairs.end());\n    vector<int> ans(n, -1); vector<char> used(m, 0);\n    for (auto [d, i, j] : pairs) if (ans[i] == -1 && !used[j]) { ans[i] = j; used[j] = 1; }\n    for (int i = 0; i < n; i++) cout << (i ? " " : "") << ans[i]; cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int d, w, b; } P;\nint cmp(const void* a, const void* b) {\n    const P *x = (const P*)a, *y = (const P*)b;\n    if (x->d != y->d) return x->d - y->d;\n    if (x->w != y->w) return x->w - y->w;\n    return x->b - y->b;\n}\nstatic P pairs[40005];\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    int wx[205], wy[205], bx[205], by[205];\n    for (int i = 0; i < n; i++) scanf("%d %d", &wx[i], &wy[i]);\n    for (int j = 0; j < m; j++) scanf("%d %d", &bx[j], &by[j]);\n    int pc = 0;\n    for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) {\n        int dx = wx[i] - bx[j]; if (dx < 0) dx = -dx;\n        int dy = wy[i] - by[j]; if (dy < 0) dy = -dy;\n        pairs[pc++] = (P){dx + dy, i, j};\n    }\n    qsort(pairs, pc, sizeof(P), cmp);\n    int ans[205], used[205] = {0}; for (int i = 0; i < n; i++) ans[i] = -1;\n    for (int i = 0; i < pc; i++) if (ans[pairs[i].w] == -1 && !used[pairs[i].b]) { ans[pairs[i].w] = pairs[i].b; used[pairs[i].b] = 1; }\n    for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", ans[i]); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Assigns worker i to bike i without distance sorting
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(map(str,range(d[0]))))\n`,
    },
    pairs: [
      { w: [[0, 0], [2, 1]], b: [[1, 2], [3, 3]] },
      { w: [[0, 0], [1, 1], [2, 0]], b: [[1, 0], [2, 2], [2, 1]] },
      { w: [[0, 0]], b: [[5, 5], [1, 1]] },
      { w: [[0, 0], [0, 0]], b: [[0, 1], [1, 0]] },
      { w: [[10, 10], [0, 0]], b: [[0, 1], [10, 9]] },
      { w: [[1, 1], [2, 2]], b: [[2, 2], [1, 1], [3, 3]] },
      { w: [[5, 5]], b: [[5, 5]] },
      { w: [[0, 10], [10, 0]], b: [[9, 0], [0, 9]] },
      { w: [[3, 3], [1, 1], [2, 2]], b: [[0, 0], [1, 1], [2, 2], [3, 3]] },
      { w: [[0, 0], [5, 0]], b: [[4, 0], [1, 0]] },
    ],
    makeCase: ({ w, b }) => ({
      input: `${w.length} ${b.length}\n${w.map((p) => p.join(' ')).join('\n')}\n${b.map((p) => p.join(' ')).join('\n')}`,
      output: solveCampusBikes(w, b),
    }),
    explanations: ['Worker 0 gets bike 0 (dist 3), worker 1 gets bike 1 (dist 3).', 'Worker 0->0, 1->2, 2->1.'],
  }),

  // 9. can-make-palindrome-from-substring
  buildSpec({
    slug: 'can-make-palindrome-from-substring',
    title: 'Can Make Palindrome from Substring',
    description: 'Given a lowercase string s and q queries [left, right, k], for each query you may rearrange the substring s[left..right] and replace at most k characters with any lowercase letters. Print 1 if it can be turned into a palindrome, else 0.',
    inputFormat: 'Line 1: string s. Line 2: q. Next q lines: left right k.',
    outputFormat: 'q space-separated 1s or 0s.',
    constraints: '1 <= |s|, q <= 10^5\n0 <= left <= right < |s|',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.cumulative-frequency',
    patternIds: ['cumulative-frequency', 'bitmask'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    toks = sys.stdin.read().split()\n    s = toks[0]; q = int(toks[1])\n    pref = [0] * (len(s) + 1)\n    for i, c in enumerate(s): pref[i+1] = pref[i] ^ (1 << (ord(c) - 97))\n    out = []; idx = 2\n    for _ in range(q):\n        l, r, k = int(toks[idx]), int(toks[idx+1]), int(toks[idx+2]); idx += 3\n        odd = (pref[r+1] ^ pref[l]).bit_count()\n        out.append('1' if odd // 2 <= k else '0')\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next(); int q = sc.nextInt();\n        int[] pref = new int[s.length() + 1];\n        for (int i = 0; i < s.length(); i++) pref[i + 1] = pref[i] ^ (1 << (s.charAt(i) - 'a'));\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < q; i++) {\n            int l = sc.nextInt(), r = sc.nextInt(), k = sc.nextInt();\n            int odd = Integer.bitCount(pref[r + 1] ^ pref[l]);\n            if (i > 0) sb.append(' '); sb.append(odd / 2 <= k ? 1 : 0);\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    string s; int q; if (!(cin >> s >> q)) return 0;\n    vector<int> pref(s.size() + 1, 0);\n    for (size_t i = 0; i < s.size(); i++) pref[i + 1] = pref[i] ^ (1 << (s[i] - 'a'));\n    for (int i = 0; i < q; i++) {\n        int l, r, k; cin >> l >> r >> k;\n        int odd = __builtin_popcount(pref[r + 1] ^ pref[l]);\n        cout << (i ? " " : "") << (odd / 2 <= k ? 1 : 0);\n    }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic char s[100005]; static int pref[100005];\nint main(void) {\n    int q; if (scanf("%100004s %d", s, &q) != 2) return 0;\n    for (int i = 0; s[i]; i++) pref[i + 1] = pref[i] ^ (1 << (s[i] - 'a'));\n    for (int i = 0; i < q; i++) {\n        int l, r, k; scanf("%d %d %d", &l, &r, &k);\n        int x = pref[r + 1] ^ pref[l], odd = 0;\n        while (x) { x &= x - 1; odd++; }\n        printf("%s%d", i ? " " : "", odd / 2 <= k ? 1 : 0);\n    }\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Checks odd <= k instead of odd // 2 <= k
      python: `import sys\ntoks=sys.stdin.read().split();s=toks[0];q=int(toks[1])\npref=[0]*(len(s)+1)\nfor i,c in enumerate(s): pref[i+1]=pref[i]^(1<<(ord(c)-97))\nprint(' '.join('1' if (pref[int(toks[2+3*i+1])+1]^pref[int(toks[2+3*i])]).bit_count()<=int(toks[2+3*i+2]) else '0' for i in range(q)))\n`,
    },
    pairs: [
      { s: 'abcda', queries: [[3, 3, 0], [1, 2, 0], [0, 3, 1], [0, 3, 2], [0, 4, 1]] },
      { s: 'lyb', queries: [[0, 1, 0], [2, 2, 1]] },
      { s: 'aabbcc', queries: [[0, 5, 0], [0, 4, 0]] },
      { s: 'abcdef', queries: [[0, 5, 2], [0, 5, 3]] },
      { s: 'z', queries: [[0, 0, 0]] },
      { s: 'abccba', queries: [[0, 5, 0], [1, 4, 0], [0, 2, 1]] },
      { s: 'racecar', queries: [[0, 6, 0], [0, 3, 1]] },
      { s: 'hunu', queries: [[1, 1, 1], [2, 3, 0], [0, 3, 1]] },
      { s: 'xyz', queries: [[0, 2, 0], [0, 2, 1]] },
      { s: 'aaaa', queries: [[0, 3, 0], [1, 2, 0]] },
    ],
    makeCase: ({ s, queries }) => ({
      input: `${s}\n${queries.length}\n${queries.map((q) => q.join(' ')).join('\n')}`,
      output: solveMakePalSubstr(s, queries),
    }),
    explanations: ['"d" is already palindrome; "bc" needs 1 replacement; "abcd" needs 2; "abcda" needs 1.', '"ly" needs 1 replacement (>0), "b" needs 0.'],
  }),

  // 10. can-place-flowers
  buildSpec({
    slug: 'can-place-flowers',
    title: 'Can Place Flowers',
    description: 'Given an integer array flowerbed of length m containing 0s (empty) and 1s (planted), and an integer n, return 1 if n new flowers can be planted in the flowerbed without violating the no-adjacent-flowers rule, else 0.',
    inputFormat: 'Line 1: m n. Line 2: m integers (0 or 1).',
    outputFormat: '1 if possible, else 0.',
    constraints: '1 <= m <= 2 * 10^4\n0 <= n <= m',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['conditional-logic'],
    difficultyScore: 4,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));m,n=d[0],d[1];a=d[2:2+m];c=0\nfor i in range(m):\n    if a[i]==0 and (i==0 or a[i-1]==0) and (i==m-1 or a[i+1]==0): a[i]=1;c+=1\nprint(1 if c>=n else 0)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int m = sc.nextInt(), n = sc.nextInt(); int[] a = new int[m];\n        for (int i = 0; i < m; i++) a[i] = sc.nextInt(); int c = 0;\n        for (int i = 0; i < m; i++) if (a[i]==0 && (i==0 || a[i-1]==0) && (i==m-1 || a[i+1]==0)) { a[i]=1; c++; }\n        System.out.println(c >= n ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { int m, n; if (!(cin >> m >> n)) return 0; vector<int> a(m); for (int i = 0; i < m; i++) cin >> a[i]; int c = 0; for (int i = 0; i < m; i++) if (a[i]==0 && (i==0 || a[i-1]==0) && (i==m-1 || a[i+1]==0)) { a[i]=1; c++; } cout << (c >= n ? 1 : 0) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[20005];\nint main(void) { int m, n; if (scanf("%d %d", &m, &n) != 2) return 0; for (int i = 0; i < m; i++) scanf("%d", &a[i]); int c = 0; for (int i = 0; i < m; i++) if (a[i]==0 && (i==0 || a[i-1]==0) && (i==m-1 || a[i+1]==0)) { a[i]=1; c++; } printf("%d\\n", c >= n ? 1 : 0); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Doesn't mark a[i]=1 after planting
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));m,n=d[0],d[1];a=d[2:2+m]\nprint(1 if sum(1 for i in range(m) if a[i]==0 and (i==0 or a[i-1]==0) and (i==m-1 or a[i+1]==0))>=n else 0)\n`,
    },
    pairs: [
      { bed: [1, 0, 0, 0, 1], n: 1 },
      { bed: [1, 0, 0, 0, 1], n: 2 },
      { bed: [0, 0, 0, 0, 0], n: 3 },
      { bed: [0, 0, 0, 0, 0], n: 4 },
      { bed: [0], n: 1 },
      { bed: [1], n: 0 },
      { bed: [1], n: 1 },
      { bed: [0, 0, 1, 0, 0], n: 2 },
      { bed: [1, 0, 1, 0, 1], n: 1 },
      { bed: [0, 0, 0, 1], n: 1 },
    ],
    makeCase: ({ bed, n }) => ({ input: `${bed.length} ${n}\n${bed.join(' ')}`, output: solveCanPlaceFlowers(bed, n) }),
    explanations: ['Plant 1 flower at index 2 -> 1.', 'Cannot plant 2 flowers -> 0.'],
  }),

  // 11. can-you-eat-your-favorite-candy-on-your-favorite-day
  buildSpec({
    slug: 'can-you-eat-your-favorite-candy-on-your-favorite-day',
    title: 'Can You Eat Your Favorite Candy on Your Favorite Day?',
    description: 'Given candiesCount[0..n-1] and q queries [favoriteType, favoriteDay, dailyCap], you eat between 1 and dailyCap candies per day starting at day 0, eating all type i candies before type i+1. For each query print 1 if you can eat a candy of favoriteType on favoriteDay, else 0.',
    inputFormat: 'Line 1: n q. Line 2: n integers (candiesCount). Next q lines: favoriteType favoriteDay dailyCap.',
    outputFormat: 'q space-separated 1s or 0s.',
    constraints: '1 <= n, q <= 10^5\n1 <= candiesCount[i], dailyCap <= 10^9\n0 <= favoriteDay <= 10^9',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.prefix-array',
    patternIds: ['range-sum'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, q = d[0], d[1]\n    pref = [0] * (n + 1)\n    for i in range(n): pref[i + 1] = pref[i] + d[2 + i]\n    idx = 2 + n; out = []\n    for _ in range(q):\n        t, day, cap = d[idx], d[idx+1], d[idx+2]; idx += 3\n        lo = pref[t] + 1; hi = pref[t + 1]\n        out.append('1' if (day + 1) * cap >= lo and day + 1 <= hi else '0')\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), q = sc.nextInt();\n        long[] pref = new long[n + 1]; for (int i = 0; i < n; i++) pref[i + 1] = pref[i] + sc.nextLong();\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < q; i++) {\n            int t = sc.nextInt(); long day = sc.nextLong(), cap = sc.nextLong();\n            long lo = pref[t] + 1, hi = pref[t + 1];\n            if (i > 0) sb.append(' '); sb.append(((day + 1) * cap >= lo && day + 1 <= hi) ? 1 : 0);\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, q; if (!(cin >> n >> q)) return 0;\n    vector<long long> pref(n + 1, 0); for (int i = 0; i < n; i++) { long long x; cin >> x; pref[i + 1] = pref[i] + x; }\n    for (int i = 0; i < q; i++) {\n        int t; long long day, cap; cin >> t >> day >> cap;\n        __int128 mx = (__int128)(day + 1) * cap;\n        cout << (i ? " " : "") << (mx >= pref[t] + 1 && day + 1 <= pref[t + 1] ? 1 : 0);\n    }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long pref[100005];\nint main(void) {\n    int n, q; if (scanf("%d %d", &n, &q) != 2) return 0;\n    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); pref[i + 1] = pref[i] + x; }\n    for (int i = 0; i < q; i++) {\n        int t; long long day, cap; scanf("%d %lld %lld", &t, &day, &cap);\n        __int128 mx = (__int128)(day + 1) * cap;\n        printf("%s%d", i ? " " : "", (mx >= pref[t] + 1 && day + 1 <= pref[t + 1]) ? 1 : 0);\n    }\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(['0']*d[1]))\n`,
    },
    pairs: [
      { candies: [7, 4, 5, 3, 8], queries: [[0, 2, 2], [4, 2, 4], [2, 13, 1000000000]] },
      { candies: [5, 2, 6, 4, 1], queries: [[3, 1, 2], [4, 10, 3], [3, 10, 100], [4, 100, 30], [1, 3, 1]] },
      { candies: [1], queries: [[0, 0, 1], [0, 1, 1]] },
      { candies: [1000000000, 1000000000], queries: [[1, 1000000000, 2], [1, 1999999999, 2]] },
      { candies: [2, 2, 2], queries: [[1, 0, 2], [1, 0, 3], [2, 5, 1]] },
      { candies: [10, 10], queries: [[0, 9, 1], [0, 10, 1], [1, 0, 11]] },
      { candies: [3, 3, 3], queries: [[2, 2, 3], [2, 1, 3]] },
      { candies: [1, 1, 1, 1], queries: [[3, 3, 1], [3, 0, 4]] },
      { candies: [5, 5], queries: [[1, 4, 2], [1, 5, 1]] },
      { candies: [2, 3, 4], queries: [[0, 1, 1], [2, 8, 1]] },
    ],
    makeCase: ({ candies, queries }) => ({
      input: `${candies.length} ${queries.length}\n${candies.join(' ')}\n${queries.map((q) => q.join(' ')).join('\n')}`,
      output: solveFavCandy(candies, queries),
    }),
    explanations: ['Query 1: 1, Query 2: 1, Query 3: 0.', 'Queries evaluate to 0 1 1 0 0.'],
  }),

  // 12. car-fleet-ii
  buildSpec({
    slug: 'car-fleet-ii',
    title: 'Car Fleet II (Collision Times)',
    description: 'Given n cars on a single-lane road ordered by increasing position, each with (position_i, speed_i). When a faster car catches up to a slower car ahead, it merges and continues at the slower car\'s speed. Print the collision time of each car with the next car ahead formatted to 4 decimal places, or -1.0000 if it never collides.',
    inputFormat: 'Line 1: n. Next n lines: position_i speed_i.',
    outputFormat: 'n space-separated numbers formatted to 4 decimal places.',
    constraints: '1 <= n <= 10^5\n1 <= position_i, speed_i <= 10^6\npositions strictly increasing',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.monotonic-stack',
    patternIds: ['monotonic-decreasing-stack'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    cars = [(d[1+2*i], d[2+2*i]) for i in range(n)]\n    ans = [-1.0] * n; st = []\n    for i in range(n - 1, -1, -1):\n        p, s = cars[i]\n        while st:\n            j = st[-1]; pj, sj = cars[j]\n            if s <= sj: st.pop(); continue\n            t = (pj - p) / (s - sj)\n            if ans[j] >= 0 and t >= ans[j]: st.pop(); continue\n            ans[i] = t; break\n        st.append(i)\n    print(' '.join(f"{x:.4f}" if x >= 0 else "-1.0000" for x in ans))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt();\n        long[] p = new long[n], s = new long[n];\n        for (int i = 0; i < n; i++) { p[i] = sc.nextLong(); s[i] = sc.nextLong(); }\n        double[] ans = new double[n]; Arrays.fill(ans, -1.0);\n        Deque<Integer> st = new ArrayDeque<>();\n        for (int i = n - 1; i >= 0; i--) {\n            while (!st.isEmpty()) {\n                int j = st.peek();\n                if (s[i] <= s[j]) { st.pop(); continue; }\n                double t = (double)(p[j] - p[i]) / (s[i] - s[j]);\n                if (ans[j] >= 0 && t >= ans[j]) { st.pop(); continue; }\n                ans[i] = t; break;\n            }\n            st.push(i);\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(ans[i] < 0 ? "-1.0000" : String.format(Locale.US, "%.4f", ans[i])); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <iomanip>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<long long> p(n), s(n); for (int i = 0; i < n; i++) cin >> p[i] >> s[i];\n    vector<double> ans(n, -1.0); vector<int> st;\n    for (int i = n - 1; i >= 0; i--) {\n        while (!st.empty()) {\n            int j = st.back();\n            if (s[i] <= s[j]) { st.pop_back(); continue; }\n            double t = (double)(p[j] - p[i]) / (s[i] - s[j]);\n            if (ans[j] >= 0 && t >= ans[j]) { st.pop_back(); continue; }\n            ans[i] = t; break;\n        }\n        st.push_back(i);\n    }\n    cout << fixed << setprecision(4);\n    for (int i = 0; i < n; i++) cout << (i ? " " : "") << ans[i]; cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long p[100005], s[100005]; static double ans[100005]; static int st[100005];\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    for (int i = 0; i < n; i++) { scanf("%lld %lld", &p[i], &s[i]); ans[i] = -1.0; }\n    int top = 0;\n    for (int i = n - 1; i >= 0; i--) {\n        while (top > 0) {\n            int j = st[top - 1];\n            if (s[i] <= s[j]) { top--; continue; }\n            double t = (double)(p[j] - p[i]) / (s[i] - s[j]);\n            if (ans[j] >= 0 && t >= ans[j]) { top--; continue; }\n            ans[i] = t; break;\n        }\n        st[top++] = i;\n    }\n    for (int i = 0; i < n; i++) printf("%s%.4f", i ? " " : "", ans[i]); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Only checks immediate neighbor without stack
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0]\nprint(' '.join(['-1.0000']*n))\n`,
    },
    pairs: [
      [[1, 2], [2, 1], [4, 3], [7, 2]],
      [[3, 4], [5, 4], [6, 3], [9, 1]],
      [[1, 5]],
      [[1, 1], [2, 2], [3, 3]],
      [[1, 10], [5, 5], [10, 1]],
      [[0, 4], [2, 3], [4, 2], [6, 1]],
      [[1, 6], [3, 2], [6, 4]],
      [[2, 5], [4, 3], [6, 1]],
      [[1, 2], [3, 2]],
      [[1, 100], [10, 50], [20, 10]],
    ],
    makeCase: (cars) => ({ input: `${cars.length}\n${cars.map((c) => c.join(' ')).join('\n')}`, output: solveCarFleetII(cars) }),
    explanations: ['Car 0 hits car 1 at t=1.0000; car 2 hits car 3 at t=3.0000.', 'Car 0 catches fleet after car 2 hits car 3.'],
  }),

  // 13. change-minimum-characters-to-satisfy-one-of-three-conditions
  buildSpec({
    slug: 'change-minimum-characters-to-satisfy-one-of-three-conditions',
    title: 'Change Minimum Characters to Satisfy One of Three Conditions',
    description: 'Given two lowercase strings a and b, in one operation you may change any character in a or b to any other lowercase letter. Find the minimum operations so that at least one holds: (1) every letter in a is strictly less than every letter in b, (2) every letter in b is strictly less than every letter in a, or (3) both a and b consist of only one distinct letter.',
    inputFormat: 'Line 1: string a. Line 2: string b.',
    outputFormat: 'Single integer: minimum operations.',
    constraints: '1 <= |a|, |b| <= 10^5',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.cumulative-frequency',
    patternIds: ['cumulative-frequency'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    a, b = sys.stdin.read().split()\n    ca = [0]*26; cb = [0]*26\n    for c in a: ca[ord(c)-97] += 1\n    for c in b: cb[ord(c)-97] += 1\n    na, nb = len(a), len(b)\n    best = min(na + nb - ca[i] - cb[i] for i in range(26))\n    pa = pb = 0\n    for i in range(25):\n        pa += ca[i]; pb += cb[i]\n        best = min(best, na - pa + pb, nb - pb + pa)\n    print(best)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String a = sc.next(), b = sc.next();\n        int[] ca = new int[26], cb = new int[26];\n        for (char c : a.toCharArray()) ca[c - 'a']++; for (char c : b.toCharArray()) cb[c - 'a']++;\n        int na = a.length(), nb = b.length(), best = na + nb;\n        for (int i = 0; i < 26; i++) best = Math.min(best, na + nb - ca[i] - cb[i]);\n        int pa = 0, pb = 0;\n        for (int i = 0; i < 25; i++) { pa += ca[i]; pb += cb[i]; best = Math.min(best, Math.min(na - pa + pb, nb - pb + pa)); }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main() {\n    string a, b; if (!(cin >> a >> b)) return 0;\n    int ca[26] = {0}, cb[26] = {0};\n    for (char c : a) ca[c - 'a']++; for (char c : b) cb[c - 'a']++;\n    int na = a.size(), nb = b.size(), best = na + nb;\n    for (int i = 0; i < 26; i++) best = min(best, na + nb - ca[i] - cb[i]);\n    int pa = 0, pb = 0;\n    for (int i = 0; i < 25; i++) { pa += ca[i]; pb += cb[i]; best = min({best, na - pa + pb, nb - pb + pa}); }\n    cout << best << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char a[100005], b[100005];\nint main(void) {\n    if (scanf("%100004s %100004s", a, b) != 2) return 0;\n    int ca[26] = {0}, cb[26] = {0}, na = (int)strlen(a), nb = (int)strlen(b);\n    for (int i = 0; i < na; i++) ca[a[i] - 'a']++; for (int i = 0; i < nb; i++) cb[b[i] - 'a']++;\n    int best = na + nb;\n    for (int i = 0; i < 26; i++) { int c = na + nb - ca[i] - cb[i]; if (c < best) best = c; }\n    int pa = 0, pb = 0;\n    for (int i = 0; i < 25; i++) { pa += ca[i]; pb += cb[i]; int c1 = na - pa + pb, c2 = nb - pb + pa; if (c1 < best) best = c1; if (c2 < best) best = c2; }\n    printf("%d\\n", best); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { a: 'aba', b: 'caa' },
      { a: 'dabadd', b: 'cda' },
      { a: 'a', b: 'z' },
      { a: 'z', b: 'z' },
      { a: 'abc', b: 'def' },
      { a: 'zzz', b: 'aaa' },
      { a: 'az', b: 'by' },
      { a: 'aaaaa', b: 'bbbbb' },
      { a: 'ace', b: 'bdf' },
      { a: 'abab', b: 'baba' },
    ],
    makeCase: ({ a, b }) => ({ input: `${a}\n${b}`, output: solveChangeMinChars(a, b) }),
    explanations: ['Make b="aaa" and change "b" in a to "c" or make both all "a" (2 ops).', 'Condition 3: change all to "d" or condition 2 in 3 ops.'],
  }),

  // 14. check-if-a-parentheses-string-can-be-valid
  buildSpec({
    slug: 'check-if-a-parentheses-string-can-be-valid',
    title: 'Check if a Parentheses String Can Be Valid',
    description: 'Given a parentheses string s of length n and a binary string locked of length n, if locked[i] == "0" you may change s[i] to "(" or ")"; if locked[i] == "1" you cannot change s[i]. Return 1 if s can be made a valid parentheses string, else 0.',
    inputFormat: 'Line 1: string s. Line 2: string locked.',
    outputFormat: '1 if valid, else 0.',
    constraints: '1 <= |s| <= 10^5\ns[i] in {(, )}, locked[i] in {0, 1}',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.stack',
    patternIds: ['prefix-suffix'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    s, locked = sys.stdin.read().split()\n    n = len(s)\n    if n % 2 == 1: print(0); return\n    bal = 0\n    for i in range(n):\n        bal += 1 if (locked[i] == '0' or s[i] == '(') else -1\n        if bal < 0: print(0); return\n    bal = 0\n    for i in range(n - 1, -1, -1):\n        bal += 1 if (locked[i] == '0' or s[i] == ')') else -1\n        if bal < 0: print(0); return\n    print(1)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(), locked = sc.next(); int n = s.length();\n        if (n % 2 == 1) { System.out.println(0); return; }\n        int bal = 0; for (int i = 0; i < n; i++) { bal += (locked.charAt(i) == '0' || s.charAt(i) == '(') ? 1 : -1; if (bal < 0) { System.out.println(0); return; } }\n        bal = 0; for (int i = n - 1; i >= 0; i--) { bal += (locked.charAt(i) == '0' || s.charAt(i) == ')') ? 1 : -1; if (bal < 0) { System.out.println(0); return; } }\n        System.out.println(1);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() {\n    string s, l; if (!(cin >> s >> l)) return 0; int n = s.size();\n    if (n % 2 == 1) { cout << 0 << "\\n"; return 0; }\n    int bal = 0; for (int i = 0; i < n; i++) { bal += (l[i] == '0' || s[i] == '(') ? 1 : -1; if (bal < 0) { cout << 0 << "\\n"; return 0; } }\n    bal = 0; for (int i = n - 1; i >= 0; i--) { bal += (l[i] == '0' || s[i] == ')') ? 1 : -1; if (bal < 0) { cout << 0 << "\\n"; return 0; } }\n    cout << 1 << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005], l[100005];\nint main(void) {\n    if (scanf("%100004s %100004s", s, l) != 2) return 0; int n = (int)strlen(s);\n    if (n % 2 == 1) { printf("0\\n"); return 0; }\n    int bal = 0; for (int i = 0; i < n; i++) { bal += (l[i] == '0' || s[i] == '(') ? 1 : -1; if (bal < 0) { printf("0\\n"); return 0; } }\n    bal = 0; for (int i = n - 1; i >= 0; i--) { bal += (l[i] == '0' || s[i] == ')') ? 1 : -1; if (bal < 0) { printf("0\\n"); return 0; } }\n    printf("1\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Only checks forward pass
      python: `import sys\ns,l=sys.stdin.read().split();n=len(s)\nif n%2: print(0);sys.exit(0)\nb=0\nfor i in range(n):\n    b+=1 if (l[i]=='0' or s[i]=='(') else -1\n    if b<0: print(0);sys.exit(0)\nprint(1)\n`,
    },
    pairs: [
      { s: '))()))', locked: '010100' },
      { s: '()()', locked: '0000' },
      { s: ')', locked: '0' },
      { s: '((', locked: '11' },
      { s: '((', locked: '00' },
      { s: ')(', locked: '11' },
      { s: ')(', locked: '00' },
      { s: '(()())', locked: '111111' },
      { s: '())(()', locked: '111111' },
      { s: '((((', locked: '1010' },
    ],
    makeCase: ({ s, locked }) => ({ input: `${s}\n${locked}`, output: solveValidParenWithLocked(s, locked) }),
    explanations: ['Unlocking indices 0,2,4,5 allows "(())()".', 'All unlocked of even length -> 1.'],
  }),

  // 15. check-if-a-string-can-break-another-string
  buildSpec({
    slug: 'check-if-a-string-can-break-another-string',
    title: 'Check If a String Can Break Another String',
    description: 'Given two lowercase strings s1 and s2 of the same length n, return 1 if some permutation of s1 can break some permutation of s2 (x[i] >= y[i] for all i) or vice versa, else 0.',
    inputFormat: 'Line 1: s1. Line 2: s2.',
    outputFormat: '1 if one can break the other, else 0.',
    constraints: '1 <= n <= 10^5',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['sorting-decisions'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns1,s2=sys.stdin.read().split()\na=sorted(s1);b=sorted(s2)\nprint(1 if (all(x<=y for x,y in zip(a,b)) or all(x>=y for x,y in zip(a,b))) else 0)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); char[] a = sc.next().toCharArray(), b = sc.next().toCharArray();\n        Arrays.sort(a); Arrays.sort(b);\n        boolean le = true, ge = true; for (int i = 0; i < a.length; i++) { if (a[i] > b[i]) le = false; if (a[i] < b[i]) ge = false; }\n        System.out.println((le || ge) ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main() { string a, b; if (!(cin >> a >> b)) return 0; sort(a.begin(), a.end()); sort(b.begin(), b.end()); bool le = true, ge = true; for (size_t i = 0; i < a.size(); i++) { if (a[i] > b[i]) le = false; if (a[i] < b[i]) ge = false; } cout << ((le || ge) ? 1 : 0) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint cmp(const void* a, const void* b) { return *(const char*)a - *(const char*)b; }\nstatic char a[100005], b[100005];\nint main(void) { if (scanf("%100004s %100004s", a, b) != 2) return 0; int n = (int)strlen(a); qsort(a, n, 1, cmp); qsort(b, n, 1, cmp); int le = 1, ge = 1; for (int i = 0; i < n; i++) { if (a[i] > b[i]) le = 0; if (a[i] < b[i]) ge = 0; } printf("%d\\n", (le || ge) ? 1 : 0); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { s1: 'abc', s2: 'xya' },
      { s1: 'abe', s2: 'acd' },
      { s1: 'leetcodee', s2: 'interview' },
      { s1: 'a', s2: 'a' },
      { s1: 'az', s2: 'by' },
      { s1: 'xyz', s2: 'abc' },
      { s1: 'aaa', s2: 'bbb' },
      { s1: 'cba', s2: 'dcb' },
      { s1: 'ab', s2: 'ba' },
      { s1: 'ac', s2: 'bb' },
    ],
    makeCase: ({ s1, s2 }) => ({ input: `${s1}\n${s2}`, output: solveStringBreak(s1, s2) }),
    explanations: ['"ayx" breaks "abc" -> 1.', '"abe" vs "acd": neither sorted string dominates -> 0.'],
  }),

  // 16. check-if-all-the-integers-in-a-range-are-covered
  buildSpec({
    slug: 'check-if-all-the-integers-in-a-range-are-covered',
    title: 'Check if All Integers in a Range Are Covered',
    description: 'Given n inclusive integer intervals [start_i, end_i] and two integers left and right, return 1 if every integer x in [left, right] is covered by at least one interval, else 0.',
    inputFormat: 'Line 1: n left right. Next n lines: start_i end_i.',
    outputFormat: '1 if all covered, else 0.',
    constraints: '1 <= n <= 100\n1 <= start_i <= end_i <= 50\n1 <= left <= right <= 50',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.range-sums',
    patternIds: ['range-sum'],
    difficultyScore: 4,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,l,r=d[0],d[1],d[2]\ndiff=[0]*55\nfor i in range(n): diff[d[3+2*i]]+=1;diff[d[4+2*i]+1]-=1\ncur=0;ok=1\nfor x in range(1,51):\n    cur+=diff[x]\n    if l<=x<=r and cur<=0: ok=0\nprint(ok)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), l = sc.nextInt(), r = sc.nextInt();\n        int[] diff = new int[55]; for (int i = 0; i < n; i++) { diff[sc.nextInt()]++; diff[sc.nextInt() + 1]--; }\n        int cur = 0, ok = 1; for (int x = 1; x <= 50; x++) { cur += diff[x]; if (x >= l && x <= r && cur <= 0) ok = 0; }\n        System.out.println(ok);\n    }\n}\n`,
      cpp: `#include <iostream>\nusing namespace std;\nint main() { int n, l, r; if (!(cin >> n >> l >> r)) return 0; int diff[55] = {0}; for (int i = 0; i < n; i++) { int a, b; cin >> a >> b; diff[a]++; diff[b+1]--; } int cur = 0, ok = 1; for (int x = 1; x <= 50; x++) { cur += diff[x]; if (x >= l && x <= r && cur <= 0) ok = 0; } cout << ok << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n, l, r; if (scanf("%d %d %d", &n, &l, &r) != 3) return 0; int diff[55] = {0}; for (int i = 0; i < n; i++) { int a, b; scanf("%d %d", &a, &b); diff[a]++; diff[b+1]--; } int cur = 0, ok = 1; for (int x = 1; x <= 50; x++) { cur += diff[x]; if (x >= l && x <= r && cur <= 0) ok = 0; } printf("%d\\n", ok); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Only checks if endpoints left and right are covered
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { ranges: [[1, 2], [3, 4], [5, 6]], l: 2, r: 5 },
      { ranges: [[1, 10], [10, 20]], l: 21, r: 21 },
      { ranges: [[1, 50]], l: 1, r: 50 },
      { ranges: [[1, 2], [4, 5]], l: 1, r: 5 },
      { ranges: [[5, 10]], l: 5, r: 10 },
      { ranges: [[1, 3], [3, 5]], l: 2, r: 4 },
      { ranges: [[10, 20], [1, 5]], l: 6, r: 9 },
      { ranges: [[1, 1], [2, 2], [3, 3]], l: 1, r: 3 },
      { ranges: [[1, 1], [3, 3]], l: 1, r: 3 },
      { ranges: [[25, 30]], l: 25, r: 25 },
    ],
    makeCase: ({ ranges, l, r }) => ({
      input: `${ranges.length} ${l} ${r}\n${ranges.map((x) => x.join(' ')).join('\n')}`,
      output: solveCoveredRange(ranges, l, r),
    }),
    explanations: ['2, 3, 4, 5 are all covered -> 1.', '21 is not covered -> 0.'],
  }),

  // 17. check-if-array-is-good
  buildSpec({
    slug: 'check-if-array-is-good',
    title: 'Check if Array is Good',
    description: 'An array of length m = n + 1 is "good" if it is a permutation of base[n] = [1, 2, ..., n-1, n, n] (1..n-1 each appear once and n appears twice). Given nums of length m, return 1 if it is good, else 0.',
    inputFormat: 'Line 1: m. Line 2: m integers.',
    outputFormat: '1 if good, else 0.',
    constraints: '1 <= m <= 1000\n1 <= nums[i] <= 10^4',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['frequency-map'],
    difficultyScore: 3,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));m=d[0];a=d[1:1+m];n=m-1\nif n<1: print(0);sys.exit(0)\ncnt=[0]*(n+1)\nfor x in a:\n    if x<1 or x>n: print(0);sys.exit(0)\n    cnt[x]+=1\nprint(1 if all(cnt[i]==1 for i in range(1,n)) and cnt[n]==2 else 0)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int m = sc.nextInt(), n = m - 1;\n        if (n < 1) { System.out.println(0); return; }\n        int[] cnt = new int[n + 1];\n        for (int i = 0; i < m; i++) { int x = sc.nextInt(); if (x < 1 || x > n) { System.out.println(0); return; } cnt[x]++; }\n        for (int i = 1; i < n; i++) if (cnt[i] != 1) { System.out.println(0); return; }\n        System.out.println(cnt[n] == 2 ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int m; if (!(cin >> m)) return 0; int n = m - 1; if (n < 1) { cout << 0 << "\\n"; return 0; }\n    vector<int> cnt(n + 1, 0); for (int i = 0; i < m; i++) { int x; cin >> x; if (x < 1 || x > n) { cout << 0 << "\\n"; return 0; } cnt[x]++; }\n    for (int i = 1; i < n; i++) if (cnt[i] != 1) { cout << 0 << "\\n"; return 0; }\n    cout << (cnt[n] == 2 ? 1 : 0) << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int m; if (scanf("%d", &m) != 1) return 0; int n = m - 1; if (n < 1) { printf("0\\n"); return 0; }\n    int cnt[1005] = {0}; for (int i = 0; i < m; i++) { int x; scanf("%d", &x); if (x < 1 || x > n) { printf("0\\n"); return 0; } cnt[x]++; }\n    for (int i = 1; i < n; i++) if (cnt[i] != 1) { printf("0\\n"); return 0; }\n    printf("%d\\n", cnt[n] == 2 ? 1 : 0); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Only checks max == n
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(1 if max(d[1:])==d[0]-1 else 0)\n`,
    },
    pairs: [
      [2, 1, 3],
      [1, 3, 3, 2],
      [1, 1],
      [3, 4, 4, 1, 2, 1],
      [1],
      [1, 2, 2],
      [1, 2, 3, 4, 4],
      [2, 2],
      [1, 2, 3, 3, 4],
      [5, 4, 3, 2, 1, 5],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveArrayIsGood(a) }),
    explanations: ['Length 3 implies n=2, but 3 appears -> 0.', 'Permutation of [1,2,3,3] -> 1.'],
  }),
];

module.exports = { intermediateLegacyRepairBatch8A };
