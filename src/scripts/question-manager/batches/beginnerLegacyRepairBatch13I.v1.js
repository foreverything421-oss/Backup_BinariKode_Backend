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
    originReference: `batches/beginnerLegacyRepairBatch13I.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13I.v1.js#${slug}`,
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

let seed = 13092026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13I = [];

// 1. find-first-and-last-position-of-element-in-sorted-array
{
  const solve = (a, t) => {
    const f = a.indexOf(t), l = a.lastIndexOf(t);
    return `${f} ${l}`;
  };
  const cases = [[[5, 7, 7, 8, 8, 10], 8], [[5, 7, 7, 8, 8, 10], 6], [[1], 1]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 3 + rnd(10) }, () => rnd(8)).sort((x, y) => x - y);
    cases.push([a, rnd(9)]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];t=d[1+n]\nl=bisect.bisect_left(a,t)\nif l==n or a[l]!=t:print(-1,-1)\nelse:print(l,bisect.bisect_right(a,t)-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt(),f=-1,l=-1;for(int i=0;i<n;i++)if(a[i]==t){if(f==-1)f=i;l=i;}System.out.println(f+" "+l);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t;cin>>t;auto it=lower_bound(a.begin(),a.end(),t);if(it==a.end()||*it!=t)cout<<"-1 -1\\n";else cout<<(it-a.begin())<<' '<<(upper_bound(a.begin(),a.end(),t)-a.begin()-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int t,f=-1,l=-1;scanf("%d",&t);for(int i=0;i<n;i++)if(a[i]==t){if(f==-1)f=i;l=i;}printf("%d %d\\n",f,l);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-first-and-last-position-of-element-in-sorted-array', title: 'Find First and Last Position of Element in Sorted Array',
    description: 'Find the starting and ending 0-indexed position of target in sorted array nums (or -1 -1 if not found).',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: target.', outputFormat: 'Two space-separated integers.', constraints: '0 <= nums.length <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('bisect.bisect_right(a,t)-1', 'bisect.bisect_right(a,t)'),
      java: rs.java.replace('l=i;', 'l=i+1;'),
      cpp: rs.cpp.replace('-a.begin()-1', '-a.begin()'),
      c: rs.c.replace('l=i;', 'l=i+1;'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['8 appears at indices 3 and 4.', '6 is not found -> -1 -1.'],
  }));
}

// 2. find-greatest-common-divisor-of-array
{
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (a) => String(gcd(Math.min(...a), Math.max(...a)));
  const cases = [[2, 5, 6, 9, 10], [7, 5, 6, 8, 3], [3, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(math.gcd(min(a),max(a)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mn=1000000,mx=0;for(int i=0;i<n;i++){int x=sc.nextInt();mn=Math.min(mn,x);mx=Math.max(mx,x);}System.out.println(gcd(mn,mx));}\n}\n`,
    cpp: `#include <iostream>\n#include <numeric>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mn=1e9,mx=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;mn=min(mn,x);mx=max(mx,x);}cout<<gcd(mn,mx)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint gcd(int a,int b){return b==0?a:gcd(b,a%b);}\nint main(void){int n,mn=1000000,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x<mn)mn=x;if(x>mx)mx=x;}printf("%d\\n",gcd(mn,mx));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-greatest-common-divisor-of-array', title: 'Find Greatest Common Divisor of Array',
    description: 'Return the greatest common divisor of the smallest and largest numbers in nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 1000\n1 <= nums[i] <= 1000',
    primaryTopicId: 'sorting', subtopicId: 'sorting.bubble', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('math.gcd(min(a),max(a))', 'min(a)'),
      java: rs.java.replace('gcd(mn,mx)', 'mn'),
      cpp: rs.cpp.replace('gcd(mn,mx)', 'mn'),
      c: rs.c.replace('gcd(mn,mx)', 'mn'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['gcd(2, 10) = 2.', 'gcd(3, 8) = 1.'],
  }));
}

// 3. find-indices-with-index-and-value-difference-i
{
  const solve = (a, id, vd) => {
    for (let i = 0; i < a.length; i++) for (let j = i + id; j < a.length; j++) if (Math.abs(a[i] - a[j]) >= vd) return `${i} ${j}`;
    return '-1 -1';
  };
  const cases = [[[5, 1, 4, 1], 2, 4], [[2, 1], 0, 0], [[1, 2, 3], 2, 4]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), a = Array.from({ length: n }, () => rnd(20));
    cases.push([a, rnd(n), rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];id0,vd=d[1+n],d[2+n]\nfor i in range(n):\n    for j in range(i+id0,n):\n        if abs(a[i]-a[j])>=vd:print(i,j);sys.exit(0)\nprint(-1,-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int id=sc.nextInt(),vd=sc.nextInt();for(int i=0;i<n;i++)for(int j=i+id;j<n;j++)if(Math.abs(a[i]-a[j])>=vd){System.out.println(i+" "+j);return;}System.out.println("-1 -1");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int id,vd;cin>>id>>vd;for(int i=0;i<n;i++)for(int j=i+id;j<n;j++)if(abs(a[i]-a[j])>=vd){cout<<i<<' '<<j<<"\\n";return 0;}cout<<"-1 -1\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int id,vd;scanf("%d%d",&id,&vd);for(int i=0;i<n;i++)for(int j=i+id;j<n;j++)if(abs(a[i]-a[j])>=vd){printf("%d %d\\n",i,j);return 0;}puts("-1 -1");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-indices-with-index-and-value-difference-i', title: 'Find Indices With Index and Value Difference I',
    description: 'Find the lexicographically earliest pair (i, j) with |i - j| >= indexDifference and |nums[i] - nums[j]| >= valueDifference, or -1 -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: indexDifference. Line 4: valueDifference.', outputFormat: 'Two integers.', constraints: '1 <= n <= 100',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=vd', '>vd'),
      java: rs.java.replace('>=vd', '>vd'),
      cpp: rs.cpp.replace('>=vd', '>vd'),
      c: rs.c.replace('>=vd', '>vd'),
    },
    pairs: cases, makeCase: ([a, id, vd]) => ({ input: `${a.length}\n${a.join(' ')}\n${id}\n${vd}\n`, output: solve(a, id, vd) }),
    explanations: ['(0, 3) has |0-3|=3>=2 and |5-1|=4>=4.', '(0, 0) satisfies 0, 0.'],
  }));
}

