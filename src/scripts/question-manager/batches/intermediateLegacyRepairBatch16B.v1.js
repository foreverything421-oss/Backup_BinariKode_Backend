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

const buildIntSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds = ['sorting-decisions'],
  difficultyScore = 5, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Consider Dijkstra, monotonic stack, prefix sums, or sliding window.', 'Watch 64-bit integer overflow and boundary cases.'],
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
    originReference: `batches/intermediateLegacyRepairBatch16B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch16B.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level: 'intermediate',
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

let seed = 16022026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch16B = [];

// 1. minimum-time-to-type-word-using-special-typewriter
{
  const solve = (s) => {
    let cur = 0, ans = s.length;
    for (const c of s) {
      const t = c.charCodeAt(0) - 97;
      const d = Math.abs(t - cur);
      ans += Math.min(d, 26 - d);
      cur = t;
    }
    return String(ans);
  };
  const cases = ['abc', 'bza', 'zjpc', 'a'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => String.fromCharCode(97 + rnd(26))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();cur=0;ans=len(s)\nfor c in s:t=ord(c)-97;d=abs(t-cur);ans+=min(d,26-d);cur=t\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int cur=0,ans=s.length();for(int i=0;i<s.length();i++){int t=s.charAt(i)-'a',d=Math.abs(t-cur);ans+=Math.min(d,26-d);cur=t;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int cur=0,ans=s.size();for(char c:s){int t=c-'a',d=abs(t-cur);ans+=min(d,26-d);cur=t;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nint main(void){char s[105];if(scanf("%100s",s)!=1)return 0;int cur=0,ans=strlen(s);for(int i=0;s[i];i++){int t=s[i]-'a',d=abs(t-cur);ans+=d<26-d?d:26-d;cur=t;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'minimum-time-to-type-word-using-special-typewriter', title: 'Minimum Time to Type Word Using Special Typewriter',
    description: 'Starting at "a" on a circular 26-letter wheel, return minimum seconds to type word (1s per move or type).',
    inputFormat: 'Lowercase string word.', outputFormat: 'Single integer.', constraints: '1 <= word.length <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(d,26-d)', 'd'),
      java: rs.java.replace('Math.min(d,26-d)', 'd'),
      cpp: rs.cpp.replace('min(d,26-d)', 'd'),
      c: rs.c.replace('d<26-d?d:26-d', 'd'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"abc" takes 5 seconds.', '"bza" takes 7 seconds.'],
  }));
}

// 2. minimum-time-to-visit-a-cell-in-a-grid
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    if (g[0][1] > 1 && g[1][0] > 1) return '-1';
    const dist = Array.from({ length: m }, () => Array(n).fill(1e18));
    dist[0][0] = 0;
    const pq = [[0, 0, 0]];
    const ds = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0]);
      const [t, r, c] = pq.shift();
      if (t > dist[r][c]) continue;
      if (r === m - 1 && c === n - 1) return String(t);
      for (const [dr, dc] of ds) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
          const w = (g[nr][nc] - t) % 2 === 0 ? 1 : 0;
          const nt = Math.max(t + 1, g[nr][nc] + w);
          if (nt < dist[nr][nc]) { dist[nr][nc] = nt; pq.push([nt, nr, nc]); }
        }
      }
    }
    return '-1';
  };
  const cases = [
    [[0, 1, 3, 2], [5, 1, 2, 5], [4, 3, 8, 6]],
    [[0, 2, 4], [3, 2, 1], [1, 0, 4]],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(4), n = 2 + rnd(4);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(12)));
    g[0][0] = 0;
    cases.push(g);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nif g[0][1]>1 and g[1][0]>1:print(-1);sys.exit(0)\ndist=[[10**18]*n for _ in range(m)];dist[0][0]=0;pq=[(0,0,0)]\nwhile pq:\n    t,r,c=heapq.heappop(pq)\n    if t>dist[r][c]:continue\n    if r==m-1 and c==n-1:print(t);sys.exit(0)\n    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc=r+dr,c+dc\n        if 0<=nr<m and 0<=nc<n:\n            w=1 if (g[nr][nc]-t)%2==0 else 0\n            nt=max(t+1,g[nr][nc]+w)\n            if nt<dist[nr][nc]:dist[nr][nc]=nt;heapq.heappush(pq,(nt,nr,nc))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n],dist=new int[m][n];for(int i=0;i<m;i++){Arrays.fill(dist[i],Integer.MAX_VALUE);for(int j=0;j<n;j++)g[i][j]=sc.nextInt();}if(g[0][1]>1&&g[1][0]>1){System.out.println(-1);return;}dist[0][0]=0;PriorityQueue<int[]>pq=new PriorityQueue<>(Comparator.comparingInt(a->a[0]));pq.add(new int[]{0,0,0});int[][]ds={{1,0},{-1,0},{0,1},{0,-1}};while(!pq.isEmpty()){int[]u=pq.poll();int t=u[0],r=u[1],c=u[2];if(t>dist[r][c])continue;if(r==m-1&&c==n-1){System.out.println(t);return;}for(int[]d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n){int w=((g[nr][nc]-t)%2==0)?1:0,nt=Math.max(t+1,g[nr][nc]+w);if(nt<dist[nr][nc]){dist[nr][nc]=nt;pq.add(new int[]{nt,nr,nc});}}}}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <tuple>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n)),dist(m,vector<int>(n,2e9));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];if(g[0][1]>1&&g[1][0]>1){cout<<-1<<"\\n";return 0;}dist[0][0]=0;priority_queue<tuple<int,int,int>,vector<tuple<int,int,int>>,greater<>>pq;pq.push({0,0,0});int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(!pq.empty()){auto[t,r,c]=pq.top();pq.pop();if(t>dist[r][c])continue;if(r==m-1&&c==n-1){cout<<t<<"\\n";return 0;}for(auto&d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n){int w=((g[nr][nc]-t)%2==0)?1:0,nt=max(t+1,g[nr][nc]+w);if(nt<dist[nr][nc]){dist[nr][nc]=nt;pq.push({nt,nr,nc});}}}}return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int t,r,c;}N;\nN hp[400005];int hsz;\nvoid push(int t,int r,int c){int i=hsz++;hp[i]=(N){t,r,c};while(i>0){int p=(i-1)/2;if(hp[p].t<=hp[i].t)break;N tmp=hp[p];hp[p]=hp[i];hp[i]=tmp;i=p;}}\nN pop(void){N res=hp[0];hp[0]=hp[--hsz];int i=0;while(1){int l=2*i+1,r=2*i+2,m=i;if(l<hsz&&hp[l].t<hp[m].t)m=l;if(r<hsz&&hp[r].t<hp[m].t)m=r;if(m==i)break;N tmp=hp[m];hp[m]=hp[i];hp[i]=tmp;i=m;}return res;}\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;int sz=m*n;int*g=(int*)malloc(sz*4),*dist=(int*)malloc(sz*4);for(int i=0;i<sz;i++){scanf("%d",g+i);dist[i]=2000000000;}if(g[1]>1&&g[n]>1){puts("-1");free(g);free(dist);return 0;}dist[0]=0;push(0,0,0);int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(hsz){N u=pop();int t=u.t,r=u.r,c=u.c;if(t>dist[r*n+c])continue;if(r==m-1&&c==n-1){printf("%d\\n",t);break;}for(int k=0;k<4;k++){int nr=r+ds[k][0],nc=c+ds[k][1];if(nr>=0&&nr<m&&nc>=0&&nc<n){int v=nr*n+nc,w=((g[v]-t)%2==0)?1:0,nt=t+1>g[v]+w?t+1:g[v]+w;if(nt<dist[v]){dist[v]=nt;push(nt,nr,nc);}}}}free(g);free(dist);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'minimum-time-to-visit-a-cell-in-a-grid', title: 'Minimum Time to Visit a Cell in a Grid',
    description: 'Move to 4-adjacent cells (1s per move) only if arrival time >= grid[r][c]. Return minimum time to reach (m-1, n-1), or -1.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '2 <= m, n <= 1000\n4 <= m * n <= 10^5\ngrid[0][0] == 0',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['graph-bfs'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('w=1 if (g[nr][nc]-t)%2==0 else 0', 'w=0'),
      java: rs.java.replace('((g[nr][nc]-t)%2==0)?1:0', '0'),
      cpp: rs.cpp.replace('((g[nr][nc]-t)%2==0)?1:0', '0'),
      c: rs.c.replace('((g[v]-t)%2==0)?1:0', '0'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Reach (2,3) at time 7.', 'Stuck at (0,0) -> -1.'],
  }));
}

// 3. minimum-total-cost-to-make-arrays-unequal
{
  const solve = (a, b) => {
    const n = a.length, cnt = new Map();
    let sw = 0, ans = 0, dom = -1, domC = 0;
    for (let i = 0; i < n; i++) if (a[i] === b[i]) {
      ans += i; sw++;
      const c = (cnt.get(a[i]) || 0) + 1;
      cnt.set(a[i], c);
      if (c > domC) { domC = c; dom = a[i]; }
    }
    for (let i = 0; i < n && domC * 2 > sw; i++) {
      if (a[i] !== b[i] && a[i] !== dom && b[i] !== dom) { sw++; ans += i; }
    }
    return String(domC * 2 > sw ? -1 : ans);
  };
  const cases = [[[1, 2, 3, 4, 5], [1, 2, 3, 4, 5]], [[2, 2, 2, 1, 3], [1, 2, 2, 3, 3]], [[1, 2, 2], [1, 2, 2]]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(n)), Array.from({ length: n }, () => 1 + rnd(n))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];cnt={};sw=ans=dc=0;dom=-1\nfor i in range(n):\n    if a[i]==b[i]:\n        ans+=i;sw+=1;cnt[a[i]]=cnt.get(a[i],0)+1\n        if cnt[a[i]]>dc:dc=cnt[a[i]];dom=a[i]\nfor i in range(n):\n    if dc*2<=sw:break\n    if a[i]!=b[i] and a[i]!=dom and b[i]!=dom:sw+=1;ans+=i\nprint(-1 if dc*2>sw else ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n],cnt=new int[n+1];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();int sw=0,dc=0,dom=-1;long ans=0;for(int i=0;i<n;i++)if(a[i]==b[i]){ans+=i;sw++;if(++cnt[a[i]]>dc){dc=cnt[a[i]];dom=a[i];}}for(int i=0;i<n&&dc*2>sw;i++)if(a[i]!=b[i]&&a[i]!=dom&&b[i]!=dom){sw++;ans+=i;}System.out.println(dc*2>sw?-1:ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),b(n),cnt(n+1,0);for(int i=0;i<n;i++)cin>>a[i];cin>>n;for(int i=0;i<n;i++)cin>>b[i];int sw=0,dc=0,dom=-1;long long ans=0;for(int i=0;i<n;i++)if(a[i]==b[i]){ans+=i;sw++;if(++cnt[a[i]]>dc){dc=cnt[a[i]];dom=a[i];}}for(int i=0;i<n&&dc*2>sw;i++)if(a[i]!=b[i]&&a[i]!=dom&&b[i]!=dom){sw++;ans+=i;}cout<<(dc*2>sw?-1:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],b[100005],cnt[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",b+i);int sw=0,dc=0,dom=-1;long long ans=0;for(int i=0;i<n;i++)if(a[i]==b[i]){ans+=i;sw++;if(++cnt[a[i]]>dc){dc=cnt[a[i]];dom=a[i];}}for(int i=0;i<n&&dc*2>sw;i++)if(a[i]!=b[i]&&a[i]!=dom&&b[i]!=dom){sw++;ans+=i;}printf("%lld\\n",dc*2>sw?-1LL:ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'minimum-total-cost-to-make-arrays-unequal', title: 'Minimum Total Cost to Make Arrays Unequal',
    description: 'Swap elements in nums1 (cost i + j) so nums1[i] != nums2[i] for all i. Return minimum total cost, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n1 <= nums[i] <= n',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dc*2>sw', 'False'),
      java: rs.java.replace('dc*2>sw?', 'false?'),
      cpp: rs.cpp.replace('dc*2>sw?', '0?'),
      c: rs.c.replace('dc*2>sw?', '0?'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Cost 10 swaps all equal indices.', 'Cannot avoid 2s colliding -> -1.'],
  }));
}

// 4. minimum-value-to-get-positive-step-by-step-sum
{
  const solve = (a) => {
    let s = 0, mn = 0;
    for (const x of a) { s += x; if (s < mn) mn = s; }
    return String(1 - mn);
  };
  const cases = [[-3, 2, -3, 4, 2], [1, 2], [1, -2, -3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ns=mn=0\nfor x in d[1:1+d[0]]:s+=x;mn=min(mn,s)\nprint(1-mn)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),s=0,mn=0;for(int i=0;i<n;i++){s+=sc.nextInt();if(s<mn)mn=s;}System.out.println(1-mn);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,s=0,mn=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;s+=x;mn=min(mn,s);}cout<<1-mn<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,s=0,mn=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);s+=x;if(s<mn)mn=s;}printf("%d\\n",1-mn);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'minimum-value-to-get-positive-step-by-step-sum', title: 'Minimum Value to Get Positive Step by Step Sum',
    description: 'Find the minimum positive startValue so that startValue plus all prefix sums of nums stays >= 1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 100\n-100 <= nums[i] <= 100',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1-mn', '-mn'),
      java: rs.java.replace('1-mn', '-mn'),
      cpp: rs.cpp.replace('1-mn', '-mn'),
      c: rs.c.replace('1-mn', '-mn'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['startValue 5 keeps all step sums >= 1.', 'startValue 1 suffices.'],
  }));
}

// 5. minimum-weighted-subgraph-with-the-required-paths
{
  const dijk = (n, adj, src) => {
    const d = Array(n).fill(1e18);
    d[src] = 0;
    const pq = [[0, src]];
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0]);
      const [du, u] = pq.shift();
      if (du > d[u]) continue;
      for (const [v, w] of adj[u]) if (du + w < d[v]) { d[v] = du + w; pq.push([d[v], v]); }
    }
    return d;
  };
  const solve = (n, edges, s1, s2, dst) => {
    const g = Array.from({ length: n }, () => []), rg = Array.from({ length: n }, () => []);
    for (const [u, v, w] of edges) { g[u].push([v, w]); rg[v].push([u, w]); }
    const d1 = dijk(n, g, s1), d2 = dijk(n, g, s2), d3 = dijk(n, rg, dst);
    let ans = 1e18;
    for (let i = 0; i < n; i++) ans = Math.min(ans, d1[i] + d2[i] + d3[i]);
    return String(ans >= 1e17 ? -1 : ans);
  };
  const cases = [
    [6, [[0, 2, 2], [0, 5, 6], [1, 0, 3], [1, 4, 5], [2, 1, 1], [2, 3, 3], [2, 3, 4], [3, 4, 2], [4, 5, 1]], 0, 1, 5],
    [3, [[0, 1, 1], [2, 1, 1]], 0, 1, 2],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 4 + rnd(5), es = [];
    for (let k = 0; k < 5 + rnd(8); k++) {
      const u = rnd(n), v = rnd(n);
      if (u !== v) es.push([u, v, 1 + rnd(15)]);
    }
    cases.push([n, es, 0, 1, n - 1]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];idx=3;g=[[] for _ in range(n)];rg=[[] for _ in range(n)]\nfor _ in range(m):u,v,w=d[idx],d[idx+1],d[idx+2];idx+=3;g[u].append((v,w));rg[v].append((u,w))\ns1,s2,dst=d[idx],d[idx+1],d[idx+2]\ndef dk(adj,s):\n    dist=[10**18]*n;dist[s]=0;pq=[(0,s)]\n    while pq:\n        du,u=heapq.heappop(pq)\n        if du>dist[u]:continue\n        for v,w in adj[u]:\n            if du+w<dist[v]:dist[v]=du+w;heapq.heappush(pq,(dist[v],v))\n    return dist\nd1,d2,d3=dk(g,s1),dk(g,s2),dk(rg,dst)\nans=min(d1[i]+d2[i]+d3[i] for i in range(n))\nprint(-1 if ans>=10**17 else ans)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static long[]dk(int n,List<int[]>[]g,int s){long[]d=new long[n];Arrays.fill(d,(long)1e17);d[s]=0;PriorityQueue<long[]>pq=new PriorityQueue<>(Comparator.comparingLong(a->a[0]));pq.add(new long[]{0,s});while(!pq.isEmpty()){long[]u=pq.poll();if(u[0]>d[(int)u[1]])continue;for(int[]e:g[(int)u[1]])if(u[0]+e[1]<d[e[0]]){d[e[0]]=u[0]+e[1];pq.add(new long[]{d[e[0]],e[0]});}}return d;}\n    @SuppressWarnings("unchecked") public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();List<int[]>[]g=new List[n],rg=new List[n];for(int i=0;i<n;i++){g[i]=new ArrayList<>();rg[i]=new ArrayList<>();}for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt(),w=sc.nextInt();g[u].add(new int[]{v,w});rg[v].add(new int[]{u,w});}int s1=sc.nextInt(),s2=sc.nextInt(),dst=sc.nextInt();long[]d1=dk(n,g,s1),d2=dk(n,g,s2),d3=dk(n,rg,dst);long ans=(long)1e17;for(int i=0;i<n;i++)ans=Math.min(ans,d1[i]+d2[i]+d3[i]);System.out.println(ans>=(long)1e17?-1:ans);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nvector<long long>dk(int n,vector<vector<pair<int,int>>>&g,int s){vector<long long>d(n,1e17);d[s]=0;priority_queue<pair<long long,int>,vector<pair<long long,int>>,greater<>>pq;pq.push({0,s});while(!pq.empty()){auto[du,u]=pq.top();pq.pop();if(du>d[u])continue;for(auto&e:g[u])if(du+e.second<d[e.first]){d[e.first]=du+e.second;pq.push({d[e.first],e.first});}}return d;}\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<vector<pair<int,int>>>g(n),rg(n);for(int i=0;i<m;i++){int u,v,w;cin>>u>>v>>w;g[u].push_back({v,w});rg[v].push_back({u,w});}int s1,s2,dst;cin>>s1>>s2>>dst;auto d1=dk(n,g,s1),d2=dk(n,g,s2),d3=dk(n,rg,dst);long long ans=1e17;for(int i=0;i<n;i++)ans=min(ans,d1[i]+d2[i]+d3[i]);cout<<(ans>=100000000000000000LL?-1:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v,w,nx;}E;\ntypedef struct{long long d;int u;}N;\nint hd[100005],rhd[100005],ec,rec;E es[100005],res[100005];long long d1[100005],d2[100005],d3[100005];N hp[300005];int hsz;\nvoid push(long long d,int u){int i=hsz++;hp[i]=(N){d,u};while(i>0){int p=(i-1)/2;if(hp[p].d<=hp[i].d)break;N t=hp[p];hp[p]=hp[i];hp[i]=t;i=p;}}\nN pop(void){N r=hp[0];hp[0]=hp[--hsz];int i=0;while(1){int l=2*i+1,ri=2*i+2,m=i;if(l<hsz&&hp[l].d<hp[m].d)m=l;if(ri<hsz&&hp[ri].d<hp[m].d)m=ri;if(m==i)break;N t=hp[m];hp[m]=hp[i];hp[i]=t;i=m;}return r;}\nvoid dk(int n,int*h,E*el,int s,long long*d){for(int i=0;i<n;i++)d[i]=100000000000000000LL;d[s]=0;hsz=0;push(0,s);while(hsz){N x=pop();if(x.d>d[x.u])continue;for(int e=h[x.u];e!=-1;e=el[e].nx){int v=el[e].v;if(x.d+el[e].w<d[v]){d[v]=x.d+el[e].w;push(d[v],v);}}}}\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++)hd[i]=rhd[i]=-1;for(int i=0;i<m;i++){int u,v,w;scanf("%d%d%d",&u,&v,&w);es[ec]=(E){v,w,hd[u]};hd[u]=ec++;res[rec]=(E){u,w,rhd[v]};rhd[v]=rec++;}int s1,s2,dst;scanf("%d%d%d",&s1,&s2,&dst);dk(n,hd,es,s1,d1);dk(n,hd,es,s2,d2);dk(n,rhd,res,dst,d3);long long ans=100000000000000000LL;for(int i=0;i<n;i++)if(d1[i]+d2[i]+d3[i]<ans)ans=d1[i]+d2[i]+d3[i];printf("%lld\\n",ans>=100000000000000000LL?-1LL:ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'minimum-weighted-subgraph-with-the-required-paths', title: 'Minimum Weighted Subgraph With the Required Paths',
    description: 'Find the minimum weight of a subgraph of a directed weighted graph containing paths from src1 to dest and src2 to dest.',
    inputFormat: 'Line 1: n. Line 2: m 3. Next m lines: u v w. Last 3 lines: src1, src2, dest.', outputFormat: 'Single integer, or -1.', constraints: '3 <= n <= 10^5\n0 <= m <= 10^5',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', patternIds: ['graph-bfs'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(d1[i]+d2[i]+d3[i] for i in range(n))', 'd1[dst]+d2[dst]'),
      java: rs.java.replace('ans=Math.min(ans,d1[i]+d2[i]+d3[i]);', 'ans=d1[dst]+d2[dst];'),
      cpp: rs.cpp.replace('ans=min(ans,d1[i]+d2[i]+d3[i]);', 'ans=d1[dst]+d2[dst];'),
      c: rs.c.replace('if(d1[i]+d2[i]+d3[i]<ans)ans=d1[i]+d2[i]+d3[i];', 'ans=d1[dst]+d2[dst];'),
    },
    pairs: cases, makeCase: ([n, es, s1, s2, dst]) => ({ input: `${n}\n${es.length} 3\n${es.map(e => e.join(' ')).join('\n')}\n${s1}\n${s2}\n${dst}\n`, output: solve(n, es, s1, s2, dst) }),
    explanations: ['Merge at node 3 or 4 for total weight 9.', 'Unreachable -> -1.'],
  }));
}

// 6. monotone-increasing-digits
{
  const solve = (n) => {
    const s = String(n).split('');
    let mark = s.length;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i - 1] > s[i]) { s[i - 1] = String(Number(s[i - 1]) - 1); mark = i; }
    }
    for (let i = mark; i < s.length; i++) s[i] = '9';
    return String(Number(s.join('')));
  };
  const cases = [10, 1234, 332, 100, 0, 999999998];
  for (let i = 0; i < 14; i++) cases.push(10 + rnd(999999));
  const rs = {
    python: `import sys\ns=list(sys.stdin.read().strip());m=len(s)\nfor i in range(len(s)-1,0,-1):\n    if s[i-1]>s[i]:s[i-1]=str(int(s[i-1])-1);m=i\nfor i in range(m,len(s)):s[i]='9'\nprint(int(''.join(s)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]s=sc.next().toCharArray();int m=s.length;for(int i=s.length-1;i>0;i--)if(s[i-1]>s[i]){s[i-1]--;m=i;}for(int i=m;i<s.length;i++)s[i]='9';System.out.println(Integer.parseInt(new String(s)));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int m=s.size();for(int i=(int)s.size()-1;i>0;i--)if(s[i-1]>s[i]){s[i-1]--;m=i;}for(size_t i=m;i<s.size();i++)s[i]='9';cout<<stoi(s)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void){char s[16];if(scanf("%15s",s)!=1)return 0;int n=strlen(s),m=n;for(int i=n-1;i>0;i--)if(s[i-1]>s[i]){s[i-1]--;m=i;}for(int i=m;i<n;i++)s[i]='9';printf("%d\\n",atoi(s));return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'monotone-increasing-digits', title: 'Monotone Increasing Digits',
    description: 'Return the largest integer <= n whose digits are non-decreasing.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '0 <= n <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("s[i]='9'", "s[i]='8'"),
      java: rs.java.replace("s[i]='9'", "s[i]='8'"),
      cpp: rs.cpp.replace("s[i]='9'", "s[i]='8'"),
      c: rs.c.replace("s[i]='9'", "s[i]='8'"),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Largest <= 10 is 9.', '1234 is already monotone.'],
  }));
}

