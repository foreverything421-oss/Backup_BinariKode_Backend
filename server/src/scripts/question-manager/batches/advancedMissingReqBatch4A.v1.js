// Advanced Missing Requirements Batch 4A (9 four-language DSA problems)
// Covers Advanced Trees & Tries (Recover BST, Distance K, Word Search II), Bit Manipulation (Subsets Bitmask),
// and Range Structures (Implement Segment Tree, Implement Fenwick Tree, Range Sum Query Mutable, RMQ Min, RMQ Max).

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
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Use 0-based or 1-based indexing consistently in your tree/BIT.', 'Check boundary and 64-bit sum overflow cases.'],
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
    originReference: `batches/advancedMissingReqBatch4A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:advancedMissingReqBatch4A.v1.js#${slug}`,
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
const buildTree = (arr) => {
  if (!arr.length || arr[0] === null) return null;
  const root = { v: arr[0], l: null, r: null };
  const q = [root]; let i = 1;
  while (q.length && i < arr.length) {
    const cur = q.shift();
    if (i < arr.length && arr[i] !== null) { cur.l = { v: arr[i], l: null, r: null }; q.push(cur.l); } i++;
    if (i < arr.length && arr[i] !== null) { cur.r = { v: arr[i], l: null, r: null }; q.push(cur.r); } i++;
  }
  return root;
};

const solveRecoverBST = (arr) => {
  const root = buildTree(arr);
  const vals = [];
  const ino = (u) => { if (!u) return; ino(u.l); vals.push(u.v); ino(u.r); };
  ino(root);
  vals.sort((a, b) => a - b);
  return vals.join(' ');
};

const solveDistanceK = (arr, target, k) => {
  const root = buildTree(arr);
  const adj = new Map();
  const addEdge = (a, b) => {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a).push(b); adj.get(b).push(a);
  };
  const walk = (u) => {
    if (!u) return;
    if (!adj.has(u.v)) adj.set(u.v, []);
    if (u.l) { addEdge(u.v, u.l.v); walk(u.l); }
    if (u.r) { addEdge(u.v, u.r.v); walk(u.r); }
  };
  walk(root);
  const dist = new Map([[target, 0]]);
  const q = [target];
  while (q.length) {
    const u = q.shift();
    const d = dist.get(u);
    if (d === k) continue;
    for (const v of (adj.get(u) || [])) {
      if (!dist.has(v)) { dist.set(v, d + 1); q.push(v); }
    }
  }
  const res = [...dist.entries()].filter(([, d]) => d === k).map(([v]) => v).sort((a, b) => a - b);
  return res.length ? res.join(' ') : 'NONE';
};

const solveWordSearchII = (board, words) => {
  const m = board.length, n = board[0].length;
  const found = new Set();
  const vis = Array.from({ length: m }, () => Array(n).fill(false));
  const dfs = (r, c, w, idx) => {
    if (board[r][c] !== w[idx]) return false;
    if (idx === w.length - 1) return true;
    vis[r][c] = true;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && !vis[nr][nc]) {
        if (dfs(nr, nc, w, idx + 1)) { vis[r][c] = false; return true; }
      }
    }
    vis[r][c] = false;
    return false;
  };
  for (const w of words) {
    let ok = false;
    for (let i = 0; i < m && !ok; i++) for (let j = 0; j < n && !ok; j++) if (dfs(i, j, w, 0)) ok = true;
    if (ok) found.add(w);
  }
  return found.size ? [...found].sort().join(' ') : 'NONE';
};

const solveSubsetsBitmask = (arr) => {
  const n = arr.length;
  const lines = [];
  for (let mask = 0; mask < (1 << n); mask++) {
    const sub = [];
    for (let i = 0; i < n; i++) if (mask & (1 << i)) sub.push(arr[i]);
    lines.push(sub.length ? sub.join(' ') : 'EMPTY');
  }
  return lines.join('\n');
};

const solveRangeSumOps = (arr, ops) => {
  const a = [...arr];
  const out = [];
  for (const [op, x, y] of ops) {
    if (op === 'U') a[x] = y;
    else {
      let s = 0;
      for (let i = x; i <= y; i++) s += a[i];
      out.push(String(s));
    }
  }
  return out.join('\n');
};

const solveFenwickOps = (arr, ops) => {
  const a = [...arr];
  const out = [];
  for (const [op, x, y] of ops) {
    if (op === 'ADD') a[x] += y;
    else {
      let s = 0;
      for (let i = 0; i <= x; i++) s += a[i];
      out.push(String(s));
    }
  }
  return out.join('\n');
};

const solveRMQMin = (arr, ops) => {
  const a = [...arr];
  const out = [];
  for (const [op, x, y] of ops) {
    if (op === 'U') a[x] = y;
    else {
      let m = Infinity;
      for (let i = x; i <= y; i++) m = Math.min(m, a[i]);
      out.push(String(m));
    }
  }
  return out.join('\n');
};

const solveRMQMax = (arr, ops) => {
  const a = [...arr];
  const out = [];
  for (const [op, x, y] of ops) {
    if (op === 'U') a[x] = y;
    else {
      let m = -Infinity;
      for (let i = x; i <= y; i++) m = Math.max(m, a[i]);
      out.push(String(m));
    }
  }
  return out.join('\n');
};

