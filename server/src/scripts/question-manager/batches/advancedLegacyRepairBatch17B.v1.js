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

const buildAdvSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds = ['sorting-decisions'],
  difficultyScore = 6, estimatedTimeMinutes = 25,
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
    originReference: `batches/advancedLegacyRepairBatch17B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch17B.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level: 'advanced',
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

let seed = 17022026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const advancedLegacyRepairBatch17B = [];

// 1. longest-non-decreasing-subarray-from-two-arrays
{
  const solve = (a, b) => {
    let d1 = 1, d2 = 1, ans = 1;
    for (let i = 1; i < a.length; i++) {
      let n1 = 1, n2 = 1;
      if (a[i] >= a[i - 1]) n1 = Math.max(n1, d1 + 1);
      if (a[i] >= b[i - 1]) n1 = Math.max(n1, d2 + 1);
      if (b[i] >= a[i - 1]) n2 = Math.max(n2, d1 + 1);
      if (b[i] >= b[i - 1]) n2 = Math.max(n2, d2 + 1);
      d1 = n1; d2 = n2;
      ans = Math.max(ans, d1, d2);
    }
    return String(ans);
  };
  const cases = [[[2, 3, 1], [1, 2, 1]], [[1, 3, 2, 1], [2, 2, 3, 4]], [[1, 1], [2, 2]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(15)), Array.from({ length: n }, () => 1 + rnd(15))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];d1=d2=ans=1\nfor i in range(1,n):\n    n1=max(1,d1+1 if a[i]>=a[i-1] else 1,d2+1 if a[i]>=b[i-1] else 1)\n    n2=max(1,d1+1 if b[i]>=a[i-1] else 1,d2+1 if b[i]>=b[i-1] else 1)\n    d1,d2=n1,n2;ans=max(ans,d1,d2)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();int d1=1,d2=1,ans=1;for(int i=1;i<n;i++){int n1=1,n2=1;if(a[i]>=a[i-1])n1=Math.max(n1,d1+1);if(a[i]>=b[i-1])n1=Math.max(n1,d2+1);if(b[i]>=a[i-1])n2=Math.max(n2,d1+1);if(b[i]>=b[i-1])n2=Math.max(n2,d2+1);d1=n1;d2=n2;ans=Math.max(ans,Math.max(d1,d2));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n),b(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;for(int i=0;i<n;i++)cin>>b[i];int d1=1,d2=1,ans=1;for(int i=1;i<n;i++){int n1=1,n2=1;if(a[i]>=a[i-1])n1=max(n1,d1+1);if(a[i]>=b[i-1])n1=max(n1,d2+1);if(b[i]>=a[i-1])n2=max(n2,d1+1);if(b[i]>=b[i-1])n2=max(n2,d2+1);d1=n1;d2=n2;ans=max({ans,d1,d2});}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],b[100005];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",b+i);int d1=1,d2=1,ans=1;for(int i=1;i<n;i++){int n1=1,n2=1;if(a[i]>=a[i-1]&&d1+1>n1)n1=d1+1;if(a[i]>=b[i-1]&&d2+1>n1)n1=d2+1;if(b[i]>=a[i-1]&&d1+1>n2)n2=d1+1;if(b[i]>=b[i-1]&&d2+1>n2)n2=d2+1;d1=n1;d2=n2;if(d1>ans)ans=d1;if(d2>ans)ans=d2;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'longest-non-decreasing-subarray-from-two-arrays', title: 'Longest Non-decreasing Subarray From Two Arrays',
    description: 'Choose nums3[i] = nums1[i] or nums2[i] to maximize the length of the longest non-decreasing subarray of nums3.',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]>=b[i-1]', 'False'),
      java: rs.java.replace('a[i]>=b[i-1]', 'false'),
      cpp: rs.cpp.replace('a[i]>=b[i-1]', 'false'),
      c: rs.c.replace('a[i]>=b[i-1]', '0'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['[2, 3] -> length 2.', '[1, 2, 3, 4] -> length 4.'],
  }));
}

// 2. longest-palindromic-subsequence-ii
{
  const solve = (s) => {
    const n = s.length;
    const dp = Array.from({ length: n }, () => Array.from({ length: n }, () => Array(26).fill(0)));
    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len <= n; i++) {
        const j = i + len - 1;
        for (let c = 0; c < 26; c++) {
          if (s.charCodeAt(i) - 97 === c && s.charCodeAt(j) - 97 === c) {
            let best = 2;
            if (i + 1 <= j - 1) for (let k = 0; k < 26; k++) if (k !== c) best = Math.max(best, dp[i + 1][j - 1][k] + 2);
            dp[i][j][c] = best;
          } else {
            dp[i][j][c] = Math.max(dp[i + 1][j][c], dp[i][j - 1][c]);
          }
        }
      }
    }
    return String(Math.max(0, ...dp[0][n - 1]));
  };
  const cases = ['bbabab', 'dcbccacdb', 'a'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => 'abcd'[rnd(4)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s)\ndp=[[[0]*26 for _ in range(n)] for _ in range(n)]\nfor l in range(2,n+1):\n    for i in range(n-l+1):\n        j=i+l-1\n        for c in range(26):\n            if ord(s[i])-97==c and ord(s[j])-97==c:\n                dp[i][j][c]=2+(max((dp[i+1][j-1][k] for k in range(26) if k!=c),default=0) if i+1<=j-1 else 0)\n            else:dp[i][j][c]=max(dp[i+1][j][c],dp[i][j-1][c])\nprint(max(dp[0][n-1]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length();int[][][]dp=new int[n][n][26];for(int l=2;l<=n;l++)for(int i=0;i+l<=n;i++){int j=i+l-1;for(int c=0;c<26;c++){if(s.charAt(i)-'a'==c&&s.charAt(j)-'a'==c){int mx=0;if(i+1<=j-1)for(int k=0;k<26;k++)if(k!=c)mx=Math.max(mx,dp[i+1][j-1][k]);dp[i][j][c]=mx+2;}else dp[i][j][c]=Math.max(dp[i+1][j][c],dp[i][j-1][c]);}}int ans=0;for(int c=0;c<26;c++)ans=Math.max(ans,dp[0][n-1][c]);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint dp[255][255][26];\nint main(){string s;if(!(cin>>s))return 0;int n=s.size();for(int l=2;l<=n;l++)for(int i=0;i+l<=n;i++){int j=i+l-1;for(int c=0;c<26;c++){if(s[i]-'a'==c&&s[j]-'a'==c){int mx=0;if(i+1<=j-1)for(int k=0;k<26;k++)if(k!=c)mx=max(mx,dp[i+1][j-1][k]);dp[i][j][c]=mx+2;}else dp[i][j][c]=max(dp[i+1][j][c],dp[i][j-1][c]);}}int ans=0;for(int c=0;c<26;c++)ans=max(ans,dp[0][n-1][c]);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint dp[255][255][26];\nint main(void){char s[255];if(scanf("%250s",s)!=1)return 0;int n=strlen(s);for(int l=2;l<=n;l++)for(int i=0;i+l<=n;i++){int j=i+l-1;for(int c=0;c<26;c++){if(s[i]-'a'==c&&s[j]-'a'==c){int mx=0;if(i+1<=j-1)for(int k=0;k<26;k++)if(k!=c&&dp[i+1][j-1][k]>mx)mx=dp[i+1][j-1][k];dp[i][j][c]=mx+2;}else{int a=dp[i+1][j][c],b=dp[i][j-1][c];dp[i][j][c]=a>b?a:b;}}}int ans=0;for(int c=0;c<26;c++)if(dp[0][n-1][c]>ans)ans=dp[0][n-1][c];printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'longest-palindromic-subsequence-ii', title: 'Longest Palindromic Subsequence II',
    description: 'Return the length of the longest good palindromic subsequence of s (even length, no two adjacent equal characters except the two middle ones).',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 250',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if k!=c', 'if True'),
      java: rs.java.replace('if(k!=c)', 'if(true)'),
      cpp: rs.cpp.replace('if(k!=c)', 'if(true)'),
      c: rs.c.replace('if(k!=c&&', 'if('),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['baab -> length 4.', 'bdccdb -> length 4.'],
  }));
}

// 3. longest-repeating-substring
{
  const solve = (s) => {
    const n = s.length;
    for (let len = n - 1; len >= 1; len--) {
      const seen = new Set();
      for (let i = 0; i + len <= n; i++) {
        const sub = s.slice(i, i + len);
        if (seen.has(sub)) return String(len);
        seen.add(sub);
      }
    }
    return '0';
  };
  const cases = ['abcd', 'abbaba', 'aabcaabdaab', 'aaaaa'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(12) }, () => 'abcd'[rnd(4)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);l,r=1,n-1;ans=0\nwhile l<=r:\n    m=(l+r)//2;seen=set();ok=False\n    for i in range(n-m+1):\n        sub=s[i:i+m]\n        if sub in seen:ok=True;break\n        seen.add(sub)\n    if ok:ans=m;l=m+1\n    else:r=m-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length(),l=1,r=n-1,ans=0;while(l<=r){int m=(l+r)/2;Set<String>seen=new HashSet<>();boolean ok=false;for(int i=0;i+m<=n;i++)if(!seen.add(s.substring(i,i+m))){ok=true;break;}if(ok){ans=m;l=m+1;}else r=m-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int n=s.size(),l=1,r=n-1,ans=0;while(l<=r){int m=(l+r)/2;unordered_set<string>seen;bool ok=0;for(int i=0;i+m<=n;i++)if(!seen.insert(s.substr(i,m)).second){ok=1;break;}if(ok){ans=m;l=m+1;}else r=m-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[2005];\nint main(void){if(scanf("%2000s",s)!=1)return 0;int n=strlen(s),ans=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){int k=0;while(j+k<n&&s[i+k]==s[j+k])k++;if(k>ans)ans=k;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'longest-repeating-substring', title: 'Longest Repeating Substring',
    description: 'Return the length of the longest repeating substring of s, or 0 if none.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 2000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-m+1', 'n-m'),
      java: rs.java.replace('i+m<=n', 'i+m<n'),
      cpp: rs.cpp.replace('i+m<=n', 'i+m<n'),
      c: rs.c.replace('j+k<n', 'j+k+1<n'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['No repeating substring -> 0.', 'ab / ba -> length 2.'],
  }));
}

// 4. longest-square-streak-in-an-array
{
  const solve = (a) => {
    const s = new Set(a);
    let best = -1;
    for (const x of s) {
      let cur = x, len = 1;
      while (cur <= 100000 && s.has(cur * cur)) { cur = cur * cur; len++; }
      if (len >= 2 && len > best) best = len;
    }
    return String(best);
  };
  const cases = [[4, 3, 6, 16, 8, 2], [2, 3, 5, 6, 7], [2, 4, 16, 256]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => 2 + rnd(25)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ns=set(d[1:1+d[0]]);best=-1\nfor x in s:\n    c=x;l=1\n    while c*c in s:c*=c;l+=1\n    if l>=2 and l>best:best=l\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Set<Long>s=new HashSet<>();for(int i=0;i<n;i++)s.add(sc.nextLong());int best=-1;for(long x:s){long c=x;int l=1;while(c<=100000&&s.contains(c*c)){c*=c;l++;}if(l>=2)best=Math.max(best,l);}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_set<long long>s;for(int i=0;i<n;i++){long long x;cin>>x;s.insert(x);}int best=-1;for(long long x:s){long long c=x;int l=1;while(c<=100000&&s.count(c*c)){c*=c;l++;}if(l>=2)best=max(best,l);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar has[100005];int a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);has[a[i]]=1;}int best=-1;for(int i=0;i<n;i++){long long c=a[i];int l=1;while(c*c<=100000&&has[c*c]){c*=c;l++;}if(l>=2&&l>best)best=l;}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'longest-square-streak-in-an-array', title: 'Longest Square Streak in an Array',
    description: 'Return the length (>= 2) of the longest square streak (subsequence where each next element is the square of the previous), or -1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 10^5\n2 <= nums[i] <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('l>=2', 'l>=1'),
      java: rs.java.replace('l>=2', 'l>=1'),
      cpp: rs.cpp.replace('l>=2', 'l>=1'),
      c: rs.c.replace('l>=2', 'l>=1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[2, 4, 16] -> 3.', 'No square streak -> -1.'],
  }));
}

// 5. longest-subarray-of-1s-after-deleting-one-element
{
  const solve = (a) => {
    let l = 0, z = 0, ans = 0;
    for (let r = 0; r < a.length; r++) {
      if (a[r] === 0) z++;
      while (z > 1) { if (a[l] === 0) z--; l++; }
      ans = Math.max(ans, r - l);
    }
    return String(ans);
  };
  const cases = [[1, 1, 0, 1], [0, 1, 1, 1, 0, 1, 1, 0, 1], [1, 1, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(2)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];l=z=ans=0\nfor r,x in enumerate(a):\n    z+=(x==0)\n    while z>1:z-=(a[l]==0);l+=1\n    ans=max(ans,r-l)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int l=0,zr=0,ans=0;for(int r=0;r<n;r++){if(a[r]==0)zr++;while(zr>1){if(a[l++]==0)zr--;}ans=Math.max(ans,r-l);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int l=0,zr=0,ans=0;for(int r=0;r<n;r++){if(a[r]==0)zr++;while(zr>1){if(a[l++]==0)zr--;}ans=max(ans,r-l);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int l=0,zr=0,ans=0;for(int r=0;r<n;r++){if(a[r]==0)zr++;while(zr>1){if(a[l++]==0)zr--;}if(r-l>ans)ans=r-l;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'longest-subarray-of-1s-after-deleting-one-element', title: 'Longest Subarray of 1s After Deleting One Element',
    description: 'Delete exactly one element from binary array nums and return the length of the longest subarray of 1s.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r-l', 'r-l+1'),
      java: rs.java.replace('r-l', 'r-l+1'),
      cpp: rs.cpp.replace('r-l', 'r-l+1'),
      c: rs.c.replaceAll('r-l', 'r-l+1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Delete 0 -> 3.', 'Must delete one 1 -> 2.'],
  }));
}

// 6. longest-subarray-with-maximum-bitwise-and
{
  const solve = (a) => {
    const mx = Math.max(...a);
    let cur = 0, ans = 0;
    for (const x of a) {
      if (x === mx) { cur++; if (cur > ans) ans = cur; }
      else cur = 0;
    }
    return String(ans);
  };
  const cases = [[1, 2, 3, 3, 2, 2], [1, 2, 3, 4], [5, 5, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(6)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mx=max(a);c=ans=0\nfor x in a:\n    if x==mx:c+=1;ans=max(ans,c)\n    else:c=0\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int mx=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();mx=Math.max(mx,a[i]);}int c=0,ans=0;for(int x:a){if(x==mx)ans=Math.max(ans,++c);else c=0;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mx=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];mx=max(mx,a[i]);}int c=0,ans=0;for(int x:a){if(x==mx)ans=max(ans,++c);else c=0;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]>mx)mx=a[i];}int c=0,ans=0;for(int i=0;i<n;i++){if(a[i]==mx){if(++c>ans)ans=c;}else c=0;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'longest-subarray-with-maximum-bitwise-and', title: 'Longest Subarray With Maximum Bitwise AND',
    description: 'Return the length of the longest subarray achieving the maximum possible bitwise AND in nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('else:c=0', 'else:pass'),
      java: rs.java.replace('else c=0;', ''),
      cpp: rs.cpp.replace('else c=0;', ''),
      c: rs.c.replace('else c=0;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[3, 3] has max AND 3 -> length 2.', '[4] has max AND 4 -> length 1.'],
  }));
}

// 7. longest-substring-of-one-repeating-character
{
  const solve = (s, qcs, qis) => {
    const a = s.split(''), out = [];
    for (let k = 0; k < qis.length; k++) {
      a[qis[k]] = qcs[k];
      let cur = 1, best = 1;
      for (let i = 1; i < a.length; i++) {
        if (a[i] === a[i - 1]) { cur++; if (cur > best) best = cur; }
        else cur = 1;
      }
      out.push(best);
    }
    return out.join(' ');
  };
  const cases = [['babacc', 'bcb', [1, 3, 3]], ['abyzz', 'aa', [2, 1]]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(10), q = 2 + rnd(5);
    cases.push([
      Array.from({ length: n }, () => 'abc'[rnd(3)]).join(''),
      Array.from({ length: q }, () => 'abc'[rnd(3)]).join(''),
      Array.from({ length: q }, () => rnd(n)),
    ]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=list(d[0]);qcs=d[1];q=int(d[2]);qis=list(map(int,d[3:3+q]));n=len(s)\nsz=1\nwhile sz<n:sz*=2\npre=[0]*(2*sz);suf=[0]*(2*sz);mx=[0]*(2*sz);lc=['']*(2*sz);rc=['']*(2*sz);ln=[0]*(2*sz)\ndef pull(u):\n    L,R=2*u,2*u+1;ln[u]=ln[L]+ln[R];lc[u]=lc[L];rc[u]=rc[R]\n    pre[u]=pre[L]+(pre[R] if pre[L]==ln[L] and rc[L]==lc[R] else 0)\n    suf[u]=suf[R]+(suf[L] if suf[R]==ln[R] and rc[L]==lc[R] else 0)\n    mx[u]=max(mx[L],mx[R],suf[L]+pre[R] if rc[L]==lc[R] else 0)\nfor i,c in enumerate(s):u=sz+i;pre[u]=suf[u]=mx[u]=ln[u]=1;lc[u]=rc[u]=c\nfor u in range(sz-1,0,-1):pull(u)\no=[]\nfor i in range(q):\n    u=sz+qis[i];lc[u]=rc[u]=qcs[i];u>>=1\n    while u:pull(u);u>>=1\n    o.append(str(mx[1]))\nprint(' '.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int[]pre,suf,mx,ln;static char[]lc,rc;\n    static void pull(int u){int L=2*u,R=2*u+1;ln[u]=ln[L]+ln[R];lc[u]=lc[L];rc[u]=rc[R];boolean eq=rc[L]==lc[R];pre[u]=pre[L]+(eq&&pre[L]==ln[L]?pre[R]:0);suf[u]=suf[R]+(eq&&suf[R]==ln[R]?suf[L]:0);mx[u]=Math.max(Math.max(mx[L],mx[R]),eq?suf[L]+pre[R]:0);}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),qcs=sc.next();int q=sc.nextInt(),n=s.length(),sz=1;while(sz<n)sz*=2;pre=new int[2*sz];suf=new int[2*sz];mx=new int[2*sz];ln=new int[2*sz];lc=new char[2*sz];rc=new char[2*sz];for(int i=0;i<n;i++){int u=sz+i;pre[u]=suf[u]=mx[u]=ln[u]=1;lc[u]=rc[u]=s.charAt(i);}for(int u=sz-1;u>=1;u--)pull(u);StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int idx=sc.nextInt();int u=sz+idx;lc[u]=rc[u]=qcs.charAt(i);for(u>>=1;u>=1;u>>=1)pull(u);if(i>0)sb.append(' ');sb.append(mx[1]);}System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string s,qcs;int q;if(!(cin>>s>>qcs>>q))return 0;int n=s.size(),sz=1;while(sz<n)sz*=2;vector<int>pre(2*sz,0),suf(2*sz,0),mx(2*sz,0),ln(2*sz,0);vector<char>lc(2*sz,0),rc(2*sz,0);auto pull=[&](int u){int L=2*u,R=2*u+1;ln[u]=ln[L]+ln[R];lc[u]=lc[L];rc[u]=rc[R];bool eq=(rc[L]&&rc[L]==lc[R]);pre[u]=pre[L]+(eq&&pre[L]==ln[L]?pre[R]:0);suf[u]=suf[R]+(eq&&suf[R]==ln[R]?suf[L]:0);mx[u]=max({mx[L],mx[R],eq?suf[L]+pre[R]:0});};for(int i=0;i<n;i++){int u=sz+i;pre[u]=suf[u]=mx[u]=ln[u]=1;lc[u]=rc[u]=s[i];}for(int u=sz-1;u>=1;u--)pull(u);for(int i=0;i<q;i++){int idx;cin>>idx;int u=sz+idx;lc[u]=rc[u]=qcs[i];for(u>>=1;u>=1;u>>=1)pull(u);if(i)cout<<' ';cout<<mx[1];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005],qcs[100005],lc[270005],rc[270005];int pre[270005],suf[270005],mx[270005],ln[270005];\nvoid pull(int u){int L=2*u,R=2*u+1;ln[u]=ln[L]+ln[R];lc[u]=lc[L];rc[u]=rc[R];int eq=(rc[L]&&rc[L]==lc[R]);pre[u]=pre[L]+(eq&&pre[L]==ln[L]?pre[R]:0);suf[u]=suf[R]+(eq&&suf[R]==ln[R]?suf[L]:0);int m=mx[L]>mx[R]?mx[L]:mx[R];if(eq&&suf[L]+pre[R]>m)m=suf[L]+pre[R];mx[u]=m;}\nint main(void){int q;if(scanf("%100000s%100000s%d",s,qcs,&q)!=3)return 0;int n=strlen(s),sz=1;while(sz<n)sz*=2;for(int i=0;i<n;i++){int u=sz+i;pre[u]=suf[u]=mx[u]=ln[u]=1;lc[u]=rc[u]=s[i];}for(int u=sz-1;u>=1;u--)pull(u);for(int i=0;i<q;i++){int idx;scanf("%d",&idx);int u=sz+idx;lc[u]=rc[u]=qcs[i];for(u>>=1;u>=1;u>>=1)pull(u);if(i)putchar(32);printf("%d",mx[1]);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'longest-substring-of-one-repeating-character', title: 'Longest Substring of One Repeating Character',
    description: 'Process k character-replacement queries on s and after each query return the length of the longest single-character substring.',
    inputFormat: 'Line 1: s. Line 2: queryCharacters. Line 3: k. Line 4: queryIndices.', outputFormat: 'k space-separated integers.', constraints: '1 <= s.length, k <= 10^5',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.segment-tree', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('suf[L]+pre[R]', '0'),
      java: rs.java.replace('suf[L]+pre[R]', '0'),
      cpp: rs.cpp.replace('suf[L]+pre[R]', '0'),
      c: rs.c.replace('suf[L]+pre[R]', '0'),
    },
    pairs: cases, makeCase: ([s, qc, qi]) => ({ input: `${s}\n${qc}\n${qi.length}\n${qi.join(' ')}\n`, output: solve(s, qc, qi) }),
    explanations: ['babacc -> bbbacc (3), bbbccc (3), bbbccc (3).', 'abyzz -> 2, 3.'],
  }));
}

// 8. longest-turbulent-subarray
{
  const solve = (a) => {
    let up = 1, dn = 1, ans = 1;
    for (let i = 1; i < a.length; i++) {
      if (a[i] > a[i - 1]) { up = dn + 1; dn = 1; }
      else if (a[i] < a[i - 1]) { dn = up + 1; up = 1; }
      else { up = 1; dn = 1; }
      ans = Math.max(ans, up, dn);
    }
    return String(ans);
  };
  const cases = [[9, 4, 2, 10, 7, 8, 8, 1, 9], [4, 8, 12, 16], [100]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];u=dn=ans=1\nfor i in range(1,len(a)):\n    if a[i]>a[i-1]:u,dn=dn+1,1\n    elif a[i]<a[i-1]:dn,u=u+1,1\n    else:u=dn=1\n    ans=max(ans,u,dn)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int u=1,d=1,ans=1;for(int i=1;i<n;i++){if(a[i]>a[i-1]){u=d+1;d=1;}else if(a[i]<a[i-1]){d=u+1;u=1;}else{u=1;d=1;}ans=Math.max(ans,Math.max(u,d));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int u=1,d=1,ans=1;for(int i=1;i<n;i++){if(a[i]>a[i-1]){u=d+1;d=1;}else if(a[i]<a[i-1]){d=u+1;u=1;}else{u=d=1;}ans=max({ans,u,d});}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[40005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int u=1,d=1,ans=1;for(int i=1;i<n;i++){if(a[i]>a[i-1]){u=d+1;d=1;}else if(a[i]<a[i-1]){d=u+1;u=1;}else{u=d=1;}if(u>ans)ans=u;if(d>ans)ans=d;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'longest-turbulent-subarray', title: 'Longest Turbulent Subarray',
    description: 'Return the length of a maximum size turbulent subarray (alternating < and > comparisons) of arr.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 4 * 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('u,dn=dn+1,1', 'u,dn=u+1,1'),
      java: rs.java.replace('u=d+1;d=1;', 'u=u+1;d=1;'),
      cpp: rs.cpp.replace('u=d+1;d=1;', 'u=u+1;d=1;'),
      c: rs.c.replace('u=d+1;d=1;', 'u=u+1;d=1;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[4,2,10,7,8] -> length 5.', 'Strictly increasing -> length 2.'],
  }));
}

// 9. longest-valid-parentheses
{
  const solve = (s) => {
    const st = [-1];
    let ans = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') st.push(i);
      else {
        st.pop();
        if (!st.length) st.push(i);
        else ans = Math.max(ans, i - st[st.length - 1]);
      }
    }
    return String(ans);
  };
  const cases = ['(()', ')()())', '()(())', ')('];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => '()'[rnd(2)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();st=[-1];ans=0\nfor i,c in enumerate(s):\n    if c=='(':st.append(i)\n    else:\n        st.pop()\n        if not st:st.append(i)\n        else:ans=max(ans,i-st[-1])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]st=new int[s.length()+1];int top=0,ans=0;st[top++]=-1;for(int i=0;i<s.length();i++){if(s.charAt(i)=='(')st[top++]=i;else{top--;if(top==0)st[top++]=i;else ans=Math.max(ans,i-st[top-1]);}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;vector<int>st={-1};int ans=0;for(int i=0;i<(int)s.size();i++){if(s[i]=='(')st.push_back(i);else{st.pop_back();if(st.empty())st.push_back(i);else ans=max(ans,i-st.back());}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[30005];int st[30005];\nint main(void){if(scanf("%30000s",s)!=1)return 0;int top=0,ans=0;st[top++]=-1;for(int i=0;s[i];i++){if(s[i]=='(')st[top++]=i;else{top--;if(top==0)st[top++]=i;else if(i-st[top-1]>ans)ans=i-st[top-1];}}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'longest-valid-parentheses', title: 'Longest Valid Parentheses',
    description: 'Return the length of the longest valid (well-formed) parentheses substring.',
    inputFormat: 'Single string s of ( and ).', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 3 * 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i-st[-1]', '2'),
      java: rs.java.replace('i-st[top-1]', '2'),
      cpp: rs.cpp.replace('i-st.back()', '2'),
      c: rs.c.replace('i-st[top-1]', '2'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['() -> 2.', '()() -> 4.'],
  }));
}

// 10. loud-and-rich
{
  const solve = (richer, q) => {
    const n = q.length, adj = Array.from({ length: n }, () => []);
    for (const [a, b] of richer) adj[b].push(a);
    const ans = Array(n).fill(-1);
    const dfs = (u) => {
      if (ans[u] !== -1) return ans[u];
      ans[u] = u;
      for (const v of adj[u]) {
        const cand = dfs(v);
        if (q[cand] < q[ans[u]]) ans[u] = cand;
      }
      return ans[u];
    };
    for (let i = 0; i < n; i++) dfs(i);
    return ans.join(' ');
  };
  const cases = [[[[1, 0], [2, 1], [3, 1], [3, 7], [4, 3], [5, 3], [6, 3]], [3, 2, 5, 4, 6, 1, 7, 0]], [[], [0]]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(6), perm = Array.from({ length: n }, (_, k) => k).sort(() => rnd(3) - 1);
    const q = Array.from({ length: n }, (_, k) => k).sort(() => rnd(3) - 1);
    const es = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (rnd(2)) es.push([perm[a], perm[b]]);
    cases.push([es, q]);
  }
  const rs = {
    python: `import sys\nsys.setrecursionlimit(10000)\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];p=2;n=d[2+2*m];q=d[3+2*m:3+2*m+n];adj=[[] for _ in range(n)]\nfor _ in range(m):adj[d[p+1]].append(d[p]);p+=2\nans=[-1]*n\ndef dfs(u):\n    if ans[u]!=-1:return ans[u]\n    ans[u]=u\n    for v in adj[u]:\n        c=dfs(v)\n        if q[c]<q[ans[u]]:ans[u]=c\n    return ans[u]\nprint(' '.join(str(dfs(i)) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static List<Integer>[]adj;static int[]q,ans;\n    static int dfs(int u){if(ans[u]!=-1)return ans[u];ans[u]=u;for(int v:adj[u]){int c=dfs(v);if(q[c]<q[ans[u]])ans[u]=c;}return ans[u];}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();sc.nextInt();int[][]es=new int[m][2];for(int i=0;i<m;i++){es[i][0]=sc.nextInt();es[i][1]=sc.nextInt();}int n=sc.nextInt();q=new int[n];ans=new int[n];adj=new List[n];for(int i=0;i<n;i++){q[i]=sc.nextInt();ans[i]=-1;adj[i]=new ArrayList<>();}for(var e:es)adj[e[1]].add(e[0]);StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(dfs(i));}System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<vector<int>>adj;vector<int>q,ans;\nint dfs(int u){if(ans[u]!=-1)return ans[u];ans[u]=u;for(int v:adj[u]){int c=dfs(v);if(q[c]<q[ans[u]])ans[u]=c;}return ans[u];}\nint main(){int m,col;if(!(cin>>m>>col))return 0;vector<pair<int,int>>es(m);for(int i=0;i<m;i++)cin>>es[i].first>>es[i].second;int n;cin>>n;q.resize(n);ans.assign(n,-1);adj.resize(n);for(int i=0;i<n;i++)cin>>q[i];for(auto&e:es)adj[e.second].push_back(e.first);for(int i=0;i<n;i++){if(i)cout<<' ';cout<<dfs(i);}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint head[505],to[125005],nxt[125005],eu[125005],ev[125005],q[505],ans[505],ec=0;\nint dfs(int u){if(ans[u]!=-1)return ans[u];ans[u]=u;for(int e=head[u];e!=-1;e=nxt[e]){int c=dfs(to[e]);if(q[c]<q[ans[u]])ans[u]=c;}return ans[u];}\nint main(void){int m,col;if(scanf("%d%d",&m,&col)!=2)return 0;for(int i=0;i<m;i++)scanf("%d%d",eu+i,ev+i);int n;scanf("%d",&n);for(int i=0;i<n;i++){scanf("%d",q+i);head[i]=-1;ans[i]=-1;}for(int i=0;i<m;i++){int u=ev[i],v=eu[i];to[ec]=v;nxt[ec]=head[u];head[u]=ec++;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",dfs(i));}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'loud-and-rich', title: 'Loud and Rich',
    description: 'For each person x, return the least quiet person among all people known to have >= as much money as x.',
    inputFormat: 'Line 1: m 2. Next m lines: a b. Next: n. Next: quiet.', outputFormat: 'n space-separated integers.', constraints: '1 <= quiet.length <= 500',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('q[c]<q[ans[u]]', 'q[c]>q[ans[u]]'),
      java: rs.java.replace('q[c]<q[ans[u]]', 'q[c]>q[ans[u]]'),
      cpp: rs.cpp.replace('q[c]<q[ans[u]]', 'q[c]>q[ans[u]]'),
      c: rs.c.replace('q[c]<q[ans[u]]', 'q[c]>q[ans[u]]'),
    },
    pairs: cases, makeCase: ([es, q]) => ({ input: `${es.length} 2\n${es.map(x => x.join(' ')).join('\n')}${es.length ? '\n' : ''}${q.length}\n${q.join(' ')}\n`, output: solve(es, q) }),
    explanations: ['[5, 5, 2, 5, 4, 5, 6, 7].', 'Single person -> 0.'],
  }));
}

