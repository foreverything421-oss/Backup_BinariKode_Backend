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
  hints = ['Identify the DP recurrence, Fenwick tree, or DSU invariant.', 'Check modulo 10^9+7, 64-bit integer overflow, and boundary cases.'],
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
    originReference: `batches/advancedLegacyRepairBatch12C.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch12C.v1.js#${slug}`,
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

let _seed = 717171;
const rnd = (n) => { _seed = (Math.imul(_seed, 1664525) + 1013904223) >>> 0; return _seed % n; };

const advancedLegacyRepairBatch12C = [];

// 1. count-ways-to-distribute-candies
{
  const MOD = 1000000007n;
  const solve = (n, k) => {
    const dp = Array(k + 1).fill(0n);
    dp[0] = 1n;
    for (let i = 1; i <= n; i++) {
      for (let j = Math.min(i, k); j >= 1; j--) {
        dp[j] = (dp[j - 1] + BigInt(j) * dp[j]) % MOD;
      }
      dp[0] = 0n;
    }
    return dp[k].toString();
  };
  const cases = [[3, 2], [4, 2], [20, 5], [1, 1], [5, 5], [10, 1], [100, 10], [500, 50], [1000, 100], [1000, 500]];
  for (let i = 0; i < 10; i++) { const n = 2 + rnd(30); cases.push([n, 1 + rnd(n)]); }
  const rs = {
    python: `import sys\nn,k=map(int,sys.stdin.read().split());M=1000000007\ndp=[0]*(k+1);dp[0]=1\nfor i in range(1,n+1):\n    for j in range(min(i,k),0,-1):dp[j]=(dp[j-1]+j*dp[j])%M\n    dp[0]=0\nprint(dp[k])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();long M=1000000007L;long[]dp=new long[k+1];dp[0]=1;for(int i=1;i<=n;i++){for(int j=Math.min(i,k);j>=1;j--)dp[j]=(dp[j-1]+j*dp[j])%M;dp[0]=0;}System.out.println(dp[k]);}}\n`,
    cpp: `#include <stdio.h>\nlong long dp[1005];int main(){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;long long M=1000000007LL;dp[0]=1;for(int i=1;i<=n;i++){for(int j=(i<k?i:k);j>=1;j--)dp[j]=(dp[j-1]+j*dp[j])%M;dp[0]=0;}printf("%lld\\n",dp[k]);return 0;}\n`,
    c: `#include <stdio.h>\nlong long dp[1005];int main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;long long M=1000000007LL;dp[0]=1;for(int i=1;i<=n;i++){for(int j=(i<k?i:k);j>=1;j--)dp[j]=(dp[j-1]+j*dp[j])%M;dp[0]=0;}printf("%lld\\n",dp[k]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'count-ways-to-distribute-candies', title: 'Count Ways to Distribute Candies',
    description: 'Given n unique candies and k identical bags, return the number of ways to distribute all candies such that each bag has at least 1 candy, modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: 'Stirling number of second kind S(n,k) mod 10^9+7.', constraints: '1 <= k <= n <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('j*dp[j]', 'dp[j]'),
      java: rs.java.replace('j*dp[j]', 'dp[j]'),
      cpp: rs.cpp.replace('j*dp[j]', 'dp[j]'),
      c: rs.c.replace('j*dp[j]', 'dp[j]'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['S(3,2) = 3.', 'S(4,2) = 7.'],
  }));
}

// 2. count-ways-to-group-overlapping-ranges
{
  const MOD = 1000000007n;
  const solve = (ranges) => {
    const a = [...ranges].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    let groups = 0, mx = -1;
    for (const [l, r] of a) {
      if (l > mx) groups++;
      mx = Math.max(mx, r);
    }
    let ans = 1n;
    for (let i = 0; i < groups; i++) ans = (ans * 2n) % MOD;
    return ans.toString();
  };
  const cases = [[[6, 10], [5, 15]], [[1, 3], [10, 20], [2, 5], [4, 8]], [[0, 0]], [[1, 2], [2, 3]]];
  for (let i = 0; i < 16; i++) {
    const n = 1 + rnd(12);
    cases.push(Array.from({ length: n }, () => { const a = rnd(30); return [a, a + rnd(10)]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];rs=sorted((d[2+2*i],d[3+2*i]) for i in range(n))\ng=0;mx=-1\nfor l,r in rs:\n    if l>mx:g+=1\n    mx=max(mx,r)\nprint(pow(2,g,1000000007))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]rs=new int[n][2];for(int i=0;i<n;i++){rs[i][0]=sc.nextInt();rs[i][1]=sc.nextInt();}Arrays.sort(rs,(a,b)->a[0]!=b[0]?Integer.compare(a[0],b[0]):Integer.compare(a[1],b[1]));int mx=-1;long ans=1,M=1000000007L;for(int[]r:rs){if(r[0]>mx)ans=ans*2%M;mx=Math.max(mx,r[1]);}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int l,r;}R;int cmp(const void*a,const void*b){const R*x=(const R*)a,*y=(const R*)b;return x->l!=y->l?(x->l>y->l)-(x->l<y->l):(x->r>y->r)-(x->r<y->r);}\nR rs[100005];int main(){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",&rs[i].l,&rs[i].r);qsort(rs,n,sizeof(R),cmp);int mx=-1;long long ans=1,M=1000000007LL;for(int i=0;i<n;i++){if(rs[i].l>mx)ans=ans*2%M;if(rs[i].r>mx)mx=rs[i].r;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int l,r;}R;int cmp(const void*a,const void*b){const R*x=(const R*)a,*y=(const R*)b;return x->l!=y->l?(x->l>y->l)-(x->l<y->l):(x->r>y->r)-(x->r<y->r);}\nR rs[100005];int main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",&rs[i].l,&rs[i].r);qsort(rs,n,sizeof(R),cmp);int mx=-1;long long ans=1,M=1000000007LL;for(int i=0;i<n;i++){if(rs[i].l>mx)ans=ans*2%M;if(rs[i].r>mx)mx=rs[i].r;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'count-ways-to-group-overlapping-ranges', title: 'Count Ways to Group Overlapping Ranges',
    description: 'Given 2D integer array ranges, split them into 2 groups (possibly empty) such that overlapping ranges belong to the same group. Return total ways modulo 10^9 + 7.',
    inputFormat: 'Line 1: n 2. Next n lines: start end.', outputFormat: '2^(merged components) mod 10^9+7.', constraints: '1 <= n <= 10^5\n0 <= start <= end <= 10^9',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('l>mx', 'l>=mx'),
      java: rs.java.replace('r[0]>mx', 'r[0]>=mx'),
      cpp: rs.cpp.replace('rs[i].l>mx', 'rs[i].l>=mx'),
      c: rs.c.replace('rs[i].l>mx', 'rs[i].l>=mx'),
    },
    pairs: cases, makeCase: (rg) => ({ input: `${rg.length} 2\n${rg.map(x => x.join(' ')).join('\n')}\n`, output: solve(rg) }),
    explanations: ['Both overlap -> 1 merged component -> 2^1 = 2.', '2 merged components -> 2^2 = 4.'],
  }));
}

// 3. count-ways-to-make-array-with-product
{
  const MOD = 1000000007n;
  const modPow = (a, b) => { let r = 1n; for (; b; b >>= 1n, a = a * a % MOD) if (b & 1n) r = r * a % MOD; return r; };
  const N = 10020;
  const fact = Array(N + 1).fill(1n), inv = Array(N + 1).fill(1n);
  for (let i = 1; i <= N; i++) fact[i] = fact[i - 1] * BigInt(i) % MOD;
  inv[N] = modPow(fact[N], MOD - 2n);
  for (let i = N; i >= 1; i--) inv[i - 1] = inv[i] * BigInt(i) % MOD;
  const C = (a, b) => fact[a] * inv[b] % MOD * inv[a - b] % MOD;
  const solve = (qs) => qs.map(([n, k]) => {
    let ans = 1n, v = k;
    for (let p = 2; p * p <= v; p++) {
      if (v % p === 0) {
        let e = 0;
        while (v % p === 0) { v /= p; e++; }
        ans = ans * C(n + e - 1, e) % MOD;
      }
    }
    if (v > 1) ans = ans * BigInt(n) % MOD;
    return ans.toString();
  }).join(' ');
  const cases = [[[2, 6], [5, 1], [73, 660]], [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]], [[10000, 10000], [10000, 8192]]];
  for (let i = 0; i < 17; i++) {
    const q = 1 + rnd(6);
    cases.push(Array.from({ length: q }, () => [1 + rnd(30), 1 + rnd(100)]));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nq=d[0];M=1000000007;N=10020\nfact=[1]*(N+1)\nfor i in range(1,N+1):fact[i]=fact[i-1]*i%M\ninv=[1]*(N+1);inv[N]=pow(fact[N],M-2,M)\nfor i in range(N,0,-1):inv[i-1]=inv[i]*i%M\ndef C(a,b):return fact[a]*inv[b]%M*inv[a-b]%M\nout=[]\nfor i in range(q):\n    n,k=d[2+2*i],d[3+2*i];ans=1;v=k;p=2\n    while p*p<=v:\n        if v%p==0:\n            e=0\n            while v%p==0:v//=p;e+=1\n            ans=ans*C(n+e-1,e)%M\n        p+=1\n    if v>1:ans=ans*n%M\n    out.append(str(ans))\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{static long M=1000000007L;static long[]fact=new long[10025],inv=new long[10025];static long pow(long a,long b){long r=1;while(b>0){if((b&1)==1)r=r*a%M;a=a*a%M;b>>=1;}return r;}static long C(int a,int b){return fact[a]*inv[b]%M*inv[a-b]%M;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int q=sc.nextInt();sc.nextInt();fact[0]=1;for(int i=1;i<=10020;i++)fact[i]=fact[i-1]*i%M;inv[10020]=pow(fact[10020],M-2);for(int i=10020;i>=1;i--)inv[i-1]=inv[i]*i%M;StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int n=sc.nextInt(),v=sc.nextInt();long ans=1;for(int p=2;p*p<=v;p++)if(v%p==0){int e=0;while(v%p==0){v/=p;e++;}ans=ans*C(n+e-1,e)%M;}if(v>1)ans=ans*n%M;if(i>0)sb.append(' ');sb.append(ans);}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\nlong long M=1000000007LL,fact[10025],inv[10025];long long pw(long long a,long long b){long long r=1;while(b){if(b&1)r=r*a%M;a=a*a%M;b>>=1;}return r;}long long C(int a,int b){return fact[a]*inv[b]%M*inv[a-b]%M;}int main(){int q,c;if(scanf("%d%d",&q,&c)!=2)return 0;fact[0]=1;for(int i=1;i<=10020;i++)fact[i]=fact[i-1]*i%M;inv[10020]=pw(fact[10020],M-2);for(int i=10020;i>=1;i--)inv[i-1]=inv[i]*i%M;for(int i=0;i<q;i++){int n,v;scanf("%d%d",&n,&v);long long ans=1;for(int p=2;p*p<=v;p++)if(v%p==0){int e=0;while(v%p==0){v/=p;e++;}ans=ans*C(n+e-1,e)%M;}if(v>1)ans=ans*n%M;if(i)putchar(32);printf("%lld",ans);}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nlong long M=1000000007LL,fact[10025],inv[10025];long long pw(long long a,long long b){long long r=1;while(b){if(b&1)r=r*a%M;a=a*a%M;b>>=1;}return r;}long long C(int a,int b){return fact[a]*inv[b]%M*inv[a-b]%M;}int main(void){int q,c;if(scanf("%d%d",&q,&c)!=2)return 0;fact[0]=1;for(int i=1;i<=10020;i++)fact[i]=fact[i-1]*i%M;inv[10020]=pw(fact[10020],M-2);for(int i=10020;i>=1;i--)inv[i-1]=inv[i]*i%M;for(int i=0;i<q;i++){int n,v;scanf("%d%d",&n,&v);long long ans=1;for(int p=2;p*p<=v;p++)if(v%p==0){int e=0;while(v%p==0){v/=p;e++;}ans=ans*C(n+e-1,e)%M;}if(v>1)ans=ans*n%M;if(i)putchar(32);printf("%lld",ans);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'count-ways-to-make-array-with-product', title: 'Count Ways to Make Array With Product',
    description: 'Given queries[i] = [n_i, k_i], return for each query the number of ways to fill an array of length n_i with positive integers whose product is k_i, modulo 10^9 + 7.',
    inputFormat: 'Line 1: q 2. Next q lines: n k.', outputFormat: 'q space-separated counts mod 10^9+7.', constraints: '1 <= q <= 10^4\n1 <= n, k <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if v>1:ans=ans*n%M', ''),
      java: rs.java.replace('if(v>1)ans=ans*n%M;', ''),
      cpp: rs.cpp.replace('if(v>1)ans=ans*n%M;', ''),
      c: rs.c.replace('if(v>1)ans=ans*n%M;', ''),
    },
    pairs: cases, makeCase: (qs) => ({ input: `${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`, output: solve(qs) }),
    explanations: ['[2,6]->4, [5,1]->1, [73,660]->50734910.', 'Answers for single prime powers.'],
  }));
}

// 4. couples-holding-hands
{
  const solve = (row) => {
    const n = row.length / 2, p = Array.from({ length: n }, (_, i) => i);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    let comps = n;
    for (let i = 0; i < n; i++) {
      const a = row[2 * i] >> 1, b = row[2 * i + 1] >> 1;
      const ra = find(a), rb = find(b);
      if (ra !== rb) { p[ra] = rb; comps--; }
    }
    return n - comps;
  };
  const cases = [[0, 2, 1, 3], [3, 2, 0, 1], [0, 1, 2, 3], [0, 2, 4, 1, 3, 5]];
  for (let i = 0; i < 16; i++) {
    const n = (2 + rnd(6)) * 2;
    const a = Array.from({ length: n }, (_, k) => k);
    for (let k = n - 1; k; k--) { const j = rnd(k + 1); [a[k], a[j]] = [a[j], a[k]]; }
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a)//2;p=list(range(n));c=n\ndef find(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nfor i in range(n):\n    ra,rb=find(a[2*i]>>1),find(a[2*i+1]>>1)\n    if ra!=rb:p[ra]=rb;c-=1\nprint(n-c)\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p;static int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=m/2,c=n;int[]a=new int[m];for(int i=0;i<m;i++)a[i]=sc.nextInt();p=new int[n];for(int i=0;i<n;i++)p[i]=i;for(int i=0;i<n;i++){int ra=find(a[2*i]>>1),rb=find(a[2*i+1]>>1);if(ra!=rb){p[ra]=rb;c--;}}System.out.println(n-c);}}\n`,
    cpp: `#include <stdio.h>\nint p[35],a[70];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(){int m;if(scanf("%d",&m)!=1)return 0;int n=m/2,c=n;for(int i=0;i<m;i++)scanf("%d",a+i);for(int i=0;i<n;i++)p[i]=i;for(int i=0;i<n;i++){int ra=find(a[2*i]>>1),rb=find(a[2*i+1]>>1);if(ra!=rb){p[ra]=rb;c--;}}printf("%d\\n",n-c);return 0;}\n`,
    c: `#include <stdio.h>\nint p[35],a[70];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(void){int m;if(scanf("%d",&m)!=1)return 0;int n=m/2,c=n;for(int i=0;i<m;i++)scanf("%d",a+i);for(int i=0;i<n;i++)p[i]=i;for(int i=0;i<n;i++){int ra=find(a[2*i]>>1),rb=find(a[2*i+1]>>1);if(ra!=rb){p[ra]=rb;c--;}}printf("%d\\n",n-c);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'couples-holding-hands', title: 'Couples Holding Hands',
    description: 'Given row of 2n people (couples are (0,1), (2,3), ...), return the minimum number of swaps so every couple sits side by side.',
    inputFormat: 'Line 1: 2n. Line 2: 2n integers.', outputFormat: 'Minimum number of swaps.', constraints: '2 <= 2n <= 60',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['union-rank'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-c', 'c'),
      java: rs.java.replace('n-c', 'c'),
      cpp: rs.cpp.replace('n-c', 'c'),
      c: rs.c.replace('n-c', 'c'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Swap index 1 and 2 -> 1 swap.', 'Already seated together -> 0 swaps.'],
  }));
}

// 5. course-schedule-iv
{
  const solve = (n, pre, qs) => {
    const reach = Array.from({ length: n }, () => Array(n).fill(false));
    for (const [u, v] of pre) reach[u][v] = true;
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (reach[i][k]) {
      for (let j = 0; j < n; j++) if (reach[k][j]) reach[i][j] = true;
    }
    return qs.map(([u, v]) => (reach[u][v] ? 'true' : 'false')).join(' ');
  };
  const cases = [
    [2, [[1, 0]], [[0, 1], [1, 0]]],
    [2, [], [[1, 0], [0, 1]]],
    [3, [[1, 2], [1, 0], [2, 0]], [[1, 0], [1, 2]]],
    [4, [[0, 1], [1, 2], [2, 3]], [[0, 3], [3, 0]]],
  ];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(8), m = rnd(8), q = 1 + rnd(6);
    const es = Array.from({ length: m }, () => { const u = rnd(n - 1), v = u + 1 + rnd(n - 1 - u); return [u, v]; });
    const qs = Array.from({ length: q }, () => [rnd(n), rnd(n)]);
    cases.push([n, es, qs]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);n=next(it);m=next(it);next(it)\nR=[[False]*n for _ in range(n)]\nfor _ in range(m):R[next(it)][next(it)]=True\nfor k in range(n):\n    for i in range(n):\n        if R[i][k]:\n            for j in range(n):\n                if R[k][j]:R[i][j]=True\nq=next(it);next(it)\nprint(' '.join('true' if R[next(it)][next(it)] else 'false' for _ in range(q)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();boolean[][]R=new boolean[n][n];for(int i=0;i<m;i++)R[sc.nextInt()][sc.nextInt()]=true;for(int k=0;k<n;k++)for(int i=0;i<n;i++)if(R[i][k])for(int j=0;j<n;j++)if(R[k][j])R[i][j]=true;int q=sc.nextInt();sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){if(i>0)sb.append(' ');sb.append(R[sc.nextInt()][sc.nextInt()]?"true":"false");}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\nchar R[105][105];int main(){int n,m,c,q;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);R[u][v]=1;}for(int k=0;k<n;k++)for(int i=0;i<n;i++)if(R[i][k])for(int j=0;j<n;j++)if(R[k][j])R[i][j]=1;scanf("%d%d",&q,&c);for(int i=0;i<q;i++){int u,v;scanf("%d%d",&u,&v);if(i)putchar(32);printf("%s",R[u][v]?"true":"false");}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nchar R[105][105];int main(void){int n,m,c,q;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);R[u][v]=1;}for(int k=0;k<n;k++)for(int i=0;i<n;i++)if(R[i][k])for(int j=0;j<n;j++)if(R[k][j])R[i][j]=1;scanf("%d%d",&q,&c);for(int i=0;i<q;i++){int u,v;scanf("%d%d",&u,&v);if(i)putchar(32);printf("%s",R[u][v]?"true":"false");}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'course-schedule-iv', title: 'Course Schedule IV',
    description: 'Given numCourses, prerequisites [a, b] (must take a before b), and queries [u, v], return for each query whether u is a prerequisite of v.',
    inputFormat: 'Line 1: n. Line 2: m 2 + m edges. Then q 2 + q queries.', outputFormat: 'q space-separated booleans (true/false).', constraints: '2 <= n <= 100\n0 <= m <= n*(n-1)/2\n1 <= q <= 10^4',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.floyd-warshall', patternIds: ['topological-sort'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for k in range(n):', 'for k in range(0):'),
      java: rs.java.replace('for(int k=0;k<n;k++)', 'for(int k=0;k<0;k++)'),
      cpp: rs.cpp.replace('for(int k=0;k<n;k++)', 'for(int k=0;k<0;k++)'),
      c: rs.c.replace('for(int k=0;k<n;k++)', 'for(int k=0;k<0;k++)'),
    },
    pairs: cases, makeCase: ([n, es, qs]) => ({
      input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}${qs.length} 2\n${qs.map(q => q.join(' ')).join('\n')}\n`,
      output: solve(n, es, qs),
    }),
    explanations: ['1 -> 0 so [0,1] is false and [1,0] is true.', 'No prerequisites -> all false.'],
  }));
}

