// Intermediate Missing Requirements Batch 6C (8 four-language DSA problems)
// Covers Heaps & Priority Queue + Backtracking.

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
  difficultyScore = 6, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  sourceType = 'master_generated',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Use a heap/priority queue or backtracking with visited state restoration.', 'Check boundary and empty-input cases.'],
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
    originReference: `batches/intermediateMissingReqBatch6C.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateMissingReqBatch6C.v1.js#${slug}`,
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
const solveMinHeap = (ops) => {
  const a = [];
  const out = [];
  for (const [op, v] of ops) {
    if (op === 'PUSH') a.push(v);
    else if (op === 'POP') {
      if (!a.length) out.push('-1');
      else { a.sort((x, y) => x - y); out.push(String(a.shift())); }
    } else {
      if (!a.length) out.push('-1');
      else out.push(String(Math.min(...a)));
    }
  }
  return out.join('\n');
};

const solveMaxHeap = (ops) => {
  const a = [];
  const out = [];
  for (const [op, v] of ops) {
    if (op === 'PUSH') a.push(v);
    else if (op === 'POP') {
      if (!a.length) out.push('-1');
      else { a.sort((x, y) => y - x); out.push(String(a.shift())); }
    } else {
      if (!a.length) out.push('-1');
      else out.push(String(Math.max(...a)));
    }
  }
  return out.join('\n');
};

const solveKthSmallest = (arr, k) => {
  const s = [...arr].sort((a, b) => a - b);
  return String(s[k - 1]);
};

const solveKClosest = (arr, k, x) => {
  let l = 0, r = arr.length - k;
  while (l < r) {
    const m = (l + r) >> 1;
    if (x - arr[m] > arr[m + k] - x) l = m + 1;
    else r = m;
  }
  return arr.slice(l, l + k).join(' ');
};

const solveMergeKSortedArrays = (arrays) => {
  const merged = arrays.flat().sort((a, b) => a - b);
  return merged.length ? merged.join(' ') : 'EMPTY';
};

const solveTaskScheduler = (tasks, n) => {
  const freq = Array(26).fill(0);
  for (const ch of tasks) freq[ch.charCodeAt(0) - 65]++;
  const maxF = Math.max(...freq);
  const cntMax = freq.filter((f) => f === maxF).length;
  return String(Math.max(tasks.length, (maxF - 1) * (n + 1) + cntMax));
};

const solveLetterCombinations = (digits) => {
  if (!digits) return 'EMPTY';
  const mp = { '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz' };
  let res = [''];
  for (const d of digits) {
    const next = [];
    for (const p of res) for (const c of mp[d]) next.push(p + c);
    res = next;
  }
  return res.join(' ');
};

const solveWordSearch = (board, word) => {
  const m = board.length, n = board[0].length;
  const vis = Array.from({ length: m }, () => Array(n).fill(false));
  const dfs = (r, c, idx) => {
    if (board[r][c] !== word[idx]) return false;
    if (idx === word.length - 1) return true;
    vis[r][c] = true;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && !vis[nr][nc]) {
        if (dfs(nr, nc, idx + 1)) { vis[r][c] = false; return true; }
      }
    }
    vis[r][c] = false;
    return false;
  };
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (dfs(i, j, 0)) return '1';
    }
  }
  return '0';
};