// 11. make-array-empty
{
  const solve = (a) => {
    const n = a.length, pos = Array.from({ length: n }, (_, i) => i).sort((x, y) => a[x] - a[y]);
    let ans = n;
    for (let i = 1; i < n; i++) if (pos[i] < pos[i - 1]) ans += n - i;
    return String(ans);
  };
  const cases = [[3, 4, -1], [1, 2, 4, 3], [1, 2, 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), s = new Set();
    while (s.size < n) s.add(rnd(40) - 20);
    cases.push([...s]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];pos=sorted(range(n),key=lambda i:a[i]);ans=n\nfor i in range(1,n):\n    if pos[i]<pos[i-1]:ans+=n-i\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];Integer[]p=new Integer[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();p[i]=i;}Arrays.sort(p,Comparator.comparingInt(i->a[i]));long ans=n;for(int i=1;i<n;i++)if(p[i]<p[i-1])ans+=n-i;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),p(n);for(int i=0;i<n;i++){cin>>a[i];p[i]=i;}sort(p.begin(),p.end(),[&](int x,int y){return a[x]<a[y];});long long ans=n;for(int i=1;i<n;i++)if(p[i]<p[i-1])ans+=n-i;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],p[100005];\nint cmp(const void*x,const void*y){return a[*(int*)x]-a[*(int*)y];}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);p[i]=i;}qsort(p,n,sizeof(int),cmp);long long ans=n;for(int i=1;i<n;i++)if(p[i]<p[i-1])ans+=n-i;printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'make-array-empty', title: 'Make Array Empty',
    description: 'Repeatedly remove front if smallest, else rotate front to back. Return total operations to empty distinct array nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.segment-tree', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-i', '1'),
      java: rs.java.replace('n-i', '1'),
      cpp: rs.cpp.replace('n-i', '1'),
      c: rs.c.replace('n-i', '1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['5 operations.', '5 operations.'],
  }));
}