// 6. create-sorted-array-through-instructions
{
  const MOD = 1000000007;
  const brute = (a) => {
    const arr = [];
    let ans = 0;
    for (const x of a) {
      let lt = 0, gt = 0;
      for (const y of arr) { if (y < x) lt++; else if (y > x) gt++; }
      ans = (ans + Math.min(lt, gt)) % MOD;
      arr.push(x);
    }
    return ans;
  };
  const cases = [[1, 5, 6, 2], [1, 2, 3, 6, 5, 4], [1, 3, 3, 3, 2, 4, 2, 1, 2], [5]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];MX=100001;bit=[0]*(MX+1);M=1000000007\ndef add(i):\n    while i<=MX:bit[i]+=1;i+=i&-i\ndef qry(i):\n    s=0\n    while i>0:s+=bit[i];i-=i&-i\n    return s\nans=0\nfor i,x in enumerate(a):ans=(ans+min(qry(x-1),i-qry(x)))%M;add(x)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int MX=100001;static int[]bit=new int[MX+1];static void add(int i){for(;i<=MX;i+=i&-i)bit[i]++;}static int qry(int i){int s=0;for(;i>0;i-=i&-i)s+=bit[i];return s;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),M=1000000007;long ans=0;for(int i=0;i<n;i++){int x=sc.nextInt();ans=(ans+Math.min(qry(x-1),i-qry(x)))%M;add(x);}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint MX=100001,bit[100005];void add(int i){for(;i<=MX;i+=i&-i)bit[i]++;}int qry(int i){int s=0;for(;i>0;i-=i&-i)s+=bit[i];return s;}int main(){int n,x,M=1000000007;if(scanf("%d",&n)!=1)return 0;long long ans=0;for(int i=0;i<n;i++){scanf("%d",&x);int l=qry(x-1),r=i-qry(x);ans=(ans+(l<r?l:r))%M;add(x);}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint MX=100001,bit[100005];void add(int i){for(;i<=MX;i+=i&-i)bit[i]++;}int qry(int i){int s=0;for(;i>0;i-=i&-i)s+=bit[i];return s;}int main(void){int n,x,M=1000000007;if(scanf("%d",&n)!=1)return 0;long long ans=0;for(int i=0;i<n;i++){scanf("%d",&x);int l=qry(x-1),r=i-qry(x);ans=(ans+(l<r?l:r))%M;add(x);}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'create-sorted-array-through-instructions', title: 'Create Sorted Array through Instructions',
    description: 'Insert elements of instructions into an initially empty sorted array. Cost of inserting x is min(count(< x), count(> x)). Return total cost modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Total insertion cost modulo 10^9+7.', constraints: '1 <= n <= 10^5\n1 <= instructions[i] <= 10^5',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.fenwick-tree', patternIds: ['fenwick-tree'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i-qry(x)', 'i-qry(x-1)'),
      java: rs.java.replace('i-qry(x)', 'i-qry(x-1)'),
      cpp: rs.cpp.replace('i-qry(x)', 'i-qry(x-1)'),
      c: rs.c.replace('i-qry(x)', 'i-qry(x-1)'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: brute(a) }),
    explanations: ['Cost 0+0+0+1 = 1.', 'Cost 0+0+0+0+1+2 = 3.'],
  }));
}

