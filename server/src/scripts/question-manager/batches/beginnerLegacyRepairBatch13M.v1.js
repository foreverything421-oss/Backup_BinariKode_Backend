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

const buildBegSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds = ['sorting-decisions'],
  difficultyScore = 3, estimatedTimeMinutes = 15,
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
    originReference: `batches/beginnerLegacyRepairBatch13M.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13M.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level: 'beginner',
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

const beginnerLegacyRepairBatch13M = [];

// 1. max-number-of-k-sum-pairs
(() => {
  const rnd = makeRng(131301);
  const solve = (a, k) => {
    const mp = new Map();
    let ops = 0;
    for (const x of a) {
      const need = k - x;
      if ((mp.get(need) || 0) > 0) { ops++; mp.set(need, mp.get(need) - 1); }
      else mp.set(x, (mp.get(x) || 0) + 1);
    }
    return String(ops);
  };
  const cases = [[[1, 2, 3, 4], 5], [[3, 1, 3, 4, 3], 6], [[1], 2]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(15) }, () => 1 + rnd(12)), 2 + rnd(15)]);
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n];c=Counter();ops=0\nfor x in a:\n    if c[k-x]>0:ops+=1;c[k-x]-=1\n    else:c[x]+=1\nprint(ops)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt(),ops=0;Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt(),c=mp.getOrDefault(k-x,0);if(c>0){ops++;mp.put(k-x,c-1);}else mp.put(x,mp.getOrDefault(x,0)+1);}System.out.println(ops);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){int n,k,ops=0;if(!(cin>>n>>k))return 0;unordered_map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;if(mp[k-x]>0){ops++;mp[k-x]--;}else mp[x]++;}cout<<ops<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int l=0,r=n-1,ops=0;while(l<r){long long s=(long long)a[l]+a[r];if(s==k){ops++;l++;r--;}else if(s<k)l++;else r--;}printf("%d\\n",ops);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'max-number-of-k-sum-pairs', title: 'Max Number of K-Sum Pairs',
    description: 'Return the maximum number of disjoint pairs in nums that sum to k.',
    inputFormat: 'Line 1: n k. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c[k-x]-=1', ''),
      java: rs.java.replace('c-1', 'c'),
      cpp: rs.cpp.replace('mp[k-x]--', ''),
      c: rs.c.replace('l++;r--;', 'l++;'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 2. maximal-network-rank
(() => {
  const rnd = makeRng(131302);
  const solve = (n, roads) => {
    const deg = Array(n).fill(0);
    const has = new Set();
    for (const [u, v] of roads) {
      deg[u]++; deg[v]++;
      has.add(`${Math.min(u, v)},${Math.max(u, v)}`);
    }
    let best = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      best = Math.max(best, deg[i] + deg[j] - (has.has(`${i},${j}`) ? 1 : 0));
    }
    return String(best);
  };
  const cases = [[4, [[0, 1], [0, 3], [1, 2], [1, 3]]], [5, [[0, 1], [0, 3], [1, 2], [1, 3], [2, 3], [2, 4]]], [2, []]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(8);
    const used = new Set();
    const roads = [];
    const m = rnd(n * 2);
    for (let j = 0; j < m; j++) {
      const u = rnd(n), v = rnd(n);
      if (u !== v) {
        const key = `${Math.min(u, v)},${Math.max(u, v)}`;
        if (!used.has(key)) { used.add(key); roads.push([u, v]); }
      }
    }
    cases.push([n, roads]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];deg=[0]*n;adj=set()\nfor i in range(m):\n    u,v=d[2+2*i],d[3+2*i];deg[u]+=1;deg[v]+=1;adj.add((min(u,v),max(u,v)))\nb=0\nfor i in range(n):\n    for j in range(i+1,n):b=max(b,deg[i]+deg[j]-(1 if (i,j) in adj else 0))\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();int[]deg=new int[n];boolean[][]adj=new boolean[n][n];for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();deg[u]++;deg[v]++;adj[u][v]=adj[v][u]=true;}int b=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)b=Math.max(b,deg[i]+deg[j]-(adj[i][j]?1:0));System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<int>deg(n,0);vector<vector<int>>adj(n,vector<int>(n,0));for(int i=0;i<m;i++){int u,v;cin>>u>>v;deg[u]++;deg[v]++;adj[u][v]=adj[v][u]=1;}int b=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)b=max(b,deg[i]+deg[j]-adj[i][j]);cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint deg[105],adj[105][105];\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);deg[u]++;deg[v]++;adj[u][v]=adj[v][u]=1;}int b=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){int r=deg[i]+deg[j]-adj[i][j];if(r>b)b=r;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximal-network-rank', title: 'Maximal Network Rank',
    description: 'Return the maximal network rank of any two distinct cities in the road network.',
    inputFormat: 'Line 1: n m. Next m lines: u v.', outputFormat: 'Single integer.', constraints: '2 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-(1 if (i,j) in adj else 0)', ''),
      java: rs.java.replace('-(adj[i][j]?1:0)', ''),
      cpp: rs.cpp.replace('-adj[i][j]', ''),
      c: rs.c.replace('-adj[i][j]', ''),
    },
    pairs: cases, makeCase: ([n, r]) => ({ input: `${n} ${r.length}\n${r.map((e) => e.join(' ')).join('\n')}${r.length ? '\n' : ''}`, output: solve(n, r) }),
  }));
})();

// 3. maximize-distance-to-closest-person
(() => {
  const rnd = makeRng(131303);
  const solve = (a) => {
    let last = -1, best = 0;
    for (let i = 0; i < a.length; i++) if (a[i] === 1) {
      best = last === -1 ? i : Math.max(best, Math.floor((i - last) / 2));
      last = i;
    }
    return String(Math.max(best, a.length - 1 - last));
  };
  const cases = [[1, 0, 0, 0, 1, 0, 1], [1, 0, 0, 0], [0, 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15);
    const a = Array.from({ length: n }, () => (rnd(3) === 0 ? 1 : 0));
    a[rnd(n)] = 1;
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];last=-1;b=0\nfor i,x in enumerate(a):\n    if x==1:\n        b=i if last==-1 else max(b,(i-last)//2);last=i\nprint(max(b,len(a)-1-last))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),last=-1,b=0;for(int i=0;i<n;i++)if(sc.nextInt()==1){b=(last==-1)?i:Math.max(b,(i-last)/2);last=i;}System.out.println(Math.max(b,n-1-last));}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,last=-1,b=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(x==1){b=(last==-1)?i:max(b,(i-last)/2);last=i;}}cout<<max(b,n-1-last)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,last=-1,b=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x==1){int d=(last==-1)?i:(i-last)/2;if(d>b)b=d;last=i;}}if(n-1-last>b)b=n-1-last;printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximize-distance-to-closest-person', title: 'Maximize Distance to Closest Person',
    description: 'Return the maximum distance to the closest seated person when choosing an empty seat.',
    inputFormat: 'Line 1: n. Line 2: seats (0 or 1).', outputFormat: 'Single integer.', constraints: '2 <= seats.length <= 2 * 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(b,len(a)-1-last)', 'b'),
      java: rs.java.replace('Math.max(b,n-1-last)', 'b'),
      cpp: rs.cpp.replace('max(b,n-1-last)', 'b'),
      c: rs.c.replace('if(n-1-last>b)b=n-1-last;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 4. maximum-area-of-longest-diagonal-rectangle
(() => {
  const rnd = makeRng(131304);
  const solve = (dims) => {
    let bestD = -1, bestA = 0;
    for (const [l, w] of dims) {
      const d = l * l + w * w, a = l * w;
      if (d > bestD || (d === bestD && a > bestA)) { bestD = d; bestA = a; }
    }
    return String(bestA);
  };
  const cases = [[[9, 3], [8, 6]], [[3, 4], [4, 3]], [[6, 5], [8, 6], [2, 10]]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => [1 + rnd(20), 1 + rnd(20)]));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];bd=-1;ba=0\nfor i in range(n):\n    l,w=d[1+2*i],d[2+2*i];diag=l*l+w*w;area=l*w\n    if diag>bd or (diag==bd and area>ba):bd,ba=diag,area\nprint(ba)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),bd=-1,ba=0;for(int i=0;i<n;i++){int l=sc.nextInt(),w=sc.nextInt(),d=l*l+w*w,a=l*w;if(d>bd||(d==bd&&a>ba)){bd=d;ba=a;}}System.out.println(ba);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,bd=-1,ba=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int l,w;cin>>l>>w;int d=l*l+w*w,a=l*w;if(d>bd||(d==bd&&a>ba)){bd=d;ba=a;}}cout<<ba<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,bd=-1,ba=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int l,w;scanf("%d%d",&l,&w);int d=l*l+w*w,a=l*w;if(d>bd||(d==bd&&a>ba)){bd=d;ba=a;}}printf("%d\\n",ba);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-area-of-longest-diagonal-rectangle', title: 'Maximum Area of Longest Diagonal Rectangle',
    description: 'Return the area of the rectangle with the longest diagonal, breaking ties by maximum area.',
    inputFormat: 'Line 1: n. Next n lines: length width.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('l*l+w*w', 'l+w'),
      java: rs.java.replace('l*l+w*w', 'l+w'),
      cpp: rs.cpp.replace('l*l+w*w', 'l+w'),
      c: rs.c.replace('l*l+w*w', 'l+w'),
    },
    pairs: cases, makeCase: (dims) => ({ input: `${dims.length}\n${dims.map((x) => x.join(' ')).join('\n')}\n`, output: solve(dims) }),
  }));
})();

// 5. maximum-ascending-subarray-sum
(() => {
  const rnd = makeRng(131305);
  const solve = (a) => {
    let cur = a[0], best = a[0];
    for (let i = 1; i < a.length; i++) {
      cur = a[i] > a[i - 1] ? cur + a[i] : a[i];
      if (cur > best) best = cur;
    }
    return String(best);
  };
  const cases = [[10, 20, 30, 5, 10, 50], [10, 20, 30, 40, 50], [12, 17, 15, 13, 10, 11, 12], [5, 5, 5]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];c=b=a[0]\nfor i in range(1,len(a)):\n    c=c+a[i] if a[i]>a[i-1] else a[i];b=max(b,c)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int c=a[0],b=a[0];for(int i=1;i<n;i++){c=a[i]>a[i-1]?c+a[i]:a[i];b=Math.max(b,c);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int c=a[0],b=a[0];for(int i=1;i<n;i++){c=a[i]>a[i-1]?c+a[i]:a[i];b=max(b,c);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int c=a[0],b=a[0];for(int i=1;i<n;i++){c=a[i]>a[i-1]?c+a[i]:a[i];if(c>b)b=c;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-ascending-subarray-sum', title: 'Maximum Ascending Subarray Sum',
    description: 'Return the maximum possible sum of a strictly increasing contiguous subarray.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
      java: rs.java.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
      cpp: rs.cpp.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
      c: rs.c.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 6. maximum-candies-allocated-to-k-children
(() => {
  const rnd = makeRng(131306);
  const solve = (a, k) => {
    let l = 1, r = Math.max(...a), ans = 0;
    while (l <= r) {
      const m = Math.floor((l + r) / 2);
      let cnt = 0;
      for (const x of a) cnt += Math.floor(x / m);
      if (cnt >= k) { ans = m; l = m + 1; }
      else r = m - 1;
    }
    return String(ans);
  };
  const cases = [[[5, 8, 6], 3], [[2, 5], 11], [[4, 7, 5], 4]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(30)), 1 + rnd(20)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n]\nl,r,ans=1,max(a),0\nwhile l<=r:\n    m=(l+r)//2\n    if sum(x//m for x in a)>=k:ans=m;l=m+1\n    else:r=m-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long k=sc.nextLong();int[]a=new int[n];int mx=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();mx=Math.max(mx,a[i]);}int l=1,r=mx,ans=0;while(l<=r){int m=l+(r-l)/2;long c=0;for(int x:a)c+=x/m;if(c>=k){ans=m;l=m+1;}else r=m-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;long long k;if(!(cin>>n>>k))return 0;vector<int>a(n);int mx=0;for(int i=0;i<n;i++){cin>>a[i];mx=max(mx,a[i]);}int l=1,r=mx,ans=0;while(l<=r){int m=l+(r-l)/2;long long c=0;for(int x:a)c+=x/m;if(c>=k){ans=m;l=m+1;}else r=m-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;long long k;if(scanf("%d%lld",&n,&k)!=2)return 0;int mx=0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]>mx)mx=a[i];}int l=1,r=mx,ans=0;while(l<=r){int m=l+(r-l)/2;long long c=0;for(int i=0;i<n;i++)c+=a[i]/m;if(c>=k){ans=m;l=m+1;}else r=m-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-candies-allocated-to-k-children', title: 'Maximum Candies Allocated to K Children',
    description: 'Return the maximum number of candies each of k children can get if piles can be split but not merged.',
    inputFormat: 'Line 1: n k. Line 2: candies.', outputFormat: 'Single integer.', constraints: '1 <= candies.length <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans=m', 'ans=m-1'),
      java: rs.java.replace('ans=m', 'ans=m-1'),
      cpp: rs.cpp.replace('ans=m', 'ans=m-1'),
      c: rs.c.replace('ans=m', 'ans=m-1'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 7. maximum-consecutive-floors-without-special-floors
(() => {
  const rnd = makeRng(131307);
  const solve = (bot, top, sp) => {
    const a = [...sp].sort((x, y) => x - y);
    let best = Math.max(a[0] - bot, top - a[a.length - 1]);
    for (let i = 1; i < a.length; i++) best = Math.max(best, a[i] - a[i - 1] - 1);
    return String(best);
  };
  const cases = [[2, 9, [4, 6]], [6, 8, [7, 6, 8]], [1, 10, [5]]];
  for (let i = 0; i < 17; i++) {
    const bot = 1 + rnd(5), top = bot + 5 + rnd(30);
    const s = new Set();
    const k = 1 + rnd(5);
    while (s.size < k) s.add(bot + rnd(top - bot + 1));
    cases.push([bot, top, [...s]]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nbot,top,n=d[0],d[1],d[2];a=sorted(d[3:3+n])\nb=max(a[0]-bot,top-a[-1])\nfor i in range(1,n):b=max(b,a[i]-a[i-1]-1)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int bot=sc.nextInt(),top=sc.nextInt(),n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int b=Math.max(a[0]-bot,top-a[n-1]);for(int i=1;i<n;i++)b=Math.max(b,a[i]-a[i-1]-1);System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int bot,top,n;if(!(cin>>bot>>top>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int b=max(a[0]-bot,top-a[n-1]);for(int i=1;i<n;i++)b=max(b,a[i]-a[i-1]-1);cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int bot,top,n;if(scanf("%d%d%d",&bot,&top,&n)!=3)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int b=a[0]-bot;if(top-a[n-1]>b)b=top-a[n-1];for(int i=1;i<n;i++)if(a[i]-a[i-1]-1>b)b=a[i]-a[i-1]-1;printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-consecutive-floors-without-special-floors', title: 'Maximum Consecutive Floors Without Special Floors',
    description: 'Return the maximum number of consecutive floors from bottom to top without any special floor.',
    inputFormat: 'Line 1: bottom top n. Line 2: special.', outputFormat: 'Single integer.', constraints: '1 <= bottom <= special[i] <= top <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]-a[i-1]-1', 'a[i]-a[i-1]'),
      java: rs.java.replace('a[i]-a[i-1]-1', 'a[i]-a[i-1]'),
      cpp: rs.cpp.replace('a[i]-a[i-1]-1', 'a[i]-a[i-1]'),
      c: rs.c.replaceAll('a[i]-a[i-1]-1', 'a[i]-a[i-1]'),
    },
    pairs: cases, makeCase: ([b, t, s]) => ({ input: `${b} ${t} ${s.length}\n${s.join(' ')}\n`, output: solve(b, t, s) }),
  }));
})();

// 8. maximum-count-of-positive-integer-and-negative-integer
(() => {
  const rnd = makeRng(131308);
  const solve = (a) => {
    let p = 0, neg = 0;
    for (const x of a) { if (x > 0) p++; else if (x < 0) neg++; }
    return String(Math.max(p, neg));
  };
  const cases = [[-2, -1, -1, 1, 2, 3], [-3, -2, -1, 0, 0, 1, 2], [5, 20, 66, 1314]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(11) - 5).sort((x, y) => x - y));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(max(sum(x>0 for x in a),sum(x<0 for x in a)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),p=0,ng=0;for(int i=0;i<n;i++){int x=sc.nextInt();if(x>0)p++;else if(x<0)ng++;}System.out.println(Math.max(p,ng));}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,p=0,ng=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(x>0)p++;else if(x<0)ng++;}cout<<max(p,ng)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,p=0,ng=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x>0)p++;else if(x<0)ng++;}printf("%d\\n",p>ng?p:ng);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-count-of-positive-integer-and-negative-integer', title: 'Maximum Count of Positive Integer and Negative Integer',
    description: 'Given sorted nums, return the maximum of the count of positive integers and the count of negative integers.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 2000',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x>0', 'x>=0'),
      java: rs.java.replace('x>0', 'x>=0'),
      cpp: rs.cpp.replace('x>0', 'x>=0'),
      c: rs.c.replace('x>0', 'x>=0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 9. maximum-difference-between-increasing-elements
(() => {
  const rnd = makeRng(131309);
  const solve = (a) => {
    let mn = a[0], best = -1;
    for (let i = 1; i < a.length; i++) {
      if (a[i] > mn) best = Math.max(best, a[i] - mn);
      else mn = a[i];
    }
    return String(best);
  };
  const cases = [[7, 1, 5, 4], [9, 4, 3, 2], [1, 5, 2, 10], [5, 5, 5]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mn=a[0];b=-1\nfor x in a[1:]:\n    if x>mn:b=max(b,x-mn)\n    else:mn=x\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mn=sc.nextInt(),b=-1;for(int i=1;i<n;i++){int x=sc.nextInt();if(x>mn)b=Math.max(b,x-mn);else mn=x;}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mn,b=-1;if(!(cin>>n>>mn))return 0;for(int i=1;i<n;i++){int x;cin>>x;if(x>mn)b=max(b,x-mn);else mn=x;}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,mn,b=-1;if(scanf("%d%d",&n,&mn)!=2)return 0;for(int i=1;i<n;i++){int x;scanf("%d",&x);if(x>mn){if(x-mn>b)b=x-mn;}else mn=x;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-difference-between-increasing-elements', title: 'Maximum Difference Between Increasing Elements',
    description: 'Return the maximum nums[j] - nums[i] with i < j and nums[i] < nums[j], or -1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x>mn', 'x>=mn'),
      java: rs.java.replace('x>mn', 'x>=mn'),
      cpp: rs.cpp.replace('x>mn', 'x>=mn'),
      c: rs.c.replace('x>mn', 'x>=mn'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 10. maximum-enemy-forts-that-can-be-captured
(() => {
  const rnd = makeRng(131310);
  const solve = (a) => {
    let last = -1, best = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== 0) {
      if (last !== -1 && a[i] !== a[last]) best = Math.max(best, i - last - 1);
      last = i;
    }
    return String(best);
  };
  const cases = [[1, 0, 0, -1, 0, 0, 0, 0, 1], [0, 0, 1, -1], [1, 0, 0, 1]];
  const vals = [-1, 0, 0, 1];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => vals[rnd(4)]));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];last=-1;b=0\nfor i,x in enumerate(a):\n    if x!=0:\n        if last!=-1 and x!=a[last]:b=max(b,i-last-1)\n        last=i\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int last=-1,b=0;for(int i=0;i<n;i++)if(a[i]!=0){if(last!=-1&&a[i]!=a[last])b=Math.max(b,i-last-1);last=i;}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int last=-1,b=0;for(int i=0;i<n;i++)if(a[i]!=0){if(last!=-1&&a[i]!=a[last])b=max(b,i-last-1);last=i;}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int last=-1,b=0;for(int i=0;i<n;i++)if(a[i]!=0){if(last!=-1&&a[i]!=a[last]&&i-last-1>b)b=i-last-1;last=i;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-enemy-forts-that-can-be-captured', title: 'Maximum Enemy Forts That Can Be Captured',
    description: 'Return the maximum number of enemy forts (0s) between a 1 and a -1 with no non-zero forts in between.',
    inputFormat: 'Line 1: n. Line 2: forts.', outputFormat: 'Single integer.', constraints: '1 <= forts.length <= 1000',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and x!=a[last]', ''),
      java: rs.java.replace('&&a[i]!=a[last]', ''),
      cpp: rs.cpp.replace('&&a[i]!=a[last]', ''),
      c: rs.c.replace('&&a[i]!=a[last]', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 11. maximum-gap
(() => {
  const rnd = makeRng(131311);
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let b = 0;
    for (let i = 1; i < s.length; i++) b = Math.max(b, s[i] - s[i - 1]);
    return String(b);
  };
  const cases = [[3, 6, 9, 1], [10], [1, 10000000]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nprint(max([a[i]-a[i-1] for i in range(1,len(a))],default=0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int b=0;for(int i=1;i<n;i++)b=Math.max(b,a[i]-a[i-1]);System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int b=0;for(int i=1;i<n;i++)b=max(b,a[i]-a[i-1]);cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int b=0;for(int i=1;i<n;i++)if(a[i]-a[i-1]>b)b=a[i]-a[i-1];printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-gap', title: 'Maximum Gap',
    description: 'Return the maximum difference between two successive elements in the sorted form of nums, or 0 if n < 2.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(', '('),
      java: rs.java.replace('Arrays.sort(a);', ''),
      cpp: rs.cpp.replace('sort(a.begin(),a.end());', ''),
      c: rs.c.replace('qsort(a,n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 12. maximum-linear-stock-score
(() => {
  const rnd = makeRng(131312);
  const solve = (p) => {
    const mp = new Map();
    let best = 0;
    for (let i = 0; i < p.length; i++) {
      const k = p[i] - i;
      const v = (mp.get(k) || 0) + p[i];
      mp.set(k, v);
      if (v > best) best = v;
    }
    return String(best);
  };
  const cases = [[1, 5, 3, 7, 8], [5, 6, 7, 8, 9], [10]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mp=defaultdict(int)\nfor i,x in enumerate(a):mp[x-i]+=x\nprint(max(mp.values()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Long>mp=new HashMap<>();long b=0;for(int i=0;i<n;i++){int x=sc.nextInt();long v=mp.getOrDefault(x-i,0L)+x;mp.put(x-i,v);b=Math.max(b,v);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,long long>mp;long long b=0;for(int i=0;i<n;i++){int x;cin>>x;b=max(b,mp[x-i]+=x);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int k,v;}P;\nP p[100005];\nint cmp(const void*a,const void*b){int ka=((P*)a)->k,kb=((P*)b)->k;return (ka>kb)-(ka<kb);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);p[i].k=x-i;p[i].v=x;}qsort(p,n,sizeof(P),cmp);long long b=0;for(int i=0;i<n;){int j=i;long long s=0;while(j<n&&p[j].k==p[i].k)s+=p[j++].v;if(s>b)b=s;i=j;}printf("%lld\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-linear-stock-score', title: 'Maximum Linear Stock Score',
    description: 'Return the maximum sum of a linear subsequence where prices[idx[j]] - prices[idx[j-1]] == idx[j] - idx[j-1].',
    inputFormat: 'Line 1: n. Line 2: prices.', outputFormat: 'Single integer.', constraints: '1 <= prices.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x-i', 'x+i'),
      java: rs.java.replaceAll('x-i', 'x+i'),
      cpp: rs.cpp.replace('x-i', 'x+i'),
      c: rs.c.replace('x-i', 'x+i'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 13. maximum-number-of-alloys
(() => {
  const rnd = makeRng(131313);
  const solve = (n, k, budget, comp, stock, cost) => {
    let best = 0;
    for (let m = 0; m < k; m++) {
      let l = 0, r = 200000000, ans = 0;
      while (l <= r) {
        const mid = Math.floor((l + r) / 2);
        let need = 0;
        for (let j = 0; j < n; j++) {
          const req = mid * comp[m][j] - stock[j];
          if (req > 0) need += req * cost[j];
          if (need > budget) break;
        }
        if (need <= budget) { ans = mid; l = mid + 1; }
        else r = mid - 1;
      }
      best = Math.max(best, ans);
    }
    return String(best);
  };
  const cases = [
    [3, 2, 15, [[1, 1, 1], [1, 1, 10]], [0, 0, 0], [1, 2, 3]],
    [3, 2, 15, [[1, 1, 1], [1, 1, 10]], [0, 0, 100], [1, 2, 3]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 1 + rnd(4), k = 1 + rnd(3), budget = rnd(50);
    const comp = Array.from({ length: k }, () => Array.from({ length: n }, () => 1 + rnd(4)));
    const stock = Array.from({ length: n }, () => rnd(10));
    const cost = Array.from({ length: n }, () => 1 + rnd(5));
    cases.push([n, k, budget, comp, stock, cost]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k,B=d[0],d[1],d[2];p=3\ncomp=[d[p+i*n:p+(i+1)*n] for i in range(k)];p+=k*n\nstk=d[p:p+n];cst=d[p+n:p+2*n];best=0\nfor c in comp:\n    l,r=0,200000000\n    while l<=r:\n        mid=(l+r)//2;need=0\n        for j in range(n):\n            req=mid*c[j]-stk[j]\n            if req>0:need+=req*cst[j]\n            if need>B:break\n        if need<=B:best=max(best,mid);l=mid+1\n        else:r=mid-1\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();long B=sc.nextLong();int[][]c=new int[k][n];for(int i=0;i<k;i++)for(int j=0;j<n;j++)c[i][j]=sc.nextInt();long[]stk=new long[n],cst=new long[n];for(int j=0;j<n;j++)stk[j]=sc.nextLong();for(int j=0;j<n;j++)cst[j]=sc.nextLong();long best=0;for(int i=0;i<k;i++){long l=0,r=200000000L;while(l<=r){long mid=(l+r)/2,need=0;for(int j=0;j<n;j++){long req=mid*c[i][j]-stk[j];if(req>0)need+=req*cst[j];if(need>B)break;}if(need<=B){best=Math.max(best,mid);l=mid+1;}else r=mid-1;}}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,k;long long B;if(!(cin>>n>>k>>B))return 0;vector<vector<long long>>c(k,vector<long long>(n));for(int i=0;i<k;i++)for(int j=0;j<n;j++)cin>>c[i][j];vector<long long>stk(n),cst(n);for(int j=0;j<n;j++)cin>>stk[j];for(int j=0;j<n;j++)cin>>cst[j];long long best=0;for(int i=0;i<k;i++){long long l=0,r=200000000LL;while(l<=r){long long mid=(l+r)/2,need=0;for(int j=0;j<n;j++){long long req=mid*c[i][j]-stk[j];if(req>0)need+=req*cst[j];if(need>B)break;}if(need<=B){best=max(best,mid);l=mid+1;}else r=mid-1;}}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long c[105][105],stk[105],cst[105];\nint main(void){int n,k;long long B;if(scanf("%d%d%lld",&n,&k,&B)!=3)return 0;for(int i=0;i<k;i++)for(int j=0;j<n;j++)scanf("%lld",&c[i][j]);for(int j=0;j<n;j++)scanf("%lld",stk+j);for(int j=0;j<n;j++)scanf("%lld",cst+j);long long best=0;for(int i=0;i<k;i++){long long l=0,r=200000000LL;while(l<=r){long long mid=(l+r)/2,need=0;for(int j=0;j<n;j++){long long req=mid*c[i][j]-stk[j];if(req>0)need+=req*cst[j];if(need>B)break;}if(need<=B){if(mid>best)best=mid;l=mid+1;}else r=mid-1;}}printf("%lld\\n",best);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-number-of-alloys', title: 'Maximum Number of Alloys',
    description: 'Return the maximum number of alloys you can create using one of k machines within budget.',
    inputFormat: 'Line 1: n k budget. Next k lines: composition. Next line: stock. Next line: cost.', outputFormat: 'Single integer.', constraints: '1 <= n, k <= 100',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('need<=B', 'need<B'),
      java: rs.java.replace('need<=B', 'need<B'),
      cpp: rs.cpp.replace('need<=B', 'need<B'),
      c: rs.c.replace('need<=B', 'need<B'),
    },
    pairs: cases, makeCase: ([n, k, b, comp, stk, cst]) => ({ input: `${n} ${k} ${b}\n${comp.map((r) => r.join(' ')).join('\n')}\n${stk.join(' ')}\n${cst.join(' ')}\n`, output: solve(n, k, b, comp, stk, cst) }),
  }));
})();

// 14. maximum-number-of-balloons
(() => {
  const rnd = makeRng(131314);
  const solve = (s) => {
    const cnt = new Map();
    for (const ch of s) cnt.set(ch, (cnt.get(ch) || 0) + 1);
    return String(Math.min(cnt.get('b') || 0, cnt.get('a') || 0, Math.floor((cnt.get('l') || 0) / 2), Math.floor((cnt.get('o') || 0) / 2), cnt.get('n') || 0));
  };
  const cases = ['nlaebolko', 'loonbalxballpoon', 'leetcode'];
  const chars = 'balonxyz';
  for (let i = 0; i < 17; i++) {
    let s = '';
    const n = 5 + rnd(20);
    for (let j = 0; j < n; j++) s += chars[rnd(chars.length)];
    cases.push(s);
  }
  const rs = {
    python: `from collections import Counter\nc=Counter(input().strip())\nprint(min(c['b'],c['a'],c['l']//2,c['o']//2,c['n']))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]c=new int[26];for(char ch:s.toCharArray())c[ch-'a']++;System.out.println(Math.min(c[1],Math.min(c[0],Math.min(c[11]/2,Math.min(c[14]/2,c[13])))));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int c[26]={};for(char ch:s)c[ch-'a']++;cout<<min({c[1],c[0],c[11]/2,c[14]/2,c[13]})<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[10005];\nint main(void){if(scanf("%10004s",s)!=1)return 0;int c[26]={0};for(int i=0;s[i];i++)c[s[i]-'a']++;int ans=c[1];if(c[0]<ans)ans=c[0];if(c[11]/2<ans)ans=c[11]/2;if(c[14]/2<ans)ans=c[14]/2;if(c[13]<ans)ans=c[13];printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-number-of-balloons', title: 'Maximum Number of Balloons',
    description: 'Return the maximum number of instances of the word "balloon" that can be formed using characters from text.',
    inputFormat: 'Single string text.', outputFormat: 'Single integer.', constraints: '1 <= text.length <= 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('//2', ''),
      java: rs.java.replace('/2', ''),
      cpp: rs.cpp.replace('/2', ''),
      c: rs.c.replaceAll('/2', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

// 15. maximum-number-of-balls-in-a-box
(() => {
  const rnd = makeRng(131315);
  const solve = (l, h) => {
    const mp = new Map();
    let best = 0;
    for (let x = l; x <= h; x++) {
      let s = 0, t = x;
      while (t) { s += t % 10; t = Math.floor(t / 10); }
      const v = (mp.get(s) || 0) + 1;
      mp.set(s, v);
      if (v > best) best = v;
    }
    return String(best);
  };
  const cases = [[1, 10], [5, 15], [19, 28]];
  for (let i = 0; i < 17; i++) {
    const l = 1 + rnd(100), h = l + rnd(100);
    cases.push([l, h]);
  }
  const rs = {
    python: `l,h=map(int,input().split())\nc=[0]*50\nfor x in range(l,h+1):c[sum(map(int,str(x)))]+=1\nprint(max(c))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int l=sc.nextInt(),h=sc.nextInt(),b=0;int[]c=new int[50];for(int x=l;x<=h;x++){int s=0,t=x;while(t>0){s+=t%10;t/=10;}b=Math.max(b,++c[s]);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int l,h,b=0,c[50]={};if(!(cin>>l>>h))return 0;for(int x=l;x<=h;x++){int s=0,t=x;while(t){s+=t%10;t/=10;}b=max(b,++c[s]);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int l,h,b=0,c[50]={0};if(scanf("%d%d",&l,&h)!=2)return 0;for(int x=l;x<=h;x++){int s=0,t=x;while(t){s+=t%10;t/=10;}if(++c[s]>b)b=c[s];}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-number-of-balls-in-a-box', title: 'Maximum Number of Balls in a Box',
    description: 'Put balls numbered lowLimit..highLimit into boxes numbered by digit sum; return the max balls in any box.',
    inputFormat: 'Single line: lowLimit highLimit.', outputFormat: 'Single integer.', constraints: '1 <= lowLimit <= highLimit <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('h+1', 'h'),
      java: rs.java.replace('x<=h', 'x<h'),
      cpp: rs.cpp.replace('x<=h', 'x<h'),
      c: rs.c.replace('x<=h', 'x<h'),
    },
    pairs: cases, makeCase: ([l, h]) => ({ input: `${l} ${h}\n`, output: solve(l, h) }),
  }));
})();

// 16. maximum-number-of-pairs-in-array
(() => {
  const rnd = makeRng(131316);
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    let pairs = 0, rem = 0;
    for (const v of mp.values()) { pairs += Math.floor(v / 2); rem += v % 2; }
    return `${pairs} ${rem}`;
  };
  const cases = [[1, 3, 2, 1, 3, 2, 2], [1, 1], [0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(10)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]])\nprint(sum(v//2 for v in c.values()),sum(v%2 for v in c.values()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[105];for(int i=0;i<n;i++)c[sc.nextInt()]++;int p=0,r=0;for(int v:c){p+=v/2;r+=v%2;}System.out.println(p+" "+r);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c[105]={};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c[x]++;}int p=0,r=0;for(int v:c){p+=v/2;r+=v%2;}cout<<p<<" "<<r<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c[105]={0};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c[x]++;}int p=0,r=0;for(int i=0;i<=100;i++){p+=c[i]/2;r+=c[i]%2;}printf("%d %d\\n",p,r);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-number-of-pairs-in-array', title: 'Maximum Number of Pairs in Array',
    description: 'Remove equal pairs repeatedly and return [number of pairs formed, leftover elements].',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Two space-separated integers: pairs leftover.', constraints: '1 <= nums.length <= 100\n0 <= nums[i] <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v//2', 'v'),
      java: rs.java.replace('v/2', 'v'),
      cpp: rs.cpp.replace('v/2', 'v'),
      c: rs.c.replace('c[i]/2', 'c[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 17. maximum-number-of-words-you-can-type
(() => {
  const rnd = makeRng(131317);
  const solve = (text, broken) => {
    const b = new Set(broken);
    return String(text.split(' ').filter((w) => [...w].every((c) => !b.has(c))).length);
  };
  const cases = [['hello world', 'ad'], ['leet code', 'lt'], ['leet code', 'e']];
  const words = ['hello', 'world', 'code', 'test', 'apple', 'sky', 'fly', 'cat', 'dog'];
  for (let i = 0; i < 17; i++) {
    const t = Array.from({ length: 1 + rnd(5) }, () => words[rnd(words.length)]).join(' ');
    let br = '';
    for (let j = 0; j < 1 + rnd(4); j++) br += String.fromCharCode(97 + rnd(26));
    cases.push([t, br]);
  }
  const rs = {
    python: `t=input().split()\nb=set(input().strip())\nprint(sum(all(c not in b for c in w) for w in t))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]ws=sc.nextLine().trim().split(" ");String b=sc.hasNextLine()?sc.nextLine().trim():"";boolean[]bad=new boolean[26];for(char c:b.toCharArray())if(c>='a'&&c<='z')bad[c-'a']=true;int ans=0;for(String w:ws){boolean ok=true;for(char c:w.toCharArray())if(bad[c-'a'])ok=false;if(ok)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\nint main(){string line,b;if(!getline(cin,line))return 0;getline(cin,b);bool bad[26]={};for(char c:b)if(c>='a'&&c<='z')bad[c-'a']=true;istringstream iss(line);string w;int ans=0;while(iss>>w){bool ok=true;for(char c:w)if(bad[c-'a'])ok=false;if(ok)ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar line[10005],b[30];\nint main(void){if(!fgets(line,sizeof(line),stdin))return 0;if(!fgets(b,sizeof(b),stdin))b[0]=0;int bad[26]={0};for(int i=0;b[i];i++)if(b[i]>='a'&&b[i]<='z')bad[b[i]-'a']=1;int n=strlen(line);if(n&&line[n-1]=='\\n')line[--n]=0;char*p=strtok(line," ");int ans=0;while(p){int ok=1;for(int i=0;p[i];i++)if(bad[p[i]-'a'])ok=0;ans+=ok;p=strtok(NULL," ");}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-number-of-words-you-can-type', title: 'Maximum Number of Words You Can Type',
    description: 'Return the number of words in text that contain no broken letters.',
    inputFormat: 'Line 1: text. Line 2: brokenLetters.', outputFormat: 'Single integer.', constraints: '1 <= text.length <= 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('all(', 'any('),
      java: rs.java.replace('ok=false', ''),
      cpp: rs.cpp.replace('ok=false', ''),
      c: rs.c.replace('ok=0', ''),
    },
    pairs: cases, makeCase: ([t, b]) => ({ input: `${t}\n${b}\n`, output: solve(t, b) }),
  }));
})();

// 18. maximum-of-absolute-value-expression
(() => {
  const rnd = makeRng(131318);
  const solve = (a, b) => {
    let best = 0;
    for (const [sa, sb] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      let mx = -1e18, mn = 1e18;
      for (let i = 0; i < a.length; i++) {
        const v = sa * a[i] + sb * b[i] + i;
        if (v > mx) mx = v;
        if (v < mn) mn = v;
      }
      best = Math.max(best, mx - mn);
    }
    return String(best);
  };
  const cases = [[[1, 2, 3, 4], [-1, 4, 5, 6]], [[1, -2, -5, 0, 10], [0, -2, -1, -7, -4]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => rnd(41) - 20), Array.from({ length: n }, () => rnd(41) - 20)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[1+n:1+2*n];ans=0\nfor sa,sb in ((1,1),(1,-1),(-1,1),(-1,-1)):\n    vals=[sa*a[i]+sb*b[i]+i for i in range(n)]\n    ans=max(ans,max(vals)-min(vals))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();int ans=0;int[][]sg={{1,1},{1,-1},{-1,1},{-1,-1}};for(var s:sg){int mx=Integer.MIN_VALUE,mn=Integer.MAX_VALUE;for(int i=0;i<n;i++){int v=s[0]*a[i]+s[1]*b[i]+i;mx=Math.max(mx,v);mn=Math.min(mn,v);}ans=Math.max(ans,mx-mn);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),b(n);for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<n;i++)cin>>b[i];int ans=0;int sg[4][2]={{1,1},{1,-1},{-1,1},{-1,-1}};for(auto&s:sg){int mx=-1e9,mn=1e9;for(int i=0;i<n;i++){int v=s[0]*a[i]+s[1]*b[i]+i;mx=max(mx,v);mn=min(mn,v);}ans=max(ans,mx-mn);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[40005],b[40005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<n;i++)scanf("%d",b+i);int ans=0;int sg[4][2]={{1,1},{1,-1},{-1,1},{-1,-1}};for(int k=0;k<4;k++){int mx=-1000000000,mn=1000000000;for(int i=0;i<n;i++){int v=sg[k][0]*a[i]+sg[k][1]*b[i]+i;if(v>mx)mx=v;if(v<mn)mn=v;}if(mx-mn>ans)ans=mx-mn;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-of-absolute-value-expression', title: 'Maximum of Absolute Value Expression',
    description: 'Return the maximum of |arr1[i] - arr1[j]| + |arr2[i] - arr2[j]| + |i - j|.',
    inputFormat: 'Line 1: n. Line 2: arr1. Line 3: arr2.', outputFormat: 'Single integer.', constraints: '2 <= n <= 40000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+i', ''),
      java: rs.java.replace('+i', ''),
      cpp: rs.cpp.replace('+i', ''),
      c: rs.c.replace('+i', ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.join(' ')}\n`, output: solve(a, b) }),
  }));
})();

// 19. maximum-product-difference-between-two-pairs
(() => {
  const rnd = makeRng(131319);
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    return String(s[s.length - 1] * s[s.length - 2] - s[0] * s[1]);
  };
  const cases = [[5, 6, 2, 7, 4], [4, 2, 5, 9, 7, 4, 8]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 4 + rnd(10) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nprint(a[-1]*a[-2]-a[0]*a[1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);System.out.println((long)a[n-1]*a[n-2]-(long)a[0]*a[1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());cout<<a[n-1]*a[n-2]-a[0]*a[1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[10005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);printf("%lld\\n",(long long)a[n-1]*a[n-2]-(long long)a[0]*a[1]);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-product-difference-between-two-pairs', title: 'Maximum Product Difference Between Two Pairs',
    description: 'Choose four distinct indices to maximize (nums[a] * nums[b]) - (nums[c] * nums[d]).',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '4 <= nums.length <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-a[0]*a[1]', '+a[0]*a[1]'),
      java: rs.java.replace('-(long)a[0]*a[1]', '+(long)a[0]*a[1]'),
      cpp: rs.cpp.replace('-a[0]*a[1]', '+a[0]*a[1]'),
      c: rs.c.replace('-(long long)a[0]*a[1]', '+(long long)a[0]*a[1]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 20. maximum-product-of-three-numbers
(() => {
  const rnd = makeRng(131320);
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    const n = s.length;
    return String(Math.max(s[n - 1] * s[n - 2] * s[n - 3], s[0] * s[1] * s[n - 1]));
  };
  const cases = [[1, 2, 3], [1, 2, 3, 4], [-1, -2, -3], [-10, -10, 5, 2]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => rnd(31) - 15));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nprint(max(a[-1]*a[-2]*a[-3],a[0]*a[1]*a[-1]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();Arrays.sort(a);System.out.println(Math.max(a[n-1]*a[n-2]*a[n-3],a[0]*a[1]*a[n-1]));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());cout<<max(a[n-1]*a[n-2]*a[n-3],a[0]*a[1]*a[n-1])<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[10005];\nint cmp(const void*x,const void*y){long long vx=*(long long*)x,vy=*(long long*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);qsort(a,n,sizeof(long long),cmp);long long p1=a[n-1]*a[n-2]*a[n-3],p2=a[0]*a[1]*a[n-1];printf("%lld\\n",p1>p2?p1:p2);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-product-of-three-numbers', title: 'Maximum Product of Three Numbers',
    description: 'Return the maximum product of any three numbers in nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '3 <= nums.length <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(a[-1]*a[-2]*a[-3],a[0]*a[1]*a[-1])', 'a[-1]*a[-2]*a[-3]'),
      java: rs.java.replace('Math.max(a[n-1]*a[n-2]*a[n-3],a[0]*a[1]*a[n-1])', 'a[n-1]*a[n-2]*a[n-3]'),
      cpp: rs.cpp.replace('max(a[n-1]*a[n-2]*a[n-3],a[0]*a[1]*a[n-1])', 'a[n-1]*a[n-2]*a[n-3]'),
      c: rs.c.replace('p1>p2?p1:p2', 'p1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 21. maximum-value-of-an-ordered-triplet-i
(() => {
  const rnd = makeRng(131321);
  const solve = (a) => {
    let maxVal = 0, maxDiff = 0, ans = 0;
    for (const x of a) {
      ans = Math.max(ans, maxDiff * x);
      maxDiff = Math.max(maxDiff, maxVal - x);
      maxVal = Math.max(maxVal, x);
    }
    return String(ans);
  };
  const cases = [[12, 6, 1, 2, 7], [1, 10, 3, 4, 19], [1, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(12) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mv=md=ans=0\nfor x in a:ans=max(ans,md*x);md=max(md,mv-x);mv=max(mv,x)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long mv=0,md=0,ans=0;for(int i=0;i<n;i++){long x=sc.nextLong();ans=Math.max(ans,md*x);md=Math.max(md,mv-x);mv=Math.max(mv,x);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;long long mv=0,md=0,ans=0;for(int i=0;i<n;i++){long long x;cin>>x;ans=max(ans,md*x);md=max(md,mv-x);mv=max(mv,x);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long mv=0,md=0,ans=0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);if(md*x>ans)ans=md*x;if(mv-x>md)md=mv-x;if(x>mv)mv=x;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'maximum-value-of-an-ordered-triplet-i', title: 'Maximum Value of an Ordered Triplet I',
    description: 'Return max((nums[i] - nums[j]) * nums[k]) over i < j < k, or 0 if negative.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '3 <= nums.length <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mv-x', 'x-mv'),
      java: rs.java.replace('mv-x', 'x-mv'),
      cpp: rs.cpp.replace('mv-x', 'x-mv'),
      c: rs.c.replaceAll('mv-x', 'x-mv'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 22. meeting-rooms
(() => {
  const rnd = makeRng(131322);
  const solve = (iv) => {
    const s = [...iv].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (let i = 1; i < s.length; i++) if (s[i][0] < s[i - 1][1]) return 'false';
    return 'true';
  };
  const cases = [[[0, 30], [5, 10], [15, 20]], [[7, 10], [2, 4]], [[0, 5], [5, 10]], []];
  for (let i = 0; i < 16; i++) {
    const n = 1 + rnd(10);
    cases.push(Array.from({ length: n }, () => { const st = rnd(40); return [st, st + 1 + rnd(10)]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];iv=sorted((d[1+2*i],d[2+2*i]) for i in range(n))\nprint("true" if all(iv[i][0]>=iv[i-1][1] for i in range(1,n)) else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[][]iv=new int[n][2];for(int i=0;i<n;i++){iv[i][0]=sc.nextInt();iv[i][1]=sc.nextInt();}Arrays.sort(iv,(a,b)->a[0]!=b[0]?Integer.compare(a[0],b[0]):Integer.compare(a[1],b[1]));boolean ok=true;for(int i=1;i<n;i++)if(iv[i][0]<iv[i-1][1])ok=false;System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<pair<int,int>>iv(n);for(int i=0;i<n;i++)cin>>iv[i].first>>iv[i].second;sort(iv.begin(),iv.end());bool ok=true;for(int i=1;i<n;i++)if(iv[i].first<iv[i-1].second)ok=false;cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int s,e;}I;\nI iv[10005];\nint cmp(const void*a,const void*b){I*x=(I*)a,*y=(I*)b;if(x->s!=y->s)return (x->s>y->s)-(x->s<y->s);return (x->e>y->e)-(x->e<y->e);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d%d",&iv[i].s,&iv[i].e);qsort(iv,n,sizeof(I),cmp);int ok=1;for(int i=1;i<n;i++)if(iv[i].s<iv[i-1].e)ok=0;puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'meeting-rooms', title: 'Meeting Rooms',
    description: 'Return true if a person can attend all meetings without overlapping intervals.',
    inputFormat: 'Line 1: n. Next n lines: start end.', outputFormat: 'true or false.', constraints: '0 <= n <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=iv[i-1][1]', '>iv[i-1][1]'),
      java: rs.java.replace('<iv[i-1][1]', '<=iv[i-1][1]'),
      cpp: rs.cpp.replace('<iv[i-1].second', '<=iv[i-1].second'),
      c: rs.c.replace('<iv[i-1].e', '<=iv[i-1].e'),
    },
    pairs: cases, makeCase: (iv) => ({ input: `${iv.length}\n${iv.map((x) => x.join(' ')).join('\n')}${iv.length ? '\n' : ''}`, output: `${solve(iv)}\n` }),
  }));
})();

// 23. merge-sorted-array
(() => {
  const rnd = makeRng(131323);
  const solve = (a, b) => [...a, ...b].sort((x, y) => x - y).join(' ');
  const cases = [[[1, 2, 3], [2, 5, 6]], [[1], []], [[], [1]]];
  for (let i = 0; i < 17; i++) {
    const m = rnd(8), n = 1 + rnd(8);
    const a = Array.from({ length: m }, () => rnd(30)).sort((x, y) => x - y);
    const b = Array.from({ length: n }, () => rnd(30)).sort((x, y) => x - y);
    cases.push([a, b]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];a=d[2:2+m];b=d[2+m:2+m+n]\nprint(" ".join(map(str,sorted(a+b))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[]a=new int[m+n];for(int i=0;i<m+n;i++)a[i]=sc.nextInt();Arrays.sort(a);StringBuilder sb=new StringBuilder();for(int i=0;i<m+n;i++){if(i>0)sb.append(' ');sb.append(a[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<int>a(m+n);for(int i=0;i<m+n;i++)cin>>a[i];sort(a.begin(),a.end());for(int i=0;i<m+n;i++)cout<<(i?" ":"")<<a[i];cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[405];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m+n;i++)scanf("%d",a+i);qsort(a,m+n,sizeof(int),cmp);for(int i=0;i<m+n;i++)printf("%s%d",i?" ":"",a[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'merge-sorted-array', title: 'Merge Sorted Array',
    description: 'Merge two sorted integer arrays nums1 (length m) and nums2 (length n) into one sorted array.',
    inputFormat: 'Line 1: m n. Line 2: nums1 (if m>0). Line 3: nums2 (if n>0).', outputFormat: 'm+n sorted integers.', constraints: '0 <= m, n <= 200\nm + n >= 1',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(a+b)', 'a+b'),
      java: rs.java.replace('Arrays.sort(a);', ''),
      cpp: rs.cpp.replace('sort(a.begin(),a.end());', ''),
      c: rs.c.replace('qsort(a,m+n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length} ${b.length}\n${a.length ? a.join(' ') + '\n' : ''}${b.length ? b.join(' ') + '\n' : ''}`, output: `${solve(a, b)}\n` }),
  }));
})();

// 24. min-max-game
(() => {
  const rnd = makeRng(131324);
  const solve = (a) => {
    let cur = [...a];
    while (cur.length > 1) {
      const nxt = [];
      for (let i = 0; i < cur.length / 2; i++) {
        nxt.push(i % 2 === 0 ? Math.min(cur[2 * i], cur[2 * i + 1]) : Math.max(cur[2 * i], cur[2 * i + 1]));
      }
      cur = nxt;
    }
    return String(cur[0]);
  };
  const cases = [[1, 3, 5, 2, 4, 8, 2, 2], [3], [7, 2, 9, 4]];
  for (let i = 0; i < 17; i++) {
    const len = 1 << (1 + rnd(4));
    cases.push(Array.from({ length: len }, () => 1 + rnd(100)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nwhile len(a)>1:\n    a=[min(a[2*i],a[2*i+1]) if i%2==0 else max(a[2*i],a[2*i+1]) for i in range(len(a)//2)]\nprint(a[0])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();while(n>1){for(int i=0;i<n/2;i++)a[i]=(i%2==0)?Math.min(a[2*i],a[2*i+1]):Math.max(a[2*i],a[2*i+1]);n/=2;}System.out.println(a[0]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];while(n>1){for(int i=0;i<n/2;i++)a[i]=(i%2==0)?min(a[2*i],a[2*i+1]):max(a[2*i],a[2*i+1]);n/=2;}cout<<a[0]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1050];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);while(n>1){for(int i=0;i<n/2;i++)a[i]=(i%2==0)?(a[2*i]<a[2*i+1]?a[2*i]:a[2*i+1]):(a[2*i]>a[2*i+1]?a[2*i]:a[2*i+1]);n/=2;}printf("%d\\n",a[0]);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'min-max-game', title: 'Min Max Game',
    description: 'Repeatedly halve nums by taking min on even pair indices and max on odd pair indices until one number remains.',
    inputFormat: 'Line 1: n (power of 2). Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= n <= 1024',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i%2==0', 'i%2==1'),
      java: rs.java.replace('i%2==0', 'i%2==1'),
      cpp: rs.cpp.replace('i%2==0', 'i%2==1'),
      c: rs.c.replace('i%2==0', 'i%2==1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 25. minimum-absolute-difference
(() => {
  const rnd = makeRng(131325);
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let mn = Infinity;
    for (let i = 1; i < s.length; i++) mn = Math.min(mn, s[i] - s[i - 1]);
    const res = [];
    for (let i = 1; i < s.length; i++) if (s[i] - s[i - 1] === mn) res.push(`${s[i - 1]} ${s[i]}`);
    return res.join('\n');
  };
  const cases = [[4, 2, 1, 3], [1, 3, 6, 10, 15], [3, 8, -10, 23, 19, -4, -14, 27]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    const st = new Set();
    while (st.size < n) st.add(rnd(41) - 20);
    cases.push([...st]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nmn=min(a[i]-a[i-1] for i in range(1,len(a)))\nfor i in range(1,len(a)):\n    if a[i]-a[i-1]==mn:print(a[i-1],a[i])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int mn=Integer.MAX_VALUE;for(int i=1;i<n;i++)mn=Math.min(mn,a[i]-a[i-1]);for(int i=1;i<n;i++)if(a[i]-a[i-1]==mn)System.out.println(a[i-1]+" "+a[i]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int mn=2e9;for(int i=1;i<n;i++)mn=min(mn,a[i]-a[i-1]);for(int i=1;i<n;i++)if(a[i]-a[i-1]==mn)cout<<a[i-1]<<" "<<a[i]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int mn=2000000000;for(int i=1;i<n;i++)if(a[i]-a[i-1]<mn)mn=a[i]-a[i-1];for(int i=1;i<n;i++)if(a[i]-a[i-1]==mn)printf("%d %d\\n",a[i-1],a[i]);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13M.push(buildBegSpec({
    slug: 'minimum-absolute-difference', title: 'Minimum Absolute Difference',
    description: 'Find all pairs of distinct elements with the minimum absolute difference, in ascending order.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Each pair "a b" on its own line.', constraints: '2 <= arr.length <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==mn', '>=mn'),
      java: rs.java.replace('==mn', '>=mn'),
      cpp: rs.cpp.replace('==mn', '>=mn'),
      c: rs.c.replace('==mn', '>=mn'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${solve(a)}\n` }),
  }));
})();

module.exports = { beginnerLegacyRepairBatch13M };