// 7. most-profit-assigning-work
{
  const solve = (diff, prof, wrk) => {
    const jobs = diff.map((d, i) => [d, prof[i]]).sort((a, b) => a[0] - b[0]);
    const ws = [...wrk].sort((a, b) => a - b);
    let j = 0, best = 0, ans = 0;
    for (const w of ws) {
      while (j < jobs.length && jobs[j][0] <= w) { best = Math.max(best, jobs[j][1]); j++; }
      ans += best;
    }
    return String(ans);
  };
  const cases = [[[2, 4, 6, 8, 10], [10, 20, 30, 40, 50], [4, 5, 6, 7]], [[85, 47, 57], [24, 66, 99], [40, 25, 25]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(8), m = 2 + rnd(8);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), Array.from({ length: n }, () => 1 + rnd(50)), Array.from({ length: m }, () => 1 + rnd(35))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];df=d[1:1+n];pf=d[2+n:2+2*n];m=d[2+2*n];ws=sorted(d[3+2*n:3+2*n+m])\njobs=sorted(zip(df,pf));j=best=ans=0\nfor w in ws:\n    while j<n and jobs[j][0]<=w:best=max(best,jobs[j][1]);j+=1\n    ans+=best\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[][]jobs=new int[n][2];for(int i=0;i<n;i++)jobs[i][0]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)jobs[i][1]=sc.nextInt();int m=sc.nextInt();int[]ws=new int[m];for(int i=0;i<m;i++)ws[i]=sc.nextInt();Arrays.sort(jobs,Comparator.comparingInt(a->a[0]));Arrays.sort(ws);int j=0,best=0;long ans=0;for(int w:ws){while(j<n&&jobs[j][0]<=w)best=Math.max(best,jobs[j++][1]);ans+=best;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<pair<int,int>>jobs(n);for(int i=0;i<n;i++)cin>>jobs[i].first;cin>>n;for(int i=0;i<n;i++)cin>>jobs[i].second;cin>>m;vector<int>ws(m);for(int i=0;i<m;i++)cin>>ws[i];sort(jobs.begin(),jobs.end());sort(ws.begin(),ws.end());int j=0,best=0;long long ans=0;for(int w:ws){while(j<n&&jobs[j].first<=w)best=max(best,jobs[j++].second);ans+=best;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int d,p;}J;\nJ jobs[10005];int ws[10005];\nint cmpj(const void*a,const void*b){return ((J*)a)->d-((J*)b)->d;}\nint cmpi(const void*a,const void*b){return *(int*)a-*(int*)b;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",&jobs[i].d);scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&jobs[i].p);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",ws+i);qsort(jobs,n,sizeof(J),cmpj);qsort(ws,m,sizeof(int),cmpi);int j=0,best=0;long long ans=0;for(int i=0;i<m;i++){while(j<n&&jobs[j].d<=ws[i]){if(jobs[j].p>best)best=jobs[j].p;j++;}ans+=best;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'most-profit-assigning-work', title: 'Most Profit Assigning Work',
    description: 'Assign each worker at most one job with difficulty <= worker ability to maximize total profit.',
    inputFormat: 'Line 1: n. Line 2: difficulty. Line 3: n. Line 4: profit. Line 5: m. Line 6: worker.', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 10^4\n1 <= val <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('jobs[j][0]<=w', 'jobs[j][0]<w'),
      java: rs.java.replace('jobs[j][0]<=w', 'jobs[j][0]<w'),
      cpp: rs.cpp.replace('jobs[j].first<=w', 'jobs[j].first<w'),
      c: rs.c.replace('jobs[j].d<=ws[i]', 'jobs[j].d<ws[i]'),
    },
    pairs: cases, makeCase: ([d, p, w]) => ({ input: `${d.length}\n${d.join(' ')}\n${p.length}\n${p.join(' ')}\n${w.length}\n${w.join(' ')}\n`, output: solve(d, p, w) }),
    explanations: ['20 + 20 + 30 + 30 = 100.', 'No worker can do any job -> 0.'],
  }));
}

