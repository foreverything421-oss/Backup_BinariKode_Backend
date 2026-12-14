// Intermediate Legacy Repair Batch 9C (16 canonical legacy questions repaired & 4-language validated)
// Prioritizes underrepresented Intermediate topics: Heaps (2) and Sliding Window (14).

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
  difficultyScore = 5, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Maintain a sliding window invariant or monotonic deque.', 'Check empty/single-element and 64-bit integer bounds.'],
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
    originReference: `batches/intermediateLegacyRepairBatch9C.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch9C.v1.js#${slug}`,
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
const solveLongestAbsDiffLimit = (nums, limit) => {
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    let mn = nums[i], mx = nums[i];
    for (let j = i; j < nums.length; j++) {
      mn = Math.min(mn, nums[j]); mx = Math.max(mx, nums[j]);
      if (mx - mn <= limit) best = Math.max(best, j - i + 1);
      else break;
    }
  }
  return String(best);
};

const solveLongestHappyString = (a, b, c) => {
  const cnt = [['a', a], ['b', b], ['c', c]];
  const out = [];
  while (true) {
    cnt.sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
    let added = false;
    for (const item of cnt) {
      if (item[1] === 0) continue;
      const n = out.length;
      if (n >= 2 && out[n - 1] === item[0] && out[n - 2] === item[0]) continue;
      out.push(item[0]);
      item[1]--;
      added = true;
      break;
    }
    if (!added) break;
  }
  return out.length ? out.join('') : 'EMPTY';
};

const solveGoodSubarrays = (nums, k) => {
  const mp = new Map();
  let l = 0, pairs = 0, ans = 0;
  for (let r = 0; r < nums.length; r++) {
    const c = mp.get(nums[r]) || 0;
    pairs += c;
    mp.set(nums[r], c + 1);
    while (pairs >= k) {
      ans += nums.length - r;
      const v = nums[l++];
      const cv = mp.get(v) - 1;
      mp.set(v, cv);
      pairs -= cv;
    }
  }
  return String(ans);
};

const solveDefuseBomb = (code, k) => {
  const n = code.length;
  const res = Array(n).fill(0);
  if (k === 0) return res.join(' ');
  for (let i = 0; i < n; i++) {
    let s = 0;
    if (k > 0) for (let j = 1; j <= k; j++) s += code[(i + j) % n];
    else for (let j = 1; j <= -k; j++) s += code[(i - j + n * 100) % n];
    res[i] = s;
  }
  return res.join(' ');
};

const solveDietPlan = (cal, k, lower, upper) => {
  let s = 0, pts = 0;
  for (let i = 0; i < cal.length; i++) {
    s += cal[i];
    if (i >= k) s -= cal[i - k];
    if (i >= k - 1) {
      if (s < lower) pts--;
      else if (s > upper) pts++;
    }
  }
  return String(pts);
};

const solveDistinctInSubarray = (nums, k) => {
  const mp = new Map();
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    mp.set(nums[i], (mp.get(nums[i]) || 0) + 1);
    if (i >= k) {
      const v = nums[i - k];
      if (mp.get(v) === 1) mp.delete(v);
      else mp.set(v, mp.get(v) - 1);
    }
    if (i >= k - 1) out.push(mp.size);
  }
  return out.join(' ');
};

const solveKLenNoRepeat = (s, k) => {
  if (k > s.length) return '0';
  const cnt = Array(26).fill(0);
  let dup = 0, ans = 0;
  for (let i = 0; i < s.length; i++) {
    if (++cnt[s.charCodeAt(i) - 97] === 2) dup++;
    if (i >= k && --cnt[s.charCodeAt(i - k) - 97] === 1) dup--;
    if (i >= k - 1 && dup === 0) ans++;
  }
  return String(ans);
};

const solveSpecialSubstrThrice = (s) => {
  const runs = Array.from({ length: 26 }, () => []);
  let i = 0;
  while (i < s.length) {
    let j = i;
    while (j < s.length && s[j] === s[i]) j++;
    runs[s.charCodeAt(i) - 97].push(j - i);
    i = j;
  }
  let best = -1;
  for (let c = 0; c < 26; c++) {
    if (!runs[c].length) continue;
    const arr = runs[c].sort((a, b) => b - a);
    const a = arr[0], b = arr[1] || 0, d = arr[2] || 0;
    best = Math.max(best, a - 2, Math.min(a - 1, b), d);
  }
  return String(best <= 0 ? -1 : best);
};

const solveLongestEqualSubarray = (nums, k) => {
  const pos = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (!pos.has(nums[i])) pos.set(nums[i], []);
    pos.get(nums[i]).push(i);
  }
  let best = 0;
  for (const idxs of pos.values()) {
    let l = 0;
    for (let r = 0; r < idxs.length; r++) {
      while (idxs[r] - idxs[l] - (r - l) > k) l++;
      best = Math.max(best, r - l + 1);
    }
  }
  return String(best);
};

const solveEqualSubstrBudget = (s, t, maxCost) => {
  let l = 0, cost = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    cost += Math.abs(s.charCodeAt(r) - t.charCodeAt(r));
    while (cost > maxCost) {
      cost -= Math.abs(s.charCodeAt(l) - t.charCodeAt(l));
      l++;
    }
    best = Math.max(best, r - l + 1);
  }
  return String(best);
};

const solveKRadiusAvg = (nums, k) => {
  const n = nums.length;
  const res = Array(n).fill(-1);
  const win = 2 * k + 1;
  if (win > n) return res.join(' ');
  let sum = 0;
  for (let i = 0; i < win; i++) sum += nums[i];
  res[k] = Math.floor(sum / win);
  for (let i = win; i < n; i++) {
    sum += nums[i] - nums[i - win];
    res[i - k] = Math.floor(sum / win);
  }
  return res.join(' ');
};

const solveLongestAtMostKFreq = (nums, k) => {
  const mp = new Map();
  let l = 0, best = 0;
  for (let r = 0; r < nums.length; r++) {
    mp.set(nums[r], (mp.get(nums[r]) || 0) + 1);
    while (mp.get(nums[r]) > k) {
      const v = nums[l++];
      mp.set(v, mp.get(v) - 1);
    }
    best = Math.max(best, r - l + 1);
  }
  return String(best);
};

const solveLongestVowelOrder = (word) => {
  let best = 0, cur = 1, distinct = 1;
  for (let i = 1; i < word.length; i++) {
    if (word[i] === word[i - 1]) cur++;
    else if (word[i] > word[i - 1]) { cur++; distinct++; }
    else { cur = 1; distinct = 1; }
    if (distinct === 5) best = Math.max(best, cur);
  }
  return String(best);
};

const solveLongestAtMostTwoDistinct = (s) => {
  const mp = new Map();
  let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    mp.set(s[r], (mp.get(s[r]) || 0) + 1);
    while (mp.size > 2) {
      const v = s[l++];
      if (mp.get(v) === 1) mp.delete(v);
      else mp.set(v, mp.get(v) - 1);
    }
    best = Math.max(best, r - l + 1);
  }
  return String(best);
};

const solveMaxConfusion = (ansKey, k) => {
  const solveFor = (ch) => {
    let l = 0, bad = 0, best = 0;
    for (let r = 0; r < ansKey.length; r++) {
      if (ansKey[r] !== ch) bad++;
      while (bad > k) { if (ansKey[l++] !== ch) bad--; }
      best = Math.max(best, r - l + 1);
    }
    return best;
  };
  return String(Math.max(solveFor('T'), solveFor('F')));
};

