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
    originReference: `batches/beginnerLegacyRepairBatch13N.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13N.v1.js#${slug}`,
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

const beginnerLegacyRepairBatch13N = [];

// 1. minimum-number-of-operations-to-make-all-array-elements-equal-to-1
(() => {
  const rnd = makeRng(131401);
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (a) => {
    const n = a.length;
    const ones = a.filter((x) => x === 1).length;
    if (ones > 0) return String(n - ones);
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      let g = a[i];
      for (let j = i + 1; j < n; j++) {
        g = gcd(g, a[j]);
        if (g === 1) { best = Math.min(best, j - i); break; }
      }
    }
    return best === Infinity ? '-1' : String(best + n - 1);
  };
  const cases = [[2, 6, 3, 4], [2, 10, 6, 14], [1, 2, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);ones=a.count(1)\nif ones:print(n-ones)\nelse:\n    b=10**9\n    for i in range(n):\n        g=a[i]\n        for j in range(i+1,n):\n            g=math.gcd(g,a[j])\n            if g==1:b=min(b,j-i);break\n    print(-1 if b==10**9 else b+n-1)\n`,
    java: `import java.util.*;\npublic class Solution{static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),ones=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();if(a[i]==1)ones++;}if(ones>0){System.out.println(n-ones);return;}int b=1000000000;for(int i=0;i<n;i++){int g=a[i];for(int j=i+1;j<n;j++){g=gcd(g,a[j]);if(g==1){b=Math.min(b,j-i);break;}}}System.out.println(b==1000000000?-1:b+n-1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\n#include <algorithm>\nusing namespace std;\nint main(){int n,ones=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];if(a[i]==1)ones++;}if(ones){cout<<n-ones<<"\\n";return 0;}int b=1e9;for(int i=0;i<n;i++){int g=a[i];for(int j=i+1;j<n;j++){g=gcd(g,a[j]);if(g==1){b=min(b,j-i);break;}}}cout<<(b==1e9?-1:b+n-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[55];\nint gcd(int x,int y){return y==0?x:gcd(y,x%y);}\nint main(void){int n,ones=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]==1)ones++;}if(ones){printf("%d\\n",n-ones);return 0;}int b=1000000000;for(int i=0;i<n;i++){int g=a[i];for(int j=i+1;j<n;j++){g=gcd(g,a[j]);if(g==1){if(j-i<b)b=j-i;break;}}}printf("%d\\n",b==1000000000?-1:b+n-1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-number-of-operations-to-make-all-array-elements-equal-to-1', title: 'Minimum Number of Operations to Make All Array Elements Equal to 1',
    description: 'Replace an adjacent element with gcd(nums[i], nums[i+1]); return min operations to make all elements 1, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 50',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('b+n-1', 'b+n'),
      java: rs.java.replace('b+n-1', 'b+n'),
      cpp: rs.cpp.replace('b+n-1', 'b+n'),
      c: rs.c.replace('b+n-1', 'b+n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 2. minimum-number-of-steps-to-make-two-strings-anagram
(() => {
  const rnd = makeRng(131402);
  const solve = (s, t) => {
    const c = Array(26).fill(0);
    for (let i = 0; i < s.length; i++) { c[s.charCodeAt(i) - 97]++; c[t.charCodeAt(i) - 97]--; }
    let ans = 0;
    for (const v of c) if (v > 0) ans += v;
    return String(ans);
  };
  const cases = [['bab', 'aba'], ['leetcode', 'practice'], ['anagram', 'mangaar']];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15);
    let s = '', t = '';
    for (let j = 0; j < n; j++) { s += String.fromCharCode(97 + rnd(6)); t += String.fromCharCode(97 + rnd(6)); }
    cases.push([s, t]);
  }
  const rs = {
    python: `s=input().strip();t=input().strip()\nc=[0]*26\nfor a,b in zip(s,t):c[ord(a)-97]+=1;c[ord(b)-97]-=1\nprint(sum(x for x in c if x>0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),t=sc.next();int[]c=new int[26];for(int i=0;i<s.length();i++){c[s.charAt(i)-'a']++;c[t.charAt(i)-'a']--;}int ans=0;for(int v:c)if(v>0)ans+=v;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,t;if(!(cin>>s>>t))return 0;int c[26]={};for(int i=0;i<(int)s.size();i++){c[s[i]-'a']++;c[t[i]-'a']--;}int ans=0;for(int v:c)if(v>0)ans+=v;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[50005],t[50005];\nint main(void){if(scanf("%50004s%50004s",s,t)!=2)return 0;int c[26]={0};for(int i=0;s[i];i++){c[s[i]-'a']++;c[t[i]-'a']--;}int ans=0;for(int i=0;i<26;i++)if(c[i]>0)ans+=c[i];printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-number-of-steps-to-make-two-strings-anagram', title: 'Minimum Number of Steps to Make Two Strings Anagram',
    description: 'Return the minimum number of character replacements in t to make t an anagram of s.',
    inputFormat: 'Line 1: s. Line 2: t.', outputFormat: 'Single integer.', constraints: '1 <= s.length == t.length <= 5 * 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if x>0', ''),
      java: rs.java.replace('if(v>0)', ''),
      cpp: rs.cpp.replace('if(v>0)', ''),
      c: rs.c.replace('if(c[i]>0)', ''),
    },
    pairs: cases, makeCase: ([s, t]) => ({ input: `${s}\n${t}\n`, output: solve(s, t) }),
  }));
})();

// 3. minimum-number-of-steps-to-make-two-strings-anagram-ii
(() => {
  const rnd = makeRng(131403);
  const solve = (s, t) => {
    const c = Array(26).fill(0);
    for (const ch of s) c[ch.charCodeAt(0) - 97]++;
    for (const ch of t) c[ch.charCodeAt(0) - 97]--;
    let ans = 0;
    for (const v of c) ans += Math.abs(v);
    return String(ans);
  };
  const cases = [['leetcode', 'coats'], ['night', 'thing']];
  for (let i = 0; i < 18; i++) {
    const ls = 1 + rnd(15), lt = 1 + rnd(15);
    let s = '', t = '';
    for (let j = 0; j < ls; j++) s += String.fromCharCode(97 + rnd(6));
    for (let j = 0; j < lt; j++) t += String.fromCharCode(97 + rnd(6));
    cases.push([s, t]);
  }
  const rs = {
    python: `s=input().strip();t=input().strip()\nc=[0]*26\nfor ch in s:c[ord(ch)-97]+=1\nfor ch in t:c[ord(ch)-97]-=1\nprint(sum(abs(x) for x in c))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),t=sc.next();int[]c=new int[26];for(char ch:s.toCharArray())c[ch-'a']++;for(char ch:t.toCharArray())c[ch-'a']--;int ans=0;for(int v:c)ans+=Math.abs(v);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <cstdlib>\nusing namespace std;\nint main(){string s,t;if(!(cin>>s>>t))return 0;int c[26]={};for(char ch:s)c[ch-'a']++;for(char ch:t)c[ch-'a']--;int ans=0;for(int v:c)ans+=abs(v);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nchar s[200005],t[200005];\nint main(void){if(scanf("%200004s%200004s",s,t)!=2)return 0;int c[26]={0};for(int i=0;s[i];i++)c[s[i]-'a']++;for(int i=0;t[i];i++)c[t[i]-'a']--;int ans=0;for(int i=0;i<26;i++)ans+=abs(c[i]);printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-number-of-steps-to-make-two-strings-anagram-ii', title: 'Minimum Number of Steps to Make Two Strings Anagram II',
    description: 'Return the minimum number of character insertions to make s and t anagrams of each other.',
    inputFormat: 'Line 1: s. Line 2: t.', outputFormat: 'Single integer.', constraints: '1 <= s.length, t.length <= 2 * 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('abs(x)', 'max(0,x)'),
      java: rs.java.replace('Math.abs(v)', 'Math.max(0,v)'),
      cpp: rs.cpp.replace('abs(v)', 'max(0,v)'),
      c: rs.c.replace('abs(c[i])', 'c[i]>0?c[i]:0'),
    },
    pairs: cases, makeCase: ([s, t]) => ({ input: `${s}\n${t}\n`, output: solve(s, t) }),
  }));
})();

