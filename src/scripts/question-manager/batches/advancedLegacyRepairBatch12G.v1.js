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
  primaryTopicId, subtopicId, patternIds,
  difficultyScore = 7, estimatedTimeMinutes = 35,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Break the problem into optimal substructure, monotonic queue, or topological DAG order.', 'Check 64-bit integer overflow, modulo 10^9+7, and boundary cases.'],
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
    difficulty: difficultyScore >= 8 ? 'Hard' : difficultyScore <= 3 ? 'Easy' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: `batches/advancedLegacyRepairBatch12G.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch12G.v1.js#${slug}`,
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

let seed = 12072026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const advancedLegacyRepairBatch12G = [];

// 1. integer-break
{
  const solve = (n) => {
    const dp = Array(n + 1).fill(0);
    for (let i = 2; i <= n; i++) for (let j = 1; j < i; j++) dp[i] = Math.max(dp[i], j * (i - j), j * dp[i - j]);
    return String(dp[n]);
  };
  const cases = [2, 10, 3, 4, 5, 6, 7, 8, 12, 20, 58];
  for (let i = 0; i < 9; i++) cases.push(9 + rnd(48));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\ndp=[0]*(n+1)\nfor i in range(2,n+1):\n    for j in range(1,i):dp[i]=max(dp[i],j*(i-j),j*dp[i-j])\nprint(dp[n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]dp=new int[n+1];for(int i=2;i<=n;i++)for(int j=1;j<i;j++)dp[i]=Math.max(dp[i],Math.max(j*(i-j),j*dp[i-j]));System.out.println(dp[n]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>dp(n+1,0);for(int i=2;i<=n;i++)for(int j=1;j<i;j++)dp[i]=max({dp[i],j*(i-j),j*dp[i-j]});cout<<dp[n]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint dp[64];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=2;i<=n;i++)for(int j=1;j<i;j++){int a=j*(i-j),b=j*dp[i-j],m=a>b?a:b;if(m>dp[i])dp[i]=m;}printf("%d\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'integer-break', title: 'Integer Break',
    description: 'Given an integer n >= 2, break it into the sum of k >= 2 positive integers and maximize the product of those integers.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: maximum product.', constraints: '2 <= n <= 58',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('j*dp[i-j]', '0'),
      java: rs.java.replace('j*dp[i-j]', '0'),
      cpp: rs.cpp.replace('j*dp[i-j]', '0'),
      c: rs.c.replace('j*dp[i-j]', '0'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['2 = 1 + 1 -> 1 * 1 = 1.', '10 = 3 + 3 + 4 -> 3 * 3 * 4 = 36.'],
  }));
}

// 2. integer-replacement
{
  const solve = (n) => {
    let x = BigInt(n), steps = 0;
    while (x > 1n) {
      if ((x & 1n) === 0n) x >>= 1n;
      else if (x === 3n || (x & 3n) === 1n) x -= 1n;
      else x += 1n;
      steps++;
    }
    return String(steps);
  };
  const cases = [8, 7, 4, 1, 3, 15, 65535, 2147483647];
  for (let i = 0; i < 12; i++) cases.push(2 + rnd(100000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());s=0\nwhile n>1:\n    if n%2==0:n//=2\n    elif n==3 or n%4==1:n-=1\n    else:n+=1\n    s+=1\nprint(s)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();int s=0;while(n>1){if((n&1)==0)n>>=1;else if(n==3||(n&3)==1)n--;else n++;s++;}System.out.println(s);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){long long n;if(!(cin>>n))return 0;int s=0;while(n>1){if((n&1)==0)n>>=1;else if(n==3||(n&3)==1)n--;else n++;s++;}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;int s=0;while(n>1){if((n&1)==0)n>>=1;else if(n==3||(n&3)==1)n--;else n++;s++;}printf("%d\\n",s);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'integer-replacement', title: 'Integer Replacement',
    description: 'Given a positive integer n, if n is even replace it with n/2; if odd replace with n+1 or n-1. Return the minimum number of operations to reach 1.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: minimum operations.', constraints: '1 <= n <= 2^31 - 1',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n==3 or n%4==1', 'True'),
      java: rs.java.replace('n==3||(n&3)==1', 'true'),
      cpp: rs.cpp.replace('n==3||(n&3)==1', 'true'),
      c: rs.c.replace('n==3||(n&3)==1', '1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['8 -> 4 -> 2 -> 1 takes 3 steps.', '7 -> 8 -> 4 -> 2 -> 1 takes 4 steps.'],
  }));
}

