// Beginner Legacy Repair Batch 6 (25 four-language DSA problems)
// Repairs 23 real Beginner legacy canonical problems + completes the 2 remaining Beginner arrays rotation variants.
// Includes problem-specific incorrect-solution mutants (`extraWrongSolutions`) for stronger test-suite verification.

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
  sourceType = 'master_curated',
  referenceSolutions, extraWrongSolutions, pairs, makeCase, explanations,
  hints = ['Check boundary conditions, duplicates, and negative values.', 'Verify O(N) or O(N log N) time complexity against constraints.'],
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
    originReference: `batches/beginnerLegacyRepairBatch6.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:beginnerLegacyRepairBatch6.v1.js#${slug}`,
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
    ...(extraWrongSolutions ? { extraWrongSolutions } : {}),
    testCases,
  };
};

const beginnerLegacyRepairBatch6 = [
  // 1. Legacy Repair: 3Sum (sorted unique triplets)
  buildSpec({
    slug: '3sum',
    title: '3Sum (Unique Zero-Sum Triplets)',
    description: 'Given an integer array of length N, find all unique triplets (a, b, c) with distinct indices that sum to 0. Print each triplet sorted ascending on its own line, in lexicographical order, or NONE if no triplet exists.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Sorted unique triplets `a b c` per line, or NONE.',
    constraints: ['3 <= N <= 1000', '-10^5 <= A[i] <= 10^5'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.pair-search', patternIds: ['opposite-pointers'],
    difficultyScore: 4, estimatedTimeMinutes: 25,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]); n=len(a); out=[]\nfor i in range(n-2):\n    if i>0 and a[i]==a[i-1]: continue\n    l,r=i+1,n-1\n    while l<r:\n        s=a[i]+a[l]+a[r]\n        if s==0:\n            out.append(f"{a[i]} {a[l]} {a[r]}")\n            while l<r and a[l]==a[l+1]: l+=1\n            while l<r and a[r]==a[r-1]: r-=1\n            l+=1; r-=1\n        elif s<0: l+=1\n        else: r-=1\nprint("\\n".join(out) if out else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Arrays.sort(a); StringBuilder sb=new StringBuilder(); for(int i=0;i<n-2;i++){ if(i>0&&a[i]==a[i-1])continue; int l=i+1,r=n-1; while(l<r){ long s=(long)a[i]+a[l]+a[r]; if(s==0){ sb.append(a[i]).append(" ").append(a[l]).append(" ").append(a[r]).append("\\n"); while(l<r&&a[l]==a[l+1])l++; while(l<r&&a[r]==a[r-1])r--; l++;r--; } else if(s<0)l++; else r--; } } System.out.print(sb.length()==0?"NONE\\n":sb.toString()); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); bool any=false; for(int i=0;i<n-2;i++){ if(i>0&&a[i]==a[i-1])continue; int l=i+1,r=n-1; while(l<r){ long long s=(long long)a[i]+a[l]+a[r]; if(s==0){ cout<<a[i]<<" "<<a[l]<<" "<<a[r]<<"\\n"; any=true; while(l<r&&a[l]==a[l+1])l++; while(l<r&&a[r]==a[r-1])r--; l++;r--; } else if(s<0)l++; else r--; } } if(!any)cout<<"NONE\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ int a=*(const int*)x,b=*(const int*)y; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); int any=0; for(int i=0;i<n-2;i++){ if(i>0&&a[i]==a[i-1])continue; int l=i+1,r=n-1; while(l<r){ long long s=(long long)a[i]+a[l]+a[r]; if(s==0){ printf("%d %d %d\\n",a[i],a[l],a[r]); any=1; while(l<r&&a[l]==a[l+1])l++; while(l<r&&a[r]==a[r-1])r--; l++;r--; } else if(s<0)l++; else r--; } } if(!any)puts("NONE"); free(a); return 0; }\n',
    },
    extraWrongSolutions: {
      // Fails to deduplicate triplets when duplicates appear
      python: [{ name: 'no_dedup_triplets', code: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]); n=len(a); out=[]\nfor i in range(n-2):\n    l,r=i+1,n-1\n    while l<r:\n        s=a[i]+a[l]+a[r]\n        if s==0: out.append(f"{a[i]} {a[l]} {a[r]}"); l+=1; r-=1\n        elif s<0: l+=1\n        else: r-=1\nprint("\\n".join(out) if out else "NONE")\n' }],
    },
    pairs: [[-1,0,1,2,-1,-4], [0,1,1], [0,0,0], [0,0,0,0], [-2,0,1,1,2], [-1,0,1], [1,2,-2,-1], [-4,-2,-2,-2,0,1,2,2,2,3,3,4,4,6,6], [-1,-1,2], [3,0,-2,-1,1,2], [1,2,3], [-5,0,5,0], [-3,-1,4,0,1,2], [0,0,0,1,-1], [-2,-2,4]],
    makeCase: arr => {
      const a = [...arr].sort((x, y) => x - y), out = [];
      for (let i = 0; i < a.length - 2; i++) {
        if (i > 0 && a[i] === a[i - 1]) continue;
        let l = i + 1, r = a.length - 1;
        while (l < r) {
          const s = a[i] + a[l] + a[r];
          if (s === 0) { out.push(`${a[i]} ${a[l]} ${a[r]}`); while (l < r && a[l] === a[l + 1]) l++; while (l < r && a[r] === a[r - 1]) r--; l++; r--; }
          else if (s < 0) l++; else r--;
        }
      }
      return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${out.length ? out.join('\n') : 'NONE'}\n` };
    },
    explanations: ['Unique zero-sum triplets: [-1,-1,2] and [-1,0,1].', 'No zero-sum triplet -> NONE.'],
  }),

  // 2. Legacy Repair: Apply Operations to an Array
  buildSpec({
    slug: 'apply-operations-to-an-array',
    title: 'Apply Operations to an Array',
    description: 'Given an array nums of N non-negative integers, for i from 0 to N-2, if nums[i] == nums[i+1], double nums[i] and set nums[i+1] = 0. Afterward, shift all zeros to the end while preserving relative order of non-zero elements.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Resulting N integers space-separated.',
    constraints: ['2 <= N <= 10^5', '0 <= nums[i] <= 10^4'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.in-place', patternIds: ['in-place'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nfor i in range(len(a)-1):\n    if a[i]==a[i+1]: a[i]*=2; a[i+1]=0\nnz=[x for x in a if x!=0]\nprint(*(nz+[0]*(len(a)-len(nz))))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); for(int i=0;i<n-1;i++) if(a[i]==a[i+1]){a[i]*=2;a[i+1]=0;} int w=0; for(int i=0;i<n;i++) if(a[i]!=0)a[w++]=a[i]; while(w<n)a[w++]=0; StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(a[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; for(int i=0;i<n-1;i++)if(a[i]==a[i+1]){a[i]*=2;a[i+1]=0;} int w=0; for(int x:a)if(x)a[w++]=x; while(w<n)a[w++]=0; for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); for(int i=0;i<n-1;i++)if(a[i]==a[i+1]){a[i]*=2;a[i+1]=0;} int w=0; for(int i=0;i<n;i++)if(a[i])a[w++]=a[i]; while(w<n)a[w++]=0; for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a[i]); puts(""); free(a); return 0; }\n',
    },
    pairs: [[1,2,2,1,1,0], [0,1], [0,0], [2,2,2,2], [1,1,1], [5,5], [1,2,3,4], [0,0,1,1], [3,3,0,3,3], [10,10,20,20], [0,5,5,0], [4,4,4], [8,0,8], [1,0,0,1], [9,9,9,9,9]],
    makeCase: arr => { const a = [...arr]; for (let i = 0; i < a.length - 1; i++) if (a[i] === a[i + 1]) { a[i] *= 2; a[i + 1] = 0; } const nz = a.filter(x => x !== 0); const r = [...nz, ...Array(a.length - nz.length).fill(0)]; return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${r.join(' ')}\n` }; },
    explanations: ['[1,2,2,1,1,0] -> [1,4,0,2,0,0] -> 1 4 2 0 0 0.', '[0,1] shifts 0 to end -> 1 0.'],
  }),

  // 3. Legacy Repair: Can Make Arithmetic Progression From Sequence
  buildSpec({
    slug: 'can-make-arithmetic-progression-from-sequence',
    title: 'Can Make Arithmetic Progression From Sequence',
    description: 'Given an integer array of length N (N >= 2), print "true" if the elements can be rearranged to form an arithmetic progression (constant difference between consecutive elements), else "false".',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['2 <= N <= 10^5', '-10^6 <= A[i] <= 10^6'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['comparison-sort'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]); diff=a[1]-a[0]\nprint("true" if all(a[i]-a[i-1]==diff for i in range(2,len(a))) else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); Arrays.sort(a); long d=a[1]-a[0]; boolean ok=true; for(int i=2;i<n;i++)if(a[i]-a[i-1]!=d){ok=false;break;} System.out.println(ok?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); long long d=a[1]-a[0]; bool ok=true; for(int i=2;i<n;i++)if(a[i]-a[i-1]!=d){ok=false;break;} cout<<(ok?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); long long d=a[1]-a[0]; int ok=1; for(int i=2;i<n;i++)if(a[i]-a[i-1]!=d){ok=0;break;} puts(ok?"true":"false"); free(a); return 0; }\n',
    },
    pairs: [[3,5,1], [1,2,4], [5,5,5], [1,2], [-10,0,10,-20], [1,1,2], [10,20,30,40], [10,20,30,41], [-5,-3,-1,1], [0,0,0,0], [100,0], [2,4,8], [7,3,5,1,9], [1,3,5,7,10], [-1000000,0,1000000]],
    makeCase: arr => { const a = [...arr].sort((x, y) => x - y), d = a[1] - a[0]; const ok = a.every((v, i) => i < 2 || v - a[i - 1] === d); return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['Rearranged [1,3,5] has constant difference 2.', '[1,2,4] has differences 1 and 2 -> false.'],
  }),

  // 4. Legacy Repair: Check If All 1s Are at Least Length K Places Away
  buildSpec({
    slug: 'check-if-all-1s-are-at-least-length-k-places-away',
    title: 'Check If All 1s Are at Least Length K Places Away',
    description: 'Given a binary array nums of length N and integer K, print "true" if every pair of 1s has at least K 0s between them (i.e., index difference >= K + 1), else "false".',
    inputFormat: 'Line 1: N K. Line 2: N binary integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^5', '0 <= K <= N'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]; last=-10**9\nfor i,x in enumerate(a):\n    if x==1:\n        if i-last-1<k: print("false"); raise SystemExit\n        last=i\nprint("true")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), k=sc.nextInt(), last=-1000000000; for(int i=0;i<n;i++){ if(sc.nextInt()==1){ if(i-last-1<k){System.out.println("false");return;} last=i; } } System.out.println("true"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,k,x,last=-1000000000; cin>>n>>k; for(int i=0;i<n;i++){ cin>>x; if(x==1){ if(i-last-1<k){cout<<"false\\n";return 0;} last=i; } } cout<<"true\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n,k,x,last=-1000000000; if(scanf("%d %d",&n,&k)!=2)return 0; for(int i=0;i<n;i++){ scanf("%d",&x); if(x==1){ if(i-last-1<k){puts("false");return 0;} last=i; } } puts("true"); return 0; }\n',
    },
    pairs: [
      [[1,0,0,0,1,0,0,1], 2], [[1,0,0,1,0,1], 2], [[1,1,1,1], 0], [[0,0,0], 3], [[1], 5],
      [[0,1,0,0,1], 2], [[0,1,0,1], 2], [[1,0,1], 1], [[1,0,1], 2], [[1,0,0,0,1], 3],
      [[1,0,0,0,1], 4], [[0,0,1,0,0], 10], [[1,1], 0], [[1,1], 1], [[0,1,0,0,0,1,0,0,0,1], 3],
    ],
    makeCase: ([a, k]) => { let last = -1e9, ok = true; for (let i = 0; i < a.length; i++) if (a[i] === 1) { if (i - last - 1 < k) { ok = false; break; } last = i; } return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['Gaps are 3 and 2, both >= 2.', 'Second and third 1s have only 1 zero between them.'],
  }),

  // 5. Legacy Repair: Check if All A's Appears Before All B's
  buildSpec({
    slug: 'check-if-all-as-appears-before-all-bs',
    title: 'Check if All a\'s Appear Before All b\'s',
    description: 'Given a string S containing only \'a\' and \'b\', print "true" if every \'a\' appears before every \'b\', else "false".',
    inputFormat: 'Single string S.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |S| <= 10^5'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['traversal'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'print("false" if "ba" in input().strip() else "true")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ System.out.println(new Scanner(System.in).next().contains("ba")?"false":"true"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; cout<<(s.find("ba")==string::npos?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){ if(scanf("%100000s",s)==1) puts(strstr(s,"ba")?"false":"true"); return 0; }\n',
    },
    pairs: ['aaabbb', 'abab', 'bbb', 'aaa', 'a', 'b', 'ab', 'ba', 'aaaaab', 'baaaaa', 'aaabaa', 'abbbbb', 'bbba', 'aaabbbbbb', 'aabba'],
    makeCase: s => ({ input: `${s}\n`, output: `${s.includes('ba') ? 'false' : 'true'}\n` }),
    explanations: ['All a\'s precede all b\'s.', '"ba" appears at index 1 -> false.'],
  }),

  // 6. Legacy Repair: Check if All Characters Have Equal Number of Occurrences
  buildSpec({
    slug: 'check-if-all-characters-have-equal-number-of-occurrences',
    title: 'Check if All Characters Have Equal Frequency',
    description: 'Given a lowercase string S, print "true" if all characters that appear in S occur the exact same number of times, else "false".',
    inputFormat: 'Single lowercase string S.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |S| <= 10^5'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['frequency-map'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'from collections import Counter\nc=Counter(input().strip()).values()\nprint("true" if len(set(c))==1 else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int[] f=new int[26]; for(char c:s.toCharArray())f[c-\'a\']++; int t=0; for(int v:f)if(v>0){ if(t==0)t=v; else if(v!=t){System.out.println("false");return;} } System.out.println("true"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; int f[26]={0}; for(char c:s)f[c-\'a\']++; int t=0; for(int v:f)if(v){ if(!t)t=v; else if(v!=t){cout<<"false\\n";return 0;} } cout<<"true\\n"; }\n',
      c: '#include <stdio.h>\nchar s[100005];\nint main(void){ if(scanf("%100000s",s)==1){ int f[26]={0}; for(int i=0;s[i];i++)f[s[i]-\'a\']++; int t=0,ok=1; for(int i=0;i<26;i++)if(f[i]){ if(!t)t=f[i]; else if(f[i]!=t){ok=0;break;} } puts(ok?"true":"false"); } return 0; }\n',
    },
    pairs: ['abacbc', 'aaabb', 'a', 'zzzz', 'abcde', 'aabbccdd', 'aabbc', 'xxyy', 'xyzxy', 'hello', 'binarikode', 'ababab', 'aaabbbccc', 'ab', 'aab'],
    makeCase: s => { const m = {}; for (const c of s) m[c] = (m[c] || 0) + 1; const ok = new Set(Object.values(m)).size === 1; return { input: `${s}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['a, b, c each appear twice.', 'a appears 3 times while b appears 2 times.'],
  }),

  // 7. Legacy Repair: Check If N and Its Double Exist
  buildSpec({
    slug: 'check-if-n-and-its-double-exist',
    title: 'Check If N and Its Double Exist',
    description: 'Given an integer array of length N, print "true" if there exist two distinct indices i != j such that A[i] == 2 * A[j], else "false".',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['2 <= N <= 10^5', '-10^6 <= A[i] <= 10^6'],
    primaryTopicId: 'searching', subtopicId: 'searching.linear-search', patternIds: ['complement-lookup'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\ns=set()\nfor x in d[1:1+d[0]]:\n    if 2*x in s or (x%2==0 and x//2 in s): print("true"); raise SystemExit\n    s.add(x)\nprint("false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); Set<Integer> s=new HashSet<>(); for(int i=0;i<n;i++){ int x=sc.nextInt(); if(s.contains(2*x)||(x%2==0&&s.contains(x/2))){System.out.println("true");return;} s.add(x); } System.out.println("false"); } }\n',
      cpp: '#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n; unordered_set<int> s; for(int i=0;i<n;i++){ cin>>x; if(s.count(2*x)||(x%2==0&&s.count(x/2))){cout<<"true\\n";return 0;} s.insert(x); } cout<<"false\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ int a=*(const int*)x,b=*(const int*)y; return (a>b)-(a<b); }\nint has(int*a,int n,int t){ int l=0,r=n-1; while(l<=r){int m=l+(r-l)/2;if(a[m]==t)return 1;if(a[m]<t)l=m+1;else r=m-1;} return 0; }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); int zeros=0,ok=0; for(int i=0;i<n;i++){ if(a[i]==0)zeros++; else if(has(a,n,2*a[i])){ok=1;break;} } if(zeros>=2)ok=1; puts(ok?"true":"false"); free(a); return 0; }\n',
    },
    extraWrongSolutions: {
      // Single zero incorrectly matches 2*0 = 0
      python: [{ name: 'single_zero_self_match', code: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; s=set(a)\nprint("true" if any(2*x in s for x in a) else "false")\n' }],
    },
    pairs: [[10,2,5,3], [3,1,7,11], [-2,0,10,-19,4,6,-8], [0,0], [-10,-20], [0,1,2], [1,3,5,7], [4,2], [-4,-2], [7,14], [0,3,5], [-1,1], [8,4,2], [1,1], [100,200]],
    makeCase: arr => {
      let ok = false;
      for (let i = 0; i < arr.length && !ok; i++) for (let j = 0; j < arr.length; j++) if (i !== j && arr[i] === 2 * arr[j]) { ok = true; break; }
      return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` };
    },
    explanations: ['10 = 2 * 5 -> true.', 'No element is double another -> false.'],
  }),

  // 8. Legacy Repair: Check if Word Equals Summation of Two Words
  buildSpec({
    slug: 'check-if-word-equals-summation-of-two-words',
    title: 'Check if Word Equals Summation of Two Words',
    description: 'Each letter \'a\'..\'j\' maps to digit \'0\'..\'9\'. The numerical value of a word is the integer formed by concatenating its digits. Given firstWord, secondWord, and targetWord, print "true" if val(firstWord) + val(secondWord) == val(targetWord), else "false".',
    inputFormat: 'Three lines: firstWord, secondWord, targetWord.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |word| <= 8', 'Only letters a..j'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['digit-processing'],
    difficultyScore: 1, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'def val(w): return int("".join(str(ord(c)-97) for c in w))\nprint("true" if val(input().strip())+val(input().strip())==val(input().strip()) else "false")\n',
      java: 'import java.util.*; public class Solution { static long val(String w){ long r=0; for(char c:w.toCharArray())r=r*10+(c-\'a\'); return r; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); System.out.println(val(sc.next())+val(sc.next())==val(sc.next())?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nlong long val(const string&w){ long long r=0; for(char c:w)r=r*10+(c-\'a\'); return r; }\nint main(){ string a,b,c; cin>>a>>b>>c; cout<<(val(a)+val(b)==val(c)?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\nlong long val(const char*w){ long long r=0; for(int i=0;w[i];i++)r=r*10+(w[i]-\'a\'); return r; }\nint main(void){ char a[16],b[16],c[16]; if(scanf("%15s %15s %15s",a,b,c)==3) puts(val(a)+val(b)==val(c)?"true":"false"); return 0; }\n',
    },
    pairs: [['acb','cba','cdb'], ['aaa','a','aab'], ['aaa','a','aaaa'], ['b','b','c'], ['a','a','a'], ['j','b','ba'], ['abcdefgh','a','abcdefgi'], ['jjj','b','baaa'], ['abc','def','fh'], ['b','c','e'], ['ca','ba','da'], ['a','b','b'], ['ab','ac','ad'], ['jjjjjjjj','a','jjjjjjjj'], ['ba','ba','ca']],
    makeCase: ([a, b, c]) => { const v = w => Number(w.split('').map(ch => ch.charCodeAt(0) - 97).join('')); return { input: `${a}\n${b}\n${c}\n`, output: `${v(a) + v(b) === v(c) ? 'true' : 'false'}\n` }; },
    explanations: ['21 + 210 = 231 ("cdb").', '0 + 0 != 1 ("aab").'],
  }),

  // 9. Legacy Repair: Count Equal and Divisible Pairs in an Array
  buildSpec({
    slug: 'count-equal-and-divisible-pairs-in-an-array',
    title: 'Count Equal and Divisible Pairs in an Array',
    description: 'Given an integer array nums of length N and positive integer K, count the number of pairs (i, j) with 0 <= i < j < N such that nums[i] == nums[j] and (i * j) % K == 0.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Integer count of valid pairs.',
    constraints: ['1 <= N <= 1000', '1 <= K <= 1000', '1 <= nums[i] <= 10^4'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['divisibility'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]; c=0\nfor i in range(n):\n    for j in range(i+1,n):\n        if a[i]==a[j] and (i*j)%k==0: c+=1\nprint(c)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), k=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); int c=0; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(a[i]==a[j]&&(i*j)%k==0)c++; System.out.println(c); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n,k; cin>>n>>k; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; int c=0; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(a[i]==a[j]&&(i*j)%k==0)c++; cout<<c<<"\\n"; }\n',
      c: '#include <stdio.h>\nint a[1005];\nint main(void){ int n,k; if(scanf("%d %d",&n,&k)!=2)return 0; for(int i=0;i<n;i++)scanf("%d",&a[i]); int c=0; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(a[i]==a[j]&&(i*j)%k==0)c++; printf("%d\\n",c); return 0; }\n',
    },
    pairs: [
      [[3,1,2,2,2,1,3], 2], [[1,2,3,4], 1], [[5,5,5,5], 2], [[1], 1], [[2,2], 3],
      [[1,1,1,1,1], 6], [[4,4,4], 1], [[1,2,1,2], 2], [[7,7,7,7,7,7], 4], [[10,20,10], 5],
      [[3,3,3,3], 3], [[1,2,3,1,2,3], 2], [[9,9], 10], [[5,5,5], 4], [[2,3,2,3,2], 2],
    ],
    makeCase: ([a, k]) => { let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] === a[j] && (i * j) % k === 0) c++; return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${c}\n` }; },
    explanations: ['4 pairs satisfy both equality and index-product divisibility by 2.', 'All elements distinct -> 0.'],
  }),

  // 10. Legacy Repair: Count Good Triplets
  buildSpec({
    slug: 'count-good-triplets',
    title: 'Count Good Triplets',
    description: 'Given an integer array arr of length N and integers A, B, C, count triplets (i, j, k) with 0 <= i < j < k < N satisfying |arr[i]-arr[j]| <= A, |arr[j]-arr[k]| <= B, and |arr[i]-arr[k]| <= C.',
    inputFormat: 'Line 1: N A B C. Line 2: N integers.',
    outputFormat: 'Integer count of good triplets.',
    constraints: ['3 <= N <= 200', '0 <= A, B, C <= 1000', '0 <= arr[i] <= 1000'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,A,B,C=d[0],d[1],d[2],d[3]; a=d[4:4+n]; ans=0\nfor i in range(n):\n    for j in range(i+1,n):\n        if abs(a[i]-a[j])<=A:\n            for k in range(j+1,n):\n                if abs(a[j]-a[k])<=B and abs(a[i]-a[k])<=C: ans+=1\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),A=sc.nextInt(),B=sc.nextInt(),C=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); int ans=0; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(Math.abs(a[i]-a[j])<=A)for(int k=j+1;k<n;k++)if(Math.abs(a[j]-a[k])<=B&&Math.abs(a[i]-a[k])<=C)ans++; System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <cmath>\nusing namespace std;\nint main(){ int n,A,B,C; cin>>n>>A>>B>>C; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; int ans=0; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(abs(a[i]-a[j])<=A)for(int k=j+1;k<n;k++)if(abs(a[j]-a[k])<=B&&abs(a[i]-a[k])<=C)ans++; cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint a[205];\nint main(void){ int n,A,B,C; if(scanf("%d %d %d %d",&n,&A,&B,&C)!=4)return 0; for(int i=0;i<n;i++)scanf("%d",&a[i]); int ans=0; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(abs(a[i]-a[j])<=A)for(int k=j+1;k<n;k++)if(abs(a[j]-a[k])<=B&&abs(a[i]-a[k])<=C)ans++; printf("%d\\n",ans); return 0; }\n',
    },
    pairs: [
      [[3,0,1,1,9,7], 7, 2, 3], [[1,1,2,2,3], 0, 0, 1], [[5,5,5], 0, 0, 0], [[1,2,3], 1, 1, 1],
      [[1,2,3], 1, 1, 2], [[7,3,7,3,12,1,12,2,3], 5, 8, 1], [[0,10,20,30], 5, 5, 5], [[2,2,2,2], 0, 0, 0],
      [[1,4,2,5,3], 2, 2, 2], [[10,12,11,13], 2, 2, 3], [[0,1,2,3,4], 1, 1, 2], [[100,101,102], 1, 1, 1],
      [[9,8,7,6,5], 1, 1, 2], [[1,5,9], 4, 4, 8], [[3,3,4,4], 1, 1, 1],
    ],
    makeCase: ([a, A, B, C]) => { let ans = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (Math.abs(a[i] - a[j]) <= A) for (let k = j + 1; k < a.length; k++) if (Math.abs(a[j] - a[k]) <= B && Math.abs(a[i] - a[k]) <= C) ans++; return { input: `${a.length} ${A} ${B} ${C}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['4 valid triplets meet all 3 difference bounds.', 'No triplet satisfies A=0,B=0,C=1 -> 0.'],
  }),

  // 11. Legacy Repair: Count the Number of Vowel Strings in Range
  buildSpec({
    slug: 'count-the-number-of-vowel-strings-in-range',
    title: 'Count Vowel Strings in Index Range',
    description: 'Given N lowercase words and inclusive 0-based bounds [left, right], count how many words in words[left..right] both start AND end with a vowel (a, e, i, o, u).',
    inputFormat: 'Line 1: N left right. Next N lines: one word per line.',
    outputFormat: 'Integer count.',
    constraints: ['1 <= N <= 10^4', '0 <= left <= right < N'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['traversal'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'import sys\nt=sys.stdin.read().split()\nn,l,r=int(t[0]),int(t[1]),int(t[2]); w=t[3:3+n]; v=set("aeiou")\nprint(sum(1 for x in w[l:r+1] if x[0] in v and x[-1] in v))\n',
      java: 'import java.util.*; public class Solution { static boolean v(char c){return c==\'a\'||c==\'e\'||c==\'i\'||c==\'o\'||c==\'u\';} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),l=sc.nextInt(),r=sc.nextInt(),ans=0; for(int i=0;i<n;i++){ String s=sc.next(); if(i>=l&&i<=r&&v(s.charAt(0))&&v(s.charAt(s.length()-1)))ans++; } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nbool v(char c){return c==\'a\'||c==\'e\'||c==\'i\'||c==\'o\'||c==\'u\';}\nint main(){ int n,l,r,ans=0; cin>>n>>l>>r; string s; for(int i=0;i<n;i++){ cin>>s; if(i>=l&&i<=r&&v(s.front())&&v(s.back()))ans++; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint v(char c){return c==\'a\'||c==\'e\'||c==\'i\'||c==\'o\'||c==\'u\';}\nchar s[1024];\nint main(void){ int n,l,r,ans=0; if(scanf("%d %d %d",&n,&l,&r)!=3)return 0; for(int i=0;i<n;i++){ scanf("%1000s",s); if(i>=l&&i<=r&&v(s[0])&&v(s[strlen(s)-1]))ans++; } printf("%d\\n",ans); return 0; }\n',
    },
    pairs: [
      [['are','amy','u'], 0, 2], [['hey','aeo','mu','ooo','artro'], 1, 4], [['a'], 0, 0], [['b'], 0, 0],
      [['apple','banana','orange'], 0, 2], [['eye','ear','owl'], 0, 1], [['aba','cdc','efe'], 0, 2],
      [['i','o','u','x'], 0, 2], [['aeiou','bcdfg'], 0, 1], [['axe','bee','ice'], 1, 2],
      [['ok','no','area'], 0, 2], [['echo','delta','alpha'], 0, 2], [['u','a','e'], 1, 1],
      [['cat','dog','emu'], 0, 1], [['umbrella','igloo','ant'], 0, 1],
    ],
    makeCase: ([w, l, r]) => { const v = new Set('aeiou'); const c = w.slice(l, r + 1).filter(s => v.has(s[0]) && v.has(s[s.length - 1])).length; return { input: `${w.length} ${l} ${r}\n${w.join('\n')}\n`, output: `${c}\n` }; },
    explanations: ['"are" and "u" start & end with vowels -> 2.', '"aeo", "ooo", "artro" in [1..4] -> 3.'],
  }),

  // 12. Legacy Repair: Detect Capital
  buildSpec({
    slug: 'detect-capital',
    title: 'Detect Capital Usage',
    description: 'Given a non-empty alphabetic word, print "true" if capital usage is valid: all letters uppercase ("USA"), all letters lowercase ("leetcode"), or only the first letter uppercase ("Google"); otherwise "false".',
    inputFormat: 'Single alphabetic word.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |word| <= 10^4'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['conditional-logic'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'w=input().strip()\nprint("true" if (w.isupper() or w.islower() or (w[0].isupper() and w[1:].islower())) else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String w=new Scanner(System.in).next(); int up=0; for(char c:w.toCharArray())if(Character.isUpperCase(c))up++; boolean ok=(up==0||up==w.length()||(up==1&&Character.isUpperCase(w.charAt(0)))); System.out.println(ok?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\nint main(){ string w; cin>>w; int up=0; for(char c:w)if(isupper((unsigned char)c))up++; cout<<((up==0||up==(int)w.size()||(up==1&&isupper((unsigned char)w[0])))?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <ctype.h>\n#include <string.h>\nchar w[10005];\nint main(void){ if(scanf("%10000s",w)==1){ int n=strlen(w),up=0; for(int i=0;i<n;i++)if(isupper((unsigned char)w[i]))up++; puts((up==0||up==n||(up==1&&isupper((unsigned char)w[0])))?"true":"false"); } return 0; }\n',
    },
    pairs: ['USA', 'FlaG', 'Google', 'leetcode', 'A', 'a', 'mL', 'gOOgle', 'BINARIKODE', 'CamelCase', 'Hello', 'world', 'Z', 'aB', 'Abcdef'],
    makeCase: w => { let up = 0; for (const c of w) if (c >= 'A' && c <= 'Z') up++; const ok = up === 0 || up === w.length || (up === 1 && w[0] >= 'A' && w[0] <= 'Z'); return { input: `${w}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['All uppercase "USA" is valid.', '"FlaG" mixes uppercase in middle -> false.'],
  }),

  // 13. Legacy Repair: Determine if Two Strings Are Close
  buildSpec({
    slug: 'determine-if-two-strings-are-close',
    title: 'Determine if Two Strings Are Close',
    description: 'Two lowercase strings are "close" if one can be transformed into the other using swaps of any two characters and renaming all occurrences of one existing character to another existing character. Print "true" if word1 and word2 are close, else "false".',
    inputFormat: 'Line 1: word1. Line 2: word2.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |word1|, |word2| <= 10^5'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['frequency-map'],
    difficultyScore: 4, estimatedTimeMinutes: 18,
    referenceSolutions: {
      python: 'from collections import Counter\na=input().strip(); b=input().strip()\nif len(a)!=len(b): print("false"); raise SystemExit\nca,cb=Counter(a),Counter(b)\nprint("true" if set(ca)==set(cb) and sorted(ca.values())==sorted(cb.values()) else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String a=sc.next(),b=sc.next(); if(a.length()!=b.length()){System.out.println("false");return;} int[] fa=new int[26],fb=new int[26]; for(char c:a.toCharArray())fa[c-\'a\']++; for(char c:b.toCharArray())fb[c-\'a\']++; for(int i=0;i<26;i++)if((fa[i]==0)!=(fb[i]==0)){System.out.println("false");return;} Arrays.sort(fa); Arrays.sort(fb); System.out.println(Arrays.equals(fa,fb)?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <array>\n#include <algorithm>\nusing namespace std;\nint main(){ string a,b; cin>>a>>b; if(a.size()!=b.size()){cout<<"false\\n";return 0;} array<int,26> fa{},fb{}; for(char c:a)fa[c-\'a\']++; for(char c:b)fb[c-\'a\']++; for(int i=0;i<26;i++)if((fa[i]==0)!=(fb[i]==0)){cout<<"false\\n";return 0;} sort(fa.begin(),fa.end()); sort(fb.begin(),fb.end()); cout<<(fa==fb?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nchar a[100005],b[100005];\nint cmp(const void*x,const void*y){return *(const int*)x-*(const int*)y;}\nint main(void){ if(scanf("%100000s %100000s",a,b)!=2)return 0; int na=strlen(a),nb=strlen(b); if(na!=nb){puts("false");return 0;} int fa[26]={0},fb[26]={0}; for(int i=0;i<na;i++)fa[a[i]-\'a\']++; for(int i=0;i<nb;i++)fb[b[i]-\'a\']++; for(int i=0;i<26;i++)if((fa[i]==0)!=(fb[i]==0)){puts("false");return 0;} qsort(fa,26,sizeof(int),cmp); qsort(fb,26,sizeof(int),cmp); int ok=1; for(int i=0;i<26;i++)if(fa[i]!=fb[i])ok=0; puts(ok?"true":"false"); return 0; }\n',
    },
    extraWrongSolutions: {
      // Checks frequency multiset without checking identical character set
      python: [{ name: 'ignore_char_set', code: 'from collections import Counter\na=input().strip(); b=input().strip()\nprint("true" if sorted(Counter(a).values())==sorted(Counter(b).values()) else "false")\n' }],
    },
    pairs: [
      ['abc','bca'], ['a','aa'], ['cabbba','abbccc'], ['uau','ssx'], ['aab','bbc'],
      ['a','a'], ['a','b'], ['ab','ab'], ['abbzzca','babzzcz'], ['aaabbbbccddeeeeefffff','aaaaabbcccdddeeeeffff'],
      ['xyz','zyx'], ['aabb','ccdd'], ['abb','baa'], ['abc','ab'], ['xxxx','xxxx'],
    ],
    makeCase: ([a, b]) => {
      if (a.length !== b.length) return { input: `${a}\n${b}\n`, output: 'false\n' };
      const fa = Array(26).fill(0), fb = Array(26).fill(0);
      for (const c of a) fa[c.charCodeAt(0) - 97]++;
      for (const c of b) fb[c.charCodeAt(0) - 97]++;
      const sameSet = fa.every((v, i) => (v === 0) === (fb[i] === 0));
      fa.sort((x, y) => x - y); fb.sort((x, y) => x - y);
      return { input: `${a}\n${b}\n`, output: `${sameSet && fa.every((v, i) => v === fb[i]) ? 'true' : 'false'}\n` };
    },
    explanations: ['Same charset {a,b,c} and frequency multiset [1,1,1].', 'Different lengths -> false.'],
  }),

  // 14. Legacy Repair: Divisible and Non-divisible Sums Difference
  buildSpec({
    slug: 'divisible-and-non-divisible-sums-difference',
    title: 'Divisible and Non-divisible Sums Difference',
    description: 'Given positive integers N and M, let num1 be the sum of all integers in [1, N] not divisible by M, and num2 be the sum of all integers in [1, N] divisible by M. Print num1 - num2.',
    inputFormat: 'Two integers N and M.',
    outputFormat: 'Single 64-bit integer num1 - num2.',
    constraints: ['1 <= N, M <= 10^6'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.divisibility', patternIds: ['divisibility'],
    difficultyScore: 2, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'n,m=map(int,input().split())\ntot=n*(n+1)//2; k=n//m; div=m*k*(k+1)//2\nprint(tot-2*div)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); long n=sc.nextLong(),m=sc.nextLong(),k=n/m; System.out.println(n*(n+1)/2 - m*k*(k+1)); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n,m; cin>>n>>m; long long k=n/m; cout<<(n*(n+1)/2 - m*k*(k+1))<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n,m; if(scanf("%lld %lld",&n,&m)==2){ long long k=n/m; printf("%lld\\n",n*(n+1)/2 - m*k*(k+1)); } return 0; }\n',
    },
    pairs: [[10,3], [5,6], [5,1], [1,1], [1,2], [100,10], [1000,7], [1000000,1], [1000000,3], [12,4], [7,2], [15,5], [20,21], [9,3], [50,11]],
    makeCase: ([n, m]) => { const N = BigInt(n), M = BigInt(m), k = N / M; return { input: `${n} ${m}\n`, output: `${(N * (N + 1n)) / 2n - M * k * (k + 1n)}\n` }; },
    explanations: ['num1=37, num2=18 -> 37-18=19.', 'None divisible by 6 -> 15-0=15.'],
  }),

  // 15. Legacy Repair: Find the Distinct Difference Array
  buildSpec({
    slug: 'find-the-distinct-difference-array',
    title: 'Find the Distinct Difference Array',
    description: 'Given an integer array nums of length N, for each index i output (number of distinct elements in nums[0..i]) minus (number of distinct elements in nums[i+1..N-1]).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N space-separated integers.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashset', patternIds: ['prefix-suffix'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a); suf=[0]*(n+1); s=set()\nfor i in range(n-1,-1,-1): s.add(a[i]); suf[i]=len(s)\ns.clear(); res=[]\nfor i in range(n): s.add(a[i]); res.append(len(s)-suf[i+1])\nprint(*res)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n],suf=new int[n+1]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Set<Integer> s=new HashSet<>(); for(int i=n-1;i>=0;i--){s.add(a[i]);suf[i]=s.size();} s.clear(); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){s.add(a[i]); if(i>0)sb.append(" "); sb.append(s.size()-suf[i+1]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n),suf(n+1,0); for(int i=0;i<n;i++)cin>>a[i]; unordered_set<int> s; for(int i=n-1;i>=0;i--){s.insert(a[i]);suf[i]=s.size();} s.clear(); for(int i=0;i<n;i++){s.insert(a[i]);cout<<(i?" ":"")<<((int)s.size()-suf[i+1]);} cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v,i;}P;\nint cmp(const void*x,const void*y){const P*a=x,*b=y;if(a->v!=b->v)return(a->v>b->v)-(a->v<b->v);return(a->i>b->i)-(a->i<b->i);}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; P*p=malloc(sizeof(P)*n); int*pref=calloc(n,sizeof(int)),*suf=calloc(n+1,sizeof(int)); for(int i=0;i<n;i++){scanf("%d",&p[i].v);p[i].i=i;} qsort(p,n,sizeof(P),cmp); for(int i=0;i<n;){ int j=i; while(j<n&&p[j].v==p[i].v)j++; pref[p[i].i]++; suf[p[j-1].i]++; i=j; } for(int i=1;i<n;i++)pref[i]+=pref[i-1]; for(int i=n-1;i>=0;i--)suf[i]+=suf[i+1]; for(int i=0;i<n;i++)printf("%s%d",i?" ":"",pref[i]-suf[i+1]); puts(""); free(p);free(pref);free(suf); return 0; }\n',
    },
    pairs: [[1,2,3,4,5], [3,2,3,4,2], [1], [5,5,5], [1,2], [-1,0,1], [2,2,1,1], [10,20,10,30], [7,8,9,7], [1,1,1,1], [4,3,2,1], [100,-100], [1,2,1,2,1], [6,6,5], [9,8,7,6,5,4]],
    makeCase: a => {
      const suf = Array(a.length + 1).fill(0), s = new Set();
      for (let i = a.length - 1; i >= 0; i--) { s.add(a[i]); suf[i] = s.size; }
      s.clear();
      const res = a.map((x, i) => { s.add(x); return s.size - suf[i + 1]; });
      return { input: `${a.length}\n${a.join(' ')}\n`, output: `${res.join(' ')}\n` };
    },
    explanations: ['Prefix distinct [1..5] minus suffix distinct [4..0] -> -3 -1 1 3 5.', 'At i=0: 1 - 3 = -2.'],
  }),

  // 16. Legacy Repair: Goal Parser Interpretation
  buildSpec({
    slug: 'goal-parser-interpretation',
    title: 'Goal Parser Interpretation',
    description: 'Given a command string consisting of "G", "()", and "(al)" in some order, interpret "G" -> "G", "()" -> "o", and "(al)" -> "al", and print the resulting string.',
    inputFormat: 'Single command string.',
    outputFormat: 'Interpreted string.',
    constraints: ['1 <= |command| <= 10^4'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['string-matching'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'print(input().strip().replace("()","o").replace("(al)","al"))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ System.out.println(new Scanner(System.in).next().replace("()","o").replace("(al)","al")); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s,out; cin>>s; for(size_t i=0;i<s.size();){ if(s[i]==\'G\'){out+=\'G\';i++;} else if(s[i+1]==\')\'){out+=\'o\';i+=2;} else{out+="al";i+=4;} } cout<<out<<"\\n"; }\n',
      c: '#include <stdio.h>\nchar s[10005];\nint main(void){ if(scanf("%10000s",s)==1){ for(int i=0;s[i];){ if(s[i]==\'G\'){putchar(\'G\');i++;} else if(s[i+1]==\')\'){putchar(\'o\');i+=2;} else{printf("al");i+=4;} } putchar(\'\\n\'); } return 0; }\n',
    },
    pairs: ['G()(al)', 'G()()()()(al)', '(al)G(al)()()G', 'G', '()', '(al)', 'GGG', '()()()', '(al)(al)', 'G()G(al)G', '()(al)G', '(al)()G', 'GGGG()()', '(al)G()', '()G(al)()'],
    makeCase: s => ({ input: `${s}\n`, output: `${s.replaceAll('()', 'o').replaceAll('(al)', 'al')}\n` }),
    explanations: ['G + () + (al) -> Goal.', 'G + 4*() + (al) -> Gooooal.'],
  }),

  // 17. Legacy Repair: Long Pressed Name
  buildSpec({
    slug: 'long-pressed-name',
    title: 'Long Pressed Name',
    description: 'Given lowercase strings `name` and `typed`, print "true" if `typed` could result from typing `name` with some characters long-pressed (repeated >= 1 times), else "false".',
    inputFormat: 'Line 1: name. Line 2: typed.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |name|, |typed| <= 10^4'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.same-direction', patternIds: ['same-direction-pointers'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'a=input().strip(); b=input().strip(); i=j=0\nwhile j<len(b):\n    if i<len(a) and a[i]==b[j]: i+=1; j+=1\n    elif j>0 and b[j]==b[j-1]: j+=1\n    else: print("false"); raise SystemExit\nprint("true" if i==len(a) else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String a=sc.next(),b=sc.next(); int i=0,j=0; while(j<b.length()){ if(i<a.length()&&a.charAt(i)==b.charAt(j)){i++;j++;} else if(j>0&&b.charAt(j)==b.charAt(j-1))j++; else{System.out.println("false");return;} } System.out.println(i==a.length()?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string a,b; cin>>a>>b; size_t i=0,j=0; while(j<b.size()){ if(i<a.size()&&a[i]==b[j]){i++;j++;} else if(j>0&&b[j]==b[j-1])j++; else{cout<<"false\\n";return 0;} } cout<<(i==a.size()?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar a[10005],b[10005];\nint main(void){ if(scanf("%10000s %10000s",a,b)!=2)return 0; int na=strlen(a),nb=strlen(b),i=0,j=0; while(j<nb){ if(i<na&&a[i]==b[j]){i++;j++;} else if(j>0&&b[j]==b[j-1])j++; else{puts("false");return 0;} } puts(i==na?"true":"false"); return 0; }\n',
    },
    pairs: [
      ['alex','aaleex'], ['saeed','ssaaedd'], ['leelee','lleeelee'], ['laiden','laiden'], ['a','b'],
      ['a','aaaa'], ['aa','a'], ['alex','aaleexa'], ['pyplrz','ppyypllr'], ['vtkgn','vttkgnn'],
      ['ab','aabbb'], ['abc','abcc'], ['ab','ba'], ['z','zz'], ['binari','bbiinnaarrriii'],
    ],
    makeCase: ([a, b]) => {
      let i = 0, j = 0, ok = true;
      while (j < b.length) {
        if (i < a.length && a[i] === b[j]) { i++; j++; }
        else if (j > 0 && b[j] === b[j - 1]) j++;
        else { ok = false; break; }
      }
      return { input: `${a}\n${b}\n`, output: `${ok && i === a.length ? 'true' : 'false'}\n` };
    },
    explanations: ['a and e were long-pressed.', 'Second e in saeed appears only once in ssaaedd.'],
  }),

  // 18. Legacy Repair: Merge Similar Items
  buildSpec({
    slug: 'merge-similar-items',
    title: 'Merge Similar Items by Value',
    description: 'Given two 2D lists items1 (N pairs) and items2 (M pairs) of [value, weight], sum the weights for each distinct value and print `value totalWeight` sorted by value ascending.',
    inputFormat: 'Line 1: N M. Next N lines: `v w` for items1. Next M lines: `v w` for items2.',
    outputFormat: 'Lines of `value totalWeight` sorted by value ascending.',
    constraints: ['1 <= N, M <= 10^4', '1 <= value, weight <= 10^6'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashmap', patternIds: ['grouping'],
    difficultyScore: 2, estimatedTimeMinutes: 12,
    referenceSolutions: {
      python: 'import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; mp=defaultdict(int)\nfor i in range(n+m): mp[d[2+2*i]]+=d[3+2*i]\nprint("\\n".join(f"{k} {mp[k]}" for k in sorted(mp)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); TreeMap<Integer,Long> mp=new TreeMap<>(); for(int i=0;i<n+m;i++){int v=sc.nextInt(); long w=sc.nextLong(); mp.put(v,mp.getOrDefault(v,0L)+w);} StringBuilder sb=new StringBuilder(); for(var e:mp.entrySet())sb.append(e.getKey()).append(" ").append(e.getValue()).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m,v; long long w; cin>>n>>m; map<int,long long> mp; for(int i=0;i<n+m;i++){cin>>v>>w;mp[v]+=w;} for(auto&[k,val]:mp)cout<<k<<" "<<val<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v;long long w;}P;\nint cmp(const void*x,const void*y){const P*a=x,*b=y;return(a->v>b->v)-(a->v<b->v);}\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; int t=n+m; P*p=malloc(sizeof(P)*t); for(int i=0;i<t;i++)scanf("%d %lld",&p[i].v,&p[i].w); qsort(p,t,sizeof(P),cmp); for(int i=0;i<t;){ int j=i; long long s=0; while(j<t&&p[j].v==p[i].v){s+=p[j].w;j++;} printf("%d %lld\\n",p[i].v,s); i=j; } free(p); return 0; }\n',
    },
    pairs: [
      [[[1,1],[4,5],[3,8]], [[3,1],[1,5]]],
      [[[1,1],[3,2],[2,3]], [[2,1],[3,2],[1,3]]],
      [[[1,3],[2,2]], [[7,1],[2,2],[1,4]]],
      [[[5,10]], [[5,20]]],
      [[[1,1]], [[2,2]]],
      [[[10,5],[20,5]], [[10,5],[30,1]]],
      [[[1,1000000]], [[1,1000000]]],
      [[[3,3],[1,1]], [[2,2]]],
      [[[4,4],[4,6]], [[4,10]]],
      [[[8,2],[7,3]], [[7,7],[8,8]]],
      [[[1,2],[3,4]], [[5,6]]],
      [[[9,1],[1,9]], [[1,1],[9,9]]],
      [[[2,5],[2,5]], [[2,5]]],
      [[[100,1]], [[200,2],[100,3]]],
      [[[6,6],[5,5],[4,4]], [[4,1],[5,2],[6,3]]],
    ],
    makeCase: ([a, b]) => {
      const m = new Map();
      for (const [v, w] of [...a, ...b]) m.set(v, (m.get(v) || 0) + w);
      const ks = [...m.keys()].sort((x, y) => x - y);
      return { input: `${a.length} ${b.length}\n${[...a, ...b].map(p => p.join(' ')).join('\n')}\n`, output: `${ks.map(k => `${k} ${m.get(k)}`).join('\n')}\n` };
    },
    explanations: ['Values 1(6), 3(9), 4(5).', 'Each value 1, 2, 3 sums to weight 4.'],
  }),

  // 19. Legacy Repair: Merge Strings Alternately
  buildSpec({
    slug: 'merge-strings-alternately',
    title: 'Merge Strings Alternately',
    description: 'Given two non-empty strings word1 and word2, merge them by alternating characters starting with word1, appending any remaining suffix of the longer string.',
    inputFormat: 'Line 1: word1. Line 2: word2.',
    outputFormat: 'Merged string.',
    constraints: ['1 <= |word1|, |word2| <= 10^4'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.sorted-merging', patternIds: ['merging'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'a=input().strip(); b=input().strip(); out=[]\nfor i in range(max(len(a),len(b))):\n    if i<len(a): out.append(a[i])\n    if i<len(b): out.append(b[i])\nprint("".join(out))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String a=sc.next(),b=sc.next(); StringBuilder sb=new StringBuilder(); int n=Math.max(a.length(),b.length()); for(int i=0;i<n;i++){if(i<a.length())sb.append(a.charAt(i));if(i<b.length())sb.append(b.charAt(i));} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ string a,b,o; cin>>a>>b; size_t n=max(a.size(),b.size()); for(size_t i=0;i<n;i++){if(i<a.size())o+=a[i];if(i<b.size())o+=b[i];} cout<<o<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar a[10005],b[10005];\nint main(void){ if(scanf("%10000s %10000s",a,b)!=2)return 0; int na=strlen(a),nb=strlen(b),n=na>nb?na:nb; for(int i=0;i<n;i++){if(i<na)putchar(a[i]);if(i<nb)putchar(b[i]);} putchar(\'\\n\'); return 0; }\n',
    },
    pairs: [['abc','pqr'], ['ab','pqrs'], ['abcd','pq'], ['a','b'], ['hello','world'], ['x','yyyyy'], ['zzzzz','a'], ['binari','kode'], ['123','4567'], ['aa','bb'], ['cat','dog'], ['one','three'], ['java','cpp'], ['py','thon'], ['a','abcde']],
    makeCase: ([a, b]) => { let o = ''; for (let i = 0; i < Math.max(a.length, b.length); i++) { if (i < a.length) o += a[i]; if (i < b.length) o += b[i]; } return { input: `${a}\n${b}\n`, output: `${o}\n` }; },
    explanations: ['"abc" + "pqr" -> "apbqcr".', 'Remaining "rs" appended at end.'],
  }),

  // 20. Legacy Repair: Minimum Common Value
  buildSpec({
    slug: 'minimum-common-value',
    title: 'Minimum Common Value in Two Sorted Arrays',
    description: 'Given two non-decreasing sorted integer arrays nums1 and nums2, find the smallest integer common to both arrays, or -1 if no common integer exists.',
    inputFormat: 'Line 1: N M. Line 2: N integers. Line 3: M integers.',
    outputFormat: 'Smallest common integer or -1.',
    constraints: ['1 <= N, M <= 10^5', '1 <= nums[i] <= 10^9'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.sorted-merging', patternIds: ['same-direction-pointers'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; a=d[2:2+n]; b=d[2+n:2+n+m]\ni=j=0\nwhile i<n and j<m:\n    if a[i]==b[j]: print(a[i]); raise SystemExit\n    if a[i]<b[j]: i+=1\n    else: j+=1\nprint(-1)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); int[] a=new int[n],b=new int[m]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); for(int i=0;i<m;i++)b[i]=sc.nextInt(); int i=0,j=0; while(i<n&&j<m){ if(a[i]==b[j]){System.out.println(a[i]);return;} if(a[i]<b[j])i++; else j++; } System.out.println(-1); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<int> a(n),b(m); for(int i=0;i<n;i++)cin>>a[i]; for(int i=0;i<m;i++)cin>>b[i]; int i=0,j=0; while(i<n&&j<m){ if(a[i]==b[j]){cout<<a[i]<<"\\n";return 0;} if(a[i]<b[j])i++; else j++; } cout<<-1<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; int*a=malloc(sizeof(int)*n),*b=malloc(sizeof(int)*m); for(int i=0;i<n;i++)scanf("%d",&a[i]); for(int i=0;i<m;i++)scanf("%d",&b[i]); int i=0,j=0,ans=-1; while(i<n&&j<m){ if(a[i]==b[j]){ans=a[i];break;} if(a[i]<b[j])i++; else j++; } printf("%d\\n",ans); free(a);free(b); return 0; }\n',
    },
    pairs: [
      [[1,2,3], [2,4]], [[1,2,3,6], [2,3,4,5]], [[1,3,5], [2,4,6]], [[5], [5]], [[5], [6]],
      [[1,1,2], [2,2,3]], [[10,20,30], [1,2,30]], [[1,2,3], [1,2,3]], [[1000000000], [1000000000]], [[1,2], [3,4]],
      [[2,4,6,8], [1,3,5,8]], [[1,5,9], [2,5,8]], [[7,8,9], [1,2,3]], [[3,3,3], [3]], [[1,4,7,10], [2,5,8,10]],
    ],
    makeCase: ([a, b]) => { const sb = new Set(b); const hit = a.find(x => sb.has(x)); return { input: `${a.length} ${b.length}\n${a.join(' ')}\n${b.join(' ')}\n`, output: `${hit ?? -1}\n` }; },
    explanations: ['2 is the smallest common integer.', '2 and 3 are common; smallest is 2.'],
  }),

  // 21. Legacy Repair: Number of Good Pairs
  buildSpec({
    slug: 'number-of-good-pairs',
    title: 'Number of Good Pairs',
    description: 'Given an integer array nums of length N, count the number of good pairs (i, j) such that i < j and nums[i] == nums[j].',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: '64-bit integer count.',
    constraints: ['1 <= N <= 10^5', '1 <= nums[i] <= 10^5'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['frequency-map'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nprint(sum(v*(v-1)//2 for v in Counter(d[1:1+d[0]]).values()))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); Map<Integer,Long> m=new HashMap<>(); long ans=0; for(int i=0;i<n;i++){ int x=sc.nextInt(); long c=m.getOrDefault(x,0L); ans+=c; m.put(x,c+1); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n; unordered_map<int,long long> m; long long ans=0; for(int i=0;i<n;i++){ cin>>x; ans+=m[x]++; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint cnt[100005];\nint main(void){ int n,x; if(scanf("%d",&n)!=1)return 0; long long ans=0; for(int i=0;i<n;i++){ scanf("%d",&x); ans+=cnt[x]++; } printf("%lld\\n",ans); return 0; }\n',
    },
    pairs: [[1,2,3,1,1,3], [1,1,1,1], [1,2,3], [5], [2,2], [3,3,3], [1,2,1,2,1,2], [10,10,10,10,10], [4,5,6,7], [1,1,2,2,3,3], [9,9,9,1,1], [8,8,8,8], [100,200,100], [7,7,7,7,7,7], [2,3,4,5,2]],
    makeCase: a => { const m = {}; let ans = 0; for (const x of a) { ans += (m[x] || 0); m[x] = (m[x] || 0) + 1; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['(0,3), (0,4), (3,4), (2,5) -> 4 good pairs.', '4 choose 2 = 6 pairs.'],
  }),

  // 22. Legacy Repair: Difference Between Ones and Zeros in Row and Column
  buildSpec({
    slug: 'difference-between-ones-and-zeros-in-row-and-column',
    title: 'Difference Between Ones and Zeros in Row and Column',
    description: 'Given an R x C binary matrix grid, compute diff[i][j] = onesRow[i] + onesCol[j] - zerosRow[i] - zerosCol[j] for every cell and print the R x C result matrix.',
    inputFormat: 'Line 1: R C. Next R lines: C binary integers.',
    outputFormat: 'R lines of C space-separated integers.',
    constraints: ['1 <= R, C <= 500', 'grid[i][j] in {0, 1}'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'],
    difficultyScore: 3, estimatedTimeMinutes: 15,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1]; g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\norow=[sum(row) for row in g]; ocol=[sum(g[i][j] for i in range(r)) for j in range(c)]\nfor i in range(r): print(*(2*orow[i]+2*ocol[j]-r-c for j in range(c)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int r=sc.nextInt(),c=sc.nextInt(); int[] or=new int[r],oc=new int[c]; for(int i=0;i<r;i++)for(int j=0;j<c;j++){int v=sc.nextInt();or[i]+=v;oc[j]+=v;} StringBuilder sb=new StringBuilder(); for(int i=0;i<r;i++){ for(int j=0;j<c;j++){if(j>0)sb.append(" "); sb.append(2*or[i]+2*oc[j]-r-c);} sb.append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int r,c,v; cin>>r>>c; vector<int> orow(r,0),ocol(c,0); for(int i=0;i<r;i++)for(int j=0;j<c;j++){cin>>v;orow[i]+=v;ocol[j]+=v;} for(int i=0;i<r;i++){for(int j=0;j<c;j++)cout<<(j?" ":"")<<(2*orow[i]+2*ocol[j]-r-c);cout<<"\\n";} }\n',
      c: '#include <stdio.h>\nint orow[505],ocol[505];\nint main(void){ int r,c,v; if(scanf("%d %d",&r,&c)!=2)return 0; for(int i=0;i<r;i++)for(int j=0;j<c;j++){scanf("%d",&v);orow[i]+=v;ocol[j]+=v;} for(int i=0;i<r;i++){for(int j=0;j<c;j++)printf("%s%d",j?" ":"",2*orow[i]+2*ocol[j]-r-c);puts("");} return 0; }\n',
    },
    pairs: [
      [[0,1,1],[1,0,1],[0,0,1]], [[1,1,1],[1,1,1]], [[0]], [[1]], [[0,1],[1,0]],
      [[0,0],[0,0]], [[1,1],[1,1]], [[1,0,1]], [[1],[0],[1]], [[0,1,0],[1,0,1],[0,1,0]],
      [[1,1,0],[0,0,1]], [[1,0],[0,0]], [[0,1,1,0]], [[1,1,1,1],[0,0,0,0]], [[0,0,1],[0,1,0],[1,0,0]],
    ],
    makeCase: g => {
      const r = g.length, c = g[0].length;
      const orow = g.map(row => row.reduce((a, b) => a + b, 0));
      const ocol = Array.from({ length: c }, (_, j) => g.reduce((a, row) => a + row[j], 0));
      const out = g.map((_, i) => Array.from({ length: c }, (_, j) => 2 * orow[i] + 2 * ocol[j] - r - c).join(' ')).join('\n');
      return { input: `${r} ${c}\n${g.map(row => row.join(' ')).join('\n')}\n`, output: `${out}\n` };
    },
    explanations: ['diff[0][0] = 2 + 1 - 1 - 2 = 0.', 'All ones 2x3 matrix yields 5 everywhere.'],
  }),

  // 23. Legacy Repair: Find the Winner of an Array Game
  buildSpec({
    slug: 'find-the-winner-of-an-array-game',
    title: 'Find the Winner of an Array Game',
    description: 'Given an integer array arr of N distinct integers and integer K, each round compares arr[0] and arr[1]; the larger stays at index 0 and the smaller moves to the back. The first element to win K consecutive rounds wins. Print the winner.',
    inputFormat: 'Line 1: N K. Line 2: N distinct integers.',
    outputFormat: 'Winning integer.',
    constraints: ['2 <= N <= 10^5', '1 <= K <= 10^9', '1 <= arr[i] <= 10^6'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.min-max', patternIds: ['traversal'],
    difficultyScore: 3, estimatedTimeMinutes: 15,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]\ncur=a[0]; win=0\nfor x in a[1:]:\n    if x>cur: cur=x; win=1\n    else: win+=1\n    if win==k: break\nprint(cur)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long k=sc.nextLong(); int cur=sc.nextInt(); long win=0; for(int i=1;i<n;i++){ int x=sc.nextInt(); if(x>cur){cur=x;win=1;} else win++; if(win==k)break; } System.out.println(cur); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,cur,x; long long k,win=0; cin>>n>>k>>cur; for(int i=1;i<n;i++){ cin>>x; if(x>cur){cur=x;win=1;} else win++; if(win==k)break; } cout<<cur<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n,cur,x; long long k,win=0; if(scanf("%d %lld %d",&n,&k,&cur)!=3)return 0; for(int i=1;i<n;i++){ scanf("%d",&x); if(x>cur){cur=x;win=1;} else win++; if(win==k)break; } printf("%d\\n",cur); return 0; }\n',
    },
    pairs: [
      [[2,1,3,5,4,6,7], 2], [[3,2,1], 10], [[1,9,8,2,3,7,6,4,5], 7], [[1,11,22,33,44,55,66,77,88,99], 1000000000],
      [[5,4], 1], [[4,5], 1], [[10,1,2,3], 2], [[1,10,2,3], 2], [[1,2,10,3], 1],
      [[6,5,4,3,2,1], 3], [[2,4,6,8], 1], [[8,6,4,2], 5], [[3,5,1,2], 2], [[7,2,9,1], 1], [[5,3,8,6,9], 3],
    ],
    makeCase: ([a, k]) => { let cur = a[0], w = 0; for (let i = 1; i < a.length; i++) { if (a[i] > cur) { cur = a[i]; w = 1; } else w++; if (w === k) break; } return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${cur}\n` }; },
    explanations: ['5 wins 2 consecutive rounds against 4 and 6.', 'Maximum element 3 wins once it reaches front.'],
  }),

  // 24. Missing Requirement: Rotation Under Additional Constraints (Adaptive)
  buildSpec({
    slug: 'bg-arr-rotate-within-bounds',
    title: 'Rotate Array Subrange [L, R] Right by K',
    description: 'Given an integer array of length N, 0-based inclusive bounds L and R (0 <= L <= R < N), and non-negative K, right-rotate only the subarray A[L..R] by K positions while keeping elements outside [L, R] unchanged.',
    inputFormat: 'Line 1: N L R K. Line 2: N integers.',
    outputFormat: 'Resulting N integers space-separated.',
    constraints: ['1 <= N <= 10^5', '0 <= L <= R < N', '0 <= K <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.rotation', patternIds: ['rotation', 'reversal'],
    usage: ['core-learning', 'adaptive-practice'],
    sourceType: 'master_generated',
    difficultyScore: 3, estimatedTimeMinutes: 15,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,l,r,k=d[0],d[1],d[2],d[3]; a=d[4:4+n]; m=r-l+1; s=k%m\nif s: a[l:r+1]=a[r+1-s:r+1]+a[l:r+1-s]\nprint(*a)\n',
      java: 'import java.util.*; public class Solution { static void rev(int[] a,int l,int r){while(l<r){int t=a[l];a[l++]=a[r];a[r--]=t;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),l=sc.nextInt(),r=sc.nextInt(); long k=sc.nextLong(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); int m=r-l+1,s=(int)(k%m); if(s>0){rev(a,l,r);rev(a,l,l+s-1);rev(a,l+s,r);} StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(a[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,l,r; long long k; cin>>n>>l>>r>>k; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; int m=r-l+1,s=(int)(k%m); if(s) rotate(a.begin()+l,a.begin()+r+1-s,a.begin()+r+1); for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nvoid rev(int*a,int l,int r){while(l<r){int t=a[l];a[l++]=a[r];a[r--]=t;}}\nint main(void){ int n,l,r; long long k; if(scanf("%d %d %d %lld",&n,&l,&r,&k)!=4)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); int m=r-l+1,s=(int)(k%m); if(s){rev(a,l,r);rev(a,l,l+s-1);rev(a,l+s,r);} for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a[i]); puts(""); free(a); return 0; }\n',
    },
    pairs: [
      [[1,2,3,4,5,6], 1, 4, 2], [[1,2,3,4], 0, 3, 1], [[10,20,30], 1, 1, 5],
      [[5], 0, 0, 100], [[1,2,3,4,5], 0, 4, 5], [[1,2,3,4,5], 2, 4, 1000000000],
      [[-1,-2,-3,-4], 1, 2, 1], [[9,8,7,6,5], 0, 2, 2], [[1,2,3,4,5], 1, 3, 0],
      [[7,7,7,7], 0, 3, 3], [[10,20,30,40], 2, 3, 1], [[1,2,3,4,5,6], 0, 5, 4],
      [[3,1,4,1,5,9], 1, 5, 3], [[0,1,0,1], 0, 1, 1], [[100,200,300], 0, 2, 2],
    ],
    makeCase: ([arr, l, r, k]) => { const a = [...arr], m = r - l + 1, s = k % m; if (s) { const sub = a.slice(l, r + 1); const rot = [...sub.slice(m - s), ...sub.slice(0, m - s)]; a.splice(l, m, ...rot); } return { input: `${arr.length} ${l} ${r} ${k}\n${arr.join(' ')}\n`, output: `${a.join(' ')}\n` }; },
    explanations: ['Subarray [2,3,4,5] right-rotated by 2 becomes [4,5,2,3].', 'Full array right-rotated by 1 -> 4 1 2 3.'],
  }),

  // 25. Missing Requirement: Independent Array Rotation Assessment Variation (Reserved)
  buildSpec({
    slug: 'bg-assess-net-rotation-parity',
    title: 'Multi-Step Net Rotation After Left and Right Shifts',
    description: 'Given an integer array of length N and Q shift operations (`L x` for left shift by x, `R x` for right shift by x), compute the final array after applying all Q shifts.',
    inputFormat: 'Line 1: N Q. Line 2: N integers. Next Q lines: `L x` or `R x`.',
    outputFormat: 'Final N integers space-separated.',
    constraints: ['1 <= N <= 10^5', '1 <= Q <= 10^4', '0 <= x <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.rotation', patternIds: ['rotation'],
    usage: ['topic-assessment', 'promotion-assessment'], pool: 'reserved_assessment',
    sourceType: 'master_generated',
    difficultyScore: 3, estimatedTimeMinutes: 15,
    referenceSolutions: {
      python: 'import sys\nt=sys.stdin.read().split()\nn,q=int(t[0]),int(t[1]); a=t[2:2+n]; idx=2+n; net=0\nfor _ in range(q):\n    d,x=t[idx],int(t[idx+1]); idx+=2\n    net=(net+(x if d=="L" else -x))%n\nprint(*(a[net:]+a[:net]))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),q=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); long net=0; for(int i=0;i<q;i++){ String d=sc.next(); long x=sc.nextLong(); net=(net+(d.equals("L")?x:-x))%n; } int s=(int)((net+n)%n); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(a[(s+i)%n]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,q; cin>>n>>q; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; long long net=0; for(int i=0;i<q;i++){string d;long long x;cin>>d>>x;net=(net+(d=="L"?x:-x))%n;} int s=(int)((net+n)%n); for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[(s+i)%n]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,q; if(scanf("%d %d",&n,&q)!=2)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); long long net=0; for(int i=0;i<q;i++){char d[4];long long x;scanf("%3s %lld",d,&x);net=(net+(d[0]==\'L\'?x:-x))%n;} int s=(int)((net+n)%n); for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a[(s+i)%n]); puts(""); free(a); return 0; }\n',
    },
    pairs: [
      [[1,2,3,4,5], [['L',2], ['R',1]]],
      [[10,20,30,40], [['R',3], ['L',1]]],
      [[42], [['L',1000000000], ['R',5]]],
      [[1,2,3], [['L',3], ['R',3]]],
      [[1,2,3,4], [['L',1000000000], ['R',1]]],
      [[5,6,7,8], [['R',1000000000]]],
      [[-1,0,1], [['L',1], ['L',1], ['L',1]]],
      [[9,8,7,6,5], [['R',2], ['R',3]]],
      [[1,2], [['L',1]]],
      [[1,2], [['R',1]]],
      [[1,2,3,4,5,6], [['L',4], ['R',1], ['L',2]]],
      [[7,7,7], [['L',2]]],
      [[10,20,30], [['R',0], ['L',0]]],
      [[4,5,6,7], [['L',5], ['R',9]]],
      [[100,200,300,400,500], [['R',12], ['L',7]]],
    ],
    makeCase: ([a, ops]) => {
      const n = a.length; let net = 0;
      for (const [d, x] of ops) net = (((net + (d === 'L' ? x : -x)) % n) + n) % n;
      const res = [...a.slice(net), ...a.slice(0, net)];
      return { input: `${n} ${ops.length}\n${a.join(' ')}\n${ops.map(o => o.join(' ')).join('\n')}\n`, output: `${res.join(' ')}\n` };
    },
    explanations: ['L 2 then R 1 equals net L 1 -> 2 3 4 5 1.', 'R 3 then L 1 equals net R 2 -> 30 40 10 20.'],
  }),
];

module.exports = { beginnerLegacyRepairBatch6 };
