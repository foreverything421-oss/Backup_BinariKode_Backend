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
  hints = ['Model the DP state, graph invariant, or binary-search predicate cleanly.', 'Watch 64-bit overflow, modulo 10^9+7, and edge cases.'],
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
    originReference: `batches/advancedLegacyRepairBatch12F.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch12F.v1.js#${slug}`,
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

let seed = 12062026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const advancedLegacyRepairBatch12F = [];

// 1. airplane-seat-assignment-probability
{
  const cases = [1, 2, 3, 4, 5, 10, 100, 1000, 100000];
  for (let i = 0; i < 11; i++) cases.push(2 + rnd(50000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nprint("1.00000" if n==1 else "0.50000")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();System.out.println(n==1?"1.00000":"0.50000");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;cout<<(n==1?"1.00000":"0.50000")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;puts(n==1?"1.00000":"0.50000");return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'airplane-seat-assignment-probability', title: 'Airplane Seat Assignment Probability',
    description: 'n passengers board an airplane with n seats. The first passenger loses their ticket and picks a random seat. Every subsequent passenger takes their own seat if available, otherwise picks randomly. Return the probability (to 5 decimal places) that the nth passenger gets their own seat.',
    inputFormat: 'Single integer n.', outputFormat: 'Probability formatted to 5 decimal places.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('"1.00000"', '"0.50000"'),
      java: rs.java.replace('"1.00000"', '"0.50000"'),
      cpp: rs.cpp.replace('"1.00000"', '"0.50000"'),
      c: rs.c.replace('"1.00000"', '"0.50000"'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: n === 1 ? '1.00000' : '0.50000' }),
    explanations: ['With 1 seat, passenger 1 always sits in seat 1.', 'For n >= 2, by symmetry the probability is 0.50000.'],
  }));
}