// 4. minimum-operations-to-collect-elements
(() => {
  const rnd = makeRng(131404);
  const solve = (a, k) => {
    const s = new Set();
    for (let i = a.length - 1, ops = 1; i >= 0; i--, ops++) {
      if (a[i] >= 1 && a[i] <= k) s.add(a[i]);
      if (s.size === k) return String(ops);
    }
    return String(a.length);
  };
  const cases = [[[3, 1, 5, 4, 2], 2], [[3, 1, 5, 4, 2], 5], [[3, 2, 5, 3, 1], 3]];
  for (let i = 0; i < 17; i++) {
    const k = 1 + rnd(6), n = k + rnd(10);
    const a = Array.from({ length: n }, () => 1 + rnd(k + 4));
    for (let v = 1; v <= k; v++) if (!a.includes(v)) a.unshift(v);
    cases.push([a, k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n];s=set()\nfor i in range(n-1,-1,-1):\n    if 1<=a[i]<=k:s.add(a[i])\n    if len(s)==k:print(n-i);break\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Set<Integer>s=new HashSet<>();for(int i=n-1;i>=0;i--){if(a[i]<=k)s.add(a[i]);if(s.size()==k){System.out.println(n-i);return;}}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];unordered_set<int>s;for(int i=n-1;i>=0;i--){if(a[i]<=k)s.insert(a[i]);if((int)s.size()==k){cout<<n-i<<"\\n";return 0;}}return 0;}\n`,
    c: `#include <stdio.h>\nint a[55],seen[55];\nint main(void){int n,k,cnt=0;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=n-1;i>=0;i--){if(a[i]<=k&&!seen[a[i]]){seen[a[i]]=1;cnt++;}if(cnt==k){printf("%d\\n",n-i);return 0;}}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-operations-to-collect-elements', title: 'Minimum Operations to Collect Elements',
    description: 'Return the minimum number of elements to remove from the end of nums to collect all integers 1..k.',
    inputFormat: 'Line 1: n k. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= k <= n <= 50',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-i', 'i+1'),
      java: rs.java.replace('n-i', 'i+1'),
      cpp: rs.cpp.replace('n-i', 'i+1'),
      c: rs.c.replace('n-i', 'i+1'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 5. minimum-operations-to-exceed-threshold-value-i
(() => {
  const rnd = makeRng(131405);
  const solve = (a, k) => String(a.filter((x) => x < k).length);
  const cases = [[[2, 11, 10, 1, 3], 10], [[1, 1, 2, 4, 9], 1], [[1, 1, 2, 4, 9], 9]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(30)), 1 + rnd(30)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];print(sum(x<k for x in d[2:2+n]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt(),c=0;for(int i=0;i<n;i++)if(sc.nextInt()<k)c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,k,c=0,x;if(!(cin>>n>>k))return 0;for(int i=0;i<n;i++){cin>>x;if(x<k)c++;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,k,c=0,x;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n;i++){scanf("%d",&x);if(x<k)c++;}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-operations-to-exceed-threshold-value-i', title: 'Minimum Operations to Exceed Threshold Value I',
    description: 'Return the minimum number of operations (removing the smallest element) until all elements in nums are >= k.',
    inputFormat: 'Line 1: n k. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x<k', 'x<=k'),
      java: rs.java.replace('<k', '<=k'),
      cpp: rs.cpp.replace('x<k', 'x<=k'),
      c: rs.c.replace('x<k', 'x<=k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 6. minimum-operations-to-make-a-uni-value-grid
(() => {
  const rnd = makeRng(131406);
  const solve = (g, x) => {
    const flat = g.flat().sort((a, b) => a - b);
    const rem = flat[0] % x;
    for (const v of flat) if (v % x !== rem) return '-1';
    const med = flat[flat.length >> 1];
    let ops = 0;
    for (const v of flat) ops += Math.abs(v - med) / x;
    return String(ops);
  };
  const cases = [[[[2, 4], [6, 8]], 2], [[[1, 5], [2, 3]], 1], [[[1, 2], [3, 4]], 2]];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(4), n = 1 + rnd(4), x = 1 + rnd(5);
    const base = rnd(5);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => base + (i % 5 === 0 ? rnd(10) : x * rnd(8))));
    cases.push([g, x]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n,x=d[0],d[1],d[2];a=sorted(d[3:3+m*n])\nr=a[0]%x\nif any(v%x!=r for v in a):print(-1)\nelse:\n    med=a[len(a)//2];print(sum(abs(v-med)//x for v in a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),x=sc.nextInt(),N=m*n;int[]a=new int[N];for(int i=0;i<N;i++)a[i]=sc.nextInt();Arrays.sort(a);int r=a[0]%x;for(int v:a)if(v%x!=r){System.out.println(-1);return;}int med=a[N/2];long ops=0;for(int v:a)ops+=Math.abs(v-med)/x;System.out.println(ops);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int m,n,x;if(!(cin>>m>>n>>x))return 0;int N=m*n;vector<int>a(N);for(int i=0;i<N;i++)cin>>a[i];sort(a.begin(),a.end());int r=a[0]%x;for(int v:a)if(v%x!=r){cout<<-1<<"\\n";return 0;}int med=a[N/2];long long ops=0;for(int v:a)ops+=abs(v-med)/x;cout<<ops<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int m,n,x;if(scanf("%d%d%d",&m,&n,&x)!=3)return 0;int N=m*n;for(int i=0;i<N;i++)scanf("%d",a+i);qsort(a,N,sizeof(int),cmp);int r=a[0]%x;for(int i=0;i<N;i++)if(a[i]%x!=r){puts("-1");return 0;}int med=a[N/2];long long ops=0;for(int i=0;i<N;i++)ops+=abs(a[i]-med)/x;printf("%lld\\n",ops);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-operations-to-make-a-uni-value-grid', title: 'Minimum Operations to Make a Uni-Value Grid',
    description: 'Return the minimum operations (add or subtract x) to make all elements of grid equal, or -1.',
    inputFormat: 'Line 1: m n x. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= m * n <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[len(a)//2]', 'a[0]'),
      java: rs.java.replace('a[N/2]', 'a[0]'),
      cpp: rs.cpp.replace('a[N/2]', 'a[0]'),
      c: rs.c.replace('a[N/2]', 'a[0]'),
    },
    pairs: cases, makeCase: ([g, x]) => ({ input: `${g.length} ${g[0].length} ${x}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: solve(g, x) }),
  }));
})();

// 7. minimum-operations-to-make-array-equal
(() => {
  const rnd = makeRng(131407);
  const solve = (n) => String(Math.floor((n * n) / 4));
  const cases = [1, 2, 3, 4, 5, 6, 7, 10, 15, 100];
  for (let i = 0; i < 10; i++) cases.push(1 + rnd(5000));
  const rs = {
    python: `n=int(input())\nprint(n*n//4)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();System.out.println(n*n/4);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){long long n;if(!(cin>>n))return 0;cout<<n*n/4<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;printf("%lld\\n",n*n/4);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-operations-to-make-array-equal', title: 'Minimum Operations to Make Array Equal',
    description: 'Given arr[i] = 2*i + 1 for 0 <= i < n, return min operations (+1 to one, -1 to another) to make all elements equal.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n*n//4', 'n*n//2'),
      java: rs.java.replace('n*n/4', 'n*n/2'),
      cpp: rs.cpp.replace('n*n/4', 'n*n/2'),
      c: rs.c.replace('n*n/4', 'n*n/2'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
  }));
})();

// 8. minimum-operations-to-maximize-last-elements-in-arrays
(() => {
  const rnd = makeRng(131408);
  const solve = (a, b) => {
    const n = a.length;
    const go = (x, y) => {
      let c = 0;
      for (let i = 0; i < n - 1; i++) {
        if (a[i] <= x && b[i] <= y) continue;
        if (b[i] <= x && a[i] <= y) c++;
        else return Infinity;
      }
      return c;
    };
    const res = Math.min(go(a[n - 1], b[n - 1]), 1 + go(b[n - 1], a[n - 1]));
    return res === Infinity ? '-1' : String(res);
  };
  const cases = [[[1, 2, 7], [4, 5, 3]], [[2, 3, 4, 5, 9], [8, 8, 4, 4, 4]], [[1, 5, 4], [2, 5, 3]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(15)), Array.from({ length: n }, () => 1 + rnd(15))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[1+n:1+2*n]\ndef go(x,y):\n    c=0\n    for i in range(n-1):\n        if a[i]<=x and b[i]<=y:continue\n        if b[i]<=x and a[i]<=y:c+=1\n        else:return 10**9\n    return c\nr=min(go(a[-1],b[-1]),1+go(b[-1],a[-1]))\nprint(-1 if r>=10**9 else r)\n`,
    java: `import java.util.*;\npublic class Solution{static int go(int[]a,int[]b,int x,int y){int c=0;for(int i=0;i<a.length-1;i++){if(a[i]<=x&&b[i]<=y)continue;if(b[i]<=x&&a[i]<=y)c++;else return 1000000000;}return c;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();int r=Math.min(go(a,b,a[n-1],b[n-1]),1+go(a,b,b[n-1],a[n-1]));System.out.println(r>=1000000000?-1:r);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint go(const vector<int>&a,const vector<int>&b,int x,int y){int c=0;for(int i=0;i<(int)a.size()-1;i++){if(a[i]<=x&&b[i]<=y)continue;if(b[i]<=x&&a[i]<=y)c++;else return 1e9;}return c;}\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),b(n);for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<n;i++)cin>>b[i];int r=min(go(a,b,a[n-1],b[n-1]),1+go(a,b,b[n-1],a[n-1]));cout<<(r>=1e9?-1:r)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],b[1005];\nint go(int n,int x,int y){int c=0;for(int i=0;i<n-1;i++){if(a[i]<=x&&b[i]<=y)continue;if(b[i]<=x&&a[i]<=y)c++;else return 1000000000;}return c;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<n;i++)scanf("%d",b+i);int r1=go(n,a[n-1],b[n-1]),r2=1+go(n,b[n-1],a[n-1]),r=r1<r2?r1:r2;printf("%d\\n",r>=1000000000?-1:r);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-operations-to-maximize-last-elements-in-arrays', title: 'Minimum Operations to Maximize Last Elements in Arrays',
    description: 'Swap nums1[i] and nums2[i] any number of times so both last elements are maxima of their arrays; return min swaps or -1.',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: nums2.', outputFormat: 'Single integer.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1+go(b[-1],a[-1])', '10**9'),
      java: rs.java.replace('1+go(a,b,b[n-1],a[n-1])', '1000000000'),
      cpp: rs.cpp.replace('1+go(a,b,b[n-1],a[n-1])', '1000000000'),
      c: rs.c.replace('1+go(n,b[n-1],a[n-1])', '1000000000'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.join(' ')}\n`, output: solve(a, b) }),
  }));
})();

// 9. minimum-right-shifts-to-sort-the-array
(() => {
  const rnd = makeRng(131409);
  const solve = (a) => {
    const n = a.length;
    let drops = 0, idx = -1;
    for (let i = 0; i < n; i++) if (a[i] > a[(i + 1) % n]) { drops++; idx = i; }
    if (drops > 1) return '-1';
    if (drops === 0) return '0';
    return String(n - 1 - idx);
  };
  const cases = [[3, 4, 5, 1, 2], [1, 3, 5], [2, 1, 4]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    const s = new Set();
    while (s.size < n) s.add(1 + rnd(50));
    const arr = [...s].sort((x, y) => x - y);
    const k = rnd(n);
    cases.push(i % 4 === 0 ? [...arr].reverse() : [...arr.slice(k), ...arr.slice(0, k)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);dr=0;idx=-1\nfor i in range(n):\n    if a[i]>a[(i+1)%n]:dr+=1;idx=i\nprint(-1 if dr>1 else (0 if dr==0 else n-1-idx))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int dr=0,idx=-1;for(int i=0;i<n;i++)if(a[i]>a[(i+1)%n]){dr++;idx=i;}System.out.println(dr>1?-1:(dr==0?0:n-1-idx));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int dr=0,idx=-1;for(int i=0;i<n;i++)if(a[i]>a[(i+1)%n]){dr++;idx=i;}cout<<(dr>1?-1:(dr==0?0:n-1-idx))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int dr=0,idx=-1;for(int i=0;i<n;i++)if(a[i]>a[(i+1)%n]){dr++;idx=i;}printf("%d\\n",dr>1?-1:(dr==0?0:n-1-idx));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-right-shifts-to-sort-the-array', title: 'Minimum Right Shifts to Sort the Array',
    description: 'Return the minimum right shifts required to sort distinct array nums, or -1 if impossible.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-1-idx', 'idx+1'),
      java: rs.java.replace('n-1-idx', 'idx+1'),
      cpp: rs.cpp.replace('n-1-idx', 'idx+1'),
      c: rs.c.replace('n-1-idx', 'idx+1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 10. minimum-seconds-to-equalize-a-circular-array
(() => {
  const rnd = makeRng(131410);
  const solve = (a) => {
    const n = a.length;
    const pos = new Map();
    a.forEach((x, i) => { if (!pos.has(x)) pos.set(x, []); pos.get(x).push(i); });
    let ans = n;
    for (const idxs of pos.values()) {
      let mx = idxs[0] + n - idxs[idxs.length - 1] - 1;
      for (let i = 1; i < idxs.length; i++) mx = Math.max(mx, idxs[i] - idxs[i - 1] - 1);
      ans = Math.min(ans, Math.floor((mx + 1) / 2));
    }
    return String(ans);
  };
  const cases = [[1, 2, 1, 2], [2, 1, 3, 3, 2], [5, 5, 5, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(14) }, () => 1 + rnd(5)));
  const rs = {
    python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);pos=defaultdict(list)\nfor i,x in enumerate(a):pos[x].append(i)\nans=n\nfor p in pos.values():\n    mx=p[0]+n-p[-1]-1\n    for i in range(1,len(p)):mx=max(mx,p[i]-p[i-1]-1)\n    ans=min(ans,(mx+1)//2)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,List<Integer>>mp=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();mp.computeIfAbsent(x,k->new ArrayList<>()).add(i);}int ans=n;for(var p:mp.values()){int mx=p.get(0)+n-p.get(p.size()-1)-1;for(int i=1;i<p.size();i++)mx=Math.max(mx,p.get(i)-p.get(i-1)-1);ans=Math.min(ans,(mx+1)/2);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,vector<int>>mp;for(int i=0;i<n;i++){int x;cin>>x;mp[x].push_back(i);}int ans=n;for(auto&[k,p]:mp){int mx=p[0]+n-p.back()-1;for(int i=1;i<(int)p.size();i++)mx=max(mx,p[i]-p[i-1]-1);ans=min(ans,(mx+1)/2);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v,i;}P;\nP p[100005];\nint cmp(const void*a,const void*b){P*x=(P*)a,*y=(P*)b;if(x->v!=y->v)return (x->v>y->v)-(x->v<y->v);return (x->i>y->i)-(x->i<y->i);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&p[i].v);p[i].i=i;}qsort(p,n,sizeof(P),cmp);int ans=n;for(int i=0;i<n;){int j=i;while(j<n&&p[j].v==p[i].v)j++;int mx=p[i].i+n-p[j-1].i-1;for(int k=i+1;k<j;k++)if(p[k].i-p[k-1].i-1>mx)mx=p[k].i-p[k-1].i-1;if((mx+1)/2<ans)ans=(mx+1)/2;i=j;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-seconds-to-equalize-a-circular-array', title: 'Minimum Seconds to Equalize a Circular Array',
    description: 'Each second, each element can become itself or either circular neighbor; return min seconds to make all elements equal.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(mx+1)//2', 'mx//2'),
      java: rs.java.replace('(mx+1)/2', 'mx/2'),
      cpp: rs.cpp.replace('(mx+1)/2', 'mx/2'),
      c: rs.c.replaceAll('(mx+1)/2', 'mx/2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 11. minimum-sum-of-mountain-triplets-i
(() => {
  const rnd = makeRng(131411);
  const solve = (a) => {
    const n = a.length;
    const suf = Array(n).fill(1e9);
    suf[n - 1] = a[n - 1];
    for (let i = n - 2; i >= 0; i--) suf[i] = Math.min(suf[i + 1], a[i]);
    let pre = a[0], ans = Infinity;
    for (let j = 1; j < n - 1; j++) {
      if (pre < a[j] && suf[j + 1] < a[j]) ans = Math.min(ans, pre + a[j] + suf[j + 1]);
      pre = Math.min(pre, a[j]);
    }
    return ans === Infinity ? '-1' : String(ans);
  };
  const cases = [[8, 6, 1, 5, 3], [5, 4, 8, 7, 10, 2], [6, 5, 4, 3, 4, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(12) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);suf=[0]*n;suf[-1]=a[-1]\nfor i in range(n-2,-1,-1):suf[i]=min(suf[i+1],a[i])\npre=a[0];ans=10**18\nfor j in range(1,n-1):\n    if pre<a[j] and suf[j+1]<a[j]:ans=min(ans,pre+a[j]+suf[j+1])\n    pre=min(pre,a[j])\nprint(-1 if ans==10**18 else ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],suf=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();suf[n-1]=a[n-1];for(int i=n-2;i>=0;i--)suf[i]=Math.min(suf[i+1],a[i]);int pre=a[0],ans=Integer.MAX_VALUE;for(int j=1;j<n-1;j++){if(pre<a[j]&&suf[j+1]<a[j])ans=Math.min(ans,pre+a[j]+suf[j+1]);pre=Math.min(pre,a[j]);}System.out.println(ans==Integer.MAX_VALUE?-1:ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),suf(n);for(int i=0;i<n;i++)cin>>a[i];suf[n-1]=a[n-1];for(int i=n-2;i>=0;i--)suf[i]=min(suf[i+1],a[i]);int pre=a[0],ans=2e9;for(int j=1;j<n-1;j++){if(pre<a[j]&&suf[j+1]<a[j])ans=min(ans,pre+a[j]+suf[j+1]);pre=min(pre,a[j]);}cout<<(ans==2e9?-1:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[55],suf[55];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);suf[n-1]=a[n-1];for(int i=n-2;i>=0;i--)suf[i]=a[i]<suf[i+1]?a[i]:suf[i+1];int pre=a[0],ans=2000000000;for(int j=1;j<n-1;j++){if(pre<a[j]&&suf[j+1]<a[j]&&pre+a[j]+suf[j+1]<ans)ans=pre+a[j]+suf[j+1];if(a[j]<pre)pre=a[j];}printf("%d\\n",ans==2000000000?-1:ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-sum-of-mountain-triplets-i', title: 'Minimum Sum of Mountain Triplets I',
    description: 'Return the minimum sum nums[i] + nums[j] + nums[k] for i < j < k with nums[i] < nums[j] > nums[k], or -1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '3 <= nums.length <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('pre<a[j]', 'pre<=a[j]'),
      java: rs.java.replace('pre<a[j]', 'pre<=a[j]'),
      cpp: rs.cpp.replace('pre<a[j]', 'pre<=a[j]'),
      c: rs.c.replace('pre<a[j]', 'pre<=a[j]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 12. minimum-sum-of-mountain-triplets-ii
(() => {
  const rnd = makeRng(131412);
  const solve = (a) => {
    const n = a.length;
    const suf = Array(n).fill(1e9);
    suf[n - 1] = a[n - 1];
    for (let i = n - 2; i >= 0; i--) suf[i] = Math.min(suf[i + 1], a[i]);
    let pre = a[0], ans = Infinity;
    for (let j = 1; j < n - 1; j++) {
      if (pre < a[j] && suf[j + 1] < a[j]) ans = Math.min(ans, pre + a[j] + suf[j + 1]);
      pre = Math.min(pre, a[j]);
    }
    return ans === Infinity ? '-1' : String(ans);
  };
  const cases = [[8, 6, 1, 5, 3], [5, 4, 8, 7, 10, 2], [6, 5, 4, 3, 4, 5], [1, 3, 3]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);suf=[0]*n;suf[-1]=a[-1]\nfor i in range(n-2,-1,-1):suf[i]=min(suf[i+1],a[i])\npre=a[0];ans=10**18\nfor j in range(1,n-1):\n    if pre<a[j] and suf[j+1]<a[j]:ans=min(ans,pre+a[j]+suf[j+1])\n    pre=min(pre,a[j])\nprint(-1 if ans==10**18 else ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n],suf=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();suf[n-1]=a[n-1];for(int i=n-2;i>=0;i--)suf[i]=Math.min(suf[i+1],a[i]);long pre=a[0],ans=Long.MAX_VALUE;for(int j=1;j<n-1;j++){if(pre<a[j]&&suf[j+1]<a[j])ans=Math.min(ans,pre+a[j]+suf[j+1]);pre=Math.min(pre,a[j]);}System.out.println(ans==Long.MAX_VALUE?-1:ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n),suf(n);for(int i=0;i<n;i++)cin>>a[i];suf[n-1]=a[n-1];for(int i=n-2;i>=0;i--)suf[i]=min(suf[i+1],a[i]);long long pre=a[0],ans=4e18;for(int j=1;j<n-1;j++){if(pre<a[j]&&suf[j+1]<a[j])ans=min(ans,pre+a[j]+suf[j+1]);pre=min(pre,a[j]);}cout<<(ans==4e18?-1:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005],suf[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);suf[n-1]=a[n-1];for(int i=n-2;i>=0;i--)suf[i]=a[i]<suf[i+1]?a[i]:suf[i+1];long long pre=a[0],ans=4000000000000000000LL;for(int j=1;j<n-1;j++){if(pre<a[j]&&suf[j+1]<a[j]&&pre+a[j]+suf[j+1]<ans)ans=pre+a[j]+suf[j+1];if(a[j]<pre)pre=a[j];}printf("%lld\\n",ans==4000000000000000000LL?-1:ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-sum-of-mountain-triplets-ii', title: 'Minimum Sum of Mountain Triplets II',
    description: 'Return the minimum sum nums[i] + nums[j] + nums[k] for i < j < k with nums[i] < nums[j] > nums[k] in O(n), or -1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '3 <= nums.length <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('suf[j+1]<a[j]', 'suf[j+1]<=a[j]'),
      java: rs.java.replace('suf[j+1]<a[j]', 'suf[j+1]<=a[j]'),
      cpp: rs.cpp.replace('suf[j+1]<a[j]', 'suf[j+1]<=a[j]'),
      c: rs.c.replace('suf[j+1]<a[j]', 'suf[j+1]<=a[j]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 13. minimum-time-difference
(() => {
  const rnd = makeRng(131413);
  const solve = (ts) => {
    const m = ts.map((s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5))).sort((a, b) => a - b);
    let best = 1440 - m[m.length - 1] + m[0];
    for (let i = 1; i < m.length; i++) best = Math.min(best, m[i] - m[i - 1]);
    return String(best);
  };
  const cases = [['23:59', '00:00'], ['00:00', '23:59', '00:00'], ['01:01', '02:01', '03:00']];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push(Array.from({ length: n }, () => `${String(rnd(24)).padStart(2, '0')}:${String(rnd(60)).padStart(2, '0')}`));
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\nn=int(d[0]);m=sorted(int(s[:2])*60+int(s[3:]) for s in d[1:1+n])\nb=1440-m[-1]+m[0]\nfor i in range(1,n):b=min(b,m[i]-m[i-1])\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]m=new int[n];for(int i=0;i<n;i++){String s=sc.next();m[i]=Integer.parseInt(s.substring(0,2))*60+Integer.parseInt(s.substring(3));}Arrays.sort(m);int b=1440-m[n-1]+m[0];for(int i=1;i<n;i++)b=Math.min(b,m[i]-m[i-1]);System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>m(n);for(int i=0;i<n;i++){string s;cin>>s;m[i]=stoi(s.substr(0,2))*60+stoi(s.substr(3,2));}sort(m.begin(),m.end());int b=1440-m.back()+m[0];for(int i=1;i<n;i++)b=min(b,m[i]-m[i-1]);cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint m[20005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int h,mn;scanf("%d:%d",&h,&mn);m[i]=h*60+mn;}qsort(m,n,sizeof(int),cmp);int b=1440-m[n-1]+m[0];for(int i=1;i<n;i++)if(m[i]-m[i-1]<b)b=m[i]-m[i-1];printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-time-difference', title: 'Minimum Time Difference',
    description: 'Return the minimum minutes difference between any two HH:MM time points on a 24-hour clock.',
    inputFormat: 'Line 1: n. Line 2: n time strings HH:MM.', outputFormat: 'Single integer.', constraints: '2 <= n <= 2 * 10^4',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('b=1440-m[-1]+m[0]', 'b=1440'),
      java: rs.java.replace('1440-m[n-1]+m[0]', '1440'),
      cpp: rs.cpp.replace('1440-m.back()+m[0]', '1440'),
      c: rs.c.replace('1440-m[n-1]+m[0]', '1440'),
    },
    pairs: cases, makeCase: (ts) => ({ input: `${ts.length}\n${ts.join(' ')}\n`, output: solve(ts) }),
  }));
})();

// 14. minimum-time-to-complete-trips
(() => {
  const rnd = makeRng(131414);
  const solve = (time, tot) => {
    let l = 1, r = Math.min(...time) * tot;
    while (l < r) {
      const m = Math.floor((l + r) / 2);
      let s = 0;
      for (const t of time) s += Math.floor(m / t);
      if (s >= tot) r = m;
      else l = m + 1;
    }
    return String(l);
  };
  const cases = [[[1, 2, 3], 5], [[2], 1], [[5, 10, 10], 9]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(15)), 1 + rnd(20)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,tot=d[0],d[1];a=d[2:2+n]\nl,r=1,min(a)*tot\nwhile l<r:\n    m=(l+r)//2\n    if sum(m//x for x in a)>=tot:r=m\n    else:l=m+1\nprint(l)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long tot=sc.nextLong();long[]a=new long[n];long mn=Long.MAX_VALUE;for(int i=0;i<n;i++){a[i]=sc.nextLong();mn=Math.min(mn,a[i]);}long l=1,r=mn*tot;while(l<r){long m=l+(r-l)/2,s=0;for(long x:a)s+=m/x;if(s>=tot)r=m;else l=m+1;}System.out.println(l);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;long long tot;if(!(cin>>n>>tot))return 0;vector<long long>a(n);long long mn=1e18;for(int i=0;i<n;i++){cin>>a[i];mn=min(mn,a[i]);}long long l=1,r=mn*tot;while(l<r){long long m=l+(r-l)/2,s=0;for(long long x:a)s+=m/x;if(s>=tot)r=m;else l=m+1;}cout<<l<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005];\nint main(void){int n;long long tot;if(scanf("%d%lld",&n,&tot)!=2)return 0;long long mn=1000000000000LL;for(int i=0;i<n;i++){scanf("%lld",a+i);if(a[i]<mn)mn=a[i];}long long l=1,r=mn*tot;while(l<r){long long m=l+(r-l)/2,s=0;for(int i=0;i<n;i++)s+=m/a[i];if(s>=tot)r=m;else l=m+1;}printf("%lld\\n",l);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-time-to-complete-trips', title: 'Minimum Time to Complete Trips',
    description: 'Return the minimum time required for all buses to complete at least totalTrips.',
    inputFormat: 'Line 1: n totalTrips. Line 2: time.', outputFormat: 'Single integer.', constraints: '1 <= time.length <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=tot', '>tot'),
      java: rs.java.replace('>=tot', '>tot'),
      cpp: rs.cpp.replace('>=tot', '>tot'),
      c: rs.c.replace('>=tot', '>tot'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length} ${t}\n${a.join(' ')}\n`, output: solve(a, t) }),
  }));
})();

