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

const buildAdvSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds = ['sorting-decisions'],
  difficultyScore = 6, estimatedTimeMinutes = 25,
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
    originReference: `batches/advancedLegacyRepairBatch17A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch17A.v1.js#${slug}`,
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

let seed = 17012026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const advancedLegacyRepairBatch17A = [];

// 1. all-paths-from-source-to-target
{
  const solve = (g) => {
    const n = g.length, out = [], path = [0];
    const dfs = (u) => {
      if (u === n - 1) { out.push(path.join(' ')); return; }
      for (const v of g[u]) { path.push(v); dfs(v); path.pop(); }
    };
    dfs(0);
    return out.length ? out.join('\n') : 'NONE';
  };
  const cases = [[[1, 2], [3], [3], []], [[4, 3, 1], [3, 2, 4], [3], [4], []]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(4), g = Array.from({ length: n }, () => []);
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(2)) g[u].push(v);
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=1;g=[]\nfor _ in range(n):m=d[p];p+=1;g.append(d[p:p+m]);p+=m\no=[];path=[0]\ndef dfs(u):\n    if u==n-1:o.append(' '.join(map(str,path)));return\n    for v in g[u]:path.append(v);dfs(v);path.pop()\ndfs(0)\nprint('\\n'.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n;static int[][]g;static List<Integer>path=new ArrayList<>();static StringBuilder sb=new StringBuilder();\n    static void dfs(int u){if(u==n-1){for(int i=0;i<path.size();i++){if(i>0)sb.append(' ');sb.append(path.get(i));}sb.append('\\n');return;}for(int v:g[u]){path.add(v);dfs(v);path.remove(path.size()-1);}}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();g=new int[n][];for(int i=0;i<n;i++){int m=sc.nextInt();g[i]=new int[m];for(int j=0;j<m;j++)g[i][j]=sc.nextInt();}path.add(0);dfs(0);System.out.print(sb.length()==0?"NONE\\n":sb.toString());}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint n,cnt=0;vector<vector<int>>g;vector<int>p;\nvoid dfs(int u){if(u==n-1){cnt++;for(int i=0;i<(int)p.size();i++){if(i)cout<<' ';cout<<p[i];}cout<<"\\n";return;}for(int v:g[u]){p.push_back(v);dfs(v);p.pop_back();}}\nint main(){if(!(cin>>n))return 0;g.resize(n);for(int i=0;i<n;i++){int m;cin>>m;g[i].resize(m);for(int j=0;j<m;j++)cin>>g[i][j];}p.push_back(0);dfs(0);if(!cnt)cout<<"NONE\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint n,deg[20],adj[20][20],p[20],cnt=0;\nvoid dfs(int u,int len){if(u==n-1){cnt++;for(int i=0;i<len;i++){if(i)putchar(32);printf("%d",p[i]);}putchar(10);return;}for(int i=0;i<deg[u];i++){p[len]=adj[u][i];dfs(adj[u][i],len+1);}}\nint main(void){if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",deg+i);for(int j=0;j<deg[i];j++)scanf("%d",&adj[i][j]);}p[0]=0;dfs(0,1);if(!cnt)puts("NONE");return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'all-paths-from-source-to-target', title: 'All Paths From Source to Target',
    description: 'Return all directed paths from node 0 to node n-1 in a DAG (DFS adjacency order, one path per line), or NONE.',
    inputFormat: 'Line 1: n. Next n blocks: m_i followed by m_i neighbor ids.', outputFormat: 'Lines of space-separated node ids, or NONE.', constraints: '2 <= n <= 15',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('u==n-1', 'u==n'),
      java: rs.java.replace('u==n-1', 'u==n'),
      cpp: rs.cpp.replace('u==n-1', 'u==n'),
      c: rs.c.replace('u==n-1', 'u==n'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length}\n${g.map(r => `${r.length}${r.length ? ' ' + r.join(' ') : ''}`).join('\n')}\n`, output: solve(g) }),
    explanations: ['0->1->3 and 0->2->3.', '5 paths from 0 to 4.'],
  }));
}

// 2. cat-and-mouse
{
  const solve = (g) => {
    const n = g.length;
    const color = Array.from({ length: n }, () => Array.from({ length: n }, () => [0, 0]));
    const deg = Array.from({ length: n }, () => Array.from({ length: n }, () => [0, 0]));
    for (let m = 0; m < n; m++) for (let c = 0; c < n; c++) {
      deg[m][c][0] = g[m].length;
      deg[m][c][1] = g[c].filter(x => x !== 0).length;
    }
    const q = [];
    for (let i = 0; i < n; i++) for (let t = 0; t < 2; t++) {
      if (i > 0) { color[0][i][t] = 1; q.push([0, i, t, 1]); color[i][i][t] = 2; q.push([i, i, t, 2]); }
    }
    while (q.length) {
      const [m, c, t, res] = q.shift();
      const pt = t ^ 1;
      const prevs = pt === 0 ? g[m].map(pm => [pm, c]) : g[c].filter(pc => pc !== 0).map(pc => [m, pc]);
      for (const [pm, pc] of prevs) {
        if (color[pm][pc][pt] !== 0) continue;
        if ((pt === 0 && res === 1) || (pt === 1 && res === 2)) {
          color[pm][pc][pt] = res;
          q.push([pm, pc, pt, res]);
        } else if (--deg[pm][pc][pt] === 0) {
          color[pm][pc][pt] = pt === 0 ? 2 : 1;
          q.push([pm, pc, pt, color[pm][pc][pt]]);
        }
      }
    }
    return String(color[1][2][0]);
  };
  const cases = [
    [[2, 5], [3], [0, 4, 5], [1, 4, 5], [2, 3], [0, 2, 3]],
    [[1, 3], [0], [3], [0, 2]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 4 + rnd(4), g = Array.from({ length: n }, () => new Set());
    for (let u = 0; u < n; u++) { const v = (u + 1) % n; g[u].add(v); g[v].add(u); }
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(3) === 0) { g[u].add(v); g[v].add(u); }
    cases.push(g.map(s => [...s].sort((a, b) => a - b)));
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=1;g=[]\nfor _ in range(n):m=d[p];p+=1;g.append(d[p:p+m]);p+=m\ncol=[[[0,0] for _ in range(n)] for _ in range(n)]\ndeg=[[[len(g[m]),sum(x!=0 for x in g[c])] for c in range(n)] for m in range(n)]\nq=deque()\nfor i in range(1,n):\n    for t in (0,1):\n        col[0][i][t]=1;q.append((0,i,t,1));col[i][i][t]=2;q.append((i,i,t,2))\nwhile q:\n    m,c,t,res=q.popleft();pt=t^1\n    prevs=[(pm,c) for pm in g[m]] if pt==0 else [(m,pc) for pc in g[c] if pc!=0]\n    for pm,pc in prevs:\n        if col[pm][pc][pt]:continue\n        if (pt==0 and res==1) or (pt==1 and res==2):col[pm][pc][pt]=res;q.append((pm,pc,pt,res))\n        else:\n            deg[pm][pc][pt]-=1\n            if deg[pm][pc][pt]==0:col[pm][pc][pt]=2 if pt==0 else 1;q.append((pm,pc,pt,col[pm][pc][pt]))\nprint(col[1][2][0])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[][]g=new int[n][];for(int i=0;i<n;i++){int m=sc.nextInt();g[i]=new int[m];for(int j=0;j<m;j++)g[i][j]=sc.nextInt();}int[][][]col=new int[n][n][2],deg=new int[n][n][2];for(int m=0;m<n;m++)for(int c=0;c<n;c++){deg[m][c][0]=g[m].length;for(int x:g[c])if(x!=0)deg[m][c][1]++;}Queue<int[]>q=new ArrayDeque<>();for(int i=1;i<n;i++)for(int t=0;t<2;t++){col[0][i][t]=1;q.add(new int[]{0,i,t,1});col[i][i][t]=2;q.add(new int[]{i,i,t,2});}while(!q.isEmpty()){var cur=q.poll();int m=cur[0],c=cur[1],t=cur[2],res=cur[3],pt=t^1;if(pt==0){for(int pm:g[m])if(col[pm][c][0]==0){if(res==1||--deg[pm][c][0]==0){col[pm][c][0]=res==1?1:2;q.add(new int[]{pm,c,0,col[pm][c][0]});}}}else{for(int pc:g[c])if(pc!=0&&col[m][pc][1]==0){if(res==2||--deg[m][pc][1]==0){col[m][pc][1]=res==2?2:1;q.add(new int[]{m,pc,1,col[m][pc][1]});}}}}System.out.println(col[1][2][0]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <array>\nusing namespace std;\nint col[55][55][2],deg[55][55][2];\nint main(){int n;if(!(cin>>n))return 0;vector<vector<int>>g(n);for(int i=0;i<n;i++){int m;cin>>m;g[i].resize(m);for(int j=0;j<m;j++)cin>>g[i][j];}for(int m=0;m<n;m++)for(int c=0;c<n;c++){deg[m][c][0]=g[m].size();for(int x:g[c])if(x!=0)deg[m][c][1]++;}queue<array<int,4>>q;for(int i=1;i<n;i++)for(int t=0;t<2;t++){col[0][i][t]=1;q.push({0,i,t,1});col[i][i][t]=2;q.push({i,i,t,2});}while(!q.empty()){auto[m,c,t,res]=q.front();q.pop();int pt=t^1;if(pt==0){for(int pm:g[m])if(!col[pm][c][0]){if(res==1||--deg[pm][c][0]==0){col[pm][c][0]=res==1?1:2;q.push({pm,c,0,col[pm][c][0]});}}}else{for(int pc:g[c])if(pc!=0&&!col[m][pc][1]){if(res==2||--deg[m][pc][1]==0){col[m][pc][1]=res==2?2:1;q.push({m,pc,1,col[m][pc][1]});}}}}cout<<col[1][2][0]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[55][55],gs[55],col[55][55][2],deg[55][55][2],qm[10005],qc[10005],qt[10005],qr[10005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",gs+i);for(int j=0;j<gs[i];j++)scanf("%d",&g[i][j]);}for(int m=0;m<n;m++)for(int c=0;c<n;c++){deg[m][c][0]=gs[m];for(int j=0;j<gs[c];j++)if(g[c][j]!=0)deg[m][c][1]++;}int h=0,tl=0;for(int i=1;i<n;i++)for(int t=0;t<2;t++){col[0][i][t]=1;qm[tl]=0;qc[tl]=i;qt[tl]=t;qr[tl++]=1;col[i][i][t]=2;qm[tl]=i;qc[tl]=i;qt[tl]=t;qr[tl++]=2;}while(h<tl){int m=qm[h],c=qc[h],t=qt[h],res=qr[h++];int pt=t^1;if(pt==0){for(int j=0;j<gs[m];j++){int pm=g[m][j];if(!col[pm][c][0]&&(res==1||--deg[pm][c][0]==0)){col[pm][c][0]=res==1?1:2;qm[tl]=pm;qc[tl]=c;qt[tl]=0;qr[tl++]=col[pm][c][0];}}}else{for(int j=0;j<gs[c];j++){int pc=g[c][j];if(pc!=0&&!col[m][pc][1]&&(res==2||--deg[m][pc][1]==0)){col[m][pc][1]=res==2?2:1;qm[tl]=m;qc[tl]=pc;qt[tl]=1;qr[tl++]=col[m][pc][1];}}}}printf("%d\\n",col[1][2][0]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'cat-and-mouse', title: 'Cat and Mouse',
    description: 'Mouse starts at 1, Cat at 2, hole at 0. Return 1 if Mouse wins, 2 if Cat wins, 0 if draw under optimal play.',
    inputFormat: 'Line 1: n. Next n lines: m_i followed by m_i neighbors.', outputFormat: '0, 1, or 2.', constraints: '3 <= graph.length <= 50',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('col[1][2][0]', '1'),
      java: rs.java.replace('col[1][2][0]', '1'),
      cpp: rs.cpp.replace('col[1][2][0]', '1'),
      c: rs.c.replace('col[1][2][0]', '1'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length}\n${g.map(r => `${r.length} ${r.join(' ')}`).join('\n')}\n`, output: solve(g) }),
    explanations: ['Draw -> 0.', 'Mouse reaches 0 -> 1.'],
  }));
}

