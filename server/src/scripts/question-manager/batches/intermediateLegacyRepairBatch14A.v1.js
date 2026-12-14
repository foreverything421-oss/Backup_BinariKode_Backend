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
  primaryTopicId, subtopicId, patternIds = ['state-transition'],
  difficultyScore = 5, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Identify the greedy choice, prefix sum, or priority queue invariant.', 'Watch integer overflow, tie-breaking, and empty/boundary cases.'],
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
    originReference: `batches/intermediateLegacyRepairBatch14A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch14A.v1.js#${slug}`,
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

let seed = 14012026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch14A = [];

// 1. find-the-highest-altitude
{
  const solve = (g) => {
    let cur = 0, best = 0;
    for (const x of g) { cur += x; if (cur > best) best = cur; }
    return String(best);
  };
  const cases = [[-5, 1, 5, 0, -7], [-4, -3, -2, -1, 4, 3, 2], [5, -2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(41) - 20));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nc=b=0\nfor x in d[1:1+d[0]]:c+=x;b=max(b,c)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),c=0,b=0;for(int i=0;i<n;i++){c+=sc.nextInt();b=Math.max(b,c);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c=0,b=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c+=x;b=max(b,c);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c=0,b=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c+=x;if(c>b)b=c;}printf("%d\\n",b);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'find-the-highest-altitude', title: 'Find the Highest Altitude',
    description: 'A biker starts at altitude 0 and experiences net altitude gains gain[i]. Return the highest altitude reached.',
    inputFormat: 'Line 1: n. Line 2: n integers (gain).', outputFormat: 'Single integer: highest altitude.', constraints: '1 <= n <= 100\n-100 <= gain[i] <= 100',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c=b=0', 'c=0;b=-10**9'),
      java: rs.java.replace('b=0;', 'b=-1000000;'),
      cpp: rs.cpp.replace('b=0;', 'b=-1000000;'),
      c: rs.c.replace('b=0;', 'b=-1000000;'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length}\n${g.join(' ')}\n`, output: solve(g) }),
    explanations: ['Altitudes are [0,-5,-4,1,1,-6]; max is 1.', 'Starts at 0 and stays <= 0, so max is 0.'],
  }));
}

// 2. find-the-k-sum-of-an-array
{
  const solve = (a, k) => {
    let pos = 0;
    const abs = a.map(x => { if (x > 0) pos += x; return Math.abs(x); }).sort((x, y) => x - y);
    if (k === 1) return String(pos);
    const pq = [[abs[0], 0]];
    let sub = 0;
    for (let step = 0; step < k - 1; step++) {
      pq.sort((x, y) => x[0] - y[0]);
      const [s, i] = pq.shift();
      sub = s;
      if (i + 1 < abs.length) {
        pq.push([s + abs[i + 1], i + 1]);
        pq.push([s - abs[i] + abs[i + 1], i + 1]);
      }
    }
    return String(pos - sub);
  };
  const cases = [[[2, 4, -2], 5], [[1, -2, 3, 4, -10, 12], 16], [[5, -3, 2], 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(7), k = 1 + rnd(Math.min(10, 1 << n));
    cases.push([Array.from({ length: n }, () => rnd(31) - 15), k]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\npos=sum(x for x in a if x>0);ab=sorted(abs(x) for x in a)\nif k==1:print(pos);sys.exit(0)\nh=[(ab[0],0)];sub=0\nfor _ in range(k-1):\n    sub,i=heapq.heappop(h)\n    if i+1<n:heapq.heappush(h,(sub+ab[i+1],i+1));heapq.heappush(h,(sub-ab[i]+ab[i+1],i+1))\nprint(pos-sub)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long pos=0;long[]ab=new long[n];for(int i=0;i<n;i++){long x=sc.nextLong();if(x>0)pos+=x;ab[i]=Math.abs(x);}int k=sc.nextInt();Arrays.sort(ab);if(k==1){System.out.println(pos);return;}PriorityQueue<long[]>pq=new PriorityQueue<>((x,y)->Long.compare(x[0],y[0]));pq.add(new long[]{ab[0],0});long sub=0;for(int s=0;s<k-1;s++){long[]p=pq.poll();sub=p[0];int i=(int)p[1];if(i+1<n){pq.add(new long[]{sub+ab[i+1],i+1});pq.add(new long[]{sub-ab[i]+ab[i+1],i+1});}}System.out.println(pos-sub);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;long long pos=0;vector<long long>ab(n);for(int i=0;i<n;i++){long long x;cin>>x;if(x>0)pos+=x;ab[i]=x<0?-x:x;}int k;cin>>k;sort(ab.begin(),ab.end());if(k==1){cout<<pos<<"\\n";return 0;}priority_queue<pair<long long,int>,vector<pair<long long,int>>,greater<>>pq;pq.push({ab[0],0});long long sub=0;for(int s=0;s<k-1;s++){auto[v,i]=pq.top();pq.pop();sub=v;if(i+1<n){pq.push({v+ab[i+1],i+1});pq.push({v-ab[i]+ab[i+1],i+1});}}cout<<pos-sub<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long ab[100005],hv[4005];int hi[4005],hs=0;\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nvoid push(long long v,int idx){int i=hs++;while(i>0){int p=(i-1)/2;if(hv[p]<=v)break;hv[i]=hv[p];hi[i]=hi[p];i=p;}hv[i]=v;hi[i]=idx;}\nvoid pop(long long*v,int*idx){*v=hv[0];*idx=hi[0];long long lv=hv[--hs];int li=hi[hs],i=0;while(2*i+1<hs){int c=2*i+1;if(c+1<hs&&hv[c+1]<hv[c])c++;if(lv<=hv[c])break;hv[i]=hv[c];hi[i]=hi[c];i=c;}hv[i]=lv;hi[i]=li;}\nint main(void){int n,k;long long pos=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);if(x>0)pos+=x;ab[i]=x<0?-x:x;}scanf("%d",&k);qsort(ab,n,sizeof(long long),cmp);if(k==1){printf("%lld\\n",pos);return 0;}push(ab[0],0);long long sub=0;for(int s=0;s<k-1;s++){long long v;int i;pop(&v,&i);sub=v;if(i+1<n){push(v+ab[i+1],i+1);push(v-ab[i]+ab[i+1],i+1);}}printf("%lld\\n",pos-sub);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'find-the-k-sum-of-an-array', title: 'Find the K-Sum of an Array',
    description: 'Given an integer array nums and a positive integer k, return the kth largest subsequence sum (including the empty subsequence with sum 0).',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: k.', outputFormat: 'Single integer: kth largest subsequence sum.', constraints: '1 <= n <= 10^5\n-10^9 <= nums[i] <= 10^9\n1 <= k <= min(2000, 2^n)',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sub-ab[i]+ab[i+1]', 'sub+ab[i]'),
      java: rs.java.replace('sub-ab[i]+ab[i+1]', 'sub+ab[i]'),
      cpp: rs.cpp.replace('v-ab[i]+ab[i+1]', 'v+ab[i]'),
      c: rs.c.replace('v-ab[i]+ab[i+1]', 'v+ab[i]'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Sorted sums are [6,4,4,2,2,0,0,-2]; 5th is 2.', '16th largest subsequence sum is 10.'],
  }));
}

// 3. find-the-middle-index-in-array
{
  const solve = (a) => {
    const tot = a.reduce((x, y) => x + y, 0);
    let l = 0;
    for (let i = 0; i < a.length; i++) {
      if (l === tot - l - a[i]) return String(i);
      l += a[i];
    }
    return '-1';
  };
  const cases = [[2, 3, -1, 8, 4], [1, -1, 4], [2, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];tot=sum(a);l=0\nfor i,x in enumerate(a):\n    if l==tot-l-x:print(i);sys.exit(0)\n    l+=x\nprint(-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),tot=0,l=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}for(int i=0;i<n;i++){if(l==tot-l-a[i]){System.out.println(i);return;}l+=a[i];}System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,tot=0,l=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}for(int i=0;i<n;i++){if(l==tot-l-a[i]){cout<<i<<"\\n";return 0;}l+=a[i];}cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n,tot=0,l=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}for(int i=0;i<n;i++){if(l==tot-l-a[i]){printf("%d\\n",i);return 0;}l+=a[i];}puts("-1");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'find-the-middle-index-in-array', title: 'Find the Middle Index in Array',
    description: 'Return the leftmost middleIndex such that the sum of elements strictly to its left equals the sum strictly to its right, or -1 if none exists.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: leftmost middleIndex, or -1.', constraints: '1 <= nums.length <= 100\n-1000 <= nums[i] <= 1000',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('tot-l-x', 'tot-l'),
      java: rs.java.replace('tot-l-a[i]', 'tot-l'),
      cpp: rs.cpp.replace('tot-l-a[i]', 'tot-l'),
      c: rs.c.replace('tot-l-a[i]', 'tot-l'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2+3-1 = 4 = 4 at index 3.', '1-1 = 0 at index 2.'],
  }));
}

// 4. find-the-pivot-integer
{
  const solve = (n) => {
    const s = (n * (n + 1)) / 2;
    const x = Math.round(Math.sqrt(s));
    return x * x === s ? String(x) : '-1';
  };
  const cases = [8, 1, 4, 49, 288, 1000];
  for (let i = 0; i < 14; i++) cases.push(2 + rnd(900));
  const rs = {
    python: `import sys,math\nn=int(sys.stdin.read().strip());s=n*(n+1)//2;x=math.isqrt(s)\nprint(x if x*x==s else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),s=n*(n+1)/2,x=(int)Math.sqrt(s);System.out.println(x*x==s?x:-1);}}\n`,
    cpp: `#include <iostream>\n#include <cmath>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;int s=n*(n+1)/2,x=sqrt(s);cout<<(x*x==s?x:-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int s=n*(n+1)/2,l=1,r=n,ans=-1;while(l<=r){int m=(l+r)/2;if(m*m==s){ans=m;break;}if(m*m<s)l=m+1;else r=m-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'find-the-pivot-integer', title: 'Find the Pivot Integer',
    description: 'Given a positive integer n, find the pivot integer x such that the sum of 1..x equals the sum of x..n, or return -1 if none exists.',
    inputFormat: 'Single integer n.', outputFormat: 'Pivot integer x, or -1.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x*x==s', 'True'),
      java: rs.java.replace('x*x==s', 'true'),
      cpp: rs.cpp.replace('x*x==s', 'true'),
      c: rs.c.replace('printf("%d\\n",ans)', 'printf("%d\\n",n)'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['1+..+6 = 21 = 6+7+8.', 'x = 1 satisfies 1 = 1.'],
  }));
}

// 5. how-many-apples-can-you-put-into-the-basket
{
  const solve = (w) => {
    const s = [...w].sort((a, b) => a - b);
    let sum = 0, c = 0;
    for (const x of s) if (sum + x <= 5000) { sum += x; c++; } else break;
    return String(c);
  };
  const cases = [[100, 200, 150, 1000], [900, 950, 800, 1000, 700, 800], [5000, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 100 + rnd(900)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);s=c=0\nfor x in a:\n    if s+x<=5000:s+=x;c+=1\n    else:break\nprint(c)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int s=0,c=0;for(int x:a)if(s+x<=5000){s+=x;c++;}else break;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int s=0,c=0;for(int x:a)if(s+x<=5000){s+=x;c++;}else break;cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[1005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int s=0,c=0;for(int i=0;i<n;i++)if(s+a[i]<=5000){s+=a[i];c++;}else break;printf("%d\\n",c);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'how-many-apples-can-you-put-into-the-basket', title: 'How Many Apples Can You Put into the Basket',
    description: 'Given an array weight of apple weights and a basket with capacity 5000, return the maximum number of apples you can put in the basket.',
    inputFormat: 'Line 1: n. Line 2: n integers (weight).', outputFormat: 'Single integer: maximum apples.', constraints: '1 <= weight.length <= 10^3\n1 <= weight[i] <= 10^3',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(d[1:1+d[0]])', 'd[1:1+d[0]]'),
      java: rs.java.replace('Arrays.sort(a);', ''),
      cpp: rs.cpp.replace('sort(a.begin(),a.end());', ''),
      c: rs.c.replace('qsort(a,n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: (w) => ({ input: `${w.length}\n${w.join(' ')}\n`, output: solve(w) }),
    explanations: ['All 4 apples sum to 1450 <= 5000.', 'Smallest 5 apples fit within 5000.'],
  }));
}

// 6. jump-game-iv
{
  const solve = (a) => {
    const n = a.length;
    if (n <= 1) return '0';
    const mp = new Map();
    for (let i = 0; i < n; i++) {
      if (!mp.has(a[i])) mp.set(a[i], []);
      mp.get(a[i]).push(i);
    }
    const vis = Array(n).fill(false);
    vis[0] = true;
    const q = [[0, 0]];
    for (let h = 0; h < q.length; h++) {
      const [u, d] = q[h];
      if (u === n - 1) return String(d);
      const nxt = mp.get(a[u]) || [];
      if (u + 1 < n) nxt.push(u + 1);
      if (u - 1 >= 0) nxt.push(u - 1);
      for (const v of nxt) if (!vis[v]) { vis[v] = true; q.push([v, d + 1]); }
      mp.set(a[u], []);
    }
    return '-1';
  };
  const cases = [[100, -23, -23, 404, 100, 23, 23, 23, 3, 404], [7], [7, 6, 9, 6, 9, 6, 9, 7]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(18) }, () => rnd(10)));
  const rs = {
    python: `import sys\nfrom collections import defaultdict,deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n]\nif n<=1:print(0);sys.exit(0)\nmp=defaultdict(list)\nfor i,x in enumerate(a):mp[x].append(i)\nvis=[False]*n;vis[0]=True;q=deque([(0,0)])\nwhile q:\n    u,dist=q.popleft()\n    if u==n-1:print(dist);sys.exit(0)\n    nxt=mp[a[u]]+[u+1,u-1]\n    mp[a[u]]=[]\n    for v in nxt:\n        if 0<=v<n and not vis[v]:vis[v]=True;q.append((v,dist+1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];HashMap<Integer,List<Integer>>mp=new HashMap<>();for(int i=0;i<n;i++){a[i]=sc.nextInt();mp.computeIfAbsent(a[i],k->new ArrayList<>()).add(i);}boolean[]vis=new boolean[n];vis[0]=true;ArrayDeque<int[]>q=new ArrayDeque<>();q.add(new int[]{0,0});while(!q.isEmpty()){int[]p=q.poll();int u=p[0],d=p[1];if(u==n-1){System.out.println(d);return;}List<Integer>nxt=mp.getOrDefault(a[u],Collections.emptyList());for(int v:nxt)if(!vis[v]){vis[v]=true;q.add(new int[]{v,d+1});}mp.remove(a[u]);if(u+1<n&&!vis[u+1]){vis[u+1]=true;q.add(new int[]{u+1,d+1});}if(u-1>=0&&!vis[u-1]){vis[u-1]=true;q.add(new int[]{u-1,d+1});}}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <queue>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);unordered_map<int,vector<int>>mp;for(int i=0;i<n;i++){cin>>a[i];mp[a[i]].push_back(i);}vector<char>vis(n,0);vis[0]=1;queue<pair<int,int>>q;q.push({0,0});while(!q.empty()){auto[u,d]=q.front();q.pop();if(u==n-1){cout<<d<<"\\n";return 0;}auto&vec=mp[a[u]];for(int v:vec)if(!vis[v]){vis[v]=1;q.push({v,d+1});}vec.clear();if(u+1<n&&!vis[u+1]){vis[u+1]=1;q.push({u+1,d+1});}if(u-1>=0&&!vis[u-1]){vis[u-1]=1;q.push({u-1,d+1});}}return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v,i;}P;\nP p[50005];int a[50005],st[50005],en[50005],q[50005],dist[50005];char vis[50005],done[50005];\nint cmp(const void*x,const void*y){return ((P*)x)->v-((P*)y)->v;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);p[i].v=a[i];p[i].i=i;}qsort(p,n,sizeof(P),cmp);for(int i=0;i<n;){int j=i;while(j<n&&p[j].v==p[i].v)j++;for(int k=i;k<j;k++){st[p[k].i]=i;en[p[k].i]=j;}i=j;}vis[0]=1;int h=0,t=0;q[t++]=0;dist[0]=0;while(h<t){int u=q[h++];if(u==n-1){printf("%d\\n",dist[u]);return 0;}if(!done[st[u]]){done[st[u]]=1;for(int k=st[u];k<en[u];k++){int v=p[k].i;if(!vis[v]){vis[v]=1;dist[v]=dist[u]+1;q[t++]=v;}}}if(u+1<n&&!vis[u+1]){vis[u+1]=1;dist[u+1]=dist[u]+1;q[t++]=u+1;}if(u-1>=0&&!vis[u-1]){vis[u-1]=1;dist[u-1]=dist[u]+1;q[t++]=u-1;}}return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'jump-game-iv', title: 'Jump Game IV',
    description: 'From index i you can jump to i+1, i-1, or any index j where arr[i] == arr[j]. Return the minimum number of steps to reach the last index.',
    inputFormat: 'Line 1: n. Line 2: n integers (arr).', outputFormat: 'Single integer: minimum steps.', constraints: '1 <= arr.length <= 5 * 10^4\n-10^8 <= arr[i] <= 10^8',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['graph-bfs'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('u-1', 'u'),
      java: rs.java.replace('u-1>=0', 'false'),
      cpp: rs.cpp.replace('u-1>=0', 'false'),
      c: rs.c.replace('u-1>=0', '0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['0 -> 4 -> 3 -> 9 takes 3 steps.', 'Already at index 0 = n-1, so 0 steps.'],
  }));
}

