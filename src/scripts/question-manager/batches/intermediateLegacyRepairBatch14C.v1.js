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
  hints = ['Use a greedy heap, monotonic stack, or sliding window.', 'Watch 64-bit integer overflow, modulo 10^9+7, and tie-breaking.'],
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
    originReference: `batches/intermediateLegacyRepairBatch14C.v1.js:${slug}`,
    supportedLanguages: ['java', 'cpp', 'c', 'python'],
    provenance: {
      source: 'imported',
      license: 'unknown',
      evidenceReference: `repository:intermediateLegacyRepairBatch14C.v1.js#${slug}`,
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

let seed = 14032026;
const rnd = (n) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % n;
};

const intermediateLegacyRepairBatch14C = [];

// 1. maximum-number-of-ones
{
  const solve = (w, h, s, mx) => {
    const cnt = [];
    for (let r = 0; r < s; r++) for (let c = 0; c < s; c++) {
      const cr = Math.floor((h - 1 - r) / s) + 1;
      const cc = Math.floor((w - 1 - c) / s) + 1;
      cnt.push(cr * cc);
    }
    cnt.sort((a, b) => b - a);
    let ans = 0;
    for (let i = 0; i < mx; i++) ans += cnt[i];
    return String(ans);
  };
  const cases = [[3, 3, 2, 1], [3, 3, 2, 2], [5, 4, 2, 2]];
  for (let i = 0; i < 17; i++) {
    const w = 1 + rnd(15), h = 1 + rnd(15), s = 1 + rnd(Math.min(w, h));
    cases.push([w, h, s, rnd(s * s + 1)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nw,h,s,mx=d[0],d[1],d[2],d[3]\ncnt=sorted([((h-1-r)//s+1)*((w-1-c)//s+1) for r in range(s) for c in range(s)],reverse=True)\nprint(sum(cnt[:mx]))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int w=sc.nextInt(),h=sc.nextInt(),s=sc.nextInt(),mx=sc.nextInt();int[]cnt=new int[s*s];int k=0;for(int r=0;r<s;r++)for(int c=0;c<s;c++)cnt[k++]=((h-1-r)/s+1)*((w-1-c)/s+1);Arrays.sort(cnt);int ans=0;for(int i=0;i<mx;i++)ans+=cnt[s*s-1-i];System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int w,h,s,mx;if(!(cin>>w>>h>>s>>mx))return 0;vector<int>cnt;for(int r=0;r<s;r++)for(int c=0;c<s;c++)cnt.push_back(((h-1-r)/s+1)*((w-1-c)/s+1));sort(cnt.rbegin(),cnt.rend());int ans=0;for(int i=0;i<mx;i++)ans+=cnt[i];cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint cnt[10005];\nint cmp(const void*x,const void*y){return *(int*)y-*(int*)x;}\nint main(void){int w,h,s,mx;if(scanf("%d%d%d%d",&w,&h,&s,&mx)!=4)return 0;int k=0;for(int r=0;r<s;r++)for(int c=0;c<s;c++)cnt[k++]=((h-1-r)/s+1)*((w-1-c)/s+1);qsort(cnt,k,sizeof(int),cmp);int ans=0;for(int i=0;i<mx;i++)ans+=cnt[i];printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-number-of-ones', title: 'Maximum Number of Ones',
    description: 'Construct a width x height binary matrix where every sideLength x sideLength submatrix has at most maxOnes 1s. Return the maximum total number of 1s.',
    inputFormat: 'Lines 1..4: width, height, sideLength, maxOnes.', outputFormat: 'Single integer: maximum 1s.', constraints: '1 <= width, height <= 100\n1 <= sideLength <= width, height\n0 <= maxOnes <= sideLength^2',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('reverse=True', 'reverse=False'),
      java: rs.java.replace('s*s-1-i', 'i'),
      cpp: rs.cpp.replace('rbegin(),cnt.rend()', 'begin(),cnt.end()'),
      c: rs.c.replace('*(int*)y-*(int*)x', '*(int*)x-*(int*)y'),
    },
    pairs: cases, makeCase: ([w, h, s, mx]) => ({ input: `${w}\n${h}\n${s}\n${mx}\n`, output: solve(w, h, s, mx) }),
    explanations: ['Place 1s at (0,0), (0,2), (2,0), (2,2) -> 4.', '6 ones total.'],
  }));
}

// 2. maximum-number-of-people-that-can-be-caught-in-tag
{
  const solve = (team, dist) => {
    const it = [], notIt = [];
    for (let i = 0; i < team.length; i++) (team[i] === 1 ? it : notIt).push(i);
    let i = 0, j = 0, ans = 0;
    while (i < it.length && j < notIt.length) {
      if (Math.abs(it[i] - notIt[j]) <= dist) { ans++; i++; j++; }
      else if (notIt[j] < it[i]) j++;
      else i++;
    }
    return String(ans);
  };
  const cases = [[[0, 1, 0, 1, 0], 3], [[1], 1], [[0], 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(18);
    cases.push([Array.from({ length: n }, () => rnd(2)), 1 + rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=d[1:1+d[0]];dist=d[1+d[0]]\nit=[i for i,x in enumerate(a) if x==1];ni=[i for i,x in enumerate(a) if x==0]\ni=j=ans=0\nwhile i<len(it) and j<len(ni):\n    if abs(it[i]-ni[j])<=dist:ans+=1;i+=1;j+=1\n    elif ni[j]<it[i]:j+=1\n    else:i+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();List<Integer>it=new ArrayList<>(),ni=new ArrayList<>();for(int i=0;i<n;i++){if(sc.nextInt()==1)it.add(i);else ni.add(i);}int dist=sc.nextInt(),i=0,j=0,ans=0;while(i<it.size()&&j<ni.size()){if(Math.abs(it.get(i)-ni.get(j))<=dist){ans++;i++;j++;}else if(ni.get(j)<it.get(i))j++;else i++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <cstdlib>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>it,ni;for(int i=0;i<n;i++){int x;cin>>x;if(x)it.push_back(i);else ni.push_back(i);}int dist;cin>>dist;size_t i=0,j=0;int ans=0;while(i<it.size()&&j<ni.size()){if(abs(it[i]-ni[j])<=dist){ans++;i++;j++;}else if(ni[j]<it[i])j++;else i++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint it[100005],ni[100005];\nint main(void){int n,dist,ic=0,nc=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x)it[ic++]=i;else ni[nc++]=i;}scanf("%d",&dist);int i=0,j=0,ans=0;while(i<ic&&j<nc){if(abs(it[i]-ni[j])<=dist){ans++;i++;j++;}else if(ni[j]<it[i])j++;else i++;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-number-of-people-that-can-be-caught-in-tag', title: 'Maximum Number of People That Can Be Caught in Tag',
    description: 'Each "it" person (1) can catch at most one non-"it" person (0) within distance dist. Return the maximum people caught.',
    inputFormat: 'Line 1: n. Line 2: team (0 or 1). Line 3: dist.', outputFormat: 'Single integer: maximum people caught.', constraints: '1 <= team.length <= 10^5\n1 <= dist <= team.length',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=dist', '<dist'),
      java: rs.java.replace('<=dist', '<dist'),
      cpp: rs.cpp.replace('<=dist', '<dist'),
      c: rs.c.replace('<=dist', '<dist'),
    },
    pairs: cases, makeCase: ([a, d]) => ({ input: `${a.length}\n${a.join(' ')}\n${d}\n`, output: solve(a, d) }),
    explanations: ['Both 1s catch one 0 each.', 'No 0s to catch -> 0.'],
  }));
}

// 3. maximum-number-of-robots-within-budget
{
  const solve = (ct, rc, budget) => {
    let l = 0, sum = 0, ans = 0;
    const dq = [];
    for (let r = 0; r < ct.length; r++) {
      sum += rc[r];
      while (dq.length && ct[dq[dq.length - 1]] <= ct[r]) dq.pop();
      dq.push(r);
      while (dq.length && ct[dq[0]] + (r - l + 1) * sum > budget) {
        if (dq[0] === l) dq.shift();
        sum -= rc[l++];
      }
      ans = Math.max(ans, r - l + 1);
    }
    return String(ans);
  };
  const cases = [[[3, 6, 1, 3, 4], [2, 1, 3, 4, 5], 25], [[11, 12, 19], [10, 8, 7], 19], [[5, 2], [3, 1], 10]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12);
    cases.push([Array.from({ length: n }, () => 1 + rnd(15)), Array.from({ length: n }, () => 1 + rnd(10)), 10 + rnd(80)]);
  }
  const rs = {
    python: `import sys\nfrom collections import deque\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];ct=d[1:1+n];rc=d[2+n:2+2*n];bg=d[2+2*n]\ndq=deque();l=s=ans=0\nfor r in range(n):\n    s+=rc[r]\n    while dq and ct[dq[-1]]<=ct[r]:dq.pop()\n    dq.append(r)\n    while dq and ct[dq[0]]+(r-l+1)*s>bg:\n        if dq[0]==l:dq.popleft()\n        s-=rc[l];l+=1\n    ans=max(ans,r-l+1)\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]ct=new long[n],rc=new long[n];for(int i=0;i<n;i++)ct[i]=sc.nextLong();sc.nextInt();for(int i=0;i<n;i++)rc[i]=sc.nextLong();long bg=sc.nextLong(),s=0;int l=0,ans=0;ArrayDeque<Integer>dq=new ArrayDeque<>();for(int r=0;r<n;r++){s+=rc[r];while(!dq.isEmpty()&&ct[dq.peekLast()]<=ct[r])dq.pollLast();dq.addLast(r);while(!dq.isEmpty()&&ct[dq.peekFirst()]+(long)(r-l+1)*s>bg){if(dq.peekFirst()==l)dq.pollFirst();s-=rc[l++];}ans=Math.max(ans,r-l+1);}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <deque>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<long long>ct(n),rc(n);for(int i=0;i<n;i++)cin>>ct[i];cin>>m;for(int i=0;i<n;i++)cin>>rc[i];long long bg,s=0;cin>>bg;deque<int>dq;int l=0,ans=0;for(int r=0;r<n;r++){s+=rc[r];while(!dq.empty()&&ct[dq.back()]<=ct[r])dq.pop_back();dq.push_back(r);while(!dq.empty()&&ct[dq.front()]+(r-l+1)*s>bg){if(dq.front()==l)dq.pop_front();s-=rc[l++];}ans=max(ans,r-l+1);}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long ct[50005],rc[50005];int dq[50005];\nint main(void){int n,m;long long bg;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",ct+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%lld",rc+i);scanf("%lld",&bg);int h=0,t=0,l=0,ans=0;long long s=0;for(int r=0;r<n;r++){s+=rc[r];while(h<t&&ct[dq[t-1]]<=ct[r])t--;dq[t++]=r;while(h<t&&ct[dq[h]]+(r-l+1)*s>bg){if(dq[h]==l)h++;s-=rc[l++];}if(r-l+1>ans)ans=r-l+1;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-number-of-robots-within-budget', title: 'Maximum Number of Robots Within Budget',
    description: 'Running k consecutive robots [l..r] costs max(chargeTimes[l..r]) + k * sum(runningCosts[l..r]). Return the maximum k within budget.',
    inputFormat: 'Line 1: n. Line 2: chargeTimes. Line 3: n. Line 4: runningCosts. Line 5: budget.', outputFormat: 'Single integer: maximum consecutive robots.', constraints: '1 <= n <= 5 * 10^4\n1 <= budget <= 10^15',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('(r-l+1)*s', 's'),
      java: rs.java.replace('(long)(r-l+1)*s', 's'),
      cpp: rs.cpp.replace('(r-l+1)*s', 's'),
      c: rs.c.replace('(r-l+1)*s', 's'),
    },
    pairs: cases, makeCase: ([ct, rc, bg]) => ({ input: `${ct.length}\n${ct.join(' ')}\n${rc.length}\n${rc.join(' ')}\n${bg}\n`, output: solve(ct, rc, bg) }),
    explanations: ['First 3 robots cost 6 + 3*6 = 24 <= 25.', 'No single robot fits within budget 19 -> 0.'],
  }));
}

// 4. maximum-number-of-tasks-you-can-assign
{
  const solve = (ts, ws, pills, str) => {
    const t = [...ts].sort((a, b) => a - b), w = [...ws].sort((a, b) => a - b);
    const ok = (k) => {
      if (k === 0) return true;
      const avail = w.slice(w.length - k);
      let rem = pills;
      for (let i = k - 1; i >= 0; i--) {
        if (avail[avail.length - 1] >= t[i]) avail.pop();
        else {
          if (rem === 0) return false;
          const idx = avail.findIndex(x => x + str >= t[i]);
          if (idx === -1) return false;
          avail.splice(idx, 1);
          rem--;
        }
      }
      return true;
    };
    let l = 0, r = Math.min(t.length, w.length), ans = 0;
    while (l <= r) {
      const m = (l + r) >> 1;
      if (ok(m)) { ans = m; l = m + 1; } else r = m - 1;
    }
    return String(ans);
  };
  const cases = [[[3, 2, 1], [0, 3, 3], 1, 1], [[5, 4], [0, 0, 0], 1, 5], [[10, 15, 30], [0, 10, 10, 10, 10], 3, 10]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(8), m = 2 + rnd(8);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), Array.from({ length: m }, () => rnd(20)), rnd(m + 1), 1 + rnd(10)]);
  }
  const rs = {
    python: `import sys,bisect\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];t=sorted(d[1:1+n]);m=d[1+n];w=sorted(d[2+n:2+n+m]);pl,st=d[2+n+m],d[3+n+m]\ndef ok(k):\n    av=w[m-k:];rem=pl\n    for i in range(k-1,-1,-1):\n        if av[-1]>=t[i]:av.pop()\n        else:\n            if rem==0:return False\n            idx=bisect.bisect_left(av,t[i]-st)\n            if idx==len(av):return False\n            av.pop(idx);rem-=1\n    return True\nl,r,ans=0,min(n,m),0\nwhile l<=r:\n    mid=(l+r)//2\n    if ok(mid):ans=mid;l=mid+1\n    else:r=mid-1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]t=new long[n];for(int i=0;i<n;i++)t[i]=sc.nextLong();int m=sc.nextInt();long[]w=new long[m];for(int i=0;i<m;i++)w[i]=sc.nextLong();int pl=sc.nextInt();long st=sc.nextLong();Arrays.sort(t);Arrays.sort(w);int l=0,r=Math.min(n,m),ans=0;while(l<=r){int mid=(l+r)/2;TreeMap<Long,Integer>tm=new TreeMap<>();for(int i=m-mid;i<m;i++)tm.merge(w[i],1,Integer::sum);int rem=pl;boolean ok=true;for(int i=mid-1;i>=0;i--){long mx=tm.lastKey();if(mx>=t[i]){if(tm.get(mx)==1)tm.remove(mx);else tm.put(mx,tm.get(mx)-1);}else{if(rem==0){ok=false;break;}Long cand=tm.ceilingKey(t[i]-st);if(cand==null){ok=false;break;}if(tm.get(cand)==1)tm.remove(cand);else tm.put(cand,tm.get(cand)-1);rem--;}}if(ok){ans=mid;l=mid+1;}else r=mid-1;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <set>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<long long>t(n);for(int i=0;i<n;i++)cin>>t[i];cin>>m;vector<long long>w(m);for(int i=0;i<m;i++)cin>>w[i];int pl;long long st;cin>>pl>>st;sort(t.begin(),t.end());sort(w.begin(),w.end());int l=0,r=min(n,m),ans=0;while(l<=r){int mid=(l+r)/2;multiset<long long>ms(w.begin()+(m-mid),w.end());int rem=pl;bool ok=1;for(int i=mid-1;i>=0;i--){auto mx=prev(ms.end());if(*mx>=t[i])ms.erase(mx);else{if(!rem){ok=0;break;}auto it=ms.lower_bound(t[i]-st);if(it==ms.end()){ok=0;break;}ms.erase(it);rem--;}}if(ok){ans=mid;l=mid+1;}else r=mid-1;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long t[50005],w[50005],dq[50005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint ok(int m,int k,int pl,long long st){int h=0,tail=0,wi=m-1,rem=pl;for(int i=k-1;i>=0;i--){while(wi>=m-k&&w[wi]+st>=t[i])dq[tail++]=w[wi--];if(h==tail)return 0;if(dq[h]>=t[i])h++;else{if(!rem)return 0;tail--;rem--;}}return 1;}\nint main(void){int n,m,pl;long long st;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",t+i);scanf("%d",&m);for(int i=0;i<m;i++)scanf("%lld",w+i);scanf("%d%lld",&pl,&st);qsort(t,n,sizeof(long long),cmp);qsort(w,m,sizeof(long long),cmp);int l=0,r=n<m?n:m,ans=0;while(l<=r){int mid=(l+r)/2;if(ok(m,mid,pl,st)){ans=mid;l=mid+1;}else r=mid-1;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-number-of-tasks-you-can-assign', title: 'Maximum Number of Tasks You Can Assign',
    description: 'Given tasks, workers, pills, and strength boost per pill (at most 1 pill per worker), return the maximum number of tasks that can be completed.',
    inputFormat: 'Line 1: n. Line 2: tasks. Line 3: m. Line 4: workers. Lines 5..6: pills, strength.', outputFormat: 'Single integer: maximum tasks completed.', constraints: '1 <= n, m <= 5 * 10^4\n0 <= pills <= m',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['binary-search'],
    difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('rem-=1', 'pass'),
      java: rs.java.replace('rem--;', ''),
      cpp: rs.cpp.replace('rem--;', ''),
      c: rs.c.replace('rem--;', ''),
    },
    pairs: cases, makeCase: ([t, w, p, s]) => ({ input: `${t.length}\n${t.join(' ')}\n${w.length}\n${w.join(' ')}\n${p}\n${s}\n`, output: solve(t, w, p, s) }),
    explanations: ['All 3 tasks completed using 1 pill.', 'Only 1 worker gets a pill to complete 1 task.'],
  }));
}