// 3. distance-to-a-cycle-in-undirected-graph
{
  const solve = (n, es) => {
    const adj = Array.from({ length: n }, () => []);
    const deg = Array(n).fill(0);
    for (const [u, v] of es) { adj[u].push(v); adj[v].push(u); deg[u]++; deg[v]++; }
    const inCyc = Array(n).fill(true), q = [];
    for (let i = 0; i < n; i++) if (deg[i] === 1) { inCyc[i] = false; q.push(i); }
    while (q.length) {
      const u = q.shift();
      for (const v of adj[u]) if (inCyc[v] && --deg[v] === 1) { inCyc[v] = false; q.push(v); }
    }
    const dist = Array(n).fill(-1), bfs = [];
    for (let i = 0; i < n; i++) if (inCyc[i]) { dist[i] = 0; bfs.push(i); }
    while (bfs.length) {
      const u = bfs.shift();
      for (const v of adj[u]) if (dist[v] === -1) { dist[v] = dist[u] + 1; bfs.push(v); }
    }
    return dist.join(' ');
  };
  const cases = [
    [7, [[1, 2], [2, 4], [4, 3], [3, 1], [0, 1], [5, 2], [6, 5]]],
    [9, [[0, 1], [1, 2], [0, 2], [2, 6], [6, 7], [6, 8], [0, 3], [3, 4], [3, 5]]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 4 + rnd(6), es = [[0, 1], [1, 2], [2, 0]];
    for (let u = 3; u < n; u++) es.push([rnd(u), u]);
    cases.push([n, es]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];adj=[[] for _ in range(n)];deg=[0]*n\nfor i in range(m):u,v=d[3+2*i],d[4+2*i];adj[u].append(v);adj[v].append(u);deg[u]+=1;deg[v]+=1\ncyc=[True]*n;q=deque(i for i in range(n) if deg[i]==1)\nfor i in q:cyc[i]=False\nwhile q:\n    u=q.popleft()\n    for v in adj[u]:\n        if cyc[v]:\n            deg[v]-=1\n            if deg[v]==1:cyc[v]=False;q.append(v)\ndist=[-1]*n;bfs=deque()\nfor i in range(n):\n    if cyc[i]:dist[i]=0;bfs.append(i)\nwhile bfs:\n    u=bfs.popleft()\n    for v in adj[u]:\n        if dist[v]==-1:dist[v]=dist[u]+1;bfs.append(v)\nprint(' '.join(map(str,dist)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();List<Integer>[]adj=new List[n];for(int i=0;i<n;i++)adj[i]=new ArrayList<>();int[]deg=new int[n];for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();adj[u].add(v);adj[v].add(u);deg[u]++;deg[v]++;}boolean[]cyc=new boolean[n];Arrays.fill(cyc,true);Queue<Integer>q=new ArrayDeque<>();for(int i=0;i<n;i++)if(deg[i]==1){cyc[i]=false;q.add(i);}while(!q.isEmpty()){int u=q.poll();for(int v:adj[u])if(cyc[v]&&--deg[v]==1){cyc[v]=false;q.add(v);}}int[]dist=new int[n];Arrays.fill(dist,-1);for(int i=0;i<n;i++)if(cyc[i]){dist[i]=0;q.add(i);}while(!q.isEmpty()){int u=q.poll();for(int v:adj[u])if(dist[v]==-1){dist[v]=dist[u]+1;q.add(v);}}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(dist[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<vector<int>>adj(n);vector<int>deg(n,0),cyc(n,1),dist(n,-1);for(int i=0;i<m;i++){int u,v;cin>>u>>v;adj[u].push_back(v);adj[v].push_back(u);deg[u]++;deg[v]++;}queue<int>q;for(int i=0;i<n;i++)if(deg[i]==1){cyc[i]=0;q.push(i);}while(!q.empty()){int u=q.front();q.pop();for(int v:adj[u])if(cyc[v]&&--deg[v]==1){cyc[v]=0;q.push(v);}}for(int i=0;i<n;i++)if(cyc[i]){dist[i]=0;q.push(i);}while(!q.empty()){int u=q.front();q.pop();for(int v:adj[u])if(dist[v]==-1){dist[v]=dist[u]+1;q.push(v);}}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<dist[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint head[100005],to[200005],nxt[200005],deg[100005],cyc[100005],dist[100005],q[100005],ec=0;\nvoid add(int u,int v){to[ec]=v;nxt[ec]=head[u];head[u]=ec++;}\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++){head[i]=-1;cyc[i]=1;dist[i]=-1;}for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);add(u,v);add(v,u);deg[u]++;deg[v]++;}int h=0,t=0;for(int i=0;i<n;i++)if(deg[i]==1){cyc[i]=0;q[t++]=i;}while(h<t){int u=q[h++];for(int e=head[u];e!=-1;e=nxt[e]){int v=to[e];if(cyc[v]&&--deg[v]==1){cyc[v]=0;q[t++]=v;}}}h=t=0;for(int i=0;i<n;i++)if(cyc[i]){dist[i]=0;q[t++]=i;}while(h<t){int u=q[h++];for(int e=head[u];e!=-1;e=nxt[e]){int v=to[e];if(dist[v]==-1){dist[v]=dist[u]+1;q[t++]=v;}}}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",dist[i]);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'distance-to-a-cycle-in-undirected-graph', title: 'Distance to a Cycle in Undirected Graph',
    description: 'Given a connected undirected graph of n nodes with n edges (exactly one cycle), return each node\'s shortest distance to the cycle.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v.', outputFormat: 'n space-separated integers.', constraints: '3 <= n <= 10^5',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dist[v]=dist[u]+1', 'dist[v]=dist[u]'),
      java: rs.java.replace('dist[v]=dist[u]+1', 'dist[v]=dist[u]'),
      cpp: rs.cpp.replace('dist[v]=dist[u]+1', 'dist[v]=dist[u]'),
      c: rs.c.replace('dist[v]=dist[u]+1', 'dist[v]=dist[u]'),
    },
    pairs: cases, makeCase: ([n, es]) => ({ input: `${n}\n${es.length} 2\n${es.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, es) }),
    explanations: ['[1, 0, 0, 0, 0, 1, 2].', '[0, 0, 0, 1, 2, 2, 1, 2, 2].'],
  }));
}

// 4. distribute-elements-into-two-arrays-ii
{
  const solve = (a) => {
    const a1 = [a[0]], a2 = [a[1]];
    const gc = (arr, x) => { let c = 0; for (const v of arr) if (v > x) c++; return c; };
    for (let i = 2; i < a.length; i++) {
      const c1 = gc(a1, a[i]), c2 = gc(a2, a[i]);
      if (c1 > c2) a1.push(a[i]);
      else if (c1 < c2) a2.push(a[i]);
      else if (a1.length <= a2.length) a1.push(a[i]);
      else a2.push(a[i]);
    }
    return a1.concat(a2).join(' ');
  };
  const cases = [[2, 1, 3, 3], [5, 14, 3, 1, 2], [3, 3, 3, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];vals=sorted(set(a));mp={v:i+1 for i,v in enumerate(vals)};m=len(vals)\ndef add(b,i):\n    while i<=m:b[i]+=1;i+=i&-i\ndef qry(b,i):\n    s=0\n    while i>0:s+=b[i];i-=i&-i\n    return s\nb1=[0]*(m+1);b2=[0]*(m+1);a1=[a[0]];a2=[a[1]];add(b1,mp[a[0]]);add(b2,mp[a[1]])\nfor x in a[2:]:\n    idx=mp[x];c1=len(a1)-qry(b1,idx);c2=len(a2)-qry(b2,idx)\n    if c1>c2 or (c1==c2 and len(a1)<=len(a2)):a1.append(x);add(b1,idx)\n    else:a2.append(x);add(b2,idx)\nprint(' '.join(map(str,a1+a2)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static void add(int[]b,int i){for(;i<b.length;i+=i&-i)b[i]++;}\n    static int qry(int[]b,int i){int s=0;for(;i>0;i-=i&-i)s+=b[i];return s;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],s=new int[n];for(int i=0;i<n;i++)a[i]=s[i]=sc.nextInt();Arrays.sort(s);Map<Integer,Integer>mp=new HashMap<>();int m=0;for(int x:s)if(!mp.containsKey(x))mp.put(x,++m);int[]b1=new int[m+1],b2=new int[m+1];List<Integer>a1=new ArrayList<>(),a2=new ArrayList<>();a1.add(a[0]);add(b1,mp.get(a[0]));a2.add(a[1]);add(b2,mp.get(a[1]));for(int i=2;i<n;i++){int idx=mp.get(a[i]),c1=a1.size()-qry(b1,idx),c2=a2.size()-qry(b2,idx);if(c1>c2||(c1==c2&&a1.size()<=a2.size())){a1.add(a[i]);add(b1,idx);}else{a2.add(a[i]);add(b2,idx);}}StringBuilder sb=new StringBuilder();for(int x:a1){if(sb.length()>0)sb.append(' ');sb.append(x);}for(int x:a2)sb.append(' ').append(x);System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvoid add(vector<int>&b,int i){for(;i<(int)b.size();i+=i&-i)b[i]++;}\nint qry(const vector<int>&b,int i){int s=0;for(;i>0;i-=i&-i)s+=b[i];return s;}\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),s(n);for(int i=0;i<n;i++){cin>>a[i];s[i]=a[i];}sort(s.begin(),s.end());s.erase(unique(s.begin(),s.end()),s.end());int m=s.size();vector<int>b1(m+1,0),b2(m+1,0),a1,a2;auto gid=[&](int x){return (int)(lower_bound(s.begin(),s.end(),x)-s.begin())+1;};a1.push_back(a[0]);add(b1,gid(a[0]));a2.push_back(a[1]);add(b2,gid(a[1]));for(int i=2;i<n;i++){int idx=gid(a[i]),c1=a1.size()-qry(b1,idx),c2=a2.size()-qry(b2,idx);if(c1>c2||(c1==c2&&a1.size()<=a2.size())){a1.push_back(a[i]);add(b1,idx);}else{a2.push_back(a[i]);add(b2,idx);}}for(int i=0;i<(int)a1.size();i++){if(i)cout<<' ';cout<<a1[i];}for(int x:a2)cout<<' '<<x;cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],s[100005],b1[100005],b2[100005],a1[100005],a2[100005],m;\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint gid(int x){int l=0,r=m-1;while(l<=r){int mid=(l+r)/2;if(s[mid]==x)return mid+1;if(s[mid]<x)l=mid+1;else r=mid-1;}return 1;}\nvoid add(int*b,int i){for(;i<=m;i+=i&-i)b[i]++;}\nint qry(int*b,int i){int res=0;for(;i>0;i-=i&-i)res+=b[i];return res;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);s[i]=a[i];}qsort(s,n,sizeof(int),cmp);m=0;for(int i=0;i<n;i++)if(i==0||s[i]!=s[i-1])s[m++]=s[i];int n1=0,n2=0;a1[n1++]=a[0];add(b1,gid(a[0]));a2[n2++]=a[1];add(b2,gid(a[1]));for(int i=2;i<n;i++){int idx=gid(a[i]),c1=n1-qry(b1,idx),c2=n2-qry(b2,idx);if(c1>c2||(c1==c2&&n1<=n2)){a1[n1++]=a[i];add(b1,idx);}else{a2[n2++]=a[i];add(b2,idx);}}for(int i=0;i<n1;i++){if(i)putchar(32);printf("%d",a1[i]);}for(int i=0;i<n2;i++)printf(" %d",a2[i]);putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'distribute-elements-into-two-arrays-ii', title: 'Distribute Elements Into Two Arrays II',
    description: 'Distribute nums into arr1 and arr2 based on greaterCount(arr, val) using Fenwick trees; return arr1 + arr2.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '3 <= nums.length <= 10^5',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.segment-tree', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c1>c2', 'c1<c2'),
      java: rs.java.replace('c1>c2', 'c1<c2'),
      cpp: rs.cpp.replace('c1>c2', 'c1<c2'),
      c: rs.c.replace('c1>c2', 'c1<c2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[2, 3, 1, 3].', '[5, 3, 1, 2, 14].'],
  }));
}

// 5. find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree
{
  const solve = (n, es) => {
    const m = es.length, idx = Array.from({ length: m }, (_, i) => i).sort((a, b) => es[a][2] - es[b][2]);
    const mst = (skip, pick) => {
      const p = Array.from({ length: n }, (_, i) => i);
      const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
      const unite = (a, b) => { const ra = find(a), rb = find(b); if (ra === rb) return false; p[ra] = rb; return true; };
      let cost = 0, cnt = 0;
      if (pick !== -1) { unite(es[pick][0], es[pick][1]); cost += es[pick][2]; cnt++; }
      for (const i of idx) {
        if (i === skip) continue;
        if (unite(es[i][0], es[i][1])) { cost += es[i][2]; cnt++; }
      }
      return cnt === n - 1 ? cost : 1e9;
    };
    const base = mst(-1, -1), crit = [], pcrit = [];
    for (let i = 0; i < m; i++) {
      if (mst(i, -1) > base) crit.push(i);
      else if (mst(-1, i) === base) pcrit.push(i);
    }
    return `${crit.length ? crit.join(' ') : 'NONE'}\n${pcrit.length ? pcrit.join(' ') : 'NONE'}`;
  };
  const cases = [
    [5, [[0, 1, 1], [1, 2, 1], [2, 3, 2], [0, 3, 2], [0, 4, 3], [3, 4, 3], [1, 4, 6]]],
    [4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 1]]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(4), es = [];
    for (let u = 1; u < n; u++) es.push([rnd(u), u, 1 + rnd(5)]);
    for (let k = 0; k < 2; k++) { const u = rnd(n), v = (u + 1) % n; es.push([u, v, 1 + rnd(5)]); }
    cases.push([n, es]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];es=[(d[3+3*i],d[4+3*i],d[5+3*i],i) for i in range(m)]\nes_s=sorted(es,key=lambda x:x[2])\ndef mst(skip,pick):\n    p=list(range(n))\n    def f(x):\n        while p[x]!=x:p[x]=p[p[x]];x=p[x]\n        return x\n    c=cnt=0\n    if pick!=-1:u,v,w,_=es[pick];p[f(u)]=f(v);c+=w;cnt+=1\n    for u,v,w,i in es_s:\n        if i==skip:continue\n        ru,rv=f(u),f(v)\n        if ru!=rv:p[ru]=rv;c+=w;cnt+=1\n    return c if cnt==n-1 else 10**9\nbase=mst(-1,-1);cr=[];pc=[]\nfor i in range(m):\n    if mst(i,-1)>base:cr.append(str(i))\n    elif mst(-1,i)==base:pc.append(str(i))\nprint(' '.join(cr) if cr else 'NONE');print(' '.join(pc) if pc else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n,m;static int[][]es;static Integer[]idx;\n    static int f(int[]p,int x){return p[x]==x?x:(p[x]=f(p,p[x]));}\n    static int mst(int sk,int pk){int[]p=new int[n];for(int i=0;i<n;i++)p[i]=i;int c=0,cnt=0;if(pk!=-1){p[f(p,es[pk][0])]=f(p,es[pk][1]);c+=es[pk][2];cnt++;}for(int i:idx)if(i!=sk){int ru=f(p,es[i][0]),rv=f(p,es[i][1]);if(ru!=rv){p[ru]=rv;c+=es[i][2];cnt++;}}return cnt==n-1?c:1000000000;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();m=sc.nextInt();sc.nextInt();es=new int[m][3];idx=new Integer[m];for(int i=0;i<m;i++){es[i][0]=sc.nextInt();es[i][1]=sc.nextInt();es[i][2]=sc.nextInt();idx[i]=i;}Arrays.sort(idx,Comparator.comparingInt(i->es[i][2]));int base=mst(-1,-1);StringBuilder a=new StringBuilder(),b=new StringBuilder();for(int i=0;i<m;i++){if(mst(i,-1)>base){if(a.length()>0)a.append(' ');a.append(i);}else if(mst(-1,i)==base){if(b.length()>0)b.append(' ');b.append(i);}}System.out.println(a.length()==0?"NONE":a);System.out.println(b.length()==0?"NONE":b);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <array>\n#include <algorithm>\nusing namespace std;\nint n,m;vector<array<int,3>>es;vector<int>idx;\nint f(vector<int>&p,int x){return p[x]==x?x:p[x]=f(p,p[x]);}\nint mst(int sk,int pk){vector<int>p(n);for(int i=0;i<n;i++)p[i]=i;int c=0,cnt=0;if(pk!=-1){p[f(p,es[pk][0])]=f(p,es[pk][1]);c+=es[pk][2];cnt++;}for(int i:idx)if(i!=sk){int ru=f(p,es[i][0]),rv=f(p,es[i][1]);if(ru!=rv){p[ru]=rv;c+=es[i][2];cnt++;}}return cnt==n-1?c:1e9;}\nint main(){int col;if(!(cin>>n>>m>>col))return 0;es.resize(m);idx.resize(m);for(int i=0;i<m;i++){cin>>es[i][0]>>es[i][1]>>es[i][2];idx[i]=i;}sort(idx.begin(),idx.end(),[&](int a,int b){return es[a][2]<es[b][2];});int base=mst(-1,-1);vector<int>cr,pc;for(int i=0;i<m;i++){if(mst(i,-1)>base)cr.push_back(i);else if(mst(-1,i)==base)pc.push_back(i);}if(cr.empty())cout<<"NONE";else for(int i=0;i<(int)cr.size();i++){if(i)cout<<' ';cout<<cr[i];}cout<<"\\n";if(pc.empty())cout<<"NONE";else for(int i=0;i<(int)pc.size();i++){if(i)cout<<' ';cout<<pc[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint n,m,eu[205],ev[205],ew[205],idx[205],p[105],cr[205],pc[205];\nint cmp(const void*a,const void*b){return ew[*(int*)a]-ew[*(int*)b];}\nint f(int x){return p[x]==x?x:(p[x]=f(p[x]));}\nint mst(int sk,int pk){for(int i=0;i<n;i++)p[i]=i;int c=0,cnt=0;if(pk!=-1){p[f(eu[pk])]=f(ev[pk]);c+=ew[pk];cnt++;}for(int k=0;k<m;k++){int i=idx[k];if(i==sk)continue;int ru=f(eu[i]),rv=f(ev[i]);if(ru!=rv){p[ru]=rv;c+=ew[i];cnt++;}}return cnt==n-1?c:1000000000;}\nint main(void){int col;if(scanf("%d%d%d",&n,&m,&col)!=3)return 0;for(int i=0;i<m;i++){scanf("%d%d%d",eu+i,ev+i,ew+i);idx[i]=i;}qsort(idx,m,sizeof(int),cmp);int base=mst(-1,-1),nc=0,np=0;for(int i=0;i<m;i++){if(mst(i,-1)>base)cr[nc++]=i;else if(mst(-1,i)==base)pc[np++]=i;}if(!nc)puts("NONE");else{for(int i=0;i<nc;i++){if(i)putchar(32);printf("%d",cr[i]);}putchar(10);}if(!np)puts("NONE");else{for(int i=0;i<np;i++){if(i)putchar(32);printf("%d",pc[i]);}putchar(10);}return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree', title: 'Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree',
    description: 'Return sorted critical edge indices on line 1 and pseudo-critical edge indices on line 2 (or NONE).',
    inputFormat: 'Line 1: n. Line 2: m 3. Next m lines: u v w.', outputFormat: '2 lines of indices or NONE.', constraints: '2 <= n <= 100\n1 <= m <= 200',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('elif mst(-1,i)==base:', 'elif False:'),
      java: rs.java.replace('else if(mst(-1,i)==base)', 'else if(false)'),
      cpp: rs.cpp.replace('else if(mst(-1,i)==base)', 'else if(false)'),
      c: rs.c.replace('else if(mst(-1,i)==base)', 'else if(0)'),
    },
    pairs: cases, makeCase: ([n, es]) => ({ input: `${n}\n${es.length} 3\n${es.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, es) }),
    explanations: ['Critical: 0 1; Pseudo-critical: 2 3 4 5.', 'Critical: NONE; Pseudo-critical: 0 1 2 3.'],
  }));
}

