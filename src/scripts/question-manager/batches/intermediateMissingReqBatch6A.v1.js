// Intermediate Missing Requirements Batch 6A (9 four-language DSA problems)
// Covers Linked Lists, Stack & Queue, Trees & BST, and Backtracking.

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
  hints = ['Handle empty/single-element and boundary cases.', 'Verify time and space complexity.'],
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
    originReference: `batches/intermediateMissingReqBatch6A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateMissingReqBatch6A.v1.js#${slug}`,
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
const solveSinglyLL = (ops) => {
  const list = [];
  const out = [];
  for (const [op, val] of ops) {
    if (op === 'PUSH_FRONT') list.unshift(val);
    else if (op === 'PUSH_BACK') list.push(val);
    else if (op === 'DEL_VAL') {
      const idx = list.indexOf(val);
      if (idx !== -1) list.splice(idx, 1);
    } else if (op === 'PRINT') {
      out.push(list.length ? list.join(' ') : 'EMPTY');
    }
  }
  return out.join('\n');
};

const solveDoublyLL = (ops) => {
  const list = [];
  const out = [];
  for (const [op, val] of ops) {
    if (op === 'PUSH_FRONT') list.unshift(val);
    else if (op === 'PUSH_BACK') list.push(val);
    else if (op === 'POP_FRONT') { if (list.length) list.shift(); }
    else if (op === 'POP_BACK') { if (list.length) list.pop(); }
    else if (op === 'PRINT_FWD') out.push(list.length ? list.join(' ') : 'EMPTY');
    else if (op === 'PRINT_REV') out.push(list.length ? [...list].reverse().join(' ') : 'EMPTY');
  }
  return out.join('\n');
};

const solveAddTwoNumbers = (a, b) => {
  const res = [];
  let i = 0, j = 0, carry = 0;
  while (i < a.length || j < b.length || carry) {
    const sum = (i < a.length ? a[i++] : 0) + (j < b.length ? b[j++] : 0) + carry;
    res.push(sum % 10);
    carry = Math.floor(sum / 10);
  }
  return res.join(' ');
};

const solveIntersectionLL = (a, b) => {
  let i = a.length - 1, j = b.length - 1, ans = null;
  while (i >= 0 && j >= 0 && a[i] === b[j]) {
    ans = a[i];
    i--; j--;
  }
  return ans === null ? 'NONE' : String(ans);
};

const solveQueueUsingStacks = (ops) => {
  const q = [];
  const out = [];
  for (const [op, v] of ops) {
    if (op === 'PUSH') q.push(v);
    else if (op === 'POP') out.push(q.length ? String(q.shift()) : '-1');
    else if (op === 'PEEK') out.push(q.length ? String(q[0]) : '-1');
    else out.push(q.length ? '0' : '1');
  }
  return out.join('\n');
};

const solveStackUsingQueues = (ops) => {
  const st = [];
  const out = [];
  for (const [op, v] of ops) {
    if (op === 'PUSH') st.push(v);
    else if (op === 'POP') out.push(st.length ? String(st.pop()) : '-1');
    else if (op === 'TOP') out.push(st.length ? String(st[st.length - 1]) : '-1');
    else out.push(st.length ? '0' : '1');
  }
  return out.join('\n');
};

const solveCircularQueue = (k, ops) => {
  const q = [];
  const out = [];
  for (const [op, v] of ops) {
    if (op === 'ENQ') {
      if (q.length < k) { q.push(v); out.push('1'); } else out.push('0');
    } else if (op === 'DEQ') {
      if (q.length) { q.shift(); out.push('1'); } else out.push('0');
    } else if (op === 'FRONT') out.push(q.length ? String(q[0]) : '-1');
    else if (op === 'REAR') out.push(q.length ? String(q[q.length - 1]) : '-1');
    else if (op === 'EMPTY') out.push(q.length === 0 ? '1' : '0');
    else if (op === 'FULL') out.push(q.length === k ? '1' : '0');
  }
  return out.join('\n');
};

const solveBalancedTree = (arr) => {
  if (!arr.length || arr[0] === null) return '1';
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
  const height = (u) => {
    if (!u) return 0;
    const lh = height(u.l); if (lh === -1) return -1;
    const rh = height(u.r); if (rh === -1) return -1;
    if (Math.abs(lh - rh) > 1) return -1;
    return 1 + Math.max(lh, rh);
  };
  return height(root) !== -1 ? '1' : '0';
};

const solveRatInMaze = (grid) => {
  const n = grid.length;
  if (grid[0][0] === 0 || grid[n - 1][n - 1] === 0) return 'NONE';
  const vis = Array.from({ length: n }, () => Array(n).fill(false));
  const res = [];
  const dirs = [['D', 1, 0], ['L', 0, -1], ['R', 0, 1], ['U', -1, 0]];
  const dfs = (r, c, path) => {
    if (r === n - 1 && c === n - 1) { res.push(path); return; }
    vis[r][c] = true;
    for (const [ch, dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc] && grid[nr][nc] === 1) {
        dfs(nr, nc, path + ch);
      }
    }
    vis[r][c] = false;
  };
  dfs(0, 0, '');
  return res.length ? res.join(' ') : 'NONE';
};

