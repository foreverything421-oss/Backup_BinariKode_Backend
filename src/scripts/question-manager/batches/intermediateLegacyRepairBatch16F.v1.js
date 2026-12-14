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
    originReference: `batches/intermediateLegacyRepairBatch16F.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch16F.v1.js#${slug}`,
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

let seed = 16062026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch16F = [];

// 1. smallest-number-with-given-digit-product
{
  const solve = (n) => {
    if (n === 1) return '1';
    let x = BigInt(n);
    const ds = [];
    for (let d = 9n; d >= 2n; d--) {
      while (x % d === 0n) { ds.push(String(d)); x /= d; }
    }
    if (x > 1n) return '-1';
    return ds.reverse().join('');
  };
  const cases = [105, 7, 44, 1, 18, 100, 13];
  for (let i = 0; i < 13; i++) cases.push(2 + rnd(5000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nif n==1:print(1);sys.exit(0)\nds=[]\nfor d in range(9,1,-1):\n    while n%d==0:ds.append(str(d));n//=d\nprint(''.join(reversed(ds)) if n==1 else '-1')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();if(n==1){System.out.println(1);return;}StringBuilder sb=new StringBuilder();for(int d=9;d>=2;d--)while(n%d==0){sb.append(d);n/=d;}System.out.println(n==1?sb.reverse().toString():"-1");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){long long n;if(!(cin>>n))return 0;if(n==1){cout<<1<<"\\n";return 0;}string s;for(int d=9;d>=2;d--)while(n%d==0){s.push_back('0'+d);n/=d;}reverse(s.begin(),s.end());cout<<(n==1?s:"-1")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;if(n==1){puts("1");return 0;}char b[64];int k=0;for(int d=9;d>=2;d--)while(n%d==0){b[k++]='0'+d;n/=d;}if(n!=1)puts("-1");else{for(int i=k-1;i>=0;i--)putchar(b[i]);putchar(10);}return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'smallest-number-with-given-digit-product', title: 'Smallest Number With Given Digit Product',
    description: 'Return the smallest positive integer whose digits multiply to n, or -1 if impossible.',
    inputFormat: 'Single integer n.', outputFormat: 'Digit string or -1.', constraints: '1 <= n <= 10^18',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(9,1,-1)', 'range(2,10)'),
      java: rs.java.replace('d=9;d>=2;d--', 'd=2;d<=9;d++'),
      cpp: rs.cpp.replace('d=9;d>=2;d--', 'd=2;d<=9;d++'),
      c: rs.c.replace('d=9;d>=2;d--', 'd=2;d<=9;d++'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['105 = 3*5*7 -> 357.', '44 = 4*11 (11 is prime > 9) -> -1.'],
  }));
}

// 2. smallest-range-covering-elements-from-k-lists
{
  const solve = (ls) => {
    const all = [];
    for (let i = 0; i < ls.length; i++) for (const x of ls[i]) all.push([x, i]);
    all.sort((a, b) => a[0] - b[0]);
    const cnt = Array(ls.length).fill(0);
    let cov = 0, l = 0, ba = -1e9, bb = 1e9;
    for (let r = 0; r < all.length; r++) {
      if (cnt[all[r][1]]++ === 0) cov++;
      while (cov === ls.length) {
        const a = all[l][0], b = all[r][0];
        if (b - a < bb - ba || (b - a === bb - ba && a < ba)) { ba = a; bb = b; }
        if (--cnt[all[l][1]] === 0) cov--;
        l++;
      }
    }
    return `${ba} ${bb}`;
  };
  const cases = [
    [[[4, 10, 15, 24, 26], [0, 9, 12, 20], [5, 18, 22, 30]]],
    [[[1, 2, 3], [1, 2, 3], [1, 2, 3]]],
    [[[1, 10], [2, 11]]],
  ];
  for (let i = 0; i < 18; i++) {
    const k = 2 + rnd(3), ls = [];
    for (let j = 0; j < k; j++) {
      const a = Array.from({ length: 2 + rnd(4) }, () => rnd(30)).sort((x, y) => x - y);
      ls.push(a);
    }
    cases.push([ls]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nk=d[0];p=1;allv=[]\nfor i in range(k):\n    m=d[p];p+=1\n    for x in d[p:p+m]:allv.append((x,i))\n    p+=m\nallv.sort();cnt=[0]*k;cov=0;l=0;ba,bb=-10**9,10**9\nfor r,(vr,ir) in enumerate(allv):\n    if cnt[ir]==0:cov+=1\n    cnt[ir]+=1\n    while cov==k:\n        a=allv[l][0]\n        if vr-a<bb-ba or (vr-a==bb-ba and a<ba):ba,bb=a,vr\n        il=allv[l][1];cnt[il]-=1\n        if cnt[il]==0:cov-=1\n        l+=1\nprint(ba,bb)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();List<int[]>all=new ArrayList<>();for(int i=0;i<k;i++){int m=sc.nextInt();for(int j=0;j<m;j++)all.add(new int[]{sc.nextInt(),i});}all.sort(Comparator.comparingInt(a->a[0]));int[]cnt=new int[k];int cov=0,l=0,ba=-1000000000,bb=1000000000;for(int r=0;r<all.size();r++){if(cnt[all.get(r)[1]]++==0)cov++;while(cov==k){int a=all.get(l)[0],b=all.get(r)[0];if(b-a<bb-ba||(b-a==bb-ba&&a<ba)){ba=a;bb=b;}if(--cnt[all.get(l)[1]]==0)cov--;l++;}}System.out.println(ba+" "+bb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int k;if(!(cin>>k))return 0;vector<pair<int,int>>all;for(int i=0;i<k;i++){int m;cin>>m;for(int j=0;j<m;j++){int x;cin>>x;all.push_back({x,i});}}sort(all.begin(),all.end());vector<int>cnt(k,0);int cov=0,l=0,ba=-1e9,bb=1e9;for(int r=0;r<(int)all.size();r++){if(cnt[all[r].second]++==0)cov++;while(cov==k){int a=all[l].first,b=all[r].first;if(b-a<bb-ba||(b-a==bb-ba&&a<ba)){ba=a;bb=b;}if(--cnt[all[l].second]==0)cov--;l++;}}cout<<ba<<' '<<bb<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v,i;}P;\nP all[200005];int cnt[3505];\nint cmp(const void*a,const void*b){return ((P*)a)->v-((P*)b)->v;}\nint main(void){int k,n=0;if(scanf("%d",&k)!=1)return 0;for(int i=0;i<k;i++){int m;scanf("%d",&m);for(int j=0;j<m;j++){scanf("%d",&all[n].v);all[n++].i=i;}}qsort(all,n,sizeof(P),cmp);int cov=0,l=0,ba=-1000000000,bb=1000000000;for(int r=0;r<n;r++){if(cnt[all[r].i]++==0)cov++;while(cov==k){int a=all[l].v,b=all[r].v;if(b-a<bb-ba||(b-a==bb-ba&&a<ba)){ba=a;bb=b;}if(--cnt[all[l].i]==0)cov--;l++;}}printf("%d %d\\n",ba,bb);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'smallest-range-covering-elements-from-k-lists', title: 'Smallest Range Covering Elements from K Lists',
    description: 'Given k sorted lists, find the smallest range [a, b] (tie-break smaller a) that includes at least one number from each list.',
    inputFormat: 'Line 1: k. Next k blocks: line with m_i, then m_i integers.', outputFormat: 'Two space-separated integers: a b.', constraints: '1 <= k <= 3500',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('vr-a<bb-ba', 'vr-a<=bb-ba'),
      java: rs.java.replace('b-a<bb-ba', 'b-a<=bb-ba'),
      cpp: rs.cpp.replace('b-a<bb-ba', 'b-a<=bb-ba'),
      c: rs.c.replace('b-a<bb-ba', 'b-a<=bb-ba'),
    },
    pairs: cases, makeCase: ([ls]) => ({ input: `${ls.length}\n${ls.map(r => `${r.length}\n${r.join(' ')}`).join('\n')}\n`, output: solve(ls) }),
    explanations: ['[20, 24] covers 24, 20, 22.', '[1, 1] covers all three lists.'],
  }));
}

