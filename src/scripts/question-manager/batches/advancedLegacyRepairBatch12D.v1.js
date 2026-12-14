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
  hints = ['Identify the DP state, segment tree, or graph BFS/DFS invariant.', 'Check modulo 10^9+7, 64-bit integer overflow, and boundary cases.'],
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
    originReference: `batches/advancedLegacyRepairBatch12D.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch12D.v1.js#${slug}`,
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

let _seed = 818181;
const rnd = (n) => { _seed = (Math.imul(_seed, 1664525) + 1013904223) >>> 0; return _seed % n; };

const advancedLegacyRepairBatch12D = [];

// 1. divide-an-array-into-subarrays-with-minimum-cost-i
{
  const solve = (a) => {
    const rest = a.slice(1).sort((x, y) => x - y);
    return a[0] + rest[0] + rest[1];
  };
  const cases = [[1, 2, 3, 12], [5, 4, 3], [10, 3, 1, 1], [1, 1, 1], [50, 50, 50]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];r=sorted(a[1:])\nprint(a[0]+r[0]+r[1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),f=sc.nextInt(),m1=100,m2=100;for(int i=1;i<n;i++){int x=sc.nextInt();if(x<m1){m2=m1;m1=x;}else if(x<m2)m2=x;}System.out.println(f+m1+m2);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,f,m1=100,m2=100,x;if(scanf("%d%d",&n,&f)!=2)return 0;for(int i=1;i<n;i++){scanf("%d",&x);if(x<m1){m2=m1;m1=x;}else if(x<m2)m2=x;}printf("%d\\n",f+m1+m2);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,f,m1=100,m2=100,x;if(scanf("%d%d",&n,&f)!=2)return 0;for(int i=1;i<n;i++){scanf("%d",&x);if(x<m1){m2=m1;m1=x;}else if(x<m2)m2=x;}printf("%d\\n",f+m1+m2);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'divide-an-array-into-subarrays-with-minimum-cost-i', title: 'Divide an Array Into Subarrays With Minimum Cost I',
    description: 'Divide array nums into 3 disjoint contiguous subarrays. The cost of a subarray is its first element. Return the minimum possible sum of costs of the 3 subarrays.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Minimum total cost.', constraints: '3 <= n <= 50\n1 <= nums[i] <= 50',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[0]+r[0]+r[1]', 'sum(sorted(a)[:3])'),
      java: rs.java.replace('f+m1+m2', 'm1+m2'),
      cpp: rs.cpp.replace('f+m1+m2', 'm1+m2'),
      c: rs.c.replace('f+m1+m2', 'm1+m2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1], [2], [3,12] -> 1+2+3 = 6.', '[5], [4], [3] -> 12.'],
  }));
}

// 2. divide-nodes-into-the-maximum-number-of-groups
{
  const solve = (n, edges) => {
    const g = Array.from({ length: n + 1 }, () => []);
    for (const [u, v] of edges) { g[u].push(v); g[v].push(u); }
    const col = Array(n + 1).fill(0);
    let total = 0;
    for (let s = 1; s <= n; s++) {
      if (col[s]) continue;
      const comp = [s], q = [s];
      col[s] = 1;
      for (let h = 0; h < q.length; h++) {
        const u = q[h];
        for (const v of g[u]) {
          if (!col[v]) { col[v] = 3 - col[u]; q.push(v); comp.push(v); }
          else if (col[v] === col[u]) return -1;
        }
      }
      let best = 0;
      for (const st of comp) {
        const d = Array(n + 1).fill(0);
        const bq = [st]; d[st] = 1;
        let mx = 1;
        for (let h = 0; h < bq.length; h++) {
          const u = bq[h];
          for (const v of g[u]) if (!d[v]) { d[v] = d[u] + 1; mx = Math.max(mx, d[v]); bq.push(v); }
        }
        best = Math.max(best, mx);
      }
      total += best;
    }
    return total;
  };
  const cases = [
    [6, [[1, 2], [1, 4], [1, 5], [2, 6], [2, 3], [4, 6]]],
    [3, [[1, 2], [2, 3], [3, 1]]],
    [4, [[1, 2], [3, 4]]],
    [1, []],
    [5, [[1, 2], [2, 3], [3, 4], [4, 5]]],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(10), m = rnd(12);
    const seen = new Set(), es = [];
    for (let k = 0; k < m; k++) {
      const u = 1 + rnd(n), v = 1 + rnd(n);
      if (u === v) continue;
      const key = u < v ? `${u},${v}` : `${v},${u}`;
      if (!seen.has(key)) { seen.add(key); es.push([u, v]); }
    }
    cases.push([n, es]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);n=next(it);m=next(it);next(it)\ng=[[] for _ in range(n+1)]\nfor _ in range(m):u,v=next(it),next(it);g[u].append(v);g[v].append(u)\ncol=[0]*(n+1);tot=0\nfor s in range(1,n+1):\n    if col[s]:continue\n    comp=[s];q=deque([s]);col[s]=1\n    while q:\n        u=q.popleft()\n        for v in g[u]:\n            if not col[v]:col[v]=3-col[u];q.append(v);comp.append(v)\n            elif col[v]==col[u]:print(-1);sys.exit(0)\n    best=0\n    for st in comp:\n        dist=[0]*(n+1);dist[st]=1;bq=deque([st]);mx=1\n        while bq:\n            u=bq.popleft()\n            for v in g[u]:\n                if not dist[v]:dist[v]=dist[u]+1;mx=max(mx,dist[v]);bq.append(v)\n        best=max(best,mx)\n    tot+=best\nprint(tot)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();List<Integer>[]g=new List[n+1];for(int i=0;i<=n;i++)g[i]=new ArrayList<>();for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();g[u].add(v);g[v].add(u);}int[]col=new int[n+1],dist=new int[n+1];int tot=0;for(int s=1;s<=n;s++)if(col[s]==0){List<Integer>comp=new ArrayList<>();ArrayDeque<Integer>q=new ArrayDeque<>();q.add(s);comp.add(s);col[s]=1;while(!q.isEmpty()){int u=q.remove();for(int v:g[u]){if(col[v]==0){col[v]=3-col[u];q.add(v);comp.add(v);}else if(col[v]==col[u]){System.out.println(-1);return;}}}int best=0;for(int st:comp){Arrays.fill(dist,0);dist[st]=1;q.add(st);int mx=1;while(!q.isEmpty()){int u=q.remove();for(int v:g[u])if(dist[v]==0){dist[v]=dist[u]+1;mx=Math.max(mx,dist[v]);q.add(v);}}best=Math.max(best,mx);}tot+=best;}System.out.println(tot);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<vector<int>>g(n+1);for(int i=0;i<m;i++){int u,v;cin>>u>>v;g[u].push_back(v);g[v].push_back(u);}vector<int>col(n+1,0),dist(n+1,0);int tot=0;for(int s=1;s<=n;s++)if(!col[s]){vector<int>comp={s};queue<int>q;q.push(s);col[s]=1;while(!q.empty()){int u=q.front();q.pop();for(int v:g[u]){if(!col[v]){col[v]=3-col[u];q.push(v);comp.push_back(v);}else if(col[v]==col[u]){cout<<-1<<"\\n";return 0;}}}int best=0;for(int st:comp){fill(dist.begin(),dist.end(),0);dist[st]=1;q.push(st);int mx=1;while(!q.empty()){int u=q.front();q.pop();for(int v:g[u])if(!dist[v]){dist[v]=dist[u]+1;if(dist[v]>mx)mx=dist[v];q.push(v);}}if(mx>best)best=mx;}tot+=best;}cout<<tot<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint head[505],to[20005],nxt[20005],ec,col[505],dist[505],q[505],comp[505];int main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<=n;i++)head[i]=-1;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);to[ec]=v;nxt[ec]=head[u];head[u]=ec++;to[ec]=u;nxt[ec]=head[v];head[v]=ec++;}int tot=0;for(int s=1;s<=n;s++)if(!col[s]){int h=0,t=0,csz=0;q[t++]=s;comp[csz++]=s;col[s]=1;while(h<t){int u=q[h++];for(int e=head[u];e!=-1;e=nxt[e]){int v=to[e];if(!col[v]){col[v]=3-col[u];q[t++]=v;comp[csz++]=v;}else if(col[v]==col[u]){puts("-1");return 0;}}}int best=0;for(int k=0;k<csz;k++){memset(dist,0,(n+1)*sizeof(int));int st=comp[k],bh=0,bt=0,mx=1;q[bt++]=st;dist[st]=1;while(bh<bt){int u=q[bh++];for(int e=head[u];e!=-1;e=nxt[e]){int v=to[e];if(!dist[v]){dist[v]=dist[u]+1;if(dist[v]>mx)mx=dist[v];q[bt++]=v;}}}if(mx>best)best=mx;}tot+=best;}printf("%d\\n",tot);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'divide-nodes-into-the-maximum-number-of-groups', title: 'Divide Nodes Into the Maximum Number of Groups',
    description: 'Partition nodes 1..n of an undirected graph into m groups such that every edge connects nodes in adjacent groups (|group[u] - group[v]| == 1). Return the maximum possible number of groups, or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v.', outputFormat: 'Maximum groups or -1.', constraints: '1 <= n <= 500\n0 <= m <= 10^4',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['graph-bfs'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(-1)', 'print(0)'),
      java: rs.java.replace('System.out.println(-1);', 'System.out.println(0);'),
      cpp: rs.cpp.replace('cout<<-1', 'cout<<0'),
      c: rs.c.replace('puts("-1");', 'puts("0");'),
    },
    pairs: cases, makeCase: ([n, es]) => ({
      input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}`,
      output: solve(n, es),
    }),
    explanations: ['Max 4 groups.', 'Odd cycle -> -1.'],
  }));
}

// 3. divisor-game
{
  const solve = (n) => (n % 2 === 0 ? 'true' : 'false');
  const cases = [2, 3, 1, 4, 5, 6, 7, 8, 9, 10, 15, 20, 99, 100, 500, 999, 1000];
  const rs = {
    python: `import sys\nprint('true' if int(sys.stdin.read().strip())%2==0 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){System.out.println(new Scanner(System.in).nextInt()%2==0?"true":"false");}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n;if(scanf("%d",&n)!=1)return 0;puts(n%2==0?"true":"false");return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;puts(n%2==0?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'divisor-game', title: 'Divisor Game',
    description: 'Alice and Bob take turns replacing n with n - x where 0 < x < n and n % x == 0. Return true iff Alice (first player) wins with optimal play.',
    inputFormat: 'Single integer n.', outputFormat: 'true or false.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('%2==0', '%2==1'),
      java: rs.java.replace('%2==0', '%2==1'),
      cpp: rs.cpp.replace('%2==0', '%2==1'),
      c: rs.c.replace('%2==0', '%2==1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Alice picks 1 -> Bob has 1 and loses.', 'Alice picks 1 -> Bob has 2 and wins.'],
  }));
}

