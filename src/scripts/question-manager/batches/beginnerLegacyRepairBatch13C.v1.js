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
  primaryTopicId, subtopicId, patternIds = ['state-transition'],
  difficultyScore = 3, estimatedTimeMinutes = 20,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Use counting, modular arithmetic, or a linear pass.', 'Watch 64-bit integer overflow, modulo 10^9+7, and boundary cases.'],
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
    difficulty: difficultyScore >= 5 ? 'Medium' : 'Easy',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: `batches/beginnerLegacyRepairBatch13C.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13C.v1.js#${slug}`,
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

let seed = 13032026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13C = [];

// 1. concatenation-of-consecutive-binary-numbers
{
  const MOD = 1000000007n;
  const solve = (n) => {
    let ans = 0n, bits = 0n;
    for (let i = 1; i <= n; i++) {
      if ((i & (i - 1)) === 0) bits++;
      ans = ((ans << bits) | BigInt(i)) % MOD;
    }
    return String(ans);
  };
  const cases = [1, 3, 12, 2, 4, 100, 1000, 100000];
  for (let i = 0; i < 12; i++) cases.push(5 + rnd(5000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());M=10**9+7;ans=b=0\nfor i in range(1,n+1):\n    if (i&(i-1))==0:b+=1\n    ans=((ans<<b)|i)%M\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long M=1000000007L,ans=0;int b=0;for(int i=1;i<=n;i++){if((i&(i-1))==0)b++;ans=((ans<<b)|i)%M;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;const long long M=1000000007LL;long long ans=0;int b=0;for(int i=1;i<=n;i++){if((i&(i-1))==0)b++;ans=((ans<<b)|i)%M;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;const long long M=1000000007LL;long long ans=0;int b=0;for(int i=1;i<=n;i++){if((i&(i-1))==0)b++;ans=((ans<<b)|i)%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'concatenation-of-consecutive-binary-numbers', title: 'Concatenation of Consecutive Binary Numbers',
    description: 'Return the decimal value of the binary string formed by concatenating the binary representations of 1 to n in order, modulo 10^9 + 7.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer modulo 10^9 + 7.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans<<b', 'ans<<1'),
      java: rs.java.replace('ans<<b', 'ans<<1'),
      cpp: rs.cpp.replace('ans<<b', 'ans<<1'),
      c: rs.c.replace('ans<<b', 'ans<<1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['"1" = 1.', '"11011" = 27.'],
  }));
}

// 2. confusing-number
{
  const mp = { '0': '0', '1': '1', '6': '9', '8': '8', '9': '6' };
  const solve = (n) => {
    const s = String(n);
    let r = '';
    for (let i = s.length - 1; i >= 0; i--) {
      if (!mp[s[i]]) return 'false';
      r += mp[s[i]];
    }
    return r !== s ? 'true' : 'false';
  };
  const cases = [6, 89, 11, 0, 1, 916, 25];
  for (let i = 0; i < 13; i++) {
    const digs = ['0', '1', '6', '8', '9'];
    const s = digs[1 + rnd(4)] + Array.from({ length: 1 + rnd(5) }, () => digs[rnd(5)]).join('');
    cases.push(Number(s));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();mp={'0':'0','1':'1','6':'9','8':'8','9':'6'};r=[]\nfor c in reversed(s):\n    if c not in mp:print('false');sys.exit(0)\n    r.append(mp[c])\nprint('true' if ''.join(r)!=s else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();StringBuilder sb=new StringBuilder();for(int i=s.length()-1;i>=0;i--){char c=s.charAt(i);if(c=='0'||c=='1'||c=='8')sb.append(c);else if(c=='6')sb.append('9');else if(c=='9')sb.append('6');else{System.out.println("false");return;}}System.out.println(!sb.toString().equals(s)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,r;if(!(cin>>s))return 0;for(int i=(int)s.size()-1;i>=0;i--){char c=s[i];if(c=='0'||c=='1'||c=='8')r+=c;else if(c=='6')r+='9';else if(c=='9')r+='6';else{cout<<"false\\n";return 0;}}cout<<(r!=s?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[32],r[32];if(scanf("%30s",s)!=1)return 0;int n=strlen(s);for(int i=0;i<n;i++){char c=s[n-1-i];if(c=='0'||c=='1'||c=='8')r[i]=c;else if(c=='6')r[i]='9';else if(c=='9')r[i]='6';else{puts("false");return 0;}}r[n]=0;puts(strcmp(r,s)!=0?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'confusing-number', title: 'Confusing Number',
    description: 'A confusing number is an integer that when rotated 180 degrees becomes a different valid number (0,1,8->self; 6<->9; others invalid). Return true if n is confusing.',
    inputFormat: 'Single integer n.', outputFormat: 'true or false.', constraints: '0 <= n <= 10^9',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("''.join(r)!=s", "True"),
      java: rs.java.replace('!sb.toString().equals(s)', 'true'),
      cpp: rs.cpp.replace('r!=s', 'true'),
      c: rs.c.replace('strcmp(r,s)!=0', '1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['6 rotates to 9 != 6.', '89 rotates to 68 != 89.'],
  }));
}

// 3. consecutive-characters
{
  const solve = (s) => {
    let cur = 1, best = 1;
    for (let i = 1; i < s.length; i++) {
      cur = s[i] === s[i - 1] ? cur + 1 : 1;
      if (cur > best) best = cur;
    }
    return String(best);
  };
  const cases = ['leetcode', 'abbcccddddeeeeedcba', 'a'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(20) }, () => String.fromCharCode(97 + rnd(4))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"');c=b=1\nfor i in range(1,len(s)):c=c+1 if s[i]==s[i-1] else 1;b=max(b,c)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int c=1,b=1;for(int i=1;i<s.length();i++){c=s.charAt(i)==s.charAt(i-1)?c+1:1;b=Math.max(b,c);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;int c=1,b=1;for(size_t i=1;i<s.size();i++){c=s[i]==s[i-1]?c+1:1;b=max(b,c);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[505],s[505];\nint main(void){if(scanf("%500s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];int c=1,b=1;for(int i=1;i<n;i++){c=s[i]==s[i-1]?c+1:1;if(c>b)b=c;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'consecutive-characters', title: 'Consecutive Characters',
    description: 'The power of a string is the maximum length of a non-empty substring that contains only one unique character. Return the power of s.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'Single integer: maximum run length.', constraints: '1 <= s.length <= 500',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c+1', 'c+2'),
      java: rs.java.replace('c+1', 'c+2'),
      cpp: rs.cpp.replace('c+1', 'c+2'),
      c: rs.c.replace('c+1', 'c+2'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"ee" has length 2.', '"eeeee" has length 5.'],
  }));
}

// 4. construct-the-rectangle
{
  const solve = (area) => {
    let w = Math.floor(Math.sqrt(area));
    while (area % w !== 0) w--;
    return `${area / w} ${w}`;
  };
  const cases = [4, 37, 122122, 1, 12, 10000000];
  for (let i = 0; i < 14; i++) cases.push(2 + rnd(50000));
  const rs = {
    python: `import sys,math\na=int(sys.stdin.read().strip());w=math.isqrt(a)\nwhile a%w:w-=1\nprint(a//w,w)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int a=sc.nextInt(),w=(int)Math.sqrt(a);while(a%w!=0)w--;System.out.println((a/w)+" "+w);}}\n`,
    cpp: `#include <iostream>\n#include <cmath>\nusing namespace std;\nint main(){int a;if(!(cin>>a))return 0;int w=sqrt(a);while(a%w)w--;cout<<a/w<<' '<<w<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a;if(scanf("%d",&a)!=1)return 0;int w=1;for(int i=1;i*i<=a;i++)if(a%i==0)w=i;printf("%d %d\\n",a/w,w);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'construct-the-rectangle', title: 'Construct the Rectangle',
    description: 'Given area, find [L, W] such that L * W == area, L >= W, and L - W is minimized.',
    inputFormat: 'Single integer area.', outputFormat: 'Two space-separated integers: L W.', constraints: '1 <= area <= 10^7',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a//w,w', 'w,a//w'),
      java: rs.java.replace('(a/w)+" "+w', 'w+" "+(a/w)'),
      cpp: rs.cpp.replace('a/w<<\' \'<<w', 'w<<\' \'<<a/w'),
      c: rs.c.replace('a/w,w', 'w,a/w'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a}\n`, output: solve(a) }),
    explanations: ['2 * 2 = 4 with L - W = 0.', '37 is prime, so 37 * 1 = 37.'],
  }));
}

