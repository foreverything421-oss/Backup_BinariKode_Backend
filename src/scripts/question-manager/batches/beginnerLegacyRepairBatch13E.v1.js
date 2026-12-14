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
  difficultyScore = 4, estimatedTimeMinutes = 20,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Read the input carefully and watch edge cases.', 'Check 64-bit integer overflow and formatting.'],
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
    originReference: `batches/beginnerLegacyRepairBatch13E.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13E.v1.js#${slug}`,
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

let seed = 13052026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13E = [];

// 1. apply-discount-to-prices
{
  const solve = (s, d) => s.split(' ').map(w => {
    if (/^\$\d+$/.test(w)) {
      const v = Number(w.slice(1));
      return '$' + (v * (100 - d) / 100).toFixed(2);
    }
    return w;
  }).join(' ');
  const cases = [
    ['there are $1 $2 and 5$ candies in the shop', 50],
    ['1 2 $3 4 $5 $6 7 8$ $9 $10$', 100],
    ['$100 $0 $99', 25],
  ];
  for (let i = 0; i < 17; i++) {
    const words = Array.from({ length: 3 + rnd(6) }, () => rnd(2) ? ('$' + (1 + rnd(500))) : ('w' + rnd(20)));
    cases.push([words.join(' '), rnd(101)]);
  }
  const rs = {
    python: `import sys\nls=sys.stdin.read().splitlines()\ns=ls[0];d=int(ls[1]);out=[]\nfor w in s.split(' '):\n    if len(w)>1 and w[0]=='$' and w[1:].isdigit():out.append(f"\${int(w[1:])*(100-d)/100:.2f}")\n    else:out.append(w)\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.nextLine();int d=Integer.parseInt(sc.nextLine().trim());String[]ws=s.split(" ");StringBuilder sb=new StringBuilder();for(int i=0;i<ws.length;i++){if(i>0)sb.append(' ');String w=ws[i];boolean ok=w.length()>1&&w.charAt(0)=='$';for(int j=1;ok&&j<w.length();j++)if(!Character.isDigit(w.charAt(j)))ok=false;if(ok){double v=Double.parseDouble(w.substring(1))*(100-d)/100.0;sb.append(String.format(Locale.US,"$%.2f",v));}else sb.append(w);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <sstream>\n#include <cstdio>\nusing namespace std;\nint main(){string s,dstr;getline(cin,s);getline(cin,dstr);int d=stoi(dstr);istringstream iss(s);string w;bool f=1;while(iss>>w){if(!f)cout<<' ';f=0;bool ok=w.size()>1&&w[0]=='$';for(size_t i=1;ok&&i<w.size();i++)if(!isdigit(w[i]))ok=0;if(ok){double v=stod(w.substr(1))*(100-d)/100.0;printf("$%.2f",v);}else cout<<w;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\n#include <stdlib.h>\nchar s[100005];\nint main(void){int d;if(!fgets(s,sizeof(s),stdin))return 0;if(scanf("%d",&d)!=1)return 0;int n=strlen(s);while(n>0&&(s[n-1]=='\\n'||s[n-1]=='\\r'))s[--n]=0;char*p=strtok(s," ");int f=1;while(p){if(!f)putchar(32);f=0;int ok=p[0]=='$'&&p[1]!=0;for(int i=1;ok&&p[i];i++)if(!isdigit((unsigned char)p[i]))ok=0;if(ok)printf("$%.2f",strtod(p+1,NULL)*(100-d)/100.0);else printf("%s",p);p=strtok(NULL," ");}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'apply-discount-to-prices', title: 'Apply Discount to Prices',
    description: 'Apply discount% to every space-separated word of the form $<digits> and format discounted prices to 2 decimal places.',
    inputFormat: 'Line 1: sentence. Line 2: discount.', outputFormat: 'Updated sentence.', constraints: '1 <= sentence.length <= 10^5\n0 <= discount <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('100-d', 'd'),
      java: rs.java.replace('100-d', 'd'),
      cpp: rs.cpp.replace('100-d', 'd'),
      c: rs.c.replace('100-d', 'd'),
    },
    pairs: cases, makeCase: ([s, d]) => ({ input: `${s}\n${d}\n`, output: solve(s, d) }),
    explanations: ['$1 and $2 become $0.50 and $1.00.', '100% discount turns all valid prices to $0.00.'],
  }));
}

// 2. beautiful-pairs
{
  const solve = (a, b) => {
    const n = a.length;
    let best = 1e18, bi = 0, bj = 1;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const d = Math.abs(a[i] - a[j]) + Math.abs(b[i] - b[j]);
      if (d < best || (d === best && (i < bi || (i === bi && j < bj)))) {
        best = d; bi = i; bj = j;
      }
    }
    return `${bi} ${bj}`;
  };
  const cases = [[[1, 2, 3, 2, 4], [2, 3, 1, 2, 3]], [[1, 2, 4, 3, 2, 5], [1, 4, 2, 3, 5, 1]], [[0, 0], [0, 0]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15);
    cases.push([Array.from({ length: n }, () => rnd(n + 1)), Array.from({ length: n }, () => rnd(n + 1))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n]\npts=sorted((a[i],b[i],i) for i in range(n))\nans=(10**18,n,n)\ndef upd(p,q):\n    global ans\n    i,j=min(p[2],q[2]),max(p[2],q[2])\n    c=(abs(p[0]-q[0])+abs(p[1]-q[1]),i,j)\n    if c<ans:ans=c\nfor i in range(n-1):\n    if pts[i][0]==pts[i+1][0] and pts[i][1]==pts[i+1][1]:upd(pts[i],pts[i+1])\ndef dc(l,r):\n    if r-l<=3:\n        for i in range(l,r):\n            for j in range(i+1,r):upd(pts[i],pts[j])\n        return\n    m=(l+r)//2;mx=pts[m][0];dc(l,m);dc(m,r)\n    strip=sorted((p for p in pts[l:r] if abs(p[0]-mx)<=ans[0]),key=lambda p:p[1])\n    for i in range(len(strip)):\n        for j in range(i+1,len(strip)):\n            if strip[j][1]-strip[i][1]>ans[0]:break\n            upd(strip[i],strip[j])\ndc(0,n)\nprint(ans[1],ans[2])\n`,
    java: `import java.util.*;\npublic class Solution{\n    static long bd=Long.MAX_VALUE;static int bi=0,bj=1;\n    static void upd(int[]p,int[]q){long d=(long)Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);int i=Math.min(p[2],q[2]),j=Math.max(p[2],q[2]);if(d<bd||(d==bd&&(i<bi||(i==bi&&j<bj)))){bd=d;bi=i;bj=j;}}\n    static void dc(int[][]pts,int l,int r){\n        if(r-l<=8){for(int i=l;i<r;i++)for(int j=i+1;j<r;j++)upd(pts[i],pts[j]);return;}\n        int m=(l+r)>>>1,mx=pts[m][0];dc(pts,l,m);dc(pts,m,r);\n        List<int[]>st=new ArrayList<>();for(int i=l;i<r;i++)if(Math.abs(pts[i][0]-mx)<=bd)st.add(pts[i]);\n        st.sort(Comparator.comparingInt(p->p[1]));\n        for(int i=0;i<st.size();i++)for(int j=i+1;j<st.size()&&st.get(j)[1]-st.get(i)[1]<=bd;j++)upd(st.get(i),st.get(j));\n    }\n    public static void main(String[]z){\n        Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];\n        for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();\n        int[][]pts=new int[n][3];for(int i=0;i<n;i++){pts[i][0]=a[i];pts[i][1]=b[i];pts[i][2]=i;}\n        Arrays.sort(pts,(p,q)->p[0]!=q[0]?p[0]-q[0]:(p[1]!=q[1]?p[1]-q[1]:p[2]-q[2]));\n        dc(pts,0,n);System.out.println(bi+" "+bj);\n    }\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nstruct P{int x,y,i;};\nlong long bd=4e18;int bi=0,bj=1;\nvoid upd(const P&p,const P&q){long long d=(long long)abs(p.x-q.x)+abs(p.y-q.y);int i=min(p.i,q.i),j=max(p.i,q.i);if(d<bd||(d==bd&&(i<bi||(i==bi&&j<bj)))){bd=d;bi=i;bj=j;}}\nvoid dc(vector<P>&pts,int l,int r){\n    if(r-l<=8){for(int i=l;i<r;i++)for(int j=i+1;j<r;j++)upd(pts[i],pts[j]);return;}\n    int m=(l+r)/2,mx=pts[m].x;dc(pts,l,m);dc(pts,m,r);\n    vector<P>st;for(int i=l;i<r;i++)if(abs(pts[i].x-mx)<=bd)st.push_back(pts[i]);\n    sort(st.begin(),st.end(),[](const P&a,const P&b){return a.y<b.y;});\n    for(size_t i=0;i<st.size();i++)for(size_t j=i+1;j<st.size()&&st[j].y-st[i].y<=bd;j++)upd(st[i],st[j]);\n}\nint main(){int n;if(!(cin>>n))return 0;vector<P>pts(n);for(int i=0;i<n;i++){cin>>pts[i].x;pts[i].i=i;}cin>>n;for(int i=0;i<n;i++)cin>>pts[i].y;sort(pts.begin(),pts.end(),[](const P&a,const P&b){return a.x!=b.x?a.x<b.x:(a.y!=b.y?a.y<b.y:a.i<b.i);});dc(pts,0,n);cout<<bi<<' '<<bj<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int x,y,i;}P;\nP pts[100005],st[100005];long long bd=4000000000000000000LL;int bi=0,bj=1;\nint cmpx(const void*a,const void*b){const P*p=a,*q=b;if(p->x!=q->x)return p->x-q->x;if(p->y!=q->y)return p->y-q->y;return p->i-q->i;}\nint cmpy(const void*a,const void*b){return ((const P*)a)->y-((const P*)b)->y;}\nvoid upd(P p,P q){long long d=(long long)abs(p.x-q.x)+abs(p.y-q.y);int i=p.i<q.i?p.i:q.i,j=p.i>q.i?p.i:q.i;if(d<bd||(d==bd&&(i<bi||(i==bi&&j<bj)))){bd=d;bi=i;bj=j;}}\nvoid dc(int l,int r){\n    if(r-l<=8){for(int i=l;i<r;i++)for(int j=i+1;j<r;j++)upd(pts[i],pts[j]);return;}\n    int m=(l+r)/2,mx=pts[m].x;dc(l,m);dc(m,r);\n    int sn=0;for(int i=l;i<r;i++)if(abs(pts[i].x-mx)<=bd)st[sn++]=pts[i];\n    qsort(st,sn,sizeof(P),cmpy);\n    for(int i=0;i<sn;i++)for(int j=i+1;j<sn&&st[j].y-st[i].y<=bd;j++)upd(st[i],st[j]);\n}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&pts[i].x);pts[i].i=i;}scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",&pts[i].y);qsort(pts,n,sizeof(P),cmpx);dc(0,n);printf("%d %d\\n",bi,bj);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'beautiful-pairs', title: 'Beautiful Pairs',
    description: 'Find indices i < j minimizing |nums1[i]-nums1[j]| + |nums2[i]-nums2[j]| (lexicographically smallest pair on ties).',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2.', outputFormat: 'Two integers i j.', constraints: '2 <= n <= 10^5\n0 <= nums1[i], nums2[i] <= n',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['sorting-decisions'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i,j=min(p[2],q[2]),max(p[2],q[2])', 'i,j=p[2],q[2]'),
      java: rs.java.replace('int i=Math.min(p[2],q[2]),j=Math.max(p[2],q[2])', 'int i=p[2],j=q[2]'),
      cpp: rs.cpp.replace('int i=min(p.i,q.i),j=max(p.i,q.i)', 'int i=p.i,j=q.i'),
      c: rs.c.replace('int i=p.i<q.i?p.i:q.i,j=p.i>q.i?p.i:q.i', 'int i=p.i,j=q.i'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Indices 0 and 3 give distance 1.', 'Indices 0 and 4 give minimum distance.'],
  }));
}

// 3. best-position-for-a-service-centre
{
  const solve = (pts) => {
    const f = (x, y) => {
      let s = 0;
      for (const [px, py] of pts) s += Math.hypot(x - px, y - py);
      return s;
    };
    const fy = (x) => {
      let lo = 0, hi = 100;
      for (let it = 0; it < 60; it++) {
        const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
        if (f(x, m1) < f(x, m2)) hi = m2; else lo = m1;
      }
      return f(x, (lo + hi) / 2);
    };
    let lo = 0, hi = 100;
    for (let it = 0; it < 60; it++) {
      const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
      if (fy(m1) < fy(m2)) hi = m2; else lo = m1;
    }
    return fy((lo + hi) / 2).toFixed(5);
  };
  const cases = [[[0, 1], [1, 0], [1, 2], [2, 1]], [[1, 1], [3, 3]], [[5, 5]]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => [rnd(50), rnd(50)]));
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];pts=[(d[2+2*i],d[2+2*i+1]) for i in range(n)]\nf=lambda x,y:sum(math.hypot(x-px,y-py) for px,py in pts)\ndef fy(x):\n    l,r=0.0,100.0\n    for _ in range(60):\n        m1=l+(r-l)/3;m2=r-(r-l)/3\n        if f(x,m1)<f(x,m2):r=m2\n        else:l=m1\n    return f(x,(l+r)/2)\nl,r=0.0,100.0\nfor _ in range(60):\n    m1=l+(r-l)/3;m2=r-(r-l)/3\n    if fy(m1)<fy(m2):r=m2\n    else:l=m1\nprint(f"{fy((l+r)/2):.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int[][]pts;\n    static double f(double x,double y){double s=0;for(int[]p:pts)s+=Math.hypot(x-p[0],y-p[1]);return s;}\n    static double fy(double x){double l=0,r=100;for(int i=0;i<60;i++){double m1=l+(r-l)/3,m2=r-(r-l)/3;if(f(x,m1)<f(x,m2))r=m2;else l=m1;}return f(x,(l+r)/2);}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();pts=new int[n][2];for(int i=0;i<n;i++){pts[i][0]=sc.nextInt();pts[i][1]=sc.nextInt();}double l=0,r=100;for(int i=0;i<60;i++){double m1=l+(r-l)/3,m2=r-(r-l)/3;if(fy(m1)<fy(m2))r=m2;else l=m1;}System.out.printf(Locale.US,"%.5f%n",fy((l+r)/2));}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cmath>\n#include <cstdio>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<pair<double,double>>pts(n);for(int i=0;i<n;i++)cin>>pts[i].first>>pts[i].second;auto f=[&](double x,double y){double s=0;for(auto&p:pts)s+=hypot(x-p.first,y-p.second);return s;};auto fy=[&](double x){double l=0,r=100;for(int i=0;i<60;i++){double m1=l+(r-l)/3,m2=r-(r-l)/3;if(f(x,m1)<f(x,m2))r=m2;else l=m1;}return f(x,(l+r)/2);};double l=0,r=100;for(int i=0;i<60;i++){double m1=l+(r-l)/3,m2=r-(r-l)/3;if(fy(m1)<fy(m2))r=m2;else l=m1;}printf("%.5f\\n",fy((l+r)/2));return 0;}\n`,
    c: `#include <stdio.h>\ndouble px[55],py[55];int n;\ndouble my_sqrt(double v){if(v<=0)return 0;double x=v;for(int i=0;i<40;i++)x=0.5*(x+v/x);return x;}\ndouble f(double x,double y){double s=0;for(int i=0;i<n;i++)s+=my_sqrt((x-px[i])*(x-px[i])+(y-py[i])*(y-py[i]));return s;}\ndouble fy(double x){double l=0,r=100;for(int i=0;i<60;i++){double m1=l+(r-l)/3,m2=r-(r-l)/3;if(f(x,m1)<f(x,m2))r=m2;else l=m1;}return f(x,(l+r)/2);}\nint main(void){int c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%lf%lf",px+i,py+i);double l=0,r=100;for(int i=0;i<60;i++){double m1=l+(r-l)/3,m2=r-(r-l)/3;if(fy(m1)<fy(m2))r=m2;else l=m1;}printf("%.5f\\n",fy((l+r)/2));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'best-position-for-a-service-centre', title: 'Best Position for a Service Centre',
    description: 'Find the minimum sum of Euclidean distances from a chosen point to all given customer coordinates, formatted to 5 decimal places.',
    inputFormat: 'Line 1: n 2. Next n lines: x y.', outputFormat: 'Minimum total distance (5 decimal places).', constraints: '1 <= n <= 50\n0 <= x, y <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['binary-search'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sum(math.hypot(x-px,y-py)', 'sum(abs(x-px)+abs(y-py)'),
      java: rs.java.replace('Math.hypot(x-p[0],y-p[1])', 'Math.abs(x-p[0])+Math.abs(y-p[1])'),
      cpp: rs.cpp.replace('hypot(x-p.first,y-p.second)', 'abs(x-p.first)+abs(y-p.second)'),
      c: rs.c.replace('my_sqrt((x-px[i])*(x-px[i])+(y-py[i])*(y-py[i]))', '(x>px[i]?x-px[i]:px[i]-x)+(y>py[i]?y-py[i]:py[i]-y)'),
    },
    pairs: cases, makeCase: (pts) => ({ input: `${pts.length} 2\n${pts.map(p => p.join(' ')).join('\n')}\n`, output: solve(pts) }),
    explanations: ['Center (1, 1) gives total Euclidean distance 4.00000.', 'Midpoint (2, 2) gives 2*sqrt(2) = 2.82843.'],
  }));
}

// 4. brace-expansion
{
  const solve = (s) => {
    const grps = [];
    for (let i = 0; i < s.length;) {
      if (s[i] === '{') {
        const j = s.indexOf('}', i);
        grps.push(s.slice(i + 1, j).split(',').sort());
        i = j + 1;
      } else { grps.push([s[i]]); i++; }
    }
    let res = [''];
    for (const g of grps) {
      const nxt = [];
      for (const p of res) for (const c of g) nxt.push(p + c);
      res = nxt;
    }
    return res.join(' ');
  };
  const cases = ['{a,b}c{d,e}f', 'abcd', '{z,a}{b,c}'];
  for (let i = 0; i < 17; i++) {
    let s = '';
    for (let g = 0; g < 2 + rnd(3); g++) {
      if (rnd(2)) s += String.fromCharCode(97 + rnd(6));
      else {
        const c1 = String.fromCharCode(97 + rnd(6)), c2 = String.fromCharCode(97 + rnd(6));
        s += c1 === c2 ? c1 : `{${c1},${c2}}`;
      }
    }
    cases.push(s);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();grps=[];i=0\nwhile i<len(s):\n    if s[i]=='{':j=s.index('}',i);grps.append(sorted(s[i+1:j].split(',')));i=j+1\n    else:grps.append([s[i]]);i+=1\nres=['']\nfor g in grps:res=[p+c for p in res for c in g]\nprint(' '.join(res))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();List<List<String>>gs=new ArrayList<>();for(int i=0;i<s.length();){if(s.charAt(i)=='{'){int j=s.indexOf('}',i);String[]ps=s.substring(i+1,j).split(",");Arrays.sort(ps);gs.add(Arrays.asList(ps));i=j+1;}else{gs.add(List.of(""+s.charAt(i)));i++;}}List<String>res=List.of("");for(List<String>g:gs){List<String>nx=new ArrayList<>();for(String p:res)for(String c:g)nx.add(p+c);res=nx;}System.out.println(String.join(" ",res));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;vector<vector<string>>gs;for(size_t i=0;i<s.size();){if(s[i]=='{'){size_t j=s.find('}',i);vector<string>g;string cur;for(size_t k=i+1;k<j;k++){if(s[k]==','){g.push_back(cur);cur.clear();}else cur+=s[k];}g.push_back(cur);sort(g.begin(),g.end());gs.push_back(g);i=j+1;}else{gs.push_back({string(1,s[i])});i++;}}vector<string>res={""};for(auto&g:gs){vector<string>nx;for(auto&p:res)for(auto&c:g)nx.push_back(p+c);res=move(nx);}for(size_t i=0;i<res.size();i++){if(i)cout<<' ';cout<<res[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nchar s[64],gs[64][30][4];int gcnt[64],gn;\nchar cur[64];\nint cmp(const void*a,const void*b){return strcmp((const char*)a,(const char*)b);}\nvoid dfs(int idx,int len,int*fst){if(idx==gn){cur[len]=0;if(!*fst)putchar(32);*fst=0;printf("%s",cur);return;}for(int i=0;i<gcnt[idx];i++){cur[len]=gs[idx][i][0];dfs(idx+1,len+1,fst);}}\nint main(void){if(scanf("%60s",s)!=1)return 0;for(int i=0;s[i];){if(s[i]=='{'){int j=i+1,k=0;while(s[j]!='}'){if(s[j]!=','){gs[gn][k][0]=s[j];gs[gn][k][1]=0;k++;}j++;}qsort(gs[gn],k,4,cmp);gcnt[gn++]=k;i=j+1;}else{gs[gn][0][0]=s[i];gs[gn][0][1]=0;gcnt[gn++]=1;i++;}}int fst=1;dfs(0,0,&fst);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'brace-expansion', title: 'Brace Expansion',
    description: 'Expand a brace expression (no nested braces) into all possible words in lexicographical order, space-separated.',
    inputFormat: 'Single string s.', outputFormat: 'Space-separated sorted words.', constraints: '1 <= s.length <= 50',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("sorted(s[i+1:j].split(','))", "s[i+1:j].split(',')"),
      java: rs.java.replace('Arrays.sort(ps);', ''),
      cpp: rs.cpp.replace('sort(g.begin(),g.end());', ''),
      c: rs.c.replace('qsort(gs[gn],k,4,cmp);', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Expands to acdf acef bcdf bcef.', 'No braces -> abcd.'],
  }));
}

// 5. candy-crush
{
  const solve = (bd) => {
    const m = bd.length, n = bd[0].length;
    const g = bd.map(r => [...r]);
    while (true) {
      let todo = false;
      for (let r = 0; r < m; r++) for (let c = 0; c + 2 < n; c++) {
        const v = Math.abs(g[r][c]);
        if (v && v === Math.abs(g[r][c + 1]) && v === Math.abs(g[r][c + 2])) {
          g[r][c] = g[r][c + 1] = g[r][c + 2] = -v; todo = true;
        }
      }
      for (let r = 0; r + 2 < m; r++) for (let c = 0; c < n; c++) {
        const v = Math.abs(g[r][c]);
        if (v && v === Math.abs(g[r + 1][c]) && v === Math.abs(g[r + 2][c])) {
          g[r][c] = g[r + 1][c] = g[r + 2][c] = -v; todo = true;
        }
      }
      if (!todo) break;
      for (let c = 0; c < n; c++) {
        let wr = m - 1;
        for (let r = m - 1; r >= 0; r--) if (g[r][c] > 0) g[wr--][c] = g[r][c];
        while (wr >= 0) g[wr--][c] = 0;
      }
    }
    return g.map(r => r.join(' ')).join('\n');
  };
  const cases = [
    [[110, 5, 112, 113, 114], [210, 211, 5, 213, 214], [310, 311, 3, 313, 314], [410, 411, 412, 5, 414], [5, 1, 512, 3, 3], [610, 4, 1, 613, 614], [710, 1, 2, 713, 714], [810, 1, 2, 1, 1], [1, 1, 2, 2, 2], [4, 1, 4, 4, 1014]],
    [[1, 3, 5, 5, 2], [3, 4, 3, 3, 1], [3, 2, 4, 5, 2], [2, 4, 4, 5, 5], [1, 4, 4, 1, 1]],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 3 + rnd(4), n = 3 + rnd(4);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(4))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\nwhile True:\n    todo=False\n    for r in range(m):\n        for c in range(n-2):\n            v=abs(g[r][c])\n            if v and v==abs(g[r][c+1])==abs(g[r][c+2]):g[r][c]=g[r][c+1]=g[r][c+2]=-v;todo=True\n    for r in range(m-2):\n        for c in range(n):\n            v=abs(g[r][c])\n            if v and v==abs(g[r+1][c])==abs(g[r+2][c]):g[r][c]=g[r+1][c]=g[r+2][c]=-v;todo=True\n    if not todo:break\n    for c in range(n):\n        wr=m-1\n        for r in range(m-1,-1,-1):\n            if g[r][c]>0:g[wr][c]=g[r][c];wr-=1\n        while wr>=0:g[wr][c]=0;wr-=1\nprint('\\n'.join(' '.join(map(str,r)) for r in g))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();while(true){boolean todo=false;for(int r=0;r<m;r++)for(int c=0;c+2<n;c++){int v=Math.abs(g[r][c]);if(v!=0&&v==Math.abs(g[r][c+1])&&v==Math.abs(g[r][c+2])){g[r][c]=g[r][c+1]=g[r][c+2]=-v;todo=true;}}for(int r=0;r+2<m;r++)for(int c=0;c<n;c++){int v=Math.abs(g[r][c]);if(v!=0&&v==Math.abs(g[r+1][c])&&v==Math.abs(g[r+2][c])){g[r][c]=g[r+1][c]=g[r+2][c]=-v;todo=true;}}if(!todo)break;for(int c=0;c<n;c++){int wr=m-1;for(int r=m-1;r>=0;r--)if(g[r][c]>0)g[wr--][c]=g[r][c];while(wr>=0)g[wr--][c]=0;}}StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j>0)sb.append(' ');sb.append(g[i][j]);}sb.append('\\n');}System.out.print(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];while(1){bool todo=0;for(int r=0;r<m;r++)for(int c=0;c+2<n;c++){int v=abs(g[r][c]);if(v&&v==abs(g[r][c+1])&&v==abs(g[r][c+2])){g[r][c]=g[r][c+1]=g[r][c+2]=-v;todo=1;}}for(int r=0;r+2<m;r++)for(int c=0;c<n;c++){int v=abs(g[r][c]);if(v&&v==abs(g[r+1][c])&&v==abs(g[r+2][c])){g[r][c]=g[r+1][c]=g[r+2][c]=-v;todo=1;}}if(!todo)break;for(int c=0;c<n;c++){int wr=m-1;for(int r=m-1;r>=0;r--)if(g[r][c]>0)g[wr--][c]=g[r][c];while(wr>=0)g[wr--][c]=0;}}for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j)cout<<' ';cout<<g[i][j];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint g[55][55];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);while(1){int todo=0;for(int r=0;r<m;r++)for(int c=0;c+2<n;c++){int v=abs(g[r][c]);if(v&&v==abs(g[r][c+1])&&v==abs(g[r][c+2])){g[r][c]=g[r][c+1]=g[r][c+2]=-v;todo=1;}}for(int r=0;r+2<m;r++)for(int c=0;c<n;c++){int v=abs(g[r][c]);if(v&&v==abs(g[r+1][c])&&v==abs(g[r+2][c])){g[r][c]=g[r+1][c]=g[r+2][c]=-v;todo=1;}}if(!todo)break;for(int c=0;c<n;c++){int wr=m-1;for(int r=m-1;r>=0;r--)if(g[r][c]>0)g[wr--][c]=g[r][c];while(wr>=0)g[wr--][c]=0;}}for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j)putchar(32);printf("%d",g[i][j]);}putchar(10);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'candy-crush', title: 'Candy Crush',
    description: 'Repeatedly crush 3+ identical horizontal/vertical candies simultaneously and drop remaining candies down until stable.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'm lines of n integers.', constraints: '3 <= m, n <= 50\n1 <= board[i][j] <= 2000',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('while True:', 'for _ in range(1):'),
      java: rs.java.replace('while(true)', 'for(int _it=0;_it<1;_it++)'),
      cpp: rs.cpp.replace('while(1)', 'for(int _it=0;_it<1;_it++)'),
      c: rs.c.replace('while(1)', 'for(int _it=0;_it<1;_it++)'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Board stabilizes after crushing and dropping.', 'Cascading crushes finish cleanly.'],
  }));
}

// 6. coloring-a-border
{
  const solve = (grid, r0, c0, col) => {
    const m = grid.length, n = grid[0].length, orig = grid[r0][c0];
    const g = grid.map(r => [...r]);
    const vis = Array.from({ length: m }, () => Array(n).fill(false));
    const q = [[r0, c0]];
    vis[r0][c0] = true;
    const border = [];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      const [r, c] = q.shift();
      let isB = r === 0 || r === m - 1 || c === 0 || c === n - 1;
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
          if (grid[nr][nc] !== orig) isB = true;
          else if (!vis[nr][nc]) { vis[nr][nc] = true; q.push([nr, nc]); }
        }
      }
      if (isB) border.push([r, c]);
    }
    for (const [r, c] of border) g[r][c] = col;
    return g.map(r => r.join(' ')).join('\n');
  };
  const cases = [
    [[[1, 1], [1, 2]], 0, 0, 3],
    [[[1, 2, 2], [2, 3, 2]], 0, 1, 3],
    [[[1, 1, 1], [1, 1, 1], [1, 1, 1]], 1, 1, 2],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(4), n = 2 + rnd(4);
    cases.push([Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(3))), rnd(m), rnd(n), 4 + rnd(5)]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];r0,c0,col=d[2+m*n],d[3+m*n],d[4+m*n]\norig=g[r0][c0];vis=[[0]*n for _ in range(m)];vis[r0][c0]=1;q=deque([(r0,c0)]);bd=[]\nwhile q:\n    r,c=q.popleft();b=(r==0 or r==m-1 or c==0 or c==n-1)\n    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc=r+dr,c+dc\n        if 0<=nr<m and 0<=nc<n:\n            if g[nr][nc]!=orig:b=True\n            elif not vis[nr][nc]:vis[nr][nc]=1;q.append((nr,nc))\n    if b:bd.append((r,c))\nfor r,c in bd:g[r][c]=col\nprint('\\n'.join(' '.join(map(str,r)) for r in g))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int r0=sc.nextInt(),c0=sc.nextInt(),col=sc.nextInt(),orig=g[r0][c0];boolean[][]vis=new boolean[m][n];ArrayDeque<int[]>q=new ArrayDeque<>();List<int[]>bd=new ArrayList<>();q.add(new int[]{r0,c0});vis[r0][c0]=true;int[][]ds={{1,0},{-1,0},{0,1},{0,-1}};while(!q.isEmpty()){int[]cur=q.poll();int r=cur[0],c=cur[1];boolean b=(r==0||r==m-1||c==0||c==n-1);for(int[]d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n){if(g[nr][nc]!=orig)b=true;else if(!vis[nr][nc]){vis[nr][nc]=true;q.add(new int[]{nr,nc});}}}if(b)bd.add(cur);}for(int[]p:bd)g[p[0]][p[1]]=col;StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j>0)sb.append(' ');sb.append(g[i][j]);}sb.append('\\n');}System.out.print(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n)),vis(m,vector<int>(n,0));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int r0,c0,col;cin>>r0>>c0>>col;int orig=g[r0][c0];queue<pair<int,int>>q;vector<pair<int,int>>bd;q.push({r0,c0});vis[r0][c0]=1;int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(!q.empty()){auto[r,c]=q.front();q.pop();bool b=(r==0||r==m-1||c==0||c==n-1);for(auto&d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n){if(g[nr][nc]!=orig)b=1;else if(!vis[nr][nc]){vis[nr][nc]=1;q.push({nr,nc});}}}if(b)bd.push_back({r,c});}for(auto&p:bd)g[p.first][p.second]=col;for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j)cout<<' ';cout<<g[i][j];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint g[55][55],vis[55][55],qr[2505],qc[2505],br[2505],bc[2505];\nint main(void){int m,n,r0,c0,col;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);scanf("%d%d%d",&r0,&c0,&col);int orig=g[r0][c0],h=0,t=0,bn=0;qr[t]=r0;qc[t++]=c0;vis[r0][c0]=1;int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(h<t){int r=qr[h],c=qc[h++];int b=(r==0||r==m-1||c==0||c==n-1);for(int k=0;k<4;k++){int nr=r+ds[k][0],nc=c+ds[k][1];if(nr>=0&&nr<m&&nc>=0&&nc<n){if(g[nr][nc]!=orig)b=1;else if(!vis[nr][nc]){vis[nr][nc]=1;qr[t]=nr;qc[t++]=nc;}}}if(b){br[bn]=r;bc[bn++]=c;}}for(int i=0;i<bn;i++)g[br[i]][bc[i]]=col;for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j)putchar(32);printf("%d",g[i][j]);}putchar(10);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'coloring-a-border', title: 'Coloring A Border',
    description: 'Color only the border cells of the connected component containing (row, col) with the new color.',
    inputFormat: 'Line 1: m n. Next m lines: n integers. Last 3 lines: row, col, color.', outputFormat: 'm lines of n integers.', constraints: '1 <= m, n <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['graph-bfs'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if b:bd.append((r,c))', 'bd.append((r,c))'),
      java: rs.java.replace('if(b)bd.add(cur);', 'bd.add(cur);'),
      cpp: rs.cpp.replace('if(b)bd.push_back({r,c});', 'bd.push_back({r,c});'),
      c: rs.c.replace('if(b){', '{'),
    },
    pairs: cases, makeCase: ([g, r, c, col]) => ({ input: `${g.length} ${g[0].length}\n${g.map(x => x.join(' ')).join('\n')}\n${r}\n${c}\n${col}\n`, output: solve(g, r, c, col) }),
    explanations: ['Cells (0,0), (0,1), (1,0) are on the border.', 'Only the 2s in the component border are recolored.'],
  }));
}

// 7. combinations
{
  const solve = (n, k) => {
    const out = [], cur = [];
    const dfs = (st) => {
      if (cur.length === k) { out.push(cur.join(' ')); return; }
      for (let i = st; i <= n; i++) { cur.push(i); dfs(i + 1); cur.pop(); }
    };
    dfs(1);
    return out.join('\n');
  };
  const cases = [[4, 2], [1, 1], [5, 3], [3, 1]];
  for (let i = 0; i < 16; i++) { const n = 2 + rnd(6); cases.push([n, 1 + rnd(Math.min(n, 3))]); }
  const rs = {
    python: `import sys\nfrom itertools import combinations\nn,k=map(int,sys.stdin.read().split())\nprint('\\n'.join(' '.join(map(str,c)) for c in combinations(range(1,n+1),k)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n,k;static int[]c;static StringBuilder sb=new StringBuilder();\n    static void dfs(int st,int d){if(d==k){for(int i=0;i<k;i++){if(i>0)sb.append(' ');sb.append(c[i]);}sb.append('\\n');return;}for(int i=st;i<=n;i++){c[d]=i;dfs(i+1,d+1);}}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();k=sc.nextInt();c=new int[k];dfs(1,0);System.out.print(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint n,k;vector<int>c;\nvoid dfs(int st){if((int)c.size()==k){for(int i=0;i<k;i++){if(i)cout<<' ';cout<<c[i];}cout<<"\\n";return;}for(int i=st;i<=n;i++){c.push_back(i);dfs(i+1);c.pop_back();}}\nint main(){if(!(cin>>n>>k))return 0;dfs(1);return 0;}\n`,
    c: `#include <stdio.h>\nint n,k,c[25];\nvoid dfs(int st,int d){if(d==k){for(int i=0;i<k;i++){if(i)putchar(32);printf("%d",c[i]);}putchar(10);return;}for(int i=st;i<=n;i++){c[d]=i;dfs(i+1,d+1);}}\nint main(void){if(scanf("%d%d",&n,&k)!=2)return 0;dfs(1,0);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'combinations', title: 'Combinations',
    description: 'Return all combinations of k numbers chosen from 1..n in lexicographical order.',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: 'One combination per line.', constraints: '1 <= n <= 20\n1 <= k <= n',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('combinations(', 'permutations(').replace('import combinations', 'import permutations'),
      java: rs.java.replace('dfs(i+1,d+1)', 'dfs(1,d+1)'),
      cpp: rs.cpp.replace('dfs(i+1)', 'dfs(1)'),
      c: rs.c.replace('dfs(i+1,d+1)', 'dfs(1,d+1)'),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['All 6 pairs from 1..4.', 'Only [1].'],
  }));
}

// 8. complex-number-multiplication
{
  const parse = (s) => {
    const p = s.indexOf('+');
    return [Number(s.slice(0, p)), Number(s.slice(p + 1, -1))];
  };
  const solve = (s1, s2) => {
    const [a, b] = parse(s1), [c, d] = parse(s2);
    return `${a * c - b * d}+${a * d + b * c}i`;
  };
  const cases = [['1+1i', '1+1i'], ['1+-1i', '1+-1i'], ['0+0i', '2+3i']];
  for (let i = 0; i < 17; i++) cases.push([`${rnd(21) - 10}+${rnd(21) - 10}i`, `${rnd(21) - 10}+${rnd(21) - 10}i`]);
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\na,b=map(int,d[0][:-1].split('+'));c,e=map(int,d[1][:-1].split('+'))\nprint(f"{a*c-b*e}+{a*e+b*c}i")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]x=sc.next().replace("i","").split("\\\\+"),y=sc.next().replace("i","").split("\\\\+");int a=Integer.parseInt(x[0]),b=Integer.parseInt(x[1]),c=Integer.parseInt(y[0]),d=Integer.parseInt(y[1]);System.out.println((a*c-b*d)+"+"+(a*d+b*c)+"i");}}\n`,
    cpp: `#include <iostream>\n#include <cstdio>\nusing namespace std;\nint main(){int a,b,c,d;if(scanf("%d+%di %d+%di",&a,&b,&c,&d)!=4)return 0;printf("%d+%di\\n",a*c-b*d,a*d+b*c);return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a,b,c,d;if(scanf("%d+%di %d+%di",&a,&b,&c,&d)!=4)return 0;printf("%d+%di\\n",a*c-b*d,a*d+b*c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'complex-number-multiplication', title: 'Complex Number Multiplication',
    description: 'Multiply two complex numbers in "a+bi" format and return the result in "x+yi" format.',
    inputFormat: 'Line 1: num1. Line 2: num2.', outputFormat: 'Complex product string.', constraints: '-100 <= real, imag <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a*c-b*e', 'a*c+b*e'),
      java: rs.java.replace('a*c-b*d', 'a*c+b*d'),
      cpp: rs.cpp.replace('a*c-b*d', 'a*c+b*d'),
      c: rs.c.replace('a*c-b*d', 'a*c+b*d'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['(1+i)(1+i) = 0+2i.', '(1-i)(1-i) = 0+-2i.'],
  }));
}