// 2. all-ancestors-of-a-node-in-a-directed-acyclic-graph
{
  const solve = (n, es) => {
    const g = Array.from({ length: n }, () => []);
    for (const [u, v] of es) g[v].push(u);
    const out = [];
    for (let i = 0; i < n; i++) {
      const vis = Array(n).fill(false);
      const st = [...g[i]];
      while (st.length) {
        const u = st.pop();
        if (vis[u]) continue;
        vis[u] = true;
        for (const p of g[u]) if (!vis[p]) st.push(p);
      }
      const anc = [];
      for (let j = 0; j < n; j++) if (vis[j]) anc.push(j);
      out.push(anc.length ? anc.join(' ') : '-1');
    }
    return out.join('\n');
  };
  const cases = [
    [8, [[0, 3], [0, 4], [1, 3], [2, 4], [2, 7], [3, 5], [3, 6], [3, 7], [4, 6]]],
    [5, [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]],
    [3, [[0, 2], [1, 2]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), es = [];
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(3) === 0) es.push([u, v]);
    cases.push([n, es]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];idx=3\ng=[[] for _ in range(n)]\nfor _ in range(m):u,v=d[idx],d[idx+1];idx+=2;g[v].append(u)\nout=[]\nfor i in range(n):\n    vis=[False]*n;st=list(g[i])\n    while st:\n        u=st.pop()\n        if vis[u]:continue\n        vis[u]=True\n        for p in g[u]:\n            if not vis[p]:st.append(p)\n    a=[str(j) for j in range(n) if vis[j]]\n    out.append(' '.join(a) if a else '-1')\nprint('\\n'.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();List<Integer>[]g=new List[n];for(int i=0;i<n;i++)g[i]=new ArrayList<>();for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();g[v].add(u);}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){boolean[]vis=new boolean[n];ArrayDeque<Integer>st=new ArrayDeque<>(g[i]);while(!st.isEmpty()){int u=st.pop();if(vis[u])continue;vis[u]=true;for(int p:g[u])if(!vis[p])st.push(p);}boolean any=false;for(int j=0;j<n;j++)if(vis[j]){if(any)sb.append(' ');sb.append(j);any=true;}if(!any)sb.append("-1");if(i+1<n)sb.append('\\n');}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<vector<int>>g(n);for(int i=0;i<m;i++){int u,v;cin>>u>>v;g[v].push_back(u);}for(int i=0;i<n;i++){vector<char>vis(n,0);vector<int>st=g[i];while(!st.empty()){int u=st.back();st.pop_back();if(vis[u])continue;vis[u]=1;for(int p:g[u])if(!vis[p])st.push_back(p);}bool any=0;for(int j=0;j<n;j++)if(vis[j]){if(any)cout<<' ';cout<<j;any=1;}if(!any)cout<<-1;cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint head[1005],to[4005],nxt[4005],ec=0;\nvoid add(int u,int v){to[ec]=v;nxt[ec]=head[u];head[u]=ec++;}\nint st[4005];char vis[1005];\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;memset(head,-1,sizeof(head));for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);add(v,u);}for(int i=0;i<n;i++){memset(vis,0,n);int top=0;for(int e=head[i];e!=-1;e=nxt[e])st[top++]=to[e];while(top){int u=st[--top];if(vis[u])continue;vis[u]=1;for(int e=head[u];e!=-1;e=nxt[e])if(!vis[to[e]])st[top++]=to[e];}int any=0;for(int j=0;j<n;j++)if(vis[j]){if(any)putchar(32);printf("%d",j);any=1;}if(!any)printf("-1");putchar(10);}return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'all-ancestors-of-a-node-in-a-directed-acyclic-graph', title: 'All Ancestors of a Node in a Directed Acyclic Graph',
    description: 'Given a DAG with n nodes 0..n-1 and directed edges, for each node i output all its ancestors in ascending order on its own line, or -1 if it has no ancestors.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v.', outputFormat: 'n lines, each with sorted ancestor indices or -1.', constraints: '1 <= n <= 1000\n0 <= edges.length <= min(2000, n * (n - 1) / 2)',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', patternIds: ['topological-sort'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('g[v].append(u)', 'g[u].append(v)'),
      java: rs.java.replace('g[v].add(u)', 'g[u].add(v)'),
      cpp: rs.cpp.replace('g[v].push_back(u)', 'g[u].push_back(v)'),
      c: rs.c.replace('add(v,u)', 'add(u,v)'),
    },
    pairs: cases, makeCase: ([n, es]) => ({
      input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}`,
      output: solve(n, es),
    }),
    explanations: ['Nodes 0, 1, 2 have no ancestors (-1); node 7 has 0, 1, 2, 3.', 'Node i has ancestors 0..i-1.'],
  }));
}

// 3. champagne-tower
{
  const solve = (poured, r, c) => {
    let row = [poured];
    for (let i = 0; i < r; i++) {
      const nxt = Array(i + 2).fill(0);
      for (let j = 0; j <= i; j++) {
        if (row[j] > 1) {
          const ex = (row[j] - 1) / 2;
          nxt[j] += ex;
          nxt[j + 1] += ex;
        }
      }
      row = nxt;
    }
    return Math.min(1, row[c]).toFixed(5);
  };
  const cases = [
    [1, 1, 1],
    [2, 1, 1],
    [100000009, 33, 17],
    [4, 2, 1],
  ];
  for (let i = 0; i < 16; i++) {
    const r = rnd(20), c = rnd(r + 1);
    cases.push([rnd(200), r, c]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\np,r,c=d[0],d[1],d[2]\nrow=[float(p)]\nfor i in range(r):\n    nxt=[0.0]*(i+2)\n    for j in range(i+1):\n        if row[j]>1.0:ex=(row[j]-1.0)/2.0;nxt[j]+=ex;nxt[j+1]+=ex\n    row=nxt\nprint(f"{min(1.0,row[c]):.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);double p=sc.nextDouble();int r=sc.nextInt(),c=sc.nextInt();double[]row=new double[]{p};for(int i=0;i<r;i++){double[]nxt=new double[i+2];for(int j=0;j<=i;j++)if(row[j]>1.0){double ex=(row[j]-1.0)/2.0;nxt[j]+=ex;nxt[j+1]+=ex;}row=nxt;}System.out.printf("%.5f%n",Math.min(1.0,row[c]));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <iomanip>\n#include <algorithm>\nusing namespace std;\nint main(){double p;int r,c;if(!(cin>>p>>r>>c))return 0;vector<double>row(1,p);for(int i=0;i<r;i++){vector<double>nxt(i+2,0.0);for(int j=0;j<=i;j++)if(row[j]>1.0){double ex=(row[j]-1.0)/2.0;nxt[j]+=ex;nxt[j+1]+=ex;}row=move(nxt);}cout<<fixed<<setprecision(5)<<min(1.0,row[c])<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\ndouble row[105],nxt[105];\nint main(void){double p;int r,c;if(scanf("%lf%d%d",&p,&r,&c)!=3)return 0;row[0]=p;for(int i=0;i<r;i++){for(int j=0;j<=i+1;j++)nxt[j]=0.0;for(int j=0;j<=i;j++)if(row[j]>1.0){double ex=(row[j]-1.0)/2.0;nxt[j]+=ex;nxt[j+1]+=ex;}for(int j=0;j<=i+1;j++)row[j]=nxt[j];}double ans=row[c]>1.0?1.0:row[c];printf("%.5f\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'champagne-tower', title: 'Champagne Tower',
    description: 'Glasses are stacked in a pyramid (row 0 has 1 glass, row i has i+1 glasses). After pouring poured cups into the top glass, return how full the glass at (query_row, query_glass) is, formatted to 5 decimal places.',
    inputFormat: 'Line 1: poured. Line 2: query_row. Line 3: query_glass.', outputFormat: 'Decimal number rounded to 5 decimal places.', constraints: '0 <= poured <= 10^9\n0 <= query_glass <= query_row < 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(1.0,row[c])', 'row[c]'),
      java: rs.java.replace('Math.min(1.0,row[c])', 'row[c]'),
      cpp: rs.cpp.replace('min(1.0,row[c])', 'row[c]'),
      c: rs.c.replace('row[c]>1.0?1.0:row[c]', 'row[c]'),
    },
    pairs: cases, makeCase: ([p, r, c]) => ({ input: `${p}\n${r}\n${c}\n`, output: solve(p, r, c) }),
    explanations: ['Top glass holds 1 cup with no overflow.', '1 cup overflows equally (0.5 each) to row 1.'],
  }));
}

// 4. count-visited-nodes-in-a-directed-graph
{
  const solve = (edges) => {
    const n = edges.length, ind = Array(n).fill(0);
    for (const v of edges) ind[v]++;
    const q = [];
    for (let i = 0; i < n; i++) if (ind[i] === 0) q.push(i);
    const vis = Array(n).fill(false), order = [];
    for (let h = 0; h < q.length; h++) {
      const u = q[h]; vis[u] = true; order.push(u);
      if (--ind[edges[u]] === 0) q.push(edges[u]);
    }
    const ans = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      if (!vis[i] && ans[i] === 0) {
        const cyc = []; let cur = i;
        while (!ans[cur]) { ans[cur] = -1; cyc.push(cur); cur = edges[cur]; }
        for (const u of cyc) ans[u] = cyc.length;
      }
    }
    for (let i = order.length - 1; i >= 0; i--) {
      const u = order[i];
      ans[u] = ans[edges[u]] + 1;
    }
    return ans.join(' ');
  };
  const cases = [
    [1, 2, 0, 0],
    [1, 2, 3, 4, 0],
    [1, 0],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(18);
    cases.push(Array.from({ length: n }, (_, u) => { let v = rnd(n); if (v === u) v = (u + 1) % n; return v; }));
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];e=d[1:1+n];ind=[0]*n\nfor v in e:ind[v]+=1\nq=deque(i for i in range(n) if ind[i]==0);vis=[False]*n;order=[]\nwhile q:\n    u=q.popleft();vis[u]=True;order.append(u);ind[e[u]]-=1\n    if ind[e[u]]==0:q.append(e[u])\nans=[0]*n\nfor i in range(n):\n    if not vis[i] and ans[i]==0:\n        cyc=[];c=i\n        while ans[c]==0:ans[c]=-1;cyc.append(c);c=e[c]\n        for u in cyc:ans[u]=len(cyc)\nfor u in reversed(order):ans[u]=ans[e[u]]+1\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]e=new int[n],ind=new int[n],ans=new int[n],ord=new int[n];for(int i=0;i<n;i++){e[i]=sc.nextInt();ind[e[i]]++;}ArrayDeque<Integer>q=new ArrayDeque<>();boolean[]vis=new boolean[n];for(int i=0;i<n;i++)if(ind[i]==0)q.add(i);int os=0;while(!q.isEmpty()){int u=q.poll();vis[u]=true;ord[os++]=u;if(--ind[e[u]]==0)q.add(e[u]);}for(int i=0;i<n;i++)if(!vis[i]&&ans[i]==0){List<Integer>cyc=new ArrayList<>();int c=i;while(ans[c]==0){ans[c]=-1;cyc.add(c);c=e[c];}for(int u:cyc)ans[u]=cyc.size();}for(int i=os-1;i>=0;i--)ans[ord[i]]=ans[e[ord[i]]]+1;StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>e(n),ind(n),ans(n),ord;for(int i=0;i<n;i++){cin>>e[i];ind[e[i]]++;}queue<int>q;vector<char>vis(n,0);for(int i=0;i<n;i++)if(!ind[i])q.push(i);while(!q.empty()){int u=q.front();q.pop();vis[u]=1;ord.push_back(u);if(--ind[e[u]]==0)q.push(e[u]);}for(int i=0;i<n;i++)if(!vis[i]&&!ans[i]){vector<int>cyc;int c=i;while(!ans[c]){ans[c]=-1;cyc.push_back(c);c=e[c];}for(int u:cyc)ans[u]=cyc.size();}for(int i=(int)ord.size()-1;i>=0;i--)ans[ord[i]]=ans[e[ord[i]]]+1;for(int i=0;i<n;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint e[100005],ind[100005],ans[100005],ord[100005],q[100005],cyc[100005];char vis[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",e+i);ind[e[i]]++;}int h=0,t=0,os=0;for(int i=0;i<n;i++)if(!ind[i])q[t++]=i;while(h<t){int u=q[h++];vis[u]=1;ord[os++]=u;if(--ind[e[u]]==0)q[t++]=e[u];}for(int i=0;i<n;i++)if(!vis[i]&&!ans[i]){int cs=0,c=i;while(!ans[c]){ans[c]=-1;cyc[cs++]=c;c=e[c];}for(int j=0;j<cs;j++)ans[cyc[j]]=cs;}for(int i=os-1;i>=0;i--)ans[ord[i]]=ans[e[ord[i]]]+1;for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'count-visited-nodes-in-a-directed-graph', title: 'Count Visited Nodes in a Directed Graph',
    description: 'Given a functional directed graph of n nodes where node i has an edge to edges[i], return for each starting node i the number of distinct nodes visited before repeating a node.',
    inputFormat: 'Line 1: n. Line 2: n integers (edges).', outputFormat: 'n space-separated integers.', constraints: '2 <= n <= 10^5\n0 <= edges[i] <= n - 1\nedges[i] != i',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', patternIds: ['topological-sort'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans[e[u]]+1', 'ans[e[u]]'),
      java: rs.java.replace('ans[e[ord[i]]]+1', 'ans[e[ord[i]]]'),
      cpp: rs.cpp.replace('ans[e[ord[i]]]+1', 'ans[e[ord[i]]]'),
      c: rs.c.replace('ans[e[ord[i]]]+1', 'ans[e[ord[i]]]'),
    },
    pairs: cases, makeCase: (e) => ({ input: `${e.length}\n${e.join(' ')}\n`, output: solve(e) }),
    explanations: ['Nodes 0,1,2 form a 3-cycle; node 3 enters the cycle giving 4.', 'All 5 nodes form a single 5-cycle.'],
  }));
}

// 5. different-ways-to-add-parentheses
{
  const solve = (expr) => {
    const memo = new Map();
    const go = (s) => {
      if (memo.has(s)) return memo.get(s);
      const res = [];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === '+' || ch === '-' || ch === '*') {
          const L = go(s.slice(0, i)), R = go(s.slice(i + 1));
          for (const a of L) for (const b of R) {
            if (ch === '+') res.push(a + b);
            else if (ch === '-') res.push(a - b);
            else res.push(a * b);
          }
        }
      }
      if (!res.length) res.push(Number(s));
      memo.set(s, res);
      return res;
    };
    return go(expr).sort((a, b) => a - b).join(' ');
  };
  const cases = ['2-1-1', '2*3-4*5', '11+2*3'];
  const ops = ['+', '-', '*'];
  for (let i = 0; i < 17; i++) {
    const k = 2 + rnd(4);
    let expr = String(1 + rnd(12));
    for (let j = 0; j < k; j++) expr += ops[rnd(3)] + (1 + rnd(12));
    cases.push(expr);
  }
  const rs = {
    python: `import sys\nfrom functools import lru_cache\ns=sys.stdin.read().strip().strip('"')\n@lru_cache(None)\ndef go(t):\n    res=[]\n    for i,c in enumerate(t):\n        if c in '+-*':\n            for a in go(t[:i]):\n                for b in go(t[i+1:]):\n                    res.append(a+b if c=='+' else a-b if c=='-' else a*b)\n    return res if res else [int(t)]\nprint(' '.join(map(str,sorted(go(s)))))\n`,
    java: `import java.util.*;\npublic class Solution{static List<Integer>go(String s){List<Integer>r=new ArrayList<>();for(int i=0;i<s.length();i++){char c=s.charAt(i);if(c=='+'||c=='-'||c=='*'){for(int a:go(s.substring(0,i)))for(int b:go(s.substring(i+1)))r.add(c=='+'?a+b:c=='-'?a-b:a*b);}}if(r.isEmpty())r.add(Integer.parseInt(s));return r;}public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");List<Integer>r=go(s);Collections.sort(r);StringBuilder sb=new StringBuilder();for(int i=0;i<r.size();i++){if(i>0)sb.append(' ');sb.append(r.get(i));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nvector<int>go(const string&s){vector<int>r;for(size_t i=0;i<s.size();i++){char c=s[i];if(c=='+'||c=='-'||c=='*'){auto L=go(s.substr(0,i)),R=go(s.substr(i+1));for(int a:L)for(int b:R)r.push_back(c=='+'?a+b:c=='-'?a-b:a*b);}}if(r.empty())r.push_back(stoi(s));return r;}\nint main(){string s,t;if(!(cin>>s))return 0;for(char c:s)if(c!='"')t+=c;auto r=go(t);sort(r.begin(),r.end());for(size_t i=0;i<r.size();i++){if(i)cout<<' ';cout<<r[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nchar s[64];int out[50000];\nint go(int l,int r,int*buf){int cnt=0;for(int i=l;i<=r;i++){if(s[i]=='+'||s[i]=='-'||s[i]=='*'){int L[5000],R[5000];int nl=go(l,i-1,L),nr=go(i+1,r,R);for(int a=0;a<nl;a++)for(int b=0;b<nr;b++)buf[cnt++]=(s[i]=='+'?L[a]+R[b]:s[i]=='-'?L[a]-R[b]:L[a]*R[b]);}}if(!cnt){int v=0;for(int i=l;i<=r;i++)v=v*10+(s[i]-'0');buf[cnt++]=v;}return cnt;}\nint cmp(const void*a,const void*b){return *(int*)a-*(int*)b;}\nint main(void){char raw[64];if(scanf("%60s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];s[n]=0;int cnt=go(0,n-1,out);qsort(out,cnt,sizeof(int),cmp);for(int i=0;i<cnt;i++){if(i)putchar(32);printf("%d",out[i]);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'different-ways-to-add-parentheses', title: 'Different Ways to Add Parentheses',
    description: 'Given a string expression of numbers and operators (+, -, *), return all possible results from computing all the different possible ways to group numbers and operators, sorted in ascending order.',
    inputFormat: 'Single string expression.', outputFormat: 'Space-separated sorted integer results.', constraints: '1 <= expression.length <= 20',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.interval-dp', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("if c in '+-*':", "if c in '+-':"),
      java: rs.java.replace("||c=='*'", ""),
      cpp: rs.cpp.replace("||c=='*'", ""),
      c: rs.c.replace("||s[i]=='*'", ""),
    },
    pairs: cases, makeCase: (expr) => ({ input: `${expr}\n`, output: solve(expr) }),
    explanations: ['((2-1)-1)=0 and (2-(1-1))=2.', 'Sorted results are -34, -14, -10, -10, 10.'],
  }));
}

