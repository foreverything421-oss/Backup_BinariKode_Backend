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
  hints = ['Sort or use binary search / prefix sums / two pointers.', 'Watch 64-bit integer overflow and boundary cases.'],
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
    originReference: `batches/intermediateLegacyRepairBatch14E.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch14E.v1.js#${slug}`,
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

let seed = 14052026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch14E = [];

// 1. maximize-number-of-subsequences-in-a-string
{
  const solve = (txt, pat) => {
    let ans = 0, c0 = 0, c1 = 0;
    for (const ch of txt) {
      if (ch === pat[1]) { ans += c0; c1++; }
      if (ch === pat[0]) c0++;
    }
    return String(ans + Math.max(c0, c1));
  };
  const cases = [['abdcdbc', 'ac'], ['aabb', 'ab'], ['aaaa', 'aa']];
  for (let i = 0; i < 17; i++) {
    const t = Array.from({ length: 4 + rnd(15) }, () => String.fromCharCode(97 + rnd(4))).join('');
    const p = String.fromCharCode(97 + rnd(4)) + String.fromCharCode(97 + rnd(4));
    cases.push([t, p]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\nt,p=d[0],d[1];ans=c0=c1=0\nfor ch in t:\n    if ch==p[1]:ans+=c0;c1+=1\n    if ch==p[0]:c0+=1\nprint(ans+max(c0,c1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String t=sc.next(),p=sc.next();long ans=0,c0=0,c1=0;for(int i=0;i<t.length();i++){char ch=t.charAt(i);if(ch==p.charAt(1)){ans+=c0;c1++;}if(ch==p.charAt(0))c0++;}System.out.println(ans+Math.max(c0,c1));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string t,p;if(!(cin>>t>>p))return 0;long long ans=0,c0=0,c1=0;for(char ch:t){if(ch==p[1]){ans+=c0;c1++;}if(ch==p[0])c0++;}cout<<ans+max(c0,c1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar t[100005],p[8];\nint main(void){if(scanf("%100000s%4s",t,p)!=2)return 0;long long ans=0,c0=0,c1=0;for(int i=0;t[i];i++){if(t[i]==p[1]){ans+=c0;c1++;}if(t[i]==p[0])c0++;}printf("%lld\\n",ans+(c0>c1?c0:c1));return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximize-number-of-subsequences-in-a-string', title: 'Maximize Number of Subsequences in a String',
    description: 'Insert either pattern[0] or pattern[1] anywhere in text to maximize the number of subsequences equal to pattern (length 2).',
    inputFormat: 'Line 1: text. Line 2: pattern.', outputFormat: 'Single integer.', constraints: '1 <= text.length <= 10^5\npattern.length == 2',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(c0,c1)', 'min(c0,c1)'),
      java: rs.java.replace('Math.max(c0,c1)', 'Math.min(c0,c1)'),
      cpp: rs.cpp.replace('max(c0,c1)', 'min(c0,c1)'),
      c: rs.c.replace('c0>c1?c0:c1', 'c0<c1?c0:c1'),
    },
    pairs: cases, makeCase: ([t, p]) => ({ input: `${t}\n${p}\n`, output: solve(t, p) }),
    explanations: ['Adding "a" at the front gives 4 subsequences of "ac".', 'Adding "a" or "b" gives 6 subsequences of "ab".'],
  }));
}

// 2. maximize-sum-of-array-after-k-negations
{
  const solve = (nums, k) => {
    const a = [...nums].sort((x, y) => x - y);
    let rem = k;
    for (let i = 0; i < a.length && rem > 0; i++) if (a[i] < 0) { a[i] = -a[i]; rem--; }
    a.sort((x, y) => x - y);
    if (rem % 2 === 1) a[0] = -a[0];
    return String(a.reduce((s, v) => s + v, 0));
  };
  const cases = [[[4, 2, 3], 1], [[3, -1, 0, 2], 3], [[2, -3, -1, 5, -4], 2]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(12) }, () => rnd(21) - 10), 1 + rnd(10)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);k=d[1+n]\nfor i in range(n):\n    if a[i]<0 and k>0:a[i]=-a[i];k-=1\nprint(sum(a)-(2*min(a) if k%2 else 0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Arrays.sort(a);for(int i=0;i<n&&k>0&&a[i]<0;i++){a[i]=-a[i];k--;}int s=0,mn=Integer.MAX_VALUE;for(int v:a){s+=v;if(v<mn)mn=v;}if(k%2==1)s-=2*mn;System.out.println(s);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;sort(a.begin(),a.end());for(int i=0;i<n&&k>0&&a[i]<0;i++){a[i]=-a[i];k--;}int s=0,mn=1e9;for(int v:a){s+=v;mn=min(mn,v);}if(k%2)s-=2*mn;cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[10005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);qsort(a,n,sizeof(int),cmp);for(int i=0;i<n&&k>0&&a[i]<0;i++){a[i]=-a[i];k--;}int s=0,mn=1000000000;for(int i=0;i<n;i++){s+=a[i];if(a[i]<mn)mn=a[i];}if(k%2)s-=2*mn;printf("%d\\n",s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximize-sum-of-array-after-k-negations', title: 'Maximize Sum Of Array After K Negations',
    description: 'Negate an element (possibly the same one) k times to maximize the array sum.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length, k <= 10^4\n-100 <= nums[i] <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2*min(a)', 'min(a)'),
      java: rs.java.replace('2*mn', 'mn'),
      cpp: rs.cpp.replace('2*mn', 'mn'),
      c: rs.c.replace('2*mn', 'mn'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Negate 2 -> [4, -2, 3] = 5.', 'Negate -1 once and 0 twice -> 6.'],
  }));
}

// 3. maximize-the-beauty-of-the-garden
{
  const solve = (fl) => {
    const fst = new Map();
    const p = [0];
    let ans = -1e18;
    for (let i = 0; i < fl.length; i++) {
      p.push(p[i] + Math.max(0, fl[i]));
      if (fst.has(fl[i])) {
        const j = fst.get(fl[i]);
        ans = Math.max(ans, 2 * fl[i] + p[i] - p[j + 1]);
      } else fst.set(fl[i], i);
    }
    return String(ans);
  };
  const cases = [[1, 2, 3, 1, 2], [100, 1, 1, -3, 1], [-1, -2, 0, -1]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 3 + rnd(12) }, () => rnd(21) - 10);
    a.push(a[0]);
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];fst={};p=[0];ans=-10**18\nfor i,v in enumerate(a):\n    p.append(p[-1]+max(0,v))\n    if v in fst:ans=max(ans,2*v+p[i]-p[fst[v]+1])\n    else:fst[v]=i\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]p=new long[n+1];Map<Long,Integer>fst=new HashMap<>();long ans=Long.MIN_VALUE;for(int i=0;i<n;i++){long v=sc.nextLong();p[i+1]=p[i]+Math.max(0L,v);if(fst.containsKey(v))ans=Math.max(ans,2*v+p[i]-p[fst.get(v)+1]);else fst.put(v,i);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>p(n+1,0);unordered_map<long long,int>fst;long long ans=-4e18;for(int i=0;i<n;i++){long long v;cin>>v;p[i+1]=p[i]+max(0LL,v);if(fst.count(v))ans=max(ans,2*v+p[i]-p[fst[v]+1]);else fst[v]=i;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long p[100005];int fst[20005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<=20000;i++)fst[i]=-1;long long ans=-4000000000000000000LL;for(int i=0;i<n;i++){long long v;scanf("%lld",&v);p[i+1]=p[i]+(v>0?v:0);int k=(int)v+10000;if(fst[k]!=-1){long long cur=2*v+p[i]-p[fst[k]+1];if(cur>ans)ans=cur;}else fst[k]=i;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximize-the-beauty-of-the-garden', title: 'Maximize the Beauty of the Garden',
    description: 'Remove any subset of flowers (keeping >= 2) so the first and last remaining flowers have equal beauty, maximizing the remaining sum.',
    inputFormat: 'Line 1: n. Line 2: n integers (flowers).', outputFormat: 'Single integer.', constraints: '2 <= flowers.length <= 10^5\n-10^4 <= flowers[i] <= 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['range-sum'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(0,v)', 'v'),
      java: rs.java.replace('Math.max(0L,v)', 'v'),
      cpp: rs.cpp.replace('max(0LL,v)', 'v'),
      c: rs.c.replace('(v>0?v:0)', 'v'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Keep [2,3,1,2] for sum 8.', 'Keep [1,1,1] for sum 3.'],
  }));
}

