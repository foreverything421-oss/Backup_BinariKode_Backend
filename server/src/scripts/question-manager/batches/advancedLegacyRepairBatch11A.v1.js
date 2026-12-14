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
  difficultyScore = 7, estimatedTimeMinutes = 30,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Analyze the state transition or bitwise invariant carefully.', 'Verify boundary cases and 64-bit integer limits.'],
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
    originReference: `batches/advancedLegacyRepairBatch11A.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:advancedLegacyRepairBatch11A.v1.js#${slug}`,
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

let _seed = 31337;
const rnd = (n) => { _seed = (Math.imul(_seed, 1664525) + 1013904223) >>> 0; return _seed % n; };

function mutate(rs, from, to, name) {
  const out = {};
  for (const [l, s] of Object.entries(rs)) {
    if (!s.includes(from)) throw new Error(`Missing mutant pattern ${from} in ${l}`);
    out[l] = [{ name, code: s.replace(from, to) }];
  }
  return out;
}

const advancedLegacyRepairBatch11A = [];

// 1. 2-keys-keyboard
{
  const solve = (n) => {
    let ans = 0, d = 2, x = n;
    while (x > 1) { while (x % d === 0) { ans += d; x /= d; } d++; }
    return ans;
  };
  const cases = [3, 1, 2, 4, 5, 6, 7, 8, 9, 10, 12, 15, 16, 25, 27, 100, 243, 512, 997, 1000];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nans=0;d=2\nwhile n>1:\n    while n%d==0:ans+=d;n//=d\n    d+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]a){int n=new Scanner(System.in).nextInt(),ans=0;for(int d=2;n>1;d++)while(n%d==0){ans+=d;n/=d;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,ans=0;if(scanf("%d",&n)!=1)return 0;for(int d=2;n>1;d++)while(n%d==0){ans+=d;n/=d;}printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,ans=0;if(scanf("%d",&n)!=1)return 0;for(int d=2;n>1;d++)while(n%d==0){ans+=d;n/=d;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: '2-keys-keyboard', title: '2 Keys Keyboard',
    description: 'There is only one character \'A\' on the screen of a notepad. You can perform one of two operations on this notepad for each step: Copy All (copy all characters on the screen) or Paste (paste the characters which are copied last time). Given an integer n, return the minimum number of operations to get the character \'A\' exactly n times on the screen.',
    inputFormat: 'Single integer n.', outputFormat: 'Minimum number of operations.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'ans+=d', 'ans+=1', 'count-factors-not-sum'),
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Copy All once, then Paste twice to reach 3.', 'Already 1 A on screen, so 0 operations.'],
  }));
}

// 2. 4-keys-keyboard
{
  const solve = (n) => {
    const dp = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 4; i <= n; i++) for (let j = 1; j <= i - 3; j++) dp[i] = Math.max(dp[i], dp[j] * (i - j - 1));
    return dp[n];
  };
  const cases = [3, 7, 1, 2, 4, 5, 6, 8, 9, 10, 11, 12, 15, 20, 25, 30, 40, 45, 49, 50];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\ndp=list(range(n+1))\nfor i in range(4,n+1):\n    for j in range(1,i-2):dp[i]=max(dp[i],dp[j]*(i-j-1))\nprint(dp[n])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]a){int n=new Scanner(System.in).nextInt();long[]dp=new long[n+1];for(int i=0;i<=n;i++)dp[i]=i;for(int i=4;i<=n;i++)for(int j=1;j<=i-3;j++)dp[i]=Math.max(dp[i],dp[j]*(i-j-1));System.out.println(dp[n]);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n;if(scanf("%d",&n)!=1)return 0;long long dp[55];for(int i=0;i<=n;i++)dp[i]=i;for(int i=4;i<=n;i++)for(int j=1;j<=i-3;j++){long long v=dp[j]*(i-j-1);if(v>dp[i])dp[i]=v;}printf("%lld\\n",dp[n]);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long dp[55];for(int i=0;i<=n;i++)dp[i]=i;for(int i=4;i<=n;i++)for(int j=1;j<=i-3;j++){long long v=dp[j]*(i-j-1);if(v>dp[i])dp[i]=v;}printf("%lld\\n",dp[n]);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: '4-keys-keyboard', title: '4 Keys Keyboard',
    description: 'Imagine you have a special keyboard with four keys: Key 1 (A), Key 2 (Ctrl-A), Key 3 (Ctrl-C), Key 4 (Ctrl-V). Given an integer n, return the maximum number of \'A\' you can print on the screen with at most n presses.',
    inputFormat: 'Single integer n.', outputFormat: 'Maximum number of A characters.', constraints: '1 <= n <= 50',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition', 'tabulation'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'i-j-1', 'i-j', 'forget-select-copy-cost'),
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Press A three times.', 'A, A, A, Ctrl-A, Ctrl-C, Ctrl-V, Ctrl-V gives 9.'],
  }));
}