// 7. decode-ways-ii
{
  const MOD = 1000000007n;
  const solve = (s) => {
    const w1 = (c) => (c === '*' ? 9n : c === '0' ? 0n : 1n);
    const w2 = (a, b) => {
      if (a === '*' && b === '*') return 15n;
      if (a === '*') return b <= '6' ? 2n : 1n;
      if (b === '*') return a === '1' ? 9n : a === '2' ? 6n : 0n;
      const v = Number(a + b);
      return v >= 10 && v <= 26 ? 1n : 0n;
    };
    let d0 = 1n, d1 = w1(s[0]);
    for (let i = 1; i < s.length; i++) {
      const nd = (d1 * w1(s[i]) + d0 * w2(s[i - 1], s[i])) % MOD;
      d0 = d1; d1 = nd;
    }
    return d1.toString();
  };
  const cases = ['*', '1*', '2*', '*1', '**', '0', '10', '27', '12*3', '*********'];
  for (let i = 0; i < 10; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => '01239*'[rnd(6)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();M=1000000007\ndef w1(c):return 9 if c=='*' else (0 if c=='0' else 1)\ndef w2(a,b):\n    if a=='*' and b=='*':return 15\n    if a=='*':return 2 if b<='6' else 1\n    if b=='*':return 9 if a=='1' else (6 if a=='2' else 0)\n    return 1 if 10<=int(a+b)<=26 else 0\nd0,d1=1,w1(s[0])\nfor i in range(1,len(s)):d0,d1=d1,(d1*w1(s[i])+d0*w2(s[i-1],s[i]))%M\nprint(d1)\n`,
    java: `import java.util.*;\npublic class Solution{static long w1(char c){return c=='*'?9:(c=='0'?0:1);}static long w2(char a,char b){if(a=='*'&&b=='*')return 15;if(a=='*')return b<='6'?2:1;if(b=='*')return a=='1'?9:(a=='2'?6:0);int v=(a-'0')*10+(b-'0');return(v>=10&&v<=26)?1:0;}public static void main(String[]z){String s=new Scanner(System.in).next();long M=1000000007L,d0=1,d1=w1(s.charAt(0));for(int i=1;i<s.length();i++){long nd=(d1*w1(s.charAt(i))+d0*w2(s.charAt(i-1),s.charAt(i)))%M;d0=d1;d1=nd;}System.out.println(d1);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar s[100005];long long w1(char c){return c=='*'?9:(c=='0'?0:1);}long long w2(char a,char b){if(a=='*'&&b=='*')return 15;if(a=='*')return b<='6'?2:1;if(b=='*')return a=='1'?9:(a=='2'?6:0);int v=(a-'0')*10+(b-'0');return(v>=10&&v<=26)?1:0;}int main(){if(scanf("%100004s",s)!=1)return 0;int n=strlen(s);long long M=1000000007LL,d0=1,d1=w1(s[0]);for(int i=1;i<n;i++){long long nd=(d1*w1(s[i])+d0*w2(s[i-1],s[i]))%M;d0=d1;d1=nd;}printf("%lld\\n",d1);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];long long w1(char c){return c=='*'?9:(c=='0'?0:1);}long long w2(char a,char b){if(a=='*'&&b=='*')return 15;if(a=='*')return b<='6'?2:1;if(b=='*')return a=='1'?9:(a=='2'?6:0);int v=(a-'0')*10+(b-'0');return(v>=10&&v<=26)?1:0;}int main(void){if(scanf("%100004s",s)!=1)return 0;int n=strlen(s);long long M=1000000007LL,d0=1,d1=w1(s[0]);for(int i=1;i<n;i++){long long nd=(d1*w1(s[i])+d0*w2(s[i-1],s[i]))%M;d0=d1;d1=nd;}printf("%lld\\n",d1);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'decode-ways-ii', title: 'Decode Ways II',
    description: 'Decode a string containing digits 0-9 and wildcard * (representing 1-9) into letters A-Z (1-26). Return the number of ways modulo 10^9 + 7.',
    inputFormat: 'Single encoded string s.', outputFormat: 'Number of ways modulo 10^9+7.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('return 15', 'return 17'),
      java: rs.java.replace('return 15;', 'return 17;'),
      cpp: rs.cpp.replace('return 15;', 'return 17;'),
      c: rs.c.replace('return 15;', 'return 17;'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['* can be 1..9 -> 9 ways.', '1* -> 9 + 9 = 18 ways.'],
  }));
}

// 8. decode-xored-array
{
  const solve = (enc, first) => {
    const out = [first];
    for (const x of enc) out.push(out[out.length - 1] ^ x);
    return out.join(' ');
  };
  const cases = [[[1, 2, 3], 1], [[6, 2, 7, 3], 4], [[0], 5], [[1, 1, 1], 0]];
  for (let i = 0; i < 16; i++) cases.push([Array.from({ length: 1 + rnd(15) }, () => rnd(50)), rnd(50)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];enc=d[1:1+n];cur=d[1+n];out=[cur]\nfor x in enc:cur^=x;out.append(cur)\nprint(' '.join(map(str,out)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]enc=new int[n];for(int i=0;i<n;i++)enc[i]=sc.nextInt();int cur=sc.nextInt();StringBuilder sb=new StringBuilder();sb.append(cur);for(int x:enc){cur^=x;sb.append(' ').append(cur);}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\nint enc[10005];int main(){int n,cur;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",enc+i);scanf("%d",&cur);printf("%d",cur);for(int i=0;i<n;i++){cur^=enc[i];printf(" %d",cur);}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nint enc[10005];int main(void){int n,cur;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",enc+i);scanf("%d",&cur);printf("%d",cur);for(int i=0;i<n;i++){cur^=enc[i];printf(" %d",cur);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'decode-xored-array', title: 'Decode XORed Array',
    description: 'Given encoded array of length n where encoded[i] = arr[i] XOR arr[i+1], and arr[0] = first, return the original array arr of length n+1.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: first.', outputFormat: 'n+1 space-separated integers.', constraints: '1 <= n <= 10^4\n0 <= encoded[i], first <= 10^5',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['xor'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur^=x', 'cur+=x'),
      java: rs.java.replace('cur^=x;', 'cur+=x;'),
      cpp: rs.cpp.replace('cur^=enc[i];', 'cur+=enc[i];'),
      c: rs.c.replace('cur^=enc[i];', 'cur+=enc[i];'),
    },
    pairs: cases, makeCase: ([e, f]) => ({ input: `${e.length}\n${e.join(' ')}\n${f}\n`, output: solve(e, f) }),
    explanations: ['[1, 0, 2, 1].', '[4, 2, 0, 7, 4].'],
  }));
}

// 9. delete-and-earn
{
  const solve = (a) => {
    const mx = Math.max(...a), sum = Array(mx + 1).fill(0);
    for (const x of a) sum[x] += x;
    let f0 = 0, f1 = 0;
    for (let v = 0; v <= mx; v++) { const nf = Math.max(f1, f0 + sum[v]); f0 = f1; f1 = nf; }
    return f1;
  };
  const cases = [[3, 4, 2], [2, 2, 3, 3, 3, 4], [1], [5, 5, 5], [1, 2, 3, 4, 5]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mx=max(a);s=[0]*(mx+1)\nfor x in a:s[x]+=x\nf0=f1=0\nfor v in s:f0,f1=f1,max(f1,f0+v)\nprint(f1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]s=new int[10005];int mx=0;for(int i=0;i<n;i++){int x=sc.nextInt();s[x]+=x;if(x>mx)mx=x;}int f0=0,f1=0;for(int i=0;i<=mx;i++){int nf=Math.max(f1,f0+s[i]);f0=f1;f1=nf;}System.out.println(f1);}}\n`,
    cpp: `#include <stdio.h>\nint s[10005];int main(){int n,x,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&x);s[x]+=x;if(x>mx)mx=x;}int f0=0,f1=0;for(int i=0;i<=mx;i++){int nf=f0+s[i]>f1?f0+s[i]:f1;f0=f1;f1=nf;}printf("%d\\n",f1);return 0;}\n`,
    c: `#include <stdio.h>\nint s[10005];int main(void){int n,x,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&x);s[x]+=x;if(x>mx)mx=x;}int f0=0,f1=0;for(int i=0;i<=mx;i++){int nf=f0+s[i]>f1?f0+s[i]:f1;f0=f1;f1=nf;}printf("%d\\n",f1);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'delete-and-earn', title: 'Delete and Earn',
    description: 'Given an integer array nums, picking nums[i] earns nums[i] points and deletes all copies of nums[i]-1 and nums[i]+1. Return the maximum points you can earn.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Maximum points.', constraints: '1 <= n <= 2 * 10^4\n1 <= nums[i] <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s[x]+=x', 's[x]=x'),
      java: rs.java.replace('s[x]+=x;', 's[x]=x;'),
      cpp: rs.cpp.replace('s[x]+=x;', 's[x]=x;'),
      c: rs.c.replace('s[x]+=x;', 's[x]=x;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Delete 4 then 2 -> 6.', 'Delete all three 3s -> 9.'],
  }));
}

// 10. delete-operation-for-two-strings
{
  const solve = (a, b) => {
    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
    return n + m - 2 * dp[n][m];
  };
  const cases = [['sea', 'eat'], ['leetcode', 'etco'], ['a', 'b'], ['abc', 'abc']];
  for (let i = 0; i < 16; i++) cases.push([
    Array.from({ length: 2 + rnd(10) }, () => 'abcd'[rnd(4)]).join(''),
    Array.from({ length: 2 + rnd(10) }, () => 'abcd'[rnd(4)]).join(''),
  ]);
  const rs = {
    python: `import sys\na,b=sys.stdin.read().split();n,m=len(a),len(b)\ndp=[[0]*(m+1) for _ in range(n+1)]\nfor i in range(1,n+1):\n    for j in range(1,m+1):\n        dp[i][j]=dp[i-1][j-1]+1 if a[i-1]==b[j-1] else max(dp[i-1][j],dp[i][j-1])\nprint(n+m-2*dp[n][m])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next(),b=sc.next();int n=a.length(),m=b.length();int[][]dp=new int[n+1][m+1];for(int i=1;i<=n;i++)for(int j=1;j<=m;j++)dp[i][j]=a.charAt(i-1)==b.charAt(j-1)?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);System.out.println(n+m-2*dp[n][m]);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar a[505],b[505];int dp[505][505];int main(){if(scanf("%504s%504s",a,b)!=2)return 0;int n=strlen(a),m=strlen(b);for(int i=1;i<=n;i++)for(int j=1;j<=m;j++)dp[i][j]=a[i-1]==b[j-1]?dp[i-1][j-1]+1:(dp[i-1][j]>dp[i][j-1]?dp[i-1][j]:dp[i][j-1]);printf("%d\\n",n+m-2*dp[n][m]);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar a[505],b[505];int dp[505][505];int main(void){if(scanf("%504s%504s",a,b)!=2)return 0;int n=strlen(a),m=strlen(b);for(int i=1;i<=n;i++)for(int j=1;j<=m;j++)dp[i][j]=a[i-1]==b[j-1]?dp[i-1][j-1]+1:(dp[i-1][j]>dp[i][j-1]?dp[i-1][j]:dp[i][j-1]);printf("%d\\n",n+m-2*dp[n][m]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'delete-operation-for-two-strings', title: 'Delete Operation for Two Strings',
    description: 'Given two strings word1 and word2, return the minimum number of single-character deletions required to make word1 and word2 the same.',
    inputFormat: 'Line 1: word1. Line 2: word2.', outputFormat: 'Minimum deletions.', constraints: '1 <= word1.length, word2.length <= 500',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n+m-2*dp[n][m]', 'n+m-dp[n][m]'),
      java: rs.java.replace('n+m-2*dp[n][m]', 'n+m-dp[n][m]'),
      cpp: rs.cpp.replace('n+m-2*dp[n][m]', 'n+m-dp[n][m]'),
      c: rs.c.replace('n+m-2*dp[n][m]', 'n+m-dp[n][m]'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['Delete s and t -> "ea" (2 steps).', '4 steps to reach "etco".'],
  }));
}

// 11. delivering-boxes-from-storage-to-ports
{
  const brute = (boxes, mb, mw) => {
    const n = boxes.length, dp = Array(n + 1).fill(1e9);
    dp[0] = 0;
    for (let i = 1; i <= n; i++) {
      let w = 0, trips = 2;
      for (let j = i; j >= 1; j--) {
        w += boxes[j - 1][1];
        if (i - j + 1 > mb || w > mw) break;
        if (j < i && boxes[j - 1][0] !== boxes[j][0]) trips++;
        dp[i] = Math.min(dp[i], dp[j - 1] + trips);
      }
    }
    return dp[n];
  };
  const cases = [
    [[[1, 1], [2, 1], [1, 1]], 2, 3, 3],
    [[[1, 2], [3, 3], [3, 1], [3, 1], [2, 4]], 3, 3, 6],
    [[[1, 4], [1, 2], [2, 1], [2, 1], [3, 2], [3, 4]], 3, 6, 7],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), pc = 2 + rnd(4), mb = 1 + rnd(5), mw = 5 + rnd(10);
    const bs = Array.from({ length: n }, () => [1 + rnd(pc), 1 + rnd(Math.min(5, mw))]);
    cases.push([bs, pc, mb, mw]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];bs=[(d[2+2*i],d[3+2*i]) for i in range(n)];pc,mb,mw=d[2+2*n],d[3+2*n],d[4+2*n]\nW=[0]*(n+1);neg=[0]*(n+1)\nfor i in range(n):\n    W[i+1]=W[i]+bs[i][1]\n    if i:neg[i+1]=neg[i]+(1 if bs[i][0]!=bs[i-1][0] else 0)\ndp=[0]*(n+1);q=deque([0])\nfor i in range(1,n+1):\n    while q and (i-q[0]>mb or W[i]-W[q[0]]>mw):q.popleft()\n    j=q[0];dp[i]=dp[j]+neg[i]-neg[j+1]+2\n    if i<n:\n        val=dp[i]-neg[i+1]\n        while q and dp[q[-1]]-neg[q[-1]+1]>=val:q.pop()\n        q.append(i)\nprint(dp[n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[]p=new int[n],w=new int[n];for(int i=0;i<n;i++){p[i]=sc.nextInt();w[i]=sc.nextInt();}sc.nextInt();int mb=sc.nextInt(),mw=sc.nextInt();long[]W=new long[n+1];int[]neg=new int[n+1],dp=new int[n+1];for(int i=0;i<n;i++){W[i+1]=W[i]+w[i];if(i>0)neg[i+1]=neg[i]+(p[i]!=p[i-1]?1:0);}ArrayDeque<Integer>q=new ArrayDeque<>();q.add(0);for(int i=1;i<=n;i++){while(!q.isEmpty()&&(i-q.peekFirst()>mb||W[i]-W[q.peekFirst()]>mw))q.pollFirst();int j=q.peekFirst();dp[i]=dp[j]+neg[i]-neg[j+1]+2;if(i<n){int val=dp[i]-neg[i+1];while(!q.isEmpty()&&dp[q.peekLast()]-neg[q.peekLast()+1]>=val)q.pollLast();q.addLast(i);}}System.out.println(dp[n]);}}\n`,
    cpp: `#include <stdio.h>\nint p[100005],neg[100005],dp[100005],q[100005];long long W[100005];int main(){int n,c,pc,mb,mw;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){int w;scanf("%d%d",p+i,&w);W[i+1]=W[i]+w;if(i)neg[i+1]=neg[i]+(p[i]!=p[i-1]);}scanf("%d%d%d",&pc,&mb,&mw);int h=0,t=0;q[t++]=0;for(int i=1;i<=n;i++){while(h<t&&(i-q[h]>mb||W[i]-W[q[h]]>mw))h++;int j=q[h];dp[i]=dp[j]+neg[i]-neg[j+1]+2;if(i<n){int val=dp[i]-neg[i+1];while(h<t&&dp[q[t-1]]-neg[q[t-1]+1]>=val)t--;q[t++]=i;}}printf("%d\\n",dp[n]);return 0;}\n`,
    c: `#include <stdio.h>\nint p[100005],neg[100005],dp[100005],q[100005];long long W[100005];int main(void){int n,c,pc,mb,mw;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){int w;scanf("%d%d",p+i,&w);W[i+1]=W[i]+w;if(i)neg[i+1]=neg[i]+(p[i]!=p[i-1]);}scanf("%d%d%d",&pc,&mb,&mw);int h=0,t=0;q[t++]=0;for(int i=1;i<=n;i++){while(h<t&&(i-q[h]>mb||W[i]-W[q[h]]>mw))h++;int j=q[h];dp[i]=dp[j]+neg[i]-neg[j+1]+2;if(i<n){int val=dp[i]-neg[i+1];while(h<t&&dp[q[t-1]]-neg[q[t-1]+1]>=val)t--;q[t++]=i;}}printf("%d\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'delivering-boxes-from-storage-to-ports', title: 'Delivering Boxes from Storage to Ports',
    description: 'Deliver boxes in queue order using a ship with capacity maxBoxes and maxWeight. Return the minimum total trips (moving between storage/ports) to deliver all boxes.',
    inputFormat: 'Line 1: n 2. Next n lines: port weight. Last 3 lines: portsCount, maxBoxes, maxWeight.', outputFormat: 'Minimum trips.', constraints: '1 <= n <= 10^5\n1 <= maxBoxes <= n',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.range-queries', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+2', '+1'),
      java: rs.java.replace('+2;', '+1;'),
      cpp: rs.cpp.replace('+2;', '+1;'),
      c: rs.c.replace('+2;', '+1;'),
    },
    pairs: cases, makeCase: ([bs, pc, mb, mw]) => ({
      input: `${bs.length} 2\n${bs.map(b => b.join(' ')).join('\n')}\n${pc}\n${mb}\n${mw}\n`,
      output: brute(bs, mb, mw),
    }),
    explanations: ['4 trips.', '6 trips.'],
  }));
}

// 12. dice-roll-simulation
{
  const MOD = 1000000007;
  const solve = (n, rmax) => {
    let dp = Array.from({ length: 6 }, (_, i) => [1, ...Array(rmax[i]).fill(0)]);
    dp = Array.from({ length: 6 }, () => Array(16).fill(0));
    for (let j = 0; j < 6; j++) dp[j][1] = 1;
    for (let step = 2; step <= n; step++) {
      const nd = Array.from({ length: 6 }, () => Array(16).fill(0));
      for (let j = 0; j < 6; j++) {
        let other = 0;
        for (let p = 0; p < 6; p++) if (p !== j) for (let c = 1; c <= rmax[p]; c++) other = (other + dp[p][c]) % MOD;
        nd[j][1] = other;
        for (let c = 2; c <= rmax[j]; c++) nd[j][c] = dp[j][c - 1];
      }
      dp = nd;
    }
    let ans = 0;
    for (let j = 0; j < 6; j++) for (let c = 1; c <= rmax[j]; c++) ans = (ans + dp[j][c]) % MOD;
    return ans;
  };
  const cases = [[2, [1, 1, 2, 2, 2, 3]], [2, [1, 1, 1, 1, 1, 1]], [3, [1, 1, 1, 2, 2, 3]], [1, [1, 1, 1, 1, 1, 1]]];
  for (let i = 0; i < 16; i++) cases.push([1 + rnd(50), Array.from({ length: 6 }, () => 1 + rnd(10))]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];rm=d[2:8];M=1000000007\ndp=[[0]*16 for _ in range(6)]\nfor j in range(6):dp[j][1]=1\nfor _ in range(2,n+1):\n    nd=[[0]*16 for _ in range(6)];tot=[sum(dp[p][1:rm[p]+1])%M for p in range(6)];all_s=sum(tot)%M\n    for j in range(6):\n        nd[j][1]=(all_s-tot[j])%M\n        for c in range(2,rm[j]+1):nd[j][c]=dp[j][c-1]\n    dp=nd\nprint(sum(sum(dp[j][1:rm[j]+1]) for j in range(6))%M)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[]rm=new int[6];for(int i=0;i<6;i++)rm[i]=sc.nextInt();int M=1000000007;long[][]dp=new long[6][16];for(int j=0;j<6;j++)dp[j][1]=1;for(int s=2;s<=n;s++){long[][]nd=new long[6][16];long[]tot=new long[6];long all=0;for(int j=0;j<6;j++){for(int c=1;c<=rm[j];c++)tot[j]=(tot[j]+dp[j][c])%M;all=(all+tot[j])%M;}for(int j=0;j<6;j++){nd[j][1]=(all-tot[j]+M)%M;for(int c=2;c<=rm[j];c++)nd[j][c]=dp[j][c-1];}dp=nd;}long ans=0;for(int j=0;j<6;j++)for(int c=1;c<=rm[j];c++)ans=(ans+dp[j][c])%M;System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nlong long dp[6][16],nd[6][16];int rm[6];int main(){int n,m,M=1000000007;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<6;i++){scanf("%d",rm+i);dp[i][1]=1;}for(int s=2;s<=n;s++){memset(nd,0,sizeof(nd));long long tot[6]={0},all=0;for(int j=0;j<6;j++){for(int c=1;c<=rm[j];c++)tot[j]=(tot[j]+dp[j][c])%M;all=(all+tot[j])%M;}for(int j=0;j<6;j++){nd[j][1]=(all-tot[j]+M)%M;for(int c=2;c<=rm[j];c++)nd[j][c]=dp[j][c-1];}memcpy(dp,nd,sizeof(dp));}long long ans=0;for(int j=0;j<6;j++)for(int c=1;c<=rm[j];c++)ans=(ans+dp[j][c])%M;printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nlong long dp[6][16],nd[6][16];int rm[6];int main(void){int n,m,M=1000000007;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<6;i++){scanf("%d",rm+i);dp[i][1]=1;}for(int s=2;s<=n;s++){memset(nd,0,sizeof(nd));long long tot[6]={0},all=0;for(int j=0;j<6;j++){for(int c=1;c<=rm[j];c++)tot[j]=(tot[j]+dp[j][c])%M;all=(all+tot[j])%M;}for(int j=0;j<6;j++){nd[j][1]=(all-tot[j]+M)%M;for(int c=2;c<=rm[j];c++)nd[j][c]=dp[j][c-1];}memcpy(dp,nd,sizeof(dp));}long long ans=0;for(int j=0;j<6;j++)for(int c=1;c<=rm[j];c++)ans=(ans+dp[j][c])%M;printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'dice-roll-simulation', title: 'Dice Roll Simulation',
    description: 'Given n rolls of a 6-sided die and rollMax[0..5] (max consecutive occurrences of face i+1), return the number of distinct sequences modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: 6. Line 3: 6 integers (rollMax).', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= n <= 5000\n1 <= rollMax[i] <= 15',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.state-machine', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('rm[j]+1', 'rm[j]'),
      java: rs.java.replace('c<=rm[j]', 'c<rm[j]'),
      cpp: rs.cpp.replace('c<=rm[j]', 'c<rm[j]'),
      c: rs.c.replace('c<=rm[j]', 'c<rm[j]'),
    },
    pairs: cases, makeCase: ([n, rm]) => ({ input: `${n}\n6\n${rm.join(' ')}\n`, output: solve(n, rm) }),
    explanations: ['36 - 2 = 34.', '36 - 6 = 30.'],
  }));
}

// 13. digit-count-in-range
{
  const countD = (n, d) => {
    if (n < 0) return 0;
    let res = 0;
    for (let f = 1; f <= n; f *= 10) {
      const hi = Math.floor(n / (f * 10)), cur = Math.floor(n / f) % 10, lo = n % f;
      if (d === 0) {
        if (hi === 0) break;
        res += (hi - 1) * f + (cur > 0 ? f : lo + 1);
      } else {
        res += hi * f + (cur > d ? f : cur === d ? lo + 1 : 0);
      }
    }
    return res;
  };
  const solve = (d, lo, hi) => countD(hi, d) - countD(lo - 1, d);
  const cases = [[1, 1, 13], [3, 100, 250], [0, 1, 100], [0, 1, 10], [9, 1, 1000], [5, 5, 5], [2, 1, 200000000]];
  for (let i = 0; i < 13; i++) { const a = 1 + rnd(500); cases.push([rnd(10), a, a + rnd(500)]); }
  const rs = {
    python: `import sys\nd,lo,hi=map(int,sys.stdin.read().split())\ndef cnt(n):\n    res=0;f=1\n    while f<=n:\n        h=n//(f*10);c=(n//f)%10;l=n%f\n        if d==0:\n            if h==0:break\n            res+=(h-1)*f+(f if c>0 else l+1)\n        else:res+=h*f+(f if c>d else (l+1 if c==d else 0))\n        f*=10\n    return res\nprint(cnt(hi)-cnt(lo-1))\n`,
    java: `import java.util.*;\npublic class Solution{static long cnt(long n,int d){long res=0;for(long f=1;f<=n;f*=10){long h=n/(f*10),c=(n/f)%10,l=n%f;if(d==0){if(h==0)break;res+=(h-1)*f+(c>0?f:l+1);}else res+=h*f+(c>d?f:(c==d?l+1:0));}return res;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int d=sc.nextInt();long lo=sc.nextLong(),hi=sc.nextLong();System.out.println(cnt(hi,d)-cnt(lo-1,d));}}\n`,
    cpp: `#include <stdio.h>\nlong long cnt(long long n,int d){long long res=0;for(long long f=1;f<=n;f*=10){long long h=n/(f*10),c=(n/f)%10,l=n%f;if(d==0){if(h==0)break;res+=(h-1)*f+(c>0?f:l+1);}else res+=h*f+(c>d?f:(c==d?l+1:0));}return res;}\nint main(){int d;long long lo,hi;if(scanf("%d%lld%lld",&d,&lo,&hi)!=3)return 0;printf("%lld\\n",cnt(hi,d)-cnt(lo-1,d));return 0;}\n`,
    c: `#include <stdio.h>\nlong long cnt(long long n,int d){long long res=0;for(long long f=1;f<=n;f*=10){long long h=n/(f*10),c=(n/f)%10,l=n%f;if(d==0){if(h==0)break;res+=(h-1)*f+(c>0?f:l+1);}else res+=h*f+(c>d?f:(c==d?l+1:0));}return res;}\nint main(void){int d;long long lo,hi;if(scanf("%d%lld%lld",&d,&lo,&hi)!=3)return 0;printf("%lld\\n",cnt(hi,d)-cnt(lo-1,d));return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'digit-count-in-range', title: 'Digit Count in Range',
    description: 'Given a single-digit integer d (0..9) and integers low <= high, return the number of times digit d occurs in all integers in [low, high].',
    inputFormat: 'Lines 1-3: d, low, high.', outputFormat: 'Total occurrences of digit d.', constraints: '0 <= d <= 9\n1 <= low <= high <= 2 * 10^8',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('lo-1', 'lo'),
      java: rs.java.replace('lo-1', 'lo'),
      cpp: rs.cpp.replace('lo-1', 'lo'),
      c: rs.c.replace('lo-1', 'lo'),
    },
    pairs: cases, makeCase: ([d, lo, hi]) => ({ input: `${d}\n${lo}\n${hi}\n`, output: solve(d, lo, hi) }),
    explanations: ['Digit 1 occurs 6 times in 1..13.', 'Digit 3 occurs 35 times in 100..250.'],
  }));
}

// 14. disconnect-path-in-a-binary-matrix-by-at-most-one-flip
{
  const solve = (grid) => {
    const r = grid.length, c = grid[0].length;
    const g = grid.map(row => [...row]);
    const dfs = (x, y) => {
      if (x === r - 1 && y === c - 1) return true;
      if (x >= r || y >= c || g[x][y] === 0) return false;
      g[x][y] = 0;
      return dfs(x + 1, y) || dfs(x, y + 1);
    };
    if (!dfs(0, 0)) return 'true';
    g[0][0] = 1;
    return dfs(0, 0) ? 'false' : 'true';
  };
  const cases = [[[1, 1, 1], [1, 0, 0], [1, 1, 1]], [[1, 1, 1], [1, 0, 1], [1, 1, 1]], [[1, 1]], [[1, 1], [1, 1]]];
  for (let i = 0; i < 16; i++) {
    const r = 2 + rnd(5), c = 2 + rnd(5);
    const g = Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(4) ? 1 : 0));
    g[0][0] = 1; g[r - 1][c - 1] = 1; cases.push(g);
  }
  const rs = {
    python: `import sys\nsys.setrecursionlimit(200000)\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\ndef dfs(x,y):\n    if x==r-1 and y==c-1:return True\n    if x>=r or y>=c or g[x][y]==0:return False\n    g[x][y]=0\n    return dfs(x+1,y) or dfs(x,y+1)\nif not dfs(0,0):print('true')\nelse:\n    g[0][0]=1\n    print('false' if dfs(0,0) else 'true')\n`,
    java: `import java.util.*;\npublic class Solution{static int r,c;static int[][]g;static boolean dfs(int x,int y){if(x==r-1&&y==c-1)return true;if(x>=r||y>=c||g[x][y]==0)return false;g[x][y]=0;return dfs(x+1,y)||dfs(x,y+1);}public static void main(String[]z){Scanner sc=new Scanner(System.in);r=sc.nextInt();c=sc.nextInt();g=new int[r][c];for(int i=0;i<r;i++)for(int j=0;j<c;j++)g[i][j]=sc.nextInt();if(!dfs(0,0)){System.out.println("true");return;}g[0][0]=1;System.out.println(dfs(0,0)?"false":"true");}}\n`,
    cpp: `#include <stdio.h>\nint r,c,g[1005][1005];int dfs(int x,int y){if(x==r-1&&y==c-1)return 1;if(x>=r||y>=c||g[x][y]==0)return 0;g[x][y]=0;return dfs(x+1,y)||dfs(x,y+1);}int main(){if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]);if(!dfs(0,0)){puts("true");return 0;}g[0][0]=1;puts(dfs(0,0)?"false":"true");return 0;}\n`,
    c: `#include <stdio.h>\nint r,c,g[1005][1005];int dfs(int x,int y){if(x==r-1&&y==c-1)return 1;if(x>=r||y>=c||g[x][y]==0)return 0;g[x][y]=0;return dfs(x+1,y)||dfs(x,y+1);}int main(void){if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]);if(!dfs(0,0)){puts("true");return 0;}g[0][0]=1;puts(dfs(0,0)?"false":"true");return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'disconnect-path-in-a-binary-matrix-by-at-most-one-flip', title: 'Disconnect Path in a Binary Matrix by at Most One Flip',
    description: 'Given a 0-indexed m x n binary matrix grid (move right or down on 1s), return true if you can flip at most one cell (excluding (0,0) and (m-1,n-1)) to 0 so that no path exists from (0,0) to (m-1,n-1).',
    inputFormat: 'Line 1: R C. Next R lines: C binary digits.', outputFormat: 'true or false.', constraints: '1 <= R, C <= 1000\n1 <= R * C <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['graph-dfs'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("print('false' if dfs(0,0) else 'true')", "print('false')"),
      java: rs.java.replace('dfs(0,0)?"false":"true"', '"false"'),
      cpp: rs.cpp.replace('dfs(0,0)?"false":"true"', '"false"'),
      c: rs.c.replace('dfs(0,0)?"false":"true"', '"false"'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Flipping (1,0) disconnects (0,0) from (2,2).', 'Two disjoint paths exist -> false.'],
  }));
}

// 15. distinct-echo-substrings
{
  const solve = (s) => {
    const set = new Set();
    for (let i = 0; i < s.length; i++) {
      for (let len = 1; i + 2 * len <= s.length; len++) {
        if (s.slice(i, i + len) === s.slice(i + len, i + 2 * len)) set.add(s.slice(i, i + 2 * len));
      }
    }
    return set.size;
  };
  const cases = ['abcabcabc', 'leetcodeleetcode', 'aaaa', 'abab', 'a', 'ababab'];
  for (let i = 0; i < 14; i++) cases.push(Array.from({ length: 4 + rnd(20) }, () => 'abc'[rnd(3)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);ans=set()\nfor ln in range(1,n//2+1):\n    eq=0\n    for i in range(n-ln):\n        eq=eq+1 if s[i]==s[i+ln] else 0\n        if eq>=ln:ans.add(s[i-ln+1:i+1])\nprint(len(ans))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){String s=new Scanner(System.in).next();int n=s.length();Set<String>ans=new HashSet<>();for(int ln=1;ln<=n/2;ln++){int eq=0;for(int i=0;i<n-ln;i++){eq=(s.charAt(i)==s.charAt(i+ln))?eq+1:0;if(eq>=ln)ans.add(s.substring(i-ln+1,i+1));}}System.out.println(ans.size());}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int n=s.size();unordered_set<unsigned long long>ans;unsigned long long B=1315423911ULL,M=1000000007ULL;for(int ln=1;ln<=n/2;ln++){int eq=0;unsigned long long h=0,p=1;for(int k=0;k<ln;k++)p*=B;for(int i=0;i<n-ln;i++){h=h*B+s[i];if(i>=ln)h-=s[i-ln]*p;eq=(s[i]==s[i+ln])?eq+1:0;if(eq>=ln)ans.insert(h^(unsigned long long)ln*M);}}cout<<ans.size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){unsigned long long x=*(const unsigned long long*)a,y=*(const unsigned long long*)b;return (x>y)-(x<y);}\nchar s[2005];unsigned long long out[4000005];int main(void){if(scanf("%2004s",s)!=1)return 0;int n=strlen(s),osz=0;unsigned long long B=1315423911ULL,M=1000000007ULL;for(int ln=1;ln<=n/2;ln++){int eq=0;unsigned long long h=0,p=1;for(int k=0;k<ln;k++)p*=B;for(int i=0;i<n-ln;i++){h=h*B+s[i];if(i>=ln)h-=s[i-ln]*p;eq=(s[i]==s[i+ln])?eq+1:0;if(eq>=ln)out[osz++]=h^(unsigned long long)ln*M;}}qsort(out,osz,sizeof(unsigned long long),cmp);int ans=osz?1:0;for(int i=1;i<osz;i++)if(out[i]!=out[i-1])ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'distinct-echo-substrings', title: 'Distinct Echo Substrings',
    description: 'Return the number of distinct non-empty substrings of text that can be written as the concatenation of some string with itself (i.e. a + a).',
    inputFormat: 'Single string text.', outputFormat: 'Count of distinct echo substrings.', constraints: '1 <= text.length <= 2000',
    primaryTopicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.prefix-search', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('eq>=ln', 'eq>ln'),
      java: rs.java.replace('eq>=ln', 'eq>ln'),
      cpp: rs.cpp.replace('eq>=ln', 'eq>ln'),
      c: rs.c.replace('eq>=ln', 'eq>ln'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"abcabc", "bcabca", "cabcab" -> 3.', '"leet", "code" etc. -> 2.'],
  }));
}

// 16. distinct-subsequences-ii
{
  const MOD = 1000000007;
  const solve = (s) => {
    const end = Array(26).fill(0);
    let tot = 0;
    for (const c of s) {
      const k = c.charCodeAt(0) - 97;
      const add = (tot + 1 - end[k] + MOD) % MOD;
      tot = (tot + add) % MOD;
      end[k] = (end[k] + add) % MOD;
    }
    return tot;
  };
  const cases = ['abc', 'aba', 'aaa', 'a', 'abacaba'];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 'abcd'[rnd(4)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();M=1000000007;end=[0]*26;tot=0\nfor c in s:k=ord(c)-97;add=(tot+1-end[k])%M;tot=(tot+add)%M;end[k]=(end[k]+add)%M\nprint(tot)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){String s=new Scanner(System.in).next();long M=1000000007L,tot=0;long[]end=new long[26];for(int i=0;i<s.length();i++){int k=s.charAt(i)-'a';long add=(tot+1-end[k]+M)%M;tot=(tot+add)%M;end[k]=(end[k]+add)%M;}System.out.println(tot);}}\n`,
    cpp: `#include <stdio.h>\nchar s[2005];int main(){if(scanf("%2004s",s)!=1)return 0;long long M=1000000007LL,tot=0,end[26]={0};for(int i=0;s[i];i++){int k=s[i]-'a';long long add=(tot+1-end[k]+M)%M;tot=(tot+add)%M;end[k]=(end[k]+add)%M;}printf("%lld\\n",tot);return 0;}\n`,
    c: `#include <stdio.h>\nchar s[2005];int main(void){if(scanf("%2004s",s)!=1)return 0;long long M=1000000007LL,tot=0,end[26]={0};for(int i=0;s[i];i++){int k=s[i]-'a';long long add=(tot+1-end[k]+M)%M;tot=(tot+add)%M;end[k]=(end[k]+add)%M;}printf("%lld\\n",tot);return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'distinct-subsequences-ii', title: 'Distinct Subsequences II',
    description: 'Given a string s, return the number of distinct non-empty subsequences of s modulo 10^9 + 7.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= s.length <= 2000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-end[k]', ''),
      java: rs.java.replace('-end[k]', ''),
      cpp: rs.cpp.replace('-end[k]', ''),
      c: rs.c.replace('-end[k]', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['7 distinct non-empty subsequences.', '6 distinct non-empty subsequences.'],
  }));
}

// 17-19. distribute-candies-among-children-i, ii, iii
for (const [slug, title, diff, maxN] of [
  ['distribute-candies-among-children-i', 'Distribute Candies Among Children I', 4, 50],
  ['distribute-candies-among-children-ii', 'Distribute Candies Among Children II', 6, 1000000],
  ['distribute-candies-among-children-iii', 'Distribute Candies Among Children III', 7, 100000000],
]) {
  const C2 = (x) => (x < 2 ? 0n : (BigInt(x) * BigInt(x - 1)) / 2n);
  const solve = (n, lim) => {
    const ans = C2(n + 2) - 3n * C2(n - lim + 1) + 3n * C2(n - 2 * lim) - C2(n - 3 * lim - 1);
    return ans.toString();
  };
  const cases = [[5, 2], [3, 3], [1, 1], [10, 3], [0, 5], [15, 5]];
  for (let i = 0; i < 14; i++) {
    const lim = 1 + rnd(Math.min(50, maxN));
    cases.push([rnd(3 * lim + 3), lim]);
  }
  const rs = {
    python: `import sys\nn,lim=map(int,sys.stdin.read().split())\ndef c2(x):return x*(x-1)//2 if x>=2 else 0\nprint(c2(n+2)-3*c2(n-lim+1)+3*c2(n-2*lim)-c2(n-3*lim-1))\n`,
    java: `import java.util.*;\npublic class Solution{static long c2(long x){return x>=2?x*(x-1)/2:0;}public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong(),lim=sc.nextLong();System.out.println(c2(n+2)-3*c2(n-lim+1)+3*c2(n-2*lim)-c2(n-3*lim-1));}}\n`,
    cpp: `#include <stdio.h>\nlong long c2(long long x){return x>=2?x*(x-1)/2:0;}int main(){long long n,lim;if(scanf("%lld%lld",&n,&lim)!=2)return 0;printf("%lld\\n",c2(n+2)-3*c2(n-lim+1)+3*c2(n-2*lim)-c2(n-3*lim-1));return 0;}\n`,
    c: `#include <stdio.h>\nlong long c2(long long x){return x>=2?x*(x-1)/2:0;}int main(void){long long n,lim;if(scanf("%lld%lld",&n,&lim)!=2)return 0;printf("%lld\\n",c2(n+2)-3*c2(n-lim+1)+3*c2(n-2*lim)-c2(n-3*lim-1));return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug, title,
    description: 'Given two non-negative integers n and limit, return the total number of ways to distribute n candies among 3 children such that no child gets more than limit candies.',
    inputFormat: 'Line 1: n. Line 2: limit.', outputFormat: 'Total number of valid distributions.', constraints: `0 <= n <= ${maxN}\n1 <= limit <= ${maxN}`,
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: diff, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-3*c2(n-lim+1)', '-c2(n-lim+1)'),
      java: rs.java.replace('-3*c2(n-lim+1)', '-c2(n-lim+1)'),
      cpp: rs.cpp.replace('-3*c2(n-lim+1)', '-c2(n-lim+1)'),
      c: rs.c.replace('-3*c2(n-lim+1)', '-c2(n-lim+1)'),
    },
    pairs: cases, makeCase: ([n, l]) => ({ input: `${n}\n${l}\n`, output: solve(n, l) }),
    explanations: ['(1,2,2), (2,1,2), (2,2,1) -> 3.', '10 ways.'],
  }));
}

// 20. distribute-repeating-integers
{
  const solve = (nums, qty) => {
    const mp = new Map();
    for (const x of nums) mp.set(x, (mp.get(x) || 0) + 1);
    const cnt = [...mp.values()], m = qty.length;
    const sum = Array(1 << m).fill(0);
    for (let mask = 0; mask < (1 << m); mask++) {
      for (let i = 0; i < m; i++) if ((mask >> i) & 1) sum[mask] += qty[i];
    }
    let dp = Array(1 << m).fill(false);
    dp[0] = true;
    for (const c of cnt) {
      const nd = [...dp];
      for (let mask = 0; mask < (1 << m); mask++) if (!dp[mask]) {
        for (let sub = mask; sub > 0; sub = (sub - 1) & mask) {
          if (sum[sub] <= c && dp[mask ^ sub]) { nd[mask] = true; break; }
        }
      }
      dp = nd;
    }
    return dp[(1 << m) - 1] ? 'true' : 'false';
  };
  const cases = [
    [[1, 2, 3, 4], [2]],
    [[1, 2, 3, 3], [2]],
    [[1, 1, 2, 2], [2, 2]],
    [[1, 1, 2, 3], [2, 2]],
    [[1, 1, 1, 1], [1, 2, 1]],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(10), m = 1 + rnd(4);
    cases.push([Array.from({ length: n }, () => 1 + rnd(5)), Array.from({ length: m }, () => 1 + rnd(3))]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];q=d[2+n:2+n+m]\ncnt=list(Counter(a).values());sm=[0]*(1<<m)\nfor mask in range(1<<m):\n    for i in range(m):\n        if mask>>i&1:sm[mask]+=q[i]\ndp=[False]*(1<<m);dp[0]=True\nfor c in cnt:\n    nd=dp[:]\n    for mask in range(1<<m):\n        if dp[mask]:continue\n        sub=mask\n        while sub:\n            if sm[sub]<=c and dp[mask^sub]:nd[mask]=True;break\n            sub=(sub-1)&mask\n    dp=nd\nprint('true' if dp[(1<<m)-1] else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();mp.put(x,mp.getOrDefault(x,0)+1);}int m=sc.nextInt();int[]q=new int[m],sm=new int[1<<m];for(int i=0;i<m;i++)q[i]=sc.nextInt();for(int mask=0;mask<(1<<m);mask++)for(int i=0;i<m;i++)if(((mask>>i)&1)!=0)sm[mask]+=q[i];boolean[]dp=new boolean[1<<m];dp[0]=true;for(int c:mp.values()){boolean[]nd=dp.clone();for(int mask=0;mask<(1<<m);mask++)if(!dp[mask])for(int sub=mask;sub>0;sub=(sub-1)&mask)if(sm[sub]<=c&&dp[mask^sub]){nd[mask]=true;break;}dp=nd;}System.out.println(dp[(1<<m)-1]?"true":"false");}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint cmp(const void*a,const void*b){return *(const int*)a-*(const int*)b;}\nint a[100005],q[15],sm[1024];char dp[1024],nd[1024];int main(){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",q+i);qsort(a,n,sizeof(int),cmp);for(int mask=0;mask<(1<<m);mask++)for(int i=0;i<m;i++)if(mask>>i&1)sm[mask]+=q[i];dp[0]=1;for(int i=0;i<n;){int j=i;while(j<n&&a[j]==a[i])j++;int c=j-i;memcpy(nd,dp,1<<m);for(int mask=0;mask<(1<<m);mask++)if(!dp[mask])for(int sub=mask;sub;sub=(sub-1)&mask)if(sm[sub]<=c&&dp[mask^sub]){nd[mask]=1;break;}memcpy(dp,nd,1<<m);i=j;}puts(dp[(1<<m)-1]?"true":"false");return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint cmp(const void*a,const void*b){return *(const int*)a-*(const int*)b;}\nint a[100005],q[15],sm[1024];char dp[1024],nd[1024];int main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",q+i);qsort(a,n,sizeof(int),cmp);for(int mask=0;mask<(1<<m);mask++)for(int i=0;i<m;i++)if(mask>>i&1)sm[mask]+=q[i];dp[0]=1;for(int i=0;i<n;){int j=i;while(j<n&&a[j]==a[i])j++;int c=j-i;memcpy(nd,dp,1<<m);for(int mask=0;mask<(1<<m);mask++)if(!dp[mask])for(int sub=mask;sub;sub=(sub-1)&mask)if(sm[sub]<=c&&dp[mask^sub]){nd[mask]=1;break;}memcpy(dp,nd,1<<m);i=j;}puts(dp[(1<<m)-1]?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12C.push(buildAdvSpec({
    slug: 'distribute-repeating-integers', title: 'Distribute Repeating Integers',
    description: 'Given nums (at most 50 unique values) and customer order quantities, return true if each customer i can be given quantity[i] identical integers from nums.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: m. Line 4: m quantities.', outputFormat: 'true or false.', constraints: '1 <= n <= 10^5\n1 <= m <= 10',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.bitmask-dp', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sm[sub]<=c', 'sm[sub]<c'),
      java: rs.java.replace('sm[sub]<=c', 'sm[sub]<c'),
      cpp: rs.cpp.replace('sm[sub]<=c', 'sm[sub]<c'),
      c: rs.c.replace('sm[sub]<=c', 'sm[sub]<c'),
    },
    pairs: cases, makeCase: ([a, q]) => ({ input: `${a.length}\n${a.join(' ')}\n${q.length}\n${q.join(' ')}\n`, output: solve(a, q) }),
    explanations: ['No element appears twice -> false.', 'Two 3s satisfy [2].'],
  }));
}

module.exports = { advancedLegacyRepairBatch12C };
