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
  hints = ['Use a greedy heap, monotonic stack, prefix sum, or sliding window.', 'Watch 64-bit integer overflow and boundary cases.'],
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
    originReference: `batches/intermediateLegacyRepairBatch14D.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch14D.v1.js#${slug}`,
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

let seed = 14042026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch14D = [];

// 1. earliest-second-to-mark-indices-ii
{
  const solve = (nums, ch) => {
    const n = nums.length, m = ch.length;
    const tot = nums.reduce((a, b) => a + b, 0) + n;
    const ok = (T) => {
      const first = new Map();
      for (let s = 0; s < T; s++) {
        const idx = ch[s] - 1;
        if (nums[idx] > 0 && !first.has(idx)) first.set(idx, s);
      }
      const heap = [];
      let avail = 0;
      for (let s = T - 1; s >= 0; s--) {
        const idx = ch[s] - 1;
        if (first.get(idx) === s) {
          heap.push(nums[idx]);
          heap.sort((a, b) => a - b);
          if (heap.length > avail) { heap.shift(); avail++; }
        } else avail++;
      }
      let saved = 0;
      for (const v of heap) saved += v - 1;
      return tot - saved <= T;
    };
    let lo = 1, hi = m, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (ok(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;
    }
    return String(ans);
  };
  const cases = [
    [[3, 2, 3], [1, 3, 2, 2, 2, 2, 3]],
    [[0, 0, 1, 2], [1, 2, 1, 2, 1, 2, 1, 2]],
    [[1, 2, 3], [1, 2, 3]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(6), m = 4 + rnd(12);
    cases.push([
      Array.from({ length: n }, () => rnd(5)),
      Array.from({ length: m }, () => 1 + rnd(n)),
    ]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];nums=d[1:1+n];m=d[1+n];ch=d[2+n:2+n+m]\ntot=sum(nums)+n\ndef ok(T):\n    first={}\n    for s in range(T):\n        idx=ch[s]-1\n        if nums[idx]>0 and idx not in first:first[idx]=s\n    h=[];avail=0\n    for s in range(T-1,-1,-1):\n        idx=ch[s]-1\n        if first.get(idx)==s:\n            heapq.heappush(h,nums[idx])\n            if len(h)>avail:heapq.heappop(h);avail+=1\n        else:avail+=1\n    return tot-sum(v-1 for v in h)<=T\nlo,hi,ans=1,m,-1\nwhile lo<=hi:\n    mid=(lo+hi)//2\n    if ok(mid):ans=mid;hi=mid-1\n    else:lo=mid+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n,m;static long[]nums;static int[]ch;static long tot;\n    static boolean ok(int T){\n        int[]first=new int[n];Arrays.fill(first,-1);\n        for(int s=0;s<T;s++){int idx=ch[s]-1;if(nums[idx]>0&&first[idx]==-1)first[idx]=s;}\n        PriorityQueue<Long>pq=new PriorityQueue<>();int avail=0;\n        for(int s=T-1;s>=0;s--){int idx=ch[s]-1;if(first[idx]==s){pq.add(nums[idx]);if(pq.size()>avail){pq.poll();avail++;}}else avail++;}\n        long saved=0;for(long v:pq)saved+=v-1;\n        return tot-saved<=T;\n    }\n    public static void main(String[]z){\n        Scanner sc=new Scanner(System.in);n=sc.nextInt();nums=new long[n];tot=n;\n        for(int i=0;i<n;i++){nums[i]=sc.nextLong();tot+=nums[i];}\n        m=sc.nextInt();ch=new int[m];for(int i=0;i<m;i++)ch[i]=sc.nextInt();\n        int lo=1,hi=m,ans=-1;\n        while(lo<=hi){int mid=(lo+hi)>>>1;if(ok(mid)){ans=mid;hi=mid-1;}else lo=mid+1;}\n        System.out.println(ans);\n    }\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){\n    ios::sync_with_stdio(false);cin.tie(nullptr);\n    int n,m;if(!(cin>>n))return 0;\n    vector<long long>nums(n);long long tot=n;\n    for(int i=0;i<n;i++){cin>>nums[i];tot+=nums[i];}\n    cin>>m;vector<int>ch(m);for(int i=0;i<m;i++)cin>>ch[i];\n    auto ok=[&](int T){\n        vector<int>first(n,-1);\n        for(int s=0;s<T;s++){int idx=ch[s]-1;if(nums[idx]>0&&first[idx]==-1)first[idx]=s;}\n        priority_queue<long long,vector<long long>,greater<long long>>pq;int avail=0;\n        for(int s=T-1;s>=0;s--){int idx=ch[s]-1;if(first[idx]==s){pq.push(nums[idx]);if((int)pq.size()>avail){pq.pop();avail++;}}else avail++;}\n        long long saved=0;while(!pq.empty()){saved+=pq.top()-1;pq.pop();}\n        return tot-saved<=T;\n    };\n    int lo=1,hi=m,ans=-1;\n    while(lo<=hi){int mid=lo+(hi-lo)/2;if(ok(mid)){ans=mid;hi=mid-1;}else lo=mid+1;}\n    cout<<ans<<"\\n";return 0;\n}\n`,
    c: `#include <stdio.h>\nint n,m,ch[5005],fst[5005];\nlong long nums[5005],hp[5005],tot;\nint hsz;\nvoid hpush(long long v){int i=hsz++;hp[i]=v;while(i>0){int p=(i-1)/2;if(hp[p]<=hp[i])break;long long t=hp[p];hp[p]=hp[i];hp[i]=t;i=p;}}\nvoid hpop(void){hp[0]=hp[--hsz];int i=0;while(1){int l=2*i+1,r=2*i+2,m=i;if(l<hsz&&hp[l]<hp[m])m=l;if(r<hsz&&hp[r]<hp[m])m=r;if(m==i)break;long long t=hp[m];hp[m]=hp[i];hp[i]=t;i=m;}}\nint ok(int T){\n    for(int i=0;i<n;i++)fst[i]=-1;\n    for(int s=0;s<T;s++){int idx=ch[s]-1;if(nums[idx]>0&&fst[idx]==-1)fst[idx]=s;}\n    hsz=0;int avail=0;\n    for(int s=T-1;s>=0;s--){int idx=ch[s]-1;if(fst[idx]==s){hpush(nums[idx]);if(hsz>avail){hpop();avail++;}}else avail++;}\n    long long saved=0;for(int i=0;i<hsz;i++)saved+=hp[i]-1;\n    return tot-saved<=T;\n}\nint main(void){\n    if(scanf("%d",&n)!=1)return 0;\n    tot=n;for(int i=0;i<n;i++){scanf("%lld",nums+i);tot+=nums[i];}\n    scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",ch+i);\n    int lo=1,hi=m,ans=-1;\n    while(lo<=hi){int mid=(lo+hi)/2;if(ok(mid)){ans=mid;hi=mid-1;}else lo=mid+1;}\n    printf("%d\\n",ans);return 0;\n}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'earliest-second-to-mark-indices-ii', title: 'Earliest Second to Mark Indices II',
    description: 'Given 1-indexed arrays nums (length n) and changeIndices (length m), each second you can decrement any element, set nums[changeIndices[s]] = 0, or mark an index whose value is 0. Return the earliest second all indices can be marked, or -1.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: m. Line 4: m integers (changeIndices).', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 5000\n0 <= nums[i] <= 10^9\n1 <= changeIndices[i] <= n',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v-1 for v in h', 'v for v in h'),
      java: rs.java.replace('saved+=v-1', 'saved+=v'),
      cpp: rs.cpp.replace('saved+=pq.top()-1', 'saved+=pq.top()'),
      c: rs.c.replace('saved+=hp[i]-1', 'saved+=hp[i]'),
    },
    pairs: cases, makeCase: ([a, c]) => ({ input: `${a.length}\n${a.join(' ')}\n${c.length}\n${c.join(' ')}\n`, output: solve(a, c) }),
    explanations: ['Quick-set all 3 indices in seconds 1..3 and mark in 4..6.', 'Decrement and mark within 7 seconds.'],
  }));
}

// 2. find-a-good-subset-of-the-matrix
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const first = Array(1 << n).fill(-1);
    for (let r = 0; r < m; r++) {
      let mask = 0;
      for (let c = 0; c < n; c++) if (g[r][c]) mask |= 1 << c;
      if (mask === 0) return String(r);
      if (first[mask] === -1) first[mask] = r;
    }
    for (let a = 0; a < 1 << n; a++) if (first[a] !== -1) {
      for (let b = a + 1; b < 1 << n; b++) if (first[b] !== -1 && (a & b) === 0) {
        const x = first[a], y = first[b];
        return x < y ? `${x} ${y}` : `${y} ${x}`;
      }
    }
    return '-1';
  };
  const cases = [[[0, 1, 1, 0], [0, 0, 0, 1], [1, 1, 1, 1]], [[0]], [[1, 1, 1], [1, 1, 1]], [[1, 1, 0], [1, 0, 1]]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(8), n = 1 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];idx=2;fst={}\nfor r in range(m):\n    mask=0\n    for c in range(n):\n        if d[idx+c]:mask|=1<<c\n    idx+=n\n    if mask==0:print(r);sys.exit(0)\n    if mask not in fst:fst[mask]=r\nms=sorted(fst)\nfor i in range(len(ms)):\n    for j in range(i+1,len(ms)):\n        if (ms[i]&ms[j])==0:\n            a,b=fst[ms[i]],fst[ms[j]]\n            print(min(a,b),max(a,b));sys.exit(0)\nprint(-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[]fst=new int[1<<n];Arrays.fill(fst,-1);for(int r=0;r<m;r++){int mask=0;for(int c=0;c<n;c++)if(sc.nextInt()==1)mask|=1<<c;if(mask==0){System.out.println(r);return;}if(fst[mask]==-1)fst[mask]=r;}for(int a=0;a<(1<<n);a++)if(fst[a]!=-1)for(int b=a+1;b<(1<<n);b++)if(fst[b]!=-1&&(a&b)==0){int x=fst[a],y=fst[b];System.out.println(Math.min(x,y)+" "+Math.max(x,y));return;}System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<int>fst(1<<n,-1);for(int r=0;r<m;r++){int mask=0;for(int c=0;c<n;c++){int v;cin>>v;if(v)mask|=1<<c;}if(mask==0){cout<<r<<"\\n";return 0;}if(fst[mask]==-1)fst[mask]=r;}for(int a=0;a<(1<<n);a++)if(fst[a]!=-1)for(int b=a+1;b<(1<<n);b++)if(fst[b]!=-1&&(a&b)==0){cout<<min(fst[a],fst[b])<<' '<<max(fst[a],fst[b])<<"\\n";return 0;}cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int m,n,fst[32];if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<(1<<n);i++)fst[i]=-1;for(int r=0;r<m;r++){int mask=0,v;for(int c=0;c<n;c++){scanf("%d",&v);if(v)mask|=1<<c;}if(mask==0){printf("%d\\n",r);return 0;}if(fst[mask]==-1)fst[mask]=r;}for(int a=0;a<(1<<n);a++)if(fst[a]!=-1)for(int b=a+1;b<(1<<n);b++)if(fst[b]!=-1&&(a&b)==0){int x=fst[a],y=fst[b];printf("%d %d\\n",x<y?x:y,x<y?y:x);return 0;}puts("-1");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'find-a-good-subset-of-the-matrix', title: 'Find a Good Subset of the Matrix',
    description: 'Given an m x n binary matrix (n <= 5), find a non-empty subset of row indices where every column sum is at most half the subset size. Return the indices (one 0-row, or two disjoint rows, or -1 if none).',
    inputFormat: 'Line 1: m n. Next m lines: n bits (0 or 1).', outputFormat: 'Row index/indices in ascending order, or -1.', constraints: '1 <= m <= 10^4\n1 <= n <= 5',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', patternIds: ['bit-counting'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(ms[i]&ms[j])==0', '(ms[i]&ms[j])<=1'),
      java: rs.java.replace('(a&b)==0', '(a&b)<=1'),
      cpp: rs.cpp.replace('(a&b)==0', '(a&b)<=1'),
      c: rs.c.replace('(a&b)==0', '(a&b)<=1'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Rows 0 and 1 have column sums <= 1.', 'Row 0 is all zeros.'],
  }));
}

// 3. find-pattern-in-infinite-stream-i
{
  const solve = (st, pat) => {
    const s = st.join(''), p = pat.join('');
    return String(s.indexOf(p));
  };
  const cases = [[[1, 1, 1, 0, 1, 1, 1], [0, 1]], [[0, 0, 0, 0], [0]], [[1, 0, 1, 0, 1, 1], [1, 1]]];
  for (let i = 0; i < 17; i++) {
    const n = 8 + rnd(20), m = 2 + rnd(4);
    const st = Array.from({ length: n }, () => rnd(2));
    const pos = rnd(n - m + 1);
    cases.push([st, st.slice(pos, pos + m)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];s=d[1:1+n];m=d[1+n];p=d[2+n:2+n+m]\nfor i in range(n-m+1):\n    if s[i:i+m]==p:print(i);break\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]s=new int[n];for(int i=0;i<n;i++)s[i]=sc.nextInt();int m=sc.nextInt();int[]p=new int[m];for(int i=0;i<m;i++)p[i]=sc.nextInt();for(int i=0;i<=n-m;i++){boolean ok=true;for(int j=0;j<m;j++)if(s[i+j]!=p[j]){ok=false;break;}if(ok){System.out.println(i);return;}}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>s(n);for(int i=0;i<n;i++)cin>>s[i];cin>>m;vector<int>p(m);for(int i=0;i<m;i++)cin>>p[i];for(int i=0;i<=n-m;i++){bool ok=1;for(int j=0;j<m;j++)if(s[i+j]!=p[j]){ok=0;break;}if(ok){cout<<i<<"\\n";return 0;}}return 0;}\n`,
    c: `#include <stdio.h>\nint s[100005],p[105];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",s+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",p+i);for(int i=0;i<=n-m;i++){int ok=1;for(int j=0;j<m;j++)if(s[i+j]!=p[j]){ok=0;break;}if(ok){printf("%d\\n",i);return 0;}}return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'find-pattern-in-infinite-stream-i', title: 'Find Pattern in Infinite Stream I',
    description: 'Given a binary stream prefix of length n and a binary pattern of length m, return the 0-based index of the first occurrence of pattern in the stream.',
    inputFormat: 'Line 1: n. Line 2: n bits. Line 3: m. Line 4: m bits.', outputFormat: 'Single integer.', constraints: '1 <= m <= 100\n1 <= n <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(i)', 'print(i+1)'),
      java: rs.java.replace('println(i)', 'println(i+1)'),
      cpp: rs.cpp.replace('cout<<i', 'cout<<i+1'),
      c: rs.c.replace('printf("%d\\n",i)', 'printf("%d\\n",i+1)'),
    },
    pairs: cases, makeCase: ([st, pat]) => ({ input: `${st.length}\n${st.join(' ')}\n${pat.length}\n${pat.join(' ')}\n`, output: solve(st, pat) }),
    explanations: ['[0, 1] first appears at index 3.', '[0] appears at index 0.'],
  }));
}

// 4. find-valid-matrix-given-row-and-column-sums
{
  const solve = (rs0, cs0) => {
    const r = [...rs0], c = [...cs0], R = r.length, C = c.length;
    const out = [];
    for (let i = 0; i < R; i++) {
      const row = [];
      for (let j = 0; j < C; j++) {
        const v = Math.min(r[i], c[j]);
        row.push(v); r[i] -= v; c[j] -= v;
      }
      out.push(row.join(' '));
    }
    return out.join('\n');
  };
  const cases = [[[3, 8], [4, 7]], [[5, 7, 10], [8, 6, 8]], [[0], [0]]];
  for (let i = 0; i < 17; i++) {
    const R = 2 + rnd(4), C = 2 + rnd(4);
    const mat = Array.from({ length: R }, () => Array.from({ length: C }, () => rnd(10)));
    const rSum = mat.map(row => row.reduce((a, b) => a + b, 0));
    const cSum = Array.from({ length: C }, (_, j) => mat.reduce((a, row) => a + row[j], 0));
    cases.push([rSum, cSum]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nR=d[0];r=d[1:1+R];C=d[1+R];c=d[2+R:2+R+C]\nfor i in range(R):\n    row=[]\n    for j in range(C):\n        v=min(r[i],c[j]);row.append(str(v));r[i]-=v;c[j]-=v\n    print(' '.join(row))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int R=sc.nextInt();long[]r=new long[R];for(int i=0;i<R;i++)r[i]=sc.nextLong();int C=sc.nextInt();long[]c=new long[C];for(int j=0;j<C;j++)c[j]=sc.nextLong();StringBuilder sb=new StringBuilder();for(int i=0;i<R;i++){for(int j=0;j<C;j++){long v=Math.min(r[i],c[j]);r[i]-=v;c[j]-=v;if(j>0)sb.append(' ');sb.append(v);}sb.append('\\n');}System.out.print(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int R,C;if(!(cin>>R))return 0;vector<long long>r(R);for(int i=0;i<R;i++)cin>>r[i];cin>>C;vector<long long>c(C);for(int j=0;j<C;j++)cin>>c[j];for(int i=0;i<R;i++){for(int j=0;j<C;j++){long long v=min(r[i],c[j]);r[i]-=v;c[j]-=v;if(j)cout<<' ';cout<<v;}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nlong long r[505],c[505];\nint main(void){int R,C;if(scanf("%d",&R)!=1)return 0;for(int i=0;i<R;i++)scanf("%lld",r+i);scanf("%d",&C);for(int j=0;j<C;j++)scanf("%lld",c+j);for(int i=0;i<R;i++){for(int j=0;j<C;j++){long long v=r[i]<c[j]?r[i]:c[j];r[i]-=v;c[j]-=v;if(j)putchar(32);printf("%lld",v);}putchar(10);}return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'find-valid-matrix-given-row-and-column-sums', title: 'Find Valid Matrix Given Row and Column Sums',
    description: 'Given rowSum and colSum, construct the greedy non-negative matrix where each cell (i, j) in row-major order is assigned min(remainingRow[i], remainingCol[j]).',
    inputFormat: 'Line 1: R. Line 2: rowSum. Line 3: C. Line 4: colSum.', outputFormat: 'R lines of C space-separated integers.', constraints: '1 <= R, C <= 500\n0 <= rowSum[i], colSum[j] <= 10^8',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(r[i],c[j])', 'max(r[i],c[j])'),
      java: rs.java.replace('Math.min(r[i],c[j])', 'Math.max(r[i],c[j])'),
      cpp: rs.cpp.replace('min(r[i],c[j])', 'max(r[i],c[j])'),
      c: rs.c.replace('r[i]<c[j]?r[i]:c[j]', 'r[i]>c[j]?r[i]:c[j]'),
    },
    pairs: cases, makeCase: ([r, c]) => ({ input: `${r.length}\n${r.join(' ')}\n${c.length}\n${c.join(' ')}\n`, output: solve(r, c) }),
    explanations: ['Greedy row-major fill yields [[3,0],[1,7]].', 'Greedy row-major fill yields [[5,0,0],[3,4,0],[0,2,8]].'],
  }));
}

// 5. group-the-people-given-the-group-size-they-belong-to
{
  const solve = (gs) => {
    const mp = new Map(), groups = [];
    for (let i = 0; i < gs.length; i++) {
      const k = gs[i];
      if (!mp.has(k)) mp.set(k, []);
      mp.get(k).push(i);
      if (mp.get(k).length === k) { groups.push(mp.get(k)); mp.set(k, []); }
    }
    groups.sort((a, b) => a[0] - b[0]);
    return groups.map(g => g.join(' ')).join('\n');
  };
  const cases = [[3, 3, 3, 3, 3, 1, 3], [2, 1, 3, 3, 3, 2], [1, 1, 1]];
  for (let i = 0; i < 17; i++) {
    const arr = [];
    for (let g = 0; g < 1 + rnd(4); g++) {
      const sz = 1 + rnd(4);
      for (let k = 0; k < sz; k++) arr.push(sz);
    }
    for (let j = arr.length - 1; j > 0; j--) { const k = rnd(j + 1); [arr[j], arr[k]] = [arr[k], arr[j]]; }
    cases.push(arr);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];mp={};gs=[]\nfor i,k in enumerate(a):\n    mp.setdefault(k,[]).append(i)\n    if len(mp[k])==k:gs.append(mp.pop(k))\ngs.sort(key=lambda g:g[0])\nprint('\\n'.join(' '.join(map(str,g)) for g in gs))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,List<Integer>>mp=new HashMap<>();List<List<Integer>>gs=new ArrayList<>();for(int i=0;i<n;i++){int k=sc.nextInt();mp.computeIfAbsent(k,x->new ArrayList<>()).add(i);if(mp.get(k).size()==k){gs.add(mp.remove(k));}}gs.sort(Comparator.comparingInt(g->g.get(0)));StringBuilder sb=new StringBuilder();for(List<Integer>g:gs){for(int j=0;j<g.size();j++){if(j>0)sb.append(' ');sb.append(g.get(j));}sb.append('\\n');}System.out.print(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<vector<int>>bk(n+1),gs;for(int i=0;i<n;i++){int k;cin>>k;bk[k].push_back(i);if((int)bk[k].size()==k){gs.push_back(move(bk[k]));bk[k].clear();}}sort(gs.begin(),gs.end(),[](auto&a,auto&b){return a[0]<b[0];});for(auto&g:gs){for(size_t j=0;j<g.size();j++){if(j)cout<<' ';cout<<g[j];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint bk[505][505],bsz[505],gs[505][505],glen[505],ord[505],gc;\nint cmp(const void*a,const void*b){int x=*(int*)a,y=*(int*)b;return gs[x][0]-gs[y][0];}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int k;scanf("%d",&k);bk[k][bsz[k]++]=i;if(bsz[k]==k){for(int j=0;j<k;j++)gs[gc][j]=bk[k][j];glen[gc]=k;ord[gc]=gc;gc++;bsz[k]=0;}}qsort(ord,gc,sizeof(int),cmp);for(int i=0;i<gc;i++){int g=ord[i];for(int j=0;j<glen[g];j++){if(j)putchar(32);printf("%d",gs[g][j]);}putchar(10);}return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'group-the-people-given-the-group-size-they-belong-to', title: 'Group the People Given the Group Size They Belong To',
    description: 'Partition people 0..n-1 into groups of their required sizes (greedily flushing each size bucket when full) and print groups sorted by their smallest member ID.',
    inputFormat: 'Line 1: n. Line 2: n integers (groupSizes).', outputFormat: 'One group per line (space-separated IDs).', constraints: '1 <= n <= 500\n1 <= groupSizes[i] <= n',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('gs.sort(key=lambda g:g[0])', 'gs.sort(key=lambda g:-g[0])'),
      java: rs.java.replace('g.get(0)', '-g.get(0)'),
      cpp: rs.cpp.replace('a[0]<b[0]', 'a[0]>b[0]'),
      c: rs.c.replace('gs[x][0]-gs[y][0]', 'gs[y][0]-gs[x][0]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Buckets of size 3 and 1 sorted by first member.', 'Buckets of size 1, 2, and 3.'],
  }));
}

// 6. longest-absolute-file-path
{
  const solve = (raw) => {
    const lines = raw.split('\\n');
    const st = [0];
    let best = 0;
    for (const ln of lines) {
      let d = 0, i = 0;
      while (ln.startsWith('\\t', i)) { d++; i += 2; }
      const name = ln.slice(i);
      while (st.length > d + 1) st.pop();
      const cur = st[st.length - 1] + name.length + (d > 0 ? 1 : 0);
      st.push(cur);
      if (name.includes('.')) best = Math.max(best, cur);
    }
    return String(best);
  };
  const cases = [
    'dir\\n\\tsubdir1\\n\\tsubdir2\\n\\t\\tfile.ext',
    'dir\\n\\tsubdir1\\n\\t\\tfile1.ext\\n\\t\\tsubsubdir1\\n\\tsubdir2\\n\\t\\tsubsubdir2\\n\\t\\t\\tfile2.ext',
    'a',
    'file1.txt\\nfile2.txt\\nlongfile.txt',
  ];
  for (let i = 0; i < 16; i++) {
    const parts = ['root'];
    for (let d = 1; d <= 1 + rnd(3); d++) {
      parts.push('\\t'.repeat(d) + 'd' + i + '_' + d);
      if (rnd(2)) parts.push('\\t'.repeat(d + 1) + 'f' + rnd(99) + '.txt');
    }
    parts.push('\\tlast.c');
    cases.push(parts.join('\\n'));
  }
  const rs = {
    python: `import sys\nraw=sys.stdin.read().strip()\nst=[0];best=0\nfor ln in raw.split('\\\\n'):\n    d=0;i=0\n    while ln.startswith('\\\\t',i):d+=1;i+=2\n    name=ln[i:]\n    while len(st)>d+1:st.pop()\n    cur=st[-1]+len(name)+(1 if d>0 else 0)\n    st.append(cur)\n    if '.' in name:best=max(best,cur)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String raw=sc.nextLine().trim();String[]lines=raw.split("\\\\\\\\n");int[]st=new int[lines.length+2];int best=0;for(String ln:lines){int d=0,i=0;while(i+1<ln.length()&&ln.charAt(i)=='\\\\'&&ln.charAt(i+1)=='t'){d++;i+=2;}String nm=ln.substring(i);int cur=st[d]+nm.length()+(d>0?1:0);st[d+1]=cur;if(nm.indexOf('.')>=0&&cur>best)best=cur;}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string raw;if(!getline(cin,raw))return 0;vector<int>st(10005,0);int best=0;size_t pos=0;while(pos<=raw.size()){size_t nx=raw.find("\\\\n",pos);string ln=(nx==string::npos)?raw.substr(pos):raw.substr(pos,nx-pos);int d=0;size_t i=0;while(i+1<ln.size()&&ln[i]=='\\\\'&&ln[i+1]=='t'){d++;i+=2;}string nm=ln.substr(i);int cur=st[d]+(int)nm.size()+(d>0?1:0);st[d+1]=cur;if(nm.find('.')!=string::npos&&cur>best)best=cur;if(nx==string::npos)break;pos=nx+2;}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar raw[20005];int st[10005];\nint main(void){if(!fgets(raw,sizeof(raw),stdin))return 0;int n=strlen(raw);while(n>0&&(raw[n-1]=='\\n'||raw[n-1]=='\\r'))raw[--n]=0;int best=0,pos=0;while(pos<=n){char*nx=strstr(raw+pos,"\\\\n");int end=nx?(int)(nx-raw):n;int d=0,i=pos;while(i+1<end&&raw[i]=='\\\\'&&raw[i+1]=='t'){d++;i+=2;}int len=end-i,hasdot=0;for(int k=i;k<end;k++)if(raw[k]=='.')hasdot=1;int cur=st[d]+len+(d>0?1:0);st[d+1]=cur;if(hasdot&&cur>best)best=cur;if(!nx)break;pos=end+2;}printf("%d\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'longest-absolute-file-path', title: 'Longest Absolute File Path',
    description: 'Given a file system string with literal \\n and \\t escapes denoting lines and depth, return the length of the longest absolute path to a file (a name containing "."), or 0 if none.',
    inputFormat: 'Single line string with literal \\n and \\t.', outputFormat: 'Single integer.', constraints: '1 <= input.length <= 10^4',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(1 if d>0 else 0)', '0'),
      java: rs.java.replace('(d>0?1:0)', '0'),
      cpp: rs.cpp.replace('(d>0?1:0)', '0'),
      c: rs.c.replace('(d>0?1:0)', '0'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"dir/subdir2/file.ext" has length 20.', '"dir/subdir2/subsubdir2/file2.ext" has length 32.'],
  }));
}

// 7. longest-duplicate-substring
{
  const solve = (s) => {
    const n = s.length;
    let best = '';
    for (let len = n - 1; len >= 1; len--) {
      const seen = new Set();
      let found = '';
      for (let i = 0; i + len <= n; i++) {
        const sub = s.slice(i, i + len);
        if (seen.has(sub)) { found = sub; break; }
        seen.add(sub);
      }
      if (found) { best = found; break; }
    }
    return best || 'NONE';
  };
  const cases = ['banana', 'abcd', 'aaaaa', 'aabaaab'];
  for (let i = 0; i < 16; i++) {
    const n = 5 + rnd(12);
    cases.push(Array.from({ length: n }, () => String.fromCharCode(97 + rnd(4))).join(''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\nn=len(s);M1=10**9+7;M2=10**9+9;B=131\ndef chk(L):\n    if L==0:return 0\n    h1=h2=0;p1=pow(B,L,M1);p2=pow(B,L,M2)\n    for i in range(L):c=ord(s[i]);h1=(h1*B+c)%M1;h2=(h2*B+c)%M2\n    seen={(h1,h2)}\n    for i in range(L,n):\n        c1=ord(s[i]);c0=ord(s[i-L])\n        h1=(h1*B+c1-c0*p1)%M1;h2=(h2*B+c1-c0*p2)%M2\n        if (h1,h2) in seen:return i-L+1\n        seen.add((h1,h2))\n    return -1\nlo,hi,bl,bi=1,n-1,0,-1\nwhile lo<=hi:\n    mid=(lo+hi)//2;pos=chk(mid)\n    if pos!=-1:bl,bi,lo=mid,pos,mid+1\n    else:hi=mid-1\nprint(s[bi:bi+bl] if bl>0 else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static String s;static int n;static final long M1=1000000007L,M2=1000000009L,B=131L;\n    static int chk(int L){\n        long h1=0,h2=0,p1=1,p2=1;\n        for(int i=0;i<L;i++){h1=(h1*B+s.charAt(i))%M1;h2=(h2*B+s.charAt(i))%M2;p1=(p1*B)%M1;p2=(p2*B)%M2;}\n        HashSet<Long>seen=new HashSet<>();seen.add((h1<<32)|h2);\n        for(int i=L;i<n;i++){\n            h1=((h1*B+s.charAt(i)-s.charAt(i-L)*p1)%M1+M1)%M1;\n            h2=((h2*B+s.charAt(i)-s.charAt(i-L)*p2)%M2+M2)%M2;\n            long key=(h1<<32)|h2;if(!seen.add(key))return i-L+1;\n        }\n        return -1;\n    }\n    public static void main(String[]z){\n        Scanner sc=new Scanner(System.in);s=sc.next();n=s.length();\n        int lo=1,hi=n-1,bl=0,bi=-1;\n        while(lo<=hi){int mid=(lo+hi)>>>1;int p=chk(mid);if(p!=-1){bl=mid;bi=p;lo=mid+1;}else hi=mid-1;}\n        System.out.println(bl>0?s.substring(bi,bi+bl):"NONE");\n    }\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint main(){\n    string s;if(!(cin>>s))return 0;\n    int n=s.size();const long long M1=1000000007LL,M2=1000000009LL,B=131;\n    auto chk=[&](int L){\n        long long h1=0,h2=0,p1=1,p2=1;\n        for(int i=0;i<L;i++){h1=(h1*B+s[i])%M1;h2=(h2*B+s[i])%M2;p1=(p1*B)%M1;p2=(p2*B)%M2;}\n        unordered_set<unsigned long long>seen;seen.insert(((unsigned long long)h1<<32)|h2);\n        for(int i=L;i<n;i++){\n            h1=((h1*B+s[i]-s[i-L]*p1)%M1+M1)%M1;\n            h2=((h2*B+s[i]-s[i-L]*p2)%M2+M2)%M2;\n            unsigned long long k=((unsigned long long)h1<<32)|h2;\n            if(!seen.insert(k).second)return i-L+1;\n        }\n        return -1;\n    };\n    int lo=1,hi=n-1,bl=0,bi=-1;\n    while(lo<=hi){int mid=(lo+hi)/2,p=chk(mid);if(p!=-1){bl=mid;bi=p;lo=mid+1;}else hi=mid-1;}\n    cout<<(bl>0?s.substr(bi,bl):"NONE")<<"\\n";return 0;\n}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[30005];\nint main(void){\n    if(scanf("%30000s",s)!=1)return 0;\n    int n=strlen(s),bl=0,bi=-1;\n    for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){int k=0;while(j+k<n&&s[i+k]==s[j+k])k++;if(k>bl){bl=k;bi=i;}}\n    if(bl>0){for(int i=0;i<bl;i++)putchar(s[bi+i]);putchar(10);}else puts("NONE");return 0;\n}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'longest-duplicate-substring', title: 'Longest Duplicate Substring',
    description: 'Given a lowercase string s, return the first longest substring that appears at least twice (overlapping allowed), or NONE if no duplicate substring exists.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'Longest duplicate substring or NONE.', constraints: '2 <= s.length <= 3 * 10^4',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-1', 'n-2'),
      java: rs.java.replace('n-1', 'n-2'),
      cpp: rs.cpp.replace('n-1', 'n-2'),
      c: rs.c.replace('j=i+1', 'j=i+2'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"ana" appears twice in "banana".', 'No duplicate substring in "abcd" -> NONE.'],
  }));
}

// 8. longest-even-odd-subarray-with-threshold
{
  const solve = (a, th) => {
    let best = 0, cur = 0;
    for (let i = 0; i < a.length; i++) {
      if (a[i] > th) { cur = 0; continue; }
      if (cur > 0 && (a[i] % 2) !== (a[i - 1] % 2)) cur++;
      else cur = (a[i] % 2 === 0) ? 1 : 0;
      if (cur > best) best = cur;
    }
    return String(best);
  };
  const cases = [[[3, 2, 5, 4], 5], [[1, 2], 2], [[2, 3, 4, 5], 4], [[1, 3, 5], 5]];
  for (let i = 0; i < 16; i++) cases.push([Array.from({ length: 3 + rnd(15) }, () => 1 + rnd(20)), 3 + rnd(18)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];th=d[1+n];best=cur=0\nfor i,x in enumerate(a):\n    if x>th:cur=0\n    elif cur>0 and x%2!=a[i-1]%2:cur+=1\n    else:cur=1 if x%2==0 else 0\n    best=max(best,cur)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int th=sc.nextInt(),best=0,cur=0;for(int i=0;i<n;i++){if(a[i]>th)cur=0;else if(cur>0&&a[i]%2!=a[i-1]%2)cur++;else cur=(a[i]%2==0)?1:0;if(cur>best)best=cur;}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int th,best=0,cur=0;cin>>th;for(int i=0;i<n;i++){if(a[i]>th)cur=0;else if(cur>0&&a[i]%2!=a[i-1]%2)cur++;else cur=(a[i]%2==0)?1:0;if(cur>best)best=cur;}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n,th,best=0,cur=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&th);for(int i=0;i<n;i++){if(a[i]>th)cur=0;else if(cur>0&&a[i]%2!=a[i-1]%2)cur++;else cur=(a[i]%2==0)?1:0;if(cur>best)best=cur;}printf("%d\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'longest-even-odd-subarray-with-threshold', title: 'Longest Even Odd Subarray With Threshold',
    description: 'Find the longest subarray starting with an even number, alternating parities, and having all elements <= threshold.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: threshold.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 100\n1 <= nums[i], threshold <= 100',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1 if x%2==0 else 0', '1'),
      java: rs.java.replace('(a[i]%2==0)?1:0', '1'),
      cpp: rs.cpp.replace('(a[i]%2==0)?1:0', '1'),
      c: rs.c.replace('(a[i]%2==0)?1:0', '1'),
    },
    pairs: cases, makeCase: ([a, th]) => ({ input: `${a.length}\n${a.join(' ')}\n${th}\n`, output: solve(a, th) }),
    explanations: ['[2, 5, 4] has length 3.', '[2] has length 1.'],
  }));
}

