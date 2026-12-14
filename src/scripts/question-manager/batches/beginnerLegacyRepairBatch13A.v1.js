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
  primaryTopicId, subtopicId, patternIds = ['state-transition'],
  difficultyScore = 3, estimatedTimeMinutes = 20,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Trace the array or string traversal carefully on small examples.', 'Watch boundary indices, integer overflow, and formatting.'],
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
    difficulty: difficultyScore >= 5 ? 'Medium' : 'Easy',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: `batches/beginnerLegacyRepairBatch13A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13A.v1.js#${slug}`,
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

let seed = 13012026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13A = [];

// 1. 1-bit-and-2-bit-characters
{
  const solve = (bits) => {
    let i = 0;
    while (i < bits.length - 1) i += bits[i] === 1 ? 2 : 1;
    return i === bits.length - 1 ? 'true' : 'false';
  };
  const cases = [[1, 0, 0], [1, 1, 1, 0], [0], [1, 0]];
  for (let i = 0; i < 16; i++) {
    const a = Array.from({ length: 1 + rnd(15) }, () => rnd(2));
    a.push(0);
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nb=d[1:1+d[0]];i=0\nwhile i<len(b)-1:i+=2 if b[i]==1 else 1\nprint('true' if i==len(b)-1 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]b=new int[n];for(int i=0;i<n;i++)b[i]=sc.nextInt();int i=0;while(i<n-1)i+=b[i]==1?2:1;System.out.println(i==n-1?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>b(n);for(int i=0;i<n;i++)cin>>b[i];int i=0;while(i<n-1)i+=b[i]==1?2:1;cout<<(i==n-1?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint b[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",b+i);int i=0;while(i<n-1)i+=b[i]==1?2:1;puts(i==n-1?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: '1-bit-and-2-bit-characters', title: '1-bit and 2-bit Characters',
    description: 'Two special characters exist: 1-bit "0" and 2-bit "10" or "11". Given a binary array bits ending with 0, return true if the last character must be a 1-bit character.',
    inputFormat: 'Line 1: n. Line 2: n bits (0 or 1).', outputFormat: 'true or false.', constraints: '1 <= bits.length <= 1000\nbits[i] is 0 or 1.',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i==len(b)-1', 'b[-1]==0'),
      java: rs.java.replace('i==n-1', 'b[n-1]==0'),
      cpp: rs.cpp.replace('i==n-1', 'b[n-1]==0'),
      c: rs.c.replace('i==n-1', 'b[n-1]==0'),
    },
    pairs: cases, makeCase: (b) => ({ input: `${b.length}\n${b.join(' ')}\n`, output: solve(b) }),
    explanations: ['Decoded as 10 followed by 0 (1-bit).', 'Decoded as 11 followed by 10 (2-bit).'],
  }));
}

// 2. 3sum-closest
{
  const solve = (a, t) => {
    const s = [...a].sort((x, y) => x - y);
    let best = s[0] + s[1] + s[2];
    for (let i = 0; i < s.length - 2; i++) {
      let l = i + 1, r = s.length - 1;
      while (l < r) {
        const sum = s[i] + s[l] + s[r];
        if (Math.abs(sum - t) < Math.abs(best - t)) best = sum;
        if (sum < t) l++;
        else if (sum > t) r--;
        else return String(sum);
      }
    }
    return String(best);
  };
  const cases = [[[-1, 2, 1, -4], 1], [[0, 0, 0], 1], [[1, 1, 1, 0], -100]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(12) }, () => rnd(41) - 20), rnd(41) - 20]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);t=d[1+n];best=a[0]+a[1]+a[2]\nfor i in range(n-2):\n    l,r=i+1,n-1\n    while l<r:\n        s=a[i]+a[l]+a[r]\n        if abs(s-t)<abs(best-t):best=s\n        if s<t:l+=1\n        elif s>t:r-=1\n        else:print(s);sys.exit(0)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt();Arrays.sort(a);int best=a[0]+a[1]+a[2];for(int i=0;i<n-2;i++){int l=i+1,r=n-1;while(l<r){int s=a[i]+a[l]+a[r];if(Math.abs(s-t)<Math.abs(best-t))best=s;if(s<t)l++;else if(s>t)r--;else{System.out.println(s);return;}}}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t;cin>>t;sort(a.begin(),a.end());int best=a[0]+a[1]+a[2];for(int i=0;i<n-2;i++){int l=i+1,r=n-1;while(l<r){int s=a[i]+a[l]+a[r];if(abs(s-t)<abs(best-t))best=s;if(s<t)l++;else if(s>t)r--;else{cout<<s<<"\\n";return 0;}}}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[505];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&t);qsort(a,n,sizeof(int),cmp);int best=a[0]+a[1]+a[2];for(int i=0;i<n-2;i++){int l=i+1,r=n-1;while(l<r){int s=a[i]+a[l]+a[r];if(abs(s-t)<abs(best-t))best=s;if(s<t)l++;else if(s>t)r--;else{printf("%d\\n",s);return 0;}}}printf("%d\\n",best);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: '3sum-closest', title: '3Sum Closest',
    description: 'Given an integer array nums and an integer target, find three integers in nums such that their sum is closest to target. Return that sum.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: target.', outputFormat: 'Single integer: closest sum.', constraints: '3 <= nums.length <= 500\n-1000 <= nums[i] <= 1000\n-10^4 <= target <= 10^4',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('l+=1', 'l+=2'),
      java: rs.java.replace('l++', 'l+=2'),
      cpp: rs.cpp.replace('l++', 'l+=2'),
      c: rs.c.replace('l++', 'l+=2'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['-1 + 2 + 1 = 2 is closest to 1.', '0 + 0 + 0 = 0 is the only sum.'],
  }));
}

// 3. 3sum-smaller
{
  const solve = (a, t) => {
    const s = [...a].sort((x, y) => x - y);
    let cnt = 0;
    for (let i = 0; i < s.length - 2; i++) {
      let l = i + 1, r = s.length - 1;
      while (l < r) {
        if (s[i] + s[l] + s[r] < t) { cnt += r - l; l++; }
        else r--;
      }
    }
    return String(cnt);
  };
  const cases = [[[-2, 0, 1, 3], 2], [[0], 0], [[3, 1, 0, -2], 4]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(12) }, () => rnd(31) - 15), rnd(31) - 15]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);t=d[1+n];c=0\nfor i in range(n-2):\n    l,r=i+1,n-1\n    while l<r:\n        if a[i]+a[l]+a[r]<t:c+=r-l;l+=1\n        else:r-=1\nprint(c)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt();Arrays.sort(a);int c=0;for(int i=0;i<n-2;i++){int l=i+1,r=n-1;while(l<r){if(a[i]+a[l]+a[r]<t){c+=r-l;l++;}else r--;}}System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t;cin>>t;sort(a.begin(),a.end());int c=0;for(int i=0;i<n-2;i++){int l=i+1,r=n-1;while(l<r){if(a[i]+a[l]+a[r]<t){c+=r-l;l++;}else r--;}}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[3505];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&t);qsort(a,n,sizeof(int),cmp);int c=0;for(int i=0;i<n-2;i++){int l=i+1,r=n-1;while(l<r){if(a[i]+a[l]+a[r]<t){c+=r-l;l++;}else r--;}}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: '3sum-smaller', title: '3Sum Smaller',
    description: 'Given an array of n integers nums and an integer target, find the number of index triplets (i, j, k) with 0 <= i < j < k < n that satisfy nums[i] + nums[j] + nums[k] < target.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: target.', outputFormat: 'Single integer: count of triplets.', constraints: '0 <= n <= 3500\n-100 <= nums[i], target <= 100',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<t:', '<=t:'),
      java: rs.java.replace('<t)', '<=t)'),
      cpp: rs.cpp.replace('<t)', '<=t)'),
      c: rs.c.replace('<t)', '<=t)'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['[-2,0,1] and [-2,0,3] sum to < 2.', 'Fewer than 3 elements -> 0.'],
  }));
}