// 5. convert-1d-array-into-2d-array
{
  const solve = (a, m, n) => {
    if (a.length !== m * n) return '-1';
    const rows = [];
    for (let r = 0; r < m; r++) rows.push(a.slice(r * n, (r + 1) * n).join(' '));
    return rows.join('\n');
  };
  const cases = [[[1, 2, 3, 4], 2, 2], [[1, 2, 3], 1, 3], [[1, 2], 1, 1]];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(5), n = 1 + rnd(5), sz = i % 3 === 0 ? m * n + 1 : m * n;
    cases.push([Array.from({ length: sz }, () => 1 + rnd(20)), m, n]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nk=d[0];a=d[1:1+k];m,n=d[1+k],d[2+k]\nif k!=m*n:print(-1)\nelse:print('\\n'.join(' '.join(map(str,a[r*n:(r+1)*n])) for r in range(m)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();int[]a=new int[k];for(int i=0;i<k;i++)a[i]=sc.nextInt();int m=sc.nextInt(),n=sc.nextInt();if((long)m*n!=k){System.out.println(-1);return;}StringBuilder sb=new StringBuilder();for(int r=0;r<m;r++){for(int c=0;c<n;c++){if(c>0)sb.append(' ');sb.append(a[r*n+c]);}if(r+1<m)sb.append('\\n');}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int k;if(!(cin>>k))return 0;vector<int>a(k);for(int i=0;i<k;i++)cin>>a[i];long long m,n;cin>>m>>n;if(m*n!=k){cout<<-1<<"\\n";return 0;}for(int r=0;r<m;r++){for(int c=0;c<n;c++){if(c)cout<<' ';cout<<a[r*n+c];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint a[50005];\nint main(void){int k;if(scanf("%d",&k)!=1)return 0;for(int i=0;i<k;i++)scanf("%d",a+i);long long m,n;scanf("%lld%lld",&m,&n);if(m*n!=k){puts("-1");return 0;}for(int r=0;r<m;r++){for(int c=0;c<n;c++){if(c)putchar(32);printf("%d",a[r*n+c]);}putchar(10);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'convert-1d-array-into-2d-array', title: 'Convert 1D Array Into 2D Array',
    description: 'Reshape a 1D array into an m x n 2D array row by row, or output -1 if original.length != m * n.',
    inputFormat: 'Line 1: k. Line 2: original. Line 3: m. Line 4: n.', outputFormat: 'm lines of n space-separated integers, or -1.', constraints: '1 <= original.length <= 5 * 10^4\n1 <= m, n <= 4 * 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[r*n:(r+1)*n]', 'a[r*m:(r+1)*m]'),
      java: rs.java.replace('a[r*n+c]', 'a[c*m+r]'),
      cpp: rs.cpp.replace('a[r*n+c]', 'a[c*m+r]'),
      c: rs.c.replace('a[r*n+c]', 'a[c*m+r]'),
    },
    pairs: cases, makeCase: ([a, m, n]) => ({ input: `${a.length}\n${a.join(' ')}\n${m}\n${n}\n`, output: solve(a, m, n) }),
    explanations: ['2 rows of 2 elements.', '1 row of 3 elements.'],
  }));
}

// 6. convert-a-number-to-hexadecimal
{
  const solve = (n) => (n >>> 0).toString(16);
  const cases = [26, -1, 0, -2147483648, 2147483647];
  for (let i = 0; i < 15; i++) cases.push(rnd(200000) - 100000);
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())&0xffffffff\nprint(hex(n)[2:])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(Integer.toHexString(sc.nextInt()));}}\n`,
    cpp: `#include <iostream>\n#include <cstdio>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;printf("%x\\n",(unsigned int)n);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;printf("%x\\n",(unsigned int)n);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'convert-a-number-to-hexadecimal', title: 'Convert a Number to Hexadecimal',
    description: 'Given a 32-bit signed integer num, return its lowercase hexadecimal representation using two\'s complement for negative numbers.',
    inputFormat: 'Single integer num.', outputFormat: 'Lowercase hex string.', constraints: '-2^31 <= num <= 2^31 - 1',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('&0xffffffff', ''),
      java: rs.java.replace('toHexString', 'toOctalString'),
      cpp: rs.cpp.replace('"%x\\n"', '"%X\\n"'),
      c: rs.c.replace('"%x\\n"', '"%X\\n"'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['26 in hex is "1a".', '-1 in 32-bit two\'s complement is "ffffffff".'],
  }));
}

// 7. convert-integer-to-the-sum-of-two-no-zero-integers
{
  const hasZero = (x) => String(x).includes('0');
  const solve = (n) => {
    for (let a = 1; a < n; a++) if (!hasZero(a) && !hasZero(n - a)) return `${a} ${n - a}`;
    return '1 1';
  };
  const cases = [2, 11, 10000, 101, 69, 4102];
  for (let i = 0; i < 14; i++) cases.push(2 + rnd(9999));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nfor a in range(1,n):\n    if '0' not in str(a) and '0' not in str(n-a):print(a,n-a);break\n`,
    java: `import java.util.*;\npublic class Solution{static boolean nz(int x){while(x>0){if(x%10==0)return false;x/=10;}return true;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();for(int a=1;a<n;a++)if(nz(a)&&nz(n-a)){System.out.println(a+" "+(n-a));return;}}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nbool nz(int x){while(x){if(x%10==0)return 0;x/=10;}return 1;}\nint main(){int n;if(!(cin>>n))return 0;for(int a=1;a<n;a++)if(nz(a)&&nz(n-a)){cout<<a<<' '<<n-a<<"\\n";return 0;}return 0;}\n`,
    c: `#include <stdio.h>\nint nz(int x){while(x){if(x%10==0)return 0;x/=10;}return 1;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int a=1;a<n;a++)if(nz(a)&&nz(n-a)){printf("%d %d\\n",a,n-a);return 0;}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'convert-integer-to-the-sum-of-two-no-zero-integers', title: 'Convert Integer to the Sum of Two No-Zero Integers',
    description: 'Find the smallest positive no-zero integer a such that b = n - a is also a no-zero integer, and return "a b".',
    inputFormat: 'Single integer n.', outputFormat: 'Two space-separated no-zero integers a b.', constraints: '2 <= n <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("and '0' not in str(n-a)", ""),
      java: rs.java.replace('&&nz(n-a)', ''),
      cpp: rs.cpp.replace('&&nz(n-a)', ''),
      c: rs.c.replace('&&nz(n-a)', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['1 + 1 = 2.', '2 + 9 = 11 (since 10 contains 0).'],
  }));
}

