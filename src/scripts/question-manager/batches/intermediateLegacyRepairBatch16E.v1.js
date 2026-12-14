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
    originReference: `batches/intermediateLegacyRepairBatch16E.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch16E.v1.js#${slug}`,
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

let seed = 16052026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch16E = [];

// 1. reverse-subarray-to-maximize-array-value
{
  const solve = (a) => {
    const n = a.length;
    let base = 0, mx = -Infinity, mn = Infinity, diff = 0;
    for (let i = 0; i + 1 < n; i++) {
      const d = Math.abs(a[i] - a[i + 1]);
      base += d;
      diff = Math.max(diff, Math.abs(a[0] - a[i + 1]) - d, Math.abs(a[n - 1] - a[i]) - d);
      mx = Math.max(mx, Math.min(a[i], a[i + 1]));
      mn = Math.min(mn, Math.max(a[i], a[i + 1]));
    }
    return String(base + Math.max(diff, 2 * (mx - mn)));
  };
  const cases = [[2, 3, 1, 5, 4], [2, 4, 9, 24, 2, 1, 10], [1, 2]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(40) - 20));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];base=0;mx=-10**18;mn=10**18;df=0\nfor i in range(n-1):\n    v=abs(a[i]-a[i+1]);base+=v\n    df=max(df,abs(a[0]-a[i+1])-v,abs(a[-1]-a[i])-v)\n    mx=max(mx,min(a[i],a[i+1]));mn=min(mn,max(a[i],a[i+1]))\nprint(base+max(df,2*(mx-mn)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();long base=0,mx=Long.MIN_VALUE/4,mn=Long.MAX_VALUE/4,df=0;for(int i=0;i<n-1;i++){long v=Math.abs(a[i]-a[i+1]);base+=v;df=Math.max(df,Math.max(Math.abs(a[0]-a[i+1])-v,Math.abs(a[n-1]-a[i])-v));mx=Math.max(mx,Math.min(a[i],a[i+1]));mn=Math.min(mn,Math.max(a[i],a[i+1]));}System.out.println(base+Math.max(df,2*(mx-mn)));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];long long base=0,mx=-1e15,mn=1e15,df=0;for(int i=0;i<n-1;i++){long long v=llabs(a[i]-a[i+1]);base+=v;df=max({df,llabs(a[0]-a[i+1])-v,llabs(a[n-1]-a[i])-v});mx=max(mx,min(a[i],a[i+1]));mn=min(mn,max(a[i],a[i+1]));}cout<<base+max(df,2*(mx-mn))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[30005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);long long base=0,mx=-1000000000000LL,mn=1000000000000LL,df=0;for(int i=0;i<n-1;i++){long long v=llabs(a[i]-a[i+1]);base+=v;long long d1=llabs(a[0]-a[i+1])-v,d2=llabs(a[n-1]-a[i])-v;if(d1>df)df=d1;if(d2>df)df=d2;long long lo=a[i]<a[i+1]?a[i]:a[i+1],hi=a[i]>a[i+1]?a[i]:a[i+1];if(lo>mx)mx=lo;if(hi<mn)mn=hi;}long long g=2*(mx-mn);if(df>g)g=df;printf("%lld\\n",base+g);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'reverse-subarray-to-maximize-array-value', title: 'Reverse Subarray To Maximize Array Value',
    description: 'Reverse at most one subarray of nums to maximize the sum of |nums[i] - nums[i+1]|.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 3 * 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2*(mx-mn)', '0'),
      java: rs.java.replace('2*(mx-mn)', '0'),
      cpp: rs.cpp.replace('2*(mx-mn)', '0'),
      c: rs.c.replace('2*(mx-mn)', '0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Reverse [3, 1, 5] -> 10.', 'Maximum array value is 68.'],
  }));
}

// 2. reverse-substrings-between-each-pair-of-parentheses
{
  const solve = (s) => {
    const st = [[]];
    for (const c of s) {
      if (c === '(') st.push([]);
      else if (c === ')') { const top = st.pop().reverse(); st[st.length - 1].push(...top); }
      else st[st.length - 1].push(c);
    }
    return st[0].join('') || 'EMPTY';
  };
  const cases = ['(abcd)', '(u(love)i)', '(ed(et(oc))el)', 'a(bcdefghijkl(mno)p)q'];
  for (let i = 0; i < 16; i++) {
    const a = 'abcd', b = 'efgh', c = 'ijkl';
    cases.push(`(${a.slice(0, 1 + rnd(4))}(${b.slice(0, 1 + rnd(4))})${c.slice(0, 1 + rnd(4))})`);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();st=[[]]\nfor c in s:\n    if c=='(':st.append([])\n    elif c==')':t=st.pop()[::-1];st[-1].extend(t)\n    else:st[-1].append(c)\no=''.join(st[0])\nprint(o if o else 'EMPTY')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();Deque<StringBuilder>st=new ArrayDeque<>();st.push(new StringBuilder());for(char c:s.toCharArray()){if(c=='(')st.push(new StringBuilder());else if(c==')'){StringBuilder t=st.pop().reverse();st.peek().append(t);}else st.peek().append(c);}String o=st.peek().toString();System.out.println(o.isEmpty()?"EMPTY":o);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;vector<string>st(1);for(char c:s){if(c=='(')st.push_back("");else if(c==')'){string t=st.back();st.pop_back();reverse(t.begin(),t.end());st.back()+=t;}else st.back().push_back(c);}cout<<(st[0].empty()?"EMPTY":st[0])<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[2005],st[2005];int p[2005];\nint main(void){if(scanf("%2000s",s)!=1)return 0;int top=0,pt=0;for(int i=0;s[i];i++){if(s[i]=='(')p[pt++]=top;else if(s[i]==')'){int l=p[--pt],r=top-1;while(l<r){char t=st[l];st[l]=st[r];st[r]=t;l++;r--;}}else st[top++]=s[i];}st[top]=0;puts(top?st:"EMPTY");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'reverse-substrings-between-each-pair-of-parentheses', title: 'Reverse Substrings Between Each Pair of Parentheses',
    description: 'Reverse substrings in each pair of matching parentheses from innermost to outermost; return EMPTY if empty.',
    inputFormat: 'Single string s.', outputFormat: 'Resulting string or EMPTY.', constraints: '1 <= s.length <= 2000',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('[::-1]', ''),
      java: rs.java.replace('.reverse()', ''),
      cpp: rs.cpp.replace('reverse(t.begin(),t.end());', ''),
      c: rs.c.replace('while(l<r){char t=st[l];st[l]=st[r];st[r]=t;l++;r--;}', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['(abcd) -> dcba.', '(u(love)i) -> (uevoli) -> iloveu.'],
  }));
}

// 3. robot-collisions
{
  const solve = (pos, h, dirs) => {
    const n = pos.length, idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => pos[a] - pos[b]);
    const st = [], hs = [...h];
    for (const i of idx) {
      if (dirs[i] === 'R') st.push(i);
      else {
        while (st.length && hs[i] > 0) {
          const j = st[st.length - 1];
          if (hs[j] < hs[i]) { hs[j] = 0; hs[i]--; st.pop(); }
          else if (hs[j] > hs[i]) { hs[j]--; hs[i] = 0; }
          else { hs[j] = 0; hs[i] = 0; st.pop(); }
        }
      }
    }
    const out = hs.filter(x => x > 0);
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [
    [[5, 4, 3, 2, 1], [2, 17, 9, 15, 10], 'RRRRR'],
    [[3, 5, 2, 6], [10, 10, 15, 12], 'RLRL'],
    [[1, 2, 5, 6], [10, 10, 11, 11], 'RLRL'],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(6), pSet = new Set();
    while (pSet.size < n) pSet.add(1 + rnd(30));
    cases.push([[...pSet], Array.from({ length: n }, () => 1 + rnd(15)), Array.from({ length: n }, () => 'RL'[rnd(2)]).join('')]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\nn=int(d[0]);pos=list(map(int,d[1:1+n]));h=list(map(int,d[2+n:2+2*n]));dirs=d[2+2*n]\nst=[]\nfor i in sorted(range(n),key=lambda x:pos[x]):\n    if dirs[i]=='R':st.append(i)\n    else:\n        while st and h[i]>0:\n            j=st[-1]\n            if h[j]<h[i]:h[j]=0;h[i]-=1;st.pop()\n            elif h[j]>h[i]:h[j]-=1;h[i]=0\n            else:h[j]=h[i]=0;st.pop()\no=[str(x) for x in h if x>0]\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]pos=new int[n],h=new int[n];for(int i=0;i<n;i++)pos[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)h[i]=sc.nextInt();String dirs=sc.next();Integer[]idx=new Integer[n];for(int i=0;i<n;i++)idx[i]=i;Arrays.sort(idx,Comparator.comparingInt(i->pos[i]));int[]st=new int[n];int top=0;for(int i:idx){if(dirs.charAt(i)=='R')st[top++]=i;else{while(top>0&&h[i]>0){int j=st[top-1];if(h[j]<h[i]){h[j]=0;h[i]--;top--;}else if(h[j]>h[i]){h[j]--;h[i]=0;}else{h[j]=0;h[i]=0;top--;}}}}StringBuilder sb=new StringBuilder();for(int x:h)if(x>0){if(sb.length()>0)sb.append(' ');sb.append(x);}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>pos(n),h(n),idx(n),st;for(int i=0;i<n;i++){cin>>pos[i];idx[i]=i;}cin>>m;for(int i=0;i<n;i++)cin>>h[i];string dirs;cin>>dirs;sort(idx.begin(),idx.end(),[&](int a,int b){return pos[a]<pos[b];});for(int i:idx){if(dirs[i]=='R')st.push_back(i);else{while(!st.empty()&&h[i]>0){int j=st.back();if(h[j]<h[i]){h[j]=0;h[i]--;st.pop_back();}else if(h[j]>h[i]){h[j]--;h[i]=0;}else{h[j]=h[i]=0;st.pop_back();}}}}int f=0;for(int x:h)if(x>0){if(f)cout<<' ';cout<<x;f=1;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint pos[100005],h[100005],idx[100005],st[100005];char dirs[100005];\nint cmp(const void*a,const void*b){return pos[*(int*)a]-pos[*(int*)b];}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",pos+i);idx[i]=i;}scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",h+i);scanf("%100000s",dirs);qsort(idx,n,sizeof(int),cmp);int top=0;for(int k=0;k<n;k++){int i=idx[k];if(dirs[i]=='R')st[top++]=i;else{while(top&&h[i]>0){int j=st[top-1];if(h[j]<h[i]){h[j]=0;h[i]--;top--;}else if(h[j]>h[i]){h[j]--;h[i]=0;}else{h[j]=h[i]=0;top--;}}}}int f=0;for(int i=0;i<n;i++)if(h[i]>0){if(f)putchar(32);printf("%d",h[i]);f=1;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'robot-collisions', title: 'Robot Collisions',
    description: 'Simulate robot collisions on a line and return surviving robots\' healths in original input order, or NONE.',
    inputFormat: 'Line 1: n. Line 2: positions. Line 3: n. Line 4: healths. Line 5: directions.', outputFormat: 'Space-separated integers or NONE.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('h[i]-=1', ''),
      java: rs.java.replace('h[i]--;', ''),
      cpp: rs.cpp.replace('h[i]--;', ''),
      c: rs.c.replace('h[i]--;', ''),
    },
    pairs: cases, makeCase: ([p, h, d]) => ({ input: `${p.length}\n${p.join(' ')}\n${h.length}\n${h.join(' ')}\n${d}\n`, output: solve(p, h, d) }),
    explanations: ['All move right -> all survive.', '14 survives at index 2.'],
  }));
}

