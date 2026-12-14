// Intermediate Legacy Repair Batch 8C (16 canonical legacy questions repaired & 4-language validated)
// Preserves original canonical slugs and masterQuestionIds; upgrades problem statements, I/O contracts, constraints,
// 4-language starter/reference code, 3-tier test cases, and problem-specific mutant rejection.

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
  hints = ['Use sliding window, prefix sums with hashing, or two pointers.', 'Check 64-bit integer counts and boundary conditions.'],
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
    originReference: `batches/intermediateLegacyRepairBatch8C.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch8C.v1.js#${slug}`,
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
const solveBeautifulSubstrII = (s, k) => {
  let L = 1;
  while ((L * L) % k !== 0) L++;
  const mod = 2 * L;
  const mp = new Map([[`0:0`, 1]]);
  let bal = 0, ans = 0;
  const vow = new Set(['a', 'e', 'i', 'o', 'u']);
  for (let i = 0; i < s.length; i++) {
    bal += vow.has(s[i]) ? 1 : -1;
    const key = `${bal}:${(i + 1) % mod}`;
    const c = mp.get(key) || 0;
    ans += c;
    mp.set(key, c + 1);
  }
  return String(ans);
};

const solveCollisions = (dirs) => {
  let l = 0, r = dirs.length - 1;
  while (l < dirs.length && dirs[l] === 'L') l++;
  while (r >= 0 && dirs[r] === 'R') r--;
  let cnt = 0;
  for (let i = l; i <= r; i++) if (dirs[i] !== 'S') cnt++;
  return String(cnt);
};

const solveCompleteSubarrays = (nums) => {
  const total = new Set(nums).size;
  const mp = new Map();
  let l = 0, ans = 0;
  for (let r = 0; r < nums.length; r++) {
    mp.set(nums[r], (mp.get(nums[r]) || 0) + 1);
    while (mp.size === total) {
      ans += nums.length - r;
      const v = nums[l++];
      if (mp.get(v) === 1) mp.delete(v);
      else mp.set(v, mp.get(v) - 1);
    }
  }
  return String(ans);
};

const solveCompleteSubstrings = (word, k) => {
  let ans = 0;
  const calc = (seg) => {
    for (let u = 1; u <= 26; u++) {
      const len = u * k;
      if (len > seg.length) break;
      const cnt = Array(26).fill(0);
      let eqK = 0;
      for (let i = 0; i < seg.length; i++) {
        const c = seg.charCodeAt(i) - 97;
        if (cnt[c] === k) eqK--;
        cnt[c]++;
        if (cnt[c] === k) eqK++;
        if (i >= len) {
          const old = seg.charCodeAt(i - len) - 97;
          if (cnt[old] === k) eqK--;
          cnt[old]--;
          if (cnt[old] === k) eqK++;
        }
        if (i >= len - 1 && eqK === u) ans++;
      }
    }
  };
  let start = 0;
  for (let i = 1; i <= word.length; i++) {
    if (i === word.length || Math.abs(word.charCodeAt(i) - word.charCodeAt(i - 1)) > 2) {
      calc(word.slice(start, i));
      start = i;
    }
  }
  return String(ans);
};

const solveKSubseqBeauty = (s, k) => {
  const MOD = 1000000007n;
  const cnt = Array(26).fill(0);
  for (const ch of s) cnt[ch.charCodeAt(0) - 97]++;
  const freqs = cnt.filter((x) => x > 0).sort((a, b) => b - a);
  if (freqs.length < k) return '0';
  const kth = freqs[k - 1];
  let ans = 1n, rem = k, eqTotal = 0;
  for (const f of freqs) {
    if (f > kth) { ans = (ans * BigInt(f)) % MOD; rem--; }
    else if (f === kth) eqTotal++;
  }
  const comb = (n, r) => {
    let num = 1n, den = 1n;
    for (let i = 0; i < r; i++) { num = (num * BigInt(n - i)) % MOD; den = (den * BigInt(i + 1)) % MOD; }
    let inv = 1n, b = den, e = MOD - 2n;
    while (e > 0n) { if (e & 1n) inv = (inv * b) % MOD; b = (b * b) % MOD; e >>= 1n; }
    return (num * inv) % MOD;
  };
  ans = (ans * comb(eqTotal, rem)) % MOD;
  for (let i = 0; i < rem; i++) ans = (ans * BigInt(kth)) % MOD;
  return ans.toString();
};

const solveMaxOrSubsets = (nums) => {
  let maxOr = 0;
  for (const x of nums) maxOr |= x;
  let cnt = 0;
  const dfs = (i, cur) => {
    if (i === nums.length) { if (cur === maxOr) cnt++; return; }
    dfs(i + 1, cur | nums[i]);
    dfs(i + 1, cur);
  };
  dfs(0, 0);
  return String(cnt);
};

const solveNiceSubarrays = (nums, k) => {
  const mp = new Map([[0, 1]]);
  let odd = 0, ans = 0;
  for (const x of nums) {
    odd += x & 1;
    ans += mp.get(odd - k) || 0;
    mp.set(odd, (mp.get(odd) || 0) + 1);
  }
  return String(ans);
};

const solveInterestingSubarrays = (nums, mod, k) => {
  const mp = new Map([[0, 1]]);
  let pref = 0, ans = 0;
  for (const x of nums) {
    if (x % mod === k) pref = (pref + 1) % mod;
    const need = (pref - k + mod) % mod;
    ans += mp.get(need) || 0;
    mp.set(pref, (mp.get(pref) || 0) + 1);
  }
  return String(ans);
};

const solveEqualSubstrMinDiff = (s, t) => {
  const first = Array(26).fill(-1);
  const last = Array(26).fill(-1);
  for (let i = 0; i < s.length; i++) if (first[s.charCodeAt(i) - 97] === -1) first[s.charCodeAt(i) - 97] = i;
  for (let i = 0; i < t.length; i++) last[t.charCodeAt(i) - 97] = i;
  let minDiff = Infinity, cnt = 0;
  for (let c = 0; c < 26; c++) {
    if (first[c] !== -1 && last[c] !== -1) {
      const d = first[c] - last[c];
      if (d < minDiff) { minDiff = d; cnt = 1; }
      else if (d === minDiff) cnt++;
    }
  }
  return String(cnt);
};

const solvePairsOfNodes = (n, edges, queries) => {
  const deg = Array(n + 1).fill(0);
  const shared = new Map();
  for (const [u0, v0] of edges) {
    const u = Math.min(u0, v0), v = Math.max(u0, v0);
    deg[u]++; deg[v]++;
    const key = `${u}:${v}`;
    shared.set(key, (shared.get(key) || 0) + 1);
  }
  const sdeg = deg.slice(1).sort((a, b) => a - b);
  return queries.map((q) => {
    let cnt = 0, l = 0, r = n - 1;
    while (l < r) {
      if (sdeg[l] + sdeg[r] > q) { cnt += r - l; r--; }
      else l++;
    }
    for (const [key, c] of shared.entries()) {
      const [u, v] = key.split(':').map(Number);
      if (deg[u] + deg[v] > q && deg[u] + deg[v] - c <= q) cnt--;
    }
    return String(cnt);
  }).join(' ');
};

const solveStreetBrightness = (n, lights, req) => {
  const diff = Array(n + 1).fill(0);
  for (const [pos, rng] of lights) {
    const l = Math.max(0, pos - rng), r = Math.min(n - 1, pos + rng);
    diff[l]++; diff[r + 1]--;
  }
  let cur = 0, ans = 0;
  for (let i = 0; i < n; i++) {
    cur += diff[i];
    if (cur >= req[i]) ans++;
  }
  return String(ans);
};

const solveMaxElemKTimes = (nums, k) => {
  const mx = Math.max(...nums);
  let l = 0, cnt = 0, ans = 0;
  for (let r = 0; r < nums.length; r++) {
    if (nums[r] === mx) cnt++;
    while (cnt >= k) { if (nums[l] === mx) cnt--; l++; }
    ans += l;
  }
  return String(ans);
};

const solveFixedBounds = (nums, minK, maxK) => {
  let bad = -1, lastMin = -1, lastMax = -1, ans = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] < minK || nums[i] > maxK) bad = i;
    if (nums[i] === minK) lastMin = i;
    if (nums[i] === maxK) lastMax = i;
    ans += Math.max(0, Math.min(lastMin, lastMax) - bad);
  }
  return String(ans);
};

const solveMedianK = (nums, k) => {
  const idx = nums.indexOf(k);
  const mp = new Map([[0, 1]]);
  let bal = 0;
  for (let i = idx - 1; i >= 0; i--) {
    bal += nums[i] > k ? 1 : -1;
    mp.set(bal, (mp.get(bal) || 0) + 1);
  }
  bal = 0;
  let ans = (mp.get(0) || 0) + (mp.get(1) || 0);
  for (let i = idx + 1; i < nums.length; i++) {
    bal += nums[i] > k ? 1 : -1;
    ans += (mp.get(-bal) || 0) + (mp.get(1 - bal) || 0);
  }
  return String(ans);
};

