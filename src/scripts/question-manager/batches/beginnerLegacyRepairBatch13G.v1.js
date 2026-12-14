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
    originReference: `batches/beginnerLegacyRepairBatch13G.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13G.v1.js#${slug}`,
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

let seed = 13072026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13G = [];

// 1. defanging-an-ip-address
{
  const solve = (s) => s.split('.').join('[.]');
  const cases = ['1.1.1.1', '255.100.50.0', '0.0.0.0'];
  for (let i = 0; i < 17; i++) cases.push(`${rnd(256)}.${rnd(256)}.${rnd(256)}.${rnd(256)}`);
  const rs = {
    python: `import sys\nprint(sys.stdin.read().strip().replace('.','[.]'))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(sc.next().replace(".","[.]"));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;for(char c:s)if(c=='.')cout<<"[.]";else cout<<c;cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[32];if(scanf("%30s",s)!=1)return 0;for(int i=0;s[i];i++)if(s[i]=='.')printf("[.]");else putchar(s[i]);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'defanging-an-ip-address', title: 'Defanging an IP Address',
    description: 'Replace every "." in a valid IPv4 address with "[.]".',
    inputFormat: 'IPv4 string.', outputFormat: 'Defanged IPv4 string.', constraints: 'Valid IPv4 address.',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("'[.]'", "'[]'"),
      java: rs.java.replace('"[.]"', '"[]"'),
      cpp: rs.cpp.replace('"[.]"', '"[]"'),
      c: rs.c.replace('"[.]"', '"[]"'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"1[.]1[.]1[.]1".', '"255[.]100[.]50[.]0".'],
  }));
}

// 2. degree-of-an-array
{
  const solve = (a) => {
    const cnt = new Map(), fst = new Map(), lst = new Map();
    let deg = 0;
    for (let i = 0; i < a.length; i++) {
      if (!fst.has(a[i])) fst.set(a[i], i);
      lst.set(a[i], i);
      const c = (cnt.get(a[i]) || 0) + 1;
      cnt.set(a[i], c);
      if (c > deg) deg = c;
    }
    let ans = a.length;
    for (const [k, c] of cnt.entries()) if (c === deg) ans = Math.min(ans, lst.get(k) - fst.get(k) + 1);
    return String(ans);
  };
  const cases = [[1, 2, 2, 3, 1], [1, 2, 2, 3, 1, 4, 2], [5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(6)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];cnt={};fst={};lst={}\nfor i,x in enumerate(a):cnt[x]=cnt.get(x,0)+1;fst.setdefault(x,i);lst[x]=i\ndeg=max(cnt.values())\nprint(min(lst[x]-fst[x]+1 for x,c in cnt.items() if c==deg))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),deg=0;Map<Integer,Integer>cnt=new HashMap<>(),fst=new HashMap<>(),lst=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();fst.putIfAbsent(x,i);lst.put(x,i);int c=cnt.getOrDefault(x,0)+1;cnt.put(x,c);if(c>deg)deg=c;}int ans=n;for(var e:cnt.entrySet())if(e.getValue()==deg)ans=Math.min(ans,lst.get(e.getKey())-fst.get(e.getKey())+1);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n,deg=0;if(!(cin>>n))return 0;unordered_map<int,int>cnt,fst,lst;for(int i=0;i<n;i++){int x;cin>>x;if(!fst.count(x))fst[x]=i;lst[x]=i;deg=max(deg,++cnt[x]);}int ans=n;for(auto&p:cnt)if(p.second==deg)ans=min(ans,lst[p.first]-fst[p.first]+1);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint cnt[50005],fst[50005],lst[50005];\nint main(void){int n,deg=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<50000;i++)fst[i]=-1;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(fst[x]==-1)fst[x]=i;lst[x]=i;if(++cnt[x]>deg)deg=cnt[x];}int ans=n;for(int i=0;i<50000;i++)if(cnt[i]==deg&&lst[i]-fst[i]+1<ans)ans=lst[i]-fst[i]+1;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'degree-of-an-array', title: 'Degree of an Array',
    description: 'Find the shortest contiguous subarray of nums that has the same degree (maximum element frequency) as nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= n <= 50000\n0 <= nums[i] <= 49999',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('lst[x]-fst[x]+1', 'lst[x]-fst[x]'),
      java: rs.java.replace('lst.get(e.getKey())-fst.get(e.getKey())+1', 'lst.get(e.getKey())-fst.get(e.getKey())'),
      cpp: rs.cpp.replace('lst[p.first]-fst[p.first]+1', 'lst[p.first]-fst[p.first]'),
      c: rs.c.replaceAll('lst[i]-fst[i]+1', 'lst[i]-fst[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[2, 2] has degree 2 and length 2.', '[2, 2, 3, 1, 4, 2] has degree 3 and length 6.'],
  }));
}

// 3. delete-characters-to-make-fancy-string
{
  const solve = (s) => {
    let out = '';
    for (const c of s) {
      const n = out.length;
      if (n >= 2 && out[n - 1] === c && out[n - 2] === c) continue;
      out += c;
    }
    return out;
  };
  const cases = ['leeetcode', 'aaabaaaa', 'aab', 'aaaa'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => String.fromCharCode(97 + rnd(3))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();out=[]\nfor c in s:\n    if len(out)>=2 and out[-1]==c and out[-2]==c:continue\n    out.append(c)\nprint(''.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();StringBuilder sb=new StringBuilder();for(int i=0;i<s.length();i++){char c=s.charAt(i);int n=sb.length();if(n>=2&&sb.charAt(n-1)==c&&sb.charAt(n-2)==c)continue;sb.append(c);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,out;if(!(cin>>s))return 0;for(char c:s){size_t n=out.size();if(n>=2&&out[n-1]==c&&out[n-2]==c)continue;out+=c;}cout<<out<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005],out[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int n=0;for(int i=0;s[i];i++){if(n>=2&&out[n-1]==s[i]&&out[n-2]==s[i])continue;out[n++]=s[i];}out[n]=0;puts(out);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'delete-characters-to-make-fancy-string', title: 'Delete Characters to Make Fancy String',
    description: 'Delete the minimum characters from s so no three consecutive characters are equal.',
    inputFormat: 'Lowercase string s.', outputFormat: 'Fancy string.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and out[-2]==c', ''),
      java: rs.java.replace('&&sb.charAt(n-2)==c', ''),
      cpp: rs.cpp.replace('&&out[n-2]==c', ''),
      c: rs.c.replace('&&out[n-2]==s[i]', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"leeetcode" -> "leetcode".', '"aaabaaaa" -> "aabaa".'],
  }));
}

// 4. destroy-sequential-targets
{
  const solve = (a, sp) => {
    const cnt = new Map();
    let mx = 0;
    for (const x of a) { const r = x % sp; const c = (cnt.get(r) || 0) + 1; cnt.set(r, c); if (c > mx) mx = c; }
    let ans = 1e18;
    for (const x of a) if (cnt.get(x % sp) === mx && x < ans) ans = x;
    return String(ans);
  };
  const cases = [[[3, 7, 8, 1, 1, 5], 2], [[1, 3, 5, 2, 4, 6], 2], [[6, 2, 5], 100]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(30)), 1 + rnd(8)]);
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];sp=d[1+d[0]];cnt=Counter(x%sp for x in a);mx=max(cnt.values())\nprint(min(x for x in a if cnt[x%sp]==mx))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int sp=sc.nextInt(),mx=0;Map<Integer,Integer>cnt=new HashMap<>();for(int x:a){int r=x%sp,c=cnt.getOrDefault(r,0)+1;cnt.put(r,c);if(c>mx)mx=c;}int ans=Integer.MAX_VALUE;for(int x:a)if(cnt.get(x%sp)==mx&&x<ans)ans=x;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n,sp;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>sp;unordered_map<int,int>cnt;int mx=0;for(int x:a)mx=max(mx,++cnt[x%sp]);int ans=2e9;for(int x:a)if(cnt[x%sp]==mx)ans=min(ans,x);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int r,v;}P;\nint a[100005];P ps[100005];\nint cmp(const void*x,const void*y){const P*p=x,*q=y;return p->r!=q->r?p->r-q->r:p->v-q->v;}\nint main(void){int n,sp;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&sp);for(int i=0;i<n;i++)ps[i]=(P){a[i]%sp,a[i]};qsort(ps,n,sizeof(P),cmp);int mx=0,ans=2000000000;for(int i=0;i<n;){int j=i;while(j<n&&ps[j].r==ps[i].r)j++;int c=j-i;if(c>mx||(c==mx&&ps[i].v<ans)){mx=c;ans=ps[i].v;}i=j;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'destroy-sequential-targets', title: 'Destroy Sequential Targets',
    description: 'Return the minimum nums[i] that maximizes the number of targets nums[j] with (nums[j] - nums[i]) divisible by space.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: space.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i], space <= 10^9',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(x', 'max(x'),
      java: rs.java.replace('x<ans', 'x>ans').replace('Integer.MAX_VALUE', '0'),
      cpp: rs.cpp.replace('min(ans,x)', 'max(ans,x)').replace('2e9', '0'),
      c: rs.c.replace('ps[i].v<ans', 'ps[i].v>ans').replace('2000000000', '0'),
    },
    pairs: cases, makeCase: ([a, sp]) => ({ input: `${a.length}\n${a.join(' ')}\n${sp}\n`, output: solve(a, sp) }),
    explanations: ['Seed 1 destroys 5 odd targets.', 'Seed 1 destroys 3 odd targets.'],
  }));
}

// 5. detect-pattern-of-length-m-repeated-k-or-more-times
{
  const solve = (a, m, k) => {
    let cnt = 0;
    for (let i = 0; i + m < a.length; i++) {
      if (a[i] === a[i + m]) cnt++; else cnt = 0;
      if (cnt === (k - 1) * m) return 'true';
    }
    return 'false';
  };
  const cases = [[[1, 2, 4, 4, 4, 4], 1, 3], [[1, 2, 1, 2, 1, 1, 1, 3], 2, 2], [[1, 2, 1, 2, 1, 3], 2, 3]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(12) }, () => 1 + rnd(4)), 1 + rnd(3), 2 + rnd(3)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m,k=d[1+n],d[2+n];c=0\nfor i in range(n-m):\n    c=c+1 if a[i]==a[i+m] else 0\n    if c==(k-1)*m:print('true');sys.exit(0)\nprint('false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int m=sc.nextInt(),k=sc.nextInt(),c=0;for(int i=0;i+m<n;i++){c=(a[i]==a[i+m])?c+1:0;if(c==(k-1)*m){System.out.println("true");return;}}System.out.println("false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int m,k,c=0;cin>>m>>k;for(int i=0;i+m<n;i++){c=(a[i]==a[i+m])?c+1:0;if(c==(k-1)*m){cout<<"true\\n";return 0;}}cout<<"false\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n,m,k,c=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d%d",&m,&k);for(int i=0;i+m<n;i++){c=(a[i]==a[i+m])?c+1:0;if(c==(k-1)*m){puts("true");return 0;}}puts("false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'detect-pattern-of-length-m-repeated-k-or-more-times', title: 'Detect Pattern of Length M Repeated K or More Times',
    description: 'Return true if there exists a pattern of length m repeated k or more times consecutively in arr.',
    inputFormat: 'Line 1: n. Line 2: arr. Line 3: m. Line 4: k.', outputFormat: 'true or false.', constraints: '2 <= arr.length <= 100\n1 <= m <= 100\n2 <= k <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(k-1)*m', 'k*m'),
      java: rs.java.replace('(k-1)*m', 'k*m'),
      cpp: rs.cpp.replace('(k-1)*m', 'k*m'),
      c: rs.c.replace('(k-1)*m', 'k*m'),
    },
    pairs: cases, makeCase: ([a, m, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${m}\n${k}\n`, output: solve(a, m, k) }),
    explanations: ['"4" repeats 4 >= 3 times.', '"1, 2" repeats 2 times.'],
  }));
}

