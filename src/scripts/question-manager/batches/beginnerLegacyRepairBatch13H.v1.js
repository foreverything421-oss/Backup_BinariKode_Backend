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
    originReference: `batches/beginnerLegacyRepairBatch13H.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13H.v1.js#${slug}`,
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

let seed = 13082026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13H = [];

// 1. element-appearing-more-than-25-in-sorted-array
{
  const solve = (a) => {
    const n = a.length, q = Math.floor(n / 4);
    for (let i = 0; i + q < n; i++) if (a[i] === a[i + q]) return String(a[i]);
    return String(a[0]);
  };
  const cases = [[1, 2, 2, 6, 6, 6, 6, 7, 10], [1, 1], [5]];
  for (let i = 0; i < 17; i++) {
    const n = 4 + rnd(15), v = rnd(20), c = Math.floor(n / 4) + 1;
    const a = Array.from({ length: n - c }, () => { let x = rnd(20); return x === v ? x + 1 : x; });
    for (let k = 0; k < c; k++) a.push(v);
    a.sort((x, y) => x - y);
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];q=n//4\nfor i in range(n-q):\n    if a[i]==a[i+q]:print(a[i]);break\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),q=n/4;int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();for(int i=0;i<n-q;i++)if(a[i]==a[i+q]){System.out.println(a[i]);return;}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int q=n/4;for(int i=0;i<n-q;i++)if(a[i]==a[i+q]){cout<<a[i]<<"\\n";return 0;}return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int q=n/4;for(int i=0;i<n-q;i++)if(a[i]==a[i+q]){printf("%d\\n",a[i]);return 0;}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'element-appearing-more-than-25-in-sorted-array', title: 'Element Appearing More Than 25% In Sorted Array',
    description: 'Given a non-decreasing integer array with exactly one integer occurring more than 25% of the time, return that integer.',
    inputFormat: 'Line 1: n. Line 2: sorted array arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 10^4\n0 <= arr[i] <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('q=n//4', 'q=n//2'),
      java: rs.java.replace('q=n/4', 'q=n/2'),
      cpp: rs.cpp.replace('q=n/4', 'q=n/2'),
      c: rs.c.replace('q=n/4', 'q=n/2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['6 appears 4 times out of 9 (> 25%).', '1 appears 100% of the time.'],
  }));
}

// 2. elements-in-array-after-removing-and-replacing-elements
{
  const solve = (a, qs) => {
    const n = a.length;
    return qs.map(([t, idx]) => {
      const m = t % (2 * n);
      if (m < n) return idx < n - m ? a[m + idx] : -1;
      const len = m - n;
      return idx < len ? a[idx] : -1;
    }).join(' ');
  };
  const cases = [
    [[0, 1, 2], [[0, 2], [2, 0], [3, 2], [5, 0]]],
    [[2], [[0, 0], [1, 0], [2, 0], [3, 0]]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(6), a = Array.from({ length: n }, () => rnd(20));
    const qs = Array.from({ length: 4 }, () => [rnd(25), rnd(n)]);
    cases.push([a, qs]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];q=d[1+n];out=[]\nfor i in range(q):\n    t,idx=d[3+n+2*i],d[4+n+2*i];m=t%(2*n)\n    if m<n:out.append(str(a[m+idx] if idx<n-m else -1))\n    else:out.append(str(a[idx] if idx<m-n else -1))\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int q=sc.nextInt();sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int t=sc.nextInt(),idx=sc.nextInt(),m=t%(2*n),v=-1;if(m<n){if(idx<n-m)v=a[m+idx];}else{if(idx<m-n)v=a[idx];}if(i>0)sb.append(' ');sb.append(v);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int q,c;cin>>q>>c;for(int i=0;i<q;i++){int t,idx;cin>>t>>idx;int m=t%(2*n),v=-1;if(m<n){if(idx<n-m)v=a[m+idx];}else{if(idx<m-n)v=a[idx];}if(i)cout<<' ';cout<<v;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int q,c;scanf("%d%d",&q,&c);for(int i=0;i<q;i++){int t,idx;scanf("%d%d",&t,&idx);int m=t%(2*n),v=-1;if(m<n){if(idx<n-m)v=a[m+idx];}else{if(idx<m-n)v=a[idx];}if(i)putchar(32);printf("%d",v);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'elements-in-array-after-removing-and-replacing-elements', title: 'Elements in Array After Removing and Replacing Elements',
    description: 'Each minute removes leftmost element until empty, then restores elements one by one. Answer queries [time, index] (-1 if out of bounds).',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: q 2. Next q lines: time index.', outputFormat: 'q space-separated integers.', constraints: '1 <= nums.length <= 100\n1 <= queries.length <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficulty: 'Medium', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('m=t%(2*n)', 'm=t%n'),
      java: rs.java.replace('m=t%(2*n)', 'm=t%n'),
      cpp: rs.cpp.replace('m=t%(2*n)', 'm=t%n'),
      c: rs.c.replace('m=t%(2*n)', 'm=t%n'),
    },
    pairs: cases, makeCase: ([a, qs]) => ({ input: `${a.length}\n${a.join(' ')}\n${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`, output: solve(a, qs) }),
    explanations: ['Cycle period is 2n.', 'Single element cycles every 2 minutes.'],
  }));
}