// 9. longest-nice-substring
{
  const solve = (s) => {
    const go = (t) => {
      if (t.length < 2) return '';
      const st = new Set(t);
      for (let i = 0; i < t.length; i++) {
        const ch = t[i];
        if (!st.has(ch.toLowerCase()) || !st.has(ch.toUpperCase())) {
          const l = go(t.slice(0, i)), r = go(t.slice(i + 1));
          return l.length >= r.length ? l : r;
        }
      }
      return t;
    };
    return go(s) || 'NONE';
  };
  const cases = ['YazaAay', 'Bb', 'c', 'dDzeE'];
  const alpha = 'abABcdCD';
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 4 + rnd(16) }, () => alpha[rnd(alpha.length)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\ndef go(t):\n    st=set(t)\n    for i,c in enumerate(t):\n        if c.lower() not in st or c.upper() not in st:\n            l,r=go(t[:i]),go(t[i+1:])\n            return l if len(l)>=len(r) else r\n    return t\nprint(go(s) or 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static String go(String t){\n        if(t.length()<2)return "";\n        boolean[]lo=new boolean[26],hi=new boolean[26];\n        for(int i=0;i<t.length();i++){char c=t.charAt(i);if(c>='a')lo[c-'a']=true;else hi[c-'A']=true;}\n        for(int i=0;i<t.length();i++){char c=t.charAt(i);int k=Character.toLowerCase(c)-'a';if(!lo[k]||!hi[k]){String l=go(t.substring(0,i)),r=go(t.substring(i+1));return l.length()>=r.length()?l:r;}}\n        return t;\n    }\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);String res=go(sc.next());System.out.println(res.isEmpty()?"NONE":res);}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nstring go(string t){\n    if(t.size()<2)return "";\n    int lo[26]={0},hi[26]={0};\n    for(char c:t)if(c>='a')lo[c-'a']=1;else hi[c-'A']=1;\n    for(size_t i=0;i<t.size();i++){int k=(t[i]>='a'?t[i]-'a':t[i]-'A');if(!lo[k]||!hi[k]){string l=go(t.substr(0,i)),r=go(t.substr(i+1));return l.size()>=r.size()?l:r;}}\n    return t;\n}\nint main(){string s;if(!(cin>>s))return 0;string r=go(s);cout<<(r.empty()?"NONE":r)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[105];int bl,bi;\nvoid go(int l,int r){\n    if(r-l<2)return;\n    int lo[26]={0},hi[26]={0};\n    for(int i=l;i<r;i++)if(s[i]>='a')lo[s[i]-'a']=1;else hi[s[i]-'A']=1;\n    for(int i=l;i<r;i++){int k=s[i]>='a'?s[i]-'a':s[i]-'A';if(!lo[k]||!hi[k]){go(l,i);go(i+1,r);return;}}\n    if(r-l>bl||(r-l==bl&&l<bi)){bl=r-l;bi=l;}\n}\nint main(void){if(scanf("%100s",s)!=1)return 0;go(0,strlen(s));if(bl){for(int i=0;i<bl;i++)putchar(s[bi+i]);putchar(10);}else puts("NONE");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'longest-nice-substring', title: 'Longest Nice Substring',
    description: 'Return the earliest longest substring of s where every letter appears in both uppercase and lowercase, or NONE if none exists.',
    inputFormat: 'Single string s.', outputFormat: 'Longest nice substring or NONE.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(l)>=len(r)', 'len(l)>len(r)'),
      java: rs.java.replace('l.length()>=r.length()', 'l.length()>r.length()'),
      cpp: rs.cpp.replace('l.size()>=r.size()', 'l.size()>r.size()'),
      c: rs.c.replace('r-l==bl&&l<bi', 'r-l==bl&&l>bi'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"aAa" is the longest nice substring.', '"Bb" is already nice.'],
  }));
}

