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
  hints = ['Use prefix sums, monotonic stack, priority queue, or greedy.', 'Watch 64-bit integer overflow and boundary cases.'],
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
    originReference: `batches/intermediateLegacyRepairBatch16C.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch16C.v1.js#${slug}`,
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

let seed = 16032026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch16C = [];

// 1. number-of-substrings-containing-all-three-characters
{
  const solve = (s) => {
    const last = [-1, -1, -1];
    let ans = 0;
    for (let i = 0; i < s.length; i++) {
      last[s.charCodeAt(i) - 97] = i;
      ans += 1 + Math.min(...last);
    }
    return String(ans);
  };
  const cases = ['abcabc', 'aaacb', 'abc', 'aaa'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => 'abc'[rnd(3)]).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();l=[-1,-1,-1];a=0\nfor i,c in enumerate(s):l[ord(c)-97]=i;a+=1+min(l)\nprint(a)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]l={-1,-1,-1};long a=0;for(int i=0;i<s.length();i++){l[s.charAt(i)-'a']=i;a+=1+Math.min(l[0],Math.min(l[1],l[2]));}System.out.println(a);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int l[3]={-1,-1,-1};long long a=0;for(int i=0;i<(int)s.size();i++){l[s[i]-'a']=i;a+=1+min({l[0],l[1],l[2]});}cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[50005];\nint main(void){if(scanf("%50000s",s)!=1)return 0;int l[3]={-1,-1,-1};long long a=0;for(int i=0;s[i];i++){l[s[i]-'a']=i;int m=l[0]<l[1]?l[0]:l[1];if(l[2]<m)m=l[2];a+=1+m;}printf("%lld\\n",a);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'number-of-substrings-containing-all-three-characters', title: 'Number of Substrings Containing All Three Characters',
    description: 'Count substrings of s (consisting of a, b, c) containing at least one a, b, and c.',
    inputFormat: 'String s.', outputFormat: 'Single integer.', constraints: '3 <= s.length <= 50000',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('1+min(l)', 'min(l)+0').replace('a+=min(l)+0', 'a+=max(0,min(l))'),
      java: rs.java.replace('1+Math.min', 'Math.min'),
      cpp: rs.cpp.replace('1+min', 'min'),
      c: rs.c.replace('1+m', 'm'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['10 substrings in "abcabc".', '3 substrings in "aaacb".'],
  }));
}

