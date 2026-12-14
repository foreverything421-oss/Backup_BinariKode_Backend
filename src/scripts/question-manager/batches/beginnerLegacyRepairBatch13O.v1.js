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
    originReference: `batches/beginnerLegacyRepairBatch13O.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13O.v1.js#${slug}`,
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

const beginnerLegacyRepairBatch13O = [];

// 1. number-of-distinct-averages
(() => {
  const rnd = makeRng(131501);
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    const st = new Set();
    for (let i = 0, j = s.length - 1; i < j; i++, j--) st.add(s[i] + s[j]);
    return String(st.size);
  };
  const cases = [[4, 1, 4, 0, 3, 5], [1, 100], [0, 1, 3, 2]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 * (1 + rnd(8)) }, () => rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);n=len(a)\nprint(len({a[i]+a[n-1-i] for i in range(n//2)}))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);Set<Integer>s=new HashSet<>();for(int i=0;i<n/2;i++)s.add(a[i]+a[n-1-i]);System.out.println(s.size());}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());unordered_set<int>s;for(int i=0;i<n/2;i++)s.insert(a[i]+a[n-1-i]);cout<<s.size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[105],seen[205];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int ans=0;for(int i=0;i<n/2;i++)if(!seen[a[i]+a[n-1-i]]){seen[a[i]+a[n-1-i]]=1;ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-distinct-averages', title: 'Number of Distinct Averages',
    description: 'Repeatedly remove min and max of nums; return the number of distinct averages.',
    inputFormat: 'Line 1: n (even). Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 100\n0 <= nums[i] <= 100',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(', '('),
      java: rs.java.replace('Arrays.sort(a);', ''),
      cpp: rs.cpp.replace('sort(a.begin(),a.end());', ''),
      c: rs.c.replace('qsort(a,n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 2. number-of-employees-who-met-the-target
(() => {
  const rnd = makeRng(131502);
  const solve = (a, t) => String(a.filter((x) => x >= t).length);
  const cases = [[[0, 1, 2, 3, 4], 2], [[5, 1, 4, 2, 2], 6]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 1 + rnd(12) }, () => rnd(20)), rnd(20)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,t=d[0],d[1];print(sum(x>=t for x in d[2:2+n]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),t=sc.nextInt(),c=0;for(int i=0;i<n;i++)if(sc.nextInt()>=t)c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,t,c=0,x;if(!(cin>>n>>t))return 0;for(int i=0;i<n;i++){cin>>x;if(x>=t)c++;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,t,c=0,x;if(scanf("%d%d",&n,&t)!=2)return 0;for(int i=0;i<n;i++){scanf("%d",&x);if(x>=t)c++;}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-employees-who-met-the-target', title: 'Number of Employees Who Met the Target',
    description: 'Count how many employees worked at least target hours.',
    inputFormat: 'Line 1: n target. Line 2: hours.', outputFormat: 'Single integer.', constraints: '1 <= n <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=t', '>t'),
      java: rs.java.replace('>=t', '>t'),
      cpp: rs.cpp.replace('>=t', '>t'),
      c: rs.c.replace('>=t', '>t'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length} ${t}\n${a.join(' ')}\n`, output: solve(a, t) }),
  }));
})();

// 3. number-of-pairs-of-interchangeable-rectangles
(() => {
  const rnd = makeRng(131503);
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (recs) => {
    const mp = new Map();
    let ans = 0n;
    for (const [w, h] of recs) {
      const g = gcd(w, h);
      const key = `${w / g}/${h / g}`;
      const c = mp.get(key) || 0n;
      ans += c;
      mp.set(key, c + 1n);
    }
    return String(ans);
  };
  const cases = [[[4, 8], [3, 6], [10, 20], [15, 30]], [[4, 5], [7, 8]]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => [1 + rnd(10), 1 + rnd(10)]));
  const rs = {
    python: `import sys,math\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];mp=defaultdict(int);ans=0\nfor i in range(n):\n    w,h=d[1+2*i],d[2+2*i];g=math.gcd(w,h);k=(w//g,h//g);ans+=mp[k];mp[k]+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Long,Long>mp=new HashMap<>();long ans=0;for(int i=0;i<n;i++){int w=sc.nextInt(),h=sc.nextInt(),g=gcd(w,h);long k=((long)(w/g)<<32)|(h/g);long c=mp.getOrDefault(k,0L);ans+=c;mp.put(k,c+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <numeric>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<long long,long long>mp;long long ans=0;for(int i=0;i<n;i++){int w,h;cin>>w>>h;int g=gcd(w,h);long long k=((long long)(w/g)<<32)|(h/g);ans+=mp[k]++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int w,h;}R;\nR r[100005];\nint gcd(int a,int b){return b==0?a:gcd(b,a%b);}\nint cmp(const void*a,const void*b){R*x=(R*)a,*y=(R*)b;if(x->w!=y->w)return (x->w>y->w)-(x->w<y->w);return (x->h>y->h)-(x->h<y->h);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int w,h;scanf("%d%d",&w,&h);int g=gcd(w,h);r[i]=(R){w/g,h/g};}qsort(r,n,sizeof(R),cmp);long long ans=0;for(int i=0;i<n;){int j=i;while(j<n&&r[j].w==r[i].w&&r[j].h==r[i].h)j++;long long c=j-i;ans+=c*(c-1)/2;i=j;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-pairs-of-interchangeable-rectangles', title: 'Number of Pairs of Interchangeable Rectangles',
    description: 'Count pairs of rectangles (i < j) with the same width-to-height ratio.',
    inputFormat: 'Line 1: n. Next n lines: width height.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('w//g,h//g', 'w,h'),
      java: rs.java.replace('w/g', 'w').replace('h/g', 'h'),
      cpp: rs.cpp.replace('w/g', 'w').replace('h/g', 'h'),
      c: rs.c.replace('w/g', 'w').replace('h/g', 'h'),
    },
    pairs: cases, makeCase: (recs) => ({ input: `${recs.length}\n${recs.map((x) => x.join(' ')).join('\n')}\n`, output: solve(recs) }),
  }));
})();

// 4. number-of-rectangles-that-can-form-the-largest-square
(() => {
  const rnd = makeRng(131504);
  const solve = (recs) => {
    let mx = 0, cnt = 0;
    for (const [l, w] of recs) {
      const s = Math.min(l, w);
      if (s > mx) { mx = s; cnt = 1; }
      else if (s === mx) cnt++;
    }
    return String(cnt);
  };
  const cases = [[[5, 8], [3, 9], [5, 12], [16, 5]], [[2, 3], [3, 7], [4, 3], [3, 7]]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => [1 + rnd(20), 1 + rnd(20)]));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];sides=[min(d[1+2*i],d[2+2*i]) for i in range(n)];mx=max(sides)\nprint(sides.count(mx))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mx=0,c=0;for(int i=0;i<n;i++){int s=Math.min(sc.nextInt(),sc.nextInt());if(s>mx){mx=s;c=1;}else if(s==mx)c++;}System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mx=0,c=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int l,w;cin>>l>>w;int s=min(l,w);if(s>mx){mx=s;c=1;}else if(s==mx)c++;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,mx=0,c=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int l,w;scanf("%d%d",&l,&w);int s=l<w?l:w;if(s>mx){mx=s;c=1;}else if(s==mx)c++;}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-rectangles-that-can-form-the-largest-square', title: 'Number Of Rectangles That Can Form The Largest Square',
    description: 'Count how many rectangles can cut a square of the maximum possible side length.',
    inputFormat: 'Line 1: n. Next n lines: l w.', outputFormat: 'Single integer.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(', 'max('),
      java: rs.java.replace('Math.min', 'Math.max'),
      cpp: rs.cpp.replace('min(', 'max('),
      c: rs.c.replace('l<w?l:w', 'l>w?l:w'),
    },
    pairs: cases, makeCase: (recs) => ({ input: `${recs.length}\n${recs.map((x) => x.join(' ')).join('\n')}\n`, output: solve(recs) }),
  }));
})();

