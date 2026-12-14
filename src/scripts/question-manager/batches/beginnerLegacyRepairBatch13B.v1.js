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
  hints = ['Use a hash map, two pointers, or simple math invariant.', 'Check edge cases such as 0, negative values, and duplicates.'],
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
    originReference: `batches/beginnerLegacyRepairBatch13B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13B.v1.js#${slug}`,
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

let seed = 13022026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13B = [];

// 1. binary-number-with-alternating-bits
{
  const solve = (n) => {
    const x = n ^ (n >>> 1);
    return (x & (x + 1)) === 0 ? 'true' : 'false';
  };
  const cases = [5, 7, 11, 1, 2, 10, 21, 42, 85, 1431655765];
  for (let i = 0; i < 10; i++) cases.push(1 + rnd(10000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());x=n^(n>>1)\nprint('true' if (x&(x+1))==0 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong(),x=n^(n>>1);System.out.println((x&(x+1))==0?"true":"false");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){long long n;if(!(cin>>n))return 0;long long x=n^(n>>1);cout<<((x&(x+1))==0?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;long long x=n^(n>>1);puts((x&(x+1))==0?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'binary-number-with-alternating-bits', title: 'Binary Number with Alternating Bits',
    description: 'Given a positive integer n, check whether it has alternating bits (no two adjacent bits are equal).',
    inputFormat: 'Single positive integer n.', outputFormat: 'true or false.', constraints: '1 <= n <= 2^31 - 1',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('n^(n>>1)', 'n^(n>>2)'),
      java: rs.java.replace('n^(n>>1)', 'n^(n>>2)'),
      cpp: rs.cpp.replace('n^(n>>1)', 'n^(n>>2)'),
      c: rs.c.replace('n^(n>>1)', 'n^(n>>2)'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['5 in binary is 101 (alternating).', '7 in binary is 111 (not alternating).'],
  }));
}

// 2. binary-searchable-numbers-in-an-unsorted-array
{
  const solve = (a) => {
    const n = a.length, pref = Array(n).fill(-1e9), suf = Array(n).fill(1e9);
    for (let i = 1; i < n; i++) pref[i] = Math.max(pref[i - 1], a[i - 1]);
    for (let i = n - 2; i >= 0; i--) suf[i] = Math.min(suf[i + 1], a[i + 1]);
    let c = 0;
    for (let i = 0; i < n; i++) if (pref[i] < a[i] && a[i] < suf[i]) c++;
    return String(c);
  };
  const cases = [[7], [-1, 5, 2], [1, 3, 2, 4, 5]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15), s = new Set();
    while (s.size < n) s.add(rnd(100) - 50);
    cases.push([...s]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];p=[-10**9]*n;s=[10**9]*n\nfor i in range(1,n):p[i]=max(p[i-1],a[i-1])\nfor i in range(n-2,-1,-1):s[i]=min(s[i+1],a[i+1])\nprint(sum(1 for i in range(n) if p[i]<a[i]<s[i]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],p=new int[n],s=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();p[0]=-1000000000;for(int i=1;i<n;i++)p[i]=Math.max(p[i-1],a[i-1]);s[n-1]=1000000000;for(int i=n-2;i>=0;i--)s[i]=Math.min(s[i+1],a[i+1]);int c=0;for(int i=0;i<n;i++)if(p[i]<a[i]&&a[i]<s[i])c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),p(n,-1e9),s(n,1e9);for(int i=0;i<n;i++)cin>>a[i];for(int i=1;i<n;i++)p[i]=max(p[i-1],a[i-1]);for(int i=n-2;i>=0;i--)s[i]=min(s[i+1],a[i+1]);int c=0;for(int i=0;i<n;i++)if(p[i]<a[i]&&a[i]<s[i])c++;cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],p[100005],s[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);p[0]=-1000000000;for(int i=1;i<n;i++)p[i]=p[i-1]>a[i-1]?p[i-1]:a[i-1];s[n-1]=1000000000;for(int i=n-2;i>=0;i--)s[i]=s[i+1]<a[i+1]?s[i+1]:a[i+1];int c=0;for(int i=0;i<n;i++)if(p[i]<a[i]&&a[i]<s[i])c++;printf("%d\\n",c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'binary-searchable-numbers-in-an-unsorted-array', title: 'Binary Searchable Numbers in an Unsorted Array',
    description: 'Return the count of elements in nums that are guaranteed to be found by a standard binary search regardless of pivot selection (i.e. strictly greater than all elements to the left and strictly smaller than all elements to the right).',
    inputFormat: 'Line 1: n. Line 2: n distinct integers (nums).', outputFormat: 'Single integer: count of binary searchable numbers.', constraints: '1 <= nums.length <= 10^5\n-10^5 <= nums[i] <= 10^5',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('p[i]<a[i]<s[i]', 'p[i]<a[i]'),
      java: rs.java.replace('&&a[i]<s[i]', ''),
      cpp: rs.cpp.replace('&&a[i]<s[i]', ''),
      c: rs.c.replace('&&a[i]<s[i]', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Single element 7 is always found.', 'Only -1 is smaller than all elements after it.'],
  }));
}

// 3. brick-wall
{
  const solve = (wall) => {
    const mp = new Map();
    let best = 0;
    for (const row of wall) {
      let pos = 0;
      for (let i = 0; i < row.length - 1; i++) {
        pos += row[i];
        const c = (mp.get(pos) || 0) + 1;
        mp.set(pos, c);
        if (c > best) best = c;
      }
    }
    return String(wall.length - best);
  };
  const cases = [
    [[1, 2, 2, 1], [3, 1, 2], [1, 3, 2], [2, 4], [3, 1, 2], [1, 3, 1, 1]],
    [[1], [1], [1]],
    [[2, 2], [1, 3], [3, 1]],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(6), W = 4 + rnd(8), wall = [];
    for (let r = 0; r < m; r++) {
      const row = []; let rem = W;
      while (rem > 0) { const x = 1 + rnd(rem); row.push(x); rem -= x; }
      wall.push(row);
    }
    cases.push(wall);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];idx=1;c=Counter()\nfor _ in range(n):\n    k=d[idx];idx+=1;p=0\n    for j in range(k-1):p+=d[idx+j];c[p]+=1\n    idx+=k\nprint(n-(max(c.values()) if c else 0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),best=0;HashMap<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){int k=sc.nextInt(),p=0;for(int j=0;j<k;j++){int x=sc.nextInt();if(j<k-1){p+=x;int v=mp.getOrDefault(p,0)+1;mp.put(p,v);best=Math.max(best,v);}}}System.out.println(n-best);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n,best=0;if(!(cin>>n))return 0;unordered_map<int,int>mp;for(int i=0;i<n;i++){int k,p=0;cin>>k;for(int j=0;j<k;j++){int x;cin>>x;if(j<k-1){p+=x;best=max(best,++mp[p]);}}}cout<<n-best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint ps[20005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,m=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int k,p=0;scanf("%d",&k);for(int j=0;j<k;j++){int x;scanf("%d",&x);if(j<k-1){p+=x;ps[m++]=p;}}}qsort(ps,m,sizeof(int),cmp);int best=0,cur=0;for(int i=0;i<m;i++){if(i&&ps[i]==ps[i-1])cur++;else cur=1;if(cur>best)best=cur;}printf("%d\\n",n-best);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'brick-wall', title: 'Brick Wall',
    description: 'Given a brick wall of n rows of equal total width, draw a vertical line from top to bottom (not along the outer edges) crossing the fewest bricks.',
    inputFormat: 'Line 1: n. Next n lines: k followed by k brick widths.', outputFormat: 'Single integer: minimum bricks crossed.', constraints: '1 <= n <= 10^4\nsum(wall[i].length) <= 2 * 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('k-1', 'k'),
      java: rs.java.replace('j<k-1', 'j<k'),
      cpp: rs.cpp.replace('j<k-1', 'j<k'),
      c: rs.c.replace('j<k-1', 'j<k'),
    },
    pairs: cases, makeCase: (w) => ({ input: `${w.length}\n${w.map(r => `${r.length} ${r.join(' ')}`).join('\n')}\n`, output: solve(w) }),
    explanations: ['Line at x=4 crosses only 2 bricks.', 'All 3 rows are single bricks, so 3 crossed.'],
  }));
}

