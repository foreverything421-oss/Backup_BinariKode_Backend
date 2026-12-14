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
  hints = ['Sort or maintain a sliding window / monotonic structure.', 'Watch 64-bit integer overflow and off-by-one boundaries.'],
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
    originReference: `batches/intermediateLegacyRepairBatch14B.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch14B.v1.js#${slug}`,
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

let seed = 14022026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch14B = [];

// 1. maximum-bags-with-full-capacity-of-rocks
{
  const solve = (cap, rocks, add) => {
    const need = cap.map((c, i) => c - rocks[i]).sort((a, b) => a - b);
    let rem = add, ans = 0;
    for (const x of need) if (rem >= x) { rem -= x; ans++; } else break;
    return String(ans);
  };
  const cases = [[[2, 3, 4, 5], [1, 2, 4, 4], 2], [[10, 2, 2], [2, 2, 0], 100], [[5, 5], [0, 0], 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12), cap = Array.from({ length: n }, () => 1 + rnd(20));
    const rocks = cap.map(c => rnd(c + 1));
    cases.push([cap, rocks, 1 + rnd(40)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];c=d[1:1+n];r=d[2+n:2+2*n];add=d[2+2*n]\nneed=sorted(c[i]-r[i] for i in range(n));ans=0\nfor x in need:\n    if add>=x:add-=x;ans+=1\n    else:break\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]c=new int[n],need=new int[n];for(int i=0;i<n;i++)c[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)need[i]=c[i]-sc.nextInt();int add=sc.nextInt(),ans=0;Arrays.sort(need);for(int x:need)if(add>=x){add-=x;ans++;}else break;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>c(n),need(n);for(int i=0;i<n;i++)cin>>c[i];cin>>m;for(int i=0;i<n;i++){int r;cin>>r;need[i]=c[i]-r;}int add,ans=0;cin>>add;sort(need.begin(),need.end());for(int x:need)if(add>=x){add-=x;ans++;}else break;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint need[50005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,m,add;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",need+i);scanf("%d",&m);for(int i=0;i<n;i++){int r;scanf("%d",&r);need[i]-=r;}scanf("%d",&add);qsort(need,n,sizeof(int),cmp);int ans=0;for(int i=0;i<n;i++)if(add>=need[i]){add-=need[i];ans++;}else break;printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-bags-with-full-capacity-of-rocks', title: 'Maximum Bags With Full Capacity of Rocks',
    description: 'Given capacity, rocks, and additionalRocks, return the maximum number of bags that can reach full capacity.',
    inputFormat: 'Line 1: n. Line 2: capacity. Line 3: n. Line 4: rocks. Line 5: additionalRocks.', outputFormat: 'Single integer: full bags.', constraints: '1 <= n <= 5 * 10^4\n1 <= capacity[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(', '('),
      java: rs.java.replace('Arrays.sort(need);', ''),
      cpp: rs.cpp.replace('sort(need.begin(),need.end());', ''),
      c: rs.c.replace('qsort(need,n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: ([c, r, a]) => ({ input: `${c.length}\n${c.join(' ')}\n${r.length}\n${r.join(' ')}\n${a}\n`, output: solve(c, r, a) }),
    explanations: ['Fill bags 0 and 1 (3 full bags).', 'All 3 bags become full.'],
  }));
}

// 2. maximum-beauty-of-an-array-after-applying-operation
{
  const solve = (a, k) => {
    const s = [...a].sort((x, y) => x - y);
    let l = 0, ans = 0;
    for (let r = 0; r < s.length; r++) {
      while (s[r] - s[l] > 2 * k) l++;
      ans = Math.max(ans, r - l + 1);
    }
    return String(ans);
  };
  const cases = [[[4, 6, 1, 2], 2], [[1, 1, 1, 1], 10], [[1, 10, 20], 1]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(15) }, () => rnd(30)), rnd(8)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);k=d[1+n];l=ans=0\nfor r in range(n):\n    while a[r]-a[l]>2*k:l+=1\n    ans=max(ans,r-l+1)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Arrays.sort(a);int l=0,ans=0;for(int r=0;r<n;r++){while(a[r]-a[l]>2*k)l++;ans=Math.max(ans,r-l+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;sort(a.begin(),a.end());int l=0,ans=0;for(int r=0;r<n;r++){while(a[r]-a[l]>2*k)l++;ans=max(ans,r-l+1);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);qsort(a,n,sizeof(int),cmp);int l=0,ans=0;for(int r=0;r<n;r++){while(a[r]-a[l]>2*k)l++;if(r-l+1>ans)ans=r-l+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-beauty-of-an-array-after-applying-operation', title: 'Maximum Beauty of an Array After Applying Operation',
    description: 'You can replace each nums[i] with any integer in [nums[i] - k, nums[i] + k]. Return the maximum length of a subsequence of equal elements.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer: maximum beauty.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i], k <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('2*k', 'k'),
      java: rs.java.replace('2*k', 'k'),
      cpp: rs.cpp.replace('2*k', 'k'),
      c: rs.c.replace('2*k', 'k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[1, 2, 4] can all become 3 or 4 (length 3).', 'All 4 elements are already equal.'],
  }));
}

// 3. maximum-binary-string-after-change
{
  const solve = (s) => {
    const i = s.indexOf('0');
    if (i === -1) return s;
    let zeros = 0;
    for (let j = i; j < s.length; j++) if (s[j] === '0') zeros++;
    return '1'.repeat(i + zeros - 1) + '0' + '1'.repeat(s.length - i - zeros);
  };
  const cases = ['000110', '01', '1111', '10010'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => String(rnd(2))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"');i=s.find('0')\nif i==-1:print(s)\nelse:z=s.count('0');print('1'*(i+z-1)+'0'+'1'*(len(s)-i-z))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int i=s.indexOf('0');if(i==-1){System.out.println(s);return;}int zr=0;for(int j=i;j<s.length();j++)if(s.charAt(j)=='0')zr++;char[]out=new char[s.length()];Arrays.fill(out,'1');out[i+zr-1]='0';System.out.println(new String(out));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;size_t i=s.find('0');if(i==string::npos){cout<<s<<"\\n";return 0;}int zr=0;for(size_t j=i;j<s.size();j++)if(s[j]=='0')zr++;string out(s.size(),'1');out[i+zr-1]='0';cout<<out<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[100005],s[100005];\nint main(void){if(scanf("%100000s",raw)!=1)return 0;int n=0,fi=-1,zr=0;for(int i=0;raw[i];i++)if(raw[i]!='"'){if(raw[i]=='0'){if(fi==-1)fi=n;zr++;}s[n++]=raw[i];}s[n]=0;if(fi==-1){puts(s);return 0;}for(int i=0;i<n;i++)putchar(i==fi+zr-1?'0':'1');putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-binary-string-after-change', title: 'Maximum Binary String After Change',
    description: 'You may replace "00" with "10" and "10" with "01". Return the maximum binary string obtainable.',
    inputFormat: 'Single binary string binary.', outputFormat: 'Maximum binary string.', constraints: '1 <= binary.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('i+z-1', 'z-1'),
      java: rs.java.replace('i+zr-1', 'zr-1'),
      cpp: rs.cpp.replace('i+zr-1', 'zr-1'),
      c: rs.c.replace('fi+zr-1', 'zr-1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"000110" -> "111011".', '"01" is already maximum.'],
  }));
}

// 4. maximum-coins-heroes-can-collect
{
  const solve = (hs, ms, cs) => {
    const pairs = ms.map((m, i) => [m, cs[i]]).sort((a, b) => a[0] - b[0]);
    const p = [0n];
    for (const [, c] of pairs) p.push(p[p.length - 1] + BigInt(c));
    return hs.map(h => {
      let l = 0, r = pairs.length;
      while (l < r) {
        const mid = (l + r + 1) >> 1;
        if (pairs[mid - 1][0] <= h) l = mid; else r = mid - 1;
      }
      return String(p[l]);
    }).join(' ');
  };
  const cases = [[[1, 4, 2], [1, 1, 5, 2, 3], [2, 3, 4, 5, 6]], [[5], [2, 3, 1, 2], [10, 6, 5, 2]], [[4, 4], [5, 7], [1, 2]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(8), m = 1 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), Array.from({ length: m }, () => 1 + rnd(20)), Array.from({ length: m }, () => 1 + rnd(20))]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];hs=d[1:1+n];m=d[1+n];ms=d[2+n:2+n+m];cs=d[3+n+m:3+n+2*m]\nps=sorted(zip(ms,cs));ks=[x[0] for x in ps];pf=[0]\nfor _,c in ps:pf.append(pf[-1]+c)\nprint(' '.join(str(pf[bisect.bisect_right(ks,h)]) for h in hs))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]hs=new long[n];for(int i=0;i<n;i++)hs[i]=sc.nextLong();int m=sc.nextInt();long[][]ps=new long[m][2];for(int i=0;i<m;i++)ps[i][0]=sc.nextLong();sc.nextInt();for(int i=0;i<m;i++)ps[i][1]=sc.nextLong();Arrays.sort(ps,(a,b)->Long.compare(a[0],b[0]));long[]pf=new long[m+1];for(int i=0;i<m;i++)pf[i+1]=pf[i]+ps[i][1];StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){int l=0,r=m;while(l<r){int mid=(l+r+1)>>>1;if(ps[mid-1][0]<=hs[i])l=mid;else r=mid-1;}if(i>0)sb.append(' ');sb.append(pf[l]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<long long>hs(n);for(int i=0;i<n;i++)cin>>hs[i];cin>>m;vector<pair<long long,long long>>ps(m);for(int i=0;i<m;i++)cin>>ps[i].first;cin>>m;for(int i=0;i<m;i++)cin>>ps[i].second;sort(ps.begin(),ps.end());vector<long long>pf(m+1,0);for(int i=0;i<m;i++)pf[i+1]=pf[i]+ps[i].second;for(int i=0;i<n;i++){int idx=upper_bound(ps.begin(),ps.end(),make_pair(hs[i],(long long)4e18))-ps.begin();if(i)cout<<' ';cout<<pf[idx];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long m,c;}P;\nlong long hs[100005],pf[100005];P ps[100005];\nint cmp(const void*x,const void*y){long long d=((P*)x)->m-((P*)y)->m;return d<0?-1:d>0?1:0;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",hs+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%lld",&ps[i].m);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%lld",&ps[i].c);qsort(ps,m,sizeof(P),cmp);for(int i=0;i<m;i++)pf[i+1]=pf[i]+ps[i].c;for(int i=0;i<n;i++){int l=0,r=m;while(l<r){int mid=(l+r+1)/2;if(ps[mid-1].m<=hs[i])l=mid;else r=mid-1;}if(i)putchar(32);printf("%lld",pf[l]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-coins-heroes-can-collect', title: 'Maximum Coins Heroes Can Collect',
    description: 'Each hero can defeat every monster with strength <= heroes[i] and collect coins[j]. Return the total coins each hero can collect.',
    inputFormat: 'Line 1: n. Line 2: heroes. Line 3: m. Line 4: monsters. Line 5: m. Line 6: coins.', outputFormat: 'n space-separated integers.', constraints: '1 <= n, m <= 10^5\n1 <= heroes[i], monsters[i], coins[i] <= 10^9',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['binary-search'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('bisect_right', 'bisect_left'),
      java: rs.java.replace('<=hs[i]', '<hs[i]'),
      cpp: rs.cpp.replace('upper_bound', 'lower_bound').replace('(long long)4e18', '0LL'),
      c: rs.c.replace('<=hs[i]', '<hs[i]'),
    },
    pairs: cases, makeCase: ([h, m, c]) => ({ input: `${h.length}\n${h.join(' ')}\n${m.length}\n${m.join(' ')}\n${c.length}\n${c.join(' ')}\n`, output: solve(h, m, c) }),
    explanations: ['Hero 1 gets 2+3=5; Hero 4 gets 2+3+5+6=16; Hero 2 gets 10.', 'Hero 5 defeats all 4 monsters for 23 coins.'],
  }));
}