// 3. jump-game-v
{
  const solve = (a, d) => {
    const n = a.length, memo = Array(n).fill(0);
    const go = (i) => {
      if (memo[i]) return memo[i];
      let best = 1;
      for (let j = i + 1; j <= Math.min(n - 1, i + d) && a[j] < a[i]; j++) best = Math.max(best, 1 + go(j));
      for (let j = i - 1; j >= Math.max(0, i - d) && a[j] < a[i]; j--) best = Math.max(best, 1 + go(j));
      return (memo[i] = best);
    };
    let ans = 1;
    for (let i = 0; i < n; i++) ans = Math.max(ans, go(i));
    return String(ans);
  };
  const cases = [
    [[6, 4, 14, 6, 8, 13, 9, 7, 10, 6, 12], 2],
    [[3, 3, 3, 3, 3], 3],
    [[7, 6, 5, 4, 3, 2, 1], 1],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(18);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), 1 + rnd(Math.min(5, n))]);
  }
  const rs = {
    python: `import sys\nsys.setrecursionlimit(10000)\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];D=d[1+n];m=[0]*n\ndef go(i):\n    if m[i]:return m[i]\n    b=1\n    for j in range(i+1,min(n,i+D+1)):\n        if a[j]>=a[i]:break\n        b=max(b,1+go(j))\n    for j in range(i-1,max(-1,i-D-1),-1):\n        if a[j]>=a[i]:break\n        b=max(b,1+go(j))\n    m[i]=b;return b\nprint(max(go(i) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{static int n,D;static int[]a,m;static int go(int i){if(m[i]!=0)return m[i];int b=1;for(int j=i+1;j<=Math.min(n-1,i+D)&&a[j]<a[i];j++)b=Math.max(b,1+go(j));for(int j=i-1;j>=Math.max(0,i-D)&&a[j]<a[i];j--)b=Math.max(b,1+go(j));return m[i]=b;}public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();a=new int[n];m=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();D=sc.nextInt();int ans=1;for(int i=0;i<n;i++)ans=Math.max(ans,go(i));System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint n,D;vector<int>a,m;\nint go(int i){if(m[i])return m[i];int b=1;for(int j=i+1;j<=min(n-1,i+D)&&a[j]<a[i];j++)b=max(b,1+go(j));for(int j=i-1;j>=max(0,i-D)&&a[j]<a[i];j--)b=max(b,1+go(j));return m[i]=b;}\nint main(){if(!(cin>>n))return 0;a.resize(n);m.assign(n,0);for(int i=0;i<n;i++)cin>>a[i];cin>>D;int ans=1;for(int i=0;i<n;i++)ans=max(ans,go(i));cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint n,D,a[1005],m[1005];\nint go(int i){if(m[i])return m[i];int b=1;for(int j=i+1;j<n&&j<=i+D&&a[j]<a[i];j++){int v=1+go(j);if(v>b)b=v;}for(int j=i-1;j>=0&&j>=i-D&&a[j]<a[i];j--){int v=1+go(j);if(v>b)b=v;}return m[i]=b;}\nint main(void){if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);m[i]=0;}scanf("%d",&D);int ans=1;for(int i=0;i<n;i++){int v=go(i);if(v>ans)ans=v;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'jump-game-v', title: 'Jump Game V',
    description: 'From index i you can jump to index j within distance d if arr[i] > arr[k] for every k strictly between i and j (and arr[i] > arr[j]). Return the maximum number of indices you can visit.',
    inputFormat: 'Line 1: n. Line 2: n integers (arr). Line 3: d.', outputFormat: 'Single integer: maximum indices visited.', constraints: '1 <= arr.length <= 1000\n1 <= arr[i] <= 10^5\n1 <= d <= arr.length',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.memoization', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[j]>=a[i]', 'a[j]>a[i]'),
      java: rs.java.replace('a[j]<a[i]', 'a[j]<=a[i]'),
      cpp: rs.cpp.replace('a[j]<a[i]', 'a[j]<=a[i]'),
      c: rs.c.replace('a[j]<a[i]', 'a[j]<=a[i]'),
    },
    pairs: cases, makeCase: ([a, d]) => ({ input: `${a.length}\n${a.join(' ')}\n${d}\n`, output: solve(a, d) }),
    explanations: ['10 -> 8 -> 6 -> 7 visits 4 indices.', 'All heights equal so only 1 index can be visited.'],
  }));
}

// 4. jump-game-vi
{
  const solve = (a, k) => {
    const n = a.length, dp = Array(n).fill(0), dq = [0];
    dp[0] = a[0];
    for (let i = 1; i < n; i++) {
      while (dq[0] < i - k) dq.shift();
      dp[i] = a[i] + dp[dq[0]];
      while (dq.length && dp[dq[dq.length - 1]] <= dp[i]) dq.pop();
      dq.push(i);
    }
    return String(dp[n - 1]);
  };
  const cases = [
    [[1, -1, -2, 4, -7, 3], 2],
    [[10, -5, -2, 4, 0, 3], 3],
    [[1, -5, -20, 4, -1, 3, -6, -3], 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(18);
    cases.push([Array.from({ length: n }, () => rnd(41) - 20), 1 + rnd(5)]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\ndp=[0]*n;dp[0]=a[0];dq=deque([0])\nfor i in range(1,n):\n    while dq[0]<i-k:dq.popleft()\n    dp[i]=a[i]+dp[dq[0]]\n    while dq and dp[dq[-1]]<=dp[i]:dq.pop()\n    dq.append(i)\nprint(dp[-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],dp=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();dp[0]=a[0];ArrayDeque<Integer>dq=new ArrayDeque<>();dq.add(0);for(int i=1;i<n;i++){while(dq.peekFirst()<i-k)dq.pollFirst();dp[i]=a[i]+dp[dq.peekFirst()];while(!dq.isEmpty()&&dp[dq.peekLast()]<=dp[i])dq.pollLast();dq.addLast(i);}System.out.println(dp[n-1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <deque>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n),dp(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;dp[0]=a[0];deque<int>dq{0};for(int i=1;i<n;i++){while(dq.front()<i-k)dq.pop_front();dp[i]=a[i]+dp[dq.front()];while(!dq.empty()&&dp[dq.back()]<=dp[i])dq.pop_back();dq.push_back(i);}cout<<dp[n-1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],dp[100005],dq[100005];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);dp[0]=a[0];int h=0,t=0;dq[t++]=0;for(int i=1;i<n;i++){while(dq[h]<i-k)h++;dp[i]=a[i]+dp[dq[h]];while(h<t&&dp[dq[t-1]]<=dp[i])t--;dq[t++]=i;}printf("%d\\n",dp[n-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'jump-game-vi', title: 'Jump Game VI',
    description: 'Starting at index 0, you can jump forward by at most k steps per move until reaching index n-1. Maximize the sum of nums[i] at visited indices.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: k.', outputFormat: 'Single integer: maximum score.', constraints: '1 <= nums.length, k <= 10^5\n-10^4 <= nums[i] <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i-k', 'i-k+1'),
      java: rs.java.replace('i-k', 'i-k+1'),
      cpp: rs.cpp.replace('i-k', 'i-k+1'),
      c: rs.c.replace('i-k', 'i-k+1'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Path [1, -1, 4, 3] gives 7.', 'Path [10, 4, 3] gives 17.'],
  }));
}

// 5. jump-game-vii
{
  const solve = (s, lo, hi) => {
    const n = s.length, dp = Array(n).fill(false);
    dp[0] = true;
    let cnt = 0;
    for (let i = 1; i < n; i++) {
      if (i - lo >= 0 && dp[i - lo]) cnt++;
      if (i - hi - 1 >= 0 && dp[i - hi - 1]) cnt--;
      dp[i] = cnt > 0 && s[i] === '0';
    }
    return dp[n - 1] ? 'true' : 'false';
  };
  const cases = [
    ['011010', 2, 3],
    ['01101110', 2, 3],
    ['0000', 1, 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 4 + rnd(18);
    const s = '0' + Array.from({ length: n - 1 }, () => (rnd(3) === 0 ? '1' : '0')).join('');
    const lo = 1 + rnd(Math.max(1, Math.floor(n / 3)));
    const hi = lo + rnd(n - lo);
    cases.push([s, lo, hi]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');lo,hi=int(d[1]),int(d[2]);n=len(s)\ndp=[False]*n;dp[0]=True;c=0\nfor i in range(1,n):\n    if i-lo>=0 and dp[i-lo]:c+=1\n    if i-hi-1>=0 and dp[i-hi-1]:c-=1\n    dp[i]=c>0 and s[i]=='0'\nprint('true' if dp[-1] else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int lo=sc.nextInt(),hi=sc.nextInt(),n=s.length(),c=0;boolean[]dp=new boolean[n];dp[0]=true;for(int i=1;i<n;i++){if(i-lo>=0&&dp[i-lo])c++;if(i-hi-1>=0&&dp[i-hi-1])c--;dp[i]=c>0&&s.charAt(i)=='0';}System.out.println(dp[n-1]?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){string raw,s;int lo,hi;if(!(cin>>raw>>lo>>hi))return 0;for(char c:raw)if(c!='"')s+=c;int n=s.size(),cnt=0;vector<char>dp(n,0);dp[0]=1;for(int i=1;i<n;i++){if(i-lo>=0&&dp[i-lo])cnt++;if(i-hi-1>=0&&dp[i-hi-1])cnt--;dp[i]=(cnt>0&&s[i]=='0');}cout<<(dp[n-1]?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar raw[100005],s[100005],dp[100005];\nint main(void){int lo,hi;if(scanf("%100000s%d%d",raw,&lo,&hi)!=3)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];dp[0]=1;int cnt=0;for(int i=1;i<n;i++){if(i-lo>=0&&dp[i-lo])cnt++;if(i-hi-1>=0&&dp[i-hi-1])cnt--;dp[i]=(cnt>0&&s[i]=='0');}puts(dp[n-1]?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'jump-game-vii', title: 'Jump Game VII',
    description: 'Given a binary string s and integers minJump, maxJump, starting at index 0 you can jump from i to j if i + minJump <= j <= min(i + maxJump, n-1) and s[j] == \'0\'. Determine if index n-1 is reachable.',
    inputFormat: 'Line 1: s. Line 2: minJump. Line 3: maxJump.', outputFormat: 'true or false.', constraints: '2 <= s.length <= 10^5\n1 <= minJump <= maxJump < s.length',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("s[i]=='0'", "True"),
      java: rs.java.replace("s.charAt(i)=='0'", "true"),
      cpp: rs.cpp.replace("s[i]=='0'", "true"),
      c: rs.c.replace("s[i]=='0'", "1"),
    },
    pairs: cases, makeCase: ([s, lo, hi]) => ({ input: `${s}\n${lo}\n${hi}\n`, output: solve(s, lo, hi) }),
    explanations: ['0 -> 3 -> 5 reaches the end.', 'Last 0 is unreachable.'],
  }));
}

// 6. jump-game-viii
{
  const solve = (a, c) => {
    const n = a.length, dp = Array(n).fill(Infinity);
    dp[0] = 0;
    const s1 = [], s2 = [];
    for (let i = 0; i < n; i++) {
      while (s1.length && a[s1[s1.length - 1]] <= a[i]) dp[i] = Math.min(dp[i], dp[s1.pop()] + c[i]);
      while (s2.length && a[s2[s2.length - 1]] > a[i]) dp[i] = Math.min(dp[i], dp[s2.pop()] + c[i]);
      s1.push(i); s2.push(i);
    }
    return String(dp[n - 1]);
  };
  const cases = [
    [[3, 2, 4, 4, 1], [3, 7, 6, 4, 2]],
    [[0, 1, 2], [1, 1, 1]],
    [[5, 3, 4, 2, 6], [1, 4, 2, 5, 3]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(16);
    cases.push([Array.from({ length: n }, () => rnd(20)), Array.from({ length: n }, () => 1 + rnd(15))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];c=d[2+n:2+2*n]\ndp=[10**18]*n;dp[0]=0;s1=[];s2=[]\nfor i in range(n):\n    while s1 and a[s1[-1]]<=a[i]:dp[i]=min(dp[i],dp[s1.pop()]+c[i])\n    while s2 and a[s2[-1]]>a[i]:dp[i]=min(dp[i],dp[s2.pop()]+c[i])\n    s1.append(i);s2.append(i)\nprint(dp[-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],c=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)c[i]=sc.nextInt();long[]dp=new long[n];Arrays.fill(dp,Long.MAX_VALUE/2);dp[0]=0;ArrayDeque<Integer>s1=new ArrayDeque<>(),s2=new ArrayDeque<>();for(int i=0;i<n;i++){while(!s1.isEmpty()&&a[s1.peek()]<=a[i])dp[i]=Math.min(dp[i],dp[s1.pop()]+c[i]);while(!s2.isEmpty()&&a[s2.peek()]>a[i])dp[i]=Math.min(dp[i],dp[s2.pop()]+c[i]);s1.push(i);s2.push(i);}System.out.println(dp[n-1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<int>c(m);for(int i=0;i<m;i++)cin>>c[i];vector<long long>dp(n,4e18);dp[0]=0;vector<int>s1,s2;for(int i=0;i<n;i++){while(!s1.empty()&&a[s1.back()]<=a[i]){dp[i]=min(dp[i],dp[s1.back()]+c[i]);s1.pop_back();}while(!s2.empty()&&a[s2.back()]>a[i]){dp[i]=min(dp[i],dp[s2.back()]+c[i]);s2.pop_back();}s1.push_back(i);s2.push_back(i);}cout<<dp[n-1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],c[100005],s1[100005],s2[100005];long long dp[100005];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",c+i);for(int i=0;i<n;i++)dp[i]=4000000000000000000LL;dp[0]=0;int t1=0,t2=0;for(int i=0;i<n;i++){while(t1&&a[s1[t1-1]]<=a[i]){long long v=dp[s1[--t1]]+c[i];if(v<dp[i])dp[i]=v;}while(t2&&a[s2[t2-1]]>a[i]){long long v=dp[s2[--t2]]+c[i];if(v<dp[i])dp[i]=v;}s1[t1++]=i;s2[t2++]=i;}printf("%lld\\n",dp[n-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'jump-game-viii', title: 'Jump Game VIII',
    description: 'Starting at index 0, you can jump from i to j > i if either nums[i] <= nums[j] and all intermediate elements < nums[i], or nums[i] > nums[j] and all intermediate elements >= nums[i]. Minimize total costs[j] to reach n-1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: n. Line 4: costs.', outputFormat: 'Single integer: minimum total cost.', constraints: '1 <= n <= 10^5\n0 <= nums[i], costs[i] <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[s1[-1]]<=a[i]', 'a[s1[-1]]<a[i]'),
      java: rs.java.replace('a[s1.peek()]<=a[i]', 'a[s1.peek()]<a[i]'),
      cpp: rs.cpp.replace('a[s1.back()]<=a[i]', 'a[s1.back()]<a[i]'),
      c: rs.c.replace('a[s1[t1-1]]<=a[i]', 'a[s1[t1-1]]<a[i]'),
    },
    pairs: cases, makeCase: ([a, c]) => ({ input: `${a.length}\n${a.join(' ')}\n${c.length}\n${c.join(' ')}\n`, output: solve(a, c) }),
    explanations: ['0 -> 2 -> 4 gives cost 6 + 2 = 8.', '0 -> 1 -> 2 gives cost 1 + 1 = 2.'],
  }));
}

// 7. k-concatenation-maximum-sum
{
  const MOD = 1000000007n;
  const solve = (a, k) => {
    const kad = (arr) => {
      let cur = 0, best = 0;
      for (const x of arr) { cur = Math.max(0, cur + x); best = Math.max(best, cur); }
      return best;
    };
    if (k === 1) return String(BigInt(kad(a)) % MOD);
    const total = a.reduce((x, y) => x + y, 0);
    const k2 = kad([...a, ...a]);
    const ans = BigInt(k2) + BigInt(Math.max(0, total)) * BigInt(k - 2);
    return String(ans % MOD);
  };
  const cases = [
    [[1, 2], 3],
    [[1, -2, 1], 5],
    [[-1, -2], 7],
  ];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(12) }, () => rnd(21) - 10), 1 + rnd(20)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];M=10**9+7\ndef kad(arr):\n    c=b=0\n    for x in arr:c=max(0,c+x);b=max(b,c)\n    return b\nif k==1:print(kad(a)%M)\nelse:print((kad(a+a)+max(0,sum(a))*(k-2))%M)\n`,
    java: `import java.util.*;\npublic class Solution{static long kad(int[]a){long c=0,b=0;for(int x:a){c=Math.max(0,c+x);b=Math.max(b,c);}return b;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];long tot=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}long k=sc.nextLong(),M=1000000007L;if(k==1){System.out.println(kad(a)%M);return;}int[]b=new int[2*n];for(int i=0;i<2*n;i++)b[i]=a[i%n];System.out.println((kad(b)+Math.max(0L,tot)*(k-2))%M);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nlong long kad(const vector<int>&a){long long c=0,b=0;for(int x:a){c=max(0LL,c+x);b=max(b,c);}return b;}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);long long tot=0;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}long long k;cin>>k;const long long M=1000000007LL;if(k==1){cout<<kad(a)%M<<"\\n";return 0;}vector<int>b=a;b.insert(b.end(),a.begin(),a.end());cout<<(kad(b)+max(0LL,tot)*(k-2))%M<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[200005];\nlong long kad(int n){long long c=0,b=0;for(int i=0;i<n;i++){c+=a[i];if(c<0)c=0;if(c>b)b=c;}return b;}\nint main(void){int n;long long k,tot=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);a[i+n]=a[i];tot+=a[i];}scanf("%lld",&k);const long long M=1000000007LL;if(k==1)printf("%lld\\n",kad(n)%M);else printf("%lld\\n",(kad(2*n)+(tot>0?tot:0)*(k-2))%M);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'k-concatenation-maximum-sum', title: 'K-Concatenation Maximum Sum',
    description: 'Given an integer array arr and integer k, repeat arr k times and return the maximum subarray sum (possibly 0) modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers (arr). Line 3: k.', outputFormat: 'Single integer: maximum subarray sum modulo 10^9 + 7.', constraints: '1 <= arr.length, k <= 10^5\n-10^4 <= arr[i] <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(0,sum(a))', '0'),
      java: rs.java.replace('Math.max(0L,tot)*(k-2)', '0'),
      cpp: rs.cpp.replace('max(0LL,tot)*(k-2)', '0'),
      c: rs.c.replace('(tot>0?tot:0)*(k-2)', '0'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Sum of [1,2,1,2,1,2] is 9.', 'Across two copies [1,-2,1,1,-2,1], middle [1,1] has sum 2.'],
  }));
}

// 8. k-divisible-elements-subarrays
{
  const solve = (a, k, p) => {
    const s = new Set();
    for (let i = 0; i < a.length; i++) {
      let cnt = 0, cur = '';
      for (let j = i; j < a.length; j++) {
        if (a[j] % p === 0) cnt++;
        if (cnt > k) break;
        cur += (j > i ? ',' : '') + a[j];
        s.add(cur);
      }
    }
    return String(s.size);
  };
  const cases = [
    [[2, 3, 3, 2, 2], 2, 2],
    [[1, 2, 3, 4], 4, 1],
    [[1, 1, 1], 1, 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15);
    cases.push([Array.from({ length: n }, () => 1 + rnd(12)), 1 + rnd(n), 1 + rnd(5)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k,p=d[1+n],d[2+n];s=set()\nfor i in range(n):\n    c=0\n    for j in range(i,n):\n        if a[j]%p==0:c+=1\n        if c>k:break\n        s.add(tuple(a[i:j+1]))\nprint(len(s))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt(),p=sc.nextInt();HashSet<String>s=new HashSet<>();for(int i=0;i<n;i++){int c=0;StringBuilder sb=new StringBuilder();for(int j=i;j<n;j++){if(a[j]%p==0)c++;if(c>k)break;sb.append(a[j]).append(',');s.add(sb.toString());}}System.out.println(s.size());}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\n#include <string>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k,p;cin>>k>>p;unordered_set<string>s;for(int i=0;i<n;i++){int c=0;string cur;for(int j=i;j<n;j++){if(a[j]%p==0)c++;if(c>k)break;cur+=to_string(a[j])+",";s.insert(cur);}}cout<<s.size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdint.h>\nint a[205];uint64_t hs[25000];\nint main(void){int n,k,p;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d%d",&k,&p);int m=0;for(int i=0;i<n;i++){int c=0;uint64_t h=1469598103934665603ULL;for(int j=i;j<n;j++){if(a[j]%p==0)c++;if(c>k)break;h=(h^(uint64_t)(a[j]+1))*1099511628211ULL;hs[m++]=h;}}int uniq=0;for(int i=0;i<m;i++){int dup=0;for(int j=0;j<i;j++)if(hs[i]==hs[j]){dup=1;break;}if(!dup)uniq++;}printf("%d\\n",uniq);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'k-divisible-elements-subarrays', title: 'K Divisible Elements Subarrays',
    description: 'Given an integer array nums and integers k and p, return the number of distinct subarrays that contain at most k elements divisible by p.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: k. Line 4: p.', outputFormat: 'Single integer: number of distinct valid subarrays.', constraints: '1 <= nums.length <= 200\n1 <= nums[i], p <= 200\n1 <= k <= nums.length',
    primaryTopicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.trie', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c>k', 'c>=k'),
      java: rs.java.replace('c>k', 'c>=k'),
      cpp: rs.cpp.replace('c>k', 'c>=k'),
      c: rs.c.replace('c>k', 'c>=k'),
    },
    pairs: cases, makeCase: ([a, k, p]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n${p}\n`, output: solve(a, k, p) }),
    explanations: ['11 distinct subarrays have at most 2 elements divisible by 2.', 'All 10 subarrays are distinct and valid.'],
  }));
}

