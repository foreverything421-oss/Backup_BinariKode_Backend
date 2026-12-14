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
  primaryTopicId, subtopicId, patternIds = ['sorting-decisions'],
  difficultyScore = 4, estimatedTimeMinutes = 20,
  usage = ['core-learning', 'adaptive-practice', 'revision'],
  pool = 'public_practice',
  referenceSolutions, extraWrongSolutions = {}, pairs, makeCase, explanations,
  hints = ['Read the input format carefully and check boundary cases.', 'Watch 64-bit integer overflow and modulo arithmetic.'],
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
    originReference: `batches/beginnerLegacyRepairBatch13F.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:beginnerLegacyRepairBatch13F.v1.js#${slug}`,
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

let seed = 13062026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const beginnerLegacyRepairBatch13F = [];

// 1. color-the-triangle-red
{
  const solve = (n) => {
    const res = [[1, 1]];
    for (let i = n; i >= 2; i -= 4) {
      for (let j = 1; j <= 2 * i - 1; j += 2) res.push([i, j]);
      if (i - 1 >= 2) res.push([i - 1, 2]);
      if (i - 2 >= 2) for (let j = 3; j <= 2 * (i - 2) - 1; j += 2) res.push([i - 2, j]);
      if (i - 3 >= 2) res.push([i - 3, 1]);
    }
    res.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return res.map(x => x.join(' ')).join('\n');
  };
  const cases = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());res=[(1,1)]\ni=n\nwhile i>=2:\n    for j in range(1,2*i,2):res.append((i,j))\n    if i-1>=2:res.append((i-1,2))\n    if i-2>=2:\n        for j in range(3,2*(i-2),2):res.append((i-2,j))\n    if i-3>=2:res.append((i-3,1))\n    i-=4\nres.sort()\nprint('\\n'.join(f"{r} {c}" for r,c in res))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();List<int[]>res=new ArrayList<>();res.add(new int[]{1,1});for(int i=n;i>=2;i-=4){for(int j=1;j<=2*i-1;j+=2)res.add(new int[]{i,j});if(i-1>=2)res.add(new int[]{i-1,2});if(i-2>=2)for(int j=3;j<=2*(i-2)-1;j+=2)res.add(new int[]{i-2,j});if(i-3>=2)res.add(new int[]{i-3,1});}res.sort((a,b)->a[0]!=b[0]?a[0]-b[0]:a[1]-b[1]);StringBuilder sb=new StringBuilder();for(int[]p:res)sb.append(p[0]).append(' ').append(p[1]).append('\\n');System.out.print(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<pair<int,int>>res={{1,1}};for(int i=n;i>=2;i-=4){for(int j=1;j<=2*i-1;j+=2)res.push_back({i,j});if(i-1>=2)res.push_back({i-1,2});if(i-2>=2)for(int j=3;j<=2*(i-2)-1;j+=2)res.push_back({i-2,j});if(i-3>=2)res.push_back({i-3,1});}sort(res.begin(),res.end());for(auto&p:res)cout<<p.first<<' '<<p.second<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int r,c;}P;\nP res[1000005];int rn;\nint cmp(const void*a,const void*b){const P*x=a,*y=b;return x->r!=y->r?x->r-y->r:x->c-y->c;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;res[rn++]=(P){1,1};for(int i=n;i>=2;i-=4){for(int j=1;j<=2*i-1;j+=2)res[rn++]=(P){i,j};if(i-1>=2)res[rn++]=(P){i-1,2};if(i-2>=2)for(int j=3;j<=2*(i-2)-1;j+=2)res[rn++]=(P){i-2,j};if(i-3>=2)res[rn++]=(P){i-3,1};}qsort(res,rn,sizeof(P),cmp);for(int i=0;i<rn;i++)printf("%d %d\\n",res[i].r,res[i].c);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'color-the-triangle-red', title: 'Color the Triangle Red',
    description: 'Find the canonical minimum set of initially red triangles (sorted by row, col) so that repeated neighbor coloring turns the entire n-row triangle red.',
    inputFormat: 'Single integer n.', outputFormat: 'Pairs "r c", one per line.', constraints: '1 <= n <= 1000',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i-=4', 'i-=3'),
      java: rs.java.replace('i-=4', 'i-=3'),
      cpp: rs.cpp.replace('i-=4', 'i-=3'),
      c: rs.c.replace('i-=4', 'i-=3'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['n=1 needs only (1,1).', 'n=2 needs (1,1), (2,1), (2,3).'],
  }));
}

// 2. count-substrings-with-only-one-distinct-letter
{
  const solve = (s) => {
    let ans = 0, cur = 0;
    for (let i = 0; i < s.length; i++) {
      cur = (i > 0 && s[i] === s[i - 1]) ? cur + 1 : 1;
      ans += cur;
    }
    return String(ans);
  };
  const cases = ['aaaba', 'aaaaaaaaaa', 'a', 'abc'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => String.fromCharCode(97 + rnd(4))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();ans=cur=0\nfor i,c in enumerate(s):cur=cur+1 if i and c==s[i-1] else 1;ans+=cur\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int ans=0,cur=0;for(int i=0;i<s.length();i++){cur=(i>0&&s.charAt(i)==s.charAt(i-1))?cur+1:1;ans+=cur;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int ans=0,cur=0;for(size_t i=0;i<s.size();i++){cur=(i&&s[i]==s[i-1])?cur+1:1;ans+=cur;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){char s[1005];if(scanf("%1000s",s)!=1)return 0;int ans=0,cur=0;for(int i=0;s[i];i++){cur=(i&&s[i]==s[i-1])?cur+1:1;ans+=cur;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-substrings-with-only-one-distinct-letter', title: 'Count Substrings with Only One Distinct Letter',
    description: 'Count substrings that have only one distinct letter.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur+1', '1'),
      java: rs.java.replace('cur+1', '1'),
      cpp: rs.cpp.replace('cur+1', '1'),
      c: rs.c.replace('cur+1', '1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"aaaba" has 8 such substrings.', '"aaaaaaaaaa" has 55.'],
  }));
}

