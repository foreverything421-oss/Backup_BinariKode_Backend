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
    originReference: `batches/beginnerLegacyRepairBatch13J.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13J.v1.js#${slug}`,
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

let seed = 13102026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13J = [];

// 1. find-the-k-th-lucky-number
{
  const solve = (k) => {
    const b = (k + 1).toString(2).slice(1);
    return b.replace(/0/g, '4').replace(/1/g, '7');
  };
  const cases = [4, 10, 1000, 1, 2, 3, 7, 15];
  for (let i = 0; i < 12; i++) cases.push(1 + rnd(100000));
  const rs = {
    python: `import sys\nk=int(sys.stdin.read().strip())\nprint(bin(k+1)[3:].replace('0','4').replace('1','7'))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();String b=Integer.toBinaryString(k+1).substring(1);System.out.println(b.replace('0','4').replace('1','7'));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int k;if(!(cin>>k))return 0;k++;string s;while(k>1){s.push_back((k&1)?'7':'4');k>>=1;}reverse(s.begin(),s.end());cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int k;if(scanf("%d",&k)!=1)return 0;k++;char b[40];int n=0;while(k>1){b[n++]=(k&1)?'7':'4';k>>=1;}for(int i=n-1;i>=0;i--)putchar(b[i]);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-the-k-th-lucky-number', title: 'Find The K-th Lucky Number',
    description: 'Return the k-th smallest positive integer consisting only of digits 4 and 7.',
    inputFormat: 'Single integer k.', outputFormat: 'Lucky number string.', constraints: '1 <= k <= 10^9',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k+1', 'k'),
      java: rs.java.replace('k+1', 'k'),
      cpp: rs.cpp.replace('k++;', ''),
      c: rs.c.replace('k++;', ''),
    },
    pairs: cases, makeCase: (k) => ({ input: `${k}\n`, output: solve(k) }),
    explanations: ['4th lucky number is 47.', '10th lucky number is 477.'],
  }));
}

// 2. find-the-longest-balanced-substring-of-a-binary-string
{
  const solve = (s) => {
    let ans = 0, z = 0, o = 0;
    for (const c of s) {
      if (c === '0') { if (o > 0) { z = 0; o = 0; } z++; }
      else { o++; ans = Math.max(ans, 2 * Math.min(z, o)); }
    }
    return String(ans);
  };
  const cases = ['01000111', '00111', '111', '0011'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => '01'[rnd(2)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();ans=z=o=0\nfor c in s:\n    if c=='0':\n        if o:z=o=0\n        z+=1\n    else:o+=1;ans=max(ans,2*min(z,o))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int ans=0,zr=0,on=0;for(char c:s.toCharArray()){if(c=='0'){if(on>0){zr=0;on=0;}zr++;}else{on++;ans=Math.max(ans,2*Math.min(zr,on));}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int ans=0,zr=0,on=0;for(char c:s){if(c=='0'){if(on>0)zr=on=0;zr++;}else{on++;ans=max(ans,2*min(zr,on));}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[55];if(scanf("%54s",s)!=1)return 0;int ans=0,zr=0,on=0;for(int i=0;s[i];i++){if(s[i]=='0'){if(on>0)zr=on=0;zr++;}else{on++;int m=2*(zr<on?zr:on);if(m>ans)ans=m;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-the-longest-balanced-substring-of-a-binary-string', title: 'Find the Longest Balanced Substring of a Binary String',
    description: 'Return the length of the longest substring of s with all 0s before all 1s and equal counts of 0s and 1s.',
    inputFormat: 'Binary string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 50',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2*min(z,o)', 'min(z,o)'),
      java: rs.java.replace('2*Math.min(zr,on)', 'Math.min(zr,on)'),
      cpp: rs.cpp.replace('2*min(zr,on)', 'min(zr,on)'),
      c: rs.c.replace('2*(zr<on?zr:on)', '(zr<on?zr:on)'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['000111 has length 6.', '0011 has length 4.'],
  }));
}

// 3. find-the-losers-of-the-circular-game
{
  const solve = (n, k) => {
    const vis = Array(n).fill(false);
    let cur = 0, step = 1;
    while (!vis[cur]) { vis[cur] = true; cur = (cur + step * k) % n; step++; }
    const out = [];
    for (let i = 0; i < n; i++) if (!vis[i]) out.push(i + 1);
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[5, 2], [4, 4], [2, 1], [6, 3]];
  for (let i = 0; i < 16; i++) cases.push([2 + rnd(15), 1 + rnd(10)]);
  const rs = {
    python: `import sys\nn,k=map(int,sys.stdin.read().split());vis=[0]*n;c=0;st=1\nwhile not vis[c]:vis[c]=1;c=(c+st*k)%n;st+=1\no=[str(i+1) for i in range(n) if not vis[i]]\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();boolean[]v=new boolean[n];int c=0,st=1;while(!v[c]){v[c]=true;c=(c+st*k)%n;st++;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++)if(!v[i]){if(sb.length()>0)sb.append(' ');sb.append(i+1);}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;vector<int>v(n,0);int c=0,st=1;while(!v[c]){v[c]=1;c=(c+st*k)%n;st++;}int f=0;for(int i=0;i<n;i++)if(!v[i]){if(f)cout<<' ';cout<<i+1;f=1;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,k,v[55]={};if(scanf("%d%d",&n,&k)!=2)return 0;int c=0,st=1;while(!v[c]){v[c]=1;c=(c+st*k)%n;st++;}int f=0;for(int i=0;i<n;i++)if(!v[i]){if(f)putchar(32);printf("%d",i+1);f=1;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-the-losers-of-the-circular-game', title: 'Find the Losers of the Circular Game',
    description: 'Return 1-indexed friends who never received the ball in the circular game, or NONE.',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: 'Space-separated integers or NONE.', constraints: '1 <= k <= n <= 50',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('st*k', 'k'),
      java: rs.java.replace('st*k', 'k'),
      cpp: rs.cpp.replace('st*k', 'k'),
      c: rs.c.replace('st*k', 'k'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['Friends 4 and 5 never receive the ball.', 'Friends 2, 3, 4 never receive the ball.'],
  }));
}

// 4. find-the-peaks
{
  const solve = (a) => {
    const out = [];
    for (let i = 1; i + 1 < a.length; i++) if (a[i] > a[i - 1] && a[i] > a[i + 1]) out.push(i);
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[2, 4, 4], [1, 4, 3, 8, 5], [1, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\no=[str(i) for i in range(1,len(a)-1) if a[i]>a[i-1] and a[i]>a[i+1]]\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=1;i+1<n;i++)if(a[i]>a[i-1]&&a[i]>a[i+1]){if(sb.length()>0)sb.append(' ');sb.append(i);}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int f=0;for(int i=1;i+1<n;i++)if(a[i]>a[i-1]&&a[i]>a[i+1]){if(f)cout<<' ';cout<<i;f=1;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int f=0;for(int i=1;i+1<n;i++)if(a[i]>a[i-1]&&a[i]>a[i+1]){if(f)putchar(32);printf("%d",i);f=1;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-the-peaks', title: 'Find the Peaks',
    description: 'Return all indices 0 < i < n-1 strictly greater than both neighbors, or NONE.',
    inputFormat: 'Line 1: n. Line 2: mountain.', outputFormat: 'Space-separated indices or NONE.', constraints: '3 <= mountain.length <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
      java: rs.java.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
      cpp: rs.cpp.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
      c: rs.c.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['No strict peaks -> NONE.', 'Peaks at indices 1 and 3.'],
  }));
}

// 5. find-the-punishment-number-of-an-integer
{
  const ok = (s, idx, tgt) => {
    if (idx === s.length) return tgt === 0;
    let cur = 0;
    for (let j = idx; j < s.length; j++) {
      cur = cur * 10 + (s.charCodeAt(j) - 48);
      if (cur > tgt) break;
      if (ok(s, j + 1, tgt - cur)) return true;
    }
    return false;
  };
  const solve = (n) => {
    let ans = 0;
    for (let i = 1; i <= n; i++) if (ok(String(i * i), 0, i)) ans += i * i;
    return String(ans);
  };
  const cases = [10, 37, 1, 9, 45, 100];
  for (let i = 0; i < 14; i++) cases.push(1 + rnd(1000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\ndef ok(s,i,t):\n    if i==len(s):return t==0\n    c=0\n    for j in range(i,len(s)):\n        c=c*10+int(s[j])\n        if c>t:break\n        if ok(s,j+1,t-c):return True\n    return False\nprint(sum(i*i for i in range(1,n+1) if ok(str(i*i),0,i)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static boolean ok(String s,int i,int t){if(i==s.length())return t==0;int c=0;for(int j=i;j<s.length();j++){c=c*10+(s.charAt(j)-'0');if(c>t)break;if(ok(s,j+1,t-c))return true;}return false;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),ans=0;for(int i=1;i<=n;i++)if(ok(String.valueOf(i*i),0,i))ans+=i*i;System.out.println(ans);}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nbool ok(const string&s,int i,int t){if(i==(int)s.size())return t==0;int c=0;for(int j=i;j<(int)s.size();j++){c=c*10+(s[j]-'0');if(c>t)break;if(ok(s,j+1,t-c))return true;}return false;}\nint main(){int n,ans=0;if(!(cin>>n))return 0;for(int i=1;i<=n;i++)if(ok(to_string(i*i),0,i))ans+=i*i;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint ok(const char*s,int i,int t){if(!s[i])return t==0;int c=0;for(int j=i;s[j];j++){c=c*10+(s[j]-'0');if(c>t)break;if(ok(s,j+1,t-c))return 1;}return 0;}\nint main(void){int n,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=1;i<=n;i++){char b[16];sprintf(b,"%d",i*i);if(ok(b,0,i))ans+=i*i;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-the-punishment-number-of-an-integer', title: 'Find the Punishment Number of an Integer',
    description: 'Return the sum of i*i for all 1 <= i <= n such that the decimal string of i*i can be partitioned into substrings summing to i.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sum(i*i', 'sum(i'),
      java: rs.java.replace('ans+=i*i', 'ans+=i'),
      cpp: rs.cpp.replace('ans+=i*i', 'ans+=i'),
      c: rs.c.replace('ans+=i*i', 'ans+=i'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['1 + 81 + 100 = 182.', 'Sum up to 37 is 1478.'],
  }));
}

// 6. find-the-town-judge
{
  const solve = (n, ts) => {
    const deg = Array(n + 1).fill(0);
    for (const [a, b] of ts) { deg[a]--; deg[b]++; }
    for (let i = 1; i <= n; i++) if (deg[i] === n - 1) return String(i);
    return '-1';
  };
  const cases = [[2, [[1, 2]]], [3, [[1, 3], [2, 3]]], [3, [[1, 3], [2, 3], [3, 1]]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(6), j = 1 + rnd(n), ts = [];
    for (let u = 1; u <= n; u++) if (u !== j && rnd(4) > 0) ts.push([u, j]);
    if (rnd(3) === 0) ts.push([j, (j % n) + 1]);
    cases.push([n, ts]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];deg=[0]*(n+1)\nfor i in range(m):deg[d[3+2*i]]-=1;deg[d[4+2*i]]+=1\nprint(next((i for i in range(1,n+1) if deg[i]==n-1),-1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[]deg=new int[n+1];for(int i=0;i<m;i++){deg[sc.nextInt()]--;deg[sc.nextInt()]++;}for(int i=1;i<=n;i++)if(deg[i]==n-1){System.out.println(i);return;}System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<int>deg(n+1,0);for(int i=0;i<m;i++){int a,b;cin>>a>>b;deg[a]--;deg[b]++;}for(int i=1;i<=n;i++)if(deg[i]==n-1){cout<<i<<"\\n";return 0;}cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint deg[1005];\nint main(void){int n,m,c;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<m;i++){int a,b;scanf("%d%d",&a,&b);deg[a]--;deg[b]++;}for(int i=1;i<=n;i++)if(deg[i]==n-1){printf("%d\\n",i);return 0;}puts("-1");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-the-town-judge', title: 'Find the Town Judge',
    description: 'Return the label of the town judge (trusted by everyone else, trusts nobody), or -1.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: a b.', outputFormat: 'Single integer.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('deg[d[3+2*i]]-=1;', ''),
      java: rs.java.replace('deg[sc.nextInt()]--;', 'sc.nextInt();'),
      cpp: rs.cpp.replace('deg[a]--;', ''),
      c: rs.c.replace('deg[a]--;', ''),
    },
    pairs: cases, makeCase: ([n, ts]) => ({ input: `${n}\n${ts.length} 2\n${ts.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, ts) }),
    explanations: ['Person 2 is trusted by 1 and trusts nobody.', 'Person 3 is trusted by 1 and 2.'],
  }));
}

// 7. find-the-value-of-the-partition
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let ans = Infinity;
    for (let i = 1; i < s.length; i++) ans = Math.min(ans, s[i] - s[i - 1]);
    return String(ans);
  };
  const cases = [[1, 3, 2, 4], [100, 1, 10]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nprint(min(a[i]-a[i-1] for i in range(1,len(a))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int ans=Integer.MAX_VALUE;for(int i=1;i<n;i++)ans=Math.min(ans,a[i]-a[i-1]);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int ans=2e9;for(int i=1;i<n;i++)ans=min(ans,a[i]-a[i-1]);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int ans=2000000000;for(int i=1;i<n;i++)if(a[i]-a[i-1]<ans)ans=a[i]-a[i-1];printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-the-value-of-the-partition', title: 'Find the Value of the Partition',
    description: 'Partition nums into two non-empty arrays minimizing |max(nums1) - min(nums2)|.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(', 'max('),
      java: rs.java.replace('Math.min(', 'Math.max(').replace('Integer.MAX_VALUE', '0'),
      cpp: rs.cpp.replace('min(', 'max(').replace('2e9', '0'),
      c: rs.c.replace('<ans', '>ans').replace('2000000000', '0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,2] and [3,4] -> |2-3|=1.', '[1,10] and [100] -> |10-100|=90, or [1] and [10,100] -> 9.'],
  }));
}

// 8. find-the-width-of-columns-of-a-grid
{
  const solve = (g) => {
    const m = g.length, n = g[0].length, out = [];
    for (let j = 0; j < n; j++) {
      let mx = 0;
      for (let i = 0; i < m; i++) mx = Math.max(mx, String(g[i][j]).length);
      out.push(mx);
    }
    return out.join(' ');
  };
  const cases = [[[1], [22], [333]], [[-15, 1, 3], [15, 7, 12], [5, 6, -2]]];
  for (let i = 0; i < 18; i++) {
    const m = 1 + rnd(5), n = 1 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(200) - 100)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nprint(' '.join(str(max(len(str(g[i][j])) for i in range(m))) for j in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[]mx=new int[n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)mx[j]=Math.max(mx[j],sc.next().length());StringBuilder sb=new StringBuilder();for(int j=0;j<n;j++){if(j>0)sb.append(' ');sb.append(mx[j]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<int>mx(n,0);for(int i=0;i<m;i++)for(int j=0;j<n;j++){string s;cin>>s;mx[j]=max(mx[j],(int)s.size());}for(int j=0;j<n;j++){if(j)cout<<' ';cout<<mx[j];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){int m,n,mx[105]={};if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){char s[32];scanf("%31s",s);int l=strlen(s);if(l>mx[j])mx[j]=l;}for(int j=0;j<n;j++){if(j)putchar(32);printf("%d",mx[j]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-the-width-of-columns-of-a-grid', title: 'Find the Width of Columns of a Grid',
    description: 'Return the maximum string length (including minus sign) of integers in each column of grid.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'n space-separated integers.', constraints: '1 <= m, n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(', 'min('),
      java: rs.java.replace('Math.max(mx[j],', 'Math.min(mx[j]==0?99:mx[j],'),
      cpp: rs.cpp.replace('max(mx[j],', 'min(mx[j]==0?99:mx[j],'),
      c: rs.c.replace('l>mx[j]', 'mx[j]==0||l<mx[j]'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['333 has width 3.', '-15 has width 3.'],
  }));
}

// 9. find-the-winner-of-the-circular-game
{
  const solve = (n, k) => {
    let w = 0;
    for (let i = 2; i <= n; i++) w = (w + k) % i;
    return String(w + 1);
  };
  const cases = [[5, 2], [6, 5], [1, 1], [10, 3]];
  for (let i = 0; i < 16; i++) cases.push([1 + rnd(100), 1 + rnd(50)]);
  const rs = {
    python: `import sys\nn,k=map(int,sys.stdin.read().split());w=0\nfor i in range(2,n+1):w=(w+k)%i\nprint(w+1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt(),w=0;for(int i=2;i<=n;i++)w=(w+k)%i;System.out.println(w+1);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,k,w=0;if(!(cin>>n>>k))return 0;for(int i=2;i<=n;i++)w=(w+k)%i;cout<<w+1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,k,w=0;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=2;i<=n;i++)w=(w+k)%i;printf("%d\\n",w+1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-the-winner-of-the-circular-game', title: 'Find the Winner of the Circular Game',
    description: 'Josephus problem: n friends in a circle, every k-th is eliminated. Return the 1-indexed winner.',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: 'Single integer.', constraints: '1 <= k <= n <= 500',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('w+1', 'w'),
      java: rs.java.replace('w+1', 'w'),
      cpp: rs.cpp.replace('w+1', 'w'),
      c: rs.c.replace('w+1', 'w'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['Winner is friend 3.', 'Winner is friend 1.'],
  }));
}

// 10. find-three-consecutive-integers-that-sum-to-a-given-number
{
  const solve = (n) => {
    const nb = BigInt(n);
    if (nb % 3n !== 0n) return 'NONE';
    const x = nb / 3n;
    return `${x - 1n} ${x} ${x + 1n}`;
  };
  const cases = [33, 4, 0, 3, -3, 100000000000000];
  for (let i = 0; i < 14; i++) cases.push(rnd(1000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nif n%3:print('NONE')\nelse:x=n//3;print(x-1,x,x+1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();if(n%3!=0)System.out.println("NONE");else{long x=n/3;System.out.println((x-1)+" "+x+" "+(x+1));}}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){long long n;if(!(cin>>n))return 0;if(n%3)cout<<"NONE\\n";else{long long x=n/3;cout<<x-1<<' '<<x<<' '<<x+1<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;if(n%3)puts("NONE");else{long long x=n/3;printf("%lld %lld %lld\\n",x-1,x,x+1);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-three-consecutive-integers-that-sum-to-a-given-number', title: 'Find Three Consecutive Integers That Sum to a Given Number',
    description: 'Return three consecutive integers summing to num, or NONE if impossible.',
    inputFormat: 'Single integer num.', outputFormat: 'Three space-separated integers or NONE.', constraints: '0 <= num <= 10^15',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x-1,x,x+1', 'x,x+1,x+2'),
      java: rs.java.replace('(x-1)+" "+x+" "+(x+1)', 'x+" "+(x+1)+" "+(x+2)'),
      cpp: rs.cpp.replace('x-1<<\' \'<<x<<\' \'<<x+1', 'x<<\' \'<<x+1<<\' \'<<x+2'),
      c: rs.c.replace('x-1,x,x+1', 'x,x+1,x+2'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['10 + 11 + 12 = 33.', '4 is not divisible by 3 -> NONE.'],
  }));
}

// 11. find-triangular-sum-of-an-array
{
  const solve = (a) => {
    let cur = [...a];
    while (cur.length > 1) {
      const nxt = [];
      for (let i = 0; i + 1 < cur.length; i++) nxt.push((cur[i] + cur[i + 1]) % 10);
      cur = nxt;
    }
    return String(cur[0]);
  };
  const cases = [[1, 2, 3, 4, 5], [5]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nwhile len(a)>1:a=[(a[i]+a[i+1])%10 for i in range(len(a)-1)]\nprint(a[0])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();for(int len=n;len>1;len--)for(int i=0;i+1<len;i++)a[i]=(a[i]+a[i+1])%10;System.out.println(a[0]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];for(int len=n;len>1;len--)for(int i=0;i+1<len;i++)a[i]=(a[i]+a[i+1])%10;cout<<a[0]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int len=n;len>1;len--)for(int i=0;i+1<len;i++)a[i]=(a[i]+a[i+1])%10;printf("%d\\n",a[0]);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-triangular-sum-of-an-array', title: 'Find Triangular Sum of an Array',
    description: 'Repeatedly replace nums with adjacent pairwise sums mod 10 until one element remains.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single digit.', constraints: '1 <= nums.length <= 1000\n0 <= nums[i] <= 9',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('%10', ''),
      java: rs.java.replace('%10', ''),
      cpp: rs.cpp.replace('%10', ''),
      c: rs.c.replace('%10', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Triangular sum is 8.', 'Single element 5 -> 5.'],
  }));
}

// 12. find-winner-on-a-tic-tac-toe-game
{
  const solve = (ms) => {
    const r = [0, 0, 0], c = [0, 0, 0];
    let d1 = 0, d2 = 0;
    for (let i = 0; i < ms.length; i++) {
      const p = i % 2 === 0 ? 1 : -1;
      const [x, y] = ms[i];
      r[x] += p; c[y] += p;
      if (x === y) d1 += p;
      if (x + y === 2) d2 += p;
      if (Math.abs(r[x]) === 3 || Math.abs(c[y]) === 3 || Math.abs(d1) === 3 || Math.abs(d2) === 3) return p === 1 ? 'A' : 'B';
    }
    return ms.length === 9 ? 'Draw' : 'Pending';
  };
  const cases = [
    [[0, 0], [2, 0], [1, 1], [2, 1], [2, 2]],
    [[0, 0], [1, 1], [0, 1], [0, 2], [1, 0], [2, 0]],
    [[0, 0], [1, 1], [2, 0], [1, 0], [1, 2], [2, 1], [0, 1], [0, 2], [2, 2]],
    [[0, 0], [1, 1]],
  ];
  for (let i = 0; i < 16; i++) {
    const cells = [];
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) cells.push([x, y]);
    cells.sort(() => rnd(3) - 1);
    const len = 3 + rnd(7);
    cases.push(cells.slice(0, len));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];r=[0]*3;c=[0]*3;d1=d2=0\nfor i in range(m):\n    p=1 if i%2==0 else -1;x,y=d[2+2*i],d[3+2*i]\n    r[x]+=p;c[y]+=p\n    if x==y:d1+=p\n    if x+y==2:d2+=p\n    if 3 in (abs(r[x]),abs(c[y]),abs(d1),abs(d2)):print('A' if p==1 else 'B');sys.exit(0)\nprint('Draw' if m==9 else 'Pending')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();sc.nextInt();int[]r=new int[3],c=new int[3];int d1=0,d2=0;for(int i=0;i<m;i++){int p=i%2==0?1:-1,x=sc.nextInt(),y=sc.nextInt();r[x]+=p;c[y]+=p;if(x==y)d1+=p;if(x+y==2)d2+=p;if(Math.abs(r[x])==3||Math.abs(c[y])==3||Math.abs(d1)==3||Math.abs(d2)==3){System.out.println(p==1?"A":"B");return;}}System.out.println(m==9?"Draw":"Pending");}}\n`,
    cpp: `#include <iostream>\n#include <cstdlib>\nusing namespace std;\nint main(){int m,col;if(!(cin>>m>>col))return 0;int r[3]={},c[3]={},d1=0,d2=0;for(int i=0;i<m;i++){int p=i%2==0?1:-1,x,y;cin>>x>>y;r[x]+=p;c[y]+=p;if(x==y)d1+=p;if(x+y==2)d2+=p;if(abs(r[x])==3||abs(c[y])==3||abs(d1)==3||abs(d2)==3){cout<<(p==1?"A":"B")<<"\\n";return 0;}}cout<<(m==9?"Draw":"Pending")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int m,col;if(scanf("%d%d",&m,&col)!=2)return 0;int r[3]={},c[3]={},d1=0,d2=0;for(int i=0;i<m;i++){int p=i%2==0?1:-1,x,y;scanf("%d%d",&x,&y);r[x]+=p;c[y]+=p;if(x==y)d1+=p;if(x+y==2)d2+=p;if(abs(r[x])==3||abs(c[y])==3||abs(d1)==3||abs(d2)==3){puts(p==1?"A":"B");return 0;}}puts(m==9?"Draw":"Pending");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'find-winner-on-a-tic-tac-toe-game', title: 'Find Winner on a Tic Tac Toe Game',
    description: 'Given Tic-Tac-Toe moves [row, col], return A, B, Draw, or Pending.',
    inputFormat: 'Line 1: m 2. Next m lines: row col.', outputFormat: 'A, B, Draw, or Pending.', constraints: '1 <= moves.length <= 9',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('m==9', 'False'),
      java: rs.java.replace('m==9', 'false'),
      cpp: rs.cpp.replace('m==9', 'false'),
      c: rs.c.replace('m==9', '0'),
    },
    pairs: cases, makeCase: (ms) => ({ input: `${ms.length} 2\n${ms.map(x => x.join(' ')).join('\n')}\n`, output: solve(ms) }),
    explanations: ['A completes main diagonal.', 'B completes anti-diagonal.'],
  }));
}