// 4. find-indices-with-index-and-value-difference-ii
{
  const solve = (a, id, vd) => {
    let mn = 0, mx = 0;
    for (let j = id; j < a.length; j++) {
      const i = j - id;
      if (a[i] < a[mn]) mn = i;
      if (a[i] > a[mx]) mx = i;
      if (a[j] - a[mn] >= vd) return `${mn} ${j}`;
      if (a[mx] - a[j] >= vd) return `${mx} ${j}`;
    }
    return '-1 -1';
  };
  const cases = [[[5, 1, 4, 1], 2, 4], [[2, 1], 0, 0], [[1, 2, 3], 2, 4]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), a = Array.from({ length: n }, () => rnd(20));
    cases.push([a, rnd(n), rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];id0,vd=d[1+n],d[2+n]\nfor i in range(n):\n    for j in range(i+id0,n):\n        if abs(a[i]-a[j])>=vd:print(i,j);sys.exit(0)\nprint(-1,-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int id=sc.nextInt(),vd=sc.nextInt(),mn=0,mx=0;for(int j=id;j<n;j++){int i=j-id;if(a[i]<a[mn])mn=i;if(a[i]>a[mx])mx=i;if(a[j]-a[mn]>=vd){System.out.println(mn+" "+j);return;}if(a[mx]-a[j]>=vd){System.out.println(mx+" "+j);return;}}System.out.println("-1 -1");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int id,vd,mn=0,mx=0;cin>>id>>vd;for(int j=id;j<n;j++){int i=j-id;if(a[i]<a[mn])mn=i;if(a[i]>a[mx])mx=i;if(a[j]-a[mn]>=vd){cout<<mn<<' '<<j<<"\\n";return 0;}if(a[mx]-a[j]>=vd){cout<<mx<<' '<<j<<"\\n";return 0;}}cout<<"-1 -1\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int id,vd,mn=0,mx=0;scanf("%d%d",&id,&vd);for(int j=id;j<n;j++){int i=j-id;if(a[i]<a[mn])mn=i;if(a[i]>a[mx])mx=i;if(a[j]-a[mn]>=vd){printf("%d %d\\n",mn,j);return 0;}if(a[mx]-a[j]>=vd){printf("%d %d\\n",mx,j);return 0;}}puts("-1 -1");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-indices-with-index-and-value-difference-ii', title: 'Find Indices With Index and Value Difference II',
    description: 'In O(n) time, find indices (i, j) with |i-j|>=indexDifference and |nums[i]-nums[j]|>=valueDifference (tracking prefix min/max), or -1 -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: indexDifference. Line 4: valueDifference.', outputFormat: 'Two integers.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=vd', '>vd'),
      java: rs.java.replace('>=vd', '>vd'),
      cpp: rs.cpp.replace('>=vd', '>vd'),
      c: rs.c.replace('>=vd', '>vd'),
    },
    pairs: cases, makeCase: ([a, id, vd]) => ({ input: `${a.length}\n${a.join(' ')}\n${id}\n${vd}\n`, output: solve(a, id, vd) }),
    explanations: ['Prefix min/max gives (0, 3).', '(0, 0) satisfies 0, 0.'],
  }));
}

// 5. find-k-th-smallest-pair-distance
{
  const solve = (a, k) => {
    const s = [...a].sort((x, y) => x - y), n = s.length;
    let l = 0, r = s[n - 1] - s[0];
    while (l < r) {
      const m = (l + r) >> 1;
      let cnt = 0, i = 0;
      for (let j = 0; j < n; j++) { while (s[j] - s[i] > m) i++; cnt += j - i; }
      if (cnt >= k) r = m; else l = m + 1;
    }
    return String(l);
  };
  const cases = [[[1, 3, 1], 1], [[1, 1, 1], 2], [[1, 6, 1], 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), a = Array.from({ length: n }, () => rnd(30)), tot = (n * (n - 1)) / 2;
    cases.push([a, 1 + rnd(tot)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);k=d[1+n]\nl,r=0,a[-1]-a[0]\nwhile l<r:\n    m=(l+r)//2;cnt=i=0\n    for j in range(n):\n        while a[j]-a[i]>m:i+=1\n        cnt+=j-i\n    if cnt>=k:r=m\n    else:l=m+1\nprint(l)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Arrays.sort(a);int l=0,r=a[n-1]-a[0];while(l<r){int m=(l+r)/2,cnt=0,i=0;for(int j=0;j<n;j++){while(a[j]-a[i]>m)i++;cnt+=j-i;}if(cnt>=k)r=m;else l=m+1;}System.out.println(l);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;sort(a.begin(),a.end());int l=0,r=a[n-1]-a[0];while(l<r){int m=(l+r)/2,cnt=0,i=0;for(int j=0;j<n;j++){while(a[j]-a[i]>m)i++;cnt+=j-i;}if(cnt>=k)r=m;else l=m+1;}cout<<l<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[10005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k;scanf("%d",&k);qsort(a,n,sizeof(int),cmp);int l=0,r=a[n-1]-a[0];while(l<r){int m=(l+r)/2,cnt=0,i=0;for(int j=0;j<n;j++){while(a[j]-a[i]>m)i++;cnt+=j-i;}if(cnt>=k)r=m;else l=m+1;}printf("%d\\n",l);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-k-th-smallest-pair-distance', title: 'Find K-th Smallest Pair Distance',
    description: 'Return the k-th smallest absolute difference among all pairs (i, j) with i < j.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '2 <= n <= 10^4\n1 <= k <= n*(n-1)/2',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cnt>=k', 'cnt>k'),
      java: rs.java.replace('cnt>=k', 'cnt>k'),
      cpp: rs.cpp.replace('cnt>=k', 'cnt>k'),
      c: rs.c.replace('cnt>=k', 'cnt>k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Distances [0, 2, 2] -> 1st is 0.', 'Distances [0, 0, 0] -> 2nd is 0.'],
  }));
}