const solveMaxErasureValue = (nums) => {
  const seen = new Set();
  let l = 0, sum = 0, best = 0;
  for (let r = 0; r < nums.length; r++) {
    while (seen.has(nums[r])) { seen.delete(nums[l]); sum -= nums[l++]; }
    seen.add(nums[r]);
    sum += nums[r];
    best = Math.max(best, sum);
  }
  return String(best);
};

// ─── 16 Repaired Canonical Legacy Specs ──────────────────────────────────────
const intermediateLegacyRepairBatch9C = [
  // 1. longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit
  buildSpec({
    slug: 'longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit',
    title: 'Longest Continuous Subarray With Absolute Diff <= Limit',
    description: 'Given an array of integers nums and an integer limit, return the size of the longest non-empty subarray such that the absolute difference between any two elements of this subarray is <= limit.',
    inputFormat: 'Line 1: n limit. Line 2: n integers.',
    outputFormat: 'Single integer: maximum subarray length.',
    constraints: '1 <= n <= 10^5\n1 <= nums[i] <= 10^9\n0 <= limit <= 10^9',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.priority-queue',
    patternIds: ['variable-window', 'deque'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()));n,lim=d[0],d[1];a=d[2:2+n]\nmn,mx=deque(),deque();l=best=0\nfor r,x in enumerate(a):\n    while mn and a[mn[-1]]>=x: mn.pop()\n    while mx and a[mx[-1]]<=x: mx.pop()\n    mn.append(r);mx.append(r)\n    while a[mx[0]]-a[mn[0]]>lim:\n        l+=1\n        if mn[0]<l: mn.popleft()\n        if mx[0]<l: mx.popleft()\n    best=max(best,r-l+1)\nprint(best)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), lim = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        Deque<Integer> mn = new ArrayDeque<>(), mx = new ArrayDeque<>(); int l = 0, best = 0;\n        for (int r = 0; r < n; r++) {\n            while (!mn.isEmpty() && a[mn.peekLast()] >= a[r]) mn.pollLast();\n            while (!mx.isEmpty() && a[mx.peekLast()] <= a[r]) mx.pollLast();\n            mn.addLast(r); mx.addLast(r);\n            while (a[mx.peekFirst()] - a[mn.peekFirst()] > lim) { l++; if (mn.peekFirst() < l) mn.pollFirst(); if (mx.peekFirst() < l) mx.pollFirst(); }\n            best = Math.max(best, r - l + 1);\n        }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <deque>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, lim; if (!(cin >> n >> lim)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; deque<int> mn, mx; int l = 0, best = 0; for (int r = 0; r < n; r++) { while (!mn.empty() && a[mn.back()] >= a[r]) mn.pop_back(); while (!mx.empty() && a[mx.back()] <= a[r]) mx.pop_back(); mn.push_back(r); mx.push_back(r); while (a[mx.front()] - a[mn.front()] > lim) { l++; if (mn.front() < l) mn.pop_front(); if (mx.front() < l) mx.pop_front(); } best = max(best, r - l + 1); } cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[100005], mn[100005], mx[100005];\nint main(void) { int n, lim; if (scanf("%d %d", &n, &lim) != 2) return 0; for (int i = 0; i < n; i++) scanf("%d", &a[i]); int mnh=0,mnt=0,mxh=0,mxt=0,l=0,best=0; for (int r=0; r<n; r++) { while (mnt>mnh && a[mn[mnt-1]]>=a[r]) mnt--; while (mxt>mxh && a[mx[mxt-1]]<=a[r]) mxt--; mn[mnt++]=r; mx[mxt++]=r; while (a[mx[mxh]]-a[mn[mnh]]>lim) { l++; if (mn[mnh]<l) mnh++; if (mx[mxh]<l) mxh++; } if (r-l+1>best) best=r-l+1; } printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      { nums: [8, 2, 4, 7], limit: 4 },
      { nums: [10, 1, 2, 4, 7, 2], limit: 5 },
      { nums: [4, 2, 2, 2, 4, 4, 2, 2], limit: 0 },
      { nums: [1], limit: 0 },
      { nums: [1, 10, 100], limit: 5 },
      { nums: [5, 5, 5, 5], limit: 0 },
      { nums: [1, 3, 6, 7, 9], limit: 3 },
      { nums: [10, 12, 11, 14, 15], limit: 2 },
      { nums: [1000000000, 1], limit: 999999999 },
      { nums: [3, 1, 4, 1, 5, 9], limit: 4 },
    ],
    makeCase: ({ nums, limit }) => ({ input: `${nums.length} ${limit}\n${nums.join(' ')}`, output: solveLongestAbsDiffLimit(nums, limit) }),
    explanations: ['[2,4] or [4,7] has length 2.', '[2,4,7,2] has max-min=5 <= 5 -> 4.'],
  }),

  // 2. longest-happy-string
  buildSpec({
    slug: 'longest-happy-string',
    title: 'Longest Happy String',
    description: 'Given integers a, b, c representing available counts of "a", "b", "c", build the longest happy string containing no "aaa", "bbb", or "ccc" using the greedy max-heap choice (ties broken alphabetically). Print EMPTY if the result is empty.',
    inputFormat: 'Single line: a b c.',
    outputFormat: 'Longest happy string, or EMPTY.',
    constraints: '0 <= a, b, c <= 100',
    primaryTopicId: 'heaps',
    subtopicId: 'heaps.priority-queue',
    patternIds: ['scheduling', 'sorting-decisions'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\na,b,c=map(int,sys.stdin.read().split())\ncnt=[['a',a],['b',b],['c',c]];out=[]\nwhile True:\n    cnt.sort(key=lambda x:(-x[1],x[0]))\n    ok=False\n    for it in cnt:\n        if it[1]==0: continue\n        if len(out)>=2 and out[-1]==it[0] and out[-2]==it[0]: continue\n        out.append(it[0]);it[1]-=1;ok=True;break\n    if not ok: break\nprint(''.join(out) if out else 'EMPTY')\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int[] c = {sc.nextInt(), sc.nextInt(), sc.nextInt()};\n        StringBuilder sb = new StringBuilder();\n        while (true) {\n            Integer[] ord = {0, 1, 2}; Arrays.sort(ord, (x, y) -> c[x] != c[y] ? c[y] - c[x] : x - y);\n            boolean ok = false;\n            for (int i : ord) { if (c[i] == 0) continue; int n = sb.length(); char ch = (char)('a' + i); if (n >= 2 && sb.charAt(n-1) == ch && sb.charAt(n-2) == ch) continue; sb.append(ch); c[i]--; ok = true; break; }\n            if (!ok) break;\n        }\n        System.out.println(sb.length() == 0 ? "EMPTY" : sb.toString());\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main() { int c[3]; if (!(cin >> c[0] >> c[1] >> c[2])) return 0; string out; while (true) { int ord[3] = {0, 1, 2}; sort(ord, ord + 3, [&](int x, int y){ return c[x] != c[y] ? c[x] > c[y] : x < y; }); bool ok = false; for (int i : ord) { if (!c[i]) continue; int n = out.size(); char ch = 'a' + i; if (n >= 2 && out[n-1] == ch && out[n-2] == ch) continue; out.push_back(ch); c[i]--; ok = true; break; } if (!ok) break; } cout << (out.empty() ? "EMPTY" : out) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int c[3]; if (scanf("%d %d %d", &c[0], &c[1], &c[2]) != 3) return 0; char out[305]; int n = 0; while (1) { int ord[3] = {0, 1, 2}; for (int i = 0; i < 3; i++) for (int j = i + 1; j < 3; j++) if (c[ord[j]] > c[ord[i]] || (c[ord[j]] == c[ord[i]] && ord[j] < ord[i])) { int t = ord[i]; ord[i] = ord[j]; ord[j] = t; } int ok = 0; for (int k = 0; k < 3; k++) { int i = ord[k]; if (!c[i]) continue; char ch = 'a' + i; if (n >= 2 && out[n-1] == ch && out[n-2] == ch) continue; out[n++] = ch; c[i]--; ok = 1; break; } if (!ok) break; } out[n] = '\\0'; printf("%s\\n", n ? out : "EMPTY"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint("EMPTY")\n`,
    },
    pairs: [
      [1, 1, 7],
      [7, 1, 0],
      [0, 0, 0],
      [2, 2, 1],
      [0, 8, 11],
      [4, 4, 4],
      [10, 0, 0],
      [1, 0, 0],
      [3, 3, 3],
      [5, 2, 1],
    ],
    makeCase: ([a, b, c]) => ({ input: `${a} ${b} ${c}`, output: solveLongestHappyString(a, b, c) }),
    explanations: ['"ccaccbcc" has length 8.', '"aabaa" has length 5.'],
  }),

  // 3. count-the-number-of-good-subarrays
  buildSpec({
    slug: 'count-the-number-of-good-subarrays',
    title: 'Count the Number of Good Subarrays',
    description: 'Given an integer array nums of length n and an integer k, a subarray is good if it contains at least k pairs of indices (i < j) with nums[i] == nums[j]. Return the number of good subarrays.',
    inputFormat: 'Line 1: n k. Line 2: n integers.',
    outputFormat: 'Single integer: count of good subarrays.',
    constraints: '1 <= n <= 10^5\n1 <= k <= 10^9',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.frequency-window',
    patternIds: ['frequency-window', 'variable-window'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n]\nmp=defaultdict(int);l=pairs=ans=0\nfor r,x in enumerate(a):\n    pairs+=mp[x];mp[x]+=1\n    while pairs>=k:\n        ans+=n-r;v=a[l];l+=1;mp[v]-=1;pairs-=mp[v]\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); long k = sc.nextLong(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        Map<Integer, Integer> mp = new HashMap<>(); int l = 0; long pairs = 0, ans = 0;\n        for (int r = 0; r < n; r++) { int c = mp.getOrDefault(a[r], 0); pairs += c; mp.put(a[r], c + 1); while (pairs >= k) { ans += n - r; int v = a[l++]; int cv = mp.get(v) - 1; mp.put(v, cv); pairs -= cv; } }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long k; if (!(cin >> n >> k)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; unordered_map<int, int> mp; int l = 0; long long pairs = 0, ans = 0; for (int r = 0; r < n; r++) { pairs += mp[a[r]]++; while (pairs >= k) { ans += n - r; pairs -= --mp[a[l++]]; } } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int v, idx; } P;\nint cmp(const void* a, const void* b) { const P *x = (const P*)a, *y = (const P*)b; return x->v != y->v ? (x->v > y->v) - (x->v < y->v) : x->idx - y->idx; }\nstatic int a[100005], cnt[100005]; static P ps[100005];\nint main(void) { int n; long long k; if (scanf("%d %lld", &n, &k) != 2) return 0; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); ps[i] = (P){a[i], i}; } qsort(ps, n, sizeof(P), cmp); int uid = 0; for (int i = 0; i < n; i++) { if (i > 0 && ps[i].v != ps[i-1].v) uid++; a[ps[i].idx] = uid; } int l = 0; long long pairs = 0, ans = 0; for (int r = 0; r < n; r++) { pairs += cnt[a[r]]++; while (pairs >= k) { ans += n - r; pairs -= --cnt[a[l++]]; } } printf("%lld\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { nums: [1, 1, 1, 1, 1], k: 10 },
      { nums: [3, 1, 4, 3, 2, 2, 4], k: 2 },
      { nums: [1, 2, 3], k: 1 },
      { nums: [1, 1, 1], k: 1 },
      { nums: [2, 2, 2, 2], k: 3 },
      { nums: [1, 2, 1, 2, 1], k: 2 },
      { nums: [5], k: 1 },
      { nums: [1, 1, 2, 2], k: 2 },
      { nums: [4, 4, 4], k: 4 },
      { nums: [10, 20, 10, 20], k: 1 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveGoodSubarrays(nums, k) }),
    explanations: ['Only the full array has 10 pairs -> 1.', '4 good subarrays have >= 2 equal pairs.'],
  }),

  // 4. defuse-the-bomb
  buildSpec({
    slug: 'defuse-the-bomb',
    title: 'Defuse the Bomb',
    description: 'Given a circular array code of length n and an integer k, replace each code[i] with: the sum of the next k elements if k > 0; the sum of the previous |k| elements if k < 0; or 0 if k == 0.',
    inputFormat: 'Line 1: n k. Line 2: n integers.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 100\n-(n - 1) <= k <= n - 1',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.fixed-window',
    patternIds: ['fixed-window', 'rotation'],
    difficultyScore: 3,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n]\nif k==0: print(' '.join(['0']*n));sys.exit(0)\nres=[]\nfor i in range(n):\n    if k>0: res.append(str(sum(a[(i+j)%n] for j in range(1,k+1))))\n    else: res.append(str(sum(a[(i-j)%n] for j in range(1,-k+1))))\nprint(' '.join(res))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) { int s = 0; if (k > 0) for (int j = 1; j <= k; j++) s += a[(i+j)%n]; else for (int j = 1; j <= -k; j++) s += a[(i-j+n*100)%n]; if (i > 0) sb.append(' '); sb.append(s); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { int n, k; if (!(cin >> n >> k)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; for (int i = 0; i < n; i++) { int s = 0; if (k > 0) for (int j = 1; j <= k; j++) s += a[(i+j)%n]; else for (int j = 1; j <= -k; j++) s += a[(i-j+n*100)%n]; cout << (i ? " " : "") << s; } cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; int a[105]; for (int i = 0; i < n; i++) scanf("%d", &a[i]); for (int i = 0; i < n; i++) { int s = 0; if (k > 0) for (int j = 1; j <= k; j++) s += a[(i+j)%n]; else for (int j = 1; j <= -k; j++) s += a[(i-j+n*100)%n]; printf("%s%d", i ? " " : "", s); } printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(['0']*d[0]))\n`,
    },
    pairs: [
      { code: [5, 7, 1, 4], k: 3 },
      { code: [1, 2, 3, 4], k: 0 },
      { code: [2, 4, 9, 3], k: -2 },
      { code: [10], k: 0 },
      { code: [1, 2, 3, 4, 5], k: 1 },
      { code: [1, 2, 3, 4, 5], k: -1 },
      { code: [5, 5, 5], k: 2 },
      { code: [1, -2, 3, -4], k: 2 },
      { code: [1, -2, 3, -4], k: -2 },
      { code: [9, 8, 7], k: 2 },
    ],
    makeCase: ({ code, k }) => ({ input: `${code.length} ${k}\n${code.join(' ')}`, output: solveDefuseBomb(code, k) }),
    explanations: ['Next 3 sums: 12 10 16 13.', 'k=0 replaces all with 0.'],
  }),

  // 5. diet-plan-performance
  buildSpec({
    slug: 'diet-plan-performance',
    title: 'Diet Plan Performance',
    description: 'Given calories[0..n-1] and integers k, lower, upper, for every contiguous sequence of k days, gain 1 point if its total calories > upper, lose 1 point if < lower, and 0 otherwise. Return total points.',
    inputFormat: 'Line 1: n k lower upper. Line 2: n integers.',
    outputFormat: 'Single integer: total points.',
    constraints: '1 <= k <= n <= 10^5\n0 <= calories[i] <= 2 * 10^4',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.fixed-window',
    patternIds: ['fixed-window'],
    difficultyScore: 4,
    usage: ['core-learning', 'remedial-practice', 'revision'],
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k,lo,hi=d[0],d[1],d[2],d[3];a=d[4:4+n]\ns=pts=0\nfor i,x in enumerate(a):\n    s+=x\n    if i>=k: s-=a[i-k]\n    if i>=k-1: pts+=(1 if s>hi else (-1 if s<lo else 0))\nprint(pts)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); long lo = sc.nextLong(), hi = sc.nextLong();\n        int[] a = new int[n]; for (int i = 0; i < n; i++) a[i] = sc.nextInt(); long s = 0; int pts = 0;\n        for (int i = 0; i < n; i++) { s += a[i]; if (i >= k) s -= a[i - k]; if (i >= k - 1) { if (s > hi) pts++; else if (s < lo) pts--; } }\n        System.out.println(pts);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; long long lo, hi; if (!(cin >> n >> k >> lo >> hi)) return 0; vector<int> a(n); long long s = 0; int pts = 0; for (int i = 0; i < n; i++) { cin >> a[i]; s += a[i]; if (i >= k) s -= a[i - k]; if (i >= k - 1) { if (s > hi) pts++; else if (s < lo) pts--; } } cout << pts << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[100005];\nint main(void) { int n, k; long long lo, hi; if (scanf("%d %d %lld %lld", &n, &k, &lo, &hi) != 4) return 0; long long s = 0; int pts = 0; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); s += a[i]; if (i >= k) s -= a[i - k]; if (i >= k - 1) { if (s > hi) pts++; else if (s < lo) pts--; } } printf("%d\\n", pts); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Checks disjoint chunks instead of sliding windows
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k,lo,hi=d[0],d[1],d[2],d[3];a=d[4:4+n];pts=0\nfor i in range(0,n-k+1,k):\n    s=sum(a[i:i+k]);pts+=(1 if s>hi else (-1 if s<lo else 0))\nprint(pts)\n`,
    },
    pairs: [
      { cal: [1, 2, 3, 4, 5], k: 1, lo: 3, hi: 3 },
      { cal: [3, 2], k: 2, lo: 0, hi: 1 },
      { cal: [6, 5, 0, 0], k: 2, lo: 1, hi: 5 },
      { cal: [10], k: 1, lo: 5, hi: 15 },
      { cal: [1, 1, 1, 1], k: 2, lo: 3, hi: 5 },
      { cal: [5, 5, 5, 5], k: 2, lo: 5, hi: 8 },
      { cal: [1, 2, 3, 4], k: 4, lo: 10, hi: 10 },
      { cal: [2, 4, 6, 8], k: 2, lo: 7, hi: 9 },
      { cal: [0, 0, 0], k: 2, lo: 1, hi: 2 },
      { cal: [10, 20, 30, 40], k: 3, lo: 60, hi: 80 },
    ],
    makeCase: ({ cal, k, lo, hi }) => ({ input: `${cal.length} ${k} ${lo} ${hi}\n${cal.join(' ')}`, output: solveDietPlan(cal, k, lo, hi) }),
    explanations: ['[1],[2] lose 1 each; [4],[5] gain 1 each -> 0.', '[3,2] sums to 5 > 1 -> +1.'],
  }),

  // 6. distinct-numbers-in-each-subarray
  buildSpec({
    slug: 'distinct-numbers-in-each-subarray',
    title: 'Distinct Numbers in Each Subarray of Size K',
    description: 'Given an integer array nums of length n and an integer k, return an array ans of length n - k + 1 where ans[i] is the number of distinct elements in the subarray nums[i..i+k-1].',
    inputFormat: 'Line 1: n k. Line 2: n integers.',
    outputFormat: 'n - k + 1 space-separated integers.',
    constraints: '1 <= k <= n <= 10^5\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.frequency-window',
    patternIds: ['fixed-window', 'frequency-window'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n]\nmp=defaultdict(int);out=[]\nfor i,x in enumerate(a):\n    mp[x]+=1\n    if i>=k:\n        v=a[i-k];mp[v]-=1\n        if mp[v]==0: del mp[v]\n    if i>=k-1: out.append(str(len(mp)))\nprint(' '.join(out))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt(); Map<Integer, Integer> mp = new HashMap<>(); StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) { mp.put(a[i], mp.getOrDefault(a[i], 0) + 1); if (i >= k) { int v = a[i-k]; if (mp.get(v) == 1) mp.remove(v); else mp.put(v, mp.get(v) - 1); } if (i >= k - 1) { if (sb.length() > 0) sb.append(' '); sb.append(mp.size()); } }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; if (!(cin >> n >> k)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; unordered_map<int, int> mp; bool f = true; for (int i = 0; i < n; i++) { mp[a[i]]++; if (i >= k && --mp[a[i-k]] == 0) mp.erase(a[i-k]); if (i >= k - 1) { cout << (f ? "" : " ") << mp.size(); f = false; } } cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[100005], cnt[100005];\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; for (int i = 0; i < n; i++) scanf("%d", &a[i]); int d = 0, f = 1; for (int i = 0; i < n; i++) { if (++cnt[a[i]] == 1) d++; if (i >= k && --cnt[a[i-k]] == 0) d--; if (i >= k - 1) { printf("%s%d", f ? "" : " ", d); f = 0; } } printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join([str(d[1])]*(d[0]-d[1]+1)))\n`,
    },
    pairs: [
      { nums: [1, 2, 3, 2, 2, 1, 3], k: 3 },
      { nums: [1, 1, 1, 1, 2, 3, 4], k: 4 },
      { nums: [5], k: 1 },
      { nums: [1, 2, 3, 4], k: 1 },
      { nums: [1, 2, 3, 4], k: 4 },
      { nums: [2, 2, 2, 2], k: 2 },
      { nums: [1, 2, 1, 2, 1], k: 3 },
      { nums: [10, 20, 30, 10, 20], k: 3 },
      { nums: [7, 8, 7, 8], k: 2 },
      { nums: [1, 2, 3, 3, 2, 1], k: 4 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveDistinctInSubarray(nums, k) }),
    explanations: ['Distinct counts per size-3 window: 3 2 2 2 3.', 'Distinct counts per size-4 window: 1 2 3 4.'],
  }),

  // 7. find-k-length-substrings-with-no-repeated-characters
  buildSpec({
    slug: 'find-k-length-substrings-with-no-repeated-characters',
    title: 'Find K-Length Substrings With No Repeated Characters',
    description: 'Given a lowercase string s and an integer k, return the number of substrings in s of length k with no repeated characters.',
    inputFormat: 'Line 1: string s. Line 2: integer k.',
    outputFormat: 'Single integer: count of valid k-length substrings.',
    constraints: '1 <= |s|, k <= 10^4',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.fixed-window',
    patternIds: ['fixed-window', 'duplicate-detection'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns,k=sys.stdin.read().split();k=int(k)\nif k>len(s): print(0);sys.exit(0)\ncnt=[0]*26;dup=ans=0\nfor i,ch in enumerate(s):\n    c=ord(ch)-97;cnt[c]+=1\n    if cnt[c]==2: dup+=1\n    if i>=k:\n        o=ord(s[i-k])-97;cnt[o]-=1\n        if cnt[o]==1: dup-=1\n    if i>=k-1 and dup==0: ans+=1\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int k = sc.nextInt();\n        if (k > s.length()) { System.out.println(0); return; }\n        int[] cnt = new int[26]; int dup = 0, ans = 0;\n        for (int i = 0; i < s.length(); i++) { if (++cnt[s.charAt(i)-'a'] == 2) dup++; if (i >= k && --cnt[s.charAt(i-k)-'a'] == 1) dup--; if (i >= k - 1 && dup == 0) ans++; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() { string s; int k; if (!(cin >> s >> k)) return 0; if (k > (int)s.size()) { cout << 0 << "\\n"; return 0; } int cnt[26] = {0}, dup = 0, ans = 0; for (int i = 0; i < (int)s.size(); i++) { if (++cnt[s[i]-'a'] == 2) dup++; if (i >= k && --cnt[s[i-k]-'a'] == 1) dup--; if (i >= k - 1 && dup == 0) ans++; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char s[10005];\nint main(void) { int k; if (scanf("%10004s %d", s, &k) != 2) return 0; int n = (int)strlen(s); if (k > n) { printf("0\\n"); return 0; } int cnt[26] = {0}, dup = 0, ans = 0; for (int i = 0; i < n; i++) { if (++cnt[s[i]-'a'] == 2) dup++; if (i >= k && --cnt[s[i-k]-'a'] == 1) dup--; if (i >= k - 1 && dup == 0) ans++; } printf("%d\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { s: 'havefunonleetcode', k: 5 },
      { s: 'home', k: 5 },
      { s: 'aaaaa', k: 1 },
      { s: 'aaaaa', k: 2 },
      { s: 'abcdef', k: 3 },
      { s: 'abacaba', k: 3 },
      { s: 'a', k: 1 },
      { s: 'pwwkew', k: 3 },
      { s: 'xyzxyz', k: 3 },
      { s: 'abcabc', k: 4 },
    ],
    makeCase: ({ s, k }) => ({ input: `${s}\n${k}`, output: solveKLenNoRepeat(s, k) }),
    explanations: ['6 substrings of length 5 have all unique characters.', 'k > |s| -> 0.'],
  }),

  // 8. find-longest-special-substring-that-occurs-thrice-i
  buildSpec({
    slug: 'find-longest-special-substring-that-occurs-thrice-i',
    title: 'Find Longest Special Substring That Occurs Thrice I',
    description: 'A string is special if it is made up of only a single character. Given a lowercase string s, return the length of the longest special substring of s which occurs at least thrice (overlapping allowed), or -1 if none exists.',
    inputFormat: 'Single string s.',
    outputFormat: 'Single integer: maximum length, or -1.',
    constraints: '3 <= |s| <= 10^5',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['character-counting'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns=sys.stdin.read().strip();runs=[[] for _ in range(26)];i=0;n=len(s)\nwhile i<n:\n    j=i\n    while j<n and s[j]==s[i]: j+=1\n    runs[ord(s[i])-97].append(j-i);i=j\nbest=-1\nfor r in runs:\n    if not r: continue\n    r.sort(reverse=True);a=r[0];b=r[1] if len(r)>1 else 0;c=r[2] if len(r)>2 else 0\n    best=max(best,a-2,min(a-1,b),c)\nprint(best if best>0 else -1)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int n = s.length();\n        List<Integer>[] runs = new ArrayList[26]; for (int i = 0; i < 26; i++) runs[i] = new ArrayList<>();\n        for (int i = 0; i < n; ) { int j = i; while (j < n && s.charAt(j) == s.charAt(i)) j++; runs[s.charAt(i)-'a'].add(j - i); i = j; }\n        int best = -1;\n        for (List<Integer> r : runs) { if (r.isEmpty()) continue; r.sort(Collections.reverseOrder()); int a = r.get(0), b = r.size()>1?r.get(1):0, c = r.size()>2?r.get(2):0; best = Math.max(best, Math.max(a-2, Math.max(Math.min(a-1,b), c))); }\n        System.out.println(best > 0 ? best : -1);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { string s; if (!(cin >> s)) return 0; vector<int> runs[26]; int n = s.size(); for (int i = 0; i < n; ) { int j = i; while (j < n && s[j] == s[i]) j++; runs[s[i]-'a'].push_back(j - i); i = j; } int best = -1; for (int c = 0; c < 26; c++) { auto& r = runs[c]; if (r.empty()) continue; sort(r.rbegin(), r.rend()); int a = r[0], b = r.size()>1?r[1]:0, d = r.size()>2?r[2]:0; best = max({best, a-2, min(a-1,b), d}); } cout << (best > 0 ? best : -1) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char s[100005]; static int t1[26], t2[26], t3[26];\nint main(void) { if (scanf("%100004s", s) != 1) return 0; for (int i = 0; s[i]; ) { int j = i; while (s[j] == s[i]) j++; int len = j - i, c = s[i] - 'a'; if (len >= t1[c]) { t3[c]=t2[c]; t2[c]=t1[c]; t1[c]=len; } else if (len >= t2[c]) { t3[c]=t2[c]; t2[c]=len; } else if (len > t3[c]) t3[c]=len; i = j; } int best = -1; for (int c = 0; c < 26; c++) if (t1[c]) { int a = t1[c]-2, b = (t1[c]-1 < t2[c]) ? t1[c]-1 : t2[c], d = t3[c]; if (a > best) best = a; if (b > best) best = b; if (d > best) best = d; } printf("%d\\n", best > 0 ? best : -1); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(-1)\n`,
    },
    pairs: ['aaaa', 'abcdef', 'abcaba', 'aaabaaa', 'zzzzz', 'aabbcc', 'ababab', 'ccbcc', 'xxxyxx', 'aabbaa'],
    makeCase: (s) => ({ input: s, output: solveSpecialSubstrThrice(s) }),
    explanations: ['"aa" occurs 3 times in "aaaa" -> 2.', 'No special substring occurs thrice -> -1.'],
  }),

  // 9. find-the-longest-equal-subarray
  buildSpec({
    slug: 'find-the-longest-equal-subarray',
    title: 'Find the Longest Equal Subarray',
    description: 'Given a 0-indexed integer array nums of length n and an integer k, you may delete at most k elements from nums. Return the length of the longest possible equal subarray (all elements identical) after deletions.',
    inputFormat: 'Line 1: n k. Line 2: n integers.',
    outputFormat: 'Single integer: maximum equal subarray length.',
    constraints: '1 <= n <= 10^5\n1 <= nums[i] <= n\n0 <= k <= n',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.frequency-window',
    patternIds: ['variable-window', 'frequency-window'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];pos=defaultdict(list)\nfor i,x in enumerate(d[2:2+n]): pos[x].append(i)\nbest=0\nfor idxs in pos.values():\n    l=0\n    for r in range(len(idxs)):\n        while idxs[r]-idxs[l]-(r-l)>k: l+=1\n        best=max(best,r-l+1)\nprint(best)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt();\n        Map<Integer, List<Integer>> pos = new HashMap<>(); for (int i = 0; i < n; i++) pos.computeIfAbsent(sc.nextInt(), x -> new ArrayList<>()).add(i);\n        int best = 0;\n        for (List<Integer> idxs : pos.values()) { int l = 0; for (int r = 0; r < idxs.size(); r++) { while (idxs.get(r) - idxs.get(l) - (r - l) > k) l++; best = Math.max(best, r - l + 1); } }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; if (!(cin >> n >> k)) return 0; vector<vector<int>> pos(n + 1); for (int i = 0; i < n; i++) { int x; cin >> x; pos[x].push_back(i); } int best = 0; for (auto& idxs : pos) { int l = 0; for (int r = 0; r < (int)idxs.size(); r++) { while (idxs[r] - idxs[l] - (r - l) > k) l++; best = max(best, r - l + 1); } } cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int v, idx; } P;\nint cmp(const void* a, const void* b) { const P *x = (const P*)a, *y = (const P*)b; return x->v != y->v ? x->v - y->v : x->idx - y->idx; }\nstatic P ps[100005];\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; for (int i = 0; i < n; i++) { scanf("%d", &ps[i].v); ps[i].idx = i; } qsort(ps, n, sizeof(P), cmp); int best = 0; for (int i = 0; i < n; ) { int j = i; while (j < n && ps[j].v == ps[i].v) j++; int l = i; for (int r = i; r < j; r++) { while (ps[r].idx - ps[l].idx - (r - l) > k) l++; if (r - l + 1 > best) best = r - l + 1; } i = j; } printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      { nums: [1, 3, 2, 3, 1, 3], k: 3 },
      { nums: [1, 1, 2, 2, 1, 1], k: 2 },
      { nums: [1], k: 0 },
      { nums: [1, 2, 3, 4], k: 0 },
      { nums: [1, 2, 1, 2, 1], k: 1 },
      { nums: [1, 2, 1, 2, 1], k: 2 },
      { nums: [3, 3, 3, 3], k: 0 },
      { nums: [1, 4, 1, 4, 1, 4], k: 2 },
      { nums: [2, 1, 2, 1, 2], k: 0 },
      { nums: [1, 2, 3, 1, 2, 1], k: 2 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveLongestEqualSubarray(nums, k) }),
    explanations: ['Delete 1, 2, 1 to keep [3,3,3] -> 3.', 'Delete [2,2] to keep [1,1,1,1] -> 4.'],
  }),

  // 10. get-equal-substrings-within-budget
  buildSpec({
    slug: 'get-equal-substrings-within-budget',
    title: 'Get Equal Substrings Within Budget',
    description: 'Given two strings s and t of equal length n and an integer maxCost, changing s[i] to t[i] costs |s[i] - t[i]|. Return the maximum length of a substring of s that can be changed to match the corresponding substring of t with total cost <= maxCost.',
    inputFormat: 'Line 1: s. Line 2: t. Line 3: maxCost.',
    outputFormat: 'Single integer: maximum length.',
    constraints: '1 <= n <= 10^5\n0 <= maxCost <= 10^6',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['variable-window'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns,t,mc=sys.stdin.read().split();mc=int(mc);l=c=best=0\nfor r in range(len(s)):\n    c+=abs(ord(s[r])-ord(t[r]))\n    while c>mc: c-=abs(ord(s[l])-ord(t[l]));l+=1\n    best=max(best,r-l+1)\nprint(best)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(), t = sc.next(); int mc = sc.nextInt(), l = 0, c = 0, best = 0;\n        for (int r = 0; r < s.length(); r++) { c += Math.abs(s.charAt(r) - t.charAt(r)); while (c > mc) { c -= Math.abs(s.charAt(l) - t.charAt(l)); l++; } best = Math.max(best, r - l + 1); }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <cmath>\n#include <algorithm>\nusing namespace std;\nint main() { string s, t; int mc; if (!(cin >> s >> t >> mc)) return 0; int l = 0, c = 0, best = 0; for (int r = 0; r < (int)s.size(); r++) { c += abs(s[r] - t[r]); while (c > mc) { c -= abs(s[l] - t[l]); l++; } best = max(best, r - l + 1); } cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char s[100005], t[100005];\nint main(void) { int mc; if (scanf("%100004s %100004s %d", s, t, &mc) != 3) return 0; int l = 0, c = 0, best = 0; for (int r = 0; s[r]; r++) { int d = s[r] - t[r]; if (d < 0) d = -d; c += d; while (c > mc) { int dl = s[l] - t[l]; if (dl < 0) dl = -dl; c -= dl; l++; } if (r - l + 1 > best) best = r - l + 1; } printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { s: 'abcd', t: 'bcdf', mc: 3 },
      { s: 'abcd', t: 'cdef', mc: 3 },
      { s: 'abcd', t: 'acde', mc: 0 },
      { s: 'a', t: 'z', mc: 24 },
      { s: 'a', t: 'z', mc: 25 },
      { s: 'krrgw', t: 'zjxss', mc: 19 },
      { s: 'abcd', t: 'abcd', mc: 0 },
      { s: 'abac', t: 'bcbd', mc: 2 },
      { s: 'pxezla', t: 'loewbi', mc: 25 },
      { s: 'aaaa', t: 'zzzz', mc: 50 },
    ],
    makeCase: ({ s, t, mc }) => ({ input: `${s}\n${t}\n${mc}`, output: solveEqualSubstrBudget(s, t, mc) }),
    explanations: ['"abc" -> "bcd" costs 3 -> length 3.', 'Only "a" -> "a" costs 0 -> length 1.'],
  }),

  // 11. k-radius-subarray-averages
  buildSpec({
    slug: 'k-radius-subarray-averages',
    title: 'K Radius Subarray Averages',
    description: 'Given a 0-indexed array nums of n integers and an integer k, the k-radius average for index i is the integer-floor average of nums[i-k..i+k] if i-k >= 0 and i+k < n, else -1. Print the resulting array of length n.',
    inputFormat: 'Line 1: n k. Line 2: n integers.',
    outputFormat: 'n space-separated integers.',
    constraints: '1 <= n <= 10^5\n0 <= k <= 10^5\n0 <= nums[i] <= 10^5',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.fixed-window',
    patternIds: ['fixed-window', 'range-sum'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n];res=[-1]*n;w=2*k+1\nif w<=n:\n    s=sum(a[:w]);res[k]=s//w\n    for i in range(w,n): s+=a[i]-a[i-w];res[i-k]=s//w\nprint(' '.join(map(str,res)))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); long[] a = new long[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextLong(); long[] res = new long[n]; Arrays.fill(res, -1); int w = 2 * k + 1;\n        if (w <= n) { long s = 0; for (int i = 0; i < w; i++) s += a[i]; res[k] = s / w; for (int i = w; i < n; i++) { s += a[i] - a[i - w]; res[i - k] = s / w; } }\n        StringBuilder sb = new StringBuilder(); for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(res[i]); }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; if (!(cin >> n >> k)) return 0; vector<long long> a(n), res(n, -1); for (int i = 0; i < n; i++) cin >> a[i]; long long w = 2LL * k + 1; if (w <= n) { long long s = 0; for (int i = 0; i < w; i++) s += a[i]; res[k] = s / w; for (int i = w; i < n; i++) { s += a[i] - a[i - w]; res[i - k] = s / w; } } for (int i = 0; i < n; i++) cout << (i ? " " : "") << res[i]; cout << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic long long a[100005], res[100005];\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); res[i] = -1; } long long w = 2LL * k + 1; if (w <= n) { long long s = 0; for (int i = 0; i < w; i++) s += a[i]; res[k] = s / w; for (int i = w; i < n; i++) { s += a[i] - a[i - w]; res[i - k] = s / w; } } for (int i = 0; i < n; i++) printf("%s%lld", i ? " " : "", res[i]); printf("\\n"); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(' '.join(['-1']*d[0]))\n`,
    },
    pairs: [
      { nums: [7, 4, 3, 9, 1, 8, 5, 2, 6], k: 3 },
      { nums: [100000], k: 0 },
      { nums: [8], k: 100000 },
      { nums: [1, 2, 3, 4, 5], k: 1 },
      { nums: [10, 20, 30], k: 2 },
      { nums: [100000, 100000, 100000], k: 1 },
      { nums: [1, 3, 5, 7, 9], k: 2 },
      { nums: [0, 0, 0, 0], k: 1 },
      { nums: [2, 4, 6, 8], k: 0 },
      { nums: [1, 10, 100, 1000, 10000], k: 1 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveKRadiusAvg(nums, k) }),
    explanations: ['Indices 3..5 have averages 5, 4, 4; others -1.', 'k=0 returns [100000].'],
  }),

  // 12. length-of-longest-subarray-with-at-most-k-frequency
  buildSpec({
    slug: 'length-of-longest-subarray-with-at-most-k-frequency',
    title: 'Length of Longest Subarray With at Most K Frequency',
    description: 'Given an integer array nums of length n and an integer k, return the length of the longest good subarray of nums where the frequency of each element in the subarray is <= k.',
    inputFormat: 'Line 1: n k. Line 2: n integers.',
    outputFormat: 'Single integer: maximum length.',
    constraints: '1 <= n <= 10^5\n1 <= nums[i] <= 10^9\n1 <= k <= n',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.frequency-window',
    patternIds: ['frequency-window', 'variable-window'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n]\nmp=defaultdict(int);l=best=0\nfor r,x in enumerate(a):\n    mp[x]+=1\n    while mp[x]>k: mp[a[l]]-=1;l+=1\n    best=max(best,r-l+1)\nprint(best)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt(); Map<Integer, Integer> mp = new HashMap<>(); int l = 0, best = 0;\n        for (int r = 0; r < n; r++) { mp.put(a[r], mp.getOrDefault(a[r], 0) + 1); while (mp.get(a[r]) > k) { mp.put(a[l], mp.get(a[l]) - 1); l++; } best = Math.max(best, r - l + 1); }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; if (!(cin >> n >> k)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; unordered_map<int, int> mp; int l = 0, best = 0; for (int r = 0; r < n; r++) { mp[a[r]]++; while (mp[a[r]] > k) mp[a[l++]]--; best = max(best, r - l + 1); } cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int v, idx; } P;\nint cmp(const void* a, const void* b) { const P *x = (const P*)a, *y = (const P*)b; return x->v != y->v ? (x->v > y->v) - (x->v < y->v) : x->idx - y->idx; }\nstatic int a[100005], cnt[100005]; static P ps[100005];\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); ps[i] = (P){a[i], i}; } qsort(ps, n, sizeof(P), cmp); int uid = 0; for (int i = 0; i < n; i++) { if (i > 0 && ps[i].v != ps[i-1].v) uid++; a[ps[i].idx] = uid; } int l = 0, best = 0; for (int r = 0; r < n; r++) { cnt[a[r]]++; while (cnt[a[r]] > k) cnt[a[l++]]--; if (r - l + 1 > best) best = r - l + 1; } printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      { nums: [1, 2, 3, 1, 2, 3, 1, 2], k: 2 },
      { nums: [1, 2, 1, 2, 1, 2, 1, 2], k: 1 },
      { nums: [5, 5, 5, 5, 5, 5, 5], k: 4 },
      { nums: [1], k: 1 },
      { nums: [1, 2, 3, 4], k: 1 },
      { nums: [2, 2, 3], k: 1 },
      { nums: [1, 1, 2, 2, 3, 3], k: 2 },
      { nums: [10, 10, 10], k: 3 },
      { nums: [1, 2, 1, 3, 1], k: 2 },
      { nums: [4, 4, 1, 4, 4], k: 2 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveLongestAtMostKFreq(nums, k) }),
    explanations: ['[1,2,3,1,2,3] has length 6.', '[1,2] has length 2.'],
  }),

  // 13. longest-substring-of-all-vowels-in-order
  buildSpec({
    slug: 'longest-substring-of-all-vowels-in-order',
    title: 'Longest Substring Of All Vowels in Order',
    description: 'A string is beautiful if it consists of English vowels ("a", "e", "i", "o", "u") in non-decreasing alphabetical order and all 5 vowels appear at least once. Given a vowel string word, return the length of the longest beautiful substring, or 0 if none exists.',
    inputFormat: 'Single string word.',
    outputFormat: 'Single integer: maximum length, or 0.',
    constraints: '1 <= |word| <= 5 * 10^5\nword contains only a, e, i, o, u',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['variable-window'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nw=sys.stdin.read().strip();best=0;cur=1;dist=1\nfor i in range(1,len(w)):\n    if w[i]==w[i-1]: cur+=1\n    elif w[i]>w[i-1]: cur+=1;dist+=1\n    else: cur=1;dist=1\n    if dist==5: best=max(best,cur)\nprint(best)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String w = sc.next(); int best = 0, cur = 1, dist = 1;\n        for (int i = 1; i < w.length(); i++) { if (w.charAt(i) == w.charAt(i-1)) cur++; else if (w.charAt(i) > w.charAt(i-1)) { cur++; dist++; } else { cur = 1; dist = 1; } if (dist == 5) best = Math.max(best, cur); }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); string w; if (!(cin >> w)) return 0; int best = 0, cur = 1, dist = 1; for (size_t i = 1; i < w.size(); i++) { if (w[i] == w[i-1]) cur++; else if (w[i] > w[i-1]) { cur++; dist++; } else { cur = 1; dist = 1; } if (dist == 5) best = max(best, cur); } cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char w[500005];\nint main(void) { if (scanf("%500004s", w) != 1) return 0; int best = 0, cur = 1, dist = 1; for (int i = 1; w[i]; i++) { if (w[i] == w[i-1]) cur++; else if (w[i] > w[i-1]) { cur++; dist++; } else { cur = 1; dist = 1; } if (dist == 5 && cur > best) best = cur; } printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      'aeiaaioaaaaeiiiiouuuooaauuaeiu',
      'aeeeiiiioooauuuaeiou',
      'a',
      'aeiou',
      'uoiea',
      'aaaaeeeeiiiioooouuuu',
      'aeio',
      'aeiaeiou',
      'aaeeiioouuaa',
      'aeiouaeiou',
    ],
    makeCase: (w) => ({ input: w, output: solveLongestVowelOrder(w) }),
    explanations: ['"aaaaeiiiiouuu" has length 13.', '"aeiou" at the end has length 5.'],
  }),

  // 14. longest-substring-with-at-most-two-distinct-characters
  buildSpec({
    slug: 'longest-substring-with-at-most-two-distinct-characters',
    title: 'Longest Substring with At Most Two Distinct Characters',
    description: 'Given a lowercase string s, return the length of the longest substring that contains at most 2 distinct characters.',
    inputFormat: 'Single string s.',
    outputFormat: 'Single integer: maximum length.',
    constraints: '1 <= |s| <= 10^5',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['variable-window', 'frequency-window'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\ns=sys.stdin.read().strip();mp=defaultdict(int);l=best=0\nfor r,c in enumerate(s):\n    mp[c]+=1\n    while len(mp)>2:\n        v=s[l];l+=1;mp[v]-=1\n        if mp[v]==0: del mp[v]\n    best=max(best,r-l+1)\nprint(best)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int[] cnt = new int[26]; int l = 0, d = 0, best = 0;\n        for (int r = 0; r < s.length(); r++) { if (++cnt[s.charAt(r)-'a'] == 1) d++; while (d > 2) if (--cnt[s.charAt(l++)-'a'] == 0) d--; best = Math.max(best, r - l + 1); }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main() { string s; if (!(cin >> s)) return 0; int cnt[26] = {0}, l = 0, d = 0, best = 0; for (int r = 0; r < (int)s.size(); r++) { if (++cnt[s[r]-'a'] == 1) d++; while (d > 2) if (--cnt[s[l++]-'a'] == 0) d--; best = max(best, r - l + 1); } cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char s[100005];\nint main(void) { if (scanf("%100004s", s) != 1) return 0; int cnt[26] = {0}, l = 0, d = 0, best = 0; for (int r = 0; s[r]; r++) { if (++cnt[s[r]-'a'] == 1) d++; while (d > 2) if (--cnt[s[l++]-'a'] == 0) d--; if (r - l + 1 > best) best = r - l + 1; } printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: ['eceba', 'ccaabbb', 'a', 'ab', 'abc', 'aaabbbccc', 'ababab', 'xyz', 'abaccc', 'aaaa'],
    makeCase: (s) => ({ input: s, output: solveLongestAtMostTwoDistinct(s) }),
    explanations: ['"ece" has length 3.', '"aabbb" has length 5.'],
  }),

  // 15. maximize-the-confusion-of-an-exam
  buildSpec({
    slug: 'maximize-the-confusion-of-an-exam',
    title: 'Maximize the Confusion of an Exam',
    description: 'Given a string answerKey of "T" and "F" and an integer k, you may flip at most k characters between T and F. Return the maximum number of consecutive "T"s or "F"s in the answer key.',
    inputFormat: 'Line 1: answerKey. Line 2: k.',
    outputFormat: 'Single integer: maximum consecutive identical answers.',
    constraints: '1 <= |answerKey| <= 5 * 10^4\n0 <= k <= |answerKey|',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['variable-window'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns,k=sys.stdin.read().split();k=int(k)\ndef f(ch):\n    l=bad=best=0\n    for r,c in enumerate(s):\n        if c!=ch: bad+=1\n        while bad>k:\n            if s[l]!=ch: bad-=1\n            l+=1\n        best=max(best,r-l+1)\n    return best\nprint(max(f('T'),f('F')))\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int f(String s, int k, char ch) { int l = 0, bad = 0, best = 0; for (int r = 0; r < s.length(); r++) { if (s.charAt(r) != ch) bad++; while (bad > k) if (s.charAt(l++) != ch) bad--; best = Math.max(best, r - l + 1); } return best; }\n    public static void main(String[] args) { Scanner sc = new Scanner(System.in); String s = sc.next(); int k = sc.nextInt(); System.out.println(Math.max(f(s, k, 'T'), f(s, k, 'F'))); }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint f(const string& s, int k, char ch) { int l = 0, bad = 0, best = 0; for (int r = 0; r < (int)s.size(); r++) { if (s[r] != ch) bad++; while (bad > k) if (s[l++] != ch) bad--; best = max(best, r - l + 1); } return best; }\nint main() { string s; int k; if (!(cin >> s >> k)) return 0; cout << max(f(s, k, 'T'), f(s, k, 'F')) << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char s[50005];\nint f(int k, char ch) { int l = 0, bad = 0, best = 0; for (int r = 0; s[r]; r++) { if (s[r] != ch) bad++; while (bad > k) if (s[l++] != ch) bad--; if (r - l + 1 > best) best = r - l + 1; } return best; }\nint main(void) { int k; if (scanf("%50004s %d", s, &k) != 2) return 0; int a = f(k, 'T'), b = f(k, 'F'); printf("%d\\n", a > b ? a : b); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      { s: 'TTFF', k: 2 },
      { s: 'TFFT', k: 1 },
      { s: 'TTFTTFTT', k: 1 },
      { s: 'T', k: 0 },
      { s: 'TFTF', k: 0 },
      { s: 'FFFF', k: 2 },
      { s: 'TTFFT', k: 1 },
      { s: 'FTFFT', k: 2 },
      { s: 'TTTFFF', k: 3 },
      { s: 'TFTFTF', k: 2 },
    ],
    makeCase: ({ s, k }) => ({ input: `${s}\n${k}`, output: solveMaxConfusion(s, k) }),
    explanations: ['Flip both F to T -> "TTTT" (4).', 'Flip one T or F -> 3.'],
  }),

  // 16. maximum-erasure-value
  buildSpec({
    slug: 'maximum-erasure-value',
    title: 'Maximum Erasure Value',
    description: 'Given an array of positive integers nums, you want to erase a subarray containing unique elements. Return the maximum score (sum of elements) you can get by erasing exactly one such subarray.',
    inputFormat: 'Line 1: n. Line 2: n positive integers.',
    outputFormat: 'Single integer: maximum sum of a unique-element subarray.',
    constraints: '1 <= n <= 10^5\n1 <= nums[i] <= 10^4',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['variable-window', 'duplicate-detection'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n]\nseen=set();l=s=best=0\nfor x in a:\n    while x in seen: seen.remove(a[l]);s-=a[l];l+=1\n    seen.add(x);s+=x;best=max(best,s)\nprint(best)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt(); boolean[] seen = new boolean[10005]; int l = 0, s = 0, best = 0;\n        for (int x : a) { while (seen[x]) { seen[a[l]] = false; s -= a[l++]; } seen[x] = true; s += x; best = Math.max(best, s); }\n        System.out.println(best);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; if (!(cin >> n)) return 0; vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i]; vector<char> seen(10005, 0); int l = 0, s = 0, best = 0; for (int x : a) { while (seen[x]) { seen[a[l]] = 0; s -= a[l++]; } seen[x] = 1; s += x; best = max(best, s); } cout << best << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[100005]; static char seen[10005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; for (int i = 0; i < n; i++) scanf("%d", &a[i]); int l = 0, s = 0, best = 0; for (int i = 0; i < n; i++) { int x = a[i]; while (seen[x]) { seen[a[l]] = 0; s -= a[l++]; } seen[x] = 1; s += x; if (s > best) best = s; } printf("%d\\n", best); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Sums all distinct elements in the whole array instead of contiguous subarray
      python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(sum(set(d[1:1+d[0]])))\n`,
    },
    pairs: [
      [4, 2, 4, 5, 6],
      [5, 2, 1, 2, 5, 2, 1, 2, 5],
      [10],
      [1, 1, 1, 1],
      [1, 2, 3, 4],
      [10, 1, 2, 1, 10],
      [5, 3, 5, 4, 5],
      [1, 2, 1, 3, 4],
      [100, 1, 100],
      [3, 1, 2, 3, 4, 5],
      [5, 1, 1, 10],
      [7, 1, 1, 9, 2],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveMaxErasureValue(a) }),
    explanations: ['[2,4,5,6] sums to 17.', '[5,2,1] sums to 8.'],
  }),
];

module.exports = { intermediateLegacyRepairBatch9C };