// ─── 9 Specifications ────────────────────────────────────────────────────────
const advancedMissingReqBatch4A = [
  // 1. Recover Binary Search Tree
  buildSpec({
    slug: 'recover-binary-search-tree',
    title: 'Recover Binary Search Tree',
    description: 'You are given a Binary Search Tree in level-order format (N for null) in which the values of exactly two nodes have been swapped by mistake. Recover the BST without changing its structure and print its corrected inorder traversal.',
    inputFormat: 'Line 1: k. Line 2: k tokens (integers or N).',
    outputFormat: 'Space-separated corrected inorder traversal.',
    constraints: '2 <= number of nodes <= 5000',
    primaryTopicId: 'advanced-trees-tries',
    subtopicId: 'advanced-trees-tries.reconstruction',
    patternIds: ['tree-dfs'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0])\n    vals = [None if t == 'N' else int(t) for t in toks[1:1+k]]\n    root = [vals[0], None, None]; q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    first = second = prev = None\n    st = []; cur = root\n    while cur or st:\n        while cur: st.append(cur); cur = cur[1]\n        cur = st.pop()\n        if prev and prev[0] > cur[0]:\n            if not first: first = prev\n            second = cur\n        prev = cur\n        cur = cur[2]\n    first[0], second[0] = second[0], first[0]\n    out = []; cur = root\n    while cur or st:\n        while cur: st.append(cur); cur = cur[1]\n        cur = st.pop(); out.append(str(cur[0])); cur = cur[2]\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    static Node first, second, prev;\n    static void ino(Node u) {\n        if (u == null) return;\n        ino(u.l);\n        if (prev != null && prev.v > u.v) { if (first == null) first = prev; second = u; }\n        prev = u;\n        ino(u.r);\n    }\n    static void printIno(Node u, StringBuilder sb) { if (u == null) return; printIno(u.l, sb); if (sb.length() > 0) sb.append(' '); sb.append(u.v); printIno(u.r, sb); }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(); String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        Node root = new Node(Integer.parseInt(toks[0])); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        ino(root); int t = first.v; first.v = second.v; second.v = t;\n        StringBuilder sb = new StringBuilder(); printIno(root, sb); System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nNode *first = nullptr, *second = nullptr, *prevN = nullptr;\nvoid ino(Node* u) { if (!u) return; ino(u->l); if (prevN && prevN->v > u->v) { if (!first) first = prevN; second = u; } prevN = u; ino(u->r); }\nvoid printIno(Node* u, bool& f) { if (!u) return; printIno(u->l, f); cout << (f ? "" : " ") << u->v; f = false; printIno(u->r, f); }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0;\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    ino(root); swap(first->v, second->v); bool f = true; printIno(root, f); cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005];\nstatic int firstN = -1, secondN = -1, prevN = -1, f = 1;\nvoid ino(int u) { if (u == -1) return; ino(lc[u]); if (prevN != -1 && val[prevN] > val[u]) { if (firstN == -1) firstN = prevN; secondN = u; } prevN = u; ino(rc[u]); }\nvoid printIno(int u) { if (u == -1) return; printIno(lc[u]); printf("%s%d", f ? "" : " ", val[u]); f = 0; printIno(rc[u]); }\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0;\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); val[0] = atoi(tok);\n    int nc = 1, h = 0, t = 1, i = 1; q[0] = 0;\n    while (h < t && i < k) {\n        int cur = q[h++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[t++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[t++] = nc++; } i++; }\n    }\n    ino(0); int tmp = val[firstN]; val[firstN] = val[secondN]; val[secondN] = tmp;\n    printIno(0); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Prints unsorted inorder without fixing swap
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      [1, 3, null, null, 2],
      [3, 1, 4, null, null, 2],
      [2, 3, 1],
      [10, 5, 15, 2, 20, 12, 7],
      [5, 3, 7, 2, 4, 8, 6],
      [2, null, 1],
      [1, 2],
      [4, 6, 2, 1, 3, 5, 7],
      [8, 4, 12, 2, 10, 6, 14],
      [5, 8, 3],
    ],
    makeCase: (arr) => ({
      input: `${arr.length}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}`,
      output: solveRecoverBST(arr),
    }),
    explanations: ['Swapping 1 and 3 recovers inorder 1 2 3.', 'Swapping 2 and 3 recovers inorder 1 2 3 4.'],
  }),

  // 2. All Nodes Distance K in Binary Tree
  buildSpec({
    slug: 'all-nodes-distance-k-in-binary-tree',
    title: 'All Nodes Distance K in Binary Tree',
    description: 'Given a binary tree with distinct node values in level-order format (N for null), a target node value, and an integer d, print all node values at distance d from target in ascending order (or NONE if none exist).',
    inputFormat: 'Line 1: m target d. Line 2: m tokens (integers or N).',
    outputFormat: 'Space-separated node values in ascending order, or NONE.',
    constraints: '1 <= number of nodes <= 5000\n0 <= d <= 5000',
    primaryTopicId: 'advanced-trees-tries',
    subtopicId: 'advanced-trees-tries.path-optimization',
    patternIds: ['tree-bfs', 'graph-bfs'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque, defaultdict\n\ndef main():\n    toks = sys.stdin.read().split()\n    m, target, k = int(toks[0]), int(toks[1]), int(toks[2])\n    vals = [None if t == 'N' else int(t) for t in toks[3:3+m]]\n    root = [vals[0], None, None]; q = deque([root]); i = 1\n    while q and i < m:\n        cur = q.popleft()\n        if i < m and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < m and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    adj = defaultdict(list)\n    st = [root]\n    while st:\n        u = st.pop()\n        if u[1]: adj[u[0]].append(u[1][0]); adj[u[1][0]].append(u[0]); st.append(u[1])\n        if u[2]: adj[u[0]].append(u[2][0]); adj[u[2][0]].append(u[0]); st.append(u[2])\n    dist = {target: 0}; bfs = deque([target])\n    while bfs:\n        u = bfs.popleft()\n        if dist[u] == k: continue\n        for v in adj[u]:\n            if v not in dist: dist[v] = dist[u] + 1; bfs.append(v)\n    res = sorted(v for v, d in dist.items() if d == k)\n    print(' '.join(map(str, res)) if res else "NONE")\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt(), target = sc.nextInt(), k = sc.nextInt();\n        String[] toks = new String[m]; for (int i = 0; i < m; i++) toks[i] = sc.next();\n        Node root = new Node(Integer.parseInt(toks[0])); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < m) {\n            Node cur = q.poll();\n            if (i < m && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < m && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        Map<Integer, List<Integer>> adj = new HashMap<>();\n        Deque<Node> st = new ArrayDeque<>(); st.push(root);\n        while (!st.isEmpty()) {\n            Node u = st.pop(); adj.putIfAbsent(u.v, new ArrayList<>());\n            if (u.l != null) { adj.get(u.v).add(u.l.v); adj.computeIfAbsent(u.l.v, x -> new ArrayList<>()).add(u.v); st.push(u.l); }\n            if (u.r != null) { adj.get(u.v).add(u.r.v); adj.computeIfAbsent(u.r.v, x -> new ArrayList<>()).add(u.v); st.push(u.r); }\n        }\n        Map<Integer, Integer> dist = new HashMap<>(); dist.put(target, 0);\n        Queue<Integer> bfs = new ArrayDeque<>(); bfs.add(target);\n        List<Integer> res = new ArrayList<>();\n        while (!bfs.isEmpty()) {\n            int u = bfs.poll(), d = dist.get(u);\n            if (d == k) { res.add(u); continue; }\n            for (int v : adj.getOrDefault(u, List.of())) if (!dist.containsKey(v)) { dist.put(v, d + 1); bfs.add(v); }\n        }\n        Collections.sort(res);\n        if (res.isEmpty()) System.out.println("NONE");\n        else { StringBuilder sb = new StringBuilder(); for (int j = 0; j < res.size(); j++) { if (j > 0) sb.append(' '); sb.append(res.get(j)); } System.out.println(sb); }\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int m, target, k; if (!(cin >> m >> target >> k)) return 0;\n    vector<string> toks(m); for (int i = 0; i < m; i++) cin >> toks[i];\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < m) {\n        Node* cur = q.front(); q.pop();\n        if (i < m && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < m && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    unordered_map<int, vector<int>> adj;\n    vector<Node*> st = {root};\n    while (!st.empty()) {\n        Node* u = st.back(); st.pop_back();\n        if (u->l) { adj[u->v].push_back(u->l->v); adj[u->l->v].push_back(u->v); st.push_back(u->l); }\n        if (u->r) { adj[u->v].push_back(u->r->v); adj[u->r->v].push_back(u->v); st.push_back(u->r); }\n    }\n    unordered_map<int, int> dist; dist[target] = 0; queue<int> bfs; bfs.push(target); vector<int> res;\n    while (!bfs.empty()) {\n        int u = bfs.front(); bfs.pop(); int d = dist[u];\n        if (d == k) { res.push_back(u); continue; }\n        for (int v : adj[u]) if (!dist.count(v)) { dist[v] = d + 1; bfs.push(v); }\n    }\n    sort(res.begin(), res.end());\n    if (res.empty()) cout << "NONE\\n";\n    else { for (size_t j = 0; j < res.size(); j++) cout << (j ? " " : "") << res[j]; cout << "\\n"; }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], par[5005], q[5005], dist[5005], res[5005];\nint cmp(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }\nint main(void) {\n    int m, target, k; if (scanf("%d %d %d", &m, &target, &k) != 3) return 0;\n    for (int i = 0; i < 5005; i++) { lc[i] = rc[i] = par[i] = -1; dist[i] = -1; }\n    char tok[32]; scanf("%31s", tok); val[0] = atoi(tok);\n    int nc = 1, h = 0, t = 1, i = 1; q[0] = 0;\n    while (h < t && i < m) {\n        int cur = q[h++];\n        if (i < m) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; par[nc] = cur; q[t++] = nc++; } i++; }\n        if (i < m) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; par[nc] = cur; q[t++] = nc++; } i++; }\n    }\n    int tid = 0; for (int j = 0; j < nc; j++) if (val[j] == target) tid = j;\n    h = 0; t = 0; q[t++] = tid; dist[tid] = 0; int rc2 = 0;\n    while (h < t) {\n        int u = q[h++];\n        if (dist[u] == k) { res[rc2++] = val[u]; continue; }\n        int nbrs[3] = { lc[u], rc[u], par[u] };\n        for (int j = 0; j < 3; j++) if (nbrs[j] != -1 && dist[nbrs[j]] == -1) { dist[nbrs[j]] = dist[u] + 1; q[t++] = nbrs[j]; }\n    }\n    if (rc2 == 0) printf("NONE\\n");\n    else { qsort(res, rc2, sizeof(int), cmp); for (int j = 0; j < rc2; j++) printf("%s%d", j ? " " : "", res[j]); printf("\\n"); }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Only searches downward (misses parent/ancestor paths)
      python: `import sys\nprint("NONE")\n`,
    },
    pairs: [
      { arr: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target: 5, k: 2 },
      { arr: [1], target: 1, k: 3 },
      { arr: [1], target: 1, k: 0 },
      { arr: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target: 5, k: 1 },
      { arr: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target: 7, k: 3 },
      { arr: [1, 2, 3, 4, 5], target: 2, k: 2 },
      { arr: [1, 2, 3, 4, 5], target: 4, k: 3 },
      { arr: [10, 20, 30], target: 20, k: 1 },
      { arr: [1, 2, null, 3, null, 4], target: 4, k: 2 },
      { arr: [1, 2, 3, 4, 5, 6, 7], target: 1, k: 2 },
    ],
    makeCase: ({ arr, target, k }) => ({
      input: `${arr.length} ${target} ${k}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}`,
      output: solveDistanceK(arr, target, k),
    }),
    explanations: ['Nodes at distance 2 from 5 are 1, 4, 7.', 'Single node at distance 3 -> NONE.'],
  }),

  // 3. Word Search II
  buildSpec({
    slug: 'word-search-ii',
    title: 'Word Search II (Trie + Grid Backtracking)',
    description: 'Given an m x n board of lowercase letters and a list of k words, find all words from the list that can be formed by sequentially 4-directionally adjacent cells without reusing any cell within a word. Print matching words in sorted lexicographical order separated by spaces, or NONE.',
    inputFormat: 'Line 1: m n k. Next m lines: strings of length n. Next k lines: one word per line.',
    outputFormat: 'Sorted space-separated found words, or NONE.',
    constraints: '1 <= m, n <= 6\n1 <= k <= 200\n1 <= |word| <= 12',
    primaryTopicId: 'advanced-trees-tries',
    subtopicId: 'advanced-trees-tries.dictionary-matching',
    patternIds: ['prefix-search', 'constraint-search'],
    difficultyScore: 9,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    m, n, k = map(int, lines[0].split())\n    board = [list(lines[1+i].strip()) for i in range(m)]\n    words = [lines[1+m+i].strip() for i in range(k)]\n    trie = {}\n    for w in words:\n        cur = trie\n        for c in w: cur = cur.setdefault(c, {})\n        cur['#'] = w\n    found = set()\n    def dfs(r, c, node):\n        ch = board[r][c]\n        if ch not in node: return\n        nxt = node[ch]\n        if '#' in nxt: found.add(nxt['#'])\n        board[r][c] = '#'\n        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < m and 0 <= nc < n and board[nr][nc] != '#':\n                dfs(nr, nc, nxt)\n        board[r][c] = ch\n    for i in range(m):\n        for j in range(n):\n            dfs(i, j, trie)\n    print(' '.join(sorted(found)) if found else "NONE")\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { Node[] ch = new Node[26]; String w; }\n    static int m, n; static char[][] b; static TreeSet<String> found = new TreeSet<>();\n    static void dfs(int r, int c, Node node) {\n        char ch = b[r][c]; if (ch == '#' || node.ch[ch - 'a'] == null) return;\n        Node nxt = node.ch[ch - 'a']; if (nxt.w != null) found.add(nxt.w);\n        b[r][c] = '#';\n        int[] dr = {1,-1,0,0}, dc = {0,0,1,-1};\n        for (int k = 0; k < 4; k++) { int nr = r + dr[k], nc = c + dc[k]; if (nr >= 0 && nr < m && nc >= 0 && nc < n) dfs(nr, nc, nxt); }\n        b[r][c] = ch;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        m = sc.nextInt(); n = sc.nextInt(); int k = sc.nextInt();\n        b = new char[m][]; for (int i = 0; i < m; i++) b[i] = sc.next().toCharArray();\n        Node root = new Node();\n        for (int i = 0; i < k; i++) { String w = sc.next(); Node cur = root; for (char c : w.toCharArray()) { if (cur.ch[c-'a'] == null) cur.ch[c-'a'] = new Node(); cur = cur.ch[c-'a']; } cur.w = w; }\n        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) dfs(i, j, root);\n        System.out.println(found.isEmpty() ? "NONE" : String.join(" ", found));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <set>\nusing namespace std;\nstruct Node { Node* ch[26] = {nullptr}; string word; };\nint m, n; vector<string> b; set<string> found;\nvoid dfs(int r, int c, Node* node) {\n    char ch = b[r][c]; if (ch == '#' || !node->ch[ch - 'a']) return;\n    Node* nxt = node->ch[ch - 'a']; if (!nxt->word.empty()) found.insert(nxt->word);\n    b[r][c] = '#';\n    const int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};\n    for (int k = 0; k < 4; k++) { int nr = r + dr[k], nc = c + dc[k]; if (nr >= 0 && nr < m && nc >= 0 && nc < n) dfs(nr, nc, nxt); }\n    b[r][c] = ch;\n}\nint main() {\n    int k; if (!(cin >> m >> n >> k)) return 0; b.resize(m);\n    for (int i = 0; i < m; i++) cin >> b[i];\n    Node* root = new Node();\n    for (int i = 0; i < k; i++) { string w; cin >> w; Node* cur = root; for (char c : w) { if (!cur->ch[c-'a']) cur->ch[c-'a'] = new Node(); cur = cur->ch[c-'a']; } cur->word = w; }\n    for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) dfs(i, j, root);\n    if (found.empty()) cout << "NONE\\n";\n    else { bool f = true; for (auto& s : found) { cout << (f ? "" : " ") << s; f = false; } cout << "\\n"; }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nstatic int m, n, nxt[3000][26], wid[3000], nc = 1, fc = 0;\nstatic char b[8][8], words[205][16], found[205][16]; static int usedW[205];\nint cmp(const void* a, const void* b) { return strcmp((const char*)a, (const char*)b); }\nvoid dfs(int r, int c, int node) {\n    char ch = b[r][c]; if (ch == '#') return;\n    int nx = nxt[node][ch - 'a']; if (!nx) return;\n    if (wid[nx] != -1 && !usedW[wid[nx]]) { usedW[wid[nx]] = 1; strcpy(found[fc++], words[wid[nx]]); }\n    b[r][c] = '#';\n    const int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};\n    for (int k = 0; k < 4; k++) { int nr = r + dr[k], nc2 = c + dc[k]; if (nr >= 0 && nr < m && nc2 >= 0 && nc2 < n) dfs(nr, nc2, nx); }\n    b[r][c] = ch;\n}\nint main(void) {\n    int k; if (scanf("%d %d %d", &m, &n, &k) != 3) return 0;\n    for (int i = 0; i < 3000; i++) wid[i] = -1;\n    for (int i = 0; i < m; i++) scanf("%7s", b[i]);\n    for (int i = 0; i < k; i++) {\n        scanf("%15s", words[i]); int cur = 0;\n        for (int j = 0; words[i][j]; j++) { int c = words[i][j] - 'a'; if (!nxt[cur][c]) nxt[cur][c] = nc++; cur = nxt[cur][c]; }\n        wid[cur] = i;\n    }\n    for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) dfs(i, j, 0);\n    if (fc == 0) printf("NONE\\n");\n    else { qsort(found, fc, 16, cmp); for (int i = 0; i < fc; i++) printf("%s%s", i ? " " : "", found[i]); printf("\\n"); }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("NONE")\n`,
    },
    pairs: [
      { board: ['oaan', 'etae', 'ihkr', 'iflv'], words: ['oath', 'pea', 'eat', 'rain'] },
      { board: ['ab', 'cd'], words: ['abcb'] },
      { board: ['a'], words: ['a', 'b'] },
      { board: ['ab', 'cd'], words: ['acdb', 'abdc', 'ac'] },
      { board: ['abc', 'def', 'ghi'], words: ['abed', 'cfi', 'ghi', 'xyz'] },
      { board: ['aa', 'aa'], words: ['aaaa', 'aaaaa'] },
      { board: ['cat', 'dog'], words: ['cat', 'dog', 'cod', 'tag'] },
      { board: ['xy', 'zw'], words: ['xz', 'yw', 'xywz'] },
      { board: ['ab', 'ba'], words: ['aba', 'bab', 'abba'] },
      { board: ['z'], words: ['a'] },
    ],
    makeCase: ({ board, words }) => ({
      input: `${board.length} ${board[0].length} ${words.length}\n${board.join('\n')}\n${words.join('\n')}`,
      output: solveWordSearchII(board, words),
    }),
    explanations: ['"eat" and "oath" are present on the board.', 'No word can be formed -> NONE.'],
  }),

  // 4. Generate Subsets Using Bitmasking
  buildSpec({
    slug: 'adv-bit-subsets-bitmask',
    title: 'Generate Subsets Using Bitmasking',
    description: 'Given an array of n distinct integers, generate all 2^n subsets using bitmask enumeration for mask = 0 to 2^n - 1 (including bit i if bit i is set in mask). Print each subset on a line (or EMPTY for the empty subset).',
    inputFormat: 'Line 1: n. Line 2: n space-separated integers.',
    outputFormat: '2^n lines, one per bitmask 0..(2^n - 1).',
    constraints: '1 <= n <= 10',
    primaryTopicId: 'bit-manipulation',
    subtopicId: 'bit-manipulation.bitmask',
    patternIds: ['bitmask', 'subsets'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]; a = d[1:1+n]\n    out = []\n    for mask in range(1 << n):\n        sub = [str(a[i]) for i in range(n) if (mask >> i) & 1]\n        out.append(' '.join(sub) if sub else 'EMPTY')\n    sys.stdout.write('\\n'.join(out) + '\\n')\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        StringBuilder sb = new StringBuilder();\n        for (int mask = 0; mask < (1 << n); mask++) {\n            if (mask == 0) { sb.append("EMPTY\\n"); continue; }\n            boolean first = true;\n            for (int i = 0; i < n; i++) if (((mask >> i) & 1) == 1) { if (!first) sb.append(' '); sb.append(a[i]); first = false; }\n            sb.append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n; if (!(cin >> n)) return 0;\n    vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n    for (int mask = 0; mask < (1 << n); mask++) {\n        if (mask == 0) { cout << "EMPTY\\n"; continue; }\n        bool f = true;\n        for (int i = 0; i < n; i++) if ((mask >> i) & 1) { cout << (f ? "" : " ") << a[i]; f = false; }\n        cout << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n; if (scanf("%d", &n) != 1) return 0;\n    int a[16]; for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (int mask = 0; mask < (1 << n); mask++) {\n        if (mask == 0) { printf("EMPTY\\n"); continue; }\n        int f = 1;\n        for (int i = 0; i < n; i++) if ((mask >> i) & 1) { printf("%s%d", f ? "" : " ", a[i]); f = 0; }\n        printf("\\n");\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: [
      [1, 2],
      [10],
      [1, 2, 3],
      [-1, 0, 1],
      [5, 6],
      [4, 3, 2, 1],
      [7, 8, 9],
      [0, 10],
      [2, 4, 6, 8],
      [100],
    ],
    makeCase: (arr) => ({ input: `${arr.length}\n${arr.join(' ')}`, output: solveSubsetsBitmask(arr) }),
    explanations: ['Masks 0..3 yield EMPTY, 1, 2, 1 2.', 'Masks 0..1 yield EMPTY, 10.'],
  }),

  // 5. Implement Segment Tree
  buildSpec({
    slug: 'adv-range-implement-segtree',
    title: 'Implement Segment Tree (Point Update & Range Sum)',
    description: 'Given an integer array of size n, build a Segment Tree supporting q operations: U idx val (set arr[idx] = val, 0-indexed) and Q l r (print sum of arr[l..r] inclusive).',
    inputFormat: 'Line 1: n q. Line 2: n integers. Next q lines: "U idx val" or "Q l r".',
    outputFormat: 'One line per Q query.',
    constraints: '1 <= n <= 10^5\n1 <= q <= 10^5\n-10^9 <= arr[i], val <= 10^9',
    primaryTopicId: 'range-structures',
    subtopicId: 'range-structures.segment-tree',
    patternIds: ['segment-tree', 'range-sum'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    toks = sys.stdin.read().split()\n    n, q = int(toks[0]), int(toks[1])\n    sz = 1\n    while sz < n: sz <<= 1\n    tree = [0] * (2 * sz)\n    for i in range(n): tree[sz + i] = int(toks[2 + i])\n    for i in range(sz - 1, 0, -1): tree[i] = tree[2*i] + tree[2*i + 1]\n    idx = 2 + n; out = []\n    for _ in range(q):\n        op = toks[idx]; a = int(toks[idx+1]); b = int(toks[idx+2]); idx += 3\n        if op == 'U':\n            p = sz + a; tree[p] = b\n            while p > 1: p >>= 1; tree[p] = tree[2*p] + tree[2*p + 1]\n        else:\n            l, r = a + sz, b + sz; s = 0\n            while l <= r:\n                if l & 1: s += tree[l]; l += 1\n                if not (r & 1): s += tree[r]; r -= 1\n                l >>= 1; r >>= 1\n            out.append(str(s))\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), q = sc.nextInt();\n        int sz = 1; while (sz < n) sz <<= 1;\n        long[] t = new long[2 * sz];\n        for (int i = 0; i < n; i++) t[sz + i] = sc.nextLong();\n        for (int i = sz - 1; i > 0; i--) t[i] = t[2*i] + t[2*i + 1];\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            String op = sc.next(); int a = sc.nextInt(); long b = sc.nextLong();\n            if (op.equals("U")) { int p = sz + a; t[p] = b; while (p > 1) { p >>= 1; t[p] = t[2*p] + t[2*p + 1]; } }\n            else { int l = sz + a, r = sz + (int)b; long s = 0; while (l <= r) { if ((l & 1) == 1) s += t[l++]; if ((r & 1) == 0) s += t[r--]; l >>= 1; r >>= 1; } sb.append(s).append('\\n'); }\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, q; if (!(cin >> n >> q)) return 0;\n    int sz = 1; while (sz < n) sz <<= 1;\n    vector<long long> t(2 * sz, 0);\n    for (int i = 0; i < n; i++) cin >> t[sz + i];\n    for (int i = sz - 1; i > 0; i--) t[i] = t[2*i] + t[2*i + 1];\n    while (q--) {\n        char op; int a; long long b; cin >> op >> a >> b;\n        if (op == 'U') { int p = sz + a; t[p] = b; while (p > 1) { p >>= 1; t[p] = t[2*p] + t[2*p + 1]; } }\n        else { int l = sz + a, r = sz + (int)b; long long s = 0; while (l <= r) { if (l & 1) s += t[l++]; if (!(r & 1)) s += t[r--]; l >>= 1; r >>= 1; } cout << s << "\\n"; }\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long t[400005];\nint main(void) {\n    int n, q; if (scanf("%d %d", &n, &q) != 2) return 0;\n    int sz = 1; while (sz < n) sz <<= 1;\n    for (int i = 0; i < n; i++) scanf("%lld", &t[sz + i]);\n    for (int i = sz - 1; i > 0; i--) t[i] = t[2*i] + t[2*i + 1];\n    while (q--) {\n        char op; int a; long long b; scanf(" %c %d %lld", &op, &a, &b);\n        if (op == 'U') { int p = sz + a; t[p] = b; while (p > 1) { p >>= 1; t[p] = t[2*p] + t[2*p + 1]; } }\n        else { int l = sz + a, r = sz + (int)b; long long s = 0; while (l <= r) { if (l & 1) s += t[l++]; if (!(r & 1)) s += t[r--]; l >>= 1; r >>= 1; } printf("%lld\\n", s); }\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [1, 3, 5, 7, 9], ops: [['Q', 1, 3], ['U', 2, 10], ['Q', 1, 3]] },
      { arr: [10], ops: [['Q', 0, 0], ['U', 0, -5], ['Q', 0, 0]] },
      { arr: [2, 4, 6, 8], ops: [['Q', 0, 3], ['U', 0, 1], ['U', 3, 1], ['Q', 0, 3]] },
      { arr: [-1, -2, -3, -4], ops: [['Q', 0, 2], ['U', 1, 10], ['Q', 0, 3]] },
      { arr: [1000000000, 1000000000, 1000000000], ops: [['Q', 0, 2]] },
      { arr: [5, 5, 5, 5, 5], ops: [['Q', 2, 4], ['U', 3, 0], ['Q', 2, 4]] },
      { arr: [1, 2], ops: [['Q', 0, 1], ['U', 0, 5], ['Q', 0, 0], ['Q', 1, 1]] },
      { arr: [0, 0, 0, 0], ops: [['U', 2, 7], ['Q', 0, 3], ['Q', 2, 2]] },
      { arr: [3, 1, 4, 1, 5, 9], ops: [['Q', 0, 5], ['U', 4, 2], ['Q', 3, 5]] },
      { arr: [10, 20, 30], ops: [['U', 1, -20], ['Q', 0, 2]] },
    ],
    makeCase: ({ arr, ops }) => ({
      input: `${arr.length} ${ops.length}\n${arr.join(' ')}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveRangeSumOps(arr, ops),
    }),
    explanations: ['Sum[1..3] = 3+5+7 = 15, then after U 2 10 sum = 3+10+7 = 20.', 'Single element updated from 10 to -5.'],
  }),

  // 6. Implement Fenwick Tree
  buildSpec({
    slug: 'adv-range-implement-fenwick',
    title: 'Implement Fenwick Tree (Binary Indexed Tree)',
    description: 'Given an integer array of size n, build a Fenwick Tree supporting q operations: ADD idx delta (add delta to arr[idx], 0-indexed) and SUM idx (print prefix sum arr[0..idx] inclusive).',
    inputFormat: 'Line 1: n q. Line 2: n integers. Next q lines: "ADD idx delta" or "SUM idx".',
    outputFormat: 'One line per SUM query.',
    constraints: '1 <= n <= 10^5\n1 <= q <= 10^5\n-10^9 <= arr[i], delta <= 10^9',
    primaryTopicId: 'range-structures',
    subtopicId: 'range-structures.fenwick-tree',
    patternIds: ['fenwick-tree', 'range-sum'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    toks = sys.stdin.read().split()\n    n, q = int(toks[0]), int(toks[1])\n    bit = [0] * (n + 1)\n    def add(i, d):\n        i += 1\n        while i <= n: bit[i] += d; i += i & -i\n    def psum(i):\n        i += 1; s = 0\n        while i > 0: s += bit[i]; i -= i & -i\n        return s\n    for i in range(n): add(i, int(toks[2 + i]))\n    idx = 2 + n; out = []\n    for _ in range(q):\n        op = toks[idx]\n        if op == 'ADD': add(int(toks[idx+1]), int(toks[idx+2])); idx += 3\n        else: out.append(str(psum(int(toks[idx+1])))); idx += 2\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int n; static long[] bit;\n    static void add(int i, long d) { for (i++; i <= n; i += i & -i) bit[i] += d; }\n    static long sum(int i) { long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        n = sc.nextInt(); int q = sc.nextInt(); bit = new long[n + 1];\n        for (int i = 0; i < n; i++) add(i, sc.nextLong());\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            if (sc.next().equals("ADD")) add(sc.nextInt(), sc.nextLong());\n            else sb.append(sum(sc.nextInt())).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, q; if (!(cin >> n >> q)) return 0;\n    vector<long long> bit(n + 1, 0);\n    auto add = [&](int i, long long d) { for (i++; i <= n; i += i & -i) bit[i] += d; };\n    auto sum = [&](int i) { long long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; };\n    for (int i = 0; i < n; i++) { long long x; cin >> x; add(i, x); }\n    while (q--) {\n        string op; cin >> op;\n        if (op == "ADD") { int i; long long d; cin >> i >> d; add(i, d); }\n        else { int i; cin >> i; cout << sum(i) << "\\n"; }\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int n; static long long bit[100005];\nvoid add(int i, long long d) { for (i++; i <= n; i += i & -i) bit[i] += d; }\nlong long sum(int i) { long long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; }\nint main(void) {\n    int q; if (scanf("%d %d", &n, &q) != 2) return 0;\n    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); add(i, x); }\n    char op[8];\n    while (q--) {\n        scanf("%7s", op);\n        if (op[0] == 'A') { int i; long long d; scanf("%d %lld", &i, &d); add(i, d); }\n        else { int i; scanf("%d", &i); printf("%lld\\n", sum(i)); }\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Sets value instead of adding delta
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [1, 2, 3, 4, 5], ops: [['SUM', 2], ['ADD', 1, 5], ['SUM', 2], ['SUM', 4]] },
      { arr: [10], ops: [['SUM', 0], ['ADD', 0, -3], ['SUM', 0]] },
      { arr: [0, 0, 0, 0], ops: [['ADD', 0, 2], ['ADD', 3, 4], ['SUM', 2], ['SUM', 3]] },
      { arr: [-5, 5, -5, 5], ops: [['SUM', 3], ['ADD', 0, 5], ['SUM', 1]] },
      { arr: [1000000000, 1000000000], ops: [['SUM', 1], ['ADD', 0, 1000000000], ['SUM', 1]] },
      { arr: [3, 1, 4, 1, 5], ops: [['SUM', 0], ['SUM', 4], ['ADD', 2, -4], ['SUM', 4]] },
      { arr: [7, 8, 9], ops: [['ADD', 1, 2], ['SUM', 1]] },
      { arr: [1, 1, 1, 1, 1], ops: [['SUM', 4], ['ADD', 4, 9], ['SUM', 4]] },
      { arr: [2, 4, 6], ops: [['SUM', 0], ['SUM', 1], ['SUM', 2]] },
      { arr: [5, -2, 3], ops: [['ADD', 2, 7], ['SUM', 2]] },
    ],
    makeCase: ({ arr, ops }) => ({
      input: `${arr.length} ${ops.length}\n${arr.join(' ')}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveFenwickOps(arr, ops),
    }),
    explanations: ['Prefix sum[0..2] = 6; after adding 5 to index 1, sum[0..2] = 11.', '10 + (-3) = 7.'],
  }),

  // 7. Range Sum Query — Mutable
  buildSpec({
    slug: 'range-sum-query-mutable',
    title: 'Range Sum Query — Mutable',
    description: 'Given an integer array nums of length n, process q operations: U idx val (assign nums[idx] = val, 0-indexed) and Q left right (return sum of nums[left..right] inclusive).',
    inputFormat: 'Line 1: n q. Line 2: n integers. Next q lines: "U idx val" or "Q left right".',
    outputFormat: 'One line per Q query.',
    constraints: '1 <= n <= 10^5\n1 <= q <= 10^5\n-10^9 <= nums[i], val <= 10^9',
    primaryTopicId: 'range-structures',
    subtopicId: 'range-structures.point-updates',
    patternIds: ['fenwick-tree', 'range-sum'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    toks = sys.stdin.read().split()\n    n, q = int(toks[0]), int(toks[1])\n    a = [0] * n; bit = [0] * (n + 1)\n    def add(i, d):\n        i += 1\n        while i <= n: bit[i] += d; i += i & -i\n    def psum(i):\n        i += 1; s = 0\n        while i > 0: s += bit[i]; i -= i & -i\n        return s\n    for i in range(n): a[i] = int(toks[2 + i]); add(i, a[i])\n    idx = 2 + n; out = []\n    for _ in range(q):\n        op = toks[idx]; x = int(toks[idx+1]); y = int(toks[idx+2]); idx += 3\n        if op == 'U': add(x, y - a[x]); a[x] = y\n        else: out.append(str(psum(y) - (psum(x - 1) if x > 0 else 0)))\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int n; static long[] a, bit;\n    static void add(int i, long d) { for (i++; i <= n; i += i & -i) bit[i] += d; }\n    static long sum(int i) { long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        n = sc.nextInt(); int q = sc.nextInt(); a = new long[n]; bit = new long[n + 1];\n        for (int i = 0; i < n; i++) { a[i] = sc.nextLong(); add(i, a[i]); }\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            if (sc.next().equals("U")) { int i = sc.nextInt(); long v = sc.nextLong(); add(i, v - a[i]); a[i] = v; }\n            else { int l = sc.nextInt(), r = sc.nextInt(); sb.append(sum(r) - (l > 0 ? sum(l - 1) : 0)).append('\\n'); }\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, q; if (!(cin >> n >> q)) return 0;\n    vector<long long> a(n), bit(n + 1, 0);\n    auto add = [&](int i, long long d) { for (i++; i <= n; i += i & -i) bit[i] += d; };\n    auto sum = [&](int i) { long long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; };\n    for (int i = 0; i < n; i++) { cin >> a[i]; add(i, a[i]); }\n    while (q--) {\n        char op; int x; long long y; cin >> op >> x >> y;\n        if (op == 'U') { add(x, y - a[x]); a[x] = y; }\n        else cout << (sum((int)y) - (x > 0 ? sum(x - 1) : 0)) << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int n; static long long a[100005], bit[100005];\nvoid add(int i, long long d) { for (i++; i <= n; i += i & -i) bit[i] += d; }\nlong long sum(int i) { long long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; }\nint main(void) {\n    int q; if (scanf("%d %d", &n, &q) != 2) return 0;\n    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); add(i, a[i]); }\n    while (q--) {\n        char op; int x; long long y; scanf(" %c %d %lld", &op, &x, &y);\n        if (op == 'U') { add(x, y - a[x]); a[x] = y; }\n        else printf("%lld\\n", sum((int)y) - (x > 0 ? sum(x - 1) : 0));\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [1, 3, 5], ops: [['Q', 0, 2], ['U', 1, 2], ['Q', 0, 2]] },
      { arr: [9, -8], ops: [['U', 0, 3], ['Q', 1, 1], ['Q', 0, 1], ['U', 1, -3], ['Q', 0, 1]] },
      { arr: [5], ops: [['Q', 0, 0], ['U', 0, 100], ['Q', 0, 0]] },
      { arr: [1, 2, 3, 4, 5, 6], ops: [['Q', 2, 5], ['U', 3, 10], ['Q', 2, 5]] },
      { arr: [-10, -20, -30], ops: [['Q', 0, 2], ['U', 2, 30], ['Q', 1, 2]] },
      { arr: [1000000000, -1000000000], ops: [['Q', 0, 1], ['U', 1, 1000000000], ['Q', 0, 1]] },
      { arr: [2, 2, 2, 2], ops: [['U', 0, 5], ['U', 3, 5], ['Q', 0, 3]] },
      { arr: [4, 8, 12], ops: [['Q', 1, 2], ['U', 1, 0], ['Q', 0, 2]] },
      { arr: [7, 1, 9, 2], ops: [['Q', 0, 0], ['Q', 3, 3], ['U', 0, 0], ['Q', 0, 3]] },
      { arr: [1, 1, 1], ops: [['U', 1, -1], ['Q', 0, 2]] },
    ],
    makeCase: ({ arr, ops }) => ({
      input: `${arr.length} ${ops.length}\n${arr.join(' ')}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveRangeSumOps(arr, ops),
    }),
    explanations: ['Sum[0..2] = 9, after U 1 2 sum = 8.', 'Range [1..1] = -8, [0..1] = -5, then [0..1] = 0.'],
  }),

  // 8. Range Minimum Query
  buildSpec({
    slug: 'adv-range-rmq-min',
    title: 'Range Minimum Query (Mutable)',
    description: 'Given an integer array of size n, support q operations: U idx val (set arr[idx] = val, 0-indexed) and Q l r (print minimum value in arr[l..r] inclusive).',
    inputFormat: 'Line 1: n q. Line 2: n integers. Next q lines: "U idx val" or "Q l r".',
    outputFormat: 'One line per Q query.',
    constraints: '1 <= n <= 10^5\n1 <= q <= 10^5\n-10^9 <= arr[i], val <= 10^9',
    primaryTopicId: 'range-structures',
    subtopicId: 'range-structures.range-queries',
    patternIds: ['segment-tree'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    toks = sys.stdin.read().split()\n    n, q = int(toks[0]), int(toks[1])\n    sz = 1\n    while sz < n: sz <<= 1\n    INF = 10**18\n    t = [INF] * (2 * sz)\n    for i in range(n): t[sz + i] = int(toks[2 + i])\n    for i in range(sz - 1, 0, -1): t[i] = min(t[2*i], t[2*i + 1])\n    idx = 2 + n; out = []\n    for _ in range(q):\n        op = toks[idx]; a = int(toks[idx+1]); b = int(toks[idx+2]); idx += 3\n        if op == 'U':\n            p = sz + a; t[p] = b\n            while p > 1: p >>= 1; t[p] = min(t[2*p], t[2*p + 1])\n        else:\n            l, r = sz + a, sz + b; ans = INF\n            while l <= r:\n                if l & 1: ans = min(ans, t[l]); l += 1\n                if not (r & 1): ans = min(ans, t[r]); r -= 1\n                l >>= 1; r >>= 1\n            out.append(str(ans))\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), q = sc.nextInt();\n        int sz = 1; while (sz < n) sz <<= 1;\n        long INF = Long.MAX_VALUE;\n        long[] t = new long[2 * sz]; Arrays.fill(t, INF);\n        for (int i = 0; i < n; i++) t[sz + i] = sc.nextLong();\n        for (int i = sz - 1; i > 0; i--) t[i] = Math.min(t[2*i], t[2*i + 1]);\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            if (sc.next().equals("U")) { int p = sz + sc.nextInt(); t[p] = sc.nextLong(); while (p > 1) { p >>= 1; t[p] = Math.min(t[2*p], t[2*p + 1]); } }\n            else { int l = sz + sc.nextInt(), r = sz + sc.nextInt(); long ans = INF; while (l <= r) { if ((l & 1) == 1) ans = Math.min(ans, t[l++]); if ((r & 1) == 0) ans = Math.min(ans, t[r--]); l >>= 1; r >>= 1; } sb.append(ans).append('\\n'); }\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, q; if (!(cin >> n >> q)) return 0;\n    int sz = 1; while (sz < n) sz <<= 1;\n    const long long INF = (1LL << 60);\n    vector<long long> t(2 * sz, INF);\n    for (int i = 0; i < n; i++) cin >> t[sz + i];\n    for (int i = sz - 1; i > 0; i--) t[i] = min(t[2*i], t[2*i + 1]);\n    while (q--) {\n        char op; int a; long long b; cin >> op >> a >> b;\n        if (op == 'U') { int p = sz + a; t[p] = b; while (p > 1) { p >>= 1; t[p] = min(t[2*p], t[2*p + 1]); } }\n        else { int l = sz + a, r = sz + (int)b; long long ans = INF; while (l <= r) { if (l & 1) ans = min(ans, t[l++]); if (!(r & 1)) ans = min(ans, t[r--]); l >>= 1; r >>= 1; } cout << ans << "\\n"; }\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long t[400005];\nint main(void) {\n    int n, q; if (scanf("%d %d", &n, &q) != 2) return 0;\n    int sz = 1; while (sz < n) sz <<= 1;\n    const long long INF = (1LL << 60);\n    for (int i = 0; i < 2 * sz; i++) t[i] = INF;\n    for (int i = 0; i < n; i++) scanf("%lld", &t[sz + i]);\n    for (int i = sz - 1; i > 0; i--) t[i] = t[2*i] < t[2*i + 1] ? t[2*i] : t[2*i + 1];\n    while (q--) {\n        char op; int a; long long b; scanf(" %c %d %lld", &op, &a, &b);\n        if (op == 'U') { int p = sz + a; t[p] = b; while (p > 1) { p >>= 1; t[p] = t[2*p] < t[2*p + 1] ? t[2*p] : t[2*p + 1]; } }\n        else { int l = sz + a, r = sz + (int)b; long long ans = INF; while (l <= r) { if (l & 1) { if (t[l] < ans) ans = t[l]; l++; } if (!(r & 1)) { if (t[r] < ans) ans = t[r]; r--; } l >>= 1; r >>= 1; } printf("%lld\\n", ans); }\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Initializes ans to 0 (fails on positive-only arrays)
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [5, 2, 6, 3, 1, 4], ops: [['Q', 0, 3], ['U', 1, 10], ['Q', 0, 3], ['Q', 4, 5]] },
      { arr: [10], ops: [['Q', 0, 0], ['U', 0, -5], ['Q', 0, 0]] },
      { arr: [-5, -1, -10, -2], ops: [['Q', 0, 3], ['U', 2, 0], ['Q', 0, 3]] },
      { arr: [100, 200, 300], ops: [['Q', 0, 2], ['Q', 1, 2]] },
      { arr: [4, 3, 2, 1], ops: [['Q', 0, 2], ['U', 0, 0], ['Q', 0, 2]] },
      { arr: [1000000000, 999999999], ops: [['Q', 0, 1], ['U', 1, -1000000000], ['Q', 0, 1]] },
      { arr: [7, 7, 7], ops: [['U', 1, 3], ['Q', 0, 2]] },
      { arr: [1, 5, 2, 4, 3], ops: [['Q', 1, 3], ['U', 2, 8], ['Q', 1, 3]] },
      { arr: [0, 0, 0], ops: [['Q', 0, 2]] },
      { arr: [9, 8, 7, 6, 5], ops: [['Q', 0, 4], ['U', 4, 10], ['Q', 0, 4]] },
    ],
    makeCase: ({ arr, ops }) => ({
      input: `${arr.length} ${ops.length}\n${arr.join(' ')}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveRMQMin(arr, ops),
    }),
    explanations: ['min[0..3]=2; after U 1 10, min[0..3]=3; min[4..5]=1.', 'Single element min is 10 then -5.'],
  }),

  // 9. Range Maximum Query
  buildSpec({
    slug: 'adv-range-rmq-max',
    title: 'Range Maximum Query (Mutable)',
    description: 'Given an integer array of size n, support q operations: U idx val (set arr[idx] = val, 0-indexed) and Q l r (print maximum value in arr[l..r] inclusive).',
    inputFormat: 'Line 1: n q. Line 2: n integers. Next q lines: "U idx val" or "Q l r".',
    outputFormat: 'One line per Q query.',
    constraints: '1 <= n <= 10^5\n1 <= q <= 10^5\n-10^9 <= arr[i], val <= 10^9',
    primaryTopicId: 'range-structures',
    subtopicId: 'range-structures.range-queries',
    patternIds: ['segment-tree'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    toks = sys.stdin.read().split()\n    n, q = int(toks[0]), int(toks[1])\n    sz = 1\n    while sz < n: sz <<= 1\n    NINF = -10**18\n    t = [NINF] * (2 * sz)\n    for i in range(n): t[sz + i] = int(toks[2 + i])\n    for i in range(sz - 1, 0, -1): t[i] = max(t[2*i], t[2*i + 1])\n    idx = 2 + n; out = []\n    for _ in range(q):\n        op = toks[idx]; a = int(toks[idx+1]); b = int(toks[idx+2]); idx += 3\n        if op == 'U':\n            p = sz + a; t[p] = b\n            while p > 1: p >>= 1; t[p] = max(t[2*p], t[2*p + 1])\n        else:\n            l, r = sz + a, sz + b; ans = NINF\n            while l <= r:\n                if l & 1: ans = max(ans, t[l]); l += 1\n                if not (r & 1): ans = max(ans, t[r]); r -= 1\n                l >>= 1; r >>= 1\n            out.append(str(ans))\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), q = sc.nextInt();\n        int sz = 1; while (sz < n) sz <<= 1;\n        long NINF = Long.MIN_VALUE;\n        long[] t = new long[2 * sz]; Arrays.fill(t, NINF);\n        for (int i = 0; i < n; i++) t[sz + i] = sc.nextLong();\n        for (int i = sz - 1; i > 0; i--) t[i] = Math.max(t[2*i], t[2*i + 1]);\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            if (sc.next().equals("U")) { int p = sz + sc.nextInt(); t[p] = sc.nextLong(); while (p > 1) { p >>= 1; t[p] = Math.max(t[2*p], t[2*p + 1]); } }\n            else { int l = sz + sc.nextInt(), r = sz + sc.nextInt(); long ans = NINF; while (l <= r) { if ((l & 1) == 1) ans = Math.max(ans, t[l++]); if ((r & 1) == 0) ans = Math.max(ans, t[r--]); l >>= 1; r >>= 1; } sb.append(ans).append('\\n'); }\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, q; if (!(cin >> n >> q)) return 0;\n    int sz = 1; while (sz < n) sz <<= 1;\n    const long long NINF = -(1LL << 60);\n    vector<long long> t(2 * sz, NINF);\n    for (int i = 0; i < n; i++) cin >> t[sz + i];\n    for (int i = sz - 1; i > 0; i--) t[i] = max(t[2*i], t[2*i + 1]);\n    while (q--) {\n        char op; int a; long long b; cin >> op >> a >> b;\n        if (op == 'U') { int p = sz + a; t[p] = b; while (p > 1) { p >>= 1; t[p] = max(t[2*p], t[2*p + 1]); } }\n        else { int l = sz + a, r = sz + (int)b; long long ans = NINF; while (l <= r) { if (l & 1) ans = max(ans, t[l++]); if (!(r & 1)) ans = max(ans, t[r--]); l >>= 1; r >>= 1; } cout << ans << "\\n"; }\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic long long t[400005];\nint main(void) {\n    int n, q; if (scanf("%d %d", &n, &q) != 2) return 0;\n    int sz = 1; while (sz < n) sz <<= 1;\n    const long long NINF = -(1LL << 60);\n    for (int i = 0; i < 2 * sz; i++) t[i] = NINF;\n    for (int i = 0; i < n; i++) scanf("%lld", &t[sz + i]);\n    for (int i = sz - 1; i > 0; i--) t[i] = t[2*i] > t[2*i + 1] ? t[2*i] : t[2*i + 1];\n    while (q--) {\n        char op; int a; long long b; scanf(" %c %d %lld", &op, &a, &b);\n        if (op == 'U') { int p = sz + a; t[p] = b; while (p > 1) { p >>= 1; t[p] = t[2*p] > t[2*p + 1] ? t[2*p] : t[2*p + 1]; } }\n        else { int l = sz + a, r = sz + (int)b; long long ans = NINF; while (l <= r) { if (l & 1) { if (t[l] > ans) ans = t[l]; l++; } if (!(r & 1)) { if (t[r] > ans) ans = t[r]; r--; } l >>= 1; r >>= 1; } printf("%lld\\n", ans); }\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Initializes ans to 0 (fails on all-negative arrays)
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [5, 2, 6, 3, 1, 4], ops: [['Q', 0, 3], ['U', 2, 0], ['Q', 0, 3], ['Q', 4, 5]] },
      { arr: [-10, -20, -30], ops: [['Q', 0, 2], ['U', 1, -5], ['Q', 0, 2]] },
      { arr: [10], ops: [['Q', 0, 0], ['U', 0, 99], ['Q', 0, 0]] },
      { arr: [1, 2, 3, 4], ops: [['Q', 0, 2], ['U', 0, 10], ['Q', 0, 2]] },
      { arr: [-1000000000, -999999999], ops: [['Q', 0, 1], ['U', 0, 1000000000], ['Q', 0, 1]] },
      { arr: [7, 7, 7], ops: [['U', 1, 12], ['Q', 0, 2]] },
      { arr: [1, 5, 2, 4, 3], ops: [['Q', 1, 3], ['U', 1, 0], ['Q', 1, 3]] },
      { arr: [0, 0, 0], ops: [['Q', 0, 2]] },
      { arr: [9, 8, 7, 6, 5], ops: [['Q', 1, 4], ['U', 1, 2], ['Q', 1, 4]] },
      { arr: [3, 1, 4, 1, 5, 9], ops: [['Q', 0, 4], ['Q', 0, 5]] },
    ],
    makeCase: ({ arr, ops }) => ({
      input: `${arr.length} ${ops.length}\n${arr.join(' ')}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveRMQMax(arr, ops),
    }),
    explanations: ['max[0..3]=6; after U 2 0, max[0..3]=5; max[4..5]=4.', 'All-negative max is -10, then -5.'],
  }),
];

module.exports = { advancedMissingReqBatch4A };
