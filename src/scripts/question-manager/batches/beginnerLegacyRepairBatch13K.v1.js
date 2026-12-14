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
    originReference: `batches/beginnerLegacyRepairBatch13K.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13K.v1.js#${slug}`,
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

let seed = 13112026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13K = [];

// 1. game-of-life
{
  const solve = (g) => {
    const m = g.length, n = g[0].length, out = Array.from({ length: m }, () => Array(n).fill(0));
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      let live = 0;
      for (let x = Math.max(0, i - 1); x <= Math.min(m - 1, i + 1); x++) {
        for (let y = Math.max(0, j - 1); y <= Math.min(n - 1, j + 1); y++) {
          if ((x !== i || y !== j) && g[x][y] === 1) live++;
        }
      }
      if (g[i][j] === 1 && (live === 2 || live === 3)) out[i][j] = 1;
      else if (g[i][j] === 0 && live === 3) out[i][j] = 1;
    }
    return out.map(r => r.join(' ')).join('\n');
  };
  const cases = [[[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]], [[1, 1], [1, 0]]];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nfor i in range(m):\n    row=[]\n    for j in range(n):\n        lv=sum(g[x][y] for x in range(max(0,i-1),min(m,i+2)) for y in range(max(0,j-1),min(n,j+2)) if (x,y)!=(i,j))\n        row.append(str(1 if (g[i][j]==1 and lv in (2,3)) or (g[i][j]==0 and lv==3) else 0))\n    print(' '.join(row))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n],o=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();for(int i=0;i<m;i++){StringBuilder sb=new StringBuilder();for(int j=0;j<n;j++){int lv=0;for(int x=Math.max(0,i-1);x<=Math.min(m-1,i+1);x++)for(int y=Math.max(0,j-1);y<=Math.min(n-1,j+1);y++)if((x!=i||y!=j)&&g[x][y]==1)lv++;o[i][j]=(g[i][j]==1&&(lv==2||lv==3))||(g[i][j]==0&&lv==3)?1:0;if(j>0)sb.append(' ');sb.append(o[i][j]);}System.out.println(sb);}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];for(int i=0;i<m;i++){for(int j=0;j<n;j++){int lv=0;for(int x=max(0,i-1);x<=min(m-1,i+1);x++)for(int y=max(0,j-1);y<=min(n-1,j+1);y++)if((x!=i||y!=j)&&g[x][y]==1)lv++;int v=(g[i][j]==1&&(lv==2||lv==3))||(g[i][j]==0&&lv==3);if(j)cout<<' ';cout<<v;}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint g[25][25];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);for(int i=0;i<m;i++){for(int j=0;j<n;j++){int lv=0;for(int x=i-1<0?0:i-1;x<=i+1&&x<m;x++)for(int y=j-1<0?0:j-1;y<=j+1&&y<n;y++)if((x!=i||y!=j)&&g[x][y]==1)lv++;int v=(g[i][j]==1&&(lv==2||lv==3))||(g[i][j]==0&&lv==3);if(j)putchar(32);printf("%d",v);}putchar(10);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'game-of-life', title: 'Game of Life',
    description: 'Compute the next state of Conway\'s Game of Life for an m x n binary board.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'm lines of n binary integers.', constraints: '1 <= m, n <= 25',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('lv==3', 'lv>=3'),
      java: rs.java.replace('lv==3', 'lv>=3'),
      cpp: rs.cpp.replace('lv==3', 'lv>=3'),
      c: rs.c.replace('lv==3', 'lv>=3'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Next generation of 4x3 board.', '2x2 board becomes all 1s.'],
  }));
}

// 2. get-maximum-in-generated-array
{
  const solve = (n) => {
    if (n === 0) return '0';
    const a = Array(n + 1).fill(0);
    a[1] = 1;
    let mx = 1;
    for (let i = 2; i <= n; i++) {
      a[i] = i % 2 === 0 ? a[i / 2] : a[(i - 1) / 2] + a[(i - 1) / 2 + 1];
      if (a[i] > mx) mx = a[i];
    }
    return String(mx);
  };
  const cases = [7, 2, 3, 0, 1, 100];
  for (let i = 0; i < 14; i++) cases.push(rnd(101));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nif n==0:print(0);sys.exit(0)\na=[0]*(n+1);a[1]=1\nfor i in range(2,n+1):a[i]=a[i//2] if i%2==0 else a[i//2]+a[i//2+1]\nprint(max(a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();if(n==0){System.out.println(0);return;}int[]a=new int[n+1];a[1]=1;int mx=1;for(int i=2;i<=n;i++){a[i]=(i%2==0)?a[i/2]:a[i/2]+a[i/2+1];mx=Math.max(mx,a[i]);}System.out.println(mx);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;if(n==0){cout<<0<<"\\n";return 0;}vector<int>a(n+1,0);a[1]=1;int mx=1;for(int i=2;i<=n;i++){a[i]=(i%2==0)?a[i/2]:a[i/2]+a[i/2+1];mx=max(mx,a[i]);}cout<<mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,a[105]={0,1};if(scanf("%d",&n)!=1)return 0;if(n==0){puts("0");return 0;}int mx=1;for(int i=2;i<=n;i++){a[i]=(i%2==0)?a[i/2]:a[i/2]+a[i/2+1];if(a[i]>mx)mx=a[i];}printf("%d\\n",mx);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'get-maximum-in-generated-array', title: 'Get Maximum in Generated Array',
    description: 'Return the maximum integer in the generated array nums[0..n] where nums[0]=0, nums[1]=1, nums[2i]=nums[i], nums[2i+1]=nums[i]+nums[i+1].',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '0 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(a)', 'a[-1]'),
      java: rs.java.replace('mx', 'a[n]'),
      cpp: rs.cpp.replace('cout<<mx', 'cout<<a[n]'),
      c: rs.c.replace('printf("%d\\n",mx)', 'printf("%d\\n",a[n])'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Max in [0,1,1,2,1,3,2,3] is 3.', 'Max in [0,1,1] is 1.'],
  }));
}

// 3. greatest-common-divisor-of-strings
{
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (a, b) => (a + b !== b + a ? 'NONE' : a.slice(0, gcd(a.length, b.length)));
  const cases = [['ABCABC', 'ABC'], ['ABABAB', 'ABAB'], ['LEET', 'CODE']];
  for (let i = 0; i < 17; i++) {
    const base = Array.from({ length: 1 + rnd(4) }, () => 'ABC'[rnd(3)]).join('');
    cases.push([base.repeat(1 + rnd(4)), base.repeat(1 + rnd(4))]);
  }
  const rs = {
    python: `import sys,math\na,b=sys.stdin.read().split()\nprint(a[:math.gcd(len(a),len(b))] if a+b==b+a else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next(),b=sc.next();System.out.println((a+b).equals(b+a)?a.substring(0,gcd(a.length(),b.length())):"NONE");}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <numeric>\nusing namespace std;\nint main(){string a,b;if(!(cin>>a>>b))return 0;cout<<(a+b==b+a?a.substr(0,gcd(a.size(),b.size())):"NONE")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar a[1005],b[1005],ab[2005],ba[2005];\nint gcd(int x,int y){return y==0?x:gcd(y,x%y);}\nint main(void){if(scanf("%1000s%1000s",a,b)!=2)return 0;strcpy(ab,a);strcat(ab,b);strcpy(ba,b);strcat(ba,a);if(strcmp(ab,ba)!=0)puts("NONE");else{int g=gcd(strlen(a),strlen(b));a[g]=0;puts(a);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'greatest-common-divisor-of-strings', title: 'Greatest Common Divisor of Strings',
    description: 'Return the largest string x that divides both str1 and str2, or NONE.',
    inputFormat: 'Line 1: str1. Line 2: str2.', outputFormat: 'String or NONE.', constraints: '1 <= str1.length, str2.length <= 1000',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('math.gcd(len(a),len(b))', '1'),
      java: rs.java.replace('gcd(a.length(),b.length())', '1'),
      cpp: rs.cpp.replace('gcd(a.size(),b.size())', '1'),
      c: rs.c.replace('gcd(strlen(a),strlen(b))', '1'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['ABC divides both.', 'AB divides both.'],
  }));
}

// 4. greatest-english-letter-in-upper-and-lower-case
{
  const solve = (s) => {
    const set = new Set(s);
    for (let c = 90; c >= 65; c--) {
      const U = String.fromCharCode(c), L = String.fromCharCode(c + 32);
      if (set.has(U) && set.has(L)) return U;
    }
    return 'NONE';
  };
  const cases = ['lEeTcOdE', 'arRAzFif', 'AbCdEfGhIjK'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 4 + rnd(15) }, () => 'abcdeABCDE'[rnd(10)]).join(''));
  const rs = {
    python: `import sys\ns=set(sys.stdin.read().strip())\nprint(next((chr(c) for c in range(90,64,-1) if chr(c) in s and chr(c+32) in s),'NONE'))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();boolean[]has=new boolean[128];for(char c:s.toCharArray())has[c]=true;for(char c='Z';c>='A';c--)if(has[c]&&has[c+32]){System.out.println(c);return;}System.out.println("NONE");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int has[128]={};for(char c:s)has[(int)c]=1;for(char c='Z';c>='A';c--)if(has[(int)c]&&has[c+32]){cout<<c<<"\\n";return 0;}cout<<"NONE\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[1005];\nint main(void){if(scanf("%1000s",s)!=1)return 0;int has[128]={};for(int i=0;s[i];i++)has[(int)s[i]]=1;for(char c='Z';c>='A';c--)if(has[(int)c]&&has[c+32]){putchar(c);putchar(10);return 0;}puts("NONE");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'greatest-english-letter-in-upper-and-lower-case', title: 'Greatest English Letter in Upper and Lower Case',
    description: 'Return the greatest uppercase English letter appearing in both upper and lower case in s, or NONE.',
    inputFormat: 'Single string s.', outputFormat: 'Single uppercase letter or NONE.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(90,64,-1)', 'range(65,91)'),
      java: rs.java.replace("char c='Z';c>='A';c--", "char c='A';c<='Z';c++"),
      cpp: rs.cpp.replace("char c='Z';c>='A';c--", "char c='A';c<='Z';c++"),
      c: rs.c.replace("char c='Z';c>='A';c--", "char c='A';c<='Z';c++"),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['E appears in both cases.', 'R appears in both cases.'],
  }));
}

