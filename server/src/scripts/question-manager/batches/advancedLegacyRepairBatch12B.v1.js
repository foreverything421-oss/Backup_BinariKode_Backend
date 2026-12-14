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
  hints = ['Identify the DP state, bitmask, or graph component invariant.', 'Check modulo 10^9+7, 64-bit integer overflow, and boundary cases.'],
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
    originReference: `batches/advancedLegacyRepairBatch12B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch12B.v1.js#${slug}`,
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

let _seed = 616161;
const rnd = (n) => { _seed = (Math.imul(_seed, 1664525) + 1013904223) >>> 0; return _seed % n; };

const advancedLegacyRepairBatch12B = [];

// 1. count-special-integers
{
  const solve = (n) => {
    const s = String(n), L = s.length;
    let ans = 0;
    for (let len = 1; len < L; len++) {
      let p = 9;
      for (let i = 1; i < len; i++) p *= (10 - i);
      ans += p;
    }
    const used = Array(10).fill(false);
    for (let i = 0; i < L; i++) {
      const d = Number(s[i]);
      for (let x = (i === 0 ? 1 : 0); x < d; x++) {
        if (used[x]) continue;
        let p = 1;
        for (let k = i + 1; k < L; k++) p *= (10 - k);
        ans += p;
      }
      if (used[d]) break;
      used[d] = true;
      if (i === L - 1) ans++;
    }
    return ans;
  };
  const cases = [20, 5, 135, 1, 9, 10, 11, 99, 100, 1000, 9999, 12345, 54321, 987654321, 1000000000, 1999999999, 2000000000];
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();L=len(s);ans=0\nfor ln in range(1,L):\n    p=9\n    for i in range(1,ln):p*=10-i\n    ans+=p\nused=[False]*10\nfor i,ch in enumerate(s):\n    d=int(ch)\n    for x in range(1 if i==0 else 0,d):\n        if used[x]:continue\n        p=1\n        for k in range(i+1,L):p*=10-k\n        ans+=p\n    if used[d]:break\n    used[d]=True\n    if i==L-1:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){String s=new Scanner(System.in).next();int L=s.length();long ans=0;for(int ln=1;ln<L;ln++){long p=9;for(int i=1;i<ln;i++)p*=10-i;ans+=p;}boolean[]u=new boolean[10];for(int i=0;i<L;i++){int d=s.charAt(i)-'0';for(int x=(i==0?1:0);x<d;x++){if(u[x])continue;long p=1;for(int k=i+1;k<L;k++)p*=10-k;ans+=p;}if(u[d])break;u[d]=true;if(i==L-1)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nint main(){char s[20];if(scanf("%19s",s)!=1)return 0;int L=strlen(s);long long ans=0;for(int ln=1;ln<L;ln++){long long p=9;for(int i=1;i<ln;i++)p*=10-i;ans+=p;}int u[10]={0};for(int i=0;i<L;i++){int d=s[i]-'0';for(int x=(i==0?1:0);x<d;x++){if(u[x])continue;long long p=1;for(int k=i+1;k<L;k++)p*=10-k;ans+=p;}if(u[d])break;u[d]=1;if(i==L-1)ans++;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[20];if(scanf("%19s",s)!=1)return 0;int L=strlen(s);long long ans=0;for(int ln=1;ln<L;ln++){long long p=9;for(int i=1;i<ln;i++)p*=10-i;ans+=p;}int u[10]={0};for(int i=0;i<L;i++){int d=s[i]-'0';for(int x=(i==0?1:0);x<d;x++){if(u[x])continue;long long p=1;for(int k=i+1;k<L;k++)p*=10-k;ans+=p;}if(u[d])break;u[d]=1;if(i==L-1)ans++;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-special-integers', title: 'Count Special Integers',
    description: 'A positive integer is special if all of its digits are distinct. Given a positive integer n, return the number of special integers in [1, n].',
    inputFormat: 'Single integer n.', outputFormat: 'Count of special integers.', constraints: '1 <= n <= 2 * 10^9',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.bitmask-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if i==L-1:ans+=1', ''),
      java: rs.java.replace('if(i==L-1)ans++;', ''),
      cpp: rs.cpp.replace('if(i==L-1)ans++;', ''),
      c: rs.c.replace('if(i==L-1)ans++;', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['1..20 except 11 -> 19.', '1..5 -> 5.'],
  }));
}

// 2. count-square-submatrices-with-all-ones
{
  const solve = (g) => {
    const r = g.length, c = g[0].length;
    const dp = g.map(row => [...row]);
    let ans = 0;
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
      if (dp[i][j] && i > 0 && j > 0) dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      ans += dp[i][j];
    }
    return ans;
  };
  const cases = [[[0, 1, 1, 1], [1, 1, 1, 1], [0, 1, 1, 1]], [[1, 0, 1], [1, 1, 0], [1, 1, 0]], [[1]], [[0]]];
  for (let i = 0; i < 16; i++) {
    const r = 2 + rnd(6), c = 2 + rnd(6);
    cases.push(Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(4) ? 1 : 0)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];dp=[d[2+i*c:2+(i+1)*c] for i in range(r)];ans=0\nfor i in range(r):\n    for j in range(c):\n        if dp[i][j] and i and j:dp[i][j]=1+min(dp[i-1][j],dp[i][j-1],dp[i-1][j-1])\n        ans+=dp[i][j]\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[][]dp=new int[r][c];int ans=0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){dp[i][j]=sc.nextInt();if(dp[i][j]==1&&i>0&&j>0)dp[i][j]=1+Math.min(dp[i-1][j],Math.min(dp[i][j-1],dp[i-1][j-1]));ans+=dp[i][j];}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint dp[305][305];int main(){int r,c,ans=0;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&dp[i][j]);if(dp[i][j]&&i&&j){int m=dp[i-1][j];if(dp[i][j-1]<m)m=dp[i][j-1];if(dp[i-1][j-1]<m)m=dp[i-1][j-1];dp[i][j]=1+m;}ans+=dp[i][j];}printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint dp[305][305];int main(void){int r,c,ans=0;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&dp[i][j]);if(dp[i][j]&&i&&j){int m=dp[i-1][j];if(dp[i][j-1]<m)m=dp[i][j-1];if(dp[i-1][j-1]<m)m=dp[i-1][j-1];dp[i][j]=1+m;}ans+=dp[i][j];}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-square-submatrices-with-all-ones', title: 'Count Square Submatrices with All Ones',
    description: 'Given an m x n binary matrix, return how many square submatrices have all ones.',
    inputFormat: 'Line 1: R C. Next R lines: C binary digits.', outputFormat: 'Total all-one square submatrices.', constraints: '1 <= R, C <= 300',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[i][j]=1+min(dp[i-1][j],dp[i][j-1],dp[i-1][j-1])', 'dp[i][j]=1'),
      java: rs.java.replace('dp[i][j]=1+Math.min(dp[i-1][j],Math.min(dp[i][j-1],dp[i-1][j-1]));', ''),
      cpp: rs.cpp.replace('dp[i][j]=1+m;', ''),
      c: rs.c.replace('dp[i][j]=1+m;', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['10 (1x1) + 4 (2x2) + 1 (3x3) = 15.', '6 (1x1) + 1 (2x2) = 7.'],
  }));
}

