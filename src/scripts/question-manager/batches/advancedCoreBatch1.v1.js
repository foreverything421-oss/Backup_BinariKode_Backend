// Advanced Batch 1 (25 four-language DSA problems: 21 legacy repairs + 4 Advanced core requirements)
// Covers Dynamic Programming, Advanced Graphs, Advanced Trees & Tries, DSU, Bit Manipulation, Range Structures, Advanced Greedy, Mixed Patterns.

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

const buildAdvSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds, prerequisiteIds = [],
  difficultyScore = 7, estimatedTimeMinutes = 35,
  usage = ['core-learning'], pool = 'public_practice',
  sourceType = 'master_curated',
  referenceSolutions, pairs, makeCase, explanations,
  hints = ['Define your DP state / graph invariant before coding.', 'Check base cases and modulo/64-bit integer bounds.'],
}) => {
  const testCases = makeCases(pairs, makeCase);
  return {
    masterQuestionId: `mq_${slug}`,
    kind: 'programming',
    title, slug, description, inputFormat, outputFormat, constraints,
    difficulty: difficultyScore >= 8 ? 'Hard' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType,
    originReference: `batches/advancedCoreBatch1.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:advancedCoreBatch1.v1.js#${slug}`,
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
    referenceSolutions: { ...referenceSolutions, version: 1 },
    testCases,
    examples: testCases.slice(0, 2).map((tc, i) => ({
      input: tc.input, output: tc.expectedOutput, explanation: explanations?.[i] || `Example ${i + 1}`,
    })),
    hints,
    explanations: explanations || ['Example 1', 'Example 2'],
    timeLimitMs: 5000,
    memoryLimitKb: 262144,
  };
};

