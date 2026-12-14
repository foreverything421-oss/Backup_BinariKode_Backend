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
  hints = ['Consider sorting, a priority queue, binary search, or a monotonic stack.', 'Watch 64-bit integer overflow and boundary cases.'],
  originFile = 'intermediateLegacyRepairBatch14F.v1.js',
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
    originReference: `batches/${originFile}:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:${originFile}#${slug}`,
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

let seed = 14062026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch14F = [];

// 1. maximum-width-ramp
{
  const solve = (a) => {
    const st = [];
    for (let i = 0; i < a.length; i++) if (!st.length || a[st[st.length - 1]] > a[i]) st.push(i);
    let ans = 0;
    for (let j = a.length - 1; j >= 0; j--) {
      while (st.length && a[st[st.length - 1]] <= a[j]) ans = Math.max(ans, j - st.pop());
    }
    return String(ans);
  };
  const cases = [[6, 0, 8, 2, 1, 5], [9, 8, 1, 0, 1, 9, 4, 0, 4, 1], [5, 4, 3, 2, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];st=[];ans=0\nfor i in range(n):\n    if not st or a[st[-1]]>a[i]:st.append(i)\nfor j in range(n-1,-1,-1):\n    while st and a[st[-1]]<=a[j]:ans=max(ans,j-st.pop())\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],st=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int top=0,ans=0;for(int i=0;i<n;i++)if(top==0||a[st[top-1]]>a[i])st[top++]=i;for(int j=n-1;j>=0;j--)while(top>0&&a[st[top-1]]<=a[j])ans=Math.max(ans,j-st[--top]);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),st;for(int i=0;i<n;i++){cin>>a[i];if(st.empty()||a[st.back()]>a[i])st.push_back(i);}int ans=0;for(int j=n-1;j>=0;j--)while(!st.empty()&&a[st.back()]<=a[j]){ans=max(ans,j-st.back());st.pop_back();}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[50005],st[50005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int top=0,ans=0;for(int i=0;i<n;i++){scanf("%d",a+i);if(!top||a[st[top-1]]>a[i])st[top++]=i;}for(int j=n-1;j>=0;j--)while(top&&a[st[top-1]]<=a[j]){int d=j-st[--top];if(d>ans)ans=d;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'maximum-width-ramp', title: 'Maximum Width Ramp',
    description: 'Find the maximum j - i such that i < j and nums[i] <= nums[j].',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 5 * 10^4\n0 <= nums[i] <= 5 * 10^4',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=a[j]', '<a[j]'),
      java: rs.java.replace('<=a[j]', '<a[j]'),
      cpp: rs.cpp.replace('<=a[j]', '<a[j]'),
      c: rs.c.replace('<=a[j]', '<a[j]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['(1, 5) gives width 4.', '(2, 9) gives width 7.'],
  }));
}

// 2. meeting-rooms-ii
{
  const solve = (ivs) => {
    const ev = [];
    for (const [s, e] of ivs) { ev.push([s, 1]); ev.push([e, -1]); }
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let cur = 0, mx = 0;
    for (const [, d] of ev) { cur += d; if (cur > mx) mx = cur; }
    return String(mx);
  };
  const cases = [[[0, 30], [5, 10], [15, 20]], [[7, 10], [2, 4]], [[1, 5], [5, 10]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(10);
    cases.push(Array.from({ length: n }, () => { const s = rnd(30); return [s, s + 1 + rnd(15)]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];ev=[]\nfor i in range(n):ev.append((d[2+2*i],1));ev.append((d[3+2*i],-1))\nev.sort()\ncur=mx=0\nfor _,t in ev:cur+=t;mx=max(mx,cur)\nprint(mx)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]ev=new int[2*n][2];for(int i=0;i<n;i++){ev[2*i][0]=sc.nextInt();ev[2*i][1]=1;ev[2*i+1][0]=sc.nextInt();ev[2*i+1][1]=-1;}Arrays.sort(ev,(a,b)->a[0]!=b[0]?a[0]-b[0]:a[1]-b[1]);int c=0,mx=0;for(int[]e:ev){c+=e[1];if(c>mx)mx=c;}System.out.println(mx);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<pair<int,int>>ev;for(int i=0;i<n;i++){int s,e;cin>>s>>e;ev.push_back({s,1});ev.push_back({e,-1});}sort(ev.begin(),ev.end());int cur=0,mx=0;for(auto&e:ev){cur+=e.second;mx=max(mx,cur);}cout<<mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int t,d;}E;\nE ev[20005];\nint cmp(const void*a,const void*b){const E*x=a,*y=b;return x->t!=y->t?x->t-y->t:x->d-y->d;}\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){int s,e;scanf("%d%d",&s,&e);ev[2*i]=(E){s,1};ev[2*i+1]=(E){e,-1};}qsort(ev,2*n,sizeof(E),cmp);int cur=0,mx=0;for(int i=0;i<2*n;i++){cur+=ev[i].d;if(cur>mx)mx=cur;}printf("%d\\n",mx);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'meeting-rooms-ii', title: 'Meeting Rooms II',
    description: 'Given meeting time intervals [start, end], return the minimum number of conference rooms required.',
    inputFormat: 'Line 1: n 2. Next n lines: start end.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^4\n0 <= start < end <= 10^6',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['sorting-decisions'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ev.sort()', 'ev.sort(key=lambda x:(x[0],-x[1]))'),
      java: rs.java.replace('a[1]-b[1]', 'b[1]-a[1]'),
      cpp: rs.cpp.replace('sort(ev.begin(),ev.end())', 'sort(ev.begin(),ev.end(),[](auto&a,auto&b){return a.first!=b.first?a.first<b.first:a.second>b.second;})'),
      c: rs.c.replace('x->d-y->d', 'y->d-x->d'),
    },
    pairs: cases, makeCase: (ivs) => ({ input: `${ivs.length} 2\n${ivs.map(x => x.join(' ')).join('\n')}\n`, output: solve(ivs) }),
    explanations: ['[0,30] overlaps with [5,10] and [15,20] -> 2 rooms.', 'Disjoint -> 1 room.'],
  }));
}