// 6. find-kth-bit-in-nth-binary-string
{
  const solve = (n, k) => {
    let flip = 0, curN = n, curK = k;
    while (curN > 1) {
      const mid = 1 << (curN - 1);
      if (curK === mid) return String(flip ^ 1);
      if (curK > mid) { curK = 2 * mid - curK; flip ^= 1; }
      curN--;
    }
    return String(flip);
  };
  const cases = [[3, 1], [4, 11], [1, 1], [2, 3], [5, 16]];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(10), k = 1 + rnd((1 << n) - 1);
    cases.push([n, k]);
  }
  const rs = {
    python: `import sys\nn,k=map(int,sys.stdin.read().split());f=0\nwhile n>1:\n    m=1<<(n-1)\n    if k==m:print(f^1);sys.exit(0)\n    if k>m:k=2*m-k;f^=1\n    n-=1\nprint(f)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt(),f=0;while(n>1){int m=1<<(n-1);if(k==m){System.out.println(f^1);return;}if(k>m){k=2*m-k;f^=1;}n--;}System.out.println(f);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,k,f=0;if(!(cin>>n>>k))return 0;while(n>1){int m=1<<(n-1);if(k==m){cout<<(f^1)<<"\\n";return 0;}if(k>m){k=2*m-k;f^=1;}n--;}cout<<f<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,k,f=0;if(scanf("%d%d",&n,&k)!=2)return 0;while(n>1){int m=1<<(n-1);if(k==m){printf("%d\\n",f^1);return 0;}if(k>m){k=2*m-k;f^=1;}n--;}printf("%d\\n",f);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-kth-bit-in-nth-binary-string', title: 'Find Kth Bit in Nth Binary String',
    description: 'S1="0", Si=S_{i-1}+"1"+reverse(invert(S_{i-1})). Return the k-th 1-indexed bit of Sn.',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: '0 or 1.', constraints: '1 <= n <= 20\n1 <= k <= 2^n - 1',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('f^=1', 'f^=0'),
      java: rs.java.replace('f^=1', 'f^=0'),
      cpp: rs.cpp.replace('f^=1', 'f^=0'),
      c: rs.c.replace('f^=1', 'f^=0'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['S3 = 0111001, 1st bit is 0.', 'S4 11th bit is 1.'],
  }));
}

// 7. find-longest-awesome-substring
{
  const solve = (s) => {
    const first = Array(1024).fill(s.length);
    first[0] = -1;
    let mask = 0, ans = 0;
    for (let i = 0; i < s.length; i++) {
      mask ^= 1 << (s.charCodeAt(i) - 48);
      if (first[mask] === s.length) first[mask] = i;
      else ans = Math.max(ans, i - first[mask]);
      for (let b = 0; b < 10; b++) {
        const m2 = mask ^ (1 << b);
        if (first[m2] < i) ans = Math.max(ans, i - first[m2]);
      }
    }
    return String(ans);
  };
  const cases = ['3242415', '12345678', '213123', '00'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(14) }, () => String(rnd(6))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);fst=[n]*1024;fst[0]=-1;m=0;ans=0\nfor i,c in enumerate(s):\n    m^=1<<(ord(c)-48)\n    if fst[m]==n:fst[m]=i\n    else:ans=max(ans,i-fst[m])\n    for b in range(10):\n        if fst[m^(1<<b)]<i:ans=max(ans,i-fst[m^(1<<b)])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length();int[]fst=new int[1024];Arrays.fill(fst,n);fst[0]=-1;int m=0,ans=0;for(int i=0;i<n;i++){m^=1<<(s.charAt(i)-'0');if(fst[m]==n)fst[m]=i;else ans=Math.max(ans,i-fst[m]);for(int b=0;b<10;b++)if(fst[m^(1<<b)]<i)ans=Math.max(ans,i-fst[m^(1<<b)]);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int n=s.size();vector<int>fst(1024,n);fst[0]=-1;int m=0,ans=0;for(int i=0;i<n;i++){m^=1<<(s[i]-'0');if(fst[m]==n)fst[m]=i;else ans=max(ans,i-fst[m]);for(int b=0;b<10;b++)if(fst[m^(1<<b)]<i)ans=max(ans,i-fst[m^(1<<b)]);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];int fst[1024];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int n=strlen(s),m=0,ans=0;for(int i=0;i<1024;i++)fst[i]=n;fst[0]=-1;for(int i=0;i<n;i++){m^=1<<(s[i]-'0');if(fst[m]==n)fst[m]=i;else if(i-fst[m]>ans)ans=i-fst[m];for(int b=0;b<10;b++){int p=fst[m^(1<<b)];if(p<i&&i-p>ans)ans=i-p;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-longest-awesome-substring', title: 'Find Longest Awesome Substring',
    description: 'Return the length of the longest non-empty substring of digit string s that can be rearranged into a palindrome.',
    inputFormat: 'Single digit string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for b in range(10):', 'for b in range(1):'),
      java: rs.java.replace('b<10', 'b<1'),
      cpp: rs.cpp.replace('b<10', 'b<1'),
      c: rs.c.replace('b<10', 'b<1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['24241 has length 5.', 'Any single digit has length 1.'],
  }));
}

// 8. find-lucky-integer-in-an-array
{
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    let best = -1;
    for (const [k, v] of mp.entries()) if (k === v && k > best) best = k;
    return String(best);
  };
  const cases = [[2, 2, 3, 4], [1, 2, 2, 3, 3, 3], [2, 2, 2, 3, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(5)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]])\nprint(max([k for k,v in c.items() if k==v],default=-1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[505];for(int i=0;i<n;i++)c[sc.nextInt()]++;int b=-1;for(int i=1;i<=500;i++)if(c[i]==i)b=i;System.out.println(b);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c[505]={};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c[x]++;}int b=-1;for(int i=1;i<=500;i++)if(c[i]==i)b=i;cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c[505]={};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c[x]++;}int b=-1;for(int i=1;i<=500;i++)if(c[i]==i)b=i;printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-lucky-integer-in-an-array', title: 'Find Lucky Integer in an Array',
    description: 'Return the largest lucky integer in arr (an integer whose frequency equals its value), or -1 if none.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 500\n1 <= arr[i] <= 500',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(', 'min('),
      java: rs.java.replace('b=i;', 'if(b==-1)b=i;'),
      cpp: rs.cpp.replace('b=i;', 'if(b==-1)b=i;'),
      c: rs.c.replace('b=i;', 'if(b==-1)b=i;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 appears twice.', '3 appears 3 times (largest lucky).'],
  }));
}

// 9. find-maximal-uncovered-ranges
{
  const solve = (n, rs0) => {
    const s = [...rs0].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const out = [];
    let cur = 0;
    for (const [l, r] of s) {
      if (cur < l) out.push(`${cur} ${l - 1}`);
      if (r + 1 > cur) cur = r + 1;
    }
    if (cur < n) out.push(`${cur} ${n - 1}`);
    return out.length ? out.join('\n') : 'NONE';
  };
  const cases = [
    [10, [[3, 5], [7, 8]]],
    [3, [[0, 2]]],
    [7, [[2, 4], [0, 3]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 5 + rnd(20), m = 1 + rnd(5);
    const r = Array.from({ length: m }, () => { const a = rnd(n), b = a + rnd(n - a); return [a, b]; });
    cases.push([n, r]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];rs=sorted((d[3+2*i],d[4+2*i]) for i in range(m))\ncur=0;o=[]\nfor l,r in rs:\n    if cur<l:o.append(f"{cur} {l-1}")\n    if r+1>cur:cur=r+1\nif cur<n:o.append(f"{cur} {n-1}")\nprint('\\n'.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[][]rs=new int[m][2];for(int i=0;i<m;i++){rs[i][0]=sc.nextInt();rs[i][1]=sc.nextInt();}Arrays.sort(rs,(a,b)->a[0]!=b[0]?a[0]-b[0]:a[1]-b[1]);int cur=0;StringBuilder sb=new StringBuilder();for(var p:rs){if(cur<p[0])sb.append(cur).append(' ').append(p[0]-1).append('\\n');if(p[1]+1>cur)cur=p[1]+1;}if(cur<n)sb.append(cur).append(' ').append(n-1).append('\\n');System.out.print(sb.length()==0?"NONE\\n":sb.toString());}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<pair<int,int>>rs(m);for(int i=0;i<m;i++)cin>>rs[i].first>>rs[i].second;sort(rs.begin(),rs.end());int cur=0,cnt=0;for(auto&p:rs){if(cur<p.first){cout<<cur<<' '<<p.first-1<<"\\n";cnt++;}if(p.second+1>cur)cur=p.second+1;}if(cur<n){cout<<cur<<' '<<n-1<<"\\n";cnt++;}if(!cnt)cout<<"NONE\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int l,r;}P;\nint cmp(const void*a,const void*b){const P*x=a,*y=b;return x->l!=y->l?x->l-y->l:x->r-y->r;}\nP rs[1005];\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++)scanf("%d%d",&rs[i].l,&rs[i].r);qsort(rs,m,sizeof(P),cmp);int cur=0,cnt=0;for(int i=0;i<m;i++){if(cur<rs[i].l){printf("%d %d\\n",cur,rs[i].l-1);cnt++;}if(rs[i].r+1>cur)cur=rs[i].r+1;}if(cur<n){printf("%d %d\\n",cur,n-1);cnt++;}if(!cnt)puts("NONE");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-maximal-uncovered-ranges', title: 'Find Maximal Uncovered Ranges',
    description: 'Given n (representing [0..n-1]) and covered intervals [l, r], return all maximal uncovered ranges [a, b] per line in sorted order, or NONE.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: l r.', outputFormat: 'Lines of a b, or NONE.', constraints: '1 <= n <= 10^9\n0 <= m <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if cur<n:', 'if cur<n-1:'),
      java: rs.java.replace('if(cur<n)', 'if(cur<n-1)'),
      cpp: rs.cpp.replace('if(cur<n)', 'if(cur<n-1)'),
      c: rs.c.replace('if(cur<n)', 'if(cur<n-1)'),
    },
    pairs: cases, makeCase: ([n, rs0]) => ({ input: `${n}\n${rs0.length} 2\n${rs0.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, rs0) }),
    explanations: ['[0,2], [6,6], [9,9] are uncovered.', 'All covered -> NONE.'],
  }));
}

