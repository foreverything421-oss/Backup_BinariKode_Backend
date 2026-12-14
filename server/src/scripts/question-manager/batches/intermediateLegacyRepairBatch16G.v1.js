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
    originReference: `batches/intermediateLegacyRepairBatch16G.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch16G.v1.js#${slug}`,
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

let seed = 16072026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch16G = [];

// 1. sum-of-floored-pairs
{
  const MOD = 1000000007n;
  const solve = (a) => {
    let ans = 0n;
    for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) ans = (ans + BigInt(Math.floor(a[i] / a[j]))) % MOD;
    return String(ans);
  };
  const cases = [[2, 5, 9], [7, 7, 7, 7, 7, 7, 7], [1, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mx=max(a);cnt=[0]*(mx+1)\nfor x in a:cnt[x]+=1\np=[0]*(mx+1)\nfor i in range(1,mx+1):p[i]=p[i-1]+cnt[i]\nM=10**9+7;ans=0\nfor v in range(1,mx+1):\n    if cnt[v]==0:continue\n    s=0;k=1\n    while k*v<=mx:r=min(mx,(k+1)*v-1);s+=k*(p[r]-p[k*v-1]);k+=1\n    ans=(ans+cnt[v]*s)%M\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();mx=Math.max(mx,a[i]);}int[]cnt=new int[mx+1],p=new int[mx+1];for(int x:a)cnt[x]++;for(int i=1;i<=mx;i++)p[i]=p[i-1]+cnt[i];long ans=0,M=1000000007L;for(int v=1;v<=mx;v++)if(cnt[v]>0){long s=0;for(int k=1;k*v<=mx;k++){int r=Math.min(mx,(k+1)*v-1);s+=(long)k*(p[r]-p[k*v-1]);}ans=(ans+cnt[v]*s)%M;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mx=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];mx=max(mx,a[i]);}vector<int>cnt(mx+1,0),p(mx+1,0);for(int x:a)cnt[x]++;for(int i=1;i<=mx;i++)p[i]=p[i-1]+cnt[i];long long ans=0,M=1000000007;for(int v=1;v<=mx;v++)if(cnt[v]){long long s=0;for(int k=1;k*v<=mx;k++){int r=min(mx,(k+1)*v-1);s+=1LL*k*(p[r]-p[k*v-1]);}ans=(ans+cnt[v]*s)%M;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint cnt[100005],p[100005];\nint main(void){int n,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);cnt[x]++;if(x>mx)mx=x;}for(int i=1;i<=mx;i++)p[i]=p[i-1]+cnt[i];long long ans=0,M=1000000007;for(int v=1;v<=mx;v++)if(cnt[v]){long long s=0;for(int k=1;k*v<=mx;k++){int r=(k+1)*v-1;if(r>mx)r=mx;s+=1LL*k*(p[r]-p[k*v-1]);}ans=(ans+cnt[v]*s)%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'sum-of-floored-pairs', title: 'Sum of Floored Pairs',
    description: 'Return sum of floor(nums[i] / nums[j]) over all pairs (i, j) mod 10^9+7.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k*(p[r]-p[k*v-1])', 'p[r]-p[k*v-1]'),
      java: rs.java.replace('(long)k*(p[r]-p[k*v-1])', '(p[r]-p[k*v-1])'),
      cpp: rs.cpp.replace('1LL*k*(p[r]-p[k*v-1])', '(p[r]-p[k*v-1])'),
      c: rs.c.replace('1LL*k*(p[r]-p[k*v-1])', '(p[r]-p[k*v-1])'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Sum is 10.', '7*7 = 49.'],
  }));
}

// 2. sum-of-subarray-ranges
{
  const solve = (a) => {
    let ans = 0n;
    for (let i = 0; i < a.length; i++) {
      let mn = a[i], mx = a[i];
      for (let j = i; j < a.length; j++) {
        if (a[j] < mn) mn = a[j];
        if (a[j] > mx) mx = a[j];
        ans += BigInt(mx - mn);
      }
    }
    return String(ans);
  };
  const cases = [[1, 2, 3], [1, 3, 3], [4, -2, -3, 4, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(30) - 15));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);ans=0\nfor i in range(n):\n    mn=mx=a[i]\n    for j in range(i+1,n):mn=min(mn,a[j]);mx=max(mx,a[j]);ans+=mx-mn\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();long ans=0;for(int i=0;i<n;i++){long mn=a[i],mx=a[i];for(int j=i+1;j<n;j++){mn=Math.min(mn,a[j]);mx=Math.max(mx,a[j]);ans+=mx-mn;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];long long ans=0;for(int i=0;i<n;i++){long long mn=a[i],mx=a[i];for(int j=i+1;j<n;j++){mn=min(mn,a[j]);mx=max(mx,a[j]);ans+=mx-mn;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);long long ans=0;for(int i=0;i<n;i++){long long mn=a[i],mx=a[i];for(int j=i+1;j<n;j++){if(a[j]<mn)mn=a[j];if(a[j]>mx)mx=a[j];ans+=mx-mn;}}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'sum-of-subarray-ranges', title: 'Sum of Subarray Ranges',
    description: 'Return the sum of (max - min) over all contiguous subarrays of nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mx-mn', 'mx'),
      java: rs.java.replace('mx-mn', 'mx'),
      cpp: rs.cpp.replace('mx-mn', 'mx'),
      c: rs.c.replace('mx-mn', 'mx'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,2]=1, [2,3]=1, [1,2,3]=2 -> 4.', '4.'],
  }));
}

// 3. sum-of-total-strength-of-wizards
{
  const MOD = 1000000007n;
  const solve = (a) => {
    const n = a.length, L = Array(n).fill(-1), R = Array(n).fill(n), st = [];
    for (let i = 0; i < n; i++) {
      while (st.length && a[st[st.length - 1]] >= a[i]) R[st.pop()] = i;
      L[i] = st.length ? st[st.length - 1] : -1;
      st.push(i);
    }
    const p = Array(n + 1).fill(0n), pp = Array(n + 2).fill(0n);
    for (let i = 0; i < n; i++) p[i + 1] = (p[i] + BigInt(a[i])) % MOD;
    for (let i = 0; i <= n; i++) pp[i + 1] = (pp[i] + p[i]) % MOD;
    let ans = 0n;
    for (let i = 0; i < n; i++) {
      const l = L[i], r = R[i];
      const leftCnt = BigInt(i - l), rightCnt = BigInt(r - i);
      const sumR = (pp[r + 1] - pp[i + 1] + MOD) % MOD;
      const sumL = (pp[i + 1] - pp[l + 1] + MOD) % MOD;
      const tot = ((leftCnt * sumR - rightCnt * sumL) % MOD + MOD) % MOD;
      ans = (ans + BigInt(a[i]) * tot) % MOD;
    }
    return String(ans);
  };
  const cases = [[1, 3, 1, 2], [5, 4, 6]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];M=10**9+7\nL=[-1]*n;R=[n]*n;st=[]\nfor i in range(n):\n    while st and a[st[-1]]>=a[i]:R[st.pop()]=i\n    L[i]=st[-1] if st else -1;st.append(i)\np=[0]*(n+1);pp=[0]*(n+2)\nfor i in range(n):p[i+1]=(p[i]+a[i])%M\nfor i in range(n+1):pp[i+1]=(pp[i]+p[i])%M\nans=0\nfor i in range(n):\n    l,r=L[i],R[i]\n    sr=(pp[r+1]-pp[i+1])%M;sl=(pp[i+1]-pp[l+1])%M\n    ans=(ans+a[i]*((i-l)*sr-(r-i)*sl))%M\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long M=1000000007L;long[]a=new long[n],p=new long[n+1],pp=new long[n+2];for(int i=0;i<n;i++){a[i]=sc.nextLong();p[i+1]=(p[i]+a[i])%M;}for(int i=0;i<=n;i++)pp[i+1]=(pp[i]+p[i])%M;int[]L=new int[n],R=new int[n],st=new int[n];Arrays.fill(R,n);int top=0;for(int i=0;i<n;i++){while(top>0&&a[st[top-1]]>=a[i])R[st[--top]]=i;L[i]=top>0?st[top-1]:-1;st[top++]=i;}long ans=0;for(int i=0;i<n;i++){long sr=(pp[R[i]+1]-pp[i+1]+M)%M,sl=(pp[i+1]-pp[L[i]+1]+M)%M;long tot=((i-L[i])*sr%M-(R[i]-i)*sl%M+M)%M;ans=(ans+a[i]*tot)%M;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;const long long M=1000000007;vector<long long>a(n),p(n+1,0),pp(n+2,0);for(int i=0;i<n;i++){cin>>a[i];p[i+1]=(p[i]+a[i])%M;}for(int i=0;i<=n;i++)pp[i+1]=(pp[i]+p[i])%M;vector<int>L(n),R(n,n),st;for(int i=0;i<n;i++){while(!st.empty()&&a[st.back()]>=a[i]){R[st.back()]=i;st.pop_back();}L[i]=st.empty()?-1:st.back();st.push_back(i);}long long ans=0;for(int i=0;i<n;i++){long long sr=(pp[R[i]+1]-pp[i+1]+M)%M,sl=(pp[i+1]-pp[L[i]+1]+M)%M;long long tot=((i-L[i])*sr%M-(R[i]-i)*sl%M+M)%M;ans=(ans+a[i]*tot)%M;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005],p[100005],pp[100005];int L[100005],R[100005],st[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;const long long M=1000000007;for(int i=0;i<n;i++){scanf("%lld",a+i);p[i+1]=(p[i]+a[i])%M;R[i]=n;}for(int i=0;i<=n;i++)pp[i+1]=(pp[i]+p[i])%M;int top=0;for(int i=0;i<n;i++){while(top&&a[st[top-1]]>=a[i])R[st[--top]]=i;L[i]=top?st[top-1]:-1;st[top++]=i;}long long ans=0;for(int i=0;i<n;i++){long long sr=(pp[R[i]+1]-pp[i+1]+M)%M,sl=(pp[i+1]-pp[L[i]+1]+M)%M;long long tot=((i-L[i])*sr%M-(R[i]-i)*sl%M+M)%M;ans=(ans+a[i]*tot)%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'sum-of-total-strength-of-wizards', title: 'Sum of Total Strength of Wizards',
    description: 'Return sum of (min(sub) * sum(sub)) over all contiguous subarrays mod 10^9+7.',
    inputFormat: 'Line 1: n. Line 2: strength.', outputFormat: 'Single integer.', constraints: '1 <= strength.length <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 9, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]*((i-l)*sr-(r-i)*sl)', 'a[i]*(sr-sl)'),
      java: rs.java.replace('(i-L[i])*sr', 'sr'),
      cpp: rs.cpp.replace('(i-L[i])*sr', 'sr'),
      c: rs.c.replace('(i-L[i])*sr', 'sr'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Total strength is 44.', 'Total strength is 213.'],
  }));
}