const advancedCoreBatch1 = [
  // 1. DP — Min Cost Climbing Stairs
  buildAdvSpec({
    slug: 'min-cost-climbing-stairs',
    title: 'Min Cost Climbing Stairs',
    difficultyScore: 6,
    description: 'Given cost[0..N-1] where cost[i] is the cost of step i, you may start at step 0 or step 1 and advance 1 or 2 steps at a time. Find the minimum cost to reach past the top (index N).',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: 'Minimum total cost.',
    constraints: ['2 <= N <= 10^5', '0 <= cost[i] <= 10^4'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['tabulation'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nc=d[1:1+d[0]]; a=b=0\nfor i in range(2,len(c)+1): a,b=b,min(b+c[i-1],a+c[i-2])\nprint(b)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] c=new long[n]; for(int i=0;i<n;i++) c[i]=sc.nextLong(); long a=0,b=0; for(int i=2;i<=n;i++){ long nxt=Math.min(b+c[i-1], a+c[i-2]); a=b; b=nxt; } System.out.println(b); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> c(n); for(int i=0;i<n;i++) cin>>c[i]; long long a=0,b=0; for(int i=2;i<=n;i++){ long long nxt=min(b+c[i-1], a+c[i-2]); a=b; b=nxt; } cout<<b<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *c=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&c[i]); long long a=0,b=0; for(int i=2;i<=n;i++){ long long u=b+c[i-1], v=a+c[i-2], nxt=u<v?u:v; a=b; b=nxt; } printf("%lld\\n",b); free(c); return 0; }\n',
    },
    pairs: [[10,15,20], [1,100,1,1,1,100,1,1,100,1], [0,0], [5,10], [10,5], [1,2,3,4], [0,1,2,0], [100,1,100,1], [2,2,2,2], [1,1000,1], [9,1,2,9], [3,4,5,6,7], [0,0,0,1], [10,20,30,40], [4,1,4,1,4]],
    makeCase: c => { let a = 0, b = 0; for (let i = 2; i <= c.length; i++) { const n = Math.min(b + c[i - 1], a + c[i - 2]); a = b; b = n; } return { input: `${c.length}\n${c.join(' ')}\n`, output: `${b}\n` }; },
    explanations: ['Start at index 1 (cost 15) and jump 2 steps to top.', 'Use 1-cost steps for total 6.'],
  }),

  // 2. DP — House Robber
  buildAdvSpec({
    slug: 'house-robber',
    title: 'House Robber (Maximum Non-Adjacent Sum)',
    difficultyScore: 6,
    description: 'Given non-negative house values nums[0..N-1], find the maximum sum you can collect without choosing two adjacent indices.',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: 'Maximum non-adjacent sum.',
    constraints: ['1 <= N <= 10^5', '0 <= nums[i] <= 10^5'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['tabulation'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=b=0\nfor x in d[1:1+d[0]]: a,b=b,max(b,a+x)\nprint(b)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long a=0,b=0; for(int i=0;i<n;i++){ long x=sc.nextLong(); long nxt=Math.max(b,a+x); a=b; b=nxt; } System.out.println(b); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long a=0,b=0,x; for(int i=0;i<n;i++){ cin>>x; long long nxt=max(b,a+x); a=b; b=nxt; } cout<<b<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long a=0,b=0,x; for(int i=0;i<n;i++){ scanf("%lld",&x); long long nxt=a+x>b?a+x:b; a=b; b=nxt; } printf("%lld\\n",b); } return 0; }\n',
    },
    pairs: [[1,2,3,1], [2,7,9,3,1], [5], [0,0,0], [2,1,1,2], [10,1,1,10], [5,5,10,100,10,5], [1,2], [2,1], [100,1,2,100,3], [4,1,2,9], [6,7,1,3,8,2,4], [0,10,0,10], [3,2,5,10,7], [8,9,9]],
    makeCase: c => { let a = 0, b = 0; for (const x of c) { const n = Math.max(b, a + x); a = b; b = n; } return { input: `${c.length}\n${c.join(' ')}\n`, output: `${b}\n` }; },
    explanations: ['Choose index 0 (1) and index 2 (3) -> 4.', 'Choose 2 + 9 + 1 = 12.'],
  }),

  // 3. DP — House Robber II (Circular Array)
  buildAdvSpec({
    slug: 'house-robber-ii',
    title: 'House Robber II (Circular Neighborhood)',
    difficultyScore: 7,
    description: 'Given N houses arranged in a circle (nums[0] and nums[N-1] are adjacent when N > 1), find the maximum sum without selecting two adjacent indices.',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: 'Maximum sum.',
    constraints: ['1 <= N <= 10^5', '0 <= nums[i] <= 10^5'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.state-machine', patternIds: ['state-transition'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\ndef lin(arr):\n    p=q=0\n    for x in arr: p,q=q,max(q,p+x)\n    return q\nprint(a[0] if len(a)==1 else max(lin(a[:-1]),lin(a[1:])))\n',
      java: 'import java.util.*; public class Solution { static long lin(long[] a,int l,int r){ long p=0,q=0; for(int i=l;i<=r;i++){ long n=Math.max(q,p+a[i]); p=q; q=n; } return q; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); System.out.println(n==1?a[0]:Math.max(lin(a,0,n-2),lin(a,1,n-1))); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nlong long lin(const vector<long long>& a,int l,int r){ long long p=0,q=0; for(int i=l;i<=r;i++){ long long n=max(q,p+a[i]); p=q; q=n; } return q; }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; cout<<(n==1?a[0]:max(lin(a,0,n-2),lin(a,1,n-1)))<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nlong long lin(long long*a,int l,int r){ long long p=0,q=0; for(int i=l;i<=r;i++){ long long n=p+a[i]>q?p+a[i]:q; p=q; q=n; } return q; }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long x=n==1?a[0]:lin(a,0,n-2), y=n==1?a[0]:lin(a,1,n-1); printf("%lld\\n",x>y?x:y); free(a); return 0; }\n',
    },
    pairs: [[2,3,2], [1,2,3,1], [1,2,3], [5], [0,0], [200,3,140,20,10], [1,3,1,3,100], [6,6,4,8,4,3,3,10], [10,1], [1,1,1,1], [2,7,9,3,1], [10,20,30,40], [5,1,5,1,5], [0,100,0], [9,8,7,6]],
    makeCase: a => { const lin = arr => { let p = 0, q = 0; for (const x of arr) { const n = Math.max(q, p + x); p = q; q = n; } return q; }; const ans = a.length === 1 ? a[0] : Math.max(lin(a.slice(0, -1)), lin(a.slice(1))); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['Houses 0 and 2 are adjacent -> pick 3.', 'Pick 1 + 3 = 4.'],
  }),

  // 4. DP — Coin Change II (Combinations Count)
  buildAdvSpec({
    slug: 'coin-change-ii',
    title: 'Coin Change II (Number of Combinations)',
    difficultyScore: 7,
    description: 'Given distinct coin denominations coins[0..N-1] and target integer amount, count the total number of combinations that make up amount modulo 10^9 + 7 (infinite supply per coin).',
    inputFormat: 'Line 1: N. Line 2: N coin values. Line 3: amount.',
    outputFormat: 'Combination count modulo 1000000007.',
    constraints: ['1 <= N <= 300', '1 <= coins[i] <= 5000', '0 <= amount <= 5000'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.knapsack', patternIds: ['knapsack'],
    referenceSolutions: {
      python: 'import sys\nMOD=10**9+7\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; coins=d[1:1+n]; amt=d[1+n]\ndp=[0]*(amt+1); dp[0]=1\nfor c in coins:\n    for x in range(c,amt+1): dp[x]=(dp[x]+dp[x-c])%MOD\nprint(dp[amt])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] c=new int[n]; for(int i=0;i<n;i++) c[i]=sc.nextInt(); int amt=sc.nextInt(); long[] dp=new long[amt+1]; dp[0]=1; long MOD=1000000007L; for(int coin:c) for(int x=coin;x<=amt;x++) dp[x]=(dp[x]+dp[x-coin])%MOD; System.out.println(dp[amt]); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n; cin>>n; vector<int> c(n); for(int i=0;i<n;i++) cin>>c[i]; int amt; cin>>amt; const long long MOD=1000000007LL; vector<long long> dp(amt+1,0); dp[0]=1; for(int coin:c) for(int x=coin;x<=amt;x++) dp[x]=(dp[x]+dp[x-coin])%MOD; cout<<dp[amt]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *c=malloc(sizeof(int)*n); for(int i=0;i<n;i++) scanf("%d",&c[i]); int amt; scanf("%d",&amt); long long *dp=calloc(amt+1,sizeof(long long)); dp[0]=1; const long long MOD=1000000007LL; for(int i=0;i<n;i++){ int coin=c[i]; for(int x=coin;x<=amt;x++) dp[x]=(dp[x]+dp[x-coin])%MOD; } printf("%lld\\n",dp[amt]); free(c); free(dp); return 0; }\n',
    },
    pairs: [[[1,2,5],5], [[2],3], [[10],10], [[1],0], [[1,2],4], [[1,2,3],4], [[2,4],7], [[3,5],15], [[1,5,10,25],25], [[2,5,10],20], [[1,3,5],10], [[7,8],1], [[1,2,5],100], [[4,5],13], [[1,2,4,8],16]],
    makeCase: ([c, amt]) => { const MOD = 1000000007; const dp = Array(amt + 1).fill(0); dp[0] = 1; for (const coin of c) for (let x = coin; x <= amt; x++) dp[x] = (dp[x] + dp[x - coin]) % MOD; return { input: `${c.length}\n${c.join(' ')}\n${amt}\n`, output: `${dp[amt]}\n` }; },
    explanations: ['4 ways: 5, 2+2+1, 2+1+1+1, 1*5.', 'Impossible with coin 2 only -> 0.'],
  }),

  // 5. DP — Unique Paths
  buildAdvSpec({
    slug: 'unique-paths',
    title: 'Unique Paths in M x N Grid',
    description: 'Given grid dimensions M rows and N columns, compute the number of distinct paths from top-left (0, 0) to bottom-right (M-1, N-1) moving only right or down (modulo 10^9 + 7).',
    inputFormat: 'Two integers M and N.',
    outputFormat: 'Number of unique paths modulo 1000000007.',
    constraints: ['1 <= M, N <= 500'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['tabulation'],
    referenceSolutions: {
      python: 'MOD=10**9+7\nm,n=map(int,input().split())\ndp=[1]*n\nfor _ in range(1,m):\n    for j in range(1,n): dp[j]=(dp[j]+dp[j-1])%MOD\nprint(dp[-1])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int m=sc.nextInt(), n=sc.nextInt(); long[] dp=new long[n]; Arrays.fill(dp,1); long MOD=1000000007L; for(int i=1;i<m;i++) for(int j=1;j<n;j++) dp[j]=(dp[j]+dp[j-1])%MOD; System.out.println(dp[n-1]); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int m,n; cin>>m>>n; const long long MOD=1000000007LL; vector<long long> dp(n,1); for(int i=1;i<m;i++) for(int j=1;j<n;j++) dp[j]=(dp[j]+dp[j-1])%MOD; cout<<dp[n-1]<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int m,n; if(scanf("%d %d",&m,&n)==2){ long long dp[505]; for(int j=0;j<n;j++) dp[j]=1; const long long MOD=1000000007LL; for(int i=1;i<m;i++) for(int j=1;j<n;j++) dp[j]=(dp[j]+dp[j-1])%MOD; printf("%lld\\n",dp[n-1]); } return 0; }\n',
    },
    pairs: [[3,7], [3,2], [1,1], [1,10], [10,1], [2,2], [4,4], [5,5], [7,3], [10,10], [15,15], [20,10], [50,50], [100,100], [12,8]],
    makeCase: ([m, n]) => { const MOD = 1000000007; const dp = Array(n).fill(1); for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) dp[j] = (dp[j] + dp[j - 1]) % MOD; return { input: `${m} ${n}\n`, output: `${dp[n - 1]}\n` }; },
    explanations: ['3x7 grid has C(8,2) = 28 paths.', '3x2 grid has 3 paths.'],
  }),

  // 6. DP — Minimum Path Sum
  buildAdvSpec({
    slug: 'minimum-path-sum',
    title: 'Minimum Path Sum in Grid',
    description: 'Given an M x N grid of non-negative integers, find a path from top-left to bottom-right moving only right or down that minimizes the sum of visited cells.',
    inputFormat: 'Line 1: M and N. Next M lines: N non-negative integers.',
    outputFormat: 'Minimum path sum.',
    constraints: ['1 <= M, N <= 200', '0 <= grid[i][j] <= 10^5'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['tabulation'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1]; dp=[0]*n\nfor i in range(m):\n    row=d[2+i*n:2+(i+1)*n]\n    for j in range(n):\n        if i==0 and j==0: dp[0]=row[0]\n        elif i==0: dp[j]=dp[j-1]+row[j]\n        elif j==0: dp[0]=dp[0]+row[0]\n        else: dp[j]=min(dp[j],dp[j-1])+row[j]\nprint(dp[-1])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int m=sc.nextInt(), n=sc.nextInt(); long[] dp=new long[n]; for(int i=0;i<m;i++) for(int j=0;j<n;j++){ long v=sc.nextLong(); if(i==0&&j==0) dp[0]=v; else if(i==0) dp[j]=dp[j-1]+v; else if(j==0) dp[0]+=v; else dp[j]=Math.min(dp[j],dp[j-1])+v; } System.out.println(dp[n-1]); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int m,n; cin>>m>>n; vector<long long> dp(n,0); for(int i=0;i<m;i++) for(int j=0;j<n;j++){ long long v; cin>>v; if(i==0&&j==0) dp[0]=v; else if(i==0) dp[j]=dp[j-1]+v; else if(j==0) dp[0]+=v; else dp[j]=min(dp[j],dp[j-1])+v; } cout<<dp[n-1]<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int m,n; if(scanf("%d %d",&m,&n)!=2) return 0; long long dp[205]; for(int i=0;i<m;i++) for(int j=0;j<n;j++){ long long v; scanf("%lld",&v); if(i==0&&j==0) dp[0]=v; else if(i==0) dp[j]=dp[j-1]+v; else if(j==0) dp[0]+=v; else dp[j]=(dp[j]<dp[j-1]?dp[j]:dp[j-1])+v; } printf("%lld\\n",dp[n-1]); return 0; }\n',
    },
    pairs: [
      [[1,3,1],[1,5,1],[4,2,1]],
      [[1,2,3],[4,5,6]],
      [[5]],
      [[0,0],[0,0]],
      [[1,2,3,4]],
      [[1],[2],[3],[4]],
      [[9,1,4,8]],
      [[1,3,5],[2,1,2],[4,3,1]],
      [[5,9,6],[11,5,2]],
      [[2,2,2],[2,1,2],[2,2,2]],
      [[10,1,1],[10,1,1],[1,1,1]],
      [[100,1],[1,1]],
      [[1,100],[1,1]],
      [[7,2,8],[3,9,1],[4,6,5]],
      [[0,10,0],[0,10,0],[0,0,0]],
    ],
    makeCase: g => { const m = g.length, n = g[0].length, dp = Array(n).fill(0); for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { if (i === 0 && j === 0) dp[0] = g[0][0]; else if (i === 0) dp[j] = dp[j - 1] + g[0][j]; else if (j === 0) dp[0] += g[i][0]; else dp[j] = Math.min(dp[j], dp[j - 1]) + g[i][j]; } return { input: `${m} ${n}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: `${dp[n - 1]}\n` }; },
    explanations: ['Path 1->3->1->1->1 sums to 7.', 'Path 1->2->3->6 sums to 12.'],
  }),

  // 7. DP — Partition Equal Subset Sum
  buildAdvSpec({
    slug: 'partition-equal-subset-sum',
    title: 'Partition Equal Subset Sum',
    description: 'Given N positive integers nums[0..N-1], print "true" if the array can be partitioned into two subsets with equal sum, otherwise print "false".',
    inputFormat: 'Line 1: N. Line 2: N positive integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 200', '1 <= nums[i] <= 200'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.subset-dp', patternIds: ['knapsack'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; s=sum(a)\nif s%2: print("false")\nelse:\n    t=s//2; dp=[False]*(t+1); dp[0]=True\n    for x in a:\n        for j in range(t,x-1,-1):\n            if dp[j-x]: dp[j]=True\n    print("true" if dp[t] else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; int s=0; for(int i=0;i<n;i++){ a[i]=sc.nextInt(); s+=a[i]; } if(s%2!=0){System.out.println("false"); return;} int t=s/2; boolean[] dp=new boolean[t+1]; dp[0]=true; for(int x:a) for(int j=t;j>=x;j--) if(dp[j-x]) dp[j]=true; System.out.println(dp[t]?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n; cin>>n; vector<int> a(n); int s=0; for(int i=0;i<n;i++){ cin>>a[i]; s+=a[i]; } if(s%2){cout<<"false\\n"; return 0;} int t=s/2; vector<char> dp(t+1,0); dp[0]=1; for(int x:a) for(int j=t;j>=x;j--) if(dp[j-x]) dp[j]=1; cout<<(dp[t]?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=malloc(sizeof(int)*n); int s=0; for(int i=0;i<n;i++){ scanf("%d",&a[i]); s+=a[i]; } if(s%2){puts("false"); free(a); return 0;} int t=s/2; char *dp=calloc(t+1,1); dp[0]=1; for(int i=0;i<n;i++) for(int j=t;j>=a[i];j--) if(dp[j-a[i]]) dp[j]=1; puts(dp[t]?"true":"false"); free(a); free(dp); return 0; }\n',
    },
    pairs: [[1,5,11,5], [1,2,3,5], [1], [2,2], [1,2,5], [3,3,3,4,5], [2,2,1,1], [100], [1,1], [10,20,30], [2,2,3,5], [4,4,4,4], [1,3,5,7], [2,4,6,8,10], [14,9,8,4,3,2]],
    makeCase: a => { const s = a.reduce((u, v) => u + v, 0); if (s % 2) return { input: `${a.length}\n${a.join(' ')}\n`, output: 'false\n' }; const t = s / 2; const dp = Array(t + 1).fill(false); dp[0] = true; for (const x of a) for (let j = t; j >= x; j--) if (dp[j - x]) dp[j] = true; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${dp[t] ? 'true' : 'false'}\n` }; },
    explanations: ['[1, 5, 5] and [11] both sum to 11.', 'Total sum 11 is odd -> false.'],
  }),

  // 8. DP — Target Sum Ways
  buildAdvSpec({
    slug: 'target-sum',
    title: 'Target Sum (+/- Sign Expressions)',
    description: 'Given N non-negative integers nums[0..N-1] and integer target, count how many assignments of + or - signs before each element evaluate to target.',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers. Line 3: target.',
    outputFormat: 'Total expression count.',
    constraints: ['1 <= N <= 25', '0 <= nums[i] <= 1000', 'sum(nums) <= 1000', '-1000 <= target <= 1000'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.knapsack', patternIds: ['knapsack'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; t=d[1+n]; s=sum(a)\nif abs(t)>s or (s+t)%2!=0: print(0)\nelse:\n    p=(s+t)//2; dp=[0]*(p+1); dp[0]=1\n    for x in a:\n        for j in range(p,x-1,-1): dp[j]+=dp[j-x]\n    print(dp[p])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; int s=0; for(int i=0;i<n;i++){ a[i]=sc.nextInt(); s+=a[i]; } int t=sc.nextInt(); if(Math.abs(t)>s||(s+t)%2!=0){System.out.println(0); return;} int p=(s+t)/2; long[] dp=new long[p+1]; dp[0]=1; for(int x:a) for(int j=p;j>=x;j--) dp[j]+=dp[j-x]; System.out.println(dp[p]); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){ int n; cin>>n; vector<int> a(n); int s=0; for(int i=0;i<n;i++){ cin>>a[i]; s+=a[i]; } int t; cin>>t; if(abs(t)>s||(s+t)%2!=0){cout<<"0\\n"; return 0;} int p=(s+t)/2; vector<long long> dp(p+1,0); dp[0]=1; for(int x:a) for(int j=p;j>=x;j--) dp[j]+=dp[j-x]; cout<<dp[p]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=malloc(sizeof(int)*n); int s=0; for(int i=0;i<n;i++){ scanf("%d",&a[i]); s+=a[i]; } int t; scanf("%d",&t); if(abs(t)>s||(s+t)%2!=0){puts("0"); free(a); return 0;} int p=(s+t)/2; long long *dp=calloc(p+1,sizeof(long long)); dp[0]=1; for(int i=0;i<n;i++) for(int j=p;j>=a[i];j--) dp[j]+=dp[j-a[i]]; printf("%lld\\n",dp[p]); free(a); free(dp); return 0; }\n',
    },
    pairs: [[[1,1,1,1,1],3], [[1],1], [[1],2], [[0,0,0,0,0,0,0,0,1],1], [[1,2,1],0], [[2,2,2],2], [[5,3,2],0], [[1,0],1], [[0,0,0],0], [[1,2,3,4],2], [[10,10],0], [[1,1,1],3], [[2,3,5],10], [[4,4,4,4],8], [[3,3,3],-3]],
    makeCase: ([a, t]) => { const s = a.reduce((u, v) => u + v, 0); if (Math.abs(t) > s || (s + t) % 2 !== 0) return { input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: '0\n' }; const p = (s + t) / 2; const dp = Array(p + 1).fill(0); dp[0] = 1; for (const x of a) for (let j = p; j >= x; j--) dp[j] += dp[j - x]; return { input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: `${dp[p]}\n` }; },
    explanations: ['5 ways to assign +/- to five 1s to equal 3.', 'Single 1 targeting 1 has 1 way.'],
  }),

  // 9. DP — Longest Increasing Subsequence Length
  buildAdvSpec({
    slug: 'longest-increasing-subsequence',
    title: 'Longest Strictly Increasing Subsequence',
    description: 'Given an integer array nums of length N, find the length of the longest strictly increasing subsequence in O(N log N) time.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Length of LIS.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.subsequence-dp', patternIds: ['binary-search'],
    referenceSolutions: {
      python: 'import sys, bisect\nd=list(map(int,sys.stdin.read().split()))\nt=[]\nfor x in d[1:1+d[0]]:\n    i=bisect.bisect_left(t,x)\n    if i==len(t): t.append(x)\n    else: t[i]=x\nprint(len(t))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] t=new long[n]; int len=0; for(int i=0;i<n;i++){ long x=sc.nextLong(); int l=0,r=len; while(l<r){int m=l+(r-l)/2; if(t[m]<x)l=m+1; else r=m;} t[l]=x; if(l==len)len++; } System.out.println(len); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> t; long long x; for(int i=0;i<n;i++){ cin>>x; auto it=lower_bound(t.begin(),t.end(),x); if(it==t.end()) t.push_back(x); else *it=x; } cout<<t.size()<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *t=malloc(sizeof(long long)*n); int len=0; for(int i=0;i<n;i++){ long long x; scanf("%lld",&x); int l=0,r=len; while(l<r){int m=l+(r-l)/2; if(t[m]<x)l=m+1; else r=m;} t[l]=x; if(l==len)len++; } printf("%d\\n",len); free(t); return 0; }\n',
    },
    pairs: [[10,9,2,5,3,7,101,18], [0,1,0,3,2,3], [7,7,7,7,7], [5], [1,2,3,4,5], [5,4,3,2,1], [-5,-3,-4,-2,-1], [4,10,4,3,8,9], [1,3,6,7,9,4,10,5,6], [10,22,9,33,21,50,41,60,80], [2,2], [-1000000000,0,1000000000], [3,10,2,1,20], [50,3,10,7,40,80], [9,1,8,2,7,3,6,4,5]],
    makeCase: a => { const t = []; for (const x of a) { let l = 0, r = t.length; while (l < r) { const m = (l + r) >> 1; if (t[m] < x) l = m + 1; else r = m; } t[l] = x; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${t.length}\n` }; },
    explanations: ['[2,3,7,101] has length 4.', '[0,1,2,3] has length 4.'],
  }),

  // 10. DP — Longest Common Subsequence
  buildAdvSpec({
    slug: 'longest-common-subsequence',
    title: 'Longest Common Subsequence',
    description: 'Given two non-empty strings text1 and text2, compute the length of their longest common subsequence.',
    inputFormat: 'Line 1: text1. Line 2: text2.',
    outputFormat: 'Length of LCS.',
    constraints: ['1 <= length(text1), length(text2) <= 1000'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', patternIds: ['tabulation'],
    referenceSolutions: {
      python: 'import sys\nd=sys.stdin.read().split(); a,b=d[0],d[1]\ndp=[0]*(len(b)+1)\nfor ch in a:\n    prev=0\n    for j,cb in enumerate(b,1):\n        cur=dp[j]; dp[j]=prev+1 if ch==cb else max(dp[j],dp[j-1]); prev=cur\nprint(dp[-1])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String a=sc.next(), b=sc.next(); int m=a.length(), n=b.length(); int[] dp=new int[n+1]; for(int i=0;i<m;i++){ int prev=0; for(int j=1;j<=n;j++){ int cur=dp[j]; dp[j]=a.charAt(i)==b.charAt(j-1)?prev+1:Math.max(dp[j],dp[j-1]); prev=cur; } } System.out.println(dp[n]); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ string a,b; cin>>a>>b; int n=b.size(); vector<int> dp(n+1,0); for(char ca:a){ int prev=0; for(int j=1;j<=n;j++){ int cur=dp[j]; dp[j]=(ca==b[j-1])?prev+1:max(dp[j],dp[j-1]); prev=cur; } } cout<<dp[n]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint dp[1005];\nint main(void){ static char a[1005],b[1005]; if(scanf("%1004s %1004s",a,b)==2){ int m=strlen(a), n=strlen(b); for(int j=0;j<=n;j++) dp[j]=0; for(int i=0;i<m;i++){ int prev=0; for(int j=1;j<=n;j++){ int cur=dp[j]; if(a[i]==b[j-1]) dp[j]=prev+1; else if(dp[j-1]>dp[j]) dp[j]=dp[j-1]; prev=cur; } } printf("%d\\n",dp[n]); } return 0; }\n',
    },
    pairs: [['abcde','ace'], ['abc','abc'], ['abc','def'], ['a','a'], ['a','b'], ['bl','yby'], ['oxcpqrsvwf','shmtulqrypy'], ['aggtab','gxtxayb'], ['abcdef','fedcba'], ['aaaaaa','aaa'], ['program','grpm'], ['binarikode','code'], ['xyzzx','zzxxy'], ['knight','nigh'], ['abcba','abcbcba']],
    makeCase: ([a, b]) => { const dp = Array(b.length + 1).fill(0); for (const ca of a) { let prev = 0; for (let j = 1; j <= b.length; j++) { const cur = dp[j]; dp[j] = ca === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1]); prev = cur; } } return { input: `${a}\n${b}\n`, output: `${dp[b.length]}\n` }; },
    explanations: ['"ace" is a subsequence of "abcde" -> 3.', 'Identical strings -> length 3.'],
  }),

  // 11. DP — Edit Distance
  buildAdvSpec({
    slug: 'edit-distance',
    title: 'Edit Distance (Levenshtein)',
    description: 'Given two strings word1 and word2 (which may be empty), compute the minimum number of single-character insertions, deletions, or substitutions required to convert word1 into word2.',
    inputFormat: 'Line 1: word1 (may be empty). Line 2: word2 (may be empty).',
    outputFormat: 'Minimum edit distance integer.',
    constraints: ['0 <= length(word1), length(word2) <= 500'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['tabulation'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'import sys\na=sys.stdin.readline().rstrip("\\r\\n"); b=sys.stdin.readline().rstrip("\\r\\n")\nm,n=len(a),len(b); dp=list(range(n+1))\nfor i in range(1,m+1):\n    prev=dp[0]; dp[0]=i\n    for j in range(1,n+1):\n        cur=dp[j]\n        dp[j]=prev if a[i-1]==b[j-1] else 1+min(prev,dp[j],dp[j-1])\n        prev=cur\nprint(dp[n])\n',
      java: 'import java.io.*; public class Solution { public static void main(String[] args) throws Exception { BufferedReader br=new BufferedReader(new InputStreamReader(System.in)); String a=br.readLine(), b=br.readLine(); if(a==null)a=""; if(b==null)b=""; int m=a.length(), n=b.length(); int[] dp=new int[n+1]; for(int j=0;j<=n;j++) dp[j]=j; for(int i=1;i<=m;i++){ int prev=dp[0]; dp[0]=i; for(int j=1;j<=n;j++){ int cur=dp[j]; dp[j]=a.charAt(i-1)==b.charAt(j-1)?prev:1+Math.min(prev,Math.min(dp[j],dp[j-1])); prev=cur; } } System.out.println(dp[n]); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ string a,b; getline(cin,a); getline(cin,b); if(!a.empty()&&a.back()==\'\\r\')a.pop_back(); if(!b.empty()&&b.back()==\'\\r\')b.pop_back(); int m=a.size(),n=b.size(); vector<int> dp(n+1); for(int j=0;j<=n;j++) dp[j]=j; for(int i=1;i<=m;i++){ int prev=dp[0]; dp[0]=i; for(int j=1;j<=n;j++){ int cur=dp[j]; dp[j]=(a[i-1]==b[j-1])?prev:1+min({prev,dp[j],dp[j-1]}); prev=cur; } } cout<<dp[n]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint dp[505];\nint main(void){ static char a[505],b[505]; if(!fgets(a,sizeof(a),stdin))a[0]=0; if(!fgets(b,sizeof(b),stdin))b[0]=0; int m=strlen(a),n=strlen(b); while(m&&(a[m-1]==\'\\n\'||a[m-1]==\'\\r\'))a[--m]=0; while(n&&(b[n-1]==\'\\n\'||b[n-1]==\'\\r\'))b[--n]=0; for(int j=0;j<=n;j++) dp[j]=j; for(int i=1;i<=m;i++){ int prev=dp[0]; dp[0]=i; for(int j=1;j<=n;j++){ int cur=dp[j]; if(a[i-1]==b[j-1]) dp[j]=prev; else{ int mn=prev<dp[j]?prev:dp[j]; if(dp[j-1]<mn)mn=dp[j-1]; dp[j]=1+mn; } prev=cur; } } printf("%d\\n",dp[n]); return 0; }\n',
    },
    pairs: [['horse','ros'], ['intention','execution'], ['','abc'], ['abc',''], ['same','same'], ['a','b'], ['kitten','sitting'], ['sunday','saturday'], ['flaw','lawn'], ['abc','ab'], ['plasma','altruism'], ['sea','eat'], ['park','spake'], ['zoologicoarchaeologist','zoogeologist'], ['binarikode','binarycode']],
    makeCase: ([a, b]) => { const m = a.length, n = b.length; const dp = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { let prev = dp[0]; dp[0] = i; for (let j = 1; j <= n; j++) { const cur = dp[j]; dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]); prev = cur; } } return { input: `${a}\n${b}\n`, output: `${dp[n]}\n` }; },
    explanations: ['horse -> rorse -> rose -> ros takes 3 operations.', 'intention -> execution takes 5 operations.'],
  }),

  // 12. Advanced Graphs — Course Schedule (Cycle Detection in DAG)
  buildAdvSpec({
    slug: 'course-schedule',
    title: 'Course Schedule (Feasibility Check)',
    description: 'There are N courses labeled 0 to N - 1 and M prerequisite pairs `[course prereq]` (meaning you must take `prereq` before `course`). Print "true" if all courses can be completed without cycles, else "false".',
    inputFormat: 'Line 1: N and M. Next M lines: `course prereq`.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^4', '0 <= M <= 5 * 10^4'],
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.dag', patternIds: ['topological-sort'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; g=[[] for _ in range(n)]; ind=[0]*n\nfor i in range(m): c,p=d[2+2*i],d[3+2*i]; g[p].append(c); ind[c]+=1\nq=deque([i for i in range(n) if ind[i]==0]); done=0\nwhile q:\n    u=q.popleft(); done+=1\n    for v in g[u]:\n        ind[v]-=1\n        if ind[v]==0: q.append(v)\nprint("true" if done==n else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(); List<Integer>[] g=new ArrayList[n]; for(int i=0;i<n;i++) g[i]=new ArrayList<>(); int[] ind=new int[n]; for(int i=0;i<m;i++){ int c=sc.nextInt(), p=sc.nextInt(); g[p].add(c); ind[c]++; } ArrayDeque<Integer> q=new ArrayDeque<>(); for(int i=0;i<n;i++) if(ind[i]==0) q.add(i); int done=0; while(!q.isEmpty()){ int u=q.poll(); done++; for(int v:g[u]) if(--ind[v]==0) q.add(v); } System.out.println(done==n?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<vector<int>> g(n); vector<int> ind(n,0); for(int i=0;i<m;i++){ int c,p; cin>>c>>p; g[p].push_back(c); ind[c]++; } queue<int> q; for(int i=0;i<n;i++) if(ind[i]==0) q.push(i); int done=0; while(!q.empty()){ int u=q.front(); q.pop(); done++; for(int v:g[u]) if(--ind[v]==0) q.push(v); } cout<<(done==n?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2) return 0; int *u=malloc(sizeof(int)*(m?m:1)), *v=malloc(sizeof(int)*(m?m:1)), *ind=calloc(n,sizeof(int)), *deg=calloc(n,sizeof(int)); for(int i=0;i<m;i++){ scanf("%d %d",&v[i],&u[i]); ind[v[i]]++; deg[u[i]]++; } int *head=malloc(sizeof(int)*(n+1)); head[0]=0; for(int i=0;i<n;i++) head[i+1]=head[i]+deg[i]; int *adj=malloc(sizeof(int)*(m?m:1)), *cur=calloc(n,sizeof(int)); for(int i=0;i<m;i++) adj[head[u[i]]+cur[u[i]]++]=v[i]; int *q=malloc(sizeof(int)*n), qh=0,qt=0,done=0; for(int i=0;i<n;i++) if(ind[i]==0) q[qt++]=i; while(qh<qt){ int x=q[qh++]; done++; for(int e=head[x];e<head[x+1];e++) if(--ind[adj[e]]==0) q[qt++]=adj[e]; } puts(done==n?"true":"false"); free(u); free(v); free(ind); free(deg); free(head); free(adj); free(cur); free(q); return 0; }\n',
    },
    pairs: [
      [2,1, [[1,0]]],
      [2,2, [[1,0],[0,1]]],
      [4,3, [[1,0],[2,1],[3,2]]],
      [3,0, []],
      [1,1, [[0,0]]],
      [4,4, [[1,0],[2,1],[3,2],[1,3]]],
      [5,4, [[1,0],[2,0],[3,1],[4,2]]],
      [3,3, [[0,1],[1,2],[2,0]]],
      [4,2, [[1,0],[3,2]]],
      [5,5, [[0,1],[1,2],[2,3],[3,4],[4,0]]],
      [6,5, [[1,0],[2,1],[3,1],[4,2],[5,3]]],
      [3,2, [[0,1],[0,2]]],
      [4,4, [[0,1],[2,3],[1,0],[3,2]]],
      [5,0, []],
      [2,1, [[0,1]]],
    ],
    makeCase: ([n, m, edges]) => {
      const g = Array.from({ length: n }, () => []); const ind = Array(n).fill(0);
      for (const [c, p] of edges) { g[p].push(c); ind[c]++; }
      const q = []; for (let i = 0; i < n; i++) if (ind[i] === 0) q.push(i);
      let done = 0; for (let i = 0; i < q.length; i++) { done++; for (const v of g[q[i]]) if (--ind[v] === 0) q.push(v); }
      return { input: `${n} ${m}\n${edges.map(e => e.join(' ')).join('\n')}${edges.length ? '\n' : ''}`, output: `${done === n ? 'true' : 'false'}\n` };
    },
    explanations: ['Take course 0 then course 1 -> true.', 'Cycle 0 -> 1 -> 0 -> false.'],
  }),

  // 13. Advanced Graphs — Course Schedule II (Lexicographically Smallest Topological Order)
  buildAdvSpec({
    slug: 'course-schedule-ii',
    title: 'Course Schedule II (Lexicographical Order)',
    description: 'Given N courses 0..N-1 and M prerequisites `[course prereq]`, find the lexicographically smallest valid course order using Kahn\'s algorithm with a min-priority-queue, or print IMPOSSIBLE if cyclic.',
    inputFormat: 'Line 1: N M. Next M lines: `course prereq`.',
    outputFormat: 'N space-separated course IDs, or IMPOSSIBLE.',
    constraints: ['1 <= N <= 5000', '0 <= M <= 2 * 10^4'],
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', patternIds: ['topological-sort'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'import sys, heapq\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; g=[[] for _ in range(n)]; ind=[0]*n\nfor i in range(m): c,p=d[2+2*i],d[3+2*i]; g[p].append(c); ind[c]+=1\npq=[i for i in range(n) if ind[i]==0]; heapq.heapify(pq); out=[]\nwhile pq:\n    u=heapq.heappop(pq); out.append(u)\n    for v in g[u]:\n        ind[v]-=1\n        if ind[v]==0: heapq.heappush(pq,v)\nprint(" ".join(map(str,out)) if len(out)==n else "IMPOSSIBLE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(); List<Integer>[] g=new ArrayList[n]; for(int i=0;i<n;i++) g[i]=new ArrayList<>(); int[] ind=new int[n]; for(int i=0;i<m;i++){ int c=sc.nextInt(), p=sc.nextInt(); g[p].add(c); ind[c]++; } PriorityQueue<Integer> pq=new PriorityQueue<>(); for(int i=0;i<n;i++) if(ind[i]==0) pq.add(i); List<Integer> out=new ArrayList<>(); while(!pq.isEmpty()){ int u=pq.poll(); out.add(u); for(int v:g[u]) if(--ind[v]==0) pq.add(v); } if(out.size()!=n) System.out.println("IMPOSSIBLE"); else{ StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(out.get(i));} System.out.println(sb); } } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<vector<int>> g(n); vector<int> ind(n,0); for(int i=0;i<m;i++){ int c,p; cin>>c>>p; g[p].push_back(c); ind[c]++; } priority_queue<int,vector<int>,greater<int>> pq; for(int i=0;i<n;i++) if(ind[i]==0) pq.push(i); vector<int> out; while(!pq.empty()){ int u=pq.top(); pq.pop(); out.push_back(u); for(int v:g[u]) if(--ind[v]==0) pq.push(v); } if((int)out.size()!=n) cout<<"IMPOSSIBLE\\n"; else{ for(int i=0;i<n;i++) cout<<(i?" ":"")<<out[i]; cout<<"\\n"; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2) return 0; int *u=malloc(sizeof(int)*(m?m:1)), *v=malloc(sizeof(int)*(m?m:1)), *ind=calloc(n,sizeof(int)), *deg=calloc(n,sizeof(int)); for(int i=0;i<m;i++){ scanf("%d %d",&v[i],&u[i]); ind[v[i]]++; deg[u[i]]++; } int *head=malloc(sizeof(int)*(n+1)); head[0]=0; for(int i=0;i<n;i++) head[i+1]=head[i]+deg[i]; int *adj=malloc(sizeof(int)*(m?m:1)), *cur=calloc(n,sizeof(int)); for(int i=0;i<m;i++) adj[head[u[i]]+cur[u[i]]++]=v[i]; char *done=calloc(n,1); int *out=malloc(sizeof(int)*n), k=0; for(int step=0;step<n;step++){ int pick=-1; for(int i=0;i<n;i++) if(!done[i]&&ind[i]==0){pick=i;break;} if(pick==-1)break; done[pick]=1; out[k++]=pick; for(int e=head[pick];e<head[pick+1];e++) ind[adj[e]]--; } if(k!=n) puts("IMPOSSIBLE"); else{ for(int i=0;i<n;i++) printf("%s%d",i?" ":"",out[i]); putchar(\'\\n\'); } free(u); free(v); free(ind); free(deg); free(head); free(adj); free(cur); free(done); free(out); return 0; }\n',
    },
    pairs: [
      [4,4, [[1,0],[2,0],[3,1],[3,2]]],
      [2,1, [[1,0]]],
      [2,2, [[1,0],[0,1]]],
      [1,0, []],
      [3,0, []],
      [3,2, [[0,1],[1,2]]],
      [5,4, [[0,4],[1,4],[2,0],[3,1]]],
      [4,3, [[2,0],[2,1],[3,2]]],
      [3,3, [[0,1],[1,2],[2,0]]],
      [5,3, [[4,2],[3,1],[2,0]]],
      [4,2, [[0,3],[1,2]]],
      [6,4, [[5,0],[4,1],[3,2],[2,5]]],
      [2,1, [[0,1]]],
      [4,4, [[1,0],[2,1],[3,2],[0,3]]],
      [3,1, [[0,2]]],
    ],
    makeCase: ([n, m, edges]) => {
      const g = Array.from({ length: n }, () => []); const ind = Array(n).fill(0);
      for (const [c, p] of edges) { g[p].push(c); ind[c]++; }
      const done = Array(n).fill(false), out = [];
      for (let s = 0; s < n; s++) { let pick = -1; for (let i = 0; i < n; i++) if (!done[i] && ind[i] === 0) { pick = i; break; } if (pick === -1) break; done[pick] = true; out.push(pick); for (const v of g[pick]) ind[v]--; }
      return { input: `${n} ${m}\n${edges.map(e => e.join(' ')).join('\n')}${edges.length ? '\n' : ''}`, output: `${out.length === n ? out.join(' ') : 'IMPOSSIBLE'}\n` };
    },
    explanations: ['Lexicographical Kahn picks 0 -> 1 -> 2 -> 3.', 'Cycle prevents completion -> IMPOSSIBLE.'],
  }),

  // 14. Advanced Graphs — Network Delay Time (Dijkstra)
  buildAdvSpec({
    slug: 'network-delay-time',
    title: 'Network Delay Time (Dijkstra)',
    description: 'Given a weighted directed graph with N nodes labeled 1..N, M edges `(u, v, w)` with w >= 0, and starting node K, print the time for all N nodes to receive the signal from K, or -1 if any node is unreachable.',
    inputFormat: 'Line 1: N M K. Next M lines: `u v w`.',
    outputFormat: 'Maximum shortest-path distance from K, or -1.',
    constraints: ['1 <= K <= N <= 500', '0 <= M <= 10^4', '0 <= w <= 10^5'],
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.dijkstra', patternIds: ['shortest-path'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'import sys, heapq\nd=list(map(int,sys.stdin.read().split()))\nn,m,k=d[0],d[1],d[2]; g=[[] for _ in range(n+1)]\nfor i in range(m): g[d[3+3*i]].append((d[4+3*i],d[5+3*i]))\ndist=[10**18]*(n+1); dist[k]=0; pq=[(0,k)]\nwhile pq:\n    d0,u=heapq.heappop(pq)\n    if d0!=dist[u]: continue\n    for v,w in g[u]:\n        if d0+w<dist[v]: dist[v]=d0+w; heapq.heappush(pq,(dist[v],v))\nmx=max(dist[1:])\nprint(-1 if mx>=10**18 else mx)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(), k=sc.nextInt(); List<long[]>[] g=new ArrayList[n+1]; for(int i=0;i<=n;i++) g[i]=new ArrayList<>(); for(int i=0;i<m;i++) g[sc.nextInt()].add(new long[]{sc.nextInt(), sc.nextLong()}); long INF=(long)1e18; long[] dist=new long[n+1]; Arrays.fill(dist,INF); dist[k]=0; PriorityQueue<long[]> pq=new PriorityQueue<>(Comparator.comparingLong(a->a[0])); pq.add(new long[]{0,k}); while(!pq.isEmpty()){ long[] cur=pq.poll(); long d0=cur[0]; int u=(int)cur[1]; if(d0!=dist[u]) continue; for(long[] e:g[u]){ int v=(int)e[0]; if(d0+e[1]<dist[v]){ dist[v]=d0+e[1]; pq.add(new long[]{dist[v],v}); } } } long mx=0; for(int i=1;i<=n;i++){ if(dist[i]>=INF){System.out.println(-1); return;} mx=Math.max(mx,dist[i]); } System.out.println(mx); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m,k; cin>>n>>m>>k; vector<vector<pair<int,long long>>> g(n+1); for(int i=0;i<m;i++){ int u,v; long long w; cin>>u>>v>>w; g[u].push_back({v,w}); } const long long INF=1e18; vector<long long> dist(n+1,INF); dist[k]=0; priority_queue<pair<long long,int>,vector<pair<long long,int>>,greater<>> pq; pq.push({0,k}); while(!pq.empty()){ auto [d0,u]=pq.top(); pq.pop(); if(d0!=dist[u]) continue; for(auto [v,w]:g[u]) if(d0+w<dist[v]){ dist[v]=d0+w; pq.push({dist[v],v}); } } long long mx=0; for(int i=1;i<=n;i++){ if(dist[i]>=INF){cout<<"-1\\n"; return 0;} mx=max(mx,dist[i]); } cout<<mx<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m,k; if(scanf("%d %d %d",&n,&m,&k)!=3) return 0; int *eu=malloc(sizeof(int)*(m?m:1)), *ev=malloc(sizeof(int)*(m?m:1)); long long *ew=malloc(sizeof(long long)*(m?m:1)); for(int i=0;i<m;i++) scanf("%d %d %lld",&eu[i],&ev[i],&ew[i]); long long INF=1000000000000000LL; long long *dist=malloc(sizeof(long long)*(n+1)); char *vis=calloc(n+1,1); for(int i=1;i<=n;i++) dist[i]=INF; dist[k]=0; for(int it=0;it<n;it++){ int u=-1; for(int i=1;i<=n;i++) if(!vis[i]&&(u==-1||dist[i]<dist[u])) u=i; if(u==-1||dist[u]>=INF) break; vis[u]=1; for(int e=0;e<m;e++) if(eu[e]==u && dist[u]+ew[e]<dist[ev[e]]) dist[ev[e]]=dist[u]+ew[e]; } long long mx=0; for(int i=1;i<=n;i++){ if(dist[i]>=INF){puts("-1"); free(eu);free(ev);free(ew);free(dist);free(vis); return 0;} if(dist[i]>mx) mx=dist[i]; } printf("%lld\\n",mx); free(eu);free(ev);free(ew);free(dist);free(vis); return 0; }\n',
    },
    pairs: [
      [4,3,2, [[2,1,1],[2,3,1],[3,4,1]]],
      [2,1,2, [[1,2,1]]],
      [1,0,1, []],
      [3,3,1, [[1,2,5],[2,3,1],[1,3,10]]],
      [3,2,1, [[1,2,0],[2,3,0]]],
      [4,2,1, [[1,2,3],[3,4,5]]],
      [3,3,2, [[2,1,4],[2,3,1],[3,1,2]]],
      [5,6,1, [[1,2,2],[1,3,5],[2,3,1],[2,4,4],[3,5,3],[4,5,1]]],
      [2,2,1, [[1,2,10],[2,1,1]]],
      [4,4,1, [[1,2,100],[1,3,1],[3,2,1],[2,4,1]]],
      [3,0,2, []],
      [2,1,1, [[1,2,0]]],
      [4,5,3, [[3,1,2],[3,2,6],[1,2,1],[2,4,3],[1,4,10]]],
      [3,2,1, [[1,2,7],[1,3,9]]],
      [4,3,4, [[4,3,5],[3,2,5],[2,1,5]]],
    ],
    makeCase: ([n, m, k, edges]) => {
      const INF = 1e15; const dist = Array(n + 1).fill(INF); dist[k] = 0; const vis = Array(n + 1).fill(false);
      for (let it = 0; it < n; it++) { let u = -1; for (let i = 1; i <= n; i++) if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i; if (u === -1 || dist[u] >= INF) break; vis[u] = true; for (const [eu, ev, w] of edges) if (eu === u && dist[u] + w < dist[ev]) dist[ev] = dist[u] + w; }
      const mx = Math.max(...dist.slice(1));
      return { input: `${n} ${m} ${k}\n${edges.map(e => e.join(' ')).join('\n')}${edges.length ? '\n' : ''}`, output: `${mx >= INF ? -1 : mx}\n` };
    },
    explanations: ['2->1 (1), 2->3->4 (2) -> max delay 2.', 'Node 1 unreachable from node 2 -> -1.'],
  }),

  // 15. DSU — Redundant Connection
  buildAdvSpec({
    slug: 'redundant-connection',
    title: 'Redundant Connection (Union-Find Cycle Edge)',
    description: 'Given a tree with N vertices 1..N plus one extra edge (total N undirected edges `[u, v]`), find the edge that can be removed so the remaining graph is a tree. If multiple answers exist, print the edge occurring last in the input.',
    inputFormat: 'Line 1: N. Next N lines: `u v`.',
    outputFormat: 'Print `u v` for the last cycle-forming edge.',
    constraints: ['3 <= N <= 10^4', '1 <= u < v <= N'],
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', patternIds: ['connectivity', 'path-compression'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; p=list(range(n+1))\ndef find(x):\n    while p[x]!=x: p[x]=p[p[x]]; x=p[x]\n    return x\nans=(0,0)\nfor i in range(n):\n    u,v=d[1+2*i],d[2+2*i]; ru,rv=find(u),find(v)\n    if ru==rv: ans=(u,v)\n    else: p[ru]=rv\nprint(ans[0],ans[1])\n',
      java: 'import java.util.*; public class Solution { static int[] p; static int find(int x){ return p[x]==x?x:(p[x]=find(p[x])); } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); p=new int[n+1]; for(int i=0;i<=n;i++) p[i]=i; int au=0,av=0; for(int i=0;i<n;i++){ int u=sc.nextInt(), v=sc.nextInt(), ru=find(u), rv=find(v); if(ru==rv){au=u;av=v;} else p[ru]=rv; } System.out.println(au+" "+av); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint findp(vector<int>& p,int x){ return p[x]==x?x:(p[x]=findp(p,p[x])); }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> p(n+1); for(int i=0;i<=n;i++) p[i]=i; int au=0,av=0; for(int i=0;i<n;i++){ int u,v; cin>>u>>v; int ru=findp(p,u),rv=findp(p,v); if(ru==rv){au=u;av=v;} else p[ru]=rv; } cout<<au<<" "<<av<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint findp(int*p,int x){ while(p[x]!=x){p[x]=p[p[x]];x=p[x];} return x; }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *p=malloc(sizeof(int)*(n+1)); for(int i=0;i<=n;i++) p[i]=i; int au=0,av=0; for(int i=0;i<n;i++){ int u,v; scanf("%d %d",&u,&v); int ru=findp(p,u),rv=findp(p,v); if(ru==rv){au=u;av=v;} else p[ru]=rv; } printf("%d %d\\n",au,av); free(p); return 0; }\n',
    },
    pairs: [
      [[1,2],[1,3],[2,3]],
      [[1,2],[2,3],[3,4],[1,4],[1,5]],
      [[1,3],[2,3],[1,2]],
      [[1,2],[2,3],[1,3],[3,4]],
      [[3,4],[1,2],[2,3],[1,4]],
      [[1,4],[2,4],[3,4],[1,2]],
      [[1,5],[2,5],[3,5],[4,5],[1,2]],
      [[2,4],[1,3],[1,2],[3,4],[4,5]],
      [[1,2],[2,3],[3,5],[4,5],[1,4]],
      [[1,3],[1,2],[2,4],[3,4]],
      [[1,2],[1,3],[1,4],[2,3]],
      [[4,5],[1,2],[2,3],[3,4],[2,5]],
      [[1,2],[3,4],[1,4],[2,3]],
      [[1,5],[1,4],[1,3],[1,2],[4,5]],
      [[2,3],[1,2],[1,3]],
    ],
    makeCase: edges => { const n = edges.length; const p = Array.from({ length: n + 1 }, (_, i) => i); const find = x => (p[x] === x ? x : (p[x] = find(p[x]))); let ans = edges[0]; for (const [u, v] of edges) { const ru = find(u), rv = find(v); if (ru === rv) ans = [u, v]; else p[ru] = rv; } return { input: `${n}\n${edges.map(e => e.join(' ')).join('\n')}\n`, output: `${ans[0]} ${ans[1]}\n` }; },
    explanations: ['[2,3] closes cycle 1-2-3.', '[1,4] closes cycle 1-2-3-4.'],
  }),

  // 16. DSU — Make Network Connected
  buildAdvSpec({
    slug: 'number-of-operations-to-make-network-connected',
    title: 'Minimum Cables to Connect Network',
    description: 'Given N computers labeled 0..N-1 and M existing cables `[u, v]`, if M < N - 1 print -1; otherwise print the minimum cable reconnections needed to connect all components (equal to components - 1).',
    inputFormat: 'Line 1: N M. Next M lines: `u v`.',
    outputFormat: 'Minimum operations integer, or -1.',
    constraints: ['1 <= N <= 10^5', '0 <= M <= 10^5'],
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['connectivity'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]\nif m<n-1: print(-1); sys.exit(0)\np=list(range(n)); comp=n\ndef find(x):\n    while p[x]!=x: p[x]=p[p[x]]; x=p[x]\n    return x\nfor i in range(m):\n    ru,rv=find(d[2+2*i]),find(d[3+2*i])\n    if ru!=rv: p[ru]=rv; comp-=1\nprint(comp-1)\n',
      java: 'import java.util.*; public class Solution { static int[] p; static int find(int x){ while(p[x]!=x){p[x]=p[p[x]];x=p[x];} return x; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(); if(m<n-1){System.out.println(-1); return;} p=new int[n]; for(int i=0;i<n;i++)p[i]=i; int comp=n; for(int i=0;i<m;i++){ int ru=find(sc.nextInt()), rv=find(sc.nextInt()); if(ru!=rv){p[ru]=rv;comp--;} } System.out.println(comp-1); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint findp(vector<int>& p,int x){ while(p[x]!=x){p[x]=p[p[x]];x=p[x];} return x; }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; if(m<n-1){cout<<"-1\\n"; return 0;} vector<int> p(n); for(int i=0;i<n;i++) p[i]=i; int comp=n; for(int i=0;i<m;i++){ int u,v; cin>>u>>v; int ru=findp(p,u),rv=findp(p,v); if(ru!=rv){p[ru]=rv;comp--;} } cout<<(comp-1)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint findp(int*p,int x){ while(p[x]!=x){p[x]=p[p[x]];x=p[x];} return x; }\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2) return 0; if(m<n-1){puts("-1"); return 0;} int *p=malloc(sizeof(int)*n), comp=n; for(int i=0;i<n;i++)p[i]=i; for(int i=0;i<m;i++){ int u,v; scanf("%d %d",&u,&v); int ru=findp(p,u),rv=findp(p,v); if(ru!=rv){p[ru]=rv;comp--;} } printf("%d\\n",comp-1); free(p); return 0; }\n',
    },
    pairs: [
      [4,3, [[0,1],[0,2],[1,2]]],
      [6,5, [[0,1],[0,2],[0,3],[1,2],[1,3]]],
      [6,4, [[0,1],[0,2],[0,3],[1,2]]],
      [1,0, []],
      [2,0, []],
      [2,1, [[0,1]]],
      [5,4, [[0,1],[1,2],[2,3],[3,4]]],
      [5,4, [[0,1],[1,2],[0,2],[3,4]]],
      [4,6, [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]],
      [5,5, [[0,1],[1,2],[2,0],[0,3],[3,4]]],
      [7,6, [[0,1],[1,2],[0,2],[3,4],[4,5],[3,5]]],
      [3,1, [[0,1]]],
      [4,3, [[0,1],[2,3],[0,2]]],
      [6,6, [[0,1],[1,2],[2,0],[3,4],[4,5],[5,3]]],
      [3,3, [[0,1],[1,2],[2,0]]],
    ],
    makeCase: ([n, m, edges]) => {
      if (m < n - 1) return { input: `${n} ${m}\n${edges.map(e => e.join(' ')).join('\n')}${edges.length ? '\n' : ''}`, output: '-1\n' };
      const p = Array.from({ length: n }, (_, i) => i); const find = x => (p[x] === x ? x : (p[x] = find(p[x])));
      let comp = n; for (const [u, v] of edges) { const ru = find(u), rv = find(v); if (ru !== rv) { p[ru] = rv; comp--; } }
      return { input: `${n} ${m}\n${edges.map(e => e.join(' ')).join('\n')}${edges.length ? '\n' : ''}`, output: `${comp - 1}\n` };
    },
    explanations: ['Redundant cable 1-2 connects computer 3 -> 1.', 'Total 5 cables >= 5 needed, 3 components -> 2 moves.'],
  }),

  // 17. Bit Manipulation — Single Number II
  buildAdvSpec({
    slug: 'single-number-ii',
    title: 'Single Number II (Mod-3 Bit Counting)',
    description: 'Given an array of N integers where every integer appears exactly three times except one integer appearing once, find and print that unique integer in O(1) extra space.',
    inputFormat: 'Line 1: N. Line 2: N signed 32-bit integers.',
    outputFormat: 'The unique single integer.',
    constraints: ['1 <= N <= 10^5', '-2^31 <= nums[i] <= 2^31 - 1'],
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bit-counting', patternIds: ['bit-counting'],
    difficultyScore: 6,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nones=twos=0\nfor x in d[1:1+d[0]]:\n    ones=(ones^x)&~twos\n    twos=(twos^x)&~ones\nprint(ones if ones<(1<<31) else ones-(1<<32))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), ones=0, twos=0; for(int i=0;i<n;i++){ int x=sc.nextInt(); ones=(ones^x)&~twos; twos=(twos^x)&~ones; } System.out.println(ones); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x,ones=0,twos=0; cin>>n; for(int i=0;i<n;i++){ cin>>x; ones=(ones^x)&~twos; twos=(twos^x)&~ones; } cout<<ones<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ int x,ones=0,twos=0; for(int i=0;i<n;i++){ scanf("%d",&x); ones=(ones^x)&~twos; twos=(twos^x)&~ones; } printf("%d\\n",ones); } return 0; }\n',
    },
    pairs: [[2,2,3,2], [0,1,0,1,0,1,99], [42], [-2,-2,-2,7], [-9,-9,-9,-5], [0,0,0,-1], [-2147483648,1,1,1], [2147483647,2,2,2], [5,5,5,10,10,10,100], [7,8,7,8,7,8,9], [-1,-1,-1,0], [3,3,3,4], [100,200,100,100], [-100,-100,-100,-200], [11,22,11,22,11,22,33]],
    makeCase: a => { const m = new Map(); for (const x of a) m.set(x, (m.get(x) || 0) + 1); const ans = [...m.entries()].find(([, v]) => v === 1)[0]; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['2 appears three times; 3 appears once.', '99 appears once.'],
  }),

  // 18. Bit Manipulation — Counting Bits
  buildAdvSpec({
    slug: 'counting-bits',
    title: 'Counting Set Bits for 0..N',
    description: 'Given a non-negative integer N, output an array ans of length N + 1 where ans[i] is the number of 1 bits in the binary representation of i.',
    inputFormat: 'Single integer N.',
    outputFormat: 'N + 1 space-separated bit counts.',
    constraints: ['0 <= N <= 10^5'],
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bit-counting', patternIds: ['bit-counting'],
    difficultyScore: 5,
    referenceSolutions: {
      python: 'n=int(input()); dp=[0]*(n+1)\nfor i in range(1,n+1): dp[i]=dp[i>>1]+(i&1)\nprint(" ".join(map(str,dp)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); int[] dp=new int[n+1]; for(int i=1;i<=n;i++) dp[i]=dp[i>>1]+(i&1); StringBuilder sb=new StringBuilder(); for(int i=0;i<=n;i++){if(i>0)sb.append(" ");sb.append(dp[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n; cin>>n; vector<int> dp(n+1,0); for(int i=1;i<=n;i++) dp[i]=dp[i>>1]+(i&1); for(int i=0;i<=n;i++) cout<<(i?" ":"")<<dp[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ int *dp=calloc(n+1,sizeof(int)); for(int i=1;i<=n;i++) dp[i]=dp[i>>1]+(i&1); for(int i=0;i<=n;i++) printf("%s%d",i?" ":"",dp[i]); putchar(\'\\n\'); free(dp); } return 0; }\n',
    },
    pairs: [2, 5, 0, 1, 3, 4, 7, 8, 10, 15, 16, 20, 31, 32, 64],
    makeCase: n => { const dp = Array(n + 1).fill(0); for (let i = 1; i <= n; i++) dp[i] = dp[i >> 1] + (i & 1); return { input: `${n}\n`, output: `${dp.join(' ')}\n` }; },
    explanations: ['0->0, 1->1, 2->1 -> "0 1 1".', '0..5 -> 0 1 1 2 1 2.'],
  }),

  // 19. Advanced Trees & Tries — Maximum XOR of Two Numbers in an Array (Binary Trie)
  buildAdvSpec({
    slug: 'maximum-xor-of-two-numbers-in-an-array',
    title: 'Maximum XOR of Two Numbers (Binary Trie)',
    description: 'Given N non-negative integers, find the maximum possible value of nums[i] XOR nums[j] across any pair of indices 0 <= i, j < N (including i == j when N == 1).',
    inputFormat: 'Line 1: N. Line 2: N non-negative 31-bit integers.',
    outputFormat: 'Maximum bitwise XOR.',
    constraints: ['1 <= N <= 5 * 10^4', '0 <= nums[i] <= 2^31 - 1'],
    primaryTopicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.binary-trie', patternIds: ['binary-trie', 'xor'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; ans=0; mask=0\nfor b in range(30,-1,-1):\n    mask|=(1<<b); s={x&mask for x in a}; cand=ans|(1<<b)\n    if any((p^cand) in s for p in s): ans=cand\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt(); int ans=0,mask=0; for(int b=30;b>=0;b--){ mask|=(1<<b); HashSet<Integer> s=new HashSet<>(); for(int x:a) s.add(x&mask); int cand=ans|(1<<b); for(int p:s) if(s.contains(p^cand)){ans=cand;break;} } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++) cin>>a[i]; int ans=0,mask=0; for(int b=30;b>=0;b--){ mask|=(1<<b); unordered_set<int> s; s.reserve(n*2); for(int x:a) s.insert(x&mask); int cand=ans|(1<<b); for(int p:s) if(s.count(p^cand)){ans=cand;break;} } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=malloc(sizeof(int)*n); for(int i=0;i<n;i++) scanf("%d",&a[i]); int maxNodes=n*32+5; int *nxt=calloc(maxNodes*2,sizeof(int)); int cnt=1; for(int i=0;i<n;i++){ int cur=0; for(int b=30;b>=0;b--){ int bit=(a[i]>>b)&1; if(!nxt[cur*2+bit]) nxt[cur*2+bit]=cnt++; cur=nxt[cur*2+bit]; } } int best=0; for(int i=0;i<n;i++){ int cur=0,val=0; for(int b=30;b>=0;b--){ int bit=(a[i]>>b)&1; if(nxt[cur*2+(bit^1)]){ val|=(1<<b); cur=nxt[cur*2+(bit^1)]; } else cur=nxt[cur*2+bit]; } if(val>best) best=val; } printf("%d\\n",best); free(a); free(nxt); return 0; }\n',
    },
    pairs: [[3,10,5,25,2,8], [14,70,53,83,49,91,36,80,92,51,66,70], [0], [7], [0,15], [5,5,5], [1,2,4,8], [100,200,300], [2147483647,0], [8,10,2], [1,1,2,2], [12,15,9,3], [16,31,15], [99,1,2], [1023,512,256]],
    makeCase: a => { let best = 0; for (const x of a) for (const y of a) if ((x ^ y) > best) best = x ^ y; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${best}\n` }; },
    explanations: ['5 ^ 25 = 28.', 'Pair 5 and 92 XOR to 127.'],
  }),

  // 20. Advanced Greedy — Candy Distribution
  buildAdvSpec({
    slug: 'candy',
    title: 'Candy Distribution (Two-Pass Greedy)',
    description: 'There are N children standing in a line with rating scores ratings[0..N-1]. Each child receives at least 1 candy, and children with a strictly higher rating than an immediate neighbor must receive more candies than that neighbor. Find the minimum total candies required.',
    inputFormat: 'Line 1: N. Line 2: N integer ratings.',
    outputFormat: 'Minimum total candies.',
    constraints: ['1 <= N <= 10^5', '0 <= ratings[i] <= 10^5'],
    primaryTopicId: 'advanced-greedy', subtopicId: 'advanced-greedy.proof-of-choice', patternIds: ['sorting-decisions'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a); c=[1]*n\nfor i in range(1,n):\n    if a[i]>a[i-1]: c[i]=c[i-1]+1\nfor i in range(n-2,-1,-1):\n    if a[i]>a[i+1]: c[i]=max(c[i],c[i+1]+1)\nprint(sum(c))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n], c=new int[n]; for(int i=0;i<n;i++){ a[i]=sc.nextInt(); c[i]=1; } for(int i=1;i<n;i++) if(a[i]>a[i-1]) c[i]=c[i-1]+1; for(int i=n-2;i>=0;i--) if(a[i]>a[i+1]) c[i]=Math.max(c[i],c[i+1]+1); long s=0; for(int x:c)s+=x; System.out.println(s); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n),c(n,1); for(int i=0;i<n;i++) cin>>a[i]; for(int i=1;i<n;i++) if(a[i]>a[i-1]) c[i]=c[i-1]+1; for(int i=n-2;i>=0;i--) if(a[i]>a[i+1]) c[i]=max(c[i],c[i+1]+1); long long s=0; for(int x:c) s+=x; cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=malloc(sizeof(int)*n), *c=malloc(sizeof(int)*n); for(int i=0;i<n;i++){ scanf("%d",&a[i]); c[i]=1; } for(int i=1;i<n;i++) if(a[i]>a[i-1]) c[i]=c[i-1]+1; for(int i=n-2;i>=0;i--) if(a[i]>a[i+1]&&c[i+1]+1>c[i]) c[i]=c[i+1]+1; long long s=0; for(int i=0;i<n;i++) s+=c[i]; printf("%lld\\n",s); free(a); free(c); return 0; }\n',
    },
    pairs: [[1,0,2], [1,2,2], [5], [1,2,3,4,5], [5,4,3,2,1], [3,3,3,3], [1,3,2,2,1], [1,2,87,87,87,2,1], [1,6,10,8,7,3,2], [0,1,2,0], [29,51,87,87,72,12], [1,3,4,5,2], [0,0,0], [10,20,10,20], [5,1,2,3,1]],
    makeCase: a => { const n = a.length, c = Array(n).fill(1); for (let i = 1; i < n; i++) if (a[i] > a[i - 1]) c[i] = c[i - 1] + 1; for (let i = n - 2; i >= 0; i--) if (a[i] > a[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1); return { input: `${n}\n${a.join(' ')}\n`, output: `${c.reduce((u, v) => u + v, 0)}\n` }; },
    explanations: ['[2,1,2] sums to 5.', '[1,2,1] sums to 4.'],
  }),

  // 21. Mixed Patterns — Sliding Window Maximum (Monotonic Deque)
  buildAdvSpec({
    slug: 'sliding-window-maximum',
    title: 'Sliding Window Maximum',
    description: 'Given an integer array nums of length N and window size K, find the maximum element in every contiguous window of size K moving left to right in O(N) time.',
    inputFormat: 'Line 1: N. Line 2: N integers. Line 3: integer K.',
    outputFormat: 'N - K + 1 window maxima separated by single spaces.',
    constraints: ['1 <= K <= N <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    primaryTopicId: 'mixed-patterns', subtopicId: 'mixed-patterns.hashing-window', patternIds: ['deque'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; k=d[1+n]; dq=deque(); out=[]\nfor i,x in enumerate(a):\n    while dq and dq[0]<=i-k: dq.popleft()\n    while dq and a[dq[-1]]<=x: dq.pop()\n    dq.append(i)\n    if i>=k-1: out.append(a[dq[0]])\nprint(" ".join(map(str,out)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); int k=sc.nextInt(); ArrayDeque<Integer> dq=new ArrayDeque<>(); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ while(!dq.isEmpty()&&dq.peekFirst()<=i-k) dq.pollFirst(); while(!dq.isEmpty()&&a[dq.peekLast()]<=a[i]) dq.pollLast(); dq.addLast(i); if(i>=k-1){ if(sb.length()>0)sb.append(" "); sb.append(a[dq.peekFirst()]); } } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <deque>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; int k; cin>>k; deque<int> dq; bool f=true; for(int i=0;i<n;i++){ while(!dq.empty()&&dq.front()<=i-k) dq.pop_front(); while(!dq.empty()&&a[dq.back()]<=a[i]) dq.pop_back(); dq.push_back(i); if(i>=k-1){ if(!f)cout<<" "; cout<<a[dq.front()]; f=false; } } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); int k; scanf("%d",&k); int *dq=malloc(sizeof(int)*n), h=0,t=0,f=1; for(int i=0;i<n;i++){ while(h<t&&dq[h]<=i-k) h++; while(h<t&&a[dq[t-1]]<=a[i]) t--; dq[t++]=i; if(i>=k-1){ if(!f)putchar(\' \'); printf("%lld",a[dq[h]]); f=0; } } putchar(\'\\n\'); free(a); free(dq); return 0; }\n',
    },
    pairs: [[[1,3,-1,-3,5,3,6,7],3], [[1],1], [[1,-1],1], [[9,11],2], [[4,-2],2], [[7,6,5,4,3],3], [[1,2,3,4,5],2], [[5,5,5,5],2], [[-5,-4,-3,-2,-1],3], [[1000000000,-1000000000,1000000000],2], [[2,1,5,3,6,4,8],4], [[9,10,9,-7,-4,-8,2,-6],5], [[1,3,1,2,0,5],3], [[8,8,1,2,8],2], [[3,2,1],3]],
    makeCase: ([a, k]) => { const out = []; for (let i = 0; i <= a.length - k; i++) out.push(Math.max(...a.slice(i, i + k))); return { input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: `${out.join(' ')}\n` }; },
    explanations: ['Window maxima for K=3 are [3, 3, 5, 5, 6, 7].', 'Single element -> 1.'],
  }),

  // 22. Range Structures — Segment Tree Mutable Range Sum
  buildAdvSpec({
    slug: 'adv-seg-range-sum-mutable',
    title: 'Mutable Range Sum Queries (Segment Tree)',
    description: 'Given an array A of N integers and Q queries: `1 i val` (set A[i] = val, 0-based) and `2 l r` (print sum of A[l..r], 0-based inclusive). Print one answer line per type-2 query.',
    inputFormat: 'Line 1: N Q. Line 2: N integers. Next Q lines: `1 i val` or `2 l r`.',
    outputFormat: 'One line per type-2 query.',
    constraints: ['1 <= N, Q <= 5 * 10^4', '-10^9 <= A[i], val <= 10^9'],
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.segment-tree', patternIds: ['segment-tree'],
    sourceType: 'master_generated',
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,q=d[0],d[1]; tree=[0]*(2*n)\nfor i in range(n): tree[n+i]=d[2+i]\nfor i in range(n-1,0,-1): tree[i]=tree[2*i]+tree[2*i+1]\nout=[]; idx=2+n\nfor _ in range(q):\n    t,x,y=d[idx],d[idx+1],d[idx+2]; idx+=3\n    if t==1:\n        p=x+n; tree[p]=y\n        while p>1: tree[p>>1]=tree[p]+tree[p^1]; p>>=1\n    else:\n        l=x+n; r=y+n+1; s=0\n        while l<r:\n            if l&1: s+=tree[l]; l+=1\n            if r&1: r-=1; s+=tree[r]\n            l>>=1; r>>=1\n        out.append(str(s))\nprint("\\n".join(out))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), q=sc.nextInt(); long[] tr=new long[2*n]; for(int i=0;i<n;i++) tr[n+i]=sc.nextLong(); for(int i=n-1;i>0;i--) tr[i]=tr[2*i]+tr[2*i+1]; StringBuilder sb=new StringBuilder(); for(int k=0;k<q;k++){ int t=sc.nextInt(), x=sc.nextInt(); long y=sc.nextLong(); if(t==1){ int p=x+n; tr[p]=y; while(p>1){tr[p>>1]=tr[p]+tr[p^1]; p>>=1;} } else{ int l=x+n, r=(int)y+n+1; long s=0; while(l<r){ if((l&1)==1)s+=tr[l++]; if((r&1)==1)s+=tr[--r]; l>>=1; r>>=1; } sb.append(s).append("\\n"); } } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,q; cin>>n>>q; vector<long long> tr(2*n,0); for(int i=0;i<n;i++) cin>>tr[n+i]; for(int i=n-1;i>0;i--) tr[i]=tr[2*i]+tr[2*i+1]; while(q--){ int t,x; long long y; cin>>t>>x>>y; if(t==1){ int p=x+n; tr[p]=y; while(p>1){tr[p>>1]=tr[p]+tr[p^1]; p>>=1;} } else{ int l=x+n, r=(int)y+n+1; long long s=0; while(l<r){ if(l&1)s+=tr[l++]; if(r&1)s+=tr[--r]; l>>=1; r>>=1; } cout<<s<<"\\n"; } } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,q; if(scanf("%d %d",&n,&q)!=2) return 0; long long *tr=calloc(2*n,sizeof(long long)); for(int i=0;i<n;i++) scanf("%lld",&tr[n+i]); for(int i=n-1;i>0;i--) tr[i]=tr[2*i]+tr[2*i+1]; for(int k=0;k<q;k++){ int t,x; long long y; scanf("%d %d %lld",&t,&x,&y); if(t==1){ int p=x+n; tr[p]=y; while(p>1){tr[p>>1]=tr[p]+tr[p^1]; p>>=1;} } else{ int l=x+n, r=(int)y+n+1; long long s=0; while(l<r){ if(l&1)s+=tr[l++]; if(r&1)s+=tr[--r]; l>>=1; r>>=1; } printf("%lld\\n",s); } } free(tr); return 0; }\n',
    },
    pairs: [
      [[1,3,5], [[2,0,2],[1,1,2],[2,0,2]]],
      [[5], [[2,0,0],[1,0,-5],[2,0,0]]],
      [[1,2,3,4], [[2,1,3],[1,2,10],[2,1,3]]],
      [[-1,-2,-3,-4], [[2,0,3],[1,3,10],[2,2,3]]],
      [[10,20,30,40,50], [[1,0,0],[1,4,0],[2,0,4]]],
      [[0,0,0,0], [[2,0,3],[1,2,1000000000],[2,1,3]]],
      [[7,8,9], [[1,1,1],[2,0,1],[2,1,2]]],
      [[2,4,6,8], [[2,0,0],[2,3,3],[1,0,10],[2,0,3]]],
      [[1,1,1,1,1], [[2,0,4],[1,2,-4],[2,0,4]]],
      [[100,-100], [[2,0,1],[1,0,-100],[2,0,1]]],
      [[3,6,9,12], [[1,3,0],[2,2,3]]],
      [[5,10], [[2,0,1]]],
      [[9,8,7,6,5], [[1,0,1],[1,4,1],[2,0,4]]],
      [[1,2,3], [[1,1,20],[1,1,5],[2,0,2]]],
      [[-5,5,-5,5], [[2,0,3],[1,0,5],[2,0,1]]],
    ],
    makeCase: ([a, ops]) => { const b = [...a], out = []; for (const [t, x, y] of ops) { if (t === 1) b[x] = y; else out.push(b.slice(x, y + 1).reduce((u, v) => u + v, 0)); } return { input: `${a.length} ${ops.length}\n${a.join(' ')}\n${ops.map(o => o.join(' ')).join('\n')}\n`, output: `${out.join('\n')}\n` }; },
    explanations: ['Sum [0..2]=9; after setting A[1]=2 sum [0..2]=8.', 'Point update sets A[0]=-5 -> -5.'],
  }),

  // 23. Range Structures — Count Inversions via Fenwick Tree
  buildAdvSpec({
    slug: 'adv-fenwick-inversions',
    title: 'Count Array Inversions (Fenwick Tree)',
    description: 'Given an array of N integers, count the number of inversion pairs (i, j) such that i < j and A[i] > A[j] using a Fenwick Tree / merge-sort in O(N log N) time.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Total inversion count.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.fenwick-tree', patternIds: ['fenwick-tree', 'merge-sort'],
    sourceType: 'master_generated',
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; vals=sorted(set(a)); rk={v:i+1 for i,v in enumerate(vals)}\nm=len(vals); bit=[0]*(m+1); inv=0\nfor i in range(len(a)-1,-1,-1):\n    idx=rk[a[i]]; x=idx-1\n    while x>0: inv+=bit[x]; x-=x&-x\n    x=idx\n    while x<=m: bit[x]+=1; x+=x&-x\nprint(inv)\n',
      java: 'import java.util.*; public class Solution { static long inv=0; static void ms(long[] a,long[] t,int l,int r){ if(l>=r)return; int m=(l+r)>>>1; ms(a,t,l,m); ms(a,t,m+1,r); int i=l,j=m+1,k=l; while(i<=m&&j<=r){ if(a[i]<=a[j]) t[k++]=a[i++]; else{ inv+=(m-i+1); t[k++]=a[j++]; } } while(i<=m)t[k++]=a[i++]; while(j<=r)t[k++]=a[j++]; for(i=l;i<=r;i++)a[i]=t[i]; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n],t=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); ms(a,t,0,n-1); System.out.println(inv); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nlong long inv=0;\nvoid ms(vector<long long>& a,vector<long long>& t,int l,int r){ if(l>=r)return; int m=(l+r)/2; ms(a,t,l,m); ms(a,t,m+1,r); int i=l,j=m+1,k=l; while(i<=m&&j<=r){ if(a[i]<=a[j]) t[k++]=a[i++]; else{ inv+=(m-i+1); t[k++]=a[j++]; } } while(i<=m)t[k++]=a[i++]; while(j<=r)t[k++]=a[j++]; for(i=l;i<=r;i++)a[i]=t[i]; }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n),t(n); for(int i=0;i<n;i++) cin>>a[i]; ms(a,t,0,n-1); cout<<inv<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nlong long inv=0;\nvoid ms(long long*a,long long*t,int l,int r){ if(l>=r)return; int m=(l+r)/2; ms(a,t,l,m); ms(a,t,m+1,r); int i=l,j=m+1,k=l; while(i<=m&&j<=r){ if(a[i]<=a[j]) t[k++]=a[i++]; else{ inv+=(m-i+1); t[k++]=a[j++]; } } while(i<=m)t[k++]=a[i++]; while(j<=r)t[k++]=a[j++]; for(i=l;i<=r;i++)a[i]=t[i]; }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n), *t=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); ms(a,t,0,n-1); printf("%lld\\n",inv); free(a); free(t); return 0; }\n',
    },
    pairs: [[2,4,1,3,5], [1,2,3,4], [5,4,3,2,1], [7], [2,2,2,2], [-1,-5,0,-10], [8,4,2,1], [3,1,2], [1,20,6,4,5], [1000000000,-1000000000], [5,1,4,2,3], [0,1,0,1], [9,8,7,6,5,4], [2,1], [10,10,5,5]],
    makeCase: a => { let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) c++; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${c}\n` }; },
    explanations: ['Inversions are (2,1), (4,1), (4,3) -> 3.', 'Sorted ascending array has 0 inversions.'],
  }),

  // 24. Advanced Trees & Tries — Trie Insert and Prefix Count
  buildAdvSpec({
    slug: 'adv-trie-prefix-count',
    title: 'Trie Dictionary (Insert, Search, StartsWith)',
    description: 'Support Q Trie dictionary queries on lowercase English words: `ADD w`, `FIND w` (print TRUE/FALSE if exact word exists), and `PREF p` (count how many distinct inserted occurrences have prefix `p`). Note: duplicate `ADD w` increases prefix count only if `w` was not yet in the set.',
    inputFormat: 'Line 1: Q. Next Q lines: `ADD w`, `FIND w`, or `PREF p`.',
    outputFormat: 'One line per `FIND` (`TRUE`/`FALSE`) and `PREF` (integer count).',
    constraints: ['1 <= Q <= 10^4', '1 <= length(word) <= 50', 'lowercase English letters only'],
    primaryTopicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.trie', patternIds: ['prefix-search'],
    sourceType: 'master_generated',
    referenceSolutions: {
      python: 'import sys\nd=sys.stdin.read().splitlines(); q=int(d[0]); words=set(); pref={}; out=[]\nfor line in d[1:1+q]:\n    op,w=line.split()\n    if op=="ADD":\n        if w not in words:\n            words.add(w)\n            for i in range(1,len(w)+1): p=w[:i]; pref[p]=pref.get(p,0)+1\n    elif op=="FIND": out.append("TRUE" if w in words else "FALSE")\n    else: out.append(str(pref.get(w,0)))\nprint("\\n".join(out))\n',
      java: 'import java.io.*; import java.util.*; public class Solution { static class N { N[] c=new N[26]; int cnt; boolean end; } public static void main(String[] args) throws Exception { BufferedReader br=new BufferedReader(new InputStreamReader(System.in)); int q=Integer.parseInt(br.readLine().trim()); N root=new N(); StringBuilder sb=new StringBuilder(); for(int k=0;k<q;k++){ String[] p=br.readLine().trim().split(" "); String op=p[0], w=p[1]; if(op.equals("ADD")){ N u=root; boolean ex=true; for(char ch:w.toCharArray()){ if(u.c[ch-\'a\']==null){u.c[ch-\'a\']=new N(); ex=false;} u=u.c[ch-\'a\']; } if(!u.end){ u=root; for(char ch:w.toCharArray()){ u=u.c[ch-\'a\']; u.cnt++; } u.end=true; } } else if(op.equals("FIND")){ N u=root; for(char ch:w.toCharArray()){ if(u==null)break; u=u.c[ch-\'a\']; } sb.append(u!=null&&u.end?"TRUE":"FALSE").append("\\n"); } else{ N u=root; for(char ch:w.toCharArray()){ if(u==null)break; u=u.c[ch-\'a\']; } sb.append(u==null?0:u.cnt).append("\\n"); } } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <array>\n#include <string>\nusing namespace std;\nstruct Node { int c[26]{}; int cnt=0; bool end=false; };\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int q; cin>>q; vector<Node> tr(1); string op,w; while(q--){ cin>>op>>w; if(op=="ADD"){ int u=0; for(char ch:w){ int d=ch-\'a\'; if(!tr[u].c[d]){ tr[u].c[d]=tr.size(); tr.emplace_back(); } u=tr[u].c[d]; } if(!tr[u].end){ tr[u].end=true; int cur=0; for(char ch:w){ cur=tr[cur].c[ch-\'a\']; tr[cur].cnt++; } } } else if(op=="FIND"){ int u=0; for(char ch:w){ u=tr[u].c[ch-\'a\']; if(!u)break; } cout<<(u&&tr[u].end?"TRUE":"FALSE")<<"\\n"; } else{ int u=0; for(char ch:w){ u=tr[u].c[ch-\'a\']; if(!u)break; } cout<<(u?tr[u].cnt:0)<<"\\n"; } } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint nxt[50005][26], cnt[50005], endf[50005], nc=1;\nint main(void){ int q; if(scanf("%d",&q)!=1) return 0; char op[16], w[64]; for(int k=0;k<q;k++){ scanf("%15s %63s",op,w); if(op[0]==\'A\'){ int u=0; for(int i=0;w[i];i++){ int d=w[i]-\'a\'; if(!nxt[u][d]) nxt[u][d]=nc++; u=nxt[u][d]; } if(!endf[u]){ endf[u]=1; int cur=0; for(int i=0;w[i];i++){ cur=nxt[cur][w[i]-\'a\']; cnt[cur]++; } } } else if(op[0]==\'F\'){ int u=0; for(int i=0;w[i];i++){ u=nxt[u][w[i]-\'a\']; if(!u)break; } puts(u&&endf[u]?"TRUE":"FALSE"); } else{ int u=0; for(int i=0;w[i];i++){ u=nxt[u][w[i]-\'a\']; if(!u)break; } printf("%d\\n", u?cnt[u]:0); } } return 0; }\n',
    },
    pairs: [
      ['ADD apple','FIND apple','FIND app','PREF app','ADD app','FIND app','PREF app'],
      ['ADD apple','ADD apple','PREF a','FIND a'],
      ['FIND missing','PREF x'],
      ['ADD code','ADD coder','ADD coding','PREF cod','PREF code','FIND codes'],
      ['ADD alpha','ADD alpine','ADD beta','PREF al','PREF b','PREF c'],
      ['ADD z','FIND z','PREF z','ADD zz','PREF z'],
      ['ADD cat','ADD car','ADD cart','FIND car','PREF car','PREF ca'],
      ['ADD hello','ADD hell','ADD he','PREF he','PREF hel','FIND hello','FIND hell'],
      ['ADD binari','ADD binary','PREF binar','FIND binar'],
      ['ADD x','ADD xy','ADD xyz','PREF x','FIND xy'],
      ['ADD test','ADD testing','ADD tester','PREF test','FIND test'],
      ['ADD a','ADD b','ADD c','PREF d','FIND a'],
      ['ADD tree','ADD trie','PREF tr','FIND trie'],
      ['ADD sort','ADD search','PREF s','FIND sort'],
      ['ADD dp','ADD dsu','PREF d','FIND dp','FIND dfs'],
    ],
    makeCase: ops => {
      const words = new Set(), pref = new Map(), out = [];
      for (const line of ops) {
        const [op, w] = line.split(' ');
        if (op === 'ADD') { if (!words.has(w)) { words.add(w); for (let i = 1; i <= w.length; i++) { const p = w.slice(0, i); pref.set(p, (pref.get(p) || 0) + 1); } } }
        else if (op === 'FIND') out.push(words.has(w) ? 'TRUE' : 'FALSE');
        else out.push(pref.get(w) || 0);
      }
      return { input: `${ops.length}\n${ops.join('\n')}\n`, output: `${out.join('\n')}\n` };
    },
    explanations: ['"app" is a prefix of "apple" (count 1) before "app" is added (count 2).', 'Duplicate ADD apple does not double count prefix "a".'],
  }),

  // 25. DSU — Dynamic Component Size Queries
  buildAdvSpec({
    slug: 'adv-dsu-accounts-components',
    title: 'Dynamic Graph Components & Max Size (DSU)',
    description: 'Maintain N nodes 0..N-1 under Q operations: `UNION u v` (merge sets containing u and v) and `QUERY` (print two integers: current number of connected components and size of the largest component).',
    inputFormat: 'Line 1: N Q. Next Q lines: `UNION u v` or `QUERY`.',
    outputFormat: 'One line `components maxSize` per `QUERY`.',
    constraints: ['1 <= N, Q <= 5 * 10^4', '0 <= u, v < N'],
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-size', patternIds: ['connectivity'],
    sourceType: 'master_generated',
    referenceSolutions: {
      python: 'import sys\nd=sys.stdin.read().splitlines(); n,q=map(int,d[0].split()); p=list(range(n)); sz=[1]*n; comp=n; mx=1; out=[]\ndef find(x):\n    while p[x]!=x: p[x]=p[p[x]]; x=p[x]\n    return x\nfor line in d[1:1+q]:\n    pts=line.split()\n    if pts[0]=="UNION":\n        u,v=find(int(pts[1])),find(int(pts[2]))\n        if u!=v:\n            if sz[u]<sz[v]: u,v=v,u\n            p[v]=u; sz[u]+=sz[v]; comp-=1; mx=max(mx,sz[u])\n    else: out.append(f"{comp} {mx}")\nprint("\\n".join(out))\n',
      java: 'import java.io.*; import java.util.*; public class Solution { static int[] p, sz; static int find(int x){ while(p[x]!=x){p[x]=p[p[x]];x=p[x];} return x; } public static void main(String[] args) throws Exception { BufferedReader br=new BufferedReader(new InputStreamReader(System.in)); String[] h=br.readLine().trim().split(" "); int n=Integer.parseInt(h[0]), q=Integer.parseInt(h[1]); p=new int[n]; sz=new int[n]; for(int i=0;i<n;i++){p[i]=i;sz[i]=1;} int comp=n,mx=1; StringBuilder sb=new StringBuilder(); for(int k=0;k<q;k++){ String[] pts=br.readLine().trim().split(" "); if(pts[0].equals("UNION")){ int u=find(Integer.parseInt(pts[1])), v=find(Integer.parseInt(pts[2])); if(u!=v){ if(sz[u]<sz[v]){int t=u;u=v;v=t;} p[v]=u; sz[u]+=sz[v]; comp--; mx=Math.max(mx,sz[u]); } } else sb.append(comp).append(" ").append(mx).append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint findp(vector<int>& p,int x){ while(p[x]!=x){p[x]=p[p[x]];x=p[x];} return x; }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,q; cin>>n>>q; vector<int> p(n),sz(n,1); for(int i=0;i<n;i++)p[i]=i; int comp=n,mx=1; string op; while(q--){ cin>>op; if(op=="UNION"){ int u,v; cin>>u>>v; u=findp(p,u); v=findp(p,v); if(u!=v){ if(sz[u]<sz[v])swap(u,v); p[v]=u; sz[u]+=sz[v]; comp--; mx=max(mx,sz[u]); } } else cout<<comp<<" "<<mx<<"\\n"; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint findp(int*p,int x){ while(p[x]!=x){p[x]=p[p[x]];x=p[x];} return x; }\nint main(void){ int n,q; if(scanf("%d %d",&n,&q)!=2) return 0; int *p=malloc(sizeof(int)*n), *sz=malloc(sizeof(int)*n); for(int i=0;i<n;i++){p[i]=i;sz[i]=1;} int comp=n,mx=1; char op[16]; for(int k=0;k<q;k++){ scanf("%15s",op); if(op[0]==\'U\'){ int u,v; scanf("%d %d",&u,&v); u=findp(p,u); v=findp(p,v); if(u!=v){ if(sz[u]<sz[v]){int t=u;u=v;v=t;} p[v]=u; sz[u]+=sz[v]; comp--; if(sz[u]>mx)mx=sz[u]; } } else printf("%d %d\\n",comp,mx); } free(p); free(sz); return 0; }\n',
    },
    pairs: [
      [5, ['QUERY','UNION 0 1','QUERY','UNION 1 2','QUERY','UNION 3 4','UNION 2 3','QUERY']],
      [1, ['QUERY','UNION 0 0','QUERY']],
      [4, ['UNION 0 1','UNION 0 1','QUERY']],
      [3, ['QUERY','UNION 0 2','QUERY','UNION 1 2','QUERY']],
      [6, ['UNION 0 1','UNION 2 3','UNION 4 5','QUERY','UNION 1 3','QUERY']],
      [2, ['UNION 0 1','QUERY']],
      [4, ['UNION 1 2','UNION 2 3','QUERY','UNION 0 1','QUERY']],
      [5, ['UNION 0 4','QUERY','UNION 1 3','QUERY','UNION 0 3','QUERY']],
      [3, ['UNION 0 1','UNION 0 1','UNION 1 0','QUERY']],
      [4, ['QUERY','UNION 0 1','UNION 2 3','QUERY']],
      [5, ['UNION 0 1','UNION 1 2','UNION 2 3','UNION 3 4','QUERY']],
      [2, ['QUERY','UNION 1 0','QUERY']],
      [4, ['UNION 3 2','UNION 2 1','QUERY']],
      [3, ['UNION 0 0','UNION 1 1','QUERY']],
      [6, ['UNION 0 5','UNION 1 4','UNION 2 3','UNION 0 1','QUERY']],
    ],
    makeCase: ([n, ops]) => {
      const p = Array.from({ length: n }, (_, i) => i), sz = Array(n).fill(1);
      const find = x => (p[x] === x ? x : (p[x] = find(p[x])));
      let comp = n, mx = 1; const out = [];
      for (const line of ops) {
        const pts = line.split(' ');
        if (pts[0] === 'UNION') { let u = find(Number(pts[1])), v = find(Number(pts[2])); if (u !== v) { if (sz[u] < sz[v]) [u, v] = [v, u]; p[v] = u; sz[u] += sz[v]; comp--; mx = Math.max(mx, sz[u]); } }
        else out.push(`${comp} ${mx}`);
      }
      return { input: `${n} ${ops.length}\n${ops.join('\n')}\n`, output: `${out.join('\n')}\n` };
    },
    explanations: ['Starts with 5 singletons; merges drop components from 5->4->3->1.', 'Self-union keeps 1 component of size 1.'],
  }),
];

module.exports = { advancedCoreBatch1 };