// 7. k-highest-ranked-items-within-a-price-range
{
  const solve = (g, pr, st, k) => {
    const m = g.length, n = g[0].length;
    const vis = Array.from({ length: m }, () => Array(n).fill(false));
    vis[st[0]][st[1]] = true;
    const q = [[st[0], st[1], 0]], items = [];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let h = 0; h < q.length; h++) {
      const [r, c, d] = q[h];
      if (g[r][c] >= pr[0] && g[r][c] <= pr[1]) items.push([d, g[r][c], r, c]);
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && !vis[nr][nc] && g[nr][nc] !== 0) {
          vis[nr][nc] = true; q.push([nr, nc, d + 1]);
        }
      }
    }
    items.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]);
    const top = items.slice(0, k);
    return top.length ? top.map(x => `${x[2]} ${x[3]}`).join('\n') : '-1';
  };
  const cases = [
    [[[1, 2, 0, 1], [1, 3, 0, 1], [0, 2, 5, 1]], [2, 5], [0, 0], 3],
    [[[1, 2, 0, 1], [1, 3, 3, 1], [0, 2, 5, 1]], [2, 3], [2, 3], 2],
    [[[1, 1, 1], [0, 0, 1], [2, 3, 4]], [2, 3], [0, 0], 3],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd(4) === 0 ? 0 : 1 + rnd(8))));
    g[0][0] = 1;
    cases.push([g, [2, 6], [0, 0], 1 + rnd(5)]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];idx=2;g=[d[idx+i*n:idx+(i+1)*n] for i in range(m)];idx+=m*n\nlo,hi=d[idx+1],d[idx+2];sr,sc=d[idx+4],d[idx+5];k=d[idx+6]\nvis=[[False]*n for _ in range(m)];vis[sr][sc]=True;q=deque([(sr,sc,0)]);it=[]\nwhile q:\n    r,c,dist=q.popleft()\n    if lo<=g[r][c]<=hi:it.append((dist,g[r][c],r,c))\n    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc=r+dr,c+dc\n        if 0<=nr<m and 0<=nc<n and not vis[nr][nc] and g[nr][nc]!=0:vis[nr][nc]=True;q.append((nr,nc,dist+1))\nit.sort()\nprint('\\n'.join(f"{r} {c}" for _,_,r,c in it[:k]) if it else '-1')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();sc.nextInt();int lo=sc.nextInt(),hi=sc.nextInt();sc.nextInt();int sr=sc.nextInt(),scc=sc.nextInt(),k=sc.nextInt();boolean[][]vis=new boolean[m][n];vis[sr][scc]=true;ArrayDeque<int[]>q=new ArrayDeque<>();q.add(new int[]{sr,scc,0});List<int[]>it=new ArrayList<>();int[]dr={1,-1,0,0},dc={0,0,1,-1};while(!q.isEmpty()){int[]p=q.poll();int r=p[0],c=p[1],d=p[2];if(g[r][c]>=lo&&g[r][c]<=hi)it.add(new int[]{d,g[r][c],r,c});for(int t=0;t<4;t++){int nr=r+dr[t],nc=c+dc[t];if(nr>=0&&nr<m&&nc>=0&&nc<n&&!vis[nr][nc]&&g[nr][nc]!=0){vis[nr][nc]=true;q.add(new int[]{nr,nc,d+1});}}}it.sort((a,b)->a[0]!=b[0]?a[0]-b[0]:a[1]!=b[1]?a[1]-b[1]:a[2]!=b[2]?a[2]-b[2]:a[3]-b[3]);if(it.isEmpty()){System.out.println(-1);return;}StringBuilder sb=new StringBuilder();for(int i=0;i<Math.min(k,it.size());i++){if(i>0)sb.append('\\n');sb.append(it.get(i)[2]).append(' ').append(it.get(i)[3]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <tuple>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int dummy,lo,hi,sr,sc,k;cin>>dummy>>lo>>hi>>dummy>>sr>>sc>>k;vector<vector<char>>vis(m,vector<char>(n,0));vis[sr][sc]=1;queue<tuple<int,int,int>>q;q.push({sr,sc,0});vector<tuple<int,int,int,int>>it;int dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};while(!q.empty()){auto[r,c,d]=q.front();q.pop();if(g[r][c]>=lo&&g[r][c]<=hi)it.push_back({d,g[r][c],r,c});for(int t=0;t<4;t++){int nr=r+dr[t],nc=c+dc[t];if(nr>=0&&nr<m&&nc>=0&&nc<n&&!vis[nr][nc]&&g[nr][nc]!=0){vis[nr][nc]=1;q.push({nr,nc,d+1});}}}sort(it.begin(),it.end());if(it.empty()){cout<<-1<<"\\n";return 0;}for(int i=0;i<min(k,(int)it.size());i++)cout<<get<2>(it[i])<<' '<<get<3>(it[i])<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int d,p,r,c;}It;\nIt it[100005];int cmp(const void*x,const void*y){It*a=(It*)x,*b=(It*)y;if(a->d!=b->d)return a->d-b->d;if(a->p!=b->p)return a->p-b->p;if(a->r!=b->r)return a->r-b->r;return a->c-b->c;}\nint qr[100005],qc[100005],qd[100005],dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;int*g=malloc(m*n*sizeof(int));char*vis=calloc(m*n,1);for(int i=0;i<m*n;i++)scanf("%d",g+i);int dummy,lo,hi,sr,sc,k;scanf("%d%d%d%d%d%d%d",&dummy,&lo,&hi,&dummy,&sr,&sc,&k);int h=0,t=0,ic=0;vis[sr*n+sc]=1;qr[t]=sr;qc[t]=sc;qd[t++]=0;while(h<t){int r=qr[h],c=qc[h],d=qd[h++];int val=g[r*n+c];if(val>=lo&&val<=hi){it[ic++]=(It){d,val,r,c};}for(int u=0;u<4;u++){int nr=r+dr[u],nc=c+dc[u];if(nr>=0&&nr<m&&nc>=0&&nc<n&&!vis[nr*n+nc]&&g[nr*n+nc]!=0){vis[nr*n+nc]=1;qr[t]=nr;qc[t]=nc;qd[t++]=d+1;}}}qsort(it,ic,sizeof(It),cmp);if(!ic)puts("-1");else for(int i=0;i<ic&&i<k;i++)printf("%d %d\\n",it[i].r,it[i].c);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'k-highest-ranked-items-within-a-price-range', title: 'K Highest Ranked Items Within a Price Range',
    description: 'Given a 2D grid (0 = wall, 1 = empty, >1 = item price), pricing [low, high], and start [row, col], return the top k items within [low, high] ranked by (distance, price, row, col), one "r c" per line, or -1 if none.',
    inputFormat: 'Line 1: m n. Next m lines: grid. Then 2, low high, 2, row col, k.', outputFormat: 'Up to k lines of "r c", or -1.', constraints: '1 <= m * n <= 10^5\n2 <= low <= high <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['graph-bfs'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(dist,g[r][c],r,c)', '(g[r][c],dist,r,c)'),
      java: rs.java.replace('a[0]!=b[0]?a[0]-b[0]:a[1]!=b[1]?a[1]-b[1]', 'a[1]!=b[1]?a[1]-b[1]:a[0]-b[0]'),
      cpp: rs.cpp.replace('{d,g[r][c],r,c}', '{g[r][c],d,r,c}'),
      c: rs.c.replace('if(a->d!=b->d)return a->d-b->d;if(a->p!=b->p)return a->p-b->p;', 'if(a->p!=b->p)return a->p-b->p;if(a->d!=b->d)return a->d-b->d;'),
    },
    pairs: cases, makeCase: ([g, pr, st, k]) => ({
      input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n2\n${pr[0]} ${pr[1]}\n2\n${st[0]} ${st[1]}\n${k}\n`,
      output: solve(g, pr, st, k),
    }),
    explanations: ['Top 3 items in [2,5] are (0,1), (1,1), (2,1).', 'Top 2 items in [2,3] from (2,3) are (2,1), (1,2).'],
  }));
}

// 8. k-items-with-the-maximum-sum
{
  const solve = (o, z, neg, k) => String(Math.min(k, o) - Math.max(0, k - o - z));
  const cases = [[3, 2, 0, 2], [3, 2, 0, 4], [2, 1, 3, 5], [0, 0, 5, 3]];
  for (let i = 0; i < 16; i++) {
    const o = rnd(20), z = rnd(20), neg = rnd(20);
    cases.push([o, z, neg, rnd(o + z + neg + 1)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\no,z,ng,k=d[0],d[1],d[2],d[3]\nprint(min(k,o)-max(0,k-o-z))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int o=sc.nextInt(),zr=sc.nextInt(),ng=sc.nextInt(),k=sc.nextInt();System.out.println(Math.min(k,o)-Math.max(0,k-o-zr));}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int o,z,ng,k;if(!(cin>>o>>z>>ng>>k))return 0;cout<<min(k,o)-max(0,k-o-z)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int o,z,ng,k;if(scanf("%d%d%d%d",&o,&z,&ng,&k)!=4)return 0;int a=k<o?k:o,b=k-o-z>0?k-o-z:0;printf("%d\\n",a-b);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'k-items-with-the-maximum-sum', title: 'K Items With the Maximum Sum',
    description: 'A bag has numOnes 1s, numZeros 0s, and numNegOnes -1s. Pick k items to maximize their sum.',
    inputFormat: 'Lines 1..4: numOnes, numZeros, numNegOnes, k.', outputFormat: 'Single integer: maximum sum.', constraints: '0 <= numOnes, numZeros, numNegOnes <= 50\n0 <= k <= total',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-max(0,k-o-z)', ''),
      java: rs.java.replace('-Math.max(0,k-o-zr)', ''),
      cpp: rs.cpp.replace('-max(0,k-o-z)', ''),
      c: rs.c.replace('a-b', 'a'),
    },
    pairs: cases, makeCase: ([o, z, ng, k]) => ({ input: `${o}\n${z}\n${ng}\n${k}\n`, output: solve(o, z, ng, k) }),
    explanations: ['Pick 2 ones -> sum 2.', 'Pick 3 ones and 1 zero -> sum 3.'],
  }));
}

// 9. kth-smallest-product-of-two-sorted-arrays
{
  const solve = (a, b, k) => {
    const prods = [];
    for (const x of a) for (const y of b) prods.push(x * y);
    prods.sort((x, y) => x - y);
    return String(prods[k - 1]);
  };
  const cases = [[[2, 5], [3, 4], 2], [[-4, -2, 0, 3], [2, 4], 6], [[-2, -1, 0, 1, 2], [-3, -1, 2, 4, 5], 3]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(8), m = 1 + rnd(8);
    const a = Array.from({ length: n }, () => rnd(31) - 15).sort((x, y) => x - y);
    const b = Array.from({ length: m }, () => rnd(31) - 15).sort((x, y) => x - y);
    cases.push([a, b, 1 + rnd(n * m)]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];b=d[2+n:2+n+m];k=d[2+n+m]\ndef cnt(x):\n    c=0\n    for v in a:\n        if v>0:c+=bisect.bisect_right(b,x//v)\n        elif v<0:c+=m-bisect.bisect_left(b,(x+v+1)//v if False else -((-x)//(-v)))\n        elif x>=0:c+=m\n    return c\nl,r=-10**10,10**10\nwhile l<r:\n    mid=(l+r)//2\n    if cnt(mid)>=k:r=mid\n    else:l=mid+1\nprint(l)\n`,
    java: `import java.util.*;\npublic class Solution{static int up(long[]b,long t){int l=0,r=b.length;while(l<r){int m=(l+r)>>>1;if(b[m]<=t)l=m+1;else r=m;}return l;}static int lo(long[]b,long t){int l=0,r=b.length;while(l<r){int m=(l+r)>>>1;if(b[m]<t)l=m+1;else r=m;}return l;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();int m=sc.nextInt();long[]b=new long[m];for(int i=0;i<m;i++)b[i]=sc.nextLong();long k=sc.nextLong(),l=-10000000000L,r=10000000000L;while(l<r){long mid=l+Math.floorDiv(r-l,2),c=0;for(long v:a){if(v>0)c+=up(b,Math.floorDiv(mid,v));else if(v<0)c+=m-lo(b,Math.floorDiv(-mid-v-1,-v));else if(mid>=0)c+=m;}if(c>=k)r=mid;else l=mid+1;}System.out.println(l);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nlong long fdiv(long long a,long long b){long long q=a/b,r=a%b;if(r!=0&&((a<0)^(b<0)))q--;return q;}\nlong long cdiv(long long a,long long b){return -fdiv(-a,b);}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<long long>b(m);for(int i=0;i<m;i++)cin>>b[i];long long k;cin>>k;long long l=-10000000000LL,r=10000000000LL;while(l<r){long long mid=l+(r-l)/2;if(r-l<0&&((r-l)%2))mid--;long long c=0;for(long long v:a){if(v>0)c+=upper_bound(b.begin(),b.end(),fdiv(mid,v))-b.begin();else if(v<0)c+=b.end()-lower_bound(b.begin(),b.end(),cdiv(mid,v));else if(mid>=0)c+=m;}if(c>=k)r=mid;else l=mid+1;}cout<<l<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[50005],b[50005];\nlong long fdiv(long long x,long long y){long long q=x/y,r=x%y;if(r!=0&&((x<0)^(y<0)))q--;return q;}\nint up(int m,long long t){int l=0,r=m;while(l<r){int mid=(l+r)/2;if(b[mid]<=t)l=mid+1;else r=mid;}return l;}\nint lo(int m,long long t){int l=0,r=m;while(l<r){int mid=(l+r)/2;if(b[mid]<t)l=mid+1;else r=mid;}return l;}\nint main(void){int n,m;long long k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%lld",b+i);scanf("%lld",&k);long long l=-10000000000LL,r=10000000000LL;while(l<r){long long mid=fdiv(l+r,2),c=0;for(int i=0;i<n;i++){if(a[i]>0)c+=up(m,fdiv(mid,a[i]));else if(a[i]<0)c+=m-lo(m,fdiv(-mid-a[i]-1,-a[i]));else if(mid>=0)c+=m;}if(c>=k)r=mid;else l=mid+1;}printf("%lld\\n",l);return 0;}\n`,
  };
  rs.python = `import sys,bisect,math\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];b=d[2+n:2+n+m];k=d[2+n+m]\ndef cnt(x):\n    c=0\n    for v in a:\n        if v>0:c+=bisect.bisect_right(b,x//v)\n        elif v<0:c+=m-bisect.bisect_left(b,math.ceil(x/v) if abs(x)<10**12 else -((-x)//(-v)))\n        elif x>=0:c+=m\n    return c\nl,r=-10**10,10**10\nwhile l<r:\n    mid=(l+r)//2\n    if cnt(mid)>=k:r=mid\n    else:l=mid+1\nprint(l)\n`;
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'kth-smallest-product-of-two-sorted-arrays', title: 'Kth Smallest Product of Two Sorted Arrays',
    description: 'Given two sorted integer arrays nums1 and nums2 and an integer k, return the kth smallest (1-indexed) product nums1[i] * nums2[j].',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: m. Line 4: nums2. Line 5: k.', outputFormat: 'Single integer: kth smallest product.', constraints: '1 <= n, m <= 5 * 10^4\n-10^5 <= nums1[i], nums2[j] <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('elif x>=0:c+=m', 'elif False:pass'),
      java: rs.java.replace('else if(mid>=0)c+=m;', ''),
      cpp: rs.cpp.replace('else if(mid>=0)c+=m;', ''),
      c: rs.c.replace('else if(mid>=0)c+=m;', ''),
    },
    pairs: cases, makeCase: ([a, b, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n${k}\n`, output: solve(a, b, k) }),
    explanations: ['2 * 3 = 6, 2 * 4 = 8; 2nd smallest is 8.', '6th smallest product is 0.'],
  }));
}

// 10. largest-element-in-an-array-after-merge-operations
{
  const solve = (a) => {
    let cur = BigInt(a[a.length - 1]), best = cur;
    for (let i = a.length - 2; i >= 0; i--) {
      const x = BigInt(a[i]);
      cur = x <= cur ? cur + x : x;
      if (cur > best) best = cur;
    }
    return String(best);
  };
  const cases = [[2, 3, 7, 9, 3], [5, 3, 3], [1, 2, 3, 4]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];c=b=a[-1]\nfor x in reversed(a[:-1]):c=c+x if x<=c else x;b=max(b,c)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();long c=a[n-1],b=c;for(int i=n-2;i>=0;i--){c=a[i]<=c?c+a[i]:a[i];b=Math.max(b,c);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];long long c=a[n-1],b=c;for(int i=n-2;i>=0;i--){c=a[i]<=c?c+a[i]:a[i];b=max(b,c);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);long long c=a[n-1],b=c;for(int i=n-2;i>=0;i--){c=a[i]<=c?c+a[i]:a[i];if(c>b)b=c;}printf("%lld\\n",b);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-element-in-an-array-after-merge-operations', title: 'Largest Element in an Array after Merge Operations',
    description: 'You may merge nums[i] and nums[i+1] into nums[i] + nums[i+1] whenever nums[i] <= nums[i+1]. Return the largest possible element in the array.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: maximum possible element.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x<=c', 'x<c'),
      java: rs.java.replace('a[i]<=c', 'a[i]<c'),
      cpp: rs.cpp.replace('a[i]<=c', 'a[i]<c'),
      c: rs.c.replace('a[i]<=c', 'a[i]<c'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Merging from right to left yields 21.', '[5, 3, 3] merges 3+3=6, then 5+6=11.'],
  }));
}

// 11. largest-magic-square
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    for (let k = Math.min(m, n); k >= 2; k--) {
      for (let r = 0; r + k <= m; r++) {
        for (let c = 0; c + k <= n; c++) {
          let target = 0, d1 = 0, d2 = 0, ok = true;
          for (let i = 0; i < k; i++) { target += g[r][c + i]; d1 += g[r + i][c + i]; d2 += g[r + i][c + k - 1 - i]; }
          if (d1 !== target || d2 !== target) continue;
          for (let i = 0; i < k && ok; i++) {
            let rs = 0, cs = 0;
            for (let j = 0; j < k; j++) { rs += g[r + i][c + j]; cs += g[r + j][c + i]; }
            if (rs !== target || cs !== target) ok = false;
          }
          if (ok) return String(k);
        }
      }
    }
    return '1';
  };
  const cases = [
    [[7, 1, 4, 5, 6], [2, 5, 1, 6, 4], [1, 5, 4, 3, 2], [1, 2, 7, 3, 4]],
    [[5, 1, 3, 1], [9, 3, 3, 1], [1, 3, 3, 8]],
    [[1, 2], [2, 1]],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(4)));
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nfor k in range(min(m,n),1,-1):\n    for r in range(m-k+1):\n        for c in range(n-k+1):\n            t=sum(g[r][c:c+k])\n            if sum(g[r+i][c+i] for i in range(k))!=t or sum(g[r+i][c+k-1-i] for i in range(k))!=t:continue\n            if all(sum(g[r+i][c:c+k])==t and sum(g[r+j][c+i] for j in range(k))==t for i in range(k)):print(k);sys.exit(0)\nprint(1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();for(int k=Math.min(m,n);k>=2;k--)for(int r=0;r+k<=m;r++)for(int c=0;c+k<=n;c++){int t=0,d1=0,d2=0;for(int i=0;i<k;i++){t+=g[r][c+i];d1+=g[r+i][c+i];d2+=g[r+i][c+k-1-i];}if(d1!=t||d2!=t)continue;boolean ok=true;for(int i=0;i<k&&ok;i++){int rs=0,cs=0;for(int j=0;j<k;j++){rs+=g[r+i][c+j];cs+=g[r+j][c+i];}if(rs!=t||cs!=t)ok=false;}if(ok){System.out.println(k);return;}}System.out.println(1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];for(int k=min(m,n);k>=2;k--)for(int r=0;r+k<=m;r++)for(int c=0;c+k<=n;c++){int t=0,d1=0,d2=0;for(int i=0;i<k;i++){t+=g[r][c+i];d1+=g[r+i][c+i];d2+=g[r+i][c+k-1-i];}if(d1!=t||d2!=t)continue;bool ok=1;for(int i=0;i<k&&ok;i++){int rs=0,cs=0;for(int j=0;j<k;j++){rs+=g[r+i][c+j];cs+=g[r+j][c+i];}if(rs!=t||cs!=t)ok=0;}if(ok){cout<<k<<"\\n";return 0;}}cout<<1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[55][55];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);for(int k=(m<n?m:n);k>=2;k--)for(int r=0;r+k<=m;r++)for(int c=0;c+k<=n;c++){int t=0,d1=0,d2=0;for(int i=0;i<k;i++){t+=g[r][c+i];d1+=g[r+i][c+i];d2+=g[r+i][c+k-1-i];}if(d1!=t||d2!=t)continue;int ok=1;for(int i=0;i<k&&ok;i++){int rs=0,cs=0;for(int j=0;j<k;j++){rs+=g[r+i][c+j];cs+=g[r+j][c+i];}if(rs!=t||cs!=t)ok=0;}if(ok){printf("%d\\n",k);return 0;}}puts("1");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-magic-square', title: 'Largest Magic Square',
    description: 'Given an m x n integer grid, return the side length k of the largest k x k magic square (every row, column, and both diagonals have the same sum).',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer: maximum side length k.', constraints: '1 <= m, n <= 50\n1 <= grid[i][j] <= 10^6',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if sum(g[r+i][c+i] for i in range(k))!=t or sum(g[r+i][c+k-1-i] for i in range(k))!=t:continue', ''),
      java: rs.java.replace('if(d1!=t||d2!=t)continue;', ''),
      cpp: rs.cpp.replace('if(d1!=t||d2!=t)continue;', ''),
      c: rs.c.replace('if(d1!=t||d2!=t)continue;', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['3x3 subgrid has all row, col, and diagonal sums = 12.', '2x2 subgrid of 3s has sum 6.'],
  }));
}

// 12. largest-merge-of-two-strings
{
  const solve = (a, b) => {
    let i = 0, j = 0, res = '';
    while (i < a.length && j < b.length) {
      if (a.slice(i) > b.slice(j)) res += a[i++];
      else res += b[j++];
    }
    return res + a.slice(i) + b.slice(j);
  };
  const cases = [['cabaa', 'bcaaa'], ['abcabc', 'abdcaba'], ['z', 'a']];
  for (let i = 0; i < 17; i++) {
    const mk = () => Array.from({ length: 2 + rnd(10) }, () => String.fromCharCode(97 + rnd(4))).join('');
    cases.push([mk(), mk()]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\na=d[0].strip('"');b=d[1].strip('"');i=j=0;r=[]\nwhile i<len(a) and j<len(b):\n    if a[i:]>b[j:]:r.append(a[i]);i+=1\n    else:r.append(b[j]);j+=1\nprint(''.join(r)+a[i:]+b[j:])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next().replace("\\"",""),b=sc.next().replace("\\"","");StringBuilder sb=new StringBuilder();int i=0,j=0;while(i<a.length()&&j<b.length()){if(a.substring(i).compareTo(b.substring(j))>0)sb.append(a.charAt(i++));else sb.append(b.charAt(j++));}System.out.println(sb.toString()+a.substring(i)+b.substring(j));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string a,b;if(!(cin>>a>>b))return 0;a=cl(a);b=cl(b);size_t i=0,j=0;string r;while(i<a.size()&&j<b.size()){if(a.compare(i,a.size()-i,b,j,b.size()-j)>0)r+=a[i++];else r+=b[j++];}cout<<r+a.substr(i)+b.substr(j)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar a[3005],b[3005],r[6005];\nvoid cl(char*p){int j=0;for(int i=0;p[i];i++)if(p[i]!='"')p[j++]=p[i];p[j]=0;}\nint main(void){if(scanf("%3000s%3000s",a,b)!=2)return 0;cl(a);cl(b);int i=0,j=0,k=0;while(a[i]&&b[j]){if(strcmp(a+i,b+j)>0)r[k++]=a[i++];else r[k++]=b[j++];}while(a[i])r[k++]=a[i++];while(b[j])r[k++]=b[j++];r[k]=0;puts(r);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-merge-of-two-strings', title: 'Largest Merge Of Two Strings',
    description: 'Repeatedly take the first character of either word1 or word2 to form the lexicographically largest merged string.',
    inputFormat: 'Line 1: word1. Line 2: word2.', outputFormat: 'Lexicographically largest merge.', constraints: '1 <= word1.length, word2.length <= 3000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i:]>b[j:]', 'a[i]>b[j]'),
      java: rs.java.replace('a.substring(i).compareTo(b.substring(j))>0', 'a.charAt(i)>b.charAt(j)'),
      cpp: rs.cpp.replace('a.compare(i,a.size()-i,b,j,b.size()-j)>0', 'a[i]>b[j]'),
      c: rs.c.replace('strcmp(a+i,b+j)>0', 'a[i]>b[j]'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['Greedy suffix comparison produces "cbcabaaaaa".', 'Produces "abdcabcaba".'],
  }));
}

// 13. largest-number
{
  const solve = (a) => {
    const s = a.map(String).sort((x, y) => (y + x).localeCompare(x + y));
    return s[0] === '0' ? '0' : s.join('');
  };
  const cases = [[10, 2], [3, 30, 34, 5, 9], [0, 0], [1, 20, 23, 4, 8]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => rnd(100)));
  const rs = {
    python: `import sys\nfrom functools import cmp_to_key\nd=sys.stdin.read().split()\na=d[1:1+int(d[0])]\na.sort(key=cmp_to_key(lambda x,y:-1 if x+y>y+x else 1 if x+y<y+x else 0))\nprint('0' if a[0]=='0' else ''.join(a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();String[]a=new String[n];for(int i=0;i<n;i++)a[i]=sc.next();Arrays.sort(a,(x,y)->(y+x).compareTo(x+y));if(a[0].equals("0")){System.out.println(0);return;}System.out.println(String.join("",a));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<string>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end(),[](const string&x,const string&y){return x+y>y+x;});if(a[0]=="0"){cout<<0<<"\\n";return 0;}for(auto&s:a)cout<<s;cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nchar a[105][16];\nint cmp(const void*x,const void*y){char ab[32],ba[32];strcpy(ab,(char*)x);strcat(ab,(char*)y);strcpy(ba,(char*)y);strcat(ba,(char*)x);return strcmp(ba,ab);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%15s",a[i]);qsort(a,n,16,cmp);if(a[0][0]=='0'){puts("0");return 0;}for(int i=0;i<n;i++)printf("%s",a[i]);putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-number', title: 'Largest Number',
    description: 'Given a list of non-negative integers nums, arrange them such that they form the largest number and return it as a string.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Largest number as a string.', constraints: '1 <= nums.length <= 100\n0 <= nums[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("a[0]=='0'", "False"),
      java: rs.java.replace('a[0].equals("0")', 'false'),
      cpp: rs.cpp.replace('a[0]=="0"', 'false'),
      c: rs.c.replace("a[0][0]=='0'", "0"),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['"210" > "102".', '"9534330" is the largest arrangement.'],
  }));
}