// 4. domino-and-tromino-tiling
{
  const MOD = 1000000007n;
  const solve = (n) => {
    if (n <= 2) return String(n);
    let a = 1n, b = 1n, c = 2n;
    for (let i = 3; i <= n; i++) {
      const nc = (2n * c + a) % MOD;
      a = b; b = c; c = nc;
    }
    return c.toString();
  };
  const cases = [3, 1, 2, 4, 5, 6, 7, 8, 10, 20, 50, 100, 500, 999, 1000];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());M=1000000007\nif n<=2:print(n);sys.exit(0)\na,b,c=1,1,2\nfor _ in range(3,n+1):a,b,c=b,c,(2*c+a)%M\nprint(c)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){int n=new Scanner(System.in).nextInt();long M=1000000007L;if(n<=2){System.out.println(n);return;}long a=1,b=1,c=2;for(int i=3;i<=n;i++){long nc=(2*c+a)%M;a=b;b=c;c=nc;}System.out.println(c);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n;if(scanf("%d",&n)!=1)return 0;if(n<=2){printf("%d\\n",n);return 0;}long long M=1000000007LL,a=1,b=1,c=2;for(int i=3;i<=n;i++){long long nc=(2*c+a)%M;a=b;b=c;c=nc;}printf("%lld\\n",c);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;if(n<=2){printf("%d\\n",n);return 0;}long long M=1000000007LL,a=1,b=1,c=2;for(int i=3;i<=n;i++){long long nc=(2*c+a)%M;a=b;b=c;c=nc;}printf("%lld\\n",c);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'domino-and-tromino-tiling', title: 'Domino and Tromino Tiling',
    description: 'Given integer n, return the number of ways to tile a 2 x n board using 2x1 dominoes and L-shaped trominoes modulo 10^9 + 7.',
    inputFormat: 'Single integer n.', outputFormat: 'Number of tilings modulo 10^9+7.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2*c+a', 'c+b'),
      java: rs.java.replace('2*c+a', 'c+b'),
      cpp: rs.cpp.replace('2*c+a', 'c+b'),
      c: rs.c.replace('2*c+a', 'c+b'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['5 tilings for 2x3.', '1 tiling for 2x1.'],
  }));
}