// 9. concatenation-of-array
{
  const solve = (a) => [...a, ...a].join(' ');
  const cases = [[1, 2, 1], [1, 3, 2, 1], [5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(100)));
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\na=d[1:1+int(d[0])]\nprint(' '.join(a+a))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<2*n;i++){if(i>0)sb.append(' ');sb.append(a[i%n]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<2*n;i++){if(i)cout<<' ';cout<<a[i%n];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<2*n;i++){if(i)putchar(32);printf("%d",a[i%n]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'concatenation-of-array', title: 'Concatenation of Array',
    description: 'Return an array of length 2n formed by concatenating nums with itself.',
    inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: '2n space-separated integers.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a+a', 'a'),
      java: rs.java.replace('2*n', 'n'),
      cpp: rs.cpp.replace('2*n', 'n'),
      c: rs.c.replace('2*n', 'n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,2,1] concatenated gives 1 2 1 1 2 1.', '[1,3,2,1] twice.'],
  }));
}

// 10. confusing-number-ii
{
  const rot = { 0: 0, 1: 1, 6: 9, 8: 8, 9: 6 };
  const solve = (n) => {
    let ans = 0;
    const dfs = (cur, r, p) => {
      if (cur > n) return;
      if (cur !== r) ans++;
      for (const d of [0, 1, 6, 8, 9]) {
        if (cur === 0 && d === 0) continue;
        if (cur * 10 + d <= n) dfs(cur * 10 + d, rot[d] * p + r, p * 10);
      }
    };
    dfs(0, 0, 1);
    return String(ans);
  };
  const cases = [20, 100, 1, 6, 1000];
  for (let i = 0; i < 15; i++) cases.push(10 + rnd(5000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nrot={0:0,1:1,6:9,8:8,9:6};ans=0\ndef dfs(cur,r,p):\n    global ans\n    if cur!=r:ans+=1\n    for d in (0,1,6,8,9):\n        if cur==0 and d==0:continue\n        if cur*10+d<=n:dfs(cur*10+d,rot[d]*p+r,p*10)\ndfs(0,0,1)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static long n;static int ans=0;static int[]ds={0,1,6,8,9},rt={0,1,-1,-1,-1,-1,9,-1,8,6};\n    static void dfs(long cur,long r,long p){if(cur!=r)ans++;for(int d:ds){if(cur==0&&d==0)continue;if(cur*10+d<=n)dfs(cur*10+d,rt[d]*p+r,p*10);}}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextLong();dfs(0,0,1);System.out.println(ans);}\n}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nlong long n;int ans=0;int ds[5]={0,1,6,8,9},rt[10]={0,1,-1,-1,-1,-1,9,-1,8,6};\nvoid dfs(long long cur,long long r,long long p){if(cur!=r)ans++;for(int d:ds){if(!cur&&!d)continue;if(cur*10+d<=n)dfs(cur*10+d,rt[d]*p+r,p*10);}}\nint main(){if(!(cin>>n))return 0;dfs(0,0,1);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long n;int ans=0,ds[5]={0,1,6,8,9},rt[10]={0,1,-1,-1,-1,-1,9,-1,8,6};\nvoid dfs(long long cur,long long r,long long p){if(cur!=r)ans++;for(int i=0;i<5;i++){int d=ds[i];if(!cur&&!d)continue;if(cur*10+d<=n)dfs(cur*10+d,rt[d]*p+r,p*10);}}\nint main(void){if(scanf("%lld",&n)!=1)return 0;dfs(0,0,1);printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'confusing-number-ii', title: 'Confusing Number II',
    description: 'Count integers in [1, n] that remain valid numbers when rotated 180 degrees and differ from the original.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^9',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(0,1,6,8,9)', '(0,1,6,8)'),
      java: rs.java.replace('{0,1,6,8,9}', '{0,1,6,8}'),
      cpp: rs.cpp.replace('{0,1,6,8,9}', '{0,1,6,8}'),
      c: rs.c.replace('{0,1,6,8,9}', '{0,1,6,8}'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['6 confusing numbers <= 20: 6, 9, 10, 16, 18, 19.', '19 confusing numbers <= 100.'],
  }));
}

