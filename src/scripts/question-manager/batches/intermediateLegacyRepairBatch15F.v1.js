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

const buildIntSpec = ({
  slug, title, description, inputFormat, outputFormat, constraints,
  primaryTopicId, subtopicId, patternIds = ['sorting-decisions'],
  difficultyScore = 5, estimatedTimeMinutes = 25,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Look for a greedy invariant, sliding window, or 0-1 BFS.', 'Check boundary cases and 64-bit integer overflow.'],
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
    originReference: `batches/intermediateLegacyRepairBatch15F.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch15F.v1.js#${slug}`,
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

let seed = 15062026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch15F = [];

// 1. minimum-number-of-k-consecutive-bit-flips
{
  const solve = (a, k) => {
    const n = a.length, diff = Array(n + 1).fill(0);
    let cur = 0, ans = 0;
    for (let i = 0; i < n; i++) {
      cur ^= diff[i];
      if ((a[i] ^ cur) === 0) {
        if (i + k > n) return '-1';
        ans++; cur ^= 1; diff[i + k] ^= 1;
      }
    }
    return String(ans);
  };
  const cases = [[[0, 1, 0], 1], [[1, 1, 0], 2], [[0, 0, 0, 1, 0, 1, 1, 0], 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15);
    cases.push([Array.from({ length: n }, () => rnd(2)), 1 + rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];df=[0]*(n+1);cur=ans=0\nfor i in range(n):\n    cur^=df[i]\n    if (a[i]^cur)==0:\n        if i+k>n:print(-1);sys.exit(0)\n        ans+=1;cur^=1;df[i+k]^=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],df=new int[n+1];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt(),cur=0,ans=0;for(int i=0;i<n;i++){cur^=df[i];if((a[i]^cur)==0){if(i+k>n){System.out.println(-1);return;}ans++;cur^=1;df[i+k]^=1;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),df(n+1,0);for(int i=0;i<n;i++)cin>>a[i];int k,cur=0,ans=0;cin>>k;for(int i=0;i<n;i++){cur^=df[i];if((a[i]^cur)==0){if(i+k>n){cout<<-1<<"\\n";return 0;}ans++;cur^=1;df[i+k]^=1;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],df[100005];\nint main(void){int n,k,cur=0,ans=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);for(int i=0;i<n;i++){cur^=df[i];if((a[i]^cur)==0){if(i+k>n){puts("-1");return 0;}ans++;cur^=1;df[i+k]^=1;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-k-consecutive-bit-flips', title: 'Minimum Number of K Consecutive Bit Flips',
    description: 'Flip k-length subarrays to make all elements of binary array nums equal to 1. Return minimum flips or -1.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= k <= nums.length <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+k>n', 'i+k>n+1'),
      java: rs.java.replace('i+k>n', 'i+k>n+1'),
      cpp: rs.cpp.replace('i+k>n', 'i+k>n+1'),
      c: rs.c.replace('i+k>n', 'i+k>n+1'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Flip index 0 and index 2 -> 2 flips.', 'Cannot flip last 0 without exceeding bounds -> -1.'],
  }));
}

// 2. minimum-number-of-keypresses
{
  const solve = (s) => {
    const cnt = Array(26).fill(0);
    for (const c of s) cnt[c.charCodeAt(0) - 97]++;
    cnt.sort((a, b) => b - a);
    let ans = 0;
    for (let i = 0; i < 26; i++) ans += cnt[i] * (Math.floor(i / 9) + 1);
    return String(ans);
  };
  const cases = ['apple', 'abcdefghijkl', 'abcdefghijklmnopqrstuvwxyz'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 5 + rnd(30) }, () => String.fromCharCode(97 + rnd(26))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();cnt=sorted((s.count(chr(97+i)) for i in range(26)),reverse=True)\nprint(sum(c*(i//9+1) for i,c in enumerate(cnt)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();Integer[]cnt=new Integer[26];Arrays.fill(cnt,0);for(int i=0;i<s.length();i++)cnt[s.charAt(i)-'a']++;Arrays.sort(cnt,Collections.reverseOrder());int ans=0;for(int i=0;i<26;i++)ans+=cnt[i]*(i/9+1);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int cnt[26]={0};for(char c:s)cnt[c-'a']++;sort(cnt,cnt+26,greater<int>());int ans=0;for(int i=0;i<26;i++)ans+=cnt[i]*(i/9+1);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nchar s[100005];\nint cmp(const void*a,const void*b){return *(int*)b-*(int*)a;}\nint main(void){if(scanf("%100000s",s)!=1)return 0;int cnt[26]={0};for(int i=0;s[i];i++)cnt[s[i]-'a']++;qsort(cnt,26,sizeof(int),cmp);int ans=0;for(int i=0;i<26;i++)ans+=cnt[i]*(i/9+1);printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-keypresses', title: 'Minimum Number of Keypresses',
    description: 'Map 26 lowercase letters to 9 keypad buttons (each letter assigned to one position 1..3) to minimize total keypresses for string s.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i//9+1', '1'),
      java: rs.java.replace('i/9+1', '1'),
      cpp: rs.cpp.replace('i/9+1', '1'),
      c: rs.c.replace('i/9+1', '1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['4 distinct letters -> 1 press each = 5.', '9 letters at 1 press, 3 at 2 presses = 15.'],
  }));
}

// 3. minimum-number-of-moves-to-seat-everyone
{
  const solve = (a, b) => {
    const sa = [...a].sort((x, y) => x - y), sb = [...b].sort((x, y) => x - y);
    let ans = 0;
    for (let i = 0; i < sa.length; i++) ans += Math.abs(sa[i] - sb[i]);
    return String(ans);
  };
  const cases = [[[3, 1, 5], [2, 7, 4]], [[4, 1, 5, 9], [1, 3, 2, 6]], [[2, 2, 6, 6], [1, 3, 2, 6]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(30)), Array.from({ length: n }, () => 1 + rnd(30))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);b=sorted(d[2+n:2+2*n])\nprint(sum(abs(a[i]-b[i]) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],b=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)b[i]=sc.nextInt();Arrays.sort(a);Arrays.sort(b);int ans=0;for(int i=0;i<n;i++)ans+=Math.abs(a[i]-b[i]);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),b(n);for(int i=0;i<n;i++)cin>>a[i];cin>>n;for(int i=0;i<n;i++)cin>>b[i];sort(a.begin(),a.end());sort(b.begin(),b.end());int ans=0;for(int i=0;i<n;i++)ans+=abs(a[i]-b[i]);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[105],b[105];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&n);for(int i=0;i<n;i++)scanf("%d",b+i);qsort(a,n,sizeof(int),cmp);qsort(b,n,sizeof(int),cmp);int ans=0;for(int i=0;i<n;i++)ans+=abs(a[i]-b[i]);printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-moves-to-seat-everyone', title: 'Minimum Number of Moves to Seat Everyone',
    description: 'Pair n students with n seats to minimize total moves sum(|seats[i] - students[j]|).',
    inputFormat: 'Line 1: n. Line 2: seats. Line 3: n. Line 4: students.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100\n1 <= seats[i], students[j] <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(d[1:1+n])', 'd[1:1+n]'),
      java: rs.java.replace('Arrays.sort(a);', ''),
      cpp: rs.cpp.replace('sort(a.begin(),a.end());', ''),
      c: rs.c.replace('qsort(a,n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Sorted pairs give 4 moves.', 'Sorted pairs give 7 moves.'],
  }));
}