// 12. make-array-non-decreasing-or-non-increasing
{
  const cost = (a) => {
    const pq = [];
    let ans = 0n;
    for (const x of a) {
      pq.push(x);
      pq.sort((u, v) => v - u);
      if (pq[0] > x) { ans += BigInt(pq[0] - x); pq.shift(); pq.push(x); }
    }
    return ans;
  };
  const solve = (a) => {
    const c1 = cost(a), c2 = cost([...a].reverse());
    return String(c1 < c2 ? c1 : c2);
  };
  const cases = [[3, 2, 4, 5, 0], [2, 2, 3, 4], [0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(30)));
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\ndef f(arr):\n    h=[];ans=0\n    for x in arr:\n        heapq.heappush(h,-x)\n        if -h[0]>x:ans+=-h[0]-x;heapq.heapreplace(h,-x)\n    return ans\nprint(min(f(a),f(a[::-1])))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static long f(int[]a,boolean rev){PriorityQueue<Integer>pq=new PriorityQueue<>(Collections.reverseOrder());long ans=0;int n=a.length;for(int i=0;i<n;i++){int x=a[rev?n-1-i:i];pq.add(x);if(pq.peek()>x){ans+=pq.poll()-x;pq.add(x);}}return ans;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();System.out.println(Math.min(f(a,false),f(a,true)));}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nlong long f(const vector<int>&a,bool rev){priority_queue<int>pq;long long ans=0;int n=a.size();for(int i=0;i<n;i++){int x=a[rev?n-1-i:i];pq.push(x);if(pq.top()>x){ans+=pq.top()-x;pq.pop();pq.push(x);}}return ans;}\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cout<<min(f(a,false),f(a,true))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],hp[1005];\nvoid push(int*sz,int v){int i=(*sz)++;while(i>0){int p=(i-1)/2;if(hp[p]>=v)break;hp[i]=hp[p];i=p;}hp[i]=v;}\nint pop(int*sz){int r=hp[0],v=hp[--(*sz)],i=0;while(2*i+1<*sz){int c=2*i+1;if(c+1<*sz&&hp[c+1]>hp[c])c++;if(v>=hp[c])break;hp[i]=hp[c];i=c;}hp[i]=v;return r;}\nlong long f(int n,int rev){int sz=0;long long ans=0;for(int i=0;i<n;i++){int x=a[rev?n-1-i:i];push(&sz,x);if(hp[0]>x){ans+=pop(&sz)-x;push(&sz,x);}}return ans;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);long long x=f(n,0),y=f(n,1);printf("%lld\\n",x<y?x:y);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'make-array-non-decreasing-or-non-increasing', title: 'Make Array Non-decreasing or Non-increasing',
    description: 'Return minimum +1/-1 operations to make nums either non-decreasing or non-increasing.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(f(a),f(a[::-1]))', 'f(a)'),
      java: rs.java.replace('Math.min(f(a,false),f(a,true))', 'f(a,false)'),
      cpp: rs.cpp.replace('min(f(a,false),f(a,true))', 'f(a,false)'),
      c: rs.c.replace('x<y?x:y', 'x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['4 operations to [3,3,4,5,5] or [4,4,4,4,0].', 'Already non-decreasing -> 0.'],
  }));
}