// 4. buddy-strings
{
  const solve = (s, g) => {
    if (s.length !== g.length) return 'false';
    if (s === g) return new Set(s).size < s.length ? 'true' : 'false';
    const d = [];
    for (let i = 0; i < s.length; i++) if (s[i] !== g[i]) d.push(i);
    return d.length === 2 && s[d[0]] === g[d[1]] && s[d[1]] === g[d[0]] ? 'true' : 'false';
  };
  const cases = [['ab', 'ba'], ['ab', 'ab'], ['aa', 'aa'], ['abcd', 'badc']];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(10);
    const a = Array.from({ length: n }, () => String.fromCharCode(97 + rnd(5)));
    const b = [...a];
    if (i % 2 === 0) { const x = rnd(n), y = rnd(n); [b[x], b[y]] = [b[y], b[x]]; }
    cases.push([a.join(''), b.join('')]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');g=d[1].strip('"')\nif len(s)!=len(g):print('false')\nelif s==g:print('true' if len(set(s))<len(s) else 'false')\nelse:\n    df=[i for i in range(len(s)) if s[i]!=g[i]]\n    print('true' if len(df)==2 and s[df[0]]==g[df[1]] and s[df[1]]==g[df[0]] else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"",""),g=sc.next().replace("\\"","");if(s.length()!=g.length()){System.out.println("false");return;}if(s.equals(g)){boolean[]seen=new boolean[26];for(int i=0;i<s.length();i++){if(seen[s.charAt(i)-'a']){System.out.println("true");return;}seen[s.charAt(i)-'a']=true;}System.out.println("false");return;}int[]d=new int[3];int k=0;for(int i=0;i<s.length()&&k<3;i++)if(s.charAt(i)!=g.charAt(i))d[k++]=i;System.out.println(k==2&&s.charAt(d[0])==g.charAt(d[1])&&s.charAt(d[1])==g.charAt(d[0])?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string s,g;if(!(cin>>s>>g))return 0;s=cl(s);g=cl(g);if(s.size()!=g.size()){cout<<"false\\n";return 0;}if(s==g){bool seen[26]={0};for(char c:s){if(seen[c-'a']){cout<<"true\\n";return 0;}seen[c-'a']=1;}cout<<"false\\n";return 0;}vector<int>d;for(size_t i=0;i<s.size();i++)if(s[i]!=g[i])d.push_back(i);cout<<(d.size()==2&&s[d[0]]==g[d[1]]&&s[d[1]]==g[d[0]]?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[20005],g[20005];\nvoid cl(char*p){int j=0;for(int i=0;p[i];i++)if(p[i]!='"')p[j++]=p[i];p[j]=0;}\nint main(void){if(scanf("%20000s%20000s",s,g)!=2)return 0;cl(s);cl(g);int n=strlen(s);if(n!=(int)strlen(g)){puts("false");return 0;}if(strcmp(s,g)==0){char seen[26]={0};for(int i=0;i<n;i++){if(seen[s[i]-'a']){puts("true");return 0;}seen[s[i]-'a']=1;}puts("false");return 0;}int d[3],k=0;for(int i=0;i<n&&k<3;i++)if(s[i]!=g[i])d[k++]=i;puts(k==2&&s[d[0]]==g[d[1]]&&s[d[1]]==g[d[0]]?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'buddy-strings', title: 'Buddy Strings',
    description: 'Given two strings s and goal, return true if you can swap two distinct indices in s so the result equals goal.',
    inputFormat: 'Line 1: s. Line 2: goal.', outputFormat: 'true or false.', constraints: '1 <= s.length, goal.length <= 2 * 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(set(s))<len(s)', 'True'),
      java: rs.java.replace('seen[s.charAt(i)-\'a\']', 'true'),
      cpp: rs.cpp.replace('seen[c-\'a\']', 'true'),
      c: rs.c.replace('seen[s[i]-\'a\']', '1'),
    },
    pairs: cases, makeCase: ([s, g]) => ({ input: `${s}\n${g}\n`, output: solve(s, g) }),
    explanations: ['Swap s[0] and s[1] to get "ba".', 'Swapping s[0] and s[1] gives "ba" != "ab".'],
  }));
}