// 10. find-missing-and-repeated-values
{
  const solve = (g) => {
    const n = g.length, N = n * n, cnt = Array(N + 1).fill(0);
    for (const r of g) for (const x of r) cnt[x]++;
    let rep = 0, mis = 0;
    for (let i = 1; i <= N; i++) { if (cnt[i] === 2) rep = i; if (cnt[i] === 0) mis = i; }
    return `${rep} ${mis}`;
  };
  const cases = [[[1, 3], [2, 2]], [[9, 1, 7], [8, 9, 2], [3, 4, 6]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(4), N = n * n, a = Array.from({ length: N }, (_, k) => k + 1);
    const misIdx = rnd(N), repIdx = (misIdx + 1 + rnd(N - 1)) % N;
    a[misIdx] = a[repIdx];
    a.sort(() => rnd(3) - 1);
    const g = [];
    for (let r = 0; r < n; r++) g.push(a.slice(r * n, (r + 1) * n));
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];N=n*n;c=[0]*(N+1)\nfor x in d[2:2+N]:c[x]+=1\nprint(c.index(2),c.index(0,1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int N=n*n;int[]c=new int[N+1];for(int i=0;i<N;i++)c[sc.nextInt()]++;int r=0,m=0;for(int i=1;i<=N;i++){if(c[i]==2)r=i;if(c[i]==0)m=i;}System.out.println(r+" "+m);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,m0;if(!(cin>>n>>m0))return 0;int N=n*n;vector<int>c(N+1,0);for(int i=0;i<N;i++){int x;cin>>x;c[x]++;}int r=0,m=0;for(int i=1;i<=N;i++){if(c[i]==2)r=i;if(c[i]==0)m=i;}cout<<r<<' '<<m<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint c[2505];\nint main(void){int n,m0;if(scanf("%d%d",&n,&m0)!=2)return 0;int N=n*n;for(int i=0;i<N;i++){int x;scanf("%d",&x);c[x]++;}int r=0,m=0;for(int i=1;i<=N;i++){if(c[i]==2)r=i;if(c[i]==0)m=i;}printf("%d %d\\n",r,m);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-missing-and-repeated-values', title: 'Find Missing and Repeated Values',
    description: 'Given an n x n grid with values in [1..n^2] where one repeats twice and one is missing, return repeated and missing.',
    inputFormat: 'Line 1: n n. Next n lines: n integers.', outputFormat: 'Two space-separated integers: a b.', constraints: '2 <= n <= 50',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c.index(2),c.index(0,1)', 'c.index(0,1),c.index(2)'),
      java: rs.java.replace('r+" "+m', 'm+" "+r'),
      cpp: rs.cpp.replace('r<<\' \'<<m', 'm<<\' \'<<r'),
      c: rs.c.replace('r,m', 'm,r'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['2 is repeated, 4 is missing.', '9 is repeated, 5 is missing.'],
  }));
}

// 11. find-missing-observations
{
  const solve = (rolls, mean, n) => {
    const m = rolls.length, tot = mean * (n + m) - rolls.reduce((a, b) => a + b, 0);
    if (tot < n || tot > 6 * n) return 'IMPOSSIBLE';
    const q = Math.floor(tot / n), rem = tot % n;
    const out = Array.from({ length: n }, (_, i) => q + (i < rem ? 1 : 0));
    return out.join(' ');
  };
  const cases = [[[3, 2, 4, 3], 4, 2], [[1, 5, 6], 3, 4], [[1, 2, 3, 4], 6, 4]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(5), n = 1 + rnd(5), rolls = Array.from({ length: m }, () => 1 + rnd(6));
    cases.push([rolls, 1 + rnd(6), n]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];rs=d[1:1+m];mean,n=d[1+m],d[2+m];tot=mean*(n+m)-sum(rs)\nif tot<n or tot>6*n:print('IMPOSSIBLE')\nelse:q,r=divmod(tot,n);print(' '.join(str(q+(1 if i<r else 0)) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),s=0;for(int i=0;i<m;i++)s+=sc.nextInt();int mean=sc.nextInt(),n=sc.nextInt(),tot=mean*(n+m)-s;if(tot<n||tot>6*n){System.out.println("IMPOSSIBLE");return;}int q=tot/n,r=tot%n;StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(q+(i<r?1:0));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int m,s=0;if(!(cin>>m))return 0;for(int i=0;i<m;i++){int x;cin>>x;s+=x;}int mean,n;cin>>mean>>n;int tot=mean*(n+m)-s;if(tot<n||tot>6*n){cout<<"IMPOSSIBLE\\n";return 0;}int q=tot/n,r=tot%n;for(int i=0;i<n;i++){if(i)cout<<' ';cout<<q+(i<r?1:0);}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int m,s=0;if(scanf("%d",&m)!=1)return 0;for(int i=0;i<m;i++){int x;scanf("%d",&x);s+=x;}int mean,n;scanf("%d%d",&mean,&n);int tot=mean*(n+m)-s;if(tot<n||tot>6*n){puts("IMPOSSIBLE");return 0;}int q=tot/n,r=tot%n;for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",q+(i<r?1:0));}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-missing-observations', title: 'Find Missing Observations',
    description: 'Return n missing dice rolls [1..6] (balanced with +1s first) so the total mean of m+n rolls is mean, or IMPOSSIBLE.',
    inputFormat: 'Line 1: m. Line 2: rolls. Line 3: mean. Line 4: n.', outputFormat: 'n integers or IMPOSSIBLE.', constraints: '1 <= m, n <= 10^5\n1 <= mean <= 6',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('6*n', '5*n'),
      java: rs.java.replace('6*n', '5*n'),
      cpp: rs.cpp.replace('6*n', '5*n'),
      c: rs.c.replace('6*n', '5*n'),
    },
    pairs: cases, makeCase: ([r, mn, n]) => ({ input: `${r.length}\n${r.join(' ')}\n${mn}\n${n}\n`, output: solve(r, mn, n) }),
    explanations: ['Missing sum 12 -> 6 6.', 'Missing sum 12 -> 3 3 3 3.'],
  }));
}

// 12. find-n-unique-integers-sum-up-to-zero
{
  const solve = (n) => {
    const out = [];
    for (let i = 1; i <= Math.floor(n / 2); i++) out.push(-i, i);
    if (n % 2 === 1) out.push(0);
    return out.join(' ');
  };
  const cases = [5, 3, 1, 2, 4, 6, 10];
  for (let i = 0; i < 13; i++) cases.push(1 + rnd(50));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());o=[]\nfor i in range(1,n//2+1):o.extend([-i,i])\nif n%2:o.append(0)\nprint(' '.join(map(str,o)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=1;i<=n/2;i++){if(sb.length()>0)sb.append(' ');sb.append(-i).append(' ').append(i);}if(n%2==1){if(sb.length()>0)sb.append(' ');sb.append(0);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,f=0;if(!(cin>>n))return 0;for(int i=1;i<=n/2;i++){if(f)cout<<' ';cout<<-i<<' '<<i;f=1;}if(n%2){if(f)cout<<' ';cout<<0;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,f=0;if(scanf("%d",&n)!=1)return 0;for(int i=1;i<=n/2;i++){if(f)putchar(32);printf("%d %d",-i,i);f=1;}if(n%2){if(f)putchar(32);putchar('0');}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-n-unique-integers-sum-up-to-zero', title: 'Find N Unique Integers Sum up to Zero',
    description: 'Return n unique integers (-1, 1, -2, 2, ..., and 0 if n is odd) summing to 0.',
    inputFormat: 'Single integer n.', outputFormat: 'n space-separated integers.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if n%2:o.append(0)', ''),
      java: rs.java.replace('if(n%2==1){if(sb.length()>0)sb.append(\' \');sb.append(0);}', ''),
      cpp: rs.cpp.replace('if(n%2){if(f)cout<<\' \';cout<<0;}', ''),
      c: rs.c.replace('if(n%2){if(f)putchar(32);putchar(\'0\');}', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['-1 1 -2 2 0 sums to 0.', '-1 1 0 sums to 0.'],
  }));
}