// 13. make-array-strictly-increasing
{
  const solve = (a1, a2) => {
    const b = [...new Set(a2)].sort((x, y) => x - y);
    let dp = new Map([[-1, 0]]);
    for (const x of a1) {
      const ndp = new Map();
      const setMin = (k, v) => { if (!ndp.has(k) || v < ndp.get(k)) ndp.set(k, v); };
      for (const [prev, ops] of dp.entries()) {
        if (x > prev) setMin(x, ops);
        let l = 0, r = b.length;
        while (l < r) { const m = (l + r) >> 1; if (b[m] <= prev) l = m + 1; else r = m; }
        if (l < b.length) setMin(b[l], ops + 1);
      }
      dp = ndp;
      if (!dp.size) return '-1';
    }
    return String(Math.min(...dp.values()));
  };
  const cases = [[[1, 5, 3, 6, 7], [1, 3, 2, 4]], [[1, 5, 3, 6, 7], [4, 3, 1]], [[1, 5, 3, 6, 7], [1, 6, 3, 3]]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(6) }, () => rnd(15)), Array.from({ length: 2 + rnd(6) }, () => rnd(15))]);
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=sorted(set(d[2+n:2+n+d[1+n]]))\ndp={-1:0}\nfor x in a:\n    ndp={}\n    for p,ops in dp.items():\n        if x>p and (x not in ndp or ops<ndp[x]):ndp[x]=ops\n        i=bisect.bisect_right(b,p)\n        if i<len(b) and (b[i] not in ndp or ops+1<ndp[b[i]]):ndp[b[i]]=ops+1\n    dp=ndp\nprint(min(dp.values()) if dp else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int m=sc.nextInt();TreeSet<Integer>ts=new TreeSet<>();for(int i=0;i<m;i++)ts.add(sc.nextInt());Map<Integer,Integer>dp=new HashMap<>();dp.put(-1,0);for(int x:a){Map<Integer,Integer>ndp=new HashMap<>();for(var e:dp.entrySet()){int p=e.getKey(),ops=e.getValue();if(x>p)ndp.merge(x,ops,Math::min);Integer hi=ts.higher(p);if(hi!=null)ndp.merge(hi,ops+1,Math::min);}dp=ndp;}int ans=Integer.MAX_VALUE;for(int v:dp.values())ans=Math.min(ans,v);System.out.println(dp.isEmpty()?-1:ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<int>b(m);for(int i=0;i<m;i++)cin>>b[i];sort(b.begin(),b.end());b.erase(unique(b.begin(),b.end()),b.end());unordered_map<int,int>dp;dp[-1]=0;for(int x:a){unordered_map<int,int>ndp;for(auto&[p,ops]:dp){if(x>p)ndp[x]=ndp.count(x)?min(ndp[x],ops):ops;auto it=upper_bound(b.begin(),b.end(),p);if(it!=b.end())ndp[*it]=ndp.count(*it)?min(ndp[*it],ops+1):ops+1;}dp.swap(ndp);}int ans=1e9;for(auto&[k,v]:dp)ans=min(ans,v);cout<<(dp.empty()?-1:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[2005],b[2005],dp[2005][2005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",b+i);qsort(b,m,sizeof(int),cmp);int u=0;for(int i=0;i<m;i++)if(i==0||b[i]!=b[i-1])b[u++]=b[i];for(int i=0;i<=n;i++)for(int j=0;j<=n;j++)dp[i][j]=1000000000;dp[0][0]=-1;for(int i=0;i<n;i++)for(int j=0;j<=i;j++)if(dp[i][j]<1000000000){int p=dp[i][j];if(a[i]>p&&a[i]<dp[i+1][j])dp[i+1][j]=a[i];int l=0,r=u;while(l<r){int mid=(l+r)/2;if(b[mid]<=p)l=mid+1;else r=mid;}if(l<u&&b[l]<dp[i+1][j+1])dp[i+1][j+1]=b[l];}for(int j=0;j<=n;j++)if(dp[n][j]<1000000000){printf("%d\\n",j);return 0;}puts("-1");return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'make-array-strictly-increasing', title: 'Make Array Strictly Increasing',
    description: 'Return minimum replacements of elements in arr1 with elements from arr2 to make arr1 strictly increasing, or -1.',
    inputFormat: '4 lines: n, arr1, m, arr2.', outputFormat: 'Single integer.', constraints: '1 <= arr1.length, arr2.length <= 2000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x>p', 'x>=p'),
      java: rs.java.replace('x>p', 'x>=p'),
      cpp: rs.cpp.replace('x>p', 'x>=p'),
      c: rs.c.replace('a[i]>p', 'a[i]>=p'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Replace 5 with 2 -> 1 operation.', '2 operations.'],
  }));
}

