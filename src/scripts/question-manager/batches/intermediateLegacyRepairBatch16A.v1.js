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
  hints = ['Use greedy, prefix sums, binary search, or sliding window.', 'Watch 64-bit integer overflow and boundary cases.'],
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
    originReference: `batches/intermediateLegacyRepairBatch16A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch16A.v1.js#${slug}`,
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

let seed = 16012026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch16A = [];

// 1. minimum-operations-to-make-a-subsequence
{
  const solve = (tgt, arr) => {
    const pos = new Map(tgt.map((v, i) => [v, i]));
    const tails = [];
    for (const x of arr) {
      if (!pos.has(x)) continue;
      const v = pos.get(x);
      let l = 0, r = tails.length;
      while (l < r) { const m = (l + r) >> 1; if (tails[m] < v) l = m + 1; else r = m; }
      tails[l] = v;
    }
    return String(tgt.length - tails.length);
  };
  const cases = [[[5, 1, 3], [9, 4, 2, 3, 4]], [[6, 4, 8, 1, 3, 2], [4, 7, 6, 2, 3, 8, 6, 1]]];
  for (let i = 0; i < 18; i++) {
    const nt = 2 + rnd(8), na = 3 + rnd(12);
    const s = new Set();
    while (s.size < nt) s.add(1 + rnd(20));
    cases.push([[...s], Array.from({ length: na }, () => 1 + rnd(20))]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nnt=d[0];tgt=d[1:1+nt];na=d[1+nt];arr=d[2+nt:2+nt+na]\npos={v:i for i,v in enumerate(tgt)};t=[]\nfor x in arr:\n    if x in pos:\n        v=pos[x];i=bisect.bisect_left(t,v)\n        if i==len(t):t.append(v)\n        else:t[i]=v\nprint(nt-len(t))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int nt=sc.nextInt();Map<Integer,Integer>pos=new HashMap<>();for(int i=0;i<nt;i++)pos.put(sc.nextInt(),i);int na=sc.nextInt();int[]t=new int[na];int sz=0;for(int i=0;i<na;i++){Integer v=pos.get(sc.nextInt());if(v!=null){int l=0,r=sz;while(l<r){int m=(l+r)>>>1;if(t[m]<v)l=m+1;else r=m;}t[l]=v;if(l==sz)sz++;}}System.out.println(nt-sz);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int nt,na;if(!(cin>>nt))return 0;unordered_map<int,int>pos;for(int i=0;i<nt;i++){int x;cin>>x;pos[x]=i;}cin>>na;vector<int>t;for(int i=0;i<na;i++){int x;cin>>x;auto it=pos.find(x);if(it!=pos.end()){auto p=lower_bound(t.begin(),t.end(),it->second);if(p==t.end())t.push_back(it->second);else *p=it->second;}}cout<<nt-(int)t.size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int k,v;}KV;\nKV p[100005];int t[100005];\nint cmp(const void*a,const void*b){return ((KV*)a)->k-((KV*)b)->k;}\nint find(int n,int x){int l=0,r=n-1;while(l<=r){int m=(l+r)/2;if(p[m].k==x)return p[m].v;if(p[m].k<x)l=m+1;else r=m-1;}return -1;}\nint main(void){int nt,na,sz=0;if(scanf("%d",&nt)!=1)return 0;for(int i=0;i<nt;i++){scanf("%d",&p[i].k);p[i].v=i;}qsort(p,nt,sizeof(KV),cmp);scanf("%d",&na);for(int i=0;i<na;i++){int x;scanf("%d",&x);int v=find(nt,x);if(v!=-1){int l=0,r=sz;while(l<r){int m=(l+r)/2;if(t[m]<v)l=m+1;else r=m;}t[l]=v;if(l==sz)sz++;}}printf("%d\\n",nt-sz);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-operations-to-make-a-subsequence', title: 'Minimum Operations to Make a Subsequence',
    description: 'Insert integers into arr so that distinct-element array target becomes a subsequence of arr. Return minimum insertions.',
    inputFormat: 'Line 1: nt. Line 2: target. Line 3: na. Line 4: arr.', outputFormat: 'Single integer.', constraints: '1 <= target.length, arr.length <= 10^5\n1 <= val <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('nt-len(t)', 'len(t)'),
      java: rs.java.replace('nt-sz', 'sz'),
      cpp: rs.cpp.replace('nt-(int)t.size()', '(int)t.size()'),
      c: rs.c.replace('nt-sz', 'sz'),
    },
    pairs: cases, makeCase: ([t, a]) => ({ input: `${t.length}\n${t.join(' ')}\n${a.length}\n${a.join(' ')}\n`, output: solve(t, a) }),
    explanations: ['Insert 5 and 1 -> 2 operations.', '3 insertions needed.'],
  }));
}

// 2. minimum-operations-to-make-all-array-elements-equal
{
  const solve = (nums, qs) => {
    const a = [...nums].sort((x, y) => x - y), n = a.length;
    const p = [0];
    for (const x of a) p.push(p[p.length - 1] + x);
    return qs.map(q => {
      let l = 0, r = n;
      while (l < r) { const m = (l + r) >> 1; if (a[m] <= q) l = m + 1; else r = m; }
      return (l * q - p[l]) + ((p[n] - p[l]) - (n - l) * q);
    }).join(' ');
  };
  const cases = [[[3, 1, 6, 8], [1, 5]], [[2, 9, 6, 3], [10]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10), m = 1 + rnd(6);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), Array.from({ length: m }, () => 1 + rnd(30))]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);m=d[1+n];qs=d[2+n:2+n+m]\np=[0]*(n+1)\nfor i,x in enumerate(a):p[i+1]=p[i]+x\nprint(' '.join(str((i*q-p[i])+((p[n]-p[i])-(n-i)*q)) for q in qs for i in [bisect.bisect_right(a,q)]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n],p=new long[n+1];for(int i=0;i<n;i++)a[i]=sc.nextLong();Arrays.sort(a);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];int m=sc.nextInt();StringBuilder sb=new StringBuilder();for(int j=0;j<m;j++){long q=sc.nextLong();int l=0,r=n;while(l<r){int mid=(l+r)>>>1;if(a[mid]<=q)l=mid+1;else r=mid;}long ans=(l*q-p[l])+((p[n]-p[l])-(n-l)*q);if(j>0)sb.append(' ');sb.append(ans);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<long long>a(n),p(n+1,0);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];cin>>m;for(int j=0;j<m;j++){long long q;cin>>q;int i=upper_bound(a.begin(),a.end(),q)-a.begin();if(j)cout<<' ';cout<<(i*q-p[i])+((p[n]-p[i])-(n-i)*q);}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005],p[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);qsort(a,n,sizeof(long long),cmp);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];scanf("%d",&m);for(int j=0;j<m;j++){long long q;scanf("%lld",&q);int l=0,r=n;while(l<r){int mid=(l+r)/2;if(a[mid]<=q)l=mid+1;else r=mid;}if(j)putchar(32);printf("%lld",(l*q-p[l])+((p[n]-p[l])-(n-l)*q));}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-operations-to-make-all-array-elements-equal', title: 'Minimum Operations to Make All Array Elements Equal',
    description: 'For each query q, return the minimum +/-1 operations to make every element of nums equal to q.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: m. Line 4: queries.', outputFormat: 'm space-separated integers.', constraints: '1 <= n, m <= 10^5\n1 <= nums[i], queries[i] <= 10^9',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['binary-search'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(i*q-p[i])+((p[n]-p[i])-(n-i)*q)', 'abs(p[n]-n*q)'),
      java: rs.java.replace('(l*q-p[l])+((p[n]-p[l])-(n-l)*q)', 'Math.abs(p[n]-n*q)'),
      cpp: rs.cpp.replace('(i*q-p[i])+((p[n]-p[i])-(n-i)*q)', 'llabs(p[n]-n*q)'),
      c: rs.c.replace('(l*q-p[l])+((p[n]-p[l])-(n-l)*q)', 'llabs(p[n]-n*q)'),
    },
    pairs: cases, makeCase: ([a, qs]) => ({ input: `${a.length}\n${a.join(' ')}\n${qs.length}\n${qs.join(' ')}\n`, output: solve(a, qs) }),
    explanations: ['14 operations for q=1 and 10 for q=5.', '20 operations for q=10.'],
  }));
}