// 6. find-maximum-non-decreasing-array-length
{
  const solve = (a) => {
    const n = a.length, p = Array(n + 1).fill(0n);
    for (let i = 0; i < n; i++) p[i + 1] = p[i] + BigInt(a[i]);
    const dp = Array(n + 1).fill(0), last = Array(n + 1).fill(0n);
    const q = [0];
    let head = 0;
    for (let i = 1; i <= n; i++) {
      while (head + 1 < q.length && p[q[head + 1]] + last[q[head + 1]] <= p[i]) head++;
      const j = q[head];
      dp[i] = dp[j] + 1;
      last[i] = p[i] - p[j];
      while (q.length > head && p[q[q.length - 1]] + last[q[q.length - 1]] >= p[i] + last[i]) q.pop();
      q.push(i);
    }
    return String(dp[n]);
  };
  const cases = [[5, 2, 2], [1, 2, 3, 4], [4, 3, 2, 6]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];p=[0]*(n+1)\nfor i in range(n):p[i+1]=p[i]+a[i]\ndp=[0]*(n+1);last=[0]*(n+1);q=[0];h=0\nfor i in range(1,n+1):\n    while h+1<len(q) and p[q[h+1]]+last[q[h+1]]<=p[i]:h+=1\n    j=q[h];dp[i]=dp[j]+1;last[i]=p[i]-p[j]\n    while len(q)>h and p[q[-1]]+last[q[-1]]>=p[i]+last[i]:q.pop()\n    q.append(i)\nprint(dp[n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]p=new long[n+1],last=new long[n+1];int[]dp=new int[n+1],q=new int[n+1];for(int i=0;i<n;i++)p[i+1]=p[i]+sc.nextLong();int h=0,t=1;for(int i=1;i<=n;i++){while(h+1<t&&p[q[h+1]]+last[q[h+1]]<=p[i])h++;int j=q[h];dp[i]=dp[j]+1;last[i]=p[i]-p[j];while(t>h&&p[q[t-1]]+last[q[t-1]]>=p[i]+last[i])t--;q[t++]=i;}System.out.println(dp[n]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>p(n+1,0),last(n+1,0);vector<int>dp(n+1,0),q(n+1,0);for(int i=0;i<n;i++){long long x;cin>>x;p[i+1]=p[i]+x;}int h=0,t=1;for(int i=1;i<=n;i++){while(h+1<t&&p[q[h+1]]+last[q[h+1]]<=p[i])h++;int j=q[h];dp[i]=dp[j]+1;last[i]=p[i]-p[j];while(t>h&&p[q[t-1]]+last[q[t-1]]>=p[i]+last[i])t--;q[t++]=i;}cout<<dp[n]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long p[100005],last[100005];int dp[100005],q[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);p[i+1]=p[i]+x;}int h=0,t=1;for(int i=1;i<=n;i++){while(h+1<t&&p[q[h+1]]+last[q[h+1]]<=p[i])h++;int j=q[h];dp[i]=dp[j]+1;last[i]=p[i]-p[j];while(t>h&&p[q[t-1]]+last[q[t-1]]>=p[i]+last[i])t--;q[t++]=i;}printf("%d\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'find-maximum-non-decreasing-array-length', title: 'Find Maximum Non-decreasing Array Length',
    description: 'Repeatedly replace any subarray with its sum to maximize the length of a resulting non-decreasing array.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=p[i]', '<p[i]'),
      java: rs.java.replace('<=p[i]', '<p[i]'),
      cpp: rs.cpp.replace('<=p[i]', '<p[i]'),
      c: rs.c.replace('<=p[i]', '<p[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[5, 4] -> length 1.', '[1, 2, 3, 4] -> length 4.'],
  }));
}

// 7. gray-code
{
  const solve = (n) => Array.from({ length: 1 << n }, (_, i) => i ^ (i >> 1)).join(' ');
  const cases = [1, 2, 3, 4, 5, 6];
  for (let i = 0; i < 14; i++) cases.push(1 + rnd(10));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nprint(' '.join(str(i^(i>>1)) for i in range(1<<n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<(1<<n);i++){if(i>0)sb.append(' ');sb.append(i^(i>>1));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;for(int i=0;i<(1<<n);i++){if(i)cout<<' ';cout<<(i^(i>>1));}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<(1<<n);i++){if(i)putchar(32);printf("%d",i^(i>>1));}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'gray-code', title: 'Gray Code',
    description: 'Return the standard n-bit reflected Gray code sequence i ^ (i >> 1) for i in 0..2^n-1.',
    inputFormat: 'Single integer n.', outputFormat: '2^n space-separated integers.', constraints: '1 <= n <= 16',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i^(i>>1)', 'i'),
      java: rs.java.replace('i^(i>>1)', 'i'),
      cpp: rs.cpp.replace('(i^(i>>1))', 'i'),
      c: rs.c.replace('i^(i>>1)', 'i'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['0 1.', '0 1 3 2.'],
  }));
}