// 9. k-empty-slots
{
  const solve = (bulbs, k) => {
    const n = bulbs.length, day = Array(n);
    for (let i = 0; i < n; i++) day[bulbs[i] - 1] = i + 1;
    let l = 0, r = k + 1, ans = 1e9;
    for (let i = 1; r < n; i++) {
      if (day[i] < day[l] || day[i] <= day[r]) {
        if (i === r) ans = Math.min(ans, Math.max(day[l], day[r]));
        l = i; r = i + k + 1;
      }
    }
    return String(ans >= 1e9 ? -1 : ans);
  };
  const cases = [
    [[1, 3, 2], 1],
    [[1, 2, 3], 1],
    [[6, 5, 8, 9, 7, 1, 10, 2, 3, 4], 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15);
    const p = Array.from({ length: n }, (_, j) => j + 1);
    for (let j = n - 1; j > 0; j--) { const u = rnd(j + 1); [p[j], p[u]] = [p[u], p[j]]; }
    cases.push([p, rnd(Math.max(1, n - 1))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];b=d[1:1+n];k=d[1+n];day=[0]*n\nfor i,x in enumerate(b):day[x-1]=i+1\nl,r,ans=0,k+1,10**9\nfor i in range(1,n):\n    if r>=n:break\n    if day[i]<day[l] or day[i]<=day[r]:\n        if i==r:ans=min(ans,max(day[l],day[r]))\n        l=i;r=i+k+1\nprint(-1 if ans>=10**9 else ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]day=new int[n];for(int i=0;i<n;i++)day[sc.nextInt()-1]=i+1;int k=sc.nextInt(),l=0,r=k+1,ans=1000000000;for(int i=1;r<n;i++)if(day[i]<day[l]||day[i]<=day[r]){if(i==r)ans=Math.min(ans,Math.max(day[l],day[r]));l=i;r=i+k+1;}System.out.println(ans>=1000000000?-1:ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>day(n);for(int i=0;i<n;i++){int x;cin>>x;day[x-1]=i+1;}int k;cin>>k;int l=0,r=k+1,ans=1e9;for(int i=1;r<n;i++)if(day[i]<day[l]||day[i]<=day[r]){if(i==r)ans=min(ans,max(day[l],day[r]));l=i;r=i+k+1;}cout<<(ans>=1e9?-1:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint day[20005];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);day[x-1]=i+1;}scanf("%d",&k);int l=0,r=k+1,ans=1000000000;for(int i=1;r<n;i++)if(day[i]<day[l]||day[i]<=day[r]){if(i==r){int m=day[l]>day[r]?day[l]:day[r];if(m<ans)ans=m;}l=i;r=i+k+1;}printf("%d\\n",ans>=1000000000?-1:ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'k-empty-slots', title: 'K Empty Slots',
    description: 'There are n bulbs 1..n. On day i+1 bulb bulbs[i] is turned on. Find the earliest day when two turned-on bulbs have exactly k turned-off bulbs between them, or -1 if never.',
    inputFormat: 'Line 1: n. Line 2: n integers (bulbs). Line 3: k.', outputFormat: 'Single integer: earliest day, or -1.', constraints: '1 <= n <= 2 * 10^4\n0 <= k <= 2 * 10^4',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.segment-tree', patternIds: ['segment-tree'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if i==r:', 'if i==r+1:'),
      java: rs.java.replace('r=k+1', 'r=k'),
      cpp: rs.cpp.replace('r=k+1', 'r=k'),
      c: rs.c.replace('r=k+1', 'r=k'),
    },
    pairs: cases, makeCase: ([b, k]) => ({ input: `${b.length}\n${b.join(' ')}\n${k}\n`, output: solve(b, k) }),
    explanations: ['On day 2, bulbs 1 and 3 are on with bulb 2 off between them.', 'No valid day exists.'],
  }));
}

