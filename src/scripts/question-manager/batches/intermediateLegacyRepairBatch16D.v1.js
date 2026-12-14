'use strict';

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
  difficultyScore = 5, estimatedTimeMinutes = 20,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Check edge cases and integer overflow.', 'Verify input/output formatting carefully.'],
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
    originReference: `batches/intermediateLegacyRepairBatch16D.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch16D.v1.js#${slug}`,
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

let seed = 16042026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch16D = [];

// 1. range-addition
{
  const solve = (n, ups) => {
    const d = Array(n + 1).fill(0);
    for (const [l, r, v] of ups) { d[l] += v; if (r + 1 < n) d[r + 1] -= v; }
    for (let i = 1; i < n; i++) d[i] += d[i - 1];
    return d.slice(0, n).join(' ');
  };
  const cases = [
    [5, [[1, 3, 2], [2, 4, 3], [0, 2, -2]]],
    [10, [[2, 4, 6], [5, 6, 8], [1, 9, -4]]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(10), m = 1 + rnd(6);
    const ups = Array.from({ length: m }, () => { const l = rnd(n), r = l + rnd(n - l); return [l, r, rnd(11) - 5]; });
    cases.push([n, ups]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];diff=[0]*(n+1);p=3\nfor _ in range(m):\n    l,r,v=d[p],d[p+1],d[p+2];p+=3;diff[l]+=v\n    if r+1<n:diff[r+1]-=v\nfor i in range(1,n):diff[i]+=diff[i-1]\nprint(' '.join(map(str,diff[:n])))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[]d=new int[n+1];for(int i=0;i<m;i++){int l=sc.nextInt(),r=sc.nextInt(),v=sc.nextInt();d[l]+=v;if(r+1<n)d[r+1]-=v;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0){d[i]+=d[i-1];sb.append(' ');}sb.append(d[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<int>d(n+1,0);for(int i=0;i<m;i++){int l,r,v;cin>>l>>r>>v;d[l]+=v;if(r+1<n)d[r+1]-=v;}for(int i=0;i<n;i++){if(i){d[i]+=d[i-1];cout<<' ';}cout<<d[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint d[100005];\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++){int l,r,v;scanf("%d%d%d",&l,&r,&v);d[l]+=v;if(r+1<n)d[r+1]-=v;}for(int i=0;i<n;i++){if(i){d[i]+=d[i-1];putchar(32);}printf("%d",d[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'range-addition', title: 'Range Addition',
    description: 'Given length n of a zero-initialized array and updates [start, end, inc], return the final array after all range additions.',
    inputFormat: 'Line 1: n. Line 2: m 3. Next m lines: l r inc.', outputFormat: 'n space-separated integers.', constraints: '1 <= length <= 10^5\n0 <= updates.length <= 10^4',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('diff[r+1]-=v', 'diff[r]-=v'),
      java: rs.java.replace('d[r+1]-=v', 'd[r]-=v'),
      cpp: rs.cpp.replace('d[r+1]-=v', 'd[r]-=v'),
      c: rs.c.replace('d[r+1]-=v', 'd[r]-=v'),
    },
    pairs: cases, makeCase: ([n, ups]) => ({ input: `${n}\n${ups.length} 3\n${ups.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, ups) }),
    explanations: ['Difference array accumulates to [-2, 0, 3, 5, 3].', 'Range additions across 10 elements.'],
  }));
}

// 2. range-product-queries-of-powers
{
  const MOD = 1000000007n;
  const solve = (n, qs) => {
    const pw = [];
    for (let b = 0; b < 30; b++) if ((n >> b) & 1) pw.push(BigInt(1 << b));
    return qs.map(([l, r]) => {
      let p = 1n;
      for (let i = l; i <= r; i++) p = (p * pw[i]) % MOD;
      return String(p);
    }).join(' ');
  };
  const cases = [[15, [[0, 1], [2, 2], [0, 3]]], [2, [[0, 0]]]];
  for (let i = 0; i < 18; i++) {
    const n = 1 + rnd(100000);
    const bits = n.toString(2).split('').filter(c => c === '1').length;
    const qs = Array.from({ length: 3 }, () => { const l = rnd(bits), r = l + rnd(bits - l); return [l, r]; });
    cases.push([n, qs]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,q=d[0],d[1];pw=[1<<b for b in range(30) if (n>>b)&1]\nMOD=10**9+7;out=[]\nfor i in range(q):\n    l,r=d[3+2*i],d[4+2*i];p=1\n    for k in range(l,r+1):p=(p*pw[k])%MOD\n    out.append(str(p))\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),q=sc.nextInt();sc.nextInt();List<Long>pw=new ArrayList<>();for(int b=0;b<30;b++)if(((n>>b)&1)==1)pw.add(1L<<b);long M=1000000007L;StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int l=sc.nextInt(),r=sc.nextInt();long p=1;for(int k=l;k<=r;k++)p=(p*pw.get(k))%M;if(i>0)sb.append(' ');sb.append(p);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,q,c;if(!(cin>>n>>q>>c))return 0;vector<long long>pw;for(int b=0;b<30;b++)if((n>>b)&1)pw.push_back(1LL<<b);const long long M=1000000007;for(int i=0;i<q;i++){int l,r;cin>>l>>r;long long p=1;for(int k=l;k<=r;k++)p=(p*pw[k])%M;if(i)cout<<' ';cout<<p;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,q,c;if(scanf("%d%d%d",&n,&q,&c)!=3)return 0;long long pw[32];int m=0;for(int b=0;b<30;b++)if((n>>b)&1)pw[m++]=1LL<<b;const long long M=1000000007;for(int i=0;i<q;i++){int l,r;scanf("%d%d",&l,&r);long long p=1;for(int k=l;k<=r;k++)p=(p*pw[k])%M;if(i)putchar(32);printf("%lld",p);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'range-product-queries-of-powers', title: 'Range Product Queries of Powers',
    description: 'Given positive integer n, let powers be the sorted powers of 2 summing to n. Answer each query [l, r] with product(powers[l..r]) mod 10^9+7.',
    inputFormat: 'Line 1: n. Line 2: q 2. Next q lines: l r.', outputFormat: 'q space-separated integers.', constraints: '1 <= n <= 10^9\n1 <= queries.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r+1', 'r'),
      java: rs.java.replace('k<=r', 'k<r'),
      cpp: rs.cpp.replace('k<=r', 'k<r'),
      c: rs.c.replace('k<=r', 'k<r'),
    },
    pairs: cases, makeCase: ([n, qs]) => ({ input: `${n}\n${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, qs) }),
    explanations: ['powers(15)=[1,2,4,8] -> products 2, 4, 64.', 'powers(2)=[2] -> 2.'],
  }));
}

// 3. range-sum-of-sorted-subarray-sums
{
  const MOD = 1000000007;
  const solve = (a, l, r) => {
    const sums = [];
    for (let i = 0; i < a.length; i++) {
      let s = 0;
      for (let j = i; j < a.length; j++) { s += a[j]; sums.push(s); }
    }
    sums.sort((x, y) => x - y);
    let ans = 0;
    for (let i = l - 1; i < r; i++) ans = (ans + sums[i]) % MOD;
    return String(ans);
  };
  const cases = [[[1, 2, 3, 4], 1, 5], [[1, 2, 3, 4], 3, 4], [[1, 2, 3, 4], 1, 10]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), a = Array.from({ length: n }, () => 1 + rnd(20)), tot = (n * (n + 1)) / 2;
    const l = 1 + rnd(tot), r = l + rnd(tot - l + 1);
    cases.push([a, l, r]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];l,r=d[2+n],d[3+n];s=[]\nfor i in range(n):\n    c=0\n    for j in range(i,n):c+=a[j];s.append(c)\ns.sort()\nprint(sum(s[l-1:r])%(10**9+7))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();int l=sc.nextInt(),r=sc.nextInt(),m=n*(n+1)/2,k=0;int[]s=new int[m];for(int i=0;i<n;i++){int c=0;for(int j=i;j<n;j++){c+=a[j];s[k++]=c;}}Arrays.sort(s);long ans=0;for(int i=l-1;i<r;i++)ans=(ans+s[i])%1000000007L;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),s;for(int i=0;i<n;i++)cin>>a[i];int nn,l,r;cin>>nn>>l>>r;for(int i=0;i<n;i++){int c=0;for(int j=i;j<n;j++){c+=a[j];s.push_back(c);}}sort(s.begin(),s.end());long long ans=0;for(int i=l-1;i<r;i++)ans=(ans+s[i])%1000000007;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(int*)a-*(int*)b;}\nint a[1005],s[500505];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int nn,l,r,k=0;scanf("%d%d%d",&nn,&l,&r);for(int i=0;i<n;i++){int c=0;for(int j=i;j<n;j++){c+=a[j];s[k++]=c;}}qsort(s,k,sizeof(int),cmp);long long ans=0;for(int i=l-1;i<r;i++)ans=(ans+s[i])%1000000007;printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'range-sum-of-sorted-subarray-sums', title: 'Range Sum of Sorted Subarray Sums',
    description: 'Compute sums of all non-empty subarrays of nums, sort them non-decreasingly, and return the sum of elements from 1-indexed left to right mod 10^9+7.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: n. Line 4: left right.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000\n1 <= nums[i] <= 100',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s[l-1:r]', 's[l:r]'),
      java: rs.java.replace('i=l-1', 'i=l'),
      cpp: rs.cpp.replace('i=l-1', 'i=l'),
      c: rs.c.replace('i=l-1', 'i=l'),
    },
    pairs: cases, makeCase: ([a, l, r]) => ({ input: `${a.length}\n${a.join(' ')}\n${a.length}\n${l} ${r}\n`, output: solve(a, l, r) }),
    explanations: ['First 5 sorted subarray sums: 1+2+3+3+4 = 13.', '3rd and 4th: 3+3 = 6.'],
  }));
}