// 4. 3sum-with-multiplicity
{
  const MOD = 1000000007n;
  const solve = (a, t) => {
    const cnt = Array(101).fill(0n);
    for (const x of a) cnt[x]++;
    let ans = 0n;
    for (let i = 0; i <= 100; i++) {
      for (let j = i; j <= 100; j++) {
        const k = t - i - j;
        if (k < j || k > 100) continue;
        if (i === j && j === k) ans += cnt[i] * (cnt[i] - 1n) * (cnt[i] - 2n) / 6n;
        else if (i === j) ans += cnt[i] * (cnt[i] - 1n) / 2n * cnt[k];
        else if (j === k) ans += cnt[i] * cnt[j] * (cnt[j] - 1n) / 2n;
        else ans += cnt[i] * cnt[j] * cnt[k];
      }
    }
    return String(ans % MOD);
  };
  const cases = [[[1, 1, 2, 2, 3, 3, 4, 4, 5, 5], 8], [[1, 1, 2, 2, 2, 2], 5], [[2, 2, 2, 2], 6], [[2, 1, 3], 6]];
  for (let i = 0; i < 16; i++) cases.push([Array.from({ length: 3 + rnd(15) }, () => rnd(20)), rnd(50)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];t=d[1+n];c=[0]*101;M=10**9+7\nfor x in a:c[x]+=1\nans=0\nfor i in range(101):\n    for j in range(i,101):\n        k=t-i-j\n        if k<j or k>100:continue\n        if i==j==k:ans+=c[i]*(c[i]-1)*(c[i]-2)//6\n        elif i==j:ans+=c[i]*(c[i]-1)//2*c[k]\n        elif j==k:ans+=c[i]*c[j]*(c[j]-1)//2\n        else:ans+=c[i]*c[j]*c[k]\nprint(ans%M)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]c=new long[101];for(int i=0;i<n;i++)c[sc.nextInt()]++;int t=sc.nextInt();long ans=0,M=1000000007L;for(int i=0;i<=100;i++)for(int j=i;j<=100;j++){int k=t-i-j;if(k<j||k>100)continue;if(i==j&&j==k)ans+=c[i]*(c[i]-1)*(c[i]-2)/6;else if(i==j)ans+=c[i]*(c[i]-1)/2*c[k];else if(j==k)ans+=c[i]*c[j]*(c[j]-1)/2;else ans+=c[i]*c[j]*c[k];}System.out.println(ans%M);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;long long c[101]={0};for(int i=0;i<n;i++){int x;cin>>x;c[x]++;}int t;cin>>t;long long ans=0;for(int i=0;i<=100;i++)for(int j=i;j<=100;j++){int k=t-i-j;if(k<j||k>100)continue;if(i==j&&j==k)ans+=c[i]*(c[i]-1)*(c[i]-2)/6;else if(i==j)ans+=c[i]*(c[i]-1)/2*c[k];else if(j==k)ans+=c[i]*c[j]*(c[j]-1)/2;else ans+=c[i]*c[j]*c[k];}cout<<ans%1000000007LL<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,t;if(scanf("%d",&n)!=1)return 0;long long c[101]={0};for(int i=0;i<n;i++){int x;scanf("%d",&x);c[x]++;}scanf("%d",&t);long long ans=0;for(int i=0;i<=100;i++)for(int j=i;j<=100;j++){int k=t-i-j;if(k<j||k>100)continue;if(i==j&&j==k)ans+=c[i]*(c[i]-1)*(c[i]-2)/6;else if(i==j)ans+=c[i]*(c[i]-1)/2*c[k];else if(j==k)ans+=c[i]*c[j]*(c[j]-1)/2;else ans+=c[i]*c[j]*c[k];}printf("%lld\\n",ans%1000000007LL);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: '3sum-with-multiplicity', title: '3Sum With Multiplicity',
    description: 'Given an integer array arr and an integer target, return the number of tuples (i, j, k) with i < j < k such that arr[i] + arr[j] + arr[k] == target, modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers (arr). Line 3: target.', outputFormat: 'Single integer: count modulo 10^9 + 7.', constraints: '3 <= arr.length <= 3000\n0 <= arr[i] <= 100\n0 <= target <= 300',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', patternIds: ['sorting-decisions'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('//6', '//2'),
      java: rs.java.replace('/6', '/2'),
      cpp: rs.cpp.replace('/6', '/2'),
      c: rs.c.replace('/6', '/2'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['20 valid tuples sum to 8.', '12 valid tuples sum to 5.'],
  }));
}