// 10. k-inverse-pairs-array
{
  const MOD = 1000000007n;
  const solve = (n, k) => {
    let dp = Array(k + 1).fill(0n);
    dp[0] = 1n;
    for (let i = 2; i <= n; i++) {
      const ndp = Array(k + 1).fill(0n);
      let s = 0n;
      for (let j = 0; j <= k; j++) {
        s = (s + dp[j]) % MOD;
        if (j >= i) s = (s - dp[j - i] + MOD) % MOD;
        ndp[j] = s;
      }
      dp = ndp;
    }
    return String(dp[k]);
  };
  const cases = [[3, 0], [3, 1], [3, 2], [4, 3], [10, 15], [50, 100]];
  for (let i = 0; i < 14; i++) cases.push([2 + rnd(40), rnd(45)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];M=10**9+7\ndp=[0]*(k+1);dp[0]=1\nfor i in range(2,n+1):\n    ndp=[0]*(k+1);s=0\n    for j in range(k+1):\n        s=(s+dp[j])%M\n        if j>=i:s=(s-dp[j-i])%M\n        ndp[j]=s\n    dp=ndp\nprint(dp[k])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();long M=1000000007L;long[]dp=new long[k+1];dp[0]=1;for(int i=2;i<=n;i++){long[]ndp=new long[k+1];long s=0;for(int j=0;j<=k;j++){s=(s+dp[j])%M;if(j>=i)s=(s-dp[j-i]+M)%M;ndp[j]=s;}dp=ndp;}System.out.println(dp[k]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;const long long M=1000000007LL;vector<long long>dp(k+1,0);dp[0]=1;for(int i=2;i<=n;i++){vector<long long>ndp(k+1,0);long long s=0;for(int j=0;j<=k;j++){s=(s+dp[j])%M;if(j>=i)s=(s-dp[j-i]+M)%M;ndp[j]=s;}dp.swap(ndp);}cout<<dp[k]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long dp[1005],ndp[1005];\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;const long long M=1000000007LL;dp[0]=1;for(int i=2;i<=n;i++){long long s=0;for(int j=0;j<=k;j++){s=(s+dp[j])%M;if(j>=i)s=(s-dp[j-i]+M)%M;ndp[j]=s;}for(int j=0;j<=k;j++)dp[j]=ndp[j];}printf("%lld\\n",dp[k]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'k-inverse-pairs-array', title: 'K Inverse Pairs Array',
    description: 'Return the number of different arrays consisting of numbers 1..n that have exactly k inverse pairs, modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: 'Single integer: count modulo 10^9 + 7.', constraints: '1 <= n <= 1000\n0 <= k <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('j>=i', 'j>i'),
      java: rs.java.replace('j>=i', 'j>i'),
      cpp: rs.cpp.replace('j>=i', 'j>i'),
      c: rs.c.replace('j>=i', 'j>i'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['Only [1,2,3] has 0 inverse pairs.', '[1,3,2] and [2,1,3] have 1 inverse pair.'],
  }));
}

// 11. k-th-smallest-in-lexicographical-order
{
  const solve = (n, k) => {
    const steps = (cur) => {
      let res = 0, a = cur, b = cur + 1;
      while (a <= n) { res += Math.min(n + 1, b) - a; a *= 10; b *= 10; }
      return res;
    };
    let cur = 1, rem = k - 1;
    while (rem > 0) {
      const s = steps(cur);
      if (s <= rem) { cur++; rem -= s; }
      else { cur *= 10; rem--; }
    }
    return String(cur);
  };
  const cases = [[13, 2], [1, 1], [100, 10], [1000000, 500000]];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(50000), k = 1 + rnd(n);
    cases.push([n, k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]\ndef st(c):\n    r=0;a,b=c,c+1\n    while a<=n:r+=min(n+1,b)-a;a*=10;b*=10\n    return r\ncur=1;k-=1\nwhile k>0:\n    s=st(cur)\n    if s<=k:cur+=1;k-=s\n    else:cur*=10;k-=1\nprint(cur)\n`,
    java: `import java.util.*;\npublic class Solution{static long st(long n,long c){long r=0,a=c,b=c+1;while(a<=n){r+=Math.min(n+1,b)-a;a*=10;b*=10;}return r;}public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong(),k=sc.nextLong()-1,cur=1;while(k>0){long s=st(n,cur);if(s<=k){cur++;k-=s;}else{cur*=10;k--;}}System.out.println(cur);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nlong long st(long long n,long long c){long long r=0,a=c,b=c+1;while(a<=n){r+=min(n+1,b)-a;a*=10;b*=10;}return r;}\nint main(){long long n,k;if(!(cin>>n>>k))return 0;long long cur=1;k--;while(k>0){long long s=st(n,cur);if(s<=k){cur++;k-=s;}else{cur*=10;k--;}}cout<<cur<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long st(long long n,long long c){long long r=0,a=c,b=c+1;while(a<=n){long long m=n+1<b?n+1:b;r+=m-a;a*=10;b*=10;}return r;}\nint main(void){long long n,k;if(scanf("%lld%lld",&n,&k)!=2)return 0;long long cur=1;k--;while(k>0){long long s=st(n,cur);if(s<=k){cur++;k-=s;}else{cur*=10;k--;}}printf("%lld\\n",cur);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'k-th-smallest-in-lexicographical-order', title: 'K-th Smallest in Lexicographical Order',
    description: 'Given two integers n and k, return the kth lexicographically smallest integer in the range [1, n].',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: 'Single integer: kth lexicographical number.', constraints: '1 <= k <= n <= 10^9',
    primaryTopicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.trie', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s<=k', 's<k'),
      java: rs.java.replace('s<=k', 's<k'),
      cpp: rs.cpp.replace('s<=k', 's<k'),
      c: rs.c.replace('s<=k', 's<k'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['Lexicographical order is [1, 10, 11, 12, 13, 2, ...], 2nd is 10.', 'Only 1 exists.'],
  }));
}

// 12. knight-probability-in-chessboard
{
  const solve = (n, k, r0, c0) => {
    let dp = Array.from({ length: n }, () => Array(n).fill(0));
    dp[r0][c0] = 1;
    const dirs = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
    for (let step = 0; step < k; step++) {
      const ndp = Array.from({ length: n }, () => Array(n).fill(0));
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (dp[r][c] > 0) {
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n) ndp[nr][nc] += dp[r][c] / 8;
        }
      }
      dp = ndp;
    }
    let ans = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) ans += dp[r][c];
    return ans.toFixed(5);
  };
  const cases = [[3, 2, 0, 0], [1, 0, 0, 0], [5, 3, 2, 2]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([n, rnd(8), rnd(n), rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k,r0,c0=d[0],d[1],d[2],d[3]\ndp=[[0.0]*n for _ in range(n)];dp[r0][c0]=1.0\ndirs=((2,1),(2,-1),(-2,1),(-2,-1),(1,2),(1,-2),(-1,2),(-1,-2))\nfor _ in range(k):\n    ndp=[[0.0]*n for _ in range(n)]\n    for r in range(n):\n        for c in range(n):\n            if dp[r][c]>0:\n                for dr,dc in dirs:\n                    nr,nc=r+dr,c+dc\n                    if 0<=nr<n and 0<=nc<n:ndp[nr][nc]+=dp[r][c]/8.0\n    dp=ndp\nprint(f"{sum(sum(row) for row in dp):.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt(),r0=sc.nextInt(),c0=sc.nextInt();double[][]dp=new double[n][n];dp[r0][c0]=1.0;int[]dr={2,2,-2,-2,1,1,-1,-1},dc={1,-1,1,-1,2,-2,2,-2};for(int s=0;s<k;s++){double[][]ndp=new double[n][n];for(int r=0;r<n;r++)for(int c=0;c<n;c++)if(dp[r][c]>0)for(int d=0;d<8;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n)ndp[nr][nc]+=dp[r][c]/8.0;}dp=ndp;}double ans=0;for(int r=0;r<n;r++)for(int c=0;c<n;c++)ans+=dp[r][c];System.out.printf("%.5f%n",ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <iomanip>\nusing namespace std;\nint main(){int n,k,r0,c0;if(!(cin>>n>>k>>r0>>c0))return 0;vector<vector<double>>dp(n,vector<double>(n,0.0));dp[r0][c0]=1.0;int dr[8]={2,2,-2,-2,1,1,-1,-1},dc[8]={1,-1,1,-1,2,-2,2,-2};for(int s=0;s<k;s++){vector<vector<double>>ndp(n,vector<double>(n,0.0));for(int r=0;r<n;r++)for(int c=0;c<n;c++)if(dp[r][c]>0)for(int d=0;d<8;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n)ndp[nr][nc]+=dp[r][c]/8.0;}dp.swap(ndp);}double ans=0;for(int r=0;r<n;r++)for(int c=0;c<n;c++)ans+=dp[r][c];cout<<fixed<<setprecision(5)<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\ndouble dp[30][30],ndp[30][30];int dr[8]={2,2,-2,-2,1,1,-1,-1},dc[8]={1,-1,1,-1,2,-2,2,-2};\nint main(void){int n,k,r0,c0;if(scanf("%d%d%d%d",&n,&k,&r0,&c0)!=4)return 0;for(int r=0;r<n;r++)for(int c=0;c<n;c++)dp[r][c]=0;dp[r0][c0]=1.0;for(int s=0;s<k;s++){for(int r=0;r<n;r++)for(int c=0;c<n;c++)ndp[r][c]=0;for(int r=0;r<n;r++)for(int c=0;c<n;c++)if(dp[r][c]>0)for(int d=0;d<8;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<n&&nc>=0&&nc<n)ndp[nr][nc]+=dp[r][c]/8.0;}for(int r=0;r<n;r++)for(int c=0;c<n;c++)dp[r][c]=ndp[r][c];}double ans=0;for(int r=0;r<n;r++)for(int c=0;c<n;c++)ans+=dp[r][c];printf("%.5f\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'knight-probability-in-chessboard', title: 'Knight Probability in Chessboard',
    description: 'A knight starts at (row, column) on an n x n chessboard and makes k random moves. Return the probability (to 5 decimal places) that it remains on the board after k moves.',
    inputFormat: 'Lines 1..4: n, k, row, column.', outputFormat: 'Probability formatted to 5 decimal places.', constraints: '1 <= n <= 25\n0 <= k <= 100\n0 <= row, column <= n - 1',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('/8.0', '/4.0'),
      java: rs.java.replace('/8.0', '/4.0'),
      cpp: rs.cpp.replace('/8.0', '/4.0'),
      c: rs.c.replace('/8.0', '/4.0'),
    },
    pairs: cases, makeCase: ([n, k, r, c]) => ({ input: `${n}\n${k}\n${r}\n${c}\n`, output: solve(n, k, r, c) }),
    explanations: ['2/8 * 2/8 = 0.06250.', '0 moves keeps knight on board with probability 1.00000.'],
  }));
}