// 5. bulb-switcher
{
  const solve = (n) => String(Math.floor(Math.sqrt(n)));
  const cases = [3, 0, 1, 4, 9, 15, 1000000000];
  for (let i = 0; i < 13; i++) cases.push(2 + rnd(100000));
  const rs = {
    python: `import sys,math\nprint(math.isqrt(int(sys.stdin.read().strip())))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println((long)Math.sqrt(sc.nextLong()));}}\n`,
    cpp: `#include <iostream>\n#include <cmath>\nusing namespace std;\nint main(){long long n;if(!(cin>>n))return 0;cout<<(long long)sqrt((double)n)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;long long l=0,r=40000,ans=0;while(l<=r){long long m=(l+r)/2;if(m*m<=n){ans=m;l=m+1;}else r=m-1;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'bulb-switcher', title: 'Bulb Switcher',
    description: 'There are n bulbs initially off. In round i (1..n), you toggle every ith bulb. Return the number of bulbs that are on after n rounds.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: number of bulbs on.', constraints: '0 <= n <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('math.isqrt', 'lambda x: x//2'),
      java: rs.java.replace('(long)Math.sqrt(sc.nextLong())', 'sc.nextLong()/2'),
      cpp: rs.cpp.replace('(long long)sqrt((double)n)', 'n/2'),
      c: rs.c.replace('m*m<=n', 'm<=n'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['Only bulb 1 remains on.', 'No bulbs exist for n=0.'],
  }));
}

// 6. bulb-switcher-ii
{
  const solve = (n, p) => {
    if (p === 0) return '1';
    if (n === 1) return '2';
    if (n === 2) return p === 1 ? '3' : '4';
    if (p === 1) return '4';
    if (p === 2) return '7';
    return '8';
  };
  const cases = [[1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [10, 0]];
  for (let i = 0; i < 14; i++) cases.push([1 + rnd(100), rnd(10)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,p=d[0],d[1]\nprint(1 if p==0 else 2 if n==1 else (3 if p==1 else 4) if n==2 else 4 if p==1 else 7 if p==2 else 8)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),p=sc.nextInt();System.out.println(p==0?1:n==1?2:n==2?(p==1?3:4):p==1?4:p==2?7:8);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,p;if(!(cin>>n>>p))return 0;cout<<(p==0?1:n==1?2:n==2?(p==1?3:4):p==1?4:p==2?7:8)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,p;if(scanf("%d%d",&n,&p)!=2)return 0;printf("%d\\n",p==0?1:n==1?2:n==2?(p==1?3:4):p==1?4:p==2?7:8);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'bulb-switcher-ii', title: 'Bulb Switcher II',
    description: 'Given n bulbs initially on and 4 toggle buttons pressed a total of presses times, return the number of different possible bulb states.',
    inputFormat: 'Line 1: n. Line 2: presses.', outputFormat: 'Single integer: distinct states.', constraints: '1 <= n <= 1000\n0 <= presses <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('7 if p==2', '8 if p==2'),
      java: rs.java.replace('p==2?7:8', '8'),
      cpp: rs.cpp.replace('p==2?7:8', '8'),
      c: rs.c.replace('p==2?7:8', '8'),
    },
    pairs: cases, makeCase: ([n, p]) => ({ input: `${n}\n${p}\n`, output: solve(n, p) }),
    explanations: ['1 bulb with 1 press can be [on] or [off].', '2 bulbs with 1 press have 3 states.'],
  }));
}

// 7. bulls-and-cows
{
  const solve = (s, g) => {
    let b = 0, c = 0;
    const cs = Array(10).fill(0), cg = Array(10).fill(0);
    for (let i = 0; i < s.length; i++) {
      if (s[i] === g[i]) b++;
      else { cs[Number(s[i])]++; cg[Number(g[i])]++; }
    }
    for (let d = 0; d < 10; d++) c += Math.min(cs[d], cg[d]);
    return `${b}A${c}B`;
  };
  const cases = [['1807', '7810'], ['1123', '0111'], ['1', '0']];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([
      Array.from({ length: n }, () => String(rnd(10))).join(''),
      Array.from({ length: n }, () => String(rnd(10))).join(''),
    ]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');g=d[1].strip('"');b=0;cs=[0]*10;cg=[0]*10\nfor x,y in zip(s,g):\n    if x==y:b+=1\n    else:cs[int(x)]+=1;cg[int(y)]+=1\nprint(f"{b}A{sum(min(cs[i],cg[i]) for i in range(10))}B")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"",""),g=sc.next().replace("\\"","");int b=0,c=0;int[]cs=new int[10],cg=new int[10];for(int i=0;i<s.length();i++){if(s.charAt(i)==g.charAt(i))b++;else{cs[s.charAt(i)-'0']++;cg[g.charAt(i)-'0']++;}}for(int i=0;i<10;i++)c+=Math.min(cs[i],cg[i]);System.out.println(b+"A"+c+"B");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nstring cl(string s){string r;for(char c:s)if(c!='"')r+=c;return r;}\nint main(){string s,g;if(!(cin>>s>>g))return 0;s=cl(s);g=cl(g);int b=0,c=0,cs[10]={0},cg[10]={0};for(size_t i=0;i<s.size();i++){if(s[i]==g[i])b++;else{cs[s[i]-'0']++;cg[g[i]-'0']++;}}for(int i=0;i<10;i++)c+=min(cs[i],cg[i]);cout<<b<<"A"<<c<<"B\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[1005],g[1005];\nvoid cl(char*p){int j=0;for(int i=0;p[i];i++)if(p[i]!='"')p[j++]=p[i];p[j]=0;}\nint main(void){if(scanf("%1000s%1000s",s,g)!=2)return 0;cl(s);cl(g);int b=0,c=0,cs[10]={0},cg[10]={0};for(int i=0;s[i];i++){if(s[i]==g[i])b++;else{cs[s[i]-'0']++;cg[g[i]-'0']++;}}for(int i=0;i<10;i++)c+=(cs[i]<cg[i]?cs[i]:cg[i]);printf("%dA%dB\\n",b,c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'bulls-and-cows', title: 'Bulls and Cows',
    description: 'Given secret and guess digit strings, return the hint "<bulls>A<cows>B" where bulls match in both digit and position, and cows match in digit only.',
    inputFormat: 'Line 1: secret. Line 2: guess.', outputFormat: 'Hint string xAyB.', constraints: '1 <= secret.length == guess.length <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(cs[i],cg[i])', 'max(cs[i],cg[i])'),
      java: rs.java.replace('Math.min(cs[i],cg[i])', 'Math.max(cs[i],cg[i])'),
      cpp: rs.cpp.replace('min(cs[i],cg[i])', 'max(cs[i],cg[i])'),
      c: rs.c.replace('cs[i]<cg[i]', 'cs[i]>cg[i]'),
    },
    pairs: cases, makeCase: ([s, g]) => ({ input: `${s}\n${g}\n`, output: solve(s, g) }),
    explanations: ['1 bull (8) and 3 cows (1, 0, 7).', '1 bull (1) and 1 cow (1).'],
  }));
}

// 8. calculate-delayed-arrival-time
{
  const cases = [[15, 5], [13, 11], [23, 2], [1, 24]];
  for (let i = 0; i < 16; i++) cases.push([1 + rnd(23), 1 + rnd(24)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nprint((d[0]+d[1])%24)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println((sc.nextInt()+sc.nextInt())%24);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int a,b;if(!(cin>>a>>b))return 0;cout<<(a+b)%24<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a,b;if(scanf("%d%d",&a,&b)!=2)return 0;printf("%d\\n",(a+b)%24);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'calculate-delayed-arrival-time', title: 'Calculate Delayed Arrival Time',
    description: 'Given arrivalTime (0..23) and delayedTime in hours, return the 24-hour arrival time.',
    inputFormat: 'Line 1: arrivalTime. Line 2: delayedTime.', outputFormat: 'Single integer (0..23).', constraints: '1 <= arrivalTime < 24\n1 <= delayedTime <= 24',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('%24', '%12'),
      java: rs.java.replace('%24', '%12'),
      cpp: rs.cpp.replace('%24', '%12'),
      c: rs.c.replace('%24', '%12'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: String((a + b) % 24) }),
    explanations: ['(15 + 5) % 24 = 20.', '(13 + 11) % 24 = 0.'],
  }));
}

// 9. calculate-digit-sum-of-a-string
{
  const solve = (s, k) => {
    let cur = s;
    while (cur.length > k) {
      let nxt = '';
      for (let i = 0; i < cur.length; i += k) {
        let sum = 0;
        for (let j = i; j < Math.min(cur.length, i + k); j++) sum += Number(cur[j]);
        nxt += String(sum);
      }
      cur = nxt;
    }
    return cur;
  };
  const cases = [['11111222223', 3], ['00000000', 3], ['1234', 2]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(18);
    cases.push([Array.from({ length: n }, () => String(rnd(10))).join(''), 2 + rnd(5)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');k=int(d[1])\nwhile len(s)>k:\n    s=''.join(str(sum(int(c) for c in s[i:i+k])) for i in range(0,len(s),k))\nprint(s)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int k=sc.nextInt();while(s.length()>k){StringBuilder sb=new StringBuilder();for(int i=0;i<s.length();i+=k){int sum=0;for(int j=i;j<Math.min(s.length(),i+k);j++)sum+=s.charAt(j)-'0';sb.append(sum);}s=sb.toString();}System.out.println(s);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string raw,s;int k;if(!(cin>>raw>>k))return 0;for(char c:raw)if(c!='"')s+=c;while((int)s.size()>k){string nxt;for(size_t i=0;i<s.size();i+=k){int sum=0;for(size_t j=i;j<min(s.size(),i+k);j++)sum+=s[j]-'0';nxt+=to_string(sum);}s=move(nxt);}cout<<s<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar raw[105],s[105],nxt[105];\nint main(void){int k;if(scanf("%100s%d",raw,&k)!=2)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];s[n]=0;while(n>k){int m=0;for(int i=0;i<n;i+=k){int sum=0;for(int j=i;j<n&&j<i+k;j++)sum+=s[j]-'0';m+=sprintf(nxt+m,"%d",sum);}memcpy(s,nxt,m+1);n=m;}puts(s);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'calculate-digit-sum-of-a-string', title: 'Calculate Digit Sum of a String',
    description: 'Repeatedly split digit string s into groups of size k and replace each group with the string of its digit sum until s.length <= k.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Final string s.', constraints: '1 <= s.length <= 100\n2 <= k <= 100',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(s)>k', 'len(s)>=k'),
      java: rs.java.replace('s.length()>k', 's.length()>=k'),
      cpp: rs.cpp.replace('s.size()>k', 's.size()>=k'),
      c: rs.c.replace('n>k', 'n>=k'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['"11111222223" -> "3465" -> "135".', '"00000000" -> "000".'],
  }));
}

// 10. calculate-money-in-leetcode-bank
{
  const solve = (n) => {
    const w = Math.floor(n / 7), r = n % 7;
    return String(w * 28 + (7 * w * (w - 1)) / 2 + r * (w + 1) + (r * (r - 1)) / 2);
  };
  const cases = [4, 10, 20, 1, 7, 14, 1000];
  for (let i = 0; i < 13; i++) cases.push(2 + rnd(990));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());w,r=divmod(n,7)\nprint(w*28+7*w*(w-1)//2+r*(w+1)+r*(r-1)//2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),w=n/7,r=n%7;System.out.println(w*28+7*w*(w-1)/2+r*(w+1)+r*(r-1)/2);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;int w=n/7,r=n%7;cout<<w*28+7*w*(w-1)/2+r*(w+1)+r*(r-1)/2<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int w=n/7,r=n%7;printf("%d\\n",w*28+7*w*(w-1)/2+r*(w+1)+r*(r-1)/2);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'calculate-money-in-leetcode-bank', title: 'Calculate Money in Leetcode Bank',
    description: 'Hercy puts $1 on Monday, increasing by $1 each day until Sunday. Each subsequent Monday starts $1 higher than the previous Monday. Return total money after n days.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer: total money.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r*(w+1)', 'r*w'),
      java: rs.java.replace('r*(w+1)', 'r*w'),
      cpp: rs.cpp.replace('r*(w+1)', 'r*w'),
      c: rs.c.replace('r*(w+1)', 'r*w'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['1 + 2 + 3 + 4 = 10.', 'Week 1 (28) + Mon(2)+Tue(3)+Wed(4) = 37.'],
  }));
}

// 11. card-flipping-game
{
  const solve = (f, b) => {
    const bad = new Set();
    for (let i = 0; i < f.length; i++) if (f[i] === b[i]) bad.add(f[i]);
    let ans = 1e9;
    for (const x of [...f, ...b]) if (!bad.has(x) && x < ans) ans = x;
    return String(ans >= 1e9 ? 0 : ans);
  };
  const cases = [[[1, 2, 4, 4, 7], [1, 3, 4, 1, 3]], [[1], [1]], [[1, 2], [2, 1]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(15)), Array.from({ length: n }, () => 1 + rnd(15))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];f=d[1:1+n];b=d[2+n:2+2*n]\nbad={f[i] for i in range(n) if f[i]==b[i]}\ncands=[x for x in f+b if x not in bad]\nprint(min(cands) if cands else 0)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]f=new int[n],b=new int[n];for(int i=0;i<n;i++)f[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();HashSet<Integer>bad=new HashSet<>();for(int i=0;i<n;i++)if(f[i]==b[i])bad.add(f[i]);int ans=1000000000;for(int i=0;i<n;i++){if(!bad.contains(f[i]))ans=Math.min(ans,f[i]);if(!bad.contains(b[i]))ans=Math.min(ans,b[i]);}System.out.println(ans>=1000000000?0:ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>f(n),b(n);for(int i=0;i<n;i++)cin>>f[i];cin>>m;for(int i=0;i<n;i++)cin>>b[i];unordered_set<int>bad;for(int i=0;i<n;i++)if(f[i]==b[i])bad.insert(f[i]);int ans=1e9;for(int i=0;i<n;i++){if(!bad.count(f[i]))ans=min(ans,f[i]);if(!bad.count(b[i]))ans=min(ans,b[i]);}cout<<(ans>=1e9?0:ans)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint f[1005],b[1005];char bad[2005];\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",f+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",b+i);for(int i=0;i<n;i++)if(f[i]==b[i])bad[f[i]]=1;int ans=1000000000;for(int i=0;i<n;i++){if(!bad[f[i]]&&f[i]<ans)ans=f[i];if(!bad[b[i]]&&b[i]<ans)ans=b[i];}printf("%d\\n",ans>=1000000000?0:ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'card-flipping-game', title: 'Card Flipping Game',
    description: 'Given fronts and backs of n cards, you may flip any subset of cards. Return the minimum number that appears on the back of some card and on the front of no card, or 0 if impossible.',
    inputFormat: 'Line 1: n. Line 2: fronts. Line 3: n. Line 4: backs.', outputFormat: 'Single integer: minimum good number, or 0.', constraints: '1 <= n <= 1000\n1 <= fronts[i], backs[i] <= 2000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if f[i]==b[i]', 'if False'),
      java: rs.java.replace('if(f[i]==b[i])', 'if(false)'),
      cpp: rs.cpp.replace('if(f[i]==b[i])', 'if(false)'),
      c: rs.c.replace('if(f[i]==b[i])', 'if(0)'),
    },
    pairs: cases, makeCase: ([f, b]) => ({ input: `${f.length}\n${f.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(f, b) }),
    explanations: ['2 is not on both sides of any card, so 2 is achievable.', 'Only card has 1 on both sides -> 0.'],
  }));
}