// 4. reachable-nodes-in-subdivided-graph
{
  const solve = (edges, maxMoves, n) => {
    const adj = Array.from({ length: n }, () => []);
    for (const [u, v, cnt] of edges) { adj[u].push([v, cnt]); adj[v].push([u, cnt]); }
    const dist = Array(n).fill(Infinity);
    dist[0] = 0;
    const vis = Array(n).fill(false);
    for (let it = 0; it < n; it++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;
      if (u === -1 || dist[u] > maxMoves) break;
      vis[u] = true;
      for (const [v, cnt] of adj[u]) if (dist[u] + cnt + 1 < dist[v]) dist[v] = dist[u] + cnt + 1;
    }
    let ans = 0;
    for (let i = 0; i < n; i++) if (dist[i] <= maxMoves) ans++;
    for (const [u, v, cnt] of edges) {
      const du = dist[u] <= maxMoves ? maxMoves - dist[u] : 0;
      const dv = dist[v] <= maxMoves ? maxMoves - dist[v] : 0;
      ans += Math.min(cnt, du + dv);
    }
    return String(ans);
  };
  const cases = [
    [[[0, 1, 10], [0, 2, 1], [1, 2, 2]], 6, 3],
    [[[0, 1, 4], [1, 2, 6], [0, 2, 8], [1, 3, 1]], 10, 4],
    [[[1, 2, 4], [1, 4, 5], [1, 3, 1], [2, 3, 4], [3, 4, 5]], 17, 5],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(5), e = [];
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(2)) e.push([u, v, rnd(6)]);
    cases.push([e, 1 + rnd(15), n]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];p=2;es=[];mx=d[2+3*m];n=d[3+3*m]\nadj=[[] for _ in range(n)]\nfor _ in range(m):u,v,c=d[p],d[p+1],d[p+2];p+=3;es.append((u,v,c));adj[u].append((v,c+1));adj[v].append((u,c+1))\ndist=[10**18]*n;dist[0]=0;pq=[(0,0)]\nwhile pq:\n    du,u=heapq.heappop(pq)\n    if du>dist[u]:continue\n    for v,w in adj[u]:\n        if du+w<dist[v]:dist[v]=du+w;heapq.heappush(pq,(du+w,v))\nans=sum(1 for x in dist if x<=mx)\nfor u,v,c in es:ans+=min(c,max(0,mx-dist[u])+max(0,mx-dist[v]))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();sc.nextInt();int[][]es=new int[m][3];for(int i=0;i<m;i++)for(int j=0;j<3;j++)es[i][j]=sc.nextInt();int mx=sc.nextInt(),n=sc.nextInt();List<int[]>[]adj=new List[n];for(int i=0;i<n;i++)adj[i]=new ArrayList<>();for(var e:es){adj[e[0]].add(new int[]{e[1],e[2]+1});adj[e[1]].add(new int[]{e[0],e[2]+1});}long[]dist=new long[n];Arrays.fill(dist,Long.MAX_VALUE/4);dist[0]=0;PriorityQueue<long[]>pq=new PriorityQueue<>(Comparator.comparingLong(a->a[0]));pq.add(new long[]{0,0});while(!pq.isEmpty()){var cur=pq.poll();long du=cur[0];int u=(int)cur[1];if(du>dist[u])continue;for(var nx:adj[u])if(du+nx[1]<dist[nx[0]]){dist[nx[0]]=du+nx[1];pq.add(new long[]{dist[nx[0]],nx[0]});}}long ans=0;for(long d0:dist)if(d0<=mx)ans++;for(var e:es){long a=Math.max(0,mx-dist[e[0]]),b=Math.max(0,mx-dist[e[1]]);ans+=Math.min(e[2],a+b);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <array>\n#include <algorithm>\nusing namespace std;\nint main(){int m,col;if(!(cin>>m>>col))return 0;vector<array<int,3>>es(m);for(int i=0;i<m;i++)cin>>es[i][0]>>es[i][1]>>es[i][2];long long mx;int n;cin>>mx>>n;vector<vector<pair<int,int>>>adj(n);for(auto&e:es){adj[e[0]].push_back({e[1],e[2]+1});adj[e[1]].push_back({e[0],e[2]+1});}vector<long long>dist(n,1e18);dist[0]=0;priority_queue<pair<long long,int>,vector<pair<long long,int>>,greater<>>pq;pq.push({0,0});while(!pq.empty()){auto[du,u]=pq.top();pq.pop();if(du>dist[u])continue;for(auto[v,w]:adj[u])if(du+w<dist[v]){dist[v]=du+w;pq.push({dist[v],v});}}long long ans=0;for(long long d0:dist)if(d0<=mx)ans++;for(auto&e:es)ans+=min((long long)e[2],max(0LL,mx-dist[e[0]])+max(0LL,mx-dist[e[1]]));cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint eu[10005],ev[10005],ec[10005],vis[3005];long long dist[3005];\nint main(void){int m,col;if(scanf("%d%d",&m,&col)!=2)return 0;for(int i=0;i<m;i++)scanf("%d%d%d",eu+i,ev+i,ec+i);long long mx;int n;scanf("%lld%d",&mx,&n);for(int i=0;i<n;i++)dist[i]=1000000000000LL;dist[0]=0;for(int it=0;it<n;it++){int u=-1;for(int i=0;i<n;i++)if(!vis[i]&&(u==-1||dist[i]<dist[u]))u=i;if(u==-1||dist[u]>mx)break;vis[u]=1;for(int i=0;i<m;i++){int v=-1;if(eu[i]==u)v=ev[i];else if(ev[i]==u)v=eu[i];if(v!=-1&&dist[u]+ec[i]+1<dist[v])dist[v]=dist[u]+ec[i]+1;}}long long ans=0;for(int i=0;i<n;i++)if(dist[i]<=mx)ans++;for(int i=0;i<m;i++){long long a=mx>dist[eu[i]]?mx-dist[eu[i]]:0,b=mx>dist[ev[i]]?mx-dist[ev[i]]:0,s=a+b;ans+=s<ec[i]?s:ec[i];}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'reachable-nodes-in-subdivided-graph', title: 'Reachable Nodes In Subdivided Graph',
    description: 'Each edge [u, v, cnt] is subdivided into cnt new nodes. Starting from node 0 with maxMoves, return how many nodes are reachable.',
    inputFormat: 'Line 1: m 3. Next m lines: u v cnt. Next 2 lines: maxMoves, n.', outputFormat: 'Single integer.', constraints: '0 <= edges.length <= 10^4\n1 <= n <= 3000',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(c,', 'min(c+1,'),
      java: rs.java.replace('Math.min(e[2],a+b)', 'a+b'),
      cpp: rs.cpp.replace('min((long long)e[2],', 'min((long long)e[2]+10,'),
      c: rs.c.replace('s<ec[i]?s:ec[i]', 's'),
    },
    pairs: cases, makeCase: ([es, mx, n]) => ({ input: `${es.length} 3\n${es.map(x => x.join(' ')).join('\n')}\n${mx}\n${n}\n`, output: solve(es, mx, n) }),
    explanations: ['13 nodes reachable within 6 moves.', '23 nodes reachable within 10 moves.'],
  }));
}

// 5. rearrange-array-to-maximize-prefix-score
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => y - x);
    let sum = 0, cnt = 0;
    for (const x of s) { sum += x; if (sum > 0) cnt++; else break; }
    return String(cnt);
  };
  const cases = [[2, -1, 0, 1, -3, 3, -3], [-2, -3, 0], [1, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(11) - 5));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]],reverse=True);s=c=0\nfor x in a:\n    s+=x\n    if s>0:c+=1\n    else:break\nprint(c)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Integer[]a=new Integer[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a,Collections.reverseOrder());long s=0;int c=0;for(int x:a){s+=x;if(s>0)c++;else break;}System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.rbegin(),a.rend());long long s=0;int c=0;for(long long x:a){s+=x;if(s>0)c++;else break;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(int*)b-*(int*)a;}\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);long long s=0;int c=0;for(int i=0;i<n;i++){s+=a[i];if(s>0)c++;else break;}printf("%d\\n",c);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'rearrange-array-to-maximize-prefix-score', title: 'Rearrange Array to Maximize Prefix Score',
    description: 'Rearrange nums to maximize the number of positive prefix sums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n-10^6 <= nums[i] <= 10^6',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s>0', 's>=0'),
      java: rs.java.replace('s>0', 's>=0'),
      cpp: rs.cpp.replace('s>0', 's>=0'),
      c: rs.c.replace('s>0', 's>=0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Descending sort gives 6 positive prefix sums.', 'No positive prefix sum possible -> 0.'],
  }));
}