// 3. encode-number
{
  const solve = (num) => (num + 1).toString(2).slice(1);
  const cases = [23, 107, 1, 2, 3, 7, 8];
  for (let i = 0; i < 13; i++) cases.push(1 + rnd(5000));
  const rs = {
    python: `import sys\nprint(bin(int(sys.stdin.read().strip())+1)[3:])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();System.out.println(Integer.toBinaryString(n+1).substring(1));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;n++;string s;while(n>1){s.push_back('0'+(n&1));n>>=1;}reverse(s.begin(),s.end());cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;n++;char b[40];int k=0;while(n>1){b[k++]='0'+(n&1);n>>=1;}for(int i=k-1;i>=0;i--)putchar(b[i]);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'encode-number', title: 'Encode Number',
    description: 'Given a positive integer num, return its binary encoding equal to binary(num + 1) without the leading 1.',
    inputFormat: 'Single integer num.', outputFormat: 'Binary string.', constraints: '1 <= num <= 10^9',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficulty: 'Medium', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('[3:]', '[2:]'),
      java: rs.java.replace('.substring(1)', ''),
      cpp: rs.cpp.replace('n>1', 'n>0'),
      c: rs.c.replace('n>1', 'n>0'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['23 + 1 = 24 = 11000_2 -> 1000.', '107 + 1 = 108 = 1101100_2 -> 101100.'],
  }));
}

// 4. equal-rational-numbers
{
  const parseRat = (s) => {
    const i = s.indexOf('(');
    if (i === -1) return Number(s);
    const base = s.slice(0, i), rep = s.slice(i + 1, -1);
    return Number(base + rep.repeat(20).slice(0, 20));
  };
  const solve = (s, t) => (Math.abs(parseRat(s) - parseRat(t)) < 1e-12 ? 'true' : 'false');
  const cases = [
    ['0.(52)', '0.5(25)'],
    ['0.1666(6)', '0.166(66)'],
    ['0.9(9)', '1.'],
    ['0.(0)', '0'],
    ['1.2(3)', '1.23(4)'],
    ['0.(9)', '0.99'],
  ];
  for (let i = 0; i < 14; i++) {
    const a = rnd(5), b = rnd(10), c = rnd(10);
    if (i % 2 === 0) cases.push([`${a}.${b}(${c}${b})`, `${a}.(${b}${c})`]);
    else cases.push([`${a}.(${b})`, `${a}.${(b + 1) % 10}`]);
  }
  const rs = {
    python: `import sys\ndef f(s):\n    if '(' not in s:return float(s)\n    i=s.index('(');return float(s[:i]+s[i+1:-1]*20)\na,b=sys.stdin.read().split()\nprint('true' if abs(f(a)-f(b))<1e-12 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static double f(String s){int i=s.indexOf('(');if(i<0)return Double.parseDouble(s);String r=s.substring(i+1,s.length()-1),t=s.substring(0,i);for(int k=0;k<20;k++)t+=r;return Double.parseDouble(t);}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(Math.abs(f(sc.next())-f(sc.next()))<1e-12?"true":"false");}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <cmath>\nusing namespace std;\ndouble f(string s){auto i=s.find('(');if(i==string::npos)return stod(s);string r=s.substr(i+1,s.size()-i-2),t=s.substr(0,i);for(int k=0;k<20;k++)t+=r;return stod(t);}\nint main(){string a,b;if(!(cin>>a>>b))return 0;cout<<(fabs(f(a)-f(b))<1e-12?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <math.h>\ndouble f(const char*s){const char*p=strchr(s,'(');if(!p)return strtod(s,NULL);char buf[256];int pre=p-s;memcpy(buf,s,pre);buf[pre]=0;char rep[32];int rl=strlen(p+1)-1;memcpy(rep,p+1,rl);rep[rl]=0;for(int k=0;k<18;k++)strcat(buf,rep);return strtod(buf,NULL);}\nint main(void){char a[64],b[64];if(scanf("%63s%63s",a,b)!=2)return 0;puts(fabs(f(a)-f(b))<1e-12?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'equal-rational-numbers', title: 'Equal Rational Numbers',
    description: 'Given two strings s and t representing non-negative rational numbers (possibly with repeating parentheses), return true if they are equal.',
    inputFormat: 'Line 1: s. Line 2: t.', outputFormat: 'true or false.', constraints: 'Each string has valid rational format with at most 4 digits in each part.',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficulty: 'Hard', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('20', '1'),
      java: rs.java.replace('k<20', 'k<1'),
      cpp: rs.cpp.replace('k<20', 'k<1'),
      c: rs.c.replace('k<18', 'k<1'),
    },
    pairs: cases, makeCase: ([s, t]) => ({ input: `${s}\n${t}\n`, output: solve(s, t) }),
    explanations: ['Both equal 52/99.', 'Both equal 1/6.'],
  }));
}

// 5. equal-row-and-column-pairs
{
  const solve = (g) => {
    const n = g.length, mp = new Map();
    for (let r = 0; r < n; r++) {
      const k = g[r].join(',');
      mp.set(k, (mp.get(k) || 0) + 1);
    }
    let ans = 0;
    for (let c = 0; c < n; c++) {
      const col = [];
      for (let r = 0; r < n; r++) col.push(g[r][c]);
      ans += mp.get(col.join(',')) || 0;
    }
    return String(ans);
  };
  const cases = [
    [[3, 2, 1], [1, 7, 6], [2, 7, 7]],
    [[3, 1, 2, 2], [1, 4, 4, 5], [2, 4, 2, 2], [2, 4, 2, 2]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(5);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(3))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[2+i*n:2+(i+1)*n] for i in range(n)]\nfrom collections import Counter\ncnt=Counter(tuple(r) for r in g)\nprint(sum(cnt[tuple(g[r][c] for r in range(n))] for c in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]g=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();Map<String,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){StringBuilder sb=new StringBuilder();for(int j=0;j<n;j++)sb.append(g[i][j]).append(',');mp.merge(sb.toString(),1,Integer::sum);}int ans=0;for(int j=0;j<n;j++){StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++)sb.append(g[i][j]).append(',');ans+=mp.getOrDefault(sb.toString(),0);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <map>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<vector<int>>g(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)cin>>g[i][j];map<vector<int>,int>mp;for(int i=0;i<n;i++)mp[g[i]]++;int ans=0;for(int j=0;j<n;j++){vector<int>col(n);for(int i=0;i<n;i++)col[i]=g[i][j];ans+=mp[col];}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[205][205];\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);int ans=0;for(int r=0;r<n;r++)for(int c=0;c<n;c++){int ok=1;for(int k=0;k<n;k++)if(g[r][k]!=g[k][c]){ok=0;break;}ans+=ok;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'equal-row-and-column-pairs', title: 'Equal Row and Column Pairs',
    description: 'Return the number of pairs (r, c) such that row r and column c of the n x n matrix grid are equal.',
    inputFormat: 'Line 1: n n. Next n lines: n integers each.', outputFormat: 'Single integer.', constraints: '1 <= n <= 200\n1 <= grid[i][j] <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficulty: 'Medium', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cnt[tuple(g[r][c] for r in range(n))]', '1 if tuple(g[r][c] for r in range(n)) in cnt else 0'),
      java: rs.java.replace('mp.getOrDefault(sb.toString(),0)', '(mp.containsKey(sb.toString())?1:0)'),
      cpp: rs.cpp.replace('ans+=mp[col];', 'ans+=(mp.count(col)?1:0);'),
      c: rs.c.replace('ans+=ok;', 'if(ok){ans++;break;}'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Row 2 equals Column 1 -> 1.', '3 equal pairs.'],
  }));
}

// 6. escape-the-ghosts
{
  const solve = (gs, [tx, ty]) => {
    const d = Math.abs(tx) + Math.abs(ty);
    for (const [gx, gy] of gs) if (Math.abs(gx - tx) + Math.abs(gy - ty) <= d) return 'false';
    return 'true';
  };
  const cases = [
    [[[1, 0], [0, 3]], [0, 1]],
    [[[1, 0]], [2, 0]],
    [[[2, 0]], [1, 0]],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(5);
    cases.push([Array.from({ length: m }, () => [rnd(21) - 10, rnd(21) - 10]), [rnd(15) - 7, rnd(15) - 7]]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];p=2;gs=[]\nfor _ in range(m):gs.append((d[p],d[p+1]));p+=2\ntx,ty=d[p+1],d[p+2];dist=abs(tx)+abs(ty)\nprint('false' if any(abs(gx-tx)+abs(gy-ty)<=dist for gx,gy in gs) else 'true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();sc.nextInt();int[][]g=new int[m][2];for(int i=0;i<m;i++){g[i][0]=sc.nextInt();g[i][1]=sc.nextInt();}sc.nextInt();int tx=sc.nextInt(),ty=sc.nextInt(),d=Math.abs(tx)+Math.abs(ty);for(var p:g)if(Math.abs(p[0]-tx)+Math.abs(p[1]-ty)<=d){System.out.println("false");return;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){int m,c;if(!(cin>>m>>c))return 0;vector<pair<int,int>>g(m);for(int i=0;i<m;i++)cin>>g[i].first>>g[i].second;int k,tx,ty;cin>>k>>tx>>ty;int d=abs(tx)+abs(ty);for(auto&p:g)if(abs(p.first-tx)+abs(p.second-ty)<=d){cout<<"false\\n";return 0;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int m,c;if(scanf("%d%d",&m,&c)!=2)return 0;int gx[105],gy[105];for(int i=0;i<m;i++)scanf("%d%d",&gx[i],&gy[i]);int k,tx,ty;scanf("%d%d%d",&k,&tx,&ty);int d=abs(tx)+abs(ty);for(int i=0;i<m;i++)if(abs(gx[i]-tx)+abs(gy[i]-ty)<=d){puts("false");return 0;}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'escape-the-ghosts', title: 'Escape The Ghosts',
    description: 'Return true if you can reach target from (0, 0) strictly before any ghost reaches target (all move 1 unit per step).',
    inputFormat: 'Line 1: m 2. Next m lines: gx gy. Next line: 2. Next line: tx ty.', outputFormat: 'true or false.', constraints: '1 <= ghosts.length <= 100\n-10^4 <= coords <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficulty: 'Medium', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=dist', '<dist'),
      java: rs.java.replace('<=d', '<d'),
      cpp: rs.cpp.replace('<=d', '<d'),
      c: rs.c.replace('<=d', '<d'),
    },
    pairs: cases, makeCase: ([gs, [tx, ty]]) => ({ input: `${gs.length} 2\n${gs.map(x => x.join(' ')).join('\n')}\n2\n${tx} ${ty}\n`, output: solve(gs, [tx, ty]) }),
    explanations: ['Distance to (0,1) is 1, ghosts need >=1 -> true.', 'Ghost reaches (2,0) in 1 step, you need 2 -> false.'],
  }));
}

// 7. excel-sheet-column-title
{
  const solve = (n) => {
    let s = '';
    while (n > 0) { n--; s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26); }
    return s;
  };
  const cases = [1, 28, 701, 26, 27, 52, 2147483647];
  for (let i = 0; i < 13; i++) cases.push(1 + rnd(100000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());s=[]\nwhile n>0:n-=1;s.append(chr(65+n%26));n//=26\nprint(''.join(reversed(s)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();StringBuilder sb=new StringBuilder();while(n>0){n--;sb.append((char)('A'+n%26));n/=26;}System.out.println(sb.reverse());}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){long long n;if(!(cin>>n))return 0;string s;while(n>0){n--;s.push_back('A'+n%26);n/=26;}reverse(s.begin(),s.end());cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;char b[32];int k=0;while(n>0){n--;b[k++]='A'+(n%26);n/=26;}for(int i=k-1;i>=0;i--)putchar(b[i]);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'excel-sheet-column-title', title: 'Excel Sheet Column Title',
    description: 'Given an integer columnNumber, return its corresponding column title as it appears in an Excel sheet.',
    inputFormat: 'Single integer columnNumber.', outputFormat: 'Uppercase string.', constraints: '1 <= columnNumber <= 2^31 - 1',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-=1;', ''),
      java: rs.java.replace('n--;', ''),
      cpp: rs.cpp.replace('n--;', ''),
      c: rs.c.replace('n--;', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['1 -> A.', '28 -> AB.'],
  }));
}