// 3. minimum-operations-to-make-array-equal-ii
{
  const solve = (a, b, k) => {
    if (k === 0) return a.every((v, i) => v === b[i]) ? '0' : '-1';
    let pos = 0, neg = 0;
    for (let i = 0; i < a.length; i++) {
      const d = a[i] - b[i];
      if (d % k !== 0) return '-1';
      if (d > 0) pos += d / k; else neg += -d / k;
    }
    return pos === neg ? String(pos) : '-1';
  };
  const cases = [[[4, 3, 1, 4], [1, 3, 7, 1], 3], [[3, 8, 5, 2], [2, 4, 1, 6], 1], [[1, 2], [1, 2], 0], [[1, 2], [1, 3], 0]];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(8), k = 1 + rnd(5);
    const a = Array.from({ length: n }, () => rnd(20)), b = [...a];
    for (let j = 0; j < 3; j++) { const x = rnd(n), y = rnd(n); b[x] += k; if (b[y] >= k) b[y] -= k; else b[x] -= k; }
    cases.push([a, b, k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];k=d[2+2*n]\nif k==0:print(0 if a==b else -1);sys.exit(0)\npos=neg=0\nfor x,y in zip(a,b):\n    df=x-y\n    if df%k:print(-1);sys.exit(0)\n    if df>0:pos+=df//k\n    else:neg+=(-df)//k\nprint(pos if pos==neg else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n],b=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextLong();long k=sc.nextLong();if(k==0){System.out.println(Arrays.equals(a,b)?0:-1);return;}long pos=0,neg=0;for(int i=0;i<n;i++){long d=a[i]-b[i];if(d%k!=0){System.out.println(-1);return;}if(d>0)pos+=d/k;else neg+=-d/k;}System.out.println(pos==neg?pos:-1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n),b(n);for(int i=0;i<n;i++)cin>>a[i];cin>>n;for(int i=0;i<n;i++)cin>>b[i];long long k;cin>>k;if(k==0){cout<<(a==b?0:-1)<<"\\n";return 0;}long long pos=0,neg=0;for(int i=0;i<n;i++){long long d=a[i]-b[i];if(d%k){cout<<-1<<"\\n";return 0;}if(d>0)pos+=d/k;else neg+=-d/k;}cout<<(pos==neg?pos:-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005],b[100005];\nint main(void){int n;long long k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%d",&n);for(int i=0;i<n;i++)scanf("%lld",b+i);scanf("%lld",&k);if(k==0){for(int i=0;i<n;i++)if(a[i]!=b[i]){puts("-1");return 0;}puts("0");return 0;}long long pos=0,neg=0;for(int i=0;i<n;i++){long long d=a[i]-b[i];if(d%k){puts("-1");return 0;}if(d>0)pos+=d/k;else neg+=-d/k;}printf("%lld\\n",pos==neg?pos:-1);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-operations-to-make-array-equal-ii', title: 'Minimum Operations to Make Array Equal II',
    description: 'In one operation, add k to nums1[i] and subtract k from nums1[j]. Return minimum operations to equal nums2, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2. Line 5: k.', outputFormat: 'Single integer.', constraints: '2 <= n <= 10^5\n0 <= val <= 10^9\n0 <= k <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('pos if pos==neg else -1', 'pos'),
      java: rs.java.replace('pos==neg?pos:-1', 'pos'),
      cpp: rs.cpp.replace('pos==neg?pos:-1', 'pos'),
      c: rs.c.replace('pos==neg?pos:-1', 'pos'),
    },
    pairs: cases, makeCase: ([a, b, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n${k}\n`, output: solve(a, b, k) }),
    explanations: ['2 operations with k=3.', 'Net sum differs -> -1.'],
  }));
}

// 4. minimum-operations-to-make-the-array-alternating
{
  const top2 = (mp) => {
    const arr = [...mp.entries()].sort((a, b) => b[1] - a[1]);
    return [arr[0] || [-1, 0], arr[1] || [-2, 0]];
  };
  const solve = (a) => {
    const ev = new Map(), od = new Map();
    for (let i = 0; i < a.length; i++) {
      const m = i % 2 === 0 ? ev : od;
      m.set(a[i], (m.get(a[i]) || 0) + 1);
    }
    const [e1, e2] = top2(ev), [o1, o2] = top2(od);
    const keep = e1[0] !== o1[0] ? e1[1] + o1[1] : Math.max(e1[1] + o2[1], e2[1] + o1[1]);
    return String(a.length - keep);
  };
  const cases = [[3, 1, 3, 2, 4, 3], [1, 2, 2, 2, 2], [5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(5)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a)\ne=Counter(a[::2]).most_common(2)+[(-1,0),(-2,0)]\no=Counter(a[1::2]).most_common(2)+[(-1,0),(-2,0)]\nkeep=e[0][1]+o[0][1] if e[0][0]!=o[0][0] else max(e[0][1]+o[1][1],e[1][1]+o[0][1])\nprint(n-keep)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int[][]top2(Map<Integer,Integer>mp){int v1=-1,c1=0,v2=-2,c2=0;for(var e:mp.entrySet()){int v=e.getKey(),c=e.getValue();if(c>c1){v2=v1;c2=c1;v1=v;c1=c;}else if(c>c2){v2=v;c2=c;}}return new int[][]{{v1,c1},{v2,c2}};}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>ev=new HashMap<>(),od=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();Map<Integer,Integer>m=(i%2==0)?ev:od;m.put(x,m.getOrDefault(x,0)+1);}int[][]e=top2(ev),o=top2(od);int keep=(e[0][0]!=o[0][0])?e[0][1]+o[0][1]:Math.max(e[0][1]+o[1][1],e[1][1]+o[0][1]);System.out.println(n-keep);}\n}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nvoid top2(unordered_map<int,int>&mp,int&v1,int&c1,int&v2,int&c2){v1=-1;c1=0;v2=-2;c2=0;for(auto&p:mp){if(p.second>c1){v2=v1;c2=c1;v1=p.first;c1=p.second;}else if(p.second>c2){v2=p.first;c2=p.second;}}}\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>ev,od;for(int i=0;i<n;i++){int x;cin>>x;(i%2?od:ev)[x]++;}int ev1,ec1,ev2,ec2,ov1,oc1,ov2,oc2;top2(ev,ev1,ec1,ev2,ec2);top2(od,ov1,oc1,ov2,oc2);int keep=(ev1!=ov1)?ec1+oc1:max(ec1+oc2,ec2+oc1);cout<<n-keep<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint ec[100005],oc[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(i%2)oc[x]++;else ec[x]++;}int ev1=-1,ec1=0,ev2=-2,ec2=0,ov1=-1,oc1=0,ov2=-2,oc2=0;for(int x=1;x<=100000;x++){if(ec[x]>ec1){ev2=ev1;ec2=ec1;ev1=x;ec1=ec[x];}else if(ec[x]>ec2){ev2=x;ec2=ec[x];}if(oc[x]>oc1){ov2=ov1;oc2=oc1;ov1=x;oc1=oc[x];}else if(oc[x]>oc2){ov2=x;oc2=oc[x];}}int k1=ec1+oc2,k2=ec2+oc1,keep=(ev1!=ov1)?ec1+oc1:(k1>k2?k1:k2);printf("%d\\n",n-keep);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-operations-to-make-the-array-alternating', title: 'Minimum Operations to Make the Array Alternating',
    description: 'Change the minimum elements so nums[i] == nums[i-2] for all i and nums[i] != nums[i-1].',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if e[0][0]!=o[0][0] else max(e[0][1]+o[1][1],e[1][1]+o[0][1])', ''),
      java: rs.java.replace('(e[0][0]!=o[0][0])?e[0][1]+o[0][1]:Math.max(e[0][1]+o[1][1],e[1][1]+o[0][1])', 'e[0][1]+o[0][1]'),
      cpp: rs.cpp.replace('(ev1!=ov1)?ec1+oc1:max(ec1+oc2,ec2+oc1)', 'ec1+oc1'),
      c: rs.c.replace('(ev1!=ov1)?ec1+oc1:(k1>k2?k1:k2)', 'ec1+oc1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Convert to [3,1,3,1,3,1] in 3 operations.', 'Convert to [1,2,1,2,1] in 2 operations.'],
  }));
}

// 5. minimum-operations-to-make-the-array-increasing
{
  const solve = (a) => {
    let ans = 0, prev = a[0];
    for (let i = 1; i < a.length; i++) {
      if (a[i] <= prev) { ans += prev + 1 - a[i]; prev++; } else prev = a[i];
    }
    return String(ans);
  };
  const cases = [[1, 1, 1], [1, 5, 2, 4, 1], [8]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];pv=a[0];ans=0\nfor x in a[1:]:\n    if x<=pv:ans+=pv+1-x;pv+=1\n    else:pv=x\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),pv=sc.nextInt(),ans=0;for(int i=1;i<n;i++){int x=sc.nextInt();if(x<=pv){ans+=pv+1-x;pv++;}else pv=x;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,pv,ans=0;if(!(cin>>n>>pv))return 0;for(int i=1;i<n;i++){int x;cin>>x;if(x<=pv){ans+=pv+1-x;pv++;}else pv=x;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,pv,ans=0;if(scanf("%d%d",&n,&pv)!=2)return 0;for(int i=1;i<n;i++){int x;scanf("%d",&x);if(x<=pv){ans+=pv+1-x;pv++;}else pv=x;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-operations-to-make-the-array-increasing', title: 'Minimum Operations to Make the Array Increasing',
    description: 'Increment elements by 1 to make nums strictly increasing in minimum operations.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 5000\n1 <= nums[i] <= 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x<=pv', 'x<pv').replace('pv+1-x', 'pv-x'),
      java: rs.java.replace('x<=pv', 'x<pv').replace('pv+1-x', 'pv-x'),
      cpp: rs.cpp.replace('x<=pv', 'x<pv').replace('pv+1-x', 'pv-x'),
      c: rs.c.replace('x<=pv', 'x<pv').replace('pv+1-x', 'pv-x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,1,1] -> [1,2,3] in 3 operations.', '14 operations for [1,5,2,4,1].'],
  }));
}

// 6. minimum-operations-to-reduce-x-to-zero
{
  const solve = (a, x) => {
    const tgt = a.reduce((s, v) => s + v, 0) - x;
    if (tgt < 0) return '-1';
    if (tgt === 0) return String(a.length);
    let l = 0, s = 0, best = -1;
    for (let r = 0; r < a.length; r++) {
      s += a[r];
      while (s > tgt) s -= a[l++];
      if (s === tgt) best = Math.max(best, r - l + 1);
    }
    return String(best === -1 ? -1 : a.length - best);
  };
  const cases = [[[1, 1, 4, 2, 3], 5], [[5, 6, 7, 8, 9], 4], [[3, 2, 20, 1, 1, 3], 10], [[1, 1], 2]];
  for (let i = 0; i < 16; i++) cases.push([Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(10)), 1 + rnd(25)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];x=d[1+n];tgt=sum(a)-x\nif tgt<0:print(-1);sys.exit(0)\nif tgt==0:print(n);sys.exit(0)\nl=s=0;best=-1\nfor r,v in enumerate(a):\n    s+=v\n    while s>tgt:s-=a[l];l+=1\n    if s==tgt:best=max(best,r-l+1)\nprint(-1 if best==-1 else n-best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];long tot=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}long tgt=tot-sc.nextLong();if(tgt<0){System.out.println(-1);return;}if(tgt==0){System.out.println(n);return;}int l=0,best=-1;long s=0;for(int r=0;r<n;r++){s+=a[r];while(s>tgt)s-=a[l++];if(s==tgt)best=Math.max(best,r-l+1);}System.out.println(best==-1?-1:n-best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);long long tot=0,x;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}cin>>x;long long tgt=tot-x;if(tgt<0){cout<<-1<<"\\n";return 0;}if(tgt==0){cout<<n<<"\\n";return 0;}int l=0,best=-1;long long s=0;for(int r=0;r<n;r++){s+=a[r];while(s>tgt)s-=a[l++];if(s==tgt)best=max(best,r-l+1);}cout<<(best==-1?-1:n-best)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;long long tot=0,x;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}scanf("%lld",&x);long long tgt=tot-x;if(tgt<0){puts("-1");return 0;}if(tgt==0){printf("%d\\n",n);return 0;}int l=0,best=-1;long long s=0;for(int r=0;r<n;r++){s+=a[r];while(s>tgt)s-=a[l++];if(s==tgt&&r-l+1>best)best=r-l+1;}printf("%d\\n",best==-1?-1:n-best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-operations-to-reduce-x-to-zero', title: 'Minimum Operations to Reduce X to Zero',
    description: 'Remove the minimum elements from the left or right ends of nums so their sum equals x, or return -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: x.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^4\n1 <= x <= 10^9',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-best', 'best'),
      java: rs.java.replace('n-best', 'best'),
      cpp: rs.cpp.replace('n-best', 'best'),
      c: rs.c.replace('n-best', 'best'),
    },
    pairs: cases, makeCase: ([a, x]) => ({ input: `${a.length}\n${a.join(' ')}\n${x}\n`, output: solve(a, x) }),
    explanations: ['Remove [2, 3] from the right -> 2.', 'Impossible -> -1.'],
  }));
}

// 7. minimum-penalty-for-a-shop
{
  const solve = (s) => {
    let cur = 0, mn = 0, ans = 0;
    for (let i = 0; i < s.length; i++) {
      cur += s[i] === 'Y' ? -1 : 1;
      if (cur < mn) { mn = cur; ans = i + 1; }
    }
    return String(ans);
  };
  const cases = ['YYNY', 'NNNNN', 'YYYY', 'YNYY'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => (rnd(2) ? 'Y' : 'N')).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();c=mn=ans=0\nfor i,ch in enumerate(s):\n    c+=-1 if ch=='Y' else 1\n    if c<mn:mn=c;ans=i+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int c=0,mn=0,ans=0;for(int i=0;i<s.length();i++){c+=(s.charAt(i)=='Y'?-1:1);if(c<mn){mn=c;ans=i+1;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int c=0,mn=0,ans=0;for(size_t i=0;i<s.size();i++){c+=(s[i]=='Y'?-1:1);if(c<mn){mn=c;ans=i+1;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int c=0,mn=0,ans=0;for(int i=0;s[i];i++){c+=(s[i]=='Y'?-1:1);if(c<mn){mn=c;ans=i+1;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-penalty-for-a-shop', title: 'Minimum Penalty for a Shop',
    description: 'Given Y/N customer log, find the earliest closing hour 0..n minimizing open-without-customers + closed-with-customers penalty.',
    inputFormat: 'String customers (Y/N).', outputFormat: 'Single integer.', constraints: '1 <= customers.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c<mn', 'c<=mn'),
      java: rs.java.replace('c<mn', 'c<=mn'),
      cpp: rs.cpp.replace('c<mn', 'c<=mn'),
      c: rs.c.replace('c<mn', 'c<=mn'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Closing at hour 2 gives minimum penalty 1.', 'Closing at hour 0 gives penalty 0.'],
  }));
}

// 8. minimum-recolors-to-get-k-consecutive-black-blocks
{
  const solve = (s, k) => {
    let w = 0, ans = 1e9;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === 'W') w++;
      if (i >= k && s[i - k] === 'W') w--;
      if (i >= k - 1 && w < ans) ans = w;
    }
    return String(ans);
  };
  const cases = [['WBBWWBBWBW', 7], ['WBWBBBW', 2], ['B', 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15);
    cases.push([Array.from({ length: n }, () => (rnd(2) ? 'W' : 'B')).join(''), 1 + rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split();s=d[0];k=int(d[1]);w=0;ans=k\nfor i,c in enumerate(s):\n    if c=='W':w+=1\n    if i>=k and s[i-k]=='W':w-=1\n    if i>=k-1:ans=min(ans,w)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int k=sc.nextInt(),w=0,ans=k;for(int i=0;i<s.length();i++){if(s.charAt(i)=='W')w++;if(i>=k&&s.charAt(i-k)=='W')w--;if(i>=k-1&&w<ans)ans=w;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;int k;if(!(cin>>s>>k))return 0;int w=0,ans=k;for(size_t i=0;i<s.size();i++){if(s[i]=='W')w++;if((int)i>=k&&s[i-k]=='W')w--;if((int)i>=k-1)ans=min(ans,w);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[105];int k;if(scanf("%100s%d",s,&k)!=2)return 0;int w=0,ans=k;for(int i=0;s[i];i++){if(s[i]=='W')w++;if(i>=k&&s[i-k]=='W')w--;if(i>=k-1&&w<ans)ans=w;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-recolors-to-get-k-consecutive-black-blocks', title: 'Minimum Recolors to Get K Consecutive Black Blocks',
    description: 'Return the minimum number of W->B recolors needed to obtain at least k consecutive B blocks.',
    inputFormat: 'Line 1: blocks. Line 2: k.', outputFormat: 'Single integer.', constraints: '1 <= k <= blocks.length <= 100',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("s[i-k]=='W'", 'False'),
      java: rs.java.replace("s.charAt(i-k)=='W'", 'false'),
      cpp: rs.cpp.replace("s[i-k]=='W'", '0'),
      c: rs.c.replace("s[i-k]=='W'", '0'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['3 recolors yield 7 consecutive Bs.', 'Already has "BB" -> 0.'],
  }));
}

// 9. minimum-relative-loss-after-buying-chocolates
{
  const solve = (prices, qs) => {
    const a = [...prices].sort((x, y) => x - y), n = a.length;
    const p = [0];
    for (const x of a) p.push(p[p.length - 1] + x);
    return qs.map(([k, m]) => {
      let lo = 0, hi = m;
      while (lo < hi) {
        const l = (lo + hi) >> 1;
        if (a[l] < 2 * k - a[n - (m - l)]) lo = l + 1; else hi = l;
      }
      const r = m - lo;
      return p[lo] + 2 * k * r - (p[n] - p[n - r]);
    }).join(' ');
  };
  const cases = [
    [[1, 9, 22, 10, 19], [[18, 4], [5, 2]]],
    [[1, 5, 4, 3, 7, 11, 9], [[5, 4], [5, 7], [7, 3], [4, 5]]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(8), qn = 1 + rnd(4);
    cases.push([
      Array.from({ length: n }, () => 1 + rnd(30)),
      Array.from({ length: qn }, () => [1 + rnd(30), 1 + rnd(n)]),
    ]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);q=d[1+n];idx=3+n;p=[0]*(n+1)\nfor i,x in enumerate(a):p[i+1]=p[i]+x\nout=[]\nfor i in range(q):\n    k,m=d[idx+2*i],d[idx+2*i+1];lo,hi=0,m\n    while lo<hi:\n        l=(lo+hi)//2\n        if a[l]<2*k-a[n-(m-l)]:lo=l+1\n        else:hi=l\n    r=m-lo;out.append(str(p[lo]+2*k*r-(p[n]-p[n-r])))\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n],p=new long[n+1];for(int i=0;i<n;i++)a[i]=sc.nextLong();Arrays.sort(a);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];int q=sc.nextInt();sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){long k=sc.nextLong();int m=sc.nextInt(),lo=0,hi=m;while(lo<hi){int l=(lo+hi)>>>1;if(a[l]<2*k-a[n-(m-l)])lo=l+1;else hi=l;}int r=m-lo;if(i>0)sb.append(' ');sb.append(p[lo]+2*k*r-(p[n]-p[n-r]));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,q,c;if(!(cin>>n))return 0;vector<long long>a(n),p(n+1,0);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];cin>>q>>c;for(int i=0;i<q;i++){long long k;int m;cin>>k>>m;int lo=0,hi=m;while(lo<hi){int l=(lo+hi)/2;if(a[l]<2*k-a[n-(m-l)])lo=l+1;else hi=l;}int r=m-lo;if(i)cout<<' ';cout<<p[lo]+2*k*r-(p[n]-p[n-r]);}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005],p[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n,q,c;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);qsort(a,n,sizeof(long long),cmp);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];scanf("%d%d",&q,&c);for(int i=0;i<q;i++){long long k;int m;scanf("%lld%d",&k,&m);int lo=0,hi=m;while(lo<hi){int l=(lo+hi)/2;if(a[l]<2*k-a[n-(m-l)])lo=l+1;else hi=l;}int r=m-lo;if(i)putchar(32);printf("%lld",p[lo]+2*k*r-(p[n]-p[n-r]));}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-relative-loss-after-buying-chocolates', title: 'Minimum Relative Loss After Buying Chocolates',
    description: 'For each query [k, m], choose m chocolates to minimize Bob\'s relative loss (Bob pays min(p, k), Alice pays max(0, p-k)).',
    inputFormat: 'Line 1: n. Line 2: prices. Line 3: q 2. Next q lines: k m.', outputFormat: 'q space-separated integers.', constraints: '1 <= n, q <= 10^5\n1 <= prices[i], k <= 10^9',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2*k*r', 'k*r'),
      java: rs.java.replace('2*k*r', 'k*r'),
      cpp: rs.cpp.replace('2*k*r', 'k*r'),
      c: rs.c.replace('2*k*r', 'k*r'),
    },
    pairs: cases, makeCase: ([pr, qs]) => ({ input: `${pr.length}\n${pr.join(' ')}\n${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`, output: solve(pr, qs) }),
    explanations: ['Loss 34 for (18, 4) and -21 for (5, 2).', 'Optimal prefix+suffix selection per query.'],
  }));
}

// 10. minimum-remove-to-make-valid-parentheses
{
  const solve = (s) => {
    const rm = new Set(), st = [];
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') st.push(i);
      else if (s[i] === ')') { if (st.length) st.pop(); else rm.add(i); }
    }
    for (const i of st) rm.add(i);
    let out = '';
    for (let i = 0; i < s.length; i++) if (!rm.has(i)) out += s[i];
    return out || 'EMPTY';
  };
  const cases = ['lee(t(c)o)de)', 'a)b(c)d', '))((', '(a(b(c)d)'];
  for (let i = 0; i < 16; i++) {
    const chs = 'ab()';
    cases.push(Array.from({ length: 4 + rnd(12) }, () => chs[rnd(4)]).join('') + 'a');
  }
  const rs = {
    python: `import sys\ns=list(sys.stdin.read().strip());st=[]\nfor i,c in enumerate(s):\n    if c=='(':st.append(i)\n    elif c==')':\n        if st:st.pop()\n        else:s[i]=''\nfor i in st:s[i]=''\nprint(''.join(s) or 'EMPTY')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]s=sc.next().toCharArray();int[]st=new int[s.length];int top=0;for(int i=0;i<s.length;i++){if(s[i]=='(')st[top++]=i;else if(s[i]==')'){if(top>0)top--;else s[i]=0;}}while(top>0)s[st[--top]]=0;StringBuilder sb=new StringBuilder();for(char c:s)if(c!=0)sb.append(c);System.out.println(sb.length()>0?sb.toString():"EMPTY");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;vector<int>st;for(size_t i=0;i<s.size();i++){if(s[i]=='(')st.push_back(i);else if(s[i]==')'){if(!st.empty())st.pop_back();else s[i]=0;}}for(int i:st)s[i]=0;string r;for(char c:s)if(c)r+=c;cout<<(r.empty()?"EMPTY":r)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];int st[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int top=0,any=0;for(int i=0;s[i];i++){if(s[i]=='(')st[top++]=i;else if(s[i]==')'){if(top>0)top--;else s[i]=1;}}while(top>0)s[st[--top]]=1;for(int i=0;s[i];i++)if(s[i]!=1){putchar(s[i]);any=1;}if(!any)printf("EMPTY");putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-remove-to-make-valid-parentheses', title: 'Minimum Remove to Make Valid Parentheses',
    description: 'Remove the minimum number of parentheses to make the string valid. Print EMPTY if nothing remains.',
    inputFormat: 'Single string s.', outputFormat: 'Valid string or EMPTY.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("for i in st:s[i]=''", ''),
      java: rs.java.replace('while(top>0)s[st[--top]]=0;', ''),
      cpp: rs.cpp.replace('for(int i:st)s[i]=0;', ''),
      c: rs.c.replace('while(top>0)s[st[--top]]=1;', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Remove trailing ")" -> "lee(t(c)o)de".', 'Remove ")" at index 1 -> "ab(c)d".'],
  }));
}

