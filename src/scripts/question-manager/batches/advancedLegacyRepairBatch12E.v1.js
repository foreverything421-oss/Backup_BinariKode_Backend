const makeCases = (pairs, fn) => pairs.map((row, idx) => {
  const { input, output } = fn(row);
  const disclosure = idx < 2 ? 'public_sample' : idx < 5 ? 'debugging' : 'protected';
  return { input, expectedOutput: String(output), disclosure, isHidden: disclosure !== 'public_sample' };
});

const fourLangStarters = (comment) => ({
  python: `import sys\n\ndef main():\n    # ${comment}\n    pass\n\nif __name__ == "__main__":\n    main()\n`,
  java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // ${comment}\n        sc.close();\n    }\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    // ${comment}\n    return 0;\n}\n`,
  c: `#include <stdio.h>\nint main(void) {\n    /* ${comment} */\n    return 0;\n}\n`,
});

const buildAdvSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds,
  difficultyScore = 7, estimatedTimeMinutes = 35,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Identify the DP state, bitmask invariant, DSU, or graph shortest-path structure.', 'Check modulo 10^9+7, 64-bit integer overflow, and boundary cases.'],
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
    originReference: `batches/advancedLegacyRepairBatch12E.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch12E.v1.js#${slug}`,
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
      prerequisiteIds: [],
      difficultyScore,
      estimatedTimeMinutes,
      usage,
      pool,
      reviewStatus: 'draft',
    },
    timeLimitMs: 5000,
    memoryLimitKb: 262144,
    comparatorConfig: { mode: 'trimmed_exact', caseSensitive: true },
    examples: testCases.slice(0, 2).map((tc, i) => ({
      input: tc.input, output: tc.expectedOutput, explanation: explanations[i] || 'Follows the problem specification.',
    })),
    hints,
    starterCode: fourLangStarters(title),
    referenceLanguage: 'python',
    referenceSolution: referenceSolutions.python,
    referenceSolutions: { ...referenceSolutions, version: 1 },
    extraWrongSolutions: normalizedExtraWrong,
    testCases,
  };
};

let seed = 12052026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const advancedLegacyRepairBatch12E = [];

// 1. find-good-days-to-rob-the-bank
{
  const solve = (sec, t) => {
    const n = sec.length, ans = [];
    for (let i = t; i < n - t; i++) {
      let ok = true;
      for (let k = i - t; k < i; k++) if (sec[k] < sec[k + 1]) { ok = false; break; }
      if (!ok) continue;
      for (let k = i; k < i + t; k++) if (sec[k] > sec[k + 1]) { ok = false; break; }
      if (ok) ans.push(i);
    }
    return ans.length ? ans.join(' ') : '-1';
  };
  const cases = [
    [[5, 3, 3, 3, 5, 6, 2], 2],
    [[1, 1, 1, 1, 1], 0],
    [[1, 2, 3, 4, 5, 6], 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 5 + rnd(18), t = rnd(4);
    cases.push([Array.from({ length: n }, () => rnd(15)), t]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];s=d[1:1+n];t=d[1+n]\nl=[0]*n;r=[0]*n\nfor i in range(1,n):\n    if s[i]<=s[i-1]:l[i]=l[i-1]+1\nfor i in range(n-2,-1,-1):\n    if s[i]<=s[i+1]:r[i]=r[i+1]+1\nans=[str(i) for i in range(t,n-t) if l[i]>=t and r[i]>=t]\nprint(' '.join(ans) if ans else '-1')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]s=new int[n];for(int i=0;i<n;i++)s[i]=sc.nextInt();int t=sc.nextInt();int[]l=new int[n],r=new int[n];for(int i=1;i<n;i++)if(s[i]<=s[i-1])l[i]=l[i-1]+1;for(int i=n-2;i>=0;i--)if(s[i]<=s[i+1])r[i]=r[i+1]+1;StringBuilder sb=new StringBuilder();for(int i=t;i<n-t;i++)if(l[i]>=t&&r[i]>=t){if(sb.length()>0)sb.append(' ');sb.append(i);}System.out.println(sb.length()>0?sb.toString():"-1");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>s(n),l(n),r(n);for(int i=0;i<n;i++)cin>>s[i];int t;cin>>t;for(int i=1;i<n;i++)if(s[i]<=s[i-1])l[i]=l[i-1]+1;for(int i=n-2;i>=0;i--)if(s[i]<=s[i+1])r[i]=r[i+1]+1;bool f=0;for(int i=t;i<n-t;i++)if(l[i]>=t&&r[i]>=t){if(f)cout<<' ';cout<<i;f=1;}if(!f)cout<<-1;cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint s[100005],l[100005],r[100005];\nint main(void){int n,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",s+i);l[i]=r[i]=0;}scanf("%d",&t);for(int i=1;i<n;i++)if(s[i]<=s[i-1])l[i]=l[i-1]+1;for(int i=n-2;i>=0;i--)if(s[i]<=s[i+1])r[i]=r[i+1]+1;int f=0;for(int i=t;i<n-t;i++)if(l[i]>=t&&r[i]>=t){if(f)putchar(32);printf("%d",i);f=1;}if(!f)printf("-1");putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-good-days-to-rob-the-bank', title: 'Find Good Days to Rob the Bank',
    description: 'Given an array security of length n and an integer time, a day i is good if there are at least time days before i that are non-increasing and at least time days after i that are non-decreasing. Return all good days in ascending order, or -1 if none.',
    inputFormat: 'Line 1: n. Line 2: n integers (security). Line 3: time.', outputFormat: 'Space-separated good days in ascending order, or -1 if none.', constraints: '1 <= security.length <= 10^5\n0 <= security[i], time <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s[i]<=s[i-1]', 's[i]<s[i-1]'),
      java: rs.java.replace('s[i]<=s[i-1]', 's[i]<s[i-1]'),
      cpp: rs.cpp.replace('s[i]<=s[i-1]', 's[i]<s[i-1]'),
      c: rs.c.replace('s[i]<=s[i-1]', 's[i]<s[i-1]'),
    },
    pairs: cases, makeCase: ([s, t]) => ({ input: `${s.length}\n${s.join(' ')}\n${t}\n`, output: solve(s, t) }),
    explanations: ['Days 2 and 3 satisfy non-increasing before and non-decreasing after.', 'With time = 0, all days 0..4 are good.'],
  }));
}