// 8. execution-of-all-suffix-instructions-staying-in-a-grid
{
  const solve = (n, [sr, sc], s) => {
    const m = s.length, ans = [];
    for (let i = 0; i < m; i++) {
      let r = sr, c = sc, cnt = 0;
      for (let j = i; j < m; j++) {
        if (s[j] === 'L') c--; else if (s[j] === 'R') c++; else if (s[j] === 'U') r--; else r++;
        if (r < 0 || r >= n || c < 0 || c >= n) break;
        cnt++;
      }
      ans.push(cnt);
    }
    return ans.join(' ');
  };
  const cases = [
    [3, [0, 1], 'RRDDLU'],
    [2, [1, 1], 'LURD'],
    [1, [0, 0], 'LRUD'],
  ];
  const dirs = 'LRUD';
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(6), l = 3 + rnd(10);
    cases.push([n, [rnd(n), rnd(n)], Array.from({ length: l }, () => dirs[rnd(4)]).join('')]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\nn,sr,sc,s=int(d[0]),int(d[2]),int(d[3]),d[4];m=len(s);out=[]\nfor i in range(m):\n    r,c,cnt=sr,sc,0\n    for j in range(i,m):\n        if s[j]=='L':c-=1\n        elif s[j]=='R':c+=1\n        elif s[j]=='U':r-=1\n        else:r+=1\n        if r<0 or r>=n or c<0 or c>=n:break\n        cnt+=1\n    out.append(str(cnt))\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int sr=sc.nextInt(),sc0=sc.nextInt();String s=sc.next();int m=s.length();StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++){int r=sr,c=sc0,cnt=0;for(int j=i;j<m;j++){char ch=s.charAt(j);if(ch=='L')c--;else if(ch=='R')c++;else if(ch=='U')r--;else r++;if(r<0||r>=n||c<0||c>=n)break;cnt++;}if(i>0)sb.append(' ');sb.append(cnt);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){int n,k,sr,sc;string s;if(!(cin>>n>>k>>sr>>sc>>s))return 0;int m=s.size();for(int i=0;i<m;i++){int r=sr,c=sc,cnt=0;for(int j=i;j<m;j++){if(s[j]=='L')c--;else if(s[j]=='R')c++;else if(s[j]=='U')r--;else r++;if(r<0||r>=n||c<0||c>=n)break;cnt++;}if(i)cout<<' ';cout<<cnt;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){int n,k,sr,sc;char s[505];if(scanf("%d%d%d%d%504s",&n,&k,&sr,&sc,s)!=5)return 0;int m=strlen(s);for(int i=0;i<m;i++){int r=sr,c=sc,cnt=0;for(int j=i;j<m;j++){if(s[j]=='L')c--;else if(s[j]=='R')c++;else if(s[j]=='U')r--;else r++;if(r<0||r>=n||c<0||c>=n)break;cnt++;}if(i)putchar(32);printf("%d",cnt);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'execution-of-all-suffix-instructions-staying-in-a-grid', title: 'Execution of All Suffix Instructions Staying in a Grid',
    description: 'For each suffix of instruction string s starting at startPos in an n x n grid, return how many instructions can be executed before leaving the grid.',
    inputFormat: 'Line 1: n. Line 2: 2. Line 3: startRow startCol. Line 4: s.', outputFormat: 'm space-separated integers.', constraints: '1 <= n <= 500\n1 <= s.length <= 500',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficulty: 'Medium', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r>=n', 'r>n'),
      java: rs.java.replace('r>=n', 'r>n'),
      cpp: rs.cpp.replace('r>=n', 'r>n'),
      c: rs.c.replace('r>=n', 'r>n'),
    },
    pairs: cases, makeCase: ([n, pos, s]) => ({ input: `${n}\n2\n${pos[0]} ${pos[1]}\n${s}\n`, output: solve(n, pos, s) }),
    explanations: ['Counts for suffixes of RRDDLU.', 'Counts for suffixes of LURD.'],
  }));
}

// 9. factor-combinations
{
  const solve = (n) => {
    const res = [], cur = [];
    const dfs = (rem, start) => {
      for (let d = start; d * d <= rem; d++) {
        if (rem % d === 0) {
          cur.push(d);
          res.push([...cur, rem / d].join(' '));
          dfs(rem / d, d);
          cur.pop();
        }
      }
    };
    dfs(n, 2);
    return res.length ? res.join('\n') : 'NONE';
  };
  const cases = [12, 37, 1, 32, 16, 24, 30, 36];
  for (let i = 0; i < 12; i++) cases.push(4 + rnd(80));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());res=[]\ndef dfs(rem,st,cur):\n    d=st\n    while d*d<=rem:\n        if rem%d==0:\n            cur.append(d);res.append(' '.join(map(str,cur+[rem//d])));dfs(rem//d,d,cur);cur.pop()\n        d+=1\ndfs(n,2,[])\nprint('\\n'.join(res) if res else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static List<String>res=new ArrayList<>();static List<Integer>cur=new ArrayList<>();\n    static void dfs(int rem,int st){for(int d=st;d*d<=rem;d++)if(rem%d==0){cur.add(d);StringBuilder sb=new StringBuilder();for(int x:cur)sb.append(x).append(' ');sb.append(rem/d);res.add(sb.toString());dfs(rem/d,d);cur.remove(cur.size()-1);}}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);dfs(sc.nextInt(),2);if(res.isEmpty())System.out.println("NONE");else for(String s:res)System.out.println(s);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nvector<vector<int>>res;vector<int>cur;\nvoid dfs(int rem,int st){for(int d=st;(long long)d*d<=rem;d++)if(rem%d==0){cur.push_back(d);auto v=cur;v.push_back(rem/d);res.push_back(v);dfs(rem/d,d);cur.pop_back();}}\nint main(){int n;if(!(cin>>n))return 0;dfs(n,2);if(res.empty())cout<<"NONE\\n";else for(auto&v:res){for(int i=0;i<(int)v.size();i++){if(i)cout<<' ';cout<<v[i];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint cur[64],cnt=0;\nvoid dfs(int rem,int st,int dep){for(int d=st;(long long)d*d<=rem;d++)if(rem%d==0){cur[dep]=d;cnt++;for(int i=0;i<=dep;i++)printf("%d ",cur[i]);printf("%d\\n",rem/d);dfs(rem/d,d,dep+1);}}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;dfs(n,2,0);if(!cnt)puts("NONE");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'factor-combinations', title: 'Factor Combinations',
    description: 'Return all unique non-decreasing factor combinations of n (factors >= 2, < n), one combination per line, or NONE if none exist.',
    inputFormat: 'Single integer n.', outputFormat: 'Lines of space-separated factors, or NONE.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficulty: 'Medium', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('d*d<=rem', 'd*d<rem'),
      java: rs.java.replace('d*d<=rem', 'd*d<rem'),
      cpp: rs.cpp.replace('(long long)d*d<=rem', '(long long)d*d<rem'),
      c: rs.c.replace('(long long)d*d<=rem', '(long long)d*d<rem'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['12 -> [2 6], [2 2 3], [3 4].', '37 is prime -> NONE.'],
  }));
}

// 10. factorial-trailing-zeroes
{
  const solve = (n) => {
    let ans = 0;
    while (n >= 5) { n = Math.floor(n / 5); ans += n; }
    return String(ans);
  };
  const cases = [3, 5, 0, 25, 30, 100, 1000, 10000];
  for (let i = 0; i < 12; i++) cases.push(rnd(10000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());a=0\nwhile n>=5:n//=5;a+=n\nprint(a)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),a=0;while(n>=5){n/=5;a+=n;}System.out.println(a);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,a=0;if(!(cin>>n))return 0;while(n>=5){n/=5;a+=n;}cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,a=0;if(scanf("%d",&n)!=1)return 0;while(n>=5){n/=5;a+=n;}printf("%d\\n",a);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'factorial-trailing-zeroes', title: 'Factorial Trailing Zeroes',
    description: 'Given an integer n, return the number of trailing zeroes in n!.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '0 <= n <= 10^4',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficulty: 'Medium', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('while n>=5:n//=5;a+=n', 'a=n//5'),
      java: rs.java.replace('while(n>=5){n/=5;a+=n;}', 'a=n/5;'),
      cpp: rs.cpp.replace('while(n>=5){n/=5;a+=n;}', 'a=n/5;'),
      c: rs.c.replace('while(n>=5){n/=5;a+=n;}', 'a=n/5;'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['3! = 6 -> 0 zeroes.', '5! = 120 -> 1 zero.'],
  }));
}