// 5. dungeon-game
{
  const solve = (g) => {
    const r = g.length, c = g[0].length;
    const dp = Array.from({ length: r + 1 }, () => Array(c + 1).fill(1e9));
    dp[r][c - 1] = dp[r - 1][c] = 1;
    for (let i = r - 1; i >= 0; i--) for (let j = c - 1; j >= 0; j--) {
      dp[i][j] = Math.max(1, Math.min(dp[i + 1][j], dp[i][j + 1]) - g[i][j]);
    }
    return dp[0][0];
  };
  const cases = [[[-2, -3, 3], [-5, -10, 1], [10, 30, -5]], [[0]], [[-10]], [[5]], [[1, -3, 3], [0, -2, 0], [-3, -3, -3]]];
  for (let i = 0; i < 15; i++) {
    const r = 2 + rnd(6), c = 2 + rnd(6);
    cases.push(Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(21) - 10)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\ndp=[[10**9]*(c+1) for _ in range(r+1)];dp[r][c-1]=dp[r-1][c]=1\nfor i in range(r-1,-1,-1):\n    for j in range(c-1,-1,-1):dp[i][j]=max(1,min(dp[i+1][j],dp[i][j+1])-g[i][j])\nprint(dp[0][0])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[][]g=new int[r][c],dp=new int[r+1][c+1];for(int[]row:dp)Arrays.fill(row,1000000000);for(int i=0;i<r;i++)for(int j=0;j<c;j++)g[i][j]=sc.nextInt();dp[r][c-1]=dp[r-1][c]=1;for(int i=r-1;i>=0;i--)for(int j=c-1;j>=0;j--)dp[i][j]=Math.max(1,Math.min(dp[i+1][j],dp[i][j+1])-g[i][j]);System.out.println(dp[0][0]);}}\n`,
    cpp: `#include <stdio.h>\nint g[205][205],dp[205][205];int main(){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]);for(int i=0;i<=r;i++)for(int j=0;j<=c;j++)dp[i][j]=1000000000;dp[r][c-1]=dp[r-1][c]=1;for(int i=r-1;i>=0;i--)for(int j=c-1;j>=0;j--){int m=dp[i+1][j]<dp[i][j+1]?dp[i+1][j]:dp[i][j+1];int v=m-g[i][j];dp[i][j]=v>1?v:1;}printf("%d\\n",dp[0][0]);return 0;}\n`,
    c: `#include <stdio.h>\nint g[205][205],dp[205][205];int main(void){int r,c;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]);for(int i=0;i<=r;i++)for(int j=0;j<=c;j++)dp[i][j]=1000000000;dp[r][c-1]=dp[r-1][c]=1;for(int i=r-1;i>=0;i--)for(int j=c-1;j>=0;j--){int m=dp[i+1][j]<dp[i][j+1]?dp[i+1][j]:dp[i][j+1];int v=m-g[i][j];dp[i][j]=v>1?v:1;}printf("%d\\n",dp[0][0]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'dungeon-game', title: 'Dungeon Game',
    description: 'Determine the knight\'s minimum initial positive health to rescue the princess at the bottom-right cell of an m x n grid (moving right or down, health must always stay >= 1).',
    inputFormat: 'Line 1: R C. Next R lines: C integers.', outputFormat: 'Minimum initial health.', constraints: '1 <= R, C <= 200\n-1000 <= dungeon[i][j] <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(1,', 'max(0,'),
      java: rs.java.replace('Math.max(1,', 'Math.max(0,'),
      cpp: rs.cpp.replace('v>1?v:1', 'v>0?v:0'),
      c: rs.c.replace('v>1?v:1', 'v>0?v:0'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Minimum initial health 7.', 'Minimum initial health 1.'],
  }));
}

// 6. egg-drop-with-2-eggs-and-n-floors
{
  const solve = (n) => { let k = 0; while (k * (k + 1) / 2 < n) k++; return k; };
  const cases = [2, 100, 1, 3, 4, 6, 7, 10, 15, 21, 50, 99, 200, 500, 999, 1000];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());k=0\nwhile k*(k+1)//2<n:k+=1\nprint(k)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){int n=new Scanner(System.in).nextInt(),k=0;while(k*(k+1)/2<n)k++;System.out.println(k);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,k=0;if(scanf("%d",&n)!=1)return 0;while(k*(k+1)/2<n)k++;printf("%d\\n",k);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,k=0;if(scanf("%d",&n)!=1)return 0;while(k*(k+1)/2<n)k++;printf("%d\\n",k);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'egg-drop-with-2-eggs-and-n-floors', title: 'Egg Drop With 2 Eggs and N Floors',
    description: 'Given 2 identical eggs and an n-floor building, return the minimum number of moves required to determine with certainty the critical floor f.',
    inputFormat: 'Single integer n.', outputFormat: 'Minimum moves.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<n', '<=n'),
      java: rs.java.replace('<n', '<=n'),
      cpp: rs.cpp.replace('<n', '<=n'),
      c: rs.c.replace('<n', '<=n'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['2 moves for 2 floors.', '14 moves for 100 floors.'],
  }));
}

// 7. elimination-game
{
  const solve = (n) => {
    let head = 1, step = 1, rem = n, left = true;
    while (rem > 1) {
      if (left || rem % 2 === 1) head += step;
      rem = Math.floor(rem / 2);
      step *= 2;
      left = !left;
    }
    return head;
  };
  const cases = [9, 1, 2, 3, 4, 5, 6, 7, 8, 10, 24, 100, 1000, 100000, 999999999, 1000000000];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());h=1;st=1;l=True\nwhile n>1:\n    if l or n&1:h+=st\n    n>>=1;st<<=1;l=not l\nprint(h)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){int n=new Scanner(System.in).nextInt(),h=1,st=1;boolean l=true;while(n>1){if(l||(n&1)==1)h+=st;n>>=1;st<<=1;l=!l;}System.out.println(h);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,h=1,st=1,l=1;if(scanf("%d",&n)!=1)return 0;while(n>1){if(l||(n&1))h+=st;n>>=1;st<<=1;l^=1;}printf("%d\\n",h);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,h=1,st=1,l=1;if(scanf("%d",&n)!=1)return 0;while(n>1){if(l||(n&1))h+=st;n>>=1;st<<=1;l^=1;}printf("%d\\n",h);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'elimination-game', title: 'Elimination Game',
    description: 'Start with [1..n] and alternate removing every other number from left-to-right and right-to-left until 1 number remains. Return the last remaining number.',
    inputFormat: 'Single integer n.', outputFormat: 'Last remaining number.', constraints: '1 <= n <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.shifts', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if l or n&1:', 'if l:'),
      java: rs.java.replace('if(l||(n&1)==1)', 'if(l)'),
      cpp: rs.cpp.replace('if(l||(n&1))', 'if(l)'),
      c: rs.c.replace('if(l||(n&1))', 'if(l)'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['9 -> 6.', '1 -> 1.'],
  }));
}

// 8. fair-distribution-of-cookies
{
  const solve = (a, k) => {
    const ch = Array(k).fill(0);
    let best = 1e9;
    const dfs = (i) => {
      if (i === a.length) { best = Math.min(best, Math.max(...ch)); return; }
      for (let j = 0; j < k; j++) {
        if (ch[j] + a[i] >= best) continue;
        ch[j] += a[i];
        dfs(i + 1);
        ch[j] -= a[i];
        if (ch[j] === 0) break;
      }
    };
    dfs(0);
    return best;
  };
  const cases = [[[8, 15, 10, 20, 8], 2], [[6, 1, 3, 2, 2, 4, 1, 2], 3], [[10, 20], 2], [[1, 2, 3, 4], 4]];
  for (let i = 0; i < 16; i++) {
    const k = 2 + rnd(3), n = k + rnd(5);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n],reverse=True);k=d[1+n];ch=[0]*k;best=10**9\ndef dfs(i):\n    global best\n    if i==n:best=min(best,max(ch));return\n    for j in range(k):\n        if ch[j]+a[i]>=best:continue\n        ch[j]+=a[i];dfs(i+1);ch[j]-=a[i]\n        if ch[j]==0:break\ndfs(0);print(best)\n`,
    java: `import java.util.*;\npublic class Solution{static int n,k,best=1000000000;static int[]a,ch;static void dfs(int i){if(i==n){int m=0;for(int x:ch)m=Math.max(m,x);best=Math.min(best,m);return;}for(int j=0;j<k;j++){if(ch[j]+a[i]>=best)continue;ch[j]+=a[i];dfs(i+1);ch[j]-=a[i];if(ch[j]==0)break;}}public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();k=sc.nextInt();ch=new int[k];dfs(0);System.out.println(best);}}\n`,
    cpp: `#include <stdio.h>\nint n,k,a[10],ch[10],best=1000000000;void dfs(int i){if(i==n){int m=0;for(int j=0;j<k;j++)if(ch[j]>m)m=ch[j];if(m<best)best=m;return;}for(int j=0;j<k;j++){if(ch[j]+a[i]>=best)continue;ch[j]+=a[i];dfs(i+1);ch[j]-=a[i];if(ch[j]==0)break;}}int main(){if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);dfs(0);printf("%d\\n",best);return 0;}\n`,
    c: `#include <stdio.h>\nint n,k,a[10],ch[10],best=1000000000;void dfs(int i){if(i==n){int m=0;for(int j=0;j<k;j++)if(ch[j]>m)m=ch[j];if(m<best)best=m;return;}for(int j=0;j<k;j++){if(ch[j]+a[i]>=best)continue;ch[j]+=a[i];dfs(i+1);ch[j]-=a[i];if(ch[j]==0)break;}}int main(void){if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);dfs(0);printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'fair-distribution-of-cookies', title: 'Fair Distribution of Cookies',
    description: 'Given cookies array and k children, distribute all bags of cookies to minimize the maximum total cookies received by any single child.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: k.', outputFormat: 'Minimum unfairness.', constraints: '2 <= k <= n <= 8\n1 <= cookies[i] <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.bitmask-dp', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('best=min(best,max(ch))', 'best=min(best,min(ch))'),
      java: rs.java.replace('Math.max(m,x)', 'Math.min(m,x)'),
      cpp: rs.cpp.replace('ch[j]>m', 'ch[j]<m'),
      c: rs.c.replace('ch[j]>m', 'ch[j]<m'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[8,15,8] and [10,20] -> max 31.', 'Unfairness 7.'],
  }));
}

// 9. falling-squares
{
  const solve = (pos) => {
    const ivs = [], out = [];
    let best = 0;
    for (const [l, sz] of pos) {
      const r = l + sz;
      let base = 0;
      for (const [il, ir, ih] of ivs) if (Math.max(l, il) < Math.min(r, ir)) base = Math.max(base, ih);
      const nh = base + sz;
      ivs.push([l, r, nh]);
      best = Math.max(best, nh);
      out.push(best);
    }
    return out.join(' ');
  };
  const cases = [[[1, 2], [2, 3], [6, 1]], [[100, 100], [200, 100]], [[1, 5], [2, 2], [4, 2]]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => [1 + rnd(30), 1 + rnd(15)]));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];ivs=[];out=[];best=0\nfor i in range(n):\n    l,sz=d[2+2*i],d[3+2*i];r=l+sz;base=0\n    for il,ir,ih in ivs:\n        if max(l,il)<min(r,ir):base=max(base,ih)\n    nh=base+sz;ivs.append((l,r,nh));best=max(best,nh);out.append(str(best))\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[]L=new int[n],R=new int[n],H=new int[n];int best=0;StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){int l=sc.nextInt(),sz=sc.nextInt(),r=l+sz,base=0;for(int j=0;j<i;j++)if(Math.max(l,L[j])<Math.min(r,R[j]))base=Math.max(base,H[j]);L[i]=l;R[i]=r;H[i]=base+sz;best=Math.max(best,H[i]);if(i>0)sb.append(' ');sb.append(best);}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\nint L[1005],R[1005],H[1005];int main(){int n,c,best=0;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){int l,sz;scanf("%d%d",&l,&sz);int r=l+sz,base=0;for(int j=0;j<i;j++){int a=l>L[j]?l:L[j],b=r<R[j]?r:R[j];if(a<b&&H[j]>base)base=H[j];}L[i]=l;R[i]=r;H[i]=base+sz;if(H[i]>best)best=H[i];if(i)putchar(32);printf("%d",best);}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nint L[1005],R[1005],H[1005];int main(void){int n,c,best=0;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){int l,sz;scanf("%d%d",&l,&sz);int r=l+sz,base=0;for(int j=0;j<i;j++){int a=l>L[j]?l:L[j],b=r<R[j]?r:R[j];if(a<b&&H[j]>base)base=H[j];}L[i]=l;R[i]=r;H[i]=base+sz;if(H[i]>best)best=H[i];if(i)putchar(32);printf("%d",best);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'falling-squares', title: 'Falling Squares',
    description: 'Drop axis-aligned squares onto the X-axis in order [left_i, sideLength_i]. After each drop, output the maximum height among all squares so far.',
    inputFormat: 'Line 1: n 2. Next n lines: left sideLength.', outputFormat: 'n space-separated heights.', constraints: '1 <= n <= 1000\n1 <= left <= 10^8\n1 <= side <= 10^6',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.range-queries', patternIds: ['range-sum'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(l,il)<min(r,ir)', 'max(l,il)<=min(r,ir)'),
      java: rs.java.replace('Math.max(l,L[j])<Math.min(r,R[j])', 'Math.max(l,L[j])<=Math.min(r,R[j])'),
      cpp: rs.cpp.replace('a<b', 'a<=b'),
      c: rs.c.replace('a<b', 'a<=b'),
    },
    pairs: cases, makeCase: (ps) => ({ input: `${ps.length} 2\n${ps.map(x => x.join(' ')).join('\n')}\n`, output: solve(ps) }),
    explanations: ['2, 5, 5.', '100, 100.'],
  }));
}

// 10. filling-bookcase-shelves
{
  const solve = (books, sw) => {
    const n = books.length, dp = Array(n + 1).fill(1e9);
    dp[0] = 0;
    for (let i = 1; i <= n; i++) {
      let w = 0, h = 0;
      for (let j = i; j >= 1; j--) {
        w += books[j - 1][0];
        if (w > sw) break;
        h = Math.max(h, books[j - 1][1]);
        dp[i] = Math.min(dp[i], dp[j - 1] + h);
      }
    }
    return dp[n];
  };
  const cases = [
    [[[1, 1], [2, 3], [2, 3], [1, 1], [1, 1], [1, 1], [1, 2]], 4],
    [[[1, 3], [2, 4], [3, 2]], 6],
    [[[2, 5]], 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12), sw = 4 + rnd(10);
    cases.push([Array.from({ length: n }, () => [1 + rnd(Math.min(4, sw)), 1 + rnd(10)]), sw]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];bs=[(d[2+2*i],d[3+2*i]) for i in range(n)];sw=d[2+2*n]\ndp=[10**9]*(n+1);dp[0]=0\nfor i in range(1,n+1):\n    w=h=0\n    for j in range(i,0,-1):\n        w+=bs[j-1][0]\n        if w>sw:break\n        h=max(h,bs[j-1][1]);dp[i]=min(dp[i],dp[j-1]+h)\nprint(dp[n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[]W=new int[n],H=new int[n],dp=new int[n+1];for(int i=0;i<n;i++){W[i]=sc.nextInt();H[i]=sc.nextInt();}int sw=sc.nextInt();Arrays.fill(dp,1000000000);dp[0]=0;for(int i=1;i<=n;i++){int w=0,h=0;for(int j=i;j>=1;j--){w+=W[j-1];if(w>sw)break;h=Math.max(h,H[j-1]);dp[i]=Math.min(dp[i],dp[j-1]+h);}}System.out.println(dp[n]);}}\n`,
    cpp: `#include <stdio.h>\nint W[1005],H[1005],dp[1005];int main(){int n,c,sw;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",W+i,H+i);scanf("%d",&sw);for(int i=1;i<=n;i++){dp[i]=1000000000;int w=0,h=0;for(int j=i;j>=1;j--){w+=W[j-1];if(w>sw)break;if(H[j-1]>h)h=H[j-1];if(dp[j-1]+h<dp[i])dp[i]=dp[j-1]+h;}}printf("%d\\n",dp[n]);return 0;}\n`,
    c: `#include <stdio.h>\nint W[1005],H[1005],dp[1005];int main(void){int n,c,sw;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",W+i,H+i);scanf("%d",&sw);for(int i=1;i<=n;i++){dp[i]=1000000000;int w=0,h=0;for(int j=i;j>=1;j--){w+=W[j-1];if(w>sw)break;if(H[j-1]>h)h=H[j-1];if(dp[j-1]+h<dp[i])dp[i]=dp[j-1]+h;}}printf("%d\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'filling-bookcase-shelves', title: 'Filling Bookcase Shelves',
    description: 'Place books in order onto shelves of width shelfWidth. Each shelf\'s height is the maximum book height on it. Return the minimum total height.',
    inputFormat: 'Line 1: n 2. Next n lines: thickness height. Last line: shelfWidth.', outputFormat: 'Minimum total bookcase height.', constraints: '1 <= n <= 1000\n1 <= shelfWidth <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('w>sw', 'w>=sw'),
      java: rs.java.replace('w>sw', 'w>=sw'),
      cpp: rs.cpp.replace('w>sw', 'w>=sw'),
      c: rs.c.replace('w>sw', 'w>=sw'),
    },
    pairs: cases, makeCase: ([bs, sw]) => ({ input: `${bs.length} 2\n${bs.map(x => x.join(' ')).join('\n')}\n${sw}\n`, output: solve(bs, sw) }),
    explanations: ['3 shelves of heights 1+3+2 = 6.', '1 shelf of height 4.'],
  }));
}

// 11. find-a-value-of-a-mysterious-function-closest-to-target
{
  const brute = (a, t) => {
    let best = 1e9;
    for (let i = 0; i < a.length; i++) {
      let v = a[i];
      for (let j = i; j < a.length; j++) { v &= a[j]; best = Math.min(best, Math.abs(v - t)); }
    }
    return best;
  };
  const cases = [[[9, 12, 3, 7, 15], 5], [[1000000, 1000000, 1000000], 1], [[1, 2, 4, 8, 16], 0], [[5], 5]];
  for (let i = 0; i < 16; i++) cases.push([Array.from({ length: 2 + rnd(12) }, () => rnd(64)), rnd(64)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];t=d[1+n];cur=set();best=10**9\nfor x in a:\n    cur={x}|{y&x for y in cur}\n    for y in cur:best=min(best,abs(y-t))\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt(),best=1000000000;Set<Integer>cur=new HashSet<>();for(int x:a){Set<Integer>nxt=new HashSet<>();nxt.add(x);for(int y:cur)nxt.add(y&x);for(int y:nxt)best=Math.min(best,Math.abs(y-t));cur=nxt;}System.out.println(best);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\nint main(){int n,t,best=1000000000,cur[35],csz=0,nxt[35];if(scanf("%d",&n)!=1)return 0;int*a=(int*)malloc(n*sizeof(int));for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&t);for(int i=0;i<n;i++){int x=a[i],nsz=0;nxt[nsz++]=x;for(int j=0;j<csz;j++)if((cur[j]&x)!=nxt[nsz-1])nxt[nsz++]=cur[j]&x;for(int j=0;j<nsz;j++){int d=abs(nxt[j]-t);if(d<best)best=d;cur[j]=nxt[j];}csz=nsz;}free(a);printf("%d\\n",best);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int n,t,best=1000000000,cur[35],csz=0,nxt[35];if(scanf("%d",&n)!=1)return 0;int*a=(int*)malloc(n*sizeof(int));for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&t);for(int i=0;i<n;i++){int x=a[i],nsz=0;nxt[nsz++]=x;for(int j=0;j<csz;j++)if((cur[j]&x)!=nxt[nsz-1])nxt[nsz++]=cur[j]&x;for(int j=0;j<nsz;j++){int d=abs(nxt[j]-t);if(d<best)best=d;cur[j]=nxt[j];}csz=nsz;}free(a);printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'find-a-value-of-a-mysterious-function-closest-to-target', title: 'Find a Value of a Mysterious Function Closest to Target',
    description: 'Given integer array arr and target, minimize |AND(arr[l..r]) - target| over all non-empty subarrays [l..r].',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: target.', outputFormat: 'Minimum absolute difference.', constraints: '1 <= n <= 10^5\n1 <= arr[i] <= 10^6',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.range-queries', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur={x}|{y&x for y in cur}', 'cur={x}'),
      java: rs.java.replace('for(int y:cur)nxt.add(y&x);', ''),
      cpp: rs.cpp.replace('for(int j=0;j<csz;j++)if((cur[j]&x)!=nxt[nsz-1])nxt[nsz++]=cur[j]&x;', ''),
      c: rs.c.replace('for(int j=0;j<csz;j++)if((cur[j]&x)!=nxt[nsz-1])nxt[nsz++]=cur[j]&x;', ''),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: brute(a, t) }),
    explanations: ['|7 - 5| = 2.', '999999.'],
  }));
}

// 12. find-all-good-indices
{
  const solve = (a, k) => {
    const n = a.length, dec = Array(n).fill(1), inc = Array(n).fill(1);
    for (let i = 1; i < n; i++) if (a[i] <= a[i - 1]) dec[i] = dec[i - 1] + 1;
    for (let i = n - 2; i >= 0; i--) if (a[i] <= a[i + 1]) inc[i] = inc[i + 1] + 1;
    const out = [];
    for (let i = k; i < n - k; i++) if (dec[i - 1] >= k && inc[i + 1] >= k) out.push(i);
    return out.length ? out.join(' ') : '-1';
  };
  const cases = [[[2, 1, 1, 1, 3, 4, 1], 2], [[2, 1, 1, 2], 2], [[5, 4, 3, 3, 4, 5], 2], [[1, 1, 1, 1, 1], 1]];
  for (let i = 0; i < 16; i++) {
    const n = 5 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(10)), 1 + rnd(3)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\ndec=[1]*n;inc=[1]*n\nfor i in range(1,n):\n    if a[i]<=a[i-1]:dec[i]=dec[i-1]+1\nfor i in range(n-2,-1,-1):\n    if a[i]<=a[i+1]:inc[i]=inc[i+1]+1\nout=[str(i) for i in range(k,n-k) if dec[i-1]>=k and inc[i+1]>=k]\nprint(' '.join(out) if out else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],dec=new int[n],inc=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();dec[i]=inc[i]=1;}int k=sc.nextInt();for(int i=1;i<n;i++)if(a[i]<=a[i-1])dec[i]=dec[i-1]+1;for(int i=n-2;i>=0;i--)if(a[i]<=a[i+1])inc[i]=inc[i+1]+1;StringBuilder sb=new StringBuilder();for(int i=k;i<n-k;i++)if(dec[i-1]>=k&&inc[i+1]>=k){if(sb.length()>0)sb.append(' ');sb.append(i);}System.out.println(sb.length()>0?sb:-1);}}\n`,
    cpp: `#include <stdio.h>\nint a[100005],dec[100005],inc[100005];int main(){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);dec[i]=inc[i]=1;}scanf("%d",&k);for(int i=1;i<n;i++)if(a[i]<=a[i-1])dec[i]=dec[i-1]+1;for(int i=n-2;i>=0;i--)if(a[i]<=a[i+1])inc[i]=inc[i+1]+1;int any=0;for(int i=k;i<n-k;i++)if(dec[i-1]>=k&&inc[i+1]>=k){if(any)putchar(32);printf("%d",i);any=1;}if(!any)puts("-1");else putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],dec[100005],inc[100005];int main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);dec[i]=inc[i]=1;}scanf("%d",&k);for(int i=1;i<n;i++)if(a[i]<=a[i-1])dec[i]=dec[i-1]+1;for(int i=n-2;i>=0;i--)if(a[i]<=a[i+1])inc[i]=inc[i+1]+1;int any=0;for(int i=k;i<n-k;i++)if(dec[i-1]>=k&&inc[i+1]>=k){if(any)putchar(32);printf("%d",i);any=1;}if(!any)puts("-1");else putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'find-all-good-indices', title: 'Find All Good Indices',
    description: 'An index i (k <= i < n - k) is good if the k elements before i are non-increasing and the k elements after i are non-decreasing. Return all good indices in increasing order, or -1 if none.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: k.', outputFormat: 'Space-separated good indices, or -1.', constraints: '3 <= n <= 10^5\n1 <= k <= n/2',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]<=a[i-1]', 'a[i]<a[i-1]'),
      java: rs.java.replace('a[i]<=a[i-1]', 'a[i]<a[i-1]'),
      cpp: rs.cpp.replace('a[i]<=a[i-1]', 'a[i]<a[i-1]'),
      c: rs.c.replace('a[i]<=a[i-1]', 'a[i]<a[i-1]'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Indices 2 and 3 are good.', 'No good indices -> -1.'],
  }));
}

// 13. find-all-good-strings
{
  const MOD = 1000000007;
  const solve = (n, s1, s2, evil) => {
    const m = evil.length;
    const lps = Array(m).fill(0);
    for (let i = 1, len = 0; i < m;) {
      if (evil[i] === evil[len]) lps[i++] = ++len;
      else if (len) len = lps[len - 1];
      else lps[i++] = 0;
    }
    const nxt = Array.from({ length: m }, () => Array(26).fill(0));
    for (let st = 0; st < m; st++) for (let ch = 0; ch < 26; ch++) {
      let j = st;
      const c = String.fromCharCode(97 + ch);
      while (j > 0 && evil[j] !== c) j = lps[j - 1];
      if (evil[j] === c) j++;
      nxt[st][ch] = j;
    }
    const memo = new Map();
    const dp = (i, st, t1, t2) => {
      if (st === m) return 0;
      if (i === n) return 1;
      const key = `${i},${st},${t1},${t2}`;
      if (memo.has(key)) return memo.get(key);
      const lo = t1 ? s1.charCodeAt(i) - 97 : 0;
      const hi = t2 ? s2.charCodeAt(i) - 97 : 25;
      let res = 0;
      for (let c = lo; c <= hi; c++) {
        res = (res + dp(i + 1, nxt[st][c], t1 && c === lo ? 1 : 0, t2 && c === hi ? 1 : 0)) % MOD;
      }
      memo.set(key, res);
      return res;
    };
    return dp(0, 0, 1, 1);
  };
  const cases = [[2, 'aa', 'da', 'b'], [8, 'leetcode', 'leetgoes', 'leet'], [2, 'gx', 'gz', 'x'], [1, 'a', 'z', 'a'], [3, 'aaa', 'azz', 'aa']];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(4);
    const s1 = Array.from({ length: n }, () => 'abcd'[rnd(4)]).join('');
    const s2 = Array.from({ length: n }, () => 'abcd'[rnd(4)]).join('');
    const [a, b] = s1 <= s2 ? [s1, s2] : [s2, s1];
    cases.push([n, a, b, 'ab'.slice(0, 1 + rnd(2))]);
  }
  const rs = {
    python: `import sys\nfrom functools import lru_cache\nn,s1,s2,ev=sys.stdin.read().split();n=int(n);m=len(ev);M=1000000007\nlps=[0]*m;j=0\nfor i in range(1,m):\n    while j and ev[i]!=ev[j]:j=lps[j-1]\n    if ev[i]==ev[j]:j+=1\n    lps[i]=j\nnxt=[[0]*26 for _ in range(m)]\nfor st in range(m):\n    for ch in range(26):\n        j=st;c=chr(97+ch)\n        while j and ev[j]!=c:j=lps[j-1]\n        if ev[j]==c:j+=1\n        nxt[st][ch]=j\n@lru_cache(None)\ndef dp(i,st,t1,t2):\n    if st==m:return 0\n    if i==n:return 1\n    lo=ord(s1[i])-97 if t1 else 0;hi=ord(s2[i])-97 if t2 else 25;res=0\n    for c in range(lo,hi+1):res=(res+dp(i+1,nxt[st][c],t1 and c==lo,t2 and c==hi))%M\n    return res\nprint(dp(0,0,True,True))\n`,
    java: `import java.util.*;\npublic class Solution{static int n,m,M=1000000007;static String s1,s2,ev;static int[][]nxt;static int[][][][]memo;static int dp(int i,int st,int t1,int t2){if(st==m)return 0;if(i==n)return 1;if(memo[i][st][t1][t2]!=-1)return memo[i][st][t1][t2];int lo=t1==1?s1.charAt(i)-'a':0,hi=t2==1?s2.charAt(i)-'a':25;long res=0;for(int c=lo;c<=hi;c++)res=(res+dp(i+1,nxt[st][c],(t1==1&&c==lo)?1:0,(t2==1&&c==hi)?1:0))%M;return memo[i][st][t1][t2]=(int)res;}public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();s1=sc.next();s2=sc.next();ev=sc.next();m=ev.length();int[]lps=new int[m];for(int i=1,j=0;i<m;i++){while(j>0&&ev.charAt(i)!=ev.charAt(j))j=lps[j-1];if(ev.charAt(i)==ev.charAt(j))j++;lps[i]=j;}nxt=new int[m][26];for(int st=0;st<m;st++)for(int ch=0;ch<26;ch++){int j=st;char c=(char)('a'+ch);while(j>0&&ev.charAt(j)!=c)j=lps[j-1];if(ev.charAt(j)==c)j++;nxt[st][ch]=j;}memo=new int[n][m][2][2];for(int[][][]a:memo)for(int[][]b:a)for(int[]d:b)Arrays.fill(d,-1);System.out.println(dp(0,0,1,1));}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nint n,m,M=1000000007,lps[55],nxt[55][26],memo[505][55][2][2];char s1[505],s2[505],ev[55];\nint dp(int i,int st,int t1,int t2){if(st==m)return 0;if(i==n)return 1;if(memo[i][st][t1][t2]!=-1)return memo[i][st][t1][t2];int lo=t1?s1[i]-'a':0,hi=t2?s2[i]-'a':25;long long res=0;for(int c=lo;c<=hi;c++)res=(res+dp(i+1,nxt[st][c],t1&&c==lo,t2&&c==hi))%M;return memo[i][st][t1][t2]=(int)res;}\nint main(){if(scanf("%d%504s%504s%54s",&n,s1,s2,ev)!=4)return 0;m=strlen(ev);for(int i=1,j=0;i<m;i++){while(j&&ev[i]!=ev[j])j=lps[j-1];if(ev[i]==ev[j])j++;lps[i]=j;}for(int st=0;st<m;st++)for(int ch=0;ch<26;ch++){int j=st;char c='a'+ch;while(j&&ev[j]!=c)j=lps[j-1];if(ev[j]==c)j++;nxt[st][ch]=j;}memset(memo,-1,sizeof(memo));printf("%d\\n",dp(0,0,1,1));return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint n,m,M=1000000007,lps[55],nxt[55][26],memo[505][55][2][2];char s1[505],s2[505],ev[55];\nint dp(int i,int st,int t1,int t2){if(st==m)return 0;if(i==n)return 1;if(memo[i][st][t1][t2]!=-1)return memo[i][st][t1][t2];int lo=t1?s1[i]-'a':0,hi=t2?s2[i]-'a':25;long long res=0;for(int c=lo;c<=hi;c++)res=(res+dp(i+1,nxt[st][c],t1&&c==lo,t2&&c==hi))%M;return memo[i][st][t1][t2]=(int)res;}\nint main(void){if(scanf("%d%504s%504s%54s",&n,s1,s2,ev)!=4)return 0;m=strlen(ev);for(int i=1,j=0;i<m;i++){while(j&&ev[i]!=ev[j])j=lps[j-1];if(ev[i]==ev[j])j++;lps[i]=j;}for(int st=0;st<m;st++)for(int ch=0;ch<26;ch++){int j=st;char c='a'+ch;while(j&&ev[j]!=c)j=lps[j-1];if(ev[j]==c)j++;nxt[st][ch]=j;}memset(memo,-1,sizeof(memo));printf("%d\\n",dp(0,0,1,1));return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'find-all-good-strings', title: 'Find All Good Strings',
    description: 'Given strings s1, s2 of length n and string evil, count strings of length n in [s1, s2] that do not contain evil as a substring, modulo 10^9 + 7.',
    inputFormat: 'Lines 1-4: n, s1, s2, evil.', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= n <= 500\n1 <= evil.length <= 50',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if st==m:return 0', 'if False:return 0'),
      java: rs.java.replace('if(st==m)return 0;', 'if(false)return 0;'),
      cpp: rs.cpp.replace('if(st==m)return 0;', 'if(0)return 0;'),
      c: rs.c.replace('if(st==m)return 0;', 'if(0)return 0;'),
    },
    pairs: cases, makeCase: ([n, s1, s2, ev]) => ({ input: `${n}\n${s1}\n${s2}\n${ev}\n`, output: solve(n, s1, s2, ev) }),
    explanations: ['51 good strings.', '0 good strings because prefix "leet" is evil.'],
  }));
}

