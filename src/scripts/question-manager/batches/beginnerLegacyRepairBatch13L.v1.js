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
    originReference: `batches/beginnerLegacyRepairBatch13L.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13L.v1.js#${slug}`,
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

const beginnerLegacyRepairBatch13L = [];

// 1. goat-latin
(() => {
  const rnd = makeRng(131201);
  const solve = (s) => {
    const v = new Set(['a', 'e', 'i', 'o', 'u', 'A', 'E', 'I', 'O', 'U']);
    return s.split(' ').map((w, i) => (v.has(w[0]) ? w : w.slice(1) + w[0]) + 'ma' + 'a'.repeat(i + 1)).join(' ');
  };
  const words = ['I', 'speak', 'Goat', 'Latin', 'apple', 'orange', 'over', 'the', 'lazy', 'dog', 'umbrella', 'cat', 'egg'];
  const cases = ['I speak Goat Latin', 'The quick brown fox jumped over the lazy dog'];
  for (let i = 0; i < 18; i++) {
    const k = 1 + rnd(6);
    cases.push(Array.from({ length: k }, () => words[rnd(words.length)]).join(' '));
  }
  const rs = {
    python: `s=input().split()\nv=set("aeiouAEIOU")\nprint(" ".join((w if w[0] in v else w[1:]+w[0])+"ma"+"a"*(i+1) for i,w in enumerate(s)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]ws=sc.nextLine().trim().split(" ");StringBuilder sb=new StringBuilder();for(int i=0;i<ws.length;i++){if(i>0)sb.append(' ');String w=ws[i];if("aeiouAEIOU".indexOf(w.charAt(0))>=0)sb.append(w);else sb.append(w.substring(1)).append(w.charAt(0));sb.append("ma");for(int j=0;j<=i;j++)sb.append('a');}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\nint main(){string line;if(!getline(cin,line))return 0;istringstream iss(line);string w;int i=1;string v="aeiouAEIOU";while(iss>>w){if(i>1)cout<<" ";if(v.find(w[0])!=string::npos)cout<<w;else cout<<w.substr(1)<<w[0];cout<<"ma"<<string(i,'a');i++;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint isv(char c){return strchr("aeiouAEIOU",c)!=NULL;}\nint main(void){char s[205];if(!fgets(s,sizeof(s),stdin))return 0;int n=strlen(s);if(n&&s[n-1]=='\\n')s[--n]=0;char*p=strtok(s," ");int idx=1;while(p){if(idx>1)putchar(' ');if(isv(p[0]))printf("%s",p);else printf("%s%c",p+1,p[0]);printf("ma");for(int i=0;i<idx;i++)putchar('a');idx++;p=strtok(NULL," ");}putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'goat-latin', title: 'Goat Latin',
    description: 'Convert a space-separated sentence into Goat Latin.',
    inputFormat: 'Single line: sentence.', outputFormat: 'Single line: Goat Latin sentence.', constraints: '1 <= sentence.length <= 150',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('*(i+1)', '*i'),
      java: rs.java.replace('j<=i', 'j<i'),
      cpp: rs.cpp.replace('string(i,\'a\')', 'string(i-1,\'a\')'),
      c: rs.c.replace('i<idx', 'i<idx-1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 2. keys-and-rooms
(() => {
  const rnd = makeRng(131202);
  const solve = (rooms) => {
    const vis = new Set([0]);
    const st = [0];
    while (st.length) {
      const u = st.pop();
      for (const v of rooms[u]) if (!vis.has(v)) { vis.add(v); st.push(v); }
    }
    return vis.size === rooms.length ? 'true' : 'false';
  };
  const cases = [[[1], [2], [3], []], [[1, 3], [3, 0, 1], [2], [0]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(8);
    const rooms = Array.from({ length: n }, () => {
      const k = rnd(3);
      return Array.from({ length: k }, () => rnd(n));
    });
    cases.push(rooms);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=1;r=[]\nfor _ in range(n):k=d[p];p+=1;r.append(d[p:p+k]);p+=k\nvis={0};st=[0]\nwhile st:\n    u=st.pop()\n    for v in r[u]:\n        if v not in vis:vis.add(v);st.append(v)\nprint("true" if len(vis)==n else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();List<List<Integer>>g=new ArrayList<>();for(int i=0;i<n;i++){int k=sc.nextInt();List<Integer>r=new ArrayList<>();for(int j=0;j<k;j++)r.add(sc.nextInt());g.add(r);}boolean[]vis=new boolean[n];Deque<Integer>st=new ArrayDeque<>();vis[0]=true;st.push(0);int cnt=0;while(!st.isEmpty()){int u=st.pop();cnt++;for(int v:g.get(u))if(!vis[v]){vis[v]=true;st.push(v);}}System.out.println(cnt==n?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<vector<int>>g(n);for(int i=0;i<n;i++){int k;cin>>k;g[i].resize(k);for(int j=0;j<k;j++)cin>>g[i][j];}vector<int>vis(n,0),st={0};vis[0]=1;int cnt=0;while(!st.empty()){int u=st.back();st.pop_back();cnt++;for(int v:g[u])if(!vis[v]){vis[v]=1;st.push_back(v);}}cout<<(cnt==n?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[1005][1005],sz[1005],vis[1005],st[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&sz[i]);for(int j=0;j<sz[i];j++)scanf("%d",&g[i][j]);}int top=0,cnt=0;vis[0]=1;st[top++]=0;while(top){int u=st[--top];cnt++;for(int j=0;j<sz[u];j++){int v=g[u][j];if(!vis[v]){vis[v]=1;st[top++]=v;}}}puts(cnt==n?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'keys-and-rooms', title: 'Keys and Rooms',
    description: 'Return true if you can visit all n rooms starting from room 0 using collected keys.',
    inputFormat: 'Line 1: n. Next n lines: k followed by k keys.', outputFormat: 'true or false.', constraints: '2 <= n <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(vis)==n', 'len(vis)>1'),
      java: rs.java.replace('cnt==n', 'cnt>1'),
      cpp: rs.cpp.replace('cnt==n', 'cnt>1'),
      c: rs.c.replace('cnt==n', 'cnt>1'),
    },
    pairs: cases, makeCase: (r) => ({ input: `${r.length}\n${r.map((x) => `${x.length}${x.length ? ' ' + x.join(' ') : ''}`).join('\n')}\n`, output: `${solve(r)}\n` }),
  }));
})();

// 3. kids-with-the-greatest-number-of-candies
(() => {
  const rnd = makeRng(131203);
  const solve = (a, e) => {
    const mx = Math.max(...a);
    return a.map((x) => (x + e >= mx ? 'true' : 'false')).join(' ');
  };
  const cases = [[[2, 3, 5, 1, 3], 3], [[4, 2, 1, 1, 2], 1], [[12, 1, 12], 10]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(20)), 1 + rnd(10)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,e=d[0],d[1];a=d[2:2+n];mx=max(a)\nprint(" ".join("true" if x+e>=mx else "false" for x in a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),e=sc.nextInt();int[]a=new int[n];int mx=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();mx=Math.max(mx,a[i]);}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(a[i]+e>=mx?"true":"false");}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,e;if(!(cin>>n>>e))return 0;vector<int>a(n);int mx=0;for(int i=0;i<n;i++){cin>>a[i];mx=max(mx,a[i]);}for(int i=0;i<n;i++)cout<<(i?" ":"")<<(a[i]+e>=mx?"true":"false");cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n,e,mx=0;if(scanf("%d%d",&n,&e)!=2)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]>mx)mx=a[i];}for(int i=0;i<n;i++)printf("%s%s",i?" ":"",a[i]+e>=mx?"true":"false");putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'kids-with-the-greatest-number-of-candies', title: 'Kids With the Greatest Number of Candies',
    description: 'For each kid, determine whether adding extraCandies gives them at least the maximum candies.',
    inputFormat: 'Line 1: n extraCandies. Line 2: candies.', outputFormat: 'n space-separated booleans (true/false).', constraints: '2 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=mx', '>mx'),
      java: rs.java.replace('>=mx', '>mx'),
      cpp: rs.cpp.replace('>=mx', '>mx'),
      c: rs.c.replace('>=mx', '>mx'),
    },
    pairs: cases, makeCase: ([a, e]) => ({ input: `${a.length} ${e}\n${a.join(' ')}\n`, output: `${solve(a, e)}\n` }),
  }));
})();

// 4. kth-missing-positive-number
(() => {
  const rnd = makeRng(131204);
  const solve = (a, k) => {
    let l = 0, r = a.length;
    while (l < r) {
      const m = (l + r) >> 1;
      if (a[m] - m - 1 < k) l = m + 1;
      else r = m;
    }
    return String(l + k);
  };
  const cases = [[[2, 3, 4, 7, 11], 5], [[1, 2, 3, 4], 2], [[5], 3]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(10);
    const s = new Set();
    while (s.size < n) s.add(1 + rnd(25));
    cases.push([[...s].sort((x, y) => x - y), 1 + rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n]\nl,r=0,n\nwhile l<r:\n    m=(l+r)//2\n    if a[m]-m-1<k:l=m+1\n    else:r=m\nprint(l+k)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int l=0,r=n;while(l<r){int m=(l+r)/2;if(a[m]-m-1<k)l=m+1;else r=m;}System.out.println(l+k);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int l=0,r=n;while(l<r){int m=(l+r)/2;if(a[m]-m-1<k)l=m+1;else r=m;}cout<<l+k<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int l=0,r=n;while(l<r){int m=(l+r)/2;if(a[m]-m-1<k)l=m+1;else r=m;}printf("%d\\n",l+k);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'kth-missing-positive-number', title: 'Kth Missing Positive Number',
    description: 'Given a strictly increasing array of positive integers arr and integer k, return the kth missing positive integer.',
    inputFormat: 'Line 1: n k. Line 2: arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 1000',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('l+k', 'l+k-1'),
      java: rs.java.replace('l+k', 'l+k-1'),
      cpp: rs.cpp.replace('l+k', 'l+k-1'),
      c: rs.c.replace('l+k', 'l+k-1'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 5. largest-3-same-digit-number-in-string
(() => {
  const rnd = makeRng(131205);
  const solve = (s) => {
    let best = '';
    for (let i = 0; i + 2 < s.length; i++) {
      if (s[i] === s[i + 1] && s[i] === s[i + 2]) {
        const sub = s.slice(i, i + 3);
        if (sub > best) best = sub;
      }
    }
    return best || 'NONE';
  };
  const cases = ['6777133339', '2300019', '42352338', '000'];
  for (let i = 0; i < 16; i++) {
    const n = 3 + rnd(15);
    let s = '';
    for (let j = 0; j < n; j++) s += String(rnd(10));
    if (i % 2 === 0 && n >= 5) { const p = rnd(n - 3), d = String(rnd(10)); s = s.slice(0, p) + d + d + d + s.slice(p + 3); }
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip()\nb=""\nfor i in range(len(s)-2):\n    if s[i]==s[i+1]==s[i+2]:b=max(b,s[i:i+3])\nprint(b if b else "NONE")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),b="";for(int i=0;i+2<s.length();i++)if(s.charAt(i)==s.charAt(i+1)&&s.charAt(i)==s.charAt(i+2)){String sub=s.substring(i,i+3);if(sub.compareTo(b)>0)b=sub;}System.out.println(b.isEmpty()?"NONE":b);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,b="";if(!(cin>>s))return 0;for(int i=0;i+2<(int)s.size();i++)if(s[i]==s[i+1]&&s[i]==s[i+2])b=max(b,s.substr(i,3));cout<<(b.empty()?"NONE":b)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[1005],b=-1;if(scanf("%1004s",s)!=1)return 0;int n=strlen(s);for(int i=0;i+2<n;i++)if(s[i]==s[i+1]&&s[i]==s[i+2]&&s[i]>b)b=s[i];if(b<0)puts("NONE");else printf("%c%c%c\\n",b,b,b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'largest-3-same-digit-number-in-string', title: 'Largest 3-Same-Digit Number in String',
    description: 'Return the largest 3-same-digit substring in num, or NONE if none exists.',
    inputFormat: 'Single string num.', outputFormat: '3-digit string or NONE.', constraints: '3 <= num.length <= 1000',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(b,s[i:i+3])', 's[i:i+3]'),
      java: rs.java.replace('sub.compareTo(b)>0', 'true'),
      cpp: rs.cpp.replace('max(b,s.substr(i,3))', 's.substr(i,3)'),
      c: rs.c.replace('&&s[i]>b', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 6. largest-local-values-in-a-matrix
(() => {
  const rnd = makeRng(131206);
  const solve = (g) => {
    const n = g.length;
    const res = [];
    for (let i = 0; i < n - 2; i++) {
      const row = [];
      for (let j = 0; j < n - 2; j++) {
        let mx = 0;
        for (let di = 0; di < 3; di++) for (let dj = 0; dj < 3; dj++) mx = Math.max(mx, g[i + di][j + dj]);
        row.push(mx);
      }
      res.push(row.join(' '));
    }
    return res.join('\n');
  };
  const cases = [[[9, 9, 8, 1], [5, 6, 2, 6], [8, 2, 6, 4], [6, 2, 2, 2]]];
  for (let i = 0; i < 19; i++) {
    const n = 3 + rnd(5);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => 1 + rnd(100))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[1+i*n:1+(i+1)*n] for i in range(n)]\nfor i in range(n-2):\n    print(" ".join(str(max(g[i+di][j+dj] for di in range(3) for dj in range(3))) for j in range(n-2)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[][]g=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();for(int i=0;i<n-2;i++){StringBuilder sb=new StringBuilder();for(int j=0;j<n-2;j++){int mx=0;for(int di=0;di<3;di++)for(int dj=0;dj<3;dj++)mx=Math.max(mx,g[i+di][j+dj]);if(j>0)sb.append(' ');sb.append(mx);}System.out.println(sb);}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<vector<int>>g(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)cin>>g[i][j];for(int i=0;i<n-2;i++){for(int j=0;j<n-2;j++){int mx=0;for(int di=0;di<3;di++)for(int dj=0;dj<3;dj++)mx=max(mx,g[i+di][j+dj]);cout<<(j?" ":"")<<mx;}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint g[105][105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);for(int i=0;i<n-2;i++){for(int j=0;j<n-2;j++){int mx=0;for(int di=0;di<3;di++)for(int dj=0;dj<3;dj++)if(g[i+di][j+dj]>mx)mx=g[i+di][j+dj];printf("%s%d",j?" ":"",mx);}putchar('\\n');}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'largest-local-values-in-a-matrix', title: 'Largest Local Values in a Matrix',
    description: 'Generate the (n-2) x (n-2) matrix where each entry is the maximum of the corresponding 3x3 submatrix.',
    inputFormat: 'Line 1: n. Next n lines: n integers.', outputFormat: 'n-2 lines of n-2 integers.', constraints: '3 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(3)', 'range(2)'),
      java: rs.java.replace('di<3', 'di<2'),
      cpp: rs.cpp.replace('di<3', 'di<2'),
      c: rs.c.replace('di<3', 'di<2'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: `${solve(g)}\n` }),
  }));
})();

// 7. largest-number-at-least-twice-of-others
(() => {
  const rnd = makeRng(131207);
  const solve = (a) => {
    let m1 = -1, m2 = -1, idx = -1;
    a.forEach((x, i) => {
      if (x > m1) { m2 = m1; m1 = x; idx = i; }
      else if (x > m2) m2 = x;
    });
    return String(m1 >= 2 * m2 ? idx : -1);
  };
  const cases = [[3, 6, 1, 0], [1, 2, 3, 4], [1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nm1=m2=-1;idx=-1\nfor i,x in enumerate(a):\n    if x>m1:m2=m1;m1=x;idx=i\n    elif x>m2:m2=x\nprint(idx if m1>=2*m2 else -1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m1=-1,m2=-1,idx=-1;for(int i=0;i<n;i++){int x=sc.nextInt();if(x>m1){m2=m1;m1=x;idx=i;}else if(x>m2)m2=x;}System.out.println(m1>=2*m2?idx:-1);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,m1=-1,m2=-1,idx=-1;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(x>m1){m2=m1;m1=x;idx=i;}else if(x>m2)m2=x;}cout<<(m1>=2*m2?idx:-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m1=-1,m2=-1,idx=-1;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x>m1){m2=m1;m1=x;idx=i;}else if(x>m2)m2=x;}printf("%d\\n",m1>=2*m2?idx:-1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'largest-number-at-least-twice-of-others', title: 'Largest Number At Least Twice of Others',
    description: 'Return the index of the largest element if it is at least twice every other number, else -1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=2*m2', '>2*m2'),
      java: rs.java.replace('>=2*m2', '>2*m2'),
      cpp: rs.cpp.replace('>=2*m2', '>2*m2'),
      c: rs.c.replace('>=2*m2', '>2*m2'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 8. largest-positive-integer-that-exists-with-its-negative
(() => {
  const rnd = makeRng(131208);
  const solve = (a) => {
    const s = new Set(a);
    let best = -1;
    for (const x of a) if (x > 0 && s.has(-x) && x > best) best = x;
    return String(best);
  };
  const cases = [[-1, 2, -3, 3], [-1, 10, 6, 7, -7, 1], [-10, 8, 6, 7, -2, -3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => (rnd(2) ? 1 : -1) * (1 + rnd(15))));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];s=set(a)\nbest=-1\nfor x in a:\n    if x>0 and -x in s and x>best:best=x\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Set<Integer>s=new HashSet<>();int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();s.add(a[i]);}int best=-1;for(int x:a)if(x>0&&s.contains(-x))best=Math.max(best,x);System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);unordered_set<int>s;for(int i=0;i<n;i++){cin>>a[i];s.insert(a[i]);}int best=-1;for(int x:a)if(x>0&&s.count(-x))best=max(best,x);cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int best=-1;for(int i=0;i<n;i++)if(a[i]>best)for(int j=0;j<n;j++)if(a[j]==-a[i]){best=a[i];break;}printf("%d\\n",best);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'largest-positive-integer-that-exists-with-its-negative', title: 'Largest Positive Integer That Exists With Its Negative',
    description: 'Return the largest positive integer k such that both k and -k exist in nums, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-x in s', 'True'),
      java: rs.java.replace('s.contains(-x)', 'true'),
      cpp: rs.cpp.replace('s.count(-x)', '1'),
      c: rs.c.replace('a[j]==-a[i]', '1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 9. largest-substring-between-two-equal-characters
(() => {
  const rnd = makeRng(131209);
  const solve = (s) => {
    const first = new Map();
    let best = -1;
    for (let i = 0; i < s.length; i++) {
      if (first.has(s[i])) best = Math.max(best, i - first.get(s[i]) - 1);
      else first.set(s[i], i);
    }
    return String(best);
  };
  const cases = ['aa', 'abca', 'cbzxy', 'scayofdzca'];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(15);
    let s = '';
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(8));
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip()\nf={};b=-1\nfor i,c in enumerate(s):\n    if c in f:b=max(b,i-f[c]-1)\n    else:f[c]=i\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]f=new int[26];Arrays.fill(f,-1);int b=-1;for(int i=0;i<s.length();i++){int c=s.charAt(i)-'a';if(f[c]>=0)b=Math.max(b,i-f[c]-1);else f[c]=i;}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;vector<int>f(26,-1);int b=-1;for(int i=0;i<(int)s.size();i++){int c=s[i]-'a';if(f[c]>=0)b=max(b,i-f[c]-1);else f[c]=i;}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[305];int f[26];for(int i=0;i<26;i++)f[i]=-1;if(scanf("%304s",s)!=1)return 0;int n=strlen(s),b=-1;for(int i=0;i<n;i++){int c=s[i]-'a';if(f[c]>=0){if(i-f[c]-1>b)b=i-f[c]-1;}else f[c]=i;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'largest-substring-between-two-equal-characters', title: 'Largest Substring Between Two Equal Characters',
    description: 'Return the length of the longest substring between two equal characters (excluding them), or -1.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 300',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i-f[c]-1', 'i-f[c]'),
      java: rs.java.replace('i-f[c]-1', 'i-f[c]'),
      cpp: rs.cpp.replace('i-f[c]-1', 'i-f[c]'),
      c: rs.c.replaceAll('i-f[c]-1', 'i-f[c]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

// 10. largest-triangle-area (output doubled integer area to avoid float precision issues)
(() => {
  const rnd = makeRng(131210);
  const solve = (pts) => {
    let best = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const area2 = Math.abs(pts[i][0] * (pts[j][1] - pts[k][1]) + pts[j][0] * (pts[k][1] - pts[i][1]) + pts[k][0] * (pts[i][1] - pts[j][1]));
      if (area2 > best) best = area2;
    }
    return String(best);
  };
  const cases = [[[0, 0], [0, 1], [1, 0], [0, 2], [2, 0]], [[1, 0], [0, 0], [0, 1]]];
  for (let i = 0; i < 18; i++) {
    const n = 3 + rnd(8);
    cases.push(Array.from({ length: n }, () => [rnd(21) - 10, rnd(21) - 10]));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=[(d[1+2*i],d[2+2*i]) for i in range(n)]\nb=0\nfor i in range(n):\n    for j in range(i+1,n):\n        for k in range(j+1,n):\n            b=max(b,abs(p[i][0]*(p[j][1]-p[k][1])+p[j][0]*(p[k][1]-p[i][1])+p[k][0]*(p[i][1]-p[j][1])))\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]x=new int[n],y=new int[n];for(int i=0;i<n;i++){x[i]=sc.nextInt();y[i]=sc.nextInt();}int b=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)for(int k=j+1;k<n;k++)b=Math.max(b,Math.abs(x[i]*(y[j]-y[k])+x[j]*(y[k]-y[i])+x[k]*(y[i]-y[j])));System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>x(n),y(n);for(int i=0;i<n;i++)cin>>x[i]>>y[i];int b=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)for(int k=j+1;k<n;k++)b=max(b,abs(x[i]*(y[j]-y[k])+x[j]*(y[k]-y[i])+x[k]*(y[i]-y[j])));cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint x[55],y[55];\nint main(void){int n,b=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d%d",x+i,y+i);for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)for(int k=j+1;k<n;k++){int a=abs(x[i]*(y[j]-y[k])+x[j]*(y[k]-y[i])+x[k]*(y[i]-y[j]));if(a>b)b=a;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'largest-triangle-area', title: 'Largest Triangle Area',
    description: 'Given n 2D points, return twice the area of the largest triangle formed by any 3 points (as an exact integer).',
    inputFormat: 'Line 1: n. Next n lines: x y.', outputFormat: 'Single integer (2 * max area).', constraints: '3 <= n <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(b)', 'print(b//2)'),
      java: rs.java.replace('println(b)', 'println(b/2)'),
      cpp: rs.cpp.replace('cout<<b', 'cout<<b/2'),
      c: rs.c.replace('printf("%d\\n",b)', 'printf("%d\\n",b/2)'),
    },
    pairs: cases, makeCase: (pts) => ({ input: `${pts.length}\n${pts.map((p) => p.join(' ')).join('\n')}\n`, output: solve(pts) }),
  }));
})();

// 11. largest-unique-number
(() => {
  const rnd = makeRng(131211);
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    let best = -1;
    for (const [k, v] of mp) if (v === 1 && k > best) best = k;
    return String(best);
  };
  const cases = [[5, 7, 3, 9, 4, 9, 8, 3, 1], [9, 9, 8, 8], [42]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(20)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]])\nprint(max([k for k,v in c.items() if v==1],default=-1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();mp.put(x,mp.getOrDefault(x,0)+1);}int b=-1;for(var e:mp.entrySet())if(e.getValue()==1)b=Math.max(b,e.getKey());System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;mp[x]++;}int b=-1;for(auto&[k,v]:mp)if(v==1)b=max(b,k);cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint cnt[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);cnt[x]++;}int b=-1;for(int i=1000;i>=0;i--)if(cnt[i]==1){b=i;break;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'largest-unique-number', title: 'Largest Unique Number',
    description: 'Return the largest integer that occurs only once in nums, or -1 if none exists.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= n <= 2000\n0 <= nums[i] <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v==1', 'v>=1'),
      java: rs.java.replace('==1', '>=1'),
      cpp: rs.cpp.replace('v==1', 'v>=1'),
      c: rs.c.replace('cnt[i]==1', 'cnt[i]>=1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 12. last-moment-before-all-ants-fall-out-of-a-plank
(() => {
  const rnd = makeRng(131212);
  const solve = (n, left, right) => {
    let ans = 0;
    for (const x of left) ans = Math.max(ans, x);
    for (const x of right) ans = Math.max(ans, n - x);
    return String(ans);
  };
  const cases = [[4, [4, 3], [0, 1]], [7, [], [0, 1, 2, 3, 4, 5, 6, 7]], [7, [0, 1, 2, 3, 4, 5, 6, 7], []]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(20);
    const l = Array.from({ length: rnd(5) }, () => rnd(n + 1));
    const r = Array.from({ length: rnd(5) }, () => rnd(n + 1));
    cases.push([n, l, r]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,nl,nr=d[0],d[1],d[2];l=d[3:3+nl];r=d[3+nl:3+nl+nr]\nprint(max([0]+l+[n-x for x in r]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),nl=sc.nextInt(),nr=sc.nextInt(),ans=0;for(int i=0;i<nl;i++)ans=Math.max(ans,sc.nextInt());for(int i=0;i<nr;i++)ans=Math.max(ans,n-sc.nextInt());System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,nl,nr,ans=0,x;if(!(cin>>n>>nl>>nr))return 0;for(int i=0;i<nl;i++){cin>>x;ans=max(ans,x);}for(int i=0;i<nr;i++){cin>>x;ans=max(ans,n-x);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,nl,nr,ans=0,x;if(scanf("%d%d%d",&n,&nl,&nr)!=3)return 0;for(int i=0;i<nl;i++){scanf("%d",&x);if(x>ans)ans=x;}for(int i=0;i<nr;i++){scanf("%d",&x);if(n-x>ans)ans=n-x;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'last-moment-before-all-ants-fall-out-of-a-plank', title: 'Last Moment Before All Ants Fall Out of a Plank',
    description: 'Return the moment when the last ant(s) fall out of a plank of length n.',
    inputFormat: 'Line 1: n lenL lenR. Line 2: left (if lenL>0). Line 3: right (if lenR>0).', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-x', 'x'),
      java: rs.java.replace('n-sc.nextInt()', 'sc.nextInt()'),
      cpp: rs.cpp.replace('n-x', 'x'),
      c: rs.c.replaceAll('n-x', 'x'),
    },
    pairs: cases, makeCase: ([n, l, r]) => ({ input: `${n} ${l.length} ${r.length}\n${l.length ? l.join(' ') + '\n' : ''}${r.length ? r.join(' ') + '\n' : ''}`, output: solve(n, l, r) }),
  }));
})();

// 13. length-of-the-longest-alphabetical-continuous-substring
(() => {
  const rnd = makeRng(131213);
  const solve = (s) => {
    let cur = 1, best = 1;
    for (let i = 1; i < s.length; i++) {
      if (s.charCodeAt(i) === s.charCodeAt(i - 1) + 1) cur++;
      else cur = 1;
      if (cur > best) best = cur;
    }
    return String(best);
  };
  const cases = ['abacaba', 'abcde', 'z'];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(20);
    let s = '';
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(6));
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip()\nc=b=1\nfor i in range(1,len(s)):\n    c=c+1 if ord(s[i])==ord(s[i-1])+1 else 1\n    b=max(b,c)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int c=1,b=1;for(int i=1;i<s.length();i++){c=(s.charAt(i)==s.charAt(i-1)+1)?c+1:1;b=Math.max(b,c);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int c=1,b=1;for(int i=1;i<(int)s.size();i++){c=(s[i]==s[i-1]+1)?c+1:1;b=max(b,c);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[100005];if(scanf("%100004s",s)!=1)return 0;int n=strlen(s),c=1,b=1;for(int i=1;i<n;i++){c=(s[i]==s[i-1]+1)?c+1:1;if(c>b)b=c;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'length-of-the-longest-alphabetical-continuous-substring', title: 'Length of the Longest Alphabetical Continuous Substring',
    description: 'Return the length of the longest alphabetical continuous substring in s.',
    inputFormat: 'Single string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==ord(s[i-1])+1', '>ord(s[i-1])'),
      java: rs.java.replace('==s.charAt(i-1)+1', '>s.charAt(i-1)'),
      cpp: rs.cpp.replace('==s[i-1]+1', '>s[i-1]'),
      c: rs.c.replace('==s[i-1]+1', '>s[i-1]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

// 14. license-key-formatting
(() => {
  const rnd = makeRng(131214);
  const solve = (s, k) => {
    const clean = s.replaceAll('-', '').toUpperCase();
    if (!clean) return 'NONE';
    const parts = [];
    for (let i = clean.length; i > 0; i -= k) parts.push(clean.slice(Math.max(0, i - k), i));
    return parts.reverse().join('-');
  };
  const cases = [['5F3Z-2e-9-w', 4], ['2-5g-3-J', 2], ['a-b-c', 1]];
  const chars = 'abcdef012345-';
  for (let i = 0; i < 17; i++) {
    let s = '';
    const n = 3 + rnd(15);
    for (let j = 0; j < n; j++) s += chars[rnd(chars.length)];
    if (!s.replaceAll('-', '')) s = 'a1';
    cases.push([s, 1 + rnd(5)]);
  }
  const rs = {
    python: `s=input().strip().replace("-","").upper()\nk=int(input().strip())\nres=[]\nfor i in range(len(s),0,-k):res.append(s[max(0,i-k):i])\nprint("-".join(reversed(res)) if res else "NONE")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("-","").toUpperCase();int k=sc.nextInt();StringBuilder sb=new StringBuilder();int cnt=0;for(int i=s.length()-1;i>=0;i--){if(cnt==k){sb.append('-');cnt=0;}sb.append(s.charAt(i));cnt++;}System.out.println(sb.length()==0?"NONE":sb.reverse().toString());}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\n#include <cctype>\nusing namespace std;\nint main(){string s;int k;if(!(cin>>s>>k))return 0;string res;int cnt=0;for(int i=(int)s.size()-1;i>=0;i--){if(s[i]=='-')continue;if(cnt==k){res.push_back('-');cnt=0;}res.push_back(toupper((unsigned char)s[i]));cnt++;}reverse(res.begin(),res.end());cout<<(res.empty()?"NONE":res)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\nchar s[100005],res[200005];\nint main(void){int k;if(scanf("%100004s%d",s,&k)!=2)return 0;int n=strlen(s),m=0,cnt=0;for(int i=n-1;i>=0;i--){if(s[i]=='-')continue;if(cnt==k){res[m++]='-';cnt=0;}res[m++]=toupper((unsigned char)s[i]);cnt++;}if(!m){puts("NONE");return 0;}for(int i=m-1;i>=0;i--)putchar(res[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'license-key-formatting', title: 'License Key Formatting',
    description: 'Reformat a license key string into uppercase groups of size k separated by dashes (first group may be shorter).',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Formatted string or NONE.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('.upper()', '.lower()'),
      java: rs.java.replace('.toUpperCase()', '.toLowerCase()'),
      cpp: rs.cpp.replace('toupper', 'tolower'),
      c: rs.c.replace('toupper', 'tolower'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: `${solve(s, k)}\n` }),
  }));
})();