// 13. longest-arithmetic-subsequence
{
  const solve = (a) => {
    const n = a.length;
    const dp = Array.from({ length: n }, () => new Map());
    let ans = 2;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < i; j++) {
        const d = a[i] - a[j];
        const v = (dp[j].get(d) || 1) + 1;
        dp[i].set(d, v);
        if (v > ans) ans = v;
      }
    }
    return String(ans);
  };
  const cases = [[3, 6, 9, 12], [9, 4, 7, 2, 10], [20, 1, 15, 3, 10, 5, 8]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(16) }, () => rnd(40)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);dp=[{} for _ in range(n)];ans=2\nfor i in range(n):\n    for j in range(i):\n        diff=a[i]-a[j];v=dp[j].get(diff,1)+1;dp[i][diff]=v\n        if v>ans:ans=v\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int[][]dp=new int[n][1005];int ans=2;for(int i=0;i<n;i++)for(int j=0;j<i;j++){int d=a[i]-a[j]+500;dp[i][d]=Math.max(2,dp[j][d]+1);ans=Math.max(ans,dp[i][d]);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];vector<vector<int>>dp(n,vector<int>(1005,1));int ans=2;for(int i=0;i<n;i++)for(int j=0;j<i;j++){int d=a[i]-a[j]+500;dp[i][d]=max(dp[i][d],dp[j][d]+1);ans=max(ans,dp[i][d]);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],dp[1005][1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int ans=2;for(int i=0;i<n;i++)for(int j=0;j<i;j++){int d=a[i]-a[j]+500,v=(dp[j][d]?dp[j][d]:1)+1;if(v>dp[i][d])dp[i][d]=v;if(dp[i][d]>ans)ans=dp[i][d];}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-arithmetic-subsequence', title: 'Longest Arithmetic Subsequence',
    description: 'Given an array nums of integers, return the length of the longest arithmetic subsequence in nums.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: maximum length.', constraints: '2 <= nums.length <= 1000\n0 <= nums[i] <= 500',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.subsequence-dp', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[j].get(diff,1)+1', '2'),
      java: rs.java.replace('dp[j][d]+1', '2'),
      cpp: rs.cpp.replace('dp[j][d]+1', '2'),
      c: rs.c.replace('dp[j][d]:1)+1', '1)+0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Entire array [3,6,9,12] is arithmetic.', 'Subsequence [4,7,10] has length 3.'],
  }));
}