// 14. largest-number-after-mutating-substring
{
  const solve = (num, ch) => {
    const arr = [...num];
    let started = false;
    for (let i = 0; i < arr.length; i++) {
      const d = Number(arr[i]);
      if (ch[d] > d) { arr[i] = String(ch[d]); started = true; }
      else if (ch[d] < d && started) break;
    }
    return arr.join('');
  };
  const cases = [
    ['132', [9, 8, 5, 0, 3, 6, 4, 2, 6, 8]],
    ['021', [9, 4, 3, 5, 7, 2, 1, 9, 0, 6]],
    ['5', [1, 4, 7, 5, 3, 2, 5, 6, 9, 4]],
  ];
  for (let i = 0; i < 17; i++) {
    const num = Array.from({ length: 2 + rnd(12) }, () => String(rnd(10))).join('');
    const ch = Array.from({ length: 10 }, () => rnd(10));
    cases.push([num, ch]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=list(d[0].strip('"'));ch=list(map(int,d[2:12]));st=False\nfor i,c in enumerate(s):\n    x=int(c)\n    if ch[x]>x:s[i]=str(ch[x]);st=True\n    elif ch[x]<x and st:break\nprint(''.join(s))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]s=sc.next().replace("\\"","").toCharArray();int m=sc.nextInt();int[]ch=new int[m];for(int i=0;i<m;i++)ch[i]=sc.nextInt();boolean st=false;for(int i=0;i<s.length;i++){int d=s[i]-'0';if(ch[d]>d){s[i]=(char)('0'+ch[d]);st=true;}else if(ch[d]<d&&st)break;}System.out.println(new String(s));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;int m,ch[10];if(!(cin>>raw>>m))return 0;for(char c:raw)if(c!='"')s+=c;for(int i=0;i<m;i++)cin>>ch[i];bool st=0;for(char&c:s){int d=c-'0';if(ch[d]>d){c='0'+ch[d];st=1;}else if(ch[d]<d&&st)break;}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[100005],s[100005];int ch[10];\nint main(void){int m;if(scanf("%100000s%d",raw,&m)!=2)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];s[n]=0;for(int i=0;i<m;i++)scanf("%d",ch+i);int st=0;for(int i=0;i<n;i++){int d=s[i]-'0';if(ch[d]>d){s[i]='0'+ch[d];st=1;}else if(ch[d]<d&&st)break;}puts(s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-number-after-mutating-substring', title: 'Largest Number After Mutating Substring',
    description: 'Mutate at most one contiguous substring of num by replacing each digit d with change[d] to produce the largest possible integer string.',
    inputFormat: 'Line 1: num. Line 2: 10. Line 3: 10 integers (change).', outputFormat: 'Largest resulting digit string.', constraints: '1 <= num.length <= 10^5\nchange.length == 10',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and st', ''),
      java: rs.java.replace('&&st', ''),
      cpp: rs.cpp.replace('&&st', ''),
      c: rs.c.replace('&&st', ''),
    },
    pairs: cases, makeCase: ([s, ch]) => ({ input: `${s}\n10\n${ch.join(' ')}\n`, output: solve(s, ch) }),
    explanations: ['Mutating "1" -> "8" gives "832".', 'Mutating "021" -> "934" gives "934".'],
  }));
}