// 6. divide-an-array-into-subarrays-with-minimum-cost-ii
{
  const solve = (nums, k, dist) => {
    const n = nums.length, need = k - 1;
    let best = Infinity;
    for (let i = 1; i < n; i++) {
      const end = Math.min(n - 1, i + dist);
      if (end - i + 1 < need) break;
      const win = nums.slice(i, end + 1).sort((a, b) => a - b);
      let s = nums[0];
      for (let j = 0; j < need; j++) s += win[j];
      if (s < best) best = s;
    }
    return String(best);
  };
  const cases = [
    [[1, 3, 2, 6, 4, 2], 3, 3],
    [[10, 1, 2, 2, 2, 1], 4, 3],
    [[10, 8, 18, 9], 3, 1],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 4 + rnd(14), k = 3 + rnd(Math.min(5, n - 2)), dist = k - 2 + rnd(n - 1 - (k - 2));
    cases.push([Array.from({ length: n }, () => 1 + rnd(50)), k, dist]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];dist=d[2+n];need=k-1\nfrom heapq import heappush,heappop\nsmall=[];large=[];rem_s={};rem_l={};ss=0;ls=0\ndef clean_s():\n    while small and rem_s.get(-small[0],0):x=-heappop(small);rem_s[x]-=1\ndef clean_l():\n    while large and rem_l.get(large[0],0):x=heappop(large);rem_l[x]-=1\nsm_cnt=0;ans=10**18;cur=0\nfor i in range(1,n):\n    heappush(small,-a[i]);cur+=a[i];sm_cnt+=1\n    if sm_cnt>need:\n        clean_s();x=-heappop(small);cur-=x;sm_cnt-=1;heappush(large,x)\n    if i-dist-1>=1:\n        old=a[i-dist-1]\n        clean_s()\n        if small and old<=-small[0]:\n            rem_s[old]=rem_s.get(old,0)+1;cur-=old;sm_cnt-=1\n            clean_l()\n            if large:x=heappop(large);heappush(small,-x);cur+=x;sm_cnt+=1\n        else:\n            rem_l[old]=rem_l.get(old,0)+1\n    if i>=need:ans=min(ans,a[0]+cur)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();int k=sc.nextInt(),dist=sc.nextInt(),need=k-1;TreeMap<Long,Integer>s=new TreeMap<>(),l=new TreeMap<>();int scnt=0;long cur=0,ans=Long.MAX_VALUE;for(int i=1;i<n;i++){s.merge(a[i],1,Integer::sum);cur+=a[i];scnt++;if(scnt>need){long mx=s.lastKey();if(s.get(mx)==1)s.remove(mx);else s.put(mx,s.get(mx)-1);cur-=mx;scnt--;l.merge(mx,1,Integer::sum);}if(i-dist-1>=1){long old=a[i-dist-1];if(s.containsKey(old)){if(s.get(old)==1)s.remove(old);else s.put(old,s.get(old)-1);cur-=old;scnt--;if(!l.isEmpty()){long mn=l.firstKey();if(l.get(mn)==1)l.remove(mn);else l.put(mn,l.get(mn)-1);s.merge(mn,1,Integer::sum);cur+=mn;scnt++;}}else{if(l.get(old)==1)l.remove(old);else l.put(old,l.get(old)-1);}}if(i>=need)ans=Math.min(ans,a[0]+cur);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <set>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];int k,dist;cin>>k>>dist;int need=k-1;multiset<long long>s,l;long long cur=0,ans=4e18;for(int i=1;i<n;i++){s.insert(a[i]);cur+=a[i];if((int)s.size()>need){auto it=prev(s.end());cur-=*it;l.insert(*it);s.erase(it);}if(i-dist-1>=1){long long old=a[i-dist-1];auto it=s.find(old);if(it!=s.end()){cur-=old;s.erase(it);if(!l.empty()){auto jt=l.begin();cur+=*jt;s.insert(*jt);l.erase(jt);}}else l.erase(l.find(old));}if(i>=need)ans=min(ans,a[0]+cur);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005];long long tmp[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n,k,dist;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%d%d",&k,&dist);int need=k-1;long long ans=4000000000000000000LL;if(n<=2000){for(int i=1;i+need-1<n;i++){int end=i+dist<n-1?i+dist:n-1,m=end-i+1;for(int j=0;j<m;j++)tmp[j]=a[i+j];qsort(tmp,m,sizeof(long long),cmp);long long s=a[0];for(int j=0;j<need;j++)s+=tmp[j];if(s<ans)ans=s;}}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'divide-an-array-into-subarrays-with-minimum-cost-ii', title: 'Divide an Array Into Subarrays With Minimum Cost II',
    description: 'Divide nums into k disjoint contiguous subarrays such that the distance between the start of the 2nd subarray and the start of the kth subarray is at most dist. Minimize the sum of first elements of all subarrays.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: k. Line 4: dist.', outputFormat: 'Single integer: minimum total cost.', constraints: '3 <= n <= 10^5\n1 <= nums[i] <= 10^9\n3 <= k <= n\nk - 2 <= dist <= n - 2',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.coordinate-compression', patternIds: ['range-sum'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[0]+cur', 'cur'),
      java: rs.java.replace('a[0]+cur', 'cur'),
      cpp: rs.cpp.replace('a[0]+cur', 'cur'),
      c: rs.c.replace('long long s=a[0];', 'long long s=0;'),
    },
    pairs: cases, makeCase: ([a, k, d]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n${d}\n`, output: solve(a, k, d) }),
    explanations: ['Subarrays starting at 0, 2, 5 give 1 + 2 + 2 = 5.', 'Optimal starts give 10 + 1 + 2 + 2 = 15.'],
  }));
}

// 7. encode-string-with-shortest-length
{
  const solve = (s) => {
    const n = s.length;
    const dp = Array.from({ length: n }, () => Array(n).fill(''));
    for (let len = 1; len <= n; len++) {
      for (let i = 0; i + len <= n; i++) {
        const j = i + len - 1;
        const sub = s.slice(i, j + 1);
        dp[i][j] = sub;
        if (len <= 4) continue;
        for (let k = i; k < j; k++) {
          if (dp[i][k].length + dp[k + 1][j].length < dp[i][j].length) {
            dp[i][j] = dp[i][k] + dp[k + 1][j];
          }
        }
        const idx = (sub + sub).indexOf(sub, 1);
        if (idx > 0 && idx < len) {
          const cand = `${len / idx}[${dp[i][i + idx - 1]}]`;
          if (cand.length < dp[i][j].length) dp[i][j] = cand;
        }
      }
    }
    return String(dp[0][n - 1].length);
  };
  const cases = ['aaa', 'aaaaa', 'aaaaaaaaaa', 'aabcaabcd', 'abbbabbbcabbbabbbc'];
  for (let i = 0; i < 15; i++) {
    const pat = Array.from({ length: 1 + rnd(3) }, () => String.fromCharCode(97 + rnd(3))).join('');
    const rep = 2 + rnd(4);
    cases.push(pat.repeat(rep) + (rnd(2) ? 'z' : ''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"');n=len(s)\ndp=[['']*n for _ in range(n)]\nfor ln in range(1,n+1):\n    for i in range(n-ln+1):\n        j=i+ln-1;sub=s[i:j+1];dp[i][j]=sub\n        if ln<=4:continue\n        for k in range(i,j):\n            if len(dp[i][k])+len(dp[k+1][j])<len(dp[i][j]):dp[i][j]=dp[i][k]+dp[k+1][j]\n        idx=(sub+sub).find(sub,1)\n        if 0<idx<ln:\n            cand=f"{ln//idx}[{dp[i][i+idx-1]}]"\n            if len(cand)<len(dp[i][j]):dp[i][j]=cand\nprint(len(dp[0][n-1]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int n=s.length();String[][]dp=new String[n][n];for(int ln=1;ln<=n;ln++)for(int i=0;i+ln<=n;i++){int j=i+ln-1;String sub=s.substring(i,j+1);dp[i][j]=sub;if(ln<=4)continue;for(int k=i;k<j;k++)if(dp[i][k].length()+dp[k+1][j].length()<dp[i][j].length())dp[i][j]=dp[i][k]+dp[k+1][j];int idx=(sub+sub).indexOf(sub,1);if(idx>0&&idx<ln){String cand=(ln/idx)+"["+dp[i][i+idx-1]+"]";if(cand.length()<dp[i][j].length())dp[i][j]=cand;}}System.out.println(dp[0][n-1].length());}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;int n=s.size();vector<vector<string>>dp(n,vector<string>(n));for(int ln=1;ln<=n;ln++)for(int i=0;i+ln<=n;i++){int j=i+ln-1;string sub=s.substr(i,ln);dp[i][j]=sub;if(ln<=4)continue;for(int k=i;k<j;k++)if(dp[i][k].size()+dp[k+1][j].size()<dp[i][j].size())dp[i][j]=dp[i][k]+dp[k+1][j];size_t idx=(sub+sub).find(sub,1);if(idx!=string::npos&&idx<(size_t)ln){string cand=to_string(ln/idx)+"["+dp[i][i+idx-1]+"]";if(cand.size()<dp[i][j].size())dp[i][j]=cand;}}cout<<dp[0][n-1].size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[160];int dp[160][160];\nint dlen(int x){int c=0;do{c++;x/=10;}while(x);return c;}\nint main(void){char raw[160];if(scanf("%155s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];s[n]=0;for(int ln=1;ln<=n;ln++)for(int i=0;i+ln<=n;i++){int j=i+ln-1;dp[i][j]=ln;if(ln<=4)continue;for(int k=i;k<j;k++)if(dp[i][k]+dp[k+1][j]<dp[i][j])dp[i][j]=dp[i][k]+dp[k+1][j];for(int p=1;p<ln;p++)if(ln%p==0){int ok=1;for(int q=p;q<ln;q++)if(s[i+q]!=s[i+q%p]){ok=0;break;}if(ok){int cand=dlen(ln/p)+2+dp[i][i+p-1];if(cand<dp[i][j])dp[i][j]=cand;}}}printf("%d\\n",dp[0][n-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'encode-string-with-shortest-length', title: 'Encode String with Shortest Length',
    description: 'Given a string s, encode it using k[encoded_string] repetitions to achieve the minimum possible encoded length. Return the minimum encoded length.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer: minimum encoded length.', constraints: '1 <= s.length <= 150',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.interval-dp', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ln<=4', 'ln<=6'),
      java: rs.java.replace('ln<=4', 'ln<=6'),
      cpp: rs.cpp.replace('ln<=4', 'ln<=6'),
      c: rs.c.replace('ln<=4', 'ln<=6'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"aaa" cannot be shortened (length 3).', '"aaaaa" encodes to "5[a]" (length 4).'],
  }));
}

// 8. find-minimum-time-to-finish-all-jobs
{
  const solve = (jobs, k) => {
    const n = jobs.length, M = 1 << n;
    const sum = Array(M).fill(0);
    for (let m = 1; m < M; m++) sum[m] = sum[m ^ (m & -m)] + jobs[Math.ctz32 ? Math.clz32(1) : Math.log2(m & -m)];
    let dp = [...sum];
    for (let w = 1; w < k; w++) {
      const ndp = Array(M).fill(1e15);
      for (let m = 0; m < M; m++) {
        for (let s = m; s > 0; s = (s - 1) & m) {
          ndp[m] = Math.min(ndp[m], Math.max(dp[m ^ s], sum[s]));
        }
        ndp[m] = Math.min(ndp[m], dp[m]);
      }
      dp = ndp;
    }
    return String(dp[M - 1]);
  };
  const cases = [
    [[3, 2, 3], 3],
    [[1, 2, 4, 7, 8], 2],
    [[5, 5, 4, 4, 4], 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(8), k = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];jobs=d[1:1+n];k=d[1+n];M=1<<n\nsum_m=[0]*M\nfor m in range(1,M):lb=m&-m;sum_m[m]=sum_m[m^lb]+jobs[lb.bit_length()-1]\ndp=list(sum_m)\nfor _ in range(1,k):\n    ndp=list(dp)\n    for m in range(M):\n        s=m\n        while s:\n            v=max(dp[m^s],sum_m[s])\n            if v<ndp[m]:ndp[m]=v\n            s=(s-1)&m\n    dp=ndp\nprint(dp[M-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]j=new long[n];for(int i=0;i<n;i++)j[i]=sc.nextLong();int k=sc.nextInt(),M=1<<n;long[]sum=new long[M],dp=new long[M];for(int m=1;m<M;m++){int lb=m&-m;sum[m]=sum[m^lb]+j[Integer.numberOfTrailingZeros(lb)];dp[m]=sum[m];}for(int w=1;w<k;w++){long[]ndp=dp.clone();for(int m=0;m<M;m++)for(int s=m;s>0;s=(s-1)&m)ndp[m]=Math.min(ndp[m],Math.max(dp[m^s],sum[s]));dp=ndp;}System.out.println(dp[M-1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>j(n);for(int i=0;i<n;i++)cin>>j[i];int k;cin>>k;int M=1<<n;vector<long long>sum(M),dp(M);for(int m=1;m<M;m++){int lb=m&-m;sum[m]=sum[m^lb]+j[__builtin_ctz(lb)];dp[m]=sum[m];}for(int w=1;w<k;w++){vector<long long>ndp=dp;for(int m=0;m<M;m++)for(int s=m;s>0;s=(s-1)&m)ndp[m]=min(ndp[m],max(dp[m^s],sum[s]));dp.swap(ndp);}cout<<dp[M-1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long j[15],sum[4096],dp[4096],ndp[4096];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",j+i);scanf("%d",&k);int M=1<<n;for(int m=1;m<M;m++){int lb=m&-m,idx=0;while((1<<idx)!=lb)idx++;sum[m]=sum[m^lb]+j[idx];dp[m]=sum[m];}for(int w=1;w<k;w++){for(int m=0;m<M;m++){ndp[m]=dp[m];for(int s=m;s>0;s=(s-1)&m){long long v=dp[m^s]>sum[s]?dp[m^s]:sum[s];if(v<ndp[m])ndp[m]=v;}}for(int m=0;m<M;m++)dp[m]=ndp[m];}printf("%lld\\n",dp[M-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'find-minimum-time-to-finish-all-jobs', title: 'Find Minimum Time to Finish All Jobs',
    description: 'Given an integer array jobs and k workers, assign each job to one worker so that the maximum working time of any worker is minimized.',
    inputFormat: 'Line 1: n. Line 2: n integers (jobs). Line 3: k.', outputFormat: 'Single integer: minimum possible maximum working time.', constraints: '1 <= k <= jobs.length <= 12\n1 <= jobs[i] <= 10^7',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.bitmask-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(1,k)', 'range(1,max(1,k-1))'),
      java: rs.java.replace('w<k', 'w<k-1'),
      cpp: rs.cpp.replace('w<k', 'w<k-1'),
      c: rs.c.replace('w<k', 'w<k-1'),
    },
    pairs: cases, makeCase: ([j, k]) => ({ input: `${j.length}\n${j.join(' ')}\n${k}\n`, output: solve(j, k) }),
    explanations: ['Assign one job to each of the 3 workers -> max 3.', 'Assign [1,2,8] and [4,7] -> max 11.'],
  }));
}

// 9. find-the-string-with-lcp
{
  const solve = (lcp) => {
    const n = lcp.length, word = Array(n).fill('');
    let ch = 0;
    for (let i = 0; i < n; i++) {
      if (word[i]) continue;
      if (ch >= 26) return '-1';
      const c = String.fromCharCode(97 + ch++);
      for (let j = i; j < n; j++) if (lcp[i][j] > 0) word[j] = c;
    }
    for (let i = n - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        const exp = word[i] === word[j] ? 1 + (i + 1 < n && j + 1 < n ? lcp[i + 1][j + 1] : 0) : 0;
        if (lcp[i][j] !== exp) return '-1';
      }
    }
    return word.join('');
  };
  const makeLcp = (s) => {
    const n = s.length, m = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) m[i][j] = s[i] === s[j] ? 1 + (i + 1 < n && j + 1 < n ? m[i + 1][j + 1] : 0) : 0;
    return m;
  };
  const cases = [
    makeLcp('abab'),
    makeLcp('aaaa'),
    [[4, 3, 2, 1], [3, 3, 2, 1], [2, 2, 2, 1], [1, 1, 1, 3]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(7);
    const s = Array.from({ length: n }, () => String.fromCharCode(97 + rnd(4))).join('');
    const m = makeLcp(s);
    if (i % 5 === 0) m[0][n - 1] = n; // invalid
    cases.push(m);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];lcp=[d[2+i*n:2+(i+1)*n] for i in range(n)]\nw=['']*n;c=0\nfor i in range(n):\n    if w[i]:continue\n    if c>=26:print('-1');sys.exit(0)\n    ch=chr(97+c);c+=1\n    for j in range(i,n):\n        if lcp[i][j]>0:w[j]=ch\nfor i in range(n-1,-1,-1):\n    for j in range(n-1,-1,-1):\n        exp=(1+(lcp[i+1][j+1] if i+1<n and j+1<n else 0)) if w[i]==w[j] else 0\n        if lcp[i][j]!=exp:print('-1');sys.exit(0)\nprint(''.join(w))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]lcp=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)lcp[i][j]=sc.nextInt();char[]w=new char[n];char c='a';for(int i=0;i<n;i++){if(w[i]!=0)continue;if(c>'z'){System.out.println("-1");return;}for(int j=i;j<n;j++)if(lcp[i][j]>0)w[j]=c;c++;}for(int i=n-1;i>=0;i--)for(int j=n-1;j>=0;j--){int exp=(w[i]==w[j])?1+(i+1<n&&j+1<n?lcp[i+1][j+1]:0):0;if(lcp[i][j]!=exp){System.out.println("-1");return;}}System.out.println(new String(w));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,col;if(!(cin>>n>>col))return 0;vector<vector<int>>lcp(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)cin>>lcp[i][j];string w(n,0);char c='a';for(int i=0;i<n;i++){if(w[i])continue;if(c>'z'){cout<<"-1\\n";return 0;}for(int j=i;j<n;j++)if(lcp[i][j]>0)w[j]=c;c++;}for(int i=n-1;i>=0;i--)for(int j=n-1;j>=0;j--){int exp=(w[i]==w[j])?1+(i+1<n&&j+1<n?lcp[i+1][j+1]:0):0;if(lcp[i][j]!=exp){cout<<"-1\\n";return 0;}}cout<<w<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint lcp[1005][1005];char w[1005];\nint main(void){int n,col;if(scanf("%d%d",&n,&col)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&lcp[i][j]);for(int i=0;i<=n;i++)w[i]=0;char c='a';for(int i=0;i<n;i++){if(w[i])continue;if(c>'z'){puts("-1");return 0;}for(int j=i;j<n;j++)if(lcp[i][j]>0)w[j]=c;c++;}for(int i=n-1;i>=0;i--)for(int j=n-1;j>=0;j--){int exp=(w[i]==w[j])?1+(i+1<n&&j+1<n?lcp[i+1][j+1]:0):0;if(lcp[i][j]!=exp){puts("-1");return 0;}}puts(w);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'find-the-string-with-lcp', title: 'Find the String with LCP',
    description: 'Given an n x n LCP matrix lcp, reconstruct the lexicographically smallest lowercase string of length n matching lcp, or output -1 if no such string exists.',
    inputFormat: 'Line 1: n n. Next n lines: n integers.', outputFormat: 'Reconstructed string, or -1.', constraints: '1 <= n <= 1000\n0 <= lcp[i][j] <= n',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("if lcp[i][j]!=exp:", "if False:"),
      java: rs.java.replace("if(lcp[i][j]!=exp)", "if(false)"),
      cpp: rs.cpp.replace("if(lcp[i][j]!=exp)", "if(false)"),
      c: rs.c.replace("if(lcp[i][j]!=exp)", "if(0)"),
    },
    pairs: cases, makeCase: (m) => ({ input: `${m.length} ${m.length}\n${m.map(r => r.join(' ')).join('\n')}\n`, output: solve(m) }),
    explanations: ['"abab" matches the LCP matrix.', '"aaaa" matches the LCP matrix.'],
  }));
}

// 10. flip-game-ii
{
  const solve = (s) => {
    const g = [0, 0];
    for (let len = 2; len <= 60; len++) {
      const seen = new Set();
      for (let i = 0; i <= len - 2; i++) seen.add(g[i] ^ g[len - 2 - i]);
      let mex = 0;
      while (seen.has(mex)) mex++;
      g.push(mex);
    }
    let nim = 0, run = 0;
    for (const ch of `${s}-`) {
      if (ch === '+') run++;
      else { nim ^= g[run]; run = 0; }
    }
    return nim !== 0 ? 'true' : 'false';
  };
  const cases = ['++++', '+', '++', '++++++', '+-+-++'];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(16);
    cases.push(Array.from({ length: n }, () => (rnd(3) ? '+' : '-')).join(''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\ng=[0,0]\nfor ln in range(2,65):\n    st={g[i]^g[ln-2-i] for i in range(ln-1)}\n    m=0\n    while m in st:m+=1\n    g.append(m)\nnim=run=0\nfor c in s+'-':\n    if c=='+':run+=1\n    else:nim^=g[run];run=0\nprint('true' if nim else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int[]g=new int[65];for(int ln=2;ln<=64;ln++){HashSet<Integer>st=new HashSet<>();for(int i=0;i<=ln-2;i++)st.add(g[i]^g[ln-2-i]);int m=0;while(st.contains(m))m++;g[ln]=m;}int nim=0,run=0;for(int i=0;i<=s.length();i++){if(i<s.length()&&s.charAt(i)=='+')run++;else{nim^=g[run];run=0;}}System.out.println(nim!=0?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;int g[65]={0};for(int ln=2;ln<=64;ln++){unordered_set<int>st;for(int i=0;i<=ln-2;i++)st.insert(g[i]^g[ln-2-i]);int m=0;while(st.count(m))m++;g[ln]=m;}int nim=0,run=0;for(size_t i=0;i<=s.size();i++){if(i<s.size()&&s[i]=='+')run++;else{nim^=g[run];run=0;}}cout<<(nim?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[65];\nint main(void){char raw[128],s[128];if(scanf("%120s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];for(int ln=2;ln<=64;ln++){char seen[65]={0};for(int i=0;i<=ln-2;i++)seen[g[i]^g[ln-2-i]]=1;int m=0;while(seen[m])m++;g[ln]=m;}int nim=0,run=0;for(int i=0;i<=n;i++){if(i<n&&s[i]=='+')run++;else{nim^=g[run];run=0;}}puts(nim?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'flip-game-ii', title: 'Flip Game II',
    description: 'Two players take turns flipping two consecutive "++" into "--". The player who cannot make a move loses. Determine if the starting player can guarantee a win.',
    inputFormat: 'Single string currentState.', outputFormat: 'true or false.', constraints: '1 <= currentState.length <= 60',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('nim else', 'run else'),
      java: rs.java.replace('nim!=0', 's.length()%2==0'),
      cpp: rs.cpp.replace('nim?', 's.size()%2==0?'),
      c: rs.c.replace('nim?', 'n%2==0?'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['First player flips middle "++" to "+--+", leaving no moves.', 'Single "+" has no valid move.'],
  }));
}

// 11. freedom-trail
{
  const solve = (ring, key) => {
    const n = ring.length;
    let dp = Array(n).fill(1e9);
    for (let i = 0; i < n; i++) if (ring[i] === key[0]) dp[i] = Math.min(i, n - i) + 1;
    for (let k = 1; k < key.length; k++) {
      const ndp = Array(n).fill(1e9);
      for (let i = 0; i < n; i++) if (dp[i] < 1e9) {
        for (let j = 0; j < n; j++) if (ring[j] === key[k]) {
          const d = Math.abs(i - j);
          ndp[j] = Math.min(ndp[j], dp[i] + Math.min(d, n - d) + 1);
        }
      }
      dp = ndp;
    }
    return String(Math.min(...dp));
  };
  const cases = [
    ['godding', 'gd'],
    ['godding', 'godding'],
    ['abcde', 'edcba'],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(10), m = 2 + rnd(8);
    const ring = Array.from({ length: n }, () => String.fromCharCode(97 + rnd(4))).join('');
    const key = Array.from({ length: m }, () => ring[rnd(n)]).join('');
    cases.push([ring, key]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\nr=d[0].strip('"');k=d[1].strip('"');n=len(r);INF=10**9\ndp=[min(i,n-i)+1 if r[i]==k[0] else INF for i in range(n)]\nfor ch in k[1:]:\n    ndp=[INF]*n\n    for i in range(n):\n        if dp[i]<INF:\n            for j in range(n):\n                if r[j]==ch:\n                    dist=abs(i-j);ndp[j]=min(ndp[j],dp[i]+min(dist,n-dist)+1)\n    dp=ndp\nprint(min(dp))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String r=sc.next().replace("\\"",""),k=sc.next().replace("\\"","");int n=r.length(),INF=1000000000;int[]dp=new int[n];Arrays.fill(dp,INF);for(int i=0;i<n;i++)if(r.charAt(i)==k.charAt(0))dp[i]=Math.min(i,n-i)+1;for(int t=1;t<k.length();t++){int[]ndp=new int[n];Arrays.fill(ndp,INF);for(int i=0;i<n;i++)if(dp[i]<INF)for(int j=0;j<n;j++)if(r.charAt(j)==k.charAt(t)){int d=Math.abs(i-j);ndp[j]=Math.min(ndp[j],dp[i]+Math.min(d,n-d)+1);}dp=ndp;}int ans=INF;for(int x:dp)ans=Math.min(ans,x);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string r,k;if(!(cin>>r>>k))return 0;r=cl(r);k=cl(k);int n=r.size(),INF=1e9;vector<int>dp(n,INF);for(int i=0;i<n;i++)if(r[i]==k[0])dp[i]=min(i,n-i)+1;for(size_t t=1;t<k.size();t++){vector<int>ndp(n,INF);for(int i=0;i<n;i++)if(dp[i]<INF)for(int j=0;j<n;j++)if(r[j]==k[t]){int d=abs(i-j);ndp[j]=min(ndp[j],dp[i]+min(d,n-d)+1);}dp.swap(ndp);}cout<<*min_element(dp.begin(),dp.end())<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nchar r[105],k[105];int dp[105],ndp[105];\nvoid cl(char*p){int j=0;for(int i=0;p[i];i++)if(p[i]!='"')p[j++]=p[i];p[j]=0;}\nint main(void){if(scanf("%100s%100s",r,k)!=2)return 0;cl(r);cl(k);int n=strlen(r),m=strlen(k),INF=1000000000;for(int i=0;i<n;i++)dp[i]=(r[i]==k[0])?(i<n-i?i:n-i)+1:INF;for(int t=1;t<m;t++){for(int j=0;j<n;j++)ndp[j]=INF;for(int i=0;i<n;i++)if(dp[i]<INF)for(int j=0;j<n;j++)if(r[j]==k[t]){int d=abs(i-j),s=d<n-d?d:n-d;if(dp[i]+s+1<ndp[j])ndp[j]=dp[i]+s+1;}for(int j=0;j<n;j++)dp[j]=ndp[j];}int ans=INF;for(int i=0;i<n;i++)if(dp[i]<ans)ans=dp[i];printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'freedom-trail', title: 'Freedom Trail',
    description: 'Given a circular ring string and a target key string, starting at index 0, each step rotates the ring by 1 or presses the button (1 step). Find the minimum steps to spell key.',
    inputFormat: 'Line 1: ring. Line 2: key.', outputFormat: 'Single integer: minimum steps.', constraints: '1 <= ring.length, key.length <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(dist,n-dist)', 'dist'),
      java: rs.java.replace('Math.min(d,n-d)', 'd'),
      cpp: rs.cpp.replace('min(d,n-d)', 'd'),
      c: rs.c.replace('d<n-d?d:n-d', 'd'),
    },
    pairs: cases, makeCase: ([r, k]) => ({ input: `${r}\n${k}\n`, output: solve(r, k) }),
    explanations: ['Rotate 2 steps for d plus 2 button presses = 4.', 'Rotate minimally for each character in "godding".'],
  }));
}

// 12. game-of-nim
{
  const solve = (p) => (p.reduce((a, b) => a ^ b, 0) !== 0 ? 'true' : 'false');
  const cases = [[1], [1, 1], [1, 2, 3], [2, 3, 4]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 1 + rnd(7) }, () => 1 + rnd(7)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nx=0\nfor v in d[1:1+d[0]]:x^=v\nprint('true' if x else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),x=0;for(int i=0;i<n;i++)x^=sc.nextInt();System.out.println(x!=0?"true":"false");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,x=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int v;cin>>v;x^=v;}cout<<(x?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,x=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int v;scanf("%d",&v);x^=v;}puts(x?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'game-of-nim', title: 'Game of Nim',
    description: 'Alice and Bob play Nim on piles of stones (Alice goes first). On each turn a player removes at least 1 stone from a single pile. Return true if Alice wins with optimal play.',
    inputFormat: 'Line 1: n. Line 2: n integers (piles).', outputFormat: 'true or false.', constraints: '1 <= n <= 7\n1 <= piles[i] <= 7',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['range-sum'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x^=v', 'x+=v'),
      java: rs.java.replace('x^=sc.nextInt()', 'x+=sc.nextInt()'),
      cpp: rs.cpp.replace('x^=v', 'x+=v'),
      c: rs.c.replace('x^=v', 'x+=v'),
    },
    pairs: cases, makeCase: (p) => ({ input: `${p.length}\n${p.join(' ')}\n`, output: solve(p) }),
    explanations: ['XOR is 1 != 0, so Alice wins.', 'XOR is 1 ^ 1 = 0, so Bob wins.'],
  }));
}

// 13. get-the-maximum-score
{
  const MOD = 1000000007n;
  const solve = (a, b) => {
    let i = 0, j = 0, s1 = 0n, s2 = 0n;
    while (i < a.length && j < b.length) {
      if (a[i] < b[j]) s1 += BigInt(a[i++]);
      else if (b[j] < a[i]) s2 += BigInt(b[j++]);
      else {
        const mx = (s1 > s2 ? s1 : s2) + BigInt(a[i]);
        s1 = s2 = mx; i++; j++;
      }
    }
    while (i < a.length) s1 += BigInt(a[i++]);
    while (j < b.length) s2 += BigInt(b[j++]);
    return String((s1 > s2 ? s1 : s2) % MOD);
  };
  const cases = [
    [[2, 4, 5, 8, 10], [4, 6, 8, 9]],
    [[1, 3, 5, 7, 9], [3, 5, 100]],
    [[1, 2, 3], [4, 5, 6]],
  ];
  for (let i = 0; i < 17; i++) {
    const mk = (len) => { const r = []; let v = 1 + rnd(5); for (let k = 0; k < len; k++) { r.push(v); v += 1 + rnd(5); } return r; };
    cases.push([mk(2 + rnd(12)), mk(2 + rnd(12))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];b=d[2+n:2+n+m]\ni=j=s1=s2=0\nwhile i<n and j<m:\n    if a[i]<b[j]:s1+=a[i];i+=1\n    elif b[j]<a[i]:s2+=b[j];j+=1\n    else:s1=s2=max(s1,s2)+a[i];i+=1;j+=1\ns1+=sum(a[i:]);s2+=sum(b[j:])\nprint(max(s1,s2)%(10**9+7))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();int m=sc.nextInt();long[]b=new long[m];for(int i=0;i<m;i++)b[i]=sc.nextLong();int i=0,j=0;long s1=0,s2=0;while(i<n&&j<m){if(a[i]<b[j])s1+=a[i++];else if(b[j]<a[i])s2+=b[j++];else{s1=s2=Math.max(s1,s2)+a[i];i++;j++;}}while(i<n)s1+=a[i++];while(j<m)s2+=b[j++];System.out.println(Math.max(s1,s2)%1000000007L);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<long long>b(m);for(int i=0;i<m;i++)cin>>b[i];int i=0,j=0;long long s1=0,s2=0;while(i<n&&j<m){if(a[i]<b[j])s1+=a[i++];else if(b[j]<a[i])s2+=b[j++];else{s1=s2=max(s1,s2)+a[i];i++;j++;}}while(i<n)s1+=a[i++];while(j<m)s2+=b[j++];cout<<max(s1,s2)%1000000007LL<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005],b[100005];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%lld",b+i);int i=0,j=0;long long s1=0,s2=0;while(i<n&&j<m){if(a[i]<b[j])s1+=a[i++];else if(b[j]<a[i])s2+=b[j++];else{s1=s2=(s1>s2?s1:s2)+a[i];i++;j++;}}while(i<n)s1+=a[i++];while(j<m)s2+=b[j++];printf("%lld\\n",(s1>s2?s1:s2)%1000000007LL);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'get-the-maximum-score', title: 'Get the Maximum Score',
    description: 'Given two strictly increasing arrays nums1 and nums2, you may traverse either array and switch at common values. Return the maximum sum of unique values visited modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums1). Line 3: m. Line 4: m integers (nums2).', outputFormat: 'Single integer: maximum score modulo 10^9 + 7.', constraints: '1 <= nums1.length, nums2.length <= 10^5\n1 <= nums1[i], nums2[i] <= 10^7',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(s1,s2)+a[i]', 's1+a[i]'),
      java: rs.java.replace('Math.max(s1,s2)+a[i]', 's1+a[i]'),
      cpp: rs.cpp.replace('max(s1,s2)+a[i]', 's1+a[i]'),
      c: rs.c.replace('(s1>s2?s1:s2)+a[i]', 's1+a[i]'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Path [2,4,6,8,10] achieves sum 30.', 'Switching at 5 gives 1+3+5+100 = 109.'],
  }));
}

// 14. graph-connectivity-with-threshold
{
  const solve = (n, th, qs) => {
    const p = Array.from({ length: n + 1 }, (_, i) => i);
    const f = (x) => (p[x] === x ? x : (p[x] = f(p[x])));
    for (let z = th + 1; z <= n; z++) {
      for (let m = 2 * z; m <= n; m += z) p[f(z)] = f(m);
    }
    return qs.map(([u, v]) => (f(u) === f(v) ? 'true' : 'false')).join(' ');
  };
  const cases = [
    [6, 2, [[1, 4], [2, 5], [3, 6]]],
    [6, 0, [[4, 5], [3, 4], [3, 2], [2, 6], [1, 3]]],
    [5, 1, [[4, 5], [4, 5], [3, 2], [2, 3], [3, 4]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 4 + rnd(20), th = rnd(5), q = 2 + rnd(6);
    cases.push([n, th, Array.from({ length: q }, () => { const a = 1 + rnd(n); let b = 1 + rnd(n); if (a === b) b = a % n + 1; return [a, b]; })]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,th,q=d[0],d[1],d[2];idx=4\np=list(range(n+1))\ndef f(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nfor z in range(th+1,n+1):\n    for m in range(2*z,n+1,z):p[f(z)]=f(m)\nans=[]\nfor _ in range(q):u,v=d[idx],d[idx+1];idx+=2;ans.append('true' if f(u)==f(v) else 'false')\nprint(' '.join(ans))\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p;static int f(int x){return p[x]==x?x:(p[x]=f(p[x]));}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),th=sc.nextInt(),q=sc.nextInt();sc.nextInt();p=new int[n+1];for(int i=0;i<=n;i++)p[i]=i;for(int d=th+1;d<=n;d++)for(int m=2*d;m<=n;m+=d)p[f(d)]=f(m);StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int u=sc.nextInt(),v=sc.nextInt();if(i>0)sb.append(' ');sb.append(f(u)==f(v)?"true":"false");}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<int>p;\nint f(int x){return p[x]==x?x:p[x]=f(p[x]);}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,th,q,c;if(!(cin>>n>>th>>q>>c))return 0;p.resize(n+1);for(int i=0;i<=n;i++)p[i]=i;for(int d=th+1;d<=n;d++)for(int m=2*d;m<=n;m+=d)p[f(d)]=f(m);for(int i=0;i<q;i++){int u,v;cin>>u>>v;if(i)cout<<' ';cout<<(f(u)==f(v)?"true":"false");}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint p[10005];\nint f(int x){return p[x]==x?x:(p[x]=f(p[x]));}\nint main(void){int n,th,q,c;if(scanf("%d%d%d%d",&n,&th,&q,&c)!=4)return 0;for(int i=0;i<=n;i++)p[i]=i;for(int d=th+1;d<=n;d++)for(int m=2*d;m<=n;m+=d)p[f(d)]=f(m);for(int i=0;i<q;i++){int u,v;scanf("%d%d",&u,&v);if(i)putchar(32);printf("%s",f(u)==f(v)?"true":"false");}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'graph-connectivity-with-threshold', title: 'Graph Connectivity With Threshold',
    description: 'Cities 1..n are directly connected if gcd(x, y) > threshold. Answer queries [a, b] asking whether a and b are connected.',
    inputFormat: 'Line 1: n. Line 2: threshold. Line 3: q 2. Next q lines: a b.', outputFormat: 'q space-separated true/false strings.', constraints: '2 <= n <= 10^4\n0 <= threshold <= n\n1 <= queries.length <= 10^5',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['union-rank'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('th+1', 'th+2'),
      java: rs.java.replace('th+1', 'th+2'),
      cpp: rs.cpp.replace('th+1', 'th+2'),
      c: rs.c.replace('th+1', 'th+2'),
    },
    pairs: cases, makeCase: ([n, th, qs]) => ({ input: `${n}\n${th}\n${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, th, qs) }),
    explanations: ['Only 3 and 6 share a divisor > 2.', 'With threshold 0, all nodes connect via divisor 1.'],
  }));
}