// 2. find-if-array-can-be-sorted
{
  const pop = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  const solve = (a) => {
    let prevMax = -1, curMax = a[0], curMin = a[0], curBits = pop(a[0]);
    for (let i = 1; i < a.length; i++) {
      const b = pop(a[i]);
      if (b === curBits) {
        curMax = Math.max(curMax, a[i]);
        curMin = Math.min(curMin, a[i]);
      } else {
        if (curMin < prevMax) return 'false';
        prevMax = curMax;
        curMax = curMin = a[i];
        curBits = b;
      }
    }
    return curMin < prevMax ? 'false' : 'true';
  };
  const cases = [
    [8, 4, 2, 30, 15],
    [1, 2, 3, 4, 5],
    [3, 16, 8, 4, 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15);
    cases.push(Array.from({ length: n }, () => 1 + rnd(256)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\npm=-1;cm=cn=a[0];cb=bin(a[0]).count('1');ok=True\nfor x in a[1:]:\n    b=bin(x).count('1')\n    if b==cb:cm=max(cm,x);cn=min(cn,x)\n    else:\n        if cn<pm:ok=False\n        pm=cm;cm=cn=x;cb=b\nif cn<pm:ok=False\nprint('true' if ok else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),pm=-1,cm=0,cn=0,cb=-1;boolean ok=true;for(int i=0;i<n;i++){int x=sc.nextInt(),b=Integer.bitCount(x);if(i==0){cm=cn=x;cb=b;}else if(b==cb){cm=Math.max(cm,x);cn=Math.min(cn,x);}else{if(cn<pm)ok=false;pm=cm;cm=cn=x;cb=b;}}if(cn<pm)ok=false;System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;int pm=-1,cm=0,cn=0,cb=-1;bool ok=1;for(int i=0;i<n;i++){int x;cin>>x;int b=__builtin_popcount(x);if(!i){cm=cn=x;cb=b;}else if(b==cb){cm=max(cm,x);cn=min(cn,x);}else{if(cn<pm)ok=0;pm=cm;cm=cn=x;cb=b;}}if(cn<pm)ok=0;cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint pc(int x){int c=0;while(x){c+=x&1;x>>=1;}return c;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int pm=-1,cm=0,cn=0,cb=-1,ok=1;for(int i=0;i<n;i++){int x;scanf("%d",&x);int b=pc(x);if(!i){cm=cn=x;cb=b;}else if(b==cb){if(x>cm)cm=x;if(x<cn)cn=x;}else{if(cn<pm)ok=0;pm=cm;cm=cn=x;cb=b;}}if(cn<pm)ok=0;puts(ok?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-if-array-can-be-sorted', title: 'Find if Array Can Be Sorted',
    description: 'You can swap any two adjacent elements if they have the same number of set bits in binary. Determine whether the array can be sorted in ascending order.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 100\n1 <= nums[i] <= 2^8',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bit-counting', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cn<pm', 'cn<=pm-1000'),
      java: rs.java.replace('cn<pm', 'cn<pm-1000'),
      cpp: rs.cpp.replace('cn<pm', 'cn<pm-1000'),
      c: rs.c.replace('cn<pm', 'cn<pm-1000'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Elements with equal popcounts can be sorted within contiguous segments.', 'Already sorted.'],
  }));
}

// 3. find-if-path-exists-in-graph
{
  const solve = (n, es, s, d) => {
    const p = Array.from({ length: n }, (_, i) => i);
    const f = (x) => (p[x] === x ? x : (p[x] = f(p[x])));
    for (const [u, v] of es) p[f(u)] = f(v);
    return f(s) === f(d) ? 'true' : 'false';
  };
  const cases = [
    [3, [[0, 1], [1, 2], [2, 0]], 0, 2],
    [6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5],
    [1, [], 0, 0],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(15), m = rnd(15);
    const es = Array.from({ length: m }, () => { const u = rnd(n); let v = rnd(n); if (u === v) v = (u + 1) % n; return [u, v]; });
    cases.push([n, es, rnd(n), rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];idx=3\np=list(range(n))\ndef f(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nfor _ in range(m):u,v=d[idx],d[idx+1];idx+=2;p[f(u)]=f(v)\ns,t=d[idx],d[idx+1]\nprint('true' if f(s)==f(t) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p;static int f(int x){return p[x]==x?x:(p[x]=f(p[x]));}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();p=new int[n];for(int i=0;i<n;i++)p[i]=i;for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();p[f(u)]=f(v);}int s=sc.nextInt(),t=sc.nextInt();System.out.println(f(s)==f(t)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<int>p;\nint f(int x){return p[x]==x?x:p[x]=f(p[x]);}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m,c;if(!(cin>>n>>m>>c))return 0;p.resize(n);for(int i=0;i<n;i++)p[i]=i;for(int i=0;i<m;i++){int u,v;cin>>u>>v;p[f(u)]=f(v);}int s,t;cin>>s>>t;cout<<(f(s)==f(t)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint p[200005];\nint f(int x){return p[x]==x?x:(p[x]=f(p[x]));}\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++)p[i]=i;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);p[f(u)]=f(v);}int s,t;scanf("%d%d",&s,&t);puts(f(s)==f(t)?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-if-path-exists-in-graph', title: 'Find if Path Exists in Graph',
    description: 'Given a bi-directional graph with n vertices labeled 0 to n-1 and edges, determine if there is a valid path from source to destination.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v. Next 2 lines: source, destination.', outputFormat: 'true or false.', constraints: '1 <= n <= 2 * 10^5\n0 <= edges.length <= 2 * 10^5\n0 <= u_i, v_i, source, destination <= n - 1',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['union-rank'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('f(s)==f(t)', 's==t'),
      java: rs.java.replace('f(s)==f(t)', 's==t'),
      cpp: rs.cpp.replace('f(s)==f(t)', 's==t'),
      c: rs.c.replace('f(s)==f(t)', 's==t'),
    },
    pairs: cases, makeCase: ([n, es, s, d]) => ({
      input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}${s}\n${d}\n`,
      output: solve(n, es, s, d),
    }),
    explanations: ['0 -> 1 -> 2 connects 0 and 2.', 'Vertices 0 and 5 are in disconnected components.'],
  }));
}

// 4. find-kth-largest-xor-coordinate-value
{
  const solve = (g, k) => {
    const m = g.length, n = g[0].length;
    const xr = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    const vals = [];
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        xr[i][j] = xr[i - 1][j] ^ xr[i][j - 1] ^ xr[i - 1][j - 1] ^ g[i - 1][j - 1];
        vals.push(xr[i][j]);
      }
    }
    vals.sort((a, b) => b - a);
    return String(vals[k - 1]);
  };
  const cases = [
    [[[5, 2], [1, 6]], 1],
    [[[5, 2], [1, 6]], 2],
    [[[5, 2], [1, 6]], 3],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(6), n = 1 + rnd(6);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(50)));
    cases.push([g, 1 + rnd(m * n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];idx=2;xr=[[0]*(n+1) for _ in range(m+1)];v=[]\nfor i in range(1,m+1):\n    for j in range(1,n+1):\n        xr[i][j]=xr[i-1][j]^xr[i][j-1]^xr[i-1][j-1]^d[idx];idx+=1;v.append(xr[i][j])\nk=d[idx];v.sort(reverse=True)\nprint(v[k-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]xr=new int[m+1][n+1];int[]v=new int[m*n];int p=0;for(int i=1;i<=m;i++)for(int j=1;j<=n;j++){xr[i][j]=xr[i-1][j]^xr[i][j-1]^xr[i-1][j-1]^sc.nextInt();v[p++]=xr[i][j];}int k=sc.nextInt();Arrays.sort(v);System.out.println(v[m*n-k]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>xr(m+1,vector<int>(n+1));vector<int>v;v.reserve(m*n);for(int i=1;i<=m;i++)for(int j=1;j<=n;j++){int x;cin>>x;xr[i][j]=xr[i-1][j]^xr[i][j-1]^xr[i-1][j-1]^x;v.push_back(xr[i][j]);}int k;cin>>k;nth_element(v.begin(),v.begin()+(k-1),v.end(),greater<int>());cout<<v[k-1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint xr[1005][1005],v[1000005];\nint cmp(const void*a,const void*b){return *(int*)b-*(int*)a;}\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;int p=0;for(int i=1;i<=m;i++)for(int j=1;j<=n;j++){int x;scanf("%d",&x);xr[i][j]=xr[i-1][j]^xr[i][j-1]^xr[i-1][j-1]^x;v[p++]=xr[i][j];}int k;scanf("%d",&k);qsort(v,p,sizeof(int),cmp);printf("%d\\n",v[k-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-kth-largest-xor-coordinate-value', title: 'Find Kth Largest XOR Coordinate Value',
    description: 'Given an m x n matrix, the value of coordinate (a, b) is the XOR of all matrix[i][j] with 0 <= i <= a and 0 <= j <= b. Return the kth largest value among all coordinates (1-indexed).',
    inputFormat: 'Line 1: m n. Next m lines: n integers. Last line: k.', outputFormat: 'Single integer: kth largest XOR coordinate value.', constraints: '1 <= m, n <= 1000\n0 <= matrix[i][j] <= 10^6\n1 <= k <= m * n',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['range-sum'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('reverse=True', 'reverse=False'),
      java: rs.java.replace('v[m*n-k]', 'v[k-1]'),
      cpp: rs.cpp.replace('greater<int>()', 'less<int>()'),
      c: rs.c.replace('*(int*)b-*(int*)a', '*(int*)a-*(int*)b'),
    },
    pairs: cases, makeCase: ([g, k]) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n${k}\n`, output: solve(g, k) }),
    explanations: ['Prefix XORs are [5, 7, 4, 0]; largest is 7.', '2nd largest is 5.'],
  }));
}

// 5. find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance
{
  const solve = (n, es, th) => {
    const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 0 : 1e9)));
    for (const [u, v, w] of es) { d[u][v] = Math.min(d[u][v], w); d[v][u] = Math.min(d[v][u], w); }
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    let best = -1, bestCnt = n + 1;
    for (let i = 0; i < n; i++) {
      let c = 0;
      for (let j = 0; j < n; j++) if (i !== j && d[i][j] <= th) c++;
      if (c <= bestCnt) { bestCnt = c; best = i; }
    }
    return String(best);
  };
  const cases = [
    [4, [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1]], 4],
    [5, [[0, 1, 2], [0, 4, 8], [1, 2, 3], [1, 4, 2], [2, 3, 1], [3, 4, 1]], 2],
    [2, [[0, 1, 5]], 3],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), es = [];
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(3) === 0) es.push([u, v, 1 + rnd(20)]);
    if (!es.length) es.push([0, 1, 1 + rnd(10)]);
    cases.push([n, es, 1 + rnd(25)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];idx=3;INF=10**9\ndist=[[0 if i==j else INF for j in range(n)] for i in range(n)]\nfor _ in range(m):u,v,w=d[idx],d[idx+1],d[idx+2];idx+=3;dist[u][v]=dist[v][u]=min(dist[u][v],w)\nth=d[idx]\nfor k in range(n):\n    for i in range(n):\n        for j in range(n):\n            if dist[i][k]+dist[k][j]<dist[i][j]:dist[i][j]=dist[i][k]+dist[k][j]\nbest=-1;bc=n+1\nfor i in range(n):\n    c=sum(1 for j in range(n) if i!=j and dist[i][j]<=th)\n    if c<=bc:bc=c;best=i\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[][]d=new int[n][n];for(int i=0;i<n;i++){Arrays.fill(d[i],1000000000);d[i][i]=0;}for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt(),w=sc.nextInt();d[u][v]=d[v][u]=Math.min(d[u][v],w);}int th=sc.nextInt();for(int k=0;k<n;k++)for(int i=0;i<n;i++)for(int j=0;j<n;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);int best=-1,bc=n+1;for(int i=0;i<n;i++){int c=0;for(int j=0;j<n;j++)if(i!=j&&d[i][j]<=th)c++;if(c<=bc){bc=c;best=i;}}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<vector<int>>d(n,vector<int>(n,1e9));for(int i=0;i<n;i++)d[i][i]=0;for(int i=0;i<m;i++){int u,v,w;cin>>u>>v>>w;d[u][v]=d[v][u]=min(d[u][v],w);}int th;cin>>th;for(int k=0;k<n;k++)for(int i=0;i<n;i++)for(int j=0;j<n;j++)d[i][j]=min(d[i][j],d[i][k]+d[k][j]);int best=-1,bc=n+1;for(int i=0;i<n;i++){int cnt=0;for(int j=0;j<n;j++)if(i!=j&&d[i][j]<=th)cnt++;if(cnt<=bc){bc=cnt;best=i;}}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint d[105][105];\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)d[i][j]=(i==j?0:1000000000);for(int i=0;i<m;i++){int u,v,w;scanf("%d%d%d",&u,&v,&w);if(w<d[u][v])d[u][v]=d[v][u]=w;}int th;scanf("%d",&th);for(int k=0;k<n;k++)for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(d[i][k]+d[k][j]<d[i][j])d[i][j]=d[i][k]+d[k][j];int best=-1,bc=n+1;for(int i=0;i<n;i++){int cnt=0;for(int j=0;j<n;j++)if(i!=j&&d[i][j]<=th)cnt++;if(cnt<=bc){bc=cnt;best=i;}}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance', title: 'Find the City With the Smallest Number of Neighbors at a Threshold Distance',
    description: 'Given n cities and weighted undirected edges, find the city with the smallest number of other cities reachable within distanceThreshold. If there is a tie, return the city with the greatest number.',
    inputFormat: 'Line 1: n. Line 2: m 3. Next m lines: u v w. Last line: distanceThreshold.', outputFormat: 'Single integer: city index.', constraints: '2 <= n <= 100\n1 <= edges.length <= n * (n - 1) / 2\n1 <= weight_i, distanceThreshold <= 10^4',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.floyd-warshall', patternIds: ['graph-bfs'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c<=bc', 'c<bc'),
      java: rs.java.replace('c<=bc', 'c<bc'),
      cpp: rs.cpp.replace('cnt<=bc', 'cnt<bc'),
      c: rs.c.replace('cnt<=bc', 'cnt<bc'),
    },
    pairs: cases, makeCase: ([n, es, th]) => ({
      input: `${n}\n${es.length} 3\n${es.map(e => e.join(' ')).join('\n')}\n${th}\n`,
      output: solve(n, es, th),
    }),
    explanations: ['Cities 0 and 3 both have 2 neighbors; greatest index is 3.', 'City 0 has 0 neighbors within distance 2.'],
  }));
}