// 3. android-unlock-patterns
{
  const skip = Array.from({ length: 10 }, () => Array(10).fill(0));
  skip[1][3] = skip[3][1] = 2; skip[1][7] = skip[7][1] = 4; skip[3][9] = skip[9][3] = 6; skip[7][9] = skip[9][7] = 8;
  skip[1][9] = skip[9][1] = skip[2][8] = skip[8][2] = skip[3][7] = skip[7][3] = skip[4][6] = skip[6][4] = 5;
  const count = (m, n) => {
    const vis = Array(10).fill(false);
    const dfs = (cur, rem) => {
      if (rem < 0) return 0;
      if (rem === 0) return 1;
      vis[cur] = true;
      let res = 0;
      for (let nxt = 1; nxt <= 9; nxt++) {
        if (!vis[nxt] && (skip[cur][nxt] === 0 || vis[skip[cur][nxt]])) res += dfs(nxt, rem - 1);
      }
      vis[cur] = false;
      return res;
    };
    let ans = 0;
    for (let len = m; len <= n; len++) ans += dfs(1, len - 1) * 4 + dfs(2, len - 1) * 4 + dfs(5, len - 1);
    return ans;
  };
  const cases = [[1, 1], [1, 2], [2, 2], [1, 3], [2, 3], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [1, 4], [2, 5], [3, 6], [4, 7], [5, 8], [6, 9], [1, 9], [3, 9]];
  const rs = {
    python: `import sys\nm,n=map(int,sys.stdin.read().split())\nskip=[[0]*10 for _ in range(10)]\nskip[1][3]=skip[3][1]=2;skip[1][7]=skip[7][1]=4;skip[3][9]=skip[9][3]=6;skip[7][9]=skip[9][7]=8\nfor a,b in[(1,9),(2,8),(3,7),(4,6)]:skip[a][b]=skip[b][a]=5\nvis=[False]*10\ndef dfs(u,r):\n    if r==0:return 1\n    vis[u]=True;res=0\n    for v in range(1,10):\n        if not vis[v] and (skip[u][v]==0 or vis[skip[u][v]]):res+=dfs(v,r-1)\n    vis[u]=False;return res\nprint(sum(dfs(1,l-1)*4+dfs(2,l-1)*4+dfs(5,l-1) for l in range(m,n+1)))\n`,
    java: `import java.util.*;\npublic class Solution{static int[][]sk=new int[10][10];static boolean[]vis=new boolean[10];static int dfs(int u,int r){if(r==0)return 1;vis[u]=true;int res=0;for(int v=1;v<=9;v++)if(!vis[v]&&(sk[u][v]==0||vis[sk[u][v]]))res+=dfs(v,r-1);vis[u]=false;return res;}public static void main(String[]a){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();sk[1][3]=sk[3][1]=2;sk[1][7]=sk[7][1]=4;sk[3][9]=sk[9][3]=6;sk[7][9]=sk[9][7]=8;sk[1][9]=sk[9][1]=sk[2][8]=sk[8][2]=sk[3][7]=sk[7][3]=sk[4][6]=sk[6][4]=5;int ans=0;for(int l=m;l<=n;l++)ans+=dfs(1,l-1)*4+dfs(2,l-1)*4+dfs(5,l-1);System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint sk[10][10],vis[10];int dfs(int u,int r){if(r==0)return 1;vis[u]=1;int res=0;for(int v=1;v<=9;v++)if(!vis[v]&&(sk[u][v]==0||vis[sk[u][v]]))res+=dfs(v,r-1);vis[u]=0;return res;}int main(){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;sk[1][3]=sk[3][1]=2;sk[1][7]=sk[7][1]=4;sk[3][9]=sk[9][3]=6;sk[7][9]=sk[9][7]=8;sk[1][9]=sk[9][1]=sk[2][8]=sk[8][2]=sk[3][7]=sk[7][3]=sk[4][6]=sk[6][4]=5;int ans=0;for(int l=m;l<=n;l++)ans+=dfs(1,l-1)*4+dfs(2,l-1)*4+dfs(5,l-1);printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint sk[10][10],vis[10];int dfs(int u,int r){if(r==0)return 1;vis[u]=1;int res=0;for(int v=1;v<=9;v++)if(!vis[v]&&(sk[u][v]==0||vis[sk[u][v]]))res+=dfs(v,r-1);vis[u]=0;return res;}int main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;sk[1][3]=sk[3][1]=2;sk[1][7]=sk[7][1]=4;sk[3][9]=sk[9][3]=6;sk[7][9]=sk[9][7]=8;sk[1][9]=sk[9][1]=sk[2][8]=sk[8][2]=sk[3][7]=sk[7][3]=sk[4][6]=sk[6][4]=5;int ans=0;for(int l=m;l<=n;l++)ans+=dfs(1,l-1)*4+dfs(2,l-1)*4+dfs(5,l-1);printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'android-unlock-patterns', title: 'Android Unlock Patterns',
    description: 'Given two integers m and n, return the number of valid Android lock screen unlock patterns on a 3x3 grid consisting of at least m keys and at most n keys. A jump over an unvisited center key is invalid unless that center key was already visited.',
    inputFormat: 'Two integers m and n.', outputFormat: 'Total valid unlock patterns.', constraints: '1 <= m <= n <= 9',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.bitmask-dp', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'dfs(5,l-1)', 'dfs(5,l-1)*4', 'overcount-center-symmetry'),
    pairs: cases, makeCase: ([m, n]) => ({ input: `${m}\n${n}\n`, output: count(m, n) }),
    explanations: ['Any single key is valid, giving 9 patterns.', '9 single-key patterns plus 56 two-key patterns = 65.'],
  }));
}

// 4. apply-bitwise-operations-to-make-strings-equal
{
  const solve = (s, t) => ((s.includes('1') === t.includes('1')) ? 'true' : 'false');
  const cases = [['1010', '0110'], ['11', '00'], ['00', '00'], ['01', '10'], ['000', '001'], ['100', '000'], ['1', '1'], ['0', '0'], ['1', '0'], ['0', '1']];
  for (let i = 0; i < 10; i++) {
    const len = 4 + rnd(12);
    const a = Array.from({ length: len }, () => rnd(2)).join('');
    const b = Array.from({ length: len }, () => rnd(2)).join('');
    cases.push([a, b]);
  }
  cases.push(['0'.repeat(100000), '0'.repeat(99999) + '1'], ['1' + '0'.repeat(99999), '0'.repeat(99999) + '1']);
  const rs = {
    python: `import sys\ns,t=sys.stdin.read().split()\nprint('true' if ('1' in s)==('1' in t) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]a){Scanner sc=new Scanner(System.in);String s=sc.next(),t=sc.next();System.out.println((s.indexOf('1')>=0)==(t.indexOf('1')>=0)?"true":"false");}}\n`,
    cpp: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005],t[100005];int main(){if(scanf("%100004s%100004s",s,t)!=2)return 0;int a=strchr(s,'1')!=NULL,b=strchr(t,'1')!=NULL;puts(a==b?"true":"false");return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005],t[100005];int main(void){if(scanf("%100004s%100004s",s,t)!=2)return 0;int a=strchr(s,'1')!=NULL,b=strchr(t,'1')!=NULL;puts(a==b?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'apply-bitwise-operations-to-make-strings-equal', title: 'Apply Bitwise Operations to Make Strings Equal',
    description: 'Given two binary strings s and target of length n, you can choose two distinct indices i, j and simultaneously set s[i] = s[i] OR s[j] and s[j] = s[i] XOR s[j]. Return true if you can make s equal to target, otherwise false.',
    inputFormat: 'Line 1: binary string s. Line 2: binary string target.', outputFormat: 'true or false.', constraints: '2 <= n <= 10^5',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['xor'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: `import sys\ns,t=sys.stdin.read().split()\nprint('true' if s.count('1')==t.count('1') else 'false')\n`,
      java: `import java.util.*;\npublic class Solution{public static void main(String[]a){Scanner sc=new Scanner(System.in);String s=sc.next(),t=sc.next();System.out.println(s.equals(t)?"true":"false");}}\n`,
      cpp: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005],t[100005];int main(){scanf("%100004s%100004s",s,t);puts(strcmp(s,t)==0?"true":"false");return 0;}\n`,
      c: `#include <stdio.h>\n#include <string.h>\nstatic char s[100005],t[100005];int main(void){scanf("%100004s%100004s",s,t);puts(strcmp(s,t)==0?"true":"false");return 0;}\n`,
    },
    pairs: cases, makeCase: ([s, t]) => ({ input: `${s}\n${t}\n`, output: solve(s, t) }),
    explanations: ['Both contain at least one 1, so s can be transformed to target.', 'Cannot eliminate all 1s.'],
  }));
}

