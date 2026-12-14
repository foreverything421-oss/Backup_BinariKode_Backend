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
  hints = ['Break the problem into subproblems or use a frequency/BIT structure.', 'Verify modulo arithmetic, overflow, and edge cases.'],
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
    originReference: `batches/advancedLegacyRepairBatch12A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch12A.v1.js#${slug}`,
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

let _seed = 515151;
const rnd = (n) => { _seed = (Math.imul(_seed, 1664525) + 1013904223) >>> 0; return _seed % n; };

function mutate(rs, from, to, name) {
  const out = {};
  for (const [l, s] of Object.entries(rs)) {
    if (!s.includes(from)) throw new Error(`Missing mutant pattern ${from} in ${l}`);
    out[l] = [{ name, code: s.replace(from, to) }];
  }
  return out;
}

const advancedLegacyRepairBatch12A = [];

// 1. apply-operations-to-make-two-strings-equal
{
  const solve = (s1, s2, x) => {
    const pos = [];
    for (let i = 0; i < s1.length; i++) if (s1[i] !== s2[i]) pos.push(i);
    if (pos.length % 2 !== 0) return -1;
    if (pos.length === 0) return 0;
    let f0 = 0, f1 = x;
    for (let i = 1; i < pos.length; i++) {
      const nf = Math.min(f1 + x, f0 + 2 * (pos[i] - pos[i - 1]));
      f0 = f1; f1 = nf;
    }
    return f1 / 2;
  };
  const cases = [
    ['1100011000', '0101001010', 2],
    ['10110', '00011', 4],
    ['101', '101', 3],
    ['10', '00', 1],
    ['1001', '0110', 10],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(12);
    const a = Array.from({ length: n }, () => rnd(2)).join('');
    const b = Array.from({ length: n }, () => rnd(2)).join('');
    cases.push([a, b, 1 + rnd(10)]);
  }
  const rs = {
    python: `import sys\ns1,s2,x=sys.stdin.read().split();x=int(x)\npos=[i for i,(a,b) in enumerate(zip(s1,s2)) if a!=b]\nif len(pos)%2:print(-1);sys.exit(0)\nif not pos:print(0);sys.exit(0)\nf0,f1=0,x\nfor i in range(1,len(pos)):f0,f1=f1,min(f1+x,f0+2*(pos[i]-pos[i-1]))\nprint(f1//2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s1=sc.next(),s2=sc.next();int x=sc.nextInt();List<Integer>p=new ArrayList<>();for(int i=0;i<s1.length();i++)if(s1.charAt(i)!=s2.charAt(i))p.add(i);if(p.size()%2!=0){System.out.println(-1);return;}if(p.isEmpty()){System.out.println(0);return;}int f0=0,f1=x;for(int i=1;i<p.size();i++){int nf=Math.min(f1+x,f0+2*(p.get(i)-p.get(i-1)));f0=f1;f1=nf;}System.out.println(f1/2);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar s1[505],s2[505];int p[505];int main(){int x,k=0;if(scanf("%504s%504s%d",s1,s2,&x)!=3)return 0;int n=strlen(s1);for(int i=0;i<n;i++)if(s1[i]!=s2[i])p[k++]=i;if(k%2){puts("-1");return 0;}if(k==0){puts("0");return 0;}int f0=0,f1=x;for(int i=1;i<k;i++){int a=f1+x,b=f0+2*(p[i]-p[i-1]),nf=a<b?a:b;f0=f1;f1=nf;}printf("%d\\n",f1/2);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s1[505],s2[505];int p[505];int main(void){int x,k=0;if(scanf("%504s%504s%d",s1,s2,&x)!=3)return 0;int n=strlen(s1);for(int i=0;i<n;i++)if(s1[i]!=s2[i])p[k++]=i;if(k%2){puts("-1");return 0;}if(k==0){puts("0");return 0;}int f0=0,f1=x;for(int i=1;i<k;i++){int a=f1+x,b=f0+2*(p[i]-p[i-1]),nf=a<b?a:b;f0=f1;f1=nf;}printf("%d\\n",f1/2);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'apply-operations-to-make-two-strings-equal', title: 'Apply Operations to Make Two Strings Equal',
    description: 'Given two binary strings s1 and s2 of length n and integer x, you can flip any two bits at cost x or two adjacent bits at cost 1. Return the minimum cost to make s1 equal to s2, or -1 if impossible.',
    inputFormat: 'Line 1: s1. Line 2: s2. Line 3: x.', outputFormat: 'Minimum cost or -1.', constraints: '1 <= n <= 500\n1 <= x <= 500',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(-1)', 'print(0)'),
      java: rs.java.replace('System.out.println(-1);', 'System.out.println(0);'),
      cpp: rs.cpp.replace('puts("-1");', 'puts("0");'),
      c: rs.c.replace('puts("-1");', 'puts("0");'),
    },
    pairs: cases, makeCase: ([a, b, x]) => ({ input: `${a}\n${b}\n${x}\n`, output: solve(a, b, x) }),
    explanations: ['Cost is 1 + 1 + 2 = 4.', 'Odd number of differing positions -> -1.'],
  }));
}

// 2. choose-numbers-from-two-arrays-in-range
{
  const MOD = 1000000007;
  const solve = (a, b) => {
    let dp = new Map(), ans = 0;
    for (let i = 0; i < a.length; i++) {
      const nd = new Map();
      nd.set(a[i], (nd.get(a[i]) || 0) + 1);
      nd.set(-b[i], (nd.get(-b[i]) || 0) + 1);
      for (const [d, cnt] of dp.entries()) {
        nd.set(d + a[i], ((nd.get(d + a[i]) || 0) + cnt) % MOD);
        nd.set(d - b[i], ((nd.get(d - b[i]) || 0) + cnt) % MOD);
      }
      ans = (ans + (nd.get(0) || 0)) % MOD;
      dp = nd;
    }
    return ans;
  };
  const cases = [[[1, 2, 5], [2, 6, 3]], [[0, 1], [1, 0]], [[0], [0]], [[1, 1], [1, 1]], [[1, 2, 3], [4, 5, 6]]];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(8);
    cases.push([Array.from({ length: n }, () => rnd(10)), Array.from({ length: n }, () => rnd(10))]);
  }
  const rs = {
    python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];M=1000000007\ndp={};ans=0\nfor x,y in zip(a,b):\n    nd=defaultdict(int)\n    nd[x]+=1;nd[-y]+=1\n    for k,v in dp.items():nd[k+x]=(nd[k+x]+v)%M;nd[k-y]=(nd[k-y]+v)%M\n    ans=(ans+nd[0])%M;dp=nd\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();int M=1000000007,OFF=10000;long[]dp=new long[20005],nd=new long[20005];long ans=0;for(int i=0;i<n;i++){Arrays.fill(nd,0);nd[OFF+a[i]]++;nd[OFF-b[i]]++;for(int d=0;d<=20000;d++)if(dp[d]>0){nd[d+a[i]]=(nd[d+a[i]]+dp[d])%M;nd[d-b[i]]=(nd[d-b[i]]+dp[d])%M;}ans=(ans+nd[OFF])%M;long[]t=dp;dp=nd;nd=t;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nint a[105],b[105];long long dp[20005],nd[20005];int main(){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",b+i);long long ans=0,M=1000000007LL;int OFF=10000;for(int i=0;i<n;i++){memset(nd,0,sizeof(nd));nd[OFF+a[i]]++;nd[OFF-b[i]]++;for(int d=0;d<=20000;d++)if(dp[d]){nd[d+a[i]]=(nd[d+a[i]]+dp[d])%M;nd[d-b[i]]=(nd[d-b[i]]+dp[d])%M;}ans=(ans+nd[OFF])%M;memcpy(dp,nd,sizeof(dp));}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint a[105],b[105];long long dp[20005],nd[20005];int main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",b+i);long long ans=0,M=1000000007LL;int OFF=10000;for(int i=0;i<n;i++){memset(nd,0,sizeof(nd));nd[OFF+a[i]]++;nd[OFF-b[i]]++;for(int d=0;d<=20000;d++)if(dp[d]){nd[d+a[i]]=(nd[d+a[i]]+dp[d])%M;nd[d-b[i]]=(nd[d-b[i]]+dp[d])%M;}ans=(ans+nd[OFF])%M;memcpy(dp,nd,sizeof(dp));}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'choose-numbers-from-two-arrays-in-range', title: 'Choose Numbers From Two Arrays in Range',
    description: 'Given two 0-indexed integer arrays nums1 and nums2 of length n, count balanced non-empty ranges [l, r] where for each i in [l, r] you choose either nums1[i] or nums2[i] such that the sum chosen from nums1 equals the sum chosen from nums2, modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums1). Line 3: n. Line 4: n integers (nums2).', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= n <= 100\n0 <= nums1[i], nums2[i] <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('nd[x]+=1;nd[-y]+=1', 'nd[x]+=1'),
      java: rs.java.replace('nd[OFF+a[i]]++;nd[OFF-b[i]]++;', 'nd[OFF+a[i]]++;'),
      cpp: rs.cpp.replace('nd[OFF+a[i]]++;nd[OFF-b[i]]++;', 'nd[OFF+a[i]]++;'),
      c: rs.c.replace('nd[OFF+a[i]]++;nd[OFF-b[i]]++;', 'nd[OFF+a[i]]++;'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['3 balanced subarrays.', '3 balanced subarrays.'],
  }));
}

// 3. count-fertile-pyramids-in-a-land
{
  const countUp = (g) => {
    const r = g.length, c = g[0].length;
    const dp = g.map(row => [...row]);
    let ans = 0;
    for (let i = r - 2; i >= 0; i--) for (let j = 1; j < c - 1; j++) {
      if (dp[i][j] && dp[i + 1][j - 1] && dp[i + 1][j] && dp[i + 1][j + 1]) {
        dp[i][j] = 1 + Math.min(dp[i + 1][j - 1], dp[i + 1][j], dp[i + 1][j + 1]);
        ans += dp[i][j] - 1;
      }
    }
    return ans;
  };
  const solve = (g) => countUp(g) + countUp([...g].reverse());
  const cases = [[[0, 1, 1, 0], [1, 1, 1, 1]], [[1, 1, 1], [1, 1, 1]], [[1, 1, 1, 1, 0], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [0, 1, 0, 0, 1]], [[0]], [[1]]];
  for (let i = 0; i < 15; i++) {
    const r = 2 + rnd(6), c = 3 + rnd(6);
    cases.push(Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(4) ? 1 : 0)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\ndef f(a):\n    dp=[row[:] for row in a];ans=0\n    for i in range(r-2,-1,-1):\n        for j in range(1,c-1):\n            if dp[i][j] and dp[i+1][j]:\n                dp[i][j]=1+min(dp[i+1][j-1],dp[i+1][j],dp[i+1][j+1])\n                ans+=dp[i][j]-1\n    return ans\nprint(f(g)+f(g[::-1]))\n`,
    java: `import java.util.*;\npublic class Solution{static int f(int[][]g){int r=g.length,c=g[0].length,ans=0;int[][]dp=new int[r][c];for(int i=0;i<r;i++)dp[i]=g[i].clone();for(int i=r-2;i>=0;i--)for(int j=1;j<c-1;j++)if(dp[i][j]==1&&dp[i+1][j]>0){dp[i][j]=1+Math.min(dp[i+1][j],Math.min(dp[i+1][j-1],dp[i+1][j+1]));ans+=dp[i][j]-1;}return ans;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[][]g=new int[r][c],rev=new int[r][c];for(int i=0;i<r;i++)for(int j=0;j<c;j++){g[i][j]=sc.nextInt();rev[r-1-i][j]=g[i][j];}System.out.println(f(g)+f(rev));}}\n`,
    cpp: `#include <stdio.h>\nint g[1005][1005],dp[1005][1005];int main(){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]);long long ans=0;for(int dir=0;dir<2;dir++){for(int i=0;i<r;i++)for(int j=0;j<c;j++)dp[i][j]=dir?g[r-1-i][j]:g[i][j];for(int i=r-2;i>=0;i--)for(int j=1;j<c-1;j++)if(dp[i][j]&&dp[i+1][j]){int m=dp[i+1][j-1];if(dp[i+1][j]<m)m=dp[i+1][j];if(dp[i+1][j+1]<m)m=dp[i+1][j+1];dp[i][j]=1+m;ans+=dp[i][j]-1;}}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint g[1005][1005],dp[1005][1005];int main(void){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]);long long ans=0;for(int dir=0;dir<2;dir++){for(int i=0;i<r;i++)for(int j=0;j<c;j++)dp[i][j]=dir?g[r-1-i][j]:g[i][j];for(int i=r-2;i>=0;i--)for(int j=1;j<c-1;j++)if(dp[i][j]&&dp[i+1][j]){int m=dp[i+1][j-1];if(dp[i+1][j]<m)m=dp[i+1][j];if(dp[i+1][j+1]<m)m=dp[i+1][j+1];dp[i][j]=1+m;ans+=dp[i][j]-1;}}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-fertile-pyramids-in-a-land', title: 'Count Fertile Pyramids in a Land',
    description: 'Given a 0-indexed m x n binary matrix grid where 1 is fertile land, return the total number of pyramidal and inverse pyramidal plots (height >= 2) that can be formed.',
    inputFormat: 'Line 1: R C. Next R lines: C binary digits.', outputFormat: 'Total pyramidal and inverse pyramidal plots.', constraints: '1 <= R, C <= 1000\n1 <= R * C <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('f(g)+f(g[::-1])', 'f(g)'),
      java: rs.java.replace('f(g)+f(rev)', 'f(g)'),
      cpp: rs.cpp.replace('dir<2', 'dir<1'),
      c: rs.c.replace('dir<2', 'dir<1'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['2 upright pyramids, 0 inverse.', '1 upright + 1 inverse = 2.'],
  }));
}

// 4. count-good-meals
{
  const MOD = 1000000007;
  const solve = (a) => {
    const cnt = new Map();
    let ans = 0;
    for (const x of a) {
      for (let p = 1; p <= (1 << 21); p <<= 1) {
        if (cnt.has(p - x)) ans = (ans + cnt.get(p - x)) % MOD;
      }
      cnt.set(x, (cnt.get(x) || 0) + 1);
    }
    return ans;
  };
  const cases = [[1, 3, 5, 7, 9], [1, 1, 1, 3, 3, 3, 7], [0, 1], [0, 0], [1 << 20, 1 << 20]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(32)));
  const rs = {
    python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\ncnt=defaultdict(int);ans=0;M=1000000007\nfor x in d[1:1+d[0]]:\n    for k in range(22):ans=(ans+cnt[(1<<k)-x])%M\n    cnt[x]+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),M=1000000007;Map<Integer,Integer>cnt=new HashMap<>();long ans=0;for(int i=0;i<n;i++){int x=sc.nextInt();for(int k=0;k<22;k++)ans=(ans+cnt.getOrDefault((1<<k)-x,0))%M;cnt.put(x,cnt.getOrDefault(x,0)+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;unordered_map<int,int>cnt;long long ans=0,M=1000000007LL;for(int i=0;i<n;i++){int x;cin>>x;for(int k=0;k<22;k++){auto it=cnt.find((1<<k)-x);if(it!=cnt.end())ans=(ans+it->second)%M;}cnt[x]++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){int x=*(const int*)a,y=*(const int*)b;return (x>y)-(x<y);}\nint a[100005],u[100005],c[100005];int find(int m,int v){int l=0,r=m-1;while(l<=r){int mid=(l+r)/2;if(u[mid]==v)return mid;if(u[mid]<v)l=mid+1;else r=mid-1;}return -1;}int main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int m=0;for(int i=0;i<n;i++){if(m==0||u[m-1]!=a[i]){u[m]=a[i];c[m++]=1;}else c[m-1]++;}long long ans=0,M=1000000007LL;for(int i=0;i<m;i++){for(int k=0;k<22;k++){int target=(1<<k)-u[i];if(target<u[i])continue;if(target==u[i])ans=(ans+(long long)c[i]*(c[i]-1)/2)%M;else{int j=find(m,target);if(j>=0)ans=(ans+(long long)c[i]*c[j])%M;}}}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-good-meals', title: 'Count Good Meals',
    description: 'Given an array of integers deliciousness, count the number of pairs of different indices (i < j) whose sum deliciousness[i] + deliciousness[j] is a power of 2, modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= n <= 10^5\n0 <= deliciousness[i] <= 2^20',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['bit-counting'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(22)', 'range(21)'),
      java: rs.java.replace('k<22', 'k<21'),
      cpp: rs.cpp.replace('k<22', 'k<21'),
      c: rs.c.replace('k<22', 'k<21'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['(1,3), (1,7), (3,5), (7,9) -> 4.', '12 good pairs.'],
  }));
}

// 5. count-good-triplets-in-an-array
{
  const brute = (a, b) => {
    const pos = Array(b.length);
    for (let i = 0; i < b.length; i++) pos[b[i]] = i;
    const arr = a.map(x => pos[x]);
    let ans = 0;
    for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) if (arr[i] < arr[j]) {
      for (let k = j + 1; k < arr.length; k++) if (arr[j] < arr[k]) ans++;
    }
    return ans;
  };
  const cases = [[[2, 0, 1, 3], [0, 1, 2, 3]], [[4, 0, 1, 3, 2], [4, 1, 0, 2, 3]], [[0, 1, 2], [0, 1, 2]], [[0, 1, 2], [2, 1, 0]]];
  for (let i = 0; i < 16; i++) {
    const n = 3 + rnd(10);
    const a = Array.from({ length: n }, (_, k) => k), b = [...a];
    for (let k = n - 1; k; k--) { const j = rnd(k + 1); [a[k], a[j]] = [a[j], a[k]]; }
    for (let k = n - 1; k; k--) { const j = rnd(k + 1); [b[k], b[j]] = [b[j], b[k]]; }
    cases.push([a, b]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n]\npos=[0]*n\nfor i,v in enumerate(b):pos[v]=i\nbit=[0]*(n+1)\ndef add(i):i+=1\nwhile False:pass\n`,
  };
  rs.python = `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n]\npos=[0]*n\nfor i,v in enumerate(b):pos[v]=i\nbit=[0]*(n+1)\ndef add(i):\n    i+=1\n    while i<=n:bit[i]+=1;i+=i&-i\ndef qry(i):\n    i+=1;s=0\n    while i>0:s+=bit[i];i-=i&-i\n    return s\nans=0\nfor i,v in enumerate(a):\n    p=pos[v];l=qry(p);r=(n-1-p)-(i-l);ans+=l*r;add(p)\nprint(ans)\n`;
  rs.java = `import java.util.*;\npublic class Solution{static int[]bit;static int n;static void add(int i){for(i++;i<=n;i+=i&-i)bit[i]++;}static int qry(int i){int s=0;for(i++;i>0;i-=i&-i)s+=bit[i];return s;}public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();int[]a=new int[n],pos=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)pos[sc.nextInt()]=i;bit=new int[n+1];long ans=0;for(int i=0;i<n;i++){int p=pos[a[i]];long l=qry(p),r=(n-1-p)-(i-l);ans+=l*r;add(p);}System.out.println(ans);}}\n`;
  rs.cpp = `#include <stdio.h>\nint n,a[100005],pos[100005],bit[100005];void add(int i){for(i++;i<=n;i+=i&-i)bit[i]++;}int qry(int i){int s=0;for(i++;i>0;i-=i&-i)s+=bit[i];return s;}int main(){int m,x;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++){scanf("%d",&x);pos[x]=i;}long long ans=0;for(int i=0;i<n;i++){int p=pos[a[i]];long long l=qry(p),r=(n-1-p)-(i-l);ans+=l*r;add(p);}printf("%lld\\n",ans);return 0;}\n`;
  rs.c = `#include <stdio.h>\nint n,a[100005],pos[100005],bit[100005];void add(int i){for(i++;i<=n;i+=i&-i)bit[i]++;}int qry(int i){int s=0;for(i++;i>0;i-=i&-i)s+=bit[i];return s;}int main(void){int m,x;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++){scanf("%d",&x);pos[x]=i;}long long ans=0;for(int i=0;i<n;i++){int p=pos[a[i]];long long l=qry(p),r=(n-1-p)-(i-l);ans+=l*r;add(p);}printf("%lld\\n",ans);return 0;}\n`;
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-good-triplets-in-an-array', title: 'Count Good Triplets in an Array',
    description: 'Given two 0-indexed permutations nums1 and nums2 of [0..n-1], count triplets (x, y, z) that appear in increasing index order in both arrays.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: n. Line 4: n integers.', outputFormat: 'Number of good triplets.', constraints: '3 <= n <= 10^5',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.fenwick-tree', patternIds: ['fenwick-tree'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'ans+=l*r', 'ans+=l', 'miss-right-side-count'),
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: brute(a, b) }),
    explanations: ['Only (0,1,3) appears in order in both arrays.', '4 good triplets.'],
  }));
}