// 4. maximize-the-minimum-powered-city
{
  const solve = (st, r, k) => {
    const n = st.length;
    const base = Array(n).fill(0);
    let w = 0;
    for (let i = 0; i < Math.min(n, r); i++) w += st[i];
    for (let i = 0; i < n; i++) {
      if (i + r < n) w += st[i + r];
      if (i - r - 1 >= 0) w -= st[i - r - 1];
      base[i] = w;
    }
    const ok = (mid) => {
      const diff = Array(n + 1).fill(0);
      let add = 0, used = 0;
      for (let i = 0; i < n; i++) {
        add += diff[i];
        const cur = base[i] + add;
        if (cur < mid) {
          const need = mid - cur;
          used += need;
          if (used > k) return false;
          add += need;
          const end = Math.min(n, i + 2 * r + 1);
          diff[end] -= need;
        }
      }
      return true;
    };
    let lo = 0, hi = base.reduce((a, b) => Math.max(a, b), 0) + k, ans = 0;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (ok(mid)) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return String(ans);
  };
  const cases = [[[1, 2, 4, 5, 0], 1, 2], [[4, 4, 4, 4], 0, 3], [[10], 0, 5]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), r = rnd(n), k = rnd(15);
    cases.push([Array.from({ length: n }, () => rnd(10)), r, k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];st=d[1:1+n];r=d[1+n];k=d[2+n]\nbase=[0]*n;w=sum(st[:min(n,r)])\nfor i in range(n):\n    if i+r<n:w+=st[i+r]\n    if i-r-1>=0:w-=st[i-r-1]\n    base[i]=w\ndef ok(mid):\n    diff=[0]*(n+1);add=used=0\n    for i in range(n):\n        add+=diff[i];cur=base[i]+add\n        if cur<mid:\n            need=mid-cur;used+=need\n            if used>k:return False\n            add+=need;diff[min(n,i+2*r+1)]-=need\n    return True\nlo,hi,ans=0,max(base)+k,0\nwhile lo<=hi:\n    mid=(lo+hi)//2\n    if ok(mid):ans=mid;lo=mid+1\n    else:hi=mid-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n,r;static long k;static long[]base;\n    static boolean ok(long mid){\n        long[]diff=new long[n+1];long add=0,used=0;\n        for(int i=0;i<n;i++){add+=diff[i];long cur=base[i]+add;if(cur<mid){long need=mid-cur;used+=need;if(used>k)return false;add+=need;diff[Math.min(n,i+2*r+1)]-=need;}}\n        return true;\n    }\n    public static void main(String[]z){\n        Scanner sc=new Scanner(System.in);n=sc.nextInt();long[]st=new long[n];for(int i=0;i<n;i++)st[i]=sc.nextLong();\n        r=sc.nextInt();k=sc.nextLong();base=new long[n];long w=0;\n        for(int i=0;i<Math.min(n,r);i++)w+=st[i];\n        long mx=0;for(int i=0;i<n;i++){if(i+r<n)w+=st[i+r];if(i-r-1>=0)w-=st[i-r-1];base[i]=w;if(w>mx)mx=w;}\n        long lo=0,hi=mx+k,ans=0;while(lo<=hi){long mid=(lo+hi)>>>1;if(ok(mid)){ans=mid;lo=mid+1;}else hi=mid-1;}\n        System.out.println(ans);\n    }\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){\n    int n,r;long long k;if(!(cin>>n))return 0;\n    vector<long long>st(n),base(n);for(int i=0;i<n;i++)cin>>st[i];cin>>r>>k;\n    long long w=0,mx=0;for(int i=0;i<min(n,r);i++)w+=st[i];\n    for(int i=0;i<n;i++){if(i+r<n)w+=st[i+r];if(i-r-1>=0)w-=st[i-r-1];base[i]=w;mx=max(mx,w);}\n    auto ok=[&](long long mid){\n        vector<long long>diff(n+1,0);long long add=0,used=0;\n        for(int i=0;i<n;i++){add+=diff[i];long long cur=base[i]+add;if(cur<mid){long long need=mid-cur;used+=need;if(used>k)return false;add+=need;diff[min(n,i+2*r+1)]-=need;}}\n        return true;\n    };\n    long long lo=0,hi=mx+k,ans=0;\n    while(lo<=hi){long long mid=lo+(hi-lo)/2;if(ok(mid)){ans=mid;lo=mid+1;}else hi=mid-1;}\n    cout<<ans<<"\\n";return 0;\n}\n`,
    c: `#include <stdio.h>\nlong long st[100005],base[100005],diff[100005],k;\nint n,r;\nint ok(long long mid){\n    for(int i=0;i<=n;i++)diff[i]=0;\n    long long add=0,used=0;\n    for(int i=0;i<n;i++){add+=diff[i];long long cur=base[i]+add;if(cur<mid){long long need=mid-cur;used+=need;if(used>k)return 0;add+=need;int e=i+2*r+1;if(e>n)e=n;diff[e]-=need;}}\n    return 1;\n}\nint main(void){\n    if(scanf("%d",&n)!=1)return 0;\n    for(int i=0;i<n;i++)scanf("%lld",st+i);\n    scanf("%d%lld",&r,&k);long long w=0,mx=0;\n    for(int i=0;i<n&&i<r;i++)w+=st[i];\n    for(int i=0;i<n;i++){if(i+r<n)w+=st[i+r];if(i-r-1>=0)w-=st[i-r-1];base[i]=w;if(w>mx)mx=w;}\n    long long lo=0,hi=mx+k,ans=0;\n    while(lo<=hi){long long mid=lo+(hi-lo)/2;if(ok(mid)){ans=mid;lo=mid+1;}else hi=mid-1;}\n    printf("%lld\\n",ans);return 0;\n}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximize-the-minimum-powered-city', title: 'Maximize the Minimum Powered City',
    description: 'Each power station covers cities within distance r. Build at most k extra stations to maximize the minimum power across all cities.',
    inputFormat: 'Line 1: n. Line 2: stations. Line 3: r. Line 4: k.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n0 <= r < n\n0 <= k <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+2*r+1', 'i+r+1'),
      java: rs.java.replace('i+2*r+1', 'i+r+1'),
      cpp: rs.cpp.replace('i+2*r+1', 'i+r+1'),
      c: rs.c.replace('i+2*r+1', 'i+r+1'),
    },
    pairs: cases, makeCase: ([a, r, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${r}\n${k}\n`, output: solve(a, r, k) }),
    explanations: ['Place 2 stations at city 1 so minimum power is 5.', 'Place 1 station at each of cities 0,1,2,3 -> wait 0..3 with r=0 gives 5.'],
  }));
}

// 5. maximize-the-topmost-element-after-k-moves
{
  const solve = (a, k) => {
    const n = a.length;
    if (n === 1 && k % 2 === 1) return '-1';
    let best = k < n ? a[k] : -1;
    for (let i = 0; i < Math.min(n, k - 1); i++) best = Math.max(best, a[i]);
    return String(best);
  };
  const cases = [[[5, 2, 2, 4, 0, 6], 4], [[2], 1], [[2], 2], [[1, 2, 3], 0]];
  for (let i = 0; i < 16; i++) cases.push([Array.from({ length: 1 + rnd(10) }, () => rnd(20)), rnd(12)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\nif n==1 and k%2==1:print(-1);sys.exit(0)\nbest=a[k] if k<n else -1\nfor i in range(min(n,max(0,k-1))):best=max(best,a[i])\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();if(n==1&&k%2==1){System.out.println(-1);return;}int best=k<n?a[k]:-1;for(int i=0;i<Math.min(n,k-1);i++)best=Math.max(best,a[i]);System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;if(n==1&&k%2==1){cout<<-1<<"\\n";return 0;}int best=k<n?a[k]:-1;for(int i=0;i<min(n,k-1);i++)best=max(best,a[i]);cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);if(n==1&&k%2==1){puts("-1");return 0;}int best=k<n?a[k]:-1;for(int i=0;i<n&&i<k-1;i++)if(a[i]>best)best=a[i];printf("%d\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximize-the-topmost-element-after-k-moves', title: 'Maximize the Topmost Element After K Moves',
    description: 'In each of k moves, either remove the top element of pile nums or push back a previously removed element. Return the maximum possible top element after k moves, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i], k <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k-1', 'k'),
      java: rs.java.replace('k-1', 'k'),
      cpp: rs.cpp.replace('k-1', 'k'),
      c: rs.c.replace('k-1', 'k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Remove 3 elements and put 5 back on move 4.', 'Single element with 1 move leaves empty pile -> -1.'],
  }));
}