// 3. count-symmetric-integers
{
  const solve = (lo, hi) => {
    let ans = 0;
    for (let x = lo; x <= hi; x++) {
      const s = String(x);
      if (s.length % 2 === 1) continue;
      let d = 0;
      for (let i = 0; i < s.length / 2; i++) d += Number(s[i]) - Number(s[s.length - 1 - i]);
      if (d === 0) ans++;
    }
    return String(ans);
  };
  const cases = [[1, 100], [1200, 1230], [10, 99], [1, 10000]];
  for (let i = 0; i < 16; i++) { const l = 1 + rnd(5000); cases.push([l, l + rnd(3000)]); }
  const rs = {
    python: `import sys\nlo,hi=map(int,sys.stdin.read().split());ans=0\nfor x in range(lo,hi+1):\n    s=str(x);n=len(s)\n    if n%2==0 and sum(map(int,s[:n//2]))==sum(map(int,s[n//2:])):ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int lo=sc.nextInt(),hi=sc.nextInt(),ans=0;for(int x=lo;x<=hi;x++){String s=String.valueOf(x);int n=s.length();if(n%2==0){int d=0;for(int i=0;i<n/2;i++)d+=s.charAt(i)-s.charAt(n-1-i);if(d==0)ans++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){int lo,hi,ans=0;if(!(cin>>lo>>hi))return 0;for(int x=lo;x<=hi;x++){string s=to_string(x);int n=s.size();if(n%2==0){int d=0;for(int i=0;i<n/2;i++)d+=s[i]-s[n-1-i];if(d==0)ans++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){int lo,hi,ans=0;if(scanf("%d%d",&lo,&hi)!=2)return 0;for(int x=lo;x<=hi;x++){char s[12];sprintf(s,"%d",x);int n=strlen(s);if(n%2==0){int d=0;for(int i=0;i<n/2;i++)d+=s[i]-s[n-1-i];if(d==0)ans++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-symmetric-integers', title: 'Count Symmetric Integers',
    description: 'Count integers in [low, high] with an even number of digits where the sum of the first half equals the sum of the second half.',
    inputFormat: 'Line 1: low. Line 2: high.', outputFormat: 'Single integer.', constraints: '1 <= low <= high <= 10^4',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('hi+1', 'hi'),
      java: rs.java.replace('x<=hi', 'x<hi'),
      cpp: rs.cpp.replace('x<=hi', 'x<hi'),
      c: rs.c.replace('x<=hi', 'x<hi'),
    },
    pairs: cases, makeCase: ([l, h]) => ({ input: `${l}\n${h}\n`, output: solve(l, h) }),
    explanations: ['9 symmetric numbers: 11, 22, ..., 99.', '4 symmetric numbers: 1203, 1212, 1221, 1230.'],
  }));
}

// 4. count-tested-devices-after-test-operations
{
  const solve = (a) => {
    let ans = 0;
    for (const x of a) if (x > ans) ans++;
    return String(ans);
  };
  const cases = [[1, 1, 2, 1, 3], [0, 1, 2], [0, 0, 0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nans=0\nfor x in d[1:1+d[0]]:\n    if x>ans:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),ans=0;for(int i=0;i<n;i++)if(sc.nextInt()>ans)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,ans=0,x;if(!(cin>>n))return 0;for(int i=0;i<n;i++){cin>>x;if(x>ans)ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,ans=0,x;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",&x);if(x>ans)ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-tested-devices-after-test-operations', title: 'Count Tested Devices After Test Operations',
    description: 'Simulate testing devices in order; each tested device decrements all subsequent devices\' battery percentages by 1 (clamped at 0).',
    inputFormat: 'Line 1: n. Line 2: batteryPercentages.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100\n0 <= batteryPercentages[i] <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x>ans', 'x>=ans'),
      java: rs.java.replace('sc.nextInt()>ans', 'sc.nextInt()>=ans'),
      cpp: rs.cpp.replace('x>ans', 'x>=ans'),
      c: rs.c.replace('x>ans', 'x>=ans'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 devices tested.', '2 devices tested.'],
  }));
}

// 5. count-the-digits-that-divide-a-number
{
  const solve = (n) => {
    let x = n, ans = 0;
    while (x > 0) { if (n % (x % 10) === 0) ans++; x = Math.floor(x / 10); }
    return String(ans);
  };
  const cases = [7, 121, 1248, 1111, 24];
  for (let i = 0; i < 15; i++) {
    let x = 0;
    for (let j = 0; j < 1 + rnd(6); j++) x = x * 10 + (1 + rnd(9));
    cases.push(x);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();n=int(s)\nprint(sum(1 for c in s if n%int(c)==0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),x=n,ans=0;while(x>0){if(n%(x%10)==0)ans++;x/=10;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;int x=n,ans=0;while(x){if(n%(x%10)==0)ans++;x/=10;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;int x=n,ans=0;while(x){if(n%(x%10)==0)ans++;x/=10;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-the-digits-that-divide-a-number', title: 'Count the Digits That Divide a Number',
    description: 'Count how many digits in num evenly divide num.',
    inputFormat: 'Single integer num (no zero digits).', outputFormat: 'Single integer.', constraints: '1 <= num <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for c in s', 'for c in set(s)'),
      java: rs.java.replace('ans++', 'ans+=2'),
      cpp: rs.cpp.replace('ans++', 'ans+=2'),
      c: rs.c.replace('ans++', 'ans+=2'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['7 divides 7 -> 1.', 'Both 1s divide 121 -> 2.'],
  }));
}

// 6. count-the-number-of-fair-pairs
{
  const solve = (nums, lo, hi) => {
    const a = [...nums].sort((x, y) => x - y);
    const cnt = (lim) => {
      let l = 0, r = a.length - 1, res = 0;
      while (l < r) { if (a[l] + a[r] <= lim) { res += r - l; l++; } else r--; }
      return res;
    };
    return String(cnt(hi) - cnt(lo - 1));
  };
  const cases = [[[0, 1, 7, 4, 4, 5], 3, 6], [[1, 7, 9, 2, 5], 11, 11], [[0, 0, 0], 0, 0]];
  for (let i = 0; i < 17; i++) {
    const l = rnd(21) - 10;
    cases.push([Array.from({ length: 2 + rnd(12) }, () => rnd(21) - 10), l, l + rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);lo,hi=d[1+n],d[2+n]\ndef cnt(lim):\n    l,r,res=0,n-1,0\n    while l<r:\n        if a[l]+a[r]<=lim:res+=r-l;l+=1\n        else:r-=1\n    return res\nprint(cnt(hi)-cnt(lo-1))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static long cnt(int[]a,long lim){int l=0,r=a.length-1;long res=0;while(l<r){if((long)a[l]+a[r]<=lim){res+=r-l;l++;}else r--;}return res;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();long lo=sc.nextLong(),hi=sc.nextLong();Arrays.sort(a);System.out.println(cnt(a,hi)-cnt(a,lo-1));}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nlong long cnt(vector<int>&a,long long lim){int l=0,r=(int)a.size()-1;long long res=0;while(l<r){if((long long)a[l]+a[r]<=lim){res+=r-l;l++;}else r--;}return res;}\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];long long lo,hi;cin>>lo>>hi;sort(a.begin(),a.end());cout<<cnt(a,hi)-cnt(a,lo-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nlong long cnt(int n,long long lim){int l=0,r=n-1;long long res=0;while(l<r){if((long long)a[l]+a[r]<=lim){res+=r-l;l++;}else r--;}return res;}\nint main(void){int n;long long lo,hi;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%lld%lld",&lo,&hi);qsort(a,n,sizeof(int),cmp);printf("%lld\\n",cnt(n,hi)-cnt(n,lo-1));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-the-number-of-fair-pairs', title: 'Count the Number of Fair Pairs',
    description: 'Count pairs (i < j) such that lower <= nums[i] + nums[j] <= upper.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: lower. Line 4: upper.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n-10^9 <= val <= 10^9',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['sorting-decisions'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('lo-1', 'lo'),
      java: rs.java.replace('lo-1', 'lo'),
      cpp: rs.cpp.replace('lo-1', 'lo'),
      c: rs.c.replace('lo-1', 'lo'),
    },
    pairs: cases, makeCase: ([a, l, h]) => ({ input: `${a.length}\n${a.join(' ')}\n${l}\n${h}\n`, output: solve(a, l, h) }),
    explanations: ['6 fair pairs in [3, 6].', '1 fair pair in [11, 11].'],
  }));
}

// 7. count-the-number-of-good-partitions
{
  const solve = (a) => {
    const last = new Map();
    for (let i = 0; i < a.length; i++) last.set(a[i], i);
    let ans = 1, end = 0;
    for (let i = 0; i < a.length; i++) {
      if (i > end) ans = (ans * 2) % 1000000007;
      end = Math.max(end, last.get(a[i]));
    }
    return String(ans);
  };
  const cases = [[1, 2, 3, 4], [1, 1, 1, 1], [1, 2, 1, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(6)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];last={x:i for i,x in enumerate(a)};ans=1;end=0;M=10**9+7\nfor i,x in enumerate(a):\n    if i>end:ans=(ans*2)%M\n    end=max(end,last[x])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];Map<Integer,Integer>last=new HashMap<>();for(int i=0;i<n;i++){a[i]=sc.nextInt();last.put(a[i],i);}long ans=1;int end=0;for(int i=0;i<n;i++){if(i>end)ans=(ans*2)%1000000007L;end=Math.max(end,last.get(a[i]));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);unordered_map<int,int>last;for(int i=0;i<n;i++){cin>>a[i];last[a[i]]=i;}long long ans=1;int end=0;for(int i=0;i<n;i++){if(i>end)ans=(ans*2)%1000000007LL;end=max(end,last[a[i]]);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int v,i;}P;\nint a[100005],nxt[100005];P ps[100005];\nint cmp(const void*x,const void*y){const P*p=x,*q=y;return p->v!=q->v?p->v-q->v:p->i-q->i;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);ps[i]=(P){a[i],i};}qsort(ps,n,sizeof(P),cmp);for(int i=0;i<n;i++){int j=i;while(j+1<n&&ps[j+1].v==ps[i].v)j++;for(int k=i;k<=j;k++)nxt[ps[k].i]=ps[j].i;i=j;}long long ans=1;int end=0;for(int i=0;i<n;i++){if(i>end)ans=(ans*2)%1000000007LL;if(nxt[i]>end)end=nxt[i];}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-the-number-of-good-partitions', title: 'Count the Number of Good Partitions',
    description: 'Count partitions of nums into contiguous subarrays where no two subarrays share a value, modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i>end', 'i>=end'),
      java: rs.java.replace('i>end', 'i>=end'),
      cpp: rs.cpp.replace('i>end', 'i>=end'),
      c: rs.c.replace('i>end', 'i>=end'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['All distinct -> 2^3 = 8.', 'All equal -> 1.'],
  }));
}

// 8. count-the-number-of-incremovable-subarrays-ii
{
  const solve = (a) => {
    const n = a.length;
    let l = 0;
    while (l + 1 < n && a[l] < a[l + 1]) l++;
    if (l === n - 1) return String((n * (n + 1)) / 2);
    let r = n - 1;
    while (r > 0 && a[r - 1] < a[r]) r--;
    let ans = n - r + 1;
    for (let i = 0; i <= l; i++) {
      while (r < n && a[r] <= a[i]) r++;
      ans += n - r + 1;
    }
    return String(ans);
  };
  const cases = [[1, 2, 3, 4], [6, 5, 7, 8], [8, 7, 6, 6]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(15)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];l=0\nwhile l+1<n and a[l]<a[l+1]:l+=1\nif l==n-1:print(n*(n+1)//2);sys.exit(0)\nr=n-1\nwhile r>0 and a[r-1]<a[r]:r-=1\nans=n-r+1\nfor i in range(l+1):\n    while r<n and a[r]<=a[i]:r+=1\n    ans+=n-r+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int l=0;while(l+1<n&&a[l]<a[l+1])l++;if(l==n-1){System.out.println((long)n*(n+1)/2);return;}int r=n-1;while(r>0&&a[r-1]<a[r])r--;long ans=n-r+1;for(int i=0;i<=l;i++){while(r<n&&a[r]<=a[i])r++;ans+=n-r+1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int l=0;while(l+1<n&&a[l]<a[l+1])l++;if(l==n-1){cout<<1LL*n*(n+1)/2<<"\\n";return 0;}int r=n-1;while(r>0&&a[r-1]<a[r])r--;long long ans=n-r+1;for(int i=0;i<=l;i++){while(r<n&&a[r]<=a[i])r++;ans+=n-r+1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int l=0;while(l+1<n&&a[l]<a[l+1])l++;if(l==n-1){printf("%lld\\n",1LL*n*(n+1)/2);return 0;}int r=n-1;while(r>0&&a[r-1]<a[r])r--;long long ans=n-r+1;for(int i=0;i<=l;i++){while(r<n&&a[r]<=a[i])r++;ans+=n-r+1;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-the-number-of-incremovable-subarrays-ii', title: 'Count the Number of Incremovable Subarrays II',
    description: 'Count non-empty subarrays whose removal leaves the remaining array strictly increasing.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^9',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[r]<=a[i]', 'a[r]<a[i]'),
      java: rs.java.replace('a[r]<=a[i]', 'a[r]<a[i]'),
      cpp: rs.cpp.replace('a[r]<=a[i]', 'a[r]<a[i]'),
      c: rs.c.replace('a[r]<=a[i]', 'a[r]<a[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['All 10 subarrays are incremovable.', '7 incremovable subarrays.'],
  }));
}

// 9. count-total-number-of-colored-cells
{
  const solve = (n) => String(1n + 2n * BigInt(n) * BigInt(n - 1));
  const cases = [1, 2, 3, 4, 5, 10, 100, 1000, 100000];
  for (let i = 0; i < 11; i++) cases.push(2 + rnd(50000));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip())\nprint(1+2*n*(n-1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong();System.out.println(1+2*n*(n-1));}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){long long n;if(!(cin>>n))return 0;cout<<1+2*n*(n-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n;if(scanf("%lld",&n)!=1)return 0;printf("%lld\\n",1+2*n*(n-1));return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-total-number-of-colored-cells', title: 'Count Total Number of Colored Cells',
    description: 'Return the number of colored cells after n minutes of expanding to 4-adjacent neighbors.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2*n*(n-1)', 'n*(n-1)'),
      java: rs.java.replace('2*n*(n-1)', 'n*(n-1)'),
      cpp: rs.cpp.replace('2*n*(n-1)', 'n*(n-1)'),
      c: rs.c.replace('2*n*(n-1)', 'n*(n-1)'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['n=1 -> 1 cell.', 'n=2 -> 5 cells.'],
  }));
}

// 10. count-unguarded-cells-in-the-grid
{
  const solve = (m, n, gs, ws) => {
    const g = Array.from({ length: m }, () => Array(n).fill(0));
    for (const [r, c] of gs) g[r][c] = 2;
    for (const [r, c] of ws) g[r][c] = 2;
    const ds = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [r, c] of gs) {
      for (const [dr, dc] of ds) {
        let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] !== 2) {
          g[nr][nc] = 1; nr += dr; nc += dc;
        }
      }
    }
    let ans = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === 0) ans++;
    return String(ans);
  };
  const cases = [
    [4, 6, [[0, 0], [1, 1], [2, 3]], [[0, 1], [2, 2], [1, 4]]],
    [3, 3, [[1, 1]], [[0, 1], [1, 0], [2, 1], [1, 2]]],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 3 + rnd(5), n = 3 + rnd(5);
    const used = new Set(), gs = [], ws = [];
    const pick = () => { while (true) { const r = rnd(m), c = rnd(n), k = r * n + c; if (!used.has(k)) { used.add(k); return [r, c]; } } };
    for (let k = 0; k < 1 + rnd(3); k++) gs.push(pick());
    for (let k = 0; k < 1 + rnd(3); k++) ws.push(pick());
    cases.push([m, n, gs, ws]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n,ng=d[0],d[1],d[2];idx=4;g=[[0]*n for _ in range(m)];gs=[]\nfor _ in range(ng):r,c=d[idx],d[idx+1];idx+=2;g[r][c]=2;gs.append((r,c))\nnw=d[idx];idx+=2\nfor _ in range(nw):r,c=d[idx],d[idx+1];idx+=2;g[r][c]=2\nfor r,c in gs:\n    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr,nc=r+dr,c+dc\n        while 0<=nr<m and 0<=nc<n and g[nr][nc]!=2:g[nr][nc]=1;nr+=dr;nc+=dc\nprint(sum(1 for r in g for v in r if v==0))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),ng=sc.nextInt();sc.nextInt();int[][]g=new int[m][n];int[][]gs=new int[ng][2];for(int i=0;i<ng;i++){gs[i][0]=sc.nextInt();gs[i][1]=sc.nextInt();g[gs[i][0]][gs[i][1]]=2;}int nw=sc.nextInt();sc.nextInt();for(int i=0;i<nw;i++)g[sc.nextInt()][sc.nextInt()]=2;int[][]ds={{1,0},{-1,0},{0,1},{0,-1}};for(int[]u:gs)for(int[]d:ds){int r=u[0]+d[0],c=u[1]+d[1];while(r>=0&&r<m&&c>=0&&c<n&&g[r][c]!=2){g[r][c]=1;r+=d[0];c+=d[1];}}int ans=0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==0)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n,ng,nw,col;if(!(cin>>m>>n>>ng>>col))return 0;vector<vector<int>>g(m,vector<int>(n,0));vector<pair<int,int>>gs(ng);for(int i=0;i<ng;i++){cin>>gs[i].first>>gs[i].second;g[gs[i].first][gs[i].second]=2;}cin>>nw>>col;for(int i=0;i<nw;i++){int r,c;cin>>r>>c;g[r][c]=2;}int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};for(auto&u:gs)for(auto&d:ds){int r=u.first+d[0],c=u.second+d[1];while(r>=0&&r<m&&c>=0&&c<n&&g[r][c]!=2){g[r][c]=1;r+=d[0];c+=d[1];}}int ans=0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(!g[i][j])ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int m,n,ng,nw,col;if(scanf("%d%d%d%d",&m,&n,&ng,&col)!=4)return 0;int*g=(int*)calloc(m*n,4),*gr=(int*)malloc(ng*4),*gc=(int*)malloc(ng*4);for(int i=0;i<ng;i++){scanf("%d%d",gr+i,gc+i);g[gr[i]*n+gc[i]]=2;}scanf("%d%d",&nw,&col);for(int i=0;i<nw;i++){int r,c;scanf("%d%d",&r,&c);g[r*n+c]=2;}int ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};for(int i=0;i<ng;i++)for(int k=0;k<4;k++){int r=gr[i]+ds[k][0],c=gc[i]+ds[k][1];while(r>=0&&r<m&&c>=0&&c<n&&g[r*n+c]!=2){g[r*n+c]=1;r+=ds[k][0];c+=ds[k][1];}}int ans=0;for(int i=0;i<m*n;i++)if(!g[i])ans++;printf("%d\\n",ans);free(g);free(gr);free(gc);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-unguarded-cells-in-the-grid', title: 'Count Unguarded Cells in the Grid',
    description: 'Count unoccupied cells in an m x n grid that are not guarded by any guard in the 4 cardinal directions (blocked by walls or other guards).',
    inputFormat: 'Line 1: m. Line 2: n. Line 3: ng 2. Next ng lines: guard r c. Next line: nw 2. Next nw lines: wall r c.', outputFormat: 'Single integer.', constraints: '2 <= m * n <= 10^5',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('g[nr][nc]!=2', 'g[nr][nc]==0'),
      java: rs.java.replace('g[r][c]!=2', 'g[r][c]==0'),
      cpp: rs.cpp.replace('g[r][c]!=2', 'g[r][c]==0'),
      c: rs.c.replace('g[r*n+c]!=2', 'g[r*n+c]==0'),
    },
    pairs: cases, makeCase: ([m, n, gs, ws]) => ({ input: `${m}\n${n}\n${gs.length} 2\n${gs.map(x => x.join(' ')).join('\n')}\n${ws.length} 2\n${ws.map(x => x.join(' ')).join('\n')}\n`, output: solve(m, n, gs, ws) }),
    explanations: ['7 unguarded cells.', '4 corner cells unguarded.'],
  }));
}

// 11. count-unhappy-friends
{
  const solve = (n, prefs, pairs) => {
    const rank = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j < n - 1; j++) rank[i][prefs[i][j]] = j;
    const match = Array(n).fill(0);
    for (const [x, y] of pairs) { match[x] = y; match[y] = x; }
    let ans = 0;
    for (let x = 0; x < n; x++) {
      const y = match[x];
      for (const u of prefs[x]) {
        if (u === y) break;
        if (rank[u][x] < rank[u][match[u]]) { ans++; break; }
      }
    }
    return String(ans);
  };
  const cases = [
    [4, [[1, 2, 3], [3, 2, 0], [3, 1, 0], [1, 2, 0]], [[0, 1], [2, 3]]],
    [2, [[1], [0]], [[1, 0]]],
    [4, [[1, 3, 2], [2, 3, 0], [1, 3, 0], [0, 2, 1]], [[1, 3], [0, 2]]],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 4;
    const prefs = Array.from({ length: n }, (_, u) => {
      const arr = [0, 1, 2, 3].filter(v => v !== u);
      for (let j = arr.length - 1; j > 0; j--) { const k = rnd(j + 1); [arr[j], arr[k]] = [arr[k], arr[j]]; }
      return arr;
    });
    cases.push([n, prefs, [[0, 1], [2, 3]]]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];idx=3;prefs=[d[idx+i*(n-1):idx+(i+1)*(n-1)] for i in range(n)];idx+=n*(n-1)+2\nmt=[0]*n\nfor i in range(n//2):x,y=d[idx+2*i],d[idx+2*i+1];mt[x]=y;mt[y]=x\nrk=[[0]*n for _ in range(n)]\nfor i in range(n):\n    for j,u in enumerate(prefs[i]):rk[i][u]=j\nans=0\nfor x in range(n):\n    for u in prefs[x]:\n        if u==mt[x]:break\n        if rk[u][x]<rk[u][mt[u]]:ans+=1;break\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();sc.nextInt();int[][]p=new int[n][n-1],rk=new int[n][n];for(int i=0;i<n;i++)for(int j=0;j<n-1;j++){p[i][j]=sc.nextInt();rk[i][p[i][j]]=j;}sc.nextInt();sc.nextInt();int[]mt=new int[n];for(int i=0;i<n/2;i++){int x=sc.nextInt(),y=sc.nextInt();mt[x]=y;mt[y]=x;}int ans=0;for(int x=0;x<n;x++)for(int u:p[x]){if(u==mt[x])break;if(rk[u][x]<rk[u][mt[u]]){ans++;break;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n,r,c;if(!(cin>>n>>r>>c))return 0;vector<vector<int>>p(n,vector<int>(n-1)),rk(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n-1;j++){cin>>p[i][j];rk[i][p[i][j]]=j;}cin>>r>>c;vector<int>mt(n);for(int i=0;i<n/2;i++){int x,y;cin>>x>>y;mt[x]=y;mt[y]=x;}int ans=0;for(int x=0;x<n;x++)for(int u:p[x]){if(u==mt[x])break;if(rk[u][x]<rk[u][mt[u]]){ans++;break;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint p[505][505],rk[505][505],mt[505];\nint main(void){int n,r,c;if(scanf("%d%d%d",&n,&r,&c)!=3)return 0;for(int i=0;i<n;i++)for(int j=0;j<n-1;j++){scanf("%d",&p[i][j]);rk[i][p[i][j]]=j;}scanf("%d%d",&r,&c);for(int i=0;i<n/2;i++){int x,y;scanf("%d%d",&x,&y);mt[x]=y;mt[y]=x;}int ans=0;for(int x=0;x<n;x++)for(int j=0;j<n-1;j++){int u=p[x][j];if(u==mt[x])break;if(rk[u][x]<rk[u][mt[u]]){ans++;break;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-unhappy-friends', title: 'Count Unhappy Friends',
    description: 'Count friends x who prefer some u over their partner y while u also prefers x over u\'s partner.',
    inputFormat: 'Line 1: n. Line 2: n n-1. Next n lines: preferences. Next line: n/2 2. Next n/2 lines: pairs.', outputFormat: 'Single integer.', constraints: '2 <= n <= 500 (even)',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if u==mt[x]:break', 'continue'),
      java: rs.java.replace('if(u==mt[x])break;', ''),
      cpp: rs.cpp.replace('if(u==mt[x])break;', ''),
      c: rs.c.replace('if(u==mt[x])break;', ''),
    },
    pairs: cases, makeCase: ([n, pf, pr]) => ({ input: `${n}\n${n} ${n - 1}\n${pf.map(r => r.join(' ')).join('\n')}\n${pr.length} 2\n${pr.map(x => x.join(' ')).join('\n')}\n`, output: solve(n, pf, pr) }),
    explanations: ['Friends 1 and 3 are unhappy -> 2.', 'All happy -> 0.'],
  }));
}

// 12. count-vowel-substrings-of-a-string
{
  const solve = (s) => {
    const v = new Set('aeiou');
    let ans = 0;
    for (let i = 0; i < s.length; i++) {
      const seen = new Set();
      for (let j = i; j < s.length && v.has(s[j]); j++) {
        seen.add(s[j]);
        if (seen.size === 5) ans++;
      }
    }
    return String(ans);
  };
  const cases = ['aeiouu', 'unicornarihan', 'cuaieuouac'];
  const chs = 'aeiouab';
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 5 + rnd(15) }, () => chs[rnd(chs.length)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();v=set('aeiou');ans=0\nfor i in range(len(s)):\n    st=set()\n    for c in s[i:]:\n        if c not in v:break\n        st.add(c)\n        if len(st)==5:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int ans=0;for(int i=0;i<s.length();i++){int m=0;for(int j=i;j<s.length();j++){int b="aeiou".indexOf(s.charAt(j));if(b<0)break;m|=1<<b;if(m==31)ans++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,v="aeiou";if(!(cin>>s))return 0;int ans=0;for(size_t i=0;i<s.size();i++){int m=0;for(size_t j=i;j<s.size();j++){auto p=v.find(s[j]);if(p==string::npos)break;m|=1<<p;if(m==31)ans++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nint main(void){char s[105];if(scanf("%100s",s)!=1)return 0;int ans=0;for(int i=0;s[i];i++){int m=0;for(int j=i;s[j];j++){const char*p=strchr("aeiou",s[j]);if(!p)break;m|=1<<(p-"aeiou");if(m==31)ans++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-vowel-substrings-of-a-string', title: 'Count Vowel Substrings of a String',
    description: 'Count substrings of word that consist only of vowels and contain all 5 vowels a, e, i, o, u.',
    inputFormat: 'Lowercase string word.', outputFormat: 'Single integer.', constraints: '1 <= word.length <= 100',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('==5', '>=4'),
      java: rs.java.replace('m==31', 'm>=15'),
      cpp: rs.cpp.replace('m==31', 'm>=15'),
      c: rs.c.replace('m==31', 'm>=15'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"aeiou" and "aeiouu" -> 2.', 'No substring has all 5 vowels -> 0.'],
  }));
}

// 13. counting-elements
{
  const solve = (a) => {
    const st = new Set(a);
    return String(a.filter(x => st.has(x + 1)).length);
  };
  const cases = [[1, 2, 3], [1, 1, 3, 3, 5, 5, 7, 7], [1, 3, 2, 3, 5, 0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(12)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];st=set(a)\nprint(sum(1 for x in a if x+1 in st))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];Set<Integer>st=new HashSet<>();for(int i=0;i<n;i++){a[i]=sc.nextInt();st.add(a[i]);}int ans=0;for(int x:a)if(st.contains(x+1))ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);int has[1005]={0};for(int i=0;i<n;i++){cin>>a[i];has[a[i]]=1;}int ans=0;for(int x:a)if(has[x+1])ans++;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[1005],has[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);has[a[i]]=1;}int ans=0;for(int i=0;i<n;i++)if(has[a[i]+1])ans++;printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'counting-elements', title: 'Counting Elements',
    description: 'Count elements x in arr such that x + 1 is also in arr (duplicates counted separately).',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'Single integer.', constraints: '1 <= arr.length <= 1000\n0 <= arr[i] <= 1000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for x in a', 'for x in st'),
      java: rs.java.replace('for(int x:a)', 'for(int x:st)'),
      cpp: rs.cpp.replace('for(int x:a)', 'for(int x=0;x<=1000;x++)if(has[x])'),
      c: rs.c.replace('for(int i=0;i<n;i++)if(has[a[i]+1])', 'for(int x=0;x<=1000;x++)if(has[x]&&has[x+1])'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['1 and 2 have x+1 present -> 2.', 'No element has x+1 present -> 0.'],
  }));
}

// 14. cracking-the-safe
{
  const solve = (n, k) => {
    const seen = new Set(), ans = [];
    const start = '0'.repeat(n - 1);
    const dfs = (u) => {
      for (let x = k - 1; x >= 0; x--) {
        const edge = u + String(x);
        if (!seen.has(edge)) {
          seen.add(edge);
          dfs(edge.slice(1));
          ans.push(String(x));
        }
      }
    };
    dfs(start);
    return ans.join('') + start;
  };
  const cases = [[1, 2], [2, 2], [1, 1], [2, 3], [3, 2], [2, 4], [1, 5], [3, 3], [4, 2], [2, 5]];
  for (let i = 0; i < 10; i++) cases.push([1 + rnd(2), 1 + rnd(5)]);
  const rs = {
    python: `import sys\nsys.setrecursionlimit(10000)\nn,k=map(int,sys.stdin.read().split())\nseen=set();ans=[]\ndef dfs(u):\n    for x in range(k-1,-1,-1):\n        e=u+str(x)\n        if e not in seen:seen.add(e);dfs(e[1:]);ans.append(str(x))\nst='0'*(n-1);dfs(st)\nprint(''.join(ans)+st)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int n,k;static Set<String>seen=new HashSet<>();static StringBuilder ans=new StringBuilder();\n    static void dfs(String u){for(int x=k-1;x>=0;x--){String e=u+x;if(seen.add(e)){dfs(e.substring(1));ans.append(x);}}}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);n=sc.nextInt();k=sc.nextInt();String st="0".repeat(n-1);dfs(st);System.out.println(ans.toString()+st);}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\nint n,k;unordered_set<string>seen;string ans;\nvoid dfs(const string&u){for(int x=k-1;x>=0;x--){string e=u+char('0'+x);if(seen.insert(e).second){dfs(e.substr(1));ans+=char('0'+x);}}}\nint main(){if(!(cin>>n>>k))return 0;string st(n-1,'0');dfs(st);cout<<ans+st<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint n,k,mod=1,seen[4100];char ans[5000];int an;\nvoid dfs(int u){for(int x=k-1;x>=0;x--){int e=u*k+x;if(!seen[e]){seen[e]=1;dfs(e%mod);ans[an++]='0'+x;}}}\nint main(void){if(scanf("%d%d",&n,&k)!=2)return 0;for(int i=0;i<n-1;i++)mod*=k;dfs(0);for(int i=0;i<an;i++)putchar(ans[i]);for(int i=0;i<n-1;i++)putchar('0');putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'cracking-the-safe', title: 'Cracking the Safe',
    description: 'Construct the canonical de Bruijn sequence (visiting edges k-1 down to 0) of minimum length containing every n-digit base-k password.',
    inputFormat: 'Line 1: n. Line 2: k.', outputFormat: 'De Bruijn string.', constraints: '1 <= n <= 4\n1 <= k <= 10\nk^n <= 4096',
    primaryTopicId: 'mathematics', subtopicId: 'mathematics.primes', patternIds: ['graph-dfs'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("+'0'*(n-1)", '').replace('+st', ''),
      java: rs.java.replace('+st', ''),
      cpp: rs.cpp.replace('+st', ''),
      c: rs.c.replace("for(int i=0;i<n-1;i++)putchar('0');", ''),
    },
    pairs: cases, makeCase: ([n, k]) => ({ input: `${n}\n${k}\n`, output: solve(n, k) }),
    explanations: ['"10" contains "0" and "1".', '"01100" contains "00", "01", "11", "10".'],
  }));
}