// 8. movement-of-robots
{
  const MOD = 1000000007n;
  const solve = (nums, s, d) => {
    const pos = nums.map((x, i) => BigInt(x) + (s[i] === 'R' ? BigInt(d) : -BigInt(d)));
    pos.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    let ans = 0n, pref = 0n;
    for (let i = 0; i < pos.length; i++) {
      ans = (ans + pos[i] * BigInt(i) - pref) % MOD;
      pref += pos[i];
    }
    return String(((ans % MOD) + MOD) % MOD);
  };
  const cases = [[[-2, 0, 2], 'RLL', 3], [[1, 0], 'RL', 2]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10);
    const st = new Set();
    while (st.size < n) st.add(rnd(41) - 20);
    cases.push([[...st], Array.from({ length: n }, () => (rnd(2) ? 'L' : 'R')).join(''), rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\nn=int(d[0]);a=[int(x) for x in d[1:1+n]];s=d[1+n];k=int(d[2+n])\npos=sorted(a[i]+(k if s[i]=='R' else -k) for i in range(n))\nans=pref=0;M=10**9+7\nfor i,x in enumerate(pos):ans=(ans+x*i-pref)%M;pref+=x\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();String s=sc.next();long d=sc.nextLong();for(int i=0;i<n;i++)a[i]+=(s.charAt(i)=='R'?d:-d);Arrays.sort(a);long ans=0,pref=0,M=1000000007L;for(int i=0;i<n;i++){long term=((a[i]%M+M)%M*i%M-(pref%M+M)%M+M)%M;ans=(ans+term)%M;pref+=a[i];}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];string s;long long d;cin>>s>>d;for(int i=0;i<n;i++)a[i]+=(s[i]=='R'?d:-d);sort(a.begin(),a.end());long long ans=0,pref=0,M=1000000007LL;for(int i=0;i<n;i++){long long ai=(a[i]%M+M)%M,pm=(pref%M+M)%M;ans=(ans+(ai*i%M-pm+M)%M)%M;pref=(pref+a[i])%M;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005];char s[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n;long long d;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%100000s%lld",s,&d);for(int i=0;i<n;i++)a[i]+=(s[i]=='R'?d:-d);qsort(a,n,sizeof(long long),cmp);long long ans=0,pref=0,M=1000000007LL;for(int i=0;i<n;i++){long long ai=(a[i]%M+M)%M,pm=(pref%M+M)%M;ans=(ans+(ai*i%M-pm+M)%M)%M;pref=(pref+a[i])%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'movement-of-robots', title: 'Movement of Robots',
    description: 'Robots move L/R at 1 unit/sec and bounce on collision. Return sum of pairwise distances after d seconds modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: s. Line 4: d.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 10^5\n0 <= d <= 10^9',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['sorting-decisions'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("s[i]=='R'", "s[i]=='L'"),
      java: rs.java.replace("s.charAt(i)=='R'", "s.charAt(i)=='L'"),
      cpp: rs.cpp.replace("s[i]=='R'", "s[i]=='L'"),
      c: rs.c.replace("s[i]=='R'", "s[i]=='L'"),
    },
    pairs: cases, makeCase: ([a, s, d]) => ({ input: `${a.length}\n${a.join(' ')}\n${s}\n${d}\n`, output: solve(a, s, d) }),
    explanations: ['Sum of distances after 3 seconds is 8.', 'Sum of distances after 2 seconds is 5.'],
  }));
}

// 9. moving-stones-until-consecutive-ii
{
  const solve = (stones) => {
    const a = [...stones].sort((x, y) => x - y), n = a.length;
    const mx = Math.max(a[n - 1] - a[1] - n + 2, a[n - 2] - a[0] - n + 2);
    let mn = n, i = 0;
    for (let j = 0; j < n; j++) {
      while (a[j] - a[i] >= n) i++;
      if (j - i + 1 === n - 1 && a[j] - a[i] === n - 2) mn = Math.min(mn, 2);
      else mn = Math.min(mn, n - (j - i + 1));
    }
    return `${mn} ${mx}`;
  };
  const cases = [[7, 4, 9], [6, 5, 4, 3, 10], [1, 2, 3]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(8), st = new Set();
    while (st.size < n) st.add(1 + rnd(30));
    cases.push([...st]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n])\nmx=max(a[-1]-a[1]-n+2,a[-2]-a[0]-n+2)\nmn=n;i=0\nfor j in range(n):\n    while a[j]-a[i]>=n:i+=1\n    if j-i+1==n-1 and a[j]-a[i]==n-2:mn=min(mn,2)\n    else:mn=min(mn,n-(j-i+1))\nprint(mn,mx)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int mx=Math.max(a[n-1]-a[1]-n+2,a[n-2]-a[0]-n+2),mn=n,i=0;for(int j=0;j<n;j++){while(a[j]-a[i]>=n)i++;if(j-i+1==n-1&&a[j]-a[i]==n-2)mn=Math.min(mn,2);else mn=Math.min(mn,n-(j-i+1));}System.out.println(mn+" "+mx);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int mx=max(a[n-1]-a[1]-n+2,a[n-2]-a[0]-n+2),mn=n,i=0;for(int j=0;j<n;j++){while(a[j]-a[i]>=n)i++;if(j-i+1==n-1&&a[j]-a[i]==n-2)mn=min(mn,2);else mn=min(mn,n-(j-i+1));}cout<<mn<<' '<<mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[10005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int m1=a[n-1]-a[1]-n+2,m2=a[n-2]-a[0]-n+2,mx=m1>m2?m1:m2,mn=n,i=0;for(int j=0;j<n;j++){while(a[j]-a[i]>=n)i++;int c=(j-i+1==n-1&&a[j]-a[i]==n-2)?2:n-(j-i+1);if(c<mn)mn=c;}printf("%d %d\\n",mn,mx);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'moving-stones-until-consecutive-ii', title: 'Moving Stones Until Consecutive II',
    description: 'Repeatedly move an endpoint stone to an unoccupied non-endpoint position until all stones are consecutive. Return min and max moves.',
    inputFormat: 'Line 1: n. Line 2: stones.', outputFormat: 'Two integers: min max.', constraints: '3 <= stones.length <= 10^4\n1 <= stones[i] <= 10^9',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', patternIds: ['sorting-decisions'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mn=min(mn,2)', 'mn=min(mn,1)'),
      java: rs.java.replace('mn=Math.min(mn,2)', 'mn=Math.min(mn,1)'),
      cpp: rs.cpp.replace('mn=min(mn,2)', 'mn=min(mn,1)'),
      c: rs.c.replace('?2:', '?1:'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Min 1 move, max 2 moves.', 'Min 2 moves, max 3 moves.'],
  }));
}

// 10. next-greater-element-i
{
  const solve = (a1, a2) => {
    const nxt = new Map(), st = [];
    for (const x of a2) {
      while (st.length && st[st.length - 1] < x) nxt.set(st.pop(), x);
      st.push(x);
    }
    return a1.map(x => (nxt.has(x) ? nxt.get(x) : -1)).join(' ');
  };
  const cases = [[[4, 1, 2], [1, 3, 4, 2]], [[2, 4], [1, 2, 3, 4]]];
  for (let i = 0; i < 18; i++) {
    const n2 = 2 + rnd(10);
    const a2 = Array.from({ length: n2 }, (_, k) => k + 1);
    for (let j = n2 - 1; j > 0; j--) { const k = rnd(j + 1); [a2[j], a2[k]] = [a2[k], a2[j]]; }
    cases.push([a2.slice(0, 1 + rnd(n2)), a2]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn1=d[0];a1=d[1:1+n1];n2=d[1+n1];a2=d[2+n1:2+n1+n2];st=[];nx={}\nfor x in a2:\n    while st and st[-1]<x:nx[st.pop()]=x\n    st.append(x)\nprint(' '.join(str(nx.get(x,-1)) for x in a1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n1=sc.nextInt();int[]a1=new int[n1];for(int i=0;i<n1;i++)a1[i]=sc.nextInt();int n2=sc.nextInt();Map<Integer,Integer>nx=new HashMap<>();ArrayDeque<Integer>st=new ArrayDeque<>();for(int i=0;i<n2;i++){int x=sc.nextInt();while(!st.isEmpty()&&st.peek()<x)nx.put(st.pop(),x);st.push(x);}StringBuilder sb=new StringBuilder();for(int i=0;i<n1;i++){if(i>0)sb.append(' ');sb.append(nx.getOrDefault(a1[i],-1));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n1,n2;if(!(cin>>n1))return 0;vector<int>a1(n1),st;for(int i=0;i<n1;i++)cin>>a1[i];cin>>n2;unordered_map<int,int>nx;for(int i=0;i<n2;i++){int x;cin>>x;while(!st.empty()&&st.back()<x){nx[st.back()]=x;st.pop_back();}st.push_back(x);}for(int i=0;i<n1;i++){if(i)cout<<' ';cout<<(nx.count(a1[i])?nx[a1[i]]:-1);}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a1[1005],st[1005],nx[10005];\nint main(void){int n1,n2;if(scanf("%d",&n1)!=1)return 0;for(int i=0;i<n1;i++)scanf("%d",a1+i);for(int i=0;i<=10000;i++)nx[i]=-1;scanf("%d",&n2);int top=0;for(int i=0;i<n2;i++){int x;scanf("%d",&x);while(top&&st[top-1]<x)nx[st[--top]]=x;st[top++]=x;}for(int i=0;i<n1;i++){if(i)putchar(32);printf("%d",nx[a1[i]]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'next-greater-element-i', title: 'Next Greater Element I',
    description: 'For each element of nums1, find the next greater element to its right in nums2, or -1.',
    inputFormat: 'Line 1: n1. Line 2: nums1. Line 3: n2. Line 4: nums2.', outputFormat: 'n1 space-separated integers.', constraints: '1 <= n1 <= n2 <= 1000',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('st[-1]<x', 'st[-1]>x'),
      java: rs.java.replace('st.peek()<x', 'st.peek()>x'),
      cpp: rs.cpp.replace('st.back()<x', 'st.back()>x'),
      c: rs.c.replace('st[top-1]<x', 'st[top-1]>x'),
    },
    pairs: cases, makeCase: ([a1, a2]) => ({ input: `${a1.length}\n${a1.join(' ')}\n${a2.length}\n${a2.join(' ')}\n`, output: solve(a1, a2) }),
    explanations: ['4->-1, 1->3, 2->-1.', '2->3, 4->-1.'],
  }));
}

// 11. next-greater-element-ii
{
  const solve = (a) => {
    const n = a.length, ans = Array(n).fill(-1), st = [];
    for (let i = 0; i < 2 * n; i++) {
      while (st.length && a[st[st.length - 1]] < a[i % n]) ans[st.pop()] = a[i % n];
      if (i < n) st.push(i);
    }
    return ans.join(' ');
  };
  const cases = [[1, 2, 1], [1, 2, 3, 4, 3], [5, 5, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(20) - 5));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];ans=[-1]*n;st=[]\nfor i in range(2*n):\n    while st and a[st[-1]]<a[i%n]:ans[st.pop()]=a[i%n]\n    if i<n:st.append(i)\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],ans=new int[n],st=new int[n];Arrays.fill(ans,-1);for(int i=0;i<n;i++)a[i]=sc.nextInt();int top=0;for(int i=0;i<2*n;i++){while(top>0&&a[st[top-1]]<a[i%n])ans[st[--top]]=a[i%n];if(i<n)st[top++]=i;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),ans(n,-1),st;for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<2*n;i++){while(!st.empty()&&a[st.back()]<a[i%n]){ans[st.back()]=a[i%n];st.pop_back();}if(i<n)st.push_back(i);}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005],ans[10005],st[10005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);ans[i]=-1;}int top=0;for(int i=0;i<2*n;i++){while(top&&a[st[top-1]]<a[i%n])ans[st[--top]]=a[i%n];if(i<n)st[top++]=i;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'next-greater-element-ii', title: 'Next Greater Element II',
    description: 'For each element in circular array nums, find the next greater number.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(2*n)', 'range(n)'),
      java: rs.java.replace('i<2*n', 'i<n'),
      cpp: rs.cpp.replace('i<2*n', 'i<n'),
      c: rs.c.replace('i<2*n', 'i<n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Circular next greater of [1,2,1] is [2,-1,2].', 'Circular next greater of [1,2,3,4,3] is [2,3,4,-1,4].'],
  }));
}