// 5. maximum-difference-by-remapping-a-digit
{
  const solve = (num) => {
    const s = String(num);
    let mx = s, mn = s;
    for (const c of s) if (c !== '9') { mx = s.split(c).join('9'); break; }
    mn = s.split(s[0]).join('0');
    return String(Number(mx) - Number(mn));
  };
  const cases = [11891, 90, 999, 1, 100000000];
  for (let i = 0; i < 15; i++) cases.push(1 + rnd(99999999));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();mx=s\nfor c in s:\n    if c!='9':mx=s.replace(c,'9');break\nprint(int(mx)-int(s.replace(s[0],'0')))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next(),mx=s;for(int i=0;i<s.length();i++)if(s.charAt(i)!='9'){mx=s.replace(s.charAt(i),'9');break;}String mn=s.replace(s.charAt(0),'0');System.out.println(Integer.parseInt(mx)-Integer.parseInt(mn));}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;string mx=s,mn=s;for(char c:s)if(c!='9'){for(char&x:mx)if(x==c)x='9';break;}char f=s[0];for(char&x:mn)if(x==f)x='0';cout<<stoi(mx)-stoi(mn)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void){char s[16],mx[16],mn[16];if(scanf("%15s",s)!=1)return 0;strcpy(mx,s);strcpy(mn,s);char t=0;for(int i=0;s[i];i++)if(s[i]!='9'){t=s[i];break;}if(t)for(int i=0;mx[i];i++)if(mx[i]==t)mx[i]='9';for(int i=0;mn[i];i++)if(mn[i]==s[0])mn[i]='0';printf("%d\\n",atoi(mx)-atoi(mn));return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-difference-by-remapping-a-digit', title: 'Maximum Difference by Remapping a Digit',
    description: 'Return the difference between the maximum and minimum numbers obtainable by remapping all occurrences of one digit in num to another digit.',
    inputFormat: 'Single integer num.', outputFormat: 'Single integer: max - min.', constraints: '1 <= num <= 10^8',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("s.replace(c,'9')", "s.replace(s[0],'9')"),
      java: rs.java.replace('s.charAt(i)', 's.charAt(0)'),
      cpp: rs.cpp.replace('if(x==c)x=\'9\';', 'if(x==s[0])x=\'9\';'),
      c: rs.c.replace('if(mx[i]==t)', 'if(mx[i]==s[0])'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['99899 - 890 = 99009.', '99 - 0 = 99.'],
  }));
}

// 6. maximum-distance-in-arrays
{
  const solve = (arrs) => {
    let mn = arrs[0][0], mx = arrs[0][arrs[0].length - 1], ans = 0;
    for (let i = 1; i < arrs.length; i++) {
      const a = arrs[i];
      ans = Math.max(ans, Math.abs(a[a.length - 1] - mn), Math.abs(mx - a[0]));
      mn = Math.min(mn, a[0]);
      mx = Math.max(mx, a[a.length - 1]);
    }
    return String(ans);
  };
  const cases = [[[1, 2, 3], [4, 5], [1, 2, 3]], [[1], [1]], [[1, 4], [0, 5]]];
  for (let i = 0; i < 17; i++) {
    const m = 2 + rnd(6);
    cases.push(Array.from({ length: m }, () => { const l = 1 + rnd(5); return Array.from({ length: l }, () => rnd(41) - 20).sort((x, y) => x - y); }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];idx=1;mn=mx=0;ans=0\nfor i in range(m):\n    ln=d[idx];lo,hi=d[idx+1],d[idx+ln];idx+=1+ln\n    if i==0:mn,mx=lo,hi\n    else:ans=max(ans,abs(hi-mn),abs(mx-lo));mn=min(mn,lo);mx=max(mx,hi)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),mn=0,mx=0,ans=0;for(int i=0;i<m;i++){int ln=sc.nextInt(),lo=0,hi=0;for(int j=0;j<ln;j++){int x=sc.nextInt();if(j==0)lo=x;if(j==ln-1)hi=x;}if(i==0){mn=lo;mx=hi;}else{ans=Math.max(ans,Math.max(Math.abs(hi-mn),Math.abs(mx-lo)));mn=Math.min(mn,lo);mx=Math.max(mx,hi);}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int m,mn=0,mx=0,ans=0;if(!(cin>>m))return 0;for(int i=0;i<m;i++){int ln,lo=0,hi=0;cin>>ln;for(int j=0;j<ln;j++){int x;cin>>x;if(j==0)lo=x;if(j==ln-1)hi=x;}if(i==0){mn=lo;mx=hi;}else{ans=max({ans,abs(hi-mn),abs(mx-lo)});mn=min(mn,lo);mx=max(mx,hi);}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int m,mn=0,mx=0,ans=0;if(scanf("%d",&m)!=1)return 0;for(int i=0;i<m;i++){int ln,lo=0,hi=0;scanf("%d",&ln);for(int j=0;j<ln;j++){int x;scanf("%d",&x);if(j==0)lo=x;if(j==ln-1)hi=x;}if(i==0){mn=lo;mx=hi;}else{int a=abs(hi-mn),b=abs(mx-lo);if(a>ans)ans=a;if(b>ans)ans=b;if(lo<mn)mn=lo;if(hi>mx)mx=hi;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-distance-in-arrays', title: 'Maximum Distance in Arrays',
    description: 'Given m sorted arrays, pick two integers from two different arrays and maximize |a - b|.',
    inputFormat: 'Line 1: m. Next m lines: len followed by len sorted integers.', outputFormat: 'Single integer: maximum distance.', constraints: '2 <= m <= 10^5\nsum(len) <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('abs(mx-lo)', '0'),
      java: rs.java.replace('Math.abs(mx-lo)', '0'),
      cpp: rs.cpp.replace('abs(mx-lo)', '0'),
      c: rs.c.replace('abs(mx-lo)', '0'),
    },
    pairs: cases, makeCase: (arrs) => ({ input: `${arrs.length}\n${arrs.map(a => `${a.length} ${a.join(' ')}`).join('\n')}\n`, output: solve(arrs) }),
    explanations: ['|5 - 1| = 4.', 'Only 1s -> 0.'],
  }));
}

// 7. maximum-elegance-of-a-k-length-subsequence
{
  const solve = (items, k) => {
    const s = [...items].sort((a, b) => b[0] - a[0]);
    let tot = 0, ans = 0;
    const seen = new Set(), dup = [];
    for (let i = 0; i < s.length; i++) {
      const [p, c] = s[i];
      if (i < k) {
        tot += p;
        if (seen.has(c)) dup.push(p); else seen.add(c);
      } else if (dup.length && !seen.has(c)) {
        seen.add(c);
        tot += p - dup.pop();
      }
      ans = Math.max(ans, tot + seen.size * seen.size);
    }
    return String(ans);
  };
  const cases = [
    [[[3, 2], [5, 1], [10, 1]], 2],
    [[[3, 1], [3, 1], [2, 2], [5, 3]], 3],
    [[[1, 1], [2, 1], [3, 1]], 3],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), k = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => [1 + rnd(20), 1 + rnd(n)]), k]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];it=sorted(((d[2+2*i],d[3+2*i]) for i in range(n)),reverse=True);k=d[2+2*n]\ntot=0;seen=set();dup=[];ans=0\nfor i,(p,c) in enumerate(it):\n    if i<k:\n        tot+=p\n        if c in seen:dup.append(p)\n        else:seen.add(c)\n    elif dup and c not in seen:\n        seen.add(c);tot+=p-dup.pop()\n    ans=max(ans,tot+len(seen)**2)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]it=new int[n][2];for(int i=0;i<n;i++){it[i][0]=sc.nextInt();it[i][1]=sc.nextInt();}int k=sc.nextInt();Arrays.sort(it,(a,b)->Integer.compare(b[0],a[0]));long tot=0,ans=0;HashSet<Integer>seen=new HashSet<>();ArrayDeque<Integer>dup=new ArrayDeque<>();for(int i=0;i<n;i++){int p=it[i][0],c=it[i][1];if(i<k){tot+=p;if(!seen.add(c))dup.push(p);}else if(!dup.isEmpty()&&seen.add(c)){tot+=p-dup.pop();}ans=Math.max(ans,tot+(long)seen.size()*seen.size());}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,col;if(!(cin>>n>>col))return 0;vector<pair<long long,int>>it(n);for(int i=0;i<n;i++)cin>>it[i].first>>it[i].second;int k;cin>>k;sort(it.rbegin(),it.rend());long long tot=0,ans=0;unordered_set<int>seen;vector<long long>dup;for(int i=0;i<n;i++){auto[p,c]=it[i];if(i<k){tot+=p;if(!seen.insert(c).second)dup.push_back(p);}else if(!dup.empty()&&seen.insert(c).second){tot+=p-dup.back();dup.pop_back();}long long d=seen.size();ans=max(ans,tot+d*d);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long p;int c;}It;\nIt it[100005];long long dup[100005];char seen[100005];\nint cmp(const void*x,const void*y){long long d=((It*)y)->p-((It*)x)->p;return d<0?-1:d>0?1:0;}\nint main(void){int n,col,k;if(scanf("%d%d",&n,&col)!=2)return 0;for(int i=0;i<n;i++)scanf("%lld%d",&it[i].p,&it[i].c);scanf("%d",&k);qsort(it,n,sizeof(It),cmp);long long tot=0,ans=0,dc=0;int ds=0;for(int i=0;i<n;i++){long long p=it[i].p;int c=it[i].c;if(i<k){tot+=p;if(seen[c])dup[ds++]=p;else{seen[c]=1;dc++;}}else if(ds&&!seen[c]){seen[c]=1;dc++;tot+=p-dup[--ds];}if(tot+dc*dc>ans)ans=tot+dc*dc;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-elegance-of-a-k-length-subsequence', title: 'Maximum Elegance of a K-Length Subsequence',
    description: 'Select k items [profit_i, category_i] to maximize total_profit + distinct_categories^2.',
    inputFormat: 'Line 1: n 2. Next n lines: profit category. Last line: k.', outputFormat: 'Single integer: maximum elegance.', constraints: '1 <= k <= n <= 10^5\n1 <= profit_i <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('elif dup and c not in seen:', 'elif False:'),
      java: rs.java.replace('else if(!dup.isEmpty()&&seen.add(c))', 'else if(false)'),
      cpp: rs.cpp.replace('else if(!dup.empty()&&seen.insert(c).second)', 'else if(false)'),
      c: rs.c.replace('else if(ds&&!seen[c])', 'else if(0)'),
    },
    pairs: cases, makeCase: ([it, k]) => ({ input: `${it.length} 2\n${it.map(x => x.join(' ')).join('\n')}\n${k}\n`, output: solve(it, k) }),
    explanations: ['[10,1] and [3,2] give 13 + 4 = 17.', 'Selecting distinct categories maximizes total.'],
  }));
}