// 15. create-target-array-in-the-given-order
{
  const solve = (nums, idx) => {
    const t = [];
    for (let i = 0; i < nums.length; i++) t.splice(idx[i], 0, nums[i]);
    return t.join(' ');
  };
  const cases = [[[0, 1, 2, 3, 4], [0, 1, 2, 2, 1]], [[1, 2, 3, 4, 0], [0, 1, 2, 3, 0]], [[1], [0]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => rnd(50)), Array.from({ length: n }, (_, k) => rnd(k + 1))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];idx=d[2+n:2+2*n];t=[]\nfor v,i in zip(a,idx):t.insert(i,v)\nprint(' '.join(map(str,t)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();List<Integer>t=new ArrayList<>();for(int i=0;i<n;i++)t.add(sc.nextInt(),a[i]);StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(t.get(i));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),t;for(int i=0;i<n;i++)cin>>a[i];cin>>n;for(int i=0;i<n;i++){int idx;cin>>idx;t.insert(t.begin()+idx,a[i]);}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<t[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[105],t[105];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&n);for(int i=0;i<n;i++){int idx;scanf("%d",&idx);for(int j=i;j>idx;j--)t[j]=t[j-1];t[idx]=a[i];}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",t[i]);}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'create-target-array-in-the-given-order', title: 'Create Target Array in the Given Order',
    description: 'Insert nums[i] at index[i] in order to construct the target array.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: n. Line 4: index.', outputFormat: 'n space-separated integers.', constraints: '1 <= n <= 100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('t.insert(i,v)', 't.append(v)'),
      java: rs.java.replace('t.add(sc.nextInt(),a[i])', 't.add(a[i])'),
      cpp: rs.cpp.replace('t.insert(t.begin()+idx,a[i])', 't.push_back(a[i])'),
      c: rs.c.replace('t[idx]=a[i]', 't[i]=a[i]'),
    },
    pairs: cases, makeCase: ([a, idx]) => ({ input: `${a.length}\n${a.join(' ')}\n${idx.length}\n${idx.join(' ')}\n`, output: solve(a, idx) }),
    explanations: ['Target array is [0, 4, 1, 3, 2].', 'Target array is [0, 1, 2, 3, 4].'],
  }));
}