// 4. super-washing-machines
{
  const solve = (a) => {
    const tot = a.reduce((x, y) => x + y, 0), n = a.length;
    if (tot % n !== 0) return '-1';
    const avg = tot / n;
    let bal = 0, ans = 0;
    for (const x of a) {
      const d = x - avg;
      bal += d;
      ans = Math.max(ans, Math.abs(bal), d);
    }
    return String(ans);
  };
  const cases = [[1, 0, 5], [0, 3, 0], [0, 2, 0]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(8), avg = 1 + rnd(10);
    const a = Array.from({ length: n }, () => avg);
    for (let k = 0; k < 5; k++) { const i1 = rnd(n), i2 = rnd(n); if (a[i1] > 0) { a[i1]--; a[i2]++; } }
    if (i % 4 === 0) a[0]++;
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];tot=sum(a)\nif tot%n:print(-1);sys.exit(0)\navg=tot//n;bal=ans=0\nfor x in a:df=x-avg;bal+=df;ans=max(ans,abs(bal),df)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),tot=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}if(tot%n!=0){System.out.println(-1);return;}int avg=tot/n,bal=0,ans=0;for(int x:a){int d=x-avg;bal+=d;ans=Math.max(ans,Math.max(Math.abs(bal),d));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int n,tot=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}if(tot%n){cout<<-1<<"\\n";return 0;}int avg=tot/n,bal=0,ans=0;for(int x:a){int d=x-avg;bal+=d;ans=max({ans,abs(bal),d});}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[10005];\nint main(void){int n,tot=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}if(tot%n){puts("-1");return 0;}int avg=tot/n,bal=0,ans=0;for(int i=0;i<n;i++){int d=a[i]-avg;bal+=d;if(abs(bal)>ans)ans=abs(bal);if(d>ans)ans=d;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'super-washing-machines', title: 'Super Washing Machines',
    description: 'Return minimum moves to equalize dresses in n washing machines (each move passes 1 dress from any subset to adjacent), or -1.',
    inputFormat: 'Line 1: n. Line 2: machines.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace(',df)', ')'),
      java: rs.java.replace('Math.max(Math.abs(bal),d)', 'Math.abs(bal)'),
      cpp: rs.cpp.replace('max({ans,abs(bal),d})', 'max(ans,abs(bal))'),
      c: rs.c.replace('if(d>ans)ans=d;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 moves.', '2 moves.'],
  }));
}