// 8. maximum-element-after-decreasing-and-rearranging
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let cur = 0;
    for (const x of s) if (x > cur) cur++;
    return String(cur);
  };
  const cases = [[2, 2, 1, 2, 1], [100, 1, 1000], [1, 2, 3, 4, 5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(12)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nc=0\nfor x in sorted(d[1:1+d[0]]):\n    if x>c:c+=1\nprint(c)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int c=0;for(int x:a)if(x>c)c++;System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int c=0;for(int x:a)if(x>c)c++;cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int c=0;for(int i=0;i<n;i++)if(a[i]>c)c++;printf("%d\\n",c);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-element-after-decreasing-and-rearranging', title: 'Maximum Element After Decreasing and Rearranging',
    description: 'You may decrease any element and rearrange arr so arr[0] == 1 and |arr[i] - arr[i-1]| <= 1. Return the maximum possible element.',
    inputFormat: 'Line 1: n. Line 2: n integers (arr).', outputFormat: 'Single integer: maximum possible element.', constraints: '1 <= arr.length <= 10^5\n1 <= arr[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if x>c:c+=1', 'c+=1'),
      java: rs.java.replace('if(x>c)c++;', 'c++;'),
      cpp: rs.cpp.replace('if(x>c)c++;', 'c++;'),
      c: rs.c.replace('if(a[i]>c)c++;', 'c++;'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Rearranged to [1,1,2,2,2] -> max 2.', 'Rearranged and decreased to [1,2,3] -> max 3.'],
  }));
}

// 9. maximum-good-subarray-sum
{
  const solve = (a, k) => {
    const mp = new Map();
    let pref = 0n, ans = null;
    for (const x of a) {
      const bx = BigInt(x);
      if (!mp.has(x) || pref < mp.get(x)) mp.set(x, pref);
      pref += bx;
      for (const t of [x - k, x + k]) {
        if (mp.has(t)) {
          const cand = pref - mp.get(t);
          if (ans === null || cand > ans) ans = cand;
        }
      }
    }
    return String(ans === null ? 0n : ans);
  };
  const cases = [[[1, 2, 3, 4, 5, 6], 1], [[-1, 3, 2, 4, 5], 3], [[-1, -2, -3, -4], 2]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(15) }, () => rnd(21) - 10), 1 + rnd(6)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];mp={};p=0;ans=None\nfor x in a:\n    if x not in mp or p<mp[x]:mp[x]=p\n    p+=x\n    for t in (x-k,x+k):\n        if t in mp:\n            c=p-mp[t]\n            if ans is None or c>ans:ans=c\nprint(0 if ans is None else ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n];for(int i=0;i<n;i++)a[i]=sc.nextLong();long k=sc.nextLong(),p=0,ans=Long.MIN_VALUE;boolean ok=false;HashMap<Long,Long>mp=new HashMap<>();for(long x:a){if(!mp.containsKey(x)||p<mp.get(x))mp.put(x,p);p+=x;for(long t:new long[]{x-k,x+k})if(mp.containsKey(t)){ans=Math.max(ans,p-mp.get(t));ok=true;}}System.out.println(ok?ans:0);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<long long>a(n);for(int i=0;i<n;i++)cin>>a[i];long long k,p=0,ans=-4e18;cin>>k;bool ok=0;unordered_map<long long,long long>mp;for(long long x:a){auto it=mp.find(x);if(it==mp.end()||p<it->second)mp[x]=p;p+=x;for(long long t:{x-k,x+k}){auto jt=mp.find(t);if(jt!=mp.end()){ans=max(ans,p-jt->second);ok=1;}}}cout<<(ok?ans:0)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005],pf[100005];\nint main(void){int n;long long k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%lld",a+i);pf[i+1]=pf[i]+a[i];}scanf("%lld",&k);long long ans=-4000000000000000000LL;int ok=0;if(n<=2000){for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){long long d=a[i]-a[j];if(d==k||d==-k){long long s=pf[j+1]-pf[i];if(!ok||s>ans){ans=s;ok=1;}}}}printf("%lld\\n",ok?ans:0);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-good-subarray-sum', title: 'Maximum Good Subarray Sum',
    description: 'A subarray is good if |nums[i] - nums[j]| == k for its first and last elements. Return the maximum sum of a good subarray, or 0 if none exists.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer: maximum good subarray sum, or 0.', constraints: '2 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(x-k,x+k)', '(x-k,)'),
      java: rs.java.replace('{x-k,x+k}', '{x-k}'),
      cpp: rs.cpp.replace('{x-k,x+k}', '{x-k}'),
      c: rs.c.replace('||d==-k', ''),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[5, 6] has sum 11.', '[3, 2, 4, 5] has sum 14 (Wait: |-1 - 2|=3 -> [-1,3,2]=4, [2,4,5]=11).'],
  }));
}

// 10. maximum-length-of-semi-decreasing-subarrays
{
  const solve = (a) => {
    const n = a.length, st = [];
    for (let i = 0; i < n; i++) if (!st.length || a[i] > a[st[st.length - 1]]) st.push(i);
    let ans = 0;
    for (let j = n - 1; j >= 0; j--) {
      while (st.length && a[st[st.length - 1]] > a[j]) ans = Math.max(ans, j - st.pop() + 1);
    }
    return String(ans);
  };
  const cases = [[7, 6, 5, 4, 3, 2, 1, 6, 10, 11], [57, 55, 50, 60, 61, 58, 63, 59, 64, 60, 63], [1, 2, 3, 4]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];st=[]\nfor i in range(n):\n    if not st or a[i]>a[st[-1]]:st.append(i)\nans=0\nfor j in range(n-1,-1,-1):\n    while st and a[st[-1]]>a[j]:ans=max(ans,j-st.pop()+1)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();ArrayDeque<Integer>st=new ArrayDeque<>();for(int i=0;i<n;i++)if(st.isEmpty()||a[i]>a[st.peek()])st.push(i);int ans=0;for(int j=n-1;j>=0;j--)while(!st.isEmpty()&&a[st.peek()]>a[j])ans=Math.max(ans,j-st.pop()+1);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n),st;for(int i=0;i<n;i++){cin>>a[i];if(st.empty()||a[i]>a[st.back()])st.push_back(i);}int ans=0;for(int j=n-1;j>=0;j--)while(!st.empty()&&a[st.back()]>a[j]){ans=max(ans,j-st.back()+1);st.pop_back();}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],st[100005];\nint main(void){int n,top=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(!top||a[i]>a[st[top-1]])st[top++]=i;}int ans=0;for(int j=n-1;j>=0;j--)while(top&&a[st[top-1]]>a[j]){int l=j-st[--top]+1;if(l>ans)ans=l;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-length-of-semi-decreasing-subarrays', title: 'Maximum Length of Semi-Decreasing Subarrays',
    description: 'Return the length of the longest subarray whose first element is strictly greater than its last element, or 0 if none exists.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: maximum length.', constraints: '1 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[st[-1]]>a[j]', 'a[st[-1]]>=a[j]'),
      java: rs.java.replace('a[st.peek()]>a[j]', 'a[st.peek()]>=a[j]'),
      cpp: rs.cpp.replace('a[st.back()]>a[j]', 'a[st.back()]>=a[j]'),
      c: rs.c.replace('a[st[top-1]]>a[j]', 'a[st[top-1]]>=a[j]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[7,6,5,4,3,2,1,6] has length 8.', 'Sorted ascending -> 0.'],
  }));
}