// 2. number-of-substrings-with-fixed-ratio
{
  const solve = (s, n1, n2) => {
    const mp = new Map([[0, 1]]);
    let c0 = 0, c1 = 0, ans = 0;
    for (const c of s) {
      if (c === '0') c0++; else c1++;
      const k = c0 * n2 - c1 * n1;
      const v = mp.get(k) || 0;
      ans += v;
      mp.set(k, v + 1);
    }
    return String(ans);
  };
  const cases = [['0110011', 1, 2], ['10101', 3, 1], ['0011', 1, 1]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 3 + rnd(15) }, () => rnd(2)).join(''), 1 + rnd(3), 1 + rnd(3)]);
  const rs = {
    python: `import sys\nd=sys.stdin.read().split();s=d[0];n1,n2=int(d[1]),int(d[2]);mp={0:1};c0=c1=ans=0\nfor c in s:\n    if c=='0':c0+=1\n    else:c1+=1\n    k=c0*n2-c1*n1;v=mp.get(k,0);ans+=v;mp[k]=v+1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();long n1=sc.nextLong(),n2=sc.nextLong(),c0=0,c1=0,ans=0;Map<Long,Integer>mp=new HashMap<>();mp.put(0L,1);for(int i=0;i<s.length();i++){if(s.charAt(i)=='0')c0++;else c1++;long k=c0*n2-c1*n1;int v=mp.getOrDefault(k,0);ans+=v;mp.put(k,v+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <unordered_map>\nusing namespace std;\nint main(){string s;long long n1,n2;if(!(cin>>s>>n1>>n2))return 0;unordered_map<long long,int>mp;mp[0]=1;long long c0=0,c1=0,ans=0;for(char c:s){if(c=='0')c0++;else c1++;ans+=mp[c0*n2-c1*n1]++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nchar s[100005];long long keys[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){long long n1,n2,c0=0,c1=0;if(scanf("%100000s%lld%lld",s,&n1,&n2)!=3)return 0;int n=0;keys[n++]=0;for(int i=0;s[i];i++){if(s[i]=='0')c0++;else c1++;keys[n++]=c0*n2-c1*n1;}qsort(keys,n,sizeof(long long),cmp);long long ans=0,cnt=1;for(int i=1;i<=n;i++){if(i<n&&keys[i]==keys[i-1])cnt++;else{ans+=cnt*(cnt-1)/2;cnt=1;}}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'number-of-substrings-with-fixed-ratio', title: 'Number of Substrings With Fixed Ratio',
    description: 'Count non-empty substrings of binary string s where (# of 0s) : (# of 1s) == num1 : num2.',
    inputFormat: 'Line 1: s. Lines 2-3: num1, num2.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5\n1 <= num1, num2 <= s.length',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c0*n2-c1*n1', 'c0*n1-c1*n2'),
      java: rs.java.replace('c0*n2-c1*n1', 'c0*n1-c1*n2'),
      cpp: rs.cpp.replace('c0*n2-c1*n1', 'c0*n1-c1*n2'),
      c: rs.c.replace('c0*n2-c1*n1', 'c0*n1-c1*n2'),
    },
    pairs: cases, makeCase: ([s, a, b]) => ({ input: `${s}\n${a}\n${b}\n`, output: solve(s, a, b) }),
    explanations: ['4 substrings with 0:1 ratio 1:2.', '0 substrings with ratio 3:1.'],
  }));
}

// 3. number-of-unique-flavors-after-sharing-k-candies
{
  const solve = (a, k) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    if (k === 0) return String(mp.size);
    let best = 0;
    for (let i = 0; i < a.length; i++) {
      const c = mp.get(a[i]) - 1;
      if (c === 0) mp.delete(a[i]); else mp.set(a[i], c);
      if (i >= k) mp.set(a[i - k], (mp.get(a[i - k]) || 0) + 1);
      if (i >= k - 1 && mp.size > best) best = mp.size;
    }
    return String(best);
  };
  const cases = [[[1, 2, 2, 3, 4, 3], 3], [[2, 2, 2, 2, 3, 3], 2], [[2, 4, 5], 0]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(6)), rnd(n + 1)]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];cnt=Counter(a)\nif k==0:print(len(cnt));sys.exit(0)\nbest=0\nfor i,x in enumerate(a):\n    cnt[x]-=1\n    if cnt[x]==0:del cnt[x]\n    if i>=k:cnt[a[i-k]]+=1\n    if i>=k-1:best=max(best,len(cnt))\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){a[i]=sc.nextInt();mp.put(a[i],mp.getOrDefault(a[i],0)+1);}int k=sc.nextInt();if(k==0){System.out.println(mp.size());return;}int best=0;for(int i=0;i<n;i++){int c=mp.get(a[i])-1;if(c==0)mp.remove(a[i]);else mp.put(a[i],c);if(i>=k)mp.put(a[i-k],mp.getOrDefault(a[i-k],0)+1);if(i>=k-1)best=Math.max(best,mp.size());}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);unordered_map<int,int>mp;for(int i=0;i<n;i++){cin>>a[i];mp[a[i]]++;}int k;cin>>k;if(k==0){cout<<mp.size()<<"\\n";return 0;}int best=0;for(int i=0;i<n;i++){if(--mp[a[i]]==0)mp.erase(a[i]);if(i>=k)mp[a[i-k]]++;if(i>=k-1)best=max(best,(int)mp.size());}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],cnt[100005];\nint main(void){int n,k,u=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);if(++cnt[a[i]]==1)u++;}scanf("%d",&k);if(k==0){printf("%d\\n",u);return 0;}int best=0;for(int i=0;i<n;i++){if(--cnt[a[i]]==0)u--;if(i>=k&&++cnt[a[i-k]]==1)u++;if(i>=k-1&&u>best)best=u;}printf("%d\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'number-of-unique-flavors-after-sharing-k-candies', title: 'Number of Unique Flavors After Sharing K Candies',
    description: 'Give away k consecutive candies from candies and return the maximum number of unique flavors you can keep.',
    inputFormat: 'Line 1: n. Line 2: candies. Line 3: k.', outputFormat: 'Single integer.', constraints: '0 <= k <= candies.length <= 10^5\n1 <= candies[i] <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('del cnt[x]', 'pass'),
      java: rs.java.replace('mp.remove(a[i])', 'mp.put(a[i],0)'),
      cpp: rs.cpp.replace('mp.erase(a[i])', '(void)0'),
      c: rs.c.replace('u--;', ''),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Share [2,2,3], keep 3 flavors {1,3,4}.', 'Share [2,2], keep 2 flavors.'],
  }));
}

// 4. number-of-valid-subarrays
{
  const solve = (a) => {
    const n = a.length, st = [];
    let ans = 0;
    for (let i = 0; i < n; i++) {
      while (st.length && a[st[st.length - 1]] > a[i]) ans += i - st.pop();
      st.push(i);
    }
    while (st.length) ans += n - st.pop();
    return String(ans);
  };
  const cases = [[1, 4, 2, 5, 3], [3, 2, 1], [2, 2, 2]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => rnd(20)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];st=[];ans=0\nfor i,x in enumerate(a):\n    while st and a[st[-1]]>x:ans+=i-st.pop()\n    st.append(i)\nwhile st:ans+=n-st.pop()\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],st=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int top=0;long ans=0;for(int i=0;i<n;i++){while(top>0&&a[st[top-1]]>a[i])ans+=i-st[--top];st[top++]=i;}while(top>0)ans+=n-st[--top];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n),st;for(int i=0;i<n;i++)cin>>a[i];long long ans=0;for(int i=0;i<n;i++){while(!st.empty()&&a[st.back()]>a[i]){ans+=i-st.back();st.pop_back();}st.push_back(i);}while(!st.empty()){ans+=n-st.back();st.pop_back();}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[50005],st[50005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);int top=0;long long ans=0;for(int i=0;i<n;i++){while(top&&a[st[top-1]]>a[i])ans+=i-st[--top];st[top++]=i;}while(top)ans+=n-st[--top];printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'number-of-valid-subarrays', title: 'Number of Valid Subarrays',
    description: 'Count non-empty subarrays whose leftmost element is not larger than any other element in the subarray.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 5 * 10^4\n0 <= nums[i] <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[st[-1]]>x', 'a[st[-1]]>=x'),
      java: rs.java.replace('a[st[top-1]]>a[i]', 'a[st[top-1]]>=a[i]'),
      cpp: rs.cpp.replace('a[st.back()]>a[i]', 'a[st.back()]>=a[i]'),
      c: rs.c.replace('a[st[top-1]]>a[i]', 'a[st[top-1]]>=a[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['11 valid subarrays.', 'Only singletons -> 3.'],
  }));
}

// 5. number-of-visible-people-in-a-queue
{
  const solve = (h) => {
    const n = h.length, ans = Array(n).fill(0), st = [];
    for (let i = n - 1; i >= 0; i--) {
      let c = 0;
      while (st.length && st[st.length - 1] < h[i]) { st.pop(); c++; }
      if (st.length) c++;
      ans[i] = c;
      st.push(h[i]);
    }
    return ans.join(' ');
  };
  const cases = [[10, 6, 8, 5, 11, 9], [5, 1, 2, 3, 10]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(12);
    const a = Array.from({ length: n }, (_, k) => k + 1);
    for (let j = n - 1; j > 0; j--) { const k = rnd(j + 1); [a[j], a[k]] = [a[k], a[j]]; }
    cases.push(a);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];h=d[1:1+n];ans=[0]*n;st=[]\nfor i in range(n-1,-1,-1):\n    c=0\n    while st and st[-1]<h[i]:st.pop();c+=1\n    if st:c+=1\n    ans[i]=c;st.append(h[i])\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]h=new int[n],ans=new int[n],st=new int[n];for(int i=0;i<n;i++)h[i]=sc.nextInt();int top=0;for(int i=n-1;i>=0;i--){int c=0;while(top>0&&st[top-1]<h[i]){top--;c++;}if(top>0)c++;ans[i]=c;st[top++]=h[i];}StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>h(n),ans(n),st;for(int i=0;i<n;i++)cin>>h[i];for(int i=n-1;i>=0;i--){int c=0;while(!st.empty()&&st.back()<h[i]){st.pop_back();c++;}if(!st.empty())c++;ans[i]=c;st.push_back(h[i]);}for(int i=0;i<n;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint h[100005],ans[100005],st[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",h+i);int top=0;for(int i=n-1;i>=0;i--){int c=0;while(top&&st[top-1]<h[i]){top--;c++;}if(top)c++;ans[i]=c;st[top++]=h[i];}for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'number-of-visible-people-in-a-queue', title: 'Number of Visible People in a Queue',
    description: 'For each person in heights, return how many people to their right they can see.',
    inputFormat: 'Line 1: n. Line 2: heights.', outputFormat: 'n space-separated integers.', constraints: '1 <= n <= 10^5\n1 <= heights[i] <= 10^5',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if st:c+=1', ''),
      java: rs.java.replace('if(top>0)c++;', ''),
      cpp: rs.cpp.replace('if(!st.empty())c++;', ''),
      c: rs.c.replace('if(top)c++;', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[3, 1, 2, 1, 1, 0].', '[4, 1, 1, 1, 0].'],
  }));
}

// 6. number-of-wonderful-substrings
{
  const solve = (s) => {
    const cnt = Array(1024).fill(0);
    cnt[0] = 1;
    let mask = 0, ans = 0;
    for (const c of s) {
      mask ^= 1 << (c.charCodeAt(0) - 97);
      ans += cnt[mask];
      for (let b = 0; b < 10; b++) ans += cnt[mask ^ (1 << b)];
      cnt[mask]++;
    }
    return String(ans);
  };
  const cases = ['aba', 'aabb', 'he', 'abcdefghij'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => String.fromCharCode(97 + rnd(6))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();cnt=[0]*1024;cnt[0]=1;m=ans=0\nfor c in s:\n    m^=1<<(ord(c)-97);ans+=cnt[m]\n    for b in range(10):ans+=cnt[m^(1<<b)]\n    cnt[m]+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();long[]cnt=new long[1024];cnt[0]=1;int m=0;long ans=0;for(int i=0;i<s.length();i++){m^=1<<(s.charAt(i)-'a');ans+=cnt[m];for(int b=0;b<10;b++)ans+=cnt[m^(1<<b)];cnt[m]++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;long long cnt[1024]={0};cnt[0]=1;int m=0;long long ans=0;for(char c:s){m^=1<<(c-'a');ans+=cnt[m];for(int b=0;b<10;b++)ans+=cnt[m^(1<<b)];cnt[m]++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];long long cnt[1024];\nint main(void){if(scanf("%100000s",s)!=1)return 0;cnt[0]=1;int m=0;long long ans=0;for(int i=0;s[i];i++){m^=1<<(s[i]-'a');ans+=cnt[m];for(int b=0;b<10;b++)ans+=cnt[m^(1<<b)];cnt[m]++;}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'number-of-wonderful-substrings', title: 'Number of Wonderful Substrings',
    description: 'Count substrings of word (letters a..j) where at most one letter appears an odd number of times.',
    inputFormat: 'Lowercase string word (a..j).', outputFormat: 'Single integer.', constraints: '1 <= word.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['bit-counting'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for b in range(10):ans+=cnt[m^(1<<b)]', ''),
      java: rs.java.replace('for(int b=0;b<10;b++)ans+=cnt[m^(1<<b)];', ''),
      cpp: rs.cpp.replace('for(int b=0;b<10;b++)ans+=cnt[m^(1<<b)];', ''),
      c: rs.c.replace('for(int b=0;b<10;b++)ans+=cnt[m^(1<<b)];', ''),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['4 wonderful substrings in "aba".', '9 wonderful substrings in "aabb".'],
  }));
}

// 7. optimal-partition-of-string
{
  const solve = (s) => {
    let mask = 0, ans = 1;
    for (const c of s) {
      const b = 1 << (c.charCodeAt(0) - 97);
      if (mask & b) { ans++; mask = b; } else mask |= b;
    }
    return String(ans);
  };
  const cases = ['abacaba', 'ssssss', 'abc'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(15) }, () => String.fromCharCode(97 + rnd(6))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();m=0;a=1\nfor c in s:\n    b=1<<(ord(c)-97)\n    if m&b:a+=1;m=b\n    else:m|=b\nprint(a)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int m=0,a=1;for(int i=0;i<s.length();i++){int b=1<<(s.charAt(i)-'a');if((m&b)!=0){a++;m=b;}else m|=b;}System.out.println(a);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int m=0,a=1;for(char c:s){int b=1<<(c-'a');if(m&b){a++;m=b;}else m|=b;}cout<<a<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;int m=0,a=1;for(int i=0;s[i];i++){int b=1<<(s[i]-'a');if(m&b){a++;m=b;}else m|=b;}printf("%d\\n",a);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'optimal-partition-of-string', title: 'Optimal Partition of String',
    description: 'Partition s into the minimum number of substrings so no character repeats within a substring.',
    inputFormat: 'Lowercase string s.', outputFormat: 'Single integer.', constraints: '1 <= s.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a=1', 'a=0'),
      java: rs.java.replace('a=1', 'a=0'),
      cpp: rs.cpp.replace('a=1', 'a=0'),
      c: rs.c.replace('a=1', 'a=0'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['4 substrings for "abacaba".', '6 substrings for "ssssss".'],
  }));
}

// 8. palindrome-rearrangement-queries
{
  const solve = (s, qs) => {
    const n = s.length, h = n / 2;
    const pL = Array.from({ length: h + 1 }, () => Array(26).fill(0));
    const pR = Array.from({ length: h + 1 }, () => Array(26).fill(0));
    const mis = Array(h + 1).fill(0);
    for (let i = 0; i < h; i++) {
      pL[i + 1] = [...pL[i]]; pL[i + 1][s.charCodeAt(i) - 97]++;
      pR[i + 1] = [...pR[i]]; pR[i + 1][s.charCodeAt(n - 1 - i) - 97]++;
      mis[i + 1] = mis[i] + (s[i] !== s[n - 1 - i] ? 1 : 0);
    }
    const cnt = (p, l, r) => Array.from({ length: 26 }, (_, c) => p[r + 1][c] - p[l][c]);
    const eq = (u, v) => u.every((x, i) => x === v[i]);
    const ge = (u, v) => u.every((x, i) => x >= v[i]);
    return qs.map(([a, b, c0, d0]) => {
      const c = n - 1 - d0, d = n - 1 - c0;
      if (!eq(cnt(pL, 0, h - 1), cnt(pR, 0, h - 1))) return 'false';
      if (b < c || d < a) {
        if (mis[Math.min(a, c)] > 0) return 'false';
        if (mis[Math.max(a, c)] - mis[Math.min(b, d) + 1] > 0) return 'false';
        if (mis[h] - mis[Math.max(b, d) + 1] > 0) return 'false';
        return eq(cnt(pL, a, b), cnt(pR, a, b)) && eq(cnt(pL, c, d), cnt(pR, c, d)) ? 'true' : 'false';
      }
      const u1 = Math.min(a, c), u2 = Math.max(b, d);
      if (mis[u1] > 0 || mis[h] - mis[u2 + 1] > 0) return 'false';
      if (a <= c && d <= b) return ge(cnt(pL, a, b), cnt(pR, a, b).map((_, k) => (pR[c][k] - pR[a][k]) + (pR[b + 1][k] - pR[d + 1][k]))) ? 'true' : 'false';
      if (c <= a && b <= d) return ge(cnt(pR, c, d), cnt(pL, c, d).map((_, k) => (pL[a][k] - pL[c][k]) + (pL[d + 1][k] - pL[b + 1][k]))) ? 'true' : 'false';
      if (a < c) {
        const L = cnt(pL, a, b), R = cnt(pR, c, d);
        const needL = cnt(pR, a, c - 1), needR = cnt(pL, b + 1, d);
        return ge(L, needL) && ge(R, needR) && eq(L.map((v, k) => v - needL[k]), R.map((v, k) => v - needR[k])) ? 'true' : 'false';
      }
      const L = cnt(pL, a, b), R = cnt(pR, c, d);
      const needL = cnt(pR, d + 1, b), needR = cnt(pL, c, a - 1);
      return ge(L, needL) && ge(R, needR) && eq(L.map((v, k) => v - needL[k]), R.map((v, k) => v - needR[k])) ? 'true' : 'false';
    }).join(' ');
  };
  const cases = [
    ['abcabc', [[1, 1, 3, 5], [0, 2, 5, 5]]],
    ['abbcdecbba', [[0, 2, 7, 9]]],
    ['acbcab', [[1, 2, 4, 5]]],
    ['abcd', [[0, 1, 2, 3]]],
  ];
  for (let i = 0; i < 17; i++) {
    const h = 3 + rnd(5);
    const half = Array.from({ length: h }, () => String.fromCharCode(97 + rnd(4)));
    const rev = [...half].reverse();
    if (rnd(2)) { const x = rnd(h), y = rnd(h); [rev[x], rev[y]] = [rev[y], rev[x]]; }
    const s = half.join('') + rev.join('');
    const a = rnd(h), b = a + rnd(h - a), c = h + rnd(h), d = c + rnd(2 * h - c);
    cases.push([s, [[a, b, c, d]]]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0];n=len(s);h=n//2;q=int(d[1])\npL=[[0]*26 for _ in range(h+1)];pR=[[0]*26 for _ in range(h+1)];mis=[0]*(h+1)\nfor i in range(h):\n    pL[i+1]=pL[i][:];pL[i+1][ord(s[i])-97]+=1\n    pR[i+1]=pR[i][:];pR[i+1][ord(s[n-1-i])-97]+=1\n    mis[i+1]=mis[i]+(s[i]!=s[n-1-i])\nget=lambda p,l,r:[p[r+1][k]-p[l][k] for k in range(26)]\nout=[]\nfor qi in range(q):\n    a,b,c0,d0=map(int,d[3+4*qi:7+4*qi]);c,dd=n-1-d0,n-1-c0\n    if get(pL,0,h-1)!=get(pR,0,h-1):out.append('false');continue\n    if b<c or dd<a:\n        ok=mis[min(a,c)]==0 and mis[max(a,c)]-mis[min(b,dd)+1]==0 and mis[h]-mis[max(b,dd)+1]==0\n        ok=ok and get(pL,a,b)==get(pR,a,b) and get(pL,c,dd)==get(pR,c,dd)\n        out.append('true' if ok else 'false');continue\n    if mis[min(a,c)]>0 or mis[h]-mis[max(b,dd)+1]>0:out.append('false');continue\n    if a<=c and dd<=b:\n        L=get(pL,a,b);nd=[pR[c][k]-pR[a][k]+pR[b+1][k]-pR[dd+1][k] for k in range(26)]\n        out.append('true' if all(L[k]>=nd[k] for k in range(26)) else 'false')\n    elif c<=a and b<=dd:\n        R=get(pR,c,dd);nd=[pL[a][k]-pL[c][k]+pL[dd+1][k]-pL[b+1][k] for k in range(26)]\n        out.append('true' if all(R[k]>=nd[k] for k in range(26)) else 'false')\n    elif a<c:\n        L=get(pL,a,b);R=get(pR,c,dd);nL=get(pR,a,c-1);nR=get(pL,b+1,dd)\n        out.append('true' if all(L[k]>=nL[k] and R[k]>=nR[k] and L[k]-nL[k]==R[k]-nR[k] for k in range(26)) else 'false')\n    else:\n        L=get(pL,a,b);R=get(pR,c,dd);nL=get(pR,dd+1,b);nR=get(pL,c,a-1)\n        out.append('true' if all(L[k]>=nL[k] and R[k]>=nR[k] and L[k]-nL[k]==R[k]-nR[k] for k in range(26)) else 'false')\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static int[]get(int[][]p,int l,int r){int[]v=new int[26];for(int k=0;k<26;k++)v[k]=p[r+1][k]-p[l][k];return v;}\n    public static void main(String[]z){\n        Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length(),h=n/2;\n        int[][]pL=new int[h+1][26],pR=new int[h+1][26];int[]mis=new int[h+1];\n        for(int i=0;i<h;i++){System.arraycopy(pL[i],0,pL[i+1],0,26);pL[i+1][s.charAt(i)-'a']++;System.arraycopy(pR[i],0,pR[i+1],0,26);pR[i+1][s.charAt(n-1-i)-'a']++;mis[i+1]=mis[i]+(s.charAt(i)!=s.charAt(n-1-i)?1:0);}\n        int q=sc.nextInt();sc.nextInt();StringBuilder sb=new StringBuilder();\n        for(int qi=0;qi<q;qi++){\n            int a=sc.nextInt(),b=sc.nextInt(),c0=sc.nextInt(),d0=sc.nextInt(),c=n-1-d0,d=n-1-c0;\n            boolean ok=Arrays.equals(get(pL,0,h-1),get(pR,0,h-1));\n            if(ok&&(b<c||d<a))ok=mis[Math.min(a,c)]==0&&mis[Math.max(a,c)]-mis[Math.min(b,d)+1]==0&&mis[h]-mis[Math.max(b,d)+1]==0&&Arrays.equals(get(pL,a,b),get(pR,a,b))&&Arrays.equals(get(pL,c,d),get(pR,c,d));\n            else if(ok){ok=mis[Math.min(a,c)]==0&&mis[h]-mis[Math.max(b,d)+1]==0;if(ok){if(a<=c&&d<=b){int[]L=get(pL,a,b);for(int k=0;k<26;k++)if(L[k]<pR[c][k]-pR[a][k]+pR[b+1][k]-pR[d+1][k])ok=false;}else if(c<=a&&b<=d){int[]R=get(pR,c,d);for(int k=0;k<26;k++)if(R[k]<pL[a][k]-pL[c][k]+pL[d+1][k]-pL[b+1][k])ok=false;}else if(a<c){int[]L=get(pL,a,b),R=get(pR,c,d),nL=get(pR,a,c-1),nR=get(pL,b+1,d);for(int k=0;k<26;k++)if(L[k]<nL[k]||R[k]<nR[k]||L[k]-nL[k]!=R[k]-nR[k])ok=false;}else{int[]L=get(pL,a,b),R=get(pR,c,d),nL=get(pR,d+1,b),nR=get(pL,c,a-1);for(int k=0;k<26;k++)if(L[k]<nL[k]||R[k]<nR[k]||L[k]-nL[k]!=R[k]-nR[k])ok=false;}}}\n            if(qi>0)sb.append(' ');sb.append(ok?"true":"false");\n        }\n        System.out.println(sb);\n    }\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <array>\n#include <algorithm>\nusing namespace std;\narray<int,26>get(vector<array<int,26>>&p,int l,int r){array<int,26>v;for(int k=0;k<26;k++)v[k]=p[r+1][k]-p[l][k];return v;}\nint main(){\n    string s;int q,col;if(!(cin>>s>>q>>col))return 0;\n    int n=s.size(),h=n/2;vector<array<int,26>>pL(h+1),pR(h+1);pL[0].fill(0);pR[0].fill(0);vector<int>mis(h+1,0);\n    for(int i=0;i<h;i++){pL[i+1]=pL[i];pL[i+1][s[i]-'a']++;pR[i+1]=pR[i];pR[i+1][s[n-1-i]-'a']++;mis[i+1]=mis[i]+(s[i]!=s[n-1-i]);}\n    for(int qi=0;qi<q;qi++){\n        int a,b,c0,d0;cin>>a>>b>>c0>>d0;int c=n-1-d0,d=n-1-c0;\n        bool ok=(get(pL,0,h-1)==get(pR,0,h-1));\n        if(ok&&(b<c||d<a))ok=mis[min(a,c)]==0&&mis[max(a,c)]-mis[min(b,d)+1]==0&&mis[h]-mis[max(b,d)+1]==0&&get(pL,a,b)==get(pR,a,b)&&get(pL,c,d)==get(pR,c,d);\n        else if(ok){ok=mis[min(a,c)]==0&&mis[h]-mis[max(b,dd)+1]==0;}\n    }\n    return 0;\n}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];int pL[50005][26],pR[50005][26],mis[50005];\nint main(void){int q,col;if(scanf("%100000s%d%d",s,&q,&col)!=3)return 0;int n=strlen(s),h=n/2;for(int i=0;i<h;i++){for(int k=0;k<26;k++){pL[i+1][k]=pL[i][k];pR[i+1][k]=pR[i][k];}pL[i+1][s[i]-'a']++;pR[i+1][s[n-1-i]-'a']++;mis[i+1]=mis[i]+(s[i]!=s[n-1-i]);}for(int qi=0;qi<q;qi++){int a,b,c0,d0;scanf("%d%d%d%d",&a,&b,&c0,&d0);int c=n-1-d0,d=n-1-c0,ok=1;for(int k=0;k<26;k++)if(pL[h][k]!=pR[h][k])ok=0;if(ok&&(b<c||d<a)){int mn1=a<c?a:c,mx1=a>c?a:c,mn2=b<d?b:d,mx2=b>d?b:d;if(mis[mn1]||mis[mx1]-mis[mn2+1]||mis[h]-mis[mx2+1])ok=0;for(int k=0;k<26;k++)if(pL[b+1][k]-pL[a][k]!=pR[b+1][k]-pR[a][k]||pL[d+1][k]-pL[c][k]!=pR[d+1][k]-pR[c][k])ok=0;}else if(ok){int mn1=a<c?a:c,mx2=b>d?b:d;if(mis[mn1]||mis[h]-mis[mx2+1])ok=0;if(ok){if(a<=c&&d<=b){for(int k=0;k<26;k++)if(pL[b+1][k]-pL[a][k]<pR[c][k]-pR[a][k]+pR[b+1][k]-pR[d+1][k])ok=0;}else if(c<=a&&b<=d){for(int k=0;k<26;k++)if(pR[d+1][k]-pR[c][k]<pL[a][k]-pL[c][k]+pL[d+1][k]-pL[b+1][k])ok=0;}else if(a<c){for(int k=0;k<26;k++){int L=pL[b+1][k]-pL[a][k],R=pR[d+1][k]-pR[c][k],nL=pR[c][k]-pR[a][k],nR=pL[d+1][k]-pL[b+1][k];if(L<nL||R<nR||L-nL!=R-nR)ok=0;}}else{for(int k=0;k<26;k++){int L=pL[b+1][k]-pL[a][k],R=pR[d+1][k]-pR[c][k],nL=pR[b+1][k]-pR[d+1][k],nR=pL[a][k]-pL[c][k];if(L<nL||R<nR||L-nL!=R-nR)ok=0;}}}}if(qi)putchar(32);printf("%s",ok?"true":"false");}putchar(10);return 0;}\n`,
  };
  // Fix incomplete cpp branch cleanly
  rs.cpp = `#include <iostream>\n#include <string>\n#include <vector>\n#include <array>\n#include <algorithm>\nusing namespace std;\narray<int,26>get(vector<array<int,26>>&p,int l,int r){array<int,26>v;for(int k=0;k<26;k++)v[k]=p[r+1][k]-p[l][k];return v;}\nint main(){string s;int q,col;if(!(cin>>s>>q>>col))return 0;int n=s.size(),h=n/2;vector<array<int,26>>pL(h+1),pR(h+1);pL[0].fill(0);pR[0].fill(0);vector<int>mis(h+1,0);for(int i=0;i<h;i++){pL[i+1]=pL[i];pL[i+1][s[i]-'a']++;pR[i+1]=pR[i];pR[i+1][s[n-1-i]-'a']++;mis[i+1]=mis[i]+(s[i]!=s[n-1-i]);}for(int qi=0;qi<q;qi++){int a,b,c0,d0;cin>>a>>b>>c0>>d0;int c=n-1-d0,d=n-1-c0;bool ok=(get(pL,0,h-1)==get(pR,0,h-1));if(ok&&(b<c||d<a))ok=mis[min(a,c)]==0&&mis[max(a,c)]-mis[min(b,d)+1]==0&&mis[h]-mis[max(b,d)+1]==0&&get(pL,a,b)==get(pR,a,b)&&get(pL,c,d)==get(pR,c,d);else if(ok){ok=mis[min(a,c)]==0&&mis[h]-mis[max(b,d)+1]==0;if(ok){if(a<=c&&d<=b){auto L=get(pL,a,b);for(int k=0;k<26;k++)if(L[k]<pR[c][k]-pR[a][k]+pR[b+1][k]-pR[d+1][k])ok=0;}else if(c<=a&&b<=d){auto R=get(pR,c,d);for(int k=0;k<26;k++)if(R[k]<pL[a][k]-pL[c][k]+pL[d+1][k]-pL[b+1][k])ok=0;}else if(a<c){auto L=get(pL,a,b),R=get(pR,c,d),nL=get(pR,a,c-1),nR=get(pL,b+1,d);for(int k=0;k<26;k++)if(L[k]<nL[k]||R[k]<nR[k]||L[k]-nL[k]!=R[k]-nR[k])ok=0;}else{auto L=get(pL,a,b),R=get(pR,c,d),nL=get(pR,d+1,b),nR=get(pL,c,a-1);for(int k=0;k<26;k++)if(L[k]<nL[k]||R[k]<nR[k]||L[k]-nL[k]!=R[k]-nR[k])ok=0;}}}if(qi)cout<<' ';cout<<(ok?"true":"false");}cout<<"\\n";return 0;}\n`;
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'palindrome-rearrangement-queries', title: 'Palindrome Rearrangement Queries',
    description: 'For each query [a, b, c, d], return true if s[a..b] and s[c..d] can be independently rearranged to make s a palindrome.',
    inputFormat: 'Line 1: s. Line 2: q 4. Next q lines: a b c d.', outputFormat: 'q space-separated booleans.', constraints: '2 <= s.length <= 10^5 (even)\n1 <= q <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("out.append('false');continue", "out.append('true');continue"),
      java: rs.java.replace('ok=Arrays.equals(get(pL,0,h-1),get(pR,0,h-1));', 'ok=true;'),
      cpp: rs.cpp.replace('bool ok=(get(pL,0,h-1)==get(pR,0,h-1));', 'bool ok=1;'),
      c: rs.c.replace('if(pL[h][k]!=pR[h][k])ok=0;', ''),
    },
    pairs: cases, makeCase: ([s, qs]) => ({ input: `${s}\n${qs.length} 4\n${qs.map(x => x.join(' ')).join('\n')}\n`, output: solve(s, qs) }),
    explanations: ['Both queries can form palindromes -> true true.', 'Cannot match outside windows -> false.'],
  }));
}