// 13. finding-3-digit-even-numbers
{
  const solve = (ds) => {
    const cnt = Array(10).fill(0);
    for (const d of ds) cnt[d]++;
    const out = [];
    for (let x = 100; x <= 998; x += 2) {
      const a = Math.floor(x / 100), b = Math.floor((x / 10) % 10), c = x % 10;
      cnt[a]--; cnt[b]--; cnt[c]--;
      if (cnt[a] >= 0 && cnt[b] >= 0 && cnt[c] >= 0) out.push(x);
      cnt[a]++; cnt[b]++; cnt[c]++;
    }
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[2, 1, 3, 0], [2, 2, 8, 8, 2], [3, 7, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(6) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nc=[0]*10\nfor x in d[1:1+d[0]]:c[x]+=1\no=[]\nfor x in range(100,1000,2):\n    a,b,e=x//100,(x//10)%10,x%10;c[a]-=1;c[b]-=1;c[e]-=1\n    if c[a]>=0 and c[b]>=0 and c[e]>=0:o.append(str(x))\n    c[a]+=1;c[b]+=1;c[e]+=1\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[10];for(int i=0;i<n;i++)c[sc.nextInt()]++;StringBuilder sb=new StringBuilder();for(int x=100;x<1000;x+=2){int a=x/100,b=(x/10)%10,e=x%10;c[a]--;c[b]--;c[e]--;if(c[a]>=0&&c[b]>=0&&c[e]>=0){if(sb.length()>0)sb.append(' ');sb.append(x);}c[a]++;c[b]++;c[e]++;}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c[10]={};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c[x]++;}int f=0;for(int x=100;x<1000;x+=2){int a=x/100,b=(x/10)%10,e=x%10;c[a]--;c[b]--;c[e]--;if(c[a]>=0&&c[b]>=0&&c[e]>=0){if(f)cout<<' ';cout<<x;f=1;}c[a]++;c[b]++;c[e]++;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c[10]={};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c[x]++;}int f=0;for(int x=100;x<1000;x+=2){int a=x/100,b=(x/10)%10,e=x%10;c[a]--;c[b]--;c[e]--;if(c[a]>=0&&c[b]>=0&&c[e]>=0){if(f)putchar(32);printf("%d",x);f=1;}c[a]++;c[b]++;c[e]++;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'finding-3-digit-even-numbers', title: 'Finding 3-Digit Even Numbers',
    description: 'Return all sorted unique 3-digit even integers without leading zeroes formed from digits, or NONE.',
    inputFormat: 'Line 1: n. Line 2: digits.', outputFormat: 'Space-separated integers or NONE.', constraints: '3 <= digits.length <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(100,1000,2)', 'range(100,1000)'),
      java: rs.java.replace('x+=2', 'x++'),
      cpp: rs.cpp.replace('x+=2', 'x++'),
      c: rs.c.replace('x+=2', 'x++'),
    },
    pairs: cases, makeCase: (ds) => ({ input: `${ds.length}\n${ds.join(' ')}\n`, output: solve(ds) }),
    explanations: ['All valid 3-digit even numbers in sorted order.', 'No even digits -> NONE.'],
  }));
}