// 8. kth-smallest-instructions
{
  const C = Array.from({ length: 32 }, () => Array(32).fill(0));
  for (let i = 0; i <= 30; i++) { C[i][0] = 1; for (let j = 1; j <= i; j++) C[i][j] = C[i - 1][j - 1] + C[i - 1][j]; }
  const solve = ([r, c], k) => {
    let remV = r, remH = c, remK = k, out = '';
    for (let i = 0; i < r + c; i++) {
      if (remH > 0) {
        const ways = C[remH - 1 + remV][remV];
        if (remK <= ways) { out += 'H'; remH--; }
        else { out += 'V'; remK -= ways; remV--; }
      } else { out += 'V'; remV--; }
    }
    return out;
  };
  const cases = [[[2, 3], 1], [[2, 3], 2], [[2, 3], 3]];
  for (let i = 0; i < 17; i++) {
    const r = 1 + rnd(6), c = 1 + rnd(6), tot = C[r + c][r];
    cases.push([[r, c], 1 + rnd(tot)]);
  }
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\nr,c,k=d[1],d[2],d[3];o=[]\nfor _ in range(r+c):\n    if c>0:\n        w=math.comb(r+c-1,r)\n        if k<=w:o.append('H');c-=1\n        else:o.append('V');k-=w;r-=1\n    else:o.append('V');r-=1\nprint(''.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);sc.nextInt();int r=sc.nextInt(),c=sc.nextInt();long k=sc.nextLong();long[][]C=new long[32][32];for(int i=0;i<=30;i++){C[i][0]=1;for(int j=1;j<=i;j++)C[i][j]=C[i-1][j-1]+C[i-1][j];}StringBuilder sb=new StringBuilder();int tot=r+c;for(int i=0;i<tot;i++){if(c>0){long w=C[r+c-1][r];if(k<=w){sb.append('H');c--;}else{sb.append('V');k-=w;r--;}}else{sb.append('V');r--;}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){int m,r,c;long long k;if(!(cin>>m>>r>>c>>k))return 0;long long C[32][32]={};for(int i=0;i<=30;i++){C[i][0]=1;for(int j=1;j<=i;j++)C[i][j]=C[i-1][j-1]+C[i-1][j];}string o;int tot=r+c;for(int i=0;i<tot;i++){if(c>0){long long w=C[r+c-1][r];if(k<=w){o.push_back('H');c--;}else{o.push_back('V');k-=w;r--;}}else{o.push_back('V');r--;}}cout<<o<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int m,r,c;long long k;if(scanf("%d%d%d%lld",&m,&r,&c,&k)!=4)return 0;long long C[32][32]={};for(int i=0;i<=30;i++){C[i][0]=1;for(int j=1;j<=i;j++)C[i][j]=C[i-1][j-1]+C[i-1][j];}int tot=r+c;for(int i=0;i<tot;i++){if(c>0){long long w=C[r+c-1][r];if(k<=w){putchar('H');c--;}else{putchar('V');k-=w;r--;}}else{putchar('V');r--;}}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'kth-smallest-instructions', title: 'Kth Smallest Instructions',
    description: 'Return the k-th lexicographically smallest string of H (right) and V (down) moves to reach (row, col) from (0, 0).',
    inputFormat: 'Line 1: 2. Line 2: row col. Line 3: k.', outputFormat: 'String of H and V.', constraints: '1 <= row, col <= 15',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k<=w', 'k<w'),
      java: rs.java.replace('k<=w', 'k<w'),
      cpp: rs.cpp.replace('k<=w', 'k<w'),
      c: rs.c.replace('k<=w', 'k<w'),
    },
    pairs: cases, makeCase: ([d, k]) => ({ input: `2\n${d[0]} ${d[1]}\n${k}\n`, output: solve(d, k) }),
    explanations: ['HHHVV.', 'HHVHV.'],
  }));
}

// 9. largest-1-bordered-square
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const L = Array.from({ length: m }, () => Array(n).fill(0));
    const U = Array.from({ length: m }, () => Array(n).fill(0));
    let best = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === 1) {
      L[i][j] = (j > 0 ? L[i][j - 1] : 0) + 1;
      U[i][j] = (i > 0 ? U[i - 1][j] : 0) + 1;
      let len = Math.min(L[i][j], U[i][j]);
      while (len > best) {
        if (U[i][j - len + 1] >= len && L[i - len + 1][j] >= len) { best = len; break; }
        len--;
      }
    }
    return String(best * best);
  };
  const cases = [[[1, 1, 1], [1, 0, 1], [1, 1, 1]], [[1, 1, 0, 0]], [[0]]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nL=[[0]*n for _ in range(m)];U=[[0]*n for _ in range(m)];b=0\nfor i in range(m):\n    for j in range(n):\n        if g[i][j]:\n            L[i][j]=(L[i][j-1] if j else 0)+1;U[i][j]=(U[i-1][j] if i else 0)+1\n            k=min(L[i][j],U[i][j])\n            while k>b:\n                if U[i][j-k+1]>=k and L[i-k+1][j]>=k:b=k;break\n                k-=1\nprint(b*b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),b=0;int[][]L=new int[m][n],U=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(sc.nextInt()==1){L[i][j]=(j>0?L[i][j-1]:0)+1;U[i][j]=(i>0?U[i-1][j]:0)+1;for(int k=Math.min(L[i][j],U[i][j]);k>b;k--)if(U[i][j-k+1]>=k&&L[i-k+1][j]>=k){b=k;break;}}System.out.println(b*b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n,b=0;if(!(cin>>m>>n))return 0;vector<vector<int>>L(m,vector<int>(n,0)),U(m,vector<int>(n,0));for(int i=0;i<m;i++)for(int j=0;j<n;j++){int x;cin>>x;if(x){L[i][j]=(j?L[i][j-1]:0)+1;U[i][j]=(i?U[i-1][j]:0)+1;for(int k=min(L[i][j],U[i][j]);k>b;k--)if(U[i][j-k+1]>=k&&L[i-k+1][j]>=k){b=k;break;}}}cout<<b*b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint L[105][105],U[105][105];\nint main(void){int m,n,b=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){int x;scanf("%d",&x);if(x){L[i][j]=(j?L[i][j-1]:0)+1;U[i][j]=(i?U[i-1][j]:0)+1;int k=L[i][j]<U[i][j]?L[i][j]:U[i][j];for(;k>b;k--)if(U[i][j-k+1]>=k&&L[i-k+1][j]>=k){b=k;break;}}}printf("%d\\n",b*b);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'largest-1-bordered-square', title: 'Largest 1-Bordered Square',
    description: 'Return the area (number of elements) of the largest square subgrid with all 1s on its border.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('b*b', 'b'),
      java: rs.java.replace('b*b', 'b'),
      cpp: rs.cpp.replace('b*b', 'b'),
      c: rs.c.replace('b*b', 'b'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['3x3 bordered square -> area 9.', '1x1 -> area 1.'],
  }));
}

// 10. largest-color-value-in-a-directed-graph
{
  const solve = (colors, edges) => {
    const n = colors.length, adj = Array.from({ length: n }, () => []), ind = Array(n).fill(0);
    for (const [u, v] of edges) { adj[u].push(v); ind[v]++; }
    const dp = Array.from({ length: n }, () => Array(26).fill(0)), q = [];
    for (let i = 0; i < n; i++) if (ind[i] === 0) q.push(i);
    let vis = 0, ans = 0;
    while (q.length) {
      const u = q.shift();
      vis++;
      const c = colors.charCodeAt(u) - 97;
      dp[u][c]++;
      ans = Math.max(ans, dp[u][c]);
      for (const v of adj[u]) {
        for (let k = 0; k < 26; k++) if (dp[u][k] > dp[v][k]) dp[v][k] = dp[u][k];
        if (--ind[v] === 0) q.push(v);
      }
    }
    return String(vis === n ? ans : -1);
  };
  const cases = [['abaca', [[0, 1], [0, 2], [2, 3], [3, 4]]], ['a', [[0, 0]]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(6), cols = Array.from({ length: n }, () => 'abc'[rnd(3)]).join('');
    const es = [];
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(2)) es.push([u, v]);
    if (i % 5 === 0) es.push([n - 1, 0]);
    cases.push([cols, es]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=sys.stdin.read().split()\ncol=d[0];n=len(col);m=int(d[1]);adj=[[] for _ in range(n)];ind=[0]*n;p=3\nfor _ in range(m):u,v=int(d[p]),int(d[p+1]);p+=2;adj[u].append(v);ind[v]+=1\ndp=[[0]*26 for _ in range(n)];q=deque(i for i in range(n) if ind[i]==0);vis=ans=0\nwhile q:\n    u=q.popleft();vis+=1;c=ord(col[u])-97;dp[u][c]+=1;ans=max(ans,dp[u][c])\n    for v in adj[u]:\n        for k in range(26):\n            if dp[u][k]>dp[v][k]:dp[v][k]=dp[u][k]\n        ind[v]-=1\n        if ind[v]==0:q.append(v)\nprint(ans if vis==n else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String col=sc.next();int n=col.length(),m=sc.nextInt();sc.nextInt();List<Integer>[]adj=new List[n];for(int i=0;i<n;i++)adj[i]=new ArrayList<>();int[]ind=new int[n];for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();adj[u].add(v);ind[v]++;}int[][]dp=new int[n][26];Queue<Integer>q=new ArrayDeque<>();for(int i=0;i<n;i++)if(ind[i]==0)q.add(i);int vis=0,ans=0;while(!q.isEmpty()){int u=q.poll();vis++;int c=col.charAt(u)-'a';ans=Math.max(ans,++dp[u][c]);for(int v:adj[u]){for(int k=0;k<26;k++)dp[v][k]=Math.max(dp[v][k],dp[u][k]);if(--ind[v]==0)q.add(v);}}System.out.println(vis==n?ans:-1);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){string col;int m,c0;if(!(cin>>col>>m>>c0))return 0;int n=col.size();vector<vector<int>>adj(n);vector<int>ind(n,0);for(int i=0;i<m;i++){int u,v;cin>>u>>v;adj[u].push_back(v);ind[v]++;}vector<vector<int>>dp(n,vector<int>(26,0));queue<int>q;for(int i=0;i<n;i++)if(!ind[i])q.push(i);int vis=0,ans=0;while(!q.empty()){int u=q.front();q.pop();vis++;int c=col[u]-'a';ans=max(ans,++dp[u][c]);for(int v:adj[u]){for(int k=0;k<26;k++)dp[v][k]=max(dp[v][k],dp[u][k]);if(--ind[v]==0)q.push(v);}}cout<<(vis==n?ans:-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar col[100005];int head[100005],to[100005],nxt[100005],ind[100005],dp[100005][26],q[100005],ec=0;\nint main(void){int m,c0;if(scanf("%100000s%d%d",col,&m,&c0)!=3)return 0;int n=strlen(col);for(int i=0;i<n;i++)head[i]=-1;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);to[ec]=v;nxt[ec]=head[u];head[u]=ec++;ind[v]++;}int h=0,t=0,vis=0,ans=0;for(int i=0;i<n;i++)if(!ind[i])q[t++]=i;while(h<t){int u=q[h++];vis++;int c=col[u]-'a';if(++dp[u][c]>ans)ans=dp[u][c];for(int e=head[u];e!=-1;e=nxt[e]){int v=to[e];for(int k=0;k<26;k++)if(dp[u][k]>dp[v][k])dp[v][k]=dp[u][k];if(--ind[v]==0)q[t++]=v;}}printf("%d\\n",vis==n?ans:-1);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'largest-color-value-in-a-directed-graph', title: 'Largest Color Value in a Directed Graph',
    description: 'Return the maximum frequency of any single color along any valid directed path, or -1 if the graph has a cycle.',
    inputFormat: 'Line 1: colors. Line 2: m 2. Next m lines: u v.', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 10^5',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('vis==n', 'True'),
      java: rs.java.replace('vis==n', 'true'),
      cpp: rs.cpp.replace('vis==n', 'true'),
      c: rs.c.replace('vis==n', '1'),
    },
    pairs: cases, makeCase: ([c, es]) => ({ input: `${c}\n${es.length} 2\n${es.map(x => x.join(' ')).join('\n')}${es.length ? '\n' : ''}`, output: solve(c, es) }),
    explanations: ['Path 0->2->3->4 has 3 a\'s.', 'Cycle 0->0 -> -1.'],
  }));
}

// 11. largest-combination-with-bitwise-and-greater-than-zero
{
  const solve = (a) => {
    let best = 0;
    for (let b = 0; b < 24; b++) {
      let cnt = 0;
      for (const x of a) if ((x >> b) & 1) cnt++;
      if (cnt > best) best = cnt;
    }
    return String(best);
  };
  const cases = [[16, 17, 71, 62, 12, 24, 14], [8, 8], [1, 2, 4]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(max(sum((x>>b)&1 for x in a) for b in range(25)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]cnt=new int[25];for(int i=0;i<n;i++){int x=sc.nextInt();for(int b=0;b<25;b++)cnt[b]+=(x>>b)&1;}int best=0;for(int c:cnt)best=Math.max(best,c);System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,cnt[25]={};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;for(int b=0;b<25;b++)cnt[b]+=(x>>b)&1;}cout<<*max_element(cnt,cnt+25)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,cnt[25]={},best=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);for(int b=0;b<25;b++){cnt[b]+=(x>>b)&1;if(cnt[b]>best)best=cnt[b];}}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'largest-combination-with-bitwise-and-greater-than-zero', title: 'Largest Combination With Bitwise AND Greater Than Zero',
    description: 'Return the size of the largest subset of candidates whose bitwise AND is > 0.',
    inputFormat: 'Line 1: n. Line 2: candidates.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n1 <= candidates[i] <= 10^7',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(25)', 'range(2)'),
      java: rs.java.replace('b<25', 'b<2'),
      cpp: rs.cpp.replace('b<25', 'b<2'),
      c: rs.c.replace('b<25', 'b<2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['4 numbers share bit 4 (16).', '2 numbers share bit 3 (8).'],
  }));
}