// 15. largest-odd-number-in-string
{
  const solve = (s) => {
    for (let i = s.length - 1; i >= 0; i--) if (Number(s[i]) % 2 === 1) return s.slice(0, i + 1);
    return '-1';
  };
  const cases = ['52', '4206', '35427', '100', '888'];
  for (let i = 0; i < 15; i++) cases.push(String(1 + rnd(9)) + Array.from({ length: 1 + rnd(10) }, () => String(rnd(10))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\nfor i in range(len(s)-1,-1,-1):\n    if int(s[i])%2==1:print(s[:i+1]);sys.exit(0)\nprint(-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");for(int i=s.length()-1;i>=0;i--)if((s.charAt(i)-'0')%2==1){System.out.println(s.substring(0,i+1));return;}System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;for(int i=(int)s.size()-1;i>=0;i--)if((s[i]-'0')%2==1){cout<<s.substr(0,i+1)<<"\\n";return 0;}cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[100005],s[100005];\nint main(void){if(scanf("%100000s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];for(int i=n-1;i>=0;i--)if((s[i]-'0')%2==1){s[i+1]=0;puts(s);return 0;}puts("-1");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-odd-number-in-string', title: 'Largest Odd Number in String',
    description: 'Given a string num representing a large integer, return the largest-valued odd integer (as a string) that is a non-empty substring of num, or -1 if none exists.',
    inputFormat: 'Single digit string num.', outputFormat: 'Largest odd substring, or -1.', constraints: '1 <= num.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('int(s[i])%2==1', 'int(s[i])%2==0'),
      java: rs.java.replace('%2==1', '%2==0'),
      cpp: rs.cpp.replace('%2==1', '%2==0'),
      c: rs.c.replace('%2==1', '%2==0'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"5" is the largest odd substring of "52".', '"4206" has no odd digits -> -1.'],
  }));
}

