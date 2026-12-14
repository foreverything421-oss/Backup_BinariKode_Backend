const makeCases = (pairs, fn) => pairs.map((row, idx) => {
  const { input, output } = fn(row);
  const disclosure = idx < 2 ? 'public_sample' : idx < 5 ? 'debugging' : 'protected';
  return { input, expectedOutput: String(output), disclosure, isHidden: disclosure !== 'public_sample' };
});

const fourLangStarters = (comment) => ({
  python: `import sys\n\ndef main():\n    # ${comment}\n    pass\n\nif __name__ == "__main__":\n    main()\n`,
  java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // ${comment}\n        sc.close();\n    }\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    // ${comment}\n    return 0;\n}\n`,
  c: `#include <stdio.h>\nint main(void) {\n    /* ${comment} */\n    return 0;\n}\n`,
});

const buildBegSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds = ['state-transition'],
  difficultyScore = 3, estimatedTimeMinutes = 20,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Check edge cases like empty/single-character inputs and exact boundaries.', 'Use frequency counting, modular arithmetic, or two pointers.'],
}) => {
  const testCases = makeCases(pairs, makeCase);
  const normalizedExtraWrong = {};
  for (const [lang, val] of Object.entries(extraWrongSolutions || {})) {
    if (Array.isArray(val)) normalizedExtraWrong[lang] = val;
    else if (typeof val === 'string' && val.trim()) normalizedExtraWrong[lang] = [{ name: `${slug}_wrong_${lang}`, code: val }];
  }
  return {
    masterQuestionId: `mq_${slug}`,
    kind: 'programming',
    title, slug, description, inputFormat, outputFormat, constraints,
    difficulty: difficultyScore >= 5 ? 'Medium' : 'Easy',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: `batches/beginnerLegacyRepairBatch13D.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13D.v1.js#${slug}`,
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
      input: tc.input, output: tc.expectedOutput, explanation: explanations[i] || 'Follows the problem specification.',
    })),
    hints,
    starterCode: fourLangStarters(title),
    referenceLanguage: 'python',
    referenceSolution: referenceSolutions.python,
    referenceSolutions: { ...referenceSolutions, version: 1 },
    extraWrongSolutions: normalizedExtraWrong,
    testCases,
  };
};

let seed = 13042026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13D = [];

// 1. calculate-amount-paid-in-taxes
{
  const solve = (br, inc) => {
    let prev = 0, tax = 0;
    for (const [u, p] of br) {
      if (inc <= prev) break;
      tax += (Math.min(inc, u) - prev) * (p / 100);
      prev = u;
    }
    return tax.toFixed(5);
  };
  const cases = [
    [[[3, 50], [7, 10], [12, 25]], 10],
    [[[1, 0], [4, 25], [5, 50]], 2],
    [[[2, 50]], 0],
  ];
  for (let i = 0; i < 17; i++) {
    const k = 1 + rnd(5), br = [];
    let u = 1 + rnd(5);
    for (let j = 0; j < k; j++) { br.push([u, rnd(101)]); u += 1 + rnd(8); }
    cases.push([br, rnd(u + 1)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nk=d[0];inc=d[2+2*k];prev=0;tax=0.0\nfor i in range(k):\n    u,p=d[2+2*i],d[3+2*i]\n    if inc<=prev:break\n    tax+=(min(inc,u)-prev)*p/100.0;prev=u\nprint(f"{tax:.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();sc.nextInt();int[][]br=new int[k][2];for(int i=0;i<k;i++){br[i][0]=sc.nextInt();br[i][1]=sc.nextInt();}int inc=sc.nextInt(),prev=0;double tax=0;for(int[]b:br){if(inc<=prev)break;tax+=(Math.min(inc,b[0])-prev)*b[1]/100.0;prev=b[0];}System.out.printf("%.5f%n",tax);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <iomanip>\n#include <algorithm>\nusing namespace std;\nint main(){int k,c;if(!(cin>>k>>c))return 0;vector<pair<int,int>>br(k);for(int i=0;i<k;i++)cin>>br[i].first>>br[i].second;int inc,prev=0;cin>>inc;double tax=0;for(auto[u,p]:br){if(inc<=prev)break;tax+=(min(inc,u)-prev)*p/100.0;prev=u;}cout<<fixed<<setprecision(5)<<tax<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int k,c,u[105],p[105],inc;if(scanf("%d%d",&k,&c)!=2)return 0;for(int i=0;i<k;i++)scanf("%d%d",u+i,p+i);scanf("%d",&inc);int prev=0;double tax=0;for(int i=0;i<k;i++){if(inc<=prev)break;int hi=inc<u[i]?inc:u[i];tax+=(hi-prev)*p[i]/100.0;prev=u[i];}printf("%.5f\\n",tax);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'calculate-amount-paid-in-taxes', title: 'Calculate Amount Paid in Taxes',
    description: 'Given tax brackets [upper_i, percent_i] and income, return the total tax paid formatted to 5 decimal places.',
    inputFormat: 'Line 1: k 2. Next k lines: upper percent. Last line: income.', outputFormat: 'Tax amount to 5 decimal places.', constraints: '1 <= k <= 100\n0 <= income <= 1000',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['range-sum'],
    referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(inc,u)-prev', 'min(inc,u)'),
      java: rs.java.replace('Math.min(inc,b[0])-prev', 'Math.min(inc,b[0])'),
      cpp: rs.cpp.replace('min(inc,u)-prev', 'min(inc,u)'),
      c: rs.c.replace('hi-prev', 'hi'),
    },
    pairs: cases, makeCase: ([br, inc]) => ({ input: `${br.length} 2\n${br.map(x => x.join(' ')).join('\n')}\n${inc}\n`, output: solve(br, inc) }),
    explanations: ['3*0.50 + 4*0.10 + 3*0.25 = 2.65000.', '1*0 + 1*0.25 = 0.25000.'],
  }));
}