// 11. construct-the-lexicographically-largest-valid-sequence
{
  const solve = (n) => {
    const a = Array(2 * n - 1).fill(0), used = Array(n + 1).fill(false);
    const dfs = (i) => {
      if (i === a.length) return true;
      if (a[i] !== 0) return dfs(i + 1);
      for (let v = n; v >= 1; v--) {
        if (used[v]) continue;
        if (v === 1) {
          a[i] = 1; used[1] = true;
          if (dfs(i + 1)) return true;
          a[i] = 0; used[1] = false;
        } else if (i + v < a.length && a[i + v] === 0) {
          a[i] = a[i + v] = v; used[v] = true;
          if (dfs(i + 1)) return true;
          a[i] = a[i + v] = 0; used[v] = false;
        }
      }
      return false;
    };
    dfs(0);
    return a.join(' ');
  };
  const cases = [3, 5, 1, 2, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());a=[0]*(2*n-1);u=[0]*(n+1)\ndef dfs(i):\n    if i==len(a):return True\n    if a[i]:return dfs(i+1)\n    for v in range(n,0,-1):\n        if u[v]:continue\n        if v==1:\n            a[i]=1;u[1]=1\n            if dfs(i+1):return True\n            a[i]=0;u[1]=0\n        elif i+v<len(a) and a[i+v]==0:\n            a[i]=a[i+v]=v;u[v]=1\n            if dfs(i+1):return True\n            a[i]=a[i+v]=0;u[v]=0\n    return False\ndfs(0)\nprint(' '.join(map(str,a)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n;static int[]a;static boolean[]u;\n    static boolean dfs(int i){if(i==a.length)return true;if(a[i]!=0)return dfs(i+1);for(int v=n;v>=1;v--){if(u[v])continue;if(v==1){a[i]=1;u[1]=true;if(dfs(i+1))return true;a[i]=0;u[1]=false;}else if(i+v<a.length&&a[i+v]==0){a[i]=a[i+v]=v;u[v]=true;if(dfs(i+1))return true;a[i]=a[i+v]=0;u[v]=false;}}return false;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();a=new int[2*n-1];u=new boolean[n+1];dfs(0);StringBuilder sb=new StringBuilder();for(int i=0;i<a.length;i++){if(i>0)sb.append(' ');sb.append(a[i]);}System.out.println(sb);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint n;vector<int>a,u;\nbool dfs(int i){if(i==(int)a.size())return 1;if(a[i])return dfs(i+1);for(int v=n;v>=1;v--){if(u[v])continue;if(v==1){a[i]=1;u[1]=1;if(dfs(i+1))return 1;a[i]=0;u[1]=0;}else if(i+v<(int)a.size()&&!a[i+v]){a[i]=a[i+v]=v;u[v]=1;if(dfs(i+1))return 1;a[i]=a[i+v]=0;u[v]=0;}}return 0;}\nint main(){if(!(cin>>n))return 0;a.assign(2*n-1,0);u.assign(n+1,0);dfs(0);for(size_t i=0;i<a.size();i++){if(i)cout<<' ';cout<<a[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint n,a[45],u[25];\nint dfs(int i){if(i==2*n-1)return 1;if(a[i])return dfs(i+1);for(int v=n;v>=1;v--){if(u[v])continue;if(v==1){a[i]=1;u[1]=1;if(dfs(i+1))return 1;a[i]=0;u[1]=0;}else if(i+v<2*n-1&&!a[i+v]){a[i]=a[i+v]=v;u[v]=1;if(dfs(i+1))return 1;a[i]=a[i+v]=0;u[v]=0;}}return 0;}\nint main(void){if(scanf("%d",&n)!=1)return 0;dfs(0);for(int i=0;i<2*n-1;i++){if(i)putchar(32);printf("%d",a[i]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'construct-the-lexicographically-largest-valid-sequence', title: 'Construct the Lexicographically Largest Valid Sequence',
    description: 'Construct the lexicographically largest array of length 2n-1 containing 1 once and each 2..n twice at distance i.',
    inputFormat: 'Single integer n.', outputFormat: '2n-1 space-separated integers.', constraints: '1 <= n <= 20',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(n,0,-1)', 'range(1,n+1)'),
      java: rs.java.replace('int v=n;v>=1;v--', 'int v=1;v<=n;v++'),
      cpp: rs.cpp.replace('int v=n;v>=1;v--', 'int v=1;v<=n;v++'),
      c: rs.c.replace('int v=n;v>=1;v--', 'int v=1;v<=n;v++'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['[3,1,2,3,2] is lexicographically largest for n=3.', '[5,3,1,4,3,5,2,4,2] for n=5.'],
  }));
}

// 12. convex-polygon
{
  const solve = (pts) => {
    const n = pts.length;
    let prev = 0;
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n], [x2, y2] = pts[(i + 2) % n];
      const cp = (x1 - x0) * (y2 - y1) - (y1 - y0) * (x2 - x1);
      if (cp !== 0) {
        if (prev !== 0 && ((cp > 0) !== (prev > 0))) return 'false';
        prev = cp;
      }
    }
    return 'true';
  };
  const cases = [
    [[0, 0], [0, 5], [5, 5], [5, 0]],
    [[0, 0], [0, 10], [10, 10], [10, 0], [5, 5]],
    [[0, 0], [5, 0], [2, 3]],
  ];
  for (let i = 0; i < 17; i++) {
    if (i % 2 === 0) cases.push([[0, 0], [10 + rnd(5), 0], [10, 10 + rnd(5)], [0, 10]]);
    else cases.push([[0, 0], [10, 0], [5, 2], [10, 10], [0, 10]]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];pts=[(d[2+2*i],d[2+2*i+1]) for i in range(n)];prev=0\nfor i in range(n):\n    x0,y0=pts[i];x1,y1=pts[(i+1)%n];x2,y2=pts[(i+2)%n]\n    cp=(x1-x0)*(y2-y1)-(y1-y0)*(x2-x1)\n    if cp!=0:\n        if prev!=0 and (cp>0)!=(prev>0):print('false');sys.exit(0)\n        prev=cp\nprint('true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();long[]x=new long[n],y=new long[n];for(int i=0;i<n;i++){x[i]=sc.nextLong();y[i]=sc.nextLong();}long prev=0;for(int i=0;i<n;i++){int j=(i+1)%n,k=(i+2)%n;long cp=(x[j]-x[i])*(y[k]-y[j])-(y[j]-y[i])*(x[k]-x[j]);if(cp!=0){if(prev!=0&&(cp>0)!=(prev>0)){System.out.println("false");return;}prev=cp;}}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;vector<long long>x(n),y(n);for(int i=0;i<n;i++)cin>>x[i]>>y[i];long long prev=0;for(int i=0;i<n;i++){int j=(i+1)%n,k=(i+2)%n;long long cp=(x[j]-x[i])*(y[k]-y[j])-(y[j]-y[i])*(x[k]-x[j]);if(cp){if(prev&&(cp>0)!=(prev>0)){cout<<"false\\n";return 0;}prev=cp;}}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long x[10005],y[10005];\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%lld%lld",x+i,y+i);long long prev=0;for(int i=0;i<n;i++){int j=(i+1)%n,k=(i+2)%n;long long cp=(x[j]-x[i])*(y[k]-y[j])-(y[j]-y[i])*(x[k]-x[j]);if(cp){if(prev&&(cp>0)!=(prev>0)){puts("false");return 0;}prev=cp;}}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'convex-polygon', title: 'Convex Polygon',
    description: 'Given polygon vertices in order, return true if the polygon is convex.',
    inputFormat: 'Line 1: n 2. Next n lines: x y.', outputFormat: 'true or false.', constraints: '3 <= n <= 10^4\n-10^4 <= x, y <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("print('false')", "print('true')"),
      java: rs.java.replace('System.out.println("false")', 'System.out.println("true")'),
      cpp: rs.cpp.replace('cout<<"false\\n"', 'cout<<"true\\n"'),
      c: rs.c.replace('puts("false")', 'puts("true")'),
    },
    pairs: cases, makeCase: (pts) => ({ input: `${pts.length} 2\n${pts.map(p => p.join(' ')).join('\n')}\n`, output: solve(pts) }),
    explanations: ['Square is convex -> true.', 'Indent at (5,5) makes it non-convex -> false.'],
  }));
}

// 13. coordinate-with-maximum-network-quality
{
  const solve = (tws, rad) => {
    let bestQ = -1, bx = 0, by = 0;
    for (let x = 0; x <= 50; x++) for (let y = 0; y <= 50; y++) {
      let q = 0;
      for (const [tx, ty, tq] of tws) {
        const d2 = (x - tx) * (x - tx) + (y - ty) * (y - ty);
        if (d2 <= rad * rad) q += Math.floor(tq / (1 + Math.sqrt(d2)));
      }
      if (q > bestQ) { bestQ = q; bx = x; by = y; }
    }
    return `${bx} ${by}`;
  };
  const cases = [[[1, 2, 5], [2, 1, 7], [3, 1, 9]], 2];
  const allCases = [cases, [[[23, 11, 21]], 9], [[[1, 2, 13], [2, 1, 7], [0, 1, 9]], 2], [[[0, 0, 5], [1, 0, 5]], 1]];
  for (let i = 0; i < 17; i++) allCases.push([Array.from({ length: 1 + rnd(6) }, () => [rnd(20), rnd(20), 1 + rnd(30)]), 1 + rnd(10)]);
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];tws=[(d[2+3*i],d[2+3*i+1],d[2+3*i+2]) for i in range(n)];rad=d[2+3*n]\nbq,bx,by=-1,0,0\nfor x in range(51):\n    for y in range(51):\n        q=0\n        for tx,ty,tq in tws:\n            d2=(x-tx)**2+(y-ty)**2\n            if d2<=rad*rad:q+=int(tq/(1+math.sqrt(d2)))\n        if q>bq:bq,bx,by=q,x,y\nprint(bx,by)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]tw=new int[n][3];for(int i=0;i<n;i++){tw[i][0]=sc.nextInt();tw[i][1]=sc.nextInt();tw[i][2]=sc.nextInt();}int rad=sc.nextInt(),bq=-1,bx=0,by=0;for(int x=0;x<=50;x++)for(int y=0;y<=50;y++){int q=0;for(int[]t:tw){int d2=(x-t[0])*(x-t[0])+(y-t[1])*(y-t[1]);if(d2<=rad*rad)q+=(int)(t[2]/(1.0+Math.sqrt(d2)));}if(q>bq){bq=q;bx=x;by=y;}}System.out.println(bx+" "+by);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cmath>\nusing namespace std;\nint main(){int n,c,rad;if(!(cin>>n>>c))return 0;vector<int>tx(n),ty(n),tq(n);for(int i=0;i<n;i++)cin>>tx[i]>>ty[i]>>tq[i];cin>>rad;int bq=-1,bx=0,by=0;for(int x=0;x<=50;x++)for(int y=0;y<=50;y++){int q=0;for(int i=0;i<n;i++){int d2=(x-tx[i])*(x-tx[i])+(y-ty[i])*(y-ty[i]);if(d2<=rad*rad)q+=(int)(tq[i]/(1.0+sqrt((double)d2)));}if(q>bq){bq=q;bx=x;by=y;}}cout<<bx<<' '<<by<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint tx[55],ty[55],tq[55];\ndouble my_sqrt(double v){if(v<=0)return 0;double x=v;for(int i=0;i<35;i++)x=0.5*(x+v/x);return x;}\nint main(void){int n,c,rad;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d%d",tx+i,ty+i,tq+i);scanf("%d",&rad);int bq=-1,bx=0,by=0;for(int x=0;x<=50;x++)for(int y=0;y<=50;y++){int q=0;for(int i=0;i<n;i++){int d2=(x-tx[i])*(x-tx[i])+(y-ty[i])*(y-ty[i]);if(d2<=rad*rad)q+=(int)(tq[i]/(1.0+my_sqrt((double)d2)));}if(q>bq){bq=q;bx=x;by=y;}}printf("%d %d\\n",bx,by);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'coordinate-with-maximum-network-quality', title: 'Coordinate With Maximum Network Quality',
    description: 'Find the integer coordinate (x, y) with maximum total network quality from towers within radius (lexicographically smallest on ties).',
    inputFormat: 'Line 1: n 3. Next n lines: x y q. Last line: radius.', outputFormat: 'Two integers x y.', constraints: '1 <= n <= 50\n0 <= x, y, q <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('q>bq', 'q>=bq'),
      java: rs.java.replace('q>bq', 'q>=bq'),
      cpp: rs.cpp.replace('q>bq', 'q>=bq'),
      c: rs.c.replace('q>bq', 'q>=bq'),
    },
    pairs: allCases, makeCase: ([tws, r]) => ({ input: `${tws.length} 3\n${tws.map(t => t.join(' ')).join('\n')}\n${r}\n`, output: solve(tws, r) }),
    explanations: ['(2, 1) has maximum quality 13.', '(23, 11) is the tower itself.'],
  }));
}

