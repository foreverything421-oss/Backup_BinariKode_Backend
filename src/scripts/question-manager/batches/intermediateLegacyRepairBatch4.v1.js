// Intermediate Legacy Repair Batch 4 (25 four-language DSA problems)
// Selected via batchTaskRunner.js select --level intermediate --limit 30
// Covers Stack/Queue, Monotonic Stack, Expression Evaluation, Greedy, Sliding Window, Prefix Sums, Heaps, Graphs.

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
  difficultyScore = 5, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice'], pool = 'public_practice',
  sourceType = 'master_curated',
  referenceSolutions, extraWrongSolutions, pairs, makeCase, explanations,
  hints = ['Verify O(N) or O(N log N) time complexity and 64-bit integer arithmetic.', 'Handle single-element, zero, and boundary cases.'],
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
    originReference: `batches/intermediateLegacyRepairBatch4.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateLegacyRepairBatch4.v1.js#${slug}`,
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

const intermediateLegacyRepairBatch4 = [
  // 1. 132 Pattern
  buildIntSpec({
    slug: '132-pattern',
    title: '132 Pattern in Array',
    description: 'Given an integer array nums of length N, print "true" if there exist indices i < j < k such that nums[i] < nums[k] < nums[j], else "false".',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', patternIds: ['monotonic-decreasing-stack'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; st=[]; third=-10**18\nfor x in reversed(a):\n    if x<third: print("true"); raise SystemExit\n    while st and st[-1]<x: third=st.pop()\n    st.append(x)\nprint("false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); long[] st=new long[n]; int top=0; long third=Long.MIN_VALUE; for(int i=n-1;i>=0;i--){ if(a[i]<third){System.out.println("true");return;} while(top>0&&st[top-1]<a[i])third=st[--top]; st[top++]=a[i]; } System.out.println("false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <climits>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n),st; for(int i=0;i<n;i++)cin>>a[i]; long long third=LLONG_MIN; for(int i=n-1;i>=0;i--){ if(a[i]<third){cout<<"true\\n";return 0;} while(!st.empty()&&st.back()<a[i]){third=st.back();st.pop_back();} st.push_back(a[i]); } cout<<"false\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <limits.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long*a=malloc(sizeof(long long)*n),*st=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); int top=0,ok=0; long long third=LLONG_MIN; for(int i=n-1;i>=0;i--){ if(a[i]<third){ok=1;break;} while(top>0&&st[top-1]<a[i])third=st[--top]; st[top++]=a[i]; } puts(ok?"true":"false"); free(a);free(st); return 0; }\n',
    },
    extraWrongSolutions: {
      python: [{ name: 'adjacent_only_132', code: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint("true" if any(a[i]<a[i+2]<a[i+1] for i in range(len(a)-2)) else "false")\n' }],
    },
    pairs: [[1,2,3,4], [3,1,4,2], [-1,3,2,0], [1,0,1,-4,-3], [3,5,0,3,4], [1], [1,2], [2,1,2], [1,3,2], [4,3,2,1], [-2,1,-1], [1,4,0,-1,-2,-3,-1,-2], [10,20,15], [5,5,5], [1,2,3,2]],
    makeCase: a => { const st = []; let third = -1e18, ok = false; for (let i = a.length - 1; i >= 0; i--) { if (a[i] < third) { ok = true; break; } while (st.length && st[st.length - 1] < a[i]) third = st.pop(); st.push(a[i]); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['Strictly increasing array has no 132 pattern.', '[1, 4, 2] forms a 132 pattern.'],
  }),

  // 2. Add Minimum Number of Rungs
  buildIntSpec({
    slug: 'add-minimum-number-of-rungs',
    title: 'Add Minimum Number of Rungs',
    description: 'Given strictly increasing ladder rung heights `rungs` and max step `dist` starting from height 0, find the minimum number of extra rungs needed to climb to the top.',
    inputFormat: 'Line 1: N dist. Line 2: N strictly increasing integers.',
    outputFormat: '64-bit integer extra rungs.',
    constraints: ['1 <= N <= 10^5', '1 <= dist, rungs[i] <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,dist=d[0],d[1]; prev=0; ans=0\nfor x in d[2:2+n]: ans+=(x-prev-1)//dist; prev=x\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long dist=sc.nextLong(),prev=0,ans=0; for(int i=0;i<n;i++){long x=sc.nextLong();ans+=(x-prev-1)/dist;prev=x;} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long dist,x,prev=0,ans=0; cin>>n>>dist; for(int i=0;i<n;i++){cin>>x;ans+=(x-prev-1)/dist;prev=x;} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; long long dist,x,prev=0,ans=0; if(scanf("%d %lld",&n,&dist)!=2)return 0; for(int i=0;i<n;i++){scanf("%lld",&x);ans+=(x-prev-1)/dist;prev=x;} printf("%lld\\n",ans); return 0; }\n',
    },
    pairs: [[[1,3,5,10],2], [[3,6,8,10],3], [[3,4,6,7],2], [[5],1], [[1000000000],1], [[2,4,6],2], [[1,2,3],1], [[4,8,12],4], [[1,10],3], [[10],5], [[10],10], [[3,10,17],3], [[2,10,20],4], [[1,5,9,13],2], [[6],2]],
    makeCase: ([a, d]) => { let prev = 0n, ans = 0n, D = BigInt(d); for (const x of a) { ans += (BigInt(x) - prev - 1n) / D; prev = BigInt(x); } return { input: `${a.length} ${d}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['Need 2 rungs at 7 and 9 between 5 and 10.', 'Every gap <= 3 -> 0 extra rungs.'],
  }),

  // 3. Ant on the Boundary
  buildIntSpec({
    slug: 'ant-on-the-boundary',
    title: 'Ant on the Boundary (Zero Prefix Sum Count)',
    description: 'An ant starts at 0 and moves according to non-zero steps nums[0..N-1]. Count how many times after a step the ant lands exactly back at position 0.',
    inputFormat: 'Line 1: N. Line 2: N non-zero integers.',
    outputFormat: 'Integer count.',
    constraints: ['1 <= N <= 10^5', '-10^5 <= nums[i] <= 10^5'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\ns=0; c=0\nfor x in d[1:1+d[0]]:\n    s+=x\n    if s==0: c+=1\nprint(c)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),c=0; long s=0; for(int i=0;i<n;i++){s+=sc.nextLong();if(s==0)c++;} System.out.println(c); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,c=0; long long x,s=0; cin>>n; for(int i=0;i<n;i++){cin>>x;s+=x;if(s==0)c++;} cout<<c<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n,c=0; long long x,s=0; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++){scanf("%lld",&x);s+=x;if(s==0)c++;} printf("%d\\n",c); return 0; }\n',
    },
    pairs: [[2,3,-5], [3,2,-3,-4], [1,-1,1,-1,1,-1], [5], [-5,5], [1,2,3], [-1,-2,3,4,-4], [10,-10,20,-20], [1,1,-2,2,-2], [100000,-100000], [-3,1,2], [4,-2,-2,1,-1], [7,-3,-4,5,-5], [2,2,2,-6], [1,-1]],
    makeCase: a => { let s = 0, c = 0; for (const x of a) { s += x; if (s === 0) c++; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${c}\n` }; },
    explanations: ['Lands at 0 after step 3.', 'Never lands back at 0 -> 0.'],
  }),

  // 4. Append Characters to String to Make Subsequence
  buildIntSpec({
    slug: 'append-characters-to-string-to-make-subsequence',
    title: 'Append Characters to Make Subsequence',
    description: 'Given lowercase strings S and T, find the minimum number of characters that must be appended to the end of S so that T becomes a subsequence of S.',
    inputFormat: 'Line 1: S. Line 2: T.',
    outputFormat: 'Integer count.',
    constraints: ['1 <= |S|, |T| <= 10^5'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['same-direction-pointers'],
    referenceSolutions: {
      python: 's=input().strip(); t=input().strip(); j=0\nfor c in s:\n    if j<len(t) and c==t[j]: j+=1\nprint(len(t)-j)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String s=sc.next(),t=sc.next(); int j=0; for(int i=0;i<s.length()&&j<t.length();i++)if(s.charAt(i)==t.charAt(j))j++; System.out.println(t.length()-j); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s,t; cin>>s>>t; size_t j=0; for(char c:s)if(j<t.size()&&c==t[j])j++; cout<<(t.size()-j)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[100005],t[100005];\nint main(void){ if(scanf("%100000s %100000s",s,t)!=2)return 0; int j=0,nt=strlen(t); for(int i=0;s[i]&&j<nt;i++)if(s[i]==t[j])j++; printf("%d\\n",nt-j); return 0; }\n',
    },
    pairs: [['coaching','coding'], ['abcde','a'], ['z','abcde'], ['a','a'], ['a','b'], ['abacaba','abc'], ['hello','world'], ['xyz','xxyyzz'], ['binarikode','code'], ['programming','prog'], ['aaa','aaaa'], ['abcdef','ace'], ['fedcba','abc'], ['ababab','bba'], ['test','testing']],
    makeCase: ([s, t]) => { let j = 0; for (const c of s) if (j < t.length && c === t[j]) j++; return { input: `${s}\n${t}\n`, output: `${t.length - j}\n` }; },
    explanations: ['"co" matched, append "ding" (4 chars).', '"a" already subsequence -> 0.'],
  }),

  // 5. Append K Integers With Minimal Sum
  buildIntSpec({
    slug: 'append-k-integers-with-minimal-sum',
    title: 'Append K Unique Positive Integers With Minimal Sum',
    description: 'Given a positive integer array nums of length N and integer K, append K distinct positive integers not present in nums so that the sum of the K appended integers is minimized. Print that minimal sum.',
    inputFormat: 'Line 1: N K. Line 2: N positive integers.',
    outputFormat: '64-bit integer minimal sum.',
    constraints: ['1 <= N <= 10^5', '1 <= nums[i], K <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['sorting-decisions'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; u=sorted(set(d[2:2+n])); ans=k*(k+1)//2; cur=k\nfor x in u:\n    if x<=cur: cur+=1; ans+=cur-x\n    else: break\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long k=sc.nextLong(); TreeSet<Long> s=new TreeSet<>(); for(int i=0;i<n;i++)s.add(sc.nextLong()); long ans=k*(k+1)/2,cur=k; for(long x:s){ if(x<=cur){cur++;ans+=cur-x;} else break; } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long k; cin>>n>>k; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); a.erase(unique(a.begin(),a.end()),a.end()); long long ans=k*(k+1)/2,cur=k; for(long long x:a){ if(x<=cur){cur++;ans+=cur-x;} else break; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){long long a=*(const long long*)x,b=*(const long long*)y;return(a>b)-(a<b);}\nint main(void){ int n; long long k; if(scanf("%d %lld",&n,&k)!=2)return 0; long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); long long ans=k*(k+1)/2,cur=k; for(int i=0;i<n;i++){ if(i>0&&a[i]==a[i-1])continue; if(a[i]<=cur){cur++;ans+=cur-a[i];} else break; } printf("%lld\\n",ans); free(a); return 0; }\n',
    },
    pairs: [
      [[1,4,25,10,25],2], [[5,6],6], [[1,2,3],3], [[1],1], [[2],1],
      [[1,1,1],2], [[10,20,30],5], [[1,2,4,5],2], [[3,4,5],2], [[1000000000],1000000],
      [[1,2,3,4,5],5], [[2,4,6],3], [[1,3,5,7],4], [[9,8,7],3], [[1,2,100],3],
    ],
    makeCase: ([arr, k]) => { const u = [...new Set(arr)].sort((a, b) => a - b); let cur = BigInt(k), ans = (cur * (cur + 1n)) / 2n; for (const x of u) { const bx = BigInt(x); if (bx <= cur) { cur++; ans += cur - bx; } else break; } return { input: `${arr.length} ${k}\n${arr.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['Append 2 and 3 -> sum 5.', 'Append 1,2,3,4,7,8 -> sum 25.'],
  }),

  // 6. Apple Redistribution into Boxes
  buildIntSpec({
    slug: 'apple-redistribution-into-boxes',
    title: 'Apple Redistribution into Boxes',
    description: 'Given N apple packs apple[0..N-1] and M boxes with capacities cap[0..M-1], find the minimum number of boxes needed to hold all apples (apples from one pack may be split).',
    inputFormat: 'Line 1: N M. Line 2: N integers (apple). Line 3: M integers (capacity).',
    outputFormat: 'Minimum integer boxes.',
    constraints: ['1 <= N, M <= 10^4', 'Sum(capacity) >= Sum(apple)'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.resource-allocation', patternIds: ['sorting-decisions'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; tot=sum(d[2:2+n]); cap=sorted(d[2+n:2+n+m],reverse=True); c=0\nfor x in cap:\n    tot-=x; c+=1\n    if tot<=0: break\nprint(c)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); long tot=0; for(int i=0;i<n;i++)tot+=sc.nextLong(); long[] cap=new long[m]; for(int i=0;i<m;i++)cap[i]=sc.nextLong(); Arrays.sort(cap); int c=0; for(int i=m-1;i>=0&&tot>0;i--){tot-=cap[i];c++;} System.out.println(c); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; long long tot=0,x; for(int i=0;i<n;i++){cin>>x;tot+=x;} vector<long long> cap(m); for(int i=0;i<m;i++)cin>>cap[i]; sort(cap.rbegin(),cap.rend()); int c=0; for(long long v:cap){tot-=v;c++;if(tot<=0)break;} cout<<c<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){long long a=*(const long long*)x,b=*(const long long*)y;return(b>a)-(b<a);}\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; long long tot=0,x; for(int i=0;i<n;i++){scanf("%lld",&x);tot+=x;} long long*cap=malloc(sizeof(long long)*m); for(int i=0;i<m;i++)scanf("%lld",&cap[i]); qsort(cap,m,sizeof(long long),cmp); int c=0; for(int i=0;i<m&&tot>0;i++){tot-=cap[i];c++;} printf("%d\\n",c); free(cap); return 0; }\n',
    },
    pairs: [
      [[1,3,2],[4,3,1,5,2]], [[5,5,5],[2,4,2,7]], [[1],[1]], [[10],[3,3,4]], [[2,2,2],[1,2,3,4]],
      [[100],[10,20,30,40]], [[1,1,1,1],[5]], [[5,5],[5,5]], [[3,7],[2,3,5]], [[1,2,3],[1,1,1,3]],
      [[8],[4,4,4]], [[10,20],[15,15]], [[1,2,3,4],[10]], [[6,6,6],[5,5,5,5]], [[9],[1,2,3,4]],
    ],
    makeCase: ([a, c]) => { let tot = a.reduce((s, x) => s + x, 0), cnt = 0; for (const v of [...c].sort((x, y) => y - x)) { tot -= v; cnt++; if (tot <= 0) break; } return { input: `${a.length} ${c.length}\n${a.join(' ')}\n${c.join(' ')}\n`, output: `${cnt}\n` }; },
    explanations: ['Boxes 5 and 4 hold 9 >= 6 apples -> 2 boxes.', 'Need all 4 boxes (sum 15).'],
  }),

  // 7. Apply Operations to Make All Array Elements Equal to Zero
  buildIntSpec({
    slug: 'apply-operations-to-make-all-array-elements-equal-to-zero',
    title: 'Zero Array via Length-K Subarray Decrements',
    description: 'Given a non-negative integer array nums of length N and integer K (1 <= K <= N), in one operation pick any contiguous subarray of length K and decrement every element by 1. Print "true" if all elements can become 0, else "false".',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= K <= N <= 10^5', '0 <= nums[i] <= 10^6'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]; diff=[0]*(n+1); cur=0\nfor i,x in enumerate(a):\n    cur+=diff[i]; need=x-cur\n    if need<0 or (need>0 and i+k>n): print("false"); raise SystemExit\n    if need>0: cur+=need; diff[i+k]-=need\nprint("true")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),k=sc.nextInt(); long[] diff=new long[n+1]; long cur=0; for(int i=0;i<n;i++){ cur+=diff[i]; long need=sc.nextLong()-cur; if(need<0||(need>0&&i+k>n)){System.out.println("false");return;} if(need>0){cur+=need;diff[i+k]-=need;} } System.out.println("true"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,k; cin>>n>>k; vector<long long> diff(n+1,0); long long cur=0,x; for(int i=0;i<n;i++){ cin>>x; cur+=diff[i]; long long need=x-cur; if(need<0||(need>0&&i+k>n)){cout<<"false\\n";return 0;} if(need>0){cur+=need;diff[i+k]-=need;} } cout<<"true\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,k; if(scanf("%d %d",&n,&k)!=2)return 0; long long*diff=calloc(n+1,sizeof(long long)); long long cur=0,x; int ok=1; for(int i=0;i<n;i++){ scanf("%lld",&x); if(!ok)continue; cur+=diff[i]; long long need=x-cur; if(need<0||(need>0&&i+k>n))ok=0; else if(need>0){cur+=need;diff[i+k]-=need;} } puts(ok?"true":"false"); free(diff); return 0; }\n',
    },
    pairs: [
      [[2,2,3,1,1,0],3], [[1,3,1,1],2], [[0,0,0],2], [[5],1], [[1,2,1],2],
      [[1,2,2],2], [[2,2,2],3], [[2,2,1],3], [[1,1,1,1],2], [[1,2,3,2,1],2],
      [[3,3,3],1], [[1,0,1],2], [[0,1,0],2], [[2,4,2],2], [[1,3,2],2],
    ],
    makeCase: ([a, k]) => { const n = a.length, diff = Array(n + 1).fill(0); let cur = 0, ok = true; for (let i = 0; i < n; i++) { cur += diff[i]; const need = a[i] - cur; if (need < 0 || (need > 0 && i + k > n)) { ok = false; break; } if (need > 0) { cur += need; diff[i + k] -= need; } } return { input: `${n} ${k}\n${a.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['4 operations of length 3 reduce array to all zeros.', 'Cannot eliminate remaining positive values -> false.'],
  }),

  // 8. Apply Operations to Maximize Frequency Score
  buildIntSpec({
    slug: 'apply-operations-to-maximize-frequency-score',
    title: 'Maximize Frequency Score Within K Increment/Decrement Ops',
    description: 'Given an integer array nums of length N and budget K, each operation increments or decrements an element by 1. Find the maximum frequency of any single value achievable using at most K operations.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Integer maximum frequency.',
    constraints: ['1 <= N <= 10^5', '0 <= K <= 10^14', '1 <= nums[i] <= 10^9'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.variable-window', patternIds: ['variable-window'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=sorted(d[2:2+n]); pref=[0]*(n+1)\nfor i,x in enumerate(a): pref[i+1]=pref[i]+x\nl=0; ans=1\nfor r in range(n):\n    while True:\n        m=(l+r)//2\n        cost=a[m]*(m-l)-(pref[m]-pref[l]) + (pref[r+1]-pref[m+1])-a[m]*(r-m)\n        if cost<=k: break\n        l+=1\n    ans=max(ans,r-l+1)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long k=sc.nextLong(); long[] a=new long[n],p=new long[n+1]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); Arrays.sort(a); for(int i=0;i<n;i++)p[i+1]=p[i]+a[i]; int l=0,ans=1; for(int r=0;r<n;r++){ while(true){ int m=(l+r)>>>1; long cost=a[m]*(m-l)-(p[m]-p[l])+(p[r+1]-p[m+1])-a[m]*(r-m); if(cost<=k)break; l++; } ans=Math.max(ans,r-l+1); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long k; cin>>n>>k; vector<long long> a(n),p(n+1,0); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); for(int i=0;i<n;i++)p[i+1]=p[i]+a[i]; int l=0,ans=1; for(int r=0;r<n;r++){ while(true){int m=(l+r)/2; long long cost=a[m]*(m-l)-(p[m]-p[l])+(p[r+1]-p[m+1])-a[m]*(r-m); if(cost<=k)break; l++;} ans=max(ans,r-l+1); } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){long long a=*(const long long*)x,b=*(const long long*)y;return(a>b)-(a<b);}\nint main(void){ int n; long long k; if(scanf("%d %lld",&n,&k)!=2)return 0; long long*a=malloc(sizeof(long long)*n),*p=calloc(n+1,sizeof(long long)); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); for(int i=0;i<n;i++)p[i+1]=p[i]+a[i]; int l=0,ans=1; for(int r=0;r<n;r++){ while(1){int m=(l+r)/2; long long cost=a[m]*(m-l)-(p[m]-p[l])+(p[r+1]-p[m+1])-a[m]*(r-m); if(cost<=k)break; l++;} if(r-l+1>ans)ans=r-l+1; } printf("%d\\n",ans); free(a);free(p); return 0; }\n',
    },
    pairs: [
      [[1,2,6,4],3], [[1,4,4,2,4],0], [[5],10], [[1,2,3,4,5],4], [[1,10,20],5],
      [[1,1,1,1],0], [[1,1000000000],999999999], [[1,1000000000],999999998],
      [[2,4,6,8,10],6], [[1,2,4,8,16],5], [[3,3,4,5],2], [[10,10,10,20],10],
      [[1,3,5,7,9],10], [[2,2,2],0], [[1,5,9,13],8],
    ],
    makeCase: ([arr, k]) => { const a = [...arr].sort((x, y) => x - y), p = [0n]; for (const x of a) p.push(p[p.length - 1] + BigInt(x)); let l = 0, ans = 1; const K = BigInt(k); for (let r = 0; r < a.length; r++) { while (true) { const m = Math.floor((l + r) / 2), bm = BigInt(a[m]); const cost = bm * BigInt(m - l) - (p[m] - p[l]) + (p[r + 1] - p[m + 1]) - bm * BigInt(r - m); if (cost <= K) break; l++; } ans = Math.max(ans, r - l + 1); } return { input: `${arr.length} ${k}\n${arr.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['Equalize [1,2,4] to 2 using 3 ops -> frequency 3.', 'Already three 4s with 0 ops -> 3.'],
  }),

  // 9. Array Nesting
  buildIntSpec({
    slug: 'array-nesting',
    title: 'Longest Cycle in Permutation (Array Nesting)',
    description: 'Given a permutation nums of [0..N-1], find the length of the longest cycle k -> nums[k] -> nums[nums[k]] -> ...',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Integer longest cycle length.',
    constraints: ['1 <= N <= 10^5'],
    primaryTopicId: 'graphs', subtopicId: 'graphs.dfs', patternIds: ['cycle-detection'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; vis=[False]*len(a); ans=0\nfor i in range(len(a)):\n    c=0\n    while not vis[i]: vis[i]=True; i=a[i]; c+=1\n    ans=max(ans,c)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); boolean[] v=new boolean[n]; int ans=0; for(int i=0;i<n;i++){int c=0,u=i;while(!v[u]){v[u]=true;u=a[u];c++;}ans=Math.max(ans,c);} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; vector<bool> v(n,false); int ans=0; for(int i=0;i<n;i++){int c=0,u=i;while(!v[u]){v[u]=true;u=a[u];c++;}ans=max(ans,c);} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n),*v=calloc(n,sizeof(int)); for(int i=0;i<n;i++)scanf("%d",&a[i]); int ans=0; for(int i=0;i<n;i++){int c=0,u=i;while(!v[u]){v[u]=1;u=a[u];c++;}if(c>ans)ans=c;} printf("%d\\n",ans); free(a);free(v); return 0; }\n',
    },
    pairs: [[5,4,0,3,1,6,2], [0,1,2], [0], [1,0], [1,2,3,4,0], [2,0,1], [3,2,1,0], [1,0,3,2], [4,3,2,1,0], [1,2,0,4,5,3], [0,2,1,4,3], [2,3,4,5,0,1], [1,2,3,0,5,4], [0,1,2,3,4,5], [5,0,1,2,3,4]],
    makeCase: a => { const v = Array(a.length).fill(false); let ans = 0; for (let i = 0; i < a.length; i++) { let c = 0, u = i; while (!v[u]) { v[u] = true; u = a[u]; c++; } ans = Math.max(ans, c); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['Cycle {5,6,2,0} has length 4.', 'All self-loops -> 1.'],
  }),

  // 10. Array of Doubled Pairs
  buildIntSpec({
    slug: 'array-of-doubled-pairs',
    title: 'Array of Doubled Pairs',
    description: 'Given an integer array of even length N, print "true" if it can be reordered so that arr[2*i + 1] == 2 * arr[2*i] for all 0 <= i < N/2, else "false".',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['2 <= N <= 3*10^4', 'N is even', '-10^5 <= arr[i] <= 10^5'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.resource-allocation', patternIds: ['frequency-map'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]])\nfor x in sorted(c,key=abs):\n    if c[x]>c[2*x]: print("false"); raise SystemExit\n    c[2*x]-=c[x]\nprint("true")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); Map<Integer,Integer> c=new HashMap<>(); for(int i=0;i<n;i++){int x=sc.nextInt();c.put(x,c.getOrDefault(x,0)+1);} List<Integer> ks=new ArrayList<>(c.keySet()); ks.sort(Comparator.comparingInt(Math::abs)); for(int x:ks){ int cx=c.get(x); if(cx==0)continue; int c2=c.getOrDefault(2*x,0); if(cx>c2){System.out.println("false");return;} c.put(2*x,c2-cx); } System.out.println("true"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\n#include <cmath>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n; unordered_map<int,int> c; for(int i=0;i<n;i++){cin>>x;c[x]++;} vector<int> ks; for(auto&[k,v]:c)ks.push_back(k); sort(ks.begin(),ks.end(),[](int a,int b){return abs(a)<abs(b);}); for(int k:ks){ if(c[k]==0)continue; if(c[k]>c[2*k]){cout<<"false\\n";return 0;} c[2*k]-=c[k]; } cout<<"true\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v,c;}E;\nint cmp(const void*x,const void*y){int a=*(const int*)x,b=*(const int*)y;int aa=a<0?-a:a,bb=b<0?-b:b;if(aa!=bb)return aa-bb;return a-b;}\nint bsearch_e(E*e,int m,int v){int l=0,r=m-1;while(l<=r){int mid=(l+r)/2;if(e[mid].v==v)return mid;int am=e[mid].v<0?-e[mid].v:e[mid].v,av=v<0?-v:v;if(am<av||(am==av&&e[mid].v<v))l=mid+1;else r=mid-1;}return -1;}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); E*e=malloc(sizeof(E)*n); int m=0; for(int i=0;i<n;){int j=i;while(j<n&&a[j]==a[i])j++;e[m].v=a[i];e[m++].c=j-i;i=j;} int ok=1; for(int i=0;i<m;i++){if(e[i].c==0)continue; if(e[i].v==0){if(e[i].c%2){ok=0;break;}e[i].c=0;continue;} int idx=bsearch_e(e,m,2*e[i].v); if(idx<0||e[i].c>e[idx].c){ok=0;break;} e[idx].c-=e[i].c;} puts(ok?"true":"false"); free(a);free(e); return 0; }\n',
    },
    pairs: [
      [3,1,3,6], [2,1,2,6], [4,-2,2,-4], [0,0], [0,1], [2,4,0,0], [1,2,4,8], [1,2,4,16],
      [-2,-4,-8,-16], [2,1,2,1,1,1,2,2], [-5,-2], [0,0,0,0], [3,6,6,12], [1,2,2,4], [1,3],
    ],
    makeCase: arr => { const c = new Map(); for (const x of arr) c.set(x, (c.get(x) || 0) + 1); const ks = [...c.keys()].sort((a, b) => Math.abs(a) - Math.abs(b)); let ok = true; for (const x of ks) { const cx = c.get(x); if (!cx) continue; if (x === 0) { if (cx % 2) { ok = false; break; } c.set(0, 0); continue; } const c2 = c.get(2 * x) || 0; if (cx > c2) { ok = false; break; } c.set(2 * x, c2 - cx); } return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['Cannot pair [3,1,3,6].', 'Pairs (-2,-4) and (2,4) work.'],
  }),

  // 11. Array Partition
  buildIntSpec({
    slug: 'array-partition',
    title: 'Array Partition (Maximize Sum of Pair Minimums)',
    description: 'Given 2N integers, group them into N pairs (a_i, b_i) to maximize the sum of min(a_i, b_i) over all N pairs.',
    inputFormat: 'Line 1: 2N. Line 2: 2N integers.',
    outputFormat: '64-bit integer maximum sum.',
    constraints: ['2 <= 2N <= 10^5', '2N is even', '-10^4 <= nums[i] <= 10^4'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['sorting-decisions'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(sum(sorted(d[1:1+d[0]])[::2]))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Arrays.sort(a); long s=0; for(int i=0;i<n;i+=2)s+=a[i]; System.out.println(s); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); long long s=0; for(int i=0;i<n;i+=2)s+=a[i]; cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){return *(const int*)x-*(const int*)y;}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); long long s=0; for(int i=0;i<n;i+=2)s+=a[i]; printf("%lld\\n",s); free(a); return 0; }\n',
    },
    pairs: [[1,4,3,2], [6,2,6,5,1,2], [1,1], [-5,-1,0,5], [10,20], [-10,-20,-30,-40], [0,0,0,0], [1,2,3,4,5,6], [100,1], [7,7,7,7], [-1,1], [3,1,4,1,5,9], [2,2,4,4], [-10000,10000], [9,8,7,6]],
    makeCase: arr => { const a = [...arr].sort((x, y) => x - y); let s = 0; for (let i = 0; i < a.length; i += 2) s += a[i]; return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${s}\n` }; },
    explanations: ['Pair (1,2) and (3,4) -> 1 + 3 = 4.', 'Pairs (1,2),(2,5),(6,6) -> 9.'],
  }),

  // 12. Backspace String Compare
  buildIntSpec({
    slug: 'backspace-string-compare',
    title: 'Backspace String Compare',
    description: 'Given two strings S and T where `#` means backspace, print "true" if both produce the exact same final text, else "false".',
    inputFormat: 'Line 1: S. Line 2: T.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |S|, |T| <= 10^4'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.stack', patternIds: ['opposite-pointers'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 'def build(s):\n    st=[]\n    for c in s:\n        if c=="#":\n            if st: st.pop()\n        else: st.append(c)\n    return st\nprint("true" if build(input().strip())==build(input().strip()) else "false")\n',
      java: 'import java.util.*; public class Solution { static String build(String s){ StringBuilder sb=new StringBuilder(); for(char c:s.toCharArray()){if(c==\'#\'){if(sb.length()>0)sb.deleteCharAt(sb.length()-1);}else sb.append(c);} return sb.toString(); } public static void main(String[] args){ Scanner sc=new Scanner(System.in); System.out.println(build(sc.next()).equals(build(sc.next()))?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nstring build(const string&s){string o;for(char c:s){if(c==\'#\'){if(!o.empty())o.pop_back();}else o.push_back(c);}return o;}\nint main(){ string s,t; cin>>s>>t; cout<<(build(s)==build(t)?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nvoid build(const char*s,char*o){int k=0;for(int i=0;s[i];i++){if(s[i]==\'#\'){if(k>0)k--;}else o[k++]=s[i];}o[k]=0;}\nchar s[10005],t[10005],a[10005],b[10005];\nint main(void){ if(scanf("%10000s %10000s",s,t)!=2)return 0; build(s,a);build(t,b); puts(strcmp(a,b)==0?"true":"false"); return 0; }\n',
    },
    pairs: [['ab#c','ad#c'], ['ab##','c#d#'], ['a#c','b'], ['a##c','#a#c'], ['#','##'], ['abc','abc'], ['a#','b#'], ['xywrrmp','xywrrmu#p'], ['bxj##tw','bxo#j##tw'], ['bxj##tw','bxj###tw'], ['abc#','ab'], ['###a','a'], ['a###b','b'], ['ab#','a#b'], ['z#z#','a#']],
    makeCase: ([s, t]) => { const b = str => { const st = []; for (const c of str) if (c === '#') st.pop(); else st.push(c); return st.join(''); }; return { input: `${s}\n${t}\n`, output: `${b(s) === b(t) ? 'true' : 'false'}\n` }; },
    explanations: ['Both become "ac".', 'Both become empty string "".'],
  }),

  // 13. Basic Calculator
  buildIntSpec({
    slug: 'basic-calculator',
    title: 'Basic Calculator (+, -, Parentheses)',
    description: 'Given a valid arithmetic expression line containing integers, `+`, `-`, `(`, `)`, and spaces (including unary minus), evaluate and print its 64-bit integer value.',
    inputFormat: 'Single line arithmetic expression.',
    outputFormat: '64-bit integer result.',
    constraints: ['1 <= expression length <= 10^4'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.expression-evaluation', patternIds: ['expression-parsing'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 's=input().strip(); res=num=0; sg=1; st=[]\nfor c in s:\n    if c.isdigit(): num=num*10+int(c)\n    elif c in "+-": res+=sg*num; num=0; sg=1 if c=="+" else -1\n    elif c=="(": st.append((res,sg)); res=0; sg=1\n    elif c==")": res+=sg*num; num=0; ps,psg=st.pop(); res=ps+psg*res\nprint(res+sg*num)\n',
      java: 'import java.io.*; import java.util.*; public class Solution { public static void main(String[] args) throws Exception { String s=new BufferedReader(new InputStreamReader(System.in)).readLine(); Deque<Long> st=new ArrayDeque<>(); long res=0,num=0,sg=1; for(int i=0;i<s.length();i++){ char c=s.charAt(i); if(Character.isDigit(c))num=num*10+(c-\'0\'); else if(c==\'+\'||c==\'-\'){res+=sg*num;num=0;sg=c==\'+\'?1:-1;} else if(c==\'(\'){st.push(res);st.push(sg);res=0;sg=1;} else if(c==\')\'){res+=sg*num;num=0;res=res*st.pop()+st.pop();} } System.out.println(res+sg*num); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\n#include <cctype>\nusing namespace std;\nint main(){ string s; getline(cin,s); vector<long long> st; long long res=0,num=0,sg=1; for(char c:s){ if(isdigit((unsigned char)c))num=num*10+(c-\'0\'); else if(c==\'+\'||c==\'-\'){res+=sg*num;num=0;sg=c==\'+\'?1:-1;} else if(c==\'(\'){st.push_back(res);st.push_back(sg);res=0;sg=1;} else if(c==\')\'){res+=sg*num;num=0;long long psg=st.back();st.pop_back();long long pr=st.back();st.pop_back();res=pr+psg*res;} } cout<<(res+sg*num)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <ctype.h>\nchar s[10005]; long long st[10005];\nint main(void){ if(!fgets(s,sizeof(s),stdin))return 0; int top=0; long long res=0,num=0,sg=1; for(int i=0;s[i];i++){ char c=s[i]; if(isdigit((unsigned char)c))num=num*10+(c-\'0\'); else if(c==\'+\'||c==\'-\'){res+=sg*num;num=0;sg=c==\'+\'?1:-1;} else if(c==\'(\'){st[top++]=res;st[top++]=sg;res=0;sg=1;} else if(c==\')\'){res+=sg*num;num=0;long long psg=st[--top],pr=st[--top];res=pr+psg*res;} } printf("%lld\\n",res+sg*num); return 0; }\n',
    },
    pairs: ['1 + 1', ' 2-1 + 2 ', '(1+(4+5+2)-3)+(6+8)', '-(2 + 3)', '- (3 + (4 + 5))', '2147483647', '0', '1-(     -2)', '((1+2)-(3-4))', '10-20+30-40', '-(1-(2-3))', '100 + (200 - (50 + 25))', '(((42)))', '1+2+3+4+5', '5-(4-(3-(2-1)))'],
    makeCase: expr => { let res = 0, num = 0, sg = 1; const st = []; for (const c of expr) { if (c >= '0' && c <= '9') num = num * 10 + Number(c); else if (c === '+' || c === '-') { res += sg * num; num = 0; sg = c === '+' ? 1 : -1; } else if (c === '(') { st.push([res, sg]); res = 0; sg = 1; } else if (c === ')') { res += sg * num; num = 0; const [pr, psg] = st.pop(); res = pr + psg * res; } } return { input: `${expr}\n`, output: `${res + sg * num}\n` }; },
    explanations: ['1 + 1 = 2.', '2 - 1 + 2 = 3.'],
  }),

  // 14. Basic Calculator II
  buildIntSpec({
    slug: 'basic-calculator-ii',
    title: 'Basic Calculator II (+, -, *, /)',
    description: 'Given a valid arithmetic expression line containing non-negative integers, `+`, `-`, `*`, `/`, and spaces (integer division truncating toward zero), evaluate and print the integer result.',
    inputFormat: 'Single line arithmetic expression.',
    outputFormat: '64-bit integer result.',
    constraints: ['1 <= expression length <= 10^4'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.expression-evaluation', patternIds: ['expression-parsing'],
    referenceSolutions: {
      python: 's=input().strip()+"+"; st=[]; num=0; op="+"\nfor c in s:\n    if c==" ": continue\n    if c.isdigit(): num=num*10+int(c)\n    else:\n        if op=="+": st.append(num)\n        elif op=="-": st.append(-num)\n        elif op=="*": st.append(st.pop()*num)\n        elif op=="/": st.append(int(st.pop()/num))\n        op=c; num=0\nprint(sum(st))\n',
      java: 'import java.io.*; import java.util.*; public class Solution { public static void main(String[] args) throws Exception { String s=new BufferedReader(new InputStreamReader(System.in)).readLine()+"+"; Deque<Long> st=new ArrayDeque<>(); long num=0; char op=\'+\'; for(int i=0;i<s.length();i++){ char c=s.charAt(i); if(c==\' \')continue; if(Character.isDigit(c))num=num*10+(c-\'0\'); else{ if(op==\'+\')st.push(num); else if(op==\'-\')st.push(-num); else if(op==\'*\')st.push(st.pop()*num); else if(op==\'/\')st.push(st.pop()/num); op=c; num=0; } } long ans=0; for(long x:st)ans+=x; System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\n#include <cctype>\nusing namespace std;\nint main(){ string s; getline(cin,s); s+=\'+\'; vector<long long> st; long long num=0; char op=\'+\'; for(char c:s){ if(c==\' \')continue; if(isdigit((unsigned char)c))num=num*10+(c-\'0\'); else{ if(op==\'+\')st.push_back(num); else if(op==\'-\')st.push_back(-num); else if(op==\'*\')st.back()*=num; else if(op==\'/\')st.back()/=num; op=c; num=0; } } long long ans=0; for(long long x:st)ans+=x; cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <ctype.h>\n#include <string.h>\nchar s[10005]; long long st[10005];\nint main(void){ if(!fgets(s,sizeof(s),stdin))return 0; int top=0; long long num=0; char op=\'+\'; for(int i=0;;i++){ char c=s[i]; if(c==\' \'||c==\'\\r\'||c==\'\\n\')continue; if(isdigit((unsigned char)c))num=num*10+(c-\'0\'); else{ if(op==\'+\')st[top++]=num; else if(op==\'-\')st[top++]=-num; else if(op==\'*\')st[top-1]*=num; else if(op==\'/\')st[top-1]/=num; if(!c)break; op=c; num=0; } } long long ans=0; for(int i=0;i<top;i++)ans+=st[i]; printf("%lld\\n",ans); return 0; }\n',
    },
    pairs: ['3+2*2', ' 3/2 ', ' 3+5 / 2 ', '0-2147483647', '14-3/2', '10*20*30', '100/3/2', '1-2*3+4/2', '42', '1 + 2 * 3 - 4 / 2', '7/3', '1000*1000', '9-10/3', '2*3*4-5', '8/2*4'],
    makeCase: expr => { const st = []; let num = 0, op = '+'; for (const c of expr + '+') { if (c === ' ') continue; if (c >= '0' && c <= '9') num = num * 10 + Number(c); else { if (op === '+') st.push(num); else if (op === '-') st.push(-num); else if (op === '*') st.push(st.pop() * num); else if (op === '/') st.push(Math.trunc(st.pop() / num)); op = c; num = 0; } } return { input: `${expr}\n`, output: `${st.reduce((a, b) => a + b, 0)}\n` }; },
    explanations: ['3 + 4 = 7.', 'Integer division 3/2 = 1.'],
  }),

  // 15. Basic Calculator III
  buildIntSpec({
    slug: 'basic-calculator-iii',
    title: 'Basic Calculator III (+, -, *, /, Parentheses)',
    description: 'Given a valid arithmetic expression line containing non-negative integers, `+`, `-`, `*`, `/`, `(`, `)`, and spaces (truncating division toward zero), evaluate and print the integer result.',
    inputFormat: 'Single line arithmetic expression.',
    outputFormat: '64-bit integer result.',
    constraints: ['1 <= expression length <= 10^4'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.expression-evaluation', patternIds: ['expression-parsing'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 's=input().strip()\ndef ev(it):\n    st=[]; num=0; op="+"\n    for c in it:\n        if c==" ": continue\n        if c.isdigit(): num=num*10+int(c)\n        elif c=="(": num=ev(it)\n        else:\n            if op=="+": st.append(num)\n            elif op=="-": st.append(-num)\n            elif op=="*": st.append(st.pop()*num)\n            elif op=="/": st.append(int(st.pop()/num))\n            if c==")": return sum(st)\n            op=c; num=0\n    if op=="+": st.append(num)\n    elif op=="-": st.append(-num)\n    elif op=="*": st.append(st.pop()*num)\n    elif op=="/": st.append(int(st.pop()/num))\n    return sum(st)\nprint(ev(iter(s)))\n',
      java: 'import java.io.*; import java.util.*; public class Solution { static int idx=0; static String s; static long ev(){ Deque<Long> st=new ArrayDeque<>(); long num=0; char op=\'+\'; while(idx<s.length()){ char c=s.charAt(idx++); if(c==\' \')continue; if(Character.isDigit(c))num=num*10+(c-\'0\'); else if(c==\'(\')num=ev(); else{ apply(st,op,num); if(c==\')\')break; op=c; num=0; } if(idx==s.length())apply(st,op,num); } if(idx==s.length()&&st.isEmpty())apply(st,op,num); long ans=0; for(long x:st)ans+=x; return ans; } static void apply(Deque<Long> st,char op,long num){ if(op==\'+\')st.push(num); else if(op==\'-\')st.push(-num); else if(op==\'*\')st.push(st.pop()*num); else if(op==\'/\')st.push(st.pop()/num); } public static void main(String[] args) throws Exception { s=new BufferedReader(new InputStreamReader(System.in)).readLine()+"+"; System.out.println(ev()); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\n#include <cctype>\nusing namespace std;\nlong long ev(const string&s,size_t&i){ vector<long long> st; long long num=0; char op=\'+\'; while(i<s.size()){ char c=s[i++]; if(c==\' \')continue; if(isdigit((unsigned char)c))num=num*10+(c-\'0\'); else if(c==\'(\')num=ev(s,i); else{ if(op==\'+\')st.push_back(num); else if(op==\'-\')st.push_back(-num); else if(op==\'*\')st.back()*=num; else if(op==\'/\')st.back()/=num; if(c==\')\')break; op=c; num=0; } } long long ans=0; for(long long x:st)ans+=x; return ans; }\nint main(){ string s; getline(cin,s); s+=\'+\'; size_t i=0; cout<<ev(s,i)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <ctype.h>\n#include <string.h>\nchar s[10005]; int idx=0;\nlong long ev(void){ long long st[1024]; int top=0; long long num=0; char op=\'+\'; while(s[idx]){ char c=s[idx++]; if(c==\' \'||c==\'\\r\'||c==\'\\n\')continue; if(isdigit((unsigned char)c))num=num*10+(c-\'0\'); else if(c==\'(\')num=ev(); else{ if(op==\'+\')st[top++]=num; else if(op==\'-\')st[top++]=-num; else if(op==\'*\')st[top-1]*=num; else if(op==\'/\')st[top-1]/=num; if(c==\')\')break; op=c; num=0; } } long long ans=0; for(int i=0;i<top;i++)ans+=st[i]; return ans; }\nint main(void){ if(!fgets(s,sizeof(s),stdin))return 0; int len=strlen(s); while(len>0&&(s[len-1]==\'\\n\'||s[len-1]==\'\\r\'))s[--len]=0; s[len++]=\'+\'; s[len]=0; printf("%lld\\n",ev()); return 0; }\n',
    },
    pairs: ['1+1', '6-4/2', '2*(5+5*2)/3+(6/2+8)', '(2+6*3+5-(3*14/7+2)*5)+3', '0', '((2+3)*4)', '10/(2+3)', '100*(2+3)-50/5', '7-(3*2+1)', '((1+2)*(3+4))', '5*2/(1+1)', '1+2*(3+4*(5-2))', '9/2*(1+1)', '8*(2-5)', '(0-10)/3'],
    makeCase: expr => { const s = expr + '+'; let i = 0; const ev = () => { const st = []; let num = 0, op = '+'; while (i < s.length) { const c = s[i++]; if (c === ' ') continue; if (c >= '0' && c <= '9') num = num * 10 + Number(c); else if (c === '(') num = ev(); else { if (op === '+') st.push(num); else if (op === '-') st.push(-num); else if (op === '*') st.push(st.pop() * num); else if (op === '/') st.push(Math.trunc(st.pop() / num)); if (c === ')') break; op = c; num = 0; } } return st.reduce((a, b) => a + b, 0); }; return { input: `${expr}\n`, output: `${ev()}\n` }; },
    explanations: ['1 + 1 = 2.', '6 - 2 = 4.'],
  }),

  // 16. Beautiful Towers II
  buildIntSpec({
    slug: 'beautiful-towers-ii',
    title: 'Beautiful Towers II (Mountain Height Sum)',
    description: 'Given maxHeights[0..N-1], choose heights 1 <= h[i] <= maxHeights[i] forming a mountain (non-decreasing up to some peak, non-increasing after) maximizing the sum of heights.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: '64-bit integer maximum sum.',
    constraints: ['1 <= N <= 10^5', '1 <= maxHeights[i] <= 10^9'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', patternIds: ['monotonic-increasing-stack', 'prefix-suffix'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a)\ndef pass_arr(arr):\n    st=[]; res=[0]*n; cur=0\n    for i,x in enumerate(arr):\n        cnt=1\n        while st and st[-1][0]>=x: v,c=st.pop(); cur-=v*c; cnt+=c\n        st.append((x,cnt)); cur+=x*cnt; res[i]=cur\n    return res\nL=pass_arr(a); R=pass_arr(a[::-1])[::-1]\nprint(max(L[i]+R[i]-a[i] for i in range(n)))\n',
      java: 'import java.util.*; public class Solution { static long[] side(long[] a){ int n=a.length; long[] res=new long[n]; long[] v=new long[n]; int[] c=new int[n]; int top=0; long cur=0; for(int i=0;i<n;i++){ int cnt=1; while(top>0&&v[top-1]>=a[i]){cur-=v[top-1]*c[top-1];cnt+=c[top-1];top--;} v[top]=a[i];c[top++]=cnt;cur+=a[i]*cnt;res[i]=cur; } return res; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n],ra=new long[n]; for(int i=0;i<n;i++){a[i]=sc.nextLong();ra[n-1-i]=a[i];} long[] L=side(a),R=side(ra); long ans=0; for(int i=0;i<n;i++)ans=Math.max(ans,L[i]+R[n-1-i]-a[i]); System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvector<long long> side(const vector<long long>&a){ int n=a.size(); vector<long long> res(n); vector<pair<long long,long long>> st; long long cur=0; for(int i=0;i<n;i++){ long long cnt=1; while(!st.empty()&&st.back().first>=a[i]){cur-=st.back().first*st.back().second;cnt+=st.back().second;st.pop_back();} st.push_back({a[i],cnt}); cur+=a[i]*cnt; res[i]=cur; } return res; }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; auto L=side(a); vector<long long> ra(a.rbegin(),a.rend()); auto R=side(ra); long long ans=0; for(int i=0;i<n;i++)ans=max(ans,L[i]+R[n-1-i]-a[i]); cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nvoid side(long long*a,long long*res,int n){ long long*v=malloc(sizeof(long long)*n); long long*c=malloc(sizeof(long long)*n); int top=0; long long cur=0; for(int i=0;i<n;i++){long long cnt=1;while(top>0&&v[top-1]>=a[i]){cur-=v[top-1]*c[top-1];cnt+=c[top-1];top--;}v[top]=a[i];c[top++]=cnt;cur+=a[i]*cnt;res[i]=cur;} free(v);free(c); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long*a=malloc(sizeof(long long)*n),*ra=malloc(sizeof(long long)*n),*L=malloc(sizeof(long long)*n),*R=malloc(sizeof(long long)*n); for(int i=0;i<n;i++){scanf("%lld",&a[i]);ra[n-1-i]=a[i];} side(a,L,n); side(ra,R,n); long long ans=0; for(int i=0;i<n;i++){long long s=L[i]+R[n-1-i]-a[i];if(s>ans)ans=s;} printf("%lld\\n",ans); free(a);free(ra);free(L);free(R); return 0; }\n',
    },
    pairs: [[5,3,4,1,1], [6,5,3,9,2,7], [3,2,5,5,2,3], [1], [5,5,5], [1,2,3,4], [4,3,2,1], [1000000000,1000000000], [1,10,1], [10,1,10], [2,4,6,4,2], [5,2,4,4], [1,2,1,2,1], [9,1,9,1,9], [3,6,3,6]],
    makeCase: a => { const n = a.length; const side = arr => { const st = [], res = Array(n); let cur = 0n; for (let i = 0; i < n; i++) { const x = BigInt(arr[i]); let cnt = 1n; while (st.length && st[st.length - 1][0] >= x) { const [v, c] = st.pop(); cur -= v * c; cnt += c; } st.push([x, cnt]); cur += x * cnt; res[i] = cur; } return res; }; const L = side(a), R = side([...a].reverse()).reverse(); let ans = 0n; for (let i = 0; i < n; i++) { const s = L[i] + R[i] - BigInt(a[i]); if (s > ans) ans = s; } return { input: `${n}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['[5,3,3,1,1] has sum 13.', '[3,3,3,9,2,2] has sum 22.'],
  }),

  // 17. Binary Subarrays With Sum
  buildIntSpec({
    slug: 'binary-subarrays-with-sum',
    title: 'Binary Subarrays With Sum Goal',
    description: 'Given a binary array nums of length N and non-negative integer goal, count the number of non-empty subarrays whose sum equals goal.',
    inputFormat: 'Line 1: N goal. Line 2: N binary integers.',
    outputFormat: '64-bit integer count.',
    constraints: ['1 <= N <= 10^5', '0 <= goal <= N'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.variable-window', patternIds: ['variable-window'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,g=d[0],d[1]; a=d[2:2+n]\ndef atMost(k):\n    if k<0: return 0\n    l=s=ans=0\n    for r,x in enumerate(a):\n        s+=x\n        while s>k: s-=a[l]; l+=1\n        ans+=r-l+1\n    return ans\nprint(atMost(g)-atMost(g-1))\n',
      java: 'import java.util.*; public class Solution { static long atMost(int[] a,int k){ if(k<0)return 0; int l=0,s=0; long ans=0; for(int r=0;r<a.length;r++){s+=a[r];while(s>k)s-=a[l++];ans+=r-l+1;} return ans; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),g=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); System.out.println(atMost(a,g)-atMost(a,g-1)); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nlong long atMost(const vector<int>&a,int k){if(k<0)return 0;int l=0,s=0;long long ans=0;for(int r=0;r<(int)a.size();r++){s+=a[r];while(s>k)s-=a[l++];ans+=r-l+1;}return ans;}\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,g; cin>>n>>g; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; cout<<(atMost(a,g)-atMost(a,g-1))<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nlong long atMost(int*a,int n,int k){if(k<0)return 0;int l=0,s=0;long long ans=0;for(int r=0;r<n;r++){s+=a[r];while(s>k)s-=a[l++];ans+=r-l+1;}return ans;}\nint main(void){ int n,g; if(scanf("%d %d",&n,&g)!=2)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); printf("%lld\\n",atMost(a,n,g)-atMost(a,n,g-1)); free(a); return 0; }\n',
    },
    pairs: [[[1,0,1,0,1],2], [[0,0,0,0,0],0], [[1,1,1],2], [[0],0], [[1],0], [[1],1], [[0,1,0],1], [[1,0,0,1],1], [[1,1,0,1,1],3], [[0,0,1,0,0],0], [[1,0,1,0,1,0],2], [[1,1,1,1],5], [[0,1,1,0],2], [[1,0,0,0],1], [[0,0,0,1],1]],
    makeCase: ([a, g]) => { const atMost = k => { if (k < 0) return 0; let l = 0, s = 0, ans = 0; for (let r = 0; r < a.length; r++) { s += a[r]; while (s > k) s -= a[l++]; ans += r - l + 1; } return ans; }; return { input: `${a.length} ${g}\n${a.join(' ')}\n`, output: `${atMost(g) - atMost(g - 1)}\n` }; },
    explanations: ['4 subarrays sum to 2.', 'All 15 subarrays of zeros sum to 0.'],
  }),

  // 18. Boats to Save People
  buildIntSpec({
    slug: 'boats-to-save-people',
    title: 'Minimum Boats to Save People',
    description: 'Given N people with weights people[i] and boat weight limit L (each boat holds at most 2 people with total weight <= L), find the minimum number of boats required.',
    inputFormat: 'Line 1: N L. Line 2: N integers.',
    outputFormat: 'Integer minimum boats.',
    constraints: ['1 <= N <= 10^5', '1 <= people[i] <= L <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.resource-allocation', patternIds: ['opposite-pointers'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,lim=d[0],d[1]; a=sorted(d[2:2+n]); l,r=0,n-1; b=0\nwhile l<=r:\n    if a[l]+a[r]<=lim: l+=1\n    r-=1; b+=1\nprint(b)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long lim=sc.nextLong(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); Arrays.sort(a); int l=0,r=n-1,b=0; while(l<=r){if(a[l]+a[r]<=lim)l++;r--;b++;} System.out.println(b); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long lim; cin>>n>>lim; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); int l=0,r=n-1,b=0; while(l<=r){if(a[l]+a[r]<=lim)l++;r--;b++;} cout<<b<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){long long a=*(const long long*)x,b=*(const long long*)y;return(a>b)-(a<b);}\nint main(void){ int n; long long lim; if(scanf("%d %lld",&n,&lim)!=2)return 0; long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); int l=0,r=n-1,b=0; while(l<=r){if(a[l]+a[r]<=lim)l++;r--;b++;} printf("%d\\n",b); free(a); return 0; }\n',
    },
    pairs: [
      [[1,2],3], [[3,2,2,1],3], [[3,5,3,4],5], [[5],5], [[1,1,1,1],2],
      [[2,2,2,2],3], [[1,2,3,4,5],5], [[5,1,4,2],6], [[1000000000,1000000000],1000000000],
      [[500000000,500000000],1000000000], [[3,3,3],6], [[1,2,3],4], [[2,4,6],8], [[1,1,2,2],3], [[4,4,4,4],4],
    ],
    makeCase: ([arr, lim]) => { const a = [...arr].sort((x, y) => x - y); let l = 0, r = a.length - 1, b = 0; while (l <= r) { if (a[l] + a[r] <= lim) l++; r--; b++; } return { input: `${arr.length} ${lim}\n${arr.join(' ')}\n`, output: `${b}\n` }; },
    explanations: ['(1,2) fits in 1 boat.', '(1,2), (2), (3) -> 3 boats.'],
  }),

  // 19. Brightest Position on Street
  buildIntSpec({
    slug: 'brightest-position-on-street',
    title: 'Brightest Position on Street',
    description: 'Given N street lights `[position, range]` illuminating `[position - range, position + range]` inclusive, find the coordinate with maximum overlapping lights (tie-break by smallest coordinate).',
    inputFormat: 'Line 1: N. Next N lines: `position range`.',
    outputFormat: 'Smallest brightest coordinate.',
    constraints: ['1 <= N <= 10^5', '-10^8 <= position <= 10^8', '0 <= range <= 10^8'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['sorting-decisions'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; ev=defaultdict(int)\nfor i in range(n): p,r=d[1+2*i],d[2+2*i]; ev[p-r]+=1; ev[p+r+1]-=1\ncur=0; best=-1; ans=0\nfor x in sorted(ev):\n    cur+=ev[x]\n    if cur>best: best=cur; ans=x\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); TreeMap<Long,Integer> ev=new TreeMap<>(); for(int i=0;i<n;i++){long p=sc.nextLong(),r=sc.nextLong();ev.merge(p-r,1,Integer::sum);ev.merge(p+r+1,-1,Integer::sum);} int cur=0,best=-1; long ans=0; for(var e:ev.entrySet()){cur+=e.getValue();if(cur>best){best=cur;ans=e.getKey();}} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; map<long long,int> ev; for(int i=0;i<n;i++){long long p,r;cin>>p>>r;ev[p-r]++;ev[p+r+1]--;} int cur=0,best=-1; long long ans=0; for(auto&[x,d]:ev){cur+=d;if(cur>best){best=cur;ans=x;}} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long x;int d;}Ev;\nint cmp(const void*a,const void*b){const Ev*p=a,*q=b;if(p->x!=q->x)return(p->x>q->x)-(p->x<q->x);return p->d-q->d;}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; Ev*ev=malloc(sizeof(Ev)*2*n); for(int i=0;i<n;i++){long long p,r;scanf("%lld %lld",&p,&r);ev[2*i]=(Ev){p-r,1};ev[2*i+1]=(Ev){p+r+1,-1};} qsort(ev,2*n,sizeof(Ev),cmp); int cur=0,best=-1; long long ans=0; for(int i=0;i<2*n;){long long x=ev[i].x;while(i<2*n&&ev[i].x==x){cur+=ev[i].d;i++;}if(cur>best){best=cur;ans=x;}} printf("%lld\\n",ans); free(ev); return 0; }\n',
    },
    pairs: [
      [[-3,2],[1,2],[3,3]], [[1,0],[0,1]], [[1,2]], [[-10,5],[10,5]], [[0,5],[0,5]],
      [[0,2],[2,2],[4,2]], [[10,1],[12,1],[11,2]], [[-5,0],[-5,0]], [[1,10],[5,1]],
      [[0,1],[3,1],[6,1]], [[100000000,0]], [[-100000000,10],[100000000,10]], [[2,3],[4,1],[6,3]],
      [[0,3],[2,3],[4,3]], [[5,2],[1,2]],
    ],
    makeCase: ls => { const ev = new Map(); for (const [p, r] of ls) { ev.set(p - r, (ev.get(p - r) || 0) + 1); ev.set(p + r + 1, (ev.get(p + r + 1) || 0) - 1); } let cur = 0, best = -1, ans = 0; for (const x of [...ev.keys()].sort((a, b) => a - b)) { cur += ev.get(x); if (cur > best) { best = cur; ans = x; } } return { input: `${ls.length}\n${ls.map(l => l.join(' ')).join('\n')}\n`, output: `${ans}\n` }; },
    explanations: ['Positions -1 and 0 both have 2 lights; smallest is -1.', 'Positions 0 and 1 have 1 light; smallest is 0? Wait: 1 has 2 lights!'],
  }),

  // 20. Broken Calculator
  buildIntSpec({
    slug: 'broken-calculator',
    title: 'Broken Calculator (Double or Decrement)',
    description: 'Starting from `startValue`, you may either multiply by 2 or subtract 1. Find the minimum number of operations to reach `target`.',
    inputFormat: 'Two integers `startValue target`.',
    outputFormat: '64-bit integer minimum operations.',
    constraints: ['1 <= startValue, target <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['conditional-logic'],
    referenceSolutions: {
      python: 's,t=map(int,input().split()); ans=0\nwhile t>s:\n    ans+=1\n    if t%2: t+=1\n    else: t//=2\nprint(ans+s-t)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); long s=sc.nextLong(),t=sc.nextLong(),ans=0; while(t>s){ans++;if((t&1L)==1L)t++;else t/=2;} System.out.println(ans+s-t); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long s,t,ans=0; cin>>s>>t; while(t>s){ans++;if(t&1LL)t++;else t/=2;} cout<<(ans+s-t)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long s,t,ans=0; if(scanf("%lld %lld",&s,&t)==2){while(t>s){ans++;if(t&1LL)t++;else t/=2;}printf("%lld\\n",ans+s-t);} return 0; }\n',
    },
    pairs: [[2,3],[5,8],[3,10],[1024,1],[1,1],[1,1000000000],[1000000000,1],[7,20],[4,7],[10,10],[2,1],[3,5],[6,11],[100,999],[15,64]],
    makeCase: ([s, t]) => { let ans = 0n, S = BigInt(s), T = BigInt(t); while (T > S) { ans++; if (T & 1n) T++; else T /= 2n; } return { input: `${s} ${t}\n`, output: `${ans + S - T}\n` }; },
    explanations: ['2 -> 4 -> 3 (2 ops).', '5 -> 4 -> 8 (2 ops).'],
  }),

  // 21. Add Edges to Make Degrees of All Nodes Even
  buildIntSpec({
    slug: 'add-edges-to-make-degrees-of-all-nodes-even',
    title: 'Add At Most 2 Edges for All-Even Degrees',
    description: 'Given a simple undirected graph with N vertices (1..N) and M edges, print "true" if you can add at most 2 new edges (no self-loops or duplicate edges) so every vertex has even degree, else "false".',
    inputFormat: 'Line 1: N M. Next M lines: `u v`.',
    outputFormat: 'true or false.',
    constraints: ['3 <= N <= 10^5', '0 <= M <= 10^5'],
    primaryTopicId: 'graphs', subtopicId: 'graphs.representation', patternIds: ['conditional-logic'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; adj=[set() for _ in range(n+1)]\nfor i in range(m): u,v=d[2+2*i],d[3+2*i]; adj[u].add(v); adj[v].add(u)\nod=[i for i in range(1,n+1) if len(adj[i])%2]\nif len(od)==0: print("true")\nelif len(od)==2:\n    a,b=od\n    ok=(b not in adj[a]) or any(x not in adj[a] and x not in adj[b] for x in range(1,n+1) if x!=a and x!=b)\n    print("true" if ok else "false")\nelif len(od)==4:\n    a,b,c,e=od\n    ok=(b not in adj[a] and e not in adj[c]) or (c not in adj[a] and e not in adj[b]) or (e not in adj[a] and c not in adj[b])\n    print("true" if ok else "false")\nelse: print("false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); List<Set<Integer>> g=new ArrayList<>(); for(int i=0;i<=n;i++)g.add(new HashSet<>()); for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();g.get(u).add(v);g.get(v).add(u);} List<Integer> od=new ArrayList<>(); for(int i=1;i<=n;i++)if((g.get(i).size()&1)==1)od.add(i); boolean ok=false; if(od.isEmpty())ok=true; else if(od.size()==2){int a=od.get(0),b=od.get(1);if(!g.get(a).contains(b))ok=true;else for(int x=1;x<=n;x++)if(x!=a&&x!=b&&!g.get(a).contains(x)&&!g.get(b).contains(x)){ok=true;break;}} else if(od.size()==4){int a=od.get(0),b=od.get(1),c=od.get(2),e=od.get(3);ok=(!g.get(a).contains(b)&&!g.get(c).contains(e))||(!g.get(a).contains(c)&&!g.get(b).contains(e))||(!g.get(a).contains(e)&&!g.get(b).contains(c));} System.out.println(ok?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<unordered_set<int>> g(n+1); for(int i=0;i<m;i++){int u,v;cin>>u>>v;g[u].insert(v);g[v].insert(u);} vector<int> od; for(int i=1;i<=n;i++)if(g[i].size()&1)od.push_back(i); bool ok=false; if(od.empty())ok=true; else if(od.size()==2){int a=od[0],b=od[1];if(!g[a].count(b))ok=true;else for(int x=1;x<=n;x++)if(x!=a&&x!=b&&!g[a].count(x)&&!g[b].count(x)){ok=true;break;}} else if(od.size()==4){int a=od[0],b=od[1],c=od[2],e=od[3];ok=(!g[a].count(b)&&!g[c].count(e))||(!g[a].count(c)&&!g[b].count(e))||(!g[a].count(e)&&!g[b].count(c));} cout<<(ok?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int u,v;}E;\nint cmp(const void*x,const void*y){const E*a=x,*b=y;if(a->u!=b->u)return a->u-b->u;return a->v-b->v;}\nE*es; int ec=0;\nint has(int u,int v){int l=0,r=ec-1;while(l<=r){int m=(l+r)/2;if(es[m].u==u&&es[m].v==v)return 1;if(es[m].u<u||(es[m].u==u&&es[m].v<v))l=m+1;else r=m-1;}return 0;}\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; es=malloc(sizeof(E)*(2*m+1)); int*deg=calloc(n+1,sizeof(int)); for(int i=0;i<m;i++){int u,v;scanf("%d %d",&u,&v);deg[u]++;deg[v]++;es[ec++]=(E){u,v};es[ec++]=(E){v,u};} qsort(es,ec,sizeof(E),cmp); int od[8],oc=0; for(int i=1;i<=n;i++)if(deg[i]&1){if(oc<6)od[oc++]=i;else{oc=7;break;}} int ok=0; if(oc==0)ok=1; else if(oc==2){int a=od[0],b=od[1];if(!has(a,b))ok=1;else for(int x=1;x<=n;x++)if(x!=a&&x!=b&&!has(a,x)&&!has(b,x)){ok=1;break;}} else if(oc==4){int a=od[0],b=od[1],c=od[2],e=od[3];ok=(!has(a,b)&&!has(c,e))||(!has(a,c)&&!has(b,e))||(!has(a,e)&&!has(b,c));} puts(ok?"true":"false"); free(es);free(deg); return 0; }\n',
    },
    pairs: [
      [5, [[1,2],[2,3],[3,4],[4,2],[1,4],[2,5]]], [4, [[1,2],[3,4]]], [4, [[1,2],[1,3],[1,4]]],
      [3, []], [4, [[1,2],[2,3],[3,4],[4,1],[1,3],[2,4]]], [3, [[1,2],[2,3],[1,3]]],
      [4, [[1,2],[2,3],[3,4],[1,3],[2,4]]], [6, [[1,2],[3,4],[5,6]]],
      [4, [[1,2],[2,3],[3,1],[1,4]]], [5, [[1,2],[2,3],[3,1],[4,5]]],
      [4, [[1,2],[2,3],[3,4],[4,1],[1,3]]], [3, [[1,2]]], [5, [[1,2],[1,3],[1,4],[1,5]]],
      [4, [[1,2],[2,3]]], [5, [[1,2],[2,3],[3,4],[4,5],[5,1]]],
    ],
    makeCase: ([n, edges]) => {
      const g = Array.from({ length: n + 1 }, () => new Set());
      for (const [u, v] of edges) { g[u].add(v); g[v].add(u); }
      const od = []; for (let i = 1; i <= n; i++) if (g[i].size % 2) od.push(i);
      let ok = false;
      if (od.length === 0) ok = true;
      else if (od.length === 2) { const [a, b] = od; if (!g[a].has(b)) ok = true; else for (let x = 1; x <= n; x++) if (x !== a && x !== b && !g[a].has(x) && !g[b].has(x)) { ok = true; break; } }
      else if (od.length === 4) { const [a, b, c, e] = od; ok = (!g[a].has(b) && !g[c].has(e)) || (!g[a].has(c) && !g[b].has(e)) || (!g[a].has(e) && !g[b].has(c)); }
      const eStr = edges.length ? `\n${edges.map(e => e.join(' ')).join('\n')}` : '';
      return { input: `${n} ${edges.length}${eStr}\n`, output: `${ok ? 'true' : 'false'}\n` };
    },
    explanations: ['Add edges (2,4)? No, add (2,3)? (1,3) and (2,5) or similar -> true.', 'Add (1,3) and (2,4) -> true.'],
  }),

  // 22. Building Boxes
  buildIntSpec({
    slug: 'building-boxes',
    title: 'Minimum Floor Boxes (3D Corner Pyramid)',
    description: 'Given N unit cubic boxes stacked in a corner such that a box at height z > 1 must be supported below and on two adjacent sides, find the minimum number of boxes touching the floor.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Integer minimum floor boxes.',
    constraints: ['1 <= N <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['binary-search'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'n=int(input()); cur=i=j=0\nwhile cur<n: j+=1; i+=j; cur+=i\nif cur==n: print(i)\nelse:\n    cur-=i; i-=j; j=0\n    while cur<n: j+=1; cur+=j\n    print(i+j)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(),cur=0,i=0,j=0; while(cur<n){j++;i+=j;cur+=i;} if(cur==n){System.out.println(i);return;} cur-=i;i-=j;j=0; while(cur<n){j++;cur+=j;} System.out.println(i+j); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n,cur=0,i=0,j=0; cin>>n; while(cur<n){j++;i+=j;cur+=i;} if(cur==n){cout<<i<<"\\n";return 0;} cur-=i;i-=j;j=0; while(cur<n){j++;cur+=j;} cout<<(i+j)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n,cur=0,i=0,j=0; if(scanf("%lld",&n)!=1)return 0; while(cur<n){j++;i+=j;cur+=i;} if(cur==n){printf("%lld\\n",i);return 0;} cur-=i;i-=j;j=0; while(cur<n){j++;cur+=j;} printf("%lld\\n",i+j); return 0; }\n',
    },
    pairs: [3, 4, 10, 1, 2, 5, 6, 7, 11, 15, 20, 50, 100, 1000000, 1000000000],
    makeCase: n => { let cur = 0, i = 0, j = 0; while (cur < n) { j++; i += j; cur += i; } if (cur === n) return { input: `${n}\n`, output: `${i}\n` }; cur -= i; i -= j; j = 0; while (cur < n) { j++; cur += j; } return { input: `${n}\n`, output: `${i + j}\n` }; },
    explanations: ['3 floor boxes hold 3.', '3 floor boxes + 1 stacked on top = 4 total -> 3 floor boxes.'],
  }),

  // 23. Average Height of Buildings in Each Segment
  buildIntSpec({
    slug: 'average-height-of-buildings-in-each-segment',
    title: 'Average Height of Buildings in Each Segment',
    description: 'Given N buildings `[start, end, height]` on a number line, partition the union of covered intervals into maximal segments with constant integer-floor average height (merge adjacent segments with equal average height). Print each segment `start end avgHeight` sorted ascending.',
    inputFormat: 'Line 1: N. Next N lines: `start end height`.',
    outputFormat: 'Lines of `start end avgHeight`.',
    constraints: ['1 <= N <= 10^4', '0 <= start < end <= 10^8', '1 <= height <= 10^8'],
    primaryTopicId: 'heaps', subtopicId: 'heaps.scheduling', patternIds: ['sorting-decisions'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; ev=defaultdict(lambda:[0,0])\nfor i in range(n):\n    s,e,h=d[1+3*i],d[2+3*i],d[3+3*i]; ev[s][0]+=h; ev[s][1]+=1; ev[e][0]-=h; ev[e][1]-=1\nres=[]; sh=sc=0; prev=None\nfor x in sorted(ev):\n    if prev is not None and sc>0:\n        avg=sh//sc\n        if res and res[-1][1]==prev and res[-1][2]==avg: res[-1][1]=x\n        else: res.append([prev,x,avg])\n    sh+=ev[x][0]; sc+=ev[x][1]; prev=x\nprint("\\n".join(f"{a} {b} {c}" for a,b,c in res))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); TreeMap<Long,long[]> ev=new TreeMap<>(); for(int i=0;i<n;i++){long s=sc.nextLong(),e=sc.nextLong(),h=sc.nextLong();ev.computeIfAbsent(s,k->new long[2]);ev.computeIfAbsent(e,k->new long[2]);ev.get(s)[0]+=h;ev.get(s)[1]++;ev.get(e)[0]-=h;ev.get(e)[1]--;} List<long[]> res=new ArrayList<>(); long sh=0,cnt=0; Long prev=null; for(var en:ev.entrySet()){ long x=en.getKey(); if(prev!=null&&cnt>0){long avg=sh/cnt; if(!res.isEmpty()&&res.get(res.size()-1)[1]==prev&&res.get(res.size()-1)[2]==avg)res.get(res.size()-1)[1]=x; else res.add(new long[]{prev,x,avg});} sh+=en.getValue()[0]; cnt+=en.getValue()[1]; prev=x; } StringBuilder sb=new StringBuilder(); for(long[] p:res)sb.append(p[0]).append(" ").append(p[1]).append(" ").append(p[2]).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <map>\n#include <vector>\n#include <array>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; map<long long,pair<long long,long long>> ev; for(int i=0;i<n;i++){long long s,e,h;cin>>s>>e>>h;ev[s].first+=h;ev[s].second++;ev[e].first-=h;ev[e].second--;} vector<array<long long,3>> res; long long sh=0,cnt=0,prev=-1; bool has=false; for(auto&[x,d]:ev){ if(has&&cnt>0){long long avg=sh/cnt; if(!res.empty()&&res.back()[1]==prev&&res.back()[2]==avg)res.back()[1]=x; else res.push_back({prev,x,avg});} sh+=d.first; cnt+=d.second; prev=x; has=true; } for(auto&p:res)cout<<p[0]<<" "<<p[1]<<" "<<p[2]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long x,dh,dc;}Ev;\nint cmp(const void*a,const void*b){const Ev*p=a,*q=b;return(p->x>q->x)-(p->x<q->x);}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; Ev*ev=malloc(sizeof(Ev)*2*n); for(int i=0;i<n;i++){long long s,e,h;scanf("%lld %lld %lld",&s,&e,&h);ev[2*i]=(Ev){s,h,1};ev[2*i+1]=(Ev){e,-h,-1};} qsort(ev,2*n,sizeof(Ev),cmp); long long (*res)[3]=malloc(sizeof(long long[3])*2*n); int rc=0; long long sh=0,cnt=0,prev=0; int has=0; for(int i=0;i<2*n;){ long long x=ev[i].x; if(has&&cnt>0){long long avg=sh/cnt; if(rc>0&&res[rc-1][1]==prev&&res[rc-1][2]==avg)res[rc-1][1]=x; else{res[rc][0]=prev;res[rc][1]=x;res[rc++][2]=avg;}} while(i<2*n&&ev[i].x==x){sh+=ev[i].dh;cnt+=ev[i].dc;i++;} prev=x; has=1; } for(int i=0;i<rc;i++)printf("%lld %lld %lld\\n",res[i][0],res[i][1],res[i][2]); free(ev);free(res); return 0; }\n',
    },
    pairs: [
      [[1,4,2],[3,9,4]], [[1,3,2],[2,5,3],[2,8,3]], [[1,2,1],[5,6,1]], [[0,10,5]],
      [[1,5,10],[5,10,10]], [[1,4,3],[2,5,3]], [[1,10,4],[2,6,8]], [[0,2,5],[2,4,5],[4,6,5]],
      [[1,3,6],[3,5,4]], [[0,5,10],[0,5,20]], [[1,4,7],[2,3,9]], [[10,20,100],[15,25,200]],
      [[1,2,3],[2,3,5],[3,4,3]], [[0,1,1]], [[2,8,10],[4,6,20]],
    ],
    makeCase: bs => {
      const ev = new Map(); for (const [s, e, h] of bs) { const a = ev.get(s) || [0n, 0n]; ev.set(s, [a[0] + BigInt(h), a[1] + 1n]); const b = ev.get(e) || [0n, 0n]; ev.set(e, [b[0] - BigInt(h), b[1] - 1n]); }
      const res = []; let sh = 0n, sc = 0n, prev = null;
      for (const x of [...ev.keys()].sort((a, b) => a - b)) {
        if (prev !== null && sc > 0n) { const avg = sh / sc; if (res.length && res[res.length - 1][1] === prev && res[res.length - 1][2] === avg) res[res.length - 1][1] = x; else res.push([prev, x, avg]); }
        const [dh, dc] = ev.get(x); sh += dh; sc += dc; prev = x;
      }
      return { input: `${bs.length}\n${bs.map(b => b.join(' ')).join('\n')}\n`, output: `${res.map(r => r.join(' ')).join('\n')}\n` };
    },
    explanations: ['[1,3] avg 2, [3,4] avg 3, [4,9] avg 4.', 'Adjacent segments with equal avg merge.'],
  }),

  // 24. Avoid Flood in The City (Feasibility Check)
  buildIntSpec({
    slug: 'avoid-flood-in-the-city',
    title: 'Avoid Flood in The City (Feasibility)',
    description: 'Given N days where rains[i] > 0 means it rains on lake rains[i] (filling it; raining on an already-full lake causes a flood) and rains[i] == 0 means you may dry one full lake of your choice, print "POSSIBLE" if all floods can be avoided, else "IMPOSSIBLE".',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'POSSIBLE or IMPOSSIBLE.',
    constraints: ['1 <= N <= 10^5', '0 <= rains[i] <= 10^9'],
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['scheduling'],
    referenceSolutions: {
      python: 'import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; last={}; dry=[]\nfor i,x in enumerate(a):\n    if x==0: dry.append(i)\n    else:\n        if x in last:\n            p=bisect.bisect_right(dry,last[x])\n            if p==len(dry): print("IMPOSSIBLE"); raise SystemExit\n            dry.pop(p)\n        last[x]=i\nprint("POSSIBLE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); TreeSet<Integer> dry=new TreeSet<>(); Map<Integer,Integer> last=new HashMap<>(); for(int i=0;i<n;i++){ int x=sc.nextInt(); if(x==0)dry.add(i); else{ Integer p=last.get(x); if(p!=null){ Integer d=dry.higher(p); if(d==null){System.out.println("IMPOSSIBLE");return;} dry.remove(d); } last.put(x,i); } } System.out.println("POSSIBLE"); } }\n',
      cpp: '#include <iostream>\n#include <set>\n#include <unordered_map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n; set<int> dry; unordered_map<int,int> last; for(int i=0;i<n;i++){ cin>>x; if(x==0)dry.insert(i); else{ auto it=last.find(x); if(it!=last.end()){ auto d=dry.upper_bound(it->second); if(d==dry.end()){cout<<"IMPOSSIBLE\\n";return 0;} dry.erase(d); } last[x]=i; } } cout<<"POSSIBLE\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v,i;}P;\nint cmp(const void*x,const void*y){const P*a=x,*b=y;if(a->v!=b->v)return(a->v>b->v)-(a->v<b->v);return a->i-b->i;}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n),*dry=malloc(sizeof(int)*n),*used=calloc(n,sizeof(int)); P*p=malloc(sizeof(P)*n); int dc=0,pc=0; for(int i=0;i<n;i++){scanf("%d",&a[i]);if(a[i]==0)dry[dc++]=i;else{p[pc++]=(P){a[i],i};}} qsort(p,pc,sizeof(P),cmp); int ok=1; typedef struct{int l,r;}Intv; Intv*iv=malloc(sizeof(Intv)*(pc+1)); int ic=0; for(int i=1;i<pc;i++)if(p[i].v==p[i-1].v)iv[ic++]=(Intv){p[i-1].i,p[i].i}; int cmpi(const void*x,const void*y){const Intv*a=x,*b=y;return a->r-b->r;} qsort(iv,ic,sizeof(Intv),cmpi); for(int k=0;k<ic;k++){ int l=0,r=dc,pos=dc; while(l<r){int m=(l+r)/2;if(dry[m]>iv[k].l){pos=m;r=m;}else l=m+1;} while(pos<dc&&used[pos])pos++; if(pos>=dc||dry[pos]>=iv[k].r){ok=0;break;} used[pos]=1; } puts(ok?"POSSIBLE":"IMPOSSIBLE"); free(a);free(dry);free(used);free(p);free(iv); return 0; }\n',
    },
    pairs: [
      [1,2,3,4], [1,2,0,0,2,1], [1,2,0,1,2], [69,0,0,0,69], [10,20,20],
      [1,0,2,0,1,2], [1,2,1,0,2], [0,0,0], [1,1], [1,0,1],
      [1,2,0,2,1,0,1], [1,2,0,2,1,1], [5,4,3,0,0,3,4], [1,2,3,0,1,2], [7,0,7,0,7],
    ],
    makeCase: a => { const last = new Map(), dry = []; for (let i = 0; i < a.length; i++) { if (a[i] === 0) dry.push(i); else { if (last.has(a[i])) { const idx = dry.findIndex(d => d > last.get(a[i])); if (idx === -1) return { input: `${a.length}\n${a.join(' ')}\n`, output: 'IMPOSSIBLE\n' }; dry.splice(idx, 1); } last.set(a[i], i); } } return { input: `${a.length}\n${a.join(' ')}\n`, output: 'POSSIBLE\n' }; },
    explanations: ['No lake rains twice -> POSSIBLE.', 'Two dry days dry lakes 1 and 2 -> POSSIBLE.'],
  }),

  // 25. Brace Expansion II
  buildIntSpec({
    slug: 'brace-expansion-ii',
    title: 'Brace Expansion II',
    description: 'Given a brace expression of lowercase letters, `{`, `}`, and `,` (where `{a,b}` is union and adjacency is Cartesian concatenation), print all unique generated words sorted lexicographically, one per line.',
    inputFormat: 'Single expression string.',
    outputFormat: 'Sorted unique words, one per line.',
    constraints: ['1 <= |expression| <= 60', 'Total generated words <= 5000'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.expression-evaluation', patternIds: ['expression-parsing'],
    difficultyScore: 8,
    referenceSolutions: {
      python: 'expr=input().strip()\ndef parse(s):\n    cur={""}; res=set(); i=0\n    while i<len(s):\n        if s[i]=="{":\n            d=1; j=i+1\n            while d:\n                if s[j]=="{": d+=1\n                elif s[j]=="}": d-=1\n                j+=1\n            sub=parse(s[i+1:j-1]); cur={a+b for a in cur for b in sub}; i=j\n        elif s[i]==",": res|=cur; cur={""}; i+=1\n        else: cur={a+s[i] for a in cur}; i+=1\n    return res|cur\nprint("\\n".join(sorted(parse(expr))))\n',
      java: 'import java.util.*; public class Solution { static Set<String> parse(String s){ Set<String> cur=new HashSet<>(List.of("")),res=new HashSet<>(); for(int i=0;i<s.length();){ char c=s.charAt(i); if(c==\'{\'){ int d=1,j=i+1; while(d>0){if(s.charAt(j)==\'{\')d++;else if(s.charAt(j)==\'}\')d--;j++;} Set<String> sub=parse(s.substring(i+1,j-1)),nxt=new HashSet<>(); for(String a:cur)for(String b:sub)nxt.add(a+b); cur=nxt; i=j; } else if(c==\',\'){res.addAll(cur);cur=new HashSet<>(List.of(""));i++;} else{ Set<String> nxt=new HashSet<>(); for(String a:cur)nxt.add(a+c); cur=nxt; i++; } } res.addAll(cur); return res; } public static void main(String[] args){ List<String> out=new ArrayList<>(parse(new Scanner(System.in).next())); Collections.sort(out); StringBuilder sb=new StringBuilder(); for(String w:out)sb.append(w).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <set>\nusing namespace std;\nset<string> parse(const string&s){ set<string> cur={""},res; for(size_t i=0;i<s.size();){ if(s[i]==\'{\'){ int d=1; size_t j=i+1; while(d){if(s[j]==\'{\')d++;else if(s[j]==\'}\')d--;j++;} auto sub=parse(s.substr(i+1,j-i-2)); set<string> nxt; for(auto&a:cur)for(auto&b:sub)nxt.insert(a+b); cur=move(nxt); i=j; } else if(s[i]==\',\'){ res.insert(cur.begin(),cur.end()); cur={""}; i++; } else{ set<string> nxt; for(auto&a:cur)nxt.insert(a+s[i]); cur=move(nxt); i++; } } res.insert(cur.begin(),cur.end()); return res; }\nint main(){ string s; cin>>s; for(auto&w:parse(s))cout<<w<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\ntypedef struct{char**v;int n;}Set;\nint cmp(const void*a,const void*b){return strcmp(*(char*const*)a,*(char*const*)b);}\nSet norm(char**a,int n){ if(!n)return (Set){a,0}; qsort(a,n,sizeof(char*),cmp); int k=0; for(int i=0;i<n;i++)if(i==0||strcmp(a[i],a[k-1])!=0)a[k++]=a[i]; return (Set){a,k}; }\nSet parse(const char*s,int L,int R){ int cap=16,cn=1,rn=0,rcap=16; char**cur=malloc(sizeof(char*)*cap),**res=malloc(sizeof(char*)*rcap); cur[0]=strdup(""); for(int i=L;i<R;){ if(s[i]==\'{\'){ int d=1,j=i+1; while(d){if(s[j]==\'{\')d++;else if(s[j]==\'}\')d--;j++;} Set sub=parse(s,i+1,j-1); int nn=cn*sub.n; char**nxt=malloc(sizeof(char*)*(nn+1)); int k=0; for(int a=0;a<cn;a++)for(int b=0;b<sub.n;b++){int la=strlen(cur[a]),lb=strlen(sub.v[b]);nxt[k]=malloc(la+lb+1);memcpy(nxt[k],cur[a],la);memcpy(nxt[k]+la,sub.v[b],lb+1);k++;} Set u=norm(nxt,k); cur=u.v; cn=u.n; i=j; } else if(s[i]==\',\'){ while(rn+cn>rcap){rcap*=2;res=realloc(res,sizeof(char*)*rcap);} for(int a=0;a<cn;a++)res[rn++]=cur[a]; cur=malloc(sizeof(char*)*16); cur[0]=strdup(""); cn=1; i++; } else{ for(int a=0;a<cn;a++){int la=strlen(cur[a]);cur[a]=realloc(cur[a],la+2);cur[a][la]=s[i];cur[a][la+1]=0;} i++; } } while(rn+cn>rcap){rcap*=2;res=realloc(res,sizeof(char*)*rcap);} for(int a=0;a<cn;a++)res[rn++]=cur[a]; return norm(res,rn); }\nint main(void){ char s[128]; if(scanf("%100s",s)!=1)return 0; Set r=parse(s,0,strlen(s)); for(int i=0;i<r.n;i++)puts(r.v[i]); return 0; }\n',
    },
    pairs: ['{a,b}{c,{d,e}}', '{{a,z},a{b,c},{ab,z}}', 'abc', '{a,b}', '{a}{b}{c}', '{a,b,a}', 'x{y,z}', '{a,b}{c,d}', '{{a,b},{b,c}}', '{x,{y,z}}w', 'a{b,c}d', '{a,b},{c,d}', 'p{q,{r,s}}t', '{m,n}{m,n}', 'k'],
    makeCase: expr => {
      const parse = s => {
        let cur = new Set(['']); const res = new Set();
        for (let i = 0; i < s.length;) {
          if (s[i] === '{') {
            let d = 1, j = i + 1; while (d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
            const sub = parse(s.slice(i + 1, j - 1)), nxt = new Set();
            for (const a of cur) for (const b of sub) nxt.add(a + b);
            cur = nxt; i = j;
          } else if (s[i] === ',') { for (const x of cur) res.add(x); cur = new Set(['']); i++; }
          else { const nxt = new Set(); for (const a of cur) nxt.add(a + s[i]); cur = nxt; i++; }
        }
        for (const x of cur) res.add(x);
        return res;
      };
      return { input: `${expr}\n`, output: `${[...parse(expr)].sort().join('\n')}\n` };
    },
    explanations: ['Union + concatenation yields ac, ad, ae, bc, bd, be.', 'Duplicates collapse to unique sorted words a, ab, ac, z.'],
  }),
];

module.exports = { intermediateLegacyRepairBatch4 };