// 12. categorize-box-according-to-criteria
{
  const solve = (l, w, h, m) => {
    const bulky = l >= 10000 || w >= 10000 || h >= 10000 || BigInt(l) * BigInt(w) * BigInt(h) >= 1000000000n;
    const heavy = m >= 100;
    if (bulky && heavy) return 'Both';
    if (bulky) return 'Bulky';
    if (heavy) return 'Heavy';
    return 'Neither';
  };
  const cases = [[1000, 35, 700, 300], [200, 50, 800, 50], [10000, 1, 1, 100], [1000, 1000, 1000, 99]];
  for (let i = 0; i < 16; i++) cases.push([1 + rnd(15000), 1 + rnd(1500), 1 + rnd(1500), 1 + rnd(200)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nl,w,h,m=d[0],d[1],d[2],d[3]\nb=l>=10000 or w>=10000 or h>=10000 or l*w*h>=10**9;hv=m>=100\nprint('Both' if b and hv else 'Bulky' if b else 'Heavy' if hv else 'Neither')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long l=sc.nextLong(),w=sc.nextLong(),h=sc.nextLong(),m=sc.nextLong();boolean b=l>=10000||w>=10000||h>=10000||l*w*h>=1000000000L,hv=m>=100;System.out.println(b&&hv?"Both":b?"Bulky":hv?"Heavy":"Neither");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){long long l,w,h,m;if(!(cin>>l>>w>>h>>m))return 0;bool b=l>=10000||w>=10000||h>=10000||l*w*h>=1000000000LL,hv=m>=100;cout<<(b&&hv?"Both":b?"Bulky":hv?"Heavy":"Neither")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long l,w,h,m;if(scanf("%lld%lld%lld%lld",&l,&w,&h,&m)!=4)return 0;int b=l>=10000||w>=10000||h>=10000||l*w*h>=1000000000LL,hv=m>=100;puts(b&&hv?"Both":b?"Bulky":hv?"Heavy":"Neither");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'categorize-box-according-to-criteria', title: 'Categorize Box According to Criteria',
    description: 'Categorize a box as "Both", "Bulky", "Heavy", or "Neither" based on dimensions >= 10^4 or volume >= 10^9 (Bulky) and mass >= 100 (Heavy).',
    inputFormat: 'Lines 1..4: length, width, height, mass.', outputFormat: 'Category string.', constraints: '1 <= length, width, height <= 10^5\n1 <= mass <= 10^3',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('10**9', '10**10'),
      java: rs.java.replace('1000000000L', '10000000000L'),
      cpp: rs.cpp.replace('1000000000LL', '10000000000LL'),
      c: rs.c.replace('1000000000LL', '10000000000LL'),
    },
    pairs: cases, makeCase: ([l, w, h, m]) => ({ input: `${l}\n${w}\n${h}\n${m}\n`, output: solve(l, w, h, m) }),
    explanations: ['Volume < 10^9 and mass >= 100 -> Heavy.', 'Neither bulky nor heavy.'],
  }));
}

// 13. cells-with-odd-values-in-a-matrix
{
  const solve = (m, n, idx) => {
    const r = Array(m).fill(0), c = Array(n).fill(0);
    for (const [ri, ci] of idx) { r[ri] ^= 1; c[ci] ^= 1; }
    const ro = r.reduce((a, b) => a + b, 0), co = c.reduce((a, b) => a + b, 0);
    return String(ro * (n - co) + (m - ro) * co);
  };
  const cases = [[2, 3, [[0, 1], [1, 1]]], [2, 2, [[1, 1], [0, 0]]], [3, 4, [[0, 0], [1, 2], [2, 3]]]];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(10), n = 1 + rnd(10), k = 1 + rnd(12);
    cases.push([m, n, Array.from({ length: k }, () => [rnd(m), rnd(n)])]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n,k=d[0],d[1],d[2];r=[0]*m;c=[0]*n\nfor i in range(k):r[d[4+2*i]]^=1;c[d[5+2*i]]^=1\nro,co=sum(r),sum(c)\nprint(ro*(n-co)+(m-ro)*co)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),k=sc.nextInt();sc.nextInt();int[]r=new int[m],c=new int[n];for(int i=0;i<k;i++){r[sc.nextInt()]^=1;c[sc.nextInt()]^=1;}int ro=0,co=0;for(int x:r)ro+=x;for(int x:c)co+=x;System.out.println(ro*(n-co)+(m-ro)*co);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n,k,col;if(!(cin>>m>>n>>k>>col))return 0;vector<int>r(m),c(n);for(int i=0;i<k;i++){int a,b;cin>>a>>b;r[a]^=1;c[b]^=1;}int ro=0,co=0;for(int x:r)ro+=x;for(int x:c)co+=x;cout<<ro*(n-co)+(m-ro)*co<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int m,n,k,col;if(scanf("%d%d%d%d",&m,&n,&k,&col)!=4)return 0;int r[55]={0},c[55]={0};for(int i=0;i<k;i++){int a,b;scanf("%d%d",&a,&b);r[a]^=1;c[b]^=1;}int ro=0,co=0;for(int i=0;i<m;i++)ro+=r[i];for(int i=0;i<n;i++)co+=c[i];printf("%d\\n",ro*(n-co)+(m-ro)*co);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'cells-with-odd-values-in-a-matrix', title: 'Cells with Odd Values in a Matrix',
    description: 'Starting with an m x n zero matrix, for each [ri, ci] increment all cells in row ri and column ci. Return the number of cells with odd values.',
    inputFormat: 'Line 1: m. Line 2: n. Line 3: k 2. Next k lines: r c.', outputFormat: 'Single integer: count of odd cells.', constraints: '1 <= m, n <= 50\n1 <= indices.length <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('ro*(n-co)+(m-ro)*co', 'ro*n+m*co'),
      java: rs.java.replace('ro*(n-co)+(m-ro)*co', 'ro*n+m*co'),
      cpp: rs.cpp.replace('ro*(n-co)+(m-ro)*co', 'ro*n+m*co'),
      c: rs.c.replace('ro*(n-co)+(m-ro)*co', 'ro*n+m*co'),
    },
    pairs: cases, makeCase: ([m, n, idx]) => ({ input: `${m}\n${n}\n${idx.length} 2\n${idx.map(x => x.join(' ')).join('\n')}\n`, output: solve(m, n, idx) }),
    explanations: ['All 6 cells are odd.', 'No cells are odd.'],
  }));
}