// 5. grid-illumination
{
  const solve = (n, lamps, qs) => {
    const row = new Map(), col = new Map(), d1 = new Map(), d2 = new Map(), on = new Set();
    const add = (mp, k, v) => mp.set(k, (mp.get(k) || 0) + v);
    for (const [r, c] of lamps) {
      const key = `${r},${c}`;
      if (on.has(key)) continue;
      on.add(key);
      add(row, r, 1); add(col, c, 1); add(d1, r - c, 1); add(d2, r + c, 1);
    }
    const out = [];
    for (const [r, c] of qs) {
      out.push((row.get(r) || 0) > 0 || (col.get(c) || 0) > 0 || (d1.get(r - c) || 0) > 0 || (d2.get(r + c) || 0) > 0 ? 1 : 0);
      for (let x = r - 1; x <= r + 1; x++) for (let y = c - 1; y <= c + 1; y++) {
        const key = `${x},${y}`;
        if (on.has(key)) {
          on.delete(key);
          add(row, x, -1); add(col, y, -1); add(d1, x - y, -1); add(d2, x + y, -1);
        }
      }
    }
    return out.join(' ');
  };
  const cases = [
    [5, [[0, 0], [4, 4]], [[1, 1], [1, 0]]],
    [5, [[0, 0], [4, 4]], [[1, 1], [1, 1]]],
    [5, [[0, 0], [0, 4]], [[0, 4], [0, 1], [1, 4]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 4 + rnd(8), nl = 1 + rnd(5), nq = 2 + rnd(5);
    cases.push([n, Array.from({ length: nl }, () => [rnd(n), rnd(n)]), Array.from({ length: nq }, () => [rnd(n), rnd(n)])]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];p=3;on=set();r0=Counter();c0=Counter();d1=Counter();d2=Counter()\nfor _ in range(m):\n    r,c=d[p],d[p+1];p+=2\n    if (r,c) not in on:on.add((r,c));r0[r]+=1;c0[c]+=1;d1[r-c]+=1;d2[r+c]+=1\nq=d[p];p+=2;o=[]\nfor _ in range(q):\n    r,c=d[p],d[p+1];p+=2\n    o.append('1' if r0[r] or c0[c] or d1[r-c] or d2[r+c] else '0')\n    for x in (r-1,r,r+1):\n        for y in (c-1,c,c+1):\n            if (x,y) in on:on.remove((x,y));r0[x]-=1;c0[y]-=1;d1[x-y]-=1;d2[x+y]-=1\nprint(' '.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();int m=sc.nextInt();sc.nextInt();Map<Integer,Integer>rw=new HashMap<>(),cl=new HashMap<>(),d1=new HashMap<>(),d2=new HashMap<>();Set<Long>on=new HashSet<>();for(int i=0;i<m;i++){int r=sc.nextInt(),c=sc.nextInt();long k=((long)r<<32)|(c&0xffffffffL);if(on.add(k)){rw.merge(r,1,Integer::sum);cl.merge(c,1,Integer::sum);d1.merge(r-c,1,Integer::sum);d2.merge(r+c,1,Integer::sum);}}int q=sc.nextInt();sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int r=sc.nextInt(),c=sc.nextInt();int v=(rw.getOrDefault(r,0)>0||cl.getOrDefault(c,0)>0||d1.getOrDefault(r-c,0)>0||d2.getOrDefault(r+c,0)>0)?1:0;if(i>0)sb.append(' ');sb.append(v);for(int x=r-1;x<=r+1;x++)for(int y=c-1;y<=c+1;y++){long k=((long)x<<32)|(y&0xffffffffL);if(on.remove(k)){rw.merge(x,-1,Integer::sum);cl.merge(y,-1,Integer::sum);d1.merge(x-y,-1,Integer::sum);d2.merge(x+y,-1,Integer::sum);}}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <unordered_set>\nusing namespace std;\nint main(){long long n;int m,col;if(!(cin>>n>>m>>col))return 0;unordered_map<int,int>rw,cl,d1,d2;unordered_set<long long>on;for(int i=0;i<m;i++){int r,c;cin>>r>>c;long long k=((long long)r<<32)|(unsigned)c;if(on.insert(k).second){rw[r]++;cl[c]++;d1[r-c]++;d2[r+c]++;}}int q,cq;cin>>q>>cq;for(int i=0;i<q;i++){int r,c;cin>>r>>c;int v=(rw[r]>0||cl[c]>0||d1[r-c]>0||d2[r+c]>0);if(i)cout<<' ';cout<<v;for(int x=r-1;x<=r+1;x++)for(int y=c-1;y<=c+1;y++){long long k=((long long)x<<32)|(unsigned)y;if(on.erase(k)){rw[x]--;cl[y]--;d1[x-y]--;d2[x+y]--;}}}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint lr[20005],lc[20005],alive[20005];\nint main(void){long long n;int m,col;if(scanf("%lld%d%d",&n,&m,&col)!=3)return 0;int k=0;for(int i=0;i<m;i++){int r,c,dup=0;scanf("%d%d",&r,&c);for(int j=0;j<k;j++)if(lr[j]==r&&lc[j]==c){dup=1;break;}if(!dup){lr[k]=r;lc[k]=c;alive[k++]=1;}}int q,cq;scanf("%d%d",&q,&cq);for(int qi=0;qi<q;qi++){int r,c,v=0;scanf("%d%d",&r,&c);for(int j=0;j<k;j++)if(alive[j]&&(lr[j]==r||lc[j]==c||lr[j]-lc[j]==r-c||lr[j]+lc[j]==r+c)){v=1;break;}if(qi)putchar(32);printf("%d",v);for(int j=0;j<k;j++)if(alive[j]&&lr[j]>=r-1&&lr[j]<=r+1&&lc[j]>=c-1&&lc[j]<=c+1)alive[j]=0;}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'grid-illumination', title: 'Grid Illumination',
    description: 'For each query [r, c], output 1 if illuminated by any active lamp (row, col, or diagonal), else 0, then turn off lamps in the 3x3 neighborhood.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: lamps. Next: q 2. Next q lines: queries.', outputFormat: 'q space-separated 0/1s.', constraints: '1 <= n <= 10^9\n0 <= lamps.length, queries.length <= 2 * 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('d1[r-c] or d2[r+c]', '0'),
      java: rs.java.replace('||d1.getOrDefault(r-c,0)>0||d2.getOrDefault(r+c,0)>0', ''),
      cpp: rs.cpp.replace('||d1[r-c]>0||d2[r+c]>0', ''),
      c: rs.c.replace('||lr[j]-lc[j]==r-c||lr[j]+lc[j]==r+c', ''),
    },
    pairs: cases, makeCase: ([n, ls, qs]) => ({ input: `${n}\n${ls.length} 2\n${ls.map(x => x.join(' ')).join('\n')}\n${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, ls, qs) }),
    explanations: ['(1,1) is illuminated, (0,0) turns off, (1,0) is dark.', '(1,1) turns off (0,0), second (1,1) is still lit by (4,4).'],
  }));
}

// 6. h-index
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => y - x);
    let h = 0;
    for (let i = 0; i < s.length; i++) if (s[i] >= i + 1) h = i + 1;
    return String(h);
  };
  const cases = [[3, 0, 6, 1, 5], [1, 3, 1], [0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]],reverse=True);h=0\nfor i,x in enumerate(a):\n    if x>=i+1:h=i+1\nprint(h)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int h=0;for(int i=0;i<n;i++)if(a[n-1-i]>=i+1)h=i+1;System.out.println(h);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.rbegin(),a.rend());int h=0;for(int i=0;i<n;i++)if(a[i]>=i+1)h=i+1;cout<<h<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[5005];\nint cmp(const void*x,const void*y){return *(int*)y-*(int*)x;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int h=0;for(int i=0;i<n;i++)if(a[i]>=i+1)h=i+1;printf("%d\\n",h);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'h-index', title: 'H-Index',
    description: 'Return the researcher\'s h-index (maximum h such that h papers have >= h citations).',
    inputFormat: 'Line 1: n. Line 2: citations.', outputFormat: 'Single integer.', constraints: '1 <= n <= 5000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=i+1', '>i+1'),
      java: rs.java.replace('>=i+1', '>i+1'),
      cpp: rs.cpp.replace('>=i+1', '>i+1'),
      c: rs.c.replace('>=i+1', '>i+1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 papers with >=3 citations.', '1 paper with >=1 citation.'],
  }));
}

// 7. h-index-ii
{
  const solve = (a) => {
    const n = a.length;
    let l = 0, r = n - 1;
    while (l <= r) {
      const m = (l + r) >> 1;
      if (a[m] >= n - m) r = m - 1; else l = m + 1;
    }
    return String(n - l);
  };
  const cases = [[0, 1, 3, 5, 6], [1, 2, 100], [0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => rnd(10)).sort((x, y) => x - y));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];l,r=0,n-1\nwhile l<=r:\n    m=(l+r)//2\n    if a[m]>=n-m:r=m-1\n    else:l=m+1\nprint(n-l)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int l=0,r=n-1;while(l<=r){int m=(l+r)/2;if(a[m]>=n-m)r=m-1;else l=m+1;}System.out.println(n-l);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int l=0,r=n-1;while(l<=r){int m=(l+r)/2;if(a[m]>=n-m)r=m-1;else l=m+1;}cout<<n-l<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int l=0,r=n-1;while(l<=r){int m=(l+r)/2;if(a[m]>=n-m)r=m-1;else l=m+1;}printf("%d\\n",n-l);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'h-index-ii', title: 'H-Index II',
    description: 'Given sorted ascending citations, return the h-index in O(log n) time.',
    inputFormat: 'Line 1: n. Line 2: citations.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[m]>=n-m', 'a[m]>n-m'),
      java: rs.java.replace('a[m]>=n-m', 'a[m]>n-m'),
      cpp: rs.cpp.replace('a[m]>=n-m', 'a[m]>n-m'),
      c: rs.c.replace('a[m]>=n-m', 'a[m]>n-m'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['h-index is 3.', 'h-index is 2.'],
  }));
}

// 8. heaters
{
  const solve = (hs, hts) => {
    const a = [...hts].sort((x, y) => x - y);
    let ans = 0;
    for (const h of hs) {
      let l = 0, r = a.length - 1;
      while (l < r) {
        const m = (l + r) >> 1;
        if (a[m] < h) l = m + 1; else r = m;
      }
      let d = Math.abs(a[l] - h);
      if (l > 0) d = Math.min(d, Math.abs(a[l - 1] - h));
      ans = Math.max(ans, d);
    }
    return String(ans);
  };
  const cases = [[[1, 2, 3], [2]], [[1, 2, 3, 4], [1, 4]], [[1, 5], [2]]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(6) }, () => 1 + rnd(30)), Array.from({ length: 1 + rnd(4) }, () => 1 + rnd(30))]);
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];hs=d[1:1+n];hts=sorted(d[2+n:2+n+d[1+n]]);ans=0\nfor h in hs:\n    i=bisect.bisect_left(hts,h);cur=10**18\n    if i<len(hts):cur=min(cur,hts[i]-h)\n    if i>0:cur=min(cur,h-hts[i-1])\n    ans=max(ans,cur)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]hs=new int[n];for(int i=0;i<n;i++)hs[i]=sc.nextInt();int m=sc.nextInt();int[]hts=new int[m];for(int i=0;i<m;i++)hts[i]=sc.nextInt();Arrays.sort(hts);int ans=0;for(int h:hs){int l=0,r=m-1;while(l<r){int mid=(l+r)/2;if(hts[mid]<h)l=mid+1;else r=mid;}int d=Math.abs(hts[l]-h);if(l>0)d=Math.min(d,Math.abs(hts[l-1]-h));ans=Math.max(ans,d);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>hs(n);for(int i=0;i<n;i++)cin>>hs[i];cin>>m;vector<int>hts(m);for(int i=0;i<m;i++)cin>>hts[i];sort(hts.begin(),hts.end());int ans=0;for(int h:hs){auto it=lower_bound(hts.begin(),hts.end(),h);int d=2e9;if(it!=hts.end())d=min(d,*it-h);if(it!=hts.begin())d=min(d,h-*prev(it));ans=max(ans,d);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint hs[30005],hts[30005];\nint cmp(const void*a,const void*b){return *(int*)a-*(int*)b;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",hs+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",hts+i);qsort(hts,m,sizeof(int),cmp);int ans=0;for(int i=0;i<n;i++){int l=0,r=m-1;while(l<r){int mid=(l+r)/2;if(hts[mid]<hs[i])l=mid+1;else r=mid;}int d=abs(hts[l]-hs[i]);if(l>0&&abs(hts[l-1]-hs[i])<d)d=abs(hts[l-1]-hs[i]);if(d>ans)ans=d;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'heaters', title: 'Heaters',
    description: 'Return the minimum radius standard of heaters so all houses are warmed.',
    inputFormat: 'Line 1: n. Line 2: houses. Line 3: m. Line 4: heaters.', outputFormat: 'Single integer.', constraints: '1 <= houses.length, heaters.length <= 3 * 10^4',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if i>0:', 'if False:'),
      java: rs.java.replace('if(l>0)', 'if(false)'),
      cpp: rs.cpp.replace('if(it!=hts.begin())', 'if(false)'),
      c: rs.c.replace('if(l>0&&', 'if(0&&'),
    },
    pairs: cases, makeCase: ([hs, hts]) => ({ input: `${hs.length}\n${hs.join(' ')}\n${hts.length}\n${hts.join(' ')}\n`, output: solve(hs, hts) }),
    explanations: ['Radius 1 covers 1, 2, 3 from 2.', 'Radius 1 covers 1..4 from 1 and 4.'],
  }));
}

// 9. height-checker
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let c = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== s[i]) c++;
    return String(c);
  };
  const cases = [[1, 1, 4, 2, 1, 3], [5, 1, 2, 3, 4], [1, 2, 3, 4, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];s=sorted(a)\nprint(sum(x!=y for x,y in zip(a,s)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],s=new int[n];for(int i=0;i<n;i++)a[i]=s[i]=sc.nextInt();Arrays.sort(s);int c=0;for(int i=0;i<n;i++)if(a[i]!=s[i])c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];auto s=a;sort(s.begin(),s.end());int c=0;for(int i=0;i<n;i++)if(a[i]!=s[i])c++;cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[105],s[105];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);s[i]=a[i];}qsort(s,n,sizeof(int),cmp);int c=0;for(int i=0;i<n;i++)if(a[i]!=s[i])c++;printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'height-checker', title: 'Height Checker',
    description: 'Return the number of indices where heights[i] != expected[i] (sorted heights).',
    inputFormat: 'Line 1: n. Line 2: heights.', outputFormat: 'Single integer.', constraints: '1 <= heights.length <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x!=y', 'x==y'),
      java: rs.java.replace('a[i]!=s[i]', 'a[i]==s[i]'),
      cpp: rs.cpp.replace('a[i]!=s[i]', 'a[i]==s[i]'),
      c: rs.c.replace('a[i]!=s[i]', 'a[i]==s[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 indices differ.', 'All 5 indices differ.'],
  }));
}

// 10. hexspeak
{
  const solve = (s) => {
    const h = BigInt(s).toString(16).toUpperCase().replace(/0/g, 'O').replace(/1/g, 'I');
    return /^[ABCDEFIO]+$/.test(h) ? h : 'ERROR';
  };
  const cases = ['257', '3', '747823223228', '16', '2748'];
  for (let i = 0; i < 15; i++) cases.push(String(1 + rnd(100000)));
  const rs = {
    python: `import sys\nh=hex(int(sys.stdin.read().strip()))[2:].upper().replace('0','O').replace('1','I')\nprint(h if all(c in 'ABCDEFIO' for c in h) else 'ERROR')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String h=Long.toHexString(Long.parseLong(sc.next())).toUpperCase().replace('0','O').replace('1','I');for(char c:h.toCharArray())if("ABCDEFIO".indexOf(c)<0){System.out.println("ERROR");return;}System.out.println(h);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){unsigned long long n;if(!(cin>>n))return 0;string h;while(n){int d=n&15;char c=d<10?(d==0?'O':(d==1?'I':'0'+d)):('A'+d-10);if(c>='2'&&c<='9'){cout<<"ERROR\\n";return 0;}h.push_back(c);n>>=4;}reverse(h.begin(),h.end());cout<<h<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){unsigned long long n;if(scanf("%llu",&n)!=1)return 0;char b[32];int k=0;while(n){int d=n&15;char c=d<10?(d==0?'O':(d==1?'I':'0'+d)):('A'+d-10);if(c>='2'&&c<='9'){puts("ERROR");return 0;}b[k++]=c;n>>=4;}for(int i=k-1;i>=0;i--)putchar(b[i]);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'hexspeak', title: 'Hexspeak',
    description: 'Convert decimal string num to uppercase hex, replace 0->O and 1->I, and return it if only {A,B,C,D,E,F,I,O} appear, else ERROR.',
    inputFormat: 'Decimal string num.', outputFormat: 'Hexspeak string or ERROR.', constraints: '1 <= num <= 10^12',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("replace('0','O')", "replace('0','0')"),
      java: rs.java.replace("replace('0','O')", "replace('0','0')"),
      cpp: rs.cpp.replace("d==0?'O'", "d==0?'0'"),
      c: rs.c.replace("d==0?'O'", "d==0?'0'"),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['257 = 101_16 -> IOI.', '3 = 3_16 -> ERROR.'],
  }));
}

// 11. high-access-employees
{
  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(2));
  const solve = (ats) => {
    const mp = new Map();
    for (const [name, t] of ats) {
      if (!mp.has(name)) mp.set(name, []);
      mp.get(name).push(toMin(t));
    }
    const out = [];
    for (const [name, ts] of [...mp.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))) {
      ts.sort((x, y) => x - y);
      for (let i = 0; i + 2 < ts.length; i++) if (ts[i + 2] - ts[i] < 60) { out.push(name); break; }
    }
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [
    [['a', '0549'], ['b', '0457'], ['a', '0532'], ['a', '0621'], ['b', '0540']],
    [['d', '0002'], ['c', '0808'], ['c', '0829'], ['e', '0215'], ['d', '1508'], ['d', '1444'], ['d', '1410'], ['c', '0809']],
    [['cd', '1025'], ['ab', '1025'], ['cd', '1046'], ['cd', '1055'], ['ab', '1124'], ['ab', '1120']],
    [['x', '0800'], ['x', '0830'], ['x', '0900']],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 3 + rnd(7), ats = [];
    for (let j = 0; j < m; j++) {
      const nm = ['alice', 'bob', 'carol'][rnd(3)];
      const hh = String(rnd(3) + 8).padStart(2, '0'), mm = String(rnd(60)).padStart(2, '0');
      ats.push([nm, hh + mm]);
    }
    cases.push(ats);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\nm=int(d[0]);mp={}\nfor i in range(m):nm,t=d[2+2*i],d[3+2*i];mp.setdefault(nm,[]).append(int(t[:2])*60+int(t[2:]))\no=[]\nfor nm in sorted(mp):\n    ts=sorted(mp[nm])\n    if any(ts[i+2]-ts[i]<60 for i in range(len(ts)-2)):o.append(nm)\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();sc.nextInt();TreeMap<String,List<Integer>>mp=new TreeMap<>();for(int i=0;i<m;i++){String nm=sc.next(),t=sc.next();int mn=Integer.parseInt(t.substring(0,2))*60+Integer.parseInt(t.substring(2));mp.computeIfAbsent(nm,x->new ArrayList<>()).add(mn);}StringBuilder sb=new StringBuilder();for(var e:mp.entrySet()){var ts=e.getValue();Collections.sort(ts);for(int i=0;i+2<ts.size();i++)if(ts.get(i+2)-ts.get(i)<60){if(sb.length()>0)sb.append(' ');sb.append(e.getKey());break;}}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <algorithm>\nusing namespace std;\nint main(){int m,c;if(!(cin>>m>>c))return 0;map<string,vector<int>>mp;for(int i=0;i<m;i++){string nm,t;cin>>nm>>t;mp[nm].push_back(stoi(t.substr(0,2))*60+stoi(t.substr(2)));}int f=0;for(auto&p:mp){auto&ts=p.second;sort(ts.begin(),ts.end());for(int i=0;i+2<(int)ts.size();i++)if(ts[i+2]-ts[i]<60){if(f)cout<<' ';cout<<p.first;f=1;break;}}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\ntypedef struct{char nm[16];int t;}E;\nE es[105];\nint cmp(const void*a,const void*b){const E*x=a,*y=b;int c=strcmp(x->nm,y->nm);return c?c:x->t-y->t;}\nint main(void){int m,c;if(scanf("%d%d",&m,&c)!=2)return 0;for(int i=0;i<m;i++){char t[8];scanf("%15s%7s",es[i].nm,t);es[i].t=((t[0]-'0')*10+(t[1]-'0'))*60+((t[2]-'0')*10+(t[3]-'0'));}qsort(es,m,sizeof(E),cmp);int f=0;for(int i=0;i<m;){int j=i,ok=0;while(j<m&&strcmp(es[j].nm,es[i].nm)==0)j++;for(int k=i;k+2<j;k++)if(es[k+2].t-es[k].t<60)ok=1;if(ok){if(f)putchar(32);printf("%s",es[i].nm);f=1;}i=j;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'high-access-employees', title: 'High-Access Employees',
    description: 'Return sorted names of employees with >= 3 accesses strictly within any 60-minute window, or NONE.',
    inputFormat: 'Line 1: m 2. Next m lines: name HHMM.', outputFormat: 'Space-separated names or NONE.', constraints: '1 <= m <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<60', '<=60'),
      java: rs.java.replace('<60', '<=60'),
      cpp: rs.cpp.replace('<60', '<=60'),
      c: rs.c.replace('<60', '<=60'),
    },
    pairs: cases, makeCase: (ats) => ({ input: `${ats.length} 2\n${ats.map(x => x.join(' ')).join('\n')}\n`, output: solve(ats) }),
    explanations: ['a has 3 accesses within 52 mins.', 'c and d are high-access.'],
  }));
}

// 12. how-many-numbers-are-smaller-than-the-current-number
{
  const solve = (a) => a.map(x => a.filter(y => y < x).length).join(' ');
  const cases = [[8, 1, 2, 2, 3], [6, 5, 4, 8], [7, 7, 7, 7]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(' '.join(str(sum(y<x for y in a)) for x in a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){int c=0;for(int j=0;j<n;j++)if(a[j]<a[i])c++;if(i>0)sb.append(' ');sb.append(c);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<n;i++){int c=0;for(int j=0;j<n;j++)if(a[j]<a[i])c++;if(i)cout<<' ';cout<<c;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[505];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<n;i++){int c=0;for(int j=0;j<n;j++)if(a[j]<a[i])c++;if(i)putchar(32);printf("%d",c);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'how-many-numbers-are-smaller-than-the-current-number', title: 'How Many Numbers Are Smaller Than the Current Number',
    description: 'For each nums[i], count how many elements in nums are strictly smaller than it.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '2 <= nums.length <= 500',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('y<x', 'y<=x'),
      java: rs.java.replace('a[j]<a[i]', 'a[j]<=a[i]'),
      cpp: rs.cpp.replace('a[j]<a[i]', 'a[j]<=a[i]'),
      c: rs.c.replace('a[j]<a[i]', 'a[j]<=a[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[4, 0, 1, 1, 3].', '[2, 1, 0, 3].'],
  }));
}

// 13. image-overlap
{
  const solve = (a, b) => {
    const n = a.length, A = [], B = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (a[i][j]) A.push([i, j]);
      if (b[i][j]) B.push([i, j]);
    }
    const mp = new Map();
    let best = 0;
    for (const [r1, c1] of A) for (const [r2, c2] of B) {
      const k = `${r1 - r2},${c1 - c2}`;
      const v = (mp.get(k) || 0) + 1;
      mp.set(k, v);
      if (v > best) best = v;
    }
    return String(best);
  };
  const cases = [
    [[[1, 1, 0], [0, 1, 0], [0, 1, 0]], [[0, 0, 0], [0, 1, 1], [0, 0, 1]]],
    [[[1]], [[1]]],
    [[[0]], [[0]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(4);
    cases.push([Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(2))), Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(2)))]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=[d[2+i*n:2+(i+1)*n] for i in range(n)];p=2+n*n+2;b=[d[p+i*n:p+(i+1)*n] for i in range(n)]\nA=[(i,j) for i in range(n) for j in range(n) if a[i][j]]\nB=[(i,j) for i in range(n) for j in range(n) if b[i][j]]\nc=Counter((r1-r2,c1-c2) for r1,c1 in A for r2,c2 in B)\nprint(max(c.values(),default=0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();List<int[]>A=new ArrayList<>(),B=new ArrayList<>();for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(sc.nextInt()==1)A.add(new int[]{i,j});sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(sc.nextInt()==1)B.add(new int[]{i,j});Map<Integer,Integer>mp=new HashMap<>();int best=0;for(var p:A)for(var q:B)best=Math.max(best,mp.merge((p[0]-q[0])*100+(p[1]-q[1]),1,Integer::sum));System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<pair<int,int>>A,B;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;cin>>x;if(x)A.push_back({i,j});}cin>>n>>m;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;cin>>x;if(x)B.push_back({i,j});}unordered_map<int,int>mp;int best=0;for(auto&p:A)for(auto&q:B)best=max(best,++mp[(p.first-q.first)*100+(p.second-q.second)]);cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint ar[905],ac[905],br[905],bc[905],cnt[4005];\nint main(void){int n,m,na=0,nb=0;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;scanf("%d",&x);if(x){ar[na]=i;ac[na++]=j;}}scanf("%d%d",&n,&m);for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;scanf("%d",&x);if(x){br[nb]=i;bc[nb++]=j;}}int best=0;for(int i=0;i<na;i++)for(int j=0;j<nb;j++){int k=(ar[i]-br[j]+30)*65+(ac[i]-bc[j]+30);if(++cnt[k]>best)best=cnt[k];}printf("%d\\n",best);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'image-overlap', title: 'Image Overlap',
    description: 'Translate binary n x n matrix img1 in any direction to maximize overlapping 1s with img2.',
    inputFormat: 'Line 1: n n. Next n lines: img1. Next: n n. Next n lines: img2.', outputFormat: 'Single integer.', constraints: '1 <= n <= 30',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(c.values(),default=0)', 'c.get((0,0),0)'),
      java: rs.java.replace('best=Math.max(best,mp.merge((p[0]-q[0])*100+(p[1]-q[1]),1,Integer::sum));', 'if(p[0]==q[0]&&p[1]==q[1])best++;'),
      cpp: rs.cpp.replace('best=max(best,++mp[(p.first-q.first)*100+(p.second-q.second)]);', 'if(p.first==q.first&&p.second==q.second)best++;'),
      c: rs.c.replace('if(++cnt[k]>best)best=cnt[k];', 'if(ar[i]==br[j]&&ac[i]==bc[j])best++;'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length} ${a.length}\n${a.map(r => r.join(' ')).join('\n')}\n${b.length} ${b.length}\n${b.map(r => r.join(' ')).join('\n')}\n`, output: solve(a, b) }),
    explanations: ['Shift right 1 and down 1 -> 3 overlapping 1s.', 'Single 1 overlaps -> 1.'],
  }));
}

// 14. image-smoother
{
  const solve = (g) => {
    const m = g.length, n = g[0].length, out = Array.from({ length: m }, () => Array(n).fill(0));
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      let s = 0, c = 0;
      for (let x = Math.max(0, i - 1); x <= Math.min(m - 1, i + 1); x++) {
        for (let y = Math.max(0, j - 1); y <= Math.min(n - 1, j + 1); y++) { s += g[x][y]; c++; }
      }
      out[i][j] = Math.floor(s / c);
    }
    return out.map(r => r.join(' ')).join('\n');
  };
  const cases = [[[1, 1, 1], [1, 0, 1], [1, 1, 1]], [[100, 200, 100], [200, 50, 200], [100, 200, 100]]];
  for (let i = 0; i < 18; i++) {
    const m = 1 + rnd(5), n = 1 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(256))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nfor i in range(m):\n    row=[]\n    for j in range(n):\n        vs=[g[x][y] for x in range(max(0,i-1),min(m,i+2)) for y in range(max(0,j-1),min(n,j+2))]\n        row.append(str(sum(vs)//len(vs)))\n    print(' '.join(row))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();for(int i=0;i<m;i++){StringBuilder sb=new StringBuilder();for(int j=0;j<n;j++){int s=0,c=0;for(int x=Math.max(0,i-1);x<=Math.min(m-1,i+1);x++)for(int y=Math.max(0,j-1);y<=Math.min(n-1,j+1);y++){s+=g[x][y];c++;}if(j>0)sb.append(' ');sb.append(s/c);}System.out.println(sb);}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];for(int i=0;i<m;i++){for(int j=0;j<n;j++){int s=0,c=0;for(int x=max(0,i-1);x<=min(m-1,i+1);x++)for(int y=max(0,j-1);y<=min(n-1,j+1);y++){s+=g[x][y];c++;}if(j)cout<<' ';cout<<s/c;}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint g[205][205];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);for(int i=0;i<m;i++){for(int j=0;j<n;j++){int s=0,c=0;for(int x=i-1<0?0:i-1;x<=i+1&&x<m;x++)for(int y=j-1<0?0:j-1;y<=j+1&&y<n;y++){s+=g[x][y];c++;}if(j)putchar(32);printf("%d",s/c);}putchar(10);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'image-smoother', title: 'Image Smoother',
    description: 'Apply a 3x3 floor-average smoothing filter to every cell of m x n matrix img.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'm lines of n integers.', constraints: '1 <= m, n <= 200',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('//len(vs)', '//9'),
      java: rs.java.replace('s/c', 's/9'),
      cpp: rs.cpp.replace('s/c', 's/9'),
      c: rs.c.replace('s/c', 's/9'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['All cells round down to 0.', '3x3 averages rounded down.'],
  }));
}

// 15. increasing-decreasing-string
{
  const solve = (s) => {
    const cnt = Array(26).fill(0);
    for (const c of s) cnt[c.charCodeAt(0) - 97]++;
    let out = '';
    while (out.length < s.length) {
      for (let i = 0; i < 26; i++) if (cnt[i] > 0) { out += String.fromCharCode(97 + i); cnt[i]--; }
      for (let i = 25; i >= 0; i--) if (cnt[i] > 0) { out += String.fromCharCode(97 + i); cnt[i]--; }
    }
    return out;
  };
  const cases = ['aaaabbbbcccc', 'rat', 'leetcode'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 'abcde'[rnd(5)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();c=[0]*26\nfor ch in s:c[ord(ch)-97]+=1\no=[]\nwhile len(o)<len(s):\n    for i in range(26):\n        if c[i]:o.append(chr(97+i));c[i]-=1\n    for i in range(25,-1,-1):\n        if c[i]:o.append(chr(97+i));c[i]-=1\nprint(''.join(o))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]c=new int[26];for(char ch:s.toCharArray())c[ch-'a']++;StringBuilder sb=new StringBuilder();while(sb.length()<s.length()){for(int i=0;i<26;i++)if(c[i]-->0)sb.append((char)('a'+i));for(int i=25;i>=0;i--)if(c[i]-->0)sb.append((char)('a'+i));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,o;if(!(cin>>s))return 0;int c[26]={};for(char ch:s)c[ch-'a']++;while(o.size()<s.size()){for(int i=0;i<26;i++)if(c[i]>0){o.push_back('a'+i);c[i]--;}for(int i=25;i>=0;i--)if(c[i]>0){o.push_back('a'+i);c[i]--;}}cout<<o<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[505];if(scanf("%500s",s)!=1)return 0;int n=strlen(s),c[26]={},k=0;for(int i=0;i<n;i++)c[s[i]-'a']++;while(k<n){for(int i=0;i<26;i++)if(c[i]>0){putchar('a'+i);c[i]--;k++;}for(int i=25;i>=0;i--)if(c[i]>0){putchar('a'+i);c[i]--;k++;}}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'increasing-decreasing-string', title: 'Increasing Decreasing String',
    description: 'Repeatedly append the smallest increasing pass then largest decreasing pass of remaining letters of s.',
    inputFormat: 'Single string s.', outputFormat: 'Reordered string.', constraints: '1 <= s.length <= 500',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(25,-1,-1)', 'range(26)'),
      java: rs.java.replace('i=25;i>=0;i--', 'i=0;i<26;i++'),
      cpp: rs.cpp.replace('i=25;i>=0;i--', 'i=0;i<26;i++'),
      c: rs.c.replace('i=25;i>=0;i--', 'i=0;i<26;i++'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['abccbaabccba.', 'art.'],
  }));
}

// 16. incremental-memory-leak
{
  const solve = (m1, m2) => {
    let t = 1;
    while (Math.max(m1, m2) >= t) {
      if (m1 >= m2) m1 -= t; else m2 -= t;
      t++;
    }
    return `${t} ${m1} ${m2}`;
  };
  const cases = [[2, 2], [8, 11], [0, 0]];
  for (let i = 0; i < 17; i++) cases.push([rnd(500), rnd(500)]);
  const rs = {
    python: `import sys\nm1,m2=map(int,sys.stdin.read().split());t=1\nwhile max(m1,m2)>=t:\n    if m1>=m2:m1-=t\n    else:m2-=t\n    t+=1\nprint(t,m1,m2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long m1=sc.nextLong(),m2=sc.nextLong(),t=1;while(Math.max(m1,m2)>=t){if(m1>=m2)m1-=t;else m2-=t;t++;}System.out.println(t+" "+m1+" "+m2);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){long long m1,m2,t=1;if(!(cin>>m1>>m2))return 0;while(max(m1,m2)>=t){if(m1>=m2)m1-=t;else m2-=t;t++;}cout<<t<<' '<<m1<<' '<<m2<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long m1,m2,t=1;if(scanf("%lld%lld",&m1,&m2)!=2)return 0;while((m1>m2?m1:m2)>=t){if(m1>=m2)m1-=t;else m2-=t;t++;}printf("%lld %lld %lld\\n",t,m1,m2);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'incremental-memory-leak', title: 'Incremental Memory Leak',
    description: 'At second i, allocate i bits to the stick with more free memory (tie: stick 1) until neither has i bits. Return [crashTime, m1, m2].',
    inputFormat: 'Line 1: memory1. Line 2: memory2.', outputFormat: 'Three space-separated integers.', constraints: '0 <= memory1, memory2 <= 2^31 - 1',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('m1>=m2:', 'm1>m2:'),
      java: rs.java.replace('m1>=m2)', 'm1>m2)'),
      cpp: rs.cpp.replace('m1>=m2)', 'm1>m2)'),
      c: rs.c.replace('m1>=m2)', 'm1>m2)'),
    },
    pairs: cases, makeCase: ([m1, m2]) => ({ input: `${m1}\n${m2}\n`, output: solve(m1, m2) }),
    explanations: ['Crash at t=3 with 1, 0 remaining.', 'Crash at t=6 with 0, 4 remaining.'],
  }));
}