// 5. number-of-segments-in-a-string
(() => {
  const rnd = makeRng(131505);
  const solve = (s) => {
    let c = 0;
    for (let i = 0; i < s.length; i++) if (s[i] !== ' ' && (i === 0 || s[i - 1] === ' ')) c++;
    return String(c);
  };
  const cases = ['Hello, my name is John', 'Hello', '   ', ' a  bc   d '];
  const words = ['abc', 'xy', 'z', 'hello', '123'];
  for (let i = 0; i < 16; i++) {
    const k = rnd(5);
    cases.push(' '.repeat(rnd(3)) + Array.from({ length: k }, () => words[rnd(words.length)]).join(' '.repeat(1 + rnd(3))) + ' '.repeat(rnd(3)));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().rstrip("\\r\\n")\nprint(len(s.split()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.hasNextLine()?sc.nextLine():"";int c=0;for(int i=0;i<s.length();i++)if(s.charAt(i)!=' '&&(i==0||s.charAt(i-1)==' '))c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;getline(cin,s);int c=0;for(int i=0;i<(int)s.size();i++)if(s[i]!=' '&&(i==0||s[i-1]==' '))c++;cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[1005];if(!fgets(s,sizeof(s),stdin)){puts("0");return 0;}int c=0;for(int i=0;s[i]&&s[i]!='\\n'&&s[i]!='\\r';i++)if(s[i]!=' '&&(i==0||s[i-1]==' '))c++;printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-segments-in-a-string', title: 'Number of Segments in a String',
    description: 'Return the number of non-space contiguous segments in string s.',
    inputFormat: 'Single line: string s.', outputFormat: 'Single integer.', constraints: '0 <= s.length <= 300',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s.split()', 's.split(" ")'),
      java: rs.java.replace("s.charAt(i)!=' '&&", ''),
      cpp: rs.cpp.replace("s[i]!=' '&&", ''),
      c: rs.c.replace("s[i]!=' '&&", ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

// 6. number-of-students-doing-homework-at-a-given-time
(() => {
  const rnd = makeRng(131506);
  const solve = (st, en, q) => {
    let c = 0;
    for (let i = 0; i < st.length; i++) if (st[i] <= q && q <= en[i]) c++;
    return String(c);
  };
  const cases = [[[1, 2, 3], [3, 2, 7], 4], [[4], [4], 4]];
  for (let i = 0; i < 18; i++) {
    const n = 1 + rnd(10);
    const st = Array.from({ length: n }, () => 1 + rnd(20));
    const en = st.map((x) => x + rnd(15));
    cases.push([st, en, 1 + rnd(30)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,q=d[0],d[1];st=d[2:2+n];en=d[2+n:2+2*n]\nprint(sum(st[i]<=q<=en[i] for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),q=sc.nextInt();int[]st=new int[n];for(int i=0;i<n;i++)st[i]=sc.nextInt();int c=0;for(int i=0;i<n;i++){int e=sc.nextInt();if(st[i]<=q&&q<=e)c++;}System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,q;if(!(cin>>n>>q))return 0;vector<int>st(n);for(int i=0;i<n;i++)cin>>st[i];int c=0;for(int i=0;i<n;i++){int e;cin>>e;if(st[i]<=q&&q<=e)c++;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint st[105];\nint main(void){int n,q;if(scanf("%d%d",&n,&q)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",st+i);int c=0;for(int i=0;i<n;i++){int e;scanf("%d",&e);if(st[i]<=q&&q<=e)c++;}printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-students-doing-homework-at-a-given-time', title: 'Number of Students Doing Homework at a Given Time',
    description: 'Return the number of students doing homework at queryTime (startTime[i] <= queryTime <= endTime[i]).',
    inputFormat: 'Line 1: n queryTime. Line 2: startTime. Line 3: endTime.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=q<=', '<q<'),
      java: rs.java.replace('<=q&&q<=', '<q&&q<'),
      cpp: rs.cpp.replace('<=q&&q<=', '<q&&q<'),
      c: rs.c.replace('<=q&&q<=', '<q&&q<'),
    },
    pairs: cases, makeCase: ([s, e, q]) => ({ input: `${s.length} ${q}\n${s.join(' ')}\n${e.join(' ')}\n`, output: solve(s, e, q) }),
  }));
})();

// 7. number-of-subarrays-with-bounded-maximum
(() => {
  const rnd = makeRng(131507);
  const solve = (a, L, R) => {
    const cnt = (b) => {
      let cur = 0, tot = 0;
      for (const x of a) { cur = x <= b ? cur + 1 : 0; tot += cur; }
      return tot;
    };
    return String(cnt(R) - cnt(L - 1));
  };
  const cases = [[[2, 1, 4, 3], 2, 3], [[2, 9, 2, 5, 6], 2, 8]];
  for (let i = 0; i < 18; i++) {
    const L = 1 + rnd(10), R = L + rnd(10);
    cases.push([Array.from({ length: 1 + rnd(15) }, () => rnd(25)), L, R]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,L,R=d[0],d[1],d[2];a=d[3:3+n]\ndef cnt(b):\n    c=t=0\n    for x in a:c=c+1 if x<=b else 0;t+=c\n    return t\nprint(cnt(R)-cnt(L-1))\n`,
    java: `import java.util.*;\npublic class Solution{static long cnt(int[]a,int b){long c=0,t=0;for(int x:a){c=x<=b?c+1:0;t+=c;}return t;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),L=sc.nextInt(),R=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();System.out.println(cnt(a,R)-cnt(a,L-1));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nlong long cnt(const vector<int>&a,int b){long long c=0,t=0;for(int x:a){c=x<=b?c+1:0;t+=c;}return t;}\nint main(){int n,L,R;if(!(cin>>n>>L>>R))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cout<<cnt(a,R)-cnt(a,L-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nlong long cnt(int n,int b){long long c=0,t=0;for(int i=0;i<n;i++){c=a[i]<=b?c+1:0;t+=c;}return t;}\nint main(void){int n,L,R;if(scanf("%d%d%d",&n,&L,&R)!=3)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);printf("%lld\\n",cnt(n,R)-cnt(n,L-1));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-subarrays-with-bounded-maximum', title: 'Number of Subarrays with Bounded Maximum',
    description: 'Count contiguous non-empty subarrays whose maximum element is in [left, right].',
    inputFormat: 'Line 1: n left right. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('L-1', 'L'),
      java: rs.java.replace('L-1', 'L'),
      cpp: rs.cpp.replace('L-1', 'L'),
      c: rs.c.replace('L-1', 'L'),
    },
    pairs: cases, makeCase: ([a, L, R]) => ({ input: `${a.length} ${L} ${R}\n${a.join(' ')}\n`, output: solve(a, L, R) }),
  }));
})();

// 8. number-of-subarrays-with-gcd-equal-to-k
(() => {
  const rnd = makeRng(131508);
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (a, k) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) {
      let g = 0;
      for (let j = i; j < a.length; j++) {
        g = gcd(g, a[j]);
        if (g === k) ans++;
        if (g < k) break;
      }
    }
    return String(ans);
  };
  const cases = [[[9, 3, 1, 2, 6, 3], 3], [[4], 7]];
  for (let i = 0; i < 18; i++) {
    const k = 1 + rnd(5);
    cases.push([Array.from({ length: 1 + rnd(12) }, () => k * (1 + rnd(6))), k]);
  }
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n];ans=0\nfor i in range(n):\n    g=0\n    for j in range(i,n):\n        g=math.gcd(g,a[j])\n        if g==k:ans+=1\n        elif g<k:break\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int ans=0;for(int i=0;i<n;i++){int g=0;for(int j=i;j<n;j++){g=gcd(g,a[j]);if(g==k)ans++;else if(g<k)break;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int ans=0;for(int i=0;i<n;i++){int g=0;for(int j=i;j<n;j++){g=gcd(g,a[j]);if(g==k)ans++;else if(g<k)break;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint gcd(int x,int y){return y==0?x:gcd(y,x%y);}\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int ans=0;for(int i=0;i<n;i++){int g=0;for(int j=i;j<n;j++){g=gcd(g,a[j]);if(g==k)ans++;else if(g<k)break;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-subarrays-with-gcd-equal-to-k', title: 'Number of Subarrays With GCD Equal to K',
    description: 'Return the number of subarrays of nums where the GCD of the subarray elements is k.',
    inputFormat: 'Line 1: n k. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('g==k', 'g%k==0'),
      java: rs.java.replace('g==k', 'g%k==0'),
      cpp: rs.cpp.replace('g==k', 'g%k==0'),
      c: rs.c.replace('g==k', 'g%k==0'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 9. number-of-subarrays-with-lcm-equal-to-k
(() => {
  const rnd = makeRng(131509);
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (a, k) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) {
      let l = 1;
      for (let j = i; j < a.length; j++) {
        l = (l / gcd(l, a[j])) * a[j];
        if (l === k) ans++;
        if (l > k) break;
      }
    }
    return String(ans);
  };
  const cases = [[[3, 6, 2, 7, 1], 6], [[3], 2]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(12)), 1 + rnd(15)]);
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n];ans=0\nfor i in range(n):\n    l=1\n    for j in range(i,n):\n        l=math.lcm(l,a[j])\n        if l==k:ans+=1\n        elif l>k:break\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static long gcd(long a,long b){return b==0?a:gcd(b,a%b);}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long k=sc.nextLong();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();int ans=0;for(int i=0;i<n;i++){long l=1;for(int j=i;j<n;j++){l=l/gcd(l,a[j])*a[j];if(l==k)ans++;else if(l>k)break;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\nint main(){int n;long long k;if(!(cin>>n>>k))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];int ans=0;for(int i=0;i<n;i++){long long l=1;for(int j=i;j<n;j++){l=lcm(l,a[j]);if(l==k)ans++;else if(l>k)break;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[1005];\nlong long gcd(long long x,long long y){return y==0?x:gcd(y,x%y);}\nint main(void){int n;long long k;if(scanf("%d%lld",&n,&k)!=2)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);int ans=0;for(int i=0;i<n;i++){long long l=1;for(int j=i;j<n;j++){l=l/gcd(l,a[j])*a[j];if(l==k)ans++;else if(l>k)break;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-subarrays-with-lcm-equal-to-k', title: 'Number of Subarrays With LCM Equal to K',
    description: 'Return the number of subarrays of nums where the LCM of the subarray elements is k.',
    inputFormat: 'Line 1: n k. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('l==k', 'k%l==0'),
      java: rs.java.replace('l==k', 'k%l==0'),
      cpp: rs.cpp.replace('l==k', 'k%l==0'),
      c: rs.c.replace('l==k', 'k%l==0'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 10. number-of-subsequences-that-satisfy-the-given-sum-condition
(() => {
  const rnd = makeRng(131510);
  const MOD = 1000000007;
  const solve = (nums, t) => {
    const a = [...nums].sort((x, y) => x - y);
    const n = a.length;
    const p2 = Array(n + 1).fill(1);
    for (let i = 1; i <= n; i++) p2[i] = (p2[i - 1] * 2) % MOD;
    let l = 0, r = n - 1, ans = 0;
    while (l <= r) {
      if (a[l] + a[r] <= t) { ans = (ans + p2[r - l]) % MOD; l++; }
      else r--;
    }
    return String(ans);
  };
  const cases = [[[3, 5, 6, 7], 9], [[3, 3, 6, 8], 10], [[2, 3, 3, 4, 6, 7], 12]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(25)), 2 + rnd(35)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,t=d[0],d[1];a=sorted(d[2:2+n]);MOD=10**9+7\np=[1]*(n+1)\nfor i in range(1,n+1):p[i]=p[i-1]*2%MOD\nl,r,ans=0,n-1,0\nwhile l<=r:\n    if a[l]+a[r]<=t:ans=(ans+p[r-l])%MOD;l+=1\n    else:r-=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),t=sc.nextInt(),MOD=1000000007;int[]a=new int[n],p=new int[n+1];p[0]=1;for(int i=0;i<n;i++){a[i]=sc.nextInt();p[i+1]=p[i]*2%MOD;}Arrays.sort(a);int l=0,r=n-1,ans=0;while(l<=r){if(a[l]+a[r]<=t){ans=(ans+p[r-l])%MOD;l++;}else r--;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,t;if(!(cin>>n>>t))return 0;const int MOD=1e9+7;vector<int>a(n),p(n+1,1);for(int i=0;i<n;i++){cin>>a[i];p[i+1]=p[i]*2%MOD;}sort(a.begin(),a.end());int l=0,r=n-1,ans=0;while(l<=r){if(a[l]+a[r]<=t){ans=(ans+p[r-l])%MOD;l++;}else r--;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],p[100005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n,t;if(scanf("%d%d",&n,&t)!=2)return 0;const int MOD=1000000007;p[0]=1;for(int i=0;i<n;i++){scanf("%d",a+i);p[i+1]=p[i]*2%MOD;}qsort(a,n,sizeof(int),cmp);int l=0,r=n-1,ans=0;while(l<=r){if(a[l]+a[r]<=t){ans=(ans+p[r-l])%MOD;l++;}else r--;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-subsequences-that-satisfy-the-given-sum-condition', title: 'Number of Subsequences That Satisfy the Given Sum Condition',
    description: 'Count non-empty subsequences where min + max <= target, modulo 10^9 + 7.',
    inputFormat: 'Line 1: n target. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=t', '<t'),
      java: rs.java.replace('<=t', '<t'),
      cpp: rs.cpp.replace('<=t', '<t'),
      c: rs.c.replace('<=t', '<t'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length} ${t}\n${a.join(' ')}\n`, output: solve(a, t) }),
  }));
})();

// 11. number-of-substrings-with-only-1s
(() => {
  const rnd = makeRng(131511);
  const MOD = 1000000007;
  const solve = (s) => {
    let cur = 0, ans = 0;
    for (const ch of s) {
      cur = ch === '1' ? cur + 1 : 0;
      ans = (ans + cur) % MOD;
    }
    return String(ans);
  };
  const cases = ['0110111', '101', '111111'];
  for (let i = 0; i < 17; i++) {
    let s = '';
    const n = 1 + rnd(20);
    for (let j = 0; j < n; j++) s += String(rnd(2));
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip();MOD=10**9+7;c=ans=0\nfor ch in s:c=c+1 if ch=='1' else 0;ans=(ans+c)%MOD\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();long c=0,ans=0,MOD=1000000007;for(char ch:s.toCharArray()){c=ch=='1'?c+1:0;ans=(ans+c)%MOD;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;long long c=0,ans=0,MOD=1000000007;for(char ch:s){c=ch=='1'?c+1:0;ans=(ans+c)%MOD;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100004s",s)!=1)return 0;long long c=0,ans=0,MOD=1000000007;for(int i=0;s[i];i++){c=s[i]=='1'?c+1:0;ans=(ans+c)%MOD;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-substrings-with-only-1s', title: 'Number of Substrings With Only 1s',
    description: 'Return the number of substrings with all characters 1, modulo 10^9 + 7.',
    inputFormat: 'Single binary string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans=(ans+c)%MOD', 'ans+=1'),
      java: rs.java.replace('ans=(ans+c)%MOD', 'ans+=1'),
      cpp: rs.cpp.replace('ans=(ans+c)%MOD', 'ans+=1'),
      c: rs.c.replace('ans=(ans+c)%MOD', 'ans+=1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

// 12. number-of-unequal-triplets-in-array
(() => {
  const rnd = makeRng(131512);
  const solve = (a) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] !== a[j]) {
      for (let k = j + 1; k < a.length; k++) if (a[i] !== a[k] && a[j] !== a[k]) ans++;
    }
    return String(ans);
  };
  const cases = [[4, 4, 2, 4, 3], [1, 1, 1, 1, 1]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 3 + rnd(12) }, () => 1 + rnd(6)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a);ans=0\nfor i in range(n):\n    for j in range(i+1,n):\n        if a[i]!=a[j]:\n            for k in range(j+1,n):ans+=(a[i]!=a[k] and a[j]!=a[k])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int ans=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(a[i]!=a[j])for(int k=j+1;k<n;k++)if(a[i]!=a[k]&&a[j]!=a[k])ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int ans=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(a[i]!=a[j])for(int k=j+1;k<n;k++)if(a[i]!=a[k]&&a[j]!=a[k])ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int ans=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(a[i]!=a[j])for(int k=j+1;k<n;k++)if(a[i]!=a[k]&&a[j]!=a[k])ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-unequal-triplets-in-array', title: 'Number of Unequal Triplets in Array',
    description: 'Count triplets (i < j < k) where nums[i], nums[j], and nums[k] are pairwise distinct.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '3 <= nums.length <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and a[j]!=a[k]', ''),
      java: rs.java.replace('&&a[j]!=a[k]', ''),
      cpp: rs.cpp.replace('&&a[j]!=a[k]', ''),
      c: rs.c.replace('&&a[j]!=a[k]', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 13. number-of-zero-filled-subarrays
(() => {
  const rnd = makeRng(131513);
  const solve = (a) => {
    let cur = 0, ans = 0n;
    for (const x of a) { cur = x === 0 ? cur + 1 : 0; ans += BigInt(cur); }
    return String(ans);
  };
  const cases = [[1, 3, 0, 0, 2, 0, 0, 4], [0, 0, 0, 2, 0, 0], [2, 10, 2019]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => (rnd(2) ? 0 : 1 + rnd(10))));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nc=ans=0\nfor x in d[1:1+d[0]]:c=c+1 if x==0 else 0;ans+=c\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long c=0,ans=0;for(int i=0;i<n;i++){c=sc.nextInt()==0?c+1:0;ans+=c;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;long long c=0,ans=0;for(int i=0;i<n;i++){int x;cin>>x;c=x==0?c+1:0;ans+=c;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long c=0,ans=0;for(int i=0;i<n;i++){int x;scanf("%d",&x);c=x==0?c+1:0;ans+=c;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'number-of-zero-filled-subarrays', title: 'Number of Zero-Filled Subarrays',
    description: 'Return the number of subarrays filled with 0.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans+=c', 'ans+=(x==0)'),
      java: rs.java.replace('ans+=c', 'ans+=(c>0?1:0)'),
      cpp: rs.cpp.replace('ans+=c', 'ans+=(c>0)'),
      c: rs.c.replace('ans+=c', 'ans+=(c>0)'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 14. occurrences-after-bigram
(() => {
  const rnd = makeRng(131514);
  const solve = (text, f, s) => {
    const ws = text.split(' ');
    const res = [];
    for (let i = 0; i + 2 < ws.length; i++) if (ws[i] === f && ws[i + 1] === s) res.push(ws[i + 2]);
    return res.length ? res.join(' ') : 'NONE';
  };
  const cases = [['alice is a good girl she is a good student', 'a', 'good'], ['we will we will rock you', 'we', 'will'], ['a b c', 'x', 'y']];
  const pool = ['we', 'will', 'rock', 'you', 'a', 'good'];
  for (let i = 0; i < 17; i++) {
    const ws = Array.from({ length: 3 + rnd(10) }, () => pool[rnd(pool.length)]);
    cases.push([ws.join(' '), pool[rnd(pool.length)], pool[rnd(pool.length)]]);
  }
  const rs = {
    python: `ws=input().split();f=input().strip();s=input().strip()\nres=[ws[i+2] for i in range(len(ws)-2) if ws[i]==f and ws[i+1]==s]\nprint(" ".join(res) if res else "NONE")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]ws=sc.nextLine().trim().split(" ");String f=sc.next(),s=sc.next();List<String>res=new ArrayList<>();for(int i=0;i+2<ws.length;i++)if(ws[i].equals(f)&&ws[i+1].equals(s))res.add(ws[i+2]);System.out.println(res.isEmpty()?"NONE":String.join(" ",res));}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){string line,f,s;if(!getline(cin,line))return 0;cin>>f>>s;istringstream iss(line);vector<string>ws;string w;while(iss>>w)ws.push_back(w);int any=0;for(int i=0;i+2<(int)ws.size();i++)if(ws[i]==f&&ws[i+1]==s){cout<<(any++?" ":"")<<ws[i+2];}if(!any)cout<<"NONE";cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar line[1005],f[15],s[15],ws[1005][15];\nint main(void){if(!fgets(line,sizeof(line),stdin))return 0;if(scanf("%14s%14s",f,s)!=2)return 0;int L=strlen(line);if(L&&line[L-1]=='\\n')line[--L]=0;int n=0;char*p=strtok(line," ");while(p){strcpy(ws[n++],p);p=strtok(NULL," ");}int any=0;for(int i=0;i+2<n;i++)if(!strcmp(ws[i],f)&&!strcmp(ws[i+1],s)){printf("%s%s",any++?" ":"",ws[i+2]);}if(!any)puts("NONE");else putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'occurrences-after-bigram', title: 'Occurrences After Bigram',
    description: 'Return all third words appearing immediately after "first second" in text, or NONE.',
    inputFormat: 'Line 1: text. Line 2: first. Line 3: second.', outputFormat: 'Space-separated words or NONE.', constraints: '1 <= text.length <= 1000',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and ws[i+1]==s', ''),
      java: rs.java.replace('&&ws[i+1].equals(s)', ''),
      cpp: rs.cpp.replace('&&ws[i+1]==s', ''),
      c: rs.c.replace('&&!strcmp(ws[i+1],s)', ''),
    },
    pairs: cases, makeCase: ([t, f, s]) => ({ input: `${t}\n${f}\n${s}\n`, output: `${solve(t, f, s)}\n` }),
  }));
})();

// 15. pairs-of-songs-with-total-durations-divisible-by-60
(() => {
  const rnd = makeRng(131515);
  const solve = (a) => {
    const cnt = Array(60).fill(0);
    let ans = 0;
    for (const x of a) {
      const r = x % 60;
      ans += cnt[(60 - r) % 60];
      cnt[r]++;
    }
    return String(ans);
  };
  const cases = [[30, 20, 150, 100, 40], [60, 60, 60]];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(200)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nc=[0]*60;ans=0\nfor x in d[1:1+d[0]]:r=x%60;ans+=c[(60-r)%60];c[r]+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]c=new long[60];long ans=0;for(int i=0;i<n;i++){int r=sc.nextInt()%60;ans+=c[(60-r)%60];c[r]++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;long long c[60]={},ans=0;for(int i=0;i<n;i++){int x;cin>>x;int r=x%60;ans+=c[(60-r)%60];c[r]++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;long long c[60]={0},ans=0;for(int i=0;i<n;i++){int x;scanf("%d",&x);int r=x%60;ans+=c[(60-r)%60];c[r]++;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'pairs-of-songs-with-total-durations-divisible-by-60', title: 'Pairs of Songs With Total Durations Divisible by 60',
    description: 'Return the number of pairs of songs whose total duration in seconds is divisible by 60.',
    inputFormat: 'Line 1: n. Line 2: time.', outputFormat: 'Single integer.', constraints: '1 <= time.length <= 6 * 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(60-r)%60', 'r'),
      java: rs.java.replace('(60-r)%60', 'r'),
      cpp: rs.cpp.replace('(60-r)%60', 'r'),
      c: rs.c.replace('(60-r)%60', 'r'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 16. partition-array-according-to-given-pivot
(() => {
  const rnd = makeRng(131516);
  const solve = (a, p) => [...a.filter((x) => x < p), ...a.filter((x) => x === p), ...a.filter((x) => x > p)].join(' ');
  const cases = [[[9, 12, 5, 10, 14, 3, 10], 10], [[-3, 4, 3, 2], 2]];
  for (let i = 0; i < 18; i++) {
    const a = Array.from({ length: 1 + rnd(12) }, () => rnd(21) - 10);
    cases.push([a, a[rnd(a.length)]]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,p=d[0],d[1];a=d[2:2+n]\nprint(" ".join(map(str,[x for x in a if x<p]+[x for x in a if x==p]+[x for x in a if x>p])))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),p=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();StringBuilder sb=new StringBuilder();for(int x:a)if(x<p){if(sb.length()>0)sb.append(' ');sb.append(x);}for(int x:a)if(x==p){if(sb.length()>0)sb.append(' ');sb.append(x);}for(int x:a)if(x>p){if(sb.length()>0)sb.append(' ');sb.append(x);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,p;if(!(cin>>n>>p))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int f=0;for(int x:a)if(x<p)cout<<(f++?" ":"")<<x;for(int x:a)if(x==p)cout<<(f++?" ":"")<<x;for(int x:a)if(x>p)cout<<(f++?" ":"")<<x;cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,p;if(scanf("%d%d",&n,&p)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int f=0;for(int i=0;i<n;i++)if(a[i]<p)printf("%s%d",f++?" ":"",a[i]);for(int i=0;i<n;i++)if(a[i]==p)printf("%s%d",f++?" ":"",a[i]);for(int i=0;i<n;i++)if(a[i]>p)printf("%s%d",f++?" ":"",a[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'partition-array-according-to-given-pivot', title: 'Partition Array According to Given Pivot',
    description: 'Rearrange nums preserving relative order so elements < pivot come first, then == pivot, then > pivot.',
    inputFormat: 'Line 1: n pivot. Line 2: nums.', outputFormat: 'n space-separated integers.', constraints: '1 <= nums.length <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('[x for x in a if x<p]+[x for x in a if x==p]+[x for x in a if x>p]', 'sorted(a)'),
      java: rs.java.replace('if(x<p)', 'if(true)').replace('if(x==p)', 'if(false)').replace('if(x>p)', 'if(false)'),
      cpp: rs.cpp.replace('if(x<p)', 'if(true)').replace('if(x==p)', 'if(false)').replace('if(x>p)', 'if(false)'),
      c: rs.c.replace('if(a[i]<p)', 'if(1)').replace('if(a[i]==p)', 'if(0)').replace('if(a[i]>p)', 'if(0)'),
    },
    pairs: cases, makeCase: ([a, p]) => ({ input: `${a.length} ${p}\n${a.join(' ')}\n`, output: `${solve(a, p)}\n` }),
  }));
})();

// 17. partition-array-into-disjoint-intervals
(() => {
  const rnd = makeRng(131517);
  const solve = (a) => {
    let leftMax = a[0], curMax = a[0], idx = 0;
    for (let i = 1; i < a.length; i++) {
      if (a[i] < leftMax) { idx = i; leftMax = curMax; }
      else curMax = Math.max(curMax, a[i]);
    }
    return String(idx + 1);
  };
  const cases = [[5, 0, 3, 8, 6], [1, 1, 1, 0, 6, 12], [1, 2]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];lm=cm=a[0];idx=0\nfor i in range(1,len(a)):\n    if a[i]<lm:idx=i;lm=cm\n    else:cm=max(cm,a[i])\nprint(idx+1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),lm=sc.nextInt(),cm=lm,idx=0;for(int i=1;i<n;i++){int x=sc.nextInt();if(x<lm){idx=i;lm=cm;}else cm=Math.max(cm,x);}System.out.println(idx+1);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int n,lm,cm,idx=0;if(!(cin>>n>>lm))return 0;cm=lm;for(int i=1;i<n;i++){int x;cin>>x;if(x<lm){idx=i;lm=cm;}else cm=max(cm,x);}cout<<idx+1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,lm,cm,idx=0;if(scanf("%d%d",&n,&lm)!=2)return 0;cm=lm;for(int i=1;i<n;i++){int x;scanf("%d",&x);if(x<lm){idx=i;lm=cm;}else if(x>cm)cm=x;}printf("%d\\n",idx+1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'partition-array-into-disjoint-intervals', title: 'Partition Array into Disjoint Intervals',
    description: 'Partition nums into non-empty left and right subarrays with every element in left <= every element in right, minimizing left.length.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]<lm', 'a[i]<=lm'),
      java: rs.java.replace('x<lm', 'x<=lm'),
      cpp: rs.cpp.replace('x<lm', 'x<=lm'),
      c: rs.c.replace('x<lm', 'x<=lm'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
  }));
})();

// 18. pass-the-pillow
(() => {
  const rnd = makeRng(131518);
  const solve = (n, t) => {
    const c = Math.floor(t / (n - 1)), r = t % (n - 1);
    return String(c % 2 === 0 ? 1 + r : n - r);
  };
  const cases = [[4, 5], [3, 2], [2, 10]];
  for (let i = 0; i < 17; i++) cases.push([2 + rnd(20), 1 + rnd(100)]);
  const rs = {
    python: `n,t=map(int,input().split())\nc,r=divmod(t,n-1)\nprint(1+r if c%2==0 else n-r)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),t=sc.nextInt(),c=t/(n-1),r=t%(n-1);System.out.println(c%2==0?1+r:n-r);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,t;if(!(cin>>n>>t))return 0;int c=t/(n-1),r=t%(n-1);cout<<(c%2==0?1+r:n-r)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,t;if(scanf("%d%d",&n,&t)!=2)return 0;int c=t/(n-1),r=t%(n-1);printf("%d\\n",c%2==0?1+r:n-r);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'pass-the-pillow', title: 'Pass the Pillow',
    description: 'n people stand in a line 1..n passing a pillow back and forth each second; return who holds it after time seconds.',
    inputFormat: 'Single line: n time.', outputFormat: 'Single integer.', constraints: '2 <= n <= 1000\n1 <= time <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n-r', '1+r'),
      java: rs.java.replace('n-r', '1+r'),
      cpp: rs.cpp.replace('n-r', '1+r'),
      c: rs.c.replace('n-r', '1+r'),
    },
    pairs: cases, makeCase: ([n, t]) => ({ input: `${n} ${t}\n`, output: solve(n, t) }),
  }));
})();

// 19. path-crossing
(() => {
  const rnd = makeRng(131519);
  const solve = (path) => {
    let x = 0, y = 0;
    const vis = new Set(['0,0']);
    for (const ch of path) {
      if (ch === 'N') y++; else if (ch === 'S') y--; else if (ch === 'E') x++; else x--;
      const k = `${x},${y}`;
      if (vis.has(k)) return 'true';
      vis.add(k);
    }
    return 'false';
  };
  const cases = ['NES', 'NESWW', 'NNNN'];
  const dirs = 'NSEW';
  for (let i = 0; i < 17; i++) {
    let s = '';
    const n = 1 + rnd(15);
    for (let j = 0; j < n; j++) s += dirs[rnd(4)];
    cases.push(s);
  }
  const rs = {
    python: `p=input().strip();x=y=0;vis={(0,0)};ok=False\nfor c in p:\n    if c=='N':y+=1\n    elif c=='S':y-=1\n    elif c=='E':x+=1\n    else:x-=1\n    if (x,y) in vis:ok=True;break\n    vis.add((x,y))\nprint("true" if ok else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String p=sc.next();int x=0,y=0;Set<Long>vis=new HashSet<>();vis.add(0L);boolean ok=false;for(char c:p.toCharArray()){if(c=='N')y++;else if(c=='S')y--;else if(c=='E')x++;else x--;long k=(((long)x)<<32)|(y&0xffffffffL);if(!vis.add(k)){ok=true;break;}}System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint main(){string p;if(!(cin>>p))return 0;int x=0,y=0;unordered_set<long long>vis={0};bool ok=false;for(char c:p){if(c=='N')y++;else if(c=='S')y--;else if(c=='E')x++;else x--;long long k=((long long)x<<32)|(unsigned int)y;if(!vis.insert(k).second){ok=true;break;}}cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar p[10005];\nint main(void){if(scanf("%10004s",p)!=1)return 0;int xs[10005]={0},ys[10005]={0},x=0,y=0,m=1,ok=0;for(int i=0;p[i];i++){if(p[i]=='N')y++;else if(p[i]=='S')y--;else if(p[i]=='E')x++;else x--;for(int j=0;j<m;j++)if(xs[j]==x&&ys[j]==y){ok=1;break;}if(ok)break;xs[m]=x;ys[m++]=y;}puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'path-crossing', title: 'Path Crossing',
    description: 'Return true if the path of N/S/E/W steps ever crosses itself (visits any point twice).',
    inputFormat: 'Single string path.', outputFormat: 'true or false.', constraints: '1 <= path.length <= 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('{(0,0)}', 'set()'),
      java: rs.java.replace('vis.add(0L);', ''),
      cpp: rs.cpp.replace('={0}', ''),
      c: rs.c.replace('m=1', 'm=0'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 20. percentage-of-letter-in-string
(() => {
  const rnd = makeRng(131520);
  const solve = (s, ch) => String(Math.floor((100 * [...s].filter((c) => c === ch).length) / s.length));
  const cases = [['foobar', 'o'], ['jjjj', 'k'], ['sgawtb', 's']];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(15);
    let s = '';
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(6));
    cases.push([s, String.fromCharCode(97 + rnd(6))]);
  }
  const rs = {
    python: `s=input().strip();ch=input().strip()\nprint(100*s.count(ch)//len(s))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();char ch=sc.next().charAt(0);int c=0;for(char x:s.toCharArray())if(x==ch)c++;System.out.println(100*c/s.length());}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;char ch;if(!(cin>>s>>ch))return 0;int c=0;for(char x:s)if(x==ch)c++;cout<<100*c/(int)s.size()<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[105],ch;if(scanf("%104s %c",s,&ch)!=2)return 0;int n=strlen(s),c=0;for(int i=0;i<n;i++)if(s[i]==ch)c++;printf("%d\\n",100*c/n);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'percentage-of-letter-in-string', title: 'Percentage of Letter in String',
    description: 'Return the floor percentage (0..100) of characters in s equal to letter.',
    inputFormat: 'Line 1: s. Line 2: letter.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('100*s.count(ch)//len(s)', 's.count(ch)'),
      java: rs.java.replace('100*c/s.length()', 'c'),
      cpp: rs.cpp.replace('100*c/(int)s.size()', 'c'),
      c: rs.c.replace('100*c/n', 'c'),
    },
    pairs: cases, makeCase: ([s, c]) => ({ input: `${s}\n${c}\n`, output: solve(s, c) }),
  }));
})();

// 21. positions-of-large-groups
(() => {
  const rnd = makeRng(131521);
  const solve = (s) => {
    const res = [];
    for (let i = 0; i < s.length;) {
      let j = i;
      while (j < s.length && s[j] === s[i]) j++;
      if (j - i >= 3) res.push(`${i} ${j - 1}`);
      i = j;
    }
    return res.length ? res.join('\n') : 'NONE';
  };
  const cases = ['abbxxxxzzy', 'abc', 'abcdddeeeeaabbbcd'];
  for (let i = 0; i < 17; i++) {
    let s = '';
    const n = 2 + rnd(15);
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(4));
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip();n=len(s);i=0;res=[]\nwhile i<n:\n    j=i\n    while j<n and s[j]==s[i]:j+=1\n    if j-i>=3:res.append(f"{i} {j-1}")\n    i=j\nprint("\\n".join(res) if res else "NONE")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length(),i=0;boolean any=false;while(i<n){int j=i;while(j<n&&s.charAt(j)==s.charAt(i))j++;if(j-i>=3){System.out.println(i+" "+(j-1));any=true;}i=j;}if(!any)System.out.println("NONE");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int n=s.size(),i=0,any=0;while(i<n){int j=i;while(j<n&&s[j]==s[i])j++;if(j-i>=3){cout<<i<<" "<<j-1<<"\\n";any=1;}i=j;}if(!any)cout<<"NONE\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[1005];\nint main(void){if(scanf("%1004s",s)!=1)return 0;int n=strlen(s),i=0,any=0;while(i<n){int j=i;while(j<n&&s[j]==s[i])j++;if(j-i>=3){printf("%d %d\\n",i,j-1);any=1;}i=j;}if(!any)puts("NONE");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'positions-of-large-groups', title: 'Positions of Large Groups',
    description: 'Return the [start, end] intervals of all contiguous character groups of length >= 3, or NONE.',
    inputFormat: 'Single string s.', outputFormat: 'Each interval "start end" on its own line, or NONE.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=3', '>3'),
      java: rs.java.replace('>=3', '>3'),
      cpp: rs.cpp.replace('>=3', '>3'),
      c: rs.c.replace('>=3', '>3'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 22. projection-area-of-3d-shapes
(() => {
  const rnd = makeRng(131522);
  const solve = (g) => {
    const n = g.length;
    let ans = 0;
    for (let i = 0; i < n; i++) {
      let rMax = 0, cMax = 0;
      for (let j = 0; j < n; j++) {
        if (g[i][j] > 0) ans++;
        rMax = Math.max(rMax, g[i][j]);
        cMax = Math.max(cMax, g[j][i]);
      }
      ans += rMax + cMax;
    }
    return String(ans);
  };
  const cases = [[[1, 2], [3, 4]], [[2]], [[1, 0], [0, 2]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(5);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(10))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[1+i*n:1+(i+1)*n] for i in range(n)]\nprint(sum(x>0 for r in g for x in r)+sum(max(r) for r in g)+sum(max(g[i][j] for i in range(n)) for j in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[][]g=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int ans=0;for(int i=0;i<n;i++){int rm=0,cm=0;for(int j=0;j<n;j++){if(g[i][j]>0)ans++;rm=Math.max(rm,g[i][j]);cm=Math.max(cm,g[j][i]);}ans+=rm+cm;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<vector<int>>g(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)cin>>g[i][j];int ans=0;for(int i=0;i<n;i++){int rm=0,cm=0;for(int j=0;j<n;j++){if(g[i][j]>0)ans++;rm=max(rm,g[i][j]);cm=max(cm,g[j][i]);}ans+=rm+cm;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[55][55];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);int ans=0;for(int i=0;i<n;i++){int rm=0,cm=0;for(int j=0;j<n;j++){if(g[i][j]>0)ans++;if(g[i][j]>rm)rm=g[i][j];if(g[j][i]>cm)cm=g[j][i];}ans+=rm+cm;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'projection-area-of-3d-shapes', title: 'Projection Area of 3D Shapes',
    description: 'Return the total area of the xy, yz, and zx projections of stacked 1x1x1 cubes on an n x n grid.',
    inputFormat: 'Line 1: n. Next n lines: n integers.', outputFormat: 'Single integer.', constraints: '1 <= n <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x>0', '1'),
      java: rs.java.replace('if(g[i][j]>0)ans++;', 'ans++;'),
      cpp: rs.cpp.replace('if(g[i][j]>0)ans++;', 'ans++;'),
      c: rs.c.replace('if(g[i][j]>0)ans++;', 'ans++;'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: solve(g) }),
  }));
})();

// 23. range-addition-ii
(() => {
  const rnd = makeRng(131523);
  const solve = (m, n, ops) => {
    let minR = m, minC = n;
    for (const [a, b] of ops) { minR = Math.min(minR, a); minC = Math.min(minC, b); }
    return String(minR * minC);
  };
  const cases = [[3, 3, [[2, 2], [3, 3]]], [3, 3, []]];
  for (let i = 0; i < 18; i++) {
    const m = 1 + rnd(20), n = 1 + rnd(20), k = rnd(8);
    cases.push([m, n, Array.from({ length: k }, () => [1 + rnd(m), 1 + rnd(n)])]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n,k=d[0],d[1],d[2];mr,mc=m,n\nfor i in range(k):mr=min(mr,d[3+2*i]);mc=min(mc,d[4+2*i])\nprint(mr*mc)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),k=sc.nextInt(),mr=m,mc=n;for(int i=0;i<k;i++){mr=Math.min(mr,sc.nextInt());mc=Math.min(mc,sc.nextInt());}System.out.println((long)mr*mc);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n,k;if(!(cin>>m>>n>>k))return 0;int mr=m,mc=n;for(int i=0;i<k;i++){int a,b;cin>>a>>b;mr=min(mr,a);mc=min(mc,b);}cout<<1LL*mr*mc<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int m,n,k;if(scanf("%d%d%d",&m,&n,&k)!=3)return 0;int mr=m,mc=n;for(int i=0;i<k;i++){int a,b;scanf("%d%d",&a,&b);if(a<mr)mr=a;if(b<mc)mc=b;}printf("%lld\\n",1LL*mr*mc);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'range-addition-ii', title: 'Range Addition II',
    description: 'After incrementing submatrices [0..a-1][0..b-1] for each op, return the count of maximum integers in the m x n matrix.',
    inputFormat: 'Line 1: m n k. Next k lines: a b.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 4 * 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mr*mc', 'm*n'),
      java: rs.java.replace('(long)mr*mc', '(long)m*n'),
      cpp: rs.cpp.replace('1LL*mr*mc', '1LL*m*n'),
      c: rs.c.replace('1LL*mr*mc', '1LL*m*n'),
    },
    pairs: cases, makeCase: ([m, n, ops]) => ({ input: `${m} ${n} ${ops.length}\n${ops.map((x) => x.join(' ')).join('\n')}${ops.length ? '\n' : ''}`, output: solve(m, n, ops) }),
  }));
})();

// 24. rank-transform-of-an-array
(() => {
  const rnd = makeRng(131524);
  const solve = (a) => {
    if (!a.length) return 'NONE';
    const uniq = [...new Set(a)].sort((x, y) => x - y);
    const rk = new Map(uniq.map((v, i) => [v, i + 1]));
    return a.map((x) => rk.get(x)).join(' ');
  };
  const cases = [[40, 10, 20, 30], [100, 100, 100], [37, 12, 28, 9, 100, 56, 80, 5, 12]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nrk={v:i+1 for i,v in enumerate(sorted(set(a)))}\nprint(" ".join(str(rk[x]) for x in a) if a else "NONE")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=b[i]=sc.nextInt();Arrays.sort(b);Map<Integer,Integer>rk=new HashMap<>();int r=1;for(int x:b)if(!rk.containsKey(x))rk.put(x,r++);StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(rk.get(a[i]));}System.out.println(n==0?"NONE":sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;if(!n){cout<<"NONE\\n";return 0;}vector<int>a(n),b(n);for(int i=0;i<n;i++){cin>>a[i];b[i]=a[i];}sort(b.begin(),b.end());b.erase(unique(b.begin(),b.end()),b.end());for(int i=0;i<n;i++)cout<<(i?" ":"")<<(lower_bound(b.begin(),b.end(),a[i])-b.begin()+1);cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],b[100005];\nint cmp(const void*x,const void*y){int vx=*(int*)x,vy=*(int*)y;return (vx>vy)-(vx<vy);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;if(!n){puts("NONE");return 0;}for(int i=0;i<n;i++){scanf("%d",a+i);b[i]=a[i];}qsort(b,n,sizeof(int),cmp);int m=0;for(int i=0;i<n;i++)if(!i||b[i]!=b[i-1])b[m++]=b[i];for(int i=0;i<n;i++){int l=0,r=m-1;while(l<r){int mid=(l+r)/2;if(b[mid]<a[i])l=mid+1;else r=mid;}printf("%s%d",i?" ":"",l+1);}putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'rank-transform-of-an-array', title: 'Rank Transform of an Array',
    description: 'Replace each element of arr with its 1-based rank among distinct values.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'n space-separated integers or NONE.', constraints: '0 <= arr.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+1', 'i'),
      java: rs.java.replace('r=1', 'r=0'),
      cpp: rs.cpp.replace('+1', ''),
      c: rs.c.replace('l+1', 'l'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${solve(a)}\n` }),
  }));
})();

// 25. ransom-note
(() => {
  const rnd = makeRng(131525);
  const solve = (rn, mag) => {
    const c = Array(26).fill(0);
    for (const ch of mag) c[ch.charCodeAt(0) - 97]++;
    for (const ch of rn) if (--c[ch.charCodeAt(0) - 97] < 0) return 'false';
    return 'true';
  };
  const cases = [['a', 'b'], ['aa', 'ab'], ['aa', 'aab']];
  for (let i = 0; i < 17; i++) {
    const l1 = 1 + rnd(10), l2 = 1 + rnd(15);
    let a = '', b = '';
    for (let j = 0; j < l1; j++) a += String.fromCharCode(97 + rnd(6));
    for (let j = 0; j < l2; j++) b += String.fromCharCode(97 + rnd(6));
    cases.push([a, b]);
  }
  const rs = {
    python: `from collections import Counter\nr=input().strip();m=input().strip()\nc=Counter(m)\nprint("true" if all(c[k]>=v for k,v in Counter(r).items()) else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String r=sc.next(),m=sc.next();int[]c=new int[26];for(char ch:m.toCharArray())c[ch-'a']++;boolean ok=true;for(char ch:r.toCharArray())if(--c[ch-'a']<0)ok=false;System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string r,m;if(!(cin>>r>>m))return 0;int c[26]={};for(char ch:m)c[ch-'a']++;bool ok=true;for(char ch:r)if(--c[ch-'a']<0)ok=false;cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar r[100005],m[100005];\nint main(void){if(scanf("%100004s%100004s",r,m)!=2)return 0;int c[26]={0},ok=1;for(int i=0;m[i];i++)c[m[i]-'a']++;for(int i=0;r[i];i++)if(--c[r[i]-'a']<0)ok=0;puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13O.push(buildBegSpec({
    slug: 'ransom-note', title: 'Ransom Note',
    description: 'Return true if ransomNote can be constructed using each letter from magazine at most once.',
    inputFormat: 'Line 1: ransomNote. Line 2: magazine.', outputFormat: 'true or false.', constraints: '1 <= ransomNote.length, magazine.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c[k]>=v', 'c[k]>0'),
      java: rs.java.replace('--c[ch-\'a\']<0', 'c[ch-\'a\']==0'),
      cpp: rs.cpp.replace('--c[ch-\'a\']<0', 'c[ch-\'a\']==0'),
      c: rs.c.replace('--c[r[i]-\'a\']<0', 'c[r[i]-\'a\']==0'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: `${solve(a, b)}\n` }),
  }));
})();

module.exports = { beginnerLegacyRepairBatch13O };