// 12. next-greater-element-iii
{
  const solve = (n) => {
    const s = String(n).split('');
    let i = s.length - 2;
    while (i >= 0 && s[i] >= s[i + 1]) i--;
    if (i < 0) return '-1';
    let j = s.length - 1;
    while (s[j] <= s[i]) j--;
    [s[i], s[j]] = [s[j], s[i]];
    const res = Number(s.slice(0, i + 1).concat(s.slice(i + 1).reverse()).join(''));
    return res <= 2147483647 ? String(res) : '-1';
  };
  const cases = [12, 21, 12443322, 2147483486, 1999999999];
  for (let i = 0; i < 15; i++) cases.push(10 + rnd(999999));
  const rs = {
    python: `import sys\ns=list(sys.stdin.read().strip());n=len(s);i=n-2\nwhile i>=0 and s[i]>=s[i+1]:i-=1\nif i<0:print(-1);sys.exit(0)\nj=n-1\nwhile s[j]<=s[i]:j-=1\ns[i],s[j]=s[j],s[i];s[i+1:]=reversed(s[i+1:])\nv=int(''.join(s))\nprint(v if v<=2147483647 else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]s=sc.next().toCharArray();int n=s.length,i=n-2;while(i>=0&&s[i]>=s[i+1])i--;if(i<0){System.out.println(-1);return;}int j=n-1;while(s[j]<=s[i])j--;char t=s[i];s[i]=s[j];s[j]=t;for(int l=i+1,r=n-1;l<r;l++,r--){t=s[l];s[l]=s[r];s[r]=t;}long v=Long.parseLong(new String(s));System.out.println(v<=Integer.MAX_VALUE?v:-1);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;if(!next_permutation(s.begin(),s.end())){cout<<-1<<"\\n";return 0;}long long v=stoll(s);cout<<(v<=2147483647LL?v:-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void){char s[16];if(scanf("%15s",s)!=1)return 0;int n=strlen(s),i=n-2;while(i>=0&&s[i]>=s[i+1])i--;if(i<0){puts("-1");return 0;}int j=n-1;while(s[j]<=s[i])j--;char t=s[i];s[i]=s[j];s[j]=t;for(int l=i+1,r=n-1;l<r;l++,r--){t=s[l];s[l]=s[r];s[r]=t;}long long v=atoll(s);printf("%lld\\n",v<=2147483647LL?v:-1LL);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'next-greater-element-iii', title: 'Next Greater Element III',
    description: 'Return the smallest 32-bit signed integer with the exact same digits strictly greater than n, or -1.',
    inputFormat: 'Single positive integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 2^31 - 1',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v if v<=2147483647 else -1', 'v'),
      java: rs.java.replace('v<=Integer.MAX_VALUE?v:-1', 'v'),
      cpp: rs.cpp.replace('v<=2147483647LL?v:-1', 'v'),
      c: rs.c.replace('v<=2147483647LL?v:-1LL', 'v'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Next permutation of 12 is 21.', '21 has no larger permutation -> -1.'],
  }));
}

// 13. next-greater-element-iv
{
  const solve = (a) => {
    const n = a.length, ans = Array(n).fill(-1);
    let s1 = [], s2 = [];
    for (let i = 0; i < n; i++) {
      while (s2.length && a[s2[s2.length - 1]] < a[i]) ans[s2.pop()] = a[i];
      const tmp = [];
      while (s1.length && a[s1[s1.length - 1]] < a[i]) tmp.push(s1.pop());
      while (tmp.length) s2.push(tmp.pop());
      s1.push(i);
    }
    return ans.join(' ');
  };
  const cases = [[2, 4, 0, 9, 6], [3, 3], [1, 2, 3, 4]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];ans=[-1]*n;s1=[];s2=[]\nfor i,x in enumerate(a):\n    while s2 and a[s2[-1]]<x:ans[s2.pop()]=x\n    tmp=[]\n    while s1 and a[s1[-1]]<x:tmp.append(s1.pop())\n    s2.extend(reversed(tmp));s1.append(i)\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],ans=new int[n],s1=new int[n],s2=new int[n],tmp=new int[n];Arrays.fill(ans,-1);for(int i=0;i<n;i++)a[i]=sc.nextInt();int t1=0,t2=0;for(int i=0;i<n;i++){while(t2>0&&a[s2[t2-1]]<a[i])ans[s2[--t2]]=a[i];int k=0;while(t1>0&&a[s1[t1-1]]<a[i])tmp[k++]=s1[--t1];while(k>0)s2[t2++]=tmp[--k];s1[t1++]=i;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),ans(n,-1),s1,s2,tmp;for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<n;i++){while(!s2.empty()&&a[s2.back()]<a[i]){ans[s2.back()]=a[i];s2.pop_back();}tmp.clear();while(!s1.empty()&&a[s1.back()]<a[i]){tmp.push_back(s1.back());s1.pop_back();}while(!tmp.empty()){s2.push_back(tmp.back());tmp.pop_back();}s1.push_back(i);}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],ans[100005],s1[100005],s2[100005],tmp[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);ans[i]=-1;}int t1=0,t2=0;for(int i=0;i<n;i++){while(t2&&a[s2[t2-1]]<a[i])ans[s2[--t2]]=a[i];int k=0;while(t1&&a[s1[t1-1]]<a[i])tmp[k++]=s1[--t1];while(k)s2[t2++]=tmp[--k];s1[t1++]=i;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'next-greater-element-iv', title: 'Next Greater Element IV',
    description: 'For each index i, find the second integer strictly greater than nums[i] to its right, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s2.extend(reversed(tmp))', 's2.extend(tmp)'),
      java: rs.java.replace('while(k>0)s2[t2++]=tmp[--k];', 'for(int p=0;p<k;p++)s2[t2++]=tmp[p];'),
      cpp: rs.cpp.replace('while(!tmp.empty()){s2.push_back(tmp.back());tmp.pop_back();}', 'for(int x:tmp)s2.push_back(x);'),
      c: rs.c.replace('while(k)s2[t2++]=tmp[--k];', 'for(int p=0;p<k;p++)s2[t2++]=tmp[p];'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Second greater elements for [2,4,0,9,6] are [9,6,6,-1,-1].', 'No second greater -> -1 -1.'],
  }));
}

// 14. number-of-atoms
{
  const solve = (f) => {
    let i = 0;
    const parse = () => {
      const mp = new Map();
      while (i < f.length && f[i] !== ')') {
        if (f[i] === '(') {
          i++;
          const sub = parse();
          i++;
          let num = 0;
          while (i < f.length && f[i] >= '0' && f[i] <= '9') num = num * 10 + Number(f[i++]);
          const mult = num || 1;
          for (const [k, v] of sub.entries()) mp.set(k, (mp.get(k) || 0) + v * mult);
        } else {
          let name = f[i++];
          while (i < f.length && f[i] >= 'a' && f[i] <= 'z') name += f[i++];
          let num = 0;
          while (i < f.length && f[i] >= '0' && f[i] <= '9') num = num * 10 + Number(f[i++]);
          mp.set(name, (mp.get(name) || 0) + (num || 1));
        }
      }
      return mp;
    };
    const res = parse();
    return [...res.keys()].sort().map(k => k + (res.get(k) > 1 ? res.get(k) : '')).join('');
  };
  const cases = ['H2O', 'Mg(OH)2', 'K4(ON(SO3)2)2', 'Be32'];
  const els = ['H', 'He', 'C', 'N', 'O', 'Mg', 'Fe'];
  for (let i = 0; i < 16; i++) {
    const a = els[rnd(els.length)], b = els[rnd(els.length)], c = els[rnd(els.length)];
    cases.push(`${a}(${b}${1 + rnd(3)}(${c}${1 + rnd(3)})${1 + rnd(2)})${1 + rnd(3)}`);
  }
  const rs = {
    python: `import sys\nf=sys.stdin.read().strip();i=0;n=len(f)\ndef parse():\n    global i\n    mp={}\n    while i<n and f[i]!=')':\n        if f[i]=='(':\n            i+=1;sub=parse();i+=1;num=0\n            while i<n and f[i].isdigit():num=num*10+int(f[i]);i+=1\n            m=num or 1\n            for k,v in sub.items():mp[k]=mp.get(k,0)+v*m\n        else:\n            st=i;i+=1\n            while i<n and f[i].islower():i+=1\n            nm=f[st:i];num=0\n            while i<n and f[i].isdigit():num=num*10+int(f[i]);i+=1\n            mp[nm]=mp.get(nm,0)+(num or 1)\n    return mp\nres=parse()\nprint(''.join(k+(str(res[k]) if res[k]>1 else '') for k in sorted(res)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static String f;static int i=0;\n    static TreeMap<String,Integer>parse(){TreeMap<String,Integer>mp=new TreeMap<>();while(i<f.length()&&f.charAt(i)!=')'){if(f.charAt(i)=='('){i++;TreeMap<String,Integer>sub=parse();i++;int num=0;while(i<f.length()&&Character.isDigit(f.charAt(i)))num=num*10+(f.charAt(i++)-'0');int m=num>0?num:1;for(var e:sub.entrySet())mp.put(e.getKey(),mp.getOrDefault(e.getKey(),0)+e.getValue()*m);}else{int st=i++;while(i<f.length()&&Character.isLowerCase(f.charAt(i)))i++;String nm=f.substring(st,i);int num=0;while(i<f.length()&&Character.isDigit(f.charAt(i)))num=num*10+(f.charAt(i++)-'0');mp.put(nm,mp.getOrDefault(nm,0)+(num>0?num:1));}}return mp;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);f=sc.next();StringBuilder sb=new StringBuilder();for(var e:parse().entrySet()){sb.append(e.getKey());if(e.getValue()>1)sb.append(e.getValue());}System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <map>\n#include <cctype>\nusing namespace std;\nstring f;size_t i=0;\nmap<string,int>parse(){map<string,int>mp;while(i<f.size()&&f[i]!=')'){if(f[i]=='('){i++;auto sub=parse();i++;int num=0;while(i<f.size()&&isdigit(f[i]))num=num*10+(f[i++]-'0');int m=num?num:1;for(auto&p:sub)mp[p.first]+=p.second*m;}else{string nm(1,f[i++]);while(i<f.size()&&islower(f[i]))nm+=f[i++];int num=0;while(i<f.size()&&isdigit(f[i]))num=num*10+(f[i++]-'0');mp[nm]+=(num?num:1);}}return mp;}\nint main(){if(!(cin>>f))return 0;for(auto&p:parse()){cout<<p.first;if(p.second>1)cout<<p.second;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n#include <ctype.h>\nchar f[1005];typedef struct{char nm[8];int cnt;}A;\nA st[1005];int stn=0,mk[1005],mkn=0;\nint cmp(const void*a,const void*b){return strcmp(((A*)a)->nm,((A*)b)->nm);}\nint main(void){if(scanf("%1000s",f)!=1)return 0;for(int i=0;f[i];){if(f[i]=='('){mk[mkn++]=stn;i++;}else if(f[i]==')'){i++;int num=0;while(isdigit((unsigned char)f[i]))num=num*10+(f[i++]-'0');int m=num?num:1,b=mk[--mkn];for(int k=b;k<stn;k++)st[k].cnt*=m;}else{char nm[8]={0};int nl=0;nm[nl++]=f[i++];while(islower((unsigned char)f[i]))nm[nl++]=f[i++];int num=0;while(isdigit((unsigned char)f[i]))num=num*10+(f[i++]-'0');strcpy(st[stn].nm,nm);st[stn++].cnt=num?num:1;}}qsort(st,stn,sizeof(A),cmp);for(int i=0;i<stn;){int tot=0,j=i;while(j<stn&&strcmp(st[j].nm,st[i].nm)==0)tot+=st[j++].cnt;printf("%s",st[i].nm);if(tot>1)printf("%d",tot);i=j;}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-atoms', title: 'Number of Atoms',
    description: 'Parse a chemical formula and output sorted element names with counts > 1.',
    inputFormat: 'Formula string.', outputFormat: 'Canonical sorted formula.', constraints: '1 <= formula.length <= 1000',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v*m', 'v'),
      java: rs.java.replace('e.getValue()*m', 'e.getValue()'),
      cpp: rs.cpp.replace('p.second*m', 'p.second'),
      c: rs.c.replace('st[k].cnt*=m;', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"H2O" -> "H2O".', '"Mg(OH)2" -> "H2MgO2".'],
  }));
}

// 15. number-of-divisible-substrings
{
  const mapVal = (c) => Math.floor((c.charCodeAt(0) - 97 + 1) / 3) + 1;
  const solve = (s) => {
    const n = s.length, p = [0];
    for (const c of s) p.push(p[p.length - 1] + mapVal(c));
    let ans = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j <= n; j++) if ((p[j] - p[i]) % (j - i) === 0) ans++;
    return String(ans);
  };
  const cases = ['asdf', 'bdh', 'abcd'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => String.fromCharCode(97 + rnd(26))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);p=[0]*(n+1)\nfor i,c in enumerate(s):p[i+1]=p[i]+(ord(c)-96)//3+1\nprint(sum(1 for i in range(n) for j in range(i+1,n+1) if (p[j]-p[i])%(j-i)==0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length(),ans=0;int[]p=new int[n+1];for(int i=0;i<n;i++)p[i+1]=p[i]+(s.charAt(i)-'a'+1)/3+1;for(int i=0;i<n;i++)for(int j=i+1;j<=n;j++)if((p[j]-p[i])%(j-i)==0)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int n=s.size(),ans=0;vector<int>p(n+1,0);for(int i=0;i<n;i++)p[i+1]=p[i]+(s[i]-'a'+1)/3+1;for(int i=0;i<n;i++)for(int j=i+1;j<=n;j++)if((p[j]-p[i])%(j-i)==0)ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[2005];int p[2005];\nint main(void){if(scanf("%2000s",s)!=1)return 0;int n=strlen(s),ans=0;for(int i=0;i<n;i++)p[i+1]=p[i]+(s[i]-'a'+1)/3+1;for(int i=0;i<n;i++)for(int j=i+1;j<=n;j++)if((p[j]-p[i])%(j-i)==0)ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-divisible-substrings', title: 'Number of Divisible Substrings',
    description: 'Using phone-keypad letter values (a,b->1, c,d,e->2, ..., x,y,z->9), count substrings whose value sum is divisible by their length.',
    inputFormat: 'Lowercase string word.', outputFormat: 'Single integer.', constraints: '1 <= word.length <= 2000',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ord(c)-96', 'ord(c)-97'),
      java: rs.java.replace("-'a'+1", "-'a'"),
      cpp: rs.cpp.replace("-'a'+1", "-'a'"),
      c: rs.c.replace("-'a'+1", "-'a'"),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['6 divisible substrings in "asdf".', '4 divisible substrings in "bdh".'],
  }));
}