// 17. intersection-of-multiple-arrays
{
  const solve = (arrs) => {
    const cnt = Array(1001).fill(0);
    for (const a of arrs) for (const x of a) cnt[x]++;
    const out = [];
    for (let i = 1; i <= 1000; i++) if (cnt[i] === arrs.length) out.push(i);
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[[3, 1, 2, 4, 5], [1, 2, 3, 4], [3, 4, 5, 6]], [[1, 2, 3], [4, 5, 6]]];
  for (let i = 0; i < 18; i++) {
    const k = 2 + rnd(3), arrs = [];
    for (let j = 0; j < k; j++) {
      const s = new Set();
      while (s.size < 3 + rnd(4)) s.add(1 + rnd(8));
      arrs.push([...s]);
    }
    cases.push(arrs);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nk=d[0];p=1;c={}\nfor _ in range(k):\n    m=d[p];p+=1\n    for x in d[p:p+m]:c[x]=c.get(x,0)+1\n    p+=m\no=sorted(x for x,v in c.items() if v==k)\nprint(' '.join(map(str,o)) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();int[]c=new int[1005];for(int i=0;i<k;i++){int m=sc.nextInt();for(int j=0;j<m;j++)c[sc.nextInt()]++;}StringBuilder sb=new StringBuilder();for(int i=1;i<=1000;i++)if(c[i]==k){if(sb.length()>0)sb.append(' ');sb.append(i);}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int k,c[1005]={};if(!(cin>>k))return 0;for(int i=0;i<k;i++){int m;cin>>m;for(int j=0;j<m;j++){int x;cin>>x;c[x]++;}}int f=0;for(int i=1;i<=1000;i++)if(c[i]==k){if(f)cout<<' ';cout<<i;f=1;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int k,c[1005]={};if(scanf("%d",&k)!=1)return 0;for(int i=0;i<k;i++){int m;scanf("%d",&m);for(int j=0;j<m;j++){int x;scanf("%d",&x);c[x]++;}}int f=0;for(int i=1;i<=1000;i++)if(c[i]==k){if(f)putchar(32);printf("%d",i);f=1;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'intersection-of-multiple-arrays', title: 'Intersection of Multiple Arrays',
    description: 'Return sorted integers present in every array of nums, or NONE.',
    inputFormat: 'Line 1: k. Next k blocks: line with m_i, then m_i integers.', outputFormat: 'Space-separated integers or NONE.', constraints: '1 <= k <= 1000\n1 <= nums[i][j] <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v==k', 'v>=1'),
      java: rs.java.replace('c[i]==k', 'c[i]>=1'),
      cpp: rs.cpp.replace('c[i]==k', 'c[i]>=1'),
      c: rs.c.replace('c[i]==k', 'c[i]>=1'),
    },
    pairs: cases, makeCase: (arrs) => ({ input: `${arrs.length}\n${arrs.map(a => `${a.length}\n${a.join(' ')}`).join('\n')}\n`, output: solve(arrs) }),
    explanations: ['3 and 4 appear in all 3 arrays.', 'No common integer -> NONE.'],
  }));
}

