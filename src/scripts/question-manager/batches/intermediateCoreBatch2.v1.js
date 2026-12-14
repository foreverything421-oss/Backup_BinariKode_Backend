// Intermediate Batch 2 (25 four-language DSA problems: legacy repairs + Linked Lists & Trees/BST coverage)
// Covers Sliding Window, Adv Binary Search, Prefix Sums, Stack, Linked Lists, Trees/BST, Heaps, Backtracking, Greedy, Graphs.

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
  referenceSolutions, pairs, makeCase, explanations,
  hints = ['Aim for optimal O(N) or O(N log N) time complexity.', 'Verify edge cases including single-node, negative values, and boundaries.'],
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
    originReference: `batches/intermediateCoreBatch2.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:intermediateCoreBatch2.v1.js#${slug}`,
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
    testCases,
  };
};

// Helper for JS reference builds on binary trees encoded as level-order tokens ('null' for missing child)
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

const intermediateCoreBatch2 = [
  // 1. Sliding Window — Max Consecutive Ones III
  buildIntSpec({
    slug: 'max-consecutive-ones-iii',
    title: 'Max Consecutive Ones III (At Most K Flips)',
    description: 'Given a binary array nums of length N and integer K, return the maximum number of consecutive 1s if you can flip at most K 0s.',
    inputFormat: 'Line 1: N K. Line 2: N binary integers (0 or 1).',
    outputFormat: 'Maximum length integer.',
    constraints: ['1 <= N <= 10^5', '0 <= K <= N'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.variable-window', patternIds: ['variable-window'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]\nl=z=ans=0\nfor r,x in enumerate(a):\n    if x==0: z+=1\n    while z>k:\n        if a[l]==0: z-=1\n        l+=1\n    ans=max(ans,r-l+1)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), k=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); int l=0,z=0,ans=0; for(int r=0;r<n;r++){ if(a[r]==0)z++; while(z>k){ if(a[l++]==0)z--; } ans=Math.max(ans,r-l+1); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,k; cin>>n>>k; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; int l=0,z=0,ans=0; for(int r=0;r<n;r++){ if(a[r]==0)z++; while(z>k){ if(a[l++]==0)z--; } ans=max(ans,r-l+1); } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,k; if(scanf("%d %d",&n,&k)!=2)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); int l=0,z=0,ans=0; for(int r=0;r<n;r++){ if(a[r]==0)z++; while(z>k){ if(a[l++]==0)z--; } if(r-l+1>ans)ans=r-l+1; } printf("%d\\n",ans); free(a); return 0; }\n',
    },
    pairs: [
      [[1,1,1,0,0,0,1,1,1,1,0], 2],
      [[0,0,1,1,0,0,1,1,1,0,1,1,0,0,0,1,1,1,1], 3],
      [[0,0,0], 0],
      [[1,1,1], 0],
      [[0], 1],
      [[0], 0],
      [[1], 0],
      [[0,1,0,1,0], 1],
      [[1,0,1,0,1], 2],
      [[0,0,0,0], 2],
      [[1,1,0,1,1], 1],
      [[0,1,1,0,0,1], 1],
      [[1,0,0,0,1], 3],
      [[1,1,1,1,1], 5],
      [[0,1,0,0,1,1,0], 2],
    ],
    makeCase: ([a, k]) => { let l = 0, z = 0, ans = 0; for (let r = 0; r < a.length; r++) { if (a[r] === 0) z++; while (z > k) { if (a[l++] === 0) z--; } ans = Math.max(ans, r - l + 1); } return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['Flipping 2 zeros gives subarray of length 6.', 'Flipping 3 zeros gives length 10.'],
  }),

  // 2. Sliding Window — Find All Anagrams in a String
  buildIntSpec({
    slug: 'find-all-anagrams-in-a-string',
    title: 'Find All Anagrams in a String',
    description: 'Given lowercase strings S and P, print all 0-based start indices of P\'s anagrams in S in ascending order. If none exist, print NONE.',
    inputFormat: 'Line 1: S. Line 2: P.',
    outputFormat: 'Space-separated start indices, or NONE.',
    constraints: ['1 <= |S|, |P| <= 10^5'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.frequency-window', patternIds: ['fixed-window', 'frequency-window'],
    referenceSolutions: {
      python: 's=input().strip(); p=input().strip()\nif len(p)>len(s): print("NONE"); raise SystemExit\ncp=[0]*26; cs=[0]*26\nfor ch in p: cp[ord(ch)-97]+=1\nres=[]\nfor i,ch in enumerate(s):\n    cs[ord(ch)-97]+=1\n    if i>=len(p): cs[ord(s[i-len(p)])-97]-=1\n    if i>=len(p)-1 and cs==cp: res.append(str(i-len(p)+1))\nprint(" ".join(res) if res else "NONE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String s=sc.next(), p=sc.next(); if(p.length()>s.length()){System.out.println("NONE");return;} int[] cp=new int[26], cs=new int[26]; for(char c:p.toCharArray())cp[c-\'a\']++; StringBuilder sb=new StringBuilder(); for(int i=0;i<s.length();i++){ cs[s.charAt(i)-\'a\']++; if(i>=p.length())cs[s.charAt(i-p.length())-\'a\']--; if(i>=p.length()-1 && Arrays.equals(cp,cs)){ if(sb.length()>0)sb.append(" "); sb.append(i-p.length()+1); } } System.out.println(sb.length()==0?"NONE":sb.toString()); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <array>\nusing namespace std;\nint main(){ string s,p; cin>>s>>p; if(p.size()>s.size()){cout<<"NONE\\n";return 0;} array<int,26> cp{}, cs{}; for(char c:p)cp[c-\'a\']++; bool any=false; for(size_t i=0;i<s.size();i++){ cs[s[i]-\'a\']++; if(i>=p.size())cs[s[i-p.size()]-\'a\']--; if(i+1>=p.size()&&cs==cp){ if(any)cout<<" "; cout<<(i+1-p.size()); any=true; } } if(!any)cout<<"NONE"; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[100005], p[100005];\nint eq(int*a,int*b){ for(int i=0;i<26;i++) if(a[i]!=b[i])return 0; return 1; }\nint main(void){ if(scanf("%100000s %100000s",s,p)!=2)return 0; int ns=strlen(s), np=strlen(p); if(np>ns){puts("NONE");return 0;} int cp[26]={0},cs[26]={0}; for(int i=0;i<np;i++)cp[p[i]-\'a\']++; int any=0; for(int i=0;i<ns;i++){ cs[s[i]-\'a\']++; if(i>=np)cs[s[i-np]-\'a\']--; if(i>=np-1&&eq(cp,cs)){ printf("%s%d",any?" ":"",i-np+1); any=1; } } if(!any)puts("NONE"); else puts(""); return 0; }\n',
    },
    pairs: [
      ['cbaebabacd', 'abc'],
      ['abab', 'ab'],
      ['abcdef', 'xyz'],
      ['a', 'ab'],
      ['aaaa', 'aa'],
      ['baa', 'aa'],
      ['abacbabc', 'abc'],
      ['x', 'x'],
      ['x', 'y'],
      ['listen', 'silent'],
      ['racecar', 'carr'],
      ['abcabc', 'bca'],
      ['mississippi', 'iss'],
      ['zzzz', 'z'],
      ['abcdefg', 'gfedcba'],
    ],
    makeCase: ([s, p]) => {
      if (p.length > s.length) return { input: `${s}\n${p}\n`, output: 'NONE\n' };
      const cp = Array(26).fill(0), cs = Array(26).fill(0), res = [];
      for (const ch of p) cp[ch.charCodeAt(0) - 97]++;
      for (let i = 0; i < s.length; i++) {
        cs[s.charCodeAt(i) - 97]++;
        if (i >= p.length) cs[s.charCodeAt(i - p.length) - 97]--;
        if (i >= p.length - 1 && cp.every((v, k) => v === cs[k])) res.push(i - p.length + 1);
      }
      return { input: `${s}\n${p}\n`, output: `${res.length ? res.join(' ') : 'NONE'}\n` };
    },
    explanations: ['Anagrams "cba" at 0 and "bac" at 6.', 'Indices 0, 1, 2 all form anagrams of "ab".'],
  }),

  // 3. Sliding Window — Permutation in String
  buildIntSpec({
    slug: 'permutation-in-string',
    title: 'Permutation in String',
    description: 'Given two lowercase strings S1 and S2, print "true" if S2 contains a permutation of S1 as a contiguous substring, else "false".',
    inputFormat: 'Line 1: S1. Line 2: S2.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |S1|, |S2| <= 10^5'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.frequency-window', patternIds: ['fixed-window', 'frequency-window'],
    referenceSolutions: {
      python: 's1=input().strip(); s2=input().strip()\nif len(s1)>len(s2): print("false"); raise SystemExit\nc1=[0]*26; c2=[0]*26\nfor ch in s1: c1[ord(ch)-97]+=1\nfor i,ch in enumerate(s2):\n    c2[ord(ch)-97]+=1\n    if i>=len(s1): c2[ord(s2[i-len(s1)])-97]-=1\n    if i>=len(s1)-1 and c1==c2: print("true"); raise SystemExit\nprint("false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); String s1=sc.next(), s2=sc.next(); if(s1.length()>s2.length()){System.out.println("false");return;} int[] c1=new int[26], c2=new int[26]; for(char c:s1.toCharArray())c1[c-\'a\']++; for(int i=0;i<s2.length();i++){ c2[s2.charAt(i)-\'a\']++; if(i>=s1.length())c2[s2.charAt(i-s1.length())-\'a\']--; if(i>=s1.length()-1&&Arrays.equals(c1,c2)){System.out.println("true");return;} } System.out.println("false"); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <array>\nusing namespace std;\nint main(){ string s1,s2; cin>>s1>>s2; if(s1.size()>s2.size()){cout<<"false\\n";return 0;} array<int,26> c1{},c2{}; for(char c:s1)c1[c-\'a\']++; for(size_t i=0;i<s2.size();i++){ c2[s2[i]-\'a\']++; if(i>=s1.size())c2[s2[i-s1.size()]-\'a\']--; if(i+1>=s1.size()&&c1==c2){cout<<"true\\n";return 0;} } cout<<"false\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s1[100005], s2[100005];\nint eq(int*a,int*b){ for(int i=0;i<26;i++)if(a[i]!=b[i])return 0; return 1; }\nint main(void){ if(scanf("%100000s %100000s",s1,s2)!=2)return 0; int n1=strlen(s1), n2=strlen(s2); if(n1>n2){puts("false");return 0;} int c1[26]={0},c2[26]={0}; for(int i=0;i<n1;i++)c1[s1[i]-\'a\']++; for(int i=0;i<n2;i++){ c2[s2[i]-\'a\']++; if(i>=n1)c2[s2[i-n1]-\'a\']--; if(i>=n1-1&&eq(c1,c2)){puts("true");return 0;} } puts("false"); return 0; }\n',
    },
    pairs: [
      ['ab', 'eidbaooo'], ['ab', 'eidboaoo'], ['adc', 'dcda'], ['hello', 'ooolleoooleh'],
      ['a', 'a'], ['a', 'b'], ['ab', 'a'], ['abc', 'bbbca'], ['xyz', 'zyx'],
      ['abcd', 'bacd'], ['aa', 'aaa'], ['aab', 'baa'], ['code', 'edocx'], ['test', 'ttes'], ['nope', 'abcdef'],
    ],
    makeCase: ([s1, s2]) => {
      if (s1.length > s2.length) return { input: `${s1}\n${s2}\n`, output: 'false\n' };
      const c1 = Array(26).fill(0), c2 = Array(26).fill(0);
      for (const ch of s1) c1[ch.charCodeAt(0) - 97]++;
      let ok = false;
      for (let i = 0; i < s2.length; i++) {
        c2[s2.charCodeAt(i) - 97]++;
        if (i >= s1.length) c2[s2.charCodeAt(i - s1.length) - 97]--;
        if (i >= s1.length - 1 && c1.every((v, k) => v === c2[k])) { ok = true; break; }
      }
      return { input: `${s1}\n${s2}\n`, output: `${ok ? 'true' : 'false'}\n` };
    },
    explanations: ['"ba" in "eidbaooo" is a permutation of "ab".', 'No contiguous permutation of "ab".'],
  }),

  // 4. Sliding Window — Longest Substring with At Most K Distinct Characters
  buildIntSpec({
    slug: 'longest-substring-with-at-most-k-distinct-characters',
    title: 'Longest Substring with At Most K Distinct Characters',
    description: 'Given string S (no spaces) and non-negative integer K, find the length of the longest contiguous substring containing at most K distinct characters.',
    inputFormat: 'Line 1: K. Line 2: String S.',
    outputFormat: 'Maximum substring length integer.',
    constraints: ['0 <= K <= 26', '1 <= |S| <= 10^5'],
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.variable-window', patternIds: ['variable-window'],
    referenceSolutions: {
      python: 'k=int(input()); s=input().strip()\nif k==0: print(0); raise SystemExit\ncnt={}; l=ans=0\nfor r,ch in enumerate(s):\n    cnt[ch]=cnt.get(ch,0)+1\n    while len(cnt)>k:\n        cnt[s[l]]-=1\n        if cnt[s[l]]==0: del cnt[s[l]]\n        l+=1\n    ans=max(ans,r-l+1)\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int k=sc.nextInt(); String s=sc.next(); if(k==0){System.out.println(0);return;} int[] f=new int[256]; int l=0,dist=0,ans=0; for(int r=0;r<s.length();r++){ if(f[s.charAt(r)]++==0)dist++; while(dist>k){ if(--f[s.charAt(l++)]==0)dist--; } ans=Math.max(ans,r-l+1); } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ int k; string s; cin>>k>>s; if(k==0){cout<<0<<"\\n";return 0;} int f[256]={0},l=0,dist=0,ans=0; for(int r=0;r<(int)s.size();r++){ if(f[(unsigned char)s[r]]++==0)dist++; while(dist>k){ if(--f[(unsigned char)s[l++]]==0)dist--; } ans=max(ans,r-l+1); } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){ int k; if(scanf("%d %100000s",&k,s)!=2)return 0; if(k==0){puts("0");return 0;} int n=strlen(s),f[256]={0},l=0,dist=0,ans=0; for(int r=0;r<n;r++){ if(f[(unsigned char)s[r]]++==0)dist++; while(dist>k){ if(--f[(unsigned char)s[l++]]==0)dist--; } if(r-l+1>ans)ans=r-l+1; } printf("%d\\n",ans); return 0; }\n',
    },
    pairs: [
      [2, 'eceba'], [1, 'aa'], [0, 'abc'], [3, 'abaccc'], [2, 'ccaabbb'],
      [1, 'abcdef'], [4, 'aabbccdd'], [2, 'a'], [1, 'a'], [2, 'abacaba'],
      [3, 'mississippi'], [2, 'ecebaaaa'], [5, 'binarikode'], [1, 'zzzzz'], [2, 'xyxyxy'],
    ],
    makeCase: ([k, s]) => {
      if (k === 0) return { input: `${k}\n${s}\n`, output: '0\n' };
      const m = new Map(); let l = 0, ans = 0;
      for (let r = 0; r < s.length; r++) {
        m.set(s[r], (m.get(s[r]) || 0) + 1);
        while (m.size > k) {
          m.set(s[l], m.get(s[l]) - 1);
          if (m.get(s[l]) === 0) m.delete(s[l]);
          l++;
        }
        ans = Math.max(ans, r - l + 1);
      }
      return { input: `${k}\n${s}\n`, output: `${ans}\n` };
    },
    explanations: ['"ece" has length 3 with 2 distinct chars.', '"aa" has length 2 with 1 distinct char.'],
  }),

  // 5. Advanced Binary Search — Search in Rotated Sorted Array
  buildIntSpec({
    slug: 'search-in-rotated-sorted-array',
    title: 'Search in Rotated Sorted Array',
    description: 'Given a strictly distinct integer array rotated at an unknown pivot and a target value, find the 0-based index of target in O(log N) time, or -1 if absent.',
    inputFormat: 'Line 1: N target. Line 2: N distinct integers.',
    outputFormat: '0-based index or -1.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i], target <= 10^9'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.rotated-arrays', patternIds: ['binary-search'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,t=d[0],d[1]; a=d[2:2+n]\nl,r=0,n-1\nwhile l<=r:\n    m=(l+r)//2\n    if a[m]==t: print(m); raise SystemExit\n    if a[l]<=a[m]:\n        if a[l]<=t<a[m]: r=m-1\n        else: l=m+1\n    else:\n        if a[m]<t<=a[r]: l=m+1\n        else: r=m-1\nprint(-1)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), t=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); int l=0,r=n-1; while(l<=r){ int m=(l+r)>>>1; if(a[m]==t){System.out.println(m);return;} if(a[l]<=a[m]){ if(a[l]<=t&&t<a[m])r=m-1; else l=m+1; } else { if(a[m]<t&&t<=a[r])l=m+1; else r=m-1; } } System.out.println(-1); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,t; cin>>n>>t; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; int l=0,r=n-1; while(l<=r){ int m=l+(r-l)/2; if(a[m]==t){cout<<m<<"\\n";return 0;} if(a[l]<=a[m]){ if(a[l]<=t&&t<a[m])r=m-1; else l=m+1; } else { if(a[m]<t&&t<=a[r])l=m+1; else r=m-1; } } cout<<-1<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,t; if(scanf("%d %d",&n,&t)!=2)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); int l=0,r=n-1,ans=-1; while(l<=r){ int m=l+(r-l)/2; if(a[m]==t){ans=m;break;} if(a[l]<=a[m]){ if(a[l]<=t&&t<a[m])r=m-1; else l=m+1; } else { if(a[m]<t&&t<=a[r])l=m+1; else r=m-1; } } printf("%d\\n",ans); free(a); return 0; }\n',
    },
    pairs: [
      [[4,5,6,7,0,1,2], 0], [[4,5,6,7,0,1,2], 3], [[1], 0], [[1], 1], [[3,1], 1],
      [[3,1], 3], [[5,1,3], 5], [[5,1,3], 3], [[1,2,3,4,5], 4], [[6,7,8,1,2,3,4,5], 6],
      [[6,7,8,1,2,3,4,5], 5], [[6,7,8,1,2,3,4,5], 9], [[-5,-2,0,3,-10], -10], [[2,3,4,5,1], 1], [[10,20,30], 25],
    ],
    makeCase: ([a, t]) => ({ input: `${a.length} ${t}\n${a.join(' ')}\n`, output: `${a.indexOf(t)}\n` }),
    explanations: ['0 is at index 4.', '3 is not in array -> -1.'],
  }),

  // 6. Advanced Binary Search — Search a 2D Matrix
  buildIntSpec({
    slug: 'search-a-2d-matrix',
    title: 'Search a Sorted 2D Matrix',
    description: 'Given an R x C integer matrix where each row is sorted and the first integer of each row exceeds the last of the previous row, print "true" if target exists, else "false".',
    inputFormat: 'Line 1: R C target. Next R lines: C integers each.',
    outputFormat: 'true or false.',
    constraints: ['1 <= R, C <= 500', '-10^9 <= matrix[i][j], target <= 10^9'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.matrix-search', patternIds: ['binary-search'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nr,c,t=d[0],d[1],d[2]; a=d[3:3+r*c]\nlo,hi=0,r*c-1\nwhile lo<=hi:\n    m=(lo+hi)//2\n    if a[m]==t: print("true"); raise SystemExit\n    if a[m]<t: lo=m+1\n    else: hi=m-1\nprint("false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int r=sc.nextInt(),c=sc.nextInt(),t=sc.nextInt(); int[] a=new int[r*c]; for(int i=0;i<r*c;i++)a[i]=sc.nextInt(); int lo=0,hi=r*c-1; while(lo<=hi){ int m=(lo+hi)>>>1; if(a[m]==t){System.out.println("true");return;} if(a[m]<t)lo=m+1; else hi=m-1; } System.out.println("false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int r,c,t; cin>>r>>c>>t; vector<int> a(r*c); for(int i=0;i<r*c;i++)cin>>a[i]; int lo=0,hi=r*c-1; while(lo<=hi){ int m=lo+(hi-lo)/2; if(a[m]==t){cout<<"true\\n";return 0;} if(a[m]<t)lo=m+1; else hi=m-1; } cout<<"false\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int r,c,t; if(scanf("%d %d %d",&r,&c,&t)!=3)return 0; int n=r*c; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); int lo=0,hi=n-1,ok=0; while(lo<=hi){ int m=lo+(hi-lo)/2; if(a[m]==t){ok=1;break;} if(a[m]<t)lo=m+1; else hi=m-1; } puts(ok?"true":"false"); free(a); return 0; }\n',
    },
    pairs: [
      [[[1,3,5,7],[10,11,16,20],[23,30,34,60]], 3],
      [[[1,3,5,7],[10,11,16,20],[23,30,34,60]], 13],
      [[[1]], 1], [[[1]], 0], [[[1,2],[3,4]], 4],
      [[[1,2],[3,4]], 1], [[[1,2],[3,4]], 5], [[[-10,-5],[0,5]], -5],
      [[[1,3,5]], 5], [[[1],[3],[5]], 3], [[[1],[3],[5]], 2],
      [[[2,4],[6,8],[10,12]], 10], [[[2,4],[6,8],[10,12]], 7], [[[100,200]], 100], [[[100,200]], 150],
    ],
    makeCase: ([g, t]) => ({ input: `${g.length} ${g[0].length} ${t}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: `${g.flat().includes(t) ? 'true' : 'false'}\n` }),
    explanations: ['3 is present in row 0.', '13 is absent -> false.'],
  }),

  // 7. Advanced Binary Search — Single Element in a Sorted Array
  buildIntSpec({
    slug: 'single-element-in-a-sorted-array',
    title: 'Single Element in a Sorted Array',
    description: 'Given a sorted array of N integers where every element appears exactly twice except one element appearing once, find that single element in O(log N) time.',
    inputFormat: 'Line 1: N (odd). Line 2: N sorted integers.',
    outputFormat: 'Single unique integer.',
    constraints: ['1 <= N <= 10^5', 'N is odd'],
    primaryTopicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.boundary-search', patternIds: ['binary-search'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nl,r=0,len(a)-1\nwhile l<r:\n    m=(l+r)//2\n    if m%2==1: m-=1\n    if a[m]==a[m+1]: l=m+2\n    else: r=m\nprint(a[l])\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); int l=0,r=n-1; while(l<r){ int m=(l+r)>>>1; if((m&1)==1)m--; if(a[m]==a[m+1])l=m+2; else r=m; } System.out.println(a[l]); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; int l=0,r=n-1; while(l<r){ int m=l+(r-l)/2; if(m&1)m--; if(a[m]==a[m+1])l=m+2; else r=m; } cout<<a[l]<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); int l=0,r=n-1; while(l<r){ int m=l+(r-l)/2; if(m&1)m--; if(a[m]==a[m+1])l=m+2; else r=m; } printf("%d\\n",a[l]); free(a); return 0; }\n',
    },
    pairs: [
      [1,1,2,3,3,4,4,8,8], [3,3,7,7,10,11,11], [42], [1,2,2], [1,1,2],
      [-5,-5,-3,-1,-1], [0,1,1,2,2], [1,1,2,2,3], [10,10,20,30,30], [5,6,6,7,7,8,8],
      [1,1,2,2,3,3,4], [-100,-100,0,50,50], [2,2,3,4,4], [9,9,10,10,11,12,12], [7,8,8],
    ],
    makeCase: a => { let x = 0; for (const v of a) x ^= v; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${x}\n` }; },
    explanations: ['2 appears once; all others appear twice.', '10 appears once.'],
  }),

  // 8. Prefix Sums — Continuous Subarray Sum (Multiple of K)
  buildIntSpec({
    slug: 'continuous-subarray-sum',
    title: 'Continuous Subarray Sum Multiple of K',
    description: 'Given a non-negative integer array nums of length N and positive integer K, print "true" if nums has a contiguous subarray of length at least 2 whose sum is a multiple of K, else "false".',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^5', '0 <= nums[i] <= 10^9', '1 <= K <= 10^9'],
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.subarray-sum-hashing', patternIds: ['cumulative-frequency'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]\nseen={0:-1}; s=0\nfor i,x in enumerate(a):\n    s=(s+x)%k\n    if s in seen:\n        if i-seen[s]>=2: print("true"); raise SystemExit\n    else: seen[s]=i\nprint("false")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long k=sc.nextLong(); Map<Long,Integer> m=new HashMap<>(); m.put(0L,-1); long s=0; for(int i=0;i<n;i++){ s=(s+sc.nextLong())%k; Integer prev=m.get(s); if(prev!=null){ if(i-prev>=2){System.out.println("true");return;} } else m.put(s,i); } System.out.println("false"); } }\n',
      cpp: '#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long k,x,s=0; cin>>n>>k; unordered_map<long long,int> m; m[0]=-1; for(int i=0;i<n;i++){ cin>>x; s=(s+x)%k; auto it=m.find(s); if(it!=m.end()){ if(i-it->second>=2){cout<<"true\\n";return 0;} } else m[s]=i; } cout<<"false\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct { long long r; int i; } E;\nint cmp(const void*x,const void*y){ const E*a=x,*b=y; if(a->r!=b->r) return (a->r>b->r)-(a->r<b->r); return (a->i>b->i)-(a->i<b->i); }\nint main(void){ int n; long long k; if(scanf("%d %lld",&n,&k)!=2)return 0; E*e=malloc(sizeof(E)*(n+1)); e[0].r=0; e[0].i=-1; long long s=0,x; for(int i=0;i<n;i++){ scanf("%lld",&x); s=(s+x)%k; e[i+1].r=s; e[i+1].i=i; } qsort(e,n+1,sizeof(E),cmp); int ok=0; for(int i=0;i<=n;){ int j=i; while(j<=n&&e[j].r==e[i].r)j++; if(e[j-1].i - e[i].i >= 2){ok=1;break;} i=j; } puts(ok?"true":"false"); free(e); return 0; }\n',
    },
    pairs: [
      [[23,2,4,6,7], 6], [[23,2,6,4,7], 6], [[23,2,6,4,7], 13], [[0,0], 1], [[5], 5],
      [[1,0], 2], [[0,0], 5], [[1,2,3], 5], [[1,2,12], 6], [[2,4,3], 6],
      [[1,1], 2], [[1,3,2], 6], [[6], 6], [[0,1,0], 5], [[1000000000,1000000000], 1000000000],
    ],
    makeCase: ([a, k]) => {
      const m = new Map([[0, -1]]); let s = 0, ok = false;
      for (let i = 0; i < a.length; i++) {
        s = (s + a[i]) % k;
        if (m.has(s)) { if (i - m.get(s) >= 2) { ok = true; break; } }
        else m.set(s, i);
      }
      return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` };
    },
    explanations: ['[2, 4] sums to 6, multiple of 6.', 'Full array sums to 42, multiple of 6.'],
  }),

  // 9. Stack & Queue — Next Greater Element to the Right
  buildIntSpec({
    slug: 'int-next-greater-element',
    title: 'Next Greater Element to the Right',
    description: 'Given an integer array A of length N, for each index i find the first element to the right (j > i) strictly greater than A[i], or -1 if none exists.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N space-separated integers.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.next-greater-smaller', patternIds: ['monotonic-decreasing-stack'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; res=[-1]*len(a); st=[]\nfor i,x in enumerate(a):\n    while st and a[st[-1]]<x: res[st.pop()]=x\n    st.append(i)\nprint(*res)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n], res=new int[n]; Arrays.fill(res,-1); for(int i=0;i<n;i++)a[i]=sc.nextInt(); int[] st=new int[n]; int top=0; for(int i=0;i<n;i++){ while(top>0&&a[st[top-1]]<a[i]) res[st[--top]]=a[i]; st[top++]=i; } StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ if(i>0)sb.append(" "); sb.append(res[i]); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n),res(n,-1),st; for(int i=0;i<n;i++)cin>>a[i]; for(int i=0;i<n;i++){ while(!st.empty()&&a[st.back()]<a[i]){ res[st.back()]=a[i]; st.pop_back(); } st.push_back(i); } for(int i=0;i<n;i++)cout<<(i?" ":"")<<res[i]; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n),*res=malloc(sizeof(int)*n),*st=malloc(sizeof(int)*n); for(int i=0;i<n;i++){scanf("%d",&a[i]);res[i]=-1;} int top=0; for(int i=0;i<n;i++){ while(top>0&&a[st[top-1]]<a[i]) res[st[--top]]=a[i]; st[top++]=i; } for(int i=0;i<n;i++)printf("%s%d",i?" ":"",res[i]); puts(""); free(a);free(res);free(st); return 0; }\n',
    },
    pairs: [[4,5,2,25], [13,7,6,12], [5], [1,2,3,4], [4,3,2,1], [2,2,2], [6,8,0,1,3], [-5,-2,-10,0], [1,3,2,4], [10,9,8,11], [2,1,2,4,3], [0,-1,0], [7,3,9,1,8], [100,50,75], [3,3,4]],
    makeCase: a => { const res = Array(a.length).fill(-1), st = []; for (let i = 0; i < a.length; i++) { while (st.length && a[st[st.length - 1]] < a[i]) res[st.pop()] = a[i]; st.push(i); } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${res.join(' ')}\n` }; },
    explanations: ['Next greater for [4,5,2,25] is [5,25,25,-1].', 'Strictly decreasing suffixes get -1.'],
  }),

  // 10. Linked Lists — Reverse Linked List
  buildIntSpec({
    slug: 'reverse-linked-list',
    title: 'Reverse Singly Linked List',
    description: 'Given N node values of a singly linked list in order, reverse the linked list pointers and print the reversed node values. If N = 0, print EMPTY.',
    inputFormat: 'Line 1: N. Line 2 (if N > 0): N integers.',
    outputFormat: 'Reversed node values space-separated, or EMPTY.',
    constraints: ['0 <= N <= 10^5', '-10^9 <= val <= 10^9'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.reversal', patternIds: ['reversal'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]\nif n==0: print("EMPTY")\nelse: print(*reversed(d[1:1+n]))\n',
      java: 'import java.util.*; public class Solution { static class Node{int v;Node next;Node(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); if(n==0){System.out.println("EMPTY");return;} Node head=null,tail=null; for(int i=0;i<n;i++){ Node nd=new Node(sc.nextInt()); if(head==null)head=tail=nd; else{tail.next=nd;tail=nd;} } Node prev=null,cur=head; while(cur!=null){ Node nx=cur.next; cur.next=prev; prev=cur; cur=nx; } StringBuilder sb=new StringBuilder(); for(Node p=prev;p!=null;p=p.next){ if(p!=prev)sb.append(" "); sb.append(p.v); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nstruct Node{int v;Node*next;Node(int x):v(x),next(nullptr){}};\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n; if(n==0){cout<<"EMPTY\\n";return 0;} Node*head=nullptr,*tail=nullptr; for(int i=0;i<n;i++){ cin>>x; Node*nd=new Node(x); if(!head)head=tail=nd; else{tail->next=nd;tail=nd;} } Node*prev=nullptr,*cur=head; while(cur){ Node*nx=cur->next; cur->next=prev; prev=cur; cur=nx; } for(Node*p=prev;p;p=p->next)cout<<(p==prev?"":" ")<<p->v; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct Node{int v;struct Node*next;}Node;\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; if(n==0){puts("EMPTY");return 0;} Node*head=NULL,*tail=NULL; for(int i=0;i<n;i++){ int x; scanf("%d",&x); Node*nd=malloc(sizeof(Node)); nd->v=x; nd->next=NULL; if(!head)head=tail=nd; else{tail->next=nd;tail=nd;} } Node*prev=NULL,*cur=head; while(cur){ Node*nx=cur->next; cur->next=prev; prev=cur; cur=nx; } for(Node*p=prev;p;p=p->next)printf("%s%d",p==prev?"":" ",p->v); puts(""); return 0; }\n',
    },
    pairs: [[1,2,3,4,5], [], [42], [1,2], [-1,0,1], [5,5,5], [9,8,7,6], [10,20,30], [1000000000,-1000000000], [3,1,4,1,5,9], [0,0], [7,8,9], [2,4,6,8], [-3,-2,-1], [11,22,33,44,55]],
    makeCase: a => ({ input: a.length ? `${a.length}\n${a.join(' ')}\n` : '0\n', output: a.length ? `${[...a].reverse().join(' ')}\n` : 'EMPTY\n' }),
    explanations: ['[1,2,3,4,5] reverses to 5 4 3 2 1.', 'Empty list prints EMPTY.'],
  }),

  // 11. Linked Lists — Merge Two Sorted Lists
  buildIntSpec({
    slug: 'merge-two-sorted-lists',
    title: 'Merge Two Sorted Linked Lists',
    description: 'Given two non-decreasing sorted linked lists of lengths N and M, merge them into one sorted linked list and print its values (or EMPTY if both are empty).',
    inputFormat: 'Line 1: N M. Line 2 (if N > 0): N integers. Line 3 (if M > 0): M integers.',
    outputFormat: 'Merged sorted values space-separated, or EMPTY.',
    constraints: ['0 <= N, M <= 10^5', '-10^9 <= val <= 10^9'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.merging', patternIds: ['merging', 'dummy-node'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; a=d[2:2+n]; b=d[2+n:2+n+m]\nif n==0 and m==0: print("EMPTY"); raise SystemExit\nprint(*sorted(a+b))\n',
      java: 'import java.util.*; public class Solution { static class Node{int v;Node next;Node(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(); if(n==0&&m==0){System.out.println("EMPTY");return;} Node d1=new Node(0),t1=d1,d2=new Node(0),t2=d2; for(int i=0;i<n;i++){t1.next=new Node(sc.nextInt());t1=t1.next;} for(int i=0;i<m;i++){t2.next=new Node(sc.nextInt());t2=t2.next;} Node dm=new Node(0),tm=dm,p=d1.next,q=d2.next; while(p!=null&&q!=null){ if(p.v<=q.v){tm.next=p;p=p.next;} else{tm.next=q;q=q.next;} tm=tm.next; } tm.next=(p!=null)?p:q; StringBuilder sb=new StringBuilder(); for(Node cur=dm.next;cur!=null;cur=cur.next){ if(cur!=dm.next)sb.append(" "); sb.append(cur.v); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nstruct Node{int v;Node*next;Node(int x):v(x),next(nullptr){}};\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m,x; cin>>n>>m; if(n==0&&m==0){cout<<"EMPTY\\n";return 0;} Node d1(0),*t1=&d1,d2(0),*t2=&d2; for(int i=0;i<n;i++){cin>>x;t1=t1->next=new Node(x);} for(int i=0;i<m;i++){cin>>x;t2=t2->next=new Node(x);} Node dm(0),*tm=&dm,*p=d1.next,*q=d2.next; while(p&&q){ if(p->v<=q->v){tm->next=p;p=p->next;} else{tm->next=q;q=q->next;} tm=tm->next; } tm->next=p?p:q; for(Node*c=dm.next;c;c=c->next)cout<<(c==dm.next?"":" ")<<c->v; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct Node{int v;struct Node*next;}Node;\nNode* mk(int x){Node*p=malloc(sizeof(Node));p->v=x;p->next=NULL;return p;}\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; if(n==0&&m==0){puts("EMPTY");return 0;} Node d1={0,NULL},*t1=&d1,d2={0,NULL},*t2=&d2; for(int i=0;i<n;i++){int x;scanf("%d",&x);t1=t1->next=mk(x);} for(int i=0;i<m;i++){int x;scanf("%d",&x);t2=t2->next=mk(x);} Node dm={0,NULL},*tm=&dm,*p=d1.next,*q=d2.next; while(p&&q){ if(p->v<=q->v){tm->next=p;p=p->next;} else{tm->next=q;q=q->next;} tm=tm->next; } tm->next=p?p:q; for(Node*c=dm.next;c;c=c->next)printf("%s%d",c==dm.next?"":" ",c->v); puts(""); return 0; }\n',
    },
    pairs: [
      [[1,2,4], [1,3,4]], [[], []], [[], [0]], [[5], []], [[-5,0,5], [-3,2,10]],
      [[1,1,1], [1,1]], [[1,3,5,7], [2,4,6,8]], [[10,20], [1,2,3]], [[1], [1]], [[-10,-5], [-8,-2,0]],
      [[2,2], [1,3]], [[1,2,3], [4,5,6]], [[4,5,6], [1,2,3]], [[0], [0]], [[1000000000], [-1000000000]],
    ],
    makeCase: ([a, b]) => {
      const l1 = a.length ? `\n${a.join(' ')}` : '';
      const l2 = b.length ? `\n${b.join(' ')}` : '';
      const m = [...a, ...b].sort((x, y) => x - y);
      return { input: `${a.length} ${b.length}${l1}${l2}\n`, output: `${m.length ? m.join(' ') : 'EMPTY'}\n` };
    },
    explanations: ['Merged [1,2,4] and [1,3,4] -> 1 1 2 3 4 4.', 'Both lists empty -> EMPTY.'],
  }),

  // 12. Linked Lists — Remove Nth Node From End of List
  buildIntSpec({
    slug: 'remove-nth-node-from-end-of-list',
    title: 'Remove Nth Node From End of Linked List',
    description: 'Given a singly linked list of length L and integer K (1 <= K <= L), remove the Kth node from the end using fast/slow pointers and print the remaining list (or EMPTY if empty).',
    inputFormat: 'Line 1: L K. Line 2: L integers.',
    outputFormat: 'Remaining values space-separated, or EMPTY.',
    constraints: ['1 <= K <= L <= 10^5'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.fast-slow', patternIds: ['fast-slow', 'dummy-node'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; a=d[2:2+n]\ndel a[n-k]\nprint(" ".join(map(str,a)) if a else "EMPTY")\n',
      java: 'import java.util.*; public class Solution { static class Node{int v;Node next;Node(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), k=sc.nextInt(); Node dm=new Node(0),t=dm; for(int i=0;i<n;i++){t.next=new Node(sc.nextInt());t=t.next;} Node fast=dm,slow=dm; for(int i=0;i<=k;i++)fast=fast.next; while(fast!=null){fast=fast.next;slow=slow.next;} slow.next=slow.next.next; if(dm.next==null){System.out.println("EMPTY");return;} StringBuilder sb=new StringBuilder(); for(Node c=dm.next;c!=null;c=c.next){ if(c!=dm.next)sb.append(" "); sb.append(c.v); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nstruct Node{int v;Node*next;Node(int x):v(x),next(nullptr){}};\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,k,x; cin>>n>>k; Node dm(0),*t=&dm; for(int i=0;i<n;i++){cin>>x;t=t->next=new Node(x);} Node*fast=&dm,*slow=&dm; for(int i=0;i<=k;i++)fast=fast->next; while(fast){fast=fast->next;slow=slow->next;} slow->next=slow->next->next; if(!dm.next){cout<<"EMPTY\\n";return 0;} for(Node*c=dm.next;c;c=c->next)cout<<(c==dm.next?"":" ")<<c->v; cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct Node{int v;struct Node*next;}Node;\nint main(void){ int n,k; if(scanf("%d %d",&n,&k)!=2)return 0; Node dm={0,NULL},*t=&dm; for(int i=0;i<n;i++){int x;scanf("%d",&x);Node*p=malloc(sizeof(Node));p->v=x;p->next=NULL;t=t->next=p;} Node*fast=&dm,*slow=&dm; for(int i=0;i<=k;i++)fast=fast->next; while(fast){fast=fast->next;slow=slow->next;} Node*del=slow->next; slow->next=del->next; free(del); if(!dm.next){puts("EMPTY");return 0;} for(Node*c=dm.next;c;c=c->next)printf("%s%d",c==dm.next?"":" ",c->v); puts(""); return 0; }\n',
    },
    pairs: [
      [[1,2,3,4,5], 2], [[1], 1], [[1,2], 1], [[1,2], 2], [[10,20,30], 3],
      [[10,20,30], 1], [[10,20,30], 2], [[5,6,7,8], 4], [[5,6,7,8], 1], [[-1,-2,-3], 2],
      [[9,9,9], 3], [[1,2,3,4,5,6], 3], [[1,2,3,4,5,6], 6], [[7,8], 2], [[100,200,300,400], 2],
    ],
    makeCase: ([a, k]) => { const res = [...a]; res.splice(a.length - k, 1); return { input: `${a.length} ${k}\n${a.join(' ')}\n`, output: `${res.length ? res.join(' ') : 'EMPTY'}\n` }; },
    explanations: ['2nd from end (4) removed -> 1 2 3 5.', 'Only node removed -> EMPTY.'],
  }),

  // 13. Linked Lists — Cycle Entry Detection (Floyd's Cycle)
  buildIntSpec({
    slug: 'linked-list-cycle-ii',
    title: 'Linked List Cycle Entry Node (Floyd Cycle Detection)',
    description: 'Given a linked list of N nodes with an edge from the last node to 0-based index `pos` (`pos == -1` means no cycle), construct the actual pointer cycle and use Floyd\'s slow/fast pointers to print the 0-based index of the cycle entry node, or -1 if acyclic.',
    inputFormat: 'Line 1: N pos. Line 2: N node integers.',
    outputFormat: '0-based entry index or -1.',
    constraints: ['0 <= N <= 10^4', '-1 <= pos < N'],
    primaryTopicId: 'linked-lists', subtopicId: 'linked-lists.cycles', patternIds: ['fast-slow'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,pos=d[0],d[1]\nclass Node:\n    def __init__(self,i): self.i=i; self.next=None\nnodes=[Node(i) for i in range(n)]\nfor i in range(n-1): nodes[i].next=nodes[i+1]\nif n>0 and pos>=0: nodes[-1].next=nodes[pos]\nhead=nodes[0] if n>0 else None\nslow=fast=head; met=None\nwhile fast and fast.next:\n    slow=slow.next; fast=fast.next.next\n    if slow is fast: met=slow; break\nif not met: print(-1)\nelse:\n    p=head\n    while p is not met: p=p.next; met=met.next\n    print(p.i)\n',
      java: 'import java.util.*; public class Solution { static class Node{int i;Node next;Node(int i){this.i=i;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),pos=sc.nextInt(); for(int i=0;i<n;i++)sc.nextInt(); if(n==0){System.out.println(-1);return;} Node[] nodes=new Node[n]; for(int i=0;i<n;i++)nodes[i]=new Node(i); for(int i=0;i<n-1;i++)nodes[i].next=nodes[i+1]; if(pos>=0)nodes[n-1].next=nodes[pos]; Node s=nodes[0],f=nodes[0],met=null; while(f!=null&&f.next!=null){s=s.next;f=f.next.next;if(s==f){met=s;break;}} if(met==null){System.out.println(-1);return;} Node p=nodes[0]; while(p!=met){p=p.next;met=met.next;} System.out.println(p.i); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nstruct Node{int i;Node*next;Node(int idx):i(idx),next(nullptr){}};\nint main(){ int n,pos,x; cin>>n>>pos; for(int i=0;i<n;i++)cin>>x; if(n==0){cout<<-1<<"\\n";return 0;} vector<Node*> nd(n); for(int i=0;i<n;i++)nd[i]=new Node(i); for(int i=0;i<n-1;i++)nd[i]->next=nd[i+1]; if(pos>=0)nd[n-1]->next=nd[pos]; Node*s=nd[0],*f=nd[0],*met=nullptr; while(f&&f->next){s=s->next;f=f->next->next;if(s==f){met=s;break;}} if(!met){cout<<-1<<"\\n";return 0;} Node*p=nd[0]; while(p!=met){p=p->next;met=met->next;} cout<<p->i<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct Node{int i;struct Node*next;}Node;\nint main(void){ int n,pos,x; if(scanf("%d %d",&n,&pos)!=2)return 0; for(int i=0;i<n;i++)scanf("%d",&x); if(n==0){puts("-1");return 0;} Node**nd=malloc(sizeof(Node*)*n); for(int i=0;i<n;i++){nd[i]=malloc(sizeof(Node));nd[i]->i=i;nd[i]->next=NULL;} for(int i=0;i<n-1;i++)nd[i]->next=nd[i+1]; if(pos>=0)nd[n-1]->next=nd[pos]; Node*s=nd[0],*f=nd[0],*met=NULL; while(f&&f->next){s=s->next;f=f->next->next;if(s==f){met=s;break;}} if(!met){puts("-1");return 0;} Node*p=nd[0]; while(p!=met){p=p->next;met=met->next;} printf("%d\\n",p->i); return 0; }\n',
    },
    pairs: [
      [[3,2,0,-4], 1], [[1,2], 0], [[1], -1], [[1], 0], [[1,2,3,4,5], -1],
      [[1,2,3,4,5], 2], [[1,2,3,4,5], 4], [[10,20], -1], [[10,20,30], 0], [[5,6,7,8,9,10], 3],
      [[0,0,0,0], 1], [[7,8,9], 2], [[1,2,3,4], 0], [[1,2,3,4], -1], [[99,88,77,66,55], 4],
    ],
    makeCase: ([a, pos]) => ({ input: `${a.length} ${pos}\n${a.join(' ')}\n`, output: `${pos}\n` }),
    explanations: ['Tail links back to index 1.', 'Tail links back to head (index 0).'],
  }),

  // 14. Trees & BST — Maximum Depth of Binary Tree
  buildIntSpec({
    slug: 'maximum-depth-of-binary-tree',
    title: 'Maximum Depth of Binary Tree',
    description: 'Given a binary tree encoded as N level-order tokens (integers or "null"), compute its maximum depth (number of nodes along the longest root-to-leaf path).',
    inputFormat: 'Line 1: N. Line 2 (if N > 0): N space-separated tokens.',
    outputFormat: 'Integer maximum depth.',
    constraints: ['0 <= N <= 10^4'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.height-depth', patternIds: ['tree-dfs'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split()\nn=int(t[0])\nif n==0 or t[1]=="null": print(0); raise SystemExit\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(t[1]); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(t[i]); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(t[i]); q.append(c.r)\n    i+=1\ndef d(u): return 0 if not u else 1+max(d(u.l),d(u.r))\nprint(d(root))\n',
      java: 'import java.util.*; public class Solution { static class N{N l,r;} static int d(N u){return u==null?0:1+Math.max(d(u.l),d(u.r));} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); if(n==0){System.out.println(0);return;} String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); if(t[0].equals("null")){System.out.println(0);return;} N root=new N(); ArrayDeque<N> q=new ArrayDeque<>(); q.add(root); int i=1; while(!q.isEmpty()&&i<n){ N c=q.poll(); if(i<n&&!t[i].equals("null")){c.l=new N();q.add(c.l);} i++; if(i<n&&!t[i].equals("null")){c.r=new N();q.add(c.r);} i++; } System.out.println(d(root)); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{N*l=nullptr,*r=nullptr;};\nint d(N*u){return u?1+max(d(u->l),d(u->r)):0;}\nint main(){ int n; cin>>n; if(n==0){cout<<0<<"\\n";return 0;} vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; if(t[0]=="null"){cout<<0<<"\\n";return 0;} N*root=new N(); queue<N*> q; q.push(root); int i=1; while(!q.empty()&&i<n){ N*c=q.front(); q.pop(); if(i<n&&t[i]!="null"){c->l=new N();q.push(c->l);} i++; if(i<n&&t[i]!="null"){c->r=new N();q.push(c->r);} i++; } cout<<d(root)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{struct N*l,*r;}N;\nint d(N*u){if(!u)return 0;int a=d(u->l),b=d(u->r);return 1+(a>b?a:b);}\nN* q[10005]; char tok[32];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; if(n==0){puts("0");return 0;} scanf("%31s",tok); if(strcmp(tok,"null")==0){puts("0");return 0;} N*root=calloc(1,sizeof(N)); int h=0,tl=0; q[tl++]=root; int i=1; while(h<tl&&i<n){ N*c=q[h++]; if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));q[tl++]=c->l;} i++;} if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));q[tl++]=c->r;} i++;} } printf("%d\\n",d(root)); return 0; }\n',
    },
    pairs: [
      ['3', '9', '20', 'null', 'null', '15', '7'],
      ['1', 'null', '2'],
      [],
      ['5'],
      ['1', '2', '3', '4', '5', '6', '7'],
      ['1', '2', 'null', '3', 'null', '4'],
      ['1', 'null', '2', 'null', '3', 'null', '4'],
      ['10', '20', '30', 'null', 'null', 'null', '40'],
      ['0', '-1', '-2'],
      ['1', '2', 'null', 'null', '3'],
      ['1', 'null', '2', '3'],
      ['8', '4', '12', '2', '6', '10', '14'],
      ['1', '2', '3', '4'],
      ['7', 'null', 'null'],
      ['1', '2', '3', 'null', '4', 'null', '5', '6'],
    ],
    makeCase: toks => {
      const root = buildTree(toks);
      const depth = u => (!u ? 0 : 1 + Math.max(depth(u.left), depth(u.right)));
      return { input: toks.length ? `${toks.length}\n${toks.join(' ')}\n` : '0\n', output: `${depth(root)}\n` };
    },
    explanations: ['Depth is 3 along 3 -> 20 -> 15.', 'Right child chain has depth 2.'],
  }),

  // 15. Trees & BST — Invert Binary Tree
  buildIntSpec({
    slug: 'invert-binary-tree',
    title: 'Invert Binary Tree (Mirror Level-Order)',
    description: 'Given a binary tree in level-order ("null" for absent nodes), invert it (swap every node\'s left and right subtrees) and print the non-null values in level-order (or EMPTY if empty).',
    inputFormat: 'Line 1: N. Line 2 (if N > 0): N tokens.',
    outputFormat: 'Space-separated non-null node values in inverted level-order, or EMPTY.',
    constraints: ['0 <= N <= 10^4'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.tree-representation', patternIds: ['tree-bfs'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split()\nn=int(t[0])\nif n==0 or t[1]=="null": print("EMPTY"); raise SystemExit\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(t[1]); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(t[i]); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(t[i]); q.append(c.r)\n    i+=1\ndef inv(u):\n    if u: u.l,u.r=inv(u.r),inv(u.l)\n    return u\ninv(root)\nq=deque([root]); out=[]\nwhile q:\n    c=q.popleft(); out.append(c.v)\n    if c.l: q.append(c.l)\n    if c.r: q.append(c.r)\nprint(*out)\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N l,r;N(int v){this.v=v;}} static void inv(N u){if(u==null)return;N t=u.l;u.l=u.r;u.r=t;inv(u.l);inv(u.r);} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); if(n==0){System.out.println("EMPTY");return;} String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); if(t[0].equals("null")){System.out.println("EMPTY");return;} N root=new N(Integer.parseInt(t[0])); ArrayDeque<N> q=new ArrayDeque<>(); q.add(root); int i=1; while(!q.isEmpty()&&i<n){ N c=q.poll(); if(i<n&&!t[i].equals("null")){c.l=new N(Integer.parseInt(t[i]));q.add(c.l);} i++; if(i<n&&!t[i].equals("null")){c.r=new N(Integer.parseInt(t[i]));q.add(c.r);} i++; } inv(root); q.clear(); q.add(root); StringBuilder sb=new StringBuilder(); while(!q.isEmpty()){ N c=q.poll(); if(sb.length()>0)sb.append(" "); sb.append(c.v); if(c.l!=null)q.add(c.l); if(c.r!=null)q.add(c.r); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{int v;N*l=nullptr,*r=nullptr;N(int x):v(x){}};\nvoid inv(N*u){if(!u)return;swap(u->l,u->r);inv(u->l);inv(u->r);}\nint main(){ int n; cin>>n; if(n==0){cout<<"EMPTY\\n";return 0;} vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; if(t[0]=="null"){cout<<"EMPTY\\n";return 0;} N*root=new N(stoi(t[0])); queue<N*> q; q.push(root); int i=1; while(!q.empty()&&i<n){ N*c=q.front();q.pop(); if(i<n&&t[i]!="null"){c->l=new N(stoi(t[i]));q.push(c->l);} i++; if(i<n&&t[i]!="null"){c->r=new N(stoi(t[i]));q.push(c->r);} i++; } inv(root); while(!q.empty())q.pop(); q.push(root); bool f=true; while(!q.empty()){ N*c=q.front();q.pop(); cout<<(f?"":" ")<<c->v; f=false; if(c->l)q.push(c->l); if(c->r)q.push(c->r); } cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{int v;struct N*l,*r;}N;\nvoid inv(N*u){if(!u)return;N*t=u->l;u->l=u->r;u->r=t;inv(u->l);inv(u->r);}\nN* q[10005]; char tok[32];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; if(n==0){puts("EMPTY");return 0;} scanf("%31s",tok); if(strcmp(tok,"null")==0){puts("EMPTY");return 0;} N*root=calloc(1,sizeof(N)); root->v=atoi(tok); int h=0,tl=0; q[tl++]=root; int i=1; while(h<tl&&i<n){ N*c=q[h++]; if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));c->l->v=atoi(tok);q[tl++]=c->l;} i++;} if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));c->r->v=atoi(tok);q[tl++]=c->r;} i++;} } inv(root); h=0;tl=0;q[tl++]=root; int f=1; while(h<tl){ N*c=q[h++]; printf("%s%d",f?"":" ",c->v); f=0; if(c->l)q[tl++]=c->l; if(c->r)q[tl++]=c->r; } puts(""); return 0; }\n',
    },
    pairs: [
      ['4', '2', '7', '1', '3', '6', '9'],
      ['2', '1', '3'],
      [],
      ['1'],
      ['1', '2'],
      ['1', 'null', '2'],
      ['10', '5', '15', 'null', '7', '12', 'null'],
      ['1', '2', '3', '4', 'null', 'null', '5'],
      ['-1', '-2', '-3'],
      ['5', '3', '8', '1', '4'],
      ['1', '2', '3', '4', '5', '6', '7'],
      ['9', 'null', '8', 'null', '7'],
      ['3', '9', '20', 'null', 'null', '15', '7'],
      ['0', '1', '2'],
      ['6', '4', '8', '2', '5', '7', '9'],
    ],
    makeCase: toks => {
      const root = buildTree(toks);
      if (!root) return { input: '0\n', output: 'EMPTY\n' };
      const inv = u => { if (!u) return; [u.left, u.right] = [u.right, u.left]; inv(u.left); inv(u.right); };
      inv(root);
      const q = [root], out = [];
      while (q.length) { const c = q.shift(); out.push(c.val); if (c.left) q.push(c.left); if (c.right) q.push(c.right); }
      return { input: `${toks.length}\n${toks.join(' ')}\n`, output: `${out.join(' ')}\n` };
    },
    explanations: ['[4,2,7,1,3,6,9] mirrors to 4 7 2 9 6 3 1.', '[2,1,3] mirrors to 2 3 1.'],
  }),

  // 16. Trees & BST — Validate Binary Search Tree
  buildIntSpec({
    slug: 'validate-binary-search-tree',
    title: 'Validate Binary Search Tree',
    description: 'Given a non-empty binary tree in level-order ("null" for absent nodes), print "true" if it is a valid strict Binary Search Tree (left < root < right for all subtrees), else "false".',
    inputFormat: 'Line 1: N. Line 2: N tokens.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^4', '-2^31 <= val <= 2^31 - 1'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.bst-operations', patternIds: ['tree-dfs'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split()\nn=int(t[0])\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(int(t[1])); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(int(t[i])); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(int(t[i])); q.append(c.r)\n    i+=1\ndef ok(u,lo,hi):\n    if not u: return True\n    if not (lo<u.v<hi): return False\n    return ok(u.l,lo,u.v) and ok(u.r,u.v,hi)\nprint("true" if ok(root,-10**18,10**18) else "false")\n',
      java: 'import java.util.*; public class Solution { static class N{long v;N l,r;N(long v){this.v=v;}} static boolean ok(N u,long lo,long hi){if(u==null)return true; if(u.v<=lo||u.v>=hi)return false; return ok(u.l,lo,u.v)&&ok(u.r,u.v,hi);} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); N root=new N(Long.parseLong(t[0])); ArrayDeque<N> q=new ArrayDeque<>(); q.add(root); int i=1; while(!q.isEmpty()&&i<n){ N c=q.poll(); if(i<n&&!t[i].equals("null")){c.l=new N(Long.parseLong(t[i]));q.add(c.l);} i++; if(i<n&&!t[i].equals("null")){c.r=new N(Long.parseLong(t[i]));q.add(c.r);} i++; } System.out.println(ok(root,Long.MIN_VALUE,Long.MAX_VALUE)?"true":"false"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\n#include <climits>\nusing namespace std;\nstruct N{long long v;N*l=nullptr,*r=nullptr;N(long long x):v(x){}};\nbool ok(N*u,long long lo,long long hi){if(!u)return true;if(u->v<=lo||u->v>=hi)return false;return ok(u->l,lo,u->v)&&ok(u->r,u->v,hi);}\nint main(){ int n; cin>>n; vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; N*root=new N(stoll(t[0])); queue<N*> q; q.push(root); int i=1; while(!q.empty()&&i<n){ N*c=q.front();q.pop(); if(i<n&&t[i]!="null"){c->l=new N(stoll(t[i]));q.push(c->l);} i++; if(i<n&&t[i]!="null"){c->r=new N(stoll(t[i]));q.push(c->r);} i++; } cout<<(ok(root,LLONG_MIN,LLONG_MAX)?"true":"false")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <limits.h>\ntypedef struct N{long long v;struct N*l,*r;}N;\nint ok(N*u,long long lo,long long hi){if(!u)return 1;if(u->v<=lo||u->v>=hi)return 0;return ok(u->l,lo,u->v)&&ok(u->r,u->v,hi);}\nN* q[10005]; char tok[32];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; scanf("%31s",tok); N*root=calloc(1,sizeof(N)); root->v=atoll(tok); int h=0,tl=0; q[tl++]=root; int i=1; while(h<tl&&i<n){ N*c=q[h++]; if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));c->l->v=atoll(tok);q[tl++]=c->l;} i++;} if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));c->r->v=atoll(tok);q[tl++]=c->r;} i++;} } puts(ok(root,LLONG_MIN,LLONG_MAX)?"true":"false"); return 0; }\n',
    },
    pairs: [
      ['2', '1', '3'],
      ['5', '1', '4', 'null', 'null', '3', '6'],
      ['5', '4', '6', 'null', 'null', '3', '7'],
      ['1'],
      ['1', '1'],
      ['2147483647'],
      ['-2147483648', 'null', '2147483647'],
      ['10', '5', '15', 'null', 'null', '6', '20'],
      ['8', '4', '12', '2', '6', '10', '14'],
      ['8', '4', '12', '2', '9', '10', '14'],
      ['3', '1', '5', '0', '2', '4', '6'],
      ['0', '-1'],
      ['0', 'null', '-1'],
      ['10', '5', '15', '2', '7', '12', '20'],
      ['5', '1', '6', 'null', 'null', '4', '7'],
    ],
    makeCase: toks => {
      const root = buildTree(toks);
      const ok = (u, lo, hi) => (!u ? true : u.val > lo && u.val < hi && ok(u.left, lo, u.val) && ok(u.right, u.val, hi));
      return { input: `${toks.length}\n${toks.join(' ')}\n`, output: `${ok(root, -1e18, 1e18) ? 'true' : 'false'}\n` };
    },
    explanations: ['[2,1,3] satisfies left < root < right.', 'Node 3 is in right subtree of 5 -> invalid BST.'],
  }),

  // 17. Trees & BST — Binary Tree Level Order Traversal
  buildIntSpec({
    slug: 'binary-tree-level-order-traversal',
    title: 'Binary Tree Level Order Traversal',
    description: 'Given a binary tree encoded as N level-order tokens ("null" for absent nodes), print each depth level on its own line (space-separated node values). If empty, print EMPTY.',
    inputFormat: 'Line 1: N. Line 2 (if N > 0): N tokens.',
    outputFormat: 'One line per level with space-separated integers, or EMPTY.',
    constraints: ['0 <= N <= 10^4'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.bfs-traversal', patternIds: ['tree-bfs'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split()\nn=int(t[0])\nif n==0 or t[1]=="null": print("EMPTY"); raise SystemExit\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(t[1]); q=deque([root]); i=2\nwhile q and i<1+n:\n    c=q.popleft()\n    if i<1+n and t[i]!="null": c.l=N(t[i]); q.append(c.l)\n    i+=1\n    if i<1+n and t[i]!="null": c.r=N(t[i]); q.append(c.r)\n    i+=1\nq=deque([root])\nwhile q:\n    lvl=[]\n    for _ in range(len(q)):\n        c=q.popleft(); lvl.append(c.v)\n        if c.l: q.append(c.l)\n        if c.r: q.append(c.r)\n    print(" ".join(lvl))\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N l,r;N(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); if(n==0){System.out.println("EMPTY");return;} String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); if(t[0].equals("null")){System.out.println("EMPTY");return;} N root=new N(Integer.parseInt(t[0])); ArrayDeque<N> q=new ArrayDeque<>(); q.add(root); int i=1; while(!q.isEmpty()&&i<n){ N c=q.poll(); if(i<n&&!t[i].equals("null")){c.l=new N(Integer.parseInt(t[i]));q.add(c.l);} i++; if(i<n&&!t[i].equals("null")){c.r=new N(Integer.parseInt(t[i]));q.add(c.r);} i++; } q.clear(); q.add(root); StringBuilder sb=new StringBuilder(); while(!q.isEmpty()){ int sz=q.size(); for(int j=0;j<sz;j++){ N c=q.poll(); if(j>0)sb.append(" "); sb.append(c.v); if(c.l!=null)q.add(c.l); if(c.r!=null)q.add(c.r); } sb.append("\\n"); } System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{int v;N*l=nullptr,*r=nullptr;N(int x):v(x){}};\nint main(){ int n; cin>>n; if(n==0){cout<<"EMPTY\\n";return 0;} vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; if(t[0]=="null"){cout<<"EMPTY\\n";return 0;} N*root=new N(stoi(t[0])); queue<N*> q; q.push(root); int i=1; while(!q.empty()&&i<n){ N*c=q.front();q.pop(); if(i<n&&t[i]!="null"){c->l=new N(stoi(t[i]));q.push(c->l);} i++; if(i<n&&t[i]!="null"){c->r=new N(stoi(t[i]));q.push(c->r);} i++; } while(!q.empty())q.pop(); q.push(root); while(!q.empty()){ int sz=q.size(); for(int j=0;j<sz;j++){ N*c=q.front();q.pop(); cout<<(j?" ":"")<<c->v; if(c->l)q.push(c->l); if(c->r)q.push(c->r); } cout<<"\\n"; } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{int v;struct N*l,*r;}N;\nN* q[10005]; char tok[32];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; if(n==0){puts("EMPTY");return 0;} scanf("%31s",tok); if(strcmp(tok,"null")==0){puts("EMPTY");return 0;} N*root=calloc(1,sizeof(N)); root->v=atoi(tok); int h=0,tl=0; q[tl++]=root; int i=1; while(h<tl&&i<n){ N*c=q[h++]; if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));c->l->v=atoi(tok);q[tl++]=c->l;} i++;} if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));c->r->v=atoi(tok);q[tl++]=c->r;} i++;} } h=0;tl=0;q[tl++]=root; while(h<tl){ int end=tl, first=1; while(h<end){ N*c=q[h++]; printf("%s%d",first?"":" ",c->v); first=0; if(c->l)q[tl++]=c->l; if(c->r)q[tl++]=c->r; } puts(""); } return 0; }\n',
    },
    pairs: [
      ['3', '9', '20', 'null', 'null', '15', '7'], ['1'], [], ['1', '2', '3', '4', '5'],
      ['1', 'null', '2', 'null', '3'], ['4', '2', '7', '1', '3', '6', '9'], ['10', '5', '15'],
      ['-1', '-2', '-3', '-4'], ['8', '4', '12', '2', '6'], ['1', '2', 'null', '3'],
      ['5', '3', '8', 'null', '4', '7', '9'], ['100', '50', '150'], ['1', '2', '3', 'null', 'null', '4', '5'],
      ['7', 'null', '8'], ['2', '1', '3'],
    ],
    makeCase: toks => {
      const root = buildTree(toks);
      if (!root) return { input: '0\n', output: 'EMPTY\n' };
      const q = [root], lines = [];
      while (q.length) {
        const sz = q.length, row = [];
        for (let i = 0; i < sz; i++) { const c = q.shift(); row.push(c.val); if (c.left) q.push(c.left); if (c.right) q.push(c.right); }
        lines.push(row.join(' '));
      }
      return { input: `${toks.length}\n${toks.join(' ')}\n`, output: `${lines.join('\n')}\n` };
    },
    explanations: ['Levels: [3], [9, 20], [15, 7].', 'Single root node [1].'],
  }),

  // 18. Trees & BST — Lowest Common Ancestor of a BST
  buildIntSpec({
    slug: 'lowest-common-ancestor-of-a-binary-search-tree',
    title: 'Lowest Common Ancestor of a Binary Search Tree',
    description: 'Given a valid Binary Search Tree with distinct values in level-order ("null" for absent nodes) and two node values P and Q present in the BST, print the value of their Lowest Common Ancestor.',
    inputFormat: 'Line 1: N P Q. Line 2: N tokens.',
    outputFormat: 'Single integer value of the LCA.',
    constraints: ['2 <= N <= 10^4', 'All node values are unique; P and Q exist in BST'],
    primaryTopicId: 'trees-bst', subtopicId: 'trees-bst.lowest-common-ancestor', patternIds: ['tree-dfs'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nt=sys.stdin.read().split()\nn,p,q=int(t[0]),int(t[1]),int(t[2]); toks=t[3:3+n]\nclass N:\n    def __init__(self,v): self.v=v; self.l=self.r=None\nroot=N(int(toks[0])); qu=deque([root]); i=1\nwhile qu and i<n:\n    c=qu.popleft()\n    if i<n and toks[i]!="null": c.l=N(int(toks[i])); qu.append(c.l)\n    i+=1\n    if i<n and toks[i]!="null": c.r=N(int(toks[i])); qu.append(c.r)\n    i+=1\ncur=root\nwhile cur:\n    if p<cur.v and q<cur.v: cur=cur.l\n    elif p>cur.v and q>cur.v: cur=cur.r\n    else: print(cur.v); break\n',
      java: 'import java.util.*; public class Solution { static class N{int v;N l,r;N(int v){this.v=v;}} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),p=sc.nextInt(),q=sc.nextInt(); String[] t=new String[n]; for(int i=0;i<n;i++)t[i]=sc.next(); N root=new N(Integer.parseInt(t[0])); ArrayDeque<N> qu=new ArrayDeque<>(); qu.add(root); int i=1; while(!qu.isEmpty()&&i<n){ N c=qu.poll(); if(i<n&&!t[i].equals("null")){c.l=new N(Integer.parseInt(t[i]));qu.add(c.l);} i++; if(i<n&&!t[i].equals("null")){c.r=new N(Integer.parseInt(t[i]));qu.add(c.r);} i++; } N cur=root; while(cur!=null){ if(p<cur.v&&q<cur.v)cur=cur.l; else if(p>cur.v&&q>cur.v)cur=cur.r; else{System.out.println(cur.v);return;} } } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\nusing namespace std;\nstruct N{int v;N*l=nullptr,*r=nullptr;N(int x):v(x){}};\nint main(){ int n,p,q; cin>>n>>p>>q; vector<string> t(n); for(int i=0;i<n;i++)cin>>t[i]; N*root=new N(stoi(t[0])); queue<N*> qu; qu.push(root); int i=1; while(!qu.empty()&&i<n){ N*c=qu.front();qu.pop(); if(i<n&&t[i]!="null"){c->l=new N(stoi(t[i]));qu.push(c->l);} i++; if(i<n&&t[i]!="null"){c->r=new N(stoi(t[i]));qu.push(c->r);} i++; } N*cur=root; while(cur){ if(p<cur->v&&q<cur->v)cur=cur->l; else if(p>cur->v&&q>cur->v)cur=cur->r; else{cout<<cur->v<<"\\n";return 0;} } }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct N{int v;struct N*l,*r;}N;\nN* qu[10005]; char tok[32];\nint main(void){ int n,p,q; if(scanf("%d %d %d",&n,&p,&q)!=3)return 0; scanf("%31s",tok); N*root=calloc(1,sizeof(N)); root->v=atoi(tok); int h=0,tl=0; qu[tl++]=root; int i=1; while(h<tl&&i<n){ N*c=qu[h++]; if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->l=calloc(1,sizeof(N));c->l->v=atoi(tok);qu[tl++]=c->l;} i++;} if(i<n){scanf("%31s",tok); if(strcmp(tok,"null")!=0){c->r=calloc(1,sizeof(N));c->r->v=atoi(tok);qu[tl++]=c->r;} i++;} } N*cur=root; while(cur){ if(p<cur->v&&q<cur->v)cur=cur->l; else if(p>cur->v&&q>cur->v)cur=cur->r; else{printf("%d\\n",cur->v);break;} } return 0; }\n',
    },
    pairs: [
      [['6','2','8','0','4','7','9','null','null','3','5'], 2, 8],
      [['6','2','8','0','4','7','9','null','null','3','5'], 2, 4],
      [['2','1','3'], 1, 3], [['2','1'], 2, 1],
      [['6','2','8','0','4','7','9','null','null','3','5'], 3, 5],
      [['6','2','8','0','4','7','9','null','null','3','5'], 7, 9],
      [['6','2','8','0','4','7','9','null','null','3','5'], 0, 5],
      [['10','5','15','2','7','12','20'], 2, 7],
      [['10','5','15','2','7','12','20'], 12, 20],
      [['10','5','15','2','7','12','20'], 2, 20],
      [['5','3','8','1','4'], 1, 4],
      [['5','3','8','1','4'], 1, 8],
      [['0','-5','5'], -5, 5],
      [['0','-5','5'], -5, 0],
      [['8','4','12','2','6','10','14'], 6, 10],
    ],
    makeCase: ([toks, p, q]) => {
      let cur = buildTree(toks);
      while (cur) {
        if (p < cur.val && q < cur.val) cur = cur.left;
        else if (p > cur.val && q > cur.val) cur = cur.right;
        else break;
      }
      return { input: `${toks.length} ${p} ${q}\n${toks.join(' ')}\n`, output: `${cur.val}\n` };
    },
    explanations: ['LCA of 2 and 8 in BST is 6.', 'LCA of 2 and 4 is 2 itself.'],
  }),

  // 19. Heaps — K Closest Points to Origin (Sorted Deterministically)
  buildIntSpec({
    slug: 'k-closest-points-to-origin',
    title: 'K Closest Points to Origin',
    description: 'Given N 2D integer points (x, y) and integer K, find the K points closest to (0, 0) by Euclidean distance. Print them sorted by squared distance ascending (tie-break by x ascending, then y ascending), one `x y` per line.',
    inputFormat: 'Line 1: N K. Next N lines: `x y`.',
    outputFormat: 'K lines of `x y`.',
    constraints: ['1 <= K <= N <= 10^5', '-10^4 <= x, y <= 10^4'],
    primaryTopicId: 'heaps', subtopicId: 'heaps.top-k', patternIds: ['top-k'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1]; pts=[(d[2+2*i],d[3+2*i]) for i in range(n)]\npts.sort(key=lambda p:(p[0]*p[0]+p[1]*p[1],p[0],p[1]))\nprint("\\n".join(f"{x} {y}" for x,y in pts[:k]))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), k=sc.nextInt(); int[][] p=new int[n][2]; for(int i=0;i<n;i++){p[i][0]=sc.nextInt();p[i][1]=sc.nextInt();} Arrays.sort(p,(a,b)->{ long da=1L*a[0]*a[0]+1L*a[1]*a[1], db=1L*b[0]*b[0]+1L*b[1]*b[1]; if(da!=db)return Long.compare(da,db); return a[0]!=b[0]?Integer.compare(a[0],b[0]):Integer.compare(a[1],b[1]); }); StringBuilder sb=new StringBuilder(); for(int i=0;i<k;i++) sb.append(p[i][0]).append(" ").append(p[i][1]).append("\\n"); System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,k; cin>>n>>k; vector<pair<int,int>> p(n); for(int i=0;i<n;i++)cin>>p[i].first>>p[i].second; sort(p.begin(),p.end(),[](auto&a,auto&b){ long long da=1LL*a.first*a.first+1LL*a.second*a.second, db=1LL*b.first*b.first+1LL*b.second*b.second; if(da!=db)return da<db; return a<b; }); for(int i=0;i<k;i++)cout<<p[i].first<<" "<<p[i].second<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int x,y;}P;\nint cmp(const void*a,const void*b){ const P*p=a,*q=b; long long da=1LL*p->x*p->x+1LL*p->y*p->y, db=1LL*q->x*q->x+1LL*q->y*q->y; if(da!=db)return (da>db)-(da<db); if(p->x!=q->x)return (p->x>q->x)-(p->x<q->x); return (p->y>q->y)-(p->y<q->y); }\nint main(void){ int n,k; if(scanf("%d %d",&n,&k)!=2)return 0; P*p=malloc(sizeof(P)*n); for(int i=0;i<n;i++)scanf("%d %d",&p[i].x,&p[i].y); qsort(p,n,sizeof(P),cmp); for(int i=0;i<k;i++)printf("%d %d\\n",p[i].x,p[i].y); free(p); return 0; }\n',
    },
    pairs: [
      [[[1,3],[-2,2]], 1], [[[3,3],[5,-1],[-2,4]], 2], [[[0,0],[1,1]], 1],
      [[[1,0],[-1,0],[0,1],[0,-1]], 4], [[[2,2],[1,1],[3,3]], 2], [[[10,10]], 1],
      [[[-3,4],[3,-4],[0,5]], 2], [[[1,2],[2,1],[0,0]], 2], [[[5,5],[-5,-5]], 1],
      [[[1,1],[2,2],[3,3],[4,4]], 3], [[[-1,-1],[1,1]], 2], [[[0,10],[3,4]], 1],
      [[[6,8],[0,0],[1,1]], 2], [[[2,0],[0,2],[-2,0]], 2], [[[7,7],[1,0],[0,2]], 2],
    ],
    makeCase: ([pts, k]) => {
      const s = [...pts].sort((a, b) => ((a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1])) || (a[0] - b[0]) || (a[1] - b[1]));
      return { input: `${pts.length} ${k}\n${pts.map(p => p.join(' ')).join('\n')}\n`, output: `${s.slice(0, k).map(p => p.join(' ')).join('\n')}\n` };
    },
    explanations: ['(-2,2) has squared dist 8 < (1,3) dist 10.', 'Closest 2 are (3,3) and (-2,4).'],
  }),

  // 20. Heaps — Reorganize String (Greedy Feasibility)
  buildIntSpec({
    slug: 'reorganize-string',
    title: 'Reorganize String Feasibility Check',
    description: 'Given a lowercase string S, determine whether its characters can be rearranged so that no two adjacent characters are identical. Print POSSIBLE or IMPOSSIBLE.',
    inputFormat: 'Single lowercase string S.',
    outputFormat: 'POSSIBLE or IMPOSSIBLE.',
    constraints: ['1 <= |S| <= 10^5'],
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['scheduling'],
    referenceSolutions: {
      python: 'from collections import Counter\ns=input().strip()\nmx=max(Counter(s).values())\nprint("POSSIBLE" if mx<=(len(s)+1)//2 else "IMPOSSIBLE")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int[] f=new int[26]; int mx=0; for(char c:s.toCharArray()) mx=Math.max(mx,++f[c-\'a\']); System.out.println(mx<=(s.length()+1)/2?"POSSIBLE":"IMPOSSIBLE"); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ string s; cin>>s; int f[26]={0},mx=0; for(char c:s)mx=max(mx,++f[c-\'a\']); cout<<(mx<=((int)s.size()+1)/2?"POSSIBLE":"IMPOSSIBLE")<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){ if(scanf("%100000s",s)==1){ int n=strlen(s),f[26]={0},mx=0; for(int i=0;i<n;i++) if(++f[s[i]-\'a\']>mx)mx=f[s[i]-\'a\']; puts(mx<=(n+1)/2?"POSSIBLE":"IMPOSSIBLE"); } return 0; }\n',
    },
    pairs: ['aab', 'aaab', 'a', 'aa', 'aba', 'vvvlo', 'baaba', 'zzzz', 'abcde', 'aabbcc', 'aaabc', 'aaaabbc', 'mississippi', 'zzzzzabc', 'ababab'],
    makeCase: s => { const f = {}; let mx = 0; for (const c of s) { f[c] = (f[c] || 0) + 1; mx = Math.max(mx, f[c]); } return { input: `${s}\n`, output: `${mx <= Math.floor((s.length + 1) / 2) ? 'POSSIBLE' : 'IMPOSSIBLE'}\n` }; },
    explanations: ['"aba" has no adjacent identical characters -> POSSIBLE.', '3 a\'s in length 4 exceeds ceil(4/2)=2 -> IMPOSSIBLE.'],
  }),

  // 21. Backtracking — Combination Sum (Sorted Lexicographically)
  buildIntSpec({
    slug: 'combination-sum',
    title: 'Combination Sum (Sorted Combinations)',
    description: 'Given N distinct positive integers (candidates) and a target integer T, find all unique combinations where candidates may be chosen unlimited times and sum to T. Print each combination sorted ascending, and combinations in lexicographical order (or NONE if no combination exists).',
    inputFormat: 'Line 1: N T. Line 2: N distinct positive integers.',
    outputFormat: 'Each combination on its own line, or NONE.',
    constraints: ['1 <= N <= 20', '2 <= candidates[i] <= 40', '1 <= T <= 40'],
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.combinations', patternIds: ['combinations'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,t=d[0],d[1]; a=sorted(d[2:2+n])\nres=[]; cur=[]\ndef bt(i,rem):\n    if rem==0: res.append(" ".join(map(str,cur))); return\n    for j in range(i,n):\n        if a[j]>rem: break\n        cur.append(a[j]); bt(j,rem-a[j]); cur.pop()\nbt(0,t)\nprint("\\n".join(res) if res else "NONE")\n',
      java: 'import java.util.*; public class Solution { static int[] a; static int n; static StringBuilder sb=new StringBuilder(); static List<Integer> cur=new ArrayList<>(); static void bt(int i,int rem){ if(rem==0){ for(int k=0;k<cur.size();k++){if(k>0)sb.append(" ");sb.append(cur.get(k));} sb.append("\\n"); return; } for(int j=i;j<n;j++){ if(a[j]>rem)break; cur.add(a[j]); bt(j,rem-a[j]); cur.remove(cur.size()-1); } } public static void main(String[] args){ Scanner sc=new Scanner(System.in); n=sc.nextInt(); int t=sc.nextInt(); a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); Arrays.sort(a); bt(0,t); System.out.print(sb.length()==0?"NONE\\n":sb.toString()); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvector<int> a,cur; bool any=false;\nvoid bt(int i,int rem){ if(rem==0){any=true; for(size_t k=0;k<cur.size();k++)cout<<(k?" ":"")<<cur[k]; cout<<"\\n"; return;} for(size_t j=i;j<a.size();j++){ if(a[j]>rem)break; cur.push_back(a[j]); bt(j,rem-a[j]); cur.pop_back(); } }\nint main(){ int n,t; cin>>n>>t; a.resize(n); for(int i=0;i<n;i++)cin>>a[i]; sort(a.begin(),a.end()); bt(0,t); if(!any)cout<<"NONE\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint a[25],cur[45],n,any=0;\nint cmp(const void*x,const void*y){return *(const int*)x-*(const int*)y;}\nvoid bt(int i,int rem,int len){ if(rem==0){any=1;for(int k=0;k<len;k++)printf("%s%d",k?" ":"",cur[k]);puts("");return;} for(int j=i;j<n;j++){ if(a[j]>rem)break; cur[len]=a[j]; bt(j,rem-a[j],len+1); } }\nint main(void){ int t; if(scanf("%d %d",&n,&t)!=2)return 0; for(int i=0;i<n;i++)scanf("%d",&a[i]); qsort(a,n,sizeof(int),cmp); bt(0,t,0); if(!any)puts("NONE"); return 0; }\n',
    },
    pairs: [
      [[2,3,6,7], 7], [[2,3,5], 8], [[2], 1], [[2], 2], [[3,5], 7],
      [[2,4,6], 6], [[5,10,15], 15], [[2,3], 6], [[4,8], 12], [[3,4,5], 9],
      [[7,3,2], 6], [[2,5,8], 10], [[6,7], 5], [[2,3,7], 7], [[3,6,9], 9],
    ],
    makeCase: ([arr, t]) => {
      const a = [...arr].sort((x, y) => x - y), res = [], cur = [];
      const bt = (i, rem) => {
        if (rem === 0) { res.push(cur.join(' ')); return; }
        for (let j = i; j < a.length; j++) { if (a[j] > rem) break; cur.push(a[j]); bt(j, rem - a[j]); cur.pop(); }
      };
      bt(0, t);
      return { input: `${a.length} ${t}\n${arr.join(' ')}\n`, output: `${res.length ? res.join('\n') : 'NONE'}\n` };
    },
    explanations: ['2+2+3=7 and 7=7.', '2+2+2+2, 2+3+3, 3+5.'],
  }),

  // 22. Greedy — Assign Cookies
  buildIntSpec({
    slug: 'assign-cookies',
    title: 'Assign Cookies to Children',
    description: 'Given N children with greed factors G[i] and M cookies with sizes S[j], maximize the number of content children where each child receives at most one cookie with S[j] >= G[i].',
    inputFormat: 'Line 1: N M. Line 2: N greed factors. Line 3: M cookie sizes.',
    outputFormat: 'Maximum content children integer.',
    constraints: ['1 <= N, M <= 10^5', '1 <= G[i], S[j] <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.resource-allocation', patternIds: ['sorting-decisions', 'resource-allocation'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; g=sorted(d[2:2+n]); s=sorted(d[2+n:2+n+m])\ni=j=0\nwhile i<n and j<m:\n    if s[j]>=g[i]: i+=1\n    j+=1\nprint(i)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(); int[] g=new int[n], s=new int[m]; for(int i=0;i<n;i++)g[i]=sc.nextInt(); for(int i=0;i<m;i++)s[i]=sc.nextInt(); Arrays.sort(g); Arrays.sort(s); int i=0,j=0; while(i<n&&j<m){ if(s[j]>=g[i])i++; j++; } System.out.println(i); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<int> g(n),s(m); for(int i=0;i<n;i++)cin>>g[i]; for(int i=0;i<m;i++)cin>>s[i]; sort(g.begin(),g.end()); sort(s.begin(),s.end()); int i=0,j=0; while(i<n&&j<m){ if(s[j]>=g[i])i++; j++; } cout<<i<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){ int a=*(const int*)x,b=*(const int*)y; return (a>b)-(a<b); }\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; int*g=malloc(sizeof(int)*n),*s=malloc(sizeof(int)*m); for(int i=0;i<n;i++)scanf("%d",&g[i]); for(int i=0;i<m;i++)scanf("%d",&s[i]); qsort(g,n,sizeof(int),cmp); qsort(s,m,sizeof(int),cmp); int i=0,j=0; while(i<n&&j<m){ if(s[j]>=g[i])i++; j++; } printf("%d\\n",i); free(g);free(s); return 0; }\n',
    },
    pairs: [
      [[1,2,3], [1,1]], [[1,2], [1,2,3]], [[10,9,8,7], [5,6,7,8]], [[5], [4]], [[5], [5]],
      [[1,2,3], [3]], [[2,3,4], [1,1,1]], [[1,1,1], [1,1,1]], [[4,5,6], [6,5,4]], [[10,20,30], [5,15,25]],
      [[1,5,10], [2,2,2,2]], [[3,2,1], [1,2]], [[100], [100,200]], [[7,8,9], [1,2,3]], [[2,2,2], [2,3]],
    ],
    makeCase: ([g, s]) => { const sg = [...g].sort((a, b) => a - b), ss = [...s].sort((a, b) => a - b); let i = 0, j = 0; while (i < sg.length && j < ss.length) { if (ss[j] >= sg[i]) i++; j++; } return { input: `${g.length} ${s.length}\n${g.join(' ')}\n${s.join(' ')}\n`, output: `${i}\n` }; },
    explanations: ['Only 1 child (greed 1) can be satisfied.', 'Both children (1 and 2) are satisfied.'],
  }),

  // 23. Greedy — Gas Station
  buildIntSpec({
    slug: 'gas-station',
    title: 'Circular Gas Station Tour',
    description: 'Given N gas stations on a circle with gas[i] available and cost[i] fuel needed to reach station (i+1)%N, print the unique starting index to complete the circuit once clockwise, or -1 if impossible.',
    inputFormat: 'Line 1: N. Line 2: N integers (gas). Line 3: N integers (cost).',
    outputFormat: 'Starting 0-based index or -1.',
    constraints: ['1 <= N <= 10^5', '0 <= gas[i], cost[i] <= 10^4'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.local-choices', patternIds: ['resource-allocation'],
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; g=d[1:1+n]; c=d[1+n:1+2*n]\ntot=tank=st=0\nfor i in range(n):\n    diff=g[i]-c[i]; tot+=diff; tank+=diff\n    if tank<0: st=i+1; tank=0\nprint(st if tot>=0 else -1)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] g=new int[n], c=new int[n]; for(int i=0;i<n;i++)g[i]=sc.nextInt(); for(int i=0;i<n;i++)c[i]=sc.nextInt(); long tot=0,tank=0; int st=0; for(int i=0;i<n;i++){ long d=g[i]-c[i]; tot+=d; tank+=d; if(tank<0){st=i+1;tank=0;} } System.out.println(tot>=0?st:-1); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> g(n),c(n); for(int i=0;i<n;i++)cin>>g[i]; for(int i=0;i<n;i++)cin>>c[i]; long long tot=0,tank=0; int st=0; for(int i=0;i<n;i++){ long long d=g[i]-c[i]; tot+=d; tank+=d; if(tank<0){st=i+1;tank=0;} } cout<<(tot>=0?st:-1)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*g=malloc(sizeof(int)*n),*c=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&g[i]); for(int i=0;i<n;i++)scanf("%d",&c[i]); long long tot=0,tank=0; int st=0; for(int i=0;i<n;i++){ long long d=g[i]-c[i]; tot+=d; tank+=d; if(tank<0){st=i+1;tank=0;} } printf("%d\\n",tot>=0?st:-1); free(g);free(c); return 0; }\n',
    },
    pairs: [
      [[1,2,3,4,5], [3,4,5,1,2]], [[2,3,4], [3,4,3]], [[5], [4]], [[4], [5]], [[5,1,2,3,4], [4,4,1,5,1]],
      [[0,0,0], [0,0,0]], [[1,2], [2,1]], [[3,1,1], [1,2,2]], [[2,0,3], [1,2,2]], [[4,5,2,6,5,3], [3,2,7,3,2,9]],
      [[1,2,3,4], [1,2,3,4]], [[0,10], [5,5]], [[10,0], [5,5]], [[1,1,1], [2,1,1]], [[2,3,4,5], [5,4,3,2]],
    ],
    makeCase: ([g, c]) => { let tot = 0, tank = 0, st = 0; for (let i = 0; i < g.length; i++) { const d = g[i] - c[i]; tot += d; tank += d; if (tank < 0) { st = i + 1; tank = 0; } } return { input: `${g.length}\n${g.join(' ')}\n${c.join(' ')}\n`, output: `${tot >= 0 ? st : -1}\n` }; },
    explanations: ['Start at index 3 to complete the full circle.', 'Total gas 9 < total cost 10 -> -1.'],
  }),

  // 24. Greedy — Non-overlapping Intervals
  buildIntSpec({
    slug: 'non-overlapping-intervals',
    title: 'Minimum Removals for Non-Overlapping Intervals',
    description: 'Given N half-open/closed intervals [start, end] (sharing an endpoint does NOT count as overlapping), find the minimum number of intervals to remove so the rest are non-overlapping.',
    inputFormat: 'Line 1: N. Next N lines: `start end`.',
    outputFormat: 'Minimum removals integer.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= start < end <= 10^9'],
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['interval-selection', 'activity-selection'] .slice(0, 1).concat(['sorting-decisions']),
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; iv=[(d[1+2*i],d[2+2*i]) for i in range(n)]\niv.sort(key=lambda x:x[1])\nkeep=0; end=-10**18\nfor s,e in iv:\n    if s>=end: keep+=1; end=e\nprint(n-keep)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[][] iv=new long[n][2]; for(int i=0;i<n;i++){iv[i][0]=sc.nextLong();iv[i][1]=sc.nextLong();} Arrays.sort(iv, Comparator.comparingLong(a->a[1])); int keep=0; long end=Long.MIN_VALUE; for(long[] p:iv){ if(p[0]>=end){keep++;end=p[1];} } System.out.println(n-keep); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <climits>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<pair<long long,long long>> iv(n); for(int i=0;i<n;i++)cin>>iv[i].first>>iv[i].second; sort(iv.begin(),iv.end(),[](auto&a,auto&b){return a.second<b.second;}); int keep=0; long long end=LLONG_MIN; for(auto&p:iv){ if(p.first>=end){keep++;end=p.second;} } cout<<(n-keep)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <limits.h>\ntypedef struct{long long s,e;}Iv;\nint cmp(const void*x,const void*y){ const Iv*a=x,*b=y; return (a->e>b->e)-(a->e<b->e); }\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; Iv*a=malloc(sizeof(Iv)*n); for(int i=0;i<n;i++)scanf("%lld %lld",&a[i].s,&a[i].e); qsort(a,n,sizeof(Iv),cmp); int keep=0; long long end=LLONG_MIN; for(int i=0;i<n;i++){ if(a[i].s>=end){keep++;end=a[i].e;} } printf("%d\\n",n-keep); free(a); return 0; }\n',
    },
    pairs: [
      [[1,2],[2,3],[3,4],[1,3]], [[1,2],[1,2],[1,2]], [[1,2],[2,3]], [[0,10]], [[1,100],[11,22],[1,11],[2,12]],
      [[-5,0],[0,5],[5,10]], [[-10,10],[-5,0],[0,5]], [[1,3],[2,4],[3,5]], [[1,4],[2,3],[3,4]], [[0,1],[0,2],[0,3]],
      [[1,5],[2,3],[4,6]], [[1,2],[3,4],[5,6],[1,6]], [[0,2],[1,3],[2,4],[3,5]], [[1,10],[2,3],[4,5],[6,7]], [[1,3],[1,3]],
    ],
    makeCase: iv => { const s = [...iv].sort((a, b) => a[1] - b[1]); let keep = 0, end = -1e18; for (const [a, b] of s) if (a >= end) { keep++; end = b; } return { input: `${iv.length}\n${iv.map(x => x.join(' ')).join('\n')}\n`, output: `${iv.length - keep}\n` }; },
    explanations: ['Remove [1,3] so [1,2],[2,3],[3,4] remain.', 'Keep one [1,2] and remove 2 duplicates.'],
  }),

  // 25. Graphs — Is Graph Bipartite?
  buildIntSpec({
    slug: 'is-graph-bipartite',
    title: 'Is Undirected Graph Bipartite?',
    description: 'Given an undirected graph with N vertices (0..N-1) and M edges, print "true" if the graph is 2-colorable (bipartite) across all components, else "false".',
    inputFormat: 'Line 1: N M. Next M lines: `u v`.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^4', '0 <= M <= 10^5'],
    primaryTopicId: 'graphs', subtopicId: 'graphs.bipartite', patternIds: ['graph-bfs'],
    referenceSolutions: {
      python: 'import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; adj=[[] for _ in range(n)]\nfor i in range(m): u,v=d[2+2*i],d[3+2*i]; adj[u].append(v); adj[v].append(u)\ncol=[-1]*n\nfor s in range(n):\n    if col[s]!=-1: continue\n    col[s]=0; q=deque([s])\n    while q:\n        u=q.popleft()\n        for v in adj[u]:\n            if col[v]==-1: col[v]=1-col[u]; q.append(v)\n            elif col[v]==col[u]: print("false"); raise SystemExit\nprint("true")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(), m=sc.nextInt(); List<List<Integer>> g=new ArrayList<>(); for(int i=0;i<n;i++)g.add(new ArrayList<>()); for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();g.get(u).add(v);g.get(v).add(u);} int[] col=new int[n]; Arrays.fill(col,-1); ArrayDeque<Integer> q=new ArrayDeque<>(); for(int s=0;s<n;s++){ if(col[s]!=-1)continue; col[s]=0; q.add(s); while(!q.isEmpty()){ int u=q.poll(); for(int v:g.get(u)){ if(col[v]==-1){col[v]=1-col[u];q.add(v);} else if(col[v]==col[u]){System.out.println("false");return;} } } } System.out.println("true"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m; cin>>n>>m; vector<vector<int>> g(n); for(int i=0;i<m;i++){int u,v;cin>>u>>v;g[u].push_back(v);g[v].push_back(u);} vector<int> col(n,-1); queue<int> q; for(int s=0;s<n;s++){ if(col[s]!=-1)continue; col[s]=0; q.push(s); while(!q.empty()){ int u=q.front();q.pop(); for(int v:g[u]){ if(col[v]==-1){col[v]=1-col[u];q.push(v);} else if(col[v]==col[u]){cout<<"false\\n";return 0;} } } } cout<<"true\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct E{int v;struct E*nx;}E;\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; E**head=calloc(n,sizeof(E*)); for(int i=0;i<m;i++){ int u,v; scanf("%d %d",&u,&v); E*e1=malloc(sizeof(E));e1->v=v;e1->nx=head[u];head[u]=e1; E*e2=malloc(sizeof(E));e2->v=u;e2->nx=head[v];head[v]=e2; } int*col=malloc(sizeof(int)*n),*q=malloc(sizeof(int)*n); for(int i=0;i<n;i++)col[i]=-1; int ok=1; for(int s=0;s<n&&ok;s++){ if(col[s]!=-1)continue; int h=0,tl=0; col[s]=0; q[tl++]=s; while(h<tl&&ok){ int u=q[h++]; for(E*e=head[u];e;e=e->nx){ int v=e->v; if(col[v]==-1){col[v]=1-col[u];q[tl++]=v;} else if(col[v]==col[u]){ok=0;break;} } } } puts(ok?"true":"false"); return 0; }\n',
    },
    pairs: [
      [4, [[0,1],[1,2],[2,3],[3,0]]],
      [3, [[0,1],[1,2],[0,2]]],
      [1, []],
      [4, []],
      [5, [[0,1],[1,2],[2,3],[3,4],[4,0]]],
      [6, [[0,1],[1,2],[3,4],[4,5],[3,5]]],
      [6, [[0,1],[1,2],[3,4],[4,5]]],
      [2, [[0,1]]],
      [4, [[0,2],[0,3],[1,2],[1,3]]],
      [4, [[0,1],[0,2],[0,3],[1,2]]],
      [5, [[0,1],[0,2],[0,3],[0,4]]],
      [1, [[0,0]]],
      [3, [[0,1]]],
      [6, [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]],
      [5, [[0,1],[2,3],[3,4],[2,4]]],
    ],
    makeCase: ([n, edges]) => {
      const g = Array.from({ length: n }, () => []);
      for (const [u, v] of edges) { g[u].push(v); if (u !== v) g[v].push(u); }
      const col = Array(n).fill(-1); let ok = true;
      for (let s = 0; s < n && ok; s++) {
        if (col[s] !== -1) continue;
        col[s] = 0; const q = [s];
        while (q.length && ok) {
          const u = q.shift();
          for (const v of g[u]) { if (col[v] === -1) { col[v] = 1 - col[u]; q.push(v); } else if (col[v] === col[u]) { ok = false; break; } }
        }
      }
      const edgeStr = edges.length ? `\n${edges.map(e => e.join(' ')).join('\n')}` : '';
      return { input: `${n} ${edges.length}${edgeStr}\n`, output: `${ok ? 'true' : 'false'}\n` };
    },
    explanations: ['4-cycle is 2-colorable (even length).', 'Triangle (3-cycle) is not bipartite.'],
  }),
];

module.exports = { intermediateCoreBatch2 };