// 6. find-the-derangement-of-an-array
{
  const MOD = 1000000007n;
  const solve = (n) => {
    if (n <= 1) return '0';
    let a = 0n, b = 1n;
    for (let i = 3; i <= n; i++) {
      const c = (BigInt(i - 1) * (a + b)) % MOD;
      a = b; b = c;
    }
    return String(b);
  };
  const cases = [3, 2, 1, 4, 5, 10, 50, 1000, 1000000];
  for (let i = 0; i < 11; i++) cases.push(6 + rnd(50000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nM=10**9+7\nif n<=1:print(0)\nelse:\n    a,b=0,1\n    for i in range(3,n+1):a,b=b,(i-1)*(a+b)%M\n    print(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long M=1000000007L;if(n<=1){System.out.println(0);return;}long a=0,b=1;for(int i=3;i<=n;i++){long c=(i-1)*(a+b)%M;a=b;b=c;}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;const long long M=1000000007LL;if(n<=1){cout<<0<<"\\n";return 0;}long long a=0,b=1;for(int i=3;i<=n;i++){long long c=(i-1)*(a+b)%M;a=b;b=c;}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;const long long M=1000000007LL;if(n<=1){puts("0");return 0;}long long a=0,b=1;for(int i=3;i<=n;i++){long long c=(i-1)*(a+b)%M;a=b;b=c;}printf("%lld\\n",b);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-the-derangement-of-an-array', title: 'Find the Derangement of An Array',
    description: 'Given an integer n, return the number of derangements of [1, 2, ..., n] (permutations where no element appears in its original position) modulo 10^9 + 7.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: number of derangements modulo 10^9 + 7.', constraints: '1 <= n <= 10^6',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(i-1)*(a+b)', 'i*(a+b)'),
      java: rs.java.replace('(i-1)*(a+b)', 'i*(a+b)'),
      cpp: rs.cpp.replace('(i-1)*(a+b)', 'i*(a+b)'),
      c: rs.c.replace('(i-1)*(a+b)', 'i*(a+b)'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['[2,3,1] and [3,1,2] are the 2 derangements of length 3.', '[2,1] is the only derangement of length 2.'],
  }));
}

// 7. find-the-length-of-the-longest-common-prefix
{
  const solve = (a, b) => {
    const s = new Set();
    for (let x of a) { while (x > 0) { s.add(x); x = Math.floor(x / 10); } }
    let best = 0;
    for (let x of b) {
      while (x > 0) {
        if (s.has(x)) { best = Math.max(best, String(x).length); break; }
        x = Math.floor(x / 10);
      }
    }
    return String(best);
  };
  const cases = [
    [[1, 10, 100], [1000]],
    [[1, 2, 3], [4, 4, 4]],
    [[12345, 678], [12399, 67]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(15), m = 1 + rnd(15);
    cases.push([
      Array.from({ length: n }, () => 1 + rnd(100000)),
      Array.from({ length: m }, () => 1 + rnd(100000)),
    ]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];b=d[2+n:2+n+m]\ns=set()\nfor x in a:\n    while x:s.add(x);x//=10\nbest=0\nfor x in b:\n    while x:\n        if x in s:best=max(best,len(str(x)));break\n        x//=10\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();HashSet<Integer>s=new HashSet<>();for(int i=0;i<n;i++){int x=sc.nextInt();while(x>0){s.add(x);x/=10;}}int m=sc.nextInt(),best=0;for(int i=0;i<m;i++){int x=sc.nextInt();while(x>0){if(s.contains(x)){best=Math.max(best,String.valueOf(x).length());break;}x/=10;}}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint dl(int x){int c=0;while(x){c++;x/=10;}return c;}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;unordered_set<int>s;for(int i=0;i<n;i++){int x;cin>>x;while(x){s.insert(x);x/=10;}}cin>>m;int best=0;for(int i=0;i<m;i++){int x;cin>>x;while(x){if(s.count(x)){best=max(best,dl(x));break;}x/=10;}}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint ch[500005][10],sz=1;\nvoid ins(const char*s){int u=0;for(int i=0;s[i];i++){int c=s[i]-'0';if(!ch[u][c])ch[u][c]=sz++;u=ch[u][c];}}\nint qry(const char*s){int u=0,d=0;for(int i=0;s[i];i++){int c=s[i]-'0';if(!ch[u][c])break;u=ch[u][c];d++;}return d;}\nint main(void){int n,m;char buf[16];if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%15s",buf);ins(buf);}scanf("%d",&m);int best=0;for(int i=0;i<m;i++){scanf("%15s",buf);int d=qry(buf);if(d>best)best=d;}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-the-length-of-the-longest-common-prefix', title: 'Find the Length of the Longest Common Prefix',
    description: 'Given two arrays of positive integers arr1 and arr2, find the length of the longest common prefix among all pairs (arr1[i], arr2[j]).',
    inputFormat: 'Line 1: n. Line 2: n integers (arr1). Line 3: m. Line 4: m integers (arr2).', outputFormat: 'Single integer: maximum common prefix length.', constraints: '1 <= arr1.length, arr2.length <= 5 * 10^4\n1 <= arr1[i], arr2[i] <= 10^8',
    primaryTopicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.prefix-search', patternIds: ['segment-tree'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x//=10', 'x=0'),
      java: rs.java.replace('x/=10;', 'x=0;'),
      cpp: rs.cpp.replace('x/=10;', 'x=0;'),
      c: rs.c.replace('d++;', 'd+=2;'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Prefix 100 of (100, 1000) has length 3.', 'No common prefix exists between any pair.'],
  }));
}