// 10. longest-subsequence-repeated-k-times
{
  const solve = (s, k) => {
    const cnt = Array(26).fill(0);
    for (const c of s) cnt[c.charCodeAt(0) - 97]++;
    const chars = [];
    for (let i = 25; i >= 0; i--) if (cnt[i] >= k) chars.push(String.fromCharCode(97 + i));
    const isSubK = (t) => {
      let j = 0, rep = 0;
      for (let i = 0; i < s.length; i++) {
        if (s[i] === t[j]) {
          j++;
          if (j === t.length) { rep++; j = 0; if (rep === k) return true; }
        }
      }
      return false;
    };
    const q = [''];
    let ans = '';
    while (q.length) {
      const cur = q.shift();
      for (const ch of chars) {
        const nxt = cur + ch;
        if (isSubK(nxt)) {
          if (nxt.length > ans.length || (nxt.length === ans.length && nxt > ans)) ans = nxt;
          q.push(nxt);
        }
      }
    }
    return ans || 'NONE';
  };
  const cases = [['letsleetcode', 2], ['bb', 2], ['ab', 2], ['babababa', 2]];
  for (let i = 0; i < 16; i++) {
    const n = 4 + rnd(14), k = 2 + rnd(2);
    cases.push([Array.from({ length: n }, () => String.fromCharCode(97 + rnd(4))).join(''), k]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=sys.stdin.read().split()\ns=d[0];k=int(d[1]);cnt=[0]*26\nfor c in s:cnt[ord(c)-97]+=1\nchs=[chr(97+i) for i in range(25,-1,-1) if cnt[i]>=k]\ndef ok(t):\n    j=0;rep=0;m=len(t)\n    for c in s:\n        if c==t[j]:\n            j+=1\n            if j==m:\n                rep+=1;j=0\n                if rep==k:return True\n    return False\nq=deque(['']);ans=''\nwhile q:\n    cur=q.popleft()\n    for c in chs:\n        nx=cur+c\n        if ok(nx):\n            if len(nx)>len(ans) or (len(nx)==len(ans) and nx>ans):ans=nx\n            q.append(nx)\nprint(ans or 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static String s;static int k;\n    static boolean ok(String t){int j=0,rep=0,m=t.length();for(int i=0;i<s.length();i++)if(s.charAt(i)==t.charAt(j)){j++;if(j==m){rep++;j=0;if(rep==k)return true;}}return false;}\n    public static void main(String[]z){\n        Scanner sc=new Scanner(System.in);s=sc.next();k=sc.nextInt();int[]cnt=new int[26];\n        for(int i=0;i<s.length();i++)cnt[s.charAt(i)-'a']++;\n        List<Character>chs=new ArrayList<>();for(int i=25;i>=0;i--)if(cnt[i]>=k)chs.add((char)('a'+i));\n        ArrayDeque<String>q=new ArrayDeque<>();q.add("");String ans="";\n        while(!q.isEmpty()){String cur=q.poll();for(char c:chs){String nx=cur+c;if(ok(nx)){if(nx.length()>ans.length()||(nx.length()==ans.length()&&nx.compareTo(ans)>0))ans=nx;q.add(nx);}}}\n        System.out.println(ans.isEmpty()?"NONE":ans);\n    }\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){\n    string s;int k;if(!(cin>>s>>k))return 0;\n    int cnt[26]={0};for(char c:s)cnt[c-'a']++;\n    string chs;for(int i=25;i>=0;i--)if(cnt[i]>=k)chs+=(char)('a'+i);\n    auto ok=[&](const string&t){size_t j=0;int rep=0;for(char c:s)if(c==t[j]){j++;if(j==t.size()){rep++;j=0;if(rep==k)return true;}}return false;};\n    queue<string>q;q.push("");string ans;\n    while(!q.empty()){string cur=q.front();q.pop();for(char c:chs){string nx=cur+c;if(ok(nx)){if(nx.size()>ans.size()||(nx.size()==ans.size()&&nx>ans))ans=nx;q.push(nx);}}}\n    cout<<(ans.empty()?"NONE":ans)<<"\\n";return 0;\n}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[2005],chs[30],ans[16],cur[16];int k,cn,al;\nint ok(const char*t,int m){int j=0,rep=0;for(int i=0;s[i];i++)if(s[i]==t[j]){j++;if(j==m){rep++;j=0;if(rep==k)return 1;}}return 0;}\nvoid dfs(int len){\n    if(len>al||(len==al&&strcmp(cur,ans)>0)){al=len;strcpy(ans,cur);}\n    if(len==7)return;\n    for(int i=0;i<cn;i++){cur[len]=chs[i];cur[len+1]=0;if(ok(cur,len+1))dfs(len+1);}\n    cur[len]=0;\n}\nint main(void){if(scanf("%2000s%d",s,&k)!=2)return 0;int cnt[26]={0};for(int i=0;s[i];i++)cnt[s[i]-'a']++;for(int i=25;i>=0;i--)if(cnt[i]>=k)chs[cn++]='a'+i;dfs(0);puts(al?ans:"NONE");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'longest-subsequence-repeated-k-times', title: 'Longest Subsequence Repeated k Times',
    description: 'Find the longest subsequence repeated k times in s (lexicographically largest on ties), or NONE if none exists.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Subsequence string or NONE.', constraints: '2 <= k <= 2000\n2 <= s.length < min(2001, k * 8)',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['graph-bfs'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(25,-1,-1)', 'range(26)').replace('and nx>ans', 'and nx<ans'),
      java: rs.java.replace('nx.compareTo(ans)>0', 'nx.compareTo(ans)<0'),
      cpp: rs.cpp.replace('nx>ans', 'nx<ans'),
      c: rs.c.replace('strcmp(cur,ans)>0', 'strcmp(cur,ans)<0'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['"let" is lexicographically largest of length 3 repeated 2 times.', '"b" repeated 2 times in "bb".'],
  }));
}

// 11. longest-substring-with-at-least-k-repeating-characters
{
  const solve = (s, k) => {
    const go = (t) => {
      if (t.length < k) return 0;
      const cnt = Array(26).fill(0);
      for (const c of t) cnt[c.charCodeAt(0) - 97]++;
      for (let i = 0; i < t.length; i++) {
        if (cnt[t.charCodeAt(i) - 97] < k) {
          return Math.max(go(t.slice(0, i)), go(t.slice(i + 1)));
        }
      }
      return t.length;
    };
    return String(go(s));
  };
  const cases = [['aaabb', 3], ['ababbc', 2], ['abc', 2]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 4 + rnd(20) }, () => String.fromCharCode(97 + rnd(4))).join(''), 2 + rnd(3)]);
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0];k=int(d[1])\ndef go(t):\n    if len(t)<k:return 0\n    for c in set(t):\n        if t.count(c)<k:return max(go(p) for p in t.split(c))\n    return len(t)\nprint(go(s))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int k;\n    static int go(String t){if(t.length()<k)return 0;int[]c=new int[26];for(int i=0;i<t.length();i++)c[t.charAt(i)-'a']++;for(int i=0;i<t.length();i++)if(c[t.charAt(i)-'a']<k)return Math.max(go(t.substring(0,i)),go(t.substring(i+1)));return t.length();}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();k=sc.nextInt();System.out.println(go(s));}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint k;\nint go(const string&t){if((int)t.size()<k)return 0;int c[26]={0};for(char ch:t)c[ch-'a']++;for(size_t i=0;i<t.size();i++)if(c[t[i]-'a']<k)return max(go(t.substr(0,i)),go(t.substr(i+1)));return t.size();}\nint main(){string s;if(!(cin>>s>>k))return 0;cout<<go(s)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[10005];int k;\nint go(int l,int r){if(r-l<k)return 0;int c[26]={0};for(int i=l;i<r;i++)c[s[i]-'a']++;for(int i=l;i<r;i++)if(c[s[i]-'a']<k){int a=go(l,i),b=go(i+1,r);return a>b?a:b;}return r-l;}\nint main(void){if(scanf("%10000s%d",s,&k)!=2)return 0;printf("%d\\n",go(0,strlen(s)));return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'longest-substring-with-at-least-k-repeating-characters', title: 'Longest Substring with At Least K Repeating Characters',
    description: 'Return the length of the longest substring of s such that every character in it appears at least k times.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^4\n1 <= k <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<k:', '<=k:'),
      java: rs.java.replace('<k)', '<=k)'),
      cpp: rs.cpp.replace('<k)', '<=k)'),
      c: rs.c.replace('<k)', '<=k)'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['"aaa" has length 3.', '"ababb" has length 5.'],
  }));
}