// 6. determine-color-of-a-chessboard-square
{
  const solve = (s) => (((s.charCodeAt(0) - 97 + Number(s[1]) - 1) % 2 === 1) ? 'true' : 'false');
  const cases = ['a1', 'h3', 'c7', 'b2', 'd5', 'h8', 'a8', 'h1'];
  for (let i = 0; i < 12; i++) cases.push(String.fromCharCode(97 + rnd(8)) + String(1 + rnd(8)));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\nprint('true' if (ord(s[0])-97+int(s[1])-1)%2 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();System.out.println((s.charAt(0)-'a'+s.charAt(1)-'1')%2==1?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;cout<<((s[0]-'a'+s[1]-'1')%2?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[8];if(scanf("%7s",s)!=1)return 0;puts((s[0]-'a'+s[1]-'1')%2?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'determine-color-of-a-chessboard-square', title: 'Determine Color of a Chessboard Square',
    description: 'Return true if chessboard coordinate (a1..h8) is white, false if black.',
    inputFormat: '2-character coordinate string.', outputFormat: 'true or false.', constraints: 'a1 <= coordinates <= h8',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("%2 else", "%2==0 else"),
      java: rs.java.replace('==1', '==0'),
      cpp: rs.cpp.replace('%2?"true"', '%2==0?"true"'),
      c: rs.c.replace('%2?"true"', '%2==0?"true"'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['a1 is black -> false.', 'h3 is white -> true.'],
  }));
}

// 7. determine-if-a-cell-is-reachable-at-a-given-time
{
  const solve = (sx, sy, fx, fy, t) => {
    const d = Math.max(Math.abs(sx - fx), Math.abs(sy - fy));
    if (d === 0 && t === 1) return 'false';
    return t >= d ? 'true' : 'false';
  };
  const cases = [[2, 4, 7, 7, 6], [3, 1, 7, 3, 3], [1, 1, 1, 1, 1], [1, 1, 1, 1, 0]];
  for (let i = 0; i < 16; i++) cases.push([1 + rnd(20), 1 + rnd(20), 1 + rnd(20), 1 + rnd(20), rnd(25)]);
  const rs = {
    python: `import sys\nsx,sy,fx,fy,t=map(int,sys.stdin.read().split())\nd=max(abs(sx-fx),abs(sy-fy))\nprint('false' if (d==0 and t==1) or t<d else 'true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int sx=sc.nextInt(),sy=sc.nextInt(),fx=sc.nextInt(),fy=sc.nextInt(),t=sc.nextInt(),d=Math.max(Math.abs(sx-fx),Math.abs(sy-fy));System.out.println((d==0&&t==1)||t<d?"false":"true");}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int sx,sy,fx,fy,t;if(!(cin>>sx>>sy>>fx>>fy>>t))return 0;int d=max(abs(sx-fx),abs(sy-fy));cout<<((d==0&&t==1)||t<d?"false":"true")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int sx,sy,fx,fy,t;if(scanf("%d%d%d%d%d",&sx,&sy,&fx,&fy,&t)!=5)return 0;int dx=abs(sx-fx),dy=abs(sy-fy),d=dx>dy?dx:dy;puts((d==0&&t==1)||t<d?"false":"true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'determine-if-a-cell-is-reachable-at-a-given-time', title: 'Determine if a Cell Is Reachable at a Given Time',
    description: 'Moving to any of 8 neighbors per second, return true if (fx, fy) is reachable from (sx, sy) in exactly t seconds.',
    inputFormat: '5 lines: sx, sy, fx, fy, t.', outputFormat: 'true or false.', constraints: '1 <= sx, sy, fx, fy <= 10^9\n0 <= t <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(d==0 and t==1) or ', ''),
      java: rs.java.replace('(d==0&&t==1)||', ''),
      cpp: rs.cpp.replace('(d==0&&t==1)||', ''),
      c: rs.c.replace('(d==0&&t==1)||', ''),
    },
    pairs: cases, makeCase: ([a, b, c, d, t]) => ({ input: `${a}\n${b}\n${c}\n${d}\n${t}\n`, output: solve(a, b, c, d, t) }),
    explanations: ['Chebyshev distance is 5 <= 6 -> true.', 'Chebyshev distance is 4 > 3 -> false.'],
  }));
}

// 8. determine-if-string-halves-are-alike
{
  const v = new Set('aeiouAEIOU');
  const solve = (s) => {
    let c = 0;
    for (let i = 0; i < s.length / 2; i++) {
      if (v.has(s[i])) c++;
      if (v.has(s[i + s.length / 2])) c--;
    }
    return c === 0 ? 'true' : 'false';
  };
  const cases = ['book', 'textbook', 'AbCdEfGh'];
  const chs = 'aeiouAEIOUbcdfgBCDFG';
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 * (1 + rnd(8)) }, () => chs[rnd(chs.length)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();v=set('aeiouAEIOU');h=len(s)//2\nprint('true' if sum(c in v for c in s[:h])==sum(c in v for c in s[h:]) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int c=0,h=s.length()/2;for(int i=0;i<h;i++){if("aeiouAEIOU".indexOf(s.charAt(i))>=0)c++;if("aeiouAEIOU".indexOf(s.charAt(i+h))>=0)c--;}System.out.println(c==0?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,v="aeiouAEIOU";if(!(cin>>s))return 0;int c=0,h=s.size()/2;for(int i=0;i<h;i++){if(v.find(s[i])!=string::npos)c++;if(v.find(s[i+h])!=string::npos)c--;}cout<<(c==0?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[1005];if(scanf("%1000s",s)!=1)return 0;int c=0,h=strlen(s)/2;for(int i=0;i<h;i++){if(strchr("aeiouAEIOU",s[i]))c++;if(strchr("aeiouAEIOU",s[i+h]))c--;}puts(c==0?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'determine-if-string-halves-are-alike', title: 'Determine if String Halves Are Alike',
    description: 'Return true if the two halves of even-length string s contain the same number of vowels.',
    inputFormat: 'Even-length string s.', outputFormat: 'true or false.', constraints: '2 <= s.length <= 1000 (even)',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("AEIOU", "aeiou"),
      java: rs.java.replaceAll("AEIOU", "aeiou"),
      cpp: rs.cpp.replace("AEIOU", "aeiou"),
      c: rs.c.replaceAll("AEIOU", "aeiou"),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"bo" and "ok" each have 1 vowel.', '"text" (1) vs "book" (2) -> false.'],
  }));
}

// 9. determine-whether-matrix-can-be-obtained-by-rotation
{
  const solve = (a, b) => {
    const n = a.length;
    const eq = (m) => m.every((r, i) => r.every((v, j) => v === b[i][j]));
    let cur = a.map(r => [...r]);
    for (let k = 0; k < 4; k++) {
      if (eq(cur)) return 'true';
      cur = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => cur[n - 1 - j][i]));
    }
    return 'false';
  };
  const cases = [
    [[[0, 1], [1, 0]], [[1, 0], [0, 1]]],
    [[[0, 1], [1, 1]], [[1, 0], [0, 1]]],
    [[[0, 0, 0], [0, 1, 0], [1, 1, 1]], [[1, 1, 1], [0, 1, 0], [0, 0, 0]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(4);
    const a = Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(2)));
    let b = a.map(r => [...r]);
    const rots = rnd(4);
    for (let k = 0; k < rots; k++) b = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => b[n - 1 - c][r]));
    if (i % 2 === 1) b[0][0] ^= 1;
    cases.push([a, b]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=[d[2+i*n:2+(i+1)*n] for i in range(n)];off=2+n*n+2;b=[d[off+i*n:off+(i+1)*n] for i in range(n)]\nfor _ in range(4):\n    if a==b:print('true');sys.exit(0)\n    a=[[a[n-1-j][i] for j in range(n)] for i in range(n)]\nprint('false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]a=new int[n][n],b=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)a[i][j]=sc.nextInt();sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)for(int j=0;j<n;j++)b[i][j]=sc.nextInt();for(int k=0;k<4;k++){if(Arrays.deepEquals(a,b)){System.out.println("true");return;}int[][]nx=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)nx[i][j]=a[n-1-j][i];a=nx;}System.out.println("false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<vector<int>>a(n,vector<int>(n)),b(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)cin>>a[i][j];cin>>n>>c;for(int i=0;i<n;i++)for(int j=0;j<n;j++)cin>>b[i][j];for(int k=0;k<4;k++){if(a==b){cout<<"true\\n";return 0;}auto nx=a;for(int i=0;i<n;i++)for(int j=0;j<n;j++)nx[i][j]=a[n-1-j][i];a=nx;}cout<<"false\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[12][12],b[12][12],nx[12][12];\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&a[i][j]);scanf("%d%d",&n,&c);for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&b[i][j]);for(int k=0;k<4;k++){int eq=1;for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(a[i][j]!=b[i][j])eq=0;if(eq){puts("true");return 0;}for(int i=0;i<n;i++)for(int j=0;j<n;j++)nx[i][j]=a[n-1-j][i];for(int i=0;i<n;i++)for(int j=0;j<n;j++)a[i][j]=nx[i][j];}puts("false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'determine-whether-matrix-can-be-obtained-by-rotation', title: 'Determine Whether Matrix Can Be Obtained By Rotation',
    description: 'Return true if mat can be rotated in 90-degree increments to equal target.',
    inputFormat: 'Line 1: n n. Next n lines: mat. Next line: n n. Next n lines: target.', outputFormat: 'true or false.', constraints: '1 <= n <= 10',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(4)', 'range(2)'),
      java: rs.java.replace('k<4', 'k<2'),
      cpp: rs.cpp.replace('k<4', 'k<2'),
      c: rs.c.replace('k<4', 'k<2'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length} ${a.length}\n${a.map(r => r.join(' ')).join('\n')}\n${b.length} ${b.length}\n${b.map(r => r.join(' ')).join('\n')}\n`, output: solve(a, b) }),
    explanations: ['Rotate 90 degrees -> true.', 'Cannot obtain target -> false.'],
  }));
}