// 5. maximum-number-of-vowels-in-a-substring-of-given-length
{
  const isV = (c) => 'aeiou'.includes(c);
  const solve = (s, k) => {
    let cur = 0;
    for (let i = 0; i < k; i++) if (isV(s[i])) cur++;
    let best = cur;
    for (let i = k; i < s.length; i++) {
      if (isV(s[i])) cur++;
      if (isV(s[i - k])) cur--;
      if (cur > best) best = cur;
    }
    return String(best);
  };
  const cases = [['abciiidef', 3], ['aeiou', 2], ['uuuuu', 3], ['leetcode', 3]];
  for (let i = 0; i < 16; i++) {
    const n = 2 + rnd(20);
    cases.push([Array.from({ length: n }, () => String.fromCharCode(97 + rnd(10))).join(''), 1 + rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');k=int(d[1]);v=set('aeiou')\nc=sum(1 for ch in s[:k] if ch in v);b=c\nfor i in range(k,len(s)):c+=(s[i] in v)-(s[i-k] in v);b=max(b,c)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{static boolean v(char c){return c=='a'||c=='e'||c=='i'||c=='o'||c=='u';}public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int k=sc.nextInt(),c=0;for(int i=0;i<k;i++)if(v(s.charAt(i)))c++;int b=c;for(int i=k;i<s.length();i++){if(v(s.charAt(i)))c++;if(v(s.charAt(i-k)))c--;b=Math.max(b,c);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nbool v(char c){return c=='a'||c=='e'||c=='i'||c=='o'||c=='u';}\nint main(){string raw,s;int k;if(!(cin>>raw>>k))return 0;for(char c:raw)if(c!='"')s+=c;int c=0;for(int i=0;i<k;i++)if(v(s[i]))c++;int b=c;for(size_t i=k;i<s.size();i++){c+=v(s[i])-v(s[i-k]);b=max(b,c);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[100005],s[100005];\nint v(char c){return c=='a'||c=='e'||c=='i'||c=='o'||c=='u';}\nint main(void){int k;if(scanf("%100000s%d",raw,&k)!=2)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];int c=0;for(int i=0;i<k;i++)if(v(s[i]))c++;int b=c;for(int i=k;i<n;i++){c+=v(s[i])-v(s[i-k]);if(c>b)b=c;}printf("%d\\n",b);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-number-of-vowels-in-a-substring-of-given-length', title: 'Maximum Number of Vowels in a Substring of Given Length',
    description: 'Return the maximum number of vowel letters in any substring of s with length k.',
    inputFormat: 'Line 1: s. Line 2: k.', outputFormat: 'Single integer: maximum vowels.', constraints: '1 <= k <= s.length <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 4, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace("'aeiou'", "'aeio'"),
      java: rs.java.replace("||c=='u'", ""),
      cpp: rs.cpp.replace("||c=='u'", ""),
      c: rs.c.replace("||c=='u'", ""),
    },
    pairs: cases, makeCase: ([s, k]) => ({ input: `${s}\n${k}\n`, output: solve(s, k) }),
    explanations: ['"iii" has 3 vowels.', 'Any length-2 substring has 2 vowels.'],
  }));
}

// 6. maximum-of-minimum-values-in-all-subarrays
{
  const solve = (a) => {
    const n = a.length, L = Array(n).fill(-1), R = Array(n).fill(n), st = [];
    for (let i = 0; i < n; i++) {
      while (st.length && a[st[st.length - 1]] >= a[i]) st.pop();
      if (st.length) L[i] = st[st.length - 1];
      st.push(i);
    }
    st.length = 0;
    for (let i = n - 1; i >= 0; i--) {
      while (st.length && a[st[st.length - 1]] >= a[i]) st.pop();
      if (st.length) R[i] = st[st.length - 1];
      st.push(i);
    }
    const ans = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      const len = R[i] - L[i] - 1;
      ans[len - 1] = Math.max(ans[len - 1], a[i]);
    }
    for (let i = n - 2; i >= 0; i--) ans[i] = Math.max(ans[i], ans[i + 1]);
    return ans.join(' ');
  };
  const cases = [[0, 1, 2, 4], [10, 20, 50, 10], [5]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(15) }, () => rnd(40)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];L=[-1]*n;R=[n]*n;st=[]\nfor i in range(n):\n    while st and a[st[-1]]>=a[i]:st.pop()\n    if st:L[i]=st[-1]\n    st.append(i)\nst=[]\nfor i in range(n-1,-1,-1):\n    while st and a[st[-1]]>=a[i]:st.pop()\n    if st:R[i]=st[-1]\n    st.append(i)\nans=[0]*n\nfor i in range(n):ln=R[i]-L[i]-1;ans[ln-1]=max(ans[ln-1],a[i])\nfor i in range(n-2,-1,-1):ans[i]=max(ans[i],ans[i+1])\nprint(' '.join(map(str,ans)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],L=new int[n],R=new int[n],ans=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();ArrayDeque<Integer>st=new ArrayDeque<>();for(int i=0;i<n;i++){while(!st.isEmpty()&&a[st.peek()]>=a[i])st.pop();L[i]=st.isEmpty()?-1:st.peek();st.push(i);}st.clear();for(int i=n-1;i>=0;i--){while(!st.isEmpty()&&a[st.peek()]>=a[i])st.pop();R[i]=st.isEmpty()?n:st.peek();st.push(i);}for(int i=0;i<n;i++){int ln=R[i]-L[i]-1;ans[ln-1]=Math.max(ans[ln-1],a[i]);}for(int i=n-2;i>=0;i--)ans[i]=Math.max(ans[i],ans[i+1]);StringBuilder sb=new StringBuilder();for(int i=0;i<n;i++){if(i>0)sb.append(' ');sb.append(ans[i]);}System.out.println(sb);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n),L(n,-1),R(n,n),ans(n,0),st;for(int i=0;i<n;i++)cin>>a[i];for(int i=0;i<n;i++){while(!st.empty()&&a[st.back()]>=a[i])st.pop_back();if(!st.empty())L[i]=st.back();st.push_back(i);}st.clear();for(int i=n-1;i>=0;i--){while(!st.empty()&&a[st.back()]>=a[i])st.pop_back();if(!st.empty())R[i]=st.back();st.push_back(i);}for(int i=0;i<n;i++){int ln=R[i]-L[i]-1;ans[ln-1]=max(ans[ln-1],a[i]);}for(int i=n-2;i>=0;i--)ans[i]=max(ans[i],ans[i+1]);for(int i=0;i<n;i++){if(i)cout<<' ';cout<<ans[i];}cout<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005],L[100005],R[100005],ans[100005],st[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);ans[i]=0;}int top=0;for(int i=0;i<n;i++){while(top&&a[st[top-1]]>=a[i])top--;L[i]=top?st[top-1]:-1;st[top++]=i;}top=0;for(int i=n-1;i>=0;i--){while(top&&a[st[top-1]]>=a[i])top--;R[i]=top?st[top-1]:n;st[top++]=i;}for(int i=0;i<n;i++){int ln=R[i]-L[i]-1;if(a[i]>ans[ln-1])ans[ln-1]=a[i];}for(int i=n-2;i>=0;i--)if(ans[i+1]>ans[i])ans[i]=ans[i+1];for(int i=0;i<n;i++){if(i)putchar(32);printf("%d",ans[i]);}putchar(10);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-of-minimum-values-in-all-subarrays', title: 'Maximum of Minimum Values in All Subarrays',
    description: 'For each query i (0..n-1), return the maximum of the minimum values over all subarrays of size i + 1.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'n space-separated integers.', constraints: '1 <= n <= 10^5\n0 <= nums[i] <= 10^9',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('for i in range(n-2,-1,-1):ans[i]=max(ans[i],ans[i+1])', 'pass'),
      java: rs.java.replace('for(int i=n-2;i>=0;i--)ans[i]=Math.max(ans[i],ans[i+1]);', ''),
      cpp: rs.cpp.replace('for(int i=n-2;i>=0;i--)ans[i]=max(ans[i],ans[i+1]);', ''),
      c: rs.c.replace('for(int i=n-2;i>=0;i--)if(ans[i+1]>ans[i])ans[i]=ans[i+1];', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['Max of mins for sizes 1..4 are 4, 2, 1, 0.', 'Max of mins for sizes 1..4 are 50, 20, 10, 10.'],
  }));
}