// 6. maximize-win-from-two-segments
{
  const solve = (p, k) => {
    const n = p.length, dp = Array(n + 1).fill(0);
    let l = 0, ans = 0;
    for (let r = 0; r < n; r++) {
      while (p[r] - p[l] > k) l++;
      ans = Math.max(ans, r - l + 1 + dp[l]);
      dp[r + 1] = Math.max(dp[r], r - l + 1);
    }
    return String(ans);
  };
  const cases = [[[1, 1, 2, 2, 3, 3, 5], 2], [[1, 2, 3, 4], 0], [[1, 5, 10], 1]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(20)).sort((x, y) => x - y);
    cases.push([a, rnd(8)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=d[1:1+n];k=d[1+n];dp=[0]*(n+1);l=ans=0\nfor r in range(n):\n    while p[r]-p[l]>k:l+=1\n    ans=max(ans,r-l+1+dp[l]);dp[r+1]=max(dp[r],r-l+1)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]p=new int[n],dp=new int[n+1];for(int i=0;i<n;i++)p[i]=sc.nextInt();int k=sc.nextInt(),l=0,ans=0;for(int r=0;r<n;r++){while(p[r]-p[l]>k)l++;ans=Math.max(ans,r-l+1+dp[l]);dp[r+1]=Math.max(dp[r],r-l+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>p(n),dp(n+1,0);for(int i=0;i<n;i++)cin>>p[i];int k,l=0,ans=0;cin>>k;for(int r=0;r<n;r++){while(p[r]-p[l]>k)l++;ans=max(ans,r-l+1+dp[l]);dp[r+1]=max(dp[r],r-l+1);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint p[100005],dp[100005];\nint main(void){int n,k,l=0,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",p+i);scanf("%d",&k);for(int r=0;r<n;r++){while(p[r]-p[l]>k)l++;int cur=r-l+1+dp[l];if(cur>ans)ans=cur;dp[r+1]=dp[r]>(r-l+1)?dp[r]:(r-l+1);}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximize-win-from-two-segments', title: 'Maximize Win From Two Segments',
    description: 'Given sorted prizePositions and segment length k, choose two segments of length k to maximize the total prizes covered.',
    inputFormat: 'Line 1: n. Line 2: sorted prizePositions. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= prizePositions.length <= 10^5\n0 <= k <= 10^9',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+dp[l]', ''),
      java: rs.java.replace('+dp[l]', ''),
      cpp: rs.cpp.replace('+dp[l]', ''),
      c: rs.c.replace('+dp[l]', ''),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[1,3] and [3,5] cover all 7 prizes.', 'Two length-0 segments cover 2 prizes.'],
  }));
}

// 7. maximum-69-number
{
  const solve = (n) => String(n).replace('6', '9');
  const cases = [9669, 9996, 9999, 6, 6666, 6969];
  for (let i = 0; i < 14; i++) {
    let s = '';
    for (let j = 0; j < 1 + rnd(4); j++) s += rnd(2) ? '6' : '9';
    cases.push(Number(s));
  }
  const rs = {
    python: `import sys\nprint(sys.stdin.read().strip().replace('6','9',1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(sc.next().replaceFirst("6","9"));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;for(char&c:s)if(c=='6'){c='9';break;}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[16];if(scanf("%15s",s)!=1)return 0;for(int i=0;s[i];i++)if(s[i]=='6'){s[i]='9';break;}puts(s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-69-number', title: 'Maximum 69 Number',
    description: 'Change at most one digit (6 to 9 or 9 to 6) to maximize the number.',
    inputFormat: 'Single integer num.', outputFormat: 'Single integer.', constraints: '1 <= num <= 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace(",1)", ")"),
      java: rs.java.replace('replaceFirst', 'replace'),
      cpp: rs.cpp.replace('break;', ''),
      c: rs.c.replace('break;', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Changing the first 6 gives 9969.', 'Changing the last 6 gives 9999.'],
  }));
}

// 8. maximum-area-of-a-piece-of-cake-after-horizontal-and-vertical-cuts
{
  const solve = (h, w, hc, vc) => {
    const maxGap = (tot, arr) => {
      const s = [0, ...arr, tot].sort((a, b) => a - b);
      let mx = 0n;
      for (let i = 1; i < s.length; i++) {
        const d = BigInt(s[i] - s[i - 1]);
        if (d > mx) mx = d;
      }
      return mx;
    };
    return String((maxGap(h, hc) * maxGap(w, vc)) % 1000000007n);
  };
  const cases = [[5, 4, [1, 2, 4], [1, 3]], [5, 4, [3, 1], [1]], [5, 4, [3], [3]]];
  for (let i = 0; i < 17; i++) {
    const h = 5 + rnd(30), w = 5 + rnd(30);
    const hc = [...new Set(Array.from({ length: 1 + rnd(4) }, () => 1 + rnd(h - 1)))];
    const vc = [...new Set(Array.from({ length: 1 + rnd(4) }, () => 1 + rnd(w - 1)))];
    cases.push([h, w, hc, vc]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nh,w,nh=d[0],d[1],d[2];hc=sorted([0]+d[3:3+nh]+[h]);nv=d[3+nh];vc=sorted([0]+d[4+nh:4+nh+nv]+[w])\nmh=max(hc[i]-hc[i-1] for i in range(1,len(hc)));mw=max(vc[i]-vc[i-1] for i in range(1,len(vc)))\nprint((mh*mw)%(10**9+7))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static long mg(int tot,int[]c){Arrays.sort(c);long mx=Math.max(c[0],tot-c[c.length-1]);for(int i=1;i<c.length;i++)mx=Math.max(mx,c[i]-c[i-1]);return mx;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int h=sc.nextInt(),w=sc.nextInt(),nh=sc.nextInt();int[]hc=new int[nh];for(int i=0;i<nh;i++)hc[i]=sc.nextInt();int nv=sc.nextInt();int[]vc=new int[nv];for(int i=0;i<nv;i++)vc[i]=sc.nextInt();System.out.println((mg(h,hc)*mg(w,vc))%1000000007L);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nlong long mg(int tot,vector<int>&c){sort(c.begin(),c.end());long long mx=max(c[0],tot-c.back());for(size_t i=1;i<c.size();i++)mx=max<long long>(mx,c[i]-c[i-1]);return mx;}\nint main(){int h,w,nh,nv;if(!(cin>>h>>w>>nh))return 0;vector<int>hc(nh);for(int i=0;i<nh;i++)cin>>hc[i];cin>>nv;vector<int>vc(nv);for(int i=0;i<nv;i++)cin>>vc[i];cout<<(mg(h,hc)*mg(w,vc))%1000000007LL<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint hc[100005],vc[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nlong long mg(int tot,int*c,int n){qsort(c,n,sizeof(int),cmp);long long mx=c[0]>tot-c[n-1]?c[0]:tot-c[n-1];for(int i=1;i<n;i++)if(c[i]-c[i-1]>mx)mx=c[i]-c[i-1];return mx;}\nint main(void){int h,w,nh,nv;if(scanf("%d%d%d",&h,&w,&nh)!=3)return 0;for(int i=0;i<nh;i++)scanf("%d",hc+i);scanf("%d",&nv);for(int i=0;i<nv;i++)scanf("%d",vc+i);printf("%lld\\n",(mg(h,hc,nh)*mg(w,vc,nv))%1000000007LL);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-area-of-a-piece-of-cake-after-horizontal-and-vertical-cuts', title: 'Maximum Area of a Piece of Cake After Horizontal and Vertical Cuts',
    description: 'Given h x w cake and horizontal/vertical cut positions, return the maximum area of a piece modulo 10^9 + 7.',
    inputFormat: 'Line 1: h. Line 2: w. Line 3: nh. Line 4: horizontalCuts. Line 5: nv. Line 6: verticalCuts.', outputFormat: 'Single integer.', constraints: '2 <= h, w <= 10^9\n1 <= cuts <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('[0]+d[3:3+nh]+[h]', 'd[3:3+nh]'),
      java: rs.java.replace('Math.max(c[0],tot-c[c.length-1])', '0'),
      cpp: rs.cpp.replace('max(c[0],tot-c.back())', '0'),
      c: rs.c.replace('c[0]>tot-c[n-1]?c[0]:tot-c[n-1]', '0'),
    },
    pairs: cases, makeCase: ([h, w, hc, vc]) => ({ input: `${h}\n${w}\n${hc.length}\n${hc.join(' ')}\n${vc.length}\n${vc.join(' ')}\n`, output: solve(h, w, hc, vc) }),
    explanations: ['Max gaps 2 x 2 = 4.', 'Max gaps 3 x 3 -> wait 2 x 3 = 6.'],
  }));
}

// 9. maximum-average-pass-ratio
{
  const solve = (cls, extra) => {
    const arr = cls.map(([p, t]) => [p, t]);
    const gain = (p, t) => (p + 1) / (t + 1) - p / t;
    for (let i = 0; i < extra; i++) {
      let bi = 0;
      for (let j = 1; j < arr.length; j++) if (gain(arr[j][0], arr[j][1]) > gain(arr[bi][0], arr[bi][1])) bi = j;
      arr[bi][0]++; arr[bi][1]++;
    }
    const avg = arr.reduce((s, [p, t]) => s + p / t, 0) / arr.length;
    return avg.toFixed(5);
  };
  const cases = [[[[1, 2], [3, 5], [2, 2]], 2], [[[2, 4], [3, 9], [4, 5], [2, 10]], 4]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(6);
    const cls = Array.from({ length: n }, () => { const t = 2 + rnd(15); return [1 + rnd(t), t]; });
    cases.push([cls, 1 + rnd(8)]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];idx=2;h=[];ex=d[2+2*n]\ng=lambda p,t:-((p+1)/(t+1)-p/t)\nfor i in range(n):p,t=d[idx+2*i],d[idx+2*i+1];h.append((g(p,t),p,t))\nheapq.heapify(h)\nfor _ in range(ex):_,p,t=heapq.heappop(h);p+=1;t+=1;heapq.heappush(h,(g(p,t),p,t))\nprint(f"{sum(p/t for _,p,t in h)/n:.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{\n    static double g(int p,int t){return (double)(p+1)/(t+1)-(double)p/t;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();PriorityQueue<int[]>pq=new PriorityQueue<>((a,b)->Double.compare(g(b[0],b[1]),g(a[0],a[1])));for(int i=0;i<n;i++)pq.add(new int[]{sc.nextInt(),sc.nextInt()});int ex=sc.nextInt();while(ex-->0){int[]c=pq.poll();pq.add(new int[]{c[0]+1,c[1]+1});}double s=0;for(int[]c:pq)s+=(double)c[0]/c[1];System.out.printf(Locale.US,"%.5f%n",s/n);}\n}\n`,
    cpp: `#include <iostream>\n#include <queue>\n#include <cstdio>\nusing namespace std;\nstruct N{int p,t;double g()const{return (double)(p+1)/(t+1)-(double)p/t;}bool operator<(const N&o)const{return g()<o.g();}};\nint main(){int n,c,ex;if(!(cin>>n>>c))return 0;priority_queue<N>pq;for(int i=0;i<n;i++){int p,t;cin>>p>>t;pq.push({p,t});}cin>>ex;while(ex--){auto x=pq.top();pq.pop();pq.push({x.p+1,x.t+1});}double s=0;while(!pq.empty()){auto x=pq.top();pq.pop();s+=(double)x.p/x.t;}printf("%.5f\\n",s/n);return 0;}\n`,
    c: `#include <stdio.h>\nint hp[100005],ht[100005],hsz;\ndouble g(int p,int t){return (double)(p+1)/(t+1)-(double)p/t;}\nvoid swp(int i,int j){int tp=hp[i],tt=ht[i];hp[i]=hp[j];ht[i]=ht[j];hp[j]=tp;ht[j]=tt;}\nvoid push(int p,int t){int i=hsz++;hp[i]=p;ht[i]=t;while(i>0){int par=(i-1)/2;if(g(hp[par],ht[par])>=g(hp[i],ht[i]))break;swp(par,i);i=par;}}\nvoid pop(int*p,int*t){*p=hp[0];*t=ht[0];hp[0]=hp[--hsz];ht[0]=ht[hsz];int i=0;while(1){int l=2*i+1,r=2*i+2,m=i;if(l<hsz&&g(hp[l],ht[l])>g(hp[m],ht[m]))m=l;if(r<hsz&&g(hp[r],ht[r])>g(hp[m],ht[m]))m=r;if(m==i)break;swp(i,m);i=m;}}\nint main(void){int n,c,ex;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){int p,t;scanf("%d%d",&p,&t);push(p,t);}scanf("%d",&ex);while(ex--){int p,t;pop(&p,&t);push(p+1,t+1);}double s=0;for(int i=0;i<n;i++)s+=(double)hp[i]/ht[i];printf("%.5f\\n",s/n);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-average-pass-ratio', title: 'Maximum Average Pass Ratio',
    description: 'Assign extraStudents to classes [pass, total] to maximize the average pass ratio across all classes. Print rounded to 5 decimal places.',
    inputFormat: 'Line 1: n 2. Next n lines: pass total. Last line: extraStudents.', outputFormat: 'Average pass ratio formatted to 5 decimal places.', constraints: '1 <= classes.length, extraStudents <= 10^5\n1 <= pass <= total <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sum(p/t for _,p,t in h)/n', 'sum(p/t for _,p,t in h)/(n+1)'),
      java: rs.java.replace('s/n', 's/(n+1)'),
      cpp: rs.cpp.replace('s/n', 's/(n+1)'),
      c: rs.c.replace('s/n', 's/(n+1)'),
    },
    pairs: cases, makeCase: ([cls, ex]) => ({ input: `${cls.length} 2\n${cls.map(x => x.join(' ')).join('\n')}\n${ex}\n`, output: solve(cls, ex) }),
    explanations: ['Adding 2 students to [1,2] yields 0.78333.', 'Adding 4 students optimally yields 0.53485.'],
  }));
}

// 10. maximum-average-subarray-ii
{
  const solve = (a, k) => {
    const n = a.length;
    const ok = (mid) => {
      let s = 0, prev = 0, mn = 0;
      for (let i = 0; i < k; i++) s += a[i] - mid;
      if (s >= 0) return true;
      for (let i = k; i < n; i++) {
        s += a[i] - mid;
        prev += a[i - k] - mid;
        mn = Math.min(mn, prev);
        if (s - mn >= 0) return true;
      }
      return false;
    };
    let lo = Math.min(...a), hi = Math.max(...a);
    for (let it = 0; it < 60; it++) {
      const mid = (lo + hi) / 2;
      if (ok(mid)) lo = mid; else hi = mid;
    }
    return lo.toFixed(5);
  };
  const cases = [[[1, 12, -5, -6, 50, 3], 4], [[5], 1], [[0, 4, 0, 3, 2], 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12), k = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => rnd(41) - 20), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\ndef ok(mid):\n    s=sum(a[i]-mid for i in range(k))\n    if s>=0:return True\n    prev=mn=0\n    for i in range(k,n):\n        s+=a[i]-mid;prev+=a[i-k]-mid;mn=min(mn,prev)\n        if s>=mn:return True\n    return False\nlo,hi=float(min(a)),float(max(a))\nfor _ in range(60):\n    mid=(lo+hi)/2\n    if ok(mid):lo=mid\n    else:hi=mid\nprint(f"{lo:.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n,k;static int[]a;\n    static boolean ok(double m){double s=0,p=0,mn=0;for(int i=0;i<k;i++)s+=a[i]-m;if(s>=0)return true;for(int i=k;i<n;i++){s+=a[i]-m;p+=a[i-k]-m;if(p<mn)mn=p;if(s>=mn)return true;}return false;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();a=new int[n];double lo=1e9,hi=-1e9;for(int i=0;i<n;i++){a[i]=sc.nextInt();lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i]);}k=sc.nextInt();for(int it=0;it<60;it++){double m=(lo+hi)/2;if(ok(m))lo=m;else hi=m;}System.out.printf(Locale.US,"%.5f%n",lo);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdio>\n#include <algorithm>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n))return 0;vector<int>a(n);double lo=1e9,hi=-1e9;for(int i=0;i<n;i++){cin>>a[i];lo=min<double>(lo,a[i]);hi=max<double>(hi,a[i]);}cin>>k;auto ok=[&](double m){double s=0,p=0,mn=0;for(int i=0;i<k;i++)s+=a[i]-m;if(s>=0)return true;for(int i=k;i<n;i++){s+=a[i]-m;p+=a[i-k]-m;mn=min(mn,p);if(s>=mn)return true;}return false;};for(int it=0;it<60;it++){double m=(lo+hi)/2;if(ok(m))lo=m;else hi=m;}printf("%.5f\\n",lo);return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005],n,k;\nint ok(double m){double s=0,p=0,mn=0;for(int i=0;i<k;i++)s+=a[i]-m;if(s>=0)return 1;for(int i=k;i<n;i++){s+=a[i]-m;p+=a[i-k]-m;if(p<mn)mn=p;if(s>=mn)return 1;}return 0;}\nint main(void){if(scanf("%d",&n)!=1)return 0;double lo=1e9,hi=-1e9;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]<lo)lo=a[i];if(a[i]>hi)hi=a[i];}scanf("%d",&k);for(int it=0;it<60;it++){double m=(lo+hi)/2;if(ok(m))lo=m;else hi=m;}printf("%.5f\\n",lo);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-average-subarray-ii', title: 'Maximum Average Subarray II',
    description: 'Find a contiguous subarray of length >= k with maximum average value, formatted to 5 decimal places.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Float formatted to 5 decimal places.', constraints: '1 <= k <= n <= 10^4\n-10^4 <= nums[i] <= 10^4',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['binary-search'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for i in range(k,n):', 'for i in range(k,n-1):'),
      java: rs.java.replace('i<n;i++', 'i<n-1;i++'),
      cpp: rs.cpp.replace('i<n;i++', 'i<n-1;i++'),
      c: rs.c.replace('i<n;i++', 'i<n-1;i++'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[12,-5,-6,50] has average 12.75000.', 'Single element [5] has average 5.00000.'],
  }));
}

// 11. maximum-number-of-visible-points
{
  const solve = (pts, ang, loc) => {
    const degs = [];
    let same = 0;
    for (const [x, y] of pts) {
      if (x === loc[0] && y === loc[1]) same++;
      else degs.push(Math.atan2(y - loc[1], x - loc[0]) * 180 / Math.PI);
    }
    degs.sort((a, b) => a - b);
    const m = degs.length;
    for (let i = 0; i < m; i++) degs.push(degs[i] + 360);
    let l = 0, best = 0;
    for (let r = 0; r < degs.length; r++) {
      while (degs[r] - degs[l] > ang + 1e-9) l++;
      best = Math.max(best, r - l + 1);
    }
    return String(same + best);
  };
  const cases = [
    [[[2, 1], [2, 2], [3, 3]], 90, [1, 1]],
    [[[2, 1], [2, 2], [3, 4], [1, 1]], 90, [1, 1]],
    [[[1, 0], [2, 1]], 13, [1, 1]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => [rnd(20), rnd(20)]), 10 + rnd(180), [rnd(20), rnd(20)]]);
  }
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];idx=2;pts=[(d[idx+2*i],d[idx+2*i+1]) for i in range(n)];idx+=2*n\nang=d[idx];lx,ly=d[idx+2],d[idx+3];same=0;degs=[]\nfor x,y in pts:\n    if x==lx and y==ly:same+=1\n    else:degs.append(math.degrees(math.atan2(y-ly,x-lx)))\ndegs.sort();degs+=[v+360 for v in degs]\nl=best=0\nfor r in range(len(degs)):\n    while degs[r]-degs[l]>ang+1e-9:l+=1\n    best=max(best,r-l+1)\nprint(same+best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]pts=new int[n][2];for(int i=0;i<n;i++){pts[i][0]=sc.nextInt();pts[i][1]=sc.nextInt();}double ang=sc.nextDouble();sc.nextInt();int lx=sc.nextInt(),ly=sc.nextInt(),same=0;List<Double>degs=new ArrayList<>();for(int[]p:pts){if(p[0]==lx&&p[1]==ly)same++;else degs.add(Math.toDegrees(Math.atan2(p[1]-ly,p[0]-lx)));}Collections.sort(degs);int m=degs.size();for(int i=0;i<m;i++)degs.add(degs.get(i)+360.0);int l=0,best=0;for(int r=0;r<degs.size();r++){while(degs.get(r)-degs.get(l)>ang+1e-9)l++;best=Math.max(best,r-l+1);}System.out.println(same+best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cmath>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<pair<int,int>>pts(n);for(int i=0;i<n;i++)cin>>pts[i].first>>pts[i].second;double ang;int lx,ly,same=0;cin>>ang>>c>>lx>>ly;const double PI=acos(-1.0);vector<double>degs;for(auto&p:pts){if(p.first==lx&&p.second==ly)same++;else degs.push_back(atan2(p.second-ly,p.first-lx)*180.0/PI);}sort(degs.begin(),degs.end());int m=degs.size();for(int i=0;i<m;i++)degs.push_back(degs[i]+360.0);int l=0,best=0;for(size_t r=0;r<degs.size();r++){while(degs[r]-degs[l]>ang+1e-9)l++;best=max(best,(int)r-l+1);}cout<<same+best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#define PI 3.14159265358979323846\ndouble my_atan(double z){int neg=0,inv=0;if(z<0){z=-z;neg=1;}if(z>1.0){z=1.0/z;inv=1;}double s=0,p=z,z2=z*z;for(int k=0;k<40;k++){s+=(k%2?-1.0:1.0)*p/(2*k+1);p*=z2;}if(inv)s=PI/2.0-s;return neg?-s:s;}\ndouble my_atan2(double y,double x){if(x>0)return my_atan(y/x);if(x<0&&y>=0)return my_atan(y/x)+PI;if(x<0&&y<0)return my_atan(y/x)-PI;return y>0?PI/2.0:-PI/2.0;}\ndouble degs[200005];\nint cmp(const void*a,const void*b){double d=*(double*)a-*(double*)b;return d<0?-1:d>0?1:0;}\nint main(void){int n,c,lx,ly,same=0,m=0;double ang;if(scanf("%d%d",&n,&c)!=2)return 0;int*px=(int*)malloc(n*sizeof(int)),*py=(int*)malloc(n*sizeof(int));for(int i=0;i<n;i++)scanf("%d%d",px+i,py+i);scanf("%lf%d%d%d",&ang,&c,&lx,&ly);for(int i=0;i<n;i++){if(px[i]==lx&&py[i]==ly)same++;else degs[m++]=my_atan2(py[i]-ly,px[i]-lx)*180.0/PI;}qsort(degs,m,sizeof(double),cmp);for(int i=0;i<m;i++)degs[m+i]=degs[i]+360.0;int l=0,best=0;for(int r=0;r<2*m;r++){while(degs[r]-degs[l]>ang+1e-9)l++;if(r-l+1>best)best=r-l+1;}printf("%d\\n",same+best);free(px);free(py);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-number-of-visible-points', title: 'Maximum Number of Visible Points',
    description: 'Standing at location with field-of-view angle (in degrees), return the maximum number of points visible in one direction.',
    inputFormat: 'Line 1: n 2. Next n lines: xi yi. Next line: angle. Next line: 2. Last line: lx ly.', outputFormat: 'Single integer.', constraints: '1 <= points.length <= 10^5\n0 <= angle < 360',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', patternIds: ['sorting-decisions'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('same+best', 'best'),
      java: rs.java.replace('same+best', 'best'),
      cpp: rs.cpp.replace('same+best', 'best'),
      c: rs.c.replace('same+best', 'best'),
    },
    pairs: cases, makeCase: ([pts, ang, loc]) => ({ input: `${pts.length} 2\n${pts.map(p => p.join(' ')).join('\n')}\n${ang}\n2\n${loc[0]} ${loc[1]}\n`, output: solve(pts, ang, loc) }),
    explanations: ['All 3 points lie within 90 degrees.', 'Point at location is always visible -> 4.'],
  }));
}

// 12. maximum-split-of-positive-even-integers
{
  const solve = (s) => {
    if (s % 2 === 1) return '-1';
    const out = [];
    let cur = 2, rem = s;
    while (cur <= rem) { out.push(cur); rem -= cur; cur += 2; }
    out[out.length - 1] += rem;
    return out.join(' ');
  };
  const cases = [12, 7, 28, 2, 4, 6];
  for (let i = 0; i < 14; i++) cases.push(2 + rnd(200));
  const rs = {
    python: `import sys\ns=int(sys.stdin.read().strip())\nif s%2:print(-1);sys.exit(0)\nout=[];c=2\nwhile c<=s:out.append(c);s-=c;c+=2\nout[-1]+=s\nprint(' '.join(map(str,out)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long s=sc.nextLong();if(s%2==1){System.out.println(-1);return;}List<Long>out=new ArrayList<>();long c=2;while(c<=s){out.add(c);s-=c;c+=2;}out.set(out.size()-1,out.get(out.size()-1)+s);StringBuilder sb=new StringBuilder();for(int i=0;i<out.size();i++){if(i>0)sb.append(' ');sb.append(out.get(i));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){long long s;if(!(cin>>s))return 0;if(s%2){cout<<-1<<"\\n";return 0;}vector<long long>out;long long c=2;while(c<=s){out.push_back(c);s-=c;c+=2;}out.back()+=s;for(size_t i=0;i<out.size();i++){if(i)cout<<' ';cout<<out[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long out[100005];\nint main(void){long long s,c=2;if(scanf("%lld",&s)!=1)return 0;if(s%2){puts("-1");return 0;}int k=0;while(c<=s){out[k++]=c;s-=c;c+=2;}out[k-1]+=s;for(int i=0;i<k;i++){if(i)putchar(32);printf("%lld",out[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-split-of-positive-even-integers', title: 'Maximum Split of Positive Even Integers',
    description: 'Split finalSum into the maximum number of distinct positive even integers (greedily 2, 4, 6, ... with remainder added to the last), or -1 if impossible.',
    inputFormat: 'Single integer finalSum.', outputFormat: 'Space-separated even integers, or -1.', constraints: '1 <= finalSum <= 10^10',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('out[-1]+=s', ''),
      java: rs.java.replace('out.get(out.size()-1)+s', 'out.get(out.size()-1)'),
      cpp: rs.cpp.replace('out.back()+=s;', ''),
      c: rs.c.replace('out[k-1]+=s;', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['12 = 2 + 4 + 6.', 'Odd sum 7 cannot be split into even integers -> -1.'],
  }));
}

// 13. maximum-sum-of-an-hourglass
{
  const solve = (g) => {
    let best = 0;
    for (let r = 0; r + 2 < g.length; r++) for (let c = 0; c + 2 < g[0].length; c++) {
      const s = g[r][c] + g[r][c + 1] + g[r][c + 2] + g[r + 1][c + 1] + g[r + 2][c] + g[r + 2][c + 1] + g[r + 2][c + 2];
      if (s > best) best = s;
    }
    return String(best);
  };
  const cases = [[[6, 2, 1, 3], [4, 2, 1, 5], [9, 2, 8, 7], [4, 1, 2, 9]], [[1, 2, 3], [4, 5, 6], [7, 8, 9]]];
  for (let i = 0; i < 18; i++) {
    const m = 3 + rnd(5), n = 3 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(50))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nprint(max(g[r][c]+g[r][c+1]+g[r][c+2]+g[r+1][c+1]+g[r+2][c]+g[r+2][c+1]+g[r+2][c+2] for r in range(m-2) for c in range(n-2)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int b=0;for(int r=0;r<m-2;r++)for(int c=0;c<n-2;c++)b=Math.max(b,g[r][c]+g[r][c+1]+g[r][c+2]+g[r+1][c+1]+g[r+2][c]+g[r+2][c+1]+g[r+2][c+2]);System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int b=0;for(int r=0;r<m-2;r++)for(int c=0;c<n-2;c++)b=max(b,g[r][c]+g[r][c+1]+g[r][c+2]+g[r+1][c+1]+g[r+2][c]+g[r+2][c+1]+g[r+2][c+2]);cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[155][155];\nint main(void){int m,n,b=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);for(int r=0;r<m-2;r++)for(int c=0;c<n-2;c++){int s=g[r][c]+g[r][c+1]+g[r][c+2]+g[r+1][c+1]+g[r+2][c]+g[r+2][c+1]+g[r+2][c+2];if(s>b)b=s;}printf("%d\\n",b);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-sum-of-an-hourglass', title: 'Maximum Sum of an Hourglass',
    description: 'Return the maximum sum of an hourglass (3x3 minus middle-left and middle-right) in an m x n grid.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '3 <= m, n <= 150\n0 <= grid[i][j] <= 10^6',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+g[r+1][c+1]', ''),
      java: rs.java.replace('+g[r+1][c+1]', ''),
      cpp: rs.cpp.replace('+g[r+1][c+1]', ''),
      c: rs.c.replace('+g[r+1][c+1]', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Top-left hourglass sums to 30.', 'Single hourglass sums to 35.'],
  }));
}

// 14. maximum-sum-of-distinct-subarrays-with-length-k
{
  const solve = (a, k) => {
    const cnt = new Map();
    let s = 0, best = 0;
    for (let i = 0; i < a.length; i++) {
      s += a[i];
      cnt.set(a[i], (cnt.get(a[i]) || 0) + 1);
      if (i >= k) {
        const out = a[i - k];
        s -= out;
        if (cnt.get(out) === 1) cnt.delete(out); else cnt.set(out, cnt.get(out) - 1);
      }
      if (i >= k - 1 && cnt.size === k && s > best) best = s;
    }
    return String(best);
  };
  const cases = [[[1, 5, 4, 2, 9, 9, 9], 3], [[4, 4, 4], 3], [[1, 2, 3, 4], 2]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(12), k = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => 1 + rnd(8)), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];cnt={};s=best=0\nfor i,x in enumerate(a):\n    s+=x;cnt[x]=cnt.get(x,0)+1\n    if i>=k:\n        o=a[i-k];s-=o;cnt[o]-=1\n        if cnt[o]==0:del cnt[o]\n    if i>=k-1 and len(cnt)==k and s>best:best=s\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Map<Integer,Integer>cnt=new HashMap<>();long s=0,best=0;for(int i=0;i<n;i++){s+=a[i];cnt.put(a[i],cnt.getOrDefault(a[i],0)+1);if(i>=k){int o=a[i-k];s-=o;int c=cnt.get(o)-1;if(c==0)cnt.remove(o);else cnt.put(o,c);}if(i>=k-1&&cnt.size()==k&&s>best)best=s;}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;unordered_map<int,int>cnt;long long s=0,best=0;for(int i=0;i<n;i++){s+=a[i];cnt[a[i]]++;if(i>=k){int o=a[i-k];s-=o;if(--cnt[o]==0)cnt.erase(o);}if(i>=k-1&&(int)cnt.size()==k&&s>best)best=s;}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],cnt[100005];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);long long s=0,best=0;int dist=0;for(int i=0;i<n;i++){s+=a[i];if(++cnt[a[i]]==1)dist++;if(i>=k){int o=a[i-k];s-=o;if(--cnt[o]==0)dist--;}if(i>=k-1&&dist==k&&s>best)best=s;}printf("%lld\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-sum-of-distinct-subarrays-with-length-k', title: 'Maximum Sum of Distinct Subarrays With Length K',
    description: 'Return the maximum sum of a subarray of length k with all distinct elements, or 0 if none exists.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= k <= nums.length <= 10^5\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and len(cnt)==k ', ''),
      java: rs.java.replace('&&cnt.size()==k', ''),
      cpp: rs.cpp.replace('&&(int)cnt.size()==k', ''),
      c: rs.c.replace('&&dist==k', ''),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[4,2,9] has distinct elements and sum 15.', 'No length-3 subarray has distinct elements -> 0.'],
  }));
}

// 15. maximum-sum-score-of-array
{
  const solve = (a) => {
    const tot = a.reduce((x, y) => x + y, 0);
    let p = 0, best = -1e18;
    for (const x of a) {
      const suf = tot - p;
      p += x;
      best = Math.max(best, p, suf);
    }
    return String(best);
  };
  const cases = [[4, 3, -2, 5], [-3, -5], [1, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];tot=sum(a);p=0;best=-10**18\nfor x in a:suf=tot-p;p+=x;best=max(best,p,suf)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];long tot=0;for(int i=0;i<n;i++){a[i]=sc.nextLong();tot+=a[i];}long p=0,best=Long.MIN_VALUE;for(long x:a){long suf=tot-p;p+=x;best=Math.max(best,Math.max(p,suf));}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);long long tot=0;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}long long p=0,best=-4e18;for(long long x:a){long long suf=tot-p;p+=x;best=max({best,p,suf});}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long tot=0,p=0,best=-4000000000000000000LL;for(int i=0;i<n;i++){scanf("%lld",a+i);tot+=a[i];}for(int i=0;i<n;i++){long long suf=tot-p;p+=a[i];if(p>best)best=p;if(suf>best)best=suf;}printf("%lld\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-sum-score-of-array', title: 'Maximum Sum Score of Array',
    description: 'The sum score at index i is max(sum(nums[0..i]), sum(nums[i..n-1])). Return the maximum sum score across all indices.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n-10^5 <= nums[i] <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace(',suf', ''),
      java: rs.java.replace('Math.max(p,suf)', 'p'),
      cpp: rs.cpp.replace('max({best,p,suf})', 'max(best,p)'),
      c: rs.c.replace('if(suf>best)best=suf;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['At index 0, suffix sum is 10.', 'At index 1, suffix sum is -5 (prefix is -8).'],
  }));
}