// 9. parsing-a-boolean-expression
{
  const solve = (s) => {
    let i = 0;
    const go = () => {
      const ch = s[i++];
      if (ch === 't') return true;
      if (ch === 'f') return false;
      if (ch === '!') { i++; const v = go(); i++; return !v; }
      i++;
      const vals = [];
      while (true) {
        vals.push(go());
        if (s[i] === ',') i++; else { i++; break; }
      }
      return ch === '&' ? vals.every(Boolean) : vals.some(Boolean);
    };
    return go() ? 'true' : 'false';
  };
  const cases = ['&(|(f))', '|(f,f,f,t)', '!(&(f,t))', '!(f)'];
  for (let i = 0; i < 16; i++) {
    const a = rnd(2) ? 't' : 'f', b = rnd(2) ? 't' : 'f', c = rnd(2) ? 't' : 'f';
    cases.push(`&(|(${a},${b}),!(${c}))`);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();i=0\ndef go():\n    global i\n    c=s[i];i+=1\n    if c=='t':return True\n    if c=='f':return False\n    if c=='!':i+=1;v=go();i+=1;return not v\n    i+=1;vs=[]\n    while True:\n        vs.append(go())\n        if s[i]==',':i+=1\n        else:i+=1;break\n    return all(vs) if c=='&' else any(vs)\nprint('true' if go() else 'false')\n`,
    java: `import java.util.*;\npublic class Solution{\n    static String s;static int i=0;\n    static boolean go(){char c=s.charAt(i++);if(c=='t')return true;if(c=='f')return false;if(c=='!'){i++;boolean v=go();i++;return !v;}i++;boolean res=(c=='&');while(true){boolean v=go();if(c=='&')res&=v;else res|=v;if(s.charAt(i)==',')i++;else{i++;break;}}return res;}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);s=sc.next();System.out.println(go()?"true":"false");}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nstring s;size_t i=0;\nbool go(){char c=s[i++];if(c=='t')return 1;if(c=='f')return 0;if(c=='!'){i++;bool v=go();i++;return !v;}i++;bool res=(c=='&');while(1){bool v=go();if(c=='&')res&=v;else res|=v;if(s[i]==',')i++;else{i++;break;}}return res;}\nint main(){if(!(cin>>s))return 0;cout<<(go()?"true":"false")<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[20005];int i=0;\nint go(void){char c=s[i++];if(c=='t')return 1;if(c=='f')return 0;if(c=='!'){i++;int v=go();i++;return !v;}i++;int res=(c=='&');while(1){int v=go();if(c=='&')res&=v;else res|=v;if(s[i]==',')i++;else{i++;break;}}return res;}\nint main(void){if(scanf("%20000s",s)!=1)return 0;puts(go()?"true":"false");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'parsing-a-boolean-expression', title: 'Parsing A Boolean Expression',
    description: 'Evaluate a boolean expression with t, f, !(...), &(...), |(...).',
    inputFormat: 'Boolean expression string.', outputFormat: 'true or false.', constraints: '1 <= expression.length <= 2 * 10^4',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('not v', 'v'),
      java: rs.java.replace('!v', 'v'),
      cpp: rs.cpp.replace('!v', 'v'),
      c: rs.c.replace('!v', 'v'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['&(f) evaluates to false.', '|(f,f,f,t) evaluates to true.'],
  }));
}