// 14. longest-arithmetic-subsequence-of-given-difference
{
  const solve = (a, d) => {
    const dp = new Map();
    let ans = 1;
    for (const x of a) {
      const v = (dp.get(x - d) || 0) + 1;
      dp.set(x, v);
      if (v > ans) ans = v;
    }
    return String(ans);
  };
  const cases = [[[1, 2, 3, 4], 1], [[1, 3, 5, 7], 1], [[1, 5, 7, 8, 5, 3, 4, 2, 1], -2]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(18) }, () => rnd(30) - 10), rnd(7) - 3]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];diff=d[1+d[0]];dp={};ans=0\nfor x in a:dp[x]=dp.get(x-diff,0)+1;ans=max(ans,dp[x])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int d=sc.nextInt(),ans=0;HashMap<Integer,Integer>dp=new HashMap<>();for(int x:a){int v=dp.getOrDefault(x-d,0)+1;dp.put(x,v);ans=Math.max(ans,v);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int d,ans=0;cin>>d;unordered_map<int,int>dp;for(int x:a){int v=dp[x-d]+1;dp[x]=v;ans=max(ans,v);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],dp[60005];\nint main(void){int n,d;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&d);int ans=0,OFF=30000;for(int i=0;i<n;i++){int v=dp[a[i]-d+OFF]+1;dp[a[i]+OFF]=v;if(v>ans)ans=v;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-arithmetic-subsequence-of-given-difference', title: 'Longest Arithmetic Subsequence of Given Difference',
    description: 'Given an integer array arr and an integer difference, return the length of the longest subsequence in arr that is an arithmetic sequence with step difference.',
    inputFormat: 'Line 1: n. Line 2: n integers (arr). Line 3: difference.', outputFormat: 'Single integer: maximum length.', constraints: '1 <= arr.length <= 10^5\n-10^4 <= arr[i], difference <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.subsequence-dp', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x-diff', 'x+diff'),
      java: rs.java.replace('x-d', 'x+d'),
      cpp: rs.cpp.replace('x-d', 'x+d'),
      c: rs.c.replace('a[i]-d', 'a[i]+d'),
    },
    pairs: cases, makeCase: ([a, d]) => ({ input: `${a.length}\n${a.join(' ')}\n${d}\n`, output: solve(a, d) }),
    explanations: ['[1,2,3,4] has length 4.', 'No two elements differ by 1, so length 1.'],
  }));
}