// 13. find-nearest-point-that-has-the-same-x-or-y-coordinate
{
  const solve = (x, y, pts) => {
    let best = -1, bd = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      if (px === x || py === y) {
        const d = Math.abs(px - x) + Math.abs(py - y);
        if (d < bd) { bd = d; best = i; }
      }
    }
    return String(best);
  };
  const cases = [
    [3, 4, [[1, 2], [3, 1], [2, 4], [2, 3], [4, 4]]],
    [3, 4, [[3, 4]]],
    [3, 4, [[2, 3]]],
  ];
  for (let i = 0; i < 17; i++) {
    const x = rnd(10), y = rnd(10), m = 1 + rnd(6);
    cases.push([x, y, Array.from({ length: m }, () => [rnd(10), rnd(10)])]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nx,y,m=d[0],d[1],d[2];b=-1;bd=10**9\nfor i in range(m):\n    px,py=d[4+2*i],d[5+2*i]\n    if px==x or py==y:\n        dist=abs(px-x)+abs(py-y)\n        if dist<bd:bd=dist;b=i\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int x=sc.nextInt(),y=sc.nextInt(),m=sc.nextInt();sc.nextInt();int b=-1,bd=Integer.MAX_VALUE;for(int i=0;i<m;i++){int px=sc.nextInt(),py=sc.nextInt();if(px==x||py==y){int d=Math.abs(px-x)+Math.abs(py-y);if(d<bd){bd=d;b=i;}}}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <cstdlib>\nusing namespace std;\nint main(){int x,y,m,c;if(!(cin>>x>>y>>m>>c))return 0;int b=-1,bd=1e9;for(int i=0;i<m;i++){int px,py;cin>>px>>py;if(px==x||py==y){int d=abs(px-x)+abs(py-y);if(d<bd){bd=d;b=i;}}}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int x,y,m,c;if(scanf("%d%d%d%d",&x,&y,&m,&c)!=4)return 0;int b=-1,bd=1000000000;for(int i=0;i<m;i++){int px,py;scanf("%d%d",&px,&py);if(px==x||py==y){int d=abs(px-x)+abs(py-y);if(d<bd){bd=d;b=i;}}}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-nearest-point-that-has-the-same-x-or-y-coordinate', title: 'Find Nearest Point That Has the Same X or Y Coordinate',
    description: 'Return the smallest 0-based index of the point sharing x or y with (x, y) that minimizes Manhattan distance, or -1.',
    inputFormat: 'Line 1: x. Line 2: y. Line 3: m 2. Next m lines: px py.', outputFormat: 'Single integer.', constraints: '1 <= m <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dist<bd', 'dist<=bd'),
      java: rs.java.replace('d<bd', 'd<=bd'),
      cpp: rs.cpp.replace('d<bd', 'd<=bd'),
      c: rs.c.replace('d<bd', 'd<=bd'),
    },
    pairs: cases, makeCase: ([x, y, pts]) => ({ input: `${x}\n${y}\n${pts.length} 2\n${pts.map(p => p.join(' ')).join('\n')}\n`, output: solve(x, y, pts) }),
    explanations: ['[2, 4] has distance 1 at index 2.', '[3, 4] has distance 0 at index 0.'],
  }));
}

// 14. find-numbers-with-even-number-of-digits
{
  const solve = (a) => String(a.filter(x => String(x).length % 2 === 0).length);
  const cases = [[12, 345, 2, 6, 7896], [555, 901, 482, 1771]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(10000)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(sum(1 for x in d[1:1+d[0]] if len(str(x))%2==0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),c=0;for(int i=0;i<n;i++)if(String.valueOf(sc.nextInt()).length()%2==0)c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){int n,c=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){string s;cin>>s;if(s.size()%2==0)c++;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x,d=0;scanf("%d",&x);while(x){d++;x/=10;}if(d%2==0)c++;}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-numbers-with-even-number-of-digits', title: 'Find Numbers with Even Number of Digits',
    description: 'Return how many integers in nums contain an even number of digits.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= n <= 500\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('%2==0', '%2==1'),
      java: rs.java.replace('%2==0', '%2==1'),
      cpp: rs.cpp.replace('%2==0', '%2==1'),
      c: rs.c.replace('%2==0', '%2==1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['12 and 7896 have even digit counts -> 2.', '1771 has 4 digits -> 1.'],
  }));
}

// 15. find-palindrome-with-fixed-length
{
  const solve = (qs, len) => {
    const half = Math.floor((len + 1) / 2);
    const start = 10n ** BigInt(half - 1), lim = 9n * start;
    return qs.map(q => {
      const qb = BigInt(q);
      if (qb > lim) return '-1';
      const s = String(start + qb - 1n);
      const rev = s.slice(0, len % 2 === 1 ? s.length - 1 : s.length).split('').reverse().join('');
      return s + rev;
    }).join(' ');
  };
  const cases = [[[1, 2, 3, 4, 5, 90], 3], [[2, 4, 6], 4], [[1, 10], 1]];
  for (let i = 0; i < 17; i++) {
    const len = 1 + rnd(8);
    cases.push([[1, 2, 5, 10, 100000], len]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];qs=d[1:1+m];l=d[1+m];st=10**((l+1)//2-1);lim=9*st;o=[]\nfor q in qs:\n    if q>lim:o.append('-1')\n    else:s=str(st+q-1);o.append(s+s[:len(s)-(l%2)][::-1])\nprint(' '.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();long[]qs=new long[m];for(int i=0;i<m;i++)qs[i]=sc.nextLong();int l=sc.nextInt();long st=1;for(int i=1;i<(l+1)/2;i++)st*=10;long lim=9*st;StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++){if(i>0)sb.append(' ');if(qs[i]>lim)sb.append(-1);else{String s=String.valueOf(st+qs[i]-1);sb.append(s).append(new StringBuilder(s.substring(0,s.length()-(l%2))).reverse());}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int m;if(!(cin>>m))return 0;vector<long long>qs(m);for(int i=0;i<m;i++)cin>>qs[i];int l;cin>>l;long long st=1;for(int i=1;i<(l+1)/2;i++)st*=10;long long lim=9*st;for(int i=0;i<m;i++){if(i)cout<<' ';if(qs[i]>lim)cout<<-1;else{string s=to_string(st+qs[i]-1),r=s.substr(0,s.size()-(l%2));reverse(r.begin(),r.end());cout<<s<<r;}}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nlong long qs[50005];\nint main(void){int m;if(scanf("%d",&m)!=1)return 0;for(int i=0;i<m;i++)scanf("%lld",qs+i);int l;scanf("%d",&l);long long st=1;for(int i=1;i<(l+1)/2;i++)st*=10;long long lim=9*st;for(int i=0;i<m;i++){if(i)putchar(32);if(qs[i]>lim)printf("-1");else{char s[32];sprintf(s,"%lld",st+qs[i]-1);printf("%s",s);int k=strlen(s)-(l%2);for(int j=k-1;j>=0;j--)putchar(s[j]);}}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-palindrome-with-fixed-length', title: 'Find Palindrome With Fixed Length',
    description: 'For each 1-indexed query, return the query-th smallest positive palindrome of exact length intLength, or -1 if none.',
    inputFormat: 'Line 1: m. Line 2: queries. Line 3: intLength.', outputFormat: 'm space-separated integers.', constraints: '1 <= m <= 5 * 10^4\n1 <= intLength <= 15',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('q>lim', 'q>=lim'),
      java: rs.java.replace('qs[i]>lim', 'qs[i]>=lim'),
      cpp: rs.cpp.replace('qs[i]>lim', 'qs[i]>=lim'),
      c: rs.c.replace('qs[i]>lim', 'qs[i]>=lim'),
    },
    pairs: cases, makeCase: ([qs, l]) => ({ input: `${qs.length}\n${qs.join(' ')}\n${l}\n`, output: solve(qs, l) }),
    explanations: ['3-digit palindromes: 101, 111, 121, 131, 141, 999.', '4-digit palindromes: 1111, 1331, 1551.'],
  }));
}