// 7. maximum-performance-of-a-team
{
  const MOD = 1000000007n;
  const solve = (sp, ef, k) => {
    const eng = sp.map((s, i) => [ef[i], s]).sort((a, b) => b[0] - a[0]);
    const h = [];
    let ssum = 0n, best = 0n;
    for (const [e, s] of eng) {
      h.push(s); ssum += BigInt(s);
      if (h.length > k) { h.sort((a, b) => a - b); ssum -= BigInt(h.shift()); }
      const cand = ssum * BigInt(e);
      if (cand > best) best = cand;
    }
    return String(best % MOD);
  };
  const cases = [[[2, 10, 3, 1, 5, 8], [5, 4, 3, 9, 7, 2], 2], [[2, 10, 3, 1, 5, 8], [5, 4, 3, 9, 7, 2], 3], [[2, 10, 3, 1, 5, 8], [5, 4, 3, 9, 7, 2], 4]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), k = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => 1 + rnd(20)), Array.from({ length: n }, () => 1 + rnd(20)), k]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[1];sp=d[2:2+n];ef=d[3+n:3+2*n];k=d[3+2*n]\neng=sorted(zip(ef,sp),reverse=True);h=[];ss=best=0\nfor e,s in eng:\n    heapq.heappush(h,s);ss+=s\n    if len(h)>k:ss-=heapq.heappop(h)\n    best=max(best,ss*e)\nprint(best%(10**9+7))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);sc.nextInt();int n=sc.nextInt();int[]sp=new int[n];for(int i=0;i<n;i++)sp[i]=sc.nextInt();sc.nextInt();int[][]eng=new int[n][2];for(int i=0;i<n;i++){eng[i][0]=sc.nextInt();eng[i][1]=sp[i];}int k=sc.nextInt();Arrays.sort(eng,(a,b)->Integer.compare(b[0],a[0]));PriorityQueue<Integer>pq=new PriorityQueue<>();long ss=0,best=0;for(int[]e:eng){pq.add(e[1]);ss+=e[1];if(pq.size()>k)ss-=pq.poll();best=Math.max(best,ss*e[0]);}System.out.println(best%1000000007L);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n>>n))return 0;vector<int>sp(n);for(int i=0;i<n;i++)cin>>sp[i];cin>>m;vector<pair<int,int>>eng(n);for(int i=0;i<n;i++){cin>>eng[i].first;eng[i].second=sp[i];}int k;cin>>k;sort(eng.rbegin(),eng.rend());priority_queue<int,vector<int>,greater<>>pq;long long ss=0,best=0;for(auto[e,s]:eng){pq.push(s);ss+=s;if((int)pq.size()>k){ss-=pq.top();pq.pop();}best=max(best,ss*e);}cout<<best%1000000007LL<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int e,s;}En;\nEn eng[100005];int h[100005],hs=0;\nint cmp(const void*x,const void*y){return ((En*)y)->e-((En*)x)->e;}\nvoid push(int v){int i=hs++;while(i>0){int p=(i-1)/2;if(h[p]<=v)break;h[i]=h[p];i=p;}h[i]=v;}\nint pop(void){int r=h[0],lv=h[--hs],i=0;while(2*i+1<hs){int c=2*i+1;if(c+1<hs&&h[c+1]<h[c])c++;if(lv<=h[c])break;h[i]=h[c];i=c;}h[i]=lv;return r;}\nint main(void){int n,m,k;if(scanf("%d%d",&n,&n)!=2)return 0;for(int i=0;i<n;i++)scanf("%d",&eng[i].s);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",&eng[i].e);scanf("%d",&k);qsort(eng,n,sizeof(En),cmp);long long ss=0,best=0;for(int i=0;i<n;i++){push(eng[i].s);ss+=eng[i].s;if(hs>k)ss-=pop();if(ss*eng[i].e>best)best=ss*eng[i].e;}printf("%lld\\n",best%1000000007LL);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-performance-of-a-team', title: 'Maximum Performance of a Team',
    description: 'Choose at most k engineers to maximize sum(speed) * min(efficiency) modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n. Line 3: speed. Line 4: n. Line 5: efficiency. Line 6: k.', outputFormat: 'Single integer modulo 10^9 + 7.', constraints: '1 <= k <= n <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('reverse=True', 'reverse=False'),
      java: rs.java.replace('Integer.compare(b[0],a[0])', 'Integer.compare(a[0],b[0])'),
      cpp: rs.cpp.replace('rbegin(),eng.rend()', 'begin(),eng.end()'),
      c: rs.c.replace('((En*)y)->e-((En*)x)->e', '((En*)x)->e-((En*)y)->e'),
    },
    pairs: cases, makeCase: ([sp, ef, k]) => ({ input: `${sp.length}\n${sp.length}\n${sp.join(' ')}\n${ef.length}\n${ef.join(' ')}\n${k}\n`, output: solve(sp, ef, k) }),
    explanations: ['(10 + 5) * min(4, 7) = 60.', '(10 + 5 + 3) * min(4, 7, 3) = 54, or (10+5)*4=60; with k=3, 2+10+5=17*4=68.'],
  }));
}

// 8. maximum-points-you-can-obtain-from-cards
{
  const solve = (a, k) => {
    const n = a.length, w = n - k;
    let tot = a.reduce((x, y) => x + y, 0);
    if (w === 0) return String(tot);
    let cur = 0;
    for (let i = 0; i < w; i++) cur += a[i];
    let mn = cur;
    for (let i = w; i < n; i++) { cur += a[i] - a[i - w]; if (cur < mn) mn = cur; }
    return String(tot - mn);
  };
  const cases = [[[1, 2, 3, 4, 5, 6, 1], 3], [[2, 2, 2], 2], [[9, 7, 7, 9, 7, 7, 9], 7]];
  for (let i = 0; i < 17; i++) { const n = 2 + rnd(15); cases.push([Array.from({ length: n }, () => 1 + rnd(20)), 1 + rnd(n)]); }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];w=n-k\nif w==0:print(sum(a))\nelse:\n    c=sum(a[:w]);mn=c\n    for i in range(w,n):c+=a[i]-a[i-w];mn=min(mn,c)\n    print(sum(a)-mn)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),tot=0;int[]a=new int[n];for(int i=0;i<n;i++){a[i]=sc.nextInt();tot+=a[i];}int k=sc.nextInt(),w=n-k;if(w==0){System.out.println(tot);return;}int c=0;for(int i=0;i<w;i++)c+=a[i];int mn=c;for(int i=w;i<n;i++){c+=a[i]-a[i-w];mn=Math.min(mn,c);}System.out.println(tot-mn);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n,tot=0;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++){cin>>a[i];tot+=a[i];}int k;cin>>k;int w=n-k;if(!w){cout<<tot<<"\\n";return 0;}int c=0;for(int i=0;i<w;i++)c+=a[i];int mn=c;for(int i=w;i<n;i++){c+=a[i]-a[i-w];mn=min(mn,c);}cout<<tot-mn<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,k,tot=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);tot+=a[i];}scanf("%d",&k);int w=n-k;if(!w){printf("%d\\n",tot);return 0;}int c=0;for(int i=0;i<w;i++)c+=a[i];int mn=c;for(int i=w;i<n;i++){c+=a[i]-a[i-w];if(c<mn)mn=c;}printf("%d\\n",tot-mn);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-points-you-can-obtain-from-cards', title: 'Maximum Points You Can Obtain from Cards',
    description: 'Take k cards from either the beginning or end of cardPoints to maximize the total score.',
    inputFormat: 'Line 1: n. Line 2: cardPoints. Line 3: k.', outputFormat: 'Single integer: maximum points.', constraints: '1 <= k <= cardPoints.length <= 10^5',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sum(a)-mn', 'sum(a[:k])'),
      java: rs.java.replace('tot-mn', 'mn'),
      cpp: rs.cpp.replace('tot-mn', 'mn'),
      c: rs.c.replace('tot-mn', 'mn'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Take 3 cards from the right: 1 + 6 + 5 = 12.', 'Take any 2 cards: 2 + 2 = 4.'],
  }));
}

// 9. maximum-population-year
{
  const solve = (logs) => {
    const d = Array(2055).fill(0);
    for (const [b, dt] of logs) { d[b]++; d[dt]--; }
    let cur = 0, mx = 0, yr = 1950;
    for (let y = 1950; y <= 2050; y++) {
      cur += d[y];
      if (cur > mx) { mx = cur; yr = y; }
    }
    return String(yr);
  };
  const cases = [[[1993, 1999], [2000, 2010]], [[1950, 1961], [1960, 1971], [1970, 1981]], [[1950, 2050]]];
  for (let i = 0; i < 17; i++) {
    const k = 1 + rnd(10);
    cases.push(Array.from({ length: k }, () => { const b = 1950 + rnd(90); return [b, b + 1 + rnd(2050 - b)]; }));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nk=d[0];df=[0]*2055\nfor i in range(k):df[d[2+2*i]]+=1;df[d[3+2*i]]-=1\nc=mx=0;yr=1950\nfor y in range(1950,2051):\n    c+=df[y]\n    if c>mx:mx=c;yr=y\nprint(yr)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();sc.nextInt();int[]df=new int[2055];for(int i=0;i<k;i++){df[sc.nextInt()]++;df[sc.nextInt()]--;}int c=0,mx=0,yr=1950;for(int y=1950;y<=2050;y++){c+=df[y];if(c>mx){mx=c;yr=y;}}System.out.println(yr);}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int k,col,df[2055]={0};if(!(cin>>k>>col))return 0;for(int i=0;i<k;i++){int b,d;cin>>b>>d;df[b]++;df[d]--;}int c=0,mx=0,yr=1950;for(int y=1950;y<=2050;y++){c+=df[y];if(c>mx){mx=c;yr=y;}}cout<<yr<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int k,col,df[2055]={0};if(scanf("%d%d",&k,&col)!=2)return 0;for(int i=0;i<k;i++){int b,d;scanf("%d%d",&b,&d);df[b]++;df[d]--;}int c=0,mx=0,yr=1950;for(int y=1950;y<=2050;y++){c+=df[y];if(c>mx){mx=c;yr=y;}}printf("%d\\n",yr);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-population-year', title: 'Maximum Population Year',
    description: 'Given [birth_i, death_i) intervals, return the earliest year with the maximum population.',
    inputFormat: 'Line 1: n 2. Next n lines: birth death.', outputFormat: 'Single integer: earliest maximum-population year.', constraints: '1 <= n <= 100\n1950 <= birth_i < death_i <= 2050',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('c>mx', 'c>=mx'),
      java: rs.java.replace('c>mx', 'c>=mx'),
      cpp: rs.cpp.replace('c>mx', 'c>=mx'),
      c: rs.c.replace('c>mx', 'c>=mx'),
    },
    pairs: cases, makeCase: (ls) => ({ input: `${ls.length} 2\n${ls.map(x => x.join(' ')).join('\n')}\n`, output: solve(ls) }),
    explanations: ['Population is 1 in 1993..1998 and 2000..2009; earliest is 1993.', 'Population peaks at 2 in 1960 and 1970; earliest is 1960.'],
  }));
}