// 12. largest-component-size-by-common-factor
{
  const solve = (a) => {
    const mx = Math.max(...a), p = Array.from({ length: mx + 1 }, (_, i) => i);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    const unite = (x, y) => { const rx = find(x), ry = find(y); if (rx !== ry) p[rx] = ry; };
    for (const x of a) {
      for (let d = 2; d * d <= x; d++) {
        if (x % d === 0) { unite(x, d); unite(x, x / d); }
      }
    }
    const cnt = new Map();
    let best = 0;
    for (const x of a) {
      const r = find(x);
      const v = (cnt.get(r) || 0) + 1;
      cnt.set(r, v);
      if (v > best) best = v;
    }
    return String(best);
  };
  const cases = [[4, 6, 15, 35], [20, 50, 9, 63], [2, 3, 6, 7, 4, 12, 21, 39]];
  for (let i = 0; i < 17; i++) {
    const s = new Set();
    while (s.size < 3 + rnd(6)) s.add(2 + rnd(40));
    cases.push([...s]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mx=max(a);p=list(range(mx+1))\ndef f(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nfor x in a:\n    i=2\n    while i*i<=x:\n        if x%i==0:p[f(x)]=f(i);p[f(x)]=f(x//i)\n        i+=1\nprint(max(Counter(f(x) for x in a).values()))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int f(int[]p,int x){return p[x]==x?x:(p[x]=f(p,p[x]));}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();mx=Math.max(mx,a[i]);}int[]p=new int[mx+1];for(int i=0;i<=mx;i++)p[i]=i;for(int x:a)for(int d=2;d*d<=x;d++)if(x%d==0){p[f(p,x)]=f(p,d);p[f(p,x)]=f(p,x/d);}int[]cnt=new int[mx+1];int best=0;for(int x:a)best=Math.max(best,++cnt[f(p,x)]);System.out.println(best);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint f(vector<int>&p,int x){return p[x]==x?x:p[x]=f(p,p[x]);}\nint main(){int n,mx=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];mx=max(mx,a[i]);}vector<int>p(mx+1),cnt(mx+1,0);for(int i=0;i<=mx;i++)p[i]=i;for(int x:a)for(int d=2;d*d<=x;d++)if(x%d==0){p[f(p,x)]=f(p,d);p[f(p,x)]=f(p,x/d);}int best=0;for(int x:a)best=max(best,++cnt[f(p,x)]);cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[20005],p[100005],cnt[100005];\nint f(int x){return p[x]==x?x:(p[x]=f(p[x]));}\nint main(void){int n,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]>mx)mx=a[i];}for(int i=0;i<=mx;i++)p[i]=i;for(int i=0;i<n;i++){int x=a[i];for(int d=2;d*d<=x;d++)if(x%d==0){p[f(x)]=f(d);p[f(x)]=f(x/d);}}int best=0;for(int i=0;i<n;i++){int r=f(a[i]);if(++cnt[r]>best)best=cnt[r];}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'largest-component-size-by-common-factor', title: 'Largest Component Size by Common Factor',
    description: 'Two elements in nums are connected if they share a common factor > 1. Return the size of the largest connected component.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 2 * 10^4\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('p[f(x)]=f(x//i)', ''),
      java: rs.java.replace('p[f(p,x)]=f(p,x/d);', ''),
      cpp: rs.cpp.replace('p[f(p,x)]=f(p,x/d);', ''),
      c: rs.c.replace('p[f(x)]=f(x/d);', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['All 4 form one component.', '[20, 50] and [9, 63] -> size 2.'],
  }));
}

// 13. largest-multiple-of-three
{
  const solve = (ds) => {
    const cnt = Array(10).fill(0);
    let sum = 0;
    for (const d of ds) { cnt[d]++; sum += d; }
    const rem1 = [1, 4, 7, 2, 5, 8], rem2 = [2, 5, 8, 1, 4, 7];
    const drop = (order, times) => {
      for (const d of order) {
        while (cnt[d] > 0 && times > 0) { cnt[d]--; times--; }
      }
    };
    if (sum % 3 === 1) {
      if (cnt[1] + cnt[4] + cnt[7] >= 1) drop([1, 4, 7], 1);
      else drop([2, 5, 8], 2);
    } else if (sum % 3 === 2) {
      if (cnt[2] + cnt[5] + cnt[8] >= 1) drop([2, 5, 8], 1);
      else drop([1, 4, 7], 2);
    }
    let out = '';
    for (let d = 9; d >= 0; d--) out += String(d).repeat(cnt[d]);
    if (!out) return 'NONE';
    return out[0] === '0' ? '0' : out;
  };
  const cases = [[8, 1, 9], [8, 6, 7, 1, 0], [1], [0, 0, 0]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(8) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nc=[0]*10;s=0\nfor x in d[1:1+d[0]]:c[x]+=1;s+=x\ndef drop(o,k):\n    for x in o:\n        while c[x]>0 and k>0:c[x]-=1;k-=1\nif s%3==1:\n    if c[1]+c[4]+c[7]>=1:drop([1,4,7],1)\n    else:drop([2,5,8],2)\nelif s%3==2:\n    if c[2]+c[5]+c[8]>=1:drop([2,5,8],1)\n    else:drop([1,4,7],2)\nout=''.join(str(x)*c[x] for x in range(9,-1,-1))\nprint('NONE' if not out else ('0' if out[0]=='0' else out))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int[]c=new int[10];\n    static void drop(int[]o,int k){for(int x:o)while(c[x]>0&&k>0){c[x]--;k--;}}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),s=0;for(int i=0;i<n;i++){int x=sc.nextInt();c[x]++;s+=x;}if(s%3==1){if(c[1]+c[4]+c[7]>=1)drop(new int[]{1,4,7},1);else drop(new int[]{2,5,8},2);}else if(s%3==2){if(c[2]+c[5]+c[8]>=1)drop(new int[]{2,5,8},1);else drop(new int[]{1,4,7},2);}StringBuilder sb=new StringBuilder();for(int d=9;d>=0;d--)for(int k=0;k<c[d];k++)sb.append(d);System.out.println(sb.length()==0?"NONE":(sb.charAt(0)=='0'?"0":sb.toString()));}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint c[10];\nvoid drop(int a,int b,int d,int k){int o[3]={a,b,d};for(int x:o)while(c[x]>0&&k>0){c[x]--;k--;}}\nint main(){int n,s=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c[x]++;s+=x;}if(s%3==1){if(c[1]+c[4]+c[7]>=1)drop(1,4,7,1);else drop(2,5,8,2);}else if(s%3==2){if(c[2]+c[5]+c[8]>=1)drop(2,5,8,1);else drop(1,4,7,2);}string o;for(int d=9;d>=0;d--)o.append(c[d],'0'+d);cout<<(o.empty()?"NONE":(o[0]=='0'?"0":o))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint c[10];char o[10005];\nvoid drop(int a,int b,int d,int k){int r[3]={a,b,d};for(int i=0;i<3;i++)while(c[r[i]]>0&&k>0){c[r[i]]--;k--;}}\nint main(void){int n,s=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c[x]++;s+=x;}if(s%3==1){if(c[1]+c[4]+c[7]>=1)drop(1,4,7,1);else drop(2,5,8,2);}else if(s%3==2){if(c[2]+c[5]+c[8]>=1)drop(2,5,8,1);else drop(1,4,7,2);}int len=0;for(int d=9;d>=0;d--)for(int k=0;k<c[d];k++)o[len++]='0'+d;o[len]=0;puts(!len?"NONE":(o[0]=='0'?"0":o));return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'largest-multiple-of-three', title: 'Largest Multiple of Three',
    description: 'Return the largest multiple of 3 formed by concatenating any non-empty subset of digits (or NONE).',
    inputFormat: 'Line 1: n. Line 2: digits.', outputFormat: 'Digit string or NONE.', constraints: '1 <= digits.length <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("out[0]=='0'", 'False'),
      java: rs.java.replace("sb.charAt(0)=='0'", 'false'),
      cpp: rs.cpp.replace("o[0]=='0'", 'false'),
      c: rs.c.replace("o[0]=='0'", '0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['981.', '8760.'],
  }));
}

// 14. largest-plus-sign
{
  const solve = (n, mines) => {
    const g = Array.from({ length: n }, () => Array(n).fill(1));
    for (const [r, c] of mines) g[r][c] = 0;
    const dp = Array.from({ length: n }, () => Array(n).fill(n));
    for (let i = 0; i < n; i++) {
      let l = 0, r = 0, u = 0, d = 0;
      for (let j = 0, k = n - 1; j < n; j++, k--) {
        l = g[i][j] ? l + 1 : 0; dp[i][j] = Math.min(dp[i][j], l);
        r = g[i][k] ? r + 1 : 0; dp[i][k] = Math.min(dp[i][k], r);
        u = g[j][i] ? u + 1 : 0; dp[j][i] = Math.min(dp[j][i], u);
        d = g[k][i] ? d + 1 : 0; dp[k][i] = Math.min(dp[k][i], d);
      }
    }
    let ans = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) ans = Math.max(ans, dp[i][j]);
    return String(ans);
  };
  const cases = [[5, [[4, 2]]], [1, [[0, 0]]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(6), m = rnd(5);
    cases.push([n, Array.from({ length: m }, () => [rnd(n), rnd(n)])]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];g=[[1]*n for _ in range(n)]\nfor i in range(m):g[d[3+2*i]][d[4+2*i]]=0\ndp=[[n]*n for _ in range(n)]\nfor i in range(n):\n    l=r=u=dn=0\n    for j in range(n):\n        k=n-1-j\n        l=l+1 if g[i][j] else 0;dp[i][j]=min(dp[i][j],l)\n        r=r+1 if g[i][k] else 0;dp[i][k]=min(dp[i][k],r)\n        u=u+1 if g[j][i] else 0;dp[j][i]=min(dp[j][i],u)\n        dn=dn+1 if g[k][i] else 0;dp[k][i]=min(dp[k][i],dn)\nprint(max(max(row) for row in dp))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[][]g=new int[n][n],dp=new int[n][n];for(var r:g)Arrays.fill(r,1);for(var r:dp)Arrays.fill(r,n);for(int i=0;i<m;i++)g[sc.nextInt()][sc.nextInt()]=0;for(int i=0;i<n;i++){int l=0,r=0,u=0,d=0;for(int j=0,k=n-1;j<n;j++,k--){l=g[i][j]==1?l+1:0;dp[i][j]=Math.min(dp[i][j],l);r=g[i][k]==1?r+1:0;dp[i][k]=Math.min(dp[i][k],r);u=g[j][i]==1?u+1:0;dp[j][i]=Math.min(dp[j][i],u);d=g[k][i]==1?d+1:0;dp[k][i]=Math.min(dp[k][i],d);}}int ans=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)ans=Math.max(ans,dp[i][j]);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m,c0;if(!(cin>>n>>m>>c0))return 0;vector<vector<int>>g(n,vector<int>(n,1)),dp(n,vector<int>(n,n));for(int i=0;i<m;i++){int r,c;cin>>r>>c;g[r][c]=0;}for(int i=0;i<n;i++){int l=0,r=0,u=0,d=0;for(int j=0,k=n-1;j<n;j++,k--){l=g[i][j]?l+1:0;dp[i][j]=min(dp[i][j],l);r=g[i][k]?r+1:0;dp[i][k]=min(dp[i][k],r);u=g[j][i]?u+1:0;dp[j][i]=min(dp[j][i],u);d=g[k][i]?d+1:0;dp[k][i]=min(dp[k][i],d);}}int ans=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)ans=max(ans,dp[i][j]);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[505][505],dp[505][505];\nint main(void){int n,m,c0;if(scanf("%d%d%d",&n,&m,&c0)!=3)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){g[i][j]=1;dp[i][j]=n;}for(int i=0;i<m;i++){int r,c;scanf("%d%d",&r,&c);g[r][c]=0;}for(int i=0;i<n;i++){int l=0,r=0,u=0,d=0;for(int j=0,k=n-1;j<n;j++,k--){l=g[i][j]?l+1:0;if(l<dp[i][j])dp[i][j]=l;r=g[i][k]?r+1:0;if(r<dp[i][k])dp[i][k]=r;u=g[j][i]?u+1:0;if(u<dp[j][i])dp[j][i]=u;d=g[k][i]?d+1:0;if(d<dp[k][i])dp[k][i]=d;}}int ans=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(dp[i][j]>ans)ans=dp[i][j];printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'largest-plus-sign', title: 'Largest Plus Sign',
    description: 'Return the order of the largest axis-aligned plus sign of 1s in an n x n grid with given 0-mines.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: r c.', outputFormat: 'Single integer.', constraints: '1 <= n <= 500\n1 <= mines.length <= 5000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[k][i]=min(dp[k][i],dn)', ''),
      java: rs.java.replace('dp[k][i]=Math.min(dp[k][i],d);', ''),
      cpp: rs.cpp.replace('dp[k][i]=min(dp[k][i],d);', ''),
      c: rs.c.replace('if(d<dp[k][i])dp[k][i]=d;', ''),
    },
    pairs: cases, makeCase: ([n, ms]) => ({ input: `${n}\n${ms.length} 2\n${ms.map(x => x.join(' ')).join('\n')}${ms.length ? '\n' : ''}`, output: solve(n, ms) }),
    explanations: ['Order 2 plus sign.', 'Single mine at (0,0) -> 0.'],
  }));
}