// 14. count-houses-in-a-circular-street-ii
{
  const solve = (a) => String(a.length);
  const cases = [[[1, 1, 1, 1], 10], [[1, 0, 1, 1, 0], 5], [[0, 1], 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15), a = Array.from({ length: n }, () => rnd(2));
    a[0] = 1;
    cases.push([a, n + rnd(5)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n]\nidx=a.index(1);ans=1\nfor step in range(1,k+1):\n    p=(idx+step)%n\n    if a[p]==1:ans=step;a[p]=0\nprint(ans if any(x==0 for x in a) or n==1 else n)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt(),idx=0;while(a[idx]==0)idx++;int ans=0;for(int s=1;s<=k;s++){int p=(idx+s)%n;if(a[p]==1){ans=s;a[p]=0;}}System.out.println(ans==0?n:ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>k;int idx=0;while(a[idx]==0)idx++;int ans=0;for(int s=1;s<=k;s++){int p=(idx+s)%n;if(a[p]==1){ans=s;a[p]=0;}}cout<<(ans==0?n:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);int idx=0;while(a[idx]==0)idx++;int ans=0;for(int s=1;s<=k;s++){int p=(idx+s)%n;if(a[p]==1){ans=s;a[p]=0;}}printf("%d\\n",ans==0?n:ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-houses-in-a-circular-street-ii', title: 'Count Houses in a Circular Street II',
    description: 'Given a circular street of houses (1 = open door, 0 = closed, at least one open) and upper bound k >= n, determine the number of houses.',
    inputFormat: 'Line 1: n. Line 2: n bits. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= n <= k <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(1,k+1)', 'range(1,k)'),
      java: rs.java.replace('s<=k', 's<k'),
      cpp: rs.cpp.replace('s<=k', 's<k'),
      c: rs.c.replace('s<=k', 's<k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a) }),
    explanations: ['4 houses in the circular street.', '5 houses in the circular street.'],
  }));
}

// 15. count-nice-pairs-in-an-array
{
  const rev = (x) => Number(String(x).split('').reverse().join(''));
  const solve = (a) => {
    const mp = new Map(), MOD = 1000000007;
    let ans = 0;
    for (const x of a) {
      const k = x - rev(x), c = mp.get(k) || 0;
      ans = (ans + c) % MOD;
      mp.set(k, c + 1);
    }
    return String(ans);
  };
  const cases = [[42, 11, 1, 97], [13, 10, 35, 24, 76], [1, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => rnd(100)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];mp={};ans=0;M=10**9+7\nfor x in a:\n    k=x-int(str(x)[::-1]);c=mp.get(k,0);ans=(ans+c)%M;mp[k]=c+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int rev(int x){int r=0;while(x>0){r=r*10+x%10;x/=10;}return r;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();long ans=0;for(int i=0;i<n;i++){int x=sc.nextInt(),k=x-rev(x),c=mp.getOrDefault(k,0);ans=(ans+c)%1000000007L;mp.put(k,c+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint rev(int x){int r=0;while(x){r=r*10+x%10;x/=10;}return r;}\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;long long ans=0;for(int i=0;i<n;i++){int x;cin>>x;int k=x-rev(x);ans=(ans+mp[k]++)%1000000007LL;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint keys[100005];\nint rev(int x){int r=0;while(x){r=r*10+x%10;x/=10;}return r;}\nint cmp(const void*a,const void*b){return *(int*)a-*(int*)b;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);keys[i]=x-rev(x);}qsort(keys,n,sizeof(int),cmp);long long ans=0,cnt=1;for(int i=1;i<=n;i++){if(i<n&&keys[i]==keys[i-1])cnt++;else{ans=(ans+cnt*(cnt-1)/2)%1000000007LL;cnt=1;}}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-nice-pairs-in-an-array', title: 'Count Nice Pairs in an Array',
    description: 'Count pairs (i < j) where nums[i] + rev(nums[j]) == nums[j] + rev(nums[i]), modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] <= 10^9',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x-int(str(x)[::-1])', 'x+int(str(x)[::-1])'),
      java: rs.java.replace('x-rev(x)', 'x+rev(x)'),
      cpp: rs.cpp.replace('x-rev(x)', 'x+rev(x)'),
      c: rs.c.replace('x-rev(x)', 'x+rev(x)'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['(0,3) and (1,2) are nice pairs.', '4 nice pairs in total.'],
  }));
}

// 16. count-number-of-bad-pairs
{
  const solve = (a) => {
    const n = a.length, mp = new Map();
    let good = 0;
    for (let i = 0; i < n; i++) {
      const k = a[i] - i, c = mp.get(k) || 0;
      good += c; mp.set(k, c + 1);
    }
    return String((n * (n - 1)) / 2 - good);
  };
  const cases = [[4, 1, 3, 3], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 1 + rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];mp={};good=0\nfor i,x in enumerate(a):k=x-i;c=mp.get(k,0);good+=c;mp[k]=c+1\nprint(n*(n-1)//2-good)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();long good=0;for(int i=0;i<n;i++){int k=sc.nextInt()-i,c=mp.getOrDefault(k,0);good+=c;mp.put(k,c+1);}System.out.println((long)n*(n-1)/2-good);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;long long good=0;for(int i=0;i<n;i++){int x;cin>>x;good+=mp[x-i]++;}cout<<(long long)n*(n-1)/2-good<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint keys[100005];\nint cmp(const void*a,const void*b){return *(int*)a-*(int*)b;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);keys[i]=x-i;}qsort(keys,n,sizeof(int),cmp);long long good=0,cnt=1;for(int i=1;i<=n;i++){if(i<n&&keys[i]==keys[i-1])cnt++;else{good+=cnt*(cnt-1)/2;cnt=1;}}printf("%lld\\n",(long long)n*(n-1)/2-good);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-number-of-bad-pairs', title: 'Count Number of Bad Pairs',
    description: 'Count pairs (i < j) where j - i != nums[j] - nums[i].',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n*(n-1)//2-good', 'good'),
      java: rs.java.replace('(long)n*(n-1)/2-good', 'good'),
      cpp: rs.cpp.replace('(long long)n*(n-1)/2-good', 'good'),
      c: rs.c.replace('(long long)n*(n-1)/2-good', 'good'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['5 bad pairs in [4,1,3,3].', 'All pairs are good -> 0 bad pairs.'],
  }));
}

// 17. count-number-of-homogenous-substrings
{
  const solve = (s) => {
    let ans = 0, cur = 0;
    for (let i = 0; i < s.length; i++) {
      cur = (i > 0 && s[i] === s[i - 1]) ? cur + 1 : 1;
      ans = (ans + cur) % 1000000007;
    }
    return String(ans);
  };
  const cases = ['abbcccaa', 'xy', 'zzzzz'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(18) }, () => String.fromCharCode(97 + rnd(4))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();ans=cur=0;M=10**9+7\nfor i,c in enumerate(s):\n    cur=cur+1 if i and c==s[i-1] else 1;ans=(ans+cur)%M\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();long ans=0,cur=0;for(int i=0;i<s.length();i++){cur=(i>0&&s.charAt(i)==s.charAt(i-1))?cur+1:1;ans=(ans+cur)%1000000007L;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;long long ans=0,cur=0;for(size_t i=0;i<s.size();i++){cur=(i&&s[i]==s[i-1])?cur+1:1;ans=(ans+cur)%1000000007LL;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;long long ans=0,cur=0;for(int i=0;s[i];i++){cur=(i&&s[i]==s[i-1])?cur+1:1;ans=(ans+cur)%1000000007LL;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-number-of-homogenous-substrings', title: 'Count Number of Homogenous Substrings',
    description: 'Return the number of non-empty substrings of s where all characters are the same, modulo 10^9 + 7.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur+1', '1'),
      java: rs.java.replace('cur+1', '1'),
      cpp: rs.cpp.replace('cur+1', '1'),
      c: rs.c.replace('cur+1', '1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['13 homogenous substrings in "abbcccaa".', '2 homogenous substrings in "xy".'],
  }));
}

// 18. count-number-of-pairs-with-absolute-difference-k
{
  const solve = (a, k) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (Math.abs(a[i] - a[j]) === k) ans++;
    return String(ans);
  };
  const cases = [[[1, 2, 2, 1], 1], [[1, 3], 3], [[3, 2, 1, 5, 4], 2]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(15) }, () => 1 + rnd(15)), 1 + rnd(8)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];cnt={};ans=0\nfor x in a:ans+=cnt.get(x-k,0)+cnt.get(x+k,0);cnt[x]=cnt.get(x,0)+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt(),ans=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(Math.abs(a[i]-a[j])==k)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k,ans=0;cin>>k;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(abs(a[i]-a[j])==k)ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[205];\nint main(void){int n,k,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(abs(a[i]-a[j])==k)ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-number-of-pairs-with-absolute-difference-k', title: 'Count Number of Pairs With Absolute Difference K',
    description: 'Count pairs (i < j) such that |nums[i] - nums[j]| == k.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 200\n1 <= nums[i] <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('+cnt.get(x+k,0)', ''),
      java: rs.java.replace('Math.abs(a[i]-a[j])==k', 'a[i]-a[j]==k'),
      cpp: rs.cpp.replace('abs(a[i]-a[j])==k', 'a[i]-a[j]==k'),
      c: rs.c.replace('abs(a[i]-a[j])==k', 'a[i]-a[j]==k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['4 pairs with difference 1.', '0 pairs with difference 3.'],
  }));
}