// 5. 4sum-ii
{
  const solve = (a, b, c, d) => {
    const mp = new Map();
    for (const x of a) for (const y of b) mp.set(x + y, (mp.get(x + y) || 0) + 1);
    let ans = 0;
    for (const x of c) for (const y of d) ans += mp.get(-(x + y)) || 0;
    return String(ans);
  };
  const cases = [
    [[1, 2], [-2, -1], [-1, 2], [0, 2]],
    [[0], [0], [0], [0]],
    [[1, -1], [1, -1], [1, -1], [1, -1]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(8);
    const mk = () => Array.from({ length: n }, () => rnd(21) - 10);
    cases.push([mk(), mk(), mk(), mk()]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];c=d[3+2*n:3+3*n];e=d[4+3*n:4+4*n]\nmp=Counter(x+y for x in a for y in b)\nprint(sum(mp[-(x+y)] for x in c for y in e))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n],c=new int[n],d=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)c[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)d[i]=sc.nextInt();HashMap<Integer,Integer>mp=new HashMap<>();for(int x:a)for(int y:b)mp.merge(x+y,1,Integer::sum);long ans=0;for(int x:c)for(int y:d)ans+=mp.getOrDefault(-(x+y),0);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<int>a(n),b(n),c(n),d(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;for(int i=0;i<n;i++)cin>>b[i];cin>>m;for(int i=0;i<n;i++)cin>>c[i];cin>>m;for(int i=0;i<n;i++)cin>>d[i];unordered_map<int,int>mp;for(int x:a)for(int y:b)mp[x+y]++;long long ans=0;for(int x:c)for(int y:d)auto it=mp.find(-(x+y)),void();for(int x:c)for(int y:d){auto it=mp.find(-(x+y));if(it!=mp.end())ans+=it->second;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[205],b[205],c[205],d[205],s[40005];\nint cmp(const void*x,const void*y){int u=*(int*)x,v=*(int*)y;return u<v?-1:u>v?1:0;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",b+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",c+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",d+i);int k=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)s[k++]=a[i]+b[j];qsort(s,k,sizeof(int),cmp);long long ans=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int t=-(c[i]+d[j]),l=0,r=k-1,lo=k,hi=-1;while(l<=r){int mid=(l+r)/2;if(s[mid]>=t){lo=mid;r=mid-1;}else l=mid+1;}l=0;r=k-1;while(l<=r){int mid=(l+r)/2;if(s[mid]<=t){hi=mid;l=mid+1;}else r=mid-1;}if(lo<=hi)ans+=hi-lo+1;}printf("%lld\\n",ans);return 0;}\n`,
  };
  rs.cpp = `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<int>a(n),b(n),c(n),d(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;for(int i=0;i<n;i++)cin>>b[i];cin>>m;for(int i=0;i<n;i++)cin>>c[i];cin>>m;for(int i=0;i<n;i++)cin>>d[i];unordered_map<int,int>mp;for(int x:a)for(int y:b)mp[x+y]++;long long ans=0;for(int x:c)for(int y:d){auto it=mp.find(-(x+y));if(it!=mp.end())ans+=it->second;}cout<<ans<<"\\n";return 0;}\n`;
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: '4sum-ii', title: '4Sum II',
    description: 'Given four integer arrays nums1, nums2, nums3, nums4 each of length n, return the number of tuples (i, j, k, l) such that nums1[i] + nums2[j] + nums3[k] + nums4[l] == 0.',
    inputFormat: 'Pairs of (n, n integers) for each of the 4 arrays.', outputFormat: 'Single integer: number of zero-sum tuples.', constraints: '1 <= n <= 200\n-2^28 <= nums[i] <= 2^28',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-(x+y)', 'x+y'),
      java: rs.java.replace('-(x+y)', 'x+y'),
      cpp: rs.cpp.replace('-(x+y)', 'x+y'),
      c: rs.c.replace('-(c[i]+d[j])', 'c[i]+d[j]'),
    },
    pairs: cases, makeCase: ([a, b, c, d]) => ({
      input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n${c.length}\n${c.join(' ')}\n${d.length}\n${d.join(' ')}\n`,
      output: solve(a, b, c, d),
    }),
    explanations: ['2 tuples sum to 0.', '1 tuple sums to 0.'],
  }));
}

// 6. a-number-after-a-double-reversal
{
  const solve = (n) => (n === 0 || n % 10 !== 0 ? 'true' : 'false');
  const cases = [526, 1800, 0, 10, 1, 99, 1000000];
  for (let i = 0; i < 13; i++) cases.push(rnd(1000) * (i % 3 === 0 ? 10 : 1) + (i % 3 ? 1 : 0));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nprint('true' if n==0 or n%10!=0 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();System.out.println((n==0||n%10!=0)?"true":"false");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;cout<<((n==0||n%10!=0)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;puts((n==0||n%10!=0)?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'a-number-after-a-double-reversal', title: 'A Number After a Double Reversal',
    description: 'Reversing an integer drops leading zeros. Return true if reversing num twice gives back num.',
    inputFormat: 'Single integer num.', outputFormat: 'true or false.', constraints: '0 <= num <= 10^6',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n==0 or ', ''),
      java: rs.java.replace('n==0||', ''),
      cpp: rs.cpp.replace('n==0||', ''),
      c: rs.c.replace('n==0||', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['526 -> 625 -> 526.', '1800 -> 81 -> 18 != 1800.'],
  }));
}

// 7. add-strings
{
  const solve = (a, b) => String(BigInt(a) + BigInt(b));
  const cases = [['11', '123'], ['456', '77'], ['0', '0'], ['999', '1']];
  for (let i = 0; i < 16; i++) {
    const mk = () => String(1 + rnd(1000000)) + String(rnd(1000000));
    cases.push([mk(), mk()]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\na=d[0].strip('"');b=d[1].strip('"')\ni,j,c=len(a)-1,len(b)-1,0;res=[]\nwhile i>=0 or j>=0 or c:\n    s=c+(ord(a[i])-48 if i>=0 else 0)+(ord(b[j])-48 if j>=0 else 0)\n    res.append(str(s%10));c=s//10;i-=1;j-=1\nprint(''.join(reversed(res)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next().replace("\\"",""),b=sc.next().replace("\\"","");StringBuilder sb=new StringBuilder();int i=a.length()-1,j=b.length()-1,c=0;while(i>=0||j>=0||c>0){int s=c+(i>=0?a.charAt(i--)-'0':0)+(j>=0?b.charAt(j--)-'0':0);sb.append(s%10);c=s/10;}System.out.println(sb.reverse());}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string a,b;if(!(cin>>a>>b))return 0;a=cl(a);b=cl(b);int i=a.size()-1,j=b.size()-1,c=0;string r;while(i>=0||j>=0||c){int s=c+(i>=0?a[i--]-'0':0)+(j>=0?b[j--]-'0':0);r+=char('0'+s%10);c=s/10;}reverse(r.begin(),r.end());cout<<r<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar a[10005],b[10005],r[10005];\nvoid cl(char*p){int j=0;for(int i=0;p[i];i++)if(p[i]!='"')p[j++]=p[i];p[j]=0;}\nint main(void){if(scanf("%10000s%10000s",a,b)!=2)return 0;cl(a);cl(b);int i=strlen(a)-1,j=strlen(b)-1,c=0,k=0;while(i>=0||j>=0||c){int s=c+(i>=0?a[i--]-'0':0)+(j>=0?b[j--]-'0':0);r[k++]='0'+s%10;c=s/10;}for(int l=0,h=k-1;l<h;l++,h--){char t=r[l];r[l]=r[h];r[h]=t;}r[k]=0;puts(r);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'add-strings', title: 'Add Strings',
    description: 'Given two non-negative integers num1 and num2 represented as strings, return their sum as a string without using built-in big-integer libraries.',
    inputFormat: 'Line 1: num1. Line 2: num2.', outputFormat: 'Sum as a string.', constraints: '1 <= num1.length, num2.length <= 10^4',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or c:', ':'),
      java: rs.java.replace('||c>0', ''),
      cpp: rs.cpp.replace('||c', ''),
      c: rs.c.replace('||c', ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['11 + 123 = 134.', '456 + 77 = 533.'],
  }));
}

// 8. add-to-array-form-of-integer
{
  const solve = (num, k) => {
    const res = [];
    let i = num.length - 1, c = k;
    while (i >= 0 || c > 0) {
      if (i >= 0) c += num[i--];
      res.push(c % 10);
      c = Math.floor(c / 10);
    }
    return res.reverse().join(' ');
  };
  const cases = [[[1, 2, 0, 0], 34], [[2, 7, 4], 181], [[9, 9, 9], 1]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(8);
    cases.push([Array.from({ length: n }, (_, j) => (j === 0 ? 1 + rnd(9) : rnd(10))), 1 + rnd(500)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];i=n-1;res=[]\nwhile i>=0 or k>0:\n    if i>=0:k+=a[i];i-=1\n    res.append(str(k%10));k//=10\nprint(' '.join(reversed(res)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();List<Integer>r=new ArrayList<>();for(int i=n-1;i>=0||k>0;i--){if(i>=0)k+=a[i];r.add(k%10);k/=10;}Collections.reverse(r);StringBuilder sb=new StringBuilder();for(int i=0;i<r.size();i++){if(i>0)sb.append(' ');sb.append(r.get(i));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),r;for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;for(int i=n-1;i>=0||k>0;i--){if(i>=0)k+=a[i];r.push_back(k%10);k/=10;}reverse(r.begin(),r.end());for(size_t i=0;i<r.size();i++){if(i)cout<<' ';cout<<r[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005],r[10015];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);int m=0;for(int i=n-1;i>=0||k>0;i--){if(i>=0)k+=a[i];r[m++]=k%10;k/=10;}for(int i=m-1;i>=0;i--){if(i<m-1)putchar(32);printf("%d",r[i]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'add-to-array-form-of-integer', title: 'Add to Array-Form of Integer',
    description: 'Given the array-form num of an integer and an integer k, return the array-form of num + k.',
    inputFormat: 'Line 1: n. Line 2: n digits (num). Line 3: k.', outputFormat: 'Space-separated digits of num + k.', constraints: '1 <= num.length <= 10^4\n1 <= k <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or k>0', ''),
      java: rs.java.replace('||k>0', ''),
      cpp: rs.cpp.replace('||k>0', ''),
      c: rs.c.replace('||k>0', ''),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['1200 + 34 = 1234.', '274 + 181 = 455.'],
  }));
}

// 9. add-two-integers
{
  const cases = [[12, 5], [-10, 4], [0, 0], [-100, -100], [100, -50]];
  for (let i = 0; i < 15; i++) cases.push([rnd(201) - 100, rnd(201) - 100]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[0]+d[1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(sc.nextInt()+sc.nextInt());}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int a,b;if(!(cin>>a>>b))return 0;cout<<a+b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a,b;if(scanf("%d%d",&a,&b)!=2)return 0;printf("%d\\n",a+b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'add-two-integers', title: 'Add Two Integers',
    description: 'Given two integers num1 and num2, return the sum of the two integers.',
    inputFormat: 'Line 1: num1. Line 2: num2.', outputFormat: 'Single integer: num1 + num2.', constraints: '-100 <= num1, num2 <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('d[0]+d[1]', 'd[0]-d[1]'),
      java: rs.java.replace('sc.nextInt()+sc.nextInt()', 'sc.nextInt()-sc.nextInt()'),
      cpp: rs.cpp.replace('a+b', 'a-b'),
      c: rs.c.replace('a+b', 'a-b'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: String(a + b) }),
    explanations: ['12 + 5 = 17.', '-10 + 4 = -6.'],
  }));
}

// 10. adding-spaces-to-a-string
{
  const solve = (s, sp) => {
    let out = '', j = 0;
    for (let i = 0; i < s.length; i++) {
      if (j < sp.length && sp[j] === i) { out += ' '; j++; }
      out += s[i];
    }
    return out;
  };
  const cases = [
    ['LeetcodeHelpsMeLearn', [8, 13, 15]],
    ['icodeinpython', [1, 5, 7, 9]],
    ['spacing', [0, 1, 2, 3, 4, 5, 6]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(18);
    const s = Array.from({ length: n }, () => String.fromCharCode(97 + rnd(26))).join('');
    const sp = [];
    for (let j = 0; j < n; j++) if (rnd(3) === 0) sp.push(j);
    if (!sp.length) sp.push(1);
    cases.push([s, sp]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');sp=list(map(int,d[2:2+int(d[1])]))\nout=[];j=0\nfor i,c in enumerate(s):\n    if j<len(sp) and sp[j]==i:out.append(' ');j+=1\n    out.append(c)\nprint(''.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int m=sc.nextInt();int[]sp=new int[m];for(int i=0;i<m;i++)sp[i]=sc.nextInt();StringBuilder sb=new StringBuilder();int j=0;for(int i=0;i<s.length();i++){if(j<m&&sp[j]==i){sb.append(' ');j++;}sb.append(s.charAt(i));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){string raw,s;int m;if(!(cin>>raw>>m))return 0;for(char c:raw)if(c!='"')s+=c;vector<int>sp(m);for(int i=0;i<m;i++)cin>>sp[i];string out;int j=0;for(int i=0;i<(int)s.size();i++){if(j<m&&sp[j]==i){out+=' ';j++;}out+=s[i];}cout<<out<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[300005],s[300005],out[600005];int sp[300005];\nint main(void){int m;if(scanf("%300000s%d",raw,&m)!=2)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];for(int i=0;i<m;i++)scanf("%d",sp+i);int j=0,k=0;for(int i=0;i<n;i++){if(j<m&&sp[j]==i){out[k++]=' ';j++;}out[k++]=s[i];}out[k]=0;puts(out);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'adding-spaces-to-a-string', title: 'Adding Spaces to a String',
    description: 'Given a 0-indexed string s and a strictly increasing array spaces, insert a single space before each index in spaces.',
    inputFormat: 'Line 1: s. Line 2: m. Line 3: m integers (spaces).', outputFormat: 'Modified string with spaces.', constraints: '1 <= s.length <= 3 * 10^5\n1 <= spaces.length <= 3 * 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sp[j]==i', 'sp[j]==i+1'),
      java: rs.java.replace('sp[j]==i', 'sp[j]==i+1'),
      cpp: rs.cpp.replace('sp[j]==i', 'sp[j]==i+1'),
      c: rs.c.replace('sp[j]==i', 'sp[j]==i+1'),
    },
    pairs: cases, makeCase: ([s, sp]) => ({ input: `${s}\n${sp.length}\n${sp.join(' ')}\n`, output: solve(s, sp) }),
    explanations: ['Spaces inserted before indices 8, 13, 15.', 'Spaces inserted before indices 1, 5, 7, 9.'],
  }));
}

// 11. adding-two-negabinary-numbers
{
  const solve = (a, b) => {
    let i = a.length - 1, j = b.length - 1, c = 0;
    const res = [];
    while (i >= 0 || j >= 0 || c !== 0) {
      if (i >= 0) c += a[i--];
      if (j >= 0) c += b[j--];
      res.push(c & 1);
      c = -(c >> 1);
    }
    while (res.length > 1 && res[res.length - 1] === 0) res.pop();
    return res.reverse().join(' ');
  };
  const cases = [[[1, 1, 1, 1, 1], [1, 0, 1]], [[0], [0]], [[0], [1]], [[1], [1]]];
  for (let i = 0; i < 16; i++) {
    const mk = () => { const n = 1 + rnd(8); const r = Array.from({ length: n }, () => rnd(2)); r[0] = 1; return r; };
    cases.push([mk(), mk()]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];b=d[2+n:2+n+m]\ni,j,c=n-1,m-1,0;r=[]\nwhile i>=0 or j>=0 or c:\n    if i>=0:c+=a[i];i-=1\n    if j>=0:c+=b[j];j-=1\n    r.append(c&1);c=-(c>>1)\nwhile len(r)>1 and r[-1]==0:r.pop()\nprint(' '.join(map(str,reversed(r))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int m=sc.nextInt();int[]b=new int[m];for(int i=0;i<m;i++)b[i]=sc.nextInt();List<Integer>r=new ArrayList<>();int i=n-1,j=m-1,c=0;while(i>=0||j>=0||c!=0){if(i>=0)c+=a[i--];if(j>=0)c+=b[j--];r.add(c&1);c=-(c>>1);}while(r.size()>1&&r.get(r.size()-1)==0)r.remove(r.size()-1);Collections.reverse(r);StringBuilder sb=new StringBuilder();for(int k=0;k<r.size();k++){if(k>0)sb.append(' ');sb.append(r.get(k));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<int>b(m),r;for(int i=0;i<m;i++)cin>>b[i];int i=n-1,j=m-1,c=0;while(i>=0||j>=0||c!=0){if(i>=0)c+=a[i--];if(j>=0)c+=b[j--];r.push_back(c&1);c=-(c>>1);}while(r.size()>1&&r.back()==0)r.pop_back();reverse(r.begin(),r.end());for(size_t k=0;k<r.size();k++){if(k)cout<<' ';cout<<r[k];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],b[1005],r[1010];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",b+i);int i=n-1,j=m-1,c=0,k=0;while(i>=0||j>=0||c!=0){if(i>=0)c+=a[i--];if(j>=0)c+=b[j--];r[k++]=c&1;c=-(c>>1);}while(k>1&&r[k-1]==0)k--;for(int t=k-1;t>=0;t--){if(t<k-1)putchar(32);printf("%d",r[t]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'adding-two-negabinary-numbers', title: 'Adding Two Negabinary Numbers',
    description: 'Given two numbers arr1 and arr2 in base -2 (most significant bit first), return their sum in base -2 with no leading zeros.',
    inputFormat: 'Line 1: n. Line 2: arr1. Line 3: m. Line 4: arr2.', outputFormat: 'Space-separated base -2 digits.', constraints: '1 <= arr1.length, arr2.length <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-(c>>1)', 'c>>1'),
      java: rs.java.replace('-(c>>1)', 'c>>1'),
      cpp: rs.cpp.replace('-(c>>1)', 'c>>1'),
      c: rs.c.replace('-(c>>1)', 'c>>1'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['11 + 5 = 16 -> 10000 in base -2.', '0 + 0 = 0.'],
  }));
}

// 12. all-divisions-with-the-highest-score-of-a-binary-array
{
  const solve = (a) => {
    let ones = a.reduce((x, y) => x + y, 0), zeros = 0, best = ones, ans = [0];
    for (let i = 0; i < a.length; i++) {
      if (a[i] === 0) zeros++; else ones--;
      const sc = zeros + ones;
      if (sc > best) { best = sc; ans = [i + 1]; }
      else if (sc === best) ans.push(i + 1);
    }
    return ans.join(' ');
  };
  const cases = [[0, 0, 1, 0], [0, 0, 0], [1, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(18) }, () => rnd(2)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];o=sum(a);z=0;b=o;ans=[0]\nfor i,x in enumerate(a):\n    if x==0:z+=1\n    else:o-=1\n    if z+o>b:b=z+o;ans=[i+1]\n    elif z+o==b:ans.append(i+1)\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),o=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();o+=a[i];}int ze=0,b=o;List<Integer>ans=new ArrayList<>();ans.add(0);for(int i=0;i<n;i++){if(a[i]==0)ze++;else o--;if(ze+o>b){b=ze+o;ans.clear();ans.add(i+1);}else if(ze+o==b)ans.add(i+1);}StringBuilder sb=new StringBuilder();for(int i=0;i<ans.size();i++){if(i>0)sb.append(' ');sb.append(ans.get(i));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,o=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];o+=a[i];}int z=0,b=o;vector<int>ans{0};for(int i=0;i<n;i++){if(!a[i])z++;else o--;if(z+o>b){b=z+o;ans={i+1};}else if(z+o==b)ans.push_back(i+1);}for(size_t i=0;i<ans.size();i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],ans[100005];\nint main(void){int n,o=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);o+=a[i];}int z=0,b=o,k=1;ans[0]=0;for(int i=0;i<n;i++){if(!a[i])z++;else o--;if(z+o>b){b=z+o;k=0;ans[k++]=i+1;}else if(z+o==b)ans[k++]=i+1;}for(int i=0;i<k;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'all-divisions-with-the-highest-score-of-a-binary-array', title: 'All Divisions With the Highest Score of a Binary Array',
    description: 'Split binary array nums at index i (0..n) into left and right. Score is (0s in left) + (1s in right). Return all indices with the highest score in ascending order.',
    inputFormat: 'Line 1: n. Line 2: n bits (nums).', outputFormat: 'Space-separated indices in ascending order.', constraints: '1 <= n <= 10^5\nnums[i] is 0 or 1.',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('elif z+o==b:ans.append(i+1)', ''),
      java: rs.java.replace('else if(ze+o==b)ans.add(i+1);', ''),
      cpp: rs.cpp.replace('else if(z+o==b)ans.push_back(i+1);', ''),
      c: rs.c.replace('else if(z+o==b)ans[k++]=i+1;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Indices 2 and 4 both achieve score 3.', 'Index 3 achieves score 3.'],
  }));
}

// 13. alternating-digit-sum
{
  const solve = (n) => {
    const s = String(n);
    let ans = 0;
    for (let i = 0; i < s.length; i++) ans += (i % 2 === 0 ? 1 : -1) * Number(s[i]);
    return String(ans);
  };
  const cases = [521, 111, 886996, 9, 10];
  for (let i = 0; i < 15; i++) cases.push(1 + rnd(100000000));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\nprint(sum((1 if i%2==0 else -1)*int(c) for i,c in enumerate(s)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int a=0;for(int i=0;i<s.length();i++)a+=(i%2==0?1:-1)*(s.charAt(i)-'0');System.out.println(a);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int a=0;for(size_t i=0;i<s.size();i++)a+=(i%2==0?1:-1)*(s[i]-'0');cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[32];\nint main(void){if(scanf("%30s",s)!=1)return 0;int a=0;for(int i=0;s[i];i++)a+=(i%2==0?1:-1)*(s[i]-'0');printf("%d\\n",a);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'alternating-digit-sum', title: 'Alternating Digit Sum',
    description: 'Given a positive integer n, the most significant digit has sign +1 and each subsequent digit has the opposite sign. Return the sum of all digits with their signs.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: alternating digit sum.', constraints: '1 <= n <= 10^9',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1 if i%2==0 else -1', '-1 if i%2==0 else 1'),
      java: rs.java.replace('i%2==0?1:-1', 'i%2==0?-1:1'),
      cpp: rs.cpp.replace('i%2==0?1:-1', 'i%2==0?-1:1'),
      c: rs.c.replace('i%2==0?1:-1', 'i%2==0?-1:1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['(+5) + (-2) + (+1) = 4.', '(+1) + (-1) + (+1) = 1.'],
  }));
}

// 14. angle-between-hands-of-a-clock
{
  const solve = (h, m) => {
    const a = Math.abs((h % 12) * 30 + m * 0.5 - m * 6);
    const ans = Math.min(a, 360 - a);
    return ans.toFixed(5);
  };
  const cases = [[12, 30], [3, 30], [3, 15], [12, 0]];
  for (let i = 0; i < 16; i++) cases.push([1 + rnd(12), rnd(60)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nh,m=d[0],d[1]\na=abs((h%12)*30+m*0.5-m*6)\nprint(f"{min(a,360-a):.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int h=sc.nextInt(),m=sc.nextInt();double a=Math.abs((h%12)*30.0+m*0.5-m*6.0);System.out.printf("%.5f%n",Math.min(a,360.0-a));}}\n`,
    cpp: `#include <iostream>\n#include <cmath>\n#include <iomanip>\n#include <algorithm>\nusing namespace std;\nint main(){int h,m;if(!(cin>>h>>m))return 0;double a=abs((h%12)*30.0+m*0.5-m*6.0);cout<<fixed<<setprecision(5)<<min(a,360.0-a)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <math.h>\nint main(void){int h,m;if(scanf("%d%d",&h,&m)!=2)return 0;double a=fabs((h%12)*30.0+m*0.5-m*6.0);if(360.0-a<a)a=360.0-a;printf("%.5f\\n",a);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'angle-between-hands-of-a-clock', title: 'Angle Between Hands of a Clock',
    description: 'Given hour (1..12) and minutes (0..59), return the smaller angle in degrees between the hour and minute hands, formatted to 5 decimal places.',
    inputFormat: 'Line 1: hour. Line 2: minutes.', outputFormat: 'Angle in degrees formatted to 5 decimal places.', constraints: '1 <= hour <= 12\n0 <= minutes <= 59',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('m*0.5', '0'),
      java: rs.java.replace('m*0.5', '0'),
      cpp: rs.cpp.replace('m*0.5', '0'),
      c: rs.c.replace('m*0.5', '0'),
    },
    pairs: cases, makeCase: ([h, m]) => ({ input: `${h}\n${m}\n`, output: solve(h, m) }),
    explanations: ['At 12:30, angle is 165.00000 degrees.', 'At 3:30, angle is 75.00000 degrees.'],
  }));
}

// 15. apply-operations-to-make-string-empty
{
  const solve = (s) => {
    const cnt = Array(26).fill(0), last = Array(26).fill(-1);
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i) - 97;
      cnt[c]++; last[c] = i;
    }
    const mx = Math.max(...cnt);
    const keep = [];
    for (let c = 0; c < 26; c++) if (cnt[c] === mx) keep.push([last[c], String.fromCharCode(97 + c)]);
    keep.sort((a, b) => a[0] - b[0]);
    return keep.map(x => x[1]).join('');
  };
  const cases = ['aabcbbca', 'abcd', 'zzaa'];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(20);
    cases.push(Array.from({ length: n }, () => String.fromCharCode(97 + rnd(6))).join(''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\ncnt=[0]*26;last=[-1]*26\nfor i,ch in enumerate(s):c=ord(ch)-97;cnt[c]+=1;last[c]=i\nmx=max(cnt)\nprint(''.join(ch for _,ch in sorted((last[c],chr(97+c)) for c in range(26) if cnt[c]==mx)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int[]cnt=new int[26],last=new int[26];int mx=0;for(int i=0;i<s.length();i++){int c=s.charAt(i)-'a';cnt[c]++;last[c]=i;mx=Math.max(mx,cnt[c]);}StringBuilder sb=new StringBuilder();for(int i=0;i<s.length();i++){int c=s.charAt(i)-'a';if(cnt[c]==mx&&last[c]==i)sb.append(s.charAt(i));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;int cnt[26]={0},last[26]={0},mx=0;for(int i=0;i<(int)s.size();i++){int c=s[i]-'a';cnt[c]++;last[c]=i;mx=max(mx,cnt[c]);}string out;for(int i=0;i<(int)s.size();i++){int c=s[i]-'a';if(cnt[c]==mx&&last[c]==i)out+=s[i];}cout<<out<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[500005],s[500005];\nint main(void){if(scanf("%500000s",raw)!=1)return 0;int n=0,cnt[26]={0},last[26]={0},mx=0;for(int i=0;raw[i];i++)if(raw[i]!='"'){int c=raw[i]-'a';cnt[c]++;last[c]=n;if(cnt[c]>mx)mx=cnt[c];s[n++]=raw[i];}for(int i=0;i<n;i++){int c=s[i]-'a';if(cnt[c]==mx&&last[c]==i)putchar(s[i]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'apply-operations-to-make-string-empty', title: 'Apply Operations to Make String Empty',
    description: 'Repeatedly remove the first occurrence of every letter \'a\'..\'z\' currently in s until s becomes empty. Return the value of s right before the last operation.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'String before the last operation.', constraints: '1 <= s.length <= 5 * 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('last[c]=i', 'last[c]=c'),
      java: rs.java.replace('&&last[c]==i', '&&false'),
      cpp: rs.cpp.replace('&&last[c]==i', '&&false'),
      c: rs.c.replace('&&last[c]==i', '&&0'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"ba" remains before the 3rd operation.', 'All 4 letters appear once, so "abcd" remains.'],
  }));
}

// 16. arithmetic-subarrays
{
  const solve = (a, ls, rs) => ls.map((l, i) => {
    const sub = a.slice(l, rs[i] + 1).sort((x, y) => x - y);
    const d = sub[1] - sub[0];
    for (let k = 2; k < sub.length; k++) if (sub[k] - sub[k - 1] !== d) return 'false';
    return 'true';
  }).join(' ');
  const cases = [
    [[4, 6, 5, 9, 3, 7], [0, 0, 2], [2, 3, 5]],
    [[-12, -9, -3, -12, -6, 15, 20, -25, -20, -15, -10], [0, 1, 6, 4, 8, 7], [4, 4, 9, 7, 9, 10]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(15), m = 2 + rnd(6);
    const a = Array.from({ length: n }, () => rnd(31) - 10);
    const ls = [], rs2 = [];
    for (let j = 0; j < m; j++) { const l = rnd(n - 1), r = l + 1 + rnd(n - 1 - l); ls.push(l); rs2.push(r); }
    cases.push([a, ls, rs2]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];ls=d[2+n:2+n+m];rs=d[3+n+m:3+n+2*m]\nout=[]\nfor l,r in zip(ls,rs):\n    s=sorted(a[l:r+1]);diff=s[1]-s[0]\n    out.append('true' if all(s[k]-s[k-1]==diff for k in range(2,len(s))) else 'false')\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int m=sc.nextInt();int[]ls=new int[m],rs=new int[m];for(int i=0;i<m;i++)ls[i]=sc.nextInt();sc.nextInt();for(int i=0;i<m;i++)rs[i]=sc.nextInt();StringBuilder sb=new StringBuilder();for(int q=0;q<m;q++){int[]s=Arrays.copyOfRange(a,ls[q],rs[q]+1);Arrays.sort(s);int d=s[1]-s[0];boolean ok=true;for(int k=2;k<s.length;k++)if(s[k]-s[k-1]!=d){ok=false;break;}if(q>0)sb.append(' ');sb.append(ok?"true":"false");}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<int>ls(m),rs(m);for(int i=0;i<m;i++)cin>>ls[i];cin>>m;for(int i=0;i<m;i++)cin>>rs[i];for(int q=0;q<m;q++){vector<int>s(a.begin()+ls[q],a.begin()+rs[q]+1);sort(s.begin(),s.end());int d=s[1]-s[0];bool ok=1;for(size_t k=2;k<s.size();k++)if(s[k]-s[k-1]!=d){ok=0;break;}if(q)cout<<' ';cout<<(ok?"true":"false");}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[505],ls[505],rs[505],s[505];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",ls+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",rs+i);for(int q=0;q<m;q++){int len=rs[q]-ls[q]+1;for(int k=0;k<len;k++)s[k]=a[ls[q]+k];qsort(s,len,sizeof(int),cmp);int d=s[1]-s[0],ok=1;for(int k=2;k<len;k++)if(s[k]-s[k-1]!=d){ok=0;break;}if(q)putchar(32);printf("%s",ok?"true":"false");}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'arithmetic-subarrays', title: 'Arithmetic Subarrays',
    description: 'Given array nums and query ranges [l[i], r[i]], determine for each query whether the subarray nums[l[i]..r[i]] can be rearranged to form an arithmetic sequence.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: m. Line 4: l. Line 5: m. Line 6: r.', outputFormat: 'm space-separated true/false strings.', constraints: '2 <= n <= 500\n1 <= m <= 500',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(a[l:r+1])', 'a[l:r+1]'),
      java: rs.java.replace('Arrays.sort(s);', ''),
      cpp: rs.cpp.replace('sort(s.begin(),s.end());', ''),
      c: rs.c.replace('qsort(s,len,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: ([a, l, r]) => ({ input: `${a.length}\n${a.join(' ')}\n${l.length}\n${l.join(' ')}\n${r.length}\n${r.join(' ')}\n`, output: solve(a, l, r) }),
    explanations: ['[4,6,5] -> [4,5,6] (true), [4,6,5,9] (false), [5,9,3,7] -> [3,5,7,9] (true).', 'Checked all 6 ranges after sorting.'],
  }));
}

// 17. arranging-coins
{
  const solve = (n) => String(Math.floor((Math.sqrt(1 + 8 * n) - 1) / 2));
  const cases = [5, 8, 1, 3, 6, 10, 2147483647];
  for (let i = 0; i < 13; i++) cases.push(1 + rnd(1000000));
  const rs = {
    python: `import sys,math\nn=int(sys.stdin.read().strip())\nprint(int((math.isqrt(1+8*n)-1)//2))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong(),l=0,r=n,ans=0;while(l<=r){long m=l+(r-l)/2;if(m*(m+1)/2<=n){ans=m;l=m+1;}else r=m-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){long long n;if(!(cin>>n))return 0;long long l=0,r=n,ans=0;while(l<=r){long long m=l+(r-l)/2;if(m<=2*n/(m+1)&&m*(m+1)/2<=n){ans=m;l=m+1;}else r=m-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;long long l=0,r=n,ans=0;while(l<=r){long long m=l+(r-l)/2;if(m*(m+1)/2<=n){ans=m;l=m+1;}else r=m-1;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'arranging-coins', title: 'Arranging Coins',
    description: 'You have n coins to build a staircase where the kth row has k coins. Return the total number of complete rows you can build.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: number of complete rows.', constraints: '1 <= n <= 2^31 - 1',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'],
    referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-1)//2', '+1)//2'),
      java: rs.java.replace('m*(m+1)/2<=n', 'm*(m-1)/2<=n'),
      cpp: rs.cpp.replace('2*n/(m+1)', '2*n/m'),
      c: rs.c.replace('m*(m+1)/2<=n', 'm*(m-1)/2<=n'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['5 coins fill rows 1 and 2 (3 coins), leaving 2 coins in row 3.', '8 coins fill rows 1, 2, 3 (6 coins).'],
  }));
}

// 18. array-transformation
{
  const solve = (arr) => {
    let a = [...arr], changed = true;
    while (changed) {
      changed = false;
      const b = [...a];
      for (let i = 1; i < a.length - 1; i++) {
        if (a[i] < a[i - 1] && a[i] < a[i + 1]) { b[i]++; changed = true; }
        else if (a[i] > a[i - 1] && a[i] > a[i + 1]) { b[i]--; changed = true; }
      }
      a = b;
    }
    return a.join(' ');
  };
  const cases = [[6, 2, 3, 4], [1, 6, 3, 4, 3, 5], [10, 5, 10]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(12) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];ch=True\nwhile ch:\n    ch=False;b=list(a)\n    for i in range(1,len(a)-1):\n        if a[i]<a[i-1] and a[i]<a[i+1]:b[i]+=1;ch=True\n        elif a[i]>a[i-1] and a[i]>a[i+1]:b[i]-=1;ch=True\n    a=b\nprint(' '.join(map(str,a)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();boolean ch=true;while(ch){ch=false;int[]b=a.clone();for(int i=1;i<n-1;i++){if(a[i]<a[i-1]&&a[i]<a[i+1]){b[i]++;ch=true;}else if(a[i]>a[i-1]&&a[i]>a[i+1]){b[i]--;ch=true;}}a=b;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(a[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];bool ch=1;while(ch){ch=0;vector<int>b=a;for(int i=1;i<n-1;i++){if(a[i]<a[i-1]&&a[i]<a[i+1]){b[i]++;ch=1;}else if(a[i]>a[i-1]&&a[i]>a[i+1]){b[i]--;ch=1;}}a.swap(b);}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<a[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105],b[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int ch=1;while(ch){ch=0;for(int i=0;i<n;i++)b[i]=a[i];for(int i=1;i<n-1;i++){if(a[i]<a[i-1]&&a[i]<a[i+1]){b[i]++;ch=1;}else if(a[i]>a[i-1]&&a[i]>a[i+1]){b[i]--;ch=1;}}for(int i=0;i<n;i++)a[i]=b[i];}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",a[i]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'array-transformation', title: 'Array Transformation',
    description: 'Simultaneously increment elements strictly smaller than both neighbors and decrement elements strictly larger than both neighbors until no element changes.',
    inputFormat: 'Line 1: n. Line 2: n integers (arr).', outputFormat: 'Final array as space-separated integers.', constraints: '3 <= arr.length <= 100\n1 <= arr[i] <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('b=list(a)', 'b=a'),
      java: rs.java.replace('a.clone()', 'a'),
      cpp: rs.cpp.replace('a[i]>a[i-1]&&a[i]>a[i+1]', 'false'),
      c: rs.c.replace('a[i]>a[i-1]&&a[i]>a[i+1]', '0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[6,2,3,4] stabilizes at [6,3,3,4].', 'Stabilizes at [1,4,4,4,4,5].'],
  }));
}

// 19. average-salary-excluding-the-minimum-and-maximum-salary
{
  const solve = (a) => {
    const mn = Math.min(...a), mx = Math.max(...a);
    const sum = a.reduce((x, y) => x + y, 0) - mn - mx;
    return (sum / (a.length - 2)).toFixed(5);
  };
  const cases = [[4000, 3000, 1000, 2000], [1000, 2000, 3000], [6000, 5000, 4000, 3000, 2000, 1000]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(10) }, (_, j) => 1000 + j * 137 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(f"{(sum(a)-min(a)-max(a))/(len(a)-2):.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();double s=0,mn=1e9,mx=0;for(int i=0;i<n;i++){double x=sc.nextDouble();s+=x;mn=Math.min(mn,x);mx=Math.max(mx,x);}System.out.printf("%.5f%n",(s-mn-mx)/(n-2));}}\n`,
    cpp: `#include <iostream>\n#include <iomanip>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;double s=0,mn=1e9,mx=0;for(int i=0;i<n;i++){double x;cin>>x;s+=x;mn=min(mn,x);mx=max(mx,x);}cout<<fixed<<setprecision(5)<<(s-mn-mx)/(n-2)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;double s=0,mn=1e9,mx=0;for(int i=0;i<n;i++){double x;scanf("%lf",&x);s+=x;if(x<mn)mn=x;if(x>mx)mx=x;}printf("%.5f\\n",(s-mn-mx)/(n-2));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'average-salary-excluding-the-minimum-and-maximum-salary', title: 'Average Salary Excluding the Minimum and Maximum Salary',
    description: 'Given an array of unique integers salary, return the average salary excluding the minimum and maximum salary, formatted to 5 decimal places.',
    inputFormat: 'Line 1: n. Line 2: n integers (salary).', outputFormat: 'Average formatted to 5 decimal places.', constraints: '3 <= salary.length <= 100\n1000 <= salary[i] <= 10^6',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(a)-2', 'len(a)'),
      java: rs.java.replace('n-2', 'n'),
      cpp: rs.cpp.replace('n-2', 'n'),
      c: rs.c.replace('n-2', 'n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['(2000 + 3000) / 2 = 2500.00000.', '2000 / 1 = 2000.00000.'],
  }));
}

// 20. average-value-of-even-numbers-that-are-divisible-by-three
{
  const solve = (a) => {
    const f = a.filter(x => x % 6 === 0);
    return f.length ? String(Math.floor(f.reduce((x, y) => x + y, 0) / f.length)) : '0';
  };
  const cases = [[1, 3, 6, 10, 12, 15], [1, 2, 4, 7, 10], [6, 12, 18]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nf=[x for x in d[1:1+d[0]] if x%6==0]\nprint(sum(f)//len(f) if f else 0)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),s=0,c=0;for(int i=0;i<n;i++){int x=sc.nextInt();if(x%6==0){s+=x;c++;}}System.out.println(c>0?s/c:0);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,s=0,c=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(x%6==0){s+=x;c++;}}cout<<(c?s/c:0)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,s=0,c=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x%6==0){s+=x;c++;}}printf("%d\\n",c?s/c:0);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'average-value-of-even-numbers-that-are-divisible-by-three', title: 'Average Value of Even Numbers That Are Divisible by Three',
    description: 'Given an integer array nums, return the integer floor average of all even integers divisible by 3, or 0 if none exist.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: floor average, or 0.', constraints: '1 <= nums.length <= 1000\n1 <= nums[i] <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x%6==0', 'x%2==0'),
      java: rs.java.replace('x%6==0', 'x%2==0'),
      cpp: rs.cpp.replace('x%6==0', 'x%2==0'),
      c: rs.c.replace('x%6==0', 'x%2==0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['(6 + 12) / 2 = 9.', 'No even multiple of 3 exists, so 0.'],
  }));
}

// 21. average-waiting-time
{
  const solve = (cs) => {
    let cur = 0, wait = 0;
    for (const [a, t] of cs) {
      cur = Math.max(cur, a) + t;
      wait += cur - a;
    }
    return (wait / cs.length).toFixed(5);
  };
  const cases = [[[1, 2], [2, 5], [4, 3]], [[5, 2], [5, 4], [10, 3], [20, 1]], [[1, 5]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(12), arr = [];
    let t = 1 + rnd(5);
    for (let j = 0; j < n; j++) { arr.push([t, 1 + rnd(10)]); t += rnd(6); }
    cases.push(arr);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];cur=w=0\nfor i in range(n):a,t=d[2+2*i],d[3+2*i];cur=max(cur,a)+t;w+=cur-a\nprint(f"{w/n:.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();long cur=0,w=0;for(int i=0;i<n;i++){long a=sc.nextLong(),t=sc.nextLong();cur=Math.max(cur,a)+t;w+=cur-a;}System.out.printf("%.5f%n",(double)w/n);}}\n`,
    cpp: `#include <iostream>\n#include <iomanip>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;long long cur=0,w=0;for(int i=0;i<n;i++){long long a,t;cin>>a>>t;cur=max(cur,a)+t;w+=cur-a;}cout<<fixed<<setprecision(5)<<(double)w/n<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;long long cur=0,w=0;for(int i=0;i<n;i++){long long a,t;scanf("%lld%lld",&a,&t);if(a>cur)cur=a;cur+=t;w+=cur-a;}printf("%.5f\\n",(double)w/n);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'average-waiting-time', title: 'Average Waiting Time',
    description: 'Customers arrive at arrival_i and require time_i to prepare their order. A single chef serves them in order. Return the average waiting time formatted to 5 decimal places.',
    inputFormat: 'Line 1: n 2. Next n lines: arrival time.', outputFormat: 'Average waiting time to 5 decimal places.', constraints: '1 <= customers.length <= 10^5\n1 <= arrival_i, time_i <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur-a', 't'),
      java: rs.java.replace('cur-a', 't'),
      cpp: rs.cpp.replace('cur-a', 't'),
      c: rs.c.replace('cur-a', 't'),
    },
    pairs: cases, makeCase: (cs) => ({ input: `${cs.length} 2\n${cs.map(x => x.join(' ')).join('\n')}\n`, output: solve(cs) }),
    explanations: ['Waiting times 2, 6, 7 average 5.00000.', 'Waiting times 2, 6, 4, 1 average 3.25000.'],
  }));
}

// 22. base-7
{
  const solve = (n) => n.toString(7);
  const cases = [100, -7, 0, 7, -10000000, 10000000];
  for (let i = 0; i < 14; i++) cases.push(rnd(2000001) - 1000000);
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nif n==0:print(0)\nelse:\n    neg=n<0;n=abs(n);r=[]\n    while n:r.append(str(n%7));n//=7\n    print(('-' if neg else '')+''.join(reversed(r)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(Integer.toString(sc.nextInt(),7));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;if(!n){cout<<0<<"\\n";return 0;}bool neg=n<0;long long x=neg?-(long long)n:n;string r;while(x){r+=char('0'+x%7);x/=7;}if(neg)r+='-';reverse(r.begin(),r.end());cout<<r<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;if(!n){puts("0");return 0;}int neg=n<0;long long x=neg?-(long long)n:n;char r[32];int k=0;while(x){r[k++]='0'+x%7;x/=7;}if(neg)putchar('-');while(k--)putchar(r[k]);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'base-7', title: 'Base 7',
    description: 'Given an integer num, return a string of its base 7 representation.',
    inputFormat: 'Single integer num.', outputFormat: 'Base 7 string.', constraints: '-10^7 <= num <= 10^7',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("'-' if neg else ''", "''"),
      java: rs.java.replace('Integer.toString(sc.nextInt(),7)', 'Integer.toString(Math.abs(sc.nextInt()),7)'),
      cpp: rs.cpp.replace("if(neg)r+='-';", ""),
      c: rs.c.replace("if(neg)putchar('-');", ""),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['100 = 2*49 + 0*7 + 2 = "202".', '-7 in base 7 is "-10".'],
  }));
}

// 23. beautiful-arrangement-ii
{
  const solve = (n, k) => {
    const res = [];
    for (let i = 1; i < n - k; i++) res.push(i);
    let l = n - k, r = n;
    for (let i = 0; i <= k; i++) res.push(i % 2 === 0 ? l++ : r--);
    return res.join(' ');
  };
  const cases = [[3, 1], [3, 2], [5, 3], [6, 5]];
  for (let i = 0; i < 16; i++) { const n = 2 + rnd(15); cases.push([n, 1 + rnd(n - 1)]); }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];r=list(range(1,n-k));l,hi=n-k,n\nfor i in range(k+1):\n    if i%2==0:r.append(l);l+=1\n    else:r.append(hi);hi-=1\nprint(' '.join(map(str,r)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt(),l=n-k,hi=n;StringBuilder sb=new StringBuilder();for(int i=1;i<n-k;i++){if(sb.length()>0)sb.append(' ');sb.append(i);}for(int i=0;i<=k;i++){if(sb.length()>0)sb.append(' ');sb.append(i%2==0?l++:hi--);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;int l=n-k,hi=n,f=0;for(int i=1;i<n-k;i++){if(f)cout<<' ';cout<<i;f=1;}for(int i=0;i<=k;i++){if(f)cout<<' ';cout<<(i%2==0?l++:hi--);f=1;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;int l=n-k,hi=n,f=0;for(int i=1;i<n-k;i++){if(f)putchar(32);printf("%d",i);f=1;}for(int i=0;i<=k;i++){if(f)putchar(32);printf("%d",i%2==0?l++:hi--);f=1;}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'beautiful-arrangement-ii', title: 'Beautiful Arrangement II',
    description: 'Construct a permutation of 1..n such that adjacent absolute differences have exactly k distinct values (1..n-k-1 ascending, followed by alternating endpoints).',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: 'n space-separated integers.', constraints: '1 <= k < n <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-k', 'n'),
      java: rs.java.replace('n-k', 'n'),
      cpp: rs.cpp.replace('n-k', 'n'),
      c: rs.c.replace('n-k', 'n'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['[1, 2, 3] has 1 distinct difference (1).', '[1, 3, 2] has 2 distinct differences (2 and 1).'],
  }));
}

// 24. best-meeting-point
{
  const solve = (g) => {
    const rows = [], cols = [];
    for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) if (g[r][c] === 1) rows.push(r);
    for (let c = 0; c < g[0].length; c++) for (let r = 0; r < g.length; r++) if (g[r][c] === 1) cols.push(c);
    const md = (arr) => { let l = 0, r = arr.length - 1, s = 0; while (l < r) s += arr[r--] - arr[l++]; return s; };
    return String(md(rows) + md(cols));
  };
  const cases = [
    [[1, 0, 0, 0, 1], [0, 0, 0, 0, 0], [0, 0, 1, 0, 0]],
    [[1, 1]],
    [[1, 0, 1], [0, 0, 0], [1, 0, 1]],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(6), n = 2 + rnd(6);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd(4) === 0 ? 1 : 0)));
    g[0][0] = 1; g[m - 1][n - 1] = 1;
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nrows=[r for r in range(m) for c in range(n) if g[r][c]]\ncols=[c for c in range(n) for r in range(m) if g[r][c]]\ndef md(a):return sum(a[len(a)-1-i]-a[i] for i in range(len(a)//2))\nprint(md(rows)+md(cols))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];List<Integer>rs=new ArrayList<>(),cs=new ArrayList<>();for(int r=0;r<m;r++)for(int c=0;c<n;c++){g[r][c]=sc.nextInt();if(g[r][c]==1)rs.add(r);}for(int c=0;c<n;c++)for(int r=0;r<m;r++)if(g[r][c]==1)cs.add(c);int s=0;for(int i=0;i<rs.size()/2;i++)s+=rs.get(rs.size()-1-i)-rs.get(i)+cs.get(cs.size()-1-i)-cs.get(i);System.out.println(s);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));vector<int>rs,cs;for(int r=0;r<m;r++)for(int c=0;c<n;c++){cin>>g[r][c];if(g[r][c])rs.push_back(r);}for(int c=0;c<n;c++)for(int r=0;r<m;r++)if(g[r][c])cs.push_back(c);int s=0;for(size_t i=0;i<rs.size()/2;i++)s+=rs[rs.size()-1-i]-rs[i]+cs[cs.size()-1-i]-cs[i];cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[205][205],rs[40005],cs[40005];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;int k=0;for(int r=0;r<m;r++)for(int c=0;c<n;c++){scanf("%d",&g[r][c]);if(g[r][c])rs[k++]=r;}int k2=0;for(int c=0;c<n;c++)for(int r=0;r<m;r++)if(g[r][c])cs[k2++]=c;int s=0;for(int i=0;i<k/2;i++)s+=rs[k-1-i]-rs[i]+cs[k-1-i]-cs[i];printf("%d\\n",s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'best-meeting-point', title: 'Best Meeting Point',
    description: 'Given an m x n binary grid where each 1 marks a friend\'s home, return the minimal total Manhattan distance to a meeting point.',
    inputFormat: 'Line 1: m n. Next m lines: n integers (0 or 1).', outputFormat: 'Single integer: minimum total Manhattan distance.', constraints: '1 <= m, n <= 200',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('md(rows)+md(cols)', 'md(rows)'),
      java: rs.java.replace('+cs.get(cs.size()-1-i)-cs.get(i)', ''),
      cpp: rs.cpp.replace('+cs[cs.size()-1-i]-cs[i]', ''),
      c: rs.c.replace('+cs[k-1-i]-cs[i]', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Meeting at (0, 2) gives total distance 2 + 2 + 2 = 6.', 'Meeting at either cell gives distance 1.'],
  }));
}

// 25. abbreviating-the-product-of-a-range
{
  const solve = (L, R) => {
    let prod = 1n;
    for (let i = L; i <= R; i++) prod *= BigInt(i);
    let s = prod.toString();
    let tz = 0;
    while (s.endsWith('0')) { tz++; s = s.slice(0, -1); }
    if (s.length <= 10) return `${s}e${tz}`;
    return `${s.slice(0, 5)}...${s.slice(-5)}e${tz}`;
  };
  const cases = [[1, 4], [2, 11], [371, 375], [1, 15], [10, 20]];
  for (let i = 0; i < 15; i++) { const l = 1 + rnd(100), r = l + rnd(20); cases.push([l, r]); }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nL,R=d[0],d[1]\nc2=c5=0\nfor x in range(L,R+1):\n    t=x\n    while t%2==0:c2+=1;t//=2\n    while t%5==0:c5+=1;t//=5\nz=min(c2,c5);d2=d5=z\nsuf=1;pref=1.0;big=False\nfor x in range(L,R+1):\n    t=x\n    while d2 and t%2==0:d2-=1;t//=2\n    while d5 and t%5==0:d5-=1;t//=5\n    pref*=t\n    while pref>=1e12:pref/=10\n    suf*=t\n    if suf>=10**10:big=True;suf%=10**10\nif not big:print(f"{suf}e{z}")\nelse:print(f"{str(int(pref))[:5]}...{suf%100000:05d}e{z}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int L=sc.nextInt(),R=sc.nextInt(),c2=0,c5=0;for(int x=L;x<=R;x++){int t=x;while(t%2==0){c2++;t/=2;}while(t%5==0){c5++;t/=5;}}int zr=Math.min(c2,c5),d2=zr,d5=zr;long suf=1;double pref=1.0;boolean big=false;for(int x=L;x<=R;x++){int t=x;while(d2>0&&t%2==0){d2--;t/=2;}while(d5>0&&t%5==0){d5--;t/=5;}pref*=t;while(pref>=1e12)pref/=10;suf*=t;if(suf>=10000000000L){big=true;suf%=10000000000L;}}if(!big)System.out.println(suf+"e"+zr);else System.out.printf("%s...%05de%d%n",String.valueOf((long)pref).substring(0,5),suf%100000,zr);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <cstdio>\n#include <algorithm>\nusing namespace std;\nint main(){int L,R;if(!(cin>>L>>R))return 0;int c2=0,c5=0;for(int x=L;x<=R;x++){int t=x;while(t%2==0){c2++;t/=2;}while(t%5==0){c5++;t/=5;}}int zr=min(c2,c5),d2=zr,d5=zr;unsigned long long suf=1;long double pref=1.0;bool big=0;for(int x=L;x<=R;x++){int t=x;while(d2>0&&t%2==0){d2--;t/=2;}while(d5>0&&t%5==0){d5--;t/=5;}pref*=t;while(pref>=1e12L)pref/=10.0L;suf*=t;if(suf>=10000000000ULL){big=1;suf%=10000000000ULL;}}if(!big)cout<<suf<<"e"<<zr<<"\\n";else{string p=to_string((unsigned long long)pref).substr(0,5);printf("%s...%05llue%d\\n",p.c_str(),suf%100000ULL,zr);}return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int L,R;if(scanf("%d%d",&L,&R)!=2)return 0;int c2=0,c5=0;for(int x=L;x<=R;x++){int t=x;while(t%2==0){c2++;t/=2;}while(t%5==0){c5++;t/=5;}}int zr=c2<c5?c2:c5,d2=zr,d5=zr;unsigned long long suf=1;long double pref=1.0;int big=0;for(int x=L;x<=R;x++){int t=x;while(d2>0&&t%2==0){d2--;t/=2;}while(d5>0&&t%5==0){d5--;t/=5;}pref*=t;while(pref>=1e12L)pref/=10.0L;suf*=t;if(suf>=10000000000ULL){big=1;suf%=10000000000ULL;}}if(!big)printf("%llue%d\\n",suf,zr);else{while(pref>=100000.0L)pref/=10.0L;printf("%05llu...%05llue%d\\n",(unsigned long long)pref,suf%100000ULL,zr);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13A.push(buildBegSpec({
    slug: 'abbreviating-the-product-of-a-range', title: 'Abbreviating the Product of a Range',
    description: 'Given left <= right, compute the product of all integers in [left, right], strip C trailing zeros, and if the remaining digits exceed 10, abbreviate to first 5 + "..." + last 5, followed by "eC".',
    inputFormat: 'Line 1: left. Line 2: right.', outputFormat: 'Abbreviated product string.', constraints: '1 <= left <= right <= 10^4',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('z=min(c2,c5)', 'z=max(c2,c5)'),
      java: rs.java.replace('Math.min(c2,c5)', 'Math.max(c2,c5)'),
      cpp: rs.cpp.replace('min(c2,c5)', 'max(c2,c5)'),
      c: rs.c.replace('c2<c5?c2:c5', 'c2>c5?c2:c5'),
    },
    pairs: cases, makeCase: ([l, r]) => ({ input: `${l}\n${r}\n`, output: solve(l, r) }),
    explanations: ['1*2*3*4 = 24 -> "24e0".', '2*...*11 = 39916800 -> "399168e2".'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13A };