// 15. minimum-time-to-repair-cars
(() => {
  const rnd = makeRng(131415);
  const solve = (ranks, cars) => {
    let l = 1, r = Math.min(...ranks) * cars * cars;
    while (l < r) {
      const m = Math.floor((l + r) / 2);
      let s = 0;
      for (const rk of ranks) s += Math.floor(Math.sqrt(Math.floor(m / rk)));
      if (s >= cars) r = m;
      else l = m + 1;
    }
    return String(l);
  };
  const cases = [[[4, 2, 3, 1], 10], [[5, 1, 8], 6], [[3], 4]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(15)), 1 + rnd(30)]);
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\nn,cars=d[0],d[1];a=d[2:2+n]\nl,r=1,min(a)*cars*cars\nwhile l<r:\n    m=(l+r)//2\n    if sum(math.isqrt(m//x) for x in a)>=cars:r=m\n    else:l=m+1\nprint(l)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long cars=sc.nextLong();long[]a=new long[n];long mn=Long.MAX_VALUE;for(int i=0;i<n;i++){a[i]=sc.nextLong();mn=Math.min(mn,a[i]);}long l=1,r=mn*cars*cars;while(l<r){long m=l+(r-l)/2,s=0;for(long x:a)s+=(long)Math.sqrt((double)(m/x));if(s>=cars)r=m;else l=m+1;}System.out.println(l);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cmath>\n#include <algorithm>\nusing namespace std;\nint main(){int n;long long cars;if(!(cin>>n>>cars))return 0;vector<long long>a(n);long long mn=1e18;for(int i=0;i<n;i++){cin>>a[i];mn=min(mn,a[i]);}long long l=1,r=mn*cars*cars;while(l<r){long long m=l+(r-l)/2,s=0;for(long long x:a)s+=(long long)sqrt((long double)(m/x));if(s>=cars)r=m;else l=m+1;}cout<<l<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005];\nlong long isqrt_ll(long long n){long long l=0,r=100000000LL;while(l<r){long long m=(l+r+1)/2;if(m*m<=n)l=m;else r=m-1;}return l;}\nint main(void){int n;long long cars;if(scanf("%d%lld",&n,&cars)!=2)return 0;long long mn=1000000000000LL;for(int i=0;i<n;i++){scanf("%lld",a+i);if(a[i]<mn)mn=a[i];}long long l=1,r=mn*cars*cars;while(l<r){long long m=l+(r-l)/2,s=0;for(int i=0;i<n;i++)s+=isqrt_ll(m/a[i]);if(s>=cars)r=m;else l=m+1;}printf("%lld\\n",l);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-time-to-repair-cars', title: 'Minimum Time to Repair Cars',
    description: 'Return the minimum time to repair all cars given mechanics with ranks[i] (r * n^2 time for n cars).',
    inputFormat: 'Line 1: n cars. Line 2: ranks.', outputFormat: 'Single integer.', constraints: '1 <= ranks.length <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=cars', '>cars'),
      java: rs.java.replace('>=cars', '>cars'),
      cpp: rs.cpp.replace('>=cars', '>cars'),
      c: rs.c.replace('>=cars', '>cars'),
    },
    pairs: cases, makeCase: ([a, c]) => ({ input: `${a.length} ${c}\n${a.join(' ')}\n`, output: solve(a, c) }),
  }));
})();

