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
    originReference: `batches/beginnerLegacyRepairBatch13P.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13P.v1.js#${slug}`,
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

const beginnerLegacyRepairBatch13P = [];

// 1. reach-a-number
(() => {
  const rnd = makeRng(131601);
  const solve = (t) => {
    const tar = Math.abs(t);
    let k = 0, s = 0;
    while (s < tar || (s - tar) % 2 !== 0) { k++; s += k; }
    return String(k);
  };
  const cases = [2, 3, -5, 1, 4, 10, 15, 100];
  for (let i = 0; i < 12; i++) cases.push((rnd(2) ? 1 : -1) * (1 + rnd(1000)));
  const rs = {
    python: `t=abs(int(input()))\nk=s=0\nwhile s<t or (s-t)%2:k+=1;s+=k\nprint(k)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long t=Math.abs(sc.nextLong()),k=0,s=0;while(s<t||(s-t)%2!=0){k++;s+=k;}System.out.println(k);}}\n`,
    cpp: `#include <iostream>\n#include <cstdlib>\nusing namespace std;\nint main(){long long t;if(!(cin>>t))return 0;t=llabs(t);long long k=0,s=0;while(s<t||(s-t)%2!=0){k++;s+=k;}cout<<k<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){long long t;if(scanf("%lld",&t)!=1)return 0;t=llabs(t);long long k=0,s=0;while(s<t||(s-t)%2!=0){k++;s+=k;}printf("%lld\\n",k);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'reach-a-number', title: 'Reach a Number',
    description: 'Starting at 0, on move i take i steps left or right; return min moves to reach target.',
    inputFormat: 'Single integer target.', outputFormat: 'Single integer.', constraints: '-10^9 <= target <= 10^9',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or (s-t)%2', ''),
      java: rs.java.replace('||(s-t)%2!=0', ''),
      cpp: rs.cpp.replace('||(s-t)%2!=0', ''),
      c: rs.c.replace('||(s-t)%2!=0', ''),
    },
    pairs: cases, makeCase: (t) => ({ input: `${t}\n`, output: solve(t) }),
  }));
})();

// 2. rearrange-array-elements-by-sign
(() => {
  const rnd = makeRng(131602);
  const solve = (a) => {
    const pos = a.filter((x) => x > 0), neg = a.filter((x) => x < 0);
    const res = [];
    for (let i = 0; i < pos.length; i++) res.push(pos[i], neg[i]);
    return res.join(' ');
  };
  const cases = [[3, 1, -2, -5, 2, -4], [-1, 1]];
  for (let i = 0; i < 18; i++) {
    const h = 1 + rnd(6);
    const arr = [...Array.from({ length: h }, () => 1 + rnd(20)), ...Array.from({ length: h }, () => -(1 + rnd(20)))];
    arr.sort(() => rnd(3) - 1);
    cases.push(arr);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];pos=[x for x in a if x>0];neg=[x for x in a if x<0]\nres=[]\nfor p,n in zip(pos,neg):res.extend((p,n))\nprint(" ".join(map(str,res)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]res=new int[n];int p=0,ng=1;for(int i=0;i<n;i++){int x=sc.nextInt();if(x>0){res[p]=x;p+=2;}else{res[ng]=x;ng+=2;}}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(res[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>res(n);int p=0,ng=1;for(int i=0;i<n;i++){int x;cin>>x;if(x>0){res[p]=x;p+=2;}else{res[ng]=x;ng+=2;}}for(int i=0;i<n;i++)cout<<(i?" ":"")<<res[i];cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint res[200005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int p=0,ng=1;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x>0){res[p]=x;p+=2;}else{res[ng]=x;ng+=2;}}for(int i=0;i<n;i++)printf("%s%d",i?" ":"",res[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'rearrange-array-elements-by-sign', title: 'Rearrange Array Elements by Sign',
    description: 'Rearrange nums with equal positive and negative counts so signs alternate starting with positive, preserving relative order.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '2 <= nums.length <= 2 * 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(p,n)', '(n,p)'),
      java: rs.java.replace('p=0,ng=1', 'p=1,ng=0'),
      cpp: rs.cpp.replace('p=0,ng=1', 'p=1,ng=0'),
      c: rs.c.replace('p=0,ng=1', 'p=1,ng=0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${solve(a)}\n` }),
  }));
})();