// 5. swap-for-longest-repeated-character-substring
{
  const solve = (s) => {
    const tot = Array(26).fill(0);
    for (const c of s) tot[c.charCodeAt(0) - 97]++;
    let ans = 0;
    for (let ch = 0; ch < 26; ch++) {
      if (!tot[ch]) continue;
      const target = String.fromCharCode(97 + ch);
      let l = 0, bad = 0;
      for (let r = 0; r < s.length; r++) {
        if (s[r] !== target) bad++;
        while (bad > 1) { if (s[l] !== target) bad--; l++; }
        ans = Math.max(ans, Math.min(r - l + 1, tot[ch]));
      }
    }
    return String(ans);
  };
  const cases = ['ababa', 'aaabaaa', 'aaaaa', 'abcdef'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => 'abc'[rnd(3)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();tot=[s.count(chr(97+i)) for i in range(26)];ans=0\nfor ch in range(26):\n    if tot[ch]==0:continue\n    t=chr(97+ch);l=bad=0\n    for r,c in enumerate(s):\n        if c!=t:bad+=1\n        while bad>1:bad-=(s[l]!=t);l+=1\n        ans=max(ans,min(r-l+1,tot[ch]))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]tot=new int[26];for(char c:s.toCharArray())tot[c-'a']++;int ans=0;for(int ch=0;ch<26;ch++)if(tot[ch]>0){char t=(char)('a'+ch);int l=0,bad=0;for(int r=0;r<s.length();r++){if(s.charAt(r)!=t)bad++;while(bad>1){if(s.charAt(l)!=t)bad--;l++;}ans=Math.max(ans,Math.min(r-l+1,tot[ch]));}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int tot[26]={};for(char c:s)tot[c-'a']++;int ans=0;for(int ch=0;ch<26;ch++)if(tot[ch]){char t='a'+ch;int l=0,bad=0;for(int r=0;r<(int)s.size();r++){if(s[r]!=t)bad++;while(bad>1){if(s[l]!=t)bad--;l++;}ans=max(ans,min(r-l+1,tot[ch]));}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[20005];\nint main(void){if(scanf("%20000s",s)!=1)return 0;int tot[26]={},ans=0;for(int i=0;s[i];i++)tot[s[i]-'a']++;for(int ch=0;ch<26;ch++)if(tot[ch]){char t='a'+ch;int l=0,bad=0;for(int r=0;s[r];r++){if(s[r]!=t)bad++;while(bad>1){if(s[l]!=t)bad--;l++;}int len=r-l+1;if(tot[ch]<len)len=tot[ch];if(len>ans)ans=len;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'swap-for-longest-repeated-character-substring', title: 'Swap For Longest Repeated Character Substring',
    description: 'Swap at most two characters in text to maximize the length of a substring of identical characters.',
    inputFormat: 'Single string text.', outputFormat: 'Single integer.', constraints: '1 <= text.length <= 2 * 10^4',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(r-l+1,tot[ch])', 'r-l+1'),
      java: rs.java.replace('Math.min(r-l+1,tot[ch])', 'r-l+1'),
      cpp: rs.cpp.replace('min(r-l+1,tot[ch])', 'r-l+1'),
      c: rs.c.replace('if(tot[ch]<len)len=tot[ch];', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Swap b and a -> aaa (3).', 'Swap b and a -> aaaaaa (6).'],
  }));
}

// 6. take-gifts-from-the-richest-pile
{
  const solve = (a, k) => {
    const h = [...a];
    for (let t = 0; t < k; t++) {
      let mx = 0;
      for (let i = 1; i < h.length; i++) if (h[i] > h[mx]) mx = i;
      h[mx] = Math.floor(Math.sqrt(h[mx]));
    }
    return String(h.reduce((x, y) => x + BigInt(y), 0n));
  };
  const cases = [[[25, 64, 9, 4, 100], 4], [[1, 1, 1, 1], 4]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(100)), 1 + rnd(10)]);
  const rs = {
    python: `import sys,heapq,math\nd=list(map(int,sys.stdin.read().split()))\na=[-x for x in d[1:1+d[0]]];k=d[1+d[0]];heapq.heapify(a)\nfor _ in range(k):x=-heapq.heappop(a);heapq.heappush(a,-math.isqrt(x))\nprint(-sum(a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();PriorityQueue<Long>pq=new PriorityQueue<>(Collections.reverseOrder());for(int i=0;i<n;i++)pq.add(sc.nextLong());int k=sc.nextInt();while(k-->0)pq.add((long)Math.sqrt(pq.poll()));long s=0;for(long x:pq)s+=x;System.out.println(s);}}\n`,
    cpp: `#include <iostream>\n#include <queue>\n#include <cmath>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;priority_queue<long long>pq;for(int i=0;i<n;i++){long long x;cin>>x;pq.push(x);}int k;cin>>k;while(k--){long long x=pq.top();pq.pop();pq.push((long long)sqrt((double)x));}long long s=0;while(!pq.empty()){s+=pq.top();pq.pop();}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[1005];\nlong long isqrt(long long x){long long l=0,r=1000000000LL,ans=0;while(l<=r){long long m=l+(r-l)/2;if(m*m<=x){ans=m;l=m+1;}else r=m-1;}return ans;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);int k;scanf("%d",&k);while(k--){int mx=0;for(int i=1;i<n;i++)if(a[i]>a[mx])mx=i;a[mx]=isqrt(a[mx]);}long long s=0;for(int i=0;i<n;i++)s+=a[i];printf("%lld\\n",s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'take-gifts-from-the-richest-pile', title: 'Take Gifts From the Richest Pile',
    description: 'For k seconds, replace the maximum pile with floor(sqrt(pile)); return total remaining gifts.',
    inputFormat: 'Line 1: n. Line 2: gifts. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= gifts.length <= 10^3\n1 <= k <= 10^3',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-math.isqrt(x)', '-x//2'),
      java: rs.java.replace('(long)Math.sqrt(pq.poll())', 'pq.poll()/2'),
      cpp: rs.cpp.replace('(long long)sqrt((double)x)', 'x/2'),
      c: rs.c.replace('isqrt(a[mx])', 'a[mx]/2'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Remaining sum is 29.', 'Remaining sum is 4.'],
  }));
}

// 7. take-k-of-each-character-from-left-and-right
{
  const solve = (s, k) => {
    const cnt = { a: 0, b: 0, c: 0 };
    for (const ch of s) cnt[ch]++;
    if (cnt.a < k || cnt.b < k || cnt.c < k) return '-1';
    let l = 0, mx = 0;
    for (let r = 0; r < s.length; r++) {
      cnt[s[r]]--;
      while (cnt[s[r]] < k) cnt[s[l++]]++;
      mx = Math.max(mx, r - l + 1);
    }
    return String(s.length - mx);
  };
  const cases = [['aabaaaacaabc', 2], ['a', 1], ['abc', 0]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(14) }, () => 'abc'[rnd(3)]).join(''), rnd(4)]);
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns,k=d[0],int(d[1]);c={x:s.count(x) for x in 'abc'}\nif any(c[x]<k for x in 'abc'):print(-1);sys.exit(0)\nl=mx=0\nfor r,ch in enumerate(s):\n    c[ch]-=1\n    while c[ch]<k:c[s[l]]+=1;l+=1\n    mx=max(mx,r-l+1)\nprint(len(s)-mx)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int k=sc.nextInt();int[]c=new int[3];for(char ch:s.toCharArray())c[ch-'a']++;if(c[0]<k||c[1]<k||c[2]<k){System.out.println(-1);return;}int l=0,mx=0;for(int r=0;r<s.length();r++){int id=s.charAt(r)-'a';c[id]--;while(c[id]<k)c[s.charAt(l++)-'a']++;mx=Math.max(mx,r-l+1);}System.out.println(s.length()-mx);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;int k;if(!(cin>>s>>k))return 0;int c[3]={};for(char ch:s)c[ch-'a']++;if(c[0]<k||c[1]<k||c[2]<k){cout<<-1<<"\\n";return 0;}int l=0,mx=0;for(int r=0;r<(int)s.size();r++){int id=s[r]-'a';c[id]--;while(c[id]<k)c[s[l++]-'a']++;mx=max(mx,r-l+1);}cout<<(int)s.size()-mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){int k;if(scanf("%100000s%d",s,&k)!=2)return 0;int n=strlen(s),c[3]={};for(int i=0;i<n;i++)c[s[i]-'a']++;if(c[0]<k||c[1]<k||c[2]<k){puts("-1");return 0;}int l=0,mx=0;for(int r=0;r<n;r++){int id=s[r]-'a';c[id]--;while(c[id]<k)c[s[l++]-'a']++;if(r-l+1>mx)mx=r-l+1;}printf("%d\\n",n-mx);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'take-k-of-each-character-from-left-and-right', title: 'Take K of Each Character From Left and Right',
    description: 'Return minimum characters to take from left/right ends of s (chars a,b,c) to collect at least k of each, or -1.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r-l+1', 'r-l'),
      java: rs.java.replace('r-l+1', 'r-l'),
      cpp: rs.cpp.replace('r-l+1', 'r-l'),
      c: rs.c.replace('r-l+1', 'r-l'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['Take 3 from left and 5 from right -> 8.', 'Cannot collect 1 b and 1 c -> -1.'],
  }));
}

// 8. ternary-expression-parser
{
  const solve = (s) => {
    const st = [];
    for (let i = s.length - 1; i >= 0; i--) {
      if (st.length && st[st.length - 1] === '?') {
        st.pop();
        const t = st.pop();
        st.pop();
        const f = st.pop();
        st.push(s[i] === 'T' ? t : f);
      } else st.push(s[i]);
    }
    return st[0];
  };
  const cases = ['T?2:3', 'F?1:T?4:5', 'T?T?F:5:3'];
  for (let i = 0; i < 17; i++) {
    const b1 = 'TF'[rnd(2)], b2 = 'TF'[rnd(2)], v1 = String(rnd(10)), v2 = String(rnd(10)), v3 = String(rnd(10));
    cases.push(rnd(2) ? `${b1}?${b2}?${v1}:${v2}:${v3}` : `${b1}?${v1}:${b2}?${v2}:${v3}`);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();st=[]\nfor c in reversed(s):\n    if st and st[-1]=='?':st.pop();t=st.pop();st.pop();f=st.pop();st.append(t if c=='T' else f)\n    else:st.append(c)\nprint(st[0])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();Deque<Character>st=new ArrayDeque<>();for(int i=s.length()-1;i>=0;i--){char c=s.charAt(i);if(!st.isEmpty()&&st.peek()=='?'){st.pop();char t=st.pop();st.pop();char f=st.pop();st.push(c=='T'?t:f);}else st.push(c);}System.out.println(st.peek());}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,st;if(!(cin>>s))return 0;for(int i=(int)s.size()-1;i>=0;i--){char c=s[i];if(!st.empty()&&st.back()=='?'){st.pop_back();char t=st.back();st.pop_back();st.pop_back();char f=st.back();st.pop_back();st.push_back(c=='T'?t:f);}else st.push_back(c);}cout<<st[0]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[5005],st[5005];\nint main(void){if(scanf("%5000s",s)!=1)return 0;int top=0;for(int i=strlen(s)-1;i>=0;i--){char c=s[i];if(top&&st[top-1]=='?'){top--;char t=st[--top];top--;char f=st[--top];st[top++]=c=='T'?t:f;}else st[top++]=c;}putchar(st[0]);putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'ternary-expression-parser', title: 'Ternary Expression Parser',
    description: 'Evaluate a nested right-associative ternary expression string with single-character values.',
    inputFormat: 'Single string expression.', outputFormat: 'Single character.', constraints: '5 <= expression.length <= 5000',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("c=='T'", "c=='F'"),
      java: rs.java.replace("c=='T'", "c=='F'"),
      cpp: rs.cpp.replace("c=='T'", "c=='F'"),
      c: rs.c.replace("c=='T'", "c=='F'"),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['T?2:3 -> 2.', 'F?1:(T?4:5) -> 4.'],
  }));
}

// 9. the-k-weakest-rows-in-a-matrix
{
  const solve = (g, k) => {
    const rows = g.map((r, i) => [r.reduce((a, b) => a + b, 0), i]);
    rows.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return rows.slice(0, k).map(x => x[1]).join(' ');
  };
  const cases = [
    [[[1, 1, 0, 0, 0], [1, 1, 1, 1, 0], [1, 0, 0, 0, 0], [1, 1, 0, 0, 0], [1, 1, 1, 1, 1]], 3],
    [[[1, 0, 0, 0], [1, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0]], 2],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    const g = Array.from({ length: m }, () => { const c = rnd(n + 1); return Array(n).fill(0).map((_, j) => (j < c ? 1 : 0)); });
    cases.push([g, 1 + rnd(m)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];k=d[2+m*n]\nrows=sorted((sum(d[2+i*n:2+(i+1)*n]),i) for i in range(m))\nprint(' '.join(str(rows[i][1]) for i in range(k)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]r=new int[m][2];for(int i=0;i<m;i++){int s=0;for(int j=0;j<n;j++)s+=sc.nextInt();r[i]=new int[]{s,i};}int k=sc.nextInt();Arrays.sort(r,(a,b)->a[0]!=b[0]?a[0]-b[0]:a[1]-b[1]);StringBuilder sb=new StringBuilder();for(int i=0;i<k;i++){if(i>0)sb.append(' ');sb.append(r[i][1]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<pair<int,int>>r(m);for(int i=0;i<m;i++){int s=0,x;for(int j=0;j<n;j++){cin>>x;s+=x;}r[i]={s,i};}int k;cin>>k;sort(r.begin(),r.end());for(int i=0;i<k;i++){if(i)cout<<' ';cout<<r[i].second;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int s,i;}R;\nint cmp(const void*a,const void*b){const R*x=a,*y=b;return x->s!=y->s?x->s-y->s:x->i-y->i;}\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;R r[105];for(int i=0;i<m;i++){int s=0,x;for(int j=0;j<n;j++){scanf("%d",&x);s+=x;}r[i].s=s;r[i].i=i;}int k;scanf("%d",&k);qsort(r,m,sizeof(R),cmp);for(int i=0;i<k;i++){if(i)putchar(32);printf("%d",r[i].i);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'the-k-weakest-rows-in-a-matrix', title: 'The K Weakest Rows in a Matrix',
    description: 'Return the indices of the k weakest rows in the matrix ordered from weakest to strongest.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers. Last line: k.', outputFormat: 'k space-separated indices.', constraints: '2 <= m, n <= 100',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(', 'sorted(').replace('range(k)', 'range(m-1,m-1-k,-1)'),
      java: rs.java.replace('a[0]-b[0]', 'b[0]-a[0]'),
      cpp: rs.cpp.replace('sort(r.begin(),r.end());', 'sort(r.rbegin(),r.rend());'),
      c: rs.c.replace('x->s-y->s', 'y->s-x->s'),
    },
    pairs: cases, makeCase: ([g, k]) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n${k}\n`, output: solve(g, k) }),
    explanations: ['Weakest 3 rows: 2, 0, 3.', 'Weakest 2 rows: 0, 2.'],
  }));
}