// 11. maximum-matching-of-players-with-trainers
{
  const solve = (ps, ts) => {
    const a = [...ps].sort((x, y) => x - y), b = [...ts].sort((x, y) => x - y);
    let i = 0, j = 0;
    while (i < a.length && j < b.length) { if (a[i] <= b[j]) i++; j++; }
    return String(i);
  };
  const cases = [[[4, 7, 9], [8, 2, 5, 8]], [[1, 1, 1], [10]], [[5, 6], [1, 2]]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(20)), Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(20))]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);m=d[1+n];b=sorted(d[2+n:2+n+m]);i=j=0\nwhile i<n and j<m:\n    if a[i]<=b[j]:i+=1\n    j+=1\nprint(i)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int m=sc.nextInt();int[]b=new int[m];for(int i=0;i<m;i++)b[i]=sc.nextInt();Arrays.sort(a);Arrays.sort(b);int i=0,j=0;while(i<n&&j<m){if(a[i]<=b[j])i++;j++;}System.out.println(i);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<int>b(m);for(int i=0;i<m;i++)cin>>b[i];sort(a.begin(),a.end());sort(b.begin(),b.end());int i=0,j=0;while(i<n&&j<m){if(a[i]<=b[j])i++;j++;}cout<<i<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005],b[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%d",b+i);qsort(a,n,sizeof(int),cmp);qsort(b,m,sizeof(int),cmp);int i=0,j=0;while(i<n&&j<m){if(a[i]<=b[j])i++;j++;}printf("%d\\n",i);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-matching-of-players-with-trainers', title: 'Maximum Matching of Players With Trainers',
    description: 'Player i can match with trainer j if players[i] <= trainers[j]. Return the maximum number of matchings.',
    inputFormat: 'Line 1: n. Line 2: players. Line 3: m. Line 4: trainers.', outputFormat: 'Single integer: maximum matchings.', constraints: '1 <= n, m <= 10^5\n1 <= players[i], trainers[j] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]<=b[j]', 'a[i]<b[j]'),
      java: rs.java.replace('a[i]<=b[j]', 'a[i]<b[j]'),
      cpp: rs.cpp.replace('a[i]<=b[j]', 'a[i]<b[j]'),
      c: rs.c.replace('a[i]<=b[j]', 'a[i]<b[j]'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['2 players can be matched.', 'At most 1 trainer exists.'],
  }));
}

// 12. maximum-matrix-sum
{
  const solve = (g) => {
    let sum = 0n, mn = 1000000000, neg = 0;
    for (const row of g) for (const x of row) {
      const ax = Math.abs(x);
      sum += BigInt(ax);
      if (ax < mn) mn = ax;
      if (x < 0) neg++;
    }
    return String(neg % 2 === 1 ? sum - 2n * BigInt(mn) : sum);
  };
  const cases = [[[1, -1], [-1, 1]], [[1, 2, 3], [-1, -2, -3], [1, 2, 3]], [[-1, 0], [1, 2]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(5);
    cases.push(Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(41) - 20)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];s=0;mn=10**9;neg=0\nfor x in d[2:2+n*n]:\n    ax=abs(x);s+=ax;mn=min(mn,ax)\n    if x<0:neg+=1\nprint(s-2*mn if neg%2 else s)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();long s=0,mn=1000000000;int neg=0;for(int i=0;i<n*n;i++){long x=sc.nextLong(),ax=Math.abs(x);s+=ax;mn=Math.min(mn,ax);if(x<0)neg++;}System.out.println(neg%2==1?s-2*mn:s);}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\n#include <cstdlib>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;long long s=0,mn=1e9;int neg=0;for(int i=0;i<n*n;i++){long long x,ax;cin>>x;ax=llabs(x);s+=ax;mn=min(mn,ax);if(x<0)neg++;}cout<<(neg%2?s-2*mn:s)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;long long s=0,mn=1000000000;int neg=0;for(int i=0;i<n*n;i++){long long x,ax;scanf("%lld",&x);ax=llabs(x);s+=ax;if(ax<mn)mn=ax;if(x<0)neg++;}printf("%lld\\n",neg%2?s-2*mn:s);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-matrix-sum', title: 'Maximum Matrix Sum',
    description: 'You can negate any two adjacent elements of an n x n matrix any number of times. Return the maximum possible sum of the matrix.',
    inputFormat: 'Line 1: n n. Next n lines: n integers.', outputFormat: 'Single integer: maximum matrix sum.', constraints: '2 <= n <= 250\n-10^5 <= matrix[i][j] <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s-2*mn', 's-mn'),
      java: rs.java.replace('s-2*mn', 's-mn'),
      cpp: rs.cpp.replace('s-2*mn', 's-mn'),
      c: rs.c.replace('s-2*mn', 's-mn'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g.length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Both -1s can be flipped to +1 -> sum 4.', 'Odd number of negatives leaves 1 negative (-1) -> sum 16.'],
  }));
}

// 13. maximum-number-of-coins-you-can-get
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let ans = 0;
    for (let i = s.length / 3; i < s.length; i += 2) ans += s[i];
    return String(ans);
  };
  const cases = [[2, 4, 1, 2, 7, 8], [2, 4, 5], [9, 8, 7, 6, 5, 1, 2, 3, 4]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 * (1 + rnd(5)) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nprint(sum(a[len(a)//3::2]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);int ans=0;for(int i=n/3;i<n;i+=2)ans+=a[i];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());int ans=0;for(int i=n/3;i<n;i+=2)ans+=a[i];cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);int ans=0;for(int i=n/3;i<n;i+=2)ans+=a[i];printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-coins-you-can-get', title: 'Maximum Number of Coins You Can Get',
    description: 'In each triplet of piles, Alice takes the largest, you take the second largest, and Bob takes the smallest. Return the maximum coins you can get.',
    inputFormat: 'Line 1: n. Line 2: n integers (piles).', outputFormat: 'Single integer: maximum coins.', constraints: '3 <= n <= 10^5\nn % 3 == 0',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(a)//3', '0'),
      java: rs.java.replace('i=n/3', 'i=0'),
      cpp: rs.cpp.replace('i=n/3', 'i=0'),
      c: rs.c.replace('i=n/3', 'i=0'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Pick (8,7,1) and (4,2,2) -> 7 + 2 = 9.', 'Pick (5,4,2) -> 4.'],
  }));
}

// 14. maximum-number-of-consecutive-values-you-can-make
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let reach = 0;
    for (const x of s) { if (x > reach + 1) break; reach += x; }
    return String(reach + 1);
  };
  const cases = [[1, 3], [1, 1, 1, 4], [1, 4, 10, 3, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nr=0\nfor x in sorted(d[1:1+d[0]]):\n    if x>r+1:break\n    r+=x\nprint(r+1)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);long r=0;for(int x:a){if(x>r+1)break;r+=x;}System.out.println(r+1);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());long long r=0;for(int x:a){if(x>r+1)break;r+=x;}cout<<r+1<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[40005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);long long r=0;for(int i=0;i<n;i++){if(a[i]>r+1)break;r+=a[i];}printf("%lld\\n",r+1);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-consecutive-values-you-can-make', title: 'Maximum Number of Consecutive Values You Can Make',
    description: 'Given coins, return the maximum number of consecutive integer values starting from 0 (0, 1, 2, ...) you can make with subsets of coins.',
    inputFormat: 'Line 1: n. Line 2: n integers (coins).', outputFormat: 'Single integer: count of consecutive values.', constraints: '1 <= n, coins[i] <= 4 * 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('r+1', 'r'),
      java: rs.java.replace('r+1', 'r'),
      cpp: rs.cpp.replace('r+1', 'r'),
      c: rs.c.replace('r+1', 'r'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Can make 0 and 1 (2 values).', 'Can make 0..7 (8 values).'],
  }));
}

