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

const makeRng = (init) => {
  let s = init >>> 0;
  return (n) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s % n;
  };
};

const buildAdvSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds = ['sorting-decisions'],
  difficultyScore = 6, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Define the DP state or invariant clearly.', 'Watch out for 64-bit integer overflow.'],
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
    difficulty: difficultyScore >= 7 ? 'Hard' : difficultyScore <= 3 ? 'Easy' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: `batches/advancedLegacyRepairBatch17C.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch17C.v1.js#${slug}`,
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
      input: tc.input, output: tc.expectedOutput, explanation: (explanations && explanations[i]) || 'Follows the problem specification.',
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

const advancedLegacyRepairBatch17C = [];

// 1. maximum-alternating-subarray-sum
(() => {
  const rnd = makeRng(170301);
  const solve = (a) => {
    let add = -1e18, sub = -1e18, ans = -1e18;
    for (const x of a) {
      const nAdd = Math.max(x, sub + x);
      const nSub = add - x;
      add = nAdd; sub = nSub;
      ans = Math.max(ans, add, sub);
    }
    return String(ans);
  };
  const cases = [[3, -1, 1, 2], [2, 2, 2, 2, 2], [1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nadd=sub=-10**18;ans=-10**18\nfor x in a:\n    add,sub=max(x,sub+x),add-x\n    ans=max(ans,add,sub)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long add=Long.MIN_VALUE/4,sub=Long.MIN_VALUE/4,ans=Long.MIN_VALUE/4;for(int i=0;i<n;i++){long x=sc.nextLong(),na=Math.max(x,sub+x),ns=add-x;add=na;sub=ns;ans=Math.max(ans,Math.max(add,sub));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;long long add=-4e18,sub=-4e18,ans=-4e18;for(int i=0;i<n;i++){long long x;cin>>x;long long na=max(x,sub+x),ns=add-x;add=na;sub=ns;ans=max({ans,add,sub});}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long add=-4000000000000000000LL,sub=add,ans=add;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);long long na=sub+x>x?sub+x:x,ns=add-x;add=na;sub=ns;if(add>ans)ans=add;if(sub>ans)ans=sub;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-alternating-subarray-sum', title: 'Maximum Alternating Subarray Sum',
    description: 'Return the maximum alternating sum (a[0] - a[1] + a[2] - ...) of any non-empty subarray.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('add-x', 'add+x'),
      java: rs.java.replace('add-x', 'add+x'),
      cpp: rs.cpp.replace('add-x', 'add+x'),
      c: rs.c.replace('add-x', 'add+x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 2. maximum-compatibility-score-sum
(() => {
  const rnd = makeRng(170302);
  const solve = (s, m) => {
    const n = s.length, k = s[0].length;
    const score = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      let c = 0;
      for (let b = 0; b < k; b++) if (s[i][b] === m[j][b]) c++;
      score[i][j] = c;
    }
    const dp = Array(1 << n).fill(0);
    for (let mask = 0; mask < (1 << n); mask++) {
      let idx = 0;
      for (let t = mask; t; t &= t - 1) idx++;
      if (idx >= n) continue;
      for (let j = 0; j < n; j++) if (!(mask & (1 << j))) {
        dp[mask | (1 << j)] = Math.max(dp[mask | (1 << j)], dp[mask] + score[idx][j]);
      }
    }
    return String(dp[(1 << n) - 1]);
  };
  const cases = [
    [[[1, 1, 0], [1, 0, 1], [0, 0, 1]], [[1, 0, 0], [0, 0, 1], [1, 1, 0]]],
    [[[0, 0], [0, 0], [0, 0]], [[1, 1], [1, 1], [1, 1]]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(5), k = 2 + rnd(5);
    cases.push([
      Array.from({ length: n }, () => Array.from({ length: k }, () => rnd(2))),
      Array.from({ length: n }, () => Array.from({ length: k }, () => rnd(2))),
    ]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];p=2\ns=[d[p+i*k:p+(i+1)*k] for i in range(n)];p+=n*k\nm=[d[p+i*k:p+(i+1)*k] for i in range(n)]\nsc=[[sum(s[i][b]==m[j][b] for b in range(k)) for j in range(n)] for i in range(n)]\ndp=[0]*(1<<n)\nfor mask in range(1<<n):\n    i=mask.bit_count()\n    if i>=n:continue\n    for j in range(n):\n        if not(mask&(1<<j)):dp[mask|(1<<j)]=max(dp[mask|(1<<j)],dp[mask]+sc[i][j])\nprint(dp[(1<<n)-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();int[][]s=new int[n][k],m=new int[n][k];for(int i=0;i<n;i++)for(int b=0;b<k;b++)s[i][b]=sc.nextInt();for(int i=0;i<n;i++)for(int b=0;b<k;b++)m[i][b]=sc.nextInt();int[][]w=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)for(int b=0;b<k;b++)if(s[i][b]==m[j][b])w[i][j]++;int[]dp=new int[1<<n];for(int mask=0;mask<(1<<n);mask++){int i=Integer.bitCount(mask);if(i>=n)continue;for(int j=0;j<n;j++)if((mask&(1<<j))==0)dp[mask|(1<<j)]=Math.max(dp[mask|(1<<j)],dp[mask]+w[i][j]);}System.out.println(dp[(1<<n)-1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;vector<vector<int>>s(n,vector<int>(k)),m(n,vector<int>(k)),w(n,vector<int>(n,0));for(int i=0;i<n;i++)for(int b=0;b<k;b++)cin>>s[i][b];for(int i=0;i<n;i++)for(int b=0;b<k;b++)cin>>m[i][b];for(int i=0;i<n;i++)for(int j=0;j<n;j++)for(int b=0;b<k;b++)w[i][j]+=(s[i][b]==m[j][b]);vector<int>dp(1<<n,0);for(int mask=0;mask<(1<<n);mask++){int i=__builtin_popcount(mask);if(i>=n)continue;for(int j=0;j<n;j++)if(!(mask&(1<<j)))dp[mask|(1<<j)]=max(dp[mask|(1<<j)],dp[mask]+w[i][j]);}cout<<dp[(1<<n)-1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint s[10][10],m[10][10],w[10][10],dp[1<<9];\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n;i++)for(int b=0;b<k;b++)scanf("%d",&s[i][b]);for(int i=0;i<n;i++)for(int b=0;b<k;b++)scanf("%d",&m[i][b]);for(int i=0;i<n;i++)for(int j=0;j<n;j++)for(int b=0;b<k;b++)w[i][j]+=(s[i][b]==m[j][b]);for(int mask=0;mask<(1<<n);mask++){int i=__builtin_popcount(mask);if(i>=n)continue;for(int j=0;j<n;j++)if(!(mask&(1<<j))){int v=dp[mask]+w[i][j];if(v>dp[mask|(1<<j)])dp[mask|(1<<j)]=v;}}printf("%d\\n",dp[(1<<n)-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-compatibility-score-sum', title: 'Maximum Compatibility Score Sum',
    description: 'Pair n students with n mentors to maximize total matching survey answers.',
    inputFormat: 'Line 1: n k. Next n lines: students. Next n lines: mentors.', outputFormat: 'Single integer.', constraints: '1 <= n, k <= 8',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==m[j][b]', '!=m[j][b]'),
      java: rs.java.replace('==m[j][b]', '!=m[j][b]'),
      cpp: rs.cpp.replace('==m[j][b]', '!=m[j][b]'),
      c: rs.c.replace('==m[j][b]', '!=m[j][b]'),
    },
    pairs: cases, makeCase: ([s, m]) => ({ input: `${s.length} ${s[0].length}\n${s.map((r) => r.join(' ')).join('\n')}\n${m.map((r) => r.join(' ')).join('\n')}\n`, output: solve(s, m) }),
  }));
})();

// 3. maximum-earnings-from-taxi
(() => {
  const rnd = makeRng(170303);
  const solve = (n, rides) => {
    const byEnd = Array.from({ length: n + 1 }, () => []);
    for (const [s, e, t] of rides) byEnd[e].push([s, e - s + t]);
    const dp = Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      dp[i] = dp[i - 1];
      for (const [s, val] of byEnd[i]) dp[i] = Math.max(dp[i], dp[s] + val);
    }
    return String(dp[n]);
  };
  const cases = [[5, [[2, 5, 4], [1, 5, 1]]], [20, [[1, 6, 1], [3, 10, 2], [10, 12, 3], [11, 12, 2], [12, 15, 2], [13, 18, 1]]]];
  for (let i = 0; i < 18; i++) {
    const n = 5 + rnd(20), m = 1 + rnd(10);
    const r = Array.from({ length: m }, () => { const s = 1 + rnd(n - 1), e = s + 1 + rnd(n - s); return [s, e, 1 + rnd(10)]; });
    cases.push([n, r]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];by=[[] for _ in range(n+1)]\nfor i in range(m):s,e,t=d[2+3*i],d[3+3*i],d[4+3*i];by[e].append((s,e-s+t))\ndp=[0]*(n+1)\nfor i in range(1,n+1):\n    dp[i]=dp[i-1]\n    for s,v in by[i]:dp[i]=max(dp[i],dp[s]+v)\nprint(dp[n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();List<int[]>[]by=new List[n+1];for(int i=0;i<=n;i++)by[i]=new ArrayList<>();for(int i=0;i<m;i++){int s=sc.nextInt(),e=sc.nextInt(),t=sc.nextInt();by[e].add(new int[]{s,e-s+t});}long[]dp=new long[n+1];for(int i=1;i<=n;i++){dp[i]=dp[i-1];for(int[]r:by[i])dp[i]=Math.max(dp[i],dp[r[0]]+r[1]);}System.out.println(dp[n]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<vector<pair<int,int>>>by(n+1);for(int i=0;i<m;i++){int s,e,t;cin>>s>>e>>t;by[e].push_back({s,e-s+t});}vector<long long>dp(n+1,0);for(int i=1;i<=n;i++){dp[i]=dp[i-1];for(auto&[s,v]:by[i])dp[i]=max(dp[i],dp[s]+v);}cout<<dp[n]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int s,e,v;}R;\nR r[30005];\nlong long dp[100005];\nint cmp(const void*a,const void*b){int ea=((R*)a)->e,eb=((R*)b)->e;return (ea>eb)-(ea<eb);}\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<m;i++){int s,e,t;scanf("%d%d%d",&s,&e,&t);r[i]=(R){s,e,e-s+t};}qsort(r,m,sizeof(R),cmp);int p=0;for(int i=1;i<=n;i++){dp[i]=dp[i-1];while(p<m&&r[p].e==i){long long c=dp[r[p].s]+r[p].v;if(c>dp[i])dp[i]=c;p++;}}printf("%lld\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-earnings-from-taxi', title: 'Maximum Earnings From Taxi',
    description: 'Choose non-overlapping taxi rides [start, end, tip] to maximize total earnings (end - start + tip).',
    inputFormat: 'Line 1: n m. Next m lines: start end tip.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n1 <= m <= 3 * 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('e-s+t', 't'),
      java: rs.java.replace('e-s+t', 't'),
      cpp: rs.cpp.replace('e-s+t', 't'),
      c: rs.c.replace('e-s+t', 't'),
    },
    pairs: cases, makeCase: ([n, r]) => ({ input: `${n} ${r.length}\n${r.map((x) => x.join(' ')).join('\n')}\n`, output: solve(n, r) }),
  }));
})();

// 4. maximum-length-of-repeated-subarray
(() => {
  const rnd = makeRng(170304);
  const solve = (a, b) => {
    const n = a.length, m = b.length;
    const dp = Array(m + 1).fill(0);
    let ans = 0;
    for (let i = 1; i <= n; i++) {
      for (let j = m; j >= 1; j--) {
        dp[j] = a[i - 1] === b[j - 1] ? dp[j - 1] + 1 : 0;
        if (dp[j] > ans) ans = dp[j];
      }
    }
    return String(ans);
  };
  const cases = [[[1, 2, 3, 2, 1], [3, 2, 1, 4, 7]], [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => rnd(4)), Array.from({ length: 2 + rnd(10) }, () => rnd(4))]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];a=d[2:2+n];b=d[2+n:2+n+m]\ndp=[0]*(m+1);ans=0\nfor i in range(1,n+1):\n    for j in range(m,0,-1):\n        dp[j]=dp[j-1]+1 if a[i-1]==b[j-1] else 0\n        ans=max(ans,dp[j])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();int[]a=new int[n],b=new int[m];for(int i=0;i<n;i++)a[i]=sc.nextInt();for(int i=0;i<m;i++)b[i]=sc.nextInt();int[]dp=new int[m+1];int ans=0;for(int i=1;i<=n;i++)for(int j=m;j>=1;j--){dp[j]=a[i-1]==b[j-1]?dp[j-1]+1:0;ans=Math.max(ans,dp[j]);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<int>a(n),b(m),dp(m+1,0);for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<m;i++)cin>>b[i];int ans=0;for(int i=1;i<=n;i++)for(int j=m;j>=1;j--){dp[j]=a[i-1]==b[j-1]?dp[j-1]+1:0;ans=max(ans,dp[j]);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],b[1005],dp[1005];\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<m;i++)scanf("%d",b+i);int ans=0;for(int i=1;i<=n;i++)for(int j=m;j>=1;j--){dp[j]=a[i-1]==b[j-1]?dp[j-1]+1:0;if(dp[j]>ans)ans=dp[j];}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-length-of-repeated-subarray', title: 'Maximum Length of Repeated Subarray',
    description: 'Return the maximum length of a subarray that appears in both nums1 and nums2.',
    inputFormat: 'Line 1: n m. Line 2: nums1. Line 3: nums2.', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[j-1]+1', '1'),
      java: rs.java.replace('dp[j-1]+1', '1'),
      cpp: rs.cpp.replace('dp[j-1]+1', '1'),
      c: rs.c.replace('dp[j-1]+1', '1'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length} ${b.length}\n${a.join(' ')}\n${b.join(' ')}\n`, output: solve(a, b) }),
  }));
})();

// 5. maximum-length-of-subarray-with-positive-product
(() => {
  const rnd = makeRng(170305);
  const solve = (a) => {
    let pos = 0, neg = 0, ans = 0;
    for (const x of a) {
      if (x === 0) { pos = 0; neg = 0; }
      else if (x > 0) { pos++; neg = neg ? neg + 1 : 0; }
      else { const np = neg ? neg + 1 : 0; neg = pos + 1; pos = np; }
      if (pos > ans) ans = pos;
    }
    return String(ans);
  };
  const cases = [[1, -2, -3, 4], [0, 1, -2, -3, -4], [-1, -2, -3, 0, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(9) - 4));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];pos=neg=ans=0\nfor x in a:\n    if x==0:pos=neg=0\n    elif x>0:pos+=1;neg=neg+1 if neg else 0\n    else:pos,neg=(neg+1 if neg else 0),pos+1\n    ans=max(ans,pos)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),pos=0,neg=0,ans=0;for(int i=0;i<n;i++){int x=sc.nextInt();if(x==0){pos=0;neg=0;}else if(x>0){pos++;neg=neg>0?neg+1:0;}else{int np=neg>0?neg+1:0;neg=pos+1;pos=np;}ans=Math.max(ans,pos);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,pos=0,neg=0,ans=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(x==0){pos=neg=0;}else if(x>0){pos++;neg=neg?neg+1:0;}else{int np=neg?neg+1:0;neg=pos+1;pos=np;}ans=max(ans,pos);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,pos=0,neg=0,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x==0){pos=neg=0;}else if(x>0){pos++;neg=neg?neg+1:0;}else{int np=neg?neg+1:0;neg=pos+1;pos=np;}if(pos>ans)ans=pos;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-length-of-subarray-with-positive-product', title: 'Maximum Length of Subarray With Positive Product',
    description: 'Return the maximum length of a subarray with a strictly positive product.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('pos,neg=(neg+1 if neg else 0),pos+1', 'pos=neg=0'),
      java: rs.java.replace('int np=neg>0?neg+1:0;neg=pos+1;pos=np;', 'pos=0;neg=0;'),
      cpp: rs.cpp.replace('int np=neg?neg+1:0;neg=pos+1;pos=np;', 'pos=neg=0;'),
      c: rs.c.replace('int np=neg?neg+1:0;neg=pos+1;pos=np;', 'pos=neg=0;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 6. maximum-non-negative-product-in-a-matrix
(() => {
  const rnd = makeRng(170306);
  const MOD = 1000000007n;
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const mx = Array.from({ length: m }, () => Array(n).fill(0n));
    const mn = Array.from({ length: m }, () => Array(n).fill(0n));
    mx[0][0] = mn[0][0] = BigInt(g[0][0]);
    for (let i = 1; i < m; i++) mx[i][0] = mn[i][0] = mx[i - 1][0] * BigInt(g[i][0]);
    for (let j = 1; j < n; j++) mx[0][j] = mn[0][j] = mx[0][j - 1] * BigInt(g[0][j]);
    for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) {
      const v = BigInt(g[i][j]);
      const cand = [mx[i - 1][j] * v, mn[i - 1][j] * v, mx[i][j - 1] * v, mn[i][j - 1] * v];
      let a = cand[0], b = cand[0];
      for (const c of cand) { if (c > a) a = c; if (c < b) b = c; }
      mx[i][j] = a; mn[i][j] = b;
    }
    return mx[m - 1][n - 1] < 0n ? '-1' : String(mx[m - 1][n - 1] % MOD);
  };
  const cases = [[[-1, -2, -3], [-2, -3, -3], [-3, -3, -2]], [[1, -2, 1], [1, -2, 1], [3, -4, 1]], [[1, 3], [0, -4]]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(4), n = 2 + rnd(4);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(9) - 4)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nmx=[[0]*n for _ in range(m)];mn=[[0]*n for _ in range(m)]\nmx[0][0]=mn[0][0]=g[0][0]\nfor i in range(1,m):mx[i][0]=mn[i][0]=mx[i-1][0]*g[i][0]\nfor j in range(1,n):mx[0][j]=mn[0][j]=mx[0][j-1]*g[0][j]\nfor i in range(1,m):\n    for j in range(1,n):\n        v=g[i][j];c=(mx[i-1][j]*v,mn[i-1][j]*v,mx[i][j-1]*v,mn[i][j-1]*v)\n        mx[i][j]=max(c);mn[i][j]=min(c)\nprint(-1 if mx[-1][-1]<0 else mx[-1][-1]%1000000007)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();long[][]mx=new long[m][n],mn=new long[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++){long v=sc.nextLong();if(i==0&&j==0){mx[0][0]=mn[0][0]=v;}else if(i==0){mx[0][j]=mn[0][j]=mx[0][j-1]*v;}else if(j==0){mx[i][0]=mn[i][0]=mx[i-1][0]*v;}else{long a=mx[i-1][j]*v,b=mn[i-1][j]*v,c=mx[i][j-1]*v,d=mn[i][j-1]*v;mx[i][j]=Math.max(Math.max(a,b),Math.max(c,d));mn[i][j]=Math.min(Math.min(a,b),Math.min(c,d));}}System.out.println(mx[m-1][n-1]<0?-1:mx[m-1][n-1]%1000000007L);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<long long>>mx(m,vector<long long>(n)),mn(m,vector<long long>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++){long long v;cin>>v;if(!i&&!j)mx[0][0]=mn[0][0]=v;else if(!i)mx[0][j]=mn[0][j]=mx[0][j-1]*v;else if(!j)mx[i][0]=mn[i][0]=mx[i-1][0]*v;else{long long a=mx[i-1][j]*v,b=mn[i-1][j]*v,c=mx[i][j-1]*v,d=mn[i][j-1]*v;mx[i][j]=max({a,b,c,d});mn[i][j]=min({a,b,c,d});}}cout<<(mx[m-1][n-1]<0?-1:mx[m-1][n-1]%1000000007LL)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long mx[20][20],mn[20][20];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){long long v;scanf("%lld",&v);if(!i&&!j)mx[0][0]=mn[0][0]=v;else if(!i)mx[0][j]=mn[0][j]=mx[0][j-1]*v;else if(!j)mx[i][0]=mn[i][0]=mx[i-1][0]*v;else{long long cs[4]={mx[i-1][j]*v,mn[i-1][j]*v,mx[i][j-1]*v,mn[i][j-1]*v},a=cs[0],b=cs[0];for(int k=1;k<4;k++){if(cs[k]>a)a=cs[k];if(cs[k]<b)b=cs[k];}mx[i][j]=a;mn[i][j]=b;}}printf("%lld\\n",mx[m-1][n-1]<0?-1:mx[m-1][n-1]%1000000007LL);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-non-negative-product-in-a-matrix', title: 'Maximum Non Negative Product in a Matrix',
    description: 'Return the maximum non-negative product from (0,0) to (m-1,n-1) moving only right/down, modulo 10^9+7, or -1.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 15',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mn[i-1][j]*v', '0').replace('mn[i][j-1]*v', '0'),
      java: rs.java.replace('mn[i-1][j]*v', '0').replace('mn[i][j-1]*v', '0'),
      cpp: rs.cpp.replace('mn[i-1][j]*v', '0').replace('mn[i][j-1]*v', '0'),
      c: rs.c.replace('mn[i-1][j]*v', '0').replace('mn[i][j-1]*v', '0'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: solve(g) }),
  }));
})();

// 7. maximum-number-of-fish-in-a-grid
(() => {
  const rnd = makeRng(170307);
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const vis = Array.from({ length: m }, () => Array(n).fill(false));
    let best = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] > 0 && !vis[i][j]) {
      let tot = 0;
      const st = [[i, j]]; vis[i][j] = true;
      while (st.length) {
        const [r, c] = st.pop(); tot += g[r][c];
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] > 0 && !vis[nr][nc]) { vis[nr][nc] = true; st.push([nr, nc]); }
        }
      }
      best = Math.max(best, tot);
    }
    return String(best);
  };
  const cases = [[[0, 2, 1, 0], [4, 0, 0, 3], [1, 0, 0, 4], [0, 3, 2, 0]], [[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 1]]];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd(2) ? 0 : 1 + rnd(10)))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];best=0\nfor i in range(m):\n    for j in range(n):\n        if g[i][j]>0:\n            st=[(i,j)];tot=g[i][j];g[i][j]=0\n            while st:\n                r,c=st.pop()\n                for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n                    nr,nc=r+dr,c+dc\n                    if 0<=nr<m and 0<=nc<n and g[nr][nc]>0:tot+=g[nr][nc];g[nr][nc]=0;st.append((nr,nc))\n            best=max(best,tot)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),best=0;int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int[][]ds={{1,0},{-1,0},{0,1},{0,-1}};Deque<int[]>st=new ArrayDeque<>();for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]>0){int tot=g[i][j];g[i][j]=0;st.push(new int[]{i,j});while(!st.isEmpty()){var p=st.pop();for(var d:ds){int nr=p[0]+d[0],nc=p[1]+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n&&g[nr][nc]>0){tot+=g[nr][nc];g[nr][nc]=0;st.push(new int[]{nr,nc});}}}best=Math.max(best,tot);}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n,best=0;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]>0){int tot=g[i][j];g[i][j]=0;vector<pair<int,int>>st={{i,j}};while(!st.empty()){auto[r,c]=st.back();st.pop_back();for(auto&d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n&&g[nr][nc]>0){tot+=g[nr][nc];g[nr][nc]=0;st.push_back({nr,nc});}}}best=max(best,tot);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[15][15],sr[150],sc2[150];\nint main(void){int m,n,best=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);int dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]>0){int tot=g[i][j],top=0;g[i][j]=0;sr[top]=i;sc2[top++]=j;while(top){int r=sr[--top],c=sc2[top];for(int d=0;d<4;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<m&&nc>=0&&nc<n&&g[nr][nc]>0){tot+=g[nr][nc];g[nr][nc]=0;sr[top]=nr;sc2[top++]=nc;}}}if(tot>best)best=tot;}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-number-of-fish-in-a-grid', title: 'Maximum Number of Fish in a Grid',
    description: 'Return the maximum number of fish a fisher can catch from a connected component of water cells (value > 0).',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 10',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(-1,0),(0,1),(0,-1)', ''),
      java: rs.java.replace('{-1,0},{0,1},{0,-1}', ''),
      cpp: rs.cpp.replace('{-1,0},{0,1},{0,-1}', ''),
      c: rs.c.replace('d<4', 'd<1'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: solve(g) }),
  }));
})();

// 8. maximum-number-of-jumps-to-reach-the-last-index
(() => {
  const rnd = makeRng(170308);
  const solve = (a, t) => {
    const n = a.length;
    const dp = Array(n).fill(-1);
    dp[0] = 0;
    for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) {
      if (dp[j] !== -1 && Math.abs(a[i] - a[j]) <= t) dp[i] = Math.max(dp[i], dp[j] + 1);
    }
    return String(dp[n - 1]);
  };
  const cases = [[[1, 3, 6, 4, 1, 2], 2], [[1, 3, 6, 4, 1, 2], 3], [[1, 3, 6, 4, 1, 2], 0]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(12) }, () => rnd(20)), 1 + rnd(10)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,t=d[0],d[1];a=d[2:2+n];dp=[-1]*n;dp[0]=0\nfor i in range(1,n):\n    for j in range(i):\n        if dp[j]!=-1 and abs(a[i]-a[j])<=t:dp[i]=max(dp[i],dp[j]+1)\nprint(dp[-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),t=sc.nextInt();int[]a=new int[n],dp=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.fill(dp,-1);dp[0]=0;for(int i=1;i<n;i++)for(int j=0;j<i;j++)if(dp[j]!=-1&&Math.abs(a[i]-a[j])<=t)dp[i]=Math.max(dp[i],dp[j]+1);System.out.println(dp[n-1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\n#include <algorithm>\nusing namespace std;\nint main(){int n,t;if(!(cin>>n>>t))return 0;vector<int>a(n),dp(n,-1);for(int i=0;i<n;i++)cin>>a[i];dp[0]=0;for(int i=1;i<n;i++)for(int j=0;j<i;j++)if(dp[j]!=-1&&abs(a[i]-a[j])<=t)dp[i]=max(dp[i],dp[j]+1);cout<<dp[n-1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[1005],dp[1005];\nint main(void){int n,t;if(scanf("%d%d",&n,&t)!=2)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);dp[i]=-1;}dp[0]=0;for(int i=1;i<n;i++)for(int j=0;j<i;j++)if(dp[j]!=-1&&abs(a[i]-a[j])<=t&&dp[j]+1>dp[i])dp[i]=dp[j]+1;printf("%d\\n",dp[n-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-number-of-jumps-to-reach-the-last-index', title: 'Maximum Number of Jumps to Reach the Last Index',
    description: 'Return the maximum number of jumps from index 0 to n-1 where |nums[j]-nums[i]| <= target, or -1.',
    inputFormat: 'Line 1: n target. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=t', '<t'),
      java: rs.java.replace('<=t', '<t'),
      cpp: rs.cpp.replace('<=t', '<t'),
      c: rs.c.replace('<=t', '<t'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length} ${t}\n${a.join(' ')}\n`, output: solve(a, t) }),
  }));
})();