// 10. the-maze-ii
{
  const solve = (g, [sr, sc], [dr, dc]) => {
    const m = g.length, n = g[0].length, dist = Array.from({ length: m }, () => Array(n).fill(1e9));
    dist[sr][sc] = 0;
    const q = [[sr, sc]];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      const [r, c] = q.shift();
      for (const [dr0, dc0] of dirs) {
        let nr = r, nc = c, steps = 0;
        while (nr + dr0 >= 0 && nr + dr0 < m && nc + dc0 >= 0 && nc + dc0 < n && g[nr + dr0][nc + dc0] === 0) {
          nr += dr0; nc += dc0; steps++;
        }
        if (dist[r][c] + steps < dist[nr][nc]) { dist[nr][nc] = dist[r][c] + steps; q.push([nr, nc]); }
      }
    }
    return String(dist[dr][dc] === 1e9 ? -1 : dist[dr][dc]);
  };
  const cases = [
    [[[0, 0, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 1, 0], [1, 1, 0, 1, 1], [0, 0, 0, 0, 0]], [0, 4], [4, 4]],
    [[[0, 0, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 1, 0], [1, 1, 0, 1, 1], [0, 0, 0, 0, 0]], [0, 4], [3, 2]],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 4 + rnd(4), n = 4 + rnd(4);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd(4) === 0 ? 1 : 0)));
    const sr = rnd(m), sc = rnd(n), dr = rnd(m), dc = rnd(n);
    g[sr][sc] = 0; g[dr][dc] = 0;
    cases.push([g, [sr, sc], [dr, dc]]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nsr,sc,dr,dc=d[3+m*n],d[4+m*n],d[6+m*n],d[7+m*n]\ndist=[[10**9]*n for _ in range(m)];dist[sr][sc]=0;pq=[(0,sr,sc)]\nwhile pq:\n    du,r,c=heapq.heappop(pq)\n    if du>dist[r][c]:continue\n    for dr0,dc0 in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc,st=r,c,0\n        while 0<=nr+dr0<m and 0<=nc+dc0<n and g[nr+dr0][nc+dc0]==0:nr+=dr0;nc+=dc0;st+=1\n        if du+st<dist[nr][nc]:dist[nr][nc]=du+st;heapq.heappush(pq,(du+st,nr,nc))\nprint(-1 if dist[dr][dc]==10**9 else dist[dr][dc])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();sc.nextInt();int sr=sc.nextInt(),sc0=sc.nextInt();sc.nextInt();int dr=sc.nextInt(),dc=sc.nextInt();int[][]dist=new int[m][n];for(var r:dist)Arrays.fill(r,1000000000);dist[sr][sc0]=0;PriorityQueue<int[]>pq=new PriorityQueue<>(Comparator.comparingInt(a->a[0]));pq.add(new int[]{0,sr,sc0});int[][]dirs={{1,0},{-1,0},{0,1},{0,-1}};while(!pq.isEmpty()){var cur=pq.poll();int du=cur[0],r=cur[1],c=cur[2];if(du>dist[r][c])continue;for(var d:dirs){int nr=r,nc=c,st=0;while(nr+d[0]>=0&&nr+d[0]<m&&nc+d[1]>=0&&nc+d[1]<n&&g[nr+d[0]][nc+d[1]]==0){nr+=d[0];nc+=d[1];st++;}if(du+st<dist[nr][nc]){dist[nr][nc]=du+st;pq.add(new int[]{du+st,nr,nc});}}}System.out.println(dist[dr][dc]==1000000000?-1:dist[dr][dc]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <array>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n)),dist(m,vector<int>(n,1e9));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int k,sr,sc,dr,dc;cin>>k>>sr>>sc>>k>>dr>>dc;dist[sr][sc]=0;priority_queue<array<int,3>,vector<array<int,3>>,greater<>>pq;pq.push({0,sr,sc});int dirs[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(!pq.empty()){auto[du,r,c]=pq.top();pq.pop();if(du>dist[r][c])continue;for(auto&d:dirs){int nr=r,nc=c,st=0;while(nr+d[0]>=0&&nr+d[0]<m&&nc+d[1]>=0&&nc+d[1]<n&&g[nr+d[0]][nc+d[1]]==0){nr+=d[0];nc+=d[1];st++;}if(du+st<dist[nr][nc]){dist[nr][nc]=du+st;pq.push({du+st,nr,nc});}}}cout<<(dist[dr][dc]==1e9?-1:dist[dr][dc])<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[105][105],dist[105][105],qr[10005],qc[10005];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){scanf("%d",&g[i][j]);dist[i][j]=1000000000;}int k,sr,sc,dr,dc;scanf("%d%d%d%d%d%d",&k,&sr,&sc,&k,&dr,&dc);dist[sr][sc]=0;int h=0,t=0;qr[t]=sr;qc[t++]=sc;int dr0[4]={1,-1,0,0},dc0[4]={0,0,1,-1};while(h<t){int r=qr[h],c=qc[h++];for(int d=0;d<4;d++){int nr=r,nc=c,st=0;while(nr+dr0[d]>=0&&nr+dr0[d]<m&&nc+dc0[d]>=0&&nc+dc0[d]<n&&g[nr+dr0[d]][nc+dc0[d]]==0){nr+=dr0[d];nc+=dc0[d];st++;}if(dist[r][c]+st<dist[nr][nc]){dist[nr][nc]=dist[r][c]+st;qr[t]=nr;qc[t++]=nc;}}}printf("%d\\n",dist[dr][dc]==1000000000?-1:dist[dr][dc]);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'the-maze-ii', title: 'The Maze II',
    description: 'Find the shortest distance for a rolling ball in maze (0=empty, 1=wall) to stop at destination, or -1.',
    inputFormat: 'Line 1: m n. Next m lines: grid. Next: 2, sr sc. Next: 2, dr dc.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 100',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('st+=1', 'st=1'),
      java: rs.java.replace('st++;', 'st=1;'),
      cpp: rs.cpp.replace('st++;', 'st=1;'),
      c: rs.c.replace('st++;', 'st=1;'),
    },
    pairs: cases, makeCase: ([g, s, d]) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n2\n${s[0]} ${s[1]}\n2\n${d[0]} ${d[1]}\n`, output: solve(g, s, d) }),
    explanations: ['Shortest rolling distance is 12.', 'Cannot stop at (3, 2) -> -1.'],
  }));
}

// 11. the-number-of-the-smallest-unoccupied-chair
{
  const solve = (ts, tf) => {
    const n = ts.length, idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => ts[a][0] - ts[b][0]);
    const chairEnd = Array(n).fill(0);
    for (const i of idx) {
      const [arr, dep] = ts[i];
      let c = 0;
      while (chairEnd[c] > arr) c++;
      chairEnd[c] = dep;
      if (i === tf) return String(c);
    }
    return '0';
  };
  const cases = [[[[1, 4], [2, 3], [4, 6]], 1], [[[3, 10], [1, 5], [2, 6]], 0]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(8), arrs = new Set();
    while (arrs.size < n) arrs.add(1 + rnd(20));
    const ts = [...arrs].map(a => [a, a + 1 + rnd(10)]);
    cases.push([ts, rnd(n)]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];ts=[(d[2+2*i],d[3+2*i],i) for i in range(n)];tf=d[2+2*n];ts.sort()\nfree=list(range(n));used=[]\nfor a,l,i in ts:\n    while used and used[0][0]<=a:heapq.heappush(free,heapq.heappop(used)[1])\n    c=heapq.heappop(free)\n    if i==tf:print(c);break\n    heapq.heappush(used,(l,c))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]ts=new int[n][3];for(int i=0;i<n;i++){ts[i][0]=sc.nextInt();ts[i][1]=sc.nextInt();ts[i][2]=i;}int tf=sc.nextInt();Arrays.sort(ts,Comparator.comparingInt(a->a[0]));PriorityQueue<Integer>free=new PriorityQueue<>();for(int i=0;i<n;i++)free.add(i);PriorityQueue<int[]>used=new PriorityQueue<>(Comparator.comparingInt(a->a[0]));for(var t:ts){while(!used.isEmpty()&&used.peek()[0]<=t[0])free.add(used.poll()[1]);int c=free.poll();if(t[2]==tf){System.out.println(c);return;}used.add(new int[]{t[1],c});}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <array>\n#include <algorithm>\nusing namespace std;\nint main(){int n,col;if(!(cin>>n>>col))return 0;vector<array<int,3>>ts(n);for(int i=0;i<n;i++){cin>>ts[i][0]>>ts[i][1];ts[i][2]=i;}int tf;cin>>tf;sort(ts.begin(),ts.end());priority_queue<int,vector<int>,greater<>>freeC;for(int i=0;i<n;i++)freeC.push(i);priority_queue<pair<int,int>,vector<pair<int,int>>,greater<>>used;for(auto&t:ts){while(!used.empty()&&used.top().first<=t[0]){freeC.push(used.top().second);used.pop();}int c=freeC.top();freeC.pop();if(t[2]==tf){cout<<c<<"\\n";return 0;}used.push({t[1],c});}return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int a,l,i;}T;\nint cmp(const void*x,const void*y){return ((T*)x)->a-((T*)y)->a;}\nT ts[10005];int ce[10005];\nint main(void){int n,col;if(scanf("%d%d",&n,&col)!=2)return 0;for(int i=0;i<n;i++){scanf("%d%d",&ts[i].a,&ts[i].l);ts[i].i=i;}int tf;scanf("%d",&tf);qsort(ts,n,sizeof(T),cmp);for(int k=0;k<n;k++){int c=0;while(ce[c]>ts[k].a)c++;ce[c]=ts[k].l;if(ts[k].i==tf){printf("%d\\n",c);return 0;}}return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'the-number-of-the-smallest-unoccupied-chair', title: 'The Number of the Smallest Unoccupied Chair',
    description: 'Return the 0-indexed smallest unoccupied chair number assigned to targetFriend.',
    inputFormat: 'Line 1: n 2. Next n lines: arrival leaving. Last line: targetFriend.', outputFormat: 'Single integer.', constraints: '2 <= n <= 10^4',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('used[0][0]<=a', 'used[0][0]<a'),
      java: rs.java.replace('used.peek()[0]<=t[0]', 'used.peek()[0]<t[0]'),
      cpp: rs.cpp.replace('used.top().first<=t[0]', 'used.top().first<t[0]'),
      c: rs.c.replace('ce[c]>ts[k].a', 'ce[c]>=ts[k].a'),
    },
    pairs: cases, makeCase: ([ts, tf]) => ({ input: `${ts.length} 2\n${ts.map(x => x.join(' ')).join('\n')}\n${tf}\n`, output: solve(ts, tf) }),
    explanations: ['Friend 1 gets chair 1.', 'Friend 0 gets chair 2.'],
  }));
}

// 12. the-number-of-weak-characters-in-the-game
{
  const solve = (ps) => {
    const s = [...ps].sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    let mx = 0, ans = 0;
    for (const [, d] of s) { if (d < mx) ans++; else mx = d; }
    return String(ans);
  };
  const cases = [[[5, 5], [6, 3], [3, 6]], [[2, 2], [3, 3]], [[1, 5], [10, 4], [4, 3]]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => [1 + rnd(15), 1 + rnd(15)]));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];ps=sorted(((d[2+2*i],d[3+2*i]) for i in range(n)),key=lambda x:(-x[0],x[1]))\nmx=ans=0\nfor _,df in ps:\n    if df<mx:ans+=1\n    else:mx=df\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]p=new int[n][2];for(int i=0;i<n;i++){p[i][0]=sc.nextInt();p[i][1]=sc.nextInt();}Arrays.sort(p,(a,b)->a[0]!=b[0]?b[0]-a[0]:a[1]-b[1]);int mx=0,ans=0;for(var x:p)if(x[1]<mx)ans++;else mx=x[1];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<pair<int,int>>p(n);for(int i=0;i<n;i++)cin>>p[i].first>>p[i].second;sort(p.begin(),p.end(),[](auto&a,auto&b){return a.first!=b.first?a.first>b.first:a.second<b.second;});int mx=0,ans=0;for(auto&x:p)if(x.second<mx)ans++;else mx=x.second;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int a,d;}P;\nint cmp(const void*x,const void*y){const P*p=x,*q=y;return p->a!=q->a?q->a-p->a:p->d-q->d;}\nP p[100005];\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",&p[i].a,&p[i].d);qsort(p,n,sizeof(P),cmp);int mx=0,ans=0;for(int i=0;i<n;i++)if(p[i].d<mx)ans++;else mx=p[i].d;printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'the-number-of-weak-characters-in-the-game', title: 'The Number of Weak Characters in the Game',
    description: 'Return the number of characters [attack, defense] strictly dominated in both stats by another character.',
    inputFormat: 'Line 1: n 2. Next n lines: attack defense.', outputFormat: 'Single integer.', constraints: '2 <= n <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x[1]', '-x[1]'),
      java: rs.java.replace('a[1]-b[1]', 'b[1]-a[1]'),
      cpp: rs.cpp.replace('a.second<b.second', 'a.second>b.second'),
      c: rs.c.replace('p->d-q->d', 'q->d-p->d'),
    },
    pairs: cases, makeCase: (ps) => ({ input: `${ps.length} 2\n${ps.map(x => x.join(' ')).join('\n')}\n`, output: solve(ps) }),
    explanations: ['No character is strictly dominated -> 0.', '[2,2] is dominated by [3,3] -> 1.'],
  }));
}

// 13. total-cost-to-hire-k-workers
{
  const solve = (costs, k, cand) => {
    const n = costs.length;
    let l = 0, r = n - 1;
    const L = [], R = [];
    let ans = 0n;
    for (let t = 0; t < k; t++) {
      while (L.length < cand && l <= r) L.push(costs[l++]);
      while (R.length < cand && l <= r) R.push(costs[r--]);
      L.sort((a, b) => a - b);
      R.sort((a, b) => a - b);
      const a = L.length ? L[0] : Infinity, b = R.length ? R[0] : Infinity;
      if (a <= b) ans += BigInt(L.shift()); else ans += BigInt(R.shift());
    }
    return String(ans);
  };
  const cases = [[[17, 12, 10, 2, 7, 2, 11, 20, 8], 3, 4], [[1, 2, 4, 1], 3, 3], [[10, 100, 1, 10], 2, 1]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10), k = 1 + rnd(n), c = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), k, c]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k,c=d[1+n],d[2+n];l,r=0,n-1;L=[];R=[];ans=0\nfor _ in range(k):\n    while len(L)<c and l<=r:heapq.heappush(L,a[l]);l+=1\n    while len(R)<c and l<=r:heapq.heappush(R,a[r]);r-=1\n    v1=L[0] if L else 10**9;v2=R[0] if R else 10**9\n    if v1<=v2:ans+=heapq.heappop(L)\n    else:ans+=heapq.heappop(R)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt(),c=sc.nextInt(),l=0,r=n-1;PriorityQueue<Integer>L=new PriorityQueue<>(),R=new PriorityQueue<>();long ans=0;while(k-->0){while(L.size()<c&&l<=r)L.add(a[l++]);while(R.size()<c&&l<=r)R.add(a[r--]);int v1=L.isEmpty()?Integer.MAX_VALUE:L.peek(),v2=R.isEmpty()?Integer.MAX_VALUE:R.peek();ans+=(v1<=v2?L.poll():R.poll());}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k,c,l=0,r=n-1;cin>>k>>c;priority_queue<int,vector<int>,greater<>>L,R;long long ans=0;while(k--){while((int)L.size()<c&&l<=r)L.push(a[l++]);while((int)R.size()<c&&l<=r)R.push(a[r--]);int v1=L.empty()?2e9:L.top(),v2=R.empty()?2e9:R.top();if(v1<=v2){ans+=v1;L.pop();}else{ans+=v2;R.pop();}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],L[100005],R[100005];\nvoid push(int*h,int*sz,int v){int i=(*sz)++;while(i>0){int p=(i-1)/2;if(h[p]<=v)break;h[i]=h[p];i=p;}h[i]=v;}\nint pop(int*h,int*sz){int r=h[0],v=h[--(*sz)],i=0;while(2*i+1<*sz){int c=2*i+1;if(c+1<*sz&&h[c+1]<h[c])c++;if(v<=h[c])break;h[i]=h[c];i=c;}h[i]=v;return r;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k,c,l=0,r=n-1,ls=0,rs0=0;scanf("%d%d",&k,&c);long long ans=0;while(k--){while(ls<c&&l<=r)push(L,&ls,a[l++]);while(rs0<c&&l<=r)push(R,&rs0,a[r--]);int v1=ls?L[0]:2000000000,v2=rs0?R[0]:2000000000;ans+=(v1<=v2?pop(L,&ls):pop(R,&rs0));}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'total-cost-to-hire-k-workers', title: 'Total Cost to Hire K Workers',
    description: 'Hire k workers by repeatedly picking the cheapest from the first or last candidates remaining workers.',
    inputFormat: 'Line 1: n. Line 2: costs. Line 3: k. Line 4: candidates.', outputFormat: 'Single integer.', constraints: '1 <= k, candidates <= costs.length <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v1<=v2', 'v1<v2'),
      java: rs.java.replace('v1<=v2', 'v1<v2'),
      cpp: rs.cpp.replace('v1<=v2', 'v1<v2'),
      c: rs.c.replace('v1<=v2', 'v1<v2'),
    },
    pairs: cases, makeCase: ([a, k, c]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n${c}\n`, output: solve(a, k, c) }),
    explanations: ['2 + 2 + 7 = 11.', '1 + 1 + 2 = 4.'],
  }));
}