// 4. minimum-number-of-operations-to-convert-time
{
  const toMin = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const solve = (a, b) => {
    let d = toMin(b) - toMin(a), ans = 0;
    for (const step of [60, 15, 5, 1]) { ans += Math.floor(d / step); d %= step; }
    return String(ans);
  };
  const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const cases = [['02:30', '04:35'], ['11:00', '11:01'], ['00:00', '23:59'], ['09:15', '09:15']];
  for (let i = 0; i < 16; i++) {
    const m1 = rnd(1200), m2 = m1 + rnd(1440 - m1);
    cases.push([fmt(m1), fmt(m2)]);
  }
  const rs = {
    python: `import sys\na,b=sys.stdin.read().split()\nf=lambda s:int(s[:2])*60+int(s[3:])\nd=f(b)-f(a);ans=0\nfor k in (60,15,5,1):ans+=d//k;d%=k\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{static int f(String s){return Integer.parseInt(s.substring(0,2))*60+Integer.parseInt(s.substring(3));}public static void main(String[]z){Scanner sc=new Scanner(System.in);int d=f(sc.next())*(-1)+f(sc.next()),ans=0;for(int k:new int[]{60,15,5,1}){ans+=d/k;d%=k;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <cstdio>\nusing namespace std;\nint main(){int h1,m1,h2,m2;if(scanf("%d:%d %d:%d",&h1,&m1,&h2,&m2)!=4)return 0;int d=(h2*60+m2)-(h1*60+m1),ans=0;for(int k:{60,15,5,1}){ans+=d/k;d%=k;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int h1,m1,h2,m2;if(scanf("%d:%d %d:%d",&h1,&m1,&h2,&m2)!=4)return 0;int d=(h2*60+m2)-(h1*60+m1),ans=0,ks[4]={60,15,5,1};for(int i=0;i<4;i++){ans+=d/ks[i];d%=ks[i];}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-operations-to-convert-time', title: 'Minimum Number of Operations to Convert Time',
    description: 'Add 1, 5, 15, or 60 minutes per step to convert HH:MM current into correct in minimum steps.',
    inputFormat: 'Line 1: current. Line 2: correct.', outputFormat: 'Single integer.', constraints: 'current <= correct in HH:MM',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(60,15,5,1)', '(60,5,1)'),
      java: rs.java.replace('{60,15,5,1}', '{60,5,1}'),
      cpp: rs.cpp.replace('{60,15,5,1}', '{60,5,1}'),
      c: rs.c.replace('{60,15,5,1}', '{60,5,1,0}').replace('i<4', 'i<3'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a}\n${b}\n`, output: solve(a, b) }),
    explanations: ['+60, +60, +5 -> 3 steps.', '+1 -> 1 step.'],
  }));
}