// 16. largest-palindromic-number
{
  const solve = (s) => {
    const cnt = Array(10).fill(0);
    for (const c of s) cnt[Number(c)]++;
    let left = '', mid = '';
    for (let d = 9; d >= 0; d--) {
      if (d === 0 && left === '') break;
      const pairs = Math.floor(cnt[d] / 2);
      left += String(d).repeat(pairs);
      cnt[d] -= pairs * 2;
    }
    for (let d = 9; d >= 0; d--) if (cnt[d] > 0) { mid = String(d); break; }
    const ans = left + mid + [...left].reverse().join('');
    return ans || '0';
  };
  const cases = ['444947137', '00009', '0000', '12345'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => String(rnd(10))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"');cnt=[0]*10\nfor c in s:cnt[int(c)]+=1\nl=[]\nfor d in range(9,-1,-1):\n    if d==0 and not l:break\n    p=cnt[d]//2\n    if p:l.append(str(d)*p);cnt[d]-=2*p\nmid=''\nfor d in range(9,-1,-1):\n    if cnt[d]:mid=str(d);break\nL=''.join(l);ans=L+mid+L[::-1]\nprint(ans if ans else '0')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int[]cnt=new int[10];for(int i=0;i<s.length();i++)cnt[s.charAt(i)-'0']++;StringBuilder l=new StringBuilder();for(int d=9;d>=0;d--){if(d==0&&l.length()==0)break;int p=cnt[d]/2;for(int k=0;k<p;k++)l.append(d);cnt[d]-=2*p;}String mid="";for(int d=9;d>=0;d--)if(cnt[d]>0){mid=""+d;break;}String L=l.toString(),ans=L+mid+l.reverse().toString();System.out.println(ans.isEmpty()?"0":ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;int cnt[10]={0};for(char c:s)cnt[c-'0']++;string L,mid;for(int d=9;d>=0;d--){if(d==0&&L.empty())break;int p=cnt[d]/2;L.append(p,'0'+d);cnt[d]-=2*p;}for(int d=9;d>=0;d--)if(cnt[d]){mid=string(1,'0'+d);break;}string R=L;reverse(R.begin(),R.end());string ans=L+mid+R;cout<<(ans.empty()?"0":ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[100005],s[100005],L[100005];\nint main(void){if(scanf("%100000s",raw)!=1)return 0;int cnt[10]={0};for(int i=0;raw[i];i++)if(raw[i]!='"')cnt[raw[i]-'0']++;int ln=0;for(int d=9;d>=0;d--){if(d==0&&ln==0)break;int p=cnt[d]/2;for(int k=0;k<p;k++)L[ln++]='0'+d;cnt[d]-=2*p;}int mid=-1;for(int d=9;d>=0;d--)if(cnt[d]){mid=d;break;}if(ln==0&&mid==-1){puts("0");return 0;}for(int i=0;i<ln;i++)putchar(L[i]);if(mid!=-1)putchar('0'+mid);for(int i=ln-1;i>=0;i--)putchar(L[i]);putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-palindromic-number', title: 'Largest Palindromic Number',
    description: 'Given a string num consisting of digits only, return the largest palindromic integer (as a string) without leading zeros that can be formed using some of the digits.',
    inputFormat: 'Single digit string num.', outputFormat: 'Largest palindromic number string.', constraints: '1 <= num.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if d==0 and not l:break', 'pass'),
      java: rs.java.replace('if(d==0&&l.length()==0)break;', ''),
      cpp: rs.cpp.replace('if(d==0&&L.empty())break;', ''),
      c: rs.c.replace('if(d==0&&ln==0)break;', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"7449447" is formed using 4s, 7s, and 9.', 'Leading zeros are disallowed, leaving "9".'],
  }));
}