// 14. finding-the-users-active-minutes
{
  const solve = (logs, k) => {
    const mp = new Map();
    for (const [id, t] of logs) {
      if (!mp.has(id)) mp.set(id, new Set());
      mp.get(id).add(t);
    }
    const ans = Array(k).fill(0);
    for (const s of mp.values()) if (s.size <= k) ans[s.size - 1]++;
    return ans.join(' ');
  };
  const cases = [[[[0, 5], [1, 2], [0, 2], [0, 5], [1, 3]], 5], [[[1, 1], [2, 2], [2, 3]], 4]];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(10), k = 2 + rnd(6);
    cases.push([Array.from({ length: m }, () => [rnd(4), 1 + rnd(5)]), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];mp={}\nfor i in range(m):mp.setdefault(d[2+2*i],set()).add(d[3+2*i])\nk=d[2+2*m];ans=[0]*k\nfor s in mp.values():\n    if len(s)<=k:ans[len(s)-1]+=1\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();sc.nextInt();Map<Integer,Set<Integer>>mp=new HashMap<>();for(int i=0;i<m;i++)mp.computeIfAbsent(sc.nextInt(),x->new HashSet<>()).add(sc.nextInt());int k=sc.nextInt();int[]ans=new int[k];for(var s:mp.values())if(s.size()<=k)ans[s.size()-1]++;StringBuilder sb=new StringBuilder();for(int i=0;i<k;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <unordered_set>\nusing namespace std;\nint main(){int m,c;if(!(cin>>m>>c))return 0;unordered_map<int,unordered_set<int>>mp;for(int i=0;i<m;i++){int id,t;cin>>id>>t;mp[id].insert(t);}int k;cin>>k;vector<int>ans(k,0);for(auto&p:mp)if((int)p.second.size()<=k)ans[p.second.size()-1]++;for(int i=0;i<k;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int id,t;}L;\nint cmp(const void*a,const void*b){const L*x=a,*y=b;return x->id!=y->id?x->id-y->id:x->t-y->t;}\nL lg[10005];int ans[100005];\nint main(void){int m,c;if(scanf("%d%d",&m,&c)!=2)return 0;for(int i=0;i<m;i++)scanf("%d%d",&lg[i].id,&lg[i].t);int k;scanf("%d",&k);qsort(lg,m,sizeof(L),cmp);for(int i=0;i<m;){int j=i,u=0;while(j<m&&lg[j].id==lg[i].id){if(j==i||lg[j].t!=lg[j-1].t)u++;j++;}if(u<=k)ans[u-1]++;i=j;}for(int i=0;i<k;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'finding-the-users-active-minutes', title: 'Finding the Users Active Minutes',
    description: 'Return 1-indexed histogram answer[1..k] of unique active minutes per user.',
    inputFormat: 'Line 1: m 2. Next m lines: id time. Last line: k.', outputFormat: 'k space-separated integers.', constraints: '1 <= logs.length <= 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('set()', 'list()').replace('.add(', '.append('),
      java: rs.java.replace('HashSet', 'ArrayList').replace('Set<Integer>', 'List<Integer>'),
      cpp: rs.cpp.replace('unordered_set<int>', 'vector<int>').replace('insert(', 'push_back('),
      c: rs.c.replace('if(j==i||lg[j].t!=lg[j-1].t)', ''),
    },
    pairs: cases, makeCase: ([logs, k]) => ({ input: `${logs.length} 2\n${logs.map(x => x.join(' ')).join('\n')}\n${k}\n`, output: solve(logs, k) }),
    explanations: ['Both users have UAM 2.', 'User 1 has UAM 1, user 2 has UAM 2.'],
  }));
}

// 15. first-completely-painted-row-or-column
{
  const solve = (arr, g) => {
    const m = g.length, n = g[0].length, pos = Array(m * n + 1);
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) pos[g[i][j]] = [i, j];
    const rc = Array(m).fill(0), cc = Array(n).fill(0);
    for (let k = 0; k < arr.length; k++) {
      const [r, c] = pos[arr[k]];
      if (++rc[r] === n || ++cc[c] === m) return String(k);
    }
    return '0';
  };
  const cases = [
    [[1, 3, 4, 2], [[1, 4], [2, 3]]],
    [[2, 8, 7, 4, 1, 3, 5, 6, 9], [[3, 2, 5], [1, 4, 6], [8, 7, 9]]],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(4), n = 2 + rnd(4), N = m * n;
    const perm = Array.from({ length: N }, (_, k) => k + 1).sort(() => rnd(3) - 1);
    const arr = [...perm].sort(() => rnd(3) - 1);
    const g = [];
    for (let r = 0; r < m; r++) g.push(perm.slice(r * n, (r + 1) * n));
    cases.push([arr, g]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nN=d[0];arr=d[1:1+N];m,n=d[1+N],d[2+N];pos=[None]*(N+1);p=3+N\nfor i in range(m):\n    for j in range(n):pos[d[p]]=(i,j);p+=1\nrc=[0]*m;cc=[0]*n\nfor k,x in enumerate(arr):\n    r,c=pos[x];rc[r]+=1;cc[c]+=1\n    if rc[r]==n or cc[c]==m:print(k);break\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int N=sc.nextInt();int[]arr=new int[N];for(int i=0;i<N;i++)arr[i]=sc.nextInt();int m=sc.nextInt(),n=sc.nextInt();int[]pr=new int[N+1],pc=new int[N+1];for(int i=0;i<m;i++)for(int j=0;j<n;j++){int v=sc.nextInt();pr[v]=i;pc[v]=j;}int[]rc=new int[m],cc=new int[n];for(int k=0;k<N;k++)if(++rc[pr[arr[k]]]==n||++cc[pc[arr[k]]]==m){System.out.println(k);return;}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int N;if(!(cin>>N))return 0;vector<int>arr(N),pr(N+1),pc(N+1);for(int i=0;i<N;i++)cin>>arr[i];int m,n;cin>>m>>n;for(int i=0;i<m;i++)for(int j=0;j<n;j++){int v;cin>>v;pr[v]=i;pc[v]=j;}vector<int>rc(m,0),cc(n,0);for(int k=0;k<N;k++)if(++rc[pr[arr[k]]]==n||++cc[pc[arr[k]]]==m){cout<<k<<"\\n";return 0;}return 0;}\n`,
    c: `#include <stdio.h>\nint arr[100005],pr[100005],pc[100005],rc[100005],cc[100005];\nint main(void){int N;if(scanf("%d",&N)!=1)return 0;for(int i=0;i<N;i++)scanf("%d",arr+i);int m,n;scanf("%d%d",&m,&n);for(int i=0;i<m;i++)for(int j=0;j<n;j++){int v;scanf("%d",&v);pr[v]=i;pc[v]=j;}for(int k=0;k<N;k++)if(++rc[pr[arr[k]]]==n||++cc[pc[arr[k]]]==m){printf("%d\\n",k);return 0;}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'first-completely-painted-row-or-column', title: 'First Completely Painted Row or Column',
    description: 'Return the smallest index i in arr at which either a row or column of mat becomes completely painted.',
    inputFormat: 'Line 1: m*n. Line 2: arr. Line 3: m n. Next m lines: mat.', outputFormat: 'Single integer.', constraints: '1 <= m * n <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or cc[c]==m', ''),
      java: rs.java.replace('||++cc[pc[arr[k]]]==m', ''),
      cpp: rs.cpp.replace('||++cc[pc[arr[k]]]==m', ''),
      c: rs.c.replace('||++cc[pc[arr[k]]]==m', ''),
    },
    pairs: cases, makeCase: ([a, g]) => ({ input: `${a.length}\n${a.join(' ')}\n${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(a, g) }),
    explanations: ['Column 0/row completes at index 2.', 'Column 1 completes at index 3.'],
  }));
}

// 16. first-letter-to-appear-twice
{
  const solve = (s) => {
    const seen = new Set();
    for (const c of s) { if (seen.has(c)) return c; seen.add(c); }
    return s[0];
  };
  const cases = ['abccbaacz', 'abcdd', 'aa', 'aba'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => 'abcde'[rnd(5)]).join('') + 'aa');
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();st=set()\nfor c in s:\n    if c in st:print(c);break\n    st.add(c)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();boolean[]v=new boolean[26];for(char c:s.toCharArray()){if(v[c-'a']){System.out.println(c);return;}v[c-'a']=true;}}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int v[26]={};for(char c:s){if(v[c-'a']){cout<<c<<"\\n";return 0;}v[c-'a']=1;}return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[105];if(scanf("%104s",s)!=1)return 0;int v[26]={};for(int i=0;s[i];i++){if(v[s[i]-'a']){putchar(s[i]);putchar(10);return 0;}v[s[i]-'a']=1;}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'first-letter-to-appear-twice', title: 'First Letter to Appear Twice',
    description: 'Return the first letter to appear twice in s.',
    inputFormat: 'Single string s.', outputFormat: 'Single character.', constraints: '2 <= s.length <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(c);break', 'ans=c\nprint(ans)'),
      java: rs.java.replace('return;', ''),
      cpp: rs.cpp.replace('return 0;', ''),
      c: rs.c.replace('return 0;', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['c appears twice first.', 'd appears twice first.'],
  }));
}

// 17. first-missing-positive
{
  const solve = (a) => {
    const s = new Set(a);
    let x = 1;
    while (s.has(x)) x++;
    return String(x);
  };
  const cases = [[1, 2, 0], [3, 4, -1, 1], [7, 8, 9, 11, 12], [1]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(12) - 2));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a)\nfor i in range(n):\n    while 1<=a[i]<=n and a[a[i]-1]!=a[i]:j=a[i]-1;a[i],a[j]=a[j],a[i]\nfor i in range(n):\n    if a[i]!=i+1:print(i+1);sys.exit(0)\nprint(n+1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();for(int i=0;i<n;i++)while(a[i]>=1&&a[i]<=n&&a[a[i]-1]!=a[i]){int j=a[i]-1,t=a[i];a[i]=a[j];a[j]=t;}for(int i=0;i<n;i++)if(a[i]!=i+1){System.out.println(i+1);return;}System.out.println(n+1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<n;i++)while(a[i]>=1&&a[i]<=n&&a[a[i]-1]!=a[i])swap(a[i],a[a[i]-1]);for(int i=0;i<n;i++)if(a[i]!=i+1){cout<<i+1<<"\\n";return 0;}cout<<n+1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<n;i++)while(a[i]>=1&&a[i]<=n&&a[a[i]-1]!=a[i]){int j=a[i]-1,t=a[i];a[i]=a[j];a[j]=t;}for(int i=0;i<n;i++)if(a[i]!=i+1){printf("%d\\n",i+1);return 0;}printf("%d\\n",n+1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'first-missing-positive', title: 'First Missing Positive',
    description: 'Return the smallest positive integer missing from unsorted array nums in O(n) time and O(1) extra space.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n+1', 'n'),
      java: rs.java.replace('n+1', 'n'),
      cpp: rs.cpp.replace('n+1', 'n'),
      c: rs.c.replace('n+1', 'n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 is missing.', '2 is missing.'],
  }));
}

// 18. fixed-point
{
  const solve = (a) => {
    for (let i = 0; i < a.length; i++) if (a[i] === i) return String(i);
    return '-1';
  };
  const cases = [[-10, -5, 0, 3, 7], [0, 2, 5, 8, 17], [-10, -5, 3, 4, 7, 9]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), s = new Set();
    while (s.size < n) s.add(rnd(20) - 5);
    cases.push([...s].sort((x, y) => x - y));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];l,r=0,len(a)-1;ans=-1\nwhile l<=r:\n    m=(l+r)//2\n    if a[m]==m:ans=m;r=m-1\n    elif a[m]<m:l=m+1\n    else:r=m-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int l=0,r=n-1,ans=-1;while(l<=r){int m=(l+r)/2;if(a[m]==m){ans=m;r=m-1;}else if(a[m]<m)l=m+1;else r=m-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int l=0,r=n-1,ans=-1;while(l<=r){int m=(l+r)/2;if(a[m]==m){ans=m;r=m-1;}else if(a[m]<m)l=m+1;else r=m-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int l=0,r=n-1,ans=-1;while(l<=r){int m=(l+r)/2;if(a[m]==m){ans=m;r=m-1;}else if(a[m]<m)l=m+1;else r=m-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'fixed-point', title: 'Fixed Point',
    description: 'Given a strictly increasing array arr, return the smallest index i with arr[i] == i, or -1.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length < 10^4',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r=m-1\n    elif', 'break\n    elif'),
      java: rs.java.replace('ans=m;r=m-1;', 'ans=m;break;'),
      cpp: rs.cpp.replace('ans=m;r=m-1;', 'ans=m;break;'),
      c: rs.c.replace('ans=m;r=m-1;', 'ans=m;break;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['arr[3] == 3.', 'arr[0] == 0.'],
  }));
}

// 19. flip-columns-for-maximum-number-of-equal-rows
{
  const solve = (g) => {
    const mp = new Map();
    let best = 0;
    for (const r of g) {
      const k = r.map(x => x ^ r[0]).join('');
      const v = (mp.get(k) || 0) + 1;
      mp.set(k, v);
      if (v > best) best = v;
    }
    return String(best);
  };
  const cases = [[[0, 1], [1, 1]], [[0, 1], [1, 0]], [[0, 0, 0], [0, 0, 1], [1, 1, 0]]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nprint(max(Counter(tuple(x^r[0] for x in r) for r in g).values()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),b=0;Map<String,Integer>mp=new HashMap<>();for(int i=0;i<m;i++){int[]r=new int[n];for(int j=0;j<n;j++)r[j]=sc.nextInt();StringBuilder sb=new StringBuilder();for(int j=0;j<n;j++)sb.append(r[j]^r[0]);b=Math.max(b,mp.merge(sb.toString(),1,Integer::sum));}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n,b=0;if(!(cin>>m>>n))return 0;unordered_map<string,int>mp;for(int i=0;i<m;i++){vector<int>r(n);for(int j=0;j<n;j++)cin>>r[j];string s;for(int j=0;j<n;j++)s.push_back('0'+(r[j]^r[0]));b=max(b,++mp[s]);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar pat[305][305];\nint main(void){int m,n,b=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++){int r0=0;for(int j=0;j<n;j++){int x;scanf("%d",&x);if(j==0)r0=x;pat[i][j]='0'+(x^r0);}pat[i][n]=0;int c=0;for(int k=0;k<=i;k++)if(strcmp(pat[i],pat[k])==0)c++;if(c>b)b=c;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'flip-columns-for-maximum-number-of-equal-rows', title: 'Flip Columns For Maximum Number of Equal Rows',
    description: 'Flip any subset of columns to maximize the number of rows whose values are all equal.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 300',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x^r[0]', 'x'),
      java: rs.java.replace('r[j]^r[0]', 'r[j]'),
      cpp: rs.cpp.replace('r[j]^r[0]', 'r[j]'),
      c: rs.c.replace('x^r0', 'x'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['At most 1 row all equal.', 'Both rows become equal after flipping column 0 -> 2.'],
  }));
}

// 20. flipping-an-image
{
  const solve = (g) => g.map(r => [...r].reverse().map(x => x ^ 1).join(' ')).join('\n');
  const cases = [[[1, 1, 0], [1, 0, 1], [0, 0, 0]], [[1, 1, 0, 0], [1, 0, 0, 1], [0, 1, 1, 1], [1, 0, 1, 0]]];
  for (let i = 0; i < 18; i++) {
    const n = 1 + rnd(6);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]\nfor i in range(n):print(' '.join(str(x^1) for x in reversed(d[2+i*n:2+(i+1)*n])))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){int[]r=new int[n];for(int j=0;j<n;j++)r[j]=sc.nextInt();for(int j=n-1;j>=0;j--){if(j<n-1)sb.append(' ');sb.append(r[j]^1);}sb.append('\\n');}System.out.print(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;for(int i=0;i<n;i++){vector<int>r(n);for(int j=0;j<n;j++)cin>>r[j];for(int j=n-1;j>=0;j--){if(j<n-1)cout<<' ';cout<<(r[j]^1);}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m,r[25];if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++){for(int j=0;j<n;j++)scanf("%d",r+j);for(int j=n-1;j>=0;j--){if(j<n-1)putchar(32);printf("%d",r[j]^1);}putchar(10);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'flipping-an-image', title: 'Flipping an Image',
    description: 'Reverse each row of binary n x n matrix image horizontally, then invert every bit.',
    inputFormat: 'Line 1: n n. Next n lines: n binary integers.', outputFormat: 'n lines of n integers.', constraints: '1 <= n <= 20',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x^1', 'x'),
      java: rs.java.replace('r[j]^1', 'r[j]'),
      cpp: rs.cpp.replace('r[j]^1', 'r[j]'),
      c: rs.c.replace('r[j]^1', 'r[j]'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Reverse and invert each row.', '4x4 image flipped and inverted.'],
  }));
}

// 21. form-smallest-number-from-two-digit-arrays
{
  const solve = (a, b) => {
    const sb = new Set(b);
    let com = 10;
    for (const x of a) if (sb.has(x) && x < com) com = x;
    if (com < 10) return String(com);
    const m1 = Math.min(...a), m2 = Math.min(...b);
    return String(Math.min(m1, m2) * 10 + Math.max(m1, m2));
  };
  const cases = [[[4, 1, 3], [5, 7]], [[3, 5, 2, 6], [3, 1, 7]]];
  for (let i = 0; i < 18; i++) {
    const d = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const a = [...d].sort(() => rnd(3) - 1).slice(0, 1 + rnd(4));
    const b = [...d].sort(() => rnd(3) - 1).slice(0, 1 + rnd(4));
    cases.push([a, b]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+n+d[1+n]];c=set(a)&set(b)\nif c:print(min(c))\nelse:x,y=min(a),min(b);print(min(x,y)*10+max(x,y))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m1=10,m2=10;int[]c=new int[10];for(int i=0;i<n;i++){int x=sc.nextInt();c[x]|=1;m1=Math.min(m1,x);}int m=sc.nextInt();for(int i=0;i<m;i++){int x=sc.nextInt();c[x]|=2;m2=Math.min(m2,x);}for(int d=1;d<=9;d++)if(c[d]==3){System.out.println(d);return;}System.out.println(Math.min(m1,m2)*10+Math.max(m1,m2));}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m,m1=10,m2=10,c[10]={};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c[x]|=1;m1=min(m1,x);}cin>>m;for(int i=0;i<m;i++){int x;cin>>x;c[x]|=2;m2=min(m2,x);}for(int d=1;d<=9;d++)if(c[d]==3){cout<<d<<"\\n";return 0;}cout<<min(m1,m2)*10+max(m1,m2)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m,m1=10,m2=10,c[10]={};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c[x]|=1;if(x<m1)m1=x;}scanf("%d",&m);for(int i=0;i<m;i++){int x;scanf("%d",&x);c[x]|=2;if(x<m2)m2=x;}for(int d=1;d<=9;d++)if(c[d]==3){printf("%d\\n",d);return 0;}int a=m1<m2?m1:m2,b=m1>m2?m1:m2;printf("%d\\n",a*10+b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'form-smallest-number-from-two-digit-arrays', title: 'Form Smallest Number From Two Digit Arrays',
    description: 'Return the smallest positive integer containing at least one digit from nums1 and one from nums2.',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: m. Line 4: nums2.', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 9',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if c:print(min(c))', 'if False:pass'),
      java: rs.java.replace('if(c[d]==3)', 'if(false)'),
      cpp: rs.cpp.replace('if(c[d]==3)', 'if(false)'),
      c: rs.c.replace('if(c[d]==3)', 'if(0)'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['No common digit -> 15.', 'Common digit 3 -> 3.'],
  }));
}

// 22. four-divisors
{
  const solve = (a) => {
    let ans = 0;
    for (const x of a) {
      let cnt = 0, sum = 0;
      for (let d = 1; d * d <= x; d++) {
        if (x % d === 0) {
          cnt++; sum += d;
          if (d * d !== x) { cnt++; sum += x / d; }
          if (cnt > 4) break;
        }
      }
      if (cnt === 4) ans += sum;
    }
    return String(ans);
  };
  const cases = [[21, 4, 7], [21, 21], [1, 2, 3, 4, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(8) }, () => 1 + rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nans=0\nfor x in d[1:1+d[0]]:\n    c=s=0;i=1\n    while i*i<=x:\n        if x%i==0:\n            c+=1;s+=i\n            if i*i!=x:c+=1;s+=x//i\n            if c>4:break\n        i+=1\n    if c==4:ans+=s\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),ans=0;for(int k=0;k<n;k++){int x=sc.nextInt(),c=0,s=0;for(int i=1;i*i<=x;i++)if(x%i==0){c++;s+=i;if(i*i!=x){c++;s+=x/i;}if(c>4)break;}if(c==4)ans+=s;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,ans=0;if(!(cin>>n))return 0;for(int k=0;k<n;k++){int x,c=0,s=0;cin>>x;for(int i=1;i*i<=x;i++)if(x%i==0){c++;s+=i;if(i*i!=x){c++;s+=x/i;}if(c>4)break;}if(c==4)ans+=s;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,ans=0;if(scanf("%d",&n)!=1)return 0;for(int k=0;k<n;k++){int x,c=0,s=0;scanf("%d",&x);for(int i=1;i*i<=x;i++)if(x%i==0){c++;s+=i;if(i*i!=x){c++;s+=x/i;}if(c>4)break;}if(c==4)ans+=s;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'four-divisors', title: 'Four Divisors',
    description: 'Return the sum of divisors of all integers in nums that have exactly four divisors.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^4\n1 <= nums[i] <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if c==4:', 'if c<=4:'),
      java: rs.java.replace('if(c==4)', 'if(c<=4)'),
      cpp: rs.cpp.replace('if(c==4)', 'if(c<=4)'),
      c: rs.c.replace('if(c==4)', 'if(c<=4)'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['21 has 4 divisors: 1+3+7+21 = 32.', '21+21 -> 64.'],
  }));
}

// 23. fraction-to-recurring-decimal
{
  const solve = (num, den) => {
    if (num === 0) return '0';
    let sign = (num < 0) !== (den < 0) ? '-' : '';
    let a = BigInt(Math.abs(num)), b = BigInt(Math.abs(den));
    let out = sign + String(a / b);
    let rem = a % b;
    if (rem === 0n) return out;
    out += '.';
    const mp = new Map();
    let frac = '';
    while (rem !== 0n) {
      if (mp.has(rem)) {
        const idx = mp.get(rem);
        return out + frac.slice(0, idx) + '(' + frac.slice(idx) + ')';
      }
      mp.set(rem, frac.length);
      rem *= 10n;
      frac += String(rem / b);
      rem %= b;
    }
    return out + frac;
  };
  const cases = [[1, 2], [2, 1], [4, 333], [1, 6], [-50, 8], [0, -5]];
  for (let i = 0; i < 14; i++) cases.push([rnd(50) - 25, 1 + rnd(30)]);
  const rs = {
    python: `import sys\na,b=map(int,sys.stdin.read().split())\nif a==0:print(0);sys.exit(0)\ns='-' if (a<0)^(b<0) else ''\na,b=abs(a),abs(b);s+=str(a//b);r=a%b\nif r==0:print(s);sys.exit(0)\ns+='.';mp={};f=[]\nwhile r:\n    if r in mp:i=mp[r];print(s+''.join(f[:i])+'('+''.join(f[i:])+')');sys.exit(0)\n    mp[r]=len(f);r*=10;f.append(str(r//b));r%=b\nprint(s+''.join(f))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long a=sc.nextLong(),b=sc.nextLong();if(a==0){System.out.println(0);return;}StringBuilder sb=new StringBuilder();if((a<0)^(b<0))sb.append('-');a=Math.abs(a);b=Math.abs(b);sb.append(a/b);long r=a%b;if(r==0){System.out.println(sb);return;}sb.append('.');Map<Long,Integer>mp=new HashMap<>();while(r!=0){if(mp.containsKey(r)){sb.insert(mp.get(r),"(");sb.append(')');break;}mp.put(r,sb.length());r*=10;sb.append(r/b);r%=b;}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_map>\n#include <cstdlib>\nusing namespace std;\nint main(){long long a,b;if(!(cin>>a>>b))return 0;if(a==0){cout<<"0\\n";return 0;}string s;if((a<0)^(b<0))s.push_back('-');a=llabs(a);b=llabs(b);s+=to_string(a/b);long long r=a%b;if(!r){cout<<s<<"\\n";return 0;}s.push_back('.');unordered_map<long long,int>mp;while(r){if(mp.count(r)){s.insert(mp[r],"(");s.push_back(')');break;}mp[r]=s.size();r*=10;s+=to_string(r/b);r%=b;}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){long long a,b;if(scanf("%lld%lld",&a,&b)!=2)return 0;if(a==0){puts("0");return 0;}if((a<0)^(b<0))putchar('-');a=llabs(a);b=llabs(b);printf("%lld",a/b);long long r=a%b;if(!r){putchar(10);return 0;}putchar('.');long long rs[10005];char d[10005];int len=0,rep=-1;while(r&&len<10000){for(int i=0;i<len;i++)if(rs[i]==r){rep=i;break;}if(rep!=-1)break;rs[len]=r;r*=10;d[len++]='0'+(r/b);r%=b;}for(int i=0;i<len;i++){if(i==rep)putchar('(');putchar(d[i]);}if(rep!=-1)putchar(')');putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'fraction-to-recurring-decimal', title: 'Fraction to Recurring Decimal',
    description: 'Return numerator / denominator as a decimal string with repeating fractional part enclosed in parentheses.',
    inputFormat: 'Line 1: numerator. Line 2: denominator.', outputFormat: 'Decimal string.', constraints: '-2^31 <= numerator, denominator <= 2^31 - 1\ndenominator != 0',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("'-' if (a<0)^(b<0) else ''", "''"),
      java: rs.java.replace("if((a<0)^(b<0))sb.append('-');", ''),
      cpp: rs.cpp.replace("if((a<0)^(b<0))s.push_back('-');", ''),
      c: rs.c.replace("if((a<0)^(b<0))putchar('-');", ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['1/2 = 0.5.', '4/333 = 0.(012).'],
  }));
}

// 24. friends-of-appropriate-ages
{
  const solve = (ages) => {
    const cnt = Array(121).fill(0);
    for (const a of ages) cnt[a]++;
    let ans = 0;
    for (let x = 15; x <= 120; x++) {
      if (!cnt[x]) continue;
      for (let y = 1; y <= 120; y++) {
        if (!cnt[y] || y <= 0.5 * x + 7 || y > x) continue;
        ans += cnt[x] * (cnt[y] - (x === y ? 1 : 0));
      }
    }
    return String(ans);
  };
  const cases = [[16, 16], [16, 17, 18], [20, 30, 100, 110, 120]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 10 + rnd(80)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nc=[0]*121\nfor x in d[1:1+d[0]]:c[x]+=1\nans=0\nfor x in range(15,121):\n    for y in range(1,x+1):\n        if y>x//2+7:ans+=c[x]*(c[y]-(1 if x==y else 0))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[121];for(int i=0;i<n;i++)c[sc.nextInt()]++;int ans=0;for(int x=15;x<=120;x++)for(int y=x/2+8;y<=x;y++)ans+=c[x]*(c[y]-(x==y?1:0));System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c[121]={};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c[x]++;}int ans=0;for(int x=15;x<=120;x++)for(int y=x/2+8;y<=x;y++)ans+=c[x]*(c[y]-(x==y));cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c[121]={};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c[x]++;}int ans=0;for(int x=15;x<=120;x++)for(int y=x/2+8;y<=x;y++)ans+=c[x]*(c[y]-(x==y));printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'friends-of-appropriate-ages', title: 'Friends Of Appropriate Ages',
    description: 'Return total friend requests sent where x does not request y if y <= 0.5*x+7 or y > x.',
    inputFormat: 'Line 1: n. Line 2: ages.', outputFormat: 'Single integer.', constraints: '1 <= ages.length <= 2 * 10^4\n1 <= ages[i] <= 120',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-(1 if x==y else 0)', ''),
      java: rs.java.replace('-(x==y?1:0)', ''),
      cpp: rs.cpp.replace('-(x==y)', ''),
      c: rs.c.replace('-(x==y)', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Two 16-year-olds send 2 requests.', '17->16 and 18->17 -> 2 requests.'],
  }));
}

// 25. furthest-point-from-origin
{
  const solve = (s) => {
    let l = 0, r = 0, u = 0;
    for (const c of s) if (c === 'L') l++; else if (c === 'R') r++; else u++;
    return String(Math.abs(l - r) + u);
  };
  const cases = ['L_RL__R', '_R__LL_', '_______'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 'LR_'[rnd(3)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\nprint(abs(s.count('L')-s.count('R'))+s.count('_'))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int b=0,u=0;for(char c:s.toCharArray()){if(c=='L')b--;else if(c=='R')b++;else u++;}System.out.println(Math.abs(b)+u);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <cstdlib>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int b=0,u=0;for(char c:s){if(c=='L')b--;else if(c=='R')b++;else u++;}cout<<abs(b)+u<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){char s[55];if(scanf("%54s",s)!=1)return 0;int b=0,u=0;for(int i=0;s[i];i++){if(s[i]=='L')b--;else if(s[i]=='R')b++;else u++;}printf("%d\\n",abs(b)+u);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13J.push(buildBegSpec({
    slug: 'furthest-point-from-origin', title: 'Furthest Point From Origin',
    description: 'Replace each _ with L or R to maximize |final position| from origin 0.',
    inputFormat: 'Single string moves.', outputFormat: 'Single integer.', constraints: '1 <= moves.length <= 50',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("+s.count('_')", ''),
      java: rs.java.replace('+u', ''),
      cpp: rs.cpp.replace('+u', ''),
      c: rs.c.replace('+u', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Replace all _ with L -> distance 3.', 'Distance 5.'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13J };