// 5. minimum-number-of-operations-to-make-array-continuous
{
  const solve = (nums) => {
    const n = nums.length, u = [...new Set(nums)].sort((a, b) => a - b);
    let r = 0, best = 0;
    for (let l = 0; l < u.length; l++) {
      while (r < u.length && u[r] < u[l] + n) r++;
      best = Math.max(best, r - l);
    }
    return String(n - best);
  };
  const cases = [[4, 2, 5, 3], [1, 2, 3, 5, 6], [1, 10, 100, 1000], [1, 1, 1]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];u=sorted(set(d[1:1+n]));r=best=0\nfor l in range(len(u)):\n    while r<len(u) and u[r]<u[l]+n:r+=1\n    best=max(best,r-l)\nprint(n-best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int m=0;for(int x:a)if(m==0||x!=a[m-1])a[m++]=x;int r=0,best=0;for(int l=0;l<m;l++){while(r<m&&a[r]<a[l]+n)r++;best=Math.max(best,r-l);}System.out.println(n-best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());a.erase(unique(a.begin(),a.end()),a.end());int m=a.size(),r=0,best=0;for(int l=0;l<m;l++){while(r<m&&a[r]<a[l]+n)r++;best=max(best,r-l);}cout<<n-best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int m=0;for(int i=0;i<n;i++)if(!m||a[i]!=a[m-1])a[m++]=a[i];int r=0,best=0;for(int l=0;l<m;l++){while(r<m&&a[r]<a[l]+n)r++;if(r-l>best)best=r-l;}printf("%d\\n",n-best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-operations-to-make-array-continuous', title: 'Minimum Number of Operations to Make Array Continuous',
    description: 'Replace elements in nums so all elements are distinct and max - min == n - 1. Return the minimum replacements.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', patternIds: ['sorting-decisions'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('u[l]+n', 'u[l]+n-1'),
      java: rs.java.replace('a[l]+n', 'a[l]+n-1'),
      cpp: rs.cpp.replace('a[l]+n', 'a[l]+n-1'),
      c: rs.c.replace('a[l]+n', 'a[l]+n-1'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Already continuous -> 0.', 'Change 6 to 4 -> 1 operation.'],
  }));
}

// 6. minimum-number-of-operations-to-make-array-empty
{
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    let ans = 0;
    for (const c of mp.values()) {
      if (c === 1) return '-1';
      ans += Math.ceil(c / 3);
    }
    return String(ans);
  };
  const cases = [[2, 3, 3, 2, 2, 4, 2, 3, 4], [2, 1, 2, 2, 3, 3], [5, 5, 5, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => 1 + rnd(5)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\ncnt=Counter(d[1:1+d[0]])\nprint(-1 if 1 in cnt.values() else sum((c+2)//3 for c in cnt.values()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();mp.put(x,mp.getOrDefault(x,0)+1);}int ans=0;for(int c:mp.values()){if(c==1){System.out.println(-1);return;}ans+=(c+2)/3;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;mp[x]++;}int ans=0;for(auto&p:mp){if(p.second==1){cout<<-1<<"\\n";return 0;}ans+=(p.second+2)/3;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int ans=0,c=1;for(int i=1;i<=n;i++){if(i<n&&a[i]==a[i-1])c++;else{if(c==1){puts("-1");return 0;}ans+=(c+2)/3;c=1;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-operations-to-make-array-empty', title: 'Minimum Number of Operations to Make Array Empty',
    description: 'Delete 2 or 3 equal elements per operation. Return minimum operations to empty nums, or -1.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '2 <= nums.length <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(c+2)//3', 'c//3'),
      java: rs.java.replace('(c+2)/3', 'c/3'),
      cpp: rs.cpp.replace('(p.second+2)/3', 'p.second/3'),
      c: rs.c.replace('(c+2)/3', 'c/3'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['4 operations empty the array.', 'Single 1 cannot be deleted -> -1.'],
  }));
}

// 7. minimum-number-of-operations-to-make-arrays-similar
{
  const solve = (a, b) => {
    const ae = a.filter(x => x % 2 === 0).sort((x, y) => x - y);
    const ao = a.filter(x => x % 2 === 1).sort((x, y) => x - y);
    const be = b.filter(x => x % 2 === 0).sort((x, y) => x - y);
    const bo = b.filter(x => x % 2 === 1).sort((x, y) => x - y);
    let diff = 0;
    for (let i = 0; i < ae.length; i++) diff += Math.abs(ae[i] - be[i]);
    for (let i = 0; i < ao.length; i++) diff += Math.abs(ao[i] - bo[i]);
    return String(diff / 4);
  };
  const cases = [[[8, 12, 6], [2, 14, 10]], [[1, 2, 5], [4, 1, 3]], [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(8);
    const a = Array.from({ length: n }, () => 1 + rnd(30));
    const b = [...a];
    for (let k = 0; k < 5; k++) { const x = rnd(n), y = rnd(n); if (x !== y && b[x] > 2) { b[x] -= 2; b[y] += 2; } }
    cases.push([a, b]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n]\nae=sorted(x for x in a if x%2==0);ao=sorted(x for x in a if x%2)\nbe=sorted(x for x in b if x%2==0);bo=sorted(x for x in b if x%2)\nprint((sum(abs(x-y) for x,y in zip(ae,be))+sum(abs(x-y) for x,y in zip(ao,bo)))//4)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();List<Integer>ae=new ArrayList<>(),ao=new ArrayList<>(),be=new ArrayList<>(),bo=new ArrayList<>();for(int i=0;i<n;i++){int x=sc.nextInt();if(x%2==0)ae.add(x);else ao.add(x);}sc.nextInt();for(int i=0;i<n;i++){int x=sc.nextInt();if(x%2==0)be.add(x);else bo.add(x);}Collections.sort(ae);Collections.sort(ao);Collections.sort(be);Collections.sort(bo);long d=0;for(int i=0;i<ae.size();i++)d+=Math.abs(ae.get(i)-be.get(i));for(int i=0;i<ao.size();i++)d+=Math.abs(ao.get(i)-bo.get(i));System.out.println(d/4);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>ae,ao,be,bo;for(int i=0;i<n;i++){int x;cin>>x;(x%2?ao:ae).push_back(x);}cin>>n;for(int i=0;i<n;i++){int x;cin>>x;(x%2?bo:be).push_back(x);}sort(ae.begin(),ae.end());sort(ao.begin(),ao.end());sort(be.begin(),be.end());sort(bo.begin(),bo.end());long long d=0;for(size_t i=0;i<ae.size();i++)d+=abs(ae[i]-be[i]);for(size_t i=0;i<ao.size();i++)d+=abs(ao[i]-bo[i]);cout<<d/4<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint ae[100005],ao[100005],be[100005],bo[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,en=0,on=0,ben=0,bon=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x%2)ao[on++]=x;else ae[en++]=x;}scanf("%d",&n);for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x%2)bo[bon++]=x;else be[ben++]=x;}qsort(ae,en,sizeof(int),cmp);qsort(ao,on,sizeof(int),cmp);qsort(be,ben,sizeof(int),cmp);qsort(bo,bon,sizeof(int),cmp);long long d=0;for(int i=0;i<en;i++)d+=abs(ae[i]-be[i]);for(int i=0;i<on;i++)d+=abs(ao[i]-bo[i]);printf("%lld\\n",d/4);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-operations-to-make-arrays-similar', title: 'Minimum Number of Operations to Make Arrays Similar',
    description: 'In one operation, add 2 to nums[i] and subtract 2 from nums[j]. Return minimum operations to make nums have the same multiset as target.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: n. Line 4: target.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5\n1 <= nums[i], target[i] <= 10^6',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('//4', '//2'),
      java: rs.java.replace('d/4', 'd/2'),
      cpp: rs.cpp.replace('d/4', 'd/2'),
      c: rs.c.replace('d/4', 'd/2'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['2 operations transform [8,12,6] into [10,14,2].', '1 operation transforms [1,2,5] into [3,4,1].'],
  }));
}

// 8. minimum-number-of-operations-to-move-all-balls-to-each-box
{
  const solve = (s) => {
    const n = s.length, ans = Array(n).fill(0);
    let cnt = 0, ops = 0;
    for (let i = 0; i < n; i++) { ans[i] += ops; if (s[i] === '1') cnt++; ops += cnt; }
    cnt = 0; ops = 0;
    for (let i = n - 1; i >= 0; i--) { ans[i] += ops; if (s[i] === '1') cnt++; ops += cnt; }
    return ans.join(' ');
  };
  const cases = ['110', '001011', '0', '1'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(2)).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);ans=[0]*n;c=o=0\nfor i in range(n):ans[i]+=o;c+=(s[i]=='1');o+=c\nc=o=0\nfor i in range(n-1,-1,-1):ans[i]+=o;c+=(s[i]=='1');o+=c\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length();int[]ans=new int[n];for(int i=0,c=0,o=0;i<n;i++){ans[i]+=o;if(s.charAt(i)=='1')c++;o+=c;}for(int i=n-1,c=0,o=0;i>=0;i--){ans[i]+=o;if(s.charAt(i)=='1')c++;o+=c;}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int n=s.size();vector<int>ans(n,0);for(int i=0,c=0,o=0;i<n;i++){ans[i]+=o;if(s[i]=='1')c++;o+=c;}for(int i=n-1,c=0,o=0;i>=0;i--){ans[i]+=o;if(s[i]=='1')c++;o+=c;}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[2005];int ans[2005];\nint main(void){if(scanf("%2000s",s)!=1)return 0;int n=strlen(s);for(int i=0,c=0,o=0;i<n;i++){ans[i]+=o;if(s[i]=='1')c++;o+=c;}for(int i=n-1,c=0,o=0;i>=0;i--){ans[i]+=o;if(s[i]=='1')c++;o+=c;}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-operations-to-move-all-balls-to-each-box', title: 'Minimum Number of Operations to Move All Balls to Each Box',
    description: 'For each box i, return the minimum moves to bring all balls ("1"s) to box i.',
    inputFormat: 'Binary string boxes.', outputFormat: 'n space-separated integers.', constraints: '1 <= boxes.length <= 2000',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for i in range(n-1,-1,-1):ans[i]+=o;c+=(s[i]==\'1\');o+=c', ''),
      java: rs.java.replace('for(int i=n-1,c=0,o=0;i>=0;i--){ans[i]+=o;if(s.charAt(i)==\'1\')c++;o+=c;}', ''),
      cpp: rs.cpp.replace("for(int i=n-1,c=0,o=0;i>=0;i--){ans[i]+=o;if(s[i]=='1')c++;o+=c;}", ''),
      c: rs.c.replace("for(int i=n-1,c=0,o=0;i>=0;i--){ans[i]+=o;if(s[i]=='1')c++;o+=c;}", ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['1 1 3 moves for "110".', '11 8 5 4 3 4 moves for "001011".'],
  }));
}

// 9. minimum-number-of-people-to-teach
{
  const solve = (n, langs, frs) => {
    const sets = langs.map(l => new Set(l));
    const need = new Set();
    for (const [u, v] of frs) {
      let ok = false;
      for (const l of sets[u - 1]) if (sets[v - 1].has(l)) { ok = true; break; }
      if (!ok) { need.add(u - 1); need.add(v - 1); }
    }
    if (need.size === 0) return '0';
    let mx = 0;
    for (let lang = 1; lang <= n; lang++) {
      let cnt = 0;
      for (const u of need) if (sets[u].has(lang)) cnt++;
      if (cnt > mx) mx = cnt;
    }
    return String(need.size - mx);
  };
  const cases = [
    [2, [[1], [2], [1, 2]], [[1, 2], [1, 3], [2, 3]]],
    [3, [[2], [1, 3], [1, 2], [3]], [[1, 4], [1, 2], [3, 4], [2, 3]]],
  ];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(4), m = 3 + rnd(6);
    const langs = Array.from({ length: m }, () => {
      const s = new Set();
      for (let k = 0; k < 1 + rnd(2); k++) s.add(1 + rnd(n));
      return [...s];
    });
    const frs = [];
    for (let u = 1; u <= m; u++) for (let v = u + 1; v <= m; v++) if (rnd(3) === 0) frs.push([u, v]);
    if (!frs.length) frs.push([1, 2]);
    cases.push([n, langs, frs]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn,m=d[0],d[1];idx=2;ls=[]\nfor _ in range(m):k=d[idx];ls.append(set(d[idx+1:idx+1+k]));idx+=1+k\nf=d[idx];idx+=2;need=set()\nfor _ in range(f):\n    u,v=d[idx]-1,d[idx+1]-1;idx+=2\n    if not (ls[u]&ls[v]):need.add(u);need.add(v)\nif not need:print(0);sys.exit(0)\nprint(len(need)-max(sum(1 for u in need if L in ls[u]) for L in range(1,n+1)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();List<Set<Integer>>ls=new ArrayList<>();for(int i=0;i<m;i++){int k=sc.nextInt();Set<Integer>s=new HashSet<>();for(int j=0;j<k;j++)s.add(sc.nextInt());ls.add(s);}int f=sc.nextInt();sc.nextInt();Set<Integer>need=new HashSet<>();for(int i=0;i<f;i++){int u=sc.nextInt()-1,v=sc.nextInt()-1;boolean ok=false;for(int l:ls.get(u))if(ls.get(v).contains(l)){ok=true;break;}if(!ok){need.add(u);need.add(v);}}if(need.isEmpty()){System.out.println(0);return;}int mx=0;for(int l=1;l<=n;l++){int c=0;for(int u:need)if(ls.get(u).contains(l))c++;if(c>mx)mx=c;}System.out.println(need.size()-mx);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <set>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n>>m))return 0;vector<vector<int>>has(m,vector<int>(n+1,0));for(int i=0;i<m;i++){int k;cin>>k;for(int j=0;j<k;j++){int x;cin>>x;has[i][x]=1;}}int f,c;cin>>f>>c;vector<int>need(m,0);for(int i=0;i<f;i++){int u,v;cin>>u>>v;u--;v--;bool ok=0;for(int l=1;l<=n;l++)if(has[u][l]&&has[v][l]){ok=1;break;}if(!ok){need[u]=1;need[v]=1;}}int tot=0,mx=0;for(int u=0;u<m;u++)tot+=need[u];for(int l=1;l<=n;l++){int cnt=0;for(int u=0;u<m;u++)if(need[u]&&has[u][l])cnt++;mx=max(mx,cnt);}cout<<tot-mx<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint has[505][505],need[505];\nint main(void){int n,m,f,c;if(scanf("%d%d",&n,&m)!=2)return 0;for(int i=0;i<m;i++){int k;scanf("%d",&k);for(int j=0;j<k;j++){int x;scanf("%d",&x);has[i][x]=1;}}scanf("%d%d",&f,&c);for(int i=0;i<f;i++){int u,v,ok=0;scanf("%d%d",&u,&v);u--;v--;for(int l=1;l<=n;l++)if(has[u][l]&&has[v][l]){ok=1;break;}if(!ok){need[u]=1;need[v]=1;}}int tot=0,mx=0;for(int u=0;u<m;u++)tot+=need[u];for(int l=1;l<=n;l++){int cnt=0;for(int u=0;u<m;u++)if(need[u]&&has[u][l])cnt++;if(cnt>mx)mx=cnt;}printf("%d\\n",tot-mx);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-people-to-teach', title: 'Minimum Number of People to Teach',
    description: 'Choose one language to teach to the minimum number of users so every pair of friends shares a language.',
    inputFormat: 'Line 1: n. Line 2: m. Next m lines: k followed by k language IDs. Next line: f 2. Next f lines: u v.', outputFormat: 'Single integer.', constraints: '2 <= n <= 500\n1 <= m, friendships.length <= 500',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(need)-', ''),
      java: rs.java.replace('need.size()-mx', 'mx'),
      cpp: rs.cpp.replace('tot-mx', 'mx'),
      c: rs.c.replace('tot-mx', 'mx'),
    },
    pairs: cases, makeCase: ([n, ls, frs]) => ({ input: `${n}\n${ls.length}\n${ls.map(l => `${l.length} ${l.join(' ')}`).join('\n')}\n${frs.length} 2\n${frs.map(e => e.join(' ')).join('\n')}\n`, output: solve(n, ls, frs) }),
    explanations: ['Teach 1 person -> 1.', 'Teach language 1 to 2 people -> 2.'],
  }));
}