// 15. longest-binary-subsequence-less-than-or-equal-to-k
{
  const solve = (s, k) => {
    let val = 0, pow = 1, cnt = 0;
    for (let i = s.length - 1; i >= 0; i--) {
      if (s[i] === '0') cnt++;
      else if (pow <= k && val + pow <= k) { val += pow; cnt++; }
      if (pow <= k) pow *= 2;
    }
    return String(cnt);
  };
  const cases = [['1001010', 5], ['00101001', 1], ['1111', 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(20);
    cases.push([Array.from({ length: n }, () => String(rnd(2))).join(''), 1 + rnd(50)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');k=int(d[1]);v=0;p=1;c=0\nfor ch in reversed(s):\n    if ch=='0':c+=1\n    elif p<=k and v+p<=k:v+=p;c+=1\n    if p<=k:p*=2\nprint(c)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");long k=sc.nextLong(),v=0,p=1;int c=0;for(int i=s.length()-1;i>=0;i--){if(s.charAt(i)=='0')c++;else if(p<=k&&v+p<=k){v+=p;c++;}if(p<=k)p*=2;}System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;long long k;if(!(cin>>raw>>k))return 0;for(char c:raw)if(c!='"')s+=c;long long v=0,p=1;int cnt=0;for(int i=(int)s.size()-1;i>=0;i--){if(s[i]=='0')cnt++;else if(p<=k&&v+p<=k){v+=p;cnt++;}if(p<=k)p*=2;}cout<<cnt<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar raw[1005],s[1005];\nint main(void){long long k;if(scanf("%1000s%lld",raw,&k)!=2)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];long long v=0,p=1;int cnt=0;for(int i=n-1;i>=0;i--){if(s[i]=='0')cnt++;else if(p<=k&&v+p<=k){v+=p;cnt++;}if(p<=k)p*=2;}printf("%d\\n",cnt);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-binary-subsequence-less-than-or-equal-to-k', title: 'Longest Binary Subsequence Less Than or Equal to K',
    description: 'Given a binary string s and positive integer k, return the length of the longest subsequence of s that makes up a binary number <= k.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Single integer: maximum subsequence length.', constraints: '1 <= s.length <= 1000\n1 <= k <= 10^9',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("v+p<=k", "v+p<k"),
      java: rs.java.replace("v+p<=k", "v+p<k"),
      cpp: rs.cpp.replace("v+p<=k", "v+p<k"),
      c: rs.c.replace("v+p<=k", "v+p<k"),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['"00010" = 2 <= 5 has length 5.', '"000001" = 1 <= 1 has length 6.'],
  }));
}

// 16. longest-chunked-palindrome-decomposition
{
  const solve = (t) => {
    let l = 0, r = t.length - 1, ans = 0, L = '', R = '';
    while (l <= r) {
      if (l === r && L === '') { ans++; break; }
      L += t[l++];
      R = t[r--] + R;
      if (L === R) { ans += (l - 1 === r + 1 ? 1 : 2); L = ''; R = ''; }
      else if (l > r) { ans++; break; }
    }
    return String(ans);
  };
  const cases = ['ghiabcdefhelloadamhelloabcdefghi', 'merchant', 'antaprezatepzapreanta', 'aaa'];
  for (let i = 0; i < 16; i++) {
    const half = Array.from({ length: 2 + rnd(6) }, () => String.fromCharCode(97 + rnd(4))).join('');
    cases.push(half + (rnd(2) ? 'z' : '') + half);
  }
  const rs = {
    python: `import sys\nt=sys.stdin.read().strip().strip('"')\nl,r=0,len(t)-1;ans=0;L=R=''\nwhile l<r:\n    L+=t[l];R=t[r]+R;l+=1;r-=1\n    if L==R:ans+=2;L=R=''\nif l==r or L:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String t=sc.next().replace("\\"",""),L="",R="";int l=0,r=t.length()-1,ans=0;while(l<r){L=L+t.charAt(l++);R=t.charAt(r--)+R;if(L.equals(R)){ans+=2;L="";R="";}}if(l==r||!L.isEmpty())ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,t;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')t+=c;int l=0,r=(int)t.size()-1,ans=0;string L,R;while(l<r){L+=t[l++];R=t[r--]+R;if(L==R){ans+=2;L.clear();R.clear();}}if(l==r||!L.empty())ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar raw[1005],t[1005];\nint main(void){if(scanf("%1000s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')t[n++]=raw[i];int l=0,r=n-1,ans=0,ls=0;while(l<r){int len=l-ls+1;if(strncmp(t+ls,t+r,len)==0){ans+=2;ls=l+1;}l++;r--;}if(l==r||ls<=l-1)ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-chunked-palindrome-decomposition', title: 'Longest Chunked Palindrome Decomposition',
    description: 'Split string text into the maximum number k of non-empty substrings such that subtext[i] == subtext[k-1-i] for all i.',
    inputFormat: 'Single lowercase string text.', outputFormat: 'Single integer: maximum k.', constraints: '1 <= text.length <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if l==r or L:', 'if False:'),
      java: rs.java.replace('if(l==r||!L.isEmpty())', 'if(false)'),
      cpp: rs.cpp.replace('if(l==r||!L.empty())', 'if(false)'),
      c: rs.c.replace('if(l==r||ls<=l-1)', 'if(0)'),
    },
    pairs: cases, makeCase: (t) => ({ input: `${t}\n`, output: solve(t) }),
    explanations: ['(ghi)(abcdef)(hello)(adam)(hello)(abcdef)(ghi) has 7 chunks.', 'Cannot be split further, so 1.'],
  }));
}

// 17. longest-consecutive-sequence
{
  const solve = (a) => {
    const s = new Set(a);
    let best = 0;
    for (const x of s) if (!s.has(x - 1)) {
      let y = x;
      while (s.has(y + 1)) y++;
      best = Math.max(best, y - x + 1);
    }
    return String(best);
  };
  const cases = [[100, 4, 200, 1, 3, 2], [0, 3, 7, 2, 5, 8, 4, 6, 0, 1], [10]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(20) }, () => rnd(25) - 5));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ns=set(d[1:1+d[0]]);best=0\nfor x in s:\n    if x-1 not in s:\n        y=x\n        while y+1 in s:y+=1\n        best=max(best,y-x+1)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();HashSet<Integer>s=new HashSet<>();for(int i=0;i<n;i++)s.add(sc.nextInt());int best=0;for(int x:s)if(!s.contains(x-1)){int y=x;while(s.contains(y+1))y++;best=Math.max(best,y-x+1);}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;unordered_set<int>s;for(int i=0;i<n;i++){int x;cin>>x;s.insert(x);}int best=0;for(int x:s)if(!s.count(x-1)){int y=x;while(s.count(y+1))y++;best=max(best,y-x+1);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){int u=*(int*)x,v=*(int*)y;return u<v?-1:u>v?1:0;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);if(!n){puts("0");return 0;}qsort(a,n,sizeof(int),cmp);int best=1,cur=1;for(int i=1;i<n;i++){if(a[i]==a[i-1])continue;if(a[i]==a[i-1]+1)cur++;else cur=1;if(cur>best)best=cur;}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-consecutive-sequence', title: 'Longest Consecutive Sequence',
    description: 'Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence in O(n) expected time.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: longest consecutive sequence length.', constraints: '0 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['union-rank'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('y+1 in s', 'y+2 in s'),
      java: rs.java.replace('s.contains(y+1)', 's.contains(y+2)'),
      cpp: rs.cpp.replace('s.count(y+1)', 's.count(y+2)'),
      c: rs.c.replace('a[i]==a[i-1]+1', 'a[i]==a[i-1]+2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,2,3,4] has length 4.', '[0..8] has length 9.'],
  }));
}

// 18. longest-cycle-in-a-graph
{
  const solve = (e) => {
    const n = e.length, vis = Array(n).fill(0);
    let ans = -1, timer = 1;
    for (let i = 0; i < n; i++) {
      if (vis[i]) continue;
      const start = timer;
      let u = i;
      while (u !== -1 && !vis[u]) { vis[u] = timer++; u = e[u]; }
      if (u !== -1 && vis[u] >= start) ans = Math.max(ans, timer - vis[u]);
    }
    return String(ans);
  };
  const cases = [[3, 3, 4, 2, 3], [2, -1, 3, 1], [-1, -1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(18);
    cases.push(Array.from({ length: n }, (_, u) => { if (rnd(5) === 0) return -1; let v = rnd(n); if (v === u) v = (u + 1) % n; return v; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];e=d[1:1+n];vis=[0]*n;ans=-1;t=1\nfor i in range(n):\n    if vis[i]:continue\n    st=t;u=i\n    while u!=-1 and not vis[u]:vis[u]=t;t+=1;u=e[u]\n    if u!=-1 and vis[u]>=st:ans=max(ans,t-vis[u])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]e=new int[n],vis=new int[n];for(int i=0;i<n;i++)e[i]=sc.nextInt();int ans=-1,t=1;for(int i=0;i<n;i++){if(vis[i]!=0)continue;int st=t,u=i;while(u!=-1&&vis[u]==0){vis[u]=t++;u=e[u];}if(u!=-1&&vis[u]>=st)ans=Math.max(ans,t-vis[u]);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>e(n),vis(n,0);for(int i=0;i<n;i++)cin>>e[i];int ans=-1,t=1;for(int i=0;i<n;i++){if(vis[i])continue;int st=t,u=i;while(u!=-1&&!vis[u]){vis[u]=t++;u=e[u];}if(u!=-1&&vis[u]>=st)ans=max(ans,t-vis[u]);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint e[100005],vis[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",e+i);vis[i]=0;}int ans=-1,t=1;for(int i=0;i<n;i++){if(vis[i])continue;int st=t,u=i;while(u!=-1&&!vis[u]){vis[u]=t++;u=e[u];}if(u!=-1&&vis[u]>=st&&t-vis[u]>ans)ans=t-vis[u];}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-cycle-in-a-graph', title: 'Longest Cycle in a Graph',
    description: 'Given a directed graph of n nodes where each node has at most one outgoing edge edges[i] (or -1 if none), return the length of the longest cycle, or -1 if no cycle exists.',
    inputFormat: 'Line 1: n. Line 2: n integers (edges).', outputFormat: 'Single integer: longest cycle length, or -1.', constraints: '2 <= n <= 10^5\n-1 <= edges[i] < n',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', patternIds: ['topological-sort'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('vis[u]>=st', 'True'),
      java: rs.java.replace('vis[u]>=st', 'true'),
      cpp: rs.cpp.replace('vis[u]>=st', 'true'),
      c: rs.c.replace('vis[u]>=st', '1'),
    },
    pairs: cases, makeCase: (e) => ({ input: `${e.length}\n${e.join(' ')}\n`, output: solve(e) }),
    explanations: ['Cycle 2 -> 4 -> 3 -> 2 has length 3.', 'No cycle exists, so -1.'],
  }));
}

// 19. longest-ideal-subsequence
{
  const solve = (s, k) => {
    const dp = Array(26).fill(0);
    for (const ch of s) {
      const c = ch.charCodeAt(0) - 97;
      let best = 0;
      for (let j = Math.max(0, c - k); j <= Math.min(25, c + k); j++) best = Math.max(best, dp[j]);
      dp[c] = best + 1;
    }
    return String(Math.max(...dp));
  };
  const cases = [['acfgbd', 2], ['abcd', 3], ['azaz', 0]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(20);
    cases.push([Array.from({ length: n }, () => String.fromCharCode(97 + rnd(10))).join(''), rnd(6)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');k=int(d[1]);dp=[0]*26\nfor ch in s:\n    c=ord(ch)-97;dp[c]=max(dp[max(0,c-k):min(26,c+k+1)])+1\nprint(max(dp))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int k=sc.nextInt();int[]dp=new int[26];int ans=0;for(int i=0;i<s.length();i++){int c=s.charAt(i)-'a',b=0;for(int j=Math.max(0,c-k);j<=Math.min(25,c+k);j++)b=Math.max(b,dp[j]);dp[c]=b+1;ans=Math.max(ans,dp[c]);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string raw,s;int k;if(!(cin>>raw>>k))return 0;for(char c:raw)if(c!='"')s+=c;int dp[26]={0},ans=0;for(char ch:s){int c=ch-'a',b=0;for(int j=max(0,c-k);j<=min(25,c+k);j++)b=max(b,dp[j]);dp[c]=b+1;ans=max(ans,dp[c]);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[100005],s[100005];int dp[26];\nint main(void){int k;if(scanf("%100000s%d",raw,&k)!=2)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];int ans=0;for(int i=0;i<n;i++){int c=s[i]-'a',b=0;int l=c-k>0?c-k:0,r=c+k<25?c+k:25;for(int j=l;j<=r;j++)if(dp[j]>b)b=dp[j];dp[c]=b+1;if(dp[c]>ans)ans=dp[c];}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-ideal-subsequence', title: 'Longest Ideal Subsequence',
    description: 'Return the length of the longest subsequence of s where every two adjacent characters have alphabet distance <= k.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Single integer: longest ideal subsequence length.', constraints: '1 <= s.length <= 10^5\n0 <= k <= 25',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.subsequence-dp', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c+k+1', 'c+k'),
      java: rs.java.replace('c+k', 'c+k-1'),
      cpp: rs.cpp.replace('c+k', 'c+k-1'),
      c: rs.c.replace('c+k<25?c+k:25', 'c+k-1<25?c+k-1:25'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['"acbd" has length 4.', 'Entire "abcd" is ideal.'],
  }));
}

// 20. longest-increasing-path-in-a-matrix
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const memo = Array.from({ length: m }, () => Array(n).fill(0));
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const dfs = (r, c) => {
      if (memo[r][c]) return memo[r][c];
      let b = 1;
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] > g[r][c]) b = Math.max(b, 1 + dfs(nr, nc));
      }
      return (memo[r][c] = b);
    };
    let ans = 1;
    for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) ans = Math.max(ans, dfs(r, c));
    return String(ans);
  };
  const cases = [
    [[9, 9, 4], [6, 6, 8], [2, 1, 1]],
    [[3, 4, 5], [3, 2, 6], [2, 2, 1]],
    [[1]],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(6), n = 1 + rnd(6);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(25))));
  }
  const rs = {
    python: `import sys\nsys.setrecursionlimit(100000)\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];memo=[[0]*n for _ in range(m)]\ndef dfs(r,c):\n    if memo[r][c]:return memo[r][c]\n    b=1\n    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc=r+dr,c+dc\n        if 0<=nr<m and 0<=nc<n and g[nr][nc]>g[r][c]:b=max(b,1+dfs(nr,nc))\n    memo[r][c]=b;return b\nprint(max(dfs(r,c) for r in range(m) for c in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{static int m,n;static int[][]g,memo;static int[]dr={1,-1,0,0},dc={0,0,1,-1};static int dfs(int r,int c){if(memo[r][c]!=0)return memo[r][c];int b=1;for(int d=0;d<4;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<m&&nc>=0&&nc<n&&g[nr][nc]>g[r][c])b=Math.max(b,1+dfs(nr,nc));}return memo[r][c]=b;}public static void main(String[]z){Scanner sc=new Scanner(System.in);m=sc.nextInt();n=sc.nextInt();g=new int[m][n];memo=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int ans=1;for(int i=0;i<m;i++)for(int j=0;j<n;j++)ans=Math.max(ans,dfs(i,j));System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint m,n,dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};vector<vector<int>>g,memo;\nint dfs(int r,int c){if(memo[r][c])return memo[r][c];int b=1;for(int d=0;d<4;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<m&&nc>=0&&nc<n&&g[nr][nc]>g[r][c])b=max(b,1+dfs(nr,nc));}return memo[r][c]=b;}\nint main(){if(!(cin>>m>>n))return 0;g.assign(m,vector<int>(n));memo.assign(m,vector<int>(n,0));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int ans=1;for(int i=0;i<m;i++)for(int j=0;j<n;j++)ans=max(ans,dfs(i,j));cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint m,n,g[205][205],memo[205][205],dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};\nint dfs(int r,int c){if(memo[r][c])return memo[r][c];int b=1;for(int d=0;d<4;d++){int nr=r+dr[d],nc=c+dc[d];if(nr>=0&&nr<m&&nc>=0&&nc<n&&g[nr][nc]>g[r][c]){int v=1+dfs(nr,nc);if(v>b)b=v;}}return memo[r][c]=b;}\nint main(void){if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){scanf("%d",&g[i][j]);memo[i][j]=0;}int ans=1;for(int i=0;i<m;i++)for(int j=0;j<n;j++){int v=dfs(i,j);if(v>ans)ans=v;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-increasing-path-in-a-matrix', title: 'Longest Increasing Path in a Matrix',
    description: 'Given an m x n integers matrix, return the length of the longest strictly increasing path moving in four cardinal directions.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer: longest increasing path length.', constraints: '1 <= m, n <= 200\n0 <= matrix[i][j] <= 2^31 - 1',
    primaryTopicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', patternIds: ['topological-sort'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('g[nr][nc]>g[r][c]', 'g[nr][nc]>=g[r][c]'),
      java: rs.java.replace('g[nr][nc]>g[r][c]', 'g[nr][nc]>=g[r][c]'),
      cpp: rs.cpp.replace('g[nr][nc]>g[r][c]', 'g[nr][nc]>=g[r][c]'),
      c: rs.c.replace('g[nr][nc]>g[r][c]', 'g[nr][nc]>=g[r][c]'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['[1, 2, 6, 9] has length 4.', '[3, 4, 5, 6] has length 4.'],
  }));
}

// 21. longest-increasing-subsequence-ii
{
  const solve = (a, k) => {
    const mx = Math.max(...a), dp = Array(mx + 1).fill(0);
    let ans = 0;
    for (const x of a) {
      let best = 0;
      for (let v = Math.max(1, x - k); v < x; v++) best = Math.max(best, dp[v]);
      dp[x] = Math.max(dp[x], best + 1);
      ans = Math.max(ans, dp[x]);
    }
    return String(ans);
  };
  const cases = [[[4, 2, 1, 4, 3, 4, 5, 8, 15], 3], [[7, 4, 5, 1, 8, 12, 4, 7], 5], [[1, 5], 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(18);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), 1 + rnd(10)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];mx=max(a)+1;sg=[0]*(2*mx)\ndef upd(i,v):\n    i+=mx\n    if v<=sg[i]:return\n    sg[i]=v\n    while i>1:i>>=1;sg[i]=max(sg[2*i],sg[2*i+1])\ndef qry(l,r):\n    l+=mx;r+=mx;res=0\n    while l<r:\n        if l&1:res=max(res,sg[l]);l+=1\n        if r&1:r-=1;res=max(res,sg[r])\n        l>>=1;r>>=1\n    return res\nfor x in a:upd(x,qry(max(1,x-k),x)+1)\nprint(sg[1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=1;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();mx=Math.max(mx,a[i]);}mx++;int k=sc.nextInt();int[]sg=new int[2*mx];for(int x:a){int l=Math.max(1,x-k)+mx,r=x+mx,res=0;while(l<r){if((l&1)==1)res=Math.max(res,sg[l++]);if((r&1)==1)res=Math.max(res,sg[--r]);l>>=1;r>>=1;}int i=x+mx,v=res+1;if(v>sg[i]){sg[i]=v;while(i>1){i>>=1;sg[i]=Math.max(sg[2*i],sg[2*i+1]);}}}System.out.println(sg[1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,mx=1;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];mx=max(mx,a[i]);}mx++;int k;cin>>k;vector<int>sg(2*mx,0);for(int x:a){int l=max(1,x-k)+mx,r=x+mx,res=0;while(l<r){if(l&1)res=max(res,sg[l++]);if(r&1)res=max(res,sg[--r]);l>>=1;r>>=1;}int i=x+mx,v=res+1;if(v>sg[i]){sg[i]=v;while(i>1){i>>=1;sg[i]=max(sg[2*i],sg[2*i+1]);}}}cout<<sg[1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],sg[200010];\nint main(void){int n,k,mx=1;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]>mx)mx=a[i];}mx++;scanf("%d",&k);for(int t=0;t<n;t++){int x=a[t],l=(x-k>1?x-k:1)+mx,r=x+mx,res=0;while(l<r){if(l&1){if(sg[l]>res)res=sg[l];l++;}if(r&1){r--;if(sg[r]>res)res=sg[r];}l>>=1;r>>=1;}int i=x+mx,v=res+1;if(v>sg[i]){sg[i]=v;while(i>1){i>>=1;sg[i]=sg[2*i]>sg[2*i+1]?sg[2*i]:sg[2*i+1];}}}printf("%d\\n",sg[1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-increasing-subsequence-ii', title: 'Longest Increasing Subsequence II',
    description: 'Return the length of the longest strictly increasing subsequence of nums such that adjacent elements in the subsequence differ by at most k.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums). Line 3: k.', outputFormat: 'Single integer: maximum length.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i], k <= 10^5',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.segment-tree', patternIds: ['segment-tree'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(1,x-k)', '1'),
      java: rs.java.replace('Math.max(1,x-k)', '1'),
      cpp: rs.cpp.replace('max(1,x-k)', '1'),
      c: rs.c.replace('(x-k>1?x-k:1)', '1'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[1,3,4,5,8] has length 5.', '[4,5,8,12] has length 4.'],
  }));
}