// 16. find-players-with-zero-or-one-losses
{
  const solve = (ms) => {
    const loss = new Map();
    for (const [w, l] of ms) {
      if (!loss.has(w)) loss.set(w, 0);
      loss.set(l, (loss.get(l) || 0) + 1);
    }
    const z = [], o = [];
    for (const [p, c] of [...loss.entries()].sort((a, b) => a[0] - b[0])) {
      if (c === 0) z.push(p); else if (c === 1) o.push(p);
    }
    return `${z.length ? z.join(' ') : 'NONE'}\n${o.length ? o.join(' ') : 'NONE'}`;
  };
  const cases = [
    [[1, 3], [2, 3], [3, 6], [5, 6], [5, 7], [4, 5], [4, 8], [4, 9], [10, 4], [10, 9]],
    [[2, 3], [1, 3], [5, 4], [6, 4]],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(8), ms = Array.from({ length: m }, () => { const a = 1 + rnd(10); let b = 1 + rnd(10); if (b === a) b = (a % 10) + 1; return [a, b]; });
    cases.push(ms);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];loss={}\nfor i in range(m):\n    w,l=d[2+2*i],d[3+2*i];loss.setdefault(w,0);loss[l]=loss.get(l,0)+1\nz=[str(p) for p,c in sorted(loss.items()) if c==0];o=[str(p) for p,c in sorted(loss.items()) if c==1]\nprint(' '.join(z) if z else 'NONE');print(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();sc.nextInt();TreeMap<Integer,Integer>mp=new TreeMap<>();for(int i=0;i<m;i++){int w=sc.nextInt(),l=sc.nextInt();mp.putIfAbsent(w,0);mp.merge(l,1,Integer::sum);}StringBuilder a=new StringBuilder(),b=new StringBuilder();for(var e:mp.entrySet()){if(e.getValue()==0){if(a.length()>0)a.append(' ');a.append(e.getKey());}else if(e.getValue()==1){if(b.length()>0)b.append(' ');b.append(e.getKey());}}System.out.println(a.length()==0?"NONE":a);System.out.println(b.length()==0?"NONE":b);}}\n`,
    cpp: `#include <iostream>\n#include <map>\nusing namespace std;\nint main(){int m,c;if(!(cin>>m>>c))return 0;map<int,int>mp;for(int i=0;i<m;i++){int w,l;cin>>w>>l;if(!mp.count(w))mp[w]=0;mp[l]++;}int f0=0,f1=0;for(auto&p:mp)if(p.second==0){if(f0)cout<<' ';cout<<p.first;f0=1;}if(!f0)cout<<"NONE";cout<<"\\n";for(auto&p:mp)if(p.second==1){if(f1)cout<<' ';cout<<p.first;f1=1;}if(!f1)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint loss[100005];char pres[100005];\nint main(void){int m,c;if(scanf("%d%d",&m,&c)!=2)return 0;for(int i=0;i<m;i++){int w,l;scanf("%d%d",&w,&l);pres[w]=pres[l]=1;loss[l]++;}int f0=0,f1=0;for(int i=1;i<=100000;i++)if(pres[i]&&loss[i]==0){if(f0)putchar(32);printf("%d",i);f0=1;}if(!f0)puts("NONE");else putchar(10);for(int i=1;i<=100000;i++)if(pres[i]&&loss[i]==1){if(f1)putchar(32);printf("%d",i);f1=1;}if(!f1)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-players-with-zero-or-one-losses', title: 'Find Players With Zero or One Losses',
    description: 'Return two sorted lists (or NONE): players with 0 losses on line 1, and players with exactly 1 loss on line 2.',
    inputFormat: 'Line 1: m 2. Next m lines: winner loser.', outputFormat: '2 lines of space-separated integers or NONE.', constraints: '1 <= matches.length <= 10^5\n1 <= player <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c==1', 'c<=1'),
      java: rs.java.replace('e.getValue()==1', 'e.getValue()>=1'),
      cpp: rs.cpp.replace('p.second==1', 'p.second<=1'),
      c: rs.c.replace('loss[i]==1', 'loss[i]<=1'),
    },
    pairs: cases, makeCase: (ms) => ({ input: `${ms.length} 2\n${ms.map(x => x.join(' ')).join('\n')}\n`, output: solve(ms) }),
    explanations: ['0 losses: 1, 2, 10; 1 loss: 4, 5, 7, 8.', '0 losses: 1, 2, 5, 6; 1 loss: NONE.'],
  }));
}

// 17. find-smallest-common-element-in-all-rows
{
  const solve = (g) => {
    const m = g.length, mp = new Map();
    for (const r of g) for (const x of r) mp.set(x, (mp.get(x) || 0) + 1);
    let best = Infinity;
    for (const [k, v] of mp.entries()) if (v === m && k < best) best = k;
    return String(best === Infinity ? -1 : best);
  };
  const cases = [[[1, 2, 3, 4, 5], [2, 4, 5, 8, 10], [3, 5, 7, 9, 11], [1, 3, 5, 7, 9]], [[1, 2, 3], [2, 3, 4], [2, 3, 5]]];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(4), n = 3 + rnd(5);
    const g = Array.from({ length: m }, () => {
      const s = new Set();
      while (s.size < n) s.add(1 + rnd(12));
      return [...s].sort((x, y) => x - y);
    });
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];cnt={}\nfor x in d[2:2+m*n]:cnt[x]=cnt.get(x,0)+1\nprint(min([k for k,v in cnt.items() if v==m],default=-1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[]c=new int[10005];for(int i=0;i<m*n;i++)c[sc.nextInt()]++;for(int i=1;i<=10000;i++)if(c[i]==m){System.out.println(i);return;}System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint c[10005];\nint main(){int m,n;if(!(cin>>m>>n))return 0;for(int i=0;i<m*n;i++){int x;cin>>x;c[x]++;}for(int i=1;i<=10000;i++)if(c[i]==m){cout<<i<<"\\n";return 0;}cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint c[10005];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m*n;i++){int x;scanf("%d",&x);c[x]++;}for(int i=1;i<=10000;i++)if(c[i]==m){printf("%d\\n",i);return 0;}puts("-1");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-smallest-common-element-in-all-rows', title: 'Find Smallest Common Element in All Rows',
    description: 'Given an m x n matrix where every row is strictly increasing, return the smallest element common to all rows, or -1.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 500\n1 <= mat[i][j] <= 10^4',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(', 'max('),
      java: rs.java.replace('for(int i=1;i<=10000;i++)', 'for(int i=10000;i>=1;i--)'),
      cpp: rs.cpp.replace('for(int i=1;i<=10000;i++)', 'for(int i=10000;i>=1;i--)'),
      c: rs.c.replace('for(int i=1;i<=10000;i++)', 'for(int i=10000;i>=1;i--)'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['5 is the smallest common element.', '2 is smaller than 3.'],
  }));
}

// 18. find-subarrays-with-equal-sum
{
  const solve = (a) => {
    const s = new Set();
    for (let i = 0; i + 1 < a.length; i++) {
      const sum = a[i] + a[i + 1];
      if (s.has(sum)) return 'true';
      s.add(sum);
    }
    return 'false';
  };
  const cases = [[4, 2, 4], [1, 2, 3, 4, 5], [0, 0, 0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(8) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];s=set()\nfor i in range(len(a)-1):\n    v=a[i]+a[i+1]\n    if v in s:print('true');sys.exit(0)\n    s.add(v)\nprint('false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Set<Integer>s=new HashSet<>();for(int i=0;i+1<n;i++)if(!s.add(a[i]+a[i+1])){System.out.println("true");return;}System.out.println("false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];unordered_set<int>s;for(int i=0;i+1<n;i++)if(!s.insert(a[i]+a[i+1]).second){cout<<"true\\n";return 0;}cout<<"false\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i+1<n;i++)for(int j=i+1;j+1<n;j++)if(a[i]+a[i+1]==a[j]+a[j+1]){puts("true");return 0;}puts("false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-subarrays-with-equal-sum', title: 'Find Subarrays With Equal Sum',
    description: 'Return true if there exist two subarrays of length 2 starting at different indices with equal sum.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'true or false.', constraints: '2 <= nums.length <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(a)-1', 'max(0,len(a)-2)'),
      java: rs.java.replace('i+1<n', 'i+2<n'),
      cpp: rs.cpp.replace('i+1<n', 'i+2<n'),
      c: rs.c.replace('j+1<n', 'j+2<n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[4,2] and [2,4] sum to 6.', 'All length-2 sums are distinct.'],
  }));
}