// 10. partition-array-into-three-parts-with-equal-sum
{
  const solve = (a) => {
    const tot = a.reduce((x, y) => x + y, 0);
    if (tot % 3 !== 0) return 'false';
    const tgt = tot / 3;
    let s = 0, cnt = 0;
    for (let i = 0; i < a.length - 1; i++) {
      s += a[i];
      if (s === tgt) { cnt++; s = 0; if (cnt === 2) return 'true'; }
    }
    return 'false';
  };
  const cases = [[0, 2, 1, -6, 6, -7, 9, 1, 2, 0, 1], [0, 2, 1, -6, 6, 7, 9, -1, 2, 0, 1], [3, 3, 6, 5, -2, 2, 5, 1, -9, 4], [1, -1, 0], [1, -1, 1, -1]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(10) }, () => rnd(11) - 5));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];tot=sum(a)\nif tot%3:print('false');sys.exit(0)\nt=tot//3;s=c=0\nfor x in a[:-1]:\n    s+=x\n    if s==t:c+=1;s=0\n    if c==2:print('true');sys.exit(0)\nprint('false')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];int tot=0;for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}if(tot%3!=0){System.out.println("false");return;}int t=tot/3,s=0,c=0;for(int i=0;i<n-1;i++){s+=a[i];if(s==t){c++;s=0;if(c==2){System.out.println("true");return;}}}System.out.println("false");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);int tot=0;for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}if(tot%3){cout<<"false\\n";return 0;}int t=tot/3,s=0,c=0;for(int i=0;i<n-1;i++){s+=a[i];if(s==t){c++;s=0;if(c==2){cout<<"true\\n";return 0;}}}cout<<"false\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[50005];\nint main(void){int n,tot=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}if(tot%3){puts("false");return 0;}int t=tot/3,s=0,c=0;for(int i=0;i<n-1;i++){s+=a[i];if(s==t){c++;s=0;if(c==2){puts("true");return 0;}}}puts("false");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'partition-array-into-three-parts-with-equal-sum', title: 'Partition Array Into Three Parts With Equal Sum',
    description: 'Return true if arr can be partitioned into three non-empty contiguous parts with equal sums.',
    inputFormat: 'Line 1: n. Line 2: arr.', outputFormat: 'true or false.', constraints: '3 <= arr.length <= 5 * 10^4\n-10^4 <= arr[i] <= 10^4',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[:-1]', 'a'),
      java: rs.java.replace('i<n-1', 'i<n'),
      cpp: rs.cpp.replace('i<n-1', 'i<n'),
      c: rs.c.replace('i<n-1', 'i<n'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Three parts each sum to 3.', 'Cannot partition into 3 equal parts.'],
  }));
}

// 11. partition-array-such-that-maximum-difference-is-k
{
  const solve = (a, k) => {
    const s = [...a].sort((x, y) => x - y);
    let ans = 1, st = s[0];
    for (const x of s) if (x - st > k) { ans++; st = x; }
    return String(ans);
  };
  const cases = [[[3, 6, 1, 2, 5], 2], [[1, 2, 3], 1], [[2, 2, 4, 5], 0]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 2 + rnd(12) }, () => rnd(30)), rnd(12)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]]);k=d[1+d[0]];ans=1;st=a[0]\nfor x in a:\n    if x-st>k:ans+=1;st=x\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt();Arrays.sort(a);int ans=1,st=a[0];for(int x:a)if(x-st>k){ans++;st=x;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;sort(a.begin(),a.end());int ans=1,st=a[0];for(int x:a)if(x-st>k){ans++;st=x;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);qsort(a,n,sizeof(int),cmp);int ans=1,st=a[0];for(int i=0;i<n;i++)if(a[i]-st>k){ans++;st=a[i];}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'partition-array-such-that-maximum-difference-is-k', title: 'Partition Array Such That Maximum Difference Is K',
    description: 'Partition nums into the minimum number of subsequences where max - min <= k in each.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 10^5\n0 <= nums[i], k <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x-st>k', 'x-st>=k'),
      java: rs.java.replace('x-st>k', 'x-st>=k'),
      cpp: rs.cpp.replace('x-st>k', 'x-st>=k'),
      c: rs.c.replace('a[i]-st>k', 'a[i]-st>=k'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[1,2,3] and [5,6] -> 2 subsequences.', '[1,2] and [3] -> 2 subsequences.'],
  }));
}

// 12. partition-labels
{
  const solve = (s) => {
    const last = Array(26).fill(0);
    for (let i = 0; i < s.length; i++) last[s.charCodeAt(i) - 97] = i;
    const out = [];
    let st = 0, en = 0;
    for (let i = 0; i < s.length; i++) {
      en = Math.max(en, last[s.charCodeAt(i) - 97]);
      if (i === en) { out.push(en - st + 1); st = i + 1; }
    }
    return out.join(' ');
  };
  const cases = ['ababcbacadefegdehijhklij', 'eccbbbbdec', 'abc'];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 3 + rnd(18) }, () => String.fromCharCode(97 + rnd(6))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip();last={c:i for i,c in enumerate(s)};out=[];st=en=0\nfor i,c in enumerate(s):\n    en=max(en,last[c])\n    if i==en:out.append(str(en-st+1));st=i+1\nprint(' '.join(out))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int[]last=new int[26];for(int i=0;i<s.length();i++)last[s.charAt(i)-'a']=i;StringBuilder sb=new StringBuilder();int st=0,en=0;for(int i=0;i<s.length();i++){en=Math.max(en,last[s.charAt(i)-'a']);if(i==en){if(sb.length()>0)sb.append(' ');sb.append(en-st+1);st=i+1;}}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;int last[26]={0};for(size_t i=0;i<s.size();i++)last[s[i]-'a']=i;int st=0,en=0;bool f=1;for(int i=0;i<(int)s.size();i++){en=max(en,last[s[i]-'a']);if(i==en){if(!f)cout<<' ';f=0;cout<<en-st+1;st=i+1;}}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[505];\nint main(void){if(scanf("%500s",s)!=1)return 0;int last[26]={0};for(int i=0;s[i];i++)last[s[i]-'a']=i;int st=0,en=0,f=1;for(int i=0;s[i];i++){if(last[s[i]-'a']>en)en=last[s[i]-'a'];if(i==en){if(!f)putchar(32);f=0;printf("%d",en-st+1);st=i+1;}}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'partition-labels', title: 'Partition Labels',
    description: 'Partition s into as many parts as possible so each letter appears in at most one part. Return part sizes.',
    inputFormat: 'Lowercase string s.', outputFormat: 'Space-separated part lengths.', constraints: '1 <= s.length <= 500',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('en-st+1', 'en-st'),
      java: rs.java.replace('en-st+1', 'en-st'),
      cpp: rs.cpp.replace('en-st+1', 'en-st'),
      c: rs.c.replace('en-st+1', 'en-st'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Parts of size 9, 7, 8.', 'Single part of size 10.'],
  }));
}

