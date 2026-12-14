// Beginner Core Batch 1 (20 original 4-language DSA problems covering Beginner arrays, strings, searching, sorting, hashing, two pointers, recursion, complexity, fundamentals)
const makeCases = (pairs, fn) => pairs.map((row, idx) => {
  const { input, output } = fn(row);
  const disclosure = idx < 2 ? 'public_sample' : idx < 4 ? 'debugging' : 'protected';
  return {
    input,
    expectedOutput: output,
    disclosure,
    isHidden: disclosure !== 'public_sample',
  };
});

const fourLangStarters = (comment) => ({
  python: `import sys\n\ndef main():\n    # ${comment}\n    pass\n\nif __name__ == "__main__":\n    main()\n`,
  java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // ${comment}\n        sc.close();\n    }\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    // ${comment}\n    return 0;\n}\n`,
  c: `#include <stdio.h>\nint main(void) {\n    /* ${comment} */\n    return 0;\n}\n`,
});

const buildBeginner = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds, prerequisiteIds = [],
  difficultyScore = 3, estimatedTimeMinutes = 12,
  usage = ['core-learning'], pool = 'public_practice',
  referenceSolutions, pairs, makeCase, explanations, hints,
}) => {
  const testCases = makeCases(pairs, makeCase);
  const isReserved = pool === 'reserved_assessment';
  return {
    masterQuestionId: `mq_${slug}`,
    kind: 'programming',
    title, slug, description, inputFormat, outputFormat, constraints,
    difficulty: difficultyScore >= 5 ? 'Medium' : 'Easy',
    status: 'draft',
    isAssessmentOnly: isReserved,
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_generated',
    originReference: `batches/beginnerCoreBatch.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'original_binarikode',
      license: 'internal_original',
      evidenceReference: `repository:beginnerCoreBatch.v1.js#${slug}`,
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
    starterCode: fourLangStarters(title),
    referenceSolutions: { ...referenceSolutions, version: 1 },
    testCases,
    examples: testCases.slice(0, 2).map((tc, i) => ({
      input: tc.input,
      output: tc.expectedOutput,
      explanation: explanations[i] || `Example ${i + 1}`,
    })),
    hints: hints || ['Track boundary indices carefully.', 'Verify time complexity fits O(N) or O(N log N).'],
    explanations,
    timeLimitMs: 5000,
    memoryLimitKb: 262144,
  };
};