// 16. number-of-equal-count-substrings
{
  const solve = (s, c) => {
    let ans = 0;
    for (let u = 1; u <= 26 && u * c <= s.length; u++) {
      const w = u * c, cnt = Array(26).fill(0);
      let good = 0;
      for (let i = 0; i < s.length; i++) {
        const ch = s.charCodeAt(i) - 97;
        if (cnt[ch] === c) good--;
        cnt[ch]++;
        if (cnt[ch] === c) good++;
        if (i >= w) {
          const out = s.charCodeAt(i - w) - 97;
          if (cnt[out] === c) good--;
          cnt[out]--;
          if (cnt[out] === c) good++;
        }
        if (i >= w - 1 && good === u) ans++;
      }
    }
    return String(ans);
  };
  const cases = [['aaabcbbcc', 3], ['abcd', 2], ['a', 5]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 4 + rnd(15) }, () => String.fromCharCode(97 + rnd(4))).join(''), 1 + rnd(4)]);
  const rs = {
    python: `import sys\nd=sys.stdin.read().split();s=d[0];c=int(d[1]);n=len(s);ans=0\nfor u in range(1,27):\n    w=u*c\n    if w>n:break\n    cnt=[0]*26;g=0\n    for i,ch in enumerate(s):\n        x=ord(ch)-97\n        if cnt[x]==c:g-=1\n        cnt[x]+=1\n        if cnt[x]==c:g+=1\n        if i>=w:\n            o=ord(s[i-w])-97\n            if cnt[o]==c:g-=1\n            cnt[o]-=1\n            if cnt[o]==c:g+=1\n        if i>=w-1 and g==u:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int c=sc.nextInt(),n=s.length(),ans=0;for(int u=1;u<=26&&u*c<=n;u++){int w=u*c,g=0;int[]cnt=new int[26];for(int i=0;i<n;i++){int x=s.charAt(i)-'a';if(cnt[x]==c)g--;if(++cnt[x]==c)g++;if(i>=w){int o=s.charAt(i-w)-'a';if(cnt[o]==c)g--;if(--cnt[o]==c)g++;}if(i>=w-1&&g==u)ans++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;int c;if(!(cin>>s>>c))return 0;int n=s.size(),ans=0;for(int u=1;u<=26&&u*c<=n;u++){int w=u*c,g=0,cnt[26]={0};for(int i=0;i<n;i++){int x=s[i]-'a';if(cnt[x]==c)g--;if(++cnt[x]==c)g++;if(i>=w){int o=s[i-w]-'a';if(cnt[o]==c)g--;if(--cnt[o]==c)g++;}if(i>=w-1&&g==u)ans++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[30005];\nint main(void){int c;if(scanf("%30000s%d",s,&c)!=2)return 0;int n=strlen(s),ans=0;for(int u=1;u<=26&&u*c<=n;u++){int w=u*c,g=0,cnt[26]={0};for(int i=0;i<n;i++){int x=s[i]-'a';if(cnt[x]==c)g--;if(++cnt[x]==c)g++;if(i>=w){int o=s[i-w]-'a';if(cnt[o]==c)g--;if(--cnt[o]==c)g++;}if(i>=w-1&&g==u)ans++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-equal-count-substrings', title: 'Number of Equal Count Substrings',
    description: 'Count substrings of s where every distinct letter present appears exactly count times.',
    inputFormat: 'Line 1: s. Line 2: count.', outputFormat: 'Single integer.', constraints: '1 <= s.length, count <= 3 * 10^4',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(1,27)', 'range(1,2)'),
      java: rs.java.replace('u<=26', 'u<=1'),
      cpp: rs.cpp.replace('u<=26', 'u<=1'),
      c: rs.c.replace('u<=26', 'u<=1'),
    },
    pairs: cases, makeCase: ([s, c]) => ({ input: `${s}\n${c}\n`, output: solve(s, c) }),
    explanations: ['3 substrings have each letter appearing 3 times.', 'No letter appears twice -> 0.'],
  }));
}

// 17. number-of-flowers-in-full-bloom
{
  const ub = (a, x) => { let l = 0, r = a.length; while (l < r) { const m = (l + r) >> 1; if (a[m] <= x) l = m + 1; else r = m; } return l; };
  const lb = (a, x) => { let l = 0, r = a.length; while (l < r) { const m = (l + r) >> 1; if (a[m] < x) l = m + 1; else r = m; } return l; };
  const solve = (fl, ppl) => {
    const st = fl.map(x => x[0]).sort((a, b) => a - b);
    const en = fl.map(x => x[1]).sort((a, b) => a - b);
    return ppl.map(p => ub(st, p) - lb(en, p)).join(' ');
  };
  const cases = [[[[1, 6], [3, 7], [9, 12], [4, 13]], [2, 3, 7, 11]], [[[1, 10], [3, 3]], [3, 3, 2]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(8), m = 2 + rnd(6);
    cases.push([
      Array.from({ length: n }, () => { const s = 1 + rnd(20); return [s, s + rnd(15)]; }),
      Array.from({ length: m }, () => 1 + rnd(30)),
    ]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];st=sorted(d[2+2*i] for i in range(n));en=sorted(d[3+2*i] for i in range(n));m=d[2+2*n]\nprint(' '.join(str(bisect.bisect_right(st,p)-bisect.bisect_left(en,p)) for p in d[3+2*n:3+2*n+m]))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int ub(int[]a,int x){int l=0,r=a.length;while(l<r){int m=(l+r)>>>1;if(a[m]<=x)l=m+1;else r=m;}return l;}\n    static int lb(int[]a,int x){int l=0,r=a.length;while(l<r){int m=(l+r)>>>1;if(a[m]<x)l=m+1;else r=m;}return l;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[]st=new int[n],en=new int[n];for(int i=0;i<n;i++){st[i]=sc.nextInt();en[i]=sc.nextInt();}Arrays.sort(st);Arrays.sort(en);int m=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++){int p=sc.nextInt();if(i>0)sb.append(' ');sb.append(ub(st,p)-lb(en,p));}System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c,m;if(!(cin>>n>>c))return 0;vector<int>st(n),en(n);for(int i=0;i<n;i++)cin>>st[i]>>en[i];sort(st.begin(),st.end());sort(en.begin(),en.end());cin>>m;for(int i=0;i<m;i++){int p;cin>>p;if(i)cout<<' ';cout<<(upper_bound(st.begin(),st.end(),p)-st.begin())-(lower_bound(en.begin(),en.end(),p)-en.begin());}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint st[50005],en[50005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint ub(int*a,int n,int x){int l=0,r=n;while(l<r){int m=(l+r)/2;if(a[m]<=x)l=m+1;else r=m;}return l;}\nint lb(int*a,int n,int x){int l=0,r=n;while(l<r){int m=(l+r)/2;if(a[m]<x)l=m+1;else r=m;}return l;}\nint main(void){int n,c,m;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",st+i,en+i);qsort(st,n,sizeof(int),cmp);qsort(en,n,sizeof(int),cmp);scanf("%d",&m);for(int i=0;i<m;i++){int p;scanf("%d",&p);if(i)putchar(32);printf("%d",ub(st,n,p)-lb(en,n,p));}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-flowers-in-full-bloom', title: 'Number of Flowers in Full Bloom',
    description: 'Given flower bloom intervals [start, end] and arrival times, return how many flowers are in bloom for each person.',
    inputFormat: 'Line 1: n 2. Next n lines: start end. Next line: m. Last line: people.', outputFormat: 'm space-separated integers.', constraints: '1 <= n, m <= 5 * 10^4\n1 <= t <= 10^9',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['binary-search'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('bisect_left(en,p)', 'bisect_right(en,p)'),
      java: rs.java.replace('lb(en,p)', 'ub(en,p)'),
      cpp: rs.cpp.replace('lower_bound(en.begin(),en.end(),p)', 'upper_bound(en.begin(),en.end(),p)'),
      c: rs.c.replace('lb(en,n,p)', 'ub(en,n,p)'),
    },
    pairs: cases, makeCase: ([fl, ppl]) => ({ input: `${fl.length} 2\n${fl.map(x => x.join(' ')).join('\n')}\n${ppl.length}\n${ppl.join(' ')}\n`, output: solve(fl, ppl) }),
    explanations: ['1, 2, 2, 2 flowers in bloom.', '2, 2, 1 flowers in bloom.'],
  }));
}

// 18. number-of-orders-in-the-backlog
{
  const solve = (ords) => {
    const buy = [], sell = [];
    for (const [p, a0, t] of ords) {
      let a = a0;
      if (t === 0) {
        sell.sort((x, y) => x[0] - y[0]);
        while (a > 0 && sell.length && sell[0][0] <= p) {
          const take = Math.min(a, sell[0][1]);
          a -= take; sell[0][1] -= take;
          if (sell[0][1] === 0) sell.shift();
        }
        if (a > 0) buy.push([p, a]);
      } else {
        buy.sort((x, y) => y[0] - x[0]);
        while (a > 0 && buy.length && buy[0][0] >= p) {
          const take = Math.min(a, buy[0][1]);
          a -= take; buy[0][1] -= take;
          if (buy[0][1] === 0) buy.shift();
        }
        if (a > 0) sell.push([p, a]);
      }
    }
    let ans = 0;
    for (const [, a] of buy) ans = (ans + a) % 1000000007;
    for (const [, a] of sell) ans = (ans + a) % 1000000007;
    return String(ans);
  };
  const cases = [
    [[10, 5, 0], [15, 2, 1], [25, 1, 1], [30, 4, 0]],
    [[10, 5, 0], [10, 3, 1]],
    [[10, 3, 1], [10, 5, 0]],
    [[7, 1000000000, 1], [15, 3, 0], [5, 999999995, 0], [5, 1, 1]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10);
    cases.push(Array.from({ length: n }, () => [1 + rnd(30), 1 + rnd(20), rnd(2)]));
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];buy=[];sell=[]\nfor i in range(n):\n    p,a,t=d[2+3*i],d[3+3*i],d[4+3*i]\n    if t==0:\n        while a and sell and sell[0][0]<=p:\n            sp,sa=heapq.heappop(sell);tk=min(a,sa);a-=tk;sa-=tk\n            if sa:heapq.heappush(sell,(sp,sa))\n        if a:heapq.heappush(buy,(-p,a))\n    else:\n        while a and buy and -buy[0][0]>=p:\n            bp,ba=heapq.heappop(buy);tk=min(a,ba);a-=tk;ba-=tk\n            if ba:heapq.heappush(buy,(bp,ba))\n        if a:heapq.heappush(sell,(p,a))\nprint((sum(a for _,a in buy)+sum(a for _,a in sell))%(10**9+7))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();PriorityQueue<long[]>buy=new PriorityQueue<>((a,b)->Long.compare(b[0],a[0])),sell=new PriorityQueue<>(Comparator.comparingLong(a->a[0]));for(int i=0;i<n;i++){long p=sc.nextLong(),a=sc.nextLong();int t=sc.nextInt();if(t==0){while(a>0&&!sell.isEmpty()&&sell.peek()[0]<=p){long[]s=sell.peek();long tk=Math.min(a,s[1]);a-=tk;s[1]-=tk;if(s[1]==0)sell.poll();}if(a>0)buy.add(new long[]{p,a});}else{while(a>0&&!buy.isEmpty()&&buy.peek()[0]>=p){long[]b=buy.peek();long tk=Math.min(a,b[1]);a-=tk;b[1]-=tk;if(b[1]==0)buy.poll();}if(a>0)sell.add(new long[]{p,a});}}long ans=0;for(long[]x:buy)ans=(ans+x[1])%1000000007L;for(long[]x:sell)ans=(ans+x[1])%1000000007L;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;priority_queue<pair<long long,long long>>buy;priority_queue<pair<long long,long long>,vector<pair<long long,long long>>,greater<>>sell;for(int i=0;i<n;i++){long long p,a;int t;cin>>p>>a>>t;if(t==0){while(a&&!sell.empty()&&sell.top().first<=p){auto[sp,sa]=sell.top();sell.pop();long long tk=min(a,sa);a-=tk;sa-=tk;if(sa)sell.push({sp,sa});}if(a)buy.push({p,a});}else{while(a&&!buy.empty()&&buy.top().first>=p){auto[bp,ba]=buy.top();buy.pop();long long tk=min(a,ba);a-=tk;ba-=tk;if(ba)buy.push({bp,ba});}if(a)sell.push({p,a});}}long long ans=0;while(!buy.empty()){ans=(ans+buy.top().second)%1000000007LL;buy.pop();}while(!sell.empty()){ans=(ans+sell.top().second)%1000000007LL;sell.pop();}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\ntypedef struct{long long p,a;}O;\nO bh[100005],sh[100005];int bn,sn;\nvoid bpush(long long p,long long a){int i=bn++;bh[i]=(O){p,a};while(i>0){int par=(i-1)/2;if(bh[par].p>=bh[i].p)break;O t=bh[par];bh[par]=bh[i];bh[i]=t;i=par;}}\nvoid bpop(void){bh[0]=bh[--bn];int i=0;while(1){int l=2*i+1,r=2*i+2,m=i;if(l<bn&&bh[l].p>bh[m].p)m=l;if(r<bn&&bh[r].p>bh[m].p)m=r;if(m==i)break;O t=bh[m];bh[m]=bh[i];bh[i]=t;i=m;}}\nvoid spush(long long p,long long a){int i=sn++;sh[i]=(O){p,a};while(i>0){int par=(i-1)/2;if(sh[par].p<=sh[i].p)break;O t=sh[par];sh[par]=sh[i];sh[i]=t;i=par;}}\nvoid spop(void){sh[0]=sh[--sn];int i=0;while(1){int l=2*i+1,r=2*i+2,m=i;if(l<sn&&sh[l].p<sh[m].p)m=l;if(r<sn&&sh[r].p<sh[m].p)m=r;if(m==i)break;O t=sh[m];sh[m]=sh[i];sh[i]=t;i=m;}}\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){long long p,a;int t;scanf("%lld%lld%d",&p,&a,&t);if(t==0){while(a&&sn&&sh[0].p<=p){long long tk=a<sh[0].a?a:sh[0].a;a-=tk;sh[0].a-=tk;if(!sh[0].a)spop();}if(a)bpush(p,a);}else{while(a&&bn&&bh[0].p>=p){long long tk=a<bh[0].a?a:bh[0].a;a-=tk;bh[0].a-=tk;if(!bh[0].a)bpop();}if(a)spush(p,a);}}long long ans=0;for(int i=0;i<bn;i++)ans=(ans+bh[i].a)%1000000007LL;for(int i=0;i<sn;i++)ans=(ans+sh[i].a)%1000000007LL;printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-orders-in-the-backlog', title: 'Number of Orders in the Backlog',
    description: 'Match incoming buy (0) and sell (1) orders with the best opposing backlog orders. Return total remaining backlog modulo 10^9 + 7.',
    inputFormat: 'Line 1: n 3. Next n lines: price amount orderType.', outputFormat: 'Single integer.', constraints: '1 <= orders.length <= 10^5\n1 <= price, amount <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=p:', '<p:'),
      java: rs.java.replace('<=p', '<p'),
      cpp: rs.cpp.replace('<=p', '<p'),
      c: rs.c.replace('<=p', '<p'),
    },
    pairs: cases, makeCase: (ords) => ({ input: `${ords.length} 3\n${ords.map(x => x.join(' ')).join('\n')}\n`, output: solve(ords) }),
    explanations: ['6 orders remain in backlog.', '999999984 orders remain.'],
  }));
}

// 19. number-of-people-that-can-be-seen-in-a-grid
{
  const solve = (h) => {
    const m = h.length, n = h[0].length;
    const ans = Array.from({ length: m }, () => Array(n).fill(0));
    const visCount = (line) => {
      const len = line.length, res = Array(len).fill(0), st = [];
      for (let i = len - 1; i >= 0; i--) {
        let c = 0;
        while (st.length && st[st.length - 1] < line[i]) { st.pop(); c++; }
        if (st.length) c++;
        res[i] = c;
        if (!st.length || st[st.length - 1] !== line[i]) st.push(line[i]);
      }
      return res;
    };
    for (let r = 0; r < m; r++) {
      const row = visCount(h[r]);
      for (let c = 0; c < n; c++) ans[r][c] += row[c];
    }
    for (let c = 0; c < n; c++) {
      const col = visCount(Array.from({ length: m }, (_, r) => h[r][c]));
      for (let r = 0; r < m; r++) ans[r][c] += col[r];
    }
    return ans.map(r => r.join(' ')).join('\n');
  };
  const cases = [[[3, 1, 4, 2, 5]], [[5, 1], [3, 1], [4, 1]], [[1, 2, 3], [4, 5, 6]]];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(5), n = 1 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(15))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];h=[d[2+i*n:2+(i+1)*n] for i in range(m)];ans=[[0]*n for _ in range(m)]\ndef vc(ln):\n    res=[0]*len(ln);st=[]\n    for i in range(len(ln)-1,-1,-1):\n        c=0\n        while st and st[-1]<ln[i]:st.pop();c+=1\n        if st:c+=1\n        res[i]=c\n        if not st or st[-1]!=ln[i]:st.append(ln[i])\n    return res\nfor r in range(m):\n    v=vc(h[r])\n    for c in range(n):ans[r][c]+=v[c]\nfor c in range(n):\n    v=vc([h[r][c] for r in range(m)])\n    for r in range(m):ans[r][c]+=v[r]\nprint('\\n'.join(' '.join(map(str,r)) for r in ans))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int[]vc(int[]ln){int L=ln.length;int[]res=new int[L],st=new int[L];int top=0;for(int i=L-1;i>=0;i--){int c=0;while(top>0&&st[top-1]<ln[i]){top--;c++;}if(top>0)c++;res[i]=c;if(top==0||st[top-1]!=ln[i])st[top++]=ln[i];}return res;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]h=new int[m][n],ans=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)h[i][j]=sc.nextInt();for(int r=0;r<m;r++){int[]v=vc(h[r]);for(int c=0;c<n;c++)ans[r][c]+=v[c];}for(int c=0;c<n;c++){int[]col=new int[m];for(int r=0;r<m;r++)col[r]=h[r][c];int[]v=vc(col);for(int r=0;r<m;r++)ans[r][c]+=v[r];}StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j>0)sb.append(' ');sb.append(ans[i][j]);}sb.append('\\n');}System.out.print(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<int>vc(const vector<int>&ln){int L=ln.size();vector<int>res(L,0),st;for(int i=L-1;i>=0;i--){int c=0;while(!st.empty()&&st.back()<ln[i]){st.pop_back();c++;}if(!st.empty())c++;res[i]=c;if(st.empty()||st.back()!=ln[i])st.push_back(ln[i]);}return res;}\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>h(m,vector<int>(n)),ans(m,vector<int>(n,0));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>h[i][j];for(int r=0;r<m;r++){auto v=vc(h[r]);for(int c=0;c<n;c++)ans[r][c]+=v[c];}for(int c=0;c<n;c++){vector<int>col(m);for(int r=0;r<m;r++)col[r]=h[r][c];auto v=vc(col);for(int r=0;r<m;r++)ans[r][c]+=v[r];}for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j)cout<<' ';cout<<ans[i][j];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint h[405][405],ans[405][405],st[405];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&h[i][j]);for(int r=0;r<m;r++){int top=0;for(int c=n-1;c>=0;c--){int cnt=0;while(top&&st[top-1]<h[r][c]){top--;cnt++;}if(top)cnt++;ans[r][c]+=cnt;if(!top||st[top-1]!=h[r][c])st[top++]=h[r][c];}}for(int c=0;c<n;c++){int top=0;for(int r=m-1;r>=0;r--){int cnt=0;while(top&&st[top-1]<h[r][c]){top--;cnt++;}if(top)cnt++;ans[r][c]+=cnt;if(!top||st[top-1]!=h[r][c])st[top++]=h[r][c];}}for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j)putchar(32);printf("%d",ans[i][j]);}putchar(10);}return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-people-that-can-be-seen-in-a-grid', title: 'Number of People That Can Be Seen in a Grid',
    description: 'For each cell in heights, count how many people to the right or below can be seen (strictly shorter people between them).',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'm lines of n integers.', constraints: '1 <= m, n <= 400\n1 <= heights[i][j] <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if st:c+=1', ''),
      java: rs.java.replace('if(top>0)c++;', ''),
      cpp: rs.cpp.replace('if(!st.empty())c++;', ''),
      c: rs.c.replace('if(top)cnt++;', ''),
    },
    pairs: cases, makeCase: (h) => ({ input: `${h.length} ${h[0].length}\n${h.map(r => r.join(' ')).join('\n')}\n`, output: solve(h) }),
    explanations: ['Row [3,1,4,2,5] sees [2,1,2,1,0].', 'Includes downward visibility.'],
  }));
}

// 20. number-of-possible-sets-of-closing-branches
{
  const solve = (n, md, rds) => {
    let ans = 0;
    for (let mask = 0; mask < (1 << n); mask++) {
      const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : 1e9)));
      for (const [u, v, w] of rds) if (((mask >> u) & 1) && ((mask >> v) & 1)) {
        d[u][v] = Math.min(d[u][v], w);
        d[v][u] = Math.min(d[v][u], w);
      }
      for (let k = 0; k < n; k++) if ((mask >> k) & 1) {
        for (let i = 0; i < n; i++) if ((mask >> i) & 1) {
          for (let j = 0; j < n; j++) if ((mask >> j) & 1) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
        }
      }
      let ok = true;
      for (let i = 0; i < n && ok; i++) if ((mask >> i) & 1) {
        for (let j = i + 1; j < n; j++) if (((mask >> j) & 1) && d[i][j] > md) { ok = false; break; }
      }
      if (ok) ans++;
    }
    return String(ans);
  };
  const cases = [
    [3, 5, [[0, 1, 2], [1, 2, 10], [0, 2, 10]]],
    [3, 5, [[0, 1, 20], [0, 1, 10], [1, 2, 2], [0, 2, 2]]],
    [1, 10, []],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(4), es = [];
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) es.push([u, v, 1 + rnd(12)]);
    cases.push([n, 2 + rnd(10), es]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,md,m=d[0],d[1],d[2];rds=[(d[4+3*i],d[5+3*i],d[6+3*i]) for i in range(m)];ans=0\nfor mask in range(1<<n):\n    dist=[[0 if i==j else 10**9 for j in range(n)] for i in range(n)]\n    for u,v,w in rds:\n        if (mask>>u)&1 and (mask>>v)&1:dist[u][v]=min(dist[u][v],w);dist[v][u]=min(dist[v][u],w)\n    for k in range(n):\n        if (mask>>k)&1:\n            for i in range(n):\n                if (mask>>i)&1:\n                    for j in range(n):\n                        if (mask>>j)&1:dist[i][j]=min(dist[i][j],dist[i][k]+dist[k][j])\n    if all(dist[i][j]<=md for i in range(n) if (mask>>i)&1 for j in range(i+1,n) if (mask>>j)&1):ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),md=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[][]rds=new int[m][3];for(int i=0;i<m;i++){rds[i][0]=sc.nextInt();rds[i][1]=sc.nextInt();rds[i][2]=sc.nextInt();}int ans=0;for(int mask=0;mask<(1<<n);mask++){int[][]d=new int[n][n];for(int i=0;i<n;i++){Arrays.fill(d[i],100000000);d[i][i]=0;}for(int[]e:rds)if(((mask>>e[0])&1)!=0&&((mask>>e[1])&1)!=0){d[e[0]][e[1]]=Math.min(d[e[0]][e[1]],e[2]);d[e[1]][e[0]]=Math.min(d[e[1]][e[0]],e[2]);}for(int k=0;k<n;k++)if(((mask>>k)&1)!=0)for(int i=0;i<n;i++)if(((mask>>i)&1)!=0)for(int j=0;j<n;j++)if(((mask>>j)&1)!=0)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);boolean ok=true;for(int i=0;i<n&&ok;i++)if(((mask>>i)&1)!=0)for(int j=i+1;j<n;j++)if(((mask>>j)&1)!=0&&d[i][j]>md){ok=false;break;}if(ok)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,md,m,c;if(!(cin>>n>>md>>m>>c))return 0;vector<int>eu(m),ev(m),ew(m);for(int i=0;i<m;i++)cin>>eu[i]>>ev[i]>>ew[i];int ans=0;for(int mask=0;mask<(1<<n);mask++){int d[10][10];for(int i=0;i<n;i++)for(int j=0;j<n;j++)d[i][j]=(i==j?0:100000000);for(int i=0;i<m;i++)if(((mask>>eu[i])&1)&&((mask>>ev[i])&1)){d[eu[i]][ev[i]]=min(d[eu[i]][ev[i]],ew[i]);d[ev[i]][eu[i]]=min(d[ev[i]][eu[i]],ew[i]);}for(int k=0;k<n;k++)if((mask>>k)&1)for(int i=0;i<n;i++)if((mask>>i)&1)for(int j=0;j<n;j++)if((mask>>j)&1)d[i][j]=min(d[i][j],d[i][k]+d[k][j]);bool ok=1;for(int i=0;i<n&&ok;i++)if((mask>>i)&1)for(int j=i+1;j<n;j++)if(((mask>>j)&1)&&d[i][j]>md){ok=0;break;}if(ok)ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint eu[1005],ev[1005],ew[1005],d[10][10];\nint main(void){int n,md,m,c;if(scanf("%d%d%d%d",&n,&md,&m,&c)!=4)return 0;for(int i=0;i<m;i++)scanf("%d%d%d",eu+i,ev+i,ew+i);int ans=0;for(int mask=0;mask<(1<<n);mask++){for(int i=0;i<n;i++)for(int j=0;j<n;j++)d[i][j]=(i==j?0:100000000);for(int i=0;i<m;i++)if(((mask>>eu[i])&1)&&((mask>>ev[i])&1)){int u=eu[i],v=ev[i],w=ew[i];if(w<d[u][v])d[u][v]=w;if(w<d[v][u])d[v][u]=w;}for(int k=0;k<n;k++)if((mask>>k)&1)for(int i=0;i<n;i++)if((mask>>i)&1)for(int j=0;j<n;j++)if((mask>>j)&1)if(d[i][k]+d[k][j]<d[i][j])d[i][j]=d[i][k]+d[k][j];int ok=1;for(int i=0;i<n&&ok;i++)if((mask>>i)&1)for(int j=i+1;j<n;j++)if(((mask>>j)&1)&&d[i][j]>md){ok=0;break;}if(ok)ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-possible-sets-of-closing-branches', title: 'Number of Possible Sets of Closing Branches',
    description: 'Count subsets of branches to close so that all remaining branches are pairwise within distance maxDistance.',
    inputFormat: 'Line 1: n. Line 2: maxDistance. Line 3: m 3. Next m lines: u v w.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10\n0 <= m <= 1000',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['bit-counting'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=md', '<md'),
      java: rs.java.replace('d[i][j]>md', 'd[i][j]>=md'),
      cpp: rs.cpp.replace('d[i][j]>md', 'd[i][j]>=md'),
      c: rs.c.replace('d[i][j]>md', 'd[i][j]>=md'),
    },
    pairs: cases, makeCase: ([n, md, rds]) => ({ input: `${n}\n${md}\n${rds.length} 3\n${rds.map(e => e.join(' ')).join('\n')}\n`, output: solve(n, md, rds) }),
    explanations: ['5 valid subsets of branches to close.', '7 valid subsets.'],
  }));
}

// 21. number-of-same-end-substrings
{
  const solve = (s, qs) => {
    const n = s.length;
    const pref = Array.from({ length: n + 1 }, () => Array(26).fill(0));
    for (let i = 0; i < n; i++) {
      pref[i + 1] = [...pref[i]];
      pref[i + 1][s.charCodeAt(i) - 97]++;
    }
    return qs.map(([l, r]) => {
      let ans = 0;
      for (let c = 0; c < 26; c++) {
        const k = pref[r + 1][c] - pref[l][c];
        ans += (k * (k + 1)) / 2;
      }
      return ans;
    }).join(' ');
  };
  const cases = [['abcaab', [[0, 0], [1, 4], [2, 5], [0, 5]]], ['abcd', [[0, 3]]]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(12);
    const s = Array.from({ length: n }, () => String.fromCharCode(97 + rnd(4))).join('');
    const qs = Array.from({ length: 1 + rnd(5) }, () => { const l = rnd(n); return [l, l + rnd(n - l)]; });
    cases.push([s, qs]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0];q=int(d[1]);n=len(s);p=[[0]*26 for _ in range(n+1)]\nfor i,ch in enumerate(s):p[i+1]=p[i][:];p[i+1][ord(ch)-97]+=1\nout=[]\nfor i in range(q):\n    l,r=int(d[3+2*i]),int(d[4+2*i])\n    out.append(str(sum((p[r+1][c]-p[l][c])*(p[r+1][c]-p[l][c]+1)//2 for c in range(26))))\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length();int[][]p=new int[n+1][26];for(int i=0;i<n;i++){System.arraycopy(p[i],0,p[i+1],0,26);p[i+1][s.charAt(i)-'a']++;}int q=sc.nextInt();sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int l=sc.nextInt(),r=sc.nextInt();long ans=0;for(int c=0;c<26;c++){long k=p[r+1][c]-p[l][c];ans+=k*(k+1)/2;}if(i>0)sb.append(' ');sb.append(ans);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <array>\nusing namespace std;\nint main(){string s;int q,col;if(!(cin>>s>>q>>col))return 0;int n=s.size();vector<array<int,26>>p(n+1);p[0].fill(0);for(int i=0;i<n;i++){p[i+1]=p[i];p[i+1][s[i]-'a']++;}for(int i=0;i<q;i++){int l,r;cin>>l>>r;long long ans=0;for(int c=0;c<26;c++){long long k=p[r+1][c]-p[l][c];ans+=k*(k+1)/2;}if(i)cout<<' ';cout<<ans;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[30005];int p[30005][26];\nint main(void){int q,col;if(scanf("%30000s%d%d",s,&q,&col)!=3)return 0;int n=strlen(s);for(int i=0;i<n;i++){for(int c=0;c<26;c++)p[i+1][c]=p[i][c];p[i+1][s[i]-'a']++;}for(int i=0;i<q;i++){int l,r;scanf("%d%d",&l,&r);long long ans=0;for(int c=0;c<26;c++){long long k=p[r+1][c]-p[l][c];ans+=k*(k+1)/2;}if(i)putchar(32);printf("%lld",ans);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-same-end-substrings', title: 'Number of Same-End Substrings',
    description: 'For each query [l, r], count substrings of s[l..r] that start and end with the same character.',
    inputFormat: 'Line 1: s. Line 2: q 2. Next q lines: l r.', outputFormat: 'q space-separated integers.', constraints: '2 <= s.length <= 3 * 10^4\n1 <= queries.length <= 3 * 10^4',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+1)//2', '-1)//2'),
      java: rs.java.replace('k+1', 'k-1'),
      cpp: rs.cpp.replace('k+1', 'k-1'),
      c: rs.c.replace('k+1', 'k-1'),
    },
    pairs: cases, makeCase: ([s, qs]) => ({ input: `${s}\n${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`, output: solve(s, qs) }),
    explanations: ['Queries give 1, 5, 5, 10.', 'All 4 length-1 substrings -> 4.'],
  }));
}

// 22. number-of-students-unable-to-eat-lunch
{
  const solve = (stu, sw) => {
    const cnt = [0, 0];
    for (const x of stu) cnt[x]++;
    for (let i = 0; i < sw.length; i++) {
      if (cnt[sw[i]] === 0) return String(sw.length - i);
      cnt[sw[i]]--;
    }
    return '0';
  };
  const cases = [[[1, 1, 0, 0], [0, 1, 0, 1]], [[1, 1, 1, 0, 0, 1], [1, 0, 0, 0, 1, 1]], [[0, 0], [1, 0]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => rnd(2)), Array.from({ length: n }, () => rnd(2))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];st=d[1:1+n];sw=d[2+n:2+2*n];c=[st.count(0),st.count(1)]\nfor i,x in enumerate(sw):\n    if c[x]==0:print(n-i);sys.exit(0)\n    c[x]-=1\nprint(0)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[2];for(int i=0;i<n;i++)c[sc.nextInt()]++;sc.nextInt();for(int i=0;i<n;i++){int x=sc.nextInt();if(c[x]==0){System.out.println(n-i);return;}c[x]--;}System.out.println(0);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c[2]={0};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c[x]++;}cin>>n;for(int i=0;i<n;i++){int x;cin>>x;if(c[x]==0){cout<<n-i<<"\\n";return 0;}c[x]--;}cout<<0<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c[2]={0};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c[x]++;}scanf("%d",&n);for(int i=0;i<n;i++){int x;scanf("%d",&x);if(c[x]==0){printf("%d\\n",n-i);return 0;}c[x]--;}puts("0");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-students-unable-to-eat-lunch', title: 'Number of Students Unable to Eat Lunch',
    description: 'Students cycle in a queue to take matching 0/1 sandwiches from a stack. Return how many students cannot eat.',
    inputFormat: 'Line 1: n. Line 2: students. Line 3: n. Line 4: sandwiches.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(n-i)', 'print(sum(c))').replace('c[x]-=1', 'pass'),
      java: rs.java.replace('System.out.println(n-i);return;', 'continue;'),
      cpp: rs.cpp.replace('cout<<n-i<<"\\n";return 0;', 'continue;'),
      c: rs.c.replace('printf("%d\\n",n-i);return 0;', 'continue;'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['All 4 students eat -> 0.', '3 students remain unable to eat.'],
  }));
}

// 23. number-of-sub-arrays-of-size-k-and-average-greater-than-or-equal-to-threshold
{
  const solve = (a, k, th) => {
    const need = k * th;
    let s = 0, ans = 0;
    for (let i = 0; i < a.length; i++) {
      s += a[i];
      if (i >= k) s -= a[i - k];
      if (i >= k - 1 && s >= need) ans++;
    }
    return String(ans);
  };
  const cases = [[[2, 2, 2, 2, 5, 5, 5, 8], 3, 4], [[11, 13, 17, 23, 29, 31, 7, 5, 2, 3], 3, 5]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), 1 + rnd(n), 1 + rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];need=k*d[2+n];s=ans=0\nfor i,x in enumerate(a):\n    s+=x\n    if i>=k:s-=a[i-k]\n    if i>=k-1 and s>=need:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();long need=(long)k*sc.nextLong(),s=0;int ans=0;for(int i=0;i<n;i++){s+=a[i];if(i>=k)s-=a[i-k];if(i>=k-1&&s>=need)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;long long th;cin>>k>>th;long long need=k*th,s=0;int ans=0;for(int i=0;i<n;i++){s+=a[i];if(i>=k)s-=a[i-k];if(i>=k-1&&s>=need)ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,k;long long th;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d%lld",&k,&th);long long need=k*th,s=0;int ans=0;for(int i=0;i<n;i++){s+=a[i];if(i>=k)s-=a[i-k];if(i>=k-1&&s>=need)ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-sub-arrays-of-size-k-and-average-greater-than-or-equal-to-threshold', title: 'Number of Sub-arrays of Size K and Average Greater than or Equal to Threshold',
    description: 'Count contiguous subarrays of length k whose average is >= threshold.',
    inputFormat: 'Line 1: n. Line 2: arr. Line 3: k. Line 4: threshold.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 10^5\n1 <= k <= arr.length',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s>=need', 's>need'),
      java: rs.java.replace('s>=need', 's>need'),
      cpp: rs.cpp.replace('s>=need', 's>need'),
      c: rs.c.replace('s>=need', 's>need'),
    },
    pairs: cases, makeCase: ([a, k, th]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n${th}\n`, output: solve(a, k, th) }),
    explanations: ['3 subarrays have average >= 4.', '6 subarrays have average >= 5.'],
  }));
}