// 11. fair-candy-swap
{
  const solve = (a, b) => {
    const sa = a.reduce((x, y) => x + y, 0), sb = b.reduce((x, y) => x + y, 0);
    const diff = (sb - sa) / 2, setB = new Set(b);
    for (const x of a) if (setB.has(x + diff)) return `${x} ${x + diff}`;
    return '0 0';
  };
  const cases = [[[1, 1], [2, 2]], [[1, 2], [2, 3]], [[2], [1, 3]]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 2 + rnd(6) }, () => 1 + rnd(10));
    const b = [...a];
    const step = 1 + rnd(4);
    b[0] = a[0] + step;
    b[1] = a[1] + step;
    cases.push([a, b]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m=d[1+n];b=d[2+n:2+n+m]\ndiff=(sum(b)-sum(a))//2;sb=set(b)\nfor x in a:\n    if x+diff in sb:print(x,x+diff);break\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),sa=0,sb=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();sa+=a[i];}int m=sc.nextInt();Set<Integer>s=new HashSet<>();for(int i=0;i<m;i++){int v=sc.nextInt();sb+=v;s.add(v);}int d=(sb-sa)/2;for(int x:a)if(s.contains(x+d)){System.out.println(x+" "+(x+d));return;}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);long long sa=0,sb=0;for(int i=0;i<n;i++){cin>>a[i];sa+=a[i];}int m;cin>>m;unordered_set<int>s;for(int i=0;i<m;i++){int v;cin>>v;sb+=v;s.insert(v);}long long d=(sb-sa)/2;for(int x:a)if(s.count(x+d)){cout<<x<<' '<<x+d<<"\\n";return 0;}return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005],b[10005];\nint main(void){int n,m;long long sa=0,sb=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);sa+=a[i];}scanf("%d",&m);for(int i=0;i<m;i++){scanf("%d",b+i);sb+=b[i];}long long d=(sb-sa)/2;for(int i=0;i<n;i++)for(int j=0;j<m;j++)if(a[i]+d==b[j]){printf("%d %d\\n",a[i],b[j]);return 0;}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'fair-candy-swap', title: 'Fair Candy Swap',
    description: 'Return two candy box sizes [x, y] (first valid in aliceSizes order) to swap so Alice and Bob have equal total candy.',
    inputFormat: 'Line 1: n. Line 2: aliceSizes. Line 3: m. Line 4: bobSizes.', outputFormat: 'Two space-separated integers.', constraints: '1 <= n, m <= 10^4',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(sum(b)-sum(a))//2', '(sum(b)-sum(a))'),
      java: rs.java.replace('(sb-sa)/2', '(sb-sa)'),
      cpp: rs.cpp.replace('(sb-sa)/2', '(sb-sa)'),
      c: rs.c.replace('(sb-sa)/2', '(sb-sa)'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Swap 1 and 2 -> both have 3.', 'Swap 1 and 2 -> both have 4.'],
  }));
}

// 12. faulty-keyboard
{
  const solve = (s) => {
    let out = [];
    for (const c of s) if (c === 'i') out.reverse(); else out.push(c);
    return out.join('');
  };
  const cases = ['string', 'poiinter', 'abci', 'iiabc'];
  const alpha = 'abcdefghi';
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => alpha[rnd(alpha.length)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();o=[]\nfor c in s:\n    if c=='i':o.reverse()\n    else:o.append(c)\nprint(''.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();StringBuilder sb=new StringBuilder();for(char c:s.toCharArray())if(c=='i')sb.reverse();else sb.append(c);System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s,o;if(!(cin>>s))return 0;for(char c:s)if(c=='i')reverse(o.begin(),o.end());else o.push_back(c);cout<<o<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[105],o[105];int len=0;if(scanf("%104s",s)!=1)return 0;for(int i=0;s[i];i++){if(s[i]=='i'){for(int l=0,r=len-1;l<r;l++,r--){char t=o[l];o[l]=o[r];o[r]=t;}}else o[len++]=s[i];}o[len]=0;puts(o);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'faulty-keyboard', title: 'Faulty Keyboard',
    description: 'Type characters of s one by one; whenever you type i, the current string reverses instead of appending i.',
    inputFormat: 'Single string s.', outputFormat: 'Resulting string.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("if c=='i':o.reverse()", "if c=='i':pass"),
      java: rs.java.replace('sb.reverse()', ''),
      cpp: rs.cpp.replace('reverse(o.begin(),o.end())', ''),
      c: rs.c.replace('char t=o[l];o[l]=o[r];o[r]=t;', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['str -> rts -> rtsng.', 'po -> op -> ponter.'],
  }));
}