// 19. find-target-indices-after-sorting-array
{
  const solve = (a, t) => {
    const s = [...a].sort((x, y) => x - y), out = [];
    for (let i = 0; i < s.length; i++) if (s[i] === t) out.push(i);
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[[1, 2, 5, 2, 3], 2], [[1, 2, 5, 2, 3], 3], [[1, 2, 5, 2, 3], 4]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => rnd(8)), rnd(8)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);t=d[1+d[0]]\no=[str(i) for i,x in enumerate(a) if x==t]\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt();Arrays.sort(a);StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++)if(a[i]==t){if(sb.length()>0)sb.append(' ');sb.append(i);}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t,f=0;cin>>t;sort(a.begin(),a.end());for(int i=0;i<n;i++)if(a[i]==t){if(f)cout<<' ';cout<<i;f=1;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[105];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int t,f=0;scanf("%d",&t);qsort(a,n,sizeof(int),cmp);for(int i=0;i<n;i++)if(a[i]==t){if(f)putchar(32);printf("%d",i);f=1;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-target-indices-after-sorting-array', title: 'Find Target Indices After Sorting Array',
    description: 'Sort nums non-decreasingly and return all indices where nums[i] == target, or NONE.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: target.', outputFormat: 'Space-separated indices or NONE.', constraints: '1 <= nums.length <= 100',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(', '('),
      java: rs.java.replace('Arrays.sort(a);', ''),
      cpp: rs.cpp.replace('sort(a.begin(),a.end());', ''),
      c: rs.c.replace('qsort(a,n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['Sorted [1,2,2,3,5] has 2 at 1, 2.', '4 is not present -> NONE.'],
  }));
}

// 20. find-the-array-concatenation-value
{
  const solve = (a) => {
    let l = 0, r = a.length - 1, ans = 0n;
    while (l < r) { ans += BigInt(`${a[l]}${a[r]}`); l++; r--; }
    if (l === r) ans += BigInt(a[l]);
    return String(ans);
  };
  const cases = [[7, 52, 2, 4], [5, 14, 13, 8, 12], [9]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];l,r=0,len(a)-1;ans=0\nwhile l<r:ans+=int(f"{a[l]}{a[r]}");l+=1;r-=1\nif l==r:ans+=a[l]\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int l=0,r=n-1;long ans=0;while(l<r)ans+=Long.parseLong(a[l++]+""+a[r--]);if(l==r)ans+=a[l];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int l=0,r=n-1;long long ans=0;while(l<r)ans+=stoll(to_string(a[l++])+to_string(a[r--]));if(l==r)ans+=a[l];cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int l=0,r=n-1;long long ans=0;while(l<r){long long p=10;while(p<=a[r])p*=10;ans+=a[l++]*p+a[r--];}if(l==r)ans+=a[l];printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-the-array-concatenation-value', title: 'Find the Array Concatenation Value',
    description: 'Repeatedly concatenate the first and last remaining elements and add to the total (adding the single middle element if odd length).',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000\n1 <= nums[i] <= 10^4',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if l==r:ans+=a[l]', ''),
      java: rs.java.replace('if(l==r)ans+=a[l];', ''),
      cpp: rs.cpp.replace('if(l==r)ans+=a[l];', ''),
      c: rs.c.replace('if(l==r)ans+=a[l];', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['74 + 522 = 596.', '512 + 148 + 13 = 673.'],
  }));
}

// 21. find-the-difference-of-two-arrays
{
  const solve = (a, b) => {
    const s1 = new Set(a), s2 = new Set(b);
    const d1 = [...s1].filter(x => !s2.has(x)).sort((x, y) => x - y);
    const d2 = [...s2].filter(x => !s1.has(x)).sort((x, y) => x - y);
    return `${d1.length ? d1.join(' ') : 'NONE'}\n${d2.length ? d2.join(' ') : 'NONE'}`;
  };
  const cases = [[[1, 2, 3], [2, 4, 6]], [[1, 2, 3, 3], [1, 1, 2, 2]]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 2 + rnd(6) }, () => rnd(10) - 3), Array.from({ length: 2 + rnd(6) }, () => rnd(10) - 3)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];s1=set(d[1:1+n]);m=d[1+n];s2=set(d[2+n:2+n+m])\nd1=sorted(s1-s2);d2=sorted(s2-s1)\nprint(' '.join(map(str,d1)) if d1 else 'NONE');print(' '.join(map(str,d2)) if d2 else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();TreeSet<Integer>s1=new TreeSet<>(),s2=new TreeSet<>();for(int i=0;i<n;i++)s1.add(sc.nextInt());int m=sc.nextInt();for(int i=0;i<m;i++)s2.add(sc.nextInt());StringBuilder a=new StringBuilder(),b=new StringBuilder();for(int x:s1)if(!s2.contains(x)){if(a.length()>0)a.append(' ');a.append(x);}for(int x:s2)if(!s1.contains(x)){if(b.length()>0)b.append(' ');b.append(x);}System.out.println(a.length()==0?"NONE":a);System.out.println(b.length()==0?"NONE":b);}}\n`,
    cpp: `#include <iostream>\n#include <set>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;set<int>s1,s2;for(int i=0;i<n;i++){int x;cin>>x;s1.insert(x);}cin>>m;for(int i=0;i<m;i++){int x;cin>>x;s2.insert(x);}int f1=0,f2=0;for(int x:s1)if(!s2.count(x)){if(f1)cout<<' ';cout<<x;f1=1;}if(!f1)cout<<"NONE";cout<<"\\n";for(int x:s2)if(!s1.count(x)){if(f2)cout<<' ';cout<<x;f2=1;}if(!f2)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint c1[2005],c2[2005];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c1[x+1000]=1;}scanf("%d",&m);for(int i=0;i<m;i++){int x;scanf("%d",&x);c2[x+1000]=1;}int f1=0,f2=0;for(int i=0;i<=2000;i++)if(c1[i]&&!c2[i]){if(f1)putchar(32);printf("%d",i-1000);f1=1;}if(!f1)puts("NONE");else putchar(10);for(int i=0;i<=2000;i++)if(c2[i]&&!c1[i]){if(f2)putchar(32);printf("%d",i-1000);f2=1;}if(!f2)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-the-difference-of-two-arrays', title: 'Find the Difference of Two Arrays',
    description: 'Return distinct sorted elements in nums1 not in nums2 on line 1, and in nums2 not in nums1 on line 2 (or NONE).',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: m. Line 4: nums2.', outputFormat: '2 lines of integers or NONE.', constraints: '1 <= n, m <= 1000\n-1000 <= nums[i] <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s1-s2', 's1'),
      java: rs.java.replace('!s2.contains(x)', 'true'),
      cpp: rs.cpp.replace('!s2.count(x)', 'true'),
      c: rs.c.replace('&&!c2[i]', ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['[1, 3] and [4, 6].', '[3] and NONE.'],
  }));
}