// 18. intersection-of-three-sorted-arrays
{
  const solve = (a, b, c) => {
    const sb = new Set(b), sc = new Set(c), out = a.filter(x => sb.has(x) && sc.has(x));
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[[1, 2, 3, 4, 5], [1, 2, 5, 7, 9], [1, 3, 4, 5, 8]], [[1, 2, 3], [4, 5, 6], [7, 8, 9]]];
  for (let i = 0; i < 18; i++) {
    const mk = () => { const s = new Set(); while (s.size < 4 + rnd(4)) s.add(1 + rnd(10)); return [...s].sort((x, y) => x - y); };
    cases.push([mk(), mk(), mk()]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn1=d[0];a=d[1:1+n1];n2=d[1+n1];b=set(d[2+n1:2+n1+n2]);n3=d[2+n1+n2];c=set(d[3+n1+n2:3+n1+n2+n3])\no=[str(x) for x in a if x in b and x in c]\nprint(' '.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n1=sc.nextInt();int[]a=new int[n1];for(int i=0;i<n1;i++)a[i]=sc.nextInt();int n2=sc.nextInt();Set<Integer>b=new HashSet<>();for(int i=0;i<n2;i++)b.add(sc.nextInt());int n3=sc.nextInt();Set<Integer>c=new HashSet<>();for(int i=0;i<n3;i++)c.add(sc.nextInt());StringBuilder sb=new StringBuilder();for(int x:a)if(b.contains(x)&&c.contains(x)){if(sb.length()>0)sb.append(' ');sb.append(x);}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){int n1,n2,n3;if(!(cin>>n1))return 0;vector<int>a(n1);for(int i=0;i<n1;i++)cin>>a[i];cin>>n2;unordered_set<int>b,c;for(int i=0;i<n2;i++){int x;cin>>x;b.insert(x);}cin>>n3;for(int i=0;i<n3;i++){int x;cin>>x;c.insert(x);}int f=0;for(int x:a)if(b.count(x)&&c.count(x)){if(f)cout<<' ';cout<<x;f=1;}if(!f)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],b[1005],c[1005];\nint main(void){int n1,n2,n3;if(scanf("%d",&n1)!=1)return 0;for(int i=0;i<n1;i++)scanf("%d",a+i);scanf("%d",&n2);for(int i=0;i<n2;i++)scanf("%d",b+i);scanf("%d",&n3);for(int i=0;i<n3;i++)scanf("%d",c+i);int i=0,j=0,k=0,f=0;while(i<n1&&j<n2&&k<n3){if(a[i]==b[j]&&b[j]==c[k]){if(f)putchar(32);printf("%d",a[i]);f=1;i++;j++;k++;}else if(a[i]<b[j])i++;else if(b[j]<c[k])j++;else k++;}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'intersection-of-three-sorted-arrays', title: 'Intersection of Three Sorted Arrays',
    description: 'Return sorted integers appearing in all three strictly increasing arrays, or NONE.',
    inputFormat: '6 lines: n1, arr1, n2, arr2, n3, arr3.', outputFormat: 'Space-separated integers or NONE.', constraints: '1 <= length <= 1000',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and x in c', ''),
      java: rs.java.replace('&&c.contains(x)', ''),
      cpp: rs.cpp.replace('&&c.count(x)', ''),
      c: rs.c.replace('&&b[j]==c[k]', ''),
    },
    pairs: cases, makeCase: ([a, b, c]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n${c.length}\n${c.join(' ')}\n`, output: solve(a, b, c) }),
    explanations: ['1 and 5 appear in all three.', 'No common integer -> NONE.'],
  }));
}

// 19. intersection-of-two-arrays-ii
{
  const solve = (a, b) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    const out = [];
    for (const x of b) if ((mp.get(x) || 0) > 0) { out.push(x); mp.set(x, mp.get(x) - 1); }
    out.sort((x, y) => x - y);
    return out.length ? out.join(' ') : 'NONE';
  };
  const cases = [[[1, 2, 2, 1], [2, 2]], [[4, 9, 5], [9, 4, 9, 8, 4]], [[1, 2], [3, 4]]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(6) }, () => rnd(8)), Array.from({ length: 2 + rnd(6) }, () => rnd(8))]);
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];c1=Counter(d[1:1+n]);c2=Counter(d[2+n:2+n+d[1+n]])\no=sorted((c1&c2).elements())\nprint(' '.join(map(str,o)) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[1005];for(int i=0;i<n;i++)c[sc.nextInt()]++;int m=sc.nextInt();List<Integer>o=new ArrayList<>();for(int i=0;i<m;i++){int x=sc.nextInt();if(c[x]>0){c[x]--;o.add(x);}}Collections.sort(o);StringBuilder sb=new StringBuilder();for(int i=0;i<o.size();i++){if(i>0)sb.append(' ');sb.append(o.get(i));}System.out.println(sb.length()==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m,c[1005]={};if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;c[x]++;}cin>>m;vector<int>o;for(int i=0;i<m;i++){int x;cin>>x;if(c[x]>0){c[x]--;o.push_back(x);}}sort(o.begin(),o.end());if(o.empty())cout<<"NONE\\n";else{for(int i=0;i<(int)o.size();i++){if(i)cout<<' ';cout<<o[i];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m,c1[1005]={},c2[1005]={};if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c1[x]++;}scanf("%d",&m);for(int i=0;i<m;i++){int x;scanf("%d",&x);c2[x]++;}int f=0;for(int i=0;i<=1000;i++){int k=c1[i]<c2[i]?c1[i]:c2[i];while(k--){if(f)putchar(32);printf("%d",i);f=1;}}if(!f)puts("NONE");else putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'intersection-of-two-arrays-ii', title: 'Intersection of Two Arrays II',
    description: 'Return sorted intersection of nums1 and nums2 including duplicate counts, or NONE.',
    inputFormat: '4 lines: n, nums1, m, nums2.', outputFormat: 'Space-separated integers or NONE.', constraints: '1 <= n, m <= 1000\n0 <= nums[i] <= 1000',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(c1&c2).elements()', '(set(c1)&set(c2))'),
      java: rs.java.replace('c[x]--;', ''),
      cpp: rs.cpp.replace('c[x]--;', ''),
      c: rs.c.replace('int k=c1[i]<c2[i]?c1[i]:c2[i];', 'int k=(c1[i]>0&&c2[i]>0)?1:0;'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['2 appears twice in both.', '4 and 9 appear in both.'],
  }));
}

// 20. interval-list-intersections
{
  const solve = (a, b) => {
    const out = [];
    let i = 0, j = 0;
    while (i < a.length && j < b.length) {
      const lo = Math.max(a[i][0], b[j][0]), hi = Math.min(a[i][1], b[j][1]);
      if (lo <= hi) out.push(`${lo} ${hi}`);
      if (a[i][1] < b[j][1]) i++; else j++;
    }
    return out.length ? out.join('\n') : 'NONE';
  };
  const cases = [
    [[[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]],
    [[[1, 3], [5, 9]], []],
  ];
  for (let i = 0; i < 18; i++) {
    const mk = () => {
      const res = [];
      let cur = rnd(5);
      for (let k = 0; k < 2 + rnd(4); k++) { const e = cur + 1 + rnd(5); res.push([cur, e]); cur = e + 1 + rnd(3); }
      return res;
    };
    cases.push([mk(), mk()]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=2;a=[]\nfor _ in range(n):a.append((d[p],d[p+1]));p+=2\nm=d[p];p+=2;b=[]\nfor _ in range(m):b.append((d[p],d[p+1]));p+=2\ni=j=0;o=[]\nwhile i<n and j<m:\n    lo=max(a[i][0],b[j][0]);hi=min(a[i][1],b[j][1])\n    if lo<=hi:o.append(f"{lo} {hi}")\n    if a[i][1]<b[j][1]:i+=1\n    else:j+=1\nprint('\\n'.join(o) if o else 'NONE')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]a=new int[n][2];for(int i=0;i<n;i++){a[i][0]=sc.nextInt();a[i][1]=sc.nextInt();}int m=sc.nextInt();sc.nextInt();int[][]b=new int[m][2];for(int i=0;i<m;i++){b[i][0]=sc.nextInt();b[i][1]=sc.nextInt();}int i=0,j=0;StringBuilder sb=new StringBuilder();while(i<n&&j<m){int lo=Math.max(a[i][0],b[j][0]),hi=Math.min(a[i][1],b[j][1]);if(lo<=hi)sb.append(lo).append(' ').append(hi).append('\\n');if(a[i][1]<b[j][1])i++;else j++;}System.out.print(sb.length()==0?"NONE\\n":sb.toString());}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>c))return 0;vector<pair<int,int>>a(n);for(int i=0;i<n;i++)cin>>a[i].first>>a[i].second;cin>>m>>c;vector<pair<int,int>>b(m);for(int i=0;i<m;i++)cin>>b[i].first>>b[i].second;int i=0,j=0,cnt=0;while(i<n&&j<m){int lo=max(a[i].first,b[j].first),hi=min(a[i].second,b[j].second);if(lo<=hi){cout<<lo<<' '<<hi<<"\\n";cnt++;}if(a[i].second<b[j].second)i++;else j++;}if(!cnt)cout<<"NONE\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint al[1005],ar[1005],bl[1005],br[1005];\nint main(void){int n,m,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",al+i,ar+i);scanf("%d%d",&m,&c);for(int i=0;i<m;i++)scanf("%d%d",bl+i,br+i);int i=0,j=0,cnt=0;while(i<n&&j<m){int lo=al[i]>bl[j]?al[i]:bl[j],hi=ar[i]<br[j]?ar[i]:br[j];if(lo<=hi){printf("%d %d\\n",lo,hi);cnt++;}if(ar[i]<br[j])i++;else j++;}if(!cnt)puts("NONE");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'interval-list-intersections', title: 'Interval List Intersections',
    description: 'Return all closed interval intersections of two sorted disjoint interval lists (one per line), or NONE.',
    inputFormat: 'Line 1: n 2. Next n lines: start end. Next: m 2. Next m lines: start end.', outputFormat: 'Lines of start end, or NONE.', constraints: '0 <= n, m <= 1000',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('lo<=hi', 'lo<hi'),
      java: rs.java.replace('lo<=hi', 'lo<hi'),
      cpp: rs.cpp.replace('lo<=hi', 'lo<hi'),
      c: rs.c.replace('lo<=hi', 'lo<hi'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length} 2\n${a.map(x => x.join(' ')).join('\n')}${a.length ? '\n' : ''}${b.length} 2\n${b.map(x => x.join(' ')).join('\n')}${b.length ? '\n' : ''}`, output: solve(a, b) }),
    explanations: ['Intersections including single points [5,5] and [25,25].', 'Second list empty -> NONE.'],
  }));
}