// 13. faulty-sensor
{
  const solve = (a, b) => {
    const n = a.length;
    let i = 0;
    while (i < n && a[i] === b[i]) i++;
    if (i >= n - 1) return '-1';
    const d1 = a.slice(i, n - 1).every((v, k) => v === b[i + 1 + k]);
    const d2 = b.slice(i, n - 1).every((v, k) => v === a[i + 1 + k]);
    if (d1 && !d2) return '1';
    if (d2 && !d1) return '2';
    return '-1';
  };
  const cases = [
    [[2, 3, 4, 5], [2, 1, 3, 4]],
    [[2, 2, 2, 2, 2], [2, 2, 2, 2, 5]],
    [[2, 3, 2, 2, 3, 2], [2, 3, 2, 3, 2, 7]],
    [[1, 2, 1, 2], [1, 1, 2, 1]],
    [[1, 2, 3], [2, 3, 9]],
  ];
  for (let i = 0; i < 16; i++) {
    const n = 4 + rnd(6), base = Array.from({ length: n }, () => rnd(5));
    const idx = rnd(n - 1);
    const dropped = [...base.slice(0, idx), ...base.slice(idx + 1), rnd(5)];
    if (i % 2 === 0) cases.push([base, dropped]);
    else cases.push([dropped, base]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];i=0\nwhile i<n and a[i]==b[i]:i+=1\nif i>=n-1:print(-1);sys.exit(0)\nd1=a[i:n-1]==b[i+1:n];d2=b[i:n-1]==a[i+1:n]\nprint(1 if d1 and not d2 else (2 if d2 and not d1 else -1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();int i=0;while(i<n&&a[i]==b[i])i++;if(i>=n-1){System.out.println(-1);return;}boolean d1=true,d2=true;for(int k=i;k<n-1;k++){if(a[k]!=b[k+1])d1=false;if(b[k]!=a[k+1])d2=false;}System.out.println(d1&&!d2?1:(d2&&!d1?2:-1));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<int>b(n);for(int i=0;i<n;i++)cin>>b[i];int i=0;while(i<n&&a[i]==b[i])i++;if(i>=n-1){cout<<-1<<"\\n";return 0;}bool d1=1,d2=1;for(int k=i;k<n-1;k++){if(a[k]!=b[k+1])d1=0;if(b[k]!=a[k+1])d2=0;}cout<<(d1&&!d2?1:(d2&&!d1?2:-1))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[505],b[505];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",b+i);int i=0;while(i<n&&a[i]==b[i])i++;if(i>=n-1){puts("-1");return 0;}int d1=1,d2=1;for(int k=i;k<n-1;k++){if(a[k]!=b[k+1])d1=0;if(b[k]!=a[k+1])d2=0;}printf("%d\\n",d1&&!d2?1:(d2&&!d1?2:-1));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'faulty-sensor', title: 'Faulty Sensor',
    description: 'Two sensors record the same sequence, except one may drop one value and append a random value. Return 1 or 2 for the defective sensor, or -1 if undetermined.',
    inputFormat: 'Line 1: n. Line 2: sensor1. Line 3: n. Line 4: sensor2.', outputFormat: '1, 2, or -1.', constraints: '1 <= n <= 500',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and not d2', ''),
      java: rs.java.replace('&&!d2', ''),
      cpp: rs.cpp.replace('&&!d2', ''),
      c: rs.c.replace('&&!d2', ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Sensor 1 dropped nothing; sensor 2 dropped 1 -> wait: sensor 1 is defective.', 'Ambiguous -> -1.'],
  }));
}

// 14. filter-restaurants-by-vegan-friendly-price-and-distance
{
  const solve = (rs0, vf, mp, md) => {
    const f = rs0.filter(([, , v, p, d]) => (!vf || v === 1) && p <= mp && d <= md);
    f.sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    return f.length ? f.map(x => x[0]).join(' ') : 'NONE';
  };
  const cases = [
    [[[1, 4, 1, 40, 10], [2, 8, 0, 50, 5], [3, 8, 1, 30, 4], [4, 10, 0, 10, 3], [5, 1, 1, 15, 1]], 1, 50, 10],
    [[[1, 4, 1, 40, 10], [2, 8, 0, 50, 5], [3, 8, 1, 30, 4], [4, 10, 0, 10, 3], [5, 1, 1, 15, 1]], 0, 50, 10],
    [[[1, 4, 0, 100, 100]], 1, 10, 10],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(6);
    const r = Array.from({ length: n }, (_, k) => [k + 1, 1 + rnd(10), rnd(2), 1 + rnd(50), 1 + rnd(20)]);
    cases.push([r, rnd(2), 20 + rnd(40), 5 + rnd(20)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=2;a=[]\nfor _ in range(n):a.append(d[p:p+5]);p+=5\nvf,mp,md=d[p],d[p+1],d[p+2]\nf=[x for x in a if (not vf or x[2]==1) and x[3]<=mp and x[4]<=md]\nf.sort(key=lambda x:(-x[1],-x[0]))\nprint(' '.join(str(x[0]) for x in f) if f else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();List<int[]>f=new ArrayList<>();int[][]a=new int[n][5];for(int i=0;i<n;i++)for(int j=0;j<5;j++)a[i][j]=sc.nextInt();int vf=sc.nextInt(),mp=sc.nextInt(),md=sc.nextInt();for(var r:a)if((vf==0||r[2]==1)&&r[3]<=mp&&r[4]<=md)f.add(r);f.sort((x,y)->y[1]!=x[1]?y[1]-x[1]:y[0]-x[0]);if(f.isEmpty())System.out.println("NONE");else{StringBuilder sb=new StringBuilder();for(int i=0;i<f.size();i++){if(i>0)sb.append(' ');sb.append(f.get(i)[0]);}System.out.println(sb);}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <array>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<array<int,5>>a(n),f;for(int i=0;i<n;i++)for(int j=0;j<5;j++)cin>>a[i][j];int vf,mp,md;cin>>vf>>mp>>md;for(auto&r:a)if((!vf||r[2]==1)&&r[3]<=mp&&r[4]<=md)f.push_back(r);sort(f.begin(),f.end(),[](auto&x,auto&y){return x[1]!=y[1]?x[1]>y[1]:x[0]>y[0];});if(f.empty())cout<<"NONE\\n";else{for(int i=0;i<(int)f.size();i++){if(i)cout<<' ';cout<<f[i][0];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int id,rt,vf,pr,di;}R;\nint cmp(const void*a,const void*b){const R*x=a,*y=b;if(x->rt!=y->rt)return y->rt-x->rt;return y->id-x->id;}\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;R a[1005],f[1005];int k=0;for(int i=0;i<n;i++)scanf("%d%d%d%d%d",&a[i].id,&a[i].rt,&a[i].vf,&a[i].pr,&a[i].di);int vf,mp,md;scanf("%d%d%d",&vf,&mp,&md);for(int i=0;i<n;i++)if((!vf||a[i].vf==1)&&a[i].pr<=mp&&a[i].di<=md)f[k++]=a[i];qsort(f,k,sizeof(R),cmp);if(!k)puts("NONE");else{for(int i=0;i<k;i++){if(i)putchar(32);printf("%d",f[i].id);}putchar(10);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'filter-restaurants-by-vegan-friendly-price-and-distance', title: 'Filter Restaurants by Vegan-Friendly, Price and Distance',
    description: 'Filter restaurants by veganFriendly, maxPrice, maxDistance, then sort by rating desc, id desc (or NONE if empty).',
    inputFormat: 'Line 1: n 5. Next n lines: id rating vegan price distance. Next 3 lines: veganFriendly, maxPrice, maxDistance.', outputFormat: 'Space-separated ids or NONE.', constraints: '1 <= n <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficulty: 'Medium', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-x[0]', 'x[0]'),
      java: rs.java.replace('y[0]-x[0]', 'x[0]-y[0]'),
      cpp: rs.cpp.replace('x[0]>y[0]', 'x[0]<y[0]'),
      c: rs.c.replace('y->id-x->id', 'x->id-y->id'),
    },
    pairs: cases, makeCase: ([a, vf, mp, md]) => ({ input: `${a.length} 5\n${a.map(x => x.join(' ')).join('\n')}\n${vf}\n${mp}\n${md}\n`, output: solve(a, vf, mp, md) }),
    explanations: ['Vegan-friendly matching <=50 price and <=10 dist: 3, 1, 5.', 'All matching: 4, 3, 2, 1, 5.'],
  }));
}

// 15. find-a-peak-element-ii
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    let l = 0, r = n - 1;
    while (l < r) {
      const mid = (l + r) >> 1;
      let mr = 0;
      for (let i = 1; i < m; i++) if (g[i][mid] > g[mr][mid]) mr = i;
      if (g[mr][mid] < g[mr][mid + 1]) l = mid + 1; else r = mid;
    }
    let mr = 0;
    for (let i = 1; i < m; i++) if (g[i][l] > g[mr][l]) mr = i;
    return `${mr} ${l}`;
  };
  const cases = [[[1, 4], [3, 2]], [[10, 20, 15], [21, 30, 14], [7, 16, 32]]];
  // Construct grids with a unique peak at (pr, pc) via negative Manhattan distance!
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5), pr = rnd(m), pc = rnd(n);
    const g = Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => 100 - Math.abs(r - pr) - Math.abs(c - pc) + (r === pr && c === pc ? 5 : 0)));
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nl,r=0,n-1\nwhile l<r:\n    mid=(l+r)//2;mr=max(range(m),key=lambda i:g[i][mid])\n    if g[mr][mid]<g[mr][mid+1]:l=mid+1\n    else:r=mid\nmr=max(range(m),key=lambda i:g[i][l])\nprint(mr,l)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int l=0,r=n-1;while(l<r){int mid=(l+r)/2,mr=0;for(int i=1;i<m;i++)if(g[i][mid]>g[mr][mid])mr=i;if(g[mr][mid]<g[mr][mid+1])l=mid+1;else r=mid;}int mr=0;for(int i=1;i<m;i++)if(g[i][l]>g[mr][l])mr=i;System.out.println(mr+" "+l);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int l=0,r=n-1;while(l<r){int mid=(l+r)/2,mr=0;for(int i=1;i<m;i++)if(g[i][mid]>g[mr][mid])mr=i;if(g[mr][mid]<g[mr][mid+1])l=mid+1;else r=mid;}int mr=0;for(int i=1;i<m;i++)if(g[i][l]>g[mr][l])mr=i;cout<<mr<<' '<<l<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[505][505];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);int l=0,r=n-1;while(l<r){int mid=(l+r)/2,mr=0;for(int i=1;i<m;i++)if(g[i][mid]>g[mr][mid])mr=i;if(g[mr][mid]<g[mr][mid+1])l=mid+1;else r=mid;}int mr=0;for(int i=1;i<m;i++)if(g[i][l]>g[mr][l])mr=i;printf("%d %d\\n",mr,l);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-a-peak-element-ii', title: 'Find a Peak Element II',
    description: 'Find a peak element in an m x n matrix strictly greater than its 4 neighbors using O(m log n) binary search; return row col.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Two space-separated integers: r c.', constraints: '1 <= m, n <= 500',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficulty: 'Medium', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('g[mr][mid]<g[mr][mid+1]', 'g[mr][mid]>g[mr][mid+1]'),
      java: rs.java.replace('g[mr][mid]<g[mr][mid+1]', 'g[mr][mid]>g[mr][mid+1]'),
      cpp: rs.cpp.replace('g[mr][mid]<g[mr][mid+1]', 'g[mr][mid]>g[mr][mid+1]'),
      c: rs.c.replace('g[mr][mid]<g[mr][mid+1]', 'g[mr][mid]>g[mr][mid+1]'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['(0, 1) = 4 is a peak.', '(1, 1) = 30 is a peak.'],
  }));
}