// 4. score-after-flipping-matrix
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    let ans = m * (1 << (n - 1));
    for (let j = 1; j < n; j++) {
      let ones = 0;
      for (let i = 0; i < m; i++) ones += g[i][j] === g[i][0] ? 1 : 0;
      ans += Math.max(ones, m - ones) * (1 << (n - 1 - j));
    }
    return String(ans);
  };
  const cases = [[[0, 0, 1, 1], [1, 0, 1, 0], [1, 1, 0, 0]], [[0]]];
  for (let i = 0; i < 18; i++) {
    const m = 1 + rnd(5), n = 1 + rnd(6);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nans=m*(1<<(n-1))\nfor j in range(1,n):\n    c=sum(g[i][j]==g[i][0] for i in range(m))\n    ans+=max(c,m-c)*(1<<(n-1-j))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int ans=m*(1<<(n-1));for(int j=1;j<n;j++){int c=0;for(int i=0;i<m;i++)if(g[i][j]==g[i][0])c++;ans+=Math.max(c,m-c)*(1<<(n-1-j));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int ans=m*(1<<(n-1));for(int j=1;j<n;j++){int c=0;for(int i=0;i<m;i++)if(g[i][j]==g[i][0])c++;ans+=max(c,m-c)*(1<<(n-1-j));}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[25][25];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);int ans=m*(1<<(n-1));for(int j=1;j<n;j++){int c=0;for(int i=0;i<m;i++)if(g[i][j]==g[i][0])c++;int mx=c>m-c?c:m-c;ans+=mx*(1<<(n-1-j));}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'score-after-flipping-matrix', title: 'Score After Flipping Matrix',
    description: 'Flip any rows or columns of binary matrix grid to maximize the sum of rows interpreted as binary numbers.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 20',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(c,m-c)', 'c'),
      java: rs.java.replace('Math.max(c,m-c)', 'c'),
      cpp: rs.cpp.replace('max(c,m-c)', 'c'),
      c: rs.c.replace('int mx=c>m-c?c:m-c;', 'int mx=c;'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Max binary sum is 39.', 'Single 0 flips to 1.'],
  }));
}

// 5. score-of-parentheses
{
  const solve = (s) => {
    let d = 0, ans = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') d++;
      else { d--; if (s[i - 1] === '(') ans += 1 << d; }
    }
    return String(ans);
  };
  const cases = ['()', '(())', '()()', '(()(()))'];
  for (let i = 0; i < 16; i++) {
    let s = '', d = 0, n = 4 + rnd(8);
    for (let k = 0; k < n; k++) {
      if (d === 0) { s += '('; d++; }
      else if (rnd(2)) { s += '('; d++; } else { s += ')'; d--; }
    }
    while (d > 0) { s += ')'; d--; }
    cases.push(s);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();d=ans=0\nfor i,c in enumerate(s):\n    if c=='(':d+=1\n    else:\n        d-=1\n        if s[i-1]=='(':ans+=1<<d\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int d=0,ans=0;for(int i=0;i<s.length();i++){if(s.charAt(i)=='(')d++;else{d--;if(s.charAt(i-1)=='(')ans+=1<<d;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int d=0,ans=0;for(int i=0;i<(int)s.size();i++){if(s[i]=='(')d++;else{d--;if(s[i-1]=='(')ans+=1<<d;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[64];if(scanf("%63s",s)!=1)return 0;int d=0,ans=0;for(int i=0;s[i];i++){if(s[i]=='(')d++;else{d--;if(s[i-1]=='(')ans+=1<<d;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'score-of-parentheses', title: 'Score of Parentheses',
    description: 'Compute the score of balanced parentheses string s: ()=1, AB=A+B, (A)=2*A.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '2 <= s.length <= 50',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1<<d', '1'),
      java: rs.java.replace('1<<d', '1'),
      cpp: rs.cpp.replace('1<<d', '1'),
      c: rs.c.replace('1<<d', '1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['() -> 1.', '(()) -> 2.'],
  }));
}

// 6. search-in-rotated-sorted-array-ii
{
  const solve = (a, t) => (a.includes(t) ? 'true' : 'false');
  const cases = [[[2, 5, 6, 0, 0, 1, 2], 0], [[2, 5, 6, 0, 0, 1, 2], 3], [[1, 0, 1, 1, 1], 0]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 4 + rnd(8) }, () => rnd(10)).sort((x, y) => x - y);
    const k = rnd(a.length);
    const rot = [...a.slice(k), ...a.slice(0, k)];
    cases.push([rot, rnd(11)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];t=d[1+d[0]]\nl,r=0,len(a)-1\nwhile l<=r:\n    m=(l+r)//2\n    if a[m]==t:print('true');sys.exit(0)\n    if a[l]==a[m]==a[r]:l+=1;r-=1\n    elif a[l]<=a[m]:\n        if a[l]<=t<a[m]:r=m-1\n        else:l=m+1\n    else:\n        if a[m]<t<=a[r]:l=m+1\n        else:r=m-1\nprint('false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt(),l=0,r=n-1;while(l<=r){int m=(l+r)/2;if(a[m]==t){System.out.println("true");return;}if(a[l]==a[m]&&a[m]==a[r]){l++;r--;}else if(a[l]<=a[m]){if(a[l]<=t&&t<a[m])r=m-1;else l=m+1;}else{if(a[m]<t&&t<=a[r])l=m+1;else r=m-1;}}System.out.println("false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t,l=0,r=n-1;cin>>t;while(l<=r){int m=(l+r)/2;if(a[m]==t){cout<<"true\\n";return 0;}if(a[l]==a[m]&&a[m]==a[r]){l++;r--;}else if(a[l]<=a[m]){if(a[l]<=t&&t<a[m])r=m-1;else l=m+1;}else{if(a[m]<t&&t<=a[r])l=m+1;else r=m-1;}}cout<<"false\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[5005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int t,l=0,r=n-1;scanf("%d",&t);while(l<=r){int m=(l+r)/2;if(a[m]==t){puts("true");return 0;}if(a[l]==a[m]&&a[m]==a[r]){l++;r--;}else if(a[l]<=a[m]){if(a[l]<=t&&t<a[m])r=m-1;else l=m+1;}else{if(a[m]<t&&t<=a[r])l=m+1;else r=m-1;}}puts("false");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'search-in-rotated-sorted-array-ii', title: 'Search in Rotated Sorted Array II',
    description: 'Return true if target is in rotated sorted array nums (which may contain duplicates).',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: target.', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 5000',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if a[l]==a[m]==a[r]:l+=1;r-=1', 'if False:pass'),
      java: rs.java.replace('if(a[l]==a[m]&&a[m]==a[r]){l++;r--;}', 'if(false){}'),
      cpp: rs.cpp.replace('if(a[l]==a[m]&&a[m]==a[r]){l++;r--;}', 'if(false){}'),
      c: rs.c.replace('if(a[l]==a[m]&&a[m]==a[r]){l++;r--;}', 'if(0){}'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['0 is present -> true.', '3 is absent -> false.'],
  }));
}

// 7. sell-diminishing-valued-colored-balls
{
  const MOD = 1000000007n;
  const solve = (inv, orders) => {
    const a = [...inv, 0].sort((x, y) => y - x);
    let ans = 0n, ord = BigInt(orders);
    for (let i = 0; i < a.length - 1 && ord > 0n; i++) {
      const w = BigInt(i + 1), cur = BigInt(a[i]), nxt = BigInt(a[i + 1]);
      if (cur === nxt) continue;
      const cnt = w * (cur - nxt);
      if (ord >= cnt) {
        ans = (ans + w * (cur + nxt + 1n) * (cur - nxt) / 2n) % MOD;
        ord -= cnt;
      } else {
        const q = ord / w, r = ord % w;
        ans = (ans + w * (cur + cur - q + 1n) * q / 2n + r * (cur - q)) % MOD;
        ord = 0n;
      }
    }
    return String(ans);
  };
  const cases = [[[2, 5], 4], [[3, 5], 6], [[1000000000], 1000000000]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 2 + rnd(6) }, () => 1 + rnd(30));
    const tot = a.reduce((x, y) => x + y, 0);
    cases.push([a, 1 + rnd(tot)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]],reverse=True)+[0];ord0=d[1+d[0]];M=10**9+7;ans=0\nfor i in range(len(a)-1):\n    if ord0==0:break\n    if a[i]==a[i+1]:continue\n    w=i+1;cnt=w*(a[i]-a[i+1])\n    if ord0>=cnt:ans=(ans+w*(a[i]+a[i+1]+1)*(a[i]-a[i+1])//2)%M;ord0-=cnt\n    else:q,r=divmod(ord0,w);ans=(ans+w*(2*a[i]-q+1)*q//2+r*(a[i]-q))%M;ord0=0\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Long[]a=new Long[n+1];for(int i=0;i<n;i++)a[i]=sc.nextLong();a[n]=0L;Arrays.sort(a,Collections.reverseOrder());long ord=sc.nextLong(),ans=0,M=1000000007L;for(int i=0;i<n&&ord>0;i++){if(a[i].equals(a[i+1]))continue;long w=i+1,cnt=w*(a[i]-a[i+1]);if(ord>=cnt){ans=(ans+w*(a[i]+a[i+1]+1)*(a[i]-a[i+1])/2)%M;ord-=cnt;}else{long q=ord/w,r=ord%w;ans=(ans+w*(2*a[i]-q+1)*q/2+r*(a[i]-q))%M;ord=0;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n+1,0);for(int i=0;i<n;i++)cin>>a[i];long long ord,ans=0,M=1000000007;cin>>ord;sort(a.rbegin(),a.rend());for(int i=0;i<n&&ord>0;i++){if(a[i]==a[i+1])continue;long long w=i+1,cnt=w*(a[i]-a[i+1]);if(ord>=cnt){ans=(ans+(__int128)w*(a[i]+a[i+1]+1)*(a[i]-a[i+1])/2)%M;ord-=cnt;}else{long long q=ord/w,r=ord%w;ans=(ans+(__int128)w*(2*a[i]-q+1)*q/2+(__int128)r*(a[i]-q))%M;ord=0;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)y-*(long long*)x;return d>0?1:(d<0?-1:0);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);a[n]=0;long long ord,ans=0,M=1000000007;scanf("%lld",&ord);qsort(a,n,sizeof(long long),cmp);for(int i=0;i<n&&ord>0;i++){if(a[i]==a[i+1])continue;long long w=i+1,cnt=w*(a[i]-a[i+1]);if(ord>=cnt){long long t=(a[i]+a[i+1]+1)*(a[i]-a[i+1])/2%M;ans=(ans+w*t)%M;ord-=cnt;}else{long long q=ord/w,r=ord%w,t=(2*a[i]-q+1)*q/2%M;ans=(ans+w*t+r*(a[i]-q)%M)%M;ord=0;}}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'sell-diminishing-valued-colored-balls', title: 'Sell Diminishing-Valued Colored Balls',
    description: 'Maximize total value of selling orders balls where each color\'s next ball has value equal to its remaining count (mod 10^9+7).',
    inputFormat: 'Line 1: n. Line 2: inventory. Line 3: orders.', outputFormat: 'Single integer.', constraints: '1 <= inventory.length <= 10^5\n1 <= orders <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r*(a[i]-q)', '0'),
      java: rs.java.replace('+r*(a[i]-q)', ''),
      cpp: rs.cpp.replace('+(__int128)r*(a[i]-q)', ''),
      c: rs.c.replace('+r*(a[i]-q)%M', ''),
    },
    pairs: cases, makeCase: ([a, o]) => ({ input: `${a.length}\n${a.join(' ')}\n${o}\n`, output: solve(a, o) }),
    explanations: ['5+4+3+2 = 14.', '5+4+3+3+2+2 = 19.'],
  }));
}