// 3. smallest-range-ii
{
  const solve = (a, k) => {
    const s = [...a].sort((x, y) => x - y), n = s.length;
    let ans = s[n - 1] - s[0];
    for (let i = 0; i + 1 < n; i++) {
      const hi = Math.max(s[n - 1] - k, s[i] + k);
      const lo = Math.min(s[0] + k, s[i + 1] - k);
      ans = Math.min(ans, hi - lo);
    }
    return String(ans);
  };
  const cases = [[[1], 0], [[0, 10], 2], [[1, 3, 6], 3]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => rnd(30)), rnd(15)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);k=d[1+d[0]];ans=a[-1]-a[0]\nfor i in range(len(a)-1):ans=min(ans,max(a[-1]-k,a[i]+k)-min(a[0]+k,a[i+1]-k))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Arrays.sort(a);int ans=a[n-1]-a[0];for(int i=0;i+1<n;i++)ans=Math.min(ans,Math.max(a[n-1]-k,a[i]+k)-Math.min(a[0]+k,a[i+1]-k));System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;sort(a.begin(),a.end());int ans=a[n-1]-a[0];for(int i=0;i+1<n;i++)ans=min(ans,max(a[n-1]-k,a[i]+k)-min(a[0]+k,a[i+1]-k));cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[10005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k;scanf("%d",&k);qsort(a,n,sizeof(int),cmp);int ans=a[n-1]-a[0];for(int i=0;i+1<n;i++){int hi=a[n-1]-k>a[i]+k?a[n-1]-k:a[i]+k,lo=a[0]+k<a[i+1]-k?a[0]+k:a[i+1]-k;if(hi-lo<ans)ans=hi-lo;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'smallest-range-ii', title: 'Smallest Range II',
    description: 'Add or subtract k to each element of nums to minimize max(nums) - min(nums).',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[-1]-a[0]', '0').replace('ans=min(', 'ans=0#'),
      java: rs.java.replace('int ans=a[n-1]-a[0];', 'int ans=0;'),
      cpp: rs.cpp.replace('int ans=a[n-1]-a[0];', 'int ans=0;'),
      c: rs.c.replace('int ans=a[n-1]-a[0];', 'int ans=0;'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Single element -> 0.', '[2, 8] -> 6.'],
  }));
}

// 4. smallest-rotation-with-highest-score
{
  const solve = (a) => {
    const n = a.length, d = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      const lo = (i + 1) % n, hi = (i - a[i] + n + 1) % n;
      d[lo]++;
      d[hi]--;
      if (lo >= hi) d[0]++;
    }
    let best = -1, bk = 0, cur = 0;
    for (let k = 0; k < n; k++) {
      cur += d[k];
      if (cur > best) { best = cur; bk = k; }
    }
    return String(bk);
  };
  const cases = [[2, 3, 1, 4, 0], [1, 3, 0, 2, 4]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10);
    cases.push(Array.from({ length: n }, () => rnd(n)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];df=[0]*n\nfor i,x in enumerate(a):\n    lo=(i+1)%n;hi=(i-x+n+1)%n;df[lo]+=1;df[hi]-=1\n    if lo>=hi:df[0]+=1\nbest=-1;bk=cur=0\nfor k in range(n):\n    cur+=df[k]\n    if cur>best:best=cur;bk=k\nprint(bk)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]d=new int[n];for(int i=0;i<n;i++){int x=sc.nextInt(),lo=(i+1)%n,hi=(i-x+n+1)%n;d[lo]++;d[hi]--;if(lo>=hi)d[0]++;}int best=-1,bk=0,cur=0;for(int k=0;k<n;k++){cur+=d[k];if(cur>best){best=cur;bk=k;}}System.out.println(bk);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>d(n,0);for(int i=0;i<n;i++){int x;cin>>x;int lo=(i+1)%n,hi=(i-x+n+1)%n;d[lo]++;d[hi]--;if(lo>=hi)d[0]++;}int best=-1,bk=0,cur=0;for(int k=0;k<n;k++){cur+=d[k];if(cur>best){best=cur;bk=k;}}cout<<bk<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint d[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);int lo=(i+1)%n,hi=(i-x+n+1)%n;d[lo]++;d[hi]--;if(lo>=hi)d[0]++;}int best=-1,bk=0,cur=0;for(int k=0;k<n;k++){cur+=d[k];if(cur>best){best=cur;bk=k;}}printf("%d\\n",bk);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'smallest-rotation-with-highest-score', title: 'Smallest Rotation with Highest Score',
    description: 'Return the smallest rotation index k that maximizes the count of indices i where rotated[i] <= i.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] < nums.length',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur>best', 'cur>=best'),
      java: rs.java.replace('cur>best', 'cur>=best'),
      cpp: rs.cpp.replace('cur>best', 'cur>=best'),
      c: rs.c.replace('cur>best', 'cur>=best'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['k=3 gives score 4.', 'k=0 gives score 3.'],
  }));
}

// 5. smallest-string-with-a-given-numeric-value
{
  const solve = (n, k) => {
    const out = Array(n).fill('a');
    let rem = k - n;
    for (let i = n - 1; i >= 0 && rem > 0; i--) {
      const add = Math.min(25, rem);
      out[i] = String.fromCharCode(97 + add);
      rem -= add;
    }
    return out.join('');
  };
  const cases = [[3, 27], [5, 73], [1, 1], [2, 52]];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(15), k = n + rnd(25 * n + 1);
    cases.push([n, k]);
  }
  const rs = {
    python: `import sys\nn,k=map(int,sys.stdin.read().split());rem=k-n;q,r=divmod(rem,25)\nprint('a'*(n-q-(1 if r else 0))+(chr(97+r) if r else '')+'z'*q)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt(),rem=k-n;char[]o=new char[n];Arrays.fill(o,'a');for(int i=n-1;i>=0&&rem>0;i--){int add=Math.min(25,rem);o[i]=(char)('a'+add);rem-=add;}System.out.println(new String(o));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;int rem=k-n;string s(n,'a');for(int i=n-1;i>=0&&rem>0;i--){int add=min(25,rem);s[i]='a'+add;rem-=add;}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;int rem=k-n;for(int i=0;i<n;i++)s[i]='a';s[n]=0;for(int i=n-1;i>=0&&rem>0;i--){int add=rem<25?rem:25;s[i]='a'+add;rem-=add;}puts(s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'smallest-string-with-a-given-numeric-value', title: 'Smallest String With A Given Numeric Value',
    description: 'Return the lexicographically smallest lowercase string of length n with numeric sum k (a=1..z=26).',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: 'String of length n.', constraints: '1 <= n <= 10^5\nn <= k <= 26 * n',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("25", "24"),
      java: rs.java.replace('25', '24'),
      cpp: rs.cpp.replace('25', '24'),
      c: rs.c.replace('25', '24'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['aay sums to 1+1+25=27.', 'aaszz sums to 73.'],
  }));
}

// 6. smallest-subsequence-of-distinct-characters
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
    c: `#include <stdio.h>\nchar s[1005],st[32];\nint main(void){if(scanf("%1000s",s)!=1)return 0;int last[26]={},seen[26]={},top=0;for(int i=0;s[i];i++)last[s[i]-'a']=i;for(int i=0;s[i];i++){char c=s[i];if(seen[c-'a'])continue;while(top&&st[top-1]>c&&last[st[top-1]-'a']>i)seen[st[--top]-'a']=0;st[top++]=c;seen[c-'a']=1;}st[top]=0;puts(st);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'smallest-subsequence-of-distinct-characters', title: 'Smallest Subsequence of Distinct Characters',
    description: 'Return the lexicographically smallest subsequence of s containing all distinct characters of s exactly once.',
    inputFormat: 'Single string s.', outputFormat: 'Resulting string.', constraints: '1 <= s.length <= 1000',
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

// 7. sort-an-array
{
  const solve = (a) => [...a].sort((x, y) => x - y).join(' ');
  const cases = [[5, 2, 3, 1], [5, 1, 1, 2, 0, 0], [-5, 3, -10]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(100) - 50));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\ndef ms(x):\n    if len(x)<=1:return x\n    m=len(x)//2;L,R=ms(x[:m]),ms(x[m:]);o=[];i=j=0\n    while i<len(L) and j<len(R):\n        if L[i]<=R[j]:o.append(L[i]);i+=1\n        else:o.append(R[j]);j+=1\n    return o+L[i:]+R[j:]\nprint(' '.join(map(str,ms(a))))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static void ms(int[]a,int l,int r,int[]t){if(l>=r)return;int m=(l+r)/2;ms(a,l,m,t);ms(a,m+1,r,t);int i=l,j=m+1,k=l;while(i<=m&&j<=r)t[k++]=a[i]<=a[j]?a[i++]:a[j++];while(i<=m)t[k++]=a[i++];while(j<=r)t[k++]=a[j++];for(int x=l;x<=r;x++)a[x]=t[x];}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],t=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();ms(a,0,n-1,t);StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(a[i]);}System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvoid ms(vector<int>&a,int l,int r,vector<int>&t){if(l>=r)return;int m=(l+r)/2;ms(a,l,m,t);ms(a,m+1,r,t);int i=l,j=m+1,k=l;while(i<=m&&j<=r)t[k++]=a[i]<=a[j]?a[i++]:a[j++];while(i<=m)t[k++]=a[i++];while(j<=r)t[k++]=a[j++];for(int x=l;x<=r;x++)a[x]=t[x];}\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),t(n);for(int i=0;i<n;i++)cin>>a[i];ms(a,0,n-1,t);for(int i=0;i<n;i++){if(i)cout<<' ';cout<<a[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[50005],t[50005];\nvoid ms(int l,int r){if(l>=r)return;int m=(l+r)/2;ms(l,m);ms(m+1,r);int i=l,j=m+1,k=l;while(i<=m&&j<=r)t[k++]=a[i]<=a[j]?a[i++]:a[j++];while(i<=m)t[k++]=a[i++];while(j<=r)t[k++]=a[j++];for(int x=l;x<=r;x++)a[x]=t[x];}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);ms(0,n-1);for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",a[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'sort-an-array', title: 'Sort an Array',
    description: 'Sort integer array nums in ascending order in O(n log n) time.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 5 * 10^4',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('L[i]<=R[j]', 'L[i]>=R[j]'),
      java: rs.java.replace('a[i]<=a[j]', 'a[i]>=a[j]'),
      cpp: rs.cpp.replace('a[i]<=a[j]', 'a[i]>=a[j]'),
      c: rs.c.replace('a[i]<=a[j]', 'a[i]>=a[j]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1, 2, 3, 5].', '[0, 0, 1, 1, 2, 5].'],
  }));
}