// 3. meeting-rooms-iii
{
  const solve = (n, mtgs) => {
    const ms = [...mtgs].sort((a, b) => a[0] - b[0]);
    const freeAt = Array(n).fill(0), cnt = Array(n).fill(0);
    for (const [s, e] of ms) {
      let picked = -1, earliest = 1e18, ei = 0;
      for (let r = 0; r < n; r++) {
        if (freeAt[r] <= s) { picked = r; break; }
        if (freeAt[r] < earliest) { earliest = freeAt[r]; ei = r; }
      }
      if (picked !== -1) { freeAt[picked] = e; cnt[picked]++; }
      else { freeAt[ei] = earliest + (e - s); cnt[ei]++; }
    }
    let best = 0;
    for (let r = 1; r < n; r++) if (cnt[r] > cnt[best]) best = r;
    return String(best);
  };
  const cases = [[2, [[0, 10], [1, 5], [2, 7], [3, 4]]], [3, [[1, 20], [2, 10], [3, 5], [4, 9], [6, 8]]]];
  for (let i = 0; i < 18; i++) {
    const n = 1 + rnd(4), m = 2 + rnd(10);
    const starts = new Set();
    while (starts.size < m) starts.add(rnd(40));
    cases.push([n, [...starts].map(s => [s, s + 1 + rnd(15)])]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];ms=sorted((d[3+2*i],d[4+2*i]) for i in range(m))\nfree=list(range(n));busy=[];cnt=[0]*n\nfor s,e in ms:\n    while busy and busy[0][0]<=s:_,r=heapq.heappop(busy);heapq.heappush(free,r)\n    if free:r=heapq.heappop(free);heapq.heappush(busy,(e,r))\n    else:t,r=heapq.heappop(busy);heapq.heappush(busy,(t+e-s,r))\n    cnt[r]+=1\nprint(max(range(n),key=lambda i:(cnt[i],-i)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();long[][]ms=new long[m][2];for(int i=0;i<m;i++){ms[i][0]=sc.nextLong();ms[i][1]=sc.nextLong();}Arrays.sort(ms,Comparator.comparingLong(a->a[0]));long[]fa=new long[n];int[]cnt=new int[n];for(long[]mt:ms){int pk=-1,ei=0;long er=Long.MAX_VALUE;for(int r=0;r<n;r++){if(fa[r]<=mt[0]){pk=r;break;}if(fa[r]<er){er=fa[r];ei=r;}}if(pk!=-1){fa[pk]=mt[1];cnt[pk]++;}else{fa[ei]=er+(mt[1]-mt[0]);cnt[ei]++;}}int b=0;for(int r=1;r<n;r++)if(cnt[r]>cnt[b])b=r;System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<pair<long long,long long>>ms(m);for(int i=0;i<m;i++)cin>>ms[i].first>>ms[i].second;sort(ms.begin(),ms.end());vector<long long>fa(n,0);vector<int>cnt(n,0);for(auto&mt:ms){int pk=-1,ei=0;long long er=4e18;for(int r=0;r<n;r++){if(fa[r]<=mt.first){pk=r;break;}if(fa[r]<er){er=fa[r];ei=r;}}if(pk!=-1){fa[pk]=mt.second;cnt[pk]++;}else{fa[ei]=er+(mt.second-mt.first);cnt[ei]++;}}int b=0;for(int r=1;r<n;r++)if(cnt[r]>cnt[b])b=r;cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long s,e;}M;\nM ms[100005];long long fa[105];int cnt[105];\nint cmp(const void*a,const void*b){long long d=((M*)a)->s-((M*)b)->s;return d<0?-1:d>0?1:0;}\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++)scanf("%lld%lld",&ms[i].s,&ms[i].e);qsort(ms,m,sizeof(M),cmp);for(int i=0;i<m;i++){int pk=-1,ei=0;long long er=4000000000000000000LL;for(int r=0;r<n;r++){if(fa[r]<=ms[i].s){pk=r;break;}if(fa[r]<er){er=fa[r];ei=r;}}if(pk!=-1){fa[pk]=ms[i].e;cnt[pk]++;}else{fa[ei]=er+(ms[i].e-ms[i].s);cnt[ei]++;}}int b=0;for(int r=1;r<n;r++)if(cnt[r]>cnt[b])b=r;printf("%d\\n",b);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'meeting-rooms-iii', title: 'Meeting Rooms III',
    description: 'Assign meetings to the lowest-numbered available room (delaying if all busy) and return the room that held the most meetings (smallest index on tie).',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: start end.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100\n1 <= m <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['sorting-decisions'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('t+e-s', 'e'),
      java: rs.java.replace('er+(mt[1]-mt[0])', 'mt[1]'),
      cpp: rs.cpp.replace('er+(mt.second-mt.first)', 'mt.second'),
      c: rs.c.replace('er+(ms[i].e-ms[i].s)', 'ms[i].e'),
    },
    pairs: cases, makeCase: ([n, ms]) => ({ input: `${n}\n${ms.length} 2\n${ms.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, ms) }),
    explanations: ['Both rooms hold 2 meetings -> smallest index 0.', 'Room 1 holds 2 meetings -> 1.'],
  }));
}

// 4. merge-operations-to-turn-array-into-a-palindrome
{
  const solve = (a) => {
    let l = 0, r = a.length - 1, lv = a[0], rv = a[r], ops = 0;
    while (l < r) {
      if (lv === rv) { l++; r--; lv = a[l]; rv = a[r]; }
      else if (lv < rv) { l++; lv += a[l]; ops++; }
      else { r--; rv += a[r]; ops++; }
    }
    return String(ops);
  };
  const cases = [[4, 3, 2, 1, 2, 3, 1], [1, 2, 3, 4], [1, 2, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];l,r=0,len(a)-1;lv,rv=a[0],a[-1];ops=0\nwhile l<r:\n    if lv==rv:l+=1;r-=1;lv=a[l];rv=a[r]\n    elif lv<rv:l+=1;lv+=a[l];ops+=1\n    else:r-=1;rv+=a[r];ops+=1\nprint(ops)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();int l=0,r=n-1,ops=0;long lv=a[0],rv=a[n-1];while(l<r){if(lv==rv){l++;r--;lv=a[l];rv=a[r];}else if(lv<rv){lv+=a[++l];ops++;}else{rv+=a[--r];ops++;}}System.out.println(ops);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];int l=0,r=n-1,ops=0;long long lv=a[0],rv=a[n-1];while(l<r){if(lv==rv){l++;r--;lv=a[l];rv=a[r];}else if(lv<rv){lv+=a[++l];ops++;}else{rv+=a[--r];ops++;}}cout<<ops<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);int l=0,r=n-1,ops=0;long long lv=a[0],rv=a[n-1];while(l<r){if(lv==rv){l++;r--;lv=a[l];rv=a[r];}else if(lv<rv){lv+=a[++l];ops++;}else{rv+=a[--r];ops++;}}printf("%d\\n",ops);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'merge-operations-to-turn-array-into-a-palindrome', title: 'Merge Operations to Turn Array Into a Palindrome',
    description: 'Repeatedly merge two adjacent elements into their sum to make nums a palindrome in the minimum number of operations.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ops+=1', 'ops+=2'),
      java: rs.java.replace('ops++;', 'ops+=2;'),
      cpp: rs.cpp.replace('ops++;', 'ops+=2;'),
      c: rs.c.replace('ops++;', 'ops+=2;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 merges yield [4, 3, 3, 4].', '3 merges yield [10].'],
  }));
}

// 5. merge-triplets-to-form-target-triplet
{
  const solve = (ts, tgt) => {
    let m0 = false, m1 = false, m2 = false;
    for (const [a, b, c] of ts) {
      if (a <= tgt[0] && b <= tgt[1] && c <= tgt[2]) {
        if (a === tgt[0]) m0 = true;
        if (b === tgt[1]) m1 = true;
        if (c === tgt[2]) m2 = true;
      }
    }
    return m0 && m1 && m2 ? 'true' : 'false';
  };
  const cases = [
    [[[2, 5, 3], [1, 8, 4], [1, 7, 5]], [2, 7, 5]],
    [[[3, 4, 5], [4, 5, 6]], [3, 2, 5]],
    [[[2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]], [5, 5, 5]],
  ];
  for (let i = 0; i < 17; i++) {
    cases.push([
      Array.from({ length: 2 + rnd(6) }, () => [1 + rnd(10), 1 + rnd(10), 1 + rnd(10)]),
      [1 + rnd(10), 1 + rnd(10), 1 + rnd(10)],
    ]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];tx,ty,tz=d[3+3*n],d[4+3*n],d[5+3*n];ok=0\nfor i in range(n):\n    a,b,c=d[2+3*i],d[3+3*i],d[4+3*i]\n    if a<=tx and b<=ty and c<=tz:ok|=(a==tx)|((b==ty)<<1)|((c==tz)<<2)\nprint('true' if ok==7 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]ts=new int[n][3];for(int i=0;i<n;i++){ts[i][0]=sc.nextInt();ts[i][1]=sc.nextInt();ts[i][2]=sc.nextInt();}sc.nextInt();int tx=sc.nextInt(),ty=sc.nextInt(),tz=sc.nextInt(),ok=0;for(int[]t:ts)if(t[0]<=tx&&t[1]<=ty&&t[2]<=tz){if(t[0]==tx)ok|=1;if(t[1]==ty)ok|=2;if(t[2]==tz)ok|=4;}System.out.println(ok==7?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<int>a(n),b(n),d(n);for(int i=0;i<n;i++)cin>>a[i]>>b[i]>>d[i];int tx,ty,tz,ok=0;cin>>c>>tx>>ty>>tz;for(int i=0;i<n;i++)if(a[i]<=tx&&b[i]<=ty&&d[i]<=tz){if(a[i]==tx)ok|=1;if(b[i]==ty)ok|=2;if(d[i]==tz)ok|=4;}cout<<(ok==7?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],b[100005],d[100005];\nint main(void){int n,c,tx,ty,tz,ok=0;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d%d",a+i,b+i,d+i);scanf("%d%d%d%d",&c,&tx,&ty,&tz);for(int i=0;i<n;i++)if(a[i]<=tx&&b[i]<=ty&&d[i]<=tz){if(a[i]==tx)ok|=1;if(b[i]==ty)ok|=2;if(d[i]==tz)ok|=4;}puts(ok==7?"true":"false");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'merge-triplets-to-form-target-triplet', title: 'Merge Triplets to Form Target Triplet',
    description: 'Using componentwise max operations on triplets, return true if you can form the target triplet [x, y, z].',
    inputFormat: 'Line 1: n 3. Next n lines: a b c. Next line: 3. Last line: x y z.', outputFormat: 'true or false.', constraints: '1 <= n <= 10^5\n1 <= val <= 1000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a<=tx and b<=ty and c<=tz', 'True'),
      java: rs.java.replace('t[0]<=tx&&t[1]<=ty&&t[2]<=tz', 'true'),
      cpp: rs.cpp.replace('a[i]<=tx&&b[i]<=ty&&d[i]<=tz', '1'),
      c: rs.c.replace('a[i]<=tx&&b[i]<=ty&&d[i]<=tz', '1'),
    },
    pairs: cases, makeCase: ([ts, tgt]) => ({ input: `${ts.length} 3\n${ts.map(x => x.join(' ')).join('\n')}\n3\n${tgt.join(' ')}\n`, output: solve(ts, tgt) }),
    explanations: ['Merge [2,5,3] and [1,7,5] -> [2,7,5].', 'Cannot form [3,2,5].'],
  }));
}

// 6. mice-and-cheese
{
  const solve = (r1, r2, k) => {
    const base = r2.reduce((a, b) => a + b, 0);
    const diff = r1.map((v, i) => v - r2[i]).sort((a, b) => b - a);
    let extra = 0;
    for (let i = 0; i < k; i++) extra += diff[i];
    return String(base + extra);
  };
  const cases = [[[1, 1, 3, 4], [4, 4, 1, 1], 2], [[1, 1], [1, 1], 2], [[5, 2, 1], [3, 4, 5], 0]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), Array.from({ length: n }, () => 1 + rnd(20)), rnd(n + 1)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];r1=d[1:1+n];r2=d[2+n:2+2*n];k=d[2+2*n]\ndf=sorted((r1[i]-r2[i] for i in range(n)),reverse=True)\nprint(sum(r2)+sum(df[:k]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]r1=new int[n],df=new int[n];for(int i=0;i<n;i++)r1[i]=sc.nextInt();sc.nextInt();long ans=0;for(int i=0;i<n;i++){int b=sc.nextInt();ans+=b;df[i]=r1[i]-b;}int k=sc.nextInt();Arrays.sort(df);for(int i=0;i<k;i++)ans+=df[n-1-i];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>r1(n),df(n);for(int i=0;i<n;i++)cin>>r1[i];cin>>n;long long ans=0;for(int i=0;i<n;i++){int b;cin>>b;ans+=b;df[i]=r1[i]-b;}int k;cin>>k;sort(df.rbegin(),df.rend());for(int i=0;i<k;i++)ans+=df[i];cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint r1[100005],df[100005];\nint cmp(const void*a,const void*b){return *(int*)b-*(int*)a;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",r1+i);scanf("%d",&n);long long ans=0;for(int i=0;i<n;i++){int b;scanf("%d",&b);ans+=b;df[i]=r1[i]-b;}scanf("%d",&k);qsort(df,n,sizeof(int),cmp);for(int i=0;i<k;i++)ans+=df[i];printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'mice-and-cheese', title: 'Mice and Cheese',
    description: 'Mouse 1 eats exactly k types of cheese (reward1) and mouse 2 eats the remaining n-k types (reward2). Return the maximum total points.',
    inputFormat: 'Line 1: n. Line 2: reward1. Line 3: n. Line 4: reward2. Line 5: k.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n0 <= k <= n',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('reverse=True', 'reverse=False'),
      java: rs.java.replace('df[n-1-i]', 'df[i]'),
      cpp: rs.cpp.replace('rbegin(),df.rend()', 'begin(),df.end()'),
      c: rs.c.replace('*(int*)b-*(int*)a', '*(int*)a-*(int*)b'),
    },
    pairs: cases, makeCase: ([r1, r2, k]) => ({ input: `${r1.length}\n${r1.join(' ')}\n${r2.length}\n${r2.join(' ')}\n${k}\n`, output: solve(r1, r2, k) }),
    explanations: ['Mouse 1 eats indices 2, 3 -> 4+4+3+4 = 15.', 'Mouse 1 eats both -> 2.'],
  }));
}

// 7. mini-parser
{
  const solve = (s) => s;
  const cases = ['324', '[123,[456,[789]]]', '[-10,20,[-30,40]]', '[]', '[0,[0,0]]'];
  for (let i = 0; i < 15; i++) {
    const a = rnd(200) - 100, b = rnd(200) - 100, c = rnd(200) - 100;
    cases.push(`[${a},[${b},${c}]]`);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\nif s[0]!='[':print(int(s));sys.exit(0)\ndef parse(i):\n    if s[i]=='[':\n        i+=1;res=[]\n        while s[i]!=']':\n            v,i=parse(i);res.append(v)\n            if s[i]==',':i+=1\n        return res,i+1\n    j=i\n    while j<len(s) and (s[j]=='-' or s[j].isdigit()):j+=1\n    return int(s[i:j]),j\ndef ser(v):return str(v) if isinstance(v,int) else '['+','.join(ser(x) for x in v)+']'\nprint(ser(parse(0)[0]))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static String s;static int p=0;\n    static Object parse(){if(s.charAt(p)=='['){p++;List<Object>l=new ArrayList<>();while(s.charAt(p)!=']'){l.add(parse());if(s.charAt(p)==',')p++;}p++;return l;}int st=p;while(p<s.length()&&(s.charAt(p)=='-'||Character.isDigit(s.charAt(p))))p++;return Integer.parseInt(s.substring(st,p));}\n    static String ser(Object v){if(v instanceof Integer)return v.toString();List<?>l=(List<?>)v;StringBuilder sb=new StringBuilder("[");for(int i=0;i<l.size();i++){if(i>0)sb.append(',');sb.append(ser(l.get(i)));}return sb.append(']').toString();}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);s=sc.next();System.out.println(ser(parse()));}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <cctype>\nusing namespace std;\nstruct NI{bool isInt=0;int val=0;vector<NI>l;};\nstring s;size_t p=0;\nNI parse(){if(s[p]=='['){p++;NI n;while(s[p]!=']'){n.l.push_back(parse());if(s[p]==',')p++;}p++;return n;}int neg=1;if(s[p]=='-'){neg=-1;p++;}int v=0;while(p<s.size()&&isdigit(s[p]))v=v*10+(s[p++]-'0');return {1,neg*v,{}};}\nvoid ser(const NI&n){if(n.isInt){cout<<n.val;return;}cout<<'[';for(size_t i=0;i<n.l.size();i++){if(i)cout<<',';ser(n.l[i]);}cout<<']';}\nint main(){if(!(cin>>s))return 0;ser(parse());cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <ctype.h>\nchar s[50005];int p=0;\nvoid parse_print(void){if(s[p]=='['){putchar('[');p++;int f=1;while(s[p]!=']'){if(!f)putchar(',');f=0;parse_print();if(s[p]==',')p++;}putchar(']');p++;}else{int neg=1;if(s[p]=='-'){neg=-1;p++;}int v=0;while(isdigit((unsigned char)s[p]))v=v*10+(s[p++]-'0');printf("%d",neg*v);}}\nint main(void){if(scanf("%50000s",s)!=1)return 0;parse_print();putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'mini-parser', title: 'Mini Parser',
    description: 'Deserialize a NestedInteger string containing integers and nested lists, then output its canonical serialization.',
    inputFormat: 'Single string s.', outputFormat: 'Canonical serialized NestedInteger.', constraints: '1 <= s.length <= 5 * 10^4\n-10^6 <= values <= 10^6',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("s[j]=='-' or ", ''),
      java: rs.java.replace("s.charAt(p)=='-'||", ''),
      cpp: rs.cpp.replace("neg=-1;", 'neg=1;'),
      c: rs.c.replace("neg=-1;", 'neg=1;'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Single integer 324.', 'Nested list [123,[456,[789]]].'],
  }));
}

// 8. minimize-deviation-in-array
{
  const solve = (nums) => {
    let a = nums.map(x => (x % 2 === 1 ? x * 2 : x));
    let mn = Math.min(...a), ans = 1e18;
    while (true) {
      a.sort((x, y) => y - x);
      ans = Math.min(ans, a[0] - mn);
      if (a[0] % 2 === 1) break;
      a[0] /= 2;
      if (a[0] < mn) mn = a[0];
    }
    return String(ans);
  };
  const cases = [[1, 2, 3, 4], [4, 1, 5, 20, 3], [2, 10, 8]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(40)));
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\na=[-(x*2 if x%2 else x) for x in d[1:1+d[0]]]\nmn=-max(a);heapq.heapify(a);ans=10**18\nwhile True:\n    mx=-heapq.heappop(a);ans=min(ans,mx-mn)\n    if mx%2:break\n    mx//=2;mn=min(mn,mx);heapq.heappush(a,-mx)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();PriorityQueue<Integer>pq=new PriorityQueue<>(Collections.reverseOrder());int mn=Integer.MAX_VALUE;for(int i=0;i<n;i++){int x=sc.nextInt();if(x%2==1)x*=2;pq.add(x);if(x<mn)mn=x;}int ans=Integer.MAX_VALUE;while(true){int mx=pq.poll();ans=Math.min(ans,mx-mn);if(mx%2==1)break;mx/=2;if(mx<mn)mn=mx;pq.add(mx);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;priority_queue<int>pq;int mn=2e9;for(int i=0;i<n;i++){int x;cin>>x;if(x%2)x*=2;pq.push(x);mn=min(mn,x);}int ans=2e9;while(1){int mx=pq.top();pq.pop();ans=min(ans,mx-mn);if(mx%2)break;mx/=2;mn=min(mn,mx);pq.push(mx);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint hp[50005],hsz;\nvoid push(int v){int i=hsz++;hp[i]=v;while(i>0){int p=(i-1)/2;if(hp[p]>=hp[i])break;int t=hp[p];hp[p]=hp[i];hp[i]=t;i=p;}}\nint pop(void){int r=hp[0];hp[0]=hp[--hsz];int i=0;while(1){int l=2*i+1,ri=2*i+2,m=i;if(l<hsz&&hp[l]>hp[m])m=l;if(ri<hsz&&hp[ri]>hp[m])m=ri;if(m==i)break;int t=hp[m];hp[m]=hp[i];hp[i]=t;i=m;}return r;}\nint main(void){int n,mn=2000000000;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x%2)x*=2;if(x<mn)mn=x;push(x);}int ans=2000000000;while(1){int mx=pop();if(mx-mn<ans)ans=mx-mn;if(mx%2)break;mx/=2;if(mx<mn)mn=mx;push(mx);}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimize-deviation-in-array', title: 'Minimize Deviation in Array',
    description: 'You may divide even elements by 2 and multiply odd elements by 2. Return the minimum possible max(nums) - min(nums).',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 5 * 10^4\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x*2 if x%2 else x', 'x'),
      java: rs.java.replace('if(x%2==1)x*=2;', ''),
      cpp: rs.cpp.replace('if(x%2)x*=2;', ''),
      c: rs.c.replace('if(x%2)x*=2;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,2,3,4] -> [2,2,3,2], deviation 1.', '[4,1,5,20,3] -> deviation 3.'],
  }));
}

// 9. minimize-length-of-array-using-operations
{
  const solve = (a) => {
    const mn = Math.min(...a);
    for (const x of a) if (x % mn !== 0) return '1';
    const c = a.filter(x => x === mn).length;
    return String(Math.ceil(c / 2));
  };
  const cases = [[1, 4, 3, 1], [5, 5, 5, 10, 5], [2, 3, 4], [4, 4]];
  for (let i = 0; i < 16; i++) {
    const g = 1 + rnd(5);
    cases.push(Array.from({ length: 2 + rnd(10) }, () => g * (1 + rnd(5))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mn=min(a)\nprint(1 if any(x%mn for x in a) else (a.count(mn)+1)//2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int mn=Integer.MAX_VALUE;for(int i=0;i<n;i++){a[i]=sc.nextInt();if(a[i]<mn)mn=a[i];}int c=0;for(int x:a){if(x%mn!=0){System.out.println(1);return;}if(x==mn)c++;}System.out.println((c+1)/2);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);int mn=2e9;for(int i=0;i<n;i++){cin>>a[i];mn=min(mn,a[i]);}int c=0;for(int x:a){if(x%mn){cout<<1<<"\\n";return 0;}if(x==mn)c++;}cout<<(c+1)/2<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,mn=2000000000;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]<mn)mn=a[i];}int c=0;for(int i=0;i<n;i++){if(a[i]%mn){puts("1");return 0;}if(a[i]==mn)c++;}printf("%d\\n",(c+1)/2);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimize-length-of-array-using-operations', title: 'Minimize Length of Array Using Operations',
    description: 'Repeatedly pick i != j with positive nums[i], nums[j], append nums[i] % nums[j], and delete both. Return the minimum possible final length.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(a.count(mn)+1)//2', 'a.count(mn)//2'),
      java: rs.java.replace('(c+1)/2', 'c/2'),
      cpp: rs.cpp.replace('(c+1)/2', 'c/2'),
      c: rs.c.replace('(c+1)/2', 'c/2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Two 1s pair up to leave length 1.', 'Three 5s leave ceil(3/2) = 2.'],
  }));
}

// 10. minimize-max-distance-to-gas-station
{
  const solve = (st, k) => {
    let lo = 0, hi = st[st.length - 1] - st[0];
    for (let it = 0; it < 60; it++) {
      const mid = (lo + hi) / 2;
      let used = 0;
      for (let i = 1; i < st.length; i++) used += Math.floor((st[i] - st[i - 1] - 1e-12) / mid);
      if (used <= k) hi = mid; else lo = mid;
    }
    return hi.toFixed(5);
  };
  const cases = [
    [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 9],
    [[23, 24, 36, 39, 46, 56, 57, 65, 84, 98], 1],
  ];
  for (let i = 0; i < 18; i++) {
    let x = 0;
    const st = [];
    for (let j = 0; j < 10; j++) { x += 1 + rnd(15); st.push(x); }
    cases.push([st, 1 + rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];st=d[1:1+n];k=d[1+n];lo,hi=0.0,float(st[-1]-st[0])\nfor _ in range(60):\n    m=(lo+hi)/2\n    if sum(int((st[i]-st[i-1]-1e-12)//m) for i in range(1,n))<=k:hi=m\n    else:lo=m\nprint(f"{hi:.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();double[]st=new double[n];for(int i=0;i<n;i++)st[i]=sc.nextDouble();int k=sc.nextInt();double lo=0,hi=st[n-1]-st[0];for(int it=0;it<60;it++){double m=(lo+hi)/2;long u=0;for(int i=1;i<n;i++)u+=(long)Math.floor((st[i]-st[i-1]-1e-12)/m);if(u<=k)hi=m;else lo=m;}System.out.printf(Locale.US,"%.5f%n",hi);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdio>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n))return 0;vector<double>st(n);for(int i=0;i<n;i++)cin>>st[i];cin>>k;double lo=0,hi=st.back()-st[0];for(int it=0;it<60;it++){double m=(lo+hi)/2;long long u=0;for(int i=1;i<n;i++)u+=(long long)((st[i]-st[i-1]-1e-12)/m);if(u<=k)hi=m;else lo=m;}printf("%.5f\\n",hi);return 0;}\n`,
    c: `#include <stdio.h>\ndouble st[2005];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lf",st+i);scanf("%d",&k);double lo=0,hi=st[n-1]-st[0];for(int it=0;it<60;it++){double m=(lo+hi)/2;long long u=0;for(int i=1;i<n;i++)u+=(long long)((st[i]-st[i-1]-1e-12)/m);if(u<=k)hi=m;else lo=m;}printf("%.5f\\n",hi);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimize-max-distance-to-gas-station', title: 'Minimize Max Distance to Gas Station',
    description: 'Add k new gas stations along the highway to minimize the maximum distance between adjacent stations, formatted to 5 decimal places.',
    inputFormat: 'Line 1: n. Line 2: sorted stations. Line 3: k.', outputFormat: 'Float formatted to 5 decimal places.', constraints: '10 <= n <= 2000\n1 <= k <= 10^6',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=k:', '<k:'),
      java: rs.java.replace('u<=k', 'u<k'),
      cpp: rs.cpp.replace('u<=k', 'u<k'),
      c: rs.c.replace('u<=k', 'u<k'),
    },
    pairs: cases, makeCase: ([st, k]) => ({ input: `${st.length}\n${st.join(' ')}\n${k}\n`, output: solve(st, k) }),
    explanations: ['Place one station in each gap -> 0.50000.', 'Split largest gap 19 -> 14.00000.'],
  }));
}

// 11. minimize-maximum-pair-sum-in-array
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let mx = 0;
    for (let i = 0; i < s.length / 2; i++) mx = Math.max(mx, s[i] + s[s.length - 1 - i]);
    return String(mx);
  };
  const cases = [[3, 5, 2, 3], [3, 5, 4, 2, 4, 6], [1, 10]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 * (1 + rnd(6)) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);n=len(a)\nprint(max(a[i]+a[n-1-i] for i in range(n//2)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int mx=0;for(int i=0;i<n/2;i++)mx=Math.max(mx,a[i]+a[n-1-i]);System.out.println(mx);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int mx=0;for(int i=0;i<n/2;i++)mx=max(mx,a[i]+a[n-1-i]);cout<<mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int mx=0;for(int i=0;i<n/2;i++)if(a[i]+a[n-1-i]>mx)mx=a[i]+a[n-1-i];printf("%d\\n",mx);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimize-maximum-pair-sum-in-array', title: 'Minimize Maximum Pair Sum in Array',
    description: 'Pair up all elements of even-length nums to minimize the maximum pair sum.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= n <= 10^5 (even)\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]+a[n-1-i]', 'a[2*i]+a[2*i+1]'),
      java: rs.java.replace('a[i]+a[n-1-i]', 'a[2*i]+a[2*i+1]'),
      cpp: rs.cpp.replace('a[i]+a[n-1-i]', 'a[2*i]+a[2*i+1]'),
      c: rs.c.replace('a[i]+a[n-1-i]', 'a[2*i]+a[2*i+1]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['(2,5) and (3,3) -> max 7.', '(2,6), (3,5), (4,4) -> max 8.'],
  }));
}

// 12. minimize-product-sum-of-two-arrays
{
  const solve = (a, b) => {
    const sa = [...a].sort((x, y) => x - y), sb = [...b].sort((x, y) => y - x);
    let ans = 0;
    for (let i = 0; i < sa.length; i++) ans += sa[i] * sb[i];
    return String(ans);
  };
  const cases = [[[5, 3, 4, 2], [4, 2, 2, 5]], [[2, 1, 4, 5, 7], [3, 2, 4, 8, 6]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), Array.from({ length: n }, () => 1 + rnd(30))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);b=sorted(d[2+n:2+2*n],reverse=True)\nprint(sum(a[i]*b[i] for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();Arrays.sort(a);Arrays.sort(b);long ans=0;for(int i=0;i<n;i++)ans+=(long)a[i]*b[n-1-i];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),b(n);for(int i=0;i<n;i++)cin>>a[i];cin>>n;for(int i=0;i<n;i++)cin>>b[i];sort(a.begin(),a.end());sort(b.rbegin(),b.rend());long long ans=0;for(int i=0;i<n;i++)ans+=1LL*a[i]*b[i];cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],b[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",b+i);qsort(a,n,sizeof(int),cmp);qsort(b,n,sizeof(int),cmp);long long ans=0;for(int i=0;i<n;i++)ans+=1LL*a[i]*b[n-1-i];printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimize-product-sum-of-two-arrays', title: 'Minimize Product Sum of Two Arrays',
    description: 'Rearrange nums1 to minimize the dot product sum(nums1[i] * nums2[i]).',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n1 <= nums[i] <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('reverse=True', 'reverse=False'),
      java: rs.java.replace('b[n-1-i]', 'b[i]'),
      cpp: rs.cpp.replace('rbegin(),b.rend()', 'begin(),b.end()'),
      c: rs.c.replace('b[n-1-i]', 'b[i]'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['3*4 + 5*2 + 4*2 + 2*5 = 40.', 'Minimum dot product is 65.'],
  }));
}

// 13. minimized-maximum-of-products-distributed-to-any-store
{
  const solve = (n, q) => {
    let lo = 1, hi = Math.max(...q), ans = hi;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      let need = 0;
      for (const x of q) need += Math.ceil(x / mid);
      if (need <= n) { ans = mid; hi = mid - 1; } else lo = mid + 1;
    }
    return String(ans);
  };
  const cases = [[6, [11, 6]], [7, [15, 10, 10]], [1, [100000]]];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(6), n = m + rnd(10);
    cases.push([n, Array.from({ length: m }, () => 1 + rnd(40))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];q=d[2:2+m];lo,hi,ans=1,max(q),max(q)\nwhile lo<=hi:\n    mid=(lo+hi)//2\n    if sum((x+mid-1)//mid for x in q)<=n:ans=mid;hi=mid-1\n    else:lo=mid+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();int[]q=new int[m];int hi=0;for(int i=0;i<m;i++){q[i]=sc.nextInt();if(q[i]>hi)hi=q[i];}int lo=1,ans=hi;while(lo<=hi){int mid=(lo+hi)>>>1;long need=0;for(int x:q)need+=(x+mid-1)/mid;if(need<=n){ans=mid;hi=mid-1;}else lo=mid+1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<int>q(m);int hi=0;for(int i=0;i<m;i++){cin>>q[i];hi=max(hi,q[i]);}int lo=1,ans=hi;while(lo<=hi){int mid=lo+(hi-lo)/2;long long need=0;for(int x:q)need+=(x+mid-1)/mid;if(need<=n){ans=mid;hi=mid-1;}else lo=mid+1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint q[100005];\nint main(void){int n,m,hi=0;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<m;i++){scanf("%d",q+i);if(q[i]>hi)hi=q[i];}int lo=1,ans=hi;while(lo<=hi){int mid=lo+(hi-lo)/2;long long need=0;for(int i=0;i<m;i++)need+=(q[i]+mid-1)/mid;if(need<=n){ans=mid;hi=mid-1;}else lo=mid+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimized-maximum-of-products-distributed-to-any-store', title: 'Minimized Maximum of Products Distributed to Any Store',
    description: 'Distribute m product types across n stores (at most one type per store) to minimize the maximum products at any store.',
    inputFormat: 'Line 1: n. Line 2: m. Line 3: quantities.', outputFormat: 'Single integer.', constraints: '1 <= m <= n <= 10^5\n1 <= quantities[i] <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(x+mid-1)//mid', 'x//mid'),
      java: rs.java.replace('(x+mid-1)/mid', 'x/mid'),
      cpp: rs.cpp.replace('(x+mid-1)/mid', 'x/mid'),
      c: rs.c.replace('(q[i]+mid-1)/mid', 'q[i]/mid'),
    },
    pairs: cases, makeCase: ([n, q]) => ({ input: `${n}\n${q.length}\n${q.join(' ')}\n`, output: solve(n, q) }),
    explanations: ['Distribute 11 into 4 stores and 6 into 2 stores -> max 3.', 'Max 5 per store.'],
  }));
}

// 14. minimum-add-to-make-parentheses-valid
{
  const solve = (s) => {
    let op = 0, add = 0;
    for (const c of s) {
      if (c === '(') op++;
      else if (op > 0) op--;
      else add++;
    }
    return String(op + add);
  };
  const cases = ['())', '(((', '()', '()))(('];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(18) }, () => (rnd(2) ? '(' : ')')).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();op=add=0\nfor c in s:\n    if c=='(':op+=1\n    elif op:op-=1\n    else:add+=1\nprint(op+add)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int op=0,add=0;for(int i=0;i<s.length();i++){if(s.charAt(i)=='(')op++;else if(op>0)op--;else add++;}System.out.println(op+add);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int op=0,add=0;for(char c:s){if(c=='(')op++;else if(op>0)op--;else add++;}cout<<op+add<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[1005];if(scanf("%1000s",s)!=1)return 0;int op=0,add=0;for(int i=0;s[i];i++){if(s[i]=='(')op++;else if(op>0)op--;else add++;}printf("%d\\n",op+add);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-add-to-make-parentheses-valid', title: 'Minimum Add to Make Parentheses Valid',
    description: 'Return the minimum number of parentheses to insert to make the parentheses string valid.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('op+add', 'abs(op-add)'),
      java: rs.java.replace('op+add', 'Math.abs(op-add)'),
      cpp: rs.cpp.replace('op+add', 'abs(op-add)'),
      c: rs.c.replace('op+add', 'op>add?op-add:add-op'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Insert 1 "(" -> 1.', 'Insert 3 ")" -> 3.'],
  }));
}

// 15. minimum-addition-to-make-integer-beautiful
{
  const solve = (n, tgt) => {
    const dsum = (x) => { let s = 0; while (x > 0n) { s += Number(x % 10n); x /= 10n; } return s; };
    let x = BigInt(n), base = 1n;
    while (dsum(x) > tgt) {
      x = (x / (base * 10n) + 1n) * (base * 10n);
      base *= 10n;
    }
    return String(x - BigInt(n));
  };
  const cases = [[16, 6], [467, 6], [1, 1], [999, 1]];
  for (let i = 0; i < 16; i++) cases.push([10 + rnd(1000000), 1 + rnd(20)]);
  const rs = {
    python: `import sys\nn,t=map(int,sys.stdin.read().split())\nx=n;b=1\nwhile sum(map(int,str(x)))>t:b*=10;x=(x//b+1)*b\nprint(x-n)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int ds(long x){int s=0;while(x>0){s+=x%10;x/=10;}return s;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();int t=sc.nextInt();long x=n,b=1;while(ds(x)>t){b*=10;x=(x/b+1)*b;}System.out.println(x-n);}\n}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint ds(long long x){int s=0;while(x){s+=x%10;x/=10;}return s;}\nint main(){long long n;int t;if(!(cin>>n>>t))return 0;long long x=n,b=1;while(ds(x)>t){b*=10;x=(x/b+1)*b;}cout<<x-n<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint ds(long long x){int s=0;while(x){s+=x%10;x/=10;}return s;}\nint main(void){long long n;int t;if(scanf("%lld%d",&n,&t)!=2)return 0;long long x=n,b=1;while(ds(x)>t){b*=10;x=(x/b+1)*b;}printf("%lld\\n",x-n);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-addition-to-make-integer-beautiful', title: 'Minimum Addition to Make Integer Beautiful',
    description: 'Find the minimum non-negative x such that the sum of digits of n + x is <= target.',
    inputFormat: 'Line 1: n. Line 2: target.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^12\n1 <= target <= 150',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>t:', '>=t:'),
      java: rs.java.replace('>t)', '>=t)'),
      cpp: rs.cpp.replace('>t)', '>=t)'),
      c: rs.c.replace('>t)', '>=t)'),
    },
    pairs: cases, makeCase: ([n, t]) => ({ input: `${n}\n${t}\n`, output: solve(n, t) }),
    explanations: ['16 + 4 = 20 has digit sum 2 <= 6.', '467 + 33 = 500 has digit sum 5 <= 6.'],
  }));
}