// 5. apply-operations-on-array-to-maximize-sum-of-squares
{
  const MOD = 1000000007n;
  const solve = (a, k) => {
    const cnt = Array(31).fill(0);
    for (const x of a) for (let b = 0; b < 31; b++) if ((x >> b) & 1) cnt[b]++;
    let ans = 0n;
    for (let i = 0; i < k; i++) {
      let cur = 0n;
      for (let b = 0; b < 31; b++) if (cnt[b] > 0) { cnt[b]--; cur += (1n << BigInt(b)); }
      ans = (ans + cur * cur % MOD) % MOD;
    }
    return ans.toString();
  };
  const cases = [[[2, 6, 5, 8], 2], [[4, 5, 4, 7], 3], [[1], 1], [[0, 0, 0], 2], [[1, 2, 4, 8], 1]];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(10);
    const a = Array.from({ length: n }, () => rnd(64));
    cases.push([a, 1 + rnd(n)]);
  }
  cases.push([Array(100000).fill((1 << 30) - 1), 100000]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];M=1000000007\nc=[0]*31\nfor x in a:\n    for b in range(31):\n        if x>>b&1:c[b]+=1\nans=0\nfor _ in range(k):\n    v=0\n    for b in range(31):\n        if c[b]:c[b]-=1;v|=1<<b\n    ans=(ans+v*v)%M\nprint(ans)\n`,
    java: `import java.io.*;\npublic class Solution{public static void main(String[]z)throws Exception{byte[]buf=System.in.readAllBytes();int p=0,l=buf.length;int[]a=new int[100005];int idx=0;while(p<l){while(p<l&&buf[p]<=32)p++;if(p>=l)break;int x=0;while(p<l&&buf[p]>32)x=x*10+(buf[p++]-48);a[idx++]=x;}int n=a[0],k=a[n+1];int[]c=new int[31];for(int i=1;i<=n;i++)for(int b=0;b<31;b++)if(((a[i]>>b)&1)!=0)c[b]++;long ans=0,M=1000000007L;for(int i=0;i<k;i++){long v=0;for(int b=0;b<31;b++)if(c[b]>0){c[b]--;v|=1L<<b;}ans=(ans+v*v%M)%M;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,k,c[31]={0};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);for(int b=0;b<31;b++)if(x>>b&1)c[b]++;}scanf("%d",&k);long long ans=0,M=1000000007LL;for(int i=0;i<k;i++){long long v=0;for(int b=0;b<31;b++)if(c[b]>0){c[b]--;v|=1LL<<b;}ans=(ans+v*v%M)%M;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,k,c[31]={0};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);for(int b=0;b<31;b++)if(x>>b&1)c[b]++;}scanf("%d",&k);long long ans=0,M=1000000007LL;for(int i=0;i<k;i++){long long v=0;for(int b=0;b<31;b++)if(c[b]>0){c[b]--;v|=1LL<<b;}ans=(ans+v*v%M)%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'apply-operations-on-array-to-maximize-sum-of-squares', title: 'Apply Operations on Array to Maximize Sum of Squares',
    description: 'Given an integer array nums and a positive integer k, you can repeatedly pick two distinct indices i, j and replace nums[i] with (nums[i] AND nums[j]) and nums[j] with (nums[i] OR nums[j]). Return the maximum sum of squares of k chosen elements modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: k.', outputFormat: 'Maximum sum of squares modulo 10^9+7.', constraints: '1 <= k <= n <= 10^5\n0 <= nums[i] <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['bit-counting'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'v*v', 'v', 'sum-instead-of-sum-of-squares'),
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Concentrate bits into 15 and 6: 15^2 + 6^2 = 261.', 'Concentrate bits into 7, 4, 5: 49 + 16 + 25 = 90.'],
  }));
}

// 6. arithmetic-slices
{
  const brute = (a) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 2; j < a.length; j++) {
      let ok = true;
      for (let k = i + 2; k <= j; k++) if (a[k] - a[k - 1] !== a[i + 1] - a[i]) { ok = false; break; }
      if (ok) ans++;
    }
    return ans;
  };
  const cases = [[1, 2, 3, 4], [1], [1, 2], [1, 2, 3], [7, 7, 7, 7], [1, 3, 5, 7, 9, 10]];
  for (let i = 0; i < 14; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(10) - 5));
  cases.push(Array.from({ length: 5000 }, (_, i) => i));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];cur=ans=0\nfor i in range(2,len(a)):\n    if a[i]-a[i-1]==a[i-1]-a[i-2]:cur+=1;ans+=cur\n    else:cur=0\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();long cur=0,ans=0;for(int i=2;i<n;i++){if(a[i]-a[i-1]==a[i-1]-a[i-2]){cur++;ans+=cur;}else cur=0;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint a[5005];int main(){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);long long cur=0,ans=0;for(int i=2;i<n;i++){if(a[i]-a[i-1]==a[i-1]-a[i-2]){cur++;ans+=cur;}else cur=0;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint a[5005];int main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);long long cur=0,ans=0;for(int i=2;i<n;i++){if(a[i]-a[i-1]==a[i-1]-a[i-2]){cur++;ans+=cur;}else cur=0;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'arithmetic-slices', title: 'Arithmetic Slices',
    description: 'An integer array is called arithmetic if it consists of at least three elements and the difference between any two consecutive elements is the same. Given an integer array nums, return the number of arithmetic subarrays of nums.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Number of arithmetic subarrays.', constraints: '1 <= n <= 5000\n-1000 <= nums[i] <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'ans+=cur', 'ans+=1', 'count-without-extending-length'),
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: a.length === 5000 ? 4999 * 4998 / 2 : brute(a) }),
    explanations: ['[1,2,3], [2,3,4], and [1,2,3,4].', 'Length < 3 has 0 slices.'],
  }));
}