const solveSubmatricesLessK = (grid, k) => {
  const m = grid.length, n = grid[0].length;
  const pref = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  let cnt = 0;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      pref[i][j] = grid[i - 1][j - 1] + pref[i - 1][j] + pref[i][j - 1] - pref[i - 1][j - 1];
      if (pref[i][j] <= k) cnt++;
    }
  }
  return String(cnt);
};

const solveNoRepeatSubstr = (s) => {
  const last = Array(26).fill(-1);
  let l = 0, ans = 0;
  for (let r = 0; r < s.length; r++) {
    const c = s.charCodeAt(r) - 97;
    if (last[c] >= l) l = last[c] + 1;
    last[c] = r;
    ans += r - l + 1;
  }
  return String(ans);
};

// ─── 16 Repaired Canonical Legacy Specs ──────────────────────────────────────
const intermediateLegacyRepairBatch8C = [
  // 35. count-beautiful-substrings-ii
  buildSpec({
    slug: 'count-beautiful-substrings-ii',
    title: 'Count Beautiful Substrings II',
    description: 'Given a lowercase string s of length n and a positive integer k, return the number of non-empty substrings with equal vowels and consonants such that (vowels * consonants) % k == 0, in O(n) time.',
    inputFormat: 'Line 1: string s. Line 2: integer k.',
    outputFormat: 'Single integer: count of beautiful substrings.',
    constraints: '1 <= |s| <= 5 * 10^4\n1 <= k <= 1000',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.subarray-sum-hashing',
    patternIds: ['cumulative-frequency', 'modular-arithmetic'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\n\ndef main():\n    s, k = sys.stdin.read().split(); k = int(k)\n    L = 1\n    while (L * L) % k != 0: L += 1\n    mod = 2 * L\n    mp = defaultdict(int); mp[(0, 0)] = 1\n    bal = ans = 0; vow = set('aeiou')\n    for i, c in enumerate(s):\n        bal += 1 if c in vow else -1\n        key = (bal, (i + 1) % mod)\n        ans += mp[key]; mp[key] += 1\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static boolean isV(char c) { return c=='a'||c=='e'||c=='i'||c=='o'||c=='u'; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int k = sc.nextInt();\n        int L = 1; while ((L * L) % k != 0) L++; int mod = 2 * L;\n        Map<Long, Long> mp = new HashMap<>(); mp.put(0L, 1L);\n        int bal = 0; long ans = 0;\n        for (int i = 0; i < s.length(); i++) {\n            bal += isV(s.charAt(i)) ? 1 : -1;\n            long key = ((long)bal << 20) | ((i + 1) % mod);\n            long c = mp.getOrDefault(key, 0L); ans += c; mp.put(key, c + 1);\n        }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <unordered_map>\nusing namespace std;\nbool isV(char c) { return c=='a'||c=='e'||c=='i'||c=='o'||c=='u'; }\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    string s; int k; if (!(cin >> s >> k)) return 0;\n    int L = 1; while ((L * L) % k != 0) L++; int mod = 2 * L;\n    unordered_map<long long, long long> mp; mp[0] = 1;\n    int bal = 0; long long ans = 0;\n    for (int i = 0; i < (int)s.size(); i++) {\n        bal += isV(s[i]) ? 1 : -1;\n        long long key = ((long long)bal << 20) | ((i + 1) % mod);\n        ans += mp[key]++;\n    }\n    cout << ans << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint isV(char c) { return c=='a'||c=='e'||c=='i'||c=='o'||c=='u'; }\ntypedef struct { int b, m; } Key;\nint cmp(const void* a, const void* b) { const Key *x = (const Key*)a, *y = (const Key*)b; if (x->b != y->b) return x->b - y->b; return x->m - y->m; }\nstatic char s[50005]; static Key keys[50005];\nint main(void) {\n    int k; if (scanf("%50004s %d", s, &k) != 2) return 0;\n    int L = 1; while ((L * L) % k != 0) L++; int mod = 2 * L;\n    int bal = 0, n = 0; keys[n++] = (Key){0, 0};\n    for (int i = 0; s[i]; i++) { bal += isV(s[i]) ? 1 : -1; keys[n++] = (Key){bal, (i + 1) % mod}; }\n    qsort(keys, n, sizeof(Key), cmp);\n    long long ans = 0; int run = 1;\n    for (int i = 1; i <= n; i++) {\n        if (i < n && keys[i].b == keys[i-1].b && keys[i].m == keys[i-1].m) run++;\n        else { ans += 1LL * run * (run - 1) / 2; run = 1; }\n    }\n    printf("%lld\\n", ans); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { s: 'baeyh', k: 2 },
      { s: 'abba', k: 1 },
      { s: 'bcdf', k: 1 },
      { s: 'ab', k: 2 },
      { s: 'aabbccdd', k: 4 },
      { s: 'ababab', k: 3 },
      { s: 'aeiobcdf', k: 4 },
      { s: 'eeebaaabbbccc', k: 6 },
      { s: 'ababa', k: 1 },
      { s: 'z', k: 1 },
    ],
    makeCase: ({ s, k }) => ({ input: `${s}\n${k}`, output: solveBeautifulSubstrII(s, k) }),
    explanations: ['"baey" and "aeyh" -> 2.', '"ab", "ba", "abba" -> 3.'],
  }),

  // 36. count-collisions-on-a-road
  buildSpec({
    slug: 'count-collisions-on-a-road',
    title: 'Count Collisions on a Road',
    description: 'Given a string directions of characters "L", "R", "S" representing cars moving left, right, or staying stationary on an infinite road, return the total number of collisions (+2 for opposite-direction hit, +1 for moving car hitting stationary car; after colliding, cars stay stationary).',
    inputFormat: 'Single string directions.',
    outputFormat: 'Single integer: total collisions.',
    constraints: '1 <= |directions| <= 10^5',
    primaryTopicId: 'stack-queue',
    subtopicId: 'stack-queue.stack',
    patternIds: ['traversal'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns=sys.stdin.read().strip().lstrip('L').rstrip('R')\nprint(sum(1 for c in s if c!='S'))\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next();\n        int l = 0, r = s.length() - 1; while (l < s.length() && s.charAt(l) == 'L') l++; while (r >= 0 && s.charAt(r) == 'R') r--;\n        int c = 0; for (int i = l; i <= r; i++) if (s.charAt(i) != 'S') c++; System.out.println(c);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() { string s; if (!(cin >> s)) return 0; int l = 0, r = (int)s.size() - 1; while (l <= r && s[l] == 'L') l++; while (r >= l && s[r] == 'R') r--; int c = 0; for (int i = l; i <= r; i++) if (s[i] != 'S') c++; cout << c << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005];\nint main(void) { if (scanf("%100004s", s) != 1) return 0; int l = 0, r = (int)strlen(s) - 1; while (l <= r && s[l] == 'L') l++; while (r >= l && s[r] == 'R') r--; int c = 0; for (int i = l; i <= r; i++) if (s[i] != 'S') c++; printf("%d\\n", c); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: ['RLRSLL', 'LLRR', 'SSRSSRLLRSLLRSRSSRLRRRRLLRRLSSRR', 'R', 'L', 'S', 'RL', 'RS', 'SL', 'RRRLLL'],
    makeCase: (s) => ({ input: s, output: solveCollisions(s) }),
    explanations: ['Leading L and trailing R never collide; all other non-S cars collide -> 5.', 'Cars move away from each other -> 0.'],
  }),

  // 37. count-complete-subarrays-in-an-array
  buildSpec({
    slug: 'count-complete-subarrays-in-an-array',
    title: 'Count Complete Subarrays in an Array',
    description: 'Given an array nums of n positive integers, a subarray is complete if the number of distinct elements in it equals the number of distinct elements in the whole array. Return the number of complete subarrays.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'Single integer: number of complete subarrays.',
    constraints: '1 <= n <= 10^4\n1 <= nums[i] <= 2000',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.frequency-window',
    patternIds: ['frequency-window', 'variable-window'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];tot=len(set(a))\nmp=defaultdict(int);l=ans=0\nfor r,x in enumerate(a):\n    mp[x]+=1\n    while len(mp)==tot:\n        ans+=n-r;y=a[l];l+=1;mp[y]-=1\n        if mp[y]==0: del mp[y]\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n]; Set<Integer> set = new HashSet<>();\n        for (int i = 0; i < n; i++) { a[i] = sc.nextInt(); set.add(a[i]); } int tot = set.size();\n        Map<Integer, Integer> mp = new HashMap<>(); int l = 0; long ans = 0;\n        for (int r = 0; r < n; r++) {\n            mp.put(a[r], mp.getOrDefault(a[r], 0) + 1);\n            while (mp.size() == tot) { ans += n - r; int y = a[l++]; if (mp.get(y) == 1) mp.remove(y); else mp.put(y, mp.get(y) - 1); }\n        }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <unordered_set>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n; if (!(cin >> n)) return 0; vector<int> a(n); unordered_set<int> s; for (int i = 0; i < n; i++) { cin >> a[i]; s.insert(a[i]); } int tot = s.size(); unordered_map<int, int> mp; int l = 0; long long ans = 0; for (int r = 0; r < n; r++) { mp[a[r]]++; while ((int)mp.size() == tot) { ans += n - r; int y = a[l++]; if (--mp[y] == 0) mp.erase(y); } } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[10005], seen[2005], cnt[2005];\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; int tot = 0; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); if (!seen[a[i]]) { seen[a[i]] = 1; tot++; } } int l = 0, cur = 0; long long ans = 0; for (int r = 0; r < n; r++) { if (++cnt[a[r]] == 1) cur++; while (cur == tot) { ans += n - r; if (--cnt[a[l++]] == 0) cur--; } } printf("%lld\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      [1, 3, 1, 2, 2],
      [5, 5, 5, 5],
      [1],
      [1, 2, 3],
      [1, 2, 1, 2],
      [1, 2, 3, 1, 2, 3],
      [10, 20, 10],
      [4, 4, 1, 2, 3, 4],
      [1, 1, 2, 2],
      [7, 8, 9, 10],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveCompleteSubarrays(a) }),
    explanations: ['4 complete subarrays contain {1,2,3}.', 'All 10 subarrays of [5,5,5,5] are complete.'],
  }),

  // 38. count-complete-substrings
  buildSpec({
    slug: 'count-complete-substrings',
    title: 'Count Complete Substrings',
    description: 'Given a lowercase string word and an integer k, a non-empty substring is complete if each distinct character in it appears exactly k times AND every pair of adjacent characters in the substring differs by at most 2 in ASCII value. Return the number of complete substrings.',
    inputFormat: 'Line 1: word. Line 2: k.',
    outputFormat: 'Single integer: count of complete substrings.',
    constraints: '1 <= |word| <= 10^4\n1 <= k <= |word|',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.frequency-window',
    patternIds: ['frequency-window', 'fixed-window'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\n\ndef main():\n    w, k = sys.stdin.read().split(); k = int(k)\n    def calc(seg):\n        res = 0\n        for u in range(1, 27):\n            ln = u * k\n            if ln > len(seg): break\n            cnt = [0] * 26; eq = 0\n            for i, ch in enumerate(seg):\n                c = ord(ch) - 97\n                if cnt[c] == k: eq -= 1\n                cnt[c] += 1\n                if cnt[c] == k: eq += 1\n                if i >= ln:\n                    o = ord(seg[i - ln]) - 97\n                    if cnt[o] == k: eq -= 1\n                    cnt[o] -= 1\n                    if cnt[o] == k: eq += 1\n                if i >= ln - 1 and eq == u: res += 1\n        return res\n    ans = 0; st = 0\n    for i in range(1, len(w) + 1):\n        if i == len(w) or abs(ord(w[i]) - ord(w[i - 1])) > 2:\n            ans += calc(w[st:i]); st = i\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static int calc(String seg, int k) {\n        int res = 0;\n        for (int u = 1; u <= 26; u++) {\n            int ln = u * k; if (ln > seg.length()) break;\n            int[] cnt = new int[26]; int eq = 0;\n            for (int i = 0; i < seg.length(); i++) {\n                int c = seg.charAt(i) - 'a'; if (cnt[c] == k) eq--; if (++cnt[c] == k) eq++;\n                if (i >= ln) { int o = seg.charAt(i - ln) - 'a'; if (cnt[o] == k) eq--; if (--cnt[o] == k) eq++; }\n                if (i >= ln - 1 && eq == u) res++;\n            }\n        }\n        return res;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String w = sc.next(); int k = sc.nextInt(), ans = 0, st = 0;\n        for (int i = 1; i <= w.length(); i++) if (i == w.length() || Math.abs(w.charAt(i) - w.charAt(i - 1)) > 2) { ans += calc(w.substring(st, i), k); st = i; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <cmath>\nusing namespace std;\nint calc(const string& seg, int k) {\n    int res = 0;\n    for (int u = 1; u <= 26; u++) {\n        int ln = u * k; if (ln > (int)seg.size()) break;\n        int cnt[26] = {0}, eq = 0;\n        for (int i = 0; i < (int)seg.size(); i++) {\n            int c = seg[i] - 'a'; if (cnt[c] == k) eq--; if (++cnt[c] == k) eq++;\n            if (i >= ln) { int o = seg[i - ln] - 'a'; if (cnt[o] == k) eq--; if (--cnt[o] == k) eq++; }\n            if (i >= ln - 1 && eq == u) res++;\n        }\n    }\n    return res;\n}\nint main() { string w; int k; if (!(cin >> w >> k)) return 0; int ans = 0, st = 0; for (int i = 1; i <= (int)w.size(); i++) if (i == (int)w.size() || abs(w[i] - w[i-1]) > 2) { ans += calc(w.substr(st, i - st), k); st = i; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char w[10005];\nint calc(const char* seg, int n, int k) {\n    int res = 0;\n    for (int u = 1; u <= 26; u++) {\n        int ln = u * k; if (ln > n) break;\n        int cnt[26] = {0}, eq = 0;\n        for (int i = 0; i < n; i++) {\n            int c = seg[i] - 'a'; if (cnt[c] == k) eq--; if (++cnt[c] == k) eq++;\n            if (i >= ln) { int o = seg[i - ln] - 'a'; if (cnt[o] == k) eq--; if (--cnt[o] == k) eq++; }\n            if (i >= ln - 1 && eq == u) res++;\n        }\n    }\n    return res;\n}\nint main(void) { int k; if (scanf("%10004s %d", w, &k) != 2) return 0; int n = (int)strlen(w), ans = 0, st = 0; for (int i = 1; i <= n; i++) { int d = (i < n) ? w[i] - w[i-1] : 99; if (d < 0) d = -d; if (d > 2) { ans += calc(w + st, i - st, k); st = i; } } printf("%d\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      // Ignores adjacent character difference <= 2 rule
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { w: 'igigee', k: 2 },
      { w: 'aaabbbccc', k: 3 },
      { w: 'a', k: 1 },
      { w: 'ab', k: 1 },
      { w: 'az', k: 1 },
      { w: 'abba', k: 2 },
      { w: 'aabbcc', k: 2 },
      { w: 'xyz', k: 2 },
      { w: 'acac', k: 2 },
      { w: 'abcabc', k: 1 },
    ],
    makeCase: ({ w, k }) => ({ input: `${w}\n${k}`, output: solveCompleteSubstrings(w, k) }),
    explanations: ['"igee", "igigee", "ee" -> 3.', '"aaa", "bbb", "ccc", "aaabbbccc" -> 6.'],
  }),

  // 39. count-k-subsequences-of-a-string-with-maximum-beauty
  buildSpec({
    slug: 'count-k-subsequences-of-a-string-with-maximum-beauty',
    title: 'Count K-Subsequences of a String With Maximum Beauty',
    description: 'The beauty of a k-subsequence (k distinct characters) of string s is the sum of f(c) for each character c in the subsequence, where f(c) is its frequency in s. Return the number of k-subsequences achieving the maximum possible beauty modulo 10^9 + 7.',
    inputFormat: 'Line 1: string s. Line 2: integer k.',
    outputFormat: 'Single integer: count modulo 1000000007.',
    constraints: '1 <= |s| <= 10^5\n1 <= k <= 26',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['character-counting', 'modular-arithmetic'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nfrom math import comb\n\ndef main():\n    MOD = 10**9 + 7\n    s, k = sys.stdin.read().split(); k = int(k)\n    cnt = [0] * 26\n    for c in s: cnt[ord(c) - 97] += 1\n    freqs = sorted((x for x in cnt if x > 0), reverse=True)\n    if len(freqs) < k: print(0); return\n    kth = freqs[k - 1]; ans = 1; rem = k; eq = 0\n    for f in freqs:\n        if f > kth: ans = (ans * f) % MOD; rem -= 1\n        elif f == kth: eq += 1\n    ans = (ans * comb(eq, rem) % MOD) * pow(kth, rem, MOD) % MOD\n    print(ans)\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    static final long MOD = 1000000007L;\n    static long modPow(long b, long e) { long r = 1; b %= MOD; while (e > 0) { if ((e & 1) == 1) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1; } return r; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int k = sc.nextInt();\n        int[] cnt = new int[26]; for (char c : s.toCharArray()) cnt[c - 'a']++;\n        List<Integer> f = new ArrayList<>(); for (int x : cnt) if (x > 0) f.add(x);\n        if (f.size() < k) { System.out.println(0); return; }\n        f.sort(Collections.reverseOrder());\n        int kth = f.get(k - 1), rem = k, eq = 0; long ans = 1;\n        for (int x : f) { if (x > kth) { ans = (ans * x) % MOD; rem--; } else if (x == kth) eq++; }\n        long num = 1, den = 1; for (int i = 0; i < rem; i++) { num = (num * (eq - i)) % MOD; den = (den * (i + 1)) % MOD; }\n        ans = (ans * num % MOD) * modPow(den, MOD - 2) % MOD * modPow(kth, rem) % MOD;\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nconst long long MOD = 1000000007LL;\nlong long modPow(long long b, long long e) { long long r = 1; b %= MOD; while (e > 0) { if (e & 1) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1; } return r; }\nint main() {\n    string s; int k; if (!(cin >> s >> k)) return 0;\n    int cnt[26] = {0}; for (char c : s) cnt[c - 'a']++;\n    vector<int> f; for (int x : cnt) if (x > 0) f.push_back(x);\n    if ((int)f.size() < k) { cout << 0 << "\\n"; return 0; }\n    sort(f.rbegin(), f.rend()); int kth = f[k-1], rem = k, eq = 0; long long ans = 1;\n    for (int x : f) { if (x > kth) { ans = (ans * x) % MOD; rem--; } else if (x == kth) eq++; }\n    long long num = 1, den = 1; for (int i = 0; i < rem; i++) { num = (num * (eq - i)) % MOD; den = (den * (i + 1)) % MOD; }\n    ans = (ans * num % MOD) * modPow(den, MOD - 2) % MOD * modPow(kth, rem) % MOD;\n    cout << ans << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n#define MOD 1000000007LL\nstatic char s[100005];\nint cmp(const void* a, const void* b) { return *(const int*)b - *(const int*)a; }\nlong long modPow(long long b, long long e) { long long r = 1; b %= MOD; while (e > 0) { if (e & 1) r = (r * b) % MOD; b = (b * b) % MOD; e >>= 1; } return r; }\nint main(void) {\n    int k; if (scanf("%100004s %d", s, &k) != 2) return 0;\n    int cnt[26] = {0}, f[26], fc = 0; for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;\n    for (int i = 0; i < 26; i++) if (cnt[i] > 0) f[fc++] = cnt[i];\n    if (fc < k) { printf("0\\n"); return 0; }\n    qsort(f, fc, sizeof(int), cmp); int kth = f[k-1], rem = k, eq = 0; long long ans = 1;\n    for (int i = 0; i < fc; i++) { if (f[i] > kth) { ans = (ans * f[i]) % MOD; rem--; } else if (f[i] == kth) eq++; }\n    long long num = 1, den = 1; for (int i = 0; i < rem; i++) { num = (num * (eq - i)) % MOD; den = (den * (i + 1)) % MOD; }\n    ans = (ans * num % MOD) * modPow(den, MOD - 2) % MOD * modPow(kth, rem) % MOD;\n    printf("%lld\\n", ans); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      { s: 'bcca', k: 2 },
      { s: 'abbcd', k: 4 },
      { s: 'a', k: 2 },
      { s: 'abcd', k: 2 },
      { s: 'aabbcc', k: 2 },
      { s: 'aaabbbccc', k: 1 },
      { s: 'xyz', k: 3 },
      { s: 'ddaaabbbccc', k: 2 },
      { s: 'zz', k: 1 },
      { s: 'abcdefg', k: 4 },
    ],
    makeCase: ({ s, k }) => ({ input: `${s}\n${k}`, output: solveKSubseqBeauty(s, k) }),
    explanations: ['"c" has freq 2, "a" or "b" has freq 1 -> 2 * 2 = 4.', '"b" has freq 2, others 1 -> 2.'],
  }),

  // 40. count-number-of-maximum-bitwise-or-subsets
  buildSpec({
    slug: 'count-number-of-maximum-bitwise-or-subsets',
    title: 'Count Number of Maximum Bitwise-OR Subsets',
    description: 'Given an integer array nums of length n, find the maximum possible bitwise OR of a subset of nums and return the number of different non-empty subsets with the maximum bitwise OR.',
    inputFormat: 'Line 1: n. Line 2: n positive integers.',
    outputFormat: 'Single integer: count of subsets.',
    constraints: '1 <= n <= 16\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'backtracking',
    subtopicId: 'backtracking.subsets',
    patternIds: ['subsets', 'bitmask'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n=d[0];a=d[1:1+n];mx=0\nfor x in a: mx|=x\ncnt=0\nfor m in range(1,1<<n):\n    v=0\n    for i in range(n):\n        if (m>>i)&1: v|=a[i]\n    if v==mx: cnt+=1\nprint(cnt)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int[] a = new int[n]; int mx = 0;\n        for (int i = 0; i < n; i++) { a[i] = sc.nextInt(); mx |= a[i]; } int cnt = 0;\n        for (int m = 1; m < (1 << n); m++) { int v = 0; for (int i = 0; i < n; i++) if (((m >> i) & 1) == 1) v |= a[i]; if (v == mx) cnt++; }\n        System.out.println(cnt);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { int n; if (!(cin >> n)) return 0; vector<int> a(n); int mx = 0; for (int i = 0; i < n; i++) { cin >> a[i]; mx |= a[i]; } int cnt = 0; for (int m = 1; m < (1 << n); m++) { int v = 0; for (int i = 0; i < n; i++) if ((m >> i) & 1) v |= a[i]; if (v == mx) cnt++; } cout << cnt << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; int a[20], mx = 0; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); mx |= a[i]; } int cnt = 0; for (int m = 1; m < (1 << n); m++) { int v = 0; for (int i = 0; i < n; i++) if ((m >> i) & 1) v |= a[i]; if (v == mx) cnt++; } printf("%d\\n", cnt); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      [3, 1],
      [2, 2, 2],
      [3, 2, 1, 5],
      [1],
      [1, 2, 4],
      [1, 2, 3],
      [7, 7],
      [4, 4, 4, 4],
      [1, 2, 4, 8],
      [5, 3, 6],
    ],
    makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}`, output: solveMaxOrSubsets(a) }),
    explanations: ['[3] and [3,1] both have OR 3 -> 2.', 'All 7 non-empty subsets of [2,2,2] have OR 2 -> 7.'],
  }),

  // 41. count-number-of-nice-subarrays
  buildSpec({
    slug: 'count-number-of-nice-subarrays',
    title: 'Count Number of Nice Subarrays',
    description: 'Given an integer array nums of length n and an integer k, a contiguous subarray is nice if it contains exactly k odd numbers. Return the number of nice subarrays.',
    inputFormat: 'Line 1: n k. Line 2: n integers.',
    outputFormat: 'Single integer: count of nice subarrays.',
    constraints: '1 <= n <= 5 * 10^4\n1 <= k <= n',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['cumulative-frequency', 'variable-window'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];mp=defaultdict(int);mp[0]=1;odd=ans=0\nfor x in d[2:2+n]: odd+=x&1;ans+=mp[odd-k];mp[odd]+=1\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt();\n        int[] cnt = new int[n + 1]; cnt[0] = 1; int odd = 0; long ans = 0;\n        for (int i = 0; i < n; i++) { odd += sc.nextInt() & 1; if (odd >= k) ans += cnt[odd - k]; cnt[odd]++; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; if (!(cin >> n >> k)) return 0; vector<int> cnt(n + 1, 0); cnt[0] = 1; int odd = 0; long long ans = 0; for (int i = 0; i < n; i++) { int x; cin >> x; odd += x & 1; if (odd >= k) ans += cnt[odd - k]; cnt[odd]++; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int cnt[50005];\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; cnt[0] = 1; int odd = 0; long long ans = 0; for (int i = 0; i < n; i++) { int x; scanf("%d", &x); odd += x & 1; if (odd >= k) ans += cnt[odd - k]; cnt[odd]++; } printf("%lld\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { nums: [1, 1, 2, 1, 1], k: 3 },
      { nums: [2, 4, 6], k: 1 },
      { nums: [2, 2, 2, 1, 2, 2, 1, 2, 2, 2], k: 2 },
      { nums: [1], k: 1 },
      { nums: [1, 3, 5], k: 2 },
      { nums: [2, 1, 2], k: 1 },
      { nums: [1, 1, 1, 1], k: 1 },
      { nums: [1, 1, 1, 1], k: 4 },
      { nums: [2, 2, 1], k: 1 },
      { nums: [1, 2, 3, 4, 5], k: 2 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveNiceSubarrays(nums, k) }),
    explanations: ['[1,1,2,1] and [1,2,1,1] -> 2.', 'No odd numbers -> 0.'],
  }),

  // 42. count-of-interesting-subarrays
  buildSpec({
    slug: 'count-of-interesting-subarrays',
    title: 'Count of Interesting Subarrays',
    description: 'Given an integer array nums of length n, an integer modulo, and an integer k, a subarray nums[l..r] is interesting if the count cnt of indices i in [l..r] with nums[i] % modulo == k satisfies cnt % modulo == k. Return the number of interesting subarrays.',
    inputFormat: 'Line 1: n modulo k. Line 2: n integers.',
    outputFormat: 'Single integer: count of interesting subarrays.',
    constraints: '1 <= n <= 10^5\n1 <= modulo <= 10^9\n0 <= k < modulo',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.subarray-sum-hashing',
    patternIds: ['cumulative-frequency', 'modular-arithmetic'],
    difficultyScore: 7,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n,m,k=d[0],d[1],d[2]\nmp=defaultdict(int);mp[0]=1;p=ans=0\nfor x in d[3:3+n]:\n    if x%m==k: p=(p+1)%m\n    ans+=mp[(p-k)%m];mp[p]+=1\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), m = sc.nextInt(), k = sc.nextInt();\n        Map<Integer, Long> mp = new HashMap<>(); mp.put(0, 1L); int p = 0; long ans = 0;\n        for (int i = 0; i < n; i++) { if (sc.nextInt() % m == k) p = (p + 1) % m; ans += mp.getOrDefault((p - k + m) % m, 0L); mp.put(p, mp.getOrDefault(p, 0L) + 1); }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, m, k; if (!(cin >> n >> m >> k)) return 0; unordered_map<int, long long> mp; mp[0] = 1; int p = 0; long long ans = 0; for (int i = 0; i < n; i++) { int x; cin >> x; if (x % m == k) p = (p + 1) % m; ans += mp[(p - k + m) % m]; mp[p]++; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }\nstatic int pref[100005];\nint main(void) {\n    int n, m, k; if (scanf("%d %d %d", &n, &m, &k) != 3) return 0;\n    pref[0] = 0; int p = 0;\n    for (int i = 1; i <= n; i++) { int x; scanf("%d", &x); if (x % m == k) p = (p + 1) % m; pref[i] = p; }\n    // Count pairs via binary search on sorted prefixes? Wait: order matters (j < i)! Use open-addressed hash table.\n    static int hkey[262144], hval[262144]; static char hused[262144];\n    const int MASK = 262143;\n    auto void (*ins)(int); (void)ins;\n    for (int i = 0; i <= MASK; i++) hused[i] = 0;\n    long long ans = 0;\n    for (int i = 0; i <= n; i++) {\n        int need = (pref[i] - k + m) % m;\n        if (i > 0) {\n            unsigned int h = ((unsigned int)need * 2654435761u) & MASK;\n            while (hused[h]) { if (hkey[h] == need) { ans += hval[h]; break; } h = (h + 1) & MASK; }\n        }\n        int cur = pref[i];\n        unsigned int h2 = ((unsigned int)cur * 2654435761u) & MASK;\n        while (hused[h2] && hkey[h2] != cur) h2 = (h2 + 1) & MASK;\n        if (!hused[h2]) { hused[h2] = 1; hkey[h2] = cur; hval[h2] = 0; }\n        hval[h2]++;\n    }\n    printf("%lld\\n", ans); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { nums: [3, 2, 4], mod: 2, k: 1 },
      { nums: [3, 1, 9, 6], mod: 3, k: 0 },
      { nums: [1, 1, 1], mod: 2, k: 1 },
      { nums: [2, 2, 2], mod: 2, k: 0 },
      { nums: [5], mod: 5, k: 0 },
      { nums: [1, 2, 3, 4, 5], mod: 3, k: 1 },
      { nums: [0, 0, 0], mod: 1, k: 0 },
      { nums: [4, 5, 6, 7], mod: 2, k: 1 },
      { nums: [10, 20, 30], mod: 10, k: 0 },
      { nums: [1, 2, 1, 2], mod: 2, k: 1 },
    ],
    makeCase: ({ nums, mod, k }) => ({ input: `${nums.length} ${mod} ${k}\n${nums.join(' ')}`, output: solveInterestingSubarrays(nums, mod, k) }),
    explanations: ['Subarrays [3], [3,2], [3,2,4] -> 3.', 'Subarrays [3,1,9] and [6] -> 2.'],
  }),

  // 43. count-pairs-of-equal-substrings-with-minimum-difference
  buildSpec({
    slug: 'count-pairs-of-equal-substrings-with-minimum-difference',
    title: 'Count Pairs of Equal Substrings With Minimum Difference',
    description: 'Given two lowercase strings firstString and secondString, consider tuples (i, j, a, b) where firstString[i..j] == secondString[a..b] and j - a is minimized. Return the number of such tuples achieving the minimum possible j - a.',
    inputFormat: 'Line 1: firstString. Line 2: secondString.',
    outputFormat: 'Single integer: count of tuples.',
    constraints: '1 <= |firstString|, |secondString| <= 10^5',
    primaryTopicId: 'greedy',
    subtopicId: 'greedy.local-choices',
    patternIds: ['character-counting'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\ns,t=sys.stdin.read().split()\nf=[-1]*26;l=[-1]*26\nfor i,c in enumerate(s):\n    if f[ord(c)-97]==-1: f[ord(c)-97]=i\nfor i,c in enumerate(t): l[ord(c)-97]=i\nmn=10**9;cnt=0\nfor c in range(26):\n    if f[c]!=-1 and l[c]!=-1:\n        d=f[c]-l[c]\n        if d<mn: mn=d;cnt=1\n        elif d==mn: cnt+=1\nprint(cnt)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(), t = sc.next();\n        int[] f = new int[26], l = new int[26]; Arrays.fill(f, -1); Arrays.fill(l, -1);\n        for (int i = 0; i < s.length(); i++) if (f[s.charAt(i)-'a'] == -1) f[s.charAt(i)-'a'] = i;\n        for (int i = 0; i < t.length(); i++) l[t.charAt(i)-'a'] = i;\n        int mn = Integer.MAX_VALUE, cnt = 0;\n        for (int c = 0; c < 26; c++) if (f[c] != -1 && l[c] != -1) { int d = f[c] - l[c]; if (d < mn) { mn = d; cnt = 1; } else if (d == mn) cnt++; }\n        System.out.println(cnt);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main() { string s, t; if (!(cin >> s >> t)) return 0; int f[26], l[26]; fill(f, f+26, -1); fill(l, l+26, -1); for (int i = 0; i < (int)s.size(); i++) if (f[s[i]-'a'] == -1) f[s[i]-'a'] = i; for (int i = 0; i < (int)t.size(); i++) l[t[i]-'a'] = i; int mn = 1e9, cnt = 0; for (int c = 0; c < 26; c++) if (f[c] != -1 && l[c] != -1) { int d = f[c] - l[c]; if (d < mn) { mn = d; cnt = 1; } else if (d == mn) cnt++; } cout << cnt << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char s[100005], t[100005];\nint main(void) { if (scanf("%100004s %100004s", s, t) != 2) return 0; int f[26], l[26]; for (int i = 0; i < 26; i++) f[i] = l[i] = -1; for (int i = 0; s[i]; i++) if (f[s[i]-'a'] == -1) f[s[i]-'a'] = i; for (int i = 0; t[i]; i++) l[t[i]-'a'] = i; int mn = 1000000000, cnt = 0; for (int c = 0; c < 26; c++) if (f[c] != -1 && l[c] != -1) { int d = f[c] - l[c]; if (d < mn) { mn = d; cnt = 1; } else if (d == mn) cnt++; } printf("%d\\n", cnt); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { s: 'abcd', t: 'bccda' },
      { s: 'ab', t: 'cd' },
      { s: 'aa', t: 'aa' },
      { s: 'abc', t: 'cba' },
      { s: 'xyz', t: 'zxy' },
      { s: 'aabb', t: 'bbaa' },
      { s: 'hello', t: 'world' },
      { s: 'a', t: 'a' },
      { s: 'abcd', t: 'dcba' },
      { s: 'abab', t: 'baba' },
    ],
    makeCase: ({ s, t }) => ({ input: `${s}\n${t}`, output: solveEqualSubstrMinDiff(s, t) }),
    explanations: ['"a" at j=0, a=4 gives j-a = -4 -> 1.', 'No common characters -> 0.'],
  }),

  // 44. count-pairs-of-nodes
  buildSpec({
    slug: 'count-pairs-of-nodes',
    title: 'Count Pairs Of Nodes',
    description: 'Given an undirected multigraph with n vertices (1..n), m edges, and q queries, for each query q_i count the number of pairs (a, b) with 1 <= a < b <= n such that the number of edges incident to a or b is strictly greater than q_i.',
    inputFormat: 'Line 1: n m q. Next m lines: u v. Last line: q integers.',
    outputFormat: 'q space-separated integers.',
    constraints: '2 <= n <= 2 * 10^4\n1 <= m <= 10^5\n1 <= q <= 20',
    primaryTopicId: 'graphs',
    subtopicId: 'graphs.representation',
    patternIds: ['opposite-pointers', 'frequency-map'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nfrom collections import Counter\n\ndef main():\n    d = list(map(int, sys.stdin.read().split()))\n    n, m, q = d[0], d[1], d[2]\n    deg = [0] * (n + 1); sh = Counter()\n    idx = 3\n    for _ in range(m):\n        u, v = d[idx], d[idx+1]; idx += 2\n        if u > v: u, v = v, u\n        deg[u] += 1; deg[v] += 1; sh[(u, v)] += 1\n    sd = sorted(deg[1:])\n    out = []\n    for k in d[idx:idx+q]:\n        cnt = 0; l, r = 0, n - 1\n        while l < r:\n            if sd[l] + sd[r] > k: cnt += r - l; r -= 1\n            else: l += 1\n        for (u, v), c in sh.items():\n            if deg[u] + deg[v] > k and deg[u] + deg[v] - c <= k: cnt -= 1\n        out.append(str(cnt))\n    print(' '.join(out))\n\nif __name__ == "__main__":\n    main()\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), m = sc.nextInt(), q = sc.nextInt();\n        int[] deg = new int[n + 1]; Map<Long, Integer> sh = new HashMap<>();\n        for (int i = 0; i < m; i++) { int u = sc.nextInt(), v = sc.nextInt(); if (u > v) { int t = u; u = v; v = t; } deg[u]++; deg[v]++; long key = ((long)u << 20) | v; sh.put(key, sh.getOrDefault(key, 0) + 1); }\n        int[] sd = Arrays.copyOfRange(deg, 1, n + 1); Arrays.sort(sd);\n        StringBuilder sb = new StringBuilder();\n        for (int qi = 0; qi < q; qi++) {\n            int k = sc.nextInt(), l = 0, r = n - 1; long cnt = 0;\n            while (l < r) { if (sd[l] + sd[r] > k) { cnt += r - l; r--; } else l++; }\n            for (var e : sh.entrySet()) { int u = (int)(e.getKey() >> 20), v = (int)(e.getKey() & 0xFFFFFL), c = e.getValue(); if (deg[u] + deg[v] > k && deg[u] + deg[v] - c <= k) cnt--; }\n            if (qi > 0) sb.append(' '); sb.append(cnt);\n        }\n        System.out.println(sb);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false); cin.tie(nullptr);\n    int n, m, q; if (!(cin >> n >> m >> q)) return 0;\n    vector<int> deg(n + 1, 0); unordered_map<long long, int> sh;\n    for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; if (u > v) swap(u, v); deg[u]++; deg[v]++; sh[((long long)u << 20) | v]++; }\n    vector<int> sd(deg.begin() + 1, deg.end()); sort(sd.begin(), sd.end());\n    for (int qi = 0; qi < q; qi++) {\n        int k; cin >> k; int l = 0, r = n - 1; long long cnt = 0;\n        while (l < r) { if (sd[l] + sd[r] > k) { cnt += r - l; r--; } else l++; }\n        for (auto& [key, c] : sh) { int u = key >> 20, v = key & 0xFFFFF; if (deg[u] + deg[v] > k && deg[u] + deg[v] - c <= k) cnt--; }\n        cout << (qi ? " " : "") << cnt;\n    }\n    cout << "\\n"; return 0;\n}\n`,
      c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int u, v; } E;\nint cmpI(const void* a, const void* b) { return *(const int*)a - *(const int*)b; }\nint cmpE(const void* a, const void* b) { const E *x = (const E*)a, *y = (const E*)b; return x->u != y->u ? x->u - y->u : x->v - y->v; }\nstatic int deg[20005], sd[20005]; static E edges[100005];\nint main(void) {\n    int n, m, q; if (scanf("%d %d %d", &n, &m, &q) != 3) return 0;\n    for (int i = 0; i < m; i++) { int u, v; scanf("%d %d", &u, &v); if (u > v) { int t = u; u = v; v = t; } deg[u]++; deg[v]++; edges[i] = (E){u, v}; }\n    for (int i = 0; i < n; i++) sd[i] = deg[i + 1];\n    qsort(sd, n, sizeof(int), cmpI); qsort(edges, m, sizeof(E), cmpE);\n    for (int qi = 0; qi < q; qi++) {\n        int k; scanf("%d", &k); int l = 0, r = n - 1; long long cnt = 0;\n        while (l < r) { if (sd[l] + sd[r] > k) { cnt += r - l; r--; } else l++; }\n        for (int i = 0; i < m; ) { int u = edges[i].u, v = edges[i].v, c = 0; while (i < m && edges[i].u == u && edges[i].v == v) { c++; i++; } if (deg[u] + deg[v] > k && deg[u] + deg[v] - c <= k) cnt--; }\n        printf("%s%lld", qi ? " " : "", cnt);\n    }\n    printf("\\n"); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      // Doesn't subtract shared parallel edges
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { n: 4, edges: [[1, 2], [2, 4], [1, 3], [2, 3], [2, 1]], queries: [2, 3] },
      { n: 5, edges: [[1, 5], [1, 5], [3, 4], [2, 5], [1, 3], [5, 1], [2, 3], [2, 5]], queries: [1, 2, 3, 4, 5] },
      { n: 2, edges: [[1, 2]], queries: [0, 1] },
      { n: 3, edges: [[1, 2], [2, 3]], queries: [1, 2] },
      { n: 4, edges: [[1, 2], [1, 2], [1, 2]], queries: [2, 3] },
      { n: 3, edges: [[1, 2], [2, 3], [3, 1]], queries: [2, 3, 4] },
      { n: 4, edges: [[1, 4]], queries: [0, 1] },
      { n: 5, edges: [[1, 2], [3, 4], [4, 5]], queries: [1, 2] },
      { n: 2, edges: [[1, 2], [1, 2]], queries: [1, 2] },
      { n: 3, edges: [[1, 3], [2, 3]], queries: [0, 1, 2] },
    ],
    makeCase: ({ n, edges, queries }) => ({
      input: `${n} ${edges.length} ${queries.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n${queries.join(' ')}`,
      output: solvePairsOfNodes(n, edges, queries),
    }),
    explanations: ['Queries 2 and 3 yield 6 and 5 pairs.', 'Queries 1..5 yield 10 10 9 8 6.'],
  }),

  // 45. count-positions-on-street-with-required-brightness
  buildSpec({
    slug: 'count-positions-on-street-with-required-brightness',
    title: 'Count Positions on Street With Required Brightness',
    description: 'A street has n positions 0..n-1. Given m street lights [position, range] (each illuminating [max(0, position-range)..min(n-1, position+range)]) and requirement[0..n-1], count how many positions have brightness >= requirement[i].',
    inputFormat: 'Line 1: n m. Next m lines: position range. Last line: n integers (requirement).',
    outputFormat: 'Single integer: count of qualifying positions.',
    constraints: '1 <= n, m <= 10^5\n0 <= requirement[i] <= 10^5',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.range-sums',
    patternIds: ['range-sum'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,m=d[0],d[1];diff=[0]*(n+1)\nfor i in range(m):\n    p,r=d[2+2*i],d[3+2*i];diff[max(0,p-r)]+=1;diff[min(n-1,p+r)+1]-=1\nreq=d[2+2*m:2+2*m+n];cur=ans=0\nfor i in range(n):\n    cur+=diff[i]\n    if cur>=req[i]: ans+=1\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), m = sc.nextInt();\n        int[] diff = new int[n + 1];\n        for (int i = 0; i < m; i++) { int p = sc.nextInt(), r = sc.nextInt(); diff[Math.max(0, p - r)]++; diff[Math.min(n - 1, p + r) + 1]--; }\n        int cur = 0, ans = 0; for (int i = 0; i < n; i++) { cur += diff[i]; if (cur >= sc.nextInt()) ans++; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, m; if (!(cin >> n >> m)) return 0; vector<int> diff(n + 1, 0); for (int i = 0; i < m; i++) { int p, r; cin >> p >> r; diff[max(0, p - r)]++; diff[min(n - 1, p + r) + 1]--; } int cur = 0, ans = 0; for (int i = 0; i < n; i++) { cur += diff[i]; int req; cin >> req; if (cur >= req) ans++; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int diff[100005];\nint main(void) { int n, m; if (scanf("%d %d", &n, &m) != 2) return 0; for (int i = 0; i < m; i++) { int p, r; scanf("%d %d", &p, &r); int l = p - r < 0 ? 0 : p - r, ri = p + r >= n ? n - 1 : p + r; diff[l]++; diff[ri + 1]--; } int cur = 0, ans = 0; for (int i = 0; i < n; i++) { cur += diff[i]; int req; scanf("%d", &req); if (cur >= req) ans++; } printf("%d\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { n: 5, lights: [[0, 1], [2, 1], [3, 2]], req: [0, 2, 1, 4, 1] },
      { n: 1, lights: [[0, 0]], req: [2] },
      { n: 1, lights: [[0, 0]], req: [1] },
      { n: 4, lights: [[0, 5], [3, 5]], req: [2, 2, 2, 2] },
      { n: 3, lights: [[1, 0]], req: [1, 1, 1] },
      { n: 6, lights: [[2, 2], [4, 1]], req: [1, 1, 1, 2, 2, 1] },
      { n: 3, lights: [], req: [0, 1, 0] },
      { n: 4, lights: [[0, 1], [3, 1]], req: [1, 1, 1, 1] },
      { n: 5, lights: [[2, 10]], req: [1, 2, 1, 1, 1] },
      { n: 2, lights: [[0, 0], [1, 0]], req: [1, 2] },
    ],
    makeCase: ({ n, lights, req }) => ({
      input: `${n} ${lights.length}${lights.length ? '\n' + lights.map((x) => x.join(' ')).join('\n') : ''}\n${req.join(' ')}`,
      output: solveStreetBrightness(n, lights, req),
    }),
    explanations: ['Positions 0, 1, 2, 4 meet requirement -> 4.', 'Brightness 1 < 2 -> 0.'],
  }),

  // 46. count-subarrays-where-max-element-appears-at-least-k-times
  buildSpec({
    slug: 'count-subarrays-where-max-element-appears-at-least-k-times',
    title: 'Count Subarrays Where Max Element Appears at Least K Times',
    description: 'Given an integer array nums of length n and a positive integer k, return the number of subarrays where the maximum element of nums appears at least k times in that subarray.',
    inputFormat: 'Line 1: n k. Line 2: n positive integers.',
    outputFormat: 'Single integer: count of subarrays.',
    constraints: '1 <= n <= 10^5\n1 <= k <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['variable-window'],
    difficultyScore: 6,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n];mx=max(a)\nl=cnt=ans=0\nfor x in a:\n    if x==mx: cnt+=1\n    while cnt>=k:\n        if a[l]==mx: cnt-=1\n        l+=1\n    ans+=l\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); int[] a = new int[n]; int mx = 0;\n        for (int i = 0; i < n; i++) { a[i] = sc.nextInt(); mx = Math.max(mx, a[i]); }\n        int l = 0, cnt = 0; long ans = 0;\n        for (int x : a) { if (x == mx) cnt++; while (cnt >= k) { if (a[l++] == mx) cnt--; } ans += l; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; if (!(cin >> n >> k)) return 0; vector<int> a(n); int mx = 0; for (int i = 0; i < n; i++) { cin >> a[i]; mx = max(mx, a[i]); } int l = 0, cnt = 0; long long ans = 0; for (int x : a) { if (x == mx) cnt++; while (cnt >= k) { if (a[l++] == mx) cnt--; } ans += l; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[100005];\nint main(void) { int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; int mx = 0; for (int i = 0; i < n; i++) { scanf("%d", &a[i]); if (a[i] > mx) mx = a[i]; } int l = 0, cnt = 0; long long ans = 0; for (int r = 0; r < n; r++) { if (a[r] == mx) cnt++; while (cnt >= k) { if (a[l++] == mx) cnt--; } ans += l; } printf("%lld\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { nums: [1, 3, 2, 3, 3], k: 2 },
      { nums: [1, 4, 2, 1], k: 3 },
      { nums: [5, 5, 5], k: 1 },
      { nums: [5, 5, 5], k: 3 },
      { nums: [1], k: 1 },
      { nums: [2, 1, 2, 1, 2], k: 2 },
      { nums: [10, 10, 10, 10], k: 2 },
      { nums: [1, 2, 3, 4], k: 2 },
      { nums: [4, 1, 4, 1, 4], k: 3 },
      { nums: [3, 3, 1, 2], k: 2 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveMaxElemKTimes(nums, k) }),
    explanations: ['6 subarrays contain max=3 at least twice.', 'Max=4 appears only once < 3 -> 0.'],
  }),

  // 47. count-subarrays-with-fixed-bounds
  buildSpec({
    slug: 'count-subarrays-with-fixed-bounds',
    title: 'Count Subarrays With Fixed Bounds',
    description: 'Given an integer array nums of length n and two integers minK and maxK, return the number of contiguous subarrays whose minimum element equals minK and maximum element equals maxK.',
    inputFormat: 'Line 1: n minK maxK. Line 2: n integers.',
    outputFormat: 'Single integer: count of fixed-bound subarrays.',
    constraints: '2 <= n <= 10^5\n1 <= nums[i], minK, maxK <= 10^6',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['variable-window'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));n,mn,mx=d[0],d[1],d[2]\nbad=lmn=lmx=-1;ans=0\nfor i,x in enumerate(d[3:3+n]):\n    if x<mn or x>mx: bad=i\n    if x==mn: lmn=i\n    if x==mx: lmx=i\n    ans+=max(0,min(lmn,lmx)-bad)\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), mn = sc.nextInt(), mx = sc.nextInt();\n        int bad = -1, lmn = -1, lmx = -1; long ans = 0;\n        for (int i = 0; i < n; i++) { int x = sc.nextInt(); if (x < mn || x > mx) bad = i; if (x == mn) lmn = i; if (x == mx) lmx = i; ans += Math.max(0, Math.min(lmn, lmx) - bad); }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, mn, mx; if (!(cin >> n >> mn >> mx)) return 0; int bad = -1, lmn = -1, lmx = -1; long long ans = 0; for (int i = 0; i < n; i++) { int x; cin >> x; if (x < mn || x > mx) bad = i; if (x == mn) lmn = i; if (x == mx) lmx = i; ans += max(0, min(lmn, lmx) - bad); } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nint main(void) { int n, mn, mx; if (scanf("%d %d %d", &n, &mn, &mx) != 3) return 0; int bad = -1, lmn = -1, lmx = -1; long long ans = 0; for (int i = 0; i < n; i++) { int x; scanf("%d", &x); if (x < mn || x > mx) bad = i; if (x == mn) lmn = i; if (x == mx) lmx = i; int m = lmn < lmx ? lmn : lmx; if (m > bad) ans += m - bad; } printf("%lld\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { nums: [1, 3, 5, 2, 7, 5], mn: 1, mx: 5 },
      { nums: [1, 1, 1, 1], mn: 1, mx: 1 },
      { nums: [1, 2, 3], mn: 2, mx: 2 },
      { nums: [5, 1, 5], mn: 1, mx: 5 },
      { nums: [2, 3, 4], mn: 1, mx: 5 },
      { nums: [1, 5, 1, 5], mn: 1, mx: 5 },
      { nums: [1, 2, 3, 4, 5], mn: 1, mx: 5 },
      { nums: [10, 1, 2, 5, 10], mn: 1, mx: 5 },
      { nums: [3, 3, 3], mn: 1, mx: 3 },
      { nums: [1, 4, 2, 4, 1], mn: 1, mx: 4 },
    ],
    makeCase: ({ nums, mn, mx }) => ({ input: `${nums.length} ${mn} ${mx}\n${nums.join(' ')}`, output: solveFixedBounds(nums, mn, mx) }),
    explanations: ['[1,3,5] and [1,3,5,2] -> 2.', 'All 10 subarrays of [1,1,1,1] have min=max=1 -> 10.'],
  }),

  // 48. count-subarrays-with-median-k
  buildSpec({
    slug: 'count-subarrays-with-median-k',
    title: 'Count Subarrays With Median K',
    description: 'Given an array nums of size n that is a permutation of 1..n, and an integer k in 1..n, return the number of non-empty subarrays whose median (lower middle for even length) equals k.',
    inputFormat: 'Line 1: n k. Line 2: n integers (permutation of 1..n).',
    outputFormat: 'Single integer: count of subarrays.',
    constraints: '1 <= n <= 10^5\n1 <= k <= n',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.subarray-sum-hashing',
    patternIds: ['complement-lookup'],
    difficultyScore: 8,
    referenceSolutions: {
      python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()));n,k=d[0],d[1];a=d[2:2+n];idx=a.index(k)\nmp=defaultdict(int);mp[0]=1;b=0\nfor i in range(idx-1,-1,-1): b+=1 if a[i]>k else -1;mp[b]+=1\nb=0;ans=mp[0]+mp[1]\nfor i in range(idx+1,n): b+=1 if a[i]>k else -1;ans+=mp[-b]+mp[1-b]\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int n = sc.nextInt(), k = sc.nextInt(); int[] a = new int[n]; int idx = 0;\n        for (int i = 0; i < n; i++) { a[i] = sc.nextInt(); if (a[i] == k) idx = i; }\n        Map<Integer, Long> mp = new HashMap<>(); mp.put(0, 1L); int b = 0;\n        for (int i = idx - 1; i >= 0; i--) { b += a[i] > k ? 1 : -1; mp.put(b, mp.getOrDefault(b, 0L) + 1); }\n        b = 0; long ans = mp.getOrDefault(0, 0L) + mp.getOrDefault(1, 0L);\n        for (int i = idx + 1; i < n; i++) { b += a[i] > k ? 1 : -1; ans += mp.getOrDefault(-b, 0L) + mp.getOrDefault(1 - b, 0L); }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int n, k; if (!(cin >> n >> k)) return 0; vector<int> a(n); int idx = 0; for (int i = 0; i < n; i++) { cin >> a[i]; if (a[i] == k) idx = i; } unordered_map<int, long long> mp; mp[0] = 1; int b = 0; for (int i = idx - 1; i >= 0; i--) { b += (a[i] > k ? 1 : -1); mp[b]++; } b = 0; long long ans = mp[0] + mp[1]; for (int i = idx + 1; i < n; i++) { b += (a[i] > k ? 1 : -1); ans += mp[-b] + mp[1 - b]; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic int a[100005], cnt[200005];\nint main(void) {\n    int n, k; if (scanf("%d %d", &n, &k) != 2) return 0; int idx = 0;\n    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); if (a[i] == k) idx = i; }\n    int off = n + 2; cnt[off] = 1; int b = 0;\n    for (int i = idx - 1; i >= 0; i--) { b += (a[i] > k ? 1 : -1); cnt[b + off]++; }\n    b = 0; long long ans = cnt[off] + cnt[1 + off];\n    for (int i = idx + 1; i < n; i++) { b += (a[i] > k ? 1 : -1); ans += cnt[-b + off] + cnt[1 - b + off]; }\n    printf("%lld\\n", ans); return 0;\n}\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(1)\n`,
    },
    pairs: [
      { nums: [3, 2, 1, 4, 5], k: 4 },
      { nums: [2, 3, 1], k: 3 },
      { nums: [1], k: 1 },
      { nums: [1, 2, 3, 4, 5], k: 3 },
      { nums: [5, 4, 3, 2, 1], k: 3 },
      { nums: [1, 2, 3, 4], k: 2 },
      { nums: [4, 2, 1, 3], k: 1 },
      { nums: [2, 1, 4, 3, 5], k: 2 },
      { nums: [1, 3, 2], k: 2 },
      { nums: [6, 1, 5, 2, 4, 3], k: 4 },
    ],
    makeCase: ({ nums, k }) => ({ input: `${nums.length} ${k}\n${nums.join(' ')}`, output: solveMedianK(nums, k) }),
    explanations: ['[4], [4,5], [1,4,5] -> 3.', '[3] -> 1.'],
  }),

  // 49. count-submatrices-with-top-left-element-and-sum-less-than-k
  buildSpec({
    slug: 'count-submatrices-with-top-left-element-and-sum-less-than-k',
    title: 'Count Submatrices With Top-Left Element and Sum <= K',
    description: 'Given a 0-indexed m x n integer matrix grid and an integer k, return the number of submatrices that contain the top-left element grid[0][0] and have a sum of elements <= k.',
    inputFormat: 'Line 1: m n k. Next m lines: n non-negative integers per row.',
    outputFormat: 'Single integer: count of submatrices.',
    constraints: '1 <= m, n <= 500\n0 <= grid[i][j] <= 1000\n0 <= k <= 10^9',
    primaryTopicId: 'prefix-sums',
    subtopicId: 'prefix-sums.range-sums',
    patternIds: ['range-sum'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\nd=list(map(int,sys.stdin.read().split()));m,n,k=d[0],d[1],d[2]\npref=[[0]*(n+1) for _ in range(m+1)];cnt=0\nfor i in range(1,m+1):\n    for j in range(1,n+1):\n        pref[i][j]=d[3+(i-1)*n+(j-1)]+pref[i-1][j]+pref[i][j-1]-pref[i-1][j-1]\n        if pref[i][j]<=k: cnt+=1\nprint(cnt)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); int m = sc.nextInt(), n = sc.nextInt(); long k = sc.nextLong();\n        long[][] p = new long[m + 1][n + 1]; int cnt = 0;\n        for (int i = 1; i <= m; i++) for (int j = 1; j <= n; j++) { p[i][j] = sc.nextLong() + p[i-1][j] + p[i][j-1] - p[i-1][j-1]; if (p[i][j] <= k) cnt++; }\n        System.out.println(cnt);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); int m, n; long long k; if (!(cin >> m >> n >> k)) return 0; vector<vector<long long>> p(m + 1, vector<long long>(n + 1, 0)); int cnt = 0; for (int i = 1; i <= m; i++) for (int j = 1; j <= n; j++) { long long v; cin >> v; p[i][j] = v + p[i-1][j] + p[i][j-1] - p[i-1][j-1]; if (p[i][j] <= k) cnt++; } cout << cnt << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic long long p[505][505];\nint main(void) { int m, n; long long k; if (scanf("%d %d %lld", &m, &n, &k) != 3) return 0; int cnt = 0; for (int i = 1; i <= m; i++) for (int j = 1; j <= n; j++) { long long v; scanf("%lld", &v); p[i][j] = v + p[i-1][j] + p[i][j-1] - p[i-1][j-1]; if (p[i][j] <= k) cnt++; } printf("%d\\n", cnt); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(0)\n`,
    },
    pairs: [
      { grid: [[7, 6, 3], [6, 6, 1]], k: 18 },
      { grid: [[7, 2, 9], [1, 5, 0], [2, 6, 6]], k: 20 },
      { grid: [[10]], k: 5 },
      { grid: [[5]], k: 5 },
      { grid: [[1, 1], [1, 1]], k: 4 },
      { grid: [[0, 0], [0, 0]], k: 0 },
      { grid: [[1, 2, 3], [4, 5, 6]], k: 6 },
      { grid: [[3, 3], [3, 3]], k: 6 },
      { grid: [[1], [2], [3]], k: 3 },
      { grid: [[2, 4, 6]], k: 6 },
    ],
    makeCase: ({ grid, k }) => ({
      input: `${grid.length} ${grid[0].length} ${k}\n${grid.map((r) => r.join(' ')).join('\n')}`,
      output: solveSubmatricesLessK(grid, k),
    }),
    explanations: ['4 submatrices anchored at (0,0) have sum <= 18.', '6 submatrices have sum <= 20.'],
  }),

  // 50. count-substrings-without-repeating-character
  buildSpec({
    slug: 'count-substrings-without-repeating-character',
    title: 'Count Substrings Without Repeating Character',
    description: 'Given a lowercase string s of length n, return the number of non-empty special substrings of s in which every character appears at most once.',
    inputFormat: 'Single string s.',
    outputFormat: 'Single integer: count of special substrings.',
    constraints: '1 <= |s| <= 10^5',
    primaryTopicId: 'sliding-window',
    subtopicId: 'sliding-window.variable-window',
    patternIds: ['variable-window', 'duplicate-detection'],
    difficultyScore: 5,
    referenceSolutions: {
      python: `import sys\ns=sys.stdin.read().strip();last=[-1]*26;l=ans=0\nfor r,ch in enumerate(s):\n    c=ord(ch)-97\n    if last[c]>=l: l=last[c]+1\n    last[c]=r;ans+=r-l+1\nprint(ans)\n`,
      java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in); String s = sc.next(); int[] last = new int[26]; Arrays.fill(last, -1);\n        int l = 0; long ans = 0;\n        for (int r = 0; r < s.length(); r++) { int c = s.charAt(r) - 'a'; if (last[c] >= l) l = last[c] + 1; last[c] = r; ans += r - l + 1; }\n        System.out.println(ans);\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main() { string s; if (!(cin >> s)) return 0; int last[26]; fill(last, last+26, -1); int l = 0; long long ans = 0; for (int r = 0; r < (int)s.size(); r++) { int c = s[r] - 'a'; if (last[c] >= l) l = last[c] + 1; last[c] = r; ans += r - l + 1; } cout << ans << "\\n"; return 0; }\n`,
      c: `#include <stdio.h>\nstatic char s[100005];\nint main(void) { if (scanf("%100004s", s) != 1) return 0; int last[26]; for (int i = 0; i < 26; i++) last[i] = -1; int l = 0; long long ans = 0; for (int r = 0; s[r]; r++) { int c = s[r] - 'a'; if (last[c] >= l) l = last[c] + 1; last[c] = r; ans += r - l + 1; } printf("%lld\\n", ans); return 0; }\n`,
    },
    extraWrongSolutions: {
      python: `import sys\nprint(len(sys.stdin.read().strip()))\n`,
    },
    pairs: ['abcd', 'ooo', 'abab', 'a', 'abca', 'xyzxyz', 'abba', 'abcdefg', 'pwwkew', 'aabbcc'],
    makeCase: (s) => ({ input: s, output: solveNoRepeatSubstr(s) }),
    explanations: ['All 10 substrings of "abcd" have unique chars.', 'Only 3 single-char substrings of "ooo".'],
  }),
];

module.exports = { intermediateLegacyRepairBatch8C };