// 10. detonate-the-maximum-bombs
{
  const solve = (bs) => {
    const n = bs.length;
    const adj = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) {
      const dx = bs[i][0] - bs[j][0], dy = bs[i][1] - bs[j][1];
      if (dx * dx + dy * dy <= bs[i][2] * bs[i][2]) adj[i].push(j);
    }
    let best = 0;
    for (let s = 0; s < n; s++) {
      const vis = Array(n).fill(false);
      const q = [s];
      vis[s] = true;
      let cnt = 0;
      while (q.length) {
        const u = q.shift(); cnt++;
        for (const v of adj[u]) if (!vis[v]) { vis[v] = true; q.push(v); }
      }
      if (cnt > best) best = cnt;
    }
    return String(best);
  };
  const cases = [[[2, 1, 3], [6, 1, 4]], [[1, 1, 5], [10, 10, 5]], [[1, 2, 3], [2, 3, 1], [3, 4, 2], [4, 5, 3], [5, 6, 4]]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(8) }, () => [rnd(20), rnd(20), 1 + rnd(10)]));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];bs=[(d[2+3*i],d[3+3*i],d[4+3*i]) for i in range(n)]\nadj=[[] for _ in range(n)]\nfor i in range(n):\n    for j in range(n):\n        if i!=j and (bs[i][0]-bs[j][0])**2+(bs[i][1]-bs[j][1])**2<=bs[i][2]**2:adj[i].append(j)\nbest=0\nfor s in range(n):\n    vis={s};st=[s]\n    while st:\n        u=st.pop()\n        for v in adj[u]:\n            if v not in vis:vis.add(v);st.append(v)\n    best=max(best,len(vis))\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();long[][]b=new long[n][3];for(int i=0;i<n;i++){b[i][0]=sc.nextLong();b[i][1]=sc.nextLong();b[i][2]=sc.nextLong();}int best=0;for(int s=0;s<n;s++){boolean[]vis=new boolean[n];ArrayDeque<Integer>q=new ArrayDeque<>();q.add(s);vis[s]=true;int cnt=0;while(!q.isEmpty()){int u=q.poll();cnt++;for(int v=0;v<n;v++)if(!vis[v]){long dx=b[u][0]-b[v][0],dy=b[u][1]-b[v][1];if(dx*dx+dy*dy<=b[u][2]*b[u][2]){vis[v]=true;q.add(v);}}}if(cnt>best)best=cnt;}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<long long>x(n),y(n),r(n);for(int i=0;i<n;i++)cin>>x[i]>>y[i]>>r[i];int best=0;for(int s=0;s<n;s++){vector<int>vis(n,0),st={s};vis[s]=1;int cnt=0;while(!st.empty()){int u=st.back();st.pop_back();cnt++;for(int v=0;v<n;v++)if(!vis[v]){long long dx=x[u]-x[v],dy=y[u]-y[v];if(dx*dx+dy*dy<=r[u]*r[u]){vis[v]=1;st.push_back(v);}}}best=max(best,cnt);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long x[105],y[105],r[105];int vis[105],st[105];\nint main(void){int n,c,best=0;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%lld%lld%lld",x+i,y+i,r+i);for(int s=0;s<n;s++){for(int i=0;i<n;i++)vis[i]=0;int top=0,cnt=0;st[top++]=s;vis[s]=1;while(top){int u=st[--top];cnt++;for(int v=0;v<n;v++)if(!vis[v]){long long dx=x[u]-x[v],dy=y[u]-y[v];if(dx*dx+dy*dy<=r[u]*r[u]){vis[v]=1;st[top++]=v;}}}if(cnt>best)best=cnt;}printf("%d\\n",best);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'detonate-the-maximum-bombs', title: 'Detonate the Maximum Bombs',
    description: 'Detonate one bomb to trigger a chain reaction of bombs within blast radii. Return maximum bombs detonated.',
    inputFormat: 'Line 1: n 3. Next n lines: x y r.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100\n1 <= x, y, r <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['graph-bfs'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=bs[i][2]**2', '<bs[i][2]**2'),
      java: rs.java.replace('<=b[u][2]*b[u][2]', '<b[u][2]*b[u][2]'),
      cpp: rs.cpp.replace('<=r[u]*r[u]', '<r[u]*r[u]'),
      c: rs.c.replace('<=r[u]*r[u]', '<r[u]*r[u]'),
    },
    pairs: cases, makeCase: (bs) => ({ input: `${bs.length} 3\n${bs.map(b => b.join(' ')).join('\n')}\n`, output: solve(bs) }),
    explanations: ['Bomb 1 triggers bomb 0 -> 2.', 'Disjoint -> 1.'],
  }));
}