// 8. semi-ordered-permutation
{
  const solve = (a) => {
    const n = a.length, p1 = a.indexOf(1), pn = a.indexOf(n);
    return String(p1 + (n - 1 - pn) - (p1 > pn ? 1 : 0));
  };
  const cases = [[2, 1, 4, 3], [2, 4, 1, 3], [1, 3, 4, 2, 5]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), a = Array.from({ length: n }, (_, k) => k + 1).sort(() => rnd(3) - 1);
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];i=a.index(1);j=a.index(n)\nprint(i+(n-1-j)-(1 if i>j else 0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),p1=0,pn=0;for(int i=0;i<n;i++){int x=sc.nextInt();if(x==1)p1=i;if(x==n)pn=i;}System.out.println(p1+(n-1-pn)-(p1>pn?1:0));}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,p1=0,pn=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(x==1)p1=i;if(x==n)pn=i;}cout<<p1+(n-1-pn)-(p1>pn?1:0)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,p1=0,pn=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x==1)p1=i;if(x==n)pn=i;}printf("%d\\n",p1+(n-1-pn)-(p1>pn?1:0));return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'semi-ordered-permutation', title: 'Semi-Ordered Permutation',
    description: 'Return minimum adjacent swaps to make permutation nums start with 1 and end with n.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= n <= 50',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-(1 if i>j else 0)', ''),
      java: rs.java.replace('-(p1>pn?1:0)', ''),
      cpp: rs.cpp.replace('-(p1>pn?1:0)', ''),
      c: rs.c.replace('-(p1>pn?1:0)', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 swaps.', '3 swaps.'],
  }));
}

// 9. separate-black-and-white-balls
{
  const solve = (s) => {
    let ones = 0n, ans = 0n;
    for (const c of s) if (c === '1') ones++; else ans += ones;
    return String(ans);
  };
  const cases = ['101', '100', '0111'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => '01'[rnd(2)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();o=a=0\nfor c in s:\n    if c=='1':o+=1\n    else:a+=o\nprint(a)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();long o=0,a=0;for(char c:s.toCharArray())if(c=='1')o++;else a+=o;System.out.println(a);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;long long o=0,a=0;for(char c:s)if(c=='1')o++;else a+=o;cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;long long o=0,a=0;for(int i=0;s[i];i++)if(s[i]=='1')o++;else a+=o;printf("%lld\\n",a);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'separate-black-and-white-balls', title: 'Separate Black and White Balls',
    description: 'Return minimum adjacent swaps to move all 0s to the left and all 1s to the right.',
    inputFormat: 'Binary string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a+=o', 'a+=1'),
      java: rs.java.replace('a+=o', 'a+=1'),
      cpp: rs.cpp.replace('a+=o', 'a+=1'),
      c: rs.c.replace('a+=o', 'a+=1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['101 -> 011 in 1 swap.', '100 -> 001 in 2 swaps.'],
  }));
}