// 12. longest-well-performing-interval
{
  const solve = (h) => {
    const mp = new Map();
    let pref = 0, ans = 0;
    for (let i = 0; i < h.length; i++) {
      pref += h[i] > 8 ? 1 : -1;
      if (pref > 0) ans = i + 1;
      else {
        if (mp.has(pref - 1)) ans = Math.max(ans, i - mp.get(pref - 1));
        if (!mp.has(pref)) mp.set(pref, i);
      }
    }
    return String(ans);
  };
  const cases = [[9, 9, 6, 0, 6, 6, 9], [6, 6, 6], [6, 9, 9]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => rnd(16)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];h=d[1:1+n];mp={};p=ans=0\nfor i,x in enumerate(h):\n    p+=1 if x>8 else -1\n    if p>0:ans=i+1\n    else:\n        if p-1 in mp:ans=max(ans,i-mp[p-1])\n        if p not in mp:mp[p]=i\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();int p=0,ans=0;for(int i=0;i<n;i++){p+=sc.nextInt()>8?1:-1;if(p>0)ans=i+1;else{if(mp.containsKey(p-1))ans=Math.max(ans,i-mp.get(p-1));mp.putIfAbsent(p,i);}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;int p=0,ans=0;for(int i=0;i<n;i++){int x;cin>>x;p+=x>8?1:-1;if(p>0)ans=i+1;else{if(mp.count(p-1))ans=max(ans,i-mp[p-1]);if(!mp.count(p))mp[p]=i;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint fst[20005];\nint main(void){int n,p=0,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<=2*n+2;i++)fst[i]=-1;for(int i=0;i<n;i++){int x;scanf("%d",&x);p+=x>8?1:-1;if(p>0)ans=i+1;else{int idx=p-1+n+1;if(idx>=0&&fst[idx]!=-1&&i-fst[idx]>ans)ans=i-fst[idx];if(fst[p+n+1]==-1)fst[p+n+1]=i;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'longest-well-performing-interval', title: 'Longest Well-Performing Interval',
    description: 'A tiring day has hours > 8. Find the longest interval where strictly more days are tiring than non-tiring.',
    inputFormat: 'Line 1: n. Line 2: n integers (hours).', outputFormat: 'Single integer.', constraints: '1 <= hours.length <= 10^4\n0 <= hours[i] <= 16',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x>8', 'x>=8'),
      java: rs.java.replace('>8', '>=8'),
      cpp: rs.cpp.replace('x>8', 'x>=8'),
      c: rs.c.replace('x>8', 'x>=8'),
    },
    pairs: cases, makeCase: (h) => ({ input: `${h.length}\n${h.join(' ')}\n`, output: solve(h) }),
    explanations: ['[9, 9, 6] has 2 tiring days vs 1.', 'No tiring days -> 0.'],
  }));
}

// 13. make-k-subarray-sums-equal
{
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (arr, k) => {
    const n = arr.length, g = gcd(n, k);
    let ans = 0;
    for (let r = 0; r < g; r++) {
      const b = [];
      for (let i = r; i < n; i += g) b.push(arr[i]);
      b.sort((x, y) => x - y);
      const med = b[b.length >> 1];
      for (const v of b) ans += Math.abs(v - med);
    }
    return String(ans);
  };
  const cases = [[[1, 4, 1, 3], 2], [[2, 5, 5, 7], 3], [[1, 2, 3], 1]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(12), k = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), k]);
  }
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];g=math.gcd(n,k);ans=0\nfor r in range(g):\n    b=sorted(a[r::g]);m=b[len(b)//2]\n    ans+=sum(abs(x-m) for x in b)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();int k=sc.nextInt(),g=gcd(n,k);long ans=0;for(int r=0;r<g;r++){int sz=(n-r+g-1)/g;long[]b=new long[sz];for(int i=0;i<sz;i++)b[i]=a[r+i*g];Arrays.sort(b);long m=b[sz/2];for(long v:b)ans+=Math.abs(v-m);}System.out.println(ans);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\n#include <cstdlib>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>k;int g=gcd(n,k);long long ans=0;for(int r=0;r<g;r++){vector<long long>b;for(int i=r;i<n;i+=g)b.push_back(a[i]);sort(b.begin(),b.end());long long m=b[b.size()/2];for(long long v:b)ans+=llabs(v-m);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005],b[100005];\nint gcd(int x,int y){return y==0?x:gcd(y,x%y);}\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%d",&k);int g=gcd(n,k);long long ans=0;for(int r=0;r<g;r++){int sz=0;for(int i=r;i<n;i+=g)b[sz++]=a[i];qsort(b,sz,sizeof(long long),cmp);long long m=b[sz/2];for(int i=0;i<sz;i++)ans+=llabs(b[i]-m);}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'make-k-subarray-sums-equal', title: 'Make K-Subarray Sums Equal',
    description: 'Given a circular array arr and integer k, find the minimum operations (+/-1) so every subarray of length k has the same sum.',
    inputFormat: 'Line 1: n. Line 2: arr. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= k <= arr.length <= 10^5\n1 <= arr[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('math.gcd(n,k)', 'k'),
      java: rs.java.replace('gcd(n,k)', 'k'),
      cpp: rs.cpp.replace('gcd(n,k)', 'k'),
      c: rs.c.replace('gcd(n,k)', 'k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Increment index 1 -> [1,3,1,3] for 1 op.', 'All elements must equal -> median cost 5.'],
  }));
}

