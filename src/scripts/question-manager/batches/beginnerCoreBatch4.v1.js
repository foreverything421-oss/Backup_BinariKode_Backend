// Beginner Batch 4 (25 four-language DSA problems covering Fundamentals, Loops/Patterns,
// Time/Space Complexity, and Reserved Assessment / Remedial / Revision Beginner pools)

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
  primaryTopicId, subtopicId, patternIds, prerequisiteIds = [],
  difficultyScore = 2, estimatedTimeMinutes = 12,
  usage = ['core-learning'], pool = 'public_practice',
  referenceSolutions, pairs, makeCase, explanations,
  hints = ['Follow exact input/output contract.', 'Verify complexity against constraint N = 10^5+ where applicable.'],
}) => {
  const testCases = makeCases(pairs, makeCase);
  return {
    masterQuestionId: `mq_${slug}`,
    kind: 'programming',
    title, slug, description, inputFormat, outputFormat, constraints,
    difficulty: difficultyScore >= 5 ? 'Medium' : 'Easy',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_generated',
    originReference: `batches/beginnerCoreBatch4.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'original_binarikode',
      license: 'internal_original',
      evidenceReference: `repository:beginnerCoreBatch4.v1.js#${slug}`,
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
      prerequisiteIds,
      difficultyScore,
      estimatedTimeMinutes,
      usage,
      pool,
      reviewStatus: 'draft',
    },
    starterCode: fourLangStarters(`Solve: ${title}`),
    referenceSolutions: { ...referenceSolutions, version: 1 },
    testCases,
    examples: testCases.slice(0, 2).map((tc, i) => ({
      input: tc.input, output: tc.expectedOutput, explanation: explanations?.[i] || `Example ${i + 1}`,
    })),
    hints,
    explanations: explanations || ['Example 1', 'Example 2'],
    timeLimitMs: 5000,
    memoryLimitKb: 262144,
  };
};