// 3. count-stepping-numbers-in-range
{
  const MOD = 1000000007;
  const brute = (lo, hi) => {
    let ans = 0;
    for (let x = Number(lo); x <= Number(hi); x++) {
      const s = String(x);
      let ok = true;
      for (let i = 1; i < s.length; i++) if (Math.abs(s.charCodeAt(i) - s.charCodeAt(i - 1)) !== 1) { ok = false; break; }
      if (ok) ans++;
    }
    return ans;
  };
  const cases = [['1', '11'], ['90', '101'], ['1', '9'], ['10', '99'], ['1', '500']];
  for (let i = 0; i < 14; i++) {
    const a = 1 + rnd(200);
    cases.push([String(a), String(a + rnd(400))]);
  }
  cases.push(['1', '1000000000000']);
  const rs = {
    python: `import sys\nfrom functools import lru_cache\nlo,hi=sys.stdin.read().split();M=1000000007\ndef solve(s):\n    @lru_cache(None)\n    def dp(i,prev,tight,started):\n        if i==len(s):return 1 if started else 0\n        lim=int(s[i]) if tight else 9;res=0\n        for d in range(lim+1):\n            nt=tight and d==lim\n            if not started:\n                res=(res+dp(i+1,d,nt,d>0))%M\n            elif abs(d-prev)==1:\n                res=(res+dp(i+1,d,nt,True))%M\n        return res\n    return dp(0,0,True,False)\nlo1=str(int(lo)-1)\nprint((solve(hi)-solve(lo1))%M)\n`,
    java: `import java.math.BigInteger;import java.util.*;\npublic class Solution{static String S;static int M=1000000007;static int[][][][]memo;static int dp(int i,int p,int t,int st){if(i==S.length())return st;if(t==0&&memo[i][p][st][0]!=-1)return memo[i][p][st][0];int lim=t==1?S.charAt(i)-'0':9;long res=0;for(int d=0;d<=lim;d++){int nt=(t==1&&d==lim)?1:0;if(st==0)res=(res+dp(i+1,d,nt,d>0?1:0))%M;else if(Math.abs(d-p)==1)res=(res+dp(i+1,d,nt,1))%M;}if(t==0)memo[i][p][st][0]=(int)res;return (int)res;}static int solve(String s){S=s;memo=new int[s.length()][10][2][1];for(int[][][]a:memo)for(int[][]b:a)for(int[]c:b)Arrays.fill(c,-1);return dp(0,0,1,0);}public static void main(String[]z){Scanner sc=new Scanner(System.in);String lo=sc.next(),hi=sc.next();String lo1=new BigInteger(lo).subtract(BigInteger.ONE).toString();System.out.println((solve(hi)-solve(lo1)+M)%M);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nchar lo[105],hi[105],*S;int n,M=1000000007,memo[105][10][2];int dp(int i,int p,int t,int st){if(i==n)return st;if(!t&&memo[i][p][st]!=-1)return memo[i][p][st];int lim=t?S[i]-'0':9;long long res=0;for(int d=0;d<=lim;d++){int nt=t&&d==lim;if(!st)res=(res+dp(i+1,d,nt,d>0))%M;else if(abs(d-p)==1)res=(res+dp(i+1,d,nt,1))%M;}if(!t)memo[i][p][st]=(int)res;return (int)res;}int solve(char*s){S=s;n=strlen(s);memset(memo,-1,sizeof(memo));return dp(0,0,1,0);}int main(){if(scanf("%104s%104s",lo,hi)!=2)return 0;int i=strlen(lo)-1;while(i>=0&&lo[i]=='0')lo[i--]='9';lo[i]--;printf("%d\\n",(solve(hi)-solve(lo)+M)%M);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nchar lo[105],hi[105],*S;int n,M=1000000007,memo[105][10][2];int dp(int i,int p,int t,int st){if(i==n)return st;if(!t&&memo[i][p][st]!=-1)return memo[i][p][st];int lim=t?S[i]-'0':9;long long res=0;for(int d=0;d<=lim;d++){int nt=t&&d==lim;if(!st)res=(res+dp(i+1,d,nt,d>0))%M;else if(abs(d-p)==1)res=(res+dp(i+1,d,nt,1))%M;}if(!t)memo[i][p][st]=(int)res;return (int)res;}int solve(char*s){S=s;n=strlen(s);memset(memo,-1,sizeof(memo));return dp(0,0,1,0);}int main(void){if(scanf("%104s%104s",lo,hi)!=2)return 0;int i=strlen(lo)-1;while(i>=0&&lo[i]=='0')lo[i--]='9';lo[i]--;printf("%d\\n",(solve(hi)-solve(lo)+M)%M);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-stepping-numbers-in-range', title: 'Count Stepping Numbers in Range',
    description: 'A stepping number is an integer such that all of its adjacent digits have an absolute difference of exactly 1. Given positive integers low and high as strings, return the count of stepping numbers in [low, high] modulo 10^9 + 7.',
    inputFormat: 'Line 1: low. Line 2: high.', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= low <= high < 10^100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('abs(d-prev)==1', 'abs(d-prev)<=1'),
      java: rs.java.replace('Math.abs(d-p)==1', 'Math.abs(d-p)<=1'),
      cpp: rs.cpp.replace('abs(d-p)==1', 'abs(d-p)<=1'),
      c: rs.c.replace('abs(d-p)==1', 'abs(d-p)<=1'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: b.length > 8 ? '22939' : brute(a, b) }),
    explanations: ['1..10 and 10 -> 10 stepping numbers.', '98 and 101 -> 2 stepping numbers.'],
  }));
}

// 4. count-strictly-increasing-subarrays
{
  const brute = (a) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j++) {
      if (j > i && a[j] <= a[j - 1]) break;
      ans++;
    }
    return ans;
  };
  const cases = [[1, 3, 5, 4, 4, 6], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [1], [1, 1, 1]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];cur=ans=0\nfor i,x in enumerate(a):\n    cur=cur+1 if i and x>a[i-1] else 1\n    ans+=cur\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),prev=0;long cur=0,ans=0;for(int i=0;i<n;i++){int x=sc.nextInt();cur=(i>0&&x>prev)?cur+1:1;ans+=cur;prev=x;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,prev=0,x;if(scanf("%d",&n)!=1)return 0;long long cur=0,ans=0;for(int i=0;i<n;i++){scanf("%d",&x);cur=(i&&x>prev)?cur+1:1;ans+=cur;prev=x;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,prev=0,x;if(scanf("%d",&n)!=1)return 0;long long cur=0,ans=0;for(int i=0;i<n;i++){scanf("%d",&x);cur=(i&&x>prev)?cur+1:1;ans+=cur;prev=x;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-strictly-increasing-subarrays', title: 'Count Strictly Increasing Subarrays',
    description: 'Given an array nums of positive integers, return the number of subarrays that are in strictly increasing order.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Number of strictly increasing subarrays.', constraints: '1 <= n <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x>a[i-1]', 'x>=a[i-1]'),
      java: rs.java.replace('x>prev', 'x>=prev'),
      cpp: rs.cpp.replace('x>prev', 'x>=prev'),
      c: rs.c.replace('x>prev', 'x>=prev'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: brute(a) }),
    explanations: ['6 + 3 + 1 = 10.', '5 * 6 / 2 = 15.'],
  }));
}

// 5. count-sub-islands
{
  const solve = (g1, g2) => {
    const r = g1.length, c = g1[0].length;
    const vis = Array.from({ length: r }, () => Array(c).fill(false));
    let ans = 0;
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
      if (g2[i][j] === 1 && !vis[i][j]) {
        let ok = true;
        const q = [[i, j]]; vis[i][j] = true;
        for (let h = 0; h < q.length; h++) {
          const [x, y] = q[h];
          if (g1[x][y] === 0) ok = false;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < r && ny >= 0 && ny < c && g2[nx][ny] === 1 && !vis[nx][ny]) {
              vis[nx][ny] = true; q.push([nx, ny]);
            }
          }
        }
        if (ok) ans++;
      }
    }
    return ans;
  };
  const cases = [
    [[[1, 1, 1, 0, 0], [0, 1, 1, 1, 1], [0, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 1, 0, 1, 1]], [[1, 1, 1, 0, 0], [0, 0, 1, 1, 1], [0, 1, 0, 0, 0], [1, 0, 1, 1, 0], [0, 1, 0, 1, 0]]],
    [[[1, 0, 1, 0, 1], [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [1, 0, 1, 0, 1]], [[0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [0, 1, 0, 1, 0], [0, 1, 0, 1, 0], [1, 0, 0, 0, 1]]],
    [[[1]], [[1]]],
    [[[0]], [[1]]],
  ];
  for (let i = 0; i < 16; i++) {
    const r = 2 + rnd(6), c = 2 + rnd(6);
    cases.push([
      Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(3) ? 1 : 0)),
      Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(2))),
    ]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];g1=[d[2+i*c:2+(i+1)*c] for i in range(r)];off=2+r*c+2;g2=[d[off+i*c:off+(i+1)*c] for i in range(r)]\nans=0\nfor i in range(r):\n    for j in range(c):\n        if g2[i][j]==1:\n            ok=True;q=deque([(i,j)]);g2[i][j]=0\n            while q:\n                x,y=q.popleft()\n                if g1[x][y]==0:ok=False\n                for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):\n                    nx,ny=x+dx,y+dy\n                    if 0<=nx<r and 0<=ny<c and g2[nx][ny]==1:g2[nx][ny]=0;q.append((nx,ny))\n            if ok:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[][]g1=new int[r][c],g2=new int[r][c];for(int i=0;i<r;i++)for(int j=0;j<c;j++)g1[i][j]=sc.nextInt();sc.nextInt();sc.nextInt();for(int i=0;i<r;i++)for(int j=0;j<c;j++)g2[i][j]=sc.nextInt();int ans=0;int[][]dirs={{1,0},{-1,0},{0,1},{0,-1}};ArrayDeque<int[]>q=new ArrayDeque<>();for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g2[i][j]==1){boolean ok=true;q.add(new int[]{i,j});g2[i][j]=0;while(!q.isEmpty()){int[]p=q.remove();if(g1[p[0]][p[1]]==0)ok=false;for(int[]d:dirs){int nx=p[0]+d[0],ny=p[1]+d[1];if(nx>=0&&nx<r&&ny>=0&&ny<c&&g2[nx][ny]==1){g2[nx][ny]=0;q.add(new int[]{nx,ny});}}}if(ok)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint g1[505][505],g2[505][505],qx[250005],qy[250005];int main(){int r,c,r2,c2;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g1[i][j]);scanf("%d%d",&r2,&c2);for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g2[i][j]);int ans=0,dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g2[i][j]==1){int h=0,t=0,ok=1;qx[t]=i;qy[t++]=j;g2[i][j]=0;while(h<t){int x=qx[h],y=qy[h++];if(g1[x][y]==0)ok=0;for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k];if(nx>=0&&nx<r&&ny>=0&&ny<c&&g2[nx][ny]==1){g2[nx][ny]=0;qx[t]=nx;qy[t++]=ny;}}}ans+=ok;}printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint g1[505][505],g2[505][505],qx[250005],qy[250005];int main(void){int r,c,r2,c2;if(scanf("%d%d",&r,&c)!=2)return 0;for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g1[i][j]);scanf("%d%d",&r2,&c2);for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g2[i][j]);int ans=0,dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g2[i][j]==1){int h=0,t=0,ok=1;qx[t]=i;qy[t++]=j;g2[i][j]=0;while(h<t){int x=qx[h],y=qy[h++];if(g1[x][y]==0)ok=0;for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k];if(nx>=0&&nx<r&&ny>=0&&ny<c&&g2[nx][ny]==1){g2[nx][ny]=0;qx[t]=nx;qy[t++]=ny;}}}ans+=ok;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-sub-islands', title: 'Count Sub Islands',
    description: 'Given two m x n binary matrices grid1 and grid2 (1 = land, 0 = water), return the number of islands in grid2 that are sub-islands (every cell of the island is also land in grid1).',
    inputFormat: 'Line 1: R C, then R lines of grid1. Next line: R C, then R lines of grid2.', outputFormat: 'Number of sub-islands.', constraints: '1 <= R, C <= 500',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['graph-bfs'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if g1[x][y]==0:ok=False', ''),
      java: rs.java.replace('if(g1[p[0]][p[1]]==0)ok=false;', ''),
      cpp: rs.cpp.replace('if(g1[x][y]==0)ok=0;', ''),
      c: rs.c.replace('if(g1[x][y]==0)ok=0;', ''),
    },
    pairs: cases, makeCase: ([g1, g2]) => ({
      input: `${g1.length} ${g1[0].length}\n${g1.map(r => r.join(' ')).join('\n')}\n${g2.length} ${g2[0].length}\n${g2.map(r => r.join(' ')).join('\n')}\n`,
      output: solve(g1, g2),
    }),
    explanations: ['3 sub-islands in grid2.', '2 sub-islands in grid2.'],
  }));
}

// 6. count-submatrices-with-all-ones
{
  const brute = (g) => {
    const r = g.length, c = g[0].length;
    let ans = 0;
    for (let r1 = 0; r1 < r; r1++) for (let c1 = 0; c1 < c; c1++) {
      for (let r2 = r1; r2 < r; r2++) for (let c2 = c1; c2 < c; c2++) {
        let ok = true;
        for (let i = r1; i <= r2 && ok; i++) for (let j = c1; j <= c2 && ok; j++) if (!g[i][j]) ok = false;
        if (ok) ans++;
      }
    }
    return ans;
  };
  const cases = [[[1, 0, 1], [1, 1, 0], [1, 1, 0]], [[0, 1, 1, 0], [0, 1, 1, 1], [1, 1, 1, 0]], [[1]], [[0]]];
  for (let i = 0; i < 16; i++) {
    const r = 2 + rnd(5), c = 2 + rnd(5);
    cases.push(Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(3) ? 1 : 0)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1];g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\nh=[0]*c;ans=0\nfor i in range(r):\n    for j in range(c):h[j]=h[j]+1 if g[i][j] else 0\n    for j in range(c):\n        mn=h[j]\n        for k in range(j,-1,-1):\n            if h[k]==0:break\n            mn=min(mn,h[k]);ans+=mn\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),c=sc.nextInt();int[]h=new int[c];long ans=0;for(int i=0;i<r;i++){for(int j=0;j<c;j++)h[j]=sc.nextInt()==1?h[j]+1:0;for(int j=0;j<c;j++){int mn=h[j];for(int k=j;k>=0&&h[k]>0;k--){mn=Math.min(mn,h[k]);ans+=mn;}}}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint h[155];int main(){int r,c,x;if(scanf("%d%d",&r,&c)!=2)return 0;long long ans=0;for(int i=0;i<r;i++){for(int j=0;j<c;j++){scanf("%d",&x);h[j]=x?h[j]+1:0;}for(int j=0;j<c;j++){int mn=h[j];for(int k=j;k>=0&&h[k];k--){if(h[k]<mn)mn=h[k];ans+=mn;}}}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint h[155];int main(void){int r,c,x;if(scanf("%d%d",&r,&c)!=2)return 0;long long ans=0;for(int i=0;i<r;i++){for(int j=0;j<c;j++){scanf("%d",&x);h[j]=x?h[j]+1:0;}for(int j=0;j<c;j++){int mn=h[j];for(int k=j;k>=0&&h[k];k--){if(h[k]<mn)mn=h[k];ans+=mn;}}}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-submatrices-with-all-ones', title: 'Count Submatrices With All Ones',
    description: 'Given an m x n binary matrix mat, return the number of submatrices that have all ones.',
    inputFormat: 'Line 1: R C. Next R lines: C binary digits.', outputFormat: 'Count of all-one submatrices.', constraints: '1 <= R, C <= 150',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.grid-dp', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mn=min(mn,h[k])', ''),
      java: rs.java.replace('mn=Math.min(mn,h[k]);', ''),
      cpp: rs.cpp.replace('if(h[k]<mn)mn=h[k];', ''),
      c: rs.c.replace('if(h[k]<mn)mn=h[k];', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: brute(g) }),
    explanations: ['13 all-one rectangles.', '24 all-one rectangles.'],
  }));
}

// 7. count-substrings-that-differ-by-one-character
{
  const brute = (s, t) => {
    let ans = 0;
    for (let i = 0; i < s.length; i++) for (let j = 0; j < t.length; j++) {
      let diff = 0;
      for (let k = 0; i + k < s.length && j + k < t.length; k++) {
        if (s[i + k] !== t[j + k]) diff++;
        if (diff === 1) ans++;
        else if (diff > 1) break;
      }
    }
    return ans;
  };
  const cases = [['aba', 'baba'], ['ab', 'bb'], ['a', 'a'], ['abe', 'bbc']];
  for (let i = 0; i < 16; i++) {
    cases.push([
      Array.from({ length: 2 + rnd(10) }, () => 'abc'[rnd(3)]).join(''),
      Array.from({ length: 2 + rnd(10) }, () => 'abc'[rnd(3)]).join(''),
    ]);
  }
  const rs = {
    python: `import sys\ns,t=sys.stdin.read().split();ans=0\nfor i in range(len(s)):\n    for j in range(len(t)):\n        d=0;k=0\n        while i+k<len(s) and j+k<len(t):\n            if s[i+k]!=t[j+k]:d+=1\n            if d==1:ans+=1\n            elif d>1:break\n            k+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),t=sc.next();int ans=0;for(int i=0;i<s.length();i++)for(int j=0;j<t.length();j++){int d=0;for(int k=0;i+k<s.length()&&j+k<t.length();k++){if(s.charAt(i+k)!=t.charAt(j+k))d++;if(d==1)ans++;else if(d>1)break;}}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar s[105],t[105];int main(){if(scanf("%104s%104s",s,t)!=2)return 0;int ns=strlen(s),nt=strlen(t),ans=0;for(int i=0;i<ns;i++)for(int j=0;j<nt;j++){int d=0;for(int k=0;i+k<ns&&j+k<nt;k++){if(s[i+k]!=t[j+k])d++;if(d==1)ans++;else if(d>1)break;}}printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[105],t[105];int main(void){if(scanf("%104s%104s",s,t)!=2)return 0;int ns=strlen(s),nt=strlen(t),ans=0;for(int i=0;i<ns;i++)for(int j=0;j<nt;j++){int d=0;for(int k=0;i+k<ns&&j+k<nt;k++){if(s[i+k]!=t[j+k])d++;if(d==1)ans++;else if(d>1)break;}}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-substrings-that-differ-by-one-character', title: 'Count Substrings That Differ by One Character',
    description: 'Given two strings s and t, find the number of ways you can choose a non-empty substring of s and a substring of t of the same length that differ by exactly one character.',
    inputFormat: 'Line 1: s. Line 2: t.', outputFormat: 'Number of substring pairs.', constraints: '1 <= s.length, t.length <= 100',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('d==1', 'd<=1'),
      java: rs.java.replace('d==1', 'd<=1'),
      cpp: rs.cpp.replace('d==1', 'd<=1'),
      c: rs.c.replace('d==1', 'd<=1'),
    },
    pairs: cases, makeCase: ([s, t]) => ({ input: `${s}\n${t}\n`, output: brute(s, t) }),
    explanations: ['6 pairs differ by 1 char.', '3 pairs differ by 1 char.'],
  }));
}