// 16. cutting-ribbons
{
  const solve = (r, k) => {
    let lo = 1, hi = Math.max(...r), ans = 0;
    while (lo <= hi) {
      const m = (lo + hi) >> 1;
      let cnt = 0;
      for (const x of r) cnt += Math.floor(x / m);
      if (cnt >= k) { ans = m; lo = m + 1; } else hi = m - 1;
    }
    return String(ans);
  };
  const cases = [[[9, 7, 5], 3], [[7, 5, 9], 4], [[5, 7, 9], 22]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(10) }, () => 1 + rnd(40)), 1 + rnd(30)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nr=d[1:1+d[0]];k=d[1+d[0]];lo,hi,ans=1,max(r),0\nwhile lo<=hi:\n    m=(lo+hi)//2\n    if sum(x//m for x in r)>=k:ans=m;lo=m+1\n    else:hi=m-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]r=new int[n];int hi=0;for(int i=0;i<n;i++){r[i]=sc.nextInt();if(r[i]>hi)hi=r[i];}long k=sc.nextLong();int lo=1,ans=0;while(lo<=hi){int m=(lo+hi)>>>1;long c=0;for(int x:r)c+=x/m;if(c>=k){ans=m;lo=m+1;}else hi=m-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>r(n);int hi=0;for(int i=0;i<n;i++){cin>>r[i];hi=max(hi,r[i]);}long long k;cin>>k;int lo=1,ans=0;while(lo<=hi){int m=lo+(hi-lo)/2;long long c=0;for(int x:r)c+=x/m;if(c>=k){ans=m;lo=m+1;}else hi=m-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint r[100005];\nint main(void){int n,hi=0;long long k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",r+i);if(r[i]>hi)hi=r[i];}scanf("%lld",&k);int lo=1,ans=0;while(lo<=hi){int m=lo+(hi-lo)/2;long long c=0;for(int i=0;i<n;i++)c+=r[i]/m;if(c>=k){ans=m;lo=m+1;}else hi=m-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'cutting-ribbons', title: 'Cutting Ribbons',
    description: 'Cut ribbons into at least k pieces of equal integer length. Return the maximum possible length, or 0.',
    inputFormat: 'Line 1: n. Line 2: ribbons. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= ribbons.length <= 10^5\n1 <= k <= 10^9',
    primaryTopicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('>=k:', '>k:'),
      java: rs.java.replace('c>=k', 'c>k'),
      cpp: rs.cpp.replace('c>=k', 'c>k'),
      c: rs.c.replace('c>=k', 'c>k'),
    },
    pairs: cases, makeCase: ([r, k]) => ({ input: `${r.length}\n${r.join(' ')}\n${k}\n`, output: solve(r, k) }),
    explanations: ['Cut 9->5+4, 7->5+2, 5->5 -> 3 ribbons of length 5.', '4 ribbons of length 4.'],
  }));
}