// 11. diagonal-traverse
{
  const solve = (g) => {
    const m = g.length, n = g[0].length, out = [];
    let r = 0, c = 0;
    for (let k = 0; k < m * n; k++) {
      out.push(g[r][c]);
      if ((r + c) % 2 === 0) {
        if (c === n - 1) r++; else if (r === 0) c++; else { r--; c++; }
      } else {
        if (r === m - 1) c++; else if (c === 0) r++; else { r++; c--; }
      }
    }
    return out.join(' ');
  };
  const cases = [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[1, 2], [3, 4]], [[5]]];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(5), n = 1 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(40) - 20)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];r=c=0;out=[]\nfor _ in range(m*n):\n    out.append(str(g[r][c]))\n    if (r+c)%2==0:\n        if c==n-1:r+=1\n        elif r==0:c+=1\n        else:r-=1;c+=1\n    else:\n        if r==m-1:c+=1\n        elif c==0:r+=1\n        else:r+=1;c-=1\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int r=0,c=0;StringBuilder sb=new StringBuilder();for(int k=0;k<m*n;k++){if(k>0)sb.append(' ');sb.append(g[r][c]);if((r+c)%2==0){if(c==n-1)r++;else if(r==0)c++;else{r--;c++;}}else{if(r==m-1)c++;else if(c==0)r++;else{r++;c--;}}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int r=0,c=0;for(int k=0;k<m*n;k++){if(k)cout<<' ';cout<<g[r][c];if((r+c)%2==0){if(c==n-1)r++;else if(r==0)c++;else{r--;c++;}}else{if(r==m-1)c++;else if(c==0)r++;else{r++;c--;}}}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[10005];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m*n;i++)scanf("%d",g+i);int r=0,c=0;for(int k=0;k<m*n;k++){if(k)putchar(32);printf("%d",g[r*n+c]);if((r+c)%2==0){if(c==n-1)r++;else if(r==0)c++;else{r--;c++;}}else{if(r==m-1)c++;else if(c==0)r++;else{r++;c--;}}}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'diagonal-traverse', title: 'Diagonal Traverse',
    description: 'Return all elements of an m x n matrix in zig-zag diagonal order.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'm*n space-separated integers.', constraints: '1 <= m * n <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(r+c)%2==0', 'True'),
      java: rs.java.replace('(r+c)%2==0', 'true'),
      cpp: rs.cpp.replace('(r+c)%2==0', '1'),
      c: rs.c.replace('(r+c)%2==0', '1'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Diagonal zig-zag of 3x3 matrix.', 'Diagonal zig-zag of 2x2 matrix.'],
  }));
}

// 12. difference-between-element-sum-and-digit-sum-of-an-array
{
  const solve = (a) => {
    let es = 0, ds = 0;
    for (let x of a) { es += x; while (x > 0) { ds += x % 10; x = Math.floor(x / 10); } }
    return String(Math.abs(es - ds));
  };
  const cases = [[1, 15, 6, 3], [1, 2, 3, 4], [100, 200]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(500)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(abs(sum(a)-sum(int(c) for x in a for c in str(x))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),es=0,ds=0;for(int i=0;i<n;i++){int x=sc.nextInt();es+=x;while(x>0){ds+=x%10;x/=10;}}System.out.println(Math.abs(es-ds));}}\n`,
    cpp: `#include <iostream>\n#include <cstdlib>\nusing namespace std;\nint main(){int n,es=0,ds=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;es+=x;while(x){ds+=x%10;x/=10;}}cout<<abs(es-ds)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int n,es=0,ds=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);es+=x;while(x){ds+=x%10;x/=10;}}printf("%d\\n",abs(es-ds));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'difference-between-element-sum-and-digit-sum-of-an-array', title: 'Difference Between Element Sum and Digit Sum of an Array',
    description: 'Return |elementSum - digitSum| for nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length, nums[i] <= 2000',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sum(a)-', 'sum(a)+'),
      java: rs.java.replace('es-ds', 'es+ds'),
      cpp: rs.cpp.replace('es-ds', 'es+ds'),
      c: rs.c.replace('es-ds', 'es+ds'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['25 - 16 = 9.', '10 - 10 = 0.'],
  }));
}

// 13. distance-between-bus-stops
{
  const solve = (d, s, t) => {
    let a = s, b = t;
    if (a > b) [a, b] = [b, a];
    let cw = 0, tot = 0;
    for (let i = 0; i < d.length; i++) { tot += d[i]; if (i >= a && i < b) cw += d[i]; }
    return String(Math.min(cw, tot - cw));
  };
  const cases = [[[1, 2, 3, 4], 0, 1], [[1, 2, 3, 4], 0, 2], [[1, 2, 3, 4], 0, 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), rnd(n), rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];s,t=d[1+n],d[2+n]\nif s>t:s,t=t,s\ncw=sum(a[s:t])\nprint(min(cw,sum(a)-cw))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int tot=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}int s=sc.nextInt(),t=sc.nextInt();if(s>t){int tmp=s;s=t;t=tmp;}int cw=0;for(int i=s;i<t;i++)cw+=a[i];System.out.println(Math.min(cw,tot-cw));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);int tot=0;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}int s,t;cin>>s>>t;if(s>t)swap(s,t);int cw=0;for(int i=s;i<t;i++)cw+=a[i];cout<<min(cw,tot-cw)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005];\nint main(void){int n,tot=0,s,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}scanf("%d%d",&s,&t);if(s>t){int tmp=s;s=t;t=tmp;}int cw=0;for(int i=s;i<t;i++)cw+=a[i];printf("%d\\n",cw<tot-cw?cw:tot-cw);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'distance-between-bus-stops', title: 'Distance Between Bus Stops',
    description: 'Return the shortest distance between two stops on a circular bus route.',
    inputFormat: 'Line 1: n. Line 2: distance. Lines 3-4: start, destination.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(cw,sum(a)-cw)', 'cw'),
      java: rs.java.replace('Math.min(cw,tot-cw)', 'cw'),
      cpp: rs.cpp.replace('min(cw,tot-cw)', 'cw'),
      c: rs.c.replace('cw<tot-cw?cw:tot-cw', 'cw'),
    },
    pairs: cases, makeCase: ([d, s, t]) => ({ input: `${d.length}\n${d.join(' ')}\n${s}\n${t}\n`, output: solve(d, s, t) }),
    explanations: ['Clockwise distance 1 < counter-clockwise 9.', 'Clockwise distance 3 < counter-clockwise 7.'],
  }));
}