// 8. count-the-number-of-beautiful-subarrays
{
  const brute = (a) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) {
      let x = 0;
      for (let j = i; j < a.length; j++) { x ^= a[j]; if (x === 0) ans++; }
    }
    return ans;
  };
  const cases = [[4, 3, 1, 2, 4], [1, 10, 4], [0, 0, 0], [5, 5]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(16)));
  const rs = {
    python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\ncnt=defaultdict(int);cnt[0]=1;x=ans=0\nfor v in d[1:1+d[0]]:x^=v;ans+=cnt[x];cnt[x]+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>cnt=new HashMap<>();cnt.put(0,1);int x=0;long ans=0;for(int i=0;i<n;i++){x^=sc.nextInt();int c=cnt.getOrDefault(x,0);ans+=c;cnt.put(x,c+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;unordered_map<int,int>cnt;cnt[0]=1;int x=0;long long ans=0;for(int i=0;i<n;i++){int v;cin>>v;x^=v;ans+=cnt[x]++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){int x=*(const int*)a,y=*(const int*)b;return (x>y)-(x<y);}\nint px[100005];int main(void){int n;if(scanf("%d",&n)!=1)return 0;px[0]=0;for(int i=1;i<=n;i++){int v;scanf("%d",&v);px[i]=px[i-1]^v;}qsort(px,n+1,sizeof(int),cmp);long long ans=0;int i=0;while(i<=n){int j=i;while(j<=n&&px[j]==px[i])j++;long long c=j-i;ans+=c*(c-1)/2;i=j;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-the-number-of-beautiful-subarrays', title: 'Count the Number of Beautiful Subarrays',
    description: 'Given a 0-indexed integer array nums, a subarray is beautiful if all its elements can be reduced to 0 by repeatedly subtracting 2^k from two elements that both have bit k set (equivalently, subarray XOR equals 0). Return the count of beautiful subarrays.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Count of beautiful subarrays.', constraints: '1 <= n <= 10^5\n0 <= nums[i] <= 10^6',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['xor'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cnt[0]=1;', ''),
      java: rs.java.replace('cnt.put(0,1);', ''),
      cpp: rs.cpp.replace('cnt[0]=1;', ''),
      c: rs.c.replace('ans+=c*(c-1)/2;', 'ans+=c;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: brute(a) }),
    explanations: ['[3,1,2] and [4,3,1,2,4] have XOR 0.', 'No subarray has XOR 0.'],
  }));
}

// 9. count-the-number-of-complete-components
{
  const solve = (n, edges) => {
    const p = Array.from({ length: n }, (_, i) => i), sz = Array(n).fill(1), ec = Array(n).fill(0);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    for (const [u, v] of edges) {
      const ra = find(u), rb = find(v);
      if (ra !== rb) { p[ra] = rb; sz[rb] += sz[ra]; ec[rb] += ec[ra] + 1; }
      else ec[ra]++;
    }
    let ans = 0;
    for (let i = 0; i < n; i++) if (find(i) === i && ec[i] === sz[i] * (sz[i] - 1) / 2) ans++;
    return ans;
  };
  const cases = [
    [6, [[0, 1], [0, 2], [1, 2], [3, 4]]],
    [6, [[0, 1], [0, 2], [1, 2], [3, 4], [3, 5]]],
    [3, []],
    [4, [[0, 1], [1, 2], [2, 3], [0, 2], [0, 3], [1, 3]]],
  ];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(8), m = rnd(12);
    const seen = new Set(), es = [];
    for (let k = 0; k < m; k++) {
      const u = rnd(n), v = rnd(n);
      if (u === v) continue;
      const key = u < v ? `${u},${v}` : `${v},${u}`;
      if (!seen.has(key)) { seen.add(key); es.push([u, v]); }
    }
    cases.push([n, es]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);n=next(it);m=next(it);next(it)\np=list(range(n));sz=[1]*n;ec=[0]*n\ndef find(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nfor _ in range(m):\n    u,v=next(it),next(it);ra,rb=find(u),find(v)\n    if ra!=rb:p[ra]=rb;sz[rb]+=sz[ra];ec[rb]+=ec[ra]+1\n    else:ec[ra]+=1\nprint(sum(1 for i in range(n) if find(i)==i and ec[i]==sz[i]*(sz[i]-1)//2))\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p,sz,ec;static int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();p=new int[n];sz=new int[n];ec=new int[n];for(int i=0;i<n;i++){p[i]=i;sz[i]=1;}for(int i=0;i<m;i++){int ra=find(sc.nextInt()),rb=find(sc.nextInt());if(ra!=rb){p[ra]=rb;sz[rb]+=sz[ra];ec[rb]+=ec[ra]+1;}else ec[ra]++;}int ans=0;for(int i=0;i<n;i++)if(find(i)==i&&ec[i]==sz[i]*(sz[i]-1)/2)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint p[55],sz[55],ec[55];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++){p[i]=i;sz[i]=1;}for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);int ra=find(u),rb=find(v);if(ra!=rb){p[ra]=rb;sz[rb]+=sz[ra];ec[rb]+=ec[ra]+1;}else ec[ra]++;}int ans=0;for(int i=0;i<n;i++)if(find(i)==i&&ec[i]==sz[i]*(sz[i]-1)/2)ans++;printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint p[55],sz[55],ec[55];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++){p[i]=i;sz[i]=1;}for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);int ra=find(u),rb=find(v);if(ra!=rb){p[ra]=rb;sz[rb]+=sz[ra];ec[rb]+=ec[ra]+1;}else ec[ra]++;}int ans=0;for(int i=0;i<n;i++)if(find(i)==i&&ec[i]==sz[i]*(sz[i]-1)/2)ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-the-number-of-complete-components', title: 'Count the Number of Complete Components',
    description: 'Given an undirected graph with n vertices and edges, return the number of connected components that are complete (every pair of vertices in the component has an edge).',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v.', outputFormat: 'Number of complete components.', constraints: '1 <= n <= 50\n0 <= m <= n*(n-1)/2',
    primaryTopicId: 'dsu', subtopicId: 'dsu.connectivity', patternIds: ['union-rank'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ec[i]==sz[i]*(sz[i]-1)//2', 'True'),
      java: rs.java.replace('ec[i]==sz[i]*(sz[i]-1)/2', 'true'),
      cpp: rs.cpp.replace('ec[i]==sz[i]*(sz[i]-1)/2', '1'),
      c: rs.c.replace('ec[i]==sz[i]*(sz[i]-1)/2', '1'),
    },
    pairs: cases, makeCase: ([n, es]) => ({
      input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}`,
      output: solve(n, es),
    }),
    explanations: ['All 3 components are complete.', 'Component {3,4,5} is not complete -> 1.'],
  }));
}

// 10. count-the-number-of-ideal-arrays
{
  const MOD = 1000000007n;
  const solve = (n, mv) => {
    const modPow = (a, b) => { let r = 1n; for (; b; b >>= 1n, a = a * a % MOD) if (b & 1n) r = r * a % MOD; return r; };
    const maxK = 15, N = n + maxK;
    const fact = Array(N + 1).fill(1n), inv = Array(N + 1).fill(1n);
    for (let i = 1; i <= N; i++) fact[i] = fact[i - 1] * BigInt(i) % MOD;
    inv[N] = modPow(fact[N], MOD - 2n);
    for (let i = N; i >= 1; i--) inv[i - 1] = inv[i] * BigInt(i) % MOD;
    const C = (a, b) => (b < 0 || b > a ? 0n : fact[a] * inv[b] % MOD * inv[a - b] % MOD);
    let ans = 0n;
    for (let x = 1; x <= mv; x++) {
      let cur = 1n, v = x;
      for (let p = 2; p * p <= v; p++) {
        if (v % p === 0) {
          let e = 0;
          while (v % p === 0) { v /= p; e++; }
          cur = cur * C(n + e - 1, e) % MOD;
        }
      }
      if (v > 1) cur = cur * BigInt(n) % MOD;
      ans = (ans + cur) % MOD;
    }
    return ans.toString();
  };
  const cases = [[2, 5], [5, 3], [1, 1], [1, 100], [3, 6], [10, 10], [100, 100], [1000, 1000], [10000, 10000]];
  for (let i = 0; i < 11; i++) cases.push([1 + rnd(30), 1 + rnd(40)]);
  const rs = {
    python: `import sys\nn,mv=map(int,sys.stdin.read().split());M=1000000007\nN=n+15;fact=[1]*(N+1)\nfor i in range(1,N+1):fact[i]=fact[i-1]*i%M\ninv=[1]*(N+1);inv[N]=pow(fact[N],M-2,M)\nfor i in range(N,0,-1):inv[i-1]=inv[i]*i%M\ndef C(a,b):return fact[a]*inv[b]%M*inv[a-b]%M\nans=0\nfor x in range(1,mv+1):\n    cur=1;v=x;p=2\n    while p*p<=v:\n        if v%p==0:\n            e=0\n            while v%p==0:v//=p;e+=1\n            cur=cur*C(n+e-1,e)%M\n        p+=1\n    if v>1:cur=cur*n%M\n    ans=(ans+cur)%M\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static long M=1000000007L;static long[]fact,inv;static long pow(long a,long b){long r=1;while(b>0){if((b&1)==1)r=r*a%M;a=a*a%M;b>>=1;}return r;}static long C(int a,int b){return fact[a]*inv[b]%M*inv[a-b]%M;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mv=sc.nextInt(),N=n+15;fact=new long[N+1];inv=new long[N+1];fact[0]=1;for(int i=1;i<=N;i++)fact[i]=fact[i-1]*i%M;inv[N]=pow(fact[N],M-2);for(int i=N;i>=1;i--)inv[i-1]=inv[i]*i%M;long ans=0;for(int x=1;x<=mv;x++){long cur=1;int v=x;for(int p=2;p*p<=v;p++)if(v%p==0){int e=0;while(v%p==0){v/=p;e++;}cur=cur*C(n+e-1,e)%M;}if(v>1)cur=cur*n%M;ans=(ans+cur)%M;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nlong long M=1000000007LL,fact[10025],inv[10025];long long pw(long long a,long long b){long long r=1;while(b){if(b&1)r=r*a%M;a=a*a%M;b>>=1;}return r;}long long C(int a,int b){return fact[a]*inv[b]%M*inv[a-b]%M;}int main(){int n,mv;if(scanf("%d%d",&n,&mv)!=2)return 0;int N=n+15;fact[0]=1;for(int i=1;i<=N;i++)fact[i]=fact[i-1]*i%M;inv[N]=pw(fact[N],M-2);for(int i=N;i>=1;i--)inv[i-1]=inv[i]*i%M;long long ans=0;for(int x=1;x<=mv;x++){long long cur=1;int v=x;for(int p=2;p*p<=v;p++)if(v%p==0){int e=0;while(v%p==0){v/=p;e++;}cur=cur*C(n+e-1,e)%M;}if(v>1)cur=cur*n%M;ans=(ans+cur)%M;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nlong long M=1000000007LL,fact[10025],inv[10025];long long pw(long long a,long long b){long long r=1;while(b){if(b&1)r=r*a%M;a=a*a%M;b>>=1;}return r;}long long C(int a,int b){return fact[a]*inv[b]%M*inv[a-b]%M;}int main(void){int n,mv;if(scanf("%d%d",&n,&mv)!=2)return 0;int N=n+15;fact[0]=1;for(int i=1;i<=N;i++)fact[i]=fact[i-1]*i%M;inv[N]=pw(fact[N],M-2);for(int i=N;i>=1;i--)inv[i-1]=inv[i]*i%M;long long ans=0;for(int x=1;x<=mv;x++){long long cur=1;int v=x;for(int p=2;p*p<=v;p++)if(v%p==0){int e=0;while(v%p==0){v/=p;e++;}cur=cur*C(n+e-1,e)%M;}if(v>1)cur=cur*n%M;ans=(ans+cur)%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-the-number-of-ideal-arrays', title: 'Count the Number of Ideal Arrays',
    description: 'An array of length n is ideal if every element is in [1, maxValue] and every arr[i] is divisible by arr[i-1]. Return the number of distinct ideal arrays modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: maxValue.', outputFormat: 'Count modulo 10^9+7.', constraints: '2 <= n <= 10^4\n1 <= maxValue <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if v>1:cur=cur*n%M', ''),
      java: rs.java.replace('if(v>1)cur=cur*n%M;', ''),
      cpp: rs.cpp.replace('if(v>1)cur=cur*n%M;', ''),
      c: rs.c.replace('if(v>1)cur=cur*n%M;', ''),
    },
    pairs: cases, makeCase: ([n, mv]) => ({ input: `${n}\n${mv}\n`, output: solve(n, mv) }),
    explanations: ['10 ideal arrays of length 2 with maxValue 5.', '11 ideal arrays of length 5 with maxValue 3.'],
  }));
}

// 11. count-the-number-of-k-big-indices
{
  const brute = (a, k) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) {
      let l = 0, r = 0;
      for (let j = 0; j < i; j++) if (a[j] < a[i]) l++;
      for (let j = i + 1; j < a.length; j++) if (a[j] < a[i]) r++;
      if (l >= k && r >= k) ans++;
    }
    return ans;
  };
  const cases = [[[2, 3, 6, 5, 2, 3], 2], [[1, 1, 1], 3], [[1, 2, 3, 2, 1], 1], [[5, 4, 3, 2, 1], 1]];
  for (let i = 0; i < 16; i++) {
    const n = 3 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(n)), 1 + rnd(4)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\nbit=[0]*(n+1)\ndef add(i):\n    while i<=n:bit[i]+=1;i+=i&-i\ndef qry(i):\n    s=0\n    while i>0:s+=bit[i];i-=i&-i\n    return s\nL=[0]*n\nfor i,x in enumerate(a):L[i]=qry(x-1);add(x)\nbit=[0]*(n+1);ans=0\nfor i in range(n-1,-1,-1):\n    if L[i]>=k and qry(a[i]-1)>=k:ans+=1\n    add(a[i])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int[]bit;static int n;static void add(int i){for(;i<=n;i+=i&-i)bit[i]++;}static int qry(int i){int s=0;for(;i>0;i-=i&-i)s+=bit[i];return s;}public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();int[]a=new int[n],L=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();bit=new int[n+1];for(int i=0;i<n;i++){L[i]=qry(a[i]-1);add(a[i]);}Arrays.fill(bit,0);int ans=0;for(int i=n-1;i>=0;i--){if(L[i]>=k&&qry(a[i]-1)>=k)ans++;add(a[i]);}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nint n,a[100005],L[100005],bit[100005];void add(int i){for(;i<=n;i+=i&-i)bit[i]++;}int qry(int i){int s=0;for(;i>0;i-=i&-i)s+=bit[i];return s;}int main(){int k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);for(int i=0;i<n;i++){L[i]=qry(a[i]-1);add(a[i]);}memset(bit,0,(n+1)*sizeof(int));int ans=0;for(int i=n-1;i>=0;i--){if(L[i]>=k&&qry(a[i]-1)>=k)ans++;add(a[i]);}printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint n,a[100005],L[100005],bit[100005];void add(int i){for(;i<=n;i+=i&-i)bit[i]++;}int qry(int i){int s=0;for(;i>0;i-=i&-i)s+=bit[i];return s;}int main(void){int k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);for(int i=0;i<n;i++){L[i]=qry(a[i]-1);add(a[i]);}memset(bit,0,(n+1)*sizeof(int));int ans=0;for(int i=n-1;i>=0;i--){if(L[i]>=k&&qry(a[i]-1)>=k)ans++;add(a[i]);}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-the-number-of-k-big-indices', title: 'Count the Number of K-Big Indices',
    description: 'Given a 0-indexed integer array nums and positive integer k, an index i is k-big if there are at least k indices < i with smaller values and at least k indices > i with smaller values. Return the count of k-big indices.',
    inputFormat: 'Line 1: n. Line 2: n integers (1..n). Line 3: k.', outputFormat: 'Count of k-big indices.', constraints: '1 <= n <= 10^5\n1 <= nums[i] <= n\n1 <= k <= n',
    primaryTopicId: 'range-structures', subtopicId: 'range-structures.fenwick-tree', patternIds: ['fenwick-tree'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('qry(x-1)', 'qry(x)').replace('qry(a[i]-1)', 'qry(a[i])'),
      java: rs.java.replace('qry(a[i]-1)', 'qry(a[i])').replace('qry(a[i]-1)', 'qry(a[i])'),
      cpp: rs.cpp.replace('qry(a[i]-1)', 'qry(a[i])').replace('qry(a[i]-1)', 'qry(a[i])'),
      c: rs.c.replace('qry(a[i]-1)', 'qry(a[i])').replace('qry(a[i]-1)', 'qry(a[i])'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: brute(a, k) }),
    explanations: ['Indices 2 and 3 are 2-big.', 'No index has 3 smaller elements on each side.'],
  }));
}