// 14. find-building-where-alice-and-bob-can-meet
{
  const brute = (h, qs) => qs.map(([a, b]) => {
    const [l, r] = a <= b ? [a, b] : [b, a];
    if (l === r || h[l] < h[r]) return r;
    for (let i = r + 1; i < h.length; i++) if (h[i] > h[l]) return i;
    return -1;
  }).join(' ');
  const cases = [
    [[6, 4, 8, 5, 2, 7], [[0, 1], [0, 3], [2, 4], [3, 4], [2, 2]]],
    [[5, 3, 8, 2, 6, 1, 4, 6], [[0, 7], [3, 5], [5, 2], [3, 0], [1, 6]]],
    [[1, 2, 3], [[0, 2], [2, 0], [1, 1]]],
    [[3, 3, 5], [[0, 1], [1, 0], [0, 2]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(12), q = 2 + rnd(6);
    cases.push([
      Array.from({ length: n }, () => 1 + rnd(30)),
      Array.from({ length: q }, () => [rnd(n), rnd(n)]),
    ]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];h=d[1:1+n];q=d[1+n];qs=[(d[3+n+2*i],d[4+n+2*i]) for i in range(q)]\nans=[-1]*q;by_r=[[] for _ in range(n)]\nfor i,(a,b) in enumerate(qs):\n    if a>b:a,b=b,a\n    if a==b or h[a]<h[b]:ans[i]=b\n    else:by_r[b].append((h[a],i))\nhp=[]\nfor i,ht in enumerate(h):\n    while hp and hp[0][0]<ht:_,idx=heapq.heappop(hp);ans[idx]=i\n    for item in by_r[i]:heapq.heappush(hp,item)\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]h=new int[n];for(int i=0;i<n;i++)h[i]=sc.nextInt();int q=sc.nextInt();sc.nextInt();int[]ans=new int[q];Arrays.fill(ans,-1);List<int[]>[]br=new List[n];for(int i=0;i<n;i++)br[i]=new ArrayList<>();for(int i=0;i<q;i++){int a=sc.nextInt(),b=sc.nextInt();if(a>b){int t=a;a=b;b=t;}if(a==b||h[a]<h[b])ans[i]=b;else br[b].add(new int[]{h[a],i});}PriorityQueue<int[]>pq=new PriorityQueue<>((x,y)->Integer.compare(x[0],y[0]));for(int i=0;i<n;i++){while(!pq.isEmpty()&&pq.peek()[0]<h[i])ans[pq.poll()[1]]=i;for(int[]it:br[i])pq.add(it);}StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,q,c;if(!(cin>>n))return 0;vector<int>h(n);for(int i=0;i<n;i++)cin>>h[i];cin>>q>>c;vector<int>ans(q,-1);vector<vector<pair<int,int>>>br(n);for(int i=0;i<q;i++){int a,b;cin>>a>>b;if(a>b)swap(a,b);if(a==b||h[a]<h[b])ans[i]=b;else br[b].push_back({h[a],i});}priority_queue<pair<int,int>,vector<pair<int,int>>,greater<>>pq;for(int i=0;i<n;i++){while(!pq.empty()&&pq.top().first<h[i]){ans[pq.top().second]=i;pq.pop();}for(auto&p:br[i])pq.push(p);}for(int i=0;i<q;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint h[50005],st[50005][2];int seg[200005];\nvoid build(int u,int l,int r){if(l==r){seg[u]=h[l];return;}int m=(l+r)/2;build(u*2,l,m);build(u*2+1,m+1,r);seg[u]=seg[u*2]>seg[u*2+1]?seg[u*2]:seg[u*2+1];}\nint qry(int u,int l,int r,int ql,int qr,int val){if(r<ql||l>qr||seg[u]<=val)return -1;if(l==r)return l;int m=(l+r)/2;int res=qry(u*2,l,m,ql,qr,val);if(res!=-1)return res;return qry(u*2+1,m+1,r,ql,qr,val);}\nint main(void){int n,q,c;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",h+i);build(1,0,n-1);scanf("%d%d",&q,&c);for(int i=0;i<q;i++){int a,b,ans;scanf("%d%d",&a,&b);if(a>b){int t=a;a=b;b=t;}if(a==b||h[a]<h[b])ans=b;else ans=qry(1,0,n-1,b+1,n-1,h[a]);if(i)putchar(32);printf("%d",ans);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'find-building-where-alice-and-bob-can-meet', title: 'Find Building Where Alice and Bob Can Meet',
    description: 'Given building heights and queries [a_i, b_i], a person at i can move to j > i if heights[j] > heights[i]. Find the leftmost building index where Alice and Bob can meet, or -1.',
    inputFormat: 'Line 1: n. Line 2: n heights. Line 3: q 2. Next q lines: a b.', outputFormat: 'q space-separated building indices.', constraints: '1 <= n, q <= 5 * 10^4\n1 <= heights[i] <= 10^9',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.segment-tree', patternIds: ['segment-tree'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('h[a]<h[b]', 'h[a]<=h[b]'),
      java: rs.java.replace('h[a]<h[b]', 'h[a]<=h[b]'),
      cpp: rs.cpp.replace('h[a]<h[b]', 'h[a]<=h[b]'),
      c: rs.c.replace('h[a]<h[b]', 'h[a]<=h[b]'),
    },
    pairs: cases, makeCase: ([h, qs]) => ({
      input: `${h.length}\n${h.join(' ')}\n${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`,
      output: brute(h, qs),
    }),
    explanations: ['[2, 5, -1, 5, 2].', '[7, 6, -1, 4, 6].'],
  }));
}