// 14. distinct-prime-factors-of-product-of-array
{
  const solve = (a) => {
    const st = new Set();
    for (let x of a) {
      for (let d = 2; d * d <= x; d++) if (x % d === 0) { st.add(d); while (x % d === 0) x /= d; }
      if (x > 1) st.add(x);
    }
    return String(st.size);
  };
  const cases = [[2, 4, 3, 7, 10, 6], [2, 4, 8, 16], [17, 19]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => 2 + rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nst=set()\nfor x in d[1:1+d[0]]:\n    p=2\n    while p*p<=x:\n        if x%p==0:\n            st.add(p)\n            while x%p==0:x//=p\n        p+=1\n    if x>1:st.add(x)\nprint(len(st))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Set<Integer>st=new HashSet<>();for(int i=0;i<n;i++){int x=sc.nextInt();for(int p=2;p*p<=x;p++)if(x%p==0){st.add(p);while(x%p==0)x/=p;}if(x>1)st.add(x);}System.out.println(st.size());}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_set<int>st;for(int i=0;i<n;i++){int x;cin>>x;for(int p=2;p*p<=x;p++)if(x%p==0){st.insert(p);while(x%p==0)x/=p;}if(x>1)st.insert(x);}cout<<st.size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint has[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);for(int p=2;p*p<=x;p++)if(x%p==0){has[p]=1;while(x%p==0)x/=p;}if(x>1)has[x]=1;}int ans=0;for(int i=2;i<=1000;i++)ans+=has[i];printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'distinct-prime-factors-of-product-of-array', title: 'Distinct Prime Factors of Product of Array',
    description: 'Return the number of distinct prime factors of the product of all elements in nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^4\n2 <= nums[i] <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if x>1:st.add(x)', ''),
      java: rs.java.replace('if(x>1)st.add(x);', ''),
      cpp: rs.cpp.replace('if(x>1)st.insert(x);', ''),
      c: rs.c.replace('if(x>1)has[x]=1;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Prime factors are 2, 3, 5, 7 -> 4.', 'Only prime factor 2 -> 1.'],
  }));
}

// 15. distribute-candies
{
  const solve = (a) => String(Math.min(new Set(a).size, a.length / 2));
  const cases = [[1, 1, 2, 2, 3, 3], [1, 1, 2, 3], [6, 6, 6, 6]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 * (1 + rnd(8)) }, () => rnd(10) - 5));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(min(len(set(a)),len(a)//2))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Set<Integer>st=new HashSet<>();for(int i=0;i<n;i++)st.add(sc.nextInt());System.out.println(Math.min(st.size(),n/2));}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_set<int>st;for(int i=0;i<n;i++){int x;cin>>x;st.insert(x);}cout<<min((int)st.size(),n/2)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[10005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int u=0;for(int i=0;i<n;i++)if(!i||a[i]!=a[i-1])u++;printf("%d\\n",u<n/2?u:n/2);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'distribute-candies', title: 'Distribute Candies',
    description: 'Return the maximum number of different types of candies Alice can eat if she eats n / 2 candies.',
    inputFormat: 'Line 1: n (even). Line 2: candyType.', outputFormat: 'Single integer.', constraints: '2 <= n <= 10^4 (even)',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(len(set(a)),len(a)//2)', 'len(set(a))'),
      java: rs.java.replace('Math.min(st.size(),n/2)', 'st.size()'),
      cpp: rs.cpp.replace('min((int)st.size(),n/2)', 'st.size()'),
      c: rs.c.replace('u<n/2?u:n/2', 'u'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 types, n/2 = 3 -> 3.', '3 types, n/2 = 2 -> 2.'],
  }));
}