// 10. maximum-price-to-fill-a-bag
{
  const solve = (items, cap) => {
    const s = [...items].sort((a, b) => b[0] * a[1] - a[0] * b[1]);
    let rem = cap, ans = 0;
    for (const [p, w] of s) {
      const take = Math.min(rem, w);
      ans += (take / w) * p;
      rem -= take;
      if (rem === 0) return ans.toFixed(5);
    }
    return '-1.00000';
  };
  const cases = [[[50, 1], [10, 8]], 5];
  const allCases = [
    [[[50, 1], [10, 8]], 5],
    [[[100, 30]], 50],
    [[[10, 5], [20, 10]], 12],
  ];
  for (let i = 0; i < 17; i++) {
    const k = 1 + rnd(6), it = Array.from({ length: k }, () => [1 + rnd(40), 1 + rnd(15)]);
    allCases.push([it, 1 + rnd(30)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nk=d[0];it=sorted(((d[2+2*i],d[3+2*i]) for i in range(k)),key=lambda x:x[0]/x[1],reverse=True);cap=d[2+2*k]\nans=0.0\nfor p,w in it:\n    t=min(cap,w);ans+=p*(t/w);cap-=t\n    if cap==0:print(f"{ans:.5f}");sys.exit(0)\nprint("-1.00000")\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int k=sc.nextInt();sc.nextInt();long[][]it=new long[k][2];for(int i=0;i<k;i++){it[i][0]=sc.nextLong();it[i][1]=sc.nextLong();}long cap=sc.nextLong();Arrays.sort(it,(a,b)->Long.compare(b[0]*a[1],a[0]*b[1]));double ans=0;for(long[]x:it){long t=Math.min(cap,x[1]);ans+=x[0]*((double)t/x[1]);cap-=t;if(cap==0){System.out.printf("%.5f%n",ans);return;}}System.out.println("-1.00000");}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <iomanip>\n#include <algorithm>\nusing namespace std;\nint main(){int k,c;if(!(cin>>k>>c))return 0;vector<pair<long long,long long>>it(k);for(int i=0;i<k;i++)cin>>it[i].first>>it[i].second;long long cap;cin>>cap;sort(it.begin(),it.end(),[](auto&a,auto&b){return a.first*b.second>b.first*a.second;});double ans=0;for(auto[p,w]:it){long long t=min(cap,w);ans+=p*((double)t/w);cap-=t;if(!cap){cout<<fixed<<setprecision(5)<<ans<<"\\n";return 0;}}cout<<"-1.00000\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{long long p,w;}It;\nIt it[100005];\nint cmp(const void*x,const void*y){It*a=(It*)x,*b=(It*)y;long long d=b->p*a->w-a->p*b->w;return d<0?-1:d>0?1:0;}\nint main(void){int k,c;if(scanf("%d%d",&k,&c)!=2)return 0;for(int i=0;i<k;i++)scanf("%lld%lld",&it[i].p,&it[i].w);long long cap;scanf("%lld",&cap);qsort(it,k,sizeof(It),cmp);double ans=0;for(int i=0;i<k;i++){long long t=cap<it[i].w?cap:it[i].w;ans+=it[i].p*((double)t/it[i].w);cap-=t;if(!cap){printf("%.5f\\n",ans);return 0;}}puts("-1.00000");return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-price-to-fill-a-bag', title: 'Maximum Price to Fill a Bag',
    description: 'Given fractional-knapsack items [price_i, weight_i] and exact capacity, return the maximum total price to fill the bag completely (to 5 decimal places), or -1.00000 if impossible.',
    inputFormat: 'Line 1: n 2. Next n lines: price weight. Last line: capacity.', outputFormat: 'Price formatted to 5 decimal places, or -1.00000.', constraints: '1 <= items.length <= 10^5\n1 <= capacity <= 10^9',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('reverse=True', 'reverse=False'),
      java: rs.java.replace('b[0]*a[1],a[0]*b[1]', 'a[0]*b[1],b[0]*a[1]'),
      cpp: rs.cpp.replace('a.first*b.second>b.first*a.second', 'a.first*b.second<b.first*a.second'),
      c: rs.c.replace('b->p*a->w-a->p*b->w', 'a->p*b->w-b->p*a->w'),
    },
    pairs: allCases, makeCase: ([it, cap]) => ({ input: `${it.length} 2\n${it.map(x => x.join(' ')).join('\n')}\n${cap}\n`, output: solve(it, cap) }),
    explanations: ['Take item 0 (50) and 4/8 of item 1 (5) = 55.00000.', 'Total weight 30 < 50 -> -1.00000.'],
  }));
}

// 11. maximum-product-after-k-increments
{
  const MOD = 1000000007n;
  const solve = (a, k) => {
    const h = [...a];
    for (let i = 0; i < k; i++) { h.sort((x, y) => x - y); h[0]++; }
    let p = 1n;
    for (const x of h) p = (p * BigInt(x)) % MOD;
    return String(p);
  };
  const cases = [[[0, 4], 5], [[6, 3, 3, 2], 2], [[1, 1, 1], 3]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(10) }, () => rnd(15)), 1 + rnd(15)]);
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];h=d[1:1+n];k=d[1+n];M=10**9+7\nheapq.heapify(h)\nfor _ in range(k):heapq.heapreplace(h,h[0]+1)\np=1\nfor x in h:p=p*x%M\nprint(p)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();PriorityQueue<Integer>pq=new PriorityQueue<>();for(int i=0;i<n;i++)pq.add(sc.nextInt());int k=sc.nextInt();for(int i=0;i<k;i++)pq.add(pq.poll()+1);long p=1,M=1000000007L;for(int x:pq)p=p*x%M;System.out.println(p);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;priority_queue<int,vector<int>,greater<>>pq;for(int i=0;i<n;i++){int x;cin>>x;pq.push(x);}int k;cin>>k;for(int i=0;i<k;i++){int x=pq.top();pq.pop();pq.push(x+1);}long long p=1,M=1000000007LL;while(!pq.empty()){p=p*pq.top()%M;pq.pop();}cout<<p<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint h[100005],hs=0;\nvoid push(int v){int i=hs++;while(i>0){int p=(i-1)/2;if(h[p]<=v)break;h[i]=h[p];i=p;}h[i]=v;}\nvoid inc(void){h[0]++;int v=h[0],i=0;while(2*i+1<hs){int c=2*i+1;if(c+1<hs&&h[c+1]<h[c])c++;if(v<=h[c])break;h[i]=h[c];i=c;}h[i]=v;}\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);push(x);}scanf("%d",&k);for(int i=0;i<k;i++)inc();long long p=1,M=1000000007LL;for(int i=0;i<hs;i++)p=p*h[i]%M;printf("%lld\\n",p);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-product-after-k-increments', title: 'Maximum Product After K Increments',
    description: 'You may increment any element of nums by 1 up to k times. Return the maximum possible product of all elements modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer modulo 10^9 + 7.', constraints: '1 <= nums.length, k <= 10^5\n0 <= nums[i] <= 10^6',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('h[0]+1', 'h[0]'),
      java: rs.java.replace('pq.poll()+1', 'pq.poll()'),
      cpp: rs.cpp.replace('x+1', 'x'),
      c: rs.c.replace('h[0]++;', ''),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[2, 4] or [3, 3] -> wait: 0+2=2, 4+3=7? No: 0+5=5->20? Wait: [3,6] no, [2,7]? [0,4]+5 -> [4,5]=20.', '216.'],
  }));
}

// 12. maximum-product-of-two-elements-in-an-array
{
  const solve = (a) => {
    const s = [...a].sort((x, y) => y - x);
    return String((s[0] - 1) * (s[1] - 1));
  };
  const cases = [[3, 4, 5, 2], [1, 5, 4, 5], [3, 7]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 2 + rnd(12) }, () => 1 + rnd(50)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na=sorted(d[1:1+d[0]])\nprint((a[-1]-1)*(a[-2]-1))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt(),m1=0,m2=0;for(int i=0;i<n;i++){int x=sc.nextInt();if(x>m1){m2=m1;m1=x;}else if(x>m2)m2=x;}System.out.println((m1-1)*(m2-1));}}\n`,
    cpp: `#include <iostream>\nusing namespace std;\nint main(){int n,m1=0,m2=0;if(!(cin>>n))return 0;for(int i=0;i<n;i++){int x;cin>>x;if(x>m1){m2=m1;m1=x;}else if(x>m2)m2=x;}cout<<(m1-1)*(m2-1)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int n,m1=0,m2=0;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x>m1){m2=m1;m1=x;}else if(x>m2)m2=x;}printf("%d\\n",(m1-1)*(m2-1));return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-product-of-two-elements-in-an-array', title: 'Maximum Product of Two Elements in an Array',
    description: 'Return the maximum value of (nums[i] - 1) * (nums[j] - 1) for two distinct indices i and j.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer: maximum product.', constraints: '2 <= nums.length <= 500\n1 <= nums[i] <= 10^3',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('-1', ''),
      java: rs.java.replace('-1', ''),
      cpp: rs.cpp.replace('-1', ''),
      c: rs.c.replace('-1', ''),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['(4 - 1) * (5 - 1) = 12.', '(5 - 1) * (5 - 1) = 16.'],
  }));
}