// 14. make-lexicographically-smallest-array-by-swapping-elements
{
  const solve = (a, lim) => {
    const n = a.length, idx = Array.from({ length: n }, (_, i) => i).sort((x, y) => a[x] - a[y]);
    const out = Array(n);
    for (let i = 0; i < n;) {
      let j = i + 1;
      while (j < n && a[idx[j]] - a[idx[j - 1]] <= lim) j++;
      const pos = idx.slice(i, j).sort((x, y) => x - y);
      for (let k = 0; k < pos.length; k++) out[pos[k]] = a[idx[i + k]];
      i = j;
    }
    return out.join(' ');
  };
  const cases = [[[1, 5, 3, 9, 8], 2], [[1, 7, 6, 18, 2, 1], 3], [[1, 7, 28, 19, 10], 3]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(10) }, () => 1 + rnd(20)), 1 + rnd(5)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];lim=d[1+n];idx=sorted(range(n),key=lambda i:a[i]);o=[0]*n;i=0\nwhile i<n:\n    j=i+1\n    while j<n and a[idx[j]]-a[idx[j-1]]<=lim:j+=1\n    for p,k in zip(sorted(idx[i:j]),range(i,j)):o[p]=a[idx[k]]\n    i=j\nprint(' '.join(map(str,o)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],o=new int[n];Integer[]idx=new Integer[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();idx[i]=i;}int lim=sc.nextInt();Arrays.sort(idx,Comparator.comparingInt(i->a[i]));for(int i=0;i<n;){int j=i+1;while(j<n&&a[idx[j]]-a[idx[j-1]]<=lim)j++;int[]pos=new int[j-i];for(int k=i;k<j;k++)pos[k-i]=idx[k];Arrays.sort(pos);for(int k=0;k<pos.length;k++)o[pos[k]]=a[idx[i+k]];i=j;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(o[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),idx(n),o(n);for(int i=0;i<n;i++){cin>>a[i];idx[i]=i;}int lim;cin>>lim;sort(idx.begin(),idx.end(),[&](int x,int y){return a[x]<a[y];});for(int i=0;i<n;){int j=i+1;while(j<n&&a[idx[j]]-a[idx[j-1]]<=lim)j++;vector<int>pos(idx.begin()+i,idx.begin()+j);sort(pos.begin(),pos.end());for(int k=0;k<(int)pos.size();k++)o[pos[k]]=a[idx[i+k]];i=j;}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<o[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],idx[100005],pos[100005],o[100005];\nint cmpA(const void*x,const void*y){return a[*(int*)x]-a[*(int*)y];}\nint cmpI(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);idx[i]=i;}int lim;scanf("%d",&lim);qsort(idx,n,sizeof(int),cmpA);for(int i=0;i<n;){int j=i+1;while(j<n&&a[idx[j]]-a[idx[j-1]]<=lim)j++;int m=j-i;for(int k=0;k<m;k++)pos[k]=idx[i+k];qsort(pos,m,sizeof(int),cmpI);for(int k=0;k<m;k++)o[pos[k]]=a[idx[i+k]];i=j;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",o[i]);}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'make-lexicographically-smallest-array-by-swapping-elements', title: 'Make Lexicographically Smallest Array by Swapping Elements',
    description: 'Swap any two elements with |nums[i] - nums[j]| <= limit any number of times to get the lexicographically smallest array.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: limit.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=lim', '<lim'),
      java: rs.java.replace('<=lim', '<lim'),
      cpp: rs.cpp.replace('<=lim', '<lim'),
      c: rs.c.replace('<=lim', '<lim'),
    },
    pairs: cases, makeCase: ([a, lim]) => ({ input: `${a.length}\n${a.join(' ')}\n${lim}\n`, output: solve(a, lim) }),
    explanations: ['[1, 3, 5, 8, 9].', '[1, 6, 7, 18, 1, 2].'],
  }));
}

// 15. making-a-large-island
{
  const solve = (g) => {
    const n = g.length, id = Array.from({ length: n }, () => Array(n).fill(0));
    const sz = [0, 0];
    let cur = 2;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (g[i][j] === 1 && !id[i][j]) {
      const q = [[i, j]]; id[i][j] = cur; let cnt = 0;
      while (q.length) {
        const [r, c] = q.shift(); cnt++;
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] === 1 && !id[nr][nc]) { id[nr][nc] = cur; q.push([nr, nc]); }
        }
      }
      sz[cur++] = cnt;
    }
    let ans = Math.max(0, ...sz);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (g[i][j] === 0) {
      const s = new Set();
      for (const [dr, dc] of dirs) {
        const nr = i + dr, nc = j + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && id[nr][nc] > 0) s.add(id[nr][nc]);
      }
      let tot = 1;
      for (const k of s) tot += sz[k];
      if (tot > ans) ans = tot;
    }
    return String(ans);
  };
  const cases = [[[1, 0], [0, 1]], [[1, 1], [1, 0]], [[1, 1], [1, 1]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(5);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[2+i*n:2+(i+1)*n] for i in range(n)];sz=[0,0];cur=2\nfor i in range(n):\n    for j in range(n):\n        if g[i][j]==1:\n            q=deque([(i,j)]);g[i][j]=cur;cnt=0\n            while q:\n                r,c=q.popleft();cnt+=1\n                for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n                    nr,nc=r+dr,c+dc\n                    if 0<=nr<n and 0<=nc<n and g[nr][nc]==1:g[nr][nc]=cur;q.append((nr,nc))\n            sz.append(cnt);cur+=1\nans=max(sz)\nfor i in range(n):\n    for j in range(n):\n        if g[i][j]==0:\n            s={g[i+dr][j+dc] for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)) if 0<=i+dr<n and 0<=j+dc<n and g[i+dr][j+dc]>1}\n            ans=max(ans,1+sum(sz[k] for k in s))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]g=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int[]sz=new int[n*n+2];int cur=2,ans=0;int[][]ds={{1,0},{-1,0},{0,1},{0,-1}};Queue<int[]>q=new ArrayDeque<>();for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(g[i][j]==1){g[i][j]=cur;q.add(new int[]{i,j});int cnt=0;while(!q.isEmpty()){var p=q.poll();cnt++;for(var d:ds){int nr=p[0]+d[0],nc=p[1]+d[1];if(nr>=0&&nr<n&&nc>=0&&nc<n&&g[nr][nc]==1){g[nr][nc]=cur;q.add(new int[]{nr,nc});}}}sz[cur++]=cnt;ans=Math.max(ans,cnt);}for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(g[i][j]==0){Set<Integer>s=new HashSet<>();for(var d:ds){int nr=i+d[0],nc=j+d[1];if(nr>=0&&nr<n&&nc>=0&&nc<n&&g[nr][nc]>1)s.add(g[nr][nc]);}int tot=1;for(int k:s)tot+=sz[k];ans=Math.max(ans,tot);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<vector<int>>g(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)cin>>g[i][j];vector<int>sz(n*n+2,0);int cur=2,ans=0,ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};queue<pair<int,int>>q;for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(g[i][j]==1){g[i][j]=cur;q.push({i,j});int cnt=0;while(!q.empty()){auto[r,c]=q.front();q.pop();cnt++;for(auto&d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<n&&nc>=0&&nc<n&&g[nr][nc]==1){g[nr][nc]=cur;q.push({nr,nc});}}}sz[cur++]=cnt;ans=max(ans,cnt);}for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(g[i][j]==0){int seen[4]={},sn=0,tot=1;for(auto&d:ds){int nr=i+d[0],nc=j+d[1];if(nr>=0&&nr<n&&nc>=0&&nc<n&&g[nr][nc]>1){int k=g[nr][nc],dup=0;for(int t=0;t<sn;t++)if(seen[t]==k)dup=1;if(!dup){seen[sn++]=k;tot+=sz[k];}}}ans=max(ans,tot);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[505][505],sz[250005],qr[250005],qc[250005];\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);int cur=2,ans=0,dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(g[i][j]==1){int h=0,t=0;g[i][j]=cur;qr[t]=i;qc[t++]=j;while(h<t){int r=qr[h],c=qc[h++];for(int d=0;d<4;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n&&g[nr][nc]==1){g[nr][nc]=cur;qr[t]=nr;qc[t++]=nc;}}}sz[cur++]=t;if(t>ans)ans=t;}for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(g[i][j]==0){int seen[4]={},sn=0,tot=1;for(int d=0;d<4;d++){int nr=i+dr[d],nc=j+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n&&g[nr][nc]>1){int k=g[nr][nc],dup=0;for(int t=0;t<sn;t++)if(seen[t]==k)dup=1;if(!dup){seen[sn++]=k;tot+=sz[k];}}}if(tot>ans)ans=tot;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'making-a-large-island', title: 'Making A Large Island',
    description: 'Change at most one 0 to 1 in an n x n binary grid to maximize the size of the largest 4-connected island.',
    inputFormat: 'Line 1: n n. Next n lines: n binary integers.', outputFormat: 'Single integer.', constraints: '1 <= n <= 500',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s={g[i+dr][j+dc]', 's=[g[i+dr][j+dc]').replace('>1}', '>1]'),
      java: rs.java.replace('Set<Integer>s=new HashSet<>();', 'List<Integer>s=new ArrayList<>();'),
      cpp: rs.cpp.replace('if(!dup){seen[sn++]=k;tot+=sz[k];}', 'tot+=sz[k];'),
      c: rs.c.replace('if(!dup){seen[sn++]=k;tot+=sz[k];}', 'tot+=sz[k];'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Connect both 1s -> 3.', 'Flip remaining 0 -> 4.'],
  }));
}