// 11. minimum-replacements-to-sort-the-array
{
  const solve = (a) => {
    let ans = 0, prev = a[a.length - 1];
    for (let i = a.length - 2; i >= 0; i--) {
      if (a[i] > prev) {
        const k = Math.ceil(a[i] / prev);
        ans += k - 1;
        prev = Math.floor(a[i] / k);
      } else prev = a[i];
    }
    return String(ans);
  };
  const cases = [[3, 9, 3], [1, 2, 3, 4, 5], [12, 9, 7, 6, 17, 19, 21]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];pv=a[-1];ans=0\nfor x in reversed(a[:-1]):\n    if x>pv:k=(x+pv-1)//pv;ans+=k-1;pv=x//k\n    else:pv=x\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();long pv=a[n-1],ans=0;for(int i=n-2;i>=0;i--){if(a[i]>pv){long k=(a[i]+pv-1)/pv;ans+=k-1;pv=a[i]/k;}else pv=a[i];}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];long long pv=a[n-1],ans=0;for(int i=n-2;i>=0;i--){if(a[i]>pv){long long k=(a[i]+pv-1)/pv;ans+=k-1;pv=a[i]/k;}else pv=a[i];}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);long long pv=a[n-1],ans=0;for(int i=n-2;i>=0;i--){if(a[i]>pv){long long k=(a[i]+pv-1)/pv;ans+=k-1;pv=a[i]/k;}else pv=a[i];}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-replacements-to-sort-the-array', title: 'Minimum Replacements to Sort the Array',
    description: 'Replace any element with two positive integers summing to it. Return minimum operations to make nums non-decreasing.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('pv=x//k', ''),
      java: rs.java.replace('pv=a[i]/k;', ''),
      cpp: rs.cpp.replace('pv=a[i]/k;', ''),
      c: rs.c.replace('pv=a[i]/k;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Split 9 -> 3, 6 -> 3, 3, 3 in 2 ops.', 'Already sorted -> 0 ops.'],
  }));
}