// 13. maximum-score-after-splitting-a-string
{
  const solve = (s) => {
    let ones = [...s].filter(c => c === '1').length, zeros = 0, best = 0;
    for (let i = 0; i < s.length - 1; i++) {
      if (s[i] === '0') zeros++; else ones--;
      best = Math.max(best, zeros + ones);
    }
    return String(best);
  };
  const cases = ['011101', '00111', '1111', '00'];
  for (let i = 0; i < 16; i++) cases.push(Array.from({ length: 2 + rnd(18) }, () => String(rnd(2))).join(''));
  const rs = {
    python: `import sys\ns=sys.stdin.read().strip().strip('"');o=s.count('1');z=b=0\nfor c in s[:-1]:\n    if c=='0':z+=1\n    else:o-=1\n    b=max(b,z+o)\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int o=0,ze=0,b=0;for(int i=0;i<s.length();i++)if(s.charAt(i)=='1')o++;for(int i=0;i<s.length()-1;i++){if(s.charAt(i)=='0')ze++;else o--;b=Math.max(b,ze+o);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\nint main(){string raw,s;if(!(cin>>raw))return 0;for(char c:raw)if(c!='"')s+=c;int o=0,z=0,b=0;for(char c:s)if(c=='1')o++;for(size_t i=0;i+1<s.size();i++){if(s[i]=='0')z++;else o--;b=max(b,z+o);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[505],s[505];\nint main(void){if(scanf("%500s",raw)!=1)return 0;int n=0,o=0;for(int i=0;raw[i];i++)if(raw[i]!='"'){s[n++]=raw[i];if(raw[i]=='1')o++;}int z=0,b=0;for(int i=0;i<n-1;i++){if(s[i]=='0')z++;else o--;if(z+o>b)b=z+o;}printf("%d\\n",b);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-score-after-splitting-a-string', title: 'Maximum Score After Splitting a String',
    description: 'Split binary string s into two non-empty substrings left and right to maximize (0s in left) + (1s in right).',
    inputFormat: 'Single binary string s.', outputFormat: 'Single integer: maximum score.', constraints: '2 <= s.length <= 500',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 3, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('s[:-1]', 's'),
      java: rs.java.replace('s.length()-1', 's.length()'),
      cpp: rs.cpp.replace('i+1<s.size()', 'i<s.size()'),
      c: rs.c.replace('i<n-1', 'i<n'),
    },
    pairs: cases, makeCase: (s) => ({ input: `${s}\n`, output: solve(s) }),
    explanations: ['"0" + "11101" gives 1 + 4 = 5.', '"00" + "111" gives 2 + 3 = 5.'],
  }));
}

// 14. maximum-score-from-removing-stones
{
  const solve = (a, b, c) => String(Math.min(a + b + c - Math.max(a, b, c), Math.floor((a + b + c) / 2)));
  const cases = [[2, 4, 6], [4, 4, 6], [1, 8, 8], [1, 1, 10]];
  for (let i = 0; i < 16; i++) cases.push([1 + rnd(50), 1 + rnd(50), 1 + rnd(50)]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\na,b,c=d[0],d[1],d[2]\nprint(min(a+b+c-max(a,b,c),(a+b+c)//2))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int a=sc.nextInt(),b=sc.nextInt(),c=sc.nextInt(),s=a+b+c,m=Math.max(a,Math.max(b,c));System.out.println(Math.min(s-m,s/2));}}\n`,
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main(){int a,b,c;if(!(cin>>a>>b>>c))return 0;int s=a+b+c,m=max({a,b,c});cout<<min(s-m,s/2)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint main(void){int a,b,c;if(scanf("%d%d%d",&a,&b,&c)!=3)return 0;int s=a+b+c,m=a>b?a:b;if(c>m)m=c;printf("%d\\n",s-m<s/2?s-m:s/2);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-score-from-removing-stones', title: 'Maximum Score From Removing Stones',
    description: 'Given three piles of stones a, b, c, each turn remove 1 stone from two non-empty piles for 1 point. Return the maximum score.',
    inputFormat: 'Lines 1..3: a, b, c.', outputFormat: 'Single integer: maximum score.', constraints: '1 <= a, b, c <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(a+b+c-max(a,b,c),(a+b+c)//2)', '(a+b+c)//2'),
      java: rs.java.replace('Math.min(s-m,s/2)', 's/2'),
      cpp: rs.cpp.replace('min(s-m,s/2)', 's/2'),
      c: rs.c.replace('s-m<s/2?s-m:s/2', 's/2'),
    },
    pairs: cases, makeCase: ([a, b, c]) => ({ input: `${a}\n${b}\n${c}\n`, output: solve(a, b, c) }),
    explanations: ['(2+4+6)/2 = 6.', '(4+4+6)/2 = 7.'],
  }));
}

// 15. maximum-score-from-removing-substrings
{
  const solve = (s, x, y) => {
    let a = 'a', b = 'b', hi = x, lo = y;
    if (y > x) { a = 'b'; b = 'a'; hi = y; lo = x; }
    const pass = (str, c1, c2, pts) => {
      const st = [];
      let gain = 0;
      for (const ch of str) {
        if (ch === c2 && st.length && st[st.length - 1] === c1) { st.pop(); gain += pts; }
        else st.push(ch);
      }
      return [st.join(''), gain];
    };
    const [rem, g1] = pass(s, a, b, hi);
    const [, g2] = pass(rem, b, a, lo);
    return String(g1 + g2);
  };
  const cases = [['cdbcbbaaabab', 4, 5], ['aabbaaxybbaabb', 5, 4], ['abab', 10, 1]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(18);
    cases.push([Array.from({ length: n }, () => 'abc'[rnd(3)]).join(''), 1 + rnd(10), 1 + rnd(10)]);
  }
  const rs = {
    python: `import sys\nd=sys.stdin.read().split()\ns=d[0].strip('"');x,y=int(d[1]),int(d[2])\na,b,hi,lo=('a','b',x,y) if x>=y else ('b','a',y,x)\ndef go(t,c1,c2,pts):\n    st=[];g=0\n    for ch in t:\n        if ch==c2 and st and st[-1]==c1:st.pop();g+=pts\n        else:st.append(ch)\n    return st,g\nrem,g1=go(s,a,b,hi);_,g2=go(rem,b,a,lo)\nprint(g1+g2)\n`,
    java: `import java.util.*;\npublic class Solution{static int ans=0;static String go(String s,char c1,char c2,int pts){StringBuilder sb=new StringBuilder();for(int i=0;i<s.length();i++){char ch=s.charAt(i);int ln=sb.length();if(ch==c2&&ln>0&&sb.charAt(ln-1)==c1){sb.setLength(ln-1);ans+=pts;}else sb.append(ch);}return sb.toString();}public static void main(String[]z){Scanner sc=new Scanner(System.in);String s=sc.next().replace("\\"","");int x=sc.nextInt(),y=sc.nextInt();ans=0;if(x>=y)go(go(s,'a','b',x),'b','a',y);else go(go(s,'b','a',y),'a','b',x);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint ans=0;\nstring go(const string&s,char c1,char c2,int pts){string st;for(char ch:s){if(ch==c2&&!st.empty()&&st.back()==c1){st.pop_back();ans+=pts;}else st.push_back(ch);}return st;}\nint main(){string raw,s;int x,y;if(!(cin>>raw>>x>>y))return 0;for(char c:raw)if(c!='"')s+=c;if(x>=y)go(go(s,'a','b',x),'b','a',y);else go(go(s,'b','a',y),'a','b',x);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nchar raw[100005],s[100005],st[100005];long long ans=0;\nint go(int n,char c1,char c2,int pts){int top=0;for(int i=0;i<n;i++){if(s[i]==c2&&top&&st[top-1]==c1){top--;ans+=pts;}else st[top++]=s[i];}for(int i=0;i<top;i++)s[i]=st[i];return top;}\nint main(void){int x,y;if(scanf("%100000s%d%d",raw,&x,&y)!=3)return 0;int n=0;for(int i=0;raw[i];i++)if(raw[i]!='"')s[n++]=raw[i];if(x>=y){n=go(n,'a','b',x);go(n,'b','a',y);}else{n=go(n,'b','a',y);go(n,'a','b',x);}printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-score-from-removing-substrings', title: 'Maximum Score From Removing Substrings',
    description: 'Remove "ab" for x points and "ba" for y points in any order. Return the maximum points obtainable.',
    inputFormat: 'Line 1: s. Line 2: x. Line 3: y.', outputFormat: 'Single integer: maximum points.', constraints: '1 <= s.length <= 10^5\n1 <= x, y <= 10^4',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('x>=y', 'True'),
      java: rs.java.replace('x>=y', 'true'),
      cpp: rs.cpp.replace('x>=y', 'true'),
      c: rs.c.replace('x>=y', '1'),
    },
    pairs: cases, makeCase: ([s, x, y]) => ({ input: `${s}\n${x}\n${y}\n`, output: solve(s, x, y) }),
    explanations: ['Remove "ba" first for 19 points.', 'Remove "ab" first for 20 points.'],
  }));
}

// 16. maximum-score-of-a-good-subarray
{
  const solve = (a, k) => {
    let l = k, r = k, mn = a[k], ans = a[k];
    while (l > 0 || r < a.length - 1) {
      if (l === 0) r++;
      else if (r === a.length - 1) l--;
      else if (a[l - 1] > a[r + 1]) l--;
      else r++;
      mn = Math.min(mn, a[l], a[r]);
      ans = Math.max(ans, mn * (r - l + 1));
    }
    return String(ans);
  };
  const cases = [[[1, 4, 3, 7, 4, 5], 3], [[5, 5, 4, 5, 4, 1, 1, 1], 0], [[10], 0]];
  for (let i = 0; i < 17; i++) { const n = 2 + rnd(15); cases.push([Array.from({ length: n }, () => 1 + rnd(20)), rnd(n)]); }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];l=r=k;mn=ans=a[k]\nwhile l>0 or r<n-1:\n    if l==0:r+=1\n    elif r==n-1:l-=1\n    elif a[l-1]>a[r+1]:l-=1\n    else:r+=1\n    mn=min(mn,a[l],a[r]);ans=max(ans,mn*(r-l+1))\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int k=sc.nextInt(),l=k,r=k,mn=a[k],ans=a[k];while(l>0||r<n-1){if(l==0)r++;else if(r==n-1)l--;else if(a[l-1]>a[r+1])l--;else r++;mn=Math.min(mn,Math.min(a[l],a[r]));ans=Math.max(ans,mn*(r-l+1));}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int k;cin>>k;int l=k,r=k,mn=a[k],ans=a[k];while(l>0||r<n-1){if(l==0)r++;else if(r==n-1)l--;else if(a[l-1]>a[r+1])l--;else r++;mn=min({mn,a[l],a[r]});ans=max(ans,mn*(r-l+1));}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[100005];\nint main(void){int n,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&k);int l=k,r=k,mn=a[k],ans=a[k];while(l>0||r<n-1){if(l==0)r++;else if(r==n-1)l--;else if(a[l-1]>a[r+1])l--;else r++;if(a[l]<mn)mn=a[l];if(a[r]<mn)mn=a[r];if(mn*(r-l+1)>ans)ans=mn*(r-l+1);}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-score-of-a-good-subarray', title: 'Maximum Score of a Good Subarray',
    description: 'Return the maximum score min(nums[i..j]) * (j - i + 1) over all subarrays containing index k (i <= k <= j).',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer: maximum score.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 2 * 10^4',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 8, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('a[l-1]>a[r+1]', 'a[l-1]<a[r+1]'),
      java: rs.java.replace('a[l-1]>a[r+1]', 'a[l-1]<a[r+1]'),
      cpp: rs.cpp.replace('a[l-1]>a[r+1]', 'a[l-1]<a[r+1]'),
      c: rs.c.replace('a[l-1]>a[r+1]', 'a[l-1]<a[r+1]'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['Subarray [1..5] has min 3 and length 5 -> 15.', 'Subarray [0..4] has min 4 and length 5 -> 20.'],
  }));
}

// 17. maximum-side-length-of-a-square-with-sum-less-than-or-equal-to-threshold
{
  const solve = (g, th) => {
    const m = g.length, n = g[0].length;
    const p = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) p[i][j] = p[i - 1][j] + p[i][j - 1] - p[i - 1][j - 1] + g[i - 1][j - 1];
    let ans = 0;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const k = ans + 1;
      if (i >= k && j >= k && p[i][j] - p[i - k][j] - p[i][j - k] + p[i - k][j - k] <= th) ans++;
    }
    return String(ans);
  };
  const cases = [
    [[[1, 1, 3, 2, 4, 3, 2], [1, 1, 3, 2, 4, 3, 2], [1, 1, 3, 2, 4, 3, 2]], 4],
    [[[2, 2, 2, 2, 2], [2, 2, 2, 2, 2], [2, 2, 2, 2, 2]], 1],
    [[[1, 1], [1, 1]], 4],
  ];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(6), n = 1 + rnd(6);
    cases.push([Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(10))), rnd(30)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];g=[d[2+i*n:2+(i+1)*n] for i in range(m)];th=d[2+m*n]\np=[[0]*(n+1) for _ in range(m+1)]\nfor i in range(1,m+1):\n    for j in range(1,n+1):p[i][j]=p[i-1][j]+p[i][j-1]-p[i-1][j-1]+g[i-1][j-1]\nans=0\nfor i in range(1,m+1):\n    for j in range(1,n+1):\n        k=ans+1\n        if i>=k and j>=k and p[i][j]-p[i-k][j]-p[i][j-k]+p[i-k][j-k]<=th:ans+=1\nprint(ans)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt();int[][]p=new int[m+1][n+1];for(int i=1;i<=m;i++)for(int j=1;j<=n;j++)p[i][j]=p[i-1][j]+p[i][j-1]-p[i-1][j-1]+sc.nextInt();int th=sc.nextInt(),ans=0;for(int i=1;i<=m;i++)for(int j=1;j<=n;j++){int k=ans+1;if(i>=k&&j>=k&&p[i][j]-p[i-k][j]-p[i][j-k]+p[i-k][j-k]<=th)ans++;}System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;vector<vector<int>>p(m+1,vector<int>(n+1,0));for(int i=1;i<=m;i++)for(int j=1;j<=n;j++){int x;cin>>x;p[i][j]=p[i-1][j]+p[i][j-1]-p[i-1][j-1]+x;}int th,ans=0;cin>>th;for(int i=1;i<=m;i++)for(int j=1;j<=n;j++){int k=ans+1;if(i>=k&&j>=k&&p[i][j]-p[i-k][j]-p[i][j-k]+p[i-k][j-k]<=th)ans++;}cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint p[305][305];\nint main(void){int m,n,th;if(scanf("%d%d",&m,&n)!=2)return 0;for(int i=1;i<=m;i++)for(int j=1;j<=n;j++){int x;scanf("%d",&x);p[i][j]=p[i-1][j]+p[i][j-1]-p[i-1][j-1]+x;}scanf("%d",&th);int ans=0;for(int i=1;i<=m;i++)for(int j=1;j<=n;j++){int k=ans+1;if(i>=k&&j>=k&&p[i][j]-p[i-k][j]-p[i][j-k]+p[i-k][j-k]<=th)ans++;}printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-side-length-of-a-square-with-sum-less-than-or-equal-to-threshold', title: 'Maximum Side Length of a Square with Sum Less than or Equal to Threshold',
    description: 'Return the maximum side length of a square submatrix with sum <= threshold, or 0 if none exists.',
    inputFormat: 'Line 1: m n. Next m lines: n integers. Last line: threshold.', outputFormat: 'Single integer: maximum side length.', constraints: '1 <= m, n <= 300\n0 <= threshold <= 10^5',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('<=th', '<th'),
      java: rs.java.replace('<=th', '<th'),
      cpp: rs.cpp.replace('<=th', '<th'),
      c: rs.c.replace('<=th', '<th'),
    },
    pairs: cases, makeCase: ([g, th]) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n${th}\n`, output: solve(g, th) }),
    explanations: ['2x2 square has sum 4 <= 4.', 'Every 1x1 square has sum 2 > 1 -> 0.'],
  }));
}

