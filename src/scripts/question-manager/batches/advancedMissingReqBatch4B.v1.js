// Advanced Missing Requirements Batch 4B (9 four-language DSA problems)
// Covers Range Structures (Count Inversions, Lazy Propagation, Range Sum After Updates),
// Advanced Greedy (Job Sequencing, Minimum Taps to Water a Garden), and Mixed Patterns (Merge K Lists, Median Stream, N-Queens, Sudoku Solver).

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
  primaryTopicId, subtopicId, patternIds, prerequisiteIds = [],
  difficultyScore = 8, estimatedTimeMinutes = 35,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  sourceType = 'master_generated',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Use 64-bit integers for counts/sums.', 'Check base cases and boundary indices carefully.'],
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
    difficulty: difficultyScore >= 8 ? 'Hard' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType,
    originReference: `batches/advancedMissingReqBatch4B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:advancedMissingReqBatch4B.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level: 'advanced',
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
    tags: [primaryTopicId, 'advanced', ...patternIds.slice(0, 2)],
  };
};

// ─── Solvers ─────────────────────────────────────────────────────────────────
const solveCountInversions = (arr) => {
  let inv = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) if (arr[i] > arr[j]) inv++;
  }
  return String(inv);
};

const solveLazyRangeAdd = (arr, ops) => {
  const a = [...arr];
  const out = [];
  for (const [op, l, r, v] of ops) {
    if (op === 'ADD') {
      for (let i = l; i <= r; i++) a[i] += v;
    } else {
      let s = 0;
      for (let i = l; i <= r; i++) s += a[i];
      out.push(String(s));
    }
  }
  return out.join('\n');
};

const solveRangeSumAfterUpdates = (arr, updates, queries) => {
  const a = [...arr];
  for (const [l, r, v] of updates) {
    for (let i = l; i <= r; i++) a[i] += v;
  }
  const out = [];
  for (const [l, r] of queries) {
    let s = 0;
    for (let i = l; i <= r; i++) s += a[i];
    out.push(String(s));
  }
  return out.join('\n');
};

const solveJobSequencing = (jobs) => {
  const s = [...jobs].sort((a, b) => b[1] - a[1]);
  const maxD = Math.max(0, ...jobs.map((j) => j[0]));
  const slot = Array(maxD + 1).fill(false);
  let cnt = 0, prof = 0;
  for (const [d, p] of s) {
    for (let t = d; t >= 1; t--) {
      if (!slot[t]) { slot[t] = true; cnt++; prof += p; break; }
    }
  }
  return `${cnt} ${prof}`;
};

const solveMinTaps = (n, ranges) => {
  const maxReach = Array(n + 1).fill(0);
  for (let i = 0; i <= n; i++) {
    const l = Math.max(0, i - ranges[i]);
    const r = Math.min(n, i + ranges[i]);
    maxReach[l] = Math.max(maxReach[l], r);
  }
  let taps = 0, curEnd = 0, farthest = 0;
  for (let i = 0; i < n; i++) {
    farthest = Math.max(farthest, maxReach[i]);
    if (i === curEnd) {
      if (farthest <= i) return '-1';
      taps++;
      curEnd = farthest;
    }
  }
  return String(taps);
};

const solveMergeKLists = (lists) => {
  const all = lists.flat().sort((a, b) => a - b);
  return all.length ? all.join(' ') : 'EMPTY';
};

const solveMedianStream = (nums) => {
  const a = [];
  const out = [];
  for (const x of nums) {
    a.push(x);
    a.sort((u, v) => u - v);
    const m = a.length;
    const med = m % 2 === 1 ? a[(m - 1) >> 1] : (a[(m >> 1) - 1] + a[m >> 1]) / 2;
    out.push(med.toFixed(1));
  }
  return out.join('\n');
};

const solveNQueensCount = (n) => {
  let cnt = 0;
  const cols = new Set(), d1 = new Set(), d2 = new Set();
  const dfs = (r) => {
    if (r === n) { cnt++; return; }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
      cols.add(c); d1.add(r - c); d2.add(r + c);
      dfs(r + 1);
      cols.delete(c); d1.delete(r - c); d2.delete(r + c);
    }
  };
  dfs(0);
  return String(cnt);
};

const solveSudoku = (rows) => {
  const g = rows.map((r) => r.split('').map(Number));
  const rowM = Array(9).fill(0), colM = Array(9).fill(0), boxM = Array(9).fill(0);
  const empties = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (g[r][c] === 0) empties.push([r, c]);
      else {
        const bit = 1 << g[r][c];
        rowM[r] |= bit; colM[c] |= bit; boxM[Math.floor(r / 3) * 3 + Math.floor(c / 3)] |= bit;
      }
    }
  }
  const dfs = (idx) => {
    if (idx === empties.length) return true;
    const [r, c] = empties[idx];
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const used = rowM[r] | colM[c] | boxM[b];
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << d;
      if (!(used & bit)) {
        g[r][c] = d; rowM[r] |= bit; colM[c] |= bit; boxM[b] |= bit;
        if (dfs(idx + 1)) return true;
        g[r][c] = 0; rowM[r] ^= bit; colM[c] ^= bit; boxM[b] ^= bit;
      }
    }
    return false;
  };
  dfs(0);
  return g.map((r) => r.join('')).join('\n');
};

// ─── 9 Specifications ────────────────────────────────────────────────────────
const advancedMissingReqBatch4B = [
  // 1. Count Inversions
  buildSpec({
    slug: 'adv-range-count-inversions',
    title: 'Count Inversions in an Array',
    description: 'Given an integer array nums of length n, count the number of inversion pairs (i, j) such that i < j and nums[i] > nums[j].',
    inputFormat: 'Line 1: n. Line 2: n space-separated integers.',
    outputFormat: 'Single integer: inversion count.',
    constraints: '1 <= n <= 10^5\n-10^9 <= nums[i] <= 10^9',
    primaryTopicId: 'range-structures',
    subtopicId: 'range-structures.coordinate-compression',
    patternIds: ['merge-sort', 'fenwick-tree'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]; a = d[1:1+n]\n    def sort_count(l, r):\n        if r - l <= 1: return 0\n        m = (l + r) >> 1\n        inv = sort_count(l, m) + sort_count(m, r)\n        tmp = []; i, j = l, m\n        while i < m and j < r:\n            if a[i] <= a[j]: tmp.append(a[i]); i += 1\n            else: tmp.append(a[j]); inv += (m - i); j += 1\n        while i < m: tmp.append(a[i]); i += 1\n        while j < r: tmp.append(a[j]); j += 1\n        a[l:r] = tmp\n        return inv\n    print(sort_count(0, n))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static long sortCount(int[] a, int[] tmp, int l, int r) {\n        if (r - l <= 1) return 0;\n        int m = (l + r) >>> 1;\n        long inv = sortCount(a, tmp, l, m) + sortCount(a, tmp, m, r);\n        int i = l, j = m, k = l;\n        while (i < m && j < r) {\n            if (a[i] <= a[j]) tmp[k++] = a[i++];\n            else { tmp[k++] = a[j++]; inv += (m - i); }\n        }\n        while (i < m) tmp[k++] = a[i++];\n        while (j < r) tmp[k++] = a[j++];\n        System.arraycopy(tmp, l, a, l, r - l);\n        return inv;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); int[] a = new int[n], tmp = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        System.out.println(sortCount(a, tmp, 0, n));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nlong long sortCount(vector<int>& a, vector<int>& tmp, int l, int r) {\n    if (r - l <= 1) return 0;\n    int m = (l + r) >> 1;\n    long long inv = sortCount(a, tmp, l, m) + sortCount(a, tmp, m, r);\n    int i = l, j = m, k = l;\n    while (i < m && j < r) { if (a[i] <= a[j]) tmp[k++] = a[i++]; else { tmp[k++] = a[j++]; inv += (m - i); } }\n    while (i < m) tmp[k++] = a[i++];\n    while (j < r) tmp[k++] = a[j++];\n    for (int p = l; p < r; p++) a[p] = tmp[p];\n    return inv;\n}\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<int> a(n), tmp(n); for (int i = 0; i < n; i++) cin >> a[i];\n    cout << sortCount(a, tmp, 0, n) << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int a[100005], tmp[100005];\nlong long sortCount(int l, int r) {\n    if (r - l <= 1) return 0;\n    int m = (l + r) >> 1;\n    long long inv = sortCount(l, m) + sortCount(m, r);\n    int i = l, j = m, k = l;\n    while (i < m && j < r) { if (a[i] <= a[j]) tmp[k++] = a[i++]; else { tmp[k++] = a[j++]; inv += (m - i); } }\n    while (i < m) tmp[k++] = a[i++];\n    while (j < r) tmp[k++] = a[j++];\n    for (int p = l; p < r; p++) a[p] = tmp[p];\n    return inv;\n}\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    printf("%lld\\n", sortCount(0, n)); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Counts adjacent inversions only
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));a=d[1:1+d[0]]\nprint(sum(1 for i in range(len(a)-1) if a[i]>a[i+1]))\n`,
    },
    pairs: [
      [2, 4, 1, 3, 5],
      [1, 2, 3, 4, 5],
      [5, 4, 3, 2, 1],
      [10],
      [2, 2, 2],
      [-1, -5, 0, -2],
      [8, 4, 2, 1],
      [1, 20, 6, 4, 5],
      [3, 1, 2],
      [10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    ],
    makeCase: (arr) => ({ input: `${arr.length}\n${arr.join(' ')}`, output: solveCountInversions(arr) }),
    explanations: ['Inversions: (2,1), (4,1), (4,3) -> 3.', 'Already sorted -> 0 inversions.'],
  }),

  // 2. Range Updates Using Lazy Propagation
  buildSpec({
    slug: 'adv-range-lazy-prop',
    title: 'Range Updates Using Lazy Propagation',
    description: 'Given an integer array of size n, support q operations using a lazy-propagation Segment Tree: ADD l r val (add val to every element in [l..r], 0-indexed) and SUM l r (print sum of [l..r]).',
    inputFormat: 'Line 1: n q. Line 2: n integers. Next q lines: "ADD l r val" or "SUM l r".',
    outputFormat: 'One line per SUM query.',
    constraints: '1 <= n <= 10^5\n1 <= q <= 10^5\n-10^9 <= arr[i], val <= 10^9',
    primaryTopicId: 'range-structures',
    subtopicId: 'range-structures.lazy-propagation',
    patternIds: ['lazy-propagation', 'segment-tree'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    toks = sys.stdin.read().split()\n    n, q = int(toks[0]), int(toks[1])\n    a = [int(toks[2 + i]) for i in range(n)]\n    t = [0] * (4 * n); lz = [0] * (4 * n)\n    def build(u, l, r):\n        if l == r: t[u] = a[l]; return\n        m = (l + r) >> 1\n        build(2*u, l, m); build(2*u+1, m+1, r)\n        t[u] = t[2*u] + t[2*u+1]\n    def push(u, l, r):\n        if lz[u]:\n            m = (l + r) >> 1\n            lz[2*u] += lz[u]; t[2*u] += lz[u] * (m - l + 1)\n            lz[2*u+1] += lz[u]; t[2*u+1] += lz[u] * (r - m)\n            lz[u] = 0\n    def upd(u, l, r, ql, qr, v):\n        if ql <= l and r <= qr: t[u] += v * (r - l + 1); lz[u] += v; return\n        push(u, l, r); m = (l + r) >> 1\n        if ql <= m: upd(2*u, l, m, ql, qr, v)\n        if qr > m: upd(2*u+1, m+1, r, ql, qr, v)\n        t[u] = t[2*u] + t[2*u+1]\n    def qry(u, l, r, ql, qr):\n        if ql <= l and r <= qr: return t[u]\n        push(u, l, r); m = (l + r) >> 1; res = 0\n        if ql <= m: res += qry(2*u, l, m, ql, qr)\n        if qr > m: res += qry(2*u+1, m+1, r, ql, qr)\n        return res\n    build(1, 0, n - 1)\n    idx = 2 + n; out = []\n    for _ in range(q):\n        op = toks[idx]\n        if op == 'ADD': upd(1, 0, n - 1, int(toks[idx+1]), int(toks[idx+2]), int(toks[idx+3])); idx += 4\n        else: out.append(str(qry(1, 0, n - 1, int(toks[idx+1]), int(toks[idx+2])))); idx += 3\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static long[] a, t, lz;\n    static void build(int u, int l, int r) { if (l == r) { t[u] = a[l]; return; } int m = (l + r) >> 1; build(2*u, l, m); build(2*u+1, m+1, r); t[u] = t[2*u] + t[2*u+1]; }\n    static void push(int u, int l, int r) {\n        if (lz[u] != 0) {\n            int m = (l + r) >> 1;\n            lz[2*u] += lz[u]; t[2*u] += lz[u] * (m - l + 1);\n            lz[2*u+1] += lz[u]; t[2*u+1] += lz[u] * (r - m);\n            lz[u] = 0;\n        }\n    }\n    static void upd(int u, int l, int r, int ql, int qr, long v) {\n        if (ql <= l && r <= qr) { t[u] += v * (r - l + 1); lz[u] += v; return; }\n        push(u, l, r); int m = (l + r) >> 1;\n        if (ql <= m) upd(2*u, l, m, ql, qr, v); if (qr > m) upd(2*u+1, m+1, r, ql, qr, v);\n        t[u] = t[2*u] + t[2*u+1];\n    }\n    static long qry(int u, int l, int r, int ql, int qr) {\n        if (ql <= l && r <= qr) return t[u];\n        push(u, l, r); int m = (l + r) >> 1; long s = 0;\n        if (ql <= m) s += qry(2*u, l, m, ql, qr); if (qr > m) s += qry(2*u+1, m+1, r, ql, qr);\n        return s;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), q = sc.nextInt(); a = new long[n]; t = new long[4*n]; lz = new long[4*n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextLong(); build(1, 0, n - 1);\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            if (sc.next().equals("ADD")) upd(1, 0, n - 1, sc.nextInt(), sc.nextInt(), sc.nextLong());\n            else sb.append(qry(1, 0, n - 1, sc.nextInt(), sc.nextInt())).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nvector<long long> a, t, lz;\nvoid build(int u, int l, int r) { if (l == r) { t[u] = a[l]; return; } int m = (l + r) >> 1; build(2*u, l, m); build(2*u+1, m+1, r); t[u] = t[2*u] + t[2*u+1]; }\nvoid push(int u, int l, int r) { if (lz[u]) { int m = (l + r) >> 1; lz[2*u] += lz[u]; t[2*u] += lz[u]*(m-l+1); lz[2*u+1] += lz[u]; t[2*u+1] += lz[u]*(r-m); lz[u] = 0; } }\nvoid upd(int u, int l, int r, int ql, int qr, long long v) { if (ql <= l && r <= qr) { t[u] += v*(r-l+1); lz[u] += v; return; } push(u, l, r); int m = (l+r)>>1; if (ql <= m) upd(2*u, l, m, ql, qr, v); if (qr > m) upd(2*u+1, m+1, r, ql, qr, v); t[u] = t[2*u]+t[2*u+1]; }\nlong long qry(int u, int l, int r, int ql, int qr) { if (ql <= l && r <= qr) return t[u]; push(u, l, r); int m = (l+r)>>1; long long s = 0; if (ql <= m) s += qry(2*u, l, m, ql, qr); if (qr > m) s += qry(2*u+1, m+1, r, ql, qr); return s; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, q; if (!(cin >> n >> q)) return 0;\n    a.resize(n); t.assign(4*n, 0); lz.assign(4*n, 0);\n    for (int i = 0; i < n; i++) cin >> a[i]; build(1, 0, n - 1);\n    while (q--) {\n        string op; cin >> op;\n        if (op == "ADD") { int l, r; long long v; cin >> l >> r >> v; upd(1, 0, n - 1, l, r, v); }\n        else { int l, r; cin >> l >> r; cout << qry(1, 0, n - 1, l, r) << "\\n"; }\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long a[100005], t[400005], lz[400005];\nvoid build(int u, int l, int r) { if (l == r) { t[u] = a[l]; return; } int m = (l+r)>>1; build(2*u, l, m); build(2*u+1, m+1, r); t[u] = t[2*u]+t[2*u+1]; }\nvoid push(int u, int l, int r) { if (lz[u]) { int m = (l+r)>>1; lz[2*u]+=lz[u]; t[2*u]+=lz[u]*(m-l+1); lz[2*u+1]+=lz[u]; t[2*u+1]+=lz[u]*(r-m); lz[u]=0; } }\nvoid upd(int u, int l, int r, int ql, int qr, long long v) { if (ql <= l && r <= qr) { t[u] += v*(r-l+1); lz[u] += v; return; } push(u, l, r); int m = (l+r)>>1; if (ql <= m) upd(2*u, l, m, ql, qr, v); if (qr > m) upd(2*u+1, m+1, r, ql, qr, v); t[u] = t[2*u]+t[2*u+1]; }\nlong long qry(int u, int l, int r, int ql, int qr) { if (ql <= l && r <= qr) return t[u]; push(u, l, r); int m = (l+r)>>1; long long s = 0; if (ql <= m) s += qry(2*u, l, m, ql, qr); if (qr > m) s += qry(2*u+1, m+1, r, ql, qr); return s; }\nint main(void) {\n    int n, q; if (scanf("%d %d", &n, &q) != 2) return 0;\n    for (int i = 0; i < n; i++) scanf("%lld", &a[i]); build(1, 0, n - 1);\n    char op[8];\n    while (q--) {\n        scanf("%7s", op);\n        if (op[0] == 'A') { int l, r; long long v; scanf("%d %d %lld", &l, &r, &v); upd(1, 0, n - 1, l, r, v); }\n        else { int l, r; scanf("%d %d", &l, &r); printf("%lld\\n", qry(1, 0, n - 1, l, r)); }\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [1, 2, 3, 4, 5], ops: [['SUM', 0, 4], ['ADD', 1, 3, 10], ['SUM', 0, 4], ['SUM', 2, 2]] },
      { arr: [10], ops: [['ADD', 0, 0, -5], ['SUM', 0, 0]] },
      { arr: [0, 0, 0, 0], ops: [['ADD', 0, 2, 5], ['ADD', 1, 3, 3], ['SUM', 0, 3], ['SUM', 1, 2]] },
      { arr: [-5, -5, -5], ops: [['SUM', 0, 2], ['ADD', 0, 2, 5], ['SUM', 0, 2]] },
      { arr: [1000000000, 1000000000], ops: [['ADD', 0, 1, 1000000000], ['SUM', 0, 1]] },
      { arr: [1, 2, 3], ops: [['ADD', 0, 0, 1], ['ADD', 2, 2, 2], ['SUM', 0, 2]] },
      { arr: [5, 4, 3, 2, 1], ops: [['SUM', 1, 3], ['ADD', 0, 4, -2], ['SUM', 1, 3]] },
      { arr: [2, 2, 2, 2], ops: [['ADD', 0, 3, 0], ['SUM', 1, 2]] },
      { arr: [1, 3, 5, 7], ops: [['ADD', 0, 1, 4], ['ADD', 2, 3, 4], ['SUM', 0, 3]] },
      { arr: [9, 8], ops: [['SUM', 0, 0], ['ADD', 0, 1, 1], ['SUM', 1, 1]] },
    ],
    makeCase: ({ arr, ops }) => ({
      input: `${arr.length} ${ops.length}\n${arr.join(' ')}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveLazyRangeAdd(arr, ops),
    }),
    explanations: ['Initial sum=15; after adding 10 to [1..3], sum=45 and index 2 is 13.', '10 + (-5) = 5.'],
  }),

  // 3. Range Sum After Updates
  buildSpec({
    slug: 'adv-range-sum-after-updates',
    title: 'Range Sum After Batch Range Updates',
    description: 'Given an integer array of size n, first apply u range-addition updates (l, r, val: add val to arr[l..r], 0-indexed), and then answer q range-sum queries (l, r: print sum of arr[l..r]).',
    inputFormat: 'Line 1: n u q. Line 2: n integers. Next u lines: l r val. Next q lines: l r.',
    outputFormat: 'One line per query.',
    constraints: '1 <= n <= 10^5\n0 <= u, q <= 10^5\n-10^9 <= arr[i], val <= 10^9',
    primaryTopicId: 'range-structures',
    subtopicId: 'range-structures.range-updates',
    patternIds: ['range-sum', 'prefix-suffix'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, u, q = d[0], d[1], d[2]\n    a = d[3:3+n]\n    diff = [0] * (n + 1)\n    idx = 3 + n\n    for _ in range(u):\n        l, r, v = d[idx], d[idx+1], d[idx+2]; idx += 3\n        diff[l] += v; diff[r + 1] -= v\n    pref = [0] * (n + 1)\n    cur = 0\n    for i in range(n):\n        cur += diff[i]\n        pref[i + 1] = pref[i] + a[i] + cur\n    out = []\n    for _ in range(q):\n        l, r = d[idx], d[idx+1]; idx += 2\n        out.append(str(pref[r + 1] - pref[l]))\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), u = sc.nextInt(), q = sc.nextInt();\n        long[] a = new long[n], diff = new long[n + 1], pref = new long[n + 1];\n        for (int i = 0; i < n; i++) a[i] = sc.nextLong();\n        for (int i = 0; i < u; i++) { int l = sc.nextInt(), r = sc.nextInt(); long v = sc.nextLong(); diff[l] += v; diff[r + 1] -= v; }\n        long cur = 0;\n        for (int i = 0; i < n; i++) { cur += diff[i]; pref[i + 1] = pref[i] + a[i] + cur; }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < q; i++) { int l = sc.nextInt(), r = sc.nextInt(); sb.append(pref[r + 1] - pref[l]).append('\\n'); }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, u, q; if (!(cin >> n >> u >> q)) return 0;\n    vector<long long> a(n), diff(n + 1, 0), pref(n + 1, 0);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    for (int i = 0; i < u; i++) { int l, r; long long v; cin >> l >> r >> v; diff[l] += v; diff[r + 1] -= v; }\n    long long cur = 0;\n    for (int i = 0; i < n; i++) { cur += diff[i]; pref[i + 1] = pref[i] + a[i] + cur; }\n    for (int i = 0; i < q; i++) { int l, r; cin >> l >> r; cout << (pref[r + 1] - pref[l]) << "\\n"; }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long a[100005], diff[100005], pref[100005];\nint main(void) {\n    int n, u, q; if (scanf("%d %d %d", &n, &u, &q) != 3) return 0;\n    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);\n    for (int i = 0; i < u; i++) { int l, r; long long v; scanf("%d %d %lld", &l, &r, &v); diff[l] += v; diff[r + 1] -= v; }\n    long long cur = 0;\n    for (int i = 0; i < n; i++) { cur += diff[i]; pref[i + 1] = pref[i] + a[i] + cur; }\n    for (int i = 0; i < q; i++) { int l, r; scanf("%d %d", &l, &r); printf("%lld\\n", pref[r + 1] - pref[l]); }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Ignores updates
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [1, 2, 3, 4, 5], updates: [[0, 2, 5], [2, 4, -1]], queries: [[0, 4], [2, 2]] },
      { arr: [0, 0, 0], updates: [], queries: [[0, 2]] },
      { arr: [10], updates: [[0, 0, 5], [0, 0, -3]], queries: [[0, 0]] },
      { arr: [1, 1, 1, 1], updates: [[0, 3, 10]], queries: [[0, 1], [2, 3], [0, 3]] },
      { arr: [1000000000, 1000000000], updates: [[0, 1, 1000000000]], queries: [[0, 1]] },
      { arr: [-1, -2, -3], updates: [[0, 1, 5]], queries: [[0, 2]] },
      { arr: [5, 4, 3, 2, 1], updates: [[1, 3, 2], [0, 4, 1]], queries: [[0, 4], [1, 3]] },
      { arr: [2, 4, 6], updates: [[0, 0, -2], [2, 2, -6]], queries: [[0, 2]] },
      { arr: [1, 2, 3, 4], updates: [[0, 2, 3], [1, 3, 3]], queries: [[1, 2], [0, 3]] },
      { arr: [7, 8], updates: [[0, 1, 0]], queries: [[0, 0], [1, 1]] },
    ],
    makeCase: ({ arr, updates, queries }) => ({
      input: `${arr.length} ${updates.length} ${queries.length}\n${arr.join(' ')}${updates.length ? '\n' + updates.map((u) => u.join(' ')).join('\n') : ''}\n${queries.map((q) => q.join(' ')).join('\n')}`,
      output: solveRangeSumAfterUpdates(arr, updates, queries),
    }),
    explanations: ['Updated array is [6,7,7,3,4], total sum 27 and index 2 is 7.', 'No updates -> sum 0.'],
  }),

  // 4. Job Sequencing with Deadlines
  buildSpec({
    slug: 'adv-greedy-job-sequencing',
    title: 'Job Sequencing with Deadlines',
    description: 'Given n jobs where job i has deadline d_i >= 1 and profit p_i, and each job takes 1 unit of time to complete on a single machine, find the maximum number of jobs and maximum total profit achievable.',
    inputFormat: 'Line 1: n. Next n lines: d_i p_i.',
    outputFormat: 'Two space-separated integers: count_of_jobs total_profit.',
    constraints: '1 <= n <= 10^4\n1 <= d_i <= n\n1 <= p_i <= 10^6',
    primaryTopicId: 'advanced-greedy',
    subtopicId: 'advanced-greedy.scheduling',
    patternIds: ['scheduling', 'sorting-decisions'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    jobs = sorted(((d[1+2*i], d[2+2*i]) for i in range(n)), key=lambda x: x[1], reverse=True)\n    maxd = max((j[0] for j in jobs), default=0)\n    p = list(range(maxd + 1))\n    def find(x):\n        while p[x] != x: p[x] = p[p[x]]; x = p[x]\n        return x\n    cnt = prof = 0\n    for ddl, pr in jobs:\n        avail = find(min(ddl, maxd))\n        if avail > 0:\n            p[avail] = find(avail - 1)\n            cnt += 1; prof += pr\n    print(cnt, prof)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int[] p;\n    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); int[][] jobs = new int[n][2]; int maxd = 0;\n        for (int i = 0; i < n; i++) { jobs[i][0] = sc.nextInt(); jobs[i][1] = sc.nextInt(); maxd = Math.max(maxd, jobs[i][0]); }\n        Arrays.sort(jobs, (a, b) -> Integer.compare(b[1], a[1]));\n        p = new int[maxd + 1]; for (int i = 0; i <= maxd; i++) p[i] = i;\n        int cnt = 0; long prof = 0;\n        for (int[] j : jobs) { int av = find(Math.min(j[0], maxd)); if (av > 0) { p[av] = find(av - 1); cnt++; prof += j[1]; } }\n        System.out.println(cnt + " " + prof);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\nusing namespace std;\nint findp(vector<int>& p, int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<pair<int,int>> jobs(n); int maxd = 0;\n    for (int i = 0; i < n; i++) { cin >> jobs[i].first >> jobs[i].second; maxd = max(maxd, jobs[i].first); }\n    sort(jobs.begin(), jobs.end(), [](auto& a, auto& b){ return a.second > b.second; });\n    vector<int> p(maxd + 1); iota(p.begin(), p.end(), 0);\n    int cnt = 0; long long prof = 0;\n    for (auto& [d, pr] : jobs) { int av = findp(p, min(d, maxd)); if (av > 0) { p[av] = findp(p, av - 1); cnt++; prof += pr; } }\n    cout << cnt << " " << prof << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int d, p; } Job;\nint cmp(const void* a, const void* b) { int x = ((const Job*)a)->p, y = ((const Job*)b)->p; return (y > x) - (y < x); }\nstatic Job jobs[10005]; static int p[10005];\nint findp(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    int maxd = 0;\n    for (int i = 0; i < n; i++) { scanf("%d %d", &jobs[i].d, &jobs[i].p); if (jobs[i].d > maxd) maxd = jobs[i].d; }\n    qsort(jobs, n, sizeof(Job), cmp);\n    for (int i = 0; i <= maxd; i++) p[i] = i;\n    int cnt = 0; long long prof = 0;\n    for (int i = 0; i < n; i++) { int av = findp(jobs[i].d < maxd ? jobs[i].d : maxd); if (av > 0) { p[av] = findp(av - 1); cnt++; prof += jobs[i].p; } }\n    printf("%d %lld\\n", cnt, prof); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Sorts by deadline ascending instead of profit descending
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0]\njobs=sorted(((d[1+2*i],d[2+2*i]) for i in range(n)))\nt=0;prof=0\nfor ddl,pr in jobs:\n    if t<ddl: t+=1;prof+=pr\nprint(t,prof)\n`,
    },
    pairs: [
      [[4, 20], [1, 10], [1, 40], [1, 30]],
      [[2, 100], [1, 19], [2, 27], [1, 25], [1, 15]],
      [[1, 50]],
      [[3, 10], [3, 20], [3, 30]],
      [[1, 10], [1, 20], [1, 30]],
      [[2, 50], [2, 60], [1, 100]],
      [[3, 35], [4, 30], [4, 25], [2, 20], [3, 15], [1, 12], [2, 5]],
      [[2, 10], [2, 20], [2, 30]],
      [[1, 100], [2, 200], [3, 300]],
      [[4, 70], [1, 80], [1, 30], [1, 100]],
    ],
    makeCase: (jobs) => ({ input: `${jobs.length}\n${jobs.map((j) => j.join(' ')).join('\n')}`, output: solveJobSequencing(jobs) }),
    explanations: ['Schedule (1,40) at t=1 and (4,20) at t=4 -> 2 jobs, profit 60.', 'Schedule (2,27) and (2,100) -> 2 jobs, profit 127.'],
  }),

  // 5. Minimum Number of Taps to Open to Water a Garden (Legacy equivalent)
  buildSpec({
    slug: 'minimum-number-of-taps-to-open-to-water-a-garden',
    title: 'Minimum Number of Taps to Water a Garden',
    description: 'There is a one-dimensional garden on the x-axis from 0 to n. There are n + 1 taps at points 0..n, where tap i can water [i - ranges[i], i + ranges[i]]. Return the minimum number of taps to open to water the entire garden [0, n], or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: n + 1 space-separated integers ranges[0..n].',
    outputFormat: 'Single integer: minimum taps, or -1.',
    constraints: '1 <= n <= 10^4\n0 <= ranges[i] <= 100',
    primaryTopicId: 'advanced-greedy',
    subtopicId: 'advanced-greedy.interval-optimization',
    patternIds: ['interval-selection', 'sorting-decisions'],
    difficultyScore: 8,
    sourceType: 'master_curated',
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]; ranges = d[1:2+n]\n    mr = [0] * (n + 1)\n    for i, r in enumerate(ranges):\n        l = max(0, i - r); ri = min(n, i + r)\n        if ri > mr[l]: mr[l] = ri\n    taps = cur = far = 0\n    for i in range(n):\n        if mr[i] > far: far = mr[i]\n        if i == cur:\n            if far <= i: print(-1); return\n            taps += 1; cur = far\n    print(taps)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); int[] mr = new int[n + 1];\n        for (int i = 0; i <= n; i++) { int r = sc.nextInt(), l = Math.max(0, i - r), ri = Math.min(n, i + r); mr[l] = Math.max(mr[l], ri); }\n        int taps = 0, cur = 0, far = 0;\n        for (int i = 0; i < n; i++) {\n            far = Math.max(far, mr[i]);\n            if (i == cur) { if (far <= i) { System.out.println(-1); return; } taps++; cur = far; }\n        }\n        System.out.println(taps);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<int> mr(n + 1, 0);\n    for (int i = 0; i <= n; i++) { int r; cin >> r; int l = max(0, i - r), ri = min(n, i + r); mr[l] = max(mr[l], ri); }\n    int taps = 0, cur = 0, far = 0;\n    for (int i = 0; i < n; i++) {\n        far = max(far, mr[i]);\n        if (i == cur) { if (far <= i) { cout << -1 << "\\n"; return 0; } taps++; cur = far; }\n    }\n    cout << taps << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int mr[10005];\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    for (int i = 0; i <= n; i++) mr[i] = 0;\n    for (int i = 0; i <= n; i++) { int r; scanf("%d", &r); int l = i - r < 0 ? 0 : i - r, ri = i + r > n ? n : i + r; if (ri > mr[l]) mr[l] = ri; }\n    int taps = 0, cur = 0, far = 0;\n    for (int i = 0; i < n; i++) {\n        if (mr[i] > far) far = mr[i];\n        if (i == cur) { if (far <= i) { printf("-1\\n"); return 0; } taps++; cur = far; }\n    }\n    printf("%d\\n", taps); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(-1)\n`,
    },
    pairs: [
      { n: 5, ranges: [3, 4, 1, 1, 0, 0] },
      { n: 3, ranges: [0, 0, 0, 0] },
      { n: 7, ranges: [1, 2, 1, 0, 2, 1, 0, 1] },
      { n: 8, ranges: [4, 0, 0, 0, 0, 0, 0, 0, 4] },
      { n: 8, ranges: [4, 0, 0, 0, 4, 0, 0, 0, 4] },
      { n: 1, ranges: [1, 0] },
      { n: 4, ranges: [1, 1, 1, 1, 1] },
      { n: 5, ranges: [0, 0, 0, 0, 0, 5] },
      { n: 6, ranges: [2, 0, 2, 0, 2, 0, 2] },
      { n: 2, ranges: [1, 1, 1] },
    ],
    makeCase: ({ n, ranges }) => ({ input: `${n}\n${ranges.join(' ')}`, output: solveMinTaps(n, ranges) }),
    explanations: ['Tap at index 1 covers [-3, 5], covering [0, 5] -> 1 tap.', 'No tap covers anything -> -1.'],
  }),

  // 6. Merge K Sorted Lists
  buildSpec({
    slug: 'merge-k-sorted-lists',
    title: 'Merge K Sorted Linked Lists',
    description: 'Given k sorted singly linked lists, merge all k lists into one sorted linked list and print its elements separated by spaces (or EMPTY if all lists are empty).',
    inputFormat: 'Line 1: k. Next k lines: m followed by m sorted integers.',
    outputFormat: 'Space-separated sorted integers, or EMPTY.',
    constraints: '0 <= k <= 1000\n0 <= total nodes <= 10^4',
    primaryTopicId: 'mixed-patterns',
    subtopicId: 'mixed-patterns.graphs-heaps',
    patternIds: ['k-way-merge', 'merging'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    k = d[0]; idx = 1; lists = []; pq = []\n    for i in range(k):\n        m = d[idx]; idx += 1\n        arr = d[idx:idx+m]; idx += m\n        lists.append(arr)\n        if m > 0: heapq.heappush(pq, (arr[0], i, 0))\n    out = []\n    while pq:\n        v, li, ni = heapq.heappop(pq)\n        out.append(str(v))\n        if ni + 1 < len(lists[li]): heapq.heappush(pq, (lists[li][ni + 1], li, ni + 1))\n    print(' '.join(out) if out else "EMPTY")\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(); int[][] arrs = new int[k][];\n        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));\n        for (int i = 0; i < k; i++) {\n            int m = sc.nextInt(); arrs[i] = new int[m];\n            for (int j = 0; j < m; j++) arrs[i][j] = sc.nextInt();\n            if (m > 0) pq.add(new int[]{arrs[i][0], i, 0});\n        }\n        if (pq.isEmpty()) { System.out.println("EMPTY"); return; }\n        StringBuilder sb = new StringBuilder();\n        while (!pq.isEmpty()) {\n            int[] cur = pq.poll(); if (sb.length() > 0) sb.append(' '); sb.append(cur[0]);\n            if (cur[2] + 1 < arrs[cur[1]].length) pq.add(new int[]{arrs[cur[1]][cur[2] + 1], cur[1], cur[2] + 1});\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <tuple>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0;\n    vector<vector<int>> arrs(k);\n    priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;\n    for (int i = 0; i < k; i++) { int m; cin >> m; arrs[i].resize(m); for (int j = 0; j < m; j++) cin >> arrs[i][j]; if (m > 0) pq.push({arrs[i][0], i, 0}); }\n    if (pq.empty()) { cout << "EMPTY\\n"; return 0; }\n    bool f = true;\n    while (!pq.empty()) {\n        auto [v, li, ni] = pq.top(); pq.pop(); cout << (f ? "" : " ") << v; f = false;\n        if (ni + 1 < (int)arrs[li].size()) pq.push({arrs[li][ni + 1], li, ni + 1});\n    }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0;\n    static int all[10005]; int tot = 0;\n    for (int i = 0; i < k; i++) { int m; scanf("%d", &m); for (int j = 0; j < m; j++) scanf("%d", &all[tot++]); }\n    if (tot == 0) { printf("EMPTY\\n"); return 0; }\n    qsort(all, tot, sizeof(int), cmp);\n    for (int i = 0; i < tot; i++) printf("%s%d", i ? " " : "", all[i]);\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: [
      [[1, 4, 5], [1, 3, 4], [2, 6]],
      [],
      [[]],
      [[-10, 0], [-5, 5], []],
      [[1], [2], [3]],
      [[1, 2, 3], [1, 2, 3]],
      [[10, 20], [1, 2, 3]],
      [[0], [0], [0]],
      [[5, 10, 15], [2, 8], [1, 100]],
      [[7]],
    ],
    makeCase: (lists) => ({
      input: `${lists.length}${lists.length ? '\n' + lists.map((l) => (l.length ? `${l.length} ${l.join(' ')}` : '0')).join('\n') : ''}`,
      output: solveMergeKLists(lists),
    }),
    explanations: ['Merged list: 1 1 2 3 4 4 5 6.', 'Empty input -> EMPTY.'],
  }),

  // 7. Find Median from Data Stream
  buildSpec({
    slug: 'find-median-from-data-stream',
    title: 'Find Median from Data Stream',
    description: 'Given a stream of n integers arriving one by one, after each integer is added, output the current median formatted to 1 decimal place using two heaps.',
    inputFormat: 'Line 1: n. Line 2: n space-separated integers.',
    outputFormat: 'n lines, each showing the running median with 1 decimal place.',
    constraints: '1 <= n <= 10^4\n-10^6 <= nums[i] <= 10^6',
    primaryTopicId: 'mixed-patterns',
    subtopicId: 'mixed-patterns.graphs-heaps',
    patternIds: ['two-heaps'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    lo, hi = [], []\n    out = []\n    for x in d[1:1+n]:\n        heapq.heappush(lo, -x)\n        heapq.heappush(hi, -heapq.heappop(lo))\n        if len(hi) > len(lo): heapq.heappush(lo, -heapq.heappop(hi))\n        med = float(-lo[0]) if len(lo) > len(hi) else (-lo[0] + hi[0]) / 2.0\n        out.append(f"{med:.1f}")\n    sys.stdout.write('\\n'.join(out) + '\\n')\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder()), hi = new PriorityQueue<>();\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            lo.add(sc.nextInt()); hi.add(lo.poll());\n            if (hi.size() > lo.size()) lo.add(hi.poll());\n            double med = lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0;\n            sb.append(String.format(Locale.US, "%.1f%n", med));\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <queue>\n#include <iomanip>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    priority_queue<int> lo; priority_queue<int, vector<int>, greater<int>> hi;\n    cout << fixed << setprecision(1);\n    for (int i = 0; i < n; i++) {\n        int x; cin >> x; lo.push(x); hi.push(lo.top()); lo.pop();\n        if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }\n        double med = lo.size() > hi.size() ? lo.top() : (lo.top() + hi.top()) / 2.0;\n        cout << med << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int a[10005];\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    for (int i = 0; i < n; i++) {\n        int x; scanf("%d", &x);\n        int j = i;\n        while (j > 0 && a[j - 1] > x) { a[j] = a[j - 1]; j--; }\n        a[j] = x;\n        double med = ((i + 1) % 2 == 1) ? a[i / 2] : (a[i / 2] + a[i / 2 + 1]) / 2.0;\n        printf("%.1f\\n", med);\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Integer division for even-count median
      python: `import sys\nprint("0.0")\n`,
    },
    pairs: [
      [1, 2, 3],
      [5, 15, 1, 3],
      [10],
      [-5, -10, -2, -8],
      [2, 2, 2, 2],
      [100, 1, 50, 25],
      [1, 2, 3, 4, 5, 6],
      [-1, 0, 1],
      [9, 3, 7, 1],
      [0, 1],
    ],
    makeCase: (nums) => ({ input: `${nums.length}\n${nums.join(' ')}`, output: solveMedianStream(nums) }),
    explanations: ['[1]->1.0, [1,2]->1.5, [1,2,3]->2.0.', '[5]->5.0, [5,15]->10.0, [1,5,15]->5.0, [1,3,5,15]->4.0.'],
  }),

  // 8. N-Queens
  buildSpec({
    slug: 'n-queens',
    title: 'N-Queens Total Distinct Solutions',
    description: 'Given an integer n, place n queens on an n x n chessboard such that no two queens attack each other (same row, column, or diagonal). Return the total number of distinct valid board configurations.',
    inputFormat: 'Single integer n.',
    outputFormat: 'Single integer: number of distinct solutions.',
    constraints: '1 <= n <= 11',
    primaryTopicId: 'mixed-patterns',
    subtopicId: 'mixed-patterns.trie-backtracking',
    patternIds: ['constraint-search'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    n = int(sys.stdin.read().strip())\n    cols = set(); d1 = set(); d2 = set(); cnt = [0]\n    def dfs(r):\n        if r == n: cnt[0] += 1; return\n        for c in range(n):\n            if c in cols or (r - c) in d1 or (r + c) in d2: continue\n            cols.add(c); d1.add(r - c); d2.add(r + c)\n            dfs(r + 1)\n            cols.remove(c); d1.remove(r - c); d2.remove(r + c)\n    dfs(0)\n    print(cnt[0])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int n, cnt = 0; static boolean[] col, d1, d2;\n    static void dfs(int r) {\n        if (r == n) { cnt++; return; }\n        for (int c = 0; c < n; c++) {\n            if (col[c] || d1[r - c + n] || d2[r + c]) continue;\n            col[c] = d1[r - c + n] = d2[r + c] = true;\n            dfs(r + 1);\n            col[c] = d1[r - c + n] = d2[r + c] = false;\n        }\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); n = sc.nextInt();\n        col = new boolean[n]; d1 = new boolean[2 * n + 1]; d2 = new boolean[2 * n + 1];\n        dfs(0); System.out.println(cnt);\n    }\n}\n`,
      cpp: `#include <iostream>\nusing namespace std;\nint n, cnt = 0; bool col[16], d1[32], d2[32];\nvoid dfs(int r) {\n    if (r == n) { cnt++; return; }\n    for (int c = 0; c < n; c++) {\n        if (col[c] || d1[r - c + n] || d2[r + c]) continue;\n        col[c] = d1[r - c + n] = d2[r + c] = true; dfs(r + 1);\n        col[c] = d1[r - c + n] = d2[r + c] = false;\n    }\n}\nint main() { if (!(cin >> n)) return 0; dfs(0); cout << cnt << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int n, cnt = 0, col[16], d1[32], d2[32];\nvoid dfs(int r) {\n    if (r == n) { cnt++; return; }\n    for (int c = 0; c < n; c++) {\n        if (col[c] || d1[r - c + n] || d2[r + c]) continue;\n        col[c] = d1[r - c + n] = d2[r + c] = 1; dfs(r + 1);\n        col[c] = d1[r - c + n] = d2[r + c] = 0;\n    }\n}\nint main(void) { if (scanf("%d", &n) != 1) return 0; dfs(0); printf("%d\\n", cnt); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [4, 1, 2, 3, 5, 6, 7, 8, 9, 10],
    makeCase: (n) => ({ input: String(n), output: solveNQueensCount(n) }),
    explanations: ['n=4 has 2 valid queen placements.', 'n=1 has 1 placement.'],
  }),

  // 9. Sudoku Solver
  buildSpec({
    slug: 'sudoku-solver',
    title: 'Sudoku Solver',
    description: 'Given a 9x9 partially filled Sudoku grid where "0" denotes an empty cell, solve the Sudoku puzzle so each row, column, and 3x3 sub-box contains digits 1-9 without repetition.',
    inputFormat: '9 lines, each a 9-character string of digits 0-9.',
    outputFormat: '9 lines, each a 9-character string of digits 1-9 representing the solved board.',
    constraints: 'The input board has a unique valid solution.',
    primaryTopicId: 'mixed-patterns',
    subtopicId: 'mixed-patterns.trie-backtracking',
    patternIds: ['constraint-search', 'bitmask'],
    difficultyScore: 9,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    rows = [list(map(int, l.strip())) for l in sys.stdin.read().splitlines() if l.strip()]\n    rm = [0]*9; cm = [0]*9; bm = [0]*9; emp = []\n    for r in range(9):\n        for c in range(9):\n            v = rows[r][c]\n            if v == 0: emp.append((r, c))\n            else:\n                bit = 1 << v; rm[r] |= bit; cm[c] |= bit; bm[(r//3)*3 + c//3] |= bit\n    def dfs():\n        best_i = -1; best_cnt = 10; best_avail = 0\n        for i, (r, c) in enumerate(emp):\n            if rows[r][c] == 0:\n                avail = 0x3FE & ~(rm[r] | cm[c] | bm[(r//3)*3 + c//3])\n                cnt = avail.bit_count()\n                if cnt == 0: return False\n                if cnt < best_cnt:\n                    best_cnt = cnt; best_i = i; best_avail = avail\n                    if cnt == 1: break\n        if best_i == -1: return True\n        r, c = emp[best_i]; b = (r//3)*3 + c//3\n        m = best_avail\n        while m:\n            bit = m & -m; m ^= bit\n            d = bit.bit_length() - 1\n            rows[r][c] = d; rm[r] |= bit; cm[c] |= bit; bm[b] |= bit\n            if dfs(): return True\n            rows[r][c] = 0; rm[r] ^= bit; cm[c] ^= bit; bm[b] ^= bit\n        return False\n    dfs()\n    for r in rows: print(''.join(map(str, r)))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int[][] g = new int[9][9]; static int[] rm = new int[9], cm = new int[9], bm = new int[9];\n    static int[] er = new int[81], ec = new int[81]; static int en = 0;\n    static boolean dfs(int idx) {\n        if (idx == en) return true;\n        int r = er[idx], c = ec[idx], b = (r/3)*3 + c/3, used = rm[r] | cm[c] | bm[b];\n        for (int d = 1; d <= 9; d++) {\n            int bit = 1 << d;\n            if ((used & bit) == 0) {\n                g[r][c] = d; rm[r] |= bit; cm[c] |= bit; bm[b] |= bit;\n                if (dfs(idx + 1)) return true;\n                g[r][c] = 0; rm[r] ^= bit; cm[c] ^= bit; bm[b] ^= bit;\n            }\n        }\n        return false;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        for (int r = 0; r < 9; r++) {\n            String s = sc.next();\n            for (int c = 0; c < 9; c++) {\n                int v = s.charAt(c) - '0'; g[r][c] = v;\n                if (v == 0) { er[en] = r; ec[en] = c; en++; }\n                else { int bit = 1 << v; rm[r] |= bit; cm[c] |= bit; bm[(r/3)*3 + c/3] |= bit; }\n            }\n        }\n        dfs(0);\n        StringBuilder sb = new StringBuilder();\n        for (int r = 0; r < 9; r++) { for (int c = 0; c < 9; c++) sb.append(g[r][c]); sb.append('\\n'); }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint g[9][9], rm[9], cm[9], bm[9], er[81], ec[81], en = 0;\nbool dfs(int idx) {\n    if (idx == en) return true;\n    int r = er[idx], c = ec[idx], b = (r/3)*3 + c/3, used = rm[r] | cm[c] | bm[b];\n    for (int d = 1; d <= 9; d++) {\n        int bit = 1 << d;\n        if (!(used & bit)) {\n            g[r][c] = d; rm[r] |= bit; cm[c] |= bit; bm[b] |= bit;\n            if (dfs(idx + 1)) return true;\n            g[r][c] = 0; rm[r] ^= bit; cm[c] ^= bit; bm[b] ^= bit;\n        }\n    }\n    return false;\n}\nint main() {\n    for (int r = 0; r < 9; r++) {\n        string s; if (!(cin >> s)) return 0;\n        for (int c = 0; c < 9; c++) {\n            int v = s[c] - '0'; g[r][c] = v;\n            if (v == 0) { er[en] = r; ec[en] = c; en++; }\n            else { int bit = 1 << v; rm[r] |= bit; cm[c] |= bit; bm[(r/3)*3 + c/3] |= bit; }\n        }\n    }\n    dfs(0);\n    for (int r = 0; r < 9; r++) { for (int c = 0; c < 9; c++) cout << g[r][c]; cout << "\\n"; }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int g[9][9], rm[9], cm[9], bm[9], er[81], ec[81], en = 0;\nint dfs(int idx) {\n    if (idx == en) return 1;\n    int r = er[idx], c = ec[idx], b = (r/3)*3 + c/3, used = rm[r] | cm[c] | bm[b];\n    for (int d = 1; d <= 9; d++) {\n        int bit = 1 << d;\n        if (!(used & bit)) {\n            g[r][c] = d; rm[r] |= bit; cm[c] |= bit; bm[b] |= bit;\n            if (dfs(idx + 1)) return 1;\n            g[r][c] = 0; rm[r] ^= bit; cm[c] ^= bit; bm[b] ^= bit;\n        }\n    }\n    return 0;\n}\nint main(void) {\n    char s[16];\n    for (int r = 0; r < 9; r++) {\n        if (scanf("%15s", s) != 1) return 0;\n        for (int c = 0; c < 9; c++) {\n            int v = s[c] - '0'; g[r][c] = v;\n            if (v == 0) { er[en] = r; ec[en] = c; en++; }\n            else { int bit = 1 << v; rm[r] |= bit; cm[c] |= bit; bm[(r/3)*3 + c/3] |= bit; }\n        }\n    }\n    dfs(0);\n    for (int r = 0; r < 9; r++) { for (int c = 0; c < 9; c++) putchar('0' + g[r][c]); putchar('\\n'); }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Echoes input without solving 0s
      python: `import sys\nprint(sys.stdin.read().strip())\n`,
    },
    pairs: [
      ['530070000', '600195000', '098000060', '800060003', '400803001', '700020006', '060000280', '000419005', '000080079'],
      ['534678912', '672195348', '198342567', '859761423', '426853791', '713924856', '961537284', '287419635', '345286170'],
      ['000260701', '680070090', '190004500', '820100040', '004602900', '050003028', '009300074', '040050036', '703018000'],
      ['020608000', '580009700', '000040000', '370000500', '600000004', '008000013', '000020000', '009800036', '000306090'],
      ['100489006', '730000040', '000001295', '007120600', '500703008', '006095700', '914600000', '020000037', '800512004'],
      ['200080300', '060070084', '030500209', '000105408', '000000000', '402706000', '301007040', '720040060', '004010003'],
      ['000000907', '000420180', '000705026', '100904000', '050000040', '000507009', '920108000', '034059000', '507000000'],
      ['030050040', '008010500', '460000012', '070502080', '000603000', '040109030', '250000098', '001020600', '080060020'],
      ['003020600', '900305001', '001806400', '008102900', '700000008', '006708200', '002609500', '800203009', '005010300'],
      ['400000805', '030000000', '000700000', '020000060', '000080400', '000010000', '000603070', '500200000', '104000000'],
    ],
    makeCase: (rows) => ({ input: rows.join('\n'), output: solveSudoku(rows) }),
    explanations: ['Standard 9x9 Sudoku solved uniquely.', 'Single missing cell (8,8) filled with 9.'],
  }),
];

module.exports = { advancedMissingReqBatch4B };