// 12. minimum-rounds-to-complete-all-tasks
{
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    let ans = 0;
    for (const c of mp.values()) { if (c === 1) return '-1'; ans += Math.ceil(c / 3); }
    return String(ans);
  };
  const cases = [[2, 2, 3, 3, 2, 4, 4, 4, 4, 4], [2, 3, 3], [5, 5, 5, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 1 + rnd(5)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\ncnt=Counter(d[1:1+d[0]])\nprint(-1 if 1 in cnt.values() else sum((c+2)//3 for c in cnt.values()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();mp.put(x,mp.getOrDefault(x,0)+1);}int ans=0;for(int c:mp.values()){if(c==1){System.out.println(-1);return;}ans+=(c+2)/3;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;mp[x]++;}int ans=0;for(auto&p:mp){if(p.second==1){cout<<-1<<"\\n";return 0;}ans+=(p.second+2)/3;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int ans=0,c=1;for(int i=1;i<=n;i++){if(i<n&&a[i]==a[i-1])c++;else{if(c==1){puts("-1");return 0;}ans+=(c+2)/3;c=1;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-rounds-to-complete-all-tasks', title: 'Minimum Rounds to Complete All Tasks',
    description: 'Complete 2 or 3 tasks of the same difficulty per round. Return minimum rounds, or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: tasks.', outputFormat: 'Single integer.', constraints: '1 <= tasks.length <= 10^5\n1 <= tasks[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(c+2)//3', 'c//3'),
      java: rs.java.replace('(c+2)/3', 'c/3'),
      cpp: rs.cpp.replace('(p.second+2)/3', 'p.second/3'),
      c: rs.c.replace('(c+2)/3', 'c/3'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['4 rounds complete all 10 tasks.', 'Task 2 appears once -> -1.'],
  }));
}