// 9. maximum-number-of-moves-in-a-grid
(() => {
  const rnd = makeRng(170309);
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    let reachable = Array(m).fill(true), ans = 0;
    for (let j = 0; j < n - 1; j++) {
      const nxt = Array(m).fill(false);
      let any = false;
      for (let i = 0; i < m; i++) if (reachable[i]) {
        for (const ni of [i - 1, i, i + 1]) if (ni >= 0 && ni < m && g[ni][j + 1] > g[i][j]) { nxt[ni] = true; any = true; }
      }
      if (!any) break;
      reachable = nxt; ans = j + 1;
    }
    return String(ans);
  };
  const cases = [[[2, 4, 3, 5], [5, 4, 9, 3], [3, 4, 2, 11], [10, 9, 13, 15]], [[3, 2, 4], [2, 1, 9], [1, 1, 7]]];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(20))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nvis=[True]*m;ans=0\nfor j in range(n-1):\n    nxt=[False]*m\n    for i in range(m):\n        if vis[i]:\n            for ni in (i-1,i,i+1):\n                if 0<=ni<m and g[ni][j+1]>g[i][j]:nxt[ni]=True\n    if not any(nxt):break\n    vis=nxt;ans=j+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();boolean[]vis=new boolean[m];Arrays.fill(vis,true);int ans=0;for(int j=0;j<n-1;j++){boolean[]nxt=new boolean[m];boolean any=false;for(int i=0;i<m;i++)if(vis[i])for(int d=-1;d<=1;d++){int ni=i+d;if(ni>=0&&ni<m&&g[ni][j+1]>g[i][j]){nxt[ni]=true;any=true;}}if(!any)break;vis=nxt;ans=j+1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];vector<int>vis(m,1);int ans=0;for(int j=0;j<n-1;j++){vector<int>nxt(m,0);int any=0;for(int i=0;i<m;i++)if(vis[i])for(int d=-1;d<=1;d++){int ni=i+d;if(ni>=0&&ni<m&&g[ni][j+1]>g[i][j]){nxt[ni]=1;any=1;}}if(!any)break;vis.swap(nxt);ans=j+1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[1005][1005],vis[1005],nxt[1005];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++){vis[i]=1;for(int j=0;j<n;j++)scanf("%d",&g[i][j]);}int ans=0;for(int j=0;j<n-1;j++){int any=0;for(int i=0;i<m;i++)nxt[i]=0;for(int i=0;i<m;i++)if(vis[i])for(int d=-1;d<=1;d++){int ni=i+d;if(ni>=0&&ni<m&&g[ni][j+1]>g[i][j]){nxt[ni]=1;any=1;}}if(!any)break;for(int i=0;i<m;i++)vis[i]=nxt[i];ans=j+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-number-of-moves-in-a-grid', title: 'Maximum Number of Moves in a Grid',
    description: 'Start from any cell in column 0 and move right to (r-1,c+1), (r,c+1), or (r+1,c+1) with strictly greater value; return max moves.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '2 <= m, n <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>g[i][j]', '>=g[i][j]'),
      java: rs.java.replace('>g[i][j]', '>=g[i][j]'),
      cpp: rs.cpp.replace('>g[i][j]', '>=g[i][j]'),
      c: rs.c.replace('>g[i][j]', '>=g[i][j]'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: solve(g) }),
  }));
})();