// 8. convert-the-temperature
{
  const solve = (c) => `${(c + 273.15).toFixed(5)} ${(c * 1.8 + 32).toFixed(5)}`;
  const cases = [36.50, 122.11, 0, 100, 1000];
  for (let i = 0; i < 15; i++) cases.push(Number((rnd(100000) / 100).toFixed(2)));
  const rs = {
    python: `import sys\nc=float(sys.stdin.read().strip())\nprint(f"{c+273.15:.5f} {c*1.8+32:.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);double c=sc.nextDouble();System.out.printf("%.5f %.5f%n",c+273.15,c*1.8+32.0);}}\n`,
    cpp: `#include <iostream>\n#include <iomanip>\nusing namespace std;\nint main(){double c;if(!(cin>>c))return 0;cout<<fixed<<setprecision(5)<<c+273.15<<' '<<c*1.8+32.0<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){double c;if(scanf("%lf",&c)!=1)return 0;printf("%.5f %.5f\\n",c+273.15,c*1.8+32.0);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'convert-the-temperature', title: 'Convert the Temperature',
    description: 'Given temperature in Celsius, return Kelvin (Celsius + 273.15) and Fahrenheit (Celsius * 1.80 + 32.00) formatted to 5 decimal places.',
    inputFormat: 'Single floating-point number celsius.', outputFormat: 'Two space-separated numbers to 5 decimal places.', constraints: '0 <= celsius <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c*1.8+32', 'c*1.8-32'),
      java: rs.java.replace('c*1.8+32.0', 'c*1.8-32.0'),
      cpp: rs.cpp.replace('c*1.8+32.0', 'c*1.8-32.0'),
      c: rs.c.replace('c*1.8+32.0', 'c*1.8-32.0'),
    },
    pairs: cases, makeCase: (c) => ({ input: `${c}\n`, output: solve(c) }),
    explanations: ['36.50 C = 309.65000 K and 97.70000 F.', '122.11 C = 395.26000 K and 251.79800 F.'],
  }));
}

// 9. convert-to-base-2
{
  const solve = (n) => {
    if (n === 0) return '0';
    let r = '', x = n;
    while (x !== 0) {
      r = String(x & 1) + r;
      x = -(x >> 1);
    }
    return r;
  };
  const cases = [2, 3, 4, 0, 1, 6, 1000000000];
  for (let i = 0; i < 13; i++) cases.push(2 + rnd(100000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nif n==0:print('0')\nelse:\n    r=[]\n    while n:r.append(str(n&1));n=-(n>>1)\n    print(''.join(reversed(r)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();if(n==0){System.out.println("0");return;}StringBuilder sb=new StringBuilder();while(n!=0){sb.append(n&1);n=-(n>>1);}System.out.println(sb.reverse());}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;if(!n){cout<<"0\\n";return 0;}string r;while(n){r+=char('0'+(n&1));n=-(n>>1);}reverse(r.begin(),r.end());cout<<r<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;if(!n){puts("0");return 0;}char r[64];int k=0;while(n){r[k++]='0'+(n&1);n=-(n>>1);}while(k--)putchar(r[k]);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'convert-to-base-2', title: 'Convert to Base -2',
    description: 'Given an integer n >= 0, return a binary string representing its value in base -2.',
    inputFormat: 'Single integer n.', outputFormat: 'Base -2 binary string.', constraints: '0 <= n <= 10^9',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-(n>>1)', 'n>>1'),
      java: rs.java.replace('-(n>>1)', 'n>>1'),
      cpp: rs.cpp.replace('-(n>>1)', 'n>>1'),
      c: rs.c.replace('-(n>>1)', 'n>>1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['2 in base -2 is "110".', '3 in base -2 is "111".'],
  }));
}

// 10. count-array-pairs-divisible-by-k
{
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (a, k) => {
    const mp = new Map();
    let ans = 0;
    for (const x of a) {
      const g = gcd(x, k);
      for (const [g2, c] of mp) if ((g * g2) % k === 0) ans += c;
      mp.set(g, (mp.get(g) || 0) + 1);
    }
    return String(ans);
  };
  const cases = [[[1, 2, 3, 4, 5], 2], [[1, 2, 3, 4], 5], [[6, 6, 6], 12]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(15) }, () => 1 + rnd(30)), 1 + rnd(20)]);
  const rs = {
    python: `import sys,math\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];mp=Counter();ans=0\nfor x in a:\n    g=math.gcd(x,k)\n    for g2,c in mp.items():\n        if (g*g2)%k==0:ans+=c\n    mp[g]+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();HashMap<Integer,Integer>mp=new HashMap<>();long ans=0;for(int x:a){int g=gcd(x,k);for(var e:mp.entrySet())if(((long)g*e.getKey())%k==0)ans+=e.getValue();mp.merge(g,1,Integer::sum);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <numeric>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;unordered_map<int,int>mp;long long ans=0;for(int x:a){int g=gcd(x,k);for(auto&[g2,c]:mp)if((1LL*g*g2)%k==0)ans+=c;mp[g]++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],gs[1005],cnt[1005];\nint gcd(int x,int y){return y==0?x:gcd(y,x%y);}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);int m=0;long long ans=0;for(int i=0;i<n;i++){int g=gcd(a[i],k),idx=-1;for(int j=0;j<m;j++){if((1LL*g*gs[j])%k==0)ans+=cnt[j];if(gs[j]==g)idx=j;}if(idx==-1){gs[m]=g;cnt[m++]=1;}else cnt[idx]++;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-array-pairs-divisible-by-k', title: 'Count Array Pairs Divisible by K',
    description: 'Return the number of pairs (i, j) with 0 <= i < j < n such that nums[i] * nums[j] is divisible by k.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer: count of divisible pairs.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i], k <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(g*g2)%k==0', 'g==k'),
      java: rs.java.replace('((long)g*e.getKey())%k==0', 'g==k'),
      cpp: rs.cpp.replace('(1LL*g*g2)%k==0', 'g==k'),
      c: rs.c.replace('(1LL*g*gs[j])%k==0', 'g==k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['7 pairs have even product.', '0 pairs have product divisible by 5.'],
  }));
}