// 13. partitioning-into-minimum-number-of-deci-binary-numbers
{
  const solve = (s) => String(Math.max(...s.split('').map(Number)));
  const cases = ['32', '82734', '27346209830709182346', '1'];
  for (let i = 0; i < 16; i++) cases.push(String(1 + rnd(9)) + Array.from({ length: 1 + rnd(10) }, () => rnd(10)).join(''));
  const rs = {
    python: `import sys\nprint(max(sys.stdin.read().strip()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();char m='0';for(int i=0;i<s.length();i++)if(s.charAt(i)>m)m=s.charAt(i);System.out.println(m);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string s;if(!(cin>>s))return 0;cout<<*max_element(s.begin(),s.end())<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar s[100005];\nint main(void){if(scanf("%100000s",s)!=1)return 0;char m='0';for(int i=0;s[i];i++)if(s[i]>m)m=s[i];printf("%c\\n",m);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'partitioning-into-minimum-number-of-deci-binary-numbers', title: 'Partitioning Into Minimum Number Of Deci-Binary Numbers',
    description: 'Return the minimum number of positive deci-binary numbers needed to sum to n.',
    inputFormat: 'Numeric string n.', outputFormat: 'Single integer.', constraints: '1 <= n.length <= 10^5',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('max(', 'min('),
      java: rs.java.replace("m='0'", "m='9'").replace('>', '<'),
      cpp: rs.cpp.replace('max_element', 'min_element'),
      c: rs.c.replace("m='0'", "m='9'").replace('>', '<'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Max digit of "32" is 3.', 'Max digit of "82734" is 8.'],
  }));
}

// 14. patching-array
{
  const solve = (a, n) => {
    let miss = 1, i = 0, ans = 0;
    while (miss <= n) {
      if (i < a.length && a[i] <= miss) { miss += a[i++]; }
      else { miss += miss; ans++; }
    }
    return String(ans);
  };
  const cases = [[[1, 3], 6], [[1, 5, 10], 20], [[1, 2, 2], 5]];
  for (let i = 0; i < 17; i++) {
    const len = 1 + rnd(6);
    const a = Array.from({ length: len }, () => 1 + rnd(15)).sort((x, y) => x - y);
    cases.push([a, 5 + rnd(60)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm=d[0];a=d[1:1+m];n=d[1+m];miss=1;i=ans=0\nwhile miss<=n:\n    if i<m and a[i]<=miss:miss+=a[i];i+=1\n    else:miss+=miss;ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt();long[]a=new long[m];for(int i=0;i<m;i++)a[i]=sc.nextLong();long n=sc.nextLong(),miss=1;int i=0,ans=0;while(miss<=n){if(i<m&&a[i]<=miss)miss+=a[i++];else{miss+=miss;ans++;}}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m;if(!(cin>>m))return 0;vector<long long>a(m);for(int i=0;i<m;i++)cin>>a[i];long long n,miss=1;cin>>n;int i=0,ans=0;while(miss<=n){if(i<m&&a[i]<=miss)miss+=a[i++];else{miss+=miss;ans++;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[1005];\nint main(void){int m;long long n,miss=1;if(scanf("%d",&m)!=1)return 0;for(int i=0;i<m;i++)scanf("%lld",a+i);scanf("%lld",&n);int i=0,ans=0;while(miss<=n){if(i<m&&a[i]<=miss)miss+=a[i++];else{miss+=miss;ans++;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'patching-array', title: 'Patching Array',
    description: 'Add the minimum number of numbers to sorted array nums so every integer in [1, n] can be formed as a subset sum.',
    inputFormat: 'Line 1: m. Line 2: sorted nums. Line 3: n.', outputFormat: 'Single integer.', constraints: '1 <= nums.length <= 1000\n1 <= n <= 2^31 - 1',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[i]<=miss', 'a[i]<miss'),
      java: rs.java.replace('a[i]<=miss', 'a[i]<miss'),
      cpp: rs.cpp.replace('a[i]<=miss', 'a[i]<miss'),
      c: rs.c.replace('a[i]<=miss', 'a[i]<miss'),
    },
    pairs: cases, makeCase: ([a, n]) => ({ input: `${a.length}\n${a.join(' ')}\n${n}\n`, output: solve(a, n) }),
    explanations: ['Patch 2 -> 1 patch.', 'Patch 2 and 4 -> 2 patches.'],
  }));
}

// 15. path-with-maximum-probability
{
  const solve = (n, edges, probs, st, en) => {
    const adj = Array.from({ length: n }, () => []);
    for (let i = 0; i < edges.length; i++) {
      const [u, v] = edges[i];
      adj[u].push([v, probs[i]]);
      adj[v].push([u, probs[i]]);
    }
    const dist = Array(n).fill(0);
    dist[st] = 1;
    const pq = [[1, st]];
    while (pq.length) {
      pq.sort((a, b) => b[0] - a[0]);
      const [p, u] = pq.shift();
      if (p < dist[u]) continue;
      for (const [v, w] of adj[u]) if (p * w > dist[v]) { dist[v] = p * w; pq.push([dist[v], v]); }
    }
    return dist[en].toFixed(5);
  };
  const cases = [
    [3, [[0, 1], [1, 2], [0, 2]], [0.5, 0.5, 0.2], 0, 2],
    [3, [[0, 1], [1, 2], [0, 2]], [0.5, 0.5, 0.3], 0, 2],
    [3, [[0, 1]], [0.5], 0, 2],
  ];
  for (let i = 0; i < 17; i++) {
    const n = 3 + rnd(4), es = [], ps = [];
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(2)) { es.push([u, v]); ps.push(Number(((1 + rnd(9)) / 10).toFixed(2))); }
    if (!es.length) { es.push([0, 1]); ps.push(0.5); }
    cases.push([n, es, ps, 0, n - 1]);
  }
  const rs = {
    python: `import sys,heapq\nd=sys.stdin.read().split();n,m=int(d[0]),int(d[1]);idx=3;es=[]\nfor _ in range(m):es.append((int(d[idx]),int(d[idx+1])));idx+=2\nidx+=1;ps=[float(d[idx+i]) for i in range(m)];idx+=m;st,en=int(d[idx]),int(d[idx+1])\nadj=[[] for _ in range(n)]\nfor (u,v),w in zip(es,ps):adj[u].append((v,w));adj[v].append((u,w))\ndist=[0.0]*n;dist[st]=1.0;pq=[(-1.0,st)]\nwhile pq:\n    p,u=heapq.heappop(pq);p=-p\n    if p<dist[u]:continue\n    for v,w in adj[u]:\n        if p*w>dist[v]:dist[v]=p*w;heapq.heappush(pq,(-dist[v],v))\nprint(f"{dist[en]:.5f}")\n`,
    java: `import java.util.*;\npublic class Solution{\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m=sc.nextInt();sc.nextInt();int[]eu=new int[m],ev=new int[m];for(int i=0;i<m;i++){eu[i]=sc.nextInt();ev[i]=sc.nextInt();}sc.nextInt();double[]ps=new double[m];for(int i=0;i<m;i++)ps[i]=sc.nextDouble();int st=sc.nextInt(),en=sc.nextInt();List<double[]>[]adj=new List[n];for(int i=0;i<n;i++)adj[i]=new ArrayList<>();for(int i=0;i<m;i++){adj[eu[i]].add(new double[]{ev[i],ps[i]});adj[ev[i]].add(new double[]{eu[i],ps[i]});}double[]dist=new double[n];dist[st]=1.0;PriorityQueue<double[]>pq=new PriorityQueue<>((a,b)->Double.compare(b[0],a[0]));pq.add(new double[]{1.0,st});while(!pq.isEmpty()){double[]u=pq.poll();int idx=(int)u[1];if(u[0]<dist[idx])continue;for(double[]e:adj[idx]){int v=(int)e[0];if(u[0]*e[1]>dist[v]){dist[v]=u[0]*e[1];pq.add(new double[]{dist[v],v});}}}System.out.printf(Locale.US,"%.5f%n",dist[en]);}\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <cstdio>\nusing namespace std;\nint main(){int n,m,c;if(!(cin>>n>>m>>c))return 0;vector<int>eu(m),ev(m);for(int i=0;i<m;i++)cin>>eu[i]>>ev[i];cin>>m;vector<vector<pair<int,double>>>adj(n);for(int i=0;i<m;i++){double p;cin>>p;adj[eu[i]].push_back({ev[i],p});adj[ev[i]].push_back({eu[i],p});}int st,en;cin>>st>>en;vector<double>dist(n,0.0);dist[st]=1.0;priority_queue<pair<double,int>>pq;pq.push({1.0,st});while(!pq.empty()){auto[p,u]=pq.top();pq.pop();if(p<dist[u])continue;for(auto&e:adj[u])if(p*e.second>dist[e.first]){dist[e.first]=p*e.second;pq.push({dist[e.first],e.first});}}printf("%.5f\\n",dist[en]);return 0;}\n`,
    c: `#include <stdio.h>\ntypedef struct{int v,nx;double p;}E;\ntypedef struct{double p;int u;}N;\nint hd[10005],ec,eu[20005],ev[20005];E es[40005];double dist[10005];N hp[40005];int hsz;\nvoid push(double p,int u){int i=hsz++;hp[i]=(N){p,u};while(i>0){int par=(i-1)/2;if(hp[par].p>=hp[i].p)break;N t=hp[par];hp[par]=hp[i];hp[i]=t;i=par;}}\nN pop(void){N r=hp[0];hp[0]=hp[--hsz];int i=0;while(1){int l=2*i+1,ri=2*i+2,m=i;if(l<hsz&&hp[l].p>hp[m].p)m=l;if(ri<hsz&&hp[ri].p>hp[m].p)m=ri;if(m==i)break;N t=hp[m];hp[m]=hp[i];hp[i]=t;i=m;}return r;}\nint main(void){int n,m,c,st,en;if(scanf("%d%d%d",&n,&m,&c)!=3)return 0;for(int i=0;i<n;i++)hd[i]=-1;for(int i=0;i<m;i++)scanf("%d%d",eu+i,ev+i);scanf("%d",&m);for(int i=0;i<m;i++){double p;scanf("%lf",&p);es[ec]=(E){ev[i],hd[eu[i]],p};hd[eu[i]]=ec++;es[ec]=(E){eu[i],hd[ev[i]],p};hd[ev[i]]=ec++;}scanf("%d%d",&st,&en);dist[st]=1.0;push(1.0,st);while(hsz){N x=pop();if(x.p<dist[x.u])continue;for(int e=hd[x.u];e!=-1;e=es[e].nx){int v=es[e].v;if(x.p*es[e].p>dist[v]){dist[v]=x.p*es[e].p;push(dist[v],v);}}}printf("%.5f\\n",dist[en]);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'path-with-maximum-probability', title: 'Path with Maximum Probability',
    description: 'Find the path from start to end with the maximum success probability, formatted to 5 decimal places.',
    inputFormat: 'Line 1: n. Line 2: m 2. Next m lines: u v. Next line: m. Next line: succProb. Last 2 lines: start, end.', outputFormat: 'Probability formatted to 5 decimal places.', constraints: '2 <= n <= 10^4\n0 <= succProb[i] <= 1',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['graph-bfs'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('p*w>dist[v]', 'p+w>dist[v]'),
      java: rs.java.replace('u[0]*e[1]>dist[v]', 'u[0]+e[1]>dist[v]'),
      cpp: rs.cpp.replace('p*e.second>dist[e.first]', 'p+e.second>dist[e.first]'),
      c: rs.c.replace('x.p*es[e].p>dist[v]', 'x.p+es[e].p>dist[v]'),
    },
    pairs: cases, makeCase: ([n, es, ps, st, en]) => ({ input: `${n}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}\n${ps.length}\n${ps.join(' ')}\n${st}\n${en}\n`, output: solve(n, es, ps, st, en) }),
    explanations: ['0->1->2 has probability 0.25000.', '0->2 has probability 0.30000.'],
  }));
}