// 14. check-array-formation-through-concatenation
{
  const solve = (arr, pieces) => {
    const mp = new Map(pieces.map(p => [p[0], p]));
    let i = 0;
    while (i < arr.length) {
      const p = mp.get(arr[i]);
      if (!p) return 'false';
      for (const x of p) if (arr[i++] !== x) return 'false';
    }
    return 'true';
  };
  const cases = [
    [[15, 88], [[88], [15]]],
    [[49, 18, 16], [[16, 18, 49]]],
    [[1, 2, 3], [[1, 3, 2]]],
    [[91, 4, 64, 78], [[78], [4, 64], [91]]],
  ];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(10), arr = Array.from({ length: n }, (_, j) => j + 1);
    const pieces = [];
    for (let j = 0; j < n;) { const len = 1 + rnd(Math.min(3, n - j)); pieces.push(arr.slice(j, j + len)); j += len; }
    if (i % 3 === 0 && pieces[0].length > 1) pieces[0].reverse();
    cases.push([arr, pieces]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];idx=2+n;mp={}\nfor _ in range(k):ln=d[idx];p=d[idx+1:idx+1+ln];mp[p[0]]=p;idx+=1+ln\ni=0\nwhile i<n:\n    if a[i] not in mp:print('false');sys.exit(0)\n    for x in mp[a[i]]:\n        if a[i]!=x:print('false');sys.exit(0)\n        i+=1\nprint('true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();HashMap<Integer,int[]>mp=new HashMap<>();for(int i=0;i<k;i++){int ln=sc.nextInt();int[]p=new int[ln];for(int j=0;j<ln;j++)p[j]=sc.nextInt();mp.put(p[0],p);}int i=0;while(i<n){int[]p=mp.get(a[i]);if(p==null){System.out.println("false");return;}for(int x:p)if(a[i++]!=x){System.out.println("false");return;}}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>k;unordered_map<int,vector<int>>mp;for(int i=0;i<k;i++){int ln;cin>>ln;vector<int>p(ln);for(int j=0;j<ln;j++)cin>>p[j];mp[p[0]]=move(p);}int i=0;while(i<n){auto it=mp.find(a[i]);if(it==mp.end()){cout<<"false\\n";return 0;}for(int x:it->second)if(a[i++]!=x){cout<<"false\\n";return 0;}}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105],ps[105][105],plen[105],byfirst[105];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);for(int i=1;i<=100;i++)byfirst[i]=-1;for(int i=0;i<k;i++){scanf("%d",&plen[i]);for(int j=0;j<plen[i];j++)scanf("%d",&ps[i][j]);byfirst[ps[i][0]]=i;}int i=0;while(i<n){int id=byfirst[a[i]];if(id==-1){puts("false");return 0;}for(int j=0;j<plen[id];j++)if(a[i++]!=ps[id][j]){puts("false");return 0;}}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-array-formation-through-concatenation', title: 'Check Array Formation Through Concatenation',
    description: 'Given distinct array arr and distinct subarrays pieces, return true if arr can be formed by concatenating the arrays in pieces in some order.',
    inputFormat: 'Line 1: n. Line 2: arr. Line 3: k. Next k lines: len followed by len integers.', outputFormat: 'true or false.', constraints: '1 <= pieces.length <= arr.length <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if a[i]!=x:', 'if False:'),
      java: rs.java.replace('if(a[i++]!=x)', 'if(false)'),
      cpp: rs.cpp.replace('if(a[i++]!=x)', 'if(false)'),
      c: rs.c.replace('if(a[i++]!=ps[id][j])', 'if(0)'),
    },
    pairs: cases, makeCase: ([a, ps]) => ({
      input: `${a.length}\n${a.join(' ')}\n${ps.length}\n${ps.map(p => `${p.length} ${p.join(' ')}`).join('\n')}\n`,
      output: solve(a, ps),
    }),
    explanations: ['Concatenate [15] then [88].', 'Cannot reorder elements inside [16, 18, 49].'],
  }));
}

// 15. check-distances-between-same-letters
{
  const solve = (s, d) => {
    const first = Array(26).fill(-1);
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i) - 97;
      if (first[c] === -1) first[c] = i;
      else if (i - first[c] - 1 !== d[c]) return 'false';
    }
    return 'true';
  };
  const cases = [
    ['abaccb', [1, 3, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
    ['aa', [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ];
  for (let i = 0; i < 18; i++) {
    const k = 2 + rnd(5);
    const pool = [];
    for (let c = 0; c < k; c++) { pool.push(c, c); }
    for (let j = pool.length - 1; j > 0; j--) { const u = rnd(j + 1); [pool[j], pool[u]] = [pool[u], pool[j]]; }
    const s = pool.map(c => String.fromCharCode(97 + c)).join('');
    const d = Array(26).fill(0);
    const f = Array(26).fill(-1);
    for (let j = 0; j < pool.length; j++) if (f[pool[j]] === -1) f[pool[j]] = j; else d[pool[j]] = j - f[pool[j]] - 1;
    if (i % 2 === 1) d[pool[0]]++;
    cases.push([s, d]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');dist=list(map(int,d[2:28]));f=[-1]*26\nfor i,ch in enumerate(s):\n    c=ord(ch)-97\n    if f[c]==-1:f[c]=i\n    elif i-f[c]-1!=dist[c]:print('false');sys.exit(0)\nprint('true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");sc.nextInt();int[]d=new int[26],f=new int[26];Arrays.fill(f,-1);for(int i=0;i<26;i++)d[i]=sc.nextInt();for(int i=0;i<s.length();i++){int c=s.charAt(i)-'a';if(f[c]==-1)f[c]=i;else if(i-f[c]-1!=d[c]){System.out.println("false");return;}}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string raw,s;int m,d[26];if(!(cin>>raw>>m))return 0;for(char c:raw)if(c!='"')s+=c;for(int i=0;i<26;i++)cin>>d[i];vector<int>f(26,-1);for(int i=0;i<(int)s.size();i++){int c=s[i]-'a';if(f[c]==-1)f[c]=i;else if(i-f[c]-1!=d[c]){cout<<"false\\n";return 0;}}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char raw[64],s[64];int m,d[26],f[26];if(scanf("%60s%d",raw,&m)!=2)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];for(int i=0;i<26;i++){scanf("%d",d+i);f[i]=-1;}for(int i=0;i<n;i++){int c=s[i]-'a';if(f[c]==-1)f[c]=i;else if(i-f[c]-1!=d[c]){puts("false");return 0;}}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-distances-between-same-letters', title: 'Check Distances Between Same Letters',
    description: 'Each letter appearing in s appears twice. Return true if for every appearing letter, the number of characters between its two occurrences equals distance[letter].',
    inputFormat: 'Line 1: s. Line 2: 26. Line 3: 26 integers (distance).', outputFormat: 'true or false.', constraints: '2 <= s.length <= 52\ndistance.length == 26',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i-f[c]-1', 'i-f[c]'),
      java: rs.java.replace('i-f[c]-1', 'i-f[c]'),
      cpp: rs.cpp.replace('i-f[c]-1', 'i-f[c]'),
      c: rs.c.replace('i-f[c]-1', 'i-f[c]'),
    },
    pairs: cases, makeCase: ([s, d]) => ({ input: `${s}\n26\n${d.join(' ')}\n`, output: solve(s, d) }),
    explanations: ['All appearing letters match their required distances.', 'Distance between two a\'s is 0 != 1.'],
  }));
}

// 16. check-if-a-number-is-majority-element-in-a-sorted-array
{
  const solve = (a, t) => (a.filter(x => x === t).length > a.length / 2 ? 'true' : 'false');
  const cases = [[[2, 4, 5, 5, 5, 5, 5, 6, 6], 5], [[10, 100, 101, 101], 101], [[1], 1]];
  for (let i = 0; i < 17; i++) {
    const a = Array.from({ length: 2 + rnd(15) }, () => rnd(6)).sort((x, y) => x - y);
    cases.push([a, a[Math.floor(a.length / 2)]]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];t=d[1+n]\nprint('true' if bisect.bisect_right(a,t)-bisect.bisect_left(a,t)>n//2 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),c=0;int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt();for(int x:a)if(x==t)c++;System.out.println(c>n/2?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t;cin>>t;cout<<(upper_bound(a.begin(),a.end(),t)-lower_bound(a.begin(),a.end(),t)>n/2?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005];\nint main(void){int n,t,c=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&t);for(int i=0;i<n;i++)if(a[i]==t)c++;puts(c>n/2?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-if-a-number-is-majority-element-in-a-sorted-array', title: 'Check If a Number Is Majority Element in a Sorted Array',
    description: 'Given sorted array nums and integer target, return true if target appears strictly more than nums.length / 2 times.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: target.', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 1000',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'],
    referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>n//2', '>=n//2'),
      java: rs.java.replace('c>n/2', 'c>=n/2'),
      cpp: rs.cpp.replace('>n/2', '>=n/2'),
      c: rs.c.replace('c>n/2', 'c>=n/2'),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['5 appears 5 > 4 times.', '101 appears 2 times (not > 2).'],
  }));
}