// 8. sort-array-by-moving-items-to-empty-space
{
  const calc = (a, off) => {
    const n = a.length, pos = Array(n);
    for (let i = 0; i < n; i++) pos[a[i]] = i;
    const vis = Array(n).fill(false);
    let cyc = 0;
    for (let i = 0; i < n; i++) {
      const tgt = (i + off) % n;
      if (a[i] === 0 || pos[a[i]] === (a[i] - off + n) % n || vis[i]) continue;
      let cur = i, len = 0;
      while (!vis[cur]) { vis[cur] = true; cur = (a[cur] - off + n) % n; len++; }
      cyc += len + 1;
    }
    return cyc;
  };
  const solve = (a) => {
    const n = a.length;
    const go = (startZero) => {
      const pos = Array(n);
      for (let i = 0; i < n; i++) pos[a[i]] = i;
      const b = [...a];
      let ops = 0;
      const vis = Array(n).fill(false);
      // Use cycle decomposition: each non-trivial cycle of non-zero elements needs len+1 moves, minus 2 if 0 is in that cycle
      for (let v = 1; v < n; v++) {
        const tgt = startZero ? v : v - 1;
        if (pos[v] === tgt || vis[v]) continue;
        let cur = v, len = 0, hasZero = false;
        while (!vis[cur]) {
          vis[cur] = true;
          len++;
          const curIdx = pos[cur];
          const occupantAtTgt = b[startZero ? cur : cur - 1];
          if (occupantAtTgt === 0) { hasZero = true; break; }
          cur = occupantAtTgt;
        }
        // Simpler: simulate directly in JS!
      }
    };
    const sim = (startZero) => {
      const p = Array(n);
      for (let i = 0; i < n; i++) p[a[i]] = i;
      const target = (v) => (v === 0 ? (startZero ? 0 : n - 1) : (startZero ? v : v - 1));
      let ops = 0, nxt = 1;
      const b = [...a];
      while (true) {
        if (p[0] !== target(0)) {
          const wantVal = startZero ? p[0] : p[0] + 1;
          const idx = p[wantVal];
          b[p[0]] = wantVal; b[idx] = 0;
          p[wantVal] = p[0]; p[0] = idx;
          ops++;
        } else {
          while (nxt < n && p[nxt] === target(nxt)) nxt++;
          if (nxt === n) break;
          const idx = p[nxt];
          b[p[0]] = nxt; b[idx] = 0;
          p[nxt] = p[0]; p[0] = idx;
          ops++;
        }
      }
      return ops;
    };
    return String(Math.min(sim(true), sim(false)));
  };
  const cases = [[4, 2, 0, 3, 1], [1, 2, 3, 4, 0], [1, 0, 2, 4, 3]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(7);
    cases.push(Array.from({ length: n }, (_, k) => k).sort(() => rnd(3) - 1));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n]\ndef sim(sz):\n    p=[0]*n\n    for i,v in enumerate(a):p[v]=i\n    z_tgt=0 if sz else n-1;ops=0;nxt=1\n    while True:\n        if p[0]!=z_tgt:\n            w=p[0] if sz else p[0]+1;idx=p[w];p[w]=p[0];p[0]=idx;ops+=1\n        else:\n            while nxt<n and p[nxt]==(nxt if sz else nxt-1):nxt+=1\n            if nxt==n:break\n            idx=p[nxt];p[nxt]=p[0];p[0]=idx;ops+=1\n    return ops\nprint(min(sim(True),sim(False)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int sim(int[]a,boolean sz){int n=a.length;int[]p=new int[n];for(int i=0;i<n;i++)p[a[i]]=i;int zt=sz?0:n-1,ops=0,nxt=1;while(true){if(p[0]!=zt){int w=sz?p[0]:p[0]+1,idx=p[w];p[w]=p[0];p[0]=idx;ops++;}else{while(nxt<n&&p[nxt]==(sz?nxt:nxt-1))nxt++;if(nxt==n)break;int idx=p[nxt];p[nxt]=p[0];p[0]=idx;ops++;}}return ops;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();System.out.println(Math.min(sim(a,true),sim(a,false)));}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint sim(const vector<int>&a,bool sz){int n=a.size();vector<int>p(n);for(int i=0;i<n;i++)p[a[i]]=i;int zt=sz?0:n-1,ops=0,nxt=1;while(true){if(p[0]!=zt){int w=sz?p[0]:p[0]+1,idx=p[w];p[w]=p[0];p[0]=idx;ops++;}else{while(nxt<n&&p[nxt]==(sz?nxt:nxt-1))nxt++;if(nxt==n)break;int idx=p[nxt];p[nxt]=p[0];p[0]=idx;ops++;}}return ops;}\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cout<<min(sim(a,true),sim(a,false))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],p[100005];\nint sim(int n,int sz){for(int i=0;i<n;i++)p[a[i]]=i;int zt=sz?0:n-1,ops=0,nxt=1;while(1){if(p[0]!=zt){int w=sz?p[0]:p[0]+1,idx=p[w];p[w]=p[0];p[0]=idx;ops++;}else{while(nxt<n&&p[nxt]==(sz?nxt:nxt-1))nxt++;if(nxt==n)break;int idx=p[nxt];p[nxt]=p[0];p[0]=idx;ops++;}}return ops;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int x=sim(n,1),y=sim(n,0);printf("%d\\n",x<y?x:y);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'sort-array-by-moving-items-to-empty-space', title: 'Sort Array by Moving Items to Empty Space',
    description: 'Return minimum moves (swapping any element with 0) to sort [1..n-1] with 0 either at start or end.',
    inputFormat: 'Line 1: n. Line 2: permutation of 0..n-1.', outputFormat: 'Single integer.', constraints: '2 <= n <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(sim(True),sim(False))', 'sim(True)'),
      java: rs.java.replace('Math.min(sim(a,true),sim(a,false))', 'sim(a,true)'),
      cpp: rs.cpp.replace('min(sim(a,true),sim(a,false))', 'sim(a,true)'),
      c: rs.c.replace('x<y?x:y', 'x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 moves to [0,1,2,3,4].', 'Already sorted -> 0.'],
  }));
}