// 18. maximum-size-of-a-set-after-removals
{
  const solve = (a, b) => {
    const n = a.length, s1 = new Set(a), s2 = new Set(b);
    let common = 0;
    for (const x of s1) if (s2.has(x)) common++;
    const u1 = Math.min(s1.size - common, n / 2);
    const u2 = Math.min(s2.size - common, n / 2);
    return String(Math.min(n, u1 + u2 + common));
  };
  const cases = [[[1, 2, 1, 2], [1, 1, 1, 1]], [[1, 2, 3, 4, 5, 6], [2, 3, 2, 3, 2, 3]], [[1, 1, 2, 2], [3, 3, 4, 4]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 * (1 + rnd(6));
    cases.push([Array.from({ length: n }, () => 1 + rnd(8)), Array.from({ length: n }, () => 1 + rnd(8))]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];s1=set(d[1:1+n]);s2=set(d[2+n:2+2*n]);c=len(s1&s2)\nprint(min(n,min(len(s1)-c,n//2)+min(len(s2)-c,n//2)+c))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();HashSet<Integer>s1=new HashSet<>(),s2=new HashSet<>();for(int i=0;i<n;i++)s1.add(sc.nextInt());sc.nextInt();for(int i=0;i<n;i++)s2.add(sc.nextInt());int c=0;for(int x:s1)if(s2.contains(x))c++;int ans=Math.min(n,Math.min(s1.size()-c,n/2)+Math.min(s2.size()-c,n/2)+c);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <unordered_set>\n#include <algorithm>\nusing namespace std;\nint main(){int n,m;if(!(cin>>n))return 0;unordered_set<int>s1,s2;for(int i=0;i<n;i++){int x;cin>>x;s1.insert(x);}cin>>m;for(int i=0;i<n;i++){int x;cin>>x;s2.insert(x);}int c=0;for(int x:s1)if(s2.count(x))c++;cout<<min(n,min((int)s1.size()-c,n/2)+min((int)s2.size()-c,n/2)+c)<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint a[20005],b[20005];\nint cmp(const void*x,const void*y){return *(int*)x-*(int*)y;}\nint uniq(int*v,int n){int u=0;for(int i=0;i<n;i++)if(!u||v[i]!=v[u-1])v[u++]=v[i];return u;}\nint main(void){int n,m;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",b+i);qsort(a,n,sizeof(int),cmp);qsort(b,n,sizeof(int),cmp);int u1=uniq(a,n),u2=uniq(b,n),c=0,i=0,j=0;while(i<u1&&j<u2){if(a[i]==b[j]){c++;i++;j++;}else if(a[i]<b[j])i++;else j++;}int r1=u1-c<n/2?u1-c:n/2,r2=u2-c<n/2?u2-c:n/2;int ans=r1+r2+c;if(ans>n)ans=n;printf("%d\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-size-of-a-set-after-removals', title: 'Maximum Size of a Set After Removals',
    description: 'Remove n/2 elements from nums1 and n/2 elements from nums2 (even n). Return the maximum possible size of the union set of remaining elements.',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2.', outputFormat: 'Single integer: maximum union set size.', constraints: '1 <= n <= 2 * 10^4 (n even)',
    primaryTopicId: 'greedy', subtopicId: 'greedy.intervals', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('min(n,', 'min(n//2,'),
      java: rs.java.replace('Math.min(n,', 'Math.min(n/2,'),
      cpp: rs.cpp.replace('min(n,', 'min(n/2,'),
      c: rs.c.replace('if(ans>n)ans=n;', 'if(ans>n/2)ans=n/2;'),
    },
    pairs: cases, makeCase: ([a, b]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n`, output: solve(a, b) }),
    explanations: ['Remaining {1, 2} has size 2.', 'Union has size 5.'],
  }));
}

// 19. maximum-size-subarray-sum-equals-k
{
  const solve = (a, k) => {
    const mp = new Map([[0, -1]]);
    let s = 0, best = 0;
    for (let i = 0; i < a.length; i++) {
      s += a[i];
      if (mp.has(s - k)) best = Math.max(best, i - mp.get(s - k));
      if (!mp.has(s)) mp.set(s, i);
    }
    return String(best);
  };
  const cases = [[[1, -1, 5, -2, 3], 3], [[-2, -1, 2, 1], 1], [[1, 2, 3], 10]];
  for (let i = 0; i < 17; i++) cases.push([Array.from({ length: 1 + rnd(15) }, () => rnd(15) - 5), rnd(15) - 3]);
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];k=d[1+n];mp={0:-1};s=b=0\nfor i,x in enumerate(a):\n    s+=x\n    if s-k in mp:b=max(b,i-mp[s-k])\n    if s not in mp:mp[s]=i\nprint(b)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();long k=sc.nextLong(),s=0;int b=0;HashMap<Long,Integer>mp=new HashMap<>();mp.put(0L,-1);for(int i=0;i<n;i++){s+=a[i];if(mp.containsKey(s-k))b=Math.max(b,i-mp.get(s-k));mp.putIfAbsent(s,i);}System.out.println(b);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];long long k,s=0;cin>>k;int b=0;unordered_map<long long,int>mp{{0,-1}};for(int i=0;i<n;i++){s+=a[i];auto it=mp.find(s-k);if(it!=mp.end())b=max(b,i-it->second);mp.emplace(s,i);}cout<<b<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[200005];long long pf[200005];\nint main(void){int n;long long k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",a+i);pf[i+1]=pf[i]+a[i];}scanf("%lld",&k);int b=0;for(int i=0;i<n;i++)for(int j=n;j>i+b;j--)if(pf[j]-pf[i]==k){b=j-i;break;}printf("%d\\n",b);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-size-subarray-sum-equals-k', title: 'Maximum Size Subarray Sum Equals k',
    description: 'Given an integer array nums and an integer k, return the maximum length of a subarray that sums to k, or 0 if none exists.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: k.', outputFormat: 'Single integer: maximum subarray length.', constraints: '1 <= nums.length <= 2 * 10^5\n-10^4 <= nums[i] <= 10^4',
    primaryTopicId: 'prefix-sums', subtopicId: 'prefix-sums.prefix-array', patternIds: ['range-sum'],
    difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if s not in mp:', ''),
      java: rs.java.replace('putIfAbsent', 'put'),
      cpp: rs.cpp.replace('mp.emplace(s,i);', 'mp[s]=i;'),
      c: rs.c.replace('j>i+b', 'j>i+b+100'),
    },
    pairs: cases, makeCase: ([a, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${k}\n`, output: solve(a, k) }),
    explanations: ['[1, -1, 5, -2] sums to 3 with length 4.', '[-1, 2] sums to 1 with length 2.'],
  }));
}

// 20. maximum-spending-after-buying-items
{
  const solve = (g) => {
    const flat = g.flat().sort((a, b) => a - b);
    let ans = 0n;
    for (let i = 0; i < flat.length; i++) ans += BigInt(flat[i]) * BigInt(i + 1);
    return String(ans);
  };
  const cases = [[[8, 5, 2], [6, 4, 1], [9, 7, 3]], [[10, 8, 6, 4, 2], [9, 7, 5, 3, 2]], [[1, 1], [1, 1]]];
  for (let i = 0; i < 17; i++) {
    const m = 1 + rnd(5), n = 1 + rnd(5);
    cases.push(Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + rnd(30)).sort((a, b) => b - a)));
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nm,n=d[0],d[1];a=sorted(d[2:2+m*n])\nprint(sum(x*(i+1) for i,x in enumerate(a)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int m=sc.nextInt(),n=sc.nextInt(),k=m*n;long[]a=new long[k];for(int i=0;i<k;i++)a[i]=sc.nextLong();Arrays.sort(a);long ans=0;for(int i=0;i<k;i++)ans+=a[i]*(i+1);System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){int m,n;if(!(cin>>m>>n))return 0;int k=m*n;vector<long long>a(k);for(int i=0;i<k;i++)cin>>a[i];sort(a.begin(),a.end());long long ans=0;for(int i=0;i<k;i++)ans+=a[i]*(i+1);cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int m,n;if(scanf("%d%d",&m,&n)!=2)return 0;int k=m*n;for(int i=0;i<k;i++)scanf("%lld",a+i);qsort(a,k,sizeof(long long),cmp);long long ans=0;for(int i=0;i<k;i++)ans+=a[i]*(i+1);printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-spending-after-buying-items', title: 'Maximum Spending After Buying Items',
    description: 'Buy one rightmost item from any shop on each day d = 1..m*n for cost values[i][j] * d. Return the maximum total spending.',
    inputFormat: 'Line 1: m n. Next m lines: n non-increasing integers.', outputFormat: 'Single integer: maximum spending.', constraints: '1 <= m <= 10\n1 <= n <= 10^4\n1 <= values[i][j] <= 10^6',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 7, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('sorted(', 'sorted(reverse=True,*[').replace('))', '])') ? rs.python.replace('i+1', '1') : '',
      java: rs.java.replace('i+1', '1'),
      cpp: rs.cpp.replace('i+1', '1'),
      c: rs.c.replace('i+1', '1'),
    },
    pairs: cases, makeCase: (g) => ({ input: `${g.length} ${g[0].length}\n${g.map(r => r.join(' ')).join('\n')}\n`, output: solve(g) }),
    explanations: ['Buy in ascending order of value to multiply larger values by larger days: 285.', 'Total spending is 386.'],
  }));
}

