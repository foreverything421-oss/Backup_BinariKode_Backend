// Advanced Legacy Repair Batch 2 (26 four-language DSA problems)
// Resolves ALL 26 remaining Advanced legacy-matched named requirements across DP, Advanced Graphs, DSU,
// Bit Manipulation, Range Structures, Advanced Greedy, and Mixed Patterns.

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
  primaryTopicId, subtopicId, patternIds,
  difficultyScore = 8, estimatedTimeMinutes = 35,
  usage = ['core-learning'], pool = 'public_practice',
  sourceType = 'master_curated',
  referenceSolutions, extraWrongSolutions, pairs, makeCase, explanations,
  hints = ['Check 64-bit integer overflow and modulo arithmetic.', 'Verify edge cases such as single-element, empty, or disconnected inputs.'],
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
    originReference: `batches/advancedLegacyRepairBatch2.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:advancedLegacyRepairBatch2.v1.js#${slug}`,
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
      input: tc.input, output: tc.expectedOutput, explanation: explanations[i] || 'Verify example.',
    })),
    hints,
    starterCode: fourLangStarters(title),
    referenceLanguage: 'python',
    referenceSolution: referenceSolutions.python,
    referenceSolutions: { ...referenceSolutions, version: 1 },
    ...(extraWrongSolutions ? { extraWrongSolutions } : {}),
    testCases,
  };
};

// Deterministic PRNG for reproducible stress test inputs
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s; };
}