// 15. largest-sum-of-averages
{
  const solve = (a, k) => {
    const n = a.length, p = Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) p[i + 1] = p[i] + a[i];
    let dp = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 0 : p[i] / i));
    for (let t = 2; t <= k; t++) {
      const ndp = Array(n + 1).fill(0);
      for (let i = t; i <= n; i++) {
        for (let j = t - 1; j < i; j++) ndp[i] = Math.max(ndp[i], dp[j] + (p[i] - p[j]) / (i - j));
      }
      dp = ndp;
    }
    return dp[n].toFixed(5);
  };
  const cases = [[[9, 1, 2, 3, 9], 3], [[1, 2, 3, 4, 5, 6, 7], 4]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(8);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), 1 + rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];p=[0]*(n+1)\nfor i in range(n):p[i+1]=p[i]+a[i]\ndp=[0.0]+[p[i]/i for i in range(1,n+1)]\nfor t in range(2,k+1):\n    ndp=[0.0]*(n+1)\n    for i in range(t,n+1):ndp[i]=max(dp[j]+(p[i]-p[j])/(i-j) for j in range(t-1,i))\n    dp=ndp\nprint(f"{dp[n]:.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();double[]p=new double[n+1],dp=new double[n+1];for(int i=1;i<=n;i++){p[i]=p[i-1]+sc.nextDouble();dp[i]=p[i]/i;}int k=sc.nextInt();for(int t=2;t<=k;t++){double[]ndp=new double[n+1];for(int i=t;i<=n;i++)for(int j=t-1;j<i;j++)ndp[i]=Math.max(ndp[i],dp[j]+(p[i]-p[j])/(i-j));dp=ndp;}System.out.printf(Locale.US,"%.5f%n",dp[n]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <iomanip>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<double>p(n+1,0),dp(n+1,0);for(int i=1;i<=n;i++){double x;cin>>x;p[i]=p[i-1]+x;dp[i]=p[i]/i;}int k;cin>>k;for(int t=2;t<=k;t++){vector<double>ndp(n+1,0);for(int i=t;i<=n;i++)for(int j=t-1;j<i;j++)ndp[i]=max(ndp[i],dp[j]+(p[i]-p[j])/(i-j));dp.swap(ndp);}cout<<fixed<<setprecision(5)<<dp[n]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\ndouble p[105],dp[105],ndp[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=1;i<=n;i++){double x;scanf("%lf",&x);p[i]=p[i-1]+x;dp[i]=p[i]/i;}int k;scanf("%d",&k);for(int t=2;t<=k;t++){for(int i=0;i<=n;i++)ndp[i]=0;for(int i=t;i<=n;i++)for(int j=t-1;j<i;j++){double v=dp[j]+(p[i]-p[j])/(i-j);if(v>ndp[i])ndp[i]=v;}for(int i=0;i<=n;i++)dp[i]=ndp[i];}printf("%.5f\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'largest-sum-of-averages', title: 'Largest Sum of Averages',
    description: 'Partition nums into at most k contiguous non-empty subarrays to maximize the sum of their averages (%.5f).',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Float formatted to 5 decimal places.', constraints: '1 <= k <= nums.length <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(2,k+1)', 'range(2,2)'),
      java: rs.java.replace('t<=k', 't<=1'),
      cpp: rs.cpp.replace('t<=k', 't<=1'),
      c: rs.c.replace('t<=k', 't<=1'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[9], [1,2,3], [9] -> 20.00000.', '20.50000.'],
  }));
}

// 16. last-day-where-you-can-still-cross
{
  const solve = (row, col, cells) => {
    const ok = (day) => {
      const g = Array.from({ length: row }, () => Array(col).fill(0));
      for (let i = 0; i < day; i++) g[cells[i][0] - 1][cells[i][1] - 1] = 1;
      const q = [];
      for (let c = 0; c < col; c++) if (g[0][c] === 0) { g[0][c] = 1; q.push([0, c]); }
      while (q.length) {
        const [r, c] = q.shift();
        if (r === row - 1) return true;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < row && nc >= 0 && nc < col && g[nr][nc] === 0) { g[nr][nc] = 1; q.push([nr, nc]); }
        }
      }
      return false;
    };
    let l = 0, r = cells.length;
    while (l < r) {
      const m = (l + r + 1) >> 1;
      if (ok(m)) l = m; else r = m - 1;
    }
    return String(l);
  };
  const cases = [
    [2, 2, [[1, 1], [2, 1], [1, 2], [2, 2]]],
    [2, 2, [[1, 1], [1, 2], [2, 1], [2, 2]]],
    [3, 3, [[1, 2], [2, 1], [3, 3], [2, 2], [1, 1], [1, 3], [2, 3], [3, 2], [3, 1]]],
  ];
  for (let i = 0; i < 17; i++) {
    const r = 2 + rnd(4), c = 2 + rnd(4), all = [];
    for (let x = 1; x <= r; x++) for (let y = 1; y <= c; y++) all.push([x, y]);
    all.sort(() => rnd(3) - 1);
    cases.push([r, c, all]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nR,C,m=d[0],d[1],d[2];cs=[(d[4+2*i]-1,d[5+2*i]-1) for i in range(m)]\ndef ok(day):\n    g=[[0]*C for _ in range(R)]\n    for i in range(day):g[cs[i][0]][cs[i][1]]=1\n    q=deque()\n    for c in range(C):\n        if g[0][c]==0:g[0][c]=1;q.append((0,c))\n    while q:\n        r,c=q.popleft()\n        if r==R-1:return True\n        for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n            nr,nc=r+dr,c+dc\n            if 0<=nr<R and 0<=nc<C and g[nr][nc]==0:g[nr][nc]=1;q.append((nr,nc))\n    return False\nl,r=0,m\nwhile l<r:\n    mid=(l+r+1)//2\n    if ok(mid):l=mid\n    else:r=mid-1\nprint(l)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int R,C,m;static int[][]cs;\n    static boolean ok(int day){int[][]g=new int[R][C];for(int i=0;i<day;i++)g[cs[i][0]][cs[i][1]]=1;Queue<int[]>q=new ArrayDeque<>();for(int c=0;c<C;c++)if(g[0][c]==0){g[0][c]=1;q.add(new int[]{0,c});}int[][]ds={{1,0},{-1,0},{0,1},{0,-1}};while(!q.isEmpty()){var cur=q.poll();int r=cur[0],c=cur[1];if(r==R-1)return true;for(var d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<R&&nc>=0&&nc<C&&g[nr][nc]==0){g[nr][nc]=1;q.add(new int[]{nr,nc});}}}return false;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);R=sc.nextInt();C=sc.nextInt();m=sc.nextInt();sc.nextInt();cs=new int[m][2];for(int i=0;i<m;i++){cs[i][0]=sc.nextInt()-1;cs[i][1]=sc.nextInt()-1;}int l=0,r=m;while(l<r){int mid=(l+r+1)/2;if(ok(mid))l=mid;else r=mid-1;}System.out.println(l);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint R,C,m;vector<pair<int,int>>cs;\nbool ok(int day){vector<vector<int>>g(R,vector<int>(C,0));for(int i=0;i<day;i++)g[cs[i].first][cs[i].second]=1;queue<pair<int,int>>q;for(int c=0;c<C;c++)if(!g[0][c]){g[0][c]=1;q.push({0,c});}int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(!q.empty()){auto[r,c]=q.front();q.pop();if(r==R-1)return 1;for(auto&d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<R&&nc>=0&&nc<C&&!g[nr][nc]){g[nr][nc]=1;q.push({nr,nc});}}}return 0;}\nint main(){int col;if(!(cin>>R>>C>>m>>col))return 0;cs.resize(m);for(int i=0;i<m;i++){cin>>cs[i].first>>cs[i].second;cs[i].first--;cs[i].second--;}int l=0,r=m;while(l<r){int mid=(l+r+1)/2;if(ok(mid))l=mid;else r=mid-1;}cout<<l<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint R,C,m,cr[20005],cc[20005],qr[20005],qc[20005];\nint ok(int day){int*g=calloc(R*C,sizeof(int));for(int i=0;i<day;i++)g[cr[i]*C+cc[i]]=1;int h=0,t=0;for(int c=0;c<C;c++)if(!g[c]){g[c]=1;qr[t]=0;qc[t++]=c;}int dr[4]={1,-1,0,0},dc[4]={0,0,1,-1},res=0;while(h<t){int r=qr[h],c=qc[h++];if(r==R-1){res=1;break;}for(int d=0;d<4;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<R&&nc>=0&&nc<C&&!g[nr*C+nc]){g[nr*C+nc]=1;qr[t]=nr;qc[t++]=nc;}}}free(g);return res;}\nint main(void){int col;if(scanf("%d%d%d%d",&R,&C,&m,&col)!=4)return 0;for(int i=0;i<m;i++){scanf("%d%d",cr+i,cc+i);cr[i]--;cc[i]--;}int l=0,r=m;while(l<r){int mid=(l+r+1)/2;if(ok(mid))l=mid;else r=mid-1;}printf("%d\\n",l);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'last-day-where-you-can-still-cross', title: 'Last Day Where You Can Still Cross',
    description: 'One cell floods each day; return the last day you can walk from top row to bottom row on 4-connected land.',
    inputFormat: 'Line 1: row. Line 2: col. Line 3: m 2. Next m lines: r c (1-indexed).', outputFormat: 'Single integer.', constraints: '2 <= row, col <= 2 * 10^4',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mid=(l+r+1)//2', 'mid=(l+r)//2').replace('l=mid', 'l=mid+1'),
      java: rs.java.replace('mid=(l+r+1)/2', 'mid=(l+r)/2').replace('l=mid;', 'l=mid+1;'),
      cpp: rs.cpp.replace('mid=(l+r+1)/2', 'mid=(l+r)/2').replace('l=mid;', 'l=mid+1;'),
      c: rs.c.replace('mid=(l+r+1)/2', 'mid=(l+r)/2').replace('l=mid;', 'l=mid+1;'),
    },
    pairs: cases, makeCase: ([r, c, cs]) => ({ input: `${r}\n${c}\n${cs.length} 2\n${cs.map(x => x.join(' ')).join('\n')}\n`, output: solve(r, c, cs) }),
    explanations: ['Day 2 is the last day.', 'Day 1 is the last day.'],
  }));
}