// 7. beautiful-arrangement
{
  const solve = (n) => {
    const dp = new Int32Array(1 << n);
    dp[0] = 1;
    for (let m = 0; m < (1 << n); m++) {
      let pos = 1;
      for (let b = 0; b < n; b++) if ((m >> b) & 1) pos++;
      for (let b = 0; b < n; b++) if (!((m >> b) & 1) && ((b + 1) % pos === 0 || pos % (b + 1) === 0)) dp[m | (1 << b)] += dp[m];
    }
    return dp[(1 << n) - 1];
  };
  const cases = Array.from({ length: 15 }, (_, i) => i + 1);
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\ndp=[0]*(1<<n);dp[0]=1\nfor m in range(1<<n):\n    p=m.bit_count()+1\n    for b in range(n):\n        if not(m>>b&1) and ((b+1)%p==0 or p%(b+1)==0):dp[m|1<<b]+=dp[m]\nprint(dp[(1<<n)-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]a){int n=new Scanner(System.in).nextInt();int[]dp=new int[1<<n];dp[0]=1;for(int m=0;m<(1<<n);m++){int p=Integer.bitCount(m)+1;for(int b=0;b<n;b++)if(((m>>b)&1)==0&&((b+1)%p==0||p%(b+1)==0))dp[m|(1<<b)]+=dp[m];}System.out.println(dp[(1<<n)-1]);}}\n`,
    cpp: `#include <stdio.h>\nint dp[1<<15];int main(){int n;if(scanf("%d",&n)!=1)return 0;dp[0]=1;for(int m=0;m<(1<<n);m++){int p=__builtin_popcount((unsigned)m)+1;for(int b=0;b<n;b++)if(!(m>>b&1)&&((b+1)%p==0||p%(b+1)==0))dp[m|(1<<b)]+=dp[m];}printf("%d\\n",dp[(1<<n)-1]);return 0;}\n`,
    c: `#include <stdio.h>\nint dp[1<<15];int main(void){int n;if(scanf("%d",&n)!=1)return 0;dp[0]=1;for(int m=0;m<(1<<n);m++){int p=__builtin_popcount((unsigned)m)+1;for(int b=0;b<n;b++)if(!(m>>b&1)&&((b+1)%p==0||p%(b+1)==0))dp[m|(1<<b)]+=dp[m];}printf("%d\\n",dp[(1<<n)-1]);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'beautiful-arrangement', title: 'Beautiful Arrangement',
    description: 'Suppose you have n integers labeled 1 through n. A permutation is a beautiful arrangement if for every 1-indexed position i, either perm[i] is divisible by i or i is divisible by perm[i]. Return the number of beautiful arrangements.',
    inputFormat: 'Single integer n.', outputFormat: 'Number of beautiful arrangements.', constraints: '1 <= n <= 15',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.bitmask-dp', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or p%(b+1)==0', ''),
      java: rs.java.replace('||p%(b+1)==0', ''),
      cpp: rs.cpp.replace('||p%(b+1)==0', ''),
      c: rs.c.replace('||p%(b+1)==0', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['[1] is the only arrangement.', '[1,2] and [2,1] are both beautiful.'],
  }));
}

// 8. best-sightseeing-pair
{
  const brute = (a) => {
    let best = -1e9;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) best = Math.max(best, a[i] + a[j] + i - j);
    return best;
  };
  const cases = [[8, 1, 5, 2, 6], [1, 2], [1, 1], [10, 1, 1, 10], [5, 4, 3, 2, 1]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 1 + rnd(50)));
  cases.push(Array(50000).fill(1000));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];best_i=a[0];ans=0\nfor j in range(1,len(a)):ans=max(ans,best_i+a[j]-j);best_i=max(best_i,a[j]+j)\nprint(ans)\n`,
    java: `import java.io.*;\npublic class Solution{public static void main(String[]z)throws Exception{byte[]b=System.in.readAllBytes();int p=0,l=b.length;int[]a=new int[50005];int idx=0;while(p<l){while(p<l&&b[p]<=32)p++;if(p>=l)break;int x=0;while(p<l&&b[p]>32)x=x*10+(b[p++]-48);a[idx++]=x;}int n=a[0],best=a[1],ans=0;for(int j=1;j<n;j++){ans=Math.max(ans,best+a[j+1]-j);best=Math.max(best,a[j+1]+j);}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,x,best,ans=0;if(scanf("%d%d",&n,&best)!=2)return 0;for(int j=1;j<n;j++){scanf("%d",&x);if(best+x-j>ans)ans=best+x-j;if(x+j>best)best=x+j;}printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,x,best,ans=0;if(scanf("%d%d",&n,&best)!=2)return 0;for(int j=1;j<n;j++){scanf("%d",&x);if(best+x-j>ans)ans=best+x-j;if(x+j>best)best=x+j;}printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'best-sightseeing-pair', title: 'Best Sightseeing Pair',
    description: 'Given an integer array values where values[i] represents the value of the i-th sightseeing spot, the score of a pair (i < j) is values[i] + values[j] + i - j. Return the maximum score of a pair.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Maximum sightseeing pair score.', constraints: '2 <= n <= 5 * 10^4\n1 <= values[i] <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[j]+j', 'a[j]'),
      java: rs.java.replace('a[j+1]+j', 'a[j+1]'),
      cpp: rs.cpp.replace('x+j>best', 'x>best').replace('best=x+j', 'best=x'),
      c: rs.c.replace('x+j>best', 'x>best').replace('best=x+j', 'best=x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: a.length === 50000 ? 1999 : brute(a) }),
    explanations: ['i=0, j=2 gives 8 + 5 + 0 - 2 = 11.', '1 + 2 + 0 - 1 = 2.'],
  }));
}

// 9. best-team-with-no-conflicts
{
  const solve = (scores, ages) => {
    const p = scores.map((s, i) => [ages[i], s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const dp = p.map(x => x[1]);
    for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) if (p[j][1] <= p[i][1]) dp[i] = Math.max(dp[i], dp[j] + p[i][1]);
    return Math.max(...dp);
  };
  const cases = [
    [[1, 3, 5, 10, 15], [1, 2, 3, 4, 5]],
    [[4, 5, 6, 5], [2, 1, 2, 1]],
    [[1, 2, 3, 5], [8, 9, 10, 1]],
    [[100], [5]],
    [[5, 5, 5], [3, 1, 2]],
  ];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(50)), Array.from({ length: n }, () => 1 + rnd(15))]);
  }
  cases.push([Array(1000).fill(1000000), Array.from({ length: 1000 }, (_, i) => i + 1)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];s=d[1:1+n];a=d[2+n:2+2*n]\np=sorted(zip(a,s))\ndp=[x[1] for x in p]\nfor i in range(n):\n    for j in range(i):\n        if p[j][1]<=p[i][1]:dp[i]=max(dp[i],dp[j]+p[i][1])\nprint(max(dp))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[][]p=new int[n][2];for(int i=0;i<n;i++)p[i][1]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)p[i][0]=sc.nextInt();Arrays.sort(p,(a,b)->a[0]!=b[0]?a[0]-b[0]:a[1]-b[1]);long[]dp=new long[n];long ans=0;for(int i=0;i<n;i++){dp[i]=p[i][1];for(int j=0;j<i;j++)if(p[j][1]<=p[i][1])dp[i]=Math.max(dp[i],dp[j]+p[i][1]);ans=Math.max(ans,dp[i]);}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int a,s;}P;int cmp(const void*x,const void*y){const P*p=(const P*)x,*q=(const P*)y;return p->a!=q->a?p->a-q->a:p->s-q->s;}P p[1005];long long dp[1005];int main(){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",&p[i].s);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",&p[i].a);qsort(p,n,sizeof(P),cmp);long long ans=0;for(int i=0;i<n;i++){dp[i]=p[i].s;for(int j=0;j<i;j++)if(p[j].s<=p[i].s&&dp[j]+p[i].s>dp[i])dp[i]=dp[j]+p[i].s;if(dp[i]>ans)ans=dp[i];}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int a,s;}P;int cmp(const void*x,const void*y){const P*p=(const P*)x,*q=(const P*)y;return p->a!=q->a?p->a-q->a:p->s-q->s;}P p[1005];long long dp[1005];int main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",&p[i].s);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",&p[i].a);qsort(p,n,sizeof(P),cmp);long long ans=0;for(int i=0;i<n;i++){dp[i]=p[i].s;for(int j=0;j<i;j++)if(p[j].s<=p[i].s&&dp[j]+p[i].s>dp[i])dp[i]=dp[j]+p[i].s;if(dp[i]>ans)ans=dp[i];}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'best-team-with-no-conflicts', title: 'Best Team With No Conflicts',
    description: 'Given two lists scores and ages, choose a team with the highest overall score such that no strictly younger player has a strictly higher score than an older player.',
    inputFormat: 'Line 1: n. Line 2: n scores. Line 3: n. Line 4: n ages.', outputFormat: 'Maximum overall team score.', constraints: '1 <= n <= 1000\n1 <= scores[i] <= 10^6\n1 <= ages[i] <= 1000',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.subsequence-dp', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=p[i][1]', '<p[i][1]'),
      java: rs.java.replace('<=p[i][1]', '<p[i][1]'),
      cpp: rs.cpp.replace('<=p[i].s', '<p[i].s'),
      c: rs.c.replace('<=p[i].s', '<p[i].s'),
    },
    pairs: cases, makeCase: ([s, a]) => ({ input: `${s.length}\n${s.join(' ')}\n${a.length}\n${a.join(' ')}\n`, output: solve(s, a) }),
    explanations: ['All 5 players can be chosen.', 'Players with age 1 (5, 5) and age 2 (6) give 16.'],
  }));
}

// 10. best-time-to-buy-and-sell-stock-ii
{
  const solve = (p) => { let ans = 0; for (let i = 1; i < p.length; i++) if (p[i] > p[i - 1]) ans += p[i] - p[i - 1]; return ans; };
  const cases = [[7, 1, 5, 3, 6, 4], [1, 2, 3, 4, 5], [7, 6, 4, 3, 1], [5], [0, 10000]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(50)));
  cases.push(Array.from({ length: 30000 }, (_, i) => i % 2 ? 10000 : 0));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(sum(max(0,a[i]-a[i-1]) for i in range(1,len(a))))\n`,
    java: `import java.io.*;\npublic class Solution{public static void main(String[]z)throws Exception{byte[]b=System.in.readAllBytes();int p=0,l=b.length;int[]a=new int[30005];int idx=0;while(p<l){while(p<l&&b[p]<=32)p++;if(p>=l)break;int x=0;while(p<l&&b[p]>32)x=x*10+(b[p++]-48);a[idx++]=x;}int n=a[0];long ans=0;for(int i=2;i<=n;i++)if(a[i]>a[i-1])ans+=a[i]-a[i-1];System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,prev,x;if(scanf("%d%d",&n,&prev)!=2)return 0;long long ans=0;for(int i=1;i<n;i++){scanf("%d",&x);if(x>prev)ans+=x-prev;prev=x;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,prev,x;if(scanf("%d%d",&n,&prev)!=2)return 0;long long ans=0;for(int i=1;i<n;i++){scanf("%d",&x);if(x>prev)ans+=x-prev;prev=x;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'best-time-to-buy-and-sell-stock-ii', title: 'Best Time to Buy and Sell Stock II',
    description: 'Given an integer array prices where prices[i] is the price of a stock on day i, find the maximum profit you can achieve with as many transactions as you like (must sell before buying again).',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Maximum profit.', constraints: '1 <= n <= 3 * 10^4\n0 <= prices[i] <= 10^4',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.stock-dp', patternIds: ['state-transition'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]-a[i-1]', 'a[i]-a[0]'),
      java: rs.java.replace('a[i]-a[i-1]', 'a[i]-a[1]'),
      cpp: rs.cpp.replace('prev=x;', ''),
      c: rs.c.replace('prev=x;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Buy at 1 sell at 5 (+4), buy at 3 sell at 6 (+3), total 7.', 'Buy at 1 sell at 5 (+4).'],
  }));
}

// 11. binary-gap
{
  const solve = (n) => {
    const s = n.toString(2);
    let last = -1, best = 0;
    for (let i = 0; i < s.length; i++) if (s[i] === '1') { if (last !== -1) best = Math.max(best, i - last); last = i; }
    return best;
  };
  const cases = [22, 8, 5, 1, 2, 3, 6, 9, 17, 33, 65, 129, 257, 1024, 1025, 1 << 20, (1 << 29) + 1, 1000000000, 999999999, 536870913];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nlast=-1;best=0\nfor i in range(31):\n    if n>>i&1:\n        if last!=-1:best=max(best,i-last)\n        last=i\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]a){int n=new Scanner(System.in).nextInt(),last=-1,best=0;for(int i=0;i<31;i++)if(((n>>i)&1)!=0){if(last!=-1)best=Math.max(best,i-last);last=i;}System.out.println(best);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,last=-1,best=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<31;i++)if(n>>i&1){if(last!=-1&&i-last>best)best=i-last;last=i;}printf("%d\\n",best);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,last=-1,best=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<31;i++)if(n>>i&1){if(last!=-1&&i-last>best)best=i-last;last=i;}printf("%d\\n",best);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'binary-gap', title: 'Binary Gap',
    description: 'Given a positive integer n, find and return the longest distance between any two adjacent 1s in the binary representation of n. If there are no two adjacent 1s, return 0.',
    inputFormat: 'Single integer n.', outputFormat: 'Longest distance between adjacent 1s.', constraints: '1 <= n <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['bit-counting'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'last=i', 'if(last==-1)last=i', 'keep-first-one-instead-of-adjacent'),
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['22 = 10110 has gaps 2 and 1, max 2.', '8 = 1000 has only one 1, so 0.'],
  }));
}

// 12. binary-prefix-divisible-by-5
{
  const solve = (a) => {
    let rem = 0;
    return a.map(b => { rem = (rem * 2 + b) % 5; return rem === 0 ? 'true' : 'false'; }).join(' ');
  };
  const cases = [[0, 1, 1], [1, 1, 1], [0, 1, 1, 1, 1, 1], [0], [1], [1, 0, 1]];
  for (let i = 0; i < 14; i++) cases.push(Array.from({ length: 1 + rnd(20) }, () => rnd(2)));
  cases.push(Array.from({ length: 10000 }, (_, i) => i % 2));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nr=0;out=[]\nfor x in d[1:1+d[0]]:r=(r*2+x)%5;out.append('true' if r==0 else 'false')\nprint(' '.join(out))\n`,
    java: `import java.io.*;\npublic class Solution{public static void main(String[]z)throws Exception{byte[]b=System.in.readAllBytes();int p=0,l=b.length,n=0;while(p<l&&b[p]<=32)p++;while(p<l&&b[p]>32)n=n*10+(b[p++]-48);StringBuilder sb=new StringBuilder();int r=0;for(int i=0;i<n;i++){while(p<l&&b[p]<=32)p++;int x=b[p++]-48;r=(r*2+x)%5;if(i>0)sb.append(' ');sb.append(r==0?"true":"false");}System.out.println(sb);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,r=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);r=(r*2+x)%5;if(i)putchar(32);printf("%s",r==0?"true":"false");}putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,r=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);r=(r*2+x)%5;if(i)putchar(32);printf("%s",r==0?"true":"false");}putchar(10);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'binary-prefix-divisible-by-5', title: 'Binary Prefix Divisible By 5',
    description: 'Given a binary array nums, define x_i as the integer whose binary representation is the subarray nums[0..i]. Print true or false for each prefix indicating whether x_i is divisible by 5.',
    inputFormat: 'Line 1: n. Line 2: n bits (0 or 1).', outputFormat: 'n space-separated booleans (true/false).', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['state-transition'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, '%5', '%3', 'wrong-modulo-3'),
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Prefixes 0, 1, 3: only 0 is divisible by 5.', 'Prefixes 1, 3, 7: none divisible by 5.'],
  }));
}

// 13. binary-string-with-substrings-representing-1-to-n
{
  const solve = (s, n) => {
    if (n > 2000) return 'false';
    for (let i = 1; i <= n; i++) if (!s.includes(i.toString(2))) return 'false';
    return 'true';
  };
  const cases = [['0110', 3], ['0110', 4], ['1', 1], ['0', 1], ['1100101', 5], ['10011011100101011', 10], ['01101', 6], ['111111', 2], ['101', 2], ['1101', 3], ['10001001101010111100110111101111', 15]];
  for (let i = 0; i < 10; i++) {
    const s = Array.from({ length: 10 + rnd(30) }, () => rnd(2)).join('');
    cases.push([s, 1 + rnd(15)]);
  }
  cases.push(['1'.repeat(1000), 1000000000]);
  const rs = {
    python: `import sys\ns,n=sys.stdin.read().split();n=int(n)\nprint('true' if n<=2048 and all(bin(i)[2:] in s for i in range(1,n+1)) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]a){Scanner sc=new Scanner(System.in);String s=sc.next();long n=sc.nextLong();boolean ok=n<=2048;for(int i=1;ok&&i<=n;i++)if(!s.contains(Integer.toBinaryString(i)))ok=false;System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;long long n;if(!(cin>>s>>n))return 0;if(n>2048){cout<<"false\\n";return 0;}for(int i=1;i<=n;i++){string b;for(int x=i;x;x>>=1)b=char('0'+(x&1))+b;if(s.find(b)==string::npos){cout<<"false\\n";return 0;}}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[1005];int main(void){long long n;if(scanf("%1004s%lld",s,&n)!=2)return 0;if(n>2048){puts("false");return 0;}for(int i=1;i<=n;i++){char b[20];int len=0,x=i;while(x){b[len++]='0'+(x&1);x>>=1;}for(int l=0,r=len-1;l<r;l++,r--){char t=b[l];b[l]=b[r];b[r]=t;}b[len]=0;if(!strstr(s,b)){puts("false");return 0;}}puts("true");return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'binary-string-with-substrings-representing-1-to-n', title: 'Binary String With Substrings Representing 1 To N',
    description: 'Given a binary string s and a positive integer n, return true if the binary representation of all integers in the range [1, n] are substrings of s, or false otherwise.',
    inputFormat: 'Line 1: binary string s. Line 2: integer n.', outputFormat: 'true or false.', constraints: '1 <= s.length <= 1000\n1 <= n <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['bit-counting'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, '2048', '10', 'miss-larger-valid-n'),
    pairs: cases, makeCase: ([s, n]) => ({ input: `${s}\n${n}\n`, output: solve(s, n) }),
    explanations: ['1, 10, 11 are all substrings of 0110.', '100 (4) is not in 0110.'],
  }));
}