// 16. minimum-time-visiting-all-points
(() => {
  const rnd = makeRng(131416);
  const solve = (pts) => {
    let ans = 0;
    for (let i = 1; i < pts.length; i++) ans += Math.max(Math.abs(pts[i][0] - pts[i - 1][0]), Math.abs(pts[i][1] - pts[i - 1][1]));
    return String(ans);
  };
  const cases = [[[1, 1], [3, 4], [-1, 0]], [[3, 2], [-2, 2]]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => [rnd(41) - 20, rnd(41) - 20]));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=[(d[1+2*i],d[2+2*i]) for i in range(n)]\nprint(sum(max(abs(p[i][0]-p[i-1][0]),abs(p[i][1]-p[i-1][1])) for i in range(1,n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),px=sc.nextInt(),py=sc.nextInt(),ans=0;for(int i=1;i<n;i++){int x=sc.nextInt(),y=sc.nextInt();ans+=Math.max(Math.abs(x-px),Math.abs(y-py));px=x;py=y;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <cstdlib>\n#include <algorithm>\nusing namespace std;\nint main(){int n,px,py,ans=0;if(!(cin>>n>>px>>py))return 0;for(int i=1;i<n;i++){int x,y;cin>>x>>y;ans+=max(abs(x-px),abs(y-py));px=x;py=y;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int n,px,py,ans=0;if(scanf("%d%d%d",&n,&px,&py)!=3)return 0;for(int i=1;i<n;i++){int x,y;scanf("%d%d",&x,&y);int dx=abs(x-px),dy=abs(y-py);ans+=dx>dy?dx:dy;px=x;py=y;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'minimum-time-visiting-all-points', title: 'Minimum Time Visiting All Points',
    description: 'Return the minimum time in seconds to visit all points in order (1 unit/sec horizontally, vertically, or diagonally).',
    inputFormat: 'Line 1: n. Next n lines: x y.', outputFormat: 'Single integer.', constraints: '1 <= points.length <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(abs', 'min(abs'),
      java: rs.java.replace('Math.max(Math.abs', 'Math.min(Math.abs'),
      cpp: rs.cpp.replace('max(abs', 'min(abs'),
      c: rs.c.replace('dx>dy?dx:dy', 'dx<dy?dx:dy'),
    },
    pairs: cases, makeCase: (pts) => ({ input: `${pts.length}\n${pts.map((p) => p.join(' ')).join('\n')}\n`, output: solve(pts) }),
  }));
})();