// 14. make-sum-divisible-by-p
{
  const solve = (nums, p) => {
    const rem = nums.reduce((a, b) => (a + b) % p, 0);
    if (rem === 0) return '0';
    const mp = new Map([[0, -1]]);
    let cur = 0, ans = nums.length;
    for (let i = 0; i < nums.length; i++) {
      cur = (cur + nums[i]) % p;
      const need = (cur - rem + p) % p;
      if (mp.has(need)) ans = Math.min(ans, i - mp.get(need));
      mp.set(cur, i);
    }
    return String(ans < nums.length ? ans : -1);
  };
  const cases = [[[3, 1, 4, 2], 6], [[6, 3, 5, 2], 9], [[1, 2, 3], 3], [[1, 2, 3], 7]];
  for (let i = 0; i < 16; i++) cases.push([Array.from({ length: 3 + rnd(12) }, () => 1 + rnd(20)), 2 + rnd(10)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];p=d[1+n];rem=sum(a)%p\nif rem==0:print(0);sys.exit(0)\nmp={0:-1};cur=0;ans=n\nfor i,x in enumerate(a):\n    cur=(cur+x)%p;need=(cur-rem)%p\n    if need in mp:ans=min(ans,i-mp[need])\n    mp[cur]=i\nprint(ans if ans<n else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];long tot=0;for(int i=0;i<n;i++){a[i]=sc.nextLong();tot+=a[i];}long p=sc.nextLong(),rem=tot%p;if(rem==0){System.out.println(0);return;}Map<Long,Integer>mp=new HashMap<>();mp.put(0L,-1);long cur=0;int ans=n;for(int i=0;i<n;i++){cur=(cur+a[i])%p;long need=(cur-rem+p)%p;if(mp.containsKey(need))ans=Math.min(ans,i-mp.get(need));mp.put(cur,i);}System.out.println(ans<n?ans:-1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);long long tot=0,p;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}cin>>p;long long rem=tot%p;if(rem==0){cout<<0<<"\\n";return 0;}unordered_map<long long,int>mp;mp[0]=-1;long long cur=0;int ans=n;for(int i=0;i<n;i++){cur=(cur+a[i])%p;long long need=(cur-rem+p)%p;if(mp.count(need))ans=min(ans,i-mp[need]);mp[cur]=i;}cout<<(ans<n?ans:-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005];\ntypedef struct{long long k;int v,used;}E;\nE ht[262144];\nunsigned int hfn(long long k){return (unsigned long long)k*11400714819323198485ULL>>46;}\nvoid put(long long k,int v){unsigned int h=hfn(k)&262143;while(ht[h].used&&ht[h].k!=k)h=(h+1)&262143;ht[h].used=1;ht[h].k=k;ht[h].v=v;}\nint get(long long k,int*v){unsigned int h=hfn(k)&262143;while(ht[h].used){if(ht[h].k==k){*v=ht[h].v;return 1;}h=(h+1)&262143;}return 0;}\nint main(void){int n;long long p,tot=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%lld",a+i);tot+=a[i];}scanf("%lld",&p);long long rem=tot%p;if(rem==0){puts("0");return 0;}put(0,-1);long long cur=0;int ans=n;for(int i=0;i<n;i++){cur=(cur+a[i])%p;long long need=(cur-rem+p)%p;int pv;if(get(need,&pv)&&i-pv<ans)ans=i-pv;put(cur,i);}printf("%d\\n",ans<n?ans:-1);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'make-sum-divisible-by-p', title: 'Make Sum Divisible by P',
    description: 'Remove the smallest proper subarray (possibly empty) so the sum of the remaining elements is divisible by p. Return its length, or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: p.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i], p <= 10^9',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans if ans<n else -1', 'ans'),
      java: rs.java.replace('ans<n?ans:-1', 'ans'),
      cpp: rs.cpp.replace('ans<n?ans:-1', 'ans'),
      c: rs.c.replace('ans<n?ans:-1', 'ans'),
    },
    pairs: cases, makeCase: ([a, p]) => ({ input: `${a.length}\n${a.join(' ')}\n${p}\n`, output: solve(a, p) }),
    explanations: ['Remove [4] to get sum 6 divisible by 6.', 'Remove [5,2] to get sum 9 divisible by 9.'],
  }));
}