// 22. longest-nice-subarray
{
  const solve = (a) => {
    let l = 0, mask = 0, ans = 0;
    for (let r = 0; r < a.length; r++) {
      while ((mask & a[r]) !== 0) mask ^= a[l++];
      mask |= a[r];
      ans = Math.max(ans, r - l + 1);
    }
    return String(ans);
  };
  const cases = [[1, 3, 8, 48, 10], [3, 1, 5, 11, 13], [1, 2, 4, 8]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(18) }, () => 1 + rnd(64)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];l=mask=ans=0\nfor r,x in enumerate(a):\n    while mask&x:mask^=a[l];l+=1\n    mask|=x;ans=max(ans,r-l+1)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int l=0,m=0,ans=0;for(int r=0;r<n;r++){while((m&a[r])!=0)m^=a[l++];m|=a[r];ans=Math.max(ans,r-l+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int l=0,m=0,ans=0;for(int r=0;r<n;r++){while(m&a[r])m^=a[l++];m|=a[r];ans=max(ans,r-l+1);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int l=0,m=0,ans=0;for(int r=0;r<n;r++){while(m&a[r])m^=a[l++];m|=a[r];if(r-l+1>ans)ans=r-l+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12G.push(buildAdvSpec({
    slug: 'longest-nice-subarray', title: 'Longest Nice Subarray',
    description: 'A subarray is nice if the bitwise AND of every pair of elements in different positions is 0. Return the length of the longest nice subarray.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: longest nice subarray length.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitmask', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mask^=a[l]', 'mask=0'),
      java: rs.java.replace('m^=a[l++]', 'm=0;l=r'),
      cpp: rs.cpp.replace('m^=a[l++]', 'm=0;l=r'),
      c: rs.c.replace('m^=a[l++]', 'm=0;l=r'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[3, 8, 48] has pairwise AND = 0.', 'No two elements have 0 AND, so length 1.'],
  }));
}

module.exports = { advancedLegacyRepairBatch12G };