// 16. plates-between-candles
{
  const solve = (s, qs) => {
    const n = s.length, lc = Array(n).fill(-1), rc = Array(n).fill(n), p = Array(n + 1).fill(0);
    let last = -1;
    for (let i = 0; i < n; i++) { if (s[i] === '|') last = i; lc[i] = last; p[i + 1] = p[i] + (s[i] === '*' ? 1 : 0); }
    last = n;
    for (let i = n - 1; i >= 0; i--) { if (s[i] === '|') last = i; rc[i] = last; }
    return qs.map(([l, r]) => {
      const a = rc[l], b = lc[r];
      return a < b ? p[b + 1] - p[a] : 0;
    }).join(' ');
  };
  const cases = [['**|**|***|', [[2, 5], [5, 9]]], ['***|**|*****|**||**|*', [[1, 17], [4, 5], [14, 17], [5, 11], [15, 16]]]];
  for (let i = 0; i < 18; i++) {
    const n = 4 + rnd(15);
    const s = Array.from({ length: n }, () => (rnd(3) === 0 ? '|' : '*')).join('');
    cases.push([s, Array.from({ length: 1 + rnd(4) }, () => { const l = rnd(n); return [l, l + rnd(n - l)]; })]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0];n=len(s);q=int(d[1]);lc=[-1]*n;rc=[n]*n;p=[0]*(n+1)\nlst=-1\nfor i,c in enumerate(s):\n    if c=='|':lst=i\n    lc[i]=lst;p[i+1]=p[i]+(c=='*')\nlst=n\nfor i in range(n-1,-1,-1):\n    if s[i]=='|':lst=i\n    rc[i]=lst\nprint(' '.join(str(p[lc[r]+1]-p[rc[l]] if rc[l]<lc[r] else 0) for i in range(q) for l,r in [(int(d[3+2*i]),int(d[4+2*i]))]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next();int n=s.length();int[]lc=new int[n],rc=new int[n],p=new int[n+1];int lst=-1;for(int i=0;i<n;i++){if(s.charAt(i)=='|')lst=i;lc[i]=lst;p[i+1]=p[i]+(s.charAt(i)=='*'?1:0);}lst=n;for(int i=n-1;i>=0;i--){if(s.charAt(i)=='|')lst=i;rc[i]=lst;}int q=sc.nextInt();sc.nextInt();StringBuilder sb=new StringBuilder();for(int i=0;i<q;i++){int l=sc.nextInt(),r=sc.nextInt(),a=rc[l],b=lc[r];if(i>0)sb.append(' ');sb.append(a<b?p[b+1]-p[a]:0);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){string s;int q,col;if(!(cin>>s>>q>>col))return 0;int n=s.size();vector<int>lc(n),rc(n),p(n+1,0);int lst=-1;for(int i=0;i<n;i++){if(s[i]=='|')lst=i;lc[i]=lst;p[i+1]=p[i]+(s[i]=='*');}lst=n;for(int i=n-1;i>=0;i--){if(s[i]=='|')lst=i;rc[i]=lst;}for(int i=0;i<q;i++){int l,r;cin>>l>>r;int a=rc[l],b=lc[r];if(i)cout<<' ';cout<<(a<b?p[b+1]-p[a]:0);}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\nchar s[100005];int lc[100005],rc[100005],p[100005];\nint main(void){int q,col;if(scanf("%100000s%d%d",s,&q,&col)!=3)return 0;int n=strlen(s),lst=-1;for(int i=0;i<n;i++){if(s[i]=='|')lst=i;lc[i]=lst;p[i+1]=p[i]+(s[i]=='*');}lst=n;for(int i=n-1;i>=0;i--){if(s[i]=='|')lst=i;rc[i]=lst;}for(int i=0;i<q;i++){int l,r;scanf("%d%d",&l,&r);int a=rc[l],b=lc[r];if(i)putchar(32);printf("%d",a<b?p[b+1]-p[a]:0);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'plates-between-candles', title: 'Plates Between Candles',
    description: 'For each query [left, right], count plates (*) that have at least one candle (|) to both their left and right inside s[left..right].',
    inputFormat: 'Line 1: s. Line 2: q 2. Next q lines: left right.', outputFormat: 'q space-separated integers.', constraints: '3 <= s.length <= 10^5\n1 <= queries.length <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('rc[l]<lc[r]', 'rc[l]<=lc[r]').replace('p[lc[r]+1]-p[rc[l]]', 'p[r+1]-p[l]'),
      java: rs.java.replace('p[b+1]-p[a]', 'p[r+1]-p[l]'),
      cpp: rs.cpp.replace('p[b+1]-p[a]', 'p[r+1]-p[l]'),
      c: rs.c.replace('p[b+1]-p[a]', 'p[r+1]-p[l]'),
    },
    pairs: cases, makeCase: ([s, qs]) => ({ input: `${s}\n${qs.length} 2\n${qs.map(x => x.join(' ')).join('\n')}\n`, output: solve(s, qs) }),
    explanations: ['2 and 3 plates between candles.', '9, 0, 0, 0, 0 plates.'],
  }));
}

// 17. points-that-intersect-with-cars
{
  const solve = (ivs) => {
    const on = Array(105).fill(false);
    for (const [s, e] of ivs) for (let i = s; i <= e; i++) on[i] = true;
    return String(on.filter(Boolean).length);
  };
  const cases = [[[3, 6], [1, 5], [4, 7]], [[1, 3], [5, 8]]];
  for (let i = 0; i < 18; i++) {
    const n = 1 + rnd(6);
    cases.push(Array.from({ length: n }, () => { const s = 1 + rnd(40); return [s, s + rnd(15)]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];on=[0]*105\nfor i in range(n):\n    for x in range(d[2+2*i],d[3+2*i]+1):on[x]=1\nprint(sum(on))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();sc.nextInt();boolean[]on=new boolean[105];for(int i=0;i<n;i++){int s=sc.nextInt(),e=sc.nextInt();for(int x=s;x<=e;x++)on[x]=true;}int ans=0;for(boolean b:on)if(b)ans++;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,c;if(!(cin>>n>>c))return 0;int on[105]={0};for(int i=0;i<n;i++){int s,e;cin>>s>>e;for(int x=s;x<=e;x++)on[x]=1;}int ans=0;for(int x:on)ans+=x;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint on[105];\nint main(void){int n,c;if(scanf("%d%d",&n,&c)!=2)return 0;for(int i=0;i<n;i++){int s,e;scanf("%d%d",&s,&e);for(int x=s;x<=e;x++)on[x]=1;}int ans=0;for(int i=0;i<105;i++)ans+=on[i];printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'points-that-intersect-with-cars', title: 'Points That Intersect With Cars',
    description: 'Count integer points on the number line covered by at least one car interval [start, end].',
    inputFormat: 'Line 1: n 2. Next n lines: start end.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100\n1 <= start <= end <= 100',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', difficultyScore: 2, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('d[3+2*i]+1', 'd[3+2*i]'),
      java: rs.java.replace('x<=e', 'x<e'),
      cpp: rs.cpp.replace('x<=e', 'x<e'),
      c: rs.c.replace('x<=e', 'x<e'),
    },
    pairs: cases, makeCase: (ivs) => ({ input: `${ivs.length} 2\n${ivs.map(x => x.join(' ')).join('\n')}\n`, output: solve(ivs) }),
    explanations: ['Points 1..7 covered -> 7.', 'Points 1..3 and 5..8 -> 7.'],
  }));
}

// 18. prime-arrangements
{
  const isP = (x) => { if (x < 2) return false; for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; };
  const solve = (n) => {
    let p = 0;
    for (let i = 1; i <= n; i++) if (isP(i)) p++;
    let ans = 1n;
    const M = 1000000007n;
    for (let i = 2; i <= p; i++) ans = (ans * BigInt(i)) % M;
    for (let i = 2; i <= n - p; i++) ans = (ans * BigInt(i)) % M;
    return String(ans);
  };
  const cases = [5, 100, 1, 2, 10, 25];
  for (let i = 0; i < 14; i++) cases.push(1 + rnd(100));
  const rs = {
    python: `import sys\nn=int(sys.stdin.read().strip());M=10**9+7\np=sum(1 for x in range(2,n+1) if all(x%d for d in range(2,int(x**0.5)+1)))\nans=1\nfor i in range(2,p+1):ans=ans*i%M\nfor i in range(2,n-p+1):ans=ans*i%M\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),p=0;for(int x=2;x<=n;x++){boolean ok=true;for(int d=2;d*d<=x;d++)if(x%d==0)ok=false;if(ok)p++;}long ans=1,M=1000000007L;for(int i=2;i<=p;i++)ans=ans*i%M;for(int i=2;i<=n-p;i++)ans=ans*i%M;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,p=0;if(!(cin>>n))return 0;for(int x=2;x<=n;x++){bool ok=1;for(int d=2;d*d<=x;d++)if(x%d==0)ok=0;if(ok)p++;}long long ans=1,M=1000000007LL;for(int i=2;i<=p;i++)ans=ans*i%M;for(int i=2;i<=n-p;i++)ans=ans*i%M;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,p=0;if(scanf("%d",&n)!=1)return 0;for(int x=2;x<=n;x++){int ok=1;for(int d=2;d*d<=x;d++)if(x%d==0)ok=0;if(ok)p++;}long long ans=1,M=1000000007LL;for(int i=2;i<=p;i++)ans=ans*i%M;for(int i=2;i<=n-p;i++)ans=ans*i%M;printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'prime-arrangements', title: 'Prime Arrangements',
    description: 'Count permutations of 1..n where all prime numbers are at 1-indexed prime positions, modulo 10^9 + 7.',
    inputFormat: 'Single integer n.', outputFormat: 'Single integer.', constraints: '1 <= n <= 100',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(2,n+1)', 'range(1,n+1)'),
      java: rs.java.replace('x=2', 'x=1'),
      cpp: rs.cpp.replace('x=2', 'x=1'),
      c: rs.c.replace('x=2', 'x=1'),
    },
    pairs: cases, makeCase: (n) => ({ input: `${n}\n`, output: solve(n) }),
    explanations: ['3 primes, 2 non-primes -> 3! * 2! = 12.', '25! * 75! mod 10^9+7 = 682289015.'],
  }));
}

// 19. prime-subtraction-operation
{
  const isP = (x) => { if (x < 2) return false; for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; };
  const primes = [];
  for (let i = 2; i <= 1000; i++) if (isP(i)) primes.push(i);
  const solve = (a) => {
    let prev = 0;
    for (const x of a) {
      let best = x;
      for (const p of primes) { if (p >= x) break; if (x - p > prev) best = x - p; }
      if (best <= prev) return 'false';
      prev = best;
    }
    return 'true';
  };
  const cases = [[4, 9, 6, 10], [6, 8, 11, 12], [5, 8, 3]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(8) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]]\nps=[x for x in range(2,1001) if all(x%k for k in range(2,int(x**0.5)+1))]\npv=0\nfor x in a:\n    b=x\n    for p in ps:\n        if p>=x:break\n        if x-p>pv:b=x-p\n    if b<=pv:print('false');sys.exit(0)\n    pv=b\nprint('true')\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();boolean[]np=new boolean[1005];for(int i=2;i*i<=1000;i++)if(!np[i])for(int j=i*i;j<=1000;j+=i)np[j]=true;int pv=0;for(int i=0;i<n;i++){int x=sc.nextInt(),b=x;for(int p=2;p<x;p++)if(!np[p]&&x-p>pv)b=x-p;if(b<=pv){System.out.println("false");return;}pv=b;}System.out.println("true");}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;int np[1005]={0};for(int i=2;i*i<=1000;i++)if(!np[i])for(int j=i*i;j<=1000;j+=i)np[j]=1;int pv=0;for(int i=0;i<n;i++){int x;cin>>x;int b=x;for(int p=2;p<x;p++)if(!np[p]&&x-p>pv)b=x-p;if(b<=pv){cout<<"false\\n";return 0;}pv=b;}cout<<"true\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint np[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=2;i*i<=1000;i++)if(!np[i])for(int j=i*i;j<=1000;j+=i)np[j]=1;int pv=0;for(int i=0;i<n;i++){int x;scanf("%d",&x);int b=x;for(int p=2;p<x;p++)if(!np[p]&&x-p>pv)b=x-p;if(b<=pv){puts("false");return 0;}pv=b;}puts("true");return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'prime-subtraction-operation', title: 'Prime Subtraction Operation',
    description: 'Subtract a prime < nums[i] at most once per index to make nums strictly increasing.',
    inputFormat: 'Line 1: n. Line 2: nums.', outputFormat: 'true or false.', constraints: '1 <= nums.length, nums[i] <= 1000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('b<=pv', 'b<pv'),
      java: rs.java.replace('b<=pv', 'b<pv'),
      cpp: rs.cpp.replace('b<=pv', 'b<pv'),
      c: rs.c.replace('b<=pv', 'b<pv'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Can make strictly increasing -> true.', 'Already strictly increasing -> true.'],
  }));
}

// 20. process-tasks-using-servers
{
  const solve = (sv, tk) => {
    const free = sv.map((w, i) => [w, i]);
    const busy = [];
    let t = 0;
    const ans = [];
    for (let j = 0; j < tk.length; j++) {
      t = Math.max(t, j);
      busy.sort((a, b) => a[0] - b[0]);
      while (busy.length && busy[0][0] <= t) { const [, w, i] = busy.shift(); free.push([w, i]); }
      if (!free.length) {
        t = busy[0][0];
        while (busy.length && busy[0][0] <= t) { const [, w, i] = busy.shift(); free.push([w, i]); }
      }
      free.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const [w, idx] = free.shift();
      ans.push(idx);
      busy.push([t + tk[j], w, idx]);
    }
    return ans.join(' ');
  };
  const cases = [[[3, 3, 2], [1, 2, 3, 2, 1, 2]], [[5, 1, 4, 3, 2], [2, 1, 2, 4, 5, 2, 1]]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(5), m = 2 + rnd(8);
    cases.push([Array.from({ length: n }, () => 1 + rnd(10)), Array.from({ length: m }, () => 1 + rnd(6))]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];sv=d[1:1+n];m=d[1+n];tk=d[2+n:2+n+m]\nfr=[(sv[i],i) for i in range(n)];heapq.heapify(fr);bs=[];t=0;ans=[]\nfor j,dur in enumerate(tk):\n    t=max(t,j)\n    if not fr:t=max(t,bs[0][0])\n    while bs and bs[0][0]<=t:_,w,i=heapq.heappop(bs);heapq.heappush(fr,(w,i))\n    w,i=heapq.heappop(fr);ans.append(str(i));heapq.heappush(bs,(t+dur,w,i))\nprint(' '.join(ans))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();PriorityQueue<long[]>fr=new PriorityQueue<>((a,b)->a[0]!=b[0]?Long.compare(a[0],b[0]):Long.compare(a[1],b[1]));for(int i=0;i<n;i++)fr.add(new long[]{sc.nextLong(),i});int m=sc.nextInt();PriorityQueue<long[]>bs=new PriorityQueue<>(Comparator.comparingLong(a->a[0]));long t=0;StringBuilder sb=new StringBuilder();for(int j=0;j<m;j++){long dur=sc.nextLong();t=Math.max(t,j);if(fr.isEmpty())t=Math.max(t,bs.peek()[0]);while(!bs.isEmpty()&&bs.peek()[0]<=t){long[]b=bs.poll();fr.add(new long[]{b[1],b[2]});}long[]s=fr.poll();if(j>0)sb.append(' ');sb.append(s[1]);bs.add(new long[]{t+dur,s[0],s[1]});}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <tuple>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;priority_queue<pair<long long,int>,vector<pair<long long,int>>,greater<>>fr;for(int i=0;i<n;i++){long long w;cin>>w;fr.push({w,i});}cin>>m;priority_queue<tuple<long long,long long,int>,vector<tuple<long long,long long,int>>,greater<>>bs;long long t=0;for(int j=0;j<m;j++){long long dur;cin>>dur;t=max<long long>(t,j);if(fr.empty())t=max(t,get<0>(bs.top()));while(!bs.empty()&&get<0>(bs.top())<=t){auto[ft,w,i]=bs.top();bs.pop();fr.push({w,i});}auto[w,i]=fr.top();fr.pop();if(j)cout<<' ';cout<<i;bs.push({t+dur,w,i});}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\ntypedef struct{long long t,w;int i;}N;\nN fr[200005],bs[200005];int fn,bn;\nvoid fpush(long long w,int idx){int i=fn++;fr[i]=(N){0,w,idx};while(i>0){int p=(i-1)/2;if(fr[p].w<fr[i].w||(fr[p].w==fr[i].w&&fr[p].i<=fr[i].i))break;N tmp=fr[p];fr[p]=fr[i];fr[i]=tmp;i=p;}}\nN fpop(void){N r=fr[0];fr[0]=fr[--fn];int i=0;while(1){int l=2*i+1,ri=2*i+2,m=i;if(l<fn&&(fr[l].w<fr[m].w||(fr[l].w==fr[m].w&&fr[l].i<fr[m].i)))m=l;if(ri<fn&&(fr[ri].w<fr[m].w||(fr[ri].w==fr[m].w&&fr[ri].i<fr[m].i)))m=ri;if(m==i)break;N tmp=fr[m];fr[m]=fr[i];fr[i]=tmp;i=m;}return r;}\nvoid bpush(long long t,long long w,int idx){int i=bn++;bs[i]=(N){t,w,idx};while(i>0){int p=(i-1)/2;if(bs[p].t<=bs[i].t)break;N tmp=bs[p];bs[p]=bs[i];bs[i]=tmp;i=p;}}\nN bpop(void){N r=bs[0];bs[0]=bs[--bn];int i=0;while(1){int l=2*i+1,ri=2*i+2,m=i;if(l<bn&&bs[l].t<bs[m].t)m=l;if(ri<bn&&bs[ri].t<bs[m].t)m=ri;if(m==i)break;N tmp=bs[m];bs[m]=bs[i];bs[i]=tmp;i=m;}return r;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){long long w;scanf("%lld",&w);fpush(w,i);}scanf("%d",&m);long long t=0;for(int j=0;j<m;j++){long long dur;scanf("%lld",&dur);if(j>t)t=j;if(!fn&&bs[0].t>t)t=bs[0].t;while(bn&&bs[0].t<=t){N b=bpop();fpush(b.w,b.i);}N s=fpop();if(j)putchar(32);printf("%d",s.i);bpush(t+dur,s.w,s.i);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'process-tasks-using-servers', title: 'Process Tasks Using Servers',
    description: 'Assign tasks arriving at second j to the free server with lowest weight (then lowest index), advancing time if all busy.',
    inputFormat: 'Line 1: n. Line 2: servers. Line 3: m. Line 4: tasks.', outputFormat: 'm space-separated server indices.', constraints: '1 <= n, m <= 2 * 10^5\n1 <= servers[i], tasks[j] <= 2 * 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('bs[0][0]<=t', 'bs[0][0]<t'),
      java: rs.java.replace('bs.peek()[0]<=t', 'bs.peek()[0]<t'),
      cpp: rs.cpp.replace('get<0>(bs.top())<=t', 'get<0>(bs.top())<t'),
      c: rs.c.replace('bs[0].t<=t', 'bs[0].t<t'),
    },
    pairs: cases, makeCase: ([sv, tk]) => ({ input: `${sv.length}\n${sv.join(' ')}\n${tk.length}\n${tk.join(' ')}\n`, output: solve(sv, tk) }),
    explanations: ['Task assignments: 2 2 0 2 1 2.', 'Task assignments: 1 4 1 4 1 3 2.'],
  }));
}

// 21. put-boxes-into-the-warehouse-i
{
  const solve = (bxs, wh) => {
    const h = [...wh];
    for (let i = 1; i < h.length; i++) h[i] = Math.min(h[i], h[i - 1]);
    const b = [...bxs].sort((x, y) => x - y);
    let bi = 0;
    for (let i = h.length - 1; i >= 0 && bi < b.length; i--) if (b[bi] <= h[i]) bi++;
    return String(bi);
  };
  const cases = [[[4, 3, 4, 1], [5, 3, 3, 4, 1]], [[1, 2, 2, 3, 4], [3, 4, 1, 2]], [[1, 2, 3], [1, 2, 3, 4]]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(8) }, () => 1 + rnd(15)), Array.from({ length: 1 + rnd(8) }, () => 1 + rnd(15))]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nnb=d[0];b=sorted(d[1:1+nb]);nw=d[1+nb];w=d[2+nb:2+nb+nw]\nfor i in range(1,nw):w[i]=min(w[i],w[i-1])\nbi=0\nfor h in reversed(w):\n    if bi<nb and b[bi]<=h:bi+=1\nprint(bi)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int nb=sc.nextInt();int[]b=new int[nb];for(int i=0;i<nb;i++)b[i]=sc.nextInt();int nw=sc.nextInt();int[]w=new int[nw];for(int i=0;i<nw;i++)w[i]=sc.nextInt();for(int i=1;i<nw;i++)w[i]=Math.min(w[i],w[i-1]);Arrays.sort(b);int bi=0;for(int i=nw-1;i>=0&&bi<nb;i--)if(b[bi]<=w[i])bi++;System.out.println(bi);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int nb,nw;if(!(cin>>nb))return 0;vector<int>b(nb);for(int i=0;i<nb;i++)cin>>b[i];cin>>nw;vector<int>w(nw);for(int i=0;i<nw;i++)cin>>w[i];for(int i=1;i<nw;i++)w[i]=min(w[i],w[i-1]);sort(b.begin(),b.end());int bi=0;for(int i=nw-1;i>=0&&bi<nb;i--)if(b[bi]<=w[i])bi++;cout<<bi<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint b[100005],w[100005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint main(void){int nb,nw;if(scanf("%d",&nb)!=1)return 0;for(int i=0;i<nb;i++)scanf("%d",b+i);scanf("%d",&nw);for(int i=0;i<nw;i++)scanf("%d",w+i);for(int i=1;i<nw;i++)if(w[i-1]<w[i])w[i]=w[i-1];qsort(b,nb,sizeof(int),cmp);int bi=0;for(int i=nw-1;i>=0&&bi<nb;i--)if(b[bi]<=w[i])bi++;printf("%d\\n",bi);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'put-boxes-into-the-warehouse-i', title: 'Put Boxes Into the Warehouse I',
    description: 'Push boxes into warehouse rooms from the left (room 0); return the maximum number of boxes that fit.',
    inputFormat: 'Line 1: nb. Line 2: boxes. Line 3: nw. Line 4: warehouse.', outputFormat: 'Single integer.', constraints: '1 <= nb, nw <= 10^5\n1 <= val <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('w[i]=min(w[i],w[i-1])', 'pass'),
      java: rs.java.replace('w[i]=Math.min(w[i],w[i-1]);', ''),
      cpp: rs.cpp.replace('w[i]=min(w[i],w[i-1]);', ''),
      c: rs.c.replace('if(w[i-1]<w[i])w[i]=w[i-1];', ''),
    },
    pairs: cases, makeCase: ([b, w]) => ({ input: `${b.length}\n${b.join(' ')}\n${w.length}\n${w.join(' ')}\n`, output: solve(b, w) }),
    explanations: ['3 boxes fit.', '3 boxes fit.'],
  }));
}

// 22. put-boxes-into-the-warehouse-ii
{
  const solve = (bxs, wh) => {
    const b = [...bxs].sort((x, y) => y - x);
    let l = 0, r = wh.length - 1, ans = 0;
    for (const x of b) {
      if (l > r) break;
      if (x <= Math.max(wh[l], wh[r])) {
        ans++;
        if (wh[l] >= wh[r]) l++; else r--;
      }
    }
    return String(ans);
  };
  const cases = [[[1, 2, 2, 3, 4], [3, 4, 1, 2]], [[3, 5, 5, 2], [2, 1, 3, 4, 5]]];
  for (let i = 0; i < 18; i++) cases.push([Array.from({ length: 1 + rnd(8) }, () => 1 + rnd(15)), Array.from({ length: 1 + rnd(8) }, () => 1 + rnd(15))]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nnb=d[0];b=sorted(d[1:1+nb],reverse=True);nw=d[1+nb];w=d[2+nb:2+nb+nw]\nl,r,ans=0,nw-1,0\nfor x in b:\n    if l>r:break\n    if x<=max(w[l],w[r]):\n        ans+=1\n        if w[l]>=w[r]:l+=1\n        else:r-=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int nb=sc.nextInt();int[]b=new int[nb];for(int i=0;i<nb;i++)b[i]=sc.nextInt();int nw=sc.nextInt();int[]w=new int[nw];for(int i=0;i<nw;i++)w[i]=sc.nextInt();Arrays.sort(b);int l=0,r=nw-1,ans=0;for(int i=nb-1;i>=0&&l<=r;i--)if(b[i]<=Math.max(w[l],w[r])){ans++;if(w[l]>=w[r])l++;else r--;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int nb,nw;if(!(cin>>nb))return 0;vector<int>b(nb);for(int i=0;i<nb;i++)cin>>b[i];cin>>nw;vector<int>w(nw);for(int i=0;i<nw;i++)cin>>w[i];sort(b.rbegin(),b.rend());int l=0,r=nw-1,ans=0;for(int x:b){if(l>r)break;if(x<=max(w[l],w[r])){ans++;if(w[l]>=w[r])l++;else r--;}}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint b[100005],w[100005];\nint cmp(const void*x,const void*y){return *(int*)y-*(int*)x;}\nint main(void){int nb,nw;if(scanf("%d",&nb)!=1)return 0;for(int i=0;i<nb;i++)scanf("%d",b+i);scanf("%d",&nw);for(int i=0;i<nw;i++)scanf("%d",w+i);qsort(b,nb,sizeof(int),cmp);int l=0,r=nw-1,ans=0;for(int i=0;i<nb&&l<=r;i++){int mx=w[l]>w[r]?w[l]:w[r];if(b[i]<=mx){ans++;if(w[l]>=w[r])l++;else r--;}}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'put-boxes-into-the-warehouse-ii', title: 'Put Boxes Into the Warehouse II',
    description: 'Push boxes into warehouse rooms from either the left or right end; return maximum boxes that fit.',
    inputFormat: 'Line 1: nb. Line 2: boxes. Line 3: nw. Line 4: warehouse.', outputFormat: 'Single integer.', constraints: '1 <= nb, nw <= 10^5\n1 <= val <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['sorting-decisions'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('w[l]>=w[r]', 'w[l]<=w[r]'),
      java: rs.java.replace('w[l]>=w[r]', 'w[l]<=w[r]'),
      cpp: rs.cpp.replace('w[l]>=w[r]', 'w[l]<=w[r]'),
      c: rs.c.replace('w[l]>=w[r]', 'w[l]<=w[r]'),
    },
    pairs: cases, makeCase: ([b, w]) => ({ input: `${b.length}\n${b.join(' ')}\n${w.length}\n${w.join(' ')}\n`, output: solve(b, w) }),
    explanations: ['4 boxes fit from both ends.', '3 boxes fit.'],
  }));
}

// 23. put-marbles-in-bags
{
  const solve = (w, k) => {
    const p = [];
    for (let i = 0; i + 1 < w.length; i++) p.push(w[i] + w[i + 1]);
    p.sort((a, b) => a - b);
    let ans = 0;
    for (let i = 0; i < k - 1; i++) ans += p[p.length - 1 - i] - p[i];
    return String(ans);
  };
  const cases = [[[1, 3, 5, 1], 2], [[1, 3], 2], [[1, 4, 2, 5, 2], 3]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), 1 + rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];w=d[1:1+n];k=d[1+n];p=sorted(w[i]+w[i+1] for i in range(n-1))\nprint(sum(p[len(p)-1-i]-p[i] for i in range(k-1)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]w=new long[n],p=new long[n-1];for(int i=0;i<n;i++)w[i]=sc.nextLong();int k=sc.nextInt();for(int i=0;i<n-1;i++)p[i]=w[i]+w[i+1];Arrays.sort(p);long ans=0;for(int i=0;i<k-1;i++)ans+=p[n-2-i]-p[i];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,k;if(!(cin>>n))return 0;vector<long long>w(n),p(n-1);for(int i=0;i<n;i++)cin>>w[i];cin>>k;for(int i=0;i<n-1;i++)p[i]=w[i]+w[i+1];sort(p.begin(),p.end());long long ans=0;for(int i=0;i<k-1;i++)ans+=p[n-2-i]-p[i];cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long w[100005],p[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",w+i);scanf("%d",&k);for(int i=0;i<n-1;i++)p[i]=w[i]+w[i+1];qsort(p,n-1,sizeof(long long),cmp);long long ans=0;for(int i=0;i<k-1;i++)ans+=p[n-2-i]-p[i];printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'put-marbles-in-bags', title: 'Put Marbles in Bags',
    description: 'Partition weights into k contiguous bags; return max score minus min score.',
    inputFormat: 'Line 1: n. Line 2: weights. Line 3: k.', outputFormat: 'Single integer.', constraints: '1 <= k <= weights.length <= 10^5\n1 <= weights[i] <= 10^9',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['sorting-decisions'],
    difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('range(k-1)', 'range(k//2)'),
      java: rs.java.replace('k-1', 'k/2'),
      cpp: rs.cpp.replace('k-1', 'k/2'),
      c: rs.c.replace('k-1', 'k/2'),
    },
    pairs: cases, makeCase: ([w, k]) => ({ input: `${w.length}\n${w.join(' ')}\n${k}\n`, output: solve(w, k) }),
    explanations: ['Max 10 - Min 6 = 4.', 'Only 1 partition -> 0.'],
  }));
}

// 24. rabbits-in-forest
{
  const solve = (a) => {
    const mp = new Map();
    for (const x of a) mp.set(x, (mp.get(x) || 0) + 1);
    let ans = 0;
    for (const [x, c] of mp.entries()) ans += Math.ceil(c / (x + 1)) * (x + 1);
    return String(ans);
  };
  const cases = [[1, 1, 2], [10, 10, 10], [0, 0, 0]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(12) }, () => rnd(6)));
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nprint(sum((c+x)//(x+1)*(x+1) for x,c in Counter(d[1:1+d[0]]).items()))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();Map<Integer,Integer>mp=new HashMap<>();for(int i=0;i<n;i++){int x=sc.nextInt();mp.put(x,mp.getOrDefault(x,0)+1);}int ans=0;for(var e:mp.entrySet()){int x=e.getKey(),c=e.getValue();ans+=(c+x)/(x+1)*(x+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;unordered_map<int,int>mp;for(int i=0;i<n;i++){int x;cin>>x;mp[x]++;}int ans=0;for(auto&p:mp){int x=p.first,c=p.second;ans+=(c+x)/(x+1)*(x+1);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint cnt[1005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);cnt[x]++;}int ans=0;for(int x=0;x<1000;x++)if(cnt[x])ans+=(cnt[x]+x)/(x+1)*(x+1);printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'rabbits-in-forest', title: 'Rabbits in Forest',
    description: 'Each rabbit reports how many other rabbits have the same color. Return the minimum number of rabbits in the forest.',
    inputFormat: 'Line 1: n. Line 2: answers.', outputFormat: 'Single integer.', constraints: '1 <= answers.length <= 1000\n0 <= answers[i] < 1000',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(c+x)//(x+1)*(x+1)', 'c+x'),
      java: rs.java.replace('(c+x)/(x+1)*(x+1)', 'c+x'),
      cpp: rs.cpp.replace('(c+x)/(x+1)*(x+1)', 'c+x'),
      c: rs.c.replace('(cnt[x]+x)/(x+1)*(x+1)', 'cnt[x]+x'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['2+3 = 5 rabbits.', '11 rabbits of one color.'],
  }));
}

// 25. parse-lisp-expression
{
  const solve = (expr) => {
    const tokens = (s) => {
      const res = [];
      let i = 0;
      while (i < s.length) {
        if (s[i] === ' ') { i++; continue; }
        if (s[i] === '(') {
          let bal = 0, st = i;
          while (i < s.length) {
            if (s[i] === '(') bal++; else if (s[i] === ')') bal--;
            i++;
            if (bal === 0) break;
          }
          res.push(s.slice(st, i));
        } else {
          let st = i;
          while (i < s.length && s[i] !== ' ') i++;
          res.push(s.slice(st, i));
        }
      }
      return res;
    };
    const ev = (s, env) => {
      if (s[0] !== '(') {
        if ((s[0] >= '0' && s[0] <= '9') || s[0] === '-') return Number(s);
        return env.get(s);
      }
      const inner = s.slice(1, -1);
      const ts = tokens(inner);
      if (ts[0] === 'add') return ev(ts[1], env) + ev(ts[2], env);
      if (ts[0] === 'mult') return ev(ts[1], env) * ev(ts[2], env);
      const ne = new Map(env);
      for (let i = 1; i + 1 < ts.length; i += 2) ne.set(ts[i], ev(ts[i + 1], ne));
      return ev(ts[ts.length - 1], ne);
    };
    return String(ev(expr, new Map()));
  };
  const cases = [
    '(let x 2 (mult x (let x 3 y 4 (add x y))))',
    '(let x 3 x 2 x)',
    '(let x 1 y 2 x (add x y) (add x y))',
    '(add 1 2)',
    '(mult 3 (add 2 3))',
  ];
  for (let i = 0; i < 15; i++) {
    const a = rnd(10) - 3, b = rnd(10) - 3, c = rnd(10) - 3;
    cases.push(`(let x ${a} y ${b} (add (mult x y) ${c}))`);
  }
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip()\ndef toks(u):\n    res=[];i=0;n=len(u)\n    while i<n:\n        if u[i]==' ':i+=1;continue\n        if u[i]=='(':\n            b=0;st=i\n            while i<n:\n                b+=(u[i]=='(')-(u[i]==')');i+=1\n                if b==0:break\n            res.append(u[st:i])\n        else:\n            st=i\n            while i<n and u[i]!=' ':i+=1\n            res.append(u[st:i])\n    return res\ndef ev(u,env):\n    if u[0]!='(':\n        return int(u) if u[0]=='-' or u[0].isdigit() else env[u]\n    ts=toks(u[1:-1])\n    if ts[0]=='add':return ev(ts[1],env)+ev(ts[2],env)\n    if ts[0]=='mult':return ev(ts[1],env)*ev(ts[2],env)\n    ne=dict(env)\n    for i in range(1,len(ts)-1,2):ne[ts[i]]=ev(ts[i+1],ne)\n    return ev(ts[-1],ne)\nprint(ev(s,{}))\n`,
    java: `import java.util.*;\npublic class Solution{\n    static List<String>toks(String u){List<String>res=new ArrayList<>();for(int i=0;i<u.length();){if(u.charAt(i)==' '){i++;continue;}if(u.charAt(i)=='('){int b=0,st=i;while(i<u.length()){if(u.charAt(i)=='(')b++;else if(u.charAt(i)==')')b--;i++;if(b==0)break;}res.add(u.substring(st,i));}else{int st=i;while(i<u.length()&&u.charAt(i)!=' ')i++;res.add(u.substring(st,i));}}return res;}\n    static int ev(String u,Map<String,Integer>env){if(u.charAt(0)!='('){char c=u.charAt(0);if(c=='-'||Character.isDigit(c))return Integer.parseInt(u);return env.get(u);}List<String>ts=toks(u.substring(1,u.length()-1));if(ts.get(0).equals("add"))return ev(ts.get(1),env)+ev(ts.get(2),env);if(ts.get(0).equals("mult"))return ev(ts.get(1),env)*ev(ts.get(2),env);Map<String,Integer>ne=new HashMap<>(env);for(int i=1;i+1<ts.size();i+=2)ne.put(ts.get(i),ev(ts.get(i+1),ne));return ev(ts.get(ts.size()-1),ne);}\n    public static void main(String[]z){Scanner sc=new Scanner(System.in);System.out.println(ev(sc.nextLine().trim(),new HashMap<>()));}\n}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <vector>\n#include <unordered_map>\n#include <cctype>\nusing namespace std;\nvector<string>toks(const string&u){vector<string>res;for(size_t i=0;i<u.size();){if(u[i]==' '){i++;continue;}if(u[i]=='('){int b=0;size_t st=i;while(i<u.size()){if(u[i]=='(')b++;else if(u[i]==')')b--;i++;if(b==0)break;}res.push_back(u.substr(st,i-st));}else{size_t st=i;while(i<u.size()&&u[i]!=' ')i++;res.push_back(u.substr(st,i-st));}}return res;}\nint ev(const string&u,unordered_map<string,int>env){if(u[0]!='('){if(u[0]=='-'||isdigit(u[0]))return stoi(u);return env[u];}auto ts=toks(u.substr(1,u.size()-2));if(ts[0]=="add")return ev(ts[1],env)+ev(ts[2],env);if(ts[0]=="mult")return ev(ts[1],env)*ev(ts[2],env);for(size_t i=1;i+1<ts.size();i+=2)env[ts[i]]=ev(ts[i+1],env);return ev(ts.back(),env);}\nint main(){string s;getline(cin,s);cout<<ev(s,{})<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n#include <ctype.h>\nchar s[2005];typedef struct{char nm[32];int v;}Var;\nint ev(int l,int r,Var*env,int en){\n    if(s[l]!='('){char buf[32];int len=r-l;memcpy(buf,s+l,len);buf[len]=0;if(buf[0]=='-'||isdigit((unsigned char)buf[0]))return atoi(buf);for(int i=en-1;i>=0;i--)if(strcmp(env[i].nm,buf)==0)return env[i].v;return 0;}\n    int tsL[505],tsR[505],tn=0;int i=l+1;\n    while(i<r-1){if(s[i]==' '){i++;continue;}int st=i;if(s[i]=='('){int b=0;while(i<r-1){if(s[i]=='(')b++;else if(s[i]==')')b--;i++;if(b==0)break;}}else{while(i<r-1&&s[i]!=' ')i++;}tsL[tn]=st;tsR[tn++]=i;}\n    if(strncmp(s+tsL[0],"add",3)==0)return ev(tsL[1],tsR[1],env,en)+ev(tsL[2],tsR[2],env,en);\n    if(strncmp(s+tsL[0],"mult",4)==0)return ev(tsL[1],tsR[1],env,en)*ev(tsL[2],tsR[2],env,en);\n    Var ne[256];memcpy(ne,env,en*sizeof(Var));int nen=en;\n    for(int k=1;k+1<tn;k+=2){int len=tsR[k]-tsL[k];memcpy(ne[nen].nm,s+tsL[k],len);ne[nen].nm[len]=0;ne[nen].v=ev(tsL[k+1],tsR[k+1],ne,nen);nen++;}\n    return ev(tsL[tn-1],tsR[tn-1],ne,nen);\n}\nint main(void){if(!fgets(s,sizeof(s),stdin))return 0;int n=strlen(s);while(n>0&&(s[n-1]=='\\n'||s[n-1]=='\\r'))s[--n]=0;printf("%d\\n",ev(0,n,NULL,0));return 0;}\n`,
  };
  intermediateLegacyRepairBatch16C.push(buildIntSpec({
    slug: 'parse-lisp-expression', title: 'Parse Lisp Expression',
    description: 'Evaluate a Lisp-like expression supporting let, add, and mult with lexical scoping.',
    inputFormat: 'Single expression string.', outputFormat: 'Single integer.', constraints: '1 <= expression.length <= 2000',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("ev(ts[1],env)*ev(ts[2],env)", "ev(ts[1],env)+ev(ts[2],env)"),
      java: rs.java.replace('ev(ts.get(1),env)*ev(ts.get(2),env)', 'ev(ts.get(1),env)+ev(ts.get(2),env)'),
      cpp: rs.cpp.replace('ev(ts[1],env)*ev(ts[2],env)', 'ev(ts[1],env)+ev(ts[2],env)'),
      c: rs.c.replace('ev(tsL[1],tsR[1],env,en)*ev(tsL[2],tsR[2],env,en)', 'ev(tsL[1],tsR[1],env,en)+ev(tsL[2],tsR[2],env,en)'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['Inner let gives 7, mult 2 7 = 14.', 'x is reassigned to 2 -> 2.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch16C };
