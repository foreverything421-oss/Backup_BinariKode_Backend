// Beginner Batch 5 (25 four-language problems completing remaining Beginner named requirements)
// Covers: Recursion, Hashing, Sorting, Two Pointers, Strings, Arrays, Loops & Patterns.

const makeCases = (pairs, fn) => pairs.map((row, idx) => {
  const { input, output } = fn(row);
  const disclosure = idx < 2 ? 'public_sample' : idx < 5 ? 'debugging' : 'protected';
  return { input, expectedOutput: output, disclosure, isHidden: disclosure !== 'public_sample' };
});

const fourLangStarters = (comment) => ({
  python: `import sys\n\ndef main():\n    # ${comment}\n    pass\n\nif __name__ == "__main__":\n    main()\n`,
  java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // ${comment}\n        sc.close();\n    }\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    // ${comment}\n    return 0;\n}\n`,
  c: `#include <stdio.h>\nint main(void) {\n    /* ${comment} */\n    return 0;\n}\n`,
});

const buildSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds,
  difficultyScore = 3, estimatedTimeMinutes = 15,
  usage = ['core-learning'], pool = 'public_practice',
  sourceType = 'master_generated',
  referenceSolutions, pairs, makeCase, explanations,
  hints = ['Handle single-element and boundary inputs.', 'Check 64-bit integer overflow when multiplying or summing large inputs.'],
}) => {
  const testCases = makeCases(pairs, makeCase);
  return {
    masterQuestionId: `mq_${slug}`,
    kind: 'programming',
    title, slug, description, inputFormat, outputFormat, constraints,
    difficulty: difficultyScore >= 4 ? 'Medium' : 'Easy',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType,
    originReference: `batches/beginnerCoreBatch5.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:beginnerCoreBatch5.v1.js#${slug}`,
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
      input: tc.input, output: tc.expectedOutput, explanation: explanations[i] || 'Verify example.',
    })),
    hints,
    starterCode: fourLangStarters(title),
    referenceLanguage: 'python',
    referenceSolution: referenceSolutions.python,
    referenceSolutions: { ...referenceSolutions, version: 1 },
    testCases,
  };
};