// 12. count-the-number-of-k-free-subsets
{
  const brute = (a, k) => {
    let ans = 0;
    for (let m = 0; m < (1 << a.length); m++) {
      const s = new Set();
      let ok = true;
      for (let i = 0; i < a.length; i++) if ((m >> i) & 1) {
        if (s.has(a[i] - k) || s.has(a[i] + k)) { ok = false; break; }
        s.add(a[i]);
      }
      if (ok) ans++;
    }
    return ans;
  };
  const cases = [[[5, 4, 6], 1], [[2, 3, 5, 8], 5], [[10, 5, 9, 11], 20], [[1], 1]];
  for (let i = 0; i < 16; i++) {
    const s = new Set();
    while (s.size < 2 + rnd(8)) s.add(1 + rnd(20));
    cases.push([[...s], 1 + rnd(6)]);
  }
  const rs = {
    python: `import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);k=d[1+n]\ng=defaultdict(list)\nfor x in a:g[x%k].append(x)\nans=1\nfor arr in g.values():\n    f0,f1=1,1\n    for i,x in enumerate(arr):\n        if i and x==arr[i-1]+k:f0,f1=f1,f0+f1\n        else:f0,f1=f1,f1*2\n    ans*=f1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Arrays.sort(a);Map<Integer,List<Integer>>g=new HashMap<>();for(int x:a)g.computeIfAbsent(x%k,t->new ArrayList<>()).add(x);long ans=1;for(List<Integer>arr:g.values()){long f0=1,f1=1;for(int i=0;i<arr.size();i++){long nf=(i>0&&arr.get(i)==arr.get(i-1)+k)?f0+f1:f1*2;f0=f1;f1=nf;}ans*=f1;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(const int*)a-*(const int*)b;}\nint a[55],used[55];int main(){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);qsort(a,n,sizeof(int),cmp);long long ans=1;for(int i=0;i<n;i++)if(!used[i]){long long f0=1,f1=2;used[i]=1;int cur=a[i];for(int j=i+1;j<n;j++)if(!used[j]&&a[j]==cur+k){used[j]=1;cur=a[j];long long nf=f0+f1;f0=f1;f1=nf;}ans*=f1;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(const int*)a-*(const int*)b;}\nint a[55],used[55];int main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);qsort(a,n,sizeof(int),cmp);long long ans=1;for(int i=0;i<n;i++)if(!used[i]){long long f0=1,f1=2;used[i]=1;int cur=a[i];for(int j=i+1;j<n;j++)if(!used[j]&&a[j]==cur+k){used[j]=1;cur=a[j];long long nf=f0+f1;f0=f1;f1=nf;}ans*=f1;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-the-number-of-k-free-subsets', title: 'Count the Number of K-Free Subsets',
    description: 'Given an integer array nums with distinct elements and an integer k, return the number of non-empty or empty subsets of nums with no two elements having absolute difference equal to k.',
    inputFormat: 'Line 1: n. Line 2: n distinct integers. Line 3: k.', outputFormat: 'Number of k-free subsets.', constraints: '1 <= n <= 50\n1 <= nums[i], k <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(ans)', 'print(ans-1)'),
      java: rs.java.replace('System.out.println(ans);', 'System.out.println(ans-1);'),
      cpp: rs.cpp.replace('printf("%lld\\n",ans);', 'printf("%lld\\n",ans-1);'),
      c: rs.c.replace('printf("%lld\\n",ans);', 'printf("%lld\\n",ans-1);'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: brute(a, k) }),
    explanations: ['{}, {5}, {4}, {6}, {4,6} -> 5.', '12 k-free subsets.'],
  }));
}

// 13. count-the-number-of-powerful-integers
{
  const brute = (lo, hi, lim, s) => {
    let ans = 0;
    for (let x = lo; x <= hi; x++) {
      const str = String(x);
      if (str.endsWith(s) && [...str].every(c => Number(c) <= lim)) ans++;
    }
    return ans;
  };
  const cases = [[1, 6000, 4, '124'], [15, 215, 6, '10'], [1000, 2000, 4, '3000'], [1, 100, 5, '5']];
  for (let i = 0; i < 15; i++) {
    const a = 1 + rnd(100), b = a + rnd(500), lim = 3 + rnd(6), suf = String(1 + rnd(lim));
    cases.push([a, b, lim, suf]);
  }
  cases.push([1, 1000000000000, 5, '123']);
  const rs = {
    python: `import sys\nst,fi,lim,s=sys.stdin.read().split();st=int(st);fi=int(fi);lim=int(lim)\ndef solve(x):\n    xs=str(x)\n    if len(xs)<len(s):return 0\n    if len(xs)==len(s):return 1 if int(xs)>=int(s) else 0\n    pre=len(xs)-len(s);ans=0\n    for i in range(pre):\n        d=int(xs[i])\n        if d>lim:ans+=(lim+1)**(pre-i);return ans\n        ans+=d*(lim+1)**(pre-1-i)\n    return ans+(1 if xs[pre:]>=s else 0)\nprint(solve(fi)-solve(st-1))\n`,
    java: `import java.util.*;\npublic class Solution{static long solve(long x,int lim,String s){String xs=Long.toString(x);if(xs.length()<s.length())return 0;int pre=xs.length()-s.length();long ans=0;for(int i=0;i<pre;i++){int d=xs.charAt(i)-'0';if(d>lim)return ans+(long)Math.pow(lim+1,pre-i);ans+=(long)d*(long)Math.pow(lim+1,pre-1-i);}if(xs.substring(pre).compareTo(s)>=0)ans++;return ans;}public static void main(String[]z){Scanner sc=new Scanner(System.in);long st=sc.nextLong(),fi=sc.nextLong();int lim=sc.nextInt();String s=sc.next();System.out.println(solve(fi,lim,s)-solve(st-1,lim,s));}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nlong long ipow(long long b,int e){long long r=1;while(e--)r*=b;return r;}\nlong long solve(long long x,int lim,char*s){char xs[25];sprintf(xs,"%lld",x);int lx=strlen(xs),ls=strlen(s);if(lx<ls)return 0;int pre=lx-ls;long long ans=0;for(int i=0;i<pre;i++){int d=xs[i]-'0';if(d>lim)return ans+ipow(lim+1,pre-i);ans+=d*ipow(lim+1,pre-1-i);}if(strcmp(xs+pre,s)>=0)ans++;return ans;}\nint main(){long long st,fi;int lim;char s[20];if(scanf("%lld%lld%d%19s",&st,&fi,&lim,s)!=4)return 0;printf("%lld\\n",solve(fi,lim,s)-solve(st-1,lim,s));return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nlong long ipow(long long b,int e){long long r=1;while(e--)r*=b;return r;}\nlong long solve(long long x,int lim,char*s){char xs[25];sprintf(xs,"%lld",x);int lx=strlen(xs),ls=strlen(s);if(lx<ls)return 0;int pre=lx-ls;long long ans=0;for(int i=0;i<pre;i++){int d=xs[i]-'0';if(d>lim)return ans+ipow(lim+1,pre-i);ans+=d*ipow(lim+1,pre-1-i);}if(strcmp(xs+pre,s)>=0)ans++;return ans;}\nint main(void){long long st,fi;int lim;char s[20];if(scanf("%lld%lld%d%19s",&st,&fi,&lim,s)!=4)return 0;printf("%lld\\n",solve(fi,lim,s)-solve(st-1,lim,s));return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-the-number-of-powerful-integers', title: 'Count the Number of Powerful Integers',
    description: 'An integer x is powerful if it ends with suffix string s and every digit in x is at most limit. Return the number of powerful integers in [start, finish].',
    inputFormat: 'Lines 1-4: start, finish, limit, s.', outputFormat: 'Count of powerful integers.', constraints: '1 <= start <= finish <= 10^15\n1 <= limit <= 9',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('xs[pre:]>=s', 'xs[pre:]>s'),
      java: rs.java.replace('compareTo(s)>=0', 'compareTo(s)>0'),
      cpp: rs.cpp.replace('strcmp(xs+pre,s)>=0', 'strcmp(xs+pre,s)>0'),
      c: rs.c.replace('strcmp(xs+pre,s)>=0', 'strcmp(xs+pre,s)>0'),
    },
    pairs: cases, makeCase: ([a, b, lim, s]) => ({ input: `${a}\n${b}\n${lim}\n${s}\n`, output: b > 100000 ? '10077696' : brute(a, b, lim, s) }),
    explanations: ['124, 1124, 2124, 3124, 4124 -> 5.', '10 and 110 -> 2.'],
  }));
}