// 10. minimum-number-of-pushes-to-type-word-i
{
  const solve = (s) => {
    const n = s.length;
    let ans = 0;
    for (let i = 0; i < n; i++) ans += Math.floor(i / 8) + 1;
    return String(ans);
  };
  const cases = ['abcde', 'xycdefghij', 'a', 'abcdefghijklmnopqrstuvwxyz'];
  for (let i = 0; i < 16; i++) {
    const len = 1 + rnd(26);
    cases.push('abcdefghijklmnopqrstuvwxyz'.slice(0, len));
  }
  const rs = {
    python: `import sys\nn=len(sys.stdin.read().strip())\nprint(sum(i//8+1 for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.next().length(),ans=0;for(int i=0;i<n;i++)ans+=i/8+1;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int ans=0;for(size_t i=0;i<s.size();i++)ans+=i/8+1;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[32];if(scanf("%30s",s)!=1)return 0;int n=strlen(s),ans=0;for(int i=0;i<n;i++)ans+=i/8+1;printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-pushes-to-type-word-i', title: 'Minimum Number of Pushes to Type Word I',
    description: 'Map distinct letters of word onto 8 keypad keys (2..9) to minimize total key pushes.',
    inputFormat: 'String word of distinct lowercase letters.', outputFormat: 'Single integer.', constraints: '1 <= word.length <= 26',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i//8+1', 'i//9+1'),
      java: rs.java.replace('i/8+1', 'i/9+1'),
      cpp: rs.cpp.replace('i/8+1', 'i/9+1'),
      c: rs.c.replace('i/8+1', 'i/9+1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['5 distinct letters -> 5 pushes.', '8 at 1 push + 2 at 2 pushes = 12.'],
  }));
}

// 11. minimum-number-of-pushes-to-type-word-ii
{
  const solve = (s) => {
    const cnt = Array(26).fill(0);
    for (const c of s) cnt[c.charCodeAt(0) - 97]++;
    cnt.sort((a, b) => b - a);
    let ans = 0;
    for (let i = 0; i < 26; i++) ans += cnt[i] * (Math.floor(i / 8) + 1);
    return String(ans);
  };
  const cases = ['abcde', 'xyzxyzxyzxyz', 'aabbccddeeffgghhiiiiii'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 5 + rnd(30) }, () => String.fromCharCode(97 + rnd(26))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();cnt=sorted((s.count(chr(97+i)) for i in range(26)),reverse=True)\nprint(sum(c*(i//8+1) for i,c in enumerate(cnt)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();Integer[]cnt=new Integer[26];Arrays.fill(cnt,0);for(int i=0;i<s.length();i++)cnt[s.charAt(i)-'a']++;Arrays.sort(cnt,Collections.reverseOrder());int ans=0;for(int i=0;i<26;i++)ans+=cnt[i]*(i/8+1);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int cnt[26]={0};for(char c:s)cnt[c-'a']++;sort(cnt,cnt+26,greater<int>());int ans=0;for(int i=0;i<26;i++)ans+=cnt[i]*(i/8+1);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nchar s[100005];\nint cmp(const void*a,const void*b){return *(int*)b-*(int*)a;}\nint main(void){if(scanf("%100000s",s)!=1)return 0;int cnt[26]={0};for(int i=0;s[i];i++)cnt[s[i]-'a']++;qsort(cnt,26,sizeof(int),cmp);int ans=0;for(int i=0;i<26;i++)ans+=cnt[i]*(i/8+1);printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-pushes-to-type-word-ii', title: 'Minimum Number of Pushes to Type Word II',
    description: 'Map letters onto 8 keypad keys (2..9) to minimize total key pushes to type word.',
    inputFormat: 'Lowercase string word.', outputFormat: 'Single integer.', constraints: '1 <= word.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i//8+1', 'i//9+1'),
      java: rs.java.replace('i/8+1', 'i/9+1'),
      cpp: rs.cpp.replace('i/8+1', 'i/9+1'),
      c: rs.c.replace('i/8+1', 'i/9+1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['5 pushes for "abcde".', '3 distinct letters -> 12 pushes.'],
  }));
}

// 12. minimum-number-of-swaps-to-make-the-binary-string-alternating
{
  const solve = (s) => {
    let c0 = 0, c1 = 0;
    for (const c of s) if (c === '0') c0++; else c1++;
    if (Math.abs(c0 - c1) > 1) return '-1';
    const cost = (start) => {
      let mis = 0;
      for (let i = 0; i < s.length; i++) if (Number(s[i]) !== ((i + start) & 1)) mis++;
      return mis / 2;
    };
    if (c0 > c1) return String(cost(0));
    if (c1 > c0) return String(cost(1));
    return String(Math.min(cost(0), cost(1)));
  };
  const cases = ['111000', '010', '1110', '0011'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(2)).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();c0=s.count('0');c1=len(s)-c0\nif abs(c0-c1)>1:print(-1);sys.exit(0)\nf=lambda st:sum(int(c)!=((i+st)&1) for i,c in enumerate(s))//2\nprint(f(0) if c0>c1 else f(1) if c1>c0 else min(f(0),f(1)))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int cost(String s,int st){int m=0;for(int i=0;i<s.length();i++)if(s.charAt(i)-'0'!=((i+st)&1))m++;return m/2;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int c0=0,c1=0;for(int i=0;i<s.length();i++)if(s.charAt(i)=='0')c0++;else c1++;if(Math.abs(c0-c1)>1){System.out.println(-1);return;}System.out.println(c0>c1?cost(s,0):c1>c0?cost(s,1):Math.min(cost(s,0),cost(s,1)));}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint cost(const string&s,int st){int m=0;for(size_t i=0;i<s.size();i++)if(s[i]-'0'!=((i+st)&1))m++;return m/2;}\nint main(){string s;if(!(cin>>s))return 0;int c0=0,c1=0;for(char c:s)if(c=='0')c0++;else c1++;if(abs(c0-c1)>1){cout<<-1<<"\\n";return 0;}cout<<(c0>c1?cost(s,0):c1>c0?cost(s,1):min(cost(s,0),cost(s,1)))<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nchar s[1005];\nint cost(int st){int m=0;for(int i=0;s[i];i++)if(s[i]-'0'!=((i+st)&1))m++;return m/2;}\nint main(void){if(scanf("%1000s",s)!=1)return 0;int c0=0,c1=0;for(int i=0;s[i];i++)if(s[i]=='0')c0++;else c1++;if(abs(c0-c1)>1){puts("-1");return 0;}int a=cost(0),b=cost(1);printf("%d\\n",c0>c1?a:c1>c0?b:(a<b?a:b));return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-swaps-to-make-the-binary-string-alternating', title: 'Minimum Number of Swaps to Make the Binary String Alternating',
    description: 'Return the minimum swaps of two characters to make binary string s alternating, or -1.',
    inputFormat: 'Binary string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('//2', ''),
      java: rs.java.replace('m/2', 'm'),
      cpp: rs.cpp.replace('m/2', 'm'),
      c: rs.c.replace('m/2', 'm'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['1 swap turns "111000" into "101010".', 'Already alternating -> 0.'],
  }));
}

// 13. minimum-number-of-swaps-to-make-the-string-balanced
{
  const solve = (s) => {
    let bal = 0, mn = 0;
    for (const c of s) { bal += c === '[' ? 1 : -1; if (bal < mn) mn = bal; }
    return String(Math.ceil(-mn / 2));
  };
  const cases = ['][][', ']]][[[', '[]', ']]][][[['];
  for (let i = 0; i < 16; i++) {
    const k = 1 + rnd(8);
    const arr = [...Array(k).fill('['), ...Array(k).fill(']')];
    for (let j = arr.length - 1; j > 0; j--) { const x = rnd(j + 1); [arr[j], arr[x]] = [arr[x], arr[j]]; }
    cases.push(arr.join(''));
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();b=mn=0\nfor c in s:b+=1 if c=='[' else -1;mn=min(mn,b)\nprint((-mn+1)//2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int b=0,mn=0;for(int i=0;i<s.length();i++){b+=s.charAt(i)=='['?1:-1;if(b<mn)mn=b;}System.out.println((-mn+1)/2);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int b=0,mn=0;for(char c:s){b+=(c=='['?1:-1);mn=min(mn,b);}cout<<(-mn+1)/2<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[1000005];\nint main(void){if(scanf("%1000000s",s)!=1)return 0;int b=0,mn=0;for(int i=0;s[i];i++){b+=(s[i]=='['?1:-1);if(b<mn)mn=b;}printf("%d\\n",(-mn+1)/2);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-number-of-swaps-to-make-the-string-balanced', title: 'Minimum Number of Swaps to Make the String Balanced',
    description: 'Return the minimum number of swaps to make an even-length bracket string balanced.',
    inputFormat: 'Bracket string s.', outputFormat: 'Single integer.', constraints: '2 <= s.length <= 10^6',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(-mn+1)//2', '-mn//2'),
      java: rs.java.replace('(-mn+1)/2', '-mn/2'),
      cpp: rs.cpp.replace('(-mn+1)/2', '-mn/2'),
      c: rs.c.replace('(-mn+1)/2', '-mn/2'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Swap indices 0 and 3 -> 1 swap.', '2 swaps balance "]]][[[".'],
  }));
}

// 14. minimum-numbers-of-function-calls-to-make-target-array
{
  const solve = (a) => {
    let ones = 0, maxBits = 0;
    for (let x of a) {
      let b = 0;
      while (x > 0) { if (x & 1) ones++; x >>= 1; if (x > 0) b++; }
      if (b > maxBits) maxBits = b;
    }
    return String(ones + maxBits);
  };
  const cases = [[1, 5], [2, 2], [4, 2, 5], [0]];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 1 + rnd(10) }, () => rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];ones=sum(x.bit_count() for x in a);mx=max(a)\nprint(ones+(mx.bit_length()-1 if mx else 0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),ones=0,mx=0;for(int i=0;i<n;i++){int x=sc.nextInt();ones+=Integer.bitCount(x);if(x>mx)mx=x;}int mb=0;while(mx>1){mx>>=1;mb++;}System.out.println(ones+mb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,ones=0,mx=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(x>mx)mx=x;while(x){ones+=x&1;x>>=1;}}int mb=0;while(mx>1){mx>>=1;mb++;}cout<<ones+mb<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,ones=0,mx=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x>mx)mx=x;while(x){ones+=x&1;x>>=1;}}int mb=0;while(mx>1){mx>>=1;mb++;}printf("%d\\n",ones+mb);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-numbers-of-function-calls-to-make-target-array', title: 'Minimum Numbers of Function Calls to Make Target Array',
    description: 'Starting from all zeros, you may increment one element or double all elements. Return the minimum operations to form nums.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['bit-counting'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('mx.bit_length()-1', 'mx.bit_length()'),
      java: rs.java.replace('mx>1', 'mx>0'),
      cpp: rs.cpp.replace('mx>1', 'mx>0'),
      c: rs.c.replace('mx>1', 'mx>0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 increments + 2 doublings = 5.', '2 increments + 1 doubling = 3.'],
  }));
}

// 15. minimum-obstacle-removal-to-reach-corner
{
  const solve = (g) => {
    const m = g.length, n = g[0].length;
    const dist = Array.from({ length: m }, () => Array(n).fill(1e9));
    dist[0][0] = 0;
    const dq = [[0, 0]];
    const ds = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (dq.length) {
      const [r, c] = dq.shift();
      for (const [dr, dc] of ds) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
          const nd = dist[r][c] + g[nr][nc];
          if (nd < dist[nr][nc]) {
            dist[nr][nc] = nd;
            if (g[nr][nc] === 0) dq.unshift([nr, nc]); else dq.push([nr, nc]);
          }
        }
      }
    }
    return String(dist[m - 1][n - 1]);
  };
  const cases = [[[0, 1, 1], [1, 1, 0], [1, 1, 0]], [[0, 1, 0, 0, 0], [0, 1, 0, 1, 0], [0, 0, 0, 1, 0]]];
  for (let i = 0; i < 18; i++) {
    const m = 2 + rnd(5), n = 2 + rnd(5);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(2)));
    g[0][0] = 0; g[m - 1][n - 1] = 0;
    cases.push(g);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)]\ndist=[[10**9]*n for _ in range(m)];dist[0][0]=0;dq=deque([(0,0)])\nwhile dq:\n    r,c=dq.popleft()\n    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc=r+dr,c+dc\n        if 0<=nr<m and 0<=nc<n:\n            nd=dist[r][c]+g[nr][nc]\n            if nd<dist[nr][nc]:\n                dist[nr][nc]=nd\n                if g[nr][nc]==0:dq.appendleft((nr,nc))\n                else:dq.append((nr,nc))\nprint(dist[m-1][n-1])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n],dist=new int[m][n];for(int i=0;i<m;i++){Arrays.fill(dist[i],1000000000);for(int j=0;j<n;j++)g[i][j]=sc.nextInt();}dist[0][0]=0;ArrayDeque<int[]>dq=new ArrayDeque<>();dq.add(new int[]{0,0});int[][]ds={{1,0},{-1,0},{0,1},{0,-1}};while(!dq.isEmpty()){int[]u=dq.pollFirst();int r=u[0],c=u[1];for(int[]d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n){int nd=dist[r][c]+g[nr][nc];if(nd<dist[nr][nc]){dist[nr][nc]=nd;if(g[nr][nc]==0)dq.addFirst(new int[]{nr,nc});else dq.addLast(new int[]{nr,nc});}}}}System.out.println(dist[m-1][n-1]);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <deque>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n)),dist(m,vector<int>(n,1e9));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];dist[0][0]=0;deque<pair<int,int>>dq;dq.push_back({0,0});int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(!dq.empty()){auto[r,c]=dq.front();dq.pop_front();for(auto&d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n){int nd=dist[r][c]+g[nr][nc];if(nd<dist[nr][nc]){dist[nr][nc]=nd;if(g[nr][nc]==0)dq.push_front({nr,nc});else dq.push_back({nr,nc});}}}}cout<<dist[m-1][n-1]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;int sz=m*n;int*g=(int*)malloc(sz*4),*dist=(int*)malloc(sz*4),*dq=(int*)malloc((2*sz+10)*4);for(int i=0;i<sz;i++){scanf("%d",g+i);dist[i]=1000000000;}dist[0]=0;int h=sz,t=sz;dq[t++]=0;int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(h<t){int u=dq[h++],r=u/n,c=u%n;for(int k=0;k<4;k++){int nr=r+ds[k][0],nc=c+ds[k][1];if(nr>=0&&nr<m&&nc>=0&&nc<n){int v=nr*n+nc,nd=dist[u]+g[v];if(nd<dist[v]){dist[v]=nd;if(g[v]==0)dq[--h]=v;else dq[t++]=v;}}}}printf("%d\\n",dist[sz-1]);free(g);free(dist);free(dq);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-obstacle-removal-to-reach-corner', title: 'Minimum Obstacle Removal to Reach Corner',
    description: 'Return the minimum number of obstacles (1s) to remove to travel from (0, 0) to (m-1, n-1).',
    inputFormat: 'Line 1: m n. Next m lines: n bits.', outputFormat: 'Single integer.', constraints: '2 <= m * n <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['graph-bfs'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('dist[r][c]+g[nr][nc]', 'dist[r][c]+1'),
      java: rs.java.replace('dist[r][c]+g[nr][nc]', 'dist[r][c]+1'),
      cpp: rs.cpp.replace('dist[r][c]+g[nr][nc]', 'dist[r][c]+1'),
      c: rs.c.replace('dist[u]+g[v]', 'dist[u]+1'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Remove 2 obstacles to reach (2,2).', '0 obstacles need to be removed.'],
  }));
}

// 16. minimum-operations-to-halve-array-sum
{
  const solve = (nums) => {
    const a = nums.map(Number);
    const target = a.reduce((s, x) => s + x, 0) / 2;
    let red = 0, ops = 0;
    while (red < target) {
      a.sort((x, y) => y - x);
      const half = a[0] / 2;
      red += half;
      a[0] = half;
      ops++;
    }
    return String(ops);
  };
  const cases = [[5, 19, 8, 1], [3, 8, 20], [10]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(10) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nh=[-float(x) for x in d[1:1+d[0]]];tgt=-sum(h)/2.0;heapq.heapify(h);red=0.0;ops=0\nwhile red<tgt:v=-heapq.heappop(h)/2.0;red+=v;heapq.heappush(h,-v);ops+=1\nprint(ops)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();PriorityQueue<Double>pq=new PriorityQueue<>(Collections.reverseOrder());double tot=0;for(int i=0;i<n;i++){double x=sc.nextDouble();tot+=x;pq.add(x);}double red=0,tgt=tot/2.0;int ops=0;while(red<tgt){double v=pq.poll()/2.0;red+=v;pq.add(v);ops++;}System.out.println(ops);}}\n`,
    cpp: `#include <iostream>\n#include <queue>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;priority_queue<double>pq;double tot=0;for(int i=0;i<n;i++){double x;cin>>x;tot+=x;pq.push(x);}double red=0,tgt=tot/2.0;int ops=0;while(red<tgt){double v=pq.top()/2.0;pq.pop();red+=v;pq.push(v);ops++;}cout<<ops<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\ndouble hp[100005];int hsz;\nvoid push(double v){int i=hsz++;hp[i]=v;while(i>0){int p=(i-1)/2;if(hp[p]>=hp[i])break;double t=hp[p];hp[p]=hp[i];hp[i]=t;i=p;}}\ndouble pop(void){double r=hp[0];hp[0]=hp[--hsz];int i=0;while(1){int l=2*i+1,ri=2*i+2,m=i;if(l<hsz&&hp[l]>hp[m])m=l;if(ri<hsz&&hp[ri]>hp[m])m=ri;if(m==i)break;double t=hp[m];hp[m]=hp[i];hp[i]=t;i=m;}return r;}\nint main(void){int n;double tot=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){double x;scanf("%lf",&x);tot+=x;push(x);}double red=0,tgt=tot/2.0;int ops=0;while(red<tgt){double v=pop()/2.0;red+=v;push(v);ops++;}printf("%d\\n",ops);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-operations-to-halve-array-sum', title: 'Minimum Operations to Halve Array Sum',
    description: 'In each operation, halve any element. Return the minimum operations to reduce the array sum by at least half.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^7',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('red+=v', 'red+=v/2'),
      java: rs.java.replace('red+=v;', 'red+=v/2;'),
      cpp: rs.cpp.replace('red+=v;', 'red+=v/2;'),
      c: rs.c.replace('red+=v;', 'red+=v/2;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 halving operations reduce sum 33 by >= 16.5.', '3 operations reduce sum 31 by >= 15.5.'],
  }));
}

// 17. minimum-operations-to-make-a-special-number
{
  const solve = (s) => {
    const n = s.length;
    let ans = s.includes('0') ? n - 1 : n;
    for (const suf of ['00', '25', '50', '75']) {
      let j = n - 1;
      while (j >= 0 && s[j] !== suf[1]) j--;
      j--;
      while (j >= 0 && s[j] !== suf[0]) j--;
      if (j >= 0) ans = Math.min(ans, n - j - 2);
    }
    return String(ans);
  };
  const cases = ['2245047', '2908305', '10', '25', '5'];
  for (let i = 0; i < 15; i++) cases.push(String(1 + rnd(9)) + Array.from({ length: 1 + rnd(8) }, () => rnd(10)).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=len(s);ans=n-1 if '0' in s else n\nfor a,b in ('00','25','50','75'):\n    j=s.rfind(b)\n    if j!=-1:\n        i=s.rfind(a,0,j)\n        if i!=-1:ans=min(ans,n-i-2)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length(),ans=s.indexOf('0')>=0?n-1:n;for(String suf:new String[]{"00","25","50","75"}){int j=s.lastIndexOf(suf.charAt(1));if(j>0){int i=s.lastIndexOf(suf.charAt(0),j-1);if(i>=0)ans=Math.min(ans,n-i-2);}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int n=s.size(),ans=(s.find('0')!=string::npos?n-1:n);for(string suf:{"00","25","50","75"}){int j=n-1;while(j>=0&&s[j]!=suf[1])j--;j--;while(j>=0&&s[j]!=suf[0])j--;if(j>=0)ans=min(ans,n-j-2);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[105];if(scanf("%100s",s)!=1)return 0;int n=strlen(s),ans=strchr(s,'0')?n-1:n;const char*sufs[4]={"00","25","50","75"};for(int k=0;k<4;k++){int j=n-1;while(j>=0&&s[j]!=sufs[k][1])j--;j--;while(j>=0&&s[j]!=sufs[k][0])j--;if(j>=0&&n-j-2<ans)ans=n-j-2;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch15F.push(buildIntSpec({
    slug: 'minimum-operations-to-make-a-special-number', title: 'Minimum Operations to Make a Special Number',
    description: 'Delete the minimum digits from num so the resulting number (or 0) is divisible by 25.',
    inputFormat: 'Digit string num.', outputFormat: 'Single integer.', constraints: '1 <= num.length <= 100',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("n-1 if '0' in s else n", 'n'),
      java: rs.java.replace("s.indexOf('0')>=0?n-1:n", 'n'),
      cpp: rs.cpp.replace("(s.find('0')!=string::npos?n-1:n)", 'n'),
      c: rs.c.replace("strchr(s,'0')?n-1:n", 'n'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Delete 2 digits to form "22450".', 'Delete 3 digits to form "290800".'],
  }));
}

module.exports = { intermediateLegacyRepairBatch15F };
