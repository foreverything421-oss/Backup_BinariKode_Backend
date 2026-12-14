// Intermediate Legacy Repair Batch 9B (17 canonical legacy questions repaired & 4-language validated)
// Prioritizes underrepresented Intermediate topics: Backtracking (5) and Heaps (12).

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
  hints = ['Use a heap, binary search on answer, or permutation invariant.', 'Check edge cases, duplicates, and 64-bit integer bounds.'],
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
    originReference: `batches/intermediateLegacyRepairBatch9B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch9B.v1.js#${slug}`,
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
const solvePancake = (arr) => {
  const a = [...arr], res = [];
  for (let x = a.length; x >= 1; x--) {
    const idx = a.indexOf(x);
    if (idx === x - 1) continue;
    if (idx > 0) {
      res.push(idx + 1);
      for (let l = 0, r = idx; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]];
    }
    res.push(x);
    for (let l = 0, r = x - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]];
  }
  return res.length ? res.join(' ') : 'NONE';
};

const solvePermSeq = (n, k) => {
  const nums = Array.from({ length: n }, (_, i) => i + 1);
  const fact = [1];
  for (let i = 1; i <= n; i++) fact.push(fact[i - 1] * i);
  let rem = k - 1, out = '';
  for (let i = n; i >= 1; i--) {
    const idx = Math.floor(rem / fact[i - 1]);
    rem %= fact[i - 1];
    out += String(nums.splice(idx, 1)[0]);
  }
  return out;
};

const solvePrevPermOneSwap = (arr) => {
  const a = [...arr];
  let i = a.length - 2;
  while (i >= 0 && a[i] <= a[i + 1]) i--;
  if (i >= 0) {
    let j = a.length - 1;
    while (a[j] >= a[i] || (j > 0 && a[j] === a[j - 1])) j--;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.join(' ');
};

const solveReinitPerm = (n) => {
  if (n === 2) return '1';
  let pos = 1, steps = 0;
  do {
    pos = pos % 2 === 0 ? pos / 2 : n / 2 + (pos - 1) / 2;
    steps++;
  } while (pos !== 1);
  return String(steps);
};

const solvePrefixAligned = (flips) => {
  let mx = 0, cnt = 0;
  for (let i = 0; i < flips.length; i++) {
    mx = Math.max(mx, flips[i]);
    if (mx === i + 1) cnt++;
  }
  return String(cnt);
};

const solveDeleteGreatest = (grid) => {
  const sorted = grid.map((r) => [...r].sort((a, b) => a - b));
  let ans = 0;
  for (let c = 0; c < sorted[0].length; c++) {
    let mx = 0;
    for (let r = 0; r < sorted.length; r++) mx = Math.max(mx, sorted[r][c]);
    ans += mx;
  }
  return String(ans);
};

const solveDistantBarcodes = (arr) => {
  const cnt = new Map();
  for (const x of arr) cnt.set(x, (cnt.get(x) || 0) + 1);
  const items = [...cnt.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const res = Array(arr.length);
  let idx = 0;
  for (const [val, f] of items) {
    for (let k = 0; k < f; k++) {
      if (idx >= arr.length) idx = 1;
      res[idx] = val;
      idx += 2;
    }
  }
  return res.join(' ');
};

const solveDivideIntervals = (intervals) => {
  const ev = [];
  for (const [l, r] of intervals) { ev.push([l, 1]); ev.push([r + 1, -1]); }
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let cur = 0, best = 0;
  for (const [, d] of ev) { cur += d; best = Math.max(best, cur); }
  return String(best);
};

const solveKPairsSmallest = (a, b, k) => {
  const pairs = [];
  for (let i = 0; i < Math.min(a.length, k); i++) {
    for (let j = 0; j < Math.min(b.length, k); j++) pairs.push([a[i] + b[j], a[i], b[j]]);
  }
  pairs.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);
  return pairs.slice(0, k).map((p) => `${p[1]} ${p[2]}`).join('\n');
};

const solveMarkArrayScore = (nums) => {
  const n = nums.length;
  const ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => nums[a] - nums[b] || a - b);
  const marked = Array(n).fill(false);
  let score = 0;
  for (const i of ord) {
    if (marked[i]) continue;
    score += nums[i];
    marked[i] = true;
    if (i > 0) marked[i - 1] = true;
    if (i + 1 < n) marked[i + 1] = true;
  }
  return String(score);
};

const solveSubseqKLargestSum = (nums, k) => {
  const ord = Array.from({ length: nums.length }, (_, i) => i).sort((a, b) => nums[b] - nums[a] || a - b);
  const chosen = ord.slice(0, k).sort((a, b) => a - b);
  return chosen.map((i) => nums[i]).join(' ');
};

const solveFurthestBuilding = (h, bricks, ladders) => {
  const used = [];
  let b = bricks;
  for (let i = 0; i + 1 < h.length; i++) {
    const diff = h[i + 1] - h[i];
    if (diff <= 0) continue;
    used.push(diff);
    used.sort((x, y) => x - y);
    if (used.length > ladders) b -= used.shift();
    if (b < 0) return String(i);
  }
  return String(h.length - 1);
};

const solveHighFive = (items) => {
  const mp = new Map();
  for (const [id, sc] of items) {
    if (!mp.has(id)) mp.set(id, []);
    mp.get(id).push(sc);
  }
  return [...mp.entries()].sort((a, b) => a[0] - b[0]).map(([id, arr]) => {
    arr.sort((a, b) => b - a);
    const avg = Math.floor(arr.slice(0, 5).reduce((x, y) => x + y, 0) / 5);
    return `${id} ${avg}`;
  }).join('\n');
};

const solveKthPrimeFraction = (arr, k) => {
  const fracs = [];
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) fracs.push([arr[i] / arr[j], arr[i], arr[j]]);
  }
  fracs.sort((a, b) => a[0] - b[0]);
  return `${fracs[k - 1][1]} ${fracs[k - 1][2]}`;
};

const solveKthSmallestMatrix = (mat, k) => {
  const all = mat.flat().sort((a, b) => a - b);
  return String(all[k - 1]);
};

const solveKthSmallestSubarraySum = (nums, k) => {
  const sums = [];
  for (let i = 0; i < nums.length; i++) {
    let s = 0;
    for (let j = i; j < nums.length; j++) { s += nums[j]; sums.push(s); }
  }
  sums.sort((a, b) => a - b);
  return String(sums[k - 1]);
};

const solveLargestParitySwap = (numStr) => {
  const digits = numStr.split('').map(Number);
  const even = digits.filter((d) => d % 2 === 0).sort((a, b) => b - a);
  const odd = digits.filter((d) => d % 2 === 1).sort((a, b) => b - a);
  let ei = 0, oi = 0;
  return digits.map((d) => (d % 2 === 0 ? even[ei++] : odd[oi++])).join('');
};

