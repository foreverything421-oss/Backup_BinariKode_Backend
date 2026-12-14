// Advanced Missing Requirements Batch 3 (25 four-language DSA problems: 2 legacy repairs + 23 original/curated)
// Covers Dynamic Programming, Advanced Graphs, Advanced Trees & Tries, DSU, Bit Manipulation, and Advanced Greedy.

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
  difficultyScore = 7, estimatedTimeMinutes = 35,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  sourceType = 'master_generated',
  referenceSolutions, pairs, makeCase, explanations,
  extraWrongSolutions = {},
  hints = ['Define your state/invariant clearly before coding.', 'Check boundary cases and 64-bit integer overflow where applicable.'],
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
    originReference: `batches/advancedMissingReqBatch3.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:advancedMissingReqBatch3.v1.js#${slug}`,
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

// ─── Solvers for independent expected-output verification ─────────────────────
const solveTriangle = (rows) => {
  const dp = [...rows[rows.length - 1]];
  for (let r = rows.length - 2; r >= 0; r--) {
    for (let c = 0; c <= r; c++) dp[c] = rows[r][c] + Math.min(dp[c], dp[c + 1]);
  }
  return String(dp[0]);
};

const solveKnapsack01 = (W, wt, val) => {
  const dp = Array(W + 1).fill(0);
  for (let i = 0; i < wt.length; i++) {
    for (let w = W; w >= wt[i]; w--) dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);
  }
  return String(dp[W]);
};

const solveKnapsackUnbounded = (W, wt, val) => {
  const dp = Array(W + 1).fill(0);
  for (let i = 0; i < wt.length; i++) {
    for (let w = wt[i]; w <= W; w++) dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);
  }
  return String(dp[W]);
};

const solveWordBreak = (s, dict) => {
  const set = new Set(dict);
  const dp = Array(s.length + 1).fill(false);
  dp[0] = true;
  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && set.has(s.slice(j, i))) { dp[i] = true; break; }
    }
  }
  return dp[s.length] ? '1' : '0';
};

const solveDecodeWays = (s) => {
  if (!s.length || s[0] === '0') return '0';
  let prev2 = 1, prev1 = 1;
  for (let i = 1; i < s.length; i++) {
    let cur = 0;
    if (s[i] !== '0') cur += prev1;
    const two = Number(s.slice(i - 1, i + 1));
    if (two >= 10 && two <= 26) cur += prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return String(prev1);
};

const solveMCM = (arr) => {
  const n = arr.length - 1;
  const dp = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
  for (let len = 2; len <= n; len++) {
    for (let i = 1; i <= n - len + 1; i++) {
      const j = i + len - 1;
      dp[i][j] = Infinity;
      for (let k = i; k < j; k++) {
        dp[i][j] = Math.min(dp[i][j], dp[i][k] + dp[k + 1][j] + arr[i - 1] * arr[k] * arr[j]);
      }
    }
  }
  return String(n <= 1 ? 0 : dp[1][n]);
};

const solveShortestBinaryMatrix = (grid) => {
  const n = grid.length;
  if (grid[0][0] === 1 || grid[n - 1][n - 1] === 1) return '-1';
  if (n === 1) return '1';
  const vis = Array.from({ length: n }, () => Array(n).fill(false));
  const q = [[0, 0, 1]];
  vis[0][0] = true;
  let head = 0;
  const dirs = [-1, 0, 1];
  while (head < q.length) {
    const [r, c, d] = q[head++];
    for (const dr of dirs) {
      for (const dc of dirs) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc] && grid[nr][nc] === 0) {
          if (nr === n - 1 && nc === n - 1) return String(d + 1);
          vis[nr][nc] = true;
          q.push([nr, nc, d + 1]);
        }
      }
    }
  }
  return '-1';
};

const solveDijkstra = (n, edges, src) => {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dist = Array(n).fill(1e15);
  dist[src] = 0;
  const used = Array(n).fill(false);
  for (let it = 0; it < n; it++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!used[i] && (u === -1 || dist[i] < dist[u])) u = i;
    if (u === -1 || dist[u] >= 1e14) break;
    used[u] = true;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist.map((d) => (d >= 1e14 ? -1 : d)).join(' ');
};

const solveBellmanFord = (n, edges, src) => {
  const INF = 1e15;
  const dist = Array(n).fill(INF);
  dist[src] = 0;
  for (let i = 0; i < n - 1; i++) {
    for (const [u, v, w] of edges) {
      if (dist[u] < INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  for (const [u, v, w] of edges) {
    if (dist[u] < INF && dist[u] + w < dist[v]) return 'NEGATIVE_CYCLE';
  }
  return dist.map((d) => (d >= INF ? 'INF' : String(d))).join(' ');
};

const solveFloydWarshall = (n, edges) => {
  const INF = 1e15;
  const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)));
  for (const [u, v, w] of edges) d[u][v] = Math.min(d[u][v], w);
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
      }
    }
  }
  return d.map((row) => row.map((x) => (x >= INF ? -1 : x)).join(' ')).join('\n');
};

const solveKosaraju = (n, edges) => {
  const adj = Array.from({ length: n }, () => []);
  const radj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); radj[v].push(u); }
  const vis = Array(n).fill(false);
  const order = [];
  const dfs1 = (u) => {
    vis[u] = true;
    for (const v of adj[u]) if (!vis[v]) dfs1(v);
    order.push(u);
  };
  for (let i = 0; i < n; i++) if (!vis[i]) dfs1(i);
  vis.fill(false);
  let scc = 0;
  const dfs2 = (u) => {
    vis[u] = true;
    for (const v of radj[u]) if (!vis[v]) dfs2(v);
  };
  for (let i = order.length - 1; i >= 0; i--) {
    if (!vis[order[i]]) { scc++; dfs2(order[i]); }
  }
  return String(scc);
};

const solveAlien = (words) => {
  const present = Array(26).fill(false);
  for (const w of words) for (const ch of w) present[ch.charCodeAt(0) - 97] = true;
  const adj = Array.from({ length: 26 }, () => new Set());
  const indeg = Array(26).fill(0);
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i], b = words[i + 1];
    const len = Math.min(a.length, b.length);
    let diff = false;
    for (let j = 0; j < len; j++) {
      if (a[j] !== b[j]) {
        const u = a.charCodeAt(j) - 97, v = b.charCodeAt(j) - 97;
        if (!adj[u].has(v)) { adj[u].add(v); indeg[v]++; }
        diff = true;
        break;
      }
    }
    if (!diff && a.length > b.length) return 'INVALID';
  }
  const avail = [];
  let total = 0;
  for (let i = 0; i < 26; i++) if (present[i]) { total++; if (indeg[i] === 0) avail.push(i); }
  const res = [];
  while (avail.length) {
    avail.sort((x, y) => x - y);
    const u = avail.shift();
    res.push(String.fromCharCode(97 + u));
    for (const v of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) avail.push(v);
    }
  }
  return res.length === total ? res.join('') : 'INVALID';
};

const solveBuildTreePostorder = (pre, ino) => {
  const idxMap = new Map(ino.map((v, i) => [v, i]));
  let p = 0;
  const out = [];
  const build = (l, r) => {
    if (l > r) return;
    const root = pre[p++];
    const m = idxMap.get(root);
    build(l, m - 1);
    build(m + 1, r);
    out.push(root);
  };
  build(0, ino.length - 1);
  return out.join(' ');
};

const solveTreeMaxPathSum = (arr) => {
  const buildNode = (i) => {
    if (i >= arr.length || arr[i] === null) return null;
    return { v: arr[i], l: buildNode(2 * i + 1), r: buildNode(2 * i + 2) };
  };
  // Level-order with queue to match standard tree input
  if (!arr.length || arr[0] === null) return '0';
  const root = { v: arr[0], l: null, r: null };
  const q = [root];
  let idx = 1;
  while (q.length && idx < arr.length) {
    const cur = q.shift();
    if (idx < arr.length && arr[idx] !== null) { cur.l = { v: arr[idx], l: null, r: null }; q.push(cur.l); }
    idx++;
    if (idx < arr.length && arr[idx] !== null) { cur.r = { v: arr[idx], l: null, r: null }; q.push(cur.r); }
    idx++;
  }
  let best = -1e15;
  const dfs = (u) => {
    if (!u) return 0;
    const l = Math.max(0, dfs(u.l));
    const r = Math.max(0, dfs(u.r));
    best = Math.max(best, u.v + l + r);
    return u.v + Math.max(l, r);
  };
  dfs(root);
  return String(best);
};

const solveFlattenTree = (arr) => {
  if (!arr.length || arr[0] === null) return 'EMPTY';
  const root = { v: arr[0], l: null, r: null };
  const q = [root];
  let idx = 1;
  while (q.length && idx < arr.length) {
    const cur = q.shift();
    if (idx < arr.length && arr[idx] !== null) { cur.l = { v: arr[idx], l: null, r: null }; q.push(cur.l); }
    idx++;
    if (idx < arr.length && arr[idx] !== null) { cur.r = { v: arr[idx], l: null, r: null }; q.push(cur.r); }
    idx++;
  }
  const out = [];
  const pre = (u) => { if (!u) return; out.push(u.v); pre(u.l); pre(u.r); };
  pre(root);
  return out.join(' ');
};

const solveWordDictionary = (ops) => {
  const words = [];
  const match = (w, p) => {
    if (w.length !== p.length) return false;
    for (let i = 0; i < w.length; i++) if (p[i] !== '.' && p[i] !== w[i]) return false;
    return true;
  };
  const out = [];
  for (const [op, s] of ops) {
    if (op === 'ADD') words.push(s);
    else out.push(words.some((w) => match(w, s)) ? '1' : '0');
  }
  return out.join('\n');
};

const solveReplaceWords = (dict, sentence) => {
  const roots = [...dict].sort((a, b) => a.length - b.length);
  return sentence.split(' ').map((w) => {
    for (const r of roots) if (w.startsWith(r)) return r;
    return w;
  }).join(' ');
};

const solveDSU = (n, ops) => {
  const p = Array.from({ length: n }, (_, i) => i);
  const sz = Array(n).fill(1);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  const out = [];
  for (const [op, a, b] of ops) {
    if (op === 'U') {
      let ra = find(a), rb = find(b);
      if (ra !== rb) { if (sz[ra] < sz[rb]) [ra, rb] = [rb, ra]; p[rb] = ra; sz[ra] += sz[rb]; }
    } else if (op === 'C') {
      out.push(find(a) === find(b) ? '1' : '0');
    } else {
      out.push(String(sz[find(a)]));
    }
  }
  return out.join('\n');
};

const solveProvinces = (mat) => {
  const n = mat.length;
  const p = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  let comps = n;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (mat[i][j] === 1) {
        const ra = find(i), rb = find(j);
        if (ra !== rb) { p[rb] = ra; comps--; }
      }
    }
  }
  return String(comps);
};