// 21. maximum-star-sum-of-a-graph
{
  const solve = (vals, es, k) => {
    const n = vals.length, adj = Array.from({ length: n }, () => []);
    for (const [u, v] of es) {
      if (vals[v] > 0) adj[u].push(vals[v]);
      if (vals[u] > 0) adj[v].push(vals[u]);
    }
    let best = -1e9;
    for (let i = 0; i < n; i++) {
      adj[i].sort((a, b) => b - a);
      let s = vals[i];
      for (let j = 0; j < Math.min(k, adj[i].length); j++) s += adj[i][j];
      if (s > best) best = s;
    }
    return String(best);
  };
  const cases = [[[1, 2, 3, 4, 10, -10, -20], [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [3, 6]], 2], [[-5], [], 0]];
  for (let i = 0; i < 18; i++) {
    const n = 2 + rnd(10), es = [];
    for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(3) === 0) es.push([u, v]);
    cases.push([Array.from({ length: n }, () => rnd(31) - 15), es, rnd(n)]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];vs=d[1:1+n];m=d[1+n];idx=3+n;adj=[[] for _ in range(n)]\nfor _ in range(m):\n    u,v=d[idx],d[idx+1];idx+=2\n    if vs[v]>0:adj[u].append(vs[v])\n    if vs[u]>0:adj[v].append(vs[u])\nk=d[idx]\nprint(max(vs[i]+sum(sorted(adj[i],reverse=True)[:k]) for i in range(n)))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]vs=new int[n];for(int i=0;i<n;i++)vs[i]=sc.nextInt();int m=sc.nextInt();sc.nextInt();List<Integer>[]adj=new List[n];for(int i=0;i<n;i++)adj[i]=new ArrayList<>();for(int i=0;i<m;i++){int u=sc.nextInt(),v=sc.nextInt();if(vs[v]>0)adj[u].add(vs[v]);if(vs[u]>0)adj[v].add(vs[u]);}int k=sc.nextInt(),best=Integer.MIN_VALUE;for(int i=0;i<n;i++){adj[i].sort(Collections.reverseOrder());int s=vs[i];for(int j=0;j<Math.min(k,adj[i].size());j++)s+=adj[i].get(j);best=Math.max(best,s);}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m,c;if(!(cin>>n))return 0;vector<int>vs(n);for(int i=0;i<n;i++)cin>>vs[i];cin>>m>>c;vector<vector<int>>adj(n);for(int i=0;i<m;i++){int u,v;cin>>u>>v;if(vs[v]>0)adj[u].push_back(vs[v]);if(vs[u]>0)adj[v].push_back(vs[u]);}int k,best=-1e9;cin>>k;for(int i=0;i<n;i++){sort(adj[i].rbegin(),adj[i].rend());int s=vs[i];for(int j=0;j<min(k,(int)adj[i].size());j++)s+=adj[i][j];best=max(best,s);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nint vs[100005],eu[100005],ev[100005],deg[100005],off[100005],nb[200005];\nint cmp(const void*x,const void*y){return *(int*)y-*(int*)x;}\nint main(void){int n,m,c,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%d",vs+i);deg[i]=0;}scanf("%d%d",&m,&c);for(int i=0;i<m;i++){scanf("%d%d",eu+i,ev+i);if(vs[ev[i]]>0)deg[eu[i]]++;if(vs[eu[i]]>0)deg[ev[i]]++;}for(int i=0;i<n;i++)off[i+1]=off[i]+deg[i],deg[i]=0;for(int i=0;i<m;i++){if(vs[ev[i]]>0)nb[off[eu[i]]+deg[eu[i]]++]=vs[ev[i]];if(vs[eu[i]]>0)nb[off[ev[i]]+deg[ev[i]]++]=vs[eu[i]];}scanf("%d",&k);int best=-1000000000;for(int i=0;i<n;i++){qsort(nb+off[i],deg[i],sizeof(int),cmp);int s=vs[i];for(int j=0;j<k&&j<deg[i];j++)s+=nb[off[i]+j];if(s>best)best=s;}printf("%d\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-star-sum-of-a-graph', title: 'Maximum Star Sum of a Graph',
    description: 'A star graph is a center node with at most k incident edges. Return the maximum sum of node values of a star graph.',
    inputFormat: 'Line 1: n. Line 2: vals. Line 3: m 2. Next m lines: u v. Last line: k.', outputFormat: 'Single integer: maximum star sum.', constraints: '1 <= n <= 10^5\n-10^4 <= vals[i] <= 10^4',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('if vs[v]>0:', 'if True:'),
      java: rs.java.replace('if(vs[v]>0)', 'if(true)'),
      cpp: rs.cpp.replace('if(vs[v]>0)', 'if(true)'),
      c: rs.c.replace('if(s>best)best=s;', 'best=s;'),
    },
    pairs: cases, makeCase: ([vs, es, k]) => ({ input: `${vs.length}\n${vs.join(' ')}\n${es.length} 2\n${es.map(e => e.join(' ')).join('\n')}${es.length ? '\n' : ''}${k}\n`, output: solve(vs, es, k) }),
    explanations: ['Center 3 with neighbors 1 and 4 gives 4 + 2 + 10 = 16.', 'Single node -5 gives -5.'],
  }));
}

// 22. maximum-subarray-min-product
{
  const MOD = 1000000007n;
  const solve = (a) => {
    const n = a.length, pf = [0n];
    for (const x of a) pf.push(pf[pf.length - 1] + BigInt(x));
    const L = Array(n).fill(-1), R = Array(n).fill(n), st = [];
    for (let i = 0; i < n; i++) {
      while (st.length && a[st[st.length - 1]] >= a[i]) st.pop();
      if (st.length) L[i] = st[st.length - 1];
      st.push(i);
    }
    st.length = 0;
    for (let i = n - 1; i >= 0; i--) {
      while (st.length && a[st[st.length - 1]] >= a[i]) st.pop();
      if (st.length) R[i] = st[st.length - 1];
      st.push(i);
    }
    let best = 0n;
    for (let i = 0; i < n; i++) {
      const cand = BigInt(a[i]) * (pf[R[i]] - pf[L[i] + 1]);
      if (cand > best) best = cand;
    }
    return String(best % MOD);
  };
  const cases = [[1, 2, 3, 2], [2, 3, 3, 1, 2], [3, 1, 5, 6, 4, 2]];
  for (let i = 0; i < 17; i++) cases.push(Array.from({ length: 1 + rnd(15) }, () => 1 + rnd(30)));
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];pf=[0]*(n+1)\nfor i in range(n):pf[i+1]=pf[i]+a[i]\nL=[-1]*n;R=[n]*n;st=[]\nfor i in range(n):\n    while st and a[st[-1]]>=a[i]:st.pop()\n    if st:L[i]=st[-1]\n    st.append(i)\nst=[]\nfor i in range(n-1,-1,-1):\n    while st and a[st[-1]]>=a[i]:st.pop()\n    if st:R[i]=st[-1]\n    st.append(i)\nprint(max(a[i]*(pf[R[i]]-pf[L[i]+1]) for i in range(n))%(10**9+7))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();long[]a=new long[n],pf=new long[n+1];for(int i=0;i<n;i++){a[i]=sc.nextLong();pf[i+1]=pf[i]+a[i];}int[]L=new int[n],R=new int[n];ArrayDeque<Integer>st=new ArrayDeque<>();for(int i=0;i<n;i++){while(!st.isEmpty()&&a[st.peek()]>=a[i])st.pop();L[i]=st.isEmpty()?-1:st.peek();st.push(i);}st.clear();for(int i=n-1;i>=0;i--){while(!st.isEmpty()&&a[st.peek()]>=a[i])st.pop();R[i]=st.isEmpty()?n:st.peek();st.push(i);}long best=0;for(int i=0;i<n;i++)best=Math.max(best,a[i]*(pf[R[i]]-pf[L[i]+1]));System.out.println(best%1000000007L);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<long long>a(n),pf(n+1,0);for(int i=0;i<n;i++){cin>>a[i];pf[i+1]=pf[i]+a[i];}vector<int>L(n,-1),R(n,n),st;for(int i=0;i<n;i++){while(!st.empty()&&a[st.back()]>=a[i])st.pop_back();if(!st.empty())L[i]=st.back();st.push_back(i);}st.clear();for(int i=n-1;i>=0;i--){while(!st.empty()&&a[st.back()]>=a[i])st.pop_back();if(!st.empty())R[i]=st.back();st.push_back(i);}long long best=0;for(int i=0;i<n;i++)best=max(best,a[i]*(pf[R[i]]-pf[L[i]+1]));cout<<best%1000000007LL<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nlong long a[100005],pf[100005];int L[100005],R[100005],st[100005];\nint main(void){int n;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++){scanf("%lld",a+i);pf[i+1]=pf[i]+a[i];}int top=0;for(int i=0;i<n;i++){while(top&&a[st[top-1]]>=a[i])top--;L[i]=top?st[top-1]:-1;st[top++]=i;}top=0;for(int i=n-1;i>=0;i--){while(top&&a[st[top-1]]>=a[i])top--;R[i]=top?st[top-1]:n;st[top++]=i;}long long best=0;for(int i=0;i<n;i++){long long c=a[i]*(pf[R[i]]-pf[L[i]+1]);if(c>best)best=c;}printf("%lld\\n",best%1000000007LL);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-subarray-min-product', title: 'Maximum Subarray Min-Product',
    description: 'The min-product of an array is min(arr) * sum(arr). Return the maximum min-product of any non-empty subarray of nums modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: n integers (nums).', outputFormat: 'Single integer modulo 10^9 + 7.', constraints: '1 <= nums.length <= 10^5\n1 <= nums[i] <= 10^7',
    primaryTopicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('L[i]+1', 'L[i]'),
      java: rs.java.replace('L[i]+1', 'L[i]'),
      cpp: rs.cpp.replace('L[i]+1', 'L[i]'),
      c: rs.c.replace('L[i]+1', 'L[i]'),
    },
    pairs: cases, makeCase: (a) => ({ input: `${a.length}\n${a.join(' ')}\n`, output: solve(a) }),
    explanations: ['[2, 3, 2] has min 2 and sum 7 -> 14.', '[3, 3] has min 3 and sum 6 -> 18.'],
  }));
}