// 16. minimum-adjacent-swaps-for-k-consecutive-ones
{
  const solve = (a, k) => {
    const pos = [];
    for (let i = 0; i < a.length; i++) if (a[i] === 1) pos.push(i - pos.length);
    const p = [0];
    for (const x of pos) p.push(p[p.length - 1] + x);
    let ans = 1e18;
    for (let i = 0; i + k <= pos.length; i++) {
      const m = i + (k >> 1);
      const left = pos[m] * (m - i) - (p[m] - p[i]);
      const right = (p[i + k] - p[m + 1]) - pos[m] * (i + k - m - 1);
      ans = Math.min(ans, left + right);
    }
    return String(ans);
  };
  const cases = [[[1, 0, 0, 1, 0, 1], 2], [[1, 0, 0, 0, 0, 0, 1, 1], 3], [[1, 1, 0, 1], 2]];
  for (let i = 0; i < 17; i++) {
    const n = 5 + rnd(12);
    const a = Array.from({ length: n }, () => rnd(2));
    a[0] = 1; a[1] = 1;
    const ones = a.filter(Boolean).length;
    cases.push([a, 1 + rnd(ones)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\npos=[i-len(pos) for i,x in enumerate(a) if x] if False else []\nfor i,x in enumerate(a):\n    if x:pos.append(i-len(pos))\np=[0]*(len(pos)+1)\nfor i,x in enumerate(pos):p[i+1]=p[i]+x\nans=10**18\nfor i in range(len(pos)-k+1):\n    m=i+k//2\n    ans=min(ans,pos[m]*(m-i)-(p[m]-p[i])+(p[i+k]-p[m+1])-pos[m]*(i+k-m-1))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();List<Long>pos=new ArrayList<>();for(int i=0;i<n;i++)if(sc.nextInt()==1)pos.add((long)(i-pos.size()));int k=sc.nextInt(),m0=pos.size();long[]p=new long[m0+1];for(int i=0;i<m0;i++)p[i+1]=p[i]+pos.get(i);long ans=Long.MAX_VALUE;for(int i=0;i+k<=m0;i++){int m=i+k/2;long c=pos.get(m)*(m-i)-(p[m]-p[i])+(p[i+k]-p[m+1])-pos.get(m)*(i+k-m-1);if(c<ans)ans=c;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>pos;for(int i=0;i<n;i++){int x;cin>>x;if(x)pos.push_back(i-(int)pos.size());}int k;cin>>k;int m0=pos.size();vector<long long>p(m0+1,0);for(int i=0;i<m0;i++)p[i+1]=p[i]+pos[i];long long ans=4e18;for(int i=0;i+k<=m0;i++){int m=i+k/2;ans=min(ans,pos[m]*(m-i)-(p[m]-p[i])+(p[i+k]-p[m+1])-pos[m]*(i+k-m-1));}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long pos[100005],p[100005];\nint main(void){int n,k,m0=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x){pos[m0]=i-m0;m0++;}}scanf("%d",&k);for(int i=0;i<m0;i++)p[i+1]=p[i]+pos[i];long long ans=4000000000000000000LL;for(int i=0;i+k<=m0;i++){int m=i+k/2;long long c=pos[m]*(m-i)-(p[m]-p[i])+(p[i+k]-p[m+1])-pos[m]*(i+k-m-1);if(c<ans)ans=c;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-adjacent-swaps-for-k-consecutive-ones', title: 'Minimum Adjacent Swaps for K Consecutive Ones',
    description: 'Return the minimum adjacent swaps to group k 1s together in binary array nums.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= k <= sum(nums)',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['range-sum'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('pos.append(i-len(pos))', 'pos.append(i)'),
      java: rs.java.replace('i-pos.size()', 'i'),
      cpp: rs.cpp.replace('i-(int)pos.size()', 'i'),
      c: rs.c.replace('i-m0', 'i'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['1 swap brings two 1s together.', '5 swaps group three 1s together.'],
  }));
}

// 17. minimum-adjacent-swaps-to-make-a-valid-array
{
  const solve = (a) => {
    const n = a.length;
    let mn = 0, mx = n - 1;
    for (let i = 0; i < n; i++) {
      if (a[i] < a[mn]) mn = i;
      if (a[n - 1 - i] > a[mx]) mx = n - 1 - i;
    }
    return String(mn + (n - 1 - mx) - (mn > mx ? 1 : 0));
  };
  const cases = [[3, 4, 5, 5, 3, 1], [9], [2, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];mn=0;mx=n-1\nfor i in range(n):\n    if a[i]<a[mn]:mn=i\n    if a[n-1-i]>a[mx]:mx=n-1-i\nprint(mn+(n-1-mx)-(1 if mn>mx else 0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int mn=0,mx=n-1;for(int i=0;i<n;i++){if(a[i]<a[mn])mn=i;if(a[n-1-i]>a[mx])mx=n-1-i;}System.out.println(mn+(n-1-mx)-(mn>mx?1:0));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int mn=0,mx=n-1;for(int i=0;i<n;i++){if(a[i]<a[mn])mn=i;if(a[n-1-i]>a[mx])mx=n-1-i;}cout<<mn+(n-1-mx)-(mn>mx)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int mn=0,mx=n-1;for(int i=0;i<n;i++){if(a[i]<a[mn])mn=i;if(a[n-1-i]>a[mx])mx=n-1-i;}printf("%d\\n",mn+(n-1-mx)-(mn>mx));return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-adjacent-swaps-to-make-a-valid-array', title: 'Minimum Adjacent Swaps to Make a Valid Array',
    description: 'Move a minimum element to index 0 and a maximum element to index n-1 using minimum adjacent swaps.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-(1 if mn>mx else 0)', ''),
      java: rs.java.replace('-(mn>mx?1:0)', ''),
      cpp: rs.cpp.replace('-(mn>mx)', ''),
      c: rs.c.replace('-(mn>mx)', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['6 adjacent swaps move 1 to front and 5 to end.', 'Single element -> 0 swaps.'],
  }));
}

// 18. minimum-adjacent-swaps-to-reach-the-kth-smallest-number
{
  const nextPerm = (arr) => {
    let i = arr.length - 2;
    while (i >= 0 && arr[i] >= arr[i + 1]) i--;
    let j = arr.length - 1;
    while (arr[j] <= arr[i]) j--;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    let l = i + 1, r = arr.length - 1;
    while (l < r) { [arr[l], arr[r]] = [arr[r], arr[l]]; l++; r--; }
  };
  const solve = (s, k) => {
    const a = s.split(''), b = s.split('');
    for (let t = 0; t < k; t++) nextPerm(b);
    let ans = 0;
    for (let i = 0; i < a.length; i++) {
      let j = i;
      while (a[j] !== b[i]) j++;
      while (j > i) { [a[j], a[j - 1]] = [a[j - 1], a[j]]; j--; ans++; }
    }
    return String(ans);
  };
  const cases = [['5489355142', 4], ['11112', 4], ['00123', 1]];
  for (let i = 0; i < 17; i++) cases.push(['123456', 1 + rnd(10)]);
  const rs = {
    python: `import sys\nd=sys.stdin.read().split();s=list(d[0]);k=int(d[1]);b=list(s);n=len(s)\nfor _ in range(k):\n    i=n-2\n    while b[i]>=b[i+1]:i-=1\n    j=n-1\n    while b[j]<=b[i]:j-=1\n    b[i],b[j]=b[j],b[i];b[i+1:]=reversed(b[i+1:])\nans=0\nfor i in range(n):\n    j=i\n    while s[j]!=b[i]:j+=1\n    while j>i:s[j],s[j-1]=s[j-1],s[j];j-=1;ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]s=sc.next().toCharArray(),b=s.clone();int k=sc.nextInt(),n=s.length;while(k-->0){int i=n-2;while(b[i]>=b[i+1])i--;int j=n-1;while(b[j]<=b[i])j--;char t=b[i];b[i]=b[j];b[j]=t;for(int l=i+1,r=n-1;l<r;l++,r--){t=b[l];b[l]=b[r];b[r]=t;}}int ans=0;for(int i=0;i<n;i++){int j=i;while(s[j]!=b[i])j++;while(j>i){char t=s[j];s[j]=s[j-1];s[j-1]=t;j--;ans++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;int k;if(!(cin>>s>>k))return 0;string b=s;while(k--)next_permutation(b.begin(),b.end());int ans=0;for(size_t i=0;i<s.size();i++){size_t j=i;while(s[j]!=b[i])j++;while(j>i){swap(s[j],s[j-1]);j--;ans++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[1005],b[1005];\nint main(void){int k;if(scanf("%1000s%d",s,&k)!=2)return 0;strcpy(b,s);int n=strlen(s);while(k--){int i=n-2;while(b[i]>=b[i+1])i--;int j=n-1;while(b[j]<=b[i])j--;char t=b[i];b[i]=b[j];b[j]=t;for(int l=i+1,r=n-1;l<r;l++,r--){t=b[l];b[l]=b[r];b[r]=t;}}int ans=0;for(int i=0;i<n;i++){int j=i;while(s[j]!=b[i])j++;while(j>i){char t=s[j];s[j]=s[j-1];s[j-1]=t;j--;ans++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-adjacent-swaps-to-reach-the-kth-smallest-number', title: 'Minimum Adjacent Swaps to Reach the Kth Smallest Number',
    description: 'Return the minimum adjacent digit swaps to transform num into its k-th next permutation.',
    inputFormat: 'Line 1: num. Line 2: k.', outputFormat: 'Single integer.', constraints: '2 <= num.length <= 1000\n1 <= k <= 1000',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(k)', 'range(k-1)'),
      java: rs.java.replace('k-->0', '--k>0'),
      cpp: rs.cpp.replace('k--', '--k'),
      c: rs.c.replace('k--', '--k'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['2 adjacent swaps reach the 4th permutation.', '4 swaps for "11112".'],
  }));
}

// 19. minimum-amount-of-time-to-fill-cups
{
  const solve = (a) => String(Math.max(Math.max(...a), Math.ceil((a[0] + a[1] + a[2]) / 2)));
  const cases = [[1, 4, 2], [5, 4, 4], [5, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 16; i++) cases.push([rnd(30), rnd(30), rnd(30)]);
  const rs = {
    python: `import sys\na=list(map(int,sys.stdin.read().split()))[1:4]\nprint(max(max(a),(sum(a)+1)//2))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);sc.nextInt();int a=sc.nextInt(),b=sc.nextInt(),c=sc.nextInt();System.out.println(Math.max(Math.max(a,Math.max(b,c)),(a+b+c+1)/2));}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,a,b,c;if(!(cin>>n>>a>>b>>c))return 0;cout<<max({a,b,c,(a+b+c+1)/2})<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,a,b,c;if(scanf("%d%d%d%d",&n,&a,&b,&c)!=4)return 0;int m=a>b?a:b;if(c>m)m=c;int h=(a+b+c+1)/2;printf("%d\\n",m>h?m:h);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-amount-of-time-to-fill-cups', title: 'Minimum Amount of Time to Fill Cups',
    description: 'Each second you can fill 2 cups of different types or 1 cup of any type. Return the minimum seconds to fill all 3 types.',
    inputFormat: 'Line 1: 3. Line 2: a b c.', outputFormat: 'Single integer.', constraints: '0 <= a, b, c <= 100',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(sum(a)+1)//2', 'sum(a)//2'),
      java: rs.java.replace('(a+b+c+1)/2', '(a+b+c)/2'),
      cpp: rs.cpp.replace('(a+b+c+1)/2', '(a+b+c)/2'),
      c: rs.c.replace('(a+b+c+1)/2', '(a+b+c)/2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `3\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['4 seconds needed for [1,4,2].', '7 seconds needed for [5,4,4].'],
  }));
}

// 20. minimum-average-difference
{
  const solve = (a) => {
    const n = a.length, tot = a.reduce((x, y) => x + y, 0);
    let p = 0, best = 1e18, bi = 0;
    for (let i = 0; i < n; i++) {
      p += a[i];
      const l = Math.floor(p / (i + 1));
      const r = i === n - 1 ? 0 : Math.floor((tot - p) / (n - 1 - i));
      const d = Math.abs(l - r);
      if (d < best) { best = d; bi = i; }
    }
    return String(bi);
  };
  const cases = [[2, 5, 3, 9, 5, 3], [0], [4, 2, 0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];tot=sum(a);p=0;best=10**18;bi=0\nfor i,x in enumerate(a):\n    p+=x;l=p//(i+1);r=0 if i==n-1 else (tot-p)//(n-1-i)\n    if abs(l-r)<best:best=abs(l-r);bi=i\nprint(bi)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];long tot=0;for(int i=0;i<n;i++){a[i]=sc.nextLong();tot+=a[i];}long p=0,best=Long.MAX_VALUE;int bi=0;for(int i=0;i<n;i++){p+=a[i];long l=p/(i+1),r=(i==n-1)?0:(tot-p)/(n-1-i),d=Math.abs(l-r);if(d<best){best=d;bi=i;}}System.out.println(bi);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);long long tot=0;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}long long p=0,best=4e18;int bi=0;for(int i=0;i<n;i++){p+=a[i];long long l=p/(i+1),r=(i==n-1)?0:(tot-p)/(n-1-i),d=llabs(l-r);if(d<best){best=d;bi=i;}}cout<<bi<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long tot=0;for(int i=0;i<n;i++){scanf("%lld",a+i);tot+=a[i];}long long p=0,best=4000000000000000000LL;int bi=0;for(int i=0;i<n;i++){p+=a[i];long long l=p/(i+1),r=(i==n-1)?0:(tot-p)/(n-1-i),d=llabs(l-r);if(d<best){best=d;bi=i;}}printf("%d\\n",bi);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-average-difference', title: 'Minimum Average Difference',
    description: 'Return the smallest index i minimizing |floor(avg(nums[0..i])) - floor(avg(nums[i+1..n-1]))| (right avg is 0 when i == n-1).',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<best:', '<=best:'),
      java: rs.java.replace('d<best', 'd<=best'),
      cpp: rs.cpp.replace('d<best', 'd<=best'),
      c: rs.c.replace('d<best', 'd<=best'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Index 3 has minimum average difference 0.', 'Single element -> index 0.'],
  }));
}

// 21. minimum-consecutive-cards-to-pick-up
{
  const solve = (a) => {
    const last = new Map();
    let ans = 1e9;
    for (let i = 0; i < a.length; i++) {
      if (last.has(a[i])) ans = Math.min(ans, i - last.get(a[i]) + 1);
      last.set(a[i], i);
    }
    return String(ans === 1e9 ? -1 : ans);
  };
  const cases = [[3, 4, 2, 3, 4, 7], [1, 0, 5, 3], [7, 7]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];last={};ans=10**9\nfor i,x in enumerate(a):\n    if x in last:ans=min(ans,i-last[x]+1)\n    last[x]=i\nprint(-1 if ans==10**9 else ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>last=new HashMap<>();int ans=Integer.MAX_VALUE;for(int i=0;i<n;i++){int x=sc.nextInt();if(last.containsKey(x))ans=Math.min(ans,i-last.get(x)+1);last.put(x,i);}System.out.println(ans==Integer.MAX_VALUE?-1:ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>last;int ans=1e9;for(int i=0;i<n;i++){int x;cin>>x;if(last.count(x))ans=min(ans,i-last[x]+1);last[x]=i;}cout<<(ans==1000000000?-1:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint last[1000005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<=1000000;i++)last[i]=-1;int ans=1000000000;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(last[x]!=-1&&i-last[x]+1<ans)ans=i-last[x]+1;last[x]=i;}printf("%d\\n",ans==1000000000?-1:ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-consecutive-cards-to-pick-up', title: 'Minimum Consecutive Cards to Pick Up',
    description: 'Return the minimum number of consecutive cards to pick up to have a matching pair, or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: cards.', outputFormat: 'Single integer.', constraints: '1 <= cards.length <= 10^5\n0 <= cards[i] <= 10^6',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i-last[x]+1', 'i-last[x]'),
      java: rs.java.replace('i-last.get(x)+1', 'i-last.get(x)'),
      cpp: rs.cpp.replace('i-last[x]+1', 'i-last[x]'),
      c: rs.c.replace('ans=i-last[x]+1', 'ans=i-last[x]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[3,4,2,3] has length 4.', 'All distinct -> -1.'],
  }));
}

// 22. minimum-deletions-to-make-array-beautiful
{
  const solve = (a) => {
    let del = 0, len = 0, prev = -1;
    for (const x of a) {
      if (len % 2 === 1 && x === prev) del++;
      else { prev = x; len++; }
    }
    if (len % 2 === 1) del++;
    return String(del);
  };
  const cases = [[1, 1, 2, 3, 5], [1, 1, 2, 2, 3, 3], [1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(6)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];dl=ln=0;pv=-1\nfor x in a:\n    if ln%2 and x==pv:dl+=1\n    else:pv=x;ln+=1\nprint(dl+(ln%2))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),dl=0,ln=0,pv=-1;for(int i=0;i<n;i++){int x=sc.nextInt();if(ln%2==1&&x==pv)dl++;else{pv=x;ln++;}}System.out.println(dl+ln%2);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,dl=0,ln=0,pv=-1;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(ln%2&&x==pv)dl++;else{pv=x;ln++;}}cout<<dl+ln%2<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,dl=0,ln=0,pv=-1;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(ln%2&&x==pv)dl++;else{pv=x;ln++;}}printf("%d\\n",dl+ln%2);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-deletions-to-make-array-beautiful', title: 'Minimum Deletions to Make Array Beautiful',
    description: 'Delete the minimum elements so the remaining array has even length and nums[2*i] != nums[2*i+1] for all i.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dl+(ln%2)', 'dl'),
      java: rs.java.replace('dl+ln%2', 'dl'),
      cpp: rs.cpp.replace('dl+ln%2', 'dl'),
      c: rs.c.replace('dl+ln%2', 'dl'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Delete 1 element to get [1,2,3,5].', 'Delete 2 elements to get [1,2,3,3]? Wait [1,1,2,2,3,3] -> delete 1 and 3 -> [1,2,3] -> delete 1 -> 2.'],
  }));
}