// 8. find-the-longest-valid-obstacle-course-at-each-position
{
  const solve = (a) => {
    const tails = [], ans = [];
    for (const x of a) {
      let l = 0, r = tails.length;
      while (l < r) {
        const m = (l + r) >> 1;
        if (tails[m] <= x) l = m + 1;
        else r = m;
      }
      tails[l] = x;
      ans.push(l + 1);
    }
    return ans.join(' ');
  };
  const cases = [
    [1, 2, 3, 2],
    [2, 2, 1],
    [3, 1, 5, 6, 4, 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(20);
    cases.push(Array.from({ length: n }, () => 1 + rnd(20)));
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];t=[];ans=[]\nfor x in a:\n    i=bisect.bisect_right(t,x)\n    if i==len(t):t.append(x)\n    else:t[i]=x\n    ans.append(str(i+1))\nprint(' '.join(ans))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]t=new int[n];int sz=0;StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){int x=sc.nextInt(),l=0,r=sz;while(l<r){int m=(l+r)>>>1;if(t[m]<=x)l=m+1;else r=m;}t[l]=x;if(l==sz)sz++;if(i>0)sb.append(' ');sb.append(l+1);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>t;for(int i=0;i<n;i++){int x;cin>>x;auto it=upper_bound(t.begin(),t.end(),x);int idx=it-t.begin();if(it==t.end())t.push_back(x);else *it=x;if(i)cout<<' ';cout<<idx+1;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint t[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int sz=0;for(int i=0;i<n;i++){int x,l=0,r=sz;scanf("%d",&x);while(l<r){int m=(l+r)/2;if(t[m]<=x)l=m+1;else r=m;}t[l]=x;if(l==sz)sz++;if(i)putchar(32);printf("%d",l+1);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-the-longest-valid-obstacle-course-at-each-position', title: 'Find the Longest Valid Obstacle Course at Each Position',
    description: 'For every index i from 0 to n-1, find the length of the longest non-decreasing subsequence ending at obstacles[i].',
    inputFormat: 'Line 1: n. Line 2: n integers (obstacles).', outputFormat: 'n space-separated integers.', constraints: '1 <= n <= 10^5\n1 <= obstacles[i] <= 10^7',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.subsequence-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('bisect_right', 'bisect_left'),
      java: rs.java.replace('t[m]<=x', 't[m]<x'),
      cpp: rs.cpp.replace('upper_bound', 'lower_bound'),
      c: rs.c.replace('t[m]<=x', 't[m]<x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Lengths at each index are 1, 2, 3, 3.', 'Lengths are 1, 2, 1.'],
  }));
}

// 9. find-the-original-array-of-prefix-xor
{
  const solve = (p) => p.map((v, i) => (i === 0 ? v : v ^ p[i - 1])).join(' ');
  const cases = [
    [5, 2, 0, 3, 1],
    [13],
    [0, 1, 3, 6],
  ];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\np=d[1:1+d[0]]\nprint(' '.join(str(p[0] if i==0 else p[i]^p[i-1]) for i in range(len(p))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),prev=0;StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){int x=sc.nextInt();if(i>0)sb.append(' ');sb.append(x^prev);prev=x;}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,prev=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(i)cout<<' ';cout<<(x^prev);prev=x;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,prev=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(i)putchar(32);printf("%d",x^prev);prev=x;}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-the-original-array-of-prefix-xor', title: 'Find The Original Array of Prefix Xor',
    description: 'Given an integer array pref of size n, find and return the array arr of size n such that pref[i] = arr[0] ^ arr[1] ^ ... ^ arr[i].',
    inputFormat: 'Line 1: n. Line 2: n integers (pref).', outputFormat: 'n space-separated integers (arr).', constraints: '1 <= pref.length <= 10^5\n0 <= pref[i] <= 10^6',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('p[i]^p[i-1]', 'p[i]+p[i-1]'),
      java: rs.java.replace('x^prev', 'x+prev'),
      cpp: rs.cpp.replace('x^prev', 'x+prev'),
      c: rs.c.replace('x^prev', 'x+prev'),
    },
    pairs: cases, makeCase: (p) => ({ input: `${p.length}\n${p.join(' ')}\n`, output: solve(p) }),
    explanations: ['[5, 7, 2, 3, 2] has prefix XOR [5, 2, 0, 3, 1].', 'Single element remains 13.'],
  }));
}

// 10. find-the-safest-path-in-a-grid
{
  const solve = (g) => {
    const n = g.length, dist = Array.from({ length: n }, () => Array(n).fill(1e9));
    const q = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (g[i][j] === 1) { dist[i][j] = 0; q.push([i, j]); }
    let head = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (head < q.length) {
      const [r, c] = q[head++];
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && dist[nr][nc] > dist[r][c] + 1) {
          dist[nr][nc] = dist[r][c] + 1;
          q.push([nr, nc]);
        }
      }
    }
    const ok = (k) => {
      if (dist[0][0] < k || dist[n - 1][n - 1] < k) return false;
      const vis = Array.from({ length: n }, () => Array(n).fill(false));
      const bfs = [[0, 0]]; vis[0][0] = true;
      for (let h = 0; h < bfs.length; h++) {
        const [r, c] = bfs[h];
        if (r === n - 1 && c === n - 1) return true;
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n && !vis[nr][nc] && dist[nr][nc] >= k) {
            vis[nr][nc] = true; bfs.push([nr, nc]);
          }
        }
      }
      return false;
    };
    let l = 0, r = 2 * n, ans = 0;
    while (l <= r) {
      const m = (l + r) >> 1;
      if (ok(m)) { ans = m; l = m + 1; } else r = m - 1;
    }
    return String(ans);
  };
  const cases = [
    [[1, 0, 0], [0, 0, 0], [0, 0, 1]],
    [[0, 0, 1], [0, 0, 0], [0, 0, 0]],
    [[0, 0, 0, 1], [0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 0]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(6);
    const g = Array.from({ length: n }, () => Array.from({ length: n }, () => (rnd(5) === 0 ? 1 : 0)));
    g[rnd(n)][rnd(n)] = 1;
    cases.push(g);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[2+i*n:2+(i+1)*n] for i in range(n)]\ndist=[[10**9]*n for _ in range(n)];q=deque()\nfor i in range(n):\n    for j in range(n):\n        if g[i][j]==1:dist[i][j]=0;q.append((i,j))\nwhile q:\n    r,c=q.popleft()\n    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc=r+dr,c+dc\n        if 0<=nr<n and 0<=nc<n and dist[nr][nc]>dist[r][c]+1:\n            dist[nr][nc]=dist[r][c]+1;q.append((nr,nc))\ndef ok(k):\n    if dist[0][0]<k or dist[n-1][n-1]<k:return False\n    vis=[[False]*n for _ in range(n)];vis[0][0]=True;dq=deque([(0,0)])\n    while dq:\n        r,c=dq.popleft()\n        if r==n-1 and c==n-1:return True\n        for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n            nr,nc=r+dr,c+dc\n            if 0<=nr<n and 0<=nc<n and not vis[nr][nc] and dist[nr][nc]>=k:\n                vis[nr][nc]=True;dq.append((nr,nc))\n    return False\nl,r,ans=0,2*n,0\nwhile l<=r:\n    m=(l+r)//2\n    if ok(m):ans=m;l=m+1\n    else:r=m-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int n;static int[][]dist;static int[]dr={1,-1,0,0},dc={0,0,1,-1};static boolean ok(int k){if(dist[0][0]<k||dist[n-1][n-1]<k)return false;boolean[][]v=new boolean[n][n];ArrayDeque<int[]>q=new ArrayDeque<>();q.add(new int[]{0,0});v[0][0]=true;while(!q.isEmpty()){int[]p=q.poll();if(p[0]==n-1&&p[1]==n-1)return true;for(int d=0;d<4;d++){int nr=p[0]+dr[d],nc=p[1]+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n&&!v[nr][nc]&&dist[nr][nc]>=k){v[nr][nc]=true;q.add(new int[]{nr,nc});}}}return false;}public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();sc.nextInt();dist=new int[n][n];ArrayDeque<int[]>q=new ArrayDeque<>();for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x=sc.nextInt();if(x==1){dist[i][j]=0;q.add(new int[]{i,j});}else dist[i][j]=1000000000;}while(!q.isEmpty()){int[]p=q.poll();for(int d=0;d<4;d++){int nr=p[0]+dr[d],nc=p[1]+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n&&dist[nr][nc]>dist[p[0]][p[1]]+1){dist[nr][nc]=dist[p[0]][p[1]]+1;q.add(new int[]{nr,nc});}}}int l=0,r=2*n,ans=0;while(l<=r){int m=(l+r)/2;if(ok(m)){ans=m;l=m+1;}else r=m-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,c;if(!(cin>>n>>c))return 0;vector<vector<int>>dist(n,vector<int>(n,1e9));queue<pair<int,int>>q;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;cin>>x;if(x==1){dist[i][j]=0;q.push({i,j});}}int dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};while(!q.empty()){auto[r,col]=q.front();q.pop();for(int d=0;d<4;d++){int nr=r+dr[d],nc=col+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n&&dist[nr][nc]>dist[r][col]+1){dist[nr][nc]=dist[r][col]+1;q.push({nr,nc});}}}auto ok=[&](int k){if(dist[0][0]<k||dist[n-1][n-1]<k)return false;vector<vector<char>>v(n,vector<char>(n,0));queue<pair<int,int>>bfs;bfs.push({0,0});v[0][0]=1;while(!bfs.empty()){auto[r,col]=bfs.front();bfs.pop();if(r==n-1&&col==n-1)return true;for(int d=0;d<4;d++){int nr=r+dr[d],nc=col+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n&&!v[nr][nc]&&dist[nr][nc]>=k){v[nr][nc]=1;bfs.push({nr,nc});}}}return false;};int l=0,r=2*n,ans=0;while(l<=r){int m=(l+r)/2;if(ok(m)){ans=m;l=m+1;}else r=m-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint dist[405][405],qr[160005],qc[160005],vis[405][405];\nint dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};\nint ok(int n,int k){if(dist[0][0]<k||dist[n-1][n-1]<k)return 0;memset(vis,0,sizeof(vis));int h=0,t=0;qr[t]=0;qc[t++]=0;vis[0][0]=1;while(h<t){int r=qr[h],c=qc[h++];if(r==n-1&&c==n-1)return 1;for(int d=0;d<4;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n&&!vis[nr][nc]&&dist[nr][nc]>=k){vis[nr][nc]=1;qr[t]=nr;qc[t++]=nc;}}}return 0;}\nint main(void){int n,col;if(scanf("%d%d",&n,&col)!=2)return 0;int h=0,t=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;scanf("%d",&x);if(x==1){dist[i][j]=0;qr[t]=i;qc[t++]=j;}else dist[i][j]=1000000000;}while(h<t){int r=qr[h],c=qc[h++];for(int d=0;d<4;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n&&dist[nr][nc]>dist[r][c]+1){dist[nr][nc]=dist[r][c]+1;qr[t]=nr;qc[t++]=nc;}}}int l=0,r=2*n,ans=0;while(l<=r){int m=(l+r)/2;if(ok(n,m)){ans=m;l=m+1;}else r=m-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-the-safest-path-in-a-grid', title: 'Find the Safest Path in a Grid',
    description: 'Given an n x n binary grid where 1 represents a thief, find the maximum safeness factor (minimum Manhattan distance to any thief along the path) of a path from (0, 0) to (n - 1, n - 1).',
    inputFormat: 'Line 1: n n. Next n lines: n integers (0 or 1).', outputFormat: 'Single integer: maximum safeness factor.', constraints: '1 <= n <= 400\nThere is at least one thief in the grid.',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.multi-source-bfs', patternIds: ['graph-bfs'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dist[0][0]<k', 'False'),
      java: rs.java.replace('dist[0][0]<k', 'false'),
      cpp: rs.cpp.replace('dist[0][0]<k', 'false'),
      c: rs.c.replace('dist[0][0]<k', '0'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Thief at (0,0) forces safeness factor 0.', 'Path (0,0)->(1,0)->(2,0)->(2,1)->(2,2) stays distance >= 2 from (0,2).'],
  }));
}