// 2. capitalize-the-title
{
  const solve = (s) => s.split(' ').map(w => (w.length <= 2 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join(' ');
  const cases = ['capiTalIze tHe titLe', 'First leTTeR of EACH Word', 'i lOve leetcode', 'a b c'];
  for (let i = 0; i < 16; i++) {
    const wc = 1 + rnd(5);
    const words = Array.from({ length: wc }, () => Array.from({ length: 1 + rnd(6) }, () => String.fromCharCode((rnd(2) ? 65 : 97) + rnd(26))).join(''));
    cases.push(words.join(' '));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\nprint(' '.join(w.lower() if len(w)<=2 else w.capitalize() for w in s.split()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.nextLine().replace("\\"","");String[]ws=s.split(" ");for(int i=0;i<ws.length;i++){String w=ws[i].toLowerCase();if(w.length()>2)w=Character.toUpperCase(w.charAt(0))+w.substring(1);ws[i]=w;}System.out.println(String.join(" ",ws));}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n#include <cctype>\nusing namespace std;\nint main(){string s,w;getline(cin,s);string cl;for(char c:s)if(c!='"')cl+=c;istringstream iss(cl);bool f=0;while(iss>>w){for(char&c:w)c=tolower(c);if(w.size()>2)w[0]=toupper(w[0]);if(f)cout<<' ';cout<<w;f=1;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <ctype.h>\n#include <string.h>\nchar raw[128],s[128];\nint main(void){if(!fgets(raw,sizeof(raw),stdin))return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"'){s[n++]=raw[i];}while(n>0&&(s[n-1]=='\\n'||s[n-1]=='\\r'))n--;s[n]=0;int i=0;while(i<n){if(s[i]==' '){putchar(' ');i++;continue;}int j=i;while(j<n&&s[j]!=' ')j++;int len=j-i;for(int k=i;k<j;k++)putchar(k==i&&len>2?toupper(s[k]):tolower(s[k]));i=j;}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'capitalize-the-title', title: 'Capitalize the Title',
    description: 'Lowercase words of length <= 2, and capitalize only the first letter of words of length >= 3.',
    inputFormat: 'Single line string title.', outputFormat: 'Formatted title string.', constraints: '1 <= title.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(w)<=2', 'len(w)<=1'),
      java: rs.java.replace('w.length()>2', 'w.length()>1'),
      cpp: rs.cpp.replace('w.size()>2', 'w.size()>1'),
      c: rs.c.replace('len>2', 'len>1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"Capitalize The Title".', '"First Letter of Each Word" ("of" has length 2).'],
  }));
}

// 3. check-if-a-word-occurs-as-a-prefix-of-any-word-in-a-sentence
{
  const solve = (sen, sw) => {
    const ws = sen.split(' ');
    for (let i = 0; i < ws.length; i++) if (ws[i].startsWith(sw)) return String(i + 1);
    return '-1';
  };
  const cases = [['i love eating burger', 'burg'], ['this problem is an easy problem', 'pro'], ['i am tired', 'you']];
  for (let i = 0; i < 17; i++) {
    const ws = Array.from({ length: 2 + rnd(5) }, () => Array.from({ length: 2 + rnd(5) }, () => String.fromCharCode(97 + rnd(6))).join(''));
    const sw = ws[rnd(ws.length)].slice(0, 1 + rnd(3));
    cases.push([ws.join(' '), sw]);
  }
  const rs = {
    python: `import sys\nls=[x.strip('"') for x in sys.stdin.read().splitlines() if x.strip()]\nws=ls[0].split();sw=ls[1]\nfor i,w in enumerate(ws):\n    if w.startswith(sw):print(i+1);sys.exit(0)\nprint(-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String sen=sc.nextLine().replace("\\"",""),sw=sc.nextLine().replace("\\"","").trim();String[]ws=sen.split(" ");for(int i=0;i<ws.length;i++)if(ws[i].startsWith(sw)){System.out.println(i+1);return;}System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string sen,sw,w;getline(cin,sen);getline(cin,sw);sen=cl(sen);sw=cl(sw);while(!sw.empty()&&(sw.back()=='\\r'||sw.back()==' '))sw.pop_back();istringstream iss(sen);int i=1;while(iss>>w){if(w.rfind(sw,0)==0){cout<<i<<"\\n";return 0;}i++;}cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar sen[128],sw[32];\nint main(void){if(!fgets(sen,sizeof(sen),stdin))return 0;if(scanf("%30s",sw)!=1)return 0;int sl=strlen(sw),idx=1,i=0;while(sen[i]){while(sen[i]==' '||sen[i]=='\\n'||sen[i]=='\\r')i++;if(!sen[i])break;int j=i;while(sen[j]&&sen[j]!=' '&&sen[j]!='\\n'&&sen[j]!='\\r')j++;if(j-i>=sl&&strncmp(sen+i,sw,sl)==0){printf("%d\\n",idx);return 0;}idx++;i=j;}puts("-1");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-a-word-occurs-as-a-prefix-of-any-word-in-a-sentence', title: 'Check If a Word Occurs As a Prefix of Any Word in a Sentence',
    description: 'Return the 1-indexed position of the first word in sentence that has searchWord as a prefix, or -1 if none.',
    inputFormat: 'Line 1: sentence. Line 2: searchWord.', outputFormat: 'Single integer: 1-indexed word position, or -1.', constraints: '1 <= sentence.length <= 100\n1 <= searchWord.length <= 10',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+1', 'i'),
      java: rs.java.replace('i+1', 'i'),
      cpp: rs.cpp.replace('int i=1;', 'int i=0;'),
      c: rs.c.replace('idx=1', 'idx=0'),
    },
    pairs: cases, makeCase: ([sen, sw]) => ({ input: `${sen}\n${sw}\n`, output: solve(sen, sw) }),
    explanations: ['"burger" is the 4th word.', '"problem" is the 2nd word.'],
  }));
}

// 4. check-if-matrix-is-x-matrix
{
  const solve = (g) => {
    const n = g.length;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const diag = i === j || i + j === n - 1;
      if (diag ? g[i][j] === 0 : g[i][j] !== 0) return 'false';
    }
    return 'true';
  };
  const cases = [
    [[2, 0, 0, 1], [0, 3, 1, 0], [0, 5, 2, 0], [4, 0, 0, 2]],
    [[5, 7, 0], [0, 3, 1], [0, 5, 0]],
    [[1, 0, 1], [0, 1, 0], [1, 0, 1]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(4);
    const g = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => (r === c || r + c === n - 1 ? 1 + rnd(9) : 0)));
    if (i % 3 === 0) g[0][1] = 1;
    else if (i % 3 === 1) g[0][0] = 0;
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0]\nprint('true' if all((d[2+i*n+j]!=0 if i==j or i+j==n-1 else d[2+i*n+j]==0) for i in range(n) for j in range(n)) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();boolean ok=true;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x=sc.nextInt();if((i==j||i+j==n-1)?x==0:x!=0)ok=false;}System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;bool ok=1;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;cin>>x;if((i==j||i+j==n-1)?x==0:x!=0)ok=0;}cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c,ok=1;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++){int x;scanf("%d",&x);if((i==j||i+j==n-1)?x==0:x!=0)ok=0;}puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-matrix-is-x-matrix', title: 'Check if Matrix Is X-Matrix',
    description: 'Return true if all elements on both main diagonals are non-zero and all other elements are 0.',
    inputFormat: 'Line 1: n n. Next n lines: n integers.', outputFormat: 'true or false.', constraints: '3 <= n <= 100\n0 <= grid[i][j] <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or i+j==n-1', ''),
      java: rs.java.replace('||i+j==n-1', ''),
      cpp: rs.cpp.replace('||i+j==n-1', ''),
      c: rs.c.replace('||i+j==n-1', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Diagonals non-zero, others 0.', 'Off-diagonal elements are non-zero.'],
  }));
}

// 5. check-if-number-has-equal-digit-count-and-digit-value
{
  const solve = (s) => {
    const c = Array(10).fill(0);
    for (const ch of s) c[Number(ch)]++;
    for (let i = 0; i < s.length; i++) if (c[i] !== Number(s[i])) return 'false';
    return 'true';
  };
  const cases = ['1210', '030', '2020', '21200', '1'];
  for (let i = 0; i < 15; i++) cases.push(Array.from({ length: 1 + rnd(6) }, () => String(rnd(4))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\nprint('true' if all(s.count(str(i))==int(c) for i,c in enumerate(s)) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int[]c=new int[10];for(int i=0;i<s.length();i++)c[s.charAt(i)-'0']++;for(int i=0;i<s.length();i++)if(c[i]!=s.charAt(i)-'0'){System.out.println("false");return;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;int c[10]={0};for(char ch:s)c[ch-'0']++;for(size_t i=0;i<s.size();i++)if(c[i]!=s[i]-'0'){cout<<"false\\n";return 0;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char raw[16],s[16];if(scanf("%15s",raw)!=1)return 0;int n=0,c[10]={0};for(int i=0;raw[i];i++)if(raw[i]!='"'){s[n++]=raw[i];c[raw[i]-'0']++;}for(int i=0;i<n;i++)if(c[i]!=s[i]-'0'){puts("false");return 0;}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-number-has-equal-digit-count-and-digit-value', title: 'Check if Number Has Equal Digit Count and Digit Value',
    description: 'Return true if for every index i in num, digit i occurs int(num[i]) times in num.',
    inputFormat: 'Single digit string num.', outputFormat: 'true or false.', constraints: '1 <= num.length <= 10',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('str(i)', 'c'),
      java: rs.java.replace('c[i]', 'c[s.charAt(i)-\'0\']'),
      cpp: rs.cpp.replace('c[i]', 'c[s[i]-\'0\']'),
      c: rs.c.replace('c[i]', 'c[s[i]-\'0\']'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['0 occurs 1x, 1 occurs 2x, 2 occurs 1x, 3 occurs 0x.', '0 occurs 2x != 0.'],
  }));
}

// 6. check-if-number-is-a-sum-of-powers-of-three
{
  const solve = (n) => {
    let x = n;
    while (x > 0) { if (x % 3 === 2) return 'false'; x = Math.floor(x / 3); }
    return 'true';
  };
  const cases = [12, 91, 21, 1, 3, 10, 27, 10000000];
  for (let i = 0; i < 12; i++) cases.push(2 + rnd(100000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nwhile n:\n    if n%3==2:print('false');sys.exit(0)\n    n//=3\nprint('true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();while(n>0){if(n%3==2){System.out.println("false");return;}n/=3;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;while(n){if(n%3==2){cout<<"false\\n";return 0;}n/=3;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;while(n){if(n%3==2){puts("false");return 0;}n/=3;}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-number-is-a-sum-of-powers-of-three', title: 'Check if Number is a Sum of Powers of Three',
    description: 'Return true if integer n can be represented as the sum of distinct powers of three.',
    inputFormat: 'Single integer n.', outputFormat: 'true or false.', constraints: '1 <= n <= 10^7',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n%3==2', 'n%3==1'),
      java: rs.java.replace('n%3==2', 'n%3==1'),
      cpp: rs.cpp.replace('n%3==2', 'n%3==1'),
      c: rs.c.replace('n%3==2', 'n%3==1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['12 = 3^1 + 3^2.', '91 = 3^0 + 3^2 + 3^4.'],
  }));
}

// 7. check-if-numbers-are-ascending-in-a-sentence
{
  const solve = (s) => {
    let prev = -1;
    for (const tok of s.split(' ')) {
      if (/^\d+$/.test(tok)) {
        const v = Number(tok);
        if (v <= prev) return 'false';
        prev = v;
      }
    }
    return 'true';
  };
  const cases = [
    '1 box has 3 blue 4 red 6 green and 12 yellow marbles',
    'hello world 5 x 5',
    'sunset is at 7 51 pm overnight lows will be in the low 50 and 60 s',
  ];
  for (let i = 0; i < 17; i++) {
    const k = 3 + rnd(5);
    let cur = 1 + rnd(5);
    const toks = [];
    for (let j = 0; j < k; j++) {
      toks.push('word', String(cur));
      cur += i % 2 === 0 ? 1 + rnd(5) : rnd(3) - 1;
    }
    cases.push(toks.join(' '));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\nns=[int(t) for t in s.split() if t.isdigit()]\nprint('true' if all(ns[i]<ns[i+1] for i in range(len(ns)-1)) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]ts=sc.nextLine().replace("\\"","").split(" ");int prev=-1;for(String t:ts)if(Character.isDigit(t.charAt(0))){int v=Integer.parseInt(t);if(v<=prev){System.out.println("false");return;}prev=v;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n#include <cctype>\nusing namespace std;\nint main(){string s,t;getline(cin,s);string cl;for(char c:s)if(c!='"')cl+=c;istringstream iss(cl);int prev=-1;while(iss>>t)if(isdigit(t[0])){int v=stoi(t);if(v<=prev){cout<<"false\\n";return 0;}prev=v;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <ctype.h>\n#include <stdlib.h>\nchar s[256];\nint main(void){if(!fgets(s,sizeof(s),stdin))return 0;int prev=-1,i=0;while(s[i]){if(isdigit(s[i])){int v=atoi(s+i);if(v<=prev){puts("false");return 0;}prev=v;while(isdigit(s[i]))i++;}else i++;}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-numbers-are-ascending-in-a-sentence', title: 'Check if Numbers Are Ascending in a Sentence',
    description: 'Return true if all numbers in the sentence are strictly increasing from left to right.',
    inputFormat: 'Single line sentence s.', outputFormat: 'true or false.', constraints: '3 <= s.length <= 200',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ns[i]<ns[i+1]', 'ns[i]<=ns[i+1]'),
      java: rs.java.replace('v<=prev', 'v<prev'),
      cpp: rs.cpp.replace('v<=prev', 'v<prev'),
      c: rs.c.replace('v<=prev', 'v<prev'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['1 < 3 < 4 < 6 < 12.', '5 is not strictly less than 5.'],
  }));
}

// 8. check-if-one-string-swap-can-make-strings-equal
{
  const solve = (a, b) => {
    const d = [];
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d.push(i);
    return d.length === 0 || (d.length === 2 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]) ? 'true' : 'false';
  };
  const cases = [['bank', 'kanb'], ['attack', 'defend'], ['kelb', 'kelb'], ['aa', 'ac']];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(10);
    const a = Array.from({ length: n }, () => String.fromCharCode(97 + rnd(5)));
    const b = [...a];
    if (i % 2 === 0) { const x = rnd(n), y = rnd(n); [b[x], b[y]] = [b[y], b[x]]; }
    else b[0] = String.fromCharCode(97 + ((b[0].charCodeAt(0) - 96) % 5));
    cases.push([a.join(''), b.join('')]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\na=d[0].strip('"');b=d[1].strip('"')\ndf=[i for i in range(len(a)) if a[i]!=b[i]]\nprint('true' if not df or (len(df)==2 and a[df[0]]==b[df[1]] and a[df[1]]==b[df[0]]) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next().replace("\\"",""),b=sc.next().replace("\\"","");int[]d=new int[3];int k=0;for(int i=0;i<a.length()&&k<3;i++)if(a.charAt(i)!=b.charAt(i))d[k++]=i;System.out.println((k==0||(k==2&&a.charAt(d[0])==b.charAt(d[1])&&a.charAt(d[1])==b.charAt(d[0])))?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string a,b;if(!(cin>>a>>b))return 0;a=cl(a);b=cl(b);vector<int>d;for(size_t i=0;i<a.size();i++)if(a[i]!=b[i])d.push_back(i);cout<<((d.empty()||(d.size()==2&&a[d[0]]==b[d[1]]&&a[d[1]]==b[d[0]]))?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar a[105],b[105];\nvoid cl(char*p){int j=0;for(int i=0;p[i];i++)if(p[i]!='"')p[j++]=p[i];p[j]=0;}\nint main(void){if(scanf("%100s%100s",a,b)!=2)return 0;cl(a);cl(b);int d[3],k=0;for(int i=0;a[i]&&k<3;i++)if(a[i]!=b[i])d[k++]=i;puts((k==0||(k==2&&a[d[0]]==b[d[1]]&&a[d[1]]==b[d[0]]))?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-one-string-swap-can-make-strings-equal', title: 'Check if One String Swap Can Make Strings Equal',
    description: 'Return true if it is possible to make two strings equal by performing at most one string swap on exactly one of the strings.',
    inputFormat: 'Line 1: s1. Line 2: s2.', outputFormat: 'true or false.', constraints: '1 <= s1.length == s2.length <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('not df or ', ''),
      java: rs.java.replace('k==0||', ''),
      cpp: rs.cpp.replace('d.empty()||', ''),
      c: rs.c.replace('k==0||', ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['Swap b and k in "kanb".', 'Cannot match with 1 swap.'],
  }));
}

// 9. check-if-point-is-reachable
{
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const solve = (x, y) => {
    const g = gcd(x, y);
    return (g & (g - 1)) === 0 ? 'true' : 'false';
  };
  const cases = [[6, 9], [4, 7], [1, 1], [8, 12], [1000000000, 1000000000]];
  for (let i = 0; i < 15; i++) cases.push([1 + rnd(1000), 1 + rnd(1000)]);
  const rs = {
    python: `import sys,math\nd=list(map(int,sys.stdin.read().split()))\ng=math.gcd(d[0],d[1])\nprint('true' if (g&(g-1))==0 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{static int gcd(int a,int b){return b==0?a:gcd(b,a%b);}public static void main(String[]z){Scanner sc=new Scanner(System.in);int g=gcd(sc.nextInt(),sc.nextInt());System.out.println((g&(g-1))==0?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <numeric>\nusing namespace std;\nint main(){int x,y;if(!(cin>>x>>y))return 0;int g=gcd(x,y);cout<<((g&(g-1))==0?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint gcd(int a,int b){return b==0?a:gcd(b,a%b);}\nint main(void){int x,y;if(scanf("%d%d",&x,&y)!=2)return 0;int g=gcd(x,y);puts((g&(g-1))==0?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-point-is-reachable', title: 'Check if Point Is Reachable',
    description: 'Starting at (1, 1), you can move to (x, y-x), (x-y, y), (2x, y), or (x, 2y). Return true if (targetX, targetY) is reachable.',
    inputFormat: 'Line 1: targetX. Line 2: targetY.', outputFormat: 'true or false.', constraints: '1 <= targetX, targetY <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(g&(g-1))==0', 'g==1'),
      java: rs.java.replace('(g&(g-1))==0', 'g==1'),
      cpp: rs.cpp.replace('(g&(g-1))==0', 'g==1'),
      c: rs.c.replace('(g&(g-1))==0', 'g==1'),
    },
    pairs: cases, makeCase: ([x, y]) => ({ input: `${x}\n${y}\n`, output: solve(x, y) }),
    explanations: ['gcd(6, 9) = 3 is not a power of 2 -> false.', 'gcd(4, 7) = 1 is a power of 2 -> true.'],
  }));
}

// 10. check-if-string-is-decomposable-into-value-equal-substrings
{
  const solve = (s) => {
    let two = false, i = 0;
    while (i < s.length) {
      let j = i;
      while (j < s.length && s[j] === s[i]) j++;
      const r = (j - i) % 3;
      if (r === 1) return 'false';
      if (r === 2) { if (two) return 'false'; two = true; }
      i = j;
    }
    return two ? 'true' : 'false';
  };
  const cases = ['000111000', '00011111222', '011100022233', '00'];
  for (let i = 0; i < 16; i++) {
    let s = '';
    const k = 2 + rnd(4);
    for (let j = 0; j < k; j++) s += String(j % 10).repeat(j === 0 && i % 2 === 0 ? 2 : 3);
    cases.push(s);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"');two=False;i=0\nwhile i<len(s):\n    j=i\n    while j<len(s) and s[j]==s[i]:j+=1\n    r=(j-i)%3\n    if r==1:print('false');sys.exit(0)\n    if r==2:\n        if two:print('false');sys.exit(0)\n        two=True\n    i=j\nprint('true' if two else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");boolean two=false;for(int i=0;i<s.length();){int j=i;while(j<s.length()&&s.charAt(j)==s.charAt(i))j++;int r=(j-i)%3;if(r==1){System.out.println("false");return;}if(r==2){if(two){System.out.println("false");return;}two=true;}i=j;}System.out.println(two?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;bool two=0;for(size_t i=0;i<s.size();){size_t j=i;while(j<s.size()&&s[j]==s[i])j++;int r=(j-i)%3;if(r==1){cout<<"false\\n";return 0;}if(r==2){if(two){cout<<"false\\n";return 0;}two=1;}i=j;}cout<<(two?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[1005],s[1005];\nint main(void){if(scanf("%1000s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];int two=0;for(int i=0;i<n;){int j=i;while(j<n&&s[j]==s[i])j++;int r=(j-i)%3;if(r==1){puts("false");return 0;}if(r==2){if(two){puts("false");return 0;}two=1;}i=j;}puts(two?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-string-is-decomposable-into-value-equal-substrings', title: 'Check if String Is Decomposable Into Value-Equal Substrings',
    description: 'Return true if digit string s can be decomposed into value-equal substrings of length 3 except for exactly one substring of length 2.',
    inputFormat: 'Single digit string s.', outputFormat: 'true or false.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('two else', 'True else'),
      java: rs.java.replace('two?"true":"false"', '"true"'),
      cpp: rs.cpp.replace('two?"true":"false"', '"true"'),
      c: rs.c.replace('two?"true":"false"', '"true"'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['No length-2 substring -> false.', '"000", "111", "11", "222" -> true.'],
  }));
}

// 11. check-if-strings-can-be-made-equal-with-operations-i
{
  const solve = (a, b) => {
    const ev = (s) => [s[0], s[2]].sort().join('');
    const od = (s) => [s[1], s[3]].sort().join('');
    return ev(a) === ev(b) && od(a) === od(b) ? 'true' : 'false';
  };
  const cases = [['abcd', 'cdab'], ['abcd', 'dacb'], ['aabb', 'bbaa'], ['abab', 'baba'], ['abcd', 'adcd']];
  for (let i = 0; i < 16; i++) {
    const mk = () => Array.from({ length: 4 }, () => String.fromCharCode(97 + rnd(4))).join('');
    cases.push([mk(), mk()]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\na=d[0].strip('"');b=d[1].strip('"')\nprint('true' if sorted(a[::2])==sorted(b[::2]) and sorted(a[1::2])==sorted(b[1::2]) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next().replace("\\"",""),b=sc.next().replace("\\"","");boolean e=(a.charAt(0)==b.charAt(0)&&a.charAt(2)==b.charAt(2))||(a.charAt(0)==b.charAt(2)&&a.charAt(2)==b.charAt(0));boolean o=(a.charAt(1)==b.charAt(1)&&a.charAt(3)==b.charAt(3))||(a.charAt(1)==b.charAt(3)&&a.charAt(3)==b.charAt(1));System.out.println(e&&o?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string a,b;if(!(cin>>a>>b))return 0;a=cl(a);b=cl(b);bool e=(a[0]==b[0]&&a[2]==b[2])||(a[0]==b[2]&&a[2]==b[0]);bool o=(a[1]==b[1]&&a[3]==b[3])||(a[1]==b[3]&&a[3]==b[1]);cout<<(e&&o?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char ra[16],rb[16],a[8],b[8];if(scanf("%15s%15s",ra,rb)!=2)return 0;int na=0,nb=0;for(int i=0;ra[i];i++)if(ra[i]!='"')a[na++]=ra[i];for(int i=0;rb[i];i++)if(rb[i]!='"')b[nb++]=rb[i];int e=(a[0]==b[0]&&a[2]==b[2])||(a[0]==b[2]&&a[2]==b[0]);int o=(a[1]==b[1]&&a[3]==b[3])||(a[1]==b[3]&&a[3]==b[1]);puts(e&&o?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-strings-can-be-made-equal-with-operations-i', title: 'Check if Strings Can be Made Equal With Operations I',
    description: 'Given two 4-character strings s1 and s2, you can swap indices (0, 2) or (1, 3). Return true if s1 can be made equal to s2.',
    inputFormat: 'Line 1: s1. Line 2: s2.', outputFormat: 'true or false.', constraints: 's1.length == s2.length == 4',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and sorted(a[1::2])==sorted(b[1::2])', ''),
      java: rs.java.replace('e&&o', 'e'),
      cpp: rs.cpp.replace('e&&o', 'e'),
      c: rs.c.replace('e&&o', 'e'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['Swap (0,2) and (1,3) to get "cdab".', 'Cannot match parities.'],
  }));
}

// 12. check-if-strings-can-be-made-equal-with-operations-ii
{
  const solve = (a, b) => {
    const cnt = [Array(26).fill(0), Array(26).fill(0)];
    for (let i = 0; i < a.length; i++) {
      cnt[i & 1][a.charCodeAt(i) - 97]++;
      cnt[i & 1][b.charCodeAt(i) - 97]--;
    }
    return cnt[0].every(x => x === 0) && cnt[1].every(x => x === 0) ? 'true' : 'false';
  };
  const cases = [['abcdba', 'cabdab'], ['abe', 'bea'], ['aabb', 'bbaa']];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    const a = Array.from({ length: n }, () => String.fromCharCode(97 + rnd(5)));
    const b = [...a];
    if (i % 2 === 0) { const x = 2 * rnd(Math.ceil(n / 2)); if (x + 2 < n) [b[x], b[x + 2]] = [b[x + 2], b[x]]; }
    else if (n >= 2) [b[0], b[1]] = [b[1], b[0]];
    cases.push([a.join(''), b.join('')]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\na=d[0].strip('"');b=d[1].strip('"')\nprint('true' if sorted(a[::2])==sorted(b[::2]) and sorted(a[1::2])==sorted(b[1::2]) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next().replace("\\"",""),b=sc.next().replace("\\"","");int[][]c=new int[2][26];for(int i=0;i<a.length();i++){c[i&1][a.charAt(i)-'a']++;c[i&1][b.charAt(i)-'a']--;}boolean ok=true;for(int p=0;p<2;p++)for(int k=0;k<26;k++)if(c[p][k]!=0)ok=false;System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string a,b;if(!(cin>>a>>b))return 0;a=cl(a);b=cl(b);int c[2][26]={{0}};for(size_t i=0;i<a.size();i++){c[i&1][a[i]-'a']++;c[i&1][b[i]-'a']--;}bool ok=1;for(int p=0;p<2;p++)for(int k=0;k<26;k++)if(c[p][k])ok=0;cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar ra[100005],rb[100005],a[100005],b[100005];\nint main(void){if(scanf("%100000s%100000s",ra,rb)!=2)return 0;int n=0,m=0,c[2][26]={{0}};for(int i=0;ra[i];i++)if(ra[i]!='"')a[n++]=ra[i];for(int i=0;rb[i];i++)if(rb[i]!='"')b[m++]=rb[i];for(int i=0;i<n;i++){c[i&1][a[i]-'a']++;c[i&1][b[i]-'a']--;}int ok=1;for(int p=0;p<2;p++)for(int k=0;k<26;k++)if(c[p][k])ok=0;puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-strings-can-be-made-equal-with-operations-ii', title: 'Check if Strings Can be Made Equal With Operations II',
    description: 'You can swap any two indices i < j in s1 or s2 with j - i even. Return true if s1 and s2 can be made equal.',
    inputFormat: 'Line 1: s1. Line 2: s2.', outputFormat: 'true or false.', constraints: '1 <= s1.length == s2.length <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(a[::2])==sorted(b[::2]) and sorted(a[1::2])==sorted(b[1::2])', 'sorted(a)==sorted(b)'),
      java: rs.java.replace('i&1', '0'),
      cpp: rs.cpp.replace('i&1', '0'),
      c: rs.c.replace('i&1', '0'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['Even and odd index multisets match.', 'Different parity multisets cannot match.'],
  }));
}

// 13. check-if-the-number-is-fascinating
{
  const solve = (n) => {
    const s = `${n}${2 * n}${3 * n}`;
    return s.length === 9 && !s.includes('0') && new Set(s).size === 9 ? 'true' : 'false';
  };
  const cases = [192, 100, 219, 273, 327, 783, 999];
  for (let i = 0; i < 13; i++) cases.push(101 + rnd(890));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());s=f"{n}{2*n}{3*n}"\nprint('true' if len(s)==9 and '0' not in s and len(set(s))==9 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();String s=""+n+(2*n)+(3*n);if(s.length()!=9){System.out.println("false");return;}boolean[]u=new boolean[10];for(int i=0;i<9;i++){int d=s.charAt(i)-'0';if(d==0||u[d]){System.out.println("false");return;}u[d]=true;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;string s=to_string(n)+to_string(2*n)+to_string(3*n);if(s.size()!=9){cout<<"false\\n";return 0;}bool u[10]={0};for(char c:s){int d=c-'0';if(d==0||u[d]){cout<<"false\\n";return 0;}u[d]=1;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){int n;char s[32];if(scanf("%d",&n)!=1)return 0;sprintf(s,"%d%d%d",n,2*n,3*n);if(strlen(s)!=9){puts("false");return 0;}char u[10]={0};for(int i=0;i<9;i++){int d=s[i]-'0';if(d==0||u[d]){puts("false");return 0;}u[d]=1;}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-the-number-is-fascinating', title: 'Check if The Number is Fascinating',
    description: 'Return true if concatenating n, 2*n, and 3*n contains all digits 1..9 exactly once and no zeros.',
    inputFormat: 'Single integer n (100..999).', outputFormat: 'true or false.', constraints: '100 <= n <= 999',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("3*n", "4*n"),
      java: rs.java.replace('u[d]){System.out.println("false");return;}', 'false){}'),
      cpp: rs.cpp.replace('u[d]){cout<<"false\\n";return 0;}', 'false){}'),
      c: rs.c.replace('u[d]){puts("false");return 0;}', '0){}'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['192384576 contains 1..9 once each.', '100200300 has zeros and repeats.'],
  }));
}

// 14. check-if-the-sentence-is-pangram
{
  const solve = (s) => (new Set(s).size === 26 ? 'true' : 'false');
  const cases = ['thequickbrownfoxjumpsoverthelazydog', 'leetcode', 'abcdefghijklmnopqrstuvwxyz'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 20 + rnd(30) }, () => String.fromCharCode(97 + rnd(26))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\nprint('true' if len(set(s))==26 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int m=0;for(int i=0;i<s.length();i++)m|=1<<(s.charAt(i)-'a');System.out.println(m==((1<<26)-1)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;int m=0;for(char c:raw)if(c!='"')m|=1<<(c-'a');cout<<(m==((1<<26)-1)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[1005];\nint main(void){if(scanf("%1000s",raw)!=1)return 0;int m=0;for(int i=0;raw[i];i++)if(raw[i]!='"')m|=1<<(raw[i]-'a');puts(m==((1<<26)-1)?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-if-the-sentence-is-pangram', title: 'Check if the Sentence Is Pangram',
    description: 'Return true if sentence contains every letter of the English alphabet at least once.',
    inputFormat: 'Single lowercase string sentence.', outputFormat: 'true or false.', constraints: '1 <= sentence.length <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==26', '>=25'),
      java: rs.java.replace('==((1<<26)-1)', '!=0'),
      cpp: rs.cpp.replace('==((1<<26)-1)', '!=0'),
      c: rs.c.replace('==((1<<26)-1)', '!=0'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Contains all 26 letters.', 'Missing most letters.'],
  }));
}

// 15. check-knight-tour-configuration
{
  const solve = (g) => {
    if (g[0][0] !== 0) return 'false';
    const n = g.length, pos = Array(n * n);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) pos[g[r][c]] = [r, c];
    for (let i = 1; i < n * n; i++) {
      const dr = Math.abs(pos[i][0] - pos[i - 1][0]), dc = Math.abs(pos[i][1] - pos[i - 1][1]);
      if (!((dr === 1 && dc === 2) || (dr === 2 && dc === 1))) return 'false';
    }
    return 'true';
  };
  const valid5 = [[0, 11, 16, 5, 20], [17, 4, 19, 10, 15], [12, 1, 8, 21, 6], [3, 18, 23, 14, 9], [24, 13, 2, 7, 22]];
  const bad5 = [[0, 11, 16, 5, 20], [17, 4, 19, 10, 15], [12, 1, 8, 21, 6], [3, 18, 23, 14, 9], [24, 13, 2, 22, 7]];
  const badStart = valid5.map(r => [...r].reverse());
  const cases = [valid5, [[0, 3, 6], [5, 8, 1], [2, 7, 4]], bad5, badStart];
  for (let i = 0; i < 16; i++) {
    const g = valid5.map(r => [...r]);
    if (i % 2 === 1) { const r = rnd(5), c = rnd(5); [g[r][c], g[4 - r][4 - c]] = [g[4 - r][4 - c], g[r][c]]; }
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[2+i*n:2+(i+1)*n] for i in range(n)]\nif g[0][0]!=0:print('false');sys.exit(0)\npos=[None]*(n*n)\nfor r in range(n):\n    for c in range(n):pos[g[r][c]]=(r,c)\nprint('true' if all(abs(pos[i][0]-pos[i-1][0])*abs(pos[i][1]-pos[i-1][1])==2 for i in range(1,n*n)) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[]pr=new int[n*n],pc=new int[n*n];int z0=0;for(int r=0;r<n;r++)for(int c=0;c<n;c++){int v=sc.nextInt();if(r==0&&c==0)z0=v;pr[v]=r;pc[v]=c;}if(z0!=0){System.out.println("false");return;}for(int i=1;i<n*n;i++)if(Math.abs(pr[i]-pr[i-1])*Math.abs(pc[i]-pc[i-1])!=2){System.out.println("false");return;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){int n,col;if(!(cin>>n>>col))return 0;vector<int>pr(n*n),pc(n*n);int z0=0;for(int r=0;r<n;r++)for(int c=0;c<n;c++){int v;cin>>v;if(!r&&!c)z0=v;pr[v]=r;pc[v]=c;}if(z0!=0){cout<<"false\\n";return 0;}for(int i=1;i<n*n;i++)if(abs(pr[i]-pr[i-1])*abs(pc[i]-pc[i-1])!=2){cout<<"false\\n";return 0;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int n,col,pr[64],pc[64],z0=0;if(scanf("%d%d",&n,&col)!=2)return 0;for(int r=0;r<n;r++)for(int c=0;c<n;c++){int v;scanf("%d",&v);if(!r&&!c)z0=v;pr[v]=r;pc[v]=c;}if(z0!=0){puts("false");return 0;}for(int i=1;i<n*n;i++)if(abs(pr[i]-pr[i-1])*abs(pc[i]-pc[i-1])!=2){puts("false");return 0;}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-knight-tour-configuration', title: 'Check Knight Tour Configuration',
    description: 'Given an n x n grid with visit indices 0..n^2-1, return true if it represents a valid knight\'s tour starting at (0, 0).',
    inputFormat: 'Line 1: n n. Next n lines: n integers.', outputFormat: 'true or false.', constraints: '3 <= n <= 7',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('g[0][0]!=0', 'False'),
      java: rs.java.replace('z0!=0', 'false'),
      cpp: rs.cpp.replace('z0!=0', 'false'),
      c: rs.c.replace('z0!=0', '0'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Valid 5x5 knight tour starting at (0,0).', 'Invalid move from 7 to 8.'],
  }));
}

// 16. check-whether-two-strings-are-almost-equivalent
{
  const solve = (a, b) => {
    const c = Array(26).fill(0);
    for (let i = 0; i < a.length; i++) { c[a.charCodeAt(i) - 97]++; c[b.charCodeAt(i) - 97]--; }
    return c.every(x => Math.abs(x) <= 3) ? 'true' : 'false';
  };
  const cases = [['aaaa', 'bccb'], ['abcdeef', 'abaaacc'], ['cccddabba', 'babababab']];
  for (let i = 0; i < 17; i++) {
    const n = 4 + rnd(15);
    cases.push([
      Array.from({ length: n }, () => String.fromCharCode(97 + rnd(4))).join(''),
      Array.from({ length: n }, () => String.fromCharCode(97 + rnd(4))).join(''),
    ]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\na=d[0].strip('"');b=d[1].strip('"');c=[0]*26\nfor x,y in zip(a,b):c[ord(x)-97]+=1;c[ord(y)-97]-=1\nprint('true' if all(abs(v)<=3 for v in c) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String a=sc.next().replace("\\"",""),b=sc.next().replace("\\"","");int[]c=new int[26];for(int i=0;i<a.length();i++){c[a.charAt(i)-'a']++;c[b.charAt(i)-'a']--;}for(int v:c)if(Math.abs(v)>3){System.out.println("false");return;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <cstdlib>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string a,b;if(!(cin>>a>>b))return 0;a=cl(a);b=cl(b);int c[26]={0};for(size_t i=0;i<a.size();i++){c[a[i]-'a']++;c[b[i]-'a']--;}for(int v:c)if(abs(v)>3){cout<<"false\\n";return 0;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){char ra[105],rb[105],a[105],b[105];if(scanf("%100s%100s",ra,rb)!=2)return 0;int n=0,m=0,c[26]={0};for(int i=0;ra[i];i++)if(ra[i]!='"')a[n++]=ra[i];for(int i=0;rb[i];i++)if(rb[i]!='"')b[m++]=rb[i];for(int i=0;i<n;i++){c[a[i]-'a']++;c[b[i]-'a']--;}for(int i=0;i<26;i++)if(abs(c[i])>3){puts("false");return 0;}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'check-whether-two-strings-are-almost-equivalent', title: 'Check Whether Two Strings are Almost Equivalent',
    description: 'Return true if for every letter a..z, the frequency difference between word1 and word2 is at most 3.',
    inputFormat: 'Line 1: word1. Line 2: word2.', outputFormat: 'true or false.', constraints: '1 <= word1.length == word2.length <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=3', '<3'),
      java: rs.java.replace('>3', '>2'),
      cpp: rs.cpp.replace('>3', '>2'),
      c: rs.c.replace('>3', '>2'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['4 a\'s vs 0 a\'s -> diff 4 > 3 -> false.', 'All diffs <= 3 -> true.'],
  }));
}

// 17. circle-and-rectangle-overlapping
{
  const solve = (r, xc, yc, x1, y1, x2, y2) => {
    const dx = xc < x1 ? x1 - xc : xc > x2 ? xc - x2 : 0;
    const dy = yc < y1 ? y1 - yc : yc > y2 ? yc - y2 : 0;
    return dx * dx + dy * dy <= r * r ? 'true' : 'false';
  };
  const cases = [[1, 0, 0, 1, -1, 3, 1], [1, 1, 1, 1, -3, 2, -1], [1, 0, 0, -1, 0, 0, 1]];
  for (let i = 0; i < 17; i++) {
    const x1 = rnd(20) - 10, y1 = rnd(20) - 10;
    cases.push([1 + rnd(8), rnd(20) - 10, rnd(20) - 10, x1, y1, x1 + 1 + rnd(8), y1 + 1 + rnd(8)]);
  }
  const rs = {
    python: `import sys\nr,xc,yc,x1,y1,x2,y2=map(int,sys.stdin.read().split())\ndx=max(x1-xc,0,xc-x2);dy=max(y1-yc,0,yc-y2)\nprint('true' if dx*dx+dy*dy<=r*r else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int r=sc.nextInt(),xc=sc.nextInt(),yc=sc.nextInt(),x1=sc.nextInt(),y1=sc.nextInt(),x2=sc.nextInt(),y2=sc.nextInt();int dx=Math.max(0,Math.max(x1-xc,xc-x2)),dy=Math.max(0,Math.max(y1-yc,yc-y2));System.out.println(dx*dx+dy*dy<=r*r?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int r,xc,yc,x1,y1,x2,y2;if(!(cin>>r>>xc>>yc>>x1>>y1>>x2>>y2))return 0;int dx=max({0,x1-xc,xc-x2}),dy=max({0,y1-yc,yc-y2});cout<<(dx*dx+dy*dy<=r*r?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int r,xc,yc,x1,y1,x2,y2;if(scanf("%d%d%d%d%d%d%d",&r,&xc,&yc,&x1,&y1,&x2,&y2)!=7)return 0;int dx=xc<x1?x1-xc:(xc>x2?xc-x2:0),dy=yc<y1?y1-yc:(yc>y2?yc-y2:0);puts(dx*dx+dy*dy<=r*r?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'circle-and-rectangle-overlapping', title: 'Circle and Rectangle Overlapping',
    description: 'Given a circle (radius, xCenter, yCenter) and an axis-aligned rectangle (x1, y1, x2, y2), return true if they overlap.',
    inputFormat: '7 lines: radius, xCenter, yCenter, x1, y1, x2, y2.', outputFormat: 'true or false.', constraints: '1 <= radius <= 2000\n-10^4 <= coords <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=r*r', '<r*r'),
      java: rs.java.replace('<=r*r', '<r*r'),
      cpp: rs.cpp.replace('<=r*r', '<r*r'),
      c: rs.c.replace('<=r*r', '<r*r'),
    },
    pairs: cases, makeCase: (v) => ({ input: `${v.join('\n')}\n`, output: solve(...v) }),
    explanations: ['They touch at (1, 0).', 'No point in common.'],
  }));
}

// 18. circular-sentence
{
  const solve = (s) => {
    const ws = s.split(' ');
    for (let i = 0; i < ws.length; i++) {
      const nxt = ws[(i + 1) % ws.length];
      if (ws[i][ws[i].length - 1] !== nxt[0]) return 'false';
    }
    return 'true';
  };
  const cases = ['leetcode exercises sound delightful', 'eetcode', 'Leetcode is cool', 'ab ba'];
  for (let i = 0; i < 16; i++) {
    const ws = ['ab', 'bc', 'ca'];
    if (i % 2 === 1) ws[2] = 'cz';
    cases.push(ws.join(' '));
  }
  const rs = {
    python: `import sys\nws=sys.stdin.read().strip().strip('"').split()\nprint('true' if all(ws[i][-1]==ws[(i+1)%len(ws)][0] for i in range(len(ws))) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]ws=sc.nextLine().replace("\\"","").split(" ");for(int i=0;i<ws.length;i++){String a=ws[i],b=ws[(i+1)%ws.length];if(a.charAt(a.length()-1)!=b.charAt(0)){System.out.println("false");return;}}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){string s,w;getline(cin,s);string cl;for(char c:s)if(c!='"')cl+=c;istringstream iss(cl);vector<string>ws;while(iss>>w)ws.push_back(w);for(size_t i=0;i<ws.size();i++)if(ws[i].back()!=ws[(i+1)%ws.size()][0]){cout<<"false\\n";return 0;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[512];\nint main(void){if(!fgets(s,sizeof(s),stdin))return 0;int n=0;while(s[n]&&s[n]!='\\n'&&s[n]!='\\r')n++;for(int i=0;i<n;i++)if(s[i]==' '&&s[i-1]!=s[i+1]){puts("false");return 0;}puts(s[0]==s[n-1]?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'circular-sentence', title: 'Circular Sentence',
    description: 'A sentence is circular if the last character of every word equals the first character of the next word (wrapping around). Return true if circular.',
    inputFormat: 'Single line sentence.', outputFormat: 'true or false.', constraints: '1 <= sentence.length <= 500',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(i+1)%len(ws)', 'min(len(ws)-1,i+1)'),
      java: rs.java.replace('(i+1)%ws.length', 'Math.min(ws.length-1,i+1)'),
      cpp: rs.cpp.replace('(i+1)%ws.size()', 'min(ws.size()-1,i+1)'),
      c: rs.c.replace('s[0]==s[n-1]', '1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Every adjacent pair and wrap-around matches.', 'Single word "eetcode" starts and ends with e.'],
  }));
}

// 19. closest-divisors
{
  const bestPair = (x) => {
    for (let d = Math.floor(Math.sqrt(x)); d >= 1; d--) if (x % d === 0) return [d, x / d];
    return [1, x];
  };
  const solve = (n) => {
    const a = bestPair(n + 1), b = bestPair(n + 2);
    const ans = (a[1] - a[0] <= b[1] - b[0]) ? a : b;
    return `${ans[0]} ${ans[1]}`;
  };
  const cases = [8, 123, 999, 1, 2, 1000000000];
  for (let i = 0; i < 14; i++) cases.push(3 + rnd(100000));
  const rs = {
    python: `import sys,math\nn=int(sys.stdin.read().strip())\ndef f(x):\n    for d in range(math.isqrt(x),0,-1):\n        if x%d==0:return d,x//d\na,b=f(n+1),f(n+2)\nprint(*(a if a[1]-a[0]<=b[1]-b[0] else b))\n`,
    java: `import java.util.*;\npublic class Solution{static int[]f(int x){for(int d=(int)Math.sqrt(x);d>=1;d--)if(x%d==0)return new int[]{d,x/d};return new int[]{1,x};}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=f(n+1),b=f(n+2),r=(a[1]-a[0]<=b[1]-b[0])?a:b;System.out.println(r[0]+" "+r[1]);}}\n`,
    cpp: `#include <iostream>\n#include <cmath>\n#include <utility>\nusing namespace std;\npair<int,int>f(int x){for(int d=sqrt(x);d>=1;d--)if(x%d==0)return{d,x/d};return{1,x};}\nint main(){int n;if(!(cin>>n))return 0;auto a=f(n+1),b=f(n+2),r=(a.second-a.first<=b.second-b.first)?a:b;cout<<r.first<<' '<<r.second<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nvoid f(int x,int*a,int*b){int best=1;for(int d=1;(long long)d*d<=x;d++)if(x%d==0)best=d;*a=best;*b=x/best;}\nint main(void){int n,a1,b1,a2,b2;if(scanf("%d",&n)!=1)return 0;f(n+1,&a1,&b1);f(n+2,&a2,&b2);if(b1-a1<=b2-a2)printf("%d %d\\n",a1,b1);else printf("%d %d\\n",a2,b2);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'closest-divisors', title: 'Closest Divisors',
    description: 'Given num, find two integers whose product is num + 1 or num + 2 with the smallest absolute difference (smaller first).',
    inputFormat: 'Single integer num.', outputFormat: 'Two space-separated integers a b (a <= b).', constraints: '1 <= num <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('f(n+2)', 'f(n+1)'),
      java: rs.java.replace('f(n+2)', 'f(n+1)'),
      cpp: rs.cpp.replace('f(n+2)', 'f(n+1)'),
      c: rs.c.replace('n+2', 'n+1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['3 * 3 = 9 (diff 0).', '5 * 25 = 125 (diff 20).'],
  }));
}

// 20. closest-fair-integer
{
  const isFair = (x) => {
    let ev = 0, od = 0;
    for (const c of String(x)) if (Number(c) % 2 === 0) ev++; else od++;
    return ev === od;
  };
  const solve = (n) => {
    let s = String(n);
    if (s.length % 2 === 1) {
      const half = (s.length + 1) / 2;
      return '1' + '0'.repeat(half) + '1'.repeat(half - 1);
    }
    let x = n;
    while (!isFair(x)) {
      x++;
      if (String(x).length % 2 === 1) {
        const half = (String(x).length + 1) / 2;
        return '1' + '0'.repeat(half) + '1'.repeat(half - 1);
      }
    }
    return String(x);
  };
  const cases = [2, 403, 999, 10, 11, 1000000000];
  for (let i = 0; i < 14; i++) cases.push(1 + rnd(100000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\ndef fair(x):\n    s=str(x);ev=sum(int(c)%2==0 for c in s);return ev*2==len(s)\nwhile True:\n    ln=len(str(n))\n    if ln%2:h=(ln+1)//2;print('1'+'0'*h+'1'*(h-1));break\n    if fair(n):print(n);break\n    n+=1\n`,
    java: `import java.util.*;\npublic class Solution{static boolean fair(long x){int e=0,o=0;while(x>0){if((x&1)==0)e++;else o++;x/=10;}return e==o;}public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();while(true){int ln=String.valueOf(n).length();if(ln%2==1){int h=(ln+1)/2;System.out.println("1"+"0".repeat(h)+"1".repeat(h-1));return;}if(fair(n)){System.out.println(n);return;}n++;}}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nbool fair(long long x){int e=0,o=0;while(x){if((x&1)==0)e++;else o++;x/=10;}return e==o;}\nint main(){long long n;if(!(cin>>n))return 0;while(1){int ln=to_string(n).size();if(ln%2){int h=(ln+1)/2;cout<<'1'+string(h,'0')+string(h-1,'1')<<"\\n";return 0;}if(fair(n)){cout<<n<<"\\n";return 0;}n++;}}\n`,
    c: `#include <stdio.h>\nint dlen(long long x){int c=0;while(x){c++;x/=10;}return c;}\nint fair(long long x){int e=0,o=0;while(x){if((x&1)==0)e++;else o++;x/=10;}return e==o;}\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;while(1){int ln=dlen(n);if(ln%2){int h=(ln+1)/2;putchar('1');for(int i=0;i<h;i++)putchar('0');for(int i=0;i<h-1;i++)putchar('1');putchar(10);return 0;}if(fair(n)){printf("%lld\\n",n);return 0;}n++;}}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'closest-fair-integer', title: 'Closest Fair Integer',
    description: 'An integer is fair if it has an equal number of even and odd digits. Return the smallest fair integer >= n.',
    inputFormat: 'Single integer n.', outputFormat: 'Smallest fair integer >= n.', constraints: '1 <= n <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("'1'+'0'*h+'1'*(h-1)", "'1'+'0'*(h-1)+'1'*h"),
      java: rs.java.replace('"0".repeat(h)+"1".repeat(h-1)', '"0".repeat(h-1)+"1".repeat(h)'),
      cpp: rs.cpp.replace("string(h,'0')+string(h-1,'1')", "string(h-1,'0')+string(h,'1')"),
      c: rs.c.replace('for(int i=0;i<h;i++)', 'for(int i=0;i<h-1;i++)'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['10 has 1 odd and 1 even digit.', '403 -> 1001.'],
  }));
}

// 21. closest-prime-numbers-in-range
{
  const isP = (x) => { if (x < 2) return false; for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; };
  const solve = (L, R) => {
    let prev = -1, best = 1e9, a = -1, b = -1;
    for (let x = L; x <= R; x++) if (isP(x)) {
      if (prev !== -1 && x - prev < best) { best = x - prev; a = prev; b = x; }
      prev = x;
    }
    return `${a} ${b}`;
  };
  const cases = [[10, 19], [4, 6], [1, 100], [19, 31]];
  for (let i = 0; i < 16; i++) { const l = 1 + rnd(500); cases.push([l, l + 2 + rnd(100)]); }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nL,R=d[0],d[1];isp=[True]*(R+1);isp[0]=False\nif R>=1:isp[1]=False\nfor i in range(2,int(R**0.5)+1):\n    if isp[i]:isp[i*i:R+1:i]=[False]*len(range(i*i,R+1,i))\nps=[i for i in range(L,R+1) if isp[i]]\nif len(ps)<2:print("-1 -1")\nelse:a,b=min(((ps[i],ps[i+1]) for i in range(len(ps)-1)),key=lambda p:p[1]-p[0]);print(a,b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int L=sc.nextInt(),R=sc.nextInt();boolean[]c=new boolean[R+1];c[0]=true;if(R>=1)c[1]=true;for(int i=2;i*i<=R;i++)if(!c[i])for(int j=i*i;j<=R;j+=i)c[j]=true;int prev=-1,best=1000000000,a=-1,b=-1;for(int x=L;x<=R;x++)if(!c[x]){if(prev!=-1&&x-prev<best){best=x-prev;a=prev;b=x;}prev=x;}System.out.println(a+" "+b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int L,R;if(!(cin>>L>>R))return 0;vector<char>c(R+1,0);c[0]=1;if(R>=1)c[1]=1;for(int i=2;i*i<=R;i++)if(!c[i])for(int j=i*i;j<=R;j+=i)c[j]=1;int prev=-1,best=1e9,a=-1,b=-1;for(int x=L;x<=R;x++)if(!c[x]){if(prev!=-1&&x-prev<best){best=x-prev;a=prev;b=x;}prev=x;}cout<<a<<' '<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar c[1000005];\nint main(void){int L,R;if(scanf("%d%d",&L,&R)!=2)return 0;c[0]=1;if(R>=1)c[1]=1;for(int i=2;(long long)i*i<=R;i++)if(!c[i])for(long long j=(long long)i*i;j<=R;j+=i)c[j]=1;int prev=-1,best=1000000000,a=-1,b=-1;for(int x=L;x<=R;x++)if(!c[x]){if(prev!=-1&&x-prev<best){best=x-prev;a=prev;b=x;}prev=x;}printf("%d %d\\n",a,b);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'closest-prime-numbers-in-range', title: 'Closest Prime Numbers in Range',
    description: 'Find two primes num1 < num2 in [left, right] with minimum num2 - num1 (smallest num1 on tie), or "-1 -1" if fewer than 2 primes exist.',
    inputFormat: 'Line 1: left. Line 2: right.', outputFormat: 'Two space-separated integers, or -1 -1.', constraints: '1 <= left <= right <= 10^6',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('p[1]-p[0]', 'p[1]+p[0]'),
      java: rs.java.replace('x-prev<best', 'x-prev<=best'),
      cpp: rs.cpp.replace('x-prev<best', 'x-prev<=best'),
      c: rs.c.replace('x-prev<best', 'x-prev<=best'),
    },
    pairs: cases, makeCase: ([l, r]) => ({ input: `${l}\n${r}\n`, output: solve(l, r) }),
    explanations: ['[11, 13] has gap 2 (smaller than [17, 19]).', 'Only 5 is prime in [4, 6] -> -1 -1.'],
  }));
}

// 22. closest-room
{
  const solve = (rooms, qs) => qs.map(([pref, minSz]) => {
    let best = -1, bestD = 1e9;
    for (const [id, sz] of rooms) if (sz >= minSz) {
      const d = Math.abs(id - pref);
      if (d < bestD || (d === bestD && id < best)) { bestD = d; best = id; }
    }
    return best;
  }).join(' ');
  const cases = [
    [[[2, 2], [1, 2], [3, 2]], [[3, 1], [3, 3], [5, 2]]],
    [[[1, 4], [2, 3], [3, 5], [4, 1], [5, 2]], [[2, 3], [2, 4], [2, 5]]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10), k = 2 + rnd(8);
    const ids = new Set();
    while (ids.size < n) ids.add(1 + rnd(30));
    cases.push([[...ids].map(id => [id, 1 + rnd(20)]), Array.from({ length: k }, () => [1 + rnd(30), 1 + rnd(22)])]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];idx=2;rms=sorted(((d[idx+2*i+1],d[idx+2*i]) for i in range(n)),reverse=True);idx+=2*n\nk=d[idx];idx+=2;qs=sorted(((d[idx+2*i+1],d[idx+2*i],i) for i in range(k)),reverse=True)\nids=[];ri=0;ans=[-1]*k\nfor msz,pref,qi in qs:\n    while ri<n and rms[ri][0]>=msz:bisect.insort(ids,rms[ri][1]);ri+=1\n    if not ids:continue\n    p=bisect.bisect_left(ids,pref);cands=[]\n    if p<len(ids):cands.append((abs(ids[p]-pref),ids[p]))\n    if p>0:cands.append((abs(ids[p-1]-pref),ids[p-1]))\n    ans[qi]=min(cands)[1]\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]rms=new int[n][2];for(int i=0;i<n;i++){rms[i][0]=sc.nextInt();rms[i][1]=sc.nextInt();}int k=sc.nextInt();sc.nextInt();int[][]qs=new int[k][3];for(int i=0;i<k;i++){qs[i][0]=sc.nextInt();qs[i][1]=sc.nextInt();qs[i][2]=i;}Arrays.sort(rms,(a,b)->Integer.compare(b[1],a[1]));Arrays.sort(qs,(a,b)->Integer.compare(b[1],a[1]));TreeSet<Integer>ts=new TreeSet<>();int ri=0;int[]ans=new int[k];Arrays.fill(ans,-1);for(int[]q:qs){while(ri<n&&rms[ri][1]>=q[1])ts.add(rms[ri++][0]);if(ts.isEmpty())continue;Integer hi=ts.ceiling(q[0]),lo=ts.floor(q[0]);int b=-1,bd=Integer.MAX_VALUE;if(lo!=null){bd=Math.abs(lo-q[0]);b=lo;}if(hi!=null&&(Math.abs(hi-q[0])<bd||(Math.abs(hi-q[0])==bd&&hi<b))){b=hi;}ans[q[2]]=b;}StringBuilder sb=new StringBuilder();for(int i=0;i<k;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <array>\n#include <set>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,c,k;if(!(cin>>n>>c))return 0;vector<pair<int,int>>rms(n);for(int i=0;i<n;i++)cin>>rms[i].second>>rms[i].first;cin>>k>>c;vector<array<int,3>>qs(k);for(int i=0;i<k;i++){cin>>qs[i][1]>>qs[i][0];qs[i][2]=i;}sort(rms.rbegin(),rms.rend());sort(qs.rbegin(),qs.rend());set<int>st;int ri=0;vector<int>ans(k,-1);for(auto&q:qs){while(ri<n&&rms[ri].first>=q[0])st.insert(rms[ri++].second);if(st.empty())continue;auto it=st.lower_bound(q[1]);int b=-1,bd=1e9;if(it!=st.begin()){auto p=prev(it);bd=abs(*p-q[1]);b=*p;}if(it!=st.end()&&(abs(*it-q[1])<bd||(abs(*it-q[1])==bd&&*it<b)))b=*it;ans[q[2]]=b;}for(int i=0;i<k;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint rid[100005],rsz[100005];\nint main(void){int n,c,k;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",rid+i,rsz+i);scanf("%d%d",&k,&c);for(int q=0;q<k;q++){int pref,ms,b=-1,bd=1000000000;scanf("%d%d",&pref,&ms);for(int i=0;i<n;i++)if(rsz[i]>=ms){int d=abs(rid[i]-pref);if(d<bd||(d==bd&&rid[i]<b)){bd=d;b=rid[i];}}if(q)putchar(32);printf("%d",b);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'closest-room', title: 'Closest Room',
    description: 'Given rooms [roomId, size] and queries [preferred, minSize], return for each query the roomId with size >= minSize minimizing |roomId - preferred| (smallest id on tie), or -1.',
    inputFormat: 'Line 1: n 2. Next n lines: id size. Next line: k 2. Next k lines: preferred minSize.', outputFormat: 'k space-separated room IDs.', constraints: '1 <= n <= 10^5\n1 <= k <= 10^4',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=msz', '>msz'),
      java: rs.java.replace('>=q[1]', '>q[1]'),
      cpp: rs.cpp.replace('>=q[0]', '>q[0]'),
      c: rs.c.replace('>=ms', '>ms'),
    },
    pairs: cases, makeCase: ([rms, qs]) => ({
      input: `${rms.length} 2\n${rms.map(x => x.join(' ')).join('\n')}\n${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`,
      output: solve(rms, qs),
    }),
    explanations: ['Query [3,1]->3, [3,3]->-1, [5,2]->3.', 'Query [2,3]->2, [2,4]->1, [2,5]->3.'],
  }));
}

// 23. 4sum
{
  const solve = (nums, t) => {
    const a = [...nums].sort((x, y) => x - y);
    const n = a.length, out = [];
    for (let i = 0; i < n - 3; i++) {
      if (i > 0 && a[i] === a[i - 1]) continue;
      for (let j = i + 1; j < n - 2; j++) {
        if (j > i + 1 && a[j] === a[j - 1]) continue;
        let l = j + 1, r = n - 1;
        while (l < r) {
          const s = a[i] + a[j] + a[l] + a[r];
          if (s === t) {
            out.push(`${a[i]} ${a[j]} ${a[l]} ${a[r]}`);
            while (l < r && a[l] === a[l + 1]) l++;
            while (l < r && a[r] === a[r - 1]) r--;
            l++; r--;
          } else if (s < t) l++; else r--;
        }
      }
    }
    return out.length ? out.join('\n') : '-1';
  };
  const cases = [[[1, 0, -1, 0, -2, 2], 0], [[2, 2, 2, 2, 2], 8], [[1, 2, 3], 6]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 4 + rnd(8) }, () => rnd(15) - 7), rnd(15) - 7]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);t=d[1+n];out=[]\nfor i in range(n-3):\n    if i and a[i]==a[i-1]:continue\n    for j in range(i+1,n-2):\n        if j>i+1 and a[j]==a[j-1]:continue\n        l,r=j+1,n-1\n        while l<r:\n            s=a[i]+a[j]+a[l]+a[r]\n            if s==t:\n                out.append(f"{a[i]} {a[j]} {a[l]} {a[r]}")\n                while l<r and a[l]==a[l+1]:l+=1\n                while l<r and a[r]==a[r-1]:r-=1\n                l+=1;r-=1\n            elif s<t:l+=1\n            else:r-=1\nprint('\\n'.join(out) if out else '-1')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();long t=sc.nextLong();Arrays.sort(a);StringBuilder sb=new StringBuilder();for(int i=0;i<n-3;i++){if(i>0&&a[i]==a[i-1])continue;for(int j=i+1;j<n-2;j++){if(j>i+1&&a[j]==a[j-1])continue;int l=j+1,r=n-1;while(l<r){long s=a[i]+a[j]+a[l]+a[r];if(s==t){if(sb.length()>0)sb.append('\\n');sb.append(a[i]).append(' ').append(a[j]).append(' ').append(a[l]).append(' ').append(a[r]);while(l<r&&a[l]==a[l+1])l++;while(l<r&&a[r]==a[r-1])r--;l++;r--;}else if(s<t)l++;else r--;}}}System.out.println(sb.length()>0?sb.toString():"-1");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];long long t;cin>>t;sort(a.begin(),a.end());bool any=0;for(int i=0;i<n-3;i++){if(i&&a[i]==a[i-1])continue;for(int j=i+1;j<n-2;j++){if(j>i+1&&a[j]==a[j-1])continue;int l=j+1,r=n-1;while(l<r){long long s=a[i]+a[j]+a[l]+a[r];if(s==t){cout<<a[i]<<' '<<a[j]<<' '<<a[l]<<' '<<a[r]<<"\\n";any=1;while(l<r&&a[l]==a[l+1])l++;while(l<r&&a[r]==a[r-1])r--;l++;r--;}else if(s<t)l++;else r--;}}}if(!any)cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[205];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n;long long t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%lld",&t);qsort(a,n,sizeof(long long),cmp);int any=0;for(int i=0;i<n-3;i++){if(i&&a[i]==a[i-1])continue;for(int j=i+1;j<n-2;j++){if(j>i+1&&a[j]==a[j-1])continue;int l=j+1,r=n-1;while(l<r){long long s=a[i]+a[j]+a[l]+a[r];if(s==t){printf("%lld %lld %lld %lld\\n",a[i],a[j],a[l],a[r]);any=1;while(l<r&&a[l]==a[l+1])l++;while(l<r&&a[r]==a[r-1])r--;l++;r--;}else if(s<t)l++;else r--;}}}if(!any)puts("-1");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: '4sum', title: '4Sum',
    description: 'Find all unique quadruplets [a, b, c, d] in sorted order that sum to target, printed one per line, or -1 if none.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: target.', outputFormat: 'Sorted unique quadruplets, one per line, or -1.', constraints: '1 <= nums.length <= 200\n-10^9 <= nums[i], target <= 10^9',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', patternIds: ['sorting-decisions'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if i and a[i]==a[i-1]:continue', 'pass'),
      java: rs.java.replace('if(i>0&&a[i]==a[i-1])continue;', ''),
      cpp: rs.cpp.replace('if(i&&a[i]==a[i-1])continue;', ''),
      c: rs.c.replace('if(i&&a[i]==a[i-1])continue;', ''),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['Three unique quadruplets sum to 0.', 'Only [2, 2, 2, 2] sums to 8.'],
  }));
}

// 24. 24-game
{
  const solve = (cards) => {
    const go = (arr) => {
      if (arr.length === 1) return Math.abs(arr[0] - 24) < 1e-6;
      for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
        const rest = arr.filter((_, k) => k !== i && k !== j);
        const a = arr[i], b = arr[j];
        const cands = [a + b, a - b, b - a, a * b];
        if (Math.abs(b) > 1e-9) cands.push(a / b);
        if (Math.abs(a) > 1e-9) cands.push(b / a);
        for (const v of cands) if (go([...rest, v])) return true;
      }
      return false;
    };
    return go(cards) ? 'true' : 'false';
  };
  const cases = [[4, 1, 8, 7], [1, 2, 1, 2], [3, 3, 8, 8], [1, 5, 5, 5]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 4 }, () => 1 + rnd(9)));
  const rs = {
    python: `import sys\nd=list(map(float,sys.stdin.read().split()))[1:5]\ndef go(a):\n    if len(a)==1:return abs(a[0]-24)<1e-6\n    for i in range(len(a)):\n        for j in range(i+1,len(a)):\n            r=[a[k] for k in range(len(a)) if k!=i and k!=j]\n            x,y=a[i],a[j];cs=[x+y,x-y,y-x,x*y]\n            if abs(y)>1e-9:cs.append(x/y)\n            if abs(x)>1e-9:cs.append(y/x)\n            if any(go(r+[v]) for v in cs):return True\n    return False\nprint('true' if go(d) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{static boolean go(double[]a,int n){if(n==1)return Math.abs(a[0]-24)<1e-6;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){double[]r=new double[n-1];int p=0;for(int k=0;k<n;k++)if(k!=i&&k!=j)r[p++]=a[k];double x=a[i],y=a[j];double[]cs={x+y,x-y,y-x,x*y,Math.abs(y)>1e-9?x/y:1e9,Math.abs(x)>1e-9?y/x:1e9};for(double v:cs){r[p]=v;if(go(r,n-1))return true;}}return false;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();double[]a=new double[n];for(int i=0;i<n;i++)a[i]=sc.nextDouble();System.out.println(go(a,n)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cmath>\nusing namespace std;\nbool go(vector<double>a){if(a.size()==1)return fabs(a[0]-24)<1e-6;int n=a.size();for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){vector<double>r;for(int k=0;k<n;k++)if(k!=i&&k!=j)r.push_back(a[k]);double x=a[i],y=a[j],cs[6]={x+y,x-y,y-x,x*y,fabs(y)>1e-9?x/y:1e9,fabs(x)>1e-9?y/x:1e9};for(double v:cs){r.push_back(v);if(go(r))return true;r.pop_back();}}return false;}\nint main(){int n;if(!(cin>>n))return 0;vector<double>a(n);for(int i=0;i<n;i++)cin>>a[i];cout<<(go(a)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <math.h>\nint go(double*a,int n){if(n==1)return fabs(a[0]-24)<1e-6;for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){double r[4];int p=0;for(int k=0;k<n;k++)if(k!=i&&k!=j)r[p++]=a[k];double x=a[i],y=a[j],cs[6]={x+y,x-y,y-x,x*y,fabs(y)>1e-9?x/y:1e9,fabs(x)>1e-9?y/x:1e9};for(int t=0;t<6;t++){r[p]=cs[t];if(go(r,n-1))return 1;}}return 0;}\nint main(void){int n;double a[4];if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lf",a+i);puts(go(a,n)?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: '24-game', title: '24 Game',
    description: 'Given 4 integers 1..9, return true if you can arrange them with +, -, *, / and parentheses to evaluate to 24.',
    inputFormat: 'Line 1: 4. Line 2: 4 integers.', outputFormat: 'true or false.', constraints: 'cards.length == 4\n1 <= cards[i] <= 9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('abs(y)>1e-9', 'False'),
      java: rs.java.replace('Math.abs(y)>1e-9?x/y:1e9', '1e9'),
      cpp: rs.cpp.replace('fabs(y)>1e-9?x/y:1e9', '1e9'),
      c: rs.c.replace('fabs(y)>1e-9?x/y:1e9', '1e9'),
    },
    pairs: cases, makeCase: (c) => ({ input: `4\n${c.join(' ')}\n`, output: solve(c) }),
    explanations: ['(8 - 4) * (7 - 1) = 24.', 'Cannot make 24 from [1, 2, 1, 2].'],
  }));
}

// 25. circular-array-loop
{
  const solve = (a) => {
    const n = a.length;
    const nxt = (i) => (((i + a[i]) % n) + n) % n;
    for (let i = 0; i < n; i++) {
      if (a[i] === 0) continue;
      const dir = a[i] > 0;
      let s = i, f = i;
      while (true) {
        const ns = nxt(s);
        if ((a[ns] > 0) !== dir || ns === s) break;
        const f1 = nxt(f);
        if ((a[f1] > 0) !== dir || f1 === f) break;
        const f2 = nxt(f1);
        if ((a[f2] > 0) !== dir || f2 === f1) break;
        s = ns; f = f2;
        if (s === f) return 'true';
      }
    }
    return 'false';
  };
  const cases = [[2, -1, 1, 2, 2], [-1, -2, -3, -4, -5, 6], [1, -1, 5, 1, 4], [-2, 1, -1, -2, -2], [-1, -1, -1]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => (rnd(2) ? 1 : -1) * (1 + rnd(5))));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n]\nnxt=lambda i:(i+a[i])%n\nfor i in range(n):\n    dir=a[i]>0;s=f=i\n    while True:\n        ns=nxt(s)\n        if (a[ns]>0)!=dir or ns==s:break\n        f1=nxt(f)\n        if (a[f1]>0)!=dir or f1==f:break\n        f2=nxt(f1)\n        if (a[f2]>0)!=dir or f2==f1:break\n        s,f=ns,f2\n        if s==f:print('true');sys.exit(0)\nprint('false')\n`,
    java: `import java.util.*;\npublic class Solution{static int n;static int[]a;static int nxt(int i){return (((i+a[i])%n)+n)%n;}public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();for(int i=0;i<n;i++){boolean dir=a[i]>0;int s=i,f=i;while(true){int ns=nxt(s);if((a[ns]>0)!=dir||ns==s)break;int f1=nxt(f);if((a[f1]>0)!=dir||f1==f)break;int f2=nxt(f1);if((a[f2]>0)!=dir||f2==f1)break;s=ns;f=f2;if(s==f){System.out.println("true");return;}}}System.out.println("false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];auto nxt=[&](int i){return (((i+a[i])%n)+n)%n;};for(int i=0;i<n;i++){bool dir=a[i]>0;int s=i,f=i;while(1){int ns=nxt(s);if((a[ns]>0)!=dir||ns==s)break;int f1=nxt(f);if((a[f1]>0)!=dir||f1==f)break;int f2=nxt(f1);if((a[f2]>0)!=dir||f2==f1)break;s=ns;f=f2;if(s==f){cout<<"true\\n";return 0;}}}cout<<"false\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[5005],n;\nint nxt(int i){return (((i+a[i])%n)+n)%n;}\nint main(void){if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);for(int i=0;i<n;i++){int dir=a[i]>0,s=i,f=i;while(1){int ns=nxt(s);if((a[ns]>0)!=dir||ns==s)break;int f1=nxt(f);if((a[f1]>0)!=dir||f1==f)break;int f2=nxt(f1);if((a[f2]>0)!=dir||f2==f1)break;s=ns;f=f2;if(s==f){puts("true");return 0;}}}puts("false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13D.push(buildBegSpec({
    slug: 'circular-array-loop', title: 'Circular Array Loop',
    description: 'Determine if a circular array of non-zero jumps contains a cycle of length > 1 where all jumps move in the same direction.',
    inputFormat: 'Line 1: n. Line 2: n non-zero integers (nums).', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 5000\nnums[i] != 0',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dir=a[i]>0', 'dir=True'),
      java: rs.java.replace('boolean dir=a[i]>0', 'boolean dir=true'),
      cpp: rs.cpp.replace('bool dir=a[i]>0', 'bool dir=true'),
      c: rs.c.replace('int dir=a[i]>0', 'int dir=1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['0 -> 2 -> 3 -> 0 is a valid forward cycle.', 'All cycles have length 1 or mixed signs -> false.'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13D };