// 15. maximum-number-of-eaten-apples
{
  const solve = (apples, days) => {
    const pq = [];
    let ans = 0, i = 0;
    while (i < apples.length || pq.length) {
      if (i < apples.length && apples[i] > 0) pq.push([i + days[i], apples[i]]);
      while (pq.length) {
        pq.sort((a, b) => a[0] - b[0]);
        if (pq[0][0] <= i || pq[0][1] <= 0) pq.shift();
        else break;
      }
      if (pq.length) { pq[0][1]--; ans++; if (pq[0][1] === 0) pq.shift(); }
      i++;
    }
    return String(ans);
  };
  const cases = [[[1, 2, 3, 5, 2], [3, 2, 1, 4, 2]], [[3, 0, 0, 0, 0, 2], [3, 0, 0, 0, 0, 2]], [[2, 1], [1, 1]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    const a = Array.from({ length: n }, () => rnd(6));
    const d = a.map(x => (x === 0 ? 0 : 1 + rnd(6)));
    cases.push([a, d]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];ap=d[1:1+n];dy=d[2+n:2+2*n];h=[];ans=i=0\nwhile i<n or h:\n    if i<n and ap[i]>0:heapq.heappush(h,[i+dy[i],ap[i]])\n    while h and (h[0][0]<=i or h[0][1]<=0):heapq.heappop(h)\n    if h:\n        h[0][1]-=1;ans+=1\n        if h[0][1]==0:heapq.heappop(h)\n    i+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]ap=new int[n],dy=new int[n];for(int i=0;i<n;i++)ap[i]=sc.nextInt();sc.nextInt();for(int i=0;i<n;i++)dy[i]=sc.nextInt();PriorityQueue<int[]>pq=new PriorityQueue<>((a,b)->Integer.compare(a[0],b[0]));int ans=0,i=0;while(i<n||!pq.isEmpty()){if(i<n&&ap[i]>0)pq.add(new int[]{i+dy[i],ap[i]});while(!pq.isEmpty()&&(pq.peek()[0]<=i||pq.peek()[1]<=0))pq.poll();if(!pq.isEmpty()){pq.peek()[1]--;ans++;if(pq.peek()[1]==0)pq.poll();}i++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<int>ap(n),dy(n);for(int i=0;i<n;i++)cin>>ap[i];cin>>m;for(int i=0;i<n;i++)cin>>dy[i];priority_queue<pair<int,int>,vector<pair<int,int>>,greater<>>pq;int ans=0,i=0;while(i<n||!pq.empty()){if(i<n&&ap[i]>0)pq.push({i+dy[i],ap[i]});while(!pq.empty()&&pq.top().first<=i)pq.pop();if(!pq.empty()){auto[e,c]=pq.top();pq.pop();ans++;if(c>1)pq.push({e,c-1});}i++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint ap[20005],dy[20005],he[20005],hc[20005],hs=0;\nvoid push(int e,int c){int i=hs++;while(i>0){int p=(i-1)/2;if(he[p]<=e)break;he[i]=he[p];hc[i]=hc[p];i=p;}he[i]=e;hc[i]=c;}\nvoid pop(void){int le=he[--hs],lc=hc[hs],i=0;while(2*i+1<hs){int ch=2*i+1;if(ch+1<hs&&he[ch+1]<he[ch])ch++;if(le<=he[ch])break;he[i]=he[ch];hc[i]=hc[ch];i=ch;}he[i]=le;hc[i]=lc;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",ap+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",dy+i);int ans=0,i=0;while(i<n||hs){if(i<n&&ap[i]>0)push(i+dy[i],ap[i]);while(hs&&he[0]<=i)pop();if(hs){ans++;if(--hc[0]==0)pop();}i++;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-eaten-apples', title: 'Maximum Number of Eaten Apples',
    description: 'On day i, apples[i] apples grow and rot after days[i] days (unusable on day i + days[i]). You can eat at most 1 apple per day. Return the maximum apples you can eat.',
    inputFormat: 'Line 1: n. Line 2: apples. Line 3: n. Line 4: days.', outputFormat: 'Single integer: maximum apples eaten.', constraints: '1 <= n <= 2 * 10^4\n0 <= apples[i], days[i] <= 2 * 10^4',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('h[0][0]<=i', 'h[0][0]<i'),
      java: rs.java.replace('pq.peek()[0]<=i', 'pq.peek()[0]<i'),
      cpp: rs.cpp.replace('pq.top().first<=i', 'pq.top().first<i'),
      c: rs.c.replace('he[0]<=i', 'he[0]<i'),
    },
    pairs: cases, makeCase: ([a, d]) => ({ input: `${a.length}\n${a.join(' ')}\n${d.length}\n${d.join(' ')}\n`, output: solve(a, d) }),
    explanations: ['Eat 7 apples across days 0..6.', 'Eat 5 apples total.'],
  }));
}

// 16. maximum-number-of-events-that-can-be-attended
{
  const solve = (evs) => {
    const s = [...evs].sort((a, b) => a[0] - b[0]);
    const pq = [];
    let i = 0, d = 0, ans = 0;
    while (i < s.length || pq.length) {
      if (!pq.length) d = s[i][0];
      while (i < s.length && s[i][0] <= d) pq.push(s[i++][1]);
      pq.sort((a, b) => a - b);
      while (pq.length && pq[0] < d) pq.shift();
      if (pq.length) { pq.shift(); ans++; d++; }
    }
    return String(ans);
  };
  const cases = [[[1, 2], [2, 3], [3, 4]], [[1, 2], [2, 3], [3, 4], [1, 2]], [[1, 1], [1, 1]]];
  for (let i = 0; i < 17; i++) {
    const n = 1 + rnd(12);
    cases.push(Array.from({ length: n }, () => { const a = 1 + rnd(10); return [a, a + rnd(5)]; }));
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];ev=sorted((d[2+2*i],d[3+2*i]) for i in range(n))\nh=[];i=day=ans=0\nwhile i<n or h:\n    if not h:day=ev[i][0]\n    while i<n and ev[i][0]<=day:heapq.heappush(h,ev[i][1]);i+=1\n    while h and h[0]<day:heapq.heappop(h)\n    if h:heapq.heappop(h);ans+=1;day+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[][]ev=new int[n][2];for(int i=0;i<n;i++){ev[i][0]=sc.nextInt();ev[i][1]=sc.nextInt();}Arrays.sort(ev,(a,b)->Integer.compare(a[0],b[0]));PriorityQueue<Integer>pq=new PriorityQueue<>();int i=0,day=0,ans=0;while(i<n||!pq.isEmpty()){if(pq.isEmpty())day=ev[i][0];while(i<n&&ev[i][0]<=day)pq.add(ev[i++][1]);while(!pq.isEmpty()&&pq.peek()<day)pq.poll();if(!pq.isEmpty()){pq.poll();ans++;day++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,c;if(!(cin>>n>>c))return 0;vector<pair<int,int>>ev(n);for(int i=0;i<n;i++)cin>>ev[i].first>>ev[i].second;sort(ev.begin(),ev.end());priority_queue<int,vector<int>,greater<>>pq;int i=0,day=0,ans=0;while(i<n||!pq.empty()){if(pq.empty())day=ev[i].first;while(i<n&&ev[i].first<=day)pq.push(ev[i++].second);while(!pq.empty()&&pq.top()<day)pq.pop();if(!pq.empty()){pq.pop();ans++;day++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int s,e;}Ev;\nEv ev[100005];int h[100005],hs=0;\nint cmp(const void*x,const void*y){return ((Ev*)x)->s-((Ev*)y)->s;}\nvoid push(int v){int i=hs++;while(i>0){int p=(i-1)/2;if(h[p]<=v)break;h[i]=h[p];i=p;}h[i]=v;}\nvoid pop(void){int lv=h[--hs],i=0;while(2*i+1<hs){int c=2*i+1;if(c+1<hs&&h[c+1]<h[c])c++;if(lv<=h[c])break;h[i]=h[c];i=c;}h[i]=lv;}\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++)scanf("%d%d",&ev[i].s,&ev[i].e);qsort(ev,n,sizeof(Ev),cmp);int i=0,day=0,ans=0;while(i<n||hs){if(!hs)day=ev[i].s;while(i<n&&ev[i].s<=day)push(ev[i++].e);while(hs&&h[0]<day)pop();if(hs){pop();ans++;day++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-events-that-can-be-attended', title: 'Maximum Number of Events That Can Be Attended',
    description: 'Each event i is available on days [startDay_i, endDay_i]. You can attend at most 1 event per day. Return the maximum number of events you can attend.',
    inputFormat: 'Line 1: n 2. Next n lines: start end.', outputFormat: 'Single integer: maximum events attended.', constraints: '1 <= events.length <= 10^5\n1 <= startDay_i <= endDay_i <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('h[0]<day', 'h[0]<=day'),
      java: rs.java.replace('pq.peek()<day', 'pq.peek()<=day'),
      cpp: rs.cpp.replace('pq.top()<day', 'pq.top()<=day'),
      c: rs.c.replace('h[0]<day', 'h[0]<=day'),
    },
    pairs: cases, makeCase: (ev) => ({ input: `${ev.length} 2\n${ev.map(x => x.join(' ')).join('\n')}\n`, output: solve(ev) }),
    explanations: ['Attend 1 event on each of days 1, 2, 3.', 'Attend 4 events on days 1, 2, 3, 4.'],
  }));
}