// 15. make-the-prefix-sum-non-negative
{
  const solve = (a) => {
    const pq = [];
    let s = 0, ops = 0;
    for (const x of a) {
      s += x;
      if (x < 0) { pq.push(x); pq.sort((u, v) => u - v); }
      while (s < 0 && pq.length) { s -= pq.shift(); ops++; }
    }
    return String(ops);
  };
  const cases = [[2, 3, -5, 4], [3, -5, -2, 6], [-1, -2, 5]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 3 + rnd(12) }, () => rnd(15) - 7);
    const sum = a.reduce((x, y) => x + y, 0);
    if (sum < 0) a.push(-sum + 1);
    cases.push(a);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];h=[];s=ops=0\nfor x in a:\n    s+=x\n    if x<0:heapq.heappush(h,x)\n    while s<0 and h:s-=heapq.heappop(h);ops+=1\nprint(ops)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();PriorityQueue<Long>pq=new PriorityQueue<>();long s=0;int ops=0;for(int i=0;i<n;i++){long x=sc.nextLong();s+=x;if(x<0)pq.add(x);while(s<0&&!pq.isEmpty()){s-=pq.poll();ops++;}}System.out.println(ops);}}\n`,
    cpp: `#include <iostream>\n#include <queue>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;priority_queue<long long,vector<long long>,greater<long long>>pq;long long s=0;int ops=0;for(int i=0;i<n;i++){long long x;cin>>x;s+=x;if(x<0)pq.push(x);while(s<0&&!pq.empty()){s-=pq.top();pq.pop();ops++;}}cout<<ops<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long hp[100005];int hsz;\nvoid hpush(long long v){int i=hsz++;hp[i]=v;while(i>0){int p=(i-1)/2;if(hp[p]<=hp[i])break;long long t=hp[p];hp[p]=hp[i];hp[i]=t;i=p;}}\nlong long hpop(void){long long r=hp[0];hp[0]=hp[--hsz];int i=0;while(1){int l=2*i+1,ri=2*i+2,m=i;if(l<hsz&&hp[l]<hp[m])m=l;if(ri<hsz&&hp[ri]<hp[m])m=ri;if(m==i)break;long long t=hp[m];hp[m]=hp[i];hp[i]=t;i=m;}return r;}\nint main(void){int n,ops=0;long long s=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);s+=x;if(x<0)hpush(x);while(s<0&&hsz>0){s-=hpop();ops++;}}printf("%d\\n",ops);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'make-the-prefix-sum-non-negative', title: 'Make the Prefix Sum Non-negative',
    description: 'You can move any element to the end of nums. Find the minimum operations so all prefix sums are >= 0.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s<0', 's<=0'),
      java: rs.java.replace('s<0', 's<=0'),
      cpp: rs.cpp.replace('s<0', 's<=0'),
      c: rs.c.replace('s<0', 's<=0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Already non-negative -> 0.', 'Move -5 to the end -> 1 op.'],
  }));
}

// 16. make-the-string-great
{
  const solve = (s) => {
    const st = [];
    for (const c of s) {
      if (st.length && Math.abs(st[st.length - 1].charCodeAt(0) - c.charCodeAt(0)) === 32) st.pop();
      else st.push(c);
    }
    return st.length ? st.join('') : 'EMPTY';
  };
  const cases = ['leEeetcode', 'abBAcC', 's', 'aAbBcC'];
  const alpha = 'abABcdCD';
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(18) }, () => alpha[rnd(alpha.length)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();st=[]\nfor c in s:\n    if st and abs(ord(st[-1])-ord(c))==32:st.pop()\n    else:st.append(c)\nprint(''.join(st) or 'EMPTY')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();StringBuilder sb=new StringBuilder();for(int i=0;i<s.length();i++){char c=s.charAt(i);int len=sb.length();if(len>0&&Math.abs(sb.charAt(len-1)-c)==32)sb.deleteCharAt(len-1);else sb.append(c);}System.out.println(sb.length()>0?sb.toString():"EMPTY");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <cstdlib>\nusing namespace std;\nint main(){string s,st;if(!(cin>>s))return 0;for(char c:s){if(!st.empty()&&abs(st.back()-c)==32)st.pop_back();else st.push_back(c);}cout<<(st.empty()?"EMPTY":st)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nchar s[105],st[105];\nint main(void){if(scanf("%100s",s)!=1)return 0;int top=0;for(int i=0;s[i];i++){if(top>0&&abs(st[top-1]-s[i])==32)top--;else st[top++]=s[i];}st[top]=0;puts(top?st:"EMPTY");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'make-the-string-great', title: 'Make The String Great',
    description: 'Repeatedly remove adjacent pairs of the same letter with opposite cases until none remain. Print EMPTY if the final string is empty.',
    inputFormat: 'Single string s.', outputFormat: 'Reduced string or EMPTY.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==32', '==0'),
      java: rs.java.replace('==32', '==0'),
      cpp: rs.cpp.replace('==32', '==0'),
      c: rs.c.replace('==32', '==0'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"eE" cancels -> "leetcode".', 'All cancel -> EMPTY.'],
  }));
}

// 17. matrix-block-sum
{
  const solve = (mat, k) => {
    const m = mat.length, n = mat[0].length;
    const p = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) p[i + 1][j + 1] = mat[i][j] + p[i][j + 1] + p[i + 1][j] - p[i][j];
    const out = [];
    for (let i = 0; i < m; i++) {
      const row = [];
      for (let j = 0; j < n; j++) {
        const r1 = Math.max(0, i - k), c1 = Math.max(0, j - k);
        const r2 = Math.min(m - 1, i + k), c2 = Math.min(n - 1, j + k);
        row.push(p[r2 + 1][c2 + 1] - p[r1][c2 + 1] - p[r2 + 1][c1] + p[r1][c1]);
      }
      out.push(row.join(' '));
    }
    return out.join('\n');
  };
  const cases = [
    [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], 1],
    [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], 2],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 1 + rnd(6), n = 1 + rnd(6), k = 1 + rnd(4);
    cases.push([Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(20))), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];idx=2;p=[[0]*(n+1) for _ in range(m+1)]\nfor i in range(m):\n    for j in range(n):p[i+1][j+1]=d[idx]+p[i][j+1]+p[i+1][j]-p[i][j];idx+=1\nk=d[idx]\nfor i in range(m):\n    row=[]\n    for j in range(n):\n        r1,c1=max(0,i-k),max(0,j-k);r2,c2=min(m-1,i+k),min(n-1,j+k)\n        row.append(str(p[r2+1][c2+1]-p[r1][c2+1]-p[r2+1][c1]+p[r1][c1]))\n    print(' '.join(row))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]p=new int[m+1][n+1];for(int i=0;i<m;i++)for(int j=0;j<n;j++)p[i+1][j+1]=sc.nextInt()+p[i][j+1]+p[i+1][j]-p[i][j];int k=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++){for(int j=0;j<n;j++){int r1=Math.max(0,i-k),c1=Math.max(0,j-k),r2=Math.min(m-1,i+k),c2=Math.min(n-1,j+k);if(j>0)sb.append(' ');sb.append(p[r2+1][c2+1]-p[r1][c2+1]-p[r2+1][c1]+p[r1][c1]);}sb.append('\\n');}System.out.print(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>p(m+1,vector<int>(n+1,0));for(int i=0;i<m;i++)for(int j=0;j<n;j++){int v;cin>>v;p[i+1][j+1]=v+p[i][j+1]+p[i+1][j]-p[i][j];}int k;cin>>k;for(int i=0;i<m;i++){for(int j=0;j<n;j++){int r1=max(0,i-k),c1=max(0,j-k),r2=min(m-1,i+k),c2=min(n-1,j+k);if(j)cout<<' ';cout<<p[r2+1][c2+1]-p[r1][c2+1]-p[r2+1][c1]+p[r1][c1];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint p[105][105];\nint main(void){int m,n,k;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){int v;scanf("%d",&v);p[i+1][j+1]=v+p[i][j+1]+p[i+1][j]-p[i][j];}scanf("%d",&k);for(int i=0;i<m;i++){for(int j=0;j<n;j++){int r1=i-k>0?i-k:0,c1=j-k>0?j-k:0,r2=i+k<m-1?i+k:m-1,c2=j+k<n-1?j+k:n-1;if(j)putchar(32);printf("%d",p[r2+1][c2+1]-p[r1][c2+1]-p[r2+1][c1]+p[r1][c1]);}putchar(10);}return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'matrix-block-sum', title: 'Matrix Block Sum',
    description: 'Given m x n matrix mat and k, compute answer[i][j] as the sum of all mat[r][c] with |r-i| <= k and |c-j| <= k.',
    inputFormat: 'Line 1: m n. Next m lines: n integers. Last line: k.', outputFormat: 'm lines of n integers.', constraints: '1 <= m, n, k <= 100\n1 <= mat[i][j] <= 100',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+p[i][j+1]+p[i+1][j]-p[i][j]', ''),
      java: rs.java.replace('+p[i][j+1]+p[i+1][j]-p[i][j]', ''),
      cpp: rs.cpp.replace('+p[i][j+1]+p[i+1][j]-p[i][j]', ''),
      c: rs.c.replace('+p[i][j+1]+p[i+1][j]-p[i][j]', ''),
    },
    pairs: cases, makeCase: ([mat, k]) => ({ input: `${mat.length} ${mat[0].length}\n${mat.map(r => r.join(' ')).join('\n')}\n${k}\n`, output: solve(mat, k) }),
    explanations: ['3x3 block sums for k=1.', 'Every cell covers the whole 3x3 matrix (sum 45) for k=2.'],
  }));
}