// 6. rearrange-string-k-distance-apart
{
  const solve = (s, k) => {
    if (k <= 1) return s;
    const cnt = Array(26).fill(0);
    for (const c of s) cnt[c.charCodeAt(0) - 97]++;
    const valid = Array(26).fill(0), out = [];
    for (let i = 0; i < s.length; i++) {
      let best = -1;
      for (let c = 0; c < 26; c++) if (cnt[c] > 0 && valid[c] <= i && (best === -1 || cnt[c] > cnt[best])) best = c;
      if (best === -1) return 'IMPOSSIBLE';
      out.push(String.fromCharCode(97 + best));
      cnt[best]--;
      valid[best] = i + k;
    }
    return out.join('');
  };
  const cases = [['aabbcc', 3], ['aaabc', 3], ['aaadbbcc', 2], ['a', 2]];
  for (let i = 0; i < 16; i++) {
    const s = Array.from({ length: 4 + rnd(10) }, () => 'abcd'[rnd(4)]).join('');
    cases.push([s, 1 + rnd(4)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns,k=d[0],int(d[1])\nif k<=1:print(s);sys.exit(0)\ncnt=[0]*26\nfor c in s:cnt[ord(c)-97]+=1\nval=[0]*26;out=[]\nfor i in range(len(s)):\n    b=-1\n    for c in range(26):\n        if cnt[c]>0 and val[c]<=i and (b==-1 or cnt[c]>cnt[b]):b=c\n    if b==-1:print('IMPOSSIBLE');sys.exit(0)\n    out.append(chr(97+b));cnt[b]-=1;val[b]=i+k\nprint(''.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int k=sc.nextInt();if(k<=1){System.out.println(s);return;}int[]cnt=new int[26],val=new int[26];for(char c:s.toCharArray())cnt[c-'a']++;StringBuilder sb=new StringBuilder();for(int i=0;i<s.length();i++){int b=-1;for(int c=0;c<26;c++)if(cnt[c]>0&&val[c]<=i&&(b==-1||cnt[c]>cnt[b]))b=c;if(b==-1){System.out.println("IMPOSSIBLE");return;}sb.append((char)('a'+b));cnt[b]--;val[b]=i+k;}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;int k;if(!(cin>>s>>k))return 0;if(k<=1){cout<<s<<"\\n";return 0;}int cnt[26]={},val[26]={};for(char c:s)cnt[c-'a']++;string o;for(int i=0;i<(int)s.size();i++){int b=-1;for(int c=0;c<26;c++)if(cnt[c]>0&&val[c]<=i&&(b==-1||cnt[c]>cnt[b]))b=c;if(b==-1){cout<<"IMPOSSIBLE\\n";return 0;}o.push_back('a'+b);cnt[b]--;val[b]=i+k;}cout<<o<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005],o[100005];\nint main(void){int k;if(scanf("%100000s%d",s,&k)!=2)return 0;if(k<=1){puts(s);return 0;}int cnt[26]={},val[26]={},n=strlen(s);for(int i=0;i<n;i++)cnt[s[i]-'a']++;for(int i=0;i<n;i++){int b=-1;for(int c=0;c<26;c++)if(cnt[c]>0&&val[c]<=i&&(b==-1||cnt[c]>cnt[b]))b=c;if(b==-1){puts("IMPOSSIBLE");return 0;}o[i]='a'+b;cnt[b]--;val[b]=i+k;}o[n]=0;puts(o);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'rearrange-string-k-distance-apart', title: 'Rearrange String k Distance Apart',
    description: 'Rearrange s so identical characters are at distance at least k (greedily picking highest-frequency available, ties to smallest letter), or IMPOSSIBLE.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Rearranged string or IMPOSSIBLE.', constraints: '1 <= s.length <= 10^5\n0 <= k <= s.length',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+k', 'i+k-1'),
      java: rs.java.replace('i+k', 'i+k-1'),
      cpp: rs.cpp.replace('i+k', 'i+k-1'),
      c: rs.c.replace('i+k', 'i+k-1'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['abcabc keeps distance 3.', 'Cannot place 3 a\'s with k=3 -> IMPOSSIBLE.'],
  }));
}

// 7. reconstruct-a-2-row-binary-matrix
{
  const solve = (u, l, cs) => {
    const n = cs.length, r0 = Array(n).fill(0), r1 = Array(n).fill(0);
    for (let i = 0; i < n; i++) if (cs[i] === 2) { r0[i] = r1[i] = 1; u--; l--; }
    for (let i = 0; i < n; i++) if (cs[i] === 1) {
      if (u > 0) { r0[i] = 1; u--; } else { r1[i] = 1; l--; }
    }
    if (u !== 0 || l !== 0) return 'IMPOSSIBLE';
    return `${r0.join(' ')}\n${r1.join(' ')}`;
  };
  const cases = [[2, 1, [1, 1, 1]], [2, 3, [2, 2, 1, 1]], [2, 2, [1, 1]], [5, 5, [2, 1, 2, 0, 1, 0, 1, 2, 0, 1]]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(8), cs = Array.from({ length: n }, () => rnd(3));
    const tot = cs.reduce((a, b) => a + b, 0);
    const u = rnd(tot + 1), l = tot - u;
    cases.push([u, l, cs]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nu,l,n=d[0],d[1],d[2];cs=d[3:3+n];r0=[0]*n;r1=[0]*n\nfor i,x in enumerate(cs):\n    if x==2:r0[i]=r1[i]=1;u-=1;l-=1\nfor i,x in enumerate(cs):\n    if x==1:\n        if u>0:r0[i]=1;u-=1\n        else:r1[i]=1;l-=1\nif u!=0 or l!=0:print('IMPOSSIBLE')\nelse:print(' '.join(map(str,r0)));print(' '.join(map(str,r1)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int u=sc.nextInt(),l=sc.nextInt(),n=sc.nextInt();int[]cs=new int[n],r0=new int[n],r1=new int[n];for(int i=0;i<n;i++){cs[i]=sc.nextInt();if(cs[i]==2){r0[i]=r1[i]=1;u--;l--;}}for(int i=0;i<n;i++)if(cs[i]==1){if(u>0){r0[i]=1;u--;}else{r1[i]=1;l--;}}if(u!=0||l!=0){System.out.println("IMPOSSIBLE");return;}StringBuilder a=new StringBuilder(),b=new StringBuilder();for(int i=0;i<n;i++){if(i>0){a.append(' ');b.append(' ');}a.append(r0[i]);b.append(r1[i]);}System.out.println(a+"\\n"+b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int u,l,n;if(!(cin>>u>>l>>n))return 0;vector<int>cs(n),r0(n,0),r1(n,0);for(int i=0;i<n;i++){cin>>cs[i];if(cs[i]==2){r0[i]=r1[i]=1;u--;l--;}}for(int i=0;i<n;i++)if(cs[i]==1){if(u>0){r0[i]=1;u--;}else{r1[i]=1;l--;}}if(u!=0||l!=0){cout<<"IMPOSSIBLE\\n";return 0;}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<r0[i];}cout<<"\\n";for(int i=0;i<n;i++){if(i)cout<<' ';cout<<r1[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint cs[100005],r0[100005],r1[100005];\nint main(void){int u,l,n;if(scanf("%d%d%d",&u,&l,&n)!=3)return 0;for(int i=0;i<n;i++){scanf("%d",cs+i);if(cs[i]==2){r0[i]=r1[i]=1;u--;l--;}}for(int i=0;i<n;i++)if(cs[i]==1){if(u>0){r0[i]=1;u--;}else{r1[i]=1;l--;}}if(u!=0||l!=0){puts("IMPOSSIBLE");return 0;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",r0[i]);}putchar(10);for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",r1[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'reconstruct-a-2-row-binary-matrix', title: 'Reconstruct a 2-Row Binary Matrix',
    description: 'Reconstruct a 2 x n binary matrix with row sums upper and lower and column sums colsum (preferring upper row first for colsum=1), or IMPOSSIBLE.',
    inputFormat: 'Line 1: upper. Line 2: lower. Line 3: n. Line 4: colsum.', outputFormat: '2 lines of n integers, or IMPOSSIBLE.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('u!=0 or l!=0', 'u<0 or l<0'),
      java: rs.java.replace('u!=0||l!=0', 'u<0||l<0'),
      cpp: rs.cpp.replace('u!=0||l!=0', 'u<0||l<0'),
      c: rs.c.replace('u!=0||l!=0', 'u<0||l<0'),
    },
    pairs: cases, makeCase: ([u, l, cs]) => ({ input: `${u}\n${l}\n${cs.length}\n${cs.join(' ')}\n`, output: solve(u, l, cs) }),
    explanations: ['[1,1,0] and [0,0,1].', 'Total sum 6 > 2+3=5 -> IMPOSSIBLE.'],
  }));
}

// 8. reduce-array-size-to-the-half
{
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    const fs = [...mp.values()].sort((x, y) => y - x);
    let rem = 0, ans = 0;
    for (const f of fs) { rem += f; ans++; if (rem * 2 >= a.length) return String(ans); }
    return String(ans);
  };
  const cases = [[3, 3, 3, 3, 5, 5, 5, 2, 2, 7], [7, 7, 7, 7, 7, 7], [1, 2, 3, 4]];
  for (let i = 0; i < 17; i++) {
    const n = 2 * (1 + rnd(6));
    cases.push(Array.from({ length: n }, () => 1 + rnd(6)));
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];fs=sorted(Counter(a).values(),reverse=True)\nr=ans=0\nfor f in fs:\n    r+=f;ans+=1\n    if r*2>=n:print(ans);break\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++)mp.merge(sc.nextInt(),1,Integer::sum);List<Integer>fs=new ArrayList<>(mp.values());fs.sort(Collections.reverseOrder());int r=0,ans=0;for(int f:fs){r+=f;ans++;if(r*2>=n){System.out.println(ans);return;}}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;mp[x]++;}vector<int>fs;for(auto&p:mp)fs.push_back(p.second);sort(fs.rbegin(),fs.rend());int r=0,ans=0;for(int f:fs){r+=f;ans++;if(r*2>=n){cout<<ans<<"\\n";return 0;}}return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cnt[100005];\nint cmp(const void*a,const void*b){return *(int*)b-*(int*)a;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);cnt[x]++;}qsort(cnt,100001,sizeof(int),cmp);int r=0,ans=0;for(int i=0;i<100001;i++){r+=cnt[i];ans++;if(r*2>=n){printf("%d\\n",ans);return 0;}}return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'reduce-array-size-to-the-half', title: 'Reduce Array Size to The Half',
    description: 'Return the minimum size of a set of integers whose occurrences removed from arr leave at most half the elements.',
    inputFormat: 'Line 1: n (even). Line 2: arr.', outputFormat: 'Single integer.', constraints: '2 <= arr.length <= 10^5\n1 <= arr[i] <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r*2>=n', 'r*2>n'),
      java: rs.java.replace('r*2>=n', 'r*2>n'),
      cpp: rs.cpp.replace('r*2>=n', 'r*2>n'),
      c: rs.c.replace('r*2>=n', 'r*2>n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Remove 3 and 5 (7 elements >= 5) -> 2.', 'Remove 7 -> 1.'],
  }));
}