// ─── 8 Specifications ────────────────────────────────────────────────────────
const intermediateMissingReqBatch6C = [
  // 1. Implement Min Heap
  buildSpec({
    slug: 'int-heap-implement-min',
    title: 'Implement Min Heap',
    description: 'Implement a Min Heap supporting q operations: PUSH x, POP (remove and print minimum element, or -1 if empty), PEEK (print minimum element without removing, or -1 if empty).',
    inputFormat: 'Line 1: q. Next q lines: operation.',
    outputFormat: 'One line per POP or PEEK.',
    constraints: '1 <= q <= 10^4\n-10^9 <= x <= 10^9',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.min-heap',
    patternIds: ['top-k'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    q = int(lines[0].strip())\n    h = []; out = []\n    for i in range(1, q + 1):\n        p = lines[i].split()\n        if p[0] == 'PUSH': heapq.heappush(h, int(p[1]))\n        elif p[0] == 'POP': out.append(str(heapq.heappop(h) if h else -1))\n        else: out.append(str(h[0] if h else -1))\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int q = sc.nextInt();\n        PriorityQueue<Integer> pq = new PriorityQueue<>();\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            String op = sc.next();\n            if (op.equals("PUSH")) pq.add(sc.nextInt());\n            else if (op.equals("POP")) sb.append(pq.isEmpty() ? -1 : pq.poll()).append('\\n');\n            else sb.append(pq.isEmpty() ? -1 : pq.peek()).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <queue>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int q; if (!(cin >> q)) return 0;\n    priority_queue<int, vector<int>, greater<>> pq;\n    while (q--) {\n        string op; cin >> op;\n        if (op == "PUSH") { int x; cin >> x; pq.push(x); }\n        else if (op == "POP") { if (pq.empty()) cout << -1 << "\\n"; else { cout << pq.top() << "\\n"; pq.pop(); } }\n        else cout << (pq.empty() ? -1 : pq.top()) << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic int h[10005], hs = 0;\nvoid push(int x) { int i = hs++; h[i] = x; while (i > 0) { int p = (i - 1) >> 1; if (h[p] <= h[i]) break; int t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }\nint pop(void) { int r = h[0]; h[0] = h[--hs]; int i = 0; while (1) { int l = 2*i+1, rch = 2*i+2, m = i; if (l < hs && h[l] < h[m]) m = l; if (rch < hs && h[rch] < h[m]) m = rch; if (m == i) break; int t = h[i]; h[i] = h[m]; h[m] = t; i = m; } return r; }\nint main(void) {\n    int q; if (scanf("%d", &q) != 1) return 0;\n    char op[16];\n    while (q--) {\n        scanf("%15s", op);\n        if (strcmp(op, "PUSH") == 0) { int x; scanf("%d", &x); push(x); }\n        else if (strcmp(op, "POP") == 0) printf("%d\\n", hs ? pop() : -1);\n        else printf("%d\\n", hs ? h[0] : -1);\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(-1)\n`,
    },
    pairs: [
      [['PUSH', 5], ['PUSH', 2], ['PUSH', 8], ['PEEK'], ['POP'], ['PEEK']],
      [['POP'], ['PEEK'], ['PUSH', 10], ['POP'], ['POP']],
      [['PUSH', -3], ['PUSH', -10], ['PUSH', 0], ['POP'], ['POP'], ['PEEK']],
      [['PUSH', 4], ['PUSH', 4], ['POP'], ['PEEK']],
      [['PUSH', 100], ['PUSH', 50], ['PUSH', 75], ['POP'], ['PUSH', 25], ['PEEK']],
      [['PUSH', 1], ['POP'], ['PUSH', 2], ['POP']],
      [['PUSH', 9], ['PUSH', 3], ['PUSH', 6], ['PUSH', 1], ['POP'], ['POP'], ['POP'], ['POP']],
      [['PEEK'], ['PUSH', 0], ['PEEK']],
      [['PUSH', 10], ['PUSH', 20], ['POP'], ['PEEK']],
      [['PUSH', -1000000000], ['PUSH', 1000000000], ['PEEK']],
    ],
    makeCase: (ops) => ({ input: `${ops.length}\n${ops.map((o) => o.join(' ')).join('\n')}`, output: solveMinHeap(ops) }),
    explanations: ['Min is 2, then after POP min becomes 5.', 'Empty heap returns -1.'],
  }),

  // 2. Implement Max Heap
  buildSpec({
    slug: 'int-heap-implement-max',
    title: 'Implement Max Heap',
    description: 'Implement a Max Heap supporting q operations: PUSH x, POP (remove and print maximum element, or -1 if empty), PEEK (print maximum element without removing, or -1 if empty).',
    inputFormat: 'Line 1: q. Next q lines: operation.',
    outputFormat: 'One line per POP or PEEK.',
    constraints: '1 <= q <= 10^4\n-10^9 <= x <= 10^9',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.max-heap',
    patternIds: ['top-k'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    q = int(lines[0].strip())\n    h = []; out = []\n    for i in range(1, q + 1):\n        p = lines[i].split()\n        if p[0] == 'PUSH': heapq.heappush(h, -int(p[1]))\n        elif p[0] == 'POP': out.append(str(-heapq.heappop(h) if h else -1))\n        else: out.append(str(-h[0] if h else -1))\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int q = sc.nextInt();\n        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            String op = sc.next();\n            if (op.equals("PUSH")) pq.add(sc.nextInt());\n            else if (op.equals("POP")) sb.append(pq.isEmpty() ? -1 : pq.poll()).append('\\n');\n            else sb.append(pq.isEmpty() ? -1 : pq.peek()).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <queue>\n#include <string>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int q; if (!(cin >> q)) return 0;\n    priority_queue<int> pq;\n    while (q--) {\n        string op; cin >> op;\n        if (op == "PUSH") { int x; cin >> x; pq.push(x); }\n        else if (op == "POP") { if (pq.empty()) cout << -1 << "\\n"; else { cout << pq.top() << "\\n"; pq.pop(); } }\n        else cout << (pq.empty() ? -1 : pq.top()) << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic int h[10005], hs = 0;\nvoid push(int x) { int i = hs++; h[i] = x; while (i > 0) { int p = (i - 1) >> 1; if (h[p] >= h[i]) break; int t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }\nint pop(void) { int r = h[0]; h[0] = h[--hs]; int i = 0; while (1) { int l = 2*i+1, rch = 2*i+2, m = i; if (l < hs && h[l] > h[m]) m = l; if (rch < hs && h[rch] > h[m]) m = rch; if (m == i) break; int t = h[i]; h[i] = h[m]; h[m] = t; i = m; } return r; }\nint main(void) {\n    int q; if (scanf("%d", &q) != 1) return 0;\n    char op[16];\n    while (q--) {\n        scanf("%15s", op);\n        if (strcmp(op, "PUSH") == 0) { int x; scanf("%d", &x); push(x); }\n        else if (strcmp(op, "POP") == 0) printf("%d\\n", hs ? pop() : -1);\n        else printf("%d\\n", hs ? h[0] : -1);\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(-1)\n`,
    },
    pairs: [
      [['PUSH', 5], ['PUSH', 2], ['PUSH', 8], ['PEEK'], ['POP'], ['PEEK']],
      [['POP'], ['PEEK'], ['PUSH', 10], ['POP'], ['POP']],
      [['PUSH', -3], ['PUSH', -10], ['PUSH', 0], ['POP'], ['POP'], ['PEEK']],
      [['PUSH', 4], ['PUSH', 4], ['POP'], ['PEEK']],
      [['PUSH', 100], ['PUSH', 50], ['PUSH', 75], ['POP'], ['PUSH', 250], ['PEEK']],
      [['PUSH', 1], ['POP'], ['PUSH', 2], ['POP']],
      [['PUSH', 9], ['PUSH', 3], ['PUSH', 6], ['PUSH', 1], ['POP'], ['POP'], ['POP'], ['POP']],
      [['PEEK'], ['PUSH', 0], ['PEEK']],
      [['PUSH', 10], ['PUSH', 20], ['POP'], ['PEEK']],
      [['PUSH', -1000000000], ['PUSH', 1000000000], ['PEEK']],
    ],
    makeCase: (ops) => ({ input: `${ops.length}\n${ops.map((o) => o.join(' ')).join('\n')}`, output: solveMaxHeap(ops) }),
    explanations: ['Max is 8, then after POP max becomes 5.', 'Empty heap returns -1.'],
  }),

  // 3. Kth Smallest Element (Heap)
  buildSpec({
    slug: 'int-heap-kth-smallest',
    title: 'Kth Smallest Element in Array',
    description: 'Given an integer array nums of length n and an integer k, return the kth smallest element in the array (1-indexed) using a heap of size k.',
    inputFormat: 'Line 1: n k. Line 2: n space-separated integers.',
    outputFormat: 'Single integer: kth smallest element.',
    constraints: '1 <= k <= n <= 10^5\n-10^9 <= nums[i] <= 10^9',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.kth-order',
    patternIds: ['top-k'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, k = d[0], d[1]\n    h = []\n    for x in d[2:2+n]:\n        heapq.heappush(h, -x)\n        if len(h) > k: heapq.heappop(h)\n    print(-h[0])\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());\n        for (int i = 0; i < n; i++) { pq.add(sc.nextInt()); if (pq.size() > k) pq.poll(); }\n        System.out.println(pq.peek());\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <queue>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, k; if (!(cin >> n >> k)) return 0;\n    priority_queue<int> pq;\n    for (int i = 0; i < n; i++) { int x; cin >> x; pq.push(x); if ((int)pq.size() > k) pq.pop(); }\n    cout << pq.top() << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }\nint main(void) {\n    int n, k; if (scanf("%d %d", &n, &k) != 2) return 0;\n    static int a[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    qsort(a, n, sizeof(int), cmp);\n    printf("%d\\n", a[k - 1]);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Returns kth largest instead of kth smallest
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[2:2+d[0]], reverse=True)\nprint(a[d[1]-1])\n`,
    },
    pairs: [
      { arr: [7, 10, 4, 3, 20, 15], k: 3 },
      { arr: [7, 10, 4, 3, 20, 15], k: 4 },
      { arr: [1], k: 1 },
      { arr: [3, 2, 1, 5, 6, 4], k: 2 },
      { arr: [3, 2, 3, 1, 2, 4, 5, 5, 6], k: 4 },
      { arr: [-5, -1, -10, 0, 5], k: 2 },
      { arr: [10, 10, 10], k: 2 },
      { arr: [9, 8, 7, 6, 5, 4, 3, 2, 1], k: 1 },
      { arr: [9, 8, 7, 6, 5, 4, 3, 2, 1], k: 9 },
      { arr: [100, -100, 0], k: 2 },
    ],
    makeCase: ({ arr, k }) => ({ input: `${arr.length} ${k}\n${arr.join(' ')}`, output: solveKthSmallest(arr, k) }),
    explanations: ['Sorted: 3 4 7 10 15 20 -> 3rd smallest is 7.', '4th smallest is 10.'],
  }),

  // 4. Find K Closest Elements
  buildSpec({
    slug: 'find-k-closest-elements',
    title: 'Find K Closest Elements',
    description: 'Given a sorted integer array arr, two integers k and x, return the k closest integers to x in the array. The result should also be sorted in ascending order. An integer a is closer to x than b if |a - x| < |b - x|, or |a - x| == |b - x| and a < b.',
    inputFormat: 'Line 1: n k x. Line 2: n sorted integers.',
    outputFormat: 'k space-separated integers in ascending order.',
    constraints: '1 <= k <= n <= 10^4\n-10^4 <= arr[i], x <= 10^4',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.top-k',
    patternIds: ['binary-search', 'top-k'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, k, x = d[0], d[1], d[2]\n    a = d[3:3+n]\n    l, r = 0, n - k\n    while l < r:\n        m = (l + r) >> 1\n        if x - a[m] > a[m + k] - x: l = m + 1\n        else: r = m\n    print(' '.join(map(str, a[l:l+k])))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt(), x = sc.nextInt();\n        int[] a = new int[n]; for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int l = 0, r = n - k;\n        while (l < r) { int m = (l + r) >> 1; if (x - a[m] > a[m + k] - x) l = m + 1; else r = m; }\n        StringBuilder sb = new StringBuilder();\n        for (int i = l; i < l + k; i++) { if (i > l) sb.append(' '); sb.append(a[i]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, k, x; if (!(cin >> n >> k >> x)) return 0;\n    vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n    int l = 0, r = n - k;\n    while (l < r) { int m = (l + r) >> 1; if (x - a[m] > a[m + k] - x) l = m + 1; else r = m; }\n    for (int i = l; i < l + k; i++) cout << (i > l ? " " : "") << a[i];\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n, k, x; if (scanf("%d %d %d", &n, &k, &x) != 3) return 0;\n    static int a[10005]; for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    int l = 0, r = n - k;\n    while (l < r) { int m = (l + r) >> 1; if (x - a[m] > a[m + k] - x) l = m + 1; else r = m; }\n    for (int i = l; i < l + k; i++) printf("%s%d", i > l ? " " : "", a[i]);\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Tie-breaks toward larger element instead of smaller
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k,x=d[0],d[1],d[2];a=d[3:3+n]\nprint(' '.join(map(str,sorted(sorted(a,key=lambda v:(abs(v-x),-v))[:k]))))\n`,
    },
    pairs: [
      { arr: [1, 2, 3, 4, 5], k: 4, x: 3 },
      { arr: [1, 2, 3, 4, 5], k: 4, x: -1 },
      { arr: [1, 2, 3, 4, 5], k: 2, x: 10 },
      { arr: [1, 1, 1, 10, 10, 10], k: 1, x: 9 },
      { arr: [1, 3, 5, 7], k: 2, x: 4 },
      { arr: [-5, -2, 0, 3, 8], k: 3, x: 1 },
      { arr: [10], k: 1, x: 5 },
      { arr: [2, 4, 6, 8, 10], k: 3, x: 5 },
      { arr: [1, 2, 3, 4, 5, 6], k: 3, x: 4 },
      { arr: [0, 0, 1, 2, 3, 3, 4, 7, 7, 8], k: 3, x: 5 },
    ],
    makeCase: ({ arr, k, x }) => ({ input: `${arr.length} ${k} ${x}\n${arr.join(' ')}`, output: solveKClosest(arr, k, x) }),
    explanations: ['4 closest elements to 3 are 1 2 3 4.', '4 closest elements to -1 are 1 2 3 4.'],
  }),

  // 5. Merge K Sorted Arrays
  buildSpec({
    slug: 'int-heap-merge-k-sorted-arrays',
    title: 'Merge K Sorted Arrays',
    description: 'Given k sorted arrays of integers, merge them into a single sorted array using a min-heap (or EMPTY if total elements = 0).',
    inputFormat: 'Line 1: k. Next k lines: m followed by m sorted integers.',
    outputFormat: 'Single line of space-separated sorted integers, or EMPTY.',
    constraints: '1 <= k <= 100\n0 <= total elements <= 10^4',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.k-way-merge',
    patternIds: ['k-way-merge', 'merging'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys, heapq\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    k = d[0]; idx = 1; arrs = []; pq = []\n    for i in range(k):\n        m = d[idx]; idx += 1\n        arr = d[idx:idx+m]; idx += m\n        arrs.append(arr)\n        if m > 0: heapq.heappush(pq, (arr[0], i, 0))\n    out = []\n    while pq:\n        v, ai, ei = heapq.heappop(pq)\n        out.append(str(v))\n        if ei + 1 < len(arrs[ai]): heapq.heappush(pq, (arrs[ai][ei + 1], ai, ei + 1))\n    print(' '.join(out) if out else "EMPTY")\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        int[][] arrs = new int[k][];\n        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));\n        for (int i = 0; i < k; i++) {\n            int m = sc.nextInt(); arrs[i] = new int[m];\n            for (int j = 0; j < m; j++) arrs[i][j] = sc.nextInt();\n            if (m > 0) pq.add(new int[]{arrs[i][0], i, 0});\n        }\n        if (pq.isEmpty()) { System.out.println("EMPTY"); return; }\n        StringBuilder sb = new StringBuilder();\n        while (!pq.isEmpty()) {\n            int[] cur = pq.poll();\n            if (sb.length() > 0) sb.append(' ');\n            sb.append(cur[0]);\n            if (cur[2] + 1 < arrs[cur[1]].length) pq.add(new int[]{arrs[cur[1]][cur[2] + 1], cur[1], cur[2] + 1});\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <tuple>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0;\n    vector<vector<int>> arrs(k);\n    priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;\n    for (int i = 0; i < k; i++) {\n        int m; cin >> m; arrs[i].resize(m);\n        for (int j = 0; j < m; j++) cin >> arrs[i][j];\n        if (m > 0) pq.push({arrs[i][0], i, 0});\n    }\n    if (pq.empty()) { cout << "EMPTY\\n"; return 0; }\n    bool first = true;\n    while (!pq.empty()) {\n        auto [v, ai, ei] = pq.top(); pq.pop();\n        cout << (first ? "" : " ") << v; first = false;\n        if (ei + 1 < (int)arrs[ai].size()) pq.push({arrs[ai][ei + 1], ai, ei + 1});\n    }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0;\n    static int all[10005]; int tot = 0;\n    for (int i = 0; i < k; i++) { int m; scanf("%d", &m); for (int j = 0; j < m; j++) scanf("%d", &all[tot++]); }\n    if (tot == 0) { printf("EMPTY\\n"); return 0; }\n    qsort(all, tot, sizeof(int), cmp);\n    for (int i = 0; i < tot; i++) printf("%s%d", i ? " " : "", all[i]);\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: [
      [[1, 4, 5], [1, 3, 4], [2, 6]],
      [[], [], []],
      [[1, 2, 3]],
      [[-5, 0, 5], [-10, 10], [-2, 2]],
      [[1], [0], [2], [-1]],
      [[1, 5, 9], [], [2, 6, 10]],
      [[10, 20], [5, 15], [1, 25]],
      [[3, 3, 3], [3, 3]],
      [[1, 2], [3, 4], [5, 6]],
      [[100], [-100], [0]],
    ],
    makeCase: (arrays) => ({
      input: `${arrays.length}\n${arrays.map((a) => (a.length ? `${a.length} ${a.join(' ')}` : '0')).join('\n')}`,
      output: solveMergeKSortedArrays(arrays),
    }),
    explanations: ['Merged sorted output is 1 1 2 3 4 4 5 6.', 'All arrays empty -> EMPTY.'],
  }),

  // 6. Task Scheduler
  buildSpec({
    slug: 'task-scheduler',
    title: 'Task Scheduler with Cooldown',
    description: 'Given m CPU tasks represented by uppercase letters A-Z and a non-negative cooldown interval n between two identical tasks, return the minimum number of intervals needed to finish all tasks.',
    inputFormat: 'Line 1: m n. Line 2: string of m uppercase letters.',
    outputFormat: 'Single integer: minimum intervals.',
    constraints: '1 <= m <= 10^4\n0 <= n <= 100',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.scheduling',
    patternIds: ['scheduling', 'frequency-map'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import Counter\n\ndef main():\n    toks = sys.stdin.read().split()\n    m, n = int(toks[0]), int(toks[1])\n    cnt = Counter(toks[2])\n    max_f = max(cnt.values())\n    num_max = sum(1 for v in cnt.values() if v == max_f)\n    print(max(m, (max_f - 1) * (n + 1) + num_max))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt(), n = sc.nextInt();\n        String s = sc.next();\n        int[] f = new int[26]; int maxF = 0;\n        for (char c : s.toCharArray()) maxF = Math.max(maxF, ++f[c - 'A']);\n        int cntMax = 0; for (int x : f) if (x == maxF) cntMax++;\n        System.out.println(Math.max(m, (maxF - 1) * (n + 1) + cntMax));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main() {\n    int m, n; string s; if (!(cin >> m >> n >> s)) return 0;\n    int f[26] = {0}, maxF = 0;\n    for (char c : s) maxF = max(maxF, ++f[c - 'A']);\n    int cntMax = 0; for (int x : f) if (x == maxF) cntMax++;\n    cout << max(m, (maxF - 1) * (n + 1) + cntMax) << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int m, n; static char s[10005]; if (scanf("%d %d %10004s", &m, &n, s) != 3) return 0;\n    int f[26] = {0}, maxF = 0;\n    for (int i = 0; s[i]; i++) { int v = ++f[s[i] - 'A']; if (v > maxF) maxF = v; }\n    int cntMax = 0; for (int i = 0; i < 26; i++) if (f[i] == maxF) cntMax++;\n    int ans = (maxF - 1) * (n + 1) + cntMax;\n    printf("%d\\n", ans > m ? ans : m);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Ignores cooldown and always prints m
      python: `import sys\nprint(sys.stdin.read().split()[0])\n`,
    },
    pairs: [
      { tasks: 'AAABBB', n: 2 },
      { tasks: 'AAABBB', n: 0 },
      { tasks: 'AAAAAABCDEFG', n: 2 },
      { tasks: 'A', n: 5 },
      { tasks: 'AABBCC', n: 1 },
      { tasks: 'AAABBBCCC', n: 2 },
      { tasks: 'ABCD', n: 3 },
      { tasks: 'AAA', n: 3 },
      { tasks: 'AAB', n: 2 },
      { tasks: 'AAABBC', n: 2 },
    ],
    makeCase: ({ tasks, n }) => ({ input: `${tasks.length} ${n}\n${tasks}`, output: solveTaskScheduler(tasks, n) }),
    explanations: ['A->B->idle->A->B->idle->A->B takes 8 intervals.', 'With cooldown 0, 6 tasks take 6 intervals.'],
  }),

  // 7. Letter Combinations of a Phone Number
  buildSpec({
    slug: 'letter-combinations-of-a-phone-number',
    title: 'Letter Combinations of a Phone Number',
    description: 'Given a string containing digits from 2-9 inclusive (or NONE for empty), return all possible letter combinations that the number could represent on a telephone keypad in lexicographical order, separated by spaces (or EMPTY if NONE).',
    inputFormat: 'Single token: digit string (digits 2-9) or NONE.',
    outputFormat: 'Space-separated combinations in lexicographical order, or EMPTY.',
    constraints: '0 <= |digits| <= 6',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.combinations',
    patternIds: ['combinations'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    s = sys.stdin.read().strip()\n    if s == 'NONE' or not s: print("EMPTY"); return\n    mp = {'2':'abc','3':'def','4':'ghi','5':'jkl','6':'mno','7':'pqrs','8':'tuv','9':'wxyz'}\n    res = ['']\n    for d in s:\n        res = [p + c for p in res for c in mp[d]]\n    print(' '.join(res))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static String[] mp = {"","","abc","def","ghi","jkl","mno","pqrs","tuv","wxyz"};\n    static void dfs(String s, int idx, StringBuilder cur, List<String> res) {\n        if (idx == s.length()) { res.add(cur.toString()); return; }\n        String letters = mp[s.charAt(idx) - '0'];\n        for (int i = 0; i < letters.length(); i++) { cur.append(letters.charAt(i)); dfs(s, idx + 1, cur, res); cur.deleteCharAt(cur.length() - 1); }\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        if (s.equals("NONE")) { System.out.println("EMPTY"); return; }\n        List<String> res = new ArrayList<>(); dfs(s, 0, new StringBuilder(), res);\n        System.out.println(String.join(" ", res));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nconst string mp[10] = {"","","abc","def","ghi","jkl","mno","pqrs","tuv","wxyz"};\nvoid dfs(const string& s, int idx, string& cur, vector<string>& res) {\n    if (idx == (int)s.size()) { res.push_back(cur); return; }\n    for (char c : mp[s[idx] - '0']) { cur.push_back(c); dfs(s, idx + 1, cur, res); cur.pop_back(); }\n}\nint main() {\n    string s; if (!(cin >> s)) return 0;\n    if (s == "NONE") { cout << "EMPTY\\n"; return 0; }\n    string cur; vector<string> res; dfs(s, 0, cur, res);\n    for (size_t i = 0; i < res.size(); i++) cout << (i ? " " : "") << res[i];\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic const char* mp[10] = {"","","abc","def","ghi","jkl","mno","pqrs","tuv","wxyz"};\nstatic char cur[16], s[16]; static int first = 1;\nvoid dfs(int idx) {\n    if (!s[idx]) { cur[idx] = '\\0'; printf("%s%s", first ? "" : " ", cur); first = 0; return; }\n    const char* l = mp[s[idx] - '0'];\n    for (int i = 0; l[i]; i++) { cur[idx] = l[i]; dfs(idx + 1); }\n}\nint main(void) {\n    if (scanf("%15s", s) != 1) return 0;\n    if (strcmp(s, "NONE") == 0) { printf("EMPTY\\n"); return 0; }\n    dfs(0); printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: ['23', '', '2', '7', '9', '29', '79', '234', '8', '56'],
    makeCase: (d) => ({ input: d || 'NONE', output: solveLetterCombinations(d) }),
    explanations: ['"23" produces 9 combinations: ad ae af bd be bf cd ce cf.', 'NONE produces EMPTY.'],
  }),

  // 8. Word Search
  buildSpec({
    slug: 'word-search',
    title: 'Word Search in 2D Grid',
    description: 'Given an m x n grid of characters and a string word, return 1 if word exists in the grid (constructed from sequentially 4-directionally adjacent cells without reusing any cell), else 0.',
    inputFormat: 'Line 1: m n. Next m lines: strings of length n. Last line: word.',
    outputFormat: '1 if word exists, else 0.',
    constraints: '1 <= m, n <= 6\n1 <= |word| <= 15',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.constraints',
    patternIds: ['constraint-search', 'graph-dfs'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    m, n = map(int, lines[0].split())\n    board = [list(lines[1 + i].strip()) for i in range(m)]\n    word = lines[1 + m].strip()\n    def dfs(r, c, idx):\n        if board[r][c] != word[idx]: return False\n        if idx == len(word) - 1: return True\n        ch = board[r][c]; board[r][c] = '#'\n        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < m and 0 <= nc < n and board[nr][nc] != '#':\n                if dfs(nr, nc, idx + 1): board[r][c] = ch; return True\n        board[r][c] = ch\n        return False\n    for i in range(m):\n        for j in range(n):\n            if dfs(i, j, 0): print(1); return\n    print(0)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int m, n; static char[][] b; static String w;\n    static boolean dfs(int r, int c, int idx) {\n        if (b[r][c] != w.charAt(idx)) return false;\n        if (idx == w.length() - 1) return true;\n        char ch = b[r][c]; b[r][c] = '#';\n        int[] dr = {1,-1,0,0}, dc = {0,0,1,-1};\n        for (int k = 0; k < 4; k++) {\n            int nr = r + dr[k], nc = c + dc[k];\n            if (nr >= 0 && nr < m && nc >= 0 && nc < n && b[nr][nc] != '#' && dfs(nr, nc, idx + 1)) { b[r][c] = ch; return true; }\n        }\n        b[r][c] = ch; return false;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        m = sc.nextInt(); n = sc.nextInt(); b = new char[m][];\n        for (int i = 0; i < m; i++) b[i] = sc.next().toCharArray();\n        w = sc.next();\n        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) if (dfs(i, j, 0)) { System.out.println(1); return; }\n        System.out.println(0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint m, n; vector<string> b; string w;\nbool dfs(int r, int c, int idx) {\n    if (b[r][c] != w[idx]) return false;\n    if (idx == (int)w.size() - 1) return true;\n    char ch = b[r][c]; b[r][c] = '#';\n    const int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};\n    for (int k = 0; k < 4; k++) {\n        int nr = r + dr[k], nc = c + dc[k];\n        if (nr >= 0 && nr < m && nc >= 0 && nc < n && b[nr][nc] != '#' && dfs(nr, nc, idx + 1)) { b[r][c] = ch; return true; }\n    }\n    b[r][c] = ch; return false;\n}\nint main() {\n    if (!(cin >> m >> n)) return 0; b.resize(m);\n    for (int i = 0; i < m; i++) cin >> b[i]; cin >> w;\n    for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) if (dfs(i, j, 0)) { cout << 1 << "\\n"; return 0; }\n    cout << 0 << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic int m, n; static char b[8][8], w[20];\nint dfs(int r, int c, int idx) {\n    if (b[r][c] != w[idx]) return 0;\n    if (!w[idx + 1]) return 1;\n    char ch = b[r][c]; b[r][c] = '#';\n    const int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};\n    for (int k = 0; k < 4; k++) {\n        int nr = r + dr[k], nc = c + dc[k];\n        if (nr >= 0 && nr < m && nc >= 0 && nc < n && b[nr][nc] != '#' && dfs(nr, nc, idx + 1)) { b[r][c] = ch; return 1; }\n    }\n    b[r][c] = ch; return 0;\n}\nint main(void) {\n    if (scanf("%d %d", &m, &n) != 2) return 0;\n    for (int i = 0; i < m; i++) scanf("%7s", b[i]); scanf("%19s", w);\n    for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) if (dfs(i, j, 0)) { printf("1\\n"); return 0; }\n    printf("0\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Reuses cells (doesn't mark visited)
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { board: ['ABCE', 'SFCS', 'ADEE'], word: 'ABCCED' },
      { board: ['ABCE', 'SFCS', 'ADEE'], word: 'SEE' },
      { board: ['ABCE', 'SFCS', 'ADEE'], word: 'ABCB' },
      { board: ['A'], word: 'A' },
      { board: ['A'], word: 'B' },
      { board: ['AB', 'CD'], word: 'ACDB' },
      { board: ['AB', 'CD'], word: 'ABCA' },
      { board: ['CAA', 'AAA', 'BCD'], word: 'AAB' },
      { board: ['ABCE', 'SFES', 'ADEE'], word: 'ABCESEEEFS' },
      { board: ['XYZ', 'UVW'], word: 'XUV' },
    ],
    makeCase: ({ board, word }) => ({
      input: `${board.length} ${board[0].length}\n${board.join('\n')}\n${word}`,
      output: solveWordSearch(board, word),
    }),
    explanations: ['ABCCED can be traced along adjacent cells.', 'ABCB would require reusing B, which is disallowed -> 0.'],
  }),
];

module.exports = { intermediateMissingReqBatch6C };