// 19. count-odd-numbers-in-an-interval-range
{
  const solve = (l, h) => String(Math.floor((h + 1) / 2) - Math.floor(l / 2));
  const cases = [[3, 7], [8, 10], [0, 0], [1, 1], [0, 10]];
  for (let i = 0; i < 15; i++) { const l = rnd(1000); cases.push([l, l + rnd(1000)]); }
  const rs = {
    python: `import sys\nl,h=map(int,sys.stdin.read().split())\nprint((h+1)//2-l//2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int l=sc.nextInt(),h=sc.nextInt();System.out.println((h+1)/2-l/2);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int l,h;if(!(cin>>l>>h))return 0;cout<<(h+1)/2-l/2<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int l,h;if(scanf("%d%d",&l,&h)!=2)return 0;printf("%d\\n",(h+1)/2-l/2);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-odd-numbers-in-an-interval-range', title: 'Count Odd Numbers in an Interval Range',
    description: 'Count the odd numbers between low and high inclusive.',
    inputFormat: 'Line 1: low. Line 2: high.', outputFormat: 'Single integer.', constraints: '0 <= low <= high <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(h+1)//2', 'h//2'),
      java: rs.java.replace('(h+1)/2', 'h/2'),
      cpp: rs.cpp.replace('(h+1)/2', 'h/2'),
      c: rs.c.replace('(h+1)/2', 'h/2'),
    },
    pairs: cases, makeCase: ([l, h]) => ({ input: `${l}\n${h}\n`, output: solve(l, h) }),
    explanations: ['3, 5, 7 -> 3 odd numbers.', 'Only 9 -> 1 odd number.'],
  }));
}

// 20. count-of-matches-in-tournament
{
  const solve = (n) => String(n - 1);
  const cases = [7, 14, 1, 2, 3, 200];
  for (let i = 0; i < 14; i++) cases.push(1 + rnd(199));
  const rs = {
    python: `import sys\nprint(int(sys.stdin.read().strip())-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(sc.nextInt()-1);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;cout<<n-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;printf("%d\\n",n-1);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-of-matches-in-tournament', title: 'Count of Matches in Tournament',
    description: 'Return the total number of matches played in a single-elimination tournament with n teams.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 200',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-1', ''),
      java: rs.java.replace('-1', ''),
      cpp: rs.cpp.replace('-1', ''),
      c: rs.c.replace('-1', ''),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['7 teams -> 6 matches.', '14 teams -> 13 matches.'],
  }));
}

