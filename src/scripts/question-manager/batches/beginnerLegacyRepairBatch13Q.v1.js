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

const makeRng = (init) => {
  let s = init >>> 0;
  return (n) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s % n;
  };
};

const buildBegSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds = ['sorting-decisions'],
  difficultyScore = 3, estimatedTimeMinutes = 15,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Check edge cases and integer overflow.', 'Verify input/output formatting carefully.'],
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
    difficulty: difficultyScore >= 7 ? 'Hard' : difficultyScore <= 3 ? 'Easy' : 'Medium',
    status: 'draft',
    isAssessmentOnly: pool === 'reserved_assessment',
    visibility: { scope: 'college', departmentIds: [] },
    sourceType: 'master_curated',
    originReference: `batches/beginnerLegacyRepairBatch13Q.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13Q.v1.js#${slug}`,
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
      input: tc.input, output: tc.expectedOutput, explanation: (explanations && explanations[i]) || 'Follows the problem specification.',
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

const beginnerLegacyRepairBatch13Q = [];

// 1. reverse-string
(() => {
  const rnd = makeRng(131701);
  const solve = (s) => [...s].reverse().join('');
  const cases = ['hello', 'Hannah', 'ab'];
  for (let i = 0; i < 17; i++) {
    let s = '';
    const n = 2 + rnd(15);
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(26));
    cases.push(s);
  }
  const rs = {
    python: `print(input().strip()[::-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(new StringBuilder(sc.next()).reverse().toString());}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;reverse(s.begin(),s.end());cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];\nint main(void){if(scanf("%100004s",s)!=1)return 0;int n=strlen(s);for(int i=n-1;i>=0;i--)putchar(s[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'reverse-string', title: 'Reverse String',
    description: 'Reverse the given string in-place.',
    inputFormat: 'Single string s.', outputFormat: 'Reversed string.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('[::-1]', ''),
      java: rs.java.replace('.reverse()', ''),
      cpp: rs.cpp.replace('reverse(s.begin(),s.end());', ''),
      c: rs.c.replace('int i=n-1;i>=0;i--', 'int i=0;i<n;i++'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 2. reverse-string-ii
(() => {
  const rnd = makeRng(131702);
  const solve = (s, k) => {
    const a = [...s];
    for (let i = 0; i < a.length; i += 2 * k) {
      let l = i, r = Math.min(i + k - 1, a.length - 1);
      while (l < r) { [a[l], a[r]] = [a[r], a[l]]; l++; r--; }
    }
    return a.join('');
  };
  const cases = [['abcdefg', 2], ['abcd', 2]];
  for (let i = 0; i < 18; i++) {
    let s = '';
    const n = 2 + rnd(15);
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(26));
    cases.push([s, 1 + rnd(5)]);
  }
  const rs = {
    python: `s=list(input().strip());k=int(input())\nfor i in range(0,len(s),2*k):s[i:i+k]=reversed(s[i:i+k])\nprint("".join(s))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);char[]a=sc.next().toCharArray();int k=sc.nextInt();for(int i=0;i<a.length;i+=2*k){int l=i,r=Math.min(i+k-1,a.length-1);while(l<r){char t=a[l];a[l++]=a[r];a[r--]=t;}}System.out.println(new String(a));}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;int k;if(!(cin>>s>>k))return 0;for(int i=0;i<(int)s.size();i+=2*k)reverse(s.begin()+i,s.begin()+min((int)s.size(),i+k));cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[10005];\nint main(void){int k;if(scanf("%10004s%d",s,&k)!=2)return 0;int n=strlen(s);for(int i=0;i<n;i+=2*k){int l=i,r=i+k-1<n-1?i+k-1:n-1;while(l<r){char t=s[l];s[l++]=s[r];s[r--]=t;}}puts(s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'reverse-string-ii', title: 'Reverse String II',
    description: 'Reverse the first k characters for every 2k characters counting from the start of s.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Modified string.', constraints: '1 <= s.length, k <= 10^4',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2*k', 'k'),
      java: rs.java.replace('2*k', 'k'),
      cpp: rs.cpp.replace('2*k', 'k'),
      c: rs.c.replace('2*k', 'k'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: `${solve(s, k)}\n` }),
  }));
})();