const beginnerCoreBatch = [
  // 1. Arrays — Second Largest Element
  buildBeginner({
    slug: 'bg-arr-second-largest',
    title: 'Second Distinct Largest Element in Array',
    description: 'Given an array of N integers, find the strictly second largest distinct element. If all elements are identical (no strictly smaller distinct value exists), print `-1`.',
    inputFormat: 'Line 1: N. Line 2: N space-separated integers.',
    outputFormat: 'Print the second distinct largest integer or `-1`.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.min-max', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\ndata=sys.stdin.read().split()\nn=int(data[0])\narr=list(map(int,data[1:1+n]))\nf=s=None\nfor x in arr:\n    if f is None or x>f: s,f=f,x\n    elif x<f and (s is None or x>s): s=x\nprint(-1 if s is None else s)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long f=Long.MIN_VALUE,s=Long.MIN_VALUE; boolean hasF=false,hasS=false; for(int i=0;i<n;i++){ long x=sc.nextLong(); if(!hasF||x>f){ if(hasF&&x!=f){s=f;hasS=true;} f=x; hasF=true; } else if(x<f && (!hasS||x>s)){ s=x; hasS=true; } } System.out.println(hasS?s:-1); } }\n',
      cpp: '#include <iostream>\nusing namespace std; int main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long f=0,s=0; bool hf=false,hs=false; for(int i=0;i<n;i++){ long long x; cin>>x; if(!hf||x>f){ if(hf&&x!=f){s=f;hs=true;} f=x; hf=true; } else if(x<f && (!hs||x>s)){ s=x; hs=true; } } cout<<(hs?s:-1)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long f=0,s=0,x; int hf=0,hs=0; for(int i=0;i<n;i++){ if(scanf("%lld",&x)!=1)break; if(!hf||x>f){ if(hf&&x!=f){s=f;hs=1;} f=x; hf=1; } else if(x<f&&(!hs||x>s)){ s=x; hs=1; } } printf("%lld\\n", hs?s:-1LL); } return 0; }\n',
    },
    pairs: [[12, 35, 1, 10, 34, 1], [5, 5, 5], [7], [-10, -2, -5, -1], [1, 2], [2, 1], [100, 100, 99], [0, -1, 0], [-1000000000, 1000000000], [9, 8, 7, 6, 5], [4, 4, 3, 3, 2], [10, 10, 10, 10], [-5, -5, -10], [1, 1000000000, 999999999], [0, 0, -1]],
    makeCase: a => { const uniq = [...new Set(a)].sort((x, y) => y - x); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${uniq.length > 1 ? uniq[1] : -1}\n` }; },
    explanations: ['Distinct values sorted: 35, 34, 12, 10, 1 -> second is 34.', 'All elements are 5 -> prints -1.'],
  }),

  // 2. Arrays — Reverse Array In-Place
  buildBeginner({
    slug: 'bg-arr-reverse-array',
    title: 'Reverse Array In-Place',
    description: 'Given an integer array of size N, reverse its element order and print the reversed sequence separated by spaces.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Reversed N integers separated by single spaces.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.reversal', patternIds: ['opposite-pointers', 'in-place'],
    referenceSolutions: {
      python: 'import sys\nd=sys.stdin.read().split()\nn=int(d[0])\na=d[1:1+n]\nprint(" ".join(a[::-1]))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); StringBuilder sb=new StringBuilder(); for(int i=n-1;i>=0;i--){ if(i<n-1)sb.append(" "); sb.append(a[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std; int main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; for(int i=n-1;i>=0;i--){ if(i<n-1)cout<<" "; cout<<a[i]; } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); for(int i=n-1;i>=0;i--){ if(i<n-1)putchar(\' \'); printf("%lld",a[i]); } putchar(\'\\n\'); free(a); } return 0; }\n',
    },
    pairs: [[1, 2, 3, 4], [42], [10, 20], [-5, 0, 5], [9, 9, 9], [1, 2, 3, 4, 5], [-100, 200, -300], [7, 8], [100, 50, 25, 12], [0, 0, 1], [-1, -2, -3, -4], [5, 4, 3, 2, 1], [1000000000, -1000000000], [6, 7, 6], [2, 3, 5, 7, 11]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${[...a].reverse().join(' ')}\n` }),
    explanations: ['Reverses [1,2,3,4] -> 4 3 2 1.', 'Single element [42] -> 42.'],
  }),

  // 3. Arrays — Check Sorted Non-Decreasing
  buildBeginner({
    slug: 'bg-arr-is-sorted',
    title: 'Check Non-Decreasing Sorted Array',
    description: 'Given an array of N integers, print `SORTED` if `A[i] <= A[i+1]` for all valid i, or `UNSORTED` otherwise.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Print `SORTED` or `UNSORTED`.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.in-place', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]\nprint("SORTED" if all(a[i]<=a[i+1] for i in range(n-1)) else "UNSORTED")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long prev=Long.MIN_VALUE; boolean ok=true; for(int i=0;i<n;i++){ long x=sc.nextLong(); if(i>0 && x<prev) ok=false; prev=x; } System.out.println(ok?"SORTED":"UNSORTED"); } }\n',
      cpp: '#include <iostream>\nusing namespace std; int main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long p=0,x; bool ok=true; for(int i=0;i<n;i++){ cin>>x; if(i>0&&x<p)ok=false; p=x; } cout<<(ok?"SORTED":"UNSORTED")<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long p=0,x; int ok=1; for(int i=0;i<n;i++){ scanf("%lld",&x); if(i>0&&x<p)ok=0; p=x; } puts(ok?"SORTED":"UNSORTED"); } return 0; }\n',
    },
    pairs: [[1, 2, 2, 5], [1, 3, 2, 4], [10], [5, 5, 5], [-10, -5, 0, 5], [-1, -2, -3], [1, 2], [2, 1], [0, 0, 1, 0], [-1000000000, 1000000000], [10, 20, 30, 40, 50], [1, 2, 3, 5, 4], [9, 8], [3, 3, 4, 4], [100, 99, 98]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${a.every((v, i) => i === 0 || a[i - 1] <= v) ? 'SORTED' : 'UNSORTED'}\n` }),
    explanations: ['Equal adjacent values are allowed (2 <= 2) -> SORTED.', '3 > 2 violates non-decreasing order -> UNSORTED.'],
  }),

  // 4. Searching — Linear Search First Index
  buildBeginner({
    slug: 'bg-search-linear-first',
    title: 'Linear Search Target Index',
    description: 'Given an unsorted array of N integers and a target key K, print the smallest 0-based index where A[i] == K, or `-1` if K does not appear.',
    inputFormat: 'Line 1: N. Line 2: N integers. Line 3: integer K.',
    outputFormat: 'Smallest 0-based index or `-1`.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], K <= 10^9'],
    primaryTopicId: 'searching', subtopicId: 'searching.linear-search', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; k=d[1+n]\nans=-1\nfor i,x in enumerate(a):\n    if x==k: ans=i; break\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long k=sc.nextLong(); int ans=-1; for(int i=0;i<n;i++) if(a[i]==k){ans=i;break;} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std; int main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long>a(n); for(int i=0;i<n;i++) cin>>a[i]; long long k; cin>>k; int ans=-1; for(int i=0;i<n;i++) if(a[i]==k){ans=i;break;} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long *a=malloc(sizeof(long long)*n), k; for(int i=0;i<n;i++) scanf("%lld",&a[i]); scanf("%lld",&k); int ans=-1; for(int i=0;i<n;i++) if(a[i]==k){ans=i;break;} printf("%d\\n",ans); free(a);} return 0; }\n',
    },
    pairs: [[[4, 7, 2, 7, 9], 7], [[1, 2, 3], 5], [[10], 10], [[10], 9], [[5, 5, 5], 5], [[-5, 0, -5], -5], [[1, 2, 3, 4], 4], [[1, 2, 3, 4], 1], [[0, 0, 0], 1], [[100, -100], -100], [[8, 6, 7, 5, 3, 0, 9], 0], [[8, 6, 7], 3], [[1000000000], 1000000000], [[-9, -8, -7], -8], [[3, 1, 4, 1, 5], 1]],
    makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: `${a.indexOf(k)}\n` }),
    explanations: ['First 7 appears at index 1.', '5 does not appear -> -1.'],
  }),

  // 5. Searching — First & Last Occurrence in Sorted Array
  buildBeginner({
    slug: 'bg-search-first-last-occurrence',
    title: 'First and Last Occurrence in Sorted Array',
    description: 'Given a non-decreasing sorted array of N integers and target T, print `firstIdx lastIdx` (0-based bounds). If T is absent, print `-1 -1`. Achieve O(log N) binary search.',
    inputFormat: 'Line 1: N. Line 2: N sorted integers. Line 3: integer T.',
    outputFormat: 'Print `firstIdx lastIdx`.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], T <= 10^9'],
    primaryTopicId: 'searching', subtopicId: 'searching.first-last-occurrence', patternIds: ['binary-search', 'boundary-search'],
    referenceSolutions: {
      python: 'import sys, bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; t=d[1+n]\nl=bisect.bisect_left(a, t)\nr=bisect.bisect_right(a, t)-1\nprint(f"{l} {r}" if l<n and a[l]==t else "-1 -1")\n',
      java: 'import java.util.*; public class Solution { static int lb(long[] a,long t){int l=0,r=a.length;while(l<r){int m=(l+r)>>>1;if(a[m]<t)l=m+1;else r=m;}return l;} static int ub(long[] a,long t){int l=0,r=a.length;while(l<r){int m=(l+r)>>>1;if(a[m]<=t)l=m+1;else r=m;}return l;} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); long t=sc.nextLong(); int l=lb(a,t), r=ub(a,t)-1; System.out.println((l<n&&a[l]==t)?(l+" "+r):"-1 -1"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std; int main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long>a(n); for(int i=0;i<n;i++)cin>>a[i]; long long t; cin>>t; auto it1=lower_bound(a.begin(),a.end(),t), it2=upper_bound(a.begin(),a.end(),t); if(it1==a.end()||*it1!=t) cout<<"-1 -1\\n"; else cout<<(it1-a.begin())<<" "<<(it2-a.begin()-1)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint lb(long long*a,int n,long long t){int l=0,r=n;while(l<r){int m=l+(r-l)/2;if(a[m]<t)l=m+1;else r=m;}return l;} int ub(long long*a,int n,long long t){int l=0,r=n;while(l<r){int m=l+(r-l)/2;if(a[m]<=t)l=m+1;else r=m;}return l;} int main(void){ int n; if(scanf("%d",&n)==1){ long long *a=malloc(sizeof(long long)*n),t; for(int i=0;i<n;i++)scanf("%lld",&a[i]); scanf("%lld",&t); int l=lb(a,n,t), r=ub(a,n,t)-1; if(l<n&&a[l]==t) printf("%d %d\\n",l,r); else puts("-1 -1"); free(a); } return 0; }\n',
    },
    pairs: [[[1, 2, 2, 2, 5, 7], 2], [[1, 3, 5], 4], [[5, 5, 5, 5], 5], [[5, 5, 5, 5], 6], [[5, 5, 5, 5], 4], [[9], 9], [[9], 1], [[1, 2, 3, 4, 5], 1], [[1, 2, 3, 4, 5], 5], [[-5, -5, -1, 0, 0], -5], [[-5, -5, -1, 0, 0], 0], [[2, 4, 6, 8, 10], 6], [[1, 1, 2, 3, 3, 3, 8], 3], [[-10, 10], 10], [[0, 0, 1, 1], 2]],
    makeCase: ([a, t]) => { const f = a.indexOf(t), l = a.lastIndexOf(t); return { input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: `${f === -1 ? '-1 -1' : `${f} ${l}`}\n` }; },
    explanations: ['2 spans indices 1 through 3.', '4 is missing -> -1 -1.'],
  }),

  // 6. Sorting — Sort Integers Using Insertion/Selection/Merge
  buildBeginner({
    slug: 'bg-sort-ascending-list',
    title: 'Sort Integer Array Ascending',
    description: 'Given N integers, sort them in non-decreasing ascending order and print them separated by spaces.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Sorted N integers.',
    constraints: ['1 <= N <= 5*10^4', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'sorting', subtopicId: 'sorting.merge-sort', patternIds: ['merge-sort'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=sorted(d[1:1+n])\nprint(" ".join(map(str,a)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); Arrays.sort(a); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(a[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std; int main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long>a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); for(int i=0;i<n;i++){if(i>0)cout<<" ";cout<<a[i];} cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){long long a=*(const long long*)x,b=*(const long long*)y;return (a>b)-(a<b);} int main(void){ int n; if(scanf("%d",&n)==1){ long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); for(int i=0;i<n;i++){if(i>0)putchar(\' \');printf("%lld",a[i]);} putchar(\'\\n\'); free(a);} return 0; }\n',
    },
    pairs: [[5, 1, 4, 2, 8], [-3, 10, -7, 0], [1], [2, 1], [1, 2], [9, 9, 9], [5, 4, 3, 2, 1], [1, 2, 3, 4, 5], [100, -100, 0], [1000000000, -1000000000, 0], [7, 7, 1, 1], [3, -1, 4, -1, 5, -9], [42, 13], [0, -1, -2], [8, 4, 2, 1]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${[...a].sort((x, y) => x - y).join(' ')}\n` }),
    explanations: ['[5,1,4,2,8] sorts to 1 2 4 5 8.', 'Handles negative integers correctly.'],
  }),

  // 7. Hashing — Distinct Element Count
  buildBeginner({
    slug: 'bg-hash-distinct-count',
    title: 'Count Distinct Integers',
    description: 'Given N integers, compute how many distinct values appear using hashing in O(N) expected time.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Single integer distinct count.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashset', patternIds: ['duplicate-detection'],
    referenceSolutions: {
      python: 'import sys\nd=sys.stdin.read().split()\nn=int(d[0])\nprint(len(set(d[1:1+n])))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); HashSet<Long> s=new HashSet<>(); for(int i=0;i<n;i++) s.add(sc.nextLong()); System.out.println(s.size()); } }\n',
      cpp: '#include <iostream>\n#include <unordered_set>\nusing namespace std; int main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; unordered_set<long long> s; long long x; for(int i=0;i<n;i++){cin>>x; s.insert(x);} cout<<s.size()<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){long long a=*(const long long*)x,b=*(const long long*)y;return (a>b)-(a<b);} int main(void){ int n; if(scanf("%d",&n)==1){ long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); int c=n>0?1:0; for(int i=1;i<n;i++)if(a[i]!=a[i-1])c++; printf("%d\\n",c); free(a);} return 0; }\n',
    },
    pairs: [[1, 2, 2, 3, 1], [7, 7, 7], [1], [-1, 0, 1], [10, 20, 30, 40], [5, 4, 3, 2, 1], [100, 100], [0, 0, 0, 0], [1000000000, -1000000000], [-5, -5, -6, -6], [2, 3, 2, 3, 2], [9, 8, 9], [1, 2, 3], [4, 5], [10, 10, 20, 20, 30]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${new Set(a).size}\n` }),
    explanations: ['Distinct set is {1, 2, 3} -> size 3.', 'All 7s -> size 1.'],
  }),

  // 8. Recursion — Sum of Digits Recursive
  buildBeginner({
    slug: 'bg-rec-sum-digits',
    title: 'Recursive Digit Sum',
    description: 'Write a recursive function `digitSum(n)` with base case `n == 0` returning `0` and print the sum of decimal digits of non-negative integer N.',
    inputFormat: 'One non-negative integer N.',
    outputFormat: 'Sum of digits.',
    constraints: ['0 <= N <= 10^15'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.recursive-math', patternIds: ['functions', 'digit-processing'],
    referenceSolutions: {
      python: 'def ds(n): return 0 if n==0 else (n%10)+ds(n//10)\nprint(ds(int(input())))\n',
      java: 'import java.util.*; public class Solution { static long ds(long n){return n==0?0:(n%10)+ds(n/10);} public static void main(String[] args){System.out.println(ds(new Scanner(System.in).nextLong()));} }\n',
      cpp: '#include <iostream>\nusing namespace std; long long ds(long long n){return n==0?0:(n%10)+ds(n/10);} int main(){long long n;cin>>n;cout<<ds(n)<<"\\n";}\n',
      c: '#include <stdio.h>\nlong long ds(long long n){return n==0?0:(n%10)+ds(n/10);} int main(void){long long n;if(scanf("%lld",&n)==1)printf("%lld\\n",ds(n));return 0;}\n',
    },
    pairs: [942, 0, 5, 10, 999, 123456, 1000000000000000, 999999999999999, 77, 19, 405, 81, 11111, 2026, 333],
    makeCase: n => ({ input: `${n}\n`, output: `${String(n).split('').reduce((a, c) => a + Number(c), 0)}\n` }),
    explanations: ['9 + 4 + 2 = 15.', 'Base case n = 0 returns 0.'],
  }),

  // 9. Recursion — Recursive Array Sum
  buildBeginner({
    slug: 'bg-rec-array-sum',
    title: 'Recursive Sum of Array Elements',
    description: 'Write a recursive helper computing the sum of `A[idx..N-1]` with base case `idx == N` returning `0`.',
    inputFormat: 'Line 1: N. Line 2: N signed integers.',
    outputFormat: 'Total sum of elements.',
    constraints: ['1 <= N <= 1000', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.array-recursion', patternIds: ['functions', 'traversal'],
    referenceSolutions: {
      python: 'import sys\nsys.setrecursionlimit(5000)\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]\ndef f(i): return 0 if i==n else a[i]+f(i+1)\nprint(f(0))\n',
      java: 'import java.util.*; public class Solution { static long[] a; static long f(int i){return i==a.length?0:a[i]+f(i+1);} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); System.out.println(f(0)); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std; long long f(const vector<long long>&a,int i){return i==(int)a.size()?0:a[i]+f(a,i+1);} int main(){ int n; cin>>n; vector<long long>a(n); for(int i=0;i<n;i++)cin>>a[i]; cout<<f(a,0)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nlong long f(long long*a,int n,int i){return i==n?0:a[i]+f(a,n,i+1);} int main(void){ int n; if(scanf("%d",&n)==1){ long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); printf("%lld\\n",f(a,n,0)); free(a);} return 0; }\n',
    },
    pairs: [[10, 20, -5], [0], [1, 2, 3, 4, 5], [-10, -20], [1000000000, 1000000000], [5, -5], [7, 7, 7], [99], [1, -1, 1, -1], [12, 34, 56], [-100, 50, 50], [2, 4, 8, 16], [9, 0, -9], [100, 200, 300, 400], [3, 3, 3, 3]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${a.reduce((s, x) => s + BigInt(x), 0n)}\n` }),
    explanations: ['10 + 20 - 5 = 25.', 'Single element [0] -> 0.'],
  }),

  // 10. Two Pointers — Pair Sum Exists in Sorted Array
  buildBeginner({
    slug: 'bg-tp-sorted-pair-exists',
    title: 'Two Pointers Pair Sum Existence',
    description: 'Given a sorted non-decreasing array of N integers and target T, determine if two distinct indices `i < j` satisfy `A[i] + A[j] == T`. Print `YES` or `NO` in O(N) time and O(1) extra space.',
    inputFormat: 'Line 1: N. Line 2: N sorted integers. Line 3: T.',
    outputFormat: 'Print `YES` or `NO`.',
    constraints: ['2 <= N <= 10^5', '-10^9 <= A[i], T <= 10^9'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.pair-search', patternIds: ['opposite-pointers'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; t=d[1+n]\nl,r=0,n-1; ok=False\nwhile l<r:\n    s=a[l]+a[r]\n    if s==t: ok=True; break\n    if s<t: l+=1\n    else: r-=1\nprint("YES" if ok else "NO")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); long t=sc.nextLong(); int l=0,r=n-1; boolean ok=false; while(l<r){long s=a[l]+a[r]; if(s==t){ok=true;break;} if(s<t)l++;else r--;} System.out.println(ok?"YES":"NO"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std; int main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long>a(n); for(int i=0;i<n;i++)cin>>a[i]; long long t; cin>>t; int l=0,r=n-1; bool ok=false; while(l<r){long long s=a[l]+a[r]; if(s==t){ok=true;break;} if(s<t)l++;else r--;} cout<<(ok?"YES":"NO")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long*a=malloc(sizeof(long long)*n),t; for(int i=0;i<n;i++)scanf("%lld",&a[i]); scanf("%lld",&t); int l=0,r=n-1,ok=0; while(l<r){long long s=a[l]+a[r]; if(s==t){ok=1;break;} if(s<t)l++;else r--;} puts(ok?"YES":"NO"); free(a);} return 0; }\n',
    },
    pairs: [[[1, 2, 4, 7, 11], 9], [[1, 3, 5, 8], 10], [[3, 3], 6], [[3, 4], 6], [[-5, -1, 0, 4, 9], 3], [[-5, -1, 0, 4, 9], 100], [[1, 2], 3], [[1, 5, 5, 9], 10], [[2, 4, 6], 12], [[-10, 0, 10], 0], [[-1000000000, 1000000000], 0], [[1, 2, 3, 4], 8], [[5, 6, 7], 13], [[0, 0], 0], [[1, 10, 20], 30]],
    makeCase: ([a, t]) => { let l = 0, r = a.length - 1, ok = false; while (l < r) { const s = a[l] + a[r]; if (s === t) { ok = true; break; } if (s < t) l++; else r--; } return { input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: `${ok ? 'YES' : 'NO'}\n` }; },
    explanations: ['2 + 7 = 9 -> YES.', 'No pair adds to 10 -> NO.'],
  }),

  // 11. Strings — Run-Length Compression Count
  buildBeginner({
    slug: 'bg-str-run-length-encode',
    title: 'Basic Character Run-Length Encoding',
    description: 'Given a non-empty lowercase string S, compress consecutive runs into `<char><count>` segments (for example `aaabbc` becomes `a3b2c1`). Always append count even when count is 1.',
    inputFormat: 'One single non-empty word S.',
    outputFormat: 'Run-length encoded string.',
    constraints: ['1 <= length(S) <= 10^5'],
    primaryTopicId: 'strings', subtopicId: 'strings.compression', patternIds: ['character-counting', 'traversal'],
    referenceSolutions: {
      python: 's=input().strip()\nout=[]; i=0\nwhile i<len(s):\n    j=i\n    while j<len(s) and s[j]==s[i]: j+=1\n    out.append(f"{s[i]}{j-i}"); i=j\nprint("".join(out))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); StringBuilder sb=new StringBuilder(); int n=s.length(); for(int i=0;i<n;){ int j=i; while(j<n&&s.charAt(j)==s.charAt(i))j++; sb.append(s.charAt(i)).append(j-i); i=j; } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std; int main(){ string s; cin>>s; int n=s.size(); for(int i=0;i<n;){ int j=i; while(j<n&&s[j]==s[i])j++; cout<<s[i]<<(j-i); i=j; } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char s[100005]; if(scanf("%100004s",s)==1){ int n=strlen(s); for(int i=0;i<n;){ int j=i; while(j<n&&s[j]==s[i])j++; printf("%c%d",s[i],j-i); i=j; } putchar(\'\\n\'); } return 0; }\n',
    },
    pairs: ['aaabbc', 'abcd', 'z', 'zzzzzz', 'aabbaa', 'ababa', 'mississippi', 'aaa', 'ppqqqrrrr', 'xxyyzz', 'k', 'bbbbbccccc', 'hello', 'bookkeeper', 'test'],
    makeCase: s => { let out = ''; for (let i = 0; i < s.length;) { let j = i; while (j < s.length && s[j] === s[i]) j++; out += s[i] + (j - i); i = j; } return { input: `${s}\n`, output: `${out}\n` }; },
    explanations: ['3 a, 2 b, 1 c -> a3b2c1.', 'Each unique letter has run 1 -> a1b1c1d1.'],
  }),

  // 12. Reserved Beginner Topic Assessments (hidden from public Practice)
  buildBeginner({
    slug: 'bg-assess-max-freq-element',
    title: 'Most Frequent Smallest-Tie Element',
    description: 'Given N integers, find the value that appears most frequently. If there is a frequency tie, print the smallest value among the tied candidates.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Most frequent integer (ties broken by smaller value).',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['frequency-map'],
    pool: 'reserved_assessment', usage: ['topic-assessment', 'promotion-assessment'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]])\nprint(min((-cnt, val) for val, cnt in c.items())[1])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); HashMap<Long,Integer> m=new HashMap<>(); long bestVal=0; int bestCnt=-1; for(int i=0;i<n;i++){ long x=sc.nextLong(); int c=m.getOrDefault(x,0)+1; m.put(x,c); if(c>bestCnt||(c==bestCnt&&x<bestVal)){bestCnt=c;bestVal=x;} } System.out.println(bestVal); } }\n',
      cpp: '#include <iostream>\n#include <unordered_map>\nusing namespace std; int main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; unordered_map<long long,int>m; long long bv=0,x; int bc=-1; for(int i=0;i<n;i++){cin>>x; int c=++m[x]; if(c>bc||(c==bc&&x<bv)){bc=c;bv=x;} } cout<<bv<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){long long a=*(const long long*)x,b=*(const long long*)y;return (a>b)-(a<b);} int main(void){ int n; if(scanf("%d",&n)==1){ long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); long long bv=a[0]; int bc=0; for(int i=0;i<n;){int j=i; while(j<n&&a[j]==a[i])j++; if(j-i>bc){bc=j-i;bv=a[i];} i=j;} printf("%lld\\n",bv); free(a);} return 0; }\n',
    },
    pairs: [[4, 2, 4, 2, 1], [10, 20, 10, 30, 10], [5], [-1, -2, -1, -2], [9, 8, 7], [0, 0, 1], [100, -100, -100, 100], [3, 3, 2, 2, 1, 1], [7, 7, 7], [-5, -5, -3], [1, 2, 3, 4], [10, 10, 5, 5, 5], [99, 100], [-1000000000, 1000000000, 1000000000], [6, 6, 4, 4, 6]],
    makeCase: a => { const m = new Map(); for (const x of a) m.set(x, (m.get(x) || 0) + 1); let bv = a[0], bc = -1; for (const [v, c] of m) if (c > bc || (c === bc && v < bv)) { bc = c; bv = v; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${bv}\n` }; },
    explanations: ['2 and 4 both appear twice; smaller tie-breaker picks 2.', '10 appears three times -> prints 10.'],
  }),
];

module.exports = { beginnerCoreBatch };