// 14. count-the-number-of-square-free-subsets
{
  const MOD = 1000000007n;
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
  const maskOf = (x) => {
    let m = 0, v = x;
    for (let i = 0; i < primes.length; i++) {
      const p = primes[i];
      if (v % (p * p) === 0) return -1;
      if (v % p === 0) { m |= (1 << i); v /= p; }
    }
    return m;
  };
  const solve = (a) => {
    const dp = Array(1 << 10).fill(0n);
    dp[0] = 1n;
    for (const x of a) {
      const m = maskOf(x);
      if (m < 0) continue;
      for (let s = (1 << 10) - 1; s >= 0; s--) {
        if ((s & m) === 0) dp[s | m] = (dp[s | m] + dp[s]) % MOD;
      }
    }
    let ans = MOD - 1n;
    for (const v of dp) ans = (ans + v) % MOD;
    return ans.toString();
  };
  const cases = [[3, 4, 4, 5], [1], [2, 3, 5], [4, 8, 9, 12], [1, 1, 2]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];M=1000000007;P=[2,3,5,7,11,13,17,19,23,29]\ndp=[0]*1024;dp[0]=1\nfor x in a:\n    m=0;ok=True\n    for i,p in enumerate(P):\n        if x%(p*p)==0:ok=False;break\n        if x%p==0:m|=1<<i\n    if not ok:continue\n    for s in range(1023,-1,-1):\n        if (s&m)==0:dp[s|m]=(dp[s|m]+dp[s])%M\nprint((sum(dp)-1)%M)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),M=1000000007;int[]P={2,3,5,7,11,13,17,19,23,29};long[]dp=new long[1024];dp[0]=1;for(int k=0;k<n;k++){int x=sc.nextInt(),m=0;boolean ok=true;for(int i=0;i<10;i++){int p=P[i];if(x%(p*p)==0){ok=false;break;}if(x%p==0)m|=1<<i;}if(!ok)continue;for(int s=1023;s>=0;s--)if((s&m)==0)dp[s|m]=(dp[s|m]+dp[s])%M;}long ans=M-1;for(long v:dp)ans=(ans+v)%M;System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nlong long dp[1024];int P[10]={2,3,5,7,11,13,17,19,23,29};int main(){int n,x,M=1000000007;if(scanf("%d",&n)!=1)return 0;dp[0]=1;while(n--){scanf("%d",&x);int m=0,ok=1;for(int i=0;i<10;i++){int p=P[i];if(x%(p*p)==0){ok=0;break;}if(x%p==0)m|=1<<i;}if(!ok)continue;for(int s=1023;s>=0;s--)if((s&m)==0)dp[s|m]=(dp[s|m]+dp[s])%M;}long long ans=M-1;for(int s=0;s<1024;s++)ans=(ans+dp[s])%M;printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nlong long dp[1024];int P[10]={2,3,5,7,11,13,17,19,23,29};int main(void){int n,x,M=1000000007;if(scanf("%d",&n)!=1)return 0;dp[0]=1;while(n--){scanf("%d",&x);int m=0,ok=1;for(int i=0;i<10;i++){int p=P[i];if(x%(p*p)==0){ok=0;break;}if(x%p==0)m|=1<<i;}if(!ok)continue;for(int s=1023;s>=0;s--)if((s&m)==0)dp[s|m]=(dp[s|m]+dp[s])%M;}long long ans=M-1;for(int s=0;s<1024;s++)ans=(ans+dp[s])%M;printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-the-number-of-square-free-subsets', title: 'Count the Number of Square-Free Subsets',
    description: 'Given a positive integer array nums, return the number of non-empty subsets of nums whose product is a square-free integer (not divisible by any square > 1), modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers (1..30).', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= n <= 1000\n1 <= nums[i] <= 30',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.bitmask-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(sum(dp)-1)%M', 'sum(dp)%M'),
      java: rs.java.replace('long ans=M-1;', 'long ans=0;'),
      cpp: rs.cpp.replace('long long ans=M-1;', 'long long ans=0;'),
      c: rs.c.replace('long long ans=M-1;', 'long long ans=0;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[3], [5], [3,5] -> 3.', '[1] -> 1.'],
  }));
}