// 3. rearrange-characters-to-make-target-string
(() => {
  const rnd = makeRng(131603);
  const solve = (s, t) => {
    const c1 = Array(26).fill(0), c2 = Array(26).fill(0);
    for (const ch of s) c1[ch.charCodeAt(0) - 97]++;
    for (const ch of t) c2[ch.charCodeAt(0) - 97]++;
    let ans = 1e9;
    for (let i = 0; i < 26; i++) if (c2[i] > 0) ans = Math.min(ans, Math.floor(c1[i] / c2[i]));
    return String(ans);
  };
  const cases = [['ilovecodingonleetcode', 'code'], ['abcba', 'abc'], ['abbaccaddaeea', 'aaaaa']];
  for (let i = 0; i < 17; i++) {
    let s = '', t = '';
    const ls = 5 + rnd(15), lt = 1 + rnd(5);
    for (let j = 0; j < ls; j++) s += String.fromCharCode(97 + rnd(5));
    for (let j = 0; j < lt; j++) t += String.fromCharCode(97 + rnd(5));
    cases.push([s, t]);
  }
  const rs = {
    python: `from collections import Counter\ns=Counter(input().strip());t=Counter(input().strip())\nprint(min(s[k]//v for k,v in t.items()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),t=sc.next();int[]c1=new int[26],c2=new int[26];for(char c:s.toCharArray())c1[c-'a']++;for(char c:t.toCharArray())c2[c-'a']++;int ans=1000000;for(int i=0;i<26;i++)if(c2[i]>0)ans=Math.min(ans,c1[i]/c2[i]);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s,t;if(!(cin>>s>>t))return 0;int c1[26]={},c2[26]={};for(char c:s)c1[c-'a']++;for(char c:t)c2[c-'a']++;int ans=1e9;for(int i=0;i<26;i++)if(c2[i]>0)ans=min(ans,c1[i]/c2[i]);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[105],t[15];if(scanf("%104s%14s",s,t)!=2)return 0;int c1[26]={0},c2[26]={0};for(int i=0;s[i];i++)c1[s[i]-'a']++;for(int i=0;t[i];i++)c2[t[i]-'a']++;int ans=1000000;for(int i=0;i<26;i++)if(c2[i]>0&&c1[i]/c2[i]<ans)ans=c1[i]/c2[i];printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'rearrange-characters-to-make-target-string', title: 'Rearrange Characters to Make Target String',
    description: 'Return the maximum number of copies of target that can be formed by rearranging letters from s.',
    inputFormat: 'Line 1: s. Line 2: target.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 100\n1 <= target.length <= 10',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('//v', ''),
      java: rs.java.replace('/c2[i]', ''),
      cpp: rs.cpp.replace('/c2[i]', ''),
      c: rs.c.replaceAll('/c2[i]', ''),
    },
    pairs: cases, makeCase: ([s, t]) => ({ input: `${s}\n${t}\n`, output: solve(s, t) }),
  }));
})();

// 4. reconstruct-original-digits-from-english
(() => {
  const rnd = makeRng(131604);
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const solve = (s) => {
    const c = Array(26).fill(0);
    for (const ch of s) c[ch.charCodeAt(0) - 97]++;
    const d = Array(10).fill(0);
    d[0] = c['z'.charCodeAt(0) - 97];
    d[2] = c['w'.charCodeAt(0) - 97];
    d[4] = c['u'.charCodeAt(0) - 97];
    d[6] = c['x'.charCodeAt(0) - 97];
    d[8] = c['g'.charCodeAt(0) - 97];
    d[3] = c['h'.charCodeAt(0) - 97] - d[8];
    d[5] = c['f'.charCodeAt(0) - 97] - d[4];
    d[7] = c['s'.charCodeAt(0) - 97] - d[6];
    d[9] = c['i'.charCodeAt(0) - 97] - d[5] - d[6] - d[8];
    d[1] = c['n'.charCodeAt(0) - 97] - d[7] - 2 * d[9];
    let out = '';
    for (let i = 0; i < 10; i++) out += String(i).repeat(d[i]);
    return out;
  };
  const cases = ['owoztneoer', 'fviefuro', 'zeroonetwothreefourfivesixseveneightnine'];
  for (let i = 0; i < 17; i++) {
    const k = 1 + rnd(8);
    let chars = [];
    for (let j = 0; j < k; j++) chars.push(...words[rnd(10)]);
    chars.sort(() => rnd(3) - 1);
    cases.push(chars.join(''));
  }
  const rs = {
    python: `from collections import Counter\nc=Counter(input().strip())\nd=[0]*10\nd[0]=c['z'];d[2]=c['w'];d[4]=c['u'];d[6]=c['x'];d[8]=c['g']\nd[3]=c['h']-d[8];d[5]=c['f']-d[4];d[7]=c['s']-d[6]\nd[9]=c['i']-d[5]-d[6]-d[8];d[1]=c['n']-d[7]-2*d[9]\nprint("".join(str(i)*d[i] for i in range(10)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]c=new int[26];for(char ch:s.toCharArray())c[ch-'a']++;int[]d=new int[10];d[0]=c['z'-'a'];d[2]=c['w'-'a'];d[4]=c['u'-'a'];d[6]=c['x'-'a'];d[8]=c['g'-'a'];d[3]=c['h'-'a']-d[8];d[5]=c['f'-'a']-d[4];d[7]=c['s'-'a']-d[6];d[9]=c['i'-'a']-d[5]-d[6]-d[8];d[1]=c['n'-'a']-d[7]-2*d[9];StringBuilder sb=new StringBuilder();for(int i=0;i<10;i++)for(int j=0;j<d[i];j++)sb.append(i);System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int c[26]={};for(char ch:s)c[ch-'a']++;int d[10]={};d[0]=c['z'-'a'];d[2]=c['w'-'a'];d[4]=c['u'-'a'];d[6]=c['x'-'a'];d[8]=c['g'-'a'];d[3]=c['h'-'a']-d[8];d[5]=c['f'-'a']-d[4];d[7]=c['s'-'a']-d[6];d[9]=c['i'-'a']-d[5]-d[6]-d[8];d[1]=c['n'-'a']-d[7]-2*d[9];for(int i=0;i<10;i++)cout<<string(d[i],'0'+i);cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100004s",s)!=1)return 0;int c[26]={0},d[10]={0};for(int i=0;s[i];i++)c[s[i]-'a']++;d[0]=c['z'-'a'];d[2]=c['w'-'a'];d[4]=c['u'-'a'];d[6]=c['x'-'a'];d[8]=c['g'-'a'];d[3]=c['h'-'a']-d[8];d[5]=c['f'-'a']-d[4];d[7]=c['s'-'a']-d[6];d[9]=c['i'-'a']-d[5]-d[6]-d[8];d[1]=c['n'-'a']-d[7]-2*d[9];for(int i=0;i<10;i++)for(int j=0;j<d[i];j++)putchar('0'+i);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'reconstruct-original-digits-from-english', title: 'Reconstruct Original Digits from English',
    description: 'Given a jumbled string of English digit words ("zero".."nine"), return the digits in ascending order.',
    inputFormat: 'Single string s.', outputFormat: 'String of digits in ascending order.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-2*d[9]', '-d[9]'),
      java: rs.java.replace('-2*d[9]', '-d[9]'),
      cpp: rs.cpp.replace('-2*d[9]', '-d[9]'),
      c: rs.c.replace('-2*d[9]', '-d[9]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 5. rectangle-area
(() => {
  const rnd = makeRng(131605);
  const solve = (ax1, ay1, ax2, ay2, bx1, by1, bx2, by2) => {
    const a1 = (ax2 - ax1) * (ay2 - ay1);
    const a2 = (bx2 - bx1) * (by2 - by1);
    const ow = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));
    const oh = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
    return String(a1 + a2 - ow * oh);
  };
  const cases = [[-3, 0, 3, 4, 0, -1, 9, 2], [-2, -2, 2, 2, -2, -2, 2, 2]];
  for (let i = 0; i < 18; i++) {
    const ax1 = rnd(20) - 10, ay1 = rnd(20) - 10, bx1 = rnd(20) - 10, by1 = rnd(20) - 10;
    cases.push([ax1, ay1, ax1 + 1 + rnd(10), ay1 + 1 + rnd(10), bx1, by1, bx1 + 1 + rnd(10), by1 + 1 + rnd(10)]);
  }
  const rs = {
    python: `ax1,ay1,ax2,ay2,bx1,by1,bx2,by2=map(int,input().split())\now=max(0,min(ax2,bx2)-max(ax1,bx1));oh=max(0,min(ay2,by2)-max(ay1,by1))\nprint((ax2-ax1)*(ay2-ay1)+(bx2-bx1)*(by2-by1)-ow*oh)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long ax1=sc.nextLong(),ay1=sc.nextLong(),ax2=sc.nextLong(),ay2=sc.nextLong(),bx1=sc.nextLong(),by1=sc.nextLong(),bx2=sc.nextLong(),by2=sc.nextLong();long ow=Math.max(0,Math.min(ax2,bx2)-Math.max(ax1,bx1)),oh=Math.max(0,Math.min(ay2,by2)-Math.max(ay1,by1));System.out.println((ax2-ax1)*(ay2-ay1)+(bx2-bx1)*(by2-by1)-ow*oh);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){long long ax1,ay1,ax2,ay2,bx1,by1,bx2,by2;if(!(cin>>ax1>>ay1>>ax2>>ay2>>bx1>>by1>>bx2>>by2))return 0;long long ow=max(0LL,min(ax2,bx2)-max(ax1,bx1)),oh=max(0LL,min(ay2,by2)-max(ay1,by1));cout<<(ax2-ax1)*(ay2-ay1)+(bx2-bx1)*(by2-by1)-ow*oh<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long ax1,ay1,ax2,ay2,bx1,by1,bx2,by2;if(scanf("%lld%lld%lld%lld%lld%lld%lld%lld",&ax1,&ay1,&ax2,&ay2,&bx1,&by1,&bx2,&by2)!=8)return 0;long long x1=ax1>bx1?ax1:bx1,x2=ax2<bx2?ax2:bx2,y1=ay1>by1?ay1:by1,y2=ay2<by2?ay2:by2;long long ow=x2>x1?x2-x1:0,oh=y2>y1?y2-y1:0;printf("%lld\\n",(ax2-ax1)*(ay2-ay1)+(bx2-bx1)*(by2-by1)-ow*oh);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'rectangle-area', title: 'Rectangle Area',
    description: 'Return the total area covered by two rectilinear rectangles.',
    inputFormat: 'Single line: ax1 ay1 ax2 ay2 bx1 by1 bx2 by2.', outputFormat: 'Single integer.', constraints: '-10^4 <= coords <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-ow*oh', ''),
      java: rs.java.replace('-ow*oh', ''),
      cpp: rs.cpp.replace('-ow*oh', ''),
      c: rs.c.replace('-ow*oh', ''),
    },
    pairs: cases, makeCase: (c) => ({ input: `${c.join(' ')}\n`, output: solve(...c) }),
  }));
})();

// 6. rectangle-overlap
(() => {
  const rnd = makeRng(131606);
  const solve = (a, b) => (Math.min(a[2], b[2]) > Math.max(a[0], b[0]) && Math.min(a[3], b[3]) > Math.max(a[1], b[1]) ? 'true' : 'false');
  const cases = [[[0, 0, 2, 2], [1, 1, 3, 3]], [[0, 0, 1, 1], [1, 0, 2, 1]], [[0, 0, 1, 1], [2, 2, 3, 3]]];
  for (let i = 0; i < 17; i++) {
    const x1 = rnd(10), y1 = rnd(10), x2 = rnd(10), y2 = rnd(10);
    cases.push([[x1, y1, x1 + 1 + rnd(6), y1 + 1 + rnd(6)], [x2, y2, x2 + 1 + rnd(6), y2 + 1 + rnd(6)]]);
  }
  const rs = {
    python: `a=list(map(int,input().split()));b=list(map(int,input().split()))\nprint("true" if min(a[2],b[2])>max(a[0],b[0]) and min(a[3],b[3])>max(a[1],b[1]) else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int[]a=new int[4],b=new int[4];for(int i=0;i<4;i++)a[i]=sc.nextInt();for(int i=0;i<4;i++)b[i]=sc.nextInt();System.out.println(Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1])?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int a[4],b[4];for(int i=0;i<4;i++)if(!(cin>>a[i]))return 0;for(int i=0;i<4;i++)cin>>b[i];cout<<(min(a[2],b[2])>max(a[0],b[0])&&min(a[3],b[3])>max(a[1],b[1])?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a[4],b[4];for(int i=0;i<4;i++)if(scanf("%d",a+i)!=1)return 0;for(int i=0;i<4;i++)scanf("%d",b+i);int x1=a[0]>b[0]?a[0]:b[0],x2=a[2]<b[2]?a[2]:b[2],y1=a[1]>b[1]?a[1]:b[1],y2=a[3]<b[3]?a[3]:b[3];puts(x2>x1&&y2>y1?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'rectangle-overlap', title: 'Rectangle Overlap',
    description: 'Return true if two axis-aligned rectangles overlap with positive area.',
    inputFormat: 'Line 1: x1 y1 x2 y2. Line 2: x1 y1 x2 y2.', outputFormat: 'true or false.', constraints: '-10^9 <= coords <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replaceAll('>', '>='),
      java: rs.java.replaceAll(')>Math', ')>=Math'),
      cpp: rs.cpp.replaceAll(')>max', ')>=max'),
      c: rs.c.replace('x2>x1&&y2>y1', 'x2>=x1&&y2>=y1'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.join(' ')}\n${b.join(' ')}\n`, output: `${solve(a, b)}\n` }),
  }));
})();

// 7. reduction-operations-to-make-the-array-elements-equal
(() => {
  const rnd = makeRng(131607);
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let ans = 0, step = 0;
    for (let i = 1; i < s.length; i++) {
      if (s[i] !== s[i - 1]) step++;
      ans += step;
    }
    return String(ans);
  };
  const cases = [[5, 1, 3], [1, 1, 1], [1, 1, 2, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);ans=step=0\nfor i in range(1,len(a)):\n    if a[i]!=a[i-1]:step+=1\n    ans+=step\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int ans=0,step=0;for(int i=1;i<n;i++){if(a[i]!=a[i-1])step++;ans+=step;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int ans=0,step=0;for(int i=1;i<n;i++){if(a[i]!=a[i-1])step++;ans+=step;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[50005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int ans=0,step=0;for(int i=1;i<n;i++){if(a[i]!=a[i-1])step++;ans+=step;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'reduction-operations-to-make-the-array-elements-equal', title: 'Reduction Operations to Make the Array Elements Equal',
    description: 'Repeatedly reduce the largest element to the next largest distinct value; return total operations to make all elements equal.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 5 * 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans+=step', 'ans+=1'),
      java: rs.java.replace('ans+=step', 'ans+=1'),
      cpp: rs.cpp.replace('ans+=step', 'ans+=1'),
      c: rs.c.replace('ans+=step', 'ans+=1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 8. reformat-date
(() => {
  const rnd = makeRng(131608);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const solve = (s) => {
    const [d, m, y] = s.split(' ');
    const day = d.slice(0, -2).padStart(2, '0');
    const mon = String(months.indexOf(m) + 1).padStart(2, '0');
    return `${y}-${mon}-${day}`;
  };
  const cases = ['20th Oct 2052', '6th Jun 1933', '26th May 1960'];
  const suf = (d) => (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');
  for (let i = 0; i < 17; i++) {
    const d = 1 + rnd(28), m = months[rnd(12)], y = 1900 + rnd(200);
    cases.push(`${d}${suf(d)} ${m} ${y}`);
  }
  const rs = {
    python: `d,m,y=input().split()\nms=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]\nprint(f"{y}-{ms.index(m)+1:02d}-{int(d[:-2]):02d}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String d=sc.next(),m=sc.next(),y=sc.next();String[]ms={"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"};int mi=0;for(int i=0;i<12;i++)if(ms[i].equals(m))mi=i+1;int day=Integer.parseInt(d.substring(0,d.length()-2));System.out.printf("%s-%02d-%02d%n",y,mi,day);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <cstdio>\nusing namespace std;\nint main(){string d,m,y;if(!(cin>>d>>m>>y))return 0;const char*ms[]={"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"};int mi=0;for(int i=0;i<12;i++)if(m==ms[i])mi=i+1;int day=stoi(d.substr(0,d.size()-2));printf("%s-%02d-%02d\\n",y.c_str(),mi,day);return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nint main(void){char d[10],m[10],y[10];if(scanf("%9s%9s%9s",d,m,y)!=3)return 0;const char*ms[]={"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"};int mi=0;for(int i=0;i<12;i++)if(!strcmp(m,ms[i]))mi=i+1;d[strlen(d)-2]=0;printf("%s-%02d-%02d\\n",y,mi,atoi(d));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'reformat-date', title: 'Reformat Date',
    description: 'Convert a date string like "20th Oct 2052" to "YYYY-MM-DD".',
    inputFormat: 'Single line: date string.', outputFormat: 'YYYY-MM-DD string.', constraints: 'Valid date between 1900 and 2100.',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ms.index(m)+1', 'ms.index(m)'),
      java: rs.java.replace('mi=i+1', 'mi=i'),
      cpp: rs.cpp.replace('mi=i+1', 'mi=i'),
      c: rs.c.replace('mi=i+1', 'mi=i'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 9. reformat-phone-number
(() => {
  const rnd = makeRng(131609);
  const solve = (s) => {
    const d = s.replace(/[^0-9]/g, '');
    const res = [];
    let i = 0;
    while (d.length - i > 4) { res.push(d.slice(i, i + 3)); i += 3; }
    if (d.length - i === 4) { res.push(d.slice(i, i + 2), d.slice(i + 2, i + 4)); }
    else res.push(d.slice(i));
    return res.join('-');
  };
  const cases = ['1-23-45 6', '123 4-567', '123 4-5678', '12'];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(15);
    let s = '';
    for (let j = 0; j < n; j++) { s += String(rnd(10)); if (rnd(3) === 0) s += rnd(2) ? '-' : ' '; }
    cases.push(s);
  }
  const rs = {
    python: `d="".join(c for c in input() if c.isdigit())\nres=[];i=0\nwhile len(d)-i>4:res.append(d[i:i+3]);i+=3\nif len(d)-i==4:res.extend((d[i:i+2],d[i+2:]))\nelse:res.append(d[i:])\nprint("-".join(res))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.nextLine().replaceAll("[^0-9]","");List<String>res=new ArrayList<>();int i=0,n=s.length();while(n-i>4){res.add(s.substring(i,i+3));i+=3;}if(n-i==4){res.add(s.substring(i,i+2));res.add(s.substring(i+2));}else res.add(s.substring(i));System.out.println(String.join("-",res));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\nint main(){string s,d;getline(cin,s);for(char c:s)if(isdigit((unsigned char)c))d.push_back(c);string res;int i=0,n=d.size();while(n-i>4){res+=d.substr(i,3)+"-";i+=3;}if(n-i==4)res+=d.substr(i,2)+"-"+d.substr(i+2);else res+=d.substr(i);cout<<res<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <ctype.h>\nint main(void){char s[105],d[105];if(!fgets(s,sizeof(s),stdin))return 0;int n=0;for(int i=0;s[i];i++)if(isdigit((unsigned char)s[i]))d[n++]=s[i];d[n]=0;int i=0;while(n-i>4){printf("%.3s-",d+i);i+=3;}if(n-i==4)printf("%.2s-%.2s\\n",d+i,d+i+2);else printf("%s\\n",d+i);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'reformat-phone-number', title: 'Reformat Phone Number',
    description: 'Format digits into blocks of 3, with the last 4 digits (if remainder is 4) split into two blocks of 2.',
    inputFormat: 'Single line: number.', outputFormat: 'Formatted string.', constraints: '2 <= number.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>4', '>3'),
      java: rs.java.replace('n-i>4', 'n-i>3'),
      cpp: rs.cpp.replace('n-i>4', 'n-i>3'),
      c: rs.c.replace('n-i>4', 'n-i>3'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 10. relative-sort-array
(() => {
  const rnd = makeRng(131610);
  const solve = (a1, a2) => {
    const rk = new Map(a2.map((v, i) => [v, i]));
    return [...a1].sort((a, b) => {
      const ra = rk.has(a) ? rk.get(a) : 1e9, rb = rk.has(b) ? rk.get(b) : 1e9;
      return ra !== rb ? ra - rb : a - b;
    }).join(' ');
  };
  const cases = [[[2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], [2, 1, 4, 3, 9, 6]], [[28, 6, 22, 8, 44, 17], [22, 28, 8, 6]]];
  for (let i = 0; i < 18; i++) {
    const a2 = [...new Set(Array.from({ length: 1 + rnd(5) }, () => rnd(20)))];
    const a1 = [...a2, ...Array.from({ length: 1 + rnd(8) }, () => rnd(25))];
    cases.push([a1, a2]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];a1=d[2:2+n];a2=d[2+n:2+n+m]\nrk={v:i for i,v in enumerate(a2)}\nprint(" ".join(map(str,sorted(a1,key=lambda x:(rk.get(x,10**9),x)))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();Integer[]a1=new Integer[n];for(int i=0;i<n;i++)a1[i]=sc.nextInt();Map<Integer,Integer>rk=new HashMap<>();for(int i=0;i<m;i++)rk.put(sc.nextInt(),i);Arrays.sort(a1,(a,b)->{int ra=rk.getOrDefault(a,1000000),rb=rk.getOrDefault(b,1000000);return ra!=rb?Integer.compare(ra,rb):Integer.compare(a,b);});StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(a1[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<int>a1(n);for(int i=0;i<n;i++)cin>>a1[i];unordered_map<int,int>rk;for(int i=0;i<m;i++){int x;cin>>x;rk[x]=i;}sort(a1.begin(),a1.end(),[&](int a,int b){int ra=rk.count(a)?rk[a]:1000000,rb=rk.count(b)?rk[b]:1000000;return ra!=rb?ra<rb:a<b;});for(int i=0;i<n;i++)cout<<(i?" ":"")<<a1[i];cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a1[1005],rk[1005];\nint cmp(const void*x,const void*y){int a=*(int*)x,b=*(int*)y;if(rk[a]!=rk[b])return (rk[a]>rk[b])-(rk[a]<rk[b]);return (a>b)-(a<b);}\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<=1000;i++)rk[i]=1000000;for(int i=0;i<n;i++)scanf("%d",a1+i);for(int i=0;i<m;i++){int x;scanf("%d",&x);rk[x]=i;}qsort(a1,n,sizeof(int),cmp);for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a1[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'relative-sort-array', title: 'Relative Sort Array',
    description: 'Sort arr1 so elements appearing in arr2 follow arr2 order, and remaining elements follow in ascending order.',
    inputFormat: 'Line 1: n m. Line 2: arr1. Line 3: arr2.', outputFormat: 'n space-separated integers.', constraints: '1 <= n, m <= 1000\n0 <= arr1[i], arr2[i] <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(rk.get(x,10**9),x)', 'x'),
      java: rs.java.replace('Integer.compare(ra,rb)', '0'),
      cpp: rs.cpp.replace('ra!=rb?ra<rb:a<b', 'a<b'),
      c: rs.c.replace('if(rk[a]!=rk[b])return (rk[a]>rk[b])-(rk[a]<rk[b]);', ''),
    },
    pairs: cases, makeCase: ([a1, a2]) => ({ input: `${a1.length} ${a2.length}\n${a1.join(' ')}\n${a2.join(' ')}\n`, output: `${solve(a1, a2)}\n` }),
  }));
})();

// 11. relocate-marbles
(() => {
  const rnd = makeRng(131611);
  const solve = (nums, from, to) => {
    const s = new Set(nums);
    for (let i = 0; i < from.length; i++) {
      if (s.has(from[i])) { s.delete(from[i]); s.add(to[i]); }
    }
    return [...s].sort((a, b) => a - b).join(' ');
  };
  const cases = [[[1, 6, 7, 8], [1, 7, 2], [2, 9, 5]], [[1, 1, 3, 3], [1, 3], [2, 2]]];
  for (let i = 0; i < 18; i++) {
    const nums = Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(15));
    const m = 1 + rnd(6);
    const f = Array.from({ length: m }, () => 1 + rnd(15));
    const t = Array.from({ length: m }, () => 1 + rnd(15));
    f[0] = nums[0];
    cases.push([nums, f, t]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];s=set(d[2:2+n]);f=d[2+n:2+n+m];t=d[2+n+m:2+n+2*m]\nfor a,b in zip(f,t):\n    if a in s:s.remove(a);s.add(b)\nprint(" ".join(map(str,sorted(s))))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();TreeSet<Integer>s=new TreeSet<>();for(int i=0;i<n;i++)s.add(sc.nextInt());int[]f=new int[m];for(int i=0;i<m;i++)f[i]=sc.nextInt();for(int i=0;i<m;i++){int t=sc.nextInt();if(s.remove(f[i]))s.add(t);}StringBuilder sb=new StringBuilder();for(int x:s){if(sb.length()>0)sb.append(' ');sb.append(x);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <set>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;set<int>s;for(int i=0;i<n;i++){int x;cin>>x;s.insert(x);}vector<int>f(m);for(int i=0;i<m;i++)cin>>f[i];for(int i=0;i<m;i++){int t;cin>>t;if(s.erase(f[i]))s.insert(t);}int fi=0;for(int x:s)cout<<(fi++?" ":"")<<x;cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],f[100005],t[100005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<m;i++)scanf("%d",f+i);for(int i=0;i<m;i++)scanf("%d",t+i);for(int i=0;i<m;i++){int found=0;for(int j=0;j<n;j++)if(a[j]==f[i]){a[j]=t[i];found=1;} (void)found;}qsort(a,n,sizeof(int),cmp);int fi=0;for(int i=0;i<n;i++)if(!i||a[i]!=a[i-1])printf("%s%d",fi++?" ":"",a[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'relocate-marbles', title: 'Relocate Marbles',
    description: 'Move all marbles from moveFrom[i] to moveTo[i] in order; return sorted occupied positions.',
    inputFormat: 'Line 1: n m. Line 2: nums. Line 3: moveFrom. Line 4: moveTo.', outputFormat: 'Space-separated integers.', constraints: '1 <= n, m <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s.remove(a);', ''),
      java: rs.java.replace('s.remove(f[i])', 's.contains(f[i])'),
      cpp: rs.cpp.replace('s.erase(f[i])', 's.count(f[i])'),
      c: rs.c.replace('a[j]=t[i];', 'a[n++]=t[i];'),
    },
    pairs: cases, makeCase: ([a, f, t]) => ({ input: `${a.length} ${f.length}\n${a.join(' ')}\n${f.join(' ')}\n${t.join(' ')}\n`, output: `${solve(a, f, t)}\n` }),
  }));
})();

// 12. remove-all-ones-with-row-and-column-flips
(() => {
  const rnd = makeRng(131612);
  const solve = (g) => {
    for (let i = 1; i < g.length; i++) {
      let same = true, opp = true;
      for (let j = 0; j < g[0].length; j++) {
        if (g[i][j] !== g[0][j]) same = false;
        if (g[i][j] === g[0][j]) opp = false;
      }
      if (!same && !opp) return 'false';
    }
    return 'true';
  };
  const cases = [[[0, 1, 0], [1, 0, 1], [0, 1, 0]], [[1, 1, 0], [0, 0, 0], [0, 0, 0]]];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(4), n = 2 + rnd(4);
    const r0 = Array.from({ length: n }, () => rnd(2));
    const g = [r0];
    for (let r = 1; r < m; r++) {
      const flip = rnd(2);
      const row = r0.map((x) => (flip ? 1 - x : x));
      if (i % 3 === 0 && r === m - 1) row[0] ^= 1;
      g.push(row);
    }
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\ninv=[1-x for x in g[0]]\nprint("true" if all(r==g[0] or r==inv for r in g) else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();boolean ok=true;for(int i=1;i<m;i++){boolean s=true,o=true;for(int j=0;j<n;j++){if(g[i][j]!=g[0][j])s=false;if(g[i][j]==g[0][j])o=false;}if(!s&&!o)ok=false;}System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];bool ok=true;for(int i=1;i<m;i++){bool s=true,o=true;for(int j=0;j<n;j++){if(g[i][j]!=g[0][j])s=false;if(g[i][j]==g[0][j])o=false;}if(!s&&!o)ok=false;}cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[305][305];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);int ok=1;for(int i=1;i<m;i++){int s=1,o=1;for(int j=0;j<n;j++){if(g[i][j]!=g[0][j])s=0;if(g[i][j]==g[0][j])o=0;}if(!s&&!o)ok=0;}puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'remove-all-ones-with-row-and-column-flips', title: 'Remove All Ones With Row and Column Flips',
    description: 'Return true if all 1s in an m x n binary grid can be removed by flipping entire rows or columns.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'true or false.', constraints: '1 <= m, n <= 300',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or r==inv', ''),
      java: rs.java.replace('&&!o', ''),
      cpp: rs.cpp.replace('&&!o', ''),
      c: rs.c.replace('&&!o', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: `${solve(g)}\n` }),
  }));
})();

// 13. remove-covered-intervals
(() => {
  const rnd = makeRng(131613);
  const solve = (iv) => {
    const s = [...iv].sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    let cnt = 0, maxEnd = 0;
    for (const [, e] of s) if (e > maxEnd) { cnt++; maxEnd = e; }
    return String(cnt);
  };
  const cases = [[[1, 4], [3, 6], [2, 8]], [[1, 4], [2, 3]], [[1, 4], [1, 5]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(10);
    cases.push(Array.from({ length: n }, () => { const a = rnd(20); return [a, a + 1 + rnd(15)]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];iv=sorted(((d[1+2*i],d[2+2*i]) for i in range(n)),key=lambda x:(x[0],-x[1]))\nc=mx=0\nfor _,e in iv:\n    if e>mx:c+=1;mx=e\nprint(c)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[][]iv=new int[n][2];for(int i=0;i<n;i++){iv[i][0]=sc.nextInt();iv[i][1]=sc.nextInt();}Arrays.sort(iv,(a,b)->a[0]!=b[0]?Integer.compare(a[0],b[0]):Integer.compare(b[1],a[1]));int c=0,mx=0;for(var p:iv)if(p[1]>mx){c++;mx=p[1];}System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<pair<int,int>>iv(n);for(int i=0;i<n;i++)cin>>iv[i].first>>iv[i].second;sort(iv.begin(),iv.end(),[](auto&a,auto&b){return a.first!=b.first?a.first<b.first:a.second>b.second;});int c=0,mx=0;for(auto&p:iv)if(p.second>mx){c++;mx=p.second;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int l,r;}I;\nI iv[1005];\nint cmp(const void*a,const void*b){I*x=(I*)a,*y=(I*)b;if(x->l!=y->l)return (x->l>y->l)-(x->l<y->l);return (y->r>x->r)-(y->r<x->r);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d%d",&iv[i].l,&iv[i].r);qsort(iv,n,sizeof(I),cmp);int c=0,mx=0;for(int i=0;i<n;i++)if(iv[i].r>mx){c++;mx=iv[i].r;}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'remove-covered-intervals', title: 'Remove Covered Intervals',
    description: 'Remove all intervals covered by another interval in the list and return the number of remaining intervals.',
    inputFormat: 'Line 1: n. Next n lines: l r.', outputFormat: 'Single integer.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-x[1]', 'x[1]'),
      java: rs.java.replace('Integer.compare(b[1],a[1])', 'Integer.compare(a[1],b[1])'),
      cpp: rs.cpp.replace('a.second>b.second', 'a.second<b.second'),
      c: rs.c.replace('y->r>x->r', 'x->r>y->r').replace('y->r<x->r', 'x->r<y->r'),
    },
    pairs: cases, makeCase: (iv) => ({ input: `${iv.length}\n${iv.map((x) => x.join(' ')).join('\n')}\n`, output: solve(iv) }),
  }));
})();

// 14. remove-duplicates-from-sorted-array-ii
(() => {
  const rnd = makeRng(131614);
  const solve = (a) => {
    const res = [];
    for (const x of a) if (res.length < 2 || x !== res[res.length - 2]) res.push(x);
    return res.join(' ');
  };
  const cases = [[1, 1, 1, 2, 2, 3], [0, 0, 1, 1, 1, 1, 2, 3, 3]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(6)).sort((x, y) => x - y));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];res=[]\nfor x in a:\n    if len(res)<2 or x!=res[-2]:res.append(x)\nprint(" ".join(map(str,res)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int k=0;for(int i=0;i<n;i++){int x=sc.nextInt();if(k<2||x!=a[k-2])a[k++]=x;}StringBuilder sb=new StringBuilder();for(int i=0;i<k;i++){if(i>0)sb.append(' ');sb.append(a[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a;for(int i=0;i<n;i++){int x;cin>>x;if(a.size()<2||x!=a[a.size()-2])a.push_back(x);}for(int i=0;i<(int)a.size();i++)cout<<(i?" ":"")<<a[i];cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[30005];\nint main(void){int n,k=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(k<2||x!=a[k-2])a[k++]=x;}for(int i=0;i<k;i++)printf("%s%d",i?" ":"",a[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'remove-duplicates-from-sorted-array-ii', title: 'Remove Duplicates from Sorted Array II',
    description: 'Remove duplicates from sorted nums so each unique element appears at most twice, and output the resulting array.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Space-separated integers.', constraints: '1 <= nums.length <= 3 * 10^4',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('res[-2]', 'res[-1]').replace('len(res)<2', 'len(res)<1'),
      java: rs.java.replace('a[k-2]', 'a[k-1]').replace('k<2', 'k<1'),
      cpp: rs.cpp.replace('a[a.size()-2]', 'a.back()').replace('a.size()<2', 'a.empty()'),
      c: rs.c.replace('a[k-2]', 'a[k-1]').replace('k<2', 'k<1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${solve(a)}\n` }),
  }));
})();

// 15. remove-letter-to-equalize-frequency
(() => {
  const rnd = makeRng(131615);
  const solve = (w) => {
    for (let i = 0; i < w.length; i++) {
      const mp = new Map();
      for (let j = 0; j < w.length; j++) if (j !== i) mp.set(w[j], (mp.get(w[j]) || 0) + 1);
      if (new Set(mp.values()).size === 1) return 'true';
    }
    return 'false';
  };
  const cases = ['abcc', 'aazz', 'bac', 'abbcc'];
  for (let i = 0; i < 16; i++) {
    let s = '';
    const n = 2 + rnd(12);
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(5));
    cases.push(s);
  }
  const rs = {
    python: `from collections import Counter\nw=input().strip()\nprint("true" if any(len(set(Counter(w[:i]+w[i+1:]).values()))==1 for i in range(len(w))) else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String w=sc.next();boolean ok=false;for(int i=0;i<w.length();i++){int[]c=new int[26];for(int j=0;j<w.length();j++)if(j!=i)c[w.charAt(j)-'a']++;Set<Integer>s=new HashSet<>();for(int v:c)if(v>0)s.add(v);if(s.size()==1)ok=true;}System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint main(){string w;if(!(cin>>w))return 0;bool ok=false;for(int i=0;i<(int)w.size();i++){int c[26]={};for(int j=0;j<(int)w.size();j++)if(j!=i)c[w[j]-'a']++;unordered_set<int>s;for(int v:c)if(v>0)s.insert(v);if(s.size()==1)ok=true;}cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char w[105];if(scanf("%104s",w)!=1)return 0;int n=strlen(w),ok=0;for(int i=0;i<n;i++){int c[26]={0};for(int j=0;j<n;j++)if(j!=i)c[w[j]-'a']++;int f=-1,good=1;for(int k=0;k<26;k++)if(c[k]){if(f==-1)f=c[k];else if(c[k]!=f)good=0;}if(good)ok=1;}puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'remove-letter-to-equalize-frequency', title: 'Remove Letter To Equalize Frequency',
    description: 'Return true if removing one character from word makes all remaining characters have the same frequency.',
    inputFormat: 'Single string word.', outputFormat: 'true or false.', constraints: '2 <= word.length <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==1', '<=2'),
      java: rs.java.replace('s.size()==1', 's.size()<=2'),
      cpp: rs.cpp.replace('s.size()==1', 's.size()<=2'),
      c: rs.c.replace('c[k]!=f', '0'),
    },
    pairs: cases, makeCase: (w) => ({ input: `${w}\n`, output: `${solve(w)}\n` }),
  }));
})();

// 16. remove-one-element-to-make-the-array-strictly-increasing
(() => {
  const rnd = makeRng(131616);
  const solve = (a) => {
    let removed = false;
    for (let i = 1; i < a.length; i++) {
      if (a[i] <= a[i - 1]) {
        if (removed) return 'false';
        removed = true;
        if (i > 1 && a[i] <= a[i - 2]) a[i] = a[i - 1];
      }
    }
    return 'true';
  };
  const cases = [[1, 2, 10, 5, 7], [2, 3, 1, 2], [1, 1, 1], [1, 2, 3]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];rem=False;ok=True\nfor i in range(1,len(a)):\n    if a[i]<=a[i-1]:\n        if rem:ok=False;break\n        rem=True\n        if i>1 and a[i]<=a[i-2]:a[i]=a[i-1]\nprint("true" if ok else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();boolean rem=false,ok=true;for(int i=1;i<n;i++)if(a[i]<=a[i-1]){if(rem){ok=false;break;}rem=true;if(i>1&&a[i]<=a[i-2])a[i]=a[i-1];}System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];bool rem=false,ok=true;for(int i=1;i<n;i++)if(a[i]<=a[i-1]){if(rem){ok=false;break;}rem=true;if(i>1&&a[i]<=a[i-2])a[i]=a[i-1];}cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int rem=0,ok=1;for(int i=1;i<n;i++)if(a[i]<=a[i-1]){if(rem){ok=0;break;}rem=1;if(i>1&&a[i]<=a[i-2])a[i]=a[i-1];}puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'remove-one-element-to-make-the-array-strictly-increasing', title: 'Remove One Element to Make the Array Strictly Increasing',
    description: 'Return true if removing at most one element from nums can make it strictly increasing.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'true or false.', constraints: '2 <= nums.length <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]<=a[i-1]', 'a[i]<a[i-1]'),
      java: rs.java.replace('a[i]<=a[i-1]', 'a[i]<a[i-1]'),
      cpp: rs.cpp.replace('a[i]<=a[i-1]', 'a[i]<a[i-1]'),
      c: rs.c.replace('a[i]<=a[i-1]', 'a[i]<a[i-1]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${solve([...a])}\n` }),
  }));
})();