// 11. find-the-substring-with-maximum-cost
{
  const solve = (s, chars, vals) => {
    const mp = new Map();
    for (let i = 0; i < chars.length; i++) mp.set(chars[i], vals[i]);
    let cur = 0, best = 0;
    for (const ch of s) {
      const v = mp.has(ch) ? mp.get(ch) : ch.charCodeAt(0) - 96;
      cur = Math.max(0, cur + v);
      best = Math.max(best, cur);
    }
    return String(best);
  };
  const cases = [
    ['adaa', 'd', [-1000]],
    ['abc', 'abc', [-1, -1, -1]],
    ['zabc', 'z', [-50]],
  ];
  for (let i = 0; i < 17; i++) {
    const len = 3 + rnd(18);
    const s = Array.from({ length: len }, () => String.fromCharCode(97 + rnd(6))).join('');
    const k = 1 + rnd(4);
    const cs = [], vs = [];
    for (let j = 0; j < k; j++) {
      const ch = String.fromCharCode(97 + j);
      cs.push(ch); vs.push(rnd(21) - 10);
    }
    cases.push([s, cs.join(''), vs]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');ch=d[1].strip('"');k=int(d[2]);vs=[int(x) for x in d[3:3+k]]\nmp={c:v for c,v in zip(ch,vs)}\ncur=best=0\nfor c in s:\n    cur=max(0,cur+mp.get(c,ord(c)-96));best=max(best,cur)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"",""),ch=sc.next().replace("\\"","");int k=sc.nextInt();int[]mp=new int[26];for(int i=0;i<26;i++)mp[i]=i+1;for(int i=0;i<k;i++)mp[ch.charAt(i)-'a']=sc.nextInt();int cur=0,best=0;for(int i=0;i<s.length();i++){cur=Math.max(0,cur+mp[s.charAt(i)-'a']);best=Math.max(best,cur);}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nstring stripq(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string s,ch;int k;if(!(cin>>s>>ch>>k))return 0;s=stripq(s);ch=stripq(ch);int mp[26];for(int i=0;i<26;i++)mp[i]=i+1;for(int i=0;i<k;i++){int v;cin>>v;mp[ch[i]-'a']=v;}int cur=0,best=0;for(char c:s){cur=max(0,cur+mp[c-'a']);best=max(best,cur);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005],ch[64];\nvoid clean(char*p){int j=0;for(int i=0;p[i];i++)if(p[i]!='"')p[j++]=p[i];p[j]=0;}\nint main(void){int k;if(scanf("%100000s%60s%d",s,ch,&k)!=3)return 0;clean(s);clean(ch);int mp[26];for(int i=0;i<26;i++)mp[i]=i+1;for(int i=0;i<k;i++){int v;scanf("%d",&v);mp[ch[i]-'a']=v;}int cur=0,best=0;for(int i=0;s[i];i++){cur+=mp[s[i]-'a'];if(cur<0)cur=0;if(cur>best)best=cur;}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-the-substring-with-maximum-cost', title: 'Find the Substring With Maximum Cost',
    description: 'Given string s, distinct characters chars, and integer array vals, each character in chars has cost vals[i] and other letters have cost 1..26. Find the maximum cost of any substring of s (empty substring has cost 0).',
    inputFormat: 'Line 1: s. Line 2: chars. Line 3: k. Line 4: k integers (vals).', outputFormat: 'Single integer: maximum substring cost.', constraints: '1 <= s.length <= 10^5\n1 <= chars.length <= 26\n-1000 <= vals[i] <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur=max(0,cur+mp.get(c,ord(c)-96))', 'cur=cur+mp.get(c,ord(c)-96)'),
      java: rs.java.replace('Math.max(0,cur+mp[s.charAt(i)-' + "'a'" + '])', 'cur+mp[s.charAt(i)-' + "'a'" + ']'),
      cpp: rs.cpp.replace('max(0,cur+mp[c-' + "'a'" + '])', 'cur+mp[c-' + "'a'" + ']'),
      c: rs.c.replace('if(cur<0)cur=0;', ''),
    },
    pairs: cases, makeCase: ([s, ch, vs]) => ({ input: `${s}\n${ch}\n${vs.length}\n${vs.join(' ')}\n`, output: solve(s, ch, vs) }),
    explanations: ['Substring "aa" has cost 2.', 'Empty substring has cost 0 when all characters are negative.'],
  }));
}