// 9. reformat-the-string
{
  const solve = (s) => {
    const L = [], D = [];
    for (const c of s) if (c >= '0' && c <= '9') D.push(c); else L.push(c);
    if (Math.abs(L.length - D.length) > 1) return 'IMPOSSIBLE';
    const A = D.length >= L.length ? D : L;
    const B = D.length >= L.length ? L : D;
    let out = '';
    for (let i = 0; i < B.length; i++) out += A[i] + B[i];
    if (A.length > B.length) out += A[A.length - 1];
    return out;
  };
  const cases = ['a0b1c2', 'leetcode', '1229857369', 'covid2019', 'ab123', 'aa1b'];
  for (let i = 0; i < 15; i++) {
    const ch = 'abc0123';
    cases.push(Array.from({ length: 2 + rnd(10) }, () => ch[rnd(ch.length)]).join(''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\nL=[c for c in s if c.isalpha()];D=[c for c in s if c.isdigit()]\nif abs(len(L)-len(D))>1:print('IMPOSSIBLE');sys.exit(0)\nA,B=(D,L) if len(D)>=len(L) else (L,D)\no=''.join(A[i]+B[i] for i in range(len(B)))+(A[-1] if len(A)>len(B) else '')\nprint(o)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();StringBuilder l=new StringBuilder(),d=new StringBuilder();for(char c:s.toCharArray())if(Character.isDigit(c))d.append(c);else l.append(c);if(Math.abs(l.length()-d.length())>1){System.out.println("IMPOSSIBLE");return;}StringBuilder a=d.length()>=l.length()?d:l,b=d.length()>=l.length()?l:d,o=new StringBuilder();for(int i=0;i<b.length();i++){o.append(a.charAt(i)).append(b.charAt(i));}if(a.length()>b.length())o.append(a.charAt(a.length()-1));System.out.println(o);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <cctype>\n#include <cstdlib>\nusing namespace std;\nint main(){string s,l,d;if(!(cin>>s))return 0;for(char c:s)if(isdigit(c))d.push_back(c);else l.push_back(c);if(abs((int)l.size()-(int)d.size())>1){cout<<"IMPOSSIBLE\\n";return 0;}string&a=d.size()>=l.size()?d:l,&b=d.size()>=l.size()?l:d,o;for(int i=0;i<(int)b.size();i++){o.push_back(a[i]);o.push_back(b[i]);}if(a.size()>b.size())o.push_back(a.back());cout<<o<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\n#include <stdlib.h>\nint main(void){char s[505],l[505],d[505];int nl=0,nd=0;if(scanf("%504s",s)!=1)return 0;for(int i=0;s[i];i++)if(isdigit(s[i]))d[nd++]=s[i];else l[nl++]=s[i];if(abs(nl-nd)>1){puts("IMPOSSIBLE");return 0;}char*a=nd>=nl?d:l,*b=nd>=nl?l:d;int na=nd>=nl?nd:nl,nb=nd>=nl?nl:nd;for(int i=0;i<nb;i++){putchar(a[i]);putchar(b[i]);}if(na>nb)putchar(a[na-1]);putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'reformat-the-string', title: 'Reformat The String',
    description: 'Interleave letters and digits of s (digits first if equal count) so no two adjacent characters have the same type, or IMPOSSIBLE.',
    inputFormat: 'Single string s.', outputFormat: 'Reformatted string or IMPOSSIBLE.', constraints: '1 <= s.length <= 500',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>1', '>2'),
      java: rs.java.replace('>1', '>2'),
      cpp: rs.cpp.replace('>1', '>2'),
      c: rs.c.replace('>1', '>2'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['0a1b2c alternates digits and letters.', 'Only letters -> IMPOSSIBLE.'],
  }));
}

// 10. remove-all-adjacent-duplicates-in-string
{
  const solve = (s) => {
    const st = [];
    for (const c of s) if (st.length && st[st.length - 1] === c) st.pop(); else st.push(c);
    return st.length ? st.join('') : 'EMPTY';
  };
  const cases = ['abbaca', 'azxxzy', 'abba', 'a'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 'abcde'[rnd(5)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();st=[]\nfor c in s:\n    if st and st[-1]==c:st.pop()\n    else:st.append(c)\nprint(''.join(st) if st else 'EMPTY')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();StringBuilder sb=new StringBuilder();for(char c:s.toCharArray()){int n=sb.length();if(n>0&&sb.charAt(n-1)==c)sb.deleteCharAt(n-1);else sb.append(c);}System.out.println(sb.length()==0?"EMPTY":sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,st;if(!(cin>>s))return 0;for(char c:s)if(!st.empty()&&st.back()==c)st.pop_back();else st.push_back(c);cout<<(st.empty()?"EMPTY":st)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005],st[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int top=0;for(int i=0;s[i];i++)if(top&&st[top-1]==s[i])top--;else st[top++]=s[i];st[top]=0;puts(top?st:"EMPTY");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'remove-all-adjacent-duplicates-in-string', title: 'Remove All Adjacent Duplicates In String',
    description: 'Repeatedly remove adjacent pairs of identical letters from s until no more exist; return EMPTY if empty.',
    inputFormat: 'Single string s.', outputFormat: 'Final string or EMPTY.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('st.pop()', 'pass'),
      java: rs.java.replace('sb.deleteCharAt(n-1);', ''),
      cpp: rs.cpp.replace('st.pop_back();', ''),
      c: rs.c.replace('top--;', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['abbaca -> aaca -> ca.', 'azxxzy -> azzy -> ay.'],
  }));
}

// 11. remove-all-adjacent-duplicates-in-string-ii
{
  const solve = (s, k) => {
    const st = [];
    for (const c of s) {
      if (st.length && st[st.length - 1][0] === c) {
        st[st.length - 1][1]++;
        if (st[st.length - 1][1] === k) st.pop();
      } else st.push([c, 1]);
    }
    const out = st.map(([c, cnt]) => c.repeat(cnt)).join('');
    return out || 'EMPTY';
  };
  const cases = [['abcd', 2], ['deeedbbcccbdaa', 3], ['pbbcggttciiippooaais', 2], ['aabb', 2]];
  for (let i = 0; i < 16; i++) cases.push([Array.from({ length: 4 + rnd(12) }, () => 'abcd'[rnd(4)]).join(''), 2 + rnd(3)]);
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns,k=d[0],int(d[1]);st=[]\nfor c in s:\n    if st and st[-1][0]==c:\n        st[-1][1]+=1\n        if st[-1][1]==k:st.pop()\n    else:st.append([c,1])\no=''.join(c*n for c,n in st)\nprint(o if o else 'EMPTY')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int k=sc.nextInt();List<int[]>st=new ArrayList<>();for(char c:s.toCharArray()){int n=st.size();if(n>0&&st.get(n-1)[0]==c){if(++st.get(n-1)[1]==k)st.remove(n-1);}else st.add(new int[]{c,1});}StringBuilder sb=new StringBuilder();for(var p:st)for(int i=0;i<p[1];i++)sb.append((char)p[0]);System.out.println(sb.length()==0?"EMPTY":sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string s;int k;if(!(cin>>s>>k))return 0;vector<pair<char,int>>st;for(char c:s){if(!st.empty()&&st.back().first==c){if(++st.back().second==k)st.pop_back();}else st.push_back({c,1});}string o;for(auto&p:st)o.append(p.second,p.first);cout<<(o.empty()?"EMPTY":o)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005],sc0[100005];int sn[100005];\nint main(void){int k;if(scanf("%100000s%d",s,&k)!=2)return 0;int top=0;for(int i=0;s[i];i++){if(top&&sc0[top-1]==s[i]){if(++sn[top-1]==k)top--;}else{sc0[top]=s[i];sn[top++]=1;}}if(!top)puts("EMPTY");else{for(int i=0;i<top;i++)for(int j=0;j<sn[i];j++)putchar(sc0[i]);putchar(10);}return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'remove-all-adjacent-duplicates-in-string-ii', title: 'Remove All Adjacent Duplicates in String II',
    description: 'Repeatedly remove k adjacent equal letters from s; return EMPTY if empty.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Final string or EMPTY.', constraints: '1 <= s.length <= 10^5\n2 <= k <= 10^4',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==k', '==k+1'),
      java: rs.java.replace('==k', '==k+1'),
      cpp: rs.cpp.replace('==k', '==k+1'),
      c: rs.c.replace('==k', '==k+1'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['No adjacent duplicates -> abcd.', 'Repeatedly removing triples leaves aa.'],
  }));
}

// 12. remove-all-occurrences-of-a-substring
{
  const solve = (s, part) => {
    let cur = s;
    while (cur.includes(part)) cur = cur.replace(part, '');
    return cur || 'EMPTY';
  };
  const cases = [['daabcbaabcbc', 'abc'], ['axxxxyyyyb', 'xy'], ['abab', 'ab']];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 6 + rnd(12) }, () => 'abc'[rnd(3)]).join(''), 'ab']);
  const rs = {
    python: `import sys\ns,p=sys.stdin.read().split()\nst=[];m=len(p)\nfor c in s:\n    st.append(c)\n    if len(st)>=m and ''.join(st[-m:])==p:del st[-m:]\nprint(''.join(st) if st else 'EMPTY')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),p=sc.next();StringBuilder sb=new StringBuilder();int m=p.length();for(char c:s.toCharArray()){sb.append(c);if(sb.length()>=m&&sb.substring(sb.length()-m).equals(p))sb.setLength(sb.length()-m);}System.out.println(sb.length()==0?"EMPTY":sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,p,st;if(!(cin>>s>>p))return 0;int m=p.size();for(char c:s){st.push_back(c);if((int)st.size()>=m&&st.compare(st.size()-m,m,p)==0)st.resize(st.size()-m);}cout<<(st.empty()?"EMPTY":st)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[1005],p[1005],st[1005];\nint main(void){if(scanf("%1004s%1004s",s,p)!=2)return 0;int m=strlen(p),top=0;for(int i=0;s[i];i++){st[top++]=s[i];if(top>=m&&memcmp(st+top-m,p,m)==0)top-=m;}st[top]=0;puts(top?st:"EMPTY");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'remove-all-occurrences-of-a-substring', title: 'Remove All Occurrences of a Substring',
    description: 'Repeatedly remove the leftmost occurrence of part from s until none remain; return EMPTY if empty.',
    inputFormat: 'Line 1: s. Line 2: part.', outputFormat: 'Final string or EMPTY.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('del st[-m:]', 'pass'),
      java: rs.java.replace('sb.setLength(sb.length()-m);', ''),
      cpp: rs.cpp.replace('st.resize(st.size()-m);', ''),
      c: rs.c.replace('top-=m;', ''),
    },
    pairs: cases, makeCase: ([s, p]) => ({ input: `${s}\n${p}\n`, output: solve(s, p) }),
    explanations: ['daabcbaabcbc -> dab.', 'axxxxyyyyb -> ab.'],
  }));
}

// 13. remove-colored-pieces-if-both-neighbors-are-the-same-color
{
  const solve = (s) => {
    let a = 0, b = 0;
    for (let i = 1; i + 1 < s.length; i++) {
      if (s[i - 1] === s[i] && s[i] === s[i + 1]) {
        if (s[i] === 'A') a++; else b++;
      }
    }
    return a > b ? 'true' : 'false';
  };
  const cases = ['AAABABB', 'AA', 'ABBBBBBBAAA', 'AAAABBB'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => 'AB'[rnd(2)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();a=b=0\nfor i in range(1,len(s)-1):\n    if s[i-1]==s[i]==s[i+1]:\n        if s[i]=='A':a+=1\n        else:b+=1\nprint('true' if a>b else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int a=0,b=0;for(int i=1;i+1<s.length();i++)if(s.charAt(i-1)==s.charAt(i)&&s.charAt(i)==s.charAt(i+1)){if(s.charAt(i)=='A')a++;else b++;}System.out.println(a>b?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int a=0,b=0;for(int i=1;i+1<(int)s.size();i++)if(s[i-1]==s[i]&&s[i]==s[i+1]){if(s[i]=='A')a++;else b++;}cout<<(a>b?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int n=strlen(s),a=0,b=0;for(int i=1;i+1<n;i++)if(s[i-1]==s[i]&&s[i]==s[i+1]){if(s[i]=='A')a++;else b++;}puts(a>b?"true":"false");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'remove-colored-pieces-if-both-neighbors-are-the-same-color', title: 'Remove Colored Pieces if Both Neighbors are the Same Color',
    description: 'Alice removes A flanked by A, Bob removes B flanked by B. Alice moves first; return true if Alice wins.',
    inputFormat: 'Single string colors of A and B.', outputFormat: 'true or false.', constraints: '1 <= colors.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a>b', 'a>=b'),
      java: rs.java.replace('a>b', 'a>=b'),
      cpp: rs.cpp.replace('a>b', 'a>=b'),
      c: rs.c.replace('a>b', 'a>=b'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Alice has 2 moves, Bob 1 -> true.', 'Alice has 0 moves -> false.'],
  }));
}

// 14. remove-digit-from-number-to-maximize-result
{
  const solve = (s, d) => {
    let best = '';
    for (let i = 0; i < s.length; i++) if (s[i] === d) {
      const cand = s.slice(0, i) + s.slice(i + 1);
      if (cand > best) best = cand;
    }
    return best;
  };
  const cases = [['123', '3'], ['1231', '1'], ['551', '5']];
  for (let i = 0; i < 17; i++) {
    const s = Array.from({ length: 3 + rnd(10) }, () => String(1 + rnd(5))).join('');
    cases.push([s, s[rnd(s.length)]]);
  }
  const rs = {
    python: `import sys\ns,d=sys.stdin.read().split()\nprint(max(s[:i]+s[i+1:] for i,c in enumerate(s) if c==d))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),d=sc.next(),best="";for(int i=0;i<s.length();i++)if(s.charAt(i)==d.charAt(0)){String c=s.substring(0,i)+s.substring(i+1);if(c.compareTo(best)>0)best=c;}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;char d;if(!(cin>>s>>d))return 0;string best;for(int i=0;i<(int)s.size();i++)if(s[i]==d){string c=s.substr(0,i)+s.substr(i+1);if(c>best)best=c;}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[105],best[105],cur[105];\nint main(void){char d[4];if(scanf("%104s%3s",s,d)!=2)return 0;int n=strlen(s);best[0]=0;for(int i=0;i<n;i++)if(s[i]==d[0]){int k=0;for(int j=0;j<n;j++)if(j!=i)cur[k++]=s[j];cur[k]=0;if(strcmp(cur,best)>0)strcpy(best,cur);}puts(best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'remove-digit-from-number-to-maximize-result', title: 'Remove Digit From Number to Maximize Result',
    description: 'Remove exactly one occurrence of digit from number to maximize the resulting numeric string.',
    inputFormat: 'Line 1: number. Line 2: digit.', outputFormat: 'Resulting string.', constraints: '2 <= number.length <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(', 'min('),
      java: rs.java.replace('>0', '<0'),
      cpp: rs.cpp.replace('c>best', 'best.empty()||c<best'),
      c: rs.c.replace('>0', '<0'),
    },
    pairs: cases, makeCase: ([s, d]) => ({ input: `${s}\n${d}\n`, output: solve(s, d) }),
    explanations: ['123 -> 12.', '1231 -> 231 > 123.'],
  }));
}