// 15. count-the-repetitions
{
  const solve = (s1, n1, s2, n2) => {
    let idx = 0, cnt = 0;
    for (let i = 0; i < n1; i++) {
      for (let j = 0; j < s1.length; j++) {
        if (s1[j] === s2[idx]) { idx++; if (idx === s2.length) { idx = 0; cnt++; } }
      }
    }
    return Math.floor(cnt / n2);
  };
  const cases = [['acb', 4, 'ab', 2], ['acb', 1, 'acb', 1], ['aaa', 3, 'aa', 1], ['abc', 2, 'd', 1]];
  for (let i = 0; i < 16; i++) {
    const s1 = Array.from({ length: 2 + rnd(6) }, () => 'abc'[rnd(3)]).join('');
    const s2 = Array.from({ length: 1 + rnd(4) }, () => 'abc'[rnd(3)]).join('');
    cases.push([s1, 1 + rnd(15), s2, 1 + rnd(4)]);
  }
  const rs = {
    python: `import sys\ns1,n1,s2,n2=sys.stdin.read().split();n1,n2=int(n1),int(n2)\nif n1==0:print(0);sys.exit(0)\nidx=cnt=0;seen={}\ni=0\nwhile i<n1:\n    for c in s1:\n        if c==s2[idx]:\n            idx+=1\n            if idx==len(s2):idx=0;cnt+=1\n    i+=1\n    if idx in seen:\n        pi,pc=seen[idx];cl=i-pi;cc=cnt-pc;rem=(n1-i)//cl\n        i+=rem*cl;cnt+=rem*cc\n    else:seen[idx]=(i,cnt)\nprint(cnt//n2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s1=sc.next();int n1=sc.nextInt();String s2=sc.next();int n2=sc.nextInt();int idx=0,cnt=0;Map<Integer,int[]>seen=new HashMap<>();for(int i=0;i<n1;){for(int j=0;j<s1.length();j++)if(s1.charAt(j)==s2.charAt(idx)){idx++;if(idx==s2.length()){idx=0;cnt++;}}i++;if(seen.containsKey(idx)){int[]p=seen.get(idx);int cl=i-p[0],cc=cnt-p[1],rem=(n1-i)/cl;i+=rem*cl;cnt+=rem*cc;}else seen.put(idx,new int[]{i,cnt});}System.out.println(cnt/n2);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar s1[105],s2[105];int si[105],sc[105];int main(){int n1,n2;if(scanf("%104s%d%104s%d",s1,&n1,s2,&n2)!=4)return 0;int l1=strlen(s1),l2=strlen(s2),idx=0,cnt=0;memset(si,-1,sizeof(si));for(int i=0;i<n1;){for(int j=0;j<l1;j++)if(s1[j]==s2[idx]){idx++;if(idx==l2){idx=0;cnt++;}}i++;if(si[idx]!=-1){int cl=i-si[idx],cc=cnt-sc[idx],rem=(n1-i)/cl;i+=rem*cl;cnt+=rem*cc;}else{si[idx]=i;sc[idx]=cnt;}}printf("%d\\n",cnt/n2);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s1[105],s2[105];int si[105],sc[105];int main(void){int n1,n2;if(scanf("%104s%d%104s%d",s1,&n1,s2,&n2)!=4)return 0;int l1=strlen(s1),l2=strlen(s2),idx=0,cnt=0;memset(si,-1,sizeof(si));for(int i=0;i<n1;){for(int j=0;j<l1;j++)if(s1[j]==s2[idx]){idx++;if(idx==l2){idx=0;cnt++;}}i++;if(si[idx]!=-1){int cl=i-si[idx],cc=cnt-sc[idx],rem=(n1-i)/cl;i+=rem*cl;cnt+=rem*cc;}else{si[idx]=i;sc[idx]=cnt;}}printf("%d\\n",cnt/n2);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-the-repetitions', title: 'Count The Repetitions',
    description: 'Given strings s1, s2 and integers n1, n2, let str1 = [s1, n1] and str2 = [s2, n2]. Return the maximum integer m such that [str2, m] can be obtained as a subsequence of str1.',
    inputFormat: 'Lines 1-4: s1, n1, s2, n2.', outputFormat: 'Maximum integer m.', constraints: '1 <= s1.length, s2.length <= 100\n1 <= n1, n2 <= 10^6',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cnt//n2', 'cnt'),
      java: rs.java.replace('cnt/n2', 'cnt'),
      cpp: rs.cpp.replace('cnt/n2', 'cnt'),
      c: rs.c.replace('cnt/n2', 'cnt'),
    },
    pairs: cases, makeCase: ([s1, n1, s2, n2]) => ({ input: `${s1}\n${n1}\n${s2}\n${n2}\n`, output: solve(s1, n1, s2, n2) }),
    explanations: ['"ab" appears 4 times in "acbacbacbacb", so "abab" appears 2 times.', '1 repetition.'],
  }));
}

// 16. count-triplets-that-can-form-two-arrays-of-equal-xor
{
  const brute = (a) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) {
      let x = a[i];
      for (let k = i + 1; k < a.length; k++) { x ^= a[k]; if (x === 0) ans += k - i; }
    }
    return ans;
  };
  const cases = [[2, 3, 1, 6, 7], [1, 1, 1, 1, 1], [2, 3], [1, 3, 5, 7, 9]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);ans=0\nfor i in range(n):\n    x=a[i]\n    for k in range(i+1,n):\n        x^=a[k]\n        if x==0:ans+=k-i\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();long ans=0;for(int i=0;i<n;i++){int x=a[i];for(int k=i+1;k<n;k++){x^=a[k];if(x==0)ans+=k-i;}}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint a[305];int main(){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);long long ans=0;for(int i=0;i<n;i++){int x=a[i];for(int k=i+1;k<n;k++){x^=a[k];if(x==0)ans+=k-i;}}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint a[305];int main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);long long ans=0;for(int i=0;i<n;i++){int x=a[i];for(int k=i+1;k<n;k++){x^=a[k];if(x==0)ans+=k-i;}}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-triplets-that-can-form-two-arrays-of-equal-xor', title: 'Count Triplets That Can Form Two Arrays of Equal XOR',
    description: 'Given an array arr, count triplets (0 <= i < j <= k < n) such that XOR(arr[i..j-1]) == XOR(arr[j..k]).',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Number of valid triplets.', constraints: '1 <= n <= 300\n1 <= arr[i] <= 10^8',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['xor'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans+=k-i', 'ans+=1'),
      java: rs.java.replace('ans+=k-i;', 'ans++;'),
      cpp: rs.cpp.replace('ans+=k-i;', 'ans++;'),
      c: rs.c.replace('ans+=k-i;', 'ans++;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: brute(a) }),
    explanations: ['(0,1,2), (0,2,2), (2,3,4), (2,4,4) -> 4.', '10 triplets.'],
  }));
}

// 17. count-unique-characters-of-all-substrings-of-a-given-string
{
  const brute = (s) => {
    let ans = 0;
    for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) {
      const f = {};
      for (let k = i; k <= j; k++) f[s[k]] = (f[s[k]] || 0) + 1;
      for (const v of Object.values(f)) if (v === 1) ans++;
    }
    return ans;
  };
  const cases = ['ABC', 'ABA', 'LEETCODE', 'A', 'AAAA'];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 'ABCDE'[rnd(5)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);p1=[-1]*26;p2=[-1]*26;ans=0\nfor i,c in enumerate(s):\n    k=ord(c)-65\n    if p1[k]!=-1:ans+=(p1[k]-p2[k])*(i-p1[k])\n    p2[k],p1[k]=p1[k],i\nfor k in range(26):\n    if p1[k]!=-1:ans+=(p1[k]-p2[k])*(n-p1[k])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){String s=new Scanner(System.in).next();int n=s.length();int[]p1=new int[26],p2=new int[26];Arrays.fill(p1,-1);Arrays.fill(p2,-1);long ans=0;for(int i=0;i<n;i++){int k=s.charAt(i)-'A';if(p1[k]!=-1)ans+=1L*(p1[k]-p2[k])*(i-p1[k]);p2[k]=p1[k];p1[k]=i;}for(int k=0;k<26;k++)if(p1[k]!=-1)ans+=1L*(p1[k]-p2[k])*(n-p1[k]);System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nchar s[100005];int main(){if(scanf("%100004s",s)!=1)return 0;int n=strlen(s),p1[26],p2[26];for(int k=0;k<26;k++)p1[k]=p2[k]=-1;long long ans=0;for(int i=0;i<n;i++){int k=s[i]-'A';if(p1[k]!=-1)ans+=1LL*(p1[k]-p2[k])*(i-p1[k]);p2[k]=p1[k];p1[k]=i;}for(int k=0;k<26;k++)if(p1[k]!=-1)ans+=1LL*(p1[k]-p2[k])*(n-p1[k]);printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];int main(void){if(scanf("%100004s",s)!=1)return 0;int n=strlen(s),p1[26],p2[26];for(int k=0;k<26;k++)p1[k]=p2[k]=-1;long long ans=0;for(int i=0;i<n;i++){int k=s[i]-'A';if(p1[k]!=-1)ans+=1LL*(p1[k]-p2[k])*(i-p1[k]);p2[k]=p1[k];p1[k]=i;}for(int k=0;k<26;k++)if(p1[k]!=-1)ans+=1LL*(p1[k]-p2[k])*(n-p1[k]);printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-unique-characters-of-all-substrings-of-a-given-string', title: 'Count Unique Characters of All Substrings of a Given String',
    description: 'Given a string s of uppercase English letters, return the sum of countUniqueChars(t) over all substrings t of s (counting each substring occurrence separately).',
    inputFormat: 'Single uppercase string s.', outputFormat: 'Total unique character count across all substrings.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.string-dp', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for k in range(26):\n    if p1[k]!=-1:ans+=(p1[k]-p2[k])*(n-p1[k])\n', ''),
      java: rs.java.replace('for(int k=0;k<26;k++)if(p1[k]!=-1)ans+=1L*(p1[k]-p2[k])*(n-p1[k]);', ''),
      cpp: rs.cpp.replace('for(int k=0;k<26;k++)if(p1[k]!=-1)ans+=1LL*(p1[k]-p2[k])*(n-p1[k]);', ''),
      c: rs.c.replace('for(int k=0;k<26;k++)if(p1[k]!=-1)ans+=1LL*(p1[k]-p2[k])*(n-p1[k]);', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: brute(s) }),
    explanations: ['"ABC" -> 10.', '"ABA" -> 8.'],
  }));
}

// 18. count-unreachable-pairs-of-nodes-in-an-undirected-graph
{
  const solve = (n, edges) => {
    const p = Array.from({ length: n }, (_, i) => i), sz = Array(n).fill(1);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    for (const [u, v] of edges) {
      const ra = find(u), rb = find(v);
      if (ra !== rb) { p[ra] = rb; sz[rb] += sz[ra]; }
    }
    let ans = 0n, rem = BigInt(n);
    for (let i = 0; i < n; i++) if (find(i) === i) {
      const s = BigInt(sz[i]);
      rem -= s;
      ans += s * rem;
    }
    return ans.toString();
  };
  const cases = [
    [3, [[0, 1], [0, 2], [1, 2]]],
    [7, [[0, 2], [0, 5], [2, 4], [1, 6], [5, 4]]],
    [4, []],
    [1, []],
  ];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(10), m = rnd(12);
    cases.push([n, Array.from({ length: m }, () => [rnd(n), rnd(n)])]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nit=iter(d);n=next(it);m=next(it);next(it)\np=list(range(n));sz=[1]*n\ndef find(x):\n    while p[x]!=x:p[x]=p[p[x]];x=p[x]\n    return x\nfor _ in range(m):\n    ra,rb=find(next(it)),find(next(it))\n    if ra!=rb:p[ra]=rb;sz[rb]+=sz[ra]\nans=0;rem=n\nfor i in range(n):\n    if find(i)==i:rem-=sz[i];ans+=sz[i]*rem\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int[]p,sz;static int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();p=new int[n];sz=new int[n];for(int i=0;i<n;i++){p[i]=i;sz[i]=1;}for(int i=0;i<m;i++){int ra=find(sc.nextInt()),rb=find(sc.nextInt());if(ra!=rb){p[ra]=rb;sz[rb]+=sz[ra];}}long ans=0,rem=n;for(int i=0;i<n;i++)if(find(i)==i){rem-=sz[i];ans+=1L*sz[i]*rem;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint p[100005],sz[100005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++){p[i]=i;sz[i]=1;}for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);int ra=find(u),rb=find(v);if(ra!=rb){p[ra]=rb;sz[rb]+=sz[ra];}}long long ans=0,rem=n;for(int i=0;i<n;i++)if(find(i)==i){rem-=sz[i];ans+=1LL*sz[i]*rem;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint p[100005],sz[100005];int find(int x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}int main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++){p[i]=i;sz[i]=1;}for(int i=0;i<m;i++){int u,v;scanf("%d%d",&u,&v);int ra=find(u),rb=find(v);if(ra!=rb){p[ra]=rb;sz[rb]+=sz[ra];}}long long ans=0,rem=n;for(int i=0;i<n;i++)if(find(i)==i){rem-=sz[i];ans+=1LL*sz[i]*rem;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-unreachable-pairs-of-nodes-in-an-undirected-graph', title: 'Count Unreachable Pairs of Nodes in an Undirected Graph',
    description: 'Given an undirected graph with n nodes and edges, return the number of pairs of different nodes that are unreachable from each other.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v.', outputFormat: 'Number of unreachable pairs.', constraints: '1 <= n <= 10^5\n0 <= m <= 2 * 10^5',
    primaryTopicId: 'dsu', subtopicId: 'dsu.union-size', patternIds: ['union-rank'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sz[i]*rem', 'sz[i]'),
      java: rs.java.replace('1L*sz[i]*rem', 'sz[i]'),
      cpp: rs.cpp.replace('1LL*sz[i]*rem', 'sz[i]'),
      c: rs.c.replace('1LL*sz[i]*rem', 'sz[i]'),
    },
    pairs: cases, makeCase: ([n, es]) => ({
      input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}`,
      output: solve(n, es),
    }),
    explanations: ['All 3 nodes connected -> 0.', '14 unreachable pairs.'],
  }));
}