// 12. find-two-non-overlapping-sub-arrays-each-with-target-sum
{
  const solve = (a, target) => {
    const n = a.length, INF = 1e9;
    const bestLeft = Array(n).fill(INF);
    let l = 0, sum = 0, curBest = INF, ans = INF;
    for (let r = 0; r < n; r++) {
      sum += a[r];
      while (sum > target) sum -= a[l++];
      if (sum === target) {
        const len = r - l + 1;
        if (l > 0 && bestLeft[l - 1] < INF) ans = Math.min(ans, len + bestLeft[l - 1]);
        curBest = Math.min(curBest, len);
      }
      bestLeft[r] = curBest;
    }
    return String(ans >= INF ? -1 : ans);
  };
  const cases = [
    [[3, 2, 2, 4, 3], 3],
    [[7, 3, 4, 7], 7],
    [[4, 3, 2, 6, 2, 3, 4], 6],
    [[1, 6, 1], 7],
  ];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(18);
    cases.push([Array.from({ length: n }, () => 1 + rnd(10)), 2 + rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];t=d[1+n];INF=10**9\nbl=[INF]*n;l=s=0;cb=ans=INF\nfor r in range(n):\n    s+=a[r]\n    while s>t:s-=a[l];l+=1\n    if s==t:\n        ln=r-l+1\n        if l>0 and bl[l-1]<INF:ans=min(ans,ln+bl[l-1])\n        cb=min(cb,ln)\n    bl[r]=cb\nprint(-1 if ans>=INF else ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt(),INF=1000000000;int[]bl=new int[n];Arrays.fill(bl,INF);int l=0,s=0,cb=INF,ans=INF;for(int r=0;r<n;r++){s+=a[r];while(s>t)s-=a[l++];if(s==t){int ln=r-l+1;if(l>0&&bl[l-1]<INF)ans=Math.min(ans,ln+bl[l-1]);cb=Math.min(cb,ln);}bl[r]=cb;}System.out.println(ans>=INF?-1:ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t;cin>>t;const int INF=1e9;vector<int>bl(n,INF);int l=0,s=0,cb=INF,ans=INF;for(int r=0;r<n;r++){s+=a[r];while(s>t)s-=a[l++];if(s==t){int ln=r-l+1;if(l>0&&bl[l-1]<INF)ans=min(ans,ln+bl[l-1]);cb=min(cb,ln);}bl[r]=cb;}cout<<(ans>=INF?-1:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],bl[100005];\nint main(void){int n,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&t);const int INF=1000000000;int l=0,s=0,cb=INF,ans=INF;for(int r=0;r<n;r++){s+=a[r];while(s>t)s-=a[l++];if(s==t){int ln=r-l+1;if(l>0&&bl[l-1]<INF&&ln+bl[l-1]<ans)ans=ln+bl[l-1];if(ln<cb)cb=ln;}bl[r]=cb;}printf("%d\\n",ans>=INF?-1:ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-two-non-overlapping-sub-arrays-each-with-target-sum', title: 'Find Two Non-overlapping Sub-arrays Each With Target Sum',
    description: 'Given an array of positive integers arr and an integer target, find two non-overlapping sub-arrays of arr each with a sum equal to target. Return the minimum sum of the lengths of the two sub-arrays, or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: n integers (arr). Line 3: target.', outputFormat: 'Single integer: minimum total length, or -1.', constraints: '1 <= arr.length <= 10^5\n1 <= arr[i] <= 1000\n1 <= target <= 10^8',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ln+bl[l-1]', 'ln+bl[l-1]+1'),
      java: rs.java.replace('ln+bl[l-1]', 'ln+bl[l-1]+1'),
      cpp: rs.cpp.replace('ln+bl[l-1]', 'ln+bl[l-1]+1'),
      c: rs.c.replace('ln+bl[l-1]<ans)ans=ln+bl[l-1]', 'ln+bl[l-1]+1<ans)ans=ln+bl[l-1]+1'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['Two subarrays [3] and [3] give total length 2.', 'Two subarrays [7] and [7] give total length 2.'],
  }));
}

// 13. find-xor-beauty-of-array
{
  const solve = (a) => String(a.reduce((x, y) => x ^ y, 0));
  const cases = [
    [1, 4],
    [15, 45, 20, 2, 34, 35, 5, 44, 32, 30],
    [7],
  ];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(1000)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nx=0\nfor v in d[1:1+d[0]]:x^=v\nprint(x)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),x=0;for(int i=0;i<n;i++)x^=sc.nextInt();System.out.println(x);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,x=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int v;cin>>v;x^=v;}cout<<x<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,x=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int v;scanf("%d",&v);x^=v;}printf("%d\\n",x);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-xor-beauty-of-array', title: 'Find Xor-Beauty of Array',
    description: 'Given a 0-indexed integer array nums, the xor-beauty is the XOR of ((nums[i] | nums[j]) & nums[k]) over all triplets (i, j, k). Return the xor-beauty of nums.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: xor-beauty.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['range-sum'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x^=v', 'x|=v'),
      java: rs.java.replace('x^=sc.nextInt()', 'x|=sc.nextInt()'),
      cpp: rs.cpp.replace('x^=v', 'x|=v'),
      c: rs.c.replace('x^=v', 'x|=v'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['By symmetry of (i, j), all terms with i != j cancel out, leaving 1 ^ 4 = 5.', 'XOR of all elements is 34.'],
  }));
}

// 14. find-xor-sum-of-all-pairs-bitwise-and
{
  const solve = (a, b) => String(a.reduce((x, y) => x ^ y, 0) & b.reduce((x, y) => x ^ y, 0));
  const cases = [
    [[1, 2, 3], [6, 5]],
    [[12], [4]],
    [[7, 9], [3, 5, 6]],
  ];
  for (let i = 0; i < 17; i++) {
    cases.push([
      Array.from({ length: 1 + rnd(12) }, () => rnd(1000)),
      Array.from({ length: 1 + rnd(12) }, () => rnd(1000)),
    ]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];x=y=0\nfor v in d[1:1+n]:x^=v\nfor v in d[2+n:]:y^=v\nprint(x&y)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),x=0,y=0;for(int i=0;i<n;i++)x^=sc.nextInt();int m=sc.nextInt();for(int i=0;i<m;i++)y^=sc.nextInt();System.out.println(x&y);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m,x=0,y=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int v;cin>>v;x^=v;}cin>>m;for(int i=0;i<m;i++){int v;cin>>v;y^=v;}cout<<(x&y)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m,x=0,y=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int v;scanf("%d",&v);x^=v;}scanf("%d",&m);for(int i=0;i<m;i++){int v;scanf("%d",&v);y^=v;}printf("%d\\n",x&y);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'find-xor-sum-of-all-pairs-bitwise-and', title: 'Find XOR Sum of All Pairs Bitwise AND',
    description: 'Given two arrays arr1 and arr2, return the XOR sum of (arr1[i] AND arr2[j]) for every pair (i, j).',
    inputFormat: 'Line 1: n. Line 2: n integers (arr1). Line 3: m. Line 4: m integers (arr2).', outputFormat: 'Single integer: XOR sum of all pairs AND.', constraints: '1 <= arr1.length, arr2.length <= 10^5\n0 <= arr1[i], arr2[j] <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['range-sum'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x&y', 'x^y'),
      java: rs.java.replace('x&y', 'x^y'),
      cpp: rs.cpp.replace('x&y', 'x^y'),
      c: rs.c.replace('x&y', 'x^y'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['(1^2^3) & (6^5) = 0 & 3 = 0.', '12 & 4 = 4.'],
  }));
}