// 13. minimum-size-subarray-in-infinite-array
{
  const solve = (a, tgt) => {
    const n = a.length, tot = a.reduce((x, y) => x + y, 0);
    const full = Math.floor(tgt / tot) * n, rem = tgt % tot;
    if (rem === 0) return String(full);
    let l = 0, s = 0, best = 1e9;
    for (let r = 0; r < 2 * n; r++) {
      s += a[r % n];
      while (s > rem) s -= a[l++ % n];
      if (s === rem) best = Math.min(best, r - l + 1);
    }
    return String(best === 1e9 ? -1 : full + best);
  };
  const cases = [[[1, 2, 3], 5], [[1, 1, 1, 2, 3], 4], [[2, 4, 6, 8], 3]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(10)), 1 + rnd(40)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];t=d[1+n];tot=sum(a);full=(t//tot)*n;rem=t%tot\nif rem==0:print(full);sys.exit(0)\nl=s=0;best=10**9\nfor r in range(2*n):\n    s+=a[r%n]\n    while s>rem:s-=a[l%n];l+=1\n    if s==rem:best=min(best,r-l+1)\nprint(-1 if best==10**9 else full+best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];long tot=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}long t=sc.nextLong(),full=(t/tot)*n,rem=t%tot;if(rem==0){System.out.println(full);return;}int l=0,best=1000000000;long s=0;for(int r=0;r<2*n;r++){s+=a[r%n];while(s>rem)s-=a[l++%n];if(s==rem&&r-l+1<best)best=r-l+1;}System.out.println(best==1000000000?-1:full+best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);long long tot=0,t;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}cin>>t;long long full=(t/tot)*n,rem=t%tot;if(rem==0){cout<<full<<"\\n";return 0;}int l=0,best=1e9;long long s=0;for(int r=0;r<2*n;r++){s+=a[r%n];while(s>rem)s-=a[l++%n];if(s==rem)best=min(best,r-l+1);}cout<<(best==1000000000?-1:full+best)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;long long tot=0,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}scanf("%lld",&t);long long full=(t/tot)*n,rem=t%tot;if(rem==0){printf("%lld\\n",full);return 0;}int l=0,best=1000000000;long long s=0;for(int r=0;r<2*n;r++){s+=a[r%n];while(s>rem)s-=a[l++%n];if(s==rem&&r-l+1<best)best=r-l+1;}printf("%lld\\n",best==1000000000?-1LL:full+best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-size-subarray-in-infinite-array', title: 'Minimum Size Subarray in Infinite Array',
    description: 'Find the shortest subarray in the infinite repetition of nums whose sum equals target, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: target.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= target <= 10^9',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(2*n)', 'range(n)'),
      java: rs.java.replace('r<2*n', 'r<n'),
      cpp: rs.cpp.replace('r<2*n', 'r<n'),
      c: rs.c.replace('r<2*n', 'r<n'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['[2,3] has length 2.', '[1,1,1,1] across boundary has length 4? Wait [3,1] has length 2.'],
  }));
}

// 14. minimum-space-wasted-from-packaging
{
  const solve = (pkgs, bxs) => {
    const a = [...pkgs].sort((x, y) => x - y), n = a.length;
    const p = [0];
    for (const x of a) p.push(p[p.length - 1] + x);
    let best = 1e18;
    for (const sup of bxs) {
      const s = [...sup].sort((x, y) => x - y);
      if (s[s.length - 1] < a[n - 1]) continue;
      let prev = 0, tot = 0;
      for (const b of s) {
        let l = prev, r = n;
        while (l < r) { const m = (l + r) >> 1; if (a[m] <= b) l = m + 1; else r = m; }
        tot += (l - prev) * b - (p[l] - p[prev]);
        prev = l;
      }
      if (tot < best) best = tot;
    }
    return String(best === 1e18 ? -1 : best % 1000000007);
  };
  const cases = [
    [[2, 3, 5], [[4, 8], [2, 8]]],
    [[2, 3, 5], [[1, 4], [2, 3], [3, 4]]],
    [[3, 5, 8, 10, 11, 12], [[12], [11, 9], [10, 5, 14]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(8), m = 1 + rnd(4);
    const pkgs = Array.from({ length: n }, () => 1 + rnd(20));
    const sups = Array.from({ length: m }, () => [...new Set(Array.from({ length: 1 + rnd(4) }, () => 1 + rnd(25)))]);
    cases.push([pkgs, sups]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);m=d[1+n];idx=2+n;p=[0]*(n+1)\nfor i,x in enumerate(a):p[i+1]=p[i]+x\nbest=10**18\nfor _ in range(m):\n    k=d[idx];s=sorted(d[idx+1:idx+1+k]);idx+=1+k\n    if s[-1]<a[-1]:continue\n    pv=tot=0\n    for b in s:\n        pos=bisect.bisect_right(a,b,pv);tot+=(pos-pv)*b-(p[pos]-p[pv]);pv=pos\n    best=min(best,tot)\nprint(-1 if best==10**18 else best%(10**9+7))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n],p=new long[n+1];for(int i=0;i<n;i++)a[i]=sc.nextLong();Arrays.sort(a);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];int m=sc.nextInt();long best=Long.MAX_VALUE;for(int j=0;j<m;j++){int k=sc.nextInt();long[]s=new long[k];for(int i=0;i<k;i++)s[i]=sc.nextLong();Arrays.sort(s);if(s[k-1]<a[n-1])continue;int pv=0;long tot=0;for(long b:s){int l=pv,r=n;while(l<r){int mid=(l+r)>>>1;if(a[mid]<=b)l=mid+1;else r=mid;}tot+=(l-pv)*b-(p[l]-p[pv]);pv=l;}if(tot<best)best=tot;}System.out.println(best==Long.MAX_VALUE?-1:best%1000000007L);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<long long>a(n),p(n+1,0);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];cin>>m;long long best=4e18;for(int j=0;j<m;j++){int k;cin>>k;vector<long long>s(k);for(int i=0;i<k;i++)cin>>s[i];sort(s.begin(),s.end());if(s.back()<a.back())continue;int pv=0;long long tot=0;for(long long b:s){int pos=upper_bound(a.begin()+pv,a.end(),b)-a.begin();tot+=(pos-pv)*b-(p[pos]-p[pv]);pv=pos;}best=min(best,tot);}cout<<(best>3e18?-1:best%1000000007LL)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005],p[100005],s[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);qsort(a,n,sizeof(long long),cmp);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];scanf("%d",&m);long long best=4000000000000000000LL;for(int j=0;j<m;j++){int k;scanf("%d",&k);for(int i=0;i<k;i++)scanf("%lld",s+i);qsort(s,k,sizeof(long long),cmp);if(s[k-1]<a[n-1])continue;int pv=0;long long tot=0;for(int i=0;i<k;i++){int l=pv,r=n;while(l<r){int mid=(l+r)/2;if(a[mid]<=s[i])l=mid+1;else r=mid;}tot+=(l-pv)*s[i]-(p[l]-p[pv]);pv=l;}if(tot<best)best=tot;}printf("%lld\\n",best>3000000000000000000LL?-1LL:best%1000000007LL);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-space-wasted-from-packaging', title: 'Minimum Space Wasted From Packaging',
    description: 'Choose one supplier of boxes to fit all packages (one per box) minimizing total wasted space modulo 10^9+7, or -1.',
    inputFormat: 'Line 1: n. Line 2: packages. Line 3: m. Next m lines: k followed by k box sizes.', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 10^5\n1 <= size <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['binary-search'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s[-1]<a[-1]', 'False'),
      java: rs.java.replace('s[k-1]<a[n-1]', 'false'),
      cpp: rs.cpp.replace('s.back()<a.back()', '0'),
      c: rs.c.replace('s[k-1]<a[n-1]', '0'),
    },
    pairs: cases, makeCase: ([pkgs, sups]) => ({ input: `${pkgs.length}\n${pkgs.join(' ')}\n${sups.length}\n${sups.map(s => `${s.length} ${s.join(' ')}`).join('\n')}\n`, output: solve(pkgs, sups) }),
    explanations: ['Supplier 0 wastes 6 units.', 'No supplier can fit package 5 -> -1.'],
  }));
}

// 15. minimum-string-length-after-removing-substrings
{
  const solve = (s) => {
    const st = [];
    for (const c of s) {
      if (st.length && ((st[st.length - 1] === 'A' && c === 'B') || (st[st.length - 1] === 'C' && c === 'D'))) st.pop();
      else st.push(c);
    }
    return String(st.length);
  };
  const cases = ['ABFCACDB', 'ACBBD', 'ABCD', 'CDAB'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(18) }, () => 'ABCD'[rnd(4)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();st=[]\nfor c in s:\n    if st and ((st[-1]=='A' and c=='B') or (st[-1]=='C' and c=='D')):st.pop()\n    else:st.append(c)\nprint(len(st))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();char[]st=new char[s.length()];int top=0;for(int i=0;i<s.length();i++){char c=s.charAt(i);if(top>0&&((st[top-1]=='A'&&c=='B')||(st[top-1]=='C'&&c=='D')))top--;else st[top++]=c;}System.out.println(top);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,st;if(!(cin>>s))return 0;for(char c:s){if(!st.empty()&&((st.back()=='A'&&c=='B')||(st.back()=='C'&&c=='D')))st.pop_back();else st.push_back(c);}cout<<st.size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[105],st[105];if(scanf("%100s",s)!=1)return 0;int top=0;for(int i=0;s[i];i++){char c=s[i];if(top>0&&((st[top-1]=='A'&&c=='B')||(st[top-1]=='C'&&c=='D')))top--;else st[top++]=c;}printf("%d\\n",top);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-string-length-after-removing-substrings', title: 'Minimum String Length After Removing Substrings',
    description: 'Repeatedly remove "AB" or "CD" substrings and return the minimum remaining length.',
    inputFormat: 'Uppercase string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("c=='D'", "c=='X'"),
      java: rs.java.replace("c=='D'", "c=='X'"),
      cpp: rs.cpp.replace("c=='D'", "c=='X'"),
      c: rs.c.replace("c=='D'", "c=='X'"),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Remaining string "FC" has length 2.', 'Nothing can be removed -> 5.'],
  }));
}