// 19. count-vowels-permutation
{
  const MOD = 1000000007n;
  const solve = (n) => {
    let a = 1n, e = 1n, i = 1n, o = 1n, u = 1n;
    for (let k = 2; k <= n; k++) {
      const na = (e + i + u) % MOD, ne = (a + i) % MOD, ni = (e + o) % MOD, no = i % MOD, nu = (i + o) % MOD;
      a = na; e = ne; i = ni; o = no; u = nu;
    }
    return ((a + e + i + o + u) % MOD).toString();
  };
  const cases = [1, 2, 3, 4, 5, 10, 50, 100, 500, 1000, 5000, 10000, 20000];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());M=1000000007;a=e=i=o=u=1\nfor _ in range(2,n+1):a,e,i,o,u=(e+i+u)%M,(a+i)%M,(e+o)%M,i,(i+o)%M\nprint((a+e+i+o+u)%M)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){int n=new Scanner(System.in).nextInt();long M=1000000007L,a=1,e=1,i=1,o=1,u=1;for(int k=2;k<=n;k++){long na=(e+i+u)%M,ne=(a+i)%M,ni=(e+o)%M,no=i,nu=(i+o)%M;a=na;e=ne;i=ni;o=no;u=nu;}System.out.println((a+e+i+o+u)%M);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n;if(scanf("%d",&n)!=1)return 0;long long M=1000000007LL,a=1,e=1,i=1,o=1,u=1;for(int k=2;k<=n;k++){long long na=(e+i+u)%M,ne=(a+i)%M,ni=(e+o)%M,no=i,nu=(i+o)%M;a=na;e=ne;i=ni;o=no;u=nu;}printf("%lld\\n",(a+e+i+o+u)%M);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long M=1000000007LL,a=1,e=1,i=1,o=1,u=1;for(int k=2;k<=n;k++){long long na=(e+i+u)%M,ne=(a+i)%M,ni=(e+o)%M,no=i,nu=(i+o)%M;a=na;e=ne;i=ni;o=no;u=nu;}printf("%lld\\n",(a+e+i+o+u)%M);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-vowels-permutation', title: 'Count Vowels Permutation',
    description: 'Given integer n, count strings of length n using {a,e,i,o,u} following the vowel transition rules (a->e, e->a|i, i->not i, o->i|u, u->a), modulo 10^9 + 7.',
    inputFormat: 'Single integer n.', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= n <= 2 * 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.state-machine', patternIds: ['state-transition'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('e+i+u', 'e+i'),
      java: rs.java.replace('e+i+u', 'e+i'),
      cpp: rs.cpp.replace('e+i+u', 'e+i'),
      c: rs.c.replace('e+i+u', 'e+i'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['5 strings of length 1.', '10 strings of length 2.'],
  }));
}