// 16. find-all-duplicates-in-an-array
{
  const solve = (a) => {
    const seen = new Set(), dup = [];
    for (const x of a) {
      if (seen.has(x)) dup.push(x);
      seen.add(x);
    }
    return dup.length ? dup.join(' ') : 'NONE';
  };
  const cases = [[4, 3, 2, 7, 8, 2, 3, 1], [1, 1, 2], [1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    cases.push(Array.from({ length: n }, () => 1 + rnd(n)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];s=set();o=[]\nfor x in a:\n    if x in s:o.append(str(x))\n    s.add(x)\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Set<Integer>s=new HashSet<>();StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){int x=sc.nextInt();if(!s.add(x)){if(sb.length()>0)sb.append(' ');sb.append(x);}}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>seen(n+1,0),o;for(int i=0;i<n;i++){int x;cin>>x;if(seen[x])o.push_back(x);seen[x]=1;}if(o.empty())cout<<"NONE\\n";else{for(int i=0;i<(int)o.size();i++){if(i)cout<<' ';cout<<o[i];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint seen[100005];\nint main(void){int n,f=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(seen[x]){if(f)putchar(32);printf("%d",x);f=1;}seen[x]=1;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-all-duplicates-in-an-array', title: 'Find All Duplicates in an Array',
    description: 'Given an array of integers in [1, n] where each element appears once or twice, return all elements that appear twice in order of second appearance (or NONE).',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Space-separated integers or NONE.', constraints: '1 <= n <= 10^5\n1 <= nums[i] <= n',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficulty: 'Medium', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if x in s:', 'if x not in s:'),
      java: rs.java.replace('!s.add(x)', 's.add(x)'),
      cpp: rs.cpp.replace('if(seen[x])', 'if(!seen[x])'),
      c: rs.c.replace('if(seen[x])', 'if(!seen[x])'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 and 3 appear twice.', '1 appears twice.'],
  }));
}

// 17. find-all-groups-of-farmland
{
  const solve = (g) => {
    const m = g.length, n = g[0].length, vis = Array.from({ length: m }, () => Array(n).fill(false)), out = [];
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (g[i][j] === 1 && !vis[i][j]) {
          let r = i, c = j;
          while (r + 1 < m && g[r + 1][j] === 1) r++;
          while (c + 1 < n && g[i][c + 1] === 1) c++;
          for (let x = i; x <= r; x++) for (let y = j; y <= c; y++) vis[x][y] = true;
          out.push(`${i} ${j} ${r} ${c}`);
        }
      }
    }
    return out.length ? out.join('\n') : 'NONE';
  };
  const cases = [[[1, 0, 0], [0, 1, 1], [0, 1, 1]], [[1, 1], [1, 1]], [[0]]];
  for (let i = 0; i < 17; i++) {
    const m = 3 + rnd(5), n = 3 + rnd(5);
    const g = Array.from({ length: m }, () => Array(n).fill(0));
    const r = rnd(m), c = rnd(n), h = 1 + rnd(m - r), w = 1 + rnd(n - c);
    for (let x = r; x < r + h; x++) for (let y = c; y < c + w; y++) g[x][y] = 1;
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];out=[]\nfor i in range(m):\n    for j in range(n):\n        if g[i][j]==1:\n            r,c=i,j\n            while r+1<m and g[r+1][j]==1:r+=1\n            while c+1<n and g[i][c+1]==1:c+=1\n            for x in range(i,r+1):\n                for y in range(j,c+1):g[x][y]=0\n            out.append(f"{i} {j} {r} {c}")\nprint('\\n'.join(out) if out else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==1){int r=i,c=j;while(r+1<m&&g[r+1][j]==1)r++;while(c+1<n&&g[i][c+1]==1)c++;for(int x=i;x<=r;x++)for(int y=j;y<=c;y++)g[x][y]=0;sb.append(i).append(' ').append(j).append(' ').append(r).append(' ').append(c).append('\\n');}System.out.print(sb.length()==0?"NONE\\n":sb.toString());}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n,cnt=0;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==1){int r=i,c=j;while(r+1<m&&g[r+1][j]==1)r++;while(c+1<n&&g[i][c+1]==1)c++;for(int x=i;x<=r;x++)for(int y=j;y<=c;y++)g[x][y]=0;cout<<i<<' '<<j<<' '<<r<<' '<<c<<"\\n";cnt++;}if(!cnt)cout<<"NONE\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[305][305];\nint main(void){int m,n,cnt=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==1){int r=i,c=j;while(r+1<m&&g[r+1][j]==1)r++;while(c+1<n&&g[i][c+1]==1)c++;for(int x=i;x<=r;x++)for(int y=j;y<=c;y++)g[x][y]=0;printf("%d %d %d %d\\n",i,j,r,c);cnt++;}if(!cnt)puts("NONE");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-all-groups-of-farmland', title: 'Find All Groups of Farmland',
    description: 'Return top-left and bottom-right coordinates (r1 c1 r2 c2 per line) of each rectangular group of 1s in row-major order, or NONE.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'Lines of 4 integers, or NONE.', constraints: '1 <= m, n <= 300',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficulty: 'Medium', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('g[x][y]=0', 'pass'),
      java: rs.java.replace('g[x][y]=0;', ''),
      cpp: rs.cpp.replace('g[x][y]=0;', ''),
      c: rs.c.replace('g[x][y]=0;', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Two farmland rectangles.', 'Entire 2x2 grid is one rectangle.'],
  }));
}