// 14. trapping-rain-water-ii
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    if (m < 3 || n < 3) return '0';
    const vis = Array.from({ length: m }, () => Array(n).fill(false));
    const q = [];
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      if (i === 0 || i === m - 1 || j === 0 || j === n - 1) { vis[i][j] = true; q.push([g[i][j], i, j]); }
    }
    let ans = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      q.sort((a, b) => a[0] - b[0]);
      const [h, r, c] = q.shift();
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && !vis[nr][nc]) {
          vis[nr][nc] = true;
          ans += Math.max(0, h - g[nr][nc]);
          q.push([Math.max(h, g[nr][nc]), nr, nc]);
        }
      }
    }
    return String(ans);
  };
  const cases = [
    [[1, 4, 3, 1, 3, 2], [3, 2, 1, 3, 2, 4], [2, 3, 3, 2, 3, 1]],
    [[3, 3, 3, 3, 3], [3, 2, 2, 2, 3], [3, 2, 1, 2, 3], [3, 2, 2, 2, 3], [3, 3, 3, 3, 3]],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 3 + rnd(4), n = 3 + rnd(4);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(15))));
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nvis=[[False]*n for _ in range(m)];pq=[]\nfor i in range(m):\n    for j in range(n):\n        if i in (0,m-1) or j in (0,n-1):vis[i][j]=True;heapq.heappush(pq,(g[i][j],i,j))\nans=0\nwhile pq:\n    h,r,c=heapq.heappop(pq)\n    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc=r+dr,c+dc\n        if 0<=nr<m and 0<=nc<n and not vis[nr][nc]:\n            vis[nr][nc]=True;ans+=max(0,h-g[nr][nc]);heapq.heappush(pq,(max(h,g[nr][nc]),nr,nc))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();boolean[][]vis=new boolean[m][n];PriorityQueue<int[]>pq=new PriorityQueue<>(Comparator.comparingInt(a->a[0]));for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(i==0||i==m-1||j==0||j==n-1){vis[i][j]=true;pq.add(new int[]{g[i][j],i,j});}int ans=0;int[][]dirs={{1,0},{-1,0},{0,1},{0,-1}};while(!pq.isEmpty()){var cur=pq.poll();int h=cur[0],r=cur[1],c=cur[2];for(var d:dirs){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n&&!vis[nr][nc]){vis[nr][nc]=true;ans+=Math.max(0,h-g[nr][nc]);pq.add(new int[]{Math.max(h,g[nr][nc]),nr,nc});}}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <array>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n)),vis(m,vector<int>(n,0));priority_queue<array<int,3>,vector<array<int,3>>,greater<>>pq;for(int i=0;i<m;i++)for(int j=0;j<n;j++){cin>>g[i][j];if(i==0||i==m-1||j==0||j==n-1){vis[i][j]=1;pq.push({g[i][j],i,j});}}int ans=0,dirs[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(!pq.empty()){auto[h,r,c]=pq.top();pq.pop();for(auto&d:dirs){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n&&!vis[nr][nc]){vis[nr][nc]=1;ans+=max(0,h-g[nr][nc]);pq.push({max(h,g[nr][nc]),nr,nc});}}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\ntypedef struct{int h,r,c;}N;\nint g[205][205],vis[205][205];N hp[40005];\nvoid push(int*sz,N v){int i=(*sz)++;while(i>0){int p=(i-1)/2;if(hp[p].h<=v.h)break;hp[i]=hp[p];i=p;}hp[i]=v;}\nN pop(int*sz){N r=hp[0],v=hp[--(*sz)];int i=0;while(2*i+1<*sz){int c=2*i+1;if(c+1<*sz&&hp[c+1].h<hp[c].h)c++;if(v.h<=hp[c].h)break;hp[i]=hp[c];i=c;}hp[i]=v;return r;}\nint main(void){int m,n,sz=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){scanf("%d",&g[i][j]);if(i==0||i==m-1||j==0||j==n-1){vis[i][j]=1;push(&sz,(N){g[i][j],i,j});}}int ans=0,dr[4]={1,-1,0,0},dc[4]={0,0,1,-1};while(sz){N cur=pop(&sz);for(int d=0;d<4;d++){int nr=cur.r+dr[d],nc=cur.c+dc[d];if(nr>=0&&nr<m&&nc>=0&&nc<n&&!vis[nr][nc]){vis[nr][nc]=1;if(cur.h>g[nr][nc])ans+=cur.h-g[nr][nc];push(&sz,(N){cur.h>g[nr][nc]?cur.h:g[nr][nc],nr,nc});}}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'trapping-rain-water-ii', title: 'Trapping Rain Water II',
    description: 'Return the volume of water trapped in a 2D elevation map after raining.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 200',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(h,g[nr][nc])', 'g[nr][nc]'),
      java: rs.java.replace('Math.max(h,g[nr][nc])', 'g[nr][nc]'),
      cpp: rs.cpp.replace('max(h,g[nr][nc])', 'g[nr][nc]'),
      c: rs.c.replace('cur.h>g[nr][nc]?cur.h:g[nr][nc]', 'g[nr][nc]'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Traps 4 units of water.', 'Traps 10 units of water.'],
  }));
}