const beginnerCoreBatch4 = [
  // 1. Complexity — Sum 1..N in O(1) arithmetic formula
  buildSpec({
    slug: 'bg-comp-o1-range-sum',
    title: 'Constant-Time Sum of 1 to N',
    description: 'Given a huge positive integer N up to 10^9, compute 1 + 2 + ... + N in O(1) time without iterating N steps.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Single 64-bit integer sum.',
    constraints: ['1 <= N <= 10^9'],
    primaryTopicId: 'complexity', subtopicId: 'complexity.constant-linear', patternIds: ['number-theory'],
    referenceSolutions: {
      python: 'n=int(input())\nprint(n*(n+1)//2)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); System.out.println(n%2==0?(n/2)*(n+1):((n+1)/2)*n); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; cout<<(n%2==0?(n/2)*(n+1):((n+1)/2)*n)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1) printf("%lld\\n", n%2==0?(n/2)*(n+1):((n+1)/2)*n); return 0; }\n',
    },
    pairs: [5, 10, 1, 2, 100, 1000, 100000, 1000000, 999999, 1000000000, 999999999, 500000000, 123456, 7777777, 42],
    makeCase: n => { const b = BigInt(n); return { input: `${n}\n`, output: `${((b * (b + 1n)) / 2n).toString()}\n` }; },
    explanations: ['1+2+3+4+5 = 15.', 'Sum 1..10 = 55.'],
  }),

  // 2. Complexity — Halving Step Counter (O(log N))
  buildSpec({
    slug: 'bg-comp-log-halving-steps',
    title: 'Count Binary Halvings (O(log N))',
    description: 'Starting from a positive integer N, repeatedly apply integer floor division `N = N // 2` until N becomes 0. Print how many divisions occur.',
    inputFormat: 'Single positive integer N.',
    outputFormat: 'Number of divisions (O(log N) steps).',
    constraints: ['1 <= N <= 10^18'],
    primaryTopicId: 'complexity', subtopicId: 'complexity.logarithmic', patternIds: ['loops'],
    referenceSolutions: {
      python: 'n=int(input()); c=0\nwhile n>0: n//=2; c+=1\nprint(c)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); int c=0; while(n>0){n/=2;c++;} System.out.println(c); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; int c=0; while(n>0){n/=2;c++;} cout<<c<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1){ int c=0; while(n>0){n/=2;c++;} printf("%d\\n",c); } return 0; }\n',
    },
    pairs: [8, 1, 2, 3, 7, 15, 16, 1024, 1023, 1000000, 1000000000, 1000000000000, 999999999999999999, 31, 64],
    makeCase: n => { let x = BigInt(n), c = 0; while (x > 0n) { x /= 2n; c++; } return { input: `${n}\n`, output: `${c}\n` }; },
    explanations: ['8 -> 4 -> 2 -> 1 -> 0 takes 4 divisions.', '1 -> 0 takes 1 division.'],
  }),

  // 3. Complexity — Count Ordered Pair Inequalities (O(N^2) vs O(N log N))
  buildSpec({
    slug: 'bg-comp-pair-diff-target',
    title: 'Count Pairs With Difference <= D',
    description: 'Given N integers and non-negative D, count ordered index pairs (i < j) such that |A[i] - A[j]| <= D in O(N log N) time using sorting + two pointers.',
    inputFormat: 'Line 1: N. Line 2: N integers. Line 3: D.',
    outputFormat: 'Total pair count.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9', '0 <= D <= 10^9'],
    primaryTopicId: 'complexity', subtopicId: 'complexity.quadratic', patternIds: ['same-direction-pointers'],
    difficultyScore: 4,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=sorted(d[1:1+n]); D=d[1+n]\nl=0; ans=0\nfor r in range(n):\n    while a[r]-a[l]>D: l+=1\n    ans+=r-l\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long D=sc.nextLong(); Arrays.sort(a); int l=0; long ans=0; for(int r=0;r<n;r++){ while(a[r]-a[l]>D) l++; ans+=r-l; } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long D; cin>>D; sort(a.begin(),a.end()); int l=0; long long ans=0; for(int r=0;r<n;r++){ while(a[r]-a[l]>D) l++; ans+=r-l; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long D; scanf("%lld",&D); qsort(a,n,sizeof(long long),cmp); int l=0; long long ans=0; for(int r=0;r<n;r++){ while(a[r]-a[l]>D) l++; ans+=r-l; } printf("%lld\\n",ans); free(a); return 0; }\n',
    },
    pairs: [[[1,3,5,8],3], [[10,20,30],5], [[5],10], [[2,2,2,2],0], [[-5,-2,0,3],3], [[1,100,2,99],2], [[0,1,2,3,4],2], [[-10,10],20], [[4,1,3,2],10], [[7,7,1,1],0], [[5,10,15,20],4], [[1,2,3],1], [[-1,-2,-3,-4],1], [[9,2,5,7],3], [[100,101,102,103],1]],
    makeCase: ([a, D]) => { const b = [...a].sort((x, y) => x - y); let l = 0, ans = 0; for (let r = 0; r < b.length; r++) { while (b[r] - b[l] > D) l++; ans += r - l; } return { input: `${a.length}\n${a.join(' ')}\n${D}\n`, output: `${ans}\n` }; },
    explanations: ['Valid pairs <= 3: (1,3), (3,5), (5,8) -> 3.', 'Minimum gap is 10 > 5 -> 0.'],
  }),

  // 4. Complexity — Exact Triangular Nested-Loop Iteration Counter
  buildSpec({
    slug: 'bg-comp-nested-loop-count',
    title: 'Nested Triangular Loop Iteration Count',
    description: 'Given positive integer N, compute the exact number of inner operations executed by: `for i in range(N): for j in range(i, N): count += 1`. Compute it in O(1) time.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Total iteration count.',
    constraints: ['1 <= N <= 10^9'],
    primaryTopicId: 'complexity', subtopicId: 'complexity.nested-loop-analysis', patternIds: ['number-theory'],
    referenceSolutions: {
      python: 'n=int(input())\nprint(n*(n+1)//2)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); System.out.println(n%2==0?(n/2)*(n+1):((n+1)/2)*n); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; cout<<(n%2==0?(n/2)*(n+1):((n+1)/2)*n)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1) printf("%lld\\n", n%2==0?(n/2)*(n+1):((n+1)/2)*n); return 0; }\n',
    },
    pairs: [4, 1, 2, 3, 7, 10, 50, 100, 500, 10000, 100000, 1000000, 999999999, 1000000000, 25],
    makeCase: n => { const b = BigInt(n); return { input: `${n}\n`, output: `${((b * (b + 1n)) / 2n).toString()}\n` }; },
    explanations: ['4 + 3 + 2 + 1 = 10.', 'Single iteration when N = 1.'],
  }),

  // 5. Complexity — O(1) Auxiliary Space Array Running Mean
  buildSpec({
    slug: 'bg-comp-aux-space-prefix',
    title: 'O(1)-Space Prefix Minimum Running Array',
    description: 'Given N integers, output an array B where B[i] is the minimum of A[0..i] computed in a single streaming pass.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N space-separated running minima.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'complexity', subtopicId: 'complexity.auxiliary-space', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; mn=a[0]; out=[]\nfor x in a:\n    if x<mn: mn=x\n    out.append(mn)\nprint(" ".join(map(str,out)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long mn=sc.nextLong(); StringBuilder sb=new StringBuilder(); sb.append(mn); for(int i=1;i<n;i++){ long x=sc.nextLong(); if(x<mn)mn=x; sb.append(" ").append(mn); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long mn,x; cin>>mn; cout<<mn; for(int i=1;i<n;i++){ cin>>x; if(x<mn)mn=x; cout<<" "<<mn; } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long mn,x; scanf("%lld",&mn); printf("%lld",mn); for(int i=1;i<n;i++){ scanf("%lld",&x); if(x<mn)mn=x; printf(" %lld",mn); } putchar(\'\\n\'); } return 0; }\n',
    },
    pairs: [[5,3,8,1,4], [10], [1,2,3,4], [9,7,5,3], [-1,-5,0,-10], [0,0,0], [100,50,100,25], [8,8,2,2], [-100,100,-200], [4,2], [1,10,0,5,-2], [3,3,3], [1000000000,-1000000000], [7,4,6,3,5], [2,1,2]],
    makeCase: a => { let mn = a[0]; const o = a.map(x => (mn = Math.min(mn, x))); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${o.join(' ')}\n` }; },
    explanations: ['Running minima of [5,3,8,1,4] -> [5,3,3,1,1].', 'Single element returns [10].'],
  }),

  // 6. Complexity — Linear Scan vs Binary Compare Step Count
  buildSpec({
    slug: 'bg-comp-algorithm-compare',
    title: 'Compare Linear vs Binary Search Checks',
    description: 'Given sorted distinct array A of length N and target X (guaranteed to exist in A), let L be the 1-based position found by linear scan and B be the number of middle comparisons made by binary search `(l=0, r=N-1, mid=(l+r)//2)`. Print `L B`.',
    inputFormat: 'Line 1: N. Line 2: N strictly increasing integers. Line 3: X (present in A).',
    outputFormat: 'Print `L B` separated by one space.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], X <= 10^9'],
    primaryTopicId: 'complexity', subtopicId: 'complexity.algorithm-comparison', patternIds: ['binary-search'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; x=d[1+n]\nL=a.index(x)+1; l,r=0,n-1; B=0\nwhile l<=r:\n    B+=1; m=(l+r)//2\n    if a[m]==x: break\n    elif a[m]<x: l=m+1\n    else: r=m-1\nprint(L,B)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long x=sc.nextLong(); int L=0; for(int i=0;i<n;i++) if(a[i]==x){L=i+1;break;} int l=0,r=n-1,B=0; while(l<=r){ B++; int m=l+(r-l)/2; if(a[m]==x)break; if(a[m]<x)l=m+1; else r=m-1; } System.out.println(L+" "+B); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long x; cin>>x; int L=0; for(int i=0;i<n;i++) if(a[i]==x){L=i+1;break;} int l=0,r=n-1,B=0; while(l<=r){ B++; int m=l+(r-l)/2; if(a[m]==x)break; if(a[m]<x)l=m+1; else r=m-1; } cout<<L<<" "<<B<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long x; scanf("%lld",&x); int L=0; for(int i=0;i<n;i++) if(a[i]==x){L=i+1;break;} int l=0,r=n-1,B=0; while(l<=r){ B++; int m=l+(r-l)/2; if(a[m]==x)break; if(a[m]<x)l=m+1; else r=m-1; } printf("%d %d\\n",L,B); free(a); return 0; }\n',
    },
    pairs: [[[1,2,3,4,5,6,7],4], [[1,2,3,4,5,6,7],7], [[1,2,3,4,5,6,7],1], [[10],10], [[2,4],4], [[2,4],2], [[-10,-5,0,5,10],0], [[-10,-5,0,5,10],10], [[1,3,5,7,9,11,13,15],13], [[1,3,5,7,9,11,13,15],3], [[10,20,30],20], [[10,20,30],30], [[1,2,3,4,5,6,7,8,9,10],9], [[1,2,3,4,5],5], [[-5,5],5]],
    makeCase: ([a, x]) => { const L = a.indexOf(x) + 1; let l = 0, r = a.length - 1, B = 0; while (l <= r) { B++; const m = (l + r) >> 1; if (a[m] === x) break; if (a[m] < x) l = m + 1; else r = m - 1; } return { input: `${a.length}\n${a.join(' ')}\n${x}\n`, output: `${L} ${B}\n` }; },
    explanations: ['Middle element 4 takes L=4 linear checks, B=1 binary check.', 'Last element 7 takes L=7 linear checks, B=3 binary checks.'],
  }),

  // 7. Fundamentals — Expression & Precedence Evaluation
  buildSpec({
    slug: 'bg-fund-weighted-score',
    title: 'Weighted Contest Score Formula',
    description: 'In a coding contest with C correct answers (+4 each), W wrong answers (-1 each), and U unanswered (0 each), compute total score and percentage integer floor `(max(0, 4*C - W) * 100) // (4 * (C + W + U))`.',
    inputFormat: 'Three non-negative integers C W U (with C + W + U >= 1).',
    outputFormat: 'Print `score percentage` separated by one space.',
    constraints: ['0 <= C, W, U <= 10^6', 'C + W + U >= 1'],
    primaryTopicId: 'fundamentals', subtopicId: 'fundamentals.types-and-expressions', patternIds: ['input-output'],
    referenceSolutions: {
      python: 'c,w,u=map(int,input().split())\nsc=4*c-w\ntot=4*(c+w+u)\npct=(max(0,sc)*100)//tot\nprint(sc,pct)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); long c=sc.nextLong(),w=sc.nextLong(),u=sc.nextLong(); long s=4*c-w, tot=4*(c+w+u), pct=(Math.max(0L,s)*100)/tot; System.out.println(s+" "+pct); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ long long c,w,u; cin>>c>>w>>u; long long s=4*c-w, tot=4*(c+w+u), pct=(max(0LL,s)*100)/tot; cout<<s<<" "<<pct<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long c,w,u; if(scanf("%lld %lld %lld",&c,&w,&u)==3){ long long s=4*c-w, tot=4*(c+w+u), pos=s>0?s:0; printf("%lld %lld\\n",s,(pos*100)/tot); } return 0; }\n',
    },
    pairs: [[8,2,0], [0,5,0], [10,0,0], [0,0,10], [5,4,1], [1,1,1], [3,12,0], [20,5,5], [100000,0,0], [0,100,100], [7,3,2], [12,4,4], [2,10,3], [15,0,5], [4,1,0]],
    makeCase: ([c, w, u]) => { const s = 4 * c - w, tot = 4 * (c + w + u), pct = Math.floor((Math.max(0, s) * 100) / tot); return { input: `${c} ${w} ${u}\n`, output: `${s} ${pct}\n` }; },
    explanations: ['Score 4*8 - 2 = 30 out of 40 -> 75%.', 'Negative score -5 clamps percentage to 0.'],
  }),

  // 8. Fundamentals — Character Category Classifier
  buildSpec({
    slug: 'bg-fund-char-classification',
    title: 'Classify ASCII Character Category',
    description: 'Read a single non-whitespace printable ASCII character C. Print `UPPER`, `LOWER`, `DIGIT`, or `SYMBOL` accordingly.',
    inputFormat: 'Single printable character C.',
    outputFormat: 'UPPER, LOWER, DIGIT, or SYMBOL.',
    constraints: ['ASCII character between 33 and 126'],
    primaryTopicId: 'fundamentals', subtopicId: 'fundamentals.conditional-problem-solving', patternIds: ['conditional-logic'],
    referenceSolutions: {
      python: 'c=input().strip()[0]\nprint("UPPER" if "A"<=c<="Z" else "LOWER" if "a"<=c<="z" else "DIGIT" if "0"<=c<="9" else "SYMBOL")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ char c=new Scanner(System.in).next().charAt(0); if(c>=\'A\'&&c<=\'Z\')System.out.println("UPPER"); else if(c>=\'a\'&&c<=\'z\')System.out.println("LOWER"); else if(c>=\'0\'&&c<=\'9\')System.out.println("DIGIT"); else System.out.println("SYMBOL"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ char c; cin>>c; if(c>=\'A\'&&c<=\'Z\')cout<<"UPPER\\n"; else if(c>=\'a\'&&c<=\'z\')cout<<"LOWER\\n"; else if(c>=\'0\'&&c<=\'9\')cout<<"DIGIT\\n"; else cout<<"SYMBOL\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ char c; if(scanf(" %c",&c)==1){ if(c>=\'A\'&&c<=\'Z\')puts("UPPER"); else if(c>=\'a\'&&c<=\'z\')puts("LOWER"); else if(c>=\'0\'&&c<=\'9\')puts("DIGIT"); else puts("SYMBOL"); } return 0; }\n',
    },
    pairs: ['A', 'z', '5', '@', 'Z', 'a', '0', '9', '#', 'M', 'm', '!', '$', '?', '1'],
    makeCase: c => ({ input: `${c}\n`, output: `${c >= 'A' && c <= 'Z' ? 'UPPER' : c >= 'a' && c <= 'z' ? 'LOWER' : c >= '0' && c <= '9' ? 'DIGIT' : 'SYMBOL'}\n` }),
    explanations: ['"A" is uppercase.', '"z" is lowercase.'],
  }),

  // 9. Fundamentals — Triangle Validity & Type
  buildSpec({
    slug: 'bg-fund-triangle-validity',
    title: 'Classify Triangle Validity and Type',
    description: 'Given three positive side lengths a, b, c, print `INVALID` if they cannot form a non-degenerate triangle; otherwise print `EQUILATERAL`, `ISOSCELES`, or `SCALENE`.',
    inputFormat: 'Three integers a b c.',
    outputFormat: 'INVALID, EQUILATERAL, ISOSCELES, or SCALENE.',
    constraints: ['1 <= a, b, c <= 10^9'],
    primaryTopicId: 'fundamentals', subtopicId: 'fundamentals.conditional-problem-solving', patternIds: ['conditional-logic'],
    referenceSolutions: {
      python: 'a,b,c=sorted(map(int,input().split()))\nif a+b<=c: print("INVALID")\nelif a==c: print("EQUILATERAL")\nelif a==b or b==c: print("ISOSCELES")\nelse: print("SCALENE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); long[] x={sc.nextLong(),sc.nextLong(),sc.nextLong()}; Arrays.sort(x); if(x[0]+x[1]<=x[2])System.out.println("INVALID"); else if(x[0]==x[2])System.out.println("EQUILATERAL"); else if(x[0]==x[1]||x[1]==x[2])System.out.println("ISOSCELES"); else System.out.println("SCALENE"); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ long long a[3]; cin>>a[0]>>a[1]>>a[2]; sort(a,a+3); if(a[0]+a[1]<=a[2])cout<<"INVALID\\n"; else if(a[0]==a[2])cout<<"EQUILATERAL\\n"; else if(a[0]==a[1]||a[1]==a[2])cout<<"ISOSCELES\\n"; else cout<<"SCALENE\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long a,b,c,t; if(scanf("%lld %lld %lld",&a,&b,&c)==3){ if(a>b){t=a;a=b;b=t;} if(b>c){t=b;b=c;c=t;} if(a>b){t=a;a=b;b=t;} if(a+b<=c)puts("INVALID"); else if(a==c)puts("EQUILATERAL"); else if(a==b||b==c)puts("ISOSCELES"); else puts("SCALENE"); } return 0; }\n',
    },
    pairs: [[3,4,5], [1,2,3], [5,5,5], [5,5,8], [8,5,5], [10,2,2], [1000000000,1000000000,1000000000], [1000000000,1000000000,1], [7,10,5], [1,1,2], [6,6,6], [2,3,4], [9,4,4], [100,101,102], [4,5,4]],
    makeCase: ([a, b, c]) => { const x = [a, b, c].sort((u, v) => u - v); return { input: `${a} ${b} ${c}\n`, output: `${x[0] + x[1] <= x[2] ? 'INVALID' : x[0] === x[2] ? 'EQUILATERAL' : (x[0] === x[1] || x[1] === x[2]) ? 'ISOSCELES' : 'SCALENE'}\n` }; },
    explanations: ['3,4,5 form a valid SCALENE triangle.', '1+2 <= 3 is degenerate -> INVALID.'],
  }),

  // 10. Fundamentals — Modular Safe Power Function
  buildSpec({
    slug: 'bg-fund-modular-power',
    title: 'Modular Power Function (a^b mod m)',
    description: 'Write a helper function `modPow(a, b, m)` to compute `(a^b) % m` for large exponents using binary exponentiation cleanly.',
    inputFormat: 'Three integers a b m.',
    outputFormat: '(a^b) mod m.',
    constraints: ['0 <= a <= 10^9', '0 <= b <= 10^18', '2 <= m <= 10^9 + 7'],
    primaryTopicId: 'fundamentals', subtopicId: 'fundamentals.function-design', patternIds: ['modular-arithmetic'],
    difficultyScore: 4,
    referenceSolutions: {
      python: 'a,b,m=map(int,input().split())\nprint(pow(a,b,m))\n',
      java: 'import java.util.*; public class Solution { static long mp(long a,long b,long m){ long r=1%m; a%=m; while(b>0){ if((b&1)==1)r=(r*a)%m; a=(a*a)%m; b>>=1; } return r; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); System.out.println(mp(sc.nextLong(),sc.nextLong(),sc.nextLong())); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nlong long mp(long long a,long long b,long long m){ long long r=1%m; a%=m; while(b){ if(b&1)r=(r*a)%m; a=(a*a)%m; b>>=1; } return r; }\nint main(){ long long a,b,m; cin>>a>>b>>m; cout<<mp(a,b,m)<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long mp(long long a,long long b,long long m){ long long r=1%m; a%=m; while(b){ if(b&1)r=(r*a)%m; a=(a*a)%m; b>>=1; } return r; }\nint main(void){ long long a,b,m; if(scanf("%lld %lld %lld",&a,&b,&m)==3) printf("%lld\\n",mp(a,b,m)); return 0; }\n',
    },
    pairs: [[2,10,1000], [3,0,7], [0,5,7], [2,30,1000000007], [1000000000,1000000000,1000000007], [5,3,13], [7,13,100], [10,18,97], [123,456,789], [999999937,2,1000000007], [2,1000000000000,1000000007], [1,1000000,2], [6,6,17], [4,15,998244353], [8,0,10]],
    makeCase: ([a, b, m]) => { let r = 1n, ba = BigInt(a) % BigInt(m), bb = BigInt(b), bm = BigInt(m); while (bb > 0n) { if (bb & 1n) r = (r * ba) % bm; ba = (ba * ba) % bm; bb >>= 1n; } return { input: `${a} ${b} ${m}\n`, output: `${r.toString()}\n` }; },
    explanations: ['2^10 = 1024 -> 1024 % 1000 = 24.', '3^0 % 7 = 1.'],
  }),

  // 11. Fundamentals — Formatted Currency Split
  buildSpec({
    slug: 'bg-fund-cents-split',
    title: 'Exact Change Note Denominations',
    description: 'Given a non-negative integer rupee amount A, greedily break A into counts of `500`, `100`, `50`, `10`, and `1` notes using the fewest notes, printing the 5 counts separated by spaces.',
    inputFormat: 'Single integer A.',
    outputFormat: 'Five space-separated counts `c500 c100 c50 c10 c1`.',
    constraints: ['0 <= A <= 10^9'],
    primaryTopicId: 'fundamentals', subtopicId: 'fundamentals.input-output-contracts', patternIds: ['input-output'],
    referenceSolutions: {
      python: 'a=int(input()); res=[]\nfor d in (500,100,50,10,1): res.append(a//d); a%=d\nprint(" ".join(map(str,res)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long a=new Scanner(System.in).nextLong(); int[] ds={500,100,50,10,1}; StringBuilder sb=new StringBuilder(); for(int i=0;i<5;i++){ if(i>0)sb.append(" "); sb.append(a/ds[i]); a%=ds[i]; } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long a; cin>>a; int ds[5]={500,100,50,10,1}; for(int i=0;i<5;i++){ cout<<(i?" ":"")<<(a/ds[i]); a%=ds[i]; } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long a; if(scanf("%lld",&a)==1){ int ds[5]={500,100,50,10,1}; for(int i=0;i<5;i++){ printf("%s%lld",i?" ":"",a/ds[i]); a%=ds[i]; } putchar(\'\\n\'); } return 0; }\n',
    },
    pairs: [1367, 0, 500, 99, 659, 1000, 1, 9, 49, 150, 1000000, 888, 12345, 75, 499],
    makeCase: a => { let rem = a; const c = [500,100,50,10,1].map(d => { const k = Math.floor(rem / d); rem %= d; return k; }); return { input: `${a}\n`, output: `${c.join(' ')}\n` }; },
    explanations: ['1367 = 2*500 + 3*100 + 1*50 + 1*10 + 7*1.', 'Amount 0 -> all zeros.'],
  }),

  // 12. Fundamentals — Leap Year Counter in Range
  buildSpec({
    slug: 'bg-fund-leap-year-range',
    title: 'Count Leap Years in Year Range',
    description: 'Given two years L and R, count how many Gregorian leap years exist in [L, R] inclusive cleanly (year % 400 == 0 or (year % 4 == 0 and year % 100 != 0)).',
    inputFormat: 'Two integers L and R.',
    outputFormat: 'Leap year count in [L, R].',
    constraints: ['1 <= L <= R <= 10^9'],
    primaryTopicId: 'fundamentals', subtopicId: 'fundamentals.function-design', patternIds: ['conditional-logic'],
    referenceSolutions: {
      python: 'l,r=map(int,input().split())\ndef cnt(y): return y//4 - y//100 + y//400\nprint(cnt(r)-cnt(l-1))\n',
      java: 'import java.util.*; public class Solution { static long cnt(long y){ return y/4 - y/100 + y/400; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); long l=sc.nextLong(), r=sc.nextLong(); System.out.println(cnt(r)-cnt(l-1)); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nlong long cnt(long long y){ return y/4 - y/100 + y/400; }\nint main(){ long long l,r; cin>>l>>r; cout<<(cnt(r)-cnt(l-1))<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long cnt(long long y){ return y/4 - y/100 + y/400; }\nint main(void){ long long l,r; if(scanf("%lld %lld",&l,&r)==2) printf("%lld\\n",cnt(r)-cnt(l-1)); return 0; }\n',
    },
    pairs: [[2000,2024], [1900,1900], [2000,2000], [1,10], [2020,2020], [2021,2023], [1600,2000], [1999,2001], [1,100], [1,400], [2024,2032], [1,1000000], [1995,2005], [2100,2104], [1,1]],
    makeCase: ([l, r]) => { const cnt = y => Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400); return { input: `${l} ${r}\n`, output: `${cnt(r) - cnt(l - 1)}\n` }; },
    explanations: ['2000, 2004, 2008, 2012, 2016, 2020, 2024 -> 7 leap years.', '1900 is divisible by 100 but not 400 -> 0 leap years.'],
  }),

  // 13. Loops & Patterns — Factorial N! (up to 20)
  buildSpec({
    slug: 'bg-loop-factorial',
    title: 'Exact Integer Factorial (0! to 20!)',
    description: 'Given an integer N in [0, 20], compute N! using iterative loops and 64-bit integer arithmetic.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Single 64-bit integer N!.',
    constraints: ['0 <= N <= 20'],
    primaryTopicId: 'loops-patterns', subtopicId: 'loops-patterns.iteration', patternIds: ['loops'],
    referenceSolutions: {
      python: 'n=int(input()); f=1\nfor i in range(2,n+1): f*=i\nprint(f)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); long f=1; for(int i=2;i<=n;i++) f*=i; System.out.println(f); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ int n; cin>>n; long long f=1; for(int i=2;i<=n;i++) f*=i; cout<<f<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long f=1; for(int i=2;i<=n;i++) f*=i; printf("%lld\\n",f); } return 0; }\n',
    },
    pairs: [5, 0, 1, 2, 3, 4, 6, 7, 8, 10, 12, 15, 17, 19, 20],
    makeCase: n => { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return { input: `${n}\n`, output: `${f.toString()}\n` }; },
    explanations: ['5! = 120.', '0! = 1.'],
  }),

  // 14. Loops & Patterns — Hollow Box Star Pattern
  buildSpec({
    slug: 'bg-loop-hollow-box',
    title: 'Hollow Rectangle Star Pattern',
    description: 'Given rows R and columns C, print an R x C hollow rectangle of `*` on the border and `.` strictly inside (no spaces between characters on a row).',
    inputFormat: 'Two integers R and C.',
    outputFormat: 'R lines each of length C consisting of `*` and `.`.',
    constraints: ['1 <= R, C <= 50'],
    primaryTopicId: 'loops-patterns', subtopicId: 'loops-patterns.nested-iteration', patternIds: ['loops'],
    referenceSolutions: {
      python: 'r,c=map(int,input().split())\nfor i in range(r):\n    print("".join("*" if i==0 or i==r-1 or j==0 or j==c-1 else "." for j in range(c)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int r=sc.nextInt(), c=sc.nextInt(); StringBuilder sb=new StringBuilder(); for(int i=0;i<r;i++){ for(int j=0;j<c;j++) sb.append(i==0||i==r-1||j==0||j==c-1?\'*\':\'.\'); sb.append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ int r,c; cin>>r>>c; for(int i=0;i<r;i++){ for(int j=0;j<c;j++) cout<<(i==0||i==r-1||j==0||j==c-1?\'*\':\'.\'); cout<<"\\n"; } }\n',
      c: '#include <stdio.h>\nint main(void){ int r,c; if(scanf("%d %d",&r,&c)==2){ for(int i=0;i<r;i++){ for(int j=0;j<c;j++) putchar(i==0||i==r-1||j==0||j==c-1?\'*\':\'.\'); putchar(\'\\n\'); } } return 0; }\n',
    },
    pairs: [[4,5], [1,1], [1,4], [4,1], [2,2], [3,3], [5,5], [3,6], [6,3], [4,4], [2,5], [5,2], [7,7], [8,4], [6,8]],
    makeCase: ([r, c]) => { const lines = []; for (let i = 0; i < r; i++) { let row = ''; for (let j = 0; j < c; j++) row += (i === 0 || i === r - 1 || j === 0 || j === c - 1) ? '*' : '.'; lines.push(row); } return { input: `${r} ${c}\n`, output: `${lines.join('\n')}\n` }; },
    explanations: ['Border uses `*`, inner 2x3 core uses `.`.', '1x1 box prints single `*`.'],
  }),

  // 15. Loops & Patterns — Number Triangle
  buildSpec({
    slug: 'bg-loop-number-triangle',
    title: 'Row-Wise Number Triangle Pattern',
    description: 'Given N, print N rows where row i (1 <= i <= N) contains the integers 1 through i separated by single spaces.',
    inputFormat: 'Single integer N.',
    outputFormat: 'N lines forming the number triangle.',
    constraints: ['1 <= N <= 40'],
    primaryTopicId: 'loops-patterns', subtopicId: 'loops-patterns.number-patterns', patternIds: ['loops'],
    referenceSolutions: {
      python: 'n=int(input())\nfor i in range(1,n+1): print(" ".join(map(str,range(1,i+1))))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); StringBuilder sb=new StringBuilder(); for(int i=1;i<=n;i++){ for(int j=1;j<=i;j++){ if(j>1)sb.append(" "); sb.append(j); } sb.append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ int n; cin>>n; for(int i=1;i<=n;i++){ for(int j=1;j<=i;j++) cout<<(j>1?" ":"")<<j; cout<<"\\n"; } }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ for(int i=1;i<=n;i++){ for(int j=1;j<=i;j++) printf("%s%d",j>1?" ":"",j); putchar(\'\\n\'); } } return 0; }\n',
    },
    pairs: [4, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30],
    makeCase: n => { const out = []; for (let i = 1; i <= n; i++) out.push(Array.from({ length: i }, (_, j) => j + 1).join(' ')); return { input: `${n}\n`, output: `${out.join('\n')}\n` }; },
    explanations: ['Prints rows 1, 1 2, 1 2 3, 1 2 3 4.', 'Single row "1" for N = 1.'],
  }),

  // 16. Loops & Patterns — Floyd's Triangle
  buildSpec({
    slug: 'bg-loop-floyds-triangle',
    title: 'Floyds Triangle',
    description: 'Given positive integer N, print Floyd\'s triangle of N rows containing consecutive integers starting from 1, with row i holding i space-separated numbers.',
    inputFormat: 'Single integer N.',
    outputFormat: 'N rows of Floyd\'s triangle.',
    constraints: ['1 <= N <= 30'],
    primaryTopicId: 'loops-patterns', subtopicId: 'loops-patterns.number-patterns', patternIds: ['loops'],
    referenceSolutions: {
      python: 'n=int(input()); cur=1\nfor i in range(1,n+1):\n    print(" ".join(str(cur+j) for j in range(i))); cur+=i\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ int n=new Scanner(System.in).nextInt(), c=1; StringBuilder sb=new StringBuilder(); for(int i=1;i<=n;i++){ for(int j=0;j<i;j++){if(j>0)sb.append(" ");sb.append(c++);} sb.append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ int n,c=1; cin>>n; for(int i=1;i<=n;i++){ for(int j=0;j<i;j++) cout<<(j?" ":"")<<(c++); cout<<"\\n"; } }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ int c=1; for(int i=1;i<=n;i++){ for(int j=0;j<i;j++) printf("%s%d",j?" ":"",c++); putchar(\'\\n\'); } } return 0; }\n',
    },
    pairs: [4, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20],
    makeCase: n => { let c = 1; const out = []; for (let i = 1; i <= n; i++) { const r = []; for (let j = 0; j < i; j++) r.push(c++); out.push(r.join(' ')); } return { input: `${n}\n`, output: `${out.join('\n')}\n` }; },
    explanations: ['Row 1: 1; Row 2: 2 3; Row 3: 4 5 6; Row 4: 7 8 9 10.', 'N=1 -> 1.'],
  }),

  // 17. Loops & Patterns — Character Pyramid Pattern
  buildSpec({
    slug: 'bg-loop-char-triangle',
    title: 'Alphabet Triangle Pattern',
    description: 'Given N (1 <= N <= 26), print N rows where row i repeats the i-th uppercase letter (`A` for i=1, `B` for i=2, ...) exactly i times without spaces.',
    inputFormat: 'Single integer N.',
    outputFormat: 'N lines forming the alphabet triangle.',
    constraints: ['1 <= N <= 26'],
    primaryTopicId: 'loops-patterns', subtopicId: 'loops-patterns.character-patterns', patternIds: ['loops'],
    referenceSolutions: {
      python: 'n=int(input())\nfor i in range(n): print(chr(65+i)*(i+1))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ char c=(char)(\'A\'+i); for(int j=0;j<=i;j++) sb.append(c); sb.append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ int n; cin>>n; for(int i=0;i<n;i++) cout<<string(i+1,\'A\'+i)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ for(int i=0;i<n;i++){ for(int j=0;j<=i;j++) putchar(\'A\'+i); putchar(\'\\n\'); } } return 0; }\n',
    },
    pairs: [4, 1, 2, 3, 5, 6, 7, 8, 9, 10, 13, 16, 20, 23, 26],
    makeCase: n => { const o = []; for (let i = 0; i < n; i++) o.push(String.fromCharCode(65 + i).repeat(i + 1)); return { input: `${n}\n`, output: `${o.join('\n')}\n` }; },
    explanations: ['Rows A, BB, CCC, DDDD.', 'N = 1 -> A.'],
  }),

  // 18. Loops & Patterns — Sum of Even Fibonacci Numbers <= Limit
  buildSpec({
    slug: 'bg-loop-even-fib-sum',
    title: 'Sum of Even Fibonacci Numbers Up To Limit',
    description: 'Given positive integer L, generate standard Fibonacci terms (1, 2, 3, 5, 8, ...) <= L and print the sum of all even terms.',
    inputFormat: 'Single integer L.',
    outputFormat: 'Sum of even Fibonacci terms <= L.',
    constraints: ['1 <= L <= 10^15'],
    primaryTopicId: 'loops-patterns', subtopicId: 'loops-patterns.iteration', patternIds: ['loops'],
    referenceSolutions: {
      python: 'L=int(input()); a,b=1,2; s=0\nwhile a<=L:\n    if a%2==0: s+=a\n    a,b=b,a+b\nprint(s)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long L=new Scanner(System.in).nextLong(), a=1,b=2,s=0; while(a<=L){ if((a&1)==0)s+=a; long c=a+b; a=b; b=c; } System.out.println(s); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long L,a=1,b=2,s=0; cin>>L; while(a<=L){ if((a&1)==0)s+=a; long long c=a+b; a=b; b=c; } cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long L; if(scanf("%lld",&L)==1){ long long a=1,b=2,s=0; while(a<=L){ if((a&1)==0)s+=a; long long c=a+b; a=b; b=c; } printf("%lld\\n",s); } return 0; }\n',
    },
    pairs: [10, 1, 2, 3, 8, 34, 100, 1000, 4000000, 1000000000, 1000000000000, 1000000000000000, 33, 144, 5],
    makeCase: L => { let a = 1n, b = 2n, s = 0n, bl = BigInt(L); while (a <= bl) { if (a % 2n === 0n) s += a; [a, b] = [b, a + b]; } return { input: `${L}\n`, output: `${s.toString()}\n` }; },
    explanations: ['Even terms <= 10 are 2 and 8 -> 10.', 'No even Fibonacci <= 1 -> 0.'],
  }),

  // 19. Arrays Remedial Pool — Equilibrium Prefix Split Count
  buildSpec({
    slug: 'bg-rem-array-split-ways',
    title: 'Count Fair Prefix-Suffix Array Splits',
    description: 'Given N integers, count how many valid split indices i (0 <= i <= N - 2) make the prefix sum A[0..i] >= suffix sum A[i+1..N-1].',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Count of valid splits.',
    constraints: ['2 <= N <= 10^5', '-10^5 <= A[i] <= 10^5'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.basic-subarrays', patternIds: ['subarray-processing'],
    usage: ['remedial-practice', 'adaptive-practice'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; tot=sum(a); pref=0; cnt=0\nfor i in range(len(a)-1):\n    pref+=a[i]\n    if pref>=tot-pref: cnt+=1\nprint(cnt)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; long tot=0; for(int i=0;i<n;i++){a[i]=sc.nextLong();tot+=a[i];} long p=0; int cnt=0; for(int i=0;i<n-1;i++){p+=a[i]; if(p>=tot-p)cnt++;} System.out.println(cnt); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); long long tot=0,p=0; for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];} int cnt=0; for(int i=0;i<n-1;i++){p+=a[i]; if(p>=tot-p)cnt++;} cout<<cnt<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); long long tot=0,p=0; for(int i=0;i<n;i++){scanf("%lld",&a[i]);tot+=a[i];} int cnt=0; for(int i=0;i<n-1;i++){p+=a[i]; if(p>=tot-p)cnt++;} printf("%d\\n",cnt); free(a); return 0; }\n',
    },
    pairs: [[10,4,-8,7], [2,3,1,0], [0,0], [-5,-5], [1,1,1,1], [100,1], [1,100], [-10,5,5], [5,-2,3,4], [8,4,2,1], [3,3,3], [-1,-2,-3,-4], [10,-10,10], [4,4,4,4], [1,2]],
    makeCase: a => { const tot = a.reduce((u, v) => u + v, 0); let p = 0, c = 0; for (let i = 0; i < a.length - 1; i++) { p += a[i]; if (p >= tot - p) c++; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${c}\n` }; },
    explanations: ['Splits at i=0 (10 >= 3) and i=1 (14 >= -1) are valid -> 2.', 'Splits at i=1 (5>=1) and i=2 (6>=0) -> 2.'],
  }),

  // 20. Revision Pool — Subsequence Check Revision
  buildSpec({
    slug: 'bg-rev-subsequence-check',
    title: 'Case-Sensitive Subsequence Verification',
    description: 'Given two non-empty words S and T, print "YES" if S can be formed by deleting zero or more characters from T without reordering, otherwise "NO".',
    inputFormat: 'Line 1: S. Line 2: T.',
    outputFormat: 'YES or NO.',
    constraints: ['1 <= length(S), length(T) <= 10^5'],
    primaryTopicId: 'strings', subtopicId: 'strings.subsequences', patternIds: ['same-direction-pointers'],
    usage: ['revision', 'adaptive-practice'],
    referenceSolutions: {
      python: 'import sys\ns=sys.stdin.readline().strip(); t=sys.stdin.readline().strip()\ni=0\nfor c in t:\n    if i<len(s) and s[i]==c: i+=1\nprint("YES" if i==len(s) else "NO")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String s=sc.next(), t=sc.next(); int i=0; for(int j=0;j<t.length()&&i<s.length();j++) if(s.charAt(i)==t.charAt(j))i++; System.out.println(i==s.length()?"YES":"NO"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s,t; cin>>s>>t; size_t i=0; for(size_t j=0;j<t.size()&&i<s.size();j++) if(s[i]==t[j])i++; cout<<(i==s.size()?"YES":"NO")<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ static char s[100005],t[100005]; if(scanf("%100004s %100004s",s,t)==2){ int i=0; for(int j=0;t[j]&&s[i];j++) if(s[i]==t[j])i++; puts(!s[i]?"YES":"NO"); } return 0; }\n',
    },
    pairs: [['ace','abcde'], ['aec','abcde'], ['a','a'], ['a','b'], ['xyz','xaybzc'], ['Ab','aB'], ['code','bcodec'], ['aaa','aa'], ['aa','aaa'], ['z','abcdez'], ['binari','bbiinnaarrii'], ['hello','hlleo'], ['cat','caterpillar'], ['dog','do'], ['test','ttteeesst']],
    makeCase: ([s, t]) => { let i = 0; for (const c of t) if (i < s.length && s[i] === c) i++; return { input: `${s}\n${t}\n`, output: `${i === s.length ? 'YES' : 'NO'}\n` }; },
    explanations: ['"ace" appears in order inside "abcde".', 'Case sensitivity: "Ab" != subsequence of "aB".'],
  }),

  // 21. Reserved Beginner Assessment Pool 1 — Sorted Rotation Check
  buildSpec({
    slug: 'bg-assess-sorted-rotate-check',
    title: 'Check If Array Is Non-Decreasing After Rotation',
    description: 'Given an array of N integers, print "TRUE" if it could have originally been sorted in non-decreasing order and then circularly rotated any number of times (including 0); otherwise "FALSE".',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'TRUE or FALSE.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.rotation', patternIds: ['traversal'],
    pool: 'reserved_assessment',
    usage: ['topic-assessment', 'promotion-assessment', 'diagnostic-assessment'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a); drops=sum(1 for i in range(n) if a[i]>a[(i+1)%n])\nprint("TRUE" if drops<=1 else "FALSE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); int drops=0; for(int i=0;i<n;i++) if(a[i]>a[(i+1)%n]) drops++; System.out.println(drops<=1?"TRUE":"FALSE"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; int drops=0; for(int i=0;i<n;i++) if(a[i]>a[(i+1)%n]) drops++; cout<<(drops<=1?"TRUE":"FALSE")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); int drops=0; for(int i=0;i<n;i++) if(a[i]>a[(i+1)%n]) drops++; puts(drops<=1?"TRUE":"FALSE"); free(a); return 0; }\n',
    },
    pairs: [[3,4,5,1,2], [2,1,3,4], [1,2,3], [5], [1,1,1], [2,2,1,2], [4,5,1,2,3], [3,1,2,3], [5,4,3,2,1], [10,20,5,10], [10,20,5,15], [-5,-1,-10,-5], [2,1], [1,3,2], [6,7,7,1,2,6]],
    makeCase: a => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] > a[(i + 1) % a.length]) d++; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${d <= 1 ? 'TRUE' : 'FALSE'}\n` }; },
    explanations: ['[1,2,3,4,5] rotated 2 steps has at most 1 descent -> TRUE.', '[2,1,3,4] has two circular descents (2>1 and 4>2) -> FALSE.'],
  }),

  // 22. Reserved Beginner Assessment Pool 2 — Two-Pointer Pair Sum Count
  buildSpec({
    slug: 'bg-assess-two-pointer-pair-count',
    title: 'Count Pairs Equal To Target in Sorted Unique Array',
    description: 'Given N strictly increasing integers A[0..N-1] and target integer T, count how many pairs (i < j) satisfy A[i] + A[j] == T using two pointers.',
    inputFormat: 'Line 1: N. Line 2: N strictly increasing integers. Line 3: T.',
    outputFormat: 'Integer pair count.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], T <= 10^9'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.pair-search', patternIds: ['opposite-pointers'],
    pool: 'reserved_assessment',
    usage: ['topic-assessment', 'promotion-assessment'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; t=d[1+n]; l,r=0,n-1; ans=0\nwhile l<r:\n    s=a[l]+a[r]\n    if s==t: ans+=1; l+=1; r-=1\n    elif s<t: l+=1\n    else: r-=1\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long t=sc.nextLong(); int l=0,r=n-1; long ans=0; while(l<r){ long s=a[l]+a[r]; if(s==t){ans++;l++;r--;} else if(s<t)l++; else r--; } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long t; cin>>t; int l=0,r=n-1; long long ans=0; while(l<r){ long long s=a[l]+a[r]; if(s==t){ans++;l++;r--;} else if(s<t)l++; else r--; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long t; scanf("%lld",&t); int l=0,r=n-1; long long ans=0; while(l<r){ long long s=a[l]+a[r]; if(s==t){ans++;l++;r--;} else if(s<t)l++; else r--; } printf("%lld\\n",ans); free(a); return 0; }\n',
    },
    pairs: [[[1,2,3,4,5],6], [[1,2,3],10], [[5],5], [[-5,-2,0,2,5],0], [[1,3,5,7,9],10], [[1,2],3], [[-10,-5,0,5,10,15],5], [[2,4,6,8],10], [[-1000000000,1000000000],0], [[1,2,3,4,5,6],7], [[10,20,30],25], [[-3,-1,1,3],0], [[0,1,2,3],3], [[5,10,15,20],25], [[1,4,7,11],12]],
    makeCase: ([a, t]) => { let l = 0, r = a.length - 1, c = 0; while (l < r) { const s = a[l] + a[r]; if (s === t) { c++; l++; r--; } else if (s < t) l++; else r--; } return { input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: `${c}\n` }; },
    explanations: ['Pairs (1,5) and (2,4) sum to 6 -> 2.', 'No pair sums to 10 -> 0.'],
  }),

  // 23. Reserved Beginner Assessment Pool 3 — Largest Anagram Group Size
  buildSpec({
    slug: 'bg-assess-anagram-groups-size',
    title: 'Maximum Anagram Group Size',
    description: 'Given N lowercase words, group words that are anagrams of each other and print two integers: total number of distinct anagram groups and size of the largest group.',
    inputFormat: 'Line 1: N. Line 2: N lowercase words separated by spaces.',
    outputFormat: 'Print `groupCount maxGroupSize`.',
    constraints: ['1 <= N <= 10^4', '1 <= length(word) <= 30'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.grouping', patternIds: ['anagram', 'grouping'],
    pool: 'reserved_assessment',
    usage: ['topic-assessment', 'promotion-assessment'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=sys.stdin.read().split()\nn=int(d[0]); c=Counter("".join(sorted(w)) for w in d[1:1+n])\nprint(len(c), max(c.values()))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); HashMap<String,Integer> m=new HashMap<>(); int mx=0; for(int i=0;i<n;i++){ char[] ch=sc.next().toCharArray(); Arrays.sort(ch); String k=new String(ch); int v=m.getOrDefault(k,0)+1; m.put(k,v); if(v>mx)mx=v; } System.out.println(m.size()+" "+mx); } }\n',
      cpp: '#include <iostream>\n#include <unordered_map>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; unordered_map<string,int> m; int mx=0; string s; for(int i=0;i<n;i++){ cin>>s; sort(s.begin(),s.end()); mx=max(mx,++m[s]); } cout<<m.size()<<" "<<mx<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint cmpc(const void*a,const void*b){ return *(const char*)a - *(const char*)b; }\nint cmps(const void*a,const void*b){ return strcmp(*(const char*const*)a, *(const char*const*)b); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; char **w=malloc(sizeof(char*)*n); for(int i=0;i<n;i++){ w[i]=malloc(32); scanf("%31s",w[i]); qsort(w[i],strlen(w[i]),1,cmpc); } qsort(w,n,sizeof(char*),cmps); int g=0,mx=0; for(int i=0;i<n;){ int j=i; while(j<n&&!strcmp(w[i],w[j]))j++; g++; if(j-i>mx)mx=j-i; i=j; } printf("%d %d\\n",g,mx); for(int i=0;i<n;i++)free(w[i]); free(w); return 0; }\n',
    },
    pairs: [
      ['eat','tea','tan','ate','nat','bat'],
      ['a'],
      ['abc','def','ghi'],
      ['ab','ba','ab','ba'],
      ['listen','silent','enlist','inlets','hello'],
      ['z','zz','zzz'],
      ['rat','tar','art'],
      ['one','two','three'],
      ['x','x','x','y'],
      ['loop','pool','polo','lopo','dot'],
      ['top','pot','opt','stop','pots'],
      ['aa','aa'],
      ['cab','bca','abc','cba'],
      ['cat','dog','bird','fish'],
      ['code','doce','ecod','code'],
    ],
    makeCase: ws => { const m = new Map(); for (const w of ws) { const k = [...w].sort().join(''); m.set(k, (m.get(k) || 0) + 1); } return { input: `${ws.length}\n${ws.join(' ')}\n`, output: `${m.size} ${Math.max(...m.values())}\n` }; },
    explanations: ['3 groups ([eat,tea,ate], [tan,nat], [bat]); largest group has size 3.', 'Single word -> 1 group of size 1.'],
  }),

  // 24. Reserved Assessment — Recursive Digit Sum (Digital Root Recursive)
  buildSpec({
    slug: 'bg-assess-recursive-digit-sum',
    title: 'Recursive Super Digit',
    description: 'Given positive integer S and repeat count K, define P as concatenating S with itself K times, and recursively compute P\'s single-digit super digit by summing digits until length 1.',
    inputFormat: 'Word integer S and integer K separated by space.',
    outputFormat: 'Single digit 1..9.',
    constraints: ['1 <= length(S) <= 10^5', '1 <= K <= 10^5'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.recursive-math', patternIds: ['digit-processing'],
    pool: 'reserved_assessment',
    usage: ['topic-assessment', 'promotion-assessment'],
    referenceSolutions: {
      python: 's,k=input().split(); k=int(k)\ndef sd(n):\n    if n<10: return n\n    return sd(sum(int(c) for c in str(n)))\nprint(sd(sum(int(c) for c in s)*k))\n',
      java: 'import java.util.*; public class Solution { static long sd(long n){ return n<10?n:sd(sumD(n)); } static long sumD(long n){ long s=0; while(n>0){s+=n%10;n/=10;} return s; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); String s=sc.next(); long k=sc.nextLong(), sum=0; for(int i=0;i<s.length();i++) sum+=s.charAt(i)-\'0\'; System.out.println(sd(sum*k)); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nlong long sd(long long n){ if(n<10)return n; long long s=0; while(n){s+=n%10;n/=10;} return sd(s); }\nint main(){ string s; long long k,sum=0; cin>>s>>k; for(char c:s) sum+=c-\'0\'; cout<<sd(sum*k)<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long sd(long long n){ if(n<10)return n; long long s=0; while(n){s+=n%10;n/=10;} return sd(s); }\nint main(void){ static char s[100005]; long long k; if(scanf("%100004s %lld",s,&k)==2){ long long sum=0; for(int i=0;s[i];i++) sum+=s[i]-\'0\'; printf("%lld\\n",sd(sum*k)); } return 0; }\n',
    },
    pairs: [['9875',4], ['148',3], ['123',3], ['9',100000], ['1',1], ['9999999999',100], ['5',5], ['1000000000',7], ['42',10], ['77',2], ['88',3], ['12345',2], ['6',4], ['333',3], ['19',1]],
    makeCase: ([s, k]) => { const sd = n => (n < 10 ? n : sd([...String(n)].reduce((a, c) => a + Number(c), 0))); const sum = [...s].reduce((a, c) => a + Number(c), 0) * k; return { input: `${s} ${k}\n`, output: `${sd(sum)}\n` }; },
    explanations: ['(9+8+7+5)*4 = 116 -> 8.', '1+4+8 = 13 -> 39 -> 12 -> 3.'],
  }),

  // 25. Revision Pool — Custom Sort by Digit Count then Value
  buildSpec({
    slug: 'bg-rev-sort-by-bitcount',
    title: 'Sort Integers by Set-Bit Count',
    description: 'Given N non-negative integers, sort them in ascending order of the count of `1` bits in their binary representation; break ties by smaller integer value first.',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: 'N sorted integers separated by single spaces.',
    constraints: ['1 <= N <= 10^4', '0 <= A[i] <= 10^9'],
    primaryTopicId: 'sorting', subtopicId: 'sorting.applications', patternIds: ['comparison-sort', 'bit-counting'],
    usage: ['revision', 'adaptive-practice'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]], key=lambda x:(x.bit_count(),x))\nprint(" ".join(map(str,a)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); Integer[] a=new Integer[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt(); Arrays.sort(a,(x,y)->{ int d=Integer.bitCount(x)-Integer.bitCount(y); return d!=0?d:Integer.compare(x,y); }); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(a[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint bc(unsigned int x){ int c=0; while(x){c+=x&1u;x>>=1;} return c; }\nint main(){ int n; cin>>n; vector<unsigned int> a(n); for(int i=0;i<n;i++) cin>>a[i]; sort(a.begin(),a.end(),[](unsigned int x,unsigned int y){ int bx=bc(x),by=bc(y); return bx!=by?bx<by:x<y; }); for(int i=0;i<n;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint bc(unsigned int x){ int c=0; while(x){c+=x&1u;x>>=1;} return c; }\nint cmp(const void*x,const void*y){ unsigned int a=*(const unsigned int*)x,b=*(const unsigned int*)y; int da=bc(a),db=bc(b); if(da!=db) return da-db; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; unsigned int *a=malloc(sizeof(unsigned int)*n); for(int i=0;i<n;i++) scanf("%u",&a[i]); qsort(a,n,sizeof(unsigned int),cmp); for(int i=0;i<n;i++) printf("%s%u",i?" ":"",a[i]); putchar(\'\\n\'); free(a); return 0; }\n',
    },
    pairs: [[0,1,2,3,4,5,6,7,8], [1024,512,256,128,64,32,16,8,4,2,1], [7,3,1,15], [5], [0,0,1], [10,20,30,40], [9,8,7,6], [31,15,7,3,1,0], [100,200,300], [17,33,65], [14,13,11,7], [2,4,8,3,5,6], [1000000000,1], [42,21,11], [99,100]],
    makeCase: a => { const bc = x => { let c = 0, v = x; while (v > 0) { c += v & 1; v >>>= 1; } return c; }; const s = [...a].sort((x, y) => (bc(x) - bc(y)) || (x - y)); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${s.join(' ')}\n` }; },
    explanations: ['Sorted by popcount (0->0, 1/2/4/8->1, 3/5/6->2, 7->3).', 'All powers of 2 have 1 set bit -> sorted numerically.'],
  }),
];

module.exports = { beginnerCoreBatch4 };