// 15. remove-duplicate-letters
{
  const solve = (s) => {
    const last = {}, seen = new Set(), st = [];
    for (let i = 0; i < s.length; i++) last[s[i]] = i;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (seen.has(c)) continue;
      while (st.length && st[st.length - 1] > c && last[st[st.length - 1]] > i) seen.delete(st.pop());
      st.push(c); seen.add(c);
    }
    return st.join('');
  };
  const cases = ['bcabc', 'cbacdcbc', 'ecbacba', 'abacb'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 4 + rnd(12) }, () => 'abcde'[rnd(5)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();last={c:i for i,c in enumerate(s)};seen=set();st=[]\nfor i,c in enumerate(s):\n    if c in seen:continue\n    while st and st[-1]>c and last[st[-1]]>i:seen.remove(st.pop())\n    st.append(c);seen.add(c)\nprint(''.join(st))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]last=new int[26];for(int i=0;i<s.length();i++)last[s.charAt(i)-'a']=i;boolean[]seen=new boolean[26];StringBuilder st=new StringBuilder();for(int i=0;i<s.length();i++){char c=s.charAt(i);if(seen[c-'a'])continue;while(st.length()>0&&st.charAt(st.length()-1)>c&&last[st.charAt(st.length()-1)-'a']>i){seen[st.charAt(st.length()-1)-'a']=false;st.deleteCharAt(st.length()-1);}st.append(c);seen[c-'a']=true;}System.out.println(st);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,st;if(!(cin>>s))return 0;int last[26]={},seen[26]={};for(int i=0;i<(int)s.size();i++)last[s[i]-'a']=i;for(int i=0;i<(int)s.size();i++){char c=s[i];if(seen[c-'a'])continue;while(!st.empty()&&st.back()>c&&last[st.back()-'a']>i){seen[st.back()-'a']=0;st.pop_back();}st.push_back(c);seen[c-'a']=1;}cout<<st<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[10005],st[32];\nint main(void){if(scanf("%10000s",s)!=1)return 0;int last[26]={},seen[26]={},top=0;for(int i=0;s[i];i++)last[s[i]-'a']=i;for(int i=0;s[i];i++){char c=s[i];if(seen[c-'a'])continue;while(top&&st[top-1]>c&&last[st[top-1]-'a']>i)seen[st[--top]-'a']=0;st[top++]=c;seen[c-'a']=1;}st[top]=0;puts(st);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'remove-duplicate-letters', title: 'Remove Duplicate Letters',
    description: 'Remove duplicate letters so every letter appears once and the result is the lexicographically smallest subsequence.',
    inputFormat: 'Single string s.', outputFormat: 'Resulting string.', constraints: '1 <= s.length <= 10^4',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and last[st[-1]]>i', ''),
      java: rs.java.replace("&&last[st.charAt(st.length()-1)-'a']>i", ''),
      cpp: rs.cpp.replace("&&last[st.back()-'a']>i", ''),
      c: rs.c.replace("&&last[st[top-1]-'a']>i", ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['bcabc -> abc.', 'cbacdcbc -> acdb.'],
  }));
}