// 18. max-chunks-to-make-sorted-ii
{
  const solve = (a) => {
    const n = a.length, rmin = Array(n);
    rmin[n - 1] = a[n - 1];
    for (let i = n - 2; i >= 0; i--) rmin[i] = Math.min(a[i], rmin[i + 1]);
    let lmax = -1, ans = 1;
    for (let i = 0; i < n - 1; i++) {
      lmax = Math.max(lmax, a[i]);
      if (lmax <= rmin[i + 1]) ans++;
    }
    return String(ans);
  };
  const cases = [[5, 4, 3, 2, 1], [2, 1, 3, 4, 4], [1, 1, 1, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];rm=[0]*n;rm[-1]=a[-1]\nfor i in range(n-2,-1,-1):rm[i]=min(a[i],rm[i+1])\nlm=-1;ans=1\nfor i in range(n-1):\n    lm=max(lm,a[i])\n    if lm<=rm[i+1]:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],rm=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();rm[n-1]=a[n-1];for(int i=n-2;i>=0;i--)rm[i]=Math.min(a[i],rm[i+1]);int lm=-1,ans=1;for(int i=0;i<n-1;i++){lm=Math.max(lm,a[i]);if(lm<=rm[i+1])ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),rm(n);for(int i=0;i<n;i++)cin>>a[i];rm[n-1]=a[n-1];for(int i=n-2;i>=0;i--)rm[i]=min(a[i],rm[i+1]);int lm=-1,ans=1;for(int i=0;i<n-1;i++){lm=max(lm,a[i]);if(lm<=rm[i+1])ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[2005],rm[2005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);rm[n-1]=a[n-1];for(int i=n-2;i>=0;i--)rm[i]=a[i]<rm[i+1]?a[i]:rm[i+1];int lm=-1,ans=1;for(int i=0;i<n-1;i++){if(a[i]>lm)lm=a[i];if(lm<=rm[i+1])ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'max-chunks-to-make-sorted-ii', title: 'Max Chunks To Make Sorted II',
    description: 'Split arr into the maximum number of chunks such that sorting each chunk and concatenating them yields the sorted array.',
    inputFormat: 'Line 1: n. Line 2: n integers (arr).', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 2000\n0 <= arr[i] <= 10^8',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('lm<=rm[i+1]', 'lm<rm[i+1]'),
      java: rs.java.replace('lm<=rm[i+1]', 'lm<rm[i+1]'),
      cpp: rs.cpp.replace('lm<=rm[i+1]', 'lm<rm[i+1]'),
      c: rs.c.replace('lm<=rm[i+1]', 'lm<rm[i+1]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Strictly decreasing -> 1 chunk.', '[2,1], [3], [4], [4] -> 4 chunks.'],
  }));
}

// 19. max-difference-you-can-get-from-changing-an-integer
{
  const solve = (num) => {
    const s = String(num);
    let a = s, b = s;
    for (const c of s) if (c !== '9') { a = s.split(c).join('9'); break; }
    if (s[0] !== '1') b = s.split(s[0]).join('1');
    else {
      for (let i = 1; i < s.length; i++) if (s[i] !== '0' && s[i] !== '1') { b = s.split(s[i]).join('0'); break; }
    }
    return String(Number(a) - Number(b));
  };
  const cases = [555, 9, 123456, 10000, 9288, 1101057];
  for (let i = 0; i < 14; i++) cases.push(1 + rnd(9999999));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();a=b=s\nfor c in s:\n    if c!='9':a=s.replace(c,'9');break\nif s[0]!='1':b=s.replace(s[0],'1')\nelse:\n    for c in s[1:]:\n        if c not in '01':b=s.replace(c,'0');break\nprint(int(a)-int(b))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),a=s,b=s;for(int i=0;i<s.length();i++)if(s.charAt(i)!='9'){a=s.replace(s.charAt(i),'9');break;}if(s.charAt(0)!='1')b=s.replace(s.charAt(0),'1');else for(int i=1;i<s.length();i++)if(s.charAt(i)!='0'&&s.charAt(i)!='1'){b=s.replace(s.charAt(i),'0');break;}System.out.println(Integer.parseInt(a)-Integer.parseInt(b));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nstring rep(string s,char x,char y){for(char&c:s)if(c==x)c=y;return s;}\nint main(){string s;if(!(cin>>s))return 0;string a=s,b=s;for(char c:s)if(c!='9'){a=rep(s,c,'9');break;}if(s[0]!='1')b=rep(s,s[0],'1');else for(size_t i=1;i<s.size();i++)if(s[i]!='0'&&s[i]!='1'){b=rep(s,s[i],'0');break;}cout<<stoi(a)-stoi(b)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void){char s[16],a[16],b[16];if(scanf("%15s",s)!=1)return 0;strcpy(a,s);strcpy(b,s);for(int i=0;s[i];i++)if(s[i]!='9'){for(int j=0;a[j];j++)if(a[j]==s[i])a[j]='9';break;}if(s[0]!='1'){for(int j=0;b[j];j++)if(b[j]==s[0])b[j]='1';}else{for(int i=1;s[i];i++)if(s[i]!='0'&&s[i]!='1'){for(int j=0;b[j];j++)if(b[j]==s[i])b[j]='0';break;}}printf("%d\\n",atoi(a)-atoi(b));return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'max-difference-you-can-get-from-changing-an-integer', title: 'Max Difference You Can Get From Changing an Integer',
    description: 'Remap one digit twice to form max a and min b (no leading zeros, non-zero) and return a - b.',
    inputFormat: 'Single integer num.', outputFormat: 'Single integer.', constraints: '1 <= num <= 10^8',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("if c not in '01'", "if c!='0'"),
      java: rs.java.replace("&&s.charAt(i)!='1'", ''),
      cpp: rs.cpp.replace("&&s[i]!='1'", ''),
      c: rs.c.replace("&&s[i]!='1'", ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['999 - 111 = 888.', '9 - 1 = 8.'],
  }));
}

// 20. max-sum-of-a-pair-with-equal-sum-of-digits
{
  const solve = (a) => {
    const mx = Array(90).fill(-1);
    let ans = -1;
    for (const x of a) {
      let s = 0, t = x;
      while (t > 0) { s += t % 10; t = Math.floor(t / 10); }
      if (mx[s] !== -1) ans = Math.max(ans, mx[s] + x);
      if (x > mx[s]) mx[s] = x;
    }
    return String(ans);
  };
  const cases = [[18, 43, 36, 13, 7], [10, 12, 19, 14], [9, 18, 27]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 1 + rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mx={};ans=-1\nfor x in a:\n    s=sum(map(int,str(x)))\n    if s in mx:ans=max(ans,mx[s]+x)\n    mx[s]=max(mx.get(s,-1),x)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]mx=new int[90];Arrays.fill(mx,-1);int ans=-1;for(int i=0;i<n;i++){int x=sc.nextInt(),s=0,t=x;while(t>0){s+=t%10;t/=10;}if(mx[s]!=-1)ans=Math.max(ans,mx[s]+x);if(x>mx[s])mx[s]=x;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;int mx[90];fill(mx,mx+90,-1);int ans=-1;for(int i=0;i<n;i++){int x;cin>>x;int s=0,t=x;while(t){s+=t%10;t/=10;}if(mx[s]!=-1)ans=max(ans,mx[s]+x);mx[s]=max(mx[s],x);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,mx[90],ans=-1;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<90;i++)mx[i]=-1;for(int i=0;i<n;i++){int x,s=0,t;scanf("%d",&x);t=x;while(t){s+=t%10;t/=10;}if(mx[s]!=-1&&mx[s]+x>ans)ans=mx[s]+x;if(x>mx[s])mx[s]=x;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'max-sum-of-a-pair-with-equal-sum-of-digits', title: 'Max Sum of a Pair With Equal Sum of Digits',
    description: 'Return the maximum sum of two distinct elements nums[i] + nums[j] having the same sum of digits, or -1 if no such pair exists.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(mx.get(s,-1),x)', 'x'),
      java: rs.java.replace('if(x>mx[s])', ''),
      cpp: rs.cpp.replace('max(mx[s],x)', 'x'),
      c: rs.c.replace('if(x>mx[s])', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['18 + 36 = 54 (digit sum 9).', 'All digit sums are distinct -> -1.'],
  }));
}

// 21. max-sum-of-rectangle-no-larger-than-k
{
  const solve = (mat, k) => {
    const m = mat.length, n = mat[0].length;
    let ans = -1e9;
    for (let c1 = 0; c1 < n; c1++) {
      const rs0 = Array(m).fill(0);
      for (let c2 = c1; c2 < n; c2++) {
        for (let r = 0; r < m; r++) rs0[r] += mat[r][c2];
        for (let r1 = 0; r1 < m; r1++) {
          let s = 0;
          for (let r2 = r1; r2 < m; r2++) { s += rs0[r2]; if (s <= k && s > ans) ans = s; }
        }
      }
    }
    return String(ans);
  };
  const cases = [
    [[[1, 0, 1], [0, -2, 3]], 2],
    [[[2, 2, -1]], 3],
    [[[2, 2, -1]], 0],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    const mat = Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(21) - 10));
    let mn = 1e9;
    for (const row of mat) for (const v of row) mn = Math.min(mn, v);
    cases.push([mat, mn + rnd(15)]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];mat=[d[2+i*n:2+(i+1)*n] for i in range(m)];k=d[2+m*n];ans=-10**9\nfor c1 in range(n):\n    rs=[0]*m\n    for c2 in range(c1,n):\n        for r in range(m):rs[r]+=mat[r][c2]\n        st=[0];cur=0\n        for v in rs:\n            cur+=v;idx=bisect.bisect_left(st,cur-k)\n            if idx<len(st):ans=max(ans,cur-st[idx])\n            bisect.insort(st,cur)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]mat=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)mat[i][j]=sc.nextInt();int k=sc.nextInt(),ans=Integer.MIN_VALUE;for(int c1=0;c1<n;c1++){int[]rs=new int[m];for(int c2=c1;c2<n;c2++){for(int r=0;r<m;r++)rs[r]+=mat[r][c2];TreeSet<Integer>st=new TreeSet<>();st.add(0);int cur=0;for(int v:rs){cur+=v;Integer p=st.ceiling(cur-k);if(p!=null)ans=Math.max(ans,cur-p);st.add(cur);}}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <set>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>mat(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>mat[i][j];int k,ans=-1000000000;cin>>k;for(int c1=0;c1<n;c1++){vector<int>rs(m,0);for(int c2=c1;c2<n;c2++){for(int r=0;r<m;r++)rs[r]+=mat[r][c2];set<int>st;st.insert(0);int cur=0;for(int v:rs){cur+=v;auto it=st.lower_bound(cur-k);if(it!=st.end())ans=max(ans,cur-*it);st.insert(cur);}}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint mat[105][105],rs[105];\nint main(void){int m,n,k,ans=-1000000000;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&mat[i][j]);scanf("%d",&k);for(int c1=0;c1<n;c1++){for(int r=0;r<m;r++)rs[r]=0;for(int c2=c1;c2<n;c2++){for(int r=0;r<m;r++)rs[r]+=mat[r][c2];for(int r1=0;r1<m;r1++){int s=0;for(int r2=r1;r2<m;r2++){s+=rs[r2];if(s<=k&&s>ans)ans=s;}}}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'max-sum-of-rectangle-no-larger-than-k', title: 'Max Sum of Rectangle No Larger Than K',
    description: 'Find the maximum sum of a rectangle in matrix such that its sum is <= k.',
    inputFormat: 'Line 1: m n. Next m lines: n integers. Last line: k.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 100\n-100 <= matrix[i][j] <= 100',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur-k', 'cur-k+1'),
      java: rs.java.replace('cur-k', 'cur-k+1'),
      cpp: rs.cpp.replace('cur-k', 'cur-k+1'),
      c: rs.c.replace('s<=k', 's<k'),
    },
    pairs: cases, makeCase: ([mat, k]) => ({ input: `${mat.length} ${mat[0].length}\n${mat.map(r => r.join(' ')).join('\n')}\n${k}\n`, output: solve(mat, k) }),
    explanations: ['Submatrix [[0,1],[-2,3]] has sum 2 <= 2.', 'Submatrix [2,2,-1] has sum 3 <= 3.'],
  }));
}