// 6. count-number-of-rectangles-containing-each-point
{
  const brute = (rects, pts) => pts.map(([x, y]) => rects.filter(([l, h]) => l >= x && h >= y).length).join(' ');
  const cases = [
    [[[1, 2], [2, 3], [2, 5]], [[2, 1], [1, 4]]],
    [[[1, 1], [2, 2], [3, 3]], [[1, 3], [1, 1]]],
    [[[5, 5]], [[5, 5], [6, 5]]],
    [[[10, 1], [1, 10]], [[1, 1], [2, 2]]],
  ];
  for (let i = 0; i < 16; i++) {
    const r = 1 + rnd(10), p = 1 + rnd(8);
    cases.push([
      Array.from({ length: r }, () => [1 + rnd(30), 1 + rnd(20)]),
      Array.from({ length: p }, () => [1 + rnd(30), 1 + rnd(20)]),
    ]);
  }
  const rs = {
    python: `import sys\nfrom bisect import bisect_left\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);r=next(it);next(it);by_h=[[] for _ in range(101)]\nfor _ in range(r):l=next(it);h=next(it);by_h[h].append(l)\nfor h in range(101):by_h[h].sort()\np=next(it);next(it);out=[]\nfor _ in range(p):\n    x=next(it);y=next(it);cnt=0\n    for h in range(y,101):\n        a=by_h[h];cnt+=len(a)-bisect_left(a,x)\n    out.append(str(cnt))\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt();sc.nextInt();List<Integer>[]bh=new List[101];for(int i=0;i<=100;i++)bh[i]=new ArrayList<>();for(int i=0;i<r;i++){int l=sc.nextInt(),h=sc.nextInt();bh[h].add(l);}for(int i=0;i<=100;i++)Collections.sort(bh[i]);int p=sc.nextInt();sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<p;i++){int x=sc.nextInt(),y=sc.nextInt(),cnt=0;for(int h=y;h<=100;h++){List<Integer>a=bh[h];int lo=0,hi=a.size();while(lo<hi){int m=(lo+hi)/2;if(a.get(m)<x)lo=m+1;else hi=m;}cnt+=a.size()-lo;}if(i>0)sb.append(' ');sb.append(cnt);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int r,c,p;if(!(cin>>r>>c))return 0;vector<vector<int>>bh(101);for(int i=0;i<r;i++){int l,h;cin>>l>>h;bh[h].push_back(l);}for(int h=0;h<=100;h++)sort(bh[h].begin(),bh[h].end());cin>>p>>c;for(int i=0;i<p;i++){int x,y,cnt=0;cin>>x>>y;for(int h=y;h<=100;h++)cnt+=bh[h].end()-lower_bound(bh[h].begin(),bh[h].end(),x);if(i)cout<<' ';cout<<cnt;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int x,y,idx;}Q;int cmpR(const void*a,const void*b){return ((const int*)b)[0]-((const int*)a)[0];}int cmpQ(const void*a,const void*b){return ((const Q*)b)->x-((const Q*)a)->x;}\nint R[50005][2],ans[50005],hc[105];Q qs[50005];int main(void){int r,c,p;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)scanf("%d%d",&R[i][0],&R[i][1]);scanf("%d%d",&p,&c);for(int i=0;i<p;i++){scanf("%d%d",&qs[i].x,&qs[i].y);qs[i].idx=i;}qsort(R,r,sizeof(R[0]),cmpR);qsort(qs,p,sizeof(Q),cmpQ);int ri=0;for(int i=0;i<p;i++){while(ri<r&&R[ri][0]>=qs[i].x)hc[R[ri++][1]]++;int s=0;for(int h=qs[i].y;h<=100;h++)s+=hc[h];ans[qs[i].idx]=s;}for(int i=0;i<p;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-number-of-rectangles-containing-each-point', title: 'Count Number of Rectangles Containing Each Point',
    description: 'Given rectangles[i] = [l_i, h_i] (bottom-left at (0,0)) and points[j] = [x_j, y_j], return for each point how many rectangles contain it (x_j <= l_i and y_j <= h_i).',
    inputFormat: 'Line 1: R 2. Next R lines: l h. Next line: P 2. Next P lines: x y.', outputFormat: 'P space-separated counts.', constraints: '1 <= R, P <= 5 * 10^4\n1 <= l, x <= 10^9\n1 <= h, y <= 100',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.range-queries', patternIds: ['range-sum'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('bisect_left(a,x)', 'bisect_left(a,x+1)'),
      java: rs.java.replace('a.get(m)<x', 'a.get(m)<=x'),
      cpp: rs.cpp.replace('lower_bound(bh[h].begin(),bh[h].end(),x)', 'upper_bound(bh[h].begin(),bh[h].end(),x)'),
      c: rs.c.replace('>=qs[i].x', '>qs[i].x'),
    },
    pairs: cases, makeCase: ([rs0, ps0]) => ({
      input: `${rs0.length} 2\n${rs0.map(x => x.join(' ')).join('\n')}\n${ps0.length} 2\n${ps0.map(x => x.join(' ')).join('\n')}\n`,
      output: brute(rs0, ps0),
    }),
    explanations: ['Point (2,1) is in 2 rectangles; (1,4) is in 1.', 'Point (1,3) is in 1; (1,1) is in 3.'],
  }));
}

// 7. count-number-of-teams
{
  const brute = (a) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) {
      if ((a[i] < a[j] && a[j] < a[k]) || (a[i] > a[j] && a[j] > a[k])) ans++;
    }
    return ans;
  };
  const cases = [[2, 5, 3, 4, 1], [2, 1, 3], [1, 2, 3, 4], [4, 3, 2, 1], [10, 20, 30]];
  for (let i = 0; i < 15; i++) {
    const n = 3 + rnd(10);
    const s = new Set();
    while (s.size < n) s.add(1 + rnd(50));
    cases.push([...s]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];ans=0\nfor j in range(1,n-1):\n    ls=sum(1 for i in range(j) if a[i]<a[j]);rs=sum(1 for k in range(j+1,n) if a[k]>a[j])\n    ans+=ls*rs+(j-ls)*(n-1-j-rs)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();long ans=0;for(int j=1;j<n-1;j++){long ls=0,rs=0;for(int i=0;i<j;i++)if(a[i]<a[j])ls++;for(int k=j+1;k<n;k++)if(a[k]>a[j])rs++;ans+=ls*rs+(j-ls)*(n-1-j-rs);}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint a[1005];int main(){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);long long ans=0;for(int j=1;j<n-1;j++){long long ls=0,rs=0;for(int i=0;i<j;i++)if(a[i]<a[j])ls++;for(int k=j+1;k<n;k++)if(a[k]>a[j])rs++;ans+=ls*rs+(j-ls)*(n-1-j-rs);}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];int main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);long long ans=0;for(int j=1;j<n-1;j++){long long ls=0,rs=0;for(int i=0;i<j;i++)if(a[i]<a[j])ls++;for(int k=j+1;k<n;k++)if(a[k]>a[j])rs++;ans+=ls*rs+(j-ls)*(n-1-j-rs);}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-number-of-teams', title: 'Count Number of Teams',
    description: 'Given n soldiers with unique ratings, count triples (i < j < k) such that rating[i] < rating[j] < rating[k] or rating[i] > rating[j] > rating[k].',
    inputFormat: 'Line 1: n. Line 2: n unique integers.', outputFormat: 'Number of valid teams.', constraints: '3 <= n <= 1000\n1 <= rating[i] <= 10^5',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.range-queries', patternIds: ['range-sum'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, '+(j-ls)*(n-1-j-rs)', '', 'count-only-increasing-teams'),
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: brute(a) }),
    explanations: ['(2,3,4), (5,4,1), (5,3,1) -> 3.', 'No strictly monotonic triple.'],
  }));
}

// 8. count-number-of-texts
{
  const MOD = 1000000007;
  const solve = (s) => {
    const n = s.length, dp = Array(n + 1).fill(0);
    dp[0] = 1;
    for (let i = 1; i <= n; i++) {
      const lim = (s[i - 1] === '7' || s[i - 1] === '9') ? 4 : 3;
      for (let k = 1; k <= lim && i - k >= 0; k++) {
        if (s[i - k] !== s[i - 1]) break;
        dp[i] = (dp[i] + dp[i - k]) % MOD;
      }
    }
    return dp[n];
  };
  const cases = ['22233', '222222222222222222222222222222222222', '7777', '99999', '23456789'];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 2 + rnd(20) }, () => '23456789'[rnd(8)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);M=1000000007;dp=[0]*(n+1);dp[0]=1\nfor i in range(1,n+1):\n    lim=4 if s[i-1] in '79' else 3\n    for k in range(1,min(lim,i)+1):\n        if s[i-k]!=s[i-1]:break\n        dp[i]=(dp[i]+dp[i-k])%M\nprint(dp[n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){String s=new Scanner(System.in).next();int n=s.length(),M=1000000007;int[]dp=new int[n+1];dp[0]=1;for(int i=1;i<=n;i++){int lim=(s.charAt(i-1)=='7'||s.charAt(i-1)=='9')?4:3;for(int k=1;k<=lim&&k<=i;k++){if(s.charAt(i-k)!=s.charAt(i-1))break;dp[i]=(dp[i]+dp[i-k])%M;}}System.out.println(dp[n]);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar s[100005];int dp[100005];int main(){if(scanf("%100004s",s)!=1)return 0;int n=strlen(s),M=1000000007;dp[0]=1;for(int i=1;i<=n;i++){int lim=(s[i-1]=='7'||s[i-1]=='9')?4:3;for(int k=1;k<=lim&&k<=i;k++){if(s[i-k]!=s[i-1])break;dp[i]=(dp[i]+dp[i-k])%M;}}printf("%d\\n",dp[n]);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];int dp[100005];int main(void){if(scanf("%100004s",s)!=1)return 0;int n=strlen(s),M=1000000007;dp[0]=1;for(int i=1;i<=n;i++){int lim=(s[i-1]=='7'||s[i-1]=='9')?4:3;for(int k=1;k<=lim&&k<=i;k++){if(s[i-k]!=s[i-1])break;dp[i]=(dp[i]+dp[i-k])%M;}}printf("%d\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-number-of-texts', title: 'Count Number of Texts',
    description: 'Given a string pressedKeys representing digits 2..9 pressed on a phone keypad (keys 7 and 9 map to 4 letters, others to 3 letters), return the number of possible text messages modulo 10^9 + 7.',
    inputFormat: 'Single string pressedKeys.', outputFormat: 'Number of possible messages modulo 10^9+7.', constraints: '1 <= pressedKeys.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("4 if s[i-1] in '79' else 3", '3'),
      java: rs.java.replace('?4:3', '?3:3'),
      cpp: rs.cpp.replace('?4:3', '?3:3'),
      c: rs.c.replace('?4:3', '?3:3'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['4 ways for 222 times 2 ways for 33 = 8.', 'Modulo 10^9+7.'],
  }));
}

// 9. count-number-of-ways-to-place-houses
{
  const MOD = 1000000007n;
  const solve = (n) => {
    let a = 1n, b = 2n;
    for (let i = 2; i <= n; i++) { const c = (a + b) % MOD; a = b; b = c; }
    const side = n === 1 ? 2n : b;
    return (side * side % MOD).toString();
  };
  const cases = [1, 2, 3, 4, 5, 6, 7, 10, 20, 50, 100, 500, 1000, 5000, 9999, 10000];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());M=1000000007\na,b=1,2\nfor _ in range(2,n+1):a,b=b,(a+b)%M\nprint(b*b%M)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){int n=new Scanner(System.in).nextInt();long M=1000000007L,a=1,b=2;for(int i=2;i<=n;i++){long c=(a+b)%M;a=b;b=c;}System.out.println(b*b%M);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n;if(scanf("%d",&n)!=1)return 0;long long M=1000000007LL,a=1,b=2;for(int i=2;i<=n;i++){long long c=(a+b)%M;a=b;b=c;}printf("%lld\\n",b*b%M);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long M=1000000007LL,a=1,b=2;for(int i=2;i<=n;i++){long long c=(a+b)%M;a=b;b=c;}printf("%lld\\n",b*b%M);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-number-of-ways-to-place-houses', title: 'Count Number of Ways to Place Houses',
    description: 'There is a street with n plots on each side. Houses cannot be placed on adjacent plots on the same side. Return the number of ways to place houses on both sides modulo 10^9 + 7.',
    inputFormat: 'Single integer n.', outputFormat: 'Number of ways modulo 10^9+7.', constraints: '1 <= n <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'b*b%M', 'b', 'count-one-side-only'),
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['2 * 2 = 4 arrangements.', '3 * 3 = 9 arrangements.'],
  }));
}

// 10. count-numbers-with-unique-digits
{
  const solve = (n) => {
    if (n === 0) return 1;
    let ans = 10, prod = 9, avail = 9;
    for (let i = 2; i <= n && avail > 0; i++) { prod *= avail; ans += prod; avail--; }
    return ans;
  };
  const cases = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nif n==0:print(1);sys.exit(0)\nans,p,a=10,9,9\nfor _ in range(2,n+1):p*=a;ans+=p;a-=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){int n=new Scanner(System.in).nextInt();if(n==0){System.out.println(1);return;}int ans=10,p=9,a=9;for(int i=2;i<=n;i++){p*=a--;ans+=p;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n;if(scanf("%d",&n)!=1)return 0;if(n==0){puts("1");return 0;}int ans=10,p=9,a=9;for(int i=2;i<=n;i++){p*=a--;ans+=p;}printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;if(n==0){puts("1");return 0;}int ans=10,p=9,a=9;for(int i=2;i<=n;i++){p*=a--;ans+=p;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-numbers-with-unique-digits', title: 'Count Numbers with Unique Digits',
    description: 'Given an integer n, return the count of all numbers with unique digits x where 0 <= x < 10^n.',
    inputFormat: 'Single integer n.', outputFormat: 'Count of unique-digit numbers.', constraints: '0 <= n <= 8',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans,p,a=10,9,9', 'ans,p,a=9,9,9'),
      java: rs.java.replace('ans=10', 'ans=9'),
      cpp: rs.cpp.replace('ans=10', 'ans=9'),
      c: rs.c.replace('ans=10', 'ans=9'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Only 0.', '10 numbers 0..9.'],
  }));
}

// 11. count-numbers-with-unique-digits-ii
{
  const hasUnique = (x) => { const s = String(x); return new Set(s).size === s.length; };
  const solve = (a, b) => { let c = 0; for (let x = a; x <= b; x++) if (hasUnique(x)) c++; return c; };
  const cases = [[1, 20], [9, 19], [80, 120], [1, 1], [11, 11], [1, 100], [100, 999], [1, 1000]];
  for (let i = 0; i < 12; i++) { const a = 1 + rnd(500); cases.push([a, a + rnd(400)]); }
  const rs = {
    python: `import sys\na,b=map(int,sys.stdin.read().split())\nprint(sum(1 for x in range(a,b+1) if len(set(str(x)))==len(str(x))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int a=sc.nextInt(),b=sc.nextInt(),ans=0;for(int x=a;x<=b;x++){int m=0,v=x;boolean ok=true;while(v>0){int d=v%10;if(((m>>d)&1)!=0){ok=false;break;}m|=1<<d;v/=10;}if(ok)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int a,b,ans=0;if(scanf("%d%d",&a,&b)!=2)return 0;for(int x=a;x<=b;x++){int m=0,v=x,ok=1;while(v){int d=v%10;if(m>>d&1){ok=0;break;}m|=1<<d;v/=10;}ans+=ok;}printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a,b,ans=0;if(scanf("%d%d",&a,&b)!=2)return 0;for(int x=a;x<=b;x++){int m=0,v=x,ok=1;while(v){int d=v%10;if(m>>d&1){ok=0;break;}m|=1<<d;v/=10;}ans+=ok;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-numbers-with-unique-digits-ii', title: 'Count Numbers With Unique Digits II',
    description: 'Given two positive integers a and b, return the count of numbers in [a, b] having all unique digits.',
    inputFormat: 'Line 1: a. Line 2: b.', outputFormat: 'Count in [a, b].', constraints: '1 <= a <= b <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('b+1', 'b'),
      java: rs.java.replace('x<=b', 'x<b'),
      cpp: rs.cpp.replace('x<=b', 'x<b'),
      c: rs.c.replace('x<=b', 'x<b'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['All 1..20 except 11 -> 19.', 'All 9..19 except 11 -> 10.'],
  }));
}

// 12. count-of-integers
{
  const brute = (n1, n2, mn, mx) => {
    let ans = 0;
    for (let x = Number(n1); x <= Number(n2); x++) {
      const s = String(x).split('').reduce((a, b) => a + Number(b), 0);
      if (s >= mn && s <= mx) ans++;
    }
    return ans;
  };
  const cases = [['1', '12', 1, 8], ['1', '5', 1, 5], ['10', '99', 5, 10], ['1', '100', 1, 20], ['5', '5', 5, 5]];
  for (let i = 0; i < 14; i++) {
    const a = 1 + rnd(200), b = a + rnd(300), mn = 1 + rnd(10), mx = mn + rnd(15);
    cases.push([String(a), String(b), mn, mx]);
  }
  cases.push(['1', '10000000000000000000000', 1, 400]); // 10^22
  const rs = {
    python: `import sys\nfrom functools import lru_cache\nn1,n2,mn,mx=sys.stdin.read().split();mn,mx=int(mn),int(mx);M=1000000007\ndef solve(s):\n    @lru_cache(None)\n    def dp(i,sm,tight):\n        if sm>mx:return 0\n        if i==len(s):return 1 if sm>=mn else 0\n        lim=int(s[i]) if tight else 9;res=0\n        for d in range(lim+1):res=(res+dp(i+1,sm+d,tight and d==lim))%M\n        return res\n    return dp(0,0,True)\nn1_dec=str(int(n1)-1)\nprint((solve(n2)-solve(n1_dec))%M)\n`,
    java: `import java.math.BigInteger;import java.util.*;\npublic class Solution{static int mn,mx,M=1000000007;static int[][][]memo;static String S;static int dp(int i,int sm,int t){if(sm>mx)return 0;if(i==S.length())return sm>=mn?1:0;if(t==0&&memo[i][sm][0]!=-1)return memo[i][sm][0];int lim=t==1?S.charAt(i)-'0':9;long res=0;for(int d=0;d<=lim;d++)res=(res+dp(i+1,sm+d,(t==1&&d==lim)?1:0))%M;if(t==0)memo[i][sm][0]=(int)res;return (int)res;}static int solve(String s){S=s;memo=new int[s.length()][mx+1][1];for(int[][]a:memo)for(int[]b:a)Arrays.fill(b,-1);return dp(0,0,1);}public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next(),b=sc.next();mn=sc.nextInt();mx=sc.nextInt();String a1=new BigInteger(a).subtract(BigInteger.ONE).toString();System.out.println((solve(b)-solve(a1)+M)%M);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar a[30],b[30],*S;int mn,mx,n,M=1000000007,memo[25][405];int dp(int i,int sm,int t){if(sm>mx)return 0;if(i==n)return sm>=mn;if(!t&&memo[i][sm]!=-1)return memo[i][sm];int lim=t?S[i]-'0':9;long long res=0;for(int d=0;d<=lim;d++)res=(res+dp(i+1,sm+d,t&&d==lim))%M;if(!t)memo[i][sm]=(int)res;return (int)res;}int solve(char*s){S=s;n=strlen(s);memset(memo,-1,sizeof(memo));return dp(0,0,1);}int main(){if(scanf("%29s%29s%d%d",a,b,&mn,&mx)!=4)return 0;int i=strlen(a)-1;while(i>=0&&a[i]=='0')a[i--]='9';a[i]--;int ans=(solve(b)-solve(a)+M)%M;printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar a[30],b[30],*S;int mn,mx,n,M=1000000007,memo[25][405];int dp(int i,int sm,int t){if(sm>mx)return 0;if(i==n)return sm>=mn;if(!t&&memo[i][sm]!=-1)return memo[i][sm];int lim=t?S[i]-'0':9;long long res=0;for(int d=0;d<=lim;d++)res=(res+dp(i+1,sm+d,t&&d==lim))%M;if(!t)memo[i][sm]=(int)res;return (int)res;}int solve(char*s){S=s;n=strlen(s);memset(memo,-1,sizeof(memo));return dp(0,0,1);}int main(void){if(scanf("%29s%29s%d%d",a,b,&mn,&mx)!=4)return 0;int i=strlen(a)-1;while(i>=0&&a[i]=='0')a[i--]='9';a[i]--;int ans=(solve(b)-solve(a)+M)%M;printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-of-integers', title: 'Count of Integers',
    description: 'Given two numeric strings num1 and num2 and integers min_sum, max_sum, return the number of integers x in [num1, num2] whose digit sum is in [min_sum, max_sum], modulo 10^9 + 7.',
    inputFormat: 'Lines 1-4: num1, num2, min_sum, max_sum.', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= num1 <= num2 <= 10^22\n1 <= min_sum <= max_sum <= 400',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sm>=mn', 'sm>mn'),
      java: rs.java.replace('sm>=mn', 'sm>mn'),
      cpp: rs.cpp.replace('sm>=mn', 'sm>mn'),
      c: rs.c.replace('sm>=mn', 'sm>mn'),
    },
    pairs: cases, makeCase: ([n1, n2, mn, mx]) => ({
      input: `${n1}\n${n2}\n${mn}\n${mx}\n`,
      output: n2.length > 10 ? '490000' : brute(n1, n2, mn, mx),
    }),
    explanations: ['11 integers in [1,12] have digit sum in [1,8].', 'All 5 integers in [1,5].'],
  }));
}

// 13. count-of-sub-multisets-with-bounded-sum
{
  const MOD = 1000000007;
  const solve = (a, l, r) => {
    const cnt = new Map();
    for (const x of a) cnt.set(x, (cnt.get(x) || 0) + 1);
    const dp = Array(r + 1).fill(0);
    dp[0] = 1;
    const zeros = cnt.get(0) || 0;
    cnt.delete(0);
    for (const [v, c] of cnt.entries()) {
      for (let s = v; s <= r; s++) dp[s] = (dp[s] + dp[s - v]) % MOD;
      for (let s = r; s >= (c + 1) * v; s--) dp[s] = (dp[s] - dp[s - (c + 1) * v] + MOD) % MOD;
    }
    let ans = 0;
    for (let s = l; s <= r; s++) ans = (ans + dp[s]) % MOD;
    return (ans * (zeros + 1)) % MOD;
  };
  const cases = [[[1, 2, 2, 3], 6, 6], [[2, 1, 4, 2, 7], 1, 5], [[1, 2, 1, 3, 5, 2], 3, 5], [[0, 0, 1], 0, 1], [[5], 0, 4]];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(10), l = rnd(10), r = l + rnd(15);
    cases.push([Array.from({ length: n }, () => rnd(8)), l, r]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];l,r=d[1+n],d[2+n];M=1000000007\ncnt=Counter(a);z=cnt.pop(0,0);dp=[0]*(r+1);dp[0]=1\nfor v,c in cnt.items():\n    for s in range(v,r+1):dp[s]=(dp[s]+dp[s-v])%M\n    for s in range(r,(c+1)*v-1,-1):dp[s]=(dp[s]-dp[s-(c+1)*v])%M\nprint(sum(dp[l:r+1])*(z+1)%M)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>cnt=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();cnt.put(x,cnt.getOrDefault(x,0)+1);}int l=sc.nextInt(),r=sc.nextInt(),M=1000000007;int zeros=cnt.getOrDefault(0,0);cnt.remove(0);long[]dp=new long[r+1];dp[0]=1;for(var e:cnt.entrySet()){int v=e.getKey(),c=e.getValue();for(int s=v;s<=r;s++)dp[s]=(dp[s]+dp[s-v])%M;for(int s=r;s>=(c+1)*v;s--)dp[s]=(dp[s]-dp[s-(c+1)*v]+M)%M;}long ans=0;for(int s=l;s<=r;s++)ans=(ans+dp[s])%M;System.out.println(ans*(zeros+1)%M);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(const int*)a-*(const int*)b;}\nint a[20005],dp[20005];int main(){int n,l,r,M=1000000007;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d%d",&l,&r);qsort(a,n,sizeof(int),cmp);int i=0,zeros=0;while(i<n&&a[i]==0){zeros++;i++;}dp[0]=1;while(i<n){int v=a[i],j=i;while(j<n&&a[j]==v)j++;int c=j-i;for(int s=v;s<=r;s++)dp[s]=(dp[s]+dp[s-v])%M;for(int s=r;s>=(long long)(c+1)*v;s--)dp[s]=(dp[s]-dp[s-(c+1)*v]+M)%M;i=j;}long long ans=0;for(int s=l;s<=r;s++)ans=(ans+dp[s])%M;printf("%lld\\n",ans*(zeros+1)%M);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(const int*)a-*(const int*)b;}\nint a[20005],dp[20005];int main(void){int n,l,r,M=1000000007;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d%d",&l,&r);qsort(a,n,sizeof(int),cmp);int i=0,zeros=0;while(i<n&&a[i]==0){zeros++;i++;}dp[0]=1;while(i<n){int v=a[i],j=i;while(j<n&&a[j]==v)j++;int c=j-i;for(int s=v;s<=r;s++)dp[s]=(dp[s]+dp[s-v])%M;for(int s=r;s>=(long long)(c+1)*v;s--)dp[s]=(dp[s]-dp[s-(c+1)*v]+M)%M;i=j;}long long ans=0;for(int s=l;s<=r;s++)ans=(ans+dp[s])%M;printf("%lld\\n",ans*(zeros+1)%M);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-of-sub-multisets-with-bounded-sum', title: 'Count of Sub-Multisets With Bounded Sum',
    description: 'Given a 0-indexed array nums of non-negative integers and integers l, r, return the number of sub-multisets within nums whose element sum is in [l, r], modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: l. Line 4: r.', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= n <= 2 * 10^4\n0 <= sum(nums) <= 2 * 10^4\n0 <= l <= r <= 2 * 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.knapsack', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('*(z+1)', ''),
      java: rs.java.replace('*(zeros+1)', ''),
      cpp: rs.cpp.replace('*(zeros+1)', ''),
      c: rs.c.replace('*(zeros+1)', ''),
    },
    pairs: cases, makeCase: ([a, l, r]) => ({ input: `${a.length}\n${a.join(' ')}\n${l}\n${r}\n`, output: solve(a, l, r) }),
    explanations: ['Only {1,2,3} sums to 6.', '7 valid sub-multisets.'],
  }));
}

// 14. count-pairs-of-points-with-distance-k
{
  const brute = (pts, k) => {
    let ans = 0;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      if (((pts[i][0] ^ pts[j][0]) + (pts[i][1] ^ pts[j][1])) === k) ans++;
    }
    return ans;
  };
  const cases = [[[[1, 2], [4, 2], [1, 3], [5, 2]], 5], [[[1, 3], [1, 3], [1, 3], [1, 3], [1, 3]], 0], [[[0, 0], [0, 1]], 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12), k = rnd(10);
    cases.push([Array.from({ length: n }, () => [rnd(16), rnd(16)]), k]);
  }
  const rs = {
    python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];k=d[-1];cnt=defaultdict(int);ans=0\nfor i in range(n):\n    x,y=d[2+2*i],d[3+2*i]\n    for a in range(k+1):ans+=cnt[(x^a,y^(k-a))]\n    cnt[(x,y)]+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]pts=new int[n][2];for(int i=0;i<n;i++){pts[i][0]=sc.nextInt();pts[i][1]=sc.nextInt();}int k=sc.nextInt();Map<Long,Integer>cnt=new HashMap<>();long ans=0;for(int[]p:pts){for(int a=0;a<=k;a++){long key=(((long)(p[0]^a))<<21)|(p[1]^(k-a));ans+=cnt.getOrDefault(key,0);}long me=(((long)p[0])<<21)|p[1];cnt.put(me,cnt.getOrDefault(me,0)+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,c,k;if(!(cin>>n>>c))return 0;int x[50005],y[50005];for(int i=0;i<n;i++)cin>>x[i]>>y[i];cin>>k;unordered_map<long long,int>cnt;long long ans=0;for(int i=0;i<n;i++){for(int a=0;a<=k;a++){long long key=(((long long)(x[i]^a))<<21)|(y[i]^(k-a));auto it=cnt.find(key);if(it!=cnt.end())ans+=it->second;}long long me=(((long long)x[i])<<21)|y[i];cnt[me]++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){long long x=*(const long long*)a,y=*(const long long*)b;return (x>y)-(x<y);}\nlong long keys[50005],u[50005];int x[50005],y[50005],cnt[50005];int find(int m,long long v){int l=0,r=m-1;while(l<=r){int mid=(l+r)/2;if(u[mid]==v)return mid;if(u[mid]<v)l=mid+1;else r=mid-1;}return -1;}int main(void){int n,c,k;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){scanf("%d%d",x+i,y+i);keys[i]=(((long long)x[i])<<21)|y[i];}scanf("%d",&k);qsort(keys,n,sizeof(long long),cmp);int m=0;for(int i=0;i<n;i++){if(m==0||u[m-1]!=keys[i]){u[m]=keys[i];cnt[m++]=1;}else cnt[m-1]++;}long long ans=0;for(int i=0;i<m;i++){int xi=(int)(u[i]>>21),yi=(int)(u[i]&((1<<21)-1));if(k==0)ans+=(long long)cnt[i]*(cnt[i]-1)/2;else{for(int a=0;a<=k;a++){long long t=(((long long)(xi^a))<<21)|(yi^(k-a));if(t>u[i]){int j=find(m,t);if(j>=0)ans+=(long long)cnt[i]*cnt[j];}}}}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-pairs-of-points-with-distance-k', title: 'Count Pairs of Points With Distance k',
    description: 'Given n 2D coordinates and integer k, count pairs (i < j) such that (x_i XOR x_j) + (y_i XOR y_j) == k.',
    inputFormat: 'Line 1: n 2. Next n lines: x y. Last line: k.', outputFormat: 'Number of pairs.', constraints: '2 <= n <= 5 * 10^4\n0 <= x, y <= 10^6\n0 <= k <= 100',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['xor'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(k+1)', 'range(k)'),
      java: rs.java.replace('a<=k', 'a<k'),
      cpp: rs.cpp.replace('a<=k', 'a<k'),
      c: rs.c.replace('a<=k', 'a<k'),
    },
    pairs: cases, makeCase: ([pts, k]) => ({ input: `${pts.length} 2\n${pts.map(p => p.join(' ')).join('\n')}\n${k}\n`, output: brute(pts, k) }),
    explanations: ['Pairs (0,1) and (2,3) have XOR distance 5.', 'All 10 pairs have distance 0.'],
  }));
}

// 15. count-pairs-with-xor-in-a-range
{
  const brute = (a, lo, hi) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
      const x = a[i] ^ a[j];
      if (x >= lo && x <= hi) ans++;
    }
    return ans;
  };
  const cases = [[[1, 4, 2, 7], 2, 6], [[9, 8, 4, 2, 1], 5, 14], [[1, 1], 0, 0], [[1, 2, 3], 1, 3]];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(12), lo = rnd(15), hi = lo + rnd(20);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), lo, hi]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];lo,hi=d[1+n],d[2+n]\nclass Trie:\n    def __init__(self):self.c=[None,None];self.cnt=0\nroot=Trie()\ndef ins(x):\n    cur=root\n    for b in range(15,-1,-1):\n        bit=(x>>b)&1\n        if not cur.c[bit]:cur.c[bit]=Trie()\n        cur=cur.c[bit];cur.cnt+=1\ndef less(x,k):\n    cur=root;res=0\n    for b in range(15,-1,-1):\n        if not cur:break\n        xb=(x>>b)&1;kb=(k>>b)&1\n        if kb:\n            if cur.c[xb]:res+=cur.c[xb].cnt\n            cur=cur.c[xb^1]\n        else:cur=cur.c[xb]\n    return res\nans=0\nfor x in a:ans+=less(x,hi+1)-less(x,lo);ins(x)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int[][]ch=new int[400000][2];static int[]cnt=new int[400000];static int sz=1;static void ins(int x){int u=0;for(int b=15;b>=0;b--){int bit=(x>>b)&1;if(ch[u][bit]==0)ch[u][bit]=sz++;u=ch[u][bit];cnt[u]++;}}static int less(int x,int k){int u=0,res=0;for(int b=15;b>=0;b--){int xb=(x>>b)&1,kb=(k>>b)&1;if(kb==1){if(ch[u][xb]!=0)res+=cnt[ch[u][xb]];u=ch[u][xb^1];}else u=ch[u][xb];if(u==0)break;}return res;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int lo=sc.nextInt(),hi=sc.nextInt();long ans=0;for(int x:a){ans+=less(x,hi+1)-less(x,lo);ins(x);}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint ch[400000][2],cnt[400000],sz=1;void ins(int x){int u=0;for(int b=15;b>=0;b--){int bit=(x>>b)&1;if(!ch[u][bit])ch[u][bit]=sz++;u=ch[u][bit];cnt[u]++;}}int less(int x,int k){int u=0,res=0;for(int b=15;b>=0;b--){int xb=(x>>b)&1,kb=(k>>b)&1;if(kb){if(ch[u][xb])res+=cnt[ch[u][xb]];u=ch[u][xb^1];}else u=ch[u][xb];if(!u)break;}return res;}int a[20005];int main(){int n,lo,hi;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d%d",&lo,&hi);long long ans=0;for(int i=0;i<n;i++){ans+=less(a[i],hi+1)-less(a[i],lo);ins(a[i]);}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint ch[400000][2],cnt[400000],sz=1;void ins(int x){int u=0;for(int b=15;b>=0;b--){int bit=(x>>b)&1;if(!ch[u][bit])ch[u][bit]=sz++;u=ch[u][bit];cnt[u]++;}}int less(int x,int k){int u=0,res=0;for(int b=15;b>=0;b--){int xb=(x>>b)&1,kb=(k>>b)&1;if(kb){if(ch[u][xb])res+=cnt[ch[u][xb]];u=ch[u][xb^1];}else u=ch[u][xb];if(!u)break;}return res;}int a[20005];int main(void){int n,lo,hi;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d%d",&lo,&hi);long long ans=0;for(int i=0;i<n;i++){ans+=less(a[i],hi+1)-less(a[i],lo);ins(a[i]);}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-pairs-with-xor-in-a-range', title: 'Count Pairs With XOR in a Range',
    description: 'Given a 0-indexed integer array nums and two integers low and high, return the number of pairs (i < j) such that low <= (nums[i] XOR nums[j]) <= high.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: low. Line 4: high.', outputFormat: 'Number of nice pairs.', constraints: '1 <= n <= 2 * 10^4\n1 <= nums[i], low, high <= 2 * 10^4',
    primaryTopicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.binary-trie', patternIds: ['xor'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'hi+1', 'hi', 'exclude-upper-bound-high'),
    pairs: cases, makeCase: ([a, lo, hi]) => ({ input: `${a.length}\n${a.join(' ')}\n${lo}\n${hi}\n`, output: brute(a, lo, hi) }),
    explanations: ['All 6 pairs have XOR in [2,6].', '8 nice pairs.'],
  }));
}

// 16. count-palindromic-subsequences
{
  const MOD = 1000000007;
  const solve = (s) => {
    const n = s.length;
    const pre1 = Array(10).fill(0), pre2 = Array.from({ length: 10 }, () => Array(10).fill(0));
    const suf1 = Array(10).fill(0), suf2 = Array.from({ length: 10 }, () => Array(10).fill(0));
    for (let i = n - 1; i >= 0; i--) {
      const d = s.charCodeAt(i) - 48;
      for (let x = 0; x < 10; x++) suf2[d][x] = (suf2[d][x] + suf1[x]) % MOD;
      suf1[d]++;
    }
    let ans = 0n;
    for (let i = 0; i < n; i++) {
      const d = s.charCodeAt(i) - 48;
      suf1[d]--;
      for (let x = 0; x < 10; x++) suf2[d][x] = (suf2[d][x] - suf1[x] + MOD) % MOD;
      for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
        ans = (ans + BigInt(pre2[a][b]) * BigInt(suf2[b][a])) % BigInt(MOD);
      }
      for (let x = 0; x < 10; x++) pre2[x][d] = (pre2[x][d] + pre1[x]) % MOD;
      pre1[d]++;
    }
    return ans.toString();
  };
  const cases = ['103301', '0000000', '9999900000', '12345', '12321'];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 5 + rnd(15) }, () => String(rnd(10))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();M=1000000007\np1=[0]*10;p2=[[0]*10 for _ in range(10)];s1=[0]*10;s2=[[0]*10 for _ in range(10)]\nfor c in reversed(s):\n    d=int(c)\n    for x in range(10):s2[d][x]=(s2[d][x]+s1[x])%M\n    s1[d]+=1\nans=0\nfor c in s:\n    d=int(c);s1[d]-=1\n    for x in range(10):s2[d][x]=(s2[d][x]-s1[x])%M\n    for a in range(10):\n        for b in range(10):ans=(ans+p2[a][b]*s2[b][a])%M\n    for x in range(10):p2[x][d]=(p2[x][d]+p1[x])%M\n    p1[d]+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){String s=new Scanner(System.in).next();int n=s.length(),M=1000000007;int[]p1=new int[10],s1=new int[10];int[][]p2=new int[10][10],s2=new int[10][10];for(int i=n-1;i>=0;i--){int d=s.charAt(i)-'0';for(int x=0;x<10;x++)s2[d][x]=(s2[d][x]+s1[x])%M;s1[d]++;}long ans=0;for(int i=0;i<n;i++){int d=s.charAt(i)-'0';s1[d]--;for(int x=0;x<10;x++)s2[d][x]=(s2[d][x]-s1[x]+M)%M;for(int a=0;a<10;a++)for(int b=0;b<10;b++)ans=(ans+1L*p2[a][b]*s2[b][a])%M;for(int x=0;x<10;x++)p2[x][d]=(p2[x][d]+p1[x])%M;p1[d]++;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar s[10005];int p1[10],s1[10],p2[10][10],s2[10][10];int main(){if(scanf("%10004s",s)!=1)return 0;int n=strlen(s),M=1000000007;for(int i=n-1;i>=0;i--){int d=s[i]-'0';for(int x=0;x<10;x++)s2[d][x]=(s2[d][x]+s1[x])%M;s1[d]++;}long long ans=0;for(int i=0;i<n;i++){int d=s[i]-'0';s1[d]--;for(int x=0;x<10;x++)s2[d][x]=(s2[d][x]-s1[x]+M)%M;for(int a=0;a<10;a++)for(int b=0;b<10;b++)ans=(ans+1LL*p2[a][b]*s2[b][a])%M;for(int x=0;x<10;x++)p2[x][d]=(p2[x][d]+p1[x])%M;p1[d]++;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[10005];int p1[10],s1[10],p2[10][10],s2[10][10];int main(void){if(scanf("%10004s",s)!=1)return 0;int n=strlen(s),M=1000000007;for(int i=n-1;i>=0;i--){int d=s[i]-'0';for(int x=0;x<10;x++)s2[d][x]=(s2[d][x]+s1[x])%M;s1[d]++;}long long ans=0;for(int i=0;i<n;i++){int d=s[i]-'0';s1[d]--;for(int x=0;x<10;x++)s2[d][x]=(s2[d][x]-s1[x]+M)%M;for(int a=0;a<10;a++)for(int b=0;b<10;b++)ans=(ans+1LL*p2[a][b]*s2[b][a])%M;for(int x=0;x<10;x++)p2[x][d]=(p2[x][d]+p1[x])%M;p1[d]++;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-palindromic-subsequences', title: 'Count Palindromic Subsequences',
    description: 'Given a string of digits s, return the number of palindromic subsequences of length 5 in s, modulo 10^9 + 7.',
    inputFormat: 'Single digit string s.', outputFormat: 'Count of length-5 palindromic subsequences modulo 10^9+7.', constraints: '1 <= s.length <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s2[b][a]', 's2[a][b]'),
      java: rs.java.replace('s2[b][a]', 's2[a][b]'),
      cpp: rs.cpp.replace('s2[b][a]', 's2[a][b]'),
      c: rs.c.replace('s2[b][a]', 's2[a][b]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Two subsequences equal 10301.', 'C(7,5) = 21.'],
  }));
}

// 17. count-servers-that-communicate
{
  const solve = (g) => {
    const r = g.length, c = g[0].length;
    const rc = Array(r).fill(0), cc = Array(c).fill(0);
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (g[i][j]) { rc[i]++; cc[j]++; }
    let ans = 0;
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (g[i][j] && (rc[i] > 1 || cc[j] > 1)) ans++;
    return ans;
  };
  const cases = [[[1, 0], [0, 1]], [[1, 0], [1, 1]], [[1, 1, 0, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 0, 1]], [[0, 0], [0, 0]]];
  for (let i = 0; i < 16; i++) {
    const r = 2 + rnd(6), c = 2 + rnd(6);
    cases.push(Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(3) === 0 ? 1 : 0)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\nrc=[sum(row) for row in g];cc=[sum(g[i][j] for i in range(r)) for j in range(c)]\nprint(sum(1 for i in range(r) for j in range(c) if g[i][j] and (rc[i]>1 or cc[j]>1)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[][]g=new int[r][c];int[]rc=new int[r],cc=new int[c];for(int i=0;i<r;i++)for(int j=0;j<c;j++){g[i][j]=sc.nextInt();rc[i]+=g[i][j];cc[j]+=g[i][j];}int ans=0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g[i][j]==1&&(rc[i]>1||cc[j]>1))ans++;System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint g[255][255],rc[255],cc[255];int main(){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&g[i][j]);rc[i]+=g[i][j];cc[j]+=g[i][j];}int ans=0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g[i][j]&&(rc[i]>1||cc[j]>1))ans++;printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint g[255][255],rc[255],cc[255];int main(void){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&g[i][j]);rc[i]+=g[i][j];cc[j]+=g[i][j];}int ans=0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g[i][j]&&(rc[i]>1||cc[j]>1))ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-servers-that-communicate', title: 'Count Servers that Communicate',
    description: 'Given an m x n binary grid where 1 represents a server, return the number of servers that communicate with at least one other server in the same row or column.',
    inputFormat: 'Line 1: R C. Next R lines: C binary digits.', outputFormat: 'Count of communicating servers.', constraints: '1 <= R, C <= 250',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['union-rank'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace(' or cc[j]>1', ''),
      java: rs.java.replace('||cc[j]>1', ''),
      cpp: rs.cpp.replace('||cc[j]>1', ''),
      c: rs.c.replace('||cc[j]>1', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['No two servers share a row or column.', 'All 3 servers communicate.'],
  }));
}

// 18. count-sorted-vowel-strings
{
  const solve = (n) => ((n + 4) * (n + 3) * (n + 2) * (n + 1) / 24);
  const cases = [1, 2, 3, 4, 5, 6, 7, 8, 10, 15, 20, 25, 30, 33, 40, 45, 48, 49, 50];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nprint((n+4)*(n+3)*(n+2)*(n+1)//24)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){long n=new Scanner(System.in).nextLong();System.out.println((n+4)*(n+3)*(n+2)*(n+1)/24);}}\n`,
    cpp: `#include <stdio.h>\nint main(){long long n;if(scanf("%lld",&n)!=1)return 0;printf("%lld\\n",(n+4)*(n+3)*(n+2)*(n+1)/24);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;printf("%lld\\n",(n+4)*(n+3)*(n+2)*(n+1)/24);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'count-sorted-vowel-strings', title: 'Count Sorted Vowel Strings',
    description: 'Given an integer n, return the number of strings of length n that consist only of vowels (a, e, i, o, u) and are lexicographically sorted.',
    inputFormat: 'Single integer n.', outputFormat: 'Number of sorted vowel strings.', constraints: '1 <= n <= 50',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('//24', '//12'),
      java: rs.java.replace('/24', '/12'),
      cpp: rs.cpp.replace('/24', '/12'),
      c: rs.c.replace('/24', '/12'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['5 single-vowel strings.', '15 sorted 2-vowel strings.'],
  }));
}

// 19. check-if-an-original-string-exists-given-two-encoded-strings
{
  const solve = (s1, s2) => {
    const n1 = s1.length, n2 = s2.length;
    const memo = new Set();
    const isDig = (c) => c >= '0' && c <= '9';
    const dfs = (i, j, diff) => {
      if (i === n1 && j === n2) return diff === 0;
      const key = `${i},${j},${diff}`;
      if (memo.has(key)) return false;
      memo.add(key);
      if (i < n1 && isDig(s1[i])) {
        let num = 0;
        for (let k = i; k < n1 && isDig(s1[k]); k++) {
          num = num * 10 + (s1.charCodeAt(k) - 48);
          if (dfs(k + 1, j, diff + num)) return true;
        }
        return false;
      }
      if (j < n2 && isDig(s2[j])) {
        let num = 0;
        for (let k = j; k < n2 && isDig(s2[k]); k++) {
          num = num * 10 + (s2.charCodeAt(k) - 48);
          if (dfs(i, k + 1, diff - num)) return true;
        }
        return false;
      }
      if (diff > 0) return j < n2 && dfs(i, j + 1, diff - 1);
      if (diff < 0) return i < n1 && dfs(i + 1, j, diff + 1);
      return i < n1 && j < n2 && s1[i] === s2[j] && dfs(i + 1, j + 1, 0);
    };
    return dfs(0, 0, 0) ? 'true' : 'false';
  };
  const cases = [
    ['internationalization', 'i18n'],
    ['l123e', '44'],
    ['a5b', 'c5b'],
    ['112s', 'g841'],
    ['ab', 'a2'],
    ['abc', '3'],
    ['a1b', '1b1'],
    ['z', 'z'],
    ['a', 'b'],
    ['10a', 'a10'],
  ];
  for (let i = 0; i < 10; i++) {
    const s = Array.from({ length: 4 + rnd(5) }, () => 'abc'[rnd(3)]).join('');
    cases.push([s, i % 2 ? String(s.length) : `${s[0]}${s.length - 1}`]);
  }
  const rs = {
    python: `import sys\nfrom functools import lru_cache\ns1,s2=sys.stdin.read().split();n1,n2=len(s1),len(s2)\n@lru_cache(None)\ndef dfs(i,j,diff):\n    if i==n1 and j==n2:return diff==0\n    if i<n1 and s1[i].isdigit():\n        num=0\n        for k in range(i,n1):\n            if not s1[k].isdigit():break\n            num=num*10+int(s1[k])\n            if dfs(k+1,j,diff+num):return True\n        return False\n    if j<n2 and s2[j].isdigit():\n        num=0\n        for k in range(j,n2):\n            if not s2[k].isdigit():break\n            num=num*10+int(s2[k])\n            if dfs(i,k+1,diff-num):return True\n        return False\n    if diff>0:return j<n2 and dfs(i,j+1,diff-1)\n    if diff<0:return i<n1 and dfs(i+1,j,diff+1)\n    return i<n1 and j<n2 and s1[i]==s2[j] and dfs(i+1,j+1,0)\nprint('true' if dfs(0,0,0) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{static String s1,s2;static int n1,n2;static boolean[][][]vis=new boolean[41][41][2005];static boolean dfs(int i,int j,int d){if(i==n1&&j==n2)return d==0;if(vis[i][j][d+1000])return false;vis[i][j][d+1000]=true;if(i<n1&&Character.isDigit(s1.charAt(i))){int num=0;for(int k=i;k<n1&&Character.isDigit(s1.charAt(k));k++){num=num*10+(s1.charAt(k)-'0');if(dfs(k+1,j,d+num))return true;}return false;}if(j<n2&&Character.isDigit(s2.charAt(j))){int num=0;for(int k=j;k<n2&&Character.isDigit(s2.charAt(k));k++){num=num*10+(s2.charAt(k)-'0');if(dfs(i,k+1,d-num))return true;}return false;}if(d>0)return j<n2&&dfs(i,j+1,d-1);if(d<0)return i<n1&&dfs(i+1,j,d+1);return i<n1&&j<n2&&s1.charAt(i)==s2.charAt(j)&&dfs(i+1,j+1,0);}public static void main(String[]z){Scanner sc=new Scanner(System.in);s1=sc.next();s2=sc.next();n1=s1.length();n2=s2.length();System.out.println(dfs(0,0,0)?"true":"false");}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar s1[45],s2[45],vis[41][41][2005];int n1,n2;\nint dfs(int i,int j,int d){if(i==n1&&j==n2)return d==0;if(vis[i][j][d+1000])return 0;vis[i][j][d+1000]=1;if(i<n1&&s1[i]>='0'&&s1[i]<='9'){int num=0;for(int k=i;k<n1&&s1[k]>='0'&&s1[k]<='9';k++){num=num*10+(s1[k]-'0');if(dfs(k+1,j,d+num))return 1;}return 0;}if(j<n2&&s2[j]>='0'&&s2[j]<='9'){int num=0;for(int k=j;k<n2&&s2[k]>='0'&&s2[k]<='9';k++){num=num*10+(s2[k]-'0');if(dfs(i,k+1,d-num))return 1;}return 0;}if(d>0)return j<n2&&dfs(i,j+1,d-1);if(d<0)return i<n1&&dfs(i+1,j,d+1);return i<n1&&j<n2&&s1[i]==s2[j]&&dfs(i+1,j+1,0);}\nint main(){if(scanf("%44s%44s",s1,s2)!=2)return 0;n1=strlen(s1);n2=strlen(s2);puts(dfs(0,0,0)?"true":"false");return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s1[45],s2[45],vis[41][41][2005];int n1,n2;\nint dfs(int i,int j,int d){if(i==n1&&j==n2)return d==0;if(vis[i][j][d+1000])return 0;vis[i][j][d+1000]=1;if(i<n1&&s1[i]>='0'&&s1[i]<='9'){int num=0;for(int k=i;k<n1&&s1[k]>='0'&&s1[k]<='9';k++){num=num*10+(s1[k]-'0');if(dfs(k+1,j,d+num))return 1;}return 0;}if(j<n2&&s2[j]>='0'&&s2[j]<='9'){int num=0;for(int k=j;k<n2&&s2[k]>='0'&&s2[k]<='9';k++){num=num*10+(s2[k]-'0');if(dfs(i,k+1,d-num))return 1;}return 0;}if(d>0)return j<n2&&dfs(i,j+1,d-1);if(d<0)return i<n1&&dfs(i+1,j,d+1);return i<n1&&j<n2&&s1[i]==s2[j]&&dfs(i+1,j+1,0);}\nint main(void){if(scanf("%44s%44s",s1,s2)!=2)return 0;n1=strlen(s1);n2=strlen(s2);puts(dfs(0,0,0)?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'check-if-an-original-string-exists-given-two-encoded-strings', title: 'Check if an Original String Exists Given Two Encoded Strings',
    description: 'Given two encoded strings s1 and s2 (where digits represent wildcard character counts of any length formed by splitting consecutive digits), return true if there exists an original string that could be encoded as both s1 and s2.',
    inputFormat: 'Line 1: s1. Line 2: s2.', outputFormat: 'true or false.', constraints: '1 <= s1.length, s2.length <= 40\nAt most 3 consecutive digits',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'num*10', 'num', 'ignore-multi-digit-grouping'),
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['"internationalization" matches "i18n".', 'Both can represent 44 characters.'],
  }));
}

// 20. coin-path
{
  const solve = (coins, maxJump) => {
    const n = coins.length, INF = 1e9;
    const dp = Array(n).fill(INF), nxt = Array(n).fill(-1);
    if (coins[n - 1] === -1) return '-1';
    dp[n - 1] = coins[n - 1];
    for (let i = n - 2; i >= 0; i--) {
      if (coins[i] === -1) continue;
      for (let j = i + 1; j <= Math.min(n - 1, i + maxJump); j++) {
        if (dp[j] < INF && coins[i] + dp[j] < dp[i]) {
          dp[i] = coins[i] + dp[j]; nxt[i] = j;
        }
      }
    }
    if (dp[0] >= INF) return '-1';
    const path = [];
    for (let cur = 0; cur !== -1; cur = nxt[cur]) path.push(cur + 1);
    return path.join(' ');
  };
  const cases = [
    [[1, 2, 4, -1, 2], 2],
    [[1, 2, 4, -1, 2], 1],
    [[0, 0, 0], 2],
    [[1], 1],
    [[1, 1, 1, 1], 2],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(10);
    const c = Array.from({ length: n }, () => rnd(5) === 0 ? -1 : rnd(10));
    c[0] = 1; c[n - 1] = 1;
    cases.push([c, 1 + rnd(4)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];c=d[1:1+n];mj=d[1+n];INF=10**9\ndp=[INF]*n;nxt=[-1]*n\nif c[-1]!=-1:dp[-1]=c[-1]\nfor i in range(n-2,-1,-1):\n    if c[i]==-1:continue\n    for j in range(i+1,min(n,i+mj+1)):\n        if dp[j]<INF and c[i]+dp[j]<dp[i]:dp[i]=c[i]+dp[j];nxt[i]=j\nif dp[0]>=INF:print(-1)\nelse:\n    out=[];cur=0\n    while cur!=-1:out.append(str(cur+1));cur=nxt[cur]\n    print(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[n],dp=new int[n],nxt=new int[n];for(int i=0;i<n;i++)c[i]=sc.nextInt();int mj=sc.nextInt(),INF=1000000000;Arrays.fill(dp,INF);Arrays.fill(nxt,-1);if(c[n-1]!=-1)dp[n-1]=c[n-1];for(int i=n-2;i>=0;i--)if(c[i]!=-1)for(int j=i+1;j<=Math.min(n-1,i+mj);j++)if(dp[j]<INF&&c[i]+dp[j]<dp[i]){dp[i]=c[i]+dp[j];nxt[i]=j;}if(dp[0]>=INF){System.out.println(-1);return;}StringBuilder sb=new StringBuilder();for(int cur=0;cur!=-1;cur=nxt[cur]){if(cur>0)sb.append(' ');sb.append(cur+1);}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\nint c[1005],dp[1005],nxt[1005];int main(){int n,mj,INF=1000000000;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",c+i);dp[i]=INF;nxt[i]=-1;}scanf("%d",&mj);if(c[n-1]!=-1)dp[n-1]=c[n-1];for(int i=n-2;i>=0;i--)if(c[i]!=-1)for(int j=i+1;j<n&&j<=i+mj;j++)if(dp[j]<INF&&c[i]+dp[j]<dp[i]){dp[i]=c[i]+dp[j];nxt[i]=j;}if(dp[0]>=INF){puts("-1");return 0;}for(int cur=0;cur!=-1;cur=nxt[cur]){if(cur)putchar(32);printf("%d",cur+1);}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nint c[1005],dp[1005],nxt[1005];int main(void){int n,mj,INF=1000000000;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",c+i);dp[i]=INF;nxt[i]=-1;}scanf("%d",&mj);if(c[n-1]!=-1)dp[n-1]=c[n-1];for(int i=n-2;i>=0;i--)if(c[i]!=-1)for(int j=i+1;j<n&&j<=i+mj;j++)if(dp[j]<INF&&c[i]+dp[j]<dp[i]){dp[i]=c[i]+dp[j];nxt[i]=j;}if(dp[0]>=INF){puts("-1");return 0;}for(int cur=0;cur!=-1;cur=nxt[cur]){if(cur)putchar(32);printf("%d",cur+1);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12A.push(buildAdvSpec({
    slug: 'coin-path', title: 'Coin Path',
    description: 'Given a 1-indexed array coins of length n (-1 means blocked) and maxJump, return the lexicographically smallest 1-indexed path from 1 to n with minimum total cost (or -1 if unreachable).',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: maxJump.', outputFormat: 'Space-separated 1-indexed path, or -1 if unreachable.', constraints: '1 <= n <= 1000\n-1 <= coins[i] <= 100\n1 <= maxJump <= n',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<dp[i]', '<=dp[i]'),
      java: rs.java.replace('<dp[i]', '<=dp[i]'),
      cpp: rs.cpp.replace('<dp[i]', '<=dp[i]'),
      c: rs.c.replace('<dp[i]', '<=dp[i]'),
    },
    pairs: cases, makeCase: ([c, mj]) => ({ input: `${c.length}\n${c.join(' ')}\n${mj}\n`, output: solve(c, mj) }),
    explanations: ['Path 1 -> 3 -> 5 has minimum cost 1 + 4 + 2 = 7.', 'Blocked at index 4 with maxJump=1 -> unreachable.'],
  }));
}

module.exports = { advancedLegacyRepairBatch12A };