const beginnerCoreBatch5 = [
  // 1. Recursion — Recursive Factorial
  buildSpec({
    slug: 'bg-rec-factorial',
    title: 'Recursive Factorial (0! to 20!)',
    description: 'Given an integer N (0 <= N <= 20), compute N! using a recursive function.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Single 64-bit integer N!.',
    constraints: ['0 <= N <= 20'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.recursive-math', patternIds: ['functions'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'def fact(n):\n    return 1 if n<=1 else n*fact(n-1)\nprint(fact(int(input())))\n',
      java: 'import java.util.*; public class Solution { static long fact(int n){ return n<=1?1L:n*fact(n-1); } public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); System.out.println(fact(n)); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nlong long fact(int n){ return n<=1?1LL:n*fact(n-1); }\nint main(){ int n; cin>>n; cout<<fact(n)<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long fact(int n){ return n<=1?1LL:n*fact(n-1); }\nint main(void){ int n; if(scanf("%d",&n)==1) printf("%lld\\n",fact(n)); return 0; }\n',
    },
    pairs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 20],
    makeCase: n => { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return { input: `${n}\n`, output: `${f}\n` }; },
    explanations: ['0! is defined as 1.', '5! = 5*4*3*2*1 = 120.'],
  }),

  // 2. Recursion — Recursive Fibonacci
  buildSpec({
    slug: 'bg-rec-fibonacci',
    title: 'Recursive Fibonacci Number',
    description: 'Given N (0 <= N <= 30), compute the Nth Fibonacci number where F(0)=0, F(1)=1, and F(n)=F(n-1)+F(n-2).',
    inputFormat: 'Single integer N.',
    outputFormat: 'Single integer F(N).',
    constraints: ['0 <= N <= 30'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.recursive-math', patternIds: ['functions'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'from functools import lru_cache\n@lru_cache(None)\ndef fib(n):\n    return n if n<=1 else fib(n-1)+fib(n-2)\nprint(fib(int(input())))\n',
      java: 'import java.util.*; public class Solution { static int fib(int n){ return n<=1?n:fib(n-1)+fib(n-2); } public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); System.out.println(fib(n)); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint fib(int n){ return n<=1?n:fib(n-1)+fib(n-2); }\nint main(){ int n; cin>>n; cout<<fib(n)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint fib(int n){ return n<=1?n:fib(n-1)+fib(n-2); }\nint main(void){ int n; if(scanf("%d",&n)==1) printf("%d\\n",fib(n)); return 0; }\n',
    },
    pairs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30],
    makeCase: n => { let a = 0, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return { input: `${n}\n`, output: `${a}\n` }; },
    explanations: ['F(0) = 0.', 'F(5) = 5.'],
  }),

  // 3. Recursion — Recursive Sum of Natural Numbers
  buildSpec({
    slug: 'bg-rec-sum-natural',
    title: 'Recursive Sum of First N Natural Numbers',
    description: 'Given N (1 <= N <= 5000), compute 1 + 2 + ... + N recursively.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Sum 1 + ... + N.',
    constraints: ['1 <= N <= 5000'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.base-cases', patternIds: ['functions'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nsys.setrecursionlimit(20000)\ndef s(n): return 0 if n<=0 else n+s(n-1)\nprint(s(int(input())))\n',
      java: 'import java.util.*; public class Solution { static long s(int n){ return n<=0?0L:n+s(n-1); } public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); System.out.println(s(n)); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nlong long s(int n){ return n<=0?0LL:n+s(n-1); }\nint main(){ int n; cin>>n; cout<<s(n)<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long s(int n){ return n<=0?0LL:n+s(n-1); }\nint main(void){ int n; if(scanf("%d",&n)==1) printf("%lld\\n",s(n)); return 0; }\n',
    },
    pairs: [1, 5, 2, 3, 10, 25, 50, 100, 250, 500, 1000, 1500, 2000, 3500, 5000],
    makeCase: n => ({ input: `${n}\n`, output: `${(n * (n + 1)) / 2}\n` }),
    explanations: ['Sum 1..1 = 1.', 'Sum 1..5 = 15.'],
  }),

  // 4. Recursion — Print Numbers Recursively
  buildSpec({
    slug: 'bg-rec-print-numbers',
    title: 'Print 1 to N and N to 1 Recursively',
    description: 'Given N (1 <= N <= 500), print 1 through N space-separated on line 1, and N down to 1 space-separated on line 2 using recursion.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Line 1: 1..N. Line 2: N..1.',
    constraints: ['1 <= N <= 500'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.call-stack', patternIds: ['functions'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'n=int(input())\na=[]\nb=[]\ndef go(k):\n    if k==0: return\n    b.append(str(k))\n    go(k-1)\n    a.append(str(k))\ngo(n)\nprint(" ".join(a))\nprint(" ".join(b))\n',
      java: 'import java.util.*; public class Solution { static StringBuilder a=new StringBuilder(), b=new StringBuilder(); static void go(int k,int n){ if(k==0) return; b.append(k).append(k==1?"":" "); go(k-1,n); a.append(k).append(k==n?"":" "); } public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); go(n,n); System.out.println(a); System.out.println(b); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nvoid asc(int k){ if(k==0)return; asc(k-1); if(k>1)cout<<" "; cout<<k; }\nvoid desc(int k){ if(k==0)return; cout<<k<<(k>1?" ":""); desc(k-1); }\nint main(){ int n; cin>>n; asc(n); cout<<"\\n"; desc(n); cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nvoid asc(int k){ if(k==0)return; asc(k-1); if(k>1)printf(" "); printf("%d",k); }\nvoid desc(int k){ if(k==0)return; printf("%d%s",k,k>1?" ":""); desc(k-1); }\nint main(void){ int n; if(scanf("%d",&n)==1){ asc(n); puts(""); desc(n); puts(""); } return 0; }\n',
    },
    pairs: [4, 1, 2, 3, 5, 6, 7, 8, 10, 12, 15, 20, 50, 100, 200],
    makeCase: n => {
      const a = Array.from({ length: n }, (_, i) => i + 1);
      const b = [...a].reverse();
      return { input: `${n}\n`, output: `${a.join(' ')}\n${b.join(' ')}\n` };
    },
    explanations: ['Ascending 1 2 3 4 then descending 4 3 2 1.', 'Single integer 1.'],
  }),

  // 5. Recursion — Reverse Array Using Recursion
  buildSpec({
    slug: 'bg-rec-reverse-array',
    title: 'Reverse Array Using Recursion',
    description: 'Given an integer array of length N, reverse it in-place using a recursive swap helper and print the resulting elements.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Reversed N integers separated by spaces.',
    constraints: ['1 <= N <= 2000', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.array-recursion', patternIds: ['reversal'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nsys.setrecursionlimit(10000)\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\ndef rev(l,r):\n    if l>=r: return\n    a[l],a[r]=a[r],a[l]\n    rev(l+1,r-1)\nrev(0,len(a)-1)\nprint(*a)\n',
      java: 'import java.util.*; public class Solution { static void rev(int[] a,int l,int r){ if(l>=r) return; int t=a[l];a[l]=a[r];a[r]=t; rev(a,l+1,r-1); } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt(); rev(a,0,n-1); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <utility>\nusing namespace std;\nvoid rev(vector<int>& a,int l,int r){ if(l>=r)return; swap(a[l],a[r]); rev(a,l+1,r-1); }\nint main(){ int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; rev(a,0,n-1); for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nvoid rev(int*a,int l,int r){ if(l>=r)return; int t=a[l];a[l]=a[r];a[r]=t; rev(a,l+1,r-1); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); rev(a,0,n-1); for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a[i]); puts(""); free(a); return 0; }\n',
    },
    pairs: [[1,2,3,4,5], [42], [10,20], [-1,0,1], [5,4,3,2,1], [7,7,7], [9,1,8,2], [-100,100,-200,200], [1,2,3,4], [1000000000,-1000000000], [3,1,4,1,5,9], [0,0,1], [8,6,7,5,3,0,9], [11,22,33], [1,1,2,2]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${[...a].reverse().join(' ')}\n` }),
    explanations: ['[1,2,3,4,5] reverses to 5 4 3 2 1.', 'Single element stays unchanged.'],
  }),

  // 6. Recursion — Calculate Power Recursively
  buildSpec({
    slug: 'bg-rec-power-mod',
    title: 'Calculate Power Recursively (Modular Fast Exponentiation)',
    description: 'Given non-negative integers A, B and modulus M (M >= 1), compute (A^B) mod M using recursive binary exponentiation.',
    inputFormat: 'Three integers A, B, M.',
    outputFormat: 'Single integer (A^B) mod M.',
    constraints: ['0 <= A <= 10^9', '0 <= B <= 10^9', '1 <= M <= 10^9 + 7'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.recursive-math', patternIds: ['modular-arithmetic'],
    difficultyScore: 3, estimatedTimeMinutes: 15,
    referenceSolutions: {
      python: 'a,b,m=map(int,input().split())\ndef mp(x,e,m):\n    if e==0: return 1%m\n    h=mp(x,e//2,m)\n    r=(h*h)%m\n    return (r*(x%m))%m if e&1 else r\nprint(mp(a,b,m))\n',
      java: 'import java.util.*; public class Solution { static long mp(long x,long e,long m){ if(e==0) return 1L%m; long h=mp(x,e/2,m); long r=(h*h)%m; return (e&1L)==1L?(r*(x%m))%m:r; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); System.out.println(mp(sc.nextLong(),sc.nextLong(),sc.nextLong())); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nlong long mp(long long x,long long e,long long m){ if(e==0)return 1LL%m; long long h=mp(x,e/2,m); long long r=(h*h)%m; return (e&1LL)?(r*(x%m))%m:r; }\nint main(){ long long a,b,m; cin>>a>>b>>m; cout<<mp(a,b,m)<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long mp(long long x,long long e,long long m){ if(e==0)return 1LL%m; long long h=mp(x,e/2,m); long long r=(h*h)%m; return (e&1LL)?(r*(x%m))%m:r; }\nint main(void){ long long a,b,m; if(scanf("%lld %lld %lld",&a,&b,&m)==3) printf("%lld\\n",mp(a,b,m)); return 0; }\n',
    },
    pairs: [[2,10,1000], [3,0,7], [0,5,10], [0,0,1], [2,30,1000000007], [5,1000000000,1000000007], [123456789,987654321,1000000007], [10,2,1], [7,3,13], [2,1,100], [999999999,2,1000000007], [1,1000000000,998244353], [4,13,497], [12,12,1000], [2,60,1000000007]],
    makeCase: ([a, b, m]) => {
      let x = BigInt(a) % BigInt(m), e = BigInt(b), mod = BigInt(m), r = 1n % mod;
      while (e > 0n) { if (e & 1n) r = (r * x) % mod; x = (x * x) % mod; e >>= 1n; }
      return { input: `${a} ${b} ${m}\n`, output: `${r}\n` };
    },
    explanations: ['2^10 = 1024, 1024 mod 1000 = 24.', '3^0 mod 7 = 1.'],
  }),

  // 7. Hashing — First Non-Repeating Element
  buildSpec({
    slug: 'bg-hash-first-non-repeating',
    title: 'First Non-Repeating Element in Array',
    description: 'Given an integer array of length N, find the first element (left to right) whose total frequency in the array is exactly 1. If none exists, print NONE.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'First non-repeating integer, or NONE.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['frequency-map'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; c=Counter(a)\nprint(next((str(x) for x in a if c[x]==1), "NONE"))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; Map<Integer,Integer> m=new HashMap<>(); for(int i=0;i<n;i++){ a[i]=sc.nextInt(); m.put(a[i],m.getOrDefault(a[i],0)+1); } for(int x:a) if(m.get(x)==1){ System.out.println(x); return; } System.out.println("NONE"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); unordered_map<int,int> m; for(int i=0;i<n;i++){ cin>>a[i]; m[a[i]]++; } for(int x:a) if(m[x]==1){ cout<<x<<"\\n"; return 0; } cout<<"NONE\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { int v,i; } P;\nint cmp(const void*x,const void*y){ const P*a=x,*b=y; return (a->v>b->v)-(a->v<b->v); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); P*p=malloc(sizeof(P)*n); for(int i=0;i<n;i++){ scanf("%d",&a[i]); p[i].v=a[i]; p[i].i=i; } qsort(p,n,sizeof(P),cmp); int best=n+1; for(int i=0;i<n;){ int j=i; while(j<n&&p[j].v==p[i].v)j++; if(j-i==1 && p[i].i<best) best=p[i].i; i=j; } if(best>n) puts("NONE"); else printf("%d\\n",a[best]); free(a); free(p); return 0; }\n',
    },
    pairs: [[9,4,9,6,7,4], [1,1,2,2], [5], [-1,2,-1,3,2], [10,20,30], [7,7,7,7], [4,5,1,2,0,4], [0,0,1], [3,3,2,1,1], [-5,-5,-3,-2,-3], [100,200,100], [1,2,3,4,1], [8,8,9,9,10], [6,5,4,3,2,1], [2,2,2,3]],
    makeCase: a => { const c = new Map(); for (const x of a) c.set(x, (c.get(x) || 0) + 1); const hit = a.find(x => c.get(x) === 1); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${hit === undefined ? 'NONE' : hit}\n` }; },
    explanations: ['9 and 4 repeat; 6 is the first element with count 1.', 'Every value repeats -> NONE.'],
  }),

  // 8. Hashing — Find Common Elements Between Two Arrays
  buildSpec({
    slug: 'bg-hash-common-elements',
    title: 'Find Common Distinct Elements Sorted',
    description: 'Given two integer arrays A (length N) and B (length M), print all distinct integers present in both arrays in ascending order. If none exist, print NONE.',
    inputFormat: 'Line 1: N M. Line 2: N integers of A. Line 3: M integers of B.',
    outputFormat: 'Sorted distinct common integers space-separated, or NONE.',
    constraints: ['1 <= N, M <= 10^5', '-10^9 <= A[i], B[j] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashset', patternIds: ['complement-lookup'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; a=set(d[2:2+n]); b=set(d[2+n:2+n+m])\nc=sorted(a&b)\nprint(" ".join(map(str,c)) if c else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(); Set<Integer> a=new HashSet<>(); for(int i=0;i<n;i++) a.add(sc.nextInt()); TreeSet<Integer> res=new TreeSet<>(); for(int i=0;i<m;i++){ int x=sc.nextInt(); if(a.contains(x)) res.add(x); } if(res.isEmpty()){ System.out.println("NONE"); return; } StringBuilder sb=new StringBuilder(); boolean f=true; for(int x:res){ if(!f)sb.append(" "); sb.append(x); f=false; } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <unordered_set>\n#include <set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m,x; cin>>n>>m; unordered_set<int> a; for(int i=0;i<n;i++){ cin>>x; a.insert(x); } set<int> res; for(int i=0;i<m;i++){ cin>>x; if(a.count(x)) res.insert(x); } if(res.empty()){ cout<<"NONE\\n"; return 0; } bool f=true; for(int v:res){ if(!f)cout<<" "; cout<<v; f=false; } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ int a=*(const int*)x,b=*(const int*)y; return (a>b)-(a<b); }\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; int*a=malloc(sizeof(int)*n),*b=malloc(sizeof(int)*m); for(int i=0;i<n;i++)scanf("%d",&a[i]); for(int i=0;i<m;i++)scanf("%d",&b[i]); qsort(a,n,sizeof(int),cmp); qsort(b,m,sizeof(int),cmp); int i=0,j=0,cnt=0; while(i<n&&j<m){ if(a[i]<b[j])i++; else if(b[j]<a[i])j++; else { int v=a[i]; printf("%s%d",cnt?" ":"",v); cnt++; while(i<n&&a[i]==v)i++; while(j<m&&b[j]==v)j++; } } if(!cnt) puts("NONE"); else puts(""); free(a); free(b); return 0; }\n',
    },
    pairs: [
      [[1,2,2,1], [2,2]],
      [[1,3,5], [2,4,6]],
      [[4,9,5], [9,4,9,8,4]],
      [[1], [1]],
      [[-5,0,5], [5,-5,10]],
      [[1,1,1], [1,1]],
      [[10,20,30], [30,20,10]],
      [[7,8,9], [1,2,3]],
      [[-10,-5,0], [-5,-10]],
      [[1,2,3,4,5], [3]],
      [[5,5,4,4], [4,5,6]],
      [[1000000000], [1000000000]],
      [[1000000000], [-1000000000]],
      [[2,4,6,8], [8,6,4,2,10]],
      [[0,0], [0]],
    ],
    makeCase: ([a, b]) => { const sb = new Set(b); const c = [...new Set(a.filter(x => sb.has(x)))].sort((x, y) => x - y); return { input: `${a.length} ${b.length}\n${a.join(' ')}\n${b.join(' ')}\n`, output: `${c.length ? c.join(' ') : 'NONE'}\n` }; },
    explanations: ['Only 2 appears in both.', 'No overlap -> NONE.'],
  }),

  // 9. Hashing — Count Frequency of Each Element
  buildSpec({
    slug: 'bg-hash-frequency-table',
    title: 'Frequency Table of Array Elements',
    description: 'Given an integer array of length N, count the frequency of each distinct integer and print pairs `value count` sorted by value ascending, one per line.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Each distinct integer and its frequency `value count` sorted ascending.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['frequency-map'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]])\nprint("\\n".join(f"{k} {c[k]}" for k in sorted(c)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); TreeMap<Integer,Integer> m=new TreeMap<>(); for(int i=0;i<n;i++){ int x=sc.nextInt(); m.put(x,m.getOrDefault(x,0)+1); } StringBuilder sb=new StringBuilder(); for(var e:m.entrySet()) sb.append(e.getKey()).append(" ").append(e.getValue()).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n; map<int,int> m; for(int i=0;i<n;i++){ cin>>x; m[x]++; } for(auto& [k,v]:m) cout<<k<<" "<<v<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ int a=*(const int*)x,b=*(const int*)y; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); for(int i=0;i<n;){ int j=i; while(j<n&&a[j]==a[i])j++; printf("%d %d\\n",a[i],j-i); i=j; } free(a); return 0; }\n',
    },
    pairs: [[10,20,20,10,10,20,5,20], [5], [-1,-1,0,1], [3,3,3], [4,1,2,3], [100,-100,100], [0,0,0,0], [9,8,7,9,8,7], [1,2,1,3,1,4], [-5,-10,-5], [2,2,3,3,4,4], [1000000000,-1000000000], [7,7,1,1,7], [1,1,1,2], [6,2,8,2,6]],
    makeCase: a => { const m = new Map(); for (const x of a) m.set(x, (m.get(x) || 0) + 1); const keys = [...m.keys()].sort((x, y) => x - y); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${keys.map(k => `${k} ${m.get(k)}`).join('\n')}\n` }; },
    explanations: ['Sorted distinct values: 5(1), 10(3), 20(4).', 'Single element 5 has frequency 1.'],
  }),

  // 10. Hashing — Find Elements Appearing Exactly Once
  buildSpec({
    slug: 'bg-hash-unique-elements',
    title: 'Elements Appearing Exactly Once',
    description: 'Given an integer array of length N, print all elements that occur exactly once in ascending order. If none exist, print NONE.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Sorted unique-occurrence integers space-separated, or NONE.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.duplicate-detection', patternIds: ['frequency-map'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]])\nu=sorted(k for k,v in c.items() if v==1)\nprint(" ".join(map(str,u)) if u else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); TreeMap<Integer,Integer> m=new TreeMap<>(); for(int i=0;i<n;i++){ int x=sc.nextInt(); m.put(x,m.getOrDefault(x,0)+1); } StringBuilder sb=new StringBuilder(); for(var e:m.entrySet()) if(e.getValue()==1){ if(sb.length()>0)sb.append(" "); sb.append(e.getKey()); } System.out.println(sb.length()==0?"NONE":sb.toString()); } }\n',
      cpp: '#include <iostream>\n#include <map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n; map<int,int> m; for(int i=0;i<n;i++){ cin>>x; m[x]++; } bool any=false; for(auto& [k,v]:m) if(v==1){ if(any)cout<<" "; cout<<k; any=true; } if(!any) cout<<"NONE"; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ int a=*(const int*)x,b=*(const int*)y; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); int cnt=0; for(int i=0;i<n;){ int j=i; while(j<n&&a[j]==a[i])j++; if(j-i==1){ printf("%s%d",cnt?" ":"",a[i]); cnt++; } i=j; } if(!cnt) puts("NONE"); else puts(""); free(a); return 0; }\n',
    },
    pairs: [[4,3,2,7,8,2,3,1], [1,1,2,2], [9], [-3,-1,-3,0], [5,4,3,2,1], [7,7,7], [10,20,10,30,40,30], [0,1,0], [2,2,3,4,4], [-5,-5,-2], [1,1,1,2,3], [8,9,8,9,10,11], [100,200,100], [6,6,5,5,4], [1,2,3,1,2,3]],
    makeCase: a => { const m = new Map(); for (const x of a) m.set(x, (m.get(x) || 0) + 1); const u = [...m.entries()].filter(([, v]) => v === 1).map(([k]) => k).sort((x, y) => x - y); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${u.length ? u.join(' ') : 'NONE'}\n` }; },
    explanations: ['2 and 3 repeat; 1, 4, 7, 8 occur once.', 'All numbers repeat -> NONE.'],
  }),

  // 11. Sorting — Sort Numbers in Descending Order
  buildSpec({
    slug: 'bg-sort-descending',
    title: 'Sort Integer Array Descending',
    description: 'Given an integer array of length N, sort it in non-increasing (descending) order and print all elements.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N integers sorted descending.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'sorting', subtopicId: 'sorting.applications', patternIds: ['comparison-sort'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]], reverse=True)\nprint(*a)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Arrays.sort(a); StringBuilder sb=new StringBuilder(); for(int i=n-1;i>=0;i--){ if(i<n-1)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.rbegin(),a.rend()); for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ int a=*(const int*)x,b=*(const int*)y; return (b>a)-(b<a); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a[i]); puts(""); free(a); return 0; }\n',
    },
    pairs: [[3,1,4,1,5], [10], [-5,0,5], [1,2,3,4], [9,9,9], [100,-100,50,0], [-1,-2,-3], [8,6,7,5,3,0,9], [1000000000,-1000000000], [2,2,1,1,3], [4,3,2,1], [0], [11,22,11,33], [-9,-1,-5], [7,3,9,1]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${[...a].sort((x, y) => y - x).join(' ')}\n` }),
    explanations: ['[3,1,4,1,5] descending is 5 4 3 1 1.', 'Single element 10.'],
  }),

  // 12. Sorting — Sort Characters of a String
  buildSpec({
    slug: 'bg-sort-characters',
    title: 'Sort Characters of String Ascending',
    description: 'Given a lowercase ASCII string S, sort its characters in lexicographical (ascending ASCII) order and print the resulting string.',
    inputFormat: 'Single string S (no spaces).',
    outputFormat: 'Sorted string.',
    constraints: ['1 <= |S| <= 10^5', 'S consists of lowercase English letters'],
    primaryTopicId: 'sorting', subtopicId: 'sorting.applications', patternIds: ['comparison-sort'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'print("".join(sorted(input().strip())))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ char[] c=new Scanner(System.in).next().toCharArray(); Arrays.sort(c); System.out.println(new String(c)); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ string s; cin>>s; sort(s.begin(),s.end()); cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){ return (*(const unsigned char*)a)-(*(const unsigned char*)b); }\nchar s[100005];\nint main(void){ if(scanf("%100000s",s)==1){ qsort(s,strlen(s),1,cmp); puts(s); } return 0; }\n',
    },
    pairs: ['dcba', 'a', 'binarikode', 'zzzz', 'edcba', 'abacaba', 'programming', 'hello', 'world', 'zyxwvutsrqponmlkjihgfedcba', 'aaaabbbb', 'bababa', 'sorting', 'leetcode', 'algorithm'],
    makeCase: s => ({ input: `${s}\n`, output: `${s.split('').sort().join('')}\n` }),
    explanations: ['dcba sorts to abcd.', 'Single char a stays a.'],
  }),

  // 13. Sorting — Merge Sort Array
  buildSpec({
    slug: 'bg-sort-merge-sort',
    title: 'Implement Merge Sort',
    description: 'Given an integer array of length N, sort it in ascending order using divide-and-conquer Merge Sort and print the sorted array.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N sorted integers space-separated.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'sorting', subtopicId: 'sorting.merge-sort', patternIds: ['merge-sort'],
    difficultyScore: 3, estimatedTimeMinutes: 20,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\ndef ms(arr):\n    if len(arr)<=1: return arr\n    m=len(arr)//2\n    L,R=ms(arr[:m]),ms(arr[m:])\n    out=[]; i=j=0\n    while i<len(L) and j<len(R):\n        if L[i]<=R[j]: out.append(L[i]); i+=1\n        else: out.append(R[j]); j+=1\n    out.extend(L[i:]); out.extend(R[j:])\n    return out\nprint(*ms(a))\n',
      java: 'import java.util.*; public class Solution { static void ms(int[] a,int[] tmp,int l,int r){ if(l>=r)return; int m=(l+r)>>>1; ms(a,tmp,l,m); ms(a,tmp,m+1,r); int i=l,j=m+1,k=l; while(i<=m&&j<=r) tmp[k++]=(a[i]<=a[j])?a[i++]:a[j++]; while(i<=m) tmp[k++]=a[i++]; while(j<=r) tmp[k++]=a[j++]; for(int p=l;p<=r;p++) a[p]=tmp[p]; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); ms(a,new int[n],0,n-1); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nvoid ms(vector<int>& a,vector<int>& tmp,int l,int r){ if(l>=r)return; int m=l+(r-l)/2; ms(a,tmp,l,m); ms(a,tmp,m+1,r); int i=l,j=m+1,k=l; while(i<=m&&j<=r) tmp[k++]=(a[i]<=a[j])?a[i++]:a[j++]; while(i<=m)tmp[k++]=a[i++]; while(j<=r)tmp[k++]=a[j++]; for(int p=l;p<=r;p++)a[p]=tmp[p]; }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n),t(n); for(int i=0;i<n;i++)cin>>a[i]; ms(a,t,0,n-1); for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nvoid ms(int*a,int*t,int l,int r){ if(l>=r)return; int m=l+(r-l)/2; ms(a,t,l,m); ms(a,t,m+1,r); int i=l,j=m+1,k=l; while(i<=m&&j<=r)t[k++]=(a[i]<=a[j])?a[i++]:a[j++]; while(i<=m)t[k++]=a[i++]; while(j<=r)t[k++]=a[j++]; for(int p=l;p<=r;p++)a[p]=t[p]; }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n),*t=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); ms(a,t,0,n-1); for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a[i]); puts(""); free(a); free(t); return 0; }\n',
    },
    pairs: [[5,2,4,6,1,3], [1], [2,1], [-3,-1,-2], [1,2,3,4], [4,3,2,1], [5,5,5], [100,0,-100], [9,1,8,2,7,3], [1000000000,-1000000000,0], [2,2,1,1], [8,7,6,5,4,3,2,1], [0,0,0], [15,3,9,8,12], [-10,-20,-5,-15]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${[...a].sort((x, y) => x - y).join(' ')}\n` }),
    explanations: ['Merge sort yields 1 2 3 4 5 6.', 'Single element 1.'],
  }),

  // 14. Two Pointers — Remove Duplicates Using Two Pointers
  buildSpec({
    slug: 'bg-tp-remove-duplicates',
    title: 'Remove Duplicates from Sorted Array (Two Pointers)',
    description: 'Given a non-decreasing sorted array of length N, use two pointers to compact unique elements in-place. Print the unique count K on line 1, and the K unique elements on line 2.',
    inputFormat: 'Line 1: N. Line 2: N sorted integers.',
    outputFormat: 'Line 1: K. Line 2: K unique integers space-separated.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.in-place', patternIds: ['same-direction-pointers', 'in-place'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nk=1\nfor i in range(1,len(a)):\n    if a[i]!=a[k-1]: a[k]=a[i]; k+=1\nprint(k)\nprint(*a[:k])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); int k=1; for(int i=1;i<n;i++) if(a[i]!=a[k-1]) a[k++]=a[i]; StringBuilder sb=new StringBuilder(); sb.append(k).append("\\n"); for(int i=0;i<k;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; int k=1; for(int i=1;i<n;i++) if(a[i]!=a[k-1]) a[k++]=a[i]; cout<<k<<"\\n"; for(int i=0;i<k;i++)cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); int k=1; for(int i=1;i<n;i++) if(a[i]!=a[k-1]) a[k++]=a[i]; printf("%d\\n",k); for(int i=0;i<k;i++)printf("%s%d",i?" ":"",a[i]); puts(""); free(a); return 0; }\n',
    },
    pairs: [[1,1,2], [0,0,1,1,1,2,2,3,3,4], [5], [1,2,3], [7,7,7,7], [-5,-5,-1,0,0,2], [-10,-10], [1,1,1,2], [1,2,2,2], [-1000000000,1000000000], [0,0,0], [2,3,3,4,5,5], [1,3,5,7], [1,1,2,2,3,3], [4,4,4,4,5]],
    makeCase: a => { const u = [...new Set(a)]; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${u.length}\n${u.join(' ')}\n` }; },
    explanations: ['2 unique elements: 1 2.', '5 unique elements: 0 1 2 3 4.'],
  }),

  // 15. Two Pointers — Partition Even Before Odd (Relative Order Preserved or Sorted? Let's make stable or two-pointer swap with deterministic even/odd sorted or relative order!)
  buildSpec({
    slug: 'bg-tp-segregate-even-odd',
    title: 'Segregate Even and Odd Numbers (Preserve Relative Order)',
    description: 'Given an integer array of length N, rearrange it so all even integers appear before all odd integers while preserving relative order within the even group and within the odd group.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Rearranged N integers space-separated.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.same-direction', patternIds: ['partitioning'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(*([x for x in a if x%2==0]+[x for x in a if x%2!=0]))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); StringBuilder sb=new StringBuilder(); boolean first=true; for(int x:a) if((x&1)==0){ if(!first)sb.append(" "); sb.append(x); first=false; } for(int x:a) if((x&1)!=0){ if(!first)sb.append(" "); sb.append(x); first=false; } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; bool f=true; for(int x:a)if((x&1)==0){if(!f)cout<<" ";cout<<x;f=false;} for(int x:a)if((x&1)!=0){if(!f)cout<<" ";cout<<x;f=false;} cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); int f=1; for(int i=0;i<n;i++)if((a[i]&1)==0){printf("%s%d",f?"":" ",a[i]);f=0;} for(int i=0;i<n;i++)if((a[i]&1)!=0){printf("%s%d",f?"":" ",a[i]);f=0;} puts(""); free(a); return 0; }\n',
    },
    pairs: [[12,34,45,9,8,90,3], [1,3,5], [2,4,6], [0,-2,-3,4], [7], [8], [1,2,3,4,5,6], [-4,-5,-6,-7], [2,1], [1,2], [0,0,1,1], [99,100,101,102], [11,22,33,44], [-1,-2,-3], [10,15,20,25]],
    makeCase: a => { const res = [...a.filter(x => x % 2 === 0), ...a.filter(x => x % 2 !== 0)]; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${res.join(' ')}\n` }; },
    explanations: ['Evens [12,34,8,90] come before odds [45,9,3].', 'All odd -> unchanged.'],
  }),

  // 16. Strings — Remove Duplicate Characters
  buildSpec({
    slug: 'bg-str-remove-duplicates',
    title: 'Remove Duplicate Characters Preserving First Occurrence',
    description: 'Given a string S without spaces, remove all duplicate characters keeping only the first occurrence of each character.',
    inputFormat: 'Single string S.',
    outputFormat: 'String with duplicates removed.',
    constraints: ['1 <= |S| <= 10^5', 'S consists of printable non-space ASCII characters'],
    primaryTopicId: 'strings', subtopicId: 'strings.character-frequency', patternIds: ['character-counting'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 's=input().strip()\nseen=set(); out=[]\nfor ch in s:\n    if ch not in seen: seen.add(ch); out.append(ch)\nprint("".join(out))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); boolean[] seen=new boolean[256]; StringBuilder sb=new StringBuilder(); for(int i=0;i<s.length();i++){ char c=s.charAt(i); if(!seen[c]){ seen[c]=true; sb.append(c); } } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s,out; cin>>s; bool seen[256]={false}; for(unsigned char c:s) if(!seen[c]){ seen[c]=true; out.push_back(c); } cout<<out<<"\\n"; }\n',
      c: '#include <stdio.h>\nchar s[100005];\nint main(void){ if(scanf("%100000s",s)==1){ unsigned char seen[256]={0}; for(int i=0;s[i];i++){ unsigned char c=s[i]; if(!seen[c]){ seen[c]=1; putchar(c); } } putchar(\'\\n\'); } return 0; }\n',
    },
    pairs: ['programming', 'aabbcc', 'aaaa', 'abcde', 'z', 'AaAa', 'banana', 'mississippi', 'geeksforgeeks', 'hello', 'binarikode', '11223311', 'xxyyzz', 'cbacdcbc', 'abba'],
    makeCase: s => { const seen = new Set(); let out = ''; for (const c of s) if (!seen.has(c)) { seen.add(c); out += c; } return { input: `${s}\n`, output: `${out}\n` }; },
    explanations: ['First occurrences in "programming" give "progamin".', '"aabbcc" -> "abc".'],
  }),

  // 17. Strings — Count Words
  buildSpec({
    slug: 'bg-str-count-words',
    title: 'Count Space-Separated Words in Line',
    description: 'Given a line of text that may contain leading, trailing, or multiple consecutive spaces, count the number of non-empty words.',
    inputFormat: 'A single line of ASCII text.',
    outputFormat: 'Integer word count.',
    constraints: ['0 <= line length <= 10^4'],
    primaryTopicId: 'strings', subtopicId: 'strings.word-processing', patternIds: ['traversal'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\ns=sys.stdin.read().strip()\nprint(len(s.split()) if s else 0)\n',
      java: 'import java.io.*; public class Solution { public static void main(String[] args) throws Exception { BufferedReader br=new BufferedReader(new InputStreamReader(System.in)); String s=br.readLine(); if(s==null||s.trim().isEmpty()) System.out.println(0); else System.out.println(s.trim().split("\\\\s+").length); } }\n',
      cpp: '#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\nint main(){ string line,w; getline(cin,line); istringstream iss(line); int c=0; while(iss>>w) c++; cout<<c<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <ctype.h>\nchar buf[10005];\nint main(void){ if(!fgets(buf,sizeof(buf),stdin)){ puts("0"); return 0; } int inw=0,c=0; for(int i=0;buf[i];i++){ if(isspace((unsigned char)buf[i])) inw=0; else if(!inw){ inw=1; c++; } } printf("%d\\n",c); return 0; }\n',
    },
    pairs: ['Hello world from BinariKode', '   spaces   around   ', '   ', 'single', 'one two three four five', 'a b c d', 'tab\tseparated  words', 'Java Cpp Python', 'x', '  a  ', 'word1 word2', '1 2 3 4 5 6', 'leading space', 'trailing space   ', 'alpha beta gamma'],
    makeCase: s => { const w = s.trim() ? s.trim().split(/\s+/).length : 0; return { input: `${s}\n`, output: `${w}\n` }; },
    explanations: ['4 space-separated words.', 'Multiple spaces collapse between words -> 2.'],
  }),

  // 18. Strings — Character Frequency
  buildSpec({
    slug: 'bg-str-char-frequency',
    title: 'Character Frequency Table',
    description: 'Given a non-empty string S without spaces, print each distinct character and its count sorted by ascending ASCII order, formatted as `char count`, one per line.',
    inputFormat: 'Single string S.',
    outputFormat: 'Lines of `char count` sorted by ASCII order.',
    constraints: ['1 <= |S| <= 10^5'],
    primaryTopicId: 'strings', subtopicId: 'strings.character-frequency', patternIds: ['character-counting'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'from collections import Counter\nc=Counter(input().strip())\nprint("\\n".join(f"{k} {c[k]}" for k in sorted(c)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int[] f=new int[256]; for(int i=0;i<s.length();i++) f[s.charAt(i)]++; StringBuilder sb=new StringBuilder(); for(int i=0;i<256;i++) if(f[i]>0) sb.append((char)i).append(" ").append(f[i]).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; int f[256]={0}; for(unsigned char c:s) f[c]++; for(int i=0;i<256;i++) if(f[i]) cout<<(char)i<<" "<<f[i]<<"\\n"; }\n',
      c: '#include <stdio.h>\nchar s[100005];\nint main(void){ if(scanf("%100000s",s)==1){ int f[256]={0}; for(int i=0;s[i];i++) f[(unsigned char)s[i]]++; for(int i=0;i<256;i++) if(f[i]) printf("%c %d\\n",i,f[i]); } return 0; }\n',
    },
    pairs: ['banana', 'a', 'zZaA', 'mississippi', 'aaaa', 'abc', 'hello', 'binarikode', '112233', 'programming', 'test', 'ccbbba', 'xyzzy', 'google', 'openai'],
    makeCase: s => { const m = new Map(); for (const c of s) m.set(c, (m.get(c) || 0) + 1); const keys = [...m.keys()].sort((a, b) => a.charCodeAt(0) - b.charCodeAt(0)); return { input: `${s}\n`, output: `${keys.map(k => `${k} ${m.get(k)}`).join('\n')}\n` }; },
    explanations: ['Sorted characters in banana: a(3), b(1), n(2).', 'Single char a(1).'],
  }),

  // 19. Arrays — Right Rotate Array by One Position
  buildSpec({
    slug: 'bg-arr-right-rotate-one',
    title: 'Right Rotate Array by One Position',
    description: 'Given an integer array of length N, cyclically rotate all elements to the right by 1 position so the last element moves to index 0.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Rotated N integers space-separated.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.rotation', patternIds: ['rotation'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(*([a[-1]]+a[:-1]))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); StringBuilder sb=new StringBuilder(); sb.append(a[n-1]); for(int i=0;i<n-1;i++) sb.append(" ").append(a[i]); System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; cout<<a[n-1]; for(int i=0;i<n-1;i++)cout<<" "<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); printf("%d",a[n-1]); for(int i=0;i<n-1;i++)printf(" %d",a[i]); puts(""); free(a); return 0; }\n',
    },
    pairs: [[1,2,3,4,5], [42], [10,20], [-1,0,1], [5,5,5], [9,8,7,6], [100,200,300], [0,1,0], [-5,-4,-3], [1,2,3], [7,3,9], [1000000000,-1000000000], [4,5,6,7], [2,2,1], [8,1]],
    makeCase: a => { const r = [a[a.length - 1], ...a.slice(0, -1)]; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${r.join(' ')}\n` }; },
    explanations: ['Last element 5 moves to front -> 5 1 2 3 4.', 'Single element stays 42.'],
  }),

  // 20. Arrays — Left Rotate Array by K Steps (Reversal / Modular K)
  buildSpec({
    slug: 'bg-arr-left-rotate-k',
    title: 'Left Rotate Array by K Positions',
    description: 'Given an integer array of length N and non-negative integer K (which may exceed N), left-rotate the array by K positions using O(1) extra space reversal.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Left-rotated N integers space-separated.',
    constraints: ['1 <= N <= 10^5', '0 <= K <= 10^9', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.rotation', patternIds: ['rotation', 'reversal'],
    difficultyScore: 3, estimatedTimeMinutes: 15,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]%d[0]; a=d[2:2+n]\nprint(*(a[k:]+a[:k]))\n',
      java: 'import java.util.*; public class Solution { static void rev(int[] a,int l,int r){ while(l<r){ int t=a[l];a[l++]=a[r];a[r--]=t; } } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), k=(int)(sc.nextLong()%n); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); rev(a,0,k-1); rev(a,k,n-1); rev(a,0,n-1); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long k; cin>>n>>k; k%=n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; reverse(a.begin(),a.begin()+k); reverse(a.begin()+k,a.end()); reverse(a.begin(),a.end()); for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nvoid rev(int*a,int l,int r){ while(l<r){ int t=a[l];a[l++]=a[r];a[r--]=t; } }\nint main(void){ int n; long long k; if(scanf("%d %lld",&n,&k)!=2)return 0; k%=n; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); rev(a,0,(int)k-1); rev(a,(int)k,n-1); rev(a,0,n-1); for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a[i]); puts(""); free(a); return 0; }\n',
    },
    pairs: [
      [[1,2,3,4,5], 2],
      [[1,2,3,4,5], 7],
      [[1,2,3], 0],
      [[1,2,3], 3],
      [[42], 1000000000],
      [[10,20], 1],
      [[10,20], 2],
      [[-1,0,1,2], 3],
      [[9,8,7,6,5], 1],
      [[1,2,3,4,5,6], 4],
      [[7,7,7], 2],
      [[5,10,15,20], 1000000000],
      [[3,1,4,1,5], 5],
      [[-5,-4,-3,-2,-1], 2],
      [[100,200,300], 4],
    ],
    makeCase: ([a, k]) => { const s = k % a.length; const r = [...a.slice(s), ...a.slice(0, s)]; return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${r.join(' ')}\n` }; },
    explanations: ['Left rotate by 2 -> [3,4,5,1,2].', 'K=7 mod 5 = 2 -> [3,4,5,1,2].'],
  }),

  // 21. Loops — Print Even Numbers in [L, R]
  buildSpec({
    slug: 'bg-loop-print-evens',
    title: 'Print Even Numbers in Range [L, R]',
    description: 'Given two integers L and R (L <= R), print all even integers in [L, R] in ascending order. If none exist, print NONE.',
    inputFormat: 'Two integers L and R.',
    outputFormat: 'Even integers space-separated, or NONE.',
    constraints: ['-10^4 <= L <= R <= 10^4'],
    primaryTopicId: 'loops-patterns', subtopicId: 'loops-patterns.iteration', patternIds: ['loops'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'l,r=map(int,input().split())\ne=[str(x) for x in range(l,r+1) if x%2==0]\nprint(" ".join(e) if e else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int l=sc.nextInt(), r=sc.nextInt(); StringBuilder sb=new StringBuilder(); for(int x=l;x<=r;x++) if((x&1)==0){ if(sb.length()>0)sb.append(" "); sb.append(x); } System.out.println(sb.length()==0?"NONE":sb.toString()); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ int l,r; cin>>l>>r; bool any=false; for(int x=l;x<=r;x++) if((x&1)==0){ if(any)cout<<" "; cout<<x; any=true; } if(!any)cout<<"NONE"; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int l,r; if(scanf("%d %d",&l,&r)==2){ int any=0; for(int x=l;x<=r;x++) if((x&1)==0){ printf("%s%d",any?" ":"",x); any=1; } if(!any)puts("NONE"); else puts(""); } return 0; }\n',
    },
    pairs: [[1,10], [3,3], [2,2], [-4,4], [-5,-5], [0,0], [1,1], [10,20], [-10,-2], [5,6], [7,9], [100,104], [-3,1], [2,8], [99,101]],
    makeCase: ([l, r]) => { const e = []; for (let x = l; x <= r; x++) if ((x & 1) === 0) e.push(x); return { input: `${l} ${r}\n`, output: `${e.length ? e.join(' ') : 'NONE'}\n` }; },
    explanations: ['Evens in [1,10]: 2 4 6 8 10.', '[3,3] has no even integer -> NONE.'],
  }),

  // 22. Loops — Print Odd Numbers in [L, R]
  buildSpec({
    slug: 'bg-loop-print-odds',
    title: 'Print Odd Numbers in Range [L, R]',
    description: 'Given two integers L and R (L <= R), print all odd integers in [L, R] in ascending order. If none exist, print NONE.',
    inputFormat: 'Two integers L and R.',
    outputFormat: 'Odd integers space-separated, or NONE.',
    constraints: ['-10^4 <= L <= R <= 10^4'],
    primaryTopicId: 'loops-patterns', subtopicId: 'loops-patterns.iteration', patternIds: ['loops'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'l,r=map(int,input().split())\no=[str(x) for x in range(l,r+1) if x%2!=0]\nprint(" ".join(o) if o else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int l=sc.nextInt(), r=sc.nextInt(); StringBuilder sb=new StringBuilder(); for(int x=l;x<=r;x++) if((x&1)!=0){ if(sb.length()>0)sb.append(" "); sb.append(x); } System.out.println(sb.length()==0?"NONE":sb.toString()); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ int l,r; cin>>l>>r; bool any=false; for(int x=l;x<=r;x++) if((x&1)!=0){ if(any)cout<<" "; cout<<x; any=true; } if(!any)cout<<"NONE"; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int l,r; if(scanf("%d %d",&l,&r)==2){ int any=0; for(int x=l;x<=r;x++) if((x&1)!=0){ printf("%s%d",any?" ":"",x); any=1; } if(!any)puts("NONE"); else puts(""); } return 0; }\n',
    },
    pairs: [[1,10], [4,4], [3,3], [-5,3], [-4,-4], [0,0], [2,2], [11,21], [-9,-1], [4,5], [6,8], [100,104], [-2,2], [1,7], [98,100]],
    makeCase: ([l, r]) => { const o = []; for (let x = l; x <= r; x++) if ((x & 1) !== 0) o.push(x); return { input: `${l} ${r}\n`, output: `${o.length ? o.join(' ') : 'NONE'}\n` }; },
    explanations: ['Odds in [1,10]: 1 3 5 7 9.', '[4,4] has no odd integer -> NONE.'],
  }),

  // 23. Strings — Reverse Words Order (Keeping Single Spaces)
  buildSpec({
    slug: 'bg-str-reverse-word-order',
    title: 'Reverse Order of Words in Sentence',
    description: 'Given a line of words separated by spaces (possibly with leading/trailing/multiple spaces), reverse the order of words and join them with single spaces.',
    inputFormat: 'Single line of ASCII text.',
    outputFormat: 'Words in reversed order separated by single spaces.',
    constraints: ['1 <= trimmed words <= 5000'],
    primaryTopicId: 'strings', subtopicId: 'strings.word-processing', patternIds: ['reversal'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nprint(" ".join(reversed(sys.stdin.read().strip().split())))\n',
      java: 'import java.io.*; public class Solution { public static void main(String[] args) throws Exception { String[] w=new BufferedReader(new InputStreamReader(System.in)).readLine().trim().split("\\\\s+"); StringBuilder sb=new StringBuilder(); for(int i=w.length-1;i>=0;i--){ if(i<w.length-1)sb.append(" "); sb.append(w[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <sstream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){ string line,w; getline(cin,line); istringstream iss(line); vector<string> v; while(iss>>w)v.push_back(w); for(int i=(int)v.size()-1;i>=0;i--)cout<<v[i]<<(i?" ":""); cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\nchar buf[10005]; int st[5005], ln[5005];\nint main(void){ if(!fgets(buf,sizeof(buf),stdin))return 0; int n=strlen(buf), cnt=0, i=0; while(i<n){ while(i<n&&isspace((unsigned char)buf[i]))i++; if(i>=n)break; int j=i; while(j<n&&!isspace((unsigned char)buf[j]))j++; st[cnt]=i; ln[cnt]=j-i; cnt++; i=j; } for(int k=cnt-1;k>=0;k--){ printf("%.*s%s",ln[k],buf+st[k],k?" ":""); } puts(""); return 0; }\n',
    },
    pairs: ['the sky is blue', '  hello   world  ', 'single', 'a b c d', 'one two', 'BinariKode DSA', 'alpha   beta', '1 2 3 4 5', '   first last   ', 'java cpp python c', 'x y z', 'coding is fun', 'reverse these words', '  pad  ', 'fast and clean'],
    makeCase: s => ({ input: `${s}\n`, output: `${s.trim().split(/\s+/).reverse().join(' ')}\n` }),
    explanations: ['"the sky is blue" -> "blue is sky the".', 'Extra spaces collapsed and words reversed.'],
  }),

  // 24. Arrays — Maximum Product of Two Elements (or Pair Max Product)
  buildSpec({
    slug: 'bg-arr-max-pair-product',
    title: 'Maximum Product of Any Two Distinct Array Indices',
    description: 'Given an integer array of length N (N >= 2), find the maximum possible product A[i] * A[j] over all pairs i != j (values may be negative).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Single 64-bit integer maximum product.',
    constraints: ['2 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.min-max', patternIds: ['traversal'],
    difficultyScore: 3, estimatedTimeMinutes: 15,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nprint(max(a[0]*a[1], a[-1]*a[-2]))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); Arrays.sort(a); System.out.println(Math.max(a[0]*a[1], a[n-1]*a[n-2])); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); cout<<max(a[0]*a[1], a[n-1]*a[n-2])<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); long long p1=a[0]*a[1], p2=a[n-1]*a[n-2]; printf("%lld\\n",p1>p2?p1:p2); free(a); return 0; }\n',
    },
    pairs: [[1,4,3,6,7,0], [-10,-20,3,4], [-5,5], [0,0,0], [-1000000000,-1000000000,1], [1000000000,1000000000,-1], [-3,-2,-1], [2,3], [-1,0,1], [5,5,2,2], [-9,-8,7,6], [10,20,30], [-1,-2,0], [4,-5,6,-7], [8,9,-10]],
    makeCase: a => { const s = [...a].map(BigInt).sort((x, y) => (x < y ? -1 : x > y ? 1 : 0)); const p1 = s[0] * s[1], p2 = s[s.length - 1] * s[s.length - 2]; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${p1 > p2 ? p1 : p2}\n` }; },
    explanations: ['6 * 7 = 42.', '(-10) * (-20) = 200 beats 3 * 4 = 12.'],
  }),

  // 25. Two Pointers — Pair With Target Difference
  buildSpec({
    slug: 'bg-tp-pair-difference',
    title: 'Check Pair With Exact Difference K',
    description: 'Given an integer array of length N and non-negative integer K, determine whether there exist two distinct indices i != j such that |A[i] - A[j]| == K. Print YES or NO.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'YES or NO.',
    constraints: ['2 <= N <= 10^5', '0 <= K <= 10^9', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.pair-search', patternIds: ['same-direction-pointers'],
    difficultyScore: 3, estimatedTimeMinutes: 15,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=sorted(d[2:2+n])\ni,j=0,1\nwhile i<n and j<n:\n    if i!=j and a[j]-a[i]==k: print("YES"); sys.exit(0)\n    elif a[j]-a[i]<k: j+=1\n    else: i+=1\n    if i==j: j+=1\nprint("NO")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long k=sc.nextLong(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); Arrays.sort(a); int i=0,j=1; while(i<n&&j<n){ if(i!=j&&a[j]-a[i]==k){System.out.println("YES");return;} if(a[j]-a[i]<k)j++; else i++; if(i==j)j++; } System.out.println("NO"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long k; cin>>n>>k; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); int i=0,j=1; while(i<n&&j<n){ if(i!=j&&a[j]-a[i]==k){cout<<"YES\\n";return 0;} if(a[j]-a[i]<k)j++; else i++; if(i==j)j++; } cout<<"NO\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (a>b)-(a<b); }\nint main(void){ int n; long long k; if(scanf("%d %lld",&n,&k)!=2)return 0; long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); int i=0,j=1; while(i<n&&j<n){ if(i!=j&&a[j]-a[i]==k){puts("YES");free(a);return 0;} if(a[j]-a[i]<k)j++; else i++; if(i==j)j++; } puts("NO"); free(a); return 0; }\n',
    },
    pairs: [
      [[5,20,3,2,50,80], 78],
      [[90,70,20,80,50], 45],
      [[1,2,3,4], 0],
      [[1,2,2,4], 0],
      [[-5,5], 10],
      [[1,1000000000], 999999999],
      [[10,20], 5],
      [[3,1,4,1,5], 4],
      [[-10,-3,0,7], 7],
      [[0,0], 0],
      [[0,1], 0],
      [[10,15,20], 5],
      [[10,15,20], 11],
      [[-100,100], 200],
      [[4,8,12], 3],
    ],
    makeCase: ([a, k]) => {
      const s = [...a].sort((x, y) => x - y);
      let i = 0, j = 1, ok = false;
      while (i < s.length && j < s.length) {
        if (i !== j && s[j] - s[i] === k) { ok = true; break; }
        if (s[j] - s[i] < k) j++; else i++;
        if (i === j) j++;
      }
      return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${ok ? 'YES' : 'NO'}\n` };
    },
    explanations: ['|80 - 2| = 78 -> YES.', 'No pair differs by 45 -> NO.'],
  }),
];

module.exports = { beginnerCoreBatch5 };