// 17. monotonic-array
(() => {
  const rnd = makeRng(131417);
  const solve = (a) => {
    let inc = true, dec = true;
    for (let i = 1; i < a.length; i++) {
      if (a[i] < a[i - 1]) inc = false;
      if (a[i] > a[i - 1]) dec = false;
    }
    return inc || dec ? 'true' : 'false';
  };
  const cases = [[1, 2, 2, 3], [6, 5, 4, 4], [1, 3, 2]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 1 + rnd(12) }, () => rnd(20));
    if (i % 3 === 0) a.sort((x, y) => x - y);
    else if (i % 3 === 1) a.sort((x, y) => y - x);
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint("true" if all(a[i]>=a[i-1] for i in range(1,len(a))) or all(a[i]<=a[i-1] for i in range(1,len(a))) else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();boolean inc=true,dec=true;for(int i=1;i<n;i++){if(a[i]<a[i-1])inc=false;if(a[i]>a[i-1])dec=false;}System.out.println((inc||dec)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];bool inc=true,dec=true;for(int i=1;i<n;i++){if(a[i]<a[i-1])inc=false;if(a[i]>a[i-1])dec=false;}cout<<((inc||dec)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int inc=1,dec=1;for(int i=1;i<n;i++){if(a[i]<a[i-1])inc=0;if(a[i]>a[i-1])dec=0;}puts((inc||dec)?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'monotonic-array', title: 'Monotonic Array',
    description: 'Return true if nums is either monotone increasing or monotone decreasing.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=a[i-1]', '>a[i-1]'),
      java: rs.java.replace('a[i]<a[i-1]', 'a[i]<=a[i-1]'),
      cpp: rs.cpp.replace('a[i]<a[i-1]', 'a[i]<=a[i-1]'),
      c: rs.c.replace('a[i]<a[i-1]', 'a[i]<=a[i-1]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${solve(a)}\n` }),
  }));
})();