// 10. set-intersection-size-at-least-two
{
  const solve = (ivs) => {
    const s = [...ivs].sort((a, b) => a[1] - b[1] || b[0] - a[0]);
    let p1 = -1, p2 = -1, ans = 0;
    for (const [l, r] of s) {
      if (l > p2) { ans += 2; p1 = r - 1; p2 = r; }
      else if (l > p1) { ans += 1; p1 = p2; p2 = r; }
    }
    return String(ans);
  };
  const cases = [[[1, 3], [3, 7], [8, 9]], [[1, 3], [1, 4], [2, 5], [3, 5]], [[1, 2], [2, 3], [2, 4], [4, 5]]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(6);
    cases.push(Array.from({ length: m }, () => { const a = rnd(20); return [a, a + 1 + rnd(10)]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];ivs=sorted(((d[2+2*i],d[3+2*i]) for i in range(m)),key=lambda x:(x[1],-x[0]))\np1=p2=-1;ans=0\nfor l,r in ivs:\n    if l>p2:ans+=2;p1,p2=r-1,r\n    elif l>p1:ans+=1;p1,p2=p2,r\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();sc.nextInt();int[][]ivs=new int[m][2];for(int i=0;i<m;i++){ivs[i][0]=sc.nextInt();ivs[i][1]=sc.nextInt();}Arrays.sort(ivs,(a,b)->a[1]!=b[1]?a[1]-b[1]:b[0]-a[0]);int p1=-1,p2=-1,ans=0;for(var iv:ivs){if(iv[0]>p2){ans+=2;p1=iv[1]-1;p2=iv[1];}else if(iv[0]>p1){ans++;p1=p2;p2=iv[1];}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,c;if(!(cin>>m>>c))return 0;vector<pair<int,int>>ivs(m);for(int i=0;i<m;i++)cin>>ivs[i].first>>ivs[i].second;sort(ivs.begin(),ivs.end(),[](auto&a,auto&b){return a.second!=b.second?a.second<b.second:a.first>b.first;});int p1=-1,p2=-1,ans=0;for(auto&iv:ivs){if(iv.first>p2){ans+=2;p1=iv.second-1;p2=iv.second;}else if(iv.first>p1){ans++;p1=p2;p2=iv.second;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int l,r;}I;\nint cmp(const void*a,const void*b){const I*x=a,*y=b;return x->r!=y->r?x->r-y->r:y->l-x->l;}\nI ivs[3005];\nint main(void){int m,c;if(scanf("%d%d",&m,&c)!=2)return 0;for(int i=0;i<m;i++)scanf("%d%d",&ivs[i].l,&ivs[i].r);qsort(ivs,m,sizeof(I),cmp);int p1=-1,p2=-1,ans=0;for(int i=0;i<m;i++){if(ivs[i].l>p2){ans+=2;p1=ivs[i].r-1;p2=ivs[i].r;}else if(ivs[i].l>p1){ans++;p1=p2;p2=ivs[i].r;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'set-intersection-size-at-least-two', title: 'Set Intersection Size At Least Two',
    description: 'Return the minimum size of a set of integers that has at least 2 elements in every given interval [start, end].',
    inputFormat: 'Line 1: m 2. Next m lines: start end.', outputFormat: 'Single integer.', constraints: '1 <= intervals.length <= 3000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('l>p1', 'l>=p1'),
      java: rs.java.replace('iv[0]>p1', 'iv[0]>=p1'),
      cpp: rs.cpp.replace('iv.first>p1', 'iv.first>=p1'),
      c: rs.c.replace('ivs[i].l>p1', 'ivs[i].l>=p1'),
    },
    pairs: cases, makeCase: (ivs) => ({ input: `${ivs.length} 2\n${ivs.map(x => x.join(' ')).join('\n')}\n`, output: solve(ivs) }),
    explanations: ['[2,3,6,7,8] or size 5.', 'Size 3 suffices.'],
  }));
}

// 11. shifting-letters
{
  const solve = (s, sh) => {
    const n = s.length, out = Array(n);
    let acc = 0;
    for (let i = n - 1; i >= 0; i--) {
      acc = (acc + sh[i]) % 26;
      out[i] = String.fromCharCode(97 + ((s.charCodeAt(i) - 97 + acc) % 26));
    }
    return out.join('');
  };
  const cases = [['abc', [3, 5, 9]], ['aaa', [1, 2, 3]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => String.fromCharCode(97 + rnd(26))).join(''), Array.from({ length: n }, () => rnd(100))]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0];n=int(d[1]);sh=list(map(int,d[2:2+n]));o=['']*n;acc=0\nfor i in range(n-1,-1,-1):acc=(acc+sh[i])%26;o[i]=chr(97+(ord(s[i])-97+acc)%26)\nprint(''.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=sc.nextInt();long[]sh=new long[n];for(int i=0;i<n;i++)sh[i]=sc.nextLong();char[]o=s.toCharArray();long acc=0;for(int i=n-1;i>=0;i--){acc=(acc+sh[i])%26;o[i]=(char)('a'+(o[i]-'a'+acc)%26);}System.out.println(new String(o));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string s;int n;if(!(cin>>s>>n))return 0;vector<long long>sh(n);for(int i=0;i<n;i++)cin>>sh[i];long long acc=0;for(int i=n-1;i>=0;i--){acc=(acc+sh[i])%26;s[i]='a'+(s[i]-'a'+acc)%26;}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];long long sh[100005];\nint main(void){int n;if(scanf("%100000s%d",s,&n)!=2)return 0;for(int i=0;i<n;i++)scanf("%lld",sh+i);long long acc=0;for(int i=n-1;i>=0;i--){acc=(acc+sh[i])%26;s[i]='a'+(s[i]-'a'+acc)%26;}puts(s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'shifting-letters', title: 'Shifting Letters',
    description: 'Shift the first i+1 letters of s by shifts[i] for each i; return the final string.',
    inputFormat: 'Line 1: s. Line 2: n. Line 3: shifts.', outputFormat: 'Final string.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('acc=(acc+sh[i])%26', 'acc=sh[i]%26'),
      java: rs.java.replace('acc=(acc+sh[i])%26', 'acc=sh[i]%26'),
      cpp: rs.cpp.replace('acc=(acc+sh[i])%26', 'acc=sh[i]%26'),
      c: rs.c.replace('acc=(acc+sh[i])%26', 'acc=sh[i]%26'),
    },
    pairs: cases, makeCase: ([s, sh]) => ({ input: `${s}\n${sh.length}\n${sh.join(' ')}\n`, output: solve(s, sh) }),
    explanations: ['abc -> rpl.', 'aaa -> gfd.'],
  }));
}

// 12. shifting-letters-ii
{
  const solve = (s, shs) => {
    const n = s.length, d = Array(n + 1).fill(0);
    for (const [l, r, dir] of shs) {
      const v = dir === 1 ? 1 : -1;
      d[l] += v;
      d[r + 1] -= v;
    }
    let acc = 0, out = '';
    for (let i = 0; i < n; i++) {
      acc += d[i];
      const c = (((s.charCodeAt(i) - 97 + acc) % 26) + 26) % 26;
      out += String.fromCharCode(97 + c);
    }
    return out;
  };
  const cases = [['abc', [[0, 1, 0], [1, 2, 1], [0, 2, 1]]], ['dztz', [[0, 0, 0], [1, 1, 1]]]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(8), m = 1 + rnd(6);
    const s = Array.from({ length: n }, () => String.fromCharCode(97 + rnd(26))).join('');
    const shs = Array.from({ length: m }, () => { const l = rnd(n), r = l + rnd(n - l); return [l, r, rnd(2)]; });
    cases.push([s, shs]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0];n=len(s);m=int(d[1]);diff=[0]*(n+1);p=3\nfor _ in range(m):l,r,dr=int(d[p]),int(d[p+1]),int(d[p+2]);p+=3;v=1 if dr==1 else -1;diff[l]+=v;diff[r+1]-=v\nacc=0;o=[]\nfor i,c in enumerate(s):acc+=diff[i];o.append(chr(97+(ord(c)-97+acc)%26))\nprint(''.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length(),m=sc.nextInt();sc.nextInt();int[]d=new int[n+1];for(int i=0;i<m;i++){int l=sc.nextInt(),r=sc.nextInt(),v=sc.nextInt()==1?1:-1;d[l]+=v;d[r+1]-=v;}int acc=0;char[]o=s.toCharArray();for(int i=0;i<n;i++){acc+=d[i];o[i]=(char)('a'+((o[i]-'a'+acc)%26+26)%26);}System.out.println(new String(o));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string s;int m,c;if(!(cin>>s>>m>>c))return 0;int n=s.size();vector<int>d(n+1,0);for(int i=0;i<m;i++){int l,r,dr;cin>>l>>r>>dr;int v=dr==1?1:-1;d[l]+=v;d[r+1]-=v;}int acc=0;for(int i=0;i<n;i++){acc+=d[i];s[i]='a'+((s[i]-'a'+acc)%26+26)%26;}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[50005];int d[50005];\nint main(void){int m,c;if(scanf("%50000s%d%d",s,&m,&c)!=3)return 0;int n=strlen(s);for(int i=0;i<m;i++){int l,r,dr;scanf("%d%d%d",&l,&r,&dr);int v=dr==1?1:-1;d[l]+=v;d[r+1]-=v;}int acc=0;for(int i=0;i<n;i++){acc+=d[i];s[i]='a'+((s[i]-'a'+acc)%26+26)%26;}puts(s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'shifting-letters-ii', title: 'Shifting Letters II',
    description: 'Apply range shifts [start, end, direction] (1=forward, 0=backward) to s and return the final string.',
    inputFormat: 'Line 1: s. Line 2: m 3. Next m lines: start end dir.', outputFormat: 'Final string.', constraints: '1 <= s.length, m <= 5 * 10^4',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('diff[r+1]-=v', 'diff[r]-=v'),
      java: rs.java.replace('d[r+1]-=v', 'd[r]-=v'),
      cpp: rs.cpp.replace('d[r+1]-=v', 'd[r]-=v'),
      c: rs.c.replace('d[r+1]-=v', 'd[r]-=v'),
    },
    pairs: cases, makeCase: ([s, shs]) => ({ input: `${s}\n${shs.length} 3\n${shs.map(x => x.join(' ')).join('\n')}\n`, output: solve(s, shs) }),
    explanations: ['abc -> ace.', 'dztz -> catz.'],
  }));
}

// 13. shortest-and-lexicographically-smallest-beautiful-string
{
  const solve = (s, k) => {
    let best = '';
    for (let i = 0; i < s.length; i++) {
      let cnt = 0;
      for (let j = i; j < s.length; j++) {
        if (s[j] === '1') cnt++;
        if (cnt === k) {
          const sub = s.slice(i, j + 1);
          if (!best || sub.length < best.length || (sub.length === best.length && sub < best)) best = sub;
          break;
        }
      }
    }
    return best || 'NONE';
  };
  const cases = [['100011001', 3], ['1011', 2], ['000', 1], ['1101011', 3]];
  for (let i = 0; i < 17; i++) {
    const s = Array.from({ length: 4 + rnd(12) }, () => '01'[rnd(2)]).join('');
    cases.push([s, 1 + rnd(4)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns,k=d[0],int(d[1]);b=''\nfor i in range(len(s)):\n    c=0\n    for j in range(i,len(s)):\n        c+=s[j]=='1'\n        if c==k:\n            sub=s[i:j+1]\n            if not b or len(sub)<len(b) or (len(sub)==len(b) and sub<b):b=sub\n            break\nprint(b if b else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int k=sc.nextInt();String b="";for(int i=0;i<s.length();i++){int c=0;for(int j=i;j<s.length();j++){if(s.charAt(j)=='1')c++;if(c==k){String sub=s.substring(i,j+1);if(b.isEmpty()||sub.length()<b.length()||(sub.length()==b.length()&&sub.compareTo(b)<0))b=sub;break;}}}System.out.println(b.isEmpty()?"NONE":b);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,b;int k;if(!(cin>>s>>k))return 0;for(int i=0;i<(int)s.size();i++){int c=0;for(int j=i;j<(int)s.size();j++){if(s[j]=='1')c++;if(c==k){string sub=s.substr(i,j-i+1);if(b.empty()||sub.size()<b.size()||(sub.size()==b.size()&&sub<b))b=sub;break;}}}cout<<(b.empty()?"NONE":b)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[105],b[105];\nint main(void){int k;if(scanf("%104s%d",s,&k)!=2)return 0;int n=strlen(s),bl=0;for(int i=0;i<n;i++){int c=0;for(int j=i;j<n;j++){if(s[j]=='1')c++;if(c==k){int l=j-i+1;if(!bl||l<bl||(l==bl&&strncmp(s+i,b,l)<0)){memcpy(b,s+i,l);b[l]=0;bl=l;}break;}}}puts(bl?b:"NONE");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'shortest-and-lexicographically-smallest-beautiful-string', title: 'Shortest and Lexicographically Smallest Beautiful String',
    description: 'Return the shortest (and lexicographically smallest on tie) substring of binary string s containing exactly k 1s, or NONE.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Substring or NONE.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and sub<b', 'and False'),
      java: rs.java.replace('&&sub.compareTo(b)<0', '&&false'),
      cpp: rs.cpp.replace('&&sub<b', '&&false'),
      c: rs.c.replace('&&strncmp(s+i,b,l)<0', '&&0'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['11001 has length 5.', '11 has length 2.'],
  }));
}

// 14. shortest-impossible-sequence-of-rolls
{
  const solve = (rolls, k) => {
    const s = new Set();
    let ans = 1;
    for (const r of rolls) {
      s.add(r);
      if (s.size === k) { ans++; s.clear(); }
    }
    return String(ans);
  };
  const cases = [[[4, 2, 1, 2, 3, 3, 2, 4, 1], 4], [[1, 1, 2, 2], 2], [[1, 1, 3, 2, 2, 2, 3, 3], 4]];
  for (let i = 0; i < 17; i++) {
    const k = 2 + rnd(5), n = 3 + rnd(15);
    cases.push([Array.from({ length: n }, () => 1 + rnd(k)), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];k=d[1+d[0]];s=set();ans=1\nfor x in a:\n    s.add(x)\n    if len(s)==k:ans+=1;s.clear()\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt(),ans=1;Set<Integer>s=new HashSet<>();for(int x:a){s.add(x);if(s.size()==k){ans++;s.clear();}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k,ans=1;cin>>k;unordered_set<int>s;for(int x:a){s.insert(x);if((int)s.size()==k){ans++;s.clear();}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],seen[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k,ans=1,cnt=0;scanf("%d",&k);for(int i=0;i<n;i++){if(seen[a[i]]!=ans){seen[a[i]]=ans;cnt++;if(cnt==k){ans++;cnt=0;}}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'shortest-impossible-sequence-of-rolls', title: 'Shortest Impossible Sequence of Rolls',
    description: 'Return the length of the shortest sequence of k-sided die rolls that cannot be formed as a subsequence of rolls.',
    inputFormat: 'Line 1: n. Line 2: rolls. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= n, k <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans=1', 'ans=0'),
      java: rs.java.replace('ans=1', 'ans=0'),
      cpp: rs.cpp.replace('ans=1', 'ans=0'),
      c: rs.c.replace('ans=1', 'ans=2'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['All length-2 sequences exist, not length 3 -> 3.', 'Length-2 sequence [2,1] missing -> 2.'],
  }));
}

// 15. shortest-string-that-contains-three-strings
{
  const merge2 = (a, b) => {
    if (a.includes(b)) return a;
    for (let k = Math.min(a.length, b.length); k >= 0; k--) {
      if (a.endsWith(b.slice(0, k))) return a + b.slice(k);
    }
    return a + b;
  };
  const solve = (a, b, c) => {
    const perms = [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]];
    let best = '';
    for (const [x, y, z] of perms) {
      const s = merge2(merge2(x, y), z);
      if (!best || s.length < best.length || (s.length === best.length && s < best)) best = s;
    }
    return best;
  };
  const cases = [['abc', 'bca', 'aaa'], ['ab', 'ba', 'aba'], ['cab', 'a', 'b']];
  for (let i = 0; i < 17; i++) {
    cases.push(Array.from({ length: 3 }, () => Array.from({ length: 1 + rnd(5) }, () => 'abc'[rnd(3)]).join('')));
  }
  const rs = {
    python: `import sys,itertools\na,b,c=sys.stdin.read().split()\ndef m(x,y):\n    if y in x:return x\n    for k in range(min(len(x),len(y)),-1,-1):\n        if x.endswith(y[:k]):return x+y[k:]\n    return x+y\nbest=''\nfor x,y,z in itertools.permutations([a,b,c]):\n    s=m(m(x,y),z)\n    if not best or len(s)<len(best) or (len(s)==len(best) and s<best):best=s\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static String m(String x,String y){if(x.contains(y))return x;for(int k=Math.min(x.length(),y.length());k>=0;k--)if(x.endsWith(y.substring(0,k)))return x+y.substring(k);return x+y;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]s={sc.next(),sc.next(),sc.next()};String best="";int[][]p={{0,1,2},{0,2,1},{1,0,2},{1,2,0},{2,0,1},{2,1,0}};for(var q:p){String c=m(m(s[q[0]],s[q[1]]),s[q[2]]);if(best.isEmpty()||c.length()<best.length()||(c.length()==best.length()&&c.compareTo(best)<0))best=c;}System.out.println(best);}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nstring m(string x,string y){if(x.find(y)!=string::npos)return x;for(int k=min(x.size(),y.size());k>=0;k--)if(x.compare(x.size()-k,k,y,0,k)==0)return x+y.substr(k);return x+y;}\nint main(){string s[3];if(!(cin>>s[0]>>s[1]>>s[2]))return 0;int p[6][3]={{0,1,2},{0,2,1},{1,0,2},{1,2,0},{2,0,1},{2,1,0}};string best;for(auto&q:p){string c=m(m(s[q[0]],s[q[1]]),s[q[2]]);if(best.empty()||c.size()<best.size()||(c.size()==best.size()&&c<best))best=c;}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nvoid m(char*x,const char*y,char*out){if(strstr(x,y)){strcpy(out,x);return;}int lx=strlen(x),ly=strlen(y),mk=lx<ly?lx:ly;for(int k=mk;k>=0;k--)if(strncmp(x+lx-k,y,k)==0){strcpy(out,x);strcat(out,y+k);return;}}\nint main(void){char s[3][105],best[305]="",t1[205],t2[305];if(scanf("%104s%104s%104s",s[0],s[1],s[2])!=3)return 0;int p[6][3]={{0,1,2},{0,2,1},{1,0,2},{1,2,0},{2,0,1},{2,1,0}};for(int i=0;i<6;i++){m(s[p[i][0]],s[p[i][1]],t1);m(t1,s[p[i][2]],t2);int lb=strlen(best),lt=strlen(t2);if(!lb||lt<lb||(lt==lb&&strcmp(t2,best)<0))strcpy(best,t2);}puts(best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'shortest-string-that-contains-three-strings', title: 'Shortest String That Contains Three Strings',
    description: 'Return the shortest (and lexicographically smallest on tie) string containing a, b, and c as substrings.',
    inputFormat: '3 lines: a, b, c.', outputFormat: 'Resulting string.', constraints: '1 <= a.length, b.length, c.length <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if y in x:return x', 'if False:return x'),
      java: rs.java.replace('if(x.contains(y))return x;', 'if(false)return x;'),
      cpp: rs.cpp.replace('if(x.find(y)!=string::npos)return x;', 'if(false)return x;'),
      c: rs.c.replace('if(strstr(x,y)){strcpy(out,x);return;}', ''),
    },
    pairs: cases, makeCase: ([a, b, c]) => ({ input: `${a}\n${b}\n${c}\n`, output: solve(a, b, c) }),
    explanations: ['aaabca contains all three.', 'aba contains ab, ba, aba.'],
  }));
}

// 16. shortest-subarray-to-be-removed-to-make-array-sorted
{
  const solve = (a) => {
    const n = a.length;
    let r = n - 1;
    while (r > 0 && a[r - 1] <= a[r]) r--;
    let ans = r;
    for (let l = 0; l < n && (l === 0 || a[l - 1] <= a[l]); l++) {
      while (r < n && (r <= l || a[r] < a[l])) r++;
      ans = Math.min(ans, r - l - 1);
    }
    return String(ans);
  };
  const cases = [[1, 2, 3, 10, 4, 2, 3, 5], [5, 4, 3, 2, 1], [1, 2, 3], [1, 2, 2, 2, 3]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];r=n-1\nwhile r>0 and a[r-1]<=a[r]:r-=1\nans=r\nfor l in range(n):\n    if l>0 and a[l-1]>a[l]:break\n    while r<n and (r<=l or a[r]<a[l]):r+=1\n    ans=min(ans,r-l-1)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int r=n-1;while(r>0&&a[r-1]<=a[r])r--;int ans=r;for(int l=0;l<n&&(l==0||a[l-1]<=a[l]);l++){while(r<n&&(r<=l||a[r]<a[l]))r++;ans=Math.min(ans,r-l-1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int r=n-1;while(r>0&&a[r-1]<=a[r])r--;int ans=r;for(int l=0;l<n&&(l==0||a[l-1]<=a[l]);l++){while(r<n&&(r<=l||a[r]<a[l]))r++;ans=min(ans,r-l-1);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int r=n-1;while(r>0&&a[r-1]<=a[r])r--;int ans=r;for(int l=0;l<n&&(l==0||a[l-1]<=a[l]);l++){while(r<n&&(r<=l||a[r]<a[l]))r++;if(r-l-1<ans)ans=r-l-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'shortest-subarray-to-be-removed-to-make-array-sorted', title: 'Shortest Subarray to be Removed to Make Array Sorted',
    description: 'Remove the shortest contiguous subarray so the remaining array is non-decreasing; return its length.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[r-1]<=a[r]', 'a[r-1]<a[r]'),
      java: rs.java.replace('a[r-1]<=a[r]', 'a[r-1]<a[r]'),
      cpp: rs.cpp.replace('a[r-1]<=a[r]', 'a[r-1]<a[r]'),
      c: rs.c.replace('a[r-1]<=a[r]', 'a[r-1]<a[r]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Remove [10, 4, 2] -> length 3.', 'Remove 4 elements -> length 4.'],
  }));
}

// 17. shortest-subarray-with-sum-at-least-k
{
  const solve = (a, k) => {
    const n = a.length, p = Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) p[i + 1] = p[i] + a[i];
    const dq = [];
    let ans = n + 1;
    for (let i = 0; i <= n; i++) {
      while (dq.length && p[i] - p[dq[0]] >= k) ans = Math.min(ans, i - dq.shift());
      while (dq.length && p[i] <= p[dq[dq.length - 1]]) dq.pop();
      dq.push(i);
    }
    return String(ans > n ? -1 : ans);
  };
  const cases = [[[1], 1], [[1, 2], 4], [[2, -1, 2], 3], [[84, -37, 32, 40, 95], 167]];
  for (let i = 0; i < 16; i++) cases.push([Array.from({ length: 3 + rnd(8) }, () => rnd(21) - 8), 1 + rnd(25)]);
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];p=[0]*(n+1)\nfor i in range(n):p[i+1]=p[i]+a[i]\ndq=deque();ans=n+1\nfor i in range(n+1):\n    while dq and p[i]-p[dq[0]]>=k:ans=min(ans,i-dq.popleft())\n    while dq and p[i]<=p[dq[-1]]:dq.pop()\n    dq.append(i)\nprint(-1 if ans>n else ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]p=new long[n+1];for(int i=0;i<n;i++)p[i+1]=p[i]+sc.nextLong();long k=sc.nextLong();int[]dq=new int[n+1];int h=0,t=0,ans=n+1;for(int i=0;i<=n;i++){while(h<t&&p[i]-p[dq[h]]>=k)ans=Math.min(ans,i-dq[h++]);while(h<t&&p[i]<=p[dq[t-1]])t--;dq[t++]=i;}System.out.println(ans>n?-1:ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <deque>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>p(n+1,0);for(int i=0;i<n;i++){long long x;cin>>x;p[i+1]=p[i]+x;}long long k;cin>>k;deque<int>dq;int ans=n+1;for(int i=0;i<=n;i++){while(!dq.empty()&&p[i]-p[dq.front()]>=k){ans=min(ans,i-dq.front());dq.pop_front();}while(!dq.empty()&&p[i]<=p[dq.back()])dq.pop_back();dq.push_back(i);}cout<<(ans>n?-1:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long p[100005];int dq[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);p[i+1]=p[i]+x;}long long k;scanf("%lld",&k);int h=0,t=0,ans=n+1;for(int i=0;i<=n;i++){while(h<t&&p[i]-p[dq[h]]>=k){int l=i-dq[h++];if(l<ans)ans=l;}while(h<t&&p[i]<=p[dq[t-1]])t--;dq[t++]=i;}printf("%d\\n",ans>n?-1:ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'shortest-subarray-with-sum-at-least-k', title: 'Shortest Subarray with Sum at Least K',
    description: 'Return the length of the shortest non-empty subarray of nums (may include negatives) with sum >= k, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=k', '>k'),
      java: rs.java.replace('>=k', '>k'),
      cpp: rs.cpp.replace('>=k', '>k'),
      c: rs.c.replace('>=k', '>k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[1] has sum 1 -> length 1.', 'No subarray sums to 4 -> -1.'],
  }));
}

// 18. shortest-unsorted-continuous-subarray
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let l = 0, r = a.length - 1;
    while (l < a.length && a[l] === s[l]) l++;
    while (r > l && a[r] === s[r]) r--;
    return String(r - l + 1);
  };
  const cases = [[2, 6, 4, 8, 10, 9, 15], [1, 2, 3, 4], [1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);mx=-10**9;mn=10**9;r=-1;l=0\nfor i in range(n):\n    if a[i]<mx:r=i\n    else:mx=a[i]\n    if a[n-1-i]>mn:l=n-1-i\n    else:mn=a[n-1-i]\nprint(0 if r==-1 else r-l+1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int mx=Integer.MIN_VALUE,mn=Integer.MAX_VALUE,r=-1,l=0;for(int i=0;i<n;i++){if(a[i]<mx)r=i;else mx=a[i];if(a[n-1-i]>mn)l=n-1-i;else mn=a[n-1-i];}System.out.println(r==-1?0:r-l+1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int mx=-2e9,mn=2e9,r=-1,l=0;for(int i=0;i<n;i++){if(a[i]<mx)r=i;else mx=a[i];if(a[n-1-i]>mn)l=n-1-i;else mn=a[n-1-i];}cout<<(r==-1?0:r-l+1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int mx=-2000000000,mn=2000000000,r=-1,l=0;for(int i=0;i<n;i++){if(a[i]<mx)r=i;else mx=a[i];if(a[n-1-i]>mn)l=n-1-i;else mn=a[n-1-i];}printf("%d\\n",r==-1?0:r-l+1);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'shortest-unsorted-continuous-subarray', title: 'Shortest Unsorted Continuous Subarray',
    description: 'Return the length of the shortest continuous subarray such that sorting it sorts the whole array.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^4',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r-l+1', 'r-l'),
      java: rs.java.replace('r-l+1', 'r-l'),
      cpp: rs.cpp.replace('r-l+1', 'r-l'),
      c: rs.c.replace('r-l+1', 'r-l'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Sort [6, 4, 8, 10, 9] -> length 5.', 'Already sorted -> 0.'],
  }));
}

// 19. shortest-way-to-form-string
{
  const solve = (s, t) => {
    let i = 0, ans = 0;
    while (i < t.length) {
      const prev = i;
      for (let j = 0; j < s.length && i < t.length; j++) if (s[j] === t[i]) i++;
      if (i === prev) return '-1';
      ans++;
    }
    return String(ans);
  };
  const cases = [['abc', 'abcbc'], ['abc', 'acdbc'], ['xyz', 'xzyxz']];
  for (let i = 0; i < 17; i++) {
    const s = Array.from({ length: 3 + rnd(5) }, () => 'abcd'[rnd(4)]).join('');
    const t = Array.from({ length: 3 + rnd(8) }, () => 'abcd'[rnd(4)]).join('');
    cases.push([s, t]);
  }
  const rs = {
    python: `import sys\ns,t=sys.stdin.read().split();i=ans=0\nwhile i<len(t):\n    p=i\n    for c in s:\n        if i<len(t) and c==t[i]:i+=1\n    if i==p:print(-1);sys.exit(0)\n    ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),t=sc.next();int i=0,ans=0;while(i<t.length()){int p=i;for(int j=0;j<s.length()&&i<t.length();j++)if(s.charAt(j)==t.charAt(i))i++;if(i==p){System.out.println(-1);return;}ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,t;if(!(cin>>s>>t))return 0;int i=0,ans=0;while(i<(int)t.size()){int p=i;for(int j=0;j<(int)s.size()&&i<(int)t.size();j++)if(s[j]==t[i])i++;if(i==p){cout<<-1<<"\\n";return 0;}ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[1005],t[1005];\nint main(void){if(scanf("%1000s%1000s",s,t)!=2)return 0;int i=0,ans=0;while(t[i]){int p=i;for(int j=0;s[j]&&t[i];j++)if(s[j]==t[i])i++;if(i==p){puts("-1");return 0;}ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'shortest-way-to-form-string', title: 'Shortest Way to Form String',
    description: 'Return the minimum number of subsequences of source whose concatenation equals target, or -1 if impossible.',
    inputFormat: 'Line 1: source. Line 2: target.', outputFormat: 'Single integer.', constraints: '1 <= source.length, target.length <= 1000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans+=1', 'ans+=2'),
      java: rs.java.replace('ans++;', 'ans+=2;'),
      cpp: rs.cpp.replace('ans++;', 'ans+=2;'),
      c: rs.c.replace('ans++;', 'ans+=2;'),
    },
    pairs: cases, makeCase: ([s, t]) => ({ input: `${s}\n${t}\n`, output: solve(s, t) }),
    explanations: ['abc + bc -> 2.', 'd is not in abc -> -1.'],
  }));
}

// 20. single-threaded-cpu
{
  const solve = (ts) => {
    const n = ts.length, idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => ts[a][0] - ts[b][0]);
    const avail = [], out = [];
    let t = 0, p = 0;
    while (out.length < n) {
      if (!avail.length && p < n && t < ts[idx[p]][0]) t = ts[idx[p]][0];
      while (p < n && ts[idx[p]][0] <= t) { avail.push(idx[p]); p++; }
      avail.sort((a, b) => ts[a][1] - ts[b][1] || a - b);
      const cur = avail.shift();
      t += ts[cur][1];
      out.push(cur);
    }
    return out.join(' ');
  };
  const cases = [[[1, 2], [2, 4], [3, 2], [4, 1]], [[7, 10], [7, 12], [7, 5], [7, 4], [7, 2]]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(6) }, () => [1 + rnd(15), 1 + rnd(10)]));
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];ts=[(d[2+2*i],d[3+2*i],i) for i in range(n)];ts.sort()\nh=[];t=p=0;o=[]\nwhile len(o)<n:\n    if not h and p<n and t<ts[p][0]:t=ts[p][0]\n    while p<n and ts[p][0]<=t:heapq.heappush(h,(ts[p][1],ts[p][2]));p+=1\n    pt,idx=heapq.heappop(h);t+=pt;o.append(str(idx))\nprint(' '.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]ts=new int[n][3];for(int i=0;i<n;i++){ts[i][0]=sc.nextInt();ts[i][1]=sc.nextInt();ts[i][2]=i;}Arrays.sort(ts,Comparator.comparingInt(a->a[0]));PriorityQueue<int[]>pq=new PriorityQueue<>((a,b)->a[1]!=b[1]?a[1]-b[1]:a[2]-b[2]);long t=0;int p=0;StringBuilder sb=new StringBuilder();for(int k=0;k<n;k++){if(pq.isEmpty()&&p<n&&t<ts[p][0])t=ts[p][0];while(p<n&&ts[p][0]<=t)pq.add(ts[p++]);var cur=pq.poll();t+=cur[1];if(k>0)sb.append(' ');sb.append(cur[2]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <array>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<array<int,3>>ts(n);for(int i=0;i<n;i++){cin>>ts[i][0]>>ts[i][1];ts[i][2]=i;}sort(ts.begin(),ts.end());priority_queue<pair<int,int>,vector<pair<int,int>>,greater<>>pq;long long t=0;int p=0;for(int k=0;k<n;k++){if(pq.empty()&&p<n&&t<ts[p][0])t=ts[p][0];while(p<n&&ts[p][0]<=t){pq.push({ts[p][1],ts[p][2]});p++;}auto[pt,idx]=pq.top();pq.pop();t+=pt;if(k)cout<<' ';cout<<idx;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int e,p,i;}T;\nint cmp(const void*a,const void*b){return ((T*)a)->e-((T*)b)->e;}\nT ts[100005],hp[100005];\nint lessT(T a,T b){return a.p!=b.p?a.p<b.p:a.i<b.i;}\nvoid push(int*sz,T v){int i=(*sz)++;while(i>0){int p=(i-1)/2;if(!lessT(v,hp[p]))break;hp[i]=hp[p];i=p;}hp[i]=v;}\nT pop(int*sz){T r=hp[0],v=hp[--(*sz)];int i=0;while(2*i+1<*sz){int c=2*i+1;if(c+1<*sz&&lessT(hp[c+1],hp[c]))c++;if(!lessT(hp[c],v))break;hp[i]=hp[c];i=c;}hp[i]=v;return r;}\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){scanf("%d%d",&ts[i].e,&ts[i].p);ts[i].i=i;}qsort(ts,n,sizeof(T),cmp);long long t=0;int p=0,sz=0;for(int k=0;k<n;k++){if(!sz&&p<n&&t<ts[p].e)t=ts[p].e;while(p<n&&ts[p].e<=t)push(&sz,ts[p++]);T cur=pop(&sz);t+=cur.p;if(k)putchar(32);printf("%d",cur.i);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'single-threaded-cpu', title: 'Single-Threaded CPU',
    description: 'Return the order in which a single-threaded CPU processes tasks [enqueueTime, processingTime] picking shortest processing time (ties by smallest index).',
    inputFormat: 'Line 1: n 2. Next n lines: enqueueTime processingTime.', outputFormat: 'n space-separated indices.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ts[p][1],ts[p][2]', 'ts[p][2],ts[p][1]'),
      java: rs.java.replace('a[1]!=b[1]?a[1]-b[1]:a[2]-b[2]', 'a[2]-b[2]'),
      cpp: rs.cpp.replace('ts[p][1],ts[p][2]', 'ts[p][2],ts[p][1]'),
      c: rs.c.replace('a.p!=b.p?a.p<b.p:a.i<b.i', 'a.i<b.i'),
    },
    pairs: cases, makeCase: (ts) => ({ input: `${ts.length} 2\n${ts.map(x => x.join(' ')).join('\n')}\n`, output: solve(ts) }),
    explanations: ['Order: 0, 2, 3, 1.', 'All arrive at 7 -> shortest first: 4, 3, 2, 0, 1.'],
  }));
}