// 17. last-stone-weight-ii
{
  const solve = (a) => {
    const tot = a.reduce((x, y) => x + y, 0), half = Math.floor(tot / 2);
    const dp = Array(half + 1).fill(false);
    dp[0] = true;
    for (const x of a) for (let s = half; s >= x; s--) if (dp[s - x]) dp[s] = true;
    for (let s = half; s >= 0; s--) if (dp[s]) return String(tot - 2 * s);
    return String(tot);
  };
  const cases = [[2, 7, 4, 1, 8, 1], [31, 26, 33, 21, 40], [1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];tot=sum(a);h=tot//2;dp=1\nfor x in a:dp|=(dp<<x)&((1<<(h+1))-1)\nfor s in range(h,-1,-1):\n    if (dp>>s)&1:print(tot-2*s);break\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),tot=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}int h=tot/2;boolean[]dp=new boolean[h+1];dp[0]=true;for(int x:a)for(int s=h;s>=x;s--)dp[s]|=dp[s-x];for(int s=h;s>=0;s--)if(dp[s]){System.out.println(tot-2*s);return;}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,tot=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}int h=tot/2;vector<char>dp(h+1,0);dp[0]=1;for(int x:a)for(int s=h;s>=x;s--)dp[s]|=dp[s-x];for(int s=h;s>=0;s--)if(dp[s]){cout<<tot-2*s<<"\\n";return 0;}return 0;}\n`,
    c: `#include <stdio.h>\nint a[35];char dp[1505];\nint main(void){int n,tot=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}int h=tot/2;dp[0]=1;for(int i=0;i<n;i++)for(int s=h;s>=a[i];s--)dp[s]|=dp[s-a[i]];for(int s=h;s>=0;s--)if(dp[s]){printf("%d\\n",tot-2*s);return 0;}return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'last-stone-weight-ii', title: 'Last Stone Weight II',
    description: 'Repeatedly smash two stones (keeping |x - y| if unequal); return the minimum possible weight of the last remaining stone.',
    inputFormat: 'Line 1: n. Line 2: stones.', outputFormat: 'Single integer.', constraints: '1 <= stones.length <= 30\n1 <= stones[i] <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('tot-2*s', 'tot-s'),
      java: rs.java.replace('tot-2*s', 'tot-s'),
      cpp: rs.cpp.replace('tot-2*s', 'tot-s'),
      c: rs.c.replace('tot-2*s', 'tot-s'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Minimum final weight is 1.', 'Minimum final weight is 5.'],
  }));
}

// 18. least-operators-to-express-number
{
  const solve = (x, target) => {
    const memo = new Map();
    const dp = (t) => {
      if (t === 0) return 0;
      if (t < x) return Math.min(2 * t - 1, 2 * (x - t));
      if (memo.has(t)) return memo.get(t);
      let k = 0, p = 1;
      while (p * x <= t) { p *= x; k++; }
      let res = k + dp(t - p);
      if (p * x - t < t) res = Math.min(res, k + 1 + dp(p * x - t));
      memo.set(t, res);
      return res;
    };
    return String(dp(target));
  };
  const cases = [[3, 19], [5, 501], [100, 100000000]];
  for (let i = 0; i < 17; i++) cases.push([2 + rnd(10), 1 + rnd(5000)]);
  const rs = {
    python: `import sys\nfrom functools import lru_cache\nx,tgt=map(int,sys.stdin.read().split())\n@lru_cache(None)\ndef dp(t):\n    if t==0:return 0\n    if t<x:return min(2*t-1,2*(x-t))\n    k=0;p=1\n    while p*x<=t:p*=x;k+=1\n    res=k+dp(t-p)\n    if p*x-t<t:res=min(res,k+1+dp(p*x-t))\n    return res\nprint(dp(tgt))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static long x;static Map<Long,Integer>mp=new HashMap<>();\n    static int dp(long t){if(t==0)return 0;if(t<x)return (int)Math.min(2*t-1,2*(x-t));if(mp.containsKey(t))return mp.get(t);int k=0;long p=1;while(p*x<=t){p*=x;k++;}int res=k+dp(t-p);if(p*x-t<t)res=Math.min(res,k+1+dp(p*x-t));mp.put(t,res);return res;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);x=sc.nextLong();System.out.println(dp(sc.nextLong()));}\n}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nlong long x;unordered_map<long long,int>mp;\nint dp(long long t){if(t==0)return 0;if(t<x)return min(2*t-1,2*(x-t));if(mp.count(t))return mp[t];int k=0;long long p=1;while(p*x<=t){p*=x;k++;}int res=k+dp(t-p);if(p*x-t<t)res=min(res,k+1+dp(p*x-t));return mp[t]=res;}\nint main(){long long t;if(!(cin>>x>>t))return 0;cout<<dp(t)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long x,ks[20005];int vs[20005],sz=0;\nint dp(long long t){if(t==0)return 0;if(t<x){long long a=2*t-1,b=2*(x-t);return (int)(a<b?a:b);}for(int i=0;i<sz;i++)if(ks[i]==t)return vs[i];int k=0;long long p=1;while(p*x<=t){p*=x;k++;}int res=k+dp(t-p);if(p*x-t<t){int r2=k+1+dp(p*x-t);if(r2<res)res=r2;}if(sz<20000){ks[sz]=t;vs[sz++]=res;}return res;}\nint main(void){long long t;if(scanf("%lld%lld",&x,&t)!=2)return 0;printf("%d\\n",dp(t));return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'least-operators-to-express-number', title: 'Least Operators to Express Number',
    description: 'Express target using x and operators +, -, *, / (with standard precedence) using the fewest operators.',
    inputFormat: 'Line 1: x. Line 2: target.', outputFormat: 'Single integer.', constraints: '2 <= x <= 100\n1 <= target <= 2 * 10^8',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2*(x-t)', '2*x'),
      java: rs.java.replace('2*(x-t)', '2*x'),
      cpp: rs.cpp.replace('2*(x-t)', '2*x'),
      c: rs.c.replace('2*(x-t)', '2*x'),
    },
    pairs: cases, makeCase: ([x, t]) => ({ input: `${x}\n${t}\n`, output: solve(x, t) }),
    explanations: ['3 * 3 + 3 * 3 + 3 / 3 -> 5 operators.', '8 operators.'],
  }));
}

// 19. length-of-longest-fibonacci-subsequence
{
  const solve = (a) => {
    const n = a.length, mp = new Map();
    for (let i = 0; i < n; i++) mp.set(a[i], i);
    const dp = Array.from({ length: n }, () => Array(n).fill(2));
    let ans = 0;
    for (let j = 0; j < n; j++) for (let k = j + 1; k < n; k++) {
      const i = mp.get(a[k] - a[j]);
      if (i !== undefined && i < j) {
        dp[j][k] = dp[i][j] + 1;
        ans = Math.max(ans, dp[j][k]);
      }
    }
    return String(ans);
  };
  const cases = [[1, 2, 3, 4, 5, 6, 7, 8], [1, 3, 7, 11, 12, 14, 18], [1, 2, 4]];
  for (let i = 0; i < 17; i++) {
    const s = new Set();
    while (s.size < 4 + rnd(8)) s.add(1 + rnd(30));
    cases.push([...s].sort((x, y) => x - y));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];mp={x:i for i,x in enumerate(a)};dp=[[2]*n for _ in range(n)];ans=0\nfor j in range(n):\n    for k in range(j+1,n):\n        i=mp.get(a[k]-a[j],-1)\n        if 0<=i<j:dp[j][k]=dp[i][j]+1;ans=max(ans,dp[j][k])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){a[i]=sc.nextInt();mp.put(a[i],i);}int[][]dp=new int[n][n];int ans=0;for(int j=0;j<n;j++)for(int k=j+1;k<n;k++){int i=mp.getOrDefault(a[k]-a[j],-1);if(i>=0&&i<j){dp[j][k]=(dp[i][j]==0?2:dp[i][j])+1;ans=Math.max(ans,dp[j][k]);}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);unordered_map<int,int>mp;for(int i=0;i<n;i++){cin>>a[i];mp[a[i]]=i;}vector<vector<int>>dp(n,vector<int>(n,2));int ans=0;for(int j=0;j<n;j++)for(int k=j+1;k<n;k++){auto it=mp.find(a[k]-a[j]);if(it!=mp.end()&&it->second<j){dp[j][k]=dp[it->second][j]+1;ans=max(ans,dp[j][k]);}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],dp[1005][1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int ans=0;for(int j=1;j<n;j++){int i=0;for(int k=j+1;k<n;k++){while(i<j&&a[i]<a[k]-a[j])i++;if(i<j&&a[i]==a[k]-a[j]){dp[j][k]=(dp[i][j]?dp[i][j]:2)+1;if(dp[j][k]>ans)ans=dp[j][k];}}}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'length-of-longest-fibonacci-subsequence', title: 'Length of Longest Fibonacci Subsequence',
    description: 'Return the length of the longest Fibonacci-like subsequence (length >= 3) of strictly increasing arr, or 0.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Single integer.', constraints: '3 <= arr.length <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[i][j]+1', '3'),
      java: rs.java.replace('(dp[i][j]==0?2:dp[i][j])+1', '3'),
      cpp: rs.cpp.replace('dp[it->second][j]+1', '3'),
      c: rs.c.replace('(dp[i][j]?dp[i][j]:2)+1', '3'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,2,3,5,8] -> length 5.', '[1,11,12] / [3,11,14] / [7,11,18] -> 3.'],
  }));
}

// 20. length-of-the-longest-subsequence-that-sums-to-target
{
  const solve = (a, tgt) => {
    const dp = Array(tgt + 1).fill(-1);
    dp[0] = 0;
    for (const x of a) for (let s = tgt; s >= x; s--) if (dp[s - x] !== -1) dp[s] = Math.max(dp[s], dp[s - x] + 1);
    return String(dp[tgt]);
  };
  const cases = [[[1, 2, 3, 4, 5], 9], [[4, 1, 3, 2, 1, 5], 7], [[1, 1, 5, 4, 5], 3]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(8) }, () => 1 + rnd(10)), 1 + rnd(20)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];t=d[1+d[0]];dp=[-1]*(t+1);dp[0]=0\nfor x in a:\n    for s in range(t,x-1,-1):\n        if dp[s-x]!=-1 and dp[s-x]+1>dp[s]:dp[s]=dp[s-x]+1\nprint(dp[t])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt();int[]dp=new int[t+1];Arrays.fill(dp,-1);dp[0]=0;for(int x:a)for(int s=t;s>=x;s--)if(dp[s-x]!=-1)dp[s]=Math.max(dp[s],dp[s-x]+1);System.out.println(dp[t]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t;cin>>t;vector<int>dp(t+1,-1);dp[0]=0;for(int x:a)for(int s=t;s>=x;s--)if(dp[s-x]!=-1)dp[s]=max(dp[s],dp[s-x]+1);cout<<dp[t]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],dp[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int t;scanf("%d",&t);for(int i=1;i<=t;i++)dp[i]=-1;for(int i=0;i<n;i++)for(int s=t;s>=a[i];s--)if(dp[s-a[i]]!=-1&&dp[s-a[i]]+1>dp[s])dp[s]=dp[s-a[i]]+1;printf("%d\\n",dp[t]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'length-of-the-longest-subsequence-that-sums-to-target', title: 'Length of the Longest Subsequence That Sums to Target',
    description: 'Return the length of the longest subsequence of nums summing to target, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: target.', outputFormat: 'Single integer.', constraints: '1 <= nums.length, target <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[s-x]+1>dp[s]', 'dp[s]==-1'),
      java: rs.java.replace('Math.max(dp[s],dp[s-x]+1)', 'dp[s]==-1?dp[s-x]+1:dp[s]'),
      cpp: rs.cpp.replace('max(dp[s],dp[s-x]+1)', 'dp[s]==-1?dp[s-x]+1:dp[s]'),
      c: rs.c.replace('dp[s-a[i]]+1>dp[s]', 'dp[s]==-1'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['[1,3,5] or [1,2,6]? -> length 3.', 'Length 4.'],
  }));
}

// 21. lexicographical-numbers
{
  const solve = (n) => {
    const out = [];
    let cur = 1;
    for (let i = 0; i < n; i++) {
      out.push(cur);
      if (cur * 10 <= n) cur *= 10;
      else {
        while (cur % 10 === 9 || cur + 1 > n) cur = Math.floor(cur / 10);
        cur++;
      }
    }
    return out.join(' ');
  };
  const cases = [13, 2, 1, 25, 100];
  for (let i = 0; i < 15; i++) cases.push(1 + rnd(150));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());cur=1;o=[]\nfor _ in range(n):\n    o.append(str(cur))\n    if cur*10<=n:cur*=10\n    else:\n        while cur%10==9 or cur+1>n:cur//=10\n        cur+=1\nprint(' '.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),cur=1;StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(cur);if(cur*10<=n)cur*=10;else{while(cur%10==9||cur+1>n)cur/=10;cur++;}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,cur=1;if(!(cin>>n))return 0;for(int i=0;i<n;i++){if(i)cout<<' ';cout<<cur;if(cur*10<=n)cur*=10;else{while(cur%10==9||cur+1>n)cur/=10;cur++;}}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,cur=1;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",cur);if(cur*10<=n)cur*=10;else{while(cur%10==9||cur+1>n)cur/=10;cur++;}}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'lexicographical-numbers', title: 'Lexicographical Numbers',
    description: 'Return all integers in [1, n] sorted in lexicographical order in O(n) time and O(1) space.',
    inputFormat: 'Single integer n.', outputFormat: 'n space-separated integers.', constraints: '1 <= n <= 5 * 10^4',
    primaryTopicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.trie', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur*10<=n', 'False'),
      java: rs.java.replace('cur*10<=n', 'false'),
      cpp: rs.cpp.replace('cur*10<=n', 'false'),
      c: rs.c.replace('cur*10<=n', '0'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['1 10 11 12 13 2 3 4 5 6 7 8 9.', '1 2.'],
  }));
}