// 17. largest-perimeter-triangle
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    for (let i = s.length - 1; i >= 2; i--) if (s[i - 2] + s[i - 1] > s[i]) return String(s[i - 2] + s[i - 1] + s[i]);
    return '0';
  };
  const cases = [[2, 1, 2], [1, 2, 1, 10], [3, 6, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(12) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nfor i in range(len(a)-1,1,-1):\n    if a[i-2]+a[i-1]>a[i]:print(a[i-2]+a[i-1]+a[i]);sys.exit(0)\nprint(0)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);for(int i=n-1;i>=2;i--)if(a[i-2]+a[i-1]>a[i]){System.out.println(a[i-2]+a[i-1]+a[i]);return;}System.out.println(0);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());for(int i=n-1;i>=2;i--)if(a[i-2]+a[i-1]>a[i]){cout<<a[i-2]+a[i-1]+a[i]<<"\\n";return 0;}cout<<0<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[10005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);for(int i=n-1;i>=2;i--)if(a[i-2]+a[i-1]>a[i]){printf("%d\\n",a[i-2]+a[i-1]+a[i]);return 0;}puts("0");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-perimeter-triangle', title: 'Largest Perimeter Triangle',
    description: 'Given an integer array nums, return the largest perimeter of a triangle with non-zero area formed from three lengths in nums, or 0 if impossible.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: largest perimeter, or 0.', constraints: '3 <= nums.length <= 10^4\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>a[i]', '>=a[i]'),
      java: rs.java.replace('>a[i]', '>=a[i]'),
      cpp: rs.cpp.replace('>a[i]', '>=a[i]'),
      c: rs.c.replace('>a[i]', '>=a[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 + 1 + 2 = 5.', 'No 3 sides form a non-degenerate triangle.'],
  }));
}

// 18. largest-subarray-length-k
{
  const solve = (a, k) => {
    let best = 0;
    for (let i = 1; i <= a.length - k; i++) if (a[i] > a[best]) best = i;
    return a.slice(best, best + k).join(' ');
  };
  const cases = [[[1, 4, 5, 2, 3], 3], [[1, 4, 5, 2, 3], 4], [[1, 4, 5, 2, 3], 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15), k = 1 + rnd(n);
    const a = Array.from({ length: n }, (_, j) => j + 1);
    for (let j = n - 1; j > 0; j--) { const u = rnd(j + 1); [a[j], a[u]] = [a[u], a[j]]; }
    cases.push([a, k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];b=0\nfor i in range(1,n-k+1):\n    if a[i]>a[b]:b=i\nprint(' '.join(map(str,a[b:b+k])))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt(),b=0;for(int i=1;i<=n-k;i++)if(a[i]>a[b])b=i;StringBuilder sb=new StringBuilder();for(int i=0;i<k;i++){if(i>0)sb.append(' ');sb.append(a[b+i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k,b=0;cin>>k;for(int i=1;i<=n-k;i++)if(a[i]>a[b])b=i;for(int i=0;i<k;i++){if(i)cout<<' ';cout<<a[b+i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);int b=0;for(int i=1;i<=n-k;i++)if(a[i]>a[b])b=i;for(int i=0;i<k;i++){if(i)putchar(32);printf("%d",a[b+i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-subarray-length-k', title: 'Largest Subarray Length K',
    description: 'Given an integer array nums of distinct integers and integer k, return the lexicographically largest contiguous subarray of length k.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: k.', outputFormat: 'k space-separated integers.', constraints: '1 <= k <= nums.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-k+1', 'n'),
      java: rs.java.replace('i<=n-k', 'i<n-k'),
      cpp: rs.cpp.replace('i<=n-k', 'i<n-k'),
      c: rs.c.replace('i<=n-k', 'i<n-k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[5, 2, 3] is the largest length-3 subarray.', '[4, 5, 2, 3] is the largest length-4 subarray.'],
  }));
}

// 19. largest-submatrix-with-rearrangements
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const h = Array(n).fill(0);
    let ans = 0;
    for (let r = 0; r < m; r++) {
      for (let c = 0; c < n; c++) h[c] = g[r][c] ? h[c] + 1 : 0;
      const sh = [...h].sort((a, b) => b - a);
      for (let c = 0; c < n; c++) ans = Math.max(ans, sh[c] * (c + 1));
    }
    return String(ans);
  };
  const cases = [[[0, 0, 1], [1, 1, 1], [1, 0, 1]], [[1, 0, 1, 0, 1]], [[1, 1, 0], [1, 0, 1]]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(6), n = 2 + rnd(6);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd(3) ? 1 : 0))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];h=[0]*n;ans=0\nfor r in range(m):\n    for c in range(n):h[c]=h[c]+1 if d[2+r*n+c] else 0\n    sh=sorted(h,reverse=True)\n    for c,v in enumerate(sh):ans=max(ans,v*(c+1))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[]h=new int[n];int ans=0;for(int r=0;r<m;r++){for(int c=0;c<n;c++)h[c]=sc.nextInt()==1?h[c]+1:0;int[]sh=h.clone();Arrays.sort(sh);for(int c=0;c<n;c++)ans=Math.max(ans,sh[n-1-c]*(c+1));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int m,n;if(!(cin>>m>>n))return 0;vector<int>h(n,0);int ans=0;for(int r=0;r<m;r++){for(int c=0;c<n;c++){int x;cin>>x;h[c]=x?h[c]+1:0;}vector<int>sh=h;sort(sh.rbegin(),sh.rend());for(int c=0;c<n;c++)ans=max(ans,sh[c]*(c+1));}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint h[100005],sh[100005];\nint cmp(const void*x,const void*y){return *(int*)y-*(int*)x;}\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;int ans=0;for(int r=0;r<m;r++){for(int c=0;c<n;c++){int x;scanf("%d",&x);h[c]=x?h[c]+1:0;sh[c]=h[c];}qsort(sh,n,sizeof(int),cmp);for(int c=0;c<n;c++)if(sh[c]*(c+1)>ans)ans=sh[c]*(c+1);}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'largest-submatrix-with-rearrangements', title: 'Largest Submatrix With Rearrangements',
    description: 'Given a binary matrix, you can rearrange its columns in any order. Return the area of the largest submatrix of all 1s.',
    inputFormat: 'Line 1: m n. Next m lines: n bits.', outputFormat: 'Single integer: maximum area.', constraints: '1 <= m * n <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(h,reverse=True)', 'h'),
      java: rs.java.replace('Arrays.sort(sh);', ''),
      cpp: rs.cpp.replace('sort(sh.rbegin(),sh.rend());', ''),
      c: rs.c.replace('qsort(sh,n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Rearranging columns forms a 2x2 block of 1s (area 4).', '1x3 block of 1s (area 3).'],
  }));
}