// 16. minimum-subsequence-in-non-increasing-order
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => y - x);
    const tot = s.reduce((u, v) => u + v, 0);
    let cur = 0;
    const out = [];
    for (const x of s) { cur += x; out.push(x); if (cur > tot - cur) break; }
    return out.join(' ');
  };
  const cases = [[4, 3, 10, 9, 8], [4, 4, 7, 6, 7], [6]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]],reverse=True);tot=sum(a);cur=0;out=[]\nfor x in a:\n    cur+=x;out.append(str(x))\n    if cur>tot-cur:break\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int tot=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}Arrays.sort(a);int cur=0;StringBuilder sb=new StringBuilder();for(int i=n-1;i>=0;i--){cur+=a[i];if(sb.length()>0)sb.append(' ');sb.append(a[i]);if(cur>tot-cur)break;}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);int tot=0;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}sort(a.rbegin(),a.rend());int cur=0;for(int i=0;i<n;i++){cur+=a[i];if(i)cout<<' ';cout<<a[i];if(cur>tot-cur)break;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[505];\nint cmp(const void*x,const void*y){return *(int*)y-*(int*)x;}\nint main(void){int n,tot=0,cur=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}qsort(a,n,sizeof(int),cmp);for(int i=0;i<n;i++){cur+=a[i];if(i)putchar(32);printf("%d",a[i]);if(cur>tot-cur)break;}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-subsequence-in-non-increasing-order', title: 'Minimum Subsequence in Non-Increasing Order',
    description: 'Pick the shortest subsequence (tie-break by largest sum) whose sum strictly exceeds the remaining elements, printed in non-increasing order.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Space-separated integers.', constraints: '1 <= nums.length <= 500\n1 <= nums[i] <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur>tot-cur', 'cur>=tot-cur'),
      java: rs.java.replace('cur>tot-cur', 'cur>=tot-cur'),
      cpp: rs.cpp.replace('cur>tot-cur', 'cur>=tot-cur'),
      c: rs.c.replace('cur>tot-cur', 'cur>=tot-cur'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[10, 9] sums to 19 > 15.', '[7, 7, 6] sums to 20 > 8.'],
  }));
}

// 17. minimum-suffix-flips
{
  const solve = (s) => {
    let cur = '0', ans = 0;
    for (const c of s) if (c !== cur) { ans++; cur = c; }
    return String(ans);
  };
  const cases = ['10111', '101', '00000', '11111'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(2)).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();c='0';a=0\nfor ch in s:\n    if ch!=c:a+=1;c=ch\nprint(a)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();char c='0';int a=0;for(int i=0;i<s.length();i++)if(s.charAt(i)!=c){a++;c=s.charAt(i);}System.out.println(a);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;char c='0';int a=0;for(char ch:s)if(ch!=c){a++;c=ch;}cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;char c='0';int a=0;for(int i=0;s[i];i++)if(s[i]!=c){a++;c=s[i];}printf("%d\\n",a);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-suffix-flips', title: 'Minimum Suffix Flips',
    description: 'Flip suffixes of an initially all-zero string to form target in minimum flips.',
    inputFormat: 'Binary string target.', outputFormat: 'Single integer.', constraints: '1 <= target.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("c='0'", "c='1'"),
      java: rs.java.replace("c='0'", "c='1'"),
      cpp: rs.cpp.replace("c='0'", "c='1'"),
      c: rs.c.replace("c='0'", "c='1'"),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['3 flips for "10111".', 'Already all zeros -> 0.'],
  }));
}

// 18. minimum-sum-of-four-digit-number-after-splitting-digits
{
  const solve = (n) => {
    const d = String(n).split('').map(Number).sort((a, b) => a - b);
    return String((d[0] + d[1]) * 10 + d[2] + d[3]);
  };
  const cases = [2932, 4009, 1000, 9999];
  for (let i = 0; i < 16; i++) cases.push(1000 + rnd(9000));
  const rs = {
    python: `import sys\nd=sorted(map(int,sys.stdin.read().strip()))\nprint((d[0]+d[1])*10+d[2]+d[3])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]s=sc.next().toCharArray();Arrays.sort(s);System.out.println(((s[0]-'0')+(s[1]-'0'))*10+(s[2]-'0')+(s[3]-'0'));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;sort(s.begin(),s.end());cout<<((s[0]-'0')+(s[1]-'0'))*10+(s[2]-'0')+(s[3]-'0')<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[8];if(scanf("%7s",s)!=1)return 0;for(int i=0;i<4;i++)for(int j=i+1;j<4;j++)if(s[i]>s[j]){char t=s[i];s[i]=s[j];s[j]=t;}printf("%d\\n",((s[0]-'0')+(s[1]-'0'))*10+(s[2]-'0')+(s[3]-'0'));return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-sum-of-four-digit-number-after-splitting-digits', title: 'Minimum Sum of Four Digit Number After Splitting Digits',
    description: 'Split the 4 digits of num into two integers new1, new2 to minimize new1 + new2.',
    inputFormat: 'Single 4-digit integer num.', outputFormat: 'Single integer.', constraints: '1000 <= num <= 9999',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(d[0]+d[1])*10+d[2]+d[3]', 'd[0]*10+d[1]+d[2]*10+d[3]'),
      java: rs.java.replace("((s[0]-'0')+(s[1]-'0'))*10+(s[2]-'0')+(s[3]-'0')", "(s[0]-'0')*10+(s[1]-'0')+(s[2]-'0')*10+(s[3]-'0')"),
      cpp: rs.cpp.replace("((s[0]-'0')+(s[1]-'0'))*10+(s[2]-'0')+(s[3]-'0')", "(s[0]-'0')*10+(s[1]-'0')+(s[2]-'0')*10+(s[3]-'0')"),
      c: rs.c.replace("((s[0]-'0')+(s[1]-'0'))*10+(s[2]-'0')+(s[3]-'0')", "(s[0]-'0')*10+(s[1]-'0')+(s[2]-'0')*10+(s[3]-'0')"),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['23 + 29 = 52.', '00 + 49 -> 4 + 9 = 13.'],
  }));
}

// 19. minimum-sum-of-squared-difference
{
  const solve = (a, b, k1, k2) => {
    const mx = 1000;
    const cnt = new Map();
    let top = 0;
    for (let i = 0; i < a.length; i++) {
      const d = Math.abs(a[i] - b[i]);
      if (d > 0) { cnt.set(d, (cnt.get(d) || 0) + 1); if (d > top) top = d; }
    }
    let k = k1 + k2;
    for (let d = top; d >= 1 && k > 0; d--) {
      const c = cnt.get(d) || 0;
      if (c === 0) continue;
      if (c <= k) {
        cnt.set(d - 1, (cnt.get(d - 1) || 0) + c);
        cnt.delete(d);
        k -= c;
      } else {
        cnt.set(d, c - k);
        cnt.set(d - 1, (cnt.get(d - 1) || 0) + k);
        k = 0;
      }
    }
    let ans = 0n;
    for (const [d, c] of cnt.entries()) ans += BigInt(d) * BigInt(d) * BigInt(c);
    return String(ans);
  };
  const cases = [[[1, 2, 3, 4], [2, 10, 20, 19], 0, 0], [[1, 4, 10, 12], [5, 8, 6, 9], 1, 1], [[10, 20], [10, 20], 5, 5]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => rnd(30)), Array.from({ length: n }, () => rnd(30)), rnd(15), rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];k=d[2+2*n]+d[3+2*n]\nbk=[0]*100001;mx=0\nfor x,y in zip(a,b):v=abs(x-y);bk[v]+=1;mx=max(mx,v)\nfor v in range(mx,0,-1):\n    if k==0:break\n    t=min(k,bk[v]);bk[v]-=t;bk[v-1]+=t;k-=t\nprint(sum(v*v*bk[v] for v in range(1,mx+1)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],bk=new int[100001];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();int mx=0;for(int i=0;i<n;i++){int v=Math.abs(a[i]-sc.nextInt());bk[v]++;if(v>mx)mx=v;}long k=sc.nextLong()+sc.nextLong();for(int v=mx;v>0&&k>0;v--){long t=Math.min(k,bk[v]);bk[v]-=(int)t;bk[v-1]+=(int)t;k-=t;}long ans=0;for(int v=1;v<=mx;v++)ans+=1L*v*v*bk[v];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint bk[100001];\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>n;int mx=0;for(int i=0;i<n;i++){int b;cin>>b;int v=abs(a[i]-b);bk[v]++;mx=max(mx,v);}long long k1,k2;cin>>k1>>k2;long long k=k1+k2;for(int v=mx;v>0&&k>0;v--){long long t=min<long long>(k,bk[v]);bk[v]-=t;bk[v-1]+=t;k-=t;}long long ans=0;for(int v=1;v<=mx;v++)ans+=1LL*v*v*bk[v];cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],bk[100005];\nint main(void){int n,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&n);for(int i=0;i<n;i++){int b;scanf("%d",&b);int v=abs(a[i]-b);bk[v]++;if(v>mx)mx=v;}long long k1,k2;scanf("%lld%lld",&k1,&k2);long long k=k1+k2;for(int v=mx;v>0&&k>0;v--){long long t=k<bk[v]?k:bk[v];bk[v]-=(int)t;bk[v-1]+=(int)t;k-=t;}long long ans=0;for(int v=1;v<=mx;v++)ans+=1LL*v*v*bk[v];printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-sum-of-squared-difference', title: 'Minimum Sum of Squared Difference',
    description: 'Modify nums1 up to k1 times and nums2 up to k2 times (+/-1) to minimize sum((nums1[i]-nums2[i])^2).',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2. Lines 5-6: k1, k2.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n0 <= nums[i] <= 10^5\n0 <= k1, k2 <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('d[2+2*n]+d[3+2*n]', 'd[2+2*n]'),
      java: rs.java.replace('sc.nextLong()+sc.nextLong()', 'sc.nextLong()'),
      cpp: rs.cpp.replace('long long k=k1+k2;', 'long long k=k1;'),
      c: rs.c.replace('long long k=k1+k2;', 'long long k=k1;'),
    },
    pairs: cases, makeCase: ([a, b, k1, k2]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n${k1}\n${k2}\n`, output: solve(a, b, k1, k2) }),
    explanations: ['No modifications allowed -> 579.', '2 reductions -> 43.'],
  }));
}