// 17. check-if-a-string-contains-all-binary-codes-of-size-k
{
  const solve = (s, k) => {
    const need = 1 << k, seen = new Set();
    for (let i = 0; i + k <= s.length; i++) {
      seen.add(s.slice(i, i + k));
      if (seen.size === need) return 'true';
    }
    return 'false';
  };
  const cases = [['00110110', 2], ['0110', 1], ['00110', 2], ['0110', 2]];
  for (let i = 0; i < 16; i++) {
    const k = 1 + rnd(4), n = 3 + rnd(18);
    cases.push([Array.from({ length: n }, () => String(rnd(2))).join(''), k]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');k=int(d[1])\nprint('true' if len({s[i:i+k] for i in range(len(s)-k+1)})==(1<<k) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int k=sc.nextInt(),need=1<<k;HashSet<String>st=new HashSet<>();for(int i=0;i+k<=s.length();i++){st.add(s.substring(i,i+k));if(st.size()==need){System.out.println("true");return;}}System.out.println("false");}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string raw,s;int k;if(!(cin>>raw>>k))return 0;for(char c:raw)if(c!='"')s+=c;int need=1<<k,mask=need-1,cur=0,got=0;vector<char>seen(need,0);for(int i=0;i<(int)s.size();i++){cur=((cur<<1)&mask)|(s[i]-'0');if(i>=k-1&&!seen[cur]){seen[cur]=1;if(++got==need){cout<<"true\\n";return 0;}}}cout<<"false\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[500005],s[500005],seen[1048580];\nint main(void){int k;if(scanf("%500000s%d",raw,&k)!=2)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];int need=1<<k,mask=need-1,cur=0,got=0;for(int i=0;i<n;i++){cur=((cur<<1)&mask)|(s[i]-'0');if(i>=k-1&&!seen[cur]){seen[cur]=1;if(++got==need){puts("true");return 0;}}}puts("false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-if-a-string-contains-all-binary-codes-of-size-k', title: 'Check If a String Contains All Binary Codes of Size K',
    description: 'Given a binary string s and integer k, return true if every binary code of length k is a substring of s.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'true or false.', constraints: '1 <= s.length <= 5 * 10^5\n1 <= k <= 20',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(s)-k+1', 'max(0,len(s)-k)'),
      java: rs.java.replace('i+k<=s.length()', 'i+k<s.length()'),
      cpp: rs.cpp.replace('i>=k-1', 'i>=k'),
      c: rs.c.replace('i>=k-1', 'i>=k'),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['All 4 codes of length 2 appear.', 'Codes "0" and "1" both appear.'],
  }));
}

// 18. check-if-an-array-is-consecutive
{
  const solve = (a) => {
    const mn = Math.min(...a), s = new Set(a);
    if (s.size !== a.length) return 'false';
    for (const x of s) if (x >= mn + a.length) return 'false';
    return 'true';
  };
  const cases = [[1, 3, 4, 2], [1, 3], [1, 2, 2, 4], [3, 5, 4], [1, 2, 2, 3]];
  for (let i = 0; i < 15; i++) {
    const n = 1 + rnd(12), base = rnd(20);
    const a = Array.from({ length: n }, (_, j) => base + j);
    if (i % 2 === 1 && n > 1) a[n - 1] += 1;
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];s=set(a)\nprint('true' if len(s)==len(a) and max(a)-min(a)==len(a)-1 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),mn=1000000,mx=-1;HashSet<Integer>s=new HashSet<>();for(int i=0;i<n;i++){int x=sc.nextInt();s.add(x);mn=Math.min(mn,x);mx=Math.max(mx,x);}System.out.println(s.size()==n&&mx-mn==n-1?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\n#include <algorithm>\nusing namespace std;\nint main(){int n,mn=1e9,mx=-1;if(!(cin>>n))return 0;unordered_set<int>s;for(int i=0;i<n;i++){int x;cin>>x;s.insert(x);mn=min(mn,x);mx=max(mx,x);}cout<<((int)s.size()==n&&mx-mn==n-1?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];char seen[200005];\nint main(void){int n,mn=1000000,mx=-1;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(a[i]<mn)mn=a[i];if(a[i]>mx)mx=a[i];}if(mx-mn!=n-1){puts("false");return 0;}for(int i=0;i<n;i++){if(seen[a[i]-mn]){puts("false");return 0;}seen[a[i]-mn]=1;}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-if-an-array-is-consecutive', title: 'Check if an Array Is Consecutive',
    description: 'Return true if nums contains every integer in [min(nums), min(nums) + n - 1] exactly once.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(s)==len(a) and ', ''),
      java: rs.java.replace('s.size()==n&&', ''),
      cpp: rs.cpp.replace('(int)s.size()==n&&', ''),
      c: rs.c.replace('if(seen[a[i]-mn]){puts("false");return 0;}', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,2,3,4] is consecutive.', '2 is missing from [1,3].'],
  }));
}