// 20. latest-time-by-replacing-hidden-digits
{
  const solve = (t) => {
    const a = [...t];
    if (a[0] === '?') a[0] = (a[1] === '?' || a[1] <= '3') ? '2' : '1';
    if (a[1] === '?') a[1] = a[0] === '2' ? '3' : '9';
    if (a[3] === '?') a[3] = '5';
    if (a[4] === '?') a[4] = '9';
    return a.join('');
  };
  const cases = ['2?:?0', '0?:3?', '1?:22', '??:??', '?4:??'];
  for (let i = 0; i < 15; i++) {
    const h = String(rnd(24)).padStart(2, '0'), m = String(rnd(60)).padStart(2, '0');
    const s = [...`${h}:${m}`].map((c, idx) => (idx !== 2 && rnd(2) === 0 ? '?' : c)).join('');
    cases.push(s);
  }
  const rs = {
    python: `import sys\na=list(sys.stdin.read().strip().strip('"'))\nif a[0]=='?':a[0]='2' if a[1] in '?0123' else '1'\nif a[1]=='?':a[1]='3' if a[0]=='2' else '9'\nif a[3]=='?':a[3]='5'\nif a[4]=='?':a[4]='9'\nprint(''.join(a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]a=sc.next().replace("\\"","").toCharArray();if(a[0]=='?')a[0]=(a[1]=='?'||a[1]<='3')?'2':'1';if(a[1]=='?')a[1]=(a[0]=='2')?'3':'9';if(a[3]=='?')a[3]='5';if(a[4]=='?')a[4]='9';System.out.println(new String(a));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,a;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')a+=c;if(a[0]=='?')a[0]=(a[1]=='?'||a[1]<='3')?'2':'1';if(a[1]=='?')a[1]=(a[0]=='2')?'3':'9';if(a[3]=='?')a[3]='5';if(a[4]=='?')a[4]='9';cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char raw[16],a[16];if(scanf("%15s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')a[n++]=raw[i];a[n]=0;if(a[0]=='?')a[0]=(a[1]=='?'||a[1]<='3')?'2':'1';if(a[1]=='?')a[1]=(a[0]=='2')?'3':'9';if(a[3]=='?')a[3]='5';if(a[4]=='?')a[4]='9';puts(a);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'latest-time-by-replacing-hidden-digits', title: 'Latest Time by Replacing Hidden Digits',
    description: 'Given a 24-hour time string in "hh:mm" format with some digits replaced by "?", return the latest valid time by replacing each "?".',
    inputFormat: 'Single string time.', outputFormat: 'Latest valid "hh:mm" string.', constraints: 'time is in hh:mm format.',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("a[3]='5'", "a[3]='9'"),
      java: rs.java.replace("a[3]='5'", "a[3]='9'"),
      cpp: rs.cpp.replace("a[3]='5'", "a[3]='9'"),
      c: rs.c.replace("a[3]='5'", "a[3]='9'"),
    },
    pairs: cases, makeCase: (t) => ({ input: `${t}\n`, output: solve(t) }),
    explanations: ['"23:50" is the latest valid time.', '"09:39" is the latest valid time.'],
  }));
}

// 21. left-and-right-sum-differences
{
  const solve = (a) => {
    const tot = a.reduce((x, y) => x + y, 0);
    let l = 0;
    return a.map(x => { const r = tot - l - x; const d = Math.abs(l - r); l += x; return d; }).join(' ');
  };
  const cases = [[10, 4, 8, 3], [1], [5, 10]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];tot=sum(a);l=0;out=[]\nfor x in a:out.append(str(abs(l-(tot-l-x))));l+=x\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),tot=0,l=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(Math.abs(l-(tot-l-a[i])));l+=a[i];}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){int n,tot=0,l=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<abs(l-(tot-l-a[i]));l+=a[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[1005];\nint main(void){int n,tot=0,l=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",abs(l-(tot-l-a[i])));l+=a[i];}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'left-and-right-sum-differences', title: 'Left and Right Sum Differences',
    description: 'Given an integer array nums, return an array answer where answer[i] = |leftSum[i] - rightSum[i]|.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 1000\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('tot-l-x', 'tot-l'),
      java: rs.java.replace('tot-l-a[i]', 'tot-l'),
      cpp: rs.cpp.replace('tot-l-a[i]', 'tot-l'),
      c: rs.c.replace('tot-l-a[i]', 'tot-l'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['|0-15|=15, |10-11|=1, |14-3|=11, |22-0|=22.', 'Single element has 0 on both sides.'],
  }));
}

// 22. lemonade-change
{
  const solve = (bills) => {
    let f = 0, t = 0;
    for (const b of bills) {
      if (b === 5) f++;
      else if (b === 10) { if (!f) return 'false'; f--; t++; }
      else {
        if (t > 0 && f > 0) { t--; f--; }
        else if (f >= 3) f -= 3;
        else return 'false';
      }
    }
    return 'true';
  };
  const cases = [[5, 5, 5, 10, 20], [5, 5, 10, 10, 20], [5, 5, 5, 20], [5, 5, 10, 20]];
  for (let i = 0; i < 16; i++) {
    const vals = [5, 5, 10, 20];
    cases.push(Array.from({ length: 1 + rnd(15) }, () => vals[rnd(4)]));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nf=t=0\nfor b in d[1:1+d[0]]:\n    if b==5:f+=1\n    elif b==10:\n        if not f:print('false');sys.exit(0)\n        f-=1;t+=1\n    else:\n        if t and f:t-=1;f-=1\n        elif f>=3:f-=3\n        else:print('false');sys.exit(0)\nprint('true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),f=0,t=0;for(int i=0;i<n;i++){int b=sc.nextInt();if(b==5)f++;else if(b==10){if(f==0){System.out.println("false");return;}f--;t++;}else{if(t>0&&f>0){t--;f--;}else if(f>=3)f-=3;else{System.out.println("false");return;}}}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,f=0,t=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int b;cin>>b;if(b==5)f++;else if(b==10){if(!f){cout<<"false\\n";return 0;}f--;t++;}else{if(t&&f){t--;f--;}else if(f>=3)f-=3;else{cout<<"false\\n";return 0;}}}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,f=0,t=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int b;scanf("%d",&b);if(b==5)f++;else if(b==10){if(!f){puts("false");return 0;}f--;t++;}else{if(t&&f){t--;f--;}else if(f>=3)f-=3;else{puts("false");return 0;}}}puts("true");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'lemonade-change', title: 'Lemonade Change',
    description: 'Each lemonade costs $5 and customers pay with $5, $10, or $20 bills in order. Starting with no change, return true if you can provide every customer with correct change.',
    inputFormat: 'Line 1: n. Line 2: n bills (5, 10, or 20).', outputFormat: 'true or false.', constraints: '1 <= bills.length <= 10^5\nbills[i] is 5, 10, or 20.',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('elif f>=3:f-=3', 'elif False:pass'),
      java: rs.java.replace('else if(f>=3)f-=3;', ''),
      cpp: rs.cpp.replace('else if(f>=3)f-=3;', ''),
      c: rs.c.replace('else if(f>=3)f-=3;', ''),
    },
    pairs: cases, makeCase: (b) => ({ input: `${b.length}\n${b.join(' ')}\n`, output: solve(b) }),
    explanations: ['Collect three $5s, give $5 for $10, give $10+$5 for $20.', 'Cannot make $15 change for the $20 bill.'],
  }));
}

// 23. lexicographically-smallest-beautiful-string
{
  const solve = (s, k) => {
    const n = s.length, a = [...s].map(c => c.charCodeAt(0) - 97);
    for (let i = n - 1; i >= 0; i--) {
      for (let c = a[i] + 1; c < k; c++) {
        if ((i >= 1 && c === a[i - 1]) || (i >= 2 && c === a[i - 2])) continue;
        a[i] = c;
        for (let j = i + 1; j < n; j++) {
          for (let x = 0; x < k; x++) {
            if ((j >= 1 && x === a[j - 1]) || (j >= 2 && x === a[j - 2])) continue;
            a[j] = x; break;
          }
        }
        return a.map(x => String.fromCharCode(97 + x)).join('');
      }
    }
    return '-1';
  };
  const cases = [['abcz', 26], ['dc', 4], ['abca', 4], ['cba', 4]];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(10), k = 4 + rnd(6);
    const a = [];
    for (let j = 0; j < n; j++) {
      let x = rnd(k);
      while ((j >= 1 && x === a[j - 1]) || (j >= 2 && x === a[j - 2])) x = (x + 1) % k;
      a.push(x);
    }
    cases.push([a.map(x => String.fromCharCode(97 + x)).join(''), k]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');k=int(d[1]);n=len(s);a=[ord(c)-97 for c in s]\nfor i in range(n-1,-1,-1):\n    for c in range(a[i]+1,k):\n        if (i>=1 and c==a[i-1]) or (i>=2 and c==a[i-2]):continue\n        a[i]=c\n        for j in range(i+1,n):\n            for x in range(k):\n                if (j>=1 and x==a[j-1]) or (j>=2 and x==a[j-2]):continue\n                a[j]=x;break\n        print(''.join(chr(97+x) for x in a));sys.exit(0)\nprint(-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]s=sc.next().replace("\\"","").toCharArray();int k=sc.nextInt(),n=s.length;int[]a=new int[n];for(int i=0;i<n;i++)a[i]=s[i]-'a';for(int i=n-1;i>=0;i--)for(int c=a[i]+1;c<k;c++){if((i>=1&&c==a[i-1])||(i>=2&&c==a[i-2]))continue;a[i]=c;for(int j=i+1;j<n;j++)for(int x=0;x<k;x++)if(!((j>=1&&x==a[j-1])||(j>=2&&x==a[j-2]))){a[j]=x;break;}for(int i2=0;i2<n;i2++)s[i2]=(char)('a'+a[i2]);System.out.println(new String(s));return;}System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string raw,s;int k;if(!(cin>>raw>>k))return 0;for(char c:raw)if(c!='"')s+=c;int n=s.size();vector<int>a(n);for(int i=0;i<n;i++)a[i]=s[i]-'a';for(int i=n-1;i>=0;i--)for(int c=a[i]+1;c<k;c++){if((i>=1&&c==a[i-1])||(i>=2&&c==a[i-2]))continue;a[i]=c;for(int j=i+1;j<n;j++)for(int x=0;x<k;x++)if(!((j>=1&&x==a[j-1])||(j>=2&&x==a[j-2]))){a[j]=x;break;}for(int t=0;t<n;t++)cout<<char('a'+a[t]);cout<<"\\n";return 0;}cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[100005],s[100005];int a[100005];\nint main(void){int k;if(scanf("%100000s%d",raw,&k)!=2)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')a[n++]=raw[i]-'a';for(int i=n-1;i>=0;i--)for(int c=a[i]+1;c<k;c++){if((i>=1&&c==a[i-1])||(i>=2&&c==a[i-2]))continue;a[i]=c;for(int j=i+1;j<n;j++)for(int x=0;x<k;x++)if(!((j>=1&&x==a[j-1])||(j>=2&&x==a[j-2]))){a[j]=x;break;}for(int t=0;t<n;t++)putchar('a'+a[t]);putchar(10);return 0;}puts("-1");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'lexicographically-smallest-beautiful-string', title: 'Lexicographically Smallest Beautiful String',
    description: 'A string is beautiful if it uses only the first k lowercase letters and has no palindromic substring of length >= 2. Given a beautiful string s, find the lexicographically smallest beautiful string of the same length strictly greater than s, or -1.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Next beautiful string, or -1.', constraints: '1 <= s.length <= 10^5\n4 <= k <= 26',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or (i>=2 and c==a[i-2])', ''),
      java: rs.java.replace('||(i>=2&&c==a[i-2])', ''),
      cpp: rs.cpp.replace('||(i>=2&&c==a[i-2])', ''),
      c: rs.c.replace('||(i>=2&&c==a[i-2])', ''),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['"abda" is the next beautiful string after "abcz".', 'No larger beautiful string exists for "dc" with k=4.'],
  }));
}

// 24. lexicographically-smallest-palindrome
{
  const solve = (s) => {
    const a = [...s];
    for (let l = 0, r = a.length - 1; l < r; l++, r--) {
      const c = a[l] < a[r] ? a[l] : a[r];
      a[l] = a[r] = c;
    }
    return a.join('');
  };
  const cases = ['egcfe', 'abcd', 'seven'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => String.fromCharCode(97 + rnd(8))).join(''));
  const rs = {
    python: `import sys\na=list(sys.stdin.read().strip().strip('"'))\nl,r=0,len(a)-1\nwhile l<r:c=min(a[l],a[r]);a[l]=a[r]=c;l+=1;r-=1\nprint(''.join(a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]a=sc.next().replace("\\"","").toCharArray();for(int l=0,r=a.length-1;l<r;l++,r--){char c=(char)Math.min(a[l],a[r]);a[l]=a[r]=c;}System.out.println(new String(a));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string raw,a;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')a+=c;for(int l=0,r=(int)a.size()-1;l<r;l++,r--){char c=min(a[l],a[r]);a[l]=a[r]=c;}cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[1005],a[1005];\nint main(void){if(scanf("%1000s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')a[n++]=raw[i];a[n]=0;for(int l=0,r=n-1;l<r;l++,r--){char c=a[l]<a[r]?a[l]:a[r];a[l]=a[r]=c;}puts(a);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'lexicographically-smallest-palindrome', title: 'Lexicographically Smallest Palindrome',
    description: 'With the minimum number of single-character replacements, turn string s into the lexicographically smallest possible palindrome.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'Lexicographically smallest palindrome.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(a[l],a[r])', 'max(a[l],a[r])'),
      java: rs.java.replace('Math.min(a[l],a[r])', 'Math.max(a[l],a[r])'),
      cpp: rs.cpp.replace('min(a[l],a[r])', 'max(a[l],a[r])'),
      c: rs.c.replace('a[l]<a[r]', 'a[l]>a[r]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"efcfe" changes 1 letter ("g" -> "f").', '"abba" changes 2 letters.'],
  }));
}