// 16. maximum-sum-with-exactly-k-elements
{
  const solve = (a, k) => {
    const mx = Math.max(...a);
    return String(mx * k + (k * (k - 1)) / 2);
  };
  const cases = [[[1, 2, 3, 4, 5], 3], [[5, 5, 5], 2], [[10], 1]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(50)), 1 + rnd(10)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=max(d[1:1+d[0]]);k=d[1+d[0]]\nprint(m*k+k*(k-1)//2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=0;for(int i=0;i<n;i++)m=Math.max(m,sc.nextInt());int k=sc.nextInt();System.out.println(m*k+k*(k-1)/2);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m=0,x,k;if(!(cin>>n))return 0;for(int i=0;i<n;i++){cin>>x;m=max(m,x);}cin>>k;cout<<m*k+k*(k-1)/2<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m=0,x,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&x);if(x>m)m=x;}scanf("%d",&k);printf("%d\\n",m*k+k*(k-1)/2);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-sum-with-exactly-k-elements', title: 'Maximum Sum With Exactly K Elements',
    description: 'In k operations, pick an element m, add m to score, and replace it with m+1. Return the maximum score.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length, nums[i], k <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+k*(k-1)//2', ''),
      java: rs.java.replace('+k*(k-1)/2', ''),
      cpp: rs.cpp.replace('+k*(k-1)/2', ''),
      c: rs.c.replace('+k*(k-1)/2', ''),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['5 + 6 + 7 = 18.', '5 + 6 = 11.'],
  }));
}