// 11. count-artifacts-that-can-be-extracted
{
  const solve = (n, arts, digs) => {
    const d = new Set(digs.map(([r, c]) => r * n + c));
    let ans = 0;
    for (const [r1, c1, r2, c2] of arts) {
      let ok = true;
      for (let r = r1; r <= r2 && ok; r++) for (let c = c1; c <= c2; c++) if (!d.has(r * n + c)) ok = false;
      if (ok) ans++;
    }
    return String(ans);
  };
  const cases = [
    [2, [[0, 0, 0, 0], [0, 1, 1, 1]], [[0, 0], [0, 1]]],
    [2, [[0, 0, 0, 0], [0, 1, 1, 1]], [[0, 0], [0, 1], [1, 1]]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(5);
    const arts = [[0, 0, 0, 1], [1, 0, 2, 1], [2, 2, 2, 2]];
    const digs = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (rnd(2)) digs.push([r, c]);
    if (!digs.length) digs.push([0, 0]);
    cases.push([n, arts, digs]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,a=d[0],d[1];idx=3;arts=[d[idx+4*i:idx+4*(i+1)] for i in range(a)];idx+=4*a\nk=d[idx];idx+=2;dig={(d[idx+2*i],d[idx+2*i+1]) for i in range(k)}\nprint(sum(all((r,c) in dig for r in range(r1,r2+1) for c in range(c1,c2+1)) for r1,c1,r2,c2 in arts))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),a=sc.nextInt();sc.nextInt();int[][]arts=new int[a][4];for(int i=0;i<a;i++)for(int j=0;j<4;j++)arts[i][j]=sc.nextInt();int k=sc.nextInt();sc.nextInt();boolean[][]dig=new boolean[n][n];for(int i=0;i<k;i++)dig[sc.nextInt()][sc.nextInt()]=true;int ans=0;for(int[]ar:arts){boolean ok=true;for(int r=ar[0];r<=ar[2]&&ok;r++)for(int c=ar[1];c<=ar[3];c++)if(!dig[r][c])ok=false;if(ok)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <array>\nusing namespace std;\nint main(){int n,a,c;if(!(cin>>n>>a>>c))return 0;vector<array<int,4>>arts(a);for(int i=0;i<a;i++)cin>>arts[i][0]>>arts[i][1]>>arts[i][2]>>arts[i][3];int k;cin>>k>>c;vector<vector<char>>dig(n,vector<char>(n,0));for(int i=0;i<k;i++){int r,col;cin>>r>>col;dig[r][col]=1;}int ans=0;for(auto&ar:arts){bool ok=1;for(int r=ar[0];r<=ar[2]&&ok;r++)for(int col=ar[1];col<=ar[3];col++)if(!dig[r][col])ok=0;if(ok)ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar dig[1005][1005];int arts[100005][4];\nint main(void){int n,a,col,k;if(scanf("%d%d%d",&n,&a,&col)!=3)return 0;for(int i=0;i<a;i++)scanf("%d%d%d%d",&arts[i][0],&arts[i][1],&arts[i][2],&arts[i][3]);scanf("%d%d",&k,&col);for(int i=0;i<n;i++)memset(dig[i],0,n);for(int i=0;i<k;i++){int r,c;scanf("%d%d",&r,&c);dig[r][c]=1;}int ans=0;for(int i=0;i<a;i++){int ok=1;for(int r=arts[i][0];r<=arts[i][2]&&ok;r++)for(int c=arts[i][1];c<=arts[i][3];c++)if(!dig[r][c])ok=0;if(ok)ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-artifacts-that-can-be-extracted', title: 'Count Artifacts That Can Be Extracted',
    description: 'Given an n x n grid, rectangular artifact bounds [r1, c1, r2, c2], and dug cells, return the number of artifacts whose cells are all dug.',
    inputFormat: 'Line 1: n. Line 2: a 4. Next a lines: r1 c1 r2 c2. Next line: k 2. Next k lines: r c.', outputFormat: 'Single integer: extractable artifacts.', constraints: '1 <= n <= 1000\n1 <= artifacts.length, dig.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('all(', 'any('),
      java: rs.java.replace('boolean ok=true;', 'boolean ok=false;').replace('if(!dig[r][c])ok=false;', 'if(dig[r][c])ok=true;'),
      cpp: rs.cpp.replace('bool ok=1;', 'bool ok=0;').replace('if(!dig[r][col])ok=0;', 'if(dig[r][col])ok=1;'),
      c: rs.c.replace('int ok=1;', 'int ok=0;').replace('if(!dig[r][c])ok=0;', 'if(dig[r][c])ok=1;'),
    },
    pairs: cases, makeCase: ([n, arts, digs]) => ({
      input: `${n}\n${arts.length} 4\n${arts.map(x => x.join(' ')).join('\n')}\n${digs.length} 2\n${digs.map(x => x.join(' ')).join('\n')}\n`,
      output: solve(n, arts, digs),
    }),
    explanations: ['Only the 1x1 artifact at (0,0) is completely dug.', 'Both artifacts are completely dug.'],
  }));
}

// 12. count-asterisks
{
  const solve = (s) => {
    let inBar = false, ans = 0;
    for (const c of s) {
      if (c === '|') inBar = !inBar;
      else if (c === '*' && !inBar) ans++;
    }
    return String(ans);
  };
  const cases = ['l|*e*et|c**o|*de|', 'iamprogrammer', 'yo|uar|e**|b|e***au|tifu|l'];
  for (let i = 0; i < 17; i++) {
    const chs = ['a', '*', '*', '|'];
    let s = '';
    const n = 4 + rnd(15);
    let bars = 0;
    for (let j = 0; j < n; j++) { const c = chs[rnd(4)]; if (c === '|') bars++; s += c; }
    if (bars % 2) s += '|';
    cases.push(s);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"');b=0;ans=0\nfor c in s:\n    if c=='|':b^=1\n    elif c=='*' and not b:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int b=0,ans=0;for(int i=0;i<s.length();i++){char c=s.charAt(i);if(c=='|')b^=1;else if(c=='*'&&b==0)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;int b=0,ans=0;for(char c:s){if(c=='|')b^=1;else if(c=='*'&&!b)ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[1005];\nint main(void){if(scanf("%1000s",raw)!=1)return 0;int b=0,ans=0;for(int i=0;raw[i];i++)if(raw[i]!='"'){if(raw[i]=='|')b^=1;else if(raw[i]=='*'&&!b)ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-asterisks', title: 'Count Asterisks',
    description: 'Return the number of \'*\' in string s excluding any \'*\' between paired \'|\' characters.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer: count of outside \'*\'.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and not b', ''),
      java: rs.java.replace('&&b==0', ''),
      cpp: rs.cpp.replace('&&!b', ''),
      c: rs.c.replace('&&!b', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Two * outside || pairs.', 'No * characters at all -> 0.'],
  }));
}

// 13. count-binary-substrings
{
  const solve = (s) => {
    let prev = 0, cur = 1, ans = 0;
    for (let i = 1; i < s.length; i++) {
      if (s[i] === s[i - 1]) cur++;
      else { ans += Math.min(prev, cur); prev = cur; cur = 1; }
    }
    return String(ans + Math.min(prev, cur));
  };
  const cases = ['00110011', '10101', '000111'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(20) }, () => String(rnd(2))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"');p,c,ans=0,1,0\nfor i in range(1,len(s)):\n    if s[i]==s[i-1]:c+=1\n    else:ans+=min(p,c);p=c;c=1\nprint(ans+min(p,c))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int p=0,c=1,ans=0;for(int i=1;i<s.length();i++){if(s.charAt(i)==s.charAt(i-1))c++;else{ans+=Math.min(p,c);p=c;c=1;}}System.out.println(ans+Math.min(p,c));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;int p=0,c=1,ans=0;for(size_t i=1;i<s.size();i++){if(s[i]==s[i-1])c++;else{ans+=min(p,c);p=c;c=1;}}cout<<ans+min(p,c)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[100005],s[100005];\nint main(void){if(scanf("%100000s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];int p=0,c=1,ans=0;for(int i=1;i<n;i++){if(s[i]==s[i-1])c++;else{ans+=(p<c?p:c);p=c;c=1;}}printf("%d\\n",ans+(p<c?p:c));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-binary-substrings', title: 'Count Binary Substrings',
    description: 'Return the number of non-empty substrings of binary string s that have the same number of 0s and 1s, with all 0s and all 1s grouped consecutively.',
    inputFormat: 'Single binary string s.', outputFormat: 'Single integer: count of valid substrings.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans+min(p,c)', 'ans'),
      java: rs.java.replace('ans+Math.min(p,c)', 'ans'),
      cpp: rs.cpp.replace('ans+min(p,c)', 'ans'),
      c: rs.c.replace('ans+(p<c?p:c)', 'ans'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"0011", "01", "1100", "10", "0011", "01" -> 6.', '"10", "01", "10", "01" -> 4.'],
  }));
}