// 3. reverse-words-in-a-string-ii
(() => {
  const rnd = makeRng(131703);
  const solve = (s) => s.split(' ').reverse().join(' ');
  const cases = ['the sky is blue', 'a'];
  const words = ['hello', 'world', 'code', 'binari', 'dsa', 'algo'];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 2 + rnd(5) }, () => words[rnd(words.length)]).join(' '));
  const rs = {
    python: `print(" ".join(reversed(input().split())))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]ws=sc.nextLine().trim().split(" ");Collections.reverse(Arrays.asList(ws));System.out.println(String.join(" ",ws));}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){string line;if(!getline(cin,line))return 0;istringstream iss(line);vector<string>ws;string w;while(iss>>w)ws.push_back(w);for(int i=(int)ws.size()-1;i>=0;i--)cout<<ws[i]<<(i?" ":"");cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];\nvoid rev(int l,int r){while(l<r){char t=s[l];s[l++]=s[r];s[r--]=t;}}\nint main(void){if(!fgets(s,sizeof(s),stdin))return 0;int n=strlen(s);while(n&&(s[n-1]=='\\n'||s[n-1]=='\\r'))s[--n]=0;rev(0,n-1);for(int i=0;i<n;){int j=i;while(j<n&&s[j]!=' ')j++;rev(i,j-1);i=j+1;}puts(s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'reverse-words-in-a-string-ii', title: 'Reverse Words in a String II',
    description: 'Reverse the order of space-separated words in a sentence.',
    inputFormat: 'Single line: sentence.', outputFormat: 'Reversed words sentence.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('reversed(input().split())', 'input().split()'),
      java: rs.java.replace('Collections.reverse(Arrays.asList(ws));', ''),
      cpp: rs.cpp.replace('int i=(int)ws.size()-1;i>=0;i--', 'int i=0;i<(int)ws.size();i++').replace('i?" ":""', 'i+1<(int)ws.size()?" ":""'),
      c: rs.c.replace('rev(0,n-1);', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 4. reverse-words-in-a-string-iii
(() => {
  const rnd = makeRng(131704);
  const solve = (s) => s.split(' ').map((w) => [...w].reverse().join('')).join(' ');
  const cases = ["Let's take LeetCode contest", 'Mr Ding'];
  const words = ['hello', 'world', 'code', 'binari', 'dsa', 'algo'];
  for (let i = 0; i < 18; i++) cases.push(Array.from({ length: 1 + rnd(5) }, () => words[rnd(words.length)]).join(' '));
  const rs = {
    python: `print(" ".join(w[::-1] for w in input().split()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]ws=sc.nextLine().trim().split(" ");for(int i=0;i<ws.length;i++)ws[i]=new StringBuilder(ws[i]).reverse().toString();System.out.println(String.join(" ",ws));}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string line;if(!getline(cin,line))return 0;istringstream iss(line);string w;int f=0;while(iss>>w){reverse(w.begin(),w.end());cout<<(f++?" ":"")<<w;}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[50005];\nvoid rev(int l,int r){while(l<r){char t=s[l];s[l++]=s[r];s[r--]=t;}}\nint main(void){if(!fgets(s,sizeof(s),stdin))return 0;int n=strlen(s);while(n&&(s[n-1]=='\\n'||s[n-1]=='\\r'))s[--n]=0;for(int i=0;i<n;){int j=i;while(j<n&&s[j]!=' ')j++;rev(i,j-1);i=j+1;}puts(s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'reverse-words-in-a-string-iii', title: 'Reverse Words in a String III',
    description: 'Reverse the characters of each word in a sentence while preserving whitespace and initial word order.',
    inputFormat: 'Single line: sentence.', outputFormat: 'Modified sentence.', constraints: '1 <= s.length <= 5 * 10^4',
    primaryTopicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('w[::-1]', 'w'),
      java: rs.java.replace('.reverse()', ''),
      cpp: rs.cpp.replace('reverse(w.begin(),w.end());', ''),
      c: rs.c.replace('rev(i,j-1);', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 5. rings-and-rods
(() => {
  const rnd = makeRng(131705);
  const solve = (s) => {
    const m = Array(10).fill(0);
    for (let i = 0; i < s.length; i += 2) {
      const bit = s[i] === 'R' ? 1 : s[i] === 'G' ? 2 : 4;
      m[Number(s[i + 1])] |= bit;
    }
    return String(m.filter((x) => x === 7).length);
  };
  const cases = ['B0B6G0R6R0R6G9', 'B0R0G0R9R0B0G0', 'G4'];
  const cols = 'RGB';
  for (let i = 0; i < 17; i++) {
    const k = 3 + rnd(12);
    let s = '';
    for (let j = 0; j < k; j++) s += cols[rnd(3)] + String(rnd(10));
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip();m=[0]*10\nfor i in range(0,len(s),2):m[int(s[i+1])]|={'R':1,'G':2,'B':4}[s[i]]\nprint(m.count(7))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]m=new int[10];for(int i=0;i<s.length();i+=2){char c=s.charAt(i);m[s.charAt(i+1)-'0']|=(c=='R'?1:c=='G'?2:4);}int ans=0;for(int v:m)if(v==7)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int m[10]={};for(int i=0;i<(int)s.size();i+=2){char c=s[i];m[s[i+1]-'0']|=(c=='R'?1:c=='G'?2:4);}int ans=0;for(int v:m)if(v==7)ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[205];if(scanf("%204s",s)!=1)return 0;int m[10]={0};for(int i=0;s[i];i+=2){char c=s[i];m[s[i+1]-'0']|=(c=='R'?1:c=='G'?2:4);}int ans=0;for(int i=0;i<10;i++)if(m[i]==7)ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'rings-and-rods', title: 'Rings and Rods',
    description: 'Count how many of the 10 rods (0..9) have all three colors R, G, and B.',
    inputFormat: 'Single string rings.', outputFormat: 'Single integer.', constraints: '2 <= rings.length <= 200',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('m.count(7)', 'sum(x>0 for x in m)'),
      java: rs.java.replace('v==7', 'v>0'),
      cpp: rs.cpp.replace('v==7', 'v>0'),
      c: rs.c.replace('m[i]==7', 'm[i]>0'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

// 6. robot-bounded-in-circle
(() => {
  const rnd = makeRng(131706);
  const solve = (ins) => {
    let x = 0, y = 0, d = 0;
    const dx = [0, 1, 0, -1], dy = [1, 0, -1, 0];
    for (const c of ins) {
      if (c === 'G') { x += dx[d]; y += dy[d]; }
      else if (c === 'R') d = (d + 1) % 4;
      else d = (d + 3) % 4;
    }
    return (x === 0 && y === 0) || d !== 0 ? 'true' : 'false';
  };
  const cases = ['GGLLGG', 'GG', 'GL'];
  const ch = 'GLR';
  for (let i = 0; i < 17; i++) {
    let s = '';
    const n = 1 + rnd(15);
    for (let j = 0; j < n; j++) s += ch[rnd(3)];
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip();x=y=d=0;dx=(0,1,0,-1);dy=(1,0,-1,0)\nfor c in s:\n    if c=='G':x+=dx[d];y+=dy[d]\n    elif c=='R':d=(d+1)%4\n    else:d=(d+3)%4\nprint("true" if (x==0 and y==0) or d!=0 else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int x=0,y=0,d=0;int[]dx={0,1,0,-1},dy={1,0,-1,0};for(char c:s.toCharArray()){if(c=='G'){x+=dx[d];y+=dy[d];}else if(c=='R')d=(d+1)%4;else d=(d+3)%4;}System.out.println(((x==0&&y==0)||d!=0)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int x=0,y=0,d=0,dx[4]={0,1,0,-1},dy[4]={1,0,-1,0};for(char c:s){if(c=='G'){x+=dx[d];y+=dy[d];}else if(c=='R')d=(d+1)%4;else d=(d+3)%4;}cout<<(((x==0&&y==0)||d!=0)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[105];if(scanf("%104s",s)!=1)return 0;int x=0,y=0,d=0,dx[4]={0,1,0,-1},dy[4]={1,0,-1,0};for(int i=0;s[i];i++){if(s[i]=='G'){x+=dx[d];y+=dy[d];}else if(s[i]=='R')d=(d+1)%4;else d=(d+3)%4;}puts(((x==0&&y==0)||d!=0)?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'robot-bounded-in-circle', title: 'Robot Bounded In Circle',
    description: 'Return true if repeating the robot instructions forever keeps the robot within a bounded circle.',
    inputFormat: 'Single string instructions.', outputFormat: 'true or false.', constraints: '1 <= instructions.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('or d!=0', ''),
      java: rs.java.replace('||d!=0', ''),
      cpp: rs.cpp.replace('||d!=0', ''),
      c: rs.c.replace('||d!=0', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 7. robot-return-to-origin
(() => {
  const rnd = makeRng(131707);
  const solve = (m) => {
    let x = 0, y = 0;
    for (const c of m) { if (c === 'U') y++; else if (c === 'D') y--; else if (c === 'R') x++; else x--; }
    return x === 0 && y === 0 ? 'true' : 'false';
  };
  const cases = ['UD', 'LL', 'RRDD', 'UUDDLRLR'];
  const dirs = 'UDLR';
  for (let i = 0; i < 16; i++) {
    let s = '';
    const n = 2 + rnd(14);
    for (let j = 0; j < n; j++) s += dirs[rnd(4)];
    cases.push(s);
  }
  const rs = {
    python: `s=input().strip()\nprint("true" if s.count('U')==s.count('D') and s.count('L')==s.count('R') else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int x=0,y=0;for(char c:sc.next().toCharArray()){if(c=='U')y++;else if(c=='D')y--;else if(c=='R')x++;else x--;}System.out.println((x==0&&y==0)?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int x=0,y=0;for(char c:s){if(c=='U')y++;else if(c=='D')y--;else if(c=='R')x++;else x--;}cout<<((x==0&&y==0)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[20005];\nint main(void){if(scanf("%20004s",s)!=1)return 0;int x=0,y=0;for(int i=0;s[i];i++){if(s[i]=='U')y++;else if(s[i]=='D')y--;else if(s[i]=='R')x++;else x--;}puts((x==0&&y==0)?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'robot-return-to-origin', title: 'Robot Return to Origin',
    description: 'Return true if the robot returns to (0, 0) after executing U/D/L/R moves.',
    inputFormat: 'Single string moves.', outputFormat: 'true or false.', constraints: '1 <= moves.length <= 2 * 10^4',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("and s.count('L')==s.count('R')", ''),
      java: rs.java.replace('&&y==0', ''),
      cpp: rs.cpp.replace('&&y==0', ''),
      c: rs.c.replace('&&y==0', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 8. roman-to-integer
(() => {
  const rnd = makeRng(131708);
  const val = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const solve = (s) => {
    let ans = 0;
    for (let i = 0; i < s.length; i++) {
      if (i + 1 < s.length && val[s[i]] < val[s[i + 1]]) ans -= val[s[i]];
      else ans += val[s[i]];
    }
    return String(ans);
  };
  const toRoman = (n) => {
    const syms = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let r = '';
    for (const [v, sym] of syms) while (n >= v) { r += sym; n -= v; }
    return r;
  };
  const cases = ['III', 'LVIII', 'MCMXCIV', 'IV', 'IX', 'XL', 'XC', 'CD', 'CM'];
  for (let i = 0; i < 11; i++) cases.push(toRoman(1 + rnd(3999)));
  const rs = {
    python: `s=input().strip();v={'I':1,'V':5,'X':10,'L':50,'C':100,'D':500,'M':1000};ans=0\nfor i in range(len(s)):\n    if i+1<len(s) and v[s[i]]<v[s[i+1]]:ans-=v[s[i]]\n    else:ans+=v[s[i]]\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int v(char c){switch(c){case 'I':return 1;case 'V':return 5;case 'X':return 10;case 'L':return 50;case 'C':return 100;case 'D':return 500;default:return 1000;}}public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int ans=0;for(int i=0;i<s.length();i++){int a=v(s.charAt(i));if(i+1<s.length()&&a<v(s.charAt(i+1)))ans-=a;else ans+=a;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint v(char c){switch(c){case 'I':return 1;case 'V':return 5;case 'X':return 10;case 'L':return 50;case 'C':return 100;case 'D':return 500;default:return 1000;}}\nint main(){string s;if(!(cin>>s))return 0;int ans=0;for(int i=0;i<(int)s.size();i++){int a=v(s[i]);if(i+1<(int)s.size()&&a<v(s[i+1]))ans-=a;else ans+=a;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint v(char c){switch(c){case 'I':return 1;case 'V':return 5;case 'X':return 10;case 'L':return 50;case 'C':return 100;case 'D':return 500;default:return 1000;}}\nint main(void){char s[25];if(scanf("%24s",s)!=1)return 0;int n=strlen(s),ans=0;for(int i=0;i<n;i++){int a=v(s[i]);if(i+1<n&&a<v(s[i+1]))ans-=a;else ans+=a;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'roman-to-integer', title: 'Roman to Integer',
    description: 'Convert a valid Roman numeral string (1..3999) to an integer.',
    inputFormat: 'Single Roman numeral string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 15',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ans-=v[s[i]]', 'ans+=v[s[i]]'),
      java: rs.java.replace('ans-=a', 'ans+=a'),
      cpp: rs.cpp.replace('ans-=a', 'ans+=a'),
      c: rs.c.replace('ans-=a', 'ans+=a'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

// 9. rotate-image
(() => {
  const rnd = makeRng(131709);
  const solve = (g) => {
    const n = g.length;
    const out = [];
    for (let i = 0; i < n; i++) {
      const row = [];
      for (let j = n - 1; j >= 0; j--) row.push(g[j][i]);
      out.push(row.join(' '));
    }
    return out.join('\n');
  };
  const cases = [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(5);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(50))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[1+i*n:1+(i+1)*n] for i in range(n)]\nfor i in range(n):print(" ".join(str(g[j][i]) for j in range(n-1,-1,-1)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[][]g=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();for(int i=0;i<n;i++){StringBuilder sb=new StringBuilder();for(int j=n-1;j>=0;j--){if(sb.length()>0)sb.append(' ');sb.append(g[j][i]);}System.out.println(sb);}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<vector<int>>g(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)cin>>g[i][j];for(int i=0;i<n;i++){for(int j=n-1;j>=0;j--)cout<<(j<n-1?" ":"")<<g[j][i];cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint g[25][25];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);for(int i=0;i<n;i++){for(int j=n-1;j>=0;j--)printf("%s%d",j<n-1?" ":"",g[j][i]);putchar('\\n');}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'rotate-image', title: 'Rotate Image',
    description: 'Rotate an n x n 2D matrix by 90 degrees clockwise.',
    inputFormat: 'Line 1: n. Next n lines: n integers.', outputFormat: 'n lines of n integers.', constraints: '1 <= n <= 20',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(n-1,-1,-1)', 'range(n)'),
      java: rs.java.replace('j=n-1;j>=0;j--', 'j=0;j<n;j++'),
      cpp: rs.cpp.replace('j=n-1;j>=0;j--', 'j=0;j<n;j++').replace('j<n-1', 'j>0'),
      c: rs.c.replace('j=n-1;j>=0;j--', 'j=0;j<n;j++').replace('j<n-1', 'j>0'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: `${solve(g)}\n` }),
  }));
})();

// 10. rotate-string
(() => {
  const rnd = makeRng(131710);
  const solve = (s, g) => (s.length === g.length && (s + s).includes(g) ? 'true' : 'false');
  const cases = [['abcde', 'cdeab'], ['abcde', 'abced'], ['a', 'aa']];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    let s = '';
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(4));
    const k = rnd(n);
    const g = i % 2 === 0 ? s.slice(k) + s.slice(0, k) : [...s].sort(() => rnd(3) - 1).join('');
    cases.push([s, g]);
  }
  const rs = {
    python: `s=input().strip();g=input().strip()\nprint("true" if len(s)==len(g) and g in s+s else "false")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),g=sc.next();System.out.println((s.length()==g.length()&&(s+s).contains(g))?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,g;if(!(cin>>s>>g))return 0;cout<<((s.size()==g.size()&&(s+s).find(g)!=string::npos)?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[105],g[105],t[210];\nint main(void){if(scanf("%104s%104s",s,g)!=2)return 0;strcpy(t,s);strcat(t,s);puts((strlen(s)==strlen(g)&&strstr(t,g))?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'rotate-string', title: 'Rotate String',
    description: 'Return true if s can become goal after some number of cyclic left shifts.',
    inputFormat: 'Line 1: s. Line 2: goal.', outputFormat: 'true or false.', constraints: '1 <= s.length, goal.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(s)==len(g) and ', ''),
      java: rs.java.replace('s.length()==g.length()&&', ''),
      cpp: rs.cpp.replace('s.size()==g.size()&&', ''),
      c: rs.c.replace('strlen(s)==strlen(g)&&', ''),
    },
    pairs: cases, makeCase: ([s, g]) => ({ input: `${s}\n${g}\n`, output: `${solve(s, g)}\n` }),
  }));
})();

// 11. number-of-boomerangs
(() => {
  const rnd = makeRng(131711);
  const solve = (pts) => {
    let ans = 0;
    for (let i = 0; i < pts.length; i++) {
      const mp = new Map();
      for (let j = 0; j < pts.length; j++) if (i !== j) {
        const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
        const d = dx * dx + dy * dy;
        mp.set(d, (mp.get(d) || 0) + 1);
      }
      for (const c of mp.values()) ans += c * (c - 1);
    }
    return String(ans);
  };
  const cases = [[[0, 0], [1, 0], [2, 0]], [[1, 1], [2, 2], [3, 3]], [[1, 1]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    const seen = new Set(), pts = [];
    while (pts.length < n) {
      const x = rnd(11) - 5, y = rnd(11) - 5, k = `${x},${y}`;
      if (!seen.has(k)) { seen.add(k); pts.push([x, y]); }
    }
    cases.push(pts);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];p=[(d[1+2*i],d[2+2*i]) for i in range(n)];ans=0\nfor i in range(n):\n    c=Counter((p[i][0]-p[j][0])**2+(p[i][1]-p[j][1])**2 for j in range(n) if i!=j)\n    ans+=sum(v*(v-1) for v in c.values())\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]x=new int[n],y=new int[n];for(int i=0;i<n;i++){x[i]=sc.nextInt();y[i]=sc.nextInt();}int ans=0;for(int i=0;i<n;i++){Map<Integer,Integer>mp=new HashMap<>();for(int j=0;j<n;j++)if(i!=j){int dx=x[i]-x[j],dy=y[i]-y[j],d=dx*dx+dy*dy;mp.put(d,mp.getOrDefault(d,0)+1);}for(int c:mp.values())ans+=c*(c-1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>x(n),y(n);for(int i=0;i<n;i++)cin>>x[i]>>y[i];int ans=0;for(int i=0;i<n;i++){unordered_map<int,int>mp;for(int j=0;j<n;j++)if(i!=j){int dx=x[i]-x[j],dy=y[i]-y[j];mp[dx*dx+dy*dy]++;}for(auto&[k,c]:mp)ans+=c*(c-1);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint x[505],y[505],d[505];\nint cmp(const void*a,const void*b){int va=*(int*)a,vb=*(int*)b;return (va>vb)-(va<vb);}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d%d",x+i,y+i);int ans=0;for(int i=0;i<n;i++){int m=0;for(int j=0;j<n;j++)if(i!=j){int dx=x[i]-x[j],dy=y[i]-y[j];d[m++]=dx*dx+dy*dy;}qsort(d,m,sizeof(int),cmp);for(int k=0;k<m;){int l=k;while(l<m&&d[l]==d[k])l++;int c=l-k;ans+=c*(c-1);k=l;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'number-of-boomerangs', title: 'Number of Boomerangs',
    description: 'Count ordered triples (i, j, k) of distinct points where dist(i, j) == dist(i, k).',
    inputFormat: 'Line 1: n. Next n lines: x y.', outputFormat: 'Single integer.', constraints: '1 <= n <= 500',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('v*(v-1)', 'v*(v-1)//2'),
      java: rs.java.replace('c*(c-1)', 'c*(c-1)/2'),
      cpp: rs.cpp.replace('c*(c-1)', 'c*(c-1)/2'),
      c: rs.c.replace('c*(c-1)', 'c*(c-1)/2'),
    },
    pairs: cases, makeCase: (pts) => ({ input: `${pts.length}\n${pts.map((p) => p.join(' ')).join('\n')}\n`, output: solve(pts) }),
  }));
})();

// 12. number-of-burgers-with-no-waste-of-ingredients
(() => {
  const rnd = makeRng(131712);
  const solve = (t, c) => {
    if (t % 2 !== 0) return 'NONE';
    const j = t / 2 - c, s = c - j;
    return j >= 0 && s >= 0 ? `${j} ${s}` : 'NONE';
  };
  const cases = [[16, 7], [17, 4], [4, 17], [0, 0]];
  for (let i = 0; i < 16; i++) {
    const j = rnd(20), s = rnd(20);
    cases.push(i % 4 === 0 ? [4 * j + 2 * s + 1, j + s] : [4 * j + 2 * s, j + s]);
  }
  const rs = {
    python: `t,c=map(int,input().split())\nif t%2 or t<2*c or t>4*c:print("NONE")\nelse:print(t//2-c,2*c-t//2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int t=sc.nextInt(),c=sc.nextInt();if(t%2!=0||t<2*c||t>4*c)System.out.println("NONE");else System.out.println((t/2-c)+" "+(2*c-t/2));}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int t,c;if(!(cin>>t>>c))return 0;if(t%2||t<2*c||t>4*c)cout<<"NONE\\n";else cout<<t/2-c<<" "<<2*c-t/2<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int t,c;if(scanf("%d%d",&t,&c)!=2)return 0;if(t%2||t<2*c||t>4*c)puts("NONE");else printf("%d %d\\n",t/2-c,2*c-t/2);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'number-of-burgers-with-no-waste-of-ingredients', title: 'Number of Burgers with No Waste of Ingredients',
    description: 'Return "jumbo small" counts using all tomatoSlices (4*j + 2*s) and cheeseSlices (j + s), or NONE.',
    inputFormat: 'Single line: tomatoSlices cheeseSlices.', outputFormat: 'Two integers or NONE.', constraints: '0 <= tomatoSlices, cheeseSlices <= 10^7',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('t%2 or ', ''),
      java: rs.java.replace('t%2!=0||', ''),
      cpp: rs.cpp.replace('t%2||', ''),
      c: rs.c.replace('t%2||', ''),
    },
    pairs: cases, makeCase: ([t, c]) => ({ input: `${t} ${c}\n`, output: `${solve(t, c)}\n` }),
  }));
})();

// 13. number-of-days-in-a-month
(() => {
  const rnd = makeRng(131713);
  const solve = (y, m) => {
    const days = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const leap = y % 400 === 0 || (y % 4 === 0 && y % 100 !== 0);
    return String(m === 2 && leap ? 29 : days[m]);
  };
  const cases = [[1992, 7], [2000, 2], [1900, 2], [2024, 2]];
  for (let i = 0; i < 16; i++) cases.push([1583 + rnd(600), 1 + rnd(12)]);
  const rs = {
    python: `y,m=map(int,input().split())\nd=[0,31,28,31,30,31,30,31,31,30,31,30,31]\nprint(29 if m==2 and (y%400==0 or (y%4==0 and y%100!=0)) else d[m])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int y=sc.nextInt(),m=sc.nextInt();int[]d={0,31,28,31,30,31,30,31,31,30,31,30,31};boolean leap=(y%400==0||(y%4==0&&y%100!=0));System.out.println(m==2&&leap?29:d[m]);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int y,m;if(!(cin>>y>>m))return 0;int d[]={0,31,28,31,30,31,30,31,31,30,31,30,31};bool leap=(y%400==0||(y%4==0&&y%100!=0));cout<<(m==2&&leap?29:d[m])<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int y,m;if(scanf("%d%d",&y,&m)!=2)return 0;int d[]={0,31,28,31,30,31,30,31,31,30,31,30,31};int leap=(y%400==0||(y%4==0&&y%100!=0));printf("%d\\n",m==2&&leap?29:d[m]);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'number-of-days-in-a-month', title: 'Number of Days in a Month',
    description: 'Return the number of days in month of year according to the Gregorian calendar.',
    inputFormat: 'Single line: year month.', outputFormat: 'Single integer.', constraints: '1583 <= year <= 2100\n1 <= month <= 12',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and y%100!=0', ''),
      java: rs.java.replace('&&y%100!=0', ''),
      cpp: rs.cpp.replace('&&y%100!=0', ''),
      c: rs.c.replace('&&y%100!=0', ''),
    },
    pairs: cases, makeCase: ([y, m]) => ({ input: `${y} ${m}\n`, output: solve(y, m) }),
  }));
})();

// 14. perform-string-shifts
(() => {
  const rnd = makeRng(131714);
  const solve = (s, sh) => {
    let net = 0;
    for (const [d, a] of sh) net += d === 0 ? a : -a;
    const n = s.length;
    net = ((net % n) + n) % n;
    return s.slice(net) + s.slice(0, net);
  };
  const cases = [['abc', [[0, 1], [1, 2]]], ['abcdefg', [[1, 1], [1, 1], [0, 2], [1, 3]]]];
  for (let i = 0; i < 18; i++) {
    let s = '';
    const n = 2 + rnd(10);
    for (let j = 0; j < n; j++) s += String.fromCharCode(97 + rnd(8));
    const k = 1 + rnd(6);
    cases.push([s, Array.from({ length: k }, () => [rnd(2), rnd(15)])]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0];k=int(d[1]);net=0\nfor i in range(k):\n    dr,am=int(d[2+2*i]),int(d[3+2*i])\n    net+=am if dr==0 else -am\nnet%=len(s)\nprint(s[net:]+s[:net])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int k=sc.nextInt(),net=0;for(int i=0;i<k;i++){int d=sc.nextInt(),a=sc.nextInt();net+=(d==0?a:-a);}int n=s.length();net=((net%n)+n)%n;System.out.println(s.substring(net)+s.substring(0,net));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;int k;if(!(cin>>s>>k))return 0;int net=0;for(int i=0;i<k;i++){int d,a;cin>>d>>a;net+=(d==0?a:-a);}int n=s.size();net=((net%n)+n)%n;cout<<s.substr(net)+s.substr(0,net)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[105];int k;if(scanf("%104s%d",s,&k)!=2)return 0;int net=0;for(int i=0;i<k;i++){int d,a;scanf("%d%d",&d,&a);net+=(d==0?a:-a);}int n=strlen(s);net=((net%n)+n)%n;printf("%s%.*s\\n",s+net,net,s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'perform-string-shifts', title: 'Perform String Shifts',
    description: 'Apply left (0, amt) and right (1, amt) shifts to string s and return the final string.',
    inputFormat: 'Line 1: s. Line 2: k. Next k lines: direction amount.', outputFormat: 'Shifted string.', constraints: '1 <= s.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('am if dr==0 else -am', '-am if dr==0 else am'),
      java: rs.java.replace('d==0?a:-a', 'd==0?-a:a'),
      cpp: rs.cpp.replace('d==0?a:-a', 'd==0?-a:a'),
      c: rs.c.replace('d==0?a:-a', 'd==0?-a:a'),
    },
    pairs: cases, makeCase: ([s, sh]) => ({ input: `${s}\n${sh.length}\n${sh.map((x) => x.join(' ')).join('\n')}\n`, output: `${solve(s, sh)}\n` }),
  }));
})();

// 15. prime-palindrome
(() => {
  const rnd = makeRng(131715);
  const isPrime = (x) => {
    if (x < 2) return false;
    for (let d = 2; d * d <= x; d++) if (x % d === 0) return false;
    return true;
  };
  const solve = (n) => {
    if (n <= 11 && isPrime(n)) {
      if (String(n) === [...String(n)].reverse().join('')) return String(n);
    }
    if (n <= 2) return '2';
    if (n <= 3) return '3';
    if (n <= 5) return '5';
    if (n <= 7) return '7';
    if (n <= 11) return '11';
    for (let len = 1; len < 6; len++) {
      const start = Math.pow(10, len - 1), end = Math.pow(10, len);
      for (let r = start; r < end; r++) {
        const s = String(r);
        const pal = Number(s + [...s.slice(0, -1)].reverse().join(''));
        if (pal >= n && isPrime(pal)) return String(pal);
      }
    }
    return '0';
  };
  const cases = [6, 8, 13, 1, 2, 100, 999];
  for (let i = 0; i < 13; i++) cases.push(1 + rnd(20000));
  const rs = {
    python: `n=int(input())\ndef isp(x):\n    if x<2:return False\n    d=2\n    while d*d<=x:\n        if x%d==0:return False\n        d+=1\n    return True\nif n<=11:\n    for x in (2,3,5,7,11):\n        if x>=n:print(x);break\nelse:\n    for L in range(1,6):\n        for r in range(10**(L-1),10**L):\n            s=str(r);p=int(s+s[:-1][::-1])\n            if p>=n and isp(p):print(p);exit()\n`,
    java: `import java.util.*;\npublic class Solution{static boolean isp(int x){if(x<2)return false;for(int d=2;d*d<=x;d++)if(x%d==0)return false;return true;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]sm={2,3,5,7,11};for(int x:sm)if(x>=n){System.out.println(x);return;}for(int L=1;L<6;L++){int st=(int)Math.pow(10,L-1),en=st*10;for(int r=st;r<en;r++){String s=String.valueOf(r);String p=s+new StringBuilder(s.substring(0,L-1)).reverse();int v=Integer.parseInt(p);if(v>=n&&isp(v)){System.out.println(v);return;}}}}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nbool isp(int x){if(x<2)return false;for(int d=2;d*d<=x;d++)if(x%d==0)return false;return true;}\nint main(){int n;if(!(cin>>n))return 0;for(int x:{2,3,5,7,11})if(x>=n){cout<<x<<"\\n";return 0;}for(int L=1,st=1;L<6;L++,st*=10){for(int r=st;r<st*10;r++){string s=to_string(r),t=s.substr(0,L-1);reverse(t.begin(),t.end());int v=stoi(s+t);if(v>=n&&isp(v)){cout<<v<<"\\n";return 0;}}}return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\nint isp(int x){if(x<2)return 0;for(int d=2;d*d<=x;d++)if(x%d==0)return 0;return 1;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int sm[5]={2,3,5,7,11};for(int i=0;i<5;i++)if(sm[i]>=n){printf("%d\\n",sm[i]);return 0;}for(int L=1,st=1;L<6;L++,st*=10){for(int r=st;r<st*10;r++){char s[12],p[24];sprintf(s,"%d",r);strcpy(p,s);int k=L;for(int i=L-2;i>=0;i--)p[k++]=s[i];p[k]=0;int v=atoi(p);if(v>=n&&isp(v)){printf("%d\\n",v);return 0;}}}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'prime-palindrome', title: 'Prime Palindrome',
    description: 'Return the smallest prime palindrome >= n.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^8',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=n', '>n'),
      java: rs.java.replaceAll('>=n', '>n'),
      cpp: rs.cpp.replaceAll('>=n', '>n'),
      c: rs.c.replaceAll('>=n', '>n'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
  }));
})();

// 16. rearrange-words-in-a-sentence
(() => {
  const rnd = makeRng(131716);
  const solve = (s) => {
    const ws = s.toLowerCase().split(' ').map((w, i) => [w, i]).sort((a, b) => a[0].length - b[0].length || a[1] - b[1]).map((x) => x[0]);
    const res = ws.join(' ');
    return res[0].toUpperCase() + res.slice(1);
  };
  const cases = ['Leetcode is cool', 'Keep calm and code on', 'To be or not to be'];
  const words = ['a', 'be', 'is', 'on', 'cat', 'dog', 'code', 'calm', 'cool', 'hello', 'world'];
  for (let i = 0; i < 17; i++) {
    const ws = Array.from({ length: 2 + rnd(6) }, () => words[rnd(words.length)]);
    const s = ws.join(' ');
    cases.push(s[0].toUpperCase() + s.slice(1));
  }
  const rs = {
    python: `ws=input().strip().lower().split()\nws.sort(key=len)\nres=" ".join(ws)\nprint(res[0].upper()+res[1:])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]ws=sc.nextLine().trim().toLowerCase().split(" ");Arrays.sort(ws,Comparator.comparingInt(String::length));String res=String.join(" ",ws);System.out.println(Character.toUpperCase(res.charAt(0))+res.substring(1));}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <cctype>\nusing namespace std;\nint main(){string line;if(!getline(cin,line))return 0;line[0]=tolower((unsigned char)line[0]);istringstream iss(line);vector<string>ws;string w;while(iss>>w)ws.push_back(w);stable_sort(ws.begin(),ws.end(),[](const string&a,const string&b){return a.size()<b.size();});ws[0][0]=toupper((unsigned char)ws[0][0]);for(int i=0;i<(int)ws.size();i++)cout<<(i?" ":"")<<ws[i];cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n#include <ctype.h>\ntypedef struct{char w[105];int len,idx;}W;\nW ws[10005];\nchar line[100005];\nint cmp(const void*a,const void*b){W*x=(W*)a,*y=(W*)b;if(x->len!=y->len)return (x->len>y->len)-(x->len<y->len);return (x->idx>y->idx)-(x->idx<y->idx);}\nint main(void){if(!fgets(line,sizeof(line),stdin))return 0;int L=strlen(line);while(L&&(line[L-1]=='\\n'||line[L-1]=='\\r'))line[--L]=0;line[0]=tolower((unsigned char)line[0]);int n=0;char*p=strtok(line," ");while(p){strcpy(ws[n].w,p);ws[n].len=strlen(p);ws[n].idx=n;n++;p=strtok(NULL," ");}qsort(ws,n,sizeof(W),cmp);ws[0].w[0]=toupper((unsigned char)ws[0].w[0]);for(int i=0;i<n;i++)printf("%s%s",i?" ":"",ws[i].w);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'rearrange-words-in-a-sentence', title: 'Rearrange Words in a Sentence',
    description: 'Sort words in a sentence by increasing length (preserving tie order) and capitalize only the first letter.',
    inputFormat: 'Single line: text.', outputFormat: 'Reordered sentence.', constraints: '1 <= text.length <= 10^5',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('.lower()', ''),
      java: rs.java.replace('.toLowerCase()', ''),
      cpp: rs.cpp.replace('tolower((unsigned char)line[0])', 'line[0]'),
      c: rs.c.replace('tolower((unsigned char)line[0])', 'line[0]'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 17. remove-interval
(() => {
  const rnd = makeRng(131717);
  const solve = (iv, rem) => {
    const [rl, rr] = rem;
    const res = [];
    for (const [a, b] of iv) {
      if (b <= rl || a >= rr) res.push(`${a} ${b}`);
      else {
        if (a < rl) res.push(`${a} ${rl}`);
        if (b > rr) res.push(`${rr} ${b}`);
      }
    }
    return res.length ? res.join('\n') : 'NONE';
  };
  const cases = [[[[0, 2], [3, 4], [5, 7]], [1, 6]], [[[0, 5]], [2, 3]], [[[0, 2]], [0, 5]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(6);
    const iv = [];
    let cur = rnd(5);
    for (let j = 0; j < n; j++) { const nxt = cur + 1 + rnd(5); iv.push([cur, nxt]); cur = nxt + 1 + rnd(3); }
    const rl = rnd(cur), rr = rl + 1 + rnd(10);
    cases.push([iv, [rl, rr]]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,rl,rr=d[0],d[1],d[2];res=[]\nfor i in range(n):\n    a,b=d[3+2*i],d[4+2*i]\n    if b<=rl or a>=rr:res.append(f"{a} {b}")\n    else:\n        if a<rl:res.append(f"{a} {rl}")\n        if b>rr:res.append(f"{rr} {b}")\nprint("\\n".join(res) if res else "NONE")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),rl=sc.nextInt(),rr=sc.nextInt();boolean any=false;for(int i=0;i<n;i++){int a=sc.nextInt(),b=sc.nextInt();if(b<=rl||a>=rr){System.out.println(a+" "+b);any=true;}else{if(a<rl){System.out.println(a+" "+rl);any=true;}if(b>rr){System.out.println(rr+" "+b);any=true;}}}if(!any)System.out.println("NONE");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,rl,rr,any=0;if(!(cin>>n>>rl>>rr))return 0;for(int i=0;i<n;i++){int a,b;cin>>a>>b;if(b<=rl||a>=rr){cout<<a<<" "<<b<<"\\n";any=1;}else{if(a<rl){cout<<a<<" "<<rl<<"\\n";any=1;}if(b>rr){cout<<rr<<" "<<b<<"\\n";any=1;}}}if(!any)cout<<"NONE\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,rl,rr,any=0;if(scanf("%d%d%d",&n,&rl,&rr)!=3)return 0;for(int i=0;i<n;i++){int a,b;scanf("%d%d",&a,&b);if(b<=rl||a>=rr){printf("%d %d\\n",a,b);any=1;}else{if(a<rl){printf("%d %d\\n",a,rl);any=1;}if(b>rr){printf("%d %d\\n",rr,b);any=1;}}}if(!any)puts("NONE");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'remove-interval', title: 'Remove Interval',
    description: 'Remove [toBeRemoved[0], toBeRemoved[1]) from disjoint sorted intervals and output remaining intervals or NONE.',
    inputFormat: 'Line 1: n rl rr. Next n lines: a b.', outputFormat: 'Remaining intervals "a b" or NONE.', constraints: '1 <= n <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if b>rr:res.append(f"{rr} {b}")', ''),
      java: rs.java.replace('if(b>rr){System.out.println(rr+" "+b);any=true;}', ''),
      cpp: rs.cpp.replace('if(b>rr){cout<<rr<<" "<<b<<"\\n";any=1;}', ''),
      c: rs.c.replace('if(b>rr){printf("%d %d\\n",rr,b);any=1;}', ''),
    },
    pairs: cases, makeCase: ([iv, rem]) => ({ input: `${iv.length} ${rem[0]} ${rem[1]}\n${iv.map((x) => x.join(' ')).join('\n')}\n`, output: `${solve(iv, rem)}\n` }),
  }));
})();

// 18. replace-elements-in-an-array
(() => {
  const rnd = makeRng(131718);
  const solve = (nums, ops) => {
    const a = [...nums];
    const pos = new Map(a.map((v, i) => [v, i]));
    for (const [x, y] of ops) {
      const idx = pos.get(x);
      a[idx] = y;
      pos.delete(x);
      pos.set(y, idx);
    }
    return a.join(' ');
  };
  const cases = [[[1, 2, 4, 6], [[1, 3], [4, 7], [6, 1]]], [[1, 2], [[1, 3], [2, 1], [3, 2]]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(8);
    const nums = Array.from({ length: n }, (_, k) => k + 1);
    const cur = [...nums];
    const ops = [];
    for (let j = 0; j < 4; j++) {
      const idx = rnd(n), nv = 50 + j * 10 + rnd(9);
      ops.push([cur[idx], nv]);
      cur[idx] = nv;
    }
    cases.push([nums, ops]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];a=d[2:2+n];pos={v:i for i,v in enumerate(a)}\nfor i in range(m):\n    x,y=d[2+n+2*i],d[3+n+2*i];idx=pos.pop(x);a[idx]=y;pos[y]=idx\nprint(" ".join(map(str,a)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();int[]a=new int[n];Map<Integer,Integer>pos=new HashMap<>();for(int i=0;i<n;i++){a[i]=sc.nextInt();pos.put(a[i],i);}for(int i=0;i<m;i++){int x=sc.nextInt(),y=sc.nextInt(),idx=pos.remove(x);a[idx]=y;pos.put(y,idx);}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(a[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<int>a(n);unordered_map<int,int>pos;for(int i=0;i<n;i++){cin>>a[i];pos[a[i]]=i;}for(int i=0;i<m;i++){int x,y;cin>>x>>y;int idx=pos[x];pos.erase(x);a[idx]=y;pos[y]=idx;}for(int i=0;i<n;i++)cout<<(i?" ":"")<<a[i];cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],pos[1000005];\nint main(void){int n,m;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);pos[a[i]]=i;}for(int i=0;i<m;i++){int x,y;scanf("%d%d",&x,&y);int idx=pos[x];a[idx]=y;pos[y]=idx;}for(int i=0;i<n;i++)printf("%s%d",i?" ":"",a[i]);putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'replace-elements-in-an-array', title: 'Replace Elements in an Array',
    description: 'Apply m replacement operations [old, new] on distinct array nums and return the final array.',
    inputFormat: 'Line 1: n m. Line 2: nums. Next m lines: old new.', outputFormat: 'n space-separated integers.', constraints: '1 <= n, m <= 10^5\n1 <= vals <= 10^6',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('pos[y]=idx', ''),
      java: rs.java.replace('pos.put(y,idx);', ''),
      cpp: rs.cpp.replace('pos[y]=idx;', ''),
      c: rs.c.replace('pos[y]=idx;', ''),
    },
    pairs: cases, makeCase: ([a, ops]) => ({ input: `${a.length} ${ops.length}\n${a.join(' ')}\n${ops.map((x) => x.join(' ')).join('\n')}\n`, output: `${solve(a, ops)}\n` }),
  }));
})();

// 19. most-beautiful-item-for-each-query
(() => {
  const rnd = makeRng(131719);
  const solve = (items, qs) => {
    const s = [...items].sort((a, b) => a[0] - b[0]);
    const ps = [], bs = [];
    let mx = 0;
    for (const [p, b] of s) { mx = Math.max(mx, b); ps.push(p); bs.push(mx); }
    return qs.map((q) => {
      let l = 0, r = ps.length - 1, ans = 0;
      while (l <= r) {
        const m = (l + r) >> 1;
        if (ps[m] <= q) { ans = bs[m]; l = m + 1; }
        else r = m - 1;
      }
      return ans;
    }).join(' ');
  };
  const cases = [[[[1, 2], [3, 2], [2, 4], [5, 6], [3, 5]], [1, 2, 3, 4, 5, 6]], [[[1, 2], [1, 2], [1, 3], [1, 4]], [1]], [[[10, 1000]], [5]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(10), q = 1 + rnd(8);
    cases.push([Array.from({ length: n }, () => [1 + rnd(20), 1 + rnd(50)]), Array.from({ length: q }, () => 1 + rnd(25))]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn,q=d[0],d[1];it=sorted((d[2+2*i],d[3+2*i]) for i in range(n));qs=d[2+2*n:2+2*n+q]\nps=[];bs=[];mx=0\nfor p,b in it:mx=max(mx,b);ps.append(p);bs.append(mx)\nres=[]\nfor x in qs:\n    idx=bisect.bisect_right(ps,x)-1\n    res.append(bs[idx] if idx>=0 else 0)\nprint(" ".join(map(str,res)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),q=sc.nextInt();int[][]it=new int[n][2];for(int i=0;i<n;i++){it[i][0]=sc.nextInt();it[i][1]=sc.nextInt();}Arrays.sort(it,(a,b)->Integer.compare(a[0],b[0]));int[]ps=new int[n],bs=new int[n];int mx=0;for(int i=0;i<n;i++){mx=Math.max(mx,it[i][1]);ps[i]=it[i][0];bs[i]=mx;}StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int x=sc.nextInt(),l=0,r=n-1,ans=0;while(l<=r){int m=(l+r)/2;if(ps[m]<=x){ans=bs[m];l=m+1;}else r=m-1;}if(i>0)sb.append(' ');sb.append(ans);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,q;if(!(cin>>n>>q))return 0;vector<pair<int,int>>it(n);for(int i=0;i<n;i++)cin>>it[i].first>>it[i].second;sort(it.begin(),it.end());vector<int>ps(n),bs(n);int mx=0;for(int i=0;i<n;i++){mx=max(mx,it[i].second);ps[i]=it[i].first;bs[i]=mx;}for(int i=0;i<q;i++){int x;cin>>x;int idx=upper_bound(ps.begin(),ps.end(),x)-ps.begin()-1;cout<<(i?" ":"")<<(idx>=0?bs[idx]:0);}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int p,b;}It;\nIt it[100005];\nint ps[100005],bs[100005];\nint cmp(const void*a,const void*b){int pa=((It*)a)->p,pb=((It*)b)->p;return (pa>pb)-(pa<pb);}\nint main(void){int n,q;if(scanf("%d%d",&n,&q)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",&it[i].p,&it[i].b);qsort(it,n,sizeof(It),cmp);int mx=0;for(int i=0;i<n;i++){if(it[i].b>mx)mx=it[i].b;ps[i]=it[i].p;bs[i]=mx;}for(int i=0;i<q;i++){int x;scanf("%d",&x);int l=0,r=n-1,ans=0;while(l<=r){int m=(l+r)/2;if(ps[m]<=x){ans=bs[m];l=m+1;}else r=m-1;}printf("%s%d",i?" ":"",ans);}putchar('\\n');return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'most-beautiful-item-for-each-query', title: 'Most Beautiful Item for Each Query',
    description: 'For each query price, return the maximum beauty of an item with price <= query (or 0 if none).',
    inputFormat: 'Line 1: n q. Next n lines: price beauty. Last line: q queries.', outputFormat: 'q space-separated integers.', constraints: '1 <= n, q <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('bisect_right', 'bisect_left'),
      java: rs.java.replace('ps[m]<=x', 'ps[m]<x'),
      cpp: rs.cpp.replace('upper_bound', 'lower_bound'),
      c: rs.c.replace('ps[m]<=x', 'ps[m]<x'),
    },
    pairs: cases, makeCase: ([it, qs]) => ({ input: `${it.length} ${qs.length}\n${it.map((x) => x.join(' ')).join('\n')}\n${qs.join(' ')}\n`, output: `${solve(it, qs)}\n` }),
  }));
})();

// 20. missing-element-in-sorted-array
(() => {
  const rnd = makeRng(131720);
  const solve = (a, k) => {
    const miss = (i) => a[i] - a[0] - i;
    const n = a.length;
    if (k > miss(n - 1)) return String(a[n - 1] + k - miss(n - 1));
    let l = 0, r = n - 1;
    while (l < r) {
      const m = (l + r) >> 1;
      if (miss(m) < k) l = m + 1;
      else r = m;
    }
    return String(a[l - 1] + k - miss(l - 1));
  };
  const cases = [[[4, 7, 9, 10], 1], [[4, 7, 9, 10], 3], [[1, 2, 4], 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    const s = new Set();
    while (s.size < n) s.add(1 + rnd(30));
    cases.push([[...s].sort((x, y) => x - y), 1 + rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,k=d[0],d[1];a=d[2:2+n]\nmiss=lambda i:a[i]-a[0]-i\nif k>miss(n-1):print(a[-1]+k-miss(n-1))\nelse:\n    l,r=0,n-1\n    while l<r:\n        m=(l+r)//2\n        if miss(m)<k:l=m+1\n        else:r=m\n    print(a[l-1]+k-miss(l-1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),k=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int tot=a[n-1]-a[0]-(n-1);if(k>tot){System.out.println(a[n-1]+k-tot);return;}int l=0,r=n-1;while(l<r){int m=(l+r)/2;if(a[m]-a[0]-m<k)l=m+1;else r=m;}System.out.println(a[l-1]+k-(a[l-1]-a[0]-(l-1)));}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n>>k))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int tot=a[n-1]-a[0]-(n-1);if(k>tot){cout<<a[n-1]+k-tot<<"\\n";return 0;}int l=0,r=n-1;while(l<r){int m=(l+r)/2;if(a[m]-a[0]-m<k)l=m+1;else r=m;}cout<<a[l-1]+k-(a[l-1]-a[0]-(l-1))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[50005];\nint main(void){int n,k;if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int tot=a[n-1]-a[0]-(n-1);if(k>tot){printf("%d\\n",a[n-1]+k-tot);return 0;}int l=0,r=n-1;while(l<r){int m=(l+r)/2;if(a[m]-a[0]-m<k)l=m+1;else r=m;}printf("%d\\n",a[l-1]+k-(a[l-1]-a[0]-(l-1)));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'missing-element-in-sorted-array', title: 'Missing Element in Sorted Array',
    description: 'Return the kth missing number starting from nums[0] in strictly increasing array nums.',
    inputFormat: 'Line 1: n k. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 5 * 10^4',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k-miss(l-1)', 'k'),
      java: rs.java.replace('k-(a[l-1]-a[0]-(l-1))', 'k'),
      cpp: rs.cpp.replace('k-(a[l-1]-a[0]-(l-1))', 'k'),
      c: rs.c.replace('k-(a[l-1]-a[0]-(l-1))', 'k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length} ${k}\n${a.join(' ')}\n`, output: solve(a, k) }),
  }));
})();

// 21. modify-the-matrix
(() => {
  const rnd = makeRng(131721);
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const cm = Array(n).fill(-1);
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) cm[j] = Math.max(cm[j], g[i][j]);
    return g.map((r) => r.map((v, j) => (v === -1 ? cm[j] : v)).join(' ')).join('\n');
  };
  const cases = [[[1, 2, -1], [4, -1, 6], [7, 8, 9]], [[3, -1], [5, 2]]];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(4), n = 2 + rnd(4);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd(3) === 0 ? -1 : rnd(20)))));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\ncm=[max(g[i][j] for i in range(m)) for j in range(n)]\nfor i in range(m):print(" ".join(str(cm[j] if g[i][j]==-1 else g[i][j]) for j in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];int[]cm=new int[n];Arrays.fill(cm,-1);for(int i=0;i<m;i++)for(int j=0;j<n;j++){g[i][j]=sc.nextInt();cm[j]=Math.max(cm[j],g[i][j]);}for(int i=0;i<m;i++){StringBuilder sb=new StringBuilder();for(int j=0;j<n;j++){if(j>0)sb.append(' ');sb.append(g[i][j]==-1?cm[j]:g[i][j]);}System.out.println(sb);}}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));vector<int>cm(n,-1);for(int i=0;i<m;i++)for(int j=0;j<n;j++){cin>>g[i][j];cm[j]=max(cm[j],g[i][j]);}for(int i=0;i<m;i++){for(int j=0;j<n;j++)cout<<(j?" ":"")<<(g[i][j]==-1?cm[j]:g[i][j]);cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint g[55][55],cm[55];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int j=0;j<n;j++)cm[j]=-1;for(int i=0;i<m;i++)for(int j=0;j<n;j++){scanf("%d",&g[i][j]);if(g[i][j]>cm[j])cm[j]=g[i][j];}for(int i=0;i<m;i++){for(int j=0;j<n;j++)printf("%s%d",j?" ":"",g[i][j]==-1?cm[j]:g[i][j]);putchar('\\n');}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'modify-the-matrix', title: 'Modify the Matrix',
    description: 'Replace every -1 in the matrix with the maximum element in its column.',
    inputFormat: 'Line 1: m n. Next m lines: n integers.', outputFormat: 'm lines of n integers.', constraints: '2 <= m, n <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cm[j] if g[i][j]==-1 else g[i][j]', 'g[i][j]'),
      java: rs.java.replace('g[i][j]==-1?cm[j]:g[i][j]', 'g[i][j]'),
      cpp: rs.cpp.replace('g[i][j]==-1?cm[j]:g[i][j]', 'g[i][j]'),
      c: rs.c.replace('g[i][j]==-1?cm[j]:g[i][j]', 'g[i][j]'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map((r) => r.join(' ')).join('\n')}\n`, output: `${solve(g)}\n` }),
  }));
})();

// 22. monotonic-array -> already in 13N; use missing-ranges instead!
// 22. missing-ranges
(() => {
  const rnd = makeRng(131722);
  const solve = (a, lo, hi) => {
    const res = [];
    let prev = lo - 1;
    for (let i = 0; i <= a.length; i++) {
      const cur = i < a.length ? a[i] : hi + 1;
      if (cur - prev >= 2) res.push(`${prev + 1} ${cur - 1}`);
      prev = cur;
    }
    return res.length ? res.join('\n') : 'NONE';
  };
  const cases = [[[0, 1, 3, 50, 75], 0, 99], [[-1], -1, -1], [[], 1, 5]];
  for (let i = 0; i < 17; i++) {
    const lo = rnd(10), hi = lo + 5 + rnd(20);
    const s = new Set();
    const k = rnd(8);
    for (let j = 0; j < k; j++) s.add(lo + rnd(hi - lo + 1));
    cases.push([[...s].sort((x, y) => x - y), lo, hi]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,lo,hi=d[0],d[1],d[2];a=d[3:3+n];prev=lo-1;res=[]\nfor i in range(n+1):\n    cur=a[i] if i<n else hi+1\n    if cur-prev>=2:res.append(f"{prev+1} {cur-1}")\n    prev=cur\nprint("\\n".join(res) if res else "NONE")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),lo=sc.nextInt(),hi=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int prev=lo-1;boolean any=false;for(int i=0;i<=n;i++){int cur=i<n?a[i]:hi+1;if(cur-prev>=2){System.out.println((prev+1)+" "+(cur-1));any=true;}prev=cur;}if(!any)System.out.println("NONE");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,lo,hi;if(!(cin>>n>>lo>>hi))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int prev=lo-1,any=0;for(int i=0;i<=n;i++){int cur=i<n?a[i]:hi+1;if(cur-prev>=2){cout<<prev+1<<" "<<cur-1<<"\\n";any=1;}prev=cur;}if(!any)cout<<"NONE\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n,lo,hi;if(scanf("%d%d%d",&n,&lo,&hi)!=3)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int prev=lo-1,any=0;for(int i=0;i<=n;i++){int cur=i<n?a[i]:hi+1;if(cur-prev>=2){printf("%d %d\\n",prev+1,cur-1);any=1;}prev=cur;}if(!any)puts("NONE");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'missing-ranges', title: 'Missing Ranges',
    description: 'Return the shortest sorted list of ranges [start, end] covering all missing numbers in [lower, upper] not in nums, or NONE.',
    inputFormat: 'Line 1: n lower upper. Line 2: nums (if n>0).', outputFormat: 'Ranges "start end" or NONE.', constraints: '0 <= nums.length <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=2', '>=1'),
      java: rs.java.replace('>=2', '>=1'),
      cpp: rs.cpp.replace('>=2', '>=1'),
      c: rs.c.replace('>=2', '>=1'),
    },
    pairs: cases, makeCase: ([a, lo, hi]) => ({ input: `${a.length} ${lo} ${hi}\n${a.length ? a.join(' ') + '\n' : ''}`, output: `${solve(a, lo, hi)}\n` }),
  }));
})();

// 23. rearrange-spaces-between-words
(() => {
  const rnd = makeRng(131723);
  const solve = (s) => {
    let sp = 0;
    for (const ch of s) if (ch === ' ') sp++;
    const ws = s.trim().split(/\s+/);
    if (ws.length === 1) return ws[0] + ' '.repeat(sp);
    const gap = Math.floor(sp / (ws.length - 1)), rem = sp % (ws.length - 1);
    return ws.join(' '.repeat(gap)) + ' '.repeat(rem);
  };
  const cases = ['  this   is  a sentence ', ' practice   makes   perfect', 'hello   '];
  const words = ['a', 'bb', 'ccc', 'test', 'word'];
  for (let i = 0; i < 17; i++) {
    const k = 1 + rnd(4);
    cases.push(' '.repeat(rnd(3)) + Array.from({ length: k }, () => words[rnd(words.length)]).join(' '.repeat(1 + rnd(4))) + ' '.repeat(rnd(3)));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().rstrip("\\r\\n")\nsp=s.count(' ');ws=s.split()\nif len(ws)==1:print(ws[0]+' '*sp)\nelse:\n    g,r=divmod(sp,len(ws)-1)\n    print((' '*g).join(ws)+' '*r)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.nextLine();int sp=0;for(char c:s.toCharArray())if(c==' ')sp++;String[]ws=s.trim().split("\\\\s+");if(ws.length==1)System.out.println(ws[0]+" ".repeat(sp));else{int g=sp/(ws.length-1),r=sp%(ws.length-1);System.out.println(String.join(" ".repeat(g),ws)+" ".repeat(r));}}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main(){string s;if(!getline(cin,s))return 0;int sp=0;for(char c:s)if(c==' ')sp++;istringstream iss(s);vector<string>ws;string w;while(iss>>w)ws.push_back(w);if(ws.size()==1)cout<<ws[0]<<string(sp,' ')<<"\\n";else{int g=sp/((int)ws.size()-1),r=sp%((int)ws.size()-1);for(int i=0;i<(int)ws.size();i++)cout<<(i?string(g,' '):"")<<ws[i];cout<<string(r,' ')<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[105],ws[105][105];if(!fgets(s,sizeof(s),stdin))return 0;int L=strlen(s);while(L&&(s[L-1]=='\\n'||s[L-1]=='\\r'))s[--L]=0;int sp=0;for(int i=0;i<L;i++)if(s[i]==' ')sp++;int n=0;char*p=strtok(s," ");while(p){strcpy(ws[n++],p);p=strtok(NULL," ");}if(n==1){printf("%s",ws[0]);for(int i=0;i<sp;i++)putchar(' ');putchar('\\n');}else{int g=sp/(n-1),r=sp%(n-1);for(int i=0;i<n;i++){if(i)for(int j=0;j<g;j++)putchar(' ');printf("%s",ws[i]);}for(int i=0;i<r;i++)putchar(' ');putchar('\\n');}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'rearrange-spaces-between-words', title: 'Rearrange Spaces Between Words',
    description: 'Redistribute spaces equally between words, placing any extra spaces at the end.',
    inputFormat: 'Single line: text.', outputFormat: 'Reformatted string.', constraints: '1 <= text.length <= 100',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("g,r=divmod(sp,len(ws)-1)", "g,r=1,0"),
      java: rs.java.replace('int g=sp/(ws.length-1),r=sp%(ws.length-1);', 'int g=1,r=0;'),
      cpp: rs.cpp.replace('int g=sp/((int)ws.size()-1),r=sp%((int)ws.size()-1);', 'int g=1,r=0;'),
      c: rs.c.replace('int g=sp/(n-1),r=sp%(n-1);', 'int g=1,r=0;'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: `${solve(s)}\n` }),
  }));
})();

// 24. most-common-word
(() => {
  const rnd = makeRng(131724);
  const solve = (p, banned) => {
    const b = new Set(banned);
    const mp = new Map();
    for (const w of p.toLowerCase().split(/[^a-z]+/)) {
      if (w && !b.has(w)) mp.set(w, (mp.get(w) || 0) + 1);
    }
    let best = '', bc = 0;
    for (const [k, v] of mp) if (v > bc || (v === bc && k < best)) { bc = v; best = k; }
    return best;
  };
  const cases = [
    ['Bob hit a ball, the hit BALL flew far after it was hit.', ['hit']],
    ['a.', []],
    ['Bob. hIt, baLl', ['bob', 'hit']],
  ];
  const words = ['apple', 'banana', 'cherry', 'date', 'fig'];
  for (let i = 0; i < 17; i++) {
    const p = Array.from({ length: 4 + rnd(10) }, () => words[rnd(words.length)]).join(', ') + '.';
    cases.push([p, [words[rnd(words.length)]]]);
  }
  const rs = {
    python: `import re\nfrom collections import Counter\np=input().lower();b=set(input().split())\nc=Counter(w for w in re.findall(r'[a-z]+',p) if w not in b)\nprint(min(c,key=lambda k:(-c[k],k)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String p=sc.nextLine().toLowerCase();String bl=sc.hasNextLine()?sc.nextLine().trim():"";Set<String>b=new HashSet<>();if(!bl.isEmpty())for(String s:bl.split("\\\\s+"))b.add(s);Map<String,Integer>mp=new HashMap<>();String best="";int bc=0;for(String w:p.split("[^a-z]+"))if(!w.isEmpty()&&!b.contains(w)){int v=mp.getOrDefault(w,0)+1;mp.put(w,v);if(v>bc||(v==bc&&w.compareTo(best)<0)){bc=v;best=w;}}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n#include <unordered_set>\n#include <unordered_map>\n#include <cctype>\nusing namespace std;\nint main(){string p,bl;if(!getline(cin,p))return 0;getline(cin,bl);unordered_set<string>b;istringstream iss(bl);string s;while(iss>>s)b.insert(s);for(char&c:p)c=isalpha((unsigned char)c)?tolower((unsigned char)c):' ';istringstream pss(p);unordered_map<string,int>mp;string best;int bc=0;while(pss>>s)if(!b.count(s)){int v=++mp[s];if(v>bc||(v==bc&&s<best)){bc=v;best=s;}}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\nchar p[1005],bl[1005],ban[105][20],ws[1005][20];\nint cnt[1005];\nint main(void){if(!fgets(p,sizeof(p),stdin))return 0;if(!fgets(bl,sizeof(bl),stdin))bl[0]=0;int nb=0;char*q=strtok(bl," \\n\\r");while(q){strcpy(ban[nb++],q);q=strtok(NULL," \\n\\r");}for(int i=0;p[i];i++)p[i]=isalpha((unsigned char)p[i])?tolower((unsigned char)p[i]):' ';int nw=0;q=strtok(p," ");while(q){int ok=1;for(int i=0;i<nb;i++)if(!strcmp(ban[i],q))ok=0;if(ok){int idx=-1;for(int i=0;i<nw;i++)if(!strcmp(ws[i],q)){idx=i;break;}if(idx==-1){strcpy(ws[nw],q);cnt[nw++]=1;}else cnt[idx]++;}q=strtok(NULL," ");}int bi=0;for(int i=1;i<nw;i++)if(cnt[i]>cnt[bi]||(cnt[i]==cnt[bi]&&strcmp(ws[i],ws[bi])<0))bi=i;puts(ws[bi]);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'most-common-word', title: 'Most Common Word',
    description: 'Return the most frequent case-insensitive word in paragraph that is not in the banned list.',
    inputFormat: 'Line 1: paragraph. Line 2: space-separated banned words (may be empty).', outputFormat: 'Single lowercase word.', constraints: '1 <= paragraph.length <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 1, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if w not in b', ''),
      java: rs.java.replace('&&!b.contains(w)', ''),
      cpp: rs.cpp.replace('if(!b.count(s))', ''),
      c: rs.c.replace('if(!strcmp(ban[i],q))ok=0;', ''),
    },
    pairs: cases, makeCase: ([p, b]) => ({ input: `${p}\n${b.join(' ')}\n`, output: `${solve(p, b)}\n` }),
  }));
})();

// 25. number-of-valid-words-in-a-sentence
(() => {
  const rnd = makeRng(131725);
  const isValid = (w) => {
    if (!w) return false;
    let hyp = 0;
    for (let i = 0; i < w.length; i++) {
      const c = w[i];
      if (c >= '0' && c <= '9') return false;
      if (c === '-') {
        hyp++;
        if (hyp > 1 || i === 0 || i === w.length - 1) return false;
        if (w[i - 1] < 'a' || w[i - 1] > 'z' || w[i + 1] < 'a' || w[i + 1] > 'z') return false;
      } else if (c === '!' || c === '.' || c === ',') {
        if (i !== w.length - 1) return false;
      } else if (c < 'a' || c > 'z') return false;
    }
    return true;
  };
  const solve = (s) => String(s.trim().split(/\s+/).filter(isValid).length);
  const cases = ['cat and  dog', '!this  1-s b8d!', 'alice and  bob are playing stone-game10', 'he bought 2 pencils, 3 erasers, and 1  pencil-sharpener.'];
  const tokens = ['cat', 'dog', 'a-b', 'a-b-c', '-ab', 'ab-', 'hi!', 'h!i', '123', 'a1', 'ok,', 'test.'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(6) }, () => tokens[rnd(tokens.length)]).join('  '));
  const rs = {
    python: `def ok(w):\n    h=0\n    for i,c in enumerate(w):\n        if c.isdigit():return False\n        if c=='-':\n            h+=1\n            if h>1 or i==0 or i==len(w)-1 or not(w[i-1].islower() and w[i+1].islower()):return False\n        elif c in '!.,':\n            if i!=len(w)-1:return False\n        elif not c.islower():return False\n    return True\nprint(sum(ok(w) for w in input().split()))\n`,
    java: `import java.util.*;\npublic class Solution{static boolean ok(String w){int h=0,n=w.length();for(int i=0;i<n;i++){char c=w.charAt(i);if(Character.isDigit(c))return false;if(c=='-'){h++;if(h>1||i==0||i==n-1||!Character.isLowerCase(w.charAt(i-1))||!Character.isLowerCase(w.charAt(i+1)))return false;}else if(c=='!'||c=='.'||c==','){if(i!=n-1)return false;}else if(!Character.isLowerCase(c))return false;}return true;}public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.nextLine().trim();if(s.isEmpty()){System.out.println(0);return;}int ans=0;for(String w:s.split("\\\\s+"))if(ok(w))ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n#include <cctype>\nusing namespace std;\nbool ok(const string&w){int h=0,n=w.size();for(int i=0;i<n;i++){char c=w[i];if(isdigit((unsigned char)c))return false;if(c=='-'){h++;if(h>1||i==0||i==n-1||!islower((unsigned char)w[i-1])||!islower((unsigned char)w[i+1]))return false;}else if(c=='!'||c=='.'||c==','){if(i!=n-1)return false;}else if(!islower((unsigned char)c))return false;}return true;}\nint main(){string s;if(!getline(cin,s))return 0;istringstream iss(s);string w;int ans=0;while(iss>>w)if(ok(w))ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\nint ok(const char*w){int h=0,n=strlen(w);for(int i=0;i<n;i++){char c=w[i];if(isdigit((unsigned char)c))return 0;if(c=='-'){h++;if(h>1||i==0||i==n-1||!islower((unsigned char)w[i-1])||!islower((unsigned char)w[i+1]))return 0;}else if(c=='!'||c=='.'||c==','){if(i!=n-1)return 0;}else if(!islower((unsigned char)c))return 0;}return 1;}\nint main(void){char s[1005];if(!fgets(s,sizeof(s),stdin))return 0;int L=strlen(s);while(L&&(s[L-1]=='\\n'||s[L-1]=='\\r'))s[--L]=0;int ans=0;char*p=strtok(s," ");while(p){ans+=ok(p);p=strtok(NULL," ");}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13Q.push(buildBegSpec({
    slug: 'number-of-valid-words-in-a-sentence', title: 'Number of Valid Words in a Sentence',
    description: 'Count valid words (lowercase letters, at most one interior hyphen between letters, at most one trailing punctuation !.,).',
    inputFormat: 'Single line: sentence.', outputFormat: 'Single integer.', constraints: '1 <= sentence.length <= 1000',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('h>1', 'h>2'),
      java: rs.java.replace('h>1', 'h>2'),
      cpp: rs.cpp.replace('h>1', 'h>2'),
      c: rs.c.replace('h>1', 'h>2'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
  }));
})();

module.exports = { beginnerLegacyRepairBatch13Q };