// ─── 9 Specifications ────────────────────────────────────────────────────────
const intermediateMissingReqBatch6A = [
  // 1. Implement Singly Linked List
  buildSpec({
    slug: 'int-ll-implement-singly',
    title: 'Implement Singly Linked List',
    description: 'Implement a singly linked list supporting q operations: PUSH_FRONT x, PUSH_BACK x, DEL_VAL x (delete first occurrence of x if present), and PRINT (print space-separated elements or EMPTY).',
    inputFormat: 'Line 1: q. Next q lines: operation.',
    outputFormat: 'One line per PRINT operation.',
    constraints: '1 <= q <= 2000\n-10^6 <= x <= 10^6',
    primaryTopicId: 'linked-lists',
    subtopicId: 'linked-lists.singly-linked',
    patternIds: ['traversal', 'dummy-node'],
    difficultyScore: 4,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    q = int(lines[0].strip())\n    head = None\n    out = []\n    for i in range(1, q + 1):\n        parts = lines[i].split()\n        op = parts[0]\n        if op == 'PUSH_FRONT':\n            head = [int(parts[1]), head]\n        elif op == 'PUSH_BACK':\n            node = [int(parts[1]), None]\n            if not head: head = node\n            else:\n                cur = head\n                while cur[1]: cur = cur[1]\n                cur[1] = node\n        elif op == 'DEL_VAL':\n            x = int(parts[1])\n            if head and head[0] == x: head = head[1]\n            elif head:\n                cur = head\n                while cur[1] and cur[1][0] != x: cur = cur[1]\n                if cur[1]: cur[1] = cur[1][1]\n        else:\n            vals = []\n            cur = head\n            while cur: vals.append(str(cur[0])); cur = cur[1]\n            out.append(' '.join(vals) if vals else 'EMPTY')\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { int v; Node next; Node(int v) { this.v = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int q = sc.nextInt();\n        Node head = null;\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            String op = sc.next();\n            if (op.equals("PUSH_FRONT")) {\n                Node n = new Node(sc.nextInt()); n.next = head; head = n;\n            } else if (op.equals("PUSH_BACK")) {\n                Node n = new Node(sc.nextInt());\n                if (head == null) head = n;\n                else { Node c = head; while (c.next != null) c = c.next; c.next = n; }\n            } else if (op.equals("DEL_VAL")) {\n                int x = sc.nextInt();\n                if (head != null && head.v == x) head = head.next;\n                else if (head != null) { Node c = head; while (c.next != null && c.next.v != x) c = c.next; if (c.next != null) c.next = c.next.next; }\n            } else {\n                if (head == null) sb.append("EMPTY\\n");\n                else { Node c = head; while (c != null) { sb.append(c.v); if (c.next != null) sb.append(' '); c = c.next; } sb.append('\\n'); }\n            }\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nstruct Node { int v; Node* next; Node(int x, Node* n=nullptr): v(x), next(n) {} };\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int q; if (!(cin >> q)) return 0;\n    Node* head = nullptr;\n    while (q--) {\n        string op; cin >> op;\n        if (op == "PUSH_FRONT") { int x; cin >> x; head = new Node(x, head); }\n        else if (op == "PUSH_BACK") { int x; cin >> x; Node* n = new Node(x); if (!head) head = n; else { Node* c = head; while (c->next) c = c->next; c->next = n; } }\n        else if (op == "DEL_VAL") { int x; cin >> x; if (head && head->v == x) head = head->next; else if (head) { Node* c = head; while (c->next && c->next->v != x) c = c->next; if (c->next) c->next = c->next->next; } }\n        else { if (!head) cout << "EMPTY\\n"; else { Node* c = head; while (c) { cout << c->v << (c->next ? " " : ""); c = c->next; } cout << "\\n"; } }\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct Node { int v; struct Node* next; } Node;\nint main(void) {\n    int q; if (scanf("%d", &q) != 1) return 0;\n    Node* head = NULL;\n    char op[16];\n    while (q--) {\n        scanf("%15s", op);\n        if (strcmp(op, "PUSH_FRONT") == 0) {\n            int x; scanf("%d", &x);\n            Node* n = (Node*)malloc(sizeof(Node)); n->v = x; n->next = head; head = n;\n        } else if (strcmp(op, "PUSH_BACK") == 0) {\n            int x; scanf("%d", &x);\n            Node* n = (Node*)malloc(sizeof(Node)); n->v = x; n->next = NULL;\n            if (!head) head = n; else { Node* c = head; while (c->next) c = c->next; c->next = n; }\n        } else if (strcmp(op, "DEL_VAL") == 0) {\n            int x; scanf("%d", &x);\n            if (head && head->v == x) { Node* t = head; head = head->next; free(t); }\n            else if (head) { Node* c = head; while (c->next && c->next->v != x) c = c->next; if (c->next) { Node* t = c->next; c->next = t->next; free(t); } }\n        } else {\n            if (!head) printf("EMPTY\\n");\n            else { Node* c = head; while (c) { printf("%d%s", c->v, c->next ? " " : ""); c = c->next; } printf("\\n"); }\n        }\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: [
      [['PUSH_BACK', 1], ['PUSH_BACK', 2], ['PUSH_FRONT', 0], ['PRINT'], ['DEL_VAL', 1], ['PRINT']],
      [['PRINT'], ['DEL_VAL', 5], ['PUSH_FRONT', 10], ['PRINT']],
      [['PUSH_BACK', 3], ['PUSH_BACK', 3], ['DEL_VAL', 3], ['PRINT']],
      [['PUSH_FRONT', 1], ['PUSH_FRONT', 2], ['DEL_VAL', 99], ['PRINT']],
      [['PUSH_BACK', 7], ['DEL_VAL', 7], ['PRINT']],
      [['PUSH_BACK', 1], ['PUSH_BACK', 2], ['PUSH_BACK', 3], ['DEL_VAL', 3], ['PRINT']],
      [['PUSH_FRONT', -5], ['PUSH_BACK', 5], ['PRINT'], ['DEL_VAL', -5], ['PRINT']],
      [['PUSH_BACK', 10], ['PUSH_BACK', 20], ['DEL_VAL', 10], ['DEL_VAL', 20], ['PRINT']],
      [['PUSH_FRONT', 4], ['PUSH_FRONT', 5], ['PUSH_BACK', 6], ['PRINT']],
      [['DEL_VAL', 1], ['PUSH_BACK', 2], ['PRINT']],
    ],
    makeCase: (ops) => ({
      input: `${ops.length}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveSinglyLL(ops),
    }),
    explanations: ['List becomes 0 1 2, then after deleting 1 becomes 0 2.', 'Empty list prints EMPTY, then 10.'],
  }),

  // 2. Implement Doubly Linked List
  buildSpec({
    slug: 'int-ll-implement-doubly',
    title: 'Implement Doubly Linked List',
    description: 'Implement a doubly linked list supporting q operations: PUSH_FRONT x, PUSH_BACK x, POP_FRONT, POP_BACK, PRINT_FWD, PRINT_REV. Ignore pop on empty list; print EMPTY if empty.',
    inputFormat: 'Line 1: q. Next q lines: operation.',
    outputFormat: 'One line per PRINT_FWD or PRINT_REV.',
    constraints: '1 <= q <= 2000\n-10^6 <= x <= 10^6',
    primaryTopicId: 'linked-lists',
    subtopicId: 'linked-lists.doubly-linked',
    patternIds: ['traversal', 'dummy-node'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    q = int(lines[0].strip())\n    dq = deque()\n    out = []\n    for i in range(1, q + 1):\n        parts = lines[i].split()\n        op = parts[0]\n        if op == 'PUSH_FRONT': dq.appendleft(int(parts[1]))\n        elif op == 'PUSH_BACK': dq.append(int(parts[1]))\n        elif op == 'POP_FRONT':\n            if dq: dq.popleft()\n        elif op == 'POP_BACK':\n            if dq: dq.pop()\n        elif op == 'PRINT_FWD': out.append(' '.join(map(str, dq)) if dq else 'EMPTY')\n        else: out.append(' '.join(map(str, reversed(dq))) if dq else 'EMPTY')\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int q = sc.nextInt();\n        LinkedList<Integer> list = new LinkedList<>();\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            String op = sc.next();\n            if (op.equals("PUSH_FRONT")) list.addFirst(sc.nextInt());\n            else if (op.equals("PUSH_BACK")) list.addLast(sc.nextInt());\n            else if (op.equals("POP_FRONT")) { if (!list.isEmpty()) list.removeFirst(); }\n            else if (op.equals("POP_BACK")) { if (!list.isEmpty()) list.removeLast(); }\n            else if (op.equals("PRINT_FWD")) {\n                if (list.isEmpty()) sb.append("EMPTY\\n");\n                else { Iterator<Integer> it = list.iterator(); while (it.hasNext()) { sb.append(it.next()); if (it.hasNext()) sb.append(' '); } sb.append('\\n'); }\n            } else {\n                if (list.isEmpty()) sb.append("EMPTY\\n");\n                else { Iterator<Integer> it = list.descendingIterator(); while (it.hasNext()) { sb.append(it.next()); if (it.hasNext()) sb.append(' '); } sb.append('\\n'); }\n            }\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <deque>\n#include <string>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int q; if (!(cin >> q)) return 0;\n    deque<int> dq;\n    while (q--) {\n        string op; cin >> op;\n        if (op == "PUSH_FRONT") { int x; cin >> x; dq.push_front(x); }\n        else if (op == "PUSH_BACK") { int x; cin >> x; dq.push_back(x); }\n        else if (op == "POP_FRONT") { if (!dq.empty()) dq.pop_front(); }\n        else if (op == "POP_BACK") { if (!dq.empty()) dq.pop_back(); }\n        else if (op == "PRINT_FWD") { if (dq.empty()) cout << "EMPTY\\n"; else { for (size_t i=0;i<dq.size();i++) cout<<(i?" ":"")<<dq[i]; cout<<"\\n"; } }\n        else { if (dq.empty()) cout << "EMPTY\\n"; else { for (int i=(int)dq.size()-1;i>=0;i--) cout<<(i<(int)dq.size()-1?" ":"")<<dq[i]; cout<<"\\n"; } }\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct Node { int v; struct Node *prev, *next; } Node;\nint main(void) {\n    int q; if (scanf("%d", &q) != 1) return 0;\n    Node *head = NULL, *tail = NULL;\n    char op[16];\n    while (q--) {\n        scanf("%15s", op);\n        if (strcmp(op, "PUSH_FRONT") == 0) {\n            int x; scanf("%d", &x); Node* n = (Node*)malloc(sizeof(Node)); n->v = x; n->prev = NULL; n->next = head;\n            if (head) head->prev = n; else tail = n; head = n;\n        } else if (strcmp(op, "PUSH_BACK") == 0) {\n            int x; scanf("%d", &x); Node* n = (Node*)malloc(sizeof(Node)); n->v = x; n->next = NULL; n->prev = tail;\n            if (tail) tail->next = n; else head = n; tail = n;\n        } else if (strcmp(op, "POP_FRONT") == 0) {\n            if (head) { Node* t = head; head = head->next; if (head) head->prev = NULL; else tail = NULL; free(t); }\n        } else if (strcmp(op, "POP_BACK") == 0) {\n            if (tail) { Node* t = tail; tail = tail->prev; if (tail) tail->next = NULL; else head = NULL; free(t); }\n        } else if (strcmp(op, "PRINT_FWD") == 0) {\n            if (!head) printf("EMPTY\\n");\n            else { Node* c = head; while (c) { printf("%d%s", c->v, c->next ? " " : ""); c = c->next; } printf("\\n"); }\n        } else {\n            if (!tail) printf("EMPTY\\n");\n            else { Node* c = tail; while (c) { printf("%d%s", c->v, c->prev ? " " : ""); c = c->prev; } printf("\\n"); }\n        }\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: [
      [['PUSH_BACK', 1], ['PUSH_BACK', 2], ['PUSH_FRONT', 0], ['PRINT_FWD'], ['PRINT_REV']],
      [['POP_FRONT'], ['POP_BACK'], ['PRINT_FWD'], ['PUSH_BACK', 5], ['POP_BACK'], ['PRINT_REV']],
      [['PUSH_FRONT', 10], ['PUSH_BACK', 20], ['POP_FRONT'], ['PRINT_FWD']],
      [['PUSH_BACK', 1], ['PUSH_BACK', 2], ['PUSH_BACK', 3], ['POP_BACK'], ['PRINT_REV']],
      [['PUSH_FRONT', -1], ['PUSH_FRONT', -2], ['PRINT_FWD'], ['PRINT_REV']],
      [['PUSH_BACK', 4], ['POP_FRONT'], ['PRINT_FWD'], ['PUSH_FRONT', 8], ['PRINT_REV']],
      [['PUSH_BACK', 1], ['PUSH_BACK', 2], ['POP_FRONT'], ['POP_BACK'], ['PRINT_FWD']],
      [['PUSH_FRONT', 7], ['PUSH_BACK', 9], ['PUSH_FRONT', 5], ['PRINT_FWD']],
      [['PUSH_BACK', 11], ['PUSH_BACK', 22], ['PRINT_REV']],
      [['PRINT_REV'], ['PUSH_FRONT', 3], ['PRINT_FWD']],
    ],
    makeCase: (ops) => ({
      input: `${ops.length}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveDoublyLL(ops),
    }),
    explanations: ['Forward: 0 1 2, Reverse: 2 1 0.', 'Pops on empty are ignored -> EMPTY.'],
  }),

  // 3. Add Two Numbers (Linked Lists)
  buildSpec({
    slug: 'add-two-numbers',
    title: 'Add Two Numbers (Reverse-Digit Lists)',
    description: 'You are given two non-empty linked lists representing two non-negative integers with digits stored in reverse order (least significant digit first). Add the two numbers and return the sum as a linked list in reverse order.',
    inputFormat: 'Line 1: n m. Line 2: n digits (list 1). Line 3: m digits (list 2).',
    outputFormat: 'Space-separated digits of the sum in reverse order.',
    constraints: '1 <= n, m <= 100\n0 <= digit <= 9',
    primaryTopicId: 'linked-lists',
    subtopicId: 'linked-lists.merging',
    patternIds: ['dummy-node', 'merging'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    a = d[2:2+n]; b = d[2+n:2+n+m]\n    i = j = carry = 0\n    res = []\n    while i < n or j < m or carry:\n        s = (a[i] if i < n else 0) + (b[j] if j < m else 0) + carry\n        res.append(str(s % 10))\n        carry = s // 10\n        i += 1; j += 1\n    print(' '.join(res))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        int[] a = new int[n], b = new int[m];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        for (int i = 0; i < m; i++) b[i] = sc.nextInt();\n        StringBuilder sb = new StringBuilder();\n        int i = 0, j = 0, carry = 0;\n        while (i < n || j < m || carry > 0) {\n            int s = (i < n ? a[i++] : 0) + (j < m ? b[j++] : 0) + carry;\n            if (sb.length() > 0) sb.append(' ');\n            sb.append(s % 10); carry = s / 10;\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n, m; if (!(cin >> n >> m)) return 0;\n    vector<int> a(n), b(m);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    for (int i = 0; i < m; i++) cin >> b[i];\n    int i = 0, j = 0, carry = 0; bool first = true;\n    while (i < n || j < m || carry) {\n        int s = (i < n ? a[i++] : 0) + (j < m ? b[j++] : 0) + carry;\n        cout << (first ? "" : " ") << (s % 10); first = false; carry = s / 10;\n    }\n    cout << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    int a[105], b[105];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (int i = 0; i < m; i++) scanf("%d", &b[i]);\n    int i = 0, j = 0, carry = 0, first = 1;\n    while (i < n || j < m || carry) {\n        int s = (i < n ? a[i++] : 0) + (j < m ? b[j++] : 0) + carry;\n        printf("%s%d", first ? "" : " ", s % 10); first = 0; carry = s / 10;\n    }\n    printf("\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Forgets final carry
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];a=d[2:2+n];b=d[2+n:2+n+m]\ni=j=c=0;r=[]\nwhile i<n or j<m:\n    s=(a[i] if i<n else 0)+(b[j] if j<m else 0)+c\n    r.append(str(s%10));c=s//10;i+=1;j+=1\nprint(' '.join(r))\n`,
    },
    pairs: [
      { a: [2, 4, 3], b: [5, 6, 4] },
      { a: [0], b: [0] },
      { a: [9, 9, 9, 9, 9, 9, 9], b: [9, 9, 9, 9] },
      { a: [5], b: [5] },
      { a: [1, 8], b: [0] },
      { a: [9, 9], b: [1] },
      { a: [1, 2, 3], b: [4, 5, 6] },
      { a: [9], b: [1, 9, 9, 9, 9] },
      { a: [0, 0, 1], b: [0, 0, 9] },
      { a: [7, 1, 6], b: [5, 9, 2] },
    ],
    makeCase: ({ a, b }) => ({ input: `${a.length} ${b.length}\n${a.join(' ')}\n${b.join(' ')}`, output: solveAddTwoNumbers(a, b) }),
    explanations: ['342 + 465 = 807 -> 7 0 8.', '0 + 0 = 0.'],
  }),

  // 4. Intersection of Two Linked Lists
  buildSpec({
    slug: 'intersection-of-two-linked-lists',
    title: 'Intersection of Two Linked Lists',
    description: 'Given two singly linked lists represented by their node values (all values in a list are distinct, and any shared suffix represents the shared intersected tail), find the value of the first intersecting node, or print NONE if they do not intersect.',
    inputFormat: 'Line 1: n m. Line 2: n integers (list A). Line 3: m integers (list B).',
    outputFormat: 'First intersecting node value, or NONE.',
    constraints: '1 <= n, m <= 10^4',
    primaryTopicId: 'linked-lists',
    subtopicId: 'linked-lists.fast-slow',
    patternIds: ['opposite-pointers', 'traversal'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m = d[0], d[1]\n    a = d[2:2+n]; b = d[2+n:2+n+m]\n    i, j = n - 1, m - 1\n    ans = None\n    while i >= 0 and j >= 0 and a[i] == b[j]:\n        ans = a[i]; i -= 1; j -= 1\n    print(ans if ans is not None else "NONE")\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        int[] a = new int[n], b = new int[m];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        for (int i = 0; i < m; i++) b[i] = sc.nextInt();\n        int i = n - 1, j = m - 1; Integer ans = null;\n        while (i >= 0 && j >= 0 && a[i] == b[j]) { ans = a[i]; i--; j--; }\n        System.out.println(ans == null ? "NONE" : ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n, m; if (!(cin >> n >> m)) return 0;\n    vector<int> a(n), b(m);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    for (int i = 0; i < m; i++) cin >> b[i];\n    int i = n - 1, j = m - 1; bool ok = false; int ans = 0;\n    while (i >= 0 && j >= 0 && a[i] == b[j]) { ok = true; ans = a[i]; i--; j--; }\n    if (ok) cout << ans << "\\n"; else cout << "NONE\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nint main(void) {\n    int n, m; if (scanf("%d %d", &n, &m) != 2) return 0;\n    static int a[10005], b[10005];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (int i = 0; i < m; i++) scanf("%d", &b[i]);\n    int i = n - 1, j = m - 1, ok = 0, ans = 0;\n    while (i >= 0 && j >= 0 && a[i] == b[j]) { ok = 1; ans = a[i]; i--; j--; }\n    if (ok) printf("%d\\n", ans); else printf("NONE\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("NONE")\n`,
    },
    pairs: [
      { a: [4, 1, 8, 4, 5], b: [5, 6, 1, 8, 4, 5] },
      { a: [2, 6, 4], b: [1, 5] },
      { a: [1, 9, 1, 2, 4], b: [3, 2, 4] },
      { a: [1, 2, 3], b: [1, 2, 3] },
      { a: [10], b: [10] },
      { a: [10], b: [20] },
      { a: [1, 2, 3, 4], b: [9, 4] },
      { a: [1, 5, 9], b: [2, 5, 8] },
      { a: [7, 8, 9, 10], b: [8, 9, 10] },
      { a: [1, 2, 3], b: [4, 5, 6, 7] },
    ],
    makeCase: ({ a, b }) => ({ input: `${a.length} ${b.length}\n${a.join(' ')}\n${b.join(' ')}`, output: solveIntersectionLL(a, b) }),
    explanations: ['Shared suffix starts at 8 (8 -> 4 -> 5).', 'No shared suffix -> NONE.'],
  }),

  // 5. Implement Queue Using Stacks
  buildSpec({
    slug: 'implement-queue-using-stacks',
    title: 'Implement Queue Using Stacks',
    description: 'Implement a FIFO queue using two stacks. Support q operations: PUSH x, POP (print popped value or -1), PEEK (print front value or -1), EMPTY (print 1 if empty else 0).',
    inputFormat: 'Line 1: q. Next q lines: operation.',
    outputFormat: 'One line per POP, PEEK, or EMPTY.',
    constraints: '1 <= q <= 2000',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.queue',
    patternIds: ['fifo'],
    difficultyScore: 4,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    q = int(lines[0].strip())\n    s1, s2 = [], []\n    def shift():\n        if not s2:\n            while s1: s2.append(s1.pop())\n    out = []\n    for i in range(1, q + 1):\n        parts = lines[i].split()\n        op = parts[0]\n        if op == 'PUSH': s1.append(int(parts[1]))\n        elif op == 'POP': shift(); out.append(str(s2.pop() if s2 else -1))\n        elif op == 'PEEK': shift(); out.append(str(s2[-1] if s2 else -1))\n        else: out.append('1' if not s1 and not s2 else '0')\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int q = sc.nextInt();\n        Deque<Integer> s1 = new ArrayDeque<>(), s2 = new ArrayDeque<>();\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            String op = sc.next();\n            if (op.equals("PUSH")) s1.push(sc.nextInt());\n            else if (op.equals("POP")) { if (s2.isEmpty()) while (!s1.isEmpty()) s2.push(s1.pop()); sb.append(s2.isEmpty() ? -1 : s2.pop()).append('\\n'); }\n            else if (op.equals("PEEK")) { if (s2.isEmpty()) while (!s1.isEmpty()) s2.push(s1.pop()); sb.append(s2.isEmpty() ? -1 : s2.peek()).append('\\n'); }\n            else sb.append(s1.isEmpty() && s2.isEmpty() ? 1 : 0).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int q; if (!(cin >> q)) return 0;\n    stack<int> s1, s2;\n    auto shift = [&]() { if (s2.empty()) while (!s1.empty()) { s2.push(s1.top()); s1.pop(); } };\n    while (q--) {\n        string op; cin >> op;\n        if (op == "PUSH") { int x; cin >> x; s1.push(x); }\n        else if (op == "POP") { shift(); if (s2.empty()) cout << -1 << "\\n"; else { cout << s2.top() << "\\n"; s2.pop(); } }\n        else if (op == "PEEK") { shift(); cout << (s2.empty() ? -1 : s2.top()) << "\\n"; }\n        else cout << (s1.empty() && s2.empty() ? 1 : 0) << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic int s1[2005], s2[2005], t1 = 0, t2 = 0;\nvoid shift(void) { if (t2 == 0) while (t1 > 0) s2[t2++] = s1[--t1]; }\nint main(void) {\n    int q; if (scanf("%d", &q) != 1) return 0;\n    char op[16];\n    while (q--) {\n        scanf("%15s", op);\n        if (strcmp(op, "PUSH") == 0) { int x; scanf("%d", &x); s1[t1++] = x; }\n        else if (strcmp(op, "POP") == 0) { shift(); printf("%d\\n", t2 ? s2[--t2] : -1); }\n        else if (strcmp(op, "PEEK") == 0) { shift(); printf("%d\\n", t2 ? s2[t2 - 1] : -1); }\n        else printf("%d\\n", (t1 == 0 && t2 == 0) ? 1 : 0);\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // LIFO instead of FIFO
      python: `import sys\nlines=sys.stdin.read().splitlines();q=int(lines[0]);s=[]\nfor i in range(1,q+1):\n    p=lines[i].split()\n    if p[0]=='PUSH': s.append(int(p[1]))\n    elif p[0]=='POP': print(s.pop() if s else -1)\n    elif p[0]=='PEEK': print(s[-1] if s else -1)\n    else: print(1 if not s else 0)\n`,
    },
    pairs: [
      [['PUSH', 1], ['PUSH', 2], ['PEEK'], ['POP'], ['EMPTY']],
      [['EMPTY'], ['POP'], ['PEEK'], ['PUSH', 5], ['POP'], ['EMPTY']],
      [['PUSH', 10], ['PUSH', 20], ['PUSH', 30], ['POP'], ['PUSH', 40], ['POP'], ['PEEK']],
      [['PUSH', 7], ['POP'], ['POP']],
      [['PUSH', -1], ['PUSH', -2], ['PEEK'], ['POP'], ['PEEK']],
      [['PUSH', 1], ['EMPTY'], ['POP'], ['EMPTY']],
      [['PUSH', 3], ['PUSH', 4], ['POP'], ['PUSH', 5], ['POP'], ['POP']],
      [['PUSH', 9], ['PEEK'], ['PEEK'], ['POP']],
      [['EMPTY'], ['PUSH', 1], ['EMPTY']],
      [['PUSH', 100], ['PUSH', 200], ['POP'], ['POP'], ['EMPTY']],
    ],
    makeCase: (ops) => ({
      input: `${ops.length}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveQueueUsingStacks(ops),
    }),
    explanations: ['FIFO order: PEEK->1, POP->1, EMPTY->0.', 'Empty queue returns 1 for EMPTY and -1 for POP/PEEK.'],
  }),

  // 6. Implement Stack Using Queues
  buildSpec({
    slug: 'implement-stack-using-queues',
    title: 'Implement Stack Using Queues',
    description: 'Implement a LIFO stack using queues. Support q operations: PUSH x, POP (print popped value or -1), TOP (print top value or -1), EMPTY (print 1 if empty else 0).',
    inputFormat: 'Line 1: q. Next q lines: operation.',
    outputFormat: 'One line per POP, TOP, or EMPTY.',
    constraints: '1 <= q <= 2000',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.stack',
    patternIds: ['fifo'],
    difficultyScore: 4,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    q = int(lines[0].strip())\n    dq = deque()\n    out = []\n    for i in range(1, q + 1):\n        parts = lines[i].split()\n        op = parts[0]\n        if op == 'PUSH':\n            dq.append(int(parts[1]))\n            for _ in range(len(dq) - 1): dq.append(dq.popleft())\n        elif op == 'POP': out.append(str(dq.popleft() if dq else -1))\n        elif op == 'TOP': out.append(str(dq[0] if dq else -1))\n        else: out.append('1' if not dq else '0')\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int q = sc.nextInt();\n        Queue<Integer> que = new ArrayDeque<>();\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            String op = sc.next();\n            if (op.equals("PUSH")) {\n                que.add(sc.nextInt());\n                for (int i = 0; i < que.size() - 1; i++) que.add(que.poll());\n            } else if (op.equals("POP")) sb.append(que.isEmpty() ? -1 : que.poll()).append('\\n');\n            else if (op.equals("TOP")) sb.append(que.isEmpty() ? -1 : que.peek()).append('\\n');\n            else sb.append(que.isEmpty() ? 1 : 0).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <queue>\n#include <string>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int q; if (!(cin >> q)) return 0;\n    queue<int> que;\n    while (q--) {\n        string op; cin >> op;\n        if (op == "PUSH") { int x; cin >> x; que.push(x); for (size_t i = 0; i + 1 < que.size(); i++) { que.push(que.front()); que.pop(); } }\n        else if (op == "POP") { if (que.empty()) cout << -1 << "\\n"; else { cout << que.front() << "\\n"; que.pop(); } }\n        else if (op == "TOP") cout << (que.empty() ? -1 : que.front()) << "\\n";\n        else cout << (que.empty() ? 1 : 0) << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic int st[2005], top = 0;\nint main(void) {\n    int q; if (scanf("%d", &q) != 1) return 0;\n    char op[16];\n    while (q--) {\n        scanf("%15s", op);\n        if (strcmp(op, "PUSH") == 0) { int x; scanf("%d", &x); st[top++] = x; }\n        else if (strcmp(op, "POP") == 0) printf("%d\\n", top ? st[--top] : -1);\n        else if (strcmp(op, "TOP") == 0) printf("%d\\n", top ? st[top - 1] : -1);\n        else printf("%d\\n", top == 0 ? 1 : 0);\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // FIFO instead of LIFO
      python: `import sys\nfrom collections import deque\nlines=sys.stdin.read().splitlines();q=int(lines[0]);d=deque()\nfor i in range(1,q+1):\n    p=lines[i].split()\n    if p[0]=='PUSH': d.append(int(p[1]))\n    elif p[0]=='POP': print(d.popleft() if d else -1)\n    elif p[0]=='TOP': print(d[0] if d else -1)\n    else: print(1 if not d else 0)\n`,
    },
    pairs: [
      [['PUSH', 1], ['PUSH', 2], ['TOP'], ['POP'], ['EMPTY']],
      [['EMPTY'], ['POP'], ['TOP'], ['PUSH', 5], ['POP'], ['EMPTY']],
      [['PUSH', 10], ['PUSH', 20], ['PUSH', 30], ['POP'], ['PUSH', 40], ['POP'], ['TOP']],
      [['PUSH', 7], ['POP'], ['POP']],
      [['PUSH', -1], ['PUSH', -2], ['TOP'], ['POP'], ['TOP']],
      [['PUSH', 1], ['EMPTY'], ['POP'], ['EMPTY']],
      [['PUSH', 3], ['PUSH', 4], ['POP'], ['PUSH', 5], ['POP'], ['POP']],
      [['PUSH', 9], ['TOP'], ['TOP'], ['POP']],
      [['EMPTY'], ['PUSH', 1], ['EMPTY']],
      [['PUSH', 100], ['PUSH', 200], ['POP'], ['POP'], ['EMPTY']],
    ],
    makeCase: (ops) => ({
      input: `${ops.length}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveStackUsingQueues(ops),
    }),
    explanations: ['LIFO order: TOP->2, POP->2, EMPTY->0.', 'Empty stack returns 1 for EMPTY and -1 for POP/TOP.'],
  }),

  // 7. Design Circular Queue
  buildSpec({
    slug: 'design-circular-queue',
    title: 'Design Circular Queue',
    description: 'Design a fixed-capacity k circular queue supporting q operations: ENQ x (print 1 if inserted else 0), DEQ (print 1 if removed else 0), FRONT (print front or -1), REAR (print rear or -1), EMPTY (1/0), FULL (1/0).',
    inputFormat: 'Line 1: k q. Next q lines: operation.',
    outputFormat: 'One line per operation.',
    constraints: '1 <= k <= 1000\n1 <= q <= 2000',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.circular-queue',
    patternIds: ['circular-queue', 'fifo'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    lines = sys.stdin.read().splitlines()\n    k, q = map(int, lines[0].split())\n    buf = [0] * k\n    head = cnt = 0\n    out = []\n    for i in range(1, q + 1):\n        parts = lines[i].split()\n        op = parts[0]\n        if op == 'ENQ':\n            if cnt == k: out.append('0')\n            else: buf[(head + cnt) % k] = int(parts[1]); cnt += 1; out.append('1')\n        elif op == 'DEQ':\n            if cnt == 0: out.append('0')\n            else: head = (head + 1) % k; cnt -= 1; out.append('1')\n        elif op == 'FRONT': out.append(str(buf[head] if cnt else -1))\n        elif op == 'REAR': out.append(str(buf[(head + cnt - 1) % k] if cnt else -1))\n        elif op == 'EMPTY': out.append('1' if cnt == 0 else '0')\n        else: out.append('1' if cnt == k else '0')\n    sys.stdout.write('\\n'.join(out) + ('\\n' if out else ''))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(), q = sc.nextInt();\n        int[] buf = new int[k]; int head = 0, cnt = 0;\n        StringBuilder sb = new StringBuilder();\n        while (q-- > 0) {\n            String op = sc.next();\n            if (op.equals("ENQ")) { int x = sc.nextInt(); if (cnt == k) sb.append("0\\n"); else { buf[(head + cnt) % k] = x; cnt++; sb.append("1\\n"); } }\n            else if (op.equals("DEQ")) { if (cnt == 0) sb.append("0\\n"); else { head = (head + 1) % k; cnt--; sb.append("1\\n"); } }\n            else if (op.equals("FRONT")) sb.append(cnt == 0 ? -1 : buf[head]).append('\\n');\n            else if (op.equals("REAR")) sb.append(cnt == 0 ? -1 : buf[(head + cnt - 1) % k]).append('\\n');\n            else if (op.equals("EMPTY")) sb.append(cnt == 0 ? 1 : 0).append('\\n');\n            else sb.append(cnt == k ? 1 : 0).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k, q; if (!(cin >> k >> q)) return 0;\n    vector<int> buf(k); int head = 0, cnt = 0;\n    while (q--) {\n        string op; cin >> op;\n        if (op == "ENQ") { int x; cin >> x; if (cnt == k) cout << "0\\n"; else { buf[(head + cnt) % k] = x; cnt++; cout << "1\\n"; } }\n        else if (op == "DEQ") { if (cnt == 0) cout << "0\\n"; else { head = (head + 1) % k; cnt--; cout << "1\\n"; } }\n        else if (op == "FRONT") cout << (cnt == 0 ? -1 : buf[head]) << "\\n";\n        else if (op == "REAR") cout << (cnt == 0 ? -1 : buf[(head + cnt - 1) % k]) << "\\n";\n        else if (op == "EMPTY") cout << (cnt == 0 ? 1 : 0) << "\\n";\n        else cout << (cnt == k ? 1 : 0) << "\\n";\n    }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n    int k, q; if (scanf("%d %d", &k, &q) != 2) return 0;\n    int buf[1005], head = 0, cnt = 0; char op[16];\n    while (q--) {\n        scanf("%15s", op);\n        if (strcmp(op, "ENQ") == 0) { int x; scanf("%d", &x); if (cnt == k) printf("0\\n"); else { buf[(head + cnt) % k] = x; cnt++; printf("1\\n"); } }\n        else if (strcmp(op, "DEQ") == 0) { if (cnt == 0) printf("0\\n"); else { head = (head + 1) % k; cnt--; printf("1\\n"); } }\n        else if (strcmp(op, "FRONT") == 0) printf("%d\\n", cnt == 0 ? -1 : buf[head]);\n        else if (strcmp(op, "REAR") == 0) printf("%d\\n", cnt == 0 ? -1 : buf[(head + cnt - 1) % k]);\n        else if (strcmp(op, "EMPTY") == 0) printf("%d\\n", cnt == 0 ? 1 : 0);\n        else printf("%d\\n", cnt == k ? 1 : 0);\n    }\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Ignores capacity k
      python: `import sys\nfrom collections import deque\nlines=sys.stdin.read().splitlines();k,q=map(int,lines[0].split());d=deque()\nfor i in range(1,q+1):\n    p=lines[i].split()\n    if p[0]=='ENQ': d.append(int(p[1]));print(1)\n    elif p[0]=='DEQ': print(1 if (d and d.popleft() is not None) else 0)\n    elif p[0]=='FRONT': print(d[0] if d else -1)\n    elif p[0]=='REAR': print(d[-1] if d else -1)\n    elif p[0]=='EMPTY': print(1 if not d else 0)\n    else: print(0)\n`,
    },
    pairs: [
      { k: 3, ops: [['ENQ', 1], ['ENQ', 2], ['ENQ', 3], ['ENQ', 4], ['REAR'], ['FULL'], ['DEQ'], ['ENQ', 4], ['REAR']] },
      { k: 1, ops: [['EMPTY'], ['FRONT'], ['DEQ'], ['ENQ', 7], ['FULL'], ['FRONT'], ['REAR'], ['DEQ'], ['EMPTY']] },
      { k: 2, ops: [['ENQ', 10], ['DEQ'], ['ENQ', 20], ['ENQ', 30], ['FRONT'], ['REAR']] },
      { k: 2, ops: [['ENQ', 5], ['ENQ', 6], ['ENQ', 7], ['DEQ'], ['DEQ'], ['DEQ']] },
      { k: 3, ops: [['ENQ', 1], ['ENQ', 2], ['DEQ'], ['ENQ', 3], ['ENQ', 4], ['FRONT'], ['REAR'], ['FULL']] },
      { k: 4, ops: [['ENQ', -5], ['FRONT'], ['REAR'], ['DEQ'], ['FRONT']] },
      { k: 2, ops: [['FULL'], ['EMPTY'], ['ENQ', 1], ['FULL'], ['EMPTY']] },
      { k: 3, ops: [['ENQ', 9], ['ENQ', 8], ['DEQ'], ['FRONT'], ['DEQ'], ['FRONT']] },
      { k: 2, ops: [['ENQ', 1], ['ENQ', 2], ['DEQ'], ['ENQ', 3], ['FRONT'], ['REAR']] },
      { k: 5, ops: [['ENQ', 1], ['ENQ', 2], ['ENQ', 3], ['REAR'], ['FRONT']] },
    ],
    makeCase: ({ k, ops }) => ({
      input: `${k} ${ops.length}\n${ops.map((o) => o.join(' ')).join('\n')}`,
      output: solveCircularQueue(k, ops),
    }),
    explanations: ['4th ENQ fails (0) when k=3; after DEQ, ENQ 4 succeeds and REAR is 4.', 'k=1: empty initially, ENQ 7 makes it FULL and FRONT=REAR=7.'],
  }),

  // 8. Balanced Binary Tree
  buildSpec({
    slug: 'balanced-binary-tree',
    title: 'Balanced Binary Tree Check',
    description: 'Given a binary tree in level-order format (N for null), determine if it is height-balanced (for every node, the heights of its left and right subtrees differ by at most 1). Print 1 if balanced, else 0.',
    inputFormat: 'Line 1: k. Line 2 (if k > 0): k tokens (integers or N).',
    outputFormat: '1 if height-balanced, else 0.',
    constraints: '0 <= k <= 5000',
    primaryTopicId: 'trees-bst',
    subtopicId: 'trees-bst.balance',
    patternIds: ['tree-dfs', 'subtree-processing'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nsys.setrecursionlimit(20000)\n\ndef main():\n    toks = sys.stdin.read().split()\n    k = int(toks[0])\n    if k == 0 or toks[1] == 'N': print(1); return\n    vals = [None if t == 'N' else int(t) for t in toks[1:1+k]]\n    root = [vals[0], None, None]\n    q = deque([root]); i = 1\n    while q and i < k:\n        cur = q.popleft()\n        if i < k and vals[i] is not None: cur[1] = [vals[i], None, None]; q.append(cur[1])\n        i += 1\n        if i < k and vals[i] is not None: cur[2] = [vals[i], None, None]; q.append(cur[2])\n        i += 1\n    def h(u):\n        if u is None: return 0\n        lh = h(u[1])\n        if lh == -1: return -1\n        rh = h(u[2])\n        if rh == -1 or abs(lh - rh) > 1: return -1\n        return 1 + max(lh, rh)\n    print(1 if h(root) != -1 else 0)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static class Node { Node l, r; }\n    static int h(Node u) {\n        if (u == null) return 0;\n        int lh = h(u.l); if (lh == -1) return -1;\n        int rh = h(u.r); if (rh == -1 || Math.abs(lh - rh) > 1) return -1;\n        return 1 + Math.max(lh, rh);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt(); if (k == 0) { System.out.println(1); return; }\n        String[] toks = new String[k]; for (int i = 0; i < k; i++) toks[i] = sc.next();\n        if (toks[0].equals("N")) { System.out.println(1); return; }\n        Node root = new Node(); Queue<Node> q = new ArrayDeque<>(); q.add(root); int i = 1;\n        while (!q.isEmpty() && i < k) {\n            Node cur = q.poll();\n            if (i < k && !toks[i].equals("N")) { cur.l = new Node(); q.add(cur.l); } i++;\n            if (i < k && !toks[i].equals("N")) { cur.r = new Node(); q.add(cur.r); } i++;\n        }\n        System.out.println(h(root) != -1 ? 1 : 0);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\n#include <cmath>\nusing namespace std;\nstruct Node { Node *l = nullptr, *r = nullptr; };\nint h(Node* u) {\n    if (!u) return 0;\n    int lh = h(u->l); if (lh == -1) return -1;\n    int rh = h(u->r); if (rh == -1 || abs(lh - rh) > 1) return -1;\n    return 1 + max(lh, rh);\n}\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int k; if (!(cin >> k)) return 0; if (k == 0) { cout << 1 << "\\n"; return 0; }\n    vector<string> toks(k); for (int i = 0; i < k; i++) cin >> toks[i];\n    if (toks[0] == "N") { cout << 1 << "\\n"; return 0; }\n    Node* root = new Node(); queue<Node*> q; q.push(root); int i = 1;\n    while (!q.empty() && i < k) {\n        Node* cur = q.front(); q.pop();\n        if (i < k && toks[i] != "N") { cur->l = new Node(); q.push(cur->l); } i++;\n        if (i < k && toks[i] != "N") { cur->r = new Node(); q.push(cur->r); } i++;\n    }\n    cout << (h(root) != -1 ? 1 : 0) << "\\n";\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int lc[5005], rc[5005], q[5005];\nint h(int u) {\n    if (u == -1) return 0;\n    int lh = h(lc[u]); if (lh == -1) return -1;\n    int rh = h(rc[u]); if (rh == -1) return -1;\n    int diff = lh - rh; if (diff < 0) diff = -diff;\n    if (diff > 1) return -1;\n    return 1 + (lh > rh ? lh : rh);\n}\nint main(void) {\n    int k; if (scanf("%d", &k) != 1) return 0;\n    if (k == 0) { printf("1\\n"); return 0; }\n    for (int i = 0; i < 5005; i++) lc[i] = rc[i] = -1;\n    char tok[32]; scanf("%31s", tok); if (tok[0] == 'N') { printf("1\\n"); return 0; }\n    int nc = 1, head = 0, tail = 1, i = 1; q[0] = 0;\n    while (head < tail && i < k) {\n        int cur = q[head++];\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { lc[cur] = nc; q[tail++] = nc++; } i++; }\n        if (i < k) { scanf("%31s", tok); if (tok[0] != 'N') { rc[cur] = nc; q[tail++] = nc++; } i++; }\n    }\n    printf("%d\\n", h(0) != -1 ? 1 : 0);\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      [3, 9, 20, null, null, 15, 7],
      [1, 2, 2, 3, 3, null, null, 4, 4],
      [],
      [1],
      [1, 2, null, 3],
      [1, 2, 3, 4, 5, 6, 7],
      [1, 2, 2, 3, null, null, 3, 4, null, null, 4],
      [1, 2, 3, 4],
      [1, null, 2, null, 3],
      [10, 5, 15, 3, 7, null, 18],
    ],
    makeCase: (arr) => ({
      input: arr.length ? `${arr.length}\n${arr.map((x) => (x === null ? 'N' : x)).join(' ')}` : '0',
      output: solveBalancedTree(arr),
    }),
    explanations: ['Height difference at every node is <= 1 -> 1.', 'Left subtree has height 3 while right has height 1 -> 0.'],
  }),

  // 9. Rat in a Maze
  buildSpec({
    slug: 'int-bt-rat-in-a-maze',
    title: 'Rat in a Maze (All Paths)',
    description: 'Given an n x n binary grid where 1 is open and 0 is blocked, find all paths from (0, 0) to (n-1, n-1) moving D, L, R, U without revisiting a cell in the same path. Print all valid path strings in lexicographical order separated by spaces, or NONE if no path exists.',
    inputFormat: 'Line 1: n. Next n lines: n integers (0 or 1) per row.',
    outputFormat: 'Space-separated path strings in lexicographical order, or NONE.',
    constraints: '1 <= n <= 5\ngrid[i][j] in {0, 1}',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.constraints',
    patternIds: ['constraint-search', 'graph-dfs'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n = d[0]\n    g = [d[1 + r*n : 1 + (r+1)*n] for r in range(n)]\n    if g[0][0] == 0 or g[n-1][n-1] == 0:\n        print("NONE"); return\n    vis = [[False]*n for _ in range(n)]\n    res = []\n    def dfs(r, c, path):\n        if r == n - 1 and c == n - 1:\n            res.append(''.join(path)); return\n        vis[r][c] = True\n        for ch, dr, dc in (('D', 1, 0), ('L', 0, -1), ('R', 0, 1), ('U', -1, 0)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < n and 0 <= nc < n and not vis[nr][nc] and g[nr][nc] == 1:\n                path.append(ch); dfs(nr, nc, path); path.pop()\n        vis[r][c] = False\n    dfs(0, 0, [])\n    print(' '.join(res) if res else "NONE")\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int n; static int[][] g; static boolean[][] vis;\n    static List<String> res = new ArrayList<>();\n    static char[] dc = {'D','L','R','U'}; static int[] dr = {1,0,0,-1}, dcol = {0,-1,1,0};\n    static void dfs(int r, int c, StringBuilder sb) {\n        if (r == n - 1 && c == n - 1) { res.add(sb.toString()); return; }\n        vis[r][c] = true;\n        for (int k = 0; k < 4; k++) {\n            int nr = r + dr[k], nc = c + dcol[k];\n            if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc] && g[nr][nc] == 1) {\n                sb.append(dc[k]); dfs(nr, nc, sb); sb.deleteCharAt(sb.length() - 1);\n            }\n        }\n        vis[r][c] = false;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        n = sc.nextInt(); g = new int[n][n]; vis = new boolean[n][n];\n        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) g[i][j] = sc.nextInt();\n        if (g[0][0] == 1 && g[n-1][n-1] == 1) dfs(0, 0, new StringBuilder());\n        System.out.println(res.isEmpty() ? "NONE" : String.join(" ", res));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint n; int g[6][6]; bool vis[6][6]; vector<string> res;\nconst char dc[4] = {'D','L','R','U'}; const int dr[4] = {1,0,0,-1}, dcol[4] = {0,-1,1,0};\nvoid dfs(int r, int c, string& path) {\n    if (r == n - 1 && c == n - 1) { res.push_back(path); return; }\n    vis[r][c] = true;\n    for (int k = 0; k < 4; k++) {\n        int nr = r + dr[k], nc = c + dcol[k];\n        if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc] && g[nr][nc] == 1) {\n            path.push_back(dc[k]); dfs(nr, nc, path); path.pop_back();\n        }\n    }\n    vis[r][c] = false;\n}\nint main() {\n    if (!(cin >> n)) return 0;\n    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) cin >> g[i][j];\n    string p;\n    if (g[0][0] == 1 && g[n-1][n-1] == 1) dfs(0, 0, p);\n    if (res.empty()) cout << "NONE\\n";\n    else { for (size_t i = 0; i < res.size(); i++) cout << (i ? " " : "") << res[i]; cout << "\\n"; }\n    return 0;\n}\n`,
      c: `#include <stdio.h>\nstatic int n, g[6][6], vis[6][6], cnt = 0;\nstatic char path[40];\nstatic const char dc[4] = {'D','L','R','U'}; static const int dr[4] = {1,0,0,-1}, dcol[4] = {0,-1,1,0};\nvoid dfs(int r, int c, int len) {\n    if (r == n - 1 && c == n - 1) { path[len] = '\\0'; printf("%s%s", cnt++ ? " " : "", path); return; }\n    vis[r][c] = 1;\n    for (int k = 0; k < 4; k++) {\n        int nr = r + dr[k], nc = c + dcol[k];\n        if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc] && g[nr][nc] == 1) {\n            path[len] = dc[k]; dfs(nr, nc, len + 1);\n        }\n    }\n    vis[r][c] = 0;\n}\nint main(void) {\n    if (scanf("%d", &n) != 1) return 0;\n    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) scanf("%d", &g[i][j]);\n    if (g[0][0] == 1 && g[n-1][n-1] == 1) dfs(0, 0, 0);\n    if (cnt == 0) printf("NONE");\n    printf("\\n");\n    return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("NONE")\n`,
    },
    pairs: [
      [[1, 0, 0, 0], [1, 1, 0, 1], [1, 1, 0, 0], [0, 1, 1, 1]],
      [[1, 0], [1, 0]],
      [[1, 1], [1, 1]],
      [[0, 1], [1, 1]],
      [[1, 1, 1], [1, 0, 1], [1, 1, 1]],
      [[1, 1, 0], [0, 1, 1], [0, 0, 1]],
      [[1, 0, 1], [1, 1, 1], [0, 1, 1]],
      [[1, 1, 1], [0, 0, 0], [1, 1, 1]],
      [[1, 1, 1], [1, 1, 0], [0, 1, 1]],
      [[1, 0], [0, 1]],
    ],
    makeCase: (g) => ({ input: `${g.length}\n${g.map((r) => r.join(' ')).join('\n')}`, output: solveRatInMaze(g) }),
    explanations: ['Two paths: DDRDRR and DRDDRR.', 'Destination is blocked -> NONE.'],
  }),
];

module.exports = { intermediateMissingReqBatch6A };