// 16. matchsticks-to-square
{
  const solve = (a) => {
    const tot = a.reduce((x, y) => x + y, 0);
    if (tot % 4 !== 0 || a.length < 4) return 'false';
    const side = tot / 4, s = [...a].sort((x, y) => y - x);
    if (s[0] > side) return 'false';
    const sides = [0, 0, 0, 0];
    const dfs = (i) => {
      if (i === s.length) return true;
      for (let k = 0; k < 4; k++) {
        if (sides[k] + s[i] > side) continue;
        if (k > 0 && sides[k] === sides[k - 1]) continue;
        sides[k] += s[i];
        if (dfs(i + 1)) return true;
        sides[k] -= s[i];
      }
      return false;
    };
    return dfs(0) ? 'true' : 'false';
  };
  const cases = [[1, 1, 2, 2, 2], [3, 3, 3, 3, 4], [5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 4 + rnd(6) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]],reverse=True);tot=sum(a)\nif tot%4 or len(a)<4 or a[0]>tot//4:print('false');sys.exit(0)\nside=tot//4;sd=[0]*4\ndef dfs(i):\n    if i==len(a):return True\n    for k in range(4):\n        if sd[k]+a[i]>side or (k>0 and sd[k]==sd[k-1]):continue\n        sd[k]+=a[i]\n        if dfs(i+1):return True\n        sd[k]-=a[i]\n    return False\nprint('true' if dfs(0) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int[]a,sd=new int[4];static int side;\n    static boolean dfs(int i){if(i<0)return true;for(int k=0;k<4;k++){if(sd[k]+a[i]>side||(k>0&&sd[k]==sd[k-1]))continue;sd[k]+=a[i];if(dfs(i-1))return true;sd[k]-=a[i];}return false;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),tot=0;a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}Arrays.sort(a);if(tot%4!=0||n<4||a[n-1]>tot/4){System.out.println("false");return;}side=tot/4;System.out.println(dfs(n-1)?"true":"false");}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvector<int>a;int sd[4],side;\nbool dfs(int i){if(i==(int)a.size())return 1;for(int k=0;k<4;k++){if(sd[k]+a[i]>side||(k>0&&sd[k]==sd[k-1]))continue;sd[k]+=a[i];if(dfs(i+1))return 1;sd[k]-=a[i];}return 0;}\nint main(){int n,tot=0;if(!(cin>>n))return 0;a.resize(n);for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}sort(a.rbegin(),a.rend());if(tot%4||n<4||a[0]>tot/4){cout<<"false\\n";return 0;}side=tot/4;cout<<(dfs(0)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[20],sd[4],side,n;\nint cmp(const void*x,const void*y){return *(int*)y-*(int*)x;}\nint dfs(int i){if(i==n)return 1;for(int k=0;k<4;k++){if(sd[k]+a[i]>side||(k>0&&sd[k]==sd[k-1]))continue;sd[k]+=a[i];if(dfs(i+1))return 1;sd[k]-=a[i];}return 0;}\nint main(void){int tot=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}qsort(a,n,sizeof(int),cmp);if(tot%4||n<4||a[0]>tot/4){puts("false");return 0;}side=tot/4;puts(dfs(0)?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'matchsticks-to-square', title: 'Matchsticks to Square',
    description: 'Return true if all matchsticks can be used without breaking to form one square.',
    inputFormat: 'Line 1: n. Line 2: matchsticks.', outputFormat: 'true or false.', constraints: '1 <= n <= 15',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('tot%4', 'tot%3'),
      java: rs.java.replace('tot%4!=0', 'tot%3!=0'),
      cpp: rs.cpp.replace('tot%4', 'tot%3'),
      c: rs.c.replace('tot%4', 'tot%3'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Sides of length 2 -> true.', 'Sum 16 not divisible or 4>4? sum 16, 4=4, remaining 12 -> 3,3,3,3 cannot form 4 -> false.'],
  }));
}

// 17. max-area-of-island
{
  const solve = (g) => {
    const m = g.length, n = g[0].length, vis = Array.from({ length: m }, () => Array(n).fill(false));
    let best = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === 1 && !vis[i][j]) {
      const q = [[i, j]]; vis[i][j] = true; let area = 0;
      while (q.length) {
        const [r, c] = q.shift(); area++;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] === 1 && !vis[nr][nc]) { vis[nr][nc] = true; q.push([nr, nc]); }
        }
      }
      if (area > best) best = area;
    }
    return String(best);
  };
  const cases = [[[0, 0, 1, 0, 0], [0, 1, 1, 1, 0], [0, 0, 1, 0, 0]], [[0, 0, 0, 0]]];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];best=0\nfor i in range(m):\n    for j in range(n):\n        if g[i][j]==1:\n            q=deque([(i,j)]);g[i][j]=0;a=0\n            while q:\n                r,c=q.popleft();a+=1\n                for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n                    nr,nc=r+dr,c+dc\n                    if 0<=nr<m and 0<=nc<n and g[nr][nc]==1:g[nr][nc]=0;q.append((nr,nc))\n            best=max(best,a)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),best=0;int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int[][]ds={{1,0},{-1,0},{0,1},{0,-1}};Queue<int[]>q=new ArrayDeque<>();for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==1){g[i][j]=0;q.add(new int[]{i,j});int a=0;while(!q.isEmpty()){var p=q.poll();a++;for(var d:ds){int nr=p[0]+d[0],nc=p[1]+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n&&g[nr][nc]==1){g[nr][nc]=0;q.add(new int[]{nr,nc});}}}best=Math.max(best,a);}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n,best=0;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};queue<pair<int,int>>q;for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==1){g[i][j]=0;q.push({i,j});int a=0;while(!q.empty()){auto[r,c]=q.front();q.pop();a++;for(auto&d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n&&g[nr][nc]==1){g[nr][nc]=0;q.push({nr,nc});}}}best=max(best,a);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[55][55],qr[2505],qc[2505];\nint main(void){int m,n,best=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);int dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==1){int h=0,t=0;g[i][j]=0;qr[t]=i;qc[t++]=j;while(h<t){int r=qr[h],c=qc[h++];for(int d=0;d<4;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<m&&nc>=0&&nc<n&&g[nr][nc]==1){g[nr][nc]=0;qr[t]=nr;qc[t++]=nc;}}}if(t>best)best=t;}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'max-area-of-island', title: 'Max Area of Island',
    description: 'Return the maximum area of an island of 1s in an m x n binary grid.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 50',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-find', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(-1,0),(0,1),(0,-1)', ''),
      java: rs.java.replace(',{-1,0},{0,1},{0,-1}', ''),
      cpp: rs.cpp.replace(',{-1,0},{0,1},{0,-1}', ''),
      c: rs.c.replace('d<4', 'd<1'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Plus-shaped island of area 5.', 'No 1s -> 0.'],
  }));
}