// 17. cyclically-rotating-a-grid
{
  const solve = (grid, k) => {
    const m = grid.length, n = grid[0].length;
    const g = grid.map(r => [...r]);
    const layers = Math.min(m, n) / 2;
    for (let l = 0; l < layers; l++) {
      const coords = [];
      for (let c = l; c < n - l; c++) coords.push([l, c]);
      for (let r = l + 1; r < m - l; r++) coords.push([r, n - 1 - l]);
      for (let c = n - 2 - l; c >= l; c--) coords.push([m - 1 - l, c]);
      for (let r = m - 2 - l; r > l; r--) coords.push([r, l]);
      const vals = coords.map(([r, c]) => g[r][c]);
      const sh = k % vals.length;
      for (let i = 0; i < vals.length; i++) {
        const [r, c] = coords[i];
        g[r][c] = vals[(i + sh) % vals.length];
      }
    }
    return g.map(r => r.join(' ')).join('\n');
  };
  const cases = [
    [[[40, 10], [30, 20]], 1],
    [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]], 2],
  ];
  for (let i = 0; i < 18; i++) {
    const m = 2 * (1 + rnd(3)), n = 2 * (1 + rnd(3));
    cases.push([Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(50))), 1 + rnd(20)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];k=d[2+m*n]\nfor l in range(min(m,n)//2):\n    cs=[(l,c) for c in range(l,n-l)]+[(r,n-1-l) for r in range(l+1,m-l)]+[(m-1-l,c) for c in range(n-2-l,l-1,-1)]+[(r,l) for r in range(m-2-l,l,-1)]\n    vs=[g[r][c] for r,c in cs];sh=k%len(vs)\n    for i,(r,c) in enumerate(cs):g[r][c]=vs[(i+sh)%len(vs)]\nprint('\\n'.join(' '.join(map(str,r)) for r in g))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int k=sc.nextInt();for(int l=0;l<Math.min(m,n)/2;l++){List<int[]>cs=new ArrayList<>();for(int c=l;c<n-l;c++)cs.add(new int[]{l,c});for(int r=l+1;r<m-l;r++)cs.add(new int[]{r,n-1-l});for(int c=n-2-l;c>=l;c--)cs.add(new int[]{m-1-l,c});for(int r=m-2-l;r>l;r--)cs.add(new int[]{r,l});int sz=cs.size(),sh=k%sz;int[]vs=new int[sz];for(int i=0;i<sz;i++)vs[i]=g[cs.get(i)[0]][cs.get(i)[1]];for(int i=0;i<sz;i++)g[cs.get(i)[0]][cs.get(i)[1]]=vs[(i+sh)%sz];}StringBuilder sb=new StringBuilder();for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j>0)sb.append(' ');sb.append(g[i][j]);}sb.append('\\n');}System.out.print(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n,k;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];cin>>k;for(int l=0;l<min(m,n)/2;l++){vector<pair<int,int>>cs;for(int c=l;c<n-l;c++)cs.push_back({l,c});for(int r=l+1;r<m-l;r++)cs.push_back({r,n-1-l});for(int c=n-2-l;c>=l;c--)cs.push_back({m-1-l,c});for(int r=m-2-l;r>l;r--)cs.push_back({r,l});int sz=cs.size(),sh=k%sz;vector<int>vs(sz);for(int i=0;i<sz;i++)vs[i]=g[cs[i].first][cs[i].second];for(int i=0;i<sz;i++)g[cs[i].first][cs[i].second]=vs[(i+sh)%sz];}for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j)cout<<' ';cout<<g[i][j];}cout<<"\\n";}return 0;}\n`,
    c: `#include <stdio.h>\nint g[55][55],cr[250],cc[250],vs[250];\nint main(void){int m,n,k;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);scanf("%d",&k);int ly=(m<n?m:n)/2;for(int l=0;l<ly;l++){int sz=0;for(int c=l;c<n-l;c++){cr[sz]=l;cc[sz++]=c;}for(int r=l+1;r<m-l;r++){cr[sz]=r;cc[sz++]=n-1-l;}for(int c=n-2-l;c>=l;c--){cr[sz]=m-1-l;cc[sz++]=c;}for(int r=m-2-l;r>l;r--){cr[sz]=r;cc[sz++]=l;}int sh=k%sz;for(int i=0;i<sz;i++)vs[i]=g[cr[i]][cc[i]];for(int i=0;i<sz;i++)g[cr[i]][cc[i]]=vs[(i+sh)%sz];}for(int i=0;i<m;i++){for(int j=0;j<n;j++){if(j)putchar(32);printf("%d",g[i][j]);}putchar(10);}return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'cyclically-rotating-a-grid', title: 'Cyclically Rotating a Grid',
    description: 'Rotate each concentric layer of an m x n grid (m, n even) counter-clockwise k times.',
    inputFormat: 'Line 1: m n. Next m lines: n integers. Last line: k.', outputFormat: 'm lines of n integers.', constraints: '2 <= m, n <= 50 (even)\n1 <= k <= 10^9',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+sh', 'i-sh'),
      java: rs.java.replace('(i+sh)%sz', '(i-sh+sz)%sz'),
      cpp: rs.cpp.replace('(i+sh)%sz', '(i-sh+sz)%sz'),
      c: rs.c.replace('(i+sh)%sz', '(i-sh+sz)%sz'),
    },
    pairs: cases, makeCase: ([g, k]) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n${k}\n`, output: solve(g, k) }),
    explanations: ['1 counter-clockwise step.', '2 counter-clockwise steps per layer.'],
  }));
}