// 18. most-frequent-even-element
(() => {
  const rnd = makeRng(131418);
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) if (x % 2 === 0) mp.set(x, (mp.get(x) || 0) + 1);
    let best = -1, bestC = 0;
    for (const [k, v] of mp) if (v > bestC || (v === bestC && k < best)) { bestC = v; best = k; }
    return String(best);
  };
  const cases = [[0, 1, 2, 2, 4, 4, 1], [4, 4, 4, 9, 2, 4], [29, 47, 21, 41, 13, 37, 25, 7]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(12)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(x for x in d[1:1+d[0]] if x%2==0)\nprint(min(c,key=lambda k:(-c[k],k)) if c else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();if(x%2==0)mp.put(x,mp.getOrDefault(x,0)+1);}int b=-1,bc=0;for(var e:mp.entrySet())if(e.getValue()>bc||(e.getValue()==bc&&e.getKey()<b)){bc=e.getValue();b=e.getKey();}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;if(x%2==0)mp[x]++;}int b=-1,bc=0;for(auto&[k,v]:mp)if(v>bc||(v==bc&&k<b)){bc=v;b=k;}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[2005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int b=-1,bc=0;for(int i=0;i<n;){int j=i;while(j<n&&a[j]==a[i])j++;if(a[i]%2==0&&j-i>bc){bc=j-i;b=a[i];}i=j;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'most-frequent-even-element', title: 'Most Frequent Even Element',
    description: 'Return the smallest most frequent even element in nums, or -1 if none.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 2000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace(',k)', ',-k)'),
      java: rs.java.replace('e.getKey()<b', 'e.getKey()>b'),
      cpp: rs.cpp.replace('k<b', 'k>b'),
      c: rs.c.replace('j-i>bc', 'j-i>=bc'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 19. most-frequent-number-following-key-in-an-array
(() => {
  const rnd = makeRng(131419);
  const solve = (a, key) => {
    const mp = new Map();
    let best = 0, bc = 0;
    for (let i = 0; i + 1 < a.length; i++) if (a[i] === key) {
      const v = (mp.get(a[i + 1]) || 0) + 1;
      mp.set(a[i + 1], v);
      if (v > bc) { bc = v; best = a[i + 1]; }
    }
    return String(best);
  };
  const cases = [[[1, 100, 200, 1, 100], 1], [[2, 2, 2, 2, 3], 2]];
  for (let i = 0; i < 18; i++) {
    const a = Array.from({ length: 3 + rnd(12) }, () => 1 + rnd(6));
    cases.push([a, a[rnd(a.length - 1)]]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n]\nc=Counter(a[i+1] for i in range(n-1) if a[i]==k)\nprint(max(c,key=c.get))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();int b=0,bc=0;for(int i=0;i+1<n;i++)if(a[i]==k){int v=mp.getOrDefault(a[i+1],0)+1;mp.put(a[i+1],v);if(v>bc){bc=v;b=a[i+1];}}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];unordered_map<int,int>mp;int b=0,bc=0;for(int i=0;i+1<n;i++)if(a[i]==k){int v=++mp[a[i+1]];if(v>bc){bc=v;b=a[i+1];}}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],cnt[1005];\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int b=0,bc=0;for(int i=0;i+1<n;i++)if(a[i]==k){int v=++cnt[a[i+1]];if(v>bc){bc=v;b=a[i+1];}}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'most-frequent-number-following-key-in-an-array', title: 'Most Frequent Number Following Key In an Array',
    description: 'Return the target that most frequently immediately follows an occurrence of key in nums.',
    inputFormat: 'Line 1: n key. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]==k', 'a[i]!=k'),
      java: rs.java.replace('a[i]==k', 'a[i]!=k'),
      cpp: rs.cpp.replace('a[i]==k', 'a[i]!=k'),
      c: rs.c.replace('a[i]==k', 'a[i]!=k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 20. most-visited-sector-in-a-circular-track
(() => {
  const rnd = makeRng(131420);
  const solve = (n, rounds) => {
    const s = rounds[0], e = rounds[rounds.length - 1];
    const res = [];
    if (s <= e) for (let i = s; i <= e; i++) res.push(i);
    else {
      for (let i = 1; i <= e; i++) res.push(i);
      for (let i = s; i <= n; i++) res.push(i);
    }
    return res.join(' ');
  };
  const cases = [[4, [1, 3, 1, 2]], [2, [2, 1, 2, 1, 2, 1, 2, 1, 2]], [7, [1, 3, 5, 7]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    const m = 2 + rnd(8);
    const r = [1 + rnd(n)];
    for (let j = 1; j < m; j++) { let x = 1 + rnd(n); while (x === r[j - 1]) x = 1 + rnd(n); r.push(x); }
    cases.push([n, r]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];r=d[2:2+m];s,e=r[0],r[-1]\nif s<=e:print(" ".join(map(str,range(s,e+1))))\nelse:print(" ".join(map(str,list(range(1,e+1))+list(range(s,n+1)))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt(),s=0,e=0;for(int i=0;i<m;i++){int x=sc.nextInt();if(i==0)s=x;if(i==m-1)e=x;}StringBuilder sb=new StringBuilder();if(s<=e)for(int i=s;i<=e;i++){if(sb.length()>0)sb.append(' ');sb.append(i);}else{for(int i=1;i<=e;i++){if(sb.length()>0)sb.append(' ');sb.append(i);}for(int i=s;i<=n;i++){if(sb.length()>0)sb.append(' ');sb.append(i);}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,m,s=0,e=0;if(!(cin>>n>>m))return 0;for(int i=0;i<m;i++){int x;cin>>x;if(i==0)s=x;if(i==m-1)e=x;}int f=0;if(s<=e)for(int i=s;i<=e;i++)cout<<(f++?" ":"")<<i;else{for(int i=1;i<=e;i++)cout<<(f++?" ":"")<<i;for(int i=s;i<=n;i++)cout<<(f++?" ":"")<<i;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m,s=0,e=0;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<m;i++){int x;scanf("%d",&x);if(i==0)s=x;if(i==m-1)e=x;}int f=0;if(s<=e)for(int i=s;i<=e;i++)printf("%s%d",f++?" ":"",i);else{for(int i=1;i<=e;i++)printf("%s%d",f++?" ":"",i);for(int i=s;i<=n;i++)printf("%s%d",f++?" ":"",i);}putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'most-visited-sector-in-a-circular-track', title: 'Most Visited Sector in a Circular Track',
    description: 'Return the most visited sectors in ascending order for a marathon running through rounds on n circular sectors.',
    inputFormat: 'Line 1: n m. Line 2: rounds.', outputFormat: 'Space-separated integers.', constraints: '2 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s<=e', 's<e'),
      java: rs.java.replace('s<=e', 's<e'),
      cpp: rs.cpp.replace('s<=e', 's<e'),
      c: rs.c.replace('s<=e', 's<e'),
    },
    pairs: cases, makeCase: ([n, r]) => ({ input: `${n} ${r.length}\n${r.join(' ')}\n`, output: `${solve(n, r)}\n` }),
  }));
})();

// 21. move-pieces-to-obtain-a-string
(() => {
  const rnd = makeRng(131421);
  const solve = (s, t) => {
    const n = s.length;
    let i = 0, j = 0;
    while (i < n || j < n) {
      while (i < n && s[i] === '_') i++;
      while (j < n && t[j] === '_') j++;
      if (i === n || j === n) return i === n && j === n ? 'true' : 'false';
      if (s[i] !== t[j]) return 'false';
      if (s[i] === 'L' && i < j) return 'false';
      if (s[i] === 'R' && i > j) return 'false';
      i++; j++;
    }
    return 'true';
  };
  const cases = [['_L__R__R_', 'L______RR'], ['R_L_', '__LR'], ['_R', 'R_'], ['L_', '_L']];
  const ch = ['_', '_', 'L', 'R'];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(12);
    let s = '', t = '';
    for (let k = 0; k < n; k++) { s += ch[rnd(4)]; t += ch[rnd(4)]; }
    cases.push([s, t]);
  }
  const rs = {
    python: `s=input().strip();t=input().strip();n=len(s);i=j=0;ok=True\nwhile i<n or j<n:\n    while i<n and s[i]=='_':i+=1\n    while j<n and t[j]=='_':j+=1\n    if i==n or j==n:\n        if i!=j:ok=False\n        break\n    if s[i]!=t[j] or (s[i]=='L' and i<j) or (s[i]=='R' and i>j):ok=False;break\n    i+=1;j+=1\nprint("true" if ok else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),t=sc.next();int n=s.length(),i=0,j=0;boolean ok=true;while(i<n||j<n){while(i<n&&s.charAt(i)=='_')i++;while(j<n&&t.charAt(j)=='_')j++;if(i==n||j==n){if(i!=j)ok=false;break;}char c=s.charAt(i);if(c!=t.charAt(j)||(c=='L'&&i<j)||(c=='R'&&i>j)){ok=false;break;}i++;j++;}System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,t;if(!(cin>>s>>t))return 0;int n=s.size(),i=0,j=0;bool ok=true;while(i<n||j<n){while(i<n&&s[i]=='_')i++;while(j<n&&t[j]=='_')j++;if(i==n||j==n){if(i!=j)ok=false;break;}if(s[i]!=t[j]||(s[i]=='L'&&i<j)||(s[i]=='R'&&i>j)){ok=false;break;}i++;j++;}cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005],t[100005];\nint main(void){if(scanf("%100004s%100004s",s,t)!=2)return 0;int n=strlen(s),i=0,j=0,ok=1;while(i<n||j<n){while(i<n&&s[i]=='_')i++;while(j<n&&t[j]=='_')j++;if(i==n||j==n){if(i!=j)ok=0;break;}if(s[i]!=t[j]||(s[i]=='L'&&i<j)||(s[i]=='R'&&i>j)){ok=0;break;}i++;j++;}puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'move-pieces-to-obtain-a-string', title: 'Move Pieces to Obtain a String',
    description: 'Return true if start can be transformed to target by moving L left and R right into blank _ spaces.',
    inputFormat: 'Line 1: start. Line 2: target.', outputFormat: 'true or false.', constraints: '1 <= start.length == target.length <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("or (s[i]=='L' and i<j)", ''),
      java: rs.java.replace("||(c=='L'&&i<j)", ''),
      cpp: rs.cpp.replace("||(s[i]=='L'&&i<j)", ''),
      c: rs.c.replace("||(s[i]=='L'&&i<j)", ''),
    },
    pairs: cases, makeCase: ([s, t]) => ({ input: `${s}\n${t}\n`, output: `${solve(s, t)}\n` }),
  }));
})();

// 22. moving-stones-until-consecutive
(() => {
  const rnd = makeRng(131422);
  const solve = (a, b, c) => {
    const [x, y, z] = [a, b, c].sort((u, v) => u - v);
    const mx = z - x - 2;
    let mn = 2;
    if (z - x === 2) mn = 0;
    else if (y - x <= 2 || z - y <= 2) mn = 1;
    return `${mn} ${mx}`;
  };
  const cases = [[1, 2, 5], [4, 3, 2], [3, 5, 1]];
  for (let i = 0; i < 17; i++) {
    const s = new Set();
    while (s.size < 3) s.add(1 + rnd(30));
    cases.push([...s]);
  }
  const rs = {
    python: `x,y,z=sorted(map(int,input().split()))\nmx=z-x-2\nmn=0 if z-x==2 else (1 if y-x<=2 or z-y<=2 else 2)\nprint(mn,mx)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int[]a={sc.nextInt(),sc.nextInt(),sc.nextInt()};Arrays.sort(a);int mx=a[2]-a[0]-2,mn=(a[2]-a[0]==2)?0:((a[1]-a[0]<=2||a[2]-a[1]<=2)?1:2);System.out.println(mn+" "+mx);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int a[3];if(!(cin>>a[0]>>a[1]>>a[2]))return 0;sort(a,a+3);int mx=a[2]-a[0]-2,mn=(a[2]-a[0]==2)?0:((a[1]-a[0]<=2||a[2]-a[1]<=2)?1:2);cout<<mn<<" "<<mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a[3];if(scanf("%d%d%d",a,a+1,a+2)!=3)return 0;for(int i=0;i<3;i++)for(int j=i+1;j<3;j++)if(a[i]>a[j]){int t=a[i];a[i]=a[j];a[j]=t;}int mx=a[2]-a[0]-2,mn=(a[2]-a[0]==2)?0:((a[1]-a[0]<=2||a[2]-a[1]<=2)?1:2);printf("%d %d\\n",mn,mx);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'moving-stones-until-consecutive', title: 'Moving Stones Until Consecutive',
    description: 'Return the minimum and maximum number of moves to make three stones on a line consecutive.',
    inputFormat: 'Single line: a b c.', outputFormat: 'Two integers: min_moves max_moves.', constraints: '1 <= a, b, c <= 100 (distinct)',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replaceAll('<=2', '==1'),
      java: rs.java.replace('a[1]-a[0]<=2||a[2]-a[1]<=2', 'a[1]-a[0]==1||a[2]-a[1]==1'),
      cpp: rs.cpp.replace('a[1]-a[0]<=2||a[2]-a[1]<=2', 'a[1]-a[0]==1||a[2]-a[1]==1'),
      c: rs.c.replace('a[1]-a[0]<=2||a[2]-a[1]<=2', 'a[1]-a[0]==1||a[2]-a[1]==1'),
    },
    pairs: cases, makeCase: ([a, b, c]) => ({ input: `${a} ${b} ${c}\n`, output: `${solve(a, b, c)}\n` }),
  }));
})();