// 22. lexicographically-smallest-equivalent-string
{
  const solve = (s1, s2, base) => {
    const p = Array.from({ length: 26 }, (_, i) => i);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    for (let i = 0; i < s1.length; i++) {
      const a = find(s1.charCodeAt(i) - 97), b = find(s2.charCodeAt(i) - 97);
      if (a < b) p[b] = a; else p[a] = b;
    }
    return base.split('').map(c => String.fromCharCode(97 + find(c.charCodeAt(0) - 97))).join('');
  };
  const cases = [['parker', 'morris', 'parser'], ['hello', 'world', 'hold'], ['leetcode', 'programs', 'sourcecode']];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(6);
    cases.push([
      Array.from({ length: n }, () => 'abcdef'[rnd(6)]).join(''),
      Array.from({ length: n }, () => 'abcdef'[rnd(6)]).join(''),
      Array.from({ length: 4 + rnd(6) }, () => 'abcdef'[rnd(6)]).join(''),
    ]);
  }
  const rs = {
    python: `import sys\ns1,s2,b=sys.stdin.read().split();p=list(range(26))\ndef f(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nfor c1,c2 in zip(s1,s2):\n    x,y=f(ord(c1)-97),f(ord(c2)-97)\n    if x<y:p[y]=x\n    else:p[x]=y\nprint(''.join(chr(97+f(ord(c)-97)) for c in b))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int[]p=new int[26];\n    static int f(int x){return p[x]==x?x:(p[x]=f(p[x]));}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);String s1=sc.next(),s2=sc.next(),b=sc.next();for(int i=0;i<26;i++)p[i]=i;for(int i=0;i<s1.length();i++){int x=f(s1.charAt(i)-'a'),y=f(s2.charAt(i)-'a');if(x<y)p[y]=x;else p[x]=y;}StringBuilder sb=new StringBuilder();for(char c:b.toCharArray())sb.append((char)('a'+f(c-'a')));System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint p[26];\nint f(int x){return p[x]==x?x:p[x]=f(p[x]);}\nint main(){string s1,s2,b;if(!(cin>>s1>>s2>>b))return 0;for(int i=0;i<26;i++)p[i]=i;for(int i=0;i<(int)s1.size();i++){int x=f(s1[i]-'a'),y=f(s2[i]-'a');if(x<y)p[y]=x;else p[x]=y;}for(char&c:b)c='a'+f(c-'a');cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint p[26];\nint f(int x){return p[x]==x?x:(p[x]=f(p[x]));}\nint main(void){char s1[1005],s2[1005],b[1005];if(scanf("%1000s%1000s%1000s",s1,s2,b)!=3)return 0;for(int i=0;i<26;i++)p[i]=i;for(int i=0;s1[i];i++){int x=f(s1[i]-'a'),y=f(s2[i]-'a');if(x<y)p[y]=x;else p[x]=y;}for(int i=0;b[i];i++)putchar('a'+f(b[i]-'a'));putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'lexicographically-smallest-equivalent-string', title: 'Lexicographically Smallest Equivalent String',
    description: 'Using equivalence relations s1[i] == s2[i], return the lexicographically smallest string equivalent to baseStr.',
    inputFormat: '3 lines: s1, s2, baseStr.', outputFormat: 'Resulting string.', constraints: '1 <= s1.length, baseStr.length <= 1000',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if x<y:', 'if x>y:'),
      java: rs.java.replace('if(x<y)', 'if(x>y)'),
      cpp: rs.cpp.replace('if(x<y)', 'if(x>y)'),
      c: rs.c.replace('if(x<y)', 'if(x>y)'),
    },
    pairs: cases, makeCase: ([s1, s2, b]) => ({ input: `${s1}\n${s2}\n${b}\n`, output: solve(s1, s2, b) }),
    explanations: ['makkek.', 'hdld.'],
  }));
}

// 23. longest-common-subsequence-between-sorted-arrays
{
  const solve = (arrs) => {
    const cnt = Array(101).fill(0);
    for (const a of arrs) for (const x of a) cnt[x]++;
    const out = [];
    for (let i = 1; i <= 100; i++) if (cnt[i] === arrs.length) out.push(i);
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[[1, 3, 4], [1, 4, 7, 9]], [[2, 3, 6, 8], [1, 2, 3, 5, 6, 7, 10], [2, 3, 4, 6, 9]], [[1, 2], [3, 4]]];
  for (let i = 0; i < 17; i++) {
    const k = 2 + rnd(3), arrs = [];
    for (let j = 0; j < k; j++) {
      const s = new Set();
      while (s.size < 3 + rnd(5)) s.add(1 + rnd(10));
      arrs.push([...s].sort((x, y) => x - y));
    }
    cases.push(arrs);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nk=d[0];p=1;c=[0]*101\nfor _ in range(k):\n    m=d[p];p+=1\n    for x in d[p:p+m]:c[x]+=1\n    p+=m\no=[str(i) for i in range(1,101) if c[i]==k]\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();int[]c=new int[101];for(int i=0;i<k;i++){int m=sc.nextInt();for(int j=0;j<m;j++)c[sc.nextInt()]++;}StringBuilder sb=new StringBuilder();for(int i=1;i<=100;i++)if(c[i]==k){if(sb.length()>0)sb.append(' ');sb.append(i);}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int k,c[101]={};if(!(cin>>k))return 0;for(int i=0;i<k;i++){int m;cin>>m;for(int j=0;j<m;j++){int x;cin>>x;c[x]++;}}int f=0;for(int i=1;i<=100;i++)if(c[i]==k){if(f)cout<<' ';cout<<i;f=1;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int k,c[101]={};if(scanf("%d",&k)!=1)return 0;for(int i=0;i<k;i++){int m;scanf("%d",&m);for(int j=0;j<m;j++){int x;scanf("%d",&x);c[x]++;}}int f=0;for(int i=1;i<=100;i++)if(c[i]==k){if(f)putchar(32);printf("%d",i);f=1;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'longest-common-subsequence-between-sorted-arrays', title: 'Longest Common Subsequence Between Sorted Arrays',
    description: 'Return the longest common subsequence (in ascending order) of k strictly increasing arrays, or NONE.',
    inputFormat: 'Line 1: k. Next k lines: m_i followed by m_i integers.', outputFormat: 'Space-separated integers or NONE.', constraints: '2 <= k <= 100\n1 <= arrays[i][j] <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c[i]==k', 'c[i]>=1'),
      java: rs.java.replace('c[i]==k', 'c[i]>=1'),
      cpp: rs.cpp.replace('c[i]==k', 'c[i]>=1'),
      c: rs.c.replace('c[i]==k', 'c[i]>=1'),
    },
    pairs: cases, makeCase: (arrs) => ({ input: `${arrs.length}\n${arrs.map(a => `${a.length} ${a.join(' ')}`).join('\n')}\n`, output: solve(arrs) }),
    explanations: ['1 and 4 are common.', '2, 3, 6 are common.'],
  }));
}

// 24. longest-line-of-consecutive-one-in-matrix
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const dp = Array.from({ length: m }, () => Array.from({ length: n }, () => [0, 0, 0, 0]));
    let ans = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === 1) {
      dp[i][j][0] = (j > 0 ? dp[i][j - 1][0] : 0) + 1;
      dp[i][j][1] = (i > 0 ? dp[i - 1][j][1] : 0) + 1;
      dp[i][j][2] = (i > 0 && j > 0 ? dp[i - 1][j - 1][2] : 0) + 1;
      dp[i][j][3] = (i > 0 && j + 1 < n ? dp[i - 1][j + 1][3] : 0) + 1;
      ans = Math.max(ans, ...dp[i][j]);
    }
    return String(ans);
  };
  const cases = [[[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 1]], [[1, 1, 1, 1], [0, 1, 1, 0], [0, 0, 0, 1]], [[0, 0, 1], [0, 1, 0], [1, 0, 0]]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\ndp=[[[0]*4 for _ in range(n)] for _ in range(m)];ans=0\nfor i in range(m):\n    for j in range(n):\n        if g[i][j]:\n            dp[i][j][0]=(dp[i][j-1][0] if j else 0)+1\n            dp[i][j][1]=(dp[i-1][j][1] if i else 0)+1\n            dp[i][j][2]=(dp[i-1][j-1][2] if i and j else 0)+1\n            dp[i][j][3]=(dp[i-1][j+1][3] if i and j+1<n else 0)+1\n            ans=max(ans,*dp[i][j])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),ans=0;int[][][]dp=new int[m][n][4];for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(sc.nextInt()==1){dp[i][j][0]=(j>0?dp[i][j-1][0]:0)+1;dp[i][j][1]=(i>0?dp[i-1][j][1]:0)+1;dp[i][j][2]=(i>0&&j>0?dp[i-1][j-1][2]:0)+1;dp[i][j][3]=(i>0&&j+1<n?dp[i-1][j+1][3]:0)+1;for(int k=0;k<4;k++)ans=Math.max(ans,dp[i][j][k]);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <array>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n,ans=0;if(!(cin>>m>>n))return 0;vector<vector<array<int,4>>>dp(m,vector<array<int,4>>(n,{0,0,0,0}));for(int i=0;i<m;i++)for(int j=0;j<n;j++){int x;cin>>x;if(x){dp[i][j][0]=(j?dp[i][j-1][0]:0)+1;dp[i][j][1]=(i?dp[i-1][j][1]:0)+1;dp[i][j][2]=(i&&j?dp[i-1][j-1][2]:0)+1;dp[i][j][3]=(i&&j+1<n?dp[i-1][j+1][3]:0)+1;for(int k=0;k<4;k++)ans=max(ans,dp[i][j][k]);}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint dp[505][505][4];\nint main(void){int m,n,ans=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){int x;scanf("%d",&x);if(x){dp[i][j][0]=(j?dp[i][j-1][0]:0)+1;dp[i][j][1]=(i?dp[i-1][j][1]:0)+1;dp[i][j][2]=(i&&j?dp[i-1][j-1][2]:0)+1;dp[i][j][3]=(i&&j+1<n?dp[i-1][j+1][3]:0)+1;for(int k=0;k<4;k++)if(dp[i][j][k]>ans)ans=dp[i][j][k];}}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'longest-line-of-consecutive-one-in-matrix', title: 'Longest Line of Consecutive One in Matrix',
    description: 'Return the length of the longest line of consecutive 1s (horizontal, vertical, diagonal, or anti-diagonal) in mat.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 500',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[i-1][j+1][3]', '0'),
      java: rs.java.replace('dp[i-1][j+1][3]', '0'),
      cpp: rs.cpp.replace('dp[i-1][j+1][3]', '0'),
      c: rs.c.replace('dp[i-1][j+1][3]', '0'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Diagonal of length 3.', 'Horizontal line of length 4.'],
  }));
}

// 25. longest-mountain-in-array
{
  const solve = (a) => {
    let ans = 0, i = 1;
    while (i < a.length) {
      let up = 0, dn = 0;
      while (i < a.length && a[i] > a[i - 1]) { up++; i++; }
      while (i < a.length && a[i] < a[i - 1]) { dn++; i++; }
      if (up > 0 && dn > 0) ans = Math.max(ans, up + dn + 1);
      while (i < a.length && a[i] === a[i - 1]) i++;
    }
    return String(ans);
  };
  const cases = [[2, 1, 4, 7, 3, 2, 5], [2, 2, 2], [1, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);ans=0;i=1\nwhile i<n:\n    u=dn=0\n    while i<n and a[i]>a[i-1]:u+=1;i+=1\n    while i<n and a[i]<a[i-1]:dn+=1;i+=1\n    if u and dn:ans=max(ans,u+dn+1)\n    while i<n and a[i]==a[i-1]:i+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int ans=0,i=1;while(i<n){int u=0,d=0;while(i<n&&a[i]>a[i-1]){u++;i++;}while(i<n&&a[i]<a[i-1]){d++;i++;}if(u>0&&d>0)ans=Math.max(ans,u+d+1);while(i<n&&a[i]==a[i-1])i++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int ans=0,i=1;while(i<n){int u=0,d=0;while(i<n&&a[i]>a[i-1]){u++;i++;}while(i<n&&a[i]<a[i-1]){d++;i++;}if(u>0&&d>0)ans=max(ans,u+d+1);while(i<n&&a[i]==a[i-1])i++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int ans=0,i=1;while(i<n){int u=0,d=0;while(i<n&&a[i]>a[i-1]){u++;i++;}while(i<n&&a[i]<a[i-1]){d++;i++;}if(u>0&&d>0&&u+d+1>ans)ans=u+d+1;while(i<n&&a[i]==a[i-1])i++;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17A.push(buildAdvSpec({
    slug: 'longest-mountain-in-array', title: 'Longest Mountain in Array',
    description: 'Return the length of the longest mountain subarray (strictly increasing then strictly decreasing, length >= 3), or 0.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('u and dn', 'u or dn'),
      java: rs.java.replace('u>0&&d>0', 'u>0||d>0'),
      cpp: rs.cpp.replace('u>0&&d>0', 'u>0||d>0'),
      c: rs.c.replace('u>0&&d>0', 'u>0||d>0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1, 4, 7, 3, 2] has length 5.', 'Flat [2, 2, 2] -> 0.'],
  }));
}

module.exports = { advancedLegacyRepairBatch17A };