// 20. minimum-swaps-to-arrange-a-binary-grid
{
  const solve = (g) => {
    const n = g.length;
    const tz = g.map(r => { let c = 0; for (let j = n - 1; j >= 0 && r[j] === 0; j--) c++; return c; });
    let ans = 0;
    for (let i = 0; i < n; i++) {
      const need = n - 1 - i;
      let j = i;
      while (j < n && tz[j] < need) j++;
      if (j === n) return '-1';
      while (j > i) { [tz[j], tz[j - 1]] = [tz[j - 1], tz[j]]; j--; ans++; }
    }
    return String(ans);
  };
  const cases = [
    [[0, 0, 1], [1, 1, 0], [1, 0, 0]],
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 1, 1, 0]],
    [[1, 0, 0], [1, 1, 0], [1, 1, 1]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(5);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];tz=[]\nfor i in range(n):\n    r=d[2+i*n:2+(i+1)*n];c=0\n    for v in reversed(r):\n        if v==0:c+=1\n        else:break\n    tz.append(c)\nans=0\nfor i in range(n):\n    nd=n-1-i;j=i\n    while j<n and tz[j]<nd:j+=1\n    if j==n:print(-1);sys.exit(0)\n    while j>i:tz[j],tz[j-1]=tz[j-1],tz[j];j-=1;ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[]tz=new int[n];for(int i=0;i<n;i++){int c=0;for(int j=0;j<n;j++)if(sc.nextInt()==0)c++;else c=0;tz[i]=c;}int ans=0;for(int i=0;i<n;i++){int nd=n-1-i,j=i;while(j<n&&tz[j]<nd)j++;if(j==n){System.out.println(-1);return;}while(j>i){int t=tz[j];tz[j]=tz[j-1];tz[j-1]=t;j--;ans++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,col;if(!(cin>>n>>col))return 0;vector<int>tz(n);for(int i=0;i<n;i++){int c=0;for(int j=0;j<n;j++){int v;cin>>v;if(v==0)c++;else c=0;}tz[i]=c;}int ans=0;for(int i=0;i<n;i++){int nd=n-1-i,j=i;while(j<n&&tz[j]<nd)j++;if(j==n){cout<<-1<<"\\n";return 0;}while(j>i){swap(tz[j],tz[j-1]);j--;ans++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint tz[205];\nint main(void){int n,col;if(scanf("%d%d",&n,&col)!=2)return 0;for(int i=0;i<n;i++){int c=0;for(int j=0;j<n;j++){int v;scanf("%d",&v);if(v==0)c++;else c=0;}tz[i]=c;}int ans=0;for(int i=0;i<n;i++){int nd=n-1-i,j=i;while(j<n&&tz[j]<nd)j++;if(j==n){puts("-1");return 0;}while(j>i){int t=tz[j];tz[j]=tz[j-1];tz[j-1]=t;j--;ans++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-swaps-to-arrange-a-binary-grid', title: 'Minimum Swaps to Arrange a Binary Grid',
    description: 'Swap adjacent rows of an n x n binary grid so all cells above the main diagonal are zeros. Return minimum swaps, or -1.',
    inputFormat: 'Line 1: n n. Next n lines: n bits.', outputFormat: 'Single integer.', constraints: '1 <= n <= 200',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-1-i', 'n-i'),
      java: rs.java.replace('n-1-i', 'n-i'),
      cpp: rs.cpp.replace('n-1-i', 'n-i'),
      c: rs.c.replace('n-1-i', 'n-i'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['3 adjacent row swaps make the grid upper-triangular.', 'Impossible -> -1.'],
  }));
}

// 21. minimum-swaps-to-group-all-1s-together
{
  const solve = (a) => {
    const k = a.reduce((s, v) => s + v, 0);
    if (k <= 1) return '0';
    let cur = 0, mx = 0;
    for (let i = 0; i < a.length; i++) {
      cur += a[i];
      if (i >= k) cur -= a[i - k];
      if (i >= k - 1 && cur > mx) mx = cur;
    }
    return String(k - mx);
  };
  const cases = [[1, 0, 1, 0, 1], [0, 0, 0, 1, 0], [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(2)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];k=sum(a)\nif k<=1:print(0);sys.exit(0)\nc=mx=0\nfor i,x in enumerate(a):\n    c+=x\n    if i>=k:c-=a[i-k]\n    if i>=k-1:mx=max(mx,c)\nprint(k-mx)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();k+=a[i];}if(k<=1){System.out.println(0);return;}int c=0,mx=0;for(int i=0;i<n;i++){c+=a[i];if(i>=k)c-=a[i-k];if(i>=k-1&&c>mx)mx=c;}System.out.println(k-mx);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,k=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];k+=a[i];}if(k<=1){cout<<0<<"\\n";return 0;}int c=0,mx=0;for(int i=0;i<n;i++){c+=a[i];if(i>=k)c-=a[i-k];if(i>=k-1)mx=max(mx,c);}cout<<k-mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,k=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);k+=a[i];}if(k<=1){puts("0");return 0;}int c=0,mx=0;for(int i=0;i<n;i++){c+=a[i];if(i>=k)c-=a[i-k];if(i>=k-1&&c>mx)mx=c;}printf("%d\\n",k-mx);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-swaps-to-group-all-1s-together', title: 'Minimum Swaps to Group All 1s Together',
    description: 'Return the minimum swaps to group all 1s in binary array data into a contiguous subarray.',
    inputFormat: 'Line 1: n. Line 2: data.', outputFormat: 'Single integer.', constraints: '1 <= data.length <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k-mx', 'mx'),
      java: rs.java.replace('k-mx', 'mx'),
      cpp: rs.cpp.replace('k-mx', 'mx'),
      c: rs.c.replace('k-mx', 'mx'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['1 swap groups all three 1s.', 'Only one 1 -> 0 swaps.'],
  }));
}

// 22. minimum-swaps-to-group-all-1s-together-ii
{
  const solve = (a) => {
    const n = a.length, k = a.reduce((s, v) => s + v, 0);
    if (k <= 1) return '0';
    let cur = 0, mx = 0;
    for (let i = 0; i < 2 * n; i++) {
      cur += a[i % n];
      if (i >= k) cur -= a[(i - k) % n];
      if (i >= k - 1 && cur > mx) mx = cur;
    }
    return String(k - mx);
  };
  const cases = [[0, 1, 0, 1, 1, 0, 0], [0, 1, 1, 1, 0, 0, 1, 1, 0], [1, 1, 0, 0, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(2)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=sum(a)\nif k<=1:print(0);sys.exit(0)\nc=mx=0\nfor i in range(2*n):\n    c+=a[i%n]\n    if i>=k:c-=a[(i-k)%n]\n    if i>=k-1:mx=max(mx,c)\nprint(k-mx)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();k+=a[i];}if(k<=1){System.out.println(0);return;}int c=0,mx=0;for(int i=0;i<2*n;i++){c+=a[i%n];if(i>=k)c-=a[(i-k)%n];if(i>=k-1&&c>mx)mx=c;}System.out.println(k-mx);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,k=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];k+=a[i];}if(k<=1){cout<<0<<"\\n";return 0;}int c=0,mx=0;for(int i=0;i<2*n;i++){c+=a[i%n];if(i>=k)c-=a[(i-k)%n];if(i>=k-1)mx=max(mx,c);}cout<<k-mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,k=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);k+=a[i];}if(k<=1){puts("0");return 0;}int c=0,mx=0;for(int i=0;i<2*n;i++){c+=a[i%n];if(i>=k)c-=a[(i-k)%n];if(i>=k-1&&c>mx)mx=c;}printf("%d\\n",k-mx);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-swaps-to-group-all-1s-together-ii', title: 'Minimum Swaps to Group All 1s Together II',
    description: 'Return the minimum swaps to group all 1s together in circular binary array nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(2*n)', 'range(n)'),
      java: rs.java.replace('i<2*n', 'i<n'),
      cpp: rs.cpp.replace('i<2*n', 'i<n'),
      c: rs.c.replace('i<2*n', 'i<n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['1 swap groups all 1s.', '2 swaps group all five 1s.'],
  }));
}