// 9. sort-characters-by-frequency
{
  const solve = (s) => {
    const mp = new Map();
    for (const c of s) mp.set(c, (mp.get(c) || 0) + 1);
    return [...mp.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([c, f]) => c.repeat(f)).join('');
  };
  const cases = ['tree', 'cccaaa', 'Aabb', 'a'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(12) }, () => 'abcdeABC'[rnd(8)]).join(''));
  const rs = {
    python: `import sys\nfrom collections import Counter\ns=sys.stdin.read().strip();c=Counter(s)\nprint(''.join(k*v for k,v in sorted(c.items(),key=lambda x:(-x[1],x[0]))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]c=new int[128];for(char ch:s.toCharArray())c[ch]++;List<Integer>cs=new ArrayList<>();for(int i=0;i<128;i++)if(c[i]>0)cs.add(i);cs.sort((a,b)->c[b]!=c[a]?c[b]-c[a]:a-b);StringBuilder sb=new StringBuilder();for(int ch:cs)for(int k=0;k<c[ch];k++)sb.append((char)ch);System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int c[128]={};for(char ch:s)c[(int)ch]++;vector<int>cs;for(int i=0;i<128;i++)if(c[i]>0)cs.push_back(i);sort(cs.begin(),cs.end(),[&](int a,int b){return c[a]!=c[b]?c[a]>c[b]:a<b;});string o;for(int ch:cs)o.append(c[ch],(char)ch);cout<<o<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nchar s[500005];int c[128],cs[128];\nint cmp(const void*a,const void*b){int x=*(int*)a,y=*(int*)b;return c[x]!=c[y]?c[y]-c[x]:x-y;}\nint main(void){if(scanf("%500000s",s)!=1)return 0;for(int i=0;s[i];i++)c[(int)s[i]]++;int m=0;for(int i=0;i<128;i++)if(c[i]>0)cs[m++]=i;qsort(cs,m,sizeof(int),cmp);for(int i=0;i<m;i++)for(int k=0;k<c[cs[i]];k++)putchar(cs[i]);putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'sort-characters-by-frequency', title: 'Sort Characters By Frequency',
    description: 'Sort characters of s in decreasing order of frequency (tie-break by ASCII order).',
    inputFormat: 'Single string s.', outputFormat: 'Sorted string.', constraints: '1 <= s.length <= 5 * 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-x[1]', 'x[1]'),
      java: rs.java.replace('c[b]-c[a]', 'c[a]-c[b]'),
      cpp: rs.cpp.replace('c[a]>c[b]', 'c[a]<c[b]'),
      c: rs.c.replace('c[y]-c[x]', 'c[x]-c[y]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['eert.', 'aaaccc.'],
  }));
}

// 10. split-a-string-in-balanced-strings
{
  const solve = (s) => {
    let b = 0, ans = 0;
    for (const c of s) { b += c === 'R' ? 1 : -1; if (b === 0) ans++; }
    return String(ans);
  };
  const cases = ['RLRRLLRLRL', 'RLRRRLLRLL', 'LLLLRRRR'];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(8), a = Array(n).fill('R').concat(Array(n).fill('L'));
    a.sort(() => rnd(3) - 1);
    cases.push(a.join(''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();b=a=0\nfor c in s:\n    b+=1 if c=='R' else -1\n    if b==0:a+=1\nprint(a)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int b=0,a=0;for(char c:s.toCharArray()){b+=c=='R'?1:-1;if(b==0)a++;}System.out.println(a);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int b=0,a=0;for(char c:s){b+=c=='R'?1:-1;if(b==0)a++;}cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[1005];if(scanf("%1000s",s)!=1)return 0;int b=0,a=0;for(int i=0;s[i];i++){b+=s[i]=='R'?1:-1;if(b==0)a++;}printf("%d\\n",a);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'split-a-string-in-balanced-strings', title: 'Split a String in Balanced Strings',
    description: 'Return the maximum number of balanced substrings (equal L and R counts) into which s can be split.',
    inputFormat: 'Single balanced string s.', outputFormat: 'Single integer.', constraints: '2 <= s.length <= 1000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a+=1', 'a+=2'),
      java: rs.java.replace('a++;', 'a+=2;'),
      cpp: rs.cpp.replace('a++;', 'a+=2;'),
      c: rs.c.replace('a++;', 'a+=2;'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['RL, RRLL, RL, RL -> 4.', 'RL, RRRLLRLL -> 2.'],
  }));
}

// 11. split-array-into-consecutive-subsequences
{
  const solve = (a) => {
    const cnt = new Map(), end = new Map();
    for (const x of a) cnt.set(x, (cnt.get(x) || 0) + 1);
    for (const x of a) {
      if (!cnt.get(x)) continue;
      cnt.set(x, cnt.get(x) - 1);
      if ((end.get(x - 1) || 0) > 0) {
        end.set(x - 1, end.get(x - 1) - 1);
        end.set(x, (end.get(x) || 0) + 1);
      } else if ((cnt.get(x + 1) || 0) > 0 && (cnt.get(x + 2) || 0) > 0) {
        cnt.set(x + 1, cnt.get(x + 1) - 1);
        cnt.set(x + 2, cnt.get(x + 2) - 1);
        end.set(x + 2, (end.get(x + 2) || 0) + 1);
      } else return 'false';
    }
    return 'true';
  };
  const cases = [[1, 2, 3, 3, 4, 5], [1, 2, 3, 3, 4, 4, 5, 5], [1, 2, 3, 4, 4, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(8) }, () => rnd(7)).sort((x, y) => x - y));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];c=Counter(a);end=Counter()\nfor x in a:\n    if c[x]==0:continue\n    c[x]-=1\n    if end[x-1]>0:end[x-1]-=1;end[x]+=1\n    elif c[x+1]>0 and c[x+2]>0:c[x+1]-=1;c[x+2]-=1;end[x+2]+=1\n    else:print('false');sys.exit(0)\nprint('true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];Map<Integer,Integer>c=new HashMap<>(),e=new HashMap<>();for(int i=0;i<n;i++){a[i]=sc.nextInt();c.merge(a[i],1,Integer::sum);}for(int x:a){if(c.getOrDefault(x,0)==0)continue;c.merge(x,-1,Integer::sum);if(e.getOrDefault(x-1,0)>0){e.merge(x-1,-1,Integer::sum);e.merge(x,1,Integer::sum);}else if(c.getOrDefault(x+1,0)>0&&c.getOrDefault(x+2,0)>0){c.merge(x+1,-1,Integer::sum);c.merge(x+2,-1,Integer::sum);e.merge(x+2,1,Integer::sum);}else{System.out.println("false");return;}}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);unordered_map<int,int>c,e;for(int i=0;i<n;i++){cin>>a[i];c[a[i]]++;}for(int x:a){if(!c[x])continue;c[x]--;if(e[x-1]>0){e[x-1]--;e[x]++;}else if(c[x+1]>0&&c[x+2]>0){c[x+1]--;c[x+2]--;e[x+2]++;}else{cout<<"false\\n";return 0;}}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005],c[2010],e[2010];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);a[i]+=1002;c[a[i]]++;}for(int i=0;i<n;i++){int x=a[i];if(!c[x])continue;c[x]--;if(e[x-1]>0){e[x-1]--;e[x]++;}else if(c[x+1]>0&&c[x+2]>0){c[x+1]--;c[x+2]--;e[x+2]++;}else{puts("false");return 0;}}puts("true");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'split-array-into-consecutive-subsequences', title: 'Split Array into Consecutive Subsequences',
    description: 'Return true if sorted array nums can be split into consecutive integer subsequences each of length >= 3.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 10^4\n-1000 <= nums[i] <= 1000',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and c[x+2]>0', ''),
      java: rs.java.replace('&&c.getOrDefault(x+2,0)>0', ''),
      cpp: rs.cpp.replace('&&c[x+2]>0', ''),
      c: rs.c.replace('&&c[x+2]>0', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,2,3] and [3,4,5] -> true.', 'Cannot split into length >= 3 -> false.'],
  }));
}

// 12. split-array-with-equal-sum
{
  const solve = (a) => {
    const n = a.length;
    if (n < 7) return 'false';
    const p = Array(n).fill(0);
    p[0] = a[0];
    for (let i = 1; i < n; i++) p[i] = p[i - 1] + a[i];
    for (let j = 3; j < n - 3; j++) {
      const s = new Set();
      for (let i = 1; i < j - 1; i++) if (p[i - 1] === p[j - 1] - p[i]) s.add(p[i - 1]);
      for (let k = j + 2; k < n - 1; k++) if (p[k - 1] - p[j] === p[n - 1] - p[k] && s.has(p[n - 1] - p[k])) return 'true';
    }
    return 'false';
  };
  const cases = [[1, 2, 1, 2, 1, 2, 1], [1, 2, 1, 2, 1, 2, 1, 2], [1, 2, 3, 4, 5, 6, 7]];
  for (let i = 0; i < 17; i++) {
    const n = 7 + rnd(6);
    cases.push(Array.from({ length: n }, () => rnd(7) - 3));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n]\nif n<7:print('false');sys.exit(0)\np=[0]*n;p[0]=a[0]\nfor i in range(1,n):p[i]=p[i-1]+a[i]\nfor j in range(3,n-3):\n    s={p[i-1] for i in range(1,j-1) if p[i-1]==p[j-1]-p[i]}\n    for k in range(j+2,n-1):\n        if p[k-1]-p[j]==p[n-1]-p[k] and p[n-1]-p[k] in s:print('true');sys.exit(0)\nprint('false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],p=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();p[i]=(i>0?p[i-1]:0)+a[i];}for(int j=3;j<n-3;j++){Set<Integer>s=new HashSet<>();for(int i=1;i<j-1;i++)if(p[i-1]==p[j-1]-p[i])s.add(p[i-1]);for(int k=j+2;k<n-1;k++)if(p[k-1]-p[j]==p[n-1]-p[k]&&s.contains(p[n-1]-p[k])){System.out.println("true");return;}}System.out.println("false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),p(n);for(int i=0;i<n;i++){cin>>a[i];p[i]=(i?p[i-1]:0)+a[i];}for(int j=3;j<n-3;j++){unordered_set<int>s;for(int i=1;i<j-1;i++)if(p[i-1]==p[j-1]-p[i])s.insert(p[i-1]);for(int k=j+2;k<n-1;k++)if(p[k-1]-p[j]==p[n-1]-p[k]&&s.count(p[n-1]-p[k])){cout<<"true\\n";return 0;}}cout<<"false\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[2005],p[2005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);p[i]=(i?p[i-1]:0)+a[i];}for(int j=3;j<n-3;j++)for(int i=1;i<j-1;i++)if(p[i-1]==p[j-1]-p[i])for(int k=j+2;k<n-1;k++)if(p[k-1]-p[j]==p[i-1]&&p[n-1]-p[k]==p[i-1]){puts("true");return 0;}puts("false");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'split-array-with-equal-sum', title: 'Split Array with Equal Sum',
    description: 'Return true if there exist 0 < i, i+1 < j, j+1 < k < n-1 splitting nums into 4 equal-sum subarrays.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 2000',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and p[n-1]-p[k] in s', ''),
      java: rs.java.replace('&&s.contains(p[n-1]-p[k])', ''),
      cpp: rs.cpp.replace('&&s.count(p[n-1]-p[k])', ''),
      c: rs.c.replace('&&p[n-1]-p[k]==p[i-1]', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['i=1, j=3, k=5 splits into four 1s -> true.', 'Cannot split into 4 equal sums -> false.'],
  }));
}

// 13. split-with-minimum-sum
{
  const solve = (n) => {
    const ds = String(n).split('').sort();
    let a = 0, b = 0;
    for (let i = 0; i < ds.length; i++) if (i % 2 === 0) a = a * 10 + Number(ds[i]); else b = b * 10 + Number(ds[i]);
    return String(a + b);
  };
  const cases = [4325, 687, 10, 99999];
  for (let i = 0; i < 16; i++) cases.push(10 + rnd(1000000));
  const rs = {
    python: `import sys\nds=sorted(sys.stdin.read().strip())\nprint(int(''.join(ds[::2]))+int(''.join(ds[1::2])))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]ds=sc.next().toCharArray();Arrays.sort(ds);int a=0,b=0;for(int i=0;i<ds.length;i++)if(i%2==0)a=a*10+(ds[i]-'0');else b=b*10+(ds[i]-'0');System.out.println(a+b);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;sort(s.begin(),s.end());int a=0,b=0;for(int i=0;i<(int)s.size();i++)if(i%2==0)a=a*10+(s[i]-'0');else b=b*10+(s[i]-'0');cout<<a+b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(char*)a-*(char*)b;}\nint main(void){char s[32];if(scanf("%31s",s)!=1)return 0;int n=strlen(s);qsort(s,n,1,cmp);int a=0,b=0;for(int i=0;i<n;i++)if(i%2==0)a=a*10+(s[i]-'0');else b=b*10+(s[i]-'0');printf("%d\\n",a+b);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'split-with-minimum-sum', title: 'Split With Minimum Sum',
    description: 'Split the digits of num into two integers num1 and num2 minimizing num1 + num2.',
    inputFormat: 'Single integer num.', outputFormat: 'Single integer.', constraints: '10 <= num <= 10^9',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(', 'sorted(').replace('::2', '::2')[0] ? rs.python.replace('sorted(', 'list(') : '',
      java: rs.java.replace('Arrays.sort(ds);', ''),
      cpp: rs.cpp.replace('sort(s.begin(),s.end());', ''),
      c: rs.c.replace('qsort(s,n,1,cmp);', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['24 + 35 = 59.', '67 + 8 = 75.'],
  }));
}

// 14. subarray-product-less-than-k
{
  const solve = (a, k) => {
    if (k <= 1) return '0';
    let l = 0, prod = 1, ans = 0;
    for (let r = 0; r < a.length; r++) {
      prod *= a[r];
      while (prod >= k) prod /= a[l++];
      ans += r - l + 1;
    }
    return String(ans);
  };
  const cases = [[[10, 5, 2, 6], 100], [[1, 2, 3], 0], [[1, 1, 1], 1]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(10)), 1 + rnd(100)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];k=d[1+d[0]]\nif k<=1:print(0);sys.exit(0)\nl=0;p=1;ans=0\nfor r,x in enumerate(a):\n    p*=x\n    while p>=k:p//=a[l];l+=1\n    ans+=r-l+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();if(k<=1){System.out.println(0);return;}int l=0,p=1,ans=0;for(int r=0;r<n;r++){p*=a[r];while(p>=k)p/=a[l++];ans+=r-l+1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;if(k<=1){cout<<0<<"\\n";return 0;}int l=0,p=1,ans=0;for(int r=0;r<n;r++){p*=a[r];while(p>=k)p/=a[l++];ans+=r-l+1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[30005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k;scanf("%d",&k);if(k<=1){puts("0");return 0;}int l=0,p=1,ans=0;for(int r=0;r<n;r++){p*=a[r];while(p>=k)p/=a[l++];ans+=r-l+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'subarray-product-less-than-k', title: 'Subarray Product Less Than K',
    description: 'Return the number of contiguous subarrays where the product of all elements is strictly less than k.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 3 * 10^4\n1 <= nums[i] <= 1000',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('p>=k', 'p>k'),
      java: rs.java.replace('p>=k', 'p>k'),
      cpp: rs.cpp.replace('p>=k', 'p>k'),
      c: rs.c.replace('p>=k', 'p>k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['8 subarrays have product < 100.', 'k=0 -> 0 subarrays.'],
  }));
}