// 14. binary-trees-with-factors
{
  const MOD = 1000000007n;
  const solve = (arr) => {
    const a = [...arr].sort((x, y) => x - y);
    const idx = new Map(a.map((v, i) => [v, i]));
    const dp = a.map(() => 1n);
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < i; j++) {
        if (a[i] % a[j] === 0) {
          const r = a[i] / a[j];
          if (idx.has(r)) dp[i] = (dp[i] + dp[j] * dp[idx.get(r)]) % MOD;
        }
      }
    }
    return dp.reduce((s, x) => (s + x) % MOD, 0n).toString();
  };
  const cases = [[2, 4], [2, 4, 5, 10], [2], [2, 3, 6], [2, 4, 8, 16]];
  for (let i = 0; i < 15; i++) {
    const s = new Set();
    while (s.size < 3 + rnd(8)) s.add(2 + rnd(40));
    cases.push([...s]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);idx={v:i for i,v in enumerate(a)};dp=[1]*len(a);M=1000000007\nfor i,x in enumerate(a):\n    for j in range(i):\n        if x%a[j]==0 and x//a[j] in idx:dp[i]=(dp[i]+dp[j]*dp[idx[x//a[j]]])%M\nprint(sum(dp)%M)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();Arrays.sort(a);Map<Long,Integer>idx=new HashMap<>();for(int i=0;i<n;i++)idx.put(a[i],i);long[]dp=new long[n];long ans=0,M=1000000007L;for(int i=0;i<n;i++){dp[i]=1;for(int j=0;j<i;j++)if(a[i]%a[j]==0){Integer k=idx.get(a[i]/a[j]);if(k!=null)dp[i]=(dp[i]+dp[j]*dp[k])%M;}ans=(ans+dp[i])%M;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){long long x=*(const long long*)a,y=*(const long long*)b;return (x>y)-(x<y);}\nlong long a[1005],dp[1005];int find(int n,long long v){int l=0,r=n-1;while(l<=r){int m=(l+r)/2;if(a[m]==v)return m;if(a[m]<v)l=m+1;else r=m-1;}return -1;}\nint main(){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);qsort(a,n,sizeof(long long),cmp);long long ans=0,M=1000000007LL;for(int i=0;i<n;i++){dp[i]=1;for(int j=0;j<i;j++)if(a[i]%a[j]==0){int k=find(n,a[i]/a[j]);if(k>=0)dp[i]=(dp[i]+dp[j]*dp[k])%M;}ans=(ans+dp[i])%M;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){long long x=*(const long long*)a,y=*(const long long*)b;return (x>y)-(x<y);}\nlong long a[1005],dp[1005];int find(int n,long long v){int l=0,r=n-1;while(l<=r){int m=(l+r)/2;if(a[m]==v)return m;if(a[m]<v)l=m+1;else r=m-1;}return -1;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);qsort(a,n,sizeof(long long),cmp);long long ans=0,M=1000000007LL;for(int i=0;i<n;i++){dp[i]=1;for(int j=0;j<i;j++)if(a[i]%a[j]==0){int k=find(n,a[i]/a[j]);if(k>=0)dp[i]=(dp[i]+dp[j]*dp[k])%M;}ans=(ans+dp[i])%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'binary-trees-with-factors', title: 'Binary Trees With Factors',
    description: 'Given an array of unique integers arr where each integer is strictly greater than 1, return the number of binary trees we can make (modulo 10^9+7) where each non-leaf node value equals the product of its two children.',
    inputFormat: 'Line 1: n. Line 2: n unique integers.', outputFormat: 'Number of binary trees modulo 10^9+7.', constraints: '1 <= n <= 1000\n2 <= arr[i] <= 10^9',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dp[j]*dp[idx[x//a[j]]]', '1'),
      java: rs.java.replace('dp[j]*dp[k]', '1'),
      cpp: rs.cpp.replace('dp[j]*dp[k]', '1'),
      c: rs.c.replace('dp[j]*dp[k]', '1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[2], [4], and [4,2,2].', '7 valid trees.'],
  }));
}