// 18. day-of-the-week
{
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const solve = (d, m, y) => {
    const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
    let yy = y;
    if (m < 3) yy--;
    const idx = (yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) + t[m - 1] + d) % 7;
    return names[idx];
  };
  const cases = [[31, 8, 2019], [18, 7, 1999], [15, 8, 1993], [29, 2, 2020], [1, 1, 1971]];
  for (let i = 0; i < 15; i++) cases.push([1 + rnd(28), 1 + rnd(12), 1971 + rnd(120)]);
  const rs = {
    python: `import sys\nd,m,y=map(int,sys.stdin.read().split())\nt=[0,3,2,5,0,3,5,1,4,6,2,4];y-=(m<3)\nprint(["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][(y+y//4-y//100+y//400+t[m-1]+d)%7])\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int d=sc.nextInt(),m=sc.nextInt(),y=sc.nextInt();int[]t={0,3,2,5,0,3,5,1,4,6,2,4};if(m<3)y--;String[]ns={"Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"};System.out.println(ns[(y+y/4-y/100+y/400+t[m-1]+d)%7]);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int d,m,y;if(!(cin>>d>>m>>y))return 0;int t[12]={0,3,2,5,0,3,5,1,4,6,2,4};if(m<3)y--;const char*ns[7]={"Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"};cout<<ns[(y+y/4-y/100+y/400+t[m-1]+d)%7]<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int d,m,y;if(scanf("%d%d%d",&d,&m,&y)!=3)return 0;int t[12]={0,3,2,5,0,3,5,1,4,6,2,4};if(m<3)y--;const char*ns[7]={"Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"};puts(ns[(y+y/4-y/100+y/400+t[m-1]+d)%7]);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'day-of-the-week', title: 'Day of the Week',
    description: 'Given day, month, year (1971..2100), return the day of the week.',
    inputFormat: '3 lines: day, month, year.', outputFormat: 'Day name.', constraints: '1971 <= year <= 2100',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('y-=(m<3)', ''),
      java: rs.java.replace('if(m<3)y--;', ''),
      cpp: rs.cpp.replace('if(m<3)y--;', ''),
      c: rs.c.replace('if(m<3)y--;', ''),
    },
    pairs: cases, makeCase: ([d, m, y]) => ({ input: `${d}\n${m}\n${y}\n`, output: solve(d, m, y) }),
    explanations: ['2019-08-31 was Saturday.', '1999-07-18 was Sunday.'],
  }));
}

// 19. day-of-the-year
{
  const solve = (s) => {
    const [y, m, d] = s.split('-').map(Number);
    const md = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) md[1] = 29;
    let ans = d;
    for (let i = 0; i < m - 1; i++) ans += md[i];
    return String(ans);
  };
  const cases = ['2019-01-09', '2019-02-10', '2004-03-01', '1900-03-01', '2000-03-01'];
  for (let i = 0; i < 15; i++) {
    const y = 1900 + rnd(120), m = 1 + rnd(12), d = 1 + rnd(28);
    cases.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  const rs = {
    python: `import sys\ny,m,d=map(int,sys.stdin.read().strip().split('-'))\nmd=[31,28,31,30,31,30,31,31,30,31,30,31]\nif (y%4==0 and y%100!=0) or y%400==0:md[1]=29\nprint(sum(md[:m-1])+d)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String[]p=sc.next().split("-");int y=Integer.parseInt(p[0]),m=Integer.parseInt(p[1]),d=Integer.parseInt(p[2]);int[]md={31,28,31,30,31,30,31,31,30,31,30,31};if((y%4==0&&y%100!=0)||y%400==0)md[1]=29;int ans=d;for(int i=0;i<m-1;i++)ans+=md[i];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <cstdio>\nusing namespace std;\nint main(){int y,m,d;if(scanf("%d-%d-%d",&y,&m,&d)!=3)return 0;int md[12]={31,28,31,30,31,30,31,31,30,31,30,31};if((y%4==0&&y%100!=0)||y%400==0)md[1]=29;int ans=d;for(int i=0;i<m-1;i++)ans+=md[i];cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int y,m,d;if(scanf("%d-%d-%d",&y,&m,&d)!=3)return 0;int md[12]={31,28,31,30,31,30,31,31,30,31,30,31};if((y%4==0&&y%100!=0)||y%400==0)md[1]=29;int ans=d;for(int i=0;i<m-1;i++)ans+=md[i];printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'day-of-the-year', title: 'Day of the Year',
    description: 'Given a YYYY-MM-DD date string, return the 1-indexed day number of the year.',
    inputFormat: 'Date string YYYY-MM-DD.', outputFormat: 'Single integer.', constraints: '1900 <= year <= 2019',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and y%100!=0) or y%400==0', ')'),
      java: rs.java.replace('&&y%100!=0)||y%400==0', ')'),
      cpp: rs.cpp.replace('&&y%100!=0)||y%400==0', ')'),
      c: rs.c.replace('&&y%100!=0)||y%400==0', ')'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Jan 9 is day 9.', 'Feb 10 is day 41.'],
  }));
}

// 20. decode-the-message
{
  const solve = (key, msg) => {
    const mp = new Map();
    let idx = 0;
    for (const c of key) if (c !== ' ' && !mp.has(c)) mp.set(c, String.fromCharCode(97 + idx++));
    let out = '';
    for (const c of msg) out += c === ' ' ? ' ' : mp.get(c);
    return out;
  };
  const abc = 'abcdefghijklmnopqrstuvwxyz';
  const cases = [
    ['the quick brown fox jumps over the lazy dog', 'vkbs bs t suepuv'],
    ['eljuxhpwnyrdgtqkviszcfmabo', 'zwx hnfx lqantp mnoeius ycgk vcnjrdb'],
  ];
  for (let i = 0; i < 18; i++) {
    const perm = abc.split('');
    for (let j = 25; j > 0; j--) { const k = rnd(j + 1); [perm[j], perm[k]] = [perm[k], perm[j]]; }
    const msg = Array.from({ length: 4 + rnd(12) }, () => (rnd(5) === 0 ? ' ' : abc[rnd(26)])).join('').trim() || 'a';
    cases.push([perm.join(''), msg]);
  }
  const rs = {
    python: `import sys\nls=sys.stdin.read().splitlines()\nkey,msg=ls[0],ls[1];mp={};idx=0\nfor c in key:\n    if c!=' ' and c not in mp:mp[c]=chr(97+idx);idx+=1\nprint(''.join(' ' if c==' ' else mp[c] for c in msg))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String key=sc.nextLine(),msg=sc.nextLine();char[]mp=new char[26];int idx=0;for(int i=0;i<key.length();i++){char c=key.charAt(i);if(c!=' '&&mp[c-'a']==0)mp[c-'a']=(char)('a'+idx++);}StringBuilder sb=new StringBuilder();for(int i=0;i<msg.length();i++){char c=msg.charAt(i);sb.append(c==' '?' ':mp[c-'a']);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string key,msg;getline(cin,key);getline(cin,msg);char mp[26]={0};int idx=0;for(char c:key)if(c!=' '&&!mp[c-'a'])mp[c-'a']='a'+idx++;for(char&c:msg)if(c!=' ')c=mp[c-'a'];cout<<msg<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar key[2005],msg[2005];\nint main(void){if(!fgets(key,sizeof(key),stdin)||!fgets(msg,sizeof(msg),stdin))return 0;char mp[26]={0};int idx=0;for(int i=0;key[i]&&key[i]!='\\n';i++)if(key[i]!=' '&&!mp[key[i]-'a'])mp[key[i]-'a']='a'+idx++;for(int i=0;msg[i]&&msg[i]!='\\n';i++)putchar(msg[i]==' '?' ':mp[msg[i]-'a']);putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'decode-the-message', title: 'Decode the Message',
    description: 'Use the first appearance of each letter in key to map a..z and decode message.',
    inputFormat: 'Line 1: key. Line 2: message.', outputFormat: 'Decoded string.', constraints: '26 <= key.length <= 2000\n1 <= message.length <= 2000',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('and c not in mp', ''),
      java: rs.java.replace("&&mp[c-'a']==0", ''),
      cpp: rs.cpp.replace("&&!mp[c-'a']", ''),
      c: rs.c.replace("&&!mp[key[i]-'a']", ''),
    },
    pairs: cases, makeCase: ([k, m]) => ({ input: `${k}\n${m}\n`, output: solve(k, m) }),
    explanations: ['Decodes to "this is a secret".', 'Decodes to "the five boxing wizards jump quickly".'],
  }));
}

// 21. decode-the-slanted-ciphertext
{
  const solve = (enc, rows) => {
    const cols = enc.length / rows;
    let out = '';
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows && c + r < cols; r++) out += enc[r * cols + c + r];
    }
    return out.replace(/\s+$/, '') || 'EMPTY';
  };
  const cases = [['ch   ie   pr', 3], ['iveo    eed   l te   olc', 4], ['coding', 1]];
  for (let i = 0; i < 17; i++) {
    const rows = 1 + rnd(4), cols = 2 + rnd(5);
    const enc = Array.from({ length: rows * cols }, () => (rnd(3) ? String.fromCharCode(97 + rnd(26)) : ' ')).join('');
    cases.push([enc.slice(0, -1) + 'a', rows]);
  }
  const rs = {
    python: `import sys\nls=sys.stdin.read().splitlines()\nenc=ls[0];rows=int(ls[1]);cols=len(enc)//rows;out=[]\nfor c in range(cols):\n    for r in range(min(rows,cols-c)):out.append(enc[r*cols+c+r])\nprint(''.join(out).rstrip() or 'EMPTY')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String enc=sc.nextLine();int rows=Integer.parseInt(sc.nextLine().trim()),cols=enc.length()/rows;StringBuilder sb=new StringBuilder();for(int c=0;c<cols;c++)for(int r=0;r<rows&&c+r<cols;r++)sb.append(enc.charAt(r*cols+c+r));int end=sb.length();while(end>0&&sb.charAt(end-1)==' ')end--;System.out.println(end>0?sb.substring(0,end):"EMPTY");}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string enc,rs0;getline(cin,enc);getline(cin,rs0);int rows=stoi(rs0),cols=enc.size()/rows;string out;for(int c=0;c<cols;c++)for(int r=0;r<rows&&c+r<cols;r++)out+=enc[r*cols+c+r];while(!out.empty()&&out.back()==' ')out.pop_back();cout<<(out.empty()?"EMPTY":out)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar enc[1000005],out[1000005];\nint main(void){int rows;if(!fgets(enc,sizeof(enc),stdin))return 0;if(scanf("%d",&rows)!=1)return 0;int len=strlen(enc);while(len>0&&(enc[len-1]=='\\n'||enc[len-1]=='\\r'))enc[--len]=0;int cols=len/rows,on=0;for(int c=0;c<cols;c++)for(int r=0;r<rows&&c+r<cols;r++)out[on++]=enc[r*cols+c+r];while(on>0&&out[on-1]==' ')on--;out[on]=0;puts(on?out:"EMPTY");return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'decode-the-slanted-ciphertext', title: 'Decode the Slanted Ciphertext',
    description: 'Decode a slanted transposition cipher given encodedText and rows, trimming trailing spaces (print EMPTY if empty).',
    inputFormat: 'Line 1: encodedText. Line 2: rows.', outputFormat: 'Decoded string or EMPTY.', constraints: '0 <= encodedText.length <= 10^6\n1 <= rows <= 1000',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r*cols+c+r', 'r*cols+c'),
      java: rs.java.replace('r*cols+c+r', 'r*cols+c'),
      cpp: rs.cpp.replace('r*cols+c+r', 'r*cols+c'),
      c: rs.c.replace('r*cols+c+r', 'r*cols+c'),
    },
    pairs: cases, makeCase: ([e, r]) => ({ input: `${e}\n${r}\n`, output: solve(e, r) }),
    explanations: ['Reads diagonals to form "cipher".', 'Reads diagonals to form "i love leetcode".'],
  }));
}