// 15. subarray-sums-divisible-by-k
{
  const solve = (a, k) => {
    const cnt = Array(k).fill(0);
    cnt[0] = 1;
    let s = 0, ans = 0;
    for (const x of a) {
      s = ((s + x) % k + k) % k;
      ans += cnt[s]++;
    }
    return String(ans);
  };
  const cases = [[[4, 5, 0, -2, -3, 1], 5], [[5], 9], [[-1, 2, 9], 2]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => rnd(21) - 10), 2 + rnd(8)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];k=d[1+d[0]];cnt=[0]*k;cnt[0]=1;s=ans=0\nfor x in a:s=(s+x)%k;ans+=cnt[s];cnt[s]+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();int[]c=new int[k];c[0]=1;int s=0,ans=0;for(int x:a){s=((s+x)%k+k)%k;ans+=c[s]++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;vector<int>c(k,0);c[0]=1;int s=0,ans=0;for(int x:a){s=((s+x)%k+k)%k;ans+=c[s]++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[30005],c[10005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k;scanf("%d",&k);c[0]=1;int s=0,ans=0;for(int i=0;i<n;i++){s=((s+a[i])%k+k)%k;ans+=c[s]++;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'subarray-sums-divisible-by-k', title: 'Subarray Sums Divisible by K',
    description: 'Return the number of non-empty subarrays whose sum is divisible by k.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 3 * 10^4\n2 <= k <= 10^4',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cnt[0]=1', 'cnt[0]=0'),
      java: rs.java.replace('c[0]=1', 'c[0]=0'),
      cpp: rs.cpp.replace('c[0]=1', 'c[0]=0'),
      c: rs.c.replace('c[0]=1', 'c[0]=0'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['7 subarrays divisible by 5.', '0 subarrays divisible by 9.'],
  }));
}

// 16. subarrays-with-k-different-integers
{
  const atMost = (a, k) => {
    const mp = new Map();
    let l = 0, ans = 0;
    for (let r = 0; r < a.length; r++) {
      mp.set(a[r], (mp.get(a[r]) || 0) + 1);
      while (mp.size > k) {
        mp.set(a[l], mp.get(a[l]) - 1);
        if (mp.get(a[l]) === 0) mp.delete(a[l]);
        l++;
      }
      ans += r - l + 1;
    }
    return ans;
  };
  const solve = (a, k) => String(atMost(a, k) - atMost(a, k - 1));
  const cases = [[[1, 2, 1, 2, 3], 2], [[1, 2, 1, 3, 4], 3]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 3 + rnd(10) }, () => 1 + rnd(5)), 1 + rnd(4)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];k=d[1+d[0]]\ndef f(m):\n    c={};l=ans=0\n    for r,x in enumerate(a):\n        c[x]=c.get(x,0)+1\n        while len(c)>m:\n            c[a[l]]-=1\n            if c[a[l]]==0:del c[a[l]]\n            l+=1\n        ans+=r-l+1\n    return ans\nprint(f(k)-f(k-1))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int f(int[]a,int m){int[]c=new int[20005];int l=0,d=0,ans=0;for(int r=0;r<a.length;r++){if(c[a[r]]++==0)d++;while(d>m){if(--c[a[l]]==0)d--;l++;}ans+=r-l+1;}return ans;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();System.out.println(f(a,k)-f(a,k-1));}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint f(const vector<int>&a,int m){vector<int>c(20005,0);int l=0,d=0,ans=0;for(int r=0;r<(int)a.size();r++){if(c[a[r]]++==0)d++;while(d>m){if(--c[a[l]]==0)d--;l++;}ans+=r-l+1;}return ans;}\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;cout<<f(a,k)-f(a,k-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint a[20005],c[20005];\nint f(int n,int m){memset(c,0,sizeof(c));int l=0,d=0,ans=0;for(int r=0;r<n;r++){if(c[a[r]]++==0)d++;while(d>m){if(--c[a[l]]==0)d--;l++;}ans+=r-l+1;}return ans;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k;scanf("%d",&k);printf("%d\\n",f(n,k)-f(n,k-1));return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'subarrays-with-k-different-integers', title: 'Subarrays with K Different Integers',
    description: 'Return the number of good subarrays of nums containing exactly k distinct integers.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= k <= nums.length <= 2 * 10^4',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('f(k)-f(k-1)', 'f(k)'),
      java: rs.java.replace('f(a,k)-f(a,k-1)', 'f(a,k)'),
      cpp: rs.cpp.replace('f(a,k)-f(a,k-1)', 'f(a,k)'),
      c: rs.c.replace('f(n,k)-f(n,k-1)', 'f(n,k)'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['7 subarrays with 2 distinct integers.', '3 subarrays with 3 distinct integers.'],
  }));
}