// 24. number-of-submatrices-that-sum-to-target
{
  const solve = (mat, tgt) => {
    const m = mat.length, n = mat[0].length;
    let ans = 0;
    for (let r1 = 0; r1 < m; r1++) {
      const col = Array(n).fill(0);
      for (let r2 = r1; r2 < m; r2++) {
        for (let c = 0; c < n; c++) col[c] += mat[r2][c];
        const mp = new Map([[0, 1]]);
        let s = 0;
        for (const v of col) { s += v; ans += mp.get(s - tgt) || 0; mp.set(s, (mp.get(s) || 0) + 1); }
      }
    }
    return String(ans);
  };
  const cases = [[[0, 1, 0], [1, 1, 1], [0, 1, 0]], [[1, -1], [-1, 1]], [[904]]];
  const allCases = [[cases[0], 0], [cases[1], 0], [cases[2], 0]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(4), n = 2 + rnd(4);
    allCases.push([Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(7) - 3)), rnd(5) - 2]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];t=d[2+m*n];ans=0\nfor r1 in range(m):\n    col=[0]*n\n    for r2 in range(r1,m):\n        for c in range(n):col[c]+=g[r2][c]\n        mp={0:1};s=0\n        for v in col:s+=v;ans+=mp.get(s-t,0);mp[s]=mp.get(s,0)+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int t=sc.nextInt(),ans=0;for(int r1=0;r1<m;r1++){int[]col=new int[n];for(int r2=r1;r2<m;r2++){for(int c=0;c<n;c++)col[c]+=g[r2][c];Map<Integer,Integer>mp=new HashMap<>();mp.put(0,1);int s=0;for(int v:col){s+=v;ans+=mp.getOrDefault(s-t,0);mp.put(s,mp.getOrDefault(s,0)+1);}}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int t,ans=0;cin>>t;for(int r1=0;r1<m;r1++){vector<int>col(n,0);for(int r2=r1;r2<m;r2++){for(int c=0;c<n;c++)col[c]+=g[r2][c];unordered_map<int,int>mp;mp[0]=1;int s=0;for(int v:col){s+=v;ans+=mp[s-t];mp[s]++;}}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[105][105],col[105];\nint main(void){int m,n,t,ans=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);scanf("%d",&t);for(int r1=0;r1<m;r1++){for(int c=0;c<n;c++)col[c]=0;for(int r2=r1;r2<m;r2++){for(int c=0;c<n;c++)col[c]+=g[r2][c];for(int c1=0;c1<n;c1++){int s=0;for(int c2=c1;c2<n;c2++){s+=col[c2];if(s==t)ans++;}}}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'number-of-submatrices-that-sum-to-target', title: 'Number of Submatrices That Sum to Target',
    description: 'Count non-empty submatrices of matrix whose elements sum to target.',
    inputFormat: 'Line 1: m n. Next m lines: n integers. Last line: target.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 100\n-1000 <= matrix[i][j] <= 1000',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mp={0:1}', 'mp={}'),
      java: rs.java.replace('mp.put(0,1);', ''),
      cpp: rs.cpp.replace('mp[0]=1;', ''),
      c: rs.c.replace('if(s==t)ans++;', 'if(s==t&&c2>c1)ans++;'),
    },
    pairs: allCases, makeCase: ([mat, t]) => ({ input: `${mat.length} ${mat[0].length}\n${mat.map(r => r.join(' ')).join('\n')}\n${t}\n`, output: solve(mat, t) }),
    explanations: ['Four 1x1 zeros.', 'Five submatrices sum to 0.'],
  }));
}