// 15. longer-contiguous-segments-of-ones-than-zeros
(() => {
  const rnd = makeRng(131215);
  const solve = (s) => {
    let m1 = 0, m0 = 0, c1 = 0, c0 = 0;
    for (const ch of s) {
      if (ch === '1') { c1++; c0 = 0; m1 = Math.max(m1, c1); }
      else { c0++; c1 = 0; m0 = Math.max(m0, c0); }
    }
    return m1 > m0 ? 'true' : 'false';
  };
  const cases = ['1101', '111000', '110100010'];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(20);
    let s = '';
    for (let j = 0; j < n; j++) s += String(rnd(2));
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip()\nm1=m0=c1=c0=0\nfor ch in s:\n    if ch=='1':c1+=1;c0=0;m1=max(m1,c1)\n    else:c0+=1;c1=0;m0=max(m0,c0)\nprint("true" if m1>m0 else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int m1=0,m0=0,c1=0,c0=0;for(char ch:s.toCharArray()){if(ch=='1'){c1++;c0=0;m1=Math.max(m1,c1);}else{c0++;c1=0;m0=Math.max(m0,c0);}}System.out.println(m1>m0?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int m1=0,m0=0,c1=0,c0=0;for(char ch:s){if(ch=='1'){c1++;c0=0;m1=max(m1,c1);}else{c0++;c1=0;m0=max(m0,c0);}}cout<<(m1>m0?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[105];if(scanf("%104s",s)!=1)return 0;int m1=0,m0=0,c1=0,c0=0;for(int i=0;s[i];i++){if(s[i]=='1'){c1++;c0=0;if(c1>m1)m1=c1;}else{c0++;c1=0;if(c0>m0)m0=c0;}}puts(m1>m0?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'longer-contiguous-segments-of-ones-than-zeros', title: 'Longer Contiguous Segments of Ones than Zeros',
    description: 'Return true if the longest contiguous segment of 1s is strictly longer than the longest contiguous segment of 0s.',
    inputFormat: 'Single binary string s.', outputFormat: 'true or false.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('m1>m0', 'm1>=m0'),
      java: rs.java.replace('m1>m0', 'm1>=m0'),
      cpp: rs.cpp.replace('m1>m0', 'm1>=m0'),
      c: rs.c.replace('m1>m0', 'm1>=m0'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 16. longest-continuous-increasing-subsequence
(() => {
  const rnd = makeRng(131216);
  const solve = (a) => {
    let cur = 1, best = 1;
    for (let i = 1; i < a.length; i++) {
      if (a[i] > a[i - 1]) cur++;
      else cur = 1;
      if (cur > best) best = cur;
    }
    return String(best);
  };
  const cases = [[1, 3, 5, 4, 7], [2, 2, 2, 2, 2], [1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];c=b=1\nfor i in range(1,len(a)):\n    c=c+1 if a[i]>a[i-1] else 1\n    b=max(b,c)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int c=1,b=1;for(int i=1;i<n;i++){c=a[i]>a[i-1]?c+1:1;b=Math.max(b,c);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int c=1,b=1;for(int i=1;i<n;i++){c=a[i]>a[i-1]?c+1:1;b=max(b,c);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[10005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int c=1,b=1;for(int i=1;i<n;i++){c=a[i]>a[i-1]?c+1:1;if(c>b)b=c;}printf("%d\\n",b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'longest-continuous-increasing-subsequence', title: 'Longest Continuous Increasing Subsequence',
    description: 'Return the length of the longest strictly increasing contiguous subarray.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^4',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
      java: rs.java.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
      cpp: rs.cpp.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
      c: rs.c.replace('a[i]>a[i-1]', 'a[i]>=a[i-1]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 17. longest-uncommon-subsequence-i
(() => {
  const rnd = makeRng(131217);
  const solve = (a, b) => String(a === b ? -1 : Math.max(a.length, b.length));
  const cases = [['aba', 'cdc'], ['aaa', 'bbb'], ['aaa', 'aaa']];
  for (let i = 0; i < 17; i++) {
    const la = 1 + rnd(10), lb = i % 3 === 0 ? la : 1 + rnd(10);
    let a = '';
    for (let j = 0; j < la; j++) a += String.fromCharCode(97 + rnd(4));
    let b = i % 3 === 0 ? a : '';
    if (i % 3 !== 0) for (let j = 0; j < lb; j++) b += String.fromCharCode(97 + rnd(4));
    cases.push([a, b]);
  }
  const rs = {
    python: `a=input().strip()\nb=input().strip()\nprint(-1 if a==b else max(len(a),len(b)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next(),b=sc.next();System.out.println(a.equals(b)?-1:Math.max(a.length(),b.length()));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string a,b;if(!(cin>>a>>b))return 0;cout<<(a==b?-1:(int)max(a.size(),b.size()))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char a[105],b[105];if(scanf("%104s%104s",a,b)!=2)return 0;int la=strlen(a),lb=strlen(b);printf("%d\\n",strcmp(a,b)==0?-1:(la>lb?la:lb));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'longest-uncommon-subsequence-i', title: 'Longest Uncommon Subsequence I',
    description: 'Return the length of the longest uncommon subsequence between strings a and b, or -1.',
    inputFormat: 'Line 1: a. Line 2: b.', outputFormat: 'Single integer.', constraints: '1 <= a.length, b.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(len(a),len(b))', 'min(len(a),len(b))'),
      java: rs.java.replace('Math.max', 'Math.min'),
      cpp: rs.cpp.replace('max(', 'min('),
      c: rs.c.replace('la>lb?la:lb', 'la<lb?la:lb'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
  }));
})();

// 18. magic-squares-in-grid
(() => {
  const rnd = makeRng(131218);
  const isMagic = (g, r, c) => {
    if (g[r + 1][c + 1] !== 5) return false;
    const seen = new Set();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const v = g[r + i][c + j];
      if (v < 1 || v > 9 || seen.has(v)) return false;
      seen.add(v);
    }
    for (let i = 0; i < 3; i++) {
      if (g[r + i][c] + g[r + i][c + 1] + g[r + i][c + 2] !== 15) return false;
      if (g[r][c + i] + g[r + 1][c + i] + g[r + 2][c + i] !== 15) return false;
    }
    return g[r][c] + g[r + 1][c + 1] + g[r + 2][c + 2] === 15 && g[r][c + 2] + g[r + 1][c + 1] + g[r + 2][c] === 15;
  };
  const solve = (g) => {
    let ans = 0;
    for (let i = 0; i + 2 < g.length; i++) for (let j = 0; j + 2 < g[0].length; j++) if (isMagic(g, i, j)) ans++;
    return String(ans);
  };
  const cases = [[[4, 3, 8, 4], [9, 5, 1, 9], [2, 7, 6, 2]], [[8]]];
  for (let i = 0; i < 18; i++) {
    const m = 3 + rnd(4), n = 3 + rnd(4);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(9)));
    if (i % 2 === 0) { const mg = [[4, 3, 8], [9, 5, 1], [2, 7, 6]]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g[r][c] = mg[r][c]; }
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\ndef ok(r,c):\n    if g[r+1][c+1]!=5:return False\n    vals=[g[r+i][c+j] for i in range(3) for j in range(3)]\n    if sorted(vals)!=list(range(1,10)):return False\n    for i in range(3):\n        if sum(g[r+i][c:c+3])!=15 or sum(g[r+k][c+i] for k in range(3))!=15:return False\n    return g[r][c]+g[r+2][c+2]==10 and g[r][c+2]+g[r+2][c]==10\nprint(sum(ok(i,j) for i in range(m-2) for j in range(n-2)))\n`,
    java: `import java.util.*;\npublic class Solution{static boolean ok(int[][]g,int r,int c){if(g[r+1][c+1]!=5)return false;int mask=0;for(int i=0;i<3;i++)for(int j=0;j<3;j++){int v=g[r+i][c+j];if(v<1||v>9||(mask&(1<<v))!=0)return false;mask|=1<<v;}for(int i=0;i<3;i++)if(g[r+i][c]+g[r+i][c+1]+g[r+i][c+2]!=15||g[r][c+i]+g[r+1][c+i]+g[r+2][c+i]!=15)return false;return g[r][c]+g[r+2][c+2]==10&&g[r][c+2]+g[r+2][c]==10;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int ans=0;for(int i=0;i+2<m;i++)for(int j=0;j+2<n;j++)if(ok(g,i,j))ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nbool ok(vector<vector<int>>&g,int r,int c){if(g[r+1][c+1]!=5)return false;int mask=0;for(int i=0;i<3;i++)for(int j=0;j<3;j++){int v=g[r+i][c+j];if(v<1||v>9||(mask&(1<<v)))return false;mask|=1<<v;}for(int i=0;i<3;i++)if(g[r+i][c]+g[r+i][c+1]+g[r+i][c+2]!=15||g[r][c+i]+g[r+1][c+i]+g[r+2][c+i]!=15)return false;return g[r][c]+g[r+2][c+2]==10&&g[r][c+2]+g[r+2][c]==10;}\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int ans=0;for(int i=0;i+2<m;i++)for(int j=0;j+2<n;j++)if(ok(g,i,j))ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[15][15];\nint ok(int r,int c){if(g[r+1][c+1]!=5)return 0;int mask=0;for(int i=0;i<3;i++)for(int j=0;j<3;j++){int v=g[r+i][c+j];if(v<1||v>9||(mask&(1<<v)))return 0;mask|=1<<v;}for(int i=0;i<3;i++)if(g[r+i][c]+g[r+i][c+1]+g[r+i][c+2]!=15||g[r][c+i]+g[r+1][c+i]+g[r+2][c+i]!=15)return 0;return g[r][c]+g[r+2][c+2]==10&&g[r][c+2]+g[r+2][c]==10;}\nint main(void){int m,n,ans=0;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);for(int i=0;i+2<m;i++)for(int j=0;j+2<n;j++)if(ok(i,j))ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'magic-squares-in-grid', title: 'Magic Squares In Grid',
    description: 'Count how many 3x3 contiguous subgrids are 1..9 magic squares.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 10',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('!=15', '!=14'),
      java: rs.java.replace('!=15', '!=14'),
      cpp: rs.cpp.replace('!=15', '!=14'),
      c: rs.c.replace('!=15', '!=14'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: solve(g) }),
  }));
})();

// 19. magical-string
(() => {
  const rnd = makeRng(131219);
  const solve = (n) => {
    const s = [1, 2, 2];
    let i = 2, num = 1;
    while (s.length < n) {
      for (let k = 0; k < s[i]; k++) s.push(num);
      num = 3 - num;
      i++;
    }
    let cnt = 0;
    for (let j = 0; j < n; j++) if (s[j] === 1) cnt++;
    return String(cnt);
  };
  const cases = [1, 2, 3, 4, 6, 10, 15, 25, 50, 100];
  for (let i = 0; i < 10; i++) cases.push(10 + rnd(500));
  const rs = {
    python: `n=int(input())\ns=[1,2,2];i=2;num=1\nwhile len(s)<n:\n    s.extend([num]*s[i]);num=3-num;i+=1\nprint(s[:n].count(1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]s=new int[Math.max(n+5,5)];s[0]=1;s[1]=2;s[2]=2;int len=3,i=2,num=1;while(len<n){for(int k=0;k<s[i]&&len<n;k++)s[len++]=num;num=3-num;i++;}int c=0;for(int j=0;j<n;j++)if(s[j]==1)c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>s={1,2,2};int i=2,num=1;while((int)s.size()<n){for(int k=0;k<s[i];k++)s.push_back(num);num=3-num;i++;}int c=0;for(int j=0;j<n;j++)if(s[j]==1)c++;cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint s[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;s[0]=1;s[1]=2;s[2]=2;int len=3,i=2,num=1;while(len<n){for(int k=0;k<s[i]&&len<n;k++)s[len++]=num;num=3-num;i++;}int c=0;for(int j=0;j<n;j++)if(s[j]==1)c++;printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'magical-string', title: 'Magical String',
    description: 'Return the number of 1s in the first n numbers of the Kolakoski-like magical string.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('.count(1)', '.count(2)'),
      java: rs.java.replace('s[j]==1', 's[j]==2'),
      cpp: rs.cpp.replace('s[j]==1', 's[j]==2'),
      c: rs.c.replace('s[j]==1', 's[j]==2'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
  }));
})();

// 20. magnetic-force-between-two-balls
(() => {
  const rnd = makeRng(131220);
  const solve = (pos, m) => {
    const a = [...pos].sort((x, y) => x - y);
    let l = 1, r = a[a.length - 1] - a[0], ans = 0;
    const ok = (d) => {
      let cnt = 1, prev = a[0];
      for (let i = 1; i < a.length; i++) if (a[i] - prev >= d) { cnt++; prev = a[i]; }
      return cnt >= m;
    };
    while (l <= r) {
      const mid = (l + r) >> 1;
      if (ok(mid)) { ans = mid; l = mid + 1; }
      else r = mid - 1;
    }
    return String(ans);
  };
  const cases = [[[1, 2, 3, 4, 7], 3], [[5, 4, 3, 2, 1, 1000000000], 2]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10);
    const s = new Set();
    while (s.size < n) s.add(1 + rnd(50));
    cases.push([[...s], 2 + rnd(n - 1)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];a=sorted(d[2:2+n])\ndef ok(x):\n    c=1;p=a[0]\n    for v in a[1:]:\n        if v-p>=x:c+=1;p=v\n    return c>=m\nl,r,ans=1,a[-1]-a[0],0\nwhile l<=r:\n    mid=(l+r)//2\n    if ok(mid):ans=mid;l=mid+1\n    else:r=mid-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int l=1,r=a[n-1]-a[0],ans=0;while(l<=r){int mid=l+(r-l)/2,c=1,p=a[0];for(int i=1;i<n;i++)if(a[i]-p>=mid){c++;p=a[i];}if(c>=m){ans=mid;l=mid+1;}else r=mid-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int l=1,r=a.back()-a[0],ans=0;while(l<=r){int mid=l+(r-l)/2,c=1,p=a[0];for(int i=1;i<n;i++)if(a[i]-p>=mid){c++;p=a[i];}if(c>=m){ans=mid;l=mid+1;}else r=mid-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int l=1,r=a[n-1]-a[0],ans=0;while(l<=r){int mid=l+(r-l)/2,c=1,p=a[0];for(int i=1;i<n;i++)if(a[i]-p>=mid){c++;p=a[i];}if(c>=m){ans=mid;l=mid+1;}else r=mid-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'magnetic-force-between-two-balls', title: 'Magnetic Force Between Two Balls',
    description: 'Place m balls in basket positions so that the minimum magnetic force between any two balls is maximized.',
    inputFormat: 'Line 1: n m. Line 2: position.', outputFormat: 'Single integer.', constraints: '2 <= m <= n <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans=mid', 'ans=mid-1'),
      java: rs.java.replace('ans=mid', 'ans=mid-1'),
      cpp: rs.cpp.replace('ans=mid', 'ans=mid-1'),
      c: rs.c.replace('ans=mid', 'ans=mid-1'),
    },
    pairs: cases, makeCase: ([a, m]) => ({ input: `${a.length} ${m}\n${a.join(' ')}\n`, output: solve(a, m) }),
  }));
})();

// 21. majority-element-ii
(() => {
  const rnd = makeRng(131221);
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    const res = [];
    for (const [k, v] of mp) if (v > Math.floor(a.length / 3)) res.push(k);
    res.sort((x, y) => x - y);
    return res.length ? res.join(' ') : 'NONE';
  };
  const cases = [[3, 2, 3], [1], [1, 2], [1, 2, 3]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(4)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];c=Counter(a)\nres=sorted(k for k,v in c.items() if v>len(a)//3)\nprint(" ".join(map(str,res)) if res else "NONE")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();mp.put(x,mp.getOrDefault(x,0)+1);}List<Integer>res=new ArrayList<>();for(var e:mp.entrySet())if(e.getValue()>n/3)res.add(e.getKey());Collections.sort(res);if(res.isEmpty())System.out.println("NONE");else{StringBuilder sb=new StringBuilder();for(int i=0;i<res.size();i++){if(i>0)sb.append(' ');sb.append(res.get(i));}System.out.println(sb);}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;mp[x]++;}vector<int>res;for(auto&[k,v]:mp)if(v>n/3)res.push_back(k);if(res.empty())cout<<"NONE\\n";else{for(int i=0;i<(int)res.size();i++)cout<<(i?" ":"")<<res[i];cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[50005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int any=0;for(int i=0;i<n;){int j=i;while(j<n&&a[j]==a[i])j++;if(j-i>n/3){printf("%s%d",any?" ":"",a[i]);any=1;}i=j;}if(!any)puts("NONE");else putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'majority-element-ii', title: 'Majority Element II',
    description: 'Return all elements appearing strictly more than floor(n/3) times in ascending order, or NONE.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Space-separated integers or NONE.', constraints: '1 <= n <= 5 * 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v>len(a)//3', 'v>=len(a)//3'),
      java: rs.java.replace('>n/3', '>=n/3'),
      cpp: rs.cpp.replace('v>n/3', 'v>=n/3'),
      c: rs.c.replace('j-i>n/3', 'j-i>=n/3'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${solve(a)}\n` }),
  }));
})();

// 22. make-number-of-distinct-characters-equal
(() => {
  const rnd = makeRng(131222);
  const solve = (w1, w2) => {
    const c1 = Array(26).fill(0), c2 = Array(26).fill(0);
    for (const ch of w1) c1[ch.charCodeAt(0) - 97]++;
    for (const ch of w2) c2[ch.charCodeAt(0) - 97]++;
    for (let i = 0; i < 26; i++) if (c1[i]) for (let j = 0; j < 26; j++) if (c2[j]) {
      c1[i]--; c1[j]++; c2[j]--; c2[i]++;
      let d1 = 0, d2 = 0;
      for (let k = 0; k < 26; k++) { if (c1[k] > 0) d1++; if (c2[k] > 0) d2++; }
      c1[i]++; c1[j]--; c2[j]++; c2[i]--;
      if (d1 === d2) return 'true';
    }
    return 'false';
  };
  const cases = [['ac', 'b'], ['abcc', 'aab'], ['abcde', 'fghij']];
  for (let i = 0; i < 17; i++) {
    let a = '', b = '';
    const la = 1 + rnd(8), lb = 1 + rnd(8);
    for (let j = 0; j < la; j++) a += String.fromCharCode(97 + rnd(6));
    for (let j = 0; j < lb; j++) b += String.fromCharCode(97 + rnd(6));
    cases.push([a, b]);
  }
  const rs = {
    python: `w1=input().strip();w2=input().strip()\nc1=[0]*26;c2=[0]*26\nfor ch in w1:c1[ord(ch)-97]+=1\nfor ch in w2:c2[ord(ch)-97]+=1\nok=False\nfor i in range(26):\n    if not c1[i]:continue\n    for j in range(26):\n        if not c2[j]:continue\n        c1[i]-=1;c1[j]+=1;c2[j]-=1;c2[i]+=1\n        if sum(x>0 for x in c1)==sum(x>0 for x in c2):ok=True\n        c1[i]+=1;c1[j]-=1;c2[j]+=1;c2[i]-=1\nprint("true" if ok else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next(),b=sc.next();int[]c1=new int[26],c2=new int[26];for(char c:a.toCharArray())c1[c-'a']++;for(char c:b.toCharArray())c2[c-'a']++;boolean ok=false;for(int i=0;i<26;i++)if(c1[i]>0)for(int j=0;j<26;j++)if(c2[j]>0){c1[i]--;c1[j]++;c2[j]--;c2[i]++;int d1=0,d2=0;for(int k=0;k<26;k++){if(c1[k]>0)d1++;if(c2[k]>0)d2++;}if(d1==d2)ok=true;c1[i]++;c1[j]--;c2[j]++;c2[i]--;}System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string a,b;if(!(cin>>a>>b))return 0;int c1[26]={},c2[26]={};for(char c:a)c1[c-'a']++;for(char c:b)c2[c-'a']++;bool ok=false;for(int i=0;i<26;i++)if(c1[i])for(int j=0;j<26;j++)if(c2[j]){c1[i]--;c1[j]++;c2[j]--;c2[i]++;int d1=0,d2=0;for(int k=0;k<26;k++){d1+=c1[k]>0;d2+=c2[k]>0;}if(d1==d2)ok=true;c1[i]++;c1[j]--;c2[j]++;c2[i]--;}cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar a[100005],b[100005];\nint main(void){if(scanf("%100004s%100004s",a,b)!=2)return 0;int c1[26]={0},c2[26]={0};for(int i=0;a[i];i++)c1[a[i]-'a']++;for(int i=0;b[i];i++)c2[b[i]-'a']++;int ok=0;for(int i=0;i<26;i++)if(c1[i])for(int j=0;j<26;j++)if(c2[j]){c1[i]--;c1[j]++;c2[j]--;c2[i]++;int d1=0,d2=0;for(int k=0;k<26;k++){d1+=c1[k]>0;d2+=c2[k]>0;}if(d1==d2)ok=1;c1[i]++;c1[j]--;c2[j]++;c2[i]--;}puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'make-number-of-distinct-characters-equal', title: 'Make Number of Distinct Characters Equal',
    description: 'Return true if swapping one character from word1 with one from word2 can make their distinct character counts equal.',
    inputFormat: 'Line 1: word1. Line 2: word2.', outputFormat: 'true or false.', constraints: '1 <= word1.length, word2.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('d1==d2', 'True').replace('sum(x>0 for x in c1)==sum(x>0 for x in c2)', 'sum(x>0 for x in c1)!=sum(x>0 for x in c2)'),
      java: rs.java.replace('d1==d2', 'd1!=d2'),
      cpp: rs.cpp.replace('d1==d2', 'd1!=d2'),
      c: rs.c.replace('d1==d2', 'd1!=d2'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: `${solve(a, b)}\n` }),
  }));
})();

// 23. make-string-a-subsequence-using-cyclic-increments
(() => {
  const rnd = makeRng(131223);
  const solve = (s1, s2) => {
    let j = 0;
    for (let i = 0; i < s1.length && j < s2.length; i++) {
      const a = s1.charCodeAt(i) - 97, b = s2.charCodeAt(j) - 97;
      if (a === b || (a + 1) % 26 === b) j++;
    }
    return j === s2.length ? 'true' : 'false';
  };
  const cases = [['abc', 'ad'], ['zc', 'ad'], ['ab', 'd']];
  for (let i = 0; i < 17; i++) {
    const l1 = 2 + rnd(12), l2 = 1 + rnd(l1);
    let s1 = '', s2 = '';
    for (let k = 0; k < l1; k++) s1 += String.fromCharCode(97 + rnd(26));
    for (let k = 0; k < l2; k++) s2 += String.fromCharCode(97 + rnd(26));
    cases.push([s1, s2]);
  }
  const rs = {
    python: `s1=input().strip();s2=input().strip();j=0\nfor c in s1:\n    if j<len(s2) and (ord(c)==ord(s2[j]) or (ord(c)-97+1)%26==ord(s2[j])-97):j+=1\nprint("true" if j==len(s2) else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s1=sc.next(),s2=sc.next();int j=0;for(int i=0;i<s1.length()&&j<s2.length();i++){int a=s1.charAt(i)-'a',b=s2.charAt(j)-'a';if(a==b||(a+1)%26==b)j++;}System.out.println(j==s2.length()?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s1,s2;if(!(cin>>s1>>s2))return 0;int j=0;for(int i=0;i<(int)s1.size()&&j<(int)s2.size();i++){int a=s1[i]-'a',b=s2[j]-'a';if(a==b||(a+1)%26==b)j++;}cout<<(j==(int)s2.size()?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s1[100005],s2[100005];\nint main(void){if(scanf("%100004s%100004s",s1,s2)!=2)return 0;int n=strlen(s1),m=strlen(s2),j=0;for(int i=0;i<n&&j<m;i++){int a=s1[i]-'a',b=s2[j]-'a';if(a==b||(a+1)%26==b)j++;}puts(j==m?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'make-string-a-subsequence-using-cyclic-increments', title: 'Make String a Subsequence Using Cyclic Increments',
    description: 'Return true if str2 can become a subsequence of str1 after incrementing some subset of str1 characters cyclically once.',
    inputFormat: 'Line 1: str1. Line 2: str2.', outputFormat: 'true or false.', constraints: '1 <= str1.length, str2.length <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or (ord(c)-97+1)%26==ord(s2[j])-97', ''),
      java: rs.java.replace('||(a+1)%26==b', ''),
      cpp: rs.cpp.replace('||(a+1)%26==b', ''),
      c: rs.c.replace('||(a+1)%26==b', ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: `${solve(a, b)}\n` }),
  }));
})();

// 24. make-two-arrays-equal-by-reversing-subarrays
(() => {
  const rnd = makeRng(131224);
  const solve = (t, a) => {
    const s1 = [...t].sort((x, y) => x - y), s2 = [...a].sort((x, y) => x - y);
    return s1.every((v, i) => v === s2[i]) ? 'true' : 'false';
  };
  const cases = [[[1, 2, 3, 4], [2, 4, 1, 3]], [[7], [7]], [[3, 7, 9], [3, 7, 11]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(10);
    const t = Array.from({ length: n }, () => 1 + rnd(20));
    const a = i % 2 === 0 ? [...t].sort(() => rnd(3) - 1) : Array.from({ length: n }, () => 1 + rnd(20));
    cases.push([t, a]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];print("true" if sorted(d[1:1+n])==sorted(d[1+n:1+2*n]) else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();Arrays.sort(a);Arrays.sort(b);System.out.println(Arrays.equals(a,b)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),b(n);for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<n;i++)cin>>b[i];sort(a.begin(),a.end());sort(b.begin(),b.end());cout<<(a==b?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[1005],b[1005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<n;i++)scanf("%d",b+i);qsort(a,n,sizeof(int),cmp);qsort(b,n,sizeof(int),cmp);int ok=1;for(int i=0;i<n;i++)if(a[i]!=b[i])ok=0;puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'make-two-arrays-equal-by-reversing-subarrays', title: 'Make Two Arrays Equal by Reversing Subarrays',
    description: 'Return true if arr can be made equal to target by reversing any number of non-empty subarrays.',
    inputFormat: 'Line 1: n. Line 2: target. Line 3: arr.', outputFormat: 'true or false.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(d[1:1+n])==sorted(d[1+n:1+2*n])', 'd[1:1+n]==d[1+n:1+2*n]'),
      java: rs.java.replace('Arrays.sort(a);Arrays.sort(b);', ''),
      cpp: rs.cpp.replace('sort(a.begin(),a.end());sort(b.begin(),b.end());', ''),
      c: rs.c.replace('qsort(a,n,sizeof(int),cmp);qsort(b,n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: ([t, a]) => ({ input: `${t.length}\n${t.join(' ')}\n${a.join(' ')}\n`, output: `${solve(t, a)}\n` }),
  }));
})();

// 25. matrix-diagonal-sum
(() => {
  const rnd = makeRng(131225);
  const solve = (g) => {
    const n = g.length;
    let s = 0;
    for (let i = 0; i < n; i++) {
      s += g[i][i];
      if (i !== n - 1 - i) s += g[i][n - 1 - i];
    }
    return String(s);
  };
  const cases = [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]], [[5]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(8);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => 1 + rnd(50))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[1+i*n:1+(i+1)*n] for i in range(n)]\nprint(sum(g[i][i]+(g[i][n-1-i] if i!=n-1-i else 0) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),s=0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x=sc.nextInt();if(i==j||i+j==n-1)s+=x;}System.out.println(s);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,s=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;cin>>x;if(i==j||i+j==n-1)s+=x;}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,s=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;scanf("%d",&x);if(i==j||i+j==n-1)s+=x;}printf("%d\\n",s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13L.push(buildBegSpec({
    slug: 'matrix-diagonal-sum', title: 'Matrix Diagonal Sum',
    description: 'Return the sum of the primary and secondary diagonals of an n x n matrix without double-counting the center.',
    inputFormat: 'Line 1: n. Next n lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if i!=n-1-i else 0', ''),
      java: rs.java.replace('i==j||i+j==n-1', 'i==j'),
      cpp: rs.cpp.replace('i==j||i+j==n-1', 'i==j'),
      c: rs.c.replace('i==j||i+j==n-1', 'i==j'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: solve(g) }),
  }));
})();

module.exports = { beginnerLegacyRepairBatch13L };