// 17. remove-palindromic-subsequences
(() => {
  const rnd = makeRng(131617);
  const solve = (s) => (s === [...s].reverse().join('') ? '1' : '2');
  const cases = ['ababa', 'abb', 'baabb', 'a', 'ab'];
  for (let i = 0; i < 15; i++) {
    let s = '';
    const n = 1 + rnd(12);
    for (let j = 0; j < n; j++) s += rnd(2) ? 'a' : 'b';
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip()\nprint(1 if s==s[::-1] else 2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();System.out.println(s.equals(new StringBuilder(s).reverse().toString())?1:2);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;string r=s;reverse(r.begin(),r.end());cout<<(s==r?1:2)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[105];if(scanf("%104s",s)!=1)return 0;int n=strlen(s),ok=1;for(int i=0;i<n/2;i++)if(s[i]!=s[n-1-i])ok=0;printf("%d\\n",ok?1:2);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'remove-palindromic-subsequences', title: 'Remove Palindromic Subsequences',
    description: 'Return the minimum steps to make a binary a/b string empty by removing one palindromic subsequence per step.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer (1 or 2).', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1 if s==s[::-1] else 2', '2'),
      java: rs.java.replace('?1:2', '?2:2'),
      cpp: rs.cpp.replace('s==r?1:2', '2'),
      c: rs.c.replace('ok?1:2', '2'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

// 18. remove-trailing-zeros-from-a-string
(() => {
  const rnd = makeRng(131618);
  const solve = (s) => s.replace(/0+$/, '');
  const cases = ['51230100', '123', '10000'];
  for (let i = 0; i < 17; i++) {
    let s = String(1 + rnd(9));
    const n = rnd(10);
    for (let j = 0; j < n; j++) s += String(rnd(10));
    s += '0'.repeat(rnd(4));
    cases.push(s);
  }
  const rs = {
    python: `print(input().strip().rstrip('0'))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int i=s.length()-1;while(i>=0&&s.charAt(i)=='0')i--;System.out.println(s.substring(0,i+1));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;while(!s.empty()&&s.back()=='0')s.pop_back();cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[1005];\nint main(void){if(scanf("%1004s",s)!=1)return 0;int n=strlen(s);while(n>0&&s[n-1]=='0')s[--n]=0;puts(s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'remove-trailing-zeros-from-a-string', title: 'Remove Trailing Zeros From a String',
    description: 'Return the string num without trailing zeros.',
    inputFormat: 'Single string num.', outputFormat: 'Single string.', constraints: '1 <= num.length <= 1000',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace(".rstrip('0')", ''),
      java: rs.java.replace("while(i>=0&&s.charAt(i)=='0')i--;", ''),
      cpp: rs.cpp.replace("while(!s.empty()&&s.back()=='0')s.pop_back();", ''),
      c: rs.c.replace("while(n>0&&s[n-1]=='0')s[--n]=0;", ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 19. remove-vowels-from-a-string
(() => {
  const rnd = makeRng(131619);
  const solve = (s) => {
    const out = s.replace(/[aeiou]/g, '');
    return out || 'NONE';
  };
  const cases = ['leetcodeisacommunityforcoders', 'aeiou', 'xyz'];
  for (let i = 0; i < 17; i++) {
    let s = '';
    const n = 2 + rnd(15);
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(26));
    cases.push(s);
  }
  const rs = {
    python: `r="".join(c for c in input().strip() if c not in "aeiou")\nprint(r if r else "NONE")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String r=sc.next().replaceAll("[aeiou]","");System.out.println(r.isEmpty()?"NONE":r);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,r;if(!(cin>>s))return 0;for(char c:s)if(string("aeiou").find(c)==string::npos)r.push_back(c);cout<<(r.empty()?"NONE":r)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[1005],r[1005];\nint main(void){if(scanf("%1004s",s)!=1)return 0;int k=0;for(int i=0;s[i];i++)if(!strchr("aeiou",s[i]))r[k++]=s[i];r[k]=0;puts(k?r:"NONE");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'remove-vowels-from-a-string', title: 'Remove Vowels from a String',
    description: 'Remove all lowercase vowels (a, e, i, o, u) from string s, outputting NONE if empty.',
    inputFormat: 'Single string s.', outputFormat: 'Filtered string or NONE.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('aeiou', 'aei'),
      java: rs.java.replace('aeiou', 'aei'),
      cpp: rs.cpp.replace('aeiou', 'aei'),
      c: rs.c.replace('aeiou', 'aei'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 20. repeated-string-match
(() => {
  const rnd = makeRng(131620);
  const solve = (a, b) => {
    const k = Math.ceil(b.length / a.length);
    if (a.repeat(k).includes(b)) return String(k);
    if (a.repeat(k + 1).includes(b)) return String(k + 1);
    return '-1';
  };
  const cases = [['abcd', 'cdabcdab'], ['a', 'aa'], ['abc', 'wxyz']];
  for (let i = 0; i < 17; i++) {
    const la = 1 + rnd(5), lb = 1 + rnd(15);
    let a = '', b = '';
    for (let j = 0; j < la; j++) a += String.fromCharCode(97 + rnd(3));
    for (let j = 0; j < lb; j++) b += String.fromCharCode(97 + rnd(3));
    cases.push([a, b]);
  }
  const rs = {
    python: `import math\na=input().strip();b=input().strip()\nk=math.ceil(len(b)/len(a))\nif b in a*k:print(k)\nelif b in a*(k+1):print(k+1)\nelse:print(-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next(),b=sc.next();int k=(b.length()+a.length()-1)/a.length();String s=a.repeat(k);if(s.contains(b))System.out.println(k);else if((s+a).contains(b))System.out.println(k+1);else System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string a,b;if(!(cin>>a>>b))return 0;int k=(b.size()+a.size()-1)/a.size();string s;for(int i=0;i<k;i++)s+=a;if(s.find(b)!=string::npos)cout<<k<<"\\n";else if((s+a).find(b)!=string::npos)cout<<k+1<<"\\n";else cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar a[10005],b[10005],s[30005];\nint main(void){if(scanf("%10004s%10004s",a,b)!=2)return 0;int la=strlen(a),lb=strlen(b),k=(lb+la-1)/la;for(int i=0;i<k;i++)strcat(s,a);if(strstr(s,b))printf("%d\\n",k);else{strcat(s,a);printf("%d\\n",strstr(s,b)?k+1:-1);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'repeated-string-match', title: 'Repeated String Match',
    description: 'Return the minimum number of times string a must be repeated so that string b is a substring of it, or -1.',
    inputFormat: 'Line 1: a. Line 2: b.', outputFormat: 'Single integer.', constraints: '1 <= a.length, b.length <= 10^4',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('elif b in a*(k+1):print(k+1)', ''),
      java: rs.java.replace('else if((s+a).contains(b))System.out.println(k+1);', ''),
      cpp: rs.cpp.replace('else if((s+a).find(b)!=string::npos)cout<<k+1<<"\\n";', ''),
      c: rs.c.replace('strstr(s,b)?k+1:-1', '-1'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
  }));
})();

// 21. repeated-substring-pattern
(() => {
  const rnd = makeRng(131621);
  const solve = (s) => ((s + s).slice(1, -1).includes(s) ? 'true' : 'false');
  const cases = ['abab', 'aba', 'abcabcabcabc'];
  for (let i = 0; i < 17; i++) {
    let base = '';
    const lb = 1 + rnd(4);
    for (let j = 0; j < lb; j++) base += String.fromCharCode(97 + rnd(4));
    let s = base.repeat(1 + rnd(4));
    if (i % 2 === 1 && s.length > 1) s = s.slice(0, -1) + (s.endsWith('a') ? 'b' : 'a');
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip()\nprint("true" if s in (s+s)[1:-1] else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();String t=s+s;System.out.println(t.substring(1,t.length()-1).contains(s)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;string t=s+s;cout<<(t.substr(1,t.size()-2).find(s)!=string::npos?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[10005],t[20005];\nint main(void){if(scanf("%10004s",s)!=1)return 0;int n=strlen(s);strcpy(t,s);strcat(t,s);t[2*n-1]=0;puts(strstr(t+1,s)?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'repeated-substring-pattern', title: 'Repeated Substring Pattern',
    description: 'Return true if s can be constructed by taking a substring of it and appending multiple copies of it together.',
    inputFormat: 'Single string s.', outputFormat: 'true or false.', constraints: '1 <= s.length <= 10^4',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('[1:-1]', ''),
      java: rs.java.replace('t.substring(1,t.length()-1)', 't'),
      cpp: rs.cpp.replace('t.substr(1,t.size()-2)', 't'),
      c: rs.c.replace('t+1', 't'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 22. replace-all-digits-with-characters
(() => {
  const rnd = makeRng(131622);
  const solve = (s) => {
    const a = [...s];
    for (let i = 1; i < a.length; i += 2) a[i] = String.fromCharCode(a[i - 1].charCodeAt(0) + Number(a[i]));
    return a.join('');
  };
  const cases = ['a1c1e1', 'a1b2c3d4e'];
  for (let i = 0; i < 18; i++) {
    const n = 1 + rnd(12);
    let s = '';
    for (let j = 0; j < n; j++) s += j % 2 === 0 ? String.fromCharCode(97 + rnd(15)) : String(rnd(10));
    cases.push(s);
  }
  const rs = {
    python: `s=list(input().strip())\nfor i in range(1,len(s),2):s[i]=chr(ord(s[i-1])+int(s[i]))\nprint("".join(s))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]a=sc.next().toCharArray();for(int i=1;i<a.length;i+=2)a[i]=(char)(a[i-1]+a[i]-'0');System.out.println(new String(a));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;for(int i=1;i<(int)s.size();i+=2)s[i]=s[i-1]+(s[i]-'0');cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[105];if(scanf("%104s",s)!=1)return 0;for(int i=1;s[i];i+=2)s[i]=s[i-1]+(s[i]-'0');puts(s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'replace-all-digits-with-characters', title: 'Replace All Digits with Characters',
    description: 'Replace every digit at odd index i with shift(s[i-1], s[i]).',
    inputFormat: 'Single string s.', outputFormat: 'Modified string.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+int(s[i])', ''),
      java: rs.java.replace("+a[i]-'0'", ''),
      cpp: rs.cpp.replace("+(s[i]-'0')", ''),
      c: rs.c.replace("+(s[i]-'0')", ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 23. replace-elements-with-greatest-element-on-right-side
(() => {
  const rnd = makeRng(131623);
  const solve = (a) => {
    const res = Array(a.length);
    let mx = -1;
    for (let i = a.length - 1; i >= 0; i--) { res[i] = mx; mx = Math.max(mx, a[i]); }
    return res.join(' ');
  };
  const cases = [[17, 18, 5, 4, 6, 1], [400]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mx=-1\nfor i in range(len(a)-1,-1,-1):a[i],mx=mx,max(mx,a[i])\nprint(" ".join(map(str,a)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int mx=-1;for(int i=n-1;i>=0;i--){int v=a[i];a[i]=mx;mx=Math.max(mx,v);}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(a[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int mx=-1;for(int i=n-1;i>=0;i--){int v=a[i];a[i]=mx;mx=max(mx,v);}for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[i];cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int mx=-1;for(int i=n-1;i>=0;i--){int v=a[i];a[i]=mx;if(v>mx)mx=v;}for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'replace-elements-with-greatest-element-on-right-side', title: 'Replace Elements with Greatest Element on Right Side',
    description: 'Replace every element with the greatest element among elements to its right, and the last element with -1.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'n space-separated integers.', constraints: '1 <= arr.length <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mx=-1', 'mx=0'),
      java: rs.java.replace('mx=-1', 'mx=0'),
      cpp: rs.cpp.replace('mx=-1', 'mx=0'),
      c: rs.c.replace('mx=-1', 'mx=0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${solve(a)}\n` }),
  }));
})();

// 24. reshape-the-matrix
(() => {
  const rnd = makeRng(131624);
  const solve = (g, r, c) => {
    const flat = g.flat();
    if (flat.length !== r * c) return g.map((row) => row.join(' ')).join('\n');
    const out = [];
    for (let i = 0; i < r; i++) out.push(flat.slice(i * c, (i + 1) * c).join(' '));
    return out.join('\n');
  };
  const cases = [[[[1, 2], [3, 4]], 1, 4], [[[1, 2], [3, 4]], 2, 4]];
  for (let i = 0; i < 18; i++) {
    const m = 1 + rnd(4), n = 1 + rnd(4);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(20)));
    const r = i % 3 === 0 ? m + 1 : 1, c = i % 3 === 0 ? n : m * n;
    cases.push([g, r, c]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n,r,c=d[0],d[1],d[2],d[3];flat=d[4:4+m*n]\nif m*n!=r*c:r,c=m,n\nfor i in range(r):print(" ".join(map(str,flat[i*c:(i+1)*c])))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),r=sc.nextInt(),c=sc.nextInt();int[]f=new int[m*n];for(int i=0;i<m*n;i++)f[i]=sc.nextInt();if(m*n!=r*c){r=m;c=n;}for(int i=0;i<r;i++){StringBuilder sb=new StringBuilder();for(int j=0;j<c;j++){if(j>0)sb.append(' ');sb.append(f[i*c+j]);}System.out.println(sb);}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n,r,c;if(!(cin>>m>>n>>r>>c))return 0;vector<int>f(m*n);for(int i=0;i<m*n;i++)cin>>f[i];if(m*n!=r*c){r=m;c=n;}for(int i=0;i<r;i++){for(int j=0;j<c;j++)cout<<(j?" ":"")<<f[i*c+j];cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint f[10005];\nint main(void){int m,n,r,c;if(scanf("%d%d%d%d",&m,&n,&r,&c)!=4)return 0;for(int i=0;i<m*n;i++)scanf("%d",f+i);if(m*n!=r*c){r=m;c=n;}for(int i=0;i<r;i++){for(int j=0;j<c;j++)printf("%s%d",j?" ":"",f[i*c+j]);putchar('\\n');}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'reshape-the-matrix', title: 'Reshape the Matrix',
    description: 'Reshape an m x n matrix into r x c in row-major order if possible, otherwise output the original matrix.',
    inputFormat: 'Line 1: m n r c. Next m lines: n integers.', outputFormat: 'r lines (or m lines) of integers.', constraints: '1 <= m, n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r,c=m,n', 'pass'),
      java: rs.java.replace('r=m;c=n;', 'return;'),
      cpp: rs.cpp.replace('r=m;c=n;', 'return 0;'),
      c: rs.c.replace('r=m;c=n;', 'return 0;'),
    },
    pairs: cases, makeCase: ([g, r, c]) => ({ input: `${g.length} ${g[0].length} ${r} ${c}\n${g.map((row) => row.join(' ')).join('\n')}\n`, output: `${solve(g, r, c)}\n` }),
  }));
})();

// 25. richest-customer-wealth
(() => {
  const rnd = makeRng(131625);
  const solve = (g) => String(Math.max(...g.map((r) => r.reduce((a, b) => a + b, 0))));
  const cases = [[[1, 2, 3], [3, 2, 1]], [[1, 5], [7, 3], [3, 5]]];
  for (let i = 0; i < 18; i++) {
    const m = 1 + rnd(5), n = 1 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(50))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];print(max(sum(d[2+i*n:2+(i+1)*n]) for i in range(m)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),b=0;for(int i=0;i<m;i++){int s=0;for(int j=0;j<n;j++)s+=sc.nextInt();b=Math.max(b,s);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n,b=0;if(!(cin>>m>>n))return 0;for(int i=0;i<m;i++){int s=0;for(int j=0;j<n;j++){int x;cin>>x;s+=x;}b=max(b,s);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int m,n,b=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++){int s=0;for(int j=0;j<n;j++){int x;scanf("%d",&x);s+=x;}if(s>b)b=s;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13P.push(buildBegSpec({
    slug: 'richest-customer-wealth', title: 'Richest Customer Wealth',
    description: 'Return the maximum wealth among all customers (sum of each row in accounts).',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(', 'min('),
      java: rs.java.replace('Math.max(b,s)', 's'),
      cpp: rs.cpp.replace('max(b,s)', 's'),
      c: rs.c.replace('if(s>b)', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: solve(g) }),
  }));
})();

module.exports = { beginnerLegacyRepairBatch13P };