// 18. find-all-k-distant-indices-in-an-array
{
  const solve = (a, key, k) => {
    const out = [];
    for (let i = 0; i < a.length; i++) {
      let ok = false;
      for (let j = Math.max(0, i - k); j <= Math.min(a.length - 1, i + k); j++) if (a[j] === key) { ok = true; break; }
      if (ok) out.push(i);
    }
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[[3, 4, 9, 1, 3, 9, 5], 9, 1], [[2, 2, 2, 2, 2], 2, 2], [[1, 2, 3], 5, 1]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(10), a = Array.from({ length: n }, () => rnd(6));
    cases.push([a, a[rnd(n)], rnd(3)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];key,k=d[1+n],d[2+n]\nout=[str(i) for i in range(n) if any(a[j]==key for j in range(max(0,i-k),min(n,i+k+1)))]\nprint(' '.join(out) if out else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int key=sc.nextInt(),k=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){boolean ok=false;for(int j=Math.max(0,i-k);j<=Math.min(n-1,i+k);j++)if(a[j]==key){ok=true;break;}if(ok){if(sb.length()>0)sb.append(' ');sb.append(i);}}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int key,k;cin>>key>>k;int f=0;for(int i=0;i<n;i++){bool ok=0;for(int j=max(0,i-k);j<=min(n-1,i+k);j++)if(a[j]==key){ok=1;break;}if(ok){if(f)cout<<' ';cout<<i;f=1;}}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int key,k,f=0;scanf("%d%d",&key,&k);for(int i=0;i<n;i++){int ok=0,l=i-k<0?0:i-k,r=i+k>=n?n-1:i+k;for(int j=l;j<=r;j++)if(a[j]==key){ok=1;break;}if(ok){if(f)putchar(32);printf("%d",i);f=1;}}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-all-k-distant-indices-in-an-array', title: 'Find All K-Distant Indices in an Array',
    description: 'Return all sorted indices i such that there exists j with |i - j| <= k and nums[j] == key (or NONE).',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: key. Line 4: k.', outputFormat: 'Space-separated indices or NONE.', constraints: '1 <= nums.length <= 1000',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+k+1', 'i+k'),
      java: rs.java.replace('i+k', 'i+k-1'),
      cpp: rs.cpp.replace('i+k', 'i+k-1'),
      c: rs.c.replace('i+k>=n?n-1:i+k', 'i+k-1>=n?n-1:i+k-1'),
    },
    pairs: cases, makeCase: ([a, key, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${key}\n${k}\n`, output: solve(a, key, k) }),
    explanations: ['Indices 1..6 are within distance 1 of a 9.', 'All indices are within distance 2.'],
  }));
}

// 19. find-all-lonely-numbers-in-the-array
{
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    const out = [];
    for (const x of a) if (mp.get(x) === 1 && !mp.has(x - 1) && !mp.has(x + 1)) out.push(x);
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[10, 6, 5, 8], [1, 3, 5, 3], [1, 2]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];from collections import Counter;c=Counter(a)\no=[str(x) for x in a if c[x]==1 and x-1 not in c and x+1 not in c]\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){a[i]=sc.nextInt();mp.merge(a[i],1,Integer::sum);}StringBuilder sb=new StringBuilder();for(int x:a)if(mp.get(x)==1&&!mp.containsKey(x-1)&&!mp.containsKey(x+1)){if(sb.length()>0)sb.append(' ');sb.append(x);}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);unordered_map<int,int>mp;for(int i=0;i<n;i++){cin>>a[i];mp[a[i]]++;}int f=0;for(int x:a)if(mp[x]==1&&!mp.count(x-1)&&!mp.count(x+1)){if(f)cout<<' ';cout<<x;f=1;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],cnt[1000005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);cnt[a[i]]++;}int f=0;for(int i=0;i<n;i++){int x=a[i];if(cnt[x]==1&&(x==0||!cnt[x-1])&&!cnt[x+1]){if(f)putchar(32);printf("%d",x);f=1;}}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-all-lonely-numbers-in-the-array', title: 'Find All Lonely Numbers in the Array',
    description: 'Return all numbers in nums that appear once and have neither x-1 nor x+1 present in nums (in input order, or NONE).',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Space-separated integers or NONE.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] <= 10^6',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficulty: 'Medium', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and x+1 not in c', ''),
      java: rs.java.replace('&&!mp.containsKey(x+1)', ''),
      cpp: rs.cpp.replace('&&!mp.count(x+1)', ''),
      c: rs.c.replace('&&!cnt[x+1]', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['10 and 8 are lonely.', '1 and 5 are lonely.'],
  }));
}

// 20. find-anagram-mappings
{
  const solve = (a, b) => {
    const mp = new Map();
    for (let i = 0; i < b.length; i++) if (!mp.has(b[i])) mp.set(b[i], i);
    return a.map(x => mp.get(x)).join(' ');
  };
  const cases = [[[12, 28, 46, 32, 50], [50, 12, 32, 46, 28]], [[84, 46], [84, 46]], [[1, 2, 3], [3, 1, 2]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), a = Array.from({ length: n }, (_, k) => k + 1 + rnd(5));
    const b = [...a].sort(() => rnd(3) - 1);
    cases.push([a, b]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];mp={}\nfor i,x in enumerate(b):mp.setdefault(x,i)\nprint(' '.join(str(mp[x]) for x in a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++)mp.putIfAbsent(sc.nextInt(),i);StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(mp.get(a[i]));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;unordered_map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;if(!mp.count(x))mp[x]=i;}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<mp[a[i]];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105],b[105];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",b+i);for(int i=0;i<n;i++){int j=0;while(b[j]!=a[i])j++;if(i)putchar(32);printf("%d",j);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-anagram-mappings', title: 'Find Anagram Mappings',
    description: 'Given two anagram arrays nums1 and nums2, return mapping where mapping[i] is the earliest index of nums1[i] in nums2.',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2.', outputFormat: 'n space-separated indices.', constraints: '1 <= n <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mp[x]', '0'),
      java: rs.java.replace('mp.get(a[i])', '0'),
      cpp: rs.cpp.replace('mp[a[i]]', '0'),
      c: rs.c.replace('printf("%d",j)', 'printf("0")'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Maps each element of nums1 to its index in nums2.', 'Identity mapping.'],
  }));
}

// 21. find-beautiful-indices-in-the-given-array-i
{
  const solve = (s, a, b, k) => {
    const posB = [], out = [];
    for (let j = 0; j + b.length <= s.length; j++) if (s.slice(j, j + b.length) === b) posB.push(j);
    let p = 0;
    for (let i = 0; i + a.length <= s.length; i++) {
      if (s.slice(i, i + a.length) !== a) continue;
      while (p < posB.length && posB[p] < i - k) p++;
      if (p < posB.length && Math.abs(posB[p] - i) <= k) out.push(i);
    }
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [
    ['isawsquirrelnearmysquirrelhouseohmy', 'my', 'squirrel', 15],
    ['abcd', 'a', 'a', 4],
    ['ababab', 'ab', 'cd', 2],
  ];
  for (let i = 0; i < 17; i++) {
    const s = Array.from({ length: 12 + rnd(15) }, () => 'abc'[rnd(3)]).join('');
    cases.push([s, 'ab', 'bc', 1 + rnd(5)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns,a,b,k=d[0],d[1],d[2],int(d[3])\npB=[j for j in range(len(s)-len(b)+1) if s[j:j+len(b)]==b]\np=0;o=[]\nfor i in range(len(s)-len(a)+1):\n    if s[i:i+len(a)]!=a:continue\n    while p<len(pB) and pB[p]<i-k:p+=1\n    if p<len(pB) and abs(pB[p]-i)<=k:o.append(str(i))\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),a=sc.next(),b=sc.next();int k=sc.nextInt();List<Integer>pb=new ArrayList<>();for(int j=0;j+b.length()<=s.length();j++)if(s.startsWith(b,j))pb.add(j);int p=0;StringBuilder sb=new StringBuilder();for(int i=0;i+a.length()<=s.length();i++){if(!s.startsWith(a,i))continue;while(p<pb.size()&&pb.get(p)<i-k)p++;if(p<pb.size()&&Math.abs(pb.get(p)-i)<=k){if(sb.length()>0)sb.append(' ');sb.append(i);}}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){string s,a,b;int k;if(!(cin>>s>>a>>b>>k))return 0;vector<int>pb;for(int j=0;j+(int)b.size()<=(int)s.size();j++)if(s.compare(j,b.size(),b)==0)pb.push_back(j);int p=0,f=0;for(int i=0;i+(int)a.size()<=(int)s.size();i++){if(s.compare(i,a.size(),a)!=0)continue;while(p<(int)pb.size()&&pb[p]<i-k)p++;if(p<(int)pb.size()&&abs(pb[p]-i)<=k){if(f)cout<<' ';cout<<i;f=1;}}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nchar s[100005],a[105],b[105];int pb[100005];\nint main(void){int k;if(scanf("%100000s%100s%100s%d",s,a,b,&k)!=4)return 0;int ns=strlen(s),na=strlen(a),nb=strlen(b),m=0;for(int j=0;j+nb<=ns;j++)if(memcmp(s+j,b,nb)==0)pb[m++]=j;int p=0,f=0;for(int i=0;i+na<=ns;i++){if(memcmp(s+i,a,na)!=0)continue;while(p<m&&pb[p]<i-k)p++;if(p<m&&abs(pb[p]-i)<=k){if(f)putchar(32);printf("%d",i);f=1;}}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-beautiful-indices-in-the-given-array-i', title: 'Find Beautiful Indices in the Given Array I',
    description: 'Return sorted indices i where s[i..i+|a|-1]==a and there exists j with s[j..j+|b|-1]==b and |i-j|<=k (or NONE).',
    inputFormat: 'Line 1: s. Line 2: a. Line 3: b. Line 4: k.', outputFormat: 'Space-separated indices or NONE.', constraints: '1 <= s.length <= 10^5\n1 <= a.length, b.length <= 10',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficulty: 'Medium', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=k:', '<k:'),
      java: rs.java.replace('<=k)', '<k)'),
      cpp: rs.cpp.replace('<=k)', '<k)'),
      c: rs.c.replace('<=k)', '<k)'),
    },
    pairs: cases, makeCase: ([s, a, b, k]) => ({ input: `${s}\n${a}\n${b}\n${k}\n`, output: solve(s, a, b, k) }),
    explanations: ['Indices 16 and 33 match my near squirrel.', 'Index 0 matches a.'],
  }));
}

// 22. find-center-of-star-graph
{
  const solve = (e) => {
    const [u1, v1] = e[0], [u2, v2] = e[1];
    return String(u1 === u2 || u1 === v2 ? u1 : v1);
  };
  const cases = [[[1, 2], [2, 3], [4, 2]], [[1, 2], [5, 1], [1, 3], [1, 4]]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(10), c = 1 + rnd(n), e = [];
    for (let u = 1; u <= n; u++) if (u !== c) e.push(rnd(2) ? [c, u] : [u, c]);
    cases.push(e);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nu1,v1,u2,v2=d[2],d[3],d[4],d[5]\nprint(u1 if u1==u2 or u1==v2 else v1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);sc.nextInt();sc.nextInt();int u1=sc.nextInt(),v1=sc.nextInt(),u2=sc.nextInt(),v2=sc.nextInt();System.out.println(u1==u2||u1==v2?u1:v1);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int m,c,u1,v1,u2,v2;if(!(cin>>m>>c>>u1>>v1>>u2>>v2))return 0;cout<<(u1==u2||u1==v2?u1:v1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int m,c,u1,v1,u2,v2;if(scanf("%d%d%d%d%d%d",&m,&c,&u1,&v1,&u2,&v2)!=6)return 0;printf("%d\\n",u1==u2||u1==v2?u1:v1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-center-of-star-graph', title: 'Find Center of Star Graph',
    description: 'Given edges of a star graph of n nodes, return the center node.',
    inputFormat: 'Line 1: m 2. Next m lines: u v.', outputFormat: 'Single integer.', constraints: '3 <= n <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('u1 if u1==u2 or u1==v2 else v1', 'u1'),
      java: rs.java.replace('u1==u2||u1==v2?u1:v1', 'u1'),
      cpp: rs.cpp.replace('u1==u2||u1==v2?u1:v1', 'u1'),
      c: rs.c.replace('u1==u2||u1==v2?u1:v1', 'u1'),
    },
    pairs: cases, makeCase: (e) => ({ input: `${e.length} 2\n${e.map(x => x.join(' ')).join('\n')}\n`, output: solve(e) }),
    explanations: ['Node 2 appears in every edge.', 'Node 1 appears in every edge.'],
  }));
}

// 23. find-champion-i
{
  const solve = (g) => {
    const n = g.length;
    for (let i = 0; i < n; i++) if (g[i].reduce((a, b) => a + b, 0) === n - 1) return String(i);
    return '0';
  };
  const cases = [[[0, 1], [0, 0]], [[0, 0, 1], [1, 0, 1], [0, 0, 0]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(8), ch = rnd(n);
    const g = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) for (let c = r + 1; c < n; c++) {
      if (r === ch) g[r][c] = 1;
      else if (c === ch) g[c][r] = 1;
      else if (rnd(2)) g[r][c] = 1; else g[c][r] = 1;
    }
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]\nfor i in range(n):\n    if sum(d[2+i*n:2+(i+1)*n])==n-1:print(i);break\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++){int s=0;for(int j=0;j<n;j++)s+=sc.nextInt();if(s==n-1){System.out.println(i);return;}}}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;for(int i=0;i<n;i++){int s=0,x;for(int j=0;j<n;j++){cin>>x;s+=x;}if(s==n-1){cout<<i<<"\\n";return 0;}}return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++){int s=0,x;for(int j=0;j<n;j++){scanf("%d",&x);s+=x;}if(s==n-1){printf("%d\\n",i);return 0;}}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-champion-i', title: 'Find Champion I',
    description: 'Given an n x n tournament matrix where grid[i][j] == 1 means team i is stronger than team j, return the champion team.',
    inputFormat: 'Line 1: n n. Next n lines: n integers.', outputFormat: 'Single integer.', constraints: '2 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==n-1', '==0'),
      java: rs.java.replace('s==n-1', 's==0'),
      cpp: rs.cpp.replace('s==n-1', 's==0'),
      c: rs.c.replace('s==n-1', 's==0'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Team 0 beats team 1.', 'Team 1 beats both 0 and 2.'],
  }));
}

// 24. find-closest-number-to-zero
{
  const solve = (a) => {
    let best = a[0];
    for (const x of a) if (Math.abs(x) < Math.abs(best) || (Math.abs(x) === Math.abs(best) && x > best)) best = x;
    return String(best);
  };
  const cases = [[-4, -2, 1, 4, 8], [2, -1, 1], [-1, 1], [-5, -3]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(min(a,key=lambda x:(abs(x),-x)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),b=sc.nextInt();for(int i=1;i<n;i++){int x=sc.nextInt();if(Math.abs(x)<Math.abs(b)||(Math.abs(x)==Math.abs(b)&&x>b))b=x;}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <cstdlib>\nusing namespace std;\nint main(){int n,b;if(!(cin>>n>>b))return 0;for(int i=1;i<n;i++){int x;cin>>x;if(abs(x)<abs(b)||(abs(x)==abs(b)&&x>b))b=x;}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int n,b;if(scanf("%d%d",&n,&b)!=2)return 0;for(int i=1;i<n;i++){int x;scanf("%d",&x);if(abs(x)<abs(b)||(abs(x)==abs(b)&&x>b))b=x;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-closest-number-to-zero', title: 'Find Closest Number to Zero',
    description: 'Return the number in nums closest to 0. If there are multiple answers, return the one with the largest value.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= n <= 1000\n-10^5 <= nums[i] <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-x', 'x'),
      java: rs.java.replace('x>b', 'x<b'),
      cpp: rs.cpp.replace('x>b', 'x<b'),
      c: rs.c.replace('x>b', 'x<b'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['1 is closest to 0.', '1 and -1 tie in distance; return larger 1.'],
  }));
}

// 25. find-common-characters
{
  const solve = (ws) => {
    const minC = Array(26).fill(1e9);
    for (const w of ws) {
      const c = Array(26).fill(0);
      for (const ch of w) c[ch.charCodeAt(0) - 97]++;
      for (let i = 0; i < 26; i++) minC[i] = Math.min(minC[i], c[i]);
    }
    const out = [];
    for (let i = 0; i < 26; i++) for (let k = 0; k < minC[i]; k++) out.push(String.fromCharCode(97 + i));
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [['bella', 'label', 'roller'], ['cool', 'lock', 'cook'], ['abc', 'def']];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(4);
    cases.push(Array.from({ length: n }, () => Array.from({ length: 3 + rnd(6) }, () => 'abcde'[rnd(5)]).join('')));
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\nws=d[1:1+int(d[0])]\nmn=[10**9]*26\nfor w in ws:\n    c=[0]*26\n    for ch in w:c[ord(ch)-97]+=1\n    for i in range(26):mn[i]=min(mn[i],c[i])\no=[chr(97+i) for i in range(26) for _ in range(mn[i])]\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]mn=new int[26];Arrays.fill(mn,1000000);for(int k=0;k<n;k++){String w=sc.next();int[]c=new int[26];for(char ch:w.toCharArray())c[ch-'a']++;for(int i=0;i<26;i++)mn[i]=Math.min(mn[i],c[i]);}StringBuilder sb=new StringBuilder();for(int i=0;i<26;i++)for(int k=0;k<mn[i];k++){if(sb.length()>0)sb.append(' ');sb.append((char)('a'+i));}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>mn(26,1e9);for(int k=0;k<n;k++){string w;cin>>w;int c[26]={};for(char ch:w)c[ch-'a']++;for(int i=0;i<26;i++)mn[i]=min(mn[i],c[i]);}int f=0;for(int i=0;i<26;i++)for(int k=0;k<mn[i];k++){if(f)cout<<' ';cout<<char('a'+i);f=1;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int mn[26];for(int i=0;i<26;i++)mn[i]=1000000;for(int k=0;k<n;k++){char w[105];scanf("%104s",w);int c[26]={};for(int i=0;w[i];i++)c[w[i]-'a']++;for(int i=0;i<26;i++)if(c[i]<mn[i])mn[i]=c[i];}int f=0;for(int i=0;i<26;i++)for(int k=0;k<mn[i];k++){if(f)putchar(32);putchar('a'+i);f=1;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13H.push(buildBegSpec({
    slug: 'find-common-characters', title: 'Find Common Characters',
    description: 'Return all characters that show up in all strings within words (including duplicates) in sorted order, or NONE.',
    inputFormat: 'Line 1: n. Line 2: n space-separated words.', outputFormat: 'Space-separated characters or NONE.', constraints: '1 <= words.length <= 100\n1 <= words[i].length <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for _ in range(mn[i])', 'for _ in range(1 if mn[i]>0 else 0)'),
      java: rs.java.replace('k<mn[i]', 'k<(mn[i]>0?1:0)'),
      cpp: rs.cpp.replace('k<mn[i]', 'k<(mn[i]>0?1:0)'),
      c: rs.c.replace('k<mn[i]', 'k<(mn[i]>0?1:0)'),
    },
    pairs: cases, makeCase: (ws) => ({ input: `${ws.length}\n${ws.join(' ')}\n`, output: solve(ws) }),
    explanations: ['e, l, l appear in all three words.', 'c, o appear in all three words.'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13H };