// 23. minimum-deletions-to-make-array-divisible
{
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (nums, div) => {
    let g = 0;
    for (const x of div) g = gcd(g, x);
    const s = [...nums].sort((a, b) => a - b);
    for (let i = 0; i < s.length; i++) if (g % s[i] === 0) return String(i);
    return '-1';
  };
  const cases = [[[2, 3, 2, 4, 3], [9, 6, 9, 3, 15]], [[4, 3, 6], [8, 2, 6, 10]], [[5, 7], [12, 18]]];
  for (let i = 0; i < 17; i++) {
    const f = 2 + rnd(6);
    cases.push([Array.from({ length: 2 + rnd(8) }, () => 1 + rnd(15)), Array.from({ length: 2 + rnd(6) }, () => f * (1 + rnd(8)))]);
  }
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);m=d[1+n];g=0\nfor x in d[2+n:2+n+m]:g=math.gcd(g,x)\nfor i,x in enumerate(a):\n    if g%x==0:print(i);sys.exit(0)\nprint(-1)\n`,
    java: `import java.util.*;\npublic class Solution{static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int m=sc.nextInt(),g=0;for(int i=0;i<m;i++)g=gcd(g,sc.nextInt());Arrays.sort(a);for(int i=0;i<n;i++)if(g%a[i]==0){System.out.println(i);return;}System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;int g=0;for(int i=0;i<m;i++){int x;cin>>x;g=gcd(g,x);}sort(a.begin(),a.end());for(int i=0;i<n;i++)if(g%a[i]==0){cout<<i<<"\\n";return 0;}cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint gcd(int x,int y){return y==0?x:gcd(y,x%y);}\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,m,g=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<m;i++){int x;scanf("%d",&x);g=gcd(g,x);}qsort(a,n,sizeof(int),cmp);for(int i=0;i<n;i++)if(g%a[i]==0){printf("%d\\n",i);return 0;}puts("-1");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-deletions-to-make-array-divisible', title: 'Minimum Deletions to Make Array Divisible',
    description: 'Delete the minimum elements from nums so the smallest remaining element divides every element of numsDivide, or return -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: m. Line 4: numsDivide.', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 10^5\n1 <= val <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['sorting-decisions'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(-1)', 'print(n)'),
      java: rs.java.replace('println(-1)', 'println(n)'),
      cpp: rs.cpp.replace('cout<<-1', 'cout<<n'),
      c: rs.c.replace('puts("-1")', 'printf("%d\\n",n)'),
    },
    pairs: cases, makeCase: ([a, d]) => ({ input: `${a.length}\n${a.join(' ')}\n${d.length}\n${d.join(' ')}\n`, output: solve(a, d) }),
    explanations: ['Delete two 2s so 3 divides gcd(9,6,9,3,15)=3.', 'No element divides gcd(8,2,6,10)=2 -> -1.'],
  }));
}