// 25. longest-subsequence-with-limited-sum
{
  const solve = (a, qs) => {
    const s = [...a].sort((x, y) => x - y);
    const pref = [0];
    for (const x of s) pref.push(pref[pref.length - 1] + x);
    return qs.map(q => {
      let l = 0, r = s.length;
      while (l < r) {
        const m = (l + r + 1) >> 1;
        if (pref[m] <= q) l = m; else r = m - 1;
      }
      return l;
    }).join(' ');
  };
  const cases = [[[4, 5, 2, 1], [3, 10, 21]], [[2, 3, 4, 5], [1]], [[10, 1, 2], [2, 3, 15]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15), m = 1 + rnd(8);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), Array.from({ length: m }, () => 1 + rnd(100))]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);m=d[1+n];qs=d[2+n:2+n+m]\np=[0]\nfor x in a:p.append(p[-1]+x)\nprint(' '.join(str(bisect.bisect_right(p,q)-1) for q in qs))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int[]p=new int[n+1];for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];int m=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++){int q=sc.nextInt(),l=0,r=n;while(l<r){int mid=(l+r+1)>>>1;if(p[mid]<=q)l=mid;else r=mid-1;}if(i>0)sb.append(' ');sb.append(l);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());vector<int>p(n+1,0);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];cin>>m;for(int i=0;i<m;i++){int q;cin>>q;int ans=upper_bound(p.begin(),p.end(),q)-p.begin()-1;if(i)cout<<' ';cout<<ans;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[1005],p[1005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];scanf("%d",&m);for(int i=0;i<m;i++){int q,l=0,r=n;scanf("%d",&q);while(l<r){int mid=(l+r+1)/2;if(p[mid]<=q)l=mid;else r=mid-1;}if(i)putchar(32);printf("%d",l);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14A.push(buildIntSpec({
    slug: 'longest-subsequence-with-limited-sum', title: 'Longest Subsequence With Limited Sum',
    description: 'Given integer array nums and queries, return for each query queries[i] the maximum size of a subsequence of nums whose sum is <= queries[i].',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: m. Line 4: queries.', outputFormat: 'm space-separated integers.', constraints: '1 <= n, m <= 1000\n1 <= nums[i], queries[i] <= 10^6',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('bisect_right', 'bisect_left'),
      java: rs.java.replace('p[mid]<=q', 'p[mid]<q'),
      cpp: rs.cpp.replace('upper_bound', 'lower_bound'),
      c: rs.c.replace('p[mid]<=q', 'p[mid]<q'),
    },
    pairs: cases, makeCase: ([a, qs]) => ({ input: `${a.length}\n${a.join(' ')}\n${qs.length}\n${qs.join(' ')}\n`, output: solve(a, qs) }),
    explanations: ['Sorted [1,2,4,5] has prefix sums [0,1,3,7,12], giving 2, 3, 4.', 'No element <= 1, so 0.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch14A };
