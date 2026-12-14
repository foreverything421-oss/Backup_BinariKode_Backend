// Missing Requirements Batch 7B (9 four-language DSA problems)
// Covers Intermediate Graphs (Directed Cycle, Connected Components, Surrounded Regions),
// Beginner Reserved Array-Rotation Variations (2), and Advanced Graphs & Trees (Word Ladder, Word Ladder II, MST, Serialize/Deserialize Tree).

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
  level = 'intermediate', stage = 'core_learning',
  primaryTopicId, subtopicId, patternIds, prerequisiteIds = [],
  difficultyScore = 6, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  sourceType = 'master_generated',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Model the state or graph transitions cleanly.', 'Check disconnected, empty, and boundary cases.'],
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
    originReference: `batches/intermediateMissingReqBatch7B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateMissingReqBatch7B.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level,
      stage,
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

// ─── Solvers ─────────────────────────────────────────────────────────────────
const solveCycleDirected = (n, edges) => {
  const adj = Array.from({ length: n }, () => []);
  const indeg = Array(n).fill(0);
  for (const [u, v] of edges) { adj[u].push(v); indeg[v]++; }
  const q = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
  let vis = 0;
  while (q.length) {
    const u = q.shift(); vis++;
    for (const v of adj[u]) if (--indeg[v] === 0) q.push(v);
  }
  return vis < n ? '1' : '0';
};

const solveConnectedComponents = (n, edges) => {
  const p = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  let comps = n;
  for (const [u, v] of edges) {
    const a = find(u), b = find(v);
    if (a !== b) { p[b] = a; comps--; }
  }
  return String(comps);
};

const solveSurroundedRegions = (grid) => {
  const m = grid.length, n = grid[0].length;
  const g = grid.map((r) => r.split(''));
  const mark = (r, c) => {
    const st = [[r, c]];
    g[r][c] = 'T';
    while (st.length) {
      const [cr, cc] = st.pop();
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = cr + dr, nc = cc + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] === 'O') { g[nr][nc] = 'T'; st.push([nr, nc]); }
      }
    }
  };
  for (let i = 0; i < m; i++) { if (g[i][0] === 'O') mark(i, 0); if (g[i][n - 1] === 'O') mark(i, n - 1); }
  for (let j = 0; j < n; j++) { if (g[0][j] === 'O') mark(0, j); if (g[m - 1][j] === 'O') mark(m - 1, j); }
  return g.map((r) => r.map((c) => (c === 'T' ? 'O' : 'X')).join('')).join('\n');
};

const solveRotateParity = (arr, k) => {
  const evens = arr.filter((x) => x % 2 === 0);
  if (evens.length) {
    const s = k % evens.length;
    const rot = [...evens.slice(evens.length - s), ...evens.slice(0, evens.length - s)];
    let ei = 0;
    return arr.map((x) => (x % 2 === 0 ? rot[ei++] : x)).join(' ');
  }
  return arr.join(' ');
};

const solveRotateBlocks = (arr, b, k) => {
  const out = [];
  for (let i = 0; i < arr.length; i += b) {
    const blk = arr.slice(i, i + b);
    const s = k % blk.length;
    out.push(...blk.slice(s), ...blk.slice(0, s));
  }
  return out.join(' ');
};

const solveWordLadder = (begin, end, words) => {
  const set = new Set(words);
  if (!set.has(end)) return '0';
  const q = [[begin, 1]];
  const vis = new Set([begin]);
  while (q.length) {
    const [w, d] = q.shift();
    if (w === end) return String(d);
    for (let i = 0; i < w.length; i++) {
      for (let c = 97; c <= 122; c++) {
        const nw = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);
        if (set.has(nw) && !vis.has(nw)) { vis.add(nw); q.push([nw, d + 1]); }
      }
    }
  }
  return '0';
};

const solveWordLadderII = (begin, end, words) => {
  const set = new Set(words);
  if (!set.has(end)) return 'NONE';
  let layer = new Map([[begin, [[begin]]]]);
  while (layer.size) {
    const nextLayer = new Map();
    for (const w of layer.keys()) set.delete(w);
    if (layer.has(end)) {
      const paths = layer.get(end).map((p) => p.join('->')).sort();
      return paths.join('\n');
    }
    for (const [w, paths] of layer.entries()) {
      for (let i = 0; i < w.length; i++) {
        for (let c = 97; c <= 122; c++) {
          const nw = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);
          if (set.has(nw)) {
            if (!nextLayer.has(nw)) nextLayer.set(nw, []);
            for (const p of paths) nextLayer.get(nw).push([...p, nw]);
          }
        }
      }
    }
    layer = nextLayer;
  }
  return 'NONE';
};

const solveMST = (n, edges) => {
  const e = [...edges].sort((a, b) => a[2] - b[2]);
  const p = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  let cost = 0, used = 0;
  for (const [u, v, w] of e) {
    const a = find(u), b = find(v);
    if (a !== b) { p[b] = a; cost += w; used++; }
  }
  return used === n - 1 ? String(cost) : '-1';
};

const solveSerializeTree = (arr) => {
  if (!arr.length || arr[0] === null) return 'EMPTY';
  const root = { v: arr[0], l: null, r: null };
  const q = [root]; let i = 1;
  while (q.length && i < arr.length) {
    const cur = q.shift();
    if (i < arr.length && arr[i] !== null) { cur.l = { v: arr[i], l: null, r: null }; q.push(cur.l); } i++;
    if (i < arr.length && arr[i] !== null) { cur.r = { v: arr[i], l: null, r: null }; q.push(cur.r); } i++;
  }
  const ser = [];
  const pre = (u) => { if (!u) { ser.push('#'); return; } ser.push(String(u.v)); pre(u.l); pre(u.r); };
  pre(root);
  // Reconstruct and print level-order
  let si = 0;
  const des = () => {
    const tok = ser[si++];
    if (tok === '#') return null;
    return { v: Number(tok), l: des(), r: des() };
  };
  const r2 = des();
  const bfs = [r2], out = [];
  while (bfs.length) {
    const u = bfs.shift();
    out.push(u.v);
    if (u.l) bfs.push(u.l);
    if (u.r) bfs.push(u.r);
  }
  return out.join(' ');
};

// ─── 9 Specifications ────────────────────────────────────────────────────────
const intermediateMissingReqBatch7B = [
  // 1. Detect Cycle in a Directed Graph
  buildSpec({
    slug: 'int-graph-cycle-directed',
    title: 'Detect Cycle in a Directed Graph',
    description: 'Given a directed graph with n vertices (0..n-1) and m directed edges u -> v, return 1 if the graph contains a directed cycle, else 0.',
    inputFormat: 'Line 1: n m. Next m lines: u v.',
    outputFormat: '1 if a directed cycle exists, else 0.',
    constraints: '1 <= n <= 5000\n0 <= m <= 20000',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.directed-cycles',
    patternIds: ['cycle-detection', 'topological-sort'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    adj = [[] for _ in range(n)]\n    indeg = [0] * n\n    for i in range(m):\n        u, v = d[2+2*i], d[3+2*i]\n        adj[u].append(v); indeg[v] += 1\n    q = deque(i for i in range(n) if indeg[i] == 0)\n    vis = 0\n    while q:\n        u = q.popleft(); vis += 1\n        for v in adj[u]:\n            indeg[v] -= 1\n            if indeg[v] == 0: q.append(v)\n    print(1 if vis < n else 0)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        List<Integer>[] adj = new ArrayList[n]; int[] indeg = new int[n];\n        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();\n        for (int i = 0; i < m; i++) { int u = sc.nextInt(), v = sc.nextInt(); adj[u].add(v); indeg[v]++; }\n        Queue<Integer> q = new ArrayDeque<>();\n        for (int i = 0; i < n; i++) if (indeg[i] == 0) q.add(i);\n        int vis = 0;\n        while (!q.isEmpty()) { int u = q.poll(); vis++; for (int v : adj[u]) if (--indeg[v] == 0) q.add(v); }\n        System.out.println(vis < n ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m; if (!(cin >> n >> m)) return 0;\n    vector<vector<int>> adj(n); vector<int> indeg(n, 0);\n    for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; adj[u].push_back(v); indeg[v]++; }\n    queue<int> q; for (int i = 0; i < n; i++) if (indeg[i] == 0) q.push(i);\n    int vis = 0;\n    while (!q.empty()) { int u = q.front(); q.pop(); vis++; for (int v : adj[u]) if (--indeg[v] == 0) q.push(v); }\n    cout << (vis < n ? 1 : 0) << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int head[5005], to[20005], nxt[20005], indeg[5005], q[5005], ec = 0;\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    for (int i = 0; i < n; i++) { head[i] = -1; indeg[i] = 0; }\n    for (int i = 0; i < m; i++) { int u, v; scanf("%d %d", &u, &v); to[ec] = v; nxt[ec] = head[u]; head[u] = ec++; indeg[v]++; }\n    int h = 0, t = 0, vis = 0;\n    for (int i = 0; i < n; i++) if (indeg[i] == 0) q[t++] = i;\n    while (h < t) { int u = q[h++]; vis++; for (int e = head[u]; e != -1; e = nxt[e]) if (--indeg[to[e]] == 0) q[t++] = to[e]; }\n    printf("%d\\n", vis < n ? 1 : 0); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Undirected union-find bug (flags DAG diamond 0->1, 0->2, 1->3, 2->3 as cycle)
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[0],d[1];p=list(range(n))\ndef f(x):\n    while p[x]!=x: x=p[x]\n    return x\nfor i in range(m):\n    a,b=f(d[2+2*i]),f(d[3+2*i])\n    if a==b: print(1); sys.exit(0)\n    p[b]=a\nprint(0)\n`,
    },
    pairs: [
      { n: 4, edges: [[0, 1], [1, 2], [2, 0], [2, 3]] },
      { n: 4, edges: [[0, 1], [0, 2], [1, 3], [2, 3]] },
      { n: 2, edges: [[0, 1], [1, 0]] },
      { n: 3, edges: [[0, 1], [1, 2]] },
      { n: 1, edges: [[0, 0]] },
      { n: 5, edges: [[0, 1], [2, 3], [3, 4], [4, 2]] },
      { n: 4, edges: [] },
      { n: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 1]] },
      { n: 5, edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]] },
      { n: 3, edges: [[2, 1], [1, 0]] },
    ],
    makeCase: ({ n, edges }) => ({
      input: `${n} ${edges.length}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveCycleDirected(n, edges),
    }),
    explanations: ['0->1->2->0 is a directed cycle -> 1.', 'Diamond DAG has no directed cycle -> 0.'],
  }),

  // 2. Number of Connected Components
  buildSpec({
    slug: 'int-graph-connected-components',
    title: 'Number of Connected Components in Undirected Graph',
    description: 'Given an undirected graph with n vertices (0..n-1) and m edges, return the number of connected components.',
    inputFormat: 'Line 1: n m. Next m lines: u v.',
    outputFormat: 'Single integer: number of connected components.',
    constraints: '1 <= n <= 10^5\n0 <= m <= 2 * 10^5',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.components',
    patternIds: ['connectivity', 'graph-dfs'],
    difficultyScore: 4,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    p = list(range(n)); comps = n\n    def find(x):\n        while p[x] != x: p[x] = p[p[x]]; x = p[x]\n        return x\n    for i in range(m):\n        a, b = find(d[2+2*i]), find(d[3+2*i])\n        if a != b: p[b] = a; comps -= 1\n    print(comps)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int[] p;\n    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        p = new int[n]; for (int i = 0; i < n; i++) p[i] = i;\n        int comps = n;\n        for (int i = 0; i < m; i++) { int a = find(sc.nextInt()), b = find(sc.nextInt()); if (a != b) { p[b] = a; comps--; } }\n        System.out.println(comps);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\nint findp(vector<int>& p, int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m; if (!(cin >> n >> m)) return 0;\n    vector<int> p(n); iota(p.begin(), p.end(), 0);\n    int comps = n;\n    for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; int a = findp(p, u), b = findp(p, v); if (a != b) { p[b] = a; comps--; } }\n    cout << comps << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int p[100005];\nint findp(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    for (int i = 0; i < n; i++) p[i] = i;\n    int comps = n;\n    for (int i = 0; i < m; i++) { int u, v; scanf("%d %d", &u, &v); int a = findp(u), b = findp(v); if (a != b) { p[b] = a; comps--; } }\n    printf("%d\\n", comps); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[0])\n`,
    },
    pairs: [
      { n: 5, edges: [[0, 1], [1, 2], [3, 4]] },
      { n: 5, edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
      { n: 4, edges: [] },
      { n: 1, edges: [] },
      { n: 6, edges: [[0, 1], [2, 3], [4, 5]] },
      { n: 4, edges: [[0, 1], [1, 2], [2, 0]] },
      { n: 3, edges: [[0, 1], [0, 1]] },
      { n: 7, edges: [[0, 2], [2, 4], [4, 6], [1, 3]] },
      { n: 2, edges: [[0, 1]] },
      { n: 6, edges: [[0, 5], [1, 4], [2, 3]] },
    ],
    makeCase: ({ n, edges }) => ({
      input: `${n} ${edges.length}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveConnectedComponents(n, edges),
    }),
    explanations: ['{0,1,2} and {3,4} -> 2 components.', 'All 5 vertices connected -> 1 component.'],
  }),

  // 3. Surrounded Regions (Legacy equivalent)
  buildSpec({
    slug: 'surrounded-regions',
    title: 'Surrounded Regions',
    description: 'Given an m x n matrix board containing "X" and "O", capture all regions that are 4-directionally surrounded by "X". Any "O" on the border or connected to a border "O" is not captured. Flip all captured "O"s to "X".',
    inputFormat: 'Line 1: m n. Next m lines: string of length n containing X and O.',
    outputFormat: 'm lines of length n.',
    constraints: '1 <= m, n <= 200',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.grid-traversal',
    patternIds: ['graph-dfs', 'graph-bfs'],
    difficultyScore: 6,
    sourceType: 'master_curated',
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    m, n = map(int, lines[0].split())\n    g = [list(lines[1+i].strip()) for i in range(m)]\n    q = deque()\n    for i in range(m):\n        for j in (0, n - 1):\n            if g[i][j] == 'O': g[i][j] = 'T'; q.append((i, j))\n    for j in range(n):\n        for i in (0, m - 1):\n            if g[i][j] == 'O': g[i][j] = 'T'; q.append((i, j))\n    while q:\n        r, c = q.popleft()\n        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < m and 0 <= nc < n and g[nr][nc] == 'O':\n                g[nr][nc] = 'T'; q.append((nr, nc))\n    for r in g:\n        print(''.join('O' if c == 'T' else 'X' for c in r))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt(), n = sc.nextInt();\n        char[][] g = new char[m][];\n        for (int i = 0; i < m; i++) g[i] = sc.next().toCharArray();\n        ArrayDeque<int[]> q = new ArrayDeque<>();\n        for (int i = 0; i < m; i++) { if (g[i][0] == 'O') { g[i][0] = 'T'; q.add(new int[]{i, 0}); } if (g[i][n-1] == 'O') { g[i][n-1] = 'T'; q.add(new int[]{i, n-1}); } }\n        for (int j = 0; j < n; j++) { if (g[0][j] == 'O') { g[0][j] = 'T'; q.add(new int[]{0, j}); } if (g[m-1][j] == 'O') { g[m-1][j] = 'T'; q.add(new int[]{m-1, j}); } }\n        int[] dr = {1,-1,0,0}, dc = {0,0,1,-1};\n        while (!q.isEmpty()) {\n            int[] cur = q.poll();\n            for (int k = 0; k < 4; k++) {\n                int nr = cur[0] + dr[k], nc = cur[1] + dc[k];\n                if (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] == 'O') { g[nr][nc] = 'T'; q.add(new int[]{nr, nc}); }\n            }\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < m; i++) { for (int j = 0; j < n; j++) sb.append(g[i][j] == 'T' ? 'O' : 'X'); sb.append('\\n'); }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int m, n; if (!(cin >> m >> n)) return 0;\n    vector<string> g(m); for (int i = 0; i < m; i++) cin >> g[i];\n    queue<pair<int,int>> q;\n    for (int i = 0; i < m; i++) { if (g[i][0]=='O'){g[i][0]='T';q.push({i,0});} if (g[i][n-1]=='O'){g[i][n-1]='T';q.push({i,n-1});} }\n    for (int j = 0; j < n; j++) { if (g[0][j]=='O'){g[0][j]='T';q.push({0,j});} if (g[m-1][j]=='O'){g[m-1][j]='T';q.push({m-1,j});} }\n    const int dr[4]={1,-1,0,0}, dc[4]={0,0,1,-1};\n    while (!q.empty()) {\n        auto [r, c] = q.front(); q.pop();\n        for (int k = 0; k < 4; k++) {\n            int nr = r+dr[k], nc = c+dc[k];\n            if (nr>=0 && nr<m && nc>=0 && nc<n && g[nr][nc]=='O') { g[nr][nc]='T'; q.push({nr,nc}); }\n        }\n    }\n    for (int i = 0; i < m; i++) { for (char& c : g[i]) c = (c == 'T' ? 'O' : 'X'); cout << g[i] << "\\n"; }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic char g[205][205]; static int qr[40005], qc[40005];\nint main(void) {\n    int m, n; if (scanf("%d %d", &m, &n) != 2) return 0;\n    for (int i = 0; i < m; i++) scanf("%204s", g[i]);\n    int h = 0, t = 0;\n    for (int i = 0; i < m; i++) { if (g[i][0]=='O'){g[i][0]='T';qr[t]=i;qc[t++]=0;} if (g[i][n-1]=='O'){g[i][n-1]='T';qr[t]=i;qc[t++]=n-1;} }\n    for (int j = 0; j < n; j++) { if (g[0][j]=='O'){g[0][j]='T';qr[t]=0;qc[t++]=j;} if (g[m-1][j]=='O'){g[m-1][j]='T';qr[t]=m-1;qc[t++]=j;} }\n    const int dr[4]={1,-1,0,0}, dc[4]={0,0,1,-1};\n    while (h < t) {\n        int r = qr[h], c = qc[h]; h++;\n        for (int k = 0; k < 4; k++) {\n            int nr = r+dr[k], nc = c+dc[k];\n            if (nr>=0 && nr<m && nc>=0 && nc<n && g[nr][nc]=='O') { g[nr][nc]='T'; qr[t]=nr; qc[t++]=nc; }\n        }\n    }\n    for (int i = 0; i < m; i++) { for (int j = 0; j < n; j++) putchar(g[i][j] == 'T' ? 'O' : 'X'); putchar('\\n'); }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Flips all O's including border O's
      python: `import sys\nlines=sys.stdin.read().splitlines();m,n=map(int,lines[0].split())\nfor _ in range(m): print('X'*n)\n`,
    },
    pairs: [
      ['XXXX', 'XOOX', 'XXOX', 'XOXX'],
      ['X'],
      ['O'],
      ['XXX', 'XOX', 'XXX'],
      ['XOX', 'XOX', 'XXX'],
      ['OOOO', 'OXXO', 'OXXO', 'OOOO'],
      ['XXXX', 'XXXX'],
      ['OO', 'OO'],
      ['XXXXX', 'XOOOX', 'XOXOX', 'XOOOX', 'XXXXX'],
      ['XOX', 'OXO', 'XOX'],
    ],
    makeCase: (grid) => ({ input: `${grid.length} ${grid[0].length}\n${grid.join('\n')}`, output: solveSurroundedRegions(grid) }),
    explanations: ['Interior O region is flipped to X; border O at (3,1) stays O.', 'Single X stays X.'],
  }),

  // 4. Rotation Under Additional Constraints (Beginner Reserved Assessment)
  buildSpec({
    slug: 'bg-arr-rotate-parity-constrained',
    title: 'Rotate Even Elements Preserving Odd Positions',
    description: 'Given an integer array nums of length n and an integer k >= 0, cyclically right-rotate only the even elements among themselves by k positions while keeping all odd elements fixed at their original indices.',
    inputFormat: 'Line 1: n k. Line 2: n space-separated integers.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 10^4\n0 <= k <= 10^9',
    level: 'beginner',
    primaryTopicId: 'arrays',
    subtopicId: 'arrays.rotation',
    patternIds: ['rotation', 'traversal'],
    difficultyScore: 4,
    usage: ['promotion-assessment', 'topic-assessment'],
    pool: 'reserved_assessment',
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, k = d[0], d[1]\n    a = d[2:2+n]\n    ev = [x for x in a if x % 2 == 0]\n    if ev:\n        s = k % len(ev)\n        ev = ev[-s:] + ev[:-s] if s else ev\n        it = iter(ev)\n        a = [next(it) if x % 2 == 0 else x for x in a]\n    print(' '.join(map(str, a)))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); long k = sc.nextLong();\n        int[] a = new int[n]; List<Integer> ev = new ArrayList<>();\n        for (int i = 0; i < n; i++) { a[i] = sc.nextInt(); if (a[i] % 2 == 0) ev.add(a[i]); }\n        if (!ev.isEmpty()) {\n            int m = ev.size(), s = (int)(k % m), idx = 0;\n            for (int i = 0; i < n; i++) if (a[i] % 2 == 0) { a[i] = ev.get((idx - s + m) % m); idx++; }\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(a[i]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n; long long k; if (!(cin >> n >> k)) return 0;\n    vector<int> a(n), ev;\n    for (int i = 0; i < n; i++) { cin >> a[i]; if (a[i] % 2 == 0) ev.push_back(a[i]); }\n    if (!ev.empty()) {\n        int m = ev.size(), s = k % m, idx = 0;\n        for (int i = 0; i < n; i++) if (a[i] % 2 == 0) { a[i] = ev[(idx - s + m) % m]; idx++; }\n    }\n    for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i];\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int a[10005], ev[10005];\nint main(void) {\n    int n; long long k; if (scanf("%d %lld", &n, &k) != 2) return 0;\n    int m = 0;\n    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); if (a[i] % 2 == 0) ev[m++] = a[i]; }\n    if (m > 0) { int s = (int)(k % m), idx = 0; for (int i = 0; i < n; i++) if (a[i] % 2 == 0) { a[i] = ev[(idx - s + m) % m]; idx++; } }\n    for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", a[i]);\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Rotates the whole array instead of only even elements
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n];s=k%n\nprint(' '.join(map(str,a[-s:]+a[:-s] if s else a)))\n`,
    },
    pairs: [
      { arr: [2, 1, 4, 3, 6], k: 1 },
      { arr: [1, 3, 5, 7], k: 3 },
      { arr: [2, 4, 6, 8], k: 2 },
      { arr: [10, 1, 20, 3, 30, 5], k: 4 },
      { arr: [0, 1, 2], k: 0 },
      { arr: [-2, 3, -4, 5, -6], k: 2 },
      { arr: [8], k: 100 },
      { arr: [1, 2, 3, 4], k: 1 },
      { arr: [2, 4, 1, 6, 8, 3], k: 3 },
      { arr: [11, 22, 33, 44, 55, 66], k: 1000000000 },
    ],
    makeCase: ({ arr, k }) => ({ input: `${arr.length} ${k}\n${arr.join(' ')}`, output: solveRotateParity(arr, k) }),
    explanations: ['Even elements [2,4,6] right-rotated by 1 become [6,2,4], odds stay fixed.', 'No even elements -> unchanged.'],
  }),

  // 5. Independent Array Rotation Assessment Variation (Beginner Reserved Assessment)
  buildSpec({
    slug: 'bg-arr-rotate-k-blocks-assess',
    title: 'Block-Wise Left Array Rotation',
    description: 'Given an integer array nums of length n, a block size b >= 1, and k >= 0, partition the array into contiguous blocks of size b (the last block may have fewer than b elements) and left-rotate each block independently by k positions.',
    inputFormat: 'Line 1: n b k. Line 2: n space-separated integers.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 10^4\n1 <= b <= n\n0 <= k <= 10^9',
    level: 'beginner',
    primaryTopicId: 'arrays',
    subtopicId: 'arrays.rotation',
    patternIds: ['rotation', 'subarray-processing'],
    difficultyScore: 4,
    usage: ['promotion-assessment', 'diagnostic-assessment'],
    pool: 'reserved_assessment',
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, b, k = d[0], d[1], d[2]\n    a = d[3:3+n]\n    out = []\n    for i in range(0, n, b):\n        blk = a[i:i+b]\n        s = k % len(blk)\n        out.extend(blk[s:] + blk[:s])\n    print(' '.join(map(str, out)))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), b = sc.nextInt(); long k = sc.nextLong();\n        int[] a = new int[n]; for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i += b) {\n            int len = Math.min(b, n - i), s = (int)(k % len);\n            for (int j = 0; j < len; j++) { if (sb.length() > 0) sb.append(' '); sb.append(a[i + (j + s) % len]); }\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    int n, b; long long k; if (!(cin >> n >> b >> k)) return 0;\n    vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n    bool first = true;\n    for (int i = 0; i < n; i += b) {\n        int len = min(b, n - i), s = k % len;\n        for (int j = 0; j < len; j++) { cout << (first ? "" : " ") << a[i + (j + s) % len]; first = false; }\n    }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int a[10005];\nint main(void) {\n    int n, b; long long k; if (scanf("%d %d %lld", &n, &b, &k) != 3) return 0;\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    int first = 1;\n    for (int i = 0; i < n; i += b) {\n        int len = (n - i < b) ? (n - i) : b, s = (int)(k % len);\n        for (int j = 0; j < len; j++) { printf("%s%d", first ? "" : " ", a[i + (j + s) % len]); first = 0; }\n    }\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(map(str,d[3:3+d[0]])))\n`,
    },
    pairs: [
      { arr: [1, 2, 3, 4, 5, 6, 7], b: 3, k: 1 },
      { arr: [1, 2, 3, 4], b: 2, k: 2 },
      { arr: [10, 20, 30, 40, 50], b: 4, k: 2 },
      { arr: [5], b: 1, k: 10 },
      { arr: [1, 2, 3, 4, 5], b: 5, k: 3 },
      { arr: [9, 8, 7, 6, 5, 4], b: 3, k: 0 },
      { arr: [1, 2, 3, 4, 5], b: 2, k: 1 },
      { arr: [1, 2, 3, 4, 5, 6], b: 1, k: 5 },
      { arr: [7, 8, 9], b: 2, k: 1000000000 },
      { arr: [-1, -2, -3, -4, -5], b: 3, k: 2 },
    ],
    makeCase: ({ arr, b, k }) => ({ input: `${arr.length} ${b} ${k}\n${arr.join(' ')}`, output: solveRotateBlocks(arr, b, k) }),
    explanations: ['Blocks [1,2,3], [4,5,6], [7] left-rotated by 1 become [2,3,1], [5,6,4], [7].', 'Blocks of size 2 rotated by 2 remain unchanged.'],
  }),

  // 6. Word Ladder (Advanced Graphs, Legacy equivalent)
  buildSpec({
    slug: 'word-ladder',
    title: 'Word Ladder',
    description: 'Given beginWord, endWord, and a dictionary of n words of equal length, return the number of words in the shortest transformation sequence from beginWord to endWord where each step changes exactly one character and every intermediate word is in the dictionary (or 0 if impossible).',
    inputFormat: 'Line 1: beginWord endWord n. Next n lines: one word per line.',
    outputFormat: 'Single integer: length of shortest transformation sequence, or 0.',
    constraints: '1 <= |word| <= 10\n1 <= n <= 5000',
    level: 'advanced',
    primaryTopicId: 'advanced-graphs',
    subtopicId: 'advanced-graphs.multi-source-bfs',
    patternIds: ['graph-bfs', 'shortest-path'],
    difficultyScore: 8,
    sourceType: 'master_curated',
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    toks = sys.stdin.read().split()\n    begin, end, n = toks[0], toks[1], int(toks[2])\n    words = set(toks[3:3+n])\n    if end not in words: print(0); return\n    q = deque([(begin, 1)]); vis = {begin}\n    while q:\n        w, d = q.popleft()\n        if w == end: print(d); return\n        for i in range(len(w)):\n            for c in 'abcdefghijklmnopqrstuvwxyz':\n                nw = w[:i] + c + w[i+1:]\n                if nw in words and nw not in vis:\n                    vis.add(nw); q.append((nw, d + 1))\n    print(0)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String begin = sc.next(), end = sc.next(); int n = sc.nextInt();\n        Set<String> dict = new HashSet<>(); for (int i = 0; i < n; i++) dict.add(sc.next());\n        if (!dict.contains(end)) { System.out.println(0); return; }\n        Queue<String> q = new ArrayDeque<>(); q.add(begin);\n        Set<String> vis = new HashSet<>(); vis.add(begin);\n        int dist = 1;\n        while (!q.isEmpty()) {\n            int sz = q.size();\n            while (sz-- > 0) {\n                String w = q.poll();\n                if (w.equals(end)) { System.out.println(dist); return; }\n                char[] arr = w.toCharArray();\n                for (int i = 0; i < arr.length; i++) {\n                    char orig = arr[i];\n                    for (char c = 'a'; c <= 'z'; c++) {\n                        arr[i] = c; String nw = new String(arr);\n                        if (dict.contains(nw) && vis.add(nw)) q.add(nw);\n                    }\n                    arr[i] = orig;\n                }\n            }\n            dist++;\n        }\n        System.out.println(0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <unordered_set>\n#include <queue>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    string begin, end; int n; if (!(cin >> begin >> end >> n)) return 0;\n    unordered_set<string> dict; for (int i = 0; i < n; i++) { string w; cin >> w; dict.insert(w); }\n    if (!dict.count(end)) { cout << 0 << "\\n"; return 0; }\n    queue<pair<string,int>> q; q.push({begin, 1}); unordered_set<string> vis = {begin};\n    while (!q.empty()) {\n        auto [w, d] = q.front(); q.pop();\n        if (w == end) { cout << d << "\\n"; return 0; }\n        for (size_t i = 0; i < w.size(); i++) {\n            char orig = w[i];\n            for (char c = 'a'; c <= 'z'; c++) {\n                w[i] = c;\n                if (dict.count(w) && !vis.count(w)) { vis.insert(w); q.push({w, d + 1}); }\n            }\n            w[i] = orig;\n        }\n    }\n    cout << 0 << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char words[5005][16]; static int vis[5005], q[5005], qd[5005];\nint diff1(const char* a, const char* b) { int d = 0; for (int i = 0; a[i]; i++) if (a[i] != b[i] && ++d > 1) return 0; return d == 1; }\nint main(void) {\n    char begin[16], end[16]; int n; if (scanf("%15s %15s %d", begin, end, &n) != 3) return 0;\n    int endIdx = -1;\n    for (int i = 0; i < n; i++) { scanf("%15s", words[i]); if (strcmp(words[i], end) == 0) endIdx = i; }\n    if (endIdx == -1) { printf("0\\n"); return 0; }\n    strcpy(words[n], begin);\n    int h = 0, t = 0; q[t] = n; qd[t++] = 1; vis[n] = 1;\n    while (h < t) {\n        int u = q[h], d = qd[h]; h++;\n        if (strcmp(words[u], end) == 0) { printf("%d\\n", d); return 0; }\n        for (int v = 0; v < n; v++) if (!vis[v] && diff1(words[u], words[v])) { vis[v] = 1; q[t] = v; qd[t++] = d + 1; }\n    }\n    printf("0\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog', 'lot', 'log', 'cog'] },
      { begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog', 'lot', 'log'] },
      { begin: 'a', end: 'c', words: ['a', 'b', 'c'] },
      { begin: 'hot', end: 'dog', words: ['hot', 'dog'] },
      { begin: 'red', end: 'tax', words: ['ted', 'tex', 'red', 'tax', 'tad', 'den', 'rex', 'pee'] },
      { begin: 'ab', end: 'cd', words: ['ad', 'cd'] },
      { begin: 'ab', end: 'cd', words: ['xx', 'cd'] },
      { begin: 'cat', end: 'fin', words: ['bat', 'bet', 'bot', 'bog', 'big', 'fig', 'fin'] },
      { begin: 'lead', end: 'gold', words: ['load', 'goad', 'gold'] },
      { begin: 'aa', end: 'zz', words: ['az', 'zz'] },
    ],
    makeCase: ({ begin, end, words }) => ({
      input: `${begin} ${end} ${words.length}\n${words.join('\n')}`,
      output: solveWordLadder(begin, end, words),
    }),
    explanations: ['hit -> hot -> dot -> dog -> cog has 5 words.', 'cog is not in wordList -> 0.'],
  }),

  // 7. Word Ladder II
  buildSpec({
    slug: 'word-ladder-ii',
    title: 'Word Ladder II (All Shortest Sequences)',
    description: 'Given beginWord, endWord, and a dictionary of n words, find all shortest transformation sequences from beginWord to endWord. Print each sequence as words joined by "->", sorted lexicographically, one per line (or NONE if no sequence exists).',
    inputFormat: 'Line 1: beginWord endWord n. Next n lines: one word per line.',
    outputFormat: 'Sorted shortest sequences "w1->w2->...", one per line, or NONE.',
    constraints: '1 <= |word| <= 8\n1 <= n <= 500',
    level: 'advanced',
    primaryTopicId: 'advanced-graphs',
    subtopicId: 'advanced-graphs.multi-source-bfs',
    patternIds: ['graph-bfs', 'shortest-path'],
    difficultyScore: 9,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    toks = sys.stdin.read().split()\n    begin, end, n = toks[0], toks[1], int(toks[2])\n    words = set(toks[3:3+n])\n    if end not in words: print("NONE"); return\n    layer = {begin: [[begin]]}\n    while layer:\n        for w in layer: words.discard(w)\n        if end in layer:\n            paths = sorted('->'.join(p) for p in layer[end])\n            print('\\n'.join(paths)); return\n        nxt = {}\n        for w, paths in layer.items():\n            for i in range(len(w)):\n                for c in 'abcdefghijklmnopqrstuvwxyz':\n                    nw = w[:i] + c + w[i+1:]\n                    if nw in words:\n                        nxt.setdefault(nw, []).extend(p + [nw] for p in paths)\n        layer = nxt\n    print("NONE")\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String begin = sc.next(), end = sc.next(); int n = sc.nextInt();\n        Set<String> dict = new HashSet<>(); for (int i = 0; i < n; i++) dict.add(sc.next());\n        if (!dict.contains(end)) { System.out.println("NONE"); return; }\n        Map<String, List<List<String>>> layer = new HashMap<>();\n        layer.put(begin, List.of(List.of(begin)));\n        while (!layer.isEmpty()) {\n            dict.removeAll(layer.keySet());\n            if (layer.containsKey(end)) {\n                List<String> out = new ArrayList<>();\n                for (List<String> p : layer.get(end)) out.add(String.join("->", p));\n                Collections.sort(out);\n                for (String s : out) System.out.println(s);\n                return;\n            }\n            Map<String, List<List<String>>> nxt = new HashMap<>();\n            for (var e : layer.entrySet()) {\n                char[] arr = e.getKey().toCharArray();\n                for (int i = 0; i < arr.length; i++) {\n                    char orig = arr[i];\n                    for (char c = 'a'; c <= 'z'; c++) {\n                        arr[i] = c; String nw = new String(arr);\n                        if (dict.contains(nw)) {\n                            nxt.computeIfAbsent(nw, k -> new ArrayList<>());\n                            for (List<String> p : e.getValue()) { List<String> np = new ArrayList<>(p); np.add(nw); nxt.get(nw).add(np); }\n                        }\n                    }\n                    arr[i] = orig;\n                }\n            }\n            layer = nxt;\n        }\n        System.out.println("NONE");\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <unordered_set>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    string begin, end; int n; if (!(cin >> begin >> end >> n)) return 0;\n    unordered_set<string> dict; for (int i = 0; i < n; i++) { string w; cin >> w; dict.insert(w); }\n    if (!dict.count(end)) { cout << "NONE\\n"; return 0; }\n    unordered_map<string, vector<vector<string>>> layer;\n    layer[begin] = {{begin}};\n    while (!layer.empty()) {\n        for (auto& [w, _] : layer) dict.erase(w);\n        if (layer.count(end)) {\n            vector<string> out;\n            for (auto& p : layer[end]) {\n                string s; for (size_t i = 0; i < p.size(); i++) s += (i ? "->" : "") + p[i];\n                out.push_back(s);\n            }\n            sort(out.begin(), out.end());\n            for (auto& s : out) cout << s << "\\n";\n            return 0;\n        }\n        unordered_map<string, vector<vector<string>>> nxt;\n        for (auto& [w, paths] : layer) {\n            string cur = w;\n            for (size_t i = 0; i < cur.size(); i++) {\n                char orig = cur[i];\n                for (char c = 'a'; c <= 'z'; c++) {\n                    cur[i] = c;\n                    if (dict.count(cur)) for (auto p : paths) { p.push_back(cur); nxt[cur].push_back(move(p)); }\n                }\n                cur[i] = orig;\n            }\n        }\n        layer = move(nxt);\n    }\n    cout << "NONE\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nstatic char words[505][12], out[1000][256]; static int dist[505], q[505], par[505][505], pc[505], oc = 0, path[505];\nint diff1(const char* a, const char* b) { int d = 0; for (int i = 0; a[i]; i++) if (a[i] != b[i] && ++d > 1) return 0; return d == 1; }\nint cmp(const void* a, const void* b) { return strcmp((const char*)a, (const char*)b); }\nvoid dfs(int u, int len, int startIdx) {\n    path[len] = u;\n    if (u == startIdx) {\n        char buf[256] = "";\n        for (int i = len; i >= 0; i--) { if (i < len) strcat(buf, "->"); strcat(buf, words[path[i]]); }\n        strcpy(out[oc++], buf); return;\n    }\n    for (int i = 0; i < pc[u]; i++) dfs(par[u][i], len + 1, startIdx);\n}\nint main(void) {\n    char begin[12], end[12]; int n; if (scanf("%11s %11s %d", begin, end, &n) != 3) return 0;\n    int endIdx = -1;\n    for (int i = 0; i < n; i++) { scanf("%11s", words[i]); if (strcmp(words[i], end) == 0) endIdx = i; }\n    if (endIdx == -1) { printf("NONE\\n"); return 0; }\n    strcpy(words[n], begin);\n    for (int i = 0; i <= n; i++) dist[i] = -1;\n    int h = 0, t = 0; q[t++] = n; dist[n] = 0;\n    while (h < t) {\n        int u = q[h++];\n        if (dist[endIdx] != -1 && dist[u] >= dist[endIdx]) continue;\n        for (int v = 0; v < n; v++) if (diff1(words[u], words[v])) {\n            if (dist[v] == -1) { dist[v] = dist[u] + 1; par[v][pc[v]++] = u; q[t++] = v; }\n            else if (dist[v] == dist[u] + 1) par[v][pc[v]++] = u;\n        }\n    }\n    if (dist[endIdx] == -1) { printf("NONE\\n"); return 0; }\n    dfs(endIdx, 0, n);\n    qsort(out, oc, 256, cmp);\n    for (int i = 0; i < oc; i++) printf("%s\\n", out[i]);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("NONE")\n`,
    },
    pairs: [
      { begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog', 'lot', 'log', 'cog'] },
      { begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog', 'lot', 'log'] },
      { begin: 'a', end: 'c', words: ['a', 'b', 'c'] },
      { begin: 'ab', end: 'cd', words: ['ad', 'cb', 'cd'] },
      { begin: 'red', end: 'tax', words: ['ted', 'tex', 'red', 'tax', 'tad', 'den', 'rex', 'pee'] },
      { begin: 'ab', end: 'cd', words: ['xx', 'cd'] },
      { begin: 'hot', end: 'dog', words: ['hot', 'dog'] },
      { begin: 'aa', end: 'bb', words: ['ab', 'ba', 'bb'] },
      { begin: 'cat', end: 'dog', words: ['cot', 'cog', 'dog'] },
      { begin: 'ab', end: 'ef', words: ['eb', 'af', 'ef'] },
    ],
    makeCase: ({ begin, end, words }) => ({
      input: `${begin} ${end} ${words.length}\n${words.join('\n')}`,
      output: solveWordLadderII(begin, end, words),
    }),
    explanations: ['Two shortest paths: hit->hot->dot->dog->cog and hit->hot->lot->log->cog.', 'cog missing -> NONE.'],
  }),

  // 8. Minimum Spanning Tree (Kruskal)
  buildSpec({
    slug: 'adv-graph-mst-kruskal',
    title: 'Minimum Spanning Tree Weight',
    description: 'Given an undirected weighted graph with n vertices (0..n-1) and m edges, compute the total weight of its Minimum Spanning Tree (MST), or print -1 if the graph is disconnected.',
    inputFormat: 'Line 1: n m. Next m lines: u v w.',
    outputFormat: 'Single integer: MST total weight, or -1.',
    constraints: '1 <= n <= 10^4\n0 <= m <= 10^5\n0 <= w <= 10^9',
    level: 'advanced',
    primaryTopicId: 'advanced-graphs',
    subtopicId: 'advanced-graphs.kruskal',
    patternIds: ['connectivity', 'sorting-decisions'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    edges = sorted(((d[2+3*i], d[3+3*i], d[4+3*i]) for i in range(m)), key=lambda x: x[2])\n    p = list(range(n))\n    def find(x):\n        while p[x] != x: p[x] = p[p[x]]; x = p[x]\n        return x\n    cost = used = 0\n    for u, v, w in edges:\n        a, b = find(u), find(v)\n        if a != b: p[b] = a; cost += w; used += 1\n    print(cost if used == n - 1 else -1)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int[] p;\n    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        long[][] e = new long[m][3];\n        for (int i = 0; i < m; i++) { e[i][0] = sc.nextInt(); e[i][1] = sc.nextInt(); e[i][2] = sc.nextLong(); }\n        Arrays.sort(e, Comparator.comparingLong(x -> x[2]));\n        p = new int[n]; for (int i = 0; i < n; i++) p[i] = i;\n        long cost = 0; int used = 0;\n        for (long[] ed : e) { int a = find((int)ed[0]), b = find((int)ed[1]); if (a != b) { p[b] = a; cost += ed[2]; used++; } }\n        System.out.println(used == n - 1 ? cost : -1);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\nusing namespace std;\nstruct Edge { int u, v; long long w; };\nint findp(vector<int>& p, int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m; if (!(cin >> n >> m)) return 0;\n    vector<Edge> e(m); for (int i = 0; i < m; i++) cin >> e[i].u >> e[i].v >> e[i].w;\n    sort(e.begin(), e.end(), [](auto& a, auto& b){ return a.w < b.w; });\n    vector<int> p(n); iota(p.begin(), p.end(), 0);\n    long long cost = 0; int used = 0;\n    for (auto& ed : e) { int a = findp(p, ed.u), b = findp(p, ed.v); if (a != b) { p[b] = a; cost += ed.w; used++; } }\n    cout << (used == n - 1 ? cost : -1) << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int u, v; long long w; } Edge;\nint cmp(const void* a, const void* b) { long long x = ((const Edge*)a)->w, y = ((const Edge*)b)->w; return (x > y) - (x < y); }\nstatic int p[10005]; static Edge e[100005];\nint findp(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    for (int i = 0; i < m; i++) scanf("%d %d %lld", &e[i].u, &e[i].v, &e[i].w);\n    qsort(e, m, sizeof(Edge), cmp);\n    for (int i = 0; i < n; i++) p[i] = i;\n    long long cost = 0; int used = 0;\n    for (int i = 0; i < m; i++) { int a = findp(e[i].u), b = findp(e[i].v); if (a != b) { p[b] = a; cost += e[i].w; used++; } }\n    printf("%lld\\n", used == n - 1 ? cost : -1LL); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Sums all edges instead of MST
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(sum(d[4+3*i] for i in range(d[1])))\n`,
    },
    pairs: [
      { n: 4, edges: [[0, 1, 10], [0, 2, 6], [0, 3, 5], [1, 3, 15], [2, 3, 4]] },
      { n: 4, edges: [[0, 1, 5], [2, 3, 7]] },
      { n: 1, edges: [] },
      { n: 3, edges: [[0, 1, 1], [1, 2, 2], [0, 2, 3]] },
      { n: 5, edges: [[0, 1, 2], [0, 3, 6], [1, 2, 3], [1, 3, 8], [1, 4, 5], [2, 4, 7], [3, 4, 9]] },
      { n: 3, edges: [[0, 1, 1000000000], [1, 2, 1000000000]] },
      { n: 4, edges: [[0, 1, 1], [0, 1, 5], [1, 2, 2], [2, 3, 3]] },
      { n: 2, edges: [] },
      { n: 4, edges: [[0, 1, 0], [1, 2, 0], [2, 3, 0]] },
      { n: 3, edges: [[0, 1, 4], [1, 2, 5], [2, 0, 1]] },
    ],
    makeCase: ({ n, edges }) => ({
      input: `${n} ${edges.length}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveMST(n, edges),
    }),
    explanations: ['Edges (2,3)=4, (0,3)=5, (0,1)=10 give MST weight 19.', 'Disconnected graph -> -1.'],
  }),

  // 9. Serialize and Deserialize Binary Tree
  buildSpec({
    slug: 'serialize-and-deserialize-binary-tree',
    title: 'Serialize and Deserialize Binary Tree',
    description: 'Given a binary tree in level-order format (N for null), serialize it into a string representation, deserialize it back into a binary tree, and print the non-null node values in level-order (or EMPTY if the tree is empty).',
    inputFormat: 'Line 1: k. Line 2 (if k > 0): k tokens (integers or N).',
    outputFormat: 'Space-separated non-null values in level-order, or EMPTY.',
    constraints: '0 <= k <= 5000',
    level: 'advanced',
    primaryTopicId: 'advanced-trees-tries',
    subtopicId: 'advanced-trees-tries.serialization',
    patternIds: ['tree-dfs', 'tree-bfs'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0])\n    if k == 0 or toks[1] == 'N': print("EMPTY"); return\n    vals = [None if t == 'N' else int(t) for t in toks[1:1+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    ser = []\n    def pre(u):\n        if u is None: ser.append('#'); return\n        ser.append(str(u[0])); pre(u[1]); pre(u[2])\n    pre(root)\n    data = ','.join(ser).split(','); idx = [0]\n    def des():\n        t = data[idx[0]]; idx[0] += 1\n        if t == '#': return None\n        return [int(t), des(), des()]\n    r2 = des(); bfs = deque([r2]); out = []\n    while bfs:\n        u = bfs.popleft(); out.append(str(u[0]))\n        if u[1]: bfs.append(u[1])\n        if u[2]: bfs.append(u[2])\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    static void ser(Node u, StringBuilder sb) { if (u == null) { sb.append("#,"); return; } sb.append(u.v).append(','); ser(u.l, sb); ser(u.r, sb); }\n    static int si = 0;\n    static Node des(String[] d) { if (d[si].equals("#")) { si++; return null; } Node u = new Node(Integer.parseInt(d[si++])); u.l = des(d); u.r = des(d); return u; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(); if (k == 0) { System.out.println("EMPTY"); return; }\n        String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        if (toks[0].equals("N")) { System.out.println("EMPTY"); return; }\n        Node root = new Node(Integer.parseInt(toks[0])); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        StringBuilder sb = new StringBuilder(); ser(root, sb);\n        Node r2 = des(sb.toString().split(","));\n        q.clear(); q.add(r2); StringBuilder out = new StringBuilder();\n        while (!q.isEmpty()) {\n            Node u = q.poll(); if (out.length() > 0) out.append(' '); out.append(u.v);\n            if (u.l != null) q.add(u.l); if (u.r != null) q.add(u.r);\n        }\n        System.out.println(out);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nvoid ser(Node* u, vector<string>& s) { if (!u) { s.push_back("#"); return; } s.push_back(to_string(u->v)); ser(u->l, s); ser(u->r, s); }\nNode* des(const vector<string>& s, int& i) { if (s[i] == "#") { i++; return nullptr; } Node* u = new Node(stoi(s[i++])); u->l = des(s, i); u->r = des(s, i); return u; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0; if (k == 0) { cout << "EMPTY\\n"; return 0; }\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    if (toks[0] == "N") { cout << "EMPTY\\n"; return 0; }\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    vector<string> s; ser(root, s); int si = 0; Node* r2 = des(s, si);\n    queue<Node*> bfs; bfs.push(r2); bool f = true;\n    while (!bfs.empty()) {\n        Node* u = bfs.front(); bfs.pop(); cout << (f ? "" : " ") << u->v; f = false;\n        if (u->l) bfs.push(u->l); if (u->r) bfs.push(u->r);\n    }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005];\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0; if (k == 0) { printf("EMPTY\\n"); return 0; }\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); if (tok[0] == 'N') { printf("EMPTY\\n"); return 0; }\n    val[0] = atoi(tok); int nc = 1, h = 0, t = 1, i = 1; q[0] = 0;\n    while (h < t && i < k) {\n        int cur = q[h++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[t++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[t++] = nc++; } i++; }\n    }\n    h = 0; t = 1; q[0] = 0; int f = 1;\n    while (h < t) {\n        int u = q[h++]; printf("%s%d", f ? "" : " ", val[u]); f = 0;\n        if (lc[u] != -1) q[t++] = lc[u]; if (rc[u] != -1) q[t++] = rc[u];\n    }\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: [
      [1, 2, 3, null, null, 4, 5],
      [],
      [1],
      [1, 2],
      [1, null, 2, null, 3],
      [-10, 9, 20, null, null, 15, 7],
      [10, 5, 15, 3, 7, 12, 18],
      [1, 2, 3, 4, 5, 6, 7],
      [5, 4, null, 3, null, 2],
      [0, -1, 1],
    ],
    makeCase: (arr) => ({
      input: arr.length ? `${arr.length}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}` : '0',
      output: solveSerializeTree(arr),
    }),
    explanations: ['Reconstructed level-order is 1 2 3 4 5.', 'Empty tree outputs EMPTY.'],
  }),
];

module.exports = { intermediateMissingReqBatch7B };