// 10. maximum-or
(() => {
  const rnd = makeRng(170310);
  const solve = (a, k) => {
    const n = a.length;
    const pre = Array(n + 1).fill(0n), suf = Array(n + 1).fill(0n);
    for (let i = 0; i < n; i++) pre[i + 1] = pre[i] | BigInt(a[i]);
    for (let i = n - 1; i >= 0; i--) suf[i] = suf[i + 1] | BigInt(a[i]);
    let best = 0n;
    const shift = BigInt(k);
    for (let i = 0; i < n; i++) {
      const v = pre[i] | (BigInt(a[i]) << shift) | suf[i + 1];
      if (v > best) best = v;
    }
    return String(best);
  };
  const cases = [[[12, 9], 1], [[8, 1, 2], 2]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(100)), 1 + rnd(10)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n]\npre=[0]*(n+1);suf=[0]*(n+1)\nfor i in range(n):pre[i+1]=pre[i]|a[i]\nfor i in range(n-1,-1,-1):suf[i]=suf[i+1]|a[i]\nprint(max(pre[i]|(a[i]<<k)|suf[i+1] for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();long[]a=new long[n],pre=new long[n+1],suf=new long[n+1];for(int i=0;i<n;i++){a[i]=sc.nextLong();pre[i+1]=pre[i]|a[i];}for(int i=n-1;i>=0;i--)suf[i]=suf[i+1]|a[i];long b=0;for(int i=0;i<n;i++)b=Math.max(b,pre[i]|(a[i]<<k)|suf[i+1]);System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;vector<long long>a(n),pre(n+1,0),suf(n+1,0);for(int i=0;i<n;i++){cin>>a[i];pre[i+1]=pre[i]|a[i];}for(int i=n-1;i>=0;i--)suf[i]=suf[i+1]|a[i];long long b=0;for(int i=0;i<n;i++)b=max(b,pre[i]|(a[i]<<k)|suf[i+1]);cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005],pre[100005],suf[100005];\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n;i++){scanf("%lld",a+i);pre[i+1]=pre[i]|a[i];}for(int i=n-1;i>=0;i--)suf[i]=suf[i+1]|a[i];long long b=0;for(int i=0;i<n;i++){long long v=pre[i]|(a[i]<<k)|suf[i+1];if(v>b)b=v;}printf("%lld\\n",b);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-or', title: 'Maximum OR',
    description: 'Multiply elements by 2 at most k times total to maximize the bitwise OR of the array.',
    inputFormat: 'Line 1: n k. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= k <= 15',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<<k', '<<(k-1)'),
      java: rs.java.replace('<<k', '<<(k-1)'),
      cpp: rs.cpp.replace('<<k', '<<(k-1)'),
      c: rs.c.replace('<<k', '<<(k-1)'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 11. maximum-product-of-the-length-of-two-palindromic-subsequences
(() => {
  const rnd = makeRng(170311);
  const solve = (s) => {
    const n = s.length;
    const pal = Array(1 << n).fill(0);
    for (let mask = 1; mask < (1 << n); mask++) {
      let sub = '';
      for (let i = 0; i < n; i++) if (mask & (1 << i)) sub += s[i];
      if (sub === [...sub].reverse().join('')) pal[mask] = sub.length;
    }
    let best = 0;
    const full = (1 << n) - 1;
    for (let m1 = 1; m1 < (1 << n); m1++) if (pal[m1]) {
      const rem = full ^ m1;
      for (let m2 = rem; m2; m2 = (m2 - 1) & rem) if (pal[m2]) best = Math.max(best, pal[m1] * pal[m2]);
    }
    return String(best);
  };
  const cases = ['leetcodecom', 'bb', 'accbcaxxcxx'];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(9);
    let s = '';
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(4));
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip();n=len(s);pal=[0]*(1<<n)\nfor m in range(1,1<<n):\n    t="".join(s[i] for i in range(n) if m&(1<<i))\n    if t==t[::-1]:pal[m]=len(t)\nb=0;full=(1<<n)-1\nfor m1 in range(1,1<<n):\n    if not pal[m1]:continue\n    rem=full^m1;m2=rem\n    while m2:\n        if pal[m2]:b=max(b,pal[m1]*pal[m2])\n        m2=(m2-1)&rem\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length();int[]pal=new int[1<<n];for(int m=1;m<(1<<n);m++){StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++)if((m&(1<<i))!=0)sb.append(s.charAt(i));String t=sb.toString();if(t.equals(sb.reverse().toString()))pal[m]=t.length();}int b=0,full=(1<<n)-1;for(int m1=1;m1<(1<<n);m1++)if(pal[m1]>0){int rem=full^m1;for(int m2=rem;m2>0;m2=(m2-1)&rem)if(pal[m2]>0)b=Math.max(b,pal[m1]*pal[m2]);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int n=s.size();vector<int>pal(1<<n,0);for(int m=1;m<(1<<n);m++){string t;for(int i=0;i<n;i++)if(m&(1<<i))t.push_back(s[i]);string r=t;reverse(r.begin(),r.end());if(t==r)pal[m]=t.size();}int b=0,full=(1<<n)-1;for(int m1=1;m1<(1<<n);m1++)if(pal[m1]){int rem=full^m1;for(int m2=rem;m2;m2=(m2-1)&rem)if(pal[m2])b=max(b,pal[m1]*pal[m2]);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint pal[1<<12];\nint main(void){char s[15],t[15];if(scanf("%14s",s)!=1)return 0;int n=strlen(s);for(int m=1;m<(1<<n);m++){int k=0;for(int i=0;i<n;i++)if(m&(1<<i))t[k++]=s[i];int ok=1;for(int i=0;i<k/2;i++)if(t[i]!=t[k-1-i])ok=0;if(ok)pal[m]=k;}int b=0,full=(1<<n)-1;for(int m1=1;m1<(1<<n);m1++)if(pal[m1]){int rem=full^m1;for(int m2=rem;m2;m2=(m2-1)&rem)if(pal[m2]&&pal[m1]*pal[m2]>b)b=pal[m1]*pal[m2];}printf("%d\\n",b);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-product-of-the-length-of-two-palindromic-subsequences', title: 'Maximum Product of the Length of Two Palindromic Subsequences',
    description: 'Choose two disjoint palindromic subsequences of s to maximize the product of their lengths.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '2 <= s.length <= 12',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('pal[m1]*pal[m2]', 'pal[m1]+pal[m2]'),
      java: rs.java.replace('pal[m1]*pal[m2]', 'pal[m1]+pal[m2]'),
      cpp: rs.cpp.replace('pal[m1]*pal[m2]', 'pal[m1]+pal[m2]'),
      c: rs.c.replaceAll('pal[m1]*pal[m2]', 'pal[m1]+pal[m2]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

// 12. maximum-profit-from-trading-stocks
(() => {
  const rnd = makeRng(170312);
  const solve = (pres, fut, bud) => {
    const dp = Array(bud + 1).fill(0);
    for (let i = 0; i < pres.length; i++) {
      const c = pres[i], p = fut[i] - pres[i];
      if (p <= 0) continue;
      for (let b = bud; b >= c; b--) dp[b] = Math.max(dp[b], dp[b - c] + p);
    }
    return String(dp[bud]);
  };
  const cases = [[[5, 4, 6, 2, 3], [8, 5, 4, 3, 5], 10], [[2, 2, 5], [3, 4, 10], 6], [[3, 3, 12], [0, 3, 15], 10]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(15)), Array.from({ length: n }, () => 1 + rnd(20)), 5 + rnd(25)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,B=d[0],d[1];pr=d[2:2+n];fu=d[2+n:2+2*n]\ndp=[0]*(B+1)\nfor c,f in zip(pr,fu):\n    if f>c:\n        for b in range(B,c-1,-1):dp[b]=max(dp[b],dp[b-c]+f-c)\nprint(dp[B])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),B=sc.nextInt();int[]pr=new int[n],fu=new int[n];for(int i=0;i<n;i++)pr[i]=sc.nextInt();for(int i=0;i<n;i++)fu[i]=sc.nextInt();int[]dp=new int[B+1];for(int i=0;i<n;i++)if(fu[i]>pr[i])for(int b=B;b>=pr[i];b--)dp[b]=Math.max(dp[b],dp[b-pr[i]]+fu[i]-pr[i]);System.out.println(dp[B]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,B;if(!(cin>>n>>B))return 0;vector<int>pr(n),fu(n),dp(B+1,0);for(int i=0;i<n;i++)cin>>pr[i];for(int i=0;i<n;i++)cin>>fu[i];for(int i=0;i<n;i++)if(fu[i]>pr[i])for(int b=B;b>=pr[i];b--)dp[b]=max(dp[b],dp[b-pr[i]]+fu[i]-pr[i]);cout<<dp[B]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint pr[1005],fu[1005],dp[1005];\nint main(void){int n,B;if(scanf("%d%d",&n,&B)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",pr+i);for(int i=0;i<n;i++)scanf("%d",fu+i);for(int i=0;i<n;i++)if(fu[i]>pr[i])for(int b=B;b>=pr[i];b--)if(dp[b-pr[i]]+fu[i]-pr[i]>dp[b])dp[b]=dp[b-pr[i]]+fu[i]-pr[i];printf("%d\\n",dp[B]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-profit-from-trading-stocks', title: 'Maximum Profit from Trading Stocks',
    description: 'Buy at most one share of each stock within budget to maximize total profit (future[i] - present[i]).',
    inputFormat: 'Line 1: n budget. Line 2: present. Line 3: future.', outputFormat: 'Single integer.', constraints: '1 <= n, budget <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.knapsack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('f-c', 'f'),
      java: rs.java.replace('fu[i]-pr[i]', 'fu[i]'),
      cpp: rs.cpp.replace('fu[i]-pr[i]', 'fu[i]'),
      c: rs.c.replaceAll('fu[i]-pr[i]', 'fu[i]'),
    },
    pairs: cases, makeCase: ([p, f, b]) => ({ input: `${p.length} ${b}\n${p.join(' ')}\n${f.join(' ')}\n`, output: solve(p, f, b) }),
  }));
})();

// 13. maximum-repeating-substring
(() => {
  const rnd = makeRng(170313);
  const solve = (seq, w) => {
    let k = 0;
    while (seq.includes(w.repeat(k + 1))) k++;
    return String(k);
  };
  const cases = [['ababc', 'ab'], ['ababc', 'ba'], ['ababc', 'ac']];
  for (let i = 0; i < 17; i++) {
    const wl = 1 + rnd(3), sl = 3 + rnd(15);
    let w = '', s = '';
    for (let j = 0; j < wl; j++) w += String.fromCharCode(97 + rnd(3));
    for (let j = 0; j < sl; j++) s += String.fromCharCode(97 + rnd(3));
    cases.push([s, w]);
  }
  const rs = {
    python: `s=input().strip();w=input().strip();k=0\nwhile w*(k+1) in s:k+=1\nprint(k)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),w=sc.next(),cur=w;int k=0;while(s.contains(cur)){k++;cur+=w;}System.out.println(k);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,w;if(!(cin>>s>>w))return 0;string cur=w;int k=0;while(s.find(cur)!=string::npos){k++;cur+=w;}cout<<k<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[105],w[105],cur[205]={0};if(scanf("%104s%104s",s,w)!=2)return 0;int k=0,wl=strlen(w),sl=strlen(s);while((k+1)*wl<=sl){strcat(cur,w);if(!strstr(s,cur))break;k++;}printf("%d\\n",k);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-repeating-substring', title: 'Maximum Repeating Substring',
    description: 'Return the maximum k such that word repeated k times is a substring of sequence.',
    inputFormat: 'Line 1: sequence. Line 2: word.', outputFormat: 'Single integer.', constraints: '1 <= sequence.length, word.length <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('w*(k+1) in s', 'w in s and k==0'),
      java: rs.java.replace('cur+=w', 'break'),
      cpp: rs.cpp.replace('cur+=w', 'break'),
      c: rs.c.replace('strcat(cur,w)', 'strcpy(cur,w)'),
    },
    pairs: cases, makeCase: ([s, w]) => ({ input: `${s}\n${w}\n`, output: solve(s, w) }),
  }));
})();

// 14. maximum-strength-of-a-group
(() => {
  const rnd = makeRng(170314);
  const solve = (a) => {
    let best = -1e18;
    const n = a.length;
    for (let m = 1; m < (1 << n); m++) {
      let p = 1n;
      for (let i = 0; i < n; i++) if (m & (1 << i)) p *= BigInt(a[i]);
      if (best === -1e18 || p > best) best = p;
    }
    return String(best);
  };
  const cases = [[3, -1, -5, 2, 5, -9], [-4, -5, -4], [0, -1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => rnd(13) - 6));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nif len(a)==1:print(a[0])\nelse:\n    negs=sorted(x for x in a if x<0);pos=[x for x in a if x>0]\n    if len(negs)%2==1:negs.pop()\n    if not pos and not negs:print(0)\n    else:\n        p=1\n        for x in pos+negs:p*=x\n        print(p)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();if(n==1){System.out.println(a[0]);return;}List<Integer>neg=new ArrayList<>(),pos=new ArrayList<>();for(int x:a){if(x<0)neg.add(x);else if(x>0)pos.add(x);}Collections.sort(neg);if(neg.size()%2==1)neg.remove(neg.size()-1);if(pos.isEmpty()&&neg.isEmpty())System.out.println(0);else{long p=1;for(int x:pos)p*=x;for(int x:neg)p*=x;System.out.println(p);}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];if(n==1){cout<<a[0]<<"\\n";return 0;}vector<int>neg,pos;for(int x:a){if(x<0)neg.push_back(x);else if(x>0)pos.push_back(x);}sort(neg.begin(),neg.end());if(neg.size()%2)neg.pop_back();if(pos.empty()&&neg.empty())cout<<0<<"\\n";else{long long p=1;for(int x:pos)p*=x;for(int x:neg)p*=x;cout<<p<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[15],neg[15],pos[15];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);if(n==1){printf("%d\\n",a[0]);return 0;}int nn=0,np=0;for(int i=0;i<n;i++){if(a[i]<0)neg[nn++]=a[i];else if(a[i]>0)pos[np++]=a[i];}qsort(neg,nn,sizeof(int),cmp);if(nn%2)nn--;if(!np&&!nn)puts("0");else{long long p=1;for(int i=0;i<np;i++)p*=pos[i];for(int i=0;i<nn;i++)p*=neg[i];printf("%lld\\n",p);}return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-strength-of-a-group', title: 'Maximum Strength of a Group',
    description: 'Return the maximum product of a non-empty subset of nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 13',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('negs.pop()', 'pass'),
      java: rs.java.replace('neg.remove(neg.size()-1);', ''),
      cpp: rs.cpp.replace('neg.pop_back();', ''),
      c: rs.c.replace('nn--;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 15. maximum-strong-pair-xor-i
(() => {
  const rnd = makeRng(170315);
  const solve = (a) => {
    let best = 0;
    for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j++) {
      if (Math.abs(a[i] - a[j]) <= Math.min(a[i], a[j])) best = Math.max(best, a[i] ^ a[j]);
    }
    return String(best);
  };
  const cases = [[1, 2, 3, 4, 5], [10, 100], [5, 6, 25, 30]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];b=0\nfor x in a:\n    for y in a:\n        if abs(x-y)<=min(x,y):b=max(b,x^y)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int b=0;for(int x:a)for(int y:a)if(Math.abs(x-y)<=Math.min(x,y))b=Math.max(b,x^y);System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int b=0;for(int x:a)for(int y:a)if(abs(x-y)<=min(x,y))b=max(b,x^y);cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[55];\nint main(void){int n,b=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<n;i++)for(int j=0;j<n;j++){int mn=a[i]<a[j]?a[i]:a[j];if(abs(a[i]-a[j])<=mn&&(a[i]^a[j])>b)b=a[i]^a[j];}printf("%d\\n",b);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-strong-pair-xor-i', title: 'Maximum Strong Pair XOR I',
    description: 'Return the maximum XOR among all strong pairs (|x - y| <= min(x, y)) in nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 50',
    primaryTopicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.trie', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(x,y)', 'max(x,y)'),
      java: rs.java.replace('Math.min(x,y)', 'Math.max(x,y)'),
      cpp: rs.cpp.replace('min(x,y)', 'max(x,y)'),
      c: rs.c.replace('a[i]<a[j]?a[i]:a[j]', 'a[i]>a[j]?a[i]:a[j]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 16. maximum-subarray
(() => {
  const rnd = makeRng(170316);
  const solve = (a) => {
    let cur = a[0], best = a[0];
    for (let i = 1; i < a.length; i++) { cur = Math.max(a[i], cur + a[i]); best = Math.max(best, cur); }
    return String(best);
  };
  const cases = [[-2, 1, -3, 4, -1, 2, 1, -5, 4], [1], [5, 4, -1, 7, 8], [-3, -2, -5]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];c=b=a[0]\nfor x in a[1:]:c=max(x,c+x);b=max(b,c)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),c=sc.nextInt(),b=c;for(int i=1;i<n;i++){int x=sc.nextInt();c=Math.max(x,c+x);b=Math.max(b,c);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c,b;if(!(cin>>n>>c))return 0;b=c;for(int i=1;i<n;i++){int x;cin>>x;c=max(x,c+x);b=max(b,c);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c,b;if(scanf("%d%d",&n,&c)!=2)return 0;b=c;for(int i=1;i<n;i++){int x;scanf("%d",&x);c=c+x>x?c+x:x;if(c>b)b=c;}printf("%d\\n",b);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-subarray', title: 'Maximum Subarray',
    description: 'Return the largest sum of a contiguous non-empty subarray.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(x,c+x)', 'c+x'),
      java: rs.java.replace('Math.max(x,c+x)', 'c+x'),
      cpp: rs.cpp.replace('max(x,c+x)', 'c+x'),
      c: rs.c.replace('c+x>x?c+x:x', 'c+x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 17. maximum-subarray-sum-after-one-operation
(() => {
  const rnd = makeRng(170317);
  const solve = (a) => {
    let f0 = 0, f1 = 0, ans = -1e18;
    for (const x of a) {
      const nf1 = Math.max(f1 + x, f0 + x * x, x * x);
      const nf0 = Math.max(f0 + x, x);
      f0 = nf0; f1 = nf1;
      ans = Math.max(ans, f1);
    }
    return String(ans);
  };
  const cases = [[2, -1, -4, -3], [1, -1, 1, 1, -1, -1, 1]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];f0=f1=0;ans=-10**18\nfor x in a:\n    f0,f1=max(f0+x,x),max(f1+x,f0+x*x,x*x)\n    ans=max(ans,f1)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long f0=0,f1=0,ans=Long.MIN_VALUE;for(int i=0;i<n;i++){long x=sc.nextLong(),nf1=Math.max(f1+x,Math.max(f0+x*x,x*x)),nf0=Math.max(f0+x,x);f0=nf0;f1=nf1;ans=Math.max(ans,f1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;long long f0=0,f1=0,ans=-4e18;for(int i=0;i<n;i++){long long x;cin>>x;long long nf1=max({f1+x,f0+x*x,x*x}),nf0=max(f0+x,x);f0=nf0;f1=nf1;ans=max(ans,f1);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long f0=0,f1=0,ans=-4000000000000000000LL;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);long long nf1=f1+x;if(f0+x*x>nf1)nf1=f0+x*x;if(x*x>nf1)nf1=x*x;long long nf0=f0+x>x?f0+x:x;f0=nf0;f1=nf1;if(f1>ans)ans=f1;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-subarray-sum-after-one-operation', title: 'Maximum Subarray Sum After One Operation',
    description: 'Replace exactly one element nums[i] with nums[i]^2 and return the maximum subarray sum.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replaceAll('x*x', 'x'),
      java: rs.java.replaceAll('x*x', 'x'),
      cpp: rs.cpp.replaceAll('x*x', 'x'),
      c: rs.c.replaceAll('x*x', 'x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 18. maximum-subarray-sum-with-one-deletion
(() => {
  const rnd = makeRng(170318);
  const solve = (a) => {
    let noDel = a[0], oneDel = 0, ans = a[0];
    for (let i = 1; i < a.length; i++) {
      oneDel = Math.max(noDel, oneDel + a[i]);
      noDel = Math.max(a[i], noDel + a[i]);
      ans = Math.max(ans, noDel, oneDel);
    }
    return String(ans);
  };
  const cases = [[1, -2, 0, 3], [1, -2, -2, 3], [-1, -1, -1, -1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];nd=a[0];od=0;ans=a[0]\nfor x in a[1:]:\n    od=max(nd,od+x);nd=max(x,nd+x);ans=max(ans,nd,od)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long nd=sc.nextLong(),od=0,ans=nd;for(int i=1;i<n;i++){long x=sc.nextLong();od=Math.max(nd,od+x);nd=Math.max(x,nd+x);ans=Math.max(ans,Math.max(nd,od));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;long long nd,od=0,ans;if(!(cin>>n>>nd))return 0;ans=nd;for(int i=1;i<n;i++){long long x;cin>>x;od=max(nd,od+x);nd=max(x,nd+x);ans=max({ans,nd,od});}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;long long nd,od=0,ans;if(scanf("%d%lld",&n,&nd)!=2)return 0;ans=nd;for(int i=1;i<n;i++){long long x;scanf("%lld",&x);od=nd>od+x?nd:od+x;nd=x>nd+x?x:nd+x;if(nd>ans)ans=nd;if(od>ans)ans=od;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-subarray-sum-with-one-deletion', title: 'Maximum Subarray Sum with One Deletion',
    description: 'Return the maximum sum of a non-empty subarray after deleting at most one element from it.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(ans,nd,od)', 'max(ans,nd)'),
      java: rs.java.replace('Math.max(nd,od)', 'nd'),
      cpp: rs.cpp.replace('max({ans,nd,od})', 'max(ans,nd)'),
      c: rs.c.replace('if(od>ans)ans=od;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 19. maximum-sum-circular-subarray
(() => {
  const rnd = makeRng(170319);
  const solve = (a) => {
    let tot = 0, curMax = 0, maxS = -1e18, curMin = 0, minS = 1e18;
    for (const x of a) {
      tot += x;
      curMax = Math.max(x, curMax + x); maxS = Math.max(maxS, curMax);
      curMin = Math.min(x, curMin + x); minS = Math.min(minS, curMin);
    }
    return String(maxS > 0 ? Math.max(maxS, tot - minS) : maxS);
  };
  const cases = [[1, -2, 3, -2], [5, -3, 5], [-3, -2, -3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\ntot=cm=cn=0;mx=-10**18;mn=10**18\nfor x in a:tot+=x;cm=max(x,cm+x);mx=max(mx,cm);cn=min(x,cn+x);mn=min(mn,cn)\nprint(max(mx,tot-mn) if mx>0 else mx)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long tot=0,cm=0,cn=0,mx=Long.MIN_VALUE,mn=Long.MAX_VALUE;for(int i=0;i<n;i++){long x=sc.nextLong();tot+=x;cm=Math.max(x,cm+x);mx=Math.max(mx,cm);cn=Math.min(x,cn+x);mn=Math.min(mn,cn);}System.out.println(mx>0?Math.max(mx,tot-mn):mx);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;long long tot=0,cm=0,cn=0,mx=-4e18,mn=4e18;for(int i=0;i<n;i++){long long x;cin>>x;tot+=x;cm=max(x,cm+x);mx=max(mx,cm);cn=min(x,cn+x);mn=min(mn,cn);}cout<<(mx>0?max(mx,tot-mn):mx)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long tot=0,cm=0,cn=0,mx=-4000000000000000000LL,mn=4000000000000000000LL;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);tot+=x;cm=cm+x>x?cm+x:x;if(cm>mx)mx=cm;cn=cn+x<x?cn+x:x;if(cn<mn)mn=cn;}printf("%lld\\n",mx>0&&(tot-mn>mx)?tot-mn:mx);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-sum-circular-subarray', title: 'Maximum Sum Circular Subarray',
    description: 'Return the maximum possible sum of a non-empty subarray of a circular integer array.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 3 * 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(mx,tot-mn) if mx>0 else mx', 'mx'),
      java: rs.java.replace('mx>0?Math.max(mx,tot-mn):mx', 'mx'),
      cpp: rs.cpp.replace('mx>0?max(mx,tot-mn):mx', 'mx'),
      c: rs.c.replace('mx>0&&(tot-mn>mx)?tot-mn:mx', 'mx'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 20. maximum-sum-of-two-non-overlapping-subarrays
(() => {
  const rnd = makeRng(170320);
  const solve = (a, L, M) => {
    const n = a.length;
    const p = Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) p[i + 1] = p[i] + a[i];
    const go = (x, y) => {
      let maxX = 0, ans = 0;
      for (let i = x + y; i <= n; i++) {
        maxX = Math.max(maxX, p[i - y] - p[i - y - x]);
        ans = Math.max(ans, maxX + p[i] - p[i - y]);
      }
      return ans;
    };
    return String(Math.max(go(L, M), go(M, L)));
  };
  const cases = [[[0, 6, 5, 2, 2, 5, 1, 9, 4], 1, 2], [[3, 8, 1, 3, 2, 1, 8, 9, 0], 3, 2], [[2, 1, 5, 6, 0, 9, 5, 0, 3, 8], 4, 3]];
  for (let i = 0; i < 17; i++) {
    const L = 1 + rnd(4), M = 1 + rnd(4), n = L + M + rnd(6);
    cases.push([Array.from({ length: n }, () => rnd(20)), L, M]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,L,M=d[0],d[1],d[2];a=d[3:3+n]\np=[0]*(n+1)\nfor i in range(n):p[i+1]=p[i]+a[i]\ndef go(x,y):\n    mx=ans=0\n    for i in range(x+y,n+1):mx=max(mx,p[i-y]-p[i-y-x]);ans=max(ans,mx+p[i]-p[i-y])\n    return ans\nprint(max(go(L,M),go(M,L)))\n`,
    java: `import java.util.*;\npublic class Solution{static int go(int[]p,int x,int y){int mx=0,ans=0;for(int i=x+y;i<p.length;i++){mx=Math.max(mx,p[i-y]-p[i-y-x]);ans=Math.max(ans,mx+p[i]-p[i-y]);}return ans;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),L=sc.nextInt(),M=sc.nextInt();int[]p=new int[n+1];for(int i=0;i<n;i++)p[i+1]=p[i]+sc.nextInt();System.out.println(Math.max(go(p,L,M),go(p,M,L)));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint go(const vector<int>&p,int x,int y){int mx=0,ans=0;for(int i=x+y;i<(int)p.size();i++){mx=max(mx,p[i-y]-p[i-y-x]);ans=max(ans,mx+p[i]-p[i-y]);}return ans;}\nint main(){int n,L,M;if(!(cin>>n>>L>>M))return 0;vector<int>p(n+1,0);for(int i=0;i<n;i++){int v;cin>>v;p[i+1]=p[i]+v;}cout<<max(go(p,L,M),go(p,M,L))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint p[1005];\nint go(int n,int x,int y){int mx=0,ans=0;for(int i=x+y;i<=n;i++){int vx=p[i-y]-p[i-y-x];if(vx>mx)mx=vx;if(mx+p[i]-p[i-y]>ans)ans=mx+p[i]-p[i-y];}return ans;}\nint main(void){int n,L,M;if(scanf("%d%d%d",&n,&L,&M)!=3)return 0;for(int i=0;i<n;i++){int v;scanf("%d",&v);p[i+1]=p[i]+v;}int a=go(n,L,M),b=go(n,M,L);printf("%d\\n",a>b?a:b);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-sum-of-two-non-overlapping-subarrays', title: 'Maximum Sum of Two Non-Overlapping Subarrays',
    description: 'Return the maximum sum of elements in two non-overlapping subarrays with lengths firstLen and secondLen.',
    inputFormat: 'Line 1: n firstLen secondLen. Line 2: nums.', outputFormat: 'Single integer.', constraints: 'firstLen + secondLen <= n <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(go(L,M),go(M,L))', 'go(L,M)'),
      java: rs.java.replace('Math.max(go(p,L,M),go(p,M,L))', 'go(p,L,M)'),
      cpp: rs.cpp.replace('max(go(p,L,M),go(p,M,L))', 'go(p,L,M)'),
      c: rs.c.replace('a>b?a:b', 'a'),
    },
    pairs: cases, makeCase: ([a, L, M]) => ({ input: `${a.length} ${L} ${M}\n${a.join(' ')}\n`, output: solve(a, L, M) }),
  }));
})();

// 21. maximum-xor-after-operations
(() => {
  const rnd = makeRng(170321);
  const solve = (a) => {
    let ans = 0;
    for (const x of a) ans |= x;
    return String(ans);
  };
  const cases = [[3, 2, 4, 6], [1, 2, 3, 9, 2], [0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nans=0\nfor x in d[1:1+d[0]]:ans|=x\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),ans=0;for(int i=0;i<n;i++)ans|=sc.nextInt();System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,ans=0,x;if(!(cin>>n))return 0;for(int i=0;i<n;i++){cin>>x;ans|=x;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,ans=0,x;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&x);ans|=x;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-xor-after-operations', title: 'Maximum XOR After Operations',
    description: 'Replace nums[i] with nums[i] AND (nums[i] XOR x) any number of times; return the maximum possible XOR of all elements.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('|=', '^='),
      java: rs.java.replace('|=', '^='),
      cpp: rs.cpp.replace('|=', '^='),
      c: rs.c.replace('|=', '^='),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 22. maximum-xor-for-each-query
(() => {
  const rnd = makeRng(170322);
  const solve = (a, maxBit) => {
    const mask = (1 << maxBit) - 1;
    let x = 0;
    for (const v of a) x ^= v;
    const res = [];
    for (let i = a.length - 1; i >= 0; i--) { res.push(x ^ mask); x ^= a[i]; }
    return res.join(' ');
  };
  const cases = [[[0, 1, 1, 3], 2], [[2, 3, 4, 7], 3], [[0, 1, 2, 2, 5, 7], 3]];
  for (let i = 0; i < 17; i++) {
    const mb = 2 + rnd(5);
    const arr = Array.from({ length: 1 + rnd(10) }, () => rnd(1 << mb)).sort((x, y) => x - y);
    cases.push([arr, mb]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,mb=d[0],d[1];a=d[2:2+n];mask=(1<<mb)-1;x=0\nfor v in a:x^=v\nres=[]\nfor v in reversed(a):res.append(x^mask);x^=v\nprint(" ".join(map(str,res)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mb=sc.nextInt(),mask=(1<<mb)-1,x=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();x^=a[i];}StringBuilder sb=new StringBuilder();for(int i=n-1;i>=0;i--){if(i<n-1)sb.append(' ');sb.append(x^mask);x^=a[i];}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,mb;if(!(cin>>n>>mb))return 0;int mask=(1<<mb)-1,x=0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];x^=a[i];}for(int i=n-1;i>=0;i--){cout<<(i<n-1?" ":"")<<(x^mask);x^=a[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,mb;if(scanf("%d%d",&n,&mb)!=2)return 0;int mask=(1<<mb)-1,x=0;for(int i=0;i<n;i++){scanf("%d",a+i);x^=a[i];}for(int i=n-1;i>=0;i--){printf("%s%d",i<n-1?" ":"",x^mask);x^=a[i];}putchar('\\n');return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'maximum-xor-for-each-query', title: 'Maximum XOR for Each Query',
    description: 'For each query removing the last element, find k < 2^maximumBit maximizing (remaining XOR) XOR k.',
    inputFormat: 'Line 1: n maximumBit. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x^mask', 'x'),
      java: rs.java.replace('x^mask', 'x'),
      cpp: rs.cpp.replace('x^mask', 'x'),
      c: rs.c.replace('x^mask', 'x'),
    },
    pairs: cases, makeCase: ([a, mb]) => ({ input: `${a.length} ${mb}\n${a.join(' ')}\n`, output: `${solve(a, mb)}\n` }),
  }));
})();

// 23. minimum-bit-flips-to-convert-number
(() => {
  const rnd = makeRng(170323);
  const solve = (a, b) => {
    let x = a ^ b, c = 0;
    while (x) { c += x & 1; x >>>= 1; }
    return String(c);
  };
  const cases = [[10, 7], [3, 4], [0, 0]];
  for (let i = 0; i < 17; i++) cases.push([rnd(1000000), rnd(1000000)]);
  const rs = {
    python: `a,b=map(int,input().split())\nprint((a^b).bit_count())\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(Integer.bitCount(sc.nextInt()^sc.nextInt()));}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int a,b;if(!(cin>>a>>b))return 0;cout<<__builtin_popcount(a^b)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a,b;if(scanf("%d%d",&a,&b)!=2)return 0;printf("%d\\n",__builtin_popcount(a^b));return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'minimum-bit-flips-to-convert-number', title: 'Minimum Bit Flips to Convert Number',
    description: 'Return the minimum number of bit flips to convert start to goal.',
    inputFormat: 'Single line: start goal.', outputFormat: 'Single integer.', constraints: '0 <= start, goal <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('^', '&'),
      java: rs.java.replace('^', '&'),
      cpp: rs.cpp.replace('^', '&'),
      c: rs.c.replace('^', '&'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a} ${b}\n`, output: solve(a, b) }),
  }));
})();

// 24. minimize-maximum-of-array
(() => {
  const rnd = makeRng(170324);
  const solve = (a) => {
    let sum = 0n, best = 0n;
    for (let i = 0; i < a.length; i++) {
      sum += BigInt(a[i]);
      const cur = (sum + BigInt(i)) / BigInt(i + 1);
      if (cur > best) best = cur;
    }
    return String(best);
  };
  const cases = [[3, 7, 1, 6], [10, 1], [13, 13, 20, 0, 8, 9, 9]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => rnd(40)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];s=b=0\nfor i,x in enumerate(a):s+=x;b=max(b,(s+i)//(i+1))\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long s=0,b=0;for(int i=0;i<n;i++){s+=sc.nextLong();b=Math.max(b,(s+i)/(i+1));}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;long long s=0,b=0;for(int i=0;i<n;i++){long long x;cin>>x;s+=x;b=max(b,(s+i)/(i+1));}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long s=0,b=0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);s+=x;long long c=(s+i)/(i+1);if(c>b)b=c;}printf("%lld\\n",b);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'minimize-maximum-of-array', title: 'Minimize Maximum of Array',
    description: 'Repeatedly decrement nums[i] and increment nums[i-1] to minimize the maximum value of nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(s+i)//(i+1)', 's//(i+1)'),
      java: rs.java.replace('(s+i)/(i+1)', 's/(i+1)'),
      cpp: rs.cpp.replace('(s+i)/(i+1)', 's/(i+1)'),
      c: rs.c.replace('(s+i)/(i+1)', 's/(i+1)'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 25. minimize-xor
(() => {
  const rnd = makeRng(170325);
  const solve = (n1, n2) => {
    let k = 0;
    for (let t = n2; t; t &= t - 1) k++;
    let x = 0;
    for (let b = 30; b >= 0 && k > 0; b--) if (n1 & (1 << b)) { x |= (1 << b); k--; }
    for (let b = 0; b <= 30 && k > 0; b++) if (!(x & (1 << b))) { x |= (1 << b); k--; }
    return String(x);
  };
  const cases = [[3, 5], [1, 12], [25, 72]];
  for (let i = 0; i < 17; i++) cases.push([1 + rnd(10000), 1 + rnd(10000)]);
  const rs = {
    python: `a,b=map(int,input().split())\nk=b.bit_count();x=0\nfor i in range(30,-1,-1):\n    if k and (a&(1<<i)):x|=1<<i;k-=1\nfor i in range(31):\n    if k and not(x&(1<<i)):x|=1<<i;k-=1\nprint(x)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int a=sc.nextInt(),b=sc.nextInt(),k=Integer.bitCount(b),x=0;for(int i=30;i>=0&&k>0;i--)if((a&(1<<i))!=0){x|=1<<i;k--;}for(int i=0;i<=30&&k>0;i++)if((x&(1<<i))==0){x|=1<<i;k--;}System.out.println(x);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int a,b;if(!(cin>>a>>b))return 0;int k=__builtin_popcount(b),x=0;for(int i=30;i>=0&&k>0;i--)if(a&(1<<i)){x|=1<<i;k--;}for(int i=0;i<=30&&k>0;i++)if(!(x&(1<<i))){x|=1<<i;k--;}cout<<x<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a,b;if(scanf("%d%d",&a,&b)!=2)return 0;int k=__builtin_popcount(b),x=0;for(int i=30;i>=0&&k>0;i--)if(a&(1<<i)){x|=1<<i;k--;}for(int i=0;i<=30&&k>0;i++)if(!(x&(1<<i))){x|=1<<i;k--;}printf("%d\\n",x);return 0;}\n`,
  };
  advancedLegacyRepairBatch17C.push(buildAdvSpec({
    slug: 'minimize-xor', title: 'Minimize XOR',
    description: 'Find x with the same number of set bits as num2 that minimizes x XOR num1.',
    inputFormat: 'Single line: num1 num2.', outputFormat: 'Single integer.', constraints: '1 <= num1, num2 <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(30,-1,-1)', 'range(31)'),
      java: rs.java.replace('i=30;i>=0', 'i=0;i<=30').replace('i--', 'i++'),
      cpp: rs.cpp.replace('i=30;i>=0', 'i=0;i<=30').replace('i--', 'i++'),
      c: rs.c.replace('i=30;i>=0', 'i=0;i<=30').replace('i--', 'i++'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a} ${b}\n`, output: solve(a, b) }),
  }));
})();

module.exports = { advancedLegacyRepairBatch17C };