// 18. max-consecutive-ones-ii
{
  const solve = (a) => {
    let l = 0, z = 0, ans = 0;
    for (let r = 0; r < a.length; r++) {
      if (a[r] === 0) z++;
      while (z > 1) { if (a[l++] === 0) z--; }
      ans = Math.max(ans, r - l + 1);
    }
    return String(ans);
  };
  const cases = [[1, 0, 1, 1, 0], [1, 0, 1, 1, 0, 1], [0, 0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(2)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];l=z=ans=0\nfor r,x in enumerate(a):\n    z+=(x==0)\n    while z>1:z-=(a[l]==0);l+=1\n    ans=max(ans,r-l+1)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int l=0,zr=0,ans=0;for(int r=0;r<n;r++){if(a[r]==0)zr++;while(zr>1){if(a[l++]==0)zr--;}ans=Math.max(ans,r-l+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int l=0,zr=0,ans=0;for(int r=0;r<n;r++){if(a[r]==0)zr++;while(zr>1){if(a[l++]==0)zr--;}ans=max(ans,r-l+1);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int l=0,zr=0,ans=0;for(int r=0;r<n;r++){if(a[r]==0)zr++;while(zr>1){if(a[l++]==0)zr--;}if(r-l+1>ans)ans=r-l+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'max-consecutive-ones-ii', title: 'Max Consecutive Ones II',
    description: 'Return the maximum number of consecutive 1s in binary array nums if you can flip at most one 0.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r-l+1', 'r-l'),
      java: rs.java.replace('r-l+1', 'r-l'),
      cpp: rs.cpp.replace('r-l+1', 'r-l'),
      c: rs.c.replaceAll('r-l+1', 'r-l'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Flip first 0 -> 4 ones.', '4 ones.'],
  }));
}

// 19. max-dot-product-of-two-subsequences
{
  const solve = (a, b) => {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m }, () => Array(n).fill(-1e9));
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      const p = a[i] * b[j];
      dp[i][j] = p;
      if (i > 0 && j > 0) dp[i][j] = Math.max(dp[i][j], dp[i - 1][j - 1] + p);
      if (i > 0) dp[i][j] = Math.max(dp[i][j], dp[i - 1][j]);
      if (j > 0) dp[i][j] = Math.max(dp[i][j], dp[i][j - 1]);
    }
    return String(dp[m - 1][n - 1]);
  };
  const cases = [[[2, 1, -2, 5], [3, 0, -6]], [[3, -2], [2, -6, 7]], [[-1, -1], [1, 1]]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(6) }, () => rnd(21) - 10), Array.from({ length: 2 + rnd(6) }, () => rnd(21) - 10)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];a=d[1:1+m];n=d[1+m];b=d[2+m:2+m+n]\ndp=[[-10**9]*n for _ in range(m)]\nfor i in range(m):\n    for j in range(n):\n        p=a[i]*b[j];v=p\n        if i and j:v=max(v,dp[i-1][j-1]+p)\n        if i:v=max(v,dp[i-1][j])\n        if j:v=max(v,dp[i][j-1])\n        dp[i][j]=v\nprint(dp[m-1][n-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();int[]a=new int[m];for(int i=0;i<m;i++)a[i]=sc.nextInt();int n=sc.nextInt();int[]b=new int[n];for(int i=0;i<n;i++)b[i]=sc.nextInt();int[][]dp=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++){int p=a[i]*b[j],v=p;if(i>0&&j>0)v=Math.max(v,dp[i-1][j-1]+p);if(i>0)v=Math.max(v,dp[i-1][j]);if(j>0)v=Math.max(v,dp[i][j-1]);dp[i][j]=v;}System.out.println(dp[m-1][n-1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m))return 0;vector<int>a(m);for(int i=0;i<m;i++)cin>>a[i];cin>>n;vector<int>b(n);for(int i=0;i<n;i++)cin>>b[i];vector<vector<int>>dp(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++){int p=a[i]*b[j],v=p;if(i&&j)v=max(v,dp[i-1][j-1]+p);if(i)v=max(v,dp[i-1][j]);if(j)v=max(v,dp[i][j-1]);dp[i][j]=v;}cout<<dp[m-1][n-1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[505],b[505],dp[505][505];\nint main(void){int m,n;if(scanf("%d",&m)!=1)return 0;for(int i=0;i<m;i++)scanf("%d",a+i);scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",b+i);for(int i=0;i<m;i++)for(int j=0;j<n;j++){int p=a[i]*b[j],v=p;if(i&&j&&dp[i-1][j-1]+p>v)v=dp[i-1][j-1]+p;if(i&&dp[i-1][j]>v)v=dp[i-1][j];if(j&&dp[i][j-1]>v)v=dp[i][j-1];dp[i][j]=v;}printf("%d\\n",dp[m-1][n-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'max-dot-product-of-two-subsequences', title: 'Max Dot Product of Two Subsequences',
    description: 'Return the maximum dot product between non-empty subsequences of nums1 and nums2 of equal length.',
    inputFormat: '4 lines: m, nums1, n, nums2.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 500',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v=p', 'v=0'),
      java: rs.java.replace('v=p;', 'v=0;'),
      cpp: rs.cpp.replace('v=p;', 'v=0;'),
      c: rs.c.replace('v=p;', 'v=0;'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['[2, -2] . [3, -6] = 18.', '[3] . [7] = 21.'],
  }));
}

// 20. maximal-rectangle
{
  const solve = (g) => {
    const m = g.length, n = g[0].length, h = Array(n).fill(0);
    let ans = 0;
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) h[j] = g[i][j] === 1 ? h[j] + 1 : 0;
      const st = [];
      for (let j = 0; j <= n; j++) {
        const cur = j === n ? 0 : h[j];
        while (st.length && h[st[st.length - 1]] > cur) {
          const ht = h[st.pop()], w = st.length ? j - st[st.length - 1] - 1 : j;
          ans = Math.max(ans, ht * w);
        }
        st.push(j);
      }
    }
    return String(ans);
  };
  const cases = [
    [[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0]],
    [[0]],
    [[1]],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];h=[0]*(n+1);ans=0\nfor i in range(m):\n    for j in range(n):h[j]=h[j]+1 if d[2+i*n+j] else 0\n    st=[]\n    for j in range(n+1):\n        while st and h[st[-1]]>h[j]:ht=h[st.pop()];w=j-st[-1]-1 if st else j;ans=max(ans,ht*w)\n        st.append(j)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),ans=0;int[]h=new int[n+1],st=new int[n+2];for(int i=0;i<m;i++){for(int j=0;j<n;j++)h[j]=sc.nextInt()==1?h[j]+1:0;int top=0;for(int j=0;j<=n;j++){while(top>0&&h[st[top-1]]>h[j]){int ht=h[st[--top]],w=top>0?j-st[top-1]-1:j;ans=Math.max(ans,ht*w);}st[top++]=j;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n,ans=0;if(!(cin>>m>>n))return 0;vector<int>h(n+1,0),st;for(int i=0;i<m;i++){for(int j=0;j<n;j++){int x;cin>>x;h[j]=x?h[j]+1:0;}st.clear();for(int j=0;j<=n;j++){while(!st.empty()&&h[st.back()]>h[j]){int ht=h[st.back()];st.pop_back();int w=st.empty()?j:j-st.back()-1;ans=max(ans,ht*w);}st.push_back(j);}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint h[205],st[205];\nint main(void){int m,n,ans=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++){for(int j=0;j<n;j++){int x;scanf("%d",&x);h[j]=x?h[j]+1:0;}int top=0;for(int j=0;j<=n;j++){while(top&&h[st[top-1]]>h[j]){int ht=h[st[--top]],w=top?j-st[top-1]-1:j;if(ht*w>ans)ans=ht*w;}st[top++]=j;}}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'maximal-rectangle', title: 'Maximal Rectangle',
    description: 'Return the area of the largest rectangle containing only 1s in an m x n binary matrix.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 200',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ht*w', 'ht'),
      java: rs.java.replace('ht*w', 'ht'),
      cpp: rs.cpp.replace('ht*w', 'ht'),
      c: rs.c.replaceAll('ht*w', 'ht'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['2x3 rectangle of 1s -> area 6.', 'Single 0 -> 0.'],
  }));
}

// 21. maximize-consecutive-elements-in-an-array-after-modification
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    const dp = new Map();
    let ans = 0;
    for (const x of s) {
      dp.set(x + 1, (dp.get(x) || 0) + 1);
      dp.set(x, (dp.get(x - 1) || 0) + 1);
      ans = Math.max(ans, dp.get(x), dp.get(x + 1));
    }
    return String(ans);
  };
  const cases = [[2, 1, 5, 1, 1], [1, 4, 7, 10], [1, 1, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);dp={}\nfor x in a:dp[x+1]=dp.get(x,0)+1;dp[x]=dp.get(x-1,0)+1\nprint(max(dp.values()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);Map<Integer,Integer>dp=new HashMap<>();int ans=0;for(int x:a){dp.put(x+1,dp.getOrDefault(x,0)+1);dp.put(x,dp.getOrDefault(x-1,0)+1);ans=Math.max(ans,Math.max(dp.get(x),dp.get(x+1)));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());unordered_map<int,int>dp;int ans=0;for(int x:a){dp[x+1]=dp[x]+1;dp[x]=dp[x-1]+1;ans=max({ans,dp[x],dp[x+1]});}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],dp[1000005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int ans=0;for(int i=0;i<n;i++){int x=a[i];dp[x+1]=dp[x]+1;dp[x]=dp[x-1]+1;if(dp[x]>ans)ans=dp[x];if(dp[x+1]>ans)ans=dp[x+1];}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'maximize-consecutive-elements-in-an-array-after-modification', title: 'Maximize Consecutive Elements in an Array After Modification',
    description: 'Increase any elements of nums by at most 1 to maximize the number of elements forming a consecutive integer sequence.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[x+1]=dp.get(x,0)+1;', ''),
      java: rs.java.replace('dp.put(x+1,dp.getOrDefault(x,0)+1);', ''),
      cpp: rs.cpp.replace('dp[x+1]=dp[x]+1;', ''),
      c: rs.c.replace('dp[x+1]=dp[x]+1;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1, 2, 3] -> 3.', 'No two can be adjacent -> 1.'],
  }));
}