// 25. modify-graph-edge-weights (deterministic greedy assignment or -1)
{
  const dijk = (n, adj, src) => {
    const d = Array(n).fill(1e18);
    d[src] = 0;
    const pq = [[0, src]];
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0]);
      const [du, u] = pq.shift();
      if (du > d[u]) continue;
      for (const [v, w] of adj[u]) if (du + w < d[v]) { d[v] = du + w; pq.push([d[v], v]); }
    }
    return d;
  };
  const runD = (n, edges, s, t) => {
    const adj = Array.from({ length: n }, () => []);
    for (const [u, v, w] of edges) if (w > 0) { adj[u].push([v, w]); adj[v].push([u, w]); }
    return dijk(n, adj, s)[t];
  };
  const solve = (n, edgesIn, s, t, tgt) => {
    const es = edgesIn.map(e => [...e]);
    let d = runD(n, es, s, t);
    if (d < tgt) return '-1';
    let found = d === tgt;
    for (const e of es) {
      if (e[2] === -1) {
        if (found) { e[2] = 2000000000; continue; }
        e[2] = 1;
        d = runD(n, es, s, t);
        if (d <= tgt) { e[2] += tgt - d; found = true; }
      }
    }
    if (!found) return '-1';
    return es.map(e => e.join(' ')).join('\n');
  };
  const cases = [
    [5, [[4, 1, -1], [2, 0, -1], [0, 3, -1], [4, 3, -1]], 0, 1, 5],
    [3, [[0, 2, 5], [0, 1, -1], [1, 2, 1]], 0, 2, 5],
    [3, [[0, 1, -1], [0, 2, 5]], 0, 2, 6],
    [4, [[1, 0, 4], [1, 2, 3], [2, 3, 5], [0, 3, -1]], 0, 2, 6],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(4), es = [];
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) {
      if (v === u + 1 || rnd(2)) es.push([u, v, rnd(2) ? -1 : 1 + rnd(10)]);
    }
    cases.push([n, es, 0, n - 1, 2 + rnd(15)]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];es=[d[3+3*i:6+3*i] for i in range(m)];s,t,tgt=d[3+3*m],d[4+3*m],d[5+3*m]\ndef dk():\n    adj=[[] for _ in range(n)]\n    for u,v,w in es:\n        if w>0:adj[u].append((v,w));adj[v].append((u,w))\n    dist=[10**18]*n;dist[s]=0;pq=[(0,s)]\n    while pq:\n        du,u=heapq.heappop(pq)\n        if du>dist[u]:continue\n        for v,w in adj[u]:\n            if du+w<dist[v]:dist[v]=du+w;heapq.heappush(pq,(dist[v],v))\n    return dist[t]\ndist=dk()\nif dist<tgt:print(-1);sys.exit(0)\nfnd=(dist==tgt)\nfor e in es:\n    if e[2]==-1:\n        if fnd:e[2]=2000000000;continue\n        e[2]=1;dist=dk()\n        if dist<=tgt:e[2]+=tgt-dist;fnd=True\nprint('\\n'.join(f"{u} {v} {w}" for u,v,w in es) if fnd else -1)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n,s,t;static long[][]es;\n    static long dk(){List<long[]>[]adj=new List[n];for(int i=0;i<n;i++)adj[i]=new ArrayList<>();for(long[]e:es)if(e[2]>0){adj[(int)e[0]].add(new long[]{e[1],e[2]});adj[(int)e[1]].add(new long[]{e[0],e[2]});}long[]dist=new long[n];Arrays.fill(dist,(long)1e17);dist[s]=0;PriorityQueue<long[]>pq=new PriorityQueue<>(Comparator.comparingLong(a->a[0]));pq.add(new long[]{0,s});while(!pq.isEmpty()){long[]u=pq.poll();if(u[0]>dist[(int)u[1]])continue;for(long[]e:adj[(int)u[1]])if(u[0]+e[1]<dist[(int)e[0]]){dist[(int)e[0]]=u[0]+e[1];pq.add(new long[]{dist[(int)e[0]],e[0]});}}return dist[t];}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();int m=sc.nextInt();sc.nextInt();es=new long[m][3];for(int i=0;i<m;i++){es[i][0]=sc.nextLong();es[i][1]=sc.nextLong();es[i][2]=sc.nextLong();}s=sc.nextInt();t=sc.nextInt();long tgt=sc.nextLong(),dist=dk();if(dist<tgt){System.out.println(-1);return;}boolean fnd=(dist==tgt);for(long[]e:es)if(e[2]==-1){if(fnd){e[2]=2000000000L;continue;}e[2]=1;dist=dk();if(dist<=tgt){e[2]+=tgt-dist;fnd=true;}}if(!fnd){System.out.println(-1);return;}StringBuilder sb=new StringBuilder();for(long[]e:es)sb.append(e[0]).append(' ').append(e[1]).append(' ').append(e[2]).append('\\n');System.out.print(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){int n,m,c,s,t;if(!(cin>>n>>m>>c))return 0;vector<vector<long long>>es(m,vector<long long>(3));for(int i=0;i<m;i++)cin>>es[i][0]>>es[i][1]>>es[i][2];long long tgt;cin>>s>>t>>tgt;auto dk=[&](){vector<vector<pair<int,long long>>>adj(n);for(auto&e:es)if(e[2]>0){adj[e[0]].push_back({e[1],e[2]});adj[e[1]].push_back({e[0],e[2]});}vector<long long>dist(n,1e17);dist[s]=0;priority_queue<pair<long long,int>,vector<pair<long long,int>>,greater<>>pq;pq.push({0,s});while(!pq.empty()){auto[du,u]=pq.top();pq.pop();if(du>dist[u])continue;for(auto&e:adj[u])if(du+e.second<dist[e.first]){dist[e.first]=du+e.second;pq.push({dist[e.first],e.first});}}return dist[t];};long long dist=dk();if(dist<tgt){cout<<-1<<"\\n";return 0;}bool fnd=(dist==tgt);for(auto&e:es)if(e[2]==-1){if(fnd){e[2]=2000000000LL;continue;}e[2]=1;dist=dk();if(dist<=tgt){e[2]+=tgt-dist;fnd=1;}}if(!fnd){cout<<-1<<"\\n";return 0;}for(auto&e:es)cout<<e[0]<<' '<<e[1]<<' '<<e[2]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint n,m,s,t;long long eu[5005],ev[5005],ew[5005];\nlong long dk(void){long long dist[105];int vis[105]={0};for(int i=0;i<n;i++)dist[i]=100000000000000000LL;dist[s]=0;for(int it=0;it<n;it++){int u=-1;for(int i=0;i<n;i++)if(!vis[i]&&(u==-1||dist[i]<dist[u]))u=i;if(u==-1||dist[u]>=100000000000000000LL)break;vis[u]=1;for(int i=0;i<m;i++)if(ew[i]>0){if(eu[i]==u&&dist[u]+ew[i]<dist[ev[i]])dist[ev[i]]=dist[u]+ew[i];if(ev[i]==u&&dist[u]+ew[i]<dist[eu[i]])dist[eu[i]]=dist[u]+ew[i];}}return dist[t];}\nint main(void){int c;long long tgt;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++)scanf("%lld%lld%lld",eu+i,ev+i,ew+i);scanf("%d%d%lld",&s,&t,&tgt);long long dist=dk();if(dist<tgt){puts("-1");return 0;}int fnd=(dist==tgt);for(int i=0;i<m;i++)if(ew[i]==-1){if(fnd){ew[i]=2000000000LL;continue;}ew[i]=1;dist=dk();if(dist<=tgt){ew[i]+=tgt-dist;fnd=1;}}if(!fnd){puts("-1");return 0;}for(int i=0;i<m;i++)printf("%lld %lld %lld\\n",eu[i],ev[i],ew[i]);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16B.push(buildIntSpec({
    slug: 'modify-graph-edge-weights', title: 'Modify Graph Edge Weights',
    description: 'Replace all -1 edge weights with positive integers (greedily in input order, setting unused -1 edges to 2*10^9) so the shortest path from source to destination equals target, or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: m 3. Next m lines: u v w. Last 3 lines: source, destination, target.', outputFormat: 'm lines "u v w", or -1.', constraints: '1 <= n <= 100\n1 <= target <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['graph-bfs'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('e[2]=2000000000', 'e[2]=1'),
      java: rs.java.replace('e[2]=2000000000L', 'e[2]=1'),
      cpp: rs.cpp.replace('e[2]=2000000000LL', 'e[2]=1'),
      c: rs.c.replace('ew[i]=2000000000LL', 'ew[i]=1'),
    },
    pairs: cases, makeCase: ([n, es, s, t, tgt]) => ({ input: `${n}\n${es.length} 3\n${es.map(e => e.join(' ')).join('\n')}\n${s}\n${t}\n${tgt}\n`, output: solve(n, es, s, t, tgt) }),
    explanations: ['Assigns weights so shortest path is 5.', 'Fixed edge 0-2 has weight 5 < 6 -> -1.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch16B };