const advancedLegacyRepairBatch2 = [
  // 1. DP: Unique Paths II
  buildAdvSpec({
    slug: 'unique-paths-ii',
    title: 'Unique Paths II (Grid With Obstacles)',
    description: 'Given an R x C grid where 0 = empty cell and 1 = obstacle, count the number of unique paths from (0, 0) to (R-1, C-1) moving only right or down.',
    inputFormat: 'Line 1: R C. Next R lines: C binary integers.',
    outputFormat: '64-bit integer path count.',
    constraints: ['1 <= R, C <= 60'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['tabulation'],
    difficultyScore: 6,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1]; dp=[0]*c; dp[0]=1\nfor i in range(r):\n    for j in range(c):\n        if d[2+i*c+j]==1: dp[j]=0\n        elif j>0: dp[j]+=dp[j-1]\nprint(dp[-1])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int r=sc.nextInt(),c=sc.nextInt(); long[] dp=new long[c]; dp[0]=1; for(int i=0;i<r;i++)for(int j=0;j<c;j++){int v=sc.nextInt();if(v==1)dp[j]=0;else if(j>0)dp[j]+=dp[j-1];} System.out.println(dp[c-1]); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int r,c,v; cin>>r>>c; vector<long long> dp(c,0); dp[0]=1; for(int i=0;i<r;i++)for(int j=0;j<c;j++){cin>>v;if(v==1)dp[j]=0;else if(j>0)dp[j]+=dp[j-1];} cout<<dp[c-1]<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long dp[65];\nint main(void){ int r,c,v; if(scanf("%d %d",&r,&c)!=2)return 0; dp[0]=1; for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&v);if(v==1)dp[j]=0;else if(j>0)dp[j]+=dp[j-1];} printf("%lld\\n",dp[c-1]); return 0; }\n',
    },
    extraWrongSolutions: {
      python: [{ name: 'ignore_start_obstacle', code: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1]; dp=[1]*c\nfor i in range(r):\n    for j in range(c):\n        if d[2+i*c+j]==1: dp[j]=0\n        elif j>0: dp[j]+=dp[j-1]\nprint(dp[-1])\n' }],
    },
    pairs: [
      [[0,0,0],[0,1,0],[0,0,0]], [[0,1],[0,0]], [[1,0],[0,0]], [[0,0],[0,1]], [[0]], [[1]],
      [[0,0,0,0],[0,0,0,0],[0,0,0,0]], [[0,1,0],[0,1,0],[0,0,0]], [[0,0,0],[1,1,1],[0,0,0]],
      [[0,0],[1,0]], [[0,1],[1,0]], [[0,0,0,0]], [[0],[0],[1],[0]], [[0,0,1],[0,0,0],[1,0,0]],
      [[0,0,0,0,0],[0,1,0,1,0],[0,0,0,0,0]], [[0,0,0],[0,0,1],[0,1,0]],
      [[0,0,0,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]], Array.from({length:10},()=>Array(10).fill(0)),
      [[0,0,0,0,0],[0,0,0,0,0],[0,0,1,0,0],[0,0,0,0,0]], Array.from({length:12},()=>Array(12).fill(0)),
    ],
    makeCase: g => { const r = g.length, c = g[0].length, dp = Array(c).fill(0n); dp[0] = 1n; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) { if (g[i][j] === 1) dp[j] = 0n; else if (j > 0) dp[j] += dp[j - 1]; } return { input: `${r} ${c}\n${g.map(row => row.join(' ')).join('\n')}\n`, output: `${dp[c - 1]}\n` }; },
    explanations: ['2 paths around center obstacle.', '1 path down then right.'],
  }),

  // 2. DP: Longest Palindromic Subsequence
  buildAdvSpec({
    slug: 'longest-palindromic-subsequence',
    title: 'Longest Palindromic Subsequence',
    description: 'Given a lowercase string S, find the length of the longest palindromic subsequence in S.',
    inputFormat: 'Single lowercase string S.',
    outputFormat: 'Integer length.',
    constraints: ['1 <= |S| <= 1000'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.subsequence-dp', patternIds: ['tabulation'],
    difficultyScore: 7,
    referenceSolutions: {
      python: 's=input().strip(); n=len(s); dp=[0]*n\nfor i in range(n-1,-1,-1):\n    ndp=[0]*n; ndp[i]=1\n    for j in range(i+1,n):\n        ndp[j]=2+dp[j-1] if s[i]==s[j] else max(dp[j],ndp[j-1])\n    dp=ndp\nprint(dp[-1])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int n=s.length(); int[] dp=new int[n]; for(int i=n-1;i>=0;i--){ int[] ndp=new int[n]; ndp[i]=1; for(int j=i+1;j<n;j++) ndp[j]=(s.charAt(i)==s.charAt(j))?2+dp[j-1]:Math.max(dp[j],ndp[j-1]); dp=ndp; } System.out.println(dp[n-1]); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ string s; cin>>s; int n=s.size(); vector<int> dp(n,0),ndp(n,0); for(int i=n-1;i>=0;i--){ fill(ndp.begin(),ndp.end(),0); ndp[i]=1; for(int j=i+1;j<n;j++) ndp[j]=(s[i]==s[j])?2+dp[j-1]:max(dp[j],ndp[j-1]); swap(dp,ndp); } cout<<dp[n-1]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[1005]; int dp[1005],ndp[1005];\nint main(void){ if(scanf("%1000s",s)!=1)return 0; int n=strlen(s); for(int i=n-1;i>=0;i--){ memset(ndp,0,sizeof(int)*n); ndp[i]=1; for(int j=i+1;j<n;j++){ int a=dp[j],b=ndp[j-1]; ndp[j]=(s[i]==s[j])?2+dp[j-1]:(a>b?a:b); } memcpy(dp,ndp,sizeof(int)*n); } printf("%d\\n",dp[n-1]); return 0; }\n',
    },
    pairs: ['bbbab','cbbd','a','ab','aa','abcde','agbdba','character','racecar','abacaba','mississippi','zzazz','abcdcb','xyxyxy','binarikode','leetcode','aaaaaaaa','abcdefed','abba','abcda'],
    makeCase: s => { const n = s.length; let dp = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { const ndp = Array(n).fill(0); ndp[i] = 1; for (let j = i + 1; j < n; j++) ndp[j] = s[i] === s[j] ? 2 + dp[j - 1] : Math.max(dp[j], ndp[j - 1]); dp = ndp; } return { input: `${s}\n`, output: `${dp[n - 1]}\n` }; },
    explanations: ['"bbbb" has length 4.', '"bb" has length 2.'],
  }),

  // 3. DP: Maximum Product Subarray
  buildAdvSpec({
    slug: 'maximum-product-subarray',
    title: 'Maximum Product Subarray',
    description: 'Given an integer array nums of length N, find the contiguous non-empty subarray that has the largest product and print the product.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: '64-bit integer maximum product.',
    constraints: ['1 <= N <= 10^4', '-10 <= nums[i] <= 10'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; mx=mn=ans=a[0]\nfor x in a[1:]:\n    if x<0: mx,mn=mn,mx\n    mx=max(x,mx*x); mn=min(x,mn*x); ans=max(ans,mx)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long mx=sc.nextLong(),mn=mx,ans=mx; for(int i=1;i<n;i++){ long x=sc.nextLong(); if(x<0){long t=mx;mx=mn;mn=t;} mx=Math.max(x,mx*x); mn=Math.min(x,mn*x); ans=Math.max(ans,mx); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long x,mx,mn,ans; cin>>mx; mn=ans=mx; for(int i=1;i<n;i++){ cin>>x; if(x<0)swap(mx,mn); mx=max(x,mx*x); mn=min(x,mn*x); ans=max(ans,mx); } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long x,mx,mn,ans; scanf("%lld",&mx); mn=ans=mx; for(int i=1;i<n;i++){ scanf("%lld",&x); if(x<0){long long t=mx;mx=mn;mn=t;} long long a=mx*x,b=mn*x; mx=x>a?x:a; mn=x<b?x:b; if(mx>ans)ans=mx; } printf("%lld\\n",ans); return 0; }\n',
    },
    extraWrongSolutions: {
      python: [{ name: 'kadane_without_min', code: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; cur=ans=a[0]\nfor x in a[1:]: cur=max(x,cur*x); ans=max(ans,cur)\nprint(ans)\n' }],
    },
    pairs: [[2,3,-2,4], [-2,0,-1], [-2], [0], [-2,3,-4], [2,-5,-2,-4,3], [-1,-2,-9,-6], [0,2], [-3,0,1,-2], [1,2,3,4], [-1,-1], [3,-1,4], [1,0,-1,2,3,-5,-2], [10,-10,10,-10], [0,0,0], [-4,-3,-2], [2,-1,1,1], [6,-3,-10,0,2], [1,2,-3,4,-5], [2,2,2,-2,-2]],
    makeCase: a => { let mx = BigInt(a[0]), mn = mx, ans = mx; for (let i = 1; i < a.length; i++) { const x = BigInt(a[i]); if (x < 0n) [mx, mn] = [mn, mx]; mx = x > mx * x ? x : mx * x; mn = x < mn * x ? x : mn * x; if (mx > ans) ans = mx; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['[2,3] gives product 6.', '[-2,0,-1] max is 0.'],
  }),

  // 4. DP: Best Time to Buy and Sell Stock with Cooldown
  buildAdvSpec({
    slug: 'best-time-to-buy-and-sell-stock-with-cooldown',
    title: 'Stock Profit With 1-Day Cooldown',
    description: 'Given daily stock prices of length N, maximize total profit with unlimited transactions subject to a 1-day cooldown after selling.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: '64-bit integer maximum profit.',
    constraints: ['1 <= N <= 10^5', '0 <= prices[i] <= 10^5'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.stock-dp', patternIds: ['state-transition'],
    difficultyScore: 7,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; hold,sold,rest=-10**18,0,0\nfor p in a: hold,sold,rest=max(hold,rest-p),hold+p,max(rest,sold)\nprint(max(sold,rest))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long hold=-1000000000000000L,sold=0,rest=0; for(int i=0;i<n;i++){ long p=sc.nextLong(),nh=Math.max(hold,rest-p),ns=hold+p,nr=Math.max(rest,sold); hold=nh;sold=ns;rest=nr; } System.out.println(Math.max(sold,rest)); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long p,hold=-1000000000000000LL,sold=0,rest=0; for(int i=0;i<n;i++){ cin>>p; long long nh=max(hold,rest-p),ns=hold+p,nr=max(rest,sold); hold=nh;sold=ns;rest=nr; } cout<<max(sold,rest)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long p,hold=-1000000000000000LL,sold=0,rest=0; for(int i=0;i<n;i++){ scanf("%lld",&p); long long nh=hold>(rest-p)?hold:(rest-p),ns=hold+p,nr=rest>sold?rest:sold; hold=nh;sold=ns;rest=nr; } printf("%lld\\n",sold>rest?sold:rest); return 0; }\n',
    },
    pairs: [[1,2,3,0,2], [1], [1,2], [2,1], [5,4,3,2,1], [1,2,3,4,5], [2,1,4], [6,1,3,2,4,7], [1,4,2], [3,2,6,5,0,3], [0,0,0], [10,20,10,20], [1,5,2,8], [7,1,5,3,6,4], [100,1,100], [5,1,2,10], [2,4,1,7], [3,3,5,0,0,3,1,4], [1,2,0,2,3], [9,1,2,3,4]],
    makeCase: a => { let hold = -1e15, sold = 0, rest = 0; for (const p of a) { const nh = Math.max(hold, rest - p), ns = hold + p, nr = Math.max(rest, sold); hold = nh; sold = ns; rest = nr; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${Math.max(sold, rest)}\n` }; },
    explanations: ['Buy@1, sell@2, cooldown, buy@0, sell@2 -> profit 3.', 'Single day -> 0 profit.'],
  }),

  // 5. DP: Best Time to Buy and Sell Stock with Transaction Fee
  buildAdvSpec({
    slug: 'best-time-to-buy-and-sell-stock-with-transaction-fee',
    title: 'Stock Profit With Transaction Fee',
    description: 'Given daily stock prices of length N and integer transaction fee, maximize total profit where each sell pays `fee`.',
    inputFormat: 'Line 1: N fee. Line 2: N integers.',
    outputFormat: '64-bit integer maximum profit.',
    constraints: ['1 <= N <= 10^5', '0 <= fee, prices[i] <= 10^5'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.stock-dp', patternIds: ['state-transition'],
    difficultyScore: 7,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,fee=d[0],d[1]; cash,hold=0,-d[2]\nfor p in d[3:2+n]: cash,hold=max(cash,hold+p-fee),max(hold,cash-p)\nprint(cash)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long fee=sc.nextLong(),cash=0,hold=-sc.nextLong(); for(int i=1;i<n;i++){ long p=sc.nextLong(),nc=Math.max(cash,hold+p-fee),nh=Math.max(hold,cash-p); cash=nc;hold=nh; } System.out.println(cash); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long fee,p0,cash=0,hold; cin>>n>>fee>>p0; hold=-p0; for(int i=1;i<n;i++){ long long p; cin>>p; long long nc=max(cash,hold+p-fee),nh=max(hold,cash-p); cash=nc;hold=nh; } cout<<cash<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; long long fee,p0; if(scanf("%d %lld %lld",&n,&fee,&p0)!=3)return 0; long long cash=0,hold=-p0; for(int i=1;i<n;i++){ long long p; scanf("%lld",&p); long long nc=cash>(hold+p-fee)?cash:(hold+p-fee), nh=hold>(cash-p)?hold:(cash-p); cash=nc;hold=nh; } printf("%lld\\n",cash); return 0; }\n',
    },
    pairs: [
      [[1,3,2,8,4,9], 2], [[1,3,7,5,10,3], 3], [[5], 2], [[1,5], 4], [[1,5], 5],
      [[9,8,7], 1], [[1,10,2,10], 0], [[1,10,2,10], 5], [[2,2,2], 1], [[1,4,6,2,8,3,10,14], 3],
      [[4,5,2,4,3,3,1,2,5,4], 1], [[1,2,3,4,5], 1], [[10,1,10], 2], [[1,3,2,8], 10], [[100,200], 50],
    ],
    makeCase: ([a, fee]) => { let cash = 0, hold = -a[0]; for (let i = 1; i < a.length; i++) { const nc = Math.max(cash, hold + a[i] - fee), nh = Math.max(hold, cash - a[i]); cash = nc; hold = nh; } return { input: `${a.length} ${fee}\n${a.join(' ')}\n`, output: `${cash}\n` }; },
    explanations: ['(8-1-2) + (9-4-2) = 8.', 'Buy@1, sell@10 with fee 3 -> 6.'],
  }),

  // 6. DP: Distinct Subsequences
  buildAdvSpec({
    slug: 'distinct-subsequences',
    title: 'Distinct Subsequences Modulo 10^9 + 7',
    description: 'Given strings S and T, count the number of distinct subsequences of S that equal T, modulo 10^9 + 7.',
    inputFormat: 'Line 1: S. Line 2: T.',
    outputFormat: 'Integer count modulo 1000000007.',
    constraints: ['1 <= |S|, |T| <= 1000'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['tabulation'],
    referenceSolutions: {
      python: 'MOD=1000000007\ns=input().strip(); t=input().strip(); m=len(t); dp=[1]+[0]*m\nfor ch in s:\n    for j in range(m,0,-1):\n        if ch==t[j-1]: dp[j]=(dp[j]+dp[j-1])%MOD\nprint(dp[m])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ final long MOD=1000000007L; Scanner sc=new Scanner(System.in); String s=sc.next(),t=sc.next(); int m=t.length(); long[] dp=new long[m+1]; dp[0]=1; for(int i=0;i<s.length();i++){ char ch=s.charAt(i); for(int j=m;j>=1;j--)if(ch==t.charAt(j-1))dp[j]=(dp[j]+dp[j-1])%MOD; } System.out.println(dp[m]); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){ const long long MOD=1000000007LL; string s,t; cin>>s>>t; int m=t.size(); vector<long long> dp(m+1,0); dp[0]=1; for(char ch:s)for(int j=m;j>=1;j--)if(ch==t[j-1])dp[j]=(dp[j]+dp[j-1])%MOD; cout<<dp[m]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[1005],t[1005]; long long dp[1005];\nint main(void){ const long long MOD=1000000007LL; if(scanf("%1000s %1000s",s,t)!=2)return 0; int n=strlen(s),m=strlen(t); dp[0]=1; for(int i=0;i<n;i++)for(int j=m;j>=1;j--)if(s[i]==t[j-1])dp[j]=(dp[j]+dp[j-1])%MOD; printf("%lld\\n",dp[m]); return 0; }\n',
    },
    pairs: [
      ['rabbbit','rabbit'], ['babgbag','bag'], ['a','a'], ['a','b'], ['aaaa','aa'],
      ['abc','abcd'], ['abcde','ace'], ['aaaabbbb','ab'], ['banana','ban'], ['mississippi','ss'],
      ['ababa','aba'], ['zzzz','z'], ['abcdef','fed'], ['xxyyzz','xyz'], ['aaaaaaaaaa','aaaaa'],
    ],
    makeCase: ([s, t]) => { const MOD = 1000000007n, dp = Array(t.length + 1).fill(0n); dp[0] = 1n; for (const ch of s) for (let j = t.length; j >= 1; j--) if (ch === t[j - 1]) dp[j] = (dp[j] + dp[j - 1]) % MOD; return { input: `${s}\n${t}\n`, output: `${dp[t.length]}\n` }; },
    explanations: ['3 ways to choose "rabbit" from "rabbbit".', '5 ways to choose "bag" from "babgbag".'],
  }),

  // 7. DP: Burst Balloons
  buildAdvSpec({
    slug: 'burst-balloons',
    title: 'Burst Balloons (Interval DP)',
    description: 'Given N balloons with values nums[0..N-1], bursting balloon i earns nums[left]*nums[i]*nums[right] coins (out-of-bounds treated as 1). Print the maximum coins obtainable.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: '64-bit integer maximum coins.',
    constraints: ['1 <= N <= 120', '0 <= nums[i] <= 100'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.interval-dp', patternIds: ['tabulation'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=[1]+d[1:1+d[0]]+[1]; n=len(a); dp=[[0]*n for _ in range(n)]\nfor ln in range(2,n):\n    for l in range(0,n-ln):\n        r=l+ln; best=0\n        for k in range(l+1,r): best=max(best,dp[l][k]+dp[k][r]+a[l]*a[k]*a[r])\n        dp[l][r]=best\nprint(dp[0][n-1])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int m=sc.nextInt(); long[] a=new long[m+2]; a[0]=a[m+1]=1; for(int i=1;i<=m;i++)a[i]=sc.nextLong(); int n=m+2; long[][] dp=new long[n][n]; for(int ln=2;ln<n;ln++)for(int l=0;l+ln<n;l++){ int r=l+ln; long best=0; for(int k=l+1;k<r;k++)best=Math.max(best,dp[l][k]+dp[k][r]+a[l]*a[k]*a[r]); dp[l][r]=best; } System.out.println(dp[0][n-1]); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ int m; cin>>m; int n=m+2; vector<long long> a(n,1); for(int i=1;i<=m;i++)cin>>a[i]; vector<vector<long long>> dp(n,vector<long long>(n,0)); for(int ln=2;ln<n;ln++)for(int l=0;l+ln<n;l++){int r=l+ln; long long b=0; for(int k=l+1;k<r;k++)b=max(b,dp[l][k]+dp[k][r]+a[l]*a[k]*a[r]); dp[l][r]=b;} cout<<dp[0][n-1]<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long a[130],dp[130][130];\nint main(void){ int m; if(scanf("%d",&m)!=1)return 0; int n=m+2; a[0]=a[n-1]=1; for(int i=1;i<=m;i++)scanf("%lld",&a[i]); for(int ln=2;ln<n;ln++)for(int l=0;l+ln<n;l++){int r=l+ln; long long b=0; for(int k=l+1;k<r;k++){long long v=dp[l][k]+dp[k][r]+a[l]*a[k]*a[r];if(v>b)b=v;} dp[l][r]=b;} printf("%lld\\n",dp[0][n-1]); return 0; }\n',
    },
    pairs: [[3,1,5,8], [1,5], [7], [0], [0,0], [9,76,64,21], [1,2,3,4], [5,5,5,5], [10,20,30], [1,0,1], [2,4,6,8,10], [8,2,6,8,9,8,1,4,1,5], [100], [100,100], [3,5,2,7,1]],
    makeCase: arr => { const a = [1, ...arr, 1], n = a.length, dp = Array.from({ length: n }, () => Array(n).fill(0)); for (let ln = 2; ln < n; ln++) for (let l = 0; l + ln < n; l++) { const r = l + ln; let b = 0; for (let k = l + 1; k < r; k++) b = Math.max(b, dp[l][k] + dp[k][r] + a[l] * a[k] * a[r]); dp[l][r] = b; } return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${dp[0][n - 1]}\n` }; },
    explanations: ['Optimal burst order yields 167.', 'Burst 1 then 5 -> 5 + 5 = 10.'],
  }),

  // 8. DP: Palindrome Partitioning II
  buildAdvSpec({
    slug: 'palindrome-partitioning-ii',
    title: 'Minimum Cuts for Palindrome Partitioning',
    description: 'Given a lowercase string S, find the minimum number of cuts needed to partition S such that every resulting substring is a palindrome.',
    inputFormat: 'Single string S.',
    outputFormat: 'Minimum integer cuts.',
    constraints: ['1 <= |S| <= 1000'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.interval-dp', patternIds: ['palindrome'],
    referenceSolutions: {
      python: 's=input().strip(); n=len(s); dp=[i-1 for i in range(n+1)]\nfor c in range(n):\n    for l,r in ((c,c),(c,c+1)):\n        while l>=0 and r<n and s[l]==s[r]: dp[r+1]=min(dp[r+1],dp[l]+1); l-=1; r+=1\nprint(dp[n])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int n=s.length(); int[] dp=new int[n+1]; for(int i=0;i<=n;i++)dp[i]=i-1; for(int c=0;c<n;c++){ for(int p=0;p<2;p++){int l=c,r=c+p; while(l>=0&&r<n&&s.charAt(l)==s.charAt(r)){dp[r+1]=Math.min(dp[r+1],dp[l]+1);l--;r++;}} } System.out.println(dp[n]); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ string s; cin>>s; int n=s.size(); vector<int> dp(n+1); for(int i=0;i<=n;i++)dp[i]=i-1; for(int c=0;c<n;c++)for(int p=0;p<2;p++){int l=c,r=c+p;while(l>=0&&r<n&&s[l]==s[r]){dp[r+1]=min(dp[r+1],dp[l]+1);l--;r++;}} cout<<dp[n]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[1005]; int dp[1005];\nint main(void){ if(scanf("%1000s",s)!=1)return 0; int n=strlen(s); for(int i=0;i<=n;i++)dp[i]=i-1; for(int c=0;c<n;c++)for(int p=0;p<2;p++){int l=c,r=c+p;while(l>=0&&r<n&&s[l]==s[r]){if(dp[l]+1<dp[r+1])dp[r+1]=dp[l]+1;l--;r++;}} printf("%d\\n",dp[n]); return 0; }\n',
    },
    pairs: ['aab','a','ab','aa','aba','ababbbabbababa','racecar','abcde','aabbcc','noon','abbab','abcba','zzzz','cdd','xyxy'],
    makeCase: s => { const n = s.length, dp = Array.from({ length: n + 1 }, (_, i) => i - 1); for (let c = 0; c < n; c++) for (const [sl, sr] of [[c, c], [c, c + 1]]) { let l = sl, r = sr; while (l >= 0 && r < n && s[l] === s[r]) { dp[r + 1] = Math.min(dp[r + 1], dp[l] + 1); l--; r++; } } return { input: `${s}\n`, output: `${dp[n]}\n` }; },
    explanations: ['"aa | b" uses 1 cut.', 'Single char needs 0 cuts.'],
  }),

  // 9. DP: Interleaving String
  buildAdvSpec({
    slug: 'interleaving-string',
    title: 'Interleaving String',
    description: 'Given non-empty strings S1, S2, and S3, print "true" if S3 can be formed by interleaving characters of S1 and S2 while preserving each string\'s relative order, else "false".',
    inputFormat: 'Three lines: S1, S2, S3.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |S1|, |S2| <= 200', '1 <= |S3| <= 400'],
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', patternIds: ['tabulation'],
    difficultyScore: 7,
    referenceSolutions: {
      python: 'a=input().strip(); b=input().strip(); c=input().strip()\nif len(a)+len(b)!=len(c): print("false"); raise SystemExit\ndp=[False]*(len(b)+1); dp[0]=True\nfor j in range(1,len(b)+1): dp[j]=dp[j-1] and b[j-1]==c[j-1]\nfor i in range(1,len(a)+1):\n    dp[0]=dp[0] and a[i-1]==c[i-1]\n    for j in range(1,len(b)+1): dp[j]=(dp[j] and a[i-1]==c[i+j-1]) or (dp[j-1] and b[j-1]==c[i+j-1])\nprint("true" if dp[-1] else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String a=sc.next(),b=sc.next(),c=sc.next(); if(a.length()+b.length()!=c.length()){System.out.println("false");return;} int m=b.length(); boolean[] dp=new boolean[m+1]; dp[0]=true; for(int j=1;j<=m;j++)dp[j]=dp[j-1]&&b.charAt(j-1)==c.charAt(j-1); for(int i=1;i<=a.length();i++){ dp[0]=dp[0]&&a.charAt(i-1)==c.charAt(i-1); for(int j=1;j<=m;j++)dp[j]=(dp[j]&&a.charAt(i-1)==c.charAt(i+j-1))||(dp[j-1]&&b.charAt(j-1)==c.charAt(i+j-1)); } System.out.println(dp[m]?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){ string a,b,c; cin>>a>>b>>c; if(a.size()+b.size()!=c.size()){cout<<"false\\n";return 0;} int n=a.size(),m=b.size(); vector<bool> dp(m+1,false); dp[0]=true; for(int j=1;j<=m;j++)dp[j]=dp[j-1]&&b[j-1]==c[j-1]; for(int i=1;i<=n;i++){ dp[0]=dp[0]&&a[i-1]==c[i-1]; for(int j=1;j<=m;j++)dp[j]=(dp[j]&&a[i-1]==c[i+j-1])||(dp[j-1]&&b[j-1]==c[i+j-1]); } cout<<(dp[m]?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar a[205],b[205],c[410]; int dp[205];\nint main(void){ if(scanf("%200s %200s %405s",a,b,c)!=3)return 0; int n=strlen(a),m=strlen(b),k=strlen(c); if(n+m!=k){puts("false");return 0;} dp[0]=1; for(int j=1;j<=m;j++)dp[j]=dp[j-1]&&b[j-1]==c[j-1]; for(int i=1;i<=n;i++){ dp[0]=dp[0]&&a[i-1]==c[i-1]; for(int j=1;j<=m;j++)dp[j]=(dp[j]&&a[i-1]==c[i+j-1])||(dp[j-1]&&b[j-1]==c[i+j-1]); } puts(dp[m]?"true":"false"); return 0; }\n',
    },
    pairs: [
      ['aabcc','dbbca','aadbbcbcac'], ['aabcc','dbbca','aadbbbaccc'], ['a','b','ab'],
      ['a','b','ba'], ['a','b','abc'], ['abc','def','adbecf'], ['abc','def','abdecf'],
      ['ab','cd','cdab'], ['aa','ab','aaba'], ['aa','ab','abaa'], ['x','y','z'],
      ['aaa','aaa','aaaaaa'], ['abc','abc','aabbcc'], ['abc','def','fedcba'], ['db','b','cbb'],
    ],
    makeCase: ([a, b, c]) => {
      if (a.length + b.length !== c.length) return { input: `${a}\n${b}\n${c}\n`, output: 'false\n' };
      const dp = Array(b.length + 1).fill(false); dp[0] = true;
      for (let j = 1; j <= b.length; j++) dp[j] = dp[j - 1] && b[j - 1] === c[j - 1];
      for (let i = 1; i <= a.length; i++) { dp[0] = dp[0] && a[i - 1] === c[i - 1]; for (let j = 1; j <= b.length; j++) dp[j] = (dp[j] && a[i - 1] === c[i + j - 1]) || (dp[j - 1] && b[j - 1] === c[i + j - 1]); }
      return { input: `${a}\n${b}\n${c}\n`, output: `${dp[b.length] ? 'true' : 'false'}\n` };
    },
    explanations: ['Valid interleaving exists.', 'Cannot interleave to form aadbbbaccc.'],
  }),

  // 10. Adv Graphs: Cheapest Flights Within K Stops
  buildAdvSpec({
    slug: 'cheapest-flights-within-k-stops',
    title: 'Cheapest Flights Within K Stops',
    description: 'Given N cities (0..N-1), M directed flights `(u, v, price)`, source `src`, destination `dst`, and max intermediate stops `K`, find the cheapest price from `src` to `dst` using at most K+1 edges, or -1 if unreachable.',
    inputFormat: 'Line 1: N M src dst K. Next M lines: `u v price`.',
    outputFormat: 'Minimum price or -1.',
    constraints: ['1 <= N <= 100', '0 <= M <= 5000', '0 <= K < N', '1 <= price <= 10^4'],
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.bellman-ford', patternIds: ['shortest-path'],
    difficultyScore: 7,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m,s,t,k=d[0],d[1],d[2],d[3],d[4]; edges=[(d[5+3*i],d[6+3*i],d[7+3*i]) for i in range(m)]\nINF=10**15; dist=[INF]*n; dist[s]=0\nfor _ in range(k+1):\n    nd=dist[:]\n    for u,v,w in edges:\n        if dist[u]+w<nd[v]: nd[v]=dist[u]+w\n    dist=nd\nprint(-1 if dist[t]>=INF else dist[t])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(),s=sc.nextInt(),t=sc.nextInt(),k=sc.nextInt(); int[][] e=new int[m][3]; for(int i=0;i<m;i++){e[i][0]=sc.nextInt();e[i][1]=sc.nextInt();e[i][2]=sc.nextInt();} long INF=(long)1e15; long[] d=new long[n]; Arrays.fill(d,INF); d[s]=0; for(int it=0;it<=k;it++){ long[] nd=d.clone(); for(int[] ed:e)if(d[ed[0]]+ed[2]<nd[ed[1]])nd[ed[1]]=d[ed[0]]+ed[2]; d=nd; } System.out.println(d[t]>=INF?-1:d[t]); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <array>\nusing namespace std;\nint main(){ int n,m,s,t,k; cin>>n>>m>>s>>t>>k; vector<array<int,3>> e(m); for(int i=0;i<m;i++)cin>>e[i][0]>>e[i][1]>>e[i][2]; const long long INF=1e15; vector<long long> d(n,INF); d[s]=0; for(int it=0;it<=k;it++){ auto nd=d; for(auto&ed:e)if(d[ed[0]]+ed[2]<nd[ed[1]])nd[ed[1]]=d[ed[0]]+ed[2]; d=move(nd); } cout<<(d[t]>=INF?-1:d[t])<<"\\n"; }\n',
      c: '#include <stdio.h>\nint u[5005],v[5005],w[5005]; long long d[105],nd[105];\nint main(void){ int n,m,s,t,k; if(scanf("%d %d %d %d %d",&n,&m,&s,&t,&k)!=5)return 0; for(int i=0;i<m;i++)scanf("%d %d %d",&u[i],&v[i],&w[i]); const long long INF=1000000000000000LL; for(int i=0;i<n;i++)d[i]=INF; d[s]=0; for(int it=0;it<=k;it++){ for(int i=0;i<n;i++)nd[i]=d[i]; for(int i=0;i<m;i++)if(d[u[i]]+w[i]<nd[v[i]])nd[v[i]]=d[u[i]]+w[i]; for(int i=0;i<n;i++)d[i]=nd[i]; } printf("%lld\\n",d[t]>=INF?-1:d[t]); return 0; }\n',
    },
    extraWrongSolutions: {
      // Relaxes in-place within single Bellman-Ford pass, allowing > K+1 edges in one iteration
      python: [{ name: 'in_place_bellman_ford', code: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m,s,t,k=d[0],d[1],d[2],d[3],d[4]; edges=[(d[5+3*i],d[6+3*i],d[7+3*i]) for i in range(m)]\nINF=10**15; dist=[INF]*n; dist[s]=0\nfor _ in range(k+1):\n    for u,v,w in edges:\n        if dist[u]+w<dist[v]: dist[v]=dist[u]+w\nprint(-1 if dist[t]>=INF else dist[t])\n' }],
    },
    pairs: [
      [4, 0, 3, 1, [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]]],
      [3, 0, 2, 1, [[0,1,100],[1,2,100],[0,2,500]]],
      [3, 0, 2, 0, [[0,1,100],[1,2,100],[0,2,500]]],
      [3, 0, 2, 1, [[0,1,100]]],
      [4, 0, 3, 0, [[0,1,1],[1,2,1],[2,3,1]]],
      [4, 0, 3, 2, [[0,1,1],[1,2,1],[2,3,1]]],
      [5, 0, 4, 1, [[0,1,10],[1,2,10],[2,3,10],[3,4,10],[0,2,50],[2,4,50]]],
      [2, 0, 1, 0, [[0,1,42]]], [1, 0, 0, 0, []], [3, 0, 2, 1, [[0,1,5],[1,2,5],[0,2,20]]],
      [4, 0, 3, 1, [[0,1,1],[1,2,1],[2,3,1],[0,2,10],[2,3,1]]],
      [4, 0, 3, 1, [[0,3,100],[0,1,10],[1,3,10]]],
      [4, 0, 3, 0, [[0,3,100],[0,1,10],[1,3,10]]],
      [5, 0, 4, 2, [[0,1,5],[1,2,5],[2,3,5],[3,4,5],[0,3,30],[1,4,40]]],
      [3, 2, 0, 1, [[0,1,1],[1,2,1]]],
    ],
    makeCase: ([n, s, t, k, edges]) => {
      const INF = 1e15; let d = Array(n).fill(INF); d[s] = 0;
      for (let it = 0; it <= k; it++) { const nd = [...d]; for (const [u, v, w] of edges) if (d[u] + w < nd[v]) nd[v] = d[u] + w; d = nd; }
      const eStr = edges.length ? `\n${edges.map(e => e.join(' ')).join('\n')}` : '';
      return { input: `${n} ${edges.length} ${s} ${t} ${k}${eStr}\n`, output: `${d[t] >= INF ? -1 : d[t]}\n` };
    },
    explanations: ['0->1->3 costs 700 within 1 stop (0->1->2->3 needs 2 stops).', '0->1->2 costs 200 with 1 stop.'],
  }),

  // 11. Adv Graphs: Min Cost to Connect All Points (Prim's MST)
  buildAdvSpec({
    slug: 'min-cost-to-connect-all-points',
    title: 'Min Cost to Connect All Points (MST)',
    description: 'Given N 2D integer points (x, y), the cost to connect two points is their Manhattan distance |x1-x2| + |y1-y2|. Print the minimum total cost to connect all points into a single spanning tree.',
    inputFormat: 'Line 1: N. Next N lines: `x y`.',
    outputFormat: '64-bit integer MST cost.',
    constraints: ['1 <= N <= 1000', '-10^6 <= x, y <= 10^6'],
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.prim', patternIds: ['connectivity'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; pts=[(d[1+2*i],d[2+2*i]) for i in range(n)]\ndist=[10**15]*n; used=[False]*n; dist[0]=0; ans=0\nfor _ in range(n):\n    u=-1\n    for i in range(n):\n        if not used[i] and (u==-1 or dist[i]<dist[u]): u=i\n    used[u]=True; ans+=dist[u]\n    ux,uy=pts[u]\n    for v in range(n):\n        if not used[v]:\n            w=abs(ux-pts[v][0])+abs(uy-pts[v][1])\n            if w<dist[v]: dist[v]=w\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] x=new long[n],y=new long[n],dist=new long[n]; boolean[] used=new boolean[n]; for(int i=0;i<n;i++){x[i]=sc.nextLong();y[i]=sc.nextLong();dist[i]=Long.MAX_VALUE;} dist[0]=0; long ans=0; for(int it=0;it<n;it++){ int u=-1; for(int i=0;i<n;i++)if(!used[i]&&(u==-1||dist[i]<dist[u]))u=i; used[u]=true; ans+=dist[u]; for(int v=0;v<n;v++)if(!used[v]){long w=Math.abs(x[u]-x[v])+Math.abs(y[u]-y[v]);if(w<dist[v])dist[v]=w;} } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <cmath>\n#include <climits>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> x(n),y(n),dist(n,LLONG_MAX); vector<bool> used(n,false); for(int i=0;i<n;i++)cin>>x[i]>>y[i]; dist[0]=0; long long ans=0; for(int it=0;it<n;it++){ int u=-1; for(int i=0;i<n;i++)if(!used[i]&&(u==-1||dist[i]<dist[u]))u=i; used[u]=true; ans+=dist[u]; for(int v=0;v<n;v++)if(!used[v])dist[v]=min(dist[v],llabs(x[u]-x[v])+llabs(y[u]-y[v])); } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <limits.h>\nlong long x[1005],y[1005],dist[1005]; int used[1005];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++){scanf("%lld %lld",&x[i],&y[i]);dist[i]=LLONG_MAX;} dist[0]=0; long long ans=0; for(int it=0;it<n;it++){ int u=-1; for(int i=0;i<n;i++)if(!used[i]&&(u==-1||dist[i]<dist[u]))u=i; used[u]=1; ans+=dist[u]; for(int v=0;v<n;v++)if(!used[v]){long long w=llabs(x[u]-x[v])+llabs(y[u]-y[v]);if(w<dist[v])dist[v]=w;} } printf("%lld\\n",ans); return 0; }\n',
    },
    pairs: [
      [[0,0],[2,2],[3,10],[5,2],[7,0]], [[3,12],[-2,5],[-4,1]], [[0,0]], [[1,1],[1,1]],
      [[0,0],[1,0],[0,1],[1,1]], [[-1000000,-1000000],[1000000,1000000]],
      [[0,0],[5,0],[10,0]], [[1,2],[3,4],[5,6]], [[0,0],[0,5],[5,0],[5,5]],
      [[2,3],[-1,4],[5,-2],[0,0]], [[10,10],[20,20],[30,30]], [[-5,-5],[5,5],[-5,5],[5,-5]],
      [[1,1],[2,3],[4,2]], [[0,0],[100,0],[0,100]], [[7,8],[9,10],[11,12],[13,14]],
    ],
    makeCase: pts => { const n = pts.length, dist = Array(n).fill(1e15), used = Array(n).fill(false); dist[0] = 0; let ans = 0; for (let it = 0; it < n; it++) { let u = -1; for (let i = 0; i < n; i++) if (!used[i] && (u === -1 || dist[i] < dist[u])) u = i; used[u] = true; ans += dist[u]; for (let v = 0; v < n; v++) if (!used[v]) dist[v] = Math.min(dist[v], Math.abs(pts[u][0] - pts[v][0]) + Math.abs(pts[u][1] - pts[v][1])); } return { input: `${n}\n${pts.map(p => p.join(' ')).join('\n')}\n`, output: `${ans}\n` }; },
    explanations: ['MST Manhattan cost is 20.', '3-point MST cost is 18.'],
  }),

  // 12. Adv Graphs: Path With Minimum Effort
  buildAdvSpec({
    slug: 'path-with-minimum-effort',
    title: 'Path With Minimum Effort',
    description: 'Given an R x C elevation grid, find a path from (0,0) to (R-1,C-1) moving 4-directionally that minimizes the maximum absolute height difference between consecutive cells along the path.',
    inputFormat: 'Line 1: R C. Next R lines: C integers.',
    outputFormat: 'Minimum effort integer.',
    constraints: ['1 <= R, C <= 100', '1 <= heights[i][j] <= 10^6'],
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.dijkstra', patternIds: ['shortest-path'],
    referenceSolutions: {
      python: 'import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1]; g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\neff=[[10**9]*c for _ in range(r)]; eff[0][0]=0; pq=[(0,0,0)]\nwhile pq:\n    w,x,y=heapq.heappop(pq)\n    if w>eff[x][y]: continue\n    if x==r-1 and y==c-1: print(w); raise SystemExit\n    for nx,ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):\n        if 0<=nx<r and 0<=ny<c:\n            nw=max(w,abs(g[x][y]-g[nx][ny]))\n            if nw<eff[nx][ny]: eff[nx][ny]=nw; heapq.heappush(pq,(nw,nx,ny))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int r=sc.nextInt(),c=sc.nextInt(); int[][] g=new int[r][c],e=new int[r][c]; for(int i=0;i<r;i++){Arrays.fill(e[i],Integer.MAX_VALUE);for(int j=0;j<c;j++)g[i][j]=sc.nextInt();} e[0][0]=0; PriorityQueue<int[]> pq=new PriorityQueue<>(Comparator.comparingInt(a->a[0])); pq.add(new int[]{0,0,0}); int[][] mv={{1,0},{-1,0},{0,1},{0,-1}}; while(!pq.isEmpty()){ int[] cur=pq.poll(); int w=cur[0],x=cur[1],y=cur[2]; if(w>e[x][y])continue; if(x==r-1&&y==c-1){System.out.println(w);return;} for(int[] d:mv){int nx=x+d[0],ny=y+d[1]; if(nx>=0&&nx<r&&ny>=0&&ny<c){int nw=Math.max(w,Math.abs(g[x][y]-g[nx][ny])); if(nw<e[nx][ny]){e[nx][ny]=nw;pq.add(new int[]{nw,nx,ny});}}} } } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\n#include <array>\n#include <cmath>\n#include <climits>\nusing namespace std;\nint main(){ int r,c; cin>>r>>c; vector<vector<int>> g(r,vector<int>(c)),e(r,vector<int>(c,INT_MAX)); for(int i=0;i<r;i++)for(int j=0;j<c;j++)cin>>g[i][j]; priority_queue<array<int,3>,vector<array<int,3>>,greater<>> pq; e[0][0]=0; pq.push({0,0,0}); int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1}; while(!pq.empty()){ auto [w,x,y]=pq.top();pq.pop(); if(w>e[x][y])continue; if(x==r-1&&y==c-1){cout<<w<<"\\n";return 0;} for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k];if(nx>=0&&nx<r&&ny>=0&&ny<c){int nw=max(w,abs(g[x][y]-g[nx][ny]));if(nw<e[nx][ny]){e[nx][ny]=nw;pq.push({nw,nx,ny});}}} } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint g[105][105],vis[105][105],qx[10005],qy[10005];\nint ok(int r,int c,int lim){ for(int i=0;i<r;i++)for(int j=0;j<c;j++)vis[i][j]=0; int h=0,tl=0; vis[0][0]=1;qx[tl]=0;qy[tl++]=0; int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1}; while(h<tl){int x=qx[h],y=qy[h++]; if(x==r-1&&y==c-1)return 1; for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k];if(nx>=0&&nx<r&&ny>=0&&ny<c&&!vis[nx][ny]&&abs(g[x][y]-g[nx][ny])<=lim){vis[nx][ny]=1;qx[tl]=nx;qy[tl++]=ny;}}} return 0; }\nint main(void){ int r,c; if(scanf("%d %d",&r,&c)!=2)return 0; for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]); int lo=0,hi=1000000; while(lo<hi){int m=lo+(hi-lo)/2; if(ok(r,c,m))hi=m; else lo=m+1;} printf("%d\\n",lo); return 0; }\n',
    },
    pairs: [
      [[1,2,2],[3,8,2],[5,3,5]], [[1,2,3],[3,8,4],[5,3,5]], [[1,2,1,1,1],[1,2,1,2,1],[1,2,1,2,1],[1,2,1,2,1],[1,1,1,2,1]],
      [[5]], [[1,10]], [[1],[10]], [[1,1],[1,1]], [[1,1000000],[1,1]],
      [[1,10,1],[1,10,1],[1,1,1]], [[4,3,4,10,5,5,9,2],[10,8,2,10,9,7,5,6],[5,8,10,10,10,7,4,2]],
      [[1,2,3],[6,5,4],[7,8,9]], [[10,10,10],[10,1,10],[10,10,10]], [[1,5],[2,6]], [[1,3,5]], [[100,50,1]],
    ],
    makeCase: g => {
      const r = g.length, c = g[0].length;
      const ok = lim => { const v = Array.from({ length: r }, () => Array(c).fill(false)), q = [[0, 0]]; v[0][0] = true; while (q.length) { const [x, y] = q.shift(); if (x === r - 1 && y === c - 1) return true; for (const [nx, ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) if (nx >= 0 && nx < r && ny >= 0 && ny < c && !v[nx][ny] && Math.abs(g[x][y] - g[nx][ny]) <= lim) { v[nx][ny] = true; q.push([nx, ny]); } } return false; };
      let lo = 0, hi = 1000000; while (lo < hi) { const m = Math.floor((lo + hi) / 2); if (ok(m)) hi = m; else lo = m + 1; }
      return { input: `${r} ${c}\n${g.map(row => row.join(' ')).join('\n')}\n`, output: `${lo}\n` };
    },
    explanations: ['Route 1-3-5-3-5 has max step diff 2.', 'Route 1-2-3-4-5 has max step diff 1.'],
  }),

  // 13. Adv Graphs: Critical Connections in a Network (Tarjan Bridges)
  buildAdvSpec({
    slug: 'critical-connections-in-a-network',
    title: 'Critical Connections (Graph Bridges)',
    description: 'Given a connected undirected graph with N vertices (0..N-1) and M edges, find all bridge edges (whose removal disconnects the graph). Print each bridge `min(u,v) max(u,v)` sorted lexicographically, or NONE if none exist.',
    inputFormat: 'Line 1: N M. Next M lines: `u v`.',
    outputFormat: 'Sorted bridges one per line, or NONE.',
    constraints: ['2 <= N <= 10^4', '1 <= M <= 2*10^4'],
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.bridges', patternIds: ['graph-dfs'],
    referenceSolutions: {
      python: 'import sys\nsys.setrecursionlimit(200000)\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; adj=[[] for _ in range(n)]\nfor i in range(m): u,v=d[2+2*i],d[3+2*i]; adj[u].append(v); adj[v].append(u)\ntin=[-1]*n; low=[0]*n; timer=0; res=[]\ndef dfs(u,p):\n    global timer\n    tin[u]=low[u]=timer; timer+=1\n    for v in adj[u]:\n        if v==p: continue\n        if tin[v]!=-1: low[u]=min(low[u],tin[v])\n        else:\n            dfs(v,u); low[u]=min(low[u],low[v])\n            if low[v]>tin[u]: res.append((min(u,v),max(u,v)))\ndfs(0,-1); res.sort()\nprint("\\n".join(f"{a} {b}" for a,b in res) if res else "NONE")\n',
      java: 'import java.util.*; public class Solution { static List<List<Integer>> g=new ArrayList<>(); static int[] tin,low; static int timer=0; static List<int[]> res=new ArrayList<>(); static void dfs(int u,int p){ tin[u]=low[u]=timer++; for(int v:g.get(u)){ if(v==p)continue; if(tin[v]!=-1)low[u]=Math.min(low[u],tin[v]); else{dfs(v,u);low[u]=Math.min(low[u],low[v]);if(low[v]>tin[u])res.add(new int[]{Math.min(u,v),Math.max(u,v)});} } } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); for(int i=0;i<n;i++)g.add(new ArrayList<>()); for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();g.get(u).add(v);g.get(v).add(u);} tin=new int[n]; low=new int[n]; Arrays.fill(tin,-1); dfs(0,-1); res.sort((a,b)->a[0]!=b[0]?a[0]-b[0]:a[1]-b[1]); if(res.isEmpty()){System.out.println("NONE");return;} StringBuilder sb=new StringBuilder(); for(int[] e:res)sb.append(e[0]).append(" ").append(e[1]).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<vector<int>> g(n); for(int i=0;i<m;i++){int u,v;cin>>u>>v;g[u].push_back(v);g[v].push_back(u);} vector<int> tin(n,-1),low(n); int timer=0; vector<pair<int,int>> res; auto dfs=[&](auto&self,int u,int p)->void{ tin[u]=low[u]=timer++; for(int v:g[u]){if(v==p)continue;if(tin[v]!=-1)low[u]=min(low[u],tin[v]);else{self(self,v,u);low[u]=min(low[u],low[v]);if(low[v]>tin[u])res.push_back({min(u,v),max(u,v)});}} }; dfs(dfs,0,-1); sort(res.begin(),res.end()); if(res.empty())cout<<"NONE\\n"; else for(auto&e:res)cout<<e.first<<" "<<e.second<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct E{int v;struct E*nx;}E;\ntypedef struct{int a,b;}P;\nint cmp(const void*x,const void*y){const P*p=x,*q=y;if(p->a!=q->a)return p->a-q->a;return p->b-q->b;}\nE**hd; int *tin,*low,timer=0,rc=0; P*res;\nvoid dfs(int u,int p){ tin[u]=low[u]=timer++; for(E*e=hd[u];e;e=e->nx){int v=e->v;if(v==p)continue;if(tin[v]!=-1){if(tin[v]<low[u])low[u]=tin[v];}else{dfs(v,u);if(low[v]<low[u])low[u]=low[v];if(low[v]>tin[u]){res[rc].a=u<v?u:v;res[rc++].b=u>v?u:v;}}} }\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; hd=calloc(n,sizeof(E*)); tin=malloc(sizeof(int)*n); low=malloc(sizeof(int)*n); res=malloc(sizeof(P)*(m+1)); for(int i=0;i<n;i++)tin[i]=-1; for(int i=0;i<m;i++){int u,v;scanf("%d %d",&u,&v);E*e1=malloc(sizeof(E));e1->v=v;e1->nx=hd[u];hd[u]=e1;E*e2=malloc(sizeof(E));e2->v=u;e2->nx=hd[v];hd[v]=e2;} dfs(0,-1); qsort(res,rc,sizeof(P),cmp); if(!rc)puts("NONE"); else for(int i=0;i<rc;i++)printf("%d %d\\n",res[i].a,res[i].b); return 0; }\n',
    },
    pairs: [
      [4, [[0,1],[1,2],[2,0],[1,3]]], [2, [[0,1]]], [3, [[0,1],[1,2],[2,0]]],
      [5, [[0,1],[1,2],[2,3],[3,4]]], [4, [[0,1],[1,2],[2,3],[3,0]]],
      [6, [[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,3]]], [3, [[0,1],[1,2]]],
      [5, [[0,1],[0,2],[1,2],[2,3],[2,4]]], [4, [[0,1],[0,2],[0,3]]],
      [4, [[0,1],[1,2],[2,0],[0,3],[1,3],[2,3]]], [5, [[0,1],[1,2],[2,0],[3,4],[2,3]]],
      [6, [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]], [3, [[0,1],[0,2]]],
      [4, [[1,2],[2,3],[3,1],[0,1]]], [5, [[0,1],[1,2],[2,3],[3,1],[3,4]]],
    ],
    makeCase: ([n, edges]) => {
      const g = Array.from({ length: n }, () => []); for (const [u, v] of edges) { g[u].push(v); g[v].push(u); }
      const tin = Array(n).fill(-1), low = Array(n).fill(0), res = []; let t = 0;
      const dfs = (u, p) => { tin[u] = low[u] = t++; for (const v of g[u]) { if (v === p) continue; if (tin[v] !== -1) low[u] = Math.min(low[u], tin[v]); else { dfs(v, u); low[u] = Math.min(low[u], low[v]); if (low[v] > tin[u]) res.push([Math.min(u, v), Math.max(u, v)]); } } };
      dfs(0, -1); res.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
      return { input: `${n} ${edges.length}\n${edges.map(e => e.join(' ')).join('\n')}\n`, output: `${res.length ? res.map(e => e.join(' ')).join('\n') : 'NONE'}\n` };
    },
    explanations: ['Edge (1, 3) is the only bridge.', 'Single edge (0, 1) is a bridge.'],
  }),

  // 14. Adv Graphs: Find Eventual Safe States
  buildAdvSpec({
    slug: 'find-eventual-safe-states',
    title: 'Find Eventual Safe States in Directed Graph',
    description: 'Given a directed graph with N nodes (0..N-1) and M edges, a node is eventually safe if every path starting from it reaches a terminal node (no cycles). Print all safe nodes sorted ascending, or NONE.',
    inputFormat: 'Line 1: N M. Next M lines: `u v`.',
    outputFormat: 'Sorted safe nodes space-separated, or NONE.',
    constraints: ['1 <= N <= 10^4', '0 <= M <= 4*10^4'],
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', patternIds: ['cycle-detection', 'topological-sort'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; rev=[[] for _ in range(n)]; out=[0]*n\nfor i in range(m): u,v=d[2+2*i],d[3+2*i]; rev[v].append(u); out[u]+=1\nq=deque(i for i in range(n) if out[i]==0); safe=[False]*n\nwhile q:\n    u=q.popleft(); safe[u]=True\n    for p in rev[u]:\n        out[p]-=1\n        if out[p]==0: q.append(p)\nres=[str(i) for i in range(n) if safe[i]]\nprint(" ".join(res) if res else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); List<List<Integer>> rev=new ArrayList<>(); for(int i=0;i<n;i++)rev.add(new ArrayList<>()); int[] out=new int[n]; for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();rev.get(v).add(u);out[u]++;} ArrayDeque<Integer> q=new ArrayDeque<>(); for(int i=0;i<n;i++)if(out[i]==0)q.add(i); boolean[] safe=new boolean[n]; while(!q.isEmpty()){int u=q.poll();safe[u]=true;for(int p:rev.get(u))if(--out[p]==0)q.add(p);} StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++)if(safe[i]){if(sb.length()>0)sb.append(" ");sb.append(i);} System.out.println(sb.length()==0?"NONE":sb.toString()); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<vector<int>> rev(n); vector<int> out(n,0); for(int i=0;i<m;i++){int u,v;cin>>u>>v;rev[v].push_back(u);out[u]++;} queue<int> q; for(int i=0;i<n;i++)if(out[i]==0)q.push(i); vector<bool> safe(n,false); while(!q.empty()){int u=q.front();q.pop();safe[u]=true;for(int p:rev[u])if(--out[p]==0)q.push(p);} bool any=false; for(int i=0;i<n;i++)if(safe[i]){if(any)cout<<" ";cout<<i;any=true;} if(!any)cout<<"NONE"; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct E{int u;struct E*nx;}E;\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; E**rev=calloc(n,sizeof(E*)); int*out=calloc(n,sizeof(int)),*q=malloc(sizeof(int)*n),*safe=calloc(n,sizeof(int)); for(int i=0;i<m;i++){int u,v;scanf("%d %d",&u,&v);E*e=malloc(sizeof(E));e->u=u;e->nx=rev[v];rev[v]=e;out[u]++;} int h=0,tl=0; for(int i=0;i<n;i++)if(out[i]==0)q[tl++]=i; while(h<tl){int u=q[h++];safe[u]=1;for(E*e=rev[u];e;e=e->nx)if(--out[e->u]==0)q[tl++]=e->u;} int any=0; for(int i=0;i<n;i++)if(safe[i]){printf("%s%d",any?" ":"",i);any=1;} if(!any)puts("NONE"); else puts(""); return 0; }\n',
    },
    pairs: [
      [7, [[0,1],[0,2],[1,2],[1,3],[2,5],[3,0],[4,5]]],
      [5, [[0,1],[0,2],[1,2],[1,3],[2,3],[3,4]]],
      [3, [[0,1],[1,2],[2,0]]],
      [1, []], [3, []], [4, [[0,1],[1,2],[2,3]]], [2, [[0,0],[1,0]]],
      [4, [[0,1],[1,0],[2,3]]], [5, [[0,1],[1,2],[2,1],[3,4]]],
      [6, [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]],
      [4, [[0,2],[1,2],[2,3]]], [3, [[0,1],[0,2],[1,1]]],
      [5, [[0,1],[1,2],[2,3],[3,4],[4,2]]], [4, [[3,2],[2,1],[1,0]]],
      [2, [[0,1],[1,0]]],
    ],
    makeCase: ([n, edges]) => {
      const rev = Array.from({ length: n }, () => []), out = Array(n).fill(0), safe = Array(n).fill(false);
      for (const [u, v] of edges) { rev[v].push(u); out[u]++; }
      const q = []; for (let i = 0; i < n; i++) if (out[i] === 0) q.push(i);
      while (q.length) { const u = q.shift(); safe[u] = true; for (const p of rev[u]) if (--out[p] === 0) q.push(p); }
      const res = []; for (let i = 0; i < n; i++) if (safe[i]) res.push(i);
      const eStr = edges.length ? `\n${edges.map(e => e.join(' ')).join('\n')}` : '';
      return { input: `${n} ${edges.length}${eStr}\n`, output: `${res.length ? res.join(' ') : 'NONE'}\n` };
    },
    explanations: ['Nodes 2, 4, 5, 6 always reach terminal nodes 5 or 6.', 'All nodes safely reach terminal 4.'],
  }),

  // 15. DSU: Most Stones Removed with Same Row or Column
  buildAdvSpec({
    slug: 'most-stones-removed-with-same-row-or-column',
    title: 'Most Stones Removed with Same Row or Column',
    description: 'Given N stones on a 2D integer grid, a stone can be removed if it shares a row or column with another remaining stone. Print the maximum number of stones that can be removed.',
    inputFormat: 'Line 1: N. Next N lines: `r c`.',
    outputFormat: 'Integer maximum stones removed.',
    constraints: ['1 <= N <= 10^4', '0 <= r, c <= 10^4'],
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', patternIds: ['connectivity', 'path-compression'],
    difficultyScore: 7,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; p={}\ndef find(x):\n    p.setdefault(x,x)\n    while p[x]!=x: p[x]=p[p[x]]; x=p[x]\n    return x\nfor i in range(n):\n    r,c=d[1+2*i],d[2+2*i]+20000\n    p[find(r)]=find(c)\nprint(n-len({find(k) for k in p}))\n',
      java: 'import java.util.*; public class Solution { static Map<Integer,Integer> p=new HashMap<>(); static int find(int x){ p.putIfAbsent(x,x); while(p.get(x)!=x){p.put(x,p.get(p.get(x)));x=p.get(x);} return x; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); for(int i=0;i<n;i++){int r=sc.nextInt(),c=sc.nextInt()+20000;p.put(find(r),find(c));} Set<Integer> comps=new HashSet<>(); for(int k:p.keySet())comps.add(find(k)); System.out.println(n-comps.size()); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint p[40005]; bool seen[40005];\nint find(int x){ return p[x]==x?x:(p[x]=find(p[x])); }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); for(int i=0;i<40005;i++)p[i]=i; int n,r,c; cin>>n; for(int i=0;i<n;i++){cin>>r>>c;c+=20000;seen[r]=seen[c]=true;p[find(r)]=find(c);} unordered_set<int> s; for(int i=0;i<40005;i++)if(seen[i])s.insert(find(i)); cout<<(n-(int)s.size())<<"\\n"; }\n',
      c: '#include <stdio.h>\nint p[40005],seen[40005];\nint find(int x){ while(p[x]!=x){p[x]=p[p[x]];x=p[x];} return x; }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<40005;i++)p[i]=i; for(int i=0;i<n;i++){int r,c;scanf("%d %d",&r,&c);c+=20000;seen[r]=seen[c]=1;p[find(r)]=find(c);} int comp=0; for(int i=0;i<40005;i++)if(seen[i]&&find(i)==i)comp++; printf("%d\\n",n-comp); return 0; }\n',
    },
    pairs: [
      [[0,0],[0,1],[1,0],[1,2],[2,1],[2,2]], [[0,0],[0,2],[1,1],[2,0],[2,2]], [[0,0]],
      [[0,0],[1,1],[2,2]], [[0,0],[0,1],[0,2]], [[0,0],[1,0],[2,0]], [[0,1],[1,0],[1,1]],
      [[10000,10000],[10000,0],[0,10000]], [[0,0],[0,5],[5,5],[5,0]], [[1,2],[3,4]],
      [[0,0],[1,1],[0,1]], [[2,2],[2,3],[3,2],[4,4]], [[0,0],[0,1],[1,2],[2,2]],
      [[1,1],[1,2],[2,1],[2,2],[3,3]], [[5,5],[5,6],[6,6],[6,7],[7,7]],
    ],
    makeCase: pts => { const p = new Map(); const find = x => { if (!p.has(x)) p.set(x, x); while (p.get(x) !== x) { p.set(x, p.get(p.get(x))); x = p.get(x); } return x; }; for (const [r, c] of pts) p.set(find(r), find(c + 20000)); const comps = new Set([...p.keys()].map(find)); return { input: `${pts.length}\n${pts.map(pt => pt.join(' ')).join('\n')}\n`, output: `${pts.length - comps.size}\n` }; },
    explanations: ['All 6 stones form 1 component -> remove 5.', '2 components -> remove 5 - 2 = 3.'],
  }),

  // 16. DSU: Number of Islands II
  buildAdvSpec({
    slug: 'number-of-islands-ii',
    title: 'Number of Islands II (Dynamic Land Additions)',
    description: 'Given an empty R x C water grid and Q land-addition operations `(r, c)` (duplicates allowed), print the number of connected islands (4-directional) after each operation, space-separated.',
    inputFormat: 'Line 1: R C Q. Next Q lines: `r c`.',
    outputFormat: 'Q space-separated island counts.',
    constraints: ['1 <= R, C <= 200', '1 <= Q <= 10^4'],
    primaryTopicId: 'dsu', subtopicId: 'dsu.dynamic-components', patternIds: ['connectivity', 'union-rank'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nR,C,Q=d[0],d[1],d[2]; p=[-1]*(R*C); cnt=0; out=[]\ndef find(x):\n    while p[x]!=x: p[x]=p[p[x]]; x=p[x]\n    return x\nfor i in range(Q):\n    r,c=d[3+2*i],d[4+2*i]; id0=r*C+c\n    if p[id0]==-1:\n        p[id0]=id0; cnt+=1\n        for nr,nc in ((r+1,c),(r-1,c),(r,c+1),(r,c-1)):\n            if 0<=nr<R and 0<=nc<C and p[nr*C+nc]!=-1:\n                a,b=find(id0),find(nr*C+nc)\n                if a!=b: p[a]=b; cnt-=1\n    out.append(str(cnt))\nprint(" ".join(out))\n',
      java: 'import java.util.*; public class Solution { static int[] p; static int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int R=sc.nextInt(),C=sc.nextInt(),Q=sc.nextInt(); p=new int[R*C]; Arrays.fill(p,-1); int cnt=0; StringBuilder sb=new StringBuilder(); int[][] mv={{1,0},{-1,0},{0,1},{0,-1}}; for(int i=0;i<Q;i++){ int r=sc.nextInt(),c=sc.nextInt(),id=r*C+c; if(p[id]==-1){p[id]=id;cnt++;for(int[] d:mv){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<R&&nc>=0&&nc<C&&p[nr*C+nc]!=-1){int a=find(id),b=find(nr*C+nc);if(a!=b){p[a]=b;cnt--;}}}} if(i>0)sb.append(" "); sb.append(cnt); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int R,C,Q; cin>>R>>C>>Q; vector<int> p(R*C,-1); auto find=[&](int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}; int cnt=0,dx[4]={1,-1,0,0},dy[4]={0,0,1,-1}; for(int i=0;i<Q;i++){int r,c;cin>>r>>c;int id=r*C+c;if(p[id]==-1){p[id]=id;cnt++;for(int k=0;k<4;k++){int nr=r+dx[k],nc=c+dy[k];if(nr>=0&&nr<R&&nc>=0&&nc<C&&p[nr*C+nc]!=-1){int a=find(id),b=find(nr*C+nc);if(a!=b){p[a]=b;cnt--;}}}} cout<<(i?" ":"")<<cnt;} cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint p[40005];\nint find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}\nint main(void){ int R,C,Q; if(scanf("%d %d %d",&R,&C,&Q)!=3)return 0; for(int i=0;i<R*C;i++)p[i]=-1; int cnt=0,dx[4]={1,-1,0,0},dy[4]={0,0,1,-1}; for(int i=0;i<Q;i++){int r,c;scanf("%d %d",&r,&c);int id=r*C+c;if(p[id]==-1){p[id]=id;cnt++;for(int k=0;k<4;k++){int nr=r+dx[k],nc=c+dy[k];if(nr>=0&&nr<R&&nc>=0&&nc<C&&p[nr*C+nc]!=-1){int a=find(id),b=find(nr*C+nc);if(a!=b){p[a]=b;cnt--;}}}} printf("%s%d",i?" ":"",cnt);} puts(""); return 0; }\n',
    },
    pairs: [
      [3,3,[[0,0],[0,1],[1,2],[2,1]]], [1,1,[[0,0]]], [3,3,[[0,0],[0,0],[0,1]]],
      [3,3,[[0,1],[1,0],[2,1],[1,2],[1,1]]], [2,2,[[0,0],[1,1],[0,1],[1,0]]],
      [1,5,[[0,0],[0,2],[0,4],[0,1],[0,3]]], [5,1,[[0,0],[2,0],[1,0],[4,0],[3,0]]],
      [3,3,[[0,0],[2,2],[0,2],[2,0],[1,1]]], [2,3,[[0,0],[0,2],[1,1],[0,1]]],
      [4,4,[[0,0],[0,1],[1,0],[1,1]]], [3,3,[[1,1],[0,1],[2,1],[1,0],[1,2]]],
      [2,2,[[0,0],[0,1],[0,0]]], [3,3,[[0,0],[1,0],[2,0],[2,1],[2,2]]],
      [3,4,[[0,0],[2,3],[0,1],[1,1],[2,1],[2,2]]], [2,2,[[1,1]]],
    ],
    makeCase: ([R, C, ops]) => {
      const p = Array(R * C).fill(-1); let cnt = 0; const out = [];
      const find = x => { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; };
      for (const [r, c] of ops) {
        const id = r * C + c;
        if (p[id] === -1) { p[id] = id; cnt++; for (const [nr, nc] of [[r+1,c],[r-1,c],[r,c+1],[r,c-1]]) if (nr >= 0 && nr < R && nc >= 0 && nc < C && p[nr * C + nc] !== -1) { const a = find(id), b = find(nr * C + nc); if (a !== b) { p[a] = b; cnt--; } } }
        out.push(cnt);
      }
      return { input: `${R} ${C} ${ops.length}\n${ops.map(o => o.join(' ')).join('\n')}\n`, output: `${out.join(' ')}\n` };
    },
    explanations: ['Islands become 1, 1, 2, 3.', 'Single cell -> 1.'],
  }),

  // 17. Bit Manipulation: Single Number III
  buildAdvSpec({
    slug: 'single-number-iii',
    title: 'Single Number III (Two Unique Elements)',
    description: 'Given an integer array of length N where exactly two elements appear once and all other elements appear twice, find the two unique elements in O(N) time and O(1) space, printed in ascending order.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Two integers `a b` with a < b.',
    constraints: ['2 <= N <= 10^5', '-2^31 <= nums[i] <= 2^31 - 1'],
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['xor'],
    difficultyScore: 6,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; xr=0\nfor x in a: xr^=x\nlb=xr&-xr; u=v=0\nfor x in a:\n    if x&lb: u^=x\n    else: v^=x\nprint(min(u,v), max(u,v))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; int xr=0; for(int i=0;i<n;i++){a[i]=sc.nextInt();xr^=a[i];} int lb=xr&-xr,u=0,v=0; for(int x:a){if((x&lb)!=0)u^=x;else v^=x;} System.out.println(Math.min(u,v)+" "+Math.max(u,v)); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); long long xr=0; for(int i=0;i<n;i++){cin>>a[i];xr^=a[i];} long long lb=xr&-xr,u=0,v=0; for(long long x:a){if(x&lb)u^=x;else v^=x;} cout<<min(u,v)<<" "<<max(u,v)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long*a=malloc(sizeof(long long)*n); long long xr=0; for(int i=0;i<n;i++){scanf("%lld",&a[i]);xr^=a[i];} long long lb=xr&-xr,u=0,v=0; for(int i=0;i<n;i++){if(a[i]&lb)u^=a[i];else v^=a[i];} printf("%lld %lld\\n",u<v?u:v,u>v?u:v); free(a); return 0; }\n',
    },
    pairs: [[1,2,1,3,2,5], [-1,0], [0,1], [-2147483648,2147483647], [4,1,2,1,2,5], [10,20,10,30], [-5,-3,-5,-9], [7,7,8,9], [100,200], [1,1,2,2,3,4], [-10,-10,-20,-30], [0,0,5,6], [9,1,9,2], [11,22,33,11], [-1,-2,-3,-1]],
    makeCase: a => { let xr = 0; for (const x of a) xr ^= x; const lb = xr & -xr; let u = 0, v = 0; for (const x of a) { if (x & lb) u ^= x; else v ^= x; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${Math.min(u, v)} ${Math.max(u, v)}\n` }; },
    explanations: ['3 and 5 appear once.', '-1 and 0 appear once.'],
  }),

  // 18. Bit Manipulation: Reverse Bits
  buildAdvSpec({
    slug: 'reverse-bits',
    title: 'Reverse 32-Bit Unsigned Integer Bits',
    description: 'Given an unsigned 32-bit integer N (0 <= N < 2^32), reverse all 32 of its bits and print the resulting unsigned 32-bit integer.',
    inputFormat: 'Single non-negative integer N.',
    outputFormat: 'Reversed 32-bit unsigned integer.',
    constraints: ['0 <= N <= 4294967295'],
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.shifts', patternIds: ['bitmask'],
    difficultyScore: 6,
    referenceSolutions: {
      python: 'n=int(input()); r=0\nfor _ in range(32): r=(r<<1)|(n&1); n>>=1\nprint(r)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(),r=0; for(int i=0;i<32;i++){r=(r<<1)|(n&1L);n>>=1;} System.out.println(r); } }\n',
      cpp: '#include <iostream>\n#include <cstdint>\nusing namespace std;\nint main(){ uint32_t n,r=0; cin>>n; for(int i=0;i<32;i++){r=(r<<1)|(n&1u);n>>=1;} cout<<r<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdint.h>\nint main(void){ uint32_t n,r=0; if(scanf("%u",&n)==1){for(int i=0;i<32;i++){r=(r<<1)|(n&1u);n>>=1;}printf("%u\\n",r);} return 0; }\n',
    },
    pairs: [43261596, 4294967293, 0, 1, 2147483648, 4294967295, 2, 3, 255, 65535, 16, 1024, 123456789, 2863311530, 1431655765],
    makeCase: n => { let x = n >>> 0, r = 0; for (let i = 0; i < 32; i++) { r = ((r << 1) | (x & 1)) >>> 0; x >>>= 1; } return { input: `${n}\n`, output: `${r >>> 0}\n` }; },
    explanations: ['43261596 reverses to 964176192.', '4294967293 reverses to 3221225471.'],
  }),

  // 19. Bit Manipulation: Sum of Two Integers
  buildAdvSpec({
    slug: 'sum-of-two-integers',
    title: 'Sum of Two Integers Using Bitwise Operators',
    description: 'Given two 32-bit signed integers A and B, compute A + B using only bitwise XOR, AND, and bit-shift carry propagation (no + or - operators).',
    inputFormat: 'Two integers A and B.',
    outputFormat: 'Single integer A + B.',
    constraints: ['-10^9 <= A, B <= 10^9'],
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['xor'],
    difficultyScore: 6,
    referenceSolutions: {
      python: 'a,b=map(int,input().split()); M=0xFFFFFFFF\nwhile b&M: a,b=(a^b)&M,((a&b)<<1)&M\nprint(a if a<=0x7FFFFFFF else ~(a^M))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int a=sc.nextInt(),b=sc.nextInt(); while(b!=0){int c=(a&b)<<1;a^=b;b=c;} System.out.println(a); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ int a,b; cin>>a>>b; while(b){unsigned c=(unsigned)(a&b)<<1;a^=b;b=(int)c;} cout<<a<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int a,b; if(scanf("%d %d",&a,&b)==2){while(b){unsigned c=(unsigned)(a&b)<<1;a^=b;b=(int)c;}printf("%d\\n",a);} return 0; }\n',
    },
    pairs: [[1,2], [2,3], [-1,1], [-5,-7], [0,0], [1000000000,1000000000], [-1000000000,-1000000000], [-100,50], [50,-100], [7,0], [0,-9], [12345,67890], [-42,42], [999,-1], [-1,-1]],
    makeCase: ([a, b]) => ({ input: `${a} ${b}\n`, output: `${a + b}\n` }),
    explanations: ['1 + 2 = 3 via XOR + shifted carry.', '-1 + 1 = 0.'],
  }),

  // 20. Range Structures: Count of Smaller Numbers After Self
  buildAdvSpec({
    slug: 'count-of-smaller-numbers-after-self',
    title: 'Count of Smaller Numbers After Self',
    description: 'Given an integer array nums of length N, return an array counts where counts[i] is the number of smaller elements to the right of nums[i].',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N space-separated integers.',
    constraints: ['1 <= N <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.fenwick-tree', patternIds: ['fenwick-tree'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; OFF=10001; M=20005; bit=[0]*M; res=[]\nfor x in reversed(a):\n    i=x+OFF-1; s=0\n    while i>0: s+=bit[i]; i-=i&-i\n    res.append(s); i=x+OFF\n    while i<M: bit[i]+=1; i+=i&-i\nprint(*reversed(res))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n],res=new int[n],bit=new int[20005]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); for(int k=n-1;k>=0;k--){ int i=a[k]+10001-1,s=0; while(i>0){s+=bit[i];i-=i&-i;} res[k]=s; i=a[k]+10001; while(i<20005){bit[i]++;i+=i&-i;} } StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(res[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint bit[20005];\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n),res(n); for(int i=0;i<n;i++)cin>>a[i]; for(int k=n-1;k>=0;k--){ int i=a[k]+10001-1,s=0; while(i>0){s+=bit[i];i-=i&-i;} res[k]=s; i=a[k]+10001; while(i<20005){bit[i]++;i+=i&-i;} } for(int i=0;i<n;i++)cout<<(i?" ":"")<<res[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint bit[20005];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n),*res=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); for(int k=n-1;k>=0;k--){ int i=a[k]+10001-1,s=0; while(i>0){s+=bit[i];i-=i&-i;} res[k]=s; i=a[k]+10001; while(i<20005){bit[i]++;i+=i&-i;} } for(int i=0;i<n;i++)printf("%s%d",i?" ":"",res[i]); puts(""); free(a);free(res); return 0; }\n',
    },
    pairs: [[5,2,6,1], [-1], [-1,-1], [1,2,3,4], [4,3,2,1], [2,0,1], [5,5,5,5], [-10000,10000,-10000], [9,1,8,2,7,3], [10,9,8,7,6,5], [1,1,2,2], [0,-1,0,1], [3,3,1,2], [7,5,6,4], [100,50,75,25]],
    makeCase: a => { const bit = Array(20005).fill(0), res = Array(a.length); for (let k = a.length - 1; k >= 0; k--) { let i = a[k] + 10000, s = 0; while (i > 0) { s += bit[i]; i -= i & -i; } res[k] = s; i = a[k] + 10001; while (i < 20005) { bit[i]++; i += i & -i; } } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${res.join(' ')}\n` }; },
    explanations: ['Counts right-smaller for [5,2,6,1] are [2,1,1,0].', 'Single element -> 0.'],
  }),

  // 21. Adv Greedy: IPO Capital Maximization
  buildAdvSpec({
    slug: 'ipo',
    title: 'IPO Capital Maximization',
    description: 'Given K project picks, initial capital W, and N projects with (profit[i], capital[i]) where picking project i requires current capital >= capital[i] and adds profit[i] to capital, print the maximum final capital.',
    inputFormat: 'Line 1: K W N. Line 2: N profits. Line 3: N capitals.',
    outputFormat: '64-bit integer final capital.',
    constraints: ['1 <= K, N <= 10^5', '0 <= W, profit[i], capital[i] <= 10^9'],
    primaryTopicId: 'advanced-greedy', subtopicId: 'advanced-greedy.heap-greedy', patternIds: ['top-k', 'scheduling'],
    referenceSolutions: {
      python: 'import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nk,w,n=d[0],d[1],d[2]; p=d[3:3+n]; c=d[3+n:3+2*n]\npr=sorted(zip(c,p)); h=[]; i=0\nfor _ in range(min(k,n)):\n    while i<n and pr[i][0]<=w: heapq.heappush(h,-pr[i][1]); i+=1\n    if not h: break\n    w+=-heapq.heappop(h)\nprint(w)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int k=sc.nextInt(); long w=sc.nextLong(); int n=sc.nextInt(); long[] p=new long[n],c=new long[n]; for(int i=0;i<n;i++)p[i]=sc.nextLong(); for(int i=0;i<n;i++)c[i]=sc.nextLong(); Integer[] idx=new Integer[n]; for(int i=0;i<n;i++)idx[i]=i; Arrays.sort(idx,Comparator.comparingLong(i->c[i])); PriorityQueue<Long> pq=new PriorityQueue<>(Collections.reverseOrder()); int ptr=0; for(int step=0;step<Math.min(k,n);step++){ while(ptr<n&&c[idx[ptr]]<=w)pq.add(p[idx[ptr++]]); if(pq.isEmpty())break; w+=pq.poll(); } System.out.println(w); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int k,n; long long w; cin>>k>>w>>n; vector<pair<long long,long long>> pr(n); for(int i=0;i<n;i++)cin>>pr[i].second; for(int i=0;i<n;i++)cin>>pr[i].first; sort(pr.begin(),pr.end()); priority_queue<long long> pq; int i=0; for(int s=0;s<min(k,n);s++){while(i<n&&pr[i].first<=w)pq.push(pr[i++].second);if(pq.empty())break;w+=pq.top();pq.pop();} cout<<w<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long c,p;}Pr;\nint cmp(const void*x,const void*y){const Pr*a=x,*b=y;return(a->c>b->c)-(a->c<b->c);}\nlong long h[100005]; int hs=0;\nvoid push(long long v){int i=++hs;while(i>1&&h[i/2]<v){h[i]=h[i/2];i/=2;}h[i]=v;}\nlong long pop(void){long long r=h[1],v=h[hs--];int i=1;while(2*i<=hs){int c=2*i;if(c<hs&&h[c+1]>h[c])c++;if(v>=h[c])break;h[i]=h[c];i=c;}h[i]=v;return r;}\nint main(void){ int k,n; long long w; if(scanf("%d %lld %d",&k,&w,&n)!=3)return 0; Pr*a=malloc(sizeof(Pr)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i].p); for(int i=0;i<n;i++)scanf("%lld",&a[i].c); qsort(a,n,sizeof(Pr),cmp); int ptr=0,lim=k<n?k:n; for(int s=0;s<lim;s++){while(ptr<n&&a[ptr].c<=w)push(a[ptr++].p);if(!hs)break;w+=pop();} printf("%lld\\n",w); free(a); return 0; }\n',
    },
    pairs: [
      [2,0,[1,2,3],[0,1,1]], [3,0,[1,2,3],[0,1,2]], [1,0,[1,2],[1,2]], [5,10,[5,5],[0,0]],
      [1,2,[10,20,30],[0,1,2]], [2,1,[5,10,15],[1,6,16]], [10,0,[100],[0]], [2,5,[0,0],[0,0]],
      [3,1,[2,4,6,8],[0,3,7,15]], [2,1000000000,[1000000000,1000000000],[0,0]], [1,0,[10],[1]],
      [4,2,[3,5,7,9],[0,2,5,12]], [2,0,[5,1,2],[0,0,5]], [3,3,[4,5,6],[1,2,3]], [2,2,[10,20],[2,12]],
    ],
    makeCase: ([k, w, p, c]) => {
      const pr = p.map((pv, i) => [c[i], pv]).sort((a, b) => a[0] - b[0]);
      const avail = []; let cur = BigInt(w), ptr = 0;
      for (let s = 0; s < Math.min(k, p.length); s++) {
        while (ptr < pr.length && BigInt(pr[ptr][0]) <= cur) avail.push(pr[ptr++][1]);
        if (!avail.length) break;
        let bi = 0; for (let j = 1; j < avail.length; j++) if (avail[j] > avail[bi]) bi = j;
        cur += BigInt(avail.splice(bi, 1)[0]);
      }
      return { input: `${k} ${w} ${p.length}\n${p.join(' ')}\n${c.join(' ')}\n`, output: `${cur}\n` };
    },
    explanations: ['Pick project 0 (p=1), then project 2 (p=3) -> capital 4.', 'Pick all 3 projects -> capital 6.'],
  }),

  // 22. Adv Greedy: Course Schedule III
  buildAdvSpec({
    slug: 'course-schedule-iii',
    title: 'Course Schedule III (Max Courses Before Deadlines)',
    description: 'Given N courses each with `(duration, lastDay)` starting at day 0, find the maximum number of courses you can complete (each must finish on or before its `lastDay`).',
    inputFormat: 'Line 1: N. Next N lines: `duration lastDay`.',
    outputFormat: 'Integer maximum courses.',
    constraints: ['1 <= N <= 10^4', '1 <= duration, lastDay <= 10^4'],
    primaryTopicId: 'advanced-greedy', subtopicId: 'advanced-greedy.scheduling', patternIds: ['scheduling', 'sorting-decisions'],
    referenceSolutions: {
      python: 'import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; cs=sorted([(d[1+2*i],d[2+2*i]) for i in range(n)],key=lambda x:x[1])\nh=[]; tot=0\nfor dur,end in cs:\n    tot+=dur; heapq.heappush(h,-dur)\n    if tot>end: tot-=-heapq.heappop(h)\nprint(len(h))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[][] c=new int[n][2]; for(int i=0;i<n;i++){c[i][0]=sc.nextInt();c[i][1]=sc.nextInt();} Arrays.sort(c,Comparator.comparingInt(a->a[1])); PriorityQueue<Integer> pq=new PriorityQueue<>(Collections.reverseOrder()); int tot=0; for(int[] p:c){tot+=p[0];pq.add(p[0]);if(tot>p[1])tot-=pq.poll();} System.out.println(pq.size()); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<pair<int,int>> c(n); for(int i=0;i<n;i++)cin>>c[i].first>>c[i].second; sort(c.begin(),c.end(),[](auto&a,auto&b){return a.second<b.second;}); priority_queue<int> pq; int tot=0; for(auto&[d,e]:c){tot+=d;pq.push(d);if(tot>e){tot-=pq.top();pq.pop();}} cout<<pq.size()<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int d,e;}C;\nint cmp(const void*x,const void*y){const C*a=x,*b=y;return a->e-b->e;}\nint h[10005],hs=0;\nvoid push(int v){int i=++hs;while(i>1&&h[i/2]<v){h[i]=h[i/2];i/=2;}h[i]=v;}\nint pop(void){int r=h[1],v=h[hs--],i=1;while(2*i<=hs){int c=2*i;if(c<hs&&h[c+1]>h[c])c++;if(v>=h[c])break;h[i]=h[c];i=c;}h[i]=v;return r;}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; C*c=malloc(sizeof(C)*n); for(int i=0;i<n;i++)scanf("%d %d",&c[i].d,&c[i].e); qsort(c,n,sizeof(C),cmp); int tot=0; for(int i=0;i<n;i++){tot+=c[i].d;push(c[i].d);if(tot>c[i].e)tot-=pop();} printf("%d\\n",hs); free(c); return 0; }\n',
    },
    pairs: [
      [[100,200],[200,1300],[1000,1250],[2000,3200]], [[1,2]], [[3,2],[4,3]],
      [[5,5],[4,6],[2,6]], [[1,2],[2,3]], [[7,17],[3,12],[10,20],[9,10],[5,20],[10,19],[4,18]],
      [[5,15],[3,19],[6,7],[2,10],[5,16],[8,14],[10,11],[2,19]], [[10,5]], [[1,1],[1,1]],
      [[2,5],[2,5],[2,5]], [[1,10],[2,10],[3,10],[4,10]], [[5,5],[2,6],[2,6]], [[4,10],[3,10],[3,10]],
      [[10,10],[1,2]], [[3,3],[2,4],[1,5]],
    ],
    makeCase: cs => { const s = [...cs].sort((a, b) => a[1] - b[1]); const h = []; let tot = 0; for (const [d, e] of s) { tot += d; h.push(d); if (tot > e) { let bi = 0; for (let j = 1; j < h.length; j++) if (h[j] > h[bi]) bi = j; tot -= h.splice(bi, 1)[0]; } } return { input: `${cs.length}\n${cs.map(c => c.join(' ')).join('\n')}\n`, output: `${h.length}\n` }; },
    explanations: ['Complete 3 courses.', 'Only 1 course -> 1.'],
  }),

  // 23. Mixed Patterns: Median of Two Sorted Arrays
  buildAdvSpec({
    slug: 'median-of-two-sorted-arrays',
    title: 'Median of Two Sorted Arrays',
    description: 'Given two sorted integer arrays nums1 (length N) and nums2 (length M, N + M >= 1), find the median of the combined sorted array and print it formatted to 5 decimal places (or exact, e.g. `%.5f`).',
    inputFormat: 'Line 1: N M. Line 2 (if N > 0): N sorted integers. Line 3 (if M > 0): M sorted integers.',
    outputFormat: 'Median printed with 5 digits after the decimal point (`%.5f`).',
    constraints: ['0 <= N, M <= 10^5', 'N + M >= 1', '-10^6 <= val <= 10^6'],
    primaryTopicId: 'mixed-patterns', subtopicId: 'mixed-patterns.binary-search-greedy', patternIds: ['binary-search'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; a=d[2:2+n]; b=d[2+n:2+n+m]\nif len(a)>len(b): a,b=b,a\nx,y=len(a),len(b); lo,hi=0,x\nwhile lo<=hi:\n    px=(lo+hi)//2; py=(x+y+1)//2-px\n    lx=-10**18 if px==0 else a[px-1]; rx=10**18 if px==x else a[px]\n    ly=-10**18 if py==0 else b[py-1]; ry=10**18 if py==y else b[py]\n    if lx<=ry and ly<=rx:\n        med=max(lx,ly) if (x+y)%2 else (max(lx,ly)+min(rx,ry))/2.0\n        print(f"{med:.5f}"); break\n    elif lx>ry: hi=px-1\n    else: lo=px+1\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); int[] a=new int[n],b=new int[m]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); for(int i=0;i<m;i++)b[i]=sc.nextInt(); if(a.length>b.length){int[] t=a;a=b;b=t;} int x=a.length,y=b.length,lo=0,hi=x; while(lo<=hi){ int px=(lo+hi)/2,py=(x+y+1)/2-px; long lx=(px==0)?Long.MIN_VALUE:a[px-1],rx=(px==x)?Long.MAX_VALUE:a[px]; long ly=(py==0)?Long.MIN_VALUE:b[py-1],ry=(py==y)?Long.MAX_VALUE:b[py]; if(lx<=ry&&ly<=rx){ double med=((x+y)%2==1)?Math.max(lx,ly):(Math.max(lx,ly)+Math.min(rx,ry))/2.0; System.out.printf(Locale.US,"%.5f%n",med); return; } else if(lx>ry)hi=px-1; else lo=px+1; } } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <iomanip>\n#include <climits>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<int> a(n),b(m); for(int i=0;i<n;i++)cin>>a[i]; for(int i=0;i<m;i++)cin>>b[i]; if(a.size()>b.size())swap(a,b); int x=a.size(),y=b.size(),lo=0,hi=x; while(lo<=hi){ int px=(lo+hi)/2,py=(x+y+1)/2-px; long long lx=px==0?LLONG_MIN:a[px-1],rx=px==x?LLONG_MAX:a[px]; long long ly=py==0?LLONG_MIN:b[py-1],ry=py==y?LLONG_MAX:b[py]; if(lx<=ry&&ly<=rx){ double med=((x+y)&1)?(double)max(lx,ly):(max(lx,ly)+min(rx,ry))/2.0; cout<<fixed<<setprecision(5)<<med<<"\\n"; return 0; } else if(lx>ry)hi=px-1; else lo=px+1; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <limits.h>\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; int*a=malloc(sizeof(int)*(n+1)),*b=malloc(sizeof(int)*(m+1)); for(int i=0;i<n;i++)scanf("%d",&a[i]); for(int i=0;i<m;i++)scanf("%d",&b[i]); if(n>m){int*t=a;a=b;b=t;int tt=n;n=m;m=tt;} int lo=0,hi=n; while(lo<=hi){ int px=(lo+hi)/2,py=(n+m+1)/2-px; long long lx=px==0?LLONG_MIN:a[px-1],rx=px==n?LLONG_MAX:a[px]; long long ly=py==0?LLONG_MIN:b[py-1],ry=py==m?LLONG_MAX:b[py]; if(lx<=ry&&ly<=rx){ long long mx=lx>ly?lx:ly,mn=rx<ry?rx:ry; double med=((n+m)&1)?(double)mx:(mx+mn)/2.0; printf("%.5f\\n",med); break; } else if(lx>ry)hi=px-1; else lo=px+1; } free(a);free(b); return 0; }\n',
    },
    pairs: [
      [[1,3],[2]], [[1,2],[3,4]], [[],[1]], [[2],[]], [[0,0],[0,0]],
      [[-5,3,6],[-2,4,10]], [[1,2,3],[4,5,6]], [[100],[1,2,3,4]], [[1,3,5,7],[2,4,6,8]],
      [[1],[1]], [[-10,-5],[5,10]], [[1,2,3,4,5],[]], [[],[2,3]], [[1,2],[1,2]], [[1,4,7],[2,5,8,11]],
    ],
    makeCase: ([a, b]) => {
      const c = [...a, ...b].sort((x, y) => x - y), n = c.length;
      const med = n % 2 ? c[(n - 1) / 2] : (c[n / 2 - 1] + c[n / 2]) / 2;
      const l1 = a.length ? `\n${a.join(' ')}` : '', l2 = b.length ? `\n${b.join(' ')}` : '';
      return { input: `${a.length} ${b.length}${l1}${l2}\n`, output: `${med.toFixed(5)}\n` };
    },
    explanations: ['Merged [1,2,3] -> 2.00000.', 'Merged [1,2,3,4] -> 2.50000.'],
  }),

  // 24. Mixed Patterns: Minimum Window Substring
  buildAdvSpec({
    slug: 'minimum-window-substring',
    title: 'Minimum Window Substring',
    description: 'Given strings S and T (ASCII letters), find the minimum-length contiguous substring of S that contains every character of T (including multiplicity). If no such window exists, print EMPTY.',
    inputFormat: 'Line 1: S. Line 2: T.',
    outputFormat: 'Minimum window substring, or EMPTY.',
    constraints: ['1 <= |S|, |T| <= 10^5'],
    primaryTopicId: 'mixed-patterns', subtopicId: 'mixed-patterns.hashing-window', patternIds: ['variable-window', 'frequency-window'],
    referenceSolutions: {
      python: 'from collections import Counter\ns=input().strip(); t=input().strip(); need=Counter(t); miss=len(t); l=0; best=(10**9,0)\nfor r,ch in enumerate(s):\n    if need[ch]>0: miss-=1\n    need[ch]-=1\n    while miss==0:\n        if r-l+1<best[0]: best=(r-l+1,l)\n        need[s[l]]+=1\n        if need[s[l]]>0: miss+=1\n        l+=1\nprint("EMPTY" if best[0]>len(s) else s[best[1]:best[1]+best[0]])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String s=sc.next(),t=sc.next(); int[] need=new int[128]; for(char c:t.toCharArray())need[c]++; int miss=t.length(),l=0,bl=0,bi=0,best=Integer.MAX_VALUE; for(int r=0;r<s.length();r++){ char c=s.charAt(r); if(need[c]>0)miss--; need[c]--; while(miss==0){ if(r-l+1<best){best=r-l+1;bi=l;} char lc=s.charAt(l++); need[lc]++; if(need[lc]>0)miss++; } } System.out.println(best==Integer.MAX_VALUE?"EMPTY":s.substring(bi,bi+best)); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <climits>\nusing namespace std;\nint main(){ string s,t; cin>>s>>t; int need[128]={0}; for(unsigned char c:t)need[c]++; int miss=t.size(),l=0,bi=0,best=INT_MAX; for(int r=0;r<(int)s.size();r++){ unsigned char c=s[r]; if(need[c]>0)miss--; need[c]--; while(miss==0){ if(r-l+1<best){best=r-l+1;bi=l;} unsigned char lc=s[l++]; need[lc]++; if(need[lc]>0)miss++; } } cout<<(best==INT_MAX?"EMPTY":s.substr(bi,best))<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <limits.h>\nchar s[100005],t[100005];\nint main(void){ if(scanf("%100000s %100000s",s,t)!=2)return 0; int ns=strlen(s),nt=strlen(t),need[128]={0}; for(int i=0;i<nt;i++)need[(unsigned char)t[i]]++; int miss=nt,l=0,bi=0,best=INT_MAX; for(int r=0;r<ns;r++){ unsigned char c=s[r]; if(need[c]>0)miss--; need[c]--; while(miss==0){ if(r-l+1<best){best=r-l+1;bi=l;} unsigned char lc=s[l++]; need[lc]++; if(need[lc]>0)miss++; } } if(best==INT_MAX)puts("EMPTY"); else printf("%.*s\\n",best,s+bi); return 0; }\n',
    },
    pairs: [
      ['ADOBECODEBANC','ABC'], ['a','a'], ['a','aa'], ['ab','b'], ['ab','a'],
      ['aa','aa'], ['bba','ab'], ['cabwefgewcwaefgcf','cae'], ['abc','xyz'], ['aabbcc','abc'],
      ['ADOBECODEBANC','AABC'], ['thisisateststring','tist'], ['geeksforgeeks','ork'], ['abcde','ea'], ['zzzz','zz'],
    ],
    makeCase: ([s, t]) => {
      const need = Array(128).fill(0); for (const c of t) need[c.charCodeAt(0)]++;
      let miss = t.length, l = 0, bi = 0, best = 1e9;
      for (let r = 0; r < s.length; r++) {
        const c = s.charCodeAt(r); if (need[c] > 0) miss--; need[c]--;
        while (miss === 0) { if (r - l + 1 < best) { best = r - l + 1; bi = l; } const lc = s.charCodeAt(l++); need[lc]++; if (need[lc] > 0) miss++; }
      }
      return { input: `${s}\n${t}\n`, output: `${best > s.length ? 'EMPTY' : s.slice(bi, bi + best)}\n` };
    },
    explanations: ['"BANC" has length 4 and contains A, B, C.', 'Single match "a".'],
  }),

  // 25. Mixed Patterns: Largest Rectangle in Histogram
  buildAdvSpec({
    slug: 'largest-rectangle-in-histogram',
    title: 'Largest Rectangle in Histogram',
    description: 'Given N non-negative bar heights of width 1 in a histogram, find the area of the largest rectangle that can be formed inside the histogram.',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: '64-bit integer maximum area.',
    constraints: ['1 <= N <= 10^5', '0 <= heights[i] <= 10^4'],
    primaryTopicId: 'mixed-patterns', subtopicId: 'mixed-patterns.range-sorting', patternIds: ['monotonic-increasing-stack'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]+[0]; st=[]; ans=0\nfor i,h in enumerate(a):\n    while st and a[st[-1]]>=h:\n        ht=a[st.pop()]; w=i if not st else i-st[-1]-1; ans=max(ans,ht*w)\n    st.append(i)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n+1]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); int[] st=new int[n+1]; int top=0; long ans=0; for(int i=0;i<=n;i++){ while(top>0&&a[st[top-1]]>=a[i]){ long h=a[st[--top]],w=(top==0)?i:i-st[top-1]-1; ans=Math.max(ans,h*w); } st[top++]=i; } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n+1,0); for(int i=0;i<n;i++)cin>>a[i]; vector<int> st; long long ans=0; for(int i=0;i<=n;i++){while(!st.empty()&&a[st.back()]>=a[i]){long long h=a[st.back()];st.pop_back();long long w=st.empty()?i:i-st.back()-1;ans=max(ans,h*w);}st.push_back(i);} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long*a=calloc(n+1,sizeof(long long)); int*st=malloc(sizeof(int)*(n+1)); for(int i=0;i<n;i++)scanf("%lld",&a[i]); int top=0; long long ans=0; for(int i=0;i<=n;i++){while(top>0&&a[st[top-1]]>=a[i]){long long h=a[st[--top]],w=top==0?i:i-st[top-1]-1;if(h*w>ans)ans=h*w;}st[top++]=i;} printf("%lld\\n",ans); free(a);free(st); return 0; }\n',
    },
    pairs: [[2,1,5,6,2,3], [2,4], [0], [5], [1,2,3,4,5], [5,4,3,2,1], [0,9], [2,1,2], [4,2,0,3,2,5], [6,2,5,4,5,1,6], [10000,10000,10000], [1,1,1,1,1], [3,6,5,7,4,8,1,0], [2,0,2], [1,2,2,1]],
    makeCase: arr => { const a = [...arr, 0], st = []; let ans = 0; for (let i = 0; i < a.length; i++) { while (st.length && a[st[st.length - 1]] >= a[i]) { const h = a[st.pop()], w = st.length ? i - st[st.length - 1] - 1 : i; ans = Math.max(ans, h * w); } st.push(i); } return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['Bars 5 and 6 form 5 x 2 = 10.', 'Width 2 at height 2 gives 4.'],
  }),

  // 26. Mixed Patterns: Count of Range Sum
  buildAdvSpec({
    slug: 'count-of-range-sum',
    title: 'Count of Range Sum in [lower, upper]',
    description: 'Given an integer array nums of length N and bounds `lower <= upper`, count the number of non-empty subarrays whose sum lies in [lower, upper] inclusive.',
    inputFormat: 'Line 1: N lower upper. Line 2: N integers.',
    outputFormat: '64-bit integer count.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= nums[i], lower, upper <= 10^9'],
    primaryTopicId: 'mixed-patterns', subtopicId: 'mixed-patterns.range-sorting', patternIds: ['merge-sort', 'range-sum'],
    difficultyScore: 9,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,lo,hi=d[0],d[1],d[2]; p=[0]*(n+1)\nfor i in range(n): p[i+1]=p[i]+d[3+i]\ndef ms(l,r):\n    if r-l<=1: return 0\n    m=(l+r)//2; cnt=ms(l,m)+ms(m,r); j=k=m\n    for x in p[l:m]:\n        while j<r and p[j]-x<lo: j+=1\n        while k<r and p[k]-x<=hi: k+=1\n        cnt+=k-j\n    p[l:r]=sorted(p[l:r]); return cnt\nprint(ms(0,n+1))\n',
      java: 'import java.util.*; public class Solution { static long lo,hi; static long[] p,tmp; static long ms(int l,int r){ if(r-l<=1)return 0; int m=(l+r)>>>1; long cnt=ms(l,m)+ms(m,r); int j=m,k=m,t=l,q=m; for(int i=l;i<m;i++){ while(j<r&&p[j]-p[i]<lo)j++; while(k<r&&p[k]-p[i]<=hi)k++; cnt+=k-j; while(q<r&&p[q]<p[i])tmp[t++]=p[q++]; tmp[t++]=p[i]; } while(q<r)tmp[t++]=p[q++]; System.arraycopy(tmp,l,p,l,r-l); return cnt; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); lo=sc.nextLong(); hi=sc.nextLong(); p=new long[n+1]; tmp=new long[n+1]; for(int i=0;i<n;i++)p[i+1]=p[i]+sc.nextLong(); System.out.println(ms(0,n+1)); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nlong long lo,hi;\nlong long ms(vector<long long>&p,vector<long long>&tmp,int l,int r){ if(r-l<=1)return 0; int m=l+(r-l)/2; long long cnt=ms(p,tmp,l,m)+ms(p,tmp,m,r); int j=m,k=m,t=l,q=m; for(int i=l;i<m;i++){while(j<r&&p[j]-p[i]<lo)j++;while(k<r&&p[k]-p[i]<=hi)k++;cnt+=k-j;while(q<r&&p[q]<p[i])tmp[t++]=p[q++];tmp[t++]=p[i];} while(q<r)tmp[t++]=p[q++]; for(int i=l;i<r;i++)p[i]=tmp[i]; return cnt; }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n>>lo>>hi; vector<long long> p(n+1,0),tmp(n+1); long long x; for(int i=0;i<n;i++){cin>>x;p[i+1]=p[i]+x;} cout<<ms(p,tmp,0,n+1)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nlong long lo,hi,*p,*tmp;\nlong long ms(int l,int r){ if(r-l<=1)return 0; int m=l+(r-l)/2; long long cnt=ms(l,m)+ms(m,r); int j=m,k=m,t=l,q=m; for(int i=l;i<m;i++){while(j<r&&p[j]-p[i]<lo)j++;while(k<r&&p[k]-p[i]<=hi)k++;cnt+=k-j;while(q<r&&p[q]<p[i])tmp[t++]=p[q++];tmp[t++]=p[i];} while(q<r)tmp[t++]=p[q++]; for(int i=l;i<r;i++)p[i]=tmp[i]; return cnt; }\nint main(void){ int n; if(scanf("%d %lld %lld",&n,&lo,&hi)!=3)return 0; p=calloc(n+1,sizeof(long long)); tmp=malloc(sizeof(long long)*(n+1)); for(int i=0;i<n;i++){long long x;scanf("%lld",&x);p[i+1]=p[i]+x;} printf("%lld\\n",ms(0,n+1)); free(p);free(tmp); return 0; }\n',
    },
    pairs: [
      [[-2,5,-1], -2, 2], [[0], 0, 0], [[-2147483647,0,-2147483647,2147483647], -564, 3864],
      [[1,2,3], 3, 6], [[-1,-1,-1], -2, -1], [[0,0,0], 0, 0], [[5], -5, 4],
      [[1,-1,1,-1], 0, 1], [[10,20,30], 10, 30], [[-3,2,4,-1,5], 1, 5],
      [[1000000000,1000000000], 1000000000, 2000000000], [[1,1,1,1], 2, 3], [[0,-3,1,2], -1, 2],
      [[7,-7,7,-7], 0, 0], [[-5,10,-5,10], 0, 10],
    ],
    makeCase: ([arr, lo, hi]) => { const p = [0n]; for (const x of arr) p.push(p[p.length - 1] + BigInt(x)); const L = BigInt(lo), H = BigInt(hi); let cnt = 0; for (let i = 0; i < arr.length; i++) for (let j = i + 1; j <= arr.length; j++) { const s = p[j] - p[i]; if (s >= L && s <= H) cnt++; } return { input: `${arr.length} ${lo} ${hi}\n${arr.join(' ')}\n`, output: `${cnt}\n` }; },
    explanations: ['Ranges [0,0], [2,2], [0,2] have sums -2, -1, 2 -> 3.', 'Single 0 in [0, 0] -> 1.'],
  }),
];

module.exports = { advancedLegacyRepairBatch2 };