const solveEquations = (eqs) => {
  const p = Array.from({ length: 26 }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  for (const e of eqs) {
    if (e[1] === '=') {
      const a = find(e.charCodeAt(0) - 97), b = find(e.charCodeAt(3) - 97);
      if (a !== b) p[b] = a;
    }
  }
  for (const e of eqs) {
    if (e[1] === '!') {
      if (find(e.charCodeAt(0) - 97) === find(e.charCodeAt(3) - 97)) return '0';
    }
  }
  return '1';
};

const solveConnectRopes = (arr) => {
  const h = [...arr];
  let cost = 0;
  while (h.length > 1) {
    h.sort((a, b) => a - b);
    const s = h.shift() + h.shift();
    cost += s;
    h.push(s);
  }
  return String(cost);
};

const solveRefuelStops = (target, startFuel, stations) => {
  let fuel = startFuel, stops = 0, idx = 0;
  const pq = [];
  while (fuel < target) {
    while (idx < stations.length && stations[idx][0] <= fuel) pq.push(stations[idx++][1]);
    if (!pq.length) return '-1';
    pq.sort((a, b) => b - a);
    fuel += pq.shift();
    stops++;
  }
  return String(stops);
};

// ─── 25 Specifications ───────────────────────────────────────────────────────
const advancedMissingReqBatch3 = [
  // 1. Triangle Minimum Path Sum
  buildSpec({
    slug: 'triangle-minimum-path-sum',
    title: 'Triangle Minimum Path Sum',
    description: 'Given a triangle array of n rows where row i (0-indexed) has i + 1 integers, return the minimum path sum from top to bottom. Each step may move to index j or j + 1 in the row below.',
    inputFormat: 'First line: n. Next n lines: row i contains i + 1 space-separated integers.',
    outputFormat: 'Single integer: minimum path sum from top to bottom.',
    constraints: '1 <= n <= 200\n-10^4 <= triangle[i][j] <= 10^4',
    primaryTopicId: 'dynamic-programming',
    subtopicId: 'dynamic-programming.grid-dp',
    patternIds: ['tabulation', 'state-transition'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    idx = 1\n    tri = []\n    for r in range(n):\n        tri.append(data[idx:idx + r + 1])\n        idx += r + 1\n    dp = tri[-1][:]\n    for r in range(n - 2, -1, -1):\n        for c in range(r + 1):\n            dp[c] = tri[r][c] + min(dp[c], dp[c + 1])\n    print(dp[0])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[][] tri = new int[n][];\n        for (int r = 0; r < n; r++) {\n            tri[r] = new int[r + 1];\n            for (int c = 0; c <= r; c++) tri[r][c] = sc.nextInt();\n        }\n        int[] dp = Arrays.copyOf(tri[n - 1], n);\n        for (int r = n - 2; r >= 0; r--) {\n            for (int c = 0; c <= r; c++) dp[c] = tri[r][c] + Math.min(dp[c], dp[c + 1]);\n        }\n        System.out.println(dp[0]);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<vector<long long>> tri(n);\n    for (int r = 0; r < n; r++) { tri[r].resize(r + 1); for (int c = 0; c <= r; c++) cin >> tri[r][c]; }\n    vector<long long> dp = tri[n - 1];\n    for (int r = n - 2; r >= 0; r--) for (int c = 0; c <= r; c++) dp[c] = tri[r][c] + min(dp[c], dp[c + 1]);\n    cout << dp[0] << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    static long long tri[205][205];\n    for (int r = 0; r < n; r++) for (int c = 0; c <= r; c++) scanf("%lld", &tri[r][c]);\n    long long dp[205];\n    for (int c = 0; c < n; c++) dp[c] = tri[n - 1][c];\n    for (int r = n - 2; r >= 0; r--) for (int c = 0; c <= r; c++) {\n        long long m = dp[c] < dp[c + 1] ? dp[c] : dp[c + 1];\n        dp[c] = tri[r][c] + m;\n    }\n    printf("%lld\\n", dp[0]);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]],
      [[-10]],
      [[1], [2, 3]],
      [[-1], [2, 3], [1, -1, -3]],
      [[5], [1, 9], [8, 2, 3], [4, 7, 1, 6]],
      [[0], [0, 0], [0, 0, 0]],
      [[10], [-5, 2], [3, -10, 4], [1, 2, 3, -20]],
      [[1], [1, 2], [1, 2, 3], [1, 2, 3, 4], [1, 2, 3, 4, 5]],
      [[7], [3, 8], [8, 1, 0], [2, 7, 4, 4], [4, 5, 2, 6, 5]],
      [[-10000], [10000, -10000], [10000, 10000, -10000]],
    ],
    makeCase: (rows) => ({
      input: `${rows.length}\n${rows.map((r) => r.join(' ')).join('\n')}`,
      output: solveTriangle(rows),
    }),
    explanations: ['2 -> 3 -> 5 -> 1 = 11.', 'Single element triangle has sum -10.'],
  }),

  // 2. 0/1 Knapsack
  buildSpec({
    slug: 'adv-dp-0-1-knapsack',
    title: '0/1 Knapsack Maximum Value',
    description: 'Given n items where item i has weight wt[i] and value val[i], and a knapsack of capacity W, find the maximum total value achievable by picking each item at most once.',
    inputFormat: 'Line 1: n W. Line 2: n weights. Line 3: n values.',
    outputFormat: 'Single integer: maximum total value.',
    constraints: '1 <= n <= 200\n0 <= W <= 5000\n1 <= wt[i] <= 5000\n0 <= val[i] <= 10^6',
    primaryTopicId: 'dynamic-programming',
    subtopicId: 'dynamic-programming.knapsack',
    patternIds: ['knapsack', 'tabulation'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, W = d[0], d[1]\n    wt = d[2:2+n]\n    val = d[2+n:2+2*n]\n    dp = [0] * (W + 1)\n    for i in range(n):\n        for w in range(W, wt[i] - 1, -1):\n            nv = dp[w - wt[i]] + val[i]\n            if nv > dp[w]:\n                dp[w] = nv\n    print(dp[W])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), W = sc.nextInt();\n        int[] wt = new int[n], val = new int[n];\n        for (int i = 0; i < n; i++) wt[i] = sc.nextInt();\n        for (int i = 0; i < n; i++) val[i] = sc.nextInt();\n        long[] dp = new long[W + 1];\n        for (int i = 0; i < n; i++) {\n            for (int w = W; w >= wt[i]; w--) dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);\n        }\n        System.out.println(dp[W]);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, W; if (!(cin >> n >> W)) return 0;\n    vector<int> wt(n), val(n);\n    for (int i = 0; i < n; i++) cin >> wt[i];\n    for (int i = 0; i < n; i++) cin >> val[i];\n    vector<long long> dp(W + 1, 0);\n    for (int i = 0; i < n; i++) for (int w = W; w >= wt[i]; w--) dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);\n    cout << dp[W] << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n, W; if (scanf("%d %d", &n, &W) != 2) return 0;\n    int wt[205], val[205];\n    for (int i = 0; i < n; i++) scanf("%d", &wt[i]);\n    for (int i = 0; i < n; i++) scanf("%d", &val[i]);\n    static long long dp[5005];\n    for (int w = 0; w <= W; w++) dp[w] = 0;\n    for (int i = 0; i < n; i++) for (int w = W; w >= wt[i]; w--) {\n        long long cand = dp[w - wt[i]] + val[i];\n        if (cand > dp[w]) dp[w] = cand;\n    }\n    printf("%lld\\n", dp[W]);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Unbounded forward-loop bug
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,W=d[0],d[1];wt=d[2:2+n];val=d[2+n:2+2*n]\ndp=[0]*(W+1)\nfor i in range(n):\n    for w in range(wt[i], W+1):\n        dp[w]=max(dp[w],dp[w-wt[i]]+val[i])\nprint(dp[W])\n`,
    },
    pairs: [
      { W: 4, wt: [4, 5, 1], val: [1, 2, 3] },
      { W: 3, wt: [4, 5, 6], val: [1, 2, 3] },
      { W: 50, wt: [10, 20, 30], val: [60, 100, 120] },
      { W: 0, wt: [1, 2], val: [10, 20] },
      { W: 10, wt: [2, 3, 4, 5], val: [3, 4, 5, 6] },
      { W: 7, wt: [1, 3, 4, 5], val: [1, 4, 5, 7] },
      { W: 15, wt: [5, 5, 5, 10], val: [10, 10, 10, 25] },
      { W: 8, wt: [3, 4, 5], val: [30, 50, 60] },
      { W: 100, wt: [20, 30, 40, 50], val: [200, 310, 405, 500] },
      { W: 12, wt: [2, 3, 4, 5, 9], val: [3, 4, 8, 8, 10] },
    ],
    makeCase: ({ W, wt, val }) => ({
      input: `${wt.length} ${W}\n${wt.join(' ')}\n${val.join(' ')}`,
      output: solveKnapsack01(W, wt, val),
    }),
    explanations: ['Pick item 3 (weight 1, value 3).', 'No item fits in capacity 3.'],
  }),

  // 3. Unbounded Knapsack
  buildSpec({
    slug: 'adv-dp-unbounded-knapsack',
    title: 'Unbounded Knapsack Maximum Value',
    description: 'Given n item types with weights wt[i] and values val[i], and capacity W, you may take unlimited copies of each item. Find the maximum total value.',
    inputFormat: 'Line 1: n W. Line 2: n weights. Line 3: n values.',
    outputFormat: 'Single integer: maximum achievable value.',
    constraints: '1 <= n <= 200\n0 <= W <= 5000\n1 <= wt[i] <= 5000\n0 <= val[i] <= 10^6',
    primaryTopicId: 'dynamic-programming',
    subtopicId: 'dynamic-programming.knapsack',
    patternIds: ['knapsack', 'tabulation'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, W = d[0], d[1]\n    wt = d[2:2+n]\n    val = d[2+n:2+2*n]\n    dp = [0] * (W + 1)\n    for i in range(n):\n        for w in range(wt[i], W + 1):\n            nv = dp[w - wt[i]] + val[i]\n            if nv > dp[w]:\n                dp[w] = nv\n    print(dp[W])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), W = sc.nextInt();\n        int[] wt = new int[n], val = new int[n];\n        for (int i = 0; i < n; i++) wt[i] = sc.nextInt();\n        for (int i = 0; i < n; i++) val[i] = sc.nextInt();\n        long[] dp = new long[W + 1];\n        for (int i = 0; i < n; i++) {\n            for (int w = wt[i]; w <= W; w++) dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);\n        }\n        System.out.println(dp[W]);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, W; if (!(cin >> n >> W)) return 0;\n    vector<int> wt(n), val(n);\n    for (int i = 0; i < n; i++) cin >> wt[i];\n    for (int i = 0; i < n; i++) cin >> val[i];\n    vector<long long> dp(W + 1, 0);\n    for (int i = 0; i < n; i++) for (int w = wt[i]; w <= W; w++) dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);\n    cout << dp[W] << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n, W; if (scanf("%d %d", &n, &W) != 2) return 0;\n    int wt[205], val[205];\n    for (int i = 0; i < n; i++) scanf("%d", &wt[i]);\n    for (int i = 0; i < n; i++) scanf("%d", &val[i]);\n    static long long dp[5005];\n    for (int w = 0; w <= W; w++) dp[w] = 0;\n    for (int i = 0; i < n; i++) for (int w = wt[i]; w <= W; w++) {\n        long long cand = dp[w - wt[i]] + val[i];\n        if (cand > dp[w]) dp[w] = cand;\n    }\n    printf("%lld\\n", dp[W]);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // 0/1 backward-loop bug
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,W=d[0],d[1];wt=d[2:2+n];val=d[2+n:2+2*n]\ndp=[0]*(W+1)\nfor i in range(n):\n    for w in range(W, wt[i]-1, -1):\n        dp[w]=max(dp[w],dp[w-wt[i]]+val[i])\nprint(dp[W])\n`,
    },
    pairs: [
      { W: 8, wt: [1, 3, 4, 5], val: [10, 40, 50, 70] },
      { W: 100, wt: [5, 10, 15], val: [10, 30, 20] },
      { W: 3, wt: [4, 5], val: [10, 20] },
      { W: 0, wt: [2], val: [5] },
      { W: 7, wt: [2, 3, 4], val: [3, 5, 7] },
      { W: 12, wt: [3, 4, 6], val: [4, 6, 8] },
      { W: 20, wt: [3, 5, 7], val: [7, 11, 16] },
      { W: 11, wt: [2, 5], val: [5, 13] },
      { W: 15, wt: [4, 6, 9], val: [9, 14, 21] },
      { W: 9, wt: [1, 4, 6], val: [2, 9, 14] },
    ],
    makeCase: ({ W, wt, val }) => ({
      input: `${wt.length} ${W}\n${wt.join(' ')}\n${val.join(' ')}`,
      output: solveKnapsackUnbounded(W, wt, val),
    }),
    explanations: ['Take weight 5 (70) + weight 3 (40) = 110.', 'Take 10 copies of weight 10 for value 300.'],
  }),

  // 4. Word Break
  buildSpec({
    slug: 'word-break',
    title: 'Word Break',
    description: 'Given a string s and a dictionary of k words, determine if s can be segmented into a space-separated sequence of one or more dictionary words (words may be reused). Print 1 if possible, else 0.',
    inputFormat: 'Line 1: string s. Line 2: integer k. Next k lines: one dictionary word per line.',
    outputFormat: '1 if s can be segmented, otherwise 0.',
    constraints: '1 <= |s| <= 300\n1 <= k <= 1000\n1 <= |word| <= 20',
    primaryTopicId: 'dynamic-programming',
    subtopicId: 'dynamic-programming.string-dp',
    patternIds: ['tabulation', 'string-matching'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    s = lines[0].strip()\n    k = int(lines[1].strip())\n    words = set(lines[2 + i].strip() for i in range(k))\n    n = len(s)\n    dp = [False] * (n + 1)\n    dp[0] = True\n    for i in range(1, n + 1):\n        for j in range(i):\n            if dp[j] and s[j:i] in words:\n                dp[i] = True\n                break\n    print(1 if dp[n] else 0)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int k = sc.nextInt();\n        Set<String> dict = new HashSet<>();\n        for (int i = 0; i < k; i++) dict.add(sc.next());\n        int n = s.length();\n        boolean[] dp = new boolean[n + 1];\n        dp[0] = true;\n        for (int i = 1; i <= n; i++) {\n            for (int j = 0; j < i; j++) {\n                if (dp[j] && dict.contains(s.substring(j, i))) { dp[i] = true; break; }\n            }\n        }\n        System.out.println(dp[n] ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    string s; int k; if (!(cin >> s >> k)) return 0;\n    unordered_set<string> dict;\n    for (int i = 0; i < k; i++) { string w; cin >> w; dict.insert(w); }\n    int n = s.size();\n    vector<char> dp(n + 1, 0); dp[0] = 1;\n    for (int i = 1; i <= n; i++) for (int j = 0; j < i; j++) if (dp[j] && dict.count(s.substr(j, i - j))) { dp[i] = 1; break; }\n    cout << (dp[n] ? 1 : 0) << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char s[305]; int k;\n    if (scanf("%304s %d", s, &k) != 2) return 0;\n    static char words[1005][25];\n    int wlen[1005];\n    for (int i = 0; i < k; i++) { scanf("%24s", words[i]); wlen[i] = (int)strlen(words[i]); }\n    int n = (int)strlen(s);\n    int dp[305] = {0}; dp[0] = 1;\n    for (int i = 1; i <= n; i++) {\n        for (int w = 0; w < k; w++) {\n            int l = wlen[w];\n            if (l <= i && dp[i - l] && strncmp(s + i - l, words[w], l) == 0) { dp[i] = 1; break; }\n        }\n    }\n    printf("%d\\n", dp[n]);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Greedy longest/shortest prefix bug fails on backtracking cases like aab / [a, aa, b] vs [aa, ab]
      python: `import sys\nlines=sys.stdin.read().splitlines()\ns=lines[0].strip();k=int(lines[1]);words=sorted([lines[2+i].strip() for i in range(k)], key=len)\ni=0\nwhile i<len(s):\n    ok=False\n    for w in words:\n        if s.startswith(w,i):\n            i+=len(w);ok=True;break\n    if not ok: break\nprint(1 if i==len(s) else 0)\n`,
    },
    pairs: [
      { s: 'leetcode', dict: ['leet', 'code'] },
      { s: 'catsandog', dict: ['cats', 'dog', 'sand', 'and', 'cat'] },
      { s: 'applepenapple', dict: ['apple', 'pen'] },
      { s: 'aaaaaaa', dict: ['aaaa', 'aaa'] },
      { s: 'a', dict: ['b'] },
      { s: 'a', dict: ['a'] },
      { s: 'cars', dict: ['car', 'ca', 'rs'] },
      { s: 'ab', dict: ['a', 'b'] },
      { s: 'goalspecial', dict: ['go', 'goal', 'goals', 'special'] },
      { s: 'bb', dict: ['a', 'b', 'bbb', 'bbbb'] },
    ],
    makeCase: ({ s, dict }) => ({
      input: `${s}\n${dict.length}\n${dict.join('\n')}`,
      output: solveWordBreak(s, dict),
    }),
    explanations: ['"leetcode" splits as "leet" + "code".', '"catsandog" cannot be segmented completely.'],
  }),

  // 5. Decode Ways
  buildSpec({
    slug: 'decode-ways',
    title: 'Decode Ways',
    description: 'A message containing letters A-Z is encoded as numbers 1-26. Given a string s of digits, return the total number of ways to decode it.',
    inputFormat: 'Single line: digit string s.',
    outputFormat: 'Single integer: number of valid decodings.',
    constraints: '1 <= |s| <= 40\ns consists only of digits 0-9',
    primaryTopicId: 'dynamic-programming',
    subtopicId: 'dynamic-programming.one-dimensional',
    patternIds: ['tabulation', 'state-transition'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    s = sys.stdin.read().strip()\n    if not s or s[0] == '0':\n        print(0)\n        return\n    p2, p1 = 1, 1\n    for i in range(1, len(s)):\n        cur = 0\n        if s[i] != '0':\n            cur += p1\n        two = int(s[i-1:i+1])\n        if 10 <= two <= 26:\n            cur += p2\n        p2, p1 = p1, cur\n    print(p1)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        if (s.charAt(0) == '0') { System.out.println(0); return; }\n        long p2 = 1, p1 = 1;\n        for (int i = 1; i < s.length(); i++) {\n            long cur = 0;\n            if (s.charAt(i) != '0') cur += p1;\n            int two = Integer.parseInt(s.substring(i - 1, i + 1));\n            if (two >= 10 && two <= 26) cur += p2;\n            p2 = p1; p1 = cur;\n        }\n        System.out.println(p1);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() {\n    string s; if (!(cin >> s)) return 0;\n    if (s[0] == '0') { cout << 0 << "\\n"; return 0; }\n    long long p2 = 1, p1 = 1;\n    for (size_t i = 1; i < s.size(); i++) {\n        long long cur = 0;\n        if (s[i] != '0') cur += p1;\n        int two = (s[i - 1] - '0') * 10 + (s[i] - '0');\n        if (two >= 10 && two <= 26) cur += p2;\n        p2 = p1; p1 = cur;\n    }\n    cout << p1 << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char s[64]; if (scanf("%63s", s) != 1) return 0;\n    if (s[0] == '0') { printf("0\\n"); return 0; }\n    long long p2 = 1, p1 = 1;\n    int n = (int)strlen(s);\n    for (int i = 1; i < n; i++) {\n        long long cur = 0;\n        if (s[i] != '0') cur += p1;\n        int two = (s[i - 1] - '0') * 10 + (s[i] - '0');\n        if (two >= 10 && two <= 26) cur += p2;\n        p2 = p1; p1 = cur;\n    }\n    printf("%lld\\n", p1);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Fibonacci ignoring '0'
      python: `import sys\ns=sys.stdin.read().strip()\na,b=1,1\nfor _ in range(1,len(s)): a,b=b,a+b\nprint(b)\n`,
    },
    pairs: ['12', '226', '06', '0', '10', '27', '11106', '123456', '2611055971756562', '100'],
    makeCase: (s) => ({ input: s, output: solveDecodeWays(s) }),
    explanations: ['"12" decodes as "AB" or "L" (2 ways).', '"226" decodes as "BZ", "VF", or "BBF" (3 ways).'],
  }),

  // 6. Matrix Chain Multiplication
  buildSpec({
    slug: 'matrix-chain-multiplication',
    title: 'Matrix Chain Multiplication',
    description: 'Given an array p of length m representing m-1 matrices where matrix i has dimensions p[i-1] x p[i], find the minimum number of scalar multiplications needed to multiply the chain.',
    inputFormat: 'Line 1: m. Line 2: m space-separated integers p[0..m-1].',
    outputFormat: 'Single integer: minimum scalar multiplications.',
    constraints: '2 <= m <= 100\n1 <= p[i] <= 500',
    primaryTopicId: 'dynamic-programming',
    subtopicId: 'dynamic-programming.interval-dp',
    patternIds: ['tabulation', 'state-transition'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    m = d[0]\n    p = d[1:1+m]\n    n = m - 1\n    dp = [[0] * (n + 1) for _ in range(n + 1)]\n    for length in range(2, n + 1):\n        for i in range(1, n - length + 2):\n            j = i + length - 1\n            best = 10**18\n            for k in range(i, j):\n                cost = dp[i][k] + dp[k + 1][j] + p[i - 1] * p[k] * p[j]\n                if cost < best:\n                    best = cost\n            dp[i][j] = best\n    print(0 if n <= 1 else dp[1][n])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt();\n        long[] p = new long[m];\n        for (int i = 0; i < m; i++) p[i] = sc.nextLong();\n        int n = m - 1;\n        long[][] dp = new long[n + 1][n + 1];\n        for (int len = 2; len <= n; len++) {\n            for (int i = 1; i <= n - len + 1; i++) {\n                int j = i + len - 1;\n                dp[i][j] = Long.MAX_VALUE;\n                for (int k = i; k < j; k++) {\n                    dp[i][j] = Math.min(dp[i][j], dp[i][k] + dp[k + 1][j] + p[i - 1] * p[k] * p[j]);\n                }\n            }\n        }\n        System.out.println(n <= 1 ? 0 : dp[1][n]);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int m; if (!(cin >> m)) return 0;\n    vector<long long> p(m); for (int i = 0; i < m; i++) cin >> p[i];\n    int n = m - 1;\n    vector<vector<long long>> dp(n + 1, vector<long long>(n + 1, 0));\n    for (int len = 2; len <= n; len++) {\n        for (int i = 1; i <= n - len + 1; i++) {\n            int j = i + len - 1;\n            dp[i][j] = (1LL << 60);\n            for (int k = i; k < j; k++) dp[i][j] = min(dp[i][j], dp[i][k] + dp[k + 1][j] + p[i - 1] * p[k] * p[j]);\n        }\n    }\n    cout << (n <= 1 ? 0 : dp[1][n]) << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int m; if (scanf("%d", &m) != 1) return 0;\n    long long p[105]; for (int i = 0; i < m; i++) scanf("%lld", &p[i]);\n    int n = m - 1;\n    static long long dp[105][105];\n    for (int i = 0; i <= n; i++) for (int j = 0; j <= n; j++) dp[i][j] = 0;\n    for (int len = 2; len <= n; len++) {\n        for (int i = 1; i <= n - len + 1; i++) {\n            int j = i + len - 1;\n            dp[i][j] = (1LL << 60);\n            for (int k = i; k < j; k++) {\n                long long c = dp[i][k] + dp[k + 1][j] + p[i - 1] * p[k] * p[j];\n                if (c < dp[i][j]) dp[i][j] = c;\n            }\n        }\n    }\n    printf("%lld\\n", n <= 1 ? 0LL : dp[1][n]);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Left-to-right greedy multiplication
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\np=d[1:]\nans=0\nfor i in range(1,len(p)-1): ans+=p[0]*p[i]*p[i+1]\nprint(ans)\n`,
    },
    pairs: [
      [40, 20, 30, 10, 30],
      [10, 20, 30, 40, 30],
      [10, 20, 30],
      [5, 10],
      [4, 10, 3, 12, 20, 7],
      [30, 35, 15, 5, 10, 20, 25],
      [5, 4, 6, 2, 7],
      [1, 2, 3, 4, 5],
      [100, 1, 100, 1, 100],
      [10, 30, 5, 60],
    ],
    makeCase: (arr) => ({ input: `${arr.length}\n${arr.join(' ')}`, output: solveMCM(arr) }),
    explanations: ['Optimal parenthesization costs 26000.', 'Optimal parenthesization costs 30000.'],
  }),

  // 7. Shortest Path in a Binary Matrix (Legacy repair)
  buildSpec({
    slug: 'shortest-path-in-a-binary-matrix',
    title: 'Shortest Path in a Binary Matrix',
    description: 'Given an n x n binary matrix grid, return the length of the shortest clear path (8-directionally connected 0 cells) from (0, 0) to (n - 1, n - 1), or -1 if no clear path exists.',
    inputFormat: 'Line 1: n. Next n lines: n integers (0 or 1) per row.',
    outputFormat: 'Single integer: number of cells in the shortest clear path, or -1.',
    constraints: '1 <= n <= 100\ngrid[i][j] in {0, 1}',
    primaryTopicId: 'advanced-graphs',
    subtopicId: 'advanced-graphs.multi-source-bfs',
    patternIds: ['graph-bfs', 'shortest-path'],
    difficultyScore: 6,
    sourceType: 'master_curated',
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    g = [d[1 + r*n : 1 + (r+1)*n] for r in range(n)]\n    if g[0][0] == 1 or g[n-1][n-1] == 1:\n        print(-1); return\n    if n == 1:\n        print(1); return\n    q = deque([(0, 0, 1)])\n    g[0][0] = 1\n    while q:\n        r, c, dist = q.popleft()\n        for dr in (-1, 0, 1):\n            for dc in (-1, 0, 1):\n                if dr == 0 and dc == 0: continue\n                nr, nc = r + dr, c + dc\n                if 0 <= nr < n and 0 <= nc < n and g[nr][nc] == 0:\n                    if nr == n - 1 and nc == n - 1:\n                        print(dist + 1); return\n                    g[nr][nc] = 1\n                    q.append((nr, nc, dist + 1))\n    print(-1)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[][] g = new int[n][n];\n        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) g[i][j] = sc.nextInt();\n        if (g[0][0] == 1 || g[n - 1][n - 1] == 1) { System.out.println(-1); return; }\n        if (n == 1) { System.out.println(1); return; }\n        ArrayDeque<int[]> q = new ArrayDeque<>();\n        q.add(new int[]{0, 0, 1}); g[0][0] = 1;\n        while (!q.isEmpty()) {\n            int[] cur = q.poll();\n            for (int dr = -1; dr <= 1; dr++) for (int dc = -1; dc <= 1; dc++) {\n                if (dr == 0 && dc == 0) continue;\n                int nr = cur[0] + dr, nc = cur[1] + dc;\n                if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] == 0) {\n                    if (nr == n - 1 && nc == n - 1) { System.out.println(cur[2] + 1); return; }\n                    g[nr][nc] = 1; q.add(new int[]{nr, nc, cur[2] + 1});\n                }\n            }\n        }\n        System.out.println(-1);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <tuple>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<vector<int>> g(n, vector<int>(n));\n    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) cin >> g[i][j];\n    if (g[0][0] == 1 || g[n - 1][n - 1] == 1) { cout << -1 << "\\n"; return 0; }\n    if (n == 1) { cout << 1 << "\\n"; return 0; }\n    queue<tuple<int,int,int>> q; q.push({0, 0, 1}); g[0][0] = 1;\n    while (!q.empty()) {\n        auto [r, c, d] = q.front(); q.pop();\n        for (int dr = -1; dr <= 1; dr++) for (int dc = -1; dc <= 1; dc++) {\n            if (dr == 0 && dc == 0) continue;\n            int nr = r + dr, nc = c + dc;\n            if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] == 0) {\n                if (nr == n - 1 && nc == n - 1) { cout << d + 1 << "\\n"; return 0; }\n                g[nr][nc] = 1; q.push({nr, nc, d + 1});\n            }\n        }\n    }\n    cout << -1 << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    static int g[105][105], qr[10005], qc[10005], qd[10005];\n    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) scanf("%d", &g[i][j]);\n    if (g[0][0] == 1 || g[n - 1][n - 1] == 1) { printf("-1\\n"); return 0; }\n    if (n == 1) { printf("1\\n"); return 0; }\n    int head = 0, tail = 0;\n    qr[tail] = 0; qc[tail] = 0; qd[tail] = 1; tail++; g[0][0] = 1;\n    while (head < tail) {\n        int r = qr[head], c = qc[head], d = qd[head]; head++;\n        for (int dr = -1; dr <= 1; dr++) for (int dc = -1; dc <= 1; dc++) {\n            if (dr == 0 && dc == 0) continue;\n            int nr = r + dr, nc = c + dc;\n            if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] == 0) {\n                if (nr == n - 1 && nc == n - 1) { printf("%d\\n", d + 1); return 0; }\n                g[nr][nc] = 1; qr[tail] = nr; qc[tail] = nc; qd[tail] = d + 1; tail++;\n            }\n        }\n    }\n    printf("-1\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // 4-directional BFS bug
      python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[1+r*n:1+(r+1)*n] for r in range(n)]\nif g[0][0] or g[n-1][n-1]: print(-1); sys.exit(0)\nif n==1: print(1); sys.exit(0)\nq=deque([(0,0,1)]);g[0][0]=1\nwhile q:\n    r,c,dist=q.popleft()\n    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc=r+dr,c+dc\n        if 0<=nr<n and 0<=nc<n and g[nr][nc]==0:\n            if nr==n-1 and nc==n-1: print(dist+1); sys.exit(0)\n            g[nr][nc]=1;q.append((nr,nc,dist+1))\nprint(-1)\n`,
    },
    pairs: [
      [[0, 1], [1, 0]],
      [[0, 0, 0], [1, 1, 0], [1, 1, 0]],
      [[1, 0, 0], [1, 1, 0], [1, 1, 0]],
      [[0]],
      [[1]],
      [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
      [[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]],
      [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
      [[0, 0, 0, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 1, 1, 0]],
      [[0, 0], [0, 1]],
    ],
    makeCase: (g) => ({ input: `${g.length}\n${g.map((r) => r.join(' ')).join('\n')}`, output: solveShortestBinaryMatrix(g) }),
    explanations: ['Diagonal step from (0,0) to (1,1) has length 2.', 'Path of length 4 exists around blocked cells.'],
  }),

  // 8. Dijkstra Implementation
  buildSpec({
    slug: 'adv-graph-dijkstra',
    title: 'Dijkstra Single-Source Shortest Path',
    description: 'Given a directed weighted graph with n vertices (0 to n-1), m edges with non-negative weights, and source vertex s, compute the shortest distance from s to every vertex. Print -1 for unreachable vertices.',
    inputFormat: 'Line 1: n m s. Next m lines: u v w.',
    outputFormat: 'Single line with n space-separated integers: shortest distance to vertex 0..n-1 (-1 if unreachable).',
    constraints: '1 <= n <= 1000\n0 <= m <= 5000\n0 <= w <= 10^9\n0 <= s < n',
    primaryTopicId: 'advanced-graphs',
    subtopicId: 'advanced-graphs.dijkstra',
    patternIds: ['shortest-path'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m, s = d[0], d[1], d[2]\n    adj = [[] for _ in range(n)]\n    idx = 3\n    for _ in range(m):\n        u, v, w = d[idx], d[idx+1], d[idx+2]; idx += 3\n        adj[u].append((v, w))\n    INF = 10**18\n    dist = [INF] * n\n    dist[s] = 0\n    pq = [(0, s)]\n    while pq:\n        du, u = heapq.heappop(pq)\n        if du != dist[u]: continue\n        for v, w in adj[u]:\n            if du + w < dist[v]:\n                dist[v] = du + w\n                heapq.heappush(pq, (dist[v], v))\n    print(' '.join(str(-1 if x >= INF else x) for x in dist))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt(), s = sc.nextInt();\n        List<long[]>[] adj = new ArrayList[n];\n        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();\n        for (int i = 0; i < m; i++) adj[sc.nextInt()].add(new long[]{sc.nextInt(), sc.nextLong()});\n        long INF = Long.MAX_VALUE / 4;\n        long[] dist = new long[n]; Arrays.fill(dist, INF); dist[s] = 0;\n        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));\n        pq.add(new long[]{0, s});\n        while (!pq.isEmpty()) {\n            long[] cur = pq.poll(); long du = cur[0]; int u = (int) cur[1];\n            if (du != dist[u]) continue;\n            for (long[] e : adj[u]) {\n                int v = (int) e[0]; long w = e[1];\n                if (du + w < dist[v]) { dist[v] = du + w; pq.add(new long[]{dist[v], v}); }\n            }\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(dist[i] >= INF ? -1 : dist[i]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m, s; if (!(cin >> n >> m >> s)) return 0;\n    vector<vector<pair<int,long long>>> adj(n);\n    for (int i = 0; i < m; i++) { int u, v; long long w; cin >> u >> v >> w; adj[u].push_back({v, w}); }\n    const long long INF = (1LL << 60);\n    vector<long long> dist(n, INF); dist[s] = 0;\n    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;\n    pq.push({0, s});\n    while (!pq.empty()) {\n        auto [du, u] = pq.top(); pq.pop();\n        if (du != dist[u]) continue;\n        for (auto [v, w] : adj[u]) if (du + w < dist[v]) { dist[v] = du + w; pq.push({dist[v], v}); }\n    }\n    for (int i = 0; i < n; i++) cout << (i ? " " : "") << (dist[i] >= INF ? -1 : dist[i]);\n    cout << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n, m, s; if (scanf("%d %d %d", &n, &m, &s) != 3) return 0;\n    static int eu[5005], ev[5005]; static long long ew[5005];\n    for (int i = 0; i < m; i++) scanf("%d %d %lld", &eu[i], &ev[i], &ew[i]);\n    const long long INF = (1LL << 60);\n    static long long dist[1005]; static int used[1005];\n    for (int i = 0; i < n; i++) { dist[i] = INF; used[i] = 0; }\n    dist[s] = 0;\n    for (int it = 0; it < n; it++) {\n        int u = -1;\n        for (int i = 0; i < n; i++) if (!used[i] && (u == -1 || dist[i] < dist[u])) u = i;\n        if (u == -1 || dist[u] >= INF) break;\n        used[u] = 1;\n        for (int i = 0; i < m; i++) if (eu[i] == u && dist[u] + ew[i] < dist[ev[i]]) dist[ev[i]] = dist[u] + ew[i];\n    }\n    for (int i = 0; i < n; i++) printf("%s%lld", i ? " " : "", dist[i] >= INF ? -1LL : dist[i]);\n    printf("\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Unweighted BFS ignoring weights
      python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn,m,s=d[0],d[1],d[2];adj=[[] for _ in range(n)];idx=3\nfor _ in range(m): adj[d[idx]].append(d[idx+1]);idx+=3\ndist=[-1]*n;dist[s]=0;q=deque([s])\nwhile q:\n    u=q.popleft()\n    for v in adj[u]:\n        if dist[v]==-1: dist[v]=dist[u]+1;q.append(v)\nprint(' '.join(map(str,dist)))\n`,
    },
    pairs: [
      { n: 4, edges: [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5]], src: 0 },
      { n: 3, edges: [[0, 1, 5]], src: 0 },
      { n: 1, edges: [], src: 0 },
      { n: 5, edges: [[0, 1, 10], [0, 4, 5], [1, 2, 1], [4, 1, 3], [4, 2, 9], [4, 3, 2], [2, 3, 4], [3, 2, 6]], src: 0 },
      { n: 4, edges: [[0, 1, 0], [1, 2, 0], [2, 3, 3]], src: 0 },
      { n: 4, edges: [[0, 1, 1000000000], [1, 2, 1000000000], [2, 3, 1000000000]], src: 0 },
      { n: 3, edges: [[1, 2, 4], [2, 0, 2]], src: 1 },
      { n: 4, edges: [[0, 1, 1], [0, 1, 5], [1, 2, 2]], src: 0 },
      { n: 5, edges: [[0, 1, 2], [1, 0, 2], [1, 2, 3], [2, 3, 4]], src: 2 },
      { n: 3, edges: [], src: 2 },
    ],
    makeCase: ({ n, edges, src }) => ({
      input: `${n} ${edges.length} ${src}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveDijkstra(n, edges, src),
    }),
    explanations: ['Path 0->2->1->3 gives distances 0 3 1 4.', 'Vertex 2 is unreachable from 0, so -1.'],
  }),

  // 9. Bellman-Ford Implementation
  buildSpec({
    slug: 'adv-graph-bellman-ford',
    title: 'Bellman-Ford Shortest Path & Negative Cycle',
    description: 'Given a directed graph with n vertices (0..n-1), m edges (weights may be negative), and source s, compute shortest distances from s. If a negative-weight cycle is reachable from s, print NEGATIVE_CYCLE; otherwise print n space-separated distances with INF for unreachable vertices.',
    inputFormat: 'Line 1: n m s. Next m lines: u v w.',
    outputFormat: 'NEGATIVE_CYCLE or n space-separated distances/INF.',
    constraints: '1 <= n <= 500\n0 <= m <= 2000\n-10^6 <= w <= 10^6',
    primaryTopicId: 'advanced-graphs',
    subtopicId: 'advanced-graphs.bellman-ford',
    patternIds: ['shortest-path', 'cycle-detection'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m, s = d[0], d[1], d[2]\n    edges = [(d[3+3*i], d[4+3*i], d[5+3*i]) for i in range(m)]\n    INF = 10**18\n    dist = [INF] * n\n    dist[s] = 0\n    for _ in range(n - 1):\n        for u, v, w in edges:\n            if dist[u] < INF and dist[u] + w < dist[v]:\n                dist[v] = dist[u] + w\n    for u, v, w in edges:\n        if dist[u] < INF and dist[u] + w < dist[v]:\n            print("NEGATIVE_CYCLE"); return\n    print(' '.join("INF" if x >= INF else str(x) for x in dist))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt(), s = sc.nextInt();\n        int[] eu = new int[m], ev = new int[m]; long[] ew = new long[m];\n        for (int i = 0; i < m; i++) { eu[i] = sc.nextInt(); ev[i] = sc.nextInt(); ew[i] = sc.nextLong(); }\n        long INF = Long.MAX_VALUE / 4;\n        long[] dist = new long[n]; Arrays.fill(dist, INF); dist[s] = 0;\n        for (int it = 0; it < n - 1; it++) {\n            for (int i = 0; i < m; i++) if (dist[eu[i]] < INF && dist[eu[i]] + ew[i] < dist[ev[i]]) dist[ev[i]] = dist[eu[i]] + ew[i];\n        }\n        for (int i = 0; i < m; i++) if (dist[eu[i]] < INF && dist[eu[i]] + ew[i] < dist[ev[i]]) { System.out.println("NEGATIVE_CYCLE"); return; }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(dist[i] >= INF ? "INF" : dist[i]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m, s; if (!(cin >> n >> m >> s)) return 0;\n    vector<int> eu(m), ev(m); vector<long long> ew(m);\n    for (int i = 0; i < m; i++) cin >> eu[i] >> ev[i] >> ew[i];\n    const long long INF = (1LL << 60);\n    vector<long long> dist(n, INF); dist[s] = 0;\n    for (int it = 0; it < n - 1; it++) for (int i = 0; i < m; i++) if (dist[eu[i]] < INF && dist[eu[i]] + ew[i] < dist[ev[i]]) dist[ev[i]] = dist[eu[i]] + ew[i];\n    for (int i = 0; i < m; i++) if (dist[eu[i]] < INF && dist[eu[i]] + ew[i] < dist[ev[i]]) { cout << "NEGATIVE_CYCLE\\n"; return 0; }\n    for (int i = 0; i < n; i++) { if (i) cout << ' '; if (dist[i] >= INF) cout << "INF"; else cout << dist[i]; }\n    cout << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n, m, s; if (scanf("%d %d %d", &n, &m, &s) != 3) return 0;\n    static int eu[2005], ev[2005]; static long long ew[2005];\n    for (int i = 0; i < m; i++) scanf("%d %d %lld", &eu[i], &ev[i], &ew[i]);\n    const long long INF = (1LL << 60);\n    static long long dist[505];\n    for (int i = 0; i < n; i++) dist[i] = INF;\n    dist[s] = 0;\n    for (int it = 0; it < n - 1; it++) for (int i = 0; i < m; i++) if (dist[eu[i]] < INF && dist[eu[i]] + ew[i] < dist[ev[i]]) dist[ev[i]] = dist[eu[i]] + ew[i];\n    for (int i = 0; i < m; i++) if (dist[eu[i]] < INF && dist[eu[i]] + ew[i] < dist[ev[i]]) { printf("NEGATIVE_CYCLE\\n"); return 0; }\n    for (int i = 0; i < n; i++) { if (i) printf(" "); if (dist[i] >= INF) printf("INF"); else printf("%lld", dist[i]); }\n    printf("\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Missing negative cycle check
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m,s=d[0],d[1],d[2];edges=[(d[3+3*i],d[4+3*i],d[5+3*i]) for i in range(m)]\nINF=10**18;dist=[INF]*n;dist[s]=0\nfor _ in range(n-1):\n    for u,v,w in edges:\n        if dist[u]<INF and dist[u]+w<dist[v]: dist[v]=dist[u]+w\nprint(' '.join("INF" if x>=INF else str(x) for x in dist))\n`,
    },
    pairs: [
      { n: 3, edges: [[0, 1, 5], [1, 2, -2], [0, 2, 10]], src: 0 },
      { n: 3, edges: [[0, 1, 1], [1, 2, -2], [2, 0, -1]], src: 0 },
      { n: 4, edges: [[0, 1, 4], [2, 3, -5], [3, 2, -5]], src: 0 },
      { n: 1, edges: [], src: 0 },
      { n: 4, edges: [[0, 1, 2], [0, 2, 5], [1, 2, -4], [2, 3, 1]], src: 0 },
      { n: 3, edges: [[0, 1, -1], [1, 0, 1]], src: 0 },
      { n: 3, edges: [[0, 1, -1], [1, 0, -1]], src: 0 },
      { n: 4, edges: [[0, 1, 1], [1, 2, 2], [2, 3, 3]], src: 1 },
      { n: 2, edges: [[0, 1, -1000000]], src: 0 },
      { n: 4, edges: [[0, 1, 10], [1, 2, -3], [2, 1, 2], [2, 3, 1]], src: 0 },
    ],
    makeCase: ({ n, edges, src }) => ({
      input: `${n} ${edges.length} ${src}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveBellmanFord(n, edges, src),
    }),
    explanations: ['0->1->2 has distance 3.', '0->1->2->0 has total weight -2 < 0 -> NEGATIVE_CYCLE.'],
  }),

  // 10. Floyd-Warshall Implementation
  buildSpec({
    slug: 'adv-graph-floyd-warshall',
    title: 'Floyd-Warshall All-Pairs Shortest Path',
    description: 'Given a directed graph with n vertices (0..n-1) and m edges with non-negative weights (no negative cycles), compute the all-pairs shortest path matrix. Print -1 when no path exists.',
    inputFormat: 'Line 1: n m. Next m lines: u v w.',
    outputFormat: 'n lines of n space-separated integers.',
    constraints: '1 <= n <= 100\n0 <= m <= 2000\n0 <= w <= 10^6',
    primaryTopicId: 'advanced-graphs',
    subtopicId: 'advanced-graphs.floyd-warshall',
    patternIds: ['shortest-path', 'tabulation'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    INF = 10**18\n    dist = [[0 if i == j else INF for j in range(n)] for i in range(n)]\n    idx = 2\n    for _ in range(m):\n        u, v, w = d[idx], d[idx+1], d[idx+2]; idx += 3\n        if w < dist[u][v]: dist[u][v] = w\n    for k in range(n):\n        for i in range(n):\n            for j in range(n):\n                if dist[i][k] + dist[k][j] < dist[i][j]:\n                    dist[i][j] = dist[i][k] + dist[k][j]\n    for i in range(n):\n        print(' '.join(str(-1 if dist[i][j] >= INF else dist[i][j]) for j in range(n)))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        long INF = Long.MAX_VALUE / 4;\n        long[][] d = new long[n][n];\n        for (int i = 0; i < n; i++) { Arrays.fill(d[i], INF); d[i][i] = 0; }\n        for (int i = 0; i < m; i++) {\n            int u = sc.nextInt(), v = sc.nextInt(); long w = sc.nextLong();\n            if (w < d[u][v]) d[u][v] = w;\n        }\n        for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++)\n            if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < n; j++) { if (j > 0) sb.append(' '); sb.append(d[i][j] >= INF ? -1 : d[i][j]); }\n            sb.append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m; if (!(cin >> n >> m)) return 0;\n    const long long INF = (1LL << 60);\n    vector<vector<long long>> d(n, vector<long long>(n, INF));\n    for (int i = 0; i < n; i++) d[i][i] = 0;\n    for (int i = 0; i < m; i++) { int u, v; long long w; cin >> u >> v >> w; d[u][v] = min(d[u][v], w); }\n    for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++)\n        if (d[i][k] < INF && d[k][j] < INF) d[i][j] = min(d[i][j], d[i][k] + d[k][j]);\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < n; j++) cout << (j ? " " : "") << (d[i][j] >= INF ? -1 : d[i][j]);\n        cout << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    const long long INF = (1LL << 60);\n    static long long d[105][105];\n    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) d[i][j] = (i == j ? 0 : INF);\n    for (int i = 0; i < m; i++) { int u, v; long long w; scanf("%d %d %lld", &u, &v, &w); if (w < d[u][v]) d[u][v] = w; }\n    for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++)\n        if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < n; j++) printf("%s%lld", j ? " " : "", d[i][j] >= INF ? -1LL : d[i][j]);\n        printf("\\n");\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Loop order i, j, k instead of k, i, j
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];INF=10**18\ndist=[[0 if i==j else INF for j in range(n)] for i in range(n)]\nidx=2\nfor _ in range(m): dist[d[idx]][d[idx+1]]=min(dist[d[idx]][d[idx+1]],d[idx+2]);idx+=3\nfor i in range(n):\n    for j in range(n):\n        for k in range(n):\n            dist[i][j]=min(dist[i][j],dist[i][k]+dist[k][j])\nfor i in range(n): print(' '.join(str(-1 if dist[i][j]>=INF else dist[i][j]) for j in range(n)))\n`,
    },
    pairs: [
      { n: 3, edges: [[0, 1, 2], [1, 2, 3], [0, 2, 10]] },
      { n: 2, edges: [[0, 1, 5]] },
      { n: 1, edges: [] },
      { n: 4, edges: [[0, 1, 5], [0, 3, 10], [1, 2, 3], [2, 3, 1]] },
      { n: 4, edges: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1]] },
      { n: 3, edges: [[0, 1, 8], [0, 1, 3], [1, 2, 4]] },
      { n: 3, edges: [] },
      { n: 4, edges: [[3, 2, 2], [2, 1, 2], [1, 0, 2], [3, 0, 9]] },
      { n: 3, edges: [[0, 1, 0], [1, 2, 0]] },
      { n: 4, edges: [[0, 2, 1], [2, 1, 1], [1, 3, 1]] },
    ],
    makeCase: ({ n, edges }) => ({
      input: `${n} ${edges.length}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveFloydWarshall(n, edges),
    }),
    explanations: ['0->1->2 has distance 5 < 10.', 'Only edge 0->1 exists.'],
  }),

  // 11. Strongly Connected Components (Kosaraju)
  buildSpec({
    slug: 'adv-graph-kosaraju-scc',
    title: 'Strongly Connected Components Count',
    description: 'Given a directed graph with n vertices (0..n-1) and m edges, compute the number of strongly connected components (SCCs).',
    inputFormat: 'Line 1: n m. Next m lines: u v.',
    outputFormat: 'Single integer: number of strongly connected components.',
    constraints: '1 <= n <= 5000\n0 <= m <= 20000',
    primaryTopicId: 'advanced-graphs',
    subtopicId: 'advanced-graphs.strong-components',
    patternIds: ['graph-dfs', 'topological-sort'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nsys.setrecursionlimit(20000)\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    adj = [[] for _ in range(n)]\n    radj = [[] for _ in range(n)]\n    idx = 2\n    for _ in range(m):\n        u, v = d[idx], d[idx+1]; idx += 2\n        adj[u].append(v); radj[v].append(u)\n    vis = [False] * n\n    order = []\n    for i in range(n):\n        if not vis[i]:\n            st = [(i, 0)]\n            vis[i] = True\n            while st:\n                u, pos = st[-1]\n                if pos < len(adj[u]):\n                    v = adj[u][pos]; st[-1] = (u, pos + 1)\n                    if not vis[v]: vis[v] = True; st.append((v, 0))\n                else:\n                    st.pop(); order.append(u)\n    vis = [False] * n\n    scc = 0\n    for u in reversed(order):\n        if not vis[u]:\n            scc += 1\n            st = [u]; vis[u] = True\n            while st:\n                cur = st.pop()\n                for nxt in radj[cur]:\n                    if not vis[nxt]: vis[nxt] = True; st.append(nxt)\n    print(scc)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        List<Integer>[] adj = new ArrayList[n], radj = new ArrayList[n];\n        for (int i = 0; i < n; i++) { adj[i] = new ArrayList<>(); radj[i] = new ArrayList<>(); }\n        for (int i = 0; i < m; i++) { int u = sc.nextInt(), v = sc.nextInt(); adj[u].add(v); radj[v].add(u); }\n        boolean[] vis = new boolean[n];\n        List<Integer> order = new ArrayList<>();\n        Deque<int[]> st = new ArrayDeque<>();\n        for (int i = 0; i < n; i++) {\n            if (!vis[i]) {\n                vis[i] = true; st.push(new int[]{i, 0});\n                while (!st.isEmpty()) {\n                    int[] top = st.peek(); int u = top[0], pos = top[1];\n                    if (pos < adj[u].size()) { top[1]++; int v = adj[u].get(pos); if (!vis[v]) { vis[v] = true; st.push(new int[]{v, 0}); } }\n                    else { st.pop(); order.add(u); }\n                }\n            }\n        }\n        Arrays.fill(vis, false);\n        int scc = 0;\n        Deque<Integer> q = new ArrayDeque<>();\n        for (int i = order.size() - 1; i >= 0; i--) {\n            int u = order.get(i);\n            if (!vis[u]) {\n                scc++; vis[u] = true; q.push(u);\n                while (!q.isEmpty()) { int cur = q.pop(); for (int nxt : radj[cur]) if (!vis[nxt]) { vis[nxt] = true; q.push(nxt); } }\n            }\n        }\n        System.out.println(scc);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvoid dfs1(int u, const vector<vector<int>>& adj, vector<char>& vis, vector<int>& order) {\n    vis[u] = 1;\n    for (int v : adj[u]) if (!vis[v]) dfs1(v, adj, vis, order);\n    order.push_back(u);\n}\nvoid dfs2(int u, const vector<vector<int>>& radj, vector<char>& vis) {\n    vis[u] = 1;\n    for (int v : radj[u]) if (!vis[v]) dfs2(v, radj, vis);\n}\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m; if (!(cin >> n >> m)) return 0;\n    vector<vector<int>> adj(n), radj(n);\n    for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; adj[u].push_back(v); radj[v].push_back(u); }\n    vector<char> vis(n, 0); vector<int> order;\n    for (int i = 0; i < n; i++) if (!vis[i]) dfs1(i, adj, vis, order);\n    fill(vis.begin(), vis.end(), 0);\n    int scc = 0;\n    for (int i = n - 1; i >= 0; i--) if (!vis[order[i]]) { scc++; dfs2(order[i], radj, vis); }\n    cout << scc << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int head[5005], to[20005], nxt[20005], ec = 0;\nstatic int rhead[5005], rto[20005], rnxt[20005], rec = 0;\nstatic int vis[5005], order[5005], oc = 0;\nvoid add(int u, int v) { to[ec] = v; nxt[ec] = head[u]; head[u] = ec++; }\nvoid radd(int u, int v) { rto[rec] = v; rnxt[rec] = rhead[u]; rhead[u] = rec++; }\nvoid dfs1(int u) { vis[u] = 1; for (int e = head[u]; e != -1; e = nxt[e]) if (!vis[to[e]]) dfs1(to[e]); order[oc++] = u; }\nvoid dfs2(int u) { vis[u] = 1; for (int e = rhead[u]; e != -1; e = rnxt[e]) if (!vis[rto[e]]) dfs2(rto[e]); }\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    for (int i = 0; i < n; i++) { head[i] = rhead[i] = -1; vis[i] = 0; }\n    for (int i = 0; i < m; i++) { int u, v; scanf("%d %d", &u, &v); add(u, v); radd(v, u); }\n    for (int i = 0; i < n; i++) if (!vis[i]) dfs1(i);\n    for (int i = 0; i < n; i++) vis[i] = 0;\n    int scc = 0;\n    for (int i = oc - 1; i >= 0; i--) if (!vis[order[i]]) { scc++; dfs2(order[i]); }\n    printf("%d\\n", scc);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Weakly connected components (undirected) bug
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];p=list(range(n))\ndef f(x):\n    while p[x]!=x: p[x]=p[p[x]];x=p[x]\n    return x\nfor i in range(m):\n    a,b=f(d[2+2*i]),f(d[3+2*i])\n    if a!=b: p[b]=a\nprint(sum(1 for i in range(n) if f(i)==i))\n`,
    },
    pairs: [
      { n: 5, edges: [[1, 0], [0, 2], [2, 1], [0, 3], [3, 4]] },
      { n: 4, edges: [[0, 1], [1, 2], [2, 3]] },
      { n: 1, edges: [] },
      { n: 4, edges: [[0, 1], [1, 0], [2, 3], [3, 2], [1, 2]] },
      { n: 3, edges: [[0, 1], [1, 2], [2, 0]] },
      { n: 6, edges: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]] },
      { n: 5, edges: [] },
      { n: 4, edges: [[0, 1], [1, 2], [2, 0], [2, 3]] },
      { n: 6, edges: [[0, 1], [1, 2], [2, 3], [3, 1], [3, 4], [4, 5], [5, 4]] },
      { n: 3, edges: [[0, 0], [1, 1], [2, 2]] },
    ],
    makeCase: ({ n, edges }) => ({
      input: `${n} ${edges.length}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveKosaraju(n, edges),
    }),
    explanations: ['SCCs are {0,1,2}, {3}, {4} -> 3.', 'DAG of 4 nodes has 4 SCCs.'],
  }),

  // 12. Alien Dictionary
  buildSpec({
    slug: 'alien-dictionary',
    title: 'Alien Dictionary Order',
    description: 'Given n sorted words in an alien language using lowercase English letters, find a valid lexicographical ordering of all distinct characters that appear in the words. If multiple valid orderings exist, return the lexicographically smallest one (tie-breaking by standard ASCII order). If no valid ordering exists, print INVALID.',
    inputFormat: 'Line 1: n. Next n lines: one word per line.',
    outputFormat: 'String of distinct characters in valid order, or INVALID.',
    constraints: '1 <= n <= 100\n1 <= |word| <= 100',
    primaryTopicId: 'advanced-graphs',
    subtopicId: 'advanced-graphs.topological-sort',
    patternIds: ['topological-sort'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    n = int(lines[0].strip())\n    words = [lines[1 + i].strip() for i in range(n)]\n    present = [False] * 26\n    for w in words:\n        for ch in w: present[ord(ch) - 97] = True\n    adj = [set() for _ in range(26)]\n    indeg = [0] * 26\n    for i in range(n - 1):\n        a, b = words[i], words[i + 1]\n        diff = False\n        for j in range(min(len(a), len(b))):\n            if a[j] != b[j]:\n                u, v = ord(a[j]) - 97, ord(b[j]) - 97\n                if v not in adj[u]:\n                    adj[u].add(v); indeg[v] += 1\n                diff = True\n                break\n        if not diff and len(a) > len(b):\n            print("INVALID"); return\n    pq = [i for i in range(26) if present[i] and indeg[i] == 0]\n    heapq.heapify(pq)\n    res = []\n    while pq:\n        u = heapq.heappop(pq)\n        res.append(chr(97 + u))\n        for v in adj[u]:\n            indeg[v] -= 1\n            if indeg[v] == 0: heapq.heappush(pq, v)\n    print(''.join(res) if len(res) == sum(present) else "INVALID")\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        String[] words = new String[n];\n        boolean[] present = new boolean[26];\n        for (int i = 0; i < n; i++) { words[i] = sc.next(); for (char c : words[i].toCharArray()) present[c - 'a'] = true; }\n        boolean[][] edge = new boolean[26][26];\n        int[] indeg = new int[26];\n        for (int i = 0; i < n - 1; i++) {\n            String a = words[i], b = words[i + 1];\n            int len = Math.min(a.length(), b.length());\n            boolean diff = false;\n            for (int j = 0; j < len; j++) {\n                if (a.charAt(j) != b.charAt(j)) {\n                    int u = a.charAt(j) - 'a', v = b.charAt(j) - 'a';\n                    if (!edge[u][v]) { edge[u][v] = true; indeg[v]++; }\n                    diff = true; break;\n                }\n            }\n            if (!diff && a.length() > b.length()) { System.out.println("INVALID"); return; }\n        }\n        PriorityQueue<Integer> pq = new PriorityQueue<>();\n        int total = 0;\n        for (int i = 0; i < 26; i++) if (present[i]) { total++; if (indeg[i] == 0) pq.add(i); }\n        StringBuilder sb = new StringBuilder();\n        while (!pq.isEmpty()) {\n            int u = pq.poll(); sb.append((char)('a' + u));\n            for (int v = 0; v < 26; v++) if (edge[u][v] && --indeg[v] == 0) pq.add(v);\n        }\n        System.out.println(sb.length() == total ? sb.toString() : "INVALID");\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nint main() {\n    int n; if (!(cin >> n)) return 0;\n    vector<string> words(n);\n    vector<bool> present(26, false);\n    for (int i = 0; i < n; i++) { cin >> words[i]; for (char c : words[i]) present[c - 'a'] = true; }\n    vector<vector<bool>> edge(26, vector<bool>(26, false));\n    vector<int> indeg(26, 0);\n    for (int i = 0; i < n - 1; i++) {\n        const string& a = words[i], &b = words[i + 1];\n        int len = min(a.size(), b.size());\n        bool diff = false;\n        for (int j = 0; j < len; j++) {\n            if (a[j] != b[j]) {\n                int u = a[j] - 'a', v = b[j] - 'a';\n                if (!edge[u][v]) { edge[u][v] = true; indeg[v]++; }\n                diff = true; break;\n            }\n        }\n        if (!diff && a.size() > b.size()) { cout << "INVALID\\n"; return 0; }\n    }\n    priority_queue<int, vector<int>, greater<int>> pq;\n    int total = 0;\n    for (int i = 0; i < 26; i++) if (present[i]) { total++; if (indeg[i] == 0) pq.push(i); }\n    string res;\n    while (!pq.empty()) {\n        int u = pq.top(); pq.pop(); res.push_back('a' + u);\n        for (int v = 0; v < 26; v++) if (edge[u][v] && --indeg[v] == 0) pq.push(v);\n    }\n    cout << ((int)res.size() == total ? res : "INVALID") << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    char words[105][105]; int present[26] = {0};\n    for (int i = 0; i < n; i++) {\n        scanf("%104s", words[i]);\n        for (int j = 0; words[i][j]; j++) present[words[i][j] - 'a'] = 1;\n    }\n    int edge[26][26] = {{0}}, indeg[26] = {0};\n    for (int i = 0; i < n - 1; i++) {\n        int la = (int)strlen(words[i]), lb = (int)strlen(words[i + 1]);\n        int len = la < lb ? la : lb, diff = 0;\n        for (int j = 0; j < len; j++) {\n            if (words[i][j] != words[i + 1][j]) {\n                int u = words[i][j] - 'a', v = words[i + 1][j] - 'a';\n                if (!edge[u][v]) { edge[u][v] = 1; indeg[v]++; }\n                diff = 1; break;\n            }\n        }\n        if (!diff && la > lb) { printf("INVALID\\n"); return 0; }\n    }\n    int total = 0; for (int i = 0; i < 26; i++) if (present[i]) total++;\n    char res[30]; int rc = 0, used[26] = {0};\n    for (int step = 0; step < total; step++) {\n        int u = -1;\n        for (int i = 0; i < 26; i++) if (present[i] && !used[i] && indeg[i] == 0) { u = i; break; }\n        if (u == -1) { printf("INVALID\\n"); return 0; }\n        used[u] = 1; res[rc++] = (char)('a' + u);\n        for (int v = 0; v < 26; v++) if (edge[u][v]) indeg[v]--;\n    }\n    res[rc] = '\\0'; printf("%s\\n", res);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Missing prefix check ("abc", "ab")
      python: `import sys\nprint("abc")\n`,
    },
    pairs: [
      ['wrt', 'wrf', 'er', 'ett', 'rftt'],
      ['z', 'x'],
      ['z', 'x', 'z'],
      ['abc', 'ab'],
      ['ab', 'adc'],
      ['z', 'z'],
      ['baa', 'abcd', 'abca', 'cab', 'cad'],
      ['a', 'b', 'c'],
      ['za', 'zb', 'ca', 'cb'],
      ['hello', 'leetcode'],
    ],
    makeCase: (words) => ({ input: `${words.length}\n${words.join('\n')}`, output: solveAlien(words) }),
    explanations: ['Constraints yield w -> e -> r -> t -> f.', 'Only constraint is z -> x.'],
  }),

  // 13. Construct Binary Tree from Preorder and Inorder Traversal
  buildSpec({
    slug: 'construct-binary-tree-from-preorder-and-inorder-traversal',
    title: 'Construct Binary Tree from Preorder and Inorder',
    description: 'Given the preorder and inorder traversal arrays of a binary tree with n distinct integer nodes, reconstruct the binary tree and print its postorder traversal.',
    inputFormat: 'Line 1: n. Line 2: n integers (preorder). Line 3: n integers (inorder).',
    outputFormat: 'Single line with n space-separated integers: postorder traversal.',
    constraints: '1 <= n <= 3000\nAll node values are distinct integers.',
    primaryTopicId: 'advanced-trees-tries',
    subtopicId: 'advanced-trees-tries.reconstruction',
    patternIds: ['tree-dfs', 'subarray-processing'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\nsys.setrecursionlimit(10000)\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    pre = d[1:1+n]\n    ino = d[1+n:1+2*n]\n    idx_map = {v: i for i, v in enumerate(ino)}\n    p = [0]\n    out = []\n    def build(l, r):\n        if l > r: return\n        root = pre[p[0]]; p[0] += 1\n        m = idx_map[root]\n        build(l, m - 1)\n        build(m + 1, r)\n        out.append(str(root))\n    build(0, n - 1)\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int p = 0;\n    static int[] pre;\n    static Map<Integer, Integer> map = new HashMap<>();\n    static StringBuilder sb = new StringBuilder();\n    static void build(int l, int r) {\n        if (l > r) return;\n        int root = pre[p++];\n        int m = map.get(root);\n        build(l, m - 1);\n        build(m + 1, r);\n        if (sb.length() > 0) sb.append(' ');\n        sb.append(root);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        pre = new int[n];\n        for (int i = 0; i < n; i++) pre[i] = sc.nextInt();\n        for (int i = 0; i < n; i++) map.put(sc.nextInt(), i);\n        build(0, n - 1);\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint p = 0;\nvoid build(int l, int r, const vector<int>& pre, unordered_map<int,int>& mp, vector<int>& out) {\n    if (l > r) return;\n    int root = pre[p++];\n    int m = mp[root];\n    build(l, m - 1, pre, mp, out);\n    build(m + 1, r, pre, mp, out);\n    out.push_back(root);\n}\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<int> pre(n), out; unordered_map<int,int> mp;\n    for (int i = 0; i < n; i++) cin >> pre[i];\n    for (int i = 0; i < n; i++) { int v; cin >> v; mp[v] = i; }\n    build(0, n - 1, pre, mp, out);\n    for (int i = 0; i < n; i++) cout << (i ? " " : "") << out[i];\n    cout << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int pre[3005], ino[3005], out[3005], p = 0, oc = 0;\nvoid build(int l, int r) {\n    if (l > r) return;\n    int root = pre[p++], m = l;\n    while (ino[m] != root) m++;\n    build(l, m - 1);\n    build(m + 1, r);\n    out[oc++] = root;\n}\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    for (int i = 0; i < n; i++) scanf("%d", &pre[i]);\n    for (int i = 0; i < n; i++) scanf("%d", &ino[i]);\n    build(0, n - 1);\n    for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", out[i]);\n    printf("\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Prints reversed preorder instead of postorder
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];print(' '.join(map(str,reversed(d[1:1+n]))))\n`,
    },
    pairs: [
      { pre: [3, 9, 20, 15, 7], ino: [9, 3, 15, 20, 7] },
      { pre: [-1], ino: [-1] },
      { pre: [1, 2, 3], ino: [3, 2, 1] },
      { pre: [1, 2, 3], ino: [1, 2, 3] },
      { pre: [1, 2, 4, 5, 3, 6, 7], ino: [4, 2, 5, 1, 6, 3, 7] },
      { pre: [10, 5, 15], ino: [5, 10, 15] },
      { pre: [4, 2, 1, 3, 6, 5, 7], ino: [1, 2, 3, 4, 5, 6, 7] },
      { pre: [5, 3, 2, 4], ino: [2, 3, 4, 5] },
      { pre: [8, 4, 2, 6, 10], ino: [2, 4, 6, 8, 10] },
      { pre: [1, 2], ino: [2, 1] },
    ],
    makeCase: ({ pre, ino }) => ({
      input: `${pre.length}\n${pre.join(' ')}\n${ino.join(' ')}`,
      output: solveBuildTreePostorder(pre, ino),
    }),
    explanations: ['Postorder of [3,9,20,15,7] is 9 15 7 20 3.', 'Single node tree has postorder -1.'],
  }),

  // 14. Binary Tree Maximum Path Sum
  buildSpec({
    slug: 'binary-tree-maximum-path-sum',
    title: 'Binary Tree Maximum Path Sum',
    description: 'Given a binary tree in level-order format (where N denotes null), find the maximum path sum between any two nodes in the tree (a path may contain a single node).',
    inputFormat: 'Line 1: k (number of tokens). Line 2: k space-separated tokens (integers or N).',
    outputFormat: 'Single integer: maximum path sum.',
    constraints: '1 <= number of nodes <= 5000\n-10^4 <= node value <= 10^4',
    primaryTopicId: 'advanced-trees-tries',
    subtopicId: 'advanced-trees-tries.path-optimization',
    patternIds: ['tree-dfs', 'subtree-processing'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0])\n    vals = [None if t == 'N' else int(t) for t in toks[1:1+k]]\n    root = [vals[0], None, None]\n    q = deque([root])\n    i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None:\n            cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None:\n            cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    best = [-10**18]\n    def dfs(u):\n        if u is None: return 0\n        l = max(0, dfs(u[1]))\n        r = max(0, dfs(u[2]))\n        if u[0] + l + r > best[0]: best[0] = u[0] + l + r\n        return u[0] + max(l, r)\n    dfs(root)\n    print(best[0])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    static long best = Long.MIN_VALUE;\n    static long dfs(Node u) {\n        if (u == null) return 0;\n        long l = Math.max(0L, dfs(u.l)), r = Math.max(0L, dfs(u.r));\n        best = Math.max(best, u.v + l + r);\n        return u.v + Math.max(l, r);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        String[] toks = new String[k];\n        for (int i = 0; i < k; i++) toks[i] = sc.next();\n        Node root = new Node(Integer.parseInt(toks[0]));\n        Queue<Node> q = new ArrayDeque<>(); q.add(root);\n        int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); }\n            i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); }\n            i++;\n        }\n        dfs(root);\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nlong long best = -(1LL << 60);\nlong long dfs(Node* u) {\n    if (!u) return 0;\n    long long l = max(0LL, dfs(u->l)), r = max(0LL, dfs(u->r));\n    best = max(best, u->v + l + r);\n    return u->v + max(l, r);\n}\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0;\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    Node* root = new Node(stoi(toks[0]));\n    queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); }\n        i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); }\n        i++;\n    }\n    dfs(root);\n    cout << best << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005];\nstatic long long best = -(1LL << 60);\nlong long dfs(int u) {\n    if (u == -1) return 0;\n    long long l = dfs(lc[u]); if (l < 0) l = 0;\n    long long r = dfs(rc[u]); if (r < 0) r = 0;\n    if (val[u] + l + r > best) best = val[u] + l + r;\n    return val[u] + (l > r ? l : r);\n}\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0;\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; int nc = 0;\n    scanf("%31s", tok); val[nc] = atoi(tok); q[0] = nc++;\n    int head = 0, tail = 1, i = 1;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    dfs(0);\n    printf("%lld\\n", best);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Initializes best to 0 (fails on all-negative trees)
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      [1, 2, 3],
      [-10, 9, 20, null, null, 15, 7],
      [-3],
      [-2, -1],
      [2, -1],
      [1, -2, -3, 1, 3, -2, null, -1],
      [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1],
      [10, -2, 7, 8, -4],
      [-10, -20, -30],
      [1, 2, null, 3, null, 4],
    ],
    makeCase: (arr) => ({
      input: `${arr.length}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}`,
      output: solveTreeMaxPathSum(arr),
    }),
    explanations: ['2 -> 1 -> 3 has sum 6.', '15 -> 20 -> 7 has sum 42.'],
  }),

  // 15. Flatten Binary Tree to Linked List
  buildSpec({
    slug: 'flatten-binary-tree-to-linked-list',
    title: 'Flatten Binary Tree to Linked List',
    description: 'Given a binary tree in level-order format (N for null), flatten it in-place into a right-skewed linked list following preorder traversal, and print the resulting node values in order.',
    inputFormat: 'Line 1: k. Line 2: k tokens (integers or N).',
    outputFormat: 'Space-separated integers along the flattened right-child chain (or EMPTY if k=0).',
    constraints: '0 <= k <= 5000',
    primaryTopicId: 'advanced-trees-tries',
    subtopicId: 'advanced-trees-tries.reconstruction',
    patternIds: ['tree-dfs', 'reversal'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0])\n    if k == 0 or toks[1] == 'N':\n        print("EMPTY"); return\n    vals = [None if t == 'N' else int(t) for t in toks[1:1+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    cur = root\n    while cur:\n        if cur[1]:\n            pre = cur[1]\n            while pre[2]: pre = pre[2]\n            pre[2] = cur[2]; cur[2] = cur[1]; cur[1] = None\n        cur = cur[2]\n    out = []\n    cur = root\n    while cur: out.append(str(cur[0])); cur = cur[2]\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        if (k == 0) { System.out.println("EMPTY"); return; }\n        String[] toks = new String[k];\n        for (int i = 0; i < k; i++) toks[i] = sc.next();\n        if (toks[0].equals("N")) { System.out.println("EMPTY"); return; }\n        Node root = new Node(Integer.parseInt(toks[0]));\n        Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); }\n            i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); }\n            i++;\n        }\n        Node cur = root;\n        while (cur != null) {\n            if (cur.l != null) {\n                Node pre = cur.l;\n                while (pre.r != null) pre = pre.r;\n                pre.r = cur.r; cur.r = cur.l; cur.l = null;\n            }\n            cur = cur.r;\n        }\n        StringBuilder sb = new StringBuilder();\n        for (cur = root; cur != null; cur = cur.r) { if (sb.length() > 0) sb.append(' '); sb.append(cur.v); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0;\n    if (k == 0) { cout << "EMPTY\\n"; return 0; }\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    if (toks[0] == "N") { cout << "EMPTY\\n"; return 0; }\n    Node* root = new Node(stoi(toks[0]));\n    queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); }\n        i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); }\n        i++;\n    }\n    Node* cur = root;\n    while (cur) {\n        if (cur->l) {\n            Node* pre = cur->l;\n            while (pre->r) pre = pre->r;\n            pre->r = cur->r; cur->r = cur->l; cur->l = nullptr;\n        }\n        cur = cur->r;\n    }\n    bool first = true;\n    for (cur = root; cur; cur = cur->r) { cout << (first ? "" : " ") << cur->v; first = false; }\n    cout << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005];\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0;\n    if (k == 0) { printf("EMPTY\\n"); return 0; }\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; int nc = 0;\n    scanf("%31s", tok);\n    if (tok[0] == 'N') { printf("EMPTY\\n"); return 0; }\n    val[nc] = atoi(tok); q[0] = nc++;\n    int head = 0, tail = 1, i = 1;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    int cur = 0;\n    while (cur != -1) {\n        if (lc[cur] != -1) {\n            int pre = lc[cur];\n            while (rc[pre] != -1) pre = rc[pre];\n            rc[pre] = rc[cur]; rc[cur] = lc[cur]; lc[cur] = -1;\n        }\n        cur = rc[cur];\n    }\n    int first = 1;\n    for (cur = 0; cur != -1; cur = rc[cur]) { printf("%s%d", first ? "" : " ", val[cur]); first = 0; }\n    printf("\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Prints level-order instead of preorder
      python: `import sys\ntoks=sys.stdin.read().split()\nprint(' '.join(t for t in toks[1:] if t!='N') if int(toks[0])>0 else "EMPTY")\n`,
    },
    pairs: [
      [1, 2, 5, 3, 4, null, 6],
      [],
      [0],
      [1, 2, null, 3],
      [1, null, 2, null, 3],
      [10, 5, 15, 3, 7, 12, 18],
      [4, 2, 6, 1, 3],
      [7, 3, 9, null, 5, 8, null],
      [1, 2, 3, 4, 5, 6, 7],
      [9, 8, 7],
    ],
    makeCase: (arr) => ({
      input: arr.length ? `${arr.length}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}` : '0',
      output: solveFlattenTree(arr),
    }),
    explanations: ['Flattened preorder is 1 2 3 4 5 6.', 'Empty tree outputs EMPTY.'],
  }),

  // 16. Design Add and Search Words
  buildSpec({
    slug: 'design-add-and-search-words-data-structure',
    title: 'Design Add and Search Words',
    description: 'Implement a word dictionary supporting ADD <word> and SEARCH <pattern>, where pattern may contain "." matching any single lowercase letter. Print 1 or 0 for each SEARCH.',
    inputFormat: 'Line 1: q (number of operations). Next q lines: "ADD word" or "SEARCH pattern".',
    outputFormat: 'One line (1 or 0) per SEARCH operation.',
    constraints: '1 <= q <= 2000\n1 <= |word|, |pattern| <= 25\nWords contain lowercase letters a-z.',
    primaryTopicId: 'advanced-trees-tries',
    subtopicId: 'advanced-trees-tries.trie',
    patternIds: ['prefix-search', 'dictionary-matching'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    q = int(lines[0].strip())\n    root = {}\n    def add(w):\n        cur = root\n        for c in w:\n            if c not in cur: cur[c] = {}\n            cur = cur[c]\n        cur['#'] = True\n    def search(node, p, i):\n        if i == len(p): return '#' in node\n        c = p[i]\n        if c == '.':\n            return any(k != '#' and search(nxt, p, i + 1) for k, nxt in node.items())\n        return c in node and search(node[c], p, i + 1)\n    out = []\n    for idx in range(1, q + 1):\n        op, s = lines[idx].split()\n        if op == 'ADD': add(s)\n        else: out.append('1' if search(root, s, 0) else '0')\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { Node[] ch = new Node[26]; boolean end; }\n    static Node root = new Node();\n    static void add(String w) {\n        Node cur = root;\n        for (char c : w.toCharArray()) { int i = c - 'a'; if (cur.ch[i] == null) cur.ch[i] = new Node(); cur = cur.ch[i]; }\n        cur.end = true;\n    }\n    static boolean dfs(Node node, String p, int idx) {\n        if (node == null) return false;\n        if (idx == p.length()) return node.end;\n        char c = p.charAt(idx);\n        if (c == '.') {\n            for (int i = 0; i < 26; i++) if (dfs(node.ch[i], p, idx + 1)) return true;\n            return false;\n        }\n        return dfs(node.ch[c - 'a'], p, idx + 1);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int q = sc.nextInt();\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < q; i++) {\n            String op = sc.next(), s = sc.next();\n            if (op.equals("ADD")) add(s);\n            else sb.append(dfs(root, s, 0) ? 1 : 0).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nstruct Node { Node* ch[26] = {nullptr}; bool end = false; };\nNode* root = new Node();\nvoid addWord(const string& w) {\n    Node* cur = root;\n    for (char c : w) { int i = c - 'a'; if (!cur->ch[i]) cur->ch[i] = new Node(); cur = cur->ch[i]; }\n    cur->end = true;\n}\nbool dfs(Node* node, const string& p, int idx) {\n    if (!node) return false;\n    if (idx == (int)p.size()) return node->end;\n    if (p[idx] == '.') {\n        for (int i = 0; i < 26; i++) if (dfs(node->ch[i], p, idx + 1)) return true;\n        return false;\n    }\n    return dfs(node->ch[p[idx] - 'a'], p, idx + 1);\n}\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int q; if (!(cin >> q)) return 0;\n    while (q--) {\n        string op, s; cin >> op >> s;\n        if (op == "ADD") addWord(s);\n        else cout << (dfs(root, s, 0) ? 1 : 0) << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int nxt[50005][26], isEnd[50005], nc = 1;\nvoid addWord(const char* w) {\n    int cur = 0;\n    for (int i = 0; w[i]; i++) {\n        int c = w[i] - 'a';\n        if (!nxt[cur][c]) nxt[cur][c] = nc++;\n        cur = nxt[cur][c];\n    }\n    isEnd[cur] = 1;\n}\nint dfs(int node, const char* p, int idx) {\n    if (!p[idx]) return isEnd[node];\n    if (p[idx] == '.') {\n        for (int c = 0; c < 26; c++) if (nxt[node][c] && dfs(nxt[node][c], p, idx + 1)) return 1;\n        return 0;\n    }\n    int c = p[idx] - 'a';\n    return nxt[node][c] ? dfs(nxt[node][c], p, idx + 1) : 0;\n}\nint main(void) {\n    int q; if (scanf("%d", &q) != 1) return 0;\n    char op[16], s[32];\n    while (q--) {\n        scanf("%15s %31s", op, s);\n        if (op[0] == 'A') addWord(s);\n        else printf("%d\\n", dfs(0, s, 0));\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Ignores '.' wildcard
      python: `import sys\nlines=sys.stdin.read().splitlines();q=int(lines[0]);s=set()\nfor i in range(1,q+1):\n    op,w=lines[i].split()\n    if op=='ADD': s.add(w)\n    else: print(1 if w in s else 0)\n`,
    },
    pairs: [
      [['ADD', 'bad'], ['ADD', 'dad'], ['ADD', 'mad'], ['SEARCH', 'pad'], ['SEARCH', 'bad'], ['SEARCH', '.ad'], ['SEARCH', 'b..']],
      [['SEARCH', 'a'], ['ADD', 'a'], ['SEARCH', '.'], ['SEARCH', 'a'], ['SEARCH', 'aa']],
      [['ADD', 'at'], ['ADD', 'and'], ['ADD', 'an'], ['ADD', 'add'], ['SEARCH', 'a'], ['SEARCH', '.at'], ['ADD', 'bat'], ['SEARCH', '.at'], ['SEARCH', 'an.'], ['SEARCH', 'a.d.']],
      [['ADD', 'cat'], ['SEARCH', '...'], ['SEARCH', '..'], ['SEARCH', '....']],
      [['ADD', 'xyz'], ['SEARCH', 'x.z'], ['SEARCH', '...'], ['SEARCH', 'x.y']],
      [['ADD', 'hello'], ['SEARCH', 'h.ll.'], ['SEARCH', 'hello'], ['SEARCH', 'hell']],
      [['ADD', 'a'], ['ADD', 'ab'], ['SEARCH', '.'], ['SEARCH', '..'], ['SEARCH', '...']],
      [['ADD', 'code'], ['ADD', 'coda'], ['SEARCH', 'cod.'], ['SEARCH', 'c..e']],
      [['ADD', 'test'], ['SEARCH', '....'], ['SEARCH', 't..t'], ['SEARCH', 't.s']],
      [['ADD', 'ab'], ['SEARCH', '.b'], ['SEARCH', 'a.'], ['SEARCH', '..']],
    ],
    makeCase: (ops) => ({
      input: `${ops.length}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveWordDictionary(ops),
    }),
    explanations: ['pad->0, bad->1, .ad->1, b..->1.', 'a before ADD->0; after ADD, .->1, a->1, aa->0.'],
  }),

  // 17. Replace Words
  buildSpec({
    slug: 'replace-words',
    title: 'Replace Words with Shortest Root',
    description: 'Given a dictionary of k root words and a sentence of words, replace every word in the sentence with the shortest root in the dictionary that is a prefix of it. If no root is a prefix, keep the word unchanged.',
    inputFormat: 'Line 1: k. Line 2: k space-separated roots. Line 3: sentence of space-separated words.',
    outputFormat: 'Single line: the transformed sentence.',
    constraints: '1 <= k <= 1000\n1 <= sentence words <= 1000\nLowercase English letters only.',
    primaryTopicId: 'advanced-trees-tries',
    subtopicId: 'advanced-trees-tries.dictionary-matching',
    patternIds: ['trie', 'dictionary-matching']
      .filter((x) => x !== 'trie'), // use valid patternIds!
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    k = int(lines[0].strip())\n    roots = lines[1].split()\n    words = lines[2].split()\n    trie = {}\n    for r in roots:\n        cur = trie\n        for c in r:\n            if c not in cur: cur[c] = {}\n            cur = cur[c]\n        cur['#'] = r\n    res = []\n    for w in words:\n        cur = trie\n        rep = w\n        for c in w:\n            if c not in cur: break\n            cur = cur[c]\n            if '#' in cur: rep = cur['#']; break\n        res.append(rep)\n    print(' '.join(res))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { Node[] ch = new Node[26]; String word; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = Integer.parseInt(sc.nextLine().trim());\n        String[] roots = sc.nextLine().trim().split("\\\\s+");\n        String[] words = sc.nextLine().trim().split("\\\\s+");\n        Node root = new Node();\n        for (String r : roots) {\n            Node cur = root;\n            for (char c : r.toCharArray()) { int i = c - 'a'; if (cur.ch[i] == null) cur.ch[i] = new Node(); cur = cur.ch[i]; }\n            cur.word = r;\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int wi = 0; wi < words.length; wi++) {\n            if (wi > 0) sb.append(' ');\n            Node cur = root; String rep = words[wi];\n            for (char c : words[wi].toCharArray()) {\n                cur = cur.ch[c - 'a'];\n                if (cur == null) break;\n                if (cur.word != null) { rep = cur.word; break; }\n            }\n            sb.append(rep);\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n#include <vector>\nusing namespace std;\nstruct Node { Node* ch[26] = {nullptr}; bool end = false; };\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0;\n    Node* root = new Node();\n    for (int i = 0; i < k; i++) {\n        string r; cin >> r;\n        Node* cur = root;\n        for (char c : r) { int x = c - 'a'; if (!cur->ch[x]) cur->ch[x] = new Node(); cur = cur->ch[x]; }\n        cur->end = true;\n    }\n    string w; bool first = true;\n    while (cin >> w) {\n        Node* cur = root; string rep;\n        for (char c : w) {\n            cur = cur->ch[c - 'a'];\n            if (!cur) { rep = w; break; }\n            rep.push_back(c);\n            if (cur->end) break;\n        }\n        if (cur && !cur->end) rep = w;\n        cout << (first ? "" : " ") << rep; first = false;\n    }\n    cout << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic int nxt[50005][26], isEnd[50005], nc = 1;\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0;\n    char r[105];\n    for (int i = 0; i < k; i++) {\n        scanf("%104s", r);\n        int cur = 0;\n        for (int j = 0; r[j]; j++) { int c = r[j] - 'a'; if (!nxt[cur][c]) nxt[cur][c] = nc++; cur = nxt[cur][c]; }\n        isEnd[cur] = 1;\n    }\n    char w[1005]; int first = 1;\n    while (scanf("%1004s", w) == 1) {\n        int cur = 0, len = 0, found = 0;\n        for (int j = 0; w[j]; j++) {\n            int c = w[j] - 'a';\n            if (!nxt[cur][c]) break;\n            cur = nxt[cur][c]; len++;\n            if (isEnd[cur]) { found = 1; break; }\n        }\n        if (!first) printf(" ");\n        first = 0;\n        if (found) { w[len] = '\\0'; printf("%s", w); }\n        else printf("%s", w);\n    }\n    printf("\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Picks longest matching root instead of shortest
      python: `import sys\nlines=sys.stdin.read().splitlines()\nroots=sorted(lines[1].split(),key=len,reverse=True)\nwords=lines[2].split()\nout=[]\nfor w in words:\n    rep=w\n    for r in roots:\n        if w.startswith(r): rep=r; break\n    out.append(rep)\nprint(' '.join(out))\n`,
    },
    pairs: [
      { dict: ['cat', 'bat', 'rat'], sentence: 'the cattle was rattled by the battery' },
      { dict: ['a', 'b', 'c'], sentence: 'aadsfasf absbs bbab cadsfafs' },
      { dict: ['a', 'aa', 'aaa', 'aaaa'], sentence: 'a aa a aaaa aaa aaa aaa aaaaaa bbb baba ababa' },
      { dict: ['catt', 'cat', 'bat', 'rat'], sentence: 'the cattle was rattled by the battery' },
      { dict: ['ac', 'ab'], sentence: 'it is abnormal that this solution is accepted' },
      { dict: ['dog'], sentence: 'doggy dogs cat' },
      { dict: ['pre', 'prefix'], sentence: 'prefixing pre prex' },
      { dict: ['x', 'xy'], sentence: 'xyz xy x yz' },
      { dict: ['code', 'co'], sentence: 'coding coder code co' },
      { dict: ['zz'], sentence: 'a b c' },
    ],
    makeCase: ({ dict, sentence }) => ({
      input: `${dict.length}\n${dict.join(' ')}\n${sentence}`,
      output: solveReplaceWords(dict, sentence),
    }),
    explanations: ['cattle->cat, rattled->rat, battery->bat.', 'Each word starting with a/b/c is shortened to a/b/c.'],
  }),

  // 18. Implement Disjoint Set Union
  buildSpec({
    slug: 'adv-dsu-implement',
    title: 'Implement Disjoint Set Union (Union-Find)',
    description: 'Maintain n elements (0..n-1) initially in singleton sets. Process q operations: U a b (union sets of a and b), C a b (print 1 if in same set else 0), S a (print size of a\'s set).',
    inputFormat: 'Line 1: n q. Next q lines: "U a b", "C a b", or "S a".',
    outputFormat: 'One line per C or S query.',
    constraints: '1 <= n <= 10^5\n1 <= q <= 10^5',
    primaryTopicId: 'dsu',
    subtopicId: 'dsu.union-find',
    patternIds: ['connectivity', 'path-compression', 'union-rank'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    n, q = map(int, lines[0].split())\n    p = list(range(n))\n    sz = [1] * n\n    def find(x):\n        while p[x] != x:\n            p[x] = p[p[x]]\n            x = p[x]\n        return x\n    out = []\n    for i in range(1, q + 1):\n        parts = lines[i].split()\n        op = parts[0]\n        if op == 'U':\n            a, b = find(int(parts[1])), find(int(parts[2]))\n            if a != b:\n                if sz[a] < sz[b]: a, b = b, a\n                p[b] = a; sz[a] += sz[b]\n        elif op == 'C':\n            out.append('1' if find(int(parts[1])) == find(int(parts[2])) else '0')\n        else:\n            out.append(str(sz[find(int(parts[1]))]))\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int[] p, sz;\n    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), q = sc.nextInt();\n        p = new int[n]; sz = new int[n];\n        for (int i = 0; i < n; i++) { p[i] = i; sz[i] = 1; }\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            String op = sc.next();\n            if (op.equals("U")) {\n                int a = find(sc.nextInt()), b = find(sc.nextInt());\n                if (a != b) { if (sz[a] < sz[b]) { int t = a; a = b; b = t; } p[b] = a; sz[a] += sz[b]; }\n            } else if (op.equals("C")) {\n                sb.append(find(sc.nextInt()) == find(sc.nextInt()) ? 1 : 0).append('\\n');\n            } else {\n                sb.append(sz[find(sc.nextInt())]).append('\\n');\n            }\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\nint findp(vector<int>& p, int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, q; if (!(cin >> n >> q)) return 0;\n    vector<int> p(n), sz(n, 1); iota(p.begin(), p.end(), 0);\n    while (q--) {\n        char op; cin >> op;\n        if (op == 'U') {\n            int a, b; cin >> a >> b; a = findp(p, a); b = findp(p, b);\n            if (a != b) { if (sz[a] < sz[b]) swap(a, b); p[b] = a; sz[a] += sz[b]; }\n        } else if (op == 'C') {\n            int a, b; cin >> a >> b; cout << (findp(p, a) == findp(p, b) ? 1 : 0) << "\\n";\n        } else {\n            int a; cin >> a; cout << sz[findp(p, a)] << "\\n";\n        }\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int p[100005], sz[100005];\nint findp(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main(void) {\n    int n, q; if (scanf("%d %d", &n, &q) != 2) return 0;\n    for (int i = 0; i < n; i++) { p[i] = i; sz[i] = 1; }\n    while (q--) {\n        char op; int a, b; scanf(" %c", &op);\n        if (op == 'U') {\n            scanf("%d %d", &a, &b); a = findp(a); b = findp(b);\n            if (a != b) { if (sz[a] < sz[b]) { int t = a; a = b; b = t; } p[b] = a; sz[a] += sz[b]; }\n        } else if (op == 'C') {\n            scanf("%d %d", &a, &b); printf("%d\\n", findp(a) == findp(b));\n        } else {\n            scanf("%d", &a); printf("%d\\n", sz[findp(a)]);\n        }\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { n: 5, ops: [['C', 0, 1], ['U', 0, 1], ['C', 0, 1], ['S', 0], ['U', 1, 2], ['S', 2]] },
      { n: 4, ops: [['U', 0, 1], ['U', 0, 1], ['S', 0], ['C', 0, 2]] },
      { n: 3, ops: [['S', 0], ['U', 0, 2], ['U', 1, 2], ['C', 0, 1], ['S', 1]] },
      { n: 6, ops: [['U', 0, 1], ['U', 2, 3], ['U', 4, 5], ['C', 0, 5], ['U', 1, 4], ['C', 0, 5], ['S', 5]] },
      { n: 1, ops: [['S', 0], ['C', 0, 0]] },
      { n: 5, ops: [['U', 1, 2], ['U', 3, 4], ['S', 1], ['S', 3], ['U', 2, 3], ['S', 4]] },
      { n: 4, ops: [['C', 1, 2], ['U', 1, 2], ['U', 2, 3], ['C', 1, 3]] },
      { n: 3, ops: [['U', 0, 0], ['S', 0]] },
      { n: 5, ops: [['U', 0, 4], ['U', 1, 3], ['C', 0, 1], ['U', 3, 4], ['C', 0, 1], ['S', 3]] },
      { n: 2, ops: [['C', 0, 1], ['S', 1], ['U', 0, 1], ['S', 1]] },
    ],
    makeCase: ({ n, ops }) => ({
      input: `${n} ${ops.length}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveDSU(n, ops),
    }),
    explanations: ['0 and 1 start separate (0), merge (1), size 2, merge with 2 -> size 3.', 'Repeated U 0 1 does not double-count size (remains 2).'],
  }),

  // 19. Number of Provinces Using DSU
  buildSpec({
    slug: 'number-of-provinces-dsu',
    title: 'Number of Provinces (DSU)',
    description: 'Given an n x n symmetric adjacency matrix isConnected where isConnected[i][j] = 1 if cities i and j are directly connected, return the total number of provinces (connected components).',
    inputFormat: 'Line 1: n. Next n lines: n integers (0 or 1) per row.',
    outputFormat: 'Single integer: number of provinces.',
    constraints: '1 <= n <= 200\nisConnected[i][i] == 1',
    primaryTopicId: 'dsu',
    subtopicId: 'dsu.connectivity',
    patternIds: ['connectivity', 'path-compression'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    p = list(range(n))\n    def find(x):\n        while p[x] != x:\n            p[x] = p[p[x]]; x = p[x]\n        return x\n    comps = n\n    for i in range(n):\n        for j in range(i + 1, n):\n            if d[1 + i*n + j] == 1:\n                a, b = find(i), find(j)\n                if a != b: p[b] = a; comps -= 1\n    print(comps)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int[] p;\n    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); p = new int[n];\n        for (int i = 0; i < n; i++) p[i] = i;\n        int comps = n;\n        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) {\n            int v = sc.nextInt();\n            if (j > i && v == 1) { int a = find(i), b = find(j); if (a != b) { p[b] = a; comps--; } }\n        }\n        System.out.println(comps);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\nint findp(vector<int>& p, int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    vector<int> p(n); iota(p.begin(), p.end(), 0);\n    int comps = n;\n    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) {\n        int v; cin >> v;\n        if (j > i && v == 1) { int a = findp(p, i), b = findp(p, j); if (a != b) { p[b] = a; comps--; } }\n    }\n    cout << comps << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int p[205];\nint findp(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    for (int i = 0; i < n; i++) p[i] = i;\n    int comps = n;\n    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) {\n        int v; scanf("%d", &v);\n        if (j > i && v == 1) { int a = findp(i), b = findp(j); if (a != b) { p[b] = a; comps--; } }\n    }\n    printf("%d\\n", comps);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[0])\n`,
    },
    pairs: [
      [[1, 1, 0], [1, 1, 0], [0, 0, 1]],
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
      [[1]],
      [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
      [[1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 1, 1], [1, 0, 1, 1]],
      [[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 1], [0, 0, 1, 1]],
      [[1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1]],
      [[1, 1], [1, 1]],
      [[1, 0], [0, 1]],
      [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]],
    ],
    makeCase: (mat) => ({ input: `${mat.length}\n${mat.map((r) => r.join(' ')).join('\n')}`, output: solveProvinces(mat) }),
    explanations: ['Cities 0 and 1 form one province, city 2 another -> 2.', 'All 3 cities isolated -> 3.'],
  }),

  // 20. Satisfiability of Equality Equations
  buildSpec({
    slug: 'satisfiability-of-equality-equations',
    title: 'Satisfiability of Equality Equations',
    description: 'Given n strings of length 4 representing equations of the form "a==b" or "a!=b" where a and b are lowercase letters, return 1 if it is possible to assign integers to variables to satisfy all equations, else 0.',
    inputFormat: 'Line 1: n. Next n lines: one 4-character equation per line.',
    outputFormat: '1 if satisfiable, else 0.',
    constraints: '1 <= n <= 500\nVariables are lowercase English letters a-z.',
    primaryTopicId: 'dsu',
    subtopicId: 'dsu.connectivity',
    patternIds: ['connectivity', 'path-compression'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    n = int(lines[0].strip())\n    eqs = [lines[1 + i].strip() for i in range(n)]\n    p = list(range(26))\n    def find(x):\n        while p[x] != x:\n            p[x] = p[p[x]]; x = p[x]\n        return x\n    for e in eqs:\n        if e[1] == '=':\n            a, b = find(ord(e[0]) - 97), find(ord(e[3]) - 97)\n            if a != b: p[b] = a\n    for e in eqs:\n        if e[1] == '!':\n            if find(ord(e[0]) - 97) == find(ord(e[3]) - 97):\n                print(0); return\n    print(1)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int[] p = new int[26];\n    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        String[] eqs = new String[n];\n        for (int i = 0; i < n; i++) eqs[i] = sc.next();\n        for (int i = 0; i < 26; i++) p[i] = i;\n        for (String e : eqs) if (e.charAt(1) == '=') { int a = find(e.charAt(0) - 'a'), b = find(e.charAt(3) - 'a'); if (a != b) p[b] = a; }\n        for (String e : eqs) if (e.charAt(1) == '!' && find(e.charAt(0) - 'a') == find(e.charAt(3) - 'a')) { System.out.println(0); return; }\n        System.out.println(1);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <numeric>\nusing namespace std;\nint findp(vector<int>& p, int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main() {\n    int n; if (!(cin >> n)) return 0;\n    vector<string> eqs(n); for (int i = 0; i < n; i++) cin >> eqs[i];\n    vector<int> p(26); iota(p.begin(), p.end(), 0);\n    for (auto& e : eqs) if (e[1] == '=') { int a = findp(p, e[0] - 'a'), b = findp(p, e[3] - 'a'); if (a != b) p[b] = a; }\n    for (auto& e : eqs) if (e[1] == '!' && findp(p, e[0] - 'a') == findp(p, e[3] - 'a')) { cout << 0 << "\\n"; return 0; }\n    cout << 1 << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int p[26];\nint findp(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    char eqs[505][8];\n    for (int i = 0; i < n; i++) scanf("%7s", eqs[i]);\n    for (int i = 0; i < 26; i++) p[i] = i;\n    for (int i = 0; i < n; i++) if (eqs[i][1] == '=') { int a = findp(eqs[i][0] - 'a'), b = findp(eqs[i][3] - 'a'); if (a != b) p[b] = a; }\n    for (int i = 0; i < n; i++) if (eqs[i][1] == '!' && findp(eqs[i][0] - 'a') == findp(eqs[i][3] - 'a')) { printf("0\\n"); return 0; }\n    printf("1\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Checks != before all == are processed
      python: `import sys\nlines=sys.stdin.read().splitlines()\nn=int(lines[0]);p=list(range(26))\ndef f(x):\n    while p[x]!=x: x=p[x]\n    return x\nfor i in range(1,n+1):\n    e=lines[i].strip();a,b=f(ord(e[0])-97),f(ord(e[3])-97)\n    if e[1]=='=': p[b]=a\n    elif a==b: print(0); sys.exit(0)\nprint(1)\n`,
    },
    pairs: [
      ['a==b', 'b!=a'],
      ['b==a', 'a==b'],
      ['a==b', 'b!=c', 'c==a'],
      ['a!=a'],
      ['c==c', 'b==d', 'x!=z'],
      ['a==b', 'b==c', 'c==d', 'a!=d'],
      ['a!=b', 'b==a'],
      ['a==b', 'c==d', 'a!=c'],
      ['x==y', 'y==z', 'w!=x'],
      ['a==a'],
    ],
    makeCase: (eqs) => ({ input: `${eqs.length}\n${eqs.join('\n')}`, output: solveEquations(eqs) }),
    explanations: ['a==b and b!=a contradict -> 0.', 'b==a and a==b are consistent -> 1.'],
  }),

  // 21. Single Number (XOR)
  buildSpec({
    slug: 'single-number',
    title: 'Single Number (XOR)',
    description: 'Given a non-empty array of n integers where every element appears twice except for one element that appears once, find that single element using O(1) extra space.',
    inputFormat: 'Line 1: n. Line 2: n space-separated integers.',
    outputFormat: 'Single integer: the unique element.',
    constraints: '1 <= n <= 10^5\n-10^9 <= nums[i] <= 10^9',
    primaryTopicId: 'bit-manipulation',
    subtopicId: 'bit-manipulation.xor',
    patternIds: ['xor'],
    difficultyScore: 5,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    ans = 0\n    for x in d[1:1+d[0]]:\n        ans ^= x\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), ans = 0;\n        for (int i = 0; i < n; i++) ans ^= sc.nextInt();\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    long long ans = 0, x;\n    for (int i = 0; i < n; i++) { cin >> x; ans ^= x; }\n    cout << ans << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    long long ans = 0, x;\n    for (int i = 0; i < n; i++) { scanf("%lld", &x); ans ^= x; }\n    printf("%lld\\n", ans);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[1])\n`,
    },
    pairs: [
      [2, 2, 1],
      [4, 1, 2, 1, 2],
      [1],
      [-1, -1, -5],
      [0, 7, 0],
      [10, 20, 30, 20, 10],
      [-1000000000, 42, -1000000000],
      [9, 8, 7, 8, 9],
      [5, 5, 6, 6, 7],
      [100, 200, 100],
    ],
    makeCase: (arr) => ({ input: `${arr.length}\n${arr.join(' ')}`, output: String(arr.reduce((a, b) => a ^ b, 0)) }),
    explanations: ['2 ^ 2 ^ 1 = 1.', '4 ^ 1 ^ 2 ^ 1 ^ 2 = 4.'],
  }),

  // 22. Number of 1 Bits
  buildSpec({
    slug: 'number-of-1-bits',
    title: 'Number of 1 Bits (Popcount)',
    description: 'Given a non-negative 64-bit integer n, return the number of set bits (1s) in its binary representation (Hamming weight).',
    inputFormat: 'Single integer n.',
    outputFormat: 'Single integer: count of set bits.',
    constraints: '0 <= n <= 2^60',
    primaryTopicId: 'bit-manipulation',
    subtopicId: 'bit-manipulation.bit-counting',
    patternIds: ['bit-counting'],
    difficultyScore: 5,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    n = int(sys.stdin.read().strip())\n    c = 0\n    while n > 0:\n        n &= n - 1\n        c += 1\n    print(c)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        System.out.println(Long.bitCount(n));\n    }\n}\n`,
      cpp: `#include <iostream>\nusing namespace std;\nint main() {\n    unsigned long long n; if (!(cin >> n)) return 0;\n    int c = 0;\n    while (n) { n &= (n - 1); c++; }\n    cout << c << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    unsigned long long n; if (scanf("%llu", &n) != 1) return 0;\n    int c = 0;\n    while (n) { n &= (n - 1); c++; }\n    printf("%d\\n", c);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: ['11', '128', '0', '1', '7', '1023', '1024', '2147483647', '1099511627775', '1152921504606846975'],
    makeCase: (n) => {
      let x = BigInt(n), c = 0;
      while (x > 0n) { x &= (x - 1n); c++; }
      return { input: String(n), output: String(c) };
    },
    explanations: ['11 in binary is 1011 (3 set bits).', '128 in binary is 10000000 (1 set bit).'],
  }),

  // 23. Missing Number Using XOR
  buildSpec({
    slug: 'missing-number-xor',
    title: 'Missing Number Using XOR',
    description: 'Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array using XOR.',
    inputFormat: 'Line 1: n. Line 2: n space-separated integers.',
    outputFormat: 'Single integer: the missing number.',
    constraints: '1 <= n <= 10^5\n0 <= nums[i] <= n',
    primaryTopicId: 'bit-manipulation',
    subtopicId: 'bit-manipulation.xor',
    patternIds: ['xor'],
    difficultyScore: 5,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    ans = n\n    for i in range(n):\n        ans ^= i ^ d[1 + i]\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), ans = n;\n        for (int i = 0; i < n; i++) ans ^= i ^ sc.nextInt();\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    int ans = n, x;\n    for (int i = 0; i < n; i++) { cin >> x; ans ^= i ^ x; }\n    cout << ans << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    int ans = n, x;\n    for (int i = 0; i < n; i++) { scanf("%d", &x); ans ^= i ^ x; }\n    printf("%d\\n", ans);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      [3, 0, 1],
      [0, 1],
      [9, 6, 4, 2, 3, 5, 7, 0, 1],
      [0],
      [1],
      [1, 2, 3, 4],
      [4, 3, 2, 0],
      [0, 2, 3, 4, 5],
      [5, 4, 3, 2, 1, 0],
      [2, 0],
    ],
    makeCase: (arr) => {
      let ans = arr.length;
      for (let i = 0; i < arr.length; i++) ans ^= i ^ arr[i];
      return { input: `${arr.length}\n${arr.join(' ')}`, output: String(ans) };
    },
    explanations: ['In [0..3], 2 is missing.', 'In [0..2], 2 is missing.'],
  }),

  // 24. Minimum Cost to Connect Ropes
  buildSpec({
    slug: 'minimum-cost-to-connect-ropes',
    title: 'Minimum Cost to Connect Ropes',
    description: 'Given n ropes with given lengths, you can connect any two ropes of lengths a and b at cost a + b into a single rope of length a + b. Find the minimum total cost to connect all ropes into one rope.',
    inputFormat: 'Line 1: n. Line 2: n space-separated positive integers.',
    outputFormat: 'Single integer: minimum total cost.',
    constraints: '1 <= n <= 10^5\n1 <= length[i] <= 10^5',
    primaryTopicId: 'advanced-greedy',
    subtopicId: 'advanced-greedy.heap-greedy',
    patternIds: ['resource-allocation', 'sorting-decisions'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    h = d[1:1+d[0]]\n    heapq.heapify(h)\n    cost = 0\n    while len(h) > 1:\n        s = heapq.heappop(h) + heapq.heappop(h)\n        cost += s\n        heapq.heappush(h, s)\n    print(cost)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        PriorityQueue<Long> pq = new PriorityQueue<>();\n        for (int i = 0; i < n; i++) pq.add(sc.nextLong());\n        long cost = 0;\n        while (pq.size() > 1) { long s = pq.poll() + pq.poll(); cost += s; pq.add(s); }\n        System.out.println(cost);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    priority_queue<long long, vector<long long>, greater<>> pq;\n    for (int i = 0; i < n; i++) { long long x; cin >> x; pq.push(x); }\n    long long cost = 0;\n    while (pq.size() > 1) {\n        long long a = pq.top(); pq.pop();\n        long long b = pq.top(); pq.pop();\n        cost += a + b; pq.push(a + b);\n    }\n    cout << cost << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long h[100005]; static int hs = 0;\nvoid push(long long x) { int i = hs++; h[i] = x; while (i > 0) { int p = (i - 1) >> 1; if (h[p] <= h[i]) break; long long t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }\nlong long pop(void) { long long r = h[0]; h[0] = h[--hs]; int i = 0; while (1) { int l = 2*i+1, rch = 2*i+2, m = i; if (l < hs && h[l] < h[m]) m = l; if (rch < hs && h[rch] < h[m]) m = rch; if (m == i) break; long long t = h[i]; h[i] = h[m]; h[m] = t; i = m; } return r; }\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); push(x); }\n    long long cost = 0;\n    while (hs > 1) { long long s = pop() + pop(); cost += s; push(s); }\n    printf("%lld\\n", cost);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Static sorted prefix merge without re-inserting into min-heap
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nc=0;cur=a[0]\nfor x in a[1:]: cur+=x;c+=cur\nprint(c)\n`,
    },
    pairs: [
      [4, 3, 2, 6],
      [4, 2, 7, 6, 9],
      [10],
      [1, 2],
      [5, 5, 5, 5],
      [1, 2, 3, 4, 5],
      [8, 4, 6, 12],
      [20, 4, 8, 2],
      [2, 2, 3, 3],
      [100000, 100000, 100000],
    ],
    makeCase: (arr) => ({ input: `${arr.length}\n${arr.join(' ')}`, output: solveConnectRopes(arr) }),
    explanations: ['Merge 2+3=5, then 4+5=9, then 6+9=15 -> 29.', 'Merge 2+4=6, 6+6=12, 7+9=16, 12+16=28 -> 62.'],
  }),

  // 25. Minimum Number of Refueling Stops (Legacy repair)
  buildSpec({
    slug: 'minimum-number-of-refueling-stops',
    title: 'Minimum Number of Refueling Stops',
    description: 'A car travels from position 0 to target miles east with startFuel liters of gas (1 liter per mile). Along the way are n gas stations at (position_i, fuel_i). Return the minimum number of refueling stops needed to reach target, or -1 if impossible.',
    inputFormat: 'Line 1: target startFuel n. Next n lines: position_i fuel_i (sorted by position).',
    outputFormat: 'Single integer: minimum number of stops, or -1.',
    constraints: '1 <= target <= 10^9\n1 <= startFuel <= 10^9\n0 <= n <= 500',
    primaryTopicId: 'advanced-greedy',
    subtopicId: 'advanced-greedy.heap-greedy',
    patternIds: ['resource-allocation', 'scheduling'],
    difficultyScore: 8,
    sourceType: 'master_curated',
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    target, fuel, n = d[0], d[1], d[2]\n    st = [(d[3+2*i], d[4+2*i]) for i in range(n)]\n    pq = []\n    idx = 0; stops = 0\n    while fuel < target:\n        while idx < n and st[idx][0] <= fuel:\n            heapq.heappush(pq, -st[idx][1]); idx += 1\n        if not pq: print(-1); return\n        fuel += -heapq.heappop(pq)\n        stops += 1\n    print(stops)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long target = sc.nextLong(), fuel = sc.nextLong();\n        int n = sc.nextInt();\n        long[] pos = new long[n], cap = new long[n];\n        for (int i = 0; i < n; i++) { pos[i] = sc.nextLong(); cap[i] = sc.nextLong(); }\n        PriorityQueue<Long> pq = new PriorityQueue<>(Collections.reverseOrder());\n        int idx = 0, stops = 0;\n        while (fuel < target) {\n            while (idx < n && pos[idx] <= fuel) pq.add(cap[idx++]);\n            if (pq.isEmpty()) { System.out.println(-1); return; }\n            fuel += pq.poll(); stops++;\n        }\n        System.out.println(stops);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    long long target, fuel; int n; if (!(cin >> target >> fuel >> n)) return 0;\n    vector<pair<long long, long long>> st(n);\n    for (int i = 0; i < n; i++) cin >> st[i].first >> st[i].second;\n    priority_queue<long long> pq;\n    int idx = 0, stops = 0;\n    while (fuel < target) {\n        while (idx < n && st[idx].first <= fuel) pq.push(st[idx++].second);\n        if (pq.empty()) { cout << -1 << "\\n"; return 0; }\n        fuel += pq.top(); pq.pop(); stops++;\n    }\n    cout << stops << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long h[505]; static int hs = 0;\nvoid push(long long x) { int i = hs++; h[i] = x; while (i > 0) { int p = (i - 1) >> 1; if (h[p] >= h[i]) break; long long t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }\nlong long pop(void) { long long r = h[0]; h[0] = h[--hs]; int i = 0; while (1) { int l = 2*i+1, rch = 2*i+2, m = i; if (l < hs && h[l] > h[m]) m = l; if (rch < hs && h[rch] > h[m]) m = rch; if (m == i) break; long long t = h[i]; h[i] = h[m]; h[m] = t; i = m; } return r; }\nint main(void) {\n    long long target, fuel; int n; if (scanf("%lld %lld %d", &target, &fuel, &n) != 3) return 0;\n    long long pos[505], cap[505];\n    for (int i = 0; i < n; i++) scanf("%lld %lld", &pos[i], &cap[i]);\n    int idx = 0, stops = 0;\n    while (fuel < target) {\n        while (idx < n && pos[idx] <= fuel) push(cap[idx++]);\n        if (hs == 0) { printf("-1\\n"); return 0; }\n        fuel += pop(); stops++;\n    }\n    printf("%d\\n", stops);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(-1)\n`,
    },
    pairs: [
      { target: 1, startFuel: 1, stations: [] },
      { target: 100, startFuel: 1, stations: [[10, 100]] },
      { target: 100, startFuel: 10, stations: [[10, 60], [20, 30], [30, 30], [60, 40]] },
      { target: 100, startFuel: 50, stations: [[25, 25], [50, 50]] },
      { target: 100, startFuel: 25, stations: [[25, 25], [50, 25], [75, 25]] },
      { target: 1000, startFuel: 299, stations: [[13, 21], [26, 115], [100, 47], [225, 99], [299, 141], [444, 198], [608, 190], [636, 157], [647, 255], [841, 123]] },
      { target: 100, startFuel: 50, stations: [[40, 10], [50, 50]] },
      { target: 10, startFuel: 10, stations: [[5, 5]] },
      { target: 50, startFuel: 10, stations: [[10, 20], [30, 10]] },
      { target: 100, startFuel: 50, stations: [[25, 50], [50, 25]] },
    ],
    makeCase: ({ target, startFuel, stations }) => ({
      input: `${target} ${startFuel} ${stations.length}${stations.length ? '\n' + stations.map((s) => s.join(' ')).join('\n') : ''}`,
      output: solveRefuelStops(target, startFuel, stations),
    }),
    explanations: ['Already at or past target with 0 stops.', 'Cannot reach station at 10 with 1 liter -> -1.'],
  }),
];

module.exports = { advancedMissingReqBatch3 };