// 17. maximum-swap
{
  const solve = (n) => {
    const s = String(n).split('');
    const last = Array(10).fill(-1);
    for (let i = 0; i < s.length; i++) last[Number(s[i])] = i;
    for (let i = 0; i < s.length; i++) {
      for (let d = 9; d > Number(s[i]); d--) {
        if (last[d] > i) { [s[i], s[last[d]]] = [s[last[d]], s[i]]; return s.join(''); }
      }
    }
    return s.join('');
  };
  const cases = [2736, 9973, 98368, 1993, 9936, 0];
  for (let i = 0; i < 15; i++) cases.push(10 + rnd(999999));
  const rs = {
    python: `import sys\ns=list(sys.stdin.read().strip());last={c:i for i,c in enumerate(s)}\nfor i,c in enumerate(s):\n    for d in '9876543210':\n        if d<=c:break\n        if last.get(d,-1)>i:s[i],s[last[d]]=s[last[d]],s[i];print(''.join(s));sys.exit(0)\nprint(''.join(s))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]s=sc.next().toCharArray();int[]last=new int[10];Arrays.fill(last,-1);for(int i=0;i<s.length;i++)last[s[i]-'0']=i;for(int i=0;i<s.length;i++)for(int d=9;d>s[i]-'0';d--)if(last[d]>i){char t=s[i];s[i]=s[last[d]];s[last[d]]=t;System.out.println(new String(s));return;}System.out.println(new String(s));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int last[10];fill(last,last+10,-1);for(size_t i=0;i<s.size();i++)last[s[i]-'0']=i;for(size_t i=0;i<s.size();i++)for(int d=9;d>s[i]-'0';d--)if(last[d]>(int)i){swap(s[i],s[last[d]]);cout<<s<<"\\n";return 0;}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[16];int last[10];if(scanf("%15s",s)!=1)return 0;for(int i=0;i<10;i++)last[i]=-1;for(int i=0;s[i];i++)last[s[i]-'0']=i;for(int i=0;s[i];i++)for(int d=9;d>s[i]-'0';d--)if(last[d]>i){char t=s[i];s[i]=s[last[d]];s[last[d]]=t;puts(s);return 0;}puts(s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-swap', title: 'Maximum Swap',
    description: 'Swap two digits at most once to get the maximum valued number.',
    inputFormat: 'Single integer num.', outputFormat: 'Single integer.', constraints: '0 <= num <= 10^8',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('d<=c', 'd<c'),
      java: rs.java.replace('d>s[i]-\'0\'', 'd>=s[i]-\'0\''),
      cpp: rs.cpp.replace("d>s[i]-'0'", "d>=s[i]-'0'"),
      c: rs.c.replace("d>s[i]-'0'", "d>=s[i]-'0'"),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Swap 2 and 7 -> 7236.', 'Already non-increasing -> 9973.'],
  }));
}

// 18. maximum-tastiness-of-candy-basket
{
  const solve = (p, k) => {
    const a = [...p].sort((x, y) => x - y);
    const ok = (d) => {
      let cnt = 1, last = a[0];
      for (let i = 1; i < a.length; i++) if (a[i] - last >= d) { cnt++; last = a[i]; }
      return cnt >= k;
    };
    let lo = 0, hi = a[a.length - 1] - a[0], ans = 0;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (ok(mid)) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return String(ans);
  };
  const cases = [[[13, 5, 1, 8, 21, 2], 3], [[1, 3, 1], 2], [[7, 7, 7, 7], 2]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(50)), 2 + rnd(n - 1)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);k=d[1+d[0]]\ndef ok(m):\n    c=1;last=a[0]\n    for x in a[1:]:\n        if x-last>=m:c+=1;last=x\n    return c>=k\nlo,hi,ans=0,a[-1]-a[0],0\nwhile lo<=hi:\n    m=(lo+hi)//2\n    if ok(m):ans=m;lo=m+1\n    else:hi=m-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Arrays.sort(a);int lo=0,hi=a[n-1]-a[0],ans=0;while(lo<=hi){int m=(lo+hi)>>>1,c=1,last=a[0];for(int i=1;i<n;i++)if(a[i]-last>=m){c++;last=a[i];}if(c>=k){ans=m;lo=m+1;}else hi=m-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;sort(a.begin(),a.end());int lo=0,hi=a.back()-a[0],ans=0;while(lo<=hi){int m=lo+(hi-lo)/2,c=1,last=a[0];for(int i=1;i<n;i++)if(a[i]-last>=m){c++;last=a[i];}if(c>=k){ans=m;lo=m+1;}else hi=m-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);qsort(a,n,sizeof(int),cmp);int lo=0,hi=a[n-1]-a[0],ans=0;while(lo<=hi){int m=lo+(hi-lo)/2,c=1,last=a[0];for(int i=1;i<n;i++)if(a[i]-last>=m){c++;last=a[i];}if(c>=k){ans=m;lo=m+1;}else hi=m-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-tastiness-of-candy-basket', title: 'Maximum Tastiness of Candy Basket',
    description: 'Choose k distinct candies to maximize the minimum absolute price difference between any two chosen candies.',
    inputFormat: 'Line 1: n. Line 2: price. Line 3: k.', outputFormat: 'Single integer.', constraints: '2 <= k <= price.length <= 10^5\n1 <= price[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=m', '>m'),
      java: rs.java.replace('>=m', '>m'),
      cpp: rs.cpp.replace('>=m', '>m'),
      c: rs.c.replace('>=m', '>m'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Choose [5, 13, 21] for min diff 8.', 'Choose [1, 3] for min diff 2.'],
  }));
}

// 19. maximum-total-beauty-of-the-gardens
{
  const solve = (fl, nf, tgt, full, part) => {
    const a = fl.map(x => Math.min(x, tgt)).sort((x, y) => x - y);
    const n = a.length;
    if (a[0] === tgt) return String(n * full);
    const p = [0];
    for (const v of a) p.push(p[p.length - 1] + v);
    let ans = 0, rem = nf;
    for (let j = n; j >= 0; j--) {
      if (j < n) rem -= tgt - a[j];
      if (rem < 0) break;
      let mn = 0;
      if (j > 0) {
        let lo = a[0], hi = tgt - 1;
        while (lo <= hi) {
          const mid = Math.floor((lo + hi) / 2);
          let l = 0, r = j - 1, pos = -1;
          while (l <= r) {
            const m = (l + r) >> 1;
            if (a[m] <= mid) { pos = m; l = m + 1; } else r = m - 1;
          }
          const need = (pos + 1) * mid - p[pos + 1];
          if (need <= rem) { mn = mid; lo = mid + 1; } else hi = mid - 1;
        }
      }
      ans = Math.max(ans, (n - j) * full + mn * part);
    }
    return String(ans);
  };
  const cases = [[[1, 3, 1, 1], 7, 6, 12, 1], [[2, 4, 5, 3], 10, 5, 2, 6], [[5, 5], 2, 5, 10, 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(8), tgt = 3 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(tgt + 2)), 1 + rnd(20), tgt, 1 + rnd(15), 1 + rnd(15)]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];fl=d[1:1+n];nf,tgt,full,part=d[1+n],d[2+n],d[3+n],d[4+n]\na=sorted(min(x,tgt) for x in fl);p=[0]*(n+1)\nfor i in range(n):p[i+1]=p[i]+a[i]\nans=0;rem=nf\nfor j in range(n,-1,-1):\n    if j<n:rem-=tgt-a[j]\n    if rem<0:break\n    mn=0\n    if j>0:\n        lo,hi=a[0],tgt-1\n        while lo<=hi:\n            mid=(lo+hi)//2;cnt=bisect.bisect_right(a,mid,0,j)\n            if cnt*mid-p[cnt]<=rem:mn=mid;lo=mid+1\n            else:hi=mid-1\n    ans=max(ans,(n-j)*full+mn*part)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n],p=new long[n+1];for(int i=0;i<n;i++)a[i]=sc.nextLong();long nf=sc.nextLong(),tgt=sc.nextLong(),full=sc.nextLong(),part=sc.nextLong();for(int i=0;i<n;i++)a[i]=Math.min(a[i],tgt);Arrays.sort(a);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];long ans=0,rem=nf;for(int j=n;j>=0;j--){if(j<n)rem-=tgt-a[j];if(rem<0)break;long mn=0;if(j>0){long lo=a[0],hi=tgt-1;while(lo<=hi){long mid=(lo+hi)>>>1;int l=0,r=j-1,pos=-1;while(l<=r){int m=(l+r)>>>1;if(a[m]<=mid){pos=m;l=m+1;}else r=m-1;}if((long)(pos+1)*mid-p[pos+1]<=rem){mn=mid;lo=mid+1;}else hi=mid-1;}}ans=Math.max(ans,(long)(n-j)*full+mn*part);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n),p(n+1,0);for(int i=0;i<n;i++)cin>>a[i];long long nf,tgt,full,part;cin>>nf>>tgt>>full>>part;for(int i=0;i<n;i++)a[i]=min(a[i],tgt);sort(a.begin(),a.end());for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];long long ans=0,rem=nf;for(int j=n;j>=0;j--){if(j<n)rem-=tgt-a[j];if(rem<0)break;long long mn=0;if(j>0){long long lo=a[0],hi=tgt-1;while(lo<=hi){long long mid=lo+(hi-lo)/2;int cnt=upper_bound(a.begin(),a.begin()+j,mid)-a.begin();if(cnt*mid-p[cnt]<=rem){mn=mid;lo=mid+1;}else hi=mid-1;}}ans=max(ans,(long long)(n-j)*full+mn*part);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005],p[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n;long long nf,tgt,full,part;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%lld%lld%lld%lld",&nf,&tgt,&full,&part);for(int i=0;i<n;i++)if(a[i]>tgt)a[i]=tgt;qsort(a,n,sizeof(long long),cmp);for(int i=0;i<n;i++)p[i+1]=p[i]+a[i];long long ans=0,rem=nf;for(int j=n;j>=0;j--){if(j<n)rem-=tgt-a[j];if(rem<0)break;long long mn=0;if(j>0){long long lo=a[0],hi=tgt-1;while(lo<=hi){long long mid=lo+(hi-lo)/2;int l=0,r=j-1,pos=-1;while(l<=r){int m=(l+r)/2;if(a[m]<=mid){pos=m;l=m+1;}else r=m-1;}if((long long)(pos+1)*mid-p[pos+1]<=rem){mn=mid;lo=mid+1;}else hi=mid-1;}}long long cur=(long long)(n-j)*full+mn*part;if(cur>ans)ans=cur;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-total-beauty-of-the-gardens', title: 'Maximum Total Beauty of the Gardens',
    description: 'Plant up to newFlowers across gardens; gardens with >= target flowers give full beauty, plus partial * min(incomplete gardens). Return max total beauty.',
    inputFormat: 'Line 1: n. Line 2: flowers. Lines 3..6: newFlowers, target, full, partial.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n1 <= newFlowers <= 10^10',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mn*part', '0'),
      java: rs.java.replace('+mn*part', ''),
      cpp: rs.cpp.replace('+mn*part', ''),
      c: rs.c.replace('+mn*part', ''),
    },
    pairs: cases, makeCase: ([a, nf, t, f, p]) => ({ input: `${a.length}\n${a.join(' ')}\n${nf}\n${t}\n${f}\n${p}\n`, output: solve(a, nf, t, f, p) }),
    explanations: ['Complete 1 garden (12) + min incomplete 2 (2*1) = 14.', 'Leave all incomplete with min 5? No, 2*1 + 5*2 -> 30.'],
  }));
}

// 20. maximum-total-importance-of-roads
{
  const solve = (n, rds) => {
    const deg = Array(n).fill(0);
    for (const [u, v] of rds) { deg[u]++; deg[v]++; }
    deg.sort((a, b) => a - b);
    let ans = 0;
    for (let i = 0; i < n; i++) ans += deg[i] * (i + 1);
    return String(ans);
  };
  const cases = [[5, [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [2, 4]]], [5, [[0, 3], [2, 4], [1, 3]]]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(8), edges = [];
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(3) === 0) edges.push([u, v]);
    if (!edges.length) edges.push([0, 1]);
    cases.push([n, edges]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];deg=[0]*n\nfor i in range(m):deg[d[3+2*i]]+=1;deg[d[4+2*i]]+=1\ndeg.sort()\nprint(sum(deg[i]*(i+1) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();long[]deg=new long[n];for(int i=0;i<m;i++){deg[sc.nextInt()]++;deg[sc.nextInt()]++;}Arrays.sort(deg);long ans=0;for(int i=0;i<n;i++)ans+=deg[i]*(i+1);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<long long>deg(n,0);for(int i=0;i<m;i++){int u,v;cin>>u>>v;deg[u]++;deg[v]++;}sort(deg.begin(),deg.end());long long ans=0;for(int i=0;i<n;i++)ans+=deg[i]*(i+1);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long deg[50005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);deg[u]++;deg[v]++;}qsort(deg,n,sizeof(long long),cmp);long long ans=0;for(int i=0;i<n;i++)ans+=deg[i]*(i+1);printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-total-importance-of-roads', title: 'Maximum Total Importance of Roads',
    description: 'Assign values 1..n to cities to maximize the sum of endpoint values over all roads.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v.', outputFormat: 'Single integer.', constraints: '2 <= n <= 5 * 10^4\n1 <= roads.length <= 5 * 10^4',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('*(i+1)', '*i'),
      java: rs.java.replace('*(i+1)', '*i'),
      cpp: rs.cpp.replace('*(i+1)', '*i'),
      c: rs.c.replace('*(i+1)', '*i'),
    },
    pairs: cases, makeCase: ([n, rds]) => ({ input: `${n}\n${rds.length} 2\n${rds.map(e => e.join(' ')).join('\n')}\n`, output: solve(n, rds) }),
    explanations: ['Assigning higher values to higher-degree nodes gives 43.', 'Optimal assignment gives 20.'],
  }));
}

// 21. maximum-trailing-zeros-in-a-cornered-path
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const c2 = Array.from({ length: m }, () => Array(n).fill(0));
    const c5 = Array.from({ length: m }, () => Array(n).fill(0));
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      let x = g[i][j];
      while (x % 2 === 0) { c2[i][j]++; x /= 2; }
      while (x % 5 === 0) { c5[i][j]++; x /= 5; }
    }
    const r2 = Array.from({ length: m }, () => Array(n + 1).fill(0));
    const r5 = Array.from({ length: m }, () => Array(n + 1).fill(0));
    const k2 = Array.from({ length: m + 1 }, () => Array(n).fill(0));
    const k5 = Array.from({ length: m + 1 }, () => Array(n).fill(0));
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      r2[i][j + 1] = r2[i][j] + c2[i][j]; r5[i][j + 1] = r5[i][j] + c5[i][j];
      k2[i + 1][j] = k2[i][j] + c2[i][j]; k5[i + 1][j] = k5[i][j] + c5[i][j];
    }
    let ans = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      const u2 = k2[i][j], u5 = k5[i][j], d2 = k2[m][j] - k2[i + 1][j], d5 = k5[m][j] - k5[i + 1][j];
      const l2 = r2[i][j], l5 = r5[i][j], rt2 = r2[i][n] - r2[i][j + 1], rt5 = r5[i][n] - r5[i][j + 1];
      for (const [v2, v5] of [[u2 + l2, u5 + l5], [u2 + rt2, u5 + rt5], [d2 + l2, d5 + l5], [d2 + rt2, d5 + rt5]]) {
        ans = Math.max(ans, Math.min(c2[i][j] + v2, c5[i][j] + v5));
      }
    }
    return String(ans);
  };
  const cases = [
    [[23, 17, 15, 3, 20], [8, 1, 20, 27, 11], [9, 4, 6, 2, 21], [40, 9, 1, 10, 6], [22, 7, 4, 5, 3]],
    [[4, 3, 2], [7, 6, 1], [8, 8, 8]],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(30))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nc2=[[0]*n for _ in range(m)];c5=[[0]*n for _ in range(m)]\nfor i in range(m):\n    for j in range(n):\n        x=g[i][j]\n        while x%2==0:c2[i][j]+=1;x//=2\n        while x%5==0:c5[i][j]+=1;x//=5\nr2=[[0]*(n+1) for _ in range(m)];r5=[[0]*(n+1) for _ in range(m)]\nk2=[[0]*n for _ in range(m+1)];k5=[[0]*n for _ in range(m+1)]\nfor i in range(m):\n    for j in range(n):\n        r2[i][j+1]=r2[i][j]+c2[i][j];r5[i][j+1]=r5[i][j]+c5[i][j]\n        k2[i+1][j]=k2[i][j]+c2[i][j];k5[i+1][j]=k5[i][j]+c5[i][j]\nans=0\nfor i in range(m):\n    for j in range(n):\n        for v2,v5 in ((k2[i][j]+r2[i][j],k5[i][j]+r5[i][j]),(k2[i][j]+r2[i][n]-r2[i][j+1],k5[i][j]+r5[i][n]-r5[i][j+1]),(k2[m][j]-k2[i+1][j]+r2[i][j],k5[m][j]-k5[i+1][j]+r5[i][j]),(k2[m][j]-k2[i+1][j]+r2[i][n]-r2[i][j+1],k5[m][j]-k5[i+1][j]+r5[i][n]-r5[i][j+1])):\n            ans=max(ans,min(c2[i][j]+v2,c5[i][j]+v5))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]c2=new int[m][n],c5=new int[m][n],r2=new int[m][n+1],r5=new int[m][n+1],k2=new int[m+1][n],k5=new int[m+1][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++){int x=sc.nextInt();while(x%2==0){c2[i][j]++;x/=2;}while(x%5==0){c5[i][j]++;x/=5;}r2[i][j+1]=r2[i][j]+c2[i][j];r5[i][j+1]=r5[i][j]+c5[i][j];k2[i+1][j]=k2[i][j]+c2[i][j];k5[i+1][j]=k5[i][j]+c5[i][j];}int ans=0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){int[]v2={k2[i][j]+r2[i][j],k2[i][j]+r2[i][n]-r2[i][j+1],k2[m][j]-k2[i+1][j]+r2[i][j],k2[m][j]-k2[i+1][j]+r2[i][n]-r2[i][j+1]};int[]v5={k5[i][j]+r5[i][j],k5[i][j]+r5[i][n]-r5[i][j+1],k5[m][j]-k5[i+1][j]+r5[i][j],k5[m][j]-k5[i+1][j]+r5[i][n]-r5[i][j+1]};for(int t=0;t<4;t++)ans=Math.max(ans,Math.min(c2[i][j]+v2[t],c5[i][j]+v5[t]));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>c2(m,vector<int>(n)),c5(m,vector<int>(n)),r2(m,vector<int>(n+1)),r5(m,vector<int>(n+1)),k2(m+1,vector<int>(n)),k5(m+1,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++){int x;cin>>x;while(x%2==0){c2[i][j]++;x/=2;}while(x%5==0){c5[i][j]++;x/=5;}r2[i][j+1]=r2[i][j]+c2[i][j];r5[i][j+1]=r5[i][j]+c5[i][j];k2[i+1][j]=k2[i][j]+c2[i][j];k5[i+1][j]=k5[i][j]+c5[i][j];}int ans=0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){int v2[4]={k2[i][j]+r2[i][j],k2[i][j]+r2[i][n]-r2[i][j+1],k2[m][j]-k2[i+1][j]+r2[i][j],k2[m][j]-k2[i+1][j]+r2[i][n]-r2[i][j+1]};int v5[4]={k5[i][j]+r5[i][j],k5[i][j]+r5[i][n]-r5[i][j+1],k5[m][j]-k5[i+1][j]+r5[i][j],k5[m][j]-k5[i+1][j]+r5[i][n]-r5[i][j+1]};for(int t=0;t<4;t++)ans=max(ans,min(c2[i][j]+v2[t],c5[i][j]+v5[t]));}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;int*c2=(int*)calloc(m*n,4),*c5=(int*)calloc(m*n,4),*r2=(int*)calloc(m*(n+1),4),*r5=(int*)calloc(m*(n+1),4),*k2=(int*)calloc((m+1)*n,4),*k5=(int*)calloc((m+1)*n,4);for(int i=0;i<m;i++)for(int j=0;j<n;j++){int x;scanf("%d",&x);while(x%2==0){c2[i*n+j]++;x/=2;}while(x%5==0){c5[i*n+j]++;x/=5;}r2[i*(n+1)+j+1]=r2[i*(n+1)+j]+c2[i*n+j];r5[i*(n+1)+j+1]=r5[i*(n+1)+j]+c5[i*n+j];k2[(i+1)*n+j]=k2[i*n+j]+c2[i*n+j];k5[(i+1)*n+j]=k5[i*n+j]+c5[i*n+j];}int ans=0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){int v2[4]={k2[i*n+j]+r2[i*(n+1)+j],k2[i*n+j]+r2[i*(n+1)+n]-r2[i*(n+1)+j+1],k2[m*n+j]-k2[(i+1)*n+j]+r2[i*(n+1)+j],k2[m*n+j]-k2[(i+1)*n+j]+r2[i*(n+1)+n]-r2[i*(n+1)+j+1]};int v5[4]={k5[i*n+j]+r5[i*(n+1)+j],k5[i*n+j]+r5[i*(n+1)+n]-r5[i*(n+1)+j+1],k5[m*n+j]-k5[(i+1)*n+j]+r5[i*(n+1)+j],k5[m*n+j]-k5[(i+1)*n+j]+r5[i*(n+1)+n]-r5[i*(n+1)+j+1]};for(int t=0;t<4;t++){int a=c2[i*n+j]+v2[t],b=c5[i*n+j]+v5[t],mn=a<b?a:b;if(mn>ans)ans=mn;}}printf("%d\\n",ans);free(c2);free(c5);free(r2);free(r5);free(k2);free(k5);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-trailing-zeros-in-a-cornered-path', title: 'Maximum Trailing Zeros in a Cornered Path',
    description: 'Return the maximum number of trailing zeros in the product of a cornered path (at most one 90-degree turn) in grid.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= m * n <= 10^5\n1 <= grid[i][j] <= 1000',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(c2[i][j]+v2,c5[i][j]+v5)', 'c2[i][j]+v2'),
      java: rs.java.replace('Math.min(c2[i][j]+v2[t],c5[i][j]+v5[t])', 'c2[i][j]+v2[t]'),
      cpp: rs.cpp.replace('min(c2[i][j]+v2[t],c5[i][j]+v5[t])', 'c2[i][j]+v2[t]'),
      c: rs.c.replace('a<b?a:b', 'a'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Cornered path product 18000 has 3 trailing zeros.', 'No factor of 5 -> 0 trailing zeros.'],
  }));
}

// 22. maximum-units-on-a-truck
{
  const solve = (bt, ts) => {
    const s = [...bt].sort((a, b) => b[1] - a[1]);
    let rem = ts, ans = 0;
    for (const [b, u] of s) {
      const t = Math.min(b, rem);
      ans += t * u; rem -= t;
    }
    return String(ans);
  };
  const cases = [[[[1, 3], [2, 2], [3, 1]], 4], [[[5, 10], [2, 5], [4, 7], [3, 9]], 10]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 1 + rnd(8) }, () => [1 + rnd(10), 1 + rnd(20)]), 1 + rnd(30)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];bt=sorted(((d[2+2*i+1],d[2+2*i]) for i in range(n)),reverse=True);ts=d[2+2*n];ans=0\nfor u,b in bt:t=min(b,ts);ans+=t*u;ts-=t\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]bt=new int[n][2];for(int i=0;i<n;i++){bt[i][0]=sc.nextInt();bt[i][1]=sc.nextInt();}int ts=sc.nextInt(),ans=0;Arrays.sort(bt,(a,b)->Integer.compare(b[1],a[1]));for(int[]x:bt){int t=Math.min(x[0],ts);ans+=t*x[1];ts-=t;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c,ts,ans=0;if(!(cin>>n>>c))return 0;vector<pair<int,int>>bt(n);for(int i=0;i<n;i++)cin>>bt[i].second>>bt[i].first;cin>>ts;sort(bt.rbegin(),bt.rend());for(auto&x:bt){int t=min(x.second,ts);ans+=t*x.first;ts-=t;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int b,u;}B;\nB bt[1005];\nint cmp(const void*x,const void*y){return ((B*)y)->u-((B*)x)->u;}\nint main(void){int n,c,ts,ans=0;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",&bt[i].b,&bt[i].u);scanf("%d",&ts);qsort(bt,n,sizeof(B),cmp);for(int i=0;i<n;i++){int t=bt[i].b<ts?bt[i].b:ts;ans+=t*bt[i].u;ts-=t;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-units-on-a-truck', title: 'Maximum Units on a Truck',
    description: 'Given boxTypes [numberOfBoxes, unitsPerBox] and truckSize, return the maximum total units that can be loaded.',
    inputFormat: 'Line 1: n 2. Next n lines: boxes units. Last line: truckSize.', outputFormat: 'Single integer.', constraints: '1 <= n <= 1000\n1 <= truckSize <= 10^6',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('reverse=True', 'reverse=False'),
      java: rs.java.replace('b[1],a[1]', 'a[1],b[1]'),
      cpp: rs.cpp.replace('rbegin(),bt.rend()', 'begin(),bt.end()'),
      c: rs.c.replace('((B*)y)->u-((B*)x)->u', '((B*)x)->u-((B*)y)->u'),
    },
    pairs: cases, makeCase: ([bt, ts]) => ({ input: `${bt.length} 2\n${bt.map(x => x.join(' ')).join('\n')}\n${ts}\n`, output: solve(bt, ts) }),
    explanations: ['1*3 + 2*2 + 1*1 = 8 units.', '5*10 + 3*9 + 2*7 = 91 units.'],
  }));
}

// 23. maximum-value-after-insertion
{
  const solve = (s, x) => {
    const ch = String(x);
    if (s[0] === '-') {
      for (let i = 1; i < s.length; i++) if (Number(s[i]) > x) return s.slice(0, i) + ch + s.slice(i);
      return s + ch;
    }
    for (let i = 0; i < s.length; i++) if (Number(s[i]) < x) return s.slice(0, i) + ch + s.slice(i);
    return s + ch;
  };
  const cases = [['99', 9], ['-13', 2], ['-132', 3], ['28824579515', 8]];
  for (let i = 0; i < 16; i++) {
    const neg = i % 2 === 1 ? '-' : '';
    const s = neg + Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(9)).join('');
    cases.push([s, 1 + rnd(9)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0];x=d[1]\nif s[0]=='-':\n    for i in range(1,len(s)):\n        if s[i]>x:print(s[:i]+x+s[i:]);sys.exit(0)\nelse:\n    for i in range(len(s)):\n        if s[i]<x:print(s[:i]+x+s[i:]);sys.exit(0)\nprint(s+x)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();char x=sc.next().charAt(0);int st=s.charAt(0)=='-'?1:0;for(int i=st;i<s.length();i++){if((st==1&&s.charAt(i)>x)||(st==0&&s.charAt(i)<x)){System.out.println(s.substring(0,i)+x+s.substring(i));return;}}System.out.println(s+x);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;char x;if(!(cin>>s>>x))return 0;int st=(s[0]=='-');for(size_t i=st;i<s.size();i++)if((st&&s[i]>x)||(!st&&s[i]<x)){cout<<s.substr(0,i)<<x<<s.substr(i)<<"\\n";return 0;}cout<<s<<x<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){char x;if(scanf("%100000s %c",s,&x)!=2)return 0;int st=(s[0]=='-'),pos=-1;for(int i=st;s[i];i++)if((st&&s[i]>x)||(!st&&s[i]<x)){pos=i;break;}if(pos==-1)printf("%s%c\\n",s,x);else{for(int i=0;i<pos;i++)putchar(s[i]);putchar(x);puts(s+pos);}return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-value-after-insertion', title: 'Maximum Value after Insertion',
    description: 'Insert digit x anywhere in integer string n (positive or negative) to maximize the resulting value.',
    inputFormat: 'Line 1: n. Line 2: x.', outputFormat: 'Resulting integer string.', constraints: '1 <= n.length <= 10^5\n1 <= x <= 9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s[i]>x', 's[i]>=x').replace('s[i]<x', 's[i]<=x'),
      java: rs.java.replace('s.charAt(i)>x', 's.charAt(i)>=x').replace('s.charAt(i)<x', 's.charAt(i)<=x'),
      cpp: rs.cpp.replace('s[i]>x', 's[i]>=x').replace('s[i]<x', 's[i]<=x'),
      c: rs.c.replace('s[i]>x', 's[i]>=x').replace('s[i]<x', 's[i]<=x'),
    },
    pairs: cases, makeCase: ([s, x]) => ({ input: `${s}\n${x}\n`, output: solve(s, x) }),
    explanations: ['"999" is maximum.', '"-123" is greater than "-213" or "-132".'],
  }));
}

// 24. maximum-value-at-a-given-index-in-a-bounded-array
{
  const solve = (n, idx, maxSum) => {
    const side = (v, len) => {
      if (v > len) return (v - 1 + v - len) * len / 2;
      return (v - 1) * v / 2 + (len - (v - 1));
    };
    let lo = 1, hi = maxSum, ans = 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const tot = mid + side(mid, idx) + side(mid, n - 1 - idx);
      if (tot <= maxSum) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return String(ans);
  };
  const cases = [[4, 2, 6], [6, 1, 10], [1, 0, 24], [3, 2, 18]];
  for (let i = 0; i < 16; i++) {
    const n = 1 + rnd(15), idx = rnd(n), ms = n + rnd(50);
    cases.push([n, idx, ms]);
  }
  const rs = {
    python: `import sys\nn,idx,ms=map(int,sys.stdin.read().split())\ndef side(v,L):return (2*v-1-L)*L//2 if v>L else (v-1)*v//2+(L-v+1)\nlo,hi,ans=1,ms,1\nwhile lo<=hi:\n    m=(lo+hi)//2\n    if m+side(m,idx)+side(m,n-1-idx)<=ms:ans=m;lo=m+1\n    else:hi=m-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static long side(long v,long L){return v>L?(2*v-1-L)*L/2:(v-1)*v/2+(L-v+1);}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong(),idx=sc.nextLong(),ms=sc.nextLong(),lo=1,hi=ms,ans=1;while(lo<=hi){long m=(lo+hi)>>>1;if(m+side(m,idx)+side(m,n-1-idx)<=ms){ans=m;lo=m+1;}else hi=m-1;}System.out.println(ans);}\n}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nlong long side(long long v,long long L){return v>L?(2*v-1-L)*L/2:(v-1)*v/2+(L-v+1);}\nint main(){long long n,idx,ms;if(!(cin>>n>>idx>>ms))return 0;long long lo=1,hi=ms,ans=1;while(lo<=hi){long long m=lo+(hi-lo)/2;if(m+side(m,idx)+side(m,n-1-idx)<=ms){ans=m;lo=m+1;}else hi=m-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long side(long long v,long long L){return v>L?(2*v-1-L)*L/2:(v-1)*v/2+(L-v+1);}\nint main(void){long long n,idx,ms;if(scanf("%lld%lld%lld",&n,&idx,&ms)!=3)return 0;long long lo=1,hi=ms,ans=1;while(lo<=hi){long long m=lo+(hi-lo)/2;if(m+side(m,idx)+side(m,n-1-idx)<=ms){ans=m;lo=m+1;}else hi=m-1;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-value-at-a-given-index-in-a-bounded-array', title: 'Maximum Value at a Given Index in a Bounded Array',
    description: 'Construct positive array nums of length n with |nums[i]-nums[i+1]| <= 1 and sum <= maxSum, maximizing nums[index].',
    inputFormat: '3 lines: n, index, maxSum.', outputFormat: 'Single integer.', constraints: '1 <= n <= maxSum <= 10^9\n0 <= index < n',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+(L-v+1)', ''),
      java: rs.java.replace('+(L-v+1)', ''),
      cpp: rs.cpp.replace('+(L-v+1)', ''),
      c: rs.c.replace('+(L-v+1)', ''),
    },
    pairs: cases, makeCase: ([n, idx, ms]) => ({ input: `${n}\n${idx}\n${ms}\n`, output: solve(n, idx, ms) }),
    explanations: ['[1, 2, 2, 1] achieves nums[2] = 2.', '[2, 3, 2, 1, 1, 1] achieves nums[1] = 3.'],
  }));
}