// 16. distribute-candies-to-people
{
  const solve = (c, n) => {
    const res = Array(n).fill(0);
    let give = 1, i = 0, rem = c;
    while (rem > 0) {
      const t = Math.min(rem, give);
      res[i % n] += t; rem -= t; give++; i++;
    }
    return res.join(' ');
  };
  const cases = [[7, 4], [10, 3], [1, 1], [100, 5]];
  for (let i = 0; i < 16; i++) cases.push([1 + rnd(500), 1 + rnd(10)]);
  const rs = {
    python: `import sys\nc,n=map(int,sys.stdin.read().split())\nres=[0]*n;g=1;i=0\nwhile c>0:t=min(c,g);res[i%n]+=t;c-=t;g+=1;i+=1\nprint(' '.join(map(str,res)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int c=sc.nextInt(),n=sc.nextInt();int[]res=new int[n];int g=1,i=0;while(c>0){int t=Math.min(c,g);res[i%n]+=t;c-=t;g++;i++;}StringBuilder sb=new StringBuilder();for(int j=0;j<n;j++){if(j>0)sb.append(' ');sb.append(res[j]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int c,n;if(!(cin>>c>>n))return 0;vector<int>res(n,0);int g=1,i=0;while(c>0){int t=min(c,g);res[i%n]+=t;c-=t;g++;i++;}for(int j=0;j<n;j++){if(j)cout<<' ';cout<<res[j];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint res[1005];\nint main(void){int c,n,g=1,i=0;if(scanf("%d%d",&c,&n)!=2)return 0;while(c>0){int t=c<g?c:g;res[i%n]+=t;c-=t;g++;i++;}for(int j=0;j<n;j++){if(j)putchar(32);printf("%d",res[j]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'distribute-candies-to-people', title: 'Distribute Candies to People',
    description: 'Distribute 1, 2, 3, ... candies cyclically to n people until candies run out.',
    inputFormat: 'Line 1: candies. Line 2: num_people.', outputFormat: 'n space-separated integers.', constraints: '1 <= candies <= 10^9\n1 <= num_people <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(c,g)', 'g'),
      java: rs.java.replace('Math.min(c,g)', 'g'),
      cpp: rs.cpp.replace('min(c,g)', 'g'),
      c: rs.c.replace('c<g?c:g', 'g'),
    },
    pairs: cases, makeCase: ([c, n]) => ({ input: `${c}\n${n}\n`, output: solve(c, n) }),
    explanations: ['[1, 2, 3, 1] for 7 candies, 4 people.', '[5, 2, 3] for 10 candies, 3 people.'],
  }));
}

// 17. distribute-elements-into-two-arrays-i
{
  const solve = (a) => {
    const a1 = [a[0]], a2 = [a[1]];
    for (let i = 2; i < a.length; i++) {
      if (a1[a1.length - 1] > a2[a2.length - 1]) a1.push(a[i]); else a2.push(a[i]);
    }
    return [...a1, ...a2].join(' ');
  };
  const cases = [[2, 1, 3], [5, 4, 3, 8], [1, 2, 3]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(10);
    const s = new Set();
    while (s.size < n) s.add(1 + rnd(50));
    cases.push([...s]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];x=[a[0]];y=[a[1]]\nfor v in a[2:]:(x if x[-1]>y[-1] else y).append(v)\nprint(' '.join(map(str,x+y)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();List<Integer>x=new ArrayList<>(),y=new ArrayList<>();x.add(sc.nextInt());y.add(sc.nextInt());for(int i=2;i<n;i++){int v=sc.nextInt();if(x.get(x.size()-1)>y.get(y.size()-1))x.add(v);else y.add(v);}x.addAll(y);StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(x.get(i));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>x(1),y(1);cin>>x[0]>>y[0];for(int i=2;i<n;i++){int v;cin>>v;(x.back()>y.back()?x:y).push_back(v);}x.insert(x.end(),y.begin(),y.end());for(int i=0;i<n;i++){if(i)cout<<' ';cout<<x[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint x[55],y[55];\nint main(void){int n,xn=1,yn=1;if(scanf("%d%d%d",&n,x,y)!=3)return 0;for(int i=2;i<n;i++){int v;scanf("%d",&v);if(x[xn-1]>y[yn-1])x[xn++]=v;else y[yn++]=v;}for(int i=0;i<xn;i++){if(i)putchar(32);printf("%d",x[i]);}for(int i=0;i<yn;i++)printf(" %d",y[i]);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'distribute-elements-into-two-arrays-i', title: 'Distribute Elements Into Two Arrays I',
    description: 'Distribute elements of nums into arr1 and arr2 based on comparing their last elements, then concatenate arr1 + arr2.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '3 <= n <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x[-1]>y[-1]', 'x[-1]<y[-1]'),
      java: rs.java.replace('x.get(x.size()-1)>y.get(y.size()-1)', 'x.get(x.size()-1)<y.get(y.size()-1)'),
      cpp: rs.cpp.replace('x.back()>y.back()', 'x.back()<y.back()'),
      c: rs.c.replace('x[xn-1]>y[yn-1]', 'x[xn-1]<y[yn-1]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['arr1=[2,3], arr2=[1] -> 2 3 1.', 'arr1=[5,3], arr2=[4,8] -> 5 3 4 8.'],
  }));
}

// 18. divide-array-into-equal-pairs
{
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    return [...mp.values()].every(c => c % 2 === 0) ? 'true' : 'false';
  };
  const cases = [[3, 2, 3, 2, 2, 2], [1, 2, 3, 4], [5, 5]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(6), arr = [];
    for (let k = 0; k < n; k++) { const v = 1 + rnd(10); arr.push(v, v); }
    if (i % 2 === 1) arr[0]++;
    cases.push(arr);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nprint('true' if all(c%2==0 for c in Counter(d[1:1+d[0]]).values()) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[505];for(int i=0;i<n;i++)c[sc.nextInt()]++;for(int v:c)if(v%2==1){System.out.println("false");return;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c[505]={0};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c[x]++;}for(int v:c)if(v%2){cout<<"false\\n";return 0;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint c[505];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c[x]++;}for(int i=0;i<=500;i++)if(c[i]%2){puts("false");return 0;}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'divide-array-into-equal-pairs', title: 'Divide Array Into Equal Pairs',
    description: 'Return true if nums (length 2n) can be divided into n pairs of equal elements.',
    inputFormat: 'Line 1: 2n. Line 2: nums.', outputFormat: 'true or false.', constraints: '1 <= n <= 500\n1 <= nums[i] <= 500',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("print('true'", "print('false'"),
      java: rs.java.replace('"true"', '"false"'),
      cpp: rs.cpp.replace('"true\\n"', '"false\\n"'),
      c: rs.c.replace('"true"', '"false"'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['(2,2), (2,2), (3,3) -> true.', 'All distinct -> false.'],
  }));
}

// 19. divide-array-into-increasing-sequences
{
  const solve = (a, k) => {
    const mp = new Map();
    let mx = 0;
    for (const x of a) { const c = (mp.get(x) || 0) + 1; mp.set(x, c); if (c > mx) mx = c; }
    return mx * k <= a.length ? 'true' : 'false';
  };
  const cases = [[[1, 2, 2, 3, 3, 4, 4], 3], [[5, 6, 6, 7, 8], 3], [[1, 1, 1], 2]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(10);
    const a = Array.from({ length: n }, () => 1 + rnd(6)).sort((x, y) => x - y);
    cases.push([a, 1 + rnd(4)]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\nprint('true' if max(Counter(a).values())*k<=n else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=0,pv=-1,c=0;for(int i=0;i<n;i++){int x=sc.nextInt();c=(x==pv)?c+1:1;pv=x;if(c>mx)mx=c;}long k=sc.nextLong();System.out.println(mx*k<=n?"true":"false");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,mx=0,pv=-1,c=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c=(x==pv)?c+1:1;pv=x;if(c>mx)mx=c;}long long k;cin>>k;cout<<(mx*k<=n?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,mx=0,pv=-1,c=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c=(x==pv)?c+1:1;pv=x;if(c>mx)mx=c;}long long k;scanf("%lld",&k);puts(mx*k<=n?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'divide-array-into-increasing-sequences', title: 'Divide Array Into Increasing Sequences',
    description: 'Given sorted nums, return true if it can be partitioned into disjoint strictly increasing subsequences each of length >= k.',
    inputFormat: 'Line 1: n. Line 2: sorted nums. Line 3: k.', outputFormat: 'true or false.', constraints: '1 <= k <= nums.length <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=n', '<n'),
      java: rs.java.replace('<=n', '<n'),
      cpp: rs.cpp.replace('<=n', '<n'),
      c: rs.c.replace('<=n', '<n'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[1,2,3,4] and [2,3,4] -> true.', 'Max frequency 2 needs length >= 6 -> false.'],
  }));
}

// 20. divide-chocolate
{
  const solve = (a, k) => {
    let lo = 1, hi = a.reduce((x, y) => x + y, 0), ans = 1;
    while (lo <= hi) {
      const m = Math.floor((lo + hi) / 2);
      let s = 0, cnt = 0;
      for (const x of a) { s += x; if (s >= m) { cnt++; s = 0; } }
      if (cnt >= k + 1) { ans = m; lo = m + 1; } else hi = m - 1;
    }
    return String(ans);
  };
  const cases = [[[1, 2, 3, 4, 5, 6, 7, 8, 9], 5], [[5, 6, 7, 8, 9, 1, 2, 3, 4], 8], [[1, 2, 2, 1, 2, 2, 1, 2, 2], 2]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];k=d[1+d[0]];lo,hi,ans=1,sum(a),1\nwhile lo<=hi:\n    m=(lo+hi)//2;s=cnt=0\n    for x in a:\n        s+=x\n        if s>=m:cnt+=1;s=0\n    if cnt>=k+1:ans=m;lo=m+1\n    else:hi=m-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int hi=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();hi+=a[i];}int k=sc.nextInt(),lo=1,ans=1;while(lo<=hi){int m=(lo+hi)>>>1,s=0,cnt=0;for(int x:a){s+=x;if(s>=m){cnt++;s=0;}}if(cnt>=k+1){ans=m;lo=m+1;}else hi=m-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);int hi=0;for(int i=0;i<n;i++){cin>>a[i];hi+=a[i];}int k,lo=1,ans=1;cin>>k;while(lo<=hi){int m=lo+(hi-lo)/2,s=0,cnt=0;for(int x:a){s+=x;if(s>=m){cnt++;s=0;}}if(cnt>=k+1){ans=m;lo=m+1;}else hi=m-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005];\nint main(void){int n,hi=0,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);hi+=a[i];}scanf("%d",&k);int lo=1,ans=1;while(lo<=hi){int m=lo+(hi-lo)/2,s=0,cnt=0;for(int i=0;i<n;i++){s+=a[i];if(s>=m){cnt++;s=0;}}if(cnt>=k+1){ans=m;lo=m+1;}else hi=m-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'divide-chocolate', title: 'Divide Chocolate',
    description: 'Cut chocolate bar into k+1 contiguous pieces to maximize the minimum piece sweetness.',
    inputFormat: 'Line 1: n. Line 2: sweetness. Line 3: k.', outputFormat: 'Single integer.', constraints: '0 <= k < n <= 10^4\n1 <= sweetness[i] <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k+1', 'k'),
      java: rs.java.replace('k+1', 'k'),
      cpp: rs.cpp.replace('k+1', 'k'),
      c: rs.c.replace('k+1', 'k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Cut into 6 pieces with min sweetness 6.', 'Cut into 9 pieces with min sweetness 1.'],
  }));
}

// 21. divide-players-into-teams-of-equal-skill
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y), n = s.length;
    const tgt = s[0] + s[n - 1];
    let ans = 0;
    for (let i = 0; i < n / 2; i++) {
      if (s[i] + s[n - 1 - i] !== tgt) return '-1';
      ans += s[i] * s[n - 1 - i];
    }
    return String(ans);
  };
  const cases = [[3, 2, 5, 1, 3, 4], [3, 4], [1, 1, 2, 3]];
  for (let i = 0; i < 17; i++) {
    const h = 1 + rnd(6), t = 10 + rnd(20), arr = [];
    for (let j = 0; j < h; j++) { const x = 1 + rnd(t - 1); arr.push(x, t - x); }
    if (i % 2 === 1) arr[0]++;
    cases.push(arr);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);n=len(a);t=a[0]+a[-1];ans=0\nfor i in range(n//2):\n    if a[i]+a[n-1-i]!=t:print(-1);sys.exit(0)\n    ans+=a[i]*a[n-1-i]\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int t=a[0]+a[n-1];long ans=0;for(int i=0;i<n/2;i++){if(a[i]+a[n-1-i]!=t){System.out.println(-1);return;}ans+=(long)a[i]*a[n-1-i];}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int t=a[0]+a[n-1];long long ans=0;for(int i=0;i<n/2;i++){if(a[i]+a[n-1-i]!=t){cout<<-1<<"\\n";return 0;}ans+=1LL*a[i]*a[n-1-i];}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int t=a[0]+a[n-1];long long ans=0;for(int i=0;i<n/2;i++){if(a[i]+a[n-1-i]!=t){puts("-1");return 0;}ans+=1LL*a[i]*a[n-1-i];}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'divide-players-into-teams-of-equal-skill', title: 'Divide Players Into Teams of Equal Skill',
    description: 'Pair players into teams of equal total skill and return sum of skill products, or -1 if impossible.',
    inputFormat: 'Line 1: n (even). Line 2: skill.', outputFormat: 'Single integer.', constraints: '2 <= n <= 10^5 (even)\n1 <= skill[i] <= 1000',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if a[i]+a[n-1-i]!=t:print(-1);sys.exit(0)', ''),
      java: rs.java.replace('if(a[i]+a[n-1-i]!=t){System.out.println(-1);return;}', ''),
      cpp: rs.cpp.replace('if(a[i]+a[n-1-i]!=t){cout<<-1<<"\\n";return 0;}', ''),
      c: rs.c.replace('if(a[i]+a[n-1-i]!=t){puts("-1");return 0;}', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['(1,5)+(2,4)+(3,3) = 22.', 'Cannot form equal-skill teams -> -1.'],
  }));
}

// 22. divide-two-integers
{
  const solve = (a, b) => {
    if (a === -2147483648 && b === -1) return '2147483647';
    return String(Math.trunc(a / b));
  };
  const cases = [[10, 3], [7, -3], [-2147483648, -1], [-2147483648, 1], [0, 5]];
  for (let i = 0; i < 15; i++) cases.push([rnd(2000) - 1000, (rnd(2) ? 1 : -1) * (1 + rnd(50))]);
  const rs = {
    python: `import sys\na,b=map(int,sys.stdin.read().split())\nif a==-2147483648 and b==-1:print(2147483647);sys.exit(0)\ns=-1 if (a<0)^(b<0) else 1\na,b=abs(a),abs(b);q=0\nfor i in range(31,-1,-1):\n    if (a>>i)>=b:a-=b<<i;q+=1<<i\nprint(s*q)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long a=sc.nextLong(),b=sc.nextLong();if(a==-2147483648L&&b==-1){System.out.println(2147483647);return;}long s=((a<0)^(b<0))?-1:1;a=Math.abs(a);b=Math.abs(b);long q=0;for(int i=31;i>=0;i--)if((a>>i)>=b){a-=b<<i;q+=1L<<i;}System.out.println(s*q);}}\n`,
    cpp: `#include <iostream>\n#include <cstdlib>\nusing namespace std;\nint main(){long long a,b;if(!(cin>>a>>b))return 0;if(a==-2147483648LL&&b==-1){cout<<2147483647<<"\\n";return 0;}long long s=((a<0)^(b<0))?-1:1;a=llabs(a);b=llabs(b);long long q=0;for(int i=31;i>=0;i--)if((a>>i)>=b){a-=b<<i;q+=1LL<<i;}cout<<s*q<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){long long a,b;if(scanf("%lld%lld",&a,&b)!=2)return 0;if(a==-2147483648LL&&b==-1){puts("2147483647");return 0;}long long s=((a<0)^(b<0))?-1:1;a=llabs(a);b=llabs(b);long long q=0;for(int i=31;i>=0;i--)if((a>>i)>=b){a-=b<<i;q+=1LL<<i;}printf("%lld\\n",s*q);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'divide-two-integers', title: 'Divide Two Integers',
    description: 'Compute truncated integer division dividend / divisor without multiplication, division, or mod, clamping overflow to 2^31 - 1.',
    inputFormat: 'Line 1: dividend. Line 2: divisor.', outputFormat: 'Single 32-bit signed integer.', constraints: '-2^31 <= dividend, divisor <= 2^31 - 1\ndivisor != 0',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2147483647', '2147483648'),
      java: rs.java.replace('2147483647', '2147483648L'),
      cpp: rs.cpp.replace('2147483647', '2147483648LL'),
      c: rs.c.replace('2147483647', '2147483648'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['10 / 3 = 3.', '7 / -3 = -2.'],
  }));
}