// 17. maximum-number-of-groups-entering-a-competition
{
  const solve = (n) => {
    let k = 0;
    while (((k + 1) * (k + 2)) / 2 <= n) k++;
    return String(k);
  };
  const cases = [[10, 6, 12, 7, 3, 5], [8, 8], [1, 2, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(30) }, () => 1 + rnd(100)));
  const rs = {
    python: `import sys,math\nn=int(sys.stdin.read().split()[0])\nprint((math.isqrt(1+8*n)-1)//2)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);long n=sc.nextLong(),k=0;while((k+1)*(k+2)/2<=n)k++;System.out.println(k);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){long long n,k=0;if(!(cin>>n))return 0;while((k+1)*(k+2)/2<=n)k++;cout<<k<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){long long n,k=0;if(scanf("%lld",&n)!=1)return 0;while((k+1)*(k+2)/2<=n)k++;printf("%lld\\n",k);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-groups-entering-a-competition', title: 'Maximum Number of Groups Entering a Competition',
    description: 'Partition n students into the maximum number of groups so that both group sizes and group grade sums strictly increase.',
    inputFormat: 'Line 1: n. Line 2: n integers (grades).', outputFormat: 'Single integer: maximum number of groups.', constraints: '1 <= grades.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-1)//2', '+1)//2'),
      java: rs.java.replace('<=n', '<n'),
      cpp: rs.cpp.replace('<=n', '<n'),
      c: rs.c.replace('<=n', '<n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a.length) }),
    explanations: ['Sizes 1, 2, 3 use 6 students (3 groups).', '2 students only allow 1 group.'],
  }));
}

// 18. maximum-number-of-groups-with-increasing-length
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => x - y);
    let tot = 0n, k = 0n;
    for (const x of s) {
      tot += BigInt(x);
      if (tot >= ((k + 1n) * (k + 2n)) / 2n) k++;
    }
    return String(k);
  };
  const cases = [[1, 2, 5], [2, 1, 2], [1, 1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(10)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\ntot=k=0\nfor x in sorted(d[1:1+d[0]]):\n    tot+=x\n    if tot>=(k+1)*(k+2)//2:k+=1\nprint(k)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();Arrays.sort(a);long tot=0,k=0;for(int x:a){tot+=x;if(tot>=(k+1)*(k+2)/2)k++;}System.out.println(k);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];sort(a.begin(),a.end());long long tot=0,k=0;for(int x:a){tot+=x;if(tot>=(k+1)*(k+2)/2)k++;}cout<<k<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);qsort(a,n,sizeof(int),cmp);long long tot=0,k=0;for(int i=0;i<n;i++){tot+=a[i];if(tot>=(k+1)*(k+2)/2)k++;}printf("%lld\\n",k);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-groups-with-increasing-length', title: 'Maximum Number of Groups With Increasing Length',
    description: 'Each number i (0..n-1) can be used at most usageLimits[i] times. Form the maximum number of groups of strictly increasing sizes with distinct elements per group.',
    inputFormat: 'Line 1: n. Line 2: n integers (usageLimits).', outputFormat: 'Single integer: maximum groups.', constraints: '1 <= n <= 10^5\n1 <= usageLimits[i] <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(', '('),
      java: rs.java.replace('Arrays.sort(a);', ''),
      cpp: rs.cpp.replace('sort(a.begin(),a.end());', ''),
      c: rs.c.replace('qsort(a,n,sizeof(int),cmp);', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['3 groups of sizes 1, 2, 3.', '2 groups of sizes 1, 2.'],
  }));
}

// 19. maximum-number-of-integers-to-choose-from-a-range-i
{
  const solve = (banned, n, maxSum) => {
    const b = new Set(banned);
    let s = 0, c = 0;
    for (let x = 1; x <= n; x++) {
      if (b.has(x)) continue;
      if (s + x > maxSum) break;
      s += x; c++;
    }
    return String(c);
  };
  const cases = [[[1, 6, 5], 5, 6], [[1, 2, 3, 4, 5, 6, 7], 8, 1], [[11], 7, 50]];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(20), m = 1 + rnd(8);
    cases.push([Array.from({ length: m }, () => 1 + rnd(n + 5)), n, 1 + rnd(50)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nb=set(d[1:1+d[0]]);n,ms=d[1+d[0]],d[2+d[0]];s=c=0\nfor x in range(1,n+1):\n    if x in b:continue\n    if s+x>ms:break\n    s+=x;c+=1\nprint(c)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();HashSet<Integer>b=new HashSet<>();for(int i=0;i<m;i++)b.add(sc.nextInt());int n=sc.nextInt(),ms=sc.nextInt(),s=0,c=0;for(int x=1;x<=n;x++){if(b.contains(x))continue;if(s+x>ms)break;s+=x;c++;}System.out.println(c);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\nusing namespace std;\nint main(){int m,n,ms;if(!(cin>>m))return 0;unordered_set<int>b;for(int i=0;i<m;i++){int x;cin>>x;b.insert(x);}cin>>n>>ms;int s=0,c=0;for(int x=1;x<=n;x++){if(b.count(x))continue;if(s+x>ms)break;s+=x;c++;}cout<<c<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar bad[10005];\nint main(void){int m,n,ms;if(scanf("%d",&m)!=1)return 0;for(int i=0;i<m;i++){int x;scanf("%d",&x);if(x<=10000)bad[x]=1;}scanf("%d%d",&n,&ms);int s=0,c=0;for(int x=1;x<=n;x++){if(bad[x])continue;if(s+x>ms)break;s+=x;c++;}printf("%d\\n",c);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-integers-to-choose-from-a-range-i', title: 'Maximum Number of Integers to Choose From a Range I',
    description: 'Choose the maximum count of distinct integers in [1, n] not in banned whose sum is at most maxSum.',
    inputFormat: 'Line 1: m. Line 2: banned. Line 3: n. Line 4: maxSum.', outputFormat: 'Single integer: maximum chosen count.', constraints: '1 <= banned.length, n <= 10^4\n1 <= maxSum <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s+x>ms', 's+x>=ms'),
      java: rs.java.replace('s+x>ms', 's+x>=ms'),
      cpp: rs.cpp.replace('s+x>ms', 's+x>=ms'),
      c: rs.c.replace('s+x>ms', 's+x>=ms'),
    },
    pairs: cases, makeCase: ([b, n, ms]) => ({ input: `${b.length}\n${b.join(' ')}\n${n}\n${ms}\n`, output: solve(b, n, ms) }),
    explanations: ['Choose 2 and 4 (sum 6 <= 6).', '1 is banned and 2 > 1 -> 0.'],
  }));
}

// 20. maximum-number-of-integers-to-choose-from-a-range-ii
{
  const solve = (banned, n, maxSum) => {
    const b = [...new Set(banned.filter(x => x >= 1 && x <= n))].sort((x, y) => x - y);
    const pref = [0n];
    for (const x of b) pref.push(pref[pref.length - 1] + BigInt(x));
    const sumUpTo = (k) => {
      let l = 0, r = b.length;
      while (l < r) { const m = (l + r + 1) >> 1; if (b[m - 1] <= k) l = m; else r = m - 1; }
      const K = BigInt(k);
      return [(K * (K + 1n)) / 2n - pref[l], k - l];
    };
    let l = 0, r = n, ans = 0;
    const ms = BigInt(maxSum);
    while (l <= r) {
      const m = Math.floor((l + r) / 2);
      const [s, cnt] = sumUpTo(m);
      if (s <= ms) { ans = cnt; l = m + 1; } else r = m - 1;
    }
    return String(ans);
  };
  const cases = [[[1, 4, 6], 6, 4], [[4, 3, 5, 6], 7, 18], [[1, 2], 5, 10]];
  for (let i = 0; i < 17; i++) {
    const n = 4 + rnd(30), m = 1 + rnd(8);
    cases.push([Array.from({ length: m }, () => 1 + rnd(n)), n, 1 + rnd(80)]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];n=d[1+m];ms=d[2+m];b=sorted({x for x in d[1:1+m] if 1<=x<=n})\np=[0]\nfor x in b:p.append(p[-1]+x)\nl,r,ans=0,n,0\nwhile l<=r:\n    mid=(l+r)//2;idx=bisect.bisect_right(b,mid);s=mid*(mid+1)//2-p[idx]\n    if s<=ms:ans=mid-idx;l=mid+1\n    else:r=mid-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();TreeSet<Long>ts=new TreeSet<>();long[]raw=new long[m];for(int i=0;i<m;i++)raw[i]=sc.nextLong();long n=sc.nextLong(),ms=sc.nextLong();for(long x:raw)if(x>=1&&x<=n)ts.add(x);long[]b=new long[ts.size()];int k=0;for(long x:ts)b[k++]=x;long[]p=new long[k+1];for(int i=0;i<k;i++)p[i+1]=p[i]+b[i];long l=0,r=n,ans=0;while(l<=r){long mid=l+(r-l)/2;int lo=0,hi=k;while(lo<hi){int md=(lo+hi+1)>>>1;if(b[md-1]<=mid)lo=md;else hi=md-1;}long s=mid*(mid+1)/2-p[lo];if(s<=ms){ans=mid-lo;l=mid+1;}else r=mid-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int m;if(!(cin>>m))return 0;vector<long long>raw(m),b;for(int i=0;i<m;i++)cin>>raw[i];long long n,ms;cin>>n>>ms;for(long long x:raw)if(x>=1&&x<=n)b.push_back(x);sort(b.begin(),b.end());b.erase(unique(b.begin(),b.end()),b.end());vector<long long>p(b.size()+1,0);for(size_t i=0;i<b.size();i++)p[i+1]=p[i]+b[i];long long l=0,r=n,ans=0;while(l<=r){long long mid=l+(r-l)/2;int idx=upper_bound(b.begin(),b.end(),mid)-b.begin();__int128 s=(__int128)mid*(mid+1)/2-p[idx];if(s<=ms){ans=mid-idx;l=mid+1;}else r=mid-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long raw[100005],b[100005],p[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int m;if(scanf("%d",&m)!=1)return 0;for(int i=0;i<m;i++)scanf("%lld",raw+i);long long n,ms;scanf("%lld%lld",&n,&ms);int k=0;for(int i=0;i<m;i++)if(raw[i]>=1&&raw[i]<=n)b[k++]=raw[i];qsort(b,k,sizeof(long long),cmp);int u=0;for(int i=0;i<k;i++)if(!u||b[i]!=b[u-1])b[u++]=b[i];for(int i=0;i<u;i++)p[i+1]=p[i]+b[i];long long l=0,r=n,ans=0;while(l<=r){long long mid=l+(r-l)/2;int lo=0,hi=u;while(lo<hi){int md=(lo+hi+1)/2;if(b[md-1]<=mid)lo=md;else hi=md-1;}__int128 s=(__int128)mid*(mid+1)/2-p[lo];if(s<=ms){ans=mid-lo;l=mid+1;}else r=mid-1;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-integers-to-choose-from-a-range-ii', title: 'Maximum Number of Integers to Choose From a Range II',
    description: 'Choose the maximum count of distinct integers in [1, n] (up to 10^9) not in banned whose sum <= maxSum.',
    inputFormat: 'Line 1: m. Line 2: banned. Line 3: n. Line 4: maxSum.', outputFormat: 'Single integer: maximum chosen count.', constraints: '1 <= banned.length <= 10^5\n1 <= n <= 10^9\n1 <= maxSum <= 10^15',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s<=ms', 's<ms'),
      java: rs.java.replace('s<=ms', 's<ms'),
      cpp: rs.cpp.replace('s<=ms', 's<ms'),
      c: rs.c.replace('s<=ms', 's<ms'),
    },
    pairs: cases, makeCase: ([b, n, ms]) => ({ input: `${b.length}\n${b.join(' ')}\n${n}\n${ms}\n`, output: solve(b, n, ms) }),
    explanations: ['Choose 3 (sum 3 <= 4).', 'Choose 1, 2, 7 (sum 10 <= 18).'],
  }));
}

// 21. maximum-number-of-non-overlapping-subarrays-with-sum-equals-target
{
  const solve = (a, t) => {
    let s = new Set([0]), p = 0, ans = 0;
    for (const x of a) {
      p += x;
      if (s.has(p - t)) { ans++; s = new Set([0]); p = 0; }
      else s.add(p);
    }
    return String(ans);
  };
  const cases = [[[1, 1, 1, 1, 1], 2], [[-1, 3, 5, 1, 4, 2, -9], 6], [[0, 0, 0], 0]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(15) }, () => rnd(11) - 3), rnd(8)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];t=d[1+n];s={0};p=ans=0\nfor x in a:\n    p+=x\n    if p-t in s:ans+=1;s={0};p=0\n    else:s.add(p)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int t=sc.nextInt(),p=0,ans=0;HashSet<Integer>s=new HashSet<>();s.add(0);for(int x:a){p+=x;if(s.contains(p-t)){ans++;s.clear();s.add(0);p=0;}else s.add(p);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int t,p=0,ans=0;cin>>t;unordered_set<int>s{0};for(int x:a){p+=x;if(s.count(p-t)){ans++;s.clear();s.insert(0);p=0;}else s.insert(p);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],pf[100005];\nint main(void){int n,t;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);pf[i+1]=pf[i]+a[i];}scanf("%d",&t);int last=0,ans=0;for(int r=1;r<=n;r++){for(int l=r-1;l>=last;l--)if(pf[r]-pf[l]==t){ans++;last=r;break;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-non-overlapping-subarrays-with-sum-equals-target', title: 'Maximum Number of Non-Overlapping Subarrays With Sum Equals Target',
    description: 'Return the maximum number of non-empty non-overlapping subarrays such that the sum of values in each subarray is equal to target.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: target.', outputFormat: 'Single integer: maximum count.', constraints: '1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s={0};p=0', 'pass'),
      java: rs.java.replace('s.clear();s.add(0);p=0;', ''),
      cpp: rs.cpp.replace('s.clear();s.insert(0);p=0;', ''),
      c: rs.c.replace('last=r;', ''),
    },
    pairs: cases, makeCase: ([a, t]) => ({ input: `${a.length}\n${a.join(' ')}\n${t}\n`, output: solve(a, t) }),
    explanations: ['[1,1] and [1,1] give 2 non-overlapping subarrays.', '[5,1] and [4,2] give 2 non-overlapping subarrays.'],
  }));
}

// 22. maximum-number-of-occurrences-of-a-substring
{
  const solve = (s, maxL, minS) => {
    const mp = new Map();
    let best = 0;
    for (let i = 0; i + minS <= s.length; i++) {
      const sub = s.slice(i, i + minS);
      if (new Set(sub).size <= maxL) {
        const c = (mp.get(sub) || 0) + 1;
        mp.set(sub, c);
        if (c > best) best = c;
      }
    }
    return String(best);
  };
  const cases = [['aababcaab', 2, 3, 4], ['aaaa', 1, 3, 3], ['abcde', 2, 3, 3]];
  for (let i = 0; i < 17; i++) {
    const n = 4 + rnd(18);
    const s = Array.from({ length: n }, () => String.fromCharCode(97 + rnd(4))).join('');
    const mn = 1 + rnd(Math.min(5, n));
    cases.push([s, 1 + rnd(3), mn, mn + rnd(3)]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=sys.stdin.read().split()\ns=d[0].strip('"');ml,mn=int(d[1]),int(d[2])\nc=Counter(s[i:i+mn] for i in range(len(s)-mn+1) if len(set(s[i:i+mn]))<=ml)\nprint(max(c.values()) if c else 0)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int ml=sc.nextInt(),mn=sc.nextInt();sc.nextInt();HashMap<String,Integer>mp=new HashMap<>();int best=0;for(int i=0;i+mn<=s.length();i++){String sub=s.substring(i,i+mn);int mask=0;for(int j=0;j<mn;j++)mask|=1<<(sub.charAt(j)-'a');if(Integer.bitCount(mask)<=ml){int v=mp.getOrDefault(sub,0)+1;mp.put(sub,v);best=Math.max(best,v);}}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){string raw,s;int ml,mn,mx;if(!(cin>>raw>>ml>>mn>>mx))return 0;for(char c:raw)if(c!='"')s+=c;unordered_map<string,int>mp;int best=0;for(size_t i=0;i+mn<=s.size();i++){string sub=s.substr(i,mn);int mask=0;for(char c:sub)mask|=1<<(c-'a');if(__builtin_popcount(mask)<=ml)best=max(best,++mp[sub]);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar raw[100005],s[100005];\nint main(void){int ml,mn,mx;if(scanf("%100000s%d%d%d",raw,&ml,&mn,&mx)!=4)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];int best=0;for(int i=0;i+mn<=n;i++){int mask=0,uniq=0;for(int j=0;j<mn;j++){int b=1<<(s[i+j]-'a');if(!(mask&b)){mask|=b;uniq++;}}if(uniq<=ml){int cnt=0;for(int k=i;k+mn<=n;k++)if(strncmp(s+i,s+k,mn)==0)cnt++;if(cnt>best)best=cnt;}}printf("%d\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-number-of-occurrences-of-a-substring', title: 'Maximum Number of Occurrences of a Substring',
    description: 'Return the maximum number of occurrences of any substring of s with at most maxLetters unique characters and length in [minSize, maxSize].',
    inputFormat: 'Lines 1..4: s, maxLetters, minSize, maxSize.', outputFormat: 'Single integer: maximum occurrences.', constraints: '1 <= s.length <= 10^5\n1 <= minSize <= maxSize <= min(26, s.length)',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=ml', '<ml'),
      java: rs.java.replace('<=ml', '<ml'),
      cpp: rs.cpp.replace('<=ml', '<ml'),
      c: rs.c.replace('<=ml', '<ml'),
    },
    pairs: cases, makeCase: ([s, ml, mn, mx]) => ({ input: `${s}\n${ml}\n${mn}\n${mx}\n`, output: solve(s, ml, mn) }),
    explanations: ['"aab" occurs 2 times.', '"aaa" occurs 2 times.'],
  }));
}

// 23. maximum-nesting-depth-of-two-valid-parentheses-strings
{
  const solve = (s) => [...s].map((c, i) => (c === '(' ? i & 1 : 1 - (i & 1))).join(' ');
  const cases = ['(()())', '()(())()', '(())'];
  for (let i = 0; i < 17; i++) {
    let d = 0, s = '';
    const n = 2 + rnd(8);
    for (let j = 0; j < n; j++) {
      if (d === 0 || (rnd(2) === 0 && j + d < 2 * n)) { s += '('; d++; }
      else { s += ')'; d--; }
    }
    while (d-- > 0) s += ')';
    cases.push(s);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"')\nprint(' '.join(str(i&1 if c=='(' else 1-(i&1)) for i,c in enumerate(s)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");StringBuilder sb=new StringBuilder();for(int i=0;i<s.length();i++){if(i>0)sb.append(' ');sb.append(s.charAt(i)=='('?(i&1):(1-(i&1)));}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;for(size_t i=0;i<s.size();i++){if(i)cout<<' ';cout<<(s[i]=='('?(i&1):(1-(i&1)));}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[10005],s[10005];\nint main(void){if(scanf("%10000s",raw)!=1)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",s[i]=='('?(i&1):(1-(i&1)));}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-nesting-depth-of-two-valid-parentheses-strings', title: 'Maximum Nesting Depth of Two Valid Parentheses Strings',
    description: 'Split a valid parentheses string seq into two disjoint subsequences A (0) and B (1) using parity assignment (0 for even \'(\' / odd \')\', 1 otherwise) to minimize max(depth(A), depth(B)).',
    inputFormat: 'Single valid parentheses string seq.', outputFormat: 'n space-separated 0/1 integers.', constraints: '1 <= seq.length <= 10000',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1-(i&1)', 'i&1'),
      java: rs.java.replace('1-(i&1)', 'i&1'),
      cpp: rs.cpp.replace('1-(i&1)', 'i&1'),
      c: rs.c.replace('1-(i&1)', 'i&1'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Parity split balances both subsequences to depth 1.', 'Both subsequences have depth <= 1.'],
  }));
}

// 24. maximum-fruits-harvested-after-at-most-k-steps
{
  const solve = (fs, st, k) => {
    const n = fs.length;
    const pref = Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) pref[i + 1] = pref[i] + fs[i][1];
    const dist = (l, r) => {
      const L = fs[l][0], R = fs[r][0];
      if (R <= st) return st - L;
      if (L >= st) return R - st;
      return R - L + Math.min(st - L, R - st);
    };
    let l = 0, ans = 0;
    for (let r = 0; r < n; r++) {
      while (l <= r && dist(l, r) > k) l++;
      if (l <= r) ans = Math.max(ans, pref[r + 1] - pref[l]);
    }
    return String(ans);
  };
  const cases = [
    [[[2, 8], [6, 3], [8, 6]], 5, 4],
    [[[0, 9], [4, 1], [5, 7], [6, 2], [7, 4], [10, 9]], 5, 4],
    [[[0, 10000]], 200000, 0],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), fs = [];
    let p = rnd(5);
    for (let j = 0; j < n; j++) { fs.push([p, 1 + rnd(10)]); p += 1 + rnd(5); }
    cases.push([fs, rnd(p + 3), rnd(15)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];fs=[(d[2+2*i],d[3+2*i]) for i in range(n)];st,k=d[2+2*n],d[3+2*n]\npf=[0]*(n+1)\nfor i in range(n):pf[i+1]=pf[i]+fs[i][1]\ndef dist(l,r):\n    L,R=fs[l][0],fs[r][0]\n    if R<=st:return st-L\n    if L>=st:return R-st\n    return R-L+min(st-L,R-st)\nl=ans=0\nfor r in range(n):\n    while l<=r and dist(l,r)>k:l+=1\n    if l<=r:ans=max(ans,pf[r+1]-pf[l])\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();int[]pos=new int[n],pf=new int[n+1];for(int i=0;i<n;i++){pos[i]=sc.nextInt();pf[i+1]=pf[i]+sc.nextInt();}int st=sc.nextInt(),k=sc.nextInt(),l=0,ans=0;for(int r=0;r<n;r++){while(l<=r){int L=pos[l],R=pos[r],d=(R<=st)?st-L:(L>=st)?R-st:R-L+Math.min(st-L,R-st);if(d>k)l++;else break;}if(l<=r)ans=Math.max(ans,pf[r+1]-pf[l]);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,c;if(!(cin>>n>>c))return 0;vector<int>pos(n),pf(n+1,0);for(int i=0;i<n;i++){int a;cin>>pos[i]>>a;pf[i+1]=pf[i]+a;}int st,k,l=0,ans=0;cin>>st>>k;for(int r=0;r<n;r++){while(l<=r){int L=pos[l],R=pos[r],d=(R<=st)?st-L:(L>=st)?R-st:R-L+min(st-L,R-st);if(d>k)l++;else break;}if(l<=r)ans=max(ans,pf[r+1]-pf[l]);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint pos[100005],pf[100005];\nint main(void){int n,c,st,k;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){int a;scanf("%d%d",pos+i,&a);pf[i+1]=pf[i]+a;}scanf("%d%d",&st,&k);int l=0,ans=0;for(int r=0;r<n;r++){while(l<=r){int L=pos[l],R=pos[r],d=(R<=st)?st-L:(L>=st)?R-st:R-L+(st-L<R-st?st-L:R-st);if(d>k)l++;else break;}if(l<=r&&pf[r+1]-pf[l]>ans)ans=pf[r+1]-pf[l];}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-fruits-harvested-after-at-most-k-steps', title: 'Maximum Fruits Harvested After at Most K Steps',
    description: 'Given sorted fruit positions [pos_i, amount_i], startPos, and step budget k, return the maximum total fruits you can harvest.',
    inputFormat: 'Line 1: n 2. Next n lines: pos amount. Last 2 lines: startPos, k.', outputFormat: 'Single integer: maximum fruits.', constraints: '1 <= fruits.length <= 10^5\n0 <= startPos, k <= 2 * 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(st-L,R-st)', 'max(st-L,R-st)'),
      java: rs.java.replace('Math.min(st-L,R-st)', 'Math.max(st-L,R-st)'),
      cpp: rs.cpp.replace('min(st-L,R-st)', 'max(st-L,R-st)'),
      c: rs.c.replace('st-L<R-st?st-L:R-st', 'st-L>R-st?st-L:R-st'),
    },
    pairs: cases, makeCase: ([fs, st, k]) => ({ input: `${fs.length} 2\n${fs.map(x => x.join(' ')).join('\n')}\n${st}\n${k}\n`, output: solve(fs, st, k) }),
    explanations: ['Move right to 6 and 8 -> 3 + 6 = 9.', 'Move right to 7 then left -> 14.'],
  }));
}

// 25. maximum-frequency-score-of-a-subarray
{
  const MOD = 1000000007n;
  const modPow = (b, e) => {
    let res = 1n, base = BigInt(b) % MOD, exp = BigInt(e);
    while (exp > 0n) { if (exp & 1n) res = (res * base) % MOD; base = (base * base) % MOD; exp >>= 1n; }
    return res;
  };
  const solve = (a, k) => {
    let best = 0n;
    for (let i = 0; i + k <= a.length; i++) {
      const mp = new Map();
      for (let j = i; j < i + k; j++) mp.set(a[j], (mp.get(a[j]) || 0) + 1);
      let sc = 0n;
      for (const [v, c] of mp) sc = (sc + modPow(v, c)) % MOD;
      if (sc > best) best = sc;
    }
    return String(best);
  };
  const cases = [[[1, 1, 1, 2, 1, 2], 3], [[1, 1, 1, 1, 1, 1], 4], [[2, 3, 2], 2]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15), k = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => 1 + rnd(8)), k]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];M=10**9+7\nc=Counter(a[:k]);sc=sum(pow(v,cnt,M) for v,cnt in c.items())%M;best=sc\nfor i in range(k,n):\n    add,rem=a[i],a[i-k]\n    if add!=rem:\n        if c[add]:sc=(sc-pow(add,c[add],M))%M\n        c[add]+=1;sc=(sc+pow(add,c[add],M))%M\n        sc=(sc-pow(rem,c[rem],M))%M;c[rem]-=1\n        if c[rem]:sc=(sc+pow(rem,c[rem],M))%M\n        best=max(best,sc)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{static long pw(long b,long e){long r=1,M=1000000007L;while(e>0){if((e&1)==1)r=r*b%M;b=b*b%M;e>>=1;}return r;}public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();long M=1000000007L,scv=0;HashMap<Integer,Integer>mp=new HashMap<>();for(int i=0;i<k;i++)mp.merge(a[i],1,Integer::sum);for(var e:mp.entrySet())scv=(scv+pw(e.getKey(),e.getValue()))%M;long best=scv;for(int i=k;i<n;i++){int add=a[i],rem=a[i-k];if(add!=rem){int ca=mp.getOrDefault(add,0);if(ca>0)scv=(scv-pw(add,ca)+M)%M;mp.put(add,ca+1);scv=(scv+pw(add,ca+1))%M;int cr=mp.get(rem);scv=(scv-pw(rem,cr)+M)%M;mp.put(rem,cr-1);if(cr-1>0)scv=(scv+pw(rem,cr-1))%M;best=Math.max(best,scv);}}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nlong long pw(long long b,long long e){long long r=1,M=1000000007LL;while(e){if(e&1)r=r*b%M;b=b*b%M;e>>=1;}return r;}\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;const long long M=1000000007LL;unordered_map<int,int>mp;for(int i=0;i<k;i++)mp[a[i]]++;long long scv=0;for(auto&[v,c]:mp)scv=(scv+pw(v,c))%M;long long best=scv;for(int i=k;i<n;i++){int add=a[i],rem=a[i-k];if(add!=rem){int&ca=mp[add];if(ca)scv=(scv-pw(add,ca)+M)%M;ca++;scv=(scv+pw(add,ca))%M;int&cr=mp[rem];scv=(scv-pw(rem,cr)+M)%M;cr--;if(cr)scv=(scv+pw(rem,cr))%M;best=max(best,scv);}}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],cnt[1000005];\nlong long pw(long long b,long long e){long long r=1,M=1000000007LL;while(e>0){if(e&1)r=r*b%M;b=b*b%M;e>>=1;}return r;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);const long long M=1000000007LL;long long scv=0;for(int i=0;i<k;i++)cnt[a[i]]++;for(int i=0;i<k;i++)if(cnt[a[i]]>0){scv=(scv+pw(a[i],cnt[a[i]]))%M;cnt[a[i]]=-cnt[a[i]];}for(int i=0;i<k;i++)if(cnt[a[i]]<0)cnt[a[i]]=-cnt[a[i]];long long best=scv;for(int i=k;i<n;i++){int add=a[i],rem=a[i-k];if(add!=rem){if(cnt[add])scv=(scv-pw(add,cnt[add])+M)%M;cnt[add]++;scv=(scv+pw(add,cnt[add]))%M;scv=(scv-pw(rem,cnt[rem])+M)%M;cnt[rem]--;if(cnt[rem])scv=(scv+pw(rem,cnt[rem]))%M;if(scv>best)best=scv;}}printf("%lld\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14B.push(buildIntSpec({
    slug: 'maximum-frequency-score-of-a-subarray', title: 'Maximum Frequency Score of a Subarray',
    description: 'The frequency score of a subarray is the sum of distinct_val ^ count modulo 10^9 + 7. Return the maximum frequency score among all subarrays of length k.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer: maximum score modulo 10^9 + 7.', constraints: '1 <= k <= nums.length <= 10^5\n1 <= nums[i] <= 10^6',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('best=max(best,sc)', 'best=sc'),
      java: rs.java.replace('best=Math.max(best,scv);', 'best=scv;'),
      cpp: rs.cpp.replace('best=max(best,scv);', 'best=scv;'),
      c: rs.c.replace('if(scv>best)best=scv;', 'best=scv;'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[2, 1, 2] has score 2^2 + 1^1 = 5.', '[1, 1, 1, 1] has score 1^4 = 1.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch14B };
