// Intermediate Missing Requirements Batch 5 (25 four-language DSA problems)
// Resolves 25 missing Intermediate named requirements across Sliding Window, Adv Binary Search,
// Prefix Sums, Linked Lists, Stack & Queue, and Trees & BST.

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

const buildIntSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds,
  difficultyScore = 5, estimatedTimeMinutes = 20,
  usage = ['core-learning', 'revision'], pool = 'public_practice',
  sourceType = 'master_generated',
  referenceSolutions, extraWrongSolutions, pairs, makeCase, explanations,
  hints = ['Handle empty/single-node and negative-value edge cases.', 'Verify optimal time and space complexity.'],
}) => {
  const testCases = makeCases(pairs, makeCase);
  return {
    masterQuestionId: `mq_${slug}`,
    kind: 'programming',
    title, slug, description, inputFormat, outputFormat, constraints,
    difficulty: difficultyScore >= 8 ? 'Hard' : difficultyScore <= 3 ? 'Easy' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType,
    originReference: `batches/intermediateMissingReqBatch5.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateMissingReqBatch5.v1.js#${slug}`,
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level: 'intermediate',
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
    ...(extraWrongSolutions ? { extraWrongSolutions } : {}),
    testCases,
  };
};

function buildTree(tokens) {
  if (!tokens.length || tokens[0] === 'null') return null;
  const root = { val: Number(tokens[0]), left: null, right: null };
  const q = [root];
  let i = 1;
  while (q.length && i < tokens.length) {
    const cur = q.shift();
    if (i < tokens.length && tokens[i] !== 'null') { cur.left = { val: Number(tokens[i]), left: null, right: null }; q.push(cur.left); }
    i++;
    if (i < tokens.length && tokens[i] !== 'null') { cur.right = { val: Number(tokens[i]), left: null, right: null }; q.push(cur.right); }
    i++;
  }
  return root;
}

