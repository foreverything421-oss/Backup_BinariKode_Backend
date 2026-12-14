// Quarantine Resolution Batch (2 four-language problems resolving image-dependent legacy quarantines)
// 1. Alphabet Board Path (text-based 6x5 board + deterministic U/L-before-D/R shortest path contract)
// 2. Knight Dialer (text-based 4x3 keypad + exact knight move graph mod 10^9 + 7)

const makeCases = (pairs, fn) => pairs.map((row, idx) => {
  const { input, output } = fn(row);
  const disclosure = idx < 2 ? 'public_sample' : idx < 5 ? 'debugging' : 'protected';
  return { input, expectedOutput: output, disclosure, isHidden: disclosure !== 'public_sample' };
});

const fourLangStarters = (comment) => ({
  python: `import sys\n\ndef main():\n    # ${comment}\n    pass\n\nif __name__ == "__main__":\n    main()\n`,
  java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // ${comment}\n        sc.close();\n    }\n}\n`,
  cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() {\n    // ${comment}\n    return 0;\n}\n`,
  c: `#include <stdio.h>\nint main(void) {\n    /* ${comment} */\n    return 0;\n}\n`,
});

const quarantineResolutionBatch = [
  {
    masterQuestionId: 'mq_alphabet-board-path',
    kind: 'programming',
    title: 'Alphabet Board Path',
    slug: 'alphabet-board-path',
    description:
      'On an alphabet board defined explicitly by the 6 rows:\n' +
      'Row 0: "abcde"\nRow 1: "fghij"\nRow 2: "klmno"\nRow 3: "pqrst"\nRow 4: "uvwxy"\nRow 5: "z" (column 0 only; columns 1..4 on row 5 do not exist)\n' +
      'You start at (0, 0) on \'a\'. Allowed moves: \'U\' (row-1), \'D\' (row+1), \'L\' (col-1), \'R\' (col+1) staying on valid board cells, and \'!\' to append the current cell\'s character. ' +
      'Given a lowercase string `target`, emit the minimum-length command sequence to spell `target`. To ensure uniqueness, always perform vertical \'U\' before \'R\', horizontal \'L\' before \'D\' (order per step: \'U\', \'L\', \'R\', \'D\', then \'!\').',
    inputFormat: 'Single lowercase string target.',
    outputFormat: 'Command string consisting of U, D, L, R, and !.',
    constraints: ['1 <= |target| <= 100', 'target consists only of lowercase English letters a-z'],
    difficulty: 'Medium',
    status: 'draft',
    isAssessmentOnly: false,
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: 'batches/quarantineResolutionBatch.v1.js:alphabet-board-path',
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: 'repository:quarantineResolutionBatch.v1.js#alphabet-board-path',
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level: 'beginner',
      stage: 'core_learning',
      primaryTopicId: 'strings',
      secondaryTopicIds: [],
      subtopicIds: ['strings.traversal'],
      objectiveIds: ['strings.traversal.apply'],
      patternIds: ['traversal'],
      prerequisiteIds: [],
      difficultyScore: 4,
      estimatedTimeMinutes: 20,
      usage: ['core-learning'],
      pool: 'public_practice',
      reviewStatus: 'draft',
    },
    timeLimitMs: 5000,
    memoryLimitKb: 262144,
    comparatorConfig: { mode: 'trimmed_exact', caseSensitive: true },
    starterCode: fourLangStarters('Alphabet Board Path'),
    referenceLanguage: 'python',
    referenceSolution: 's=input().strip()\nr=c=0; out=[]\nfor ch in s:\n    idx=ord(ch)-97; nr,nc=idx//5,idx%5\n    if nr<r: out.append("U"*(r-nr))\n    if nc<c: out.append("L"*(c-nc))\n    if nc>c: out.append("R"*(nc-c))\n    if nr>r: out.append("D"*(nr-r))\n    out.append("!"); r,c=nr,nc\nprint("".join(out))\n',
    referenceSolutions: {
      version: 1,
      python: 's=input().strip()\nr=c=0; out=[]\nfor ch in s:\n    idx=ord(ch)-97; nr,nc=idx//5,idx%5\n    if nr<r: out.append("U"*(r-nr))\n    if nc<c: out.append("L"*(c-nc))\n    if nc>c: out.append("R"*(nc-c))\n    if nr>r: out.append("D"*(nr-r))\n    out.append("!"); r,c=nr,nc\nprint("".join(out))\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ String s=new Scanner(System.in).next(); int r=0,c=0; StringBuilder sb=new StringBuilder(); for(int i=0;i<s.length();i++){ int idx=s.charAt(i)-\'a\', nr=idx/5, nc=idx%5; while(r>nr){sb.append(\'U\');r--;} while(c>nc){sb.append(\'L\');c--;} while(c<nc){sb.append(\'R\');c++;} while(r<nr){sb.append(\'D\');r++;} sb.append(\'!\'); } System.out.println(sb); } }\n',
      cpp: '#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ string s,out; cin>>s; int r=0,c=0; for(char ch:s){ int idx=ch-\'a\', nr=idx/5, nc=idx%5; while(r>nr){out+=\'U\';r--;} while(c>nc){out+=\'L\';c--;} while(c<nc){out+=\'R\';c++;} while(r<nr){out+=\'D\';r++;} out+=\'!\'; } cout<<out<<"\\n"; }\n',
      c: '#include <stdio.h>\nchar s[128];\nint main(void){ if(scanf("%120s",s)==1){ int r=0,c=0; for(int i=0;s[i];i++){ int idx=s[i]-\'a\', nr=idx/5, nc=idx%5; while(r>nr){putchar(\'U\');r--;} while(c>nc){putchar(\'L\');c--;} while(c<nc){putchar(\'R\');c++;} while(r<nr){putchar(\'D\');r++;} putchar(\'!\'); } putchar(\'\\n\'); } return 0; }\n',
    },
    extraWrongSolutions: {
      // Moves D before L, which steps out of bounds on row 5 when targeting 'z' from columns 1..4
      python: [{ name: 'wrong_d_before_l_order', code: 's=input().strip()\nr=c=0; out=[]\nfor ch in s:\n    idx=ord(ch)-97; nr,nc=idx//5,idx%5\n    out.append("D"*max(0,nr-r)+"U"*max(0,r-nr)+"R"*max(0,nc-c)+"L"*max(0,c-nc)+"!")\n    r,c=nr,nc\nprint("".join(out))\n' }],
    },
    ...(() => {
      const pairs = ['leet', 'code', 'z', 'zz', 'az', 'ez', 'ze', 'a', 'abcde', 'zaza', 'xyz', 'binarikode', 'hello', 'queen', 'zebra'];
      const testCases = makeCases(pairs, s => {
        let r = 0, c = 0, out = '';
        for (const ch of s) {
          const idx = ch.charCodeAt(0) - 97, nr = Math.floor(idx / 5), nc = idx % 5;
          while (r > nr) { out += 'U'; r--; }
          while (c > nc) { out += 'L'; c--; }
          while (c < nc) { out += 'R'; c++; }
          while (r < nr) { out += 'D'; r++; }
          out += '!';
        }
        return { input: `${s}\n`, output: `${out}\n` };
      });
      return {
        testCases,
        examples: testCases.slice(0, 2).map((tc, i) => ({
          input: tc.input, output: tc.expectedOutput,
          explanation: i === 0 ? 'Move from a -> l -> e -> e -> t following U/L before R/D.' : 'Move from a -> c -> o -> d -> e.',
        })),
      };
    })(),
    hints: ['Moving U and L before R and D guarantees you never step onto invalid cells (5, 1..4) around z.'],
  },

  {
    masterQuestionId: 'mq_knight-dialer',
    kind: 'programming',
    title: 'Knight Dialer',
    slug: 'knight-dialer',
    description:
      'Consider a standard 4x3 numeric phone keypad:\n' +
      'Row 0: 1  2  3\nRow 1: 4  5  6\nRow 2: 7  8  9\nRow 3: *  0  #\n' +
      'A chess knight may be placed on any digit 0..9 initially and must perform N - 1 valid L-shaped knight jumps (2 cells along one axis, 1 cell along the perpendicular axis), landing only on digits 0..9 (never * or #). ' +
      'Given N, print the total number of distinct length-N phone numbers modulo 10^9 + 7.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Integer count modulo 1000000007.',
    constraints: ['1 <= N <= 5000'],
    difficulty: 'Medium',
    status: 'draft',
    isAssessmentOnly: false,
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: 'batches/quarantineResolutionBatch.v1.js:knight-dialer',
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: 'repository:quarantineResolutionBatch.v1.js#knight-dialer',
      reviewStatus: 'pending',
    },
    learning: {
      taxonomyVersion: 1,
      level: 'advanced',
      stage: 'core_learning',
      primaryTopicId: 'dynamic-programming',
      secondaryTopicIds: [],
      subtopicIds: ['dynamic-programming.one-dimensional'],
      objectiveIds: ['dynamic-programming.one-dimensional.apply'],
      patternIds: ['memoization'],
      prerequisiteIds: [],
      difficultyScore: 6,
      estimatedTimeMinutes: 25,
      usage: ['core-learning'],
      pool: 'public_practice',
      reviewStatus: 'draft',
    },
    timeLimitMs: 5000,
    memoryLimitKb: 262144,
    comparatorConfig: { mode: 'trimmed_exact', caseSensitive: true },
    starterCode: fourLangStarters('Knight Dialer'),
    referenceLanguage: 'python',
    referenceSolution: 'MOD=1000000007\nn=int(input())\nmv=[[4,6],[6,8],[7,9],[4,8],[0,3,9],[],[0,1,7],[2,6],[1,3],[2,4]]\ndp=[1]*10\nfor _ in range(n-1):\n    ndp=[0]*10\n    for u in range(10):\n        for v in mv[u]: ndp[v]=(ndp[v]+dp[u])%MOD\n    dp=ndp\nprint(sum(dp)%MOD)\n',
    referenceSolutions: {
      version: 1,
      python: 'MOD=1000000007\nn=int(input())\nmv=[[4,6],[6,8],[7,9],[4,8],[0,3,9],[],[0,1,7],[2,6],[1,3],[2,4]]\ndp=[1]*10\nfor _ in range(n-1):\n    ndp=[0]*10\n    for u in range(10):\n        for v in mv[u]: ndp[v]=(ndp[v]+dp[u])%MOD\n    dp=ndp\nprint(sum(dp)%MOD)\n',
      java: 'import java.util.*; public class Solution { public static void main(String[] args){ final long MOD=1000000007L; int n=new Scanner(System.in).nextInt(); int[][] mv={{4,6},{6,8},{7,9},{4,8},{0,3,9},{},{0,1,7},{2,6},{1,3},{2,4}}; long[] dp=new long[10]; Arrays.fill(dp,1L); for(int step=1;step<n;step++){ long[] ndp=new long[10]; for(int u=0;u<10;u++) for(int v:mv[u]) ndp[v]=(ndp[v]+dp[u])%MOD; dp=ndp; } long ans=0; for(long x:dp) ans=(ans+x)%MOD; System.out.println(ans); } }\n',
      cpp: '#include <iostream>\n#include <vector>\n#include <array>\nusing namespace std;\nint main(){ const long long MOD=1000000007LL; int n; cin>>n; vector<vector<int>> mv={{4,6},{6,8},{7,9},{4,8},{0,3,9},{},{0,1,7},{2,6},{1,3},{2,4}}; array<long long,10> dp; dp.fill(1); for(int s=1;s<n;s++){ array<long long,10> ndp{}; for(int u=0;u<10;u++) for(int v:mv[u]) ndp[v]=(ndp[v]+dp[u])%MOD; dp=ndp; } long long ans=0; for(long long x:dp) ans=(ans+x)%MOD; cout<<ans<<"\\n"; }\n',
      c: '#include <stdio.h>\nint main(void){ const long long MOD=1000000007LL; int n; if(scanf("%d",&n)!=1)return 0; int mv[10][4]={{4,6,-1},{6,8,-1},{7,9,-1},{4,8,-1},{0,3,9,-1},{-1},{0,1,7,-1},{2,6,-1},{1,3,-1},{2,4,-1}}; long long dp[10]; for(int i=0;i<10;i++)dp[i]=1; for(int s=1;s<n;s++){ long long ndp[10]={0}; for(int u=0;u<10;u++) for(int k=0;mv[u][k]!=-1;k++){ int v=mv[u][k]; ndp[v]=(ndp[v]+dp[u])%MOD; } for(int i=0;i<10;i++)dp[i]=ndp[i]; } long long ans=0; for(int i=0;i<10;i++) ans=(ans+dp[i])%MOD; printf("%lld\\n",ans); return 0; }\n',
    },
    extraWrongSolutions: {
      // Forgets that digit 5 has 0 valid moves and treats 5 as self-looping or misses mod
      python: [{ name: 'wrong_no_mod_overflow_or_5', code: 'n=int(input())\nmv=[[4,6],[6,8],[7,9],[4,8],[0,3,9],[5],[0,1,7],[2,6],[1,3],[2,4]]\ndp=[1]*10\nfor _ in range(n-1):\n    ndp=[0]*10\n    for u in range(10):\n        for v in mv[u]: ndp[v]=(ndp[v]+dp[u])%1000000007\n    dp=ndp\nprint(sum(dp)%1000000007)\n' }],
    },
    ...(() => {
      const pairs = [1, 2, 3, 4, 5, 6, 10, 20, 50, 100, 313, 500, 1000, 3131, 5000];
      const MOD = 1000000007n;
      const mv = [[4,6],[6,8],[7,9],[4,8],[0,3,9],[],[0,1,7],[2,6],[1,3],[2,4]];
      const testCases = makeCases(pairs, n => {
        let dp = Array(10).fill(1n);
        for (let s = 1; s < n; s++) {
          const ndp = Array(10).fill(0n);
          for (let u = 0; u < 10; u++) for (const v of mv[u]) ndp[v] = (ndp[v] + dp[u]) % MOD;
          dp = ndp;
        }
        const ans = dp.reduce((a, b) => (a + b) % MOD, 0n);
        return { input: `${n}\n`, output: `${ans}\n` };
      });
      return {
        testCases,
        examples: testCases.slice(0, 2).map((tc, i) => ({
          input: tc.input, output: tc.expectedOutput,
          explanation: i === 0 ? 'All 10 single digits 0..9 are valid.' : '20 valid 2-digit knight paths.',
        })),
      };
    })(),
    hints: ['Digit 5 has zero outgoing knight moves; track dp[digit] over N-1 transitions modulo 10^9+7.'],
  },
];

module.exports = { quarantineResolutionBatch };