// 16. remove-k-digits
{
  const solve = (num, k) => {
    const st = [];
    for (const c of num) {
      while (k > 0 && st.length && st[st.length - 1] > c) { st.pop(); k--; }
      st.push(c);
    }
    while (k > 0 && st.length) { st.pop(); k--; }
    let i = 0;
    while (i < st.length && st[i] === '0') i++;
    return i === st.length ? '0' : st.slice(i).join('');
  };
  const cases = [['1432219', 3], ['10200', 1], ['10', 2], ['9', 1], ['112', 1]];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(10), s = String(1 + rnd(9)) + Array.from({ length: n - 1 }, () => String(rnd(10))).join('');
    cases.push([s, 1 + rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns,k=d[0],int(d[1]);st=[]\nfor c in s:\n    while k>0 and st and st[-1]>c:st.pop();k-=1\n    st.append(c)\nif k>0:st=st[:-k]\nprint(''.join(st).lstrip('0') or '0')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int k=sc.nextInt();StringBuilder st=new StringBuilder();for(char c:s.toCharArray()){while(k>0&&st.length()>0&&st.charAt(st.length()-1)>c){st.deleteCharAt(st.length()-1);k--;}st.append(c);}if(k>0)st.setLength(Math.max(0,st.length()-k));int i=0;while(i<st.length()&&st.charAt(i)=='0')i++;System.out.println(i==st.length()?"0":st.substring(i));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,st;int k;if(!(cin>>s>>k))return 0;for(char c:s){while(k>0&&!st.empty()&&st.back()>c){st.pop_back();k--;}st.push_back(c);}while(k>0&&!st.empty()){st.pop_back();k--;}int i=0;while(i<(int)st.size()&&st[i]=='0')i++;cout<<(i==(int)st.size()?"0":st.substr(i))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005],st[100005];\nint main(void){int k;if(scanf("%100000s%d",s,&k)!=2)return 0;int top=0;for(int i=0;s[i];i++){while(k>0&&top&&st[top-1]>s[i]){top--;k--;}st[top++]=s[i];}while(k>0&&top){top--;k--;}st[top]=0;int i=0;while(i<top&&st[i]=='0')i++;puts(i==top?"0":st+i);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'remove-k-digits', title: 'Remove K Digits',
    description: 'Remove k digits from num so the remaining integer is as small as possible (strip leading zeroes).',
    inputFormat: 'Line 1: num. Line 2: k.', outputFormat: 'Resulting integer string.', constraints: '1 <= k <= num.length <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("st=st[:-k]", "pass"),
      java: rs.java.replace('if(k>0)st.setLength(Math.max(0,st.length()-k));', ''),
      cpp: rs.cpp.replace('while(k>0&&!st.empty()){st.pop_back();k--;}', ''),
      c: rs.c.replace('while(k>0&&top){top--;k--;}', ''),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['1432219 removing 4,3,2 -> 1219.', '10200 removing 1 -> 200.'],
  }));
}

// 17. remove-outermost-parentheses
{
  const solve = (s) => {
    let d = 0, out = '';
    for (const c of s) {
      if (c === '(') { if (d > 0) out += c; d++; }
      else { d--; if (d > 0) out += c; }
    }
    return out || 'EMPTY';
  };
  const cases = ['(()())(())', '(()())(())(()(()))', '()()'];
  for (let i = 0; i < 17; i++) {
    let s = '', d = 0, n = 4 + rnd(8);
    for (let k = 0; k < n; k++) {
      if (d === 0) { s += '('; d++; }
      else if (rnd(2)) { s += '('; d++; } else { s += ')'; d--; }
    }
    while (d > 0) { s += ')'; d--; }
    cases.push(s);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();d=0;o=[]\nfor c in s:\n    if c=='(':\n        if d>0:o.append(c)\n        d+=1\n    else:\n        d-=1\n        if d>0:o.append(c)\nprint(''.join(o) if o else 'EMPTY')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int d=0;StringBuilder sb=new StringBuilder();for(char c:s.toCharArray()){if(c=='('){if(d++>0)sb.append(c);}else{if(--d>0)sb.append(c);}}System.out.println(sb.length()==0?"EMPTY":sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,o;if(!(cin>>s))return 0;int d=0;for(char c:s){if(c=='('){if(d++>0)o.push_back(c);}else{if(--d>0)o.push_back(c);}}cout<<(o.empty()?"EMPTY":o)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005],o[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int d=0,k=0;for(int i=0;s[i];i++){if(s[i]=='('){if(d++>0)o[k++]=s[i];}else{if(--d>0)o[k++]=s[i];}}o[k]=0;puts(k?o:"EMPTY");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'remove-outermost-parentheses', title: 'Remove Outermost Parentheses',
    description: 'Remove the outermost parentheses of every primitive valid parentheses substring in s; return EMPTY if empty.',
    inputFormat: 'Single valid parentheses string s.', outputFormat: 'Resulting string or EMPTY.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('d>0', 'd>1'),
      java: rs.java.replace('d++>0', 'd++>1'),
      cpp: rs.cpp.replace('d++>0', 'd++>1'),
      c: rs.c.replace('d++>0', 'd++>1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['(()())(()) -> ()()().', '()() -> EMPTY.'],
  }));
}