// 15. two-furthest-houses-with-different-colors
{
  const solve = (a) => {
    const n = a.length;
    let ans = 0;
    for (let i = 0; i < n; i++) if (a[i] !== a[0]) ans = Math.max(ans, i);
    for (let i = 0; i < n; i++) if (a[i] !== a[n - 1]) ans = Math.max(ans, n - 1 - i);
    return String(ans);
  };
  const cases = [[1, 1, 1, 6, 1, 1, 1], [1, 8, 3, 8, 3], [0, 1], [1, 2, 1, 1, 1]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 2 + rnd(10) }, () => rnd(4));
    if (a.every(x => x === a[0])) a[0] = (a[0] + 1) % 4;
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a)\nprint(max([i for i in range(n) if a[i]!=a[0]]+[n-1-i for i in range(n) if a[i]!=a[-1]]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int ans=0;for(int i=0;i<n;i++){if(a[i]!=a[0])ans=Math.max(ans,i);if(a[i]!=a[n-1])ans=Math.max(ans,n-1-i);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int ans=0;for(int i=0;i<n;i++){if(a[i]!=a[0])ans=max(ans,i);if(a[i]!=a[n-1])ans=max(ans,n-1-i);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<n;i++){if(a[i]!=a[0]&&i>ans)ans=i;if(a[i]!=a[n-1]&&n-1-i>ans)ans=n-1-i;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'two-furthest-houses-with-different-colors', title: 'Two Furthest Houses With Different Colors',
    description: 'Return the maximum distance |i - j| between two houses with colors[i] != colors[j].',
    inputFormat: 'Line 1: n. Line 2: colors.', outputFormat: 'Single integer.', constraints: '2 <= colors.length <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+[n-1-i for i in range(n) if a[i]!=a[-1]]', ''),
      java: rs.java.replace('if(a[i]!=a[n-1])ans=Math.max(ans,n-1-i);', ''),
      cpp: rs.cpp.replace('if(a[i]!=a[n-1])ans=max(ans,n-1-i);', ''),
      c: rs.c.replace('if(a[i]!=a[n-1]&&n-1-i>ans)ans=n-1-i;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['House 0 and house 3 -> distance 3.', 'House 0 and house 4 -> distance 4.'],
  }));
}