// 17. subsequence-of-size-k-with-the-largest-even-sum
{
  const solve = (a, k) => {
    const s = [...a].sort((x, y) => y - x);
    let sum = 0n;
    let minEven = Infinity, minOdd = Infinity, maxEven = -1, maxOdd = -1;
    for (let i = 0; i < k; i++) {
      sum += BigInt(s[i]);
      if (s[i] % 2 === 0) minEven = Math.min(minEven, s[i]); else minOdd = Math.min(minOdd, s[i]);
    }
    if (sum % 2n === 0n) return String(sum);
    for (let i = k; i < s.length; i++) {
      if (s[i] % 2 === 0 && maxEven === -1) maxEven = s[i];
      if (s[i] % 2 === 1 && maxOdd === -1) maxOdd = s[i];
    }
    let ans = -1n;
    if (minOdd < Infinity && maxEven !== -1) {
      const c = sum - BigInt(minOdd) + BigInt(maxEven);
      if (c > ans) ans = c;
    }
    if (minEven < Infinity && maxOdd !== -1) {
      const c = sum - BigInt(minEven) + BigInt(maxOdd);
      if (c > ans) ans = c;
    }
    return String(ans);
  };
  const cases = [[[4, 1, 5, 3, 1], 3], [[4, 6, 2], 3], [[1, 3, 5], 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => rnd(20)), 1 + rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]],reverse=True);k=d[1+d[0]];s=sum(a[:k])\nif s%2==0:print(s);sys.exit(0)\nme=min([x for x in a[:k] if x%2==0],default=10**9)\nmo=min([x for x in a[:k] if x%2==1],default=10**9)\nMe=next((x for x in a[k:] if x%2==0),-1)\nMo=next((x for x in a[k:] if x%2==1),-1)\nans=-1\nif mo<10**9 and Me!=-1:ans=max(ans,s-mo+Me)\nif me<10**9 and Mo!=-1:ans=max(ans,s-me+Mo)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Integer[]a=new Integer[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Arrays.sort(a,Collections.reverseOrder());long s=0;int me=1000000000,mo=1000000000,Me=-1,Mo=-1;for(int i=0;i<k;i++){s+=a[i];if(a[i]%2==0)me=Math.min(me,a[i]);else mo=Math.min(mo,a[i]);}if(s%2==0){System.out.println(s);return;}for(int i=k;i<n;i++){if(a[i]%2==0&&Me==-1)Me=a[i];if(a[i]%2==1&&Mo==-1)Mo=a[i];}long ans=-1;if(mo<1000000000&&Me!=-1)ans=Math.max(ans,s-mo+Me);if(me<1000000000&&Mo!=-1)ans=Math.max(ans,s-me+Mo);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;sort(a.rbegin(),a.rend());long long s=0;int me=1e9,mo=1e9,Me=-1,Mo=-1;for(int i=0;i<k;i++){s+=a[i];if(a[i]%2==0)me=min(me,a[i]);else mo=min(mo,a[i]);}if(s%2==0){cout<<s<<"\\n";return 0;}for(int i=k;i<n;i++){if(a[i]%2==0&&Me==-1)Me=a[i];if(a[i]%2==1&&Mo==-1)Mo=a[i];}long long ans=-1;if(mo<1e9&&Me!=-1)ans=max(ans,s-mo+Me);if(me<1e9&&Mo!=-1)ans=max(ans,s-me+Mo);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)y-*(int*)x;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k;scanf("%d",&k);qsort(a,n,sizeof(int),cmp);long long s=0;int me=1000000000,mo=1000000000,Me=-1,Mo=-1;for(int i=0;i<k;i++){s+=a[i];if(a[i]%2==0&&a[i]<me)me=a[i];if(a[i]%2==1&&a[i]<mo)mo=a[i];}if(s%2==0){printf("%lld\\n",s);return 0;}for(int i=k;i<n;i++){if(a[i]%2==0&&Me==-1)Me=a[i];if(a[i]%2==1&&Mo==-1)Mo=a[i];}long long ans=-1;if(mo<1000000000&&Me!=-1&&s-mo+Me>ans)ans=s-mo+Me;if(me<1000000000&&Mo!=-1&&s-me+Mo>ans)ans=s-me+Mo;printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'subsequence-of-size-k-with-the-largest-even-sum', title: 'Subsequence of Size K With the Largest Even Sum',
    description: 'Return the largest even sum of any subsequence of length k in nums, or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= k <= nums.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if me<10**9 and Mo!=-1:ans=max(ans,s-me+Mo)', ''),
      java: rs.java.replace('if(me<1000000000&&Mo!=-1)ans=Math.max(ans,s-me+Mo);', ''),
      cpp: rs.cpp.replace('if(me<1e9&&Mo!=-1)ans=max(ans,s-me+Mo);', ''),
      c: rs.c.replace('if(me<1000000000&&Mo!=-1&&s-me+Mo>ans)ans=s-me+Mo;', ''),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['5 + 4 + 3 = 12.', '4 + 6 + 2 = 12.'],
  }));
}