// 15. find-champion-ii
{
  const solve = (n, edges) => {
    const ind = Array(n).fill(0);
    for (const [, v] of edges) ind[v]++;
    let champ = -1;
    for (let i = 0; i < n; i++) if (ind[i] === 0) {
      if (champ !== -1) return -1;
      champ = i;
    }
    return champ;
  };
  const cases = [
    [3, [[0, 1], [1, 2]]],
    [4, [[0, 2], [1, 3], [1, 2]]],
    [1, []],
    [2, []],
  ];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(10), m = rnd(12);
    const es = Array.from({ length: m }, () => { const u = rnd(n - 1), v = u + 1 + rnd(n - 1 - u); return [u, v]; });
    cases.push([n, es]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);n=next(it);m=next(it);next(it);ind=[0]*n\nfor _ in range(m):next(it);ind[next(it)]+=1\nc=[i for i,x in enumerate(ind) if x==0]\nprint(c[0] if len(c)==1 else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[]ind=new int[n];for(int i=0;i<m;i++){sc.nextInt();ind[sc.nextInt()]++;}int ch=-1;for(int i=0;i<n;i++)if(ind[i]==0){if(ch!=-1){System.out.println(-1);return;}ch=i;}System.out.println(ch);}}\n`,
    cpp: `#include <stdio.h>\nint ind[105];int main(){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);ind[v]++;}int ch=-1;for(int i=0;i<n;i++)if(ind[i]==0){if(ch!=-1){puts("-1");return 0;}ch=i;}printf("%d\\n",ch);return 0;}\n`,
    c: `#include <stdio.h>\nint ind[105];int main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);ind[v]++;}int ch=-1;for(int i=0;i<n;i++)if(ind[i]==0){if(ch!=-1){puts("-1");return 0;}ch=i;}printf("%d\\n",ch);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'find-champion-ii', title: 'Find Champion II',
    description: 'Given a DAG of n teams and directed edges [u, v] meaning team u is stronger than team v, return the unique team with no stronger team, or -1 if there is no unique champion.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v.', outputFormat: 'Unique champion team or -1.', constraints: '1 <= n <= 100\n0 <= m <= n*(n-1)/2',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.dag', patternIds: ['topological-sort'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(c)==1', 'len(c)>=1'),
      java: rs.java.replace('if(ch!=-1){System.out.println(-1);return;}', ''),
      cpp: rs.cpp.replace('if(ch!=-1){puts("-1");return 0;}', ''),
      c: rs.c.replace('if(ch!=-1){puts("-1");return 0;}', ''),
    },
    pairs: cases, makeCase: ([n, es]) => ({
      input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}`,
      output: solve(n, es),
    }),
    explanations: ['Team 0 has in-degree 0.', 'Both 0 and 1 have in-degree 0 -> -1.'],
  }));
}

