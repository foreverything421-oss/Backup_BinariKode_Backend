// Beginner Batch 2 (25 four-language DSA problems: 12 legacy repairs + 13 missing Beginner core curriculum requirements)
// Covers Mathematics, Arrays, Strings, Sorting, Searching, Hashing, Two Pointers.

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
  difficultyScore = 3, estimatedTimeMinutes = 15,
  usage = ['core-learning'], pool = 'public_practice',
  sourceType = 'master_generated',
  originReference,
  referenceSolutions, pairs, makeCase, explanations, hints = ['Trace edge cases carefully.', 'Verify 32-bit/64-bit integer bounds.'],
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
    sourceType,
    originReference: originReference || `batches/beginnerCoreBatch2.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:beginnerCoreBatch2.v1.js#${slug}`,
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

const beginnerCoreBatch2 = [
  // 1. Legacy Repair: Armstrong Number
  buildSpec({
    slug: 'armstrong-number',
    title: 'Armstrong Number',
    sourceType: 'master_curated',
    description: 'Given a non-negative integer N, determine whether N is an Armstrong number. A k-digit number N is an Armstrong number if the sum of each digit raised to the k-th power equals N itself.',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print "true" if N is an Armstrong number, otherwise print "false".',
    constraints: ['0 <= N <= 10^8'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.digits', patternIds: ['digit-processing'],
    referenceSolutions: {
      python: 'n=int(input())\ns=str(n); k=len(s)\nprint("true" if sum(int(c)**k for c in s)==n else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); String s=Long.toString(n); int k=s.length(); long sum=0; for(int i=0;i<k;i++){ long d=s.charAt(i)-\'0\', p=1; for(int j=0;j<k;j++) p*=d; sum+=p; } System.out.println(sum==n?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ long long n; cin>>n; string s=to_string(n); int k=s.size(); long long sum=0; for(char c:s){ long long d=c-\'0\', p=1; for(int j=0;j<k;j++) p*=d; sum+=p; } cout<<(sum==n?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1){ char s[32]; sprintf(s,"%lld",n); int k=(int)strlen(s); long long sum=0; for(int i=0;i<k;i++){ long long d=s[i]-\'0\', p=1; for(int j=0;j<k;j++) p*=d; sum+=p; } puts(sum==n?"true":"false"); } return 0; }\n',
    },
    pairs: [153, 123, 0, 1, 9, 10, 370, 371, 407, 1634, 8208, 9474, 9475, 54748, 92727, 93084],
    makeCase: n => {
      const s = String(n);
      const k = s.length;
      const sum = [...s].reduce((a, c) => a + Number(c) ** k, 0);
      return { input: `${n}\n`, output: `${sum === n ? 'true' : 'false'}\n` };
    },
    explanations: ['1^3 + 5^3 + 3^3 = 153 -> true.', '1^3 + 2^3 + 3^3 = 36 != 123 -> false.'],
  }),

  // 2. Legacy Repair: Perfect Number
  buildSpec({
    slug: 'perfect-number',
    title: 'Perfect Number',
    sourceType: 'master_curated',
    description: 'Given a positive integer N, print "true" if N equals the sum of all its proper positive divisors (all divisors strictly less than N); otherwise print "false".',
    inputFormat: 'A single positive integer N.',
    outputFormat: 'Print "true" or "false" (lowercase).',
    constraints: ['1 <= N <= 10^8'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.divisibility', patternIds: ['divisibility'],
    referenceSolutions: {
      python: 'n=int(input())\nif n<=1: print("false")\nelse:\n    s=1; i=2\n    while i*i<=n:\n        if n%i==0:\n            s+=i\n            if i*i!=n: s+=n//i\n        i+=1\n    print("true" if s==n else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); if(n<=1){System.out.println("false"); return;} long s=1; for(long i=2;i*i<=n;i++) if(n%i==0){ s+=i; if(i*i!=n) s+=n/i; } System.out.println(s==n?"true":"false"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; if(n<=1){cout<<"false\\n"; return 0;} long long s=1; for(long long i=2;i*i<=n;i++) if(n%i==0){ s+=i; if(i*i!=n) s+=n/i; } cout<<(s==n?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1){ if(n<=1){puts("false"); return 0;} long long s=1; for(long long i=2;i*i<=n;i++) if(n%i==0){ s+=i; if(i*i!=n) s+=n/i; } puts(s==n?"true":"false"); } return 0; }\n',
    },
    pairs: [28, 7, 1, 2, 6, 12, 24, 36, 496, 8128, 8129, 33550336, 33550335, 100, 1000000],
    makeCase: n => {
      if (n <= 1) return { input: `${n}\n`, output: 'false\n' };
      let s = 1;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) { s += i; if (i * i !== n) s += n / i; }
      return { input: `${n}\n`, output: `${s === n ? 'true' : 'false'}\n` };
    },
    explanations: ['1 + 2 + 4 + 7 + 14 = 28 -> true.', 'Proper divisor of 7 is only 1 -> false.'],
  }),

  // 3. Legacy Repair: Power of Three
  buildSpec({
    slug: 'power-of-three',
    title: 'Power of Three',
    sourceType: 'master_curated',
    description: 'Given a signed integer N, determine whether there exists an integer x >= 0 such that N = 3^x.',
    inputFormat: 'A single signed 32-bit integer N.',
    outputFormat: 'Print "true" if N is a power of three, otherwise "false".',
    constraints: ['-2^31 <= N <= 2^31 - 1'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.powers', patternIds: ['divisibility'],
    referenceSolutions: {
      python: 'n=int(input())\nprint("true" if n>0 and 1162261467%n==0 else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); System.out.println(n>0 && 1162261467L%n==0?"true":"false"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; cout<<(n>0 && 1162261467LL%n==0?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1) puts(n>0 && 1162261467LL%n==0?"true":"false"); return 0; }\n',
    },
    pairs: [27, 0, -27, 1, 3, 9, 45, 81, 243, 19683, 1162261467, 1162261468, -1, 2, -2147483648],
    makeCase: n => ({ input: `${n}\n`, output: `${n > 0 && 1162261467 % n === 0 ? 'true' : 'false'}\n` }),
    explanations: ['27 = 3^3 -> true.', '0 is not a power of three -> false.'],
  }),

  // 4. Legacy Repair: Power of Four
  buildSpec({
    slug: 'power-of-four',
    title: 'Power of Four',
    sourceType: 'master_curated',
    description: 'Given a signed integer N, print "true" if N = 4^x for some non-negative integer x; otherwise print "false".',
    inputFormat: 'A single signed 32-bit integer N.',
    outputFormat: 'Print "true" or "false".',
    constraints: ['-2^31 <= N <= 2^31 - 1'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.powers', patternIds: ['divisibility'],
    referenceSolutions: {
      python: 'n=int(input())\nprint("true" if n>0 and (n&(n-1))==0 and (n-1)%3==0 else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); System.out.println(n>0&&(n&(n-1))==0&&(n-1)%3==0?"true":"false"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; cout<<(n>0&&(n&(n-1))==0&&(n-1)%3==0?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1) puts(n>0&&(n&(n-1))==0&&(n-1)%3==0?"true":"false"); return 0; }\n',
    },
    pairs: [16, 5, 1, 0, 4, 8, 64, 256, 1024, 2, -16, 1073741824, 536870912, -2147483648, 4096],
    makeCase: n => ({ input: `${n}\n`, output: `${n > 0 && (n & (n - 1)) === 0 && (n - 1) % 3 === 0 ? 'true' : 'false'}\n` }),
    explanations: ['16 = 4^2 -> true.', '5 is not a power of four -> false.'],
  }),

  // 5. Legacy Repair: Add Digits
  buildSpec({
    slug: 'add-digits',
    title: 'Add Digits',
    sourceType: 'master_curated',
    description: 'Given a non-negative integer num, repeatedly sum its decimal digits until a single-digit integer remains, and print that single digit.',
    inputFormat: 'A single non-negative integer num.',
    outputFormat: 'Single integer in [0, 9].',
    constraints: ['0 <= num <= 2^31 - 1'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.digits', patternIds: ['digit-processing'],
    referenceSolutions: {
      python: 'n=int(input())\nprint(0 if n==0 else 1+(n-1)%9)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); System.out.println(n==0?0:1+(n-1)%9); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n; cin>>n; cout<<(n==0?0:1+(n-1)%9)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1) printf("%lld\\n", n==0?0:1+(n-1)%9); return 0; }\n',
    },
    pairs: [38, 0, 9, 10, 18, 99, 12345, 999999999, 2147483647, 1, 2, 19, 899, 1000000, 456],
    makeCase: n => ({ input: `${n}\n`, output: `${n === 0 ? 0 : 1 + ((n - 1) % 9)}\n` }),
    explanations: ['3+8=11 -> 1+1=2.', '0 remains 0.'],
  }),

  // 6. Legacy Repair: Max Consecutive Ones
  buildSpec({
    slug: 'max-consecutive-ones',
    title: 'Max Consecutive Ones',
    sourceType: 'master_curated',
    description: 'Given a binary array nums of length N (containing only 0s and 1s), print the maximum number of consecutive 1s in the array.',
    inputFormat: 'Line 1: integer N. Line 2: N space-separated binary integers (0 or 1).',
    outputFormat: 'Maximum consecutive run length of 1s.',
    constraints: ['1 <= N <= 10^5', 'nums[i] in {0, 1}'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nc=m=0\nfor x in d[1:1+d[0]]:\n    c=c+1 if x==1 else 0\n    if c>m: m=c\nprint(m)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner s=new Scanner(System.in); int n=s.nextInt(), c=0, m=0; for(int i=0;i<n;i++){ if(s.nextInt()==1){ c++; if(c>m)m=c; } else c=0; } System.out.println(m); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x,c=0,m=0; cin>>n; for(int i=0;i<n;i++){ cin>>x; if(x==1){ if(++c>m)m=c; } else c=0; } cout<<m<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ int x,c=0,m=0; for(int i=0;i<n;i++){ scanf("%d",&x); if(x==1){ if(++c>m)m=c; } else c=0; } printf("%d\\n",m); } return 0; }\n',
    },
    pairs: [[1,1,0,1,1,1], [0], [1], [0,0,0,0], [1,1,1,1], [1,0,1,1,0,1], [0,1,1,1,0], [1,0,1,0,1], [0,0,1,1,1,1,1], [1,1,1,0,0,1,1], [0,1], [1,0], [1,1,0,0,1,1,1,0,1,1], [1,1,1,1,1,1,1,1], [0,1,0,1,1,0]],
    makeCase: a => { let c = 0, m = 0; for (const x of a) { c = x === 1 ? c + 1 : 0; if (c > m) m = c; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${m}\n` }; },
    explanations: ['Longest run of 1s has length 3.', 'No 1s present -> 0.'],
  }),

  // 7. Legacy Repair: Remove Duplicates from Sorted Array (deterministic output contract)
  buildSpec({
    slug: 'remove-duplicates-from-sorted-array',
    title: 'Remove Duplicates from Sorted Array',
    sourceType: 'master_curated',
    description: 'Given a non-decreasing sorted array nums of length N, remove duplicate values so each unique value appears once. Print the count k of unique elements on line 1, and print the k unique sorted elements on line 2.',
    inputFormat: 'Line 1: N. Line 2: N non-decreasing sorted integers.',
    outputFormat: 'Line 1: integer k. Line 2: k space-separated unique elements in sorted order.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.duplicates', patternIds: ['same-direction-pointers', 'in-place'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nout=[]\nfor x in a:\n    if not out or out[-1]!=x: out.append(x)\nprint(len(out))\nprint(" ".join(map(str,out)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); int w=0; for(int i=0;i<n;i++) if(w==0||a[i]!=a[w-1]) a[w++]=a[i]; System.out.println(w); StringBuilder sb=new StringBuilder(); for(int i=0;i<w;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; int w=0; for(int i=0;i<n;i++) if(w==0||a[i]!=a[w-1]) a[w++]=a[i]; cout<<w<<"\\n"; for(int i=0;i<w;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); int w=0; for(int i=0;i<n;i++){ long long x; scanf("%lld",&x); if(w==0||x!=a[w-1]) a[w++]=x; } printf("%d\\n",w); for(int i=0;i<w;i++) printf("%s%lld",i?" ":"",a[i]); putchar(\'\\n\'); free(a); return 0; }\n',
    },
    pairs: [[1,1,2], [0,0,1,1,1,2,2,3,3,4], [5], [7,7,7,7], [-10,-10,-5,0,0,5], [1,2,3,4,5], [-3,-3,-2,-1,-1], [0,0], [10,20,20,30], [-1000000000,-1000000000,1000000000], [1,1,1,2,3,3,4,5,5,5], [2,2,2,2,2], [-5,0,0,0,1], [8,9], [-1,0,1]],
    makeCase: a => { const u = []; for (const x of a) if (!u.length || u[u.length - 1] !== x) u.push(x); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${u.length}\n${u.join(' ')}\n` }; },
    explanations: ['Unique elements are 1 and 2 (k = 2).', 'Unique elements: 0 1 2 3 4 (k = 5).'],
  }),

  // 8. Legacy Repair: Remove Element (deterministic order-preserving contract)
  buildSpec({
    slug: 'remove-element',
    title: 'Remove Element',
    sourceType: 'master_curated',
    description: 'Given an integer array nums of length N and a target integer val, remove all occurrences of val while preserving the relative order of remaining elements. Print k (number of remaining elements) on line 1, and on line 2 print the k remaining elements separated by spaces (or NONE if k equals 0).',
    inputFormat: 'Line 1: N. Line 2: N integers. Line 3: val.',
    outputFormat: 'Line 1: integer k. Line 2: k kept elements in original order (or NONE if k = 0).',
    constraints: ['1 <= N <= 10^5', '-10^9 <= nums[i], val <= 10^9'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.in-place', patternIds: ['in-place'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; val=d[1+n]\nk=[x for x in a if x!=val]\nprint(len(k))\nprint(" ".join(map(str,k)) if k else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long val=sc.nextLong(); int w=0; for(int i=0;i<n;i++) if(a[i]!=val) a[w++]=a[i]; System.out.println(w); if(w==0){ System.out.println("NONE"); return; } StringBuilder sb=new StringBuilder(); for(int i=0;i<w;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long val; cin>>val; int w=0; for(int i=0;i<n;i++) if(a[i]!=val) a[w++]=a[i]; cout<<w<<"\\n"; if(w==0) cout<<"NONE\\n"; else{ for(int i=0;i<w;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long val; scanf("%lld",&val); int w=0; for(int i=0;i<n;i++) if(a[i]!=val) a[w++]=a[i]; printf("%d\\n",w); if(w==0) puts("NONE"); else{ for(int i=0;i<w;i++) printf("%s%lld",i?" ":"",a[i]); putchar(\'\\n\'); } free(a); return 0; }\n',
    },
    pairs: [[[3,2,2,3],3], [[0,1,2,2,3,0,4,2],2], [[5,5,5],5], [[5],5], [[5],4], [[-1,0,-1,2],-1], [[1,2,3,4],9], [[10,20,10,30],10], [[7,7,8,7],7], [[0,0,0,1],0], [[1000000000,-1000000000],1000000000], [[4,5,6],5], [[1,2,1,2,1],1], [[9,8,7,6],6], [[2,2,3],3]],
    makeCase: ([a, v]) => { const k = a.filter(x => x !== v); return { input: `${a.length}\n${a.join(' ')}\n${v}\n`, output: `${k.length}\n${k.length ? k.join(' ') : 'NONE'}\n` }; },
    explanations: ['Removing 3 leaves 2 2 (k = 2).', 'Removing 2 leaves 0 1 3 0 4 (k = 5).'],
  }),

  // 9. Legacy Repair: Intersection of Two Arrays (sorted unique deterministic contract)
  buildSpec({
    slug: 'intersection-of-two-arrays',
    title: 'Intersection of Two Arrays',
    sourceType: 'master_curated',
    description: 'Given two integer arrays nums1 (length N) and nums2 (length M), print the unique integers present in both arrays sorted in strictly ascending order separated by spaces, or print NONE if the intersection is empty.',
    inputFormat: 'Line 1: N. Line 2: N integers. Line 3: M. Line 4: M integers.',
    outputFormat: 'Sorted unique intersecting integers separated by single spaces, or NONE.',
    constraints: ['1 <= N, M <= 10^5', '-10^9 <= nums1[i], nums2[j] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashset', patternIds: ['duplicate-detection'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=set(d[1:1+n]); m=d[1+n]; b=set(d[2+n:2+n+m])\nres=sorted(a & b)\nprint(" ".join(map(str,res)) if res else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); HashSet<Long> s=new HashSet<>(); for(int i=0;i<n;i++) s.add(sc.nextLong()); int m=sc.nextInt(); TreeSet<Long> res=new TreeSet<>(); for(int i=0;i<m;i++){ long x=sc.nextLong(); if(s.contains(x)) res.add(x); } if(res.isEmpty()){ System.out.println("NONE"); return; } StringBuilder sb=new StringBuilder(); for(long x:res){ if(sb.length()>0) sb.append(" "); sb.append(x); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <unordered_set>\n#include <set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n; unordered_set<long long> s; long long x; for(int i=0;i<n;i++){ cin>>x; s.insert(x); } cin>>m; set<long long> res; for(int i=0;i<m;i++){ cin>>x; if(s.count(x)) res.insert(x); } if(res.empty()) cout<<"NONE\\n"; else{ bool f=true; for(long long v:res){ if(!f) cout<<" "; cout<<v; f=false; } cout<<"\\n"; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ long long a=*(const long long*)x, b=*(const long long*)y; return (a>b)-(a<b); }\nint main(void){ int n,m; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); scanf("%d",&m); long long *b=malloc(sizeof(long long)*m); for(int i=0;i<m;i++) scanf("%lld",&b[i]); qsort(a,n,sizeof(long long),cmp); qsort(b,m,sizeof(long long),cmp); int i=0,j=0,any=0; long long last=0; while(i<n&&j<m){ if(a[i]<b[j]) i++; else if(b[j]<a[i]) j++; else{ if(!any||a[i]!=last){ if(any) putchar(\' \'); printf("%lld",a[i]); any=1; last=a[i]; } i++; j++; } } if(!any) puts("NONE"); else putchar(\'\\n\'); free(a); free(b); return 0; }\n',
    },
    pairs: [[[1,2,2,1],[2,2]], [[4,9,5],[9,4,9,8,4]], [[1,2,3],[4,5,6]], [[5],[5]], [[5],[6]], [[-5,-1,0,5],[-1,5,10]], [[3,1,2,3],[2,3,1]], [[1000000000,-1000000000],[-1000000000]], [[0,0,0],[0,0]], [[1,3,5,7],[2,4,6,8]], [[8,8,2,4],[4,8]], [[10,20,30],[30,40,10]], [[-10,-20],[-20,-30]], [[7,1,9,2],[2,9]], [[1,2,3,4,5],[5]]],
    makeCase: ([a, b]) => { const sa = new Set(a); const res = [...new Set(b.filter(x => sa.has(x)))].sort((x, y) => x - y); return { input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: `${res.length ? res.join(' ') : 'NONE'}\n` }; },
    explanations: ['Common unique element is 2.', 'Common unique sorted elements: 4 9.'],
  }),

  // 10. Legacy Repair: Reverse Words in a String
  buildSpec({
    slug: 'reverse-words-in-a-string',
    title: 'Reverse Words in a String',
    sourceType: 'master_curated',
    difficultyScore: 5,
    description: 'Given a line of text s, reverse the order of its words (non-space tokens), collapsing any leading, trailing, or multiple consecutive spaces into single spaces.',
    inputFormat: 'One line containing string s (no surrounding quotes).',
    outputFormat: 'Words in reversed order separated by single spaces.',
    constraints: ['1 <= length(s) <= 10^4', 's contains at least one word'],
    primaryTopicId: 'strings', subtopicId: 'strings.word-processing', patternIds: ['reversal'],
    referenceSolutions: {
      python: 'import sys\nprint(" ".join(sys.stdin.readline().split()[::-1]))\n',
      java: 'import java.io.*; import java.util.*; public class Solution { public static void main(String[] args) throws Exception { String s=new BufferedReader(new InputStreamReader(System.in)).readLine(); String[] w=s.trim().split("\\\\s+"); StringBuilder sb=new StringBuilder(); for(int i=w.length-1;i>=0;i--){ if(sb.length()>0) sb.append(" "); sb.append(w[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <sstream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){ string s,w; getline(cin,s); istringstream iss(s); vector<string> v; while(iss>>w) v.push_back(w); for(int i=(int)v.size()-1;i>=0;i--) cout<<v[i]<<(i?" ":"\\n"); }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char s[20005]; if(!fgets(s,sizeof(s),stdin)) return 0; char *w[10005]; int k=0; char *tok=strtok(s," \\t\\r\\n"); while(tok){ w[k++]=tok; tok=strtok(NULL," \\t\\r\\n"); } for(int i=k-1;i>=0;i--) printf("%s%s", w[i], i?" ":"\\n"); return 0; }\n',
    },
    pairs: ['the sky is blue', '  hello world  ', 'a good   example', 'singleword', 'one two', '   trim   both   sides   ', 'BinariKode campus platform', 'alpha beta gamma delta', 'A B C D E', 'x   y', 'coding is fun', 'reverse   multiple   spaces', '123 456 789', 'hello! world?', 'keep calm and code'],
    makeCase: s => ({ input: `${s}\n`, output: `${s.trim().split(/\s+/).reverse().join(' ')}\n` }),
    explanations: ['Reverses words -> blue is sky the.', 'Collapses leading/trailing spaces -> world hello.'],
  }),

  // 11. Legacy Repair: Sort Colors (Dutch National Flag)
  buildSpec({
    slug: 'sort-colors',
    title: 'Sort Colors',
    sourceType: 'master_curated',
    difficultyScore: 5,
    description: 'Given N integers representing colors 0, 1, and 2, sort them so that all 0s come first, followed by 1s, followed by 2s.',
    inputFormat: 'Line 1: N. Line 2: N integers in {0, 1, 2}.',
    outputFormat: 'Sorted elements separated by single spaces.',
    constraints: ['1 <= N <= 10^5', 'nums[i] in {0, 1, 2}'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.in-place', patternIds: ['partitioning', 'in-place'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nl=m=0; r=len(a)-1\nwhile m<=r:\n    if a[m]==0: a[l],a[m]=a[m],a[l]; l+=1; m+=1\n    elif a[m]==1: m+=1\n    else: a[m],a[r]=a[r],a[m]; r-=1\nprint(" ".join(map(str,a)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt(); int l=0,m=0,r=n-1; while(m<=r){ if(a[m]==0){int t=a[l];a[l++]=a[m];a[m++]=t;} else if(a[m]==1) m++; else{int t=a[m];a[m]=a[r];a[r--]=t;} } StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++) cin>>a[i]; int l=0,m=0,r=n-1; while(m<=r){ if(a[m]==0) swap(a[l++],a[m++]); else if(a[m]==1) m++; else swap(a[m],a[r--]); } for(int i=0;i<n;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=malloc(sizeof(int)*n); for(int i=0;i<n;i++) scanf("%d",&a[i]); int l=0,m=0,r=n-1; while(m<=r){ if(a[m]==0){int t=a[l];a[l++]=a[m];a[m++]=t;} else if(a[m]==1) m++; else{int t=a[m];a[m]=a[r];a[r--]=t;} } for(int i=0;i<n;i++) printf("%s%d",i?" ":"",a[i]); putchar(\'\\n\'); free(a); return 0; }\n',
    },
    pairs: [[2,0,2,1,1,0], [2,0,1], [0], [1], [2], [0,0,0], [2,2,1,1,0,0], [1,2,0,1,2,0], [2,1], [0,2,0,2], [1,0,1,0], [2,2,2], [0,1,2], [2,2,0,1,0,2,1], [1,1,2,0,0,2,1]],
    makeCase: a => { const s = [...a].sort((x, y) => x - y); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${s.join(' ')}\n` }; },
    explanations: ['All 0s, then 1s, then 2s.', '2 0 1 sorts to 0 1 2.'],
  }),

  // 12. Legacy Repair: Squares of a Sorted Array
  buildSpec({
    slug: 'squares-of-a-sorted-array',
    title: 'Squares of a Sorted Array',
    sourceType: 'master_curated',
    description: 'Given a non-decreasing integer array nums (possibly containing negative values), print the squares of each element in non-decreasing order.',
    inputFormat: 'Line 1: N. Line 2: N non-decreasing integers.',
    outputFormat: 'N sorted squares separated by single spaces.',
    constraints: ['1 <= N <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', patternIds: ['opposite-pointers'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a); out=[0]*n; l,r=0,n-1; k=n-1\nwhile l<=r:\n    if abs(a[l])>=abs(a[r]): out[k]=a[l]*a[l]; l+=1\n    else: out[k]=a[r]*a[r]; r-=1\n    k-=1\nprint(" ".join(map(str,out)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n], out=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); int l=0,r=n-1,k=n-1; while(l<=r){ long al=Math.abs(a[l]), ar=Math.abs(a[r]); if(al>=ar){out[k--]=al*al;l++;} else{out[k--]=ar*ar;r--;} } StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" "); sb.append(out[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <cmath>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n),out(n); for(int i=0;i<n;i++) cin>>a[i]; int l=0,r=n-1,k=n-1; while(l<=r){ long long al=llabs(a[l]), ar=llabs(a[r]); if(al>=ar){out[k--]=al*al;l++;} else{out[k--]=ar*ar;r--;} } for(int i=0;i<n;i++) cout<<(i?" ":"")<<out[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n), *out=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); int l=0,r=n-1,k=n-1; while(l<=r){ long long al=llabs(a[l]), ar=llabs(a[r]); if(al>=ar){out[k--]=al*al;l++;} else{out[k--]=ar*ar;r--;} } for(int i=0;i<n;i++) printf("%s%lld",i?" ":"",out[i]); putchar(\'\\n\'); free(a); free(out); return 0; }\n',
    },
    pairs: [[-4,-1,0,3,10], [-7,-3,2,3,11], [0], [-5], [5], [-3,-2,-1], [1,2,3], [-10000,-5000,0,5000,10000], [-2,-2,-2], [0,0,1,2], [-8,-4,0,4,8], [-9,-1,2], [-100,100], [-1,0,1], [2,4,6,8]],
    makeCase: a => { const s = a.map(x => x * x).sort((x, y) => x - y); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${s.join(' ')}\n` }; },
    explanations: ['Squared values sorted: 0 1 9 16 100.', 'Squared values sorted: 4 9 9 49 121.'],
  }),

  // 13. Count Digits (Mathematics requirement)
  buildSpec({
    slug: 'bg-math-count-digits',
    title: 'Count Digits of Integer',
    description: 'Given a signed integer N, print the total count of decimal digits in N (ignoring any leading minus sign; 0 has 1 digit).',
    inputFormat: 'Single integer N.',
    outputFormat: 'Single integer digit count.',
    constraints: ['-10^18 <= N <= 10^18'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.digits', patternIds: ['digit-processing'],
    referenceSolutions: {
      python: 'n=abs(int(input()))\nprint(len(str(n)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); if(s.startsWith("-")) s=s.substring(1); System.out.println(s.length()); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; if(!s.empty()&&s[0]==\'-\') s=s.substr(1); cout<<s.size()<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint main(void){ char s[64]; if(scanf("%63s",s)==1){ int off=s[0]==\'-\'?1:0; printf("%zu\\n", strlen(s+off)); } return 0; }\n',
    },
    pairs: [12345, 0, -987, 1, -1, 10, 9999999999, -1000000000000000000, 1000000000000000000, 42, -42, 70707, 100000, -99, 8000000000000],
    makeCase: n => ({ input: `${n}\n`, output: `${String(n).replace('-', '').length}\n` }),
    explanations: ['12345 has 5 digits.', '0 has 1 digit.'],
  }),

  // 14. Sieve of Eratosthenes (Mathematics requirement)
  buildSpec({
    slug: 'bg-math-sieve-eratosthenes',
    title: 'List All Primes Up To N (Sieve of Eratosthenes)',
    description: 'Given an integer N, print all prime numbers less than or equal to N in ascending order separated by spaces, or print NONE if N < 2.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Ascending primes <= N separated by single spaces, or NONE.',
    constraints: ['0 <= N <= 2 * 10^5'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.sieve', patternIds: ['number-theory'],
    referenceSolutions: {
      python: 'n=int(input())\nif n<2: print("NONE")\nelse:\n    p=[True]*(n+1); p[0]=p[1]=False\n    i=2\n    while i*i<=n:\n        if p[i]: p[i*i:n+1:i]=[False]*len(range(i*i,n+1,i))\n        i+=1\n    print(" ".join(str(i) for i in range(2,n+1) if p[i]))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); if(n<2){System.out.println("NONE"); return;} boolean[] p=new boolean[n+1]; Arrays.fill(p,true); p[0]=p[1]=false; for(int i=2;i*i<=n;i++) if(p[i]) for(int j=i*i;j<=n;j+=i) p[j]=false; StringBuilder sb=new StringBuilder(); for(int i=2;i<=n;i++) if(p[i]){ if(sb.length()>0) sb.append(" "); sb.append(i); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n; cin>>n; if(n<2){cout<<"NONE\\n"; return 0;} vector<char> p(n+1,1); p[0]=p[1]=0; for(int i=2;i*i<=n;i++) if(p[i]) for(int j=i*i;j<=n;j+=i) p[j]=0; bool f=true; for(int i=2;i<=n;i++) if(p[i]){ if(!f) cout<<" "; cout<<i; f=false; } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1||n<2){puts("NONE"); return 0;} char *p=malloc(n+1); for(int i=0;i<=n;i++) p[i]=1; p[0]=p[1]=0; for(int i=2;i*i<=n;i++) if(p[i]) for(int j=i*i;j<=n;j+=i) p[j]=0; int f=1; for(int i=2;i<=n;i++) if(p[i]){ if(!f) putchar(\' \'); printf("%d",i); f=0; } putchar(\'\\n\'); free(p); return 0; }\n',
    },
    pairs: [10, 1, 0, 2, 3, 5, 11, 20, 30, 50, 100, 29, 31, 4, 97],
    makeCase: n => {
      if (n < 2) return { input: `${n}\n`, output: 'NONE\n' };
      const p = Array(n + 1).fill(true); p[0] = p[1] = false;
      for (let i = 2; i * i <= n; i++) if (p[i]) for (let j = i * i; j <= n; j += i) p[j] = false;
      const out = []; for (let i = 2; i <= n; i++) if (p[i]) out.push(i);
      return { input: `${n}\n`, output: `${out.join(' ')}\n` };
    },
    explanations: ['Primes <= 10: 2 3 5 7.', 'No primes <= 1 -> NONE.'],
  }),

  // 15. GCD (Mathematics requirement)
  buildSpec({
    slug: 'bg-math-gcd',
    title: 'Greatest Common Divisor (Euclidean Algorithm)',
    description: 'Given two non-negative integers a and b (at least one positive), compute their Greatest Common Divisor using the Euclidean algorithm.',
    inputFormat: 'Two space-separated integers a and b.',
    outputFormat: 'Single integer gcd(a, b).',
    constraints: ['0 <= a, b <= 10^18', 'a + b > 0'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.gcd-lcm', patternIds: ['number-theory'],
    referenceSolutions: {
      python: 'import math\na,b=map(int,input().split())\nprint(math.gcd(a,b))\n',
      java: 'import java.util.*; public class Solution { static long g(long a,long b){ return b==0?a:g(b,a%b); } public static void main(String[] args){ Scanner sc=new Scanner(System.in); System.out.println(g(sc.nextLong(), sc.nextLong())); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nlong long g(long long a,long long b){ return b==0?a:g(b,a%b); }\nint main(){ long long a,b; cin>>a>>b; cout<<g(a,b)<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long g(long long a,long long b){ return b==0?a:g(b,a%b); }\nint main(void){ long long a,b; if(scanf("%lld %lld",&a,&b)==2) printf("%lld\\n",g(a,b)); return 0; }\n',
    },
    pairs: [[48,18], [0,15], [15,0], [17,13], [100,100], [1,999999999], [1000000000000,250000000000], [270,192], [1071,462], [81,27], [14,35], [123456,789012], [999999937,999999929], [24,36], [1024,768]],
    makeCase: ([a, b]) => { const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y)); return { input: `${a} ${b}\n`, output: `${gcd(a, b)}\n` }; },
    explanations: ['gcd(48, 18) = 6.', 'gcd(0, 15) = 15.'],
  }),

  // 16. LCM (Mathematics requirement)
  buildSpec({
    slug: 'bg-math-lcm',
    title: 'Least Common Multiple',
    description: 'Given two positive integers a and b, compute their Least Common Multiple safely without 64-bit intermediate overflow when possible: `(a / gcd(a, b)) * b`.',
    inputFormat: 'Two space-separated positive integers a and b.',
    outputFormat: 'Single integer lcm(a, b).',
    constraints: ['1 <= a, b <= 10^9'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.gcd-lcm', patternIds: ['number-theory'],
    referenceSolutions: {
      python: 'import math\na,b=map(int,input().split())\nprint(a//math.gcd(a,b)*b)\n',
      java: 'import java.util.*; public class Solution { static long g(long a,long b){ return b==0?a:g(b,a%b); } public static void main(String[] args){ Scanner sc=new Scanner(System.in); long a=sc.nextLong(), b=sc.nextLong(); System.out.println((a/g(a,b))*b); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nlong long g(long long a,long long b){ return b==0?a:g(b,a%b); }\nint main(){ long long a,b; cin>>a>>b; cout<<(a/g(a,b))*b<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long g(long long a,long long b){ return b==0?a:g(b,a%b); }\nint main(void){ long long a,b; if(scanf("%lld %lld",&a,&b)==2) printf("%lld\\n",(a/g(a,b))*b); return 0; }\n',
    },
    pairs: [[12,18], [7,5], [1,1], [1,1000000000], [100,25], [21,6], [100000,99999], [100000000,100000000], [15,20], [9,12], [17,19], [1000000000,999999999], [48,180], [2,1024], [14,35]],
    makeCase: ([a, b]) => { const gcd = (x, y) => (y === 0n ? x : gcd(y, x % y)); const ba = BigInt(a), bb = BigInt(b); return { input: `${a} ${b}\n`, output: `${((ba / gcd(ba, bb)) * bb).toString()}\n` }; },
    explanations: ['lcm(12, 18) = 36.', 'lcm(7, 5) = 35.'],
  }),

  // 17. Prime Check (Mathematics requirement)
  buildSpec({
    slug: 'bg-math-prime-check',
    title: 'Trial Division Prime Check',
    description: 'Given an integer N, print "PRIME" if N is a prime number, otherwise print "NOT_PRIME".',
    inputFormat: 'Single integer N.',
    outputFormat: 'PRIME or NOT_PRIME.',
    constraints: ['-10^9 <= N <= 10^12'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', patternIds: ['number-theory'],
    referenceSolutions: {
      python: 'n=int(input())\ndef isp(x):\n    if x<2: return False\n    if x%2==0: return x==2\n    i=3\n    while i*i<=x:\n        if x%i==0: return False\n        i+=2\n    return True\nprint("PRIME" if isp(n) else "NOT_PRIME")\n',
      java: 'import java.util.*; public class Solution { static boolean isp(long n){ if(n<2)return false; if(n%2==0)return n==2; for(long i=3;i*i<=n;i+=2) if(n%i==0)return false; return true; } public static void main(String[] args){ System.out.println(isp(new Scanner(System.in).nextLong())?"PRIME":"NOT_PRIME"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nbool isp(long long n){ if(n<2)return false; if(n%2==0)return n==2; for(long long i=3;i*i<=n;i+=2) if(n%i==0)return false; return true; }\nint main(){ long long n; cin>>n; cout<<(isp(n)?"PRIME":"NOT_PRIME")<<"\\n"; }\n',
      c: '#include <stdio.h>\nint isp(long long n){ if(n<2)return 0; if(n%2==0)return n==2; for(long long i=3;i*i<=n;i+=2) if(n%i==0)return 0; return 1; }\nint main(void){ long long n; if(scanf("%lld",&n)==1) puts(isp(n)?"PRIME":"NOT_PRIME"); return 0; }\n',
    },
    pairs: [29, 1, 0, -7, 2, 3, 4, 9, 25, 49, 97, 1000000007, 1000000009, 999999999989, 1000000000000],
    makeCase: n => { let p = n >= 2 && (n % 2 !== 0 || n === 2); for (let i = 3; p && i * i <= n; i += 2) if (n % i === 0) p = false; return { input: `${n}\n`, output: `${p ? 'PRIME' : 'NOT_PRIME'}\n` }; },
    explanations: ['29 has divisors only 1 and 29.', '1 is neither prime nor composite -> NOT_PRIME.'],
  }),

  // 18. Sum of Digits (Mathematics requirement)
  buildSpec({
    slug: 'bg-math-sum-of-digits',
    title: 'Sum of Decimal Digits',
    description: 'Given a signed integer N, compute and print the sum of the absolute values of its decimal digits.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Single non-negative integer digit sum.',
    constraints: ['-10^18 <= N <= 10^18'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.digits', patternIds: ['digit-processing'],
    referenceSolutions: {
      python: 's=input().strip().lstrip("-")\nprint(sum(ord(c)-48 for c in s))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); long sum=0; for(int i=0;i<s.length();i++){ char c=s.charAt(i); if(c>=\'0\'&&c<=\'9\') sum+=c-\'0\'; } System.out.println(sum); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; long long sum=0; for(char c:s) if(c>=\'0\'&&c<=\'9\') sum+=c-\'0\'; cout<<sum<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ char s[64]; if(scanf("%63s",s)==1){ long long sum=0; for(int i=0;s[i];i++) if(s[i]>=\'0\'&&s[i]<=\'9\') sum+=s[i]-\'0\'; printf("%lld\\n",sum); } return 0; }\n',
    },
    pairs: [472, -905, 0, 1, -1, 999999999999999999, -1000000000000000000, 123456789, 10001, -999, 777, 10, 55, 8888, 102030],
    makeCase: n => ({ input: `${n}\n`, output: `${[...String(n)].filter(c => c >= '0' && c <= '9').reduce((a, c) => a + Number(c), 0)}\n` }),
    explanations: ['4 + 7 + 2 = 13.', '9 + 0 + 5 = 14.'],
  }),

  // 19. Number Divisors (Mathematics requirement)
  buildSpec({
    slug: 'bg-math-number-divisors',
    title: 'All Positive Divisors of N',
    description: 'Given a positive integer N, print all positive divisors of N sorted in strictly ascending order separated by spaces.',
    inputFormat: 'Single positive integer N.',
    outputFormat: 'Ascending positive divisors separated by single spaces.',
    constraints: ['1 <= N <= 10^9'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.divisibility', patternIds: ['divisibility'],
    referenceSolutions: {
      python: 'n=int(input())\nsmall=[]; big=[]; i=1\nwhile i*i<=n:\n    if n%i==0:\n        small.append(i)\n        if i*i!=n: big.append(n//i)\n    i+=1\nprint(" ".join(map(str, small + big[::-1])))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); List<Long> a=new ArrayList<>(), b=new ArrayList<>(); for(long i=1;i*i<=n;i++) if(n%i==0){ a.add(i); if(i*i!=n) b.add(n/i); } StringBuilder sb=new StringBuilder(); for(long x:a){if(sb.length()>0)sb.append(" "); sb.append(x);} for(int i=b.size()-1;i>=0;i--){sb.append(" ").append(b.get(i));} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ long long n; cin>>n; vector<long long> a,b; for(long long i=1;i*i<=n;i++) if(n%i==0){ a.push_back(i); if(i*i!=n) b.push_back(n/i); } bool f=true; for(long long x:a){ if(!f) cout<<" "; cout<<x; f=false; } for(int i=(int)b.size()-1;i>=0;i--) cout<<" "<<b[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n; if(scanf("%lld",&n)==1){ long long a[2000],b[2000]; int na=0,nb=0; for(long long i=1;i*i<=n;i++) if(n%i==0){ a[na++]=i; if(i*i!=n) b[nb++]=n/i; } for(int i=0;i<na;i++) printf("%s%lld",i?" ":"",a[i]); for(int i=nb-1;i>=0;i--) printf(" %lld",b[i]); putchar(\'\\n\'); } return 0; }\n',
    },
    pairs: [12, 1, 2, 7, 9, 16, 28, 36, 49, 100, 997, 360, 1024, 999999937, 2520],
    makeCase: n => {
      const a = [], b = [];
      for (let i = 1; i * i <= n; i++) if (n % i === 0) { a.push(i); if (i * i !== n) b.push(n / i); }
      return { input: `${n}\n`, output: `${[...a, ...b.reverse()].join(' ')}\n` };
    },
    explanations: ['Divisors of 12 in ascending order: 1 2 3 4 6 12.', '1 has only divisor 1.'],
  }),

  // 20. Second Smallest Distinct Element (Arrays requirement expansion)
  buildSpec({
    slug: 'bg-arr-second-smallest',
    title: 'Find Second Smallest Distinct Element',
    description: 'Given an integer array of length N, find and print the second smallest strictly distinct integer value in the array. If fewer than two distinct values exist, print NO_SECOND_SMALLEST.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Second smallest distinct integer, or NO_SECOND_SMALLEST.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.min-max', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nf=s=None\nfor x in a:\n    if f is None or x<f:\n        if f is not None and x!=f: s=f\n        f=x\n    elif x!=f and (s is None or x<s): s=x\nprint("NO_SECOND_SMALLEST" if s is None else s)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long f=Long.MAX_VALUE, s=Long.MAX_VALUE; boolean hf=false, hs=false; for(int i=0;i<n;i++){ long x=sc.nextLong(); if(!hf||x<f){ if(hf&&x!=f){s=f;hs=true;} f=x; hf=true; } else if(x!=f && (!hs||x<s)){ s=x; hs=true; } } System.out.println(hs?Long.toString(s):"NO_SECOND_SMALLEST"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long f=0,s=0,x; bool hf=false,hs=false; for(int i=0;i<n;i++){ cin>>x; if(!hf||x<f){ if(hf&&x!=f){s=f;hs=true;} f=x; hf=true; } else if(x!=f&&(!hs||x<s)){ s=x; hs=true; } } if(!hs) cout<<"NO_SECOND_SMALLEST\\n"; else cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long f=0,s=0,x; int hf=0,hs=0; for(int i=0;i<n;i++){ scanf("%lld",&x); if(!hf||x<f){ if(hf&&x!=f){s=f;hs=1;} f=x; hf=1; } else if(x!=f&&(!hs||x<s)){ s=x; hs=1; } } if(!hs) puts("NO_SECOND_SMALLEST"); else printf("%lld\\n",s); } return 0; }\n',
    },
    pairs: [[12,35,1,10,34,1], [10,10,10], [5], [-5,-2,-9,-1], [100,100,50,50], [1,2], [-1000000000,-999999999], [0,0,0,0,-1], [9,9,8,7,6], [-10,-20,-30], [7,3,7,5,2], [1,1,2,2,3,3], [4,4], [100,200,300], [-3,-3,-1]],
    makeCase: a => { const u = [...new Set(a)].sort((x, y) => x - y); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${u.length < 2 ? 'NO_SECOND_SMALLEST' : u[1]}\n` }; },
    explanations: ['Distinct values asc: 1, 10, 12, 34, 35 -> second smallest is 10.', 'All elements identical -> NO_SECOND_SMALLEST.'],
  }),

  // 21. Check if Array Is Sorted (Arrays requirement)
  buildSpec({
    slug: 'bg-arr-check-sorted',
    title: 'Check if Array Is Non-Decreasing Sorted',
    description: 'Given an array of N integers, print "SORTED" if A[0] <= A[1] <= ... <= A[N-1], otherwise print "UNSORTED".',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'SORTED or UNSORTED.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint("SORTED" if all(a[i]<=a[i+1] for i in range(len(a)-1)) else "UNSORTED")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long prev=sc.nextLong(); boolean ok=true; for(int i=1;i<n;i++){ long cur=sc.nextLong(); if(cur<prev) ok=false; prev=cur; } System.out.println(ok?"SORTED":"UNSORTED"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long p,c; cin>>p; bool ok=true; for(int i=1;i<n;i++){ cin>>c; if(c<p) ok=false; p=c; } cout<<(ok?"SORTED":"UNSORTED")<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long p,c; scanf("%lld",&p); int ok=1; for(int i=1;i<n;i++){ scanf("%lld",&c); if(c<p) ok=0; p=c; } puts(ok?"SORTED":"UNSORTED"); } return 0; }\n',
    },
    pairs: [[1,2,2,4,9], [1,3,2,4], [5], [-10,-5,0,5], [5,4,3,2,1], [7,7,7], [1,2,3,4,0], [0,1,2,3,4], [-1,-2], [-2,-1], [10,10,10,9], [1,100,100,1000], [9,1], [2,3,4,5,6], [1,2,1,2]],
    makeCase: a => { let ok = true; for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) ok = false; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ok ? 'SORTED' : 'UNSORTED'}\n` }; },
    explanations: ['Equal adjacent values are allowed in non-decreasing order -> SORTED.', '3 > 2 violates sorted order -> UNSORTED.'],
  }),

  // 22. Implement Bubble Sort (Sorting requirement)
  buildSpec({
    slug: 'bg-sort-bubble',
    title: 'Bubble Sort Trace (Swap Count and Sorted Output)',
    description: 'Sort an array of N integers in ascending order using Bubble Sort and track the total number of adjacent swaps performed. Print the swap count on line 1 and the sorted array on line 2.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Line 1: total adjacent swaps. Line 2: sorted space-separated integers.',
    constraints: ['1 <= N <= 2000', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'sorting', subtopicId: 'sorting.bubble', patternIds: ['comparison-sort'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a); sw=0\nfor i in range(n):\n    flag=False\n    for j in range(n-1-i):\n        if a[j]>a[j+1]: a[j],a[j+1]=a[j+1],a[j]; sw+=1; flag=True\n    if not flag: break\nprint(sw)\nprint(" ".join(map(str,a)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long sw=0; for(int i=0;i<n;i++){ boolean f=false; for(int j=0;j<n-1-i;j++) if(a[j]>a[j+1]){ long t=a[j];a[j]=a[j+1];a[j+1]=t; sw++; f=true; } if(!f)break; } System.out.println(sw); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long sw=0; for(int i=0;i<n;i++){ bool f=false; for(int j=0;j<n-1-i;j++) if(a[j]>a[j+1]){ swap(a[j],a[j+1]); sw++; f=true; } if(!f)break; } cout<<sw<<"\\n"; for(int i=0;i<n;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long sw=0; for(int i=0;i<n;i++){ int f=0; for(int j=0;j<n-1-i;j++) if(a[j]>a[j+1]){ long long t=a[j];a[j]=a[j+1];a[j+1]=t; sw++; f=1; } if(!f)break; } printf("%lld\\n",sw); for(int i=0;i<n;i++) printf("%s%lld",i?" ":"",a[i]); putchar(\'\\n\'); free(a); return 0; }\n',
    },
    pairs: [[5,1,4,2,8], [1,2,3,4], [5,4,3,2,1], [7], [3,3,1,1], [-5,0,-10,5], [2,1], [10,9,8,7,6,5], [4,2,4,1], [9,1,8,2,7], [-1,-2,-3], [0,0,0], [6,5,4,3], [1,5,2,6,3], [8,4,2,1]],
    makeCase: a => {
      const b = [...a]; let sw = 0;
      for (let i = 0; i < b.length; i++) for (let j = 0; j < b.length - 1 - i; j++) if (b[j] > b[j + 1]) { [b[j], b[j + 1]] = [b[j + 1], b[j]]; sw++; }
      return { input: `${a.length}\n${a.join(' ')}\n`, output: `${sw}\n${b.join(' ')}\n` };
    },
    explanations: ['Sorting [5,1,4,2,8] performs 4 adjacent swaps.', 'Already sorted array needs 0 swaps.'],
  }),

  // 23. Implement Selection Sort (Sorting requirement)
  buildSpec({
    slug: 'bg-sort-selection',
    title: 'Selection Sort Minimum-Select Swaps',
    description: 'Sort an array of N integers in ascending order using standard Selection Sort (at step i, find the leftmost index of the minimum in [i..N-1], and swap only if minIndex != i). Print swap count on line 1 and sorted array on line 2.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Line 1: swap count. Line 2: sorted space-separated integers.',
    constraints: ['1 <= N <= 2000', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'sorting', subtopicId: 'sorting.selection', patternIds: ['comparison-sort'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a); sw=0\nfor i in range(n-1):\n    m=i\n    for j in range(i+1,n):\n        if a[j]<a[m]: m=j\n    if m!=i: a[i],a[m]=a[m],a[i]; sw+=1\nprint(sw)\nprint(" ".join(map(str,a)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); int sw=0; for(int i=0;i<n-1;i++){ int m=i; for(int j=i+1;j<n;j++) if(a[j]<a[m]) m=j; if(m!=i){ long t=a[i];a[i]=a[m];a[m]=t; sw++; } } System.out.println(sw); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; int sw=0; for(int i=0;i<n-1;i++){ int m=i; for(int j=i+1;j<n;j++) if(a[j]<a[m]) m=j; if(m!=i){ swap(a[i],a[m]); sw++; } } cout<<sw<<"\\n"; for(int i=0;i<n;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); int sw=0; for(int i=0;i<n-1;i++){ int m=i; for(int j=i+1;j<n;j++) if(a[j]<a[m]) m=j; if(m!=i){ long long t=a[i];a[i]=a[m];a[m]=t; sw++; } } printf("%d\\n",sw); for(int i=0;i<n;i++) printf("%s%lld",i?" ":"",a[i]); putchar(\'\\n\'); free(a); return 0; }\n',
    },
    pairs: [[64,25,12,22,11], [1,2,3,4], [5,4,3,2,1], [9], [4,1,3,1], [-3,5,-8,2], [10,5], [2,2,2], [7,2,9,4,1], [-1,-5,-2], [3,0,-3], [8,6,4,2], [1,4,2,3], [5,3,8,3,1], [100,10,1]],
    makeCase: a => {
      const b = [...a]; let sw = 0;
      for (let i = 0; i < b.length - 1; i++) { let m = i; for (let j = i + 1; j < b.length; j++) if (b[j] < b[m]) m = j; if (m !== i) { [b[i], b[m]] = [b[m], b[i]]; sw++; } }
      return { input: `${a.length}\n${a.join(' ')}\n`, output: `${sw}\n${b.join(' ')}\n` };
    },
    explanations: ['Selection sort performs 3 swaps on [64,25,12,22,11].', 'Sorted input performs 0 swaps.'],
  }),

  // 24. Implement Insertion Sort (Sorting requirement)
  buildSpec({
    slug: 'bg-sort-insertion',
    title: 'Insertion Sort Shift Counter',
    description: 'Sort an array of N integers in ascending order using Insertion Sort, counting how many element shifts (`A[j+1] = A[j]`) occur. Print shift count on line 1 and sorted elements on line 2.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Line 1: total shifts. Line 2: sorted space-separated integers.',
    constraints: ['1 <= N <= 2000', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'sorting', subtopicId: 'sorting.insertion', patternIds: ['comparison-sort'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a); sh=0\nfor i in range(1,n):\n    k=a[i]; j=i-1\n    while j>=0 and a[j]>k: a[j+1]=a[j]; j-=1; sh+=1\n    a[j+1]=k\nprint(sh)\nprint(" ".join(map(str,a)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long sh=0; for(int i=1;i<n;i++){ long k=a[i]; int j=i-1; while(j>=0&&a[j]>k){ a[j+1]=a[j]; j--; sh++; } a[j+1]=k; } System.out.println(sh); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ if(i>0)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long sh=0; for(int i=1;i<n;i++){ long long k=a[i]; int j=i-1; while(j>=0&&a[j]>k){ a[j+1]=a[j]; j--; sh++; } a[j+1]=k; } cout<<sh<<"\\n"; for(int i=0;i<n;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long sh=0; for(int i=1;i<n;i++){ long long k=a[i]; int j=i-1; while(j>=0&&a[j]>k){ a[j+1]=a[j]; j--; sh++; } a[j+1]=k; } printf("%lld\\n",sh); for(int i=0;i<n;i++) printf("%s%lld",i?" ":"",a[i]); putchar(\'\\n\'); free(a); return 0; }\n',
    },
    pairs: [[12,11,13,5,6], [1,2,3,4], [5,4,3,2,1], [8], [2,2,1,1], [-5,0,-10,5], [3,1], [10,9,8,7], [4,3,2,1,5], [9,1,8,2,7], [-1,-2,-3], [0,0,0], [6,5,4,3], [1,5,2,6,3], [8,4,2,1]],
    makeCase: a => {
      const b = [...a]; let sh = 0;
      for (let i = 1; i < b.length; i++) { const k = b[i]; let j = i - 1; while (j >= 0 && b[j] > k) { b[j + 1] = b[j]; j--; sh++; } b[j + 1] = k; }
      return { input: `${a.length}\n${a.join(' ')}\n`, output: `${sh}\n${b.join(' ')}\n` };
    },
    explanations: ['Insertion sort shifts 6 times on [12,11,13,5,6].', 'Sorted input performs 0 shifts.'],
  }),

  // 25. Lower Bound Index (Searching requirement)
  buildSpec({
    slug: 'bg-search-lower-bound',
    title: 'Lower Bound in Sorted Array',
    description: 'Given a non-decreasing array A of N integers and target X, print the smallest 0-based index i where A[i] >= X, or N if all elements are strictly less than X.',
    inputFormat: 'Line 1: N. Line 2: N non-decreasing integers. Line 3: integer X.',
    outputFormat: 'Lower bound index in [0, N].',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], X <= 10^9'],
    primaryTopicId: 'searching', subtopicId: 'searching.lower-upper-bound', patternIds: ['boundary-search'],
    referenceSolutions: {
      python: 'import sys, bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; x=d[1+n]\nprint(bisect.bisect_left(a,x))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long x=sc.nextLong(); int l=0,r=n; while(l<r){ int m=l+(r-l)/2; if(a[m]<x) l=m+1; else r=m; } System.out.println(l); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long x; cin>>x; cout<<(lower_bound(a.begin(),a.end(),x)-a.begin())<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long x; scanf("%lld",&x); int l=0,r=n; while(l<r){ int m=l+(r-l)/2; if(a[m]<x) l=m+1; else r=m; } printf("%d\\n",l); free(a); return 0; }\n',
    },
    pairs: [[[1,2,2,2,5,8],2], [[1,3,5,7],10], [[1,3,5,7],0], [[5],5], [[5],6], [[5],4], [[-10,-5,-5,0,5],-5], [[-10,-5,-5,0,5],-4], [[2,2,2,2],2], [[2,2,2,2],3], [[1,4,7,10,15],7], [[-1000000000,1000000000],0], [[1,2,3,4,5,6,7,8],8], [[1,2,3,4,5,6,7,8],9], [[10,20,30,30,30,40],30]],
    makeCase: ([a, x]) => { let i = 0; while (i < a.length && a[i] < x) i++; return { input: `${a.length}\n${a.join(' ')}\n${x}\n`, output: `${i}\n` }; },
    explanations: ['First index >= 2 is index 1.', 'All elements < 10 -> returns N = 4.'],
  }),
];

module.exports = { beginnerCoreBatch2 };
