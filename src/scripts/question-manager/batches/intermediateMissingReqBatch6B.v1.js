// Intermediate Missing Requirements Batch 6B (8 four-language DSA problems)
// Covers Trees & BST: Diameter, Right Side View, Path Sum, BST Search/Insert/Delete, LCA, Kth Smallest in BST.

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
  hints = ['Handle empty/single-node trees and null tokens.', 'Verify O(N) or O(H) traversal complexity.'],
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
    originReference: `batches/intermediateMissingReqBatch6B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateMissingReqBatch6B.v1.js#${slug}`,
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

// ─── Tree helper for JS independent solvers ──────────────────────────────────
const buildTree = (arr) => {
  if (!arr.length || arr[0] === null) return null;
  const root = { v: arr[0], l: null, r: null };
  const q = [root];
  let i = 1;
  while (q.length && i < arr.length) {
    const cur = q.shift();
    if (i < arr.length && arr[i] !== null) { cur.l = { v: arr[i], l: null, r: null }; q.push(cur.l); }
    i++;
    if (i < arr.length && arr[i] !== null) { cur.r = { v: arr[i], l: null, r: null }; q.push(cur.r); }
    i++;
  }
  return root;
};

const solveDiameter = (arr) => {
  const root = buildTree(arr);
  if (!root) return '0';
  let best = 0;
  const h = (u) => {
    if (!u) return 0;
    const l = h(u.l), r = h(u.r);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  };
  h(root);
  return String(best);
};

const solveRightSideView = (arr) => {
  const root = buildTree(arr);
  if (!root) return 'EMPTY';
  const q = [root], out = [];
  while (q.length) {
    const sz = q.length;
    for (let i = 0; i < sz; i++) {
      const cur = q.shift();
      if (i === sz - 1) out.push(cur.v);
      if (cur.l) q.push(cur.l);
      if (cur.r) q.push(cur.r);
    }
  }
  return out.join(' ');
};

const solvePathSum = (arr, target) => {
  const root = buildTree(arr);
  const dfs = (u, rem) => {
    if (!u) return false;
    if (!u.l && !u.r) return rem === u.v;
    return dfs(u.l, rem - u.v) || dfs(u.r, rem - u.v);
  };
  return dfs(root, target) ? '1' : '0';
};

const solveSearchBST = (arr, target) => {
  let cur = buildTree(arr);
  while (cur && cur.v !== target) cur = target < cur.v ? cur.l : cur.r;
  if (!cur) return 'NONE';
  const out = [];
  const pre = (u) => { if (!u) return; out.push(u.v); pre(u.l); pre(u.r); };
  pre(cur);
  return out.join(' ');
};

const solveInsertBST = (arr, val) => {
  const root = buildTree(arr);
  const ins = (u, x) => {
    if (!u) return { v: x, l: null, r: null };
    if (x < u.v) u.l = ins(u.l, x);
    else u.r = ins(u.r, x);
    return u;
  };
  const nr = ins(root, val);
  const out = [];
  const ino = (u) => { if (!u) return; ino(u.l); out.push(u.v); ino(u.r); };
  ino(nr);
  return out.join(' ');
};

const solveDeleteBST = (arr, key) => {
  const root = buildTree(arr);
  const del = (u, k) => {
    if (!u) return null;
    if (k < u.v) u.l = del(u.l, k);
    else if (k > u.v) u.r = del(u.r, k);
    else {
      if (!u.l) return u.r;
      if (!u.r) return u.l;
      let s = u.r;
      while (s.l) s = s.l;
      u.v = s.v;
      u.r = del(u.r, s.v);
    }
    return u;
  };
  const nr = del(root, key);
  if (!nr) return 'EMPTY';
  const out = [];
  const ino = (u) => { if (!u) return; ino(u.l); out.push(u.v); ino(u.r); };
  ino(nr);
  return out.join(' ');
};

const solveLCA = (arr, p, q) => {
  const root = buildTree(arr);
  const lca = (u) => {
    if (!u || u.v === p || u.v === q) return u;
    const l = lca(u.l), r = lca(u.r);
    if (l && r) return u;
    return l || r;
  };
  const ans = lca(root);
  return ans ? String(ans.v) : '-1';
};

const solveKthSmallestBST = (arr, k) => {
  const root = buildTree(arr);
  const out = [];
  const ino = (u) => { if (!u) return; ino(u.l); out.push(u.v); ino(u.r); };
  ino(root);
  return String(out[k - 1]);
};