// 22. find-the-distance-value-between-two-arrays
{
  const solve = (a, b, d) => String(a.filter(x => b.every(y => Math.abs(x - y) > d)).length);
  const cases = [[[4, 5, 8], [10, 9, 1, 8], 2], [[1, 4, 2, 3], [-4, -3, 6, 10, 20, 30], 3], [[2, 1, 100, 3], [-5, -2, 10, -3, 7], 6]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(6) }, () => rnd(20)), Array.from({ length: 2 + rnd(6) }, () => rnd(20)), rnd(5)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];b=d[2+n:2+n+m];dist=d[2+n+m]\nprint(sum(1 for x in a if all(abs(x-y)>dist for y in b)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int m=sc.nextInt();int[]b=new int[m];for(int i=0;i<m;i++)b[i]=sc.nextInt();int d=sc.nextInt(),c=0;for(int x:a){boolean ok=true;for(int y:b)if(Math.abs(x-y)<=d){ok=false;break;}if(ok)c++;}System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){int n,m,d,c=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<int>b(m);for(int i=0;i<m;i++)cin>>b[i];cin>>d;for(int x:a){bool ok=1;for(int y:b)if(abs(x-y)<=d){ok=0;break;}if(ok)c++;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[505],b[505];\nint main(void){int n,m,d,c=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",b+i);scanf("%d",&d);for(int i=0;i<n;i++){int ok=1;for(int j=0;j<m;j++)if(abs(a[i]-b[j])<=d){ok=0;break;}if(ok)c++;}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-the-distance-value-between-two-arrays', title: 'Find the Distance Value Between Two Arrays',
    description: 'Return the number of elements x in arr1 such that no element y in arr2 satisfies |x - y| <= d.',
    inputFormat: 'Line 1: n. Line 2: arr1. Line 3: m. Line 4: arr2. Line 5: d.', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 500',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>dist', '>=dist'),
      java: rs.java.replace('<=d', '<d'),
      cpp: rs.cpp.replace('<=d', '<d'),
      c: rs.c.replace('<=d', '<d'),
    },
    pairs: cases, makeCase: ([a, b, d]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n${d}\n`, output: solve(a, b, d) }),
    explanations: ['4 and 5 qualify -> 2.', '2 elements qualify -> 2.'],
  }));
}

// 23. find-the-divisibility-array-of-a-string
{
  const solve = (w, m) => {
    const mb = BigInt(m), out = [];
    let rem = 0n;
    for (const c of w) {
      rem = (rem * 10n + BigInt(c.charCodeAt(0) - 48)) % mb;
      out.push(rem === 0n ? 1 : 0);
    }
    return out.join(' ');
  };
  const cases = [['998244353', 3], ['1010', 10], ['4868438856666666', 6]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(10) }, () => String(rnd(10))).join(''), 1 + rnd(15)]);
  const rs = {
    python: `import sys\nd=sys.stdin.read().split();w,m=d[0],int(d[1]);r=0;o=[]\nfor c in w:r=(r*10+int(c))%m;o.append('1' if r==0 else '0')\nprint(' '.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String w=sc.next();long m=sc.nextLong(),r=0;StringBuilder sb=new StringBuilder();for(int i=0;i<w.length();i++){r=(r*10+(w.charAt(i)-'0'))%m;if(i>0)sb.append(' ');sb.append(r==0?1:0);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string w;long long m,r=0;if(!(cin>>w>>m))return 0;for(int i=0;i<(int)w.size();i++){r=(r*10+(w[i]-'0'))%m;if(i)cout<<' ';cout<<(r==0?1:0);}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar w[100005];\nint main(void){long long m,r=0;if(scanf("%100000s%lld",w,&m)!=2)return 0;for(int i=0;w[i];i++){r=(r*10+(w[i]-'0'))%m;if(i)putchar(32);putchar(r==0?'1':'0');}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-the-divisibility-array-of-a-string', title: 'Find the Divisibility Array of a String',
    description: 'For each prefix of digit string word, output 1 if its numeric value is divisible by m, else 0.',
    inputFormat: 'Line 1: word. Line 2: m.', outputFormat: 'n space-separated 0/1s.', constraints: '1 <= word.length <= 10^5\n1 <= m <= 10^9',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r==0', 'r==1'),
      java: rs.java.replace('r==0', 'r==1'),
      cpp: rs.cpp.replace('r==0', 'r==1'),
      c: rs.c.replace('r==0', 'r==1'),
    },
    pairs: cases, makeCase: ([w, m]) => ({ input: `${w}\n${m}\n`, output: solve(w, m) }),
    explanations: ['Divisible at prefixes 9, 99, 998244353? etc.', 'Divisible by 10 at indices 1 and 3.'],
  }));
}

// 24. find-the-duplicate-number
{
  const solve = (a) => {
    let s = a[0], f = a[0];
    do { s = a[s]; f = a[a[f]]; } while (s !== f);
    s = a[0];
    while (s !== f) { s = a[s]; f = a[f]; }
    return String(s);
  };
  const cases = [[1, 3, 4, 2, 2], [3, 1, 3, 4, 2], [3, 3, 3, 3, 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), d = 1 + rnd(n), a = Array.from({ length: n + 1 }, (_, k) => (k < n ? k + 1 : d));
    a.sort(() => rnd(3) - 1);
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];s=f=a[0]\nwhile True:\n    s=a[s];f=a[a[f]]\n    if s==f:break\ns=a[0]\nwhile s!=f:s=a[s];f=a[f]\nprint(s)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int s=a[0],f=a[0];do{s=a[s];f=a[a[f]];}while(s!=f);s=a[0];while(s!=f){s=a[s];f=a[f];}System.out.println(s);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int s=a[0],f=a[0];do{s=a[s];f=a[a[f]];}while(s!=f);s=a[0];while(s!=f){s=a[s];f=a[f];}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int s=a[0],f=a[0];do{s=a[s];f=a[a[f]];}while(s!=f);s=a[0];while(s!=f){s=a[s];f=a[f];}printf("%d\\n",s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-the-duplicate-number', title: 'Find the Duplicate Number',
    description: 'Given n+1 integers in [1..n], return the single repeated number.',
    inputFormat: 'Line 1: n+1. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(s)', 'print(a[0])'),
      java: rs.java.replace('System.out.println(s);', 'System.out.println(a[0]);'),
      cpp: rs.cpp.replace('cout<<s', 'cout<<a[0]'),
      c: rs.c.replace('printf("%d\\n",s)', 'printf("%d\\n",a[0])'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 is duplicated.', '3 is duplicated.'],
  }));
}

// 25. find-the-index-of-the-first-occurrence-in-a-string
{
  const solve = (h, n) => String(h.indexOf(n));
  const cases = [['sadbutsad', 'sad'], ['leetcode', 'leeto'], ['hello', 'll'], ['aaa', 'aaaa']];
  for (let i = 0; i < 16; i++) {
    const h = Array.from({ length: 5 + rnd(12) }, () => 'abc'[rnd(3)]).join('');
    cases.push([h, 'ab']);
  }
  const rs = {
    python: `import sys\nh,n=sys.stdin.read().split()\nprint(h.find(n))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(sc.next().indexOf(sc.next()));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string h,n;if(!(cin>>h>>n))return 0;auto p=h.find(n);cout<<(p==string::npos?-1:(int)p)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar h[10005],n[10005];\nint main(void){if(scanf("%10000s%10000s",h,n)!=2)return 0;char*p=strstr(h,n);printf("%d\\n",p?(int)(p-h):-1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13I.push(buildBegSpec({
    slug: 'find-the-index-of-the-first-occurrence-in-a-string', title: 'Find the Index of the First Occurrence in a String',
    description: 'Return the index of the first occurrence of needle in haystack, or -1 if not found.',
    inputFormat: 'Line 1: haystack. Line 2: needle.', outputFormat: 'Single integer.', constraints: '1 <= haystack.length, needle.length <= 10^4',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('h.find(n)', 'h.rfind(n)'),
      java: rs.java.replace('.indexOf(', '.lastIndexOf('),
      cpp: rs.cpp.replace('h.find(n)', 'h.rfind(n)'),
      c: rs.c.replace('p?(int)(p-h):-1', 'p?1:-1'),
    },
    pairs: cases, makeCase: ([h, n]) => ({ input: `${h}\n${n}\n`, output: solve(h, n) }),
    explanations: ['sad first occurs at index 0.', 'leeto is not in leetcode -> -1.'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13I };