// 23. nim-game
(() => {
  const rnd = makeRng(131423);
  const solve = (n) => (n % 4 !== 0 ? 'true' : 'false');
  const cases = [4, 1, 2, 8, 7];
  for (let i = 0; i < 15; i++) cases.push(1 + rnd(1000));
  const rs = {
    python: `print("true" if int(input())%4!=0 else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(sc.nextInt()%4!=0?"true":"false");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;cout<<(n%4!=0?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;puts(n%4!=0?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'nim-game', title: 'Nim Game',
    description: 'Return true if the first player can win the Nim game (removing 1, 2, or 3 stones per turn) with n stones.',
    inputFormat: 'Single integer n.', outputFormat: 'true or false.', constraints: '1 <= n <= 2^31 - 1',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('%4!=0', '%2!=0'),
      java: rs.java.replace('%4!=0', '%2!=0'),
      cpp: rs.cpp.replace('%4!=0', '%2!=0'),
      c: rs.c.replace('%4!=0', '%2!=0'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: `${solve(n)}\n` }),
  }));
})();

// 24. number-of-arithmetic-triplets
(() => {
  const rnd = makeRng(131424);
  const solve = (a, diff) => {
    const s = new Set(a);
    let cnt = 0;
    for (const x of a) if (s.has(x + diff) && s.has(x + 2 * diff)) cnt++;
    return String(cnt);
  };
  const cases = [[[0, 1, 4, 6, 7, 10], 3], [[4, 5, 6, 7, 8, 9], 2]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(12);
    const s = new Set();
    while (s.size < n) s.add(rnd(30));
    cases.push([[...s].sort((x, y) => x - y), 1 + rnd(6)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,df=d[0],d[1];a=d[2:2+n];s=set(a)\nprint(sum(x+df in s and x+2*df in s for x in a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),df=sc.nextInt();Set<Integer>s=new HashSet<>();int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();s.add(a[i]);}int c=0;for(int x:a)if(s.contains(x+df)&&s.contains(x+2*df))c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){int n,df;if(!(cin>>n>>df))return 0;vector<int>a(n);unordered_set<int>s;for(int i=0;i<n;i++){cin>>a[i];s.insert(a[i]);}int c=0;for(int x:a)if(s.count(x+df)&&s.count(x+2*df))c++;cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[205],has[305];\nint main(void){int n,df;if(scanf("%d%d",&n,&df)!=2)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);has[a[i]]=1;}int c=0;for(int i=0;i<n;i++)if(a[i]+2*df<=300&&has[a[i]+df]&&has[a[i]+2*df])c++;printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'number-of-arithmetic-triplets', title: 'Number of Arithmetic Triplets',
    description: 'Count strictly increasing triplets (i, j, k) in sorted nums with nums[j] - nums[i] == diff and nums[k] - nums[j] == diff.',
    inputFormat: 'Line 1: n diff. Line 2: nums.', outputFormat: 'Single integer.', constraints: '3 <= nums.length <= 200\n0 <= nums[i] <= 200',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and x+2*df in s', ''),
      java: rs.java.replace('&&s.contains(x+2*df)', ''),
      cpp: rs.cpp.replace('&&s.count(x+2*df)', ''),
      c: rs.c.replace('&&has[a[i]+2*df]', ''),
    },
    pairs: cases, makeCase: ([a, d]) => ({ input: `${a.length} ${d}\n${a.join(' ')}\n`, output: solve(a, d) }),
  }));
})();

// 25. number-of-common-factors
(() => {
  const rnd = makeRng(131425);
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (a, b) => {
    const g = gcd(a, b);
    let c = 0;
    for (let i = 1; i <= g; i++) if (g % i === 0) c++;
    return String(c);
  };
  const cases = [[12, 6], [25, 30], [1, 1]];
  for (let i = 0; i < 17; i++) cases.push([1 + rnd(1000), 1 + rnd(1000)]);
  const rs = {
    python: `import math\na,b=map(int,input().split())\ng=math.gcd(a,b)\nprint(sum(g%i==0 for i in range(1,g+1)))\n`,
    java: `import java.util.*;\npublic class Solution{static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}public static void main(String[]z){Scanner sc=new Scanner(System.in);int g=gcd(sc.nextInt(),sc.nextInt()),c=0;for(int i=1;i<=g;i++)if(g%i==0)c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <numeric>\nusing namespace std;\nint main(){int a,b;if(!(cin>>a>>b))return 0;int g=gcd(a,b),c=0;for(int i=1;i<=g;i++)if(g%i==0)c++;cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint gcd(int a,int b){return b==0?a:gcd(b,a%b);}\nint main(void){int a,b;if(scanf("%d%d",&a,&b)!=2)return 0;int g=gcd(a,b),c=0;for(int i=1;i<=g;i++)if(g%i==0)c++;printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13N.push(buildBegSpec({
    slug: 'number-of-common-factors', title: 'Number of Common Factors',
    description: 'Return the number of positive common factors of a and b.',
    inputFormat: 'Single line: a b.', outputFormat: 'Single integer.', constraints: '1 <= a, b <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('g+1', 'g'),
      java: rs.java.replace('i<=g', 'i<g'),
      cpp: rs.cpp.replace('i<=g', 'i<g'),
      c: rs.c.replace('i<=g', 'i<g'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a} ${b}\n`, output: solve(a, b) }),
  }));
})();

module.exports = { beginnerLegacyRepairBatch13N };