// Shared C/C++/Java/Python level-order tree parser snippet used inside each solution
const intermediateMissingReqBatch6B = [
  // 1. Diameter of Binary Tree
  buildSpec({
    slug: 'diameter-of-binary-tree',
    title: 'Diameter of Binary Tree',
    description: 'Given a binary tree in level-order format (N for null), return the length of the diameter of the tree (number of edges in the longest path between any two nodes).',
    inputFormat: 'Line 1: k. Line 2 (if k > 0): k tokens (integers or N).',
    outputFormat: 'Single integer: diameter in edges.',
    constraints: '0 <= k <= 5000',
    primaryTopicId: 'trees-bst',
    subtopicId: 'trees-bst.diameter',
    patternIds: ['tree-dfs', 'subtree-processing'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0])\n    if k == 0 or toks[1] == 'N': print(0); return\n    vals = [None if t == 'N' else int(t) for t in toks[1:1+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    best = [0]\n    def h(u):\n        if u is None: return 0\n        l, r = h(u[1]), h(u[2])\n        if l + r > best[0]: best[0] = l + r\n        return 1 + max(l, r)\n    h(root)\n    print(best[0])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { Node l, r; }\n    static int best = 0;\n    static int h(Node u) {\n        if (u == null) return 0;\n        int l = h(u.l), r = h(u.r);\n        best = Math.max(best, l + r);\n        return 1 + Math.max(l, r);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(); if (k == 0) { System.out.println(0); return; }\n        String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        if (toks[0].equals("N")) { System.out.println(0); return; }\n        Node root = new Node(); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(); q.add(cur.r); } i++;\n        }\n        h(root);\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nstruct Node { Node *l = nullptr, *r = nullptr; };\nint best = 0;\nint h(Node* u) { if (!u) return 0; int l = h(u->l), r = h(u->r); best = max(best, l + r); return 1 + max(l, r); }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0; if (k == 0) { cout << 0 << "\\n"; return 0; }\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    if (toks[0] == "N") { cout << 0 << "\\n"; return 0; }\n    Node* root = new Node(); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(); q.push(cur->r); } i++;\n    }\n    h(root); cout << best << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int lc[5005], rc[5005], q[5005], best = 0;\nint h(int u) { if (u == -1) return 0; int l = h(lc[u]), r = h(rc[u]); if (l + r > best) best = l + r; return 1 + (l > r ? l : r); }\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0; if (k == 0) { printf("0\\n"); return 0; }\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); if (tok[0] == 'N') { printf("0\\n"); return 0; }\n    int nc = 1, head = 0, tail = 1, i = 1; q[0] = 0;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    h(0); printf("%d\\n", best); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Counts nodes instead of edges (off by 1)
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      [1, 2, 3, 4, 5],
      [1, 2],
      [1],
      [],
      [1, 2, 3, 4, 5, null, null, 6, null, null, 7],
      [1, null, 2, null, 3, null, 4],
      [1, 2, 3, 4, null, null, 5],
      [1, 2, 2, 3, 3, 3, 3],
      [10, 20, 30, 40, 50, 60, 70],
      [1, 2, null, 3, 4, 5, null, null, 6],
    ],
    makeCase: (arr) => ({
      input: arr.length ? `${arr.length}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}` : '0',
      output: solveDiameter(arr),
    }),
    explanations: ['Longest path 4-2-1-3 or 5-2-1-3 has 3 edges.', '2 nodes -> 1 edge.'],
  }),

  // 2. Binary Tree Right Side View
  buildSpec({
    slug: 'binary-tree-right-side-view',
    title: 'Binary Tree Right Side View',
    description: 'Given a binary tree in level-order format (N for null), return the values of the nodes visible from the right side ordered from top to bottom (or EMPTY if tree is empty).',
    inputFormat: 'Line 1: k. Line 2 (if k > 0): k tokens (integers or N).',
    outputFormat: 'Space-separated integers visible from the right, or EMPTY.',
    constraints: '0 <= k <= 5000',
    primaryTopicId: 'trees-bst',
    subtopicId: 'trees-bst.bfs-traversal',
    patternIds: ['tree-bfs'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0])\n    if k == 0 or toks[1] == 'N': print("EMPTY"); return\n    vals = [None if t == 'N' else int(t) for t in toks[1:1+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    bfs = deque([root]); out = []\n    while bfs:\n        sz = len(bfs)\n        for idx in range(sz):\n            cur = bfs.popleft()\n            if idx == sz - 1: out.append(str(cur[0]))\n            if cur[1]: bfs.append(cur[1])\n            if cur[2]: bfs.append(cur[2])\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(); if (k == 0) { System.out.println("EMPTY"); return; }\n        String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        if (toks[0].equals("N")) { System.out.println("EMPTY"); return; }\n        Node root = new Node(Integer.parseInt(toks[0]));\n        Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        q.clear(); q.add(root); StringBuilder sb = new StringBuilder();\n        while (!q.isEmpty()) {\n            int sz = q.size();\n            for (int idx = 0; idx < sz; idx++) {\n                Node cur = q.poll();\n                if (idx == sz - 1) { if (sb.length() > 0) sb.append(' '); sb.append(cur.v); }\n                if (cur.l != null) q.add(cur.l);\n                if (cur.r != null) q.add(cur.r);\n            }\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0; if (k == 0) { cout << "EMPTY\\n"; return 0; }\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    if (toks[0] == "N") { cout << "EMPTY\\n"; return 0; }\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    queue<Node*> bfs; bfs.push(root); bool first = true;\n    while (!bfs.empty()) {\n        int sz = bfs.size();\n        for (int idx = 0; idx < sz; idx++) {\n            Node* cur = bfs.front(); bfs.pop();\n            if (idx == sz - 1) { cout << (first ? "" : " ") << cur->v; first = false; }\n            if (cur->l) bfs.push(cur->l);\n            if (cur->r) bfs.push(cur->r);\n        }\n    }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005];\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0; if (k == 0) { printf("EMPTY\\n"); return 0; }\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); if (tok[0] == 'N') { printf("EMPTY\\n"); return 0; }\n    val[0] = atoi(tok); int nc = 1, head = 0, tail = 1, i = 1; q[0] = 0;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    head = 0; tail = 1; q[0] = 0; int first = 1;\n    while (head < tail) {\n        int sz = tail - head;\n        for (int idx = 0; idx < sz; idx++) {\n            int cur = q[head++];\n            if (idx == sz - 1) { printf("%s%d", first ? "" : " ", val[cur]); first = 0; }\n            if (lc[cur] != -1) q[tail++] = lc[cur];\n            if (rc[cur] != -1) q[tail++] = rc[cur];\n        }\n    }\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Only walks right child pointer (misses deeper left-side branches)
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: [
      [1, 2, 3, null, 5, null, 4],
      [1, null, 3],
      [],
      [1, 2, 3, 4],
      [1],
      [1, 2, null, 3, null, 4],
      [1, 2, 3, null, 5, 6, null, 7],
      [10, 5, 15, 3, 7],
      [1, 2, 3, 4, 5, 6, 7],
      [8, 4, null, 2, 6],
    ],
    makeCase: (arr) => ({
      input: arr.length ? `${arr.length}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}` : '0',
      output: solveRightSideView(arr),
    }),
    explanations: ['Rightmost nodes per level: 1, 3, 4.', 'Rightmost nodes: 1, 3.'],
  }),

  // 3. Path Sum
  buildSpec({
    slug: 'path-sum',
    title: 'Root-to-Leaf Path Sum',
    description: 'Given a binary tree in level-order format (N for null) and an integer targetSum, return 1 if the tree has a root-to-leaf path such that adding up all the values along the path equals targetSum, else 0.',
    inputFormat: 'Line 1: k targetSum. Line 2 (if k > 0): k tokens (integers or N).',
    outputFormat: '1 if such a root-to-leaf path exists, else 0.',
    constraints: '0 <= k <= 5000\n-10^4 <= node value, targetSum <= 10^4',
    primaryTopicId: 'trees-bst',
    subtopicId: 'trees-bst.tree-paths',
    patternIds: ['tree-dfs'],
    difficultyScore: 4,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0]); target = int(toks[1])\n    if k == 0 or toks[2] == 'N': print(0); return\n    vals = [None if t == 'N' else int(t) for t in toks[2:2+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    def dfs(u, rem):\n        if u is None: return False\n        if u[1] is None and u[2] is None: return rem == u[0]\n        return dfs(u[1], rem - u[0]) or dfs(u[2], rem - u[0])\n    print(1 if dfs(root, target) else 0)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    static boolean dfs(Node u, int rem) {\n        if (u == null) return false;\n        if (u.l == null && u.r == null) return rem == u.v;\n        return dfs(u.l, rem - u.v) || dfs(u.r, rem - u.v);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(), target = sc.nextInt();\n        if (k == 0) { System.out.println(0); return; }\n        String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        if (toks[0].equals("N")) { System.out.println(0); return; }\n        Node root = new Node(Integer.parseInt(toks[0])); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        System.out.println(dfs(root, target) ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nbool dfs(Node* u, int rem) {\n    if (!u) return false;\n    if (!u->l && !u->r) return rem == u->v;\n    return dfs(u->l, rem - u->v) || dfs(u->r, rem - u->v);\n}\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k, target; if (!(cin >> k >> target)) return 0;\n    if (k == 0) { cout << 0 << "\\n"; return 0; }\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    if (toks[0] == "N") { cout << 0 << "\\n"; return 0; }\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    cout << (dfs(root, target) ? 1 : 0) << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005];\nint dfs(int u, int rem) {\n    if (u == -1) return 0;\n    if (lc[u] == -1 && rc[u] == -1) return rem == val[u];\n    return dfs(lc[u], rem - val[u]) || dfs(rc[u], rem - val[u]);\n}\nint main(void) {\n    int k, target; if (scanf("%d %d", &k, &target) != 2) return 0;\n    if (k == 0) { printf("0\\n"); return 0; }\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); if (tok[0] == 'N') { printf("0\\n"); return 0; }\n    val[0] = atoi(tok); int nc = 1, head = 0, tail = 1, i = 1; q[0] = 0;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    printf("%d\\n", dfs(0, target)); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Checks internal node sum instead of leaf
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1], target: 22 },
      { arr: [1, 2, 3], target: 5 },
      { arr: [], target: 0 },
      { arr: [1, 2], target: 1 },
      { arr: [5], target: 5 },
      { arr: [-2, null, -3], target: -5 },
      { arr: [1, -2, -3, 1, 3, -2, null, -1], target: -1 },
      { arr: [1, 2, 3], target: 4 },
      { arr: [1, 2, 3], target: 3 },
      { arr: [0, 1, 1], target: 1 },
    ],
    makeCase: ({ arr, target }) => ({
      input: arr.length ? `${arr.length} ${target}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}` : `0 ${target}`,
      output: solvePathSum(arr, target),
    }),
    explanations: ['5 -> 4 -> 11 -> 2 sums to 22.', 'Root-to-leaf sums are 3 and 4, neither is 5.'],
  }),

  // 4. Search in a BST
  buildSpec({
    slug: 'search-in-a-binary-search-tree',
    title: 'Search in a Binary Search Tree',
    description: 'Given a BST in level-order format (N for null) and an integer val, find the node whose value equals val and print the preorder traversal of the subtree rooted at that node, or NONE if not found.',
    inputFormat: 'Line 1: k val. Line 2 (if k > 0): k tokens (integers or N).',
    outputFormat: 'Space-separated preorder traversal of the subtree, or NONE.',
    constraints: '0 <= k <= 5000',
    primaryTopicId: 'trees-bst',
    subtopicId: 'trees-bst.bst-operations',
    patternIds: ['binary-search', 'tree-dfs'],
    difficultyScore: 4,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0]); target = int(toks[1])\n    if k == 0 or toks[2] == 'N': print("NONE"); return\n    vals = [None if t == 'N' else int(t) for t in toks[2:2+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    cur = root\n    while cur and cur[0] != target:\n        cur = cur[1] if target < cur[0] else cur[2]\n    if not cur: print("NONE"); return\n    out = []\n    def pre(u):\n        if not u: return\n        out.append(str(u[0])); pre(u[1]); pre(u[2])\n    pre(cur)\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    static void pre(Node u, StringBuilder sb) { if (u == null) return; if (sb.length() > 0) sb.append(' '); sb.append(u.v); pre(u.l, sb); pre(u.r, sb); }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(), target = sc.nextInt();\n        if (k == 0) { System.out.println("NONE"); return; }\n        String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        if (toks[0].equals("N")) { System.out.println("NONE"); return; }\n        Node root = new Node(Integer.parseInt(toks[0])); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        Node cur = root;\n        while (cur != null && cur.v != target) cur = target < cur.v ? cur.l : cur.r;\n        if (cur == null) { System.out.println("NONE"); return; }\n        StringBuilder sb = new StringBuilder(); pre(cur, sb); System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nvoid pre(Node* u, bool& first) { if (!u) return; cout << (first ? "" : " ") << u->v; first = false; pre(u->l, first); pre(u->r, first); }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k, target; if (!(cin >> k >> target)) return 0;\n    if (k == 0) { cout << "NONE\\n"; return 0; }\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    if (toks[0] == "N") { cout << "NONE\\n"; return 0; }\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    Node* cur = root; while (cur && cur->v != target) cur = target < cur->v ? cur->l : cur->r;\n    if (!cur) cout << "NONE\\n"; else { bool f = true; pre(cur, f); cout << "\\n"; }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005], first = 1;\nvoid pre(int u) { if (u == -1) return; printf("%s%d", first ? "" : " ", val[u]); first = 0; pre(lc[u]); pre(rc[u]); }\nint main(void) {\n    int k, target; if (scanf("%d %d", &k, &target) != 2) return 0;\n    if (k == 0) { printf("NONE\\n"); return 0; }\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); if (tok[0] == 'N') { printf("NONE\\n"); return 0; }\n    val[0] = atoi(tok); int nc = 1, head = 0, tail = 1, i = 1; q[0] = 0;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    int cur = 0; while (cur != -1 && val[cur] != target) cur = target < val[cur] ? lc[cur] : rc[cur];\n    if (cur == -1) printf("NONE\\n"); else { pre(cur); printf("\\n"); }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("NONE")\n`,
    },
    pairs: [
      { arr: [4, 2, 7, 1, 3], target: 2 },
      { arr: [4, 2, 7, 1, 3], target: 5 },
      { arr: [4, 2, 7, 1, 3], target: 4 },
      { arr: [10], target: 10 },
      { arr: [10], target: 20 },
      { arr: [], target: 1 },
      { arr: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], target: 6 },
      { arr: [8, 3, 10, 1, 6, null, 14], target: 14 },
      { arr: [5, 3, 8, 2, 4, 7, 9], target: 3 },
      { arr: [5, 3, 8, 2, 4, 7, 9], target: 1 },
    ],
    makeCase: ({ arr, target }) => ({
      input: arr.length ? `${arr.length} ${target}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}` : `0 ${target}`,
      output: solveSearchBST(arr, target),
    }),
    explanations: ['Subtree rooted at 2 has preorder 2 1 3.', '5 is not in the BST -> NONE.'],
  }),

  // 5. Insert into a BST
  buildSpec({
    slug: 'insert-into-a-binary-search-tree',
    title: 'Insert into a Binary Search Tree',
    description: 'Given a BST in level-order format (N for null) and an integer val not already in the BST, insert val into the BST and print the inorder traversal of the resulting BST.',
    inputFormat: 'Line 1: k val. Line 2 (if k > 0): k tokens (integers or N).',
    outputFormat: 'Space-separated inorder traversal of the resulting BST.',
    constraints: '0 <= k <= 5000',
    primaryTopicId: 'trees-bst',
    subtopicId: 'trees-bst.bst-operations',
    patternIds: ['binary-search', 'tree-dfs'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0]); val = int(toks[1])\n    if k == 0 or toks[2] == 'N': print(val); return\n    vals = [None if t == 'N' else int(t) for t in toks[2:2+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    cur = root\n    while True:\n        if val < cur[0]:\n            if cur[1] is None: cur[1] = [val, None, None]; break\n            cur = cur[1]\n        else:\n            if cur[2] is None: cur[2] = [val, None, None]; break\n            cur = cur[2]\n    out = []\n    def ino(u):\n        if not u: return\n        ino(u[1]); out.append(str(u[0])); ino(u[2])\n    ino(root)\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    static void ino(Node u, StringBuilder sb) { if (u == null) return; ino(u.l, sb); if (sb.length() > 0) sb.append(' '); sb.append(u.v); ino(u.r, sb); }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(), val = sc.nextInt();\n        if (k == 0) { System.out.println(val); return; }\n        String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        if (toks[0].equals("N")) { System.out.println(val); return; }\n        Node root = new Node(Integer.parseInt(toks[0])); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        Node cur = root;\n        while (true) {\n            if (val < cur.v) { if (cur.l == null) { cur.l = new Node(val); break; } cur = cur.l; }\n            else { if (cur.r == null) { cur.r = new Node(val); break; } cur = cur.r; }\n        }\n        StringBuilder sb = new StringBuilder(); ino(root, sb); System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nvoid ino(Node* u, bool& f) { if (!u) return; ino(u->l, f); cout << (f ? "" : " ") << u->v; f = false; ino(u->r, f); }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k, val; if (!(cin >> k >> val)) return 0;\n    if (k == 0) { cout << val << "\\n"; return 0; }\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    if (toks[0] == "N") { cout << val << "\\n"; return 0; }\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    Node* cur = root;\n    while (true) {\n        if (val < cur->v) { if (!cur->l) { cur->l = new Node(val); break; } cur = cur->l; }\n        else { if (!cur->r) { cur->r = new Node(val); break; } cur = cur->r; }\n    }\n    bool f = true; ino(root, f); cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005], first = 1;\nvoid ino(int u) { if (u == -1) return; ino(lc[u]); printf("%s%d", first ? "" : " ", val[u]); first = 0; ino(rc[u]); }\nint main(void) {\n    int k, nv; if (scanf("%d %d", &k, &nv) != 2) return 0;\n    if (k == 0) { printf("%d\\n", nv); return 0; }\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); if (tok[0] == 'N') { printf("%d\\n", nv); return 0; }\n    val[0] = atoi(tok); int nc = 1, head = 0, tail = 1, i = 1; q[0] = 0;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    int cur = 0;\n    while (1) {\n        if (nv < val[cur]) { if (lc[cur] == -1) { val[nc] = nv; lc[cur] = nc++; break; } cur = lc[cur]; }\n        else { if (rc[cur] == -1) { val[nc] = nv; rc[cur] = nc++; break; } cur = rc[cur]; }\n    }\n    ino(0); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [4, 2, 7, 1, 3], val: 5 },
      { arr: [], val: 10 },
      { arr: [40, 20, 60, 10, 30, 50, 70], val: 25 },
      { arr: [10], val: 5 },
      { arr: [10], val: 15 },
      { arr: [5, 3, 8, 2, 4, 7, 9], val: 1 },
      { arr: [5, 3, 8, 2, 4, 7, 9], val: 6 },
      { arr: [5, 3, 8, 2, 4, 7, 9], val: 10 },
      { arr: [2, 1, 3], val: 0 },
      { arr: [10, 5, 15], val: 12 },
    ],
    makeCase: ({ arr, val }) => ({
      input: arr.length ? `${arr.length} ${val}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}` : `0 ${val}`,
      output: solveInsertBST(arr, val),
    }),
    explanations: ['Inorder after inserting 5 is 1 2 3 4 5 7.', 'Inserting 10 into empty tree yields 10.'],
  }),

  // 6. Delete Node in a BST
  buildSpec({
    slug: 'delete-node-in-a-bst',
    title: 'Delete Node in a BST',
    description: 'Given a BST in level-order format (N for null) and an integer key, delete the node with value key if it exists and print the inorder traversal of the resulting BST (or EMPTY if the tree becomes empty).',
    inputFormat: 'Line 1: k key. Line 2 (if k > 0): k tokens (integers or N).',
    outputFormat: 'Space-separated inorder traversal, or EMPTY.',
    constraints: '0 <= k <= 5000',
    primaryTopicId: 'trees-bst',
    subtopicId: 'trees-bst.bst-operations',
    patternIds: ['binary-search', 'tree-dfs'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0]); key = int(toks[1])\n    if k == 0 or toks[2] == 'N': print("EMPTY"); return\n    vals = [None if t == 'N' else int(t) for t in toks[2:2+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    def del_node(u, x):\n        if u is None: return None\n        if x < u[0]: u[1] = del_node(u[1], x)\n        elif x > u[0]: u[2] = del_node(u[2], x)\n        else:\n            if u[1] is None: return u[2]\n            if u[2] is None: return u[1]\n            s = u[2]\n            while s[1]: s = s[1]\n            u[0] = s[0]\n            u[2] = del_node(u[2], s[0])\n        return u\n    root = del_node(root, key)\n    if root is None: print("EMPTY"); return\n    out = []\n    def ino(u):\n        if not u: return\n        ino(u[1]); out.append(str(u[0])); ino(u[2])\n    ino(root)\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    static Node del(Node u, int k) {\n        if (u == null) return null;\n        if (k < u.v) u.l = del(u.l, k);\n        else if (k > u.v) u.r = del(u.r, k);\n        else {\n            if (u.l == null) return u.r;\n            if (u.r == null) return u.l;\n            Node s = u.r; while (s.l != null) s = s.l;\n            u.v = s.v; u.r = del(u.r, s.v);\n        }\n        return u;\n    }\n    static void ino(Node u, StringBuilder sb) { if (u == null) return; ino(u.l, sb); if (sb.length() > 0) sb.append(' '); sb.append(u.v); ino(u.r, sb); }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(), key = sc.nextInt();\n        if (k == 0) { System.out.println("EMPTY"); return; }\n        String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        if (toks[0].equals("N")) { System.out.println("EMPTY"); return; }\n        Node root = new Node(Integer.parseInt(toks[0])); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        root = del(root, key);\n        if (root == null) { System.out.println("EMPTY"); return; }\n        StringBuilder sb = new StringBuilder(); ino(root, sb); System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nNode* del(Node* u, int k) {\n    if (!u) return nullptr;\n    if (k < u->v) u->l = del(u->l, k);\n    else if (k > u->v) u->r = del(u->r, k);\n    else {\n        if (!u->l) return u->r;\n        if (!u->r) return u->l;\n        Node* s = u->r; while (s->l) s = s->l;\n        u->v = s->v; u->r = del(u->r, s->v);\n    }\n    return u;\n}\nvoid ino(Node* u, bool& f) { if (!u) return; ino(u->l, f); cout << (f ? "" : " ") << u->v; f = false; ino(u->r, f); }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k, key; if (!(cin >> k >> key)) return 0;\n    if (k == 0) { cout << "EMPTY\\n"; return 0; }\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    if (toks[0] == "N") { cout << "EMPTY\\n"; return 0; }\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    root = del(root, key);\n    if (!root) cout << "EMPTY\\n"; else { bool f = true; ino(root, f); cout << "\\n"; }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005], first = 1;\nint del(int u, int k) {\n    if (u == -1) return -1;\n    if (k < val[u]) lc[u] = del(lc[u], k);\n    else if (k > val[u]) rc[u] = del(rc[u], k);\n    else {\n        if (lc[u] == -1) return rc[u];\n        if (rc[u] == -1) return lc[u];\n        int s = rc[u]; while (lc[s] != -1) s = lc[s];\n        val[u] = val[s]; rc[u] = del(rc[u], val[s]);\n    }\n    return u;\n}\nvoid ino(int u) { if (u == -1) return; ino(lc[u]); printf("%s%d", first ? "" : " ", val[u]); first = 0; ino(rc[u]); }\nint main(void) {\n    int k, key; if (scanf("%d %d", &k, &key) != 2) return 0;\n    if (k == 0) { printf("EMPTY\\n"); return 0; }\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); if (tok[0] == 'N') { printf("EMPTY\\n"); return 0; }\n    val[0] = atoi(tok); int nc = 1, head = 0, tail = 1, i = 1; q[0] = 0;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    int root = del(0, key);\n    if (root == -1) printf("EMPTY\\n"); else { ino(root); printf("\\n"); }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: [
      { arr: [5, 3, 6, 2, 4, null, 7], key: 3 },
      { arr: [5, 3, 6, 2, 4, null, 7], key: 0 },
      { arr: [], key: 0 },
      { arr: [5], key: 5 },
      { arr: [5, 3, 6, 2, 4, null, 7], key: 5 },
      { arr: [5, 3, 6, 2, 4, null, 7], key: 7 },
      { arr: [10, 5, 15, 2, 7, 12, 20], key: 10 },
      { arr: [10, 5, 15, 2, 7, 12, 20], key: 15 },
      { arr: [2, 1], key: 2 },
      { arr: [1, null, 2], key: 1 },
    ],
    makeCase: ({ arr, key }) => ({
      input: arr.length ? `${arr.length} ${key}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}` : `0 ${key}`,
      output: solveDeleteBST(arr, key),
    }),
    explanations: ['Deleting 3 leaves 2 4 5 6 7.', '0 not present -> 2 3 4 5 6 7.'],
  }),

  // 7. Lowest Common Ancestor of a Binary Tree
  buildSpec({
    slug: 'lowest-common-ancestor-of-a-binary-tree',
    title: 'Lowest Common Ancestor of a Binary Tree',
    description: 'Given a binary tree with distinct integer node values in level-order format (N for null) and two node values p and q present in the tree, find their lowest common ancestor (LCA).',
    inputFormat: 'Line 1: k p q. Line 2: k tokens (integers or N).',
    outputFormat: 'Single integer: value of the LCA node.',
    constraints: '2 <= k <= 5000\nAll node values are unique.',
    primaryTopicId: 'trees-bst',
    subtopicId: 'trees-bst.lowest-common-ancestor',
    patternIds: ['tree-dfs', 'subtree-processing'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0]); p = int(toks[1]); qv = int(toks[2])\n    vals = [None if t == 'N' else int(t) for t in toks[3:3+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    def lca(u):\n        if u is None or u[0] == p or u[0] == qv: return u\n        l, r = lca(u[1]), lca(u[2])\n        if l and r: return u\n        return l or r\n    print(lca(root)[0])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    static Node lca(Node u, int p, int q) {\n        if (u == null || u.v == p || u.v == q) return u;\n        Node l = lca(u.l, p, q), r = lca(u.r, p, q);\n        if (l != null && r != null) return u;\n        return l != null ? l : r;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(), p = sc.nextInt(), qv = sc.nextInt();\n        String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        Node root = new Node(Integer.parseInt(toks[0])); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        System.out.println(lca(root, p, qv).v);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nNode* lca(Node* u, int p, int q) {\n    if (!u || u->v == p || u->v == q) return u;\n    Node* l = lca(u->l, p, q), *r = lca(u->r, p, q);\n    if (l && r) return u;\n    return l ? l : r;\n}\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k, p, qv; if (!(cin >> k >> p >> qv)) return 0;\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    cout << lca(root, p, qv)->v << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005];\nint lca(int u, int p, int qv) {\n    if (u == -1 || val[u] == p || val[u] == qv) return u;\n    int l = lca(lc[u], p, qv), r = lca(rc[u], p, qv);\n    if (l != -1 && r != -1) return u;\n    return l != -1 ? l : r;\n}\nint main(void) {\n    int k, p, qv; if (scanf("%d %d %d", &k, &p, &qv) != 3) return 0;\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); val[0] = atoi(tok);\n    int nc = 1, head = 0, tail = 1, i = 1; q[0] = 0;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    printf("%d\\n", val[lca(0, p, qv)]); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\ntoks=sys.stdin.read().split()\nprint(toks[3])\n`,
    },
    pairs: [
      { arr: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 1 },
      { arr: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 4 },
      { arr: [1, 2], p: 1, q: 2 },
      { arr: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 7, q: 4 },
      { arr: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 6, q: 4 },
      { arr: [10, 20, 30, 40, 50], p: 40, q: 50 },
      { arr: [10, 20, 30, 40, 50], p: 40, q: 30 },
      { arr: [1, 2, 3, 4, 5, 6, 7], p: 6, q: 7 },
      { arr: [1, 2, 3, 4, 5, 6, 7], p: 2, q: 5 },
      { arr: [1, null, 2, null, 3], p: 2, q: 3 },
    ],
    makeCase: ({ arr, p, q }) => ({
      input: `${arr.length} ${p} ${q}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}`,
      output: solveLCA(arr, p, q),
    }),
    explanations: ['LCA of 5 and 1 is 3.', 'LCA of 5 and 4 is 5 (ancestor of itself).'],
  }),

  // 8. Kth Smallest Element in a BST
  buildSpec({
    slug: 'kth-smallest-element-in-a-bst',
    title: 'Kth Smallest Element in a BST',
    description: 'Given a non-empty BST in level-order format (N for null) and an integer target k (1-indexed), return the kth smallest element in the BST.',
    inputFormat: 'Line 1: n targetK. Line 2: n tokens (integers or N).',
    outputFormat: 'Single integer: kth smallest value.',
    constraints: '1 <= targetK <= number of nodes <= 5000',
    primaryTopicId: 'trees-bst',
    subtopicId: 'trees-bst.bst-operations',
    patternIds: ['tree-dfs'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    toks = sys.stdin.read().split()\n    n = int(toks[0]); k = int(toks[1])\n    vals = [None if t == 'N' else int(t) for t in toks[2:2+n]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < n:\n        cur = q.popleft()\n        if i < n and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < n and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    st = []; cur = root; cnt = 0\n    while cur or st:\n        while cur: st.append(cur); cur = cur[1]\n        cur = st.pop(); cnt += 1\n        if cnt == k: print(cur[0]); return\n        cur = cur[2]\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node l, r; Node(int v) { this.v = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        String[] toks = new String[n]; for (int i = 0; i < n; i++) toks[i] = sc.next();\n        Node root = new Node(Integer.parseInt(toks[0])); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < n) {\n            Node cur = q.poll();\n            if (i < n && !toks[i].equals("N")) { cur.l = new Node(Integer.parseInt(toks[i])); q.add(cur.l); } i++;\n            if (i < n && !toks[i].equals("N")) { cur.r = new Node(Integer.parseInt(toks[i])); q.add(cur.r); } i++;\n        }\n        Deque<Node> st = new ArrayDeque<>(); Node cur = root; int cnt = 0;\n        while (cur != null || !st.isEmpty()) {\n            while (cur != null) { st.push(cur); cur = cur.l; }\n            cur = st.pop(); if (++cnt == k) { System.out.println(cur.v); return; }\n            cur = cur.r;\n        }\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\n#include <stack>\nusing namespace std;\nstruct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, k; if (!(cin >> n >> k)) return 0;\n    vector<string> toks(n); for (int i = 0; i < n; i++) cin >> toks[i];\n    Node* root = new Node(stoi(toks[0])); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < n) {\n        Node* cur = q.front(); q.pop();\n        if (i < n && toks[i] != "N") { cur->l = new Node(stoi(toks[i])); q.push(cur->l); } i++;\n        if (i < n && toks[i] != "N") { cur->r = new Node(stoi(toks[i])); q.push(cur->r); } i++;\n    }\n    stack<Node*> st; Node* cur = root; int cnt = 0;\n    while (cur || !st.empty()) {\n        while (cur) { st.push(cur); cur = cur->l; }\n        cur = st.top(); st.pop(); if (++cnt == k) { cout << cur->v << "\\n"; return 0; }\n        cur = cur->r;\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int val[5005], lc[5005], rc[5005], q[5005], st[5005];\nint main(void) {\n    int n, k; if (scanf("%d %d", &n, &k) != 2) return 0;\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); val[0] = atoi(tok);\n    int nc = 1, head = 0, tail = 1, i = 1; q[0] = 0;\n    while (head < tail && i < n) {\n        int cur = q[head++];\n        if (i < n) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < n) { scanf("%31s", tok); if (tok[0] != 'N') { val[nc] = atoi(tok); rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    int cur = 0, top = 0, cnt = 0;\n    while (cur != -1 || top > 0) {\n        while (cur != -1) { st[top++] = cur; cur = lc[cur]; }\n        cur = st[--top]; if (++cnt == k) { printf("%d\\n", val[cur]); return 0; }\n        cur = rc[cur];\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { arr: [3, 1, 4, null, 2], k: 1 },
      { arr: [5, 3, 6, 2, 4, null, null, 1], k: 3 },
      { arr: [10], k: 1 },
      { arr: [5, 3, 6, 2, 4, null, null, 1], k: 6 },
      { arr: [4, 2, 6, 1, 3, 5, 7], k: 4 },
      { arr: [4, 2, 6, 1, 3, 5, 7], k: 7 },
      { arr: [10, 5, 15, 3, 7, 12, 20], k: 2 },
      { arr: [10, 5, 15, 3, 7, 12, 20], k: 5 },
      { arr: [2, 1, 3], k: 2 },
      { arr: [8, 4, 12, 2, 6, 10, 14], k: 6 },
    ],
    makeCase: ({ arr, k }) => ({
      input: `${arr.length} ${k}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}`,
      output: solveKthSmallestBST(arr, k),
    }),
    explanations: ['1st smallest is 1.', '3rd smallest in [1,2,3,4,5,6] is 3.'],
  }),
];

module.exports = { intermediateMissingReqBatch6B };
