// Intermediate Missing Requirements Batch 7A (9 four-language DSA problems)
// Covers Greedy (Activity Selection, Fractional Knapsack, Minimum Platforms) and Graphs (Adj List, BFS, DFS, Number of Islands, Flood Fill, Cycle Undirected).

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
  difficultyScore = 5, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  sourceType = 'master_generated',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Sort or traverse systematically and check disconnected/empty cases.', 'Verify time complexity and boundary conditions.'],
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
    sourceType,
    originReference: `batches/intermediateMissingReqBatch7A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateMissingReqBatch7A.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level: 'intermediate',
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
    tags: [primaryTopicId, 'intermediate', ...patternIds.slice(0, 2)],
  };
};

// ─── Solvers ─────────────────────────────────────────────────────────────────
const solveActivitySelection = (intervals) => {
  const s = [...intervals].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  let cnt = 0, end = -1e15;
  for (const [l, r] of s) {
    if (l >= end) { cnt++; end = r; }
  }
  return String(cnt);
};

const solveFractionalKnapsack = (W, items) => {
  const s = [...items].sort((a, b) => (b[0] / b[1]) - (a[0] / a[1]));
  let rem = W, ans = 0;
  for (const [val, wt] of s) {
    if (rem === 0) break;
    const take = Math.min(rem, wt);
    ans += (val * take) / wt;
    rem -= take;
  }
  return ans.toFixed(2);
};

const solveMinPlatforms = (arr, dep) => {
  const a = [...arr].sort((x, y) => x - y);
  const d = [...dep].sort((x, y) => x - y);
  let i = 0, j = 0, cur = 0, best = 0;
  while (i < a.length) {
    if (a[i] <= d[j]) { cur++; best = Math.max(best, cur); i++; }
    else { cur--; j++; }
  }
  return String(best);
};

const solveAdjList = (n, edges) => {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  return adj.map((nbrs, i) => {
    const uniq = [...new Set(nbrs)].sort((a, b) => a - b);
    return `${i}:${uniq.length ? ' ' + uniq.join(' ') : ''}`;
  }).join('\n');
};

const solveBFS = (n, edges, s) => {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  for (const l of adj) l.sort((a, b) => a - b);
  const vis = Array(n).fill(false);
  const q = [s]; vis[s] = true;
  const out = [];
  while (q.length) {
    const u = q.shift(); out.push(u);
    for (const v of adj[u]) if (!vis[v]) { vis[v] = true; q.push(v); }
  }
  return out.join(' ');
};

const solveDFS = (n, edges, s) => {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  for (const l of adj) l.sort((a, b) => a - b);
  const vis = Array(n).fill(false);
  const out = [];
  const dfs = (u) => {
    vis[u] = true; out.push(u);
    for (const v of adj[u]) if (!vis[v]) dfs(v);
  };
  dfs(s);
  return out.join(' ');
};

const solveIslands = (grid) => {
  const m = grid.length, n = grid[0].length;
  const g = grid.map((r) => r.split('').map(Number));
  let cnt = 0;
  const dfs = (r, c) => {
    if (r < 0 || r >= m || c < 0 || c >= n || g[r][c] !== 1) return;
    g[r][c] = 0;
    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
  };
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === 1) { cnt++; dfs(i, j); }
  return String(cnt);
};

const solveFloodFill = (grid, sr, sc, color) => {
  const m = grid.length, n = grid[0].length;
  const g = grid.map((r) => [...r]);
  const orig = g[sr][sc];
  if (orig !== color) {
    const dfs = (r, c) => {
      if (r < 0 || r >= m || c < 0 || c >= n || g[r][c] !== orig) return;
      g[r][c] = color;
      dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
    };
    dfs(sr, sc);
  }
  return g.map((r) => r.join(' ')).join('\n');
};

const solveCycleUndirected = (n, edges) => {
  const p = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  for (const [u, v] of edges) {
    const a = find(u), b = find(v);
    if (a === b) return '1';
    p[b] = a;
  }
  return '0';
};

// ─── 9 Specifications ────────────────────────────────────────────────────────
const intermediateMissingReqBatch7A = [
  // 1. Activity Selection
  buildSpec({
    slug: 'int-greedy-activity-selection',
    title: 'Activity Selection (Maximum Non-Overlapping Intervals)',
    description: 'Given n activities with start and end times [start_i, end_i], find the maximum number of non-overlapping activities a single person can perform (an activity starting at or after the previous one ends is allowed).',
    inputFormat: 'Line 1: n. Next n lines: start_i end_i.',
    outputFormat: 'Single integer: maximum number of activities.',
    constraints: '1 <= n <= 10^5\n0 <= start_i < end_i <= 10^9',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.activity-selection',
    patternIds: ['interval-selection', 'sorting-decisions'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    acts = sorted(((d[1+2*i], d[2+2*i]) for i in range(n)), key=lambda x: (x[1], x[0]))\n    cnt = 0; end = -10**18\n    for l, r in acts:\n        if l >= end: cnt += 1; end = r\n    print(cnt)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long[][] a = new long[n][2];\n        for (int i = 0; i < n; i++) { a[i][0] = sc.nextLong(); a[i][1] = sc.nextLong(); }\n        Arrays.sort(a, (x, y) -> x[1] != y[1] ? Long.compare(x[1], y[1]) : Long.compare(x[0], y[0]));\n        int cnt = 0; long end = Long.MIN_VALUE;\n        for (long[] iv : a) if (iv[0] >= end) { cnt++; end = iv[1]; }\n        System.out.println(cnt);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<pair<long long,long long>> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i].first >> a[i].second;\n    sort(a.begin(), a.end(), [](auto& x, auto& y){ return x.second != y.second ? x.second < y.second : x.first < y.first; });\n    int cnt = 0; long long end = -(1LL << 60);\n    for (auto& [l, r] : a) if (l >= end) { cnt++; end = r; }\n    cout << cnt << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { long long l, r; } Iv;\nint cmp(const void* a, const void* b) {\n    const Iv *x = (const Iv*)a, *y = (const Iv*)b;\n    if (x->r != y->r) return (x->r > y->r) - (x->r < y->r);\n    return (x->l > y->l) - (x->l < y->l);\n}\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    static Iv a[100005];\n    for (int i = 0; i < n; i++) scanf("%lld %lld", &a[i].l, &a[i].r);\n    qsort(a, n, sizeof(Iv), cmp);\n    int cnt = 0; long long end = -(1LL << 60);\n    for (int i = 0; i < n; i++) if (a[i].l >= end) { cnt++; end = a[i].r; }\n    printf("%d\\n", cnt);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Sorts by start time instead of finish time
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0]\na=sorted(((d[1+2*i],d[2+2*i]) for i in range(n)))\nc=0;end=-10**18\nfor l,r in a:\n    if l>=end: c+=1;end=r\nprint(c)\n`,
    },
    pairs: [
      [[1, 2], [3, 4], [0, 6], [5, 7], [8, 9], [5, 9]],
      [[10, 20], [12, 25], [20, 30]],
      [[1, 10], [2, 3], [4, 5], [6, 7]],
      [[1, 5]],
      [[1, 3], [2, 4], [3, 5]],
      [[1, 2], [1, 2], [1, 2]],
      [[0, 1], [1, 2], [2, 3], [3, 4]],
      [[5, 10], [1, 2], [3, 4], [0, 100]],
      [[1, 4], [2, 5], [3, 6], [4, 7]],
      [[1, 1000000000], [10, 20], [20, 30]],
    ],
    makeCase: (ivs) => ({ input: `${ivs.length}\n${ivs.map((x) => x.join(' ')).join('\n')}`, output: solveActivitySelection(ivs) }),
    explanations: ['Select [1,2], [3,4], [5,7], [8,9] -> 4.', 'Select [10,20] and [20,30] -> 2.'],
  }),

  // 2. Fractional Knapsack
  buildSpec({
    slug: 'int-greedy-fractional-knapsack',
    title: 'Fractional Knapsack',
    description: 'Given n items with value v_i and weight w_i, and a knapsack of capacity W, you may take fractions of items. Find the maximum total value in the knapsack, printed with exactly 2 decimal places.',
    inputFormat: 'Line 1: n W. Next n lines: v_i w_i.',
    outputFormat: 'Single floating-point number formatted to 2 decimal places.',
    constraints: '1 <= n <= 10^5\n0 <= W <= 10^9\n1 <= w_i <= 10^6\n0 <= v_i <= 10^6',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.resource-allocation',
    patternIds: ['resource-allocation', 'sorting-decisions'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, W = d[0], d[1]\n    items = sorted(((d[2+2*i], d[3+2*i]) for i in range(n)), key=lambda x: x[0] / x[1], reverse=True)\n    rem = W; ans = 0.0\n    for v, w in items:\n        if rem == 0: break\n        t = min(rem, w)\n        ans += (v * t) / w\n        rem -= t\n    print(f"{ans:.2f}")\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); long W = sc.nextLong();\n        long[][] a = new long[n][2];\n        for (int i = 0; i < n; i++) { a[i][0] = sc.nextLong(); a[i][1] = sc.nextLong(); }\n        Arrays.sort(a, (x, y) -> Double.compare((double)y[0]/y[1], (double)x[0]/x[1]));\n        long rem = W; double ans = 0;\n        for (long[] it : a) {\n            if (rem == 0) break;\n            long t = Math.min(rem, it[1]);\n            ans += ((double)it[0] * t) / it[1];\n            rem -= t;\n        }\n        System.out.printf(Locale.US, "%.2f%n", ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <iomanip>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; long long W; if (!(cin >> n >> W)) return 0;\n    vector<pair<long long,long long>> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i].first >> a[i].second;\n    sort(a.begin(), a.end(), [](auto& x, auto& y){ return (double)x.first * y.second > (double)y.first * x.second; });\n    long long rem = W; double ans = 0;\n    for (auto& [v, w] : a) {\n        if (rem == 0) break;\n        long long t = min(rem, w);\n        ans += (double)v * t / w;\n        rem -= t;\n    }\n    cout << fixed << setprecision(2) << ans << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { long long v, w; } Item;\nint cmp(const void* a, const void* b) {\n    const Item *x = (const Item*)a, *y = (const Item*)b;\n    double r1 = (double)x->v * y->w, r2 = (double)y->v * x->w;\n    return (r2 > r1) - (r2 < r1);\n}\nint main(void) {\n    int n; long long W; if (scanf("%d %lld", &n, &W) != 2) return 0;\n    static Item a[100005];\n    for (int i = 0; i < n; i++) scanf("%lld %lld", &a[i].v, &a[i].w);\n    qsort(a, n, sizeof(Item), cmp);\n    long long rem = W; double ans = 0;\n    for (int i = 0; i < n && rem > 0; i++) {\n        long long t = rem < a[i].w ? rem : a[i].w;\n        ans += (double)a[i].v * t / a[i].w;\n        rem -= t;\n    }\n    printf("%.2f\\n", ans);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Sorts by raw value instead of value/weight ratio
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,W=d[0],d[1]\nitems=sorted(((d[2+2*i],d[3+2*i]) for i in range(n)),reverse=True)\nrem=W;ans=0.0\nfor v,w in items:\n    t=min(rem,w);ans+=(v*t)/w;rem-=t\nprint(f"{ans:.2f}")\n`,
    },
    pairs: [
      { W: 50, items: [[60, 10], [100, 20], [120, 30]] },
      { W: 10, items: [[500, 30]] },
      { W: 0, items: [[100, 10]] },
      { W: 15, items: [[10, 5], [20, 5], [30, 5]] },
      { W: 100, items: [[10, 10], [20, 20]] },
      { W: 7, items: [[15, 3], [20, 5], [9, 2]] },
      { W: 1, items: [[10, 4], [12, 3]] },
      { W: 25, items: [[100, 20], [80, 10], [60, 15]] },
      { W: 5, items: [[0, 10], [10, 5]] },
      { W: 12, items: [[24, 4], [30, 6], [20, 5]] },
    ],
    makeCase: ({ W, items }) => ({
      input: `${items.length} ${W}\n${items.map((x) => x.join(' ')).join('\n')}`,
      output: solveFractionalKnapsack(W, items),
    }),
    explanations: ['Take 10(60) + 20(100) + 20/30 of 120(80) = 240.00.', '1/3 of 500 = 166.67.'],
  }),

  // 3. Minimum Platforms
  buildSpec({
    slug: 'int-greedy-minimum-platforms',
    title: 'Minimum Railway Platforms Required',
    description: 'Given arrival and departure times of n trains at a railway station, find the minimum number of platforms required so that no train has to wait. If a train arrives at the exact same time another departs, two platforms are needed.',
    inputFormat: 'Line 1: n. Line 2: n arrival times. Line 3: n departure times.',
    outputFormat: 'Single integer: minimum platforms required.',
    constraints: '1 <= n <= 10^5\n0 <= arr[i] <= dep[i] <= 2400',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.intervals',
    patternIds: ['interval-selection', 'sorting-decisions'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    arr = sorted(d[1:1+n])\n    dep = sorted(d[1+n:1+2*n])\n    i = j = cur = best = 0\n    while i < n:\n        if arr[i] <= dep[j]:\n            cur += 1\n            if cur > best: best = cur\n            i += 1\n        else:\n            cur -= 1; j += 1\n    print(best)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] a = new int[n], d = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        for (int i = 0; i < n; i++) d[i] = sc.nextInt();\n        Arrays.sort(a); Arrays.sort(d);\n        int i = 0, j = 0, cur = 0, best = 0;\n        while (i < n) {\n            if (a[i] <= d[j]) { cur++; best = Math.max(best, cur); i++; }\n            else { cur--; j++; }\n        }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<int> a(n), d(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    for (int i = 0; i < n; i++) cin >> d[i];\n    sort(a.begin(), a.end()); sort(d.begin(), d.end());\n    int i = 0, j = 0, cur = 0, best = 0;\n    while (i < n) {\n        if (a[i] <= d[j]) { cur++; best = max(best, cur); i++; }\n        else { cur--; j++; }\n    }\n    cout << best << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    static int a[100005], d[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (int i = 0; i < n; i++) scanf("%d", &d[i]);\n    qsort(a, n, sizeof(int), cmp); qsort(d, n, sizeof(int), cmp);\n    int i = 0, j = 0, cur = 0, best = 0;\n    while (i < n) {\n        if (a[i] <= d[j]) { cur++; if (cur > best) best = cur; i++; }\n        else { cur--; j++; }\n    }\n    printf("%d\\n", best);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      { arr: [900, 940, 950, 1100, 1500, 1800], dep: [910, 1200, 1120, 1130, 1900, 2000] },
      { arr: [900, 1100, 1235], dep: [1000, 1200, 1240] },
      { arr: [100, 200, 300], dep: [200, 300, 400] },
      { arr: [100], dep: [200] },
      { arr: [900, 900, 900], dep: [1000, 1000, 1000] },
      { arr: [900, 910, 920], dep: [905, 915, 925] },
      { arr: [1000, 935, 1100], dep: [1200, 1240, 1130] },
      { arr: [800, 815, 830, 845], dep: [900, 900, 900, 900] },
      { arr: [500, 600, 700, 550], dep: [560, 650, 750, 620] },
      { arr: [100, 150, 200, 250], dep: [140, 190, 240, 290] },
    ],
    makeCase: ({ arr, dep }) => ({ input: `${arr.length}\n${arr.join(' ')}\n${dep.join(' ')}`, output: solveMinPlatforms(arr, dep) }),
    explanations: ['At most 3 trains overlap simultaneously (11:00-11:20).', 'No trains overlap -> 1 platform.'],
  }),

  // 4. Implement Graph Using Adjacency List
  buildSpec({
    slug: 'int-graph-adj-list',
    title: 'Build Undirected Graph Adjacency List',
    description: 'Given an undirected simple graph with n vertices (0..n-1) and m edges, build its adjacency list and print each vertex 0..n-1 followed by its sorted neighbors.',
    inputFormat: 'Line 1: n m. Next m lines: u v.',
    outputFormat: 'n lines, line i: "i: v1 v2 ..." (sorted ascending) or "i:" if no neighbors.',
    constraints: '1 <= n <= 1000\n0 <= m <= 5000',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.representation',
    patternIds: ['traversal'],
    difficultyScore: 4,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    adj = [set() for _ in range(n)]\n    idx = 2\n    for _ in range(m):\n        u, v = d[idx], d[idx+1]; idx += 2\n        adj[u].add(v); adj[v].add(u)\n    for i in range(n):\n        nbrs = sorted(adj[i])\n        print(f"{i}:" + (" " + " ".join(map(str, nbrs)) if nbrs else ""))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        TreeSet<Integer>[] adj = new TreeSet[n];\n        for (int i = 0; i < n; i++) adj[i] = new TreeSet<>();\n        for (int i = 0; i < m; i++) { int u = sc.nextInt(), v = sc.nextInt(); adj[u].add(v); adj[v].add(u); }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            sb.append(i).append(':');\n            for (int v : adj[i]) sb.append(' ').append(v);\n            sb.append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <set>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m; if (!(cin >> n >> m)) return 0;\n    vector<set<int>> adj(n);\n    for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; adj[u].insert(v); adj[v].insert(u); }\n    for (int i = 0; i < n; i++) {\n        cout << i << ":";\n        for (int v : adj[i]) cout << " " << v;\n        cout << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int g[1005][1005];\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    for (int i = 0; i < m; i++) { int u, v; scanf("%d %d", &u, &v); g[u][v] = g[v][u] = 1; }\n    for (int i = 0; i < n; i++) {\n        printf("%d:", i);\n        for (int j = 0; j < n; j++) if (g[i][j]) printf(" %d", j);\n        printf("\\n");\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Treats edges as directed (only u -> v)
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[0],d[1]\nadj=[set() for _ in range(n)]\nfor i in range(m): adj[d[2+2*i]].add(d[3+2*i])\nfor i in range(n): print(f"{i}:" + (" "+" ".join(map(str,sorted(adj[i]))) if adj[i] else ""))\n`,
    },
    pairs: [
      { n: 4, edges: [[0, 1], [0, 2], [1, 2], [2, 3]] },
      { n: 3, edges: [] },
      { n: 1, edges: [] },
      { n: 5, edges: [[4, 0], [3, 1], [2, 0]] },
      { n: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 0]] },
      { n: 2, edges: [[0, 1]] },
      { n: 5, edges: [[0, 4], [0, 1], [0, 2], [0, 3]] },
      { n: 3, edges: [[0, 1], [1, 2]] },
      { n: 4, edges: [[3, 2], [1, 0]] },
      { n: 3, edges: [[0, 1], [0, 2], [1, 2]] },
    ],
    makeCase: ({ n, edges }) => ({
      input: `${n} ${edges.length}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveAdjList(n, edges),
    }),
    explanations: ['Each vertex prints its sorted undirected neighbors.', 'Isolated vertices print just "i:".'],
  }),

  // 5. Breadth-First Search
  buildSpec({
    slug: 'int-graph-bfs-traversal',
    title: 'Breadth-First Search (BFS) Traversal',
    description: 'Given an undirected graph with n vertices (0..n-1), m edges, and start vertex s, perform BFS starting at s (visiting neighbors in ascending order) and print the traversal order of reachable vertices.',
    inputFormat: 'Line 1: n m s. Next m lines: u v.',
    outputFormat: 'Space-separated vertices in BFS order.',
    constraints: '1 <= n <= 5000\n0 <= m <= 20000',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.bfs',
    patternIds: ['graph-bfs'],
    difficultyScore: 4,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m, s = d[0], d[1], d[2]\n    adj = [[] for _ in range(n)]\n    idx = 3\n    for _ in range(m):\n        u, v = d[idx], d[idx+1]; idx += 2\n        adj[u].append(v); adj[v].append(u)\n    for l in adj: l.sort()\n    vis = [False] * n; vis[s] = True\n    q = deque([s]); out = []\n    while q:\n        u = q.popleft(); out.append(str(u))\n        for v in adj[u]:\n            if not vis[v]: vis[v] = True; q.append(v)\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt(), s = sc.nextInt();\n        List<Integer>[] adj = new ArrayList[n];\n        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();\n        for (int i = 0; i < m; i++) { int u = sc.nextInt(), v = sc.nextInt(); adj[u].add(v); adj[v].add(u); }\n        for (int i = 0; i < n; i++) Collections.sort(adj[i]);\n        boolean[] vis = new boolean[n]; vis[s] = true;\n        Queue<Integer> q = new ArrayDeque<>(); q.add(s);\n        StringBuilder sb = new StringBuilder();\n        while (!q.isEmpty()) {\n            int u = q.poll(); if (sb.length() > 0) sb.append(' '); sb.append(u);\n            for (int v : adj[u]) if (!vis[v]) { vis[v] = true; q.add(v); }\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m, s; if (!(cin >> n >> m >> s)) return 0;\n    vector<vector<int>> adj(n);\n    for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; adj[u].push_back(v); adj[v].push_back(u); }\n    for (auto& l : adj) sort(l.begin(), l.end());\n    vector<char> vis(n, 0); vis[s] = 1; queue<int> q; q.push(s); bool first = true;\n    while (!q.empty()) {\n        int u = q.front(); q.pop();\n        cout << (first ? "" : " ") << u; first = false;\n        for (int v : adj[u]) if (!vis[v]) { vis[v] = 1; q.push(v); }\n    }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int g[1005][1005], q[5005], vis[5005];\nint main(void) {\n    int n, m, s; if (scanf("%d %d %d", &n, &m, &s) != 3) return 0;\n    for (int i = 0; i < m; i++) { int u, v; scanf("%d %d", &u, &v); if (u < 1005 && v < 1005) g[u][v] = g[v][u] = 1; }\n    int head = 0, tail = 0; q[tail++] = s; vis[s] = 1;\n    while (head < tail) {\n        int u = q[head++]; printf("%s%d", head > 1 ? " " : "", u);\n        for (int v = 0; v < n; v++) if (g[u][v] && !vis[v]) { vis[v] = 1; q[tail++] = v; }\n    }\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { n: 5, edges: [[0, 1], [0, 2], [1, 3], [2, 4]], src: 0 },
      { n: 4, edges: [[0, 1], [2, 3]], src: 0 },
      { n: 1, edges: [], src: 0 },
      { n: 6, edges: [[0, 3], [0, 1], [1, 2], [3, 4], [4, 5]], src: 0 },
      { n: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 0]], src: 2 },
      { n: 5, edges: [[0, 4], [4, 3], [3, 2], [2, 1]], src: 4 },
      { n: 4, edges: [], src: 3 },
      { n: 5, edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]], src: 0 },
      { n: 3, edges: [[0, 2], [1, 2]], src: 1 },
      { n: 4, edges: [[0, 1], [0, 2], [0, 3]], src: 0 },
    ],
    makeCase: ({ n, edges, src }) => ({
      input: `${n} ${edges.length} ${src}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveBFS(n, edges, src),
    }),
    explanations: ['BFS from 0 visits 0, then 1 2, then 3 4.', 'Only 0 and 1 are reachable from 0.'],
  }),

  // 6. Depth-First Search
  buildSpec({
    slug: 'int-graph-dfs-traversal',
    title: 'Depth-First Search (DFS) Traversal',
    description: 'Given an undirected graph with n vertices (0..n-1), m edges, and start vertex s, perform recursive DFS starting at s (visiting neighbors in ascending order) and print the traversal order of reachable vertices.',
    inputFormat: 'Line 1: n m s. Next m lines: u v.',
    outputFormat: 'Space-separated vertices in DFS order.',
    constraints: '1 <= n <= 5000\n0 <= m <= 20000',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.dfs',
    patternIds: ['graph-dfs'],
    difficultyScore: 4,
    referenceSolutions: {
      python: `import sys\nsys.setrecursionlimit(20000)\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m, s = d[0], d[1], d[2]\n    adj = [[] for _ in range(n)]\n    idx = 3\n    for _ in range(m):\n        u, v = d[idx], d[idx+1]; idx += 2\n        adj[u].append(v); adj[v].append(u)\n    for l in adj: l.sort()\n    vis = [False] * n; out = []\n    def dfs(u):\n        vis[u] = True; out.append(str(u))\n        for v in adj[u]:\n            if not vis[v]: dfs(v)\n    dfs(s)\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static List<Integer>[] adj; static boolean[] vis; static StringBuilder sb = new StringBuilder();\n    static void dfs(int u) {\n        vis[u] = true; if (sb.length() > 0) sb.append(' '); sb.append(u);\n        for (int v : adj[u]) if (!vis[v]) dfs(v);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt(), s = sc.nextInt();\n        adj = new ArrayList[n]; vis = new boolean[n];\n        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();\n        for (int i = 0; i < m; i++) { int u = sc.nextInt(), v = sc.nextInt(); adj[u].add(v); adj[v].add(u); }\n        for (int i = 0; i < n; i++) Collections.sort(adj[i]);\n        dfs(s); System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvoid dfs(int u, const vector<vector<int>>& adj, vector<char>& vis, bool& first) {\n    vis[u] = 1; cout << (first ? "" : " ") << u; first = false;\n    for (int v : adj[u]) if (!vis[v]) dfs(v, adj, vis, first);\n}\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m, s; if (!(cin >> n >> m >> s)) return 0;\n    vector<vector<int>> adj(n);\n    for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; adj[u].push_back(v); adj[v].push_back(u); }\n    for (auto& l : adj) sort(l.begin(), l.end());\n    vector<char> vis(n, 0); bool first = true; dfs(s, adj, vis, first); cout << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int g[1005][1005], vis[1005], n, first = 1;\nvoid dfs(int u) {\n    vis[u] = 1; printf("%s%d", first ? "" : " ", u); first = 0;\n    for (int v = 0; v < n; v++) if (g[u][v] && !vis[v]) dfs(v);\n}\nint main(void) {\n    int m, s; if (scanf("%d %d %d", &n, &m, &s) != 3) return 0;\n    for (int i = 0; i < m; i++) { int u, v; scanf("%d %d", &u, &v); g[u][v] = g[v][u] = 1; }\n    dfs(s); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { n: 5, edges: [[0, 1], [0, 2], [1, 3], [2, 4]], src: 0 },
      { n: 4, edges: [[0, 1], [2, 3]], src: 0 },
      { n: 1, edges: [], src: 0 },
      { n: 6, edges: [[0, 3], [0, 1], [1, 2], [3, 4], [4, 5]], src: 0 },
      { n: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 0]], src: 2 },
      { n: 5, edges: [[0, 4], [4, 3], [3, 2], [2, 1]], src: 4 },
      { n: 4, edges: [], src: 3 },
      { n: 5, edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]], src: 0 },
      { n: 3, edges: [[0, 2], [1, 2]], src: 1 },
      { n: 4, edges: [[0, 1], [0, 2], [0, 3]], src: 0 },
    ],
    makeCase: ({ n, edges, src }) => ({
      input: `${n} ${edges.length} ${src}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveDFS(n, edges, src),
    }),
    explanations: ['DFS from 0 visits 0 -> 1 -> 3, backtracks, then 2 -> 4.', 'Only 0 and 1 are reachable from 0.'],
  }),

  // 7. Number of Islands (Legacy equivalent)
  buildSpec({
    slug: 'number-of-islands',
    title: 'Number of Islands',
    description: 'Given an m x n 2D binary grid where "1" represents land and "0" represents water, count the number of islands (4-directionally connected components of "1"s).',
    inputFormat: 'Line 1: m n. Next m lines: binary string of length n.',
    outputFormat: 'Single integer: number of islands.',
    constraints: '1 <= m, n <= 300',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.grid-traversal',
    patternIds: ['graph-dfs', 'graph-bfs'],
    difficultyScore: 5,
    sourceType: 'master_curated',
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    m, n = map(int, lines[0].split())\n    g = [list(lines[1 + i].strip()) for i in range(m)]\n    cnt = 0\n    for i in range(m):\n        for j in range(n):\n            if g[i][j] == '1':\n                cnt += 1; g[i][j] = '0'; q = deque([(i, j)])\n                while q:\n                    r, c = q.popleft()\n                    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n                        nr, nc = r + dr, c + dc\n                        if 0 <= nr < m and 0 <= nc < n and g[nr][nc] == '1':\n                            g[nr][nc] = '0'; q.append((nr, nc))\n    print(cnt)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt(), n = sc.nextInt();\n        char[][] g = new char[m][];\n        for (int i = 0; i < m; i++) g[i] = sc.next().toCharArray();\n        int cnt = 0; int[] dr = {1,-1,0,0}, dc = {0,0,1,-1};\n        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) if (g[i][j] == '1') {\n            cnt++; g[i][j] = '0'; ArrayDeque<int[]> q = new ArrayDeque<>(); q.add(new int[]{i, j});\n            while (!q.isEmpty()) {\n                int[] cur = q.poll();\n                for (int k = 0; k < 4; k++) {\n                    int nr = cur[0] + dr[k], nc = cur[1] + dc[k];\n                    if (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] == '1') { g[nr][nc] = '0'; q.add(new int[]{nr, nc}); }\n                }\n            }\n        }\n        System.out.println(cnt);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int m, n; if (!(cin >> m >> n)) return 0;\n    vector<string> g(m); for (int i = 0; i < m; i++) cin >> g[i];\n    int cnt = 0; const int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};\n    for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) if (g[i][j] == '1') {\n        cnt++; g[i][j] = '0'; queue<pair<int,int>> q; q.push({i, j});\n        while (!q.empty()) {\n            auto [r, c] = q.front(); q.pop();\n            for (int k = 0; k < 4; k++) {\n                int nr = r + dr[k], nc = c + dc[k];\n                if (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] == '1') { g[nr][nc] = '0'; q.push({nr, nc}); }\n            }\n        }\n    }\n    cout << cnt << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic char g[305][305]; static int qr[90005], qc[90005];\nint main(void) {\n    int m, n; if (scanf("%d %d", &m, &n) != 2) return 0;\n    for (int i = 0; i < m; i++) scanf("%304s", g[i]);\n    int cnt = 0; const int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};\n    for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) if (g[i][j] == '1') {\n        cnt++; g[i][j] = '0'; int h = 0, t = 0; qr[t] = i; qc[t] = j; t++;\n        while (h < t) {\n            int r = qr[h], c = qc[h]; h++;\n            for (int k = 0; k < 4; k++) {\n                int nr = r + dr[k], nc = c + dc[k];\n                if (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] == '1') { g[nr][nc] = '0'; qr[t] = nr; qc[t] = nc; t++; }\n            }\n        }\n    }\n    printf("%d\\n", cnt); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Counts total '1' cells instead of connected components
      python: `import sys\nlines=sys.stdin.read().splitlines()\nprint(sum(r.count('1') for r in lines[1:]))\n`,
    },
    pairs: [
      ['11110', '11010', '11000', '00000'],
      ['11000', '11000', '00100', '00011'],
      ['000', '000'],
      ['1'],
      ['0'],
      ['101', '010', '101'],
      ['111', '010', '111'],
      ['1001', '0110', '1001'],
      ['1111', '1111'],
      ['10101', '01010'],
    ],
    makeCase: (grid) => ({ input: `${grid.length} ${grid[0].length}\n${grid.join('\n')}`, output: solveIslands(grid) }),
    explanations: ['All 1s are connected -> 1 island.', 'Three separate islands -> 3.'],
  }),

  // 8. Flood Fill (Legacy equivalent)
  buildSpec({
    slug: 'flood-fill',
    title: 'Flood Fill',
    description: 'Given an m x n integer grid image, starting cell (sr, sc), and newColor, replace the color of (sr, sc) and all 4-directionally connected cells of the same initial color with newColor.',
    inputFormat: 'Line 1: m n sr sc newColor. Next m lines: n integers per row.',
    outputFormat: 'm lines of n space-separated integers.',
    constraints: '1 <= m, n <= 100\n0 <= image[i][j], newColor <= 10^5',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.grid-traversal',
    patternIds: ['graph-dfs', 'graph-bfs'],
    difficultyScore: 4,
    sourceType: 'master_curated',
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    m, n, sr, sc, nc = d[0], d[1], d[2], d[3], d[4]\n    g = [d[5 + r*n : 5 + (r+1)*n] for r in range(m)]\n    orig = g[sr][sc]\n    if orig != nc:\n        g[sr][sc] = nc; q = deque([(sr, sc)])\n        while q:\n            r, c = q.popleft()\n            for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n                nr, nc2 = r + dr, c + dc\n                if 0 <= nr < m and 0 <= nc2 < n and g[nr][nc2] == orig:\n                    g[nr][nc2] = nc; q.append((nr, nc2))\n    for r in g: print(' '.join(map(str, r)))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt(), n = sc.nextInt(), sr = sc.nextInt(), scol = sc.nextInt(), nc = sc.nextInt();\n        int[][] g = new int[m][n];\n        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) g[i][j] = sc.nextInt();\n        int orig = g[sr][scol];\n        if (orig != nc) {\n            g[sr][scol] = nc; ArrayDeque<int[]> q = new ArrayDeque<>(); q.add(new int[]{sr, scol});\n            int[] dr = {1,-1,0,0}, dc = {0,0,1,-1};\n            while (!q.isEmpty()) {\n                int[] cur = q.poll();\n                for (int k = 0; k < 4; k++) {\n                    int nr = cur[0] + dr[k], ncc = cur[1] + dc[k];\n                    if (nr >= 0 && nr < m && ncc >= 0 && ncc < n && g[nr][ncc] == orig) { g[nr][ncc] = nc; q.add(new int[]{nr, ncc}); }\n                }\n            }\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < m; i++) { for (int j = 0; j < n; j++) { if (j > 0) sb.append(' '); sb.append(g[i][j]); } sb.append('\\n'); }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int m, n, sr, sc, nc; if (!(cin >> m >> n >> sr >> sc >> nc)) return 0;\n    vector<vector<int>> g(m, vector<int>(n));\n    for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) cin >> g[i][j];\n    int orig = g[sr][sc];\n    if (orig != nc) {\n        g[sr][sc] = nc; queue<pair<int,int>> q; q.push({sr, sc});\n        const int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};\n        while (!q.empty()) {\n            auto [r, c] = q.front(); q.pop();\n            for (int k = 0; k < 4; k++) {\n                int nr = r + dr[k], ncc = c + dc[k];\n                if (nr >= 0 && nr < m && ncc >= 0 && ncc < n && g[nr][ncc] == orig) { g[nr][ncc] = nc; q.push({nr, ncc}); }\n            }\n        }\n    }\n    for (int i = 0; i < m; i++) { for (int j = 0; j < n; j++) cout << (j ? " " : "") << g[i][j]; cout << "\\n"; }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int g[105][105], qr[10005], qc[10005];\nint main(void) {\n    int m, n, sr, sc, nc; if (scanf("%d %d %d %d %d", &m, &n, &sr, &sc, &nc) != 5) return 0;\n    for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) scanf("%d", &g[i][j]);\n    int orig = g[sr][sc];\n    if (orig != nc) {\n        g[sr][sc] = nc; int h = 0, t = 0; qr[t] = sr; qc[t] = sc; t++;\n        const int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};\n        while (h < t) {\n            int r = qr[h], c = qc[h]; h++;\n            for (int k = 0; k < 4; k++) {\n                int nr = r + dr[k], ncc = c + dc[k];\n                if (nr >= 0 && nr < m && ncc >= 0 && ncc < n && g[nr][ncc] == orig) { g[nr][ncc] = nc; qr[t] = nr; qc[t] = ncc; t++; }\n            }\n        }\n    }\n    for (int i = 0; i < m; i++) { for (int j = 0; j < n; j++) printf("%s%d", j ? " " : "", g[i][j]); printf("\\n"); }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));m,n=d[0],d[1]\nfor r in range(m): print(' '.join(map(str,d[5+r*n:5+(r+1)*n])))\n`,
    },
    pairs: [
      { grid: [[1, 1, 1], [1, 1, 0], [1, 0, 1]], sr: 1, sc: 1, color: 2 },
      { grid: [[0, 0, 0], [0, 0, 0]], sr: 0, sc: 0, color: 0 },
      { grid: [[5]], sr: 0, sc: 0, color: 9 },
      { grid: [[1, 2, 1], [2, 1, 2], [1, 2, 1]], sr: 1, sc: 1, color: 9 },
      { grid: [[3, 3, 3], [3, 1, 3], [3, 3, 3]], sr: 0, sc: 0, color: 7 },
      { grid: [[0, 1, 0], [1, 1, 1], [0, 1, 0]], sr: 1, sc: 1, color: 4 },
      { grid: [[2, 2], [2, 2]], sr: 1, sc: 1, color: 5 },
      { grid: [[1, 0, 1]], sr: 0, sc: 2, color: 8 },
      { grid: [[4, 4, 2], [4, 2, 2], [2, 2, 4]], sr: 2, sc: 0, color: 9 },
      { grid: [[1, 1], [0, 1]], sr: 0, sc: 0, color: 3 },
    ],
    makeCase: ({ grid, sr, sc, color }) => ({
      input: `${grid.length} ${grid[0].length} ${sr} ${sc} ${color}\n${grid.map((r) => r.join(' ')).join('\n')}`,
      output: solveFloodFill(grid, sr, sc, color),
    }),
    explanations: ['Connected 1s around (1,1) become 2.', 'newColor == initial color -> grid unchanged.'],
  }),

  // 9. Detect Cycle in an Undirected Graph
  buildSpec({
    slug: 'int-graph-cycle-undirected',
    title: 'Detect Cycle in an Undirected Graph',
    description: 'Given an undirected simple graph with n vertices (0..n-1) and m edges, return 1 if the graph contains at least one cycle, else 0.',
    inputFormat: 'Line 1: n m. Next m lines: u v.',
    outputFormat: '1 if a cycle exists, else 0.',
    constraints: '1 <= n <= 5000\n0 <= m <= 20000',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.undirected-cycles',
    patternIds: ['cycle-detection', 'graph-dfs'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    p = list(range(n))\n    def find(x):\n        while p[x] != x: p[x] = p[p[x]]; x = p[x]\n        return x\n    for i in range(m):\n        a, b = find(d[2+2*i]), find(d[3+2*i])\n        if a == b: print(1); return\n        p[b] = a\n    print(0)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int[] p;\n    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        p = new int[n]; for (int i = 0; i < n; i++) p[i] = i;\n        for (int i = 0; i < m; i++) {\n            int a = find(sc.nextInt()), b = find(sc.nextInt());\n            if (a == b) { System.out.println(1); return; }\n            p[b] = a;\n        }\n        System.out.println(0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\nint findp(vector<int>& p, int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m; if (!(cin >> n >> m)) return 0;\n    vector<int> p(n); iota(p.begin(), p.end(), 0);\n    for (int i = 0; i < m; i++) {\n        int u, v; cin >> u >> v; int a = findp(p, u), b = findp(p, v);\n        if (a == b) { cout << 1 << "\\n"; return 0; }\n        p[b] = a;\n    }\n    cout << 0 << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int p[5005];\nint findp(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    for (int i = 0; i < n; i++) p[i] = i;\n    for (int i = 0; i < m; i++) {\n        int u, v; scanf("%d %d", &u, &v); int a = findp(u), b = findp(v);\n        if (a == b) { printf("1\\n"); return 0; }\n        p[b] = a;\n    }\n    printf("0\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Checks only m >= n (fails on disconnected components where one component has a cycle and another is isolated)
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(1 if d[1]>=d[0] else 0)\n`,
    },
    pairs: [
      { n: 4, edges: [[0, 1], [1, 2], [2, 0], [2, 3]] },
      { n: 4, edges: [[0, 1], [1, 2], [2, 3]] },
      { n: 5, edges: [[0, 1], [1, 2], [2, 0]] },
      { n: 1, edges: [] },
      { n: 5, edges: [[0, 1], [2, 3], [3, 4], [4, 2]] },
      { n: 6, edges: [[0, 1], [2, 3], [4, 5]] },
      { n: 3, edges: [[0, 1], [1, 2], [0, 2]] },
      { n: 4, edges: [[0, 1], [0, 2], [0, 3]] },
      { n: 2, edges: [[0, 1]] },
      { n: 4, edges: [] },
    ],
    makeCase: ({ n, edges }) => ({
      input: `${n} ${edges.length}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveCycleUndirected(n, edges),
    }),
    explanations: ['0-1-2-0 forms a cycle -> 1.', 'Tree/path has no cycle -> 0.'],
  }),
];

module.exports = { intermediateMissingReqBatch7A };