// 21. sliding-subarray-beauty
{
  const solve = (a, k, x) => {
    const cnt = Array(101).fill(0), out = [];
    for (let i = 0; i < a.length; i++) {
      cnt[a[i] + 50]++;
      if (i >= k) cnt[a[i - k] + 50]--;
      if (i >= k - 1) {
        let c = 0, b = 0;
        for (let v = 0; v < 50; v++) {
          c += cnt[v];
          if (c >= x) { b = v - 50; break; }
        }
        out.push(b);
      }
    }
    return out.join(' ');
  };
  const cases = [[[1, -1, -3, -2, 3], 3, 2], [[-1, -2, -3, -4, -5], 2, 2], [[-3, 1, 2, -3, 0, -3], 2, 1]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(10), k = 1 + rnd(n), x = 1 + rnd(k);
    cases.push([Array.from({ length: n }, () => rnd(21) - 12), k, x]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k,x=d[1+n],d[2+n];cnt=[0]*101;o=[]\nfor i,v in enumerate(a):\n    cnt[v+50]+=1\n    if i>=k:cnt[a[i-k]+50]-=1\n    if i>=k-1:\n        c=b=0\n        for j in range(50):\n            c+=cnt[j]\n            if c>=x:b=j-50;break\n        o.append(str(b))\nprint(' '.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt(),x=sc.nextInt();int[]cnt=new int[101];StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){cnt[a[i]+50]++;if(i>=k)cnt[a[i-k]+50]--;if(i>=k-1){int c=0,b=0;for(int j=0;j<50;j++){c+=cnt[j];if(c>=x){b=j-50;break;}}if(i>k-1)sb.append(' ');sb.append(b);}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k,x,cnt[101]={};cin>>k>>x;for(int i=0;i<n;i++){cnt[a[i]+50]++;if(i>=k)cnt[a[i-k]+50]--;if(i>=k-1){int c=0,b=0;for(int j=0;j<50;j++){c+=cnt[j];if(c>=x){b=j-50;break;}}if(i>k-1)cout<<' ';cout<<b;}}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],cnt[101];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k,x;scanf("%d%d",&k,&x);for(int i=0;i<n;i++){cnt[a[i]+50]++;if(i>=k)cnt[a[i-k]+50]--;if(i>=k-1){int c=0,b=0;for(int j=0;j<50;j++){c+=cnt[j];if(c>=x){b=j-50;break;}}if(i>k-1)putchar(32);printf("%d",b);}}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'sliding-subarray-beauty', title: 'Sliding Subarray Beauty',
    description: 'For each subarray of size k, output its x-th smallest integer if negative, else 0.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k. Line 4: x.', outputFormat: 'n-k+1 space-separated integers.', constraints: '1 <= k <= n <= 10^5\n-50 <= nums[i] <= 50',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(50)', 'range(101)'),
      java: rs.java.replace('j<50', 'j<101'),
      cpp: rs.cpp.replace('j<50', 'j<101'),
      c: rs.c.replace('j<50', 'j<101'),
    },
    pairs: cases, makeCase: ([a, k, x]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n${x}\n`, output: solve(a, k, x) }),
    explanations: ['2nd smallest negatives: -1, -2, -2.', 'All negative -> -2, -3, -4, -5.'],
  }));
}

// 22. sliding-window-median
{
  const solve = (a, k) => {
    const out = [];
    for (let i = 0; i + k <= a.length; i++) {
      const w = a.slice(i, i + k).sort((x, y) => x - y);
      const med = k % 2 === 1 ? w[(k - 1) / 2] : (w[k / 2 - 1] + w[k / 2]) / 2;
      out.push(Number.isInteger(med) ? `${med}.00000` : med.toFixed(5));
    }
    return out.join(' ');
  };
  const cases = [[[1, 3, -1, -3, 5, 3, 6, 7], 3], [[1, 2, 3, 4, 2, 3, 1, 4, 2], 3], [[1, 4, 2, 3], 4]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(10), k = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => rnd(40) - 20), k]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];w=sorted(a[:k]);o=[]\nfor i in range(k,n+1):\n    m=w[k//2] if k%2 else (w[k//2-1]+w[k//2])/2\n    o.append(f"{m:.5f}")\n    if i<n:w.pop(bisect.bisect_left(w,a[i-k]));bisect.insort(w,a[i])\nprint(' '.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int lb(List<Integer>w,int x){int l=0,r=w.size();while(l<r){int m=(l+r)/2;if(w.get(m)<x)l=m+1;else r=m;}return l;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();List<Integer>w=new ArrayList<>();for(int i=0;i<k;i++)w.add(a[i]);Collections.sort(w);StringBuilder sb=new StringBuilder();for(int i=k;i<=n;i++){double m=(k%2==1)?w.get(k/2):((double)w.get(k/2-1)+w.get(k/2))/2.0;if(i>k)sb.append(' ');sb.append(String.format(Locale.US,"%.5f",m));if(i<n){w.remove(lb(w,a[i-k]));int p=lb(w,a[i]);w.add(p,a[i]);}}System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <iomanip>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;vector<long long>w(a.begin(),a.begin()+k);sort(w.begin(),w.end());cout<<fixed<<setprecision(5);for(int i=k;i<=n;i++){double m=(k%2)?w[k/2]:(w[k/2-1]+w[k/2])/2.0;if(i>k)cout<<' ';cout<<m;if(i<n){w.erase(lower_bound(w.begin(),w.end(),a[i-k]));w.insert(lower_bound(w.begin(),w.end(),a[i]),a[i]);}}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005],w[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d>0?1:(d<0?-1:0);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);int k;scanf("%d",&k);for(int i=0;i<k;i++)w[i]=a[i];qsort(w,k,sizeof(long long),cmp);for(int i=k;i<=n;i++){double m=(k%2)?(double)w[k/2]:(w[k/2-1]+w[k/2])/2.0;if(i>k)putchar(32);printf("%.5f",m);if(i<n){long long rm=a[i-k],ad=a[i];int p=0;while(w[p]!=rm)p++;for(int j=p;j+1<k;j++)w[j]=w[j+1];int q=k-1;while(q>0&&w[q-1]>ad){w[q]=w[q-1];q--;}w[q]=ad;}}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'sliding-window-median', title: 'Sliding Window Median',
    description: 'Return the median of each sliding window of size k in nums, formatted to 5 decimal places.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'n-k+1 space-separated floats (%.5f).', constraints: '1 <= k <= n <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('/2', '//2'),
      java: rs.java.replace('((double)w.get(k/2-1)+w.get(k/2))/2.0', '(w.get(k/2-1)+w.get(k/2))/2'),
      cpp: rs.cpp.replace('2.0', '2'),
      c: rs.c.replace('2.0', '2'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Window medians formatted to 5 decimal places.', 'Even window size averages two middle values.'],
  }));
}

// 23. smallest-k-length-subsequence-with-occurrences-of-a-letter
{
  const solve = (s, k, ch, rep) => {
    let rem = 0;
    for (const c of s) if (c === ch) rem++;
    const st = [];
    let need = rep;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      while (st.length && st[st.length - 1] > c && st.length + (s.length - i) > k) {
        if (st[st.length - 1] === ch && rem <= need) break;
        if (st.pop() === ch) need++;
      }
      if (st.length < k) {
        if (c === ch) { st.push(c); need--; }
        else if (k - st.length > need) st.push(c);
      }
      if (c === ch) rem--;
    }
    return st.join('');
  };
  const cases = [['leet', 3, 'e', 1], ['leetcode', 4, 'e', 2], ['bb', 2, 'b', 2]];
  for (let i = 0; i < 17; i++) {
    const n = 4 + rnd(10), s = Array.from({ length: n }, () => 'abcd'[rnd(4)]).join('');
    const ch = 'abcd'[rnd(4)];
    const cnt = s.split('').filter(x => x === ch).length;
    const k = 1 + rnd(n), rep = Math.min(k, cnt);
    cases.push([s, k, ch, rep]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns,k,ch,rep=d[0],int(d[1]),d[2],int(d[3])\nrem=s.count(ch);st=[];n=len(s)\nfor i,c in enumerate(s):\n    while st and st[-1]>c and len(st)+n-i>k:\n        if st[-1]==ch and rem<=rep:break\n        if st.pop()==ch:rep+=1\n    if len(st)<k:\n        if c==ch:st.append(c);rep-=1\n        elif k-len(st)>rep:st.append(c)\n    if c==ch:rem-=1\nprint(''.join(st))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int k=sc.nextInt();char ch=sc.next().charAt(0);int rep=sc.nextInt(),rem=0,n=s.length();for(char c:s.toCharArray())if(c==ch)rem++;StringBuilder st=new StringBuilder();for(int i=0;i<n;i++){char c=s.charAt(i);while(st.length()>0&&st.charAt(st.length()-1)>c&&st.length()+n-i>k){if(st.charAt(st.length()-1)==ch&&rem<=rep)break;if(st.charAt(st.length()-1)==ch)rep++;st.deleteCharAt(st.length()-1);}if(st.length()<k){if(c==ch){st.append(c);rep--;}else if(k-st.length()>rep)st.append(c);}if(c==ch)rem--;}System.out.println(st);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,st;int k,rep,rem=0;char ch;if(!(cin>>s>>k>>ch>>rep))return 0;int n=s.size();for(char c:s)if(c==ch)rem++;for(int i=0;i<n;i++){char c=s[i];while(!st.empty()&&st.back()>c&&(int)st.size()+n-i>k){if(st.back()==ch&&rem<=rep)break;if(st.back()==ch)rep++;st.pop_back();}if((int)st.size()<k){if(c==ch){st.push_back(c);rep--;}else if(k-(int)st.size()>rep)st.push_back(c);}if(c==ch)rem--;}cout<<st<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[50005],st[50005];\nint main(void){int k,rep,rem=0;char chs[4];if(scanf("%50000s%d%3s%d",s,&k,chs,&rep)!=4)return 0;char ch=chs[0];int n=strlen(s),top=0;for(int i=0;i<n;i++)if(s[i]==ch)rem++;for(int i=0;i<n;i++){char c=s[i];while(top&&st[top-1]>c&&top+n-i>k){if(st[top-1]==ch&&rem<=rep)break;if(st[--top]==ch)rep++;}if(top<k){if(c==ch){st[top++]=c;rep--;}else if(k-top>rep)st[top++]=c;}if(c==ch)rem--;}st[top]=0;puts(st);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'smallest-k-length-subsequence-with-occurrences-of-a-letter', title: 'Smallest K-Length Subsequence With Occurrences of a Letter',
    description: 'Return the lexicographically smallest subsequence of s of length k containing letter at least repetition times.',
    inputFormat: 'Line 1: s. Line 2: k. Line 3: letter. Line 4: repetition.', outputFormat: 'Resulting string.', constraints: '1 <= repetition <= k <= s.length <= 5 * 10^4',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k-len(st)>rep', 'True'),
      java: rs.java.replace('k-st.length()>rep', 'true'),
      cpp: rs.cpp.replace('k-(int)st.size()>rep', 'true'),
      c: rs.c.replace('k-top>rep', '1'),
    },
    pairs: cases, makeCase: ([s, k, ch, rep]) => ({ input: `${s}\n${k}\n${ch}\n${rep}\n`, output: solve(s, k, ch, rep) }),
    explanations: ['eet.', 'ecde.'],
  }));
}

// 24. smallest-missing-integer-greater-than-sequential-prefix-sum
{
  const solve = (a) => {
    let s = a[0];
    for (let i = 1; i < a.length && a[i] === a[i - 1] + 1; i++) s += a[i];
    const set = new Set(a);
    while (set.has(s)) s++;
    return String(s);
  };
  const cases = [[1, 2, 3, 2, 5], [3, 4, 5, 1, 12, 14, 13], [1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(12)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];s=a[0]\nfor i in range(1,len(a)):\n    if a[i]==a[i-1]+1:s+=a[i]\n    else:break\nst=set(a)\nwhile s in st:s+=1\nprint(s)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];Set<Integer>st=new HashSet<>();for(int i=0;i<n;i++){a[i]=sc.nextInt();st.add(a[i]);}int s=a[0];for(int i=1;i<n&&a[i]==a[i-1]+1;i++)s+=a[i];while(st.contains(s))s++;System.out.println(s);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);unordered_set<int>st;for(int i=0;i<n;i++){cin>>a[i];st.insert(a[i]);}int s=a[0];for(int i=1;i<n&&a[i]==a[i-1]+1;i++)s+=a[i];while(st.count(s))s++;cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[55],pres[3000];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);pres[a[i]]=1;}int s=a[0];for(int i=1;i<n&&a[i]==a[i-1]+1;i++)s+=a[i];while(s<3000&&pres[s])s++;printf("%d\\n",s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'smallest-missing-integer-greater-than-sequential-prefix-sum', title: 'Smallest Missing Integer Greater Than Sequential Prefix Sum',
    description: 'Find the smallest integer >= sum(longest sequential prefix) that is missing from nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 50\n1 <= nums[i] <= 50',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('while s in st:s+=1', ''),
      java: rs.java.replace('while(st.contains(s))s++;', ''),
      cpp: rs.cpp.replace('while(st.count(s))s++;', ''),
      c: rs.c.replace('while(s<3000&&pres[s])s++;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Sequential prefix [1,2,3] sums to 6 -> 6.', 'Sequential prefix [3,4,5] sums to 12, 12..14 present -> 15.'],
  }));
}

// 25. smallest-missing-non-negative-integer-after-operations
{
  const solve = (a, v) => {
    const cnt = Array(v).fill(0);
    for (const x of a) cnt[((x % v) + v) % v]++;
    let m = 0;
    while (cnt[m % v] > 0) { cnt[m % v]--; m++; }
    return String(m);
  };
  const cases = [[[1, -10, 7, 13, 6, 8], 5], [[1, -10, 7, 13, 6, 8], 7], [[0, 1, 2], 3]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => rnd(21) - 10), 1 + rnd(6)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];v=d[1+d[0]];cnt=[0]*v\nfor x in a:cnt[x%v]+=1\nm=0\nwhile cnt[m%v]>0:cnt[m%v]-=1;m+=1\nprint(m)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int v=sc.nextInt();int[]cnt=new int[v];for(int x:a)cnt[((x%v)+v)%v]++;int m=0;while(cnt[m%v]>0){cnt[m%v]--;m++;}System.out.println(m);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int v;cin>>v;vector<int>cnt(v,0);for(int x:a)cnt[((x%v)+v)%v]++;int m=0;while(cnt[m%v]>0){cnt[m%v]--;m++;}cout<<m<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],cnt[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int v;scanf("%d",&v);for(int i=0;i<n;i++)cnt[((a[i]%v)+v)%v]++;int m=0;while(cnt[m%v]>0){cnt[m%v]--;m++;}printf("%d\\n",m);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16E.push(buildIntSpec({
    slug: 'smallest-missing-non-negative-integer-after-operations', title: 'Smallest Missing Non-negative Integer After Operations',
    description: 'Add or subtract value any number of times to elements of nums to maximize the MEX (smallest missing non-negative integer).',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: value.', outputFormat: 'Single integer.', constraints: '1 <= nums.length, value <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cnt[m%v]-=1;', ''),
      java: rs.java.replace('cnt[m%v]--;', ''),
      cpp: rs.cpp.replace('cnt[m%v]--;', ''),
      c: rs.c.replace('cnt[m%v]--;', ''),
    },
    pairs: cases, makeCase: ([a, v]) => ({ input: `${a.length}\n${a.join(' ')}\n${v}\n`, output: solve(a, v) }),
    explanations: ['Can form 0, 1, 2, 3 -> MEX = 4.', 'Can form 0, 1 -> MEX = 2.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch16E };