// 23. maximum-subsequence-score
{
  const solve = (a, b, k) => {
    const ps = a.map((x, i) => [b[i], x]).sort((u, v) => v[0] - u[0]);
    const h = [];
    let s = 0n, best = 0n;
    for (const [m, x] of ps) {
      h.push(x); s += BigInt(x);
      if (h.length > k) { h.sort((u, v) => u - v); s -= BigInt(h.shift()); }
      if (h.length === k) { const cand = s * BigInt(m); if (cand > best) best = cand; }
    }
    return String(best);
  };
  const cases = [[[1, 3, 3, 2], [2, 1, 3, 4], 3], [[4, 2, 3, 1, 1], [7, 5, 10, 9, 6], 1], [[2, 5], [3, 4], 2]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(10), k = 1 + rnd(n);
    cases.push([Array.from({ length: n }, () => rnd(20)), Array.from({ length: n }, () => rnd(20)), k]);
  }
  const rs = {
    python: `import sys,heapq\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];b=d[2+n:2+2*n];k=d[2+2*n]\nps=sorted(zip(b,a),reverse=True);h=[];s=best=0\nfor m,x in ps:\n    heapq.heappush(h,x);s+=x\n    if len(h)>k:s-=heapq.heappop(h)\n    if len(h)==k:best=max(best,s*m)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();sc.nextInt();int[][]ps=new int[n][2];for(int i=0;i<n;i++){ps[i][0]=sc.nextInt();ps[i][1]=a[i];}int k=sc.nextInt();Arrays.sort(ps,(u,v)->Integer.compare(v[0],u[0]));PriorityQueue<Integer>pq=new PriorityQueue<>();long s=0,best=0;for(int[]p:ps){pq.add(p[1]);s+=p[1];if(pq.size()>k)s-=pq.poll();if(pq.size()==k)best=Math.max(best,s*p[0]);}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,m;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];cin>>m;vector<pair<int,int>>ps(n);for(int i=0;i<n;i++){cin>>ps[i].first;ps[i].second=a[i];}int k;cin>>k;sort(ps.rbegin(),ps.rend());priority_queue<int,vector<int>,greater<>>pq;long long s=0,best=0;for(auto[mn,x]:ps){pq.push(x);s+=x;if((int)pq.size()>k){s-=pq.top();pq.pop();}if((int)pq.size()==k)best=max(best,s*mn);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\ntypedef struct{int m,x;}P;\nP ps[100005];int h[100005],hs=0;\nint cmp(const void*x,const void*y){return ((P*)y)->m-((P*)x)->m;}\nvoid push(int v){int i=hs++;while(i>0){int p=(i-1)/2;if(h[p]<=v)break;h[i]=h[p];i=p;}h[i]=v;}\nint pop(void){int r=h[0],lv=h[--hs],i=0;while(2*i+1<hs){int c=2*i+1;if(c+1<hs&&h[c+1]<h[c])c++;if(lv<=h[c])break;h[i]=h[c];i=c;}h[i]=lv;return r;}\nint main(void){int n,m,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",&ps[i].x);scanf("%d",&m);for(int i=0;i<n;i++)scanf("%d",&ps[i].m);scanf("%d",&k);qsort(ps,n,sizeof(P),cmp);long long s=0,best=0;for(int i=0;i<n;i++){push(ps[i].x);s+=ps[i].x;if(hs>k)s-=pop();if(hs==k&&s*ps[i].m>best)best=s*ps[i].m;}printf("%lld\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-subsequence-score', title: 'Maximum Subsequence Score',
    description: 'Choose a subsequence of k indices to maximize sum(nums1[idx]) * min(nums2[idx]).',
    inputFormat: 'Line 1: n. Line 2: nums1. Line 3: n. Line 4: nums2. Line 5: k.', outputFormat: 'Single integer: maximum score.', constraints: '1 <= k <= n <= 10^5\n0 <= nums1[i], nums2[j] <= 10^5',
    primaryTopicId: 'heaps', subtopicId: 'heaps.priority-queue', difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('reverse=True', 'reverse=False'),
      java: rs.java.replace('Integer.compare(v[0],u[0])', 'Integer.compare(u[0],v[0])'),
      cpp: rs.cpp.replace('rbegin(),ps.rend()', 'begin(),ps.end()'),
      c: rs.c.replace('((P*)y)->m-((P*)x)->m', '((P*)x)->m-((P*)y)->m'),
    },
    pairs: cases, makeCase: ([a, b, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${b.length}\n${b.join(' ')}\n${k}\n`, output: solve(a, b, k) }),
    explanations: ['Indices {0, 2, 3} give (1+3+2) * min(2,3,4) = 12.', 'Index {2} gives 3 * 10 = 30.'],
  }));
}

// 24. maximum-sum-obtained-of-any-permutation
{
  const MOD = 1000000007n;
  const solve = (a, reqs) => {
    const n = a.length, df = Array(n + 1).fill(0);
    for (const [l, r] of reqs) { df[l]++; df[r + 1]--; }
    const freq = Array(n).fill(0);
    let cur = 0;
    for (let i = 0; i < n; i++) { cur += df[i]; freq[i] = cur; }
    freq.sort((x, y) => x - y);
    const sa = [...a].sort((x, y) => x - y);
    let ans = 0n;
    for (let i = 0; i < n; i++) ans = (ans + BigInt(sa[i]) * BigInt(freq[i])) % MOD;
    return String(ans);
  };
  const cases = [[[1, 2, 3, 4, 5], [[1, 3], [0, 1]]], [[1, 2, 3, 4, 5, 6], [[0, 1]]], [[1, 2, 3, 4, 5, 10], [[0, 2], [1, 3], [1, 1]]]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(12), q = 1 + rnd(6);
    cases.push([Array.from({ length: n }, () => rnd(30)), Array.from({ length: q }, () => { const l = rnd(n); return [l, l + rnd(n - l)]; })]);
  }
  const rs = {
    python: `import sys\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=sorted(d[1:1+n]);q=d[1+n];df=[0]*(n+1)\nfor i in range(q):df[d[3+n+2*i]]+=1;df[d[4+n+2*i]+1]-=1\nf=[0]*n;c=0\nfor i in range(n):c+=df[i];f[i]=c\nf.sort()\nprint(sum(x*y for x,y in zip(a,f))%(10**9+7))\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n],df=new int[n+1],f=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int q=sc.nextInt();sc.nextInt();for(int i=0;i<q;i++){df[sc.nextInt()]++;df[sc.nextInt()+1]--;}int c=0;for(int i=0;i<n;i++){c+=df[i];f[i]=c;}Arrays.sort(a);Arrays.sort(f);long ans=0;for(int i=0;i<n;i++)ans=(ans+(long)a[i]*f[i])%1000000007L;System.out.println(ans);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n,q,col;if(!(cin>>n))return 0;vector<long long>a(n),df(n+1,0),f(n);for(int i=0;i<n;i++)cin>>a[i];cin>>q>>col;for(int i=0;i<q;i++){int l,r;cin>>l>>r;df[l]++;df[r+1]--;}long long c=0,ans=0;for(int i=0;i<n;i++){c+=df[i];f[i]=c;}sort(a.begin(),a.end());sort(f.begin(),f.end());for(int i=0;i<n;i++)ans=(ans+a[i]*f[i])%1000000007LL;cout<<ans<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\n#include <stdlib.h>\nlong long a[100005],df[100005],f[100005];\nint cmp(const void*x,const void*y){long long d=*(long long*)x-*(long long*)y;return d<0?-1:d>0?1:0;}\nint main(void){int n,q,col;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%lld",a+i);scanf("%d%d",&q,&col);for(int i=0;i<q;i++){int l,r;scanf("%d%d",&l,&r);df[l]++;df[r+1]--;}long long c=0,ans=0;for(int i=0;i<n;i++){c+=df[i];f[i]=c;}qsort(a,n,sizeof(long long),cmp);qsort(f,n,sizeof(long long),cmp);for(int i=0;i<n;i++)ans=(ans+a[i]*f[i])%1000000007LL;printf("%lld\\n",ans);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-sum-obtained-of-any-permutation', title: 'Maximum Sum Obtained of Any Permutation',
    description: 'Given nums and range sum requests [start_i, end_i], permute nums to maximize the sum of all request results modulo 10^9 + 7.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: q 2. Next q lines: start end.', outputFormat: 'Single integer modulo 10^9 + 7.', constraints: '1 <= n, requests.length <= 10^5',
    primaryTopicId: 'backtracking', subtopicId: 'backtracking.subsets', patternIds: ['range-sum'],
    difficultyScore: 6, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('f.sort()', ''),
      java: rs.java.replace('Arrays.sort(f);', ''),
      cpp: rs.cpp.replace('sort(f.begin(),f.end());', ''),
      c: rs.c.replace('qsort(f,n,sizeof(long long),cmp);', ''),
    },
    pairs: cases, makeCase: ([a, reqs]) => ({ input: `${a.length}\n${a.join(' ')}\n${reqs.length} 2\n${reqs.map(x => x.join(' ')).join('\n')}\n`, output: solve(a, reqs) }),
    explanations: ['Assign largest values to most frequently queried indices -> 19.', 'Assign 6 and 5 to indices 0 and 1 -> 11.'],
  }));
}

// 25. maximum-sum-of-almost-unique-subarray
{
  const solve = (a, m, k) => {
    const mp = new Map();
    let sum = 0n, best = 0n;
    for (let i = 0; i < a.length; i++) {
      sum += BigInt(a[i]);
      mp.set(a[i], (mp.get(a[i]) || 0) + 1);
      if (i >= k) {
        const old = a[i - k];
        sum -= BigInt(old);
        if (mp.get(old) === 1) mp.delete(old); else mp.set(old, mp.get(old) - 1);
      }
      if (i >= k - 1 && mp.size >= m && sum > best) best = sum;
    }
    return String(best);
  };
  const cases = [[[2, 6, 7, 3, 1, 7], 3, 4], [[5, 9, 9, 2, 4, 5, 4], 1, 3], [[1, 1, 1, 3], 2, 2]];
  for (let i = 0; i < 17; i++) {
    const n = 2 + rnd(15), k = 1 + rnd(n), m = 1 + rnd(k);
    cases.push([Array.from({ length: n }, () => 1 + rnd(10)), m, k]);
  }
  const rs = {
    python: `import sys\nfrom collections import Counter\nd=list(map(int,sys.stdin.read().split()))\nn=d[0];a=d[1:1+n];m,k=d[1+n],d[2+n]\nc=Counter();s=best=0\nfor i,x in enumerate(a):\n    s+=x;c[x]+=1\n    if i>=k:\n        o=a[i-k];s-=o;c[o]-=1\n        if c[o]==0:del c[o]\n    if i>=k-1 and len(c)>=m:best=max(best,s)\nprint(best)\n`,
    java: `import java.util.*;\npublic class Solution{public static void main(String[]z){Scanner sc=new Scanner(System.in);int n=sc.nextInt();int[]a=new int[n];for(int i=0;i<n;i++)a[i]=sc.nextInt();int m=sc.nextInt(),k=sc.nextInt();HashMap<Integer,Integer>mp=new HashMap<>();long s=0,best=0;for(int i=0;i<n;i++){s+=a[i];mp.merge(a[i],1,Integer::sum);if(i>=k){int o=a[i-k];s-=o;if(mp.get(o)==1)mp.remove(o);else mp.put(o,mp.get(o)-1);}if(i>=k-1&&mp.size()>=m)best=Math.max(best,s);}System.out.println(best);}}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\nint main(){ios::sync_with_stdio(false);cin.tie(nullptr);int n;if(!(cin>>n))return 0;vector<int>a(n);for(int i=0;i<n;i++)cin>>a[i];int m,k;cin>>m>>k;unordered_map<int,int>mp;long long s=0,best=0;for(int i=0;i<n;i++){s+=a[i];mp[a[i]]++;if(i>=k){int o=a[i-k];s-=o;if(--mp[o]==0)mp.erase(o);}if(i>=k-1&&(int)mp.size()>=m)best=max(best,s);}cout<<best<<"\\n";return 0;}\n`,
    c: `#include <stdio.h>\nint a[20005];\nint main(void){int n,m,k;if(scanf("%d",&n)!=1)return 0;for(int i=0;i<n;i++)scanf("%d",a+i);scanf("%d%d",&m,&k);long long best=0;for(int i=0;i+k<=n;i++){long long s=0;int u=0;for(int j=0;j<k;j++){s+=a[i+j];int d=0;for(int p=0;p<j;p++)if(a[i+p]==a[i+j]){d=1;break;}if(!d)u++;}if(u>=m&&s>best)best=s;}printf("%lld\\n",best);return 0;}\n`,
  };
  intermediateLegacyRepairBatch14C.push(buildIntSpec({
    slug: 'maximum-sum-of-almost-unique-subarray', title: 'Maximum Sum of Almost Unique Subarray',
    description: 'Return the maximum sum of a subarray of length k that has at least m distinct elements, or 0 if none exists.',
    inputFormat: 'Line 1: n. Line 2: nums. Line 3: m. Line 4: k.', outputFormat: 'Single integer: maximum sum.', constraints: '1 <= m <= k <= nums.length <= 2 * 10^4',
    primaryTopicId: 'sliding-window', subtopicId: 'sliding-window.fixed-window', difficultyScore: 5, referenceSolutions: rs,
    extraWrongSolutions: {
      python: rs.python.replace('len(c)>=m', 'len(c)>m'),
      java: rs.java.replace('mp.size()>=m', 'mp.size()>m'),
      cpp: rs.cpp.replace('(int)mp.size()>=m', '(int)mp.size()>m'),
      c: rs.c.replace('u>=m', 'u>m'),
    },
    pairs: cases, makeCase: ([a, m, k]) => ({ input: `${a.length}\n${a.join(' ')}\n${m}\n${k}\n`, output: solve(a, m, k) }),
    explanations: ['[2, 6, 7, 3] has 4 >= 3 distinct elements and sum 18.', '[5, 9, 9] has 2 >= 1 distinct elements and sum 23.'],
  }));
}

module.exports = { intermediateLegacyRepairBatch14C };