// 23. minimum-swaps-to-make-strings-equal
{
  const solve = (s1, s2) => {
    let xy = 0, yx = 0;
    for (let i = 0; i < s1.length; i++) if (s1[i] !== s2[i]) { if (s1[i] === 'x') xy++; else yx++; }
    if ((xy + yx) % 2 === 1) return '-1';
    return String(Math.floor(xy / 2) + Math.floor(yx / 2) + 2 * (xy % 2));
  };
  const cases = [['xx', 'yy'], ['xy', 'yx'], ['xx', 'xy'], ['xxyyxyxyxx', 'xyyxyxxxyx']];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => (rnd(2) ? 'x' : 'y')).join(''), Array.from({ length: n }, () => (rnd(2) ? 'x' : 'y')).join('')]);
  }
  const rs = {
    python: `import sys\na,b=sys.stdin.read().split()\nxy=sum(1 for x,y in zip(a,b) if x=='x' and y=='y')\nyx=sum(1 for x,y in zip(a,b) if x=='y' and y=='x')\nprint(-1 if (xy+yx)%2 else xy//2+yx//2+2*(xy%2))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next(),b=sc.next();int xy=0,yx=0;for(int i=0;i<a.length();i++)if(a.charAt(i)!=b.charAt(i)){if(a.charAt(i)=='x')xy++;else yx++;}System.out.println((xy+yx)%2==1?-1:xy/2+yx/2+2*(xy%2));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string a,b;if(!(cin>>a>>b))return 0;int xy=0,yx=0;for(size_t i=0;i<a.size();i++)if(a[i]!=b[i]){if(a[i]=='x')xy++;else yx++;}cout<<((xy+yx)%2?-1:xy/2+yx/2+2*(xy%2))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar a[1005],b[1005];\nint main(void){if(scanf("%1000s%1000s",a,b)!=2)return 0;int xy=0,yx=0;for(int i=0;a[i];i++)if(a[i]!=b[i]){if(a[i]=='x')xy++;else yx++;}printf("%d\\n",(xy+yx)%2?-1:xy/2+yx/2+2*(xy%2));return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-swaps-to-make-strings-equal', title: 'Minimum Swaps to Make Strings Equal',
    description: 'Swap s1[i] and s2[j] to make x/y strings equal in minimum swaps, or -1.',
    inputFormat: 'Line 1: s1. Line 2: s2.', outputFormat: 'Single integer.', constraints: '1 <= s1.length == s2.length <= 1000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+2*(xy%2)', '+(xy%2)'),
      java: rs.java.replace('+2*(xy%2)', '+(xy%2)'),
      cpp: rs.cpp.replace('+2*(xy%2)', '+(xy%2)'),
      c: rs.c.replace('+2*(xy%2)', '+(xy%2)'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['1 swap makes both "yx".', '2 swaps make both equal.'],
  }));
}

// 24. minimum-time-to-build-blocks
{
  const solve = (blocks, split) => {
    const pq = [...blocks];
    while (pq.length > 1) {
      pq.sort((a, b) => a - b);
      pq.shift();
      const b = pq.shift();
      pq.push(b + split);
    }
    return String(pq[0]);
  };
  const cases = [[[1], 1], [[1, 2], 5], [[1, 2, 3], 1]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(20)), 1 + rnd(15)]);
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nh=d[1:1+d[0]];sp=d[1+d[0]];heapq.heapify(h)\nwhile len(h)>1:heapq.heappop(h);b=heapq.heappop(h);heapq.heappush(h,b+sp)\nprint(h[0])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();PriorityQueue<Integer>pq=new PriorityQueue<>();for(int i=0;i<n;i++)pq.add(sc.nextInt());int sp=sc.nextInt();while(pq.size()>1){pq.poll();pq.add(pq.poll()+sp);}System.out.println(pq.peek());}}\n`,
    cpp: `#include <iostream>\n#include <queue>\nusing namespace std;\nint main(){int n,sp;if(!(cin>>n))return 0;priority_queue<int,vector<int>,greater<int>>pq;for(int i=0;i<n;i++){int x;cin>>x;pq.push(x);}cin>>sp;while(pq.size()>1){pq.pop();int b=pq.top();pq.pop();pq.push(b+sp);}cout<<pq.top()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint hp[1005],hsz;\nvoid push(int v){int i=hsz++;hp[i]=v;while(i>0){int p=(i-1)/2;if(hp[p]<=hp[i])break;int t=hp[p];hp[p]=hp[i];hp[i]=t;i=p;}}\nint pop(void){int r=hp[0];hp[0]=hp[--hsz];int i=0;while(1){int l=2*i+1,ri=2*i+2,m=i;if(l<hsz&&hp[l]<hp[m])m=l;if(ri<hsz&&hp[ri]<hp[m])m=ri;if(m==i)break;int t=hp[m];hp[m]=hp[i];hp[i]=t;i=m;}return r;}\nint main(void){int n,sp;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);push(x);}scanf("%d",&sp);while(hsz>1){pop();push(pop()+sp);}printf("%d\\n",hp[0]);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-time-to-build-blocks', title: 'Minimum Time to Build Blocks',
    description: 'Starting with 1 worker (who can split into 2 in split time), return minimum time to build all blocks.',
    inputFormat: 'Line 1: n. Line 2: blocks. Line 3: split.', outputFormat: 'Single integer.', constraints: '1 <= blocks.length <= 1000\n1 <= blocks[i] <= 10^5\n1 <= split <= 100',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('b+sp', 'b+sp-1'),
      java: rs.java.replace('pq.poll()+sp', 'pq.poll()+sp-1'),
      cpp: rs.cpp.replace('b+sp', 'b+sp-1'),
      c: rs.c.replace('pop()+sp', 'pop()+sp-1'),
    },
    pairs: cases, makeCase: ([b, sp]) => ({ input: `${b.length}\n${b.join(' ')}\n${sp}\n`, output: solve(b, sp) }),
    explanations: ['1 worker builds block 1 in time 1.', 'Split in 5, then build 1 and 2 in parallel -> 7.'],
  }));
}

// 25. minimum-time-to-complete-all-tasks
{
  const solve = (ts) => {
    const a = [...ts].sort((x, y) => x[1] - y[1]);
    const on = Array(2005).fill(false);
    let ans = 0;
    for (const [s, e, d] of a) {
      let rem = d;
      for (let t = s; t <= e; t++) if (on[t]) rem--;
      for (let t = e; t >= s && rem > 0; t--) if (!on[t]) { on[t] = true; rem--; ans++; }
    }
    return String(ans);
  };
  const cases = [[[2, 3, 1], [4, 5, 1], [1, 5, 2]], [[1, 3, 2], [2, 5, 3], [5, 6, 2]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(8);
    cases.push(Array.from({ length: n }, () => { const s = 1 + rnd(15), e = s + rnd(10), d = 1 + rnd(e - s + 1); return [s, e, d]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];ts=sorted(((d[2+3*i],d[3+3*i],d[4+3*i]) for i in range(n)),key=lambda x:x[1])\non=[0]*2005;ans=0\nfor s,e,dur in ts:\n    rem=dur-sum(on[s:e+1]);t=e\n    while rem>0:\n        if not on[t]:on[t]=1;rem-=1;ans+=1\n        t-=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]ts=new int[n][3];for(int i=0;i<n;i++){ts[i][0]=sc.nextInt();ts[i][1]=sc.nextInt();ts[i][2]=sc.nextInt();}Arrays.sort(ts,Comparator.comparingInt(a->a[1]));boolean[]on=new boolean[2005];int ans=0;for(int[]x:ts){int rem=x[2];for(int t=x[0];t<=x[1];t++)if(on[t])rem--;for(int t=x[1];t>=x[0]&&rem>0;t--)if(!on[t]){on[t]=true;rem--;ans++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <array>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<array<int,3>>ts(n);for(int i=0;i<n;i++)cin>>ts[i][0]>>ts[i][1]>>ts[i][2];sort(ts.begin(),ts.end(),[](auto&a,auto&b){return a[1]<b[1];});int on[2005]={0},ans=0;for(auto&x:ts){int rem=x[2];for(int t=x[0];t<=x[1];t++)if(on[t])rem--;for(int t=x[1];t>=x[0]&&rem>0;t--)if(!on[t]){on[t]=1;rem--;ans++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int s,e,d;}T;\nT ts[2005];int on[2005];\nint cmp(const void*a,const void*b){return ((T*)a)->e-((T*)b)->e;}\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d%d",&ts[i].s,&ts[i].e,&ts[i].d);qsort(ts,n,sizeof(T),cmp);int ans=0;for(int i=0;i<n;i++){int rem=ts[i].d;for(int t=ts[i].s;t<=ts[i].e;t++)if(on[t])rem--;for(int t=ts[i].e;t>=ts[i].s&&rem>0;t--)if(!on[t]){on[t]=1;rem--;ans++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16A.push(buildIntSpec({
    slug: 'minimum-time-to-complete-all-tasks', title: 'Minimum Time to Complete All Tasks',
    description: 'Each task [start, end, duration] must run for duration seconds inside [start, end]. Return minimum total active seconds.',
    inputFormat: 'Line 1: n 3. Next n lines: start end duration.', outputFormat: 'Single integer.', constraints: '1 <= n <= 2000\n1 <= start <= end <= 2000',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', patternIds: ['sorting-decisions'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('t=e', 't=s').replace('t-=1', 't+=1'),
      java: rs.java.replace('t=x[1];t>=x[0]&&rem>0;t--', 't=x[0];t<=x[1]&&rem>0;t++'),
      cpp: rs.cpp.replace('t=x[1];t>=x[0]&&rem>0;t--', 't=x[0];t<=x[1]&&rem>0;t++'),
      c: rs.c.replace('t=ts[i].e;t>=ts[i].s&&rem>0;t--', 't=ts[i].s;t<=ts[i].e&&rem>0;t++'),
    },
    pairs: cases, makeCase: (ts) => ({ input: `${ts.length} 3\n${ts.map(x => x.join(' ')).join('\n')}\n`, output: solve(ts) }),
    explanations: ['Run at seconds 2 and 5 -> 2 seconds.', '4 active seconds suffice.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch16A };