// 23. double-modular-exponentiation
{
  const mp = (a, b, m) => {
    let r = 1 % m, x = a % m, e = b;
    while (e > 0) { if (e & 1) r = (r * x) % m; x = (x * x) % m; e >>= 1; }
    return r;
  };
  const solve = (vars, tgt) => {
    const out = [];
    for (let i = 0; i < vars.length; i++) {
      const [a, b, c, m] = vars[i];
      if (mp(mp(a, b, 10), c, m) === tgt) out.push(i);
    }
    return out.length ? out.join(' ') : '-1';
  };
  const cases = [[[[2, 3, 3, 10], [3, 3, 3, 1], [6, 1, 1, 4]], 2], [[[39, 3, 1000, 1000]], 17]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(6);
    cases.push([Array.from({ length: n }, () => [1 + rnd(20), 1 + rnd(10), 1 + rnd(10), 2 + rnd(15)]), rnd(10)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];tgt=d[2+4*n];out=[str(i) for i in range(n) if pow(pow(d[2+4*i],d[3+4*i],10),d[4+4*i],d[5+4*i])==tgt]\nprint(' '.join(out) if out else '-1')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int mp(int a,int b,int m){int r=1%m;a%=m;while(b>0){if((b&1)==1)r=r*a%m;a=a*a%m;b>>=1;}return r;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]v=new int[n][4];for(int i=0;i<n;i++)for(int j=0;j<4;j++)v[i][j]=sc.nextInt();int tgt=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++)if(mp(mp(v[i][0],v[i][1],10),v[i][2],v[i][3])==tgt){if(sb.length()>0)sb.append(' ');sb.append(i);}System.out.println(sb.length()>0?sb.toString():"-1");}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint mp(int a,int b,int m){int r=1%m;a%=m;while(b){if(b&1)r=r*a%m;a=a*a%m;b>>=1;}return r;}\nint main(){int n,col;if(!(cin>>n>>col))return 0;vector<int>a(n),b(n),c(n),m(n);for(int i=0;i<n;i++)cin>>a[i]>>b[i]>>c[i]>>m[i];int tgt;cin>>tgt;bool any=0;for(int i=0;i<n;i++)if(mp(mp(a[i],b[i],10),c[i],m[i])==tgt){if(any)cout<<' ';cout<<i;any=1;}if(!any)cout<<-1;cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105],b[105],c[105],m[105];\nint mp(int x,int e,int mod){int r=1%mod;x%=mod;while(e){if(e&1)r=r*x%mod;x=x*x%mod;e>>=1;}return r;}\nint main(void){int n,col,tgt;if(scanf("%d%d",&n,&col)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d%d%d",a+i,b+i,c+i,m+i);scanf("%d",&tgt);int any=0;for(int i=0;i<n;i++)if(mp(mp(a[i],b[i],10),c[i],m[i])==tgt){if(any)putchar(32);printf("%d",i);any=1;}if(!any)printf("-1");putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'double-modular-exponentiation', title: 'Double Modular Exponentiation',
    description: 'Return all indices i where ((a_i^b_i % 10)^c_i) % m_i == target, or -1 if none.',
    inputFormat: 'Line 1: n 4. Next n lines: a b c m. Last line: target.', outputFormat: 'Space-separated indices, or -1.', constraints: '1 <= n <= 100\n1 <= a, b, c, m <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace(',10)', ',100)'),
      java: rs.java.replace(',10)', ',100)'),
      cpp: rs.cpp.replace(',10)', ',100)'),
      c: rs.c.replace(',10)', ',100)'),
    },
    pairs: cases, makeCase: ([vs, t]) => ({ input: `${vs.length} 4\n${vs.map(r => r.join(' ')).join('\n')}\n${t}\n`, output: solve(vs, t) }),
    explanations: ['Indices 0 and 2 evaluate to 2.', 'No index evaluates to 17 -> -1.'],
  }));
}