// 16. find-all-people-with-secret
{
  const solve = (n, meetings, fp) => {
    const known = Array(n).fill(false);
    known[0] = known[fp] = true;
    const ms = [...meetings].sort((a, b) => a[2] - b[2]);
    for (let i = 0; i < ms.length;) {
      let j = i;
      while (j < ms.length && ms[j][2] === ms[i][2]) j++;
      const g = new Map();
      const q = [], vis = new Set();
      for (let k = i; k < j; k++) {
        const [u, v] = ms[k];
        if (!g.has(u)) g.set(u, []);
        if (!g.has(v)) g.set(v, []);
        g.get(u).push(v); g.get(v).push(u);
        if (known[u] && !vis.has(u)) { vis.add(u); q.push(u); }
        if (known[v] && !vis.has(v)) { vis.add(v); q.push(v); }
      }
      for (let h = 0; h < q.length; h++) {
        const u = q[h];
        for (const v of (g.get(u) || [])) if (!vis.has(v)) { vis.add(v); known[v] = true; q.push(v); }
      }
      i = j;
    }
    const out = [];
    for (let i = 0; i < n; i++) if (known[i]) out.push(i);
    return out.join(' ');
  };
  const cases = [
    [6, [[1, 2, 5], [2, 3, 8], [1, 5, 10]], 1],
    [4, [[3, 1, 3], [1, 2, 2], [0, 3, 3]], 3],
    [5, [[3, 4, 2], [1, 2, 1], [2, 3, 1]], 1],
    [2, [], 1],
  ];
  for (let i = 0; i < 16; i++) {
    const n = 3 + rnd(8), m = 1 + rnd(10);
    const ms = Array.from({ length: m }, () => [rnd(n), rnd(n), 1 + rnd(6)]);
    cases.push([n, ms, 1 + rnd(n - 1)]);
  }
  const rs = {
    python: `import sys\nfrom collections import defaultdict,deque\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);n=next(it);m=next(it);next(it)\nms=sorted([(next(it),next(it),next(it)) for _ in range(m)],key=lambda x:x[2]);fp=next(it)\nkn=[False]*n;kn[0]=kn[fp]=True;i=0\nwhile i<m:\n    j=i;g=defaultdict(list);q=deque();vis=set()\n    while j<m and ms[j][2]==ms[i][2]:\n        u,v,_=ms[j];g[u].append(v);g[v].append(u)\n        if kn[u] and u not in vis:vis.add(u);q.append(u)\n        if kn[v] and v not in vis:vis.add(v);q.append(v)\n        j+=1\n    while q:\n        u=q.popleft()\n        for v in g[u]:\n            if v not in vis:vis.add(v);kn[v]=True;q.append(v)\n    i=j\nprint(' '.join(str(i) for i in range(n) if kn[i]))\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p;static int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[][]ms=new int[m][3];for(int i=0;i<m;i++){ms[i][0]=sc.nextInt();ms[i][1]=sc.nextInt();ms[i][2]=sc.nextInt();}int fp=sc.nextInt();Arrays.sort(ms,(a,b)->Integer.compare(a[2],b[2]));p=new int[n];for(int i=0;i<n;i++)p[i]=i;p[fp]=0;for(int i=0;i<m;){int j=i;while(j<m&&ms[j][2]==ms[i][2]){int ra=find(ms[j][0]),rb=find(ms[j][1]);if(ra!=rb)p[Math.max(ra,rb)]=Math.min(ra,rb);j++;}for(int k=i;k<j;k++){if(find(ms[k][0])!=0)p[ms[k][0]]=ms[k][0];if(find(ms[k][1])!=0)p[ms[k][1]]=ms[k][1];}i=j;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++)if(find(i)==0){if(sb.length()>0)sb.append(' ');sb.append(i);}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int u,v,t;}M;int cmp(const void*a,const void*b){return ((const M*)a)->t-((const M*)b)->t;}\nM ms[100005];int p[100005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(){int n,m,c,fp;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++)scanf("%d%d%d",&ms[i].u,&ms[i].v,&ms[i].t);scanf("%d",&fp);qsort(ms,m,sizeof(M),cmp);for(int i=0;i<n;i++)p[i]=i;p[fp]=0;for(int i=0;i<m;){int j=i;while(j<m&&ms[j].t==ms[i].t){int ra=find(ms[j].u),rb=find(ms[j].v);if(ra!=rb){if(ra<rb)p[rb]=ra;else p[ra]=rb;}j++;}for(int k=i;k<j;k++){if(find(ms[k].u)!=0)p[ms[k].u]=ms[k].u;if(find(ms[k].v)!=0)p[ms[k].v]=ms[k].v;}i=j;}int any=0;for(int i=0;i<n;i++)if(find(i)==0){if(any)putchar(32);printf("%d",i);any=1;}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int u,v,t;}M;int cmp(const void*a,const void*b){return ((const M*)a)->t-((const M*)b)->t;}\nM ms[100005];int p[100005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(void){int n,m,c,fp;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++)scanf("%d%d%d",&ms[i].u,&ms[i].v,&ms[i].t);scanf("%d",&fp);qsort(ms,m,sizeof(M),cmp);for(int i=0;i<n;i++)p[i]=i;p[fp]=0;for(int i=0;i<m;){int j=i;while(j<m&&ms[j].t==ms[i].t){int ra=find(ms[j].u),rb=find(ms[j].v);if(ra!=rb){if(ra<rb)p[rb]=ra;else p[ra]=rb;}j++;}for(int k=i;k<j;k++){if(find(ms[k].u)!=0)p[ms[k].u]=ms[k].u;if(find(ms[k].v)!=0)p[ms[k].v]=ms[k].v;}i=j;}int any=0;for(int i=0;i<n;i++)if(find(i)==0){if(any)putchar(32);printf("%d",i);any=1;}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12D.push(buildAdvSpec({
    slug: 'find-all-people-with-secret', title: 'Find All People With Secret',
    description: 'Person 0 shares a secret with firstPerson at time 0. Given meetings [x, y, time] (simultaneous meetings share instantaneously), return all people who know the secret in ascending order.',
    inputFormat: 'Line 1: n. Line 2: m 3. Next m lines: x y time. Last line: firstPerson.', outputFormat: 'Space-separated sorted person indices.', constraints: '2 <= n <= 10^5\n0 <= m <= 10^5',
    primaryTopicId: 'dsu', subtopicId: 'dsu.dynamic-components', patternIds: ['union-rank'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('kn[fp]=True', 'kn[fp]=False'),
      java: rs.java.replace('p[fp]=0;', ''),
      cpp: rs.cpp.replace('p[fp]=0;', ''),
      c: rs.c.replace('p[fp]=0;', ''),
    },
    pairs: cases, makeCase: ([n, ms, fp]) => ({
      input: `${n}\n${ms.length} 3\n${ms.map(x => x.join(' ')).join('\n')}${ms.length ? '\n' : ''}${fp}\n`,
      output: solve(n, ms, fp),
    }),
    explanations: ['0, 1, 2, 3, 5 know the secret.', '0, 1, 3 know the secret.'],
  }));
}

module.exports = { advancedLegacyRepairBatch12D };