// 21. count-operations-to-obtain-zero
{
  const solve = (a, b) => {
    let ans = 0;
    while (a > 0 && b > 0) {
      if (a >= b) { ans += Math.floor(a / b); a %= b; }
      else { ans += Math.floor(b / a); b %= a; }
    }
    return String(ans);
  };
  const cases = [[2, 3], [10, 10], [0, 5], [1, 100]];
  for (let i = 0; i < 16; i++) cases.push([rnd(500), rnd(500)]);
  const rs = {
    python: `import sys\na,b=map(int,sys.stdin.read().split());ans=0\nwhile a and b:\n    if a>=b:ans+=a//b;a%=b\n    else:ans+=b//a;b%=a\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int a=sc.nextInt(),b=sc.nextInt(),ans=0;while(a>0&&b>0){if(a>=b){ans+=a/b;a%=b;}else{ans+=b/a;b%=a;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int a,b,ans=0;if(!(cin>>a>>b))return 0;while(a&&b){if(a>=b){ans+=a/b;a%=b;}else{ans+=b/a;b%=a;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a,b,ans=0;if(scanf("%d%d",&a,&b)!=2)return 0;while(a&&b){if(a>=b){ans+=a/b;a%=b;}else{ans+=b/a;b%=a;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-operations-to-obtain-zero', title: 'Count Operations to Obtain Zero',
    description: 'Repeatedly subtract the smaller of num1, num2 from the larger until one becomes 0. Return the number of operations.',
    inputFormat: 'Line 1: num1. Line 2: num2.', outputFormat: 'Single integer.', constraints: '0 <= num1, num2 <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('print(ans)', 'print(ans+1)'),
      java: rs.java.replace('println(ans)', 'println(ans+1)'),
      cpp: rs.cpp.replace('cout<<ans', 'cout<<ans+1'),
      c: rs.c.replace('printf("%d\\n",ans)', 'printf("%d\\n",ans+1)'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['(2,3)->(2,1)->(1,1)->(1,0) takes 3 operations.', '(10,10)->(0,10) takes 1 operation.'],
  }));
}

// 22. count-pairs-in-two-arrays
{
  const solve = (a, b) => {
    const d = a.map((v, i) => v - b[i]).sort((x, y) => x - y);
    let l = 0, r = d.length - 1, ans = 0;
    while (l < r) {
      if (d[l] + d[r] > 0) { ans += r - l; r--; } else l++;
    }
    return String(ans);
  };
  const cases = [[[2, 1, 2, 1], [1, 2, 1, 2]], [[1, 10, 6, 2], [1, 4, 1, 5]], [[1, 1], [1, 1]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), Array.from({ length: n }, () => 1 + rnd(20))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n]\ndf=sorted(a[i]-b[i] for i in range(n));l,r,ans=0,n-1,0\nwhile l<r:\n    if df[l]+df[r]>0:ans+=r-l;r-=1\n    else:l+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],df=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)df[i]=a[i]-sc.nextInt();Arrays.sort(df);int l=0,r=n-1;long ans=0;while(l<r){if(df[l]+df[r]>0){ans+=r-l;r--;}else l++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),df(n);for(int i=0;i<n;i++)cin>>a[i];cin>>n;for(int i=0;i<n;i++){int b;cin>>b;df[i]=a[i]-b;}sort(df.begin(),df.end());int l=0,r=n-1;long long ans=0;while(l<r){if(df[l]+df[r]>0){ans+=r-l;r--;}else l++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],df[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&n);for(int i=0;i<n;i++){int b;scanf("%d",&b);df[i]=a[i]-b;}qsort(df,n,sizeof(int),cmp);int l=0,r=n-1;long long ans=0;while(l<r){if(df[l]+df[r]>0){ans+=r-l;r--;}else l++;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-pairs-in-two-arrays', title: 'Count Pairs in Two Arrays',
    description: 'Count pairs (i < j) such that nums1[i] + nums1[j] > nums2[i] + nums2[j].',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n1 <= nums1[i], nums2[i] <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['sorting-decisions'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>0:', '>=0:'),
      java: rs.java.replace('>0)', '>=0)'),
      cpp: rs.cpp.replace('>0)', '>=0)'),
      c: rs.c.replace('>0)', '>=0)'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Only pair (0, 2) satisfies 2+2 > 1+1.', '5 pairs satisfy the inequality.'],
  }));
}

// 23. count-pairs-whose-sum-is-less-than-target
{
  const solve = (a, t) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] < t) ans++;
    return String(ans);
  };
  const cases = [[[-1, 1, 2, 3, 1], 2], [[-6, 2, 5, -2, -7, -1, 3], -2], [[1, 2], 3]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(15) }, () => rnd(41) - 20), rnd(41) - 20]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);t=d[1+n];l,r,ans=0,n-1,0\nwhile l<r:\n    if a[l]+a[r]<t:ans+=r-l;l+=1\n    else:r-=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt();Arrays.sort(a);int l=0,r=n-1,ans=0;while(l<r){if(a[l]+a[r]<t){ans+=r-l;l++;}else r--;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t;cin>>t;sort(a.begin(),a.end());int l=0,r=n-1,ans=0;while(l<r){if(a[l]+a[r]<t){ans+=r-l;l++;}else r--;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[55];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&t);qsort(a,n,sizeof(int),cmp);int l=0,r=n-1,ans=0;while(l<r){if(a[l]+a[r]<t){ans+=r-l;l++;}else r--;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-pairs-whose-sum-is-less-than-target', title: 'Count Pairs Whose Sum is Less than Target',
    description: 'Count pairs (i < j) such that nums[i] + nums[j] < target.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: target.', outputFormat: 'Single integer.', constraints: '1 <= n <= 50\n-50 <= nums[i], target <= 50',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['sorting-decisions'],
    difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<t:', '<=t:'),
      java: rs.java.replace('<t)', '<=t)'),
      cpp: rs.cpp.replace('<t)', '<=t)'),
      c: rs.c.replace('<t)', '<=t)'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['3 pairs have sum < 2.', '10 pairs have sum < -2.'],
  }));
}

// 24. count-special-quadruplets
{
  const solve = (a) => {
    let ans = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) for (let l = k + 1; l < a.length; l++) {
      if (a[i] + a[j] + a[k] === a[l]) ans++;
    }
    return String(ans);
  };
  const cases = [[1, 2, 3, 6], [3, 3, 6, 4, 5], [1, 1, 1, 3, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 4 + rnd(10) }, () => 1 + rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];ans=0\nfor i in range(n):\n    for j in range(i+1,n):\n        for k in range(j+1,n):\n            for l in range(k+1,n):\n                if a[i]+a[j]+a[k]==a[l]:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int ans=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)for(int k=j+1;k<n;k++)for(int l=k+1;l<n;l++)if(a[i]+a[j]+a[k]==a[l])ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int ans=0;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)for(int k=j+1;k<n;k++)for(int l=k+1;l<n;l++)if(a[i]+a[j]+a[k]==a[l])ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[55];\nint main(void){int n,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)for(int k=j+1;k<n;k++)for(int l=k+1;l<n;l++)if(a[i]+a[j]+a[k]==a[l])ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-special-quadruplets', title: 'Count Special Quadruplets',
    description: 'Count quadruplets (a < b < c < d) such that nums[a] + nums[b] + nums[c] == nums[d].',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '4 <= nums.length <= 50\n1 <= nums[i] <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==a[l]', '<=a[l]'),
      java: rs.java.replace('==a[l]', '<=a[l]'),
      cpp: rs.cpp.replace('==a[l]', '<=a[l]'),
      c: rs.c.replace('==a[l]', '<=a[l]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['1 + 2 + 3 = 6 -> 1 quadruplet.', 'No quadruplets sum to a later element -> 0.'],
  }));
}

// 25. count-square-sum-triples
{
  const solve = (n) => {
    let ans = 0;
    for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) {
      const c2 = a * a + b * b, c = Math.round(Math.sqrt(c2));
      if (c <= n && c * c === c2) ans++;
    }
    return String(ans);
  };
  const cases = [5, 10, 1, 3, 15, 25, 50, 100, 150, 250];
  for (let i = 0; i < 10; i++) cases.push(5 + rnd(200));
  const rs = {
    python: `import sys,math\nn=int(sys.stdin.read().strip());ans=0\nfor a in range(1,n+1):\n    for b in range(1,n+1):\n        c=math.isqrt(a*a+b*b)\n        if c<=n and c*c==a*a+b*b:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),ans=0;for(int a=1;a<=n;a++)for(int b=1;b<=n;b++){int s=a*a+b*b,c=(int)Math.sqrt(s);if(c<=n&&c*c==s)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <cmath>\nusing namespace std;\nint main(){int n,ans=0;if(!(cin>>n))return 0;for(int a=1;a<=n;a++)for(int b=1;b<=n;b++){int s=a*a+b*b,c=(int)sqrt((double)s);if(c<=n&&c*c==s)ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,ans=0;if(scanf("%d",&n)!=1)return 0;for(int a=1;a<=n;a++)for(int b=1;b<=n;b++){int s=a*a+b*b,lo=1,hi=n,c=0;while(lo<=hi){int m=(lo+hi)/2;if(m*m<=s){c=m;lo=m+1;}else hi=m-1;}if(c*c==s)ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13E.push(buildBegSpec({
    slug: 'count-square-sum-triples', title: 'Count Square Sum Triples',
    description: 'Count triples (a, b, c) with 1 <= a, b, c <= n such that a^2 + b^2 = c^2.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 250',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c<=n', 'c<n'),
      java: rs.java.replace('c<=n', 'c<n'),
      cpp: rs.cpp.replace('c<=n', 'c<n'),
      c: rs.c.replace('hi=n', 'hi=n-1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['(3,4,5) and (4,3,5) -> 2 triples.', '(3,4,5), (4,3,5), (6,8,10), (8,6,10) -> 4 triples.'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13E };