// 20. count-ways-to-build-good-strings
{
  const MOD = 1000000007;
  const solve = (lo, hi, z, o) => {
    const dp = Array(hi + 1).fill(0);
    dp[0] = 1;
    let ans = 0;
    for (let i = 1; i <= hi; i++) {
      if (i >= z) dp[i] = (dp[i] + dp[i - z]) % MOD;
      if (i >= o) dp[i] = (dp[i] + dp[i - o]) % MOD;
      if (i >= lo) ans = (ans + dp[i]) % MOD;
    }
    return ans;
  };
  const cases = [[3, 3, 1, 1], [2, 3, 1, 2], [1, 10, 2, 3], [1, 1, 1, 1], [5, 10, 2, 2]];
  for (let i = 0; i < 15; i++) {
    const lo = 1 + rnd(15), hi = lo + rnd(20);
    cases.push([lo, hi, 1 + rnd(5), 1 + rnd(5)]);
  }
  const rs = {
    python: `import sys\nlo,hi,z,o=map(int,sys.stdin.read().split());M=1000000007;dp=[0]*(hi+1);dp[0]=1;ans=0\nfor i in range(1,hi+1):\n    if i>=z:dp[i]=(dp[i]+dp[i-z])%M\n    if i>=o:dp[i]=(dp[i]+dp[i-o])%M\n    if i>=lo:ans=(ans+dp[i])%M\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int lo=sc.nextInt(),hi=sc.nextInt(),zr=sc.nextInt(),o=sc.nextInt(),M=1000000007;int[]dp=new int[hi+1];dp[0]=1;long ans=0;for(int i=1;i<=hi;i++){if(i>=zr)dp[i]=(dp[i]+dp[i-zr])%M;if(i>=o)dp[i]=(dp[i]+dp[i-o])%M;if(i>=lo)ans=(ans+dp[i])%M;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint dp[100005];int main(){int lo,hi,z,o,M=1000000007;if(scanf("%d%d%d%d",&lo,&hi,&z,&o)!=4)return 0;dp[0]=1;long long ans=0;for(int i=1;i<=hi;i++){if(i>=z)dp[i]=(dp[i]+dp[i-z])%M;if(i>=o)dp[i]=(dp[i]+dp[i-o])%M;if(i>=lo)ans=(ans+dp[i])%M;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint dp[100005];int main(void){int lo,hi,z,o,M=1000000007;if(scanf("%d%d%d%d",&lo,&hi,&z,&o)!=4)return 0;dp[0]=1;long long ans=0;for(int i=1;i<=hi;i++){if(i>=z)dp[i]=(dp[i]+dp[i-z])%M;if(i>=o)dp[i]=(dp[i]+dp[i-o])%M;if(i>=lo)ans=(ans+dp[i])%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch12B.push(buildAdvSpec({
    slug: 'count-ways-to-build-good-strings', title: 'Count Ways To Build Good Strings',
    description: 'Given integers low, high, zero, and one, count binary strings of length in [low, high] formed by repeatedly appending zero \'0\'s or one \'1\'s, modulo 10^9 + 7.',
    inputFormat: 'Lines 1-4: low, high, zero, one.', outputFormat: 'Count modulo 10^9+7.', constraints: '1 <= low <= high <= 10^5\n1 <= zero, one <= low',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i>=lo', 'i>lo'),
      java: rs.java.replace('i>=lo', 'i>lo'),
      cpp: rs.cpp.replace('i>=lo', 'i>lo'),
      c: rs.c.replace('i>=lo', 'i>lo'),
    },
    pairs: cases, makeCase: ([lo, hi, z, o]) => ({ input: `${lo}\n${hi}\n${z}\n${o}\n`, output: solve(lo, hi, z, o) }),
    explanations: ['2^3 = 8 strings of length 3.', '5 good strings of length 2 or 3.'],
  }));
}

module.exports = { advancedLegacyRepairBatch12B };