// 16. unique-length-3-palindromic-subsequences
{
  const solve = (s) => {
    let ans = 0;
    for (let c = 0; c < 26; c++) {
      const ch = String.fromCharCode(97 + c);
      const l = s.indexOf(ch), r = s.lastIndexOf(ch);
      if (l !== -1 && r - l >= 2) ans += new Set(s.slice(l + 1, r)).size;
    }
    return String(ans);
  };
  const cases = ['aabca', 'adc', 'bbcbaba'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => 'abcde'[rnd(5)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();ans=0\nfor c in set(s):\n    l,r=s.find(c),s.rfind(c)\n    if r-l>=2:ans+=len(set(s[l+1:r]))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int ans=0;for(char c='a';c<='z';c++){int l=s.indexOf(c),r=s.lastIndexOf(c);if(l!=-1&&r-l>=2){int m=0;for(int i=l+1;i<r;i++)m|=1<<(s.charAt(i)-'a');ans+=Integer.bitCount(m);}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int ans=0;for(char c='a';c<='z';c++){auto l=s.find(c),r=s.rfind(c);if(l!=string::npos&&r>l+1){int m=0;for(size_t i=l+1;i<r;i++)m|=1<<(s[i]-'a');ans+=__builtin_popcount(m);}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int n=strlen(s),ans=0;for(char c='a';c<='z';c++){int l=-1,r=-1;for(int i=0;i<n;i++)if(s[i]==c){if(l==-1)l=i;r=i;}if(l!=-1&&r-l>=2){int m=0;for(int i=l+1;i<r;i++)m|=1<<(s[i]-'a');ans+=__builtin_popcount(m);}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'unique-length-3-palindromic-subsequences', title: 'Unique Length-3 Palindromic Subsequences',
    description: 'Return the number of unique palindromes of length 3 that are a subsequence of s.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '3 <= s.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(set(s[l+1:r]))', 'r-l-1'),
      java: rs.java.replace('Integer.bitCount(m)', '(r-l-1)'),
      cpp: rs.cpp.replace('__builtin_popcount(m)', '(int)(r-l-1)'),
      c: rs.c.replace('__builtin_popcount(m)', '(r-l-1)'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['aba, aaa, aca -> 3.', 'adc has 0.'],
  }));
}

// 17. using-a-robot-to-print-the-lexicographically-smallest-string
{
  const solve = (s) => {
    const n = s.length, suf = Array(n);
    suf[n - 1] = s[n - 1];
    for (let i = n - 2; i >= 0; i--) suf[i] = s[i] < suf[i + 1] ? s[i] : suf[i + 1];
    const st = [], out = [];
    for (let i = 0; i < n; i++) {
      st.push(s[i]);
      const nxt = i + 1 < n ? suf[i + 1] : '{';
      while (st.length && st[st.length - 1] <= nxt) out.push(st.pop());
    }
    return out.join('');
  };
  const cases = ['zza', 'bac', 'bdda', 'vzhofnpo'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(12) }, () => 'abcde'[rnd(5)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);suf=['{']*(n+1)\nfor i in range(n-1,-1,-1):suf[i]=min(s[i],suf[i+1])\nst=[];o=[]\nfor i,c in enumerate(s):\n    st.append(c)\n    while st and st[-1]<=suf[i+1]:o.append(st.pop())\nprint(''.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length();char[]suf=new char[n+1];suf[n]='{';for(int i=n-1;i>=0;i--)suf[i]=(char)Math.min(s.charAt(i),suf[i+1]);StringBuilder st=new StringBuilder(),o=new StringBuilder();for(int i=0;i<n;i++){st.append(s.charAt(i));while(st.length()>0&&st.charAt(st.length()-1)<=suf[i+1]){o.append(st.charAt(st.length()-1));st.deleteCharAt(st.length()-1);}}System.out.println(o);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string s,st,o;if(!(cin>>s))return 0;int n=s.size();vector<char>suf(n+1,'{');for(int i=n-1;i>=0;i--)suf[i]=min(s[i],suf[i+1]);for(int i=0;i<n;i++){st.push_back(s[i]);while(!st.empty()&&st.back()<=suf[i+1]){o.push_back(st.back());st.pop_back();}}cout<<o<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005],suf[100005],st[100005],o[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int n=strlen(s);suf[n]='{';for(int i=n-1;i>=0;i--)suf[i]=s[i]<suf[i+1]?s[i]:suf[i+1];int top=0,k=0;for(int i=0;i<n;i++){st[top++]=s[i];while(top&&st[top-1]<=suf[i+1])o[k++]=st[--top];}o[k]=0;puts(o);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'using-a-robot-to-print-the-lexicographically-smallest-string', title: 'Using a Robot to Print the Lexicographically Smallest String',
    description: 'Using a stack t, move characters from s to t and pop from t to paper to form the lexicographically smallest string.',
    inputFormat: 'Single string s.', outputFormat: 'Resulting string.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=suf[i+1]', '<suf[i+1]'),
      java: rs.java.replace('<=suf[i+1]', '<suf[i+1]'),
      cpp: rs.cpp.replace('<=suf[i+1]', '<suf[i+1]'),
      c: rs.c.replace('<=suf[i+1]', '<suf[i+1]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['azz.', 'abc.'],
  }));
}

// 18. valid-palindrome-ii
{
  const isPal = (s, l, r) => { while (l < r) if (s[l++] !== s[r--]) return false; return true; };
  const solve = (s) => {
    let l = 0, r = s.length - 1;
    while (l < r) {
      if (s[l] !== s[r]) return (isPal(s, l + 1, r) || isPal(s, l, r - 1)) ? 'true' : 'false';
      l++; r--;
    }
    return 'true';
  };
  const cases = ['aba', 'abca', 'abc', 'deeee'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => 'abc'[rnd(3)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\ndef p(l,r):\n    while l<r:\n        if s[l]!=s[r]:return False\n        l+=1;r-=1\n    return True\nl,r=0,len(s)-1\nwhile l<r:\n    if s[l]!=s[r]:print('true' if p(l+1,r) or p(l,r-1) else 'false');sys.exit(0)\n    l+=1;r-=1\nprint('true')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static boolean p(String s,int l,int r){while(l<r)if(s.charAt(l++)!=s.charAt(r--))return false;return true;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int l=0,r=s.length()-1;while(l<r){if(s.charAt(l)!=s.charAt(r)){System.out.println(p(s,l+1,r)||p(s,l,r-1)?"true":"false");return;}l++;r--;}System.out.println("true");}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nbool p(const string&s,int l,int r){while(l<r)if(s[l++]!=s[r--])return 0;return 1;}\nint main(){string s;if(!(cin>>s))return 0;int l=0,r=s.size()-1;while(l<r){if(s[l]!=s[r]){cout<<(p(s,l+1,r)||p(s,l,r-1)?"true":"false")<<"\\n";return 0;}l++;r--;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint p(int l,int r){while(l<r)if(s[l++]!=s[r--])return 0;return 1;}\nint main(void){if(scanf("%100000s",s)!=1)return 0;int l=0,r=strlen(s)-1;while(l<r){if(s[l]!=s[r]){puts(p(l+1,r)||p(l,r-1)?"true":"false");return 0;}l++;r--;}puts("true");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'valid-palindrome-ii', title: 'Valid Palindrome II',
    description: 'Return true if s can be a palindrome after deleting at most one character.',
    inputFormat: 'Single string s.', outputFormat: 'true or false.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or p(l,r-1)', ''),
      java: rs.java.replace('||p(s,l,r-1)', ''),
      cpp: rs.cpp.replace('||p(s,l,r-1)', ''),
      c: rs.c.replace('||p(l,r-1)', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Already a palindrome.', 'Delete c -> aba.'],
  }));
}

// 19. valid-triangle-number
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let ans = 0;
    for (let k = s.length - 1; k >= 2; k--) {
      let l = 0, r = k - 1;
      while (l < r) {
        if (s[l] + s[r] > s[k]) { ans += r - l; r--; }
        else l++;
      }
    }
    return String(ans);
  };
  const cases = [[2, 2, 3, 4], [4, 2, 3, 4], [0, 0, 0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);ans=0\nfor k in range(len(a)-1,1,-1):\n    l,r=0,k-1\n    while l<r:\n        if a[l]+a[r]>a[k]:ans+=r-l;r-=1\n        else:l+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int ans=0;for(int k=n-1;k>=2;k--){int l=0,r=k-1;while(l<r){if(a[l]+a[r]>a[k]){ans+=r-l;r--;}else l++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int ans=0;for(int k=n-1;k>=2;k--){int l=0,r=k-1;while(l<r){if(a[l]+a[r]>a[k]){ans+=r-l;r--;}else l++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[1005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int ans=0;for(int k=n-1;k>=2;k--){int l=0,r=k-1;while(l<r){if(a[l]+a[r]>a[k]){ans+=r-l;r--;}else l++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'valid-triangle-number', title: 'Valid Triangle Number',
    description: 'Return the number of triplets in nums that can form triangles of non-zero area.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>a[k]', '>=a[k]'),
      java: rs.java.replace('>a[k]', '>=a[k]'),
      cpp: rs.cpp.replace('>a[k]', '>=a[k]'),
      c: rs.c.replace('>a[k]', '>=a[k]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 valid triangles.', '4 valid triangles.'],
  }));
}

// 20. validate-stack-sequences
{
  const solve = (pu, po) => {
    const st = [];
    let j = 0;
    for (const x of pu) {
      st.push(x);
      while (st.length && st[st.length - 1] === po[j]) { st.pop(); j++; }
    }
    return j === po.length ? 'true' : 'false';
  };
  const cases = [[[1, 2, 3, 4, 5], [4, 5, 3, 2, 1]], [[1, 2, 3, 4, 5], [4, 3, 5, 1, 2]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(8), pu = Array.from({ length: n }, (_, k) => k + 1);
    const po = [...pu].sort(() => rnd(3) - 1);
    cases.push([pu, po]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];pu=d[1:1+n];po=d[2+n:2+2*n];st=[];j=0\nfor x in pu:\n    st.append(x)\n    while st and st[-1]==po[j]:st.pop();j+=1\nprint('true' if j==n else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]pu=new int[n],po=new int[n],st=new int[n];for(int i=0;i<n;i++)pu[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)po[i]=sc.nextInt();int top=0,j=0;for(int x:pu){st[top++]=x;while(top>0&&st[top-1]==po[j]){top--;j++;}}System.out.println(j==n?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>pu(n),po(n),st;for(int i=0;i<n;i++)cin>>pu[i];cin>>m;for(int i=0;i<n;i++)cin>>po[i];int j=0;for(int x:pu){st.push_back(x);while(!st.empty()&&st.back()==po[j]){st.pop_back();j++;}}cout<<(j==n?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint pu[1005],po[1005],st[1005];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",pu+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",po+i);int top=0,j=0;for(int i=0;i<n;i++){st[top++]=pu[i];while(top&&st[top-1]==po[j]){top--;j++;}}puts(j==n?"true":"false");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'validate-stack-sequences', title: 'Validate Stack Sequences',
    description: 'Return true if popped could be the result of push and pop operations on an initially empty stack given pushed.',
    inputFormat: 'Line 1: n. Line 2: pushed. Line 3: n. Line 4: popped.', outputFormat: 'true or false.', constraints: '1 <= pushed.length <= 1000',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('while st', 'if st'),
      java: rs.java.replace('while(top>0', 'if(top>0'),
      cpp: rs.cpp.replace('while(!st.empty()', 'if(!st.empty()'),
      c: rs.c.replace('while(top&&', 'if(top&&'),
    },
    pairs: cases, makeCase: ([pu, po]) => ({ input: `${pu.length}\n${pu.join(' ')}\n${po.length}\n${po.join(' ')}\n`, output: solve(pu, po) }),
    explanations: ['Valid push/pop sequence -> true.', '1 cannot be popped before 2 -> false.'],
  }));
}

// 21. ways-to-make-a-fair-array
{
  const solve = (a) => {
    const n = a.length;
    let re = 0, ro = 0, le = 0, lo = 0, ans = 0;
    for (let i = 0; i < n; i++) if (i % 2 === 0) re += a[i]; else ro += a[i];
    for (let i = 0; i < n; i++) {
      if (i % 2 === 0) re -= a[i]; else ro -= a[i];
      if (le + ro === lo + re) ans++;
      if (i % 2 === 0) le += a[i]; else lo += a[i];
    }
    return String(ans);
  };
  const cases = [[2, 1, 6, 4], [1, 1, 1], [1, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];re=sum(a[0::2]);ro=sum(a[1::2]);le=lo=ans=0\nfor i,x in enumerate(a):\n    if i%2==0:re-=x\n    else:ro-=x\n    if le+ro==lo+re:ans+=1\n    if i%2==0:le+=x\n    else:lo+=x\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int re=0,ro=0,le=0,lo=0,ans=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();if(i%2==0)re+=a[i];else ro+=a[i];}for(int i=0;i<n;i++){if(i%2==0)re-=a[i];else ro-=a[i];if(le+ro==lo+re)ans++;if(i%2==0)le+=a[i];else lo+=a[i];}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);int re=0,ro=0,le=0,lo=0,ans=0;for(int i=0;i<n;i++){cin>>a[i];if(i%2==0)re+=a[i];else ro+=a[i];}for(int i=0;i<n;i++){if(i%2==0)re-=a[i];else ro-=a[i];if(le+ro==lo+re)ans++;if(i%2==0)le+=a[i];else lo+=a[i];}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,re=0,ro=0,le=0,lo=0,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(i%2==0)re+=a[i];else ro+=a[i];}for(int i=0;i<n;i++){if(i%2==0)re-=a[i];else ro-=a[i];if(le+ro==lo+re)ans++;if(i%2==0)le+=a[i];else lo+=a[i];}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'ways-to-make-a-fair-array', title: 'Ways to Make a Fair Array',
    description: 'Return the number of indices whose removal leaves the sum of even-indexed elements equal to the sum of odd-indexed elements.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('le+ro==lo+re', 'le+re==lo+ro'),
      java: rs.java.replace('le+ro==lo+re', 'le+re==lo+ro'),
      cpp: rs.cpp.replace('le+ro==lo+re', 'le+re==lo+ro'),
      c: rs.c.replace('le+ro==lo+re', 'le+re==lo+ro'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Remove index 1 -> [2, 6, 4] has 2+4=6.', 'Remove any index -> 3 ways.'],
  }));
}