// 22. max-value-of-equation
{
  const solve = (pts, k) => {
    let ans = -1e18;
    const dq = [];
    for (const [x, y] of pts) {
      while (dq.length && x - dq[0][0] > k) dq.shift();
      if (dq.length) ans = Math.max(ans, x + y + dq[0][1]);
      const val = y - x;
      while (dq.length && dq[dq.length - 1][1] <= val) dq.pop();
      dq.push([x, val]);
    }
    return String(ans);
  };
  const cases = [
    [[[1, 3], [2, 0], [5, 10], [6, -10]], 1],
    [[[0, 0], [3, 0], [9, 2]], 3],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10);
    let x = -10;
    const pts = [];
    for (let j = 0; j < n; j++) { x += 1 + rnd(4); pts.push([x, rnd(21) - 10]); }
    cases.push([pts, 3 + rnd(8)]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];idx=2;dq=deque();ans=-10**18;k=d[2+2*n]\nfor i in range(n):\n    x,y=d[idx+2*i],d[idx+2*i+1]\n    while dq and x-dq[0][0]>k:dq.popleft()\n    if dq:ans=max(ans,x+y+dq[0][1])\n    v=y-x\n    while dq and dq[-1][1]<=v:dq.pop()\n    dq.append((x,v))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();long[][]pts=new long[n][2];for(int i=0;i<n;i++){pts[i][0]=sc.nextLong();pts[i][1]=sc.nextLong();}long k=sc.nextLong(),ans=Long.MIN_VALUE;ArrayDeque<long[]>dq=new ArrayDeque<>();for(long[]p:pts){long x=p[0],y=p[1];while(!dq.isEmpty()&&x-dq.peekFirst()[0]>k)dq.pollFirst();if(!dq.isEmpty())ans=Math.max(ans,x+y+dq.peekFirst()[1]);long v=y-x;while(!dq.isEmpty()&&dq.peekLast()[1]<=v)dq.pollLast();dq.addLast(new long[]{x,v});}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <deque>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<pair<long long,long long>>pts(n);for(int i=0;i<n;i++)cin>>pts[i].first>>pts[i].second;long long k,ans=-4e18;cin>>k;deque<pair<long long,long long>>dq;for(auto&p:pts){long long x=p.first,y=p.second;while(!dq.empty()&&x-dq.front().first>k)dq.pop_front();if(!dq.empty())ans=max(ans,x+y+dq.front().second);long long v=y-x;while(!dq.empty()&&dq.back().second<=v)dq.pop_back();dq.push_back({x,v});}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long px[100005],py[100005],dx[100005],dv[100005];\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%lld%lld",px+i,py+i);long long k,ans=-4000000000000000000LL;scanf("%lld",&k);int h=0,t=0;for(int i=0;i<n;i++){long long x=px[i],y=py[i];while(h<t&&x-dx[h]>k)h++;if(h<t&&x+y+dv[h]>ans)ans=x+y+dv[h];long long v=y-x;while(h<t&&dv[t-1]<=v)t--;dx[t]=x;dv[t]=v;t++;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'max-value-of-equation', title: 'Max Value of Equation',
    description: 'Given points sorted strictly by x, return the maximum of yi + yj + |xi - xj| over all i < j with |xi - xj| <= k.',
    inputFormat: 'Line 1: n 2. Next n lines: xi yi. Last line: k.', outputFormat: 'Single integer.', constraints: '2 <= points.length <= 10^5\n-10^8 <= xi, yi <= 10^8\n0 <= k <= 2 * 10^8',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>k:', '>=k:'),
      java: rs.java.replace('>k)', '>=k)'),
      cpp: rs.cpp.replace('>k)', '>=k)'),
      c: rs.c.replace('>k)', '>=k)'),
    },
    pairs: cases, makeCase: ([pts, k]) => ({ input: `${pts.length} 2\n${pts.map(p => p.join(' ')).join('\n')}\n${k}\n`, output: solve(pts, k) }),
    explanations: ['Points (1,3) and (2,0) give 3 + 0 + 1 = 4.', 'Points (0,0) and (3,0) give 0 + 0 + 3 = 3.'],
  }));
}

// 23. maximal-range-that-each-element-is-maximum-in-it
{
  const solve = (a) => {
    const n = a.length, l = Array(n).fill(-1), r = Array(n).fill(n), st = [];
    for (let i = 0; i < n; i++) {
      while (st.length && a[st[st.length - 1]] < a[i]) r[st.pop()] = i;
      if (st.length) l[i] = st[st.length - 1];
      st.push(i);
    }
    return a.map((_, i) => r[i] - l[i] - 1).join(' ');
  };
  const cases = [[1, 5, 4, 3, 6], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    const arr = Array.from({ length: n }, (_, k) => k + 1);
    for (let j = n - 1; j > 0; j--) { const k = rnd(j + 1); [arr[j], arr[k]] = [arr[k], arr[j]]; }
    cases.push(arr);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];l=[-1]*n;r=[n]*n;st=[]\nfor i in range(n):\n    while st and a[st[-1]]<a[i]:r[st.pop()]=i\n    if st:l[i]=st[-1]\n    st.append(i)\nprint(' '.join(str(r[i]-l[i]-1) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],l=new int[n],r=new int[n],st=new int[n];Arrays.fill(l,-1);Arrays.fill(r,n);for(int i=0;i<n;i++)a[i]=sc.nextInt();int top=0;for(int i=0;i<n;i++){while(top>0&&a[st[top-1]]<a[i])r[st[--top]]=i;if(top>0)l[i]=st[top-1];st[top++]=i;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(r[i]-l[i]-1);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),l(n,-1),r(n,n),st;for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<n;i++){while(!st.empty()&&a[st.back()]<a[i]){r[st.back()]=i;st.pop_back();}if(!st.empty())l[i]=st.back();st.push_back(i);}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<r[i]-l[i]-1;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],l[100005],r[100005],st[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);l[i]=-1;r[i]=n;}int top=0;for(int i=0;i<n;i++){while(top>0&&a[st[top-1]]<a[i])r[st[--top]]=i;if(top>0)l[i]=st[top-1];st[top++]=i;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",r[i]-l[i]-1);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'maximal-range-that-each-element-is-maximum-in-it', title: 'Maximal Range That Each Element Is Maximum in It',
    description: 'Given distinct integers nums, for each index i find the maximum length of a subarray containing i where nums[i] is the maximum.',
    inputFormat: 'Line 1: n. Line 2: n distinct integers.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r[i]-l[i]-1', 'r[i]-l[i]'),
      java: rs.java.replace('r[i]-l[i]-1', 'r[i]-l[i]'),
      cpp: rs.cpp.replace('r[i]-l[i]-1', 'r[i]-l[i]'),
      c: rs.c.replace('r[i]-l[i]-1', 'r[i]-l[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['For 5 at index 1, range [0..3] has length 4.', 'Strictly increasing -> lengths 1..5.'],
  }));
}

// 24. maximal-score-after-applying-k-operations
{
  const solve = (a, k) => {
    const b = [...a];
    let ans = 0;
    for (let i = 0; i < k; i++) {
      b.sort((x, y) => y - x);
      ans += b[0];
      b[0] = Math.ceil(b[0] / 3);
    }
    return String(ans);
  };
  const cases = [[[10, 10, 10, 10, 10], 5], [[1, 10, 3, 3, 3], 3], [[7], 2]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(30)), 1 + rnd(8)]);
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];h=[-x for x in d[1:1+n]];k=d[1+n];heapq.heapify(h);ans=0\nfor _ in range(k):\n    v=-heapq.heappop(h);ans+=v;heapq.heappush(h,-((v+2)//3))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();PriorityQueue<Long>pq=new PriorityQueue<>(Collections.reverseOrder());for(int i=0;i<n;i++)pq.add(sc.nextLong());int k=sc.nextInt();long ans=0;for(int i=0;i<k;i++){long v=pq.poll();ans+=v;pq.add((v+2)/3);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <queue>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n))return 0;priority_queue<long long>pq;for(int i=0;i<n;i++){long long x;cin>>x;pq.push(x);}cin>>k;long long ans=0;while(k--){long long v=pq.top();pq.pop();ans+=v;pq.push((v+2)/3);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long hp[100005];int hsz;\nvoid hpush(long long v){int i=hsz++;hp[i]=v;while(i>0){int p=(i-1)/2;if(hp[p]>=hp[i])break;long long t=hp[p];hp[p]=hp[i];hp[i]=t;i=p;}}\nlong long hpop(void){long long r=hp[0];hp[0]=hp[--hsz];int i=0;while(1){int l=2*i+1,ri=2*i+2,m=i;if(l<hsz&&hp[l]>hp[m])m=l;if(ri<hsz&&hp[ri]>hp[m])m=ri;if(m==i)break;long long t=hp[m];hp[m]=hp[i];hp[i]=t;i=m;}return r;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);hpush(x);}scanf("%d",&k);long long ans=0;while(k--){long long v=hpop();ans+=v;hpush((v+2)/3);}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'maximal-score-after-applying-k-operations', title: 'Maximal Score After Applying K Operations',
    description: 'In k operations, pick the largest element nums[i], add it to score, and replace it with ceil(nums[i] / 3). Return the maximum score.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length, k <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(v+2)//3', 'v//3'),
      java: rs.java.replace('(v+2)/3', 'v/3'),
      cpp: rs.cpp.replace('(v+2)/3', 'v/3'),
      c: rs.c.replace('(v+2)/3', 'v/3'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Pick each 10 once -> 50.', '10 + 4 + 3 = 17.'],
  }));
}

// 25. maximize-greatness-of-an-array
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let i = 0;
    for (const x of s) if (x > s[i]) i++;
    return String(i);
  };
  const cases = [[1, 3, 5, 2, 1, 3, 1], [1, 2, 3, 4], [5, 5, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);i=0\nfor x in a:\n    if x>a[i]:i+=1\nprint(i)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int i=0;for(int x:a)if(x>a[i])i++;System.out.println(i);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int i=0;for(int x:a)if(x>a[i])i++;cout<<i<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int j=0;for(int i=0;i<n;i++)if(a[i]>a[j])j++;printf("%d\\n",j);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14D.push(buildIntSpec({
    slug: 'maximize-greatness-of-an-array', title: 'Maximize Greatness of an Array',
    description: 'Permute nums into perm to maximize the number of indices i where perm[i] > nums[i].',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x>a[i]', 'x>=a[i]'),
      java: rs.java.replace('x>a[i]', 'x>=a[i]'),
      cpp: rs.cpp.replace('x>a[i]', 'x>=a[i]'),
      c: rs.c.replace('a[i]>a[j]', 'a[i]>=a[j]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['4 elements can be strictly exceeded.', '3 elements can be strictly exceeded.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch14D };