// 19. check-if-array-is-sorted-and-rotated
{
  const solve = (a) => {
    let drops = 0;
    for (let i = 0; i < a.length; i++) if (a[i] > a[(i + 1) % a.length]) drops++;
    return drops <= 1 ? 'true' : 'false';
  };
  const cases = [[3, 4, 5, 1, 2], [2, 1, 3, 4], [1, 2, 3], [1, 1, 1]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];n=len(a)\nprint('true' if sum(a[i]>a[(i+1)%n] for i in range(n))<=1 else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int d=0;for(int i=0;i<n;i++)if(a[i]>a[(i+1)%n])d++;System.out.println(d<=1?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int d=0;for(int i=0;i<n;i++)if(a[i]>a[(i+1)%n])d++;cout<<(d<=1?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int d=0;for(int i=0;i<n;i++)if(a[i]>a[(i+1)%n])d++;puts(d<=1?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-if-array-is-sorted-and-rotated', title: 'Check if Array Is Sorted and Rotated',
    description: 'Return true if nums was originally sorted in non-decreasing order and then rotated some number of positions.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'true or false.', constraints: '1 <= nums.length <= 100\n1 <= nums[i] <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(i+1)%n', 'min(n-1,i+1)'),
      java: rs.java.replace('(i+1)%n', 'Math.min(n-1,i+1)'),
      cpp: rs.cpp.replace('(i+1)%n', 'min(n-1,i+1)'),
      c: rs.c.replace('(i+1)%n', 'i+1<n?i+1:n-1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[1,2,3,4,5] rotated by 2.', '[2,1,3,4] has 2 drops (2>1 and 4>2).'],
  }));
}

// 20. check-if-array-pairs-are-divisible-by-k
{
  const solve = (a, k) => {
    const cnt = Array(k).fill(0);
    for (const x of a) cnt[((x % k) + k) % k]++;
    if (cnt[0] % 2 !== 0) return 'false';
    for (let r = 1; r <= Math.floor(k / 2); r++) {
      if (r === k - r) { if (cnt[r] % 2 !== 0) return 'false'; }
      else if (cnt[r] !== cnt[k - r]) return 'false';
    }
    return 'true';
  };
  const cases = [[[1, 2, 3, 4, 5, 10, 6, 7, 8, 9], 5], [[1, 2, 3, 4, 5, 6], 7], [[1, 2, 3, 4, 5, 6], 10]];
  for (let i = 0; i < 17; i++) {
    const n = 2 * (1 + rnd(6)), k = 1 + rnd(8);
    cases.push([Array.from({ length: n }, () => rnd(41) - 20), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];c=[0]*k\nfor x in a:c[x%k]+=1\nok=c[0]%2==0 and all(c[r]==c[k-r] for r in range(1,k//2+1))\nif k%2==0 and c[k//2]%2!=0:ok=False\nprint('true' if ok else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();int[]c=new int[k];for(int x:a)c[((x%k)+k)%k]++;boolean ok=c[0]%2==0&&(k%2!=0||c[k/2]%2==0);for(int r=1;r<k-r;r++)if(c[r]!=c[k-r])ok=false;System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;vector<int>c(k,0);for(int x:a)c[((x%k)+k)%k]++;bool ok=c[0]%2==0&&(k%2!=0||c[k/2]%2==0);for(int r=1;r<k-r;r++)if(c[r]!=c[k-r])ok=0;cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],c[100005];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);for(int i=0;i<n;i++)c[((a[i]%k)+k)%k]++;int ok=c[0]%2==0&&(k%2!=0||c[k/2]%2==0);for(int r=1;r<k-r;r++)if(c[r]!=c[k-r])ok=0;puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-if-array-pairs-are-divisible-by-k', title: 'Check If Array Pairs Are Divisible by k',
    description: 'Given an even-length array arr and integer k, return true if arr can be partitioned into n/2 pairs each with sum divisible by k.',
    inputFormat: 'Line 1: n. Line 2: arr. Line 3: k.', outputFormat: 'true or false.', constraints: '1 <= n <= 10^5\n1 <= k <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c[r]==c[k-r]', 'True'),
      java: rs.java.replace('c[r]!=c[k-r]', 'false'),
      cpp: rs.cpp.replace('c[r]!=c[k-r]', 'false'),
      c: rs.c.replace('c[r]!=c[k-r]', '0'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['(1,9),(2,8),(3,7),(4,6),(5,10) all sum to multiples of 5.', 'No valid pairing exists for k=10.'],
  }));
}

// 21. check-if-binary-string-has-at-most-one-segment-of-ones
{
  const solve = (s) => (s.includes('01') ? 'false' : 'true');
  const cases = ['1001', '110', '1', '1000', '11011'];
  for (let i = 0; i < 15; i++) cases.push('1' + Array.from({ length: 1 + rnd(12) }, () => String(rnd(2))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\nprint('false' if '01' in s else 'true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(sc.next().replace("\\"","").contains("01")?"false":"true");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;cout<<(s.find("01")!=string::npos?"false":"true")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char raw[105],s[105];if(scanf("%100s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];s[n]=0;puts(strstr(s,"01")?"false":"true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-if-binary-string-has-at-most-one-segment-of-ones', title: 'Check if Binary String Has at Most One Segment of Ones',
    description: 'Given a binary string s without leading zeros, return true if s contains at most one contiguous segment of ones.',
    inputFormat: 'Single binary string s.', outputFormat: 'true or false.', constraints: '1 <= s.length <= 100\ns[0] == \'1\'',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("'01'", "'10'"),
      java: rs.java.replace('"01"', '"10"'),
      cpp: rs.cpp.replace('"01"', '"10"'),
      c: rs.c.replace('"01"', '"10"'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"1001" has two segments of 1s.', '"110" has one segment of 1s.'],
  }));
}

// 22. check-if-every-row-and-column-contains-all-numbers
{
  const solve = (g) => {
    const n = g.length;
    for (let i = 0; i < n; i++) {
      const rs = new Set(), cs = new Set();
      for (let j = 0; j < n; j++) { rs.add(g[i][j]); cs.add(g[j][i]); }
      if (rs.size !== n || cs.size !== n) return 'false';
    }
    return 'true';
  };
  const cases = [[[1, 2, 3], [3, 1, 2], [2, 3, 1]], [[1, 2, 3], [1, 2, 3], [1, 2, 3]], [[1]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(5);
    const g = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => ((r + c) % n) + 1));
    if (i % 2 === 1) g[0][0] = g[0][1];
    cases.push(g);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];g=[d[2+i*n:2+(i+1)*n] for i in range(n)]\nprint('true' if all(len(set(g[i]))==n and len({g[r][i] for r in range(n)})==n for i in range(n)) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]g=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();for(int i=0;i<n;i++){boolean[]r=new boolean[n+1],c=new boolean[n+1];for(int j=0;j<n;j++){if(r[g[i][j]]||c[g[j][i]]){System.out.println("false");return;}r[g[i][j]]=c[g[j][i]]=true;}}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,col;if(!(cin>>n>>col))return 0;vector<vector<int>>g(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)cin>>g[i][j];for(int i=0;i<n;i++){vector<char>r(n+1,0),c(n+1,0);for(int j=0;j<n;j++){if(r[g[i][j]]||c[g[j][i]]){cout<<"false\\n";return 0;}r[g[i][j]]=c[g[j][i]]=1;}}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[105][105];\nint main(void){int n,col;if(scanf("%d%d",&n,&col)!=2)return 0;for(int i=0;i<n;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);for(int i=0;i<n;i++){char r[105]={0},c[105]={0};for(int j=0;j<n;j++){if(r[g[i][j]]||c[g[j][i]]){puts("false");return 0;}r[g[i][j]]=c[g[j][i]]=1;}}puts("true");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-if-every-row-and-column-contains-all-numbers', title: 'Check if Every Row and Column Contains All Numbers',
    description: 'Return true if every row and every column of an n x n matrix contains all integers from 1 to n.',
    inputFormat: 'Line 1: n n. Next n lines: n integers.', outputFormat: 'true or false.', constraints: '1 <= n <= 100\n1 <= matrix[i][j] <= n',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and len({g[r][i] for r in range(n)})==n', ''),
      java: rs.java.replace('||c[g[j][i]]', ''),
      cpp: rs.cpp.replace('||c[g[j][i]]', ''),
      c: rs.c.replace('||c[g[j][i]]', ''),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Every row and column has {1, 2, 3}.', 'Row 0 only has 1s.'],
  }));
}

// 23. check-if-it-is-a-straight-line
{
  const solve = (pts) => {
    const [x0, y0] = pts[0], [x1, y1] = pts[1];
    const dx = x1 - x0, dy = y1 - y0;
    for (let i = 2; i < pts.length; i++) {
      if ((pts[i][0] - x0) * dy !== (pts[i][1] - y0) * dx) return 'false';
    }
    return 'true';
  };
  const cases = [
    [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
    [[1, 1], [2, 2], [3, 4], [4, 5], [5, 6], [7, 7]],
    [[0, 0], [0, 1], [0, -1]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(8), x0 = rnd(10) - 5, y0 = rnd(10) - 5, dx = 1 + rnd(4), dy = rnd(5) - 2;
    const pts = Array.from({ length: n }, (_, k) => [x0 + k * dx, y0 + k * dy]);
    if (i % 2 === 1 && n >= 3) pts[n - 1][1] += 1;
    cases.push(pts);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];x0,y0=d[2],d[3];dx,dy=d[4]-x0,d[5]-y0\nprint('true' if all((d[2+2*i]-x0)*dy==(d[3+2*i]-y0)*dx for i in range(2,n)) else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();long x0=sc.nextLong(),y0=sc.nextLong(),dx=sc.nextLong()-x0,dy=sc.nextLong()-y0;boolean ok=true;for(int i=2;i<n;i++){long x=sc.nextLong(),y=sc.nextLong();if((x-x0)*dy!=(y-y0)*dx)ok=false;}System.out.println(ok?"true":"false");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;long long x0,y0,x1,y1;cin>>x0>>y0>>x1>>y1;long long dx=x1-x0,dy=y1-y0;bool ok=1;for(int i=2;i<n;i++){long long x,y;cin>>x>>y;if((x-x0)*dy!=(y-y0)*dx)ok=0;}cout<<(ok?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;long long x0,y0,x1,y1;scanf("%lld%lld%lld%lld",&x0,&y0,&x1,&y1);long long dx=x1-x0,dy=y1-y0;int ok=1;for(int i=2;i<n;i++){long long x,y;scanf("%lld%lld",&x,&y);if((x-x0)*dy!=(y-y0)*dx)ok=0;}puts(ok?"true":"false");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'check-if-it-is-a-straight-line', title: 'Check If It Is a Straight Line',
    description: 'Given coordinates[i] = [x, y], return true if all points lie on a single straight line.',
    inputFormat: 'Line 1: n 2. Next n lines: x y.', outputFormat: 'true or false.', constraints: '2 <= coordinates.length <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('*dy==', '*dx=='),
      java: rs.java.replace('*dy!=', '*dx!='),
      cpp: rs.cpp.replace('*dy!=', '*dx!='),
      c: rs.c.replace('*dy!=', '*dx!='),
    },
    pairs: cases, makeCase: (pts) => ({ input: `${pts.length} 2\n${pts.map(p => p.join(' ')).join('\n')}\n`, output: solve(pts) }),
    explanations: ['All points lie on y = x + 1.', 'Points are not collinear.'],
  }));
}