// 22. ways-to-split-array-into-three-subarrays
{
  const MOD = 1000000007;
  const solve = (a) => {
    const n = a.length, p = Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) p[i + 1] = p[i] + a[i];
    let ans = 0, j = 2, k = 2;
    for (let i = 1; i <= n - 2; i++) {
      if (j <= i) j = i + 1;
      while (j <= n - 1 && p[j] - p[i] < p[i]) j++;
      if (k < j) k = j;
      while (k <= n - 1 && p[k] - p[i] <= p[n] - p[k]) k++;
      ans = (ans + Math.max(0, k - j)) % MOD;
    }
    return String(ans);
  };
  const cases = [[1, 1, 1], [1, 2, 2, 2, 5, 0], [3, 2, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];p=[0]*(n+1)\nfor i in range(n):p[i+1]=p[i]+a[i]\nj=k=2;ans=0;M=10**9+7\nfor i in range(1,n-1):\n    j=max(j,i+1)\n    while j<n and p[j]-p[i]<p[i]:j+=1\n    k=max(k,j)\n    while k<n and p[k]-p[i]<=p[n]-p[k]:k+=1\n    ans=(ans+max(0,k-j))%M\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]p=new long[n+1];for(int i=0;i<n;i++)p[i+1]=p[i]+sc.nextLong();int j=2,k=2;long ans=0,M=1000000007L;for(int i=1;i<=n-2;i++){j=Math.max(j,i+1);while(j<n&&p[j]-p[i]<p[i])j++;k=Math.max(k,j);while(k<n&&p[k]-p[i]<=p[n]-p[k])k++;ans=(ans+Math.max(0,k-j))%M;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>p(n+1,0);for(int i=0;i<n;i++){long long x;cin>>x;p[i+1]=p[i]+x;}int j=2,k=2;long long ans=0,M=1000000007;for(int i=1;i<=n-2;i++){j=max(j,i+1);while(j<n&&p[j]-p[i]<p[i])j++;k=max(k,j);while(k<n&&p[k]-p[i]<=p[n]-p[k])k++;ans=(ans+max(0,k-j))%M;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long p[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);p[i+1]=p[i]+x;}int j=2,k=2;long long ans=0,M=1000000007;for(int i=1;i<=n-2;i++){if(j<i+1)j=i+1;while(j<n&&p[j]-p[i]<p[i])j++;if(k<j)k=j;while(k<n&&p[k]-p[i]<=p[n]-p[k])k++;if(k>j)ans=(ans+k-j)%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'ways-to-split-array-into-three-subarrays', title: 'Ways to Split Array Into Three Subarrays',
    description: 'Return ways to split nums into 3 non-empty contiguous subarrays with sum(left) <= sum(mid) <= sum(right) mod 10^9+7.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '3 <= nums.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=p[n]-p[k]', '<p[n]-p[k]'),
      java: rs.java.replace('<=p[n]-p[k]', '<p[n]-p[k]'),
      cpp: rs.cpp.replace('<=p[n]-p[k]', '<p[n]-p[k]'),
      c: rs.c.replace('<=p[n]-p[k]', '<p[n]-p[k]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1], [1], [1] -> 1 way.', '3 ways.'],
  }));
}

// 23. widest-pair-of-indices-with-equal-range-sum
{
  const solve = (a, b) => {
    const mp = new Map([[0, -1]]);
    let d = 0, ans = 0;
    for (let i = 0; i < a.length; i++) {
      d += a[i] - b[i];
      if (mp.has(d)) ans = Math.max(ans, i - mp.get(d));
      else mp.set(d, i);
    }
    return String(ans);
  };
  const cases = [[[1, 1, 0, 1], [0, 1, 1, 0]], [[0, 1], [1, 0]], [[0], [1]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => rnd(2)), Array.from({ length: n }, () => rnd(2))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];mp={0:-1};s=ans=0\nfor i in range(n):\n    s+=a[i]-b[i]\n    if s in mp:ans=max(ans,i-mp[s])\n    else:mp[s]=i\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();mp.put(0,-1);int s=0,ans=0;for(int i=0;i<n;i++){s+=a[i]-b[i];if(mp.containsKey(s))ans=Math.max(ans,i-mp.get(s));else mp.put(s,i);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n),b(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;for(int i=0;i<n;i++)cin>>b[i];unordered_map<int,int>mp;mp[0]=-1;int s=0,ans=0;for(int i=0;i<n;i++){s+=a[i]-b[i];if(mp.count(s))ans=max(ans,i-mp[s]);else mp[s]=i;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],b[100005],fst[200005];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",b+i);for(int i=0;i<200005;i++)fst[i]=-2;fst[100000]=-1;int s=100000,ans=0;for(int i=0;i<n;i++){s+=a[i]-b[i];if(fst[s]!=-2){if(i-fst[s]>ans)ans=i-fst[s];}else fst[s]=i;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'widest-pair-of-indices-with-equal-range-sum', title: 'Widest Pair of Indices With Equal Range Sum',
    description: 'Return the maximum length j - i + 1 of a range [i..j] where sum(nums1[i..j]) == sum(nums2[i..j]).',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mp={0:-1}', 'mp={}'),
      java: rs.java.replace('mp.put(0,-1);', ''),
      cpp: rs.cpp.replace('mp[0]=-1;', ''),
      c: rs.c.replace('fst[100000]=-1;', ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Range [1..2] has equal sum -> width 2.', 'Range [0..1] has equal sum -> width 2.'],
  }));
}

// 24. wiggle-sort
{
  const solve = (a) => {
    const b = [...a];
    for (let i = 0; i + 1 < b.length; i++) {
      if ((i % 2 === 0 && b[i] > b[i + 1]) || (i % 2 === 1 && b[i] < b[i + 1])) [b[i], b[i + 1]] = [b[i + 1], b[i]];
    }
    return b.join(' ');
  };
  const cases = [[3, 5, 2, 1, 6, 4], [6, 6, 5, 6, 3, 8], [1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nfor i in range(len(a)-1):\n    if (i%2==0 and a[i]>a[i+1]) or (i%2==1 and a[i]<a[i+1]):a[i],a[i+1]=a[i+1],a[i]\nprint(' '.join(map(str,a)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();for(int i=0;i+1<n;i++)if((i%2==0&&a[i]>a[i+1])||(i%2==1&&a[i]<a[i+1])){int t=a[i];a[i]=a[i+1];a[i+1]=t;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(a[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i+1<n;i++)if((i%2==0&&a[i]>a[i+1])||(i%2==1&&a[i]<a[i+1]))swap(a[i],a[i+1]);for(int i=0;i<n;i++){if(i)cout<<' ';cout<<a[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[50005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i+1<n;i++)if((i%2==0&&a[i]>a[i+1])||(i%2==1&&a[i]<a[i+1])){int t=a[i];a[i]=a[i+1];a[i+1]=t;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",a[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'wiggle-sort', title: 'Wiggle Sort',
    description: 'Reorder nums in-place via greedy adjacent swaps so nums[0] <= nums[1] >= nums[2] <= nums[3]....',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 5 * 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]<a[i+1]', 'False'),
      java: rs.java.replace('a[i]<a[i+1]', 'false'),
      cpp: rs.cpp.replace('a[i]<a[i+1]', 'false'),
      c: rs.c.replace('a[i]<a[i+1]', '0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Greedy adjacent swaps produce 3 <= 5 >= 1 <= 6 >= 2 <= 4.', '6 <= 6 >= 5 <= 6 >= 3 <= 8.'],
  }));
}

// 25. wiggle-sort-ii
{
  const solve = (a) => {
    const n = a.length, s = [...a].sort((x, y) => x - y), out = Array(n);
    let l = Math.floor((n - 1) / 2), r = n - 1;
    for (let i = 0; i < n; i++) out[i] = i % 2 === 0 ? s[l--] : s[r--];
    return out.join(' ');
  };
  const cases = [[1, 5, 1, 1, 6, 4], [1, 3, 2, 2, 3, 1], [1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(8) }, () => rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];s=sorted(d[1:1+n]);l=(n-1)//2;r=n-1;o=[0]*n\nfor i in range(n):\n    if i%2==0:o[i]=s[l];l-=1\n    else:o[i]=s[r];r-=1\nprint(' '.join(map(str,o)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]s=new int[n],o=new int[n];for(int i=0;i<n;i++)s[i]=sc.nextInt();Arrays.sort(s);int l=(n-1)/2,r=n-1;for(int i=0;i<n;i++)o[i]=(i%2==0)?s[l--]:s[r--];StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(o[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>s(n),o(n);for(int i=0;i<n;i++)cin>>s[i];sort(s.begin(),s.end());int l=(n-1)/2,r=n-1;for(int i=0;i<n;i++)o[i]=(i%2==0)?s[l--]:s[r--];for(int i=0;i<n;i++){if(i)cout<<' ';cout<<o[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint s[50005],o[50005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",s+i);qsort(s,n,sizeof(int),cmp);int l=(n-1)/2,r=n-1;for(int i=0;i<n;i++)o[i]=(i%2==0)?s[l--]:s[r--];for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",o[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16G.push(buildIntSpec({
    slug: 'wiggle-sort-ii', title: 'Wiggle Sort II',
    description: 'Reorder nums via reverse-halves interleaving so nums[0] < nums[1] > nums[2] < nums[3]....',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 5 * 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('l-=1', 'l+=1').replace('l=(n-1)//2', 'l=0'),
      java: rs.java.replace('l=(n-1)/2', 'l=0').replace('s[l--]', 's[l++]'),
      cpp: rs.cpp.replace('l=(n-1)/2', 'l=0').replace('s[l--]', 's[l++]'),
      c: rs.c.replace('l=(n-1)/2', 'l=0').replace('s[l--]', 's[l++]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1, 6, 1, 5, 1, 4].', '[2, 3, 1, 3, 1, 2].'],
  }));
}

module.exports = { intermediateLegacyRepairBatch16G };
