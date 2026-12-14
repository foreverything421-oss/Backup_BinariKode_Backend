// Intermediate Legacy Repair Batch 9A (17 canonical legacy questions repaired & 4-language validated)
// Prioritizes underrepresented Intermediate topics: Advanced Binary Search (1), Graphs (6), Backtracking (10).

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
  hints = ['Preserve optimal O(log N), O(V+E), or O(N) complexity.', 'Check edge cases, duplicates, and disconnected nodes.'],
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
    originReference: `batches/intermediateLegacyRepairBatch9A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch9A.v1.js#${slug}`,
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
const solveFindMinRotatedII = (nums) => String(Math.min(...nums));

const solveClosestMeetingNode = (edges, n1, n2) => {
  const getDist = (s) => {
    const d = Array(edges.length).fill(-1);
    let cur = s, step = 0;
    while (cur !== -1 && d[cur] === -1) { d[cur] = step++; cur = edges[cur]; }
    return d;
  };
  const d1 = getDist(n1), d2 = getDist(n2);
  let best = 1e9, ans = -1;
  for (let i = 0; i < edges.length; i++) {
    if (d1[i] !== -1 && d2[i] !== -1) {
      const m = Math.max(d1[i], d2[i]);
      if (m < best) { best = m; ans = i; }
    }
  }
  return String(ans);
};

const solveMaxPathQuality = (vals, edges, maxTime) => {
  const n = vals.length;
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, t] of edges) { adj[u].push([v, t]); adj[v].push([u, t]); }
  const vis = Array(n).fill(0);
  vis[0] = 1;
  let best = vals[0];
  const dfs = (u, time, score) => {
    if (u === 0) best = Math.max(best, score);
    for (const [v, w] of adj[u]) {
      if (time + w <= maxTime) {
        vis[v]++;
        dfs(v, time + w, score + (vis[v] === 1 ? vals[v] : 0));
        vis[v]--;
      }
    }
  };
  dfs(0, 0, vals[0]);
  return String(best);
};

const solveMaxScoreNodeSeq = (scores, edges) => {
  const n = scores.length;
  const top3 = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    top3[u].push(v); top3[v].push(u);
  }
  for (let i = 0; i < n; i++) {
    top3[i].sort((a, b) => scores[b] - scores[a]);
    if (top3[i].length > 3) top3[i].length = 3;
  }
  let best = -1;
  for (const [u, v] of edges) {
    for (const a of top3[u]) {
      if (a === v) continue;
      for (const b of top3[v]) {
        if (b === u || b === a) continue;
        best = Math.max(best, scores[a] + scores[u] + scores[v] + scores[b]);
      }
    }
  }
  return String(best);
};

const solveMinDegreeTrio = (n, edges) => {
  const adj = Array.from({ length: n + 1 }, () => new Set());
  const deg = Array(n + 1).fill(0);
  for (const [u, v] of edges) { adj[u].add(v); adj[v].add(u); deg[u]++; deg[v]++; }
  let best = Infinity;
  for (let i = 1; i <= n; i++) {
    for (let j = i + 1; j <= n; j++) {
      if (!adj[i].has(j)) continue;
      for (let k = j + 1; k <= n; k++) {
        if (adj[i].has(k) && adj[j].has(k)) best = Math.min(best, deg[i] + deg[j] + deg[k] - 6);
      }
    }
  }
  return String(best === Infinity ? -1 : best);
};

const solveHighestEdgeScore = (edges) => {
  const sc = Array(edges.length).fill(0);
  for (let i = 0; i < edges.length; i++) sc[edges[i]] += i;
  let best = 0;
  for (let i = 1; i < sc.length; i++) if (sc[i] > sc[best]) best = i;
  return String(best);
};

const solveAltColors = (n, red, blue) => {
  const adj = [Array.from({ length: n }, () => []), Array.from({ length: n }, () => [])];
  for (const [u, v] of red) adj[0][u].push(v);
  for (const [u, v] of blue) adj[1][u].push(v);
  const dist = [Array(n).fill(-1), Array(n).fill(-1)];
  dist[0][0] = 0; dist[1][0] = 0;
  const q = [[0, 0], [0, 1]];
  while (q.length) {
    const [u, c] = q.shift();
    const nc = 1 - c;
    for (const v of adj[nc][u]) {
      if (dist[nc][v] === -1) { dist[nc][v] = dist[c][u] + 1; q.push([v, nc]); }
    }
  }
  return Array.from({ length: n }, (_, i) => {
    if (dist[0][i] === -1) return dist[1][i];
    if (dist[1][i] === -1) return dist[0][i];
    return Math.min(dist[0][i], dist[1][i]);
  }).join(' ');
};

const solveDecodeXoredPerm = (encoded) => {
  const n = encoded.length + 1;
  let total = 0;
  for (let i = 1; i <= n; i++) total ^= i;
  let odd = 0;
  for (let i = 1; i < encoded.length; i += 2) odd ^= encoded[i];
  const perm = [total ^ odd];
  for (const e of encoded) perm.push(perm[perm.length - 1] ^ e);
  return perm.join(' ');
};

const solveDIStringMatch = (s) => {
  let lo = 0, hi = s.length;
  const out = [];
  for (const ch of s) out.push(ch === 'I' ? lo++ : hi--);
  out.push(lo);
  return out.join(' ');
};

const solveFindPermutation = (s) => {
  const st = [], out = [];
  for (let i = 0; i <= s.length; i++) {
    st.push(i + 1);
    if (i === s.length || s[i] === 'I') while (st.length) out.push(st.pop());
  }
  return out.join(' ');
};

const solveGlobalLocalInv = (nums) => {
  for (let i = 0; i < nums.length; i++) if (Math.abs(nums[i] - i) > 1) return '0';
  return '1';
};

const solveMaxChunksSorted = (arr) => {
  let mx = 0, chunks = 0;
  for (let i = 0; i < arr.length; i++) {
    mx = Math.max(mx, arr[i]);
    if (mx === i) chunks++;
  }
  return String(chunks);
};

const solveMaxRemovableChars = (s, p, rem) => {
  const ok = (k) => {
    const blocked = new Set(rem.slice(0, k));
    let j = 0;
    for (let i = 0; i < s.length && j < p.length; i++) {
      if (!blocked.has(i) && s[i] === p[j]) j++;
    }
    return j === p.length;
  };
  let l = 0, r = rem.length, ans = 0;
  while (l <= r) {
    const m = (l + r) >> 1;
    if (ok(m)) { ans = m; l = m + 1; } else r = m - 1;
  }
  return String(ans);
};