// 14. count-days-spent-together
{
  const md = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const dayOfYear = (s) => {
    const [m, d] = s.split('-').map(Number);
    let tot = d;
    for (let i = 1; i < m; i++) tot += md[i];
    return tot;
  };
  const solve = (aa, la, ab, lb) => {
    const s = Math.max(dayOfYear(aa), dayOfYear(ab));
    const e = Math.min(dayOfYear(la), dayOfYear(lb));
    return String(Math.max(0, e - s + 1));
  };
  const cases = [['08-15', '08-18', '08-16', '08-19'], ['10-01', '10-31', '11-01', '12-31'], ['01-01', '12-31', '02-01', '02-28']];
  for (let i = 0; i < 17; i++) {
    const mk = () => { const m = 1 + rnd(12); return `${String(m).padStart(2, '0')}-${String(1 + rnd(md[m])).padStart(2, '0')}`; };
    const a = [mk(), mk()].sort(), b = [mk(), mk()].sort();
    cases.push([a[0], a[1], b[0], b[1]]);
  }
  const rs = {
    python: `import sys\nd=[x.strip('"') for x in sys.stdin.read().split()]\nmd=[0,31,28,31,30,31,30,31,31,30,31,30,31]\ndef dy(s):m,dd=map(int,s.split('-'));return sum(md[:m])+dd\nprint(max(0,min(dy(d[1]),dy(d[3]))-max(dy(d[0]),dy(d[2]))+1))\n`,
    java: `import java.util.*;\npublic class Solution{static int[]md={0,31,28,31,30,31,30,31,31,30,31,30,31};static int dy(String s){s=s.replace("\\"","");int m=Integer.parseInt(s.substring(0,2)),d=Integer.parseInt(s.substring(3,5));int t=d;for(int i=1;i<m;i++)t+=md[i];return t;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int a1=dy(sc.next()),a2=dy(sc.next()),b1=dy(sc.next()),b2=dy(sc.next());System.out.println(Math.max(0,Math.min(a2,b2)-Math.max(a1,b1)+1));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint md[13]={0,31,28,31,30,31,30,31,31,30,31,30,31};\nint dy(string raw){string s;for(char c:raw)if(c!='"')s+=c;int m=stoi(s.substr(0,2)),d=stoi(s.substr(3,2)),t=d;for(int i=1;i<m;i++)t+=md[i];return t;}\nint main(){string a,b,c,d;if(!(cin>>a>>b>>c>>d))return 0;cout<<max(0,min(dy(b),dy(d))-max(dy(a),dy(c))+1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint md[13]={0,31,28,31,30,31,30,31,31,30,31,30,31};\nint dy(const char*raw){char s[16];int k=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[k++]=raw[i];int m=(s[0]-'0')*10+(s[1]-'0'),d=(s[3]-'0')*10+(s[4]-'0'),t=d;for(int i=1;i<m;i++)t+=md[i];return t;}\nint main(void){char a[16],b[16],c[16],d[16];if(scanf("%15s%15s%15s%15s",a,b,c,d)!=4)return 0;int s=dy(a)>dy(c)?dy(a):dy(c),e=dy(b)<dy(d)?dy(b):dy(d);printf("%d\\n",e>=s?e-s+1:0);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-days-spent-together', title: 'Count Days Spent Together',
    description: 'Given arrival and departure dates ("MM-DD", non-leap year) for Alice and Bob, return the number of days they are both in Rome.',
    inputFormat: '4 lines: arriveAlice, leaveAlice, arriveBob, leaveBob.', outputFormat: 'Single integer: overlapping days.', constraints: 'Valid MM-DD dates in a non-leap year.',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+1))', '))'),
      java: rs.java.replace('+1));', '));'),
      cpp: rs.cpp.replace('+1)', ')'),
      c: rs.c.replace('e-s+1', 'e-s'),
    },
    pairs: cases, makeCase: ([a1, a2, b1, b2]) => ({ input: `${a1}\n${a2}\n${b1}\n${b2}\n`, output: solve(a1, a2, b1, b2) }),
    explanations: ['August 16, 17, 18 -> 3 days.', 'Disjoint ranges -> 0 days.'],
  }));
}

// 15. count-distinct-numbers-on-board
{
  const cases = [5, 3, 1, 2, 4, 10, 50, 100];
  for (let i = 0; i < 12; i++) cases.push(2 + rnd(98));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nprint(1 if n==1 else n-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();System.out.println(n==1?1:n-1);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;cout<<(n==1?1:n-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;printf("%d\\n",n==1?1:n-1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-distinct-numbers-on-board', title: 'Count Distinct Numbers on Board',
    description: 'Starting with n on a board, each day add any 1 <= i <= n such that x % i == 1 for some x on the board. Return total distinct numbers after 10^9 days.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: distinct count.', constraints: '1 <= n <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1 if n==1 else n-1', 'n-1'),
      java: rs.java.replace('n==1?1:n-1', 'n-1'),
      cpp: rs.cpp.replace('n==1?1:n-1', 'n-1'),
      c: rs.c.replace('n==1?1:n-1', 'n-1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: String(n === 1 ? 1 : n - 1) }),
    explanations: ['2, 3, 4, 5 are eventually on the board (4).', '2 and 3 are on the board (2).'],
  }));
}

// 16. count-elements-with-maximum-frequency
{
  const solve = (a) => {
    const cnt = new Map();
    let mx = 0;
    for (const x of a) { const c = (cnt.get(x) || 0) + 1; cnt.set(x, c); if (c > mx) mx = c; }
    let ans = 0;
    for (const c of cnt.values()) if (c === mx) ans += c;
    return String(ans);
  };
  const cases = [[1, 2, 2, 3, 1, 4], [1, 2, 3, 4, 5], [7, 7, 7]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(18) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]]);mx=max(c.values())\nprint(sum(v for v in c.values() if v==mx))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=0,ans=0;int[]c=new int[101];for(int i=0;i<n;i++){int x=sc.nextInt();mx=Math.max(mx,++c[x]);}for(int v:c)if(v==mx)ans+=v;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mx=0,ans=0,c[101]={0};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;mx=max(mx,++c[x]);}for(int v:c)if(v==mx)ans+=v;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,mx=0,ans=0,c[101]={0};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(++c[x]>mx)mx=c[x];}for(int i=1;i<=100;i++)if(c[i]==mx)ans+=c[i];printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-elements-with-maximum-frequency', title: 'Count Elements With Maximum Frequency',
    description: 'Return the total frequencies of elements in nums such that those elements all have the maximum frequency.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: total count.', constraints: '1 <= nums.length <= 100\n1 <= nums[i] <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sum(v for v in c.values() if v==mx)', 'mx'),
      java: rs.java.replace('ans+=v', 'ans=mx'),
      cpp: rs.cpp.replace('ans+=v', 'ans=mx'),
      c: rs.c.replace('ans+=c[i]', 'ans=mx'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['1 and 2 each appear 2 times -> 2 + 2 = 4.', 'All 5 elements appear 1 time -> 5.'],
  }));
}

// 17. count-elements-with-strictly-smaller-and-greater-elements
{
  const solve = (a) => {
    const mn = Math.min(...a), mx = Math.max(...a);
    return String(a.filter(x => x > mn && x < mx).length);
  };
  const cases = [[11, 7, 2, 15], [-3, 3, 3, 90], [5, 5, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(21) - 10));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mn,mx=min(a),max(a)\nprint(sum(1 for x in a if mn<x<mx))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mn=1000000,mx=-1000000;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();mn=Math.min(mn,a[i]);mx=Math.max(mx,a[i]);}int c=0;for(int x:a)if(x>mn&&x<mx)c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mn=1e9,mx=-1e9;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];mn=min(mn,a[i]);mx=max(mx,a[i]);}int c=0;for(int x:a)if(x>mn&&x<mx)c++;cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n,mn=1000000,mx=-1000000;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]<mn)mn=a[i];if(a[i]>mx)mx=a[i];}int c=0;for(int i=0;i<n;i++)if(a[i]>mn&&a[i]<mx)c++;printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-elements-with-strictly-smaller-and-greater-elements', title: 'Count Elements With Strictly Smaller and Greater Elements',
    description: 'Return the number of elements in nums that have both a strictly smaller element and a strictly greater element in nums.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: count.', constraints: '1 <= nums.length <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mn<x<mx', 'mn<=x<=mx'),
      java: rs.java.replace('x>mn&&x<mx', 'x>=mn&&x<=mx'),
      cpp: rs.cpp.replace('x>mn&&x<mx', 'x>=mn&&x<=mx'),
      c: rs.c.replace('a[i]>mn&&a[i]<mx', 'a[i]>=mn&&a[i]<=mx'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['7 and 11 are strictly between 2 and 15.', 'Both 3s are strictly between -3 and 90.'],
  }));
}

// 18. count-good-numbers
{
  const MOD = 1000000007n;
  const modPow = (b, e) => {
    let res = 1n, base = b % MOD, exp = e;
    while (exp > 0n) {
      if (exp & 1n) res = (res * base) % MOD;
      base = (base * base) % MOD;
      exp >>= 1n;
    }
    return res;
  };
  const solve = (n) => {
    const N = BigInt(n);
    const ev = (N + 1n) / 2n, od = N / 2n;
    return String((modPow(5n, ev) * modPow(4n, od)) % MOD);
  };
  const cases = [1, 4, 50, 2, 3, 1000000000000000];
  for (let i = 0; i < 14; i++) cases.push(5 + rnd(1000000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());M=10**9+7\nprint(pow(5,(n+1)//2,M)*pow(4,n//2,M)%M)\n`,
    java: `import java.util.*;\npublic class Solution{static long pw(long b,long e){long r=1,M=1000000007L;while(e>0){if((e&1)==1)r=r*b%M;b=b*b%M;e>>=1;}return r;}public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();System.out.println(pw(5,(n+1)/2)*pw(4,n/2)%1000000007L);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nlong long pw(long long b,long long e){long long r=1,M=1000000007LL;while(e){if(e&1)r=r*b%M;b=b*b%M;e>>=1;}return r;}\nint main(){long long n;if(!(cin>>n))return 0;cout<<pw(5,(n+1)/2)*pw(4,n/2)%1000000007LL<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long pw(long long b,long long e){long long r=1,M=1000000007LL;while(e){if(e&1)r=r*b%M;b=b*b%M;e>>=1;}return r;}\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;printf("%lld\\n",pw(5,(n+1)/2)*pw(4,n/2)%1000000007LL);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-good-numbers', title: 'Count Good Numbers',
    description: 'A digit string of length n is good if even-indexed digits are even (0,2,4,6,8) and odd-indexed digits are prime (2,3,5,7). Return the total number of good digit strings modulo 10^9 + 7.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer modulo 10^9 + 7.', constraints: '1 <= n <= 10^15',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('pow(4,n//2,M)', 'pow(5,n//2,M)'),
      java: rs.java.replace('pw(4,n/2)', 'pw(5,n/2)'),
      cpp: rs.cpp.replace('pw(4,n/2)', 'pw(5,n/2)'),
      c: rs.c.replace('pw(4,n/2)', 'pw(5,n/2)'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['5 choices for the 1 even index.', '5 * 4 * 5 * 4 = 400.'],
  }));
}

// 19. count-hills-and-valleys-in-an-array
{
  const solve = (a) => {
    const u = [a[0]];
    for (let i = 1; i < a.length; i++) if (a[i] !== a[i - 1]) u.push(a[i]);
    let ans = 0;
    for (let i = 1; i < u.length - 1; i++) {
      if ((u[i] > u[i - 1] && u[i] > u[i + 1]) || (u[i] < u[i - 1] && u[i] < u[i + 1])) ans++;
    }
    return String(ans);
  };
  const cases = [[2, 4, 1, 1, 6, 5], [6, 6, 5, 5, 4, 1], [1, 2, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nu=[]\nfor x in d[1:1+d[0]]:\n    if not u or u[-1]!=x:u.append(x)\nprint(sum(1 for i in range(1,len(u)-1) if (u[i]>u[i-1] and u[i]>u[i+1]) or (u[i]<u[i-1] and u[i]<u[i+1])))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();List<Integer>u=new ArrayList<>();for(int i=0;i<n;i++){int x=sc.nextInt();if(u.isEmpty()||u.get(u.size()-1)!=x)u.add(x);}int ans=0;for(int i=1;i<u.size()-1;i++){int a=u.get(i-1),b=u.get(i),c=u.get(i+1);if((b>a&&b>c)||(b<a&&b<c))ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>u;for(int i=0;i<n;i++){int x;cin>>x;if(u.empty()||u.back()!=x)u.push_back(x);}int ans=0;for(size_t i=1;i+1<u.size();i++)if((u[i]>u[i-1]&&u[i]>u[i+1])||(u[i]<u[i-1]&&u[i]<u[i+1]))ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint u[105];\nint main(void){int n,m=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(!m||u[m-1]!=x)u[m++]=x;}int ans=0;for(int i=1;i+1<m;i++)if((u[i]>u[i-1]&&u[i]>u[i+1])||(u[i]<u[i-1]&&u[i]<u[i+1]))ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-hills-and-valleys-in-an-array', title: 'Count Hills and Valleys in an Array',
    description: 'Return the number of hills and valleys in nums (counting plateaus as a single hill or valley).',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: count of hills and valleys.', constraints: '3 <= nums.length <= 100\n1 <= nums[i] <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('u[-1]!=x', 'True'),
      java: rs.java.replace('u.get(u.size()-1)!=x', 'true'),
      cpp: rs.cpp.replace('u.back()!=x', 'true'),
      c: rs.c.replace('u[m-1]!=x', '1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2 hills (4, 6) and 1 valley (1,1) -> 3.', 'Monotonic non-increasing -> 0.'],
  }));
}

// 20. count-integers-with-even-digit-sum
{
  const solve = (n) => {
    let c = 0;
    for (let x = 1; x <= n; x++) {
      let s = 0, t = x;
      while (t) { s += t % 10; t = Math.floor(t / 10); }
      if (s % 2 === 0) c++;
    }
    return String(c);
  };
  const cases = [4, 30, 1, 2, 1000];
  for (let i = 0; i < 15; i++) cases.push(3 + rnd(990));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nprint(sum(1 for x in range(1,n+1) if sum(map(int,str(x)))%2==0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),c=0;for(int x=1;x<=n;x++){int s=0,t=x;while(t>0){s+=t%10;t/=10;}if(s%2==0)c++;}System.out.println(c);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c=0;if(!(cin>>n))return 0;for(int x=1;x<=n;x++){int s=0,t=x;while(t){s+=t%10;t/=10;}if(s%2==0)c++;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c=0;if(scanf("%d",&n)!=1)return 0;for(int x=1;x<=n;x++){int s=0,t=x;while(t){s+=t%10;t/=10;}if(s%2==0)c++;}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-integers-with-even-digit-sum', title: 'Count Integers With Even Digit Sum',
    description: 'Given a positive integer num, return the number of positive integers <= num whose digit sums are even.',
    inputFormat: 'Single integer num.', outputFormat: 'Single integer: count.', constraints: '1 <= num <= 1000',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('%2==0', '%2==1'),
      java: rs.java.replace('s%2==0', 's%2==1'),
      cpp: rs.cpp.replace('s%2==0', 's%2==1'),
      c: rs.c.replace('s%2==0', 's%2==1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['2 and 4 have even digit sums.', '14 integers <= 30 have even digit sums.'],
  }));
}

// 21. count-largest-group
{
  const solve = (n) => {
    const g = Array(40).fill(0);
    for (let x = 1; x <= n; x++) {
      let s = 0, t = x;
      while (t) { s += t % 10; t = Math.floor(t / 10); }
      g[s]++;
    }
    const mx = Math.max(...g);
    return String(g.filter(v => v === mx).length);
  };
  const cases = [13, 2, 15, 24, 1, 10000];
  for (let i = 0; i < 14; i++) cases.push(3 + rnd(9000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());g=[0]*40\nfor x in range(1,n+1):g[sum(map(int,str(x)))]+=1\nmx=max(g)\nprint(sum(1 for v in g if v==mx))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=0,ans=0;int[]g=new int[40];for(int x=1;x<=n;x++){int s=0,t=x;while(t>0){s+=t%10;t/=10;}mx=Math.max(mx,++g[s]);}for(int v:g)if(v==mx)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mx=0,ans=0,g[40]={0};if(!(cin>>n))return 0;for(int x=1;x<=n;x++){int s=0,t=x;while(t){s+=t%10;t/=10;}mx=max(mx,++g[s]);}for(int v:g)if(v==mx)ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,mx=0,ans=0,g[40]={0};if(scanf("%d",&n)!=1)return 0;for(int x=1;x<=n;x++){int s=0,t=x;while(t){s+=t%10;t/=10;}if(++g[s]>mx)mx=g[s];}for(int i=0;i<40;i++)if(g[i]==mx)ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-largest-group', title: 'Count Largest Group',
    description: 'Group integers 1..n by their digit sum. Return the number of groups that have the largest size.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: number of largest groups.', constraints: '1 <= n <= 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sum(1 for v in g if v==mx)', 'mx'),
      java: rs.java.replace('ans++', 'ans=mx'),
      cpp: rs.cpp.replace('ans++', 'ans=mx'),
      c: rs.c.replace('ans++', 'ans=mx'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['4 groups have size 2.', '2 groups have size 1.'],
  }));
}

// 22. count-lattice-points-inside-a-circle
{
  const solve = (cs) => {
    const s = new Set();
    for (const [cx, cy, r] of cs) {
      for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) s.add(x * 1000 + y);
      }
    }
    return String(s.size);
  };
  const cases = [[[2, 2, 1]], [[2, 2, 2], [3, 4, 1]], [[5, 5, 2], [6, 6, 2]]];
  for (let i = 0; i < 17; i++) {
    const k = 1 + rnd(4);
    cases.push(Array.from({ length: k }, () => { const r = 1 + rnd(5); return [r + rnd(8), r + rnd(8), r]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nk=d[0];s=set()\nfor i in range(k):\n    cx,cy,r=d[2+3*i],d[3+3*i],d[4+3*i]\n    for x in range(cx-r,cx+r+1):\n        for y in range(cy-r,cy+r+1):\n            if (x-cx)**2+(y-cy)**2<=r*r:s.add((x,y))\nprint(len(s))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();sc.nextInt();boolean[][]g=new boolean[205][205];int ans=0;for(int i=0;i<k;i++){int cx=sc.nextInt(),cy=sc.nextInt(),r=sc.nextInt();for(int x=cx-r;x<=cx+r;x++)for(int y=cy-r;y<=cy+r;y++)if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r&&!g[x][y]){g[x][y]=true;ans++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nbool g[205][205];\nint main(){int k,c;if(!(cin>>k>>c))return 0;int ans=0;for(int i=0;i<k;i++){int cx,cy,r;cin>>cx>>cy>>r;for(int x=cx-r;x<=cx+r;x++)for(int y=cy-r;y<=cy+r;y++)if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r&&!g[x][y]){g[x][y]=1;ans++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar g[205][205];\nint main(void){int k,c;if(scanf("%d%d",&k,&c)!=2)return 0;int ans=0;for(int i=0;i<k;i++){int cx,cy,r;scanf("%d%d%d",&cx,&cy,&r);for(int x=cx-r;x<=cx+r;x++)for(int y=cy-r;y<=cy+r;y++)if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r&&!g[x][y]){g[x][y]=1;ans++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-lattice-points-inside-a-circle', title: 'Count Lattice Points Inside a Circle',
    description: 'Given circles[i] = [x_i, y_i, r_i], return the number of distinct integer lattice points inside or on the boundary of at least one circle.',
    inputFormat: 'Line 1: k 3. Next k lines: x y r.', outputFormat: 'Single integer: distinct lattice points.', constraints: '1 <= circles.length <= 200\n1 <= r_i <= min(x_i, y_i) <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=r*r', '<r*r'),
      java: rs.java.replace('<=r*r', '<r*r'),
      cpp: rs.cpp.replace('<=r*r', '<r*r'),
      c: rs.c.replace('<=r*r', '<r*r'),
    },
    pairs: cases, makeCase: (cs) => ({ input: `${cs.length} 3\n${cs.map(x => x.join(' ')).join('\n')}\n`, output: solve(cs) }),
    explanations: ['5 lattice points in unit circle at (2,2).', '16 distinct lattice points across both circles.'],
  }));
}

// 23. count-negative-numbers-in-a-sorted-matrix
{
  const solve = (g) => {
    let c = 0;
    for (const row of g) for (const x of row) if (x < 0) c++;
    return String(c);
  };
  const cases = [
    [[4, 3, 2, -1], [3, 2, 1, -1], [1, 1, -1, -2], [-1, -1, -2, -3]],
    [[3, 2], [1, 0]],
    [[-1]],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(6), n = 1 + rnd(6);
    const g = Array.from({ length: m }, (_, r) => Array.from({ length: n }, (__, c) => 5 - r - c));
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1]\nprint(sum(1 for x in d[2:2+m*n] if x<0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),c=0;for(int i=0;i<m*n;i++)if(sc.nextInt()<0)c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int m,n,c=0;if(!(cin>>m>>n))return 0;for(int i=0;i<m*n;i++){int x;cin>>x;if(x<0)c++;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int m,n,c=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m*n;i++){int x;scanf("%d",&x);if(x<0)c++;}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-negative-numbers-in-a-sorted-matrix', title: 'Count Negative Numbers in a Sorted Matrix',
    description: 'Given an m x n matrix sorted in non-increasing order both row-wise and column-wise, return the number of negative numbers.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer: count of negative numbers.', constraints: '1 <= m, n <= 100\n-100 <= grid[i][j] <= 100',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'],
    referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x<0', 'x<=0'),
      java: rs.java.replace('<0', '<=0'),
      cpp: rs.cpp.replace('x<0', 'x<=0'),
      c: rs.c.replace('x<0', 'x<=0'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['8 negative entries.', '0 negative entries.'],
  }));
}

// 24. count-number-of-distinct-integers-after-reverse-operations
{
  const solve = (a) => {
    const s = new Set();
    for (const x of a) {
      s.add(x);
      s.add(Number([...String(x)].reverse().join('')));
    }
    return String(s.size);
  };
  const cases = [[1, 13, 10, 12, 31], [2, 2, 2], [10, 100]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(200)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ns=set()\nfor x in d[1:1+d[0]]:s.add(x);s.add(int(str(x)[::-1]))\nprint(len(s))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();HashSet<Integer>s=new HashSet<>();for(int i=0;i<n;i++){int x=sc.nextInt();s.add(x);int r=0;while(x>0){r=r*10+x%10;x/=10;}s.add(r);}System.out.println(s.size());}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;unordered_set<int>s;for(int i=0;i<n;i++){int x;cin>>x;s.insert(x);int r=0;while(x){r=r*10+x%10;x/=10;}s.insert(r);}cout<<s.size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar seen[1000005];\nint main(void){int n,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(!seen[x]){seen[x]=1;ans++;}int r=0;while(x){r=r*10+x%10;x/=10;}if(!seen[r]){seen[r]=1;ans++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'count-number-of-distinct-integers-after-reverse-operations', title: 'Count Number of Distinct Integers After Reverse Operations',
    description: 'Append the digit-reversed value of each element of nums to nums, and return the number of distinct integers in the final array.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: distinct count.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s.add(int(str(x)[::-1]))', 'pass'),
      java: rs.java.replace('s.add(r);', ''),
      cpp: rs.cpp.replace('s.insert(r);', ''),
      c: rs.c.replace('if(!seen[r]){seen[r]=1;ans++;}', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Distinct integers are 1, 10, 12, 13, 21, 31 (6).', 'Only 2 exists (1).'],
  }));
}

// 25. convert-an-array-into-a-2d-array-with-conditions
{
  const solve = (a) => {
    const cnt = Array(205).fill(0);
    let mx = 0;
    for (const x of a) { cnt[x]++; if (cnt[x] > mx) mx = cnt[x]; }
    const rows = Array.from({ length: mx }, () => []);
    for (let v = 1; v < cnt.length; v++) {
      for (let r = 0; r < cnt[v]; r++) rows[r].push(v);
    }
    return rows.map(r => r.join(' ')).join('\n');
  };
  const cases = [[1, 3, 4, 1, 2, 3, 1], [1, 2, 3, 4], [2, 2, 2]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(15);
    cases.push(Array.from({ length: n }, () => 1 + rnd(n)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];cnt=[0]*205\nfor x in a:cnt[x]+=1\nmx=max(cnt)\nrows=[[] for _ in range(mx)]\nfor v in range(1,205):\n    for r in range(cnt[v]):rows[r].append(str(v))\nprint('\\n'.join(' '.join(r) for r in rows))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=0;int[]cnt=new int[205];for(int i=0;i<n;i++)mx=Math.max(mx,++cnt[sc.nextInt()]);StringBuilder sb=new StringBuilder();for(int r=0;r<mx;r++){boolean f=false;for(int v=1;v<205;v++)if(cnt[v]>r){if(f)sb.append(' ');sb.append(v);f=true;}if(r+1<mx)sb.append('\\n');}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mx=0,cnt[205]={0};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;mx=max(mx,++cnt[x]);}for(int r=0;r<mx;r++){bool f=0;for(int v=1;v<205;v++)if(cnt[v]>r){if(f)cout<<' ';cout<<v;f=1;}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,mx=0,cnt[205]={0};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(++cnt[x]>mx)mx=cnt[x];}for(int r=0;r<mx;r++){int f=0;for(int v=1;v<205;v++)if(cnt[v]>r){if(f)putchar(32);printf("%d",v);f=1;}putchar(10);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13C.push(buildBegSpec({
    slug: 'convert-an-array-into-a-2d-array-with-conditions', title: 'Convert an Array Into a 2D Array With Conditions',
    description: 'Partition nums into the minimum number of rows so each row has distinct elements, with each row sorted in ascending order and placed in the earliest possible row.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Minimum number of rows, one per line.', constraints: '1 <= nums.length <= 200\n1 <= nums[i] <= nums.length',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(cnt)', '1'),
      java: rs.java.replace('r<mx', 'r<1'),
      cpp: rs.cpp.replace('r<mx', 'r<1'),
      c: rs.c.replace('r<mx', 'r<1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Rows [1,2,3,4], [1,3], [1].', 'Single row [1,2,3,4].'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13C };
