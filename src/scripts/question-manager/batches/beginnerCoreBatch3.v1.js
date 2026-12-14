// Beginner Batch 3 (25 four-language DSA problems: 4 legacy repairs + 21 missing Beginner core requirements)
// Covers Arrays, Strings, Searching, Sorting, Hashing, Two Pointers, Basic Recursion.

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
  referenceSolutions, pairs, makeCase, explanations,
  hints = ['Handle empty, negative, duplicate, and boundary cases.', 'Verify I/O line format matches exactly.'],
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
    originReference: `batches/beginnerCoreBatch3.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:beginnerCoreBatch3.v1.js#${slug}`,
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

const beginnerCoreBatch3 = [
  // 1. Legacy Repair: Find the Difference
  buildSpec({
    slug: 'find-the-difference',
    title: 'Find the Difference',
    sourceType: 'master_curated',
    description: 'String t is formed by shuffling string s (which may be empty) and inserting exactly one lowercase letter at an arbitrary position. Print the added character.',
    inputFormat: 'Line 1: string s (may be empty). Line 2: string t.',
    outputFormat: 'Single added character.',
    constraints: ['0 <= length(s) <= 10^4', 'length(t) = length(s) + 1'],
    primaryTopicId: 'strings', subtopicId: 'strings.character-frequency', patternIds: ['xor', 'character-counting'],
    referenceSolutions: {
      python: 'import sys\ns=sys.stdin.readline().rstrip("\\r\\n")\nt=sys.stdin.readline().rstrip("\\r\\n")\nx=0\nfor c in s: x^=ord(c)\nfor c in t: x^=ord(c)\nprint(chr(x))\n',
      java: 'import java.io.*; public class Solution { public static void main(String[] args) throws Exception { BufferedReader br=new BufferedReader(new InputStreamReader(System.in)); String s=br.readLine(); String t=br.readLine(); if(s==null)s=""; if(t==null)t=""; int x=0; for(int i=0;i<s.length();i++) x^=s.charAt(i); for(int i=0;i<t.length();i++) x^=t.charAt(i); System.out.println((char)x); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s,t; getline(cin,s); getline(cin,t); if(!s.empty()&&s.back()==\'\\r\') s.pop_back(); if(!t.empty()&&t.back()==\'\\r\') t.pop_back(); int x=0; for(unsigned char c:s) x^=c; for(unsigned char c:t) x^=c; cout<<(char)x<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char s[20005],t[20005]; if(!fgets(s,sizeof(s),stdin)) s[0]=0; if(!fgets(t,sizeof(t),stdin)) t[0]=0; int x=0; for(int i=0;s[i]&&s[i]!=\'\\n\'&&s[i]!=\'\\r\';i++) x^=(unsigned char)s[i]; for(int i=0;t[i]&&t[i]!=\'\\n\'&&t[i]!=\'\\r\';i++) x^=(unsigned char)t[i]; printf("%c\\n",(char)x); return 0; }\n',
    },
    pairs: [['abcd','abcde'], ['','y'], ['a','aa'], ['ae','aea'], ['hello','lheolx'], ['xyz','zyxa'], ['aaa','aaaa'], ['code','edocc'], ['mnop','ponmq'], ['z','zz'], ['qwerty','ytreqwb'], ['miss','smiss'], ['abc','cbad'], ['test','ttesg'], ['p','qp']],
    makeCase: ([s, t]) => { let x = 0; for (const c of s + t) x ^= c.charCodeAt(0); return { input: `${s}\n${t}\n`, output: `${String.fromCharCode(x)}\n` }; },
    explanations: ['"e" was added to "abcd".', 'Empty string plus "y" gives "y".'],
  }),

  // 2. Legacy Repair: Find All Numbers Disappeared in an Array
  buildSpec({
    slug: 'find-all-numbers-disappeared-in-an-array',
    title: 'Find All Numbers Disappeared in an Array',
    sourceType: 'master_curated',
    description: 'Given an array nums of N integers where 1 <= nums[i] <= N, find all integers in [1, N] that do not appear in nums. Print them in strictly ascending order separated by spaces, or NONE if none are missing.',
    inputFormat: 'Line 1: N. Line 2: N integers in [1, N].',
    outputFormat: 'Ascending missing integers separated by single spaces, or NONE.',
    constraints: ['1 <= N <= 10^5', '1 <= nums[i] <= N'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.frequency', patternIds: ['in-place', 'frequency-map'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; seen=set(d[1:1+n])\nout=[i for i in range(1,n+1) if i not in seen]\nprint(" ".join(map(str,out)) if out else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt(); for(int i=0;i<n;i++){ int idx=Math.abs(a[i])-1; if(a[idx]>0) a[idx]=-a[idx]; } StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++) if(a[i]>0){ if(sb.length()>0)sb.append(" "); sb.append(i+1); } System.out.println(sb.length()==0?"NONE":sb.toString()); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++) cin>>a[i]; for(int i=0;i<n;i++){ int idx=abs(a[i])-1; if(a[idx]>0) a[idx]=-a[idx]; } bool f=true; for(int i=0;i<n;i++) if(a[i]>0){ if(!f) cout<<" "; cout<<(i+1); f=false; } if(f) cout<<"NONE"; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; int *a=malloc(sizeof(int)*n); for(int i=0;i<n;i++) scanf("%d",&a[i]); for(int i=0;i<n;i++){ int idx=abs(a[i])-1; if(a[idx]>0) a[idx]=-a[idx]; } int f=1; for(int i=0;i<n;i++) if(a[i]>0){ if(!f) putchar(\' \'); printf("%d",i+1); f=0; } if(f) puts("NONE"); else putchar(\'\\n\'); free(a); return 0; }\n',
    },
    pairs: [[4,3,2,7,8,2,3,1], [1,1], [1], [1,2,3,4], [4,4,4,4], [2,2], [3,3,3], [5,4,3,2,1], [1,1,2,2,3,3], [2,3,4,5,5], [1,3,5,5,5], [6,6,6,1,1,1], [1,2,2], [3,1,3], [7,7,7,7,7,7,7]],
    makeCase: a => { const s = new Set(a); const res = []; for (let i = 1; i <= a.length; i++) if (!s.has(i)) res.push(i); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${res.length ? res.join(' ') : 'NONE'}\n` }; },
    explanations: ['Numbers 5 and 6 are absent in [1..8].', '2 is missing from [1..2].'],
  }),

  // 3. Legacy Repair: Third Maximum Number
  buildSpec({
    slug: 'third-maximum-number',
    title: 'Third Maximum Number',
    sourceType: 'master_curated',
    description: 'Given an integer array nums of length N, return the third distinct maximum integer. If fewer than three distinct values exist, print the maximum integer.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Third distinct maximum, or overall maximum if fewer than 3 distinct values.',
    constraints: ['1 <= N <= 10^5', '-2^31 <= nums[i] <= 2^31 - 1'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.min-max', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nu=sorted(set(d[1:1+d[0]]), reverse=True)\nprint(u[2] if len(u)>=3 else u[0])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); Long a=null,b=null,c=null; for(int i=0;i<n;i++){ long x=sc.nextLong(); if((a!=null&&x==a)||(b!=null&&x==b)||(c!=null&&x==c)) continue; if(a==null||x>a){ c=b; b=a; a=x; } else if(b==null||x>b){ c=b; b=x; } else if(c==null||x>c){ c=x; } } System.out.println(c!=null?c:a); } }\n',
      cpp: '#include <iostream>\n#include <set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; set<long long> s; long long x; for(int i=0;i<n;i++){ cin>>x; s.insert(x); if(s.size()>3) s.erase(s.begin()); } cout<<(s.size()==3 ? *s.begin() : *s.rbegin())<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long a=0,b=0,c=0,x; int ha=0,hb=0,hc=0; for(int i=0;i<n;i++){ scanf("%lld",&x); if((ha&&x==a)||(hb&&x==b)||(hc&&x==c)) continue; if(!ha||x>a){ c=b;hc=hb; b=a;hb=ha; a=x;ha=1; } else if(!hb||x>b){ c=b;hc=hb; b=x;hb=1; } else if(!hc||x>c){ c=x;hc=1; } } printf("%lld\\n", hc?c:a); return 0; }\n',
    },
    pairs: [[3,2,1], [1,2], [2,2,3,1], [1,2,-2147483648], [-2147483648,-2147483648,1], [5,5,5], [10], [10,20,30,40], [-1,-2,-3,-4], [2147483647,0,-2147483648], [1,1,2,2], [9,8,8,7], [0,0,0,1,2], [100,50,100,25], [4,3,2,1,5]],
    makeCase: a => { const u = [...new Set(a)].sort((x, y) => y - x); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${u.length >= 3 ? u[2] : u[0]}\n` }; },
    explanations: ['Third distinct maximum is 1.', 'Only two distinct values -> returns overall max 2.'],
  }),

  // 4. Legacy Repair: Two Sum II - Input Array Is Sorted
  buildSpec({
    slug: 'two-sum-ii-input-array-is-sorted',
    title: 'Two Sum II - Input Array Is Sorted',
    sourceType: 'master_curated',
    description: 'Given a non-decreasing 1-indexed sorted array numbers of length N and integer target, find the unique pair of 1-based indices (i, j) with 1 <= i < j <= N such that numbers[i] + numbers[j] == target.',
    inputFormat: 'Line 1: N. Line 2: N sorted integers. Line 3: target.',
    outputFormat: 'Two 1-based indices `i j` separated by one space.',
    constraints: ['2 <= N <= 10^5', '-10^9 <= numbers[i], target <= 10^9'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.pair-search', patternIds: ['opposite-pointers'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; t=d[1+n]; l,r=0,n-1\nwhile l<r:\n    s=a[l]+a[r]\n    if s==t: print(l+1,r+1); break\n    elif s<t: l+=1\n    else: r-=1\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long t=sc.nextLong(); int l=0,r=n-1; while(l<r){ long s=a[l]+a[r]; if(s==t){System.out.println((l+1)+" "+(r+1)); return;} if(s<t)l++; else r--; } } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long t; cin>>t; int l=0,r=n-1; while(l<r){ long long s=a[l]+a[r]; if(s==t){cout<<(l+1)<<" "<<(r+1)<<"\\n"; return 0;} if(s<t)l++; else r--; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long t; scanf("%lld",&t); int l=0,r=n-1; while(l<r){ long long s=a[l]+a[r]; if(s==t){printf("%d %d\\n",l+1,r+1); break;} if(s<t)l++; else r--; } free(a); return 0; }\n',
    },
    pairs: [[[2,7,11,15],9], [[2,3,4],6], [[-1,0],-1], [[-5,-2,0,3,8],1], [[1,1],2], [[1,2,3,4,8],12], [[-10,-3,4,9,10],0], [[5,25,75],100], [[0,0,3,4],0], [[10,20,30,45],75], [[-1000000000,1000000000],0], [[3,24,50,79,88,150,345],200], [[1,4,6,8,10],10], [[-7,-4,-1,2,5],-2], [[2,5,9,14,21],26]],
    makeCase: ([a, t]) => { let l = 0, r = a.length - 1; while (l < r) { const s = a[l] + a[r]; if (s === t) break; if (s < t) l++; else r--; } return { input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: `${l + 1} ${r + 1}\n` }; },
    explanations: ['2 + 7 = 9 -> 1-based indices 1 and 2.', '2 + 4 = 6 -> 1-based indices 1 and 3.'],
  }),

  // 5. Union of Two Sorted Arrays
  buildSpec({
    slug: 'bg-arr-union-sorted',
    title: 'Union of Two Sorted Arrays',
    description: 'Given two non-decreasing sorted arrays A (length N) and B (length M), print the distinct elements in their union sorted in strictly ascending order.',
    inputFormat: 'Line 1: N and M. Line 2: N sorted integers. Line 3: M sorted integers.',
    outputFormat: 'Distinct ascending union elements separated by single spaces.',
    constraints: ['1 <= N, M <= 10^5', '-10^9 <= A[i], B[j] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.duplicates', patternIds: ['merging'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; a=d[2:2+n]; b=d[2+n:2+n+m]\ni=j=0; out=[]\nwhile i<n or j<m:\n    v = a[i] if (j>=m or (i<n and a[i]<=b[j])) else b[j]\n    if i<n and a[i]==v: i+=1\n    while j<m and b[j]==v: j+=1\n    if not out or out[-1]!=v: out.append(v)\nprint(" ".join(map(str,out)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(); long[] a=new long[n], b=new long[m]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); for(int i=0;i<m;i++) b[i]=sc.nextLong(); int i=0,j=0; boolean has=false; long last=0; StringBuilder sb=new StringBuilder(); while(i<n||j<m){ long v=(j>=m||(i<n&&a[i]<=b[j]))?a[i++]:b[j++]; if(!has||v!=last){ if(has)sb.append(" "); sb.append(v); has=true; last=v; } } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<long long> a(n),b(m); for(int i=0;i<n;i++) cin>>a[i]; for(int i=0;i<m;i++) cin>>b[i]; int i=0,j=0; bool h=false; long long last=0; while(i<n||j<m){ long long v=(j>=m||(i<n&&a[i]<=b[j]))?a[i++]:b[j++]; if(!h||v!=last){ if(h)cout<<" "; cout<<v; h=true; last=v; } } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2) return 0; long long *a=malloc(sizeof(long long)*n), *b=malloc(sizeof(long long)*m); for(int i=0;i<n;i++) scanf("%lld",&a[i]); for(int i=0;i<m;i++) scanf("%lld",&b[i]); int i=0,j=0,h=0; long long last=0; while(i<n||j<m){ long long v=(j>=m||(i<n&&a[i]<=b[j]))?a[i++]:b[j++]; if(!h||v!=last){ if(h)putchar(\' \'); printf("%lld",v); h=1; last=v; } } putchar(\'\\n\'); free(a); free(b); return 0; }\n',
    },
    pairs: [[[1,2,3,4,5],[1,2,3]], [[2,2,3,4,5],[1,1,2,3,4]], [[1],[2]], [[1],[1]], [[-5,-2,0],[-2,0,4]], [[7,7,7],[7,7]], [[1,3,5],[2,4,6]], [[-1000000000],[1000000000]], [[0,0,1],[1,2,2]], [[10,20],[5,15,25]], [[1,1,1,2],[2,3,3]], [[4,8,12],[4,8,12]], [[-3,-1],[-2,0]], [[5,10,15],[1,2]], [[1,2,3],[4,5,6]]],
    makeCase: ([a, b]) => { const u = [...new Set([...a, ...b])].sort((x, y) => x - y); return { input: `${a.length} ${b.length}\n${a.join(' ')}\n${b.join(' ')}\n`, output: `${u.join(' ')}\n` }; },
    explanations: ['Union without duplicates is 1 2 3 4 5.', 'Distinct sorted union is 1 2 3 4 5.'],
  }),

  // 6. Left Rotate Array by One
  buildSpec({
    slug: 'bg-arr-left-rotate-one',
    title: 'Left Rotate Array by One Position',
    description: 'Given an integer array of length N, rotate all elements to the left by exactly one position (moving A[0] to A[N-1]).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Left-rotated array elements separated by single spaces.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.rotation', patternIds: ['rotation'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nout=a[1:]+a[:1]\nprint(" ".join(map(str,out)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); StringBuilder sb=new StringBuilder(); for(int i=1;i<n;i++) sb.append(a[i]).append(" "); sb.append(a[0]); System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; for(int i=1;i<n;i++) cout<<a[i]<<" "; cout<<a[0]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); for(int i=1;i<n;i++) printf("%lld ",a[i]); printf("%lld\\n",a[0]); free(a); return 0; }\n',
    },
    pairs: [[1,2,3,4,5], [10], [1,2], [-5,0,5], [7,7,7], [9,8,7,6], [0,1,0,1], [-1000000000,1000000000], [3,1,4,1,5], [100,200,300], [5,4], [11,22,33,44], [-1,-2,-3], [8,0,8], [2,4,6,8,10,12]],
    makeCase: a => { const r = [...a.slice(1), a[0]]; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${r.join(' ')}\n` }; },
    explanations: ['First element 1 moves to the end: 2 3 4 5 1.', 'Single-element array stays unchanged.'],
  }),

  // 7. Largest and Smallest Element
  buildSpec({
    slug: 'bg-arr-largest-smallest',
    title: 'Array Minimum and Maximum Element',
    description: 'Given an integer array of length N, print two integers separated by a space: the minimum element and the maximum element.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Print `min max` separated by one space.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.min-max', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint(min(a), max(a))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long x=sc.nextLong(), mn=x, mx=x; for(int i=1;i<n;i++){ x=sc.nextLong(); if(x<mn)mn=x; if(x>mx)mx=x; } System.out.println(mn+" "+mx); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long x,mn,mx; cin>>x; mn=mx=x; for(int i=1;i<n;i++){ cin>>x; if(x<mn)mn=x; if(x>mx)mx=x; } cout<<mn<<" "<<mx<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long x,mn,mx; scanf("%lld",&x); mn=mx=x; for(int i=1;i<n;i++){ scanf("%lld",&x); if(x<mn)mn=x; if(x>mx)mx=x; } printf("%lld %lld\\n",mn,mx); } return 0; }\n',
    },
    pairs: [[3,1,9,-2,5], [42], [-1000000000,1000000000], [5,5,5,5], [-9,-8,-7,-6], [0,0], [100,90,80,70], [1,2], [2,1], [-5,0,5], [10,10,1,10], [999,1,500], [-3,-1,-4,-1,-5], [123456,654321], [7]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${Math.min(...a)} ${Math.max(...a)}\n` }),
    explanations: ['Smallest is -2, largest is 9.', 'Single element 42 is both min and max.'],
  }),

  // 8. Find Duplicate Elements in Array
  buildSpec({
    slug: 'bg-arr-find-duplicates',
    title: 'List Repeated Array Elements Sorted',
    description: 'Given N integers, find all distinct values that appear at least twice in the array and print them sorted in ascending order, or NONE if all values are distinct.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Ascending duplicate integers separated by single spaces, or NONE.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.duplicates', patternIds: ['frequency-map'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nc=Counter(d[1:1+d[0]])\nres=sorted(k for k,v in c.items() if v>=2)\nprint(" ".join(map(str,res)) if res else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); HashMap<Long,Integer> m=new HashMap<>(); TreeSet<Long> res=new TreeSet<>(); for(int i=0;i<n;i++){ long x=sc.nextLong(); int c=m.getOrDefault(x,0)+1; m.put(x,c); if(c==2) res.add(x); } if(res.isEmpty()){System.out.println("NONE"); return;} StringBuilder sb=new StringBuilder(); for(long x:res){if(sb.length()>0)sb.append(" "); sb.append(x);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; map<long long,int> m; long long x; for(int i=0;i<n;i++){ cin>>x; m[x]++; } bool f=true; for(auto& [k,v]:m) if(v>=2){ if(!f)cout<<" "; cout<<k; f=false; } if(f) cout<<"NONE"; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); int f=1; for(int i=0;i<n;){ int j=i; while(j<n&&a[j]==a[i]) j++; if(j-i>=2){ if(!f)putchar(\' \'); printf("%lld",a[i]); f=0; } i=j; } if(f) puts("NONE"); else putchar(\'\\n\'); free(a); return 0; }\n',
    },
    pairs: [[4,3,2,7,8,2,3,1], [1,2,3,4], [5], [5,5,5], [-1,-1,0,0,1], [10,20,10], [-1000000000,1000000000,-1000000000], [1,1], [9,8,7,6,5,4], [2,2,1,1,3,3], [0,0,0,1], [7,3,7,2,3,1], [4,5,4], [8,8], [1,2,3,1,2]],
    makeCase: a => { const m = new Map(); for (const x of a) m.set(x, (m.get(x) || 0) + 1); const res = [...m.entries()].filter(([, v]) => v >= 2).map(([k]) => k).sort((x, y) => x - y); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${res.length ? res.join(' ') : 'NONE'}\n` }; },
    explanations: ['2 and 3 appear twice.', 'All values are unique -> NONE.'],
  }),

  // 9. Single Number (XOR unique element)
  buildSpec({
    slug: 'bg-arr-single-number-xor',
    title: 'Single Occurrence Element (XOR)',
    description: 'Given a non-empty array of N integers where every value appears exactly twice except one value appearing once, print that unique integer in O(N) time and O(1) extra space.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'The single non-repeated integer.',
    constraints: ['1 <= N <= 10^5', 'N is odd', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.frequency', patternIds: ['xor'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nr=0\nfor x in d[1:1+d[0]]: r^=x\nprint(r)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long r=0; for(int i=0;i<n;i++) r^=sc.nextLong(); System.out.println(r); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long r=0,x; for(int i=0;i<n;i++){ cin>>x; r^=x; } cout<<r<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ long long r=0,x; for(int i=0;i<n;i++){ scanf("%lld",&x); r^=x; } printf("%lld\\n",r); } return 0; }\n',
    },
    pairs: [[4,1,2,1,2], [1], [-3,5,-3], [0,7,0], [1000000000,9,9], [-1000000000,-1000000000,42], [2,2,3], [8,9,8,10,10], [1,2,3,2,1], [-5,-5,-9], [7,7,7,7,0], [11,22,33,11,33], [99,1,99], [6,3,6,4,4], [-1,-2,-1,-2,-3]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${a.reduce((r, x) => r ^ x, 0)}\n` }),
    explanations: ['4 appears once while 1 and 2 appear twice.', 'Single-element array returns 1.'],
  }),

  // 10. Longest Common Prefix
  buildSpec({
    slug: 'bg-str-longest-common-prefix',
    title: 'Longest Common Prefix of Words',
    description: 'Given N non-empty words, print their longest common prefix string, or NONE if no common prefix exists.',
    inputFormat: 'Line 1: N. Next N lines: one word per line.',
    outputFormat: 'Longest common prefix string, or NONE.',
    constraints: ['1 <= N <= 10^4', '1 <= length(word) <= 10^3'],
    primaryTopicId: 'strings', subtopicId: 'strings.comparison', patternIds: ['string-matching'],
    referenceSolutions: {
      python: 'import sys\nd=sys.stdin.read().split()\nn=int(d[0]); w=d[1:1+n]; p=w[0]\nfor s in w[1:]:\n    while not s.startswith(p): p=p[:-1]\nprint(p if p else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); String p=sc.next(); for(int i=1;i<n;i++){ String s=sc.next(); while(!s.startsWith(p)) p=p.substring(0,p.length()-1); } System.out.println(p.isEmpty()?"NONE":p); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ int n; cin>>n; string p,s; cin>>p; for(int i=1;i<n;i++){ cin>>s; while(s.compare(0,p.size(),p)!=0) p.pop_back(); } cout<<(p.empty()?"NONE":p)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; static char p[2005], s[2005]; scanf("%2004s",p); for(int i=1;i<n;i++){ scanf("%2004s",s); int k=0; while(p[k]&&s[k]&&p[k]==s[k]) k++; p[k]=0; } puts(p[0]?p:"NONE"); return 0; }\n',
    },
    pairs: [['flower','flow','flight'], ['dog','racecar','car'], ['solo'], ['same','same','same'], ['prefix','preface','pre'], ['abc','ab','a'], ['a','b'], ['interview','internet','internal'], ['code','coder','coding'], ['binari','binary','bin'], ['x','x','x'], ['alpha','alpine'], ['test','testing','tested'], ['zero','one'], ['match','matchbox','matching']],
    makeCase: w => { let p = w[0]; for (const s of w.slice(1)) while (!s.startsWith(p)) p = p.slice(0, -1); return { input: `${w.length}\n${w.join('\n')}\n`, output: `${p || 'NONE'}\n` }; },
    explanations: ['"fl" is shared by all three words.', 'No shared starting character -> NONE.'],
  }),

  // 11. First Unique Character Index
  buildSpec({
    slug: 'bg-str-first-unique-char',
    title: 'First Unique Character Index',
    description: 'Given a lowercase string S, find the 0-based index of the first character appearing only once in S, or -1 if none exists.',
    inputFormat: 'Single word string S.',
    outputFormat: '0-based index or -1.',
    constraints: ['1 <= length(S) <= 10^5'],
    primaryTopicId: 'strings', subtopicId: 'strings.character-frequency', patternIds: ['character-counting'],
    referenceSolutions: {
      python: 'from collections import Counter\ns=input().strip(); c=Counter(s)\nfor i,ch in enumerate(s):\n    if c[ch]==1: print(i); break\nelse: print(-1)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int[] f=new int[256]; for(int i=0;i<s.length();i++) f[s.charAt(i)]++; for(int i=0;i<s.length();i++) if(f[s.charAt(i)]==1){System.out.println(i); return;} System.out.println(-1); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; int f[256]={0}; for(unsigned char c:s) f[c]++; for(size_t i=0;i<s.size();i++) if(f[(unsigned char)s[i]]==1){cout<<i<<"\\n"; return 0;} cout<<"-1\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ static char s[100005]; if(scanf("%100004s",s)==1){ int f[256]={0}; for(int i=0;s[i];i++) f[(unsigned char)s[i]]++; for(int i=0;s[i];i++) if(f[(unsigned char)s[i]]==1){printf("%d\\n",i); return 0;} puts("-1"); } return 0; }\n',
    },
    pairs: ['leetcode', 'loveleetcode', 'aabb', 'z', 'abcabc', 'abacabad', 'xxyyzzw', 'swiss', 'programming', 'aaabccc', 'ababab', 'unique', 'mamma', 'k', 'zztopzz'],
    makeCase: s => { const m = {}; for (const c of s) m[c] = (m[c] || 0) + 1; let idx = -1; for (let i = 0; i < s.length; i++) if (m[s[i]] === 1) { idx = i; break; } return { input: `${s}\n`, output: `${idx}\n` }; },
    explanations: ['"l" at index 0 appears once.', 'All characters appear at least twice -> -1.'],
  }),

  // 12. Reverse Vowels of a String
  buildSpec({
    slug: 'bg-str-reverse-vowels',
    title: 'Reverse Vowels in a Word',
    description: 'Given a word S of printable non-space characters, reverse only the vowels (`a, e, i, o, u`, lowercase or uppercase) while leaving all other characters in place.',
    inputFormat: 'Single word S.',
    outputFormat: 'Modified word with vowels reversed.',
    constraints: ['1 <= length(S) <= 10^5'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', patternIds: ['opposite-pointers'],
    referenceSolutions: {
      python: 's=list(input().strip()); v=set("aeiouAEIOU"); l,r=0,len(s)-1\nwhile l<r:\n    while l<r and s[l] not in v: l+=1\n    while l<r and s[r] not in v: r-=1\n    s[l],s[r]=s[r],s[l]; l+=1; r-=1\nprint("".join(s))\n',
      java: 'import java.util.*; public class Solution { static boolean iv(char c){ return "aeiouAEIOU".indexOf(c)>=0; } public static void main(String[] args){ char[] s=new Scanner(System.in).next().toCharArray(); int l=0,r=s.length-1; while(l<r){ while(l<r&&!iv(s[l]))l++; while(l<r&&!iv(s[r]))r--; char t=s[l]; s[l++]=s[r]; s[r--]=t; } System.out.println(new String(s)); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nbool iv(char c){ return string("aeiouAEIOU").find(c)!=string::npos; }\nint main(){ string s; cin>>s; int l=0,r=(int)s.size()-1; while(l<r){ while(l<r&&!iv(s[l]))l++; while(l<r&&!iv(s[r]))r--; swap(s[l++],s[r--]); } cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint iv(char c){ return strchr("aeiouAEIOU",c)!=NULL; }\nint main(void){ static char s[100005]; if(scanf("%100004s",s)==1){ int l=0,r=(int)strlen(s)-1; while(l<r){ while(l<r&&!iv(s[l]))l++; while(l<r&&!iv(s[r]))r--; char t=s[l]; s[l++]=s[r]; s[r--]=t; } puts(s); } return 0; }\n',
    },
    pairs: ['hello', 'leetcode', 'AEIOU', 'bcdfg', 'a', 'racecar', 'IceCreAm', 'programming', 'uoiea', 'xyz', 'BiNaRiKoDe', 'oa', 'educatE', 'rhythms', 'AbCdEf'],
    makeCase: s => { const a = [...s]; const iv = c => 'aeiouAEIOU'.includes(c); let l = 0, r = a.length - 1; while (l < r) { while (l < r && !iv(a[l])) l++; while (l < r && !iv(a[r])) r--; [a[l], a[r]] = [a[r], a[l]]; l++; r--; } return { input: `${s}\n`, output: `${a.join('')}\n` }; },
    explanations: ['"e" and "o" swap -> "holle".', 'Vowels e, e, o, e reverse -> "leotcede".'],
  }),

  // 13. Count Vowels and Consonants
  buildSpec({
    slug: 'bg-str-count-vowels-consonants',
    title: 'Count Alphabetic Vowels and Consonants',
    description: 'Given a line of text S, count ASCII alphabetic vowels (`a,e,i,o,u`, case-insensitive) and ASCII alphabetic consonants. Ignore digits, spaces, and punctuation.',
    inputFormat: 'One line string S.',
    outputFormat: 'Print `vowels consonants` separated by one space.',
    constraints: ['1 <= length(S) <= 10^4'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['character-counting'],
    referenceSolutions: {
      python: 'import sys\ns=sys.stdin.readline()\nv=c=0\nfor ch in s:\n    if ch.isalpha():\n        if ch.lower() in "aeiou": v+=1\n        else: c+=1\nprint(v,c)\n',
      java: 'import java.io.*; public class Solution { public static void main(String[] args) throws Exception { String s=new BufferedReader(new InputStreamReader(System.in)).readLine(); if(s==null)s=""; int v=0,c=0; for(int i=0;i<s.length();i++){ char ch=Character.toLowerCase(s.charAt(i)); if(ch>=\'a\'&&ch<=\'z\'){ if("aeiou".indexOf(ch)>=0) v++; else c++; } } System.out.println(v+" "+c); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\nint main(){ string s; getline(cin,s); int v=0,c=0; for(unsigned char ch:s) if(isalpha(ch)){ char l=tolower(ch); if(l==\'a\'||l==\'e\'||l==\'i\'||l==\'o\'||l==\'u\') v++; else c++; } cout<<v<<" "<<c<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <ctype.h>\n#include <string.h>\nint main(void){ static char s[20005]; if(!fgets(s,sizeof(s),stdin)) s[0]=0; int v=0,c=0; for(int i=0;s[i];i++) if(isalpha((unsigned char)s[i])){ char l=(char)tolower((unsigned char)s[i]); if(strchr("aeiou",l)) v++; else c++; } printf("%d %d\\n",v,c); return 0; }\n',
    },
    pairs: ['Hello World', 'AEIOU', '12345!', 'BinariKode 2026', 'bcdfg', 'a', 'Queue', 'C++ Java Python', '   ', 'programming', 'O(N log N)', 'xyz XYZ', 'vowels & consonants', '000a000b', 'The quick brown fox'],
    makeCase: s => { let v = 0, c = 0; for (const ch of s.toLowerCase()) if (ch >= 'a' && ch <= 'z') { if ('aeiou'.includes(ch)) v++; else c++; } return { input: `${s}\n`, output: `${v} ${c}\n` }; },
    explanations: ['"Hello World" has 3 vowels (e,o,o) and 7 consonants.', '"AEIOU" has 5 vowels and 0 consonants.'],
  }),

  // 14. Check String Rotation
  buildSpec({
    slug: 'bg-str-check-rotation',
    title: 'Check If One String Is Rotation of Another',
    description: 'Given two non-empty words A and B, print "true" if B can be obtained by circularly rotating A by any number of positions, otherwise print "false".',
    inputFormat: 'Line 1: string A. Line 2: string B.',
    outputFormat: 'true or false.',
    constraints: ['1 <= length(A), length(B) <= 10^4'],
    primaryTopicId: 'strings', subtopicId: 'strings.comparison', patternIds: ['string-matching'],
    referenceSolutions: {
      python: 'import sys\nd=sys.stdin.read().split()\na,b=d[0],d[1]\nprint("true" if len(a)==len(b) and b in (a+a) else "false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String a=sc.next(), b=sc.next(); System.out.println(a.length()==b.length() && (a+a).contains(b)?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string a,b; cin>>a>>b; cout<<(a.size()==b.size() && (a+a).find(b)!=string::npos?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint main(void){ static char a[10005], b[10005], aa[20005]; if(scanf("%10004s %10004s",a,b)==2){ if(strlen(a)!=strlen(b)){puts("false"); return 0;} strcpy(aa,a); strcat(aa,a); puts(strstr(aa,b)?"true":"false"); } return 0; }\n',
    },
    pairs: [['abcde','cdeab'], ['abcde','abced'], ['a','a'], ['a','b'], ['ab','aba'], ['waterbottle','erbottlewat'], ['aa','aa'], ['hello','llohe'], ['rotation','tationro'], ['abc','cab'], ['abc','acb'], ['aab','aba'], ['abba','baab'], ['abab','baba'], ['abcd','dcba']],
    makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: `${a.length === b.length && (a + a).includes(b) ? 'true' : 'false'}\n` }),
    explanations: ['Rotating "abcde" left by 2 yields "cdeab".', '"abced" is not a circular shift of "abcde".'],
  }),

  // 15. Toggle Character Case
  buildSpec({
    slug: 'bg-str-toggle-case',
    title: 'Toggle ASCII Letter Case',
    description: 'Given a line of text S, convert every lowercase ASCII letter to uppercase and every uppercase ASCII letter to lowercase, leaving non-letters unchanged.',
    inputFormat: 'One line string S.',
    outputFormat: 'Case-toggled string.',
    constraints: ['1 <= length(S) <= 10^4'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['character-counting'],
    referenceSolutions: {
      python: 'import sys\ns=sys.stdin.readline().rstrip("\\r\\n")\nprint(s.swapcase())\n',
      java: 'import java.io.*; public class Solution { public static void main(String[] args) throws Exception { String s=new BufferedReader(new InputStreamReader(System.in)).readLine(); if(s==null)s=""; StringBuilder sb=new StringBuilder(); for(char c:s.toCharArray()){ if(c>=\'a\'&&c<=\'z\') sb.append((char)(c-\'a\'+\'A\')); else if(c>=\'A\'&&c<=\'Z\') sb.append((char)(c-\'A\'+\'a\')); else sb.append(c); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\nint main(){ string s; getline(cin,s); if(!s.empty()&&s.back()==\'\\r\') s.pop_back(); for(char& c:s){ if(islower((unsigned char)c)) c=toupper((unsigned char)c); else if(isupper((unsigned char)c)) c=tolower((unsigned char)c); } cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <ctype.h>\n#include <string.h>\nint main(void){ static char s[20005]; if(!fgets(s,sizeof(s),stdin)) s[0]=0; int n=(int)strlen(s); while(n&&(s[n-1]==\'\\n\'||s[n-1]==\'\\r\')) s[--n]=0; for(int i=0;s[i];i++){ if(islower((unsigned char)s[i])) s[i]=(char)toupper((unsigned char)s[i]); else if(isupper((unsigned char)s[i])) s[i]=(char)tolower((unsigned char)s[i]); } puts(s); return 0; }\n',
    },
    pairs: ['BinariKode', 'Hello World 123!', 'ALLCAPS', 'alllower', 'aB1cD2', 'Z', 'x', 'Java+C++', 'MiXeD cAsE', '999', 'a-b_c', 'Campus2026', 'AaBbCc', 'Zz', 'Test!Case?'],
    makeCase: s => ({ input: `${s}\n`, output: `${[...s].map(c => (c >= 'a' && c <= 'z' ? c.toUpperCase() : c >= 'A' && c <= 'Z' ? c.toLowerCase() : c)).join('')}\n` }),
    explanations: ['"BinariKode" toggles to "bINARIkODE".', 'Non-letters stay unchanged.'],
  }),

  // 16. Remove Spaces
  buildSpec({
    slug: 'bg-str-remove-spaces',
    title: 'Strip All Spaces From Line',
    description: 'Given a line of text S containing at least one non-space character, print S with all space characters (` `) removed.',
    inputFormat: 'One line string S.',
    outputFormat: 'String S with all space characters removed.',
    constraints: ['1 <= length(S) <= 10^4', 'S contains at least one non-space character'],
    primaryTopicId: 'strings', subtopicId: 'strings.word-processing', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nprint(sys.stdin.readline().rstrip("\\r\\n").replace(" ",""))\n',
      java: 'import java.io.*; public class Solution { public static void main(String[] args) throws Exception { String s=new BufferedReader(new InputStreamReader(System.in)).readLine(); System.out.println(s.replace(" ","")); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s,o; getline(cin,s); for(char c:s) if(c!=\' \'&&c!=\'\\r\') o.push_back(c); cout<<o<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ static char s[20005]; if(!fgets(s,sizeof(s),stdin)) return 0; for(int i=0;s[i];i++) if(s[i]!=\' \'&&s[i]!=\'\\n\'&&s[i]!=\'\\r\') putchar(s[i]); putchar(\'\\n\'); return 0; }\n',
    },
    pairs: ['hello world', '  a   b  c  ', 'nospace', 'BinariKode DSA Platform', ' 1 2 3 ', 'x y z', 'single ', ' leading', 'a     z', 'keep_under scores', 'tab\tstays', 'p q r s t', 'foo bar baz', 'A  B', 'done!'],
    makeCase: s => ({ input: `${s}\n`, output: `${s.replace(/ /g, '')}\n` }),
    explanations: ['Spaces removed -> "helloworld".', 'Multiple/leading spaces stripped -> "abc".'],
  }),

  // 17. Upper Bound Index
  buildSpec({
    slug: 'bg-search-upper-bound',
    title: 'Upper Bound in Sorted Array',
    description: 'Given a non-decreasing array A of N integers and target X, print the smallest 0-based index i where A[i] > X, or N if no such element exists.',
    inputFormat: 'Line 1: N. Line 2: N non-decreasing integers. Line 3: X.',
    outputFormat: 'Upper bound index in [0, N].',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], X <= 10^9'],
    primaryTopicId: 'searching', subtopicId: 'searching.lower-upper-bound', patternIds: ['boundary-search'],
    referenceSolutions: {
      python: 'import sys, bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; x=d[1+n]\nprint(bisect.bisect_right(a,x))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long x=sc.nextLong(); int l=0,r=n; while(l<r){ int m=l+(r-l)/2; if(a[m]<=x) l=m+1; else r=m; } System.out.println(l); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long x; cin>>x; cout<<(upper_bound(a.begin(),a.end(),x)-a.begin())<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long x; scanf("%lld",&x); int l=0,r=n; while(l<r){ int m=l+(r-l)/2; if(a[m]<=x) l=m+1; else r=m; } printf("%d\\n",l); free(a); return 0; }\n',
    },
    pairs: [[[1,2,2,2,5,8],2], [[1,3,5,7],7], [[1,3,5,7],0], [[5],5], [[5],4], [[5],6], [[-10,-5,-5,0,5],-5], [[2,2,2,2],2], [[2,2,2,2],1], [[1,4,7,10,15],7], [[-1000000000,1000000000],0], [[1,2,3,4,5,6,7,8],4], [[1,2,3,4,5,6,7,8],8], [[10,20,30,30,30,40],30], [[-5,-5,-5],-5]],
    makeCase: ([a, x]) => { let i = 0; while (i < a.length && a[i] <= x) i++; return { input: `${a.length}\n${a.join(' ')}\n${x}\n`, output: `${i}\n` }; },
    explanations: ['First index strictly > 2 is index 4 (value 5).', 'No value strictly > 7 -> returns N = 4.'],
  }),

  // 18. Count Occurrences in Sorted Array
  buildSpec({
    slug: 'bg-search-count-occurrences',
    title: 'Count Target Occurrences in Sorted Array',
    description: 'Given a sorted array A of N integers and target X, compute how many times X occurs in A using O(log N) binary search bounds.',
    inputFormat: 'Line 1: N. Line 2: N non-decreasing integers. Line 3: X.',
    outputFormat: 'Frequency count of X in A.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], X <= 10^9'],
    primaryTopicId: 'searching', subtopicId: 'searching.first-last-occurrence', patternIds: ['binary-search'],
    referenceSolutions: {
      python: 'import sys, bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; x=d[1+n]\nprint(bisect.bisect_right(a,x)-bisect.bisect_left(a,x))\n',
      java: 'import java.util.*; public class Solution { static int lb(long[] a,long x){ int l=0,r=a.length; while(l<r){int m=l+(r-l)/2; if(a[m]<x)l=m+1; else r=m;} return l; } static int ub(long[] a,long x){ int l=0,r=a.length; while(l<r){int m=l+(r-l)/2; if(a[m]<=x)l=m+1; else r=m;} return l; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long x=sc.nextLong(); System.out.println(ub(a,x)-lb(a,x)); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long x; cin>>x; cout<<(upper_bound(a.begin(),a.end(),x)-lower_bound(a.begin(),a.end(),x))<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint lb(long long*a,int n,long long x){int l=0,r=n;while(l<r){int m=l+(r-l)/2;if(a[m]<x)l=m+1;else r=m;}return l;}\nint ub(long long*a,int n,long long x){int l=0,r=n;while(l<r){int m=l+(r-l)/2;if(a[m]<=x)l=m+1;else r=m;}return l;}\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long x; scanf("%lld",&x); printf("%d\\n", ub(a,n,x)-lb(a,n,x)); free(a); return 0; }\n',
    },
    pairs: [[[1,2,2,2,5,8],2], [[1,3,5,7],4], [[5],5], [[5],6], [[7,7,7,7,7],7], [[-10,-5,-5,0,5],-5], [[1,1,2,3,4],1], [[1,2,3,4,4],4], [[-1000000000,-1000000000],-1000000000], [[0,1,2,3],9], [[10,20,30,30,30,40],30], [[2,4,6,8],6], [[1,2,3,4,5],0], [[-3,-2,-1,-1,-1],-1], [[5,5],5]],
    makeCase: ([a, x]) => ({ input: `${a.length}\n${a.join(' ')}\n${x}\n`, output: `${a.filter(v => v === x).length}\n` }),
    explanations: ['2 appears 3 times.', '4 is absent -> 0 occurrences.'],
  }),

  // 19. Floor and Ceiling in Sorted Array
  buildSpec({
    slug: 'bg-search-floor-ceil',
    title: 'Floor and Ceiling Values in Sorted Array',
    description: 'Given a sorted array A of N integers and target X, find the greatest element <= X (floor, or NO_FLOOR if none) and the smallest element >= X (ceiling, or NO_CEIL if none).',
    inputFormat: 'Line 1: N. Line 2: N non-decreasing integers. Line 3: X.',
    outputFormat: 'Print `floor ceil` separated by one space, using NO_FLOOR / NO_CEIL when missing.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], X <= 10^9'],
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['boundary-search'],
    referenceSolutions: {
      python: 'import sys, bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; x=d[1+n]\ni=bisect.bisect_left(a,x)\nceil=str(a[i]) if i<n else "NO_CEIL"\nj=bisect.bisect_right(a,x)-1\nfl=str(a[j]) if j>=0 else "NO_FLOOR"\nprint(fl, ceil)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long x=sc.nextLong(); int l=0,r=n; while(l<r){int m=l+(r-l)/2; if(a[m]<x)l=m+1; else r=m;} String ceil=l<n?Long.toString(a[l]):"NO_CEIL"; l=0; r=n; while(l<r){int m=l+(r-l)/2; if(a[m]<=x)l=m+1; else r=m;} String fl=(l-1>=0)?Long.toString(a[l-1]):"NO_FLOOR"; System.out.println(fl+" "+ceil); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long x; cin>>x; auto it1=lower_bound(a.begin(),a.end(),x); auto it2=upper_bound(a.begin(),a.end(),x); if(it2==a.begin()) cout<<"NO_FLOOR "; else cout<<*(it2-1)<<" "; if(it1==a.end()) cout<<"NO_CEIL\\n"; else cout<<*it1<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long x; scanf("%lld",&x); int l=0,r=n; while(l<r){int m=l+(r-l)/2;if(a[m]<x)l=m+1;else r=m;} int cl=l; l=0;r=n; while(l<r){int m=l+(r-l)/2;if(a[m]<=x)l=m+1;else r=m;} int fl=l-1; if(fl<0) printf("NO_FLOOR "); else printf("%lld ",a[fl]); if(cl>=n) puts("NO_CEIL"); else printf("%lld\\n",a[cl]); free(a); return 0; }\n',
    },
    pairs: [[[3,4,4,7,8,10],5], [[3,4,4,7,8,10],8], [[3,4,4,7,8,10],1], [[3,4,4,7,8,10],20], [[5],5], [[5],4], [[5],6], [[-10,-2,0,5,12],-5], [[-10,-2,0,5,12],-10], [[-10,-2,0,5,12],12], [[1,9],5], [[-1000000000,1000000000],0], [[2,2,2],2], [[10,20,30],25], [[1,3,5,7,9],6]],
    makeCase: ([a, x]) => {
      let fl = 'NO_FLOOR', cl = 'NO_CEIL';
      for (const v of a) { if (v <= x) fl = String(v); if (v >= x && cl === 'NO_CEIL') cl = String(v); }
      return { input: `${a.length}\n${a.join(' ')}\n${x}\n`, output: `${fl} ${cl}\n` };
    },
    explanations: ['Greatest <= 5 is 4; smallest >= 5 is 7.', '8 exists in array -> both floor and ceil are 8.'],
  }),

  // 20. First Repeating Element Index
  buildSpec({
    slug: 'bg-hash-first-repeating',
    title: 'First Repeating Element Index (1-Based)',
    description: 'Given N integers, find the smallest 1-based index i such that A[i] appears more than once in the array. Print -1 if all elements are unique.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Smallest 1-based index of a repeating element, or -1.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashmap', patternIds: ['frequency-map'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; seen=set(); ans=-1\nfor i in range(len(a)-1,-1,-1):\n    if a[i] in seen: ans=i+1\n    else: seen.add(a[i])\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); HashSet<Long> s=new HashSet<>(); int ans=-1; for(int i=n-1;i>=0;i--){ if(!s.add(a[i])) ans=i+1; } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; unordered_set<long long> s; int ans=-1; for(int i=n-1;i>=0;i--){ if(s.count(a[i])) ans=i+1; else s.insert(a[i]); } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { long long v; int idx; } Pair;\nint cmp(const void*x,const void*y){ const Pair*a=x,*b=y; if(a->v!=b->v) return (a->v>b->v)-(a->v<b->v); return a->idx - b->idx; }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; Pair *p=malloc(sizeof(Pair)*n); for(int i=0;i<n;i++){ scanf("%lld",&p[i].v); p[i].idx=i+1; } qsort(p,n,sizeof(Pair),cmp); int ans=-1; for(int i=1;i<n;i++) if(p[i].v==p[i-1].v && (ans==-1 || p[i-1].idx<ans)) ans=p[i-1].idx; printf("%d\\n",ans); free(p); return 0; }\n',
    },
    pairs: [[1,5,3,4,3,5,6], [1,2,3,4], [10], [7,7], [-1,2,-1,3], [1,2,2,1], [5,4,3,2,1], [9,1,8,2,8,9], [0,0,0], [100,200,300,200], [4,5,6,7,6], [-1000000000,1000000000,-1000000000], [3,4,5,4,3], [1,2,3,4,4], [8,7,6,7]],
    makeCase: a => { const c = new Map(); for (const x of a) c.set(x, (c.get(x) || 0) + 1); const idx = a.findIndex(x => c.get(x) >= 2); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${idx === -1 ? -1 : idx + 1}\n` }; },
    explanations: ['5 at 1-based index 2 also appears later -> 2.', 'All elements unique -> -1.'],
  }),

  // 21. Count Distinct Elements
  buildSpec({
    slug: 'bg-hash-count-distinct',
    title: 'Count Distinct Integers in Array',
    description: 'Given an array of N integers, count how many distinct integer values are present.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Single integer count of distinct values.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashset', patternIds: ['duplicate-detection'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(len(set(d[1:1+d[0]])))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); HashSet<Long> s=new HashSet<>(); for(int i=0;i<n;i++) s.add(sc.nextLong()); System.out.println(s.size()); } }\n',
      cpp: '#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; unordered_set<long long> s; long long x; for(int i=0;i<n;i++){ cin>>x; s.insert(x); } cout<<s.size()<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (a>b)-(a<b); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); int c=n>0?1:0; for(int i=1;i<n;i++) if(a[i]!=a[i-1]) c++; printf("%d\\n",c); free(a); return 0; }\n',
    },
    pairs: [[10,20,20,10,30,10], [5], [7,7,7,7], [-1,0,1], [1,2,3,4,5], [-1000000000,1000000000], [0,0], [9,8,9,8,9], [1,1,1,2,2,3], [-5,-5,-4], [100,200,300], [4,3,2,1,4], [8,8,8,8,8,8], [1,2,1,3,1,4], [11]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${new Set(a).size}\n` }),
    explanations: ['Distinct values are 10, 20, 30 -> 3.', 'Single element -> 1.'],
  }),

  // 22. Sort Elements by Frequency
  buildSpec({
    slug: 'bg-sort-frequency',
    title: 'Sort Elements by Frequency Ascending',
    description: 'Given N integers, sort them by ascending frequency first; if two numbers have the same frequency, break ties by placing the larger numeric value first. Print all N elements.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N sorted integers separated by single spaces.',
    constraints: ['1 <= N <= 10^4', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'sorting', subtopicId: 'sorting.applications', patternIds: ['frequency-map', 'comparison-sort'],
    difficultyScore: 4,
    referenceSolutions: {
      python: 'import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; c=Counter(a)\na.sort(key=lambda x:(c[x],-x))\nprint(" ".join(map(str,a)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); Long[] a=new Long[n]; HashMap<Long,Integer> f=new HashMap<>(); for(int i=0;i<n;i++){ a[i]=sc.nextLong(); f.put(a[i], f.getOrDefault(a[i],0)+1); } Arrays.sort(a, (x,y)->{ int dx=f.get(x)-f.get(y); return dx!=0?dx:Long.compare(y,x); }); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(a[i]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); unordered_map<long long,int> f; for(int i=0;i<n;i++){ cin>>a[i]; f[a[i]]++; } sort(a.begin(),a.end(),[&](long long x,long long y){ return f[x]!=f[y] ? f[x]<f[y] : x>y; }); for(int i=0;i<n;i++) cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp_val(const void*x,const void*y){ long long a=*(const long long*)x,b=*(const long long*)y; return (a>b)-(a<b); }\ntypedef struct { long long v; int cnt; } Item;\nint cmp_item(const void*x,const void*y){ const Item*a=x,*b=y; if(a->cnt!=b->cnt) return a->cnt-b->cnt; return (b->v>a->v)-(b->v<a->v); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp_val); Item *it=malloc(sizeof(Item)*n); int m=0; for(int i=0;i<n;){ int j=i; while(j<n&&a[j]==a[i])j++; it[m++]=(Item){a[i],j-i}; i=j; } qsort(it,m,sizeof(Item),cmp_item); int sp=0; for(int i=0;i<m;i++) for(int k=0;k<it[i].cnt;k++){ if(sp)putchar(\' \'); printf("%lld",it[i].v); sp=1; } putchar(\'\\n\'); free(a); free(it); return 0; }\n',
    },
    pairs: [[1,1,2,2,2,3], [2,3,1,3,2], [-1,1,-6,4,5,-6,1,4,1], [5], [4,4,4], [9,1,8,2], [0,0,-1,-1], [7,3,7,2], [10,20,10,30,30], [-5,-5,-3,-3,-1], [1,2,3], [8,8,8,9,9], [6,5,5,4,4,4], [2,2,1], [100,-100]],
    makeCase: a => { const c = new Map(); for (const x of a) c.set(x, (c.get(x) || 0) + 1); const s = [...a].sort((x, y) => (c.get(x) - c.get(y)) || (y - x)); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${s.join(' ')}\n` }; },
    explanations: ['3 (freq 1), 1s (freq 2), 2s (freq 3) -> 3 1 1 2 2 2.', 'Tied freq 2 breaks descending -> 3 3 2 2 1.'],
  }),

  // 23. Recursive Binary Search
  buildSpec({
    slug: 'bg-rec-binary-search',
    title: 'Recursive Binary Search',
    description: 'Given a strictly sorted integer array A of length N and target X, locate X using recursive binary search and print its 0-based index, or -1 if missing.',
    inputFormat: 'Line 1: N. Line 2: N strictly increasing integers. Line 3: X.',
    outputFormat: '0-based index of X or -1.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], X <= 10^9'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.array-recursion', patternIds: ['binary-search'],
    referenceSolutions: {
      python: 'import sys\nsys.setrecursionlimit(20000)\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; a=d[1:1+n]; x=d[1+n]\ndef bs(l,r):\n    if l>r: return -1\n    m=(l+r)//2\n    if a[m]==x: return m\n    return bs(m+1,r) if a[m]<x else bs(l,m-1)\nprint(bs(0,n-1))\n',
      java: 'import java.util.*; public class Solution { static int bs(long[] a,int l,int r,long x){ if(l>r)return -1; int m=l+(r-l)/2; if(a[m]==x)return m; return a[m]<x?bs(a,m+1,r,x):bs(a,l,m-1,x); } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); long x=sc.nextLong(); System.out.println(bs(a,0,n-1,x)); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint bs(const vector<long long>& a,int l,int r,long long x){ if(l>r)return -1; int m=l+(r-l)/2; if(a[m]==x)return m; return a[m]<x?bs(a,m+1,r,x):bs(a,l,m-1,x); }\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; long long x; cin>>x; cout<<bs(a,0,n-1,x)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint bs(long long*a,int l,int r,long long x){ if(l>r)return -1; int m=l+(r-l)/2; if(a[m]==x)return m; return a[m]<x?bs(a,m+1,r,x):bs(a,l,m-1,x); }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); long long x; scanf("%lld",&x); printf("%d\\n",bs(a,0,n-1,x)); free(a); return 0; }\n',
    },
    pairs: [[[1,3,5,7,9],7], [[1,3,5,7,9],4], [[10],10], [[10],5], [[-50,-10,0,10,50],-50], [[-50,-10,0,10,50],50], [[-50,-10,0,10,50],0], [[2,4],2], [[2,4],4], [[2,4],3], [[1,2,3,4,5,6,7,8],1], [[1,2,3,4,5,6,7,8],8], [[1,2,3,4,5,6,7,8],9], [[-1000000000,1000000000],1000000000], [[10,20,30],15]],
    makeCase: ([a, x]) => ({ input: `${a.length}\n${a.join(' ')}\n${x}\n`, output: `${a.indexOf(x)}\n` }),
    explanations: ['7 is at 0-based index 3.', '4 is not present -> -1.'],
  }),

  // 24. Recursive Array Maximum
  buildSpec({
    slug: 'bg-rec-array-max',
    title: 'Find Array Maximum Using Recursion',
    description: 'Given an array of N integers (1 <= N <= 1000), recursively compute the maximum element in the array without using explicit loops in your max function.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Single maximum integer.',
    constraints: ['1 <= N <= 1000', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.array-recursion', patternIds: ['functions'],
    referenceSolutions: {
      python: 'import sys\nsys.setrecursionlimit(5000)\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\ndef rmax(i):\n    if i==len(a)-1: return a[i]\n    m=rmax(i+1)\n    return a[i] if a[i]>m else m\nprint(rmax(0))\n',
      java: 'import java.util.*; public class Solution { static long rmax(long[] a,int i){ if(i==a.length-1)return a[i]; return Math.max(a[i],rmax(a,i+1)); } public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++) a[i]=sc.nextLong(); System.out.println(rmax(a,0)); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nlong long rmax(const vector<long long>& a,int i){ return i==(int)a.size()-1 ? a[i] : max(a[i], rmax(a,i+1)); }\nint main(){ int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++) cin>>a[i]; cout<<rmax(a,0)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nlong long rmax(long long*a,int i,int n){ if(i==n-1)return a[i]; long long m=rmax(a,i+1,n); return a[i]>m?a[i]:m; }\nint main(void){ int n; if(scanf("%d",&n)!=1) return 0; long long *a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++) scanf("%lld",&a[i]); printf("%lld\\n",rmax(a,0,n)); free(a); return 0; }\n',
    },
    pairs: [[3,9,2,7], [-5,-2,-8], [42], [1,100,2], [1000000000,-1000000000], [5,5,5,5], [9,8,7,6,5], [1,2,3,4,5], [-99,-100], [0,0,0,-1], [12,34,56,78], [7,2,7], [-1000000000], [4,1,4,2,3], [10,20]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${Math.max(...a)}\n` }),
    explanations: ['Maximum value is 9.', 'Greatest negative integer is -2.'],
  }),

  // 25. Recursive Palindrome String Check
  buildSpec({
    slug: 'bg-rec-palindrome',
    title: 'Check String Palindrome Recursively',
    description: 'Given a non-empty word S of characters, recursively verify whether S reads the same forward and backward cleanly. Print "true" or "false".',
    inputFormat: 'Single word string S.',
    outputFormat: 'true or false.',
    constraints: ['1 <= length(S) <= 2000'],
    primaryTopicId: 'recursion', subtopicId: 'recursion.string-recursion', patternIds: ['palindrome'],
    referenceSolutions: {
      python: 'import sys\nsys.setrecursionlimit(5000)\ns=input().strip()\ndef isp(l,r):\n    if l>=r: return True\n    return s[l]==s[r] and isp(l+1,r-1)\nprint("true" if isp(0,len(s)-1) else "false")\n',
      java: 'import java.util.*; public class Solution { static boolean isp(String s,int l,int r){ if(l>=r)return true; return s.charAt(l)==s.charAt(r) && isp(s,l+1,r-1); } public static void main(String[] args){ String s=new Scanner(System.in).next(); System.out.println(isp(s,0,s.length()-1)?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nbool isp(const string& s,int l,int r){ return l>=r ? true : (s[l]==s[r] && isp(s,l+1,r-1)); }\nint main(){ string s; cin>>s; cout<<(isp(s,0,(int)s.size()-1)?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nint isp(const char*s,int l,int r){ if(l>=r)return 1; return s[l]==s[r] && isp(s,l+1,r-1); }\nint main(void){ char s[4096]; if(scanf("%4095s",s)==1) puts(isp(s,0,(int)strlen(s)-1)?"true":"false"); return 0; }\n',
    },
    pairs: ['racecar', 'hello', 'a', 'aa', 'ab', 'madam', 'noon', 'level', 'radar', 'abcba', 'abcca', 'zzzzz', 'civic', 'python', 'abba'],
    makeCase: s => ({ input: `${s}\n`, output: `${s === [...s].reverse().join('') ? 'true' : 'false'}\n` }),
    explanations: ['"racecar" matches backward -> true.', '"hello" != "olleh" -> false.'],
  }),
];

module.exports = { beginnerCoreBatch3 };