// 24. binary-watch
{
  const pop = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  const solve = (t) => {
    const res = [];
    for (let h = 0; h < 12; h++) for (let m = 0; m < 60; m++) {
      if (pop(h) + pop(m) === t) res.push(`${h}:${String(m).padStart(2, '0')}`);
    }
    return res.length ? res.join(' ') : '-1';
  };
  const cases = [1, 9, 0, 2, 3, 4, 5, 6, 7, 8, 10, 1, 2, 3, 4, 5, 6, 7, 8, 0];
  const rs = {
    python: `import sys\nt=int(sys.stdin.read().strip())\nr=[f"{h}:{m:02d}" for h in range(12) for m in range(60) if bin(h).count('1')+bin(m).count('1')==t]\nprint(' '.join(r) if r else '-1')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int t=sc.nextInt();StringBuilder sb=new StringBuilder();for(int h=0;h<12;h++)for(int m=0;m<60;m++)if(Integer.bitCount(h)+Integer.bitCount(m)==t){if(sb.length()>0)sb.append(' ');sb.append(String.format("%d:%02d",h,m));}System.out.println(sb.length()>0?sb.toString():"-1");}}\n`,
    cpp: `#include <iostream>\n#include <cstdio>\nusing namespace std;\nint main(){int t;if(!(cin>>t))return 0;bool f=0;for(int h=0;h<12;h++)for(int m=0;m<60;m++)if(__builtin_popcount(h)+__builtin_popcount(m)==t){if(f)putchar(32);printf("%d:%02d",h,m);f=1;}if(!f)printf("-1");putchar(10);return 0;}\n`,
    c: `#include <stdio.h>\nint pc(int x){int c=0;while(x){c+=x&1;x>>=1;}return c;}\nint main(void){int t;if(scanf("%d",&t)!=1)return 0;int f=0;for(int h=0;h<12;h++)for(int m=0;m<60;m++)if(pc(h)+pc(m)==t){if(f)putchar(32);printf("%d:%02d",h,m);f=1;}if(!f)printf("-1");putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'binary-watch', title: 'Binary Watch',
    description: 'A binary watch has 4 LEDs for hours (0..11) and 6 LEDs for minutes (0..59). Given turnedOn, return all possible valid times in ascending order, or -1 if none.',
    inputFormat: 'Single integer turnedOn.', outputFormat: 'Space-separated times (h:mm), or -1.', constraints: '0 <= turnedOn <= 10',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('m:02d', 'm'),
      java: rs.java.replace('%02d', '%d'),
      cpp: rs.cpp.replace('%02d', '%d'),
      c: rs.c.replace('%02d', '%d'),
    },
    pairs: cases, makeCase: (t) => ({ input: `${t}\n`, output: solve(t) }),
    explanations: ['All 10 times with 1 LED on.', 'No valid time has 9 LEDs on (-1).'],
  }));
}

// 25. bus-routes
{
  const solve = (routes, s, t) => {
    if (s === t) return '0';
    const stopToRoutes = new Map();
    for (let i = 0; i < routes.length; i++) {
      for (const st of routes[i]) {
        if (!stopToRoutes.has(st)) stopToRoutes.set(st, []);
        stopToRoutes.get(st).push(i);
      }
    }
    const visRoute = Array(routes.length).fill(false);
    const visStop = new Set([s]);
    const q = [[s, 0]];
    for (let h = 0; h < q.length; h++) {
      const [stop, d] = q[h];
      for (const r of (stopToRoutes.get(stop) || [])) {
        if (visRoute[r]) continue;
        visRoute[r] = true;
        for (const ns of routes[r]) {
          if (ns === t) return String(d + 1);
          if (!visStop.has(ns)) { visStop.add(ns); q.push([ns, d + 1]); }
        }
      }
    }
    return '-1';
  };
  const cases = [
    [[[1, 2, 7], [3, 6, 7]], 1, 6],
    [[[7, 12], [4, 5, 15], [6], [15, 19], [9, 12, 13]], 15, 12],
    [[[1, 2], [3, 4]], 1, 1],
  ];
  for (let i = 0; i < 17; i++) {
    const k = 2 + rnd(4), routes = [];
    for (let j = 0; j < k; j++) {
      const s = new Set();
      while (s.size < 2 + rnd(3)) s.add(1 + rnd(10));
      routes.push([...s]);
    }
    cases.push([routes, 1 + rnd(10), 1 + rnd(10)]);
  }
  const rs = {
    python: `import sys\nfrom collections import defaultdict,deque\nd=list(map(int,sys.stdin.read().split()))\nk=d[0];idx=1;routes=[]\nfor _ in range(k):ln=d[idx];routes.append(d[idx+1:idx+1+ln]);idx+=1+ln\ns,t=d[idx],d[idx+1]\nif s==t:print(0);sys.exit(0)\ns2r=defaultdict(list)\nfor i,r in enumerate(routes):\n    for x in r:s2r[x].append(i)\nvr=[False]*k;vs={s};q=deque([(s,0)])\nwhile q:\n    st,dist=q.popleft()\n    for r in s2r[st]:\n        if vr[r]:continue\n        vr[r]=True\n        for ns in routes[r]:\n            if ns==t:print(dist+1);sys.exit(0)\n            if ns not in vs:vs.add(ns);q.append((ns,dist+1))\nprint(-1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();int[][]routes=new int[k][];HashMap<Integer,List<Integer>>s2r=new HashMap<>();for(int i=0;i<k;i++){int ln=sc.nextInt();routes[i]=new int[ln];for(int j=0;j<ln;j++){routes[i][j]=sc.nextInt();s2r.computeIfAbsent(routes[i][j],x->new ArrayList<>()).add(i);}}int s=sc.nextInt(),t=sc.nextInt();if(s==t){System.out.println(0);return;}boolean[]vr=new boolean[k];HashSet<Integer>vs=new HashSet<>();vs.add(s);ArrayDeque<int[]>q=new ArrayDeque<>();q.add(new int[]{s,0});while(!q.isEmpty()){int[]p=q.poll();int st=p[0],d=p[1];for(int r:s2r.getOrDefault(st,Collections.emptyList())){if(vr[r])continue;vr[r]=true;for(int ns:routes[r]){if(ns==t){System.out.println(d+1);return;}if(vs.add(ns))q.add(new int[]{ns,d+1});}}}System.out.println(-1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <unordered_set>\n#include <queue>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int k;if(!(cin>>k))return 0;vector<vector<int>>routes(k);unordered_map<int,vector<int>>s2r;for(int i=0;i<k;i++){int ln;cin>>ln;routes[i].resize(ln);for(int j=0;j<ln;j++){cin>>routes[i][j];s2r[routes[i][j]].push_back(i);}}int s,t;cin>>s>>t;if(s==t){cout<<0<<"\\n";return 0;}vector<char>vr(k,0);unordered_set<int>vs{s};queue<pair<int,int>>q;q.push({s,0});while(!q.empty()){auto[st,d]=q.front();q.pop();for(int r:s2r[st]){if(vr[r])continue;vr[r]=1;for(int ns:routes[r]){if(ns==t){cout<<d+1<<"\\n";return 0;}if(vs.insert(ns).second)q.push({ns,d+1});}}}cout<<-1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint rlen[505],routes[505][2005],q[100005],qd[100005];char vr[505];\nint main(void){int k;if(scanf("%d",&k)!=1)return 0;for(int i=0;i<k;i++){scanf("%d",&rlen[i]);for(int j=0;j<rlen[i];j++)scanf("%d",&routes[i][j]);}int s,t;scanf("%d%d",&s,&t);if(s==t){puts("0");return 0;}int h=0,tail=0;q[tail]=s;qd[tail++]=0;while(h<tail){int st=q[h],d=qd[h++];for(int r=0;r<k;r++)if(!vr[r]){int has=0;for(int j=0;j<rlen[r];j++)if(routes[r][j]==st){has=1;break;}if(has){vr[r]=1;for(int j=0;j<rlen[r];j++){int ns=routes[r][j];if(ns==t){printf("%d\\n",d+1);return 0;}q[tail]=ns;qd[tail++]=d+1;}}}}puts("-1");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13B.push(buildBegSpec({
    slug: 'bus-routes', title: 'Bus Routes',
    description: 'Given bus routes where each route repeats cyclically, return the least number of buses you must take to travel from source to target, or -1 if impossible.',
    inputFormat: 'Line 1: k. Next k lines: len followed by len bus stops. Last 2 lines: source, target.', outputFormat: 'Single integer: minimum buses, or -1.', constraints: '1 <= routes.length <= 500\nsum(routes[i].length) <= 10^5',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['graph-bfs'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if s==t:print(0)', 'if False:pass'),
      java: rs.java.replace('if(s==t)', 'if(false)'),
      cpp: rs.cpp.replace('if(s==t)', 'if(false)'),
      c: rs.c.replace('if(s==t)', 'if(0)'),
    },
    pairs: cases, makeCase: ([routes, s, t]) => ({
      input: `${routes.length}\n${routes.map(r => `${r.length} ${r.join(' ')}`).join('\n')}\n${s}\n${t}\n`,
      output: solve(routes, s, t),
    }),
    explanations: ['Take bus 0 to stop 7, then bus 1 to stop 6 (2 buses).', 'Target 12 is unreachable from 15 (-1).'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13B };