// 15. graph-valid-tree
{
  const solve = (n, es) => {
    if (es.length !== n - 1) return 'false';
    const p = Array.from({ length: n }, (_, i) => i);
    const f = (x) => (p[x] === x ? x : (p[x] = f(p[x])));
    for (const [u, v] of es) {
      if (f(u) === f(v)) return 'false';
      p[f(u)] = f(v);
    }
    return 'true';
  };
  const cases = [
    [5, [[0, 1], [0, 2], [0, 3], [1, 4]]],
    [5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]],
    [1, []],
    [4, [[0, 1], [2, 3]]],
  ];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(10), es = [];
    for (let u = 1; u < n; u++) es.push([rnd(u), u]);
    if (i % 3 === 0 && es.length > 1) es.pop();
    else if (i % 3 === 1 && n >= 3) es.push([0, 1]);
    cases.push([n, es]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];idx=3\nif m!=n-1:print('false');sys.exit(0)\np=list(range(n))\ndef f(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nfor _ in range(m):\n    u,v=d[idx],d[idx+1];idx+=2\n    if f(u)==f(v):print('false');sys.exit(0)\n    p[f(u)]=f(v)\nprint('true')\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p;static int f(int x){return p[x]==x?x:(p[x]=f(p[x]));}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();if(m!=n-1){System.out.println("false");return;}p=new int[n];for(int i=0;i<n;i++)p[i]=i;for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();if(f(u)==f(v)){System.out.println("false");return;}p[f(u)]=f(v);}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<int>p;\nint f(int x){return p[x]==x?x:p[x]=f(p[x]);}\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;if(m!=n-1){cout<<"false\\n";return 0;}p.resize(n);for(int i=0;i<n;i++)p[i]=i;for(int i=0;i<m;i++){int u,v;cin>>u>>v;if(f(u)==f(v)){cout<<"false\\n";return 0;}p[f(u)]=f(v);}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint p[2005];\nint f(int x){return p[x]==x?x:(p[x]=f(p[x]));}\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;if(m!=n-1){puts("false");return 0;}for(int i=0;i<n;i++)p[i]=i;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);if(f(u)==f(v)){puts("false");return 0;}p[f(u)]=f(v);}puts("true");return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'graph-valid-tree', title: 'Graph Valid Tree',
    description: 'Given n nodes labeled 0..n-1 and a list of undirected edges, check whether these edges make up a valid tree.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v.', outputFormat: 'true or false.', constraints: '1 <= n <= 2000\n0 <= edges.length <= 5000',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', patternIds: ['union-rank'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('m!=n-1', 'False'),
      java: rs.java.replace('m!=n-1', 'false'),
      cpp: rs.cpp.replace('m!=n-1', 'false'),
      c: rs.c.replace('m!=n-1', '0'),
    },
    pairs: cases, makeCase: ([n, es]) => ({
      input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}`,
      output: solve(n, es),
    }),
    explanations: ['Connected acyclic graph with n-1 edges.', 'Has a cycle (5 edges on 5 nodes).'],
  }));
}

// 16. greatest-common-divisor-traversal
{
  const solve = (nums) => {
    if (nums.length === 1) return 'true';
    const mx = Math.max(...nums);
    const p = Array.from({ length: mx + 1 }, (_, i) => i);
    const f = (x) => (p[x] === x ? x : (p[x] = f(p[x])));
    const spf = Array(mx + 1).fill(0);
    for (let i = 2; i <= mx; i++) if (!spf[i]) for (let j = i; j <= mx; j += i) if (!spf[j]) spf[j] = i;
    for (const x of nums) {
      if (x === 1) return 'false';
      let t = x;
      while (t > 1) { const pr = spf[t]; p[f(x)] = f(pr); while (t % pr === 0) t /= pr; }
    }
    const r = f(nums[0]);
    for (const x of nums) if (f(x) !== r) return 'false';
    return 'true';
  };
  const cases = [[2, 3, 6], [3, 9, 5], [4, 3, 12, 8], [1]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(40)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nif len(a)==1:print('true');sys.exit(0)\nif 1 in a:print('false');sys.exit(0)\nmx=max(a);p=list(range(mx+1))\ndef f(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nspf=[0]*(mx+1)\nfor i in range(2,mx+1):\n    if not spf[i]:\n        for j in range(i,mx+1,i):\n            if not spf[j]:spf[j]=i\nfor x in a:\n    t=x\n    while t>1:\n        pr=spf[t];p[f(x)]=f(pr)\n        while t%pr==0:t//=pr\nr=f(a[0])\nprint('true' if all(f(x)==r for x in a) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p;static int f(int x){return p[x]==x?x:(p[x]=f(p[x]));}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=0;int[]a=new int[n];boolean one=false;for(int i=0;i<n;i++){a[i]=sc.nextInt();if(a[i]==1)one=true;if(a[i]>mx)mx=a[i];}if(n==1){System.out.println("true");return;}if(one){System.out.println("false");return;}p=new int[mx+1];int[]spf=new int[mx+1];for(int i=0;i<=mx;i++)p[i]=i;for(int i=2;i<=mx;i++)if(spf[i]==0)for(int j=i;j<=mx;j+=i)if(spf[j]==0)spf[j]=i;for(int x:a){int t=x;while(t>1){int pr=spf[t];p[f(x)]=f(pr);while(t%pr==0)t/=pr;}}int r=f(a[0]);for(int x:a)if(f(x)!=r){System.out.println("false");return;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvector<int>p;\nint f(int x){return p[x]==x?x:p[x]=f(p[x]);}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,mx=0;if(!(cin>>n))return 0;vector<int>a(n);bool one=0;for(int i=0;i<n;i++){cin>>a[i];if(a[i]==1)one=1;mx=max(mx,a[i]);}if(n==1){cout<<"true\\n";return 0;}if(one){cout<<"false\\n";return 0;}p.resize(mx+1);vector<int>spf(mx+1,0);for(int i=0;i<=mx;i++)p[i]=i;for(int i=2;i<=mx;i++)if(!spf[i])for(int j=i;j<=mx;j+=i)if(!spf[j])spf[j]=i;for(int x:a){int t=x;while(t>1){int pr=spf[t];p[f(x)]=f(pr);while(t%pr==0)t/=pr;}}int r=f(a[0]);for(int x:a)if(f(x)!=r){cout<<"false\\n";return 0;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],p[100005],spf[100005];\nint f(int x){return p[x]==x?x:(p[x]=f(p[x]));}\nint main(void){int n,mx=0,one=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]==1)one=1;if(a[i]>mx)mx=a[i];}if(n==1){puts("true");return 0;}if(one){puts("false");return 0;}for(int i=0;i<=mx;i++){p[i]=i;spf[i]=0;}for(int i=2;i<=mx;i++)if(!spf[i])for(int j=i;j<=mx;j+=i)if(!spf[j])spf[j]=i;for(int i=0;i<n;i++){int t=a[i];while(t>1){int pr=spf[t];p[f(a[i])]=f(pr);while(t%pr==0)t/=pr;}}int r=f(a[0]);for(int i=0;i<n;i++)if(f(a[i])!=r){puts("false");return 0;}puts("true");return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'greatest-common-divisor-traversal', title: 'Greatest Common Divisor Traversal',
    description: 'You can traverse between indices i and j if gcd(nums[i], nums[j]) > 1. Return true if every pair of indices can reach each other.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['union-rank'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if len(a)==1:', 'if False:'),
      java: rs.java.replace('if(n==1)', 'if(false)'),
      cpp: rs.cpp.replace('if(n==1)', 'if(false)'),
      c: rs.c.replace('if(n==1)', 'if(0)'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 and 3 connect through 6.', '5 is coprime to both 3 and 9.'],
  }));
}

// 17. greatest-sum-divisible-by-three
{
  const solve = (a) => {
    let dp = [0, -1e9, -1e9];
    for (const x of a) {
      const ndp = [...dp];
      for (let r = 0; r < 3; r++) ndp[(r + x) % 3] = Math.max(ndp[(r + x) % 3], dp[r] + x);
      dp = ndp;
    }
    return String(dp[0]);
  };
  const cases = [[3, 6, 5, 1, 8], [4], [1, 2, 3, 4, 4]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(18) }, () => 1 + rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ndp=[0,-10**9,-10**9]\nfor x in d[1:1+d[0]]:\n    ndp=list(dp)\n    for r in range(3):ndp[(r+x)%3]=max(ndp[(r+x)%3],dp[r]+x)\n    dp=ndp\nprint(dp[0])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]dp={0,-1000000000,-1000000000};for(int i=0;i<n;i++){int x=sc.nextInt();int[]ndp=dp.clone();for(int r=0;r<3;r++)ndp[(r+x)%3]=Math.max(ndp[(r+x)%3],dp[r]+x);dp=ndp;}System.out.println(dp[0]);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;int dp[3]={0,-1000000000,-1000000000};for(int i=0;i<n;i++){int x;cin>>x;int ndp[3]={dp[0],dp[1],dp[2]};for(int r=0;r<3;r++)ndp[(r+x)%3]=max(ndp[(r+x)%3],dp[r]+x);for(int r=0;r<3;r++)dp[r]=ndp[r];}cout<<dp[0]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int dp[3]={0,-1000000000,-1000000000};for(int i=0;i<n;i++){int x;scanf("%d",&x);int ndp[3]={dp[0],dp[1],dp[2]};for(int r=0;r<3;r++){int nr=(r+x)%3;if(dp[r]+x>ndp[nr])ndp[nr]=dp[r]+x;}for(int r=0;r<3;r++)dp[r]=ndp[r];}printf("%d\\n",dp[0]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'greatest-sum-divisible-by-three', title: 'Greatest Sum Divisible by Three',
    description: 'Given an integer array nums, return the maximum possible sum of elements of the array such that it is divisible by three.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: maximum sum divisible by 3.', constraints: '1 <= nums.length <= 4 * 10^4\n1 <= nums[i] <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-10**9', '0'),
      java: rs.java.replace('-1000000000', '0'),
      cpp: rs.cpp.replace('-1000000000', '0'),
      c: rs.c.replace('-1000000000', '0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 + 6 + 1 + 8 = 18.', 'No subset sums to a positive multiple of 3, so 0.'],
  }));
}

// 18. guess-number-higher-or-lower-ii
{
  const solve = (n) => {
    const dp = Array.from({ length: n + 2 }, () => Array(n + 2).fill(0));
    for (let len = 2; len <= n; len++) {
      for (let l = 1; l + len - 1 <= n; l++) {
        const r = l + len - 1;
        dp[l][r] = 1e9;
        for (let k = l; k <= r; k++) {
          dp[l][r] = Math.min(dp[l][r], k + Math.max(dp[l][k - 1], dp[k + 1][r]));
        }
      }
    }
    return String(dp[1][n]);
  };
  const cases = [10, 1, 2, 3, 4, 5, 8, 15, 25, 50, 100];
  for (let i = 0; i < 9; i++) cases.push(6 + rnd(40));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\ndp=[[0]*(n+2) for _ in range(n+2)]\nfor ln in range(2,n+1):\n    for l in range(1,n-ln+2):\n        r=l+ln-1;dp[l][r]=min(k+max(dp[l][k-1],dp[k+1][r]) for k in range(l,r+1))\nprint(dp[1][n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[][]dp=new int[n+2][n+2];for(int ln=2;ln<=n;ln++)for(int l=1;l+ln-1<=n;l++){int r=l+ln-1;dp[l][r]=1000000000;for(int k=l;k<=r;k++)dp[l][r]=Math.min(dp[l][r],k+Math.max(dp[l][k-1],dp[k+1][r]));}System.out.println(dp[1][n]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<vector<int>>dp(n+2,vector<int>(n+2,0));for(int ln=2;ln<=n;ln++)for(int l=1;l+ln-1<=n;l++){int r=l+ln-1;dp[l][r]=1e9;for(int k=l;k<=r;k++)dp[l][r]=min(dp[l][r],k+max(dp[l][k-1],dp[k+1][r]));}cout<<dp[1][n]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint dp[205][205];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int ln=2;ln<=n;ln++)for(int l=1;l+ln-1<=n;l++){int r=l+ln-1;dp[l][r]=1000000000;for(int k=l;k<=r;k++){int w=dp[l][k-1]>dp[k+1][r]?dp[l][k-1]:dp[k+1][r];if(k+w<dp[l][r])dp[l][r]=k+w;}}printf("%d\\n",dp[1][n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'guess-number-higher-or-lower-ii', title: 'Guess Number Higher or Lower II',
    description: 'In a guessing game for a number in 1..n, guessing x wrong costs x dollars. Return the minimum amount of money needed to guarantee a win regardless of the secret number.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: minimum guaranteed cost.', constraints: '1 <= n <= 200',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.interval-dp', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(dp[l][k-1],dp[k+1][r])', 'min(dp[l][k-1],dp[k+1][r])'),
      java: rs.java.replace('Math.max(dp[l][k-1],dp[k+1][r])', 'Math.min(dp[l][k-1],dp[k+1][r])'),
      cpp: rs.cpp.replace('max(dp[l][k-1],dp[k+1][r])', 'min(dp[l][k-1],dp[k+1][r])'),
      c: rs.c.replace('dp[l][k-1]>dp[k+1][r]', 'dp[l][k-1]<dp[k+1][r]'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['For n=10, guessing 7 first guarantees worst-case cost 16.', 'For n=1, 0 dollars needed.'],
  }));
}

// 19. handling-sum-queries-after-update
{
  const solve = (a1, a2, qs) => {
    const b1 = [...a1];
    let s2 = a2.reduce((x, y) => x + y, 0);
    const out = [];
    for (const [t, x, y] of qs) {
      if (t === 1) for (let i = x; i <= y; i++) b1[i] ^= 1;
      else if (t === 2) s2 += x * b1.reduce((u, v) => u + v, 0);
      else out.push(s2);
    }
    return out.length ? out.join(' ') : '-1';
  };
  const cases = [
    [[1, 0, 1], [0, 0, 0], [[1, 1, 1], [2, 1, 0], [3, 0, 0]]],
    [[1], [5], [[2, 0, 0], [3, 0, 0]]],
    [[1, 1, 0, 1], [1, 2, 3, 4], [[1, 0, 2], [2, 3, 0], [3, 0, 0], [1, 1, 3], [2, 2, 0], [3, 0, 0]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15), q = 2 + rnd(8);
    const a1 = Array.from({ length: n }, () => rnd(2));
    const a2 = Array.from({ length: n }, () => rnd(20));
    const qs = [];
    for (let j = 0; j < q - 1; j++) {
      const t = 1 + rnd(3);
      if (t === 1) { const l = rnd(n), r = l + rnd(n - l); qs.push([1, l, r]); }
      else if (t === 2) qs.push([2, rnd(10), 0]);
      else qs.push([3, 0, 0]);
    }
    qs.push([3, 0, 0]);
    cases.push([a1, a2, qs]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a1=d[1:1+n];a2=d[2+n:2+2*n];q=d[2+2*n];idx=4+2*n\nsg=[0]*(4*n);lz=[0]*(4*n)\ndef bld(u,l,r):\n    if l==r:sg[u]=a1[l];return\n    m=(l+r)//2;bld(u*2,l,m);bld(u*2+1,m+1,r);sg[u]=sg[u*2]+sg[u*2+1]\ndef psh(u,l,r):\n    if lz[u]:\n        m=(l+r)//2\n        sg[u*2]=(m-l+1)-sg[u*2];lz[u*2]^=1\n        sg[u*2+1]=(r-m)-sg[u*2+1];lz[u*2+1]^=1\n        lz[u]=0\ndef upd(u,l,r,ql,qr):\n    if ql<=l and r<=qr:sg[u]=(r-l+1)-sg[u];lz[u]^=1;return\n    psh(u,l,r);m=(l+r)//2\n    if ql<=m:upd(u*2,l,m,ql,qr)\n    if qr>m:upd(u*2+1,m+1,r,ql,qr)\n    sg[u]=sg[u*2]+sg[u*2+1]\nbld(1,0,n-1);s2=sum(a2);out=[]\nfor _ in range(q):\n    t,x,y=d[idx],d[idx+1],d[idx+2];idx+=3\n    if t==1:upd(1,0,n-1,x,y)\n    elif t==2:s2+=x*sg[1]\n    else:out.append(str(s2))\nprint(' '.join(out) if out else '-1')\n`,
    java: `import java.util.*;\npublic class Solution{static int[]sg,lz,a1;static void bld(int u,int l,int r){if(l==r){sg[u]=a1[l];return;}int m=(l+r)/2;bld(u*2,l,m);bld(u*2+1,m+1,r);sg[u]=sg[u*2]+sg[u*2+1];}static void upd(int u,int l,int r,int ql,int qr){if(ql<=l&&r<=qr){sg[u]=(r-l+1)-sg[u];lz[u]^=1;return;}if(lz[u]!=0){int m=(l+r)/2;sg[u*2]=(m-l+1)-sg[u*2];lz[u*2]^=1;sg[u*2+1]=(r-m)-sg[u*2+1];lz[u*2+1]^=1;lz[u]=0;}int m=(l+r)/2;if(ql<=m)upd(u*2,l,m,ql,qr);if(qr>m)upd(u*2+1,m+1,r,ql,qr);sg[u]=sg[u*2]+sg[u*2+1];}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();a1=new int[n];for(int i=0;i<n;i++)a1[i]=sc.nextInt();sc.nextInt();long s2=0;for(int i=0;i<n;i++)s2+=sc.nextLong();int q=sc.nextInt();sc.nextInt();sg=new int[4*n];lz=new int[4*n];bld(1,0,n-1);StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int t=sc.nextInt(),x=sc.nextInt(),y=sc.nextInt();if(t==1)upd(1,0,n-1,x,y);else if(t==2)s2+=(long)x*sg[1];else{if(sb.length()>0)sb.append(' ');sb.append(s2);}}System.out.println(sb.length()>0?sb.toString():"-1");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<int>sg,lz,a1;\nvoid bld(int u,int l,int r){if(l==r){sg[u]=a1[l];return;}int m=(l+r)/2;bld(u*2,l,m);bld(u*2+1,m+1,r);sg[u]=sg[u*2]+sg[u*2+1];}\nvoid upd(int u,int l,int r,int ql,int qr){if(ql<=l&&r<=qr){sg[u]=(r-l+1)-sg[u];lz[u]^=1;return;}if(lz[u]){int m=(l+r)/2;sg[u*2]=(m-l+1)-sg[u*2];lz[u*2]^=1;sg[u*2+1]=(r-m)-sg[u*2+1];lz[u*2+1]^=1;lz[u]=0;}int m=(l+r)/2;if(ql<=m)upd(u*2,l,m,ql,qr);if(qr>m)upd(u*2+1,m+1,r,ql,qr);sg[u]=sg[u*2]+sg[u*2+1];}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;a1.resize(n);for(int i=0;i<n;i++)cin>>a1[i];cin>>m;long long s2=0;for(int i=0;i<m;i++){long long v;cin>>v;s2+=v;}int q,c;cin>>q>>c;sg.assign(4*n,0);lz.assign(4*n,0);bld(1,0,n-1);bool f=0;for(int i=0;i<q;i++){int t,x,y;cin>>t>>x>>y;if(t==1)upd(1,0,n-1,x,y);else if(t==2)s2+=1LL*x*sg[1];else{if(f)cout<<' ';cout<<s2;f=1;}}if(!f)cout<<-1;cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint sg[400005],lz[400005],a1[100005];\nvoid bld(int u,int l,int r){if(l==r){sg[u]=a1[l];return;}int m=(l+r)/2;bld(u*2,l,m);bld(u*2+1,m+1,r);sg[u]=sg[u*2]+sg[u*2+1];}\nvoid upd(int u,int l,int r,int ql,int qr){if(ql<=l&&r<=qr){sg[u]=(r-l+1)-sg[u];lz[u]^=1;return;}if(lz[u]){int m=(l+r)/2;sg[u*2]=(m-l+1)-sg[u*2];lz[u*2]^=1;sg[u*2+1]=(r-m)-sg[u*2+1];lz[u*2+1]^=1;lz[u]=0;}int m=(l+r)/2;if(ql<=m)upd(u*2,l,m,ql,qr);if(qr>m)upd(u*2+1,m+1,r,ql,qr);sg[u]=sg[u*2]+sg[u*2+1];}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a1+i);scanf("%d",&m);long long s2=0;for(int i=0;i<m;i++){long long v;scanf("%lld",&v);s2+=v;}int q,c;scanf("%d%d",&q,&c);bld(1,0,n-1);int f=0;for(int i=0;i<q;i++){int t,x,y;scanf("%d%d%d",&t,&x,&y);if(t==1)upd(1,0,n-1,x,y);else if(t==2)s2+=1LL*x*sg[1];else{if(f)putchar(32);printf("%lld",s2);f=1;}}if(!f)printf("-1");putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'handling-sum-queries-after-update', title: 'Handling Sum Queries After Update',
    description: 'Given binary array nums1 and integer array nums2, process queries: [1,l,r] flips nums1[l..r]; [2,p,0] adds p*nums1[i] to nums2[i]; [3,0,0] outputs sum(nums2).',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2. Line 5: q 3. Next q lines: type a b.', outputFormat: 'Space-separated results of type-3 queries, or -1 if none.', constraints: '1 <= n, queries.length <= 10^5',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.lazy-propagation', patternIds: ['segment-tree'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s2+=x*sg[1]', 's2+=x'),
      java: rs.java.replace('s2+=(long)x*sg[1]', 's2+=x'),
      cpp: rs.cpp.replace('s2+=1LL*x*sg[1]', 's2+=x'),
      c: rs.c.replace('s2+=1LL*x*sg[1]', 's2+=x'),
    },
    pairs: cases, makeCase: ([a1, a2, qs]) => ({
      input: `${a1.length}\n${a1.join(' ')}\n${a2.length}\n${a2.join(' ')}\n${qs.length} 3\n${qs.map(x => x.join(' ')).join('\n')}\n`,
      output: solve(a1, a2, qs),
    }),
    explanations: ['After flipping index 1 and adding 1*nums1, sum(nums2) is 3.', 'Adding 0*nums1 keeps sum at 5.'],
  }));
}

// 20. handshakes-that-dont-cross
{
  const MOD = 1000000007n;
  const solve = (n) => {
    const m = n >> 1, dp = Array(m + 1).fill(0n);
    dp[0] = 1n;
    for (let i = 1; i <= m; i++) {
      for (let j = 0; j < i; j++) dp[i] = (dp[i] + dp[j] * dp[i - 1 - j]) % MOD;
    }
    return String(dp[m]);
  };
  const cases = [4, 6, 2, 8, 10, 12, 20, 100, 1000];
  for (let i = 0; i < 11; i++) cases.push(2 * (2 + rnd(200)));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())//2;M=10**9+7\ndp=[0]*(n+1);dp[0]=1\nfor i in range(1,n+1):\n    for j in range(i):dp[i]=(dp[i]+dp[j]*dp[i-1-j])%M\nprint(dp[n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt()/2;long M=1000000007L;long[]dp=new long[n+1];dp[0]=1;for(int i=1;i<=n;i++)for(int j=0;j<i;j++)dp[i]=(dp[i]+dp[j]*dp[i-1-j])%M;System.out.println(dp[n]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;n/=2;const long long M=1000000007LL;vector<long long>dp(n+1);dp[0]=1;for(int i=1;i<=n;i++)for(int j=0;j<i;j++)dp[i]=(dp[i]+dp[j]*dp[i-1-j])%M;cout<<dp[n]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long dp[505];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;n/=2;const long long M=1000000007LL;dp[0]=1;for(int i=1;i<=n;i++)for(int j=0;j<i;j++)dp[i]=(dp[i]+dp[j]*dp[i-1-j])%M;printf("%lld\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'handshakes-that-dont-cross', title: 'Handshakes That Don\'t Cross',
    description: 'An even number numPeople sit around a circle. Return the number of ways to pair everyone up for handshakes without any two handshakes crossing, modulo 10^9 + 7.',
    inputFormat: 'Single even integer numPeople.', outputFormat: 'Single integer: number of ways modulo 10^9 + 7.', constraints: '2 <= numPeople <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[j]*dp[i-1-j]', 'dp[j]+dp[i-1-j]'),
      java: rs.java.replace('dp[j]*dp[i-1-j]', 'dp[j]+dp[i-1-j]'),
      cpp: rs.cpp.replace('dp[j]*dp[i-1-j]', 'dp[j]+dp[i-1-j]'),
      c: rs.c.replace('dp[j]*dp[i-1-j]', 'dp[j]+dp[i-1-j]'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['2 ways for 4 people (Catalan C_2 = 2).', '5 ways for 6 people (Catalan C_3 = 5).'],
  }));
}

// 21. happy-students
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    const n = s.length;
    let ans = s[0] > 0 ? 1 : 0;
    for (let k = 1; k < n; k++) if (s[k - 1] < k && k < s[k]) ans++;
    if (s[n - 1] < n) ans++;
    return String(ans);
  };
  const cases = [[1, 1], [6, 0, 3, 3, 6, 7, 2, 7], [0, 0]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15);
    cases.push(Array.from({ length: n }, () => rnd(n)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);n=len(a)\nans=1 if a[0]>0 else 0\nfor k in range(1,n):\n    if a[k-1]<k<a[k]:ans+=1\nif a[-1]<n:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int ans=a[0]>0?1:0;for(int k=1;k<n;k++)if(a[k-1]<k&&k<a[k])ans++;if(a[n-1]<n)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int ans=a[0]>0?1:0;for(int k=1;k<n;k++)if(a[k-1]<k&&k<a[k])ans++;if(a[n-1]<n)ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int ans=a[0]>0?1:0;for(int k=1;k<n;k++)if(a[k-1]<k&&k<a[k])ans++;if(a[n-1]<n)ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'happy-students', title: 'Happy Students',
    description: 'Student i is happy if either they are selected and total selected > nums[i], or not selected and total selected < nums[i]. Return the number of ways to select a group so everyone is happy.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: number of valid group sizes.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] < nums.length',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[k-1]<k<a[k]', 'a[k-1]<=k<=a[k]'),
      java: rs.java.replace('a[k-1]<k&&k<a[k]', 'a[k-1]<=k&&k<=a[k]'),
      cpp: rs.cpp.replace('a[k-1]<k&&k<a[k]', 'a[k-1]<=k&&k<=a[k]'),
      c: rs.c.replace('a[k-1]<k&&k<a[k]', 'a[k-1]<=k&&k<=a[k]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Select 0 or 2 students (2 ways).', 'Group sizes 2, 4, and 7 work (3 ways).'],
  }));
}

// 22. house-robber-iv
{
  const solve = (a, k) => {
    const ok = (cap) => {
      let c = 0;
      for (let i = 0; i < a.length; i++) if (a[i] <= cap) { c++; i++; }
      return c >= k;
    };
    let l = Math.min(...a), r = Math.max(...a), ans = r;
    while (l <= r) {
      const m = (l + r) >> 1;
      if (ok(m)) { ans = m; r = m - 1; } else l = m + 1;
    }
    return String(ans);
  };
  const cases = [
    [[2, 3, 5, 9], 2],
    [[2, 7, 9, 3, 1], 2],
    [[10], 1],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15), k = 1 + rnd(Math.floor((n + 1) / 2));
    cases.push([Array.from({ length: n }, () => 1 + rnd(100)), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\ndef ok(cap):\n    c=i=0\n    while i<n:\n        if a[i]<=cap:c+=1;i+=2\n        else:i+=1\n    return c>=k\nl,r=min(a),max(a);ans=r\nwhile l<=r:\n    m=(l+r)//2\n    if ok(m):ans=m;r=m-1\n    else:l=m+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int l=Integer.MAX_VALUE,r=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();l=Math.min(l,a[i]);r=Math.max(r,a[i]);}int k=sc.nextInt(),ans=r;while(l<=r){int m=l+(r-l)/2,c=0;for(int i=0;i<n;i++)if(a[i]<=m){c++;i++;}if(c>=k){ans=m;r=m-1;}else l=m+1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);int l=1e9,r=0;for(int i=0;i<n;i++){cin>>a[i];l=min(l,a[i]);r=max(r,a[i]);}int k;cin>>k;int ans=r;while(l<=r){int m=l+(r-l)/2,c=0;for(int i=0;i<n;i++)if(a[i]<=m){c++;i++;}if(c>=k){ans=m;r=m-1;}else l=m+1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,k,l=1000000000,r=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]<l)l=a[i];if(a[i]>r)r=a[i];}scanf("%d",&k);int ans=r;while(l<=r){int m=l+(r-l)/2,c=0;for(int i=0;i<n;i++)if(a[i]<=m){c++;i++;}if(c>=k){ans=m;r=m-1;}else l=m+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12F.push(buildAdvSpec({
    slug: 'house-robber-iv', title: 'House Robber IV',
    description: 'Rob at least k non-adjacent houses so that the maximum money robbed from any chosen house (the capability) is minimized.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: k.', outputFormat: 'Single integer: minimum capability.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9\n1 <= k <= (nums.length + 1) / 2',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+=2', 'i+=1'),
      java: rs.java.replace('c++;i++;', 'c++;'),
      cpp: rs.cpp.replace('c++;i++;', 'c++;'),
      c: rs.c.replace('c++;i++;', 'c++;'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Robbing houses 0 and 2 gives capability max(2, 5) = 5.', 'Robbing houses 0 and 4 gives capability max(2, 1) = 2.'],
  }));
}

module.exports = { advancedLegacyRepairBatch12F };
