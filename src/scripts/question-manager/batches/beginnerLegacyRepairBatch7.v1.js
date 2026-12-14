// Beginner Legacy Repair Batch 7 (30 four-language DSA problems)
// Repairs 30 real Beginner legacy canonical problems, bringing Beginner coding coverage to 200.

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
  usage = ['core-learning', 'adaptive-practice'], pool = 'public_practice',
  sourceType = 'master_curated',
  referenceSolutions, extraWrongSolutions, pairs, makeCase, explanations,
  hints = ['Verify edge cases, 64-bit arithmetic, and input boundaries.'],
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
    originReference: `batches/beginnerLegacyRepairBatch7.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: sourceType === 'master_curated' ? 'imported' : 'original_binarikode',
      license: sourceType === 'master_curated' ? 'unknown' : 'internal_original',
      evidenceReference: `repository:beginnerLegacyRepairBatch7.v1.js#${slug}`,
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

const beginnerLegacyRepairBatch7 = [
  // 1. Alice and Bob Playing Flower Game
  buildSpec({
    slug: 'alice-and-bob-playing-flower-game',
    title: 'Alice and Bob Playing Flower Game',
    description: 'Given positive integers N and M, count pairs (x, y) with 1 <= x <= N and 1 <= y <= M such that x + y is odd.',
    inputFormat: 'Two integers N and M.',
    outputFormat: '64-bit integer count.',
    constraints: ['1 <= N, M <= 10^6'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.divisibility', patternIds: ['number-theory'],
    referenceSolutions: {
      python: 'n,m=map(int,input().split()); print((n*m)//2)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); long n=sc.nextLong(),m=sc.nextLong(); System.out.println((n*m)/2); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ long long n,m; cin>>n>>m; cout<<(n*m)/2<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ long long n,m; if(scanf("%lld %lld",&n,&m)==2) printf("%lld\\n",(n*m)/2); return 0; }\n',
    },
    pairs: [[3,2],[1,1],[2,2],[5,5],[1000000,1000000],[1,10],[10,1],[3,3],[4,5],[7,8],[999999,999999],[2,3],[6,6],[11,13],[100,200]],
    makeCase: ([n, m]) => ({ input: `${n} ${m}\n`, output: `${(BigInt(n) * BigInt(m)) / 2n}\n` }),
    explanations: ['(1,2), (3,2), (2,1) -> 3.', '(1,1) has even sum -> 0.'],
  }),

  // 2. Cells in a Range on an Excel Sheet
  buildSpec({
    slug: 'cells-in-a-range-on-an-excel-sheet',
    title: 'Cells in a Range on an Excel Sheet',
    description: 'Given a range string `"c1r1:c2r2"` (e.g., `"K1:L2"`) where c1<=c2 in A..Z and r1<=r2 in 1..9, print all cells in column-major order space-separated.',
    inputFormat: 'Single string `c1r1:c2r2`.',
    outputFormat: 'Space-separated cell labels.',
    constraints: ['A <= c1 <= c2 <= Z', '1 <= r1 <= r2 <= 9'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['traversal'],
    difficultyScore: 1,
    referenceSolutions: {
      python: 's=input().strip(); out=[]\nfor c in range(ord(s[0]),ord(s[3])+1):\n    for r in range(int(s[1]),int(s[4])+1): out.append(chr(c)+str(r))\nprint(" ".join(out))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); StringBuilder sb=new StringBuilder(); for(char c=s.charAt(0);c<=s.charAt(3);c++)for(char r=s.charAt(1);r<=s.charAt(4);r++){if(sb.length()>0)sb.append(" ");sb.append(c).append(r);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; bool f=true; for(char c=s[0];c<=s[3];c++)for(char r=s[1];r<=s[4];r++){if(!f)cout<<" ";cout<<c<<r;f=false;} cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ char s[16]; if(scanf("%10s",s)==1){int f=1;for(char c=s[0];c<=s[3];c++)for(char r=s[1];r<=s[4];r++){printf("%s%c%c",f?"":" ",c,r);f=0;}puts("");} return 0; }\n',
    },
    pairs: ['K1:L2','A1:F1','A1:A1','Z9:Z9','A1:C3','B2:D4','X7:Z9','A1:Z1','A1:A9','M5:N6','C3:C5','D4:F4','P2:Q3','G1:H2','E5:E5'],
    makeCase: s => { const o = []; for (let c = s.charCodeAt(0); c <= s.charCodeAt(3); c++) for (let r = Number(s[1]); r <= Number(s[4]); r++) o.push(`${String.fromCharCode(c)}${r}`); return { input: `${s}\n`, output: `${o.join(' ')}\n` }; },
    explanations: ['K1 K2 L1 L2.', 'A1 through F1.'],
  }),

  // 3. Generate a String With Characters That Have Odd Counts
  buildSpec({
    slug: 'generate-a-string-with-characters-that-have-odd-counts',
    title: 'String With All Odd Character Frequencies',
    description: 'Given N, construct a lowercase string of length N where every distinct character occurs an odd number of times. To make output unique, use only \'a\' and \'b\': all \'a\'s if N is odd, or (N-1) \'a\'s followed by 1 \'b\' if N is even.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Constructed string of length N.',
    constraints: ['1 <= N <= 10^4'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['conditional-logic'],
    difficultyScore: 1,
    referenceSolutions: {
      python: 'n=int(input()); print("a"*n if n%2 else "a"*(n-1)+"b")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); System.out.println((n%2==1)?"a".repeat(n):"a".repeat(n-1)+"b"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ int n; cin>>n; cout<<((n&1)?string(n,\'a\'):string(n-1,\'a\')+"b")<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)==1){ for(int i=0;i<(n&1?n:n-1);i++)putchar(\'a\'); if((n&1)==0)putchar(\'b\'); putchar(\'\\n\'); } return 0; }\n',
    },
    pairs: [4,7,1,2,3,5,6,8,10,11,15,20,50,99,100],
    makeCase: n => ({ input: `${n}\n`, output: `${n % 2 ? 'a'.repeat(n) : 'a'.repeat(n - 1) + 'b'}\n` }),
    explanations: ['N=4 -> "aaab" (3 a, 1 b).', 'N=7 -> "aaaaaaa" (7 a).'],
  }),

  // 4. Missing Number In Arithmetic Progression
  buildSpec({
    slug: 'missing-number-in-arithmetic-progression',
    title: 'Missing Number in Arithmetic Progression',
    description: 'Given an array of length N (N >= 3) formed by removing one interior element from an arithmetic progression, print the missing integer.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Missing integer.',
    constraints: ['3 <= N <= 10^4', '-10^8 <= A[i] <= 10^8'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a); step=(a[-1]-a[0])//n\nif step==0: print(a[0])\nelse: print(next(a[i]+step for i in range(n-1) if a[i+1]-a[i]!=step))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong(); long step=(a[n-1]-a[0])/n; if(step==0){System.out.println(a[0]);return;} for(int i=0;i<n-1;i++)if(a[i+1]-a[i]!=step){System.out.println(a[i]+step);return;} } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n; cin>>n; vector<long long> a(n); for(int i=0;i<n;i++)cin>>a[i]; long long step=(a[n-1]-a[0])/n; if(step==0){cout<<a[0]<<"\\n";return 0;} for(int i=0;i<n-1;i++)if(a[i+1]-a[i]!=step){cout<<a[i]+step<<"\\n";return 0;} }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; long long*a=malloc(sizeof(long long)*n); for(int i=0;i<n;i++)scanf("%lld",&a[i]); long long step=(a[n-1]-a[0])/n; if(step==0)printf("%lld\\n",a[0]); else for(int i=0;i<n-1;i++)if(a[i+1]-a[i]!=step){printf("%lld\\n",a[i]+step);break;} free(a); return 0; }\n',
    },
    pairs: [[5,7,11,13], [15,13,12], [0,0,0], [1,2,4,5], [10,20,40], [-10,-6,-2,6], [100,90,70,60], [2,4,8], [1,4,7,13], [50,40,30,10], [-5,-3,1,3], [0,5,15], [3,9,12], [1000,998,994], [1,3,5,9]],
    makeCase: a => { const s = (a[a.length - 1] - a[0]) / a.length; const out = s === 0 ? a[0] : a.find((v, i) => a[i + 1] - v !== s) + s; return { input: `${a.length}\n${a.join(' ')}\n`, output: `${out}\n` }; },
    explanations: ['Missing 9 between 7 and 11.', 'Descending progression missing 14.'],
  }),

  // 5. N-Repeated Element in Size 2N Array
  buildSpec({
    slug: 'n-repeated-element-in-size-2n-array',
    title: 'N-Repeated Element in Size 2N Array',
    description: 'Given an integer array of even length 2N containing N+1 unique elements where one element is repeated N times, find and print that repeated element.',
    inputFormat: 'Line 1: 2N. Line 2: 2N integers.',
    outputFormat: 'Repeated integer.',
    constraints: ['4 <= 2N <= 10^4', '0 <= A[i] <= 10^4'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashset', patternIds: ['duplicate-detection'],
    difficultyScore: 1,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\ns=set()\nfor x in d[1:1+d[0]]:\n    if x in s: print(x); break\n    s.add(x)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); Set<Integer> s=new HashSet<>(); for(int i=0;i<n;i++){int x=sc.nextInt();if(!s.add(x)){System.out.println(x);return;}} } }\n',
      cpp: '#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x; cin>>n; unordered_set<int> s; for(int i=0;i<n;i++){cin>>x;if(!s.insert(x).second){cout<<x<<"\\n";return 0;}} }\n',
      c: '#include <stdio.h>\nint seen[10005];\nint main(void){ int n,x; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++){scanf("%d",&x);if(seen[x]){printf("%d\\n",x);return 0;}seen[x]=1;} return 0; }\n',
    },
    pairs: [[1,2,3,3], [2,1,2,5,3,2], [5,1,5,2,5,3,5,4], [9,5,6,9], [0,1,2,0], [4,4,1,2], [1,2,3,4,5,5,5,5], [10,20,30,10], [7,8,7,9], [100,100,200,300], [1,3,2,3], [6,6,6,1,2,3], [0,0,1,2], [8,1,2,8], [4,5,6,4]],
    makeCase: a => { const s = new Set(); const dup = a.find(x => { if (s.has(x)) return true; s.add(x); return false; }); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${dup}\n` }; },
    explanations: ['3 repeats.', '2 repeats 3 times.'],
  }),

  // 6. Non-decreasing Array (At Most 1 Modification)
  buildSpec({
    slug: 'non-decreasing-array',
    title: 'Non-decreasing Array With At Most One Change',
    description: 'Given an integer array of length N, print "true" if it can become non-decreasing by modifying at most one element, else "false".',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^5', '-10^5 <= A[i] <= 10^5'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['conditional-logic'],
    difficultyScore: 4,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; ch=0\nfor i in range(len(a)-1):\n    if a[i]>a[i+1]:\n        ch+=1\n        if ch>1: print("false"); raise SystemExit\n        if i>0 and a[i-1]>a[i+1]: a[i+1]=a[i]\nprint("true")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); int ch=0; for(int i=0;i<n-1;i++)if(a[i]>a[i+1]){if(++ch>1){System.out.println("false");return;} if(i>0&&a[i-1]>a[i+1])a[i+1]=a[i];} System.out.println("true"); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; int ch=0; for(int i=0;i<n-1;i++)if(a[i]>a[i+1]){if(++ch>1){cout<<"false\\n";return 0;} if(i>0&&a[i-1]>a[i+1])a[i+1]=a[i];} cout<<"true\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*a=malloc(sizeof(int)*n); for(int i=0;i<n;i++)scanf("%d",&a[i]); int ch=0,ok=1; for(int i=0;i<n-1;i++)if(a[i]>a[i+1]){if(++ch>1){ok=0;break;} if(i>0&&a[i-1]>a[i+1])a[i+1]=a[i];} puts(ok?"true":"false"); free(a); return 0; }\n',
    },
    extraWrongSolutions: {
      // Only counts inversions a[i] > a[i+1] <= 1 without checking [3,4,2,3]
      python: [{ name: 'only_count_inversions', code: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nprint("true" if sum(1 for i in range(len(a)-1) if a[i]>a[i+1])<=1 else "false")\n' }],
    },
    pairs: [[4,2,3], [4,2,1], [3,4,2,3], [5,7,1,8], [-1,4,2,3], [1], [1,2,3], [2,1], [1,4,2,3], [1,2,5,3,4], [10,1,2,3], [1,2,3,0], [5,5,5], [3,4,2,5], [10,9,8]],
    makeCase: arr => { const a = [...arr]; let ch = 0, ok = true; for (let i = 0; i < a.length - 1; i++) if (a[i] > a[i + 1]) { if (++ch > 1) { ok = false; break; } if (i > 0 && a[i - 1] > a[i + 1]) a[i + 1] = a[i]; } return { input: `${arr.length}\n${arr.join(' ')}\n`, output: `${ok ? 'true' : 'false'}\n` }; },
    explanations: ['Modify 4 to 2 -> [2,2,3].', 'Requires at least 2 changes -> false.'],
  }),

  // 7. Number of Changing Keys
  buildSpec({
    slug: 'number-of-changing-keys',
    title: 'Number of Changing Keys (Case-Insensitive)',
    description: 'Given an ASCII alphabetic string S, count how many times consecutive characters differ ignoring case.',
    inputFormat: 'Single string S.',
    outputFormat: 'Integer key changes.',
    constraints: ['1 <= |S| <= 10^4'],
    primaryTopicId: 'strings', subtopicId: 'strings.comparison', patternIds: ['traversal'],
    difficultyScore: 1,
    referenceSolutions: {
      python: 's=input().strip().lower(); print(sum(1 for i in range(1,len(s)) if s[i]!=s[i-1]))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next().toLowerCase(); int c=0; for(int i=1;i<s.length();i++)if(s.charAt(i)!=s.charAt(i-1))c++; System.out.println(c); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\nint main(){ string s; cin>>s; int c=0; for(size_t i=1;i<s.size();i++)if(tolower((unsigned char)s[i])!=tolower((unsigned char)s[i-1]))c++; cout<<c<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <ctype.h>\nchar s[10005];\nint main(void){ if(scanf("%10000s",s)==1){ int c=0; for(int i=1;s[i];i++)if(tolower((unsigned char)s[i])!=tolower((unsigned char)s[i-1]))c++; printf("%d\\n",c); } return 0; }\n',
    },
    pairs: ['aAbBcC','AaAaAaaA','a','ab','AbCd','zzzzZZ','BinariKode','abcABC','XXyyZZ','A','aA','bBb','xyz','HelloWorld','mMmN'],
    makeCase: str => { const s = str.toLowerCase(); let c = 0; for (let i = 1; i < s.length; i++) if (s[i] !== s[i - 1]) c++; return { input: `${str}\n`, output: `${c}\n` }; },
    explanations: ['a->b and b->c -> 2 changes.', 'All same key a/A -> 0 changes.'],
  }),

  // 8. Number of Different Integers in a String
  buildSpec({
    slug: 'number-of-different-integers-in-a-string',
    title: 'Number of Different Integers in a String',
    description: 'Given a string of lowercase letters and digits, replace every non-digit with space and count the number of distinct non-negative integers remaining (ignoring leading zeros).',
    inputFormat: 'Single string word.',
    outputFormat: 'Integer count of unique integers.',
    constraints: ['1 <= |word| <= 10^4'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashset', patternIds: ['duplicate-detection'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 'import re\ns=input().strip()\nprint(len({t.lstrip("0") or "0" for t in re.findall(r"\\d+",s)}))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); Set<String> st=new HashSet<>(); int i=0,n=s.length(); while(i<n){ if(Character.isDigit(s.charAt(i))){ int j=i; while(j<n&&Character.isDigit(s.charAt(j)))j++; while(i<j-1&&s.charAt(i)==\'0\')i++; st.add(s.substring(i,j)); i=j; } else i++; } System.out.println(st.size()); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <unordered_set>\n#include <cctype>\nusing namespace std;\nint main(){ string s; cin>>s; unordered_set<string> st; size_t i=0,n=s.size(); while(i<n){if(isdigit((unsigned char)s[i])){size_t j=i;while(j<n&&isdigit((unsigned char)s[j]))j++;while(i<j-1&&s[i]==\'0\')i++;st.insert(s.substr(i,j-i));i=j;}else i++;} cout<<st.size()<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n#include <ctype.h>\nchar s[10005]; char*tok[5005];\nint cmp(const void*a,const void*b){return strcmp(*(char*const*)a,*(char*const*)b);}\nint main(void){ if(scanf("%10000s",s)!=1)return 0; int i=0,n=strlen(s),k=0; while(i<n){if(isdigit((unsigned char)s[i])){int j=i;while(j<n&&isdigit((unsigned char)s[j]))j++;while(i<j-1&&s[i]==\'0\')i++;s[j]=0;tok[k++]=s+i;i=j+1;}else i++;} qsort(tok,k,sizeof(char*),cmp); int u=0; for(int p=0;p<k;p++)if(p==0||strcmp(tok[p],tok[p-1])!=0)u++; printf("%d\\n",u); return 0; }\n',
    },
    pairs: ['a123bc34d8ef34','leet1234code234','a1b01c001','abc','0a00b000','1','0','000','a123456789012345678901234567890b123456789012345678901234567890','1a2b3c4d','x01y1z001','a000b1','999a99b9','test','00010a10'],
    makeCase: s => { const m = s.match(/\d+/g) || []; const u = new Set(m.map(t => t.replace(/^0+/, '') || '0')); return { input: `${s}\n`, output: `${u.size}\n` }; },
    explanations: ['Distinct integers: 123, 34, 8 -> 3.', '01, 001, 1 all represent 1 -> 1.'],
  }),

  // 9. Number of Equivalent Domino Pairs
  buildSpec({
    slug: 'number-of-equivalent-domino-pairs',
    title: 'Number of Equivalent Domino Pairs',
    description: 'Given N dominoes `[a, b]` (1 <= a, b <= 9), two dominoes are equivalent if `[a,b]==[c,d]` or `[a,b]==[d,c]`. Count pairs (i, j) with i < j that are equivalent.',
    inputFormat: 'Line 1: N. Next N lines: `a b`.',
    outputFormat: '64-bit integer count.',
    constraints: ['1 <= N <= 4*10^4', '1 <= a, b <= 9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['frequency-map'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nc={}; ans=0\nfor i in range(d[0]): a,b=d[1+2*i],d[2+2*i]; k=(min(a,b),max(a,b)); ans+=c.get(k,0); c[k]=c.get(k,0)+1\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] c=new int[100]; long ans=0; for(int i=0;i<n;i++){int a=sc.nextInt(),b=sc.nextInt();int k=Math.min(a,b)*10+Math.max(a,b);ans+=c[k]++;} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,a,b,c[100]={0}; long long ans=0; cin>>n; for(int i=0;i<n;i++){cin>>a>>b;int k=min(a,b)*10+max(a,b);ans+=c[k]++;} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n,a,b,c[100]={0}; long long ans=0; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++){scanf("%d %d",&a,&b);int k=(a<b?a:b)*10+(a>b?a:b);ans+=c[k]++;} printf("%lld\\n",ans); return 0; }\n',
    },
    pairs: [
      [[1,2],[2,1],[3,4],[5,6]], [[1,2],[1,2],[1,1],[1,2],[2,2]], [[1,1]], [[1,2],[3,4]],
      [[9,9],[9,9],[9,9]], [[1,9],[9,1],[1,9],[9,1]], [[2,3],[3,2],[4,5],[5,4]],
      [[1,1],[1,1],[1,1],[1,1]], [[1,2],[2,3],[3,4]], [[5,5],[5,5]], [[1,3],[3,1],[2,4]],
      [[8,7],[7,8],[8,7]], [[1,2],[1,3],[1,4]], [[6,4],[4,6],[6,4],[4,6]], [[3,3],[3,3],[3,3]],
    ],
    makeCase: ds => { const c = Array(100).fill(0); let ans = 0; for (const [a, b] of ds) { const k = Math.min(a, b) * 10 + Math.max(a, b); ans += c[k]++; } return { input: `${ds.length}\n${ds.map(d => d.join(' ')).join('\n')}\n`, output: `${ans}\n` }; },
    explanations: ['[1,2] and [2,1] form 1 pair.', 'Three [1,2]s form 3 pairs.'],
  }),

  // 10. Number of Lines To Write String
  buildSpec({
    slug: 'number-of-lines-to-write-string',
    title: 'Number of Lines to Write String',
    description: 'Given 26 lowercase letter widths and a lowercase string S, write characters left-to-right on lines of max width 100. Print `totalLines lastLineWidth`.',
    inputFormat: 'Line 1: 26 integers (widths a..z). Line 2: String S.',
    outputFormat: 'Two integers `lines width`.',
    constraints: ['2 <= widths[i] <= 10', '1 <= |S| <= 10^4'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['traversal'],
    difficultyScore: 1,
    referenceSolutions: {
      python: 'import sys\nt=sys.stdin.read().split()\nw=[int(x) for x in t[:26]]; s=t[26]; lines=1; cur=0\nfor ch in s:\n    cw=w[ord(ch)-97]\n    if cur+cw>100: lines+=1; cur=cw\n    else: cur+=cw\nprint(lines,cur)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int[] w=new int[26]; for(int i=0;i<26;i++)w[i]=sc.nextInt(); String s=sc.next(); int lines=1,cur=0; for(char ch:s.toCharArray()){int cw=w[ch-\'a\'];if(cur+cw>100){lines++;cur=cw;}else cur+=cw;} System.out.println(lines+" "+cur); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ int w[26]; for(int i=0;i<26;i++)cin>>w[i]; string s; cin>>s; int lines=1,cur=0; for(char ch:s){int cw=w[ch-\'a\'];if(cur+cw>100){lines++;cur=cw;}else cur+=cw;} cout<<lines<<" "<<cur<<"\\n"; }\n',
      c: '#include <stdio.h>\nchar s[10005];\nint main(void){ int w[26]; for(int i=0;i<26;i++)if(scanf("%d",&w[i])!=1)return 0; scanf("%10000s",s); int lines=1,cur=0; for(int i=0;s[i];i++){int cw=w[s[i]-\'a\'];if(cur+cw>100){lines++;cur=cw;}else cur+=cw;} printf("%d %d\\n",lines,cur); return 0; }\n',
    },
    pairs: [
      [Array(26).fill(10), 'abcdefghijklmnopqrstuvwxyz'],
      [[4,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10], 'bbbcccdddaaa'],
      [Array(26).fill(10), 'aaaaaaaaaa'], [Array(26).fill(10), 'aaaaaaaaaaa'], [Array(26).fill(5), 'a'],
      [Array(26).fill(10), 'a'.repeat(100)], [Array(26).fill(2), 'a'.repeat(50)], [Array(26).fill(3), 'a'.repeat(34)],
      [Array(26).fill(7), 'binarikode'], [Array(26).fill(9), 'zzzzzzzzzzzz'], [Array(26).fill(10), 'ab'.repeat(15)],
      [Array(26).fill(8), 'hello'], [Array(26).fill(4), 'programming'], [Array(26).fill(6), 'abcdefghij'], [Array(26).fill(10), 'xyz'],
    ],
    makeCase: ([w, s]) => { let l = 1, cur = 0; for (const c of s) { const cw = w[c.charCodeAt(0) - 97]; if (cur + cw > 100) { l++; cur = cw; } else cur += cw; } return { input: `${w.join(' ')}\n${s}\n`, output: `${l} ${cur}\n` }; },
    explanations: ['10 chars per line -> 3 lines, 60 on last.', 'a has width 4 -> 2 lines, 4 on last.'],
  }),

  // 11. Number of Valid Clock Times
  buildSpec({
    slug: 'number-of-valid-clock-times',
    title: 'Number of Valid Clock Times',
    description: 'Given a 5-character 24-hour clock string `"HH:MM"` where some digits may be `?`, count how many valid clock times from `00:00` to `23:59` match the pattern.',
    inputFormat: 'Single 5-character string `HH:MM`.',
    outputFormat: 'Integer count.',
    constraints: ['Length 5, format `[0-9?][0-9?]:[0-9?][0-9?]`'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.divisibility', patternIds: ['conditional-logic'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 's=input().strip(); ans=0\nfor h in range(24):\n    for m in range(60):\n        t=f"{h:02d}:{m:02d}"\n        if all(s[i]=="?" or s[i]==t[i] for i in range(5)): ans+=1\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int ans=0; for(int h=0;h<24;h++)for(int m=0;m<60;m++){ String t=String.format("%02d:%02d",h,m); boolean ok=true; for(int i=0;i<5;i++)if(s.charAt(i)!=\'?\'&&s.charAt(i)!=t.charAt(i))ok=false; if(ok)ans++; } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s; cin>>s; int ans=0; for(int h=0;h<24;h++)for(int m=0;m<60;m++){ char t[6]; snprintf(t,6,"%02d:%02d",h,m); bool ok=true; for(int i=0;i<5;i++)if(s[i]!=\'?\'&&s[i]!=t[i])ok=false; if(ok)ans++; } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ char s[16]; if(scanf("%10s",s)==1){ int ans=0; for(int h=0;h<24;h++)for(int m=0;m<60;m++){char t[6];snprintf(t,6,"%02d:%02d",h,m);int ok=1;for(int i=0;i<5;i++)if(s[i]!=\'?\'&&s[i]!=t[i])ok=0;if(ok)ans++;} printf("%d\\n",ans); } return 0; }\n',
    },
    pairs: ['?5:00','0?:0?','??:??','2?:??','?2:34','25:00','12:34','?0:00','?9:00','00:?0','00:0?','2?:59','?3:5?','1?:?5','??:00'],
    makeCase: s => { let ans = 0; for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m++) { const t = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; if ([0,1,2,3,4].every(i => s[i] === '?' || s[i] === t[i])) ans++; } return { input: `${s}\n`, output: `${ans}\n` }; },
    explanations: ['05:00 and 15:00 -> 2.', '10 hours * 10 minutes -> 100.'],
  }),

  // 12. Prime In Diagonal
  buildSpec({
    slug: 'prime-in-diagonal',
    title: 'Largest Prime on Matrix Diagonals',
    description: 'Given an N x N matrix of positive integers, find the largest prime number that lies on either the main diagonal (i, i) or anti-diagonal (i, N-1-i). If no diagonal entry is prime, print 0.',
    inputFormat: 'Line 1: N. Next N lines: N integers.',
    outputFormat: 'Largest prime integer, or 0.',
    constraints: ['1 <= N <= 300', '1 <= nums[i][j] <= 4*10^6'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', patternIds: ['number-theory'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; g=[d[1+i*n:1+(i+1)*n] for i in range(n)]\ndef pr(x):\n    if x<2: return False\n    if x%2==0: return x==2\n    i=3\n    while i*i<=x:\n        if x%i==0: return False\n        i+=2\n    return True\nans=0\nfor i in range(n):\n    for v in (g[i][i],g[i][n-1-i]):\n        if v>ans and pr(v): ans=v\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { static boolean pr(int x){if(x<2)return false;if(x%2==0)return x==2;for(int i=3;(long)i*i<=x;i+=2)if(x%i==0)return false;return true;} public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),ans=0; for(int i=0;i<n;i++)for(int j=0;j<n;j++){int v=sc.nextInt();if((i==j||i+j==n-1)&&v>ans&&pr(v))ans=v;} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nbool pr(int x){if(x<2)return false;if(x%2==0)return x==2;for(int i=3;(long long)i*i<=x;i+=2)if(x%i==0)return false;return true;}\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,v,ans=0; cin>>n; for(int i=0;i<n;i++)for(int j=0;j<n;j++){cin>>v;if((i==j||i+j==n-1)&&v>ans&&pr(v))ans=v;} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint pr(int x){if(x<2)return 0;if(x%2==0)return x==2;for(int i=3;(long long)i*i<=x;i+=2)if(x%i==0)return 0;return 1;}\nint main(void){ int n,v,ans=0; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++)for(int j=0;j<n;j++){scanf("%d",&v);if((i==j||i+j==n-1)&&v>ans&&pr(v))ans=v;} printf("%d\\n",ans); return 0; }\n',
    },
    pairs: [
      [[1,2,3],[5,6,7],[9,10,11]], [[1,2,3],[5,17,7],[9,11,10]], [[1]], [[2]], [[4,6],[8,9]],
      [[2,4],[6,3]], [[10,11],[13,14]], [[1,1,1],[1,1,1],[1,1,1]], [[997,4],[4,991]],
      [[15,21],[35,49]], [[3999971,4],[4,2]], [[7,8,9],[10,11,12],[13,14,15]], [[12,17],[19,20]], [[6,6],[6,6]], [[5,10,15],[20,25,30],[35,40,45]],
    ],
    makeCase: g => { const pr = x => { if (x < 2) return false; if (x % 2 === 0) return x === 2; for (let i = 3; i * i <= x; i += 2) if (x % i === 0) return false; return true; }; let ans = 0; const n = g.length; for (let i = 0; i < n; i++) for (const v of [g[i][i], g[i][n - 1 - i]]) if (v > ans && pr(v)) ans = v; return { input: `${n}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: `${ans}\n` }; },
    explanations: ['Diagonal primes: 3, 5, 7, 11 -> max 11.', 'Diagonal primes: 17 -> max 17.'],
  }),

  // 13. Reverse Only Letters
  buildSpec({
    slug: 'reverse-only-letters',
    title: 'Reverse Only English Letters',
    description: 'Given an ASCII string S without spaces, reverse only the English letters (a-z, A-Z) while keeping all non-letter characters in their original indices.',
    inputFormat: 'Single string S.',
    outputFormat: 'Modified string.',
    constraints: ['1 <= |S| <= 10^4'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', patternIds: ['opposite-pointers'],
    difficultyScore: 1,
    referenceSolutions: {
      python: 's=list(input().strip()); l,r=0,len(s)-1\nwhile l<r:\n    if not s[l].isalpha(): l+=1\n    elif not s[r].isalpha(): r-=1\n    else: s[l],s[r]=s[r],s[l]; l+=1; r-=1\nprint("".join(s))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ char[] s=new Scanner(System.in).next().toCharArray(); int l=0,r=s.length-1; while(l<r){ if(!Character.isLetter(s[l]))l++; else if(!Character.isLetter(s[r]))r--; else{char t=s[l];s[l++]=s[r];s[r--]=t;} } System.out.println(new String(s)); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <cctype>\n#include <utility>\nusing namespace std;\nint main(){ string s; cin>>s; int l=0,r=(int)s.size()-1; while(l<r){ if(!isalpha((unsigned char)s[l]))l++; else if(!isalpha((unsigned char)s[r]))r--; else swap(s[l++],s[r--]); } cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\nchar s[10005];\nint main(void){ if(scanf("%10000s",s)==1){ int l=0,r=strlen(s)-1; while(l<r){ if(!isalpha((unsigned char)s[l]))l++; else if(!isalpha((unsigned char)s[r]))r--; else{char t=s[l];s[l++]=s[r];s[r--]=t;} } puts(s); } return 0; }\n',
    },
    pairs: ['ab-cd','a-bC-dEf-ghIj','Test1ng-Leet=code-Q!','12345','a','---','Z!a','ab12cd','Hello-World!','--a--b--','7_28]','abc','A1B2C3','x-y-z','!@#a$%b^&'],
    makeCase: str => { const s = str.split(''); const isL = c => /[a-zA-Z]/.test(c); let l = 0, r = s.length - 1; while (l < r) { if (!isL(s[l])) l++; else if (!isL(s[r])) r--; else { [s[l], s[r]] = [s[r], s[l]]; l++; r--; } } return { input: `${str}\n`, output: `${s.join('')}\n` }; },
    explanations: ['"ab-cd" -> "dc-ba".', 'Dashes remain at fixed indices.'],
  }),

  // 14. Sign of the Product of an Array
  buildSpec({
    slug: 'sign-of-the-product-of-an-array',
    title: 'Sign of the Product of an Array',
    description: 'Given an integer array of length N, print 1 if the product of all elements is positive, -1 if negative, or 0 if zero (without overflowing).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: '1, -1, or 0.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'],
    difficultyScore: 1,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\ns=1\nfor x in d[1:1+d[0]]:\n    if x==0: s=0; break\n    if x<0: s=-s\nprint(s)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),s=1; for(int i=0;i<n;i++){int x=sc.nextInt();if(x==0){s=0;break;}if(x<0)s=-s;} System.out.println(s); } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,x,s=1; cin>>n; for(int i=0;i<n;i++){cin>>x;if(x==0){s=0;break;}if(x<0)s=-s;} cout<<s<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ int n,x,s=1; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++){scanf("%d",&x);if(x==0){s=0;break;}if(x<0)s=-s;} printf("%d\\n",s); return 0; }\n',
    },
    pairs: [[-1,-2,-3,-4,3,2,1], [1,5,0,2,-3], [-1,1,-1,1,-1], [0], [1000000000,1000000000], [-1000000000,1000000000], [-1,-1], [5], [-5], [1,2,3,4], [-1,-2,-3], [0,1,2], [-9,-8,-7,-6], [42,-42,0], [1,-1]],
    makeCase: a => { let s = 1; for (const x of a) { if (x === 0) { s = 0; break; } if (x < 0) s = -s; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${s}\n` }; },
    explanations: ['Four negative numbers -> positive product (1).', 'Zero in array -> 0.'],
  }),

  // 15. Smallest Value of the Rearranged Number
  buildSpec({
    slug: 'smallest-value-of-the-rearranged-number',
    title: 'Smallest Value of the Rearranged Number',
    description: 'Given a 64-bit integer N (may be negative, zero, or positive), rearrange its decimal digits (without leading zeros unless N == 0) to form the smallest possible integer.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Smallest rearranged integer.',
    constraints: ['-10^15 <= N <= 10^15'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['sorting-decisions'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'n=int(input())\nif n==0: print(0)\nelif n<0: print("-"+"".join(sorted(str(-n),reverse=True)))\nelse:\n    d=sorted(str(n)); i=0\n    while d[i]=="0": i+=1\n    d[0],d[i]=d[i],d[0]; print("".join(d))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ long n=new Scanner(System.in).nextLong(); if(n==0){System.out.println(0);return;} boolean neg=n<0; char[] d=Long.toString(Math.abs(n)).toCharArray(); Arrays.sort(d); if(neg){ System.out.println("-"+new StringBuilder(new String(d)).reverse()); } else { int i=0; while(d[i]==\'0\')i++; char t=d[0];d[0]=d[i];d[i]=t; System.out.println(new String(d)); } } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){ long long n; cin>>n; if(n==0){cout<<0<<"\\n";return 0;} bool neg=n<0; string s=to_string(neg?-n:n); sort(s.begin(),s.end()); if(neg){reverse(s.begin(),s.end());cout<<"-"<<s<<"\\n";} else{size_t i=0;while(s[i]==\'0\')i++;swap(s[0],s[i]);cout<<s<<"\\n";} }\n',
      c: '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nint cmp(const void*a,const void*b){return *(const char*)a-*(const char*)b;}\nint main(void){ long long n; if(scanf("%lld",&n)!=1)return 0; if(n==0){puts("0");return 0;} int neg=n<0; char s[32]; sprintf(s,"%lld",neg?-n:n); int len=strlen(s); qsort(s,len,1,cmp); if(neg){putchar(\'-\');for(int i=len-1;i>=0;i--)putchar(s[i]);puts("");} else{int i=0;while(s[i]==\'0\')i++;char t=s[0];s[0]=s[i];s[i]=t;puts(s);} return 0; }\n',
    },
    pairs: [310, -7605, 0, 5, -5, 1000, -1000, 9876543210, -1234567890, 20030, -20030, 101, -101, 1000000000000000, -1000000000000000],
    makeCase: n => { if (n === 0) return { input: '0\n', output: '0\n' }; if (n < 0) return { input: `${n}\n`, output: `-${String(-n).split('').sort().reverse().join('')}\n` }; const d = String(n).split('').sort(); let i = 0; while (d[i] === '0') i++; [d[0], d[i]] = [d[i], d[0]]; return { input: `${n}\n`, output: `${d.join('')}\n` }; },
    explanations: ['310 -> 103 (no leading zero).', '-7605 -> -7650.'],
  }),

  // 16. Sort Array By Parity II (Deterministic: even sorted asc at even indices, odd sorted asc at odd indices)
  buildSpec({
    slug: 'sort-array-by-parity-ii',
    title: 'Sort Array By Parity II (Sorted Even & Odd Slots)',
    description: 'Given an integer array of even length N containing N/2 even and N/2 odd integers, place even integers at even indices (0,2,...) in ascending order and odd integers at odd indices (1,3,...) in ascending order.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N rearranged integers space-separated.',
    constraints: ['2 <= N <= 10^4', 'N is even', '0 <= A[i] <= 10^4'],
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.in-place', patternIds: ['partitioning'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; ev=sorted(x for x in a if x%2==0); od=sorted(x for x in a if x%2)\nres=[0]*len(a); res[0::2]=ev; res[1::2]=od; print(*res)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] ev=new int[n/2],od=new int[n/2]; int ei=0,oi=0; for(int i=0;i<n;i++){int x=sc.nextInt();if((x&1)==0)ev[ei++]=x;else od[oi++]=x;} Arrays.sort(ev); Arrays.sort(od); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append((i&1)==0?ev[i/2]:od[i/2]);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ int n,x; cin>>n; vector<int> ev,od; for(int i=0;i<n;i++){cin>>x;if(x&1)od.push_back(x);else ev.push_back(x);} sort(ev.begin(),ev.end()); sort(od.begin(),od.end()); for(int i=0;i<n;i++)cout<<(i?" ":"")<<((i&1)?od[i/2]:ev[i/2]); cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void*x,const void*y){return *(const int*)x-*(const int*)y;}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; int*ev=malloc(sizeof(int)*(n/2+1)),*od=malloc(sizeof(int)*(n/2+1)); int ei=0,oi=0,x; for(int i=0;i<n;i++){scanf("%d",&x);if(x&1)od[oi++]=x;else ev[ei++]=x;} qsort(ev,ei,sizeof(int),cmp); qsort(od,oi,sizeof(int),cmp); for(int i=0;i<n;i++)printf("%s%d",i?" ":"",(i&1)?od[i/2]:ev[i/2]); puts(""); free(ev);free(od); return 0; }\n',
    },
    pairs: [[4,2,5,7], [2,3], [3,2], [1,2,3,4], [8,7,6,5,4,3,2,1], [0,1], [10,11,12,13], [2,4,1,3], [6,1,4,3], [0,0,1,1], [9,2,7,4], [100,101], [5,4,3,2,1,0], [12,15,14,17], [8,9,2,3]],
    makeCase: a => { const ev = a.filter(x => x % 2 === 0).sort((x, y) => x - y), od = a.filter(x => x % 2 !== 0).sort((x, y) => x - y); const r = a.map((_, i) => (i % 2 === 0 ? ev[i / 2] : od[(i - 1) / 2])); return { input: `${a.length}\n${a.join(' ')}\n`, output: `${r.join(' ')}\n` }; },
    explanations: ['Evens [2,4] at indices 0,2; odds [5,7] at indices 1,3.', '[2, 3] already satisfies parity slots.'],
  }),

  // 17. Sort the Matrix Diagonally
  buildSpec({
    slug: 'sort-the-matrix-diagonally',
    title: 'Sort the Matrix Diagonally',
    description: 'Given an R x C integer matrix, sort each top-left to bottom-right diagonal (constant `r - c`) in ascending order and print the resulting matrix.',
    inputFormat: 'Line 1: R C. Next R lines: C integers.',
    outputFormat: 'R lines of C integers.',
    constraints: ['1 <= R, C <= 100', '1 <= mat[i][j] <= 1000'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['comparison-sort'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nfrom collections import defaultdict\nd=list(map(int,sys.stdin.read().split()))\nr,c=d[0],d[1]; g=[d[2+i*c:2+(i+1)*c] for i in range(r)]\nmp=defaultdict(list)\nfor i in range(r):\n    for j in range(c): mp[i-j].append(g[i][j])\nfor k in mp: mp[k].sort(reverse=True)\nfor i in range(r): print(*(mp[i-j].pop() for j in range(c)))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int r=sc.nextInt(),c=sc.nextInt(); Map<Integer,PriorityQueue<Integer>> m=new HashMap<>(); for(int i=0;i<r;i++)for(int j=0;j<c;j++){m.computeIfAbsent(i-j,k->new PriorityQueue<>()).add(sc.nextInt());} StringBuilder sb=new StringBuilder(); for(int i=0;i<r;i++){for(int j=0;j<c;j++){if(j>0)sb.append(" ");sb.append(m.get(i-j).poll());}sb.append("\\n");} System.out.print(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <map>\n#include <queue>\nusing namespace std;\nint main(){ int r,c,v; cin>>r>>c; map<int,priority_queue<int,vector<int>,greater<>>> m; for(int i=0;i<r;i++)for(int j=0;j<c;j++){cin>>v;m[i-j].push(v);} for(int i=0;i<r;i++){for(int j=0;j<c;j++){cout<<(j?" ":"")<<m[i-j].top();m[i-j].pop();}cout<<"\\n";} }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint g[105][105],buf[105];\nint cmp(const void*x,const void*y){return *(const int*)x-*(const int*)y;}\nint main(void){ int r,c; if(scanf("%d %d",&r,&c)!=2)return 0; for(int i=0;i<r;i++)for(int j=0;j<c;j++)scanf("%d",&g[i][j]); for(int d=-(c-1);d<=r-1;d++){ int k=0; for(int i=0;i<r;i++){int j=i-d;if(j>=0&&j<c)buf[k++]=g[i][j];} qsort(buf,k,sizeof(int),cmp); k=0; for(int i=0;i<r;i++){int j=i-d;if(j>=0&&j<c)g[i][j]=buf[k++];} } for(int i=0;i<r;i++){for(int j=0;j<c;j++)printf("%s%d",j?" ":"",g[i][j]);puts("");} return 0; }\n',
    },
    pairs: [
      [[3,3,1,1],[2,2,1,2],[1,1,1,2]], [[5]], [[3,2,1]], [[3],[2],[1]],
      [[9,8,7],[6,5,4],[3,2,1]], [[1,2],[3,4]], [[4,3],[2,1]], [[10,20,30],[5,15,25]],
      [[1,1,1],[1,1,1]], [[7,3,9],[4,8,2],[6,1,5]], [[5,4,3,2,1]], [[2,2],[2,2]],
      [[9,1],[2,8],[3,7]], [[4,2,6],[1,5,3]], [[8,6,4,2],[7,5,3,1]],
    ],
    makeCase: g => {
      const r = g.length, c = g[0].length, mp = new Map();
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) { const k = i - j; if (!mp.has(k)) mp.set(k, []); mp.get(k).push(g[i][j]); }
      for (const arr of mp.values()) arr.sort((a, b) => b - a);
      const out = Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => mp.get(i - j).pop()).join(' ')).join('\n');
      return { input: `${r} ${c}\n${g.map(row => row.join(' ')).join('\n')}\n`, output: `${out}\n` };
    },
    explanations: ['Each diagonal sorted ascending.', '1x1 matrix stays unchanged.'],
  }),

  // 18. Can Convert String in K Moves
  buildSpec({
    slug: 'can-convert-string-in-k-moves',
    title: 'Can Convert String in K Moves',
    description: 'Given lowercase strings S and T and non-negative integer K, on move i (1 <= i <= K) you may shift at most one character of S forward by i mod 26. Print "true" if S can be converted to T within K moves, else "false".',
    inputFormat: 'Line 1: K. Line 2: S. Line 3: T.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |S|, |T| <= 10^5', '0 <= K <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['modular-arithmetic'],
    difficultyScore: 4,
    referenceSolutions: {
      python: 'k=int(input()); s=input().strip(); t=input().strip()\nif len(s)!=len(t): print("false"); raise SystemExit\ncnt=[0]*26\nfor a,b in zip(s,t):\n    d=(ord(b)-ord(a))%26\n    if d>0:\n        if cnt[d]*26+d>k: print("false"); raise SystemExit\n        cnt[d]+=1\nprint("true")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); long k=sc.nextLong(); String s=sc.next(),t=sc.next(); if(s.length()!=t.length()){System.out.println("false");return;} long[] cnt=new long[26]; for(int i=0;i<s.length();i++){ int d=(t.charAt(i)-s.charAt(i)+26)%26; if(d>0){ if(cnt[d]*26L+d>k){System.out.println("false");return;} cnt[d]++; } } System.out.println("true"); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ long long k; string s,t; cin>>k>>s>>t; if(s.size()!=t.size()){cout<<"false\\n";return 0;} long long cnt[26]={0}; for(size_t i=0;i<s.size();i++){ int d=(t[i]-s[i]+26)%26; if(d>0){ if(cnt[d]*26LL+d>k){cout<<"false\\n";return 0;} cnt[d]++; } } cout<<"true\\n"; }\n',
      c: '#include <stdio.h>\n#include <string.h>\nchar s[100005],t[100005];\nint main(void){ long long k; if(scanf("%lld %100000s %100000s",&k,s,t)!=3)return 0; int n=strlen(s); if(n!=(int)strlen(t)){puts("false");return 0;} long long cnt[26]={0}; for(int i=0;i<n;i++){ int d=(t[i]-s[i]+26)%26; if(d>0){ if(cnt[d]*26LL+d>k){puts("false");return 0;} cnt[d]++; } } puts("true"); return 0; }\n',
    },
    pairs: [
      [9,'input','ouput'], [10,'abc','bcd'], [27,'aab','bbb'], [0,'abc','abc'], [0,'a','b'],
      [1,'a','ab'], [26,'aa','bb'], [27,'aa','bb'], [1000000000,'zzz','aaa'], [5,'xyz','abc'],
      [2,'xyz','abc'], [1,'a','b'], [25,'a','z'], [24,'a','z'], [52,'aaa','bbb'],
    ],
    makeCase: ([k, s, t]) => {
      if (s.length !== t.length) return { input: `${k}\n${s}\n${t}\n`, output: 'false\n' };
      const cnt = Array(26).fill(0); let ok = true;
      for (let i = 0; i < s.length; i++) { const d = (t.charCodeAt(i) - s.charCodeAt(i) + 26) % 26; if (d > 0) { if (cnt[d] * 26 + d > k) { ok = false; break; } cnt[d]++; } }
      return { input: `${k}\n${s}\n${t}\n`, output: `${ok ? 'true' : 'false'}\n` };
    },
    explanations: ['Shifts 6, 7, 9 all <= 9.', 'Needs moves 1, 2, 3 -> cannot reuse shift 1 within 10 moves.'],
  }),

  // 19. Find Right Interval
  buildSpec({
    slug: 'find-right-interval',
    title: 'Find Right Interval',
    description: 'Given N intervals [start_i, end_i] with unique start_i, for each interval i find the index j such that start_j >= end_i and start_j is minimized (or -1 if none exists).',
    inputFormat: 'Line 1: N. Next N lines: `start end`.',
    outputFormat: 'N space-separated 0-based indices.',
    constraints: ['1 <= N <= 10^4', 'All start_i are unique'],
    primaryTopicId: 'searching', subtopicId: 'searching.lower-upper-bound', patternIds: ['binary-search'],
    difficultyScore: 4,
    referenceSolutions: {
      python: 'import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; iv=[(d[1+2*i],d[2+2*i]) for i in range(n)]\nst=sorted((iv[i][0],i) for i in range(n)); keys=[x[0] for x in st]; res=[]\nfor s,e in iv:\n    p=bisect.bisect_left(keys,e); res.append(st[p][1] if p<n else -1)\nprint(*res)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[][] st=new int[n][2]; int[] ends=new int[n]; for(int i=0;i<n;i++){st[i][0]=sc.nextInt();ends[i]=sc.nextInt();st[i][1]=i;} Arrays.sort(st,Comparator.comparingInt(a->a[0])); StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++){ int l=0,r=n; while(l<r){int m=(l+r)>>>1;if(st[m][0]>=ends[i])r=m;else l=m+1;} if(i>0)sb.append(" "); sb.append(l<n?st[l][1]:-1); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; cin>>n; vector<pair<int,int>> st(n); vector<int> ends(n); for(int i=0;i<n;i++){cin>>st[i].first>>ends[i];st[i].second=i;} sort(st.begin(),st.end()); for(int i=0;i<n;i++){auto it=lower_bound(st.begin(),st.end(),make_pair(ends[i],-1));cout<<(i?" ":"")<<(it==st.end()?-1:it->second);} cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int s,i;}P;\nint cmp(const void*x,const void*y){const P*a=x,*b=y;return(a->s>b->s)-(a->s<b->s);}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; P*st=malloc(sizeof(P)*n); int*ends=malloc(sizeof(int)*n); for(int i=0;i<n;i++){scanf("%d %d",&st[i].s,&ends[i]);st[i].i=i;} qsort(st,n,sizeof(P),cmp); for(int i=0;i<n;i++){int l=0,r=n;while(l<r){int m=l+(r-l)/2;if(st[m].s>=ends[i])r=m;else l=m+1;}printf("%s%d",i?" ":"",l<n?st[l].i:-1);} puts(""); free(st);free(ends); return 0; }\n',
    },
    pairs: [
      [[1,2]], [[3,4],[2,3],[1,2]], [[1,4],[2,3],[3,4]], [[1,1]], [[1,2],[2,3],[3,4]],
      [[5,6],[1,2],[3,4]], [[1,10],[2,3],[4,5]], [[-5,-1],[-1,3],[3,10]], [[10,20],[0,5],[5,10]],
      [[2,2],[1,1]], [[1,5],[2,3],[4,4]], [[0,1],[2,3],[4,5]], [[4,5],[2,3],[0,1]], [[1,2],[3,3]], [[7,8],[1,7]],
    ],
    makeCase: iv => { const st = iv.map(([s], i) => [s, i]).sort((a, b) => a[0] - b[0]); const res = iv.map(([, e]) => { const f = st.find(([s]) => s >= e); return f ? f[1] : -1; }); return { input: `${iv.length}\n${iv.map(p => p.join(' ')).join('\n')}\n`, output: `${res.join(' ')}\n` }; },
    explanations: ['No interval starts >= 2 -> -1.', 'Indices [-1, 0, 1].'],
  }),

  // 20. Queries on Number of Points Inside a Circle
  buildSpec({
    slug: 'queries-on-number-of-points-inside-a-circle',
    title: 'Count Points Inside Each Circle Query',
    description: 'Given N 2D points (px, py) and Q circle queries (cx, cy, r), for each query print the number of points with (px-cx)^2 + (py-cy)^2 <= r^2.',
    inputFormat: 'Line 1: N Q. Next N lines: `px py`. Next Q lines: `cx cy r`.',
    outputFormat: 'Q space-separated counts.',
    constraints: ['1 <= N, Q <= 500', '0 <= px, py, cx, cy, r <= 500'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'],
    difficultyScore: 2,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,q=d[0],d[1]; pts=[(d[2+2*i],d[3+2*i]) for i in range(n)]; idx=2+2*n; out=[]\nfor _ in range(q):\n    cx,cy,r=d[idx],d[idx+1],d[idx+2]; idx+=3; r2=r*r\n    out.append(str(sum(1 for px,py in pts if (px-cx)**2+(py-cy)**2<=r2)))\nprint(" ".join(out))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),q=sc.nextInt(); int[] px=new int[n],py=new int[n]; for(int i=0;i<n;i++){px[i]=sc.nextInt();py[i]=sc.nextInt();} StringBuilder sb=new StringBuilder(); for(int k=0;k<q;k++){ int cx=sc.nextInt(),cy=sc.nextInt(),r=sc.nextInt(),r2=r*r,c=0; for(int i=0;i<n;i++){int dx=px[i]-cx,dy=py[i]-cy;if(dx*dx+dy*dy<=r2)c++;} if(k>0)sb.append(" "); sb.append(c); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n,q; cin>>n>>q; vector<int> px(n),py(n); for(int i=0;i<n;i++)cin>>px[i]>>py[i]; for(int k=0;k<q;k++){int cx,cy,r;cin>>cx>>cy>>r;int r2=r*r,c=0;for(int i=0;i<n;i++){int dx=px[i]-cx,dy=py[i]-cy;if(dx*dx+dy*dy<=r2)c++;}cout<<(k?" ":"")<<c;} cout<<"\\n"; }\n',
      c: '#include <stdio.h>\nint px[505],py[505];\nint main(void){ int n,q; if(scanf("%d %d",&n,&q)!=2)return 0; for(int i=0;i<n;i++)scanf("%d %d",&px[i],&py[i]); for(int k=0;k<q;k++){int cx,cy,r;scanf("%d %d %d",&cx,&cy,&r);int r2=r*r,c=0;for(int i=0;i<n;i++){int dx=px[i]-cx,dy=py[i]-cy;if(dx*dx+dy*dy<=r2)c++;}printf("%s%d",k?" ":"",c);} puts(""); return 0; }\n',
    },
    pairs: [
      [[[1,3],[3,3],[5,3],[2,2]], [[2,3,1],[4,3,1],[1,1,2]]],
      [[[1,1],[2,2],[3,3],[4,4],[5,5]], [[1,2,2],[2,2,2],[4,3,2],[4,3,3]]],
      [[[0,0]], [[0,0,0],[1,0,0]]], [[[5,5],[5,5]], [[5,5,0]]], [[[10,10]], [[0,0,5]]],
      [[[3,4]], [[0,0,5],[0,0,4]]], [[[1,2],[3,4],[5,6]], [[3,4,10]]], [[[0,0],[0,1],[1,0]], [[0,0,1]]],
      [[[1,1],[2,2]], [[1,1,1],[2,2,1]]], [[[5,0]], [[0,0,5]]], [[[4,3]], [[0,0,5]]],
      [[[2,2],[3,3]], [[0,0,1]]], [[[0,0],[500,500]], [[250,250,400]]], [[[1,1]], [[1,1,1]]], [[[0,0],[0,5],[5,0]], [[0,0,5]]],
    ],
    makeCase: ([pts, qs]) => ({ input: `${pts.length} ${qs.length}\n${pts.map(p => p.join(' ')).join('\n')}\n${qs.map(q => q.join(' ')).join('\n')}\n`, output: `${qs.map(([cx, cy, r]) => pts.filter(([x, y]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r).length).join(' ')}\n` }),
    explanations: ['Counts are 3, 2, 2.', 'Counts are 2, 3, 2, 4.'],
  }),

  // 21. Smallest Value After Replacing With Sum of Prime Factors
  buildSpec({
    slug: 'smallest-value-after-replacing-with-sum-of-prime-factors',
    title: 'Smallest Value After Prime Factor Sum Replacement',
    description: 'Given an integer N >= 2, repeatedly replace N with the sum of its prime factors (with multiplicity) until N stops changing. Print the final value.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Final stable integer.',
    constraints: ['2 <= N <= 10^5'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', patternIds: ['number-theory'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'n=int(input())\nwhile True:\n    x=n; s=0; d=2\n    while d*d<=x:\n        while x%d==0: s+=d; x//=d\n        d+=1\n    if x>1: s+=x\n    if s==n: print(n); break\n    n=s\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ int n=new Scanner(System.in).nextInt(); while(true){int x=n,s=0;for(int d=2;d*d<=x;d++)while(x%d==0){s+=d;x/=d;}if(x>1)s+=x;if(s==n){System.out.println(n);return;}n=s;} } }\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main(){ int n; cin>>n; while(true){int x=n,s=0;for(int d=2;d*d<=x;d++)while(x%d==0){s+=d;x/=d;}if(x>1)s+=x;if(s==n){cout<<n<<"\\n";return 0;}n=s;} }\n',
      c: '#include <stdio.h>\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; while(1){int x=n,s=0;for(int d=2;d*d<=x;d++)while(x%d==0){s+=d;x/=d;}if(x>1)s+=x;if(s==n){printf("%d\\n",n);break;}n=s;} return 0; }\n',
    },
    pairs: [15, 3, 4, 2, 12, 100, 99999, 100000, 8, 9, 16, 27, 30, 49, 60],
    makeCase: n0 => { let n = n0; while (true) { let x = n, s = 0; for (let d = 2; d * d <= x; d++) while (x % d === 0) { s += d; x /= d; } if (x > 1) s += x; if (s === n) return { input: `${n0}\n`, output: `${n}\n` }; n = s; } },
    explanations: ['15 -> 3+5=8 -> 2+2+2=6 -> 2+3=5.', '4 -> 2+2=4 (fixed point).'],
  }),

  // 22. Number of Distinct Binary Strings After Applying Operations
  buildSpec({
    slug: 'number-of-distinct-binary-strings-after-applying-operations',
    title: 'Distinct Binary Strings After K-Flip Operations',
    description: 'Given a binary string S of length N and integer K (1 <= K <= N), you can flip any contiguous length-K substring any number of times. Print the number of distinct reachable strings modulo 10^9 + 7 (which equals 2^(N - K + 1) mod 10^9 + 7).',
    inputFormat: 'Line 1: N K. Line 2: Binary string S.',
    outputFormat: 'Integer count modulo 1000000007.',
    constraints: ['1 <= K <= N <= 10^5'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.powers', patternIds: ['modular-arithmetic'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nt=sys.stdin.read().split(); n,k=int(t[0]),int(t[1])\nprint(pow(2,n-k+1,1000000007))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); long n=sc.nextLong(),k=sc.nextLong(); sc.next(); long ans=1,b=2,e=n-k+1,M=1000000007L; while(e>0){if((e&1L)==1L)ans=(ans*b)%M;b=(b*b)%M;e>>=1;} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ long long n,k; string s; cin>>n>>k>>s; long long ans=1,b=2,e=n-k+1,M=1000000007LL; while(e>0){if(e&1LL)ans=(ans*b)%M;b=(b*b)%M;e>>=1;} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nchar s[100005];\nint main(void){ long long n,k; if(scanf("%lld %lld %100000s",&n,&k,s)!=3)return 0; long long ans=1,b=2,e=n-k+1,M=1000000007LL; while(e>0){if(e&1LL)ans=(ans*b)%M;b=(b*b)%M;e>>=1;} printf("%lld\\n",ans); return 0; }\n',
    },
    pairs: [[4,3,'1001'], [3,3,'101'], [1,1,'0'], [5,1,'10101'], [10,4,'0'.repeat(10)], [6,2,'110011'], [2,1,'01'], [2,2,'01'], [8,5,'11110000'], [20,10,'1'.repeat(20)], [50,1,'0'.repeat(50)], [100,2,'1'.repeat(100)], [7,3,'1010101'], [12,6,'010101010101'], [9,9,'111000111']],
    makeCase: ([n, k, s]) => { const M = 1000000007n; let ans = 1n, b = 2n, e = BigInt(n - k + 1); while (e > 0n) { if (e & 1n) ans = (ans * b) % M; b = (b * b) % M; e >>= 1n; } return { input: `${n} ${k}\n${s}\n`, output: `${ans}\n` }; },
    explanations: ['2^(4-3+1) = 4 distinct strings.', '2^(3-3+1) = 2 distinct strings.'],
  }),

  // 23. Number of Subarrays That Match a Pattern I
  buildSpec({
    slug: 'number-of-subarrays-that-match-a-pattern-i',
    title: 'Count Subarrays Matching Relative Pattern',
    description: 'Given an integer array nums of length N and a pattern array P of length M (values in {-1, 0, 1}), count subarrays of length M+1 whose adjacent comparisons match P (1 if next > prev, 0 if equal, -1 if next < prev).',
    inputFormat: 'Line 1: N M. Line 2: N integers. Line 3: M pattern integers.',
    outputFormat: 'Integer count.',
    constraints: ['2 <= N <= 1000', '1 <= M < N'],
    primaryTopicId: 'strings', subtopicId: 'strings.comparison', patternIds: ['string-matching'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; a=d[2:2+n]; p=d[2+n:2+n+m]\ndiff=[(1 if a[i+1]>a[i] else -1 if a[i+1]<a[i] else 0) for i in range(n-1)]\nprint(sum(1 for i in range(n-m) if diff[i:i+m]==p))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); int[] a=new int[n],p=new int[m]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); for(int i=0;i<m;i++)p[i]=sc.nextInt(); int ans=0; for(int i=0;i<n-m;i++){boolean ok=true;for(int k=0;k<m;k++){int d=Integer.compare(a[i+k+1],a[i+k]);if(d!=p[k]){ok=false;break;}}if(ok)ans++;} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n,m; cin>>n>>m; vector<int> a(n),p(m); for(int i=0;i<n;i++)cin>>a[i]; for(int i=0;i<m;i++)cin>>p[i]; int ans=0; for(int i=0;i<n-m;i++){bool ok=true;for(int k=0;k<m;k++){int d=(a[i+k+1]>a[i+k])-(a[i+k+1]<a[i+k]);if(d!=p[k]){ok=false;break;}}if(ok)ans++;} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint a[1005],p[1005];\nint main(void){ int n,m; if(scanf("%d %d",&n,&m)!=2)return 0; for(int i=0;i<n;i++)scanf("%d",&a[i]); for(int i=0;i<m;i++)scanf("%d",&p[i]); int ans=0; for(int i=0;i<n-m;i++){int ok=1;for(int k=0;k<m;k++){int d=(a[i+k+1]>a[i+k])-(a[i+k+1]<a[i+k]);if(d!=p[k]){ok=0;break;}}if(ok)ans++;} printf("%d\\n",ans); return 0; }\n',
    },
    pairs: [
      [[1,2,3,4,5,6], [1,1]], [[1,4,4,1,3,5,5,3], [1,0,-1]], [[1,2], [1]], [[2,1], [1]],
      [[5,5,5,5], [0,0]], [[1,3,2,4,3], [1,-1]], [[10,10,10], [1]], [[1,2,3,2,1], [1,1,-1]],
      [[3,2,1], [-1]], [[1,5,2,6,3], [1,-1,1]], [[4,4,5,5,6], [0,1]], [[9,8,7,6], [-1,-1]],
      [[1,2,1,2,1], [1,-1]], [[7,7,7], [0]], [[1,2,3,4], [1,1,1]],
    ],
    makeCase: ([a, p]) => { const d = a.slice(0, -1).map((v, i) => (a[i + 1] > v ? 1 : a[i + 1] < v ? -1 : 0)); let c = 0; for (let i = 0; i <= d.length - p.length; i++) if (p.every((v, k) => d[i + k] === v)) c++; return { input: `${a.length} ${p.length}\n${a.join(' ')}\n${p.join(' ')}\n`, output: `${c}\n` }; },
    explanations: ['4 subarrays of length 3 are strictly increasing.', '2 subarrays match [1, 0, -1].'],
  }),

  // 24. Minimum Number of Vertices to Reach All Nodes (DAG Zero In-Degree)
  buildSpec({
    slug: 'minimum-number-of-vertices-to-reach-all-nodes',
    title: 'Minimum Vertices to Reach All DAG Nodes',
    description: 'Given a Directed Acyclic Graph with N vertices (0..N-1) and M directed edges `u v`, find the smallest set of vertices from which all nodes in the graph are reachable (all nodes with in-degree 0), printed sorted ascending.',
    inputFormat: 'Line 1: N M. Next M lines: `u v`.',
    outputFormat: 'Sorted 0-based vertex IDs space-separated.',
    constraints: ['2 <= N <= 10^5', '1 <= M <= 10^5'],
    primaryTopicId: 'arrays', subtopicId: 'arrays.frequency', patternIds: ['traversal'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1]; ind=[0]*n\nfor i in range(m): ind[d[3+2*i]]+=1\nprint(*(i for i in range(n) if ind[i]==0))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(),m=sc.nextInt(); int[] ind=new int[n]; for(int i=0;i<m;i++){sc.nextInt();ind[sc.nextInt()]++;} StringBuilder sb=new StringBuilder(); for(int i=0;i<n;i++)if(ind[i]==0){if(sb.length()>0)sb.append(" ");sb.append(i);} System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n,m,u,v; cin>>n>>m; vector<int> ind(n,0); for(int i=0;i<m;i++){cin>>u>>v;ind[v]++;} bool f=true; for(int i=0;i<n;i++)if(ind[i]==0){cout<<(f?"":" ")<<i;f=false;} cout<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void){ int n,m,u,v; if(scanf("%d %d",&n,&m)!=2)return 0; int*ind=calloc(n,sizeof(int)); for(int i=0;i<m;i++){scanf("%d %d",&u,&v);ind[v]++;} int f=1; for(int i=0;i<n;i++)if(ind[i]==0){printf("%s%d",f?"":" ",i);f=0;} puts(""); free(ind); return 0; }\n',
    },
    pairs: [
      [6, [[0,1],[0,2],[2,5],[3,4],[4,2]]], [5, [[0,1],[2,1],[3,1],[1,4],[2,4]]], [2, [[0,1]]],
      [3, [[1,0],[2,0]]], [4, [[0,1],[1,2],[2,3]]], [4, [[3,2],[2,1],[1,0]]],
      [5, [[0,4],[1,4],[2,4],[3,4]]], [3, [[0,1],[0,2]]], [4, [[0,2],[1,3]]],
      [5, [[1,0],[2,0],[3,4]]], [6, [[0,1],[1,2],[3,4],[4,5]]], [2, [[1,0]]],
      [4, [[0,1],[0,2],[0,3]]], [5, [[4,3],[3,2],[2,1],[1,0]]], [3, [[0,2],[1,2]]],
    ],
    makeCase: ([n, edges]) => { const ind = Array(n).fill(0); for (const [, v] of edges) ind[v]++; const res = []; for (let i = 0; i < n; i++) if (ind[i] === 0) res.push(i); return { input: `${n} ${edges.length}\n${edges.map(e => e.join(' ')).join('\n')}\n`, output: `${res.join(' ')}\n` }; },
    explanations: ['Only vertices 0 and 3 have in-degree 0.', 'Vertices 0, 2, 3 have in-degree 0.'],
  }),

  // 25. Number of Divisible Triplet Sums
  buildSpec({
    slug: 'number-of-divisible-triplet-sums',
    title: 'Number of Divisible Triplet Sums',
    description: 'Given an integer array nums of length N and positive integer D, count triplets (i, j, k) with 0 <= i < j < k < N such that (nums[i] + nums[j] + nums[k]) % D == 0.',
    inputFormat: 'Line 1: N D. Line 2: N integers.',
    outputFormat: '64-bit integer count.',
    constraints: ['3 <= N <= 500', '1 <= D <= 10^9', '1 <= nums[i] <= 10^9'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['complement-lookup'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn,D=d[0],d[1]; a=[x%D for x in d[2:2+n]]; ans=0\nfor i in range(n):\n    need=(D-a[i])%D; cnt={}\n    for j in range(i+1,n):\n        ans+=cnt.get((need-a[j])%D,0); cnt[a[j]]=cnt.get(a[j],0)+1\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long D=sc.nextLong(); long[] a=new long[n]; for(int i=0;i<n;i++)a[i]=sc.nextLong()%D; long ans=0; for(int i=0;i<n;i++){ long need=(D-a[i])%D; Map<Long,Integer> mp=new HashMap<>(); for(int j=i+1;j<n;j++){ long rem=(need-a[j]+D)%D; ans+=mp.getOrDefault(rem,0); mp.put(a[j],mp.getOrDefault(a[j],0)+1); } } System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){ ios::sync_with_stdio(false); cin.tie(nullptr); int n; long long D; cin>>n>>D; vector<long long> a(n); for(int i=0;i<n;i++){cin>>a[i];a[i]%=D;} long long ans=0; for(int i=0;i<n;i++){ long long need=(D-a[i])%D; unordered_map<long long,int> mp; for(int j=i+1;j<n;j++){ ans+=mp[(need-a[j]+D)%D]; mp[a[j]]++; } } cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\nlong long a[505];\nint main(void){ int n; long long D; if(scanf("%d %lld",&n,&D)!=2)return 0; for(int i=0;i<n;i++){scanf("%lld",&a[i]);a[i]%=D;} long long ans=0; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){long long s=(a[i]+a[j])%D;for(int k=j+1;k<n;k++)if((s+a[k])%D==0)ans++;} printf("%lld\\n",ans); return 0; }\n',
    },
    pairs: [
      [[3,3,4,7,8], 5], [[3,3,3,3], 3], [[3,3,3,3], 6], [[1,2,3], 6], [[1,2,3], 7],
      [[5,5,5,5,5], 5], [[1,1,1,1], 2], [[2,4,6,8], 4], [[1000000000,1000000000,1000000000], 3],
      [[1,2,3,4,5,6], 3], [[10,20,30,40], 10], [[7,8,9], 1], [[2,2,2,2], 4], [[1,5,9,13], 3], [[4,8,12,16], 8],
    ],
    makeCase: ([a, D]) => { let ans = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) if ((a[i] + a[j] + a[k]) % D === 0) ans++; return { input: `${a.length} ${D}\n${a.join(' ')}\n`, output: `${ans}\n` }; },
    explanations: ['(3,4,8), (3,4,8), (4,7,8)? Wait: 3+4+8=15 -> 2 triplets + 1 -> 3.', 'All 4 choose 3 = 4 triplets divisible by 3.'],
  }),

  // 26. Lonely Pixel I
  buildSpec({
    slug: 'lonely-pixel-i',
    title: 'Lonely Pixel I',
    description: 'Given an R x C grid of \'B\' and \'W\' characters, count how many \'B\' cells are lonely (the only \'B\' in both their row and their column).',
    inputFormat: 'Line 1: R C. Next R lines: C-character strings.',
    outputFormat: 'Integer count of lonely \'B\' cells.',
    constraints: ['1 <= R, C <= 500'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['frequency-map'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nt=sys.stdin.read().split()\nr,c=int(t[0]),int(t[1]); g=t[2:2+r]\nrc=[row.count("B") for row in g]; cc=[sum(1 for i in range(r) if g[i][j]=="B") for j in range(c)]\nprint(sum(1 for i in range(r) for j in range(c) if g[i][j]=="B" and rc[i]==1 and cc[j]==1))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int r=sc.nextInt(),c=sc.nextInt(); String[] g=new String[r]; int[] rc=new int[r],cc=new int[c]; for(int i=0;i<r;i++){g[i]=sc.next();for(int j=0;j<c;j++)if(g[i].charAt(j)==\'B\'){rc[i]++;cc[j]++;}} int ans=0; for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g[i].charAt(j)==\'B\'&&rc[i]==1&&cc[j]==1)ans++; System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){ int r,c; cin>>r>>c; vector<string> g(r); vector<int> rc(r,0),cc(c,0); for(int i=0;i<r;i++){cin>>g[i];for(int j=0;j<c;j++)if(g[i][j]==\'B\'){rc[i]++;cc[j]++;}} int ans=0; for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g[i][j]==\'B\'&&rc[i]==1&&cc[j]==1)ans++; cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nchar g[505][505]; int rc[505],cc[505];\nint main(void){ int r,c; if(scanf("%d %d",&r,&c)!=2)return 0; for(int i=0;i<r;i++){scanf("%502s",g[i]);for(int j=0;j<c;j++)if(g[i][j]==\'B\'){rc[i]++;cc[j]++;}} int ans=0; for(int i=0;i<r;i++)for(int j=0;j<c;j++)if(g[i][j]==\'B\'&&rc[i]==1&&cc[j]==1)ans++; printf("%d\\n",ans); return 0; }\n',
    },
    pairs: [
      ['WWB','WBW','BWW'], ['BWW','BWW','WWB'], ['B'], ['W'], ['BB','BB'],
      ['BW','WB'], ['WWW','WWW'], ['BWB','WBW'], ['BWW','WBW','WWB'], ['BBB','WWW','BBB'],
      ['BWBW','WBWB'], ['WBBW'], ['W','B','W'], ['BBBB'], ['BWWW','WBWW','WWBW','WWWB'],
    ],
    makeCase: g => { const r = g.length, c = g[0].length, rc = g.map(row => row.split('').filter(x => x === 'B').length), cc = Array.from({ length: c }, (_, j) => g.filter(row => row[j] === 'B').length); let ans = 0; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (g[i][j] === 'B' && rc[i] === 1 && cc[j] === 1) ans++; return { input: `${r} ${c}\n${g.join('\n')}\n`, output: `${ans}\n` }; },
    explanations: ['All 3 B pixels are lonely.', 'Only bottom-right B is lonely -> 1.'],
  }),

  // 27. Minimum Area Rectangle
  buildSpec({
    slug: 'minimum-area-rectangle',
    title: 'Minimum Area Axis-Aligned Rectangle',
    description: 'Given N 2D integer points, find the minimum area of an axis-aligned rectangle formed from 4 of these points, or 0 if no such rectangle exists.',
    inputFormat: 'Line 1: N. Next N lines: `x y`.',
    outputFormat: 'Minimum integer area, or 0.',
    constraints: ['1 <= N <= 500', '0 <= x, y <= 40000'],
    primaryTopicId: 'hashing', subtopicId: 'hashing.hashset', patternIds: ['complement-lookup'],
    difficultyScore: 4,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]; pts=[(d[1+2*i],d[2+2*i]) for i in range(n)]; s=set(pts); ans=10**18\nfor i in range(n):\n    x1,y1=pts[i]\n    for j in range(i+1,n):\n        x2,y2=pts[j]\n        if x1!=x2 and y1!=y2 and (x1,y2) in s and (x2,y1) in s:\n            ans=min(ans,abs(x1-x2)*abs(y1-y2))\nprint(0 if ans>=10**18 else ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); long[] x=new long[n],y=new long[n]; Set<Long> s=new HashSet<>(); for(int i=0;i<n;i++){x[i]=sc.nextLong();y[i]=sc.nextLong();s.add((x[i]<<20)|y[i]);} long ans=Long.MAX_VALUE; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(x[i]!=x[j]&&y[i]!=y[j]&&s.contains((x[i]<<20)|y[j])&&s.contains((x[j]<<20)|y[i]))ans=Math.min(ans,Math.abs(x[i]-x[j])*Math.abs(y[i]-y[j])); System.out.println(ans==Long.MAX_VALUE?0:ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <unordered_set>\n#include <cmath>\n#include <climits>\nusing namespace std;\nint main(){ int n; cin>>n; vector<long long> x(n),y(n); unordered_set<long long> s; for(int i=0;i<n;i++){cin>>x[i]>>y[i];s.insert((x[i]<<20)|y[i]);} long long ans=LLONG_MAX; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(x[i]!=x[j]&&y[i]!=y[j]&&s.count((x[i]<<20)|y[j])&&s.count((x[j]<<20)|y[i]))ans=min(ans,llabs(x[i]-x[j])*llabs(y[i]-y[j])); cout<<(ans==LLONG_MAX?0:ans)<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <stdlib.h>\n#include <limits.h>\ntypedef struct{long long x,y;}P;\nint cmp(const void*a,const void*b){const P*p=a,*q=b;if(p->x!=q->x)return(p->x>q->x)-(p->x<q->x);return(p->y>q->y)-(p->y<q->y);}\nint has(P*p,int n,long long x,long long y){int l=0,r=n-1;while(l<=r){int m=(l+r)/2;if(p[m].x==x&&p[m].y==y)return 1;if(p[m].x<x||(p[m].x==x&&p[m].y<y))l=m+1;else r=m-1;}return 0;}\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; P*p=malloc(sizeof(P)*n); for(int i=0;i<n;i++)scanf("%lld %lld",&p[i].x,&p[i].y); qsort(p,n,sizeof(P),cmp); long long ans=LLONG_MAX; for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(p[i].x!=p[j].x&&p[i].y!=p[j].y&&has(p,n,p[i].x,p[j].y)&&has(p,n,p[j].x,p[i].y)){long long a=llabs(p[i].x-p[j].x)*llabs(p[i].y-p[j].y);if(a<ans)ans=a;} printf("%lld\\n",ans==LLONG_MAX?0:ans); free(p); return 0; }\n',
    },
    pairs: [
      [[1,1],[1,3],[3,1],[3,3],[2,2]], [[1,1],[1,3],[3,1],[3,3],[4,1],[4,3]], [[0,0],[1,1],[2,2]],
      [[0,0],[0,1],[1,0]], [[0,0],[0,5],[5,0],[5,5]], [[0,0],[0,2],[2,0],[2,2],[0,1],[2,1]],
      [[40000,40000],[0,0],[40000,0],[0,40000]], [[1,2],[1,4],[3,2],[3,4]], [[1,1]],
      [[0,0],[0,10],[1,0],[1,10],[5,0],[5,10]], [[2,3],[2,7],[5,3],[5,7]], [[1,1],[2,2],[1,2]],
      [[0,0],[0,3],[4,0],[4,3],[2,0],[2,3]], [[10,10],[10,20],[20,10],[20,20]], [[0,1],[1,0],[1,2],[2,1]],
    ],
    makeCase: pts => { const s = new Set(pts.map(p => `${p[0]},${p[1]}`)); let ans = Infinity; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (pts[i][0] !== pts[j][0] && pts[i][1] !== pts[j][1] && s.has(`${pts[i][0]},${pts[j][1]}`) && s.has(`${pts[j][0]},${pts[i][1]}`)) ans = Math.min(ans, Math.abs(pts[i][0] - pts[j][0]) * Math.abs(pts[i][1] - pts[j][1])); return { input: `${pts.length}\n${pts.map(p => p.join(' ')).join('\n')}\n`, output: `${ans === Infinity ? 0 : ans}\n` }; },
    explanations: ['2x2 square has area 4.', '1x2 rectangle between x=3 and x=4 has area 2.'],
  }),

  // 28. Fraction Addition and Subtraction
  buildSpec({
    slug: 'fraction-addition-and-subtraction',
    title: 'Fraction Addition and Subtraction',
    description: 'Given a non-empty expression string of fractions (e.g. `"-1/2+1/2+1/3"`), evaluate the exact sum as an irreducible fraction `"num/den"` (with positive denominator; integer `k` formatted as `"k/1"`).',
    inputFormat: 'Single expression string.',
    outputFormat: 'Irreducible fraction `num/den`.',
    constraints: ['1 <= terms <= 10', '1 <= denominator <= 10'],
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['number-theory'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import re,math\ns=input().strip(); num,den=0,1\nfor a,b in re.findall(r"([+-]?\\d+)/(\\d+)",s):\n    a,b=int(a),int(b); num=num*b+a*den; den*=b\n    g=math.gcd(abs(num),den); num//=g; den//=g\nprint(f"{num}/{den}")\n',
      java: 'import java.util.*; public class Solution { static long gcd(long a,long b){return b==0?a:gcd(b,a%b);} public static void main(String[] args){ String s=new Scanner(System.in).next(); long num=0,den=1; int i=0,n=s.length(); while(i<n){ long sign=1; if(s.charAt(i)==\'+\'||s.charAt(i)==\'-\'){if(s.charAt(i)==\'-\')sign=-1;i++;} long a=0,b=0; while(s.charAt(i)!=\'/\')a=a*10+(s.charAt(i++)-\'0\'); i++; while(i<n&&Character.isDigit(s.charAt(i)))b=b*10+(s.charAt(i++)-\'0\'); num=num*b+sign*a*den; den*=b; long g=gcd(Math.abs(num),den); num/=g; den/=g; } System.out.println(num+"/"+den); } }\n',
      cpp: '#include <iostream>\n#include <string>\n#include <numeric>\n#include <cctype>\n#include <cmath>\nusing namespace std;\nint main(){ string s; cin>>s; long long num=0,den=1; size_t i=0,n=s.size(); while(i<n){ long long sg=1; if(s[i]==\'+\'||s[i]==\'-\'){if(s[i]==\'-\')sg=-1;i++;} long long a=0,b=0; while(s[i]!=\'/\')a=a*10+(s[i++]-\'0\'); i++; while(i<n&&isdigit((unsigned char)s[i]))b=b*10+(s[i++]-\'0\'); num=num*b+sg*a*den; den*=b; long long g=gcd(llabs(num),den); num/=g; den/=g; } cout<<num<<"/"<<den<<"\\n"; }\n',
      c: '#include <stdio.h>\n#include <ctype.h>\n#include <stdlib.h>\nlong long gcd(long long a,long long b){return b==0?a:gcd(b,a%b);}\nchar s[256];\nint main(void){ if(scanf("%250s",s)!=1)return 0; long long num=0,den=1; int i=0; while(s[i]){ long long sg=1; if(s[i]==\'+\'||s[i]==\'-\'){if(s[i]==\'-\')sg=-1;i++;} long long a=0,b=0; while(s[i]!=\'/\')a=a*10+(s[i++]-\'0\'); i++; while(s[i]&&isdigit((unsigned char)s[i]))b=b*10+(s[i++]-\'0\'); num=num*b+sg*a*den; den*=b; long long g=gcd(llabs(num),den); num/=g; den/=g; } printf("%lld/%lld\\n",num,den); return 0; }\n',
    },
    pairs: ['-1/2+1/2',' -1/2+1/2+1/3'.trim(),'1/3-1/2','5/3+1/3','0/1','1/2+1/3+1/6','7/10-3/10','-4/5-1/5','1/1+1/1','2/3-2/3','1/4+1/4+1/4+1/4','9/10+1/10','-1/3-1/6','3/8+5/8','1/7+2/7-3/7'],
    makeCase: str => { const gcd = (a, b) => (b === 0n ? a : gcd(b, a % b)); let num = 0n, den = 1n; for (const [, sa, sb] of str.matchAll(/([+-]?\d+)\/(\d+)/g)) { const a = BigInt(sa), b = BigInt(sb); num = num * b + a * den; den *= b; const g = gcd(num < 0n ? -num : num, den); num /= g; den /= g; } return { input: `${str}\n`, output: `${num}/${den}\n` }; },
    explanations: ['-1/2 + 1/2 = 0/1.', 'Result is 1/3.'],
  }),

  // 29. Largest Time for Given Digits
  buildSpec({
    slug: 'largest-time-for-given-digits',
    title: 'Largest 24-Hour Time From 4 Digits',
    description: 'Given 4 digits in [0..9], find the largest valid 24-hour time `"HH:MM"` (`00:00` to `23:59`) that can be formed using each digit exactly once, or `INVALID` if impossible.',
    inputFormat: 'Four space-separated integers.',
    outputFormat: 'Formatted `"HH:MM"` or `INVALID`.',
    constraints: ['0 <= d[i] <= 9'],
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.digits', patternIds: ['permutations'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'from itertools import permutations\nd=list(map(int,input().split())); best=-1\nfor a,b,c,e in permutations(d):\n    h=a*10+b; m=c*10+e\n    if h<24 and m<60: best=max(best,h*60+m)\nprint("INVALID" if best<0 else f"{best//60:02d}:{best%60:02d}")\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int[] d=new int[4]; for(int i=0;i<4;i++)d[i]=sc.nextInt(); int best=-1; for(int i=0;i<4;i++)for(int j=0;j<4;j++)if(j!=i)for(int k=0;k<4;k++)if(k!=i&&k!=j){int l=6-i-j-k,h=d[i]*10+d[j],m=d[k]*10+d[l];if(h<24&&m<60)best=Math.max(best,h*60+m);} System.out.println(best<0?"INVALID":String.format("%02d:%02d",best/60,best%60)); } }\n',
      cpp: '#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){ int d[4],best=-1; for(int i=0;i<4;i++)cin>>d[i]; for(int i=0;i<4;i++)for(int j=0;j<4;j++)if(j!=i)for(int k=0;k<4;k++)if(k!=i&&k!=j){int l=6-i-j-k,h=d[i]*10+d[j],m=d[k]*10+d[l];if(h<24&&m<60)best=max(best,h*60+m);} if(best<0)cout<<"INVALID\\n"; else printf("%02d:%02d\\n",best/60,best%60); }\n',
      c: '#include <stdio.h>\nint main(void){ int d[4],best=-1; for(int i=0;i<4;i++)if(scanf("%d",&d[i])!=1)return 0; for(int i=0;i<4;i++)for(int j=0;j<4;j++)if(j!=i)for(int k=0;k<4;k++)if(k!=i&&k!=j){int l=6-i-j-k,h=d[i]*10+d[j],m=d[k]*10+d[l];if(h<24&&m<60&&h*60+m>best)best=h*60+m;} if(best<0)puts("INVALID"); else printf("%02d:%02d\\n",best/60,best%60); return 0; }\n',
    },
    pairs: [[1,2,3,4],[5,5,5,5],[0,0,0,0],[0,0,1,0],[2,0,6,6],[1,9,6,0],[2,3,5,9],[9,9,9,9],[0,4,0,0],[2,4,0,0],[1,2,9,9],[0,0,0,9],[2,3,6,0],[1,8,5,9],[4,3,2,1]],
    makeCase: d => { let best = -1; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (j !== i) for (let k = 0; k < 4; k++) if (k !== i && k !== j) { const l = 6 - i - j - k, h = d[i] * 10 + d[j], m = d[k] * 10 + d[l]; if (h < 24 && m < 60) best = Math.max(best, h * 60 + m); } return { input: `${d.join(' ')}\n`, output: `${best < 0 ? 'INVALID' : `${String(Math.floor(best / 60)).padStart(2, '0')}:${String(best % 60).padStart(2, '0')}`}\n` }; },
    explanations: ['23:41 is the largest valid time.', '55:55 is invalid -> INVALID.'],
  }),

  // 30. Count the Number of Incremovable Subarrays I
  buildSpec({
    slug: 'count-the-number-of-incremovable-subarrays-i',
    title: 'Count Incremovable Subarrays',
    description: 'Given an integer array nums of length N, count the number of non-empty contiguous subarrays whose removal leaves the remaining elements strictly increasing (an empty remaining array counts as strictly increasing).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Integer count.',
    constraints: ['1 <= N <= 500', '1 <= nums[i] <= 10^9'],
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['opposite-pointers'],
    difficultyScore: 3,
    referenceSolutions: {
      python: 'import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]; n=len(a)\nl=0\nwhile l+1<n and a[l]<a[l+1]: l+=1\nif l==n-1: print(n*(n+1)//2); raise SystemExit\nr=n-1\nwhile r>0 and a[r-1]<a[r]: r-=1\nans=(n-r)+1; j=r\nfor i in range(l+1):\n    while j<n and a[j]<=a[i]: j+=1\n    ans+=(n-j)+1\nprint(ans)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ Scanner sc=new Scanner(System.in); int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++)a[i]=sc.nextInt(); int l=0; while(l+1<n&&a[l]<a[l+1])l++; if(l==n-1){System.out.println((long)n*(n+1)/2);return;} int r=n-1; while(r>0&&a[r-1]<a[r])r--; long ans=(n-r)+1; int j=r; for(int i=0;i<=l;i++){while(j<n&&a[j]<=a[i])j++;ans+=(n-j)+1;} System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){ int n; cin>>n; vector<int> a(n); for(int i=0;i<n;i++)cin>>a[i]; int l=0; while(l+1<n&&a[l]<a[l+1])l++; if(l==n-1){cout<<(long long)n*(n+1)/2<<"\\n";return 0;} int r=n-1; while(r>0&&a[r-1]<a[r])r--; long long ans=(n-r)+1; int j=r; for(int i=0;i<=l;i++){while(j<n&&a[j]<=a[i])j++;ans+=(n-j)+1;} cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint a[505];\nint main(void){ int n; if(scanf("%d",&n)!=1)return 0; for(int i=0;i<n;i++)scanf("%d",&a[i]); int l=0; while(l+1<n&&a[l]<a[l+1])l++; if(l==n-1){printf("%lld\\n",(long long)n*(n+1)/2);return 0;} int r=n-1; while(r>0&&a[r-1]<a[r])r--; long long ans=(n-r)+1; int j=r; for(int i=0;i<=l;i++){while(j<n&&a[j]<=a[i])j++;ans+=(n-j)+1;} printf("%lld\\n",ans); return 0; }\n',
    },
    pairs: [[1,2,3,4], [6,5,7,8], [8,7,6,6], [5], [1,1], [1,2,1], [2,1,2], [1,3,2,4], [5,4,3,2,1], [1,2,5,3,4], [10,1,2,3], [1,2,3,0], [4,4,4], [1,5,2,6], [1,2,4,3,5]],
    makeCase: a => { let c = 0; for (let l = 0; l < a.length; l++) for (let r = l; r < a.length; r++) { const rem = [...a.slice(0, l), ...a.slice(r + 1)]; if (rem.every((v, i) => i === 0 || v > rem[i - 1])) c++; } return { input: `${a.length}\n${a.join(' ')}\n`, output: `${c}\n` }; },
    explanations: ['All 10 subarrays leave a strictly increasing remainder.', '7 incremovable subarrays.'],
  }),
];

module.exports = { beginnerLegacyRepairBatch7 };