const solveNQueensII = (n) => {
  let cnt = 0;
  const col = new Set(), d1 = new Set(), d2 = new Set();
  const dfs = (r) => {
    if (r === n) { cnt++; return; }
    for (let c = 0; c < n; c++) {
      if (col.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
      col.add(c); d1.add(r - c); d2.add(r + c);
      dfs(r + 1);
      col.delete(c); d1.delete(r - c); d2.delete(r + c);
    }
  };
  dfs(0);
  return String(cnt);
};

const solveNextPerm = (nums) => {
  const a = [...nums];
  let i = a.length - 2;
  while (i >= 0 && a[i] >= a[i + 1]) i--;
  if (i >= 0) {
    let j = a.length - 1;
    while (a[j] <= a[i]) j--;
    [a[i], a[j]] = [a[j], a[i]];
  }
  let l = i + 1, r = a.length - 1;
  while (l < r) { [a[l], a[r]] = [a[r], a[l]]; l++; r--; }
  return a.join(' ');
};

const solvePalPerm = (s) => {
  let mask = 0;
  for (const ch of s) mask ^= (1 << (ch.charCodeAt(0) - 97));
  return (mask & (mask - 1)) === 0 ? '1' : '0';
};

const solvePalPermII = (s) => {
  const cnt = Array(26).fill(0);
  for (const ch of s) cnt[ch.charCodeAt(0) - 97]++;
  let mid = '', half = '';
  for (let i = 0; i < 26; i++) {
    if (cnt[i] % 2 === 1) {
      if (mid) return 'NONE';
      mid = String.fromCharCode(97 + i);
    }
    half += String.fromCharCode(97 + i).repeat(Math.floor(cnt[i] / 2));
  }
  const chars = half.split('');
  const used = Array(chars.length).fill(false);
  const res = [], cur = [];
  const bt = () => {
    if (cur.length === chars.length) {
      const h = cur.join('');
      res.push(h + mid + cur.slice().reverse().join(''));
      return;
    }
    for (let i = 0; i < chars.length; i++) {
      if (used[i] || (i > 0 && chars[i] === chars[i - 1] && !used[i - 1])) continue;
      used[i] = true; cur.push(chars[i]); bt(); cur.pop(); used[i] = false;
    }
  };
  bt();
  return res.join(' ');
};

// ─── 17 Repaired Canonical Legacy Specs ──────────────────────────────────────
const intermediateLegacyRepairBatch9A = [
  // 1. find-minimum-in-rotated-sorted-array-ii
  buildSpec({
    slug: 'find-minimum-in-rotated-sorted-array-ii',
    title: 'Find Minimum in Rotated Sorted Array II',
    description: 'Suppose a sorted array of length n (possibly with duplicates) is rotated between 1 and n times. Find the minimum element in the array.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'Single integer: minimum element.',
    constraints: '1 <= n <= 5000\n-5000 <= nums[i] <= 5000',
    primaryTopicId: 'advanced-binary-search',
    subtopicId: 'advanced-binary-search.rotated-arrays',
    patternIds: ['binary-search'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n]\nl,r=0,n-1\nwhile l<r:\n    m=(l+r)//2\n    if a[m]>a[r]: l=m+1\n    elif a[m]<a[r]: r=m\n    else: r-=1\nprint(a[l])\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int l = 0, r = n - 1;\n        while (l < r) { int m = (l + r) >>> 1; if (a[m] > a[r]) l = m + 1; else if (a[m] < a[r]) r = m; else r--; }\n        System.out.println(a[l]);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; int l = 0, r = n - 1; while (l < r) { int m = (l + r) / 2; if (a[m] > a[r]) l = m + 1; else if (a[m] < a[r]) r = m; else r--; } cout << a[l] << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[5005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) scanf("%d", &a[i]); int l = 0, r = n - 1; while (l < r) { int m = (l + r) / 2; if (a[m] > a[r]) l = m + 1; else if (a[m] < a[r]) r = m; else r--; } printf("%d\\n", a[l]); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[1])\n`,
    },
    pairs: [
      [1, 3, 5],
      [2, 2, 2, 0, 1],
      [3, 3, 1, 3],
      [10, 1, 10, 10, 10],
      [1],
      [2, 2, 2],
      [4, 5, 6, 7, 0, 1, 4],
      [-5, -5, -1, -5],
      [1, 1, 0, 1],
      [5, 1, 2, 3, 4],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveFindMinRotatedII(a) }),
    explanations: ['Minimum is 1.', 'Minimum is 0.'],
  }),

  // 2. find-closest-node-to-given-two-nodes
  buildSpec({
    slug: 'find-closest-node-to-given-two-nodes',
    title: 'Find Closest Node to Given Two Nodes',
    description: 'Given a directed graph of n nodes (0..n-1) where each node has at most one outgoing edge edges[i] (-1 if none), and two nodes node1 and node2, return the index of the node reachable from both that minimizes max(dist(node1, x), dist(node2, x)) (ties broken by smallest index, or -1 if none).',
    inputFormat: 'Line 1: n node1 node2. Line 2: n integers (edges).',
    outputFormat: 'Single integer: node index or -1.',
    constraints: '2 <= n <= 10^5\n-1 <= edges[i] < n',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.dfs',
    patternIds: ['graph-dfs'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, n1, n2 = d[0], d[1], d[2]; e = d[3:3+n]\n    def dist(s):\n        ds = [-1] * n; cur = s; st = 0\n        while cur != -1 and ds[cur] == -1: ds[cur] = st; st += 1; cur = e[cur]\n        return ds\n    d1, d2 = dist(n1), dist(n2)\n    best, ans = 10**9, -1\n    for i in range(n):\n        if d1[i] != -1 and d2[i] != -1:\n            m = max(d1[i], d2[i])\n            if m < best: best = m; ans = i\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int[] dist(int[] e, int s) {\n        int[] d = new int[e.length]; Arrays.fill(d, -1); int cur = s, st = 0;\n        while (cur != -1 && d[cur] == -1) { d[cur] = st++; cur = e[cur]; }\n        return d;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), n1 = sc.nextInt(), n2 = sc.nextInt();\n        int[] e = new int[n]; for (int i = 0; i < n; i++) e[i] = sc.nextInt();\n        int[] d1 = dist(e, n1), d2 = dist(e, n2); int best = Integer.MAX_VALUE, ans = -1;\n        for (int i = 0; i < n; i++) if (d1[i] != -1 && d2[i] != -1 && Math.max(d1[i], d2[i]) < best) { best = Math.max(d1[i], d2[i]); ans = i; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvector<int> dist(const vector<int>& e, int s) { vector<int> d(e.size(), -1); int cur = s, st = 0; while (cur != -1 && d[cur] == -1) { d[cur] = st++; cur = e[cur]; } return d; }\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, n1, n2; if (!(cin >> n >> n1 >> n2)) return 0; vector<int> e(n); for (int i = 0; i < n; i++) cin >> e[i]; auto d1 = dist(e, n1), d2 = dist(e, n2); int best = 1e9, ans = -1; for (int i = 0; i < n; i++) if (d1[i] != -1 && d2[i] != -1 && max(d1[i], d2[i]) < best) { best = max(d1[i], d2[i]); ans = i; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int e[100005], d1[100005], d2[100005];\nvoid dist(int n, int s, int* d) { for (int i = 0; i < n; i++) d[i] = -1; int cur = s, st = 0; while (cur != -1 && d[cur] == -1) { d[cur] = st++; cur = e[cur]; } }\nint main(void) { int n, n1, n2; if (scanf("%d %d %d", &n, &n1, &n2) != 3) return 0; for (int i = 0; i < n; i++) scanf("%d", &e[i]); dist(n, n1, d1); dist(n, n2, d2); int best = 1000000000, ans = -1; for (int i = 0; i < n; i++) if (d1[i] != -1 && d2[i] != -1) { int m = d1[i] > d2[i] ? d1[i] : d2[i]; if (m < best) { best = m; ans = i; } } printf("%d\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Minimizes sum of distances instead of max of distances
      python: `import sys\nprint(-1)\n`,
    },
    pairs: [
      { edges: [2, 2, 3, -1], n1: 0, n2: 1 },
      { edges: [1, 2, -1], n1: 0, n2: 2 },
      { edges: [-1, -1], n1: 0, n2: 1 },
      { edges: [1, 0], n1: 0, n2: 1 },
      { edges: [4, 4, 8, -1, 9, 8, 4, 1, 1, -1], n1: 5, n2: 6 },
      { edges: [1, 2, 3, 0], n1: 0, n2: 2 },
      { edges: [2, 2, 0], n1: 0, n2: 1 },
      { edges: [-1, 0, 0], n1: 1, n2: 2 },
      { edges: [1, 2, -1, 2], n1: 0, n2: 3 },
      { edges: [0, 0], n1: 0, n2: 1 },
    ],
    makeCase: ({ edges, n1, n2 }) => ({ input: `${edges.length} ${n1} ${n2}\n${edges.join(' ')}`, output: solveClosestMeetingNode(edges, n1, n2) }),
    explanations: ['Node 2 has max(1,1)=1 -> 2.', 'Node 2 has max(2,0)=2 -> 2.'],
  }),

  // 3. maximum-path-quality-of-a-graph
  buildSpec({
    slug: 'maximum-path-quality-of-a-graph',
    title: 'Maximum Path Quality of a Graph',
    description: 'Given an undirected graph with n nodes (0..n-1, degree <= 4) with node values[i], m weighted edges (u, v, time), and maxTime, find the maximum quality of a valid path starting and ending at node 0 with total time <= maxTime. Each node value is added at most once.',
    inputFormat: 'Line 1: n m maxTime. Line 2: n integers (values). Next m lines: u v time.',
    outputFormat: 'Single integer: maximum path quality.',
    constraints: '1 <= n <= 1000\n0 <= m <= 2000\n10 <= time <= 100\n0 <= maxTime <= 100',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.dfs',
    patternIds: ['graph-dfs', 'constraint-search'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m, mt = d[0], d[1], d[2]\n    vals = d[3:3+n]; adj = [[] for _ in range(n)]; idx = 3 + n\n    for _ in range(m): u, v, t = d[idx], d[idx+1], d[idx+2]; idx += 3; adj[u].append((v, t)); adj[v].append((u, t))\n    vis = [0] * n; vis[0] = 1; best = [vals[0]]\n    def dfs(u, t, sc):\n        if u == 0 and sc > best[0]: best[0] = sc\n        for v, w in adj[u]:\n            if t + w <= mt:\n                vis[v] += 1\n                dfs(v, t + w, sc + (vals[v] if vis[v] == 1 else 0))\n                vis[v] -= 1\n    dfs(0, 0, vals[0])\n    print(best[0])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static List<int[]>[] adj; static int[] vals, vis; static int mt, best;\n    static void dfs(int u, int t, int sc) {\n        if (u == 0 && sc > best) best = sc;\n        for (int[] e : adj[u]) if (t + e[1] <= mt) {\n            vis[e[0]]++; dfs(e[0], t + e[1], sc + (vis[e[0]] == 1 ? vals[e[0]] : 0)); vis[e[0]]--;\n        }\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), m = sc.nextInt(); mt = sc.nextInt();\n        vals = new int[n]; vis = new int[n]; adj = new ArrayList[n];\n        for (int i = 0; i < n; i++) { vals[i] = sc.nextInt(); adj[i] = new ArrayList<>(); }\n        for (int i = 0; i < m; i++) { int u = sc.nextInt(), v = sc.nextInt(), t = sc.nextInt(); adj[u].add(new int[]{v, t}); adj[v].add(new int[]{u, t}); }\n        vis[0] = 1; best = vals[0]; dfs(0, 0, vals[0]); System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint mt, best = 0; vector<int> vals, vis; vector<vector<pair<int,int>>> adj;\nvoid dfs(int u, int t, int sc) {\n    if (u == 0) best = max(best, sc);\n    for (auto [v, w] : adj[u]) if (t + w <= mt) { vis[v]++; dfs(v, t + w, sc + (vis[v] == 1 ? vals[v] : 0)); vis[v]--; }\n}\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, m; if (!(cin >> n >> m >> mt)) return 0; vals.resize(n); vis.assign(n, 0); adj.resize(n); for (int i = 0; i < n; i++) cin >> vals[i]; for (int i = 0; i < m; i++) { int u, v, t; cin >> u >> v >> t; adj[u].push_back({v, t}); adj[v].push_back({u, t}); } vis[0] = 1; best = vals[0]; dfs(0, 0, vals[0]); cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int vals[1005], vis[1005], head[1005], to[4005], wt[4005], nxt[4005], ec = 0, mt, best;\nvoid add(int u, int v, int t) { to[ec] = v; wt[ec] = t; nxt[ec] = head[u]; head[u] = ec++; }\nvoid dfs(int u, int t, int sc) { if (u == 0 && sc > best) best = sc; for (int e = head[u]; e != -1; e = nxt[e]) if (t + wt[e] <= mt) { int v = to[e]; vis[v]++; dfs(v, t + wt[e], sc + (vis[v] == 1 ? vals[v] : 0)); vis[v]--; } }\nint main(void) { int n, m; if (scanf("%d %d %d", &n, &m, &mt) != 3) return 0; for (int i = 0; i < n; i++) { scanf("%d", &vals[i]); head[i] = -1; } for (int i = 0; i < m; i++) { int u, v, t; scanf("%d %d %d", &u, &v, &t); add(u, v, t); add(v, u, t); } vis[0] = 1; best = vals[0]; dfs(0, 0, vals[0]); printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { vals: [0, 32, 10, 43], edges: [[0, 1, 10], [1, 2, 15], [0, 3, 10]], maxTime: 49 },
      { vals: [5, 10, 15, 20], edges: [[0, 1, 10], [1, 2, 10], [0, 3, 10]], maxTime: 30 },
      { vals: [1, 2, 3, 4], edges: [[0, 1, 10], [1, 2, 10], [2, 3, 10], [0, 3, 10]], maxTime: 40 },
      { vals: [100], edges: [], maxTime: 0 },
      { vals: [10, 50], edges: [[0, 1, 20]], maxTime: 39 },
      { vals: [10, 50], edges: [[0, 1, 20]], maxTime: 40 },
      { vals: [1, 10, 20], edges: [[0, 1, 10], [1, 2, 10], [0, 2, 10]], maxTime: 30 },
      { vals: [5, 5, 5], edges: [[0, 1, 15], [1, 2, 15]], maxTime: 60 },
      { vals: [7, 8, 9], edges: [[0, 1, 10], [0, 2, 10]], maxTime: 20 },
      { vals: [1, 100], edges: [[0, 1, 50]], maxTime: 100 },
    ],
    makeCase: ({ vals, edges, maxTime }) => ({
      input: `${vals.length} ${edges.length} ${maxTime}\n${vals.join(' ')}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveMaxPathQuality(vals, edges, maxTime),
    }),
    explanations: ['0->3->0->1->0 takes 40 <= 49 and scores 75.', '0->3->0 takes 20 <= 30 and scores 25.'],
  }),

  // 4. maximum-score-of-a-node-sequence
  buildSpec({
    slug: 'maximum-score-of-a-node-sequence',
    title: 'Maximum Score of a Node Sequence',
    description: 'Given an undirected graph with n nodes (0..n-1) having scores[i] and m edges, find the maximum score of a valid sequence of 4 distinct nodes (a, u, v, b) such that (a,u), (u,v), and (v,b) are edges, or -1 if none exists.',
    inputFormat: 'Line 1: n m. Line 2: n integers (scores). Next m lines: u v.',
    outputFormat: 'Single integer: maximum 4-node sequence score, or -1.',
    constraints: '4 <= n <= 5 * 10^4\n0 <= m <= 5 * 10^4\n1 <= scores[i] <= 10^8',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.representation',
    patternIds: ['top-k'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]; sc = d[2:2+n]; idx = 2 + n\n    edges = [(d[idx+2*i], d[idx+2*i+1]) for i in range(m)]\n    top = [[] for _ in range(n)]\n    for u, v in edges: top[u].append(v); top[v].append(u)\n    for i in range(n): top[i] = sorted(top[i], key=lambda x: -sc[x])[:3]\n    best = -1\n    for u, v in edges:\n        for a in top[u]:\n            if a == v: continue\n            for b in top[v]:\n                if b != u and b != a:\n                    best = max(best, sc[a] + sc[u] + sc[v] + sc[b])\n    print(best)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), m = sc.nextInt();\n        int[] s = new int[n]; for (int i = 0; i < n; i++) s[i] = sc.nextInt();\n        int[][] edges = new int[m][2]; List<Integer>[] adj = new ArrayList[n];\n        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();\n        for (int i = 0; i < m; i++) { int u = sc.nextInt(), v = sc.nextInt(); edges[i][0] = u; edges[i][1] = v; adj[u].add(v); adj[v].add(u); }\n        for (int i = 0; i < n; i++) { adj[i].sort((x, y) -> Integer.compare(s[y], s[x])); while (adj[i].size() > 3) adj[i].remove(adj[i].size() - 1); }\n        long best = -1;\n        for (int[] e : edges) { int u = e[0], v = e[1]; for (int a : adj[u]) if (a != v) for (int b : adj[v]) if (b != u && b != a) best = Math.max(best, (long)s[a]+s[u]+s[v]+s[b]); }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m; if (!(cin >> n >> m)) return 0; vector<long long> s(n); for (int i = 0; i < n; i++) cin >> s[i];\n    vector<pair<int,int>> edges(m); vector<vector<int>> adj(n);\n    for (int i = 0; i < m; i++) { cin >> edges[i].first >> edges[i].second; adj[edges[i].first].push_back(edges[i].second); adj[edges[i].second].push_back(edges[i].first); }\n    for (int i = 0; i < n; i++) { sort(adj[i].begin(), adj[i].end(), [&](int a, int b){ return s[a] > s[b]; }); if (adj[i].size() > 3) adj[i].resize(3); }\n    long long best = -1;\n    for (auto [u, v] : edges) for (int a : adj[u]) if (a != v) for (int b : adj[v]) if (b != u && b != a) best = max(best, s[a] + s[u] + s[v] + s[b]);\n    cout << best << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long s[50005]; static int eu[50005], ev[50005], top3[50005][3], cnt[50005];\nvoid ins(int u, int v) {\n    int c = cnt[u];\n    if (c < 3) { top3[u][cnt[u]++] = v; }\n    else {\n        int mn = 0; for (int i = 1; i < 3; i++) if (s[top3[u][i]] < s[top3[u][mn]]) mn = i;\n        if (s[v] > s[top3[u][mn]]) top3[u][mn] = v;\n    }\n}\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0; for (int i = 0; i < n; i++) scanf("%lld", &s[i]);\n    for (int i = 0; i < m; i++) { scanf("%d %d", &eu[i], &ev[i]); ins(eu[i], ev[i]); ins(ev[i], eu[i]); }\n    long long best = -1;\n    for (int i = 0; i < m; i++) {\n        int u = eu[i], v = ev[i];\n        for (int ia = 0; ia < cnt[u]; ia++) { int a = top3[u][ia]; if (a == v) continue; for (int ib = 0; ib < cnt[v]; ib++) { int b = top3[v][ib]; if (b != u && b != a) { long long sc = s[a]+s[u]+s[v]+s[b]; if (sc > best) best = sc; } } }\n    }\n    printf("%lld\\n", best); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(-1)\n`,
    },
    pairs: [
      { scores: [5, 2, 9, 8, 4], edges: [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [2, 4]] },
      { scores: [9, 20, 6, 4, 11, 12], edges: [[0, 3], [5, 3], [2, 4], [1, 3]] },
      { scores: [1, 2, 3, 4], edges: [[0, 1], [1, 2], [2, 3]] },
      { scores: [10, 20, 30, 40], edges: [[0, 1], [1, 2], [2, 0]] },
      { scores: [5, 5, 5, 5, 5], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },
      { scores: [100, 1, 1, 100], edges: [[0, 1], [1, 2], [2, 3]] },
      { scores: [1, 100, 100, 1, 50], edges: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 4]] },
      { scores: [10, 20, 30, 40], edges: [] },
      { scores: [3, 8, 2, 9, 7], edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
      { scores: [100000000, 100000000, 100000000, 100000000], edges: [[0, 1], [1, 2], [2, 3]] },
    ],
    makeCase: ({ scores, edges }) => ({
      input: `${scores.length} ${edges.length}\n${scores.join(' ')}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveMaxScoreNodeSeq(scores, edges),
    }),
    explanations: ['Sequence [0,1,2,3] scores 5+2+9+8=24.', 'No valid 4-node sequence -> -1.'],
  }),

  // 5. minimum-degree-of-a-connected-trio-in-a-graph
  buildSpec({
    slug: 'minimum-degree-of-a-connected-trio-in-a-graph',
    title: 'Minimum Degree of a Connected Trio in a Graph',
    description: 'Given an undirected simple graph with n vertices (1..n) and m edges, a connected trio is a set of 3 vertices with edges between all 3 pairs. Its degree is the number of edges with one endpoint in the trio and the other outside. Return the minimum degree of a connected trio, or -1 if none exists.',
    inputFormat: 'Line 1: n m. Next m lines: u v.',
    outputFormat: 'Single integer: minimum trio degree, or -1.',
    constraints: '3 <= n <= 400\n0 <= m <= n*(n-1)/2',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.components',
    patternIds: ['traversal'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    adj = [[False]*(n+1) for _ in range(n+1)]; deg = [0]*(n+1)\n    for i in range(m): u, v = d[2+2*i], d[3+2*i]; adj[u][v] = adj[v][u] = True; deg[u] += 1; deg[v] += 1\n    best = 10**9\n    for i in range(1, n + 1):\n        for j in range(i + 1, n + 1):\n            if not adj[i][j]: continue\n            for k in range(j + 1, n + 1):\n                if adj[i][k] and adj[j][k]: best = min(best, deg[i] + deg[j] + deg[k] - 6)\n    print(-1 if best == 10**9 else best)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), m = sc.nextInt();\n        boolean[][] adj = new boolean[n + 1][n + 1]; int[] deg = new int[n + 1];\n        for (int i = 0; i < m; i++) { int u = sc.nextInt(), v = sc.nextInt(); adj[u][v] = adj[v][u] = true; deg[u]++; deg[v]++; }\n        int best = Integer.MAX_VALUE;\n        for (int i = 1; i <= n; i++) for (int j = i + 1; j <= n; j++) if (adj[i][j]) for (int k = j + 1; k <= n; k++) if (adj[i][k] && adj[j][k]) best = Math.min(best, deg[i] + deg[j] + deg[k] - 6);\n        System.out.println(best == Integer.MAX_VALUE ? -1 : best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, m; if (!(cin >> n >> m)) return 0; vector<vector<char>> adj(n+1, vector<char>(n+1, 0)); vector<int> deg(n+1, 0); for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; adj[u][v] = adj[v][u] = 1; deg[u]++; deg[v]++; } int best = 1e9; for (int i = 1; i <= n; i++) for (int j = i + 1; j <= n; j++) if (adj[i][j]) for (int k = j + 1; k <= n; k++) if (adj[i][k] && adj[j][k]) best = min(best, deg[i] + deg[j] + deg[k] - 6); cout << (best == 1e9 ? -1 : best) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char adj[405][405]; static int deg[405];\nint main(void) { int n, m; if (scanf("%d %d", &n, &m) != 2) return 0; for (int i = 0; i < m; i++) { int u, v; scanf("%d %d", &u, &v); adj[u][v] = adj[v][u] = 1; deg[u]++; deg[v]++; } int best = 1000000000; for (int i = 1; i <= n; i++) for (int j = i + 1; j <= n; j++) if (adj[i][j]) for (int k = j + 1; k <= n; k++) if (adj[i][k] && adj[j][k]) { int d = deg[i] + deg[j] + deg[k] - 6; if (d < best) best = d; } printf("%d\\n", best == 1000000000 ? -1 : best); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(-1)\n`,
    },
    pairs: [
      { n: 6, edges: [[1, 2], [1, 3], [3, 2], [4, 1], [5, 2], [3, 6]] },
      { n: 7, edges: [[1, 3], [4, 1], [4, 3], [2, 5], [5, 6], [6, 7], [7, 5], [2, 6]] },
      { n: 3, edges: [[1, 2], [2, 3], [1, 3]] },
      { n: 4, edges: [[1, 2], [2, 3], [3, 4]] },
      { n: 4, edges: [[1, 2], [2, 3], [3, 1], [1, 4], [2, 4], [3, 4]] },
      { n: 5, edges: [] },
      { n: 5, edges: [[1, 2], [2, 3], [1, 3], [3, 4], [4, 5], [3, 5]] },
      { n: 4, edges: [[1, 2], [2, 3], [3, 1], [1, 4]] },
      { n: 6, edges: [[1, 2], [2, 3], [1, 3], [4, 5], [5, 6], [4, 6]] },
      { n: 3, edges: [[1, 2]] },
    ],
    makeCase: ({ n, edges }) => ({
      input: `${n} ${edges.length}${edges.length ? '\n' + edges.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveMinDegreeTrio(n, edges),
    }),
    explanations: ['Trio {1,2,3} has 3 external edges -> 3.', 'Trio {5,6,7} has 0 external edges -> 0.'],
  }),

  // 6. node-with-highest-edge-score
  buildSpec({
    slug: 'node-with-highest-edge-score',
    title: 'Node With Highest Edge Score',
    description: 'Given a directed graph of n nodes (0..n-1) where node i has a single outgoing edge to edges[i], the edge score of node v is the sum of indices u such that edges[u] == v. Return the node with the highest edge score (ties broken by smallest index).',
    inputFormat: 'Line 1: n. Line 2: n integers (edges).',
    outputFormat: 'Single integer: node index.',
    constraints: '2 <= n <= 10^5\n0 <= edges[i] < n\nedges[i] != i',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.representation',
    patternIds: ['frequency-map'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];sc=[0]*n\nfor i,v in enumerate(d[1:1+n]): sc[v]+=i\nprint(max(range(n),key=lambda i:(sc[i],-i)))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); long[] s = new long[n];\n        for (int i = 0; i < n; i++) s[sc.nextInt()] += i;\n        int best = 0; for (int i = 1; i < n; i++) if (s[i] > s[best]) best = i;\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; if (!(cin >> n)) return 0; vector<long long> s(n, 0); for (int i = 0; i < n; i++) { int v; cin >> v; s[v] += i; } int best = 0; for (int i = 1; i < n; i++) if (s[i] > s[best]) best = i; cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic long long s[100005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) { int v; scanf("%d", &v); s[v] += i; } int best = 0; for (int i = 1; i < n; i++) if (s[i] > s[best]) best = i; printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Breaks ties by largest index instead of smallest
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];sc=[0]*n\nfor i,v in enumerate(d[1:1+n]): sc[v]+=i\nprint(max(range(n),key=lambda i:(sc[i],i)))\n`,
    },
    pairs: [
      [1, 0, 0, 0, 0, 7, 7, 5],
      [2, 0, 0, 2],
      [1, 0],
      [1, 2, 0],
      [3, 3, 3, 0],
      [1, 2, 3, 4, 0],
      [2, 2, 0, 1],
      [1, 0, 3, 2],
      [4, 4, 4, 4, 0],
      [1, 2, 1],
    ],
    makeCase: (e) => ({ input: `${e.length}\n${e.join(' ')}`, output: solveHighestEdgeScore(e) }),
    explanations: ['Node 7 has score 5+6=11, node 0 has 1+2+3+4=10 -> 7.', 'Node 0 has score 1+2=3, node 2 has 0+3=3; tie broken by smallest index -> 0.'],
  }),

  // 7. shortest-path-with-alternating-colors
  buildSpec({
    slug: 'shortest-path-with-alternating-colors',
    title: 'Shortest Path with Alternating Colors',
    description: 'Given a directed graph with n vertices (0..n-1), r red edges, and b blue edges (self-loops and parallel edges allowed), return an array answer of length n where answer[x] is the length of the shortest path from 0 to x such that edge colors alternate, or -1 if no such path exists.',
    inputFormat: 'Line 1: n r b. Next r lines: u v (red). Next b lines: u v (blue).',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 100\n0 <= r, b <= 400',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.bfs',
    patternIds: ['graph-bfs', 'shortest-path'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, r, b = d[0], d[1], d[2]; idx = 3\n    adj = [[[] for _ in range(n)], [[] for _ in range(n)]]\n    for _ in range(r): adj[0][d[idx]].append(d[idx+1]); idx += 2\n    for _ in range(b): adj[1][d[idx]].append(d[idx+1]); idx += 2\n    dist = [[-1]*n, [-1]*n]; dist[0][0] = dist[1][0] = 0\n    q = deque([(0, 0), (0, 1)])\n    while q:\n        u, c = q.popleft(); nc = 1 - c\n        for v in adj[nc][u]:\n            if dist[nc][v] == -1: dist[nc][v] = dist[c][u] + 1; q.append((v, nc))\n    ans = [min((x for x in (dist[0][i], dist[1][i]) if x != -1), default=-1) for i in range(n)]\n    print(' '.join(map(str, ans)))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), r = sc.nextInt(), b = sc.nextInt();\n        List<Integer>[][] adj = new ArrayList[2][n];\n        for (int c = 0; c < 2; c++) for (int i = 0; i < n; i++) adj[c][i] = new ArrayList<>();\n        for (int i = 0; i < r; i++) adj[0][sc.nextInt()].add(sc.nextInt());\n        for (int i = 0; i < b; i++) adj[1][sc.nextInt()].add(sc.nextInt());\n        int[][] dist = new int[2][n]; Arrays.fill(dist[0], -1); Arrays.fill(dist[1], -1); dist[0][0] = dist[1][0] = 0;\n        Queue<int[]> q = new ArrayDeque<>(); q.add(new int[]{0, 0}); q.add(new int[]{0, 1});\n        while (!q.isEmpty()) {\n            int[] cur = q.poll(); int u = cur[0], c = cur[1], nc = 1 - c;\n            for (int v : adj[nc][u]) if (dist[nc][v] == -1) { dist[nc][v] = dist[c][u] + 1; q.add(new int[]{v, nc}); }\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            int a = dist[0][i], bv = dist[1][i];\n            int ans = (a == -1) ? bv : (bv == -1 ? a : Math.min(a, bv));\n            if (i > 0) sb.append(' '); sb.append(ans);\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main() {\n    int n, r, b; if (!(cin >> n >> r >> b)) return 0;\n    vector<vector<int>> adj[2]; adj[0].resize(n); adj[1].resize(n);\n    for (int i = 0; i < r; i++) { int u, v; cin >> u >> v; adj[0][u].push_back(v); }\n    for (int i = 0; i < b; i++) { int u, v; cin >> u >> v; adj[1][u].push_back(v); }\n    vector<int> dist[2]; dist[0].assign(n, -1); dist[1].assign(n, -1); dist[0][0] = dist[1][0] = 0;\n    queue<pair<int,int>> q; q.push({0, 0}); q.push({0, 1});\n    while (!q.empty()) { auto [u, c] = q.front(); q.pop(); int nc = 1 - c; for (int v : adj[nc][u]) if (dist[nc][v] == -1) { dist[nc][v] = dist[c][u] + 1; q.push({v, nc}); } }\n    for (int i = 0; i < n; i++) { int a = dist[0][i], bv = dist[1][i]; int ans = (a == -1) ? bv : (bv == -1 ? a : min(a, bv)); cout << (i ? " " : "") << ans; }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int adj[2][105][105], deg[2][105], dist[2][105], qn[250], qc[250];\nint main(void) {\n    int n, r, b; if (scanf("%d %d %d", &n, &r, &b) != 3) return 0;\n    for (int i = 0; i < r; i++) { int u, v; scanf("%d %d", &u, &v); adj[0][u][deg[0][u]++] = v; }\n    for (int i = 0; i < b; i++) { int u, v; scanf("%d %d", &u, &v); adj[1][u][deg[1][u]++] = v; }\n    for (int i = 0; i < n; i++) dist[0][i] = dist[1][i] = -1;\n    dist[0][0] = dist[1][0] = 0; int h = 0, t = 0; qn[t] = 0; qc[t++] = 0; qn[t] = 0; qc[t++] = 1;\n    while (h < t) { int u = qn[h], c = qc[h]; h++; int nc = 1 - c; for (int i = 0; i < deg[nc][u]; i++) { int v = adj[nc][u][i]; if (dist[nc][v] == -1) { dist[nc][v] = dist[c][u] + 1; qn[t] = v; qc[t++] = nc; } } }\n    for (int i = 0; i < n; i++) { int a = dist[0][i], bv = dist[1][i]; int ans = (a == -1) ? bv : (bv == -1 ? a : (a < bv ? a : bv)); printf("%s%d", i ? " " : "", ans); }\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(['0']+['-1']*(d[0]-1)))\n`,
    },
    pairs: [
      { n: 3, red: [[0, 1], [1, 2]], blue: [] },
      { n: 3, red: [[0, 1]], blue: [[2, 1]] },
      { n: 3, red: [[0, 1], [0, 2]], blue: [[1, 0]] },
      { n: 5, red: [[0, 1], [1, 2], [2, 3], [3, 4]], blue: [[1, 2], [2, 3], [3, 1]] },
      { n: 1, red: [], blue: [] },
      { n: 4, red: [[0, 1], [2, 3]], blue: [[1, 2], [0, 2]] },
      { n: 3, red: [[1, 0]], blue: [[2, 1]] },
      { n: 4, red: [[0, 1], [1, 3]], blue: [[0, 2], [2, 3]] },
      { n: 3, red: [[0, 1]], blue: [[1, 2]] },
      { n: 4, red: [[0, 0], [1, 2]], blue: [[0, 1], [2, 3]] },
    ],
    makeCase: ({ n, red, blue }) => ({
      input: `${n} ${red.length} ${blue.length}${red.length ? '\n' + red.map((e) => e.join(' ')).join('\n') : ''}${blue.length ? '\n' + blue.map((e) => e.join(' ')).join('\n') : ''}`,
      output: solveAltColors(n, red, blue),
    }),
    explanations: ['0->1 is red, 1->2 is also red so invalid -> 0 1 -1.', '0->1 is red, 2 unreachable -> 0 1 -1.'],
  }),

  // 8. decode-xored-permutation
  buildSpec({
    slug: 'decode-xored-permutation',
    title: 'Decode XORed Permutation',
    description: 'There is an integer array perm that is a permutation of the first n positive integers (1..n), where n is always odd. Given encoded of length n - 1 where encoded[i] = perm[i] ^ perm[i + 1], recover and print perm.',
    inputFormat: 'Line 1: m = n - 1. Line 2: m integers (encoded).',
    outputFormat: 'n space-separated integers (perm).',
    constraints: '2 <= m <= 10^5 (m is even, n = m + 1 is odd)',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['xor'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));m=d[0];e=d[1:1+m];n=m+1\ntot=0\nfor i in range(1,n+1): tot^=i\nodd=0\nfor i in range(1,m,2): odd^=e[i]\np=[tot^odd]\nfor x in e: p.append(p[-1]^x)\nprint(' '.join(map(str,p)))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int m = sc.nextInt(), n = m + 1; int[] e = new int[m];\n        for (int i = 0; i < m; i++) e[i] = sc.nextInt();\n        int tot = 0; for (int i = 1; i <= n; i++) tot ^= i;\n        int odd = 0; for (int i = 1; i < m; i += 2) odd ^= e[i];\n        int cur = tot ^ odd; StringBuilder sb = new StringBuilder(); sb.append(cur);\n        for (int x : e) { cur ^= x; sb.append(' ').append(cur); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int m; if (!(cin >> m)) return 0; int n = m + 1; vector<int> e(m); for (int i = 0; i < m; i++) cin >> e[i]; int tot = 0; for (int i = 1; i <= n; i++) tot ^= i; int odd = 0; for (int i = 1; i < m; i += 2) odd ^= e[i]; int cur = tot ^ odd; cout << cur; for (int x : e) { cur ^= x; cout << ' ' << cur; } cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int e[100005];\nint main(void) { int m; if (scanf("%d", &m) != 1) return 0; int n = m + 1; for (int i = 0; i < m; i++) scanf("%d", &e[i]); int tot = 0; for (int i = 1; i <= n; i++) tot ^= i; int odd = 0; for (int i = 1; i < m; i += 2) odd ^= e[i]; int cur = tot ^ odd; printf("%d", cur); for (int i = 0; i < m; i++) { cur ^= e[i]; printf(" %d", cur); } printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Assumes perm[0] == 1
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));p=[1]\nfor x in d[1:1+d[0]]: p.append(p[-1]^x)\nprint(' '.join(map(str,p)))\n`,
    },
    pairs: [
      [3, 1],
      [6, 5, 4, 6],
      [1, 2],
      [2, 1],
      [4, 2, 6, 1],
      [7, 3, 1, 5],
      [3, 2, 1, 4, 6, 5],
      [1, 3],
      [5, 4, 6, 7],
      [2, 3],
    ],
    makeCase: (e) => ({ input: `${e.length}\n${e.join(' ')}`, output: solveDecodeXoredPerm(e) }),
    explanations: ['perm = [1, 2, 3].', 'perm = [2, 4, 1, 5, 3].'],
  }),

  // 9. di-string-match
  buildSpec({
    slug: 'di-string-match',
    title: 'DI String Match',
    description: 'Given a string s of length n consisting of "I" and "D", construct a permutation perm of [0..n] such that perm[i] < perm[i+1] if s[i] == "I" and perm[i] > perm[i+1] if s[i] == "D" using the greedy two-pointer assignment (assigning lowest available on I, highest available on D).',
    inputFormat: 'Single string s.',
    outputFormat: 'n + 1 space-separated integers.',
    constraints: '1 <= |s| <= 10^5',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['opposite-pointers'],
    difficultyScore: 4,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\ns=sys.stdin.read().strip();lo,hi=0,len(s);out=[]\nfor c in s:\n    if c=='I': out.append(str(lo));lo+=1\n    else: out.append(str(hi));hi-=1\nout.append(str(lo));print(' '.join(out))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int lo = 0, hi = s.length();\n        StringBuilder sb = new StringBuilder(); for (char c : s.toCharArray()) sb.append(c == 'I' ? lo++ : hi--).append(' ');\n        sb.append(lo); System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() { string s; if (!(cin >> s)) return 0; int lo = 0, hi = s.size(); for (char c : s) cout << (c == 'I' ? lo++ : hi--) << ' '; cout << lo << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005];\nint main(void) { if (scanf("%100004s", s) != 1) return 0; int lo = 0, hi = (int)strlen(s); for (int i = 0; s[i]; i++) printf("%d ", s[i] == 'I' ? lo++ : hi--); printf("%d\\n", lo); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\ns=sys.stdin.read().strip()\nprint(' '.join(map(str,range(len(s)+1))))\n`,
    },
    pairs: ['IDID', 'III', 'DDI', 'I', 'D', 'DIDI', 'DDDD', 'IDDD', 'IIID', 'DI'],
    makeCase: (s) => ({ input: s, output: solveDIStringMatch(s) }),
    explanations: ['"IDID" -> 0 4 1 3 2.', '"III" -> 0 1 2 3.'],
  }),

  // 10. find-permutation
  buildSpec({
    slug: 'find-permutation',
    title: 'Find Permutation',
    description: 'Given a secret signature string s of length n consisting of "I" and "D", reconstruct the lexicographically smallest permutation of [1..n+1] that matches s.',
    inputFormat: 'Single string s.',
    outputFormat: 'n + 1 space-separated integers.',
    constraints: '1 <= |s| <= 10^4',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['monotonic-increasing-stack'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns=sys.stdin.read().strip();st=[];out=[]\nfor i in range(len(s)+1):\n    st.append(i+1)\n    if i==len(s) or s[i]=='I':\n        while st: out.append(str(st.pop()))\nprint(' '.join(out))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); Deque<Integer> st = new ArrayDeque<>(); StringBuilder sb = new StringBuilder();\n        for (int i = 0; i <= s.length(); i++) { st.push(i + 1); if (i == s.length() || s.charAt(i) == 'I') while (!st.isEmpty()) { if (sb.length() > 0) sb.append(' '); sb.append(st.pop()); } }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main() { string s; if (!(cin >> s)) return 0; vector<int> st; bool f = true; for (int i = 0; i <= (int)s.size(); i++) { st.push_back(i + 1); if (i == (int)s.size() || s[i] == 'I') while (!st.empty()) { cout << (f ? "" : " ") << st.back(); f = false; st.pop_back(); } } cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char s[10005]; static int st[10005];\nint main(void) { if (scanf("%10004s", s) != 1) return 0; int n = (int)strlen(s), top = 0, f = 1; for (int i = 0; i <= n; i++) { st[top++] = i + 1; if (i == n || s[i] == 'I') while (top > 0) { printf("%s%d", f ? "" : " ", st[--top]); f = 0; } } printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\ns=sys.stdin.read().strip()\nprint(' '.join(map(str,range(1,len(s)+2))))\n`,
    },
    pairs: ['I', 'DI', 'IDID', 'DDD', 'IIDD', 'DDII', 'D', 'IIII', 'DIDI', 'IDD'],
    makeCase: (s) => ({ input: s, output: solveFindPermutation(s) }),
    explanations: ['"I" -> 1 2.', '"DI" -> 2 1 3.'],
  }),

  // 11. global-and-local-inversions
  buildSpec({
    slug: 'global-and-local-inversions',
    title: 'Global and Local Inversions',
    description: 'Given a permutation nums of [0..n-1], a global inversion is a pair (i < j) with nums[i] > nums[j], and a local inversion is an index i with nums[i] > nums[i + 1]. Return 1 if the number of global inversions equals the number of local inversions, else 0.',
    inputFormat: 'Line 1: n. Line 2: n integers (permutation of 0..n-1).',
    outputFormat: '1 if equal, else 0.',
    constraints: '1 <= n <= 10^5',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['traversal'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0]\nprint(1 if all(abs(d[1+i]-i)<=1 for i in range(n)) else 0)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt();\n        for (int i = 0; i < n; i++) if (Math.abs(sc.nextInt() - i) > 1) { System.out.println(0); return; }\n        System.out.println(1);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <cmath>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; if (!(cin >> n)) return 0; for (int i = 0; i < n; i++) { int x; cin >> x; if (abs(x - i) > 1) { cout << 0 << "\\n"; return 0; } } cout << 1 << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) { int x; scanf("%d", &x); int d = x - i; if (d < 0) d = -d; if (d > 1) { printf("0\\n"); return 0; } } printf("1\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      [1, 0, 2],
      [1, 2, 0],
      [0],
      [0, 1, 2, 3],
      [2, 0, 1],
      [0, 2, 1, 3],
      [1, 0, 3, 2],
      [3, 2, 1, 0],
      [0, 1, 3, 2, 4],
      [1, 0],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveGlobalLocalInv(a) }),
    explanations: ['[1,0,2] has 1 global and 1 local inversion -> 1.', '[1,2,0] has 2 global and 1 local inversion -> 0.'],
  }),

  // 12. max-chunks-to-make-sorted
  buildSpec({
    slug: 'max-chunks-to-make-sorted',
    title: 'Max Chunks To Make Sorted',
    description: 'Given an integer array arr of length n that is a permutation of [0..n-1], split arr into the maximum number of contiguous chunks such that sorting each chunk individually and concatenating them yields the sorted array [0..n-1].',
    inputFormat: 'Line 1: n. Line 2: n integers (permutation of 0..n-1).',
    outputFormat: 'Single integer: maximum chunks.',
    constraints: '1 <= n <= 10^4',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['prefix-suffix'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));mx=c=0\nfor i,x in enumerate(d[1:1+d[0]]):\n    mx=max(mx,x)\n    if mx==i: c+=1\nprint(c)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), mx = 0, c = 0;\n        for (int i = 0; i < n; i++) { mx = Math.max(mx, sc.nextInt()); if (mx == i) c++; }\n        System.out.println(c);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; int mx = 0, c = 0; for (int i = 0; i < n; i++) { int x; cin >> x; mx = max(mx, x); if (mx == i) c++; } cout << c << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; int mx = 0, c = 0; for (int i = 0; i < n; i++) { int x; scanf("%d", &x); if (x > mx) mx = x; if (mx == i) c++; } printf("%d\\n", c); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      [4, 3, 2, 1, 0],
      [1, 0, 2, 3, 4],
      [0],
      [0, 1, 2, 3],
      [2, 0, 1, 3],
      [1, 2, 0, 3],
      [0, 2, 1],
      [1, 0, 3, 2],
      [3, 1, 2, 0, 4],
      [0, 1],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveMaxChunksSorted(a) }),
    explanations: ['Whole array must be 1 chunk.', 'Chunks [1,0], [2], [3], [4] -> 4.'],
  }),

  // 13. maximum-number-of-removable-characters
  buildSpec({
    slug: 'maximum-number-of-removable-characters',
    title: 'Maximum Number of Removable Characters',
    description: 'Given strings s and p (p is a subsequence of s) and a 0-indexed array removable of m distinct indices in s, find the maximum integer k (0 <= k <= m) such that after removing characters at removable[0..k-1] from s, p is still a subsequence of s.',
    inputFormat: 'Line 1: string s. Line 2: string p. Line 3: m. Line 4: m space-separated indices.',
    outputFormat: 'Single integer: maximum k.',
    constraints: '1 <= |p| <= |s| <= 10^5\n1 <= m <= |s|',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.constraints',
    patternIds: ['search-on-answer', 'same-direction-pointers'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    toks = sys.stdin.read().split()\n    s, p, m = toks[0], toks[1], int(toks[2])\n    rem = list(map(int, toks[3:3+m]))\n    def ok(k):\n        bl = set(rem[:k]); j = 0\n        for i, ch in enumerate(s):\n            if i not in bl and ch == p[j]:\n                j += 1\n                if j == len(p): return True\n        return j == len(p)\n    l, r, ans = 0, m, 0\n    while l <= r:\n        mid = (l + r) >> 1\n        if ok(mid): ans = mid; l = mid + 1\n        else: r = mid - 1\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static boolean ok(String s, String p, int[] rem, int k) {\n        boolean[] bl = new boolean[s.length()];\n        for (int i = 0; i < k; i++) bl[rem[i]] = true;\n        int j = 0;\n        for (int i = 0; i < s.length() && j < p.length(); i++) if (!bl[i] && s.charAt(i) == p.charAt(j)) j++;\n        return j == p.length();\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(), p = sc.next(); int m = sc.nextInt();\n        int[] rem = new int[m]; for (int i = 0; i < m; i++) rem[i] = sc.nextInt();\n        int l = 0, r = m, ans = 0;\n        while (l <= r) { int mid = (l + r) >>> 1; if (ok(s, p, rem, mid)) { ans = mid; l = mid + 1; } else r = mid - 1; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    string s, p; int m; if (!(cin >> s >> p >> m)) return 0;\n    vector<int> rem(m); for (int i = 0; i < m; i++) cin >> rem[i];\n    auto ok = [&](int k) {\n        vector<char> bl(s.size(), 0); for (int i = 0; i < k; i++) bl[rem[i]] = 1;\n        size_t j = 0; for (size_t i = 0; i < s.size() && j < p.size(); i++) if (!bl[i] && s[i] == p[j]) j++;\n        return j == p.size();\n    };\n    int l = 0, r = m, ans = 0; while (l <= r) { int mid = (l + r) / 2; if (ok(mid)) { ans = mid; l = mid + 1; } else r = mid - 1; }\n    cout << ans << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005], p[100005], bl[100005]; static int rem[100005];\nint ok(int n, int np, int k) {\n    for (int i = 0; i < n; i++) bl[i] = 0; for (int i = 0; i < k; i++) bl[rem[i]] = 1;\n    int j = 0; for (int i = 0; i < n && j < np; i++) if (!bl[i] && s[i] == p[j]) j++;\n    return j == np;\n}\nint main(void) {\n    int m; if (scanf("%100004s %100004s %d", s, p, &m) != 3) return 0;\n    for (int i = 0; i < m; i++) scanf("%d", &rem[i]);\n    int n = (int)strlen(s), np = (int)strlen(p), l = 0, r = m, ans = 0;\n    while (l <= r) { int mid = (l + r) / 2; if (ok(n, np, mid)) { ans = mid; l = mid + 1; } else r = mid - 1; }\n    printf("%d\\n", ans); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { s: 'abcacb', p: 'ab', rem: [3, 1, 0] },
      { s: 'abcbddddd', p: 'abcd', rem: [3, 2, 1, 4, 5, 6] },
      { s: 'abcab', p: 'abc', rem: [0, 1, 2, 3, 4] },
      { s: 'aaa', p: 'a', rem: [0, 1, 2] },
      { s: 'ab', p: 'ab', rem: [0, 1] },
      { s: 'abacaba', p: 'aa', rem: [0, 2, 4, 6] },
      { s: 'xyz', p: 'xz', rem: [1] },
      { s: 'aabbcc', p: 'abc', rem: [0, 2, 4, 1, 3, 5] },
      { s: 'hello', p: 'ho', rem: [1, 2, 3, 0] },
      { s: 'code', p: 'ce', rem: [1, 2] },
    ],
    makeCase: ({ s, p, rem }) => ({ input: `${s}\n${p}\n${rem.length}\n${rem.join(' ')}`, output: solveMaxRemovableChars(s, p, rem) }),
    explanations: ['Removing indices 3 and 1 keeps "ab" -> 2.', 'Removing 3, 2 leaves "abddddd" without "c", so max k=1.'],
  }),

  // 14. n-queens-ii
  buildSpec({
    slug: 'n-queens-ii',
    title: 'N-Queens II',
    description: 'Given an integer n, return the number of distinct solutions to the n-queens puzzle where n queens are placed on an n x n chessboard with no two queens attacking each other.',
    inputFormat: 'Single integer n.',
    outputFormat: 'Single integer: number of distinct solutions.',
    constraints: '1 <= n <= 11',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.constraints',
    patternIds: ['constraint-search'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\nn=int(sys.stdin.read().strip());col=set();d1=set();d2=set();c=[0]\ndef dfs(r):\n    if r==n: c[0]+=1;return\n    for x in range(n):\n        if x in col or r-x in d1 or r+x in d2: continue\n        col.add(x);d1.add(r-x);d2.add(r+x);dfs(r+1);col.remove(x);d1.remove(r-x);d2.remove(r+x)\ndfs(0);print(c[0])\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int n, cnt = 0; static boolean[] col, d1, d2;\n    static void dfs(int r) { if (r == n) { cnt++; return; } for (int c = 0; c < n; c++) { if (col[c] || d1[r-c+n] || d2[r+c]) continue; col[c]=d1[r-c+n]=d2[r+c]=true; dfs(r+1); col[c]=d1[r-c+n]=d2[r+c]=false; } }\n    public static void main(String[] args) { Scanner sc = new Scanner(System.in); n = sc.nextInt(); col = new boolean[n]; d1 = new boolean[2*n+1]; d2 = new boolean[2*n+1]; dfs(0); System.out.println(cnt); }\n}\n`,
      cpp: `#include <iostream>\nusing namespace std;\nint n, cnt = 0; bool col[16], d1[32], d2[32];\nvoid dfs(int r) { if (r == n) { cnt++; return; } for (int c = 0; c < n; c++) { if (col[c] || d1[r-c+n] || d2[r+c]) continue; col[c]=d1[r-c+n]=d2[r+c]=true; dfs(r+1); col[c]=d1[r-c+n]=d2[r+c]=false; } }\nint main() { if (!(cin >> n)) return 0; dfs(0); cout << cnt << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int n, cnt = 0, col[16], d1[32], d2[32];\nvoid dfs(int r) { if (r == n) { cnt++; return; } for (int c = 0; c < n; c++) { if (col[c] || d1[r-c+n] || d2[r+c]) continue; col[c]=d1[r-c+n]=d2[r+c]=1; dfs(r+1); col[c]=d1[r-c+n]=d2[r+c]=0; } }\nint main(void) { if (scanf("%d", &n) != 1) return 0; dfs(0); printf("%d\\n", cnt); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [4, 1, 2, 3, 5, 6, 7, 8, 9, 10],
    makeCase: (n) => ({ input: String(n), output: solveNQueensII(n) }),
    explanations: ['n=4 has 2 solutions.', 'n=1 has 1 solution.'],
  }),

  // 15. next-permutation
  buildSpec({
    slug: 'next-permutation',
    title: 'Next Permutation',
    description: 'Given an array of n integers nums, rearrange it into its lexicographically next greater permutation in-place. If no next greater permutation exists (descending order), rearrange it into the lowest possible order (ascending).',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 1000\n0 <= nums[i] <= 1000',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['in-place', 'reversal'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];i=n-2\nwhile i>=0 and a[i]>=a[i+1]: i-=1\nif i>=0:\n    j=n-1\n    while a[j]<=a[i]: j-=1\n    a[i],a[j]=a[j],a[i]\na[i+1:]=reversed(a[i+1:])\nprint(' '.join(map(str,a)))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int i = n - 2; while (i >= 0 && a[i] >= a[i + 1]) i--;\n        if (i >= 0) { int j = n - 1; while (a[j] <= a[i]) j--; int t = a[i]; a[i] = a[j]; a[j] = t; }\n        for (int l = i + 1, r = n - 1; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; }\n        StringBuilder sb = new StringBuilder(); for (int k = 0; k < n; k++) { if (k > 0) sb.append(' '); sb.append(a[k]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; next_permutation(a.begin(), a.end()); for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i]; cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; int a[1005]; for (int i = 0; i < n; i++) scanf("%d", &a[i]); int i = n - 2; while (i >= 0 && a[i] >= a[i + 1]) i--; if (i >= 0) { int j = n - 1; while (a[j] <= a[i]) j--; int t = a[i]; a[i] = a[j]; a[j] = t; } for (int l = i + 1, r = n - 1; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; } for (int k = 0; k < n; k++) printf("%s%d", k ? " " : "", a[k]); printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(map(str,sorted(d[1:1+d[0]]))))\n`,
    },
    pairs: [
      [1, 2, 3],
      [3, 2, 1],
      [1, 1, 5],
      [1],
      [1, 3, 2],
      [2, 3, 1],
      [5, 4, 7, 5, 3, 2],
      [1, 5, 1],
      [2, 2, 2],
      [1, 2, 4, 3],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveNextPerm(a) }),
    explanations: ['Next permutation of [1,2,3] is [1,3,2].', '[3,2,1] wraps around to [1,2,3].'],
  }),

  // 16. palindrome-permutation
  buildSpec({
    slug: 'palindrome-permutation',
    title: 'Palindrome Permutation',
    description: 'Given a lowercase string s, return 1 if any permutation of s can form a palindrome, else 0.',
    inputFormat: 'Single string s.',
    outputFormat: '1 if a palindrome permutation exists, else 0.',
    constraints: '1 <= |s| <= 10^5',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['palindrome', 'character-counting'],
    difficultyScore: 3,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\ns=sys.stdin.read().strip();m=0\nfor c in s: m^=1<<(ord(c)-97)\nprint(1 if (m&(m-1))==0 else 0)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int m = 0;\n        for (char c : s.toCharArray()) m ^= (1 << (c - 'a'));\n        System.out.println((m & (m - 1)) == 0 ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() { string s; if (!(cin >> s)) return 0; int m = 0; for (char c : s) m ^= (1 << (c - 'a')); cout << ((m & (m - 1)) == 0 ? 1 : 0) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char s[100005];\nint main(void) { if (scanf("%100004s", s) != 1) return 0; int m = 0; for (int i = 0; s[i]; i++) m ^= (1 << (s[i] - 'a')); printf("%d\\n", (m & (m - 1)) == 0 ? 1 : 0); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\ns=sys.stdin.read().strip()\nprint(1 if s==s[::-1] else 0)\n`,
    },
    pairs: ['code', 'aab', 'carerac', 'a', 'ab', 'aabb', 'abc', 'civic', 'ivicc', 'hello'],
    makeCase: (s) => ({ input: s, output: solvePalPerm(s) }),
    explanations: ['"code" has 4 odd counts -> 0.', '"aab" rearranges to "aba" -> 1.'],
  }),

  // 17. palindrome-permutation-ii
  buildSpec({
    slug: 'palindrome-permutation-ii',
    title: 'Palindrome Permutation II (All Distinct Palindromes)',
    description: 'Given a lowercase string s, return all distinct palindromic permutations of s in lexicographical order separated by spaces, or NONE if no palindromic permutation exists.',
    inputFormat: 'Single string s.',
    outputFormat: 'Space-separated sorted palindromic permutations, or NONE.',
    constraints: '1 <= |s| <= 16',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['permutations', 'palindrome'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    s = sys.stdin.read().strip()\n    cnt = [0] * 26\n    for c in s: cnt[ord(c) - 97] += 1\n    mid = ''; half = []\n    for i in range(26):\n        if cnt[i] % 2 == 1:\n            if mid: print("NONE"); return\n            mid = chr(97 + i)\n        half.extend([chr(97 + i)] * (cnt[i] // 2))\n    used = [False] * len(half); res = []; cur = []\n    def bt():\n        if len(cur) == len(half):\n            h = ''.join(cur); res.append(h + mid + h[::-1]); return\n        for i in range(len(half)):\n            if used[i] or (i > 0 and half[i] == half[i-1] and not used[i-1]): continue\n            used[i] = True; cur.append(half[i]); bt(); cur.pop(); used[i] = False\n    bt()\n    print(' '.join(res))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static List<Character> half = new ArrayList<>(); static boolean[] used; static String mid = ""; static List<String> res = new ArrayList<>();\n    static void bt(StringBuilder cur) {\n        if (cur.length() == half.size()) { String h = cur.toString(); res.add(h + mid + new StringBuilder(h).reverse()); return; }\n        for (int i = 0; i < half.size(); i++) {\n            if (used[i] || (i > 0 && half.get(i).equals(half.get(i-1)) && !used[i-1])) continue;\n            used[i] = true; cur.append(half.get(i)); bt(cur); cur.deleteCharAt(cur.length() - 1); used[i] = false;\n        }\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next();\n        int[] cnt = new int[26]; for (char c : s.toCharArray()) cnt[c - 'a']++;\n        for (int i = 0; i < 26; i++) {\n            if (cnt[i] % 2 == 1) { if (!mid.isEmpty()) { System.out.println("NONE"); return; } mid = String.valueOf((char)('a' + i)); }\n            for (int k = 0; k < cnt[i] / 2; k++) half.add((char)('a' + i));\n        }\n        used = new boolean[half.size()]; bt(new StringBuilder()); System.out.println(String.join(" ", res));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    string s; if (!(cin >> s)) return 0; int cnt[26] = {0}; for (char c : s) cnt[c - 'a']++;\n    string mid, half;\n    for (int i = 0; i < 26; i++) {\n        if (cnt[i] % 2 == 1) { if (!mid.empty()) { cout << "NONE\\n"; return 0; } mid.push_back('a' + i); }\n        half.append(cnt[i] / 2, 'a' + i);\n    }\n    bool f = true;\n    do { string rev = half; reverse(rev.begin(), rev.end()); cout << (f ? "" : " ") << (half + mid + rev); f = false; } while (next_permutation(half.begin(), half.end()));\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char half[16], cur[16], mid[4]; static int used[16], hlen = 0, first = 1;\nvoid bt(int idx) {\n    if (idx == hlen) { cur[hlen] = '\\0'; printf("%s%s%s", first ? "" : " ", cur, mid); for (int i = hlen - 1; i >= 0; i--) putchar(cur[i]); first = 0; return; }\n    for (int i = 0; i < hlen; i++) {\n        if (used[i] || (i > 0 && half[i] == half[i-1] && !used[i-1])) continue;\n        used[i] = 1; cur[idx] = half[i]; bt(idx + 1); used[i] = 0;\n    }\n}\nint main(void) {\n    char s[32]; if (scanf("%31s", s) != 1) return 0; int cnt[26] = {0}; for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;\n    mid[0] = '\\0';\n    for (int i = 0; i < 26; i++) {\n        if (cnt[i] % 2 == 1) { if (mid[0]) { printf("NONE\\n"); return 0; } mid[0] = (char)('a' + i); mid[1] = '\\0'; }\n        for (int k = 0; k < cnt[i] / 2; k++) half[hlen++] = (char)('a' + i);\n    }\n    bt(0); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("NONE")\n`,
    },
    pairs: ['aabb', 'abc', 'a', 'aab', 'carerac', 'aaa', 'abab', 'aabbcc', 'abcd', 'civic'],
    makeCase: (s) => ({ input: s, output: solvePalPermII(s) }),
    explanations: ['"aabb" -> "abba baab".', '"abc" has >1 odd char -> NONE.'],
  }),
];

module.exports = { intermediateLegacyRepairBatch9A };