// 21. island-perimeter
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    let ans = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === 1) {
      ans += 4;
      if (i > 0 && g[i - 1][j] === 1) ans -= 2;
      if (j > 0 && g[i][j - 1] === 1) ans -= 2;
    }
    return String(ans);
  };
  const cases = [[[0, 1, 0, 0], [1, 1, 1, 0], [0, 1, 0, 0], [1, 1, 0, 0]], [[1]], [[1, 0]]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];ans=0\nfor i in range(m):\n    for j in range(n):\n        if g[i][j]:\n            ans+=4\n            if i>0 and g[i-1][j]:ans-=2\n            if j>0 and g[i][j-1]:ans-=2\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];int ans=0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){g[i][j]=sc.nextInt();if(g[i][j]==1){ans+=4;if(i>0&&g[i-1][j]==1)ans-=2;if(j>0&&g[i][j-1]==1)ans-=2;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n,ans=0;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++){cin>>g[i][j];if(g[i][j]==1){ans+=4;if(i>0&&g[i-1][j]==1)ans-=2;if(j>0&&g[i][j-1]==1)ans-=2;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[105][105];\nint main(void){int m,n,ans=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++){scanf("%d",&g[i][j]);if(g[i][j]==1){ans+=4;if(i>0&&g[i-1][j]==1)ans-=2;if(j>0&&g[i][j-1]==1)ans-=2;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'island-perimeter', title: 'Island Perimeter',
    description: 'Return the perimeter of the land cells (1s) in an m x n binary grid.',
    inputFormat: 'Line 1: m n. Next m lines: n binary integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans-=2', 'ans-=1'),
      java: rs.java.replace('ans-=2', 'ans-=1'),
      cpp: rs.cpp.replace('ans-=2', 'ans-=1'),
      c: rs.c.replace('ans-=2', 'ans-=1'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Perimeter is 16.', 'Single 1x1 cell has perimeter 4.'],
  }));
}

// 22. jewels-and-stones
{
  const solve = (j, s) => {
    const set = new Set(j);
    let c = 0;
    for (const ch of s) if (set.has(ch)) c++;
    return String(c);
  };
  const cases = [['aA', 'aAAbbbb'], ['z', 'ZZ']];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 1 + rnd(4) }, () => 'abABzZ'[rnd(6)]).join(''), Array.from({ length: 3 + rnd(10) }, () => 'abABzZ'[rnd(6)]).join('')]);
  const rs = {
    python: `import sys\nj,s=sys.stdin.read().split();st=set(j)\nprint(sum(c in st for c in s))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String j=sc.next(),s=sc.next();boolean[]has=new boolean[128];for(char c:j.toCharArray())has[c]=true;int ans=0;for(char c:s.toCharArray())if(has[c])ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string j,s;if(!(cin>>j>>s))return 0;int has[128]={};for(char c:j)has[(int)c]=1;int ans=0;for(char c:s)if(has[(int)c])ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char j[64],s[64];if(scanf("%63s%63s",j,s)!=2)return 0;int has[128]={};for(int i=0;j[i];i++)has[(int)j[i]]=1;int ans=0;for(int i=0;s[i];i++)if(has[(int)s[i]])ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'jewels-and-stones', title: 'Jewels and Stones',
    description: 'Return how many characters in stones also appear in jewels (case-sensitive).',
    inputFormat: 'Line 1: jewels. Line 2: stones.', outputFormat: 'Single integer.', constraints: '1 <= jewels.length, stones.length <= 50',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c in st', 'c.lower() in st'),
      java: rs.java.replace('has[c]', 'has[Character.toLowerCase(c)]'),
      cpp: rs.cpp.replace('has[(int)c]', 'has[(int)tolower(c)]'),
      c: rs.c.replace('has[(int)s[i]]', 'has[(int)(s[i]|32)]'),
    },
    pairs: cases, makeCase: ([j, s]) => ({ input: `${j}\n${s}\n`, output: solve(j, s) }),
    explanations: ['a and A match 3 stones.', 'Case-sensitive -> 0.'],
  }));
}

// 23. k-diff-pairs-in-an-array
{
  const solve = (a, k) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    let ans = 0;
    for (const [x, c] of mp.entries()) {
      if (k === 0) { if (c > 1) ans++; }
      else if (mp.has(x + k)) ans++;
    }
    return String(ans);
  };
  const cases = [[[3, 1, 4, 1, 5], 2], [[1, 2, 3, 4, 5], 1], [[1, 3, 1, 5, 4], 0]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => rnd(10)), rnd(4)]);
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]]);k=d[1+d[0]]\nprint(sum((c[x]>1 if k==0 else x+k in c) for x in c))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++)mp.merge(sc.nextInt(),1,Integer::sum);int k=sc.nextInt(),ans=0;for(var e:mp.entrySet()){if(k==0){if(e.getValue()>1)ans++;}else if(mp.containsKey(e.getKey()+k))ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;mp[x]++;}int k,ans=0;cin>>k;for(auto&p:mp){if(k==0){if(p.second>1)ans++;}else if(mp.count(p.first+k))ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[10005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int k,ans=0;scanf("%d",&k);qsort(a,n,sizeof(int),cmp);for(int l=0,r=1;l<n;){if(r<=l)r=l+1;while(r<n&&a[r]-a[l]<k)r++;if(r<n&&a[r]-a[l]==k)ans++;int v=a[l];while(l<n&&a[l]==v)l++;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'k-diff-pairs-in-an-array', title: 'K-diff Pairs in an Array',
    description: 'Return the number of unique k-diff pairs (|a - b| == k) in nums.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^4\n0 <= k <= 10^7',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c[x]>1', 'c[x]>=1'),
      java: rs.java.replace('e.getValue()>1', 'e.getValue()>=1'),
      cpp: rs.cpp.replace('p.second>1', 'p.second>=1'),
      c: rs.c.replace('if(r<=l)r=l+1;', 'if(r<l)r=l;'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['(1, 3) and (3, 5) -> 2.', '(1, 2), (2, 3), (3, 4), (4, 5) -> 4.'],
  }));
}

// 24. k-th-symbol-in-grammar
{
  const solve = (n, k) => {
    let x = k - 1, pop = 0;
    while (x > 0) { pop += x & 1; x >>>= 1; }
    return String(pop & 1);
  };
  const cases = [[1, 1], [2, 1], [2, 2], [4, 5], [30, 434991989]];
  for (let i = 0; i < 15; i++) {
    const n = 2 + rnd(15), k = 1 + rnd(1 << (n - 1));
    cases.push([n, k]);
  }
  const rs = {
    python: `import sys\nn,k=map(int,sys.stdin.read().split())\nprint((k-1).bit_count()&1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);sc.nextInt();System.out.println(Integer.bitCount(sc.nextInt()-1)&1);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;cout<<(__builtin_popcount(k-1)&1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;printf("%d\\n",__builtin_popcount(k-1)&1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'k-th-symbol-in-grammar', title: 'K-th Symbol in Grammar',
    description: 'Row 1 is 0; each 0 becomes 01 and 1 becomes 10. Return the k-th 1-indexed symbol in row n.',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: '0 or 1.', constraints: '1 <= n <= 30\n1 <= k <= 2^(n-1)',
    primaryTopicId: 'recursion', subtopicId: 'recursion.base-cases', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k-1', 'k'),
      java: rs.java.replace('-1', ''),
      cpp: rs.cpp.replace('k-1', 'k'),
      c: rs.c.replace('k-1', 'k'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['Row 1: 0 -> 0.', 'Row 2: 01, 1st is 0.'],
  }));
}