// 22. maximize-palindrome-length-from-subsequences
{
  const solve = (w1, w2) => {
    const s = w1 + w2, n = s.length, m = w1.length;
    const dp = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) dp[i][i] = 1;
    let ans = 0;
    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len <= n; i++) {
        const j = i + len - 1;
        if (s[i] === s[j]) {
          dp[i][j] = dp[i + 1][j - 1] + 2;
          if (i < m && j >= m) ans = Math.max(ans, dp[i][j]);
        } else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);
      }
    }
    return String(ans);
  };
  const cases = [['cacb', 'cbba'], ['ab', 'ab'], ['aa', 'bb']];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(6) }, () => 'abc'[rnd(3)]).join(''), Array.from({ length: 2 + rnd(6) }, () => 'abc'[rnd(3)]).join('')]);
  const rs = {
    python: `import sys\nw1,w2=sys.stdin.read().split();s=w1+w2;n=len(s);m=len(w1)\ndp=[[0]*n for _ in range(n)]\nfor i in range(n):dp[i][i]=1\nans=0\nfor l in range(2,n+1):\n    for i in range(n-l+1):\n        j=i+l-1\n        if s[i]==s[j]:\n            dp[i][j]=dp[i+1][j-1]+2\n            if i<m<=j:ans=max(ans,dp[i][j])\n        else:dp[i][j]=max(dp[i+1][j],dp[i][j-1])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String w1=sc.next(),w2=sc.next(),s=w1+w2;int n=s.length(),m=w1.length(),ans=0;int[][]dp=new int[n][n];for(int i=0;i<n;i++)dp[i][i]=1;for(int l=2;l<=n;l++)for(int i=0;i+l<=n;i++){int j=i+l-1;if(s.charAt(i)==s.charAt(j)){dp[i][j]=dp[i+1][j-1]+2;if(i<m&&j>=m)ans=Math.max(ans,dp[i][j]);}else dp[i][j]=Math.max(dp[i+1][j],dp[i][j-1]);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string w1,w2;if(!(cin>>w1>>w2))return 0;string s=w1+w2;int n=s.size(),m=w1.size(),ans=0;vector<vector<int>>dp(n,vector<int>(n,0));for(int i=0;i<n;i++)dp[i][i]=1;for(int l=2;l<=n;l++)for(int i=0;i+l<=n;i++){int j=i+l-1;if(s[i]==s[j]){dp[i][j]=dp[i+1][j-1]+2;if(i<m&&j>=m)ans=max(ans,dp[i][j]);}else dp[i][j]=max(dp[i+1][j],dp[i][j-1]);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar w1[1005],w2[1005],s[2005];int dp[2005][2005];\nint main(void){if(scanf("%1000s%1000s",w1,w2)!=2)return 0;int m=strlen(w1);strcpy(s,w1);strcat(s,w2);int n=strlen(s),ans=0;for(int i=0;i<n;i++)dp[i][i]=1;for(int l=2;l<=n;l++)for(int i=0;i+l<=n;i++){int j=i+l-1;if(s[i]==s[j]){dp[i][j]=dp[i+1][j-1]+2;if(i<m&&j>=m&&dp[i][j]>ans)ans=dp[i][j];}else dp[i][j]=dp[i+1][j]>dp[i][j-1]?dp[i+1][j]:dp[i][j-1];}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'maximize-palindrome-length-from-subsequences', title: 'Maximize Palindrome Length From Subsequences',
    description: 'Pick non-empty subsequences sub1 from word1 and sub2 from word2 so sub1 + sub2 is a palindrome of maximum length, or 0.',
    inputFormat: 'Line 1: word1. Line 2: word2.', outputFormat: 'Single integer.', constraints: '1 <= word1.length, word2.length <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if i<m<=j:', 'if True:'),
      java: rs.java.replace('if(i<m&&j>=m)', 'if(true)'),
      cpp: rs.cpp.replace('if(i<m&&j>=m)', 'if(true)'),
      c: rs.c.replace('if(i<m&&j>=m&&', 'if('),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['ab + bba = abbba -> 5.', 'No shared characters -> 0.'],
  }));
}

// 23. maximize-the-profit-as-the-salesman
{
  const solve = (n, offs) => {
    const byEnd = Array.from({ length: n }, () => []);
    for (const [s, e, g] of offs) byEnd[e].push([s, g]);
    const dp = Array(n + 1).fill(0);
    for (let e = 0; e < n; e++) {
      dp[e + 1] = dp[e];
      for (const [s, g] of byEnd[e]) dp[e + 1] = Math.max(dp[e + 1], dp[s] + g);
    }
    return String(dp[n]);
  };
  const cases = [[5, [[0, 0, 1], [0, 2, 2], [1, 3, 2]]], [5, [[0, 0, 1], [0, 2, 10], [1, 3, 2]]]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(8), m = 1 + rnd(6);
    cases.push([n, Array.from({ length: m }, () => { const s = rnd(n), e = s + rnd(n - s); return [s, e, 1 + rnd(15)]; })]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];be=[[] for _ in range(n)];p=3\nfor _ in range(m):be[d[p+1]].append((d[p],d[p+2]));p+=3\ndp=[0]*(n+1)\nfor e in range(n):\n    dp[e+1]=dp[e]\n    for s,g in be[e]:dp[e+1]=max(dp[e+1],dp[s]+g)\nprint(dp[n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();List<int[]>[]be=new List[n];for(int i=0;i<n;i++)be[i]=new ArrayList<>();for(int i=0;i<m;i++){int s=sc.nextInt(),e=sc.nextInt(),g=sc.nextInt();be[e].add(new int[]{s,g});}int[]dp=new int[n+1];for(int e=0;e<n;e++){dp[e+1]=dp[e];for(var o:be[e])dp[e+1]=Math.max(dp[e+1],dp[o[0]]+o[1]);}System.out.println(dp[n]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<vector<pair<int,int>>>be(n);for(int i=0;i<m;i++){int s,e,g;cin>>s>>e>>g;be[e].push_back({s,g});}vector<int>dp(n+1,0);for(int e=0;e<n;e++){dp[e+1]=dp[e];for(auto&o:be[e])dp[e+1]=max(dp[e+1],dp[o.first]+o.second);}cout<<dp[n]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint head[100005],os[100005],og[100005],nxt[100005],dp[100005],ec=0;\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++)head[i]=-1;for(int i=0;i<m;i++){int s,e,g;scanf("%d%d%d",&s,&e,&g);os[ec]=s;og[ec]=g;nxt[ec]=head[e];head[e]=ec++;}for(int e=0;e<n;e++){dp[e+1]=dp[e];for(int k=head[e];k!=-1;k=nxt[k]){int v=dp[os[k]]+og[k];if(v>dp[e+1])dp[e+1]=v;}}printf("%d\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'maximize-the-profit-as-the-salesman', title: 'Maximize the Profit as the Salesman',
    description: 'Select non-overlapping house offers [start, end, gold] on houses 0..n-1 to maximize total gold.',
    inputFormat: 'Line 1: n. Line 2: m 3. Next m lines: start end gold.', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[s]+g', 'g'),
      java: rs.java.replace('dp[o[0]]+o[1]', 'o[1]'),
      cpp: rs.cpp.replace('dp[o.first]+o.second', 'o.second'),
      c: rs.c.replace('dp[os[k]]+og[k]', 'og[k]'),
    },
    pairs: cases, makeCase: ([n, os]) => ({ input: `${n}\n${os.length} 3\n${os.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, os) }),
    explanations: ['Sell [0,0] and [1,3] -> 3.', 'Sell [0,2] -> 10.'],
  }));
}

// 24. maximum-absolute-sum-of-any-subarray
{
  const solve = (a) => {
    let mn = 0, mx = 0, s = 0;
    for (const x of a) { s += x; mn = Math.min(mn, s); mx = Math.max(mx, s); }
    return String(mx - mn);
  };
  const cases = [[1, -3, 2, 3, -4], [2, -5, 1, -4, 3, -2]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nmn=mx=s=0\nfor x in d[1:1+d[0]]:s+=x;mn=min(mn,s);mx=max(mx,s)\nprint(mx-mn)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mn=0,mx=0,s=0;for(int i=0;i<n;i++){s+=sc.nextInt();mn=Math.min(mn,s);mx=Math.max(mx,s);}System.out.println(mx-mn);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mn=0,mx=0,s=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;s+=x;mn=min(mn,s);mx=max(mx,s);}cout<<mx-mn<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,mn=0,mx=0,s=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);s+=x;if(s<mn)mn=s;if(s>mx)mx=s;}printf("%d\\n",mx-mn);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'maximum-absolute-sum-of-any-subarray', title: 'Maximum Absolute Sum of Any Subarray',
    description: 'Return the maximum absolute sum of any contiguous subarray of nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mx-mn', 'mx'),
      java: rs.java.replace('mx-mn', 'mx'),
      cpp: rs.cpp.replace('mx-mn', 'mx'),
      c: rs.c.replace('mx-mn', 'mx'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[2, 3] has sum 5.', '[-5, 1, -4] has abs sum 8.'],
  }));
}

// 25. maximum-alternating-subsequence-sum
{
  const solve = (a) => {
    let even = 0n, odd = 0n;
    for (const x of a) {
      const xb = BigInt(x);
      const ne = even > odd + xb ? even : odd + xb;
      const no = odd > even - xb ? odd : even - xb;
      even = ne; odd = no;
    }
    return String(even);
  };
  const cases = [[4, 2, 5, 3], [5, 6, 7, 8], [6, 2, 1, 2, 4, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nev=od=0\nfor x in d[1:1+d[0]]:ev,od=max(ev,od+x),max(od,ev-x)\nprint(ev)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long ev=0,od=0;for(int i=0;i<n;i++){long x=sc.nextLong(),ne=Math.max(ev,od+x),no=Math.max(od,ev-x);ev=ne;od=no;}System.out.println(ev);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;long long ev=0,od=0;for(int i=0;i<n;i++){long long x;cin>>x;long long ne=max(ev,od+x),no=max(od,ev-x);ev=ne;od=no;}cout<<ev<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long ev=0,od=0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);long long ne=ev>od+x?ev:od+x,no=od>ev-x?od:ev-x;ev=ne;od=no;}printf("%lld\\n",ev);return 0;}\n`,
  };
  advancedLegacyRepairBatch17B.push(buildAdvSpec({
    slug: 'maximum-alternating-subsequence-sum', title: 'Maximum Alternating Subsequence Sum',
    description: 'Return the maximum alternating sum (even indices minus odd indices) of any subsequence of nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(od,ev-x)', '0'),
      java: rs.java.replace('Math.max(od,ev-x)', '0'),
      cpp: rs.cpp.replace('max(od,ev-x)', '0'),
      c: rs.c.replace('od>ev-x?od:ev-x', '0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[4, 2, 5] -> 4 - 2 + 5 = 7.', '[8] -> 8.'],
  }));
}

module.exports = { advancedLegacyRepairBatch17B };