const intermediateMissingReqBatch5 = [
  // 1. Sliding Window: Maximum Sum Subarray of Size K
  buildIntSpec({
    slug: 'int-sw-max-sum-size-k',
    title: 'Maximum Sum Subarray of Size K',
    description: 'Given an integer array of length N and integer K (1 <= K <= N), find the maximum sum of any contiguous subarray of exact length K.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: '64-bit integer maximum sum.',
    constraints: ['1 <= K <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', patternIds: ['fixed-window'],
    difficultyScore: 4,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]; s=sum(a[:k]); ans=s\nfor i in range(k,n): s+=a[i]-a[i-k]; ans=max(ans,s)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),k=sc.nextInt(); long[] a=new long[n]; long s=0; for(int i=0;i<n;i++){a[i]=sc.nextLong();if(i<k)s+=a[i];} long ans=s; for(int i=k;i<n;i++){s+=a[i]-a[i-k];ans=Math.max(ans,s);} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,k; cin>>n>>k; vector<long long> a(n); long long s=0; for(int i=0;i<n;i++){cin>>a[i];if(i<k)s+=a[i];} long long ans=s; for(int i=k;i<n;i++){s+=a[i]-a[i-k];ans=max(ans,s);} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,k; if(scanf("%d %d",&n,&k)!=2)return 0; long long*a=malloc(sizeof(long long)*n),s=0; for(int i=0;i<n;i++){scanf("%lld",&a[i]);if(i<k)s+=a[i];} long long ans=s; for(int i=k;i<n;i++){s+=a[i]-a[i-k];if(s>ans)ans=s;} printf("%lld\\n",ans); free(a); return 0; }\n',
    },
    pairs: [[[2,1,5,1,3,2],3], [[2,3,4,1,5],2], [[-5,-2,-8,-1],2], [[10],1], [[1,2,3,4],4], [[1000000000,1000000000,1],2], [[-10,20,-5,15],2], [[0,0,0],2], [[5,4,3,2,1],3], [[1,1,1,1,1],1], [[9,-3,4,8,-1],3], [[7,2,8,1,9],2], [[-1,-2,-3],3], [[4,8,15,16,23,42],2], [[10,1,10,1,10],3]],
    makeCase: ([a, k]) => { let s = a.slice(0, k).reduce((x, y) => x + BigInt(y), 0n), ans = s; for (let i = k; i < a.length; i++) { s += BigInt(a[i]) - BigInt(a[i - k]); if (s > ans) ans = s; } return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['[5,1,3] sums to 9.', '[3,4] sums to 7.'],
  }),

  // 2. Sliding Window: Maximum Average Subarray I (Legacy Repair)
  buildIntSpec({
    slug: 'maximum-average-subarray-i',
    title: 'Maximum Average Subarray of Size K',
    description: 'Given an integer array of length N and integer K, find the contiguous subarray of length K with the maximum average value and print it formatted to 5 decimal places (`%.5f`).',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Floating-point average formatted as `%.5f`.',
    constraints: ['1 <= K <= N <= 10^5', '-10^4 <= A[i] <= 10^4'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', patternIds: ['fixed-window'],
    sourceType: 'master_curated', difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]; s=sum(a[:k]); ans=s\nfor i in range(k,n): s+=a[i]-a[i-k]; ans=max(ans,s)\nprint(f"{ans/k:.5f}")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),k=sc.nextInt(); long[] a=new long[n]; long s=0; for(int i=0;i<n;i++){a[i]=sc.nextLong();if(i<k)s+=a[i];} long ans=s; for(int i=k;i<n;i++){s+=a[i]-a[i-k];ans=Math.max(ans,s);} System.out.printf(Locale.US,"%.5f%n",(double)ans/k); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <iomanip>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,k; cin>>n>>k; vector<long long> a(n); long long s=0; for(int i=0;i<n;i++){cin>>a[i];if(i<k)s+=a[i];} long long ans=s; for(int i=k;i<n;i++){s+=a[i]-a[i-k];ans=max(ans,s);} cout<<fixed<<setprecision(5)<<((double)ans/k)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,k; if(scanf("%d %d",&n,&k)!=2)return 0; long long*a=malloc(sizeof(long long)*n),s=0; for(int i=0;i<n;i++){scanf("%lld",&a[i]);if(i<k)s+=a[i];} long long ans=s; for(int i=k;i<n;i++){s+=a[i]-a[i-k];if(s>ans)ans=s;} printf("%.5f\\n",(double)ans/k); free(a); return 0; }\n',
    },
    pairs: [[[1,12,-5,-6,50,3],4], [[5],1], [[-1],1], [[0,4,0,3,2],1], [[3,3,4,3,0],3], [[-5,-2,-3],2], [[1,2,3,4],2], [[10,20,30],3], [[100,-50,100],2], [[1,0,1,0,1],2], [[7,7,7],2], [[2,4,6,8],2], [[-10,-10,-10],3], [[1,3,2,4],2], [[5,1,5,1],3]],
    makeCase: ([a, k]) => { let s = a.slice(0, k).reduce((x, y) => x + y, 0), ans = s; for (let i = k; i < a.length; i++) { s += a[i] - a[i - k]; ans = Math.max(ans, s); } return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${(ans / k).toFixed(5)}\n` }; },
    explanations: ['(12 - 5 - 6 + 50)/4 = 12.75000.', 'Single element 5 -> 5.00000.'],
  }),

  // 3. Adv Binary Search: Allocate Minimum Number of Pages
  buildIntSpec({
    slug: 'int-bs-allocate-pages',
    title: 'Allocate Minimum Number of Pages',
    description: 'Given N books with pages[0..N-1] in order and M students (M <= N), allocate contiguous books to each student (at least 1 book each) minimizing the maximum pages assigned to any student.',
    inputFormat: 'Line 1: N M. Line 2: N positive integers.',
    outputFormat: '64-bit integer minimum possible maximum pages.',
    constraints: ['1 <= M <= N <= 10^5', '1 <= pages[i] <= 10^6'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.search-on-answer', patternIds: ['search-on-answer'],
    difficultyScore: 7,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; a=d[2:2+n]\nlo,hi=max(a),sum(a)\nwhile lo<hi:\n    mid=(lo+hi)//2; st=1; cur=0\n    for x in a:\n        if cur+x>mid: st+=1; cur=x\n        else: cur+=x\n    if st<=m: hi=mid\n    else: lo=mid+1\nprint(lo)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); long[] a=new long[n]; long lo=0,hi=0; for(int i=0;i<n;i++){a[i]=sc.nextLong();lo=Math.max(lo,a[i]);hi+=a[i];} while(lo<hi){ long mid=(lo+hi)>>>1,cur=0; int st=1; for(long x:a){if(cur+x>mid){st++;cur=x;}else cur+=x;} if(st<=m)hi=mid; else lo=mid+1; } System.out.println(lo); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<long long> a(n); long long lo=0,hi=0; for(int i=0;i<n;i++){cin>>a[i];lo=max(lo,a[i]);hi+=a[i];} while(lo<hi){ long long mid=lo+(hi-lo)/2,cur=0; int st=1; for(long long x:a){if(cur+x>mid){st++;cur=x;}else cur+=x;} if(st<=m)hi=mid; else lo=mid+1; } cout<<lo<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; long long*a=malloc(sizeof(long long)*n),lo=0,hi=0; for(int i=0;i<n;i++){scanf("%lld",&a[i]);if(a[i]>lo)lo=a[i];hi+=a[i];} while(lo<hi){ long long mid=lo+(hi-lo)/2,cur=0; int st=1; for(int i=0;i<n;i++){if(cur+a[i]>mid){st++;cur=a[i];}else cur+=a[i];} if(st<=m)hi=mid; else lo=mid+1; } printf("%lld\\n",lo); free(a); return 0; }\n',
    },
    pairs: [[[12,34,67,90],2], [[15,17,20],2], [[10,20,30,40],2], [[5],1], [[5,10,15],3], [[5,10,15],1], [[1,2,3,4,5],2], [[10,10,10,10],2], [[10,10,10,10],3], [[100,1,1,1],2], [[1,1,1,100],2], [[25,46,28,49,24],4], [[12,34,67,90],4], [[7,2,5,10,8],2], [[1,2,3,4,5,6,7,8,9,10],5]],
    makeCase: ([a, m]) => { let lo = Math.max(...a), hi = a.reduce((s, x) => s + x, 0); while (lo < hi) { const mid = Math.floor((lo + hi) / 2); let st = 1, cur = 0; for (const x of a) { if (cur + x > mid) { st++; cur = x; } else cur += x; } if (st <= m) hi = mid; else lo = mid + 1; } return { input: `${a.length} ${m}\n${a.join(' ')}\n`, output: `${lo}\n` }; },
    explanations: ['Split [12,34,67] and [90] -> max 113.', 'Split [15,17] and [20] -> max 32.'],
  }),

  // 4. Adv Binary Search: Aggressive Cows
  buildIntSpec({
    slug: 'int-bs-aggressive-cows',
    title: 'Aggressive Cows (Maximize Minimum Distance)',
    description: 'Given N stall positions and C cows (2 <= C <= N), place the C cows in stalls to maximize the minimum distance between any two cows.',
    inputFormat: 'Line 1: N C. Line 2: N distinct non-negative integers.',
    outputFormat: 'Maximum minimum distance integer.',
    constraints: ['2 <= C <= N <= 10^5', '0 <= stall[i] <= 10^9'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.search-on-answer', patternIds: ['search-on-answer'],
    difficultyScore: 7,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,c=d[0],d[1]; a=sorted(d[2:2+n])\nlo,hi=1,a[-1]-a[0]\nwhile lo<hi:\n    mid=(lo+hi+1)//2; cnt=1; last=a[0]\n    for x in a[1:]:\n        if x-last>=mid: cnt+=1; last=x\n    if cnt>=c: lo=mid\n    else: hi=mid-1\nprint(lo)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),c=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); Arrays.sort(a); long lo=1,hi=a[n-1]-a[0]; while(lo<hi){ long mid=(lo+hi+1)>>>1,last=a[0]; int cnt=1; for(int i=1;i<n;i++)if(a[i]-last>=mid){cnt++;last=a[i];} if(cnt>=c)lo=mid; else hi=mid-1; } System.out.println(lo); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,c; cin>>n>>c; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); long long lo=1,hi=a[n-1]-a[0]; while(lo<hi){ long long mid=lo+(hi-lo+1)/2,last=a[0]; int cnt=1; for(int i=1;i<n;i++)if(a[i]-last>=mid){cnt++;last=a[i];} if(cnt>=c)lo=mid; else hi=mid-1; } cout<<lo<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){long long a=*(const long long*)x,b=*(const long long*)y;return(a>b)-(a<b);}\nint main(void){ int n,c; if(scanf("%d %d",&n,&c)!=2)return 0; long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); long long lo=1,hi=a[n-1]-a[0]; while(lo<hi){ long long mid=lo+(hi-lo+1)/2,last=a[0]; int cnt=1; for(int i=1;i<n;i++)if(a[i]-last>=mid){cnt++;last=a[i];} if(cnt>=c)lo=mid; else hi=mid-1; } printf("%lld\\n",lo); free(a); return 0; }\n',
    },
    pairs: [[[1,2,8,4,9],3], [[1,2,4,8,9],3], [[0,10],2], [[0,3,4,7,10,9],4], [[1,2,3],3], [[0,1000000000],2], [[1,5,9,13],2], [[1,5,9,13],4], [[2,6,11,14,19],3], [[0,1,2,3,4],2], [[10,20,30,40,50],3], [[1,3,7,12,20],3], [[5,10,15,20],4], [[0,2,4,6,8,10],3], [[1,2,5,7,10],4]],
    makeCase: ([arr, c]) => { const a = [...arr].sort((x, y) => x - y); let lo = 1, hi = a[a.length - 1] - a[0]; while (lo < hi) { const mid = Math.floor((lo + hi + 1) / 2); let cnt = 1, last = a[0]; for (let i = 1; i < a.length; i++) if (a[i] - last >= mid) { cnt++; last = a[i]; } if (cnt >= c) lo = mid; else hi = mid - 1; } return { input: `${arr.length} ${c}\n${arr.join(' ')}\n`, output: `${lo}\n` }; },
    explanations: ['Place cows at 1, 4, 8 -> min distance 3.', 'Place cows at 1, 4, 8 -> min distance 3.'],
  }),

  // 5. Adv Binary Search: Find the Smallest Divisor Given a Threshold (Legacy Repair)
  buildIntSpec({
    slug: 'find-the-smallest-divisor-given-a-threshold',
    title: 'Find the Smallest Divisor Given a Threshold',
    description: 'Given a positive integer array nums of length N and threshold >= N, find the smallest positive integer divisor D such that sum(ceil(nums[i] / D)) <= threshold.',
    inputFormat: 'Line 1: N threshold. Line 2: N positive integers.',
    outputFormat: 'Smallest integer divisor D.',
    constraints: ['1 <= N <= threshold <= 10^6', '1 <= nums[i] <= 10^6'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.search-on-answer', patternIds: ['search-on-answer'],
    sourceType: 'master_curated',
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,th=d[0],d[1]; a=d[2:2+n]; lo,hi=1,max(a)\nwhile lo<hi:\n    m=(lo+hi)//2\n    if sum((x+m-1)//m for x in a)<=th: hi=m\n    else: lo=m+1\nprint(lo)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long th=sc.nextLong(); int[] a=new int[n]; int lo=1,hi=1; for(int i=0;i<n;i++){a[i]=sc.nextInt();hi=Math.max(hi,a[i]);} while(lo<hi){ int m=(lo+hi)>>>1; long s=0; for(int x:a)s+=(x+m-1)/m; if(s<=th)hi=m; else lo=m+1; } System.out.println(lo); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long th; cin>>n>>th; vector<int> a(n); int lo=1,hi=1; for(int i=0;i<n;i++){cin>>a[i];hi=max(hi,a[i]);} while(lo<hi){ int m=lo+(hi-lo)/2; long long s=0; for(int x:a)s+=(x+m-1)/m; if(s<=th)hi=m; else lo=m+1; } cout<<lo<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; long long th; if(scanf("%d %lld",&n,&th)!=2)return 0; int*a=malloc(sizeof(int)*n),lo=1,hi=1; for(int i=0;i<n;i++){scanf("%d",&a[i]);if(a[i]>hi)hi=a[i];} while(lo<hi){ int m=lo+(hi-lo)/2; long long s=0; for(int i=0;i<n;i++)s+=(a[i]+m-1)/m; if(s<=th)hi=m; else lo=m+1; } printf("%d\\n",lo); free(a); return 0; }\n',
    },
    pairs: [[[1,2,5,9],6], [[44,22,33,11,1],5], [[21212,10101,12121],1000000], [[10],5], [[10],10], [[1,1,1,1],4], [[1000000],1], [[2,3,5,7],8], [[9,9,9],3], [[10,20,30],6], [[5,5,5],5], [[100,200,300],10], [[3,6,9],6], [[8,4,2,1],5], [[12,15,18],9]],
    makeCase: ([a, th]) => { let lo = 1, hi = Math.max(...a); while (lo < hi) { const m = Math.floor((lo + hi) / 2); const s = a.reduce((acc, x) => acc + Math.floor((x + m - 1) / m), 0); if (s <= th) hi = m; else lo = m + 1; } return { input: `${a.length} ${th}\n${a.join(' ')}\n`, output: `${lo}\n` }; },
    explanations: ['Divisor 5 gives ceil sums 1+1+1+2 = 5 <= 6.', 'Divisor 44 gives 1+1+1+1+1 = 5 <= 5.'],
  }),

  // 6. Prefix Sums: Running Sum of 1D Array (Legacy Repair)
  buildIntSpec({
    slug: 'running-sum-of-1d-array',
    title: 'Running Sum of 1D Array',
    description: 'Given an integer array nums of length N, compute the running sum array where runningSum[i] = sum(nums[0..i]).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N space-separated 64-bit integers.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    sourceType: 'master_curated', difficultyScore: 2,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\ns=0; out=[]\nfor x in d[1:1+d[0]]: s+=x; out.append(s)\nprint(*out)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long s=0; StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){s+=sc.nextLong();if(i>0)sb.append(" ");sb.append(s);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long x,s=0; for(int i=0;i<n;i++){cin>>x;s+=x;cout<<(i?" ":"")<<s;} cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long x,s=0; for(int i=0;i<n;i++){scanf("%lld",&x);s+=x;printf("%s%lld",i?" ":"",s);} puts(""); return 0; }\n',
    },
    pairs: [[1,2,3,4], [1,1,1,1,1], [3,1,2,10,1], [-5,5,-5], [0], [1000000000,1000000000], [-1,-2,-3], [10,20,30], [4,-1,2,1], [0,0,0], [5,4,3,2,1], [-100,50,50], [7], [1,2,-3,4], [100,-100]],
    makeCase: a => { let s = 0n; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${a.map(x => (s += BigInt(x))).join(' ')}\n` }; },
    explanations: ['[1, 3, 6, 10].', '[1, 2, 3, 4, 5].'],
  }),

  // 7. Prefix Sums: Find Equilibrium Index
  buildIntSpec({
    slug: 'int-pref-equilibrium-index',
    title: 'Find All Equilibrium Indices',
    description: 'An index i in an array of length N is an equilibrium index if sum(A[0..i-1]) == sum(A[i+1..N-1]). Print the smallest 0-based equilibrium index, or -1 if none exists.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Smallest 0-based equilibrium index or -1.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['prefix-suffix'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; tot=sum(a); left=0\nfor i,x in enumerate(a):\n    if left==tot-left-x: print(i); raise SystemExit\n    left+=x\nprint(-1)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; long tot=0; for(int i=0;i<n;i++){a[i]=sc.nextLong();tot+=a[i];} long left=0; for(int i=0;i<n;i++){if(left==tot-left-a[i]){System.out.println(i);return;}left+=a[i];} System.out.println(-1); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); long long tot=0,left=0; for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];} for(int i=0;i<n;i++){if(left==tot-left-a[i]){cout<<i<<"\\n";return 0;}left+=a[i];} cout<<-1<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long*a=malloc(sizeof(long long)*n),tot=0,left=0; for(int i=0;i<n;i++){scanf("%lld",&a[i]);tot+=a[i];} int ans=-1; for(int i=0;i<n;i++){if(left==tot-left-a[i]){ans=i;break;}left+=a[i];} printf("%d\\n",ans); free(a); return 0; }\n',
    },
    pairs: [[-7,1,5,2,-4,3,0], [1,2,3], [2,1,-1], [0], [1000000000,0,-1000000000,5,0], [1,7,3,6,5,6], [0,0,0], [-1,-1,0,1,1,0], [5,5], [1,2,1], [3,-1,2,-2,3], [10,20,30], [-5,2,3], [2,3,-1,8,4], [1,0]],
    makeCase: a => { const tot = a.reduce((s, x) => s + BigInt(x), 0n); let left = 0n, ans = -1; for (let i = 0; i < a.length; i++) { const x = BigInt(a[i]); if (left === tot - left - x) { ans = i; break; } left += x; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['At index 3: left sum -7+1+5 = -1, right sum -4+3+0 = -1.', 'No index balances left and right -> -1.'],
  }),

  // 8. Prefix Sums: Maximum Length Subarray with Given Sum K
  buildIntSpec({
    slug: 'int-pref-max-len-sum-k',
    title: 'Maximum Length Subarray With Sum K',
    description: 'Given an integer array of length N (may contain negatives, zeros, positives) and target K, find the length of the longest contiguous subarray whose sum equals K (0 if none).',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Integer maximum length.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], K <= 10^9'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.subarray-sum-hashing', patternIds: ['complement-lookup'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; seen={0:-1}; s=0; ans=0\nfor i,x in enumerate(d[2:2+n]):\n    s+=x\n    if s-k in seen: ans=max(ans,i-seen[s-k])\n    if s not in seen: seen[s]=i\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long k=sc.nextLong(),s=0; int ans=0; Map<Long,Integer> mp=new HashMap<>(); mp.put(0L,-1); for(int i=0;i<n;i++){ s+=sc.nextLong(); Integer j=mp.get(s-k); if(j!=null)ans=Math.max(ans,i-j); mp.putIfAbsent(s,i); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long k,x,s=0; cin>>n>>k; unordered_map<long long,int> mp; mp[0]=-1; int ans=0; for(int i=0;i<n;i++){ cin>>x; s+=x; auto it=mp.find(s-k); if(it!=mp.end())ans=max(ans,i-it->second); if(!mp.count(s))mp[s]=i; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long s;int i;}P;\nint cmp(const void*x,const void*y){const P*a=x,*b=y;if(a->s!=b->s)return(a->s>b->s)-(a->s<b->s);return a->i-b->i;}\nint lower_s(P*p,int n,long long t){int l=0,r=n;while(l<r){int m=(l+r)/2;if(p[m].s>=t)r=m;else l=m+1;}return l;}\nint main(void){ int n; long long k; if(scanf("%d %lld",&n,&k)!=2)return 0; P*p=malloc(sizeof(P)*(n+1)); p[0]=(P){0,-1}; long long s=0,x; for(int i=0;i<n;i++){scanf("%lld",&x);s+=x;p[i+1]=(P){s,i};} qsort(p,n+1,sizeof(P),cmp); int ans=0; for(int i=0;i<=n;i++){ int pos=lower_s(p,n+1,p[i].s-k); if(pos<=n&&p[pos].s==p[i].s-k){int d=p[i].i-p[pos].i;if(d>ans)ans=d;} } printf("%d\\n",ans); free(p); return 0; }\n',
    },
    pairs: [[[10,5,2,7,1,9],15], [[-5,8,-14,2,4,12],-5], [[1,-1,5,-2,3],3], [[-2,-1,2,1],1], [[1,2,3],7], [[0,0,0],0], [[5],5], [[5],0], [[1,2,3,4],6], [[-1,1,-1,1],0], [[1000000000,-1000000000],0], [[3,1,0,1,8,2,3,6],5], [[2,2,2],4], [[1,2,-3,3],0], [[4,1,1,1,2,3],5]],
    makeCase: ([a, k]) => { const seen = new Map([[0n, -1]]); let s = 0n, ans = 0; const K = BigInt(k); for (let i = 0; i < a.length; i++) { s += BigInt(a[i]); if (seen.has(s - K)) ans = Math.max(ans, i - seen.get(s - K)); if (!seen.has(s)) seen.set(s, i); } return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['[5,2,7,1] has length 4 and sums to 15.', '[-5,8,-14,2,4] has length 5 and sums to -5.'],
  }),

  // 9. Linked Lists: Middle of the Linked List
  buildIntSpec({
    slug: 'middle-of-the-linked-list',
    title: 'Middle of the Linked List',
    description: 'Given a singly linked list of N nodes (N >= 1), print the value of the middle node (if N is even, the second middle node) using fast/slow pointers.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Middle node integer value.',
    constraints: ['1 <= N <= 10^5'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.fast-slow', patternIds: ['fast-slow'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(d[1+d[0]//2])\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N nx;N(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); N h=new N(sc.nextInt()),t=h; for(int i=1;i<n;i++){t.nx=new N(sc.nextInt());t=t.nx;} N s=h,f=h; while(f!=null&&f.nx!=null){s=s.nx;f=f.nx.nx;} System.out.println(s.v); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nstruct N{int v;N*nx=nullptr;N(int x):v(x){}};\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n>>x; N*h=new N(x),*t=h; for(int i=1;i<n;i++){cin>>x;t=t->nx=new N(x);} N*s=h,*f=h; while(f&&f->nx){s=s->nx;f=f->nx->nx;} cout<<s->v<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct N{int v;struct N*nx;}N;\nint main(void){ int n,x; if(scanf("%d %d",&n,&x)!=2)return 0; N*h=malloc(sizeof(N)),*t=h; h->v=x; h->nx=NULL; for(int i=1;i<n;i++){scanf("%d",&x);N*p=malloc(sizeof(N));p->v=x;p->nx=NULL;t=t->nx=p;} N*s=h,*f=h; while(f&&f->nx){s=s->nx;f=f->nx->nx;} printf("%d\\n",s->v); return 0; }\n',
    },
    pairs: [[1,2,3,4,5], [1,2,3,4,5,6], [42], [10,20], [1,2,3], [1,2,3,4], [-5,-3,-1], [7,8,9,10,11], [100,200], [5,4,3,2,1], [9,8,7,6], [0,0,0], [11,22,33,44,55,66,77], [2,4], [1,3,5,7]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${a[Math.floor(a.length / 2)]}\n` }),
    explanations: ['Middle of 5 nodes is index 2 -> 3.', 'Second middle of 6 nodes is index 3 -> 4.'],
  }),

  // 10. Linked Lists: Linked List Cycle
  buildIntSpec({
    slug: 'linked-list-cycle',
    title: 'Linked List Cycle Detection',
    description: 'Given N nodes and tail link index `pos` (`-1` for null, `0..N-1` for cycle), build the linked list and print "true" if it contains a cycle, else "false".',
    inputFormat: 'Line 1: N pos. Line 2 (if N > 0): N node integers.',
    outputFormat: 'true or false.',
    constraints: ['0 <= N <= 10^4', '-1 <= pos < N'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.cycles', patternIds: ['fast-slow'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,pos=d[0],d[1]\nprint("true" if n>0 and pos>=0 else "false")\n',
      java: 'import java.util.*; public class Solution { static class N{N nx;} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),pos=sc.nextInt(); for(int i=0;i<n;i++)sc.nextInt(); if(n==0){System.out.println("false");return;} N[] a=new N[n]; for(int i=0;i<n;i++)a[i]=new N(); for(int i=0;i<n-1;i++)a[i].nx=a[i+1]; if(pos>=0)a[n-1].nx=a[pos]; N s=a[0],f=a[0]; while(f!=null&&f.nx!=null){s=s.nx;f=f.nx.nx;if(s==f){System.out.println("true");return;}} System.out.println("false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nstruct N{N*nx=nullptr;};\nint main(){ int n,pos,x; cin>>n>>pos; for(int i=0;i<n;i++)cin>>x; if(n==0){cout<<"false\\n";return 0;} vector<N*> a(n); for(int i=0;i<n;i++)a[i]=new N(); for(int i=0;i<n-1;i++)a[i]->nx=a[i+1]; if(pos>=0)a[n-1]->nx=a[pos]; N*s=a[0],*f=a[0]; while(f&&f->nx){s=s->nx;f=f->nx->nx;if(s==f){cout<<"true\\n";return 0;}} cout<<"false\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct N{struct N*nx;}N;\nint main(void){ int n,pos,x; if(scanf("%d %d",&n,&pos)!=2)return 0; for(int i=0;i<n;i++)scanf("%d",&x); if(n==0){puts("false");return 0;} N**a=malloc(sizeof(N*)*n); for(int i=0;i<n;i++)a[i]=calloc(1,sizeof(N)); for(int i=0;i<n-1;i++)a[i]->nx=a[i+1]; if(pos>=0)a[n-1]->nx=a[pos]; N*s=a[0],*f=a[0]; int cyc=0; while(f&&f->nx){s=s->nx;f=f->nx->nx;if(s==f){cyc=1;break;}} puts(cyc?"true":"false"); return 0; }\n',
    },
    pairs: [[[3,2,0,-4],1], [[1,2],0], [[1],-1], [[],-1], [[1],0], [[1,2,3],-1], [[1,2,3],2], [[5,6,7,8],1], [[5,6,7,8],-1], [[1,2],-1], [[9,8,7],0], [[0,0],1], [[4,5,6,7,8],4], [[4,5,6,7,8],-1], [[10,20,30],1]],
    makeCase: ([a, pos]) => ({ input: a.length ? `${a.length} ${pos}\n${a.join(' ')}\n` : `0 -1\n`, output: `${a.length > 0 && pos >= 0 ? 'true' : 'false'}\n` }),
    explanations: ['Tail links to index 1 -> true.', 'Single node with pos=-1 -> false.'],
  }),

  // 11. Linked Lists: Reorder List
  buildIntSpec({
    slug: 'reorder-list',
    title: 'Reorder Linked List (L0 -> Ln -> L1 -> Ln-1 ...)',
    description: 'Given a singly linked list L0 -> L1 -> ... -> Ln, reorder it in-place to L0 -> Ln -> L1 -> Ln-1 -> ... and print the reordered values.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N reordered integers space-separated.',
    constraints: ['1 <= N <= 10^5'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.reversal', patternIds: ['fast-slow', 'reversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; l,r=0,len(a)-1; out=[]\nwhile l<=r:\n    out.append(a[l]); l+=1\n    if l<=r: out.append(a[r]); r-=1\nprint(*out)\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N nx;N(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); N h=new N(sc.nextInt()),t=h; for(int i=1;i<n;i++){t.nx=new N(sc.nextInt());t=t.nx;} N s=h,f=h; while(f.nx!=null&&f.nx.nx!=null){s=s.nx;f=f.nx.nx;} N prev=null,cur=s.nx; s.nx=null; while(cur!=null){N nx=cur.nx;cur.nx=prev;prev=cur;cur=nx;} N p=h,q=prev; while(q!=null){N pn=p.nx,qn=q.nx;p.nx=q;q.nx=pn;p=pn;q=qn;} StringBuilder sb=new StringBuilder(); for(N c=h;c!=null;c=c.nx){if(c!=h)sb.append(" ");sb.append(c.v);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nstruct N{int v;N*nx=nullptr;N(int x):v(x){}};\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n>>x; N*h=new N(x),*t=h; for(int i=1;i<n;i++){cin>>x;t=t->nx=new N(x);} N*s=h,*f=h; while(f->nx&&f->nx->nx){s=s->nx;f=f->nx->nx;} N*prev=nullptr,*cur=s->nx; s->nx=nullptr; while(cur){N*nx=cur->nx;cur->nx=prev;prev=cur;cur=nx;} N*p=h,*q=prev; while(q){N*pn=p->nx,*qn=q->nx;p->nx=q;q->nx=pn;p=pn;q=qn;} for(N*c=h;c;c=c->nx)cout<<(c==h?"":" ")<<c->v; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct N{int v;struct N*nx;}N;\nint main(void){ int n,x; if(scanf("%d %d",&n,&x)!=2)return 0; N*h=malloc(sizeof(N)),*t=h; h->v=x;h->nx=NULL; for(int i=1;i<n;i++){scanf("%d",&x);N*p=malloc(sizeof(N));p->v=x;p->nx=NULL;t=t->nx=p;} N*s=h,*f=h; while(f->nx&&f->nx->nx){s=s->nx;f=f->nx->nx;} N*prev=NULL,*cur=s->nx; s->nx=NULL; while(cur){N*nx=cur->nx;cur->nx=prev;prev=cur;cur=nx;} N*p=h,*q=prev; while(q){N*pn=p->nx,*qn=q->nx;p->nx=q;q->nx=pn;p=pn;q=qn;} for(N*c=h;c;c=c->nx)printf("%s%d",c==h?"":" ",c->v); puts(""); return 0; }\n',
    },
    pairs: [[1,2,3,4], [1,2,3,4,5], [42], [1,2], [1,2,3], [1,2,3,4,5,6], [10,20,30,40], [-1,0,1], [5,4,3,2,1], [7,8], [1,1,2,2], [9,8,7,6,5,4,3], [0,10,20], [3,1,4,1,5], [100,200,300,400]],
    makeCase: a => { let l = 0, r = a.length - 1, out = []; while (l <= r) { out.push(a[l++]); if (l <= r) out.push(a[r--]); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${out.join(' ')}\n` }; },
    explanations: ['[1,2,3,4] -> 1 4 2 3.', '[1,2,3,4,5] -> 1 5 2 4 3.'],
  }),

  // 12. Linked Lists: Palindrome Linked List
  buildIntSpec({
    slug: 'palindrome-linked-list',
    title: 'Palindrome Linked List',
    description: 'Given a singly linked list of N nodes, print "true" if its values form a palindrome, else "false".',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^5'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.reversal', patternIds: ['fast-slow', 'palindrome'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint("true" if a==a[::-1] else "false")\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N nx;N(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); N h=new N(sc.nextInt()),t=h; for(int i=1;i<n;i++){t.nx=new N(sc.nextInt());t=t.nx;} N s=h,f=h; while(f!=null&&f.nx!=null){s=s.nx;f=f.nx.nx;} N prev=null,cur=s; while(cur!=null){N nx=cur.nx;cur.nx=prev;prev=cur;cur=nx;} N p=h,q=prev; while(q!=null){if(p.v!=q.v){System.out.println("false");return;}p=p.nx;q=q.nx;} System.out.println("true"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nstruct N{int v;N*nx=nullptr;N(int x):v(x){}};\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n>>x; N*h=new N(x),*t=h; for(int i=1;i<n;i++){cin>>x;t=t->nx=new N(x);} N*s=h,*f=h; while(f&&f->nx){s=s->nx;f=f->nx->nx;} N*prev=nullptr,*cur=s; while(cur){N*nx=cur->nx;cur->nx=prev;prev=cur;cur=nx;} N*p=h,*q=prev; while(q){if(p->v!=q->v){cout<<"false\\n";return 0;}p=p->nx;q=q->nx;} cout<<"true\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct N{int v;struct N*nx;}N;\nint main(void){ int n,x; if(scanf("%d %d",&n,&x)!=2)return 0; N*h=malloc(sizeof(N)),*t=h; h->v=x;h->nx=NULL; for(int i=1;i<n;i++){scanf("%d",&x);N*p=malloc(sizeof(N));p->v=x;p->nx=NULL;t=t->nx=p;} N*s=h,*f=h; while(f&&f->nx){s=s->nx;f=f->nx->nx;} N*prev=NULL,*cur=s; while(cur){N*nx=cur->nx;cur->nx=prev;prev=cur;cur=nx;} N*p=h,*q=prev; int ok=1; while(q){if(p->v!=q->v){ok=0;break;}p=p->nx;q=q->nx;} puts(ok?"true":"false"); return 0; }\n',
    },
    pairs: [[1,2,2,1], [1,2], [1], [1,2,1], [1,2,3,2,1], [1,2,3,4], [5,5], [-1,0,-1], [1,0,0], [7,7,7,7], [1,2,3,3,2,1], [1,2,3,4,2,1], [9,8,9], [0,1,2,1,0], [4,5,5,5]],
    makeCase: a => { const ok = a.every((v, i) => v === a[a.length - 1 - i]); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['[1,2,2,1] reads the same forward and backward.', '[1,2] is not a palindrome.'],
  }),

  // 13. Linked Lists: Remove Duplicates from Sorted List
  buildIntSpec({
    slug: 'remove-duplicates-from-sorted-list',
    title: 'Remove Duplicates from Sorted Linked List',
    description: 'Given a sorted singly linked list of N nodes, delete all duplicates so each element appears only once and print the remaining node values.',
    inputFormat: 'Line 1: N. Line 2: N sorted integers.',
    outputFormat: 'Unique sorted integers space-separated.',
    constraints: ['1 <= N <= 10^5'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.insertion-deletion', patternIds: ['same-direction-pointers'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; out=[a[0]]\nfor x in a[1:]:\n    if x!=out[-1]: out.append(x)\nprint(*out)\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N nx;N(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); N h=new N(sc.nextInt()),t=h; for(int i=1;i<n;i++){t.nx=new N(sc.nextInt());t=t.nx;} N c=h; while(c!=null&&c.nx!=null){if(c.v==c.nx.v)c.nx=c.nx.nx;else c=c.nx;} StringBuilder sb=new StringBuilder(); for(N p=h;p!=null;p=p.nx){if(p!=h)sb.append(" ");sb.append(p.v);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nstruct N{int v;N*nx=nullptr;N(int x):v(x){}};\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n>>x; N*h=new N(x),*t=h; for(int i=1;i<n;i++){cin>>x;t=t->nx=new N(x);} N*c=h; while(c&&c->nx){if(c->v==c->nx->v)c->nx=c->nx->nx;else c=c->nx;} for(N*p=h;p;p=p->nx)cout<<(p==h?"":" ")<<p->v; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct N{int v;struct N*nx;}N;\nint main(void){ int n,x; if(scanf("%d %d",&n,&x)!=2)return 0; N*h=malloc(sizeof(N)),*t=h; h->v=x;h->nx=NULL; for(int i=1;i<n;i++){scanf("%d",&x);N*p=malloc(sizeof(N));p->v=x;p->nx=NULL;t=t->nx=p;} N*c=h; while(c&&c->nx){if(c->v==c->nx->v){N*d=c->nx;c->nx=d->nx;free(d);}else c=c->nx;} for(N*p=h;p;p=p->nx)printf("%s%d",p==h?"":" ",p->v); puts(""); return 0; }\n',
    },
    pairs: [[1,1,2], [1,1,2,3,3], [5], [1,1,1,1], [1,2,3], [-5,-5,0,0,5], [2,2], [1,2,2,2,3], [-10,-10,-5], [0,0,0], [1,1,2,2,3,3], [10,20,30,30], [7,7,8,9,9], [1,3,5], [4,4,4,5]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${[...new Set(a)].join(' ')}\n` }),
    explanations: ['[1,1,2] -> 1 2.', '[1,1,2,3,3] -> 1 2 3.'],
  }),

  // 14. Linked Lists: Rotate List
  buildIntSpec({
    slug: 'rotate-list',
    title: 'Rotate Linked List Right by K',
    description: 'Given a singly linked list of N nodes and non-negative integer K, rotate the linked list to the right by K places and print the resulting values.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'N rotated integers space-separated.',
    constraints: ['1 <= N <= 10^5', '0 <= K <= 10^9'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.singly-linked', patternIds: ['rotation'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]%d[0]; a=d[2:2+n]\nprint(*(a[n-k:]+a[:n-k]))\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N nx;N(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long k=sc.nextLong(); N h=new N(sc.nextInt()),t=h; for(int i=1;i<n;i++){t.nx=new N(sc.nextInt());t=t.nx;} int r=(int)(k%n); if(r>0){t.nx=h; for(int i=0;i<n-r;i++)t=t.nx; h=t.nx; t.nx=null;} StringBuilder sb=new StringBuilder(); for(N p=h;p!=null;p=p.nx){if(p!=h)sb.append(" ");sb.append(p.v);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nstruct N{int v;N*nx=nullptr;N(int x):v(x){}};\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; long long k; cin>>n>>k>>x; N*h=new N(x),*t=h; for(int i=1;i<n;i++){cin>>x;t=t->nx=new N(x);} int r=k%n; if(r){t->nx=h;for(int i=0;i<n-r;i++)t=t->nx;h=t->nx;t->nx=nullptr;} for(N*p=h;p;p=p->nx)cout<<(p==h?"":" ")<<p->v; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct N{int v;struct N*nx;}N;\nint main(void){ int n,x; long long k; if(scanf("%d %lld %d",&n,&k,&x)!=3)return 0; N*h=malloc(sizeof(N)),*t=h; h->v=x;h->nx=NULL; for(int i=1;i<n;i++){scanf("%d",&x);N*p=malloc(sizeof(N));p->v=x;p->nx=NULL;t=t->nx=p;} int r=k%n; if(r){t->nx=h;for(int i=0;i<n-r;i++)t=t->nx;h=t->nx;t->nx=NULL;} for(N*p=h;p;p=p->nx)printf("%s%d",p==h?"":" ",p->v); puts(""); return 0; }\n',
    },
    pairs: [[[1,2,3,4,5],2], [[0,1,2],4], [[1],1000000000], [[1,2,3],0], [[1,2,3],3], [[10,20],1], [[10,20],2], [[-1,0,1],2], [[5,6,7,8],3], [[1,2,3,4],1000000000], [[7,7,7],1], [[2,4,6,8,10],4], [[9,8,7],1], [[1,2,3,4,5,6],5], [[100,200,300],7]],
    makeCase: ([a, k]) => { const n = a.length, r = k % n, out = [...a.slice(n - r), ...a.slice(0, n - r)]; return { input: `${n} ${k}\n${a.join(' ')}\n`, output: `${out.join(' ')}\n` }; },
    explanations: ['Rotate right by 2 -> 4 5 1 2 3.', 'K=4 mod 3 = 1 -> 2 0 1.'],
  }),

  // 15. Stack & Queue: Implement Stack (Operations Simulation)
  buildIntSpec({
    slug: 'int-sq-implement-stack',
    title: 'Implement Stack Operations Simulation',
    description: 'Simulate Q stack operations: `PUSH x`, `POP` (prints popped value or `EMPTY`), `TOP` (prints top value or `EMPTY`), and `SIZE` (prints current size).',
    inputFormat: 'Line 1: Q. Next Q lines: operation.',
    outputFormat: 'Output for POP, TOP, SIZE operations, one per line.',
    constraints: ['1 <= Q <= 10^4'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.stack', patternIds: ['fifo'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nlines=sys.stdin.read().splitlines(); q=int(lines[0]); st=[]\nfor line in lines[1:1+q]:\n    p=line.split()\n    if p[0]=="PUSH": st.append(p[1])\n    elif p[0]=="POP": print(st.pop() if st else "EMPTY")\n    elif p[0]=="TOP": print(st[-1] if st else "EMPTY")\n    else: print(len(st))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int q=sc.nextInt(); Deque<Integer> st=new ArrayDeque<>(); StringBuilder sb=new StringBuilder(); while(q-->0){ String op=sc.next(); if(op.equals("PUSH"))st.push(sc.nextInt()); else if(op.equals("POP"))sb.append(st.isEmpty()?"EMPTY":st.pop()).append("\\n"); else if(op.equals("TOP"))sb.append(st.isEmpty()?"EMPTY":st.peek()).append("\\n"); else sb.append(st.size()).append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int q; cin>>q; vector<int> st; while(q--){ string op; cin>>op; if(op=="PUSH"){int x;cin>>x;st.push_back(x);} else if(op=="POP"){if(st.empty())cout<<"EMPTY\\n";else{cout<<st.back()<<"\\n";st.pop_back();}} else if(op=="TOP"){if(st.empty())cout<<"EMPTY\\n";else cout<<st.back()<<"\\n";} else cout<<st.size()<<"\\n"; } }\n',
      c: '#include <stdio.h>\nint st[10005];\nint main(void){ int q,top=0; if(scanf("%d",&q)!=1)return 0; while(q--){ char op[16]; scanf("%15s",op); if(op[0]==\'P\'&&op[1]==\'U\'){int x;scanf("%d",&x);st[top++]=x;} else if(op[0]==\'P\'){if(!top)puts("EMPTY");else printf("%d\\n",st[--top]);} else if(op[0]==\'T\'){if(!top)puts("EMPTY");else printf("%d\\n",st[top-1]);} else printf("%d\\n",top); } return 0; }\n',
    },
    pairs: [
      ['PUSH 10','PUSH 20','TOP','POP','SIZE','POP','POP'],
      ['TOP','POP','SIZE'],
      ['PUSH -5','SIZE','TOP','POP'],
      ['PUSH 1','PUSH 2','PUSH 3','POP','POP','TOP','SIZE'],
      ['PUSH 0','TOP','SIZE','POP','TOP'],
      ['PUSH 5','POP','PUSH 6','TOP'],
      ['SIZE','PUSH 7','SIZE','POP','SIZE'],
      ['PUSH 100','PUSH 200','POP','PUSH 300','TOP','POP','POP'],
      ['POP','PUSH 1','POP','POP'],
      ['PUSH 42','TOP','TOP','POP','SIZE'],
      ['PUSH -1','PUSH -2','POP','TOP'],
      ['PUSH 9','SIZE','POP','SIZE'],
      ['PUSH 3','PUSH 6','PUSH 9','SIZE','POP','POP','POP','POP'],
      ['TOP','PUSH 8','TOP'],
      ['PUSH 11','PUSH 22','TOP','POP','TOP'],
    ],
    makeCase: ops => { const st = [], out = []; for (const op of ops) { const [c, v] = op.split(' '); if (c === 'PUSH') st.push(v); else if (c === 'POP') out.push(st.length ? st.pop() : 'EMPTY'); else if (c === 'TOP') out.push(st.length ? st[st.length - 1] : 'EMPTY'); else out.push(st.length); } return { input: `${ops.length}\n${ops.join('\n')}\n`, output: `${out.join('\n')}\n` }; },
    explanations: ['TOP=20, POP=20, SIZE=1, POP=10, POP=EMPTY.', 'Empty stack prints EMPTY and size 0.'],
  }),

  // 16. Stack & Queue: Implement Queue
  buildIntSpec({
    slug: 'int-sq-implement-queue',
    title: 'Implement Queue Operations Simulation',
    description: 'Simulate Q FIFO queue operations: `ENQUEUE x`, `DEQUEUE` (prints front or `EMPTY`), `FRONT` (prints front or `EMPTY`), and `SIZE` (prints size).',
    inputFormat: 'Line 1: Q. Next Q lines: operation.',
    outputFormat: 'Output for DEQUEUE, FRONT, SIZE operations, one per line.',
    constraints: ['1 <= Q <= 10^4'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.queue', patternIds: ['fifo'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nlines=sys.stdin.read().splitlines(); q=int(lines[0]); dq=deque()\nfor line in lines[1:1+q]:\n    p=line.split()\n    if p[0]=="ENQUEUE": dq.append(p[1])\n    elif p[0]=="DEQUEUE": print(dq.popleft() if dq else "EMPTY")\n    elif p[0]=="FRONT": print(dq[0] if dq else "EMPTY")\n    else: print(len(dq))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int q=sc.nextInt(); ArrayDeque<Integer> dq=new ArrayDeque<>(); StringBuilder sb=new StringBuilder(); while(q-->0){ String op=sc.next(); if(op.equals("ENQUEUE"))dq.add(sc.nextInt()); else if(op.equals("DEQUEUE"))sb.append(dq.isEmpty()?"EMPTY":dq.poll()).append("\\n"); else if(op.equals("FRONT"))sb.append(dq.isEmpty()?"EMPTY":dq.peek()).append("\\n"); else sb.append(dq.size()).append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <queue>\n#include <string>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int q; cin>>q; queue<int> dq; while(q--){ string op; cin>>op; if(op=="ENQUEUE"){int x;cin>>x;dq.push(x);} else if(op=="DEQUEUE"){if(dq.empty())cout<<"EMPTY\\n";else{cout<<dq.front()<<"\\n";dq.pop();}} else if(op=="FRONT"){if(dq.empty())cout<<"EMPTY\\n";else cout<<dq.front()<<"\\n";} else cout<<dq.size()<<"\\n"; } }\n',
      c: '#include <stdio.h>\nint dq[10005];\nint main(void){ int q,h=0,t=0; if(scanf("%d",&q)!=1)return 0; while(q--){ char op[16]; scanf("%15s",op); if(op[0]==\'E\'){int x;scanf("%d",&x);dq[t++]=x;} else if(op[0]==\'D\'){if(h==t)puts("EMPTY");else printf("%d\\n",dq[h++]);} else if(op[0]==\'F\'){if(h==t)puts("EMPTY");else printf("%d\\n",dq[h]);} else printf("%d\\n",t-h); } return 0; }\n',
    },
    pairs: [
      ['ENQUEUE 10','ENQUEUE 20','FRONT','DEQUEUE','SIZE','DEQUEUE','DEQUEUE'],
      ['FRONT','DEQUEUE','SIZE'],
      ['ENQUEUE -5','SIZE','FRONT','DEQUEUE'],
      ['ENQUEUE 1','ENQUEUE 2','ENQUEUE 3','DEQUEUE','DEQUEUE','FRONT','SIZE'],
      ['ENQUEUE 0','FRONT','SIZE','DEQUEUE','FRONT'],
      ['ENQUEUE 5','DEQUEUE','ENQUEUE 6','FRONT'],
      ['SIZE','ENQUEUE 7','SIZE','DEQUEUE','SIZE'],
      ['ENQUEUE 100','ENQUEUE 200','DEQUEUE','ENQUEUE 300','FRONT','DEQUEUE','DEQUEUE'],
      ['DEQUEUE','ENQUEUE 1','DEQUEUE','DEQUEUE'],
      ['ENQUEUE 42','FRONT','FRONT','DEQUEUE','SIZE'],
      ['ENQUEUE -1','ENQUEUE -2','DEQUEUE','FRONT'],
      ['ENQUEUE 9','SIZE','DEQUEUE','SIZE'],
      ['ENQUEUE 3','ENQUEUE 6','ENQUEUE 9','SIZE','DEQUEUE','DEQUEUE','DEQUEUE','DEQUEUE'],
      ['FRONT','ENQUEUE 8','FRONT'],
      ['ENQUEUE 11','ENQUEUE 22','FRONT','DEQUEUE','FRONT'],
    ],
    makeCase: ops => { const dq = [], out = []; for (const op of ops) { const [c, v] = op.split(' '); if (c === 'ENQUEUE') dq.push(v); else if (c === 'DEQUEUE') out.push(dq.length ? dq.shift() : 'EMPTY'); else if (c === 'FRONT') out.push(dq.length ? dq[0] : 'EMPTY'); else out.push(dq.length); } return { input: `${ops.length}\n${ops.join('\n')}\n`, output: `${out.join('\n')}\n` }; },
    explanations: ['FIFO yields 10 first, then 20, then EMPTY.', 'Empty queue prints EMPTY and size 0.'],
  }),

  // 17. Stack & Queue: Next Smaller Element
  buildIntSpec({
    slug: 'int-sq-next-smaller-element',
    title: 'Next Smaller Element to the Right',
    description: 'Given an integer array A of length N, for each index i find the first element to the right (j > i) strictly smaller than A[i], or -1 if none exists.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N space-separated integers.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.next-greater-smaller', patternIds: ['monotonic-increasing-stack'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; res=[-1]*len(a); st=[]\nfor i,x in enumerate(a):\n    while st and a[st[-1]]>x: res[st.pop()]=x\n    st.append(i)\nprint(*res)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n],res=new int[n],st=new int[n]; Arrays.fill(res,-1); for(int i=0;i<n;i++)a[i]=sc.nextInt(); int top=0; for(int i=0;i<n;i++){while(top>0&&a[st[top-1]]>a[i])res[st[--top]]=a[i];st[top++]=i;} StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(res[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n),res(n,-1),st; for(int i=0;i<n;i++)cin>>a[i]; for(int i=0;i<n;i++){while(!st.empty()&&a[st.back()]>a[i]){res[st.back()]=a[i];st.pop_back();}st.push_back(i);} for(int i=0;i<n;i++)cout<<(i?" ":"")<<res[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n),*res=malloc(sizeof(int)*n),*st=malloc(sizeof(int)*n); for(int i=0;i<n;i++){scanf("%d",&a[i]);res[i]=-1;} int top=0; for(int i=0;i<n;i++){while(top>0&&a[st[top-1]]>a[i])res[st[--top]]=a[i];st[top++]=i;} for(int i=0;i<n;i++)printf("%s%d",i?" ":"",res[i]); puts(""); free(a);free(res);free(st); return 0; }\n',
    },
    pairs: [[4,8,5,2,25], [13,7,6,12], [5], [1,2,3,4], [4,3,2,1], [2,2,2], [6,8,0,1,3], [-5,-2,-10,0], [5,4,3,6], [10,9,8,11], [2,1,2,4,3], [0,-1,0], [7,3,9,1,8], [100,50,75], [3,3,2]],
    makeCase: a => { const res = Array(a.length).fill(-1), st = []; for (let i = 0; i < a.length; i++) { while (st.length && a[st[st.length - 1]] > a[i]) res[st.pop()] = a[i]; st.push(i); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${res.join(' ')}\n` }; },
    explanations: ['[4,8,5,2,25] -> [2,5,2,-1,-1].', '[13,7,6,12] -> [7,6,-1,-1].'],
  }),

  // 18. Stack & Queue: Evaluate Reverse Polish Notation
  buildIntSpec({
    slug: 'evaluate-reverse-polish-notation',
    title: 'Evaluate Reverse Polish Notation',
    description: 'Given N tokens of a valid Reverse Polish Notation arithmetic expression (`+`, `-`, `*`, `/` with integer division truncating toward zero), evaluate and print the integer result.',
    inputFormat: 'Line 1: N. Line 2: N space-separated tokens.',
    outputFormat: '64-bit integer result.',
    constraints: ['1 <= N <= 10^4'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.expression-evaluation', patternIds: ['expression-parsing'],
    referenceSolutions: {
      python: 'import sys\nt=sys.stdin.read().split(); n=int(t[0]); st=[]\nfor tok in t[1:1+n]:\n    if tok in "+-*/":\n        b,a=st.pop(),st.pop()\n        if tok=="+": st.append(a+b)\n        elif tok=="-": st.append(a-b)\n        elif tok=="*": st.append(a*b)\n        else: st.append(int(a/b))\n    else: st.append(int(tok))\nprint(st[0])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); Deque<Long> st=new ArrayDeque<>(); for(int i=0;i<n;i++){ String s=sc.next(); if(s.equals("+"))st.push(st.pop()+st.pop()); else if(s.equals("-")){long b=st.pop(),a=st.pop();st.push(a-b);} else if(s.equals("*"))st.push(st.pop()*st.pop()); else if(s.equals("/")){long b=st.pop(),a=st.pop();st.push(a/b);} else st.push(Long.parseLong(s)); } System.out.println(st.pop()); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){ int n; cin>>n; vector<long long> st; for(int i=0;i<n;i++){ string s; cin>>s; if(s=="+"||s=="-"||s=="*"||s=="/"){ long long b=st.back();st.pop_back();long long a=st.back();st.pop_back(); st.push_back(s=="+"?a+b:s=="-"?a-b:s=="*"?a*b:a/b); } else st.push_back(stoll(s)); } cout<<st.back()<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nlong long st[10005]; char s[32];\nint main(void){ int n,top=0; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++){ scanf("%31s",s); if((s[0]==\'+\'||s[0]==\'-\'||s[0]==\'*\'||s[0]==\'/\')&&s[1]==0){ long long b=st[--top],a=st[--top]; st[top++]=(s[0]==\'+\')?a+b:(s[0]==\'-\')?a-b:(s[0]==\'*\')?a*b:a/b; } else st[top++]=atoll(s); } printf("%lld\\n",st[0]); return 0; }\n',
    },
    pairs: [
      ['2','1','+','3','*'], ['4','13','5','/','+'], ['10','6','9','3','+','-11','*','/','*','17','+','5','+'],
      ['42'], ['-5','2','/'], ['5','-2','/'], ['3','4','-'], ['10','2','/','5','*'],
      ['-3','-4','*'], ['7','3','/'], ['1','2','+','3','4','+','*'], ['100','25','/','4','-'],
      ['8','2','/','2','/'], ['9','5','-','2','*'], ['-10','3','/'],
    ],
    makeCase: toks => { const st = []; for (const t of toks) { if ('+-*/'.includes(t)) { const b = st.pop(), a = st.pop(); st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b)); } else st.push(Number(t)); } return { input: `${toks.length}\n${toks.join(' ')}\n`, output: `${st[0]}\n` }; },
    explanations: ['(2 + 1) * 3 = 9.', '4 + (13 / 5) = 6.'],
  }),

  // 19. Stack & Queue: Online Stock Span
  buildIntSpec({
    slug: 'online-stock-span',
    title: 'Online Stock Span',
    description: 'Given N daily stock prices, for each day i compute the span: the maximum number of consecutive days ending on day i (including today) for which the price was <= today\'s price.',
    inputFormat: 'Line 1: N. Line 2: N positive integers.',
    outputFormat: 'N space-separated integers.',
    constraints: ['1 <= N <= 10^5', '1 <= price[i] <= 10^5'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', patternIds: ['monotonic-decreasing-stack'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; st=[]; res=[]\nfor p in a:\n    sp=1\n    while st and st[-1][0]<=p: sp+=st.pop()[1]\n    st.append((p,sp)); res.append(sp)\nprint(*res)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] pr=new int[n],sp=new int[n]; int top=0; StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ int p=sc.nextInt(),c=1; while(top>0&&pr[top-1]<=p)c+=sp[--top]; pr[top]=p;sp[top++]=c; if(i>0)sb.append(" "); sb.append(c); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,p; cin>>n; vector<pair<int,int>> st; for(int i=0;i<n;i++){ cin>>p; int c=1; while(!st.empty()&&st.back().first<=p){c+=st.back().second;st.pop_back();} st.push_back({p,c}); cout<<(i?" ":"")<<c; } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,p; if(scanf("%d",&n)!=1)return 0; int*pr=malloc(sizeof(int)*n),*sp=malloc(sizeof(int)*n),top=0; for(int i=0;i<n;i++){ scanf("%d",&p); int c=1; while(top>0&&pr[top-1]<=p)c+=sp[--top]; pr[top]=p;sp[top++]=c; printf("%s%d",i?" ":"",c); } puts(""); free(pr);free(sp); return 0; }\n',
    },
    pairs: [[100,80,60,70,60,75,85], [10,20,30,40], [40,30,20,10], [50], [5,5,5,5], [31,41,48,59,79], [85,75,60,70,60,80,100], [1,2,1,2,1], [100,1,2,3,100], [7,3,5,9,2], [10,10,5,10], [3,2,1,4], [50,60,55,70], [100000,1,100000], [2,4,6,3,5]],
    makeCase: a => { const st = [], res = []; for (const p of a) { let c = 1; while (st.length && st[st.length - 1][0] <= p) c += st.pop()[1]; st.push([p, c]); res.push(c); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${res.join(' ')}\n` }; },
    explanations: ['[100,80,60,70,60,75,85] -> 1 1 1 2 1 4 6.', 'Strictly increasing -> 1 2 3 4.'],
  }),

  // 20. Trees & BST: Binary Tree Inorder Traversal
  buildIntSpec({
    slug: 'binary-tree-inorder-traversal',
    title: 'Binary Tree Inorder Traversal',
    description: 'Given a binary tree in level-order tokens ("null" for missing nodes), print its inorder traversal (left, root, right) space-separated, or EMPTY if empty.',
    inputFormat: 'Line 1: N. Line 2 (if N > 0): N tokens.',
    outputFormat: 'Space-separated inorder values, or EMPTY.',
    constraints: ['0 <= N <= 10^4'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.dfs-traversals', patternIds: ['tree-dfs'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split(); n=int(t[0])\nif n==0 or t[1]=="null": print("EMPTY"); raise SystemExit\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(t[1]); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(t[i]); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(t[i]); q.append(c.r)\n    i+=1\nout=[]\ndef dfs(u):\n    if not u: return\n    dfs(u.l); out.append(u.v); dfs(u.r)\ndfs(root); print(" ".join(out))\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N l,r;N(int v){this.v=v;}} static StringBuilder sb=new StringBuilder(); static void dfs(N u){if(u==null)return;dfs(u.l);if(sb.length()>0)sb.append(" ");sb.append(u.v);dfs(u.r);} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); if(n==0){System.out.println("EMPTY");return;} String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); if(t[0].equals("null")){System.out.println("EMPTY");return;} N root=new N(Integer.parseInt(t[0])); ArrayDeque<N> q=new ArrayDeque<>(); q.add(root); int i=1; while(!q.isEmpty()&&i<n){ N c=q.poll(); if(i<n&&!t[i].equals("null")){c.l=new N(Integer.parseInt(t[i]));q.add(c.l);} i++; if(i<n&&!t[i].equals("null")){c.r=new N(Integer.parseInt(t[i]));q.add(c.r);} i++; } dfs(root); System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{int v;N*l=nullptr,*r=nullptr;N(int x):v(x){}};\nbool f=true;\nvoid dfs(N*u){if(!u)return;dfs(u->l);cout<<(f?"":" ")<<u->v;f=false;dfs(u->r);}\nint main(){ int n; cin>>n; if(n==0){cout<<"EMPTY\\n";return 0;} vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; if(t[0]=="null"){cout<<"EMPTY\\n";return 0;} N*root=new N(stoi(t[0])); queue<N*> q; q.push(root); int i=1; while(!q.empty()&&i<n){N*c=q.front();q.pop();if(i<n&&t[i]!="null"){c->l=new N(stoi(t[i]));q.push(c->l);}i++;if(i<n&&t[i]!="null"){c->r=new N(stoi(t[i]));q.push(c->r);}i++;} dfs(root); cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{int v;struct N*l,*r;}N;\nint f=1; void dfs(N*u){if(!u)return;dfs(u->l);printf("%s%d",f?"":" ",u->v);f=0;dfs(u->r);}\nN* q[10005]; char tok[32];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; if(n==0){puts("EMPTY");return 0;} scanf("%31s",tok); if(strcmp(tok,"null")==0){puts("EMPTY");return 0;} N*root=calloc(1,sizeof(N)); root->v=atoi(tok); int h=0,tl=0; q[tl++]=root; int i=1; while(h<tl&&i<n){N*c=q[h++];if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));c->l->v=atoi(tok);q[tl++]=c->l;}i++;}if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));c->r->v=atoi(tok);q[tl++]=c->r;}i++;}} dfs(root); puts(""); return 0; }\n',
    },
    pairs: [['1','null','2','3'], [], ['1'], ['1','2','3'], ['4','2','6','1','3','5','7'], ['1','2','null','3'], ['1','null','2','null','3'], ['5','3','8','1','4'], ['-1','-2','-3'], ['10','5','15','null','7'], ['2','1','3'], ['1','2','3','4','5'], ['8','4','12','2','6','10','14'], ['7','null','8'], ['9','4','11']],
    makeCase: toks => { const root = buildTree(toks); if (!root) return { input: '0\n', output: 'EMPTY\n' }; const out = []; const dfs = u => { if (!u) return; dfs(u.left); out.push(u.val); dfs(u.right); }; dfs(root); return { input: `${toks.length}\n${toks.join(' ')}\n`, output: `${out.join(' ')}\n` }; },
    explanations: ['Inorder: 1 3 2.', 'Empty tree -> EMPTY.'],
  }),

  // 21. Trees & BST: Binary Tree Preorder Traversal
  buildIntSpec({
    slug: 'binary-tree-preorder-traversal',
    title: 'Binary Tree Preorder Traversal',
    description: 'Given a binary tree in level-order tokens ("null" for missing nodes), print its preorder traversal (root, left, right) space-separated, or EMPTY if empty.',
    inputFormat: 'Line 1: N. Line 2 (if N > 0): N tokens.',
    outputFormat: 'Space-separated preorder values, or EMPTY.',
    constraints: ['0 <= N <= 10^4'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.dfs-traversals', patternIds: ['tree-dfs'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split(); n=int(t[0])\nif n==0 or t[1]=="null": print("EMPTY"); raise SystemExit\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(t[1]); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(t[i]); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(t[i]); q.append(c.r)\n    i+=1\nout=[]\ndef dfs(u):\n    if not u: return\n    out.append(u.v); dfs(u.l); dfs(u.r)\ndfs(root); print(" ".join(out))\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N l,r;N(int v){this.v=v;}} static StringBuilder sb=new StringBuilder(); static void dfs(N u){if(u==null)return;if(sb.length()>0)sb.append(" ");sb.append(u.v);dfs(u.l);dfs(u.r);} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); if(n==0){System.out.println("EMPTY");return;} String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); if(t[0].equals("null")){System.out.println("EMPTY");return;} N root=new N(Integer.parseInt(t[0])); ArrayDeque<N> q=new ArrayDeque<>(); q.add(root); int i=1; while(!q.isEmpty()&&i<n){ N c=q.poll(); if(i<n&&!t[i].equals("null")){c.l=new N(Integer.parseInt(t[i]));q.add(c.l);} i++; if(i<n&&!t[i].equals("null")){c.r=new N(Integer.parseInt(t[i]));q.add(c.r);} i++; } dfs(root); System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{int v;N*l=nullptr,*r=nullptr;N(int x):v(x){}};\nbool f=true;\nvoid dfs(N*u){if(!u)return;cout<<(f?"":" ")<<u->v;f=false;dfs(u->l);dfs(u->r);}\nint main(){ int n; cin>>n; if(n==0){cout<<"EMPTY\\n";return 0;} vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; if(t[0]=="null"){cout<<"EMPTY\\n";return 0;} N*root=new N(stoi(t[0])); queue<N*> q; q.push(root); int i=1; while(!q.empty()&&i<n){N*c=q.front();q.pop();if(i<n&&t[i]!="null"){c->l=new N(stoi(t[i]));q.push(c->l);}i++;if(i<n&&t[i]!="null"){c->r=new N(stoi(t[i]));q.push(c->r);}i++;} dfs(root); cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{int v;struct N*l,*r;}N;\nint f=1; void dfs(N*u){if(!u)return;printf("%s%d",f?"":" ",u->v);f=0;dfs(u->l);dfs(u->r);}\nN* q[10005]; char tok[32];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; if(n==0){puts("EMPTY");return 0;} scanf("%31s",tok); if(strcmp(tok,"null")==0){puts("EMPTY");return 0;} N*root=calloc(1,sizeof(N)); root->v=atoi(tok); int h=0,tl=0; q[tl++]=root; int i=1; while(h<tl&&i<n){N*c=q[h++];if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));c->l->v=atoi(tok);q[tl++]=c->l;}i++;}if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));c->r->v=atoi(tok);q[tl++]=c->r;}i++;}} dfs(root); puts(""); return 0; }\n',
    },
    pairs: [['1','null','2','3'], [], ['1'], ['1','2','3'], ['4','2','6','1','3','5','7'], ['1','2','null','3'], ['1','null','2','null','3'], ['5','3','8','1','4'], ['-1','-2','-3'], ['10','5','15','null','7'], ['2','1','3'], ['1','2','3','4','5'], ['8','4','12','2','6','10','14'], ['7','null','8'], ['9','4','11']],
    makeCase: toks => { const root = buildTree(toks); if (!root) return { input: '0\n', output: 'EMPTY\n' }; const out = []; const dfs = u => { if (!u) return; out.push(u.val); dfs(u.left); dfs(u.right); }; dfs(root); return { input: `${toks.length}\n${toks.join(' ')}\n`, output: `${out.join(' ')}\n` }; },
    explanations: ['Preorder: 1 2 3.', 'Empty tree -> EMPTY.'],
  }),

  // 22. Trees & BST: Binary Tree Postorder Traversal
  buildIntSpec({
    slug: 'binary-tree-postorder-traversal',
    title: 'Binary Tree Postorder Traversal',
    description: 'Given a binary tree in level-order tokens ("null" for missing nodes), print its postorder traversal (left, right, root) space-separated, or EMPTY if empty.',
    inputFormat: 'Line 1: N. Line 2 (if N > 0): N tokens.',
    outputFormat: 'Space-separated postorder values, or EMPTY.',
    constraints: ['0 <= N <= 10^4'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.dfs-traversals', patternIds: ['tree-dfs'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split(); n=int(t[0])\nif n==0 or t[1]=="null": print("EMPTY"); raise SystemExit\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(t[1]); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(t[i]); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(t[i]); q.append(c.r)\n    i+=1\nout=[]\ndef dfs(u):\n    if not u: return\n    dfs(u.l); dfs(u.r); out.append(u.v)\ndfs(root); print(" ".join(out))\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N l,r;N(int v){this.v=v;}} static StringBuilder sb=new StringBuilder(); static void dfs(N u){if(u==null)return;dfs(u.l);dfs(u.r);if(sb.length()>0)sb.append(" ");sb.append(u.v);} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); if(n==0){System.out.println("EMPTY");return;} String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); if(t[0].equals("null")){System.out.println("EMPTY");return;} N root=new N(Integer.parseInt(t[0])); ArrayDeque<N> q=new ArrayDeque<>(); q.add(root); int i=1; while(!q.isEmpty()&&i<n){ N c=q.poll(); if(i<n&&!t[i].equals("null")){c.l=new N(Integer.parseInt(t[i]));q.add(c.l);} i++; if(i<n&&!t[i].equals("null")){c.r=new N(Integer.parseInt(t[i]));q.add(c.r);} i++; } dfs(root); System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{int v;N*l=nullptr,*r=nullptr;N(int x):v(x){}};\nbool f=true;\nvoid dfs(N*u){if(!u)return;dfs(u->l);dfs(u->r);cout<<(f?"":" ")<<u->v;f=false;}\nint main(){ int n; cin>>n; if(n==0){cout<<"EMPTY\\n";return 0;} vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; if(t[0]=="null"){cout<<"EMPTY\\n";return 0;} N*root=new N(stoi(t[0])); queue<N*> q; q.push(root); int i=1; while(!q.empty()&&i<n){N*c=q.front();q.pop();if(i<n&&t[i]!="null"){c->l=new N(stoi(t[i]));q.push(c->l);}i++;if(i<n&&t[i]!="null"){c->r=new N(stoi(t[i]));q.push(c->r);}i++;} dfs(root); cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{int v;struct N*l,*r;}N;\nint f=1; void dfs(N*u){if(!u)return;dfs(u->l);dfs(u->r);printf("%s%d",f?"":" ",u->v);f=0;}\nN* q[10005]; char tok[32];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; if(n==0){puts("EMPTY");return 0;} scanf("%31s",tok); if(strcmp(tok,"null")==0){puts("EMPTY");return 0;} N*root=calloc(1,sizeof(N)); root->v=atoi(tok); int h=0,tl=0; q[tl++]=root; int i=1; while(h<tl&&i<n){N*c=q[h++];if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));c->l->v=atoi(tok);q[tl++]=c->l;}i++;}if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));c->r->v=atoi(tok);q[tl++]=c->r;}i++;}} dfs(root); puts(""); return 0; }\n',
    },
    pairs: [['1','null','2','3'], [], ['1'], ['1','2','3'], ['4','2','6','1','3','5','7'], ['1','2','null','3'], ['1','null','2','null','3'], ['5','3','8','1','4'], ['-1','-2','-3'], ['10','5','15','null','7'], ['2','1','3'], ['1','2','3','4','5'], ['8','4','12','2','6','10','14'], ['7','null','8'], ['9','4','11']],
    makeCase: toks => { const root = buildTree(toks); if (!root) return { input: '0\n', output: 'EMPTY\n' }; const out = []; const dfs = u => { if (!u) return; dfs(u.left); dfs(u.right); out.push(u.val); }; dfs(root); return { input: `${toks.length}\n${toks.join(' ')}\n`, output: `${out.join(' ')}\n` }; },
    explanations: ['Postorder: 3 2 1.', 'Empty tree -> EMPTY.'],
  }),

  // 23. Trees & BST: Minimum Depth of Binary Tree
  buildIntSpec({
    slug: 'minimum-depth-of-binary-tree',
    title: 'Minimum Depth of Binary Tree',
    description: 'Given a binary tree in level-order tokens ("null" for missing nodes), find its minimum depth (number of nodes along the shortest path from root down to the nearest leaf node).',
    inputFormat: 'Line 1: N. Line 2 (if N > 0): N tokens.',
    outputFormat: 'Integer minimum depth.',
    constraints: ['0 <= N <= 10^4'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.height-depth', patternIds: ['tree-bfs'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split(); n=int(t[0])\nif n==0 or t[1]=="null": print(0); raise SystemExit\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(t[1]); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(t[i]); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(t[i]); q.append(c.r)\n    i+=1\ndef md(u):\n    if not u: return 0\n    if not u.l: return 1+md(u.r)\n    if not u.r: return 1+md(u.l)\n    return 1+min(md(u.l),md(u.r))\nprint(md(root))\n',
      java: 'import java.util.*; public class Solution { static class N{N l,r;} static int md(N u){if(u==null)return 0;if(u.l==null)return 1+md(u.r);if(u.r==null)return 1+md(u.l);return 1+Math.min(md(u.l),md(u.r));} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); if(n==0){System.out.println(0);return;} String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); if(t[0].equals("null")){System.out.println(0);return;} N root=new N(); ArrayDeque<N> q=new ArrayDeque<>(); q.add(root); int i=1; while(!q.isEmpty()&&i<n){N c=q.poll();if(i<n&&!t[i].equals("null")){c.l=new N();q.add(c.l);}i++;if(i<n&&!t[i].equals("null")){c.r=new N();q.add(c.r);}i++;} System.out.println(md(root)); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{N*l=nullptr,*r=nullptr;};\nint md(N*u){if(!u)return 0;if(!u->l)return 1+md(u->r);if(!u->r)return 1+md(u->l);return 1+min(md(u->l),md(u->r));}\nint main(){ int n; cin>>n; if(n==0){cout<<0<<"\\n";return 0;} vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; if(t[0]=="null"){cout<<0<<"\\n";return 0;} N*root=new N(); queue<N*> q; q.push(root); int i=1; while(!q.empty()&&i<n){N*c=q.front();q.pop();if(i<n&&t[i]!="null"){c->l=new N();q.push(c->l);}i++;if(i<n&&t[i]!="null"){c->r=new N();q.push(c->r);}i++;} cout<<md(root)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{struct N*l,*r;}N;\nint md(N*u){if(!u)return 0;if(!u->l)return 1+md(u->r);if(!u->r)return 1+md(u->l);int a=md(u->l),b=md(u->r);return 1+(a<b?a:b);}\nN* q[10005]; char tok[32];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; if(n==0){puts("0");return 0;} scanf("%31s",tok); if(strcmp(tok,"null")==0){puts("0");return 0;} N*root=calloc(1,sizeof(N)); int h=0,tl=0; q[tl++]=root; int i=1; while(h<tl&&i<n){N*c=q[h++];if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));q[tl++]=c->l;}i++;}if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));q[tl++]=c->r;}i++;}} printf("%d\\n",md(root)); return 0; }\n',
    },
    extraWrongSolutions: {
      python: [{ name: 'min_ignores_missing_child', code: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split(); n=int(t[0])\nif n==0 or t[1]=="null": print(0); raise SystemExit\nclass N:\n    def __init__(self,v): self.l=self.r=None\nroot=N(t[1]); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(t[i]); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(t[i]); q.append(c.r)\n    i+=1\ndef md(u): return 0 if not u else 1+min(md(u.l),md(u.r))\nprint(md(root))\n' }],
    },
    pairs: [['3','9','20','null','null','15','7'], ['2','null','3','null','4','null','5','null','6'], [], ['1'], ['1','2'], ['1','2','3'], ['1','2','3','4'], ['1','null','2','3'], ['1','2','null','3','null','4'], ['4','2','7','1','3','6','9'], ['1','2','3','null','null','4','5'], ['5','3','null','2'], ['10','20','30','40','null','null','50'], ['1','null','2'], ['8','4','12','2','6']],
    makeCase: toks => { const root = buildTree(toks); const md = u => (!u ? 0 : !u.left ? 1 + md(u.right) : !u.right ? 1 + md(u.left) : 1 + Math.min(md(u.left), md(u.right))); return { input: toks.length ? `${toks.length}\n${toks.join(' ')}\n` : '0\n', output: `${md(root)}\n` }; },
    explanations: ['Leaf 9 is at depth 2.', 'Skewed right chain has leaf at depth 5.'],
  }),

  // 24. Trees & BST: Same Tree
  buildIntSpec({
    slug: 'same-tree',
    title: 'Same Binary Tree',
    description: 'Given two binary trees P and Q in level-order tokens ("null" for missing nodes), print "true" if they are structurally identical with identical node values, else "false".',
    inputFormat: 'Line 1: N M. Line 2 (if N > 0): N tokens. Line 3 (if M > 0): M tokens.',
    outputFormat: 'true or false.',
    constraints: ['0 <= N, M <= 10^4'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.dfs-traversals', patternIds: ['tree-dfs'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split(); n,m=int(t[0]),int(t[1]); a=t[2:2+n]; b=t[2+n:2+n+m]\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\ndef build(tok):\n    if not tok or tok[0]=="null": return None\n    r=N(tok[0]); q=deque([r]); i=1\n    while q and i<len(tok):\n        c=q.popleft()\n        if i<len(tok) and tok[i]!="null": c.l=N(tok[i]); q.append(c.l)\n        i+=1\n        if i<len(tok) and tok[i]!="null": c.r=N(tok[i]); q.append(c.r)\n        i+=1\n    return r\ndef same(p,q):\n    if not p and not q: return True\n    if not p or not q or p.v!=q.v: return False\n    return same(p.l,q.l) and same(p.r,q.r)\nprint("true" if same(build(a),build(b)) else "false")\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N l,r;N(int v){this.v=v;}} static N build(String[] t){if(t.length==0||t[0].equals("null"))return null;N r=new N(Integer.parseInt(t[0]));ArrayDeque<N> q=new ArrayDeque<>();q.add(r);int i=1;while(!q.isEmpty()&&i<t.length){N c=q.poll();if(i<t.length&&!t[i].equals("null")){c.l=new N(Integer.parseInt(t[i]));q.add(c.l);}i++;if(i<t.length&&!t[i].equals("null")){c.r=new N(Integer.parseInt(t[i]));q.add(c.r);}i++;}return r;} static boolean same(N p,N q){if(p==null&&q==null)return true;if(p==null||q==null||p.v!=q.v)return false;return same(p.l,q.l)&&same(p.r,q.r);} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); String[] a=new String[n],b=new String[m]; for(int i=0;i<n;i++)a[i]=sc.next(); for(int i=0;i<m;i++)b[i]=sc.next(); System.out.println(same(build(a),build(b))?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{int v;N*l=nullptr,*r=nullptr;N(int x):v(x){}};\nN* build(const vector<string>&t){if(t.empty()||t[0]=="null")return nullptr;N*r=new N(stoi(t[0]));queue<N*> q;q.push(r);size_t i=1;while(!q.empty()&&i<t.size()){N*c=q.front();q.pop();if(i<t.size()&&t[i]!="null"){c->l=new N(stoi(t[i]));q.push(c->l);}i++;if(i<t.size()&&t[i]!="null"){c->r=new N(stoi(t[i]));q.push(c->r);}i++;}return r;}\nbool same(N*p,N*q){if(!p&&!q)return true;if(!p||!q||p->v!=q->v)return false;return same(p->l,q->l)&&same(p->r,q->r);}\nint main(){ int n,m; cin>>n>>m; vector<string> a(n),b(m); for(int i=0;i<n;i++)cin>>a[i]; for(int i=0;i<m;i++)cin>>b[i]; cout<<(same(build(a),build(b))?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{int v;struct N*l,*r;}N;\nN* q[10005]; char tok[32];\nN* build(int n){ if(n==0)return NULL; scanf("%31s",tok); if(strcmp(tok,"null")==0){for(int i=1;i<n;i++)scanf("%31s",tok);return NULL;} N*r=calloc(1,sizeof(N));r->v=atoi(tok);int h=0,tl=0;q[tl++]=r;int i=1;while(h<tl&&i<n){N*c=q[h++];if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));c->l->v=atoi(tok);q[tl++]=c->l;}i++;}if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));c->r->v=atoi(tok);q[tl++]=c->r;}i++;}}while(i<n){scanf("%31s",tok);i++;}return r; }\nint same(N*p,N*b){if(!p&&!b)return 1;if(!p||!b||p->v!=b->v)return 0;return same(p->l,b->l)&&same(p->r,b->r);}\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; N*p=build(n),*b=build(m); puts(same(p,b)?"true":"false"); return 0; }\n',
    },
    pairs: [
      [['1','2','3'], ['1','2','3']], [['1','2'], ['1','null','2']], [['1','2','1'], ['1','1','2']],
      [[], []], [[], ['1']], [['1'], ['1']], [['1'], ['2']], [['1','2','3','4'], ['1','2','3','4']],
      [['1','2','3','null','4'], ['1','2','3','4']], [['5','3','8'], ['5','3','8','null','null']],
      [['-1','-2'], ['-1','-2']], [['1','2','3'], ['1','2','4']], [['2','1','3'], ['2','1','3']],
      [['1','null','2','3'], ['1','null','2','3']], [['1','2'], ['1','2','null']],
    ],
    makeCase: ([a, b]) => {
      const same = (p, q) => (!p && !q) || (Boolean(p && q && p.val === q.val) && same(p.left, q.left) && same(p.right, q.right));
      const l1 = a.length ? `\n${a.join(' ')}` : '', l2 = b.length ? `\n${b.join(' ')}` : '';
      return { input: `${a.length} ${b.length}${l1}${l2}\n`, output: `${same(buildTree(a), buildTree(b)) ? 'true' : 'false'}\n` };
    },
    explanations: ['Both trees are identical.', 'Left child vs right child differs -> false.'],
  }),

  // 25. Trees & BST: Symmetric Tree
  buildIntSpec({
    slug: 'symmetric-tree',
    title: 'Symmetric Binary Tree',
    description: 'Given a binary tree in level-order tokens ("null" for missing nodes), print "true" if it is a mirror of itself around its root, else "false".',
    inputFormat: 'Line 1: N. Line 2 (if N > 0): N tokens.',
    outputFormat: 'true or false.',
    constraints: ['0 <= N <= 10^4'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.dfs-traversals', patternIds: ['tree-dfs'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split(); n=int(t[0])\nif n==0 or t[1]=="null": print("true"); raise SystemExit\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(t[1]); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(t[i]); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(t[i]); q.append(c.r)\n    i+=1\ndef mir(a,b):\n    if not a and not b: return True\n    if not a or not b or a.v!=b.v: return False\n    return mir(a.l,b.r) and mir(a.r,b.l)\nprint("true" if mir(root.l,root.r) else "false")\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N l,r;N(int v){this.v=v;}} static boolean mir(N a,N b){if(a==null&&b==null)return true;if(a==null||b==null||a.v!=b.v)return false;return mir(a.l,b.r)&&mir(a.r,b.l);} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); if(n==0){System.out.println("true");return;} String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); if(t[0].equals("null")){System.out.println("true");return;} N root=new N(Integer.parseInt(t[0])); ArrayDeque<N> q=new ArrayDeque<>(); q.add(root); int i=1; while(!q.isEmpty()&&i<n){N c=q.poll();if(i<n&&!t[i].equals("null")){c.l=new N(Integer.parseInt(t[i]));q.add(c.l);}i++;if(i<n&&!t[i].equals("null")){c.r=new N(Integer.parseInt(t[i]));q.add(c.r);}i++;} System.out.println(mir(root.l,root.r)?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{int v;N*l=nullptr,*r=nullptr;N(int x):v(x){}};\nbool mir(N*a,N*b){if(!a&&!b)return true;if(!a||!b||a->v!=b->v)return false;return mir(a->l,b->r)&&mir(a->r,b->l);}\nint main(){ int n; cin>>n; if(n==0){cout<<"true\\n";return 0;} vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; if(t[0]=="null"){cout<<"true\\n";return 0;} N*root=new N(stoi(t[0])); queue<N*> q; q.push(root); int i=1; while(!q.empty()&&i<n){N*c=q.front();q.pop();if(i<n&&t[i]!="null"){c->l=new N(stoi(t[i]));q.push(c->l);}i++;if(i<n&&t[i]!="null"){c->r=new N(stoi(t[i]));q.push(c->r);}i++;} cout<<(mir(root->l,root->r)?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{int v;struct N*l,*r;}N;\nint mir(N*a,N*b){if(!a&&!b)return 1;if(!a||!b||a->v!=b->v)return 0;return mir(a->l,b->r)&&mir(a->r,b->l);}\nN* q[10005]; char tok[32];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; if(n==0){puts("true");return 0;} scanf("%31s",tok); if(strcmp(tok,"null")==0){puts("true");return 0;} N*root=calloc(1,sizeof(N));root->v=atoi(tok);int h=0,tl=0;q[tl++]=root;int i=1;while(h<tl&&i<n){N*c=q[h++];if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));c->l->v=atoi(tok);q[tl++]=c->l;}i++;}if(i<n){scanf("%31s",tok);if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));c->r->v=atoi(tok);q[tl++]=c->r;}i++;}} puts(mir(root->l,root->r)?"true":"false"); return 0; }\n',
    },
    pairs: [['1','2','2','3','4','4','3'], ['1','2','2','null','3','null','3'], [], ['1'], ['1','2','2'], ['1','2','3'], ['1','2','2','3','null','null','3'], ['1','2','2','null','3','3','null'], ['1','2','2','3','4','3','4'], ['5','1','1','2','null','null','2'], ['1','2'], ['1','null','2'], ['0','-1','-1'], ['1','2','2','null','null','null','null'], ['7','5','5','1','2','2','1']],
    makeCase: toks => { const root = buildTree(toks); const mir = (a, b) => (!a && !b) || (Boolean(a && b && a.val === b.val) && mir(a.left, b.right) && mir(a.right, b.left)); return { input: toks.length ? `${toks.length}\n${toks.join(' ')}\n` : '0\n', output: `${(!root || mir(root.left, root.right)) ? 'true' : 'false'}\n` }; },
    explanations: ['Mirror subtrees around root.', 'Asymmetric right children -> false.'],
  }),
];

module.exports = { intermediateMissingReqBatch5 };