// 18. substrings-of-size-three-with-distinct-characters
{
  const solve = (s) => {
    let ans = 0;
    for (let i = 0; i + 2 < s.length; i++) if (s[i] !== s[i + 1] && s[i] !== s[i + 2] && s[i + 1] !== s[i + 2]) ans++;
    return String(ans);
  };
  const cases = ['xyzzaz', 'aababcabc', 'a'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(12) }, () => 'abcd'[rnd(4)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\nprint(sum(1 for i in range(len(s)-2) if len({s[i],s[i+1],s[i+2]})==3))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int a=0;for(int i=0;i+2<s.length();i++)if(s.charAt(i)!=s.charAt(i+1)&&s.charAt(i)!=s.charAt(i+2)&&s.charAt(i+1)!=s.charAt(i+2))a++;System.out.println(a);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int a=0;for(int i=0;i+2<(int)s.size();i++)if(s[i]!=s[i+1]&&s[i]!=s[i+2]&&s[i+1]!=s[i+2])a++;cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[105];if(scanf("%104s",s)!=1)return 0;int n=strlen(s),a=0;for(int i=0;i+2<n;i++)if(s[i]!=s[i+1]&&s[i]!=s[i+2]&&s[i+1]!=s[i+2])a++;printf("%d\\n",a);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'substrings-of-size-three-with-distinct-characters', title: 'Substrings of Size Three with Distinct Characters',
    description: 'Return the number of substrings of length 3 in s with all distinct characters.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==3', '>=2'),
      java: rs.java.replace('&&s.charAt(i)!=s.charAt(i+2)', ''),
      cpp: rs.cpp.replace('&&s[i]!=s[i+2]', ''),
      c: rs.c.replace('&&s[i]!=s[i+2]', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['xyz -> 1.', 'abc, bca, cab, abc -> 4.'],
  }));
}

// 19. substrings-that-begin-and-end-with-the-same-letter
{
  const solve = (s) => {
    const cnt = Array(26).fill(0);
    let ans = 0n;
    for (const c of s) {
      const idx = c.charCodeAt(0) - 97;
      cnt[idx]++;
      ans += BigInt(cnt[idx]);
    }
    return String(ans);
  };
  const cases = ['abcba', 'abacad', 'a'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 'abcde'[rnd(5)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();c=[0]*26;ans=0\nfor ch in s:i=ord(ch)-97;c[i]+=1;ans+=c[i]\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();long[]c=new long[26];long ans=0;for(char ch:s.toCharArray())ans+=++c[ch-'a'];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;long long c[26]={},ans=0;for(char ch:s)ans+=++c[ch-'a'];cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;long long c[26]={},ans=0;for(int i=0;s[i];i++)ans+=++c[s[i]-'a'];printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'substrings-that-begin-and-end-with-the-same-letter', title: 'Substrings That Begin and End With the Same Letter',
    description: 'Return the number of non-empty substrings of s that begin and end with the same letter.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans+=c[i]', 'ans+=c[i]-1'),
      java: rs.java.replace('++c[ch-\'a\']', 'c[ch-\'a\']++'),
      cpp: rs.cpp.replace('++c[ch-\'a\']', 'c[ch-\'a\']++'),
      c: rs.c.replace('++c[s[i]-\'a\']', 'c[s[i]-\'a\']++'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['7 substrings.', '9 substrings.'],
  }));
}

// 20. sum-game
{
  const solve = (s) => {
    const h = s.length / 2;
    let diff = 0, q = 0;
    for (let i = 0; i < h; i++) if (s[i] === '?') q++; else diff += Number(s[i]);
    for (let i = h; i < s.length; i++) if (s[i] === '?') q--; else diff -= Number(s[i]);
    return (q % 2 !== 0 || diff * 2 !== -9 * q) ? 'true' : 'false';
  };
  const cases = ['5023', '25??', '?3295???', '9?0?'];
  for (let i = 0; i < 16; i++) {
    const h = 1 + rnd(5);
    cases.push(Array.from({ length: 2 * h }, () => (rnd(3) === 0 ? '?' : String(rnd(10)))).join(''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();h=len(s)//2;d=q=0\nfor i,c in enumerate(s):\n    sg=1 if i<h else -1\n    if c=='?':q+=sg\n    else:d+=sg*int(c)\nprint('true' if d*2!=-9*q else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int h=s.length()/2,d=0,q=0;for(int i=0;i<s.length();i++){int sg=i<h?1:-1;char c=s.charAt(i);if(c=='?')q+=sg;else d+=sg*(c-'0');}System.out.println(d*2!=-9*q?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int h=s.size()/2,d=0,q=0;for(int i=0;i<(int)s.size();i++){int sg=i<h?1:-1;if(s[i]=='?')q+=sg;else d+=sg*(s[i]-'0');}cout<<(d*2!=-9*q?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int n=strlen(s),h=n/2,d=0,q=0;for(int i=0;i<n;i++){int sg=i<h?1:-1;if(s[i]=='?')q+=sg;else d+=sg*(s[i]-'0');}puts(d*2!=-9*q?"true":"false");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'sum-game', title: 'Sum Game',
    description: 'Alice and Bob replace ? with digits 0..9; Alice wins if left half sum != right half sum. Return true if Alice wins.',
    inputFormat: 'Even-length string num of digits and ?.', outputFormat: 'true or false.', constraints: '2 <= num.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-9*q', '9*q'),
      java: rs.java.replace('-9*q', '9*q'),
      cpp: rs.cpp.replace('-9*q', '9*q'),
      c: rs.c.replace('-9*q', '9*q'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['5+0=5 == 2+3=5 -> Bob wins (false).', 'Bob can mirror -> false.'],
  }));
}

