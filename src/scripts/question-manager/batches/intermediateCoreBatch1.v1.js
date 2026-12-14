// Intermediate Batch 1 (25 four-language DSA problems: 22 legacy repairs + 3 core Intermediate requirements)
// Covers Sliding Window, Advanced Binary Search, Prefix Sums, Stack/Queue, Heaps, Backtracking, Greedy, Graph Fundamentals.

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
  primaryTopicId, subtopicId, patternIds, prerequisiteIds = [],
  difficultyScore = 5, estimatedTimeMinutes = 25,
  usage = ['core-learning'], pool = 'public_practice',
  sourceType = 'master_curated',
  referenceSolutions, pairs, makeCase, explanations,
  hints = ['Analyze time complexity against constraints.', 'Verify boundary and empty/single-element inputs.'],
}) => {
  const testCases = makeCases(pairs, makeCase);
  return {
    masterQuestionId: `mq_${slug}`,
    kind: 'programming',
    title, slug, description, inputFormat, outputFormat, constraints,
    difficulty: difficultyScore >= 8 ? 'Hard' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType,
    originReference: `batches/intermediateCoreBatch1.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateCoreBatch1.v1.js#${slug}`,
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

const intermediateCoreBatch1 = [
  // 1. Sliding Window — Longest Substring Without Repeating Characters
  buildIntSpec({
    slug: 'longest-substring-without-repeating-characters',
    title: 'Longest Substring Without Repeating Characters',
    description: 'Given a non-empty word string S, find the length of the longest contiguous substring containing all distinct characters.',
    inputFormat: 'Single string S (no spaces).',
    outputFormat: 'Single integer maximum unique substring length.',
    constraints: ['1 <= length(S) <= 10^5'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.variable-window', patternIds: ['variable-window'],
    referenceSolutions: {
      python: 's=input().strip()\nlast={}; l=0; ans=0\nfor r,c in enumerate(s):\n    if c in last and last[c]>=l: l=last[c]+1\n    last[c]=r; ans=max(ans,r-l+1)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int[] last=new int[256]; Arrays.fill(last,-1); int l=0,ans=0; for(int r=0;r<s.length();r++){ char c=s.charAt(r); if(last[c]>=l) l=last[c]+1; last[c]=r; ans=Math.max(ans,r-l+1); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ string s; cin>>s; vector<int> last(256,-1); int l=0,ans=0; for(int r=0;r<(int)s.size();r++){ unsigned char c=s[r]; if(last[c]>=l) l=last[c]+1; last[c]=r; ans=max(ans,r-l+1); } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ static char s[100005]; if(scanf("%100004s",s)==1){ int last[256]; for(int i=0;i<256;i++) last[i]=-1; int l=0,ans=0; for(int r=0;s[r];r++){ unsigned char c=s[r]; if(last[c]>=l) l=last[c]+1; last[c]=r; if(r-l+1>ans) ans=r-l+1; } printf("%d\\n",ans); } return 0; }\n',
    },
    pairs: ['abcabcbb', 'bbbbb', 'pwwkew', 'a', 'abcdef', 'aab', 'dvdf', 'abba', 'tmmzuxt', 'anviaj', 'uqinntq', 'ckilbkd', 'abcba', 'xyyzyzyx', 'BinariKode'],
    makeCase: s => { const m = new Map(); let l = 0, ans = 0; for (let r = 0; r < s.length; r++) { if (m.has(s[r]) && m.get(s[r]) >= l) l = m.get(s[r]) + 1; m.set(s[r], r); ans = Math.max(ans, r - l + 1); } return { input: `${s}\n`, output: `${ans}\n` }; },
    explanations: ['"abc" has length 3.', '"b" has length 1.'],
  }),

  // 2. Sliding Window — Minimum Size Subarray Sum
  buildIntSpec({
    slug: 'minimum-size-subarray-sum',
    title: 'Minimum Size Subarray Sum',
    description: 'Given an array of N positive integers nums and positive integer target, print the minimal length of a contiguous subarray with sum >= target, or 0 if no such subarray exists.',
    inputFormat: 'Line 1: N. Line 2: N positive integers. Line 3: target.',
    outputFormat: 'Minimum subarray length >= target, or 0.',
    constraints: ['1 <= N <= 10^5', '1 <= nums[i] <= 10^5', '1 <= target <= 10^9'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.variable-window', patternIds: ['variable-window'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; t=d[1+n]\nl=0; s=0; ans=n+1\nfor r,x in enumerate(a):\n    s+=x\n    while s>=t: ans=min(ans,r-l+1); s-=a[l]; l+=1\nprint(0 if ans>n else ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long t=sc.nextLong(); int l=0,ans=n+1; long s=0; for(int r=0;r<n;r++){ s+=a[r]; while(s>=t){ ans=Math.min(ans,r-l+1); s-=a[l++]; } } System.out.println(ans>n?0:ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long t; cin>>t; int l=0,ans=n+1; long long s=0; for(int r=0;r<n;r++){ s+=a[r]; while(s>=t){ ans=min(ans,r-l+1); s-=a[l++]; } } cout<<(ans>n?0:ans)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long t; scanf("%lld",&t); int l=0,ans=n+1; long long s=0; for(int r=0;r<n;r++){ s+=a[r]; while(s>=t){ if(r-l+1<ans) ans=r-l+1; s-=a[l++]; } } printf("%d\\n",ans>n?0:ans); free(a); return 0; }\n',
    },
    pairs: [[[2,3,1,2,4,3],7], [[1,4,4],4], [[1,1,1,1,1,1,1,1],11], [[5],5], [[5],6], [[10,2,3],6], [[1,2,3,4,5],11], [[1,2,3,4,5],15], [[2,3,1,1,1,1,1],5], [[100,1,2],100], [[4,4,4],8], [[1,2,3,4,10],10], [[7,2,1,5,3],8], [[1,1,1,10],11], [[8,2,4,6],20]],
    makeCase: ([a, t]) => { let l = 0, s = 0, ans = a.length + 1; for (let r = 0; r < a.length; r++) { s += a[r]; while (s >= t) { ans = Math.min(ans, r - l + 1); s -= a[l++]; } } return { input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: `${ans > a.length ? 0 : ans}\n` }; },
    explanations: ['[4,3] sums to 7 with length 2.', '[4] itself has length 1.'],
  }),

  // 3. Sliding Window — Fruit Into Baskets
  buildIntSpec({
    slug: 'fruit-into-baskets',
    title: 'Fruit Into Baskets (At Most Two Distinct Types)',
    description: 'Given an integer array fruits of length N representing tree types, find the length of the longest contiguous subarray containing at most 2 distinct fruit types.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Maximum subarray length with at most 2 distinct values.',
    constraints: ['1 <= N <= 10^5', '0 <= fruits[i] <= 10^5'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.frequency-window', patternIds: ['frequency-window'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; cnt={}; l=0; ans=0\nfor r,x in enumerate(a):\n    cnt[x]=cnt.get(x,0)+1\n    while len(cnt)>2:\n        cnt[a[l]]-=1\n        if cnt[a[l]]==0: del cnt[a[l]]\n        l+=1\n    ans=max(ans,r-l+1)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt(); HashMap<Integer,Integer> m=new HashMap<>(); int l=0,ans=0; for(int r=0;r<n;r++){ m.put(a[r],m.getOrDefault(a[r],0)+1); while(m.size()>2){ int v=m.get(a[l])-1; if(v==0)m.remove(a[l]); else m.put(a[l],v); l++; } ans=Math.max(ans,r-l+1); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++) cin>>a[i]; unordered_map<int,int> m; int l=0,ans=0; for(int r=0;r<n;r++){ m[a[r]]++; while(m.size()>2){ if(--m[a[l]]==0) m.erase(a[l]); l++; } ans=max(ans,r-l+1); } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=malloc(sizeof(int)*n); for(int i=0;i<n;i++) scanf("%d",&a[i]); static int cnt[100005]; int l=0,dist=0,ans=0; for(int r=0;r<n;r++){ if(cnt[a[r]]++==0) dist++; while(dist>2){ if(--cnt[a[l]]==0) dist--; l++; } if(r-l+1>ans) ans=r-l+1; } for(int i=l;i<n;i++) cnt[a[i]]=0; printf("%d\\n",ans); free(a); return 0; }\n',
    },
    pairs: [[1,2,1], [0,1,2,2], [1,2,3,2,2], [3,3,3,1,2,1,1,2,3,3,4], [5], [1,1,1,1], [1,2,3,4,5], [0,0,1,1,2,2], [4,1,1,2,2,1,3], [1,2,1,2,1,2], [9,8,8,9,7], [2,3,2,3,4,4,4,4], [0,1,0,2,3], [5,5,6,7,7,6,7], [10,11,12,11,10]],
    makeCase: a => { const m = new Map(); let l = 0, ans = 0; for (let r = 0; r < a.length; r++) { m.set(a[r], (m.get(a[r]) || 0) + 1); while (m.size > 2) { const v = m.get(a[l]) - 1; if (v === 0) m.delete(a[l]); else m.set(a[l], v); l++; } ans = Math.max(ans, r - l + 1); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['All 3 elements [1,2,1] use 2 types.', '[1,2,2] uses types 1 and 2 (length 3).'],
  }),

  // 4. Sliding Window — Longest Repeating Character Replacement
  buildIntSpec({
    slug: 'longest-repeating-character-replacement',
    title: 'Longest Repeating Character Replacement',
    description: 'Given an uppercase string S and integer K, you can replace at most K characters with any uppercase letter. Find the longest substring containing identical letters after at most K replacements.',
    inputFormat: 'Line 1: uppercase word S. Line 2: integer K.',
    outputFormat: 'Maximum uniform substring length achievable.',
    constraints: ['1 <= length(S) <= 10^5', '0 <= K <= length(S)'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.window-optimization', patternIds: ['frequency-window'],
    referenceSolutions: {
      python: 'import sys\nd=sys.stdin.read().split()\ns=d[0]; k=int(d[1])\ncnt=[0]*26; l=0; mf=0; ans=0\nfor r,c in enumerate(s):\n    idx=ord(c)-65; cnt[idx]+=1; mf=max(mf,cnt[idx])\n    if r-l+1-mf>k: cnt[ord(s[l])-65]-=1; l+=1\n    ans=max(ans,r-l+1)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String s=sc.next(); int k=sc.nextInt(); int[] c=new int[26]; int l=0,mf=0,ans=0; for(int r=0;r<s.length();r++){ mf=Math.max(mf,++c[s.charAt(r)-\'A\']); if(r-l+1-mf>k){ c[s.charAt(l)-\'A\']--; l++; } ans=Math.max(ans,r-l+1); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ string s; int k; cin>>s>>k; int c[26]={0},l=0,mf=0,ans=0; for(int r=0;r<(int)s.size();r++){ mf=max(mf,++c[s[r]-\'A\']); if(r-l+1-mf>k){ c[s[l]-\'A\']--; l++; } ans=max(ans,r-l+1); } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ static char s[100005]; int k; if(scanf("%100004s %d",s,&k)==2){ int c[26]={0},l=0,mf=0,ans=0; for(int r=0;s[r];r++){ int x=++c[s[r]-\'A\']; if(x>mf)mf=x; if(r-l+1-mf>k){ c[s[l]-\'A\']--; l++; } if(r-l+1>ans) ans=r-l+1; } printf("%d\\n",ans); } return 0; }\n',
    },
    pairs: [['ABAB',2], ['AABABBA',1], ['AAAA',0], ['ABCD',0], ['ABCD',2], ['A',0], ['ABBB',2], ['BAAAB',2], ['KRSCDCSONAJNHLBMDQGIFCPEKPOHQIHLTDIQGEKLRLCQNBOHNDQGHJPNDQPERNFSSSRDEQLFPCCCARFMDLHADJADAGNNSBNCJQOF',4], ['XYZXYZ',1], ['AABCC',1], ['ABCDE',4], ['BBBBB',3], ['ABAAB',1], ['ZZYYXX',2]],
    makeCase: ([s, k]) => { const c = Array(26).fill(0); let l = 0, mf = 0, ans = 0; for (let r = 0; r < s.length; r++) { mf = Math.max(mf, ++c[s.charCodeAt(r) - 65]); if (r - l + 1 - mf > k) { c[s.charCodeAt(l) - 65]--; l++; } ans = Math.max(ans, r - l + 1); } return { input: `${s}\n${k}\n`, output: `${ans}\n` }; },
    explanations: ['Replace two As with Bs -> BBBB (length 4).', 'Replace one B in AABA -> AAAA (length 4).'],
  }),

  // 5. Advanced Binary Search — Find Minimum in Rotated Sorted Array
  buildIntSpec({
    slug: 'find-minimum-in-rotated-sorted-array',
    title: 'Find Minimum in Rotated Sorted Array',
    description: 'Given a strictly ascending sorted array of N unique integers that has been rotated at some unknown pivot, find its minimum element in O(log N) time.',
    inputFormat: 'Line 1: N. Line 2: N distinct integers.',
    outputFormat: 'Minimum integer element.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.rotated-arrays', patternIds: ['binary-search'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; l,r=0,len(a)-1\nwhile l<r:\n    m=(l+r)//2\n    if a[m]>a[r]: l=m+1\n    else: r=m\nprint(a[l])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); int l=0,r=n-1; while(l<r){ int m=l+(r-l)/2; if(a[m]>a[r]) l=m+1; else r=m; } System.out.println(a[l]); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; int l=0,r=n-1; while(l<r){ int m=l+(r-l)/2; if(a[m]>a[r]) l=m+1; else r=m; } cout<<a[l]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); int l=0,r=n-1; while(l<r){ int m=l+(r-l)/2; if(a[m]>a[r]) l=m+1; else r=m; } printf("%lld\\n",a[l]); free(a); return 0; }\n',
    },
    pairs: [[3,4,5,1,2], [4,5,6,7,0,1,2], [11,13,15,17], [1], [2,1], [1,2], [5,1,2,3,4], [2,3,4,5,1], [-5,-3,-1,-10,-7], [100,200,-500,0,50], [7,9,1,3,5], [10,1,2,3,4,5,6], [3,4,1,2], [8,9,10,11,12,2,4], [-1000000000]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${Math.min(...a)}\n` }),
    explanations: ['Original sorted [1,2,3,4,5] rotated 3 times -> minimum 1.', 'Minimum is 0.'],
  }),

  // 6. Advanced Binary Search — Koko Eating Bananas
  buildIntSpec({
    slug: 'koko-eating-bananas',
    title: 'Koko Eating Bananas',
    description: 'There are N piles of bananas, where piles[i] is the count in pile i. Given H total hours, find the minimum integer eating speed K (bananas per hour, eating from at most one pile per hour) so Koko finishes all piles within H hours.',
    inputFormat: 'Line 1: N. Line 2: N integers piles[i]. Line 3: integer H.',
    outputFormat: 'Minimum integer speed K.',
    constraints: ['1 <= N <= 10^5', 'N <= H <= 10^9', '1 <= piles[i] <= 10^9'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.search-on-answer', patternIds: ['search-on-answer'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; p=d[1:1+n]; h=d[1+n]\nl,r=1,max(p)\nwhile l<r:\n    m=(l+r)//2\n    if sum((x+m-1)//m for x in p)<=h: r=m\n    else: l=m+1\nprint(l)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] p=new long[n]; long mx=1; for(int i=0;i<n;i++){ p[i]=sc.nextLong(); if(p[i]>mx)mx=p[i]; } long h=sc.nextLong(), l=1, r=mx; while(l<r){ long m=l+(r-l)/2, hrs=0; for(long x:p) hrs+=(x+m-1)/m; if(hrs<=h) r=m; else l=m+1; } System.out.println(l); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> p(n); long long mx=1; for(int i=0;i<n;i++){ cin>>p[i]; mx=max(mx,p[i]); } long long h,l=1,r=mx; cin>>h; while(l<r){ long long m=l+(r-l)/2, hrs=0; for(long long x:p) hrs+=(x+m-1)/m; if(hrs<=h) r=m; else l=m+1; } cout<<l<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *p=malloc(sizeof(long long)*n); long long mx=1; for(int i=0;i<n;i++){ scanf("%lld",&p[i]); if(p[i]>mx)mx=p[i]; } long long h,l=1,r=mx; scanf("%lld",&h); while(l<r){ long long m=l+(r-l)/2, hrs=0; for(int i=0;i<n;i++) hrs+=(p[i]+m-1)/m; if(hrs<=h) r=m; else l=m+1; } printf("%lld\\n",l); free(p); return 0; }\n',
    },
    pairs: [[[3,6,7,11],8], [[30,11,23,4,20],5], [[30,11,23,4,20],6], [[1],1], [[1000000000],2], [[10,10,10],3], [[10,10,10],6], [[312884470],968709470], [[8,8,8,8],8], [[1,1,1,1],4], [[15,25,35,45],10], [[100],100], [[9,8,7],4], [[5,10,15],6], [[2,2],2]],
    makeCase: ([p, h]) => { let l = 1, r = Math.max(...p); while (l < r) { const m = Math.floor((l + r) / 2); const hrs = p.reduce((a, x) => a + Math.ceil(x / m), 0); if (hrs <= h) r = m; else l = m + 1; } return { input: `${p.length}\n${p.join(' ')}\n${h}\n`, output: `${l}\n` }; },
    explanations: ['Speed 4 takes 1+2+2+3 = 8 hours.', 'Must eat 1 pile/hr so K = max(piles) = 30.'],
  }),

  // 7. Advanced Binary Search — Capacity To Ship Packages Within D Days
  buildIntSpec({
    slug: 'capacity-to-ship-packages-within-d-days',
    title: 'Capacity To Ship Packages Within D Days',
    description: 'Given ordered package weights weights[0..N-1] and integer days D, find the least ship weight capacity so all packages can be shipped in order within D days.',
    inputFormat: 'Line 1: N. Line 2: N positive weights. Line 3: integer D.',
    outputFormat: 'Minimum ship capacity.',
    constraints: ['1 <= D <= N <= 5 * 10^4', '1 <= weights[i] <= 500'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.monotonic-feasibility', patternIds: ['search-on-answer'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; w=d[1:1+n]; days=d[1+n]\nl,r=max(w),sum(w)\nwhile l<r:\n    m=(l+r)//2; used=1; cur=0\n    for x in w:\n        if cur+x>m: used+=1; cur=0\n        cur+=x\n    if used<=days: r=m\n    else: l=m+1\nprint(l)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] w=new int[n]; int l=0,r=0; for(int i=0;i<n;i++){ w[i]=sc.nextInt(); l=Math.max(l,w[i]); r+=w[i]; } int days=sc.nextInt(); while(l<r){ int m=l+(r-l)/2, used=1, cur=0; for(int x:w){ if(cur+x>m){used++;cur=0;} cur+=x; } if(used<=days) r=m; else l=m+1; } System.out.println(l); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> w(n); int l=0,r=0; for(int i=0;i<n;i++){ cin>>w[i]; l=max(l,w[i]); r+=w[i]; } int days; cin>>days; while(l<r){ int m=l+(r-l)/2, used=1, cur=0; for(int x:w){ if(cur+x>m){used++;cur=0;} cur+=x; } if(used<=days) r=m; else l=m+1; } cout<<l<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *w=malloc(sizeof(int)*n); int l=0,r=0; for(int i=0;i<n;i++){ scanf("%d",&w[i]); if(w[i]>l)l=w[i]; r+=w[i]; } int days; scanf("%d",&days); while(l<r){ int m=l+(r-l)/2, used=1, cur=0; for(int i=0;i<n;i++){ if(cur+w[i]>m){used++;cur=0;} cur+=w[i]; } if(used<=days) r=m; else l=m+1; } printf("%d\\n",l); free(w); return 0; }\n',
    },
    pairs: [[[1,2,3,4,5,6,7,8,9,10],5], [[3,2,2,4,1,4],3], [[1,2,3,1,1],4], [[10],1], [[5,5,5,5],2], [[5,5,5,5],4], [[1,2,3,4],1], [[100,200,300],2], [[7,2,5,10,8],2], [[1,1,1,1,1],5], [[4,4,4],1], [[9,1,9,1],2], [[2,3,4,5],2], [[6,6,6,6],2], [[12,34,67,90],2]],
    makeCase: ([w, d]) => { let l = Math.max(...w), r = w.reduce((a, b) => a + b, 0); while (l < r) { const m = Math.floor((l + r) / 2); let used = 1, cur = 0; for (const x of w) { if (cur + x > m) { used++; cur = 0; } cur += x; } if (used <= d) r = m; else l = m + 1; } return { input: `${w.length}\n${w.join(' ')}\n${d}\n`, output: `${l}\n` }; },
    explanations: ['Capacity 15 ships [1..5], [6,7], [8], [9], [10] in 5 days.', 'Capacity 6 ships in 3 days.'],
  }),

  // 8. Prefix Sums — Find Pivot Index
  buildIntSpec({
    slug: 'find-pivot-index',
    title: 'Find Pivot Index (Equilibrium Index)',
    description: 'Given an integer array nums of length N, find the leftmost 0-based index i such that the sum of elements strictly to its left equals the sum strictly to its right, or print -1 if none exists.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Leftmost pivot index or -1.',
    constraints: ['1 <= N <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; tot=sum(a); left=0\nfor i,x in enumerate(a):\n    if left==tot-left-x: print(i); break\n    left+=x\nelse: print(-1)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; long tot=0, left=0; for(int i=0;i<n;i++){ a[i]=sc.nextLong(); tot+=a[i]; } for(int i=0;i<n;i++){ if(left==tot-left-a[i]){ System.out.println(i); return; } left+=a[i]; } System.out.println(-1); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); long long tot=0, left=0; for(int i=0;i<n;i++){ cin>>a[i]; tot+=a[i]; } for(int i=0;i<n;i++){ if(left==tot-left-a[i]){ cout<<i<<"\\n"; return 0; } left+=a[i]; } cout<<"-1\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); long long tot=0,left=0; for(int i=0;i<n;i++){ scanf("%lld",&a[i]); tot+=a[i]; } int ans=-1; for(int i=0;i<n;i++){ if(left==tot-left-a[i]){ ans=i; break; } left+=a[i]; } printf("%d\\n",ans); free(a); return 0; }\n',
    },
    pairs: [[1,7,3,6,5,6], [1,2,3], [2,1,-1], [-1,-1,-1,-1,-1,0], [-1,-1,-1,-1,0,-1], [5], [0,0,0,0], [-1,-1,0,1,1,0], [10,-10,5], [3,4,0,7], [1,2,3,3], [1,-1,1,-1], [-5,5,-5,5,99], [4,2,4], [100]],
    makeCase: a => { const tot = a.reduce((s, x) => s + x, 0); let l = 0, ans = -1; for (let i = 0; i < a.length; i++) { if (l === tot - l - a[i]) { ans = i; break; } l += a[i]; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['Left sum 1+7+3 = 11 equals right sum 5+6 = 11 at index 3.', 'No valid pivot -> -1.'],
  }),

  // 9. Prefix Sums — Subarray Sum Equals K
  buildIntSpec({
    slug: 'subarray-sum-equals-k',
    title: 'Subarray Sum Equals K',
    description: 'Given an integer array nums of length N (which may include negative values and zeros) and integer K, count the total number of contiguous subarrays whose sum equals K.',
    inputFormat: 'Line 1: N. Line 2: N integers. Line 3: integer K.',
    outputFormat: 'Total count of subarrays summing to K.',
    constraints: ['1 <= N <= 10^5', '-10^4 <= nums[i] <= 10^4', '-10^9 <= K <= 10^9'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.subarray-sum-hashing', patternIds: ['cumulative-frequency'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; k=d[1+n]\nm={0:1}; pref=0; ans=0\nfor x in a:\n    pref+=x; ans+=m.get(pref-k,0); m[pref]=m.get(pref,0)+1\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long k=sc.nextLong(); HashMap<Long,Long> m=new HashMap<>(); m.put(0L,1L); long pref=0,ans=0; for(long x:a){ pref+=x; ans+=m.getOrDefault(pref-k,0L); m.put(pref,m.getOrDefault(pref,0L)+1L); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long k; cin>>k; unordered_map<long long,long long> m; m[0]=1; long long pref=0,ans=0; for(long long x:a){ pref+=x; if(m.count(pref-k)) ans+=m[pref-k]; m[pref]++; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long k; scanf("%lld",&k); long long ans=0; for(int i=0;i<n;i++){ long long s=0; for(int j=i;j<n;j++){ s+=a[j]; if(s==k) ans++; } } printf("%lld\\n",ans); free(a); return 0; }\n',
    },
    pairs: [[[1,1,1],2], [[1,2,3],3], [[0,0,0],0], [[-1,-1,1],0], [[3,4,7,2,-3,1,4,2],7], [[5],5], [[5],0], [[1,-1,1,-1,1],0], [[2,2,2,2],4], [[1,2,1,2,1],3], [[-2,-1,0,1,2],0], [[10,2,-2,-20,10],-10], [[4,5,0,-2,-3,1],5], [[100,-50,50,-100],0], [[7,7,7],14]],
    makeCase: ([a, k]) => { const m = new Map([[0, 1]]); let p = 0, ans = 0; for (const x of a) { p += x; ans += m.get(p - k) || 0; m.set(p, (m.get(p) || 0) + 1); } return { input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: `${ans}\n` }; },
    explanations: ['[1,1] at indices [0..1] and [1..2] sum to 2.', '[1,2] and [3] sum to 3.'],
  }),

  // 10. Prefix Sums — Static Range Sum Queries
  buildIntSpec({
    slug: 'int-prefix-range-queries',
    title: 'Static Range Sum Queries',
    description: 'Given an array A of N integers and Q queries [L, R] (0-based inclusive), answer each query with the sum A[L] + A[L+1] + ... + A[R] in O(1) per query using prefix sums.',
    inputFormat: 'Line 1: N and Q. Line 2: N integers. Next Q lines: `L R` (0-based).',
    outputFormat: 'Q lines, one sum per query.',
    constraints: ['1 <= N, Q <= 10^5', '-10^9 <= A[i] <= 10^9', '0 <= L <= R < N'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.range-sums', patternIds: ['range-sum'],
    sourceType: 'master_generated',
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,q=d[0],d[1]; a=d[2:2+n]; p=[0]*(n+1)\nfor i in range(n): p[i+1]=p[i]+a[i]\nout=[]\nfor i in range(q): l,r=d[2+n+2*i],d[2+n+2*i+1]; out.append(str(p[r+1]-p[l]))\nprint("\\n".join(out))\n',
      java: 'import java.io.*; import java.util.*; public class Solution { public static void main(String[] args) throws Exception { Scanner sc=new Scanner(System.in); int n=sc.nextInt(), q=sc.nextInt(); long[] p=new long[n+1]; for(int i=0;i<n;i++) p[i+1]=p[i]+sc.nextLong(); StringBuilder sb=new StringBuilder(); for(int i=0;i<q;i++){ int l=sc.nextInt(), r=sc.nextInt(); sb.append(p[r+1]-p[l]).append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,q; cin>>n>>q; vector<long long> p(n+1,0); for(int i=0;i<n;i++){ long long x; cin>>x; p[i+1]=p[i]+x; } for(int i=0;i<q;i++){ int l,r; cin>>l>>r; cout<<(p[r+1]-p[l])<<"\\n"; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,q; if(scanf("%d %d",&n,&q)!=2) return 0; long long *p=calloc(n+1,sizeof(long long)); for(int i=0;i<n;i++){ long long x; scanf("%lld",&x); p[i+1]=p[i]+x; } for(int i=0;i<q;i++){ int l,r; scanf("%d %d",&l,&r); printf("%lld\\n",p[r+1]-p[l]); } free(p); return 0; }\n',
    },
    pairs: [
      [[2,4,6,8,10], [[0,2],[1,4],[0,4]]],
      [[5], [[0,0]]],
      [[-5,10,-3,7], [[0,1],[2,3],[0,3]]],
      [[1000000000,1000000000,1000000000], [[0,2],[1,1]]],
      [[1,-1,1,-1], [[0,3],[0,1],[1,2]]],
      [[0,0,0], [[0,2]]],
      [[3,1,4,1,5,9], [[2,5],[0,0],[5,5]]],
      [[-10,-20,-30], [[0,2],[1,2]]],
      [[7,2,9], [[0,1],[1,2]]],
      [[10,20,30,40,50], [[0,4],[2,2],[3,4]]],
      [[1,2,3,4,5,6], [[0,2],[3,5]]],
      [[99], [[0,0]]],
      [[-100,100,-100], [[0,1],[0,2]]],
      [[5,4,3,2,1], [[1,3]]],
      [[8,0,-8,8], [[0,3],[1,2]]],
    ],
    makeCase: ([a, qs]) => { const p = [0]; for (const x of a) p.push(p[p.length - 1] + x); const out = qs.map(([l, r]) => p[r + 1] - p[l]); return { input: `${a.length} ${qs.length}\n${a.join(' ')}\n${qs.map(q => q.join(' ')).join('\n')}\n`, output: `${out.join('\n')}\n` }; },
    explanations: ['[0,2] -> 2+4+6 = 12; [1,4] -> 28; [0,4] -> 30.', 'Single element [0,0] -> 5.'],
  }),

  // 11. Stack & Queue — Daily Temperatures
  buildIntSpec({
    slug: 'daily-temperatures',
    title: 'Daily Temperatures (Wait Days for Warmer Day)',
    description: 'Given an array temperatures of length N, return an array where answer[i] is the number of days you must wait after day i for a strictly warmer temperature (or 0 if none exists).',
    inputFormat: 'Line 1: N. Line 2: N integer temperatures.',
    outputFormat: 'N space-separated integers.',
    constraints: ['1 <= N <= 10^5', '30 <= temperatures[i] <= 100'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', patternIds: ['monotonic-decreasing-stack'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nt=d[1:1+d[0]]; ans=[0]*len(t); st=[]\nfor i,x in enumerate(t):\n    while st and t[st[-1]]<x: idx=st.pop(); ans[idx]=i-idx\n    st.append(i)\nprint(" ".join(map(str,ans)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] t=new int[n], ans=new int[n], st=new int[n]; int top=0; for(int i=0;i<n;i++){ t[i]=sc.nextInt(); while(top>0&&t[st[top-1]]<t[i]){ int idx=st[--top]; ans[idx]=i-idx; } st[top++]=i; } StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(ans[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> t(n),ans(n,0),st; for(int i=0;i<n;i++){ cin>>t[i]; while(!st.empty()&&t[st.back()]<t[i]){ ans[st.back()]=i-st.back(); st.pop_back(); } st.push_back(i); } for(int i=0;i<n;i++) cout<<(i?" ":"")<<ans[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *t=malloc(sizeof(int)*n), *ans=calloc(n,sizeof(int)), *st=malloc(sizeof(int)*n), top=0; for(int i=0;i<n;i++){ scanf("%d",&t[i]); while(top>0&&t[st[top-1]]<t[i]){ int idx=st[--top]; ans[idx]=i-idx; } st[top++]=i; } for(int i=0;i<n;i++) printf("%s%d",i?" ":"",ans[i]); putchar(\'\\n\'); free(t); free(ans); free(st); return 0; }\n',
    },
    pairs: [[73,74,75,71,69,72,76,73], [30,40,50,60], [60,50,40,30], [70], [55,55,55], [40,35,32,38,45], [89,62,70,58,47,47,46,76,100,70], [50,60], [60,50], [30,30,31], [100,99,98,97,100], [34,80,80,34,34], [75,71,69,69,72], [30,100], [45,50,45,60]],
    makeCase: t => { const a = Array(t.length).fill(0), st = []; for (let i = 0; i < t.length; i++) { while (st.length && t[st[st.length - 1]] < t[i]) { const idx = st.pop(); a[idx] = i - idx; } st.push(i); } return { input: `${t.length}\n${t.join(' ')}\n`, output: `${a.join(' ')}\n` }; },
    explanations: ['Day 0 waits 1 day; day 2 waits 4 days until 76.', 'Strictly increasing array waits 1 day at each index except last.'],
  }),

  // 12. Stack & Queue — Asteroid Collision
  buildIntSpec({
    slug: 'asteroid-collision',
    title: 'Asteroid Collision',
    description: 'Given N non-zero integers representing asteroids (absolute value is size, positive moves right, negative moves left), find the final state after all collisions (smaller explodes, equal both explode). Print surviving asteroids separated by spaces, or NONE if none survive.',
    inputFormat: 'Line 1: N. Line 2: N non-zero integers.',
    outputFormat: 'Surviving asteroids separated by single spaces, or NONE.',
    constraints: ['1 <= N <= 10^5', '-1000 <= asteroids[i] <= 1000', 'asteroids[i] != 0'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.stack', patternIds: ['monotonic-increasing-stack'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nst=[]\nfor x in d[1:1+d[0]]:\n    alive=True\n    while alive and st and st[-1]>0 and x<0:\n        if st[-1]<-x: st.pop(); continue\n        elif st[-1]==-x: st.pop()\n        alive=False\n    if alive: st.append(x)\nprint(" ".join(map(str,st)) if st else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] st=new int[n]; int top=0; for(int i=0;i<n;i++){ int x=sc.nextInt(); boolean alive=true; while(alive&&top>0&&st[top-1]>0&&x<0){ if(st[top-1]<-x){top--;continue;} else if(st[top-1]==-x) top--; alive=false; } if(alive) st[top++]=x; } if(top==0){System.out.println("NONE"); return;} StringBuilder sb=new StringBuilder(); for(int i=0;i<top;i++){if(i>0)sb.append(" ");sb.append(st[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> st; for(int i=0;i<n;i++){ int x; cin>>x; bool alive=true; while(alive&&!st.empty()&&st.back()>0&&x<0){ if(st.back()<-x){st.pop_back();continue;} else if(st.back()==-x) st.pop_back(); alive=false; } if(alive) st.push_back(x); } if(st.empty()) cout<<"NONE\\n"; else{ for(size_t i=0;i<st.size();i++) cout<<(i?" ":"")<<st[i]; cout<<"\\n"; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *st=malloc(sizeof(int)*n), top=0; for(int i=0;i<n;i++){ int x,alive=1; scanf("%d",&x); while(alive&&top>0&&st[top-1]>0&&x<0){ if(st[top-1]<-x){top--;continue;} else if(st[top-1]==-x) top--; alive=0; } if(alive) st[top++]=x; } if(top==0) puts("NONE"); else{ for(int i=0;i<top;i++) printf("%s%d",i?" ":"",st[i]); putchar(\'\\n\'); } free(st); return 0; }\n',
    },
    pairs: [[5,10,-5], [8,-8], [10,2,-5], [-2,-1,1,2], [-2,-2,1,-2], [1,-2,-2,-2], [5], [-5], [1,2,3,-10], [10,-1,-2,-3], [4,5,-5,-4], [3,2,-2], [-1,1], [8,-4,2,-9], [1,1,-1,-1]],
    makeCase: a => { const st = []; for (const x of a) { let alive = true; while (alive && st.length && st[st.length - 1] > 0 && x < 0) { if (st[st.length - 1] < -x) { st.pop(); continue; } if (st[st.length - 1] === -x) st.pop(); alive = false; } if (alive) st.push(x); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${st.length ? st.join(' ') : 'NONE'}\n` }; },
    explanations: ['10 collides with -5 leaving 5 and 10.', 'Equal sizes 8 and -8 destroy each other -> NONE.'],
  }),

  // 13. Stack & Queue — Min Stack Command Simulation
  buildIntSpec({
    slug: 'int-stack-min-stack',
    title: 'Min Stack Operations Simulation',
    description: 'Implement a Min Stack supporting Q operations: `PUSH x`, `POP`, `TOP`, and `MIN`. Print one line for each `TOP` and `MIN` query.',
    inputFormat: 'Line 1: Q. Next Q lines: one operation (`PUSH x`, `POP`, `TOP`, or `MIN`) per line.',
    outputFormat: 'One line per `TOP` or `MIN` query printing the integer result.',
    constraints: ['1 <= Q <= 5 * 10^4', '-10^9 <= x <= 10^9', 'POP/TOP/MIN only called on non-empty stack'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.stack', patternIds: ['fifo'],
    sourceType: 'master_generated',
    referenceSolutions: {
      python: 'import sys\nd=sys.stdin.read().splitlines(); q=int(d[0]); st=[]; mn=[]; out=[]\nfor line in d[1:1+q]:\n    p=line.split()\n    if p[0]=="PUSH": v=int(p[1]); st.append(v); mn.append(v if not mn else min(v,mn[-1]))\n    elif p[0]=="POP": st.pop(); mn.pop()\n    elif p[0]=="TOP": out.append(str(st[-1]))\n    elif p[0]=="MIN": out.append(str(mn[-1]))\nprint("\\n".join(out))\n',
      java: 'import java.io.*; import java.util.*; public class Solution { public static void main(String[] args) throws Exception { BufferedReader br=new BufferedReader(new InputStreamReader(System.in)); int q=Integer.parseInt(br.readLine().trim()); long[] st=new long[q], mn=new long[q]; int top=0; StringBuilder sb=new StringBuilder(); for(int i=0;i<q;i++){ String[] p=br.readLine().trim().split(" "); if(p[0].equals("PUSH")){ long v=Long.parseLong(p[1]); st[top]=v; mn[top]=top==0?v:Math.min(v,mn[top-1]); top++; } else if(p[0].equals("POP")) top--; else if(p[0].equals("TOP")) sb.append(st[top-1]).append("\\n"); else if(p[0].equals("MIN")) sb.append(mn[top-1]).append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int q; cin>>q; vector<long long> st,mn; string op; while(q--){ cin>>op; if(op=="PUSH"){ long long v; cin>>v; st.push_back(v); mn.push_back(mn.empty()?v:min(v,mn.back())); } else if(op=="POP"){ st.pop_back(); mn.pop_back(); } else if(op=="TOP"){ cout<<st.back()<<"\\n"; } else{ cout<<mn.back()<<"\\n"; } } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void){ int q; if(scanf("%d",&q)!=1) return 0; long long *st=malloc(sizeof(long long)*q), *mn=malloc(sizeof(long long)*q); int top=0; char op[16]; for(int i=0;i<q;i++){ scanf("%15s",op); if(!strcmp(op,"PUSH")){ long long v; scanf("%lld",&v); st[top]=v; mn[top]=top==0?v:(v<mn[top-1]?v:mn[top-1]); top++; } else if(!strcmp(op,"POP")) top--; else if(!strcmp(op,"TOP")) printf("%lld\\n",st[top-1]); else printf("%lld\\n",mn[top-1]); } free(st); free(mn); return 0; }\n',
    },
    pairs: [
      ['PUSH -2','PUSH 0','PUSH -3','MIN','POP','TOP','MIN'],
      ['PUSH 5','TOP','MIN'],
      ['PUSH 10','PUSH 5','PUSH 5','MIN','POP','MIN','POP','MIN'],
      ['PUSH 1000000000','PUSH -1000000000','MIN','POP','TOP','MIN'],
      ['PUSH 4','PUSH 3','PUSH 2','PUSH 1','MIN','POP','MIN','POP','MIN'],
      ['PUSH 1','POP','PUSH 9','MIN','TOP'],
      ['PUSH -5','PUSH -5','MIN','POP','MIN'],
      ['PUSH 7','MIN','PUSH 8','MIN','TOP'],
      ['PUSH 0','PUSH -1','TOP','MIN','POP','TOP'],
      ['PUSH 20','PUSH 10','PUSH 30','MIN','POP','TOP'],
      ['PUSH -10','MIN'],
      ['PUSH 3','PUSH 1','PUSH 2','MIN','POP','MIN','POP','MIN'],
      ['PUSH 50','PUSH 40','POP','MIN','PUSH 60','TOP'],
      ['PUSH 2','PUSH 2','POP','TOP','MIN'],
      ['PUSH 99','PUSH -99','MIN','TOP'],
    ],
    makeCase: ops => { const st = [], mn = [], out = []; for (const op of ops) { const p = op.split(' '); if (p[0] === 'PUSH') { const v = Number(p[1]); st.push(v); mn.push(mn.length ? Math.min(v, mn[mn.length - 1]) : v); } else if (p[0] === 'POP') { st.pop(); mn.pop(); } else if (p[0] === 'TOP') out.push(st[st.length - 1]); else out.push(mn[mn.length - 1]); } return { input: `${ops.length}\n${ops.join('\n')}\n`, output: `${out.join('\n')}\n` }; },
    explanations: ['After [-2,0,-3], MIN=-3; after POP, TOP=0, MIN=-2.', 'Single PUSH 5 has TOP=5 and MIN=5.'],
  }),

  // 14. Heaps — Kth Largest Element
  buildIntSpec({
    slug: 'kth-largest-element-in-an-array',
    title: 'Kth Largest Element in Array',
    description: 'Given an integer array nums of length N and integer K, print the Kth largest element in sorted descending order (counting duplicates).',
    inputFormat: 'Line 1: N. Line 2: N integers. Line 3: K.',
    outputFormat: 'Single Kth largest integer.',
    constraints: ['1 <= K <= N <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    primaryTopicId: 'heaps', subtopicId: 'heaps.kth-order', patternIds: ['top-k'],
    referenceSolutions: {
      python: 'import sys, heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; k=d[1+n]\nh=a[:k]; heapq.heapify(h)\nfor x in a[k:]:\n    if x>h[0]: heapq.heapreplace(h,x)\nprint(h[0])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); int k=sc.nextInt(); PriorityQueue<Long> pq=new PriorityQueue<>(); for(long x:a){ pq.add(x); if(pq.size()>k) pq.poll(); } System.out.println(pq.peek()); } }\n',
      cpp: '#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; int k; cin>>k; priority_queue<long long,vector<long long>,greater<long long>> pq; for(long long x:a){ pq.push(x); if((int)pq.size()>k) pq.pop(); } cout<<pq.top()<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (b>a)-(b<a); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); int k; scanf("%d",&k); qsort(a,n,sizeof(long long),cmp); printf("%lld\\n",a[k-1]); free(a); return 0; }\n',
    },
    pairs: [[[3,2,1,5,6,4],2], [[3,2,3,1,2,4,5,5,6],4], [[5],1], [[-1,2,0],2], [[-1,-2,-3,-4],1], [[-1,-2,-3,-4],4], [[7,7,7,7],3], [[10,20,30,40,50],1], [[10,20,30,40,50],5], [[-1000000000,1000000000],1], [[9,1,8,2,7,3],3], [[2,1],2], [[4,4,2,2],2], [[8,5,3,9,1],2], [[0,0,0,1],1]],
    makeCase: ([a, k]) => { const s = [...a].sort((x, y) => y - x); return { input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: `${s[k - 1]}\n` }; },
    explanations: ['2nd largest in [6,5,4,3,2,1] is 5.', '4th largest in [6,5,5,4,...] is 4.'],
  }),

  // 15. Heaps — Top K Frequent Elements (deterministic tie-break)
  buildIntSpec({
    slug: 'top-k-frequent-elements',
    title: 'Top K Frequent Elements (Sorted Descending Freq)',
    description: 'Given an integer array nums of length N and integer K, print the K most frequent distinct elements sorted in descending order of frequency (breaking frequency ties by smaller numeric value first).',
    inputFormat: 'Line 1: N. Line 2: N integers. Line 3: K.',
    outputFormat: 'K integers separated by single spaces.',
    constraints: ['1 <= K <= distinct(nums) <= N <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    primaryTopicId: 'heaps', subtopicId: 'heaps.top-k', patternIds: ['top-k', 'frequency-map'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; k=d[1+n]\nc=Counter(a)\nres=sorted(c.keys(), key=lambda x:(-c[x],x))[:k]\nprint(" ".join(map(str,res)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); HashMap<Long,Integer> m=new HashMap<>(); for(int i=0;i<n;i++){ long x=sc.nextLong(); m.put(x,m.getOrDefault(x,0)+1); } int k=sc.nextInt(); List<Long> keys=new ArrayList<>(m.keySet()); keys.sort((a,b)->{ int df=m.get(b)-m.get(a); return df!=0?df:Long.compare(a,b); }); StringBuilder sb=new StringBuilder(); for(int i=0;i<k;i++){ if(i>0)sb.append(" "); sb.append(keys.get(i)); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; unordered_map<long long,int> m; long long x; for(int i=0;i<n;i++){ cin>>x; m[x]++; } int k; cin>>k; vector<pair<int,long long>> v; for(auto& [val,f]:m) v.push_back({f,val}); sort(v.begin(),v.end(),[](auto&a,auto&b){ return a.first!=b.first ? a.first>b.first : a.second<b.second; }); for(int i=0;i<k;i++) cout<<(i?" ":"")<<v[i].second; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmpv(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (a>b)-(a<b); }\ntypedef struct { long long v; int f; } Item;\nint cmpi(const void*x,const void*y){ const Item*a=x,*b=y; if(a->f!=b->f) return b->f-a->f; return (a->v>b->v)-(a->v<b->v); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); int k; scanf("%d",&k); qsort(a,n,sizeof(long long),cmpv); Item *it=malloc(sizeof(Item)*n); int m=0; for(int i=0;i<n;){ int j=i; while(j<n&&a[j]==a[i])j++; it[m++]=(Item){a[i],j-i}; i=j; } qsort(it,m,sizeof(Item),cmpi); for(int i=0;i<k;i++) printf("%s%lld",i?" ":"",it[i].v); putchar(\'\\n\'); free(a); free(it); return 0; }\n',
    },
    pairs: [[[1,1,1,2,2,3],2], [[1],1], [[4,4,5,5,6],2], [[-1,-1,2,2,2,3],1], [[9,9,9,8,8,7],2], [[5,3,5,2,5,3],2], [[10,20,30],3], [[1000000000,-1000000000,1000000000],1], [[7,7,8,8,9,9],2], [[1,2,2,3,3,3,4,4,4,4],3], [[0,0,0,1,1,2],2], [[11,12,11,13],1], [[-5,-5,-4,-4,-4],1], [[2,1,2,1,2],1], [[6,6,5,5,4],2]],
    makeCase: ([a, k]) => { const m = new Map(); for (const x of a) m.set(x, (m.get(x) || 0) + 1); const res = [...m.keys()].sort((x, y) => (m.get(y) - m.get(x)) || (x - y)).slice(0, k); return { input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: `${res.join(' ')}\n` }; },
    explanations: ['1 (freq 3) and 2 (freq 2) are top 2.', 'Single element [1] -> 1.'],
  }),

  // 16. Heaps — Last Stone Weight
  buildIntSpec({
    slug: 'last-stone-weight',
    title: 'Last Stone Weight',
    description: 'Given stone weights stones[0..N-1], repeatedly smash the two heaviest stones x <= y: if x == y both shatter; otherwise stone of weight y - x remains. Print the weight of the last remaining stone, or 0 if none remain.',
    inputFormat: 'Line 1: N. Line 2: N positive integers.',
    outputFormat: 'Final stone weight or 0.',
    constraints: ['1 <= N <= 10^4', '1 <= stones[i] <= 10^4'],
    primaryTopicId: 'heaps', subtopicId: 'heaps.max-heap', patternIds: ['top-k'],
    referenceSolutions: {
      python: 'import sys, heapq\nd=list(map(int,sys.stdin.read().split()))\nh=[-x for x in d[1:1+d[0]]]; heapq.heapify(h)\nwhile len(h)>1:\n    y=-heapq.heappop(h); x=-heapq.heappop(h)\n    if y!=x: heapq.heappush(h,-(y-x))\nprint(-h[0] if h else 0)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); PriorityQueue<Integer> pq=new PriorityQueue<>(Collections.reverseOrder()); for(int i=0;i<n;i++) pq.add(sc.nextInt()); while(pq.size()>1){ int y=pq.poll(), x=pq.poll(); if(y!=x) pq.add(y-x); } System.out.println(pq.isEmpty()?0:pq.peek()); } }\n',
      cpp: '#include <iostream>\n#include <queue>\nusing namespace std;\nint main(){ int n,x; cin>>n; priority_queue<int> pq; for(int i=0;i<n;i++){ cin>>x; pq.push(x); } while(pq.size()>1){ int y=pq.top(); pq.pop(); int a=pq.top(); pq.pop(); if(y!=a) pq.push(y-a); } cout<<(pq.empty()?0:pq.top())<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=malloc(sizeof(int)*n); for(int i=0;i<n;i++) scanf("%d",&a[i]); while(n>1){ int m1=0; for(int i=1;i<n;i++) if(a[i]>a[m1]) m1=i; int y=a[m1]; a[m1]=a[--n]; int m2=0; for(int i=1;i<n;i++) if(a[i]>a[m2]) m2=i; int x=a[m2]; a[m2]=a[--n]; if(y!=x) a[n++]=y-x; } printf("%d\\n", n?a[0]:0); free(a); return 0; }\n',
    },
    pairs: [[2,7,4,1,8,1], [1], [2,2], [10,4,2,10], [3,7,2], [9,3,2,10], [5,5,5,5], [100,50,25], [8,8,2], [1,3], [6,2,4,8], [10,1,1,1], [15,10,5], [10000,9999], [4,4,4]],
    makeCase: a => { const s = [...a]; while (s.length > 1) { s.sort((x, y) => x - y); const y = s.pop(), x = s.pop(); if (y !== x) s.push(y - x); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${s.length ? s[0] : 0}\n` }; },
    explanations: ['7&8->1, 4&2->2, 2&1->1, 1&1->0 leaving 1.', 'Single stone 1 remains.'],
  }),

  // 17. Backtracking — Subsets (lexicographical sorted lines)
  buildIntSpec({
    slug: 'subsets',
    title: 'All Subsets (Lexicographical Order)',
    description: 'Given N distinct sorted integers, generate all 2^N subsets cleanly ordered lexicographically by subset sequence (represent the empty subset as `EMPTY`).',
    inputFormat: 'Line 1: N. Line 2: N distinct strictly increasing integers.',
    outputFormat: '2^N lines in lexicographical order; print `EMPTY` for the empty subset.',
    constraints: ['1 <= N <= 10', '-100 <= nums[i] <= 100'],
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', patternIds: ['subsets'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; cur=[]\ndef bt(idx):\n    print("EMPTY" if not cur else " ".join(map(str,cur)))\n    for i in range(idx,n):\n        cur.append(a[i]); bt(i+1); cur.pop()\nbt(0)\n',
      java: 'import java.util.*; public class Solution { static StringBuilder sb=new StringBuilder(); static List<Integer> cur=new ArrayList<>(); static void bt(int[] a,int idx){ if(cur.isEmpty()) sb.append("EMPTY\\n"); else{ for(int i=0;i<cur.size();i++){if(i>0)sb.append(" "); sb.append(cur.get(i));} sb.append("\\n"); } for(int i=idx;i<a.length;i++){ cur.add(a[i]); bt(a,i+1); cur.remove(cur.size()-1); } } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt(); bt(a,0); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nvector<int> a,cur;\nvoid bt(int idx){ if(cur.empty()) cout<<"EMPTY\\n"; else{ for(size_t i=0;i<cur.size();i++) cout<<(i?" ":"")<<cur[i]; cout<<"\\n"; } for(int i=idx;i<(int)a.size();i++){ cur.push_back(a[i]); bt(i+1); cur.pop_back(); } }\nint main(){ int n; cin>>n; a.resize(n); for(int i=0;i<n;i++) cin>>a[i]; bt(0); }\n',
      c: '#include <stdio.h>\nint n, a[16], cur[16], clen=0;\nvoid bt(int idx){ if(clen==0) puts("EMPTY"); else{ for(int i=0;i<clen;i++) printf("%s%d",i?" ":"",cur[i]); putchar(\'\\n\'); } for(int i=idx;i<n;i++){ cur[clen++]=a[i]; bt(i+1); clen--; } }\nint main(void){ if(scanf("%d",&n)==1){ for(int i=0;i<n;i++) scanf("%d",&a[i]); bt(0); } return 0; }\n',
    },
    pairs: [[1,2,3], [0], [1,2], [-1,0,1], [2,4,6,8], [10,20], [-5,5], [1,2,3,4], [5,10,15], [-3,-2,-1], [7,9], [0,2,4], [1,3,5,7], [42], [1,10,100]],
    makeCase: a => { const lines = []; const cur = []; const bt = idx => { lines.push(cur.length ? cur.join(' ') : 'EMPTY'); for (let i = idx; i < a.length; i++) { cur.push(a[i]); bt(i + 1); cur.pop(); } }; bt(0); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${lines.join('\n')}\n` }; },
    explanations: ['Backtracking in index order prints all 8 subsets of [1,2,3] lexicographically.', 'Single element [0] -> EMPTY then 0.'],
  }),

  // 18. Backtracking — Permutations (lexicographical order)
  buildIntSpec({
    slug: 'permutations',
    title: 'All Permutations (Lexicographical Order)',
    description: 'Given N distinct ascending integers, print all N! permutations in strictly lexicographical order, one permutation per line.',
    inputFormat: 'Line 1: N. Line 2: N distinct strictly increasing integers.',
    outputFormat: 'N! lines in lexicographical order.',
    constraints: ['1 <= N <= 6', '-100 <= nums[i] <= 100'],
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.permutations', patternIds: ['permutations'],
    referenceSolutions: {
      python: 'import sys, itertools\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nfor p in itertools.permutations(a): print(" ".join(map(str,p)))\n',
      java: 'import java.util.*; public class Solution { static StringBuilder sb=new StringBuilder(); static int[] a,cur; static boolean[] u; static void bt(int d){ if(d==a.length){ for(int i=0;i<cur.length;i++){if(i>0)sb.append(" ");sb.append(cur[i]);} sb.append("\\n"); return; } for(int i=0;i<a.length;i++) if(!u[i]){ u[i]=true; cur[d]=a[i]; bt(d+1); u[i]=false; } } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); a=new int[n]; cur=new int[n]; u=new boolean[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt(); bt(0); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++) cin>>a[i]; do{ for(int i=0;i<n;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; } while(next_permutation(a.begin(),a.end())); }\n',
      c: '#include <stdio.h>\nint n, a[10], cur[10], u[10];\nvoid bt(int d){ if(d==n){ for(int i=0;i<n;i++) printf("%s%d",i?" ":"",cur[i]); putchar(\'\\n\'); return; } for(int i=0;i<n;i++) if(!u[i]){ u[i]=1; cur[d]=a[i]; bt(d+1); u[i]=0; } }\nint main(void){ if(scanf("%d",&n)==1){ for(int i=0;i<n;i++) scanf("%d",&a[i]); bt(0); } return 0; }\n',
    },
    pairs: [[1,2,3], [0,1], [5], [-1,0,1], [1,2,3,4], [10,20], [-2,2], [3,6,9], [1,5], [-3,-1,2], [0,2,4,6], [7,8,9], [4,5], [2,4,8], [100]],
    makeCase: a => { const out = [], u = Array(a.length).fill(false), c = []; const bt = () => { if (c.length === a.length) { out.push(c.join(' ')); return; } for (let i = 0; i < a.length; i++) if (!u[i]) { u[i] = true; c.push(a[i]); bt(); c.pop(); u[i] = false; } }; bt(); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${out.join('\n')}\n` }; },
    explanations: ['3! = 6 permutations listed lexicographically.', '[0,1] yields 0 1 then 1 0.'],
  }),

  // 19. Backtracking — Generate Parentheses (lexicographical order)
  buildIntSpec({
    slug: 'generate-parentheses',
    title: 'Generate Balanced Parentheses (Sorted Order)',
    description: 'Given N pairs of parentheses, generate all well-formed balanced parentheses combinations in lexicographical order (`(` precedes `)`), one per line.',
    inputFormat: 'Single integer N.',
    outputFormat: 'All valid combinations in lexicographical order, one per line.',
    constraints: ['1 <= N <= 8'],
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.decision-trees', patternIds: ['constraint-search'],
    referenceSolutions: {
      python: 'n=int(input()); out=[]\ndef bt(s,o,c):\n    if len(s)==2*n: out.append(s); return\n    if o<n: bt(s+"(",o+1,c)\n    if c<o: bt(s+")",o,c+1)\nbt("",0,0)\nprint("\\n".join(out))\n',
      java: 'import java.util.*; public class Solution { static StringBuilder sb=new StringBuilder(); static void bt(char[] s,int i,int o,int c,int n){ if(i==2*n){sb.append(s).append("\\n"); return;} if(o<n){s[i]=\'(\'; bt(s,i+1,o+1,c,n);} if(c<o){s[i]=\')\'; bt(s,i+1,o,c+1,n);} } public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); bt(new char[2*n],0,0,0,n); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nstring cur;\nvoid bt(int o,int c,int n){ if((int)cur.size()==2*n){cout<<cur<<"\\n"; return;} if(o<n){cur.push_back(\'(\'); bt(o+1,c,n); cur.pop_back();} if(c<o){cur.push_back(\')\'); bt(o,c+1,n); cur.pop_back();} }\nint main(){ int n; cin>>n; bt(0,0,n); }\n',
      c: '#include <stdio.h>\nchar s[32]; int n;\nvoid bt(int i,int o,int c){ if(i==2*n){ s[i]=0; puts(s); return; } if(o<n){s[i]=\'(\'; bt(i+1,o+1,c);} if(c<o){s[i]=\')\'; bt(i+1,o,c+1);} }\nint main(void){ if(scanf("%d",&n)==1) bt(0,0,0); return 0; }\n',
    },
    pairs: [3, 1, 2, 4, 5, 6, 7, 8],
    makeCase: n => { const out = []; const bt = (s, o, c) => { if (s.length === 2 * n) { out.push(s); return; } if (o < n) bt(s + '(', o + 1, c); if (c < o) bt(s + ')', o, c + 1); }; bt('', 0, 0); return { input: `${n}\n`, output: `${out.join('\n')}\n` }; },
    explanations: ['Catalan(3) = 5 strings emitted in lexicographical order.', 'N = 1 emits `()`.'],
  }),

  // 20. Greedy — Jump Game
  buildIntSpec({
    slug: 'jump-game',
    title: 'Jump Game (Reach Last Index)',
    description: 'Given an integer array nums where nums[i] is your maximum jump length from index i, print "true" if you can reach index N - 1 starting from index 0, otherwise "false".',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^5', '0 <= nums[i] <= 10^5'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['interval-selection'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; reach=0\nfor i,x in enumerate(a):\n    if i>reach: print("false"); sys.exit(0)\n    if i+x>reach: reach=i+x\nprint("true")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int reach=0; boolean ok=true; for(int i=0;i<n;i++){ int x=sc.nextInt(); if(i>reach) ok=false; if(ok && i+x>reach) reach=i+x; } System.out.println(ok?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x,reach=0; cin>>n; bool ok=true; for(int i=0;i<n;i++){ cin>>x; if(i>reach) ok=false; if(ok) reach=max(reach,i+x); } cout<<(ok?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ int x,reach=0,ok=1; for(int i=0;i<n;i++){ scanf("%d",&x); if(i>reach) ok=0; if(ok&&i+x>reach) reach=i+x; } puts(ok?"true":"false"); } return 0; }\n',
    },
    pairs: [[2,3,1,1,4], [3,2,1,0,4], [0], [1], [0,1], [2,0,0], [1,1,1,0], [1,0,1,0], [2,5,0,0], [1,2,0,1,0], [5,0,0,0,0,0], [4,0,0,0,0], [0,0,0], [3,0,8,2,0,0,1], [2,0]],
    makeCase: a => { let r = 0, ok = true; for (let i = 0; i < a.length; i++) { if (i > r) { ok = false; break; } r = Math.max(r, i + a[i]); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['Jump 0->1->4 reaches end.', 'All paths get stuck on index 3 (value 0).'],
  }),

  // 21. Greedy — Jump Game II
  buildIntSpec({
    slug: 'jump-game-ii',
    title: 'Jump Game II (Minimum Jumps)',
    description: 'Given a non-negative integer array nums where you are guaranteed to reach index N - 1, compute the minimum number of jumps from index 0 to index N - 1.',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: 'Minimum integer number of jumps.',
    constraints: ['1 <= N <= 10^5', 'Target N - 1 is always reachable'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['interval-selection'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; jumps=0; end=0; far=0\nfor i in range(len(a)-1):\n    far=max(far,i+a[i])\n    if i==end: jumps+=1; end=far\nprint(jumps)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt(); int jumps=0,end=0,far=0; for(int i=0;i<n-1;i++){ far=Math.max(far,i+a[i]); if(i==end){jumps++;end=far;} } System.out.println(jumps); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++) cin>>a[i]; int jumps=0,end=0,far=0; for(int i=0;i<n-1;i++){ far=max(far,i+a[i]); if(i==end){jumps++;end=far;} } cout<<jumps<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=malloc(sizeof(int)*n); for(int i=0;i<n;i++) scanf("%d",&a[i]); int jumps=0,end=0,far=0; for(int i=0;i<n-1;i++){ if(i+a[i]>far) far=i+a[i]; if(i==end){jumps++;end=far;} } printf("%d\\n",jumps); free(a); return 0; }\n',
    },
    pairs: [[2,3,1,1,4], [2,3,0,1,4], [1], [1,1,1,1], [4,1,1,1,1], [2,1], [1,2,3], [3,4,3,2,5,4,3], [1,2,1,1,1], [5,9,3,2,1,0,2,3,3,1,0,0], [2,1,1,1], [10,1,1,1,1], [3,2,1,1], [1,3,2,1], [2,2,2,2]],
    makeCase: a => { let j = 0, end = 0, far = 0; for (let i = 0; i < a.length - 1; i++) { far = Math.max(far, i + a[i]); if (i === end) { j++; end = far; } } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${j}\n` }; },
    explanations: ['2 jumps: index 0 -> 1 -> 4.', '2 jumps: index 0 -> 1 -> 4.'],
  }),

  // 22. Greedy — Merge Intervals
  buildIntSpec({
    slug: 'merge-intervals',
    title: 'Merge Overlapping Intervals',
    description: 'Given N closed intervals [start_i, end_i], merge all overlapping intervals and print the resulting disjoint intervals sorted in ascending order, one interval `start end` per line.',
    inputFormat: 'Line 1: N. Next N lines: `start end`.',
    outputFormat: 'Each merged interval `start end` on its own line.',
    constraints: ['1 <= N <= 10^5', '0 <= start_i <= end_i <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['interval-selection', 'sorting-decisions'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; iv=[(d[1+2*i],d[2+2*i]) for i in range(n)]\niv.sort()\nm=[list(iv[0])]\nfor s,e in iv[1:]:\n    if s<=m[-1][1]: m[-1][1]=max(m[-1][1],e)\n    else: m.append([s,e])\nprint("\\n".join(f"{s} {e}" for s,e in m))\n',
      java: 'import java.io.*; import java.util.*; public class Solution { public static void main(String[] args) throws Exception { Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[][] iv=new long[n][2]; for(int i=0;i<n;i++){ iv[i][0]=sc.nextLong(); iv[i][1]=sc.nextLong(); } Arrays.sort(iv,(a,b)->a[0]!=b[0]?Long.compare(a[0],b[0]):Long.compare(a[1],b[1])); List<long[]> m=new ArrayList<>(); m.add(iv[0]); for(int i=1;i<n;i++){ long[] last=m.get(m.size()-1); if(iv[i][0]<=last[1]) last[1]=Math.max(last[1],iv[i][1]); else m.add(iv[i]); } StringBuilder sb=new StringBuilder(); for(long[] p:m) sb.append(p[0]).append(" ").append(p[1]).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<pair<long long,long long>> iv(n),m; for(int i=0;i<n;i++) cin>>iv[i].first>>iv[i].second; sort(iv.begin(),iv.end()); for(auto& p:iv){ if(m.empty()||p.first>m.back().second) m.push_back(p); else m.back().second=max(m.back().second,p.second); } for(auto& p:m) cout<<p.first<<" "<<p.second<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { long long s,e; } Iv;\nint cmp(const void*x,const void*y){ const Iv*a=x,*b=y; if(a->s!=b->s) return (a->s>b->s)-(a->s<b->s); return (a->e>b->e)-(a->e<b->e); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; Iv *a=malloc(sizeof(Iv)*n), *m=malloc(sizeof(Iv)*n); for(int i=0;i<n;i++) scanf("%lld %lld",&a[i].s,&a[i].e); qsort(a,n,sizeof(Iv),cmp); int k=0; for(int i=0;i<n;i++){ if(k==0||a[i].s>m[k-1].e) m[k++]=a[i]; else if(a[i].e>m[k-1].e) m[k-1].e=a[i].e; } for(int i=0;i<k;i++) printf("%lld %lld\\n",m[i].s,m[i].e); free(a); free(m); return 0; }\n',
    },
    pairs: [[[1,3],[2,6],[8,10],[15,18]], [[1,4],[4,5]], [[5,10]], [[1,4],[0,4]], [[1,4],[2,3]], [[1,2],[3,4],[5,6]], [[1,10],[2,3],[4,5],[6,7]], [[0,0],[0,0]], [[2,3],[4,5],[6,7],[8,9],[1,10]], [[1,4],[0,0]], [[10,20],[15,25],[25,30]], [[0,5],[6,10]], [[1,3],[1,3],[1,3]], [[100000000,500000000],[400000000,1000000000]], [[1,2],[2,3],[3,4]]],
    makeCase: iv => { const s = [...iv].map(x => [...x]).sort((a, b) => (a[0] - b[0]) || (a[1] - b[1])); const m = [s[0]]; for (let i = 1; i < s.length; i++) { if (s[i][0] <= m[m.length - 1][1]) m[m.length - 1][1] = Math.max(m[m.length - 1][1], s[i][1]); else m.push(s[i]); } return { input: `${iv.length}\n${iv.map(x => x.join(' ')).join('\n')}\n`, output: `${m.map(x => x.join(' ')).join('\n')}\n` }; },
    explanations: ['[1,3] and [2,6] merge into [1,6].', '[1,4] and [4,5] share endpoint 4 -> [1,5].'],
  }),

  // 23. Graphs — Rotting Oranges (Multi-Source BFS)
  buildIntSpec({
    slug: 'rotting-oranges',
    title: 'Rotting Oranges',
    description: 'Given an R x C grid where 0 = empty cell, 1 = fresh orange, and 2 = rotten orange, every minute any fresh orange orthogonally adjacent to a rotten orange becomes rotten. Print the minimum minutes until no fresh orange remains, or -1 if impossible.',
    inputFormat: 'Line 1: R and C. Next R lines: C integers per row.',
    outputFormat: 'Minimum minutes integer or -1.',
    constraints: ['1 <= R, C <= 100', 'grid[i][j] in {0, 1, 2}'],
    primaryTopicId: 'graphs', subtopicId: 'graphs.grid-traversal', patternIds: ['graph-bfs'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1]; g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\nq=deque(); fresh=0\nfor i in range(r):\n    for j in range(c):\n        if g[i][j]==2: q.append((i,j,0))\n        elif g[i][j]==1: fresh+=1\nans=0\nwhile q:\n    x,y,t=q.popleft(); ans=max(ans,t)\n    for nx,ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):\n        if 0<=nx<r and 0<=ny<c and g[nx][ny]==1:\n            g[nx][ny]=2; fresh-=1; q.append((nx,ny,t+1))\nprint(-1 if fresh else ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int r=sc.nextInt(), c=sc.nextInt(); int[][] g=new int[r][c]; ArrayDeque<int[]> q=new ArrayDeque<>(); int fresh=0; for(int i=0;i<r;i++) for(int j=0;j<c;j++){ g[i][j]=sc.nextInt(); if(g[i][j]==2) q.add(new int[]{i,j,0}); else if(g[i][j]==1) fresh++; } int ans=0; int[][] dirs={{1,0},{-1,0},{0,1},{0,-1}}; while(!q.isEmpty()){ int[] cur=q.poll(); ans=Math.max(ans,cur[2]); for(int[] d:dirs){ int nx=cur[0]+d[0], ny=cur[1]+d[1]; if(nx>=0&&nx<r&&ny>=0&&ny<c&&g[nx][ny]==1){ g[nx][ny]=2; fresh--; q.add(new int[]{nx,ny,cur[2]+1}); } } } System.out.println(fresh==0?ans:-1); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\n#include <array>\nusing namespace std;\nint main(){ int r,c; cin>>r>>c; vector<vector<int>> g(r,vector<int>(c)); queue<array<int,3>> q; int fresh=0; for(int i=0;i<r;i++) for(int j=0;j<c;j++){ cin>>g[i][j]; if(g[i][j]==2) q.push({i,j,0}); else if(g[i][j]==1) fresh++; } int ans=0; int dx[4]={1,-1,0,0}, dy[4]={0,0,1,-1}; while(!q.empty()){ auto cur=q.front(); q.pop(); ans=max(ans,cur[2]); for(int k=0;k<4;k++){ int nx=cur[0]+dx[k], ny=cur[1]+dy[k]; if(nx>=0&&nx<r&&ny>=0&&ny<c&&g[nx][ny]==1){ g[nx][ny]=2; fresh--; q.push({nx,ny,cur[2]+1}); } } } cout<<(fresh?-1:ans)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint g[105][105], qx[10005], qy[10005], qt[10005];\nint main(void){ int r,c; if(scanf("%d %d",&r,&c)!=2) return 0; int head=0,tail=0,fresh=0,ans=0; for(int i=0;i<r;i++) for(int j=0;j<c;j++){ scanf("%d",&g[i][j]); if(g[i][j]==2){qx[tail]=i;qy[tail]=j;qt[tail]=0;tail++;} else if(g[i][j]==1) fresh++; } int dx[4]={1,-1,0,0}, dy[4]={0,0,1,-1}; while(head<tail){ int x=qx[head],y=qy[head],t=qt[head]; head++; if(t>ans)ans=t; for(int k=0;k<4;k++){ int nx=x+dx[k],ny=y+dy[k]; if(nx>=0&&nx<r&&ny>=0&&ny<c&&g[nx][ny]==1){ g[nx][ny]=2; fresh--; qx[tail]=nx;qy[tail]=ny;qt[tail]=t+1;tail++; } } } printf("%d\\n",fresh?-1:ans); return 0; }\n',
    },
    pairs: [
      [[2,1,1],[1,1,0],[0,1,1]],
      [[2,1,1],[0,1,1],[1,0,1]],
      [[0,2]],
      [[0]],
      [[1]],
      [[2]],
      [[2,1]],
      [[2,0,1]],
      [[1,1,1],[1,2,1],[1,1,1]],
      [[2,1,1,1,2]],
      [[0,0],[0,0]],
      [[1,0],[0,2]],
      [[2,2],[1,1]],
      [[2,1,0,1,2]],
      [[1,2,1],[0,0,0],[2,1,1]],
    ],
    makeCase: grid => {
      const r = grid.length, c = grid[0].length;
      const g = grid.map(row => [...row]);
      const q = []; let fresh = 0, ans = 0;
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) { if (g[i][j] === 2) q.push([i, j, 0]); else if (g[i][j] === 1) fresh++; }
      for (let h = 0; h < q.length; h++) { const [x, y, t] = q[h]; ans = Math.max(ans, t); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < r && ny >= 0 && ny < c && g[nx][ny] === 1) { g[nx][ny] = 2; fresh--; q.push([nx, ny, t + 1]); } } }
      return { input: `${r} ${c}\n${grid.map(row => row.join(' ')).join('\n')}\n`, output: `${fresh ? -1 : ans}\n` };
    },
    explanations: ['All oranges rot in 4 minutes.', 'Bottom-left fresh orange is isolated -> -1.'],
  }),

  // 24. Graphs — Number of Provinces
  buildIntSpec({
    slug: 'number-of-provinces',
    title: 'Number of Provinces',
    description: 'Given an N x N symmetric adjacency matrix isConnected (where isConnected[i][j] = 1 indicates a direct connection between cities i and j), find the total number of connected provinces.',
    inputFormat: 'Line 1: N. Next N lines: N integers (0 or 1).',
    outputFormat: 'Single integer count of provinces.',
    constraints: ['1 <= N <= 200', 'isConnected[i][i] = 1'],
    primaryTopicId: 'graphs', subtopicId: 'graphs.components', patternIds: ['graph-dfs'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; g=[d[1+i*n:1+(i+1)*n] for i in range(n)]; vis=[False]*n; cnt=0\nfor i in range(n):\n    if not vis[i]:\n        cnt+=1; st=[i]; vis[i]=True\n        while st:\n            u=st.pop()\n            for v in range(n):\n                if g[u][v]==1 and not vis[v]: vis[v]=True; st.append(v)\nprint(cnt)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[][] g=new int[n][n]; for(int i=0;i<n;i++) for(int j=0;j<n;j++) g[i][j]=sc.nextInt(); boolean[] vis=new boolean[n]; int cnt=0; for(int i=0;i<n;i++) if(!vis[i]){ cnt++; ArrayDeque<Integer> q=new ArrayDeque<>(); q.add(i); vis[i]=true; while(!q.isEmpty()){ int u=q.poll(); for(int v=0;v<n;v++) if(g[u][v]==1&&!vis[v]){ vis[v]=true; q.add(v); } } } System.out.println(cnt); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ int n; cin>>n; vector<vector<int>> g(n,vector<int>(n)); for(int i=0;i<n;i++) for(int j=0;j<n;j++) cin>>g[i][j]; vector<char> vis(n,0); int cnt=0; for(int i=0;i<n;i++) if(!vis[i]){ cnt++; queue<int> q; q.push(i); vis[i]=1; while(!q.empty()){ int u=q.front(); q.pop(); for(int v=0;v<n;v++) if(g[u][v]==1&&!vis[v]){ vis[v]=1; q.push(v); } } } cout<<cnt<<"\\n"; }\n',
      c: '#include <stdio.h>\nint g[205][205], vis[205], q[205];\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; for(int i=0;i<n;i++) for(int j=0;j<n;j++) scanf("%d",&g[i][j]); int cnt=0; for(int i=0;i<n;i++) if(!vis[i]){ cnt++; int h=0,t=0; q[t++]=i; vis[i]=1; while(h<t){ int u=q[h++]; for(int v=0;v<n;v++) if(g[u][v]&&!vis[v]){ vis[v]=1; q[t++]=v; } } } printf("%d\\n",cnt); return 0; }\n',
    },
    pairs: [
      [[1,1,0],[1,1,0],[0,0,1]],
      [[1,0,0],[0,1,0],[0,0,1]],
      [[1]],
      [[1,1],[1,1]],
      [[1,0],[0,1]],
      [[1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,1]],
      [[1,1,0,0],[1,1,0,0],[0,0,1,1],[0,0,1,1]],
      [[1,0,1,0],[0,1,0,1],[1,0,1,0],[0,1,0,1]],
      [[1,1,0,0],[1,1,1,0],[0,1,1,0],[0,0,0,1]],
      [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]],
      [[1,1,0,1],[1,1,1,0],[0,1,1,0],[1,0,0,1]],
      [[1,0,1],[0,1,0],[1,0,1]],
      [[1,1,1],[1,1,1],[1,1,1]],
      [[1,0,0,1],[0,1,1,0],[0,1,1,0],[1,0,0,1]],
      [[1,0,0,0,1],[0,1,0,0,0],[0,0,1,0,0],[0,0,0,1,0],[1,0,0,0,1]],
    ],
    makeCase: g => {
      const n = g.length, vis = Array(n).fill(false); let cnt = 0;
      for (let i = 0; i < n; i++) if (!vis[i]) { cnt++; const st = [i]; vis[i] = true; while (st.length) { const u = st.pop(); for (let v = 0; v < n; v++) if (g[u][v] === 1 && !vis[v]) { vis[v] = true; st.push(v); } } }
      return { input: `${n}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: `${cnt}\n` };
    },
    explanations: ['Cities 0 and 1 form one province, city 2 forms another -> 2.', 'Three disconnected cities -> 3.'],
  }),

  // 25. Graphs — Unweighted Shortest Path BFS Distances
  buildIntSpec({
    slug: 'int-graph-bfs-distances',
    title: 'Shortest Path Distances via BFS (Unweighted Graph)',
    description: 'Given an unweighted undirected graph with N vertices (0 to N - 1), M edges, and a starting source vertex S, compute the shortest edge distance from S to every vertex i (0 to N - 1), printing -1 for unreachable vertices.',
    inputFormat: 'Line 1: N M S. Next M lines: `u v` edges.',
    outputFormat: 'N space-separated distances from S.',
    constraints: ['1 <= N <= 10^4', '0 <= M <= 5 * 10^4', '0 <= u, v, S < N'],
    primaryTopicId: 'graphs', subtopicId: 'graphs.bfs', patternIds: ['graph-bfs'],
    sourceType: 'master_generated',
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn,m,s=d[0],d[1],d[2]; adj=[[] for _ in range(n)]\nfor i in range(m): u,v=d[3+2*i],d[4+2*i]; adj[u].append(v); adj[v].append(u)\ndist=[-1]*n; dist[s]=0; q=deque([s])\nwhile q:\n    u=q.popleft()\n    for v in adj[u]:\n        if dist[v]==-1: dist[v]=dist[u]+1; q.append(v)\nprint(" ".join(map(str,dist)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(), s=sc.nextInt(); List<Integer>[] g=new ArrayList[n]; for(int i=0;i<n;i++) g[i]=new ArrayList<>(); for(int i=0;i<m;i++){ int u=sc.nextInt(), v=sc.nextInt(); g[u].add(v); g[v].add(u); } int[] dist=new int[n]; Arrays.fill(dist,-1); dist[s]=0; ArrayDeque<Integer> q=new ArrayDeque<>(); q.add(s); while(!q.isEmpty()){ int u=q.poll(); for(int v:g[u]) if(dist[v]==-1){ dist[v]=dist[u]+1; q.add(v); } } StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(dist[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m,s; cin>>n>>m>>s; vector<vector<int>> g(n); for(int i=0;i<m;i++){ int u,v; cin>>u>>v; g[u].push_back(v); g[v].push_back(u); } vector<int> d(n,-1); d[s]=0; queue<int> q; q.push(s); while(!q.empty()){ int u=q.front(); q.pop(); for(int v:g[u]) if(d[v]==-1){ d[v]=d[u]+1; q.push(v); } } for(int i=0;i<n;i++) cout<<(i?" ":"")<<d[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m,s; if(scanf("%d %d %d",&n,&m,&s)!=3) return 0; int *u=malloc(sizeof(int)*(m?m:1)), *v=malloc(sizeof(int)*(m?m:1)); int *deg=calloc(n,sizeof(int)); for(int i=0;i<m;i++){ scanf("%d %d",&u[i],&v[i]); deg[u[i]]++; deg[v[i]]++; } int *head=malloc(sizeof(int)*(n+1)); head[0]=0; for(int i=0;i<n;i++) head[i+1]=head[i]+deg[i]; int *adj=malloc(sizeof(int)*(2*m?2*m:1)), *cur=calloc(n,sizeof(int)); for(int i=0;i<m;i++){ adj[head[u[i]]+cur[u[i]]++]=v[i]; adj[head[v[i]]+cur[v[i]]++]=u[i]; } int *dist=malloc(sizeof(int)*n), *q=malloc(sizeof(int)*n); for(int i=0;i<n;i++) dist[i]=-1; dist[s]=0; int qh=0,qt=0; q[qt++]=s; while(qh<qt){ int x=q[qh++]; for(int e=head[x];e<head[x+1];e++){ int y=adj[e]; if(dist[y]==-1){ dist[y]=dist[x]+1; q[qt++]=y; } } } for(int i=0;i<n;i++) printf("%s%d",i?" ":"",dist[i]); putchar(\'\\n\'); free(u); free(v); free(deg); free(head); free(adj); free(cur); free(dist); free(q); return 0; }\n',
    },
    pairs: [
      [5,4,0, [[0,1],[0,2],[1,3],[3,4]]],
      [4,2,0, [[0,1],[2,3]]],
      [1,0,0, []],
      [3,3,1, [[0,1],[1,2],[0,2]]],
      [5,0,2, []],
      [4,3,3, [[0,1],[1,2],[2,3]]],
      [6,5,0, [[0,1],[0,2],[1,4],[2,5],[4,5]]],
      [3,2,2, [[0,1],[1,2]]],
      [5,6,0, [[0,1],[1,2],[2,3],[3,4],[0,4],[1,3]]],
      [2,1,1, [[0,1]]],
      [4,4,0, [[0,1],[1,2],[2,3],[3,0]]],
      [6,4,3, [[0,1],[2,3],[3,4],[4,5]]],
      [5,3,1, [[0,1],[1,2],[3,4]]],
      [3,0,0, []],
      [4,6,2, [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]],
    ],
    makeCase: ([n, m, s, edges]) => {
      const adj = Array.from({ length: n }, () => []);
      for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
      const d = Array(n).fill(-1); d[s] = 0; const q = [s];
      for (let i = 0; i < q.length; i++) { const u = q[i]; for (const v of adj[u]) if (d[v] === -1) { d[v] = d[u] + 1; q.push(v); } }
      return { input: `${n} ${m} ${s}\n${edges.map(e => e.join(' ')).join('\n')}${edges.length ? '\n' : ''}`, output: `${d.join(' ')}\n` };
    },
    explanations: ['Distances from 0: [0, 1, 1, 2, 3].', 'Vertices 2 and 3 are disconnected -> -1.'],
  }),
];

module.exports = { intermediateCoreBatch1 };