// 22. decompress-run-length-encoded-list
{
  const solve = (a) => {
    const out = [];
    for (let i = 0; i < a.length; i += 2) for (let k = 0; k < a[i]; k++) out.push(a[i + 1]);
    return out.join(' ');
  };
  const cases = [[1, 2, 3, 4], [1, 1, 2, 3], [2, 5]];
  for (let i = 0; i < 17; i++) {
    const pairs = 1 + rnd(6), arr = [];
    for (let j = 0; j < pairs; j++) arr.push(1 + rnd(5), 1 + rnd(50));
    cases.push(arr);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];out=[]\nfor i in range(0,len(a),2):out.extend([str(a[i+1])]*a[i])\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<n;i+=2){int f=sc.nextInt(),v=sc.nextInt();for(int k=0;k<f;k++){if(sb.length()>0)sb.append(' ');sb.append(v);}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;bool fst=1;for(int i=0;i<n;i+=2){int f,v;cin>>f>>v;for(int k=0;k<f;k++){if(!fst)cout<<' ';fst=0;cout<<v;}}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,fst=1;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i+=2){int f,v;scanf("%d%d",&f,&v);for(int k=0;k<f;k++){if(!fst)putchar(32);fst=0;printf("%d",v);}}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'decompress-run-length-encoded-list', title: 'Decompress Run-Length Encoded List',
    description: 'Decompress [freq, val, ...] pairs into a flat list.',
    inputFormat: 'Line 1: n (even). Line 2: nums.', outputFormat: 'Space-separated integers.', constraints: '2 <= nums.length <= 100 (even)',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('[str(a[i+1])]*a[i]', '[str(a[i])]*a[i+1]'),
      java: rs.java.replace('int f=sc.nextInt(),v=sc.nextInt();', 'int v=sc.nextInt(),f=sc.nextInt();'),
      cpp: rs.cpp.replace('cin>>f>>v;', 'cin>>v>>f;'),
      c: rs.c.replace('scanf("%d%d",&f,&v);', 'scanf("%d%d",&v,&f);'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['One 2 and three 4s -> 2 4 4 4.', 'One 1 and two 3s -> 1 3 3.'],
  }));
}