// 24. minimum-deletions-to-make-character-frequencies-unique
{
  const solve = (s) => {
    const cnt = Array(26).fill(0);
    for (const c of s) cnt[c.charCodeAt(0) - 97]++;
    const used = new Set();
    let del = 0;
    for (let f of cnt) {
      while (f > 0 && used.has(f)) { f--; del++; }
      if (f > 0) used.add(f);
    }
    return String(del);
  };
  const cases = ['aab', 'aaabbbcc', 'ceabaacb', 'abc'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(18) }, () => String.fromCharCode(97 + rnd(5))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();cnt=[s.count(chr(97+i)) for i in range(26)];used=set();ans=0\nfor f in cnt:\n    while f>0 and f in used:f-=1;ans+=1\n    if f>0:used.add(f)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]cnt=new int[26];for(int i=0;i<s.length();i++)cnt[s.charAt(i)-'a']++;Set<Integer>u=new HashSet<>();int ans=0;for(int f:cnt){while(f>0&&!u.add(f)){f--;ans++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int cnt[26]={0};for(char c:s)cnt[c-'a']++;unordered_set<int>u;int ans=0;for(int f:cnt){while(f>0&&!u.insert(f).second){f--;ans++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nchar s[100005];\nint cmp(const void*a,const void*b){return *(int*)b-*(int*)a;}\nint main(void){if(scanf("%100000s",s)!=1)return 0;int cnt[26]={0};for(int i=0;s[i];i++)cnt[s[i]-'a']++;qsort(cnt,26,sizeof(int),cmp);int ans=0,lim=1000000;for(int i=0;i<26&&cnt[i]>0;i++){if(cnt[i]>lim){ans+=cnt[i]-lim;cnt[i]=lim;}lim=cnt[i]>0?cnt[i]-1:0;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-deletions-to-make-character-frequencies-unique', title: 'Minimum Deletions to Make Character Frequencies Unique',
    description: 'Delete the minimum number of characters so no two different characters have the same positive frequency.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('while f>0', 'if f>0'),
      java: rs.java.replace('while(f>0', 'if(f>0'),
      cpp: rs.cpp.replace('while(f>0', 'if(f>0'),
      c: rs.c.replace('lim=cnt[i]>0?cnt[i]-1:0;', 'lim=cnt[i];'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"aab" already has unique frequencies 2 and 1.', 'Delete 2 "b"s -> frequencies 3, 2, 1.'],
  }));
}

// 25. minimum-difference-between-highest-and-lowest-of-k-scores
{
  const solve = (a, k) => {
    const s = [...a].sort((x, y) => x - y);
    let ans = 1e9;
    for (let i = 0; i + k <= s.length; i++) ans = Math.min(ans, s[i + k - 1] - s[i]);
    return String(ans);
  };
  const cases = [[[90], 1], [[9, 4, 1, 7], 2], [[1, 5, 9, 13], 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => rnd(50)), 1 + rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);k=d[1+n]\nprint(min(a[i+k-1]-a[i] for i in range(n-k+1)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Arrays.sort(a);int ans=Integer.MAX_VALUE;for(int i=0;i+k<=n;i++)ans=Math.min(ans,a[i+k-1]-a[i]);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;sort(a.begin(),a.end());int ans=1e9;for(int i=0;i+k<=n;i++)ans=min(ans,a[i+k-1]-a[i]);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[1005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);qsort(a,n,sizeof(int),cmp);int ans=1000000000;for(int i=0;i+k<=n;i++)if(a[i+k-1]-a[i]<ans)ans=a[i+k-1]-a[i];printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14F.push(buildIntSpec({
    slug: 'minimum-difference-between-highest-and-lowest-of-k-scores', title: 'Minimum Difference Between Highest and Lowest of K Scores',
    description: 'Pick k scores from nums to minimize max - min among the k chosen scores.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= k <= nums.length <= 1000\n0 <= nums[i] <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', patternIds: ['sorting-decisions'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i+k-1]-a[i]', 'a[i+k-1]+a[i]'),
      java: rs.java.replace('a[i+k-1]-a[i]', 'a[i+k-1]+a[i]'),
      cpp: rs.cpp.replace('a[i+k-1]-a[i]', 'a[i+k-1]+a[i]'),
      c: rs.c.replace('a[i+k-1]-a[i]', 'a[i+k-1]+a[i]'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Only 1 score -> 0.', 'Pick [7, 9] -> diff 2.'],
  }));
}

const intermediateLegacyRepairBatch14FRetry = intermediateLegacyRepairBatch14F.filter(q =>
  ['minimum-adjacent-swaps-for-k-consecutive-ones', 'minimum-consecutive-cards-to-pick-up'].includes(q.slug)
);

module.exports = { intermediateLegacyRepairBatch14F, intermediateLegacyRepairBatch14FRetry, buildIntSpec };