// 25. maximum-white-tiles-covered-by-a-carpet
{
  const solve = (tiles, clen) => {
    const t = [...tiles].sort((a, b) => a[0] - b[0]);
    let r = 0, cover = 0, ans = 0;
    for (let l = 0; l < t.length; l++) {
      const end = t[l][0] + clen - 1;
      while (r < t.length && t[r][1] <= end) { cover += t[r][1] - t[r][0] + 1; r++; }
      const part = r < t.length && t[r][0] <= end ? end - t[r][0] + 1 : 0;
      ans = Math.max(ans, cover + part);
      if (r > l) cover -= t[l][1] - t[l][0] + 1; else r = l + 1;
    }
    return String(ans);
  };
  const cases = [
    [[[1, 5], [10, 11], [12, 18], [20, 25], [30, 32]], 10],
    [[[10, 11], [1, 1]], 2],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 1 + rnd(8), arr = [];
    let pos = 1 + rnd(5);
    for (let j = 0; j < n; j++) { const len = 1 + rnd(6); arr.push([pos, pos + len - 1]); pos += len + 1 + rnd(4); }
    cases.push([arr, 1 + rnd(20)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];t=sorted((d[2+2*i],d[2+2*i+1]) for i in range(n));cl=d[2+2*n]\nr=cov=ans=0\nfor l in range(n):\n    end=t[l][0]+cl-1\n    while r<n and t[r][1]<=end:cov+=t[r][1]-t[r][0]+1;r+=1\n    part=max(0,end-t[r][0]+1) if r<n else 0\n    ans=max(ans,cov+part)\n    if r>l:cov-=t[l][1]-t[l][0]+1\n    else:r=l+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]t=new int[n][2];for(int i=0;i<n;i++){t[i][0]=sc.nextInt();t[i][1]=sc.nextInt();}int cl=sc.nextInt();Arrays.sort(t,Comparator.comparingInt(a->a[0]));int r=0,cov=0,ans=0;for(int l=0;l<n;l++){int end=t[l][0]+cl-1;while(r<n&&t[r][1]<=end){cov+=t[r][1]-t[r][0]+1;r++;}int part=r<n&&t[r][0]<=end?end-t[r][0]+1:0;ans=Math.max(ans,cov+part);if(r>l)cov-=t[l][1]-t[l][0]+1;else r=l+1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c,cl;if(!(cin>>n>>c))return 0;vector<pair<int,int>>t(n);for(int i=0;i<n;i++)cin>>t[i].first>>t[i].second;cin>>cl;sort(t.begin(),t.end());int r=0,cov=0,ans=0;for(int l=0;l<n;l++){int end=t[l].first+cl-1;while(r<n&&t[r].second<=end){cov+=t[r].second-t[r].first+1;r++;}int part=(r<n&&t[r].first<=end)?end-t[r].first+1:0;ans=max(ans,cov+part);if(r>l)cov-=t[l].second-t[l].first+1;else r=l+1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int l,r;}T;\nT t[50005];\nint cmp(const void*x,const void*y){return ((T*)x)->l-((T*)y)->l;}\nint main(void){int n,c,cl;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",&t[i].l,&t[i].r);scanf("%d",&cl);qsort(t,n,sizeof(T),cmp);int r=0,cov=0,ans=0;for(int l=0;l<n;l++){int end=t[l].l+cl-1;while(r<n&&t[r].r<=end){cov+=t[r].r-t[r].l+1;r++;}int part=(r<n&&t[r].l<=end)?end-t[r].l+1:0;if(cov+part>ans)ans=cov+part;if(r>l)cov-=t[l].r-t[l].l+1;else r=l+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14E.push(buildIntSpec({
    slug: 'maximum-white-tiles-covered-by-a-carpet', title: 'Maximum White Tiles Covered by a Carpet',
    description: 'Given non-overlapping white tile intervals and carpetLen, return the maximum number of white tiles covered by placing the carpet.',
    inputFormat: 'Line 1: n 2. Next n lines: l r. Last line: carpetLen.', outputFormat: 'Single integer.', constraints: '1 <= tiles.length <= 5 * 10^4\n1 <= l <= r <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cov+part', 'cov'),
      java: rs.java.replace('cov+part', 'cov'),
      cpp: rs.cpp.replace('cov+part', 'cov'),
      c: rs.c.replace('cov+part', 'cov'),
    },
    pairs: cases, makeCase: ([ts, cl]) => ({ input: `${ts.length} 2\n${ts.map(x => x.join(' ')).join('\n')}\n${cl}\n`, output: solve(ts, cl) }),
    explanations: ['Carpet starting at 10 covers 9 tiles.', 'Carpet starting at 10 covers 2 tiles.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch14E };