// 23. decrypt-string-from-alphabet-to-integer-mapping
{
  const solve = (s) => {
    let out = '';
    for (let i = 0; i < s.length;) {
      if (i + 2 < s.length && s[i + 2] === '#') {
        out += String.fromCharCode(96 + Number(s.slice(i, i + 2)));
        i += 3;
      } else {
        out += String.fromCharCode(96 + Number(s[i]));
        i++;
      }
    }
    return out;
  };
  const cases = ['10#11#12', '1326#', '25#', '123456789'];
  for (let i = 0; i < 16; i++) {
    let s = '';
    for (let j = 0; j < 2 + rnd(8); j++) {
      const v = 1 + rnd(26);
      s += v >= 10 ? `${v}#` : `${v}`;
    }
    cases.push(s);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();i=0;out=[]\nwhile i<len(s):\n    if i+2<len(s) and s[i+2]=='#':out.append(chr(96+int(s[i:i+2])));i+=3\n    else:out.append(chr(96+int(s[i])));i+=1\nprint(''.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();StringBuilder sb=new StringBuilder();for(int i=0;i<s.length();){if(i+2<s.length()&&s.charAt(i+2)=='#'){sb.append((char)(96+Integer.parseInt(s.substring(i,i+2))));i+=3;}else{sb.append((char)(96+s.charAt(i)-'0'));i++;}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s,out;if(!(cin>>s))return 0;for(size_t i=0;i<s.size();){if(i+2<s.size()&&s[i+2]=='#'){out+=char(96+stoi(s.substr(i,2)));i+=3;}else{out+=char(96+s[i]-'0');i++;}}cout<<out<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[1005];\nint main(void){if(scanf("%1000s",s)!=1)return 0;int n=strlen(s);for(int i=0;i<n;){if(i+2<n&&s[i+2]=='#'){putchar(96+(s[i]-'0')*10+(s[i+1]-'0'));i+=3;}else{putchar(96+s[i]-'0');i++;}}putchar(10);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'decrypt-string-from-alphabet-to-integer-mapping', title: 'Decrypt String from Alphabet to Integer Mapping',
    description: 'Map "1".."9" to a..i and "10#".."26#" to j..z.',
    inputFormat: 'Encoded string s.', outputFormat: 'Decoded string.', constraints: '1 <= s.length <= 1000',
    primaryTopicId: 'strings', subtopicId: 'strings.traversal', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("96+", "97+"),
      java: rs.java.replace("96+", "97+"),
      cpp: rs.cpp.replace("96+", "97+"),
      c: rs.c.replace("96+", "97+"),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"10#"->j, "11#"->k, "1"->a, "2"->b.', '"1"->a, "3"->c, "26#"->z.'],
  }));
}

// 24. count-the-number-of-good-subsequences (placed here cleanly)
{
  const MOD = 1000000007n;
  const modPow = (a, e) => {
    let r = 1n, b = BigInt(a) % MOD, p = BigInt(e);
    while (p > 0n) { if (p & 1n) r = (r * b) % MOD; b = (b * b) % MOD; p >>= 1n; }
    return r;
  };
  const solve = (s) => {
    const cnt = Array(26).fill(0);
    for (const c of s) cnt[c.charCodeAt(0) - 97]++;
    const mx = Math.max(...cnt);
    const fact = [1n], inv = [1n];
    for (let i = 1; i <= mx; i++) fact[i] = (fact[i - 1] * BigInt(i)) % MOD;
    inv[mx] = modPow(fact[mx], MOD - 2n);
    for (let i = mx; i >= 1; i--) inv[i - 1] = (inv[i] * BigInt(i)) % MOD;
    const C = (n, k) => (fact[n] * inv[k] % MOD) * inv[n - k] % MOD;
    let ans = 0n;
    for (let f = 1; f <= mx; f++) {
      let cur = 1n;
      for (const c of cnt) if (c >= f) cur = (cur * (1n + C(c, f))) % MOD;
      ans = (ans + cur - 1n + MOD) % MOD;
    }
    return String(ans);
  };
  const cases = ['aabb', 'leet', 'abcd', 'aaaa'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => String.fromCharCode(97 + rnd(5))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();M=10**9+7;cnt=[s.count(chr(97+i)) for i in range(26)];mx=max(cnt)\nf=[1]*(mx+1)\nfor i in range(1,mx+1):f[i]=f[i-1]*i%M\ninv=[1]*(mx+1);inv[mx]=pow(f[mx],M-2,M)\nfor i in range(mx,0,-1):inv[i-1]=inv[i]*i%M\nans=0\nfor k in range(1,mx+1):\n    cur=1\n    for c in cnt:\n        if c>=k:cur=cur*(1+f[c]*inv[k]%M*inv[c-k])%M\n    ans=(ans+cur-1)%M\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{\n    static final long M=1000000007L;\n    static long mp(long a,long e){long r=1;while(e>0){if((e&1)==1)r=r*a%M;a=a*a%M;e>>=1;}return r;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]cnt=new int[26];int mx=0;for(int i=0;i<s.length();i++){int v=++cnt[s.charAt(i)-'a'];if(v>mx)mx=v;}long[]f=new long[mx+1],inv=new long[mx+1];f[0]=1;for(int i=1;i<=mx;i++)f[i]=f[i-1]*i%M;inv[mx]=mp(f[mx],M-2);for(int i=mx;i>=1;i--)inv[i-1]=inv[i]*i%M;long ans=0;for(int k=1;k<=mx;k++){long cur=1;for(int c:cnt)if(c>=k)cur=cur*(1+f[c]*inv[k]%M*inv[c-k]%M)%M;ans=(ans+cur-1+M)%M;}System.out.println(ans);}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nconst long long M=1000000007LL;\nlong long mp(long long a,long long e){long long r=1;while(e){if(e&1)r=r*a%M;a=a*a%M;e>>=1;}return r;}\nint main(){string s;if(!(cin>>s))return 0;int cnt[26]={0},mx=0;for(char c:s)mx=max(mx,++cnt[c-'a']);vector<long long>f(mx+1,1),inv(mx+1,1);for(int i=1;i<=mx;i++)f[i]=f[i-1]*i%M;inv[mx]=mp(f[mx],M-2);for(int i=mx;i>=1;i--)inv[i-1]=inv[i]*i%M;long long ans=0;for(int k=1;k<=mx;k++){long long cur=1;for(int c:cnt)if(c>=k)cur=cur*(1+f[c]*inv[k]%M*inv[c-k]%M)%M;ans=(ans+cur-1+M)%M;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#define M 1000000007LL\nchar s[10005];long long f[10005],inv[10005];\nlong long mp(long long a,long long e){long long r=1;while(e){if(e&1)r=r*a%M;a=a*a%M;e>>=1;}return r;}\nint main(void){if(scanf("%10000s",s)!=1)return 0;int cnt[26]={0},mx=0;for(int i=0;s[i];i++){int v=++cnt[s[i]-'a'];if(v>mx)mx=v;}f[0]=1;for(int i=1;i<=mx;i++)f[i]=f[i-1]*i%M;inv[mx]=mp(f[mx],M-2);for(int i=mx;i>=1;i--)inv[i-1]=inv[i]*i%M;long long ans=0;for(int k=1;k<=mx;k++){long long cur=1;for(int i=0;i<26;i++)if(cnt[i]>=k)cur=cur*(1+f[cnt[i]]*inv[k]%M*inv[cnt[i]-k]%M)%M;ans=(ans+cur-1+M)%M;}printf("%lld\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'count-the-number-of-good-subsequences', title: 'Count the Number of Good Subsequences',
    description: 'Count non-empty subsequences of s where every character present appears with the exact same frequency, modulo 10^9 + 7.',
    inputFormat: 'Single lowercase string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^4',
    primaryTopicId: 'hashing', subtopicId: 'hashing.frequency-map', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('cur-1', 'cur'),
      java: rs.java.replace('cur-1+M', 'cur'),
      cpp: rs.cpp.replace('cur-1+M', 'cur'),
      c: rs.c.replace('cur-1+M', 'cur'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['11 good subsequences in "aabb".', '12 good subsequences in "leet".'],
  }));
}

// 25. contain-virus
{
  const solve = (grid) => {
    const m = grid.length, n = grid[0].length;
    const g = grid.map(r => [...r]);
    const ds = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let walls = 0;
    while (true) {
      const vis = Array.from({ length: m }, () => Array(n).fill(false));
      const regs = [];
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
        if (g[i][j] === 1 && !vis[i][j]) {
          const cells = [], front = new Set();
          let w = 0;
          const q = [[i, j]];
          vis[i][j] = true;
          while (q.length) {
            const [r, c] = q.shift();
            cells.push([r, c]);
            for (const [dr, dc] of ds) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
                if (g[nr][nc] === 0) { w++; front.add(nr * n + nc); }
                else if (g[nr][nc] === 1 && !vis[nr][nc]) { vis[nr][nc] = true; q.push([nr, nc]); }
              }
            }
          }
          regs.push({ cells, front, w });
        }
      }
      if (!regs.length) break;
      let bi = 0;
      for (let i = 1; i < regs.length; i++) if (regs[i].front.size > regs[bi].front.size) bi = i;
      if (regs[bi].front.size === 0) break;
      walls += regs[bi].w;
      for (let i = 0; i < regs.length; i++) {
        if (i === bi) for (const [r, c] of regs[i].cells) g[r][c] = 2;
        else for (const k of regs[i].front) g[Math.floor(k / n)][k % n] = 1;
      }
    }
    return String(walls);
  };
  const cases = [
    [[0, 1, 0, 0, 0, 0, 0, 1], [0, 1, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 0, 0]],
    [[1, 1, 1], [1, 0, 1], [1, 1, 1]],
    [[1, 1, 1, 0, 0, 0, 0, 0, 0], [1, 0, 1, 0, 1, 1, 1, 1, 1], [1, 1, 1, 0, 0, 0, 0, 0, 0]],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 3 + rnd(4), n = 3 + rnd(5);
    const g = Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd(4) === 0 ? 1 : 0)));
    g[0][0] = 1;
    cases.push(g);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];ans=0\nwhile True:\n    vis=[[0]*n for _ in range(m)];regs=[]\n    for i in range(m):\n        for j in range(n):\n            if g[i][j]==1 and not vis[i][j]:\n                vis[i][j]=1;q=deque([(i,j)]);cs=[];fr=set();w=0\n                while q:\n                    r,c=q.popleft();cs.append((r,c))\n                    for dr,dc in ((1,0),(-1,0),(0,1),(0,-1)):\n                        nr,nc=r+dr,c+dc\n                        if 0<=nr<m and 0<=nc<n:\n                            if g[nr][nc]==0:w+=1;fr.add((nr,nc))\n                            elif g[nr][nc]==1 and not vis[nr][nc]:vis[nr][nc]=1;q.append((nr,nc))\n                regs.append((len(fr),w,cs,fr))\n    if not regs:break\n    bi=max(range(len(regs)),key=lambda i:regs[i][0])\n    if regs[bi][0]==0:break\n    ans+=regs[bi][1]\n    for idx,(_,_,cs,fr) in enumerate(regs):\n        if idx==bi:\n            for r,c in cs:g[r][c]=2\n        else:\n            for r,c in fr:g[r][c]=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]g=new int[m][n];for(int i=0;i<m;i++)for(int j=0;j<n;j++)g[i][j]=sc.nextInt();int ans=0;int[][]ds={{1,0},{-1,0},{0,1},{0,-1}};while(true){boolean[][]vis=new boolean[m][n];List<List<int[]>>csL=new ArrayList<>();List<Set<Integer>>frL=new ArrayList<>();List<Integer>wL=new ArrayList<>();for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==1&&!vis[i][j]){vis[i][j]=true;ArrayDeque<int[]>q=new ArrayDeque<>();q.add(new int[]{i,j});List<int[]>cs=new ArrayList<>();Set<Integer>fr=new HashSet<>();int w=0;while(!q.isEmpty()){int[]u=q.poll();cs.add(u);for(int[]d:ds){int nr=u[0]+d[0],nc=u[1]+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n){if(g[nr][nc]==0){w++;fr.add(nr*n+nc);}else if(g[nr][nc]==1&&!vis[nr][nc]){vis[nr][nc]=true;q.add(new int[]{nr,nc});}}}}csL.add(cs);frL.add(fr);wL.add(w);}if(csL.isEmpty())break;int bi=0;for(int i=1;i<frL.size();i++)if(frL.get(i).size()>frL.get(bi).size())bi=i;if(frL.get(bi).isEmpty())break;ans+=wL.get(bi);for(int i=0;i<csL.size();i++){if(i==bi)for(int[]u:csL.get(i))g[u[0]][u[1]]=2;else for(int k:frL.get(i))g[k/n][k%n]=1;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <set>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>g(m,vector<int>(n));for(int i=0;i<m;i++)for(int j=0;j<n;j++)cin>>g[i][j];int ans=0,ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}};while(1){vector<vector<int>>vis(m,vector<int>(n,0));vector<vector<pair<int,int>>>csL;vector<set<int>>frL;vector<int>wL;for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==1&&!vis[i][j]){vis[i][j]=1;queue<pair<int,int>>q;q.push({i,j});vector<pair<int,int>>cs;set<int>fr;int w=0;while(!q.empty()){auto[r,c]=q.front();q.pop();cs.push_back({r,c});for(auto&d:ds){int nr=r+d[0],nc=c+d[1];if(nr>=0&&nr<m&&nc>=0&&nc<n){if(g[nr][nc]==0){w++;fr.insert(nr*n+nc);}else if(g[nr][nc]==1&&!vis[nr][nc]){vis[nr][nc]=1;q.push({nr,nc});}}}}csL.push_back(cs);frL.push_back(fr);wL.push_back(w);}if(csL.empty())break;int bi=0;for(size_t i=1;i<frL.size();i++)if(frL[i].size()>frL[bi].size())bi=i;if(frL[bi].empty())break;ans+=wL[bi];for(size_t i=0;i<csL.size();i++){if((int)i==bi)for(auto&u:csL[i])g[u.first][u.second]=2;else for(int k:frL[i])g[k/n][k%n]=1;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint g[55][55],vis[55][55],qr[2505],qc[2505],cs[2505][2505],csn[2505],fr[2505][2505],frn[2505],wl[2505],mark[2505];\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)scanf("%d",&g[i][j]);int ans=0,ds[4][2]={{1,0},{-1,0},{0,1},{0,-1}},uid=1;while(1){for(int i=0;i<m;i++)for(int j=0;j<n;j++)vis[i][j]=0;int rn=0;for(int i=0;i<m;i++)for(int j=0;j<n;j++)if(g[i][j]==1&&!vis[i][j]){vis[i][j]=1;int h=0,t=0;qr[t]=i;qc[t++]=j;csn[rn]=0;frn[rn]=0;wl[rn]=0;uid++;while(h<t){int r=qr[h],c=qc[h++];cs[rn][csn[rn]++]=r*n+c;for(int k=0;k<4;k++){int nr=r+ds[k][0],nc=c+ds[k][1];if(nr>=0&&nr<m&&nc>=0&&nc<n){int id=nr*n+nc;if(g[nr][nc]==0){wl[rn]++;if(mark[id]!=uid){mark[id]=uid;fr[rn][frn[rn]++]=id;}}else if(g[nr][nc]==1&&!vis[nr][nc]){vis[nr][nc]=1;qr[t]=nr;qc[t++]=nc;}}}}rn++;}if(!rn)break;int bi=0;for(int i=1;i<rn;i++)if(frn[i]>frn[bi])bi=i;if(!frn[bi])break;ans+=wl[bi];for(int i=0;i<rn;i++){if(i==bi)for(int k=0;k<csn[i];k++){int u=cs[i][k];g[u/n][u%n]=2;}else for(int k=0;k<frn[i];k++){int u=fr[i][k];g[u/n][u%n]=1;}}}printf("%d\\n",ans);return 0;}\n`,
  };
  beginnerLegacyRepairBatch13F.push(buildBegSpec({
    slug: 'contain-virus', title: 'Contain Virus',
    description: 'Each night quarantine the viral region threatening the most uninfected cells; remaining regions spread. Return total walls built.',
    inputFormat: 'Line 1: m n. Next m lines: n bits.', outputFormat: 'Single integer.', constraints: '1 <= m, n <= 50',
    primaryTopicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['graph-bfs'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('regs[i][0]', 'regs[i][1]'),
      java: rs.java.replace('frL.get(i).size()>frL.get(bi).size()', 'wL.get(i)>wL.get(bi)'),
      cpp: rs.cpp.replace('frL[i].size()>frL[bi].size()', 'wL[i]>wL[bi]'),
      c: rs.c.replace('frn[i]>frn[bi]', 'wl[i]>wl[bi]'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['10 walls contain the virus.', '4 walls around center 0.'],
  }));
}

module.exports = { beginnerLegacyRepairBatch13F };