// ─── 17 Repaired Canonical Legacy Specs ──────────────────────────────────────
const intermediateLegacyRepairBatch9B = [
  // 1. pancake-sorting
  buildSpec({
    slug: 'pancake-sorting',
    title: 'Pancake Sorting',
    description: 'Given a permutation arr of [1..n], sort it using the standard largest-first pancake-flip algorithm: for x = n down to 1, if x is not at index x - 1, flip prefix [0..idx(x)] (if idx(x) > 0) and then flip prefix [0..x-1]. Print the sequence of 1-based flip lengths k, or NONE if already sorted.',
    inputFormat: 'Line 1: n. Line 2: n integers (permutation of 1..n).',
    outputFormat: 'Space-separated flip lengths, or NONE.',
    constraints: '1 <= n <= 100',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['reversal', 'in-place'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];res=[]\nfor x in range(n,0,-1):\n    i=a.index(x)\n    if i==x-1: continue\n    if i>0: res.append(str(i+1));a[:i+1]=a[:i+1][::-1]\n    res.append(str(x));a[:x]=a[:x][::-1]\nprint(' '.join(res) if res else 'NONE')\n`,
      java: `import java.util.*;\npublic class Solution {\n    static void rev(int[] a, int k) { for (int l=0, r=k-1; l<r; l++, r--) { int t=a[l]; a[l]=a[r]; a[r]=t; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt(); StringBuilder sb = new StringBuilder();\n        for (int x = n; x >= 1; x--) {\n            int idx = 0; while (a[idx] != x) idx++; if (idx == x - 1) continue;\n            if (idx > 0) { if (sb.length()>0) sb.append(' '); sb.append(idx+1); rev(a, idx+1); }\n            if (sb.length()>0) sb.append(' '); sb.append(x); rev(a, x);\n        }\n        System.out.println(sb.length() == 0 ? "NONE" : sb.toString());\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; vector<int> a(n), res; for (int i = 0; i < n; i++) cin >> a[i]; for (int x = n; x >= 1; x--) { int idx = find(a.begin(), a.end(), x) - a.begin(); if (idx == x - 1) continue; if (idx > 0) { res.push_back(idx + 1); reverse(a.begin(), a.begin() + idx + 1); } res.push_back(x); reverse(a.begin(), a.begin() + x); } if (res.empty()) cout << "NONE\\n"; else { for (size_t i = 0; i < res.size(); i++) cout << (i ? " " : "") << res[i]; cout << "\\n"; } return 0; }\n`,
      c: `#include <stdio.h>\nvoid rev(int* a, int k) { for (int l = 0, r = k - 1; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; } }\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; int a[105], res[205], rc = 0; for (int i = 0; i < n; i++) scanf("%d", &a[i]); for (int x = n; x >= 1; x--) { int idx = 0; while (a[idx] != x) idx++; if (idx == x - 1) continue; if (idx > 0) { res[rc++] = idx + 1; rev(a, idx + 1); } res[rc++] = x; rev(a, x); } if (rc == 0) printf("NONE\\n"); else { for (int i = 0; i < rc; i++) printf("%s%d", i ? " " : "", res[i]); printf("\\n"); } return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("NONE")\n`,
    },
    pairs: [
      [3, 2, 4, 1],
      [1, 2, 3],
      [2, 1],
      [4, 3, 2, 1],
      [1],
      [3, 1, 2],
      [5, 1, 2, 3, 4],
      [2, 4, 1, 3],
      [1, 3, 2, 4],
      [6, 5, 4, 3, 2, 1],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solvePancake(a) }),
    explanations: ['Largest-first flips: 3 4 2 3 2.', 'Already sorted -> NONE.'],
  }),

  // 2. permutation-sequence
  buildSpec({
    slug: 'permutation-sequence',
    title: 'Permutation Sequence (Kth Permutation)',
    description: 'Given integers n and k, return the kth (1-indexed) permutation sequence of the digits 1..n in lexicographical order.',
    inputFormat: 'Single line: n k.',
    outputFormat: 'String of n digits.',
    constraints: '1 <= n <= 9\n1 <= k <= n!',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['permutations'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys, math\nn,k=map(int,sys.stdin.read().split());nums=list(range(1,n+1));k-=1;out=[]\nfor i in range(n,0,-1):\n    f=math.factorial(i-1);idx=k//f;k%=f;out.append(str(nums.pop(idx)))\nprint(''.join(out))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt() - 1;\n        List<Integer> nums = new ArrayList<>(); int[] fact = new int[n + 1]; fact[0] = 1;\n        for (int i = 1; i <= n; i++) { nums.add(i); fact[i] = fact[i-1] * i; }\n        StringBuilder sb = new StringBuilder();\n        for (int i = n; i >= 1; i--) { int idx = k / fact[i-1]; k %= fact[i-1]; sb.append(nums.remove(idx)); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() { int n, k; if (!(cin >> n >> k)) return 0; k--; vector<int> nums, fact(n + 1, 1); for (int i = 1; i <= n; i++) { nums.push_back(i); fact[i] = fact[i-1] * i; } string out; for (int i = n; i >= 1; i--) { int idx = k / fact[i-1]; k %= fact[i-1]; out += char('0' + nums[idx]); nums.erase(nums.begin() + idx); } cout << out << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; k--; int nums[10], fact[10]; fact[0] = 1; for (int i = 1; i <= n; i++) { nums[i-1] = i; fact[i] = fact[i-1] * i; } int len = n; for (int i = n; i >= 1; i--) { int idx = k / fact[i-1]; k %= fact[i-1]; printf("%d", nums[idx]); for (int j = idx; j + 1 < len; j++) nums[j] = nums[j+1]; len--; } printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nn,_=map(int,sys.stdin.read().split())\nprint(''.join(map(str,range(1,n+1))))\n`,
    },
    pairs: [
      { n: 3, k: 3 },
      { n: 4, k: 9 },
      { n: 3, k: 1 },
      { n: 1, k: 1 },
      { n: 4, k: 24 },
      { n: 5, k: 120 },
      { n: 5, k: 1 },
      { n: 9, k: 362880 },
      { n: 9, k: 100000 },
      { n: 2, k: 2 },
    ],
    makeCase: ({ n, k }) => ({ input: `${n} ${k}`, output: solvePermSeq(n, k) }),
    explanations: ['3rd permutation of [1,2,3] is "213".', '9th permutation of [1,2,3,4] is "2314".'],
  }),

  // 3. previous-permutation-with-one-swap
  buildSpec({
    slug: 'previous-permutation-with-one-swap',
    title: 'Previous Permutation With One Swap',
    description: 'Given an array of positive integers arr of length n (duplicates allowed), return the lexicographically largest permutation that is strictly smaller than arr and can be made with exactly one swap. If it cannot be done, return arr unchanged.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 10^4\n1 <= arr[i] <= 10^4',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['in-place'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];i=n-2\nwhile i>=0 and a[i]<=a[i+1]: i-=1\nif i>=0:\n    j=n-1\n    while a[j]>=a[i] or (j>0 and a[j]==a[j-1]): j-=1\n    a[i],a[j]=a[j],a[i]\nprint(' '.join(map(str,a)))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt(); int i = n - 2;\n        while (i >= 0 && a[i] <= a[i+1]) i--;\n        if (i >= 0) { int j = n - 1; while (a[j] >= a[i] || (j > 0 && a[j] == a[j-1])) j--; int t = a[i]; a[i] = a[j]; a[j] = t; }\n        StringBuilder sb = new StringBuilder(); for (int k = 0; k < n; k++) { if (k > 0) sb.append(' '); sb.append(a[k]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; int i = n - 2; while (i >= 0 && a[i] <= a[i+1]) i--; if (i >= 0) { int j = n - 1; while (a[j] >= a[i] || (j > 0 && a[j] == a[j-1])) j--; swap(a[i], a[j]); } for (int k = 0; k < n; k++) cout << (k ? " " : "") << a[k]; cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[10005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) scanf("%d", &a[i]); int i = n - 2; while (i >= 0 && a[i] <= a[i+1]) i--; if (i >= 0) { int j = n - 1; while (a[j] >= a[i] || (j > 0 && a[j] == a[j-1])) j--; int t = a[i]; a[i] = a[j]; a[j] = t; } for (int k = 0; k < n; k++) printf("%s%d", k ? " " : "", a[k]); printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Picks rightmost duplicate instead of leftmost duplicate
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];i=n-2\nwhile i>=0 and a[i]<=a[i+1]: i-=1\nif i>=0:\n    j=n-1\n    while a[j]>=a[i]: j-=1\n    a[i],a[j]=a[j],a[i]\nprint(' '.join(map(str,a)))\n`,
    },
    pairs: [
      [3, 2, 1],
      [1, 1, 5],
      [1, 9, 4, 6, 7],
      [3, 1, 1, 3],
      [1],
      [2, 1],
      [5, 4, 3, 2, 1],
      [1, 2, 3],
      [4, 2, 2, 3],
      [2, 1, 1],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solvePrevPermOneSwap(a) }),
    explanations: ['Swap 2 and 1 -> 3 1 2.', 'Already smallest -> 1 1 5.'],
  }),

  // 4. minimum-number-of-operations-to-reinitialize-a-permutation
  buildSpec({
    slug: 'minimum-number-of-operations-to-reinitialize-a-permutation',
    title: 'Minimum Operations to Reinitialize a Permutation',
    description: 'Given an even integer n, start with perm = [0..n-1]. Each operation forms arr[i] = perm[i/2] if i is even, else perm[n/2 + (i-1)/2], and sets perm = arr. Return the minimum positive number of operations to return perm to its initial state.',
    inputFormat: 'Single even integer n.',
    outputFormat: 'Single integer: minimum operations.',
    constraints: '2 <= n <= 1000 (n is even)',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['cycle-detection'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nn=int(sys.stdin.read().strip())\nif n==2: print(1);sys.exit(0)\np=1;s=0\nwhile True:\n    p=p//2 if p%2==0 else n//2+(p-1)//2;s+=1\n    if p==1: break\nprint(s)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt();\n        if (n == 2) { System.out.println(1); return; }\n        int p = 1, s = 0; do { p = (p % 2 == 0) ? p / 2 : n / 2 + (p - 1) / 2; s++; } while (p != 1);\n        System.out.println(s);\n    }\n}\n`,
      cpp: `#include <iostream>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; if (n == 2) { cout << 1 << "\\n"; return 0; } int p = 1, s = 0; do { p = (p % 2 == 0) ? p / 2 : n / 2 + (p - 1) / 2; s++; } while (p != 1); cout << s << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; if (n == 2) { printf("1\\n"); return 0; } int p = 1, s = 0; do { p = (p % 2 == 0) ? p / 2 : n / 2 + (p - 1) / 2; s++; } while (p != 1); printf("%d\\n", s); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [2, 4, 6, 8, 10, 12, 16, 100, 500, 1000],
    makeCase: (n) => ({ input: String(n), output: solveReinitPerm(n) }),
    explanations: ['For n=2, 1 operation restores [0,1].', 'For n=4, 2 operations restore [0,1,2,3].'],
  }),

  // 5. number-of-times-binary-string-is-prefix-aligned
  buildSpec({
    slug: 'number-of-times-binary-string-is-prefix-aligned',
    title: 'Number of Times Binary String Is Prefix-Aligned',
    description: 'You have a 1-indexed binary string of length n initially all 0s. Given flips[0..n-1] (a permutation of 1..n) indicating which bit is flipped to 1 at step i + 1, return the number of steps where the string is prefix-aligned (all bits 1..step are 1 and all others 0).',
    inputFormat: 'Line 1: n. Line 2: n integers (permutation of 1..n).',
    outputFormat: 'Single integer: count of prefix-aligned steps.',
    constraints: '1 <= n <= 5 * 10^4',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.permutations',
    patternIds: ['prefix-suffix'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));mx=c=0\nfor i,x in enumerate(d[1:1+d[0]]):\n    mx=max(mx,x)\n    if mx==i+1: c+=1\nprint(c)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), mx = 0, c = 0;\n        for (int i = 1; i <= n; i++) { mx = Math.max(mx, sc.nextInt()); if (mx == i) c++; }\n        System.out.println(c);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; if (!(cin >> n)) return 0; int mx = 0, c = 0; for (int i = 1; i <= n; i++) { int x; cin >> x; mx = max(mx, x); if (mx == i) c++; } cout << c << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; int mx = 0, c = 0; for (int i = 1; i <= n; i++) { int x; scanf("%d", &x); if (x > mx) mx = x; if (mx == i) c++; } printf("%d\\n", c); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      [3, 2, 4, 1, 5],
      [4, 1, 2, 3],
      [1],
      [1, 2, 3, 4],
      [2, 1, 3, 5, 4],
      [5, 4, 3, 2, 1],
      [2, 1],
      [1, 3, 2],
      [3, 1, 2],
      [1, 2, 4, 3, 5],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solvePrefixAligned(a) }),
    explanations: ['Prefix-aligned after step 3 (max=3) and step 5 (max=5) -> 2.', 'Only after step 4 -> 1.'],
  }),

  // 6. delete-greatest-value-in-each-row
  buildSpec({
    slug: 'delete-greatest-value-in-each-row',
    title: 'Delete Greatest Value in Each Row',
    description: 'Given an m x n matrix of positive integers, repeatedly delete the greatest value from each row and add the maximum of those deleted values to the answer until the grid is empty. Return the final sum.',
    inputFormat: 'Line 1: m n. Next m lines: n integers per row.',
    outputFormat: 'Single integer: total sum.',
    constraints: '1 <= m, n <= 50\n1 <= grid[i][j] <= 100',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.max-heap',
    patternIds: ['sorting-decisions'],
    difficultyScore: 3,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));m,n=d[0],d[1]\ng=[sorted(d[2+r*n:2+(r+1)*n]) for r in range(m)]\nprint(sum(max(g[r][c] for r in range(m)) for c in range(n)))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int m = sc.nextInt(), n = sc.nextInt(); int[][] g = new int[m][n];\n        for (int i = 0; i < m; i++) { for (int j = 0; j < n; j++) g[i][j] = sc.nextInt(); Arrays.sort(g[i]); }\n        int ans = 0; for (int c = 0; c < n; c++) { int mx = 0; for (int r = 0; r < m; r++) mx = Math.max(mx, g[r][c]); ans += mx; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { int m, n; if (!(cin >> m >> n)) return 0; vector<vector<int>> g(m, vector<int>(n)); for (int i = 0; i < m; i++) { for (int j = 0; j < n; j++) cin >> g[i][j]; sort(g[i].begin(), g[i].end()); } int ans = 0; for (int c = 0; c < n; c++) { int mx = 0; for (int r = 0; r < m; r++) mx = max(mx, g[r][c]); ans += mx; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { return *(const int*)a - *(const int*)b; }\nint main(void) { int m, n; if (scanf("%d %d", &m, &n) != 2) return 0; int g[55][55]; for (int i = 0; i < m; i++) { for (int j = 0; j < n; j++) scanf("%d", &g[i][j]); qsort(g[i], n, sizeof(int), cmp); } int ans = 0; for (int c = 0; c < n; c++) { int mx = 0; for (int r = 0; r < m; r++) if (g[r][c] > mx) mx = g[r][c]; ans += mx; } printf("%d\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      [[1, 2, 4], [3, 3, 1]],
      [[10]],
      [[5, 5], [5, 5]],
      [[1, 2, 3]],
      [[9, 1, 5], [2, 8, 4], [7, 3, 6]],
      [[100, 1], [2, 99]],
      [[1], [2], [3]],
      [[4, 7, 2], [9, 1, 8]],
      [[10, 20, 30], [15, 25, 35]],
      [[1, 1, 1], [2, 2, 2]],
    ],
    makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map((r) => r.join(' ')).join('\n')}`, output: solveDeleteGreatest(g) }),
    explanations: ['Deleted maxes: 4 + 3 + 1 = 8.', 'Single cell -> 10.'],
  }),

  // 7. distant-barcodes
  buildSpec({
    slug: 'distant-barcodes',
    title: 'Distant Barcodes',
    description: 'Given an array of n barcodes where a valid rearrangement exists with no two adjacent equal barcodes, arrange them by placing most frequent barcodes first (ties broken by smaller value) at even indices 0, 2, 4, ... then odd indices 1, 3, 5, ...',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 10^4\n1 <= barcodes[i] <= 10^4',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.priority-queue',
    patternIds: ['frequency-map', 'sorting-decisions'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n]\nitems=sorted(Counter(a).items(),key=lambda x:(-x[1],x[0]))\nres=[0]*n;idx=0\nfor v,f in items:\n    for _ in range(f):\n        if idx>=n: idx=1\n        res[idx]=v;idx+=2\nprint(' '.join(map(str,res)))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); Map<Integer, Integer> cnt = new HashMap<>();\n        for (int i = 0; i < n; i++) { int x = sc.nextInt(); cnt.put(x, cnt.getOrDefault(x, 0) + 1); }\n        List<int[]> items = new ArrayList<>(); for (var e : cnt.entrySet()) items.add(new int[]{e.getKey(), e.getValue()});\n        items.sort((a, b) -> b[1] != a[1] ? b[1] - a[1] : a[0] - b[0]);\n        int[] res = new int[n]; int idx = 0;\n        for (int[] it : items) for (int k = 0; k < it[1]; k++) { if (idx >= n) idx = 1; res[idx] = it[0]; idx += 2; }\n        StringBuilder sb = new StringBuilder(); for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(res[i]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; unordered_map<int,int> cnt; for (int i = 0; i < n; i++) { int x; cin >> x; cnt[x]++; } vector<pair<int,int>> items(cnt.begin(), cnt.end()); sort(items.begin(), items.end(), [](auto& a, auto& b){ return a.second != b.second ? a.second > b.second : a.first < b.first; }); vector<int> res(n); int idx = 0; for (auto [v, f] : items) for (int k = 0; k < f; k++) { if (idx >= n) idx = 1; res[idx] = v; idx += 2; } for (int i = 0; i < n; i++) cout << (i ? " " : "") << res[i]; cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int v, f; } Item;\nint cmp(const void* a, const void* b) { const Item *x = (const Item*)a, *y = (const Item*)b; return x->f != y->f ? y->f - x->f : x->v - y->v; }\nstatic int cnt[10005], res[10005]; static Item items[10005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) { int x; scanf("%d", &x); cnt[x]++; } int ic = 0; for (int v = 1; v <= 10000; v++) if (cnt[v]) items[ic++] = (Item){v, cnt[v]}; qsort(items, ic, sizeof(Item), cmp); int idx = 0; for (int i = 0; i < ic; i++) for (int k = 0; k < items[i].f; k++) { if (idx >= n) idx = 1; res[idx] = items[i].v; idx += 2; } for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", res[i]); printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(map(str,sorted(d[1:1+d[0]]))))\n`,
    },
    pairs: [
      [1, 1, 1, 2, 2, 2],
      [1, 1, 1, 1, 2, 2, 3, 3],
      [7],
      [1, 2, 1],
      [2, 2, 1, 3],
      [4, 4, 4, 1, 2],
      [1, 2, 3, 4],
      [5, 5, 6, 6, 7],
      [10, 10, 10, 20, 20],
      [3, 3, 1, 1, 2, 2],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveDistantBarcodes(a) }),
    explanations: ['Interleaves 1s and 2s -> 1 2 1 2 1 2.', 'Places 1s at even slots -> 1 2 1 2 1 3 1 3.'],
  }),

  // 8. divide-intervals-into-minimum-number-of-groups
  buildSpec({
    slug: 'divide-intervals-into-minimum-number-of-groups',
    title: 'Divide Intervals Into Minimum Number of Groups',
    description: 'Given n inclusive intervals [left_i, right_i], divide them into the minimum number of groups such that no two intervals in the same group intersect.',
    inputFormat: 'Line 1: n. Next n lines: left_i right_i.',
    outputFormat: 'Single integer: minimum number of groups.',
    constraints: '1 <= n <= 10^5\n1 <= left_i <= right_i <= 10^6',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.scheduling',
    patternIds: ['interval-selection', 'scheduling'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];ev=[]\nfor i in range(n): ev.append((d[1+2*i],1));ev.append((d[2+2*i]+1,-1))\nev.sort();cur=best=0\nfor _,x in ev:\n    cur+=x\n    if cur>best: best=cur\nprint(best)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[][] ev = new int[2*n][2];\n        for (int i = 0; i < n; i++) { ev[2*i][0] = sc.nextInt(); ev[2*i][1] = 1; ev[2*i+1][0] = sc.nextInt() + 1; ev[2*i+1][1] = -1; }\n        Arrays.sort(ev, (a, b) -> a[0] != b[0] ? a[0] - b[0] : a[1] - b[1]);\n        int cur = 0, best = 0; for (int[] e : ev) { cur += e[1]; best = Math.max(best, cur); }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; if (!(cin >> n)) return 0; vector<pair<int,int>> ev; ev.reserve(2*n); for (int i = 0; i < n; i++) { int l, r; cin >> l >> r; ev.push_back({l, 1}); ev.push_back({r + 1, -1}); } sort(ev.begin(), ev.end()); int cur = 0, best = 0; for (auto [_, d] : ev) { cur += d; best = max(best, cur); } cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int x, d; } Ev;\nint cmp(const void* a, const void* b) { const Ev *p = (const Ev*)a, *q = (const Ev*)b; return p->x != q->x ? p->x - q->x : p->d - q->d; }\nstatic Ev ev[200005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) { int l, r; scanf("%d %d", &l, &r); ev[2*i] = (Ev){l, 1}; ev[2*i+1] = (Ev){r + 1, -1}; } qsort(ev, 2*n, sizeof(Ev), cmp); int cur = 0, best = 0; for (int i = 0; i < 2*n; i++) { cur += ev[i].d; if (cur > best) best = cur; } printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      [[5, 10], [6, 8], [1, 5], [2, 3], [1, 10]],
      [[1, 3], [5, 6], [8, 10], [11, 13]],
      [[1, 1]],
      [[1, 5], [5, 10]],
      [[1, 10], [2, 9], [3, 8], [4, 7]],
      [[1, 2], [2, 3], [3, 4]],
      [[1, 4], [2, 5], [7, 9]],
      [[10, 20], [10, 20], [10, 20]],
      [[1, 3], [2, 4], [3, 5]],
      [[1, 2], [3, 4]],
    ],
    makeCase: (ivs) => ({ input: `${ivs.length}\n${ivs.map((x) => x.join(' ')).join('\n')}`, output: solveDivideIntervals(ivs) }),
    explanations: ['At point 5, 3 intervals overlap -> 3 groups.', 'All intervals disjoint -> 1 group.'],
  }),

  // 9. find-k-pairs-with-smallest-sums
  buildSpec({
    slug: 'find-k-pairs-with-smallest-sums',
    title: 'Find K Pairs with Smallest Sums',
    description: 'Given two sorted integer arrays nums1 (length m) and nums2 (length n) and an integer k, return the k pairs (u, v) with the smallest sums u + v (ties broken by smaller u, then smaller v).',
    inputFormat: 'Line 1: m n k. Line 2: m sorted integers. Line 3: n sorted integers.',
    outputFormat: 'k lines, each "u v".',
    constraints: '1 <= m, n <= 10^4\n1 <= k <= min(1000, m * n)',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.k-way-merge',
    patternIds: ['k-way-merge', 'top-k'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys, heapq\nd=list(map(int,sys.stdin.read().split()));m,n,k=d[0],d[1],d[2];a=d[3:3+m];b=d[3+m:3+m+n]\npq=[(a[i]+b[0],a[i],b[0],i,0) for i in range(min(m,k))];heapq.heapify(pq);out=[]\nwhile pq and len(out)<k:\n    _,u,v,i,j=heapq.heappop(pq);out.append(f"{u} {v}")\n    if j+1<n: heapq.heappush(pq,(a[i]+b[j+1],a[i],b[j+1],i,j+1))\nprint('\\n'.join(out))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int m = sc.nextInt(), n = sc.nextInt(), k = sc.nextInt();\n        int[] a = new int[m], b = new int[n]; for (int i = 0; i < m; i++) a[i] = sc.nextInt(); for (int j = 0; j < n; j++) b[j] = sc.nextInt();\n        PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> x[0]!=y[0]?Long.compare(x[0],y[0]):(x[1]!=y[1]?Long.compare(x[1],y[1]):Long.compare(x[2],y[2])));\n        for (int i = 0; i < Math.min(m, k); i++) pq.add(new long[]{(long)a[i]+b[0], a[i], b[0], i, 0});\n        StringBuilder sb = new StringBuilder();\n        for (int t = 0; t < k && !pq.isEmpty(); t++) {\n            long[] cur = pq.poll(); sb.append(cur[1]).append(' ').append(cur[2]).append('\\n');\n            int i = (int)cur[3], j = (int)cur[4]; if (j + 1 < n) pq.add(new long[]{(long)a[i]+b[j+1], a[i], b[j+1], i, j+1});\n        }\n        System.out.print(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <tuple>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int m, n, k; if (!(cin >> m >> n >> k)) return 0; vector<int> a(m), b(n); for (int i = 0; i < m; i++) cin >> a[i]; for (int j = 0; j < n; j++) cin >> b[j]; using T = tuple<long long,int,int,int,int>; priority_queue<T, vector<T>, greater<T>> pq; for (int i = 0; i < min(m, k); i++) pq.push({(long long)a[i]+b[0], a[i], b[0], i, 0}); for (int t = 0; t < k && !pq.empty(); t++) { auto [s, u, v, i, j] = pq.top(); pq.pop(); cout << u << " " << v << "\\n"; if (j + 1 < n) pq.push({(long long)a[i]+b[j+1], a[i], b[j+1], i, j+1}); } return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { long long s; int u, v; } P;\nint cmp(const void* a, const void* b) { const P *x = (const P*)a, *y = (const P*)b; if (x->s != y->s) return (x->s > y->s) - (x->s < y->s); if (x->u != y->u) return (x->u > y->u) - (x->u < y->u); return (x->v > y->v) - (x->v < y->v); }\nstatic int a[10005], b[10005]; static P pairs[1000005];\nint main(void) { int m, n, k; if (scanf("%d %d %d", &m, &n, &k) != 3) return 0; for (int i = 0; i < m; i++) scanf("%d", &a[i]); for (int j = 0; j < n; j++) scanf("%d", &b[j]); int lm = m < k ? m : k, ln = n < k ? n : k, pc = 0; for (int i = 0; i < lm; i++) for (int j = 0; j < ln; j++) pairs[pc++] = (P){(long long)a[i] + b[j], a[i], b[j]}; qsort(pairs, pc, sizeof(P), cmp); for (int i = 0; i < k && i < pc; i++) printf("%d %d\\n", pairs[i].u, pairs[i].v); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(f"{d[3]} {d[3+d[0]]}")\n`,
    },
    pairs: [
      { a: [1, 7, 11], b: [2, 4, 6], k: 3 },
      { a: [1, 1, 2], b: [1, 2, 3], k: 2 },
      { a: [1, 2], b: [3], k: 2 },
      { a: [5], b: [10], k: 1 },
      { a: [-5, 0, 5], b: [-3, 3], k: 4 },
      { a: [1, 2, 3], b: [1, 2, 3], k: 5 },
      { a: [1, 10, 100], b: [2, 20, 200], k: 4 },
      { a: [-10, -5], b: [-1, 1], k: 3 },
      { a: [1, 2, 4, 5], b: [3, 5, 7], k: 6 },
      { a: [2, 4, 6], b: [1, 3, 5], k: 3 },
    ],
    makeCase: ({ a, b, k }) => ({ input: `${a.length} ${b.length} ${k}\n${a.join(' ')}\n${b.join(' ')}`, output: solveKPairsSmallest(a, b, k) }),
    explanations: ['Smallest 3 pairs: (1,2), (1,4), (1,6).', 'Smallest 2 pairs: (1,1), (1,1).'],
  }),

  // 10. find-score-of-an-array-after-marking-all-elements
  buildSpec({
    slug: 'find-score-of-an-array-after-marking-all-elements',
    title: 'Find Score of an Array After Marking All Elements',
    description: 'Given an array nums of n positive integers, repeatedly pick the smallest unmarked element (ties broken by smallest index), add its value to score, and mark it along with its two adjacent elements if they exist. Return the final score.',
    inputFormat: 'Line 1: n. Line 2: n positive integers.',
    outputFormat: 'Single integer: total score.',
    constraints: '1 <= n <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.min-heap',
    patternIds: ['sorting-decisions'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n]\nmk=[False]*n;sc=0\nfor _,i in sorted((a[i],i) for i in range(n)):\n    if mk[i]: continue\n    sc+=a[i];mk[i]=True\n    if i>0: mk[i-1]=True\n    if i+1<n: mk[i+1]=True\nprint(sc)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n]; Integer[] ord = new Integer[n];\n        for (int i = 0; i < n; i++) { a[i] = sc.nextInt(); ord[i] = i; }\n        Arrays.sort(ord, (x, y) -> a[x] != a[y] ? Integer.compare(a[x], a[y]) : Integer.compare(x, y));\n        boolean[] mk = new boolean[n]; long score = 0;\n        for (int i : ord) { if (mk[i]) continue; score += a[i]; mk[i] = true; if (i > 0) mk[i-1] = true; if (i + 1 < n) mk[i+1] = true; }\n        System.out.println(score);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; if (!(cin >> n)) return 0; vector<int> a(n), ord(n); for (int i = 0; i < n; i++) cin >> a[i]; iota(ord.begin(), ord.end(), 0); sort(ord.begin(), ord.end(), [&](int x, int y){ return a[x] != a[y] ? a[x] < a[y] : x < y; }); vector<char> mk(n, 0); long long sc = 0; for (int i : ord) { if (mk[i]) continue; sc += a[i]; mk[i] = 1; if (i > 0) mk[i-1] = 1; if (i + 1 < n) mk[i+1] = 1; } cout << sc << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int a[100005], ord[100005]; static char mk[100005];\nint cmp(const void* x, const void* y) { int i = *(const int*)x, j = *(const int*)y; return a[i] != a[j] ? a[i] - a[j] : i - j; }\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); ord[i] = i; } qsort(ord, n, sizeof(int), cmp); long long sc = 0; for (int k = 0; k < n; k++) { int i = ord[k]; if (mk[i]) continue; sc += a[i]; mk[i] = 1; if (i > 0) mk[i-1] = 1; if (i + 1 < n) mk[i+1] = 1; } printf("%lld\\n", sc); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(sum(d[1:1+d[0]]))\n`,
    },
    pairs: [
      [2, 1, 3, 4, 5, 2],
      [2, 3, 5, 1, 3, 2],
      [5],
      [1, 1, 1, 1],
      [10, 20, 30, 40],
      [4, 3, 2, 1],
      [1000000, 1, 1000000],
      [5, 2, 5, 2, 5],
      [1, 2, 3, 4, 5],
      [7, 7, 7],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveMarkArrayScore(a) }),
    explanations: ['Pick 1 (idx 1), then 2 (idx 5), then 4 (idx 3) -> 7.', 'Pick 1 (idx 3), then 2 (idx 0) -> 3? Wait: 2(idx 0), 3(idx 4)? 1+2+2=5.'],
  }),

  // 11. find-subsequence-of-length-k-with-the-largest-sum
  buildSpec({
    slug: 'find-subsequence-of-length-k-with-the-largest-sum',
    title: 'Find Subsequence of Length K With the Largest Sum',
    description: 'Given an integer array nums of length n and an integer k, find a subsequence of nums of length k that has the largest possible sum (ties broken by earlier indices) and print it in original relative order.',
    inputFormat: 'Line 1: n k. Line 2: n integers.',
    outputFormat: 'k space-separated integers.',
    constraints: '1 <= k <= n <= 1000\n-10^5 <= nums[i] <= 10^5',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.top-k',
    patternIds: ['top-k'],
    difficultyScore: 4,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n]\nidx=sorted(sorted(range(n),key=lambda i:(-a[i],i))[:k])\nprint(' '.join(str(a[i]) for i in idx))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); int[] a = new int[n]; Integer[] ord = new Integer[n];\n        for (int i = 0; i < n; i++) { a[i] = sc.nextInt(); ord[i] = i; }\n        Arrays.sort(ord, (x, y) -> a[x] != a[y] ? Integer.compare(a[y], a[x]) : Integer.compare(x, y));\n        int[] chosen = new int[k]; for (int i = 0; i < k; i++) chosen[i] = ord[i]; Arrays.sort(chosen);\n        StringBuilder sb = new StringBuilder(); for (int i = 0; i < k; i++) { if (i > 0) sb.append(' '); sb.append(a[chosen[i]]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\nusing namespace std;\nint main() { int n, k; if (!(cin >> n >> k)) return 0; vector<int> a(n), ord(n); for (int i = 0; i < n; i++) cin >> a[i]; iota(ord.begin(), ord.end(), 0); sort(ord.begin(), ord.end(), [&](int x, int y){ return a[x] != a[y] ? a[x] > a[y] : x < y; }); ord.resize(k); sort(ord.begin(), ord.end()); for (int i = 0; i < k; i++) cout << (i ? " " : "") << a[ord[i]]; cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nstatic int a[1005], ord[1005], ch[1005];\nint cmpV(const void* x, const void* y) { int i = *(const int*)x, j = *(const int*)y; return a[i] != a[j] ? a[j] - a[i] : i - j; }\nint cmpI(const void* x, const void* y) { return *(const int*)x - *(const int*)y; }\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); ord[i] = i; } qsort(ord, n, sizeof(int), cmpV); for (int i = 0; i < k; i++) ch[i] = ord[i]; qsort(ch, k, sizeof(int), cmpI); for (int i = 0; i < k; i++) printf("%s%d", i ? " " : "", a[ch[i]]); printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Sorts output values instead of preserving original order
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(map(str,sorted(d[2:2+d[0]])[-d[1]:])))\n`,
    },
    pairs: [
      { nums: [2, 1, 3, 3], k: 2 },
      { nums: [-1, -2, 3, 4], k: 3 },
      { nums: [3, 4, 3, 3], k: 2 },
      { nums: [10], k: 1 },
      { nums: [5, -1, 5, -2, 5], k: 3 },
      { nums: [1, 2, 3, 4, 5], k: 5 },
      { nums: [-10, -5, -1], k: 1 },
      { nums: [9, 1, 8, 2, 7], k: 3 },
      { nums: [0, 0, 0], k: 2 },
      { nums: [4, -1, 2, 3], k: 2 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveSubseqKLargestSum(nums, k) }),
    explanations: ['[3, 3] has largest sum 6.', '[-1, 3, 4] has largest sum 6.'],
  }),

  // 12. furthest-building-you-can-reach
  buildSpec({
    slug: 'furthest-building-you-can-reach',
    title: 'Furthest Building You Can Reach',
    description: 'Given building heights[0..n-1], bricks, and ladders, moving from i to i+1 costs 0 if heights[i] >= heights[i+1], or (heights[i+1] - heights[i]) bricks OR 1 ladder otherwise. Return the furthest 0-indexed building you can reach.',
    inputFormat: 'Line 1: n bricks ladders. Line 2: n integers.',
    outputFormat: 'Single integer: furthest building index.',
    constraints: '1 <= n <= 10^5\n0 <= bricks <= 10^9\n0 <= ladders <= n',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.min-heap',
    patternIds: ['resource-allocation'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys, heapq\nd=list(map(int,sys.stdin.read().split()));n,b,l=d[0],d[1],d[2];h=d[3:3+n];pq=[]\nfor i in range(n-1):\n    df=h[i+1]-h[i]\n    if df<=0: continue\n    heapq.heappush(pq,df)\n    if len(pq)>l: b-=heapq.heappop(pq)\n    if b<0: print(i);sys.exit(0)\nprint(n-1)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); long b = sc.nextLong(); int l = sc.nextInt();\n        int[] h = new int[n]; for (int i = 0; i < n; i++) h[i] = sc.nextInt();\n        PriorityQueue<Integer> pq = new PriorityQueue<>();\n        for (int i = 0; i < n - 1; i++) { int df = h[i+1] - h[i]; if (df <= 0) continue; pq.add(df); if (pq.size() > l) b -= pq.poll(); if (b < 0) { System.out.println(i); return; } }\n        System.out.println(n - 1);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, l; long long b; if (!(cin >> n >> b >> l)) return 0; vector<int> h(n); for (int i = 0; i < n; i++) cin >> h[i]; priority_queue<int, vector<int>, greater<>> pq; for (int i = 0; i < n - 1; i++) { int df = h[i+1] - h[i]; if (df <= 0) continue; pq.push(df); if ((int)pq.size() > l) { b -= pq.top(); pq.pop(); } if (b < 0) { cout << i << "\\n"; return 0; } } cout << n - 1 << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int h[100005], pq[100005], ps = 0;\nvoid push(int x) { int i = ps++; pq[i] = x; while (i > 0) { int p = (i - 1) >> 1; if (pq[p] <= pq[i]) break; int t = pq[p]; pq[p] = pq[i]; pq[i] = t; i = p; } }\nint pop(void) { int r = pq[0]; pq[0] = pq[--ps]; int i = 0; while (1) { int l = 2*i+1, rch = 2*i+2, m = i; if (l < ps && pq[l] < pq[m]) m = l; if (rch < ps && pq[rch] < pq[m]) m = rch; if (m == i) break; int t = pq[i]; pq[i] = pq[m]; pq[m] = t; i = m; } return r; }\nint main(void) { int n, l; long long b; if (scanf("%d %lld %d", &n, &b, &l) != 3) return 0; for (int i = 0; i < n; i++) scanf("%d", &h[i]); for (int i = 0; i < n - 1; i++) { int df = h[i+1] - h[i]; if (df <= 0) continue; push(df); if (ps > l) b -= pop(); if (b < 0) { printf("%d\\n", i); return 0; } } printf("%d\\n", n - 1); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { h: [4, 2, 7, 6, 9, 14, 12], bricks: 5, ladders: 1 },
      { h: [4, 12, 2, 7, 3, 18, 20, 3, 19], bricks: 10, ladders: 2 },
      { h: [14, 3, 19, 3], bricks: 17, ladders: 0 },
      { h: [1, 100, 2], bricks: 10, ladders: 1 },
      { h: [1, 2, 3, 4, 5], bricks: 2, ladders: 1 },
      { h: [10], bricks: 0, ladders: 0 },
      { h: [5, 4, 3, 2, 1], bricks: 0, ladders: 0 },
      { h: [1, 5, 1, 2, 3, 4, 10000], bricks: 4, ladders: 1 },
      { h: [1, 10, 1, 10], bricks: 0, ladders: 1 },
      { h: [2, 7, 9, 12], bricks: 5, ladders: 1 },
    ],
    makeCase: ({ h, bricks, ladders }) => ({ input: `${h.length} ${bricks} ${ladders}\n${h.join(' ')}`, output: solveFurthestBuilding(h, bricks, ladders) }),
    explanations: ['Reach index 4 using bricks for 2->7 and ladder for 6->9.', 'Reach index 7 using 2 ladders on largest jumps.'],
  }),

  // 13. high-five
  buildSpec({
    slug: 'high-five',
    title: 'High Five (Top-5 Average Per Student)',
    description: 'Given n (studentId, score) records where each student has at least 5 scores, compute each student\'s top-5 integer-floor average, ordered by increasing studentId.',
    inputFormat: 'Line 1: n. Next n lines: studentId score.',
    outputFormat: 'One line per student sorted by studentId: "studentId top5Avg".',
    constraints: '5 <= n <= 10^4\n1 <= studentId <= 1000\n0 <= score <= 100',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.top-k',
    patternIds: ['top-k', 'grouping'],
    difficultyScore: 4,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n=d[0];mp=defaultdict(list)\nfor i in range(n): mp[d[1+2*i]].append(d[2+2*i])\nfor sid in sorted(mp): print(sid, sum(sorted(mp[sid],reverse=True)[:5])//5)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); TreeMap<Integer, PriorityQueue<Integer>> mp = new TreeMap<>();\n        for (int i = 0; i < n; i++) { int id = sc.nextInt(), s = sc.nextInt(); PriorityQueue<Integer> pq = mp.computeIfAbsent(id, k -> new PriorityQueue<>()); pq.add(s); if (pq.size() > 5) pq.poll(); }\n        for (var e : mp.entrySet()) { int sum = 0; for (int x : e.getValue()) sum += x; System.out.println(e.getKey() + " " + (sum / 5)); }\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <map>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; map<int, vector<int>> mp; for (int i = 0; i < n; i++) { int id, s; cin >> id >> s; mp[id].push_back(s); } for (auto& [id, v] : mp) { sort(v.rbegin(), v.rend()); int sum = 0; for (int i = 0; i < 5; i++) sum += v[i]; cout << id << " " << (sum / 5) << "\\n"; } return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { return *(const int*)b - *(const int*)a; }\nstatic int sc[1005][1005], cnt[1005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) { int id, s; scanf("%d %d", &id, &s); sc[id][cnt[id]++] = s; } for (int id = 1; id <= 1000; id++) if (cnt[id] >= 5) { qsort(sc[id], cnt[id], sizeof(int), cmp); int sum = 0; for (int i = 0; i < 5; i++) sum += sc[id][i]; printf("%d %d\\n", id, sum / 5); } return 0; }\n`,
    },
    extraWrongSolutions: {
      // Averages ALL scores instead of top 5
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n=d[0];mp=defaultdict(list)\nfor i in range(n): mp[d[1+2*i]].append(d[2+2*i])\nfor sid in sorted(mp): print(sid, sum(mp[sid])//len(mp[sid]))\n`,
    },
    pairs: [
      [[1, 91], [1, 92], [2, 93], [2, 97], [1, 60], [2, 77], [1, 65], [1, 87], [1, 100], [2, 100], [2, 76]],
      [[1, 100], [7, 100], [1, 100], [7, 100], [1, 100], [7, 100], [1, 100], [7, 100], [1, 100], [7, 100]],
      [[3, 10], [3, 20], [3, 30], [3, 40], [3, 50], [3, 60]],
      [[5, 0], [5, 0], [5, 0], [5, 0], [5, 0]],
      [[2, 80], [2, 85], [2, 90], [2, 95], [2, 100], [1, 50], [1, 60], [1, 70], [1, 80], [1, 90]],
      [[10, 99], [10, 98], [10, 97], [10, 96], [10, 95], [10, 1]],
      [[1, 50], [1, 51], [1, 52], [1, 53], [1, 54]],
      [[4, 100], [4, 90], [4, 80], [4, 70], [4, 60], [4, 50], [4, 40]],
      [[1, 10], [1, 10], [1, 10], [1, 10], [1, 10], [2, 20], [2, 20], [2, 20], [2, 20], [2, 20]],
      [[9, 75], [9, 85], [9, 95], [9, 65], [9, 55], [9, 45]],
    ],
    makeCase: (items) => ({ input: `${items.length}\n${items.map((x) => x.join(' ')).join('\n')}`, output: solveHighFive(items) }),
    explanations: ['Student 1 top-5 avg = 87; Student 2 top-5 avg = 88.', 'Both students average 100.'],
  }),

  // 14. k-th-smallest-prime-fraction
  buildSpec({
    slug: 'k-th-smallest-prime-fraction',
    title: 'K-th Smallest Prime Fraction',
    description: 'Given a sorted array arr containing 1 and prime numbers (all unique) and an integer k, return the kth smallest fraction arr[i] / arr[j] for 0 <= i < j < n as two space-separated integers "arr[i] arr[j]".',
    inputFormat: 'Line 1: n k. Line 2: n sorted integers.',
    outputFormat: 'Two integers: numerator denominator.',
    constraints: '2 <= n <= 1000\n1 <= k <= n*(n-1)/2',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.kth-order',
    patternIds: ['k-way-merge', 'binary-search'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys, heapq\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n]\npq=[(a[0]/a[j],0,j) for j in range(1,n)];heapq.heapify(pq)\nfor _ in range(k-1):\n    _,i,j=heapq.heappop(pq)\n    if i+1<j: heapq.heappush(pq,(a[i+1]/a[j],i+1,j))\n_,i,j=heapq.heappop(pq);print(a[i],a[j])\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Long.compare((long)a[x[0]]*a[y[1]], (long)a[y[0]]*a[x[1]]));\n        for (int j = 1; j < n; j++) pq.add(new int[]{0, j});\n        for (int t = 0; t < k - 1; t++) { int[] cur = pq.poll(); if (cur[0] + 1 < cur[1]) pq.add(new int[]{cur[0] + 1, cur[1]}); }\n        int[] ans = pq.poll(); System.out.println(a[ans[0]] + " " + a[ans[1]]);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main() { int n, k; if (!(cin >> n >> k)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; auto cmp = [&](pair<int,int> x, pair<int,int> y){ return 1LL*a[x.first]*a[y.second] > 1LL*a[y.first]*a[x.second]; }; priority_queue<pair<int,int>, vector<pair<int,int>>, decltype(cmp)> pq(cmp); for (int j = 1; j < n; j++) pq.push({0, j}); for (int t = 0; t < k - 1; t++) { auto [i, j] = pq.top(); pq.pop(); if (i + 1 < j) pq.push({i + 1, j}); } auto [i, j] = pq.top(); cout << a[i] << " " << a[j] << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int p, q; } F;\nint cmp(const void* a, const void* b) { const F *x = (const F*)a, *y = (const F*)b; long long d = 1LL*x->p*y->q - 1LL*y->p*x->q; return (d > 0) - (d < 0); }\nstatic int a[1005]; static F fr[500005];\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; for (int i = 0; i < n; i++) scanf("%d", &a[i]); int fc = 0; for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) fr[fc++] = (F){a[i], a[j]}; qsort(fr, fc, sizeof(F), cmp); printf("%d %d\\n", fr[k-1].p, fr[k-1].q); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[2],d[3])\n`,
    },
    pairs: [
      { arr: [1, 2, 3, 5], k: 3 },
      { arr: [1, 7], k: 1 },
      { arr: [1, 2, 3, 5], k: 1 },
      { arr: [1, 2, 3, 5], k: 6 },
      { arr: [1, 3, 5, 7, 11], k: 5 },
      { arr: [1, 2, 5, 7], k: 4 },
      { arr: [2, 3, 5, 7], k: 2 },
      { arr: [1, 11, 13, 17], k: 3 },
      { arr: [1, 2, 3, 7, 11], k: 7 },
      { arr: [3, 5, 7], k: 3 },
    ],
    makeCase: ({ arr, k }) => ({ input: `${arr.length} ${k}\n${arr.join(' ')}`, output: solveKthPrimeFraction(arr, k) }),
    explanations: ['Fractions: 1/5, 1/3, 2/5, 1/2, 3/5, 2/3 -> 3rd is 2 5.', 'Only fraction is 1 7.'],
  }),

  // 15. kth-smallest-element-in-a-sorted-matrix
  buildSpec({
    slug: 'kth-smallest-element-in-a-sorted-matrix',
    title: 'Kth Smallest Element in a Sorted Matrix',
    description: 'Given an n x n matrix where each row and each column is sorted in ascending order, return the kth smallest element in the matrix (1-indexed).',
    inputFormat: 'Line 1: n k. Next n lines: n integers per row.',
    outputFormat: 'Single integer: kth smallest element.',
    constraints: '1 <= n <= 300\n1 <= k <= n^2\n-10^9 <= matrix[i][j] <= 10^9',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.kth-order',
    patternIds: ['search-on-answer', 'k-way-merge'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1]\nm=[d[2+r*n:2+(r+1)*n] for r in range(n)]\ndef cnt_le(x):\n    r,c,cnt=n-1,0,0\n    while r>=0 and c<n:\n        if m[r][c]<=x: cnt+=r+1;c+=1\n        else: r-=1\n    return cnt\nl,r=m[0][0],m[-1][-1]\nwhile l<r:\n    mid=(l+r)//2\n    if cnt_le(mid)<k: l=mid+1\n    else: r=mid\nprint(l)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); int[][] m = new int[n][n];\n        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) m[i][j] = sc.nextInt();\n        int l = m[0][0], r = m[n-1][n-1];\n        while (l < r) {\n            int mid = l + (r - l) / 2, cnt = 0, row = n - 1, col = 0;\n            while (row >= 0 && col < n) { if (m[row][col] <= mid) { cnt += row + 1; col++; } else row--; }\n            if (cnt < k) l = mid + 1; else r = mid;\n        }\n        System.out.println(l);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; if (!(cin >> n >> k)) return 0; vector<vector<int>> m(n, vector<int>(n)); for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) cin >> m[i][j]; int l = m[0][0], r = m[n-1][n-1]; while (l < r) { int mid = l + (r - l) / 2, cnt = 0, row = n - 1, col = 0; while (row >= 0 && col < n) { if (m[row][col] <= mid) { cnt += row + 1; col++; } else row--; } if (cnt < k) l = mid + 1; else r = mid; } cout << l << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int m[305][305];\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) scanf("%d", &m[i][j]); int l = m[0][0], r = m[n-1][n-1]; while (l < r) { int mid = l + (r - l) / 2, cnt = 0, row = n - 1, col = 0; while (row >= 0 && col < n) { if (m[row][col] <= mid) { cnt += row + 1; col++; } else row--; } if (cnt < k) l = mid + 1; else r = mid; } printf("%d\\n", l); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Flattens without sorting (row-major k-th)
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[2+d[1]-1])\n`,
    },
    pairs: [
      { mat: [[1, 5, 9], [10, 11, 13], [12, 13, 15]], k: 8 },
      { mat: [[-5]], k: 1 },
      { mat: [[1, 2], [1, 3]], k: 2 },
      { mat: [[1, 2], [1, 3]], k: 3 },
      { mat: [[1, 4, 7], [2, 5, 8], [3, 6, 9]], k: 5 },
      { mat: [[-10, -5], [-8, -1]], k: 3 },
      { mat: [[1, 3, 5], [2, 4, 6], [7, 8, 9]], k: 4 },
      { mat: [[1, 1], [1, 1]], k: 4 },
      { mat: [[1, 10], [2, 20]], k: 2 },
      { mat: [[1, 5, 9], [2, 6, 10], [3, 7, 11]], k: 6 },
    ],
    makeCase: ({ mat, k }) => ({ input: `${mat.length} ${k}\n${mat.map((r) => r.join(' ')).join('\n')}`, output: solveKthSmallestMatrix(mat, k) }),
    explanations: ['8th smallest is 13.', 'Single element -5.'],
  }),

  // 16. kth-smallest-subarray-sum
  buildSpec({
    slug: 'kth-smallest-subarray-sum',
    title: 'Kth Smallest Subarray Sum',
    description: 'Given an integer array nums of n positive integers and an integer k, return the kth smallest sum among all n*(n+1)/2 non-empty contiguous subarrays.',
    inputFormat: 'Line 1: n k. Line 2: n positive integers.',
    outputFormat: 'Single integer: kth smallest subarray sum.',
    constraints: '1 <= n <= 2 * 10^4\n1 <= nums[i] <= 5 * 10^4\n1 <= k <= n*(n+1)/2',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.kth-order',
    patternIds: ['search-on-answer', 'variable-window'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n]\ndef cnt_le(x):\n    l=s=cnt=0\n    for r,v in enumerate(a):\n        s+=v\n        while s>x: s-=a[l];l+=1\n        cnt+=r-l+1\n    return cnt\nl,r=min(a),sum(a)\nwhile l<r:\n    m=(l+r)//2\n    if cnt_le(m)<k: l=m+1\n    else: r=m\nprint(l)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); long k = sc.nextLong(); int[] a = new int[n];\n        long l = Long.MAX_VALUE, r = 0; for (int i = 0; i < n; i++) { a[i] = sc.nextInt(); l = Math.min(l, a[i]); r += a[i]; }\n        while (l < r) {\n            long m = l + (r - l) / 2, s = 0, cnt = 0; int left = 0;\n            for (int right = 0; right < n; right++) { s += a[right]; while (s > m) s -= a[left++]; cnt += right - left + 1; }\n            if (cnt < k) l = m + 1; else r = m;\n        }\n        System.out.println(l);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long k; if (!(cin >> n >> k)) return 0; vector<int> a(n); long long l = 1e18, r = 0; for (int i = 0; i < n; i++) { cin >> a[i]; l = min<long long>(l, a[i]); r += a[i]; } while (l < r) { long long m = l + (r - l) / 2, s = 0, cnt = 0; int left = 0; for (int right = 0; right < n; right++) { s += a[right]; while (s > m) s -= a[left++]; cnt += right - left + 1; } if (cnt < k) l = m + 1; else r = m; } cout << l << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[20005];\nint main(void) { int n; long long k; if (scanf("%d %lld", &n, &k) != 2) return 0; long long l = 1e18, r = 0; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); if (a[i] < l) l = a[i]; r += a[i]; } while (l < r) { long long m = l + (r - l) / 2, s = 0, cnt = 0; int left = 0; for (int right = 0; right < n; right++) { s += a[right]; while (s > m) s -= a[left++]; cnt += right - left + 1; } if (cnt < k) l = m + 1; else r = m; } printf("%lld\\n", l); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { nums: [2, 1, 3], k: 4 },
      { nums: [3, 3, 5, 5], k: 7 },
      { nums: [1], k: 1 },
      { nums: [1, 2, 3, 4], k: 1 },
      { nums: [1, 2, 3, 4], k: 10 },
      { nums: [5, 1, 2], k: 3 },
      { nums: [2, 2, 2], k: 5 },
      { nums: [10, 20, 30], k: 4 },
      { nums: [1, 1, 1, 1], k: 6 },
      { nums: [4, 2, 7, 1], k: 5 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveKthSmallestSubarraySum(nums, k) }),
    explanations: ['Subarray sums sorted: 1,2,3,3,5,6 -> 4th is 3.', '7th smallest sum is 10.'],
  }),

  // 17. largest-number-after-digit-swaps-by-parity
  buildSpec({
    slug: 'largest-number-after-digit-swaps-by-parity',
    title: 'Largest Number After Digit Swaps by Parity',
    description: 'Given a positive integer num, you may swap any two digits of num that have the same parity (both odd or both even). Return the largest value of num possible after any number of swaps.',
    inputFormat: 'Single positive integer num.',
    outputFormat: 'Single integer: largest possible value.',
    constraints: '1 <= num <= 10^9',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.max-heap',
    patternIds: ['sorting-decisions'],
    difficultyScore: 3,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\ns=list(map(int,sys.stdin.read().strip()))\nev=sorted((x for x in s if x%2==0),reverse=True);od=sorted((x for x in s if x%2==1),reverse=True)\nei=oi=0;out=[]\nfor x in s:\n    if x%2==0: out.append(str(ev[ei]));ei+=1\n    else: out.append(str(od[oi]));oi+=1\nprint(''.join(out))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); char[] s = sc.next().toCharArray();\n        PriorityQueue<Integer> ev = new PriorityQueue<>(Collections.reverseOrder()), od = new PriorityQueue<>(Collections.reverseOrder());\n        for (char c : s) { int d = c - '0'; if (d % 2 == 0) ev.add(d); else od.add(d); }\n        StringBuilder sb = new StringBuilder(); for (char c : s) sb.append((c - '0') % 2 == 0 ? ev.poll() : od.poll());\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <queue>\nusing namespace std;\nint main() { string s; if (!(cin >> s)) return 0; priority_queue<int> ev, od; for (char c : s) { int d = c - '0'; if (d % 2 == 0) ev.push(d); else od.push(d); } for (char c : s) { if ((c - '0') % 2 == 0) { cout << ev.top(); ev.pop(); } else { cout << od.top(); od.pop(); } } cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { return *(const int*)b - *(const int*)a; }\nint main(void) { char s[16]; if (scanf("%15s", s) != 1) return 0; int ev[16], od[16], ec = 0, oc = 0; for (int i = 0; s[i]; i++) { int d = s[i] - '0'; if (d % 2 == 0) ev[ec++] = d; else od[oc++] = d; } qsort(ev, ec, sizeof(int), cmp); qsort(od, oc, sizeof(int), cmp); int ei = 0, oi = 0; for (int i = 0; s[i]; i++) printf("%d", (s[i] - '0') % 2 == 0 ? ev[ei++] : od[oi++]); printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Sorts all digits descending ignoring parity
      python: `import sys\ns=sys.stdin.read().strip()\nprint(''.join(sorted(s,reverse=True)))\n`,
    },
    pairs: ['1234', '65875', '1', '2468', '1357', '908172', '1000000000', '2736', '1928', '4567'],
    makeCase: (s) => ({ input: s, output: solveLargestParitySwap(s) }),
    explanations: ['Swap (1,3) and (2,4) -> 3412.', 'Swap 6<->8 and 5<->7 -> 87655.'],
  }),
];

module.exports = { intermediateLegacyRepairBatch9B };
