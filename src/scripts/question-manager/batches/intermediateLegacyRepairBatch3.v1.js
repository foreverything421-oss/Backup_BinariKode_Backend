// Intermediate Legacy Repair Batch 3 (25 four-language DSA problems)
// Resolves ALL 8 remaining Intermediate named requirements + 17 additional Intermediate legacy canonical problems.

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
  usage = ['core-learning'], pool = 'public_practice',
  sourceType = 'master_curated',
  referenceSolutions, extraWrongSolutions, pairs, makeCase, explanations,
  hints = ['Handle duplicates, boundary values, and 64-bit sums.', 'Verify optimal time complexity.'],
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
    originReference: `batches/intermediateLegacyRepairBatch3.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateLegacyRepairBatch3.v1.js#${slug}`,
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

const intermediateLegacyRepairBatch3 = [
  // 1. Backtracking Req: Subsets II
  buildIntSpec({
    slug: 'subsets-ii',
    title: 'Subsets II (Unique Subsets With Duplicates)',
    description: 'Given an integer array nums (which may contain duplicates) of length N, print all unique subsets. Each subset is printed sorted ascending on its own line (EMPTY for the empty subset), ordered lexicographically.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Unique subsets in lexicographical order, EMPTY for [].',
    constraints: ['1 <= N <= 10', '-10 <= nums[i] <= 10'],
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', patternIds: ['subsets'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]); n=len(a); cur=[]\ndef bt(i):\n    print(" ".join(map(str,cur)) if cur else "EMPTY")\n    for j in range(i,n):\n        if j>i and a[j]==a[j-1]: continue\n        cur.append(a[j]); bt(j+1); cur.pop()\nbt(0)\n',
      java: 'import java.util.*; public class Solution { static int[] a; static int n; static StringBuilder sb=new StringBuilder(); static List<Integer> cur=new ArrayList<>(); static void bt(int i){ if(cur.isEmpty())sb.append("EMPTY\\n"); else{for(int k=0;k<cur.size();k++){if(k>0)sb.append(" ");sb.append(cur.get(k));}sb.append("\\n");} for(int j=i;j<n;j++){if(j>i&&a[j]==a[j-1])continue;cur.add(a[j]);bt(j+1);cur.remove(cur.size()-1);} } public static void main(String[] args){ Scanner sc=new Scanner(System.in); n=sc.nextInt(); a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Arrays.sort(a); bt(0); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvector<int> a,cur;\nvoid bt(int i){ if(cur.empty())cout<<"EMPTY\\n"; else{for(size_t k=0;k<cur.size();k++)cout<<(k?" ":"")<<cur[k];cout<<"\\n";} for(size_t j=i;j<a.size();j++){if((int)j>i&&a[j]==a[j-1])continue;cur.push_back(a[j]);bt(j+1);cur.pop_back();} }\nint main(){ int n; cin>>n; a.resize(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); bt(0); }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint a[16],cur[16],n;\nint cmp(const void*x,const void*y){return *(const int*)x-*(const int*)y;}\nvoid bt(int i,int len){ if(len==0)puts("EMPTY"); else{for(int k=0;k<len;k++)printf("%s%d",k?" ":"",cur[k]);puts("");} for(int j=i;j<n;j++){if(j>i&&a[j]==a[j-1])continue;cur[len]=a[j];bt(j+1,len+1);} }\nint main(void){ if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); bt(0,0); return 0; }\n',
    },
    extraWrongSolutions: {
      python: [{ name: 'no_dup_skip', code: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]); n=len(a); cur=[]\ndef bt(i):\n    print(" ".join(map(str,cur)) if cur else "EMPTY")\n    for j in range(i,n): cur.append(a[j]); bt(j+1); cur.pop()\nbt(0)\n' }],
    },
    pairs: [[1,2,2], [0], [1,1,1], [1,2,3], [4,4,4,1,4], [-1,-1,0], [2,1,2], [5,5], [1,2,2,3], [0,0,0,0], [3,2,1], [-2,0,2], [1,1,2,2], [7], [1,3,3]],
    makeCase: arr => {
      const a = [...arr].sort((x, y) => x - y), out = [], cur = [];
      const bt = i => { out.push(cur.length ? cur.join(' ') : 'EMPTY'); for (let j = i; j < a.length; j++) { if (j > i && a[j] === a[j - 1]) continue; cur.push(a[j]); bt(j + 1); cur.pop(); } };
      bt(0);
      return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${out.join('\n')}\n` };
    },
    explanations: ['6 unique subsets of [1,2,2].', 'Single element 0 yields EMPTY and 0.'],
  }),

  // 2. Backtracking Req: Permutations II
  buildIntSpec({
    slug: 'permutations-ii',
    title: 'Permutations II (Unique Permutations)',
    description: 'Given an integer array nums (which may contain duplicates) of length N, print all unique permutations in lexicographical order, one per line.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Unique permutations, one per line.',
    constraints: ['1 <= N <= 7', '-10 <= nums[i] <= 10'],
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.permutations', patternIds: ['permutations'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]); n=len(a); used=[False]*n; cur=[]\ndef bt():\n    if len(cur)==n: print(*cur); return\n    for i in range(n):\n        if used[i] or (i>0 and a[i]==a[i-1] and not used[i-1]): continue\n        used[i]=True; cur.append(a[i]); bt(); cur.pop(); used[i]=False\nbt()\n',
      java: 'import java.util.*; public class Solution { static int[] a; static boolean[] u; static int n; static StringBuilder sb=new StringBuilder(); static List<Integer> cur=new ArrayList<>(); static void bt(){ if(cur.size()==n){for(int k=0;k<n;k++){if(k>0)sb.append(" ");sb.append(cur.get(k));}sb.append("\\n");return;} for(int i=0;i<n;i++){if(u[i]||(i>0&&a[i]==a[i-1]&&!u[i-1]))continue;u[i]=true;cur.add(a[i]);bt();cur.remove(cur.size()-1);u[i]=false;} } public static void main(String[] args){ Scanner sc=new Scanner(System.in); n=sc.nextInt(); a=new int[n]; u=new boolean[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Arrays.sort(a); bt(); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); do{ for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[i]; cout<<"\\n"; }while(next_permutation(a.begin(),a.end())); }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint a[10],u[10],cur[10],n;\nint cmp(const void*x,const void*y){return *(const int*)x-*(const int*)y;}\nvoid bt(int d){ if(d==n){for(int k=0;k<n;k++)printf("%s%d",k?" ":"",cur[k]);puts("");return;} for(int i=0;i<n;i++){if(u[i]||(i>0&&a[i]==a[i-1]&&!u[i-1]))continue;u[i]=1;cur[d]=a[i];bt(d+1);u[i]=0;} }\nint main(void){ if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); bt(0); return 0; }\n',
    },
    pairs: [[1,1,2], [1,2,3], [1], [2,2,2], [1,1,2,2], [0,1], [3,3,0,3], [-1,0,-1], [2,1,2], [1,2,2,3], [4,4], [0,0,1], [5], [1,2,3,4], [-2,2,-2]],
    makeCase: arr => {
      const a = [...arr].sort((x, y) => x - y), u = Array(a.length).fill(false), cur = [], out = [];
      const bt = () => { if (cur.length === a.length) { out.push(cur.join(' ')); return; } for (let i = 0; i < a.length; i++) { if (u[i] || (i > 0 && a[i] === a[i - 1] && !u[i - 1])) continue; u[i] = true; cur.push(a[i]); bt(); cur.pop(); u[i] = false; } };
      bt();
      return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${out.join('\n')}\n` };
    },
    explanations: ['Unique permutations: [1,1,2], [1,2,1], [2,1,1].', '3! = 6 unique permutations.'],
  }),

  // 3. Backtracking Req: Combination Sum II
  buildIntSpec({
    slug: 'combination-sum-ii',
    title: 'Combination Sum II (Each Element Once)',
    description: 'Given N positive integers (may contain duplicates) and target T, find all unique combinations summing to T using each candidate at most once. Print sorted combinations in lexicographical order, or NONE.',
    inputFormat: 'Line 1: N T. Line 2: N integers.',
    outputFormat: 'Combinations one per line, or NONE.',
    constraints: ['1 <= N <= 25', '1 <= candidates[i], T <= 40'],
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.combinations', patternIds: ['combinations'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,t=d[0],d[1]; a=sorted(d[2:2+n]); res=[]; cur=[]\ndef bt(i,rem):\n    if rem==0: res.append(" ".join(map(str,cur))); return\n    for j in range(i,n):\n        if j>i and a[j]==a[j-1]: continue\n        if a[j]>rem: break\n        cur.append(a[j]); bt(j+1,rem-a[j]); cur.pop()\nbt(0,t)\nprint("\\n".join(res) if res else "NONE")\n',
      java: 'import java.util.*; public class Solution { static int[] a; static int n; static StringBuilder sb=new StringBuilder(); static List<Integer> cur=new ArrayList<>(); static void bt(int i,int rem){ if(rem==0){for(int k=0;k<cur.size();k++){if(k>0)sb.append(" ");sb.append(cur.get(k));}sb.append("\\n");return;} for(int j=i;j<n;j++){if(j>i&&a[j]==a[j-1])continue;if(a[j]>rem)break;cur.add(a[j]);bt(j+1,rem-a[j]);cur.remove(cur.size()-1);} } public static void main(String[] args){ Scanner sc=new Scanner(System.in); n=sc.nextInt(); int t=sc.nextInt(); a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Arrays.sort(a); bt(0,t); System.out.print(sb.length()==0?"NONE\\n":sb.toString()); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvector<int> a,cur; bool any=false;\nvoid bt(int i,int rem){ if(rem==0){any=true;for(size_t k=0;k<cur.size();k++)cout<<(k?" ":"")<<cur[k];cout<<"\\n";return;} for(size_t j=i;j<a.size();j++){if((int)j>i&&a[j]==a[j-1])continue;if(a[j]>rem)break;cur.push_back(a[j]);bt(j+1,rem-a[j]);cur.pop_back();} }\nint main(){ int n,t; cin>>n>>t; a.resize(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); bt(0,t); if(!any)cout<<"NONE\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint a[30],cur[30],n,any=0;\nint cmp(const void*x,const void*y){return *(const int*)x-*(const int*)y;}\nvoid bt(int i,int rem,int len){ if(rem==0){any=1;for(int k=0;k<len;k++)printf("%s%d",k?" ":"",cur[k]);puts("");return;} for(int j=i;j<n;j++){if(j>i&&a[j]==a[j-1])continue;if(a[j]>rem)break;cur[len]=a[j];bt(j+1,rem-a[j],len+1);} }\nint main(void){ int t; if(scanf("%d %d",&n,&t)!=2)return 0; for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); bt(0,t,0); if(!any)puts("NONE"); return 0; }\n',
    },
    pairs: [
      [[10,1,2,7,6,1,5], 8], [[2,5,2,1,2], 5], [[1], 2], [[1,1,1], 2], [[1,1,1], 3],
      [[4,4,2,1,4], 6], [[3,1,3,5,1,1], 8], [[5,5,5], 10], [[2,3,4], 1], [[1,2,3,4,5], 10],
      [[2,2,2,2], 4], [[1,2,2,5], 5], [[6,7,8], 6], [[1,1,2,2,3], 4], [[10,20], 30],
    ],
    makeCase: ([arr, t]) => {
      const a = [...arr].sort((x, y) => x - y), res = [], cur = [];
      const bt = (i, rem) => { if (rem === 0) { res.push(cur.join(' ')); return; } for (let j = i; j < a.length; j++) { if (j > i && a[j] === a[j - 1]) continue; if (a[j] > rem) break; cur.push(a[j]); bt(j + 1, rem - a[j]); cur.pop(); } };
      bt(0, t);
      return { input: `${arr.length} ${t}\n${arr.join(' ')}\n`, output: `${res.length ? res.join('\n') : 'NONE'}\n` };
    },
    explanations: ['Unique combinations summing to 8.', '1+2+2 and 5.'],
  }),

  // 4. Backtracking Req: Palindrome Partitioning
  buildIntSpec({
    slug: 'palindrome-partitioning',
    title: 'Palindrome Partitioning of String',
    description: 'Given a lowercase string S (1 <= |S| <= 12), partition S such that every substring of the partition is a palindrome. Print all possible partitions (space-separated substrings), in DFS prefix order.',
    inputFormat: 'Single string S.',
    outputFormat: 'Each partition on its own line.',
    constraints: ['1 <= |S| <= 12'],
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.decision-trees', patternIds: ['palindrome', 'constraint-search'],
    referenceSolutions: {
      python: 's=input().strip(); cur=[]\ndef bt(i):\n    if i==len(s): print(" ".join(cur)); return\n    for j in range(i+1,len(s)+1):\n        sub=s[i:j]\n        if sub==sub[::-1]: cur.append(sub); bt(j); cur.pop()\nbt(0)\n',
      java: 'import java.util.*; public class Solution { static String s; static StringBuilder sb=new StringBuilder(); static List<String> cur=new ArrayList<>(); static boolean pal(int l,int r){while(l<r)if(s.charAt(l++)!=s.charAt(r--))return false;return true;} static void bt(int i){ if(i==s.length()){sb.append(String.join(" ",cur)).append("\\n");return;} for(int j=i;j<s.length();j++)if(pal(i,j)){cur.add(s.substring(i,j+1));bt(j+1);cur.remove(cur.size()-1);} } public static void main(String[] args){ s=new Scanner(System.in).next(); bt(0); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nstring s; vector<string> cur;\nbool pal(int l,int r){while(l<r)if(s[l++]!=s[r--])return false;return true;}\nvoid bt(int i){ if(i==(int)s.size()){for(size_t k=0;k<cur.size();k++)cout<<(k?" ":"")<<cur[k];cout<<"\\n";return;} for(int j=i;j<(int)s.size();j++)if(pal(i,j)){cur.push_back(s.substr(i,j-i+1));bt(j+1);cur.pop_back();} }\nint main(){ cin>>s; bt(0); }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[20]; int st[20],ln[20],n;\nint pal(int l,int r){while(l<r)if(s[l++]!=s[r--])return 0;return 1;}\nvoid bt(int i,int d){ if(i==n){for(int k=0;k<d;k++)printf("%s%.*s",k?" ":"",ln[k],s+st[k]);puts("");return;} for(int j=i;j<n;j++)if(pal(i,j)){st[d]=i;ln[d]=j-i+1;bt(j+1,d+1);} }\nint main(void){ if(scanf("%18s",s)==1){n=strlen(s);bt(0,0);} return 0; }\n',
    },
    pairs: ['aab', 'a', 'efe', 'aba', 'bb', 'abc', 'abba', 'racecar', 'noon', 'abcba', 'abab', 'aaa', 'aabb', 'xyx', 'madam'],
    makeCase: s => {
      const res = [], cur = [];
      const bt = i => { if (i === s.length) { res.push(cur.join(' ')); return; } for (let j = i + 1; j <= s.length; j++) { const sub = s.slice(i, j); if (sub === sub.split('').reverse().join('')) { cur.push(sub); bt(j); cur.pop(); } } };
      bt(0);
      return { input: `${s}\n`, output: `${res.join('\n')}\n` };
    },
    explanations: ['"aab" -> ["a a b", "aa b"].', 'Single character "a".'],
  }),

  // 5. Greedy Req: Insert Interval
  buildIntSpec({
    slug: 'insert-interval',
    title: 'Insert Interval Into Sorted Disjoint Intervals',
    description: 'Given N sorted non-overlapping intervals [start, end] and a new interval [newStart, newEnd], insert and merge any overlapping intervals, printing the sorted result one interval per line.',
    inputFormat: 'Line 1: N newStart newEnd. Next N lines: `start end`.',
    outputFormat: 'Merged intervals `start end` one per line.',
    constraints: ['0 <= N <= 10^5', '0 <= start <= end <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['interval-selection'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,ns,ne=d[0],d[1],d[2]; res=[]; i=0\niv=[(d[3+2*k],d[4+2*k]) for k in range(n)]\nwhile i<n and iv[i][1]<ns: res.append(iv[i]); i+=1\nwhile i<n and iv[i][0]<=ne: ns=min(ns,iv[i][0]); ne=max(ne,iv[i][1]); i+=1\nres.append((ns,ne))\nwhile i<n: res.append(iv[i]); i+=1\nprint("\\n".join(f"{a} {b}" for a,b in res))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long ns=sc.nextLong(),ne=sc.nextLong(); long[][] iv=new long[n][2]; for(int i=0;i<n;i++){iv[i][0]=sc.nextLong();iv[i][1]=sc.nextLong();} List<long[]> res=new ArrayList<>(); int i=0; while(i<n&&iv[i][1]<ns)res.add(iv[i++]); while(i<n&&iv[i][0]<=ne){ns=Math.min(ns,iv[i][0]);ne=Math.max(ne,iv[i][1]);i++;} res.add(new long[]{ns,ne}); while(i<n)res.add(iv[i++]); StringBuilder sb=new StringBuilder(); for(long[] p:res)sb.append(p[0]).append(" ").append(p[1]).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long ns,ne; cin>>n>>ns>>ne; vector<pair<long long,long long>> iv(n),res; for(int i=0;i<n;i++)cin>>iv[i].first>>iv[i].second; int i=0; while(i<n&&iv[i].second<ns)res.push_back(iv[i++]); while(i<n&&iv[i].first<=ne){ns=min(ns,iv[i].first);ne=max(ne,iv[i].second);i++;} res.push_back({ns,ne}); while(i<n)res.push_back(iv[i++]); for(auto&p:res)cout<<p.first<<" "<<p.second<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long s,e;}Iv;\nint main(void){ int n; long long ns,ne; if(scanf("%d %lld %lld",&n,&ns,&ne)!=3)return 0; Iv*iv=malloc(sizeof(Iv)*(n+1)),*res=malloc(sizeof(Iv)*(n+1)); for(int i=0;i<n;i++)scanf("%lld %lld",&iv[i].s,&iv[i].e); int i=0,k=0; while(i<n&&iv[i].e<ns)res[k++]=iv[i++]; while(i<n&&iv[i].s<=ne){if(iv[i].s<ns)ns=iv[i].s;if(iv[i].e>ne)ne=iv[i].e;i++;} res[k].s=ns;res[k++].e=ne; while(i<n)res[k++]=iv[i++]; for(int j=0;j<k;j++)printf("%lld %lld\\n",res[j].s,res[j].e); free(iv);free(res); return 0; }\n',
    },
    pairs: [
      [[[1,3],[6,9]], [2,5]], [[[1,2],[3,5],[6,7],[8,10],[12,16]], [4,8]], [[], [5,7]],
      [[[1,5]], [2,3]], [[[1,5]], [6,8]], [[[6,8]], [1,5]], [[[1,2],[5,6]], [2,5]],
      [[[1,3],[6,9]], [4,5]], [[[0,10]], [2,4]], [[[1,2],[3,4],[5,6]], [0,10]],
      [[[2,5]], [0,1]], [[[2,5]], [5,7]], [[[1,3],[5,7]], [3,5]], [[[10,20]], [15,25]], [[[1,2]], [1,2]],
    ],
    makeCase: ([iv, [ns, ne]]) => {
      const res = []; let i = 0, s = ns, e = ne;
      while (i < iv.length && iv[i][1] < s) res.push(iv[i++]);
      while (i < iv.length && iv[i][0] <= e) { s = Math.min(s, iv[i][0]); e = Math.max(e, iv[i][1]); i++; }
      res.push([s, e]);
      while (i < iv.length) res.push(iv[i++]);
      const lines = iv.length ? `\n${iv.map(p => p.join(' ')).join('\n')}` : '';
      return { input: `${iv.length} ${ns} ${ne}${lines}\n`, output: `${res.map(p => p.join(' ')).join('\n')}\n` };
    },
    explanations: ['[2,5] merges with [1,3] -> [1,5].', '[4,8] merges with [3,5],[6,7],[8,10] -> [3,10].'],
  }),

  // 6. Greedy Req: Minimum Number of Arrows to Burst Balloons
  buildIntSpec({
    slug: 'minimum-number-of-arrows-to-burst-balloons',
    title: 'Minimum Number of Arrows to Burst Balloons',
    description: 'Given N balloons spanning closed horizontal intervals [xStart, xEnd], an arrow shot vertically at x bursts all balloons with xStart <= x <= xEnd. Find the minimum number of arrows needed to burst all balloons.',
    inputFormat: 'Line 1: N. Next N lines: `xStart xEnd`.',
    outputFormat: 'Minimum integer arrows.',
    constraints: ['1 <= N <= 10^5', '-2^31 <= xStart <= xEnd <= 2^31 - 1'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['interval-selection'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; pts=[(d[1+2*i],d[2+2*i]) for i in range(n)]\npts.sort(key=lambda x:x[1]); ans=1; end=pts[0][1]\nfor s,e in pts[1:]:\n    if s>end: ans+=1; end=e\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[][] p=new long[n][2]; for(int i=0;i<n;i++){p[i][0]=sc.nextLong();p[i][1]=sc.nextLong();} Arrays.sort(p, Comparator.comparingLong(a->a[1])); int ans=1; long end=p[0][1]; for(int i=1;i<n;i++)if(p[i][0]>end){ans++;end=p[i][1];} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<pair<long long,long long>> p(n); for(int i=0;i<n;i++)cin>>p[i].first>>p[i].second; sort(p.begin(),p.end(),[](auto&a,auto&b){return a.second<b.second;}); int ans=1; long long end=p[0].second; for(int i=1;i<n;i++)if(p[i].first>end){ans++;end=p[i].second;} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long s,e;}B;\nint cmp(const void*x,const void*y){const B*a=x,*b=y;return(a->e>b->e)-(a->e<b->e);}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; B*p=malloc(sizeof(B)*n); for(int i=0;i<n;i++)scanf("%lld %lld",&p[i].s,&p[i].e); qsort(p,n,sizeof(B),cmp); int ans=1; long long end=p[0].e; for(int i=1;i<n;i++)if(p[i].s>end){ans++;end=p[i].e;} printf("%d\\n",ans); free(p); return 0; }\n',
    },
    extraWrongSolutions: {
      // Integer overflow when comparing signed 32-bit endpoints using subtraction a[1] - b[1]
      python: [{ name: 'ignore_shared_boundary', code: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; pts=[(d[1+2*i],d[2+2*i]) for i in range(n)]\npts.sort(key=lambda x:x[1]); ans=1; end=pts[0][1]\nfor s,e in pts[1:]:\n    if s>=end: ans+=1; end=e\nprint(ans)\n' }],
    },
    pairs: [
      [[10,16],[2,8],[1,6],[7,12]], [[1,2],[3,4],[5,6],[7,8]], [[1,2],[2,3],[3,4],[4,5]],
      [[-2147483646,-2147483645],[2147483646,2147483647]], [[1,5]], [[1,10],[2,3],[4,5]],
      [[0,0],[0,0]], [[1,4],[2,5],[3,6]], [[1,3],[4,6],[7,9]], [[-10,-5],[-5,0],[0,5]],
      [[1,2],[1,2],[1,2]], [[1,5],[2,3],[3,4],[4,6]], [[0,10],[1,2],[8,9]], [[2,3],[1,4]], [[1,3],[2,4],[5,7],[6,8]],
    ],
    makeCase: pts => { const s = [...pts].sort((a, b) => a[1] - b[1]); let ans = 1, end = s[0][1]; for (let i = 1; i < s.length; i++) if (s[i][0] > end) { ans++; end = s[i][1]; } return { input: `${pts.length}\n${pts.map(p => p.join(' ')).join('\n')}\n`, output: `${ans}\n` }; },
    explanations: ['Shoot at x=6 and x=11 -> 2 arrows.', '4 disjoint balloons -> 4 arrows.'],
  }),

  // 7. Graphs Req: Clone Graph (Canonical Adjacency Traversal Verification)
  buildIntSpec({
    slug: 'clone-graph',
    title: 'Clone Undirected Graph (Deep Copy Adjacency Check)',
    description: 'Given a connected undirected graph with N vertices (1..N) and M edges, construct a deep copy using BFS/DFS and print the sorted neighbor list for each vertex 1..N (vertex u followed by its sorted neighbors, or `u NONE` if degree 0).',
    inputFormat: 'Line 1: N M. Next M lines: `u v`.',
    outputFormat: 'N lines: `u v1 v2 ...` or `u NONE`.',
    constraints: ['1 <= N <= 10^4', '0 <= M <= 10^5'],
    primaryTopicId: 'graphs', subtopicId: 'graphs.representation', patternIds: ['graph-bfs'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; adj=[[] for _ in range(n+1)]\nfor i in range(m): u,v=d[2+2*i],d[3+2*i]; adj[u].append(v); adj[v].append(u)\nfor u in range(1,n+1):\n    nb=sorted(adj[u])\n    print(f"{u} " + (" ".join(map(str,nb)) if nb else "NONE"))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); List<List<Integer>> g=new ArrayList<>(); for(int i=0;i<=n;i++)g.add(new ArrayList<>()); for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();g.get(u).add(v);g.get(v).add(u);} StringBuilder sb=new StringBuilder(); for(int u=1;u<=n;u++){ Collections.sort(g.get(u)); sb.append(u); if(g.get(u).isEmpty())sb.append(" NONE"); else for(int v:g.get(u))sb.append(" ").append(v); sb.append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m,u,v; cin>>n>>m; vector<vector<int>> g(n+1); for(int i=0;i<m;i++){cin>>u>>v;g[u].push_back(v);g[v].push_back(u);} for(int i=1;i<=n;i++){ sort(g[i].begin(),g[i].end()); cout<<i; if(g[i].empty())cout<<" NONE"; else for(int nb:g[i])cout<<" "<<nb; cout<<"\\n"; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int u,v;}E;\nint cmp(const void*x,const void*y){const E*a=x,*b=y;if(a->u!=b->u)return a->u-b->u;return a->v-b->v;}\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; E*e=malloc(sizeof(E)*(2*m+1)); for(int i=0;i<m;i++){int u,v;scanf("%d %d",&u,&v);e[2*i]=(E){u,v};e[2*i+1]=(E){v,u};} qsort(e,2*m,sizeof(E),cmp); int p=0; for(int u=1;u<=n;u++){ printf("%d",u); if(p>=2*m||e[p].u!=u)puts(" NONE"); else{while(p<2*m&&e[p].u==u){printf(" %d",e[p].v);p++;}puts("");} } free(e); return 0; }\n',
    },
    pairs: [
      [4, [[1,2],[2,3],[3,4],[4,1]]], [1, []], [2, [[1,2]]], [3, [[1,2],[2,3],[1,3]]],
      [5, [[1,2],[1,3],[1,4],[1,5]]], [4, [[1,2],[3,4]]], [3, []], [4, [[1,4],[2,3]]],
      [5, [[1,2],[2,3],[3,4],[4,5]]], [2, []], [3, [[1,3]]], [6, [[1,6],[2,5],[3,4]]],
      [4, [[1,2],[1,3],[2,4],[3,4]]], [5, [[5,1],[4,2]]], [3, [[2,3],[1,2]]],
    ],
    makeCase: ([n, edges]) => {
      const g = Array.from({ length: n + 1 }, () => []);
      for (const [u, v] of edges) { g[u].push(v); g[v].push(u); }
      const out = Array.from({ length: n }, (_, i) => { const u = i + 1; g[u].sort((a, b) => a - b); return `${u} ${g[u].length ? g[u].join(' ') : 'NONE'}`; }).join('\n');
      const eStr = edges.length ? `\n${edges.map(e => e.join(' ')).join('\n')}` : '';
      return { input: `${n} ${edges.length}${eStr}\n`, output: `${out}\n` };
    },
    explanations: ['4-cycle adjacency lists sorted per vertex.', 'Isolated vertex 1 -> 1 NONE.'],
  }),

  // 8. Graphs Req: Pacific Atlantic Water Flow
  buildIntSpec({
    slug: 'pacific-atlantic-water-flow',
    title: 'Pacific Atlantic Water Flow',
    description: 'Given an R x C elevation grid where Pacific touches top and left edges and Atlantic touches bottom and right edges, water flows from cell A to adjacent cell B if height[B] <= height[A]. Print all 0-based coordinates `r c` that can reach both oceans, sorted by r then c (or NONE).',
    inputFormat: 'Line 1: R C. Next R lines: C integers.',
    outputFormat: 'Lines of `r c` sorted ascending.',
    constraints: ['1 <= R, C <= 100', '0 <= heights[r][c] <= 10^5'],
    primaryTopicId: 'graphs', subtopicId: 'graphs.grid-traversal', patternIds: ['graph-bfs'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1]; g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\ndef bfs(starts):\n    vis=[[False]*c for _ in range(r)]; q=deque()\n    for x,y in starts: vis[x][y]=True; q.append((x,y))\n    while q:\n        x,y=q.popleft()\n        for nx,ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):\n            if 0<=nx<r and 0<=ny<c and not vis[nx][ny] and g[nx][ny]>=g[x][y]:\n                vis[nx][ny]=True; q.append((nx,ny))\n    return vis\npac=bfs([(0,j) for j in range(c)]+[(i,0) for i in range(r)])\natl=bfs([(r-1,j) for j in range(c)]+[(i,c-1) for i in range(r)])\nfor i in range(r):\n    for j in range(c):\n        if pac[i][j] and atl[i][j]: print(i,j)\n',
      java: 'import java.util.*; public class Solution { static int r,c; static int[][] g; static boolean[][] bfs(List<int[]> st){ boolean[][] v=new boolean[r][c]; ArrayDeque<int[]> q=new ArrayDeque<>(); for(int[] p:st){if(!v[p[0]][p[1]]){v[p[0]][p[1]]=true;q.add(p);}} int[][] d={{1,0},{-1,0},{0,1},{0,-1}}; while(!q.isEmpty()){ int[] cur=q.poll(); for(int[] mv:d){int nx=cur[0]+mv[0],ny=cur[1]+mv[1]; if(nx>=0&&nx<r&&ny>=0&&ny<c&&!v[nx][ny]&&g[nx][ny]>=g[cur[0]][cur[1]]){v[nx][ny]=true;q.add(new int[]{nx,ny});}} } return v; } public static void main(String[] args){ Scanner sc=new Scanner(System.in); r=sc.nextInt(); c=sc.nextInt(); g=new int[r][c]; for(int i=0;i<r;i++)for(int j=0;j<c;j++)g[i][j]=sc.nextInt(); List<int[]> p=new ArrayList<>(),a=new ArrayList<>(); for(int i=0;i<r;i++){p.add(new int[]{i,0});a.add(new int[]{i,c-1});} for(int j=0;j<c;j++){p.add(new int[]{0,j});a.add(new int[]{r-1,j});} boolean[][] vp=bfs(p),va=bfs(a); StringBuilder sb=new StringBuilder(); for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(vp[i][j]&&va[i][j])sb.append(i).append(" ").append(j).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ int r,c; cin>>r>>c; vector<vector<int>> g(r,vector<int>(c)); for(int i=0;i<r;i++)for(int j=0;j<c;j++)cin>>g[i][j]; auto bfs=[&](vector<pair<int,int>> st){ vector<vector<bool>> v(r,vector<bool>(c,false)); queue<pair<int,int>> q; for(auto&p:st)if(!v[p.first][p.second]){v[p.first][p.second]=true;q.push(p);} int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1}; while(!q.empty()){ auto [x,y]=q.front();q.pop(); for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k];if(nx>=0&&nx<r&&ny>=0&&ny<c&&!v[nx][ny]&&g[nx][ny]>=g[x][y]){v[nx][ny]=true;q.push({nx,ny});}} } return v; }; vector<pair<int,int>> p,a; for(int i=0;i<r;i++){p.push_back({i,0});a.push_back({i,c-1});} for(int j=0;j<c;j++){p.push_back({0,j});a.push_back({r-1,j});} auto vp=bfs(p),va=bfs(a); for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(vp[i][j]&&va[i][j])cout<<i<<" "<<j<<"\\n"; }\n',
      c: '#include <stdio.h>\nint g[105][105],vp[105][105],va[105][105],qx[10005],qy[10005];\nvoid bfs(int r,int c,int vis[105][105],int pac){ int h=0,tl=0; for(int i=0;i<r;i++){int y=pac?0:c-1;if(!vis[i][y]){vis[i][y]=1;qx[tl]=i;qy[tl++]=y;}} for(int j=0;j<c;j++){int x=pac?0:r-1;if(!vis[x][j]){vis[x][j]=1;qx[tl]=x;qy[tl++]=j;}} int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1}; while(h<tl){int x=qx[h],y=qy[h++]; for(int k=0;k<4;k++){int nx=x+dx[k],ny=y+dy[k]; if(nx>=0&&nx<r&&ny>=0&&ny<c&&!vis[nx][ny]&&g[nx][ny]>=g[x][y]){vis[nx][ny]=1;qx[tl]=nx;qy[tl++]=ny;}}} }\nint main(void){ int r,c; if(scanf("%d %d",&r,&c)!=2)return 0; for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]); bfs(r,c,vp,1); bfs(r,c,va,0); for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(vp[i][j]&&va[i][j])printf("%d %d\\n",i,j); return 0; }\n',
    },
    pairs: [
      [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]],
      [[1]], [[1,2],[4,3]], [[2,1],[1,2]], [[5,5,5],[5,1,5],[5,5,5]],
      [[1,1,1],[1,1,1]], [[3,3],[3,3]], [[1,2,3]], [[1],[2],[3]],
      [[10,10,10],[10,20,10],[10,10,10]], [[1,5,1],[5,5,5],[1,5,1]], [[4,3,2],[3,2,1]],
      [[1,2,3],[4,5,6],[7,8,9]], [[9,8,7],[6,5,4],[3,2,1]], [[2,2],[2,2]],
    ],
    makeCase: g => {
      const r = g.length, c = g[0].length;
      const bfs = starts => {
        const v = Array.from({ length: r }, () => Array(c).fill(false)), q = [];
        for (const [x, y] of starts) if (!v[x][y]) { v[x][y] = true; q.push([x, y]); }
        while (q.length) {
          const [x, y] = q.shift();
          for (const [nx, ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
            if (nx >= 0 && nx < r && ny >= 0 && ny < c && !v[nx][ny] && g[nx][ny] >= g[x][y]) { v[nx][ny] = true; q.push([nx, ny]); }
          }
        }
        return v;
      };
      const p = [], a = [];
      for (let i = 0; i < r; i++) { p.push([i, 0]); a.push([i, c - 1]); }
      for (let j = 0; j < c; j++) { p.push([0, j]); a.push([r - 1, j]); }
      const vp = bfs(p), va = bfs(a), out = [];
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (vp[i][j] && va[i][j]) out.push(`${i} ${j}`);
      return { input: `${r} ${c}\n${g.map(row => row.join(' ')).join('\n')}\n`, output: `${out.join('\n')}\n` };
    },
    explanations: ['7 cells on the ridge reach both oceans.', 'Single cell touches both Pacific and Atlantic.'],
  }),

  // 9. Legacy Repair: Break a Palindrome
  buildIntSpec({
    slug: 'break-a-palindrome',
    title: 'Break a Palindrome',
    description: 'Given a palindromic lowercase string S, replace exactly one character with any lowercase English letter so the resulting string is NOT a palindrome and is lexicographically smallest. If impossible, print IMPOSSIBLE.',
    inputFormat: 'Single palindromic string S.',
    outputFormat: 'Modified string or IMPOSSIBLE.',
    constraints: ['1 <= |S| <= 10^4'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['palindrome'],
    referenceSolutions: {
      python: 's=list(input().strip()); n=len(s)\nif n==1: print("IMPOSSIBLE"); raise SystemExit\nfor i in range(n//2):\n    if s[i]!="a": s[i]="a"; print("".join(s)); raise SystemExit\ns[-1]="b"; print("".join(s))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ char[] s=new Scanner(System.in).next().toCharArray(); int n=s.length; if(n==1){System.out.println("IMPOSSIBLE");return;} for(int i=0;i<n/2;i++)if(s[i]!=\'a\'){s[i]=\'a\';System.out.println(new String(s));return;} s[n-1]=\'b\'; System.out.println(new String(s)); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; int n=s.size(); if(n==1){cout<<"IMPOSSIBLE\\n";return 0;} for(int i=0;i<n/2;i++)if(s[i]!=\'a\'){s[i]=\'a\';cout<<s<<"\\n";return 0;} s[n-1]=\'b\'; cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[10005];\nint main(void){ if(scanf("%10000s",s)==1){ int n=strlen(s); if(n==1){puts("IMPOSSIBLE");return 0;} for(int i=0;i<n/2;i++)if(s[i]!=\'a\'){s[i]=\'a\';puts(s);return 0;} s[n-1]=\'b\'; puts(s); } return 0; }\n',
    },
    pairs: ['abccba', 'a', 'aa', 'aba', 'aaaa', 'zzzz', 'aabaa', 'abba', 'racecar', 'z', 'bab', 'aacaa', 'xyzyx', 'bb', 'abcba'],
    makeCase: str => {
      if (str.length === 1) return { input: `${str}\n`, output: 'IMPOSSIBLE\n' };
      const s = str.split('');
      for (let i = 0; i < Math.floor(s.length / 2); i++) if (s[i] !== 'a') { s[i] = 'a'; return { input: `${str}\n`, output: `${s.join('')}\n` }; }
      s[s.length - 1] = 'b';
      return { input: `${str}\n`, output: `${s.join('')}\n` };
    },
    explanations: ['Replace first non-a (b) with a -> aaccba.', 'Length 1 is always a palindrome -> IMPOSSIBLE.'],
  }),

  // 10. Legacy Repair: Car Pooling
  buildIntSpec({
    slug: 'car-pooling',
    title: 'Car Pooling Capacity Check',
    description: 'Given N trips `[numPassengers, from, to]` and vehicle capacity C, print "true" if it is possible to pick up and drop off all passengers without exceeding capacity C at any location, else "false".',
    inputFormat: 'Line 1: N C. Next N lines: `numPassengers from to`.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^4', '1 <= numPassengers <= 100', '0 <= from < to <= 1000', '1 <= C <= 10^5'],
    primaryTopicId: 'heaps', subtopicId: 'heaps.scheduling', patternIds: ['scheduling'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,cap=d[0],d[1]; diff=[0]*1005\nfor i in range(n): p,f,t=d[2+3*i],d[3+3*i],d[4+3*i]; diff[f]+=p; diff[t]-=p\ncur=0\nfor x in diff:\n    cur+=x\n    if cur>cap: print("false"); raise SystemExit\nprint("true")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),cap=sc.nextInt(); int[] d=new int[1005]; for(int i=0;i<n;i++){int p=sc.nextInt(),f=sc.nextInt(),t=sc.nextInt();d[f]+=p;d[t]-=p;} int cur=0; for(int x:d){cur+=x;if(cur>cap){System.out.println("false");return;}} System.out.println("true"); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ int n,cap,d[1005]={0}; cin>>n>>cap; for(int i=0;i<n;i++){int p,f,t;cin>>p>>f>>t;d[f]+=p;d[t]-=p;} int cur=0; for(int x:d){cur+=x;if(cur>cap){cout<<"false\\n";return 0;}} cout<<"true\\n"; }\n',
      c: '#include <stdio.h>\nint d[1005];\nint main(void){ int n,cap; if(scanf("%d %d",&n,&cap)!=2)return 0; for(int i=0;i<n;i++){int p,f,t;scanf("%d %d %d",&p,&f,&t);d[f]+=p;d[t]-=p;} int cur=0,ok=1; for(int i=0;i<1005;i++){cur+=d[i];if(cur>cap){ok=0;break;}} puts(ok?"true":"false"); return 0; }\n',
    },
    pairs: [
      [[[2,1,5],[3,3,7]], 4], [[[2,1,5],[3,3,7]], 5], [[[2,1,5],[3,5,7]], 3], [[[3,2,7],[3,7,9],[8,3,9]], 11],
      [[[9,0,1]], 8], [[[9,0,1]], 9], [[[4,1,4],[4,4,8]], 4], [[[4,1,5],[4,4,8]], 7],
      [[[10,0,1000],[10,500,1000]], 20], [[[10,0,1000],[10,500,1000]], 19],
      [[[5,1,3],[5,3,5],[5,5,7]], 5], [[[3,1,4],[2,2,5],[4,3,6]], 9], [[[3,1,4],[2,2,5],[4,3,6]], 8],
      [[[1,0,1]], 1], [[[5,2,6],[5,2,6]], 10],
    ],
    makeCase: ([trips, cap]) => { const d = Array(1005).fill(0); for (const [p, f, t] of trips) { d[f] += p; d[t] -= p; } let cur = 0, ok = true; for (const x of d) { cur += x; if (cur > cap) { ok = false; break; } } return { input: `${trips.length} ${cap}\n${trips.map(t => t.join(' ')).join('\n')}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['At location 3, 5 passengers > capacity 4 -> false.', 'Capacity 5 suffices.'],
  }),

  // 11. Legacy Repair: Combination Sum III
  buildIntSpec({
    slug: 'combination-sum-iii',
    title: 'Combination Sum III (K Distinct Digits 1..9)',
    description: 'Find all valid combinations of K distinct digits from 1..9 that sum to N. Print each combination sorted ascending on its own line in lexicographical order, or NONE.',
    inputFormat: 'Two integers K and N.',
    outputFormat: 'Valid combinations one per line, or NONE.',
    constraints: ['1 <= K <= 9', '1 <= N <= 60'],
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.combinations', patternIds: ['combinations'],
    referenceSolutions: {
      python: 'k,n=map(int,input().split()); res=[]; cur=[]\ndef bt(st,rem):\n    if len(cur)==k:\n        if rem==0: res.append(" ".join(map(str,cur)))\n        return\n    for d in range(st,10):\n        if d>rem: break\n        cur.append(d); bt(d+1,rem-d); cur.pop()\nbt(1,n)\nprint("\\n".join(res) if res else "NONE")\n',
      java: 'import java.util.*; public class Solution { static int k; static StringBuilder sb=new StringBuilder(); static List<Integer> cur=new ArrayList<>(); static void bt(int st,int rem){ if(cur.size()==k){if(rem==0){for(int i=0;i<k;i++){if(i>0)sb.append(" ");sb.append(cur.get(i));}sb.append("\\n");}return;} for(int d=st;d<=9;d++){if(d>rem)break;cur.add(d);bt(d+1,rem-d);cur.remove(cur.size()-1);} } public static void main(String[] args){ Scanner sc=new Scanner(System.in); k=sc.nextInt(); int n=sc.nextInt(); bt(1,n); System.out.print(sb.length()==0?"NONE\\n":sb.toString()); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint k; vector<int> cur; bool any=false;\nvoid bt(int st,int rem){ if((int)cur.size()==k){if(rem==0){any=true;for(int i=0;i<k;i++)cout<<(i?" ":"")<<cur[i];cout<<"\\n";}return;} for(int d=st;d<=9;d++){if(d>rem)break;cur.push_back(d);bt(d+1,rem-d);cur.pop_back();} }\nint main(){ int n; cin>>k>>n; bt(1,n); if(!any)cout<<"NONE\\n"; }\n',
      c: '#include <stdio.h>\nint k,cur[12],any=0;\nvoid bt(int st,int rem,int len){ if(len==k){if(rem==0){any=1;for(int i=0;i<k;i++)printf("%s%d",i?" ":"",cur[i]);puts("");}return;} for(int d=st;d<=9;d++){if(d>rem)break;cur[len]=d;bt(d+1,rem-d,len+1);} }\nint main(void){ int n; if(scanf("%d %d",&k,&n)==2){bt(1,n,0);if(!any)puts("NONE");} return 0; }\n',
    },
    pairs: [[3,7], [3,9], [4,1], [3,2], [9,45], [2,10], [2,18], [1,5], [1,10], [4,10], [4,20], [5,15], [3,24], [2,3], [6,30]],
    makeCase: ([k, n]) => { const res = [], cur = []; const bt = (st, rem) => { if (cur.length === k) { if (rem === 0) res.push(cur.join(' ')); return; } for (let d = st; d <= 9; d++) { if (d > rem) break; cur.push(d); bt(d + 1, rem - d); cur.pop(); } }; bt(1, n); return { input: `${k} ${n}\n`, output: `${res.length ? res.join('\n') : 'NONE'}\n` }; },
    explanations: ['Only 1+2+4=7.', '[1,2,6], [1,3,5], [2,3,4].'],
  }),

  // 12. Legacy Repair: Count Subarrays With Score Less Than K
  buildIntSpec({
    slug: 'count-subarrays-with-score-less-than-k',
    title: 'Count Subarrays With Score Strictly Less Than K',
    description: 'The score of a subarray is (sum of its elements) * (its length). Given a positive integer array nums of length N and integer K, count the number of non-empty subarrays with score strictly less than K.',
    inputFormat: 'Line 1: N K. Line 2: N positive integers.',
    outputFormat: '64-bit integer count.',
    constraints: ['1 <= N <= 10^5', '1 <= nums[i] <= 10^5', '1 <= K <= 10^15'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.variable-window', patternIds: ['variable-window'],
    difficultyScore: 7, estimatedTimeMinutes: 25,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]\nl=s=ans=0\nfor r,x in enumerate(a):\n    s+=x\n    while l<=r and s*(r-l+1)>=k: s-=a[l]; l+=1\n    ans+=r-l+1\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long k=sc.nextLong(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); int l=0; long s=0,ans=0; for(int r=0;r<n;r++){ s+=a[r]; while(l<=r&&s*(r-l+1)>=k) s-=a[l++]; ans+=r-l+1; } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long k; cin>>n>>k; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; int l=0; long long s=0,ans=0; for(int r=0;r<n;r++){ s+=a[r]; while(l<=r&&s*(r-l+1)>=k) s-=a[l++]; ans+=r-l+1; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; long long k; if(scanf("%d %lld",&n,&k)!=2)return 0; long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); int l=0; long long s=0,ans=0; for(int r=0;r<n;r++){ s+=a[r]; while(l<=r&&s*(r-l+1)>=k) s-=a[l++]; ans+=r-l+1; } printf("%lld\\n",ans); free(a); return 0; }\n',
    },
    pairs: [
      [[2,1,4,3,5], 10], [[1,1,1], 5], [[5], 5], [[5], 6], [[1,2,3], 1],
      [[1,2,3], 100], [[10,10,10], 11], [[1,1,1,1,1], 10], [[4,3,2,1], 15], [[2,2,2,2], 9],
      [[100000,100000], 1000000000000000], [[3,1,2,4], 7], [[5,1,5], 6], [[1,5,1], 6], [[2,3,1,2,4], 20],
    ],
    makeCase: ([a, k]) => { let l = 0, s = 0, ans = 0; for (let r = 0; r < a.length; r++) { s += a[r]; while (l <= r && s * (r - l + 1) >= k) s -= a[l++]; ans += r - l + 1; } return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['6 subarrays have score < 10.', '5 subarrays of [1,1,1] have score < 5.'],
  }),

  // 13. Legacy Repair: Decode String
  buildIntSpec({
    slug: 'decode-string',
    title: 'Decode K-Repeated Bracketed String',
    description: 'Given an encoded string following the rule `k[encoded_string]`, decode and print the expanded string.',
    inputFormat: 'Single encoded string S.',
    outputFormat: 'Decoded string.',
    constraints: ['1 <= |S| <= 100', 'Decoded length <= 10^5'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.stack', patternIds: ['expression-parsing'],
    referenceSolutions: {
      python: 's=input().strip(); st=[]; cur=""; num=0\nfor ch in s:\n    if ch.isdigit(): num=num*10+int(ch)\n    elif ch=="[": st.append((cur,num)); cur=""; num=0\n    elif ch=="]": prev,k=st.pop(); cur=prev+cur*k\n    else: cur+=ch\nprint(cur)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); Deque<StringBuilder> ss=new ArrayDeque<>(); Deque<Integer> cs=new ArrayDeque<>(); StringBuilder cur=new StringBuilder(); int k=0; for(char ch:s.toCharArray()){ if(Character.isDigit(ch))k=k*10+(ch-\'0\'); else if(ch==\'[\'){ss.push(cur);cs.push(k);cur=new StringBuilder();k=0;} else if(ch==\']\'){StringBuilder prev=ss.pop(); int rep=cs.pop(); while(rep-->0)prev.append(cur); cur=prev;} else cur.append(ch); } System.out.println(cur); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <vector>\n#include <cctype>\nusing namespace std;\nint main(){ string s,cur; cin>>s; vector<pair<string,int>> st; int k=0; for(char ch:s){ if(isdigit((unsigned char)ch))k=k*10+(ch-\'0\'); else if(ch==\'[\'){st.push_back({cur,k});cur.clear();k=0;} else if(ch==\']\'){auto [prev,rep]=st.back();st.pop_back();string nxt=prev;while(rep--)nxt+=cur;cur=move(nxt);} else cur+=ch; } cout<<cur<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n#include <ctype.h>\nchar s[256]; char* ss[128]; int cs[128], top=0;\nint main(void){ if(scanf("%250s",s)!=1)return 0; char*cur=calloc(100005,1); int clen=0,k=0; for(int i=0;s[i];i++){ char ch=s[i]; if(isdigit((unsigned char)ch))k=k*10+(ch-\'0\'); else if(ch==\'[\'){ss[top]=cur;cs[top++]=k;cur=calloc(100005,1);clen=0;k=0;} else if(ch==\']\'){char*prev=ss[--top]; int rep=cs[top]; int plen=strlen(prev); while(rep--){memcpy(prev+plen,cur,clen);plen+=clen;} prev[plen]=0; free(cur); cur=prev; clen=plen;} else cur[clen++]=ch; } cur[clen]=0; puts(cur); free(cur); return 0; }\n',
    },
    pairs: ['3[a]2[bc]', '3[a2[c]]', '2[abc]3[cd]ef', 'abc', '10[a]', '2[2[y]pq4[2[jk]e1[f]]]ef', '1[z]', '3[ab2[c]]', 'a2[b]c', '2[3[x]]', '4[ab]', '1[a]2[b]3[c]', '2[a2[b2[c]]]', 'xyz', '12[a]'],
    makeCase: str => { const st = []; let cur = '', k = 0; for (const ch of str) { if (ch >= '0' && ch <= '9') k = k * 10 + Number(ch); else if (ch === '[') { st.push([cur, k]); cur = ''; k = 0; } else if (ch === ']') { const [p, rep] = st.pop(); cur = p + cur.repeat(rep); } else cur += ch; } return { input: `${str}\n`, output: `${cur}\n` }; },
    explanations: ['"aaabcbc".', '"accaccacc".'],
  }),

  // 14. Legacy Repair: Find the K-Beauty of a Number
  buildIntSpec({
    slug: 'find-the-k-beauty-of-a-number',
    title: 'Find the K-Beauty of a Number',
    description: 'Given positive integers num and K, count how many contiguous length-K substrings of num\'s decimal representation are non-zero divisors of num.',
    inputFormat: 'Two integers num and K.',
    outputFormat: 'Integer K-beauty count.',
    constraints: ['1 <= num <= 10^9', '1 <= K <= number of digits in num'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', patternIds: ['fixed-window'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'n,k=input().split(); k=int(k); num=int(n)\nprint(sum(1 for i in range(len(n)-k+1) if (v:=int(n[i:i+k]))!=0 and num%v==0))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String s=sc.next(); int k=sc.nextInt(), num=Integer.parseInt(s), ans=0; for(int i=0;i<=s.length()-k;i++){ int v=Integer.parseInt(s.substring(i,i+k)); if(v!=0&&num%v==0)ans++; } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; int k; cin>>s>>k; int num=stoi(s),ans=0; for(int i=0;i+k<=(int)s.size();i++){ int v=stoi(s.substr(i,k)); if(v!=0&&num%v==0)ans++; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nint main(void){ char s[32]; int k; if(scanf("%30s %d",s,&k)!=2)return 0; int num=atoi(s),n=strlen(s),ans=0; for(int i=0;i+k<=n;i++){ char sub[32]; memcpy(sub,s+i,k); sub[k]=0; int v=atoi(sub); if(v!=0&&num%v==0)ans++; } printf("%d\\n",ans); return 0; }\n',
    },
    pairs: [[240,2], [430043,2], [1,1], [1000,2], [1000,1], [12345,1], [120,2], [999999999,3], [101010,2], [24,1], [36,2], [121,1], [10,1], [1000000000,1], [2222,2]],
    makeCase: ([num, k]) => { const s = String(num); let c = 0; for (let i = 0; i <= s.length - k; i++) { const v = Number(s.slice(i, i + k)); if (v !== 0 && num % v === 0) c++; } return { input: `${num} ${k}\n`, output: `${c}\n` }; },
    explanations: ['"24" divides 240; "40" does not -> 1.', '"43", "43" divide 430043 -> 2.'],
  }),

  // 15. Legacy Repair: Kth Smallest Number in Multiplication Table
  buildIntSpec({
    slug: 'kth-smallest-number-in-multiplication-table',
    title: 'Kth Smallest Number in Multiplication Table',
    description: 'Given positive integers M, N, and K (1 <= K <= M * N), find the Kth smallest integer in the M x N multiplication table where cell (i, j) = i * j.',
    inputFormat: 'Three integers M, N, K.',
    outputFormat: 'Kth smallest integer.',
    constraints: ['1 <= M, N <= 30000', '1 <= K <= M * N'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.search-on-answer', patternIds: ['search-on-answer'],
    difficultyScore: 7, estimatedTimeMinutes: 25,
    referenceSolutions: {
      python: 'm,n,k=map(int,input().split())\nlo,hi=1,m*n\nwhile lo<hi:\n    mid=(lo+hi)//2\n    if sum(min(mid//i,n) for i in range(1,m+1))>=k: hi=mid\n    else: lo=mid+1\nprint(lo)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); long m=sc.nextLong(),n=sc.nextLong(),k=sc.nextLong(),lo=1,hi=m*n; while(lo<hi){ long mid=(lo+hi)>>>1,cnt=0; for(long i=1;i<=m;i++)cnt+=Math.min(mid/i,n); if(cnt>=k)hi=mid; else lo=mid+1; } System.out.println(lo); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ long long m,n,k; cin>>m>>n>>k; long long lo=1,hi=m*n; while(lo<hi){ long long mid=lo+(hi-lo)/2,cnt=0; for(long long i=1;i<=m;i++)cnt+=min(mid/i,n); if(cnt>=k)hi=mid; else lo=mid+1; } cout<<lo<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long m,n,k; if(scanf("%lld %lld %lld",&m,&n,&k)!=3)return 0; long long lo=1,hi=m*n; while(lo<hi){ long long mid=lo+(hi-lo)/2,cnt=0; for(long long i=1;i<=m;i++){long long v=mid/i; cnt+=(v<n?v:n);} if(cnt>=k)hi=mid; else lo=mid+1; } printf("%lld\\n",lo); return 0; }\n',
    },
    pairs: [[3,3,5], [2,3,6], [1,1,1], [1,5,3], [5,1,4], [10,10,50], [4,5,12], [100,100,5000], [30000,30000,900000000], [30000,30000,1], [3,4,6], [7,7,25], [2,2,3], [6,8,20], [1000,1000,123456]],
    makeCase: ([m, n, k]) => { let lo = 1, hi = m * n; while (lo < hi) { const mid = Math.floor((lo + hi) / 2); let cnt = 0; for (let i = 1; i <= m; i++) cnt += Math.min(Math.floor(mid / i), n); if (cnt >= k) hi = mid; else lo = mid + 1; } return { input: `${m} ${n} ${k}\n`, output: `${lo}\n` }; },
    explanations: ['Sorted 3x3 table: [1,2,2,3,3,4,6,6,9] -> 5th is 3.', '6th in 2x3 table is 6.'],
  }),

  // 16. Legacy Repair: Longest Palindrome
  buildIntSpec({
    slug: 'longest-palindrome',
    title: 'Longest Palindrome Built From Characters',
    description: 'Given a string S of uppercase and lowercase ASCII letters, find the length of the longest palindrome that can be built using those letters (case-sensitive).',
    inputFormat: 'Single string S.',
    outputFormat: 'Integer length.',
    constraints: ['1 <= |S| <= 10^5'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['frequency-map'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'from collections import Counter\nc=Counter(input().strip()).values()\npairs=sum(v//2*2 for v in c)\nprint(pairs + (1 if any(v%2 for v in c) else 0))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int[] f=new int[128]; for(char c:s.toCharArray())f[c]++; int ans=0; boolean odd=false; for(int v:f){ans+=(v/2)*2; if((v&1)==1)odd=true;} System.out.println(ans+(odd?1:0)); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; int f[128]={0}; for(unsigned char c:s)f[c]++; int ans=0; bool odd=false; for(int v:f){ans+=(v/2)*2;if(v&1)odd=true;} cout<<(ans+odd)<<"\\n"; }\n',
      c: '#include <stdio.h>\nchar s[100005];\nint main(void){ if(scanf("%100000s",s)==1){ int f[128]={0}; for(int i=0;s[i];i++)f[(unsigned char)s[i]]++; int ans=0,odd=0; for(int i=0;i<128;i++){ans+=(f[i]/2)*2;if(f[i]&1)odd=1;} printf("%d\\n",ans+odd); } return 0; }\n',
    },
    pairs: ['abccccdd', 'a', 'Aa', 'bb', 'bananas', 'ccc', 'abcdef', 'aabbcc', 'aabbccc', 'zzzzz', 'ABba', 'mississippi', 'racecar', 'hello', 'xyzzzyx'],
    makeCase: s => { const f = {}; for (const c of s) f[c] = (f[c] || 0) + 1; let ans = 0, odd = 0; for (const v of Object.values(f)) { ans += Math.floor(v / 2) * 2; if (v % 2) odd = 1; } return { input: `${s}\n`, output: `${ans + odd}\n` }; },
    explanations: ['"dccaccd" has length 7.', 'Single letter "a" -> 1.'],
  }),

  // 17. Legacy Repair: Make Array Zero by Subtracting Equal Amounts
  buildIntSpec({
    slug: 'make-array-zero-by-subtracting-equal-amounts',
    title: 'Minimum Operations to Make Array Zero',
    description: 'Given a non-negative integer array of length N, in one operation pick a positive integer x <= smallest non-zero element and subtract x from every positive element. Print the minimum operations to make all elements 0.',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: 'Integer minimum operations.',
    constraints: ['1 <= N <= 10^5', '0 <= nums[i] <= 10^9'],
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['frequency-map'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nprint(len({x for x in d[1:1+d[0]] if x>0}))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); Set<Integer> s=new HashSet<>(); for(int i=0;i<n;i++){int x=sc.nextInt();if(x>0)s.add(x);} System.out.println(s.size()); } }\n',
      cpp: '#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n; unordered_set<int> s; for(int i=0;i<n;i++){cin>>x;if(x>0)s.insert(x);} cout<<s.size()<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){int a=*(const int*)x,b=*(const int*)y;return(a>b)-(a<b);}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); int c=0; for(int i=0;i<n;i++)if(a[i]>0&&(i==0||a[i]!=a[i-1]))c++; printf("%d\\n",c); free(a); return 0; }\n',
    },
    pairs: [[1,5,0,3,5], [0], [0,0,0], [5,5,5], [1,2,3,4], [10,0,10], [7], [1,1,2,2,0], [100,200,300], [4,4,4,4], [0,1,0,2,0,3], [9,8,7,6], [1000000000], [2,2,0], [5,4,3,2,1]],
    makeCase: a => ({ input: `${a.length}\n${a.join(' ')}\n`, output: `${new Set(a.filter(x => x > 0)).size}\n` }),
    explanations: ['3 distinct positive values {1,3,5} -> 3 operations.', 'Already all zero -> 0.'],
  }),

  // 18. Legacy Repair: Max Increase to Keep City Skyline
  buildIntSpec({
    slug: 'max-increase-to-keep-city-skyline',
    title: 'Max Increase to Keep City Skyline',
    description: 'Given an N x N grid of building heights, you may increase any building\'s height without changing the row maximums or column maximums. Print the maximum total height increase possible.',
    inputFormat: 'Line 1: N. Next N lines: N integers.',
    outputFormat: '64-bit integer total increase.',
    constraints: ['1 <= N <= 100', '0 <= grid[r][c] <= 10^6'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['traversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; g=[d[1+i*n:1+(i+1)*n] for i in range(n)]\nrm=[max(row) for row in g]; cm=[max(g[i][j] for i in range(n)) for j in range(n)]\nprint(sum(min(rm[i],cm[j])-g[i][j] for i in range(n) for j in range(n)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[][] g=new int[n][n]; int[] rm=new int[n],cm=new int[n]; for(int i=0;i<n;i++)for(int j=0;j<n;j++){g[i][j]=sc.nextInt();rm[i]=Math.max(rm[i],g[i][j]);cm[j]=Math.max(cm[j],g[i][j]);} long ans=0; for(int i=0;i<n;i++)for(int j=0;j<n;j++)ans+=Math.min(rm[i],cm[j])-g[i][j]; System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ int n; cin>>n; vector<vector<int>> g(n,vector<int>(n)); vector<int> rm(n,0),cm(n,0); for(int i=0;i<n;i++)for(int j=0;j<n;j++){cin>>g[i][j];rm[i]=max(rm[i],g[i][j]);cm[j]=max(cm[j],g[i][j]);} long long ans=0; for(int i=0;i<n;i++)for(int j=0;j<n;j++)ans+=min(rm[i],cm[j])-g[i][j]; cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint g[105][105],rm[105],cm[105];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++)for(int j=0;j<n;j++){scanf("%d",&g[i][j]);if(g[i][j]>rm[i])rm[i]=g[i][j];if(g[i][j]>cm[j])cm[j]=g[i][j];} long long ans=0; for(int i=0;i<n;i++)for(int j=0;j<n;j++){int m=rm[i]<cm[j]?rm[i]:cm[j];ans+=m-g[i][j];} printf("%lld\\n",ans); return 0; }\n',
    },
    pairs: [
      [[3,0,8,4],[2,4,5,7],[9,2,6,3],[0,3,1,0]], [[0,0,0],[0,0,0],[0,0,0]], [[5]],
      [[1,2],[3,4]], [[4,1],[1,4]], [[1,1],[1,1]], [[10,0],[0,10]], [[1,2,3],[4,5,6],[7,8,9]],
      [[9,8,7],[6,5,4],[3,2,1]], [[0,5],[5,0]], [[2,4],[6,8]], [[1,10,1],[10,1,10],[1,10,1]],
      [[3,3],[3,3]], [[1,0,0],[0,1,0],[0,0,1]], [[5,2,8],[3,9,1],[7,4,6]],
    ],
    makeCase: g => { const n = g.length, rm = g.map(r => Math.max(...r)), cm = Array.from({ length: n }, (_, j) => Math.max(...g.map(r => r[j]))); let ans = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) ans += Math.min(rm[i], cm[j]) - g[i][j]; return { input: `${n}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: `${ans}\n` }; },
    explanations: ['Total increase = 35 while preserving skylines.', 'All zeros -> 0 increase.'],
  }),

  // 19. Legacy Repair: Maximize Happiness of Selected Children
  buildIntSpec({
    slug: 'maximize-happiness-of-selected-children',
    title: 'Maximize Happiness of Selected Children',
    description: 'Given N children with initial happiness values and integer K (1 <= K <= N), pick K children one per turn. After each turn, every unselected child\'s happiness decreases by 1 (floored at 0). Print the maximum total happiness.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: '64-bit integer maximum happiness.',
    constraints: ['1 <= K <= N <= 10^5', '1 <= happiness[i] <= 10^8'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.resource-allocation', patternIds: ['sorting-decisions'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=sorted(d[2:2+n],reverse=True)\nprint(sum(max(0,a[i]-i) for i in range(k)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),k=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Arrays.sort(a); long ans=0; for(int i=0;i<k;i++) ans+=Math.max(0L,(long)a[n-1-i]-i); System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,k; cin>>n>>k; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.rbegin(),a.rend()); long long ans=0; for(int i=0;i<k;i++) ans+=max(0LL,a[i]-i); cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){long long a=*(const long long*)x,b=*(const long long*)y;return(b>a)-(b<a);}\nint main(void){ int n,k; if(scanf("%d %d",&n,&k)!=2)return 0; long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); qsort(a,n,sizeof(long long),cmp); long long ans=0; for(int i=0;i<k;i++)if(a[i]>i)ans+=a[i]-i; printf("%lld\\n",ans); free(a); return 0; }\n',
    },
    pairs: [
      [[1,2,3], 2], [[1,1,1,1], 2], [[2,3,4,5], 1], [[12,1,42], 3], [[5], 1],
      [[10,10,10], 3], [[1,1,1], 3], [[100000000,100000000], 2], [[5,4,3,2,1], 5], [[2,2,2,2], 4],
      [[7,8,9], 2], [[3,3,3], 1], [[1,5,9,13], 3], [[10,20,30], 3], [[4,4,4,4,4], 3],
    ],
    makeCase: ([arr, k]) => { const a = [...arr].sort((x, y) => y - x); let ans = 0; for (let i = 0; i < k; i++) ans += Math.max(0, a[i] - i); return { input: `${arr.length} ${k}\n${arr.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['Pick 3, then (2-1)=1 -> total 4.', 'Pick 1, then (1-1)=0 -> total 1.'],
  }),

  // 20. Legacy Repair: Maximum Ice Cream Bars
  buildIntSpec({
    slug: 'maximum-ice-cream-bars',
    title: 'Maximum Ice Cream Bars Within Budget',
    description: 'Given N ice cream bar costs and budget `coins`, print the maximum number of ice cream bars you can buy.',
    inputFormat: 'Line 1: N coins. Line 2: N costs.',
    outputFormat: 'Integer maximum bars.',
    constraints: ['1 <= N <= 10^5', '1 <= costs[i] <= 10^5', '1 <= coins <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.resource-allocation', patternIds: ['sorting-decisions'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,c=d[0],d[1]; a=sorted(d[2:2+n]); cnt=0\nfor x in a:\n    if x>c: break\n    c-=x; cnt+=1\nprint(cnt)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long c=sc.nextLong(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Arrays.sort(a); int cnt=0; for(int x:a){if(x>c)break;c-=x;cnt++;} System.out.println(cnt); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long c; cin>>n>>c; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); int cnt=0; for(int x:a){if(x>c)break;c-=x;cnt++;} cout<<cnt<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){return *(const int*)x-*(const int*)y;}\nint main(void){ int n; long long c; if(scanf("%d %lld",&n,&c)!=2)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); int cnt=0; for(int i=0;i<n;i++){if(a[i]>c)break;c-=a[i];cnt++;} printf("%d\\n",cnt); free(a); return 0; }\n',
    },
    pairs: [
      [[1,3,2,4,1], 7], [[10,6,8,7,7,8], 5], [[1,6,3,1,2,5], 20], [[5], 5], [[5], 4],
      [[1,1,1,1,1], 3], [[100000,100000], 100000], [[2,4,6,8], 12], [[3,3,3], 10], [[10,20,30], 25],
      [[1,2,3,4,5], 15], [[9,8,7], 1], [[5,5,5,5], 15], [[1,100,1], 2], [[4,2,1,3], 6],
    ],
    makeCase: ([arr, c]) => { const a = [...arr].sort((x, y) => x - y); let rem = c, cnt = 0; for (const x of a) { if (x > rem) break; rem -= x; cnt++; } return { input: `${arr.length} ${c}\n${arr.join(' ')}\n`, output: `${cnt}\n` }; },
    explanations: ['Buy costs 1+1+2+3=7 -> 4 bars.', 'Cheapest bar costs 6 > 5 -> 0.'],
  }),

  // 21. Legacy Repair: Maximum Odd Binary Number
  buildIntSpec({
    slug: 'maximum-odd-binary-number',
    title: 'Maximum Odd Binary Number',
    description: 'Given a binary string S containing at least one \'1\', rearrange its characters to form the largest possible odd binary number (leading zeros permitted if needed).',
    inputFormat: 'Single binary string S.',
    outputFormat: 'Rearranged binary string.',
    constraints: ['1 <= |S| <= 10^5', 'S has at least one 1'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['character-counting'],
    difficultyScore: 1, estimatedTimeMinutes: 8,
    referenceSolutions: {
      python: 's=input().strip(); ones=s.count("1"); zeros=len(s)-ones\nprint("1"*(ones-1)+"0"*zeros+"1")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int o=0; for(char c:s.toCharArray())if(c==\'1\')o++; StringBuilder sb=new StringBuilder(); for(int i=0;i<o-1;i++)sb.append(\'1\'); for(int i=0;i<s.length()-o;i++)sb.append(\'0\'); sb.append(\'1\'); System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; int o=0; for(char c:s)if(c==\'1\')o++; cout<<string(o-1,\'1\')<<string(s.size()-o,\'0\')<<"1\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){ if(scanf("%100000s",s)==1){ int n=strlen(s),o=0; for(int i=0;i<n;i++)if(s[i]==\'1\')o++; for(int i=0;i<o-1;i++)putchar(\'1\'); for(int i=0;i<n-o;i++)putchar(\'0\'); puts("1"); } return 0; }\n',
    },
    pairs: ['010', '0101', '1', '111', '0001', '1000', '1100', '01101', '000011', '101010', '01', '10', '111000', '00100', '11111'],
    makeCase: s => { const o = s.split('').filter(c => c === '1').length; return { input: `${s}\n`, output: `${'1'.repeat(o - 1) + '0'.repeat(s.length - o)}1\n` }; },
    explanations: ['"010" -> "001".', '"0101" -> "1001".'],
  }),

  // 22. Legacy Repair: Maximum Number of Weeks for Which You Can Work
  buildIntSpec({
    slug: 'maximum-number-of-weeks-for-which-you-can-work',
    title: 'Maximum Number of Alternating Project Weeks',
    description: 'Given N projects where project i has milestones[i] tasks, each week you do 1 task without working on the same project two consecutive weeks. Print the maximum number of weeks you can work.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: '64-bit integer maximum weeks.',
    constraints: ['1 <= N <= 10^5', '1 <= milestones[i] <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['resource-allocation'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; tot=sum(a); mx=max(a); rest=tot-mx\nprint(tot if mx<=rest+1 else 2*rest+1)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long tot=0,mx=0; for(int i=0;i<n;i++){long x=sc.nextLong();tot+=x;if(x>mx)mx=x;} long rest=tot-mx; System.out.println(mx<=rest+1?tot:2*rest+1); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; long long x,tot=0,mx=0; for(int i=0;i<n;i++){cin>>x;tot+=x;mx=max(mx,x);} long long rest=tot-mx; cout<<(mx<=rest+1?tot:2*rest+1)<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long x,tot=0,mx=0; for(int i=0;i<n;i++){scanf("%lld",&x);tot+=x;if(x>mx)mx=x;} long long rest=tot-mx; printf("%lld\\n",mx<=rest+1?tot:2*rest+1); return 0; }\n',
    },
    pairs: [[1,2,3], [5,2,1], [10], [5,5], [1,1,1], [100,1], [1000000000,1000000000], [1000000000,1], [3,3,3], [4,2,2], [10,4,5], [10,4,4], [7,2,3,1], [1,2], [8,3,3]],
    makeCase: a => { const tot = a.reduce((s, x) => s + BigInt(x), 0n), mx = a.reduce((m, x) => (BigInt(x) > m ? BigInt(x) : m), 0n), rest = tot - mx; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${mx <= rest + 1n ? tot : 2n * rest + 1n}\n` }; },
    explanations: ['Max 3 <= rest (3) + 1 -> all 6 weeks possible.', 'Max 5 > rest (3) + 1 -> at most 2*3+1 = 7 weeks.'],
  }),

  // 23. Legacy Repair: Build an Array With Stack Operations
  buildIntSpec({
    slug: 'build-an-array-with-stack-operations',
    title: 'Build an Array With Stack Operations',
    description: 'Given a strictly increasing target array of length M with values in [1..N], simulate streaming 1..N and emitting "Push" (and "Pop" when a streamed integer is not in target) until target is built. Print operations space-separated.',
    inputFormat: 'Line 1: M N. Line 2: M strictly increasing integers.',
    outputFormat: 'Space-separated Push/Pop operations.',
    constraints: ['1 <= M <= N <= 100'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.stack', patternIds: ['fifo'],
    difficultyScore: 2, estimatedTimeMinutes: 10,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1]; t=d[2:2+m]; ops=[]; idx=0\nfor x in range(1,n+1):\n    if idx==m: break\n    ops.append("Push")\n    if t[idx]==x: idx+=1\n    else: ops.append("Pop")\nprint(" ".join(ops))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int m=sc.nextInt(),n=sc.nextInt(); int[] t=new int[m]; for(int i=0;i<m;i++)t[i]=sc.nextInt(); StringBuilder sb=new StringBuilder(); int idx=0; for(int x=1;x<=n&&idx<m;x++){ if(sb.length()>0)sb.append(" "); sb.append("Push"); if(t[idx]==x)idx++; else sb.append(" Pop"); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int m,n; cin>>m>>n; vector<int> t(m); for(int i=0;i<m;i++)cin>>t[i]; int idx=0; bool f=true; for(int x=1;x<=n&&idx<m;x++){ cout<<(f?"":" ")<<"Push"; f=false; if(t[idx]==x)idx++; else cout<<" Pop"; } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint t[105];\nint main(void){ int m,n; if(scanf("%d %d",&m,&n)!=2)return 0; for(int i=0;i<m;i++)scanf("%d",&t[i]); int idx=0,f=1; for(int x=1;x<=n&&idx<m;x++){ printf("%sPush",f?"":" "); f=0; if(t[idx]==x)idx++; else printf(" Pop"); } puts(""); return 0; }\n',
    },
    pairs: [
      [[1,3], 3], [[1,2,3], 3], [[1,2], 4], [[2,3,4], 4], [[1], 1],
      [[4], 4], [[1,4], 5], [[2], 2], [[3,5], 5], [[1,2,4,5], 5],
      [[2,4], 4], [[1,3,5], 6], [[5], 10], [[1,2,3,4,5], 5], [[3], 3],
    ],
    makeCase: ([t, n]) => { const ops = []; let idx = 0; for (let x = 1; x <= n && idx < t.length; x++) { ops.push('Push'); if (t[idx] === x) idx++; else ops.push('Pop'); } return { input: `${t.length} ${n}\n${t.join(' ')}\n`, output: `${ops.join(' ')}\n` }; },
    explanations: ['Push 1, Push 2, Pop 2, Push 3.', 'Push 1, Push 2, Push 3.'],
  }),

  // 24. Legacy Repair: Construct Product Matrix
  buildIntSpec({
    slug: 'construct-product-matrix',
    title: 'Construct Product Matrix Modulo 12345',
    description: 'Given an R x C integer matrix grid, construct an R x C matrix P where P[i][j] equals the product of all elements of grid EXCEPT grid[i][j], modulo 12345.',
    inputFormat: 'Line 1: R C. Next R lines: C integers.',
    outputFormat: 'R lines of C space-separated integers.',
    constraints: ['1 <= R, C <= 200', 'R * C >= 2', '1 <= grid[i][j] <= 10^9'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-suffix-products', patternIds: ['prefix-suffix'],
    referenceSolutions: {
      python: 'import sys\nMOD=12345\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1]; a=[x%MOD for x in d[2:2+r*c]]; n=len(a); res=[1]*n\np=1\nfor i in range(n): res[i]=p; p=(p*a[i])%MOD\np=1\nfor i in range(n-1,-1,-1): res[i]=(res[i]*p)%MOD; p=(p*a[i])%MOD\nfor i in range(r): print(*res[i*c:(i+1)*c])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ final int MOD=12345; Scanner sc=new Scanner(System.in); int r=sc.nextInt(),c=sc.nextInt(),n=r*c; int[] a=new int[n],res=new int[n]; for(int i=0;i<n;i++)a[i]=(int)(sc.nextLong()%MOD); int p=1; for(int i=0;i<n;i++){res[i]=p;p=(p*a[i])%MOD;} p=1; for(int i=n-1;i>=0;i--){res[i]=(res[i]*p)%MOD;p=(p*a[i])%MOD;} StringBuilder sb=new StringBuilder(); for(int i=0;i<r;i++){for(int j=0;j<c;j++){if(j>0)sb.append(" ");sb.append(res[i*c+j]);}sb.append("\\n");} System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); const int MOD=12345; int r,c; cin>>r>>c; int n=r*c; vector<int> a(n),res(n,1); long long x; for(int i=0;i<n;i++){cin>>x;a[i]=x%MOD;} int p=1; for(int i=0;i<n;i++){res[i]=p;p=(p*a[i])%MOD;} p=1; for(int i=n-1;i>=0;i--){res[i]=(res[i]*p)%MOD;p=(p*a[i])%MOD;} for(int i=0;i<r;i++){for(int j=0;j<c;j++)cout<<(j?" ":"")<<res[i*c+j];cout<<"\\n";} }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ const int MOD=12345; int r,c; if(scanf("%d %d",&r,&c)!=2)return 0; int n=r*c; int*a=malloc(sizeof(int)*n),*res=malloc(sizeof(int)*n); for(int i=0;i<n;i++){long long x;scanf("%lld",&x);a[i]=(int)(x%MOD);} int p=1; for(int i=0;i<n;i++){res[i]=p;p=(p*a[i])%MOD;} p=1; for(int i=n-1;i>=0;i--){res[i]=(res[i]*p)%MOD;p=(p*a[i])%MOD;} for(int i=0;i<r;i++){for(int j=0;j<c;j++)printf("%s%d",j?" ":"",res[i*c+j]);puts("");} free(a);free(res); return 0; }\n',
    },
    pairs: [
      [[1,2],[3,4]], [[12345],[2],[1]], [[3,5],[7,11]], [[1,1],[1,1]], [[12345,12345]],
      [[2,3,4]], [[1000000000,999999999]], [[5,10],[15,20]], [[6,7,8],[9,10,11]], [[12346,12347]],
      [[3,4,5],[6,7,8],[9,10,11]], [[2,2],[2,2]], [[100,200],[300,400]], [[1,12345,2]], [[7,11],[13,17]],
    ],
    makeCase: g => {
      const MOD = 12345, r = g.length, c = g[0].length, a = g.flat().map(x => x % MOD), n = a.length, res = Array(n).fill(1);
      let p = 1; for (let i = 0; i < n; i++) { res[i] = p; p = (p * a[i]) % MOD; }
      p = 1; for (let i = n - 1; i >= 0; i--) { res[i] = (res[i] * p) % MOD; p = (p * a[i]) % MOD; }
      const out = Array.from({ length: r }, (_, i) => res.slice(i * c, (i + 1) * c).join(' ')).join('\n');
      return { input: `${r} ${c}\n${g.map(row => row.join(' ')).join('\n')}\n`, output: `${out}\n` };
    },
    explanations: ['Products excluding each cell: [[24,12],[8,6]].', '12345 mod 12345 = 0 zeroes other cells\' products.'],
  }),

  // 25. Legacy Repair: Maximum Running Time of N Computers
  buildIntSpec({
    slug: 'maximum-running-time-of-n-computers',
    title: 'Maximum Running Time of N Computers',
    description: 'Given N computers and M batteries with capacities batteries[j], find the maximum integer number of minutes all N computers can run simultaneously (batteries can be swapped instantaneously at integer minutes).',
    inputFormat: 'Line 1: N M. Line 2: M battery capacities.',
    outputFormat: '64-bit integer maximum minutes.',
    constraints: ['1 <= N <= M <= 10^5', '1 <= batteries[j] <= 10^9'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.search-on-answer', patternIds: ['search-on-answer'],
    difficultyScore: 8, estimatedTimeMinutes: 25,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; b=d[2:2+m]\nlo,hi=0,sum(b)//n\nwhile lo<hi:\n    mid=(lo+hi+1)//2\n    if sum(min(x,mid) for x in b)>=n*mid: lo=mid\n    else: hi=mid-1\nprint(lo)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); long[] b=new long[m]; long sum=0; for(int i=0;i<m;i++){b[i]=sc.nextLong();sum+=b[i];} long lo=0,hi=sum/n; while(lo<hi){ long mid=(lo+hi+1)>>>1,cap=0; for(long x:b)cap+=Math.min(x,mid); if(cap>=(long)n*mid)lo=mid; else hi=mid-1; } System.out.println(lo); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<long long> b(m); long long sum=0; for(int i=0;i<m;i++){cin>>b[i];sum+=b[i];} long long lo=0,hi=sum/n; while(lo<hi){ long long mid=lo+(hi-lo+1)/2,cap=0; for(long long x:b)cap+=min(x,mid); if(cap>=(long long)n*mid)lo=mid; else hi=mid-1; } cout<<lo<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; long long*b=malloc(sizeof(long long)*m); long long sum=0; for(int i=0;i<m;i++){scanf("%lld",&b[i]);sum+=b[i];} long long lo=0,hi=sum/n; while(lo<hi){ long long mid=lo+(hi-lo+1)/2,cap=0; for(int i=0;i<m;i++)cap+=(b[i]<mid?b[i]:mid); if(cap>=(long long)n*mid)lo=mid; else hi=mid-1; } printf("%lld\\n",lo); free(b); return 0; }\n',
    },
    pairs: [
      [2, [3,3,3]], [2, [1,1,1,1]], [3, [10,10,3,5]], [1, [5,5]], [2, [100,1]],
      [3, [1,2,3]], [2, [1000000000,1000000000,1000000000]], [4, [4,4,4,4]], [2, [10,10,6]], [3, [10,1,1]],
      [2, [5,1]], [1, [100]], [3, [5,5,5,5]], [2, [7,8,9]], [4, [10,10,10,10,10]],
    ],
    makeCase: ([n, b]) => { let lo = 0n, hi = b.reduce((s, x) => s + BigInt(x), 0n) / BigInt(n); while (lo < hi) { const mid = (lo + hi + 1n) / 2n; let cap = 0n; for (const x of b) cap += BigInt(x) < mid ? BigInt(x) : mid; if (cap >= BigInt(n) * mid) lo = mid; else hi = mid - 1n; } return { input: `${n} ${b.length}\n${b.join(' ')}\n`, output: `${lo}\n` }; },
    explanations: ['2 computers run 4 minutes by swapping.', '2 computers run 2 minutes on [1,1,1,1].'],
  }),
];

module.exports = { intermediateLegacyRepairBatch3 };