// 15. first-day-where-you-have-been-in-all-the-rooms
{
  const MOD = 1000000007n;
  const solve = (nv) => {
    const n = nv.length, dp = Array(n).fill(0n);
    for (let i = 0; i < n - 1; i++) {
      dp[i + 1] = (2n * dp[i] - dp[nv[i]] + 2n + MOD) % MOD;
    }
    return String(dp[n - 1]);
  };
  const cases = [
    [0, 0],
    [0, 0, 2],
    [0, 1, 2, 0],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(20);
    cases.push(Array.from({ length: n }, (_, idx) => rnd(idx + 1)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];nv=d[1:1+n];M=10**9+7\ndp=[0]*n\nfor i in range(n-1):dp[i+1]=(2*dp[i]-dp[nv[i]]+2)%M\nprint(dp[n-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long M=1000000007L;int[]nv=new int[n];for(int i=0;i<n;i++)nv[i]=sc.nextInt();long[]dp=new long[n];for(int i=0;i<n-1;i++)dp[i+1]=(2*dp[i]-dp[nv[i]]+2+M)%M;System.out.println(dp[n-1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>nv(n);for(int i=0;i<n;i++)cin>>nv[i];const long long M=1000000007LL;vector<long long>dp(n);for(int i=0;i<n-1;i++)dp[i+1]=(2*dp[i]-dp[nv[i]]+2+M)%M;cout<<dp[n-1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long dp[100005];int nv[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",nv+i);const long long M=1000000007LL;dp[0]=0;for(int i=0;i<n-1;i++)dp[i+1]=(2*dp[i]-dp[nv[i]]+2+M)%M;printf("%lld\\n",dp[n-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'first-day-where-you-have-been-in-all-the-rooms', title: 'First Day Where You Have Been in All the Rooms',
    description: 'There are n rooms 0..n-1. On an odd visit to room i, you go to nextVisit[i]; on an even visit, you go to (i + 1) mod n. Return the first day on which you have visited all rooms modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers (nextVisit).', outputFormat: 'Single integer: first day modulo 10^9 + 7.', constraints: '2 <= n <= 10^5\n0 <= nextVisit[i] <= i',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+2', '+1'),
      java: rs.java.replace('+2+M', '+1+M'),
      cpp: rs.cpp.replace('+2+M', '+1+M'),
      c: rs.c.replace('+2+M', '+1+M'),
    },
    pairs: cases, makeCase: (nv) => ({ input: `${nv.length}\n${nv.join(' ')}\n`, output: solve(nv) }),
    explanations: ['Room 1 is first reached on day 2.', 'Room 2 is first reached on day 6.'],
  }));
}

// 16. flip-string-to-monotone-increasing
{
  const solve = (s) => {
    let ones = 0, flips = 0;
    for (const c of s) {
      if (c === '1') ones++;
      else flips = Math.min(flips + 1, ones);
    }
    return String(flips);
  };
  const cases = ['00110', '010110', '00011000', '111000'];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(20);
    cases.push(Array.from({ length: n }, () => String(rnd(2))).join(''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\nones=flips=0\nfor c in s:\n    if c=='1':ones+=1\n    else:flips=min(flips+1,ones)\nprint(flips)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int ones=0,flips=0;for(int i=0;i<s.length();i++){if(s.charAt(i)=='1')ones++;else flips=Math.min(flips+1,ones);}System.out.println(flips);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int ones=0,flips=0;for(char c:s)if(c!='"'){if(c=='1')ones++;else flips=min(flips+1,ones);}cout<<flips<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int ones=0,flips=0;for(int i=0;s[i];i++)if(s[i]!='"'){if(s[i]=='1')ones++;else{flips++;if(ones<flips)flips=ones;}}printf("%d\\n",flips);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'flip-string-to-monotone-increasing', title: 'Flip String to Monotone Increasing',
    description: 'Given a binary string s, you can flip any 0 to 1 or 1 to 0. Return the minimum number of flips to make s monotone increasing.',
    inputFormat: 'Single binary string s.', outputFormat: 'Single integer: minimum flips.', constraints: '1 <= s.length <= 10^5\ns[i] is 0 or 1.',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(flips+1,ones)', 'flips+1'),
      java: rs.java.replace('Math.min(flips+1,ones)', 'flips+1'),
      cpp: rs.cpp.replace('min(flips+1,ones)', 'flips+1'),
      c: rs.c.replace('if(ones<flips)flips=ones;', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Flip last 0 to get 00111.', '2 flips yield 011111 or 000111.'],
  }));
}

// 17. form-largest-integer-with-digits-that-add-up-to-target
{
  const solve = (cost, target) => {
    const dp = Array(target + 1).fill(-1e9);
    dp[0] = 0;
    for (let t = 1; t <= target; t++) {
      for (let d = 0; d < 9; d++) {
        if (t >= cost[d]) dp[t] = Math.max(dp[t], dp[t - cost[d]] + 1);
      }
    }
    if (dp[target] < 0) return '0';
    let res = '', cur = target;
    for (let d = 8; d >= 0; d--) {
      while (cur >= cost[d] && dp[cur] === dp[cur - cost[d]] + 1) {
        res += String(d + 1);
        cur -= cost[d];
      }
    }
    return res;
  };
  const cases = [
    [[4, 3, 2, 5, 6, 7, 2, 5, 5], 9],
    [[7, 6, 5, 5, 5, 6, 8, 7, 8], 12],
    [[2, 4, 6, 2, 4, 6, 4, 4, 4], 5],
  ];
  for (let i = 0; i < 17; i++) {
    cases.push([Array.from({ length: 9 }, () => 1 + rnd(15)), 1 + rnd(40)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ncost=d[1:10];T=d[10];dp=[-10**9]*(T+1);dp[0]=0\nfor t in range(1,T+1):\n    for c in cost:\n        if t>=c and dp[t-c]+1>dp[t]:dp[t]=dp[t-c]+1\nif dp[T]<0:print(0)\nelse:\n    res=[];cur=T\n    for i in range(8,-1,-1):\n        while cur>=cost[i] and dp[cur]==dp[cur-cost[i]]+1:res.append(str(i+1));cur-=cost[i]\n    print(''.join(res))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[9];for(int i=0;i<9;i++)c[i]=sc.nextInt();int T=sc.nextInt();int[]dp=new int[T+1];Arrays.fill(dp,-1000000000);dp[0]=0;for(int t=1;t<=T;t++)for(int i=0;i<9;i++)if(t>=c[i])dp[t]=Math.max(dp[t],dp[t-c[i]]+1);if(dp[T]<0){System.out.println(0);return;}StringBuilder sb=new StringBuilder();for(int i=8,cur=T;i>=0;i--)while(cur>=c[i]&&dp[cur]==dp[cur-c[i]]+1){sb.append(i+1);cur-=c[i];}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){int n,c[9],T;if(!(cin>>n))return 0;for(int i=0;i<9;i++)cin>>c[i];cin>>T;vector<int>dp(T+1,-1e9);dp[0]=0;for(int t=1;t<=T;t++)for(int i=0;i<9;i++)if(t>=c[i]&&dp[t-c[i]]+1>dp[t])dp[t]=dp[t-c[i]]+1;if(dp[T]<0){cout<<0<<"\\n";return 0;}string res;for(int i=8,cur=T;i>=0;i--)while(cur>=c[i]&&dp[cur]==dp[cur-c[i]]+1){res+=char('1'+i);cur-=c[i];}cout<<res<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint dp[5005],c[9];\nint main(void){int n,T;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<9;i++)scanf("%d",c+i);scanf("%d",&T);dp[0]=0;for(int t=1;t<=T;t++){dp[t]=-1000000000;for(int i=0;i<9;i++)if(t>=c[i]&&dp[t-c[i]]+1>dp[t])dp[t]=dp[t-c[i]]+1;}if(dp[T]<0){puts("0");return 0;}for(int i=8,cur=T;i>=0;i--)while(cur>=c[i]&&dp[cur]==dp[cur-c[i]]+1){putchar('1'+i);cur-=c[i];}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'form-largest-integer-with-digits-that-add-up-to-target', title: 'Form Largest Integer With Digits That Add up to Target',
    description: 'Given an array cost of length 9 where cost[i] is the cost of digit i+1, and an integer target, return the largest integer that can be formed with total cost exactly target, or "0" if impossible.',
    inputFormat: 'Line 1: 9. Line 2: 9 integers (cost). Line 3: target.', outputFormat: 'String representing the largest integer, or 0.', constraints: 'cost.length == 9\n1 <= cost[i], target <= 5000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.knapsack', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(8,-1,-1)', 'range(9)'),
      java: rs.java.replace('i=8,cur=T;i>=0;i--', 'i=0,cur=T;i<9;i++'),
      cpp: rs.cpp.replace('i=8,cur=T;i>=0;i--', 'i=0,cur=T;i<9;i++'),
      c: rs.c.replace('i=8,cur=T;i>=0;i--', 'i=0,cur=T;i<9;i++'),
    },
    pairs: cases, makeCase: ([c, t]) => ({ input: `9\n${c.join(' ')}\n${t}\n`, output: solve(c, t) }),
    explanations: ['Digit 7 (3x, cost 6) + digit 2 (1x, cost 3) gives 7772.', '85 has cost 8 + 5? No: 7 + 5 = 12.'],
  }));
}

// 18. frog-jump
{
  const solve = (stones) => {
    const n = stones.length;
    const mp = new Map(stones.map((v, i) => [v, i]));
    const dp = Array.from({ length: n }, () => new Set());
    dp[0].add(0);
    for (let i = 0; i < n; i++) {
      for (const k of dp[i]) {
        for (let step = k - 1; step <= k + 1; step++) {
          if (step > 0 && mp.has(stones[i] + step)) {
            dp[mp.get(stones[i] + step)].add(step);
          }
        }
      }
    }
    return dp[n - 1].size > 0 ? 'true' : 'false';
  };
  const cases = [
    [0, 1, 3, 5, 6, 8, 12, 17],
    [0, 1, 2, 3, 4, 8, 9, 11],
    [0, 1, 3, 6, 8],
    [0, 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(15), arr = [0, 1];
    for (let j = 2; j < n; j++) arr.push(arr[j - 1] + 1 + rnd(4));
    cases.push(arr);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ns=d[1:1+d[0]];mp={v:i for i,v in enumerate(s)};dp=[set() for _ in s];dp[0].add(0)\nfor i,x in enumerate(s):\n    for k in dp[i]:\n        for st in (k-1,k,k+1):\n            if st>0 and x+st in mp:dp[mp[x+st]].add(st)\nprint('true' if dp[-1] else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]s=new long[n];HashMap<Long,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){s[i]=sc.nextLong();mp.put(s[i],i);}HashSet<Integer>[]dp=new HashSet[n];for(int i=0;i<n;i++)dp[i]=new HashSet<>();dp[0].add(0);for(int i=0;i<n;i++)for(int k:dp[i])for(int st=k-1;st<=k+1;st++)if(st>0&&mp.containsKey(s[i]+st))dp[mp.get(s[i]+st)].add(st);System.out.println(!dp[n-1].isEmpty()?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <unordered_set>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<long long>s(n);unordered_map<long long,int>mp;for(int i=0;i<n;i++){cin>>s[i];mp[s[i]]=i;}vector<unordered_set<int>>dp(n);dp[0].insert(0);for(int i=0;i<n;i++)for(int k:dp[i])for(int st=k-1;st<=k+1;st++)if(st>0&&mp.count(s[i]+st))dp[mp[s[i]+st]].insert(st);cout<<(!dp[n-1].empty()?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nlong long s[2005];char dp[2005][2005];\nint find(int n,long long v){int l=0,r=n-1;while(l<=r){int m=(l+r)/2;if(s[m]==v)return m;if(s[m]<v)l=m+1;else r=m-1;}return -1;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",s+i);memset(dp,0,sizeof(dp));dp[0][0]=1;for(int i=0;i<n;i++)for(int k=0;k<n;k++)if(dp[i][k])for(int st=k-1;st<=k+1;st++)if(st>0&&st<n){int j=find(n,s[i]+st);if(j!=-1)dp[j][st]=1;}int ok=0;for(int k=1;k<n;k++)if(dp[n-1][k])ok=1;puts(ok?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'frog-jump', title: 'Frog Jump',
    description: 'A frog starts at stone 0 and must reach the last stone. If its last jump was k units, its next jump must be k - 1, k, or k + 1 units (strictly positive). Determine if the frog can cross.',
    inputFormat: 'Line 1: n. Line 2: n sorted stone positions.', outputFormat: 'true or false.', constraints: '2 <= stones.length <= 2000\n0 <= stones[i] <= 2^31 - 1\nstones[0] == 0',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(k-1,k,k+1)', '(k,k+1)'),
      java: rs.java.replace('st=k-1', 'st=k'),
      cpp: rs.cpp.replace('st=k-1', 'st=k'),
      c: rs.c.replace('st=k-1', 'st=k'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s.length}\n${s.join(' ')}\n`, output: solve(s) }),
    explanations: ['Jumps 1, 2, 2, 3, 4, 5 reach stone 17.', 'Gap between 4 and 8 cannot be crossed.'],
  }));
}

// 19. frog-jump-ii
{
  const solve = (s) => {
    let ans = s[1] - s[0];
    for (let i = 2; i < s.length; i++) ans = Math.max(ans, s[i] - s[i - 2]);
    return String(ans);
  };
  const cases = [
    [0, 2, 5, 6, 7],
    [0, 3, 9],
    [0, 1, 4, 10],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15), arr = [0];
    for (let j = 1; j < n; j++) arr.push(arr[j - 1] + 1 + rnd(10));
    cases.push(arr);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ns=d[1:1+d[0]]\nans=s[1]-s[0]\nfor i in range(2,len(s)):ans=max(ans,s[i]-s[i-2])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]s=new int[n];for(int i=0;i<n;i++)s[i]=sc.nextInt();int ans=s[1]-s[0];for(int i=2;i<n;i++)ans=Math.max(ans,s[i]-s[i-2]);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>s(n);for(int i=0;i<n;i++)cin>>s[i];int ans=s[1]-s[0];for(int i=2;i<n;i++)ans=max(ans,s[i]-s[i-2]);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint s[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",s+i);int ans=s[1]-s[0];for(int i=2;i<n;i++)if(s[i]-s[i-2]>ans)ans=s[i]-s[i-2];printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'frog-jump-ii', title: 'Frog Jump II',
    description: 'A frog must jump from stones[0] to stones[n-1] and back to stones[0], visiting each intermediate stone at most once. Minimize the maximum jump length.',
    inputFormat: 'Line 1: n. Line 2: n sorted stone positions.', outputFormat: 'Single integer: minimum possible maximum jump.', constraints: '2 <= stones.length <= 10^5\n0 <= stones[i] <= 10^9\nstones[0] == 0',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s[i]-s[i-2]', 's[i]-s[i-1]'),
      java: rs.java.replace('s[i]-s[i-2]', 's[i]-s[i-1]'),
      cpp: rs.cpp.replace('s[i]-s[i-2]', 's[i]-s[i-1]'),
      c: rs.c.replace('s[i]-s[i-2]', 's[i]-s[i-1]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s.length}\n${s.join(' ')}\n`, output: solve(s) }),
    explanations: ['Alternating stones on forward and return trips gives max jump 5.', 'Direct jump 9 and back gives 9.'],
  }));
}

// 20. gcd-sort-of-an-array
{
  const solve = (nums) => {
    const mx = Math.max(...nums);
    const p = Array.from({ length: mx + 1 }, (_, i) => i);
    const f = (x) => (p[x] === x ? x : (p[x] = f(p[x])));
    const spf = Array(mx + 1).fill(0);
    for (let i = 2; i <= mx; i++) if (!spf[i]) for (let j = i; j <= mx; j += i) if (!spf[j]) spf[j] = i;
    for (const x of nums) {
      let t = x;
      while (t > 1) { const pr = spf[t]; p[f(x)] = f(pr); while (t % pr === 0) t /= pr; }
    }
    const sorted = [...nums].sort((a, b) => a - b);
    for (let i = 0; i < nums.length; i++) if (f(nums[i]) !== f(sorted[i])) return 'false';
    return 'true';
  };
  const cases = [
    [7, 21, 3],
    [5, 2, 6, 2],
    [10, 5, 9, 3, 15],
  ];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 2 + rnd(60)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mx=max(a)\np=list(range(mx+1))\ndef f(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nspf=[0]*(mx+1)\nfor i in range(2,mx+1):\n    if not spf[i]:\n        for j in range(i,mx+1,i):\n            if not spf[j]:spf[j]=i\nfor x in a:\n    t=x\n    while t>1:\n        pr=spf[t];p[f(x)]=f(pr)\n        while t%pr==0:t//=pr\nb=sorted(a)\nprint('true' if all(f(u)==f(v) for u,v in zip(a,b)) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p;static int f(int x){return p[x]==x?x:(p[x]=f(p[x]));}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();if(a[i]>mx)mx=a[i];}p=new int[mx+1];int[]spf=new int[mx+1];for(int i=0;i<=mx;i++)p[i]=i;for(int i=2;i<=mx;i++)if(spf[i]==0)for(int j=i;j<=mx;j+=i)if(spf[j]==0)spf[j]=i;for(int x:a){int t=x;while(t>1){int pr=spf[t];p[f(x)]=f(pr);while(t%pr==0)t/=pr;}}int[]b=a.clone();Arrays.sort(b);boolean ok=true;for(int i=0;i<n;i++)if(f(a[i])!=f(b[i])){ok=false;break;}System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvector<int>p;\nint f(int x){return p[x]==x?x:p[x]=f(p[x]);}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,mx=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];mx=max(mx,a[i]);}p.resize(mx+1);vector<int>spf(mx+1,0);for(int i=0;i<=mx;i++)p[i]=i;for(int i=2;i<=mx;i++)if(!spf[i])for(int j=i;j<=mx;j+=i)if(!spf[j])spf[j]=i;for(int x:a){int t=x;while(t>1){int pr=spf[t];p[f(x)]=f(pr);while(t%pr==0)t/=pr;}}vector<int>b=a;sort(b.begin(),b.end());bool ok=1;for(int i=0;i<n;i++)if(f(a[i])!=f(b[i])){ok=0;break;}cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[30005],b[30005],p[100005],spf[100005];\nint f(int x){return p[x]==x?x:(p[x]=f(p[x]));}\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);b[i]=a[i];if(a[i]>mx)mx=a[i];}for(int i=0;i<=mx;i++){p[i]=i;spf[i]=0;}for(int i=2;i<=mx;i++)if(!spf[i])for(int j=i;j<=mx;j+=i)if(!spf[j])spf[j]=i;for(int i=0;i<n;i++){int t=a[i];while(t>1){int pr=spf[t];p[f(a[i])]=f(pr);while(t%pr==0)t/=pr;}}qsort(b,n,sizeof(int),cmp);int ok=1;for(int i=0;i<n;i++)if(f(a[i])!=f(b[i])){ok=0;break;}puts(ok?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12E.push(buildAdvSpec({
    slug: 'gcd-sort-of-an-array', title: 'GCD Sort of an Array',
    description: 'You can swap nums[i] and nums[j] if gcd(nums[i], nums[j]) > 1. Return true if it is possible to sort nums in non-decreasing order.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 3 * 10^4\n2 <= nums[i] <= 10^5',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', patternIds: ['union-rank'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('f(u)==f(v)', 'u==v'),
      java: rs.java.replace('f(a[i])!=f(b[i])', 'a[i]!=b[i]'),
      cpp: rs.cpp.replace('f(a[i])!=f(b[i])', 'a[i]!=b[i]'),
      c: rs.c.replace('f(a[i])!=f(b[i])', 'a[i]!=b[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['7, 21, 3 share common factors so all can be sorted.', '5 cannot be swapped with 2 or 6.'],
  }));
}

module.exports = { advancedLegacyRepairBatch12E };