// 15. bitwise-and-of-numbers-range
{
  const solve = (l, r) => {
    let sh = 0;
    while (l < r) { l >>= 1; r >>= 1; sh++; }
    return (l << sh) >>> 0;
  };
  const cases = [[5, 7], [0, 0], [1, 2147483647], [0, 1], [6, 7], [12, 15], [16, 19], [2147483646, 2147483647], [100, 100]];
  for (let i = 0; i < 11; i++) { const a = rnd(100000); cases.push([a, a + rnd(500)]); }
  const rs = {
    python: `import sys\nl,r=map(int,sys.stdin.read().split())\nsh=0\nwhile l<r:l>>=1;r>>=1;sh+=1\nprint(l<<sh)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]a){Scanner sc=new Scanner(System.in);int l=sc.nextInt(),r=sc.nextInt(),sh=0;while(l<r){l>>=1;r>>=1;sh++;}System.out.println(l<<sh);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int l,r,sh=0;if(scanf("%d%d",&l,&r)!=2)return 0;while(l<r){l>>=1;r>>=1;sh++;}printf("%d\\n",l<<sh);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int l,r,sh=0;if(scanf("%d%d",&l,&r)!=2)return 0;while(l<r){l>>=1;r>>=1;sh++;}printf("%d\\n",l<<sh);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'bitwise-and-of-numbers-range', title: 'Bitwise AND of Numbers Range',
    description: 'Given two integers left and right that represent the range [left, right], return the bitwise AND of all numbers in this range, inclusive.',
    inputFormat: 'Line 1: left. Line 2: right.', outputFormat: 'Bitwise AND of [left, right].', constraints: '0 <= left <= right <= 2^31 - 1',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['bit-counting'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'l<r', 'l<=r', 'infinite-or-over-shift'),
    pairs: cases, makeCase: ([l, r]) => ({ input: `${l}\n${r}\n`, output: solve(l, r) }),
    explanations: ['5 & 6 & 7 = 4.', '0 & 0 = 0.'],
  }));
}

// 16. bitwise-or-of-all-subsequence-sums
{
  const solve = (a) => {
    let ans = 0n, pref = 0n;
    for (const x of a) { pref += BigInt(x); ans |= BigInt(x) | pref; }
    return ans.toString();
  };
  const cases = [[2, 1, 0, 3], [0, 0, 0], [1, 2, 4, 8], [7], [1, 1, 1, 1]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(100)));
  cases.push(Array(100000).fill(1000000000));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nans=pref=0\nfor x in d[1:1+d[0]]:pref+=x;ans|=x|pref\nprint(ans)\n`,
    java: `import java.io.*;\npublic class Solution{public static void main(String[]z)throws Exception{byte[]b=System.in.readAllBytes();int p=0,l=b.length;long[]a=new long[100005];int idx=0;while(p<l){while(p<l&&b[p]<=32)p++;if(p>=l)break;long x=0;while(p<l&&b[p]>32)x=x*10+(b[p++]-48);a[idx++]=x;}long n=a[0],ans=0,pref=0;for(int i=1;i<=n;i++){pref+=a[i];ans|=a[i]|pref;}System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n;if(scanf("%d",&n)!=1)return 0;long long ans=0,pref=0,x;for(int i=0;i<n;i++){scanf("%lld",&x);pref+=x;ans|=x|pref;}printf("%lld\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long ans=0,pref=0,x;for(int i=0;i<n;i++){scanf("%lld",&x);pref+=x;ans|=x|pref;}printf("%lld\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'bitwise-or-of-all-subsequence-sums', title: 'Bitwise OR of All Subsequence Sums',
    description: 'Given an integer array nums, return the value of the bitwise OR of the sum of all possible subsequences in the array.',
    inputFormat: 'Line 1: n. Line 2: n non-negative integers.', outputFormat: 'Bitwise OR of all subsequence sums.', constraints: '1 <= n <= 10^5\n0 <= nums[i] <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['bit-counting'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('|=x|pref', '|=x'),
      java: rs.java.replace('|=a[i]|pref', '|=a[i]'),
      cpp: rs.cpp.replace('|=x|pref', '|=x'),
      c: rs.c.replace('|=x|pref', '|=x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Possible sums 0..6 have OR 7.', 'All sums are 0.'],
  }));
}

// 17. bitwise-ors-of-subarrays
{
  const solve = (a) => {
    const all = new Set();
    let cur = new Set();
    for (const x of a) {
      const nxt = new Set([x]);
      for (const y of cur) nxt.add(y | x);
      for (const y of nxt) all.add(y);
      cur = nxt;
    }
    return all.size;
  };
  const cases = [[0], [1, 1, 2], [1, 2, 4], [1, 2, 3, 4], [0, 0, 0]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(64)));
  cases.push(Array.from({ length: 50000 }, (_, i) => i));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nall_s=set();cur=set()\nfor x in d[1:1+d[0]]:\n    cur={x}|{y|x for y in cur}\n    all_s|=cur\nprint(len(all_s))\n`,
    java: `import java.io.*;import java.util.*;\npublic class Solution{public static void main(String[]z)throws Exception{byte[]b=System.in.readAllBytes();int p=0,l=b.length;int[]a=new int[50005];int idx=0;while(p<l){while(p<l&&b[p]<=32)p++;if(p>=l)break;int x=0;while(p<l&&b[p]>32)x=x*10+(b[p++]-48);a[idx++]=x;}int n=a[0];HashSet<Integer>all=new HashSet<>(),cur=new HashSet<>();for(int i=1;i<=n;i++){int x=a[i];HashSet<Integer>nxt=new HashSet<>();nxt.add(x);for(int y:cur)nxt.add(y|x);all.addAll(nxt);cur=nxt;}System.out.println(all.size());}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;unordered_set<int>all;vector<int>cur,nxt;for(int i=0;i<n;i++){int x;cin>>x;nxt.clear();nxt.push_back(x);for(int y:cur)if((y|x)!=nxt.back())nxt.push_back(y|x);for(int y:nxt)all.insert(y);cur.swap(nxt);}cout<<all.size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){int x=*(const int*)a,y=*(const int*)b;return (x>y)-(x<y);}\nstatic int out[2000000];int main(void){int n,osz=0;if(scanf("%d",&n)!=1)return 0;int cur[35],csz=0,nxt[35];for(int i=0;i<n;i++){int x,nsz=0;scanf("%d",&x);nxt[nsz++]=x;for(int j=0;j<csz;j++){int v=cur[j]|x;if(v!=nxt[nsz-1])nxt[nsz++]=v;}for(int j=0;j<nsz;j++){out[osz++]=nxt[j];cur[j]=nxt[j];}csz=nsz;}qsort(out,osz,sizeof(int),cmp);int ans=osz?1:0;for(int i=1;i<osz;i++)if(out[i]!=out[i-1])ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'bitwise-ors-of-subarrays', title: 'Bitwise ORs of Subarrays',
    description: 'Given an integer array arr, return the number of distinct bitwise ORs of all the non-empty subarrays of arr.',
    inputFormat: 'Line 1: n. Line 2: n non-negative integers.', outputFormat: 'Count of distinct subarray bitwise ORs.', constraints: '1 <= n <= 5 * 10^4\n0 <= arr[i] <= 10^9',
    primaryTopicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['state-transition'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur={x}|{y|x for y in cur}', 'cur={x}'),
      java: rs.java.replace('for(int y:cur)nxt.add(y|x);', ''),
      cpp: rs.cpp.replace('for(int y:cur)if((y|x)!=nxt.back())nxt.push_back(y|x);', ''),
      c: rs.c.replace('for(int j=0;j<csz;j++){int v=cur[j]|x;if(v!=nxt[nsz-1])nxt[nsz++]=v;}', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Only {0}.', 'Distinct ORs: 1, 2, 3.'],
  }));
}

// 18. bitwise-xor-of-all-pairings
{
  const solve = (a, b) => {
    let ans = 0;
    if (b.length % 2 === 1) for (const x of a) ans ^= x;
    if (a.length % 2 === 1) for (const y of b) ans ^= y;
    return ans >>> 0;
  };
  const cases = [[[2, 1, 3], [10, 2, 5, 0]], [[1, 2], [3, 4]], [[5], [7]], [[1, 2, 3], [4, 5, 6]], [[0], [0]]];
  for (let i = 0; i < 15; i++) cases.push([Array.from({ length: 1 + rnd(12) }, () => rnd(100)), Array.from({ length: 1 + rnd(12) }, () => rnd(100))]);
  cases.push([Array(99999).fill(123456), Array(99999).fill(654321)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];b=d[2+n:2+n+m]\nans=0\nif m&1:\n    for x in a:ans^=x\nif n&1:\n    for y in b:ans^=y\nprint(ans)\n`,
    java: `import java.io.*;\npublic class Solution{public static void main(String[]z)throws Exception{byte[]buf=System.in.readAllBytes();int p=0,l=buf.length;int[]a=new int[200005];int idx=0;while(p<l){while(p<l&&buf[p]<=32)p++;if(p>=l)break;int x=0;while(p<l&&buf[p]>32)x=x*10+(buf[p++]-48);a[idx++]=x;}int n=a[0],m=a[n+1],ans=0;if((m&1)!=0)for(int i=1;i<=n;i++)ans^=a[i];if((n&1)!=0)for(int i=n+2;i<n+2+m;i++)ans^=a[i];System.out.println(ans);}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,m,xa=0,xb=0,x;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&x);xa^=x;}scanf("%d",&m);for(int i=0;i<m;i++){scanf("%d",&x);xb^=x;}int ans=(m&1?xa:0)^(n&1?xb:0);printf("%d\\n",ans);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m,xa=0,xb=0,x;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&x);xa^=x;}scanf("%d",&m);for(int i=0;i<m;i++){scanf("%d",&x);xb^=x;}int ans=(m&1?xa:0)^(n&1?xb:0);printf("%d\\n",ans);return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'bitwise-xor-of-all-pairings', title: 'Bitwise XOR of All Pairings',
    description: 'Given two 0-indexed arrays nums1 and nums2 of non-negative integers, return the bitwise XOR of all pairwise XORs (nums1[i] XOR nums2[j]).',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: m. Line 4: m integers.', outputFormat: 'XOR of all pairwise XORs.', constraints: '1 <= n, m <= 10^5\n0 <= nums1[i], nums2[j] <= 10^9',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['xor'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if m&1:', 'if True:'),
      java: rs.java.replace('if((m&1)!=0)', 'if(true)'),
      cpp: rs.cpp.replace('m&1?xa:0', 'xa'),
      c: rs.c.replace('m&1?xa:0', 'xa'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['XOR of all 12 pairs is 13.', 'Both lengths are even, so each element appears an even number of times -> 0.'],
  }));
}

// 19. chalkboard-xor-game
{
  const solve = (a) => (a.length % 2 === 0 || a.reduce((s, x) => s ^ x, 0) === 0 ? 'true' : 'false');
  const cases = [[1, 1, 2], [0, 1], [1, 2, 3], [1], [0], [1, 2, 4], [5, 5, 1, 1]];
  for (let i = 0; i < 13; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => rnd(16)));
  cases.push(Array(1000).fill(7), Array(999).fill(7));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];x=0\nfor v in a:x^=v\nprint('true' if x==0 or len(a)%2==0 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),x=0;for(int i=0;i<n;i++)x^=sc.nextInt();System.out.println((x==0||n%2==0)?"true":"false");}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,x=0,v;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&v);x^=v;}puts((x==0||n%2==0)?"true":"false");return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,x=0,v;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&v);x^=v;}puts((x==0||n%2==0)?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'chalkboard-xor-game', title: 'Chalkboard XOR Game',
    description: 'Two players Alice and Bob take turns erasing one number from a chalkboard. A player loses if erasing a number causes the bitwise XOR of all remaining numbers to become 0 (or if 0 numbers remain). Alice wins immediately if the initial XOR is 0. Return true iff Alice wins with optimal play.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'true or false.', constraints: '1 <= n <= 1000\n0 <= nums[i] < 2^16',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['xor'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, 'x==0', 'x!=0', 'invert-initial-xor-win'),
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Odd length and non-zero XOR: Alice loses.', 'Even length: Alice can always avoid leaving XOR=0.'],
  }));
}

// 20. check-if-bitwise-or-has-trailing-zeros
{
  const solve = (a) => (a.filter(x => x % 2 === 0).length >= 2 ? 'true' : 'false');
  const cases = [[1, 2, 3, 4, 5], [2, 4, 8, 16], [1, 3, 5, 7, 9], [2, 3], [2, 2]];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint('true' if sum(1 for x in d[1:1+d[0]] if x%2==0)>=2 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),c=0;for(int i=0;i<n;i++)if(sc.nextInt()%2==0)c++;System.out.println(c>=2?"true":"false");}}\n`,
    cpp: `#include <stdio.h>\nint main(){int n,c=0,x;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&x);if(x%2==0)c++;}puts(c>=2?"true":"false");return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c=0,x;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&x);if(x%2==0)c++;}puts(c>=2?"true":"false");return 0;}\n`,
  };
  advancedLegacyRepairBatch11A.push(buildAdvSpec({
    slug: 'check-if-bitwise-or-has-trailing-zeros', title: 'Check if Bitwise OR Has Trailing Zeros',
    description: 'Given an array of positive integers nums, check if it is possible to select two or more elements in the array such that the bitwise OR of the selected elements has at least one trailing zero in its binary representation.',
    inputFormat: 'Line 1: n. Line 2: n positive integers.', outputFormat: 'true or false.', constraints: '2 <= n <= 100\n1 <= nums[i] <= 100',
    primaryTopicId: 'bit-manipulation', subtopicId: 'bit-manipulation.bitwise-operators', patternIds: ['bit-counting'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: mutate(rs, '>=2', '>=1', 'allow-single-even-number'),
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 | 4 = 6 (110) has a trailing zero.', '2 | 4 = 6 has a trailing zero.'],
  }));
}

module.exports = { advancedLegacyRepairBatch11A };