// 24. duplicate-zeros
{
  const solve = (a) => {
    const out = [];
    for (const x of a) {
      if (out.length >= a.length) break;
      out.push(x);
      if (x === 0 && out.length < a.length) out.push(0);
    }
    return out.join(' ');
  };
  const cases = [[1, 0, 2, 3, 0, 4, 5, 0], [1, 2, 3], [0, 0, 0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(5)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];out=[]\nfor x in a:\n    out.append(x)\n    if x==0:out.append(0)\nprint(' '.join(map(str,out[:n])))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]out=new int[n];int k=0;for(int i=0;i<n;i++){int x=sc.nextInt();if(k<n)out[k++]=x;if(x==0&&k<n)out[k++]=0;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(out[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>out;for(int i=0;i<n;i++){int x;cin>>x;out.push_back(x);if(x==0)out.push_back(0);}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<out[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint out[20005];\nint main(void){int n,k=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);out[k++]=x;if(x==0)out[k++]=0;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",out[i]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'duplicate-zeros', title: 'Duplicate Zeros',
    description: 'Duplicate each occurrence of 0 in arr, shifting elements right and truncating to the original length.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'n space-separated integers.', constraints: '1 <= arr.length <= 10^4\n0 <= arr[i] <= 9',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if x==0:out.append(0)', ''),
      java: rs.java.replace('if(x==0&&k<n)out[k++]=0;', ''),
      cpp: rs.cpp.replace('if(x==0)out.push_back(0);', ''),
      c: rs.c.replace('if(x==0)out[k++]=0;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,0,0,2,3,0,0,4].', 'No zeros -> unchanged.'],
  }));
}

// 25. earliest-second-to-mark-indices-i
{
  const solve = (nums, ch) => {
    const n = nums.length, m = ch.length;
    const ok = (T) => {
      const last = Array(n).fill(-1);
      for (let s = 0; s < T; s++) last[ch[s] - 1] = s;
      if (last.some(x => x === -1)) return false;
      let avail = 0;
      for (let s = 0; s < T; s++) {
        const idx = ch[s] - 1;
        if (last[idx] === s) { if (avail < nums[idx]) return false; avail -= nums[idx]; }
        else avail++;
      }
      return true;
    };
    let lo = 1, hi = m, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (ok(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;
    }
    return String(ans);
  };
  const cases = [[[2, 2, 0], [2, 2, 2, 2, 3, 2, 2, 1]], [[1, 3], [1, 1, 1, 2, 1, 1, 1]], [[0, 1], [2, 2, 2]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(5), m = n + rnd(10);
    cases.push([Array.from({ length: n }, () => rnd(4)), Array.from({ length: m }, () => 1 + rnd(n))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];nums=d[1:1+n];m=d[1+n];ch=d[2+n:2+n+m]\ndef ok(T):\n    last=[-1]*n\n    for s in range(T):last[ch[s]-1]=s\n    if -1 in last:return False\n    av=0\n    for s in range(T):\n        idx=ch[s]-1\n        if last[idx]==s:\n            if av<nums[idx]:return False\n            av-=nums[idx]\n        else:av+=1\n    return True\nlo,hi,ans=1,m,-1\nwhile lo<=hi:\n    mid=(lo+hi)//2\n    if ok(mid):ans=mid;hi=mid-1\n    else:lo=mid+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n,m;static int[]nums,ch;\n    static boolean ok(int T){int[]last=new int[n];Arrays.fill(last,-1);for(int s=0;s<T;s++)last[ch[s]-1]=s;for(int x:last)if(x==-1)return false;long av=0;for(int s=0;s<T;s++){int idx=ch[s]-1;if(last[idx]==s){if(av<nums[idx])return false;av-=nums[idx];}else av++;}return true;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();nums=new int[n];for(int i=0;i<n;i++)nums[i]=sc.nextInt();m=sc.nextInt();ch=new int[m];for(int i=0;i<m;i++)ch[i]=sc.nextInt();int lo=1,hi=m,ans=-1;while(lo<=hi){int mid=(lo+hi)>>>1;if(ok(mid)){ans=mid;hi=mid-1;}else lo=mid+1;}System.out.println(ans);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>nums(n);for(int i=0;i<n;i++)cin>>nums[i];cin>>m;vector<int>ch(m);for(int i=0;i<m;i++)cin>>ch[i];auto ok=[&](int T){vector<int>last(n,-1);for(int s=0;s<T;s++)last[ch[s]-1]=s;for(int x:last)if(x==-1)return false;long long av=0;for(int s=0;s<T;s++){int idx=ch[s]-1;if(last[idx]==s){if(av<nums[idx])return false;av-=nums[idx];}else av++;}return true;};int lo=1,hi=m,ans=-1;while(lo<=hi){int mid=(lo+hi)/2;if(ok(mid)){ans=mid;hi=mid-1;}else lo=mid+1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint nums[2005],ch[2005],last[2005],n,m;\nint ok(int T){for(int i=0;i<n;i++)last[i]=-1;for(int s=0;s<T;s++)last[ch[s]-1]=s;for(int i=0;i<n;i++)if(last[i]==-1)return 0;long long av=0;for(int s=0;s<T;s++){int idx=ch[s]-1;if(last[idx]==s){if(av<nums[idx])return 0;av-=nums[idx];}else av++;}return 1;}\nint main(void){if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",nums+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",ch+i);int lo=1,hi=m,ans=-1;while(lo<=hi){int mid=(lo+hi)/2;if(ok(mid)){ans=mid;hi=mid-1;}else lo=mid+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13G.push(buildBegSpec({
    slug: 'earliest-second-to-mark-indices-i', title: 'Earliest Second to Mark Indices I',
    description: 'Each second decrement an index or mark index changeIndices[s] if its value is 0. Return earliest second all indices can be marked, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: m. Line 4: changeIndices.', outputFormat: 'Single integer.', constraints: '1 <= n, m <= 2000\n0 <= nums[i] <= 10^9',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('av<nums[idx]', 'av<=nums[idx]'),
      java: rs.java.replace('av<nums[idx]', 'av<=nums[idx]'),
      cpp: rs.cpp.replace('av<nums[idx]', 'av<=nums[idx]'),
      c: rs.c.replace('av<nums[idx]', 'av<=nums[idx]'),
    },
    pairs: cases, makeCase: ([a, c]) => ({ input: `${a.length}\n${a.join(' ')}\n${c.length}\n${c.join(' ')}\n`, output: solve(a, c) }),
    explanations: ['All 3 indices marked by second 8.', 'All indices marked by second 6.'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13G };