// 25. keep-multiplying-found-values-by-two
{
  const solve = (a, orig) => {
    const s = new Set(a);
    let cur = orig;
    while (s.has(cur)) cur *= 2;
    return String(cur);
  };
  const cases = [[[5, 3, 6, 1, 12], 3], [[2, 7, 9], 4]];
  for (let i = 0; i < 18; i++) {
    const a = Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(30));
    cases.push([a, a[0]]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ns=set(d[1:1+d[0]]);o=d[1+d[0]]\nwhile o in s:o*=2\nprint(o)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Set<Integer>s=new HashSet<>();for(int i=0;i<n;i++)s.add(sc.nextInt());int o=sc.nextInt();while(s.contains(o))o*=2;System.out.println(o);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_set<int>s;for(int i=0;i<n;i++){int x;cin>>x;s.insert(x);}int o;cin>>o;while(s.count(o))o*=2;cout<<o<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int o,f=1;scanf("%d",&o);while(f){f=0;for(int i=0;i<n;i++)if(a[i]==o){o*=2;f=1;break;}}printf("%d\\n",o);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13K.push(buildBegSpec({
    slug: 'keep-multiplying-found-values-by-two', title: 'Keep Multiplying Found Values by Two',
    description: 'While original exists in nums, multiply it by 2; return the final value.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: original.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('while o in s:', 'if o in s:'),
      java: rs.java.replace('while(s.contains(o))', 'if(s.contains(o))'),
      cpp: rs.cpp.replace('while(s.count(o))', 'if(s.count(o))'),
      c: rs.c.replace('while(f)', 'if(f)'),
    },
    pairs: cases, makeCase: ([a, o]) => ({ input: `${a.length}\n${a.join(' ')}\n${o}\n`, output: solve(a, o) }),
    explanations: ['3 -> 6 -> 12 -> 24.', '4 not found -> 4.'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13K };