// 21. sum-in-a-matrix
{
  const solve = (g) => {
    const s = g.map(r => [...r].sort((x, y) => x - y));
    let ans = 0;
    for (let j = 0; j < s[0].length; j++) {
      let mx = 0;
      for (let i = 0; i < s.length; i++) mx = Math.max(mx, s[i][j]);
      ans += mx;
    }
    return String(ans);
  };
  const cases = [[[7, 2, 1], [6, 4, 2], [6, 5, 3], [3, 2, 1]], [[1]]];
  for (let i = 0; i < 18; i++) {
    const m = 1 + rnd(5), n = 1 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(50))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[sorted(d[2+i*n:2+(i+1)*n]) for i in range(m)]\nprint(sum(max(g[i][j] for i in range(m)) for j in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++){for(int j=0;j<n;j++)g[i][j]=sc.nextInt();Arrays.sort(g[i]);}int ans=0;for(int j=0;j<n;j++){int mx=0;for(int i=0;i<m;i++)mx=Math.max(mx,g[i][j]);ans+=mx;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++){for(int j=0;j<n;j++)cin>>g[i][j];sort(g[i].begin(),g[i].end());}int ans=0;for(int j=0;j<n;j++){int mx=0;for(int i=0;i<m;i++)mx=max(mx,g[i][j]);ans+=mx;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint g[305][505];\nint cmp(const void*a,const void*b){return *(int*)a-*(int*)b;}\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++){for(int j=0;j<n;j++)scanf("%d",&g[i][j]);qsort(g[i],n,sizeof(int),cmp);}int ans=0;for(int j=0;j<n;j++){int mx=0;for(int i=0;i<m;i++)if(g[i][j]>mx)mx=g[i][j];ans+=mx;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'sum-in-a-matrix', title: 'Sum in a Matrix',
    description: 'Repeatedly remove the largest number from each row and add the maximum of removed numbers to score.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= m <= 300\n1 <= n <= 500',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(', '('),
      java: rs.java.replace('Arrays.sort(g[i]);', ''),
      cpp: rs.cpp.replace('sort(g[i].begin(),g[i].end());', ''),
      c: rs.c.replace('qsort(g[i],n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['7 + 5 + 3 = 15.', 'Single 1 -> 1.'],
  }));
}

// 22. sum-of-absolute-differences-in-a-sorted-array
{
  const solve = (a) => {
    const n = a.length, tot = a.reduce((x, y) => x + y, 0);
    let pre = 0;
    const out = [];
    for (let i = 0; i < n; i++) {
      const suf = tot - pre - a[i];
      out.push(a[i] * i - pre + suf - a[i] * (n - 1 - i));
      pre += a[i];
    }
    return out.join(' ');
  };
  const cases = [[2, 3, 5], [1, 4, 6, 8, 10]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(30)).sort((x, y) => x - y));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];tot=sum(a);pre=0;o=[]\nfor i,x in enumerate(a):suf=tot-pre-x;o.append(str(x*i-pre+suf-x*(n-1-i)));pre+=x\nprint(' '.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];long tot=0;for(int i=0;i<n;i++){a[i]=sc.nextLong();tot+=a[i];}long pre=0;StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){long suf=tot-pre-a[i];if(i>0)sb.append(' ');sb.append(a[i]*i-pre+suf-a[i]*(n-1-i));pre+=a[i];}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);long long tot=0,pre=0;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}for(int i=0;i<n;i++){long long suf=tot-pre-a[i];if(i)cout<<' ';cout<<a[i]*i-pre+suf-a[i]*(n-1-i);pre+=a[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long tot=0,pre=0;for(int i=0;i<n;i++){scanf("%lld",a+i);tot+=a[i];}for(int i=0;i<n;i++){long long suf=tot-pre-a[i];if(i)putchar(32);printf("%lld",a[i]*i-pre+suf-a[i]*(n-1-i));pre+=a[i];}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'sum-of-absolute-differences-in-a-sorted-array', title: 'Sum of Absolute Differences in a Sorted Array',
    description: 'For each index i in sorted array nums, return sum_j |nums[i] - nums[j]|.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '2 <= nums.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-1-i', 'n-i'),
      java: rs.java.replace('n-1-i', 'n-i'),
      cpp: rs.cpp.replace('n-1-i', 'n-i'),
      c: rs.c.replace('n-1-i', 'n-i'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[4, 3, 5].', '[24, 15, 13, 15, 21].'],
  }));
}

// 23. sum-of-all-odd-length-subarrays
{
  const solve = (a) => {
    const n = a.length;
    let ans = 0;
    for (let i = 0; i < n; i++) ans += a[i] * Math.floor(((i + 1) * (n - i) + 1) / 2);
    return String(ans);
  };
  const cases = [[1, 4, 2, 5, 3], [1, 2], [10, 11, 12]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n]\nprint(sum(a[i]*(((i+1)*(n-i)+1)//2) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),ans=0;for(int i=0;i<n;i++)ans+=sc.nextInt()*(((i+1)*(n-i)+1)/2);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,ans=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;ans+=x*(((i+1)*(n-i)+1)/2);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);ans+=x*(((i+1)*(n-i)+1)/2);}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'sum-of-all-odd-length-subarrays', title: 'Sum of All Odd Length Subarrays',
    description: 'Return the sum of all possible odd-length contiguous subarrays of arr.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 100',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+1)//2', '//2'),
      java: rs.java.replace('+1)/2', '/2'),
      cpp: rs.cpp.replace('+1)/2', '/2'),
      c: rs.c.replace('+1)/2', '/2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Sum is 58.', '1 + 2 = 3.'],
  }));
}

// 24. sum-of-all-subset-xor-totals
{
  const solve = (a) => {
    let orAll = 0;
    for (const x of a) orAll |= x;
    return String(orAll << (a.length - 1));
  };
  const cases = [[1, 3], [5, 1, 6], [3, 4, 5, 6, 7, 8]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];o=0\nfor x in d[1:1+n]:o|=x\nprint(o<<(n-1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),o=0;for(int i=0;i<n;i++)o|=sc.nextInt();System.out.println(o<<(n-1));}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,o=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;o|=x;}cout<<(o<<(n-1))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,o=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);o|=x;}printf("%d\\n",o<<(n-1));return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'sum-of-all-subset-xor-totals', title: 'Sum of All Subset XOR Totals',
    description: 'Return the sum of XOR totals for every subset of nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 12\n1 <= nums[i] <= 20',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('o<<(n-1)', 'o'),
      java: rs.java.replace('o<<(n-1)', 'o'),
      cpp: rs.cpp.replace('o<<(n-1)', 'o'),
      c: rs.c.replace('o<<(n-1)', 'o'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['0 + 1 + 3 + 2 = 6.', 'Sum of subset XORs is 28.'],
  }));
}

// 25. sum-of-distances
{
  const solve = (a) => {
    const n = a.length, groups = new Map();
    for (let i = 0; i < n; i++) {
      if (!groups.has(a[i])) groups.set(a[i], []);
      groups.get(a[i]).push(i);
    }
    const ans = Array(n).fill(0n);
    for (const idxs of groups.values()) {
      const m = idxs.length;
      let tot = 0n;
      for (const idx of idxs) tot += BigInt(idx);
      let pre = 0n;
      for (let i = 0; i < m; i++) {
        const idx = BigInt(idxs[i]), suf = tot - pre - idx;
        ans[idxs[i]] = idx * BigInt(i) - pre + suf - idx * BigInt(m - 1 - i);
        pre += idx;
      }
    }
    return ans.join(' ');
  };
  const cases = [[1, 3, 1, 1, 2], [0, 5, 3]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(5)));
  const rs = {
    python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];g=defaultdict(list)\nfor i,x in enumerate(a):g[x].append(i)\nans=[0]*n\nfor idxs in g.values():\n    m=len(idxs);tot=sum(idxs);pre=0\n    for i,idx in enumerate(idxs):\n        suf=tot-pre-idx;ans[idx]=idx*i-pre+suf-idx*(m-1-i);pre+=idx\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,List<Integer>>g=new HashMap<>();for(int i=0;i<n;i++)g.computeIfAbsent(sc.nextInt(),x->new ArrayList<>()).add(i);long[]ans=new long[n];for(var idxs:g.values()){int m=idxs.size();long tot=0,pre=0;for(int idx:idxs)tot+=idx;for(int i=0;i<m;i++){long idx=idxs.get(i),suf=tot-pre-idx;ans[(int)idx]=idx*i-pre+suf-idx*(m-1-i);pre+=idx;}}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,vector<int>>g;for(int i=0;i<n;i++){int x;cin>>x;g[x].push_back(i);}vector<long long>ans(n,0);for(auto&p:g){auto&idxs=p.second;int m=idxs.size();long long tot=0,pre=0;for(int idx:idxs)tot+=idx;for(int i=0;i<m;i++){long long idx=idxs[i],suf=tot-pre-idx;ans[idx]=idx*i-pre+suf-idx*(m-1-i);pre+=idx;}}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v,i;}P;\nP p[100005];long long ans[100005];\nint cmp(const void*a,const void*b){const P*x=a,*y=b;return x->v!=y->v?x->v-y->v:x->i-y->i;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&p[i].v);p[i].i=i;}qsort(p,n,sizeof(P),cmp);for(int l=0;l<n;){int r=l;long long tot=0,pre=0;while(r<n&&p[r].v==p[l].v){tot+=p[r].i;r++;}int m=r-l;for(int i=0;i<m;i++){long long idx=p[l+i].i,suf=tot-pre-idx;ans[idx]=idx*i-pre+suf-idx*(m-1-i);pre+=idx;}l=r;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%lld",ans[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16F.push(buildIntSpec({
    slug: 'sum-of-distances', title: 'Sum of Distances',
    description: 'For each index i, return the sum of |i - j| over all indices j != i with nums[j] == nums[i].',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('m-1-i', 'm-i'),
      java: rs.java.replace('m-1-i', 'm-i'),
      cpp: rs.cpp.replace('m-1-i', 'm-i'),
      c: rs.c.replace('m-1-i', 'm-i'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[5, 0, 3, 4, 0].', '[0, 0, 0].'],
  }));
}

module.exports = { intermediateLegacyRepairBatch16F };