// 18. remove-stones-to-minimize-the-total
{
  const solve = (a, k) => {
    const h = [...a];
    for (let t = 0; t < k; t++) {
      let mx = 0;
      for (let i = 1; i < h.length; i++) if (h[i] > h[mx]) mx = i;
      h[mx] = h[mx] - Math.floor(h[mx] / 2);
    }
    return String(h.reduce((x, y) => x + y, 0));
  };
  const cases = [[[5, 4, 9], 2], [[4, 3, 6, 7], 3]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 2 + rnd(8) }, () => 1 + rnd(50)), 1 + rnd(10)]);
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=[-x for x in d[1:1+n]];k=d[1+n];heapq.heapify(a)\nfor _ in range(k):\n    x=-heapq.heappop(a);heapq.heappush(a,-(x-x//2))\nprint(-sum(a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();PriorityQueue<Integer>pq=new PriorityQueue<>(Collections.reverseOrder());for(int i=0;i<n;i++)pq.add(sc.nextInt());int k=sc.nextInt();while(k-->0){int x=pq.poll();pq.add(x-x/2);}long s=0;for(int x:pq)s+=x;System.out.println(s);}}\n`,
    cpp: `#include <iostream>\n#include <queue>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;priority_queue<int>pq;for(int i=0;i<n;i++){int x;cin>>x;pq.push(x);}int k;cin>>k;while(k--){int x=pq.top();pq.pop();pq.push(x-x/2);}long long s=0;while(!pq.empty()){s+=pq.top();pq.pop();}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint h[100005];\nvoid push(int*sz,int v){int i=(*sz)++;while(i>0){int p=(i-1)/2;if(h[p]>=v)break;h[i]=h[p];i=p;}h[i]=v;}\nint pop(int*sz){int r=h[0],v=h[--(*sz)],i=0;while(2*i+1<*sz){int c=2*i+1;if(c+1<*sz&&h[c+1]>h[c])c++;if(v>=h[c])break;h[i]=h[c];i=c;}h[i]=v;return r;}\nint main(void){int n,sz=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);push(&sz,x);}int k;scanf("%d",&k);while(k--){int x=pop(&sz);push(&sz,x-x/2);}long long s=0;for(int i=0;i<sz;i++)s+=h[i];printf("%lld\\n",s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'remove-stones-to-minimize-the-total', title: 'Remove Stones to Minimize the Total',
    description: 'Perform k operations choosing a pile and removing floor(piles[i] / 2) stones; return minimum total remaining stones.',
    inputFormat: 'Line 1: n. Line 2: piles. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= piles.length <= 10^5\n1 <= k <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x-x//2', 'x//2'),
      java: rs.java.replace('x-x/2', 'x/2'),
      cpp: rs.cpp.replace('x-x/2', 'x/2'),
      c: rs.c.replace('x-x/2', 'x/2'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['9->5, 5->3 gives 5+4+3 = 12.', '7->4, 6->3, 4->2 gives 12.'],
  }));
}

// 19. removing-minimum-and-maximum-from-array
{
  const solve = (a) => {
    const n = a.length;
    let mn = 0, mx = 0;
    for (let i = 1; i < n; i++) { if (a[i] < a[mn]) mn = i; if (a[i] > a[mx]) mx = i; }
    const l = Math.min(mn, mx), r = Math.max(mn, mx);
    return String(Math.min(r + 1, n - l, l + 1 + n - r));
  };
  const cases = [[2, 10, 7, 5, 4, 1, 8, 6], [0, -4, 19, 1, 8, -2, -3, 5], [101]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), a = Array.from({ length: n }, (_, k) => k * 3 + rnd(3));
    a.sort(() => rnd(3) - 1);
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];i=a.index(min(a));j=a.index(max(a));l,r=min(i,j),max(i,j)\nprint(min(r+1,n-l,l+1+n-r))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int mn=0,mx=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();if(a[i]<a[mn])mn=i;if(a[i]>a[mx])mx=i;}int l=Math.min(mn,mx),r=Math.max(mn,mx);System.out.println(Math.min(r+1,Math.min(n-l,l+1+n-r)));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);int mn=0,mx=0;for(int i=0;i<n;i++){cin>>a[i];if(a[i]<a[mn])mn=i;if(a[i]>a[mx])mx=i;}int l=min(mn,mx),r=max(mn,mx);cout<<min({r+1,n-l,l+1+n-r})<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,mn=0,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]<a[mn])mn=i;if(a[i]>a[mx])mx=i;}int l=mn<mx?mn:mx,r=mn>mx?mn:mx,x=r+1,y=n-l,z=l+1+n-r,m=x<y?x:y;if(z<m)m=z;printf("%d\\n",m);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'removing-minimum-and-maximum-from-array', title: 'Removing Minimum and Maximum From Array',
    description: 'Return the minimum number of front/back deletions required to remove both the minimum and maximum elements from distinct array nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(r+1,n-l,l+1+n-r)', 'min(r+1,n-l)'),
      java: rs.java.replace('Math.min(n-l,l+1+n-r)', 'n-l'),
      cpp: rs.cpp.replace('min({r+1,n-l,l+1+n-r})', 'min(r+1,n-l)'),
      c: rs.c.replace('if(z<m)m=z;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 from front + 3 from back = 5.', '1 from front + 2 from back = 3.'],
  }));
}

// 20. removing-minimum-number-of-magic-beans
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    const tot = s.reduce((x, y) => x + BigInt(y), 0n);
    let best = tot;
    for (let i = 0; i < s.length; i++) {
      const keep = BigInt(s[i]) * BigInt(s.length - i);
      if (tot - keep < best) best = tot - keep;
    }
    return String(best);
  };
  const cases = [[4, 1, 6, 5], [2, 10, 3, 2], [5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);tot=sum(a)\nprint(tot-max(a[i]*(n-i) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];long tot=0;for(int i=0;i<n;i++){a[i]=sc.nextLong();tot+=a[i];}Arrays.sort(a);long mx=0;for(int i=0;i<n;i++)mx=Math.max(mx,a[i]*(n-i));System.out.println(tot-mx);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);long long tot=0;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}sort(a.begin(),a.end());long long mx=0;for(int i=0;i<n;i++)mx=max(mx,a[i]*(n-i));cout<<tot-mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d>0?1:(d<0?-1:0);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long tot=0;for(int i=0;i<n;i++){scanf("%lld",a+i);tot+=a[i];}qsort(a,n,sizeof(long long),cmp);long long mx=0;for(int i=0;i<n;i++){long long k=a[i]*(n-i);if(k>mx)mx=k;}printf("%lld\\n",tot-mx);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'removing-minimum-number-of-magic-beans', title: 'Removing Minimum Number of Magic Beans',
    description: 'Remove the minimum number of beans from bags so all remaining non-empty bags have equal bean counts.',
    inputFormat: 'Line 1: n. Line 2: beans.', outputFormat: 'Single integer.', constraints: '1 <= beans.length <= 10^5\n1 <= beans[i] <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-i', 'n-i-1'),
      java: rs.java.replace('n-i', 'n-i-1'),
      cpp: rs.cpp.replace('n-i', 'n-i-1'),
      c: rs.c.replace('n-i', 'n-i-1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Reduce all to 4 (empty 1) -> remove 4.', 'Reduce all to 2 (remove 10) -> remove 7.'],
  }));
}

// 21. removing-stars-from-a-string
{
  const solve = (s) => {
    const st = [];
    for (const c of s) if (c === '*') st.pop(); else st.push(c);
    return st.length ? st.join('') : 'EMPTY';
  };
  const cases = ['leet**cod*e', 'erase*****', 'abc'];
  for (let i = 0; i < 17; i++) {
    let s = '', cnt = 0, n = 4 + rnd(10);
    for (let k = 0; k < n; k++) {
      if (cnt > 0 && rnd(3) === 0) { s += '*'; cnt--; }
      else { s += 'abcde'[rnd(5)]; cnt++; }
    }
    cases.push(s);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();st=[]\nfor c in s:\n    if c=='*':st.pop()\n    else:st.append(c)\nprint(''.join(st) if st else 'EMPTY')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();StringBuilder sb=new StringBuilder();for(char c:s.toCharArray())if(c=='*')sb.deleteCharAt(sb.length()-1);else sb.append(c);System.out.println(sb.length()==0?"EMPTY":sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,st;if(!(cin>>s))return 0;for(char c:s)if(c=='*')st.pop_back();else st.push_back(c);cout<<(st.empty()?"EMPTY":st)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005],st[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int top=0;for(int i=0;s[i];i++)if(s[i]=='*')top--;else st[top++]=s[i];st[top]=0;puts(top?st:"EMPTY");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'removing-stars-from-a-string', title: 'Removing Stars From a String',
    description: 'Each * removes the closest non-star character to its left and itself; return final string or EMPTY.',
    inputFormat: 'Single string s.', outputFormat: 'Resulting string or EMPTY.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('st.pop()', 'pass'),
      java: rs.java.replace('sb.deleteCharAt(sb.length()-1)', ''),
      cpp: rs.cpp.replace('st.pop_back()', ''),
      c: rs.c.replace('top--', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['leet**cod*e -> lecoe.', 'erase***** -> EMPTY.'],
  }));
}

// 22. repeated-dna-sequences
{
  const solve = (s) => {
    const seen = new Set(), out = [], added = new Set();
    for (let i = 0; i + 10 <= s.length; i++) {
      const sub = s.slice(i, i + 10);
      if (seen.has(sub) && !added.has(sub)) { out.push(sub); added.add(sub); }
      seen.add(sub);
    }
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = ['AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT', 'AAAAAAAAAAAAA', 'ACGTACGTAC'];
  for (let i = 0; i < 17; i++) {
    const p = Array.from({ length: 10 }, () => 'ACGT'[rnd(4)]).join('');
    cases.push(p + 'ACGT'.slice(0, rnd(4)) + p);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();seen=set();add=set();o=[]\nfor i in range(len(s)-9):\n    sub=s[i:i+10]\n    if sub in seen and sub not in add:o.append(sub);add.add(sub)\n    seen.add(sub)\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();Set<String>seen=new HashSet<>(),add=new HashSet<>();StringBuilder sb=new StringBuilder();for(int i=0;i+10<=s.length();i++){String sub=s.substring(i,i+10);if(!seen.add(sub)&&add.add(sub)){if(sb.length()>0)sb.append(' ');sb.append(sub);}}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;unordered_set<string>seen,add;int f=0;for(int i=0;i+10<=(int)s.size();i++){string sub=s.substr(i,10);if(!seen.insert(sub).second&&add.insert(sub).second){if(f)cout<<' ';cout<<sub;f=1;}}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];unsigned char cnt[1<<20];\nint enc(char c){return c=='A'?0:(c=='C'?1:(c=='G'?2:3));}\nint main(void){if(scanf("%100000s",s)!=1)return 0;int n=strlen(s),f=0;if(n>=10){int h=0,mask=(1<<20)-1;for(int i=0;i<9;i++)h=(h<<2)|enc(s[i]);for(int i=9;i<n;i++){h=((h<<2)|enc(s[i]))&mask;if(cnt[h]==1){if(f)putchar(32);for(int j=i-9;j<=i;j++)putchar(s[j]);f=1;}if(cnt[h]<2)cnt[h]++;}}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'repeated-dna-sequences', title: 'Repeated DNA Sequences',
    description: 'Return all 10-letter-long DNA substrings that occur more than once in s (in order of second appearance, or NONE).',
    inputFormat: 'Single DNA string s.', outputFormat: 'Space-separated 10-char strings or NONE.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and sub not in add', ''),
      java: rs.java.replace('&&add.add(sub)', ''),
      cpp: rs.cpp.replace('&&add.insert(sub).second', ''),
      c: rs.c.replace('cnt[h]==1', 'cnt[h]>=1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['AAAAACCCCC and CCCCCAAAAA repeat.', 'AAAAAAAAAA repeats.'],
  }));
}

// 23. replace-non-coprime-numbers-in-array
{
  const gcd = (a, b) => (b === 0n ? a : gcd(b, a % b));
  const solve = (a) => {
    const st = [];
    for (let x of a) {
      let cur = BigInt(x);
      while (st.length) {
        const g = gcd(st[st.length - 1], cur);
        if (g === 1n) break;
        cur = (st.pop() / g) * cur;
      }
      st.push(cur);
    }
    return st.join(' ');
  };
  const cases = [[6, 4, 3, 2, 7, 6, 2], [2, 2, 1, 1, 3, 3, 3]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(12)));
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];st=[]\nfor x in a:\n    while st:\n        g=math.gcd(st[-1],x)\n        if g==1:break\n        x=st.pop()//g*x\n    st.append(x)\nprint(' '.join(map(str,st)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static long gcd(long a,long b){return b==0?a:gcd(b,a%b);}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]st=new long[n];int top=0;for(int i=0;i<n;i++){long x=sc.nextLong();while(top>0){long g=gcd(st[top-1],x);if(g==1)break;x=st[--top]/g*x;}st[top++]=x;}StringBuilder sb=new StringBuilder();for(int i=0;i<top;i++){if(i>0)sb.append(' ');sb.append(st[i]);}System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>st;for(int i=0;i<n;i++){long long x;cin>>x;while(!st.empty()){long long g=gcd(st.back(),x);if(g==1)break;x=st.back()/g*x;st.pop_back();}st.push_back(x);}for(int i=0;i<(int)st.size();i++){if(i)cout<<' ';cout<<st[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long gcd(long long a,long long b){return b==0?a:gcd(b,a%b);}\nlong long st[100005];\nint main(void){int n,top=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);while(top>0){long long g=gcd(st[top-1],x);if(g==1)break;x=st[--top]/g*x;}st[top++]=x;}for(int i=0;i<top;i++){if(i)putchar(32);printf("%lld",st[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'replace-non-coprime-numbers-in-array', title: 'Replace Non-Coprime Numbers in Array',
    description: 'Repeatedly merge any two adjacent non-coprime numbers into their LCM until no adjacent non-coprime pair exists.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Space-separated integers.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('while st:', 'if st:'),
      java: rs.java.replace('while(top>0)', 'if(top>0)'),
      cpp: rs.cpp.replace('while(!st.empty())', 'if(!st.empty())'),
      c: rs.c.replace('while(top>0)', 'if(top>0)'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Merges to [12, 7, 6].', 'Merges to [2, 1, 1, 3].'],
  }));
}

// 24. replace-the-substring-for-balanced-string
{
  const solve = (s) => {
    const n = s.length, k = n / 4;
    const cnt = { Q: 0, W: 0, E: 0, R: 0 };
    for (const c of s) cnt[c]++;
    if (cnt.Q <= k && cnt.W <= k && cnt.E <= k && cnt.R <= k) return '0';
    let l = 0, ans = n;
    for (let r = 0; r < n; r++) {
      cnt[s[r]]--;
      while (l < n && cnt.Q <= k && cnt.W <= k && cnt.E <= k && cnt.R <= k) {
        ans = Math.min(ans, r - l + 1);
        cnt[s[l]]++;
        l++;
      }
    }
    return String(ans);
  };
  const cases = ['QWER', 'QQWE', 'QQQW', 'QQQQ', 'WQWRQQQW'];
  for (let i = 0; i < 15; i++) {
    const n = 4 * (1 + rnd(4));
    cases.push(Array.from({ length: n }, () => 'QWER'[rnd(4)]).join(''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);k=n//4\nc={ch:s.count(ch) for ch in 'QWER'}\nif all(c[ch]<=k for ch in 'QWER'):print(0);sys.exit(0)\nl=0;ans=n\nfor r,ch in enumerate(s):\n    c[ch]-=1\n    while l<n and all(c[x]<=k for x in 'QWER'):\n        ans=min(ans,r-l+1);c[s[l]]+=1;l+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length(),k=n/4;int[]c=new int[128];for(char ch:s.toCharArray())c[ch]++;if(c['Q']<=k&&c['W']<=k&&c['E']<=k&&c['R']<=k){System.out.println(0);return;}int l=0,ans=n;for(int r=0;r<n;r++){c[s.charAt(r)]--;while(l<n&&c['Q']<=k&&c['W']<=k&&c['E']<=k&&c['R']<=k){ans=Math.min(ans,r-l+1);c[s.charAt(l++)]++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int n=s.size(),k=n/4,c[128]={};for(char ch:s)c[ch]++;if(c['Q']<=k&&c['W']<=k&&c['E']<=k&&c['R']<=k){cout<<0<<"\\n";return 0;}int l=0,ans=n;for(int r=0;r<n;r++){c[s[r]]--;while(l<n&&c['Q']<=k&&c['W']<=k&&c['E']<=k&&c['R']<=k){ans=min(ans,r-l+1);c[s[l++]]++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int n=strlen(s),k=n/4,c[128]={};for(int i=0;i<n;i++)c[(int)s[i]]++;if(c['Q']<=k&&c['W']<=k&&c['E']<=k&&c['R']<=k){puts("0");return 0;}int l=0,ans=n;for(int r=0;r<n;r++){c[(int)s[r]]--;while(l<n&&c['Q']<=k&&c['W']<=k&&c['E']<=k&&c['R']<=k){if(r-l+1<ans)ans=r-l+1;c[(int)s[l++]]++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'replace-the-substring-for-balanced-string', title: 'Replace the Substring for Balanced String',
    description: 'Return the minimum length of a substring of s (length divisible by 4, chars Q,W,E,R) to replace so all 4 characters appear n/4 times.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '4 <= s.length <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r-l+1', 'r-l'),
      java: rs.java.replace('r-l+1', 'r-l'),
      cpp: rs.cpp.replace('r-l+1', 'r-l'),
      c: rs.c.replaceAll('r-l+1', 'r-l'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Already balanced -> 0.', 'Replace one Q with R -> 1.'],
  }));
}

// 25. reverse-prefix-of-word
{
  const solve = (w, ch) => {
    const i = w.indexOf(ch);
    if (i === -1) return w;
    return w.slice(0, i + 1).split('').reverse().join('') + w.slice(i + 1);
  };
  const cases = [['abcdefd', 'd'], ['xyxzxe', 'z'], ['abcd', 'z']];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(10) }, () => 'abcdef'[rnd(6)]).join(''), 'abcdef'[rnd(6)]]);
  const rs = {
    python: `import sys\nw,c=sys.stdin.read().split()\ni=w.find(c)\nprint(w[:i+1][::-1]+w[i+1:] if i!=-1 else w)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String w=sc.next(),c=sc.next();int i=w.indexOf(c);if(i==-1)System.out.println(w);else System.out.println(new StringBuilder(w.substring(0,i+1)).reverse().toString()+w.substring(i+1));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string w;char c;if(!(cin>>w>>c))return 0;auto i=w.find(c);if(i!=string::npos)reverse(w.begin(),w.begin()+i+1);cout<<w<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char w[256],c[4];if(scanf("%255s%3s",w,c)!=2)return 0;char*p=strchr(w,c[0]);if(p){for(char*l=w,*r=p;l<r;l++,r--){char t=*l;*l=*r;*r=t;}}puts(w);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16D.push(buildIntSpec({
    slug: 'reverse-prefix-of-word', title: 'Reverse Prefix of Word',
    description: 'Reverse the segment of word from index 0 to the first occurrence of ch (inclusive).',
    inputFormat: 'Line 1: word. Line 2: ch.', outputFormat: 'Resulting string.', constraints: '1 <= word.length <= 250',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+1', 'i'),
      java: rs.java.replace('i+1', 'i'),
      cpp: rs.cpp.replace('i+1', 'i'),
      c: rs.c.replace('r=p', 'r=p-1'),
    },
    pairs: cases, makeCase: ([w, c]) => ({ input: `${w}\n${c}\n`, output: solve(w, c) }),
    explanations: ['dcbaefd.', 'zxyxxe.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch16D };
